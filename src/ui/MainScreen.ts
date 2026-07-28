/**
 * ─────────────────────────────────────────────────────────────────────────────
 * HORIZON DRIVE — MAIN SCREEN (circuit select)
 * ─────────────────────────────────────────────────────────────────────────────
 *
 * WHY THIS EXISTS AND WHY IT IS SHOWN *BEFORE* ANYTHING ELSE
 *
 * Terrain, Scatter and Props are all shaped around the road corridor, and they
 * are built after `RoadNetwork` — so the circuit choice has to be known before
 * `RoadNetwork` is constructed. Rebuilding the world at runtime would mean
 * re-running the whole boot chain behind the player's back. A screen shown
 * before the world builds is the correct design and is far less risky.
 *
 * It resolves and REMOVES ITSELF FROM THE DOM before `initTextures()` runs.
 * That call blocks the main thread for hundreds of milliseconds; anything still
 * animating would freeze mid-motion and read as a hang, so the handover is a
 * clean unmount rather than a fade that overlaps boot work.
 *
 * THE BOOT OVERLAY IS UNDERNEATH IT THE WHOLE TIME. `#boot` paints straight out
 * of the HTML at first paint (it used to start at `opacity: 0` and be revealed
 * from inside `main()`, which made every pre-menu failure a black page and
 * measured a null first-contentful-paint). This screen mounts opaque at
 * z-index 200 over it, marks it aria-hidden while it owns the viewport, and
 * fades out over it — so the cross-fade is free and there is never a dark gap.
 *
 * WHAT IT MAY IMPORT
 *
 * Exactly two things from outside `src/ui/`: the circuit catalogue, and (via
 * `mainScreenStyles`) the HUD's two font stacks. It never imports RoadNetwork,
 * Three.js, or anything that touches GL. Its own move/confirm sounds are two
 * oscillators built here rather than a dependency on `Audio.ts`, which does not
 * exist yet when this screen is up.
 *
 * AUTOMATION — THE THING THAT WOULD HAVE BROKEN FIFTY PROBES
 *
 * Every tool in `tools/` navigates to the bare dev-server URL and then waits on
 * `window.__game`. A menu that blocks boot until a human clicks would hang the
 * capture harness and every probe in the repo — the most valuable asset in the
 * tree — so the screen SKIPS ITSELF under automation, detected by
 * `navigator.webdriver` (verified true under this project's Playwright rig).
 *
 * THAT SKIP IS NOW DEV-ONLY. `import.meta.env.DEV` gates it, so the shipped
 * bundle has no automation branch in it at all and a real player can never land
 * on the skip path. Everything in `tools/` runs against the dev server on 5199,
 * so every probe keeps working; nothing in the repo drives a preview build.
 *
 * Two URL parameters override it in both directions:
 *
 *     ?circuit=ashcombe-club   choose a circuit and skip the menu
 *     ?menu=1                  force the menu even under automation
 *     ?menu=0                  force the skip even in a real browser
 *
 * `tools/probe72.mjs` drives the real screen; `capture.mjs` now takes a menu
 * shot through `?menu=1` and hands over with a real key press, so the sequence
 * a player actually gets is covered by the standing gate rather than by one
 * probe run by hand.
 *
 * PROCEDURAL RULE
 *
 * Zero image assets, zero webfonts. The only bitmaps are the backdrop canvas
 * and the per-card plan canvases, both drawn at runtime.
 */

import {
  CIRCUITS,
  getCircuitId,
  setCircuitId,
  setSessionCircuitId,
  circuitOutline,
  type CircuitInfo,
  type CircuitOutline,
} from '../world/circuits';
import {
  injectMainScreenStyles,
  removeMainScreenStyles,
  MAIN_ROOT_CLASS,
  PLAN_SS,
  RING_REACH,
} from './mainScreenStyles';

/**
 * True once the player has actually pressed something on this screen.
 *
 * WebAudio needs a user gesture. Before this screen existed the game had to
 * wait for the player's first click *in the world* to unlock audio; now, if the
 * menu was operated, the gesture has already happened and `main.ts` can resume
 * audio at boot. It stays false when the screen skips itself (automation,
 * `?circuit=`), which is exactly when no gesture has occurred — so the existing
 * `unlock` listeners remain the fallback rather than being replaced.
 */
let gestureSeen = false;
export function hadUserGesture(): boolean {
  return gestureSeen;
}

export interface MainScreenOptions {
  /**
   * Fired the instant the EXIT ANIMATION STARTS, ~380 ms before the promise
   * resolves. `main.ts` uses it to put the boot overlay back in the
   * accessibility tree while the menu is still fading over the top of it.
   */
  onExit?: () => void;
}

/** Exit animation duration, kept in step with `.ms-root`'s transition in the CSS. */
const EXIT_MS = 380;
const EXIT_MS_REDUCED = 60;
/**
 * The selected outline traces the lap. 1100 ms with a leading highlight, and it
 * RUNS ON OPEN — the previous 700 ms easeOut was 86 % complete by 340 ms, was
 * deliberately skipped on open, and with two circuits fired at most once per
 * session over a shape already fully drawn beneath it. Nobody would ever have
 * seen the screen's one moment of delight.
 */
const TRACE_MS = 1100;
/** Trace on open starts after the card's own entry animation has landed. */
const OPEN_TRACE_DELAY = 430;
/**
 * When every entry animation has finished and `ms-anim` can come off.
 *
 * IT HAS TO COME OFF. A `transform` animation with `fill: both` stays applied
 * after it ends, and Chrome reserves the animation's FULL RANGE in the
 * scrollable overflow area for as long as it is — so a card row that fitted its
 * container with room to spare reported 12px of scroll at every viewport, which
 * lit the "there is more below" affordance and diverted ArrowDown to the
 * scroller. The last entry animation is the footer's, at 380ms + 400ms.
 */
const ENTRY_MS = 900;

const BACKDROP_HZ = 30;

/**
 * Backdrop backing-store cap. The canvas is sized to the VIEWPORT, not to a
 * 512x288 sheet stretched over it — a 3.75x bilinear upscale at 1080p turned
 * the carefully integer-offset 1px grain into a ~4px blotch field and gave the
 * gradient visible upscale banding; it read as compression artefacts. The cap
 * keeps a 5K window from allocating a 20 MB layer for a menu.
 */
const BG_MAX_W = 2048;
const BG_MAX_H = 1280;

/** Parallax, px/s at a 1000px-wide backdrop. Scaled to the real width. */
const RIDGE_FAR_SPEED = 3.5;
const RIDGE_MID_SPEED = 9;
/** Ridge profile table: one seamless period spanning 2x the reference width. */
const RIDGE_N = 1024;
const RIDGE_REF_W = 1000;
const RIDGE_SPAN = RIDGE_REF_W * 2;

// ─────────────────────────────────────────────────────────────── small helpers

function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  cls?: string,
  text?: string,
): HTMLElementTagNameMap[K] {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text !== undefined) n.textContent = text;
  return n;
}

function prefersReducedMotion(): boolean {
  try {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return false;
  }
}

/**
 * THE one signal for "is this a touch device", used by BOTH the control hint
 * and the footer legend.
 *
 * They used to disagree in the first painted frame on a phone: the hint swapped
 * on a runtime pointer event and the footer swapped on a `max-width: 719px`
 * media query, so a 390x844 touch context showed "Enter · ← → · Click" directly
 * above "LEFT DRAG STEERS · RIGHT TAPS GAS / BRAKE". Viewport width is not a
 * pointer: every iPad is 768-1366 CSS px and was handed the keyboard legend.
 */
function coarsePointer(): boolean {
  try {
    return window.matchMedia('(pointer: coarse)').matches;
  } catch {
    return false;
  }
}

/** The one easing curve, in JS, for the canvas-side animations. */
function easeOut(t: number): number {
  const c = t < 0 ? 0 : t > 1 ? 1 : t;
  return 1 - Math.pow(1 - c, 3);
}

/**
 * MurmurHash3's finalizer on a single integer.
 *
 * NOT a multiplicative/Weyl hash. This project has already shipped one of those
 * and it put a visible diagonal lattice on every surface in the game: uniform
 * and linearly uncorrelated, but geometrically striped, because the generators
 * consume the hash's LEVEL SETS rather than its values. The ridgelines here are
 * exactly that kind of consumer, so use the avalanche.
 */
function hash1(x: number): number {
  let h = x | 0;
  h = Math.imul(h ^ (h >>> 16), 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967295;
}

/**
 * Value noise on a PERIODIC lattice: `x` is a phase in [0,1) and the lattice
 * index wraps at `cells`, so every octave repeats exactly once per period.
 * That is what lets the ridge table scroll forever without a seam.
 */
function pnoise(x: number, cells: number, seed: number): number {
  const s = x * cells;
  const i = Math.floor(s);
  const f = s - i;
  const u = f * f * (3 - 2 * f);
  const i0 = ((i % cells) + cells) % cells;
  const i1 = (i0 + 1) % cells;
  const a = hash1(i0 * 73856093 + seed * 19349663);
  const b = hash1(i1 * 73856093 + seed * 19349663);
  return a + (b - a) * u;
}

function ridgeTable(seed: number, oct: readonly [number, number][]): Float32Array {
  const t = new Float32Array(RIDGE_N);
  let lo = Infinity;
  let hi = -Infinity;
  for (let i = 0; i < RIDGE_N; i++) {
    const x = i / RIDGE_N;
    let v = 0;
    for (let o = 0; o < oct.length; o++) v += oct[o][1] * pnoise(x, oct[o][0], seed + o);
    t[i] = v;
    if (v < lo) lo = v;
    if (v > hi) hi = v;
  }
  const inv = 1 / Math.max(1e-6, hi - lo);
  for (let i = 0; i < RIDGE_N; i++) t[i] = (t[i] - lo) * inv;
  return t;
}

// ─────────────────────────────────────────────────────────────── a little audio

/**
 * A move tick and a confirm, two oscillators each.
 *
 * The screen was silent, in a project where every sound in the game is
 * synthesised — `Audio.ts` is constructed after the menu resolves, so there was
 * nothing to call. This is ~40 lines with no dependency and no asset, and the
 * gesture that unlocks it is the same one `hadUserGesture()` already tracks:
 * the context is only ever created from inside a real input handler.
 *
 * Everything is in a try/catch and every failure is silent. A menu that throws
 * before `initTextures()` is a black screen; a menu with no sound is a menu.
 */
class MenuSound {
  private ac: AudioContext | null = null;
  private failed = false;

  private ctx(): AudioContext | null {
    if (this.ac || this.failed) return this.ac;
    try {
      const C =
        (window as unknown as { AudioContext?: typeof AudioContext }).AudioContext ??
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!C) {
        this.failed = true;
        return null;
      }
      this.ac = new C();
    } catch {
      this.failed = true;
    }
    return this.ac;
  }

  /** One blip: a triangle fundamental plus a quiet octave-and-a-bit partial. */
  private blip(at: number, f0: number, f1: number, dur: number, peak: number): void {
    const c = this.ctx();
    if (!c) return;
    try {
      const t = c.currentTime + at;
      const g = c.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(peak, t + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      g.connect(c.destination);
      const parts: [OscillatorType, number, number][] = [
        ['triangle', 1, 1],
        ['sine', 2.01, 0.32],
      ];
      for (const [type, ratio, amp] of parts) {
        const o = c.createOscillator();
        o.type = type;
        o.frequency.setValueAtTime(f0 * ratio, t);
        o.frequency.exponentialRampToValueAtTime(Math.max(30, f1 * ratio), t + dur * 0.92);
        const og = c.createGain();
        og.gain.value = amp;
        o.connect(og);
        og.connect(g);
        o.start(t);
        o.stop(t + dur + 0.03);
      }
    } catch {
      /* a garnish, never a failure mode */
    }
  }

  /**
   * Nothing in here may throw out of a caller.
   *
   * `confirm()` is called from `finish()`, one statement after the choice is
   * persisted and one before the exit animation starts. A synchronous throw
   * there strands the screen: the selection is in storage, `onExit` never runs,
   * the overlay is never revealed and the menu never unmounts — the game simply
   * stops. A move tick is not worth that.
   */
  private wake(): void {
    try {
      const c = this.ctx();
      if (c && c.state === 'suspended') void c.resume().catch(() => undefined);
    } catch {
      this.failed = true;
    }
  }

  move(): void {
    this.wake();
    this.blip(0, 880, 760, 0.06, 0.045);
  }

  confirm(): void {
    this.wake();
    this.blip(0, 520, 520, 0.09, 0.06);
    this.blip(0.085, 784, 784, 0.16, 0.055);
  }

  dispose(): void {
    const c = this.ac;
    this.ac = null;
    if (!c) return;
    // Let the confirm ring out; closing immediately cuts it mid-note.
    window.setTimeout(() => {
      try {
        void c.close();
      } catch {
        /* already closed */
      }
    }, 400);
  }
}

// ───────────────────────────────────────────────────────────────── the backdrop

/**
 * A dawn scene, drawn to a canvas SIZED TO THE VIEWPORT.
 *
 * Three things were wrong with the sheet this replaces, and all three are
 * measurable rather than matters of taste:
 *
 *  1. It was 512x288 upscaled 3.75x by `object-fit: cover`, so the "1px grain"
 *     the code protected with integer offsets became a ~4px blotch field and
 *     the smooth gradient picked up upscale banding.
 *  2. The grain offset was re-randomised on every draw at 30 Hz, so the field
 *     was temporally UNCORRELATED: 46-47 % of open-sky pixels changed by
 *     >= 2/255 every frame and 7 % by >= 4, over ~75 % of the frame. On a base
 *     of [22,35,56] that is a +/-32 % swing on the red channel. It crawled.
 *  3. The upper 85 % of the image contained no object, no vehicle and no
 *     motion — a gradient with two polygons at the bottom.
 *
 * So: everything static (sky, sun, aerial-perspective cloud bands, grain) is
 * baked ONCE into an offscreen layer at build time and blitted per frame, and
 * the moving content is two parallaxed ridgelines plus a road running to the
 * horizon with its lane dashes rushing at the viewer. The grain never moves
 * again; the only thing that changes frame to frame is content that is supposed
 * to.
 *
 * If `getContext('2d')` is unavailable the canvas is dropped and the CSS key
 * light and vignette carry the screen on their own — it still reads as finished
 * rather than broken.
 */
class Backdrop {
  readonly canvas: HTMLCanvasElement;
  private readonly c2d: CanvasRenderingContext2D | null;
  /** Sky + sun + cloud + grain, baked once per size. */
  private layer: HTMLCanvasElement | null = null;
  private readonly far: Float32Array;
  private readonly mid: Float32Array;
  private w = 0;
  private h = 0;
  /** Horizon line, in backing-store pixels. Everything below it is ground. */
  private horizon = 0;

  constructor() {
    this.canvas = el('canvas', 'ms-bg');
    this.canvas.setAttribute('aria-hidden', 'true');
    this.c2d = this.canvas.getContext('2d');
    this.far = ridgeTable(11, [
      [3, 0.52],
      [7, 0.27],
      [17, 0.14],
      [37, 0.07],
    ]);
    this.mid = ridgeTable(29, [
      [2, 0.5],
      [5, 0.3],
      [13, 0.13],
      [31, 0.07],
    ]);
  }

  get ok(): boolean {
    return this.c2d !== null;
  }

  /**
   * Size the backing store to the viewport (never above the cap) and rebuild
   * the static layer. Cheap enough to call on every resize: two gradient fills,
   * a handful of soft ellipses and one 128px grain tile blitted across.
   */
  build(cssW: number, cssH: number): void {
    const c = this.c2d;
    if (!c) return;
    const k = Math.min(1, BG_MAX_W / Math.max(1, cssW), BG_MAX_H / Math.max(1, cssH));
    const w = Math.max(64, Math.round(cssW * k));
    const h = Math.max(64, Math.round(cssH * k));
    if (w === this.w && h === this.h && this.layer) return;
    this.w = w;
    this.h = h;
    this.canvas.width = w;
    this.canvas.height = h;
    this.horizon = Math.round(h * 0.9);

    const lay = this.layer ?? document.createElement('canvas');
    this.layer = lay;
    lay.width = w;
    lay.height = h;
    const g2 = lay.getContext('2d');
    if (!g2) return;

    // ── sky. The same three-stop read the game's dawn preset has.
    const sky = g2.createLinearGradient(0, 0, 0, this.horizon);
    sky.addColorStop(0.0, '#060a14');
    sky.addColorStop(0.4, '#101c30');
    sky.addColorStop(0.64, '#27354c');
    sky.addColorStop(0.8, '#5d5561');
    sky.addColorStop(0.9, '#a87a55');
    sky.addColorStop(0.96, '#d6a26c');
    sky.addColorStop(1.0, '#e6bb88');
    g2.fillStyle = sky;
    g2.fillRect(0, 0, w, this.horizon);

    // ── the sun, and its aerial perspective. A disc low enough to sit just
    //    above the ridge line, a tight corona, and a wide warm haze that lifts
    //    the whole horizon band — which is what "real aerial perspective"
    //    means here: the light does not stop at the edge of the disc.
    const sx = w * 0.68;
    const sy = this.horizon - h * 0.085;
    const haze = g2.createRadialGradient(sx, sy, 0, sx, sy, h * 0.62);
    haze.addColorStop(0.0, 'rgba(255,205,150,0.30)');
    haze.addColorStop(0.28, 'rgba(228,158,110,0.13)');
    haze.addColorStop(0.62, 'rgba(150,120,120,0.05)');
    haze.addColorStop(1.0, 'rgba(120,130,160,0)');
    g2.fillStyle = haze;
    g2.fillRect(0, 0, w, this.horizon);

    const rDisc = Math.max(6, h * 0.026);
    const corona = g2.createRadialGradient(sx, sy, rDisc * 0.6, sx, sy, rDisc * 5.2);
    corona.addColorStop(0.0, 'rgba(255,226,182,0.55)');
    corona.addColorStop(0.35, 'rgba(255,190,132,0.20)');
    corona.addColorStop(1.0, 'rgba(255,170,110,0)');
    g2.fillStyle = corona;
    g2.beginPath();
    g2.arc(sx, sy, rDisc * 5.2, 0, Math.PI * 2);
    g2.fill();
    g2.fillStyle = '#ffe9c6';
    g2.beginPath();
    g2.arc(sx, sy, rDisc, 0, Math.PI * 2);
    g2.fill();

    // ── cloud bands. Four layers, each thinner, warmer and lower-contrast as it
    //    approaches the horizon; that gradient IS the aerial perspective. Drawn
    //    as squashed radial gradients so there is no hard edge anywhere.
    const bands: [number, number, number, number, string][] = [
      // yFrac, xFrac, wFrac, hFrac, colour
      [0.30, 0.22, 0.46, 0.030, 'rgba(150,170,205,0.14)'],
      [0.40, 0.72, 0.40, 0.024, 'rgba(163,178,208,0.16)'],
      [0.52, 0.40, 0.62, 0.022, 'rgba(196,178,190,0.17)'],
      [0.62, 0.80, 0.44, 0.016, 'rgba(224,186,160,0.20)'],
      [0.70, 0.16, 0.52, 0.014, 'rgba(232,190,155,0.18)'],
      [0.78, 0.58, 0.66, 0.011, 'rgba(244,204,163,0.20)'],
    ];
    for (const [yf, xf, wf, hf, col] of bands) {
      const cx = w * xf;
      const cy = this.horizon * yf;
      const rx = w * wf * 0.5;
      const ry = Math.max(2, h * hf);
      const gr = g2.createRadialGradient(cx, cy, 0, cx, cy, 1);
      gr.addColorStop(0, col);
      gr.addColorStop(0.55, col.replace(/[\d.]+\)$/, '0.06)'));
      gr.addColorStop(1, col.replace(/[\d.]+\)$/, '0)'));
      g2.save();
      g2.translate(cx, cy);
      g2.scale(rx, ry);
      g2.translate(-cx, -cy);
      g2.fillStyle = gr;
      g2.beginPath();
      g2.arc(cx, cy, 1, 0, Math.PI * 2);
      g2.fill();
      g2.restore();
    }

    // ── ground plane below the horizon: darker, cooler, and it never moves.
    const grd = g2.createLinearGradient(0, this.horizon, 0, h);
    grd.addColorStop(0, '#0e1219');
    grd.addColorStop(1, '#05070b');
    g2.fillStyle = grd;
    g2.fillRect(0, this.horizon, w, h - this.horizon);

    // ── grain, BAKED. One tile, one blit, one fixed offset, never touched
    //    again. See the class note: this is the crawl.
    const gc = document.createElement('canvas');
    gc.width = 128;
    gc.height = 128;
    const gx = gc.getContext('2d');
    if (gx) {
      const img = gx.createImageData(128, 128);
      const d = img.data;
      for (let i = 0; i < d.length; i += 4) {
        const v = Math.random() < 0.5 ? 0 : 255;
        d[i] = v;
        d[i + 1] = v;
        d[i + 2] = v;
        d[i + 3] = Math.round(Math.random() * 255 * 0.026);
      }
      gx.putImageData(img, 0, 0);
      const pat = g2.createPattern(gc, 'repeat');
      if (pat) {
        g2.fillStyle = pat;
        g2.fillRect(0, 0, w, h);
      }
    }
  }

  private ridge(
    c: CanvasRenderingContext2D,
    table: Float32Array,
    scrollPx: number,
    baseY: number,
    amp: number,
    fill: string,
  ): void {
    const w = this.w;
    const step = Math.max(1, Math.round(w / 480));
    c.beginPath();
    c.moveTo(0, this.h);
    for (let x = 0; x <= w; x += step) {
      const u = ((((x / w) * RIDGE_REF_W + scrollPx) / RIDGE_SPAN) % 1 + 1) % 1;
      const s = u * RIDGE_N;
      const i = Math.floor(s);
      const f = s - i;
      const a = table[i % RIDGE_N];
      const b = table[(i + 1) % RIDGE_N];
      c.lineTo(x, baseY - (a + (b - a) * f) * amp);
    }
    c.lineTo(w, this.h);
    c.closePath();
    c.fillStyle = fill;
    c.fill();
  }

  /**
   * The road. A ground-plane perspective: screen height above the horizon goes
   * as 1/distance, so the dash spacing compresses correctly toward the vanishing
   * point instead of being evenly spaced up the screen.
   */
  private road(c: CanvasRenderingContext2D, t: number): void {
    const w = this.w;
    const h = this.h;
    const vpX = w * 0.7;
    const vpY = this.horizon;
    const span = h - vpY;
    if (span < 4) return;
    const halfBottom = w * 0.62;
    const yAt = (d: number): number => vpY + span / d;
    const halfAt = (y: number): number => (halfBottom * (y - vpY)) / span;
    const xAt = (y: number, lat: number): number => vpX + lat * halfAt(y) + (y - vpY) * 0.06;

    // tarmac
    c.beginPath();
    c.moveTo(vpX, vpY);
    c.lineTo(xAt(h, -1), h);
    c.lineTo(xAt(h, 1), h);
    c.closePath();
    const g = c.createLinearGradient(0, vpY, 0, h);
    g.addColorStop(0, '#1d2129');
    g.addColorStop(1, '#0b0e13');
    c.fillStyle = g;
    c.fill();

    c.save();
    c.clip();
    // edge lines
    for (const lat of [-0.92, 0.92]) {
      c.beginPath();
      c.moveTo(vpX + lat * 0.02, vpY);
      c.lineTo(xAt(h, lat), h);
      c.lineWidth = Math.max(1, w * 0.0016);
      c.strokeStyle = 'rgba(255,255,255,0.16)';
      c.stroke();
    }
    // lane dashes, rushing at the viewer. `phase` is the only animated term.
    const phase = (t * 0.42) % 1;
    c.fillStyle = 'rgba(255,255,255,0.26)';
    for (let k = 0; k < 22; k++) {
      const d0 = 1 + (k + phase) * 0.62;
      const d1 = d0 + 0.28;
      const y0 = yAt(d0);
      const y1 = yAt(d1);
      if (y1 > h + 40 || y0 < vpY) continue;
      const hw0 = Math.max(0.4, halfAt(y0) * 0.014);
      const hw1 = Math.max(0.4, halfAt(y1) * 0.014);
      c.beginPath();
      c.moveTo(xAt(y0, 0) - hw0, y0);
      c.lineTo(xAt(y0, 0) + hw0, y0);
      c.lineTo(xAt(y1, 0) + hw1, y1);
      c.lineTo(xAt(y1, 0) - hw1, y1);
      c.closePath();
      c.fill();
    }
    c.restore();
  }

  /** `t` is seconds since the screen opened. */
  draw(t: number): void {
    const c = this.c2d;
    if (!c || !this.layer) return;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.globalAlpha = 1;
    c.drawImage(this.layer, 0, 0);

    const sc = this.w / RIDGE_REF_W;
    this.ridge(c, this.far, t * RIDGE_FAR_SPEED, this.horizon + this.h * 0.004, this.h * 0.115, '#3f4655');
    this.ridge(c, this.mid, t * RIDGE_MID_SPEED, this.horizon + this.h * 0.006, this.h * 0.062, '#1d232f');
    void sc;
    this.road(c, t);
  }

  dispose(): void {
    if (this.layer) {
      this.layer.width = 1;
      this.layer.height = 1;
      this.layer = null;
    }
  }
}

// ─────────────────────────────────────────────────────────────────── the cards

interface Card {
  readonly info: CircuitInfo;
  readonly root: HTMLButtonElement;
  readonly canvas: HTMLCanvasElement;
  readonly outline: CircuitOutline | null;
  /**
   * This circuit's size as a FRACTION OF THE LARGEST in the catalogue, in world
   * metres. 1.0 for Ashcombe GP (2778 m across), 0.564 for the Club (1568 m).
   * Both used to be fitted to their own canvas, so a 10.04 km circuit and a
   * 4.77 km circuit rendered at identical size and the hero graphic stated the
   * opposite of the stat printed beneath it.
   */
  readonly scaleRel: number;
  /** Backing-store size actually in effect, so a redraw does not resize (and
   *  therefore clear) the canvas on every frame of the trace. */
  cssW: number;
  cssH: number;
  /** Baked once per size. The trace redraws ~66 times; rebuilding the polyline
   *  each of those frames would be the one avoidable allocation here. */
  path: Path2D | null;
  /** Canvas-space polyline and its cumulative arc length — the trace's leading
   *  highlight and the direction arrow are both looked up in these. */
  poly: Float32Array | null;
  cum: Float32Array | null;
  pathLen: number;
  /** performance.now() when the trace began; -1 when not tracing. */
  traceT0: number;
  dirty: boolean;
}

const PLAN_BASE = 2.2;
const PLAN_ACCENT = 3.8;
const PLAN_CORE = 1.5;
const TICK_LEN = 11;

/** Point + unit tangent at arc length `u * total` along a card's baked polyline. */
function polyAt(card: Card, u: number, out: { x: number; y: number; tx: number; ty: number }): boolean {
  const poly = card.poly;
  const cum = card.cum;
  if (!poly || !cum || cum.length < 2) return false;
  const n = cum.length - 1;
  const target = Math.max(0, Math.min(1, u)) * cum[n];
  let lo = 0;
  let hi = n;
  while (lo < hi - 1) {
    const m = (lo + hi) >> 1;
    if (cum[m] <= target) lo = m;
    else hi = m;
  }
  const seg = cum[lo + 1] - cum[lo];
  const f = seg > 1e-6 ? (target - cum[lo]) / seg : 0;
  const ax = poly[lo * 2];
  const ay = poly[lo * 2 + 1];
  const bx = poly[(lo + 1) * 2];
  const by = poly[(lo + 1) * 2 + 1];
  out.x = ax + (bx - ax) * f;
  out.y = ay + (by - ay) * f;
  const l = Math.hypot(bx - ax, by - ay) || 1;
  out.tx = (bx - ax) / l;
  out.ty = (by - ay) / l;
  return true;
}

const scratchPt = { x: 0, y: 0, tx: 0, ty: 0 };

/**
 * Stroke the circuit's plan outline.
 *
 * `circuitOutline`'s normalised space (world x → x, world z → y, bbox-fitted and
 * letterboxed exactly as `HUD.buildMinimapPoints` does) is mapped onto a centred
 * square whose side is `scaleRel` of the largest the canvas can hold — so the
 * two circuits are drawn AT ONE WORLD SCALE and the menu silhouette and the
 * in-game minimap remain the same shape the same way round, by construction.
 */
function drawPlan(card: Card, selected: boolean, trace: number): void {
  const cv = card.canvas;
  const w = cv.clientWidth;
  const h = cv.clientHeight;
  if (w < 4 || h < 4) return;
  const resized = card.cssW !== w || card.cssH !== h;
  if (resized) {
    cv.width = Math.round(w * PLAN_SS);
    cv.height = Math.round(h * PLAN_SS);
    card.cssW = w;
    card.cssH = h;
    card.path = null;
  }
  const c = cv.getContext('2d');
  if (!c) return;
  c.setTransform(PLAN_SS, 0, 0, PLAN_SS, 0, 0);
  c.clearRect(0, 0, w, h);

  const o = card.outline;
  if (!o || o.pts.length < 6) return;
  const pad = Math.max(9, Math.min(w, h) * 0.08);
  const box = Math.min(w, h) - pad * 2;
  const s = box * card.scaleRel;
  if (s <= 1) return;
  const ox = (w - s) * 0.5;
  const oy = (h - s) * 0.5;
  const n = o.pts.length >> 1;

  if (!card.path) {
    // Path, polyline and arc length in one pass. The length is the dash period
    // the trace animates against and the parameter its head is found by.
    const poly = new Float32Array((n + 1) * 2);
    const cum = new Float32Array(n + 1);
    const path = new Path2D();
    let px = ox + o.pts[0] * s;
    let py = oy + o.pts[1] * s;
    poly[0] = px;
    poly[1] = py;
    path.moveTo(px, py);
    let len = 0;
    for (let i = 1; i <= n; i++) {
      const k = (i % n) * 2;
      const x = ox + o.pts[k] * s;
      const y = oy + o.pts[k + 1] * s;
      path.lineTo(x, y);
      len += Math.hypot(x - px, y - py);
      poly[i * 2] = x;
      poly[i * 2 + 1] = y;
      cum[i] = len;
      px = x;
      py = y;
    }
    path.closePath();
    card.path = path;
    card.poly = poly;
    card.cum = cum;
    card.pathLen = len;
  }
  const path = card.path;
  const len = card.pathLen;

  c.lineCap = 'round';
  c.lineJoin = 'round';
  c.setLineDash([]);
  c.lineDashOffset = 0;

  // The shape is ALWAYS legible: the unselected stroke is the base layer under
  // the selected one, so the trace draws over a road that is already there
  // rather than over nothing.
  c.lineWidth = PLAN_BASE;
  c.strokeStyle = selected ? 'rgba(255,255,255,0.22)' : 'rgba(255,255,255,0.52)';
  c.stroke(path);

  if (selected) {
    if (trace < 1) {
      c.setLineDash([len, len]);
      c.lineDashOffset = len * (1 - trace);
    }
    // ACCENT INK WITH A WHITE CORE. The previous pass laid a shadowBlur=6 glow
    // and then painted #ffffff straight over it at full width, so the selected
    // silhouette was pure white and the "only glow anywhere on this screen"
    // measured +20/255 of blue decaying inside 2px — not perceptible. Here the
    // accent is a real 3.8px stroke and the white is a 1.5px core inside it, so
    // the line reads as accent-coloured at every distance.
    c.save();
    c.shadowColor = 'rgba(78,198,255,0.6)';
    c.shadowBlur = 11;
    c.lineWidth = PLAN_ACCENT;
    c.strokeStyle = 'rgba(78,198,255,0.75)';
    c.stroke(path);
    c.restore();
    c.lineWidth = PLAN_ACCENT;
    c.strokeStyle = '#4ec6ff';
    c.stroke(path);
    c.lineWidth = PLAN_CORE;
    c.strokeStyle = '#ffffff';
    c.stroke(path);
    c.setLineDash([]);
    c.lineDashOffset = 0;

    // The leading highlight — the reason the trace exists. A bright head running
    // the lap once, over a shape already drawn beneath it.
    if (trace < 1 && trace > 0 && polyAt(card, trace, scratchPt)) {
      c.save();
      c.shadowColor = 'rgba(180,232,255,0.95)';
      c.shadowBlur = 16;
      c.fillStyle = '#ffffff';
      c.beginPath();
      c.arc(scratchPt.x, scratchPt.y, 3.1, 0, Math.PI * 2);
      c.fill();
      c.restore();
    }
  }

  // DIRECTION OF TRAVEL. The plans carried none, and the two layouts run
  // opposite ways round (GP anticlockwise, Club clockwise) — which is a real
  // difference between them that the graphic simply did not state.
  if (polyAt(card, 0.12, scratchPt)) {
    const a = Math.max(5.5, Math.min(w, h) * 0.028);
    const { x, y, tx, ty } = scratchPt;
    c.beginPath();
    c.moveTo(x + tx * a, y + ty * a);
    c.lineTo(x - tx * a * 0.55 - ty * a * 0.62, y - ty * a * 0.55 + tx * a * 0.62);
    c.lineTo(x - tx * a * 0.55 + ty * a * 0.62, y - ty * a * 0.55 - tx * a * 0.62);
    c.closePath();
    c.fillStyle = selected ? '#ffffff' : 'rgba(255,255,255,0.60)';
    c.fill();
  }

  // Start/finish: a bar on ONE side of the path — the outboard side, away from
  // the middle of the circuit. Drawn symmetrically it read as a crosshair.
  const tx0 = ox + o.startX * s;
  const ty0 = oy + o.startY * s;
  const sgn = o.startNX * o.outX + o.startNY * o.outY >= 0 ? 1 : -1;
  const bx = o.startNX * sgn * TICK_LEN;
  const by = o.startNY * sgn * TICK_LEN;
  c.beginPath();
  c.moveTo(tx0, ty0);
  c.lineTo(tx0 + bx, ty0 + by);
  c.lineWidth = 2.4;
  c.lineCap = 'butt';
  c.strokeStyle = selected ? '#ffffff' : 'rgba(255,255,255,0.62)';
  c.stroke();
  c.beginPath();
  c.arc(tx0 + bx, ty0 + by, 2.2, 0, Math.PI * 2);
  c.fillStyle = selected ? '#ffffff' : 'rgba(255,255,255,0.62)';
  c.fill();
}

function buildCard(info: CircuitInfo, index: number, scaleRel: number): Card {
  const root = el('button', 'ms-card');
  root.type = 'button';
  root.setAttribute('role', 'radio');
  root.dataset.id = info.id;
  root.style.setProperty('--ms-delay', `${120 + index * 70}ms`);
  // The FULL name lives here even though the card prints only the layout, so a
  // screen reader still hears "Ashcombe Grand Prix" rather than "Grand Prix".
  root.setAttribute(
    'aria-label',
    `${info.name}. ${info.blurb} Length ${info.lengthKm} kilometres, ` +
      `${info.corners} corners, grade ${info.difficulty} of 3.`,
  );

  // The card's fill + blur live on their own layer, clipped by the card's
  // overflow: hidden — see the .ms-mat note in mainScreenStyles.ts. It is a
  // <span>, not a pseudo-element, because ::before is already the accent rail.
  const mat = el('span', 'ms-mat');
  mat.setAttribute('aria-hidden', 'true');
  root.appendChild(mat);

  const canvas = el('canvas', 'ms-plan');
  canvas.setAttribute('aria-hidden', 'true');
  root.appendChild(canvas);

  root.appendChild(el('div', 'ms-name', info.layout));
  root.appendChild(el('div', 'ms-blurb', info.blurb));

  const stats = el('div', 'ms-stats');
  stats.setAttribute('aria-hidden', 'true');

  const mkStat = (label: string): HTMLSpanElement => {
    const cell = el('div', 'ms-stat');
    cell.appendChild(el('span', 'k', label));
    const v = el('span', 'v');
    cell.appendChild(v);
    stats.appendChild(cell);
    return v;
  };

  const lenV = mkStat('Length');
  lenV.appendChild(document.createTextNode(info.lengthKm.toFixed(2)));
  lenV.appendChild(el('span', 'u', 'km'));

  // CORNERS, derived — not the element count, which was 12 on both layouts and
  // made a third of a comparison UI differentiate nothing.
  const cornerV = mkStat('Corners');
  cornerV.textContent = String(info.corners);

  // The scale is stated. Three chevrons measuring 14x9 px inside a 130 px cell
  // with no "of 3" anywhere was a smudge, not a meter.
  const gradeV = mkStat('Grade');
  if (info.difficulty >= 3) gradeV.classList.add('grade-3');
  gradeV.appendChild(document.createTextNode(String(info.difficulty)));
  gradeV.appendChild(el('span', 'u', '/3'));

  root.appendChild(stats);

  return {
    info,
    root,
    canvas,
    outline: safeOutline(info.id),
    scaleRel,
    cssW: 0,
    cssH: 0,
    path: null,
    poly: null,
    cum: null,
    pathLen: 0,
    traceT0: -1,
    dirty: true,
  };
}

/**
 * The outline is the one thing on this screen computed by another agent's
 * module. If it ever throws or comes back malformed the card must still render
 * its name, blurb and stats — a missing silhouette is a blemish, a thrown
 * exception before `initTextures()` is a black screen.
 */
function safeOutline(id: string): CircuitOutline | null {
  try {
    const o = circuitOutline(id);
    if (!o || !o.pts || o.pts.length < 6) return null;
    return o;
  } catch (err) {
    console.warn('[menu] circuit outline unavailable', err);
    return null;
  }
}

// ───────────────────────────────────────────────────────────────────── the API

/**
 * Show the circuit-select screen. Resolves with the chosen circuit id AFTER its
 * own fade-out and DOM removal, so no boot work is ever contended by an
 * animation.
 *
 * Skips itself entirely (resolving immediately with the stored selection) under
 * automation or when the URL says so — see the automation note at the top.
 */
export function showMainScreen(opts: MainScreenOptions = {}): Promise<string> {
  // A catalogue with nothing in it would give the screen no cards and no
  // selection to resolve with. It cannot happen today, but a menu that hangs
  // boot forever is the one failure mode with no recovery for the player.
  if (CIRCUITS.length === 0) return Promise.resolve(getCircuitId());
  if (decideSkip().skip) return Promise.resolve(getCircuitId());

  return new Promise<string>((resolve) => {
    const reduced = prefersReducedMotion();
    injectMainScreenStyles();

    // ── DOM ────────────────────────────────────────────────────────────────
    const root = el('div', reduced ? MAIN_ROOT_CLASS : `${MAIN_ROOT_CLASS} ms-anim`);
    root.setAttribute('role', 'dialog');
    root.setAttribute('aria-modal', 'true');
    root.setAttribute('aria-label', 'Horizon Drive — select circuit');

    const backdrop = new Backdrop();
    if (backdrop.ok) {
      backdrop.build(window.innerWidth, window.innerHeight);
      root.appendChild(backdrop.canvas);
    }
    root.appendChild(el('div', 'ms-key'));
    root.appendChild(el('div', 'ms-vig'));

    const safe = el('div', 'ms-safe');
    root.appendChild(safe);

    const col = el('div', 'ms-col');
    safe.appendChild(col);

    // ── masthead. The wordmark is the hero; the venue is stated once, here,
    //    and the cards carry only the layout name.
    const head = el('div', 'ms-head');
    const title = el('h1', 'ms-title', 'Horizon Drive');
    head.appendChild(title);
    head.appendChild(el('div', 'ms-tr'));
    const sub = el('div', 'ms-sub');
    const venues = new Set(CIRCUITS.map((c) => c.venue));
    if (venues.size === 1 && CIRCUITS[0].venue) {
      sub.appendChild(el('span', 'venue', CIRCUITS[0].venue));
      sub.appendChild(el('span', 'only-wide', ' Circuit'));
      sub.appendChild(document.createTextNode(' · Select layout'));
    } else {
      sub.appendChild(document.createTextNode('Select circuit'));
    }
    head.appendChild(sub);
    col.appendChild(head);

    // ── the card list. THE ONLY SCROLLING BOX, and it contains only cards.
    const list = el('div', 'ms-list');
    const scroll = el('div', 'ms-scroll');
    const group = el('div', 'ms-cards');
    group.setAttribute('role', 'radiogroup');
    group.setAttribute('aria-label', 'Circuit');
    scroll.appendChild(group);
    list.appendChild(scroll);
    list.appendChild(el('div', 'ms-fade'));
    col.appendChild(list);

    // One world scale across every plan: the largest circuit fills its box and
    // the rest are drawn at their true relative size.
    const outlines = CIRCUITS.map((c) => safeOutline(c.id));
    let maxSpan = 0;
    for (const o of outlines) if (o && o.span > maxSpan) maxSpan = o.span;
    const cards: Card[] = CIRCUITS.map((info, i) => {
      const o = outlines[i];
      const rel = o && maxSpan > 0 ? Math.max(0.2, o.span / maxSpan) : 1;
      const card = buildCard(info, i, rel);
      group.appendChild(card.root);
      return card;
    });

    // ── the primary action, OUTSIDE the scroll container.
    const go = el('div', 'ms-go');
    const startBtn = el('button', 'ms-start', 'Start race');
    startBtn.type = 'button';
    // Under the button: WHAT IT WILL START, not a second copy of the footer's
    // legend. The full "Ashcombe Grand Prix" appears here and nowhere else on
    // the screen, so the venue/layout split the cards express still resolves
    // back to a name. It is also the screen's live region — the one instruction
    // a touch screen-reader user needs used to swap with no announcement at
    // all, because there was no [aria-live] anywhere in the document.
    const hint = el('div', 'ms-hint');
    hint.setAttribute('role', 'status');
    hint.setAttribute('aria-live', 'polite');
    go.appendChild(startBtn);
    go.appendChild(hint);
    col.appendChild(go);

    // ── footer: THIS screen's legend, not the car's.
    const foot = el('div', 'ms-foot');
    foot.appendChild(el('span', 'wide', '← → Select · Enter Start'));
    foot.appendChild(el('span', 'narrow', 'Tap to select · Start race to go'));
    safe.appendChild(foot);

    document.body.appendChild(root);
    // While a modal dialog owns the viewport, the boot overlay underneath it is
    // still in the accessibility tree. main.ts's revealBoot() clears this.
    const bootEl = document.getElementById('boot');
    bootEl?.setAttribute('aria-hidden', 'true');

    const sound = new MenuSound();

    // ── selection ──────────────────────────────────────────────────────────
    let index = Math.max(
      0,
      cards.findIndex((c) => c.info.id === getCircuitId()),
    );
    let done = false;

    const applySelection = (next: number, trace: boolean): void => {
      const clamped = ((next % cards.length) + cards.length) % cards.length;
      const changed = clamped !== index;
      index = clamped;
      for (let i = 0; i < cards.length; i++) {
        const card = cards[i];
        const sel = i === index;
        card.root.setAttribute('aria-checked', sel ? 'true' : 'false');
        // Roving tabindex — the radiogroup pattern: one stop for the whole
        // group, arrows move within it, Tab leaves it.
        card.root.tabIndex = sel ? 0 : -1;
        if (sel && changed && trace && !reduced) card.traceT0 = performance.now();
        else if (!sel) card.traceT0 = -1;
        card.dirty = true;
      }
      // The button used to be called just "Start race", so a user who tabbed
      // straight to it had no idea which circuit was armed. It now says so both
      // to the screen reader and on screen (the live region under it).
      startBtn.setAttribute('aria-label', `Start race on ${cards[index].info.name}`);
      hint.textContent = cards[index].info.name;
      if (changed) sound.move();
      kick();
    };

    const select = (next: number, focus: boolean, trace = true): void => {
      applySelection(next, trace);
      if (focus) cards[index].root.focus({ preventScroll: true });
    };

    /** Re-run the trace on the current card — the acknowledgement for a tap. */
    const retrace = (): void => {
      if (reduced) return;
      cards[index].traceT0 = performance.now();
      cards[index].dirty = true;
      kick();
    };

    // ── the loop ───────────────────────────────────────────────────────────
    const t0 = performance.now();
    let lastBg = -1;
    let lastPad = 0;
    let raf = 0;
    let running = false;
    let needsBuild = false;

    /**
     * Nothing is dirty, nothing is tracing, the backdrop is provably static and
     * no gamepad has announced itself — so stop. The loop used to reschedule
     * unconditionally and was measured at 61 rAF/s under
     * `prefers-reduced-motion: reduce`, on a screen whose backdrop produced an
     * identical 96x96 pixel sum over 900 ms.
     */
    const canIdle = (): boolean => {
      if (!reduced || padConnected || done) return false;
      for (const card of cards) if (card.dirty || card.traceT0 >= 0) return false;
      return true;
    };

    const tick = (): void => {
      const now = performance.now();

      if (needsBuild && backdrop.ok) {
        needsBuild = false;
        backdrop.build(window.innerWidth, window.innerHeight);
        lastBg = -1;
      }
      if (backdrop.ok && (reduced ? lastBg < 0 : now - lastBg >= 1000 / BACKDROP_HZ)) {
        lastBg = now;
        backdrop.draw((now - t0) / 1000);
      }

      for (let i = 0; i < cards.length; i++) {
        const card = cards[i];
        const sel = i === index;
        const tracing = sel && card.traceT0 >= 0 && now - card.traceT0 < TRACE_MS;
        if (!card.dirty && !tracing) continue;
        const raw = card.traceT0 < 0 ? 1 : (now - card.traceT0) / TRACE_MS;
        drawPlan(card, sel, easeOut(raw));
        card.dirty = tracing;
        if (sel && !tracing) card.traceT0 = -1;
      }

      pollPad(now);

      if (canIdle()) {
        running = false;
        return;
      }
      raf = requestAnimationFrame(tick);
    };

    function kick(): void {
      if (running || done) return;
      running = true;
      raf = requestAnimationFrame(tick);
    }

    // ── gamepad: it is a racing game ───────────────────────────────────────
    //
    // Polling `navigator.getGamepads()` allocates a fresh array every call, so
    // it is gated on the connect event (Chrome and Firefox both fire it, Chrome
    // on the pad's first input) with a slow fallback sweep for anything that
    // does not.
    let padAxis = 0;
    let padBtn = false;
    let padConnected = false;
    const onPadConnect = (): void => {
      padConnected = true;
      kick();
    };
    const pollPad = (now: number): void => {
      if (now - lastPad < (padConnected ? 100 : 1000)) return;
      lastPad = now;
      let pads: (Gamepad | null)[] | null = null;
      try {
        pads = navigator.getGamepads ? navigator.getGamepads() : null;
      } catch {
        pads = null;
      }
      if (!pads) return;
      let x = 0;
      let press = false;
      for (const p of pads) {
        if (!p) continue;
        padConnected = true;
        if (p.axes.length > 0 && Math.abs(p.axes[0]) > 0.5) x += Math.sign(p.axes[0]);
        // d-pad on the standard mapping: 14 left, 15 right.
        if (p.buttons.length > 15) {
          if (p.buttons[14]?.pressed) x -= 1;
          if (p.buttons[15]?.pressed) x += 1;
        }
        if (p.buttons.length > 0 && p.buttons[0]?.pressed) press = true;
      }
      const dir = x > 0 ? 1 : x < 0 ? -1 : 0;
      if (dir !== 0 && padAxis === 0) select(index + dir, true);
      padAxis = dir;
      if (press && !padBtn) finish();
      padBtn = press;
    };

    // ── input ──────────────────────────────────────────────────────────────
    let touchMode = false;
    /**
     * How many touch pointerdowns this screen has seen.
     *
     * TAP-TO-START REQUIRES AT LEAST TWO. The first tap on the already-selected
     * card used to start the race instantly, and the instruction warning you
     * that a tap starts appeared only as a side effect of that same tap — the
     * pointerdown that wrote "Tap a circuit twice" was the pointerdown that
     * committed. It was irreversible: there is no Escape branch and no way back
     * to the menu anywhere in the game, so recovery was a page reload plus a
     * second world build. Counting the downs makes "the first touch is never a
     * commit" true by construction, on any device, whatever the hint says and
     * whenever it was painted.
     */
    let touchDowns = 0;

    /**
     * ONE class, from ONE signal, driving the footer legend — and nothing else
     * on the screen restates the controls, so there is no second string to
     * disagree with it.
     */
    const setTouch = (on: boolean): void => {
      touchMode = on;
      root.classList.toggle('ms-touch', on);
    };
    setTouch(coarsePointer());

    const onPointerDown = (e: PointerEvent): void => {
      gestureSeen = true;
      if (e.pointerType === 'touch') {
        touchDowns++;
        if (!touchMode) setTouch(true);
      }
    };

    /**
     * Is there anything below the fold in the card list?
     *
     * The 2px slack is sub-pixel noise, not a fudge — card heights land on
     * fractions like 500.3 and `clientHeight` floors while `scrollHeight`
     * ceils. See also `ENTRY_MS`: while the entry animation is still applied,
     * Chrome reserves its full `translateY(16px)` range in the SCROLLABLE
     * overflow area, so this reported 12px of scroll on a screen with nothing
     * below the fold at every viewport measured. That mattered: it lit the
     * scroll affordance and it handed ArrowDown to the browser instead of the
     * selection.
     *
     * So the question is asked of the CONTENT — the card row's laid-out height
     * against the container's content box — which no amount of ink overflow can
     * move.
     */
    const listCanScroll = (): boolean =>
      group.getBoundingClientRect().height - (scroll.clientHeight - RING_REACH * 2) > 2;

    const syncScrollAffordance = (): void => {
      list.classList.toggle('is-scroll', listCanScroll());
    };

    /**
     * Tab stays inside the dialog.
     *
     * The screen declares `role="dialog" aria-modal="true"`, and measured Tab
     * order ran card → START → BODY → card: focus left the dialog to the
     * document and, in a real browser, on to the browser chrome. Two stops (the
     * roving card and the button) is the whole cycle.
     */
    const trapTab = (e: KeyboardEvent): void => {
      const stops: HTMLElement[] = [cards[index].root, startBtn];
      const at = stops.indexOf(document.activeElement as HTMLElement);
      const next = e.shiftKey
        ? at <= 0
          ? stops.length - 1
          : at - 1
        : at < 0 || at >= stops.length - 1
          ? 0
          : at + 1;
      e.preventDefault();
      stops[next].focus({ preventScroll: true });
    };

    const onKey = (e: KeyboardEvent): void => {
      if (done) return;
      // BROWSER AND OS SHORTCUTS ARE NOT OURS. Without this, Cmd+Left/Right
      // (Back/Forward on macOS), Cmd+D (bookmark) and Ctrl+A were all swallowed
      // and repurposed as circuit selection — measured, each moved the
      // selection from 0 to 1.
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      gestureSeen = true;
      const k = e.key;

      if (k === 'Tab') {
        trapTab(e);
        return;
      }

      // Never steal focus from the primary button: arrowing while START is
      // focused used to yank the caret back into the card row.
      const keepFocus = document.activeElement !== startBtn;
      const scrollable = listCanScroll();

      if (k === 'ArrowRight' || k === 'd' || k === 'D') {
        e.preventDefault();
        select(index + 1, keepFocus);
      } else if (k === 'ArrowLeft' || k === 'a' || k === 'A') {
        e.preventDefault();
        select(index - 1, keepFocus);
      } else if (k === 'ArrowDown' || k === 's' || k === 'S') {
        // If the list overflows, Down belongs to the scroll container. The
        // handler used to preventDefault() every arrow at window capture, so on
        // a short viewport an overflowing panel could not be scrolled by
        // keyboard at all and the primary action was unreachable.
        if (scrollable && k === 'ArrowDown') return;
        e.preventDefault();
        select(index + 1, keepFocus);
      } else if (k === 'ArrowUp' || k === 'w' || k === 'W') {
        if (scrollable && k === 'ArrowUp') return;
        e.preventDefault();
        select(index - 1, keepFocus);
      } else if (k === 'Enter') {
        e.preventDefault();
        finish();
      } else if (k === ' ' || k === 'Spacebar') {
        // Same reasoning: Space is the other conventional "scroll down".
        if (scrollable) return;
        // Space also fires a click on whichever button has focus; `finish` is
        // idempotent, and preventDefault stops the page from scrolling.
        e.preventDefault();
        finish();
      } else if (k === 'Home') {
        e.preventDefault();
        select(0, keepFocus);
      } else if (k === 'End') {
        e.preventDefault();
        select(cards.length - 1, keepFocus);
      }
      // Escape is deliberately not handled: this screen is the root of the app
      // and there is nothing behind it to dismiss to. Nothing advertises it
      // either — the footer that used to claim "ESC SETTINGS" is now this
      // screen's own legend.
    };

    cards.forEach((card, i) => {
      card.root.addEventListener('click', () => {
        if (i === index) {
          if (touchMode && touchDowns >= 2) finish();
          else if (touchMode) retrace();
          return;
        }
        // focus: true. Chromium focuses buttons on mousedown so activeElement
        // followed the click by accident; Safari (and therefore every browser
        // on iOS/iPadOS) does not, which left the roving tabIndex=0 on a card
        // that was not the focused element until the next arrow press.
        select(i, true);
      });
      // NO dblclick HANDLER. It used to select and immediately finish, so a
      // habitual double-clicker launched a 10 km race they were only
      // inspecting — with the same no-way-back as the touch case, and while the
      // on-screen hint advertised "Click" as the SELECTION gesture.
    });
    startBtn.addEventListener('click', () => finish());
    root.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('keydown', onKey, true);
    window.addEventListener('gamepadconnected', onPadConnect);
    scroll.addEventListener('scroll', syncScrollAffordance, { passive: true });

    const onResize = (): void => {
      needsBuild = true;
      for (const card of cards) card.dirty = true;
      syncScrollAffordance();
      kick();
    };
    window.addEventListener('resize', onResize);
    window.addEventListener('orientationchange', onResize);

    // ── exit ───────────────────────────────────────────────────────────────
    let openTrace = 0;
    let entryDone = 0;
    function finish(): void {
      if (done) return;
      done = true;
      const id = cards[index].info.id;
      // Persist BEFORE the animation: a probe (or a player closing the tab
      // mid-fade) must see the choice land regardless of what happens next.
      // This is the ONLY place the selection is written to storage — a default
      // nobody picked and a `?circuit=` in a shared link are both session-only.
      setCircuitId(id);
      // Belt as well as braces: MenuSound swallows its own failures, and the
      // exit must not depend on that staying true.
      try {
        sound.confirm();
      } catch (err) {
        console.warn('[menu] confirm tone threw', err);
      }
      try {
        opts.onExit?.();
      } catch (err) {
        console.warn('[menu] onExit threw', err);
      }
      window.removeEventListener('keydown', onKey, true);
      window.removeEventListener('gamepadconnected', onPadConnect);
      root.classList.add('ms-out');
      window.clearTimeout(openTrace);
      window.clearTimeout(entryDone);
      window.setTimeout(
        () => {
          cancelAnimationFrame(raf);
          running = false;
          window.removeEventListener('resize', onResize);
          window.removeEventListener('orientationchange', onResize);
          root.remove();
          removeMainScreenStyles();
          backdrop.dispose();
          sound.dispose();
          delete (window as { __menu?: unknown }).__menu;
          resolve(id);
        },
        reduced ? EXIT_MS_REDUCED : EXIT_MS,
      );
    }

    // A handle for `tools/probe72.mjs` — the same reasoning as `window.__post`
    // in main.ts: a subsystem nothing in tools/ can reach is a subsystem nobody
    // can prove anything about.
    (window as unknown as { __menu: unknown }).__menu = {
      ids: cards.map((c) => c.info.id),
      get selected(): string {
        return cards[index].info.id;
      },
      get touch(): boolean {
        return touchMode;
      },
      get scrollable(): boolean {
        return listCanScroll();
      },
      select: (id: string): void => {
        const i = cards.findIndex((c) => c.info.id === id);
        if (i >= 0) select(i, false);
      },
      start: (id?: string): void => {
        if (id) {
          const i = cards.findIndex((c) => c.info.id === id);
          if (i >= 0) select(i, false);
        }
        finish();
      },
      element: root,
    };

    // Paint the initial selection. DOWN HERE, not next to `applySelection`:
    // it calls `kick()`, and `running` / `padConnected` are `let` bindings
    // declared below it — calling it earlier threw a TDZ ReferenceError before
    // the screen ever mounted.
    applySelection(index, false);

    // First layout has happened by the time this fires, so the plan canvases
    // measure a real box rather than zero.
    requestAnimationFrame(() => {
      for (const card of cards) card.dirty = true;
      syncScrollAffordance();
      cards[index].root.focus({ preventScroll: true });
      kick();
      // The trace RUNS ON OPEN, once the selected card's entry animation has
      // landed — otherwise the screen's one moment of delight fires at most
      // once per session, over a shape already fully drawn beneath it.
      if (!reduced) {
        openTrace = window.setTimeout(() => {
          if (done) return;
          cards[index].traceT0 = performance.now();
          cards[index].dirty = true;
          kick();
        }, 120 + index * 70 + OPEN_TRACE_DELAY);
        // See ENTRY_MS: the finished animation must be taken off the tree or it
        // keeps reserving its own translate range as scrollable overflow.
        entryDone = window.setTimeout(() => {
          root.classList.remove('ms-anim');
          syncScrollAffordance();
        }, ENTRY_MS);
      }
    });
  });
}

/**
 * Should the menu show at all?
 *
 * `?circuit=<id>` also SETS the selection FOR THIS SESSION ONLY, which is how
 * the capture harness is pointed at one layout or the other:
 *
 *     node tools/capture.mjs --url 'http://127.0.0.1:5199/?circuit=ashcombe-club'
 *
 * Two things this used to get wrong. It called `setCircuitId`, which writes
 * localStorage — so a shared or bookmarked link silently rewrote the player's
 * default for every future visit. And it skipped the menu on the mere PRESENCE
 * of the parameter, so a mistyped `?circuit=ashcombe-clb` logged a warning
 * nobody would ever see and then deleted the whole screen. Both are fixed by
 * routing through `setSessionCircuitId`, which validates and reports.
 */
function decideSkip(): { skip: boolean } {
  let params: URLSearchParams | null = null;
  try {
    params = new URLSearchParams(window.location.search);
  } catch {
    params = null;
  }

  const wanted = params?.get('circuit');
  const urlChose = wanted ? setSessionCircuitId(wanted) : false;

  const forced = params?.get('menu');
  if (forced === '1' || forced === 'true') return { skip: false };
  if (forced === '0' || forced === 'false') return { skip: true };

  // Explicitly asked for a circuit, AND the id was real → the choice is made.
  // A typo falls through to the menu.
  if (urlChose) return { skip: true };

  // Automation, in development only — see the note at the top of this file.
  let automated = false;
  try {
    automated = navigator.webdriver === true && import.meta.env.DEV;
  } catch {
    automated = false;
  }
  return { skip: automated };
}
