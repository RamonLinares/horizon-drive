# Horizon Drive — engineering brief

An open-world arcade-sim driving game in Three.js, targeting the visual and
tactile quality bar of a modern AAA racer (Forza Horizon-class art direction)
inside a browser. Read this fully before writing code.

## Hard rules

1. **You own only the files listed in your task. Never edit another file.**
   If you need something from another subsystem, use the interfaces in
   `src/core/types.ts`. That file is the frozen contract — do not modify it.
   `src/main.ts` is owned by the integrator — do not modify it.
2. **No binary assets, no network fetches, no CDN URLs.** Everything is
   generated procedurally at boot. Use `src/core/Textures.ts` (`textures`
   singleton) for maps; do not roll your own texture generator.
3. **TypeScript strict mode.** Your work is done only when
   `npx tsc --noEmit` passes clean. Run it before you finish.
4. **Allocation-free hot paths.** `update()` / `step()` / `sync()` run 60–120×
   per second. Pre-allocate every Vector3/Quaternion/Matrix4 as a module-level
   or instance scratch value. A `new THREE.Vector3()` inside an update loop is a
   defect.
5. **Performance budget: 60 fps at 1920×1080 on an Apple M-series GPU.**
   Whole-frame budget is ~1600 draw calls and ~4M triangles. Use
   `InstancedMesh` / `BatchedMesh` for anything repeated. Respect
   `ctx.quality` (see `QualitySettings`) — every expensive feature must scale
   down on lower tiers.
6. **Dispose properly** in `dispose()`.
7. Do not add npm dependencies. Available: `three@0.185`, `postprocessing@6.39`,
   `n8ao@2`. Nothing else.

## Layout

```
src/core/types.ts        frozen contract: all interfaces, enums, math helpers
src/core/Engine.ts       fixed-step loop, event bus, quality detection, perf governor
src/core/Textures.ts     procedural texture library (shared)
src/core/Input.ts        keyboard / gamepad / touch
src/render/Renderer.ts   WebGLRenderer setup, tone mapping, colour management
src/render/Environment.ts sky, sun, time of day, weather, IBL, cascaded shadows
src/render/PostFX.ts     the post-processing chain
src/world/Terrain.ts     heightfield, LOD, splat material
src/world/RoadNetwork.ts road spline, tarmac mesh, markings, kerbs
src/world/Scatter.ts     instanced vegetation, grass, rocks, wind
src/world/Props.ts       buildings, guardrails, signs, poles, bridges
src/vehicle/VehiclePhysics.ts  tyre model, suspension, drivetrain, aero
src/vehicle/VehicleModel.ts    procedural car mesh, paint, glass, interior
src/vehicle/VehicleFX.ts       smoke, skid marks, dust, sparks, lights
src/vehicle/CameraRig.ts       chase/cockpit/cinematic cameras
src/gameplay/Race.ts     checkpoints, laps, timing, standings
src/gameplay/Traffic.ts  AI rivals
src/ui/HUD.ts            speedo, tacho, timing, minimap, notifications
src/audio/Audio.ts       fully synthesised engine + tyre + wind audio
```

`GameContext` (`ctx`) is handed to every subsystem and holds `scene`,
`renderer`, `camera`, `time`, `dt`, `quality`, `events`, and references to every
other subsystem. Read from it freely; only mutate what you own.

## Frame order (set by main.ts, don't fight it)

Fixed step at 120 Hz: `input.update` → `physics.step`.
Per rendered frame: `env` → `terrain` → `road` → `scatter` → `props` →
`vehicleModel.sync` → `traffic` → `race` → `vehicleFX` → `cameraRig` →
`audio` → `hud` → `postFX.render`.

## Coordinate conventions

- Y is up. Metres and seconds throughout. Radians for angles.
- The car's local forward is **+Z**, right is **+X**, up is **+Y**.
- Heading 0 faces +Z. `Math.atan2(tangent.x, tangent.z)` gives the heading that
  aligns the car with a road tangent.
- Speeds are m/s in code; convert only at the HUD boundary (× 3.6 for km/h).

## Visual verification

The integrator runs `node tools/capture.mjs --out shots/<pass>` which boots the
game in GPU-backed headless Chromium and writes ten scripted beauty shots
(golden hour chase, cockpit, noon, night, rain, drift, dawn vista, car detail,
roadside detail, HUD). **Do not run the capture harness yourself** — many agents
share one dev server and would collide. Verify with `npx tsc --noEmit`.

The camera rig must support `ctx.cameraRig.orbitParams = { distance, height,
azimuth, pitch }` in `CameraMode.Orbit` (mode 5), because the harness uses it to
frame static detail shots.

## What "AAA" means for this project

Not "more effects". It means: correct physically-based shading with a real
BRDF response; believable light transport (bounce, occlusion, aerial
perspective); silhouettes and proportions that read as designed rather than
generated; surfaces that tell a story of wear at every distance; and motion that
communicates mass. A single perfectly lit, well-composed frame beats a pile of
bloom.
