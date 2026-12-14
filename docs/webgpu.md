# Rendering Horizon Drive

Run `npm run build` and `npm run preview`, then open the [circuit picker](http://127.0.0.1:4173/).
Use a secure origin or localhost for WebGPU. The page chooses WebGPU on the
high and ultra presets when a hardware adapter and a working device are
available. Other presets keep WebGL. Both paths use the same circuit menu,
terrain data, race, physics, traffic, cameras and controls.

- [Request WebGPU](http://127.0.0.1:4173/?renderer=webgpu) to try it on any tier.
- [Force WebGL](http://127.0.0.1:4173/?renderer=webgl) for comparison.
- Use `?circuit=monte-carlo&renderer=webgpu` to skip straight to a circuit.

In the browser console, `window.__post.backend ?? 'webgl'` identifies the
active renderer. A missing adapter, failed pipeline compilation or an
eight-second initialization timeout selects WebGL. A device interruption
during play stops the race clock, rebuilds graphics in WebGL and resumes
the existing race. If the device fails before the first frame or the rebuild
itself fails, the game reopens the selected circuit on WebGL. In that case
the race starts over. Reload without the override to try WebGPU again.

## M4 results, 14 December 2026

The local WebGPU build based on `427a4495a60c` averaged **59.97 FPS** over
21 laps across the five circuits. The [measurement report](evidence/webgpu-m4.json)
identifies the production bundles and includes the per-circuit results.

The test ran on an Apple M4 with 24 GiB of memory running macOS 27.0.1 and
headless Chrome 158.0.8127.108 with Metal. `tools/racebench.mjs` drove
from the grid to the finish with rivals active. It used the chase camera,
Ultra quality, a 1920 × 1080 viewport at DPR 1 and a fixed 1920 × 1080
drawing buffer and shading resolution. The adaptive governor was disabled.
Timing started six seconds after the lights went out.

| Circuit | Laps | FPS | GPU p95 | GPU samples over 16.67 ms | Frame gaps over 50 ms |
|---|---:|---:|---:|---:|---:|
| Ashcombe GP | 3 | 60.00 | 11.9 ms | 0 / 7,418 | 0 |
| Ashcombe Club | 5 | 59.86 | 12.1 ms | 18 / 7,659 | 6 |
| Thornbury Night | 5 | 60.00 | 11.9 ms | 0 / 8,462 | 0 |
| Marchbank Autodrome | 4 | 60.00 | 11.6 ms | 0 / 7,595 | 0 |
| Monte Carlo | 4 | 60.00 | 11.9 ms | 0 / 6,345 | 0 |

Across 187,402 frames in 3,124.78 measured seconds, 75 browser animation
timestamps were more than 20 ms apart. All 18 late GPU samples fell on
lap four of Ashcombe Club. The slowest five seconds there averaged 50.44 FPS.
The GPU was sampled every fifth frame. The final column measures elapsed
wall time between successive frame submissions. These figures describe
this test session and do not guarantee a 16.67 ms ceiling.

Under the same settings, the unmodified WebGL release at `427a4495a60c`
averaged **33.54 FPS** in a complete three-lap Ashcombe GP race. It had
201 frame gaps over 50 ms. The local build averaged **60.00 FPS** with
zero such gaps on that circuit. Both used the same steering controller.
Traffic and the exact driving line varied between runs.

The five WebGPU races used 392 prefetched road and scenery buffers. No
visible sector required an on-demand upload after startup. This measurement
excludes pinned geometry and textures. Teleports and abrupt direction
changes can still bring uncached geometry into view.

### Retina

The same build averaged **55.48 FPS** in a separate set of 78-second
drives on each circuit. The M4, browser, Ultra preset, steering controller
and six-second warm-up were unchanged. This test used a 1512 × 900 viewport
at DPR 2, a 2268 × 1350 output and adaptive shading. Per-circuit averages
ranged from 53.02 FPS on Thornbury Night to 58.64 FPS on Ashcombe GP.
The renderer reached its 65% minimum shading scale on all five circuits.
System load varied during these runs. The 60 FPS target remains open at
this higher output resolution.

### Image quality and recovery

At 75% resolution along each axis, `tools/temporalcheck.mjs` measured the
mean absolute brightness error against a full-resolution reference. Reusing
history reduced the error from 3.32 to 1.48 in chase view and from 2.68 to
1.21 in orbit view. During the camera sweep the corresponding figures were
3.32 to 2.71 and 2.68 to 2.36. The test measures a central crop at the
grid. It does not cover every surface or motion pattern.

All eleven `tools/rendercheck.mjs` cases passed. Destroying the device
during a Monte Carlo race preserved the scene, lap and motion. The race
clock advanced 0.12 s between the last sample on WebGPU and the check
eight frames later on WebGL. A separate macOS WKWebView smoke test reached
71 km/h and switched to the cockpit on WebGPU in a 640 × 360 window.
The timing table above uses Chrome only.

## Frame flow

1. While the picker is open, a dynamic import requests the device and compiles
   pipelines. A worker prepares the base heights, biome and selected circuit
   design. On larger machines, workers also generate procedural surfaces,
   vehicle effect masks, vegetation atlases and galvanized rail textures.
   If a worker is blocked or times out, the same builders run on the main
   thread. The design is reused only when it matches the selected circuit.
   Once road grading is complete, the renderer can prepare ground shading
   concurrently with the cars and roadside objects. The first submission
   validates the scene behind the loading screen.
2. The CPU advances the original 120 Hz simulation. `Frame.ts` copies the
   interpolated camera, weather, lamp field and vehicle motion into a shared
   uniform buffer. The WebGPU path uses reversed depth for the main camera.
3. `Scenery.ts` shares a transform buffer across detail levels of the same
   species. A compute shader compacts visible instance indices for the camera,
   each sun cascade and the local reflection probe. Indexed indirect draws
   consume these lists on the GPU. The CPU continues to seed near grass using
   the road clearance and surface rules. Individual plants change detail at
   slightly different ranges. The incoming and outgoing meshes share a
   complementary dither pattern during the transition. Roadside objects
   retain the draw and shadow ranges defined in `Props.ts`. Wires fade by
   view distance, compact objects shrink about their origin and merged
   boundaries dissolve. Material variants share their source textures and
   the live night lighting controls. Each has a separate uniform offset.
4. The sun maps follow the camera. A local probe captures track geometry and
   other cars, refreshing a face per frame during ordinary driving and all six
   after a cut. The cockpit adds a seventh view pointing behind the car.
   The centre mirror shows this view and the side mirrors crop its edges.
   The rear capture uses simplified lighting and an approximately 150 m
   range. It omits the player car, near grass and transparent surfaces.
   The material shaders combine these images with direct light, weather
   and venue lamps. The moving cloud layer, its shadow and its reflection
   in the paint share wind displacement from the environment. On dark roads
   the headlight beam controls the brightness of retroreflective studs.
5. The main pass writes scene radiance, motion, depth and surface normals.
   Screen-space occlusion and wet reflections are evaluated at half size.
   The temporal pass reprojects the previous output using the last view and
   object transforms, including motion of wind-driven foliage. A camera
   cut, teleport, long frame gap or large lighting change invalidates history.
   Bloom, shutter blur and tone mapping finish the image. The HUD stays at
   CSS resolution throughout.

### Geometry residency

The terrain and circuit generators still own the CPU data. The streaming
cache uploads visible road and prop geometry first. Future uploads follow
the actual car velocity, the spline ahead and the likely field of view
on both sides of a turn. A mapped vertex buffer can be populated over
several frames. If the player turns around or resets onto a new sector,
that geometry is finished before it is drawn. This keeps holes out of the
scene at the cost of a possible spike on a large camera cut.

The moving window has a soft budget of 96 MiB on ultra, 72 MiB on high
and 48 MiB on lower tiers. Car meshes, shared terrain grids and species
templates are tracked separately. Reclamation excludes visible sectors,
recently used sectors and the area immediately around the car. Reported
geometry memory includes both the pinned and moving sets. Textures and
render targets are separate allocations.

## Resolution and timing

The presentation image stays fixed during a race unless the window changes
size. The WebGPU ultra preset caps it at 3.2 million pixels and other presets
at 2.1 million, with at most 1.5 device pixels per CSS pixel. A 1512 × 900
viewport at DPR 2 on ultra presents 2268 × 1350. The shading viewport starts
at up to 2.1 million pixels. Temporal reconstruction writes to the full-size
history even if the shading viewport changes.

`window.__post.metrics()` reports the internal dimensions, scale, render
submission time, sampled GPU durations, visibility and geometry residency.
`window.__post.setAdaptive(false)` requests full shading resolution.
`window.__post.setAdaptive(true)` restores the governor. These calls are
specific to the WebGPU renderer.

A device with timestamp queries measures one in five frames asynchronously.
The sampled span runs from the first GPU pass to the last. Pass times on
Apple hardware can overlap. Adding them would overstate the total. The
budget is 1000 / 60 ms. The governor leaves headroom for simulation and
compositing. Without timestamps it uses the observed frame cadence.
A browser callback interval also includes scheduling and can exceed 16.7 ms
even when GPU work finishes sooner. `gpuMs` is a smoothed value for the
controller. Use `gpuSamples` for the mean, percentiles, maximum and count over
budget. Percentiles use 0.1 ms bins with a final bin at 1000 ms. Invalid
timestamp pairs and cancelled readbacks increment `invalidGpuSamples`.
`window.__post.resetMeasurements()` starts a fresh sampling window.

## Reproduction

Run these commands from the repository root with the production preview
running. The timing scripts use Playwright and a fresh Chrome profile.
Set `CHROME_CHANNEL=chrome` for installed Chrome on macOS, or leave it
unset to use the Playwright browser. A software adapter is unsuitable for
a hardware comparison.

```sh
npm run typecheck
npm run build
node --test tools/budget.test.mjs
export CHROME_CHANNEL=chrome
node tools/rendercheck.mjs http://127.0.0.1:4173/
node tools/worldcheck.mjs http://127.0.0.1:4173/
node tools/temporalcheck.mjs http://127.0.0.1:4173/
node tools/benchmark.mjs 'http://127.0.0.1:4173/?renderer=webgl' 'http://127.0.0.1:4173/?renderer=webgpu'
OUT=shots/full node tools/racebench.mjs 'http://127.0.0.1:4173/?renderer=webgpu' --all
OUT=shots/cabin CAMERA=2 SECONDS=50 node tools/racebench.mjs 'http://127.0.0.1:4173/?circuit=ashcombe-club&renderer=webgpu'
OUT=shots/laptop RETINA=1 SECONDS=78 node tools/racebench.mjs 'http://127.0.0.1:4173/?renderer=webgpu' --all
OUT=shots/storm WET=1 CAMERA=2 SECONDS=50 node tools/racebench.mjs 'http://127.0.0.1:4173/?circuit=monte-carlo&renderer=webgpu'
node tools/capture.mjs --url 'http://127.0.0.1:4173/?renderer=webgpu' --circuit ashcombe-gp --out shots/gp-art
```

- The budget tests use Node's built-in TypeScript support (22.18 or later).
- `rendercheck.mjs` checks the menu, keyboard driving, camera changes, pause,
  resizing, weather, restart, timestamp-free hardware, live device loss,
  forced WebGL, a simulated mobile browser, pipeline rejection and unavailable,
  software or delayed adapters. It also checks that every draw and shadow
  uses a valid material table entry. Append case names to run a subset.
- `worldcheck.mjs` compares the generated road, graded terrain and masks
  against direct WebGL loads on every circuit. It also checks menu changes
  and runs with workers blocked. To compare with the previous release, pass
  a preview URL for that checkout as the second argument.
- `temporalcheck.mjs` freezes the camera and world at the grid. It compares
  32 presented images in each of two views at full scale, at 75% per axis
  with history, and at 75% with the history reset on each frame. It reads
  a 640 × 320 region of a 1280 × 720 output, ignoring the HUD. The test
  checks temporal variation and mean absolute brightness error relative
  to the average full-scale image. It then repeats a 17-frame lateral
  camera sweep in alternating directions. Each sweep ends at the original
  camera pose, at a different jitter offset. The final images test moving
  silhouettes against that same reference. The car stays still during
  this test. Use live captures for tyre smoke, skids and vehicle motion.
- `benchmark.mjs` times the menu-to-grid handover and compares the underlying
  terrain hashes. Use separate preview origins for cold comparisons. Repeat
  each origin in the same invocation to measure cached starts.
- `racebench.mjs` accepts multiple URLs in order. Use `--all` after one URL
  to load every circuit from the menu registry. With no duration limit it
  drives to the finish using a steering and braking controller on the physics
  tick. It never advances game time manually. It records the opening 50
  seconds separately for comparisons with shorter runs. The default pins
  1920 × 1080. `WET=1` starts heavy rain at the circuit's normal time of day.
  `RETINA=1` uses 1512 × 900 at DPR 2 and enables adaptation. `LAPS=1` stops
  after the first lap. The default warm-up is six seconds after the lights.
  The output files distinguish browser animation timestamps, intervals
  measured after frame submission and the sampled GPU spans. The driver
  has a target speed of 205 km/h and brakes ahead of curves. Traffic and
  grade can move the actual speed above or below that target. The test
  fails if the car stalls or the renderer unexpectedly changes. It also
  records aggregate host load and CPU use once a second.
  Draw calls include shadow, reflection and post passes in the WebGPU
  renderer. Indirect triangle counts use the most recent asynchronous
  sample. The WebGL counter has different scope.
- `capture.mjs` pins resolution and verifies speed, road position and the
  requested renderer. It also checks the drift angle on both sides of the
  screenshot. Its FPS fields describe short capture intervals. Use the
  full race benchmark for sustained performance.
