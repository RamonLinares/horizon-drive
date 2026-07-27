# User-reported playability bugs (highest priority)

Reported by the user while actually playing the build, with a screenshot of the
race start. These are playability defects, not art-direction findings, and they
outrank everything in the visual review loop — a beautiful game you cannot steer
is worth less than a plain one you can.

---

## 1. BLOCKER — steering is reversed on screen. Root cause: the shared contract is left-handed.

**Symptom (user):** "pressing left will turn right and the other way around."

**This is my error, in `src/core/types.ts`, and every subsystem inherited it.**
The contract says:

> The car's local forward is **+Z**, right is **+X**.

Those two statements are inconsistent in three.js, which is **right-handed with Y
up**. Derivation, for anyone tempted to re-derive it and get it wrong again:

```
right = normalize(cross(forward, up))
forward = +Z = (0,0,1),  up = +Y = (0,1,0)
cross((0,0,1), (0,1,0)) = (-1, 0, 0) = -X
```

So with forward `+Z`, the visual right is **−X**, not `+X`. (Sanity check: a
three.js camera looks down its local `−Z` and its right is `+X`. Flip the look
direction to `+Z` and right necessarily flips to `−X`.)

**Measured confirmation** (`tools/probe7.mjs`, chase camera, 180 km/h on a
straight): the camera is verifiably 13.16 m *behind* the car
(`camBehindBy=13.16`), verifiably looking along the car's forward axis
(`camFwd·carFwd = 0.995`), the car is inside the frustum
(`carNDC=[0.068,-0.162,0.973]`), the camera matrix is **not** mirrored
(`det=+1`, `scale.x=+1`, `up.y=+1`) — and yet the car's `+X` axis projects to
screen **x = −0.18**. The only consistent explanation is that `+X` is the car's
*left*.

**Consequences beyond steering** (all the same bug):
- Anything a subsystem places at `+X` because it believed that was "right"
  appears on the left. The user's screenshot shows the start gantry banner
  reading **mirrored** ("ƎVIЯD NOZIЯOH") — that is this bug, not a texture flip.
- `RoadSample.right` is currently the visual *left*, so every consumer of it
  (traffic lane offsets, prop placement, the capture harness's lane offset) is
  consistently mirrored.

**THE COORDINATED FIX.** Because almost everything derives its lateral direction
from `RoadSample.right`, flipping that one definition corrects most of the world
in a single consistent step:

1. **road** — in `RoadNetwork.sampleAt`, emit the true visual right:
   `right = normalize(cross(tangent, up))`. Today it emits the negation of that.
   Anything you baked into the frame table must flip with it.
2. **physics** — verify independently that a POSITIVE `InputState.steer` yaws the
   car toward the *visual* right, and negate where it applies steer if not. Do
   not assume; measure, by integrating a step and checking the sign of the yaw.
3. **car-model** — confirm the body is not mirrored: the driver's seat, the
   `cockpitAnchor` lateral offset, exhaust asymmetry and any badge/text must be
   on the intended side once `+X` is understood as left.
4. **props** — any prop that is handed (guardrail runs, signage faces, chevrons,
   the start gantry banner, grandstand placement) must be re-checked against the
   corrected `right`.
5. Do **not** "fix" this by flipping the sign in `Input.ts`. That would make the
   keys feel right while leaving the entire world mirrored, and would hide the
   real defect.

`src/core/types.ts` will be corrected to document `right = cross(forward, up) =
−X` as the single source of truth.

---

## 2. BLOCKER — the grandstand sits in the middle of the road, and it floats.

**Symptom (user):** "at the start now we have the grandstand in the middle of the
road. Also, the grandstand seems to be hanging because the road goes downhill
immediately but not the grandstand."

**Owner: props.** Two distinct faults in one object:

- **Lateral placement.** It is on the carriageway rather than beside it. Note
  that the road was re-authored from a ~9 m half-width apron down to a realistic
  3.55–4.6 m half-width, so anything positioned with a hard-coded lateral offset
  tuned against the old width is now on the tarmac. Place it from
  `sample.halfWidth` plus a real setback (shoulder + verge + a few metres), and
  assert it clears the tarmac. See also bug 1 — its side may also be mirrored.
- **Vertical placement.** It is a single rigid object placed at one elevation
  while the road descends underneath it, so one end hangs in the air. Either
  sample the terrain/road height along the structure's own footprint and step or
  rake it to follow the ground, or place it on a levelled plinth that is itself
  cut into the terrain. A grandstand may be level — but then its base must be
  filled down to the ground, not left floating.
- Add a general guard: no prop should be placed without verifying its base
  against `ctx.terrain.sampleHeight` at more than one point of its footprint.

---

## 3. BLOCKER — the car drives through guardrails.

**Symptom (user):** "the car seems to not to be able to collide with the
guardrails."

This was explicitly scoped OUT in the original brief ("full mesh collision with
props is out of scope"), so it is a missing feature rather than a regression —
but the user wants it, so it is now in scope.

**Owners: props (publish colliders) + physics (consume them).**
- **props** — publish a flat, allocation-free array of barrier segments for
  everything solid the player can hit: guardrail runs, pit wall, tyre stacks,
  bridge parapets. A segment is enough: `{x1,z1,x2,z2,height,restitution}`.
  Expose it as a public readonly field on the `Props` class and document it at
  the top of the file. Build it once at boot; index it in a uniform grid keyed by
  cell so a lookup near the car is O(1).
- **physics** — query the segments near the car each step and resolve as an
  impulse against the segment normal with friction and restitution, writing
  `telemetry.impactImpulse` and emitting the `impact` event so camera shake, FX
  sparks and audio all fire. Do not attempt full mesh collision; segment-vs-
  circle in the horizontal plane, gated on the barrier height, is enough and is
  what most arcade racers actually ship.

---

## 4. MAJOR — the car sometimes sinks into the terrain.

**Symptom (user):** "The car sometimes seems to 'sink' into the terrain."

**Owner: physics.** A related class of bug was already found and fixed once this
project (`sampleGround` reconstructed the tarmac as a horizontal plane at
centreline height while returning the true gradient-tilted normal). This is
likely the remaining edge of that: the road-vs-terrain branch selection, the
graded-corridor blend at the tarmac edge, or the penetration-resolution guard
failing where road and terrain disagree.

Reproduce it deterministically rather than by feel: drive the whole circuit under
the autopilot and assert every step that the lowest wheel contact point is not
below `max(roadSurfaceAt, terrainHeight) - epsilon`, logging arc-length and
lateral offset wherever it fails. Then fix what that points at. Pay particular
attention to the verge, where the graded corridor meets the raw heightfield, and
to the moment the car leaves tarmac for grass.

---

## 5. MAJOR — the car is too hard to drive; add a difficulty / assist setting.

**Symptom (user):** "the car is quite undrivable, we need a setting to make it
easier to drive."

**Owners: physics (the assists) + hud (the UI).** The physics is a genuine
Pacejka-style simulation with a limited-slip diff and ~600 hp on rear-wheel
drive, which is authentically difficult — and on a keyboard, where steering is
digital and there is no analogue throttle, authentically difficult is simply
unplayable. Note bug 1 too: some of the "undrivable" feel is that the steering
has been inverted.

- **physics** — implement three named, switchable assist presets and expose a
  public setter plus the current value:
  - **Casual** — strong traction and stability control, ABS, generous steering
    filter, meaningful understeer limit that prevents spins, reduced power
    oversteer, snap-back to straight on key release, and a much higher effective
    grip floor. It must be nearly impossible to spin.
  - **Sport** — the current handling with mild TC/ESC. Drifts possible and
    catchable.
  - **Simulation** — assists off.
  Default to **Casual**, because a first-time player on a keyboard is the common
  case. Keep the underlying model intact; scale the assists, the steering rate
  limit and the speed-sensitive steering cap.
- **hud** — a settings panel (a key such as `Esc` or `O`, plus an on-screen
  control) that switches the preset live and shows which is active, persisted to
  `localStorage`. Also surface the current assist level somewhere unobtrusive.

---

## 6. MINOR — start gantry banner text is mirrored.

Same root cause as bug 1; it will likely fix itself once handedness is corrected.
**Owner: props** — verify after the handedness fix, and if the text is drawn to a
canvas texture, check the texture's own `flipY`/UV orientation as well.

---

# Round 2 of user feedback

Reported after the playability pass began landing. The user's screenshot shows the
assist chip ("ASSIST Casual ESC") working, guardrails present, and the hero car
reading well — so those fixes are in. Two new bugs.

---

## 7. BLOCKER — the rival cars look awful.

**Symptom (user):** "the 'enemy' car are really awful, nothing like our car or a
sports car that I have ever seen."

**Owners: race-traffic + car-model (must coordinate).**

This is a direct consequence of an instruction I gave in the original brief, and
it was the wrong call. I told the traffic owner:

> build ONE shared low-poly car mesh that you own (do NOT import VehicleModel —
> that is the hero car)

The reasoning was draw-call budget: seven rivals sharing one cheap mesh. But the
hero car went through three passes of dedicated art direction (21 lofted station
profiles, crease rails, real shut lines, modelled lamp assemblies, a proper alloy
with a static caliper) while the rivals kept a first-draft blockout — and the
rivals are on screen constantly, including in every start-grid frame. A player
does not grade them on a different curve.

**The fix is architectural, not cosmetic.** The hero car's body is generated by a
parameterised lofting pipeline. That pipeline should be shared:

- **car-model** — extract the body/wheel construction into an exported, reusable
  builder with a quality parameter, e.g.
  `buildCarBody(opts: { lod: 'hero' | 'rival'; profileSeed?: number; paint: ColorRepresentation })`.
  The `rival` LOD should drop the interior, the shut-line isoparms, the panel-gap
  geometry and the fine grille lattice, and coarsen the station/ring sampling —
  targeting roughly 15–25k triangles against the hero's 245k — while keeping the
  silhouette, the greenhouse taper, the shoulder crease, the arches and the
  wheels. Silhouette is what reads at distance; interior detail is not.
  A `profileSeed` that perturbs a few station scalars would let the seven rivals
  be visibly *different cars* rather than seven repaints of one, which is the
  other half of why they read as placeholder.
- **race-traffic** — consume that builder instead of the hand-rolled blockout.
  Keep the draw-call discipline: one geometry per distinct body, instanced or
  cloned with shared geometry, per-instance paint. Verify the total triangle and
  draw-call cost and report it; the frame budget is already tight at ~31 fps.

Neither owner should reach into the other's file — car-model exports, traffic
imports.

---

## 8. BLOCKER — at the start you cannot see anything, and rival car parts float in front of the camera.

**Symptom (user):** "at the start, the position of the car vs the camera makes
that I cannot see anything and I actually see parts of the other cars floating in
front of me."

Two faults, possibly with a shared cause.

**(a) The chase camera at a standstill. Owner: camera.**
Distance and height are scaled by speed, which is correct at pace but leaves the
rig at its minimum at 0 km/h — and the minimum is evidently too close and too low
to see past the car on a starting grid. Establish a floor for the *standing* case
specifically: at 0 km/h the camera must clear the car's roof and see the road
ahead. A brief scripted opening framing (a slightly raised, pulled-back grid view
that eases into the normal chase arm over the countdown) is what shipped racers do
and would solve it properly.

**(b) Rival geometry intersecting the camera. Owners: race-traffic + camera.**
"Parts of other cars floating in front of me" is geometry inside or very near the
near plane. Candidates, in order of likelihood — verify rather than guess:
- Grid spacing too tight, so a rival occupies the volume the chase camera sits in.
  The grid may also be mirrored by the handedness bug, stacking cars on the wrong
  side. Rivals must be laid out from the corrected `RoadSample.right` with real
  stagger, and must not overlap the player or the camera's standing position.
- The camera has no occlusion/intrusion handling: it already pushes up out of the
  terrain, but nothing stops another car from being between it and the player. At
  minimum, do not let the standing rig start inside another car's bounding volume.
- Near-plane clipping (0.18 m) slicing a rival open, which reads as floating
  fragments rather than a car.
- A rival LOD or wheel/wing sub-object detached from its parent transform, which
  would genuinely float. Check the rival mesh hierarchy.

The user is describing the FIRST thing they see when they press play, so this is
the highest-impact frame in the game.

---

# Round 3 of user feedback

## 9. BLOCKER — a diagonal crosshatch/lattice pattern on almost every surface. Root cause: my noise hash.

**Symptom (user):** "there are a lot of textures with a repetitive pattern that
looks unnatural, like the canopies of the trees, but I saw it also in terrains and
other surfaces, very strange."

The user is right that it is everywhere, and that is the clue. **This is my bug, in
`src/core/Textures.ts`, in the shared primitive every procedural texture uses.**

```js
export function hash2(x: number, y: number, seed = 0): number {
  let h = (x * 374761393 + y * 668265263 + seed * 1274126177) | 0;
  h = (h ^ (h >>> 13)) * 1274126177;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
```

The coordinates are combined **linearly** (`x·A + y·B`), and the avalanche
afterwards is a single xor-multiply-xor — far too weak to decorrelate inputs that
share a similar `x·A + y·B`. Those inputs lie along straight lines in the lattice,
and because A and B are the same order of magnitude, those lines run diagonally.
Every octave of `valueNoise`/`fbm`/`worley` built on this hash inherits the same
diagonal correlation, and they reinforce across octaves.

`valueNoise` is also still lattice value noise. The original brief asked for a
gradient-noise primitive precisely because "value noise alone gives blocky,
axis-aligned artefacts"; that was never added, so the hash artifact has nothing
damping it.

**Measured evidence** — 1:1 crops (a downscaled 1080p frame hides it, which is why
three critic passes only described it vaguely as "stippled foliage alpha" and
"corduroy striations on every slope"):
- `shots/diag/canopy-1to1.png` — the viaduct's **concrete** piers and arches carry
  a pronounced diagonal hatch. Concrete, not foliage: this is not an alpha or LOD
  dither issue.
- `shots/diag/terrain-1to1.png` — the same hatch on a conifer canopy, on a rock,
  and as diagonal striations down the terrain embankment.

**Owner: textures**, with follow-up checks by terrain and scatter.
1. Replace `hash2` with a proper integer hash with full avalanche — hash each
   coordinate separately before combining, and finish with a strong finalizer
   (PCG/xxhash/Wang style). The test is statistical, not visual: for a large
   lattice block, the correlation between hash values of neighbouring cells along
   x, y, x+y and x−y must all be near zero. Report those four numbers.
2. Add the gradient-noise (Perlin/simplex-style) primitive the brief originally
   asked for, plus domain warping, and use it wherever a large smooth field is
   needed. Keep tileability exact.
3. Then re-verify every generator that showed the artifact — concrete, rock,
   bark, foliage, grass, terrain layers — and confirm at 1:1, not downscaled.
4. **terrain / scatter**: after the primitive is fixed, re-check that the residual
   "corduroy" on slopes is gone. If striations remain, they are yours (a detail
   layer tiling with the slope, or triplanar blending at a grazing angle), not the
   hash's.

## 10. MAJOR — the chase camera's altitude is wrong on slopes and crests.

**Symptom (user):** "the 'chase' camera is not always above the car at the correct
distance, sometimes when in a slope or in a hill, the altitude of the camera is
wrong." Their screenshot shows the camera down at guardrail height with the car not
visible in frame at all.

**Owner: camera.** Measured around the whole circuit at speed
(`tools/probe10.mjs`), sampling every 500 m:

```
s(m)   roadGrade%  camAboveCar  camAboveGround
0           -22.9         1.33            1.32
1000         17.9         1.63            3.76
3000        -24.6         1.35            1.05
9500         32.4         1.75            5.31
10000       -33.2         1.74            1.07
```

The rig holds a nearly constant height above the **car** (1.27–1.75 m) but its
height above the **ground** swings from 1.05 m to 5.31 m purely as a function of
road gradient. On a steep descent the camera ends up barely a metre off the deck;
on a steep climb it floats five metres up. No station in the steady-state sample
put it below the terrain, so the user's screenshot is likely the transient at a
crest or a gradient change, where the rig lags on the far side.

The fix is to stop treating the arm as purely car-relative: blend the boom's
vertical target between car-relative height and a *smoothed road/ground* reference
sampled along the arm, and clamp the result so the camera always keeps a minimum
clearance above the ground beneath it AND above the road surface ahead. Slope
changes must not translate into framing changes. Verify by re-running the same
sweep and reporting the `camAboveGround` spread — it should be tight.
