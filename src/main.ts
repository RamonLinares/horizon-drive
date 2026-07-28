import * as THREE from 'three';
import { createEventBus, detectQuality, Loop, PerfGovernor } from './core/Engine';
import type { GameContext } from './core/types';
import { clamp } from './core/types';
import { initTextures } from './core/Textures';

import { Input } from './core/Input';
import { createRenderer, applyResolution } from './render/Renderer';
import { Environment } from './render/Environment';
import { PostFX } from './render/PostFX';
import { Terrain } from './world/Terrain';
import { RoadNetwork } from './world/RoadNetwork';
import { Scatter } from './world/Scatter';
import { Props } from './world/Props';
import { VehiclePhysics } from './vehicle/VehiclePhysics';
import { VehicleModel } from './vehicle/VehicleModel';
import { VehicleFX } from './vehicle/VehicleFX';
import { CameraRig } from './vehicle/CameraRig';
import { Race } from './gameplay/Race';
import { Traffic } from './gameplay/Traffic';
import { HUD } from './ui/HUD';
import { Audio } from './audio/Audio';

const bootEl = document.getElementById('boot')!;
const bootBar = document.getElementById('boot-bar')!;
const bootStatus = document.getElementById('boot-status')!;
const status = (msg: string, pct: number) => {
  bootStatus.textContent = msg;
  bootBar.style.width = `${Math.round(pct * 100)}%`;
  return new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r())));
};

async function main() {
  const host = document.getElementById('app')!;
  const uiHost = document.getElementById('ui')!;
  const quality = detectQuality();
  const events = createEventBus();

  await status('generating textures', 0.03);
  initTextures(quality.anisotropy, quality.tier);

  await status('creating renderer', 0.05);
  const renderer = createRenderer(host, quality);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(58, window.innerWidth / window.innerHeight, 0.18, 12000);
  camera.position.set(0, 4, 10);

  const ctx = {
    scene,
    renderer,
    camera,
    time: 0,
    dt: 1 / 60,
    frame: 0,
    quality,
    events,
    width: window.innerWidth,
    height: window.innerHeight,
    paused: false,
  } as GameContext;

  await status('sky & atmosphere', 0.14);
  const env = new Environment(ctx);
  ctx.env = env;
  scene.add(env.object);

  await status('sculpting terrain', 0.28);
  const terrain = new Terrain(ctx);
  ctx.terrain = terrain;
  scene.add(terrain.object);

  await status('laying tarmac', 0.42);
  const road = new RoadNetwork(ctx);
  ctx.road = road;
  scene.add(road.object);

  await status('planting world', 0.55);
  const scatter = new Scatter(ctx);
  scene.add(scatter.object);
  const props = new Props(ctx);
  scene.add(props.object);

  await status('assembling car', 0.68);
  const physics = new VehiclePhysics(ctx);
  ctx.physics = physics;
  const vehicleModel = new VehicleModel(ctx);
  ctx.vehicleModel = vehicleModel;
  scene.add(vehicleModel.object);
  const vehicleFX = new VehicleFX(ctx);
  scene.add(vehicleFX.object);

  const cameraRig = new CameraRig(ctx);
  ctx.cameraRig = cameraRig;
  ctx.camera = cameraRig.camera;

  await status('rivals', 0.78);
  const traffic = new Traffic(ctx);
  ctx.traffic = traffic;
  scene.add(traffic.object);
  const race = new Race(ctx);
  ctx.race = race;

  await status('input & audio', 0.86);
  const input = new Input(host);
  ctx.input = input;
  const audio = new Audio(ctx);
  ctx.audio = audio;

  const hud = new HUD(ctx);
  uiHost.appendChild(hud.element);

  await status('compiling shaders', 0.94);
  const post = new PostFX(ctx);

  // Put the car on the grid.
  race.restart();

  // Warm the shaders by rendering ONE REAL FRAME through the post chain, not via
  // renderer.compile().
  //
  // renderer.compile() shades as if drawing straight to the canvas, so the
  // renderer's output colour space is `srgb`. Every real frame is rendered into
  // the composer's linear HDR target, where it is `srgb-linear`. That token is
  // part of three's program cache key, so compiling here and rendering there
  // produced TWO programs for every material in the scene and threw the first
  // one away — measured: 103 materials holding 226 variants, 85 of them holding
  // exactly 2, and 71 of 154 resident programs never bound in a frame.
  // Diffing the two cache keys of a doubled material showed a single differing
  // token: "srgb" vs "srgb-linear".
  //
  // Rendering a frame through PostFX compiles everything in exactly the
  // configuration the game actually uses, so the boot compile is the one that
  // gets kept.
  //
  // But a rendered frame only compiles what is actually DRAWN, whereas the old
  // renderer.compile() walked the whole graph — so on its own this would trade
  // duplicate programs at boot for a compile hitch the first time some material
  // comes into view mid-lap. Disable frustum culling for the warm-up frames and
  // sweep the camera through a few poses, so everything is drawn at least once
  // while the boot overlay is still up.
  {
    const culled: THREE.Object3D[] = [];
    scene.traverse((o) => {
      if (o.frustumCulled) { o.frustumCulled = false; culled.push(o); }
    });
    const cam = ctx.camera;
    const savedPos = cam.position.clone();
    const savedQuat = cam.quaternion.clone();
    const savedFov = cam.fov;
    // A low chase pose, a high wide pose, and a reverse view: between them these
    // see the car, the cockpit interior, the road, the world and the sky.
    const poses: [THREE.Vector3, THREE.Vector3, number][] = [
      [new THREE.Vector3(0, 3, -10), new THREE.Vector3(0, 1, 0), 58],
      [new THREE.Vector3(0, 60, -80), new THREE.Vector3(0, 0, 0), 78],
      [new THREE.Vector3(0, 1.6, 6), new THREE.Vector3(0, 1, 0), 48],
    ];
    for (const [offset, look, fov] of poses) {
      cam.position.copy(physics.position).add(offset);
      cam.lookAt(physics.position.x + look.x, physics.position.y + look.y, physics.position.z + look.z);
      cam.fov = fov;
      cam.updateProjectionMatrix();
      post.render(0);
    }
    cam.position.copy(savedPos);
    cam.quaternion.copy(savedQuat);
    cam.fov = savedFov;
    cam.updateProjectionMatrix();
    for (const o of culled) o.frustumCulled = true;
  }
  post.render(0);
  await status('ready', 1);

  // ── resize ────────────────────────────────────────────────────────────
  const governor = new PerfGovernor();
  const resize = () => {
    ctx.width = window.innerWidth;
    ctx.height = window.innerHeight;
    ctx.camera.aspect = ctx.width / ctx.height;
    ctx.camera.updateProjectionMatrix();
    applyResolution(renderer, quality, governor.scale);
    const dp = renderer.getDrawingBufferSize(new THREE.Vector2());
    post.setSize(dp.x, dp.y);
  };
  window.addEventListener('resize', resize);
  window.addEventListener('orientationchange', resize);
  resize();

  // ── loop ──────────────────────────────────────────────────────────────
  //
  // RENDER INTERPOLATION. Physics runs on a fixed 120 Hz accumulator while the
  // frame runs on the wall clock, so the authoritative `physics.position` is a
  // STAIRCASE in wall time: at render time it lags the true trajectory by the
  // leftover accumulator `acc ∈ [0, 1/120)`, which sawtooths every frame.
  //
  // Everything that reads the car's transform inherits that sawtooth. It was
  // measured as the camera yo-yo the user reported: the alternation amplitude
  // tracked v/120 exactly — 0.06 m at 25 km/h, 0.33 m at 150, 0.50 m at 200 —
  // and a single 0.10 s hitch produced a 1.46 m jump against 1.73 m predicted.
  //
  // `Loop` has always computed the interpolation alpha for exactly this, and it
  // was never used. Here we keep the last two authoritative states and hand the
  // renderer an interpolated transform, restoring the authoritative one before
  // the next physics step so the simulation is never fed its own interpolation.
  const prevPos = new THREE.Vector3();
  const prevQuat = new THREE.Quaternion();
  const authPos = new THREE.Vector3();
  const authQuat = new THREE.Quaternion();
  let haveAuth = false;

  const fixed = (dt: number) => {
    if (ctx.paused) return;
    // The render phase leaves an interpolated transform behind; put the real one
    // back before stepping. A no-op on the 2nd..Nth substep of a batch.
    if (haveAuth) {
      physics.position.copy(authPos);
      physics.quaternion.copy(authQuat);
    }
    prevPos.copy(physics.position);
    prevQuat.copy(physics.quaternion);
    input.update(dt);
    physics.step(dt, input.state);
    authPos.copy(physics.position);
    authQuat.copy(physics.quaternion);
    haveAuth = true;
  };

  const frame = (dt: number, alpha: number) => {
    ctx.dt = dt;
    ctx.time += dt;
    ctx.frame++;
    // Present the car between its last two simulated states.
    if (haveAuth && !ctx.paused) {
      physics.position.lerpVectors(prevPos, authPos, alpha);
      physics.quaternion.slerpQuaternions(prevQuat, authQuat, alpha);
    }
    if (governor.update(dt)) resize();

    if (!ctx.paused) {
      env.update(dt, ctx.camera);
      terrain.update(dt, ctx.camera);
      road.update(dt, ctx.camera);
      scatter.update(dt, ctx);
      props.update(dt, ctx);
      vehicleModel.sync(physics.telemetry, dt);
      traffic.update(dt, ctx);
      race.update(dt, ctx);
      vehicleFX.update(dt, ctx);
      cameraRig.update(dt, ctx);
      audio.update(dt, ctx);
    }
    hud.update(dt, ctx);
    post.update(dt, ctx);
    post.render(dt);
  };

  const loop = new Loop(fixed, frame);
  loop.start();

  // Audio needs a gesture.
  const unlock = () => {
    audio.resume();
    window.removeEventListener('pointerdown', unlock);
    window.removeEventListener('keydown', unlock);
  };
  window.addEventListener('pointerdown', unlock);
  window.addEventListener('keydown', unlock);

  document.addEventListener('visibilitychange', () => {
    ctx.paused = document.hidden;
  });

  requestAnimationFrame(() => bootEl.classList.add('done'));
  (window as any).__game = ctx;
  // The post chain is deliberately not part of GameContext, but nothing in
  // tools/ could reach it, so every ablation on record could only toggle
  // `q.ssao`, `shadowMap.enabled` or `node.visible` — none of which touch an
  // Effect inside the composer. That is how "not shadows, not AO" was concluded
  // while a full-strength ContactOcclusionEffect was painting bands on the road
  // (USER_BUGS.md #13). Publishing the handle costs nothing and makes the whole
  // chain ablatable from a probe.
  (window as any).__post = post;
}

main().catch((err) => {
  console.error(err);
  bootStatus.textContent = 'failed to start — see console';
  bootStatus.style.color = '#ff6b6b';
});
