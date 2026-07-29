# Horizon Drive — handoff

Everything a fresh session needs to pick this up. Read this first, then
`AGENT_BRIEF.md` (the rules every subsystem agent is given) and
`src/core/types.ts` (the frozen contract).

---

## 1. What this is

A browser driving game in Three.js — an 8-car race on a 10 km procedural circuit —
built to chase the visual quality of a modern AAA racer. **No binary assets ship
with it.** Every texture, mesh, sound and shader is generated procedurally at
boot. Roughly 58,000 lines of TypeScript across 24 modules.

### Repository

Private on GitHub: **https://github.com/RamonLinares/horizon-drive** (branch `main`).

```bash
git clone https://github.com/RamonLinares/horizon-drive.git
cd horizon-drive
npm install
npx playwright install chromium     # required by everything in tools/
```

The whole project to date is a single initial commit — there is no incremental
history to bisect against, so if you are about to make a sweeping change, branch
first.

**What is NOT in the repo** (see `.gitignore`): `node_modules/`, `dist/`, and
`shots/` — roughly 130 MB of capture-harness PNGs, regenerable at any time with
`node tools/capture.mjs`. The frames the docs actually reference, plus the critic
findings and capture reports, are committed under `docs/evidence/` instead.

### Run it

```bash
npm run dev          # vite on http://127.0.0.1:5199
npm run typecheck    # tsc --noEmit  — MUST be clean before you finish anything
npm run build        # typecheck + vite build
```

Do not use Bash to start a dev server if you have a preview tool; `.claude/launch.json`
defines a `horizon-drive` config on port 5199.

### Controls

WASD / arrows, Space handbrake, C camera, R restart, B look back, Esc or O for
settings (assist level). Gamepad and touch supported. Assist defaults to
**Casual** and persists in `localStorage`.

---

## 2. Architecture, and the one rule that makes it work

`src/core/types.ts` is a **frozen contract**: every interface, enum and math
helper. Subsystems talk only through it. `src/main.ts` is the composition root
and owns the loop. Everything else owns exactly one area and never edits another
file. That single constraint is what allowed ~14 agents to work the same tree in
parallel without collisions, and it should be preserved.

```
src/core/types.ts        the contract: interfaces, enums, HANDEDNESS block, math helpers
src/core/Engine.ts       fixed-step loop, event bus, quality detection, perf governor
src/core/Textures.ts     procedural texture library (shared by six subsystems)
src/core/Input.ts        keyboard / gamepad / touch, assist-aware steering filter
src/main.ts              composition root, boot sequence, render interpolation
src/render/Renderer.ts   WebGLRenderer setup, tone mapping, resolution budget
src/render/Environment.ts sun, sky, time of day, weather, IBL, material patching
src/render/Sky.ts        physically-based sky, clouds, stars, aerial perspective
src/render/CascadedShadows.ts  CSM with its own PCSS
src/render/PostFX.ts     the post chain (n8ao, TAA, bloom, motion blur, DoF, grade, SMAA)
src/world/Terrain.ts     heightfield, LOD, corridor flattening
src/world/terrainMaterial.ts  splat material
src/world/RoadNetwork.ts the circuit, spline, ribbon geometry, UV set
src/world/roadMaterial.ts tarmac / kerb / verge shaders
src/world/Scatter.ts     instanced vegetation, grass rings, wind, LOD
src/world/Props.ts       buildings, guardrails, signage, gantry + barrier colliders
src/vehicle/VehiclePhysics.ts  tyre model, drivetrain, collisions, assists
src/vehicle/VehicleModel.ts    the hero car + exported buildCarBody() for rivals
src/vehicle/VehicleFX.ts       smoke, dust, skid decals, rain, sparks, contact shadows
src/vehicle/CameraRig.ts       chase / cockpit / hood / bumper / cinematic / orbit
src/gameplay/Race.ts     phases, laps, checkpoints, standings
src/gameplay/Traffic.ts  7 AI rivals + published CarBody collision footprints
src/ui/HUD.ts, hudStyles.ts    HUD, settings panel
src/audio/Audio.ts       fully synthesised WebAudio
```

### Frame order (set by main.ts — don't fight it)

Fixed 120 Hz: `input.update` → `physics.step`.
Per frame: `env` → `terrain` → `road` → `scatter` → `props` → `vehicleModel.sync`
→ `traffic` → `race` → `vehicleFX` → `cameraRig` → `audio` → `hud` → `postFX.render`.

### Two seams worth knowing

- **Props publishes barrier segments**; physics consumes them for guardrail
  collision. Documented at the top of `Props.ts`.
- **Traffic publishes `CarBody[]`** (oriented footprints with heading, extents,
  velocity, mass); physics consumes them for car-to-car collision. Optional in
  the interface — consumers must degrade safely. Defined in `types.ts`.

Both follow the same pattern: *the owner of the objects publishes cheap collision
proxies; the physics owns the response.* Use it again if you need a third.

---

## 3. HANDEDNESS — read this before touching any lateral direction

three.js is **right-handed with Y up**. An early version of the contract claimed
"forward is +Z, right is +X". Those cannot both be true:

```
right = normalize(cross(forward, up)) = cross((0,0,1),(0,1,0)) = (-1,0,0) = -X
```

With forward `+Z`, the visual right is **−X**. Every subsystem inherited the
wrong statement and it took a coordinated pass across seven files to correct.
The rule now, and the only source of truth:

```
forward = +Z (local),  up = +Y,  right = cross(forward, up)   // = -X
```

`RoadSample.right` and `projectPoint().lateral` are the true visual right.
`RoadNetwork`'s signed curvature and banking flipped sign with them (magnitudes
unchanged). A **positive** `InputState.steer` yaws the car toward that right.

Anything inherently handed — signage, the driver's seat, which side traffic
passes, which side a guardrail protects — must derive from that expression, never
from a bare `+X`. **Verify empirically; do not re-derive from memory.**
`tools/probe7.mjs` projects the car's basis into screen space; `tools/probe8.mjs`
drives real key events and measures displacement along the camera-right axis.

---

## 4. The tooling — this is the most valuable thing in the repo

The Browser pane throttles `requestAnimationFrame` to ~1 fps when hidden, which
makes it useless for judging a 60 fps game. Everything is therefore measured
through **headless GPU-backed Chromium** via Playwright. All of these run against
the dev server on port 5199.

| tool | what it does |
|---|---|
| `capture.mjs` | **The main harness.** Boots the game, drives a spline-following autopilot, writes 10 scripted beauty shots + `report.json` (fps, programs, draws, tris, console errors). `--out shots/passNN --shots all`, `--trace` for per-frame autopilot telemetry. |
| `probe.mjs` / `probe2.mjs` | acceleration run; at-rest suspension settle |
| `probe3.mjs` | per-subsystem frame cost + autopilot trace |
| `probe4.mjs` | **render ablation, reported in MILLISECONDS** (see §6) |
| `probe5.mjs` | shadow-system state dump |
| `probe6/7/8.mjs` | steering direction: state, camera basis, real key events |
| `probe9.mjs` | start-grid diagnostic (camera pose, rival distances) |
| `probe10.mjs` | 1:1 texture crops + camera altitude sweep around the circuit |
| `probe11.mjs` | **stray-geometry validator** — spikes, slivers, degenerates, NaN, with world locations |
| `probe12/13.mjs` | FX ablation; mask alpha-profile measurement |
| `probe14/15/22.mjs` | camera pose vs speed; boom oscillation; boom vs acceleration (writes `shots/camera-trace.json`) |
| `probe16/17.mjs` | shadow artefact isolation; scene-root ablation at a tight crop |
| `probe19.mjs` | **clean shader-program census** (no toggling — see §6) |
| `probe20/21.mjs` | tone-mapping/light-count stability; **cache-key diffing** |
| `probe23/24/25.mjs` | pop-in detector; bounding-volume audit; world- vs screen-locked test |
| `probe96.mjs` | **venue-layer cost, A/B across two origins.** Two vite servers over two git worktrees, one pristine at HEAD; alternating slots, even round count, governor pinned, and it FAILS if the arms' drawing buffers differ. Reports ms. |
| `probe97.mjs` | **the run-off and ground gate.** Hashes the 2048² heightfield, the corridor mask and every road vertex on all four layouts to prove the road courses are untouched; then measures the circuit envelope's width, planarity and grip. |

### The one that generalises

`probe21.mjs` diffs the two program cache keys of a doubled material. three files
programs in a per-material `Map` keyed by the cache-key **string**, so the
difference is directly readable rather than inferable. That single technique
found a bug three people had reasoned about incorrectly. **When you can read the
answer, don't infer it.**

---

## 5. Current state

```
44 fps @1080p (Apple M4, warmed)    314 draw calls    1.03M triangles
100 shader programs                 0 tsc errors      0 shader compile errors
```

From 9 fps / 746 draws / 3.6M tris / 434 programs when performance work began.

### Visual review loop

Six independent art directors review the ten captured frames each pass through
distinct lenses (light, materials, the car, world, FX, presentation), each forced
to answer blind: *would a viewer pick these frames or real Forza frames?*

| pass | average | forced choice |
|---|---|---|
| 01 | 2.83 / 10 | 0/6 chose ours |
| 02 | 3.42 / 10 | 0/6 |
| 03 | 3.25 / 10 (regression) | 0/6 |

Passes 04–08 were user-bug driven, not scored. **A fresh scoring pass is overdue**
— the build has changed enormously since pass 03 (rivals rebuilt, shadows,
tone curve, contact AO, pop-in, road material). Run:

```bash
node tools/capture.mjs --out shots/pass09 --shots all
```

then a 6-lens critique keyed to `shots/pass09/`. The critique and fix-pass
workflow scripts are under
`~/.claude/projects/.../workflows/scripts/` — reusable via `Workflow({scriptPath})`.

**Standing honest assessment:** the gap to a native AAA title is authored art
content — a hand-modelled car, a designed world, hand-placed set dressing — which
is where a studio spends hundreds of person-years. Iteration narrows this; it does
not close it. Expect "a genuinely good-looking browser racer", not parity.

---

## 6. Hard-won lessons — read these, they were expensive

1. **Report ablations in MILLISECONDS, never fps.** Frame rate is reciprocal.
   "+8 fps" at a 9 fps baseline is 52 ms — half the frame — while at 50 fps it is
   2.7 ms. I read the largest win in a table as the smallest and told seven agents
   the frame was not fill-bound when it was. `probe4.mjs` now prints ms and warns
   that sequential ablations are contended.
2. **A harness that does not reproduce the live build is worth nothing.** The
   camera's offline harness stepped at a fixed 1/60 and reported 1.9% bad frames;
   the live build measured 39%. Always reproduce the symptom before fixing it.
3. **Verify the test, not just the fix.** Three of my ablations were false
   negatives: one disabled a shadow map that `CascadedShadows` samples directly
   (a no-op), one matched nothing because the target mesh has an empty `name`, one
   changed the time of day instead of disabling AO. They led me to blame the wrong
   subsystem with confidence.
4. **Statistical tests must match how the value is consumed.** My acceptance test
   for the noise hash (Pearson correlation along four axes) *passed on the broken
   hash*. The generators consume the hash's **level sets**, not its values, so the
   correct test was spectral peak/mean against the white-noise expectation.
5. **Don't fix a symptom by pushing a constant until the complaint inverts.**
   Pass 02 fixed "paint too pink" into "paint floods chalk white" and "no motion
   blur" into "648° shutter smearing everything". Check the opposite case.
6. **`tsc` does not compile GLSL.** Reserved words (`patch`, `sample`, `input`,
   `output`, `filter`, `half`) and backticks inside template-literal shader
   strings have broken this build repeatedly. Uniforms two subsystems might both
   declare need `#ifndef` guards (see `HD_UNIFORM_SUN_DIR` in `Sky.ts`).
7. **"Not mine, here is the evidence, here is who owns it" is a good outcome.**
   Three owners blamed three different subsystems for one artefact before someone
   rasterised the car's silhouette into the screenshot and proved no geometry
   landed there. Encourage agents to rule themselves out with measurement.
8. **A green `tsc --noEmit` means nothing while another agent's file is mid-edit.**
   `tsc` drops *all* semantic diagnostics when any file in the tree fails to
   PARSE. During the circuit/menu feature one agent's in-flight
   `mainScreenStyles.ts` had a syntax error, so a second agent's typecheck
   reported clean while their own code carried two undefined identifiers. If you
   are one of several agents in the tree, `npx tsc --noEmit` is only evidence
   when it is clean *and* nobody else has saved since — re-run it as the last
   thing you do, and read the first line of output rather than only the exit
   code.
9. **A feature that spans subsystems needs the ownership rule relaxed
   EXPLICITLY, not worked around.** The circuit/menu feature genuinely cannot be
   built without touching `src/main.ts` (the boot order decides the circuit
   before `RoadNetwork` exists) and `index.html` (the boot overlay has to
   cross-fade with the start screen). Hard rule 1 forbids both, so they were
   edited anyway — 27 lines and 18 lines — plus 28 lines of the shared
   `tools/capture.mjs` by a circuit agent. Nothing about the change was wrong;
   the *process* was, and the cost was lesson 8 above. When a task needs a file
   it does not own, the integrator should hand over that file for the task or
   take the edit themselves. **Those `main.ts` / `index.html` edits are still
   awaiting an integrator sign-off.**
10. **Launch Chromium ONCE per probe process; use contexts for isolation.**
    A per-arm `chromium.launch()` gets a GPU only for the first browser: every
    later launch in the same Node process comes up software-only, hangs at
    "creating renderer" and times out. It looks exactly like the thing under
    test being broken — probe75's first run reported "ashcombe-club timed out
    waiting for the game to boot" in both orderings while the same circuit
    booted standalone in 5.7 s. `browser.newContext()` gives the same
    `localStorage` isolation, and it is the better measurement anyway: both arms
    then share one GPU process instead of two differently warmed ones.
11. **Measure with the perf governor PINNED, or you are measuring a feedback
    loop.** `PerfGovernor` drops the render scale 0.1 every 2.5 s below 48 fps
    to a floor of 0.62, so the more expensive of two builds quietly renders
    fewer pixels and the two frame times converge on whatever it decided.
    Measured: comparing the two circuits at 960×540 unpinned put the arms on
    960×540 and 816×459 and made the delta meaningless. `probe75` shadows
    `renderer.setPixelRatio` the instant `__game` appears and FAILS the run if
    the two arms' drawing buffers differ. (In the shipped game the governor is
    live, so extra cost reaches the player partly as a softer image rather than
    as frame time — say which of the two you are quoting.)

---

## 7. Root causes found (so the same ground isn't re-covered)

- **Suspension launching the car 2.35 m.** `sampleGround()` reconstructed tarmac as
  a horizontal plane at centreline height while returning the true gradient-tilted
  normal. Airborne frames at rest 84/100 → 3/100.
- **19 fps.** `N8AOPostPass` ships `autoDetectTransparency = true`; once latched it
  issues two extra full `renderer.render()` calls per frame, each re-running the
  shadow pass.
- **"Full-screen dither noise."** Film grain specified as a *scene-linear*
  amplitude weighted toward darks: ±0.017 linear at a value of 0.005 became a
  ±30/255 swing after the display transform.
- **434 shader programs.** `renderer.compile()` shades as if drawing to the canvas
  (`srgb`) while every real frame renders into the composer's linear HDR target
  (`srgb-linear`). That token is in the cache key, so every material compiled
  twice. Fixed by warming through the post chain — see the comment in `main.ts`.
- **Camera yo-yo.** Physics runs on a fixed 120 Hz accumulator while the frame runs
  on the wall clock, so `physics.position` is a **staircase in wall time**;
  everything reading it inherited a per-frame sawtooth of up to `v/120` metres.
  `Loop` had always computed the interpolation alpha and `main.ts` ignored it.
  Now wired up.
- **Diagonal crosshatch on every surface.** `hash2` combined coordinates linearly
  with one weak avalanche — multiplicative (Weyl) hashing: uniform and linearly
  uncorrelated but geometrically striped. Replaced with MurmurHash3 + `Math.imul`.
- **Trees vanishing 21 m ahead.** A band-selection floor of `-1` where `dNear` goes
  to −44, so near tiles belonged to no band and were never emitted.
- **Translucent slabs beside the wheels.** Contact-AO tap pairs straddling the car's
  silhouette passed a guard set at 3× the sample radius. Fixed by taking the second
  difference in `1/w`, which is exactly affine in NDC on any plane.
- **Transverse road bands.** `MACRO_TILE = 3.5 m` put the library's macro noise on
  an exact lattice in **roughness** (not albedo — roughness moves luminance harder
  under hard light). Identified by a 3.5 m fundamental + exact 1.75 m harmonic,
  which is a tiled-texture signature value noise cannot produce.
- **`castShadow` is not inherited through a `Group`** — 19 km of hedge and fence was
  being cast into every cascade for a whole lap.
- **"Strange shadows" popping on the road and mountains while driving** were not
  shadows: terrain quadtree LOD hard-swapped whole tiles (`dist < size * K`, no
  morphing), re-shading entire mountainsides in one frame. Proven CSM-innocent by
  masking (probe27) and by popping identically with `csmIntensity = 0` (probe28).
  Fixed with a per-TILE geomorph riding each tile's matrix Y scale — see
  USER_BUGS.md #11, including two rejected per-vertex designs that measured
  *worse* than the pops and why.

---

## 8. Known open items

- **Exhaust FX emit from the tail lights, not the tips.** `updateExhaust` hard-codes
  `(±0.34, 0.28, −2.02)`; the car's road plane is at local `y = −0.450`, so `+0.28`
  is 0.73 m up — lamp height. Should source the anchor from the model. *A fix was
  in flight at handoff; verify before redoing it.*
- **Car-to-car collision is one-way.** Physics can only move the player, so hitting a
  rival does not knock them off line. `Traffic` offered a public
  `applyImpact(racerIndex, jx, jz)` for two-way; not yet wired.
- **`rustMetal` shifted** when the noise hash changed. `fieldNormalize` scales by
  min/max, so a field's distribution moves when its source changes, and rust's three
  hard thresholds sit mid-shift. Fixing it properly means changing `fieldNormalize`,
  which moves every surface.
- **~100k triangles of guardrail soil collars** share a batch with roof slabs (42
  triangles per post). Invisible at any real viewing distance.
- **Terrain "corduroy"** on embankment slopes is still visible in captures.
- **Still short of 60 fps.** The frame is GPU fill-bound (23.8 ms GPU vs 1.5 ms CPU,
  ~72% scaling with pixel count). The resolution budget is the main lever.
- **No scoring pass since 03.** See §5.

---

## 9. Evidence committed alongside the code

`shots/` is gitignored, so `docs/evidence/` holds the frames the rest of this
document refers to, plus the machine-readable review record:

| file | what it shows |
|---|---|
| `00-baseline-stub.png` | pass 0 — the scaffold: a black box on a green plane at 279 km/h |
| `01-pass01-hero.png` | pass 01, scored 2.83/10 by the panel |
| `02-pass05-hero-camera-fixed.png` | after the chase-camera rework |
| `03-pass08-noon-road-fixed.png` | current, after the road-material fix |
| `04-…-halo-before.png` / `05-…-halo-after.png` | the contact-AO silhouette halo beside the rear wheels |
| `06-start-grid-after.png` | the start grid, after the camera was unburied from prop geometry |
| `07-noise-hash-crosshatch.png` | 1:1 crop of the diagonal lattice the weak noise hash produced |
| `passNN-findings.json` | the six critics' structured findings, routed by owning subsystem |
| `passNN-report.json` | capture-harness reports: fps, programs, draws, triangles, console errors |
| `camera-trace.json` | 438 frames of live boom/fov/screenH/accel/gear — the trace that disproved an offline harness |

Regenerate the full set at any time:

```bash
npm run dev &                                   # or the preview tool
node tools/capture.mjs --out shots/passNN --shots all
```

---

## 10. Companion documents

- `AGENT_BRIEF.md` — the rules handed to every subsystem agent: file ownership,
  no new deps, no binary assets, allocation-free hot paths, GLSL traps, what "AAA"
  means here. Give this to any new agent.
- `SCORECARD.md` — the review-loop scores, engineering health over time, root
  causes, and a candid log of mistakes made and what corrected them.
- `USER_BUGS.md` — every bug the user found while play-testing, with the measured
  evidence and root-cause analysis. Ten entries, and the most valuable document
  here: four of them were faults the automated critic panels are structurally
  incapable of finding, because the panels judge **still frames** and those bugs
  only exist in motion or interaction.

---

# Session log — 2026-07-27/29

Six commits, `a329218..c2017ef`. Read this before starting anything; several of
the traps below cost most of a day each.

## What shipped

| commit | what |
|---|---|
| `4ec6c7b` | terrain LOD geomorph; pass 09/10 review cycle; probes 26–51 |
| `1d29c01` | contact-AO grazing-angle fix (the dark rungs on the distant road) |
| `2211ef8` | Novice assist level, menu pause, faster steering response |
| `36a9623` | Novice commanded-yaw layer — the drivability fix |
| `d549ba1` | second circuit (Ashcombe Club) + main screen to choose circuits |
| `c2017ef` | two F1-style circuits incl. a night one; capture-harness blockers |

**Review scores.** The six-critic art panel: pass 01 2.83 → pass 02 3.42 →
pass 03 3.25 → pass 09 3.33 → **pass 10 4.17** (largest jump so far, first 5
awarded). The four-lens circuits/menu review scored **5.5/10**, 52 findings,
3 blockers. Neither is AAA and the standing assessment in §5 still holds: the
remaining gap is authored art content.

## The venue work — FINISHED 2026-07-29, commit `6ef9a90`

`Workflow wpj8eod1x` did **not** finish. Both engineers were cut off mid-file
and left the tree broken: `Props.ts` called five `buildVenue*` methods that did
not exist (5 `tsc` errors), `RoadNetwork.ts` was never touched at all, and
`Terrain.flattenCorridor`'s variable path claimed cells correctly but then
shaped the batter with the scalar width, so the envelope was inert. It has since
been completed and committed — see §11 below for what shipped and what did not.

## What is missing, in priority order

1. ~~**Venue infrastructure**~~ — **done**, see §11. The one piece still open is
   the run-off's visible MATERIAL: it is graded, gripped and clear of
   vegetation, but a sealed apron reads as dirt rather than asphalt. That wants
   RoadNetwork's fourth ribbon, which does not exist.
2. **Main screen is 4/10** — "a form, not a front end". It has no hero; an empty
   right half where the car should be. The strongest fix is rendering the actual
   car on a turntable with the real renderer.
3. **52 findings** from the circuits/menu review are unactioned. In the workflow
   result for task `w263r5g9b`.
4. **Novice cannot slide** — slide peak fell 19.9° → 5.4° with the low-speed
   lock trim. Matches the level's design, but push back if it should keep some.
5. **Art score 4.17/10.** Loudest unfixed themes: material identity collapses
   within ~20 m; the FX layer is thin; the world reads as generated.

## Facts about this codebase that are not obvious

**The circuit Element schema has nine hard limits** (documented in
RoadNetwork.ts by the circuits work). The two that bite: exactly TWO elements may
be `free` straights, and **a free straight's solved length is invariant to its
own authored value** — it is set entirely by the other elements. Ashcombe GP's
main straight is authored 1633 m and ships at 2137 m. `circuitReport()
.closureResidual` is the PRE-solve residual and is NOT a closure check.

**Novice is not a tune, it is a different model.** Our stability system clamps
its own target yaw by available grip (`gripCap = MU_Y*G*1.05/speed`), so when the
driver asks for more than the tyres can give, the assists agree with the tyres
and the car washes wide. Novice adds a commanded-yaw layer (modelled on
`/Users/ramonlinarespallares/Documents/Velocity-Horizon/app/handling.mjs`, which
is drivable because it does not simulate tyre saturation at all). `arcadeYaw` is
1 on Novice and 0 elsewhere; the other three levels are proven bit-identical by
no-op'ing the layer on the prototype and diffing full integrator state.

## Measurement traps — the expensive lesson of this session

**Three wrong conclusions were drawn from metrics that could not repeat.** The
pattern each time: a plausible number, a confident diagnosis, a fix that measured
as a no-op, and a revert. What actually found two of the three root causes was a
fresh agent READING THE CODE with no metric at all, and the third was the player
saying "it corrects the wrong way".

- **Verify the instrument before the hypothesis.** A metric that says "no change"
  may simply be unable to see the thing. Prove it can, on a known-positive case.
- **A readback can manufacture the artifact.** Drawing a 1600×900 canvas into a
  1000×562 bitmap with `imageSmoothingEnabled = false` is nearest-neighbour
  downsampling and invents banding. Capture 1:1; only ever upscale.
- **`probe73`'s lap score is deterministic but CHAOTIC** — bimodal, not
  monotonic; one barrier snag decides it; provably-unchanged Casual stalls on it.
  Use `verify74 --tests=SWEEP` (8 positions × 6 driver qualities) as the gate.
- **The capture harness reported `ok` on a parked car.** Its shot stations were
  authored for a 10 km circuit; on the 4.8 km one they wrapped and six of ten
  frames photographed a stationary car 8.7 m off the road. Fixed, but assume any
  pre-`c2017ef` art review of the Club was scored on junk frames.
- **Changing `camera.near` at runtime desynchronises the post chain.**
  `postprocessing` copies camera settings on assignment only, never per frame, so
  the effects' `cameraNear` goes stale and every decoded depth is wrong. A
  near-plane sweep looked like proof of depth precision and was measuring
  miscalibration. Do not "fix" anything by moving the near plane.
- **`window.__post` now exists** (main.ts). Before it, no probe could reach any
  Effect inside the composer, which is how "not shadows, not AO" was concluded
  three times while a full-strength contact-AO term painted bands on the road.
- **Never `git stash` while the user is playing.** The dev server hot-reloads the
  stashed build and it looks exactly like a regression.

## Two inverted-sign bugs, both caught by the player

USER_BUGS #1 (reversed controls) and the lane-keeping assist, which corrected
*away* from the centreline. Both were derived from the HANDEDNESS block rather
than measured. **Establish any lateral sign empirically** — park the car a known
distance off centre, print the sign, confirm the offset shrinks.

---

# Session log — 2026-07-29 (later): the top-10 improvement pass

Ten targeted improvements across gameplay, visuals and speed, each verified by
a fresh capture (`shots/imp-final`, 10/10 valid, 33 fps, 0 errors).

## Gameplay
- **Handbrake slides on every assist level** (`VehiclePhysics`). New per-preset
  `handbrakeRelease` + a latched `hbIntent` and a self-renewing `slideLicense`
  (granted by the handbrake, renewed while `driftIntent` stays high, expires
  with the slide). Stands down ESC, TC's allowed-slip, powerTrim and the
  Novice arcade layer; Novice's rear `gripBiasR` also fades under license.
  Measured on the drift harness: 0° in 9 attempts → sustained 19° slides,
  "drift LIVE" in 1–2 attempts. Without the handbrake all levels are
  bit-identical (license 0 → every term reduces to the shipped expression).
  The beauty-shot shutter still often lands after the slide decays at harness
  frame rates — a Sport-assist arm for that shot was tried and measured WORSE
  (spins outright); note in capture.mjs.
- **Two-way car contact** (`VehiclePhysics.applyCars` ↔ `Traffic.applyImpact`).
  Physics hands the rival the exact negation of the player's contact impulse;
  Traffic applies it through `kick`, so the shoved car recovers on its own
  racing line. Verified: unit (Δv = 3000/1330 = 2.2556 m/s exactly) and live
  (rear-ending a rival at +9 m/s closing raises its speed +0.72 m/s in 4
  frames). `tools/probeImpact.mjs`.

## Visuals
- **Rain no longer reads as snowdrifts** (`terrainMaterial`): puddles gated by
  an fbm patch mask — bowl+flat-slope had turned every graded bench into ONE
  kilometre-long mirror with the rain-ring stripes tiling over it. Rings now
  also fade beyond 25–70 m (they aliased into frost sparkle).
- **Guide posts** (`Props`): new `plastic` material (true dielectric — every
  metal entry keeps ORM metalness, and a white METAL post mirrors the
  unshadowed IBL into a bloom bar), and the stacked albedo bug fixed (material
  gain 1.55 × vertex tint 1.55 ≈ 1.4 reflectance). Residual golden-hour flare
  is direct low-sun on white props + wide bloom — a PostFX-wide shaping issue,
  not a prop bug.
- **Trees** (`Scatter`): leaf-mottle deepened (albedo ±0.38/−0.26, normal
  0.55→0.80) — mid-field canopies now carry clump structure instead of reading
  as clay mounds. LOD tiers still fade it far out.
- **Tarmac speckle** (`roadMaterial`): aggregate `lvl` 0.135→0.105 (positive
  clamp 1.7→1.3), blotch drive 0.28→0.22, aggTint mix 0.60→0.45, ORM roughness
  mix 0.55→0.45 — the noon "stamped speckle" read is reduced, not gone.
- **Rear wing** (`VehicleModel`): swan-necks 36×10 → 40×18 mm and the assembly
  dropped 0.560→0.548 — the side view no longer reads as a floating paddle
  (what critics took for a B-pillar mirror; the real mirrors were always at
  the A-pillar).
- **Night tail pool** (`VehicleModel`): PointLight range 1.5→2.6 m (the hard
  terminator WAS the range cutoff), intensity 0.62→0.5, colour off pure red.

## Speed — and the measurement honesty
- Far-cascade shadow maps taper 2048/2048/1536/1024 (`?csmbig=1` restores).
  Measured +0.7 ms with `tools/probeShadowAB.mjs` (alternating arms, one
  browser, pinned pixel ratio — sequential arms drift 10–13 ms on this
  machine, see r1fps's thermal column, so ONLY alternating probes are valid).
- Two negative results recorded in CascadedShadows so nobody re-chases them:
  a cheap far-cascade sampler saves nothing (receiver taps are not the cost),
  and probe4's "shadows OFF = 11.9 ms" row conflates a full material recompile
  with the shadow work itself.
- The HANDOFF item "~100k tris of guardrail soil collars" was stale — pass 07
  already instanced them (24-tri prototype, culled at 130 m).

---

# §11 — The venue layer (2026-07-29, commit `6ef9a90`)

What a permanent circuit is, and how it is kept from touching the road courses.

## The shape of it

`circuits.ts` publishes a `VenueProfile` per layout — `road` or `circuit`, plus
the envelope widths, the earthwork limits and the speed above which run-off is
sealed rather than gravel. Four consumers read it and nothing else knows:

- **Terrain** grades a per-station, per-SIDE bench with a 2 % drainage crossfall
  and its own corridor-mask width, and reads an authored surface overlay.
- **RoadNetwork** measures how much of the asked-for envelope the land will
  accept, writes it onto the corridor points, and paints the run-off surfaces.
- **Props** resolves the barrier line from that envelope and builds everything
  that stands on it; the road-course layer is suppressed and that pays for it.
- **Scatter** stops vegetating a sealed apron or a gravel trap.

## Three things here that are worth reusing

**1. Switch on PRESENCE, never on value.** `flattenCorridor` takes the
per-station path only when a point carries an `envelope` field. `RoadNetwork`
already wrote a per-point `halfWidth` on every layout, so keying off *that*
would have quietly moved both road courses onto new code. Because nothing writes
`envelope` unless the venue is a circuit, the road-course path is the code that
shipped — expression for expression, in the same order — and `probe97` can
demand a **bit-identical** heightfield rather than a similar-looking one. It
passes: `ashcombe-gp` and `ashcombe-club` match the pre-change baseline on the
2048² heightfield, the corridor mask and every road vertex.

**2. Charge the MARGINAL cost, not the absolute one.** The envelope stops where
holding the ground flat costs more earthwork than a builder would move. The
first version measured absolute deviation from the corridor datum — but the road
already stands in its own cut or fill (mean 19.9 m on Ashcombe GP), so the test
tripped on the very first probe and returned the bare roadway. Marchbank came
back with a 9.97 m median envelope: no venue at all, and it looked like the
terrain simply refusing. Measuring the extra depth *beyond what the road had
already committed to* gives 21.2 m.

**3. A metric authored for the old world will fail the new one correctly built.**
`probe97`'s flatness gate measured levelness against the centreline, which was
right while the bench was 8 m wide and dead level. The bench now carries a 2 %
crossfall by design — a 55 m dead-level apron does not drain — so a correctly
built 48 m run-off is legitimately 0.8 m low at its edge and the gate scored it
as a failure. It now removes the design crossfall and measures PLANARITY, which
is what a car crossing at 200 km/h actually cares about. **Before believing a
regression, check the instrument still measures the thing.**

## Two bugs probe97 caught that a screenshot never would

- **No gravel anywhere.** The sealed-vs-gravel test read the *approach
  straight's* speed, which is pinned at the top-speed cap on every straight, so
  every corner tested as fast and the entire lap sealed. The discriminator is
  the corner's own speed. Symptom in the data: `surfaces` listed `Asphalt` and
  no `Sand` on either circuit.
- **The braking zones were just the tightest corners.** Same flat value ranked
  them. `RoadNetwork` now forward-integrates an achievable speed round the lap
  under a bounded acceleration, so a short chute between two hairpins no longer
  reads as a 324 km/h approach.

## Measured

1920×1080, matched drawing buffers, 4 alternating rounds, governor pinned:

```
before  34.85 ms   391 draws   93 programs
after   36.55 ms   369 draws   84 programs
Δ       +1.70 ms   −22 draws   −9 programs
```

Draws, triangles and programs all go DOWN — the suppressed road-course layer is
larger than the venue that replaces it — and the +1.7 ms is fill, which is what
the file's own comment predicts of 13 km of alpha-tested double-sided debris
fence. Note the first run at 2 rounds reported +3.73 ms with the two slots
disagreeing in SIGN; four rounds was the minimum that produced a consistent one.

```
envelope   marchbank  med 21.2 m  p90 33.0  max 42.7   66 % of the lap ≥ 20 m
           thornbury  med 22.3 m  p90 39.7  max 53.2   83 % ≥ 20 m, 4 % ≥ 50 m
flatness   99.8–100 % planar to 0.55 m once the design crossfall is removed
surfaces   Sand (grip 0.48 / drag 3.40) and Asphalt both present, both gripped
```

## What did NOT ship

The run-off has no distinct **material**. It is graded, it is flat, it grips
correctly and nothing grows on it, but the terrain splat paints it as the graded
corridor — so a sealed apron reads as dirt rather than asphalt, and a gravel trap
reads as dirt rather than pea gravel. The overlay is CPU-side by design; the
visible run-off was always meant to be a fourth ribbon in `buildRibbons`
alongside road/verge/kerb, and that ribbon does not exist. It is the single
highest-value remaining item on the two circuits.

Also untouched: `VenueProfile.barrierHeight` / `fenceHeight` are published but
`Props` uses its own `V_*` constants; wire them if a layout ever wants to differ.
