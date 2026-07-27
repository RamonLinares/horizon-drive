#!/usr/bin/env node
/**
 * Headless capture harness.
 *
 * Boots the game in a real GPU-backed Chromium, drives it to a set of scripted
 * "beauty shot" states, and writes PNGs. This is what the art-critic agents look
 * at, so it must reflect what a player actually sees: correct resolution,
 * post-processing on, real frame pacing (no 1fps throttled tab).
 *
 *   node tools/capture.mjs --out shots/pass01 --shots all
 *   node tools/capture.mjs --out shots/x --shots chase,cockpit --width 1920
 *
 * Exits non-zero if the game failed to boot or logged a console error, and
 * always writes <out>/report.json with console output, WebGL info and timings.
 */
import { chromium } from 'playwright';
import { mkdirSync, writeFileSync, existsSync } from 'node:fs';
import { resolve, join } from 'node:path';

const argv = process.argv.slice(2);
const arg = (name, def) => {
  const i = argv.indexOf(`--${name}`);
  return i >= 0 && argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[i + 1] : def;
};
const flag = (name) => argv.includes(`--${name}`);

const OUT = resolve(arg('out', 'shots/latest'));
const URL_ = arg('url', 'http://127.0.0.1:5199/');
const W = parseInt(arg('width', '1920'), 10);
const H = parseInt(arg('height', '1080'), 10);
const WANT = arg('shots', 'all').split(',').map((s) => s.trim());
const BOOT_TIMEOUT = parseInt(arg('bootTimeout', '90000'), 10);

mkdirSync(OUT, { recursive: true });

/**
 * A shot = a deterministic world/camera/vehicle state plus a settle time.
 * `setup` runs in the page. It receives the live game context.
 */
const SHOTS = [
  {
    name: '01-hero-chase-golden',
    caption: 'Chase cam, golden hour, car mid-corner at speed — the money shot.',
    setup: `
      hud(true);
      env.setTimeOfDay(17.6); env.setWeather(0.35, 0);
      await spawn(1500);
      cam(0);
      await autopilot({ seconds: 26, kmh: 185, offset: -1.5 });`,
  },
  {
    name: '02-cockpit-interior',
    caption: 'Cockpit / driver view — interior modelling, dash, wheel, mirror.',
    setup: `
      hud(true);
      env.setTimeOfDay(15.0); env.setWeather(0.3, 0);
      await spawn(3100);
      cam(2);
      await autopilot({ seconds: 14, kmh: 150 });`,
  },
  {
    name: '03-noon-hard-light',
    caption: 'Midday sun — the harshest test of material response and shadowing.',
    setup: `
      hud(true);
      env.setTimeOfDay(12.4); env.setWeather(0.15, 0);
      await spawn(5200);
      cam(0);
      await autopilot({ seconds: 16, kmh: 200 });`,
  },
  {
    name: '04-night-headlights',
    caption: 'Night — headlights, tail lights, emissive falloff, exposure.',
    setup: `
      hud(true);
      env.setTimeOfDay(21.9); env.setWeather(0.4, 0);
      await spawn(6800);
      cam(0);
      await autopilot({ seconds: 16, kmh: 150 });`,
  },
  {
    name: '05-rain-wet-road',
    caption: 'Rain — wet tarmac reflections, spray, road sheen.',
    setup: `
      hud(true);
      env.setTimeOfDay(14.0); env.setWeather(0.95, 1);
      await spawn(8200);
      cam(0);
      await autopilot({ seconds: 30, kmh: 150 });`,
  },
  {
    name: '06-drift-smoke',
    caption: 'Handbrake drift — tyre smoke, skid marks, weight transfer, body roll.',
    setup: `
      hud(true);
      env.setTimeOfDay(16.8); env.setWeather(0.3, 0);
      await spawn(400);
      cam(0);
      await autopilot({ seconds: 16, kmh: 120 });
      await driftBurst({ seconds: 2.8 });`,
  },
  {
    name: '07-dawn-vista',
    caption: 'Elevated wide vista at dawn — terrain silhouette, aerial perspective, sky.',
    setup: `
      hud(false);
      env.setTimeOfDay(6.4); env.setWeather(0.5, 0);
      await spawn(2400);
      cam(0);
      await autopilot({ seconds: 22, kmh: 150 });
      await halt(1.2);
      // pitch slightly UP: at -0.16 the frame was all ground and contained no sky,
      // which defeats the entire point of a vista shot.
      cam(5); orbit({ distance: 30, height: 11, azimuth: 2.3, pitch: 0.07 });`,
  },
  {
    name: '08-car-detail-3q',
    caption: 'Static 3/4 hero framing, close — paint, panel gaps, glass, wheels, badges.',
    setup: `
      hud(false);
      env.setTimeOfDay(17.2); env.setWeather(0.3, 0);
      await spawn(4300);
      cam(0);
      await autopilot({ seconds: 15, kmh: 120 });
      await halt(2.0);
      cam(5); orbit({ distance: 7.2, height: 1.7, azimuth: 2.5, pitch: -0.06 });`,
  },
  {
    name: '09-roadside-detail',
    caption: 'Low camera at the verge — road surface, markings, kerb, grass, props.',
    setup: `
      hud(false);
      env.setTimeOfDay(10.5); env.setWeather(0.35, 0);
      await spawn(7100);
      cam(0);
      await autopilot({ seconds: 15, kmh: 120 });
      await halt(2.0);
      cam(5); orbit({ distance: 5.4, height: 0.55, azimuth: 1.1, pitch: 0.02 });`,
  },
  {
    name: '10-hud-race',
    caption: 'Gameplay frame with full HUD — the actual playing experience.',
    setup: `
      hud(true);
      env.setTimeOfDay(16.2); env.setWeather(0.3, 0);
      await spawn(9200);
      cam(0);
      await autopilot({ seconds: 22, kmh: 210 });`,
  },
];

/** Injected into the page: a tiny scripting API over the game context. */
const HARNESS = `
window.__harness = (() => {
  const ctx = window.__game;
  if (!ctx) throw new Error('window.__game missing');

  // Count every physics.reset() from ANY caller. If Race re-seats the car during
  // a shot, that is indistinguishable from an autopilot failure from the outside.
  window.__trace = window.__trace || [];
  window.__resetCount = 0;
  if (!ctx.physics.__resetPatched) {
    const origReset = ctx.physics.reset.bind(ctx.physics);
    ctx.physics.reset = (...a) => { window.__resetCount++; return origReset(...a); };
    ctx.physics.__resetPatched = true;
  }

  // Deterministic input override: we bypass the keyboard entirely.
  const ov = { steer: 0, throttle: 0, brake: 0, handbrake: 0 };
  const inp = ctx.input;
  if (!inp.__patched) {
    const origUpdate = inp.update.bind(inp);
    inp.update = (dt) => {
      origUpdate(dt);
      if (window.__harnessDriving) {
        inp.state.steer = ov.steer;
        inp.state.throttle = ov.throttle;
        inp.state.brake = ov.brake;
        inp.state.handbrake = ov.handbrake;
      }
    };
    inp.__patched = true;
  }

  const waitFrames = (n) => new Promise((res) => {
    let i = 0;
    const f = () => (++i >= n ? res() : requestAnimationFrame(f));
    requestAnimationFrame(f);
  });

  /** Run the sim for N seconds of sim time with fixed inputs. */
  const drive = async ({ seconds = 1, throttle = 0, brake = 0, steer = 0, handbrake = 0 }) => {
    Object.assign(ov, { throttle, brake, steer, handbrake });
    window.__harnessDriving = true;
    const t0 = ctx.time;
    while (ctx.time - t0 < seconds) await waitFrames(1);
  };

  // THREE is not exported to the page, so borrow Vector3 instances by cloning.
  const v3 = () => ctx.physics.position.clone();
  const mkRoadSample = () => ({
    position: v3(), tangent: v3(), right: v3(),
    halfWidth: 6, banking: 0, curvature: 0, distance: 0,
  });

  /**
   * Spline-following autopilot. A fixed steer value cannot keep a real
   * physics-driven car on the road, and every beauty shot needs the car ON the
   * tarmac, so we close the loop: project onto the centreline, aim at a
   * speed-scaled lookahead point, and modulate throttle by upcoming curvature.
   */
  const autopilot = async ({ seconds = 1, kmh = 160, offset = 0, handbrake = 0 }) => {
    // Conservative fractions of what the car can actually do (measured: 1.33 g
    // lateral, 1.36 g braking) — the autopilot must be boringly reliable, not
    // fast. At 8.0 the profile permitted exactly the corner's theoretical limit,
    // which left nothing for the controller's own tracking error, and the car
    // ran wide out of every long radius. 5.0 keeps a real margin.
    const A_LAT = 5.0;
    const A_BRAKE = 7.0;
    /** Wheelbase, for the curvature feed-forward. Matches VehiclePhysics. */
    const WHEELBASE = 2.75;
    const smp = mkRoadSample();
    const fwd = v3();
    const aim = v3();
    window.__harnessDriving = true;
    const t0 = ctx.time;
    let steerSmooth = 0;

    while (ctx.time - t0 < seconds) {
      const p = ctx.physics.position;
      const spd = ctx.physics.telemetry.speedAbs;
      const proj = ctx.road.projectPoint(p.x, p.z);

      // Everything scales off the ACTUAL half-width at our position, because the
      // circuit was re-authored from a ~9 m half-width apron down to a realistic
      // 3.55-4.6 m carriageway. Tuning against a fixed width silently drove the
      // car off a road half the size it used to be.
      ctx.road.sampleAt(proj.s, smp);
      const hw = smp.halfWidth > 0.5 ? smp.halfWidth : 4;
      const latN = Math.abs(proj.lateral) / hw;   // 1.0 == at the white line
      const offRoad = latN > 1;

      // Lookahead grows with speed so fast sections are taken smoothly, but
      // collapses when we are off-line so the car turns back hard.
      const off = Math.min(1, latN);
      const look = (7 + spd * 0.72) * (1 - off * 0.55);
      ctx.road.sampleAt(proj.s + look, smp);
      // Aim for a lane offset from the centreline, clamped so a caller's offset
      // can never sit outside the tarmac on a narrow section.
      const offClamped = Math.max(-hw * 0.45, Math.min(hw * 0.45, offset));
      aim.copy(smp.position).addScaledVector(smp.right, offRoad ? 0 : offClamped);
      // Curvature at the aim point, for feed-forward below.
      const kAim = smp.curvature;

      // Heading error, expressed WITHOUT a sign convention to get wrong.
      //
      // The project's handedness was corrected: right = cross(forward, up), which
      // for forward (fx,0,fz) and up (0,1,0) is (-fz, 0, fx). A POSITIVE steer
      // input yaws the car toward that vector. So instead of an atan2 of a cross
      // product whose sign I have to reason about, project the direction-to-aim
      // straight onto the car's own right vector: if the aim point is to the
      // car's right, we steer right. There is nothing left to invert.
      fwd.set(0, 0, 1).applyQuaternion(ctx.physics.quaternion);
      const rgtX = -fwd.z, rgtZ = fwd.x;                 // cross(forward, up)
      const dx = aim.x - p.x, dz = aim.z - p.z;
      const len = Math.hypot(dx, dz) || 1;
      const alongRight = (dx / len) * rgtX + (dz / len) * rgtZ;
      const alongFwd = (dx / len) * fwd.x + (dz / len) * fwd.z;
      /** Positive when the aim point lies to the car's visual right. */
      const err = Math.atan2(alongRight, alongFwd);

      // Pure pursuit only. proj.lateral is SIGNED, so an explicit centring
      // term is easy to get backwards; aiming at a point on the centreline
      // already pulls us back, and shortening the lookahead when we are wide
      // makes that recovery much more aggressive.
      // Pure pursuit alone has a steady-state error through a constant radius:
      // it only reacts to the error it has already accumulated, so the car
      // spirals outward. Feed the corner forward — the Ackermann steer angle for
      // the upcoming radius, delta = wheelbase * curvature — and let pursuit
      // correct around it. steerScale converts a road-wheel angle to the
      // normalised input range, and shrinks with speed the way the steering
      // filter in Input does.
      // Both terms are now in the same sign space: positive = steer right.
      // err is positive when the aim point is to the right (above), and
      // RoadNetwork's positive curvature is a right-hander, so both add.
      const steerScale = Math.max(0.12, 0.60 - spd * 0.0042);
      const ffwd = Math.max(-0.6, Math.min(0.6, (WHEELBASE * kAim) / steerScale));
      const gain = 2.4 + Math.min(1.5, latN) * 2.4;
      const raw = Math.max(-1, Math.min(1, ffwd + err * gain));
      steerSmooth += (raw - steerSmooth) * 0.45;

      // Speed profile, solved BACKWARDS from every corner within braking range.
      // A heading-difference heuristic reacts far too late: it was still asking
      // for 184 km/h two seconds before the car left the road at a corner it
      // could never have made. For each point ahead, the corner's own limit is
      // v = sqrt(a_lat / curvature); the speed we may carry *now* and still slow
      // to that in d metres is sqrt(v^2 + 2*a_brake*d). The lowest such value
      // over the scan is the real limit.
      let target = kmh / 3.6;
      for (let d = 8; d < 260; d += 10) {
        ctx.road.sampleAt(proj.s + d, smp);
        const k = Math.abs(smp.curvature);
        if (k > 1e-5) {
          const vCorner = Math.sqrt(A_LAT / k);
          target = Math.min(target, Math.sqrt(vCorner * vCorner + 2 * A_BRAKE * d));
        }
      }
      // Off the tarmac, forget the requested pace and concentrate on getting back.
      if (offRoad) target = Math.min(target, 18);

      ov.steer = steerSmooth;
      ov.handbrake = handbrake;
      if (spd < target * 0.97) { ov.throttle = 1; ov.brake = 0; }
      else if (spd > target * 1.06) { ov.throttle = 0; ov.brake = 0.55; }
      else { ov.throttle = 0.35; ov.brake = 0; }

      if (window.__harnessTrace) {
        const el = ctx.time - t0;
        if (Math.floor(el / 2) > (window.__traceLast ?? -1)) {
          window.__traceLast = Math.floor(el / 2);
          window.__trace.push({
            t: +el.toFixed(1), kmh: Math.round(spd * 3.6), tgt: Math.round(target * 3.6),
            wantThr: ov.throttle, gotThr: +inp.state.throttle.toFixed(2),
            gotSteer: +inp.state.steer.toFixed(2), wantSteer: +steerSmooth.toFixed(2),
            lat: +proj.lateral.toFixed(1), hw: +hw.toFixed(2),
            gear: ctx.physics.telemetry.gear, phase: ctx.race.state.phase,
            resets: window.__resetCount ?? 0,
          });
        }
      }

      await waitFrames(1);
    }
  };

  /**
   * Place the car on the road at arc-length s, at rest, facing along the
   * spline. Every shot starts with this so shots are independent and
   * deterministic — otherwise shot N inherits wherever shot N-1 crashed.
   */
  const spawn = async (s = 0, offset = 0) => {
    const smp = mkRoadSample();
    ctx.road.sampleAt(s, smp);
    const pos = smp.position.clone().addScaledVector(smp.right, offset);
    ctx.physics.reset(pos, Math.atan2(smp.tangent.x, smp.tangent.z));
    Object.assign(ov, { steer: 0, throttle: 0, brake: 0, handbrake: 0 });
    await waitFrames(3);
  };

  /**
   * A held, on-tarmac power slide.
   *
   * The naive version — full lock plus handbrake for a fixed time — flung the car
   * off the road every time, and the resulting frame was an airborne crash on a
   * grass hillside with no tyre smoke (smoke only spawns for slip on asphalt).
   * So this closes the loop: pulse the handbrake to break traction, then hold the
   * slide by steering where we want to GO (the road ahead) rather than where the
   * car is pointing, which is what countersteering actually is. Throttle is
   * modulated on the measured drift angle to keep it in a photogenic band, and if
   * we leave the tarmac the slide is abandoned and the car is recovered.
   */
  const driftBurst = async ({ seconds = 2.6, target = 0.6, entryHandbrake = 0.55 }) => {
    const smp = mkRoadSample();
    const fwd = v3();
    const aim = v3();
    window.__harnessDriving = true;
    const t0 = ctx.time;
    let steerSmooth = 0;

    while (ctx.time - t0 < seconds) {
      const el = ctx.time - t0;
      const p = ctx.physics.position;
      const t = ctx.physics.telemetry;
      const proj = ctx.road.projectPoint(p.x, p.z);
      ctx.road.sampleAt(proj.s, smp);
      const hw = smp.halfWidth > 0.5 ? smp.halfWidth : 4;

      // Aim at a near point on the centreline — a short lookahead is what makes
      // the steering read as countersteer once the rear steps out.
      ctx.road.sampleAt(proj.s + 14, smp);
      aim.copy(smp.position);
      fwd.set(0, 0, 1).applyQuaternion(ctx.physics.quaternion);
      // Same sign-free formulation as autopilot(): project onto cross(forward, up).
      const rgtX = -fwd.z, rgtZ = fwd.x;
      const dx = aim.x - p.x, dz = aim.z - p.z;
      const len = Math.hypot(dx, dz) || 1;
      const err = Math.atan2((dx / len) * rgtX + (dz / len) * rgtZ,
                             (dx / len) * fwd.x + (dz / len) * fwd.z);
      const raw = Math.max(-1, Math.min(1, err * 3.2));
      steerSmooth += (raw - steerSmooth) * 0.5;

      const slide = Math.abs(t.driftAngle);
      const bailing = Math.abs(proj.lateral) > hw * 1.15;

      ov.steer = steerSmooth;
      if (bailing) {
        // Off the tarmac: kill the slide and get back on.
        ov.handbrake = 0; ov.throttle = 0; ov.brake = 0.4;
      } else if (el < entryHandbrake) {
        // Break traction. Modest steer — full lock is what caused the spin.
        ov.handbrake = 1; ov.throttle = 0.35; ov.steer = 0.45;
      } else {
        ov.handbrake = 0; ov.brake = 0;
        // Throttle holds the angle: more to extend the slide, less to catch it.
        ov.throttle = slide < target ? 1 : slide > target * 1.5 ? 0.15 : 0.6;
      }
      await waitFrames(1);
    }
  };

  /** Bring the car to a controlled stop, staying on the road. */
  const halt = async (seconds = 1.6) => {
    const t0 = ctx.time;
    Object.assign(ov, { throttle: 0, brake: 1, steer: 0, handbrake: 0 });
    while (ctx.time - t0 < seconds) await waitFrames(1);
  };

  const cam = (mode) => { ctx.cameraRig.mode = mode; };
  const orbit = (o) => { ctx.cameraRig.orbitParams = o; };
  /**
   * Photo mode. A press still must not carry the race HUD — the pure beauty
   * shots are judged as compositions, and a lap timer stamped across them is a
   * defect the art panel correctly flagged.
   */
  const hud = (on) => {
    const el = document.getElementById('ui');
    if (el) el.style.display = on ? '' : 'none';
  };
  /** Where is the car relative to the road? Used to assert shot validity. */
  const roadInfo = () => {
    const p = ctx.physics.position;
    const pr = ctx.road.projectPoint(p.x, p.z);
    return { lateral: Number(pr.lateral.toFixed(2)), onRoad: ctx.road.isOnRoad(p.x, p.z), kmh: Math.round(ctx.physics.telemetry.speedAbs * 3.6) };
  };

  return { ctx, drive, autopilot, driftBurst, halt, spawn, cam, orbit, hud, waitFrames, roadInfo, env: ctx.env };
})();
`;

async function run() {
  const browser = await chromium.launch({
    headless: true,
    args: [
      '--use-angle=metal',
      '--enable-unsafe-webgpu',
      '--ignore-gpu-blocklist',
      '--enable-gpu-rasterization',
      '--disable-features=CalculateNativeWinOcclusion',
      '--force-color-profile=srgb',
      '--hide-scrollbars',
      '--mute-audio',
      '--autoplay-policy=no-user-gesture-required',
    ],
  });

  const page = await browser.newPage({
    viewport: { width: W, height: H },
    deviceScaleFactor: 1,
  });

  const logs = [];
  page.on('console', (m) => logs.push({ type: m.type(), text: m.text() }));
  page.on('pageerror', (e) => logs.push({ type: 'pageerror', text: String(e && e.stack || e) }));

  const report = { url: URL_, width: W, height: H, shots: [], logs, ok: false };

  try {
    await page.goto(URL_, { waitUntil: 'domcontentloaded', timeout: 30000 });

    // Wait for boot to publish the context.
    await page.waitForFunction('!!window.__game', null, { timeout: BOOT_TIMEOUT, polling: 250 });
    // Let shaders finish compiling and the first frames settle.
    await page.waitForFunction('window.__game.frame > 40', null, { timeout: 60000, polling: 100 });

    report.gl = await page.evaluate(() => {
      const c = document.createElement('canvas');
      const gl = c.getContext('webgl2');
      const d = gl && gl.getExtension('WEBGL_debug_renderer_info');
      const r = window.__game.renderer;
      return {
        renderer: d ? gl.getParameter(d.UNMASKED_RENDERER_WEBGL) : 'unknown',
        vendor: d ? gl.getParameter(d.UNMASKED_VENDOR_WEBGL) : 'unknown',
        tier: window.__game.quality.tier,
        pixelRatio: r.getPixelRatio(),
        drawCalls: r.info.render.calls,
        triangles: r.info.render.triangles,
        programs: r.info.programs ? r.info.programs.length : -1,
        textures: r.info.memory.textures,
        geometries: r.info.memory.geometries,
      };
    });

    await page.addScriptTag({ content: HARNESS });
    if (flag('trace')) await page.evaluate('window.__harnessTrace = true');

    // Measure SUSTAINED fps. This must warm up first: the scene compiles ~430
    // shader programs, and measuring immediately after boot reports the compile
    // cost as if it were the frame rate. That produced a "12 fps" reading whose
    // own ablation then showed 60 fps a few seconds later — a pure artefact.
    report.fps = await page.evaluate(async () => {
      const ctx = window.__game;
      await new Promise((r) => setTimeout(r, 4000));          // let compilation settle
      const f0 = ctx.frame, t0 = performance.now();
      await new Promise((r) => setTimeout(r, 3000));
      return Math.round(((ctx.frame - f0) / (performance.now() - t0)) * 1000);
    });
    report.programs = await page.evaluate(() => window.__game.renderer.info.programs.length);

    const shots = WANT.includes('all')
      ? SHOTS
      : SHOTS.filter((s) => WANT.some((w) => s.name.includes(w)));

    for (const shot of shots) {
      const t0 = Date.now();
      try {
        const info = await page.evaluate(
          `(async () => {
             const { drive, autopilot, driftBurst, halt, spawn, cam, orbit, hud, env, waitFrames, roadInfo } = window.__harness;
             window.__trace = []; window.__traceLast = -1; window.__resetCount = 0;
             ${shot.setup}
             window.__harnessDriving = false;
             await waitFrames(14);
             return { ...roadInfo(), trace: window.__trace.slice(), resets: window.__resetCount };
           })()`,
        );
        const file = join(OUT, `${shot.name}.png`);
        await page.screenshot({ path: file, type: 'png' });
        report.shots.push({ name: shot.name, caption: shot.caption, file, ms: Date.now() - t0, ...info });
        if (flag('trace') && info.trace) { for (const r of info.trace) process.stdout.write('      ' + JSON.stringify(r) + '\n'); }
        process.stdout.write(
          `  ✓ ${shot.name}  ${info.kmh} km/h  lateral=${info.lateral}m  ${info.onRoad ? 'ON ROAD' : 'OFF ROAD'}\n`,
        );
      } catch (e) {
        report.shots.push({ name: shot.name, error: String(e && e.message || e) });
        process.stdout.write(`  ✗ ${shot.name}: ${e && e.message}\n`);
      }
    }
    report.ok = report.shots.some((s) => !s.error);
  } catch (e) {
    report.fatal = String(e && e.stack || e);
    process.stdout.write(`FATAL: ${e && e.message}\n`);
  } finally {
    await browser.close();
    writeFileSync(join(OUT, 'report.json'), JSON.stringify(report, null, 2));
  }

  const errs = logs.filter((l) => l.type === 'error' || l.type === 'pageerror');
  process.stdout.write(
    `\n${report.ok ? 'OK' : 'FAILED'}  gl=${report.gl && report.gl.renderer}  fps=${report.fps}  ` +
    `draws=${report.gl && report.gl.drawCalls}  tris=${report.gl && report.gl.triangles}  errors=${errs.length}\n`,
  );
  for (const e of errs.slice(0, 12)) process.stdout.write(`  [${e.type}] ${e.text.slice(0, 300)}\n`);
  process.exit(report.ok && errs.length === 0 ? 0 : 1);
}

run();
