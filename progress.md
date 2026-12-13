# Historical change record — mobile circuit-selector scrolling

> **Historical snapshot: 2026-07-30, commit `be3cdfe`.** The catalogue contained
> four cards when this fix and its verification were recorded. Monte Carlo was
> added afterward, so references to four cards and the contemporary probe results
> are intentionally historical, not current full-catalogue coverage.

Original report: on mobile, Play could not be tapped and the screen would not
scroll.

- Root cause: the four-card selector exceeded the portrait viewport, but
  `.ms-col` grew with its contents, so `.ms-scroll` never became a real scroll
  container.
- Fix: constrain `.ms-col` to its grid row and allow `.ms-list` to shrink/grow so
  the card list scrolls while Start remains pinned in view.
- Contemporary verification: the production build passed. In a 390×844
  touch-enabled Chromium context, the list scrolled through its available range,
  Start remained visible, and tapping Start entered the boot flow.
- Contemporary visual evidence: a local screenshot named
  `output/web-game-mobile-fix/touch-scrolled.png` was reviewed during the task.
  That local artifact was not committed and is not a repository reference.
- The project did not expose `render_game_to_text`; `window.__menu` and
  `window.__game` were the automation handles.

Current coverage note: `tools/probe72.mjs` still contains hard-coded four-card
assertions and is not a valid current catalogue gate without updating those checks
to derive their expectations from `CIRCUITS`.

## 2026-12-13 — M4 loading and driving performance

- Compared the production build of `d8c1ea7` with the local changes on top of it.
  The menu now starts terrain and surface workers. Production caches the most
  recent pre-road landscape in IndexedDB, keyed by build, detail and venue.
  Worker failures use the original synchronous path. The road and physics
  still use the same heightfield.
- Shader warm-up compiles against the linear HDR target and draws one culled
  grid frame. Opaque cars and tarmac now occlude the ground before its expensive
  fragment shader runs. Distant tiles use the fully faded layer means.
- Ultra uses three 2048² cascades out to 320 m. Terrain uses procedural shadow
  rotation to free a texture unit for floodlights. Initial rendering is capped
  at 2.1 MP. The governor can recover resolution on a 60 Hz display.
- High and Ultra use a single temporal AA resolve with player-car motion
  compensation. Adjusted sharpening, shutter normalization, daylight haze and
  dry soil reflections. Low and Medium retain SMAA.

### Repeatable test

Run `CHROME_CHANNEL=chrome node tools/benchmark.mjs <old-url> <new-url> <new-url> <old-url>`
against production previews on separate origins. Use `RETINA=1` for the
adaptive test. JSON measurements and grid/drive captures go under `shots/`.

Apple M4, ANGLE Metal, headless Chrome 158, Ultra, Ashcombe Grand Prix.
Each run spends 2.5 s on the menu. Start time covers the click until the boot
overlay begins fading. After warm-up, sample the stopped car for 3.5 s and
then accelerate for 3.5 s with W. FPS counts actual game frames per elapsed
second. The p95 column reports animation frame intervals during acceleration.
The 1080p runs pin the buffer at 1920×1080 with a 5.5 s warm-up. Retina runs
use a 1512×900 CSS window at DPR 2, the live governor and a 13 s warm-up.
Both builds settled at 1512×900 while driving on Retina.

| Test | Build | Start (s) | Stopped FPS | Driving FPS | p95 (ms) |
| --- | --- | ---: | ---: | ---: | ---: |
| 1080p | Original | 9.46 | 12.4 | 11.5 | 104.2 |
| 1080p | Updated | 4.53 | 18.7 | 20.3 | 67.3 |
| 1080p | Updated | 4.23 | 20.7 | 21.3 | 61.9 |
| 1080p | Original | 9.02 | 11.3 | 13.4 | 89.2 |
| Retina | Updated | 6.33 | 18.9 | 21.5 | 72.0 |
| Retina | Original | 10.09 | 14.1 | 19.5 | 68.6 |
| Retina | Updated | 4.22 | 25.4 | 29.4 | 44.2 |

The 1080p average after clicking Start fell from 9.24 to 4.38 seconds and
driving rose from 12.5 to 20.8 FPS. These short tests varied with machine
load. They do not measure a cold download, an entire lap or sustained 60 FPS.
Starting directly on a circuit skips the menu head start, and compiling
shaders for a new venue can still take several seconds. The original build
reported a missing favicon and a texture-unit warning. The updated runs had
no console errors. The pre-existing prop setback warnings remain.

### Verification

- Typecheck, production build, diff whitespace and benchmark syntax passed.
- Started every circuit. Exercised rapid venue changes, camera switching,
  resizing, pause, restart, rain and a simulated Medium portrait viewport.
  Confirmed the night and harbour shaders fit the M4 texture-unit budget.
- Verified warm and fresh landscape transfers, a single 22 MiB stored base,
  and matching terrain and ground texture hashes with workers blocked on
  Ashcombe GP and Monte Carlo. The development server also loaded Ashcombe Club.
- Simulated 20, 50 and 60 Hz at five window sizes to check the resolution
  floor, steady state and recovery. Inspected local screenshots in
  `shots/m4/paired-final` and `shots/m4/retina-final`. Some aliasing remains
  on thin edges at reduced resolution.

## 2026-12-13 — GT car redesign

- Reworked the player car and menu preview with a red 08 livery, wider
  shoulders, shaped bumpers, LED lights, machined rims, a diffuser and a
  raised active wing with fixed deck mounts. The seven rivals share three
  variations with different rooflines, lamps, graphics and spoilers.
- Kept the physics, wheel positions and external assets unchanged. Clipping
  the body against each wheel opening removed stepped edges on rival cars
  and reduced player geometry. No new textures or dependencies.
- Compared production builds from `8eebf98` and the local redesign in
  headless Chrome on Apple M4 with ANGLE Metal. Ashcombe GP, Ultra, fixed
  starting grid, 1280×770 CSS pixels, DPR 1, resolution changes frozen after
  startup. Draw calls went from 268 to 265 and submitted triangles from
  873,809 to 867,405. Both used 127 textures and 98 programs. These counts
  describe the same camera view and do not measure frame rate.
- Checked all four quality tiers for finite geometry, valid indices and
  materials on the player, menu and seven rival builds. Tested the menu,
  acceleration and braking at Ashcombe GP and Thornbury Night, switched
  cameras, paused and restarted. Also checked a 412×820 portrait simulation.
  No browser errors. Existing track placement warnings and a night shadow
  warning remain. Thin edges can shimmer at lower adaptive resolutions.
- Local comparison captures and checks are under `shots/coach/before` and
  `shots/coach/gt`. Typecheck, production build and diff whitespace passed.
