import * as THREE from 'three';
import { createEventBus, detectQuality, Loop, PerfGovernor } from './core/Engine';
import type { GameContext, IPostFX, QualitySettings } from './core/types';
import { clamp } from './core/types';
import { prepareWorld } from './core/prepare';
import { initTextures } from './core/Textures';

import { Input } from './core/Input';
import { createRenderer, applyResolution, minimumRenderScale } from './render/Renderer';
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
import { showMainScreen, hadUserGesture } from './ui/MainScreen';
import { Audio } from './audio/Audio';

const bootEl = document.getElementById('boot')!;
const bootBar = document.getElementById('boot-bar')!;
const bootStatus = document.getElementById('boot-status')!;
/**
 * Hand the viewport back to the boot overlay.
 *
 * MODULE SCOPE, not a closure inside `main()`, because the failure handler at
 * the bottom of this file has to be able to call it: every boot failure before
 * the circuit screen resolved used to paint its message into an overlay that
 * was still hidden, and the player got a black page with a console entry they
 * would never see. The overlay now starts visible (see index.html), so this is
 * belt-and-braces — but the two must not be able to drift apart again.
 */
const revealBoot = (): void => {
  bootEl.classList.add('up');
  bootEl.removeAttribute('aria-hidden');
};
const status = (msg: string, pct: number) => {
  bootStatus.textContent = msg;
  bootBar.style.width = `${Math.round(pct * 100)}%`;
  // Yield through paint without spending a second whole refresh waiting
  // for every step. Heavy builders start in the following task.
  return new Promise<void>(resolve => requestAnimationFrame(() => window.setTimeout(resolve, 0)));
};

/** Unsupported browsers never import the native module (including WebGPU
 * globals in shader layouts). A stalled adapter or pipeline request mustn't
 * hold the circuit picker hostage. Clean up if it resolves after timeout. */
async function prepareGPU(quality: QualitySettings) {
  const preference = new URLSearchParams(location.search).get('renderer');
  const automatic = quality.tier === 'high' || quality.tier === 'ultra';
  if (!navigator.gpu || preference === 'webgl' || (!automatic && preference !== 'webgpu')) return null;
  let expired = false, timer = 0;
  const timeout = new Promise<null>(resolve => {
    timer = window.setTimeout(() => {
      expired = true;
      console.warn('WebGPU initialization timed out. Using WebGL.');
      resolve(null);
    }, 8000);
  });
  const ready = import('./render/gpu/Native').then(m => m.prepareNative(quality)).then(native => {
    if (expired) { native?.display.dispose(); return null; }
    return native;
  }).catch(error => {
    console.warn('WebGPU initialization failed. Using WebGL.', error);
    return null;
  });
  try { return await Promise.race([ready,timeout]); }
  finally { window.clearTimeout(timer); }
}

async function main() {
  // ── circuit select ────────────────────────────────────────────────────
  //
  // Prepare shared assets and the selected terrain and road in the
  // background. The menu still owns persistence and the final choice.
  const quality = detectQuality();
  const preparation = prepareWorld(quality);
  const nativeReady = prepareGPU(quality);
  const circuit = await showMainScreen({ onExit: revealBoot, onSelect: preparation.select });
  preparation.select(circuit); // also covers direct links that skip the menu
  revealBoot();
  initTextures(quality.anisotropy, quality.tier);

  const host = document.getElementById('app')!;
  const uiHost = document.getElementById('ui')!;
  const events = createEventBus();

  await status('creating renderer', 0.05);
  let native = await nativeReady;
  let renderer = native?.display ?? createRenderer(host, quality);
  let recovering = false;
  let replaceDisplay: (() => Promise<void>) | undefined;
  const reopen = (error: unknown) => {
    console.error('WebGL recovery requires reopening this circuit.', error);
    const target = new URL(location.href);
    target.searchParams.delete('menu');
    target.searchParams.set('renderer', 'webgl');
    target.searchParams.set('circuit', circuit);
    location.replace(target.href);
  };
  const recover = (error: unknown) => {
    if (recovering || !native) return;
    recovering = true;
    if (!replaceDisplay) { reopen(error); return; }
    console.warn('WebGPU interrupted. Switching to WebGL.', error);
    void replaceDisplay().catch(reopen);
  };
  if (native) {
    const display = native.display;
    host.appendChild(display.domElement);
    const device = display.device;
    device.lost.then(info => { if (!display.disposed) recover(info.message || info.reason); });
    device.addEventListener('uncapturederror', event => recover(event.error.message));
  }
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
  const prepared = await preparation.finish();
  const terrain = new Terrain(ctx, prepared.fields, true);
  ctx.terrain = terrain;
  scene.add(terrain.object);

  await status('laying tarmac', 0.42);
  const road = new RoadNetwork(ctx, prepared.design);
  ctx.road = road;
  scene.add(road.object);
  const shaded = terrain.finishGrading(preparation.shade);

  await status('planting world', 0.55);
  // Individual GPU culling can afford a denser planting using the same
  // seeded species, habitat masks, venue exclusions and clearance tests.
  if (native && (quality.tier === 'ultra' || quality.tier === 'high')) {
    quality.treeDensity = Math.min(1.6, quality.treeDensity * 1.24);
  }
  const scatter = new Scatter(ctx);
  scene.add(scatter.object);
  const props = new Props(ctx, prepared.zinc);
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
  const input = new Input(host, physics);
  ctx.input = input;
  const audio = new Audio(ctx);
  ctx.audio = audio;
  // If the player operated the circuit screen, a user gesture has already
  // happened in this page session, so audio can start now rather than waiting
  // for a first click inside the world. The `unlock` listeners below stay as
  // the fallback for the skip path, where no gesture has occurred.
  if (hadUserGesture()) void audio.resume();

  const hud = new HUD(ctx);
  uiHost.appendChild(hud.element);

  await status('compiling shaders', 0.94);
  await shaded;
  // Put the car on the grid.
  race.restart();

  // Create the actual grid tiles before compiling. They are pooled lazily
  // on the first terrain update and otherwise miss the entire warm-up.
  cameraRig.update(0, ctx);
  terrain.update(0, ctx.camera);
  if (native) {
    // Props has now registered the venue's floodlights. Bake their field
    // before native bindings are created, including for direct links.
    env.update(0, ctx.camera);
    native.display.device.pushErrorScope('validation');
  }
  let post: IPostFX & { warmUp(): Promise<void> };
  try {
    post = native ? native.create(ctx, {
      terrain, scatter, env, props: props.object, effects: vehicleFX.object,
    }) : new PostFX(ctx);
    await post.warmUp();
    if (native) {
      const error = await native.display.device.popErrorScope();
      if (error) throw Error(error.message);
    }
  } catch (error) {
    if (!native) throw error;
    recover(error);
    return;
  }
  await status('ready', 1);

  // ── resize ────────────────────────────────────────────────────────────
  const governor = new PerfGovernor();
  const dp = new THREE.Vector2();
  const resize = () => {
    if (recovering) return;
    ctx.width = Math.max(1,window.innerWidth);
    ctx.height = Math.max(1,window.innerHeight);
    ctx.camera.aspect = ctx.width / ctx.height;
    ctx.camera.updateProjectionMatrix();
    if (native) native.display.fit();
    else {
      governor.minScale = minimumRenderScale(quality);
      governor.scale = Math.max(governor.minScale, governor.scale);
      applyResolution(renderer, quality, governor.scale);
    }
    renderer.getDrawingBufferSize(dp);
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

  const fixed = (dt: number, endMs: number) => {
    if (ctx.paused) return;
    // The render phase leaves an interpolated transform behind; put the real one
    // back before stepping. A no-op on the 2nd..Nth substep of a batch.
    if (haveAuth) {
      physics.position.copy(authPos);
      physics.quaternion.copy(authQuat);
    }
    prevPos.copy(physics.position);
    prevQuat.copy(physics.quaternion);
    input.update(dt, endMs);
    physics.step(dt, input.state);
    authPos.copy(physics.position);
    authQuat.copy(physics.quaternion);
    haveAuth = true;
  };

  const frame = (dt: number, alpha: number) => {
    if (recovering) return;
    ctx.dt = dt;
    ctx.time += dt;
    ctx.frame++;
    // Present the car between its last two simulated states.
    if (haveAuth && !ctx.paused) {
      physics.position.lerpVectors(prevPos, authPos, alpha);
      physics.quaternion.slerpQuaternions(prevQuat, authQuat, alpha);
    }
    if (!native && !ctx.paused && governor.update(dt)) resize();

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
    try { post.render(dt); }
    catch (error) {
      if (!native) throw error;
      recover(error);
    }
  };

  const loop = new Loop(fixed, frame);
  // Device loss can happen well into a lap. Only replace GPU resources.
  // Stop the accumulator so neither physics nor race time advances through
  // shader compilation. Input and HUD listen on the host, not the canvas.
  replaceDisplay = async () => {
    loop.stop();
    audio.suspendForPause();
    bootEl.classList.remove('done');
    revealBoot();
    await status('restoring graphics', .2);
    post.dispose();
    renderer.domElement.remove();
    native = null;
    const gl = createRenderer(host, quality);
    renderer = ctx.renderer = gl;
    env.enableWebGL(gl);
    scatter.useCPUVisibility();
    post = new PostFX(ctx);
    await status('preparing shaders', .64);
    await post.warmUp();
    (window as any).__post = post;
    recovering = false;
    resize();
    await status('ready', 1);
    bootEl.classList.add('done');
    await Promise.allSettled(bootEl.getAnimations().map(a => a.finished));
    if (!ctx.paused) audio.resumeFromPause();
    loop.start();
  };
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
  // REVEAL FIRST, THEN WRITE. A failure inside `showMainScreen` happens before
  // anything else has touched the overlay, and if the menu is still mounted it
  // is sitting on top of it at z-index 200.
  revealBoot();
  document.querySelector('.ms-root')?.remove();
  document.getElementById('ms-style')?.remove();
  bootStatus.textContent = 'failed to start — see console';
  bootStatus.style.color = '#ff6b6b';
});
