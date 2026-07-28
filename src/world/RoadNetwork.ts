/**
 * RoadNetwork — the circuit itself: layout design, centreline mathematics and
 * the tarmac / shoulder / kerb / verge meshes.
 *
 * ── HANDEDNESS — READ THIS BEFORE USING ANY LATERAL VALUE FROM THIS FILE ───
 *
 * three.js is RIGHT-handed with Y up, so for a body facing along `tangent`:
 *
 *     right = normalize(cross(tangent, up))          // = −X at heading 0
 *
 * `RoadSample.right` is exactly that vector, rolled about the tangent by the
 * banking angle so it lies in the road plane. It is the TRUE VISUAL RIGHT — what
 * a driver travelling along `tangent` sees on their right hand.
 *
 * Consequently, and this is the part every consumer must key off:
 *
 *   • A POSITIVE LATERAL OFFSET IS THE DRIVER'S RIGHT.
 *     `position + right * d` with d > 0 is d metres to the driver's right;
 *     the signed `lateral` returned by `projectPoint` / `project` is positive
 *     for points to the driver's right.
 *   • `curvature` is positive on a RIGHT-hand corner. It is defined by
 *     dT/ds = curvature · right, so "positive curvature bends the road toward
 *     `right`" is the definition rather than a claim about it.
 *   • `banking` carries the same sign as `curvature`: positive banking drops the
 *     right-hand edge, which is correct superelevation for a right-hander.
 *   • The tarmac ribbon's `uv.x` runs with `right`: −1 is the LEFT tarmac edge,
 *     +1 the RIGHT one. `uv.x * aRoad.x` is signed metres to the driver's right.
 *
 * Until this pass all four of those were the mirror image of what they claimed,
 * because the frame was baked as `up × tangent` (= +X at heading 0, which is the
 * driver's LEFT). The whole set flipped together in one step, so the built
 * geometry is unchanged — only the labels on it are now true. Anything outside
 * this file that hard-codes a lateral direction, or that pairs a lateral offset
 * with handed content (signage, text, which side traffic passes on, which side a
 * barrier protects), must be re-checked against the rule above.
 *
 * ── How the circuit is built ───────────────────────────────────────────────
 * 1. LAYOUT is authored as a list of highway-design elements (straights and
 *    turns with clothoid transitions) in `CIRCUIT`. Integrating that schema at
 *    a fixed step gives a plan-view polyline whose *curvature* is continuous —
 *    real roads never step from straight to constant-radius, and neither does
 *    this one. The schema's signed turn angles sum to exactly 360°, so the
 *    heading closes; the residual *position* error is nulled exactly by solving
 *    a 2×2 system for the length of the two straights marked `free`.
 * 2. ELEVATION is the terrain's own profile, low-pass filtered (a road cuts and
 *    fills, it does not follow every bump), plus an authored profile of climbs,
 *    descents and two blind crests. The result is then projected onto the HARD
 *    constraints {max grade, max rate of grade change} by iterated relaxation
 *    run to convergence, with a SOFT pull toward the terrain that keeps
 *    earthworks small wherever the ground allows it (see MAX_GRADE for the
 *    measured trade-off and why cut/fill cannot also be hard on this terrain).
 * 3. The polyline becomes the CONTROL POINTS of a closed, periodic, natural
 *    cubic spline (interpolating and C2 — curvature is continuous everywhere
 *    including across the seam at s=0, so there are no kinks). The spline gives
 *    analytic first and second derivatives, hence exact curvature and banking.
 * 4. A fixed-spacing FRAME TABLE (position/tangent/right/normal/curvature/
 *    banking/width/kerb/marking, every FRAME_DS metres) is baked from the
 *    spline. Everything at runtime reads that table: `sampleAt` is two lookups
 *    and a lerp, and `projectPoint` is a uniform-grid hash plus a local segment
 *    projection — no scanning of the whole track.
 * 5. GEOMETRY is emitted as chunked ribbons (~380 m) so frustum culling works,
 *    tessellated adaptively from horizontal and vertical curvature.
 *
 * ── UV layout of the tarmac ribbon (roadMaterial.ts depends on this) ───────
 *   uv.x  signed lateral position along `RoadSample.right` (the driver's right —
 *         see the HANDEDNESS block above), NORMALISED by the local half-width:
 *         −1 = left tarmac edge, 0 = centreline, +1 = right tarmac edge, then
 *         a narrow edge-lip step and the sealed shoulder beyond that.
 *         Normalising means the shader can find the tarmac edge with the
 *         constant 1.0 even though the road breathes between 3.15 m and 4.3 m
 *         of half-width.
 *   uv.y  arc length along the centreline in METRES (0 … length). Texture
 *         repeats are therefore physically correct and independent of the
 *         tessellation, and the material can place the start/finish grid and
 *         the dash phase from absolute distance.
 *   aTexS the SAME arc length reduced modulo UV_SUPERTILE per chunk. Feature
 *         placement wants absolute distance; a texture sampler does not — see
 *         UV_SUPERTILE for why handing it 8 000 repeats destroys the aggregate.
 *   aRoad vec4(halfWidth m, curvature 1/m signed, banking rad signed, rubber).
 *         `uv.x * aRoad.x` recovers metres from the centreline, so painted
 *         lines keep a constant physical width as the road widens.
 *   aAlong world-space unit tangent — the shader builds its normal-mapping
 *         tangent frame from it (x = across, y = along), which is what lets the
 *         wet-road highlight stretch along the direction of travel.
 *   aMark vec2(type, metres from the mark origin): 0 none, ±1 corner arrow
 *         (sign = turn direction, in the same convention as `curvature`, so the
 *         shader can offset the arrowhead by `sign * uv.x` and have it point
 *         into the turn without knowing which way is right).
 *
 * The verge ribbon uses uv = (metres from the tarmac edge, metres along) and
 * aVerge = vec2(blend 0..1, ambient occlusion). The kerb ribbon uses
 * uv = (0..1 across the kerb, metres along) and aKerb = vec2(side, taper).
 *
 * ── How the road meets the ground ──────────────────────────────────────────
 * The terrain is graded to a datum BELOW the lowest point of the built roadway
 * (crown + edge lip + shoulder cross-fall + the full banking arm + VERGE_FALL),
 * not to the centreline, and the verge ribbon is additionally clamped to stay
 * above whatever height the terrain actually reports at each station. Between
 * them those two rules make it impossible for ground to poke through the
 * roadway or for a gap to open at the shoulder, which is the one thing about
 * this join that cannot be allowed to be approximately right.
 */
import * as THREE from 'three';
import type { GameContext, IRoadNetwork, RoadSample } from '../core/types';
import { clamp, lerp, smoothstep } from '../core/types';
import { createRoadMaterials, type RoadMaterials } from './roadMaterial';

const DEG = Math.PI / 180;

// ───────────────────────────────────────────────── authored circuit layout

export interface Element {
  name: string;
  /** Straight length, metres (before SCALE). Mutually exclusive with `angle`. */
  straight?: number;
  /**
   * Signed turn angle in degrees, as a HEADING increment: it is added straight
   * onto θ = atan2(x', z') by `integrateLayout`.
   *
   * Heading increases from +Z toward +X, and +X is the driver's LEFT (see the
   * HANDEDNESS block at the top of this file), so a POSITIVE `angle` is a turn
   * to the driver's LEFT and produces a NEGATIVE `curvature`. The layout is
   * authored as-is and is not being changed — this comment used to say
   * "positive = right", which was the same left-handed error as everything else
   * in this file and is the only thing about it that was wrong.
   */
  angle?: number;
  /** Turn radius, metres (before SCALE). */
  radius?: number;
  /** Clothoid transition length at each end of the turn, metres (before SCALE). */
  spiral?: number;
  /**
   * Tarmac half-width reached at the END of this element, metres. 3.2…4.3.
   *
   * These are *rural two-lane* numbers: a 3.2 m lane plus a 0.3 m edge strip
   * gives a 6.4–7.0 m carriageway on the technical section and 8.5 m on the
   * start/finish straight (a deliberate pit-apron width, not the default).
   * Hard-capped by MAX_HALF_WIDTH below.
   *
   * These came down ~8 % from the previous pass, and the shoulder and verge came
   * down with them — pass 03 was read by four of six critics as "a 20 m+ 4-lane
   * motorway apron". The number they were reacting to is not `hw`: it is the
   * total GREY width of tarmac + sealed shoulder + hardcore verge, which stood
   * at 9.2 + 2×1.05 + 2×3.6 = 18.7 m, all of it in the same mid-grey. That total
   * is now 8.5 + 2×0.85 + 2×2.9 = 16.0 m, and the outer 5.8 m of it is authored
   * as soil and vegetation rather than sealed grey (see `makeVerge`). Nothing on
   * this circuit may exceed MAX_HALF_WIDTH, because a road that fills 70 % of
   * the frame destroys the scale of everything on it.
   */
  hw?: number;
  /** Authored elevation change across the element, metres. */
  rise?: number;
  /** Raised-cosine crest peaking at the element midpoint, metres. */
  crest?: number;
  /** Length of that crest bump, metres. Shorter = blinder. */
  crestLen?: number;
  /** The closure solver is allowed to adjust this straight's length. */
  free?: boolean;
}

/**
 * Sum of signed angles is exactly +360°, so the heading closes on itself.
 * Radii/lengths are pre-SCALE; SCALE is tuned for a ~9.6 km lap that fits the
 * playfield with room for scenery.
 *
 * The lengths and radii were solved offline (see `layoutClosure`) so that the
 * plan view very nearly closes; the two `free` straights — which are ~85° apart
 * in heading, so the 2×2 solve is well conditioned — take up the last few
 * metres exactly at boot.
 */
export const CIRCUIT: Element[] = [
  // ── WEST SIDE, running north: the blast. Gently downhill so the car is light
  //    and fast into the braking zone. Widest tarmac on the lap.
  { name: 'Start/Finish Straight', straight: 1150, hw: 4.25, rise: -18, free: true },
  { name: 'T1 Gateway', radius: 185, angle: 85, spiral: 60, hw: 3.75, rise: -4 },
  { name: 'T1 Exit', straight: 120, hw: 3.75 },
  // ── NORTH SIDE, running east: the climb. Two long sweepers in opposition
  //    gaining ~45 m and cresting blind at the top of the second one.
  { name: 'T2 Long Ascent', radius: 520, angle: 55, spiral: 80, hw: 3.8, rise: 26 },
  { name: 'T3 Skyline', radius: 560, angle: -55, spiral: 80, hw: 3.8, rise: 20, crest: 5, crestLen: 300 },
  { name: 'Ridge Run', straight: 260, hw: 3.75, rise: -3 },
  { name: 'T4 Cascade', radius: 240, angle: 95, spiral: 70, hw: 3.7, rise: -22 },
  // ── EAST SIDE, running south: fast. A downhill straight, then a pair of
  //    high-speed sweepers, the second one cresting mid-corner.
  { name: 'Back Straight', straight: 380, hw: 3.85, rise: -16 },
  { name: 'T5 Eagle', radius: 430, angle: 40, spiral: 70, hw: 3.8, rise: 8 },
  { name: 'T6 Blind Crest', radius: 430, angle: -40, spiral: 70, hw: 3.8, rise: 18, crest: 5.5, crestLen: 340 },
  // ── SOUTH-EAST: the technical section. Downhill hairpin, tight left, short
  //    right — 150° − 100° + 40° nets the 90° the circuit needs, and none of it
  //    is fast. Narrowest tarmac on the lap.
  { name: 'T7 Hairpin', radius: 46, angle: 150, spiral: 26, hw: 3.40, rise: -12 },
  { name: 'Hairpin Link', straight: 80, hw: 3.30 },
  { name: 'T8 Corkscrew', radius: 58, angle: -100, spiral: 26, hw: 3.25, rise: 5 },
  { name: 'Technical Link', straight: 70, hw: 3.35 },
  { name: 'T9 Loop Exit', radius: 95, angle: 40, spiral: 30, hw: 3.50, rise: 6 },
  // ── SOUTH SIDE, running west: long, open, quick. Two big opposed kinks.
  { name: 'South Straight', straight: 430, hw: 3.80, rise: -14, free: true },
  { name: 'T10 Rivage', radius: 320, angle: -40, spiral: 70, hw: 3.85, rise: 12 },
  { name: 'T11 Rivage Two', radius: 320, angle: 40, spiral: 70, hw: 3.85, rise: -8 },
  { name: 'T12 Final Corner', radius: 190, angle: 90, spiral: 55, hw: 3.75, rise: 2 },
];

/** Global size multiplier applied to all authored lengths and radii. */
const SCALE = 1.42;
/** Spacing of the design polyline / spline control points, metres. */
const DESIGN_DS = 8;

// Elevation shaping constants. These are road-engineering numbers, not taste:
/**
 * Low-pass wavelength used to turn the terrain profile into a road profile.
 *
 * 240 m, up from 170. This is the single number that decides whether the road
 * is a *scar* in the landscape or a strip of tape draped over it: the longer
 * the filter, the straighter the vertical alignment, the more the road refuses
 * to follow the ground and the deeper the cuttings and embankments it has to
 * leave behind. At 170 m the alignment tracked every hillside so closely that
 * the earthworks were sub-metre and invisible.
 */
const PROFILE_SIGMA = 240;
/**
 * Maximum longitudinal grade — HARD, and honest about what it costs.
 *
 * The 0.085 that used to sit here was a fiction: measured offline against the
 * real heightfield, the shipped profile carried grades up to 54.7 % (697 of
 * 1244 design points over 8.5 %), because the projection loop ran the cut/fill
 * clamp and the grade relaxation against each other for a few dozen passes and
 * the clamp always won — pairwise relaxation needs thousands of sweeps to move
 * height error hundreds of metres, and it was given six. The pass-09 review's
 * "background road climbs straight up the mountain crest as a ribbon draped on
 * the heightmap at an implausible grade" is exactly that: the hero-shot climb
 * out of T1 measures 40–55 %.
 *
 * The constraint sets do not intersect on this terrain: holding a true 8.5 %
 * everywhere demands ~100 m of cut through the south-west massif and floats
 * the road ~38 m off the ground on average (measured — the terrain rises >12 %
 * along 41 % of the alignment). So the grade cap is set where the trade curve
 * bends: 16 % is a steep alpine-pass grade that still reads as a road, and it
 * costs a mean cut/fill of ~20 m against the shipped ~12 m, with the residual
 * deep cuts concentrated in a handful of set-piece gorge crossings that the
 * corridor grading carves with real batters. Measured result of this solver on
 * the real terrain: maxG 16.0 %, mean cut/fill 19.9 m, worst 79 m at one
 * massif crossing (s≈9 550).
 */
const MAX_GRADE = 0.16;
/**
 * Maximum |d²y/ds²|. At 60 m/s a crest of 0.0016 1/m pulls 5.8 m/s² off the
 * tyres — the car goes light and the corner goes blind, but it does not launch.
 */
const MAX_VCURV = 0.0016;
/**
 * Earthworks band, metres — how far above/below raw ground the profile is
 * PULLED back toward each round, not a hard clamp. A hard clamp is what broke
 * the old solver: alternating a hard clamp with an under-converged grade
 * relaxation left 50 % grades at every clamp boundary. The soft pull (weight
 * CUT_FILL_PULL per round) lets the grade and curvature constraints — which
 * ARE hard, and get the last, fully-converged word — spend earthworks where
 * the terrain demands it and stay on the ground everywhere else.
 */
const SOFT_CUT_FILL = 18;
/** Per-round weight of the pull toward the SOFT_CUT_FILL band. */
const CUT_FILL_PULL = 0.35;

// ───────────────────────────────────────────────── cross-section constants

/** Positive camber is capped here; more than ~7° looks like a banked oval. */
const MAX_BANK = 7 * DEG;
/** rad of bank per 1/m of curvature: full bank at about R = 90 m. */
const BANK_GAIN = 12.5;
/**
 * Hard bounds on tarmac half-width, metres. The authored `hw` field is clamped
 * to this in `RoadPath` after smoothing, so no amount of later editing of
 * CIRCUIT can put an eight-car-wide apron back on a rural circuit. 4.3 m is an
 * 8.6 m carriageway — a wide two-lane road with a hard strip, and the widest
 * thing this world is allowed to contain. 3.15 m is a 6.3 m carriageway, which
 * is the tightest a road can be and still let two cars pass.
 */
const MIN_HALF_WIDTH = 3.15;
const MAX_HALF_WIDTH = 4.30;

/**
 * Sealed shoulder width beyond the tarmac edge, metres.
 *
 * 0.85 m, down from 1.05. The sealed shoulder is drawn by the same ribbon and
 * the same material as the tarmac, so every centimetre of it is read by the eye
 * as carriageway; a 1.05 m hard strip on each side was adding 2.1 m to the
 * apparent width of the road for no visual gain. The kerb section still fits
 * inside it (its outer face reaches 0.66 m from the tarmac edge).
 */
const SHOULDER_W = 0.85;
/**
 * Unsealed verge width beyond the shoulder, metres.
 *
 * 3.6 m, down from 5.0. The verge ribbon is the *graded bench* — hardcore
 * strip, then the drainage ditch, and that is all. Everything outside it is the
 * cut or fill batter, and the batter belongs to the terrain (see
 * `gradeTerrain`), because only the terrain can carry it out to where the
 * natural ground actually is. The old 5 m verge plus a 26 m terrain blend put a
 * 41 m dead-flat apron down the middle of every hillside, which is the "grey
 * apron taped across the landscape" the review saw. Bench plus batter is now
 * ~21 m and the batter is roughly twice as steep.
 */
const VERGE_W = 2.9;
/**
 * Peak lateral wander of the OUTER verge edge, metres (±).
 *
 * The verge ribbon used to end at a mathematically exact offset from the
 * centreline, and because the terrain beyond it is a different material there
 * was a hard value step running the whole length of the lap — "the shoulder ends
 * in a continuous knife-line with a 20 cm value step and no transition band at
 * all". The material's gravel/grass boundary already wanders; the *geometry*
 * boundary did not, so the wander had nothing to hide behind.
 *
 * Only the outer station and the buried apron move, so the ditch and hardcore
 * cross-section are untouched. Moving the edge INWARD is safe (the terrain there
 * is graded flat to the corridor datum, which is below the roadway) and moving
 * it OUTWARD is safe (every station is floor-clamped to the ground it sits on
 * and the apron hangs APRON_DROP below), so neither direction can open a gap.
 */
const VERGE_WOBBLE = 0.46;
/**
 * Width of the terrain blend outside the graded bench, metres — the cut/fill
 * batter. Handed straight to `Terrain.flattenCorridor` as its `falloff`.
 *
 * 26, up from 18: the elevation solver now holds a real grade cap and pays for
 * it with deeper earthworks (mean ~20 m, worst ~79 m at the south-west massif
 * gorge), and an 18 m batter at those depths is a vertical curtain. 26 m puts
 * the common 10–20 m cuts at a readable 21–38° engineered bench; the one deep
 * gorge stays steep, which is what a rock gorge is.
 */
const BATTER_W = 26;
/** Vertical apron hung off the outer verge edge so no gap can ever show. */
const APRON_DROP = 2.4;
const APRON_W = 1.1;
/**
 * Crown (crossfall) as a fraction of half-width. Kept deliberately shallow —
 * 1 %, where a public road would use 2.5 %.
 *
 * DO NOT change this without coordinating: `ROAD_CROWN` in VehiclePhysics.ts
 * mirrors it exactly so the tyres ride the same surface the mesh draws, and a
 * silent divergence here shows up as wheels floating a few centimetres at the
 * road edge. 1 % of 9 m is still 9 cm, which reads in raking light and is
 * enough for the wet shader to pool water at the edges.
 */
const CROWN = 0.010;
/**
 * Asphalt edge lip where the tarmac meets the shoulder, metres.
 *
 * 3.5 cm, not the 1.2 cm it used to be. A real carriageway stands proud of its
 * shoulder by 25–40 mm and that step is the single feature that makes the road
 * edge read as a built object in raking light — at 1.2 cm it was below the
 * noise floor of the frame and the tarmac appeared to be painted onto the
 * ground.
 */
const EDGE_LIP = 0.035;
/**
 * Width the edge lip is spread over, metres. The whole EDGE_LIP drop happens
 * inside this, which is what makes it a step rather than a slightly steeper
 * shoulder ramp.
 */
const LIP_W = 0.06;
/** Shoulder crossfall, 2 %. */
const SHOULDER_FALL = 0.02;
/**
 * How far the verge falls from the shoulder edge to the graded ground, metres.
 *
 * This is the headroom the corridor grading reserves *below* the lowest point
 * of the built roadway (see `gradeTerrain`). Without it the terrain corridor
 * was targeted at the centreline height while the shoulder edge sits ~12 cm
 * lower, so the graded ground stood proud of the shoulder along the entire lap
 * and showed as a bright sliver of terrain between tarmac and verge.
 */
const VERGE_FALL = 0.45;

/** Frame table resolution, metres. */
const FRAME_DS = 2;
/** projectPoint hash cell size, metres. Points within this are always found. */
const CELL = 48;
const CHECKPOINT_COUNT = 14;
/** Target chunk length; drives frustum-culling granularity. */
const CHUNK_LEN = 380;
/**
 * Period of the tarmac texture coordinate, metres.
 *
 * `uv.y` is absolute arc length, which is the right thing for placing painted
 * features but the wrong thing to hand a sampler: 9.6 km divided by a 1.17 m
 * tile is 8 200 texture repeats, and one fp32 ulp at 8 200 is exactly one texel
 * of a 1024² map — the aggregate would quantise to blocks on the far half of
 * the lap. `aTexS` therefore carries arc length reduced modulo this supertile,
 * per chunk, so the sampler never sees a coordinate above ~420.
 *
 * Every tiling rate in roadMaterial.ts must divide 42 exactly — 47 repeats of
 * the 0.894 m albedo layer, 61 of the 0.689 m ORM layer, 52 of the 0.808 m
 * normal layer, 42 of the 1 m line texture — or the reduction would show as a
 * seam at the chunk boundary. The rates are all FINE, and deliberately all
 * different from each other; the tile block in roadMaterial.ts explains why
 * both halves of that matter.
 */
export const UV_SUPERTILE = 42;

// ───────────────────────────────────────────────── periodic cubic spline

/**
 * Closed natural cubic spline, one per axis, sharing chord-length knots.
 * Interpolating and C2: the second derivative is continuous at every knot and
 * across the wrap, so curvature (and therefore banking) never steps.
 *
 * The cyclic tridiagonal system is solved by symmetric Gauss–Seidel rather than
 * Sherman–Morrison: the matrix has a diagonal dominance of 2, so each sweep
 * halves the error and 64 sweeps reach double precision — with none of the
 * index gymnastics that make the closed-form solver easy to get subtly wrong.
 */
class PeriodicSpline {
  readonly n: number;
  readonly t: Float64Array;
  readonly h: Float64Array;
  readonly period: number;
  private readonly v: Float64Array[] = [];
  private readonly m: Float64Array[] = [];
  private readonly avgH: number;

  constructor(axes: Float64Array[], n: number) {
    this.n = n;
    this.t = new Float64Array(n + 1);
    this.h = new Float64Array(n);
    // chord-length parameterisation over the 3-D polyline
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      let d2 = 0;
      for (const a of axes) d2 += (a[j] - a[i]) ** 2;
      this.h[i] = Math.max(1e-4, Math.sqrt(d2));
      this.t[i + 1] = this.t[i] + this.h[i];
    }
    this.period = this.t[n];
    this.avgH = this.period / n;
    for (const a of axes) {
      const w = new Float64Array(n + 1);
      w.set(a.subarray(0, n));
      w[n] = a[0];
      this.v.push(w);
      this.m.push(this.solve(w));
    }
  }

  /** Second derivatives at the knots. */
  private solve(y: Float64Array): Float64Array {
    const n = this.n, h = this.h;
    const d = new Float64Array(n);
    const M = new Float64Array(n + 1);
    for (let i = 0; i < n; i++) {
      const p = (i - 1 + n) % n;
      // y is stored wrapped (y[n] === y[0]), so the predecessor of 0 is y[n-1]
      const prev = i === 0 ? y[n - 1] : y[i - 1];
      d[i] = 6 * ((y[i + 1] - y[i]) / h[i] - (y[i] - prev) / h[p]);
    }
    for (let pass = 0; pass < 64; pass++) {
      const fwd = (pass & 1) === 0;
      for (let k = 0; k < n; k++) {
        const i = fwd ? k : n - 1 - k;
        const p = (i - 1 + n) % n, q = (i + 1) % n;
        const b = 2 * (h[p] + h[i]);
        M[i] = (d[i] - h[p] * M[p] - h[i] * M[q]) / b;
      }
    }
    M[n] = M[0];
    return M;
  }

  /** Knot segment containing parameter `tt` (already wrapped into [0, period)). */
  seg(tt: number): number {
    // knots are near-uniform, so a direct guess plus a short walk beats bisection
    let i = clamp(Math.floor(tt / this.avgH), 0, this.n - 1);
    while (i > 0 && this.t[i] > tt) i--;
    while (i < this.n - 1 && this.t[i + 1] <= tt) i++;
    return i;
  }

  /** Value / first / second derivative of axis `a` at parameter `tt`. */
  eval(a: number, i: number, tt: number, out: Float64Array, o: number): void {
    const h = this.h[i], y = this.v[a], M = this.m[a];
    const B = (tt - this.t[i]) / h, A = 1 - B;
    const h2 = h * h / 6;
    out[o] = A * y[i] + B * y[i + 1] + ((A * A * A - A) * M[i] + (B * B * B - B) * M[i + 1]) * h2;
    out[o + 1] = (y[i + 1] - y[i]) / h + ((1 - 3 * A * A) * M[i] + (3 * B * B - 1) * M[i + 1]) * h / 6;
    out[o + 2] = A * M[i] + B * M[i + 1];
  }
}

// ───────────────────────────────────────────────── layout integration

interface Design {
  n: number;
  x: Float64Array;
  y: Float64Array;
  z: Float64Array;
  hw: Float64Array;
  /** Diagnostics only. */
  closure: number;
  freeAdjust: [number, number];
}

/** Curvature profile of one turn element: smoothstep clothoid in, hold, out. */
function turnCurvature(u: number, len: number, spiral: number, kMax: number): number {
  if (spiral <= 0) return kMax;
  if (u < spiral) return kMax * smoothstep(0, 1, u / spiral);
  if (u > len - spiral) return kMax * smoothstep(0, 1, (len - u) / spiral);
  return kMax;
}

export interface IntegrateOut {
  x: number[];
  z: number[];
  hw: number[];
  /** authored elevation increment per sample, metres */
  dy: number[];
  /** where the lap ends up — should be (0,0) with heading 2π */
  end: { x: number; z: number; heading: number };
  /** unit direction of each free straight */
  freeDir: { x: number; z: number }[];
}

/** Integrate the element schema into a plan-view polyline. */
export function integrateLayout(circuit: Element[], freeLen: number[], collect: boolean): IntegrateOut {
  const out: IntegrateOut = {
    x: [], z: [], hw: [], dy: [],
    end: { x: 0, z: 0, heading: 0 },
    freeDir: [],
  };
  let x = 0, z = 0, heading = 0;
  let hwPrev = circuit[circuit.length - 1].hw ?? 8;
  let freeIdx = 0;

  for (const e of circuit) {
    const isTurn = e.angle !== undefined;
    const A = (e.angle ?? 0) * DEG;
    const R = (e.radius ?? 0) * SCALE;
    const spiral = (e.spiral ?? 0) * SCALE;
    let len: number;
    let kMax = 0;
    if (isTurn) {
      // total heading = kMax * (arc + spiral), so len = R|A| + spiral
      len = R * Math.abs(A) + spiral;
      kMax = Math.sign(A) / R;
    } else {
      len = (e.free ? freeLen[freeIdx] : (e.straight ?? 0) * SCALE);
    }
    if (e.free && !isTurn) {
      out.freeDir.push({ x: Math.sin(heading), z: Math.cos(heading) });
      freeIdx++;
    }

    const steps = Math.max(1, Math.round(len / DESIGN_DS));
    const du = len / steps;
    const hwTarget = e.hw ?? hwPrev;
    const crest = e.crest ?? 0;
    const crestLen = Math.min(len, e.crestLen ?? 380);
    const crestS0 = (len - crestLen) * 0.5;

    for (let s = 0; s < steps; s++) {
      const u = s * du;
      if (collect) {
        out.x.push(x);
        out.z.push(z);
        out.hw.push(lerp(hwPrev, hwTarget, (u + du) / len));
        // authored elevation: constant grade over the element plus a crest bump
        let d = ((e.rise ?? 0) * du) / len;
        if (crest > 0) {
          const c0 = clamp((u - crestS0) / crestLen, 0, 1);
          const c1 = clamp((u + du - crestS0) / crestLen, 0, 1);
          const bump = (p: number) => crest * 0.5 * (1 - Math.cos(Math.PI * 2 * p));
          d += bump(c1) - bump(c0);
        }
        out.dy.push(d);
      }
      // midpoint integration of the heading/position ODE
      const kMid = isTurn ? turnCurvature(u + du * 0.5, len, spiral, kMax) : 0;
      const hMid = heading + kMid * du * 0.5;
      x += Math.sin(hMid) * du;
      z += Math.cos(hMid) * du;
      heading += kMid * du;
    }
    hwPrev = hwTarget;
  }
  out.end.x = x; out.end.z = z; out.end.heading = heading;
  return out;
}

/**
 * Solve the two `free` straights so the lap closes exactly. Position closure is
 * *linear* in those lengths (the headings are fixed by the curvature schedule
 * and are independent of how long the straights are), so a single 2×2 solve is
 * exact — no iteration, no drift at the seam.
 */
export function layoutClosure(circuit: Element[]): { lens: number[]; residual: number; adjust: number[] } {
  const nominal: number[] = [];
  for (const e of circuit) if (e.free && e.angle === undefined) nominal.push((e.straight ?? 0) * SCALE);
  const probe = integrateLayout(circuit, nominal, false);
  const d0 = probe.freeDir[0], d1 = probe.freeDir[1];
  const det = d0 && d1 ? d0.x * d1.z - d0.z * d1.x : 0;
  let a0 = 0, a1 = 0;
  if (Math.abs(det) > 1e-3) {
    const rx = -probe.end.x, rz = -probe.end.z;
    a0 = (rx * d1.z - rz * d1.x) / det;
    a1 = (rz * d0.x - rx * d0.z) / det;
  }
  return {
    lens: [Math.max(80, nominal[0] + a0), Math.max(80, nominal[1] + a1)],
    residual: Math.hypot(probe.end.x, probe.end.z),
    adjust: [a0, a1],
  };
}

/**
 * Build the design polyline: integrate the schema, close it, then shape the
 * elevation profile against the terrain.
 */
export function designCircuit(sampleHeight: (x: number, z: number) => number): Design {
  const cl = layoutClosure(CIRCUIT);
  const path = integrateLayout(CIRCUIT, cl.lens, true);
  const n = path.x.length;

  const x = new Float64Array(n), z = new Float64Array(n), hw = new Float64Array(n);
  for (let i = 0; i < n; i++) { x[i] = path.x[i]; z[i] = path.z[i]; hw[i] = path.hw[i]; }

  // Centre the circuit on the origin so it sits in the middle of the playfield.
  let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
  for (let i = 0; i < n; i++) {
    if (x[i] < minX) minX = x[i]; if (x[i] > maxX) maxX = x[i];
    if (z[i] < minZ) minZ = z[i]; if (z[i] > maxZ) maxZ = z[i];
  }
  const cx = (minX + maxX) * 0.5, cz = (minZ + maxZ) * 0.5;
  for (let i = 0; i < n; i++) { x[i] -= cx; z[i] -= cz; }

  // Segment lengths (for grade maths) — near-uniform by construction.
  const seglen = new Float64Array(n);
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    seglen[i] = Math.max(0.5, Math.hypot(x[j] - x[i], z[j] - z[i]));
  }
  const dsAvg = seglen.reduce((a, b) => a + b, 0) / n;

  // 1. raw ground, 2. low-pass it into a road profile.
  const raw = new Float64Array(n);
  for (let i = 0; i < n; i++) raw[i] = sampleHeight(x[i], z[i]);
  const y = gaussianPeriodic(raw, PROFILE_SIGMA / dsAvg);

  // 3. add the authored profile (mean-removed so it closes on itself).
  const authored = new Float64Array(n);
  let acc = 0, mean = 0;
  for (let i = 0; i < n; i++) { authored[i] = acc; acc += path.dy[i]; }
  for (let i = 0; i < n; i++) mean += authored[i];
  mean /= n;
  // Any residual drift is spread linearly so the profile stays periodic.
  for (let i = 0; i < n; i++) y[i] += authored[i] - mean - (acc * i) / n;

  // 4. project onto {grade, vertical curvature} — HARD — with a soft pull
  //    toward the terrain band each round.
  //
  //    Order matters and so do the pass counts. The old loop (24 rounds of a
  //    hard cut/fill clamp followed by SIX grade sweeps) never converged:
  //    pairwise relaxation is a diffusion, it moves height error about one
  //    sample per sweep, and redistributing a 100 m infeasibility over a
  //    600 m climb needs thousands of sweeps. The result shipped 54.7 % grades
  //    while claiming 8.5. Grade and curvature now get the last word, run to
  //    convergence (the sweeps early-exit once feasible, so the worst case is
  //    ~200 ms at boot and the typical case far less).
  for (let pass = 0; pass < 40; pass++) {
    for (let i = 0; i < n; i++) {
      const t = clamp(y[i], raw[i] - SOFT_CUT_FILL, raw[i] + SOFT_CUT_FILL);
      y[i] += (t - y[i]) * CUT_FILL_PULL;
    }
    limitGrade(y, seglen, MAX_GRADE, 400);
    limitVerticalCurvature(y, dsAvg, MAX_VCURV, 200);
  }
  // A final gentle smooth removes the corners the projections leave behind,
  // then the hard constraints are re-established to convergence.
  const ys = gaussianPeriodic(y, 12 / dsAvg);
  for (let r = 0; r < 4; r++) {
    limitGrade(ys, seglen, MAX_GRADE, 3000);
    limitVerticalCurvature(ys, dsAvg, MAX_VCURV, 1200);
  }
  limitGrade(ys, seglen, MAX_GRADE, 4000);

  return {
    n, x, y: ys, z, hw,
    closure: cl.residual,
    freeAdjust: [cl.adjust[0] ?? 0, cl.adjust[1] ?? 0],
  };
}

/** Periodic Gaussian blur by repeated box passes (fast and smooth enough). */
function gaussianPeriodic(src: Float64Array, sigma: number): Float64Array {
  const n = src.length;
  let a = Float64Array.from(src);
  let b = new Float64Array(n);
  if (sigma < 0.4) return a;
  // three box passes approximate a Gaussian to within ~3 %
  const r = Math.max(1, Math.round(sigma * 1.5 / Math.sqrt(3)));
  for (let pass = 0; pass < 3; pass++) {
    let sum = 0;
    for (let k = -r; k <= r; k++) sum += a[((k % n) + n) % n];
    const inv = 1 / (2 * r + 1);
    for (let i = 0; i < n; i++) {
      b[i] = sum * inv;
      sum += a[(i + r + 1) % n] - a[((i - r) % n + n) % n];
    }
    const t = a; a = b; b = t;
  }
  return a;
}

/** Iteratively pull neighbouring heights together until no grade exceeds `g`. */
function limitGrade(y: Float64Array, seglen: Float64Array, g: number, passes: number): void {
  const n = y.length;
  for (let p = 0; p < passes; p++) {
    let worst = 0;
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      const d = y[j] - y[i], L = seglen[i];
      const excess = Math.abs(d) - g * L;
      if (excess > 0) {
        const fix = Math.sign(d) * excess * 0.5;
        y[j] -= fix; y[i] += fix;
        if (excess > worst) worst = excess;
      }
    }
    if (worst < 1e-4) break;
  }
}

/** Same idea for the second derivative: caps how fast the grade may change. */
function limitVerticalCurvature(y: Float64Array, ds: number, kMax: number, passes: number): void {
  const n = y.length;
  const lim = kMax * ds * ds;
  for (let p = 0; p < passes; p++) {
    let worst = 0;
    for (let i = 0; i < n; i++) {
      const a = y[(i - 1 + n) % n], c = y[(i + 1) % n];
      const d2 = a - 2 * y[i] + c;
      const excess = Math.abs(d2) - lim;
      if (excess > 0) {
        y[i] += Math.sign(d2) * excess * 0.5;
        if (excess > worst) worst = excess;
      }
    }
    if (worst < 1e-5) break;
  }
}

// ───────────────────────────────────────────────── frame table

/** Extra per-sample data that `RoadSample` has no room for. */
export interface FrameExtras {
  normal: THREE.Vector3;
  rubber: number;
  kerbL: number;
  kerbR: number;
  markType: number;
  markS: number;
}

export function createFrameExtras(): FrameExtras {
  return { normal: new THREE.Vector3(0, 1, 0), rubber: 0, kerbL: 0, kerbR: 0, markType: 0, markS: 0 };
}

/**
 * The baked centreline. Owns the arc-length parameterisation, the frame table
 * and the spatial hash. Pure maths — no Three.js scene objects — so it can be
 * unit-tested and reused by the geometry builder.
 */
export class RoadPath {
  readonly length: number;
  readonly count: number;
  readonly pos: Float32Array;
  readonly tan: Float32Array;
  readonly rgt: Float32Array;
  readonly nrm: Float32Array;
  readonly cur: Float32Array;
  readonly bnk: Float32Array;
  readonly wid: Float32Array;
  readonly rub: Float32Array;
  readonly kbL: Float32Array;
  readonly kbR: Float32Array;
  readonly mkT: Float32Array;
  readonly mkS: Float32Array;

  // spatial hash (CSR)
  private readonly gx0: number;
  private readonly gz0: number;
  private readonly gw: number;
  private readonly gh: number;
  private readonly cellStart: Int32Array;
  private readonly cellItems: Int32Array;

  constructor(design: Design) {
    const spline = new PeriodicSpline([design.x, design.y, design.z], design.n);

    // ── arc-length table: t → s at 4 sub-steps per knot span
    const SUB = 4;
    const m = design.n * SUB;
    const tArr = new Float64Array(m + 1);
    const sArr = new Float64Array(m + 1);
    const e = new Float64Array(9);
    let px = 0, py = 0, pz = 0, s = 0;
    for (let k = 0; k <= m; k++) {
      const tt = Math.min(spline.period * (1 - 1e-12), (k / m) * spline.period);
      const i = spline.seg(tt);
      spline.eval(0, i, tt, e, 0); spline.eval(1, i, tt, e, 3); spline.eval(2, i, tt, e, 6);
      if (k > 0) s += Math.hypot(e[0] - px, e[3] - py, e[6] - pz);
      px = e[0]; py = e[3]; pz = e[6];
      tArr[k] = tt; sArr[k] = s;
    }
    this.length = s;
    const n = Math.max(16, Math.round(s / FRAME_DS));
    const ds = s / n;
    this.count = n;

    this.pos = new Float32Array(n * 3);
    this.tan = new Float32Array(n * 3);
    this.rgt = new Float32Array(n * 3);
    this.nrm = new Float32Array(n * 3);
    this.cur = new Float32Array(n);
    this.bnk = new Float32Array(n);
    this.wid = new Float32Array(n);
    this.rub = new Float32Array(n);
    this.kbL = new Float32Array(n);
    this.kbR = new Float32Array(n);
    this.mkT = new Float32Array(n);
    this.mkS = new Float32Array(n);

    // ── sample the spline at uniform arc length
    const rawCur = new Float64Array(n);
    const rawWid = new Float64Array(n);
    let cursor = 0;
    for (let i = 0; i < n; i++) {
      const target = i * ds;
      while (cursor < m && sArr[cursor + 1] < target) cursor++;
      const s0 = sArr[cursor], s1 = sArr[Math.min(m, cursor + 1)];
      const f = s1 > s0 ? (target - s0) / (s1 - s0) : 0;
      const tt = Math.min(spline.period * (1 - 1e-12), lerp(tArr[cursor], tArr[Math.min(m, cursor + 1)], f));
      const si = spline.seg(tt);
      spline.eval(0, si, tt, e, 0); spline.eval(1, si, tt, e, 3); spline.eval(2, si, tt, e, 6);
      const dx = e[1], dy = e[4], dz = e[7];
      const ddx = e[2], ddz = e[8];
      const l3 = Math.hypot(dx, dy, dz) || 1;
      this.pos[i * 3] = e[0]; this.pos[i * 3 + 1] = e[3]; this.pos[i * 3 + 2] = e[6];
      this.tan[i * 3] = dx / l3; this.tan[i * 3 + 1] = dy / l3; this.tan[i * 3 + 2] = dz / l3;
      // ── planar signed curvature, defined by  dT/ds = curvature · right.
      //
      // That definition is the whole contract: POSITIVE CURVATURE TURNS TOWARD
      // `right`, i.e. positive = turning right, which is what RoadSample
      // documents. With right = tangent × up it works out to −dθ/ds for the
      // heading θ = atan2(x', z'), because heading INCREASES toward +X and +X is
      // the driver's left. This used to be +dθ/ds (paired with the old, negated
      // `right`), so both signs flip together and the geometry is unchanged.
      const p2 = dx * dx + dz * dz;
      const pl = Math.sqrt(p2) || 1;
      rawCur[i] = (dx * ddz - ddx * dz) / (p2 * pl);
      // half-width comes from the design polyline (nearest control point)
      rawWid[i] = design.hw[Math.min(design.n - 1, Math.round((tt / spline.period) * design.n)) % design.n];
    }

    // Smooth the numeric curvature a touch, then derive banking from it and
    // smooth that much harder — camber has to ramp in over tens of metres or
    // the car gets kicked at the transition.
    const cur = boxBlur(rawCur, Math.max(1, Math.round(6 / ds)));
    const bnkRaw = new Float64Array(n);
    for (let i = 0; i < n; i++) bnkRaw[i] = clamp(cur[i] * BANK_GAIN, -MAX_BANK, MAX_BANK);
    const bnk = boxBlur(boxBlur(bnkRaw, Math.max(1, Math.round(14 / ds))), Math.max(1, Math.round(14 / ds)));
    const wid = boxBlur(boxBlur(rawWid, Math.max(1, Math.round(26 / ds))), Math.max(1, Math.round(26 / ds)));

    // Rubber build-up follows corner severity; kerbs get a dilate + taper.
    const rubRaw = new Float64Array(n);
    const kLRaw = new Float64Array(n);
    const kRRaw = new Float64Array(n);
    // ── Kerb placement.
    //
    //  Racing kerbs exist at APEXES. The gate used to open at R < 300 m, which
    //  on this layout is five of the twelve corners including two 260–270 m
    //  sweepers, and a 4 m dilate plus an 18 m run-out blur then pushed the run
    //  another 22 m either side — far enough onto the preceding straight that
    //  the review found "a long run of red/white racing kerb along the left
    //  verge of a dead-straight downhill section, on the outside of nothing".
    //
    //  R < 165 m keeps T7 (65 m), T8 (82 m) and T9 (135 m) — the whole
    //  south-east technical section, which is exactly where a circuit puts
    //  kerbing — and drops T1 (263 m), T12 (270 m) and T4 (341 m), which are
    //  fast sweepers that a real track edges with a flat run-off, not a
    //  sawtooth. R < 95 m keeps both sides on the two genuine hairpins.
    //
    //  The run-out blur is also shortened to 13 m: it IS the taper length, so it
    //  is also how far the run bleeds past the corner it belongs to.
    for (let i = 0; i < n; i++) {
      const k = Math.abs(cur[i]);
      rubRaw[i] = clamp(k * 250, 0, 1);
      if (k > 1 / 165) {
        // Inside of the corner: positive curvature turns RIGHT, so the inside is
        // the +right side, which is the side-1 kerb ribbon (`kbR`).
        if (cur[i] > 0) kRRaw[i] = 1; else kLRaw[i] = 1;
        if (k > 1 / 95) { kRRaw[i] = 1; kLRaw[i] = 1; }        // hairpins: both sides
      }
    }
    const rub = boxBlur(rubRaw, Math.max(1, Math.round(20 / ds)));
    // The blur radius IS the run-out length: 13 m of ramp at each end of a kerb
    // run, so the section necks down in plan and in height instead of stopping
    // dead in mid-air with a full-height red/white face showing.
    const kbL = boxBlur(dilate(kLRaw, Math.max(1, Math.round(3 / ds))), Math.max(1, Math.round(13 / ds)));
    const kbR = boxBlur(dilate(kRRaw, Math.max(1, Math.round(3 / ds))), Math.max(1, Math.round(13 / ds)));

    // ── bake the frames
    const up = _v0, t = _v1, r = _v2, nn = _v3;
    for (let i = 0; i < n; i++) {
      this.cur[i] = cur[i];
      this.bnk[i] = bnk[i];
      this.wid[i] = clamp(wid[i], MIN_HALF_WIDTH, MAX_HALF_WIDTH);
      this.rub[i] = rub[i];
      this.kbL[i] = kbL[i] < 0.01 ? 0 : Math.min(1, kbL[i] * 1.15);
      this.kbR[i] = kbR[i] < 0.01 ? 0 : Math.min(1, kbR[i] * 1.15);
      t.set(this.tan[i * 3], this.tan[i * 3 + 1], this.tan[i * 3 + 2]);
      up.set(0, 1, 0);
      // right = tangent × up. THE TRUE VISUAL RIGHT — see the HANDEDNESS block
      // at the top of this file and of core/types.ts. This used to be up ×
      // tangent, i.e. exactly the negation of this, which is the visual LEFT
      // (it is +X at heading 0, and +X is the driver's left in a right-handed
      // Y-up engine). Everything derived from it flipped with it: the signed
      // curvature, the banking sign, the signed `lateral` out of `project`, and
      // the winding of all three ribbons.
      r.copy(t).cross(up).normalize();          // right  = tangent × up  (−X at heading 0)
      nn.copy(r).cross(t).normalize();          // normal = right × tangent (+Y when flat)
      // roll the frame about the tangent by the banking angle: positive banking
      // drops the right-hand edge, which is correct camber for a right-hander
      // (and `curvature` is positive on a right-hander, so `banking` and
      // `curvature` carry the same sign).
      const b = bnk[i];
      if (b !== 0) {
        const c = Math.cos(b), sn = Math.sin(b);
        const rx = r.x * c - nn.x * sn, ry = r.y * c - nn.y * sn, rz = r.z * c - nn.z * sn;
        const nx = r.x * sn + nn.x * c, ny = r.y * sn + nn.y * c, nz = r.z * sn + nn.z * c;
        r.set(rx, ry, rz).normalize();
        nn.set(nx, ny, nz).normalize();
      }
      this.rgt[i * 3] = r.x; this.rgt[i * 3 + 1] = r.y; this.rgt[i * 3 + 2] = r.z;
      this.nrm[i * 3] = nn.x; this.nrm[i * 3 + 1] = nn.y; this.nrm[i * 3 + 2] = nn.z;
    }

    // ── painted corner arrows: one per significant corner, on the approach
    const ARROW_LEN = 16;
    let i = 0;
    while (i < n) {
      if (Math.abs(cur[i]) > 1 / 500 && (i === 0 || Math.abs(cur[i - 1]) <= 1 / 500)) {
        // walk the run to find the peak curvature, then mark the entry
        let j = i, peak = 0;
        while (j < n && Math.abs(cur[j]) > 1 / 500) { peak = Math.max(peak, Math.abs(cur[j])); j++; }
        if (peak > 1 / 400 && (j - i) * ds > 40) {
          const dir = Math.sign(cur[i + Math.min(4, j - i - 1)]) || 1;
          const start = i * ds - 34 - ARROW_LEN;
          for (let k = 0; k < Math.ceil(ARROW_LEN / ds); k++) {
            const idx = (((Math.round(start / ds) + k) % n) + n) % n;
            const sLocal = k * ds;
            // never paint an arrow over the start/finish grid
            if (idx * ds < 70 || idx * ds > this.length - 90) continue;
            this.mkT[idx] = dir;
            this.mkS[idx] = sLocal;
          }
        }
        i = j;
      } else i++;
    }

    // ── spatial hash over the frame positions
    let bx0 = Infinity, bx1 = -Infinity, bz0 = Infinity, bz1 = -Infinity;
    for (let k = 0; k < n; k++) {
      const px2 = this.pos[k * 3], pz2 = this.pos[k * 3 + 2];
      if (px2 < bx0) bx0 = px2; if (px2 > bx1) bx1 = px2;
      if (pz2 < bz0) bz0 = pz2; if (pz2 > bz1) bz1 = pz2;
    }
    this.gx0 = bx0 - CELL; this.gz0 = bz0 - CELL;
    this.gw = Math.max(1, Math.ceil((bx1 - bx0) / CELL) + 2);
    this.gh = Math.max(1, Math.ceil((bz1 - bz0) / CELL) + 2);
    const cells = this.gw * this.gh;
    const counts = new Int32Array(cells + 1);
    const cellOf = new Int32Array(n);
    for (let k = 0; k < n; k++) {
      const cxi = clamp(Math.floor((this.pos[k * 3] - this.gx0) / CELL), 0, this.gw - 1);
      const czi = clamp(Math.floor((this.pos[k * 3 + 2] - this.gz0) / CELL), 0, this.gh - 1);
      const c = czi * this.gw + cxi;
      cellOf[k] = c;
      counts[c + 1]++;
    }
    for (let c = 0; c < cells; c++) counts[c + 1] += counts[c];
    this.cellStart = counts;
    this.cellItems = new Int32Array(n);
    const fill = Int32Array.from(counts.subarray(0, cells));
    for (let k = 0; k < n; k++) this.cellItems[fill[cellOf[k]]++] = k;
  }

  get ds(): number { return this.length / this.count; }

  wrap(s: number): number {
    const L = this.length;
    return ((s % L) + L) % L;
  }

  /** Allocation-free interpolated frame. `ext` may be null. */
  sample(s: number, out: RoadSample, ext: FrameExtras | null): RoadSample {
    const L = this.length, n = this.count;
    const sw = ((s % L) + L) % L;
    const f = sw / this.ds;
    const i = Math.min(n - 1, Math.floor(f));
    const j = (i + 1) % n;
    const a = f - i;
    const i3 = i * 3, j3 = j * 3;
    out.position.set(
      lerp(this.pos[i3], this.pos[j3], a),
      lerp(this.pos[i3 + 1], this.pos[j3 + 1], a),
      lerp(this.pos[i3 + 2], this.pos[j3 + 2], a),
    );
    out.tangent.set(
      lerp(this.tan[i3], this.tan[j3], a),
      lerp(this.tan[i3 + 1], this.tan[j3 + 1], a),
      lerp(this.tan[i3 + 2], this.tan[j3 + 2], a),
    ).normalize();
    out.right.set(
      lerp(this.rgt[i3], this.rgt[j3], a),
      lerp(this.rgt[i3 + 1], this.rgt[j3 + 1], a),
      lerp(this.rgt[i3 + 2], this.rgt[j3 + 2], a),
    ).normalize();
    out.curvature = lerp(this.cur[i], this.cur[j], a);
    out.banking = lerp(this.bnk[i], this.bnk[j], a);
    out.halfWidth = lerp(this.wid[i], this.wid[j], a);
    out.distance = sw;
    if (ext) {
      ext.normal.set(
        lerp(this.nrm[i3], this.nrm[j3], a),
        lerp(this.nrm[i3 + 1], this.nrm[j3 + 1], a),
        lerp(this.nrm[i3 + 2], this.nrm[j3 + 2], a),
      ).normalize();
      ext.rubber = lerp(this.rub[i], this.rub[j], a);
      ext.kerbL = lerp(this.kbL[i], this.kbL[j], a);
      ext.kerbR = lerp(this.kbR[i], this.kbR[j], a);
      // marks must not be blended across their boundary — nearest sample wins
      const near = a < 0.5 ? i : j;
      ext.markType = this.mkT[near];
      ext.markS = this.mkS[near] + (a < 0.5 ? a : a - 1) * this.ds;
    }
    return out;
  }

  /**
   * Nearest point on the centreline. Uniform-grid hash → local segment
   * projection. Anything within CELL metres of the road is found by the hash;
   * far-away queries fall back to a strided coarse scan plus a local refine, so
   * the cost is bounded and small either way.
   */
  project(x: number, z: number, out: { s: number; lateral: number }): { s: number; lateral: number } {
    const n = this.count, P = this.pos;
    let best = -1, bestD = Infinity;
    const cxi = Math.floor((x - this.gx0) / CELL);
    const czi = Math.floor((z - this.gz0) / CELL);
    for (let dz = -1; dz <= 1; dz++) {
      const cz = czi + dz;
      if (cz < 0 || cz >= this.gh) continue;
      for (let dx = -1; dx <= 1; dx++) {
        const cx = cxi + dx;
        if (cx < 0 || cx >= this.gw) continue;
        const c = cz * this.gw + cx;
        const e = this.cellStart[c + 1];
        for (let k = this.cellStart[c]; k < e; k++) {
          const idx = this.cellItems[k];
          const d = (P[idx * 3] - x) ** 2 + (P[idx * 3 + 2] - z) ** 2;
          if (d < bestD) { bestD = d; best = idx; }
        }
      }
    }
    if (best < 0) {
      // coarse-to-fine fallback for points far off the circuit
      const stride = Math.max(1, Math.round(CELL / this.ds));
      for (let k = 0; k < n; k += stride) {
        const d = (P[k * 3] - x) ** 2 + (P[k * 3 + 2] - z) ** 2;
        if (d < bestD) { bestD = d; best = k; }
      }
      const lo = best - stride, hi = best + stride;
      for (let k = lo; k <= hi; k++) {
        const idx = ((k % n) + n) % n;
        const d = (P[idx * 3] - x) ** 2 + (P[idx * 3 + 2] - z) ** 2;
        if (d < bestD) { bestD = d; best = idx; }
      }
    }
    // project onto the two adjoining segments and keep the closer one
    let bs = best * this.ds, bl = 0, bd = Infinity;
    for (let side = -1; side <= 0; side++) {
      const i = ((best + side) % n + n) % n;
      const j = (i + 1) % n;
      const ax = P[i * 3], az = P[i * 3 + 2];
      const bx = P[j * 3], bz = P[j * 3 + 2];
      const ex = bx - ax, ez = bz - az;
      const el = ex * ex + ez * ez;
      const t = el > 1e-9 ? clamp(((x - ax) * ex + (z - az) * ez) / el, 0, 1) : 0;
      const qx = ax + ex * t, qz = az + ez * t;
      const d = (qx - x) ** 2 + (qz - z) ** 2;
      if (d < bd) {
        bd = d;
        bs = (i + t) * this.ds;
        // sign the offset with the horizontal right vector at that point
        const rx = lerp(this.rgt[i * 3], this.rgt[j * 3], t);
        const rz = lerp(this.rgt[i * 3 + 2], this.rgt[j * 3 + 2], t);
        const rl = Math.hypot(rx, rz) || 1;
        bl = ((x - qx) * rx + (z - qz) * rz) / rl;
      }
    }
    out.s = this.wrap(bs);
    out.lateral = bl;
    return out;
  }
}

/** Periodic box blur of radius r. */
function boxBlur(src: Float64Array | Float32Array, r: number): Float64Array {
  const n = src.length;
  const out = new Float64Array(n);
  if (r < 1) { for (let i = 0; i < n; i++) out[i] = src[i]; return out; }
  let sum = 0;
  for (let k = -r; k <= r; k++) sum += src[((k % n) + n) % n];
  const inv = 1 / (2 * r + 1);
  for (let i = 0; i < n; i++) {
    out[i] = sum * inv;
    sum += src[(i + r + 1) % n] - src[(((i - r) % n) + n) % n];
  }
  return out;
}

/** Deterministic 1-D value noise, used to wander the roadside off a perfect offset. */
function hash1(x: number): number {
  const s = Math.sin(x * 12.9898) * 43758.5453;
  return s - Math.floor(s);
}
function noise1(x: number): number {
  const i = Math.floor(x), f = x - i;
  const u = f * f * (3 - 2 * f);
  return hash1(i) * (1 - u) + hash1(i + 1) * u;
}

/** Periodic max filter of radius r. */
function dilate(src: Float64Array, r: number): Float64Array {
  const n = src.length;
  const out = new Float64Array(n);
  for (let i = 0; i < n; i++) {
    let m = 0;
    for (let k = -r; k <= r; k++) m = Math.max(m, src[(((i + k) % n) + n) % n]);
    out[i] = m;
  }
  return out;
}

/** Tessellation multiplier per quality tier: >1 = coarser. */
export const TESS: Record<'low' | 'medium' | 'high' | 'ultra', number> = {
  low: 1.9, medium: 1.4, high: 1.0, ultra: 0.82,
};

/**
 * Adaptive tessellation step at arc length `s`. Chord sagitta is held under
 * ~3 cm horizontally and ~2 cm vertically (step = sqrt(8·eps/kappa)), which is
 * what keeps crests from showing facets against the sky while straights cost
 * almost nothing. Kerb runs are clamped finer so the taper reads cleanly.
 */
export function stepFor(p: RoadPath, s: number, tess: number): number {
  const i = Math.min(p.count - 1, Math.floor(p.wrap(s) / p.ds));
  const j = (i + 1) % p.count;
  const kh = Math.abs(p.cur[i]);
  // vertical curvature from the change in the tangent's Y component
  const kv = Math.abs(p.tan[j * 3 + 1] - p.tan[i * 3 + 1]) / p.ds;
  let step = 40;
  if (kh > 1e-6) step = Math.min(step, Math.sqrt((8 * 0.03) / kh));
  if (kv > 1e-7) step = Math.min(step, Math.sqrt((8 * 0.02) / kv));
  if (p.kbL[i] > 0.02 || p.kbR[i] > 0.02) step = Math.min(step, 4.5);
  return clamp(step * tess, 2.2 * tess, 16 * tess);
}

// ───────────────────────────────────────────────── module scratch

const _v0 = new THREE.Vector3();
const _v1 = new THREE.Vector3();
const _v2 = new THREE.Vector3();
const _v3 = new THREE.Vector3();
const _v4 = new THREE.Vector3();
const _v5 = new THREE.Vector3();
const _proj = { s: 0, lateral: 0 };
/** Verge cross-section scratch: station heights, swale depth and lateral offset. */
const _vy = new Float64Array(12);
const _vt = new Float64Array(12);
const _vm = new Float64Array(12);

/** Reusable buffer set for one ribbon under construction. */
class RibbonBuffer {
  pos: number[] = [];
  nrm: number[] = [];
  uv: number[] = [];
  a4: number[] = [];
  a3: number[] = [];
  a2: number[] = [];
  a1: number[] = [];
  idx: number[] = [];
  vert = 0;

  reset(): void {
    this.pos.length = 0; this.nrm.length = 0; this.uv.length = 0;
    this.a4.length = 0; this.a3.length = 0; this.a2.length = 0; this.a1.length = 0;
    this.idx.length = 0; this.vert = 0;
  }

  /** Two triangles for the quad (i0,i1 = section A, j0,j1 = section B). */
  quad(a0: number, b0: number, a1: number, b1: number): void {
    // a0=v[i][j] b0=v[i+1][j] a1=v[i][j+1] b1=v[i+1][j+1]
    this.idx.push(a0, b0, a1, b0, b1, a1);
  }

  toGeometry(named: { a4?: string; a3?: string; a2?: string; a1?: string }): THREE.BufferGeometry {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.nrm, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2));
    if (named.a4) g.setAttribute(named.a4, new THREE.Float32BufferAttribute(this.a4, 4));
    if (named.a3) g.setAttribute(named.a3, new THREE.Float32BufferAttribute(this.a3, 3));
    if (named.a2) g.setAttribute(named.a2, new THREE.Float32BufferAttribute(this.a2, 2));
    if (named.a1) g.setAttribute(named.a1, new THREE.Float32BufferAttribute(this.a1, 1));
    g.setIndex(this.vert > 65535 ? this.idx : new THREE.Uint16BufferAttribute(this.idx, 1));
    g.computeBoundingSphere();
    g.computeBoundingBox();
    return g;
  }
}

// ───────────────────────────────────────────────── ribbon construction

export interface ChunkGeometry {
  road: THREE.BufferGeometry;
  verge: THREE.BufferGeometry;
  kerb: THREE.BufferGeometry | null;
  /** Arc-length span of this chunk, for diagnostics. */
  s0: number;
  s1: number;
  sections: number;
}

type Tier = 'low' | 'medium' | 'high' | 'ultra';

/** Across-profile of the tarmac in normalised-u space, by tier. */
function acrossProfile(tier: Tier): number[] {
  if (tier === 'low') return [-1, -0.5, 0, 0.5, 1];
  if (tier === 'medium') return [-1, -0.7, -0.35, 0, 0.35, 0.7, 1];
  return [-1, -0.86, -0.62, -0.34, 0, 0.34, 0.62, 0.86, 1];
}

/**
 * Across-profile of the verge in metres out from the shoulder edge.
 *
 * The stations are placed for the *ditch*: a hardcore strip in the first ~40 cm,
 * the near bank, the invert around 1.6–2.2 m, the far bank, and the bench edge
 * where the terrain's cut/fill batter takes over. A ditch needs a station on
 * each bank and one in the invert or it is just a dent.
 */
function vergeProfile(tier: Tier): number[] {
  if (tier === 'low') return [0, 1.45, VERGE_W];
  if (tier === 'medium') return [0, 0.75, 1.55, 2.20, VERGE_W];
  return [0, 0.38, 0.95, 1.50, 2.05, VERGE_W];
}

/**
 * Emit the chunked ribbons. Pure: takes the baked path plus a ground-height
 * probe and returns geometry, so it can be exercised without a GL context.
 *
 * Chunk boundaries land on shared section positions and every vertex is placed
 * by the same code path for all three ribbons, so adjacent chunks and adjacent
 * ribbons agree to the last bit — there is no seam to leak light through. The
 * verge additionally hangs a steep apron below the sampled ground so that even
 * if the terrain disagrees with us (no corridor grading available, or a coarser
 * LOD tile), the intersection is transverse and cannot show a gap or z-fight.
 */
export function buildRibbons(
  path: RoadPath,
  tier: Tier,
  sampleHeight: (x: number, z: number) => number,
): ChunkGeometry[] {
  const tess = TESS[tier];
  const nChunks = clamp(Math.round(path.length / CHUNK_LEN), 12, 48);
  const chunkLen = path.length / nChunks;
  const acrossU = acrossProfile(tier);
  const vergeM = vergeProfile(tier);
  const aN = acrossU.length;
  const rowW = aN + 4;                 // + two edge-lip and two shoulder vertices
  const vN = vergeM.length + 1;        // + the apron vertex

  const road = new RibbonBuffer();
  const kerb = new RibbonBuffer();
  const verge = new RibbonBuffer();
  const sample: RoadSample = {
    position: new THREE.Vector3(), tangent: new THREE.Vector3(), right: new THREE.Vector3(),
    halfWidth: 8, banking: 0, curvature: 0, distance: 0,
  };
  const ext = createFrameExtras();
  const out: ChunkGeometry[] = [];

  for (let c = 0; c < nChunks; c++) {
    const s0 = c * chunkLen, s1 = (c + 1) * chunkLen;
    // Texture-space origin for this chunk: arc length reduced by a whole number
    // of supertiles, so the sampler sees a small coordinate and the pattern
    // still runs unbroken across the chunk join.
    const uvOrigin = Math.floor(s0 / UV_SUPERTILE) * UV_SUPERTILE;
    // adaptive section list, snapped to the chunk ends so neighbours share rows
    const sections: number[] = [s0];
    let s = s0;
    while (s < s1 - 1e-6) {
      s = Math.min(s1, s + stepFor(path, s, tess));
      sections.push(s);
    }
    if (sections.length > 3) {
      // avoid a hairline last row when the chunk end lands just past a step
      const last = sections[sections.length - 1] - sections[sections.length - 2];
      if (last < 0.35 * stepFor(path, s1, tess)) sections.splice(sections.length - 2, 1);
    }

    road.reset(); kerb.reset(); verge.reset();
    const rows = sections.length;
    const edge = new Float64Array(rows * 6);      // [L.xyz, R.xyz] per row
    const kerbT = new Float64Array(rows * 2);     // kerb taper per side per row

    for (let i = 0; i < rows; i++) {
      const ss = sections[i];
      path.sample(ss, sample, ext);
      const hw = sample.halfWidth;
      const uS = 1 + SHOULDER_W / hw;
      // Crown flattens out as the corner gets banked: a banked road drains to
      // the inside, so keeping a crown there would just trap water on the crest.
      const crown = hw * CROWN * (1 - Math.min(1, Math.abs(sample.banking) / MAX_BANK) * 0.85);
      const P = sample.position, R = sample.right, N = ext.normal, T = sample.tangent;
      kerbT[i * 2] = ext.kerbL;
      kerbT[i * 2 + 1] = ext.kerbR;

      // ── tarmac + edge lip + shoulder ─────────────────────────────────────
      //    Vertex order across the row:
      //      0          left sealed-shoulder outer edge   (u = −uS)
      //      1          left asphalt lip, LIP_W outside the tarmac edge
      //      2 … aN+1   the tarmac profile itself
      //      aN+2       right asphalt lip
      //      aN+3       right sealed-shoulder outer edge
      //    The lip pair is what turns EDGE_LIP into a visible 3.5 cm step
      //    instead of a marginally steeper shoulder ramp: the whole drop lands
      //    inside 6 cm, which is a hard shading break in raking light and the
      //    single cue that says this carriageway was laid rather than painted
      //    onto the ground.
      const uLip = 1 + LIP_W / hw;
      for (let k = 0; k < rowW; k++) {
        const isL = k === 0, isR = k === rowW - 1;
        const isLipL = k === 1, isLipR = k === rowW - 2;
        const u = isL ? -uS : isR ? uS : isLipL ? -uLip : isLipR ? uLip : acrossU[k - 2];
        const lat = u * hw;
        let dy: number, slope: number;   // slope = dY/dlat, for the analytic normal
        if (isL || isR) {
          const over = Math.abs(lat) - hw - LIP_W;
          dy = -crown - EDGE_LIP - SHOULDER_FALL * over;
          slope = -Math.sign(lat) * SHOULDER_FALL;
        } else if (isLipL || isLipR) {
          dy = -crown - EDGE_LIP;
          slope = (-Math.sign(lat) * EDGE_LIP) / LIP_W * 0.5;
        } else {
          dy = -crown * u * u;
          slope = (-2 * crown * u) / hw;
        }
        _v4.copy(P).addScaledVector(R, lat).addScaledVector(N, dy);
        _v5.copy(N).addScaledVector(R, -slope).normalize();
        road.pos.push(_v4.x, _v4.y, _v4.z);
        road.nrm.push(_v5.x, _v5.y, _v5.z);
        road.uv.push(u, ss);
        road.a4.push(hw, sample.curvature, sample.banking, ext.rubber);
        road.a3.push(T.x, T.y, T.z);
        road.a2.push(ext.markType, ext.markS);
        road.a1.push(ss - uvOrigin);
        if (isL) { edge[i * 6] = _v4.x; edge[i * 6 + 1] = _v4.y; edge[i * 6 + 2] = _v4.z; }
        if (isR) { edge[i * 6 + 3] = _v4.x; edge[i * 6 + 4] = _v4.y; edge[i * 6 + 5] = _v4.z; }
      }
      road.vert += rowW;

      // ── kerbs: emitted for both sides on every row; the index pass decides
      //    which quads actually exist, so a run can start and stop anywhere.
      for (let side = 0; side < 2; side++) {
        const sgn = side === 0 ? -1 : 1;
        const taper = side === 0 ? ext.kerbL : ext.kerbR;
        // Lateral offsets from the tarmac edge and heights relative to the
        // tarmac surface there. The ~7 mm floor on the lift means a tapered
        // kerb end is never coplanar with the tarmac (which would z-fight);
        // the last entry is the drop face.
        //
        // Two things the review caught are fixed here by construction:
        //  • The kerb is now SET INTO the ground. Its outer face runs down to
        //    34 cm below the tarmac plane while the sealed shoulder beside it
        //    sits ~5 cm below — so the face is cut off by the shoulder surface
        //    and the kerb reads as a bedded object rather than a strip resting
        //    on the ground with daylight under it. The whole section also lives
        //    inside SHOULDER_W, so its foot is never over open verge.
        //  • It has a real RUN-OUT. `tp` is a smoothstep of the taper, and it
        //    drives the plan width as well as the height, so a run tapers to a
        //    narrow flush strip over the last ~18 m instead of terminating in
        //    mid-air at full section.
        const tp = taper * taper * (3 - 2 * taper);
        const wK = 0.34 + 0.66 * tp;
        // 80 mm of rise at full section, up from 71 mm: the review read the kerb
        // as "a flat painted strip with no profile", and 80 mm is the top of the
        // real 60–80 mm range, so it is the most height this can honestly carry.
        // The top falls 6 mm across its width (a real kerb drains outwards) and
        // the outer station is pulled in to 0.62 so the last 4 cm of the section
        // is a near-vertical chamfer into the buried face rather than a soft
        // rounding — that hard break is what catches raking light.
        const off = [-0.06, 0.16 * wK, 0.62 * wK, 0.68 * wK];
        const lift = [0.007 + 0.005 * tp, 0.009 + 0.071 * tp, 0.007 + 0.065 * tp, -0.34];
        for (let k = 0; k < 4; k++) {
          _v4.copy(P).addScaledVector(R, sgn * (hw + off[k])).addScaledVector(N, -crown + lift[k]);
          if (k === 3) _v5.copy(R).multiplyScalar(sgn * 0.92).addScaledVector(N, 0.38).normalize();
          else _v5.copy(N);
          kerb.pos.push(_v4.x, _v4.y, _v4.z);
          kerb.nrm.push(_v5.x, _v5.y, _v5.z);
          kerb.uv.push(k / 3, ss);
          // The kerb shader needs the same along-road tangent the tarmac gets:
          // without it, it built its normal-mapping frame from a world axis, so
          // the sawtooth rumble ridges ran along world +Z regardless of which way
          // the kerb was pointing and only lit correctly on the parts of the lap
          // that happen to run east-west.
          kerb.a3.push(T.x, T.y, T.z);
          kerb.a2.push(sgn, taper);
        }
      }
      kerb.vert += 8;

      // ── verge: an actual roadside cross-section, not a ramp.
      //    hardcore shoulder at a 4.5 % cross-fall → drainage ditch (deep on
      //    the cut side, a rounded hinge on the fill side) → graded ground →
      //    an apron buried below the ground so no gap can ever show.
      //
      //    Two rules keep the join watertight: every station is clamped to sit
      //    above the ground the terrain actually reports, and no station may
      //    rise above the tarmac edge it hangs from.
      for (let side = 0; side < 2; side++) {
        const sgn = side === 0 ? -1 : 1;
        const o = side === 0 ? i * 6 : i * 6 + 3;
        const baseX = edge[o], baseY = edge[o + 1], baseZ = edge[o + 2];

        // ── station offsets for this row, with the OUTER edge wandering.
        //    Two decades of wander: a ~30 m meander that moves the whole edge in
        //    and out, and a ~3 m ragged component on top of it. Everything
        //    inboard of the last graded station is left exactly where the
        //    cross-section design put it, so the hardcore strip and the ditch
        //    keep their widths and only the boundary with the terrain frays.
        //    The `side` term in these seeds only decorrelates the two sides from
        //    each other — nothing about it is handed. Since side 0 is now the
        //    driver's LEFT (it was the right before the handedness fix), the two
        //    noise streams have swapped sides: the widths, depths, statistics and
        //    the cut/fill response are identical, the fray pattern is the mirror
        //    of what it was. This is the only part of the three ribbons whose
        //    vertices are not bit-identical across that change.
        const lastIdx = vergeM.length - 1;
        const wLo = noise1(ss * 0.033 + side * 41.3) - 0.5;
        const wHi = noise1(ss * 0.34 + side * 17.9) - 0.5;
        const outW = clamp(VERGE_W + (wLo * 1.55 + wHi * 0.65) * VERGE_WOBBLE,
          vergeM[lastIdx - 1] + 0.30, VERGE_W + VERGE_WOBBLE);
        for (let k = 0; k < vN; k++) {
          _vm[k] = k === vergeM.length ? outW + APRON_W
            : k === lastIdx ? outW : vergeM[k];
        }

        _v4.set(baseX, 0, baseZ).addScaledVector(R, sgn * outW);
        const groundY = sampleHeight(_v4.x, _v4.z) + 0.06;
        // Cut or fill? The graded bench is flat out to the outer verge edge, so
        // asking the ground right beside the verge tells us nothing — probe
        // past the batter instead. Ground that climbs away above the road is a
        // cutting and gets a real drainage channel; a fill slope only gets a
        // hinge.
        _v4.set(baseX, 0, baseZ).addScaledVector(R, sgn * (VERGE_W + BATTER_W + 4));
        const outerY = sampleHeight(_v4.x, _v4.z);
        const cutSide = clamp((outerY - baseY) / 4 + 0.15, 0, 1);
        // Low-frequency wander so the roadside is never a perfect offset curve.
        const wob = 0.78 + 0.44 * noise1(ss * 0.021 + side * 53.7);
        const dCentre = VERGE_W * 0.42 * wob;
        const dWidth = 1.3 * wob;

        // pass 1: heights (needs neighbours for an honest normal)
        for (let k = 0; k < vN; k++) {
          const apron = k === vergeM.length;
          const m = _vm[k];
          if (apron) { _vy[k] = Math.min(groundY, baseY) - APRON_DROP; _vt[k] = 0; continue; }
          // Station 0 IS the road's shoulder vertex. It is pinned, not clamped:
          // the weld between the two ribbons is worth more than any correction
          // the ground clamp below could make here.
          if (k === 0) { _vy[0] = baseY; _vt[0] = 0; continue; }
          const f = clamp(m / outW, 0, 1);
          const ramp = baseY - Math.min(m, 1.0) * 0.045;
          let y = lerp(ramp, groundY, smoothstep(0, 1, f));
          const tr = clamp(1 - Math.abs(m - dCentre) / dWidth, 0, 1);
          const trough = tr * tr * (3 - 2 * tr);
          y -= (0.14 + 0.40 * cutSide) * trough;
          // Ceiling: the roadside may never bulge up over the tarmac it hangs
          // from, but past the hardcore strip it is allowed to climb at 1:1.8
          // to start the cut face, so the bench does not end on a shelf where
          // the terrain's batter begins.
          const cap = baseY + Math.max(0, m - 0.8) * 0.55;
          if (y > cap) y = cap;
          // Floor: the verge must sit above the ground the terrain actually
          // reports, or terrain shows through as a sliver along the road edge.
          // This is the rule that cannot bend.
          _v4.set(baseX, 0, baseZ).addScaledVector(R, sgn * m);
          const gh = sampleHeight(_v4.x, _v4.z) + 0.045;
          if (y < gh) y = gh;
          // ── the spoil berm, and why the ditch needs one.
          //
          // `flattenCorridor` grades the whole bench to ONE datum, and that
          // datum is already below every part of the built roadway. So a trough
          // cut into the verge is always clamped straight back out by the floor
          // rule above and the roadside stays a plain monotonic ramp — which is
          // exactly why the last pass had no drainage anywhere on the lap
          // despite the code above asking for it.
          //
          // Depth therefore has to come from ABOVE the datum, not below it:
          // a low bank of spoil on the far side of the invert, which is what an
          // excavator actually leaves along the toe of a cutting. Raising the
          // ribbon is always safe (it can only hide terrain, never expose it),
          // so this is added after the floor clamp. It fades to nothing before
          // the outer station so the ribbon still welds flush to the terrain.
          const bermC = dCentre + dWidth * 0.42;
          const bw = Math.max(0.35, dWidth * 0.60);
          const bt = clamp(1 - Math.abs(m - bermC) / bw, 0, 1);
          const berm = bt * bt * (3 - 2 * bt) * smoothstep(outW, outW * 0.58, m);
          y += (0.09 + 0.30 * cutSide) * berm;
          if (y > cap) y = cap;
          _vy[k] = y;
          // AO/damp-silt shading follows the invert only — the berm crest is
          // spoil standing proud, not the bottom of a wet channel.
          _vt[k] = trough;
        }

        // pass 2: emit
        for (let k = 0; k < vN; k++) {
          const apron = k === vergeM.length;
          const m = _vm[k];
          const f = clamp(m / outW, 0, 1);
          const mPrev = k === 0 ? 0 : _vm[k - 1];
          const mNext = k === vN - 1 ? m : _vm[k + 1];
          const yPrev = k === 0 ? baseY : _vy[k - 1];
          const yNext = k === vN - 1 ? _vy[k] : _vy[k + 1];
          const span = Math.max(0.05, mNext - mPrev);
          const dyd = (yNext - yPrev) / span;
          _v4.set(baseX, 0, baseZ).addScaledVector(R, sgn * m);
          _v4.y = _vy[k];
          verge.pos.push(_v4.x, _v4.y, _v4.z);
          _v5.set(0, 1, 0).addScaledVector(R, -sgn * dyd).normalize();
          verge.nrm.push(_v5.x, _v5.y, _v5.z);
          verge.uv.push(m, ss);
          verge.a2.push(clamp(f * 1.15, 0, 1), apron ? 0.55 : 1 - 0.35 * _vt[k]);
        }
      }
      verge.vert += vN * 2;

      // ── indices: quads bridge row i-1 → row i.
      //
      //    WINDING. A quad (row i−1 → row i, station k → k+1) faces UP only when
      //    cross(tangent, acrossDirection) points up, and with the corrected
      //    basis cross(tangent, right) = −up. So every ribbon whose stations run
      //    outward along +right must be wound the other way round, and every
      //    ribbon running along −right must not be. That is the opposite of what
      //    this code did when `right` was the visual left, and getting it wrong
      //    turns the road into back-faces that vanish and cast no shadow.
      //    Verified by summing face normals — see the handedness probe.
      if (i > 0) {
        const a = (i - 1) * rowW, b = i * rowW;
        // the tarmac row runs from −right (k = 0) to +right (k = rowW−1)
        for (let k = 0; k < rowW - 1; k++) road.quad(a + k + 1, b + k + 1, a + k, b + k);

        const ka = (i - 1) * 8, kb = i * 8;
        for (let side = 0; side < 2; side++) {
          const o = side * 4;
          if (kerbT[(i - 1) * 2 + side] > 0.02 && kerbT[i * 2 + side] > 0.02) {
            for (let k = 0; k < 3; k++) {
              // side 0 runs outward along −right, so it is the one wound directly
              if (side === 0) kerb.quad(ka + o + k, kb + o + k, ka + o + k + 1, kb + o + k + 1);
              else kerb.quad(ka + o + k + 1, kb + o + k + 1, ka + o + k, kb + o + k);
            }
          }
        }

        const va = (i - 1) * vN * 2, vb = i * vN * 2;
        for (let side = 0; side < 2; side++) {
          const o = side * vN;
          for (let k = 0; k < vN - 1; k++) {
            if (side === 0) verge.quad(va + o + k, vb + o + k, va + o + k + 1, vb + o + k + 1);
            else verge.quad(va + o + k + 1, vb + o + k + 1, va + o + k, vb + o + k);
          }
        }
      }
    }

    out.push({
      road: road.toGeometry({ a4: 'aRoad', a3: 'aAlong', a2: 'aMark', a1: 'aTexS' }),
      verge: verge.toGeometry({ a2: 'aVerge' }),
      kerb: kerb.idx.length > 0 ? kerb.toGeometry({ a3: 'aAlong', a2: 'aKerb' }) : null,
      s0, s1, sections: rows,
    });
  }
  return out;
}

// ───────────────────────────────────────────────── the subsystem

export class RoadNetwork implements IRoadNetwork {
  readonly object = new THREE.Group();
  readonly checkpoints: number[] = [];
  readonly length: number;

  private path: RoadPath;
  private mats: RoadMaterials;
  private geoms: THREE.BufferGeometry[] = [];
  private wet = 0;
  private extras = createFrameExtras();
  private scratch: RoadSample = {
    position: new THREE.Vector3(), tangent: new THREE.Vector3(), right: new THREE.Vector3(),
    halfWidth: 8, banking: 0, curvature: 0, distance: 0,
  };
  /** Name of the terrain grading method that was found, for diagnostics. */
  gradedWith = 'none';

  constructor(private ctx: GameContext) {
    const design = designCircuit((x, z) => ctx.terrain.sampleHeight(x, z));
    this.path = new RoadPath(design);
    this.length = this.path.length;

    for (let i = 0; i < CHECKPOINT_COUNT; i++) {
      this.checkpoints.push((i / CHECKPOINT_COUNT) * this.length);
    }

    // Grade the terrain to the road BEFORE building geometry: the verge blends
    // to whatever `sampleHeight` returns, so it must see the graded ground.
    this.gradeTerrain();

    this.mats = createRoadMaterials(ctx, this.length);
    this.build();

    this.object.name = 'road';
    this.object.matrixAutoUpdate = false;
    this.object.updateMatrix();
  }

  // ── terrain corridor grading ────────────────────────────────────────────
  /**
   * Ask the terrain to cut/fill a flat corridor under the tarmac. The method
   * name is not part of the frozen contract (ITerrain has no grading entry
   * point), so we probe the terrain object for any of the plausible names and
   * call it with a couple of argument shapes. The corridor points double as
   * Vector3s and as `{x,y,z,width,halfWidth,blend}` records so either style of
   * signature can consume them. If the terrain offers nothing, the road still
   * meets the ground: the verge ribbon interpolates to the sampled ground
   * height and hangs an apron below it.
   */
  private gradeTerrain(): void {
    const t = this.ctx.terrain as unknown as Record<string, unknown>;
    const step = 6;
    const n = Math.max(8, Math.round(this.length / step));
    const pts: THREE.Vector3[] = [];
    const s = this.scratch;
    let maxHW = 0;
    for (let i = 0; i < n; i++) {
      this.path.sample((i / n) * this.length, s, null);
      // The corridor must be flat all the way out to the OUTER verge edge,
      // otherwise the verge ribbon is blending towards ground that is still
      // rising, and the two disagree.
      // + VERGE_WOBBLE so the flat bench still reaches the widest excursion of
      // the frayed outer edge; beyond that the batter's flat tail takes over.
      const half = s.halfWidth + SHOULDER_W + VERGE_W + VERGE_WOBBLE;
      maxHW = Math.max(maxHW, half);
      // ── corridor datum.
      // The terrain has to sit under the LOWEST point of the built roadway,
      // not under the centreline. The cross-section drops by the crown, the
      // asphalt edge lip and the shoulder cross-fall, and on a superelevated
      // corner the outer edge drops by the full banking arm as well. Grading
      // to the centreline (what this used to do) left the ground standing
      // 6–12 cm proud of the shoulder everywhere and up to a metre proud on
      // the hairpins — which is the bright sliver of terrain the critics saw
      // running along the road edge, and the raised seam ridge with it.
      const crown = s.halfWidth * CROWN;
      const arm = s.halfWidth + SHOULDER_W;
      const bankDrop = Math.abs(Math.sin(s.banking)) * arm;
      const y = s.position.y - crown - EDGE_LIP - SHOULDER_FALL * SHOULDER_W - bankDrop - VERGE_FALL;
      const p = new THREE.Vector3(s.position.x, y, s.position.z) as THREE.Vector3 &
        Record<string, number>;
      p.halfWidth = half;
      p.width = half * 2;
      p.radius = half;
      // Bench + batter. The bench is exactly the built roadway (tarmac,
      // shoulder, hardcore, ditch) and nothing more — ~8.5 m at the widest —
      // and the batter is the BATTER_W blend beyond it. That is the cut and
      // fill: on the uphill side the ground is sliced back to the ditch and
      // climbs away over 18 m; on the downhill side it is built out to the
      // ditch and falls away over 18 m. The pair of them ARE the roadside
      // silhouette, and the total corridor footprint is now ~21 m per side
      // instead of the 41 m flat apron the review saw taped over the hills.
      p.blend = BATTER_W;
      p.falloff = BATTER_W;
      p.height = y;
      p.s = (i / n) * this.length;
      pts.push(p);
    }
    const names = [
      'flattenCorridor', 'carveCorridor', 'carveRoadCorridor', 'flattenRoadCorridor',
      'applyRoadCorridor', 'gradeCorridor', 'gradeRoadCorridor', 'setRoadCorridor',
      'addRoadCorridor', 'registerRoadCorridor', 'flattenAlongRoad', 'carveRoad',
      'applyRoad', 'flatten', 'carve',
    ];
    for (const nm of names) {
      const fn = t[nm];
      if (typeof fn !== 'function') continue;
      const call = fn as (...args: unknown[]) => unknown;
      const shapes: unknown[][] = [
        [pts, maxHW, BATTER_W],
        [pts, { halfWidth: maxHW, blend: BATTER_W, falloff: BATTER_W, width: maxHW * 2 }],
        [pts],
        [this],
      ];
      for (const args of shapes) {
        try {
          call.apply(this.ctx.terrain, args);
          this.gradedWith = `${nm}(${args.length})`;
          return;
        } catch {
          /* try the next shape */
        }
      }
    }
  }

  // ── geometry ────────────────────────────────────────────────────────────

  private build(): void {
    const chunks = buildRibbons(
      this.path,
      this.ctx.quality.tier,
      (x, z) => this.ctx.terrain.sampleHeight(x, z),
    );
    for (let c = 0; c < chunks.length; c++) {
      const ch = chunks[c];
      this.addMesh(ch.road, this.mats.road, `road_${c}`);
      this.addMesh(ch.verge, this.mats.verge, `verge_${c}`);
      if (ch.kerb) this.addMesh(ch.kerb, this.mats.kerb, `kerb_${c}`);
    }
  }

  private addMesh(g: THREE.BufferGeometry, m: THREE.Material, name: string): void {
    const mesh = new THREE.Mesh(g, m);
    mesh.name = name;
    mesh.receiveShadow = true;
    mesh.castShadow = false;
    mesh.matrixAutoUpdate = false;
    mesh.updateMatrix();
    this.geoms.push(g);
    this.object.add(mesh);
  }

  // ── IRoadNetwork ────────────────────────────────────────────────────────

  sampleAt(s: number, out: RoadSample): RoadSample {
    return this.path.sample(s, out, null);
  }

  /** Full sample including kerb/rubber/marking data. Allocation-free. */
  sampleFull(s: number, out: RoadSample, ext: FrameExtras): RoadSample {
    return this.path.sample(s, out, ext);
  }

  /**
   * `lateral` is SIGNED along `RoadSample.right`: POSITIVE = THE DRIVER'S RIGHT
   * (see the HANDEDNESS block at the top of this file). Before this pass the
   * sign was the mirror of that, so any caller that used it to pick a *side*
   * rather than a distance was placing content on the wrong one. Callers doing
   * off-track tests only want the magnitude — use Math.abs().
   */
  projectPoint(x: number, z: number): { s: number; lateral: number } {
    this.path.project(x, z, _proj);
    return { s: _proj.s, lateral: _proj.lateral };
  }

  /** Allocation-free variant for per-frame callers. Same sign rule as above. */
  project(x: number, z: number, out: { s: number; lateral: number }): { s: number; lateral: number } {
    return this.path.project(x, z, out);
  }

  isOnRoad(x: number, z: number): boolean {
    this.path.project(x, z, _proj);
    this.path.sample(_proj.s, this.scratch, null);
    return Math.abs(_proj.lateral) <= this.scratch.halfWidth;
  }

  /** Half-width of tarmac at a world point (used for off-track feathering). */
  halfWidthAt(s: number): number {
    this.path.sample(s, this.scratch, null);
    return this.scratch.halfWidth;
  }

  update(dt: number, camera: THREE.Camera): void {
    const rain = this.ctx.env?.state?.rain ?? 0;
    // Roads wet fast and dry slowly — puddles outlive the shower.
    const rate = rain > this.wet ? 0.5 : 0.055;
    this.wet += (rain - this.wet) * (1 - Math.exp(-rate * dt * 6));
    this.mats.setWetness(clamp(this.wet, 0, 1));
    this.mats.setTime(this.ctx.time);
    this.mats.setDaylight(this.ctx.env?.state?.daylight ?? 1);
    void camera;
  }

  dispose(): void {
    for (const g of this.geoms) g.dispose();
    this.geoms.length = 0;
    this.object.clear();
    this.mats.dispose();
  }

  // ── diagnostics (used by the offline layout validator) ───────────────────
  get pathRef(): RoadPath { return this.path; }
}

/**
 * Offline layout report — not used by the game, but keeps the authored circuit
 * honest. Returns length, extents, tightest radius, steepest grade, worst
 * vertical curvature, earthworks depth and the closest non-adjacent approach
 * (a self-intersection sniffer).
 */
export function circuitReport(sampleHeight: (x: number, z: number) => number): Record<string, number> {
  const d = designCircuit(sampleHeight);
  const p = new RoadPath(d);
  const n = p.count, ds = p.ds;
  let minR = Infinity, maxGrade = 0, maxKv = 0, minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
  let maxCut = 0, minY = Infinity, maxY = -Infinity;
  for (let i = 0; i < n; i++) {
    const k = Math.abs(p.cur[i]);
    if (k > 1e-6) minR = Math.min(minR, 1 / k);
    maxGrade = Math.max(maxGrade, Math.abs(p.tan[i * 3 + 1]));
    const j = (i + 1) % n;
    maxKv = Math.max(maxKv, Math.abs(p.tan[j * 3 + 1] - p.tan[i * 3 + 1]) / ds);
    const x = p.pos[i * 3], y = p.pos[i * 3 + 1], z = p.pos[i * 3 + 2];
    minX = Math.min(minX, x); maxX = Math.max(maxX, x);
    minZ = Math.min(minZ, z); maxZ = Math.max(maxZ, z);
    minY = Math.min(minY, y); maxY = Math.max(maxY, y);
    maxCut = Math.max(maxCut, Math.abs(y - sampleHeight(x, z)));
  }
  // closest approach between points more than 220 m apart along the lap
  let minApproach = Infinity;
  const stride = Math.max(1, Math.round(6 / ds));
  for (let i = 0; i < n; i += stride) {
    for (let j = i + stride; j < n; j += stride) {
      const alongGap = Math.min((j - i) * ds, p.length - (j - i) * ds);
      if (alongGap < 220) continue;
      const d2 = (p.pos[i * 3] - p.pos[j * 3]) ** 2 + (p.pos[i * 3 + 2] - p.pos[j * 3 + 2]) ** 2;
      if (d2 < minApproach) minApproach = d2;
    }
  }
  // curvature continuity across the seam
  const seam = Math.abs(p.cur[0] - p.cur[n - 1]);

  // banking and kerb coverage
  let maxBankDeg = 0, kerbMetres = 0, arrowMetres = 0, minHW = Infinity, maxHW = 0;
  for (let i = 0; i < n; i++) {
    maxBankDeg = Math.max(maxBankDeg, (Math.abs(p.bnk[i]) * 180) / Math.PI);
    if (p.kbL[i] > 0.02 || p.kbR[i] > 0.02) kerbMetres += ds;
    if (Math.abs(p.mkT[i]) > 0.5) arrowMetres += ds;
    minHW = Math.min(minHW, p.wid[i]); maxHW = Math.max(maxHW, p.wid[i]);
  }

  // tessellation / triangle budget at the 'high' tier
  const nChunks = clamp(Math.round(p.length / CHUNK_LEN), 12, 48);
  const chunkLen = p.length / nChunks;
  let sections = 0;
  for (let c = 0; c < nChunks; c++) {
    let s = c * chunkLen;
    const s1 = (c + 1) * chunkLen;
    sections++;
    while (s < s1 - 1e-6) { s = Math.min(s1, s + stepFor(p, s, TESS.high)); sections++; }
  }
  // 9 across on tarmac + 2 lip + 2 shoulder = 13 verts → 12 quads;
  // verge 7 verts ×2 sides → 6 quads each
  const roadTris = (sections - nChunks) * 12 * 2;
  const vergeTris = (sections - nChunks) * 6 * 2 * 2;
  const kerbTris = (kerbMetres / 4.5) * 3 * 2;

  return {
    triRoad: roadTris,
    triVerge: vergeTris,
    triKerb: kerbTris,
    triTotal: roadTris + vergeTris + kerbTris,
    sections,
    chunks: nChunks,
    drawCalls: nChunks * 2 + Math.min(nChunks, Math.ceil(kerbMetres / chunkLen)),
    maxBankDeg,
    kerbMetres,
    arrowMetres,
    minHalfWidth: minHW,
    maxHalfWidth: maxHW,
    lengthKm: p.length / 1000,
    closureResidual: d.closure,
    freeAdjust0: d.freeAdjust[0],
    freeAdjust1: d.freeAdjust[1],
    minRadius: minR,
    maxGradePct: maxGrade * 100,
    maxVerticalCurvature: maxKv,
    maxCutFill: maxCut,
    extentX: maxX - minX,
    extentZ: maxZ - minZ,
    boundsMaxAbsX: Math.max(Math.abs(minX), Math.abs(maxX)),
    boundsMaxAbsZ: Math.max(Math.abs(minZ), Math.abs(maxZ)),
    elevationRange: maxY - minY,
    minSelfApproach: Math.sqrt(minApproach),
    seamCurvatureStep: seam,
    frames: n,
  };
}
