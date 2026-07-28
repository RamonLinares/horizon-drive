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
import { mkdirSync, writeFileSync, existsSync, readFileSync } from 'node:fs';
import { resolve, join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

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
/**
 * Circuit id to capture, e.g. `--circuit ashcombe-club`. Empty leaves the
 * stored selection alone, which for a fresh context is the default layout —
 * i.e. exactly the behaviour this harness had before there was a choice.
 * Valid ids come from CIRCUITS in src/world/circuits.ts.
 */
const CIRCUIT = arg('circuit', '');
/**
 * Skip the circuit-select screen and boot straight into the world, which is
 * what this harness did before the menu existed. Only for debugging the world
 * in isolation — the default path goes through the real screen, because the
 * shipped boot sequence deserves to be in the reviewed frame set.
 */
const SKIP_MENU = flag('skip-menu');

/**
 * KNOWN CIRCUIT IDS, READ OUT OF THE SOURCE OF TRUTH.
 *
 * This flag used to accept any string at all. `getCircuitId()` falls back to
 * `CIRCUITS[0].id` for an id it does not recognise, and it does so SILENTLY —
 * the `console.warn` lives in `setCircuitId`, which this harness bypasses by
 * writing localStorage directly. Measured: `--circuit ashcombe-clb` (one
 * character short) booted the Grand Prix at 10 037 m with zero console output
 * while report.json recorded `"circuit": "ashcombe-clb"`. Every art-critic pass
 * in this project reads report.json, and there are two circuits to run passes
 * against, so that produces a full ten-frame GP capture filed as a Club review.
 *
 * Two independent guards, because either alone can be fooled:
 *   1. this pre-flight, which costs nothing and fails on a typo BEFORE 90 s of
 *      boot is spent on a shared dev server;
 *   2. the post-boot assertion further down, which compares against
 *      `window.__game.road.circuitId` — the id the world was ACTUALLY built
 *      from — and is authoritative.
 * The parse is best-effort: if it finds no ids (the file moved, the literal
 * changed shape) it stays quiet and leaves the decision to guard 2, rather than
 * blocking a valid run on a regex.
 */
const CIRCUIT_SRC = resolve(dirname(fileURLToPath(import.meta.url)), '../src/world/circuits.ts');
const knownCircuitIds = (() => {
  try {
    const src = readFileSync(CIRCUIT_SRC, 'utf8');
    const arr = src.match(/export const CIRCUITS[\s\S]*?\n\];/);
    if (!arr) return [];
    return [...arr[0].matchAll(/\bid:\s*'([^']+)'/g)].map((m) => m[1]);
  } catch {
    return [];
  }
})();
if (CIRCUIT && knownCircuitIds.length && !knownCircuitIds.includes(CIRCUIT)) {
  process.stdout.write(
    `FAILED: unknown circuit id "${CIRCUIT}".\n` +
    `  known ids: ${knownCircuitIds.join(', ')}\n` +
    `  (an unknown id does not error at runtime — it silently boots ${knownCircuitIds[0]})\n`,
  );
  process.exit(2);
}

/**
 * Did we lose the page, or did the build fail? Playwright reports a context
 * destroyed under an `evaluate` with a message that has nothing to do with the
 * game; treating it as a boot failure is how three GP runs were filed as
 * circuit defects.
 */
const isNavigationLoss = (msg) =>
  /Execution context was destroyed|Target (page|browser|context) closed|Target closed|frame was detached|Navigation to|because of a navigation/i
    .test(String(msg));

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
    // pass09 read as a snow white-out. Rain WAS active (setWeather(0.95, 1)),
    // so the whiteness is the fog/exposure response to near-max cloud cover,
    // not a wrong preset. Back cloudCover off max so the rain-lighting test is
    // not drowned in fog scatter, and report env state so critics can tell
    // "wrong preset" from "rain renders wrong" (the shot info now carries
    // rain/fog/cloud).
    setup: `
      hud(true);
      env.setTimeOfDay(14.0); env.setWeather(0.8, 1);
      await spawn(8200);
      cam(0);
      await autopilot({ seconds: 30, kmh: 150 });`,
  },
  {
    name: '06-drift-smoke',
    caption: 'Handbrake drift — tyre smoke, skid marks, weight transfer, body roll.',
    // pass09 captured DRIFT 0° at 44 km/h — the burst fired on a timer and the
    // frame landed after the slide (or after it never started). driftShot()
    // finds a suitable corner, retries entry with escalating aggression, and
    // only returns once a sustained measured slide is live; a detached loop
    // then holds the drift through the screenshot itself.
    setup: `
      hud(true);
      env.setTimeOfDay(16.8); env.setWeather(0.3, 0);
      cam(0);
      await driftShot({ entryKmh: 95 });`,
    settle: 10,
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
      await halt();
      // pitch slightly UP: at -0.16 the frame was all ground and contained no sky,
      // which defeats the entire point of a vista shot.
      cam(5); orbit({ distance: 30, height: 11, azimuth: 2.3, pitch: 0.07 });`,
    settle: 40,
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
      await halt();
      cam(5); orbit({ distance: 7.2, height: 1.7, azimuth: 2.5, pitch: -0.06 });`,
    settle: 40,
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
      await halt();
      cam(5); orbit({ distance: 5.4, height: 0.55, azimuth: 1.1, pitch: 0.02 });`,
    settle: 40,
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
  const autopilot = async ({ seconds = 1, kmh = 160, offset = 0, handbrake = 0, untilS = -1 }) => {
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

      // Optional arc-length stop: exit once we reach untilS (used to hand over
      // to the drift entry at a precise point on the approach to a corner).
      if (untilS >= 0) {
        const L = ctx.road.length;
        const remaining = ((untilS - proj.s) % L + L) % L;
        if (remaining < 18 || remaining > L * 0.85) break;
      }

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
   * One frame of held-slide control: steer where we want to GO (a near point on
   * the centreline — a short lookahead is what makes the steering read as
   * countersteer once the rear steps out) and modulate throttle on the measured
   * drift angle to keep it in a photogenic band. Writes into ov, returns state
   * for the caller's success/bail decisions. The st object carries steerSmooth
   * between frames so the caller owns the filter state.
   */
  const slideControl = (smp, fwd, aim, st, target) => {
    const p = ctx.physics.position;
    const t = ctx.physics.telemetry;
    const proj = ctx.road.projectPoint(p.x, p.z);
    ctx.road.sampleAt(proj.s, smp);
    const hw = smp.halfWidth > 0.5 ? smp.halfWidth : 4;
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
    st.v += (raw - st.v) * 0.5;

    const slide = Math.abs(t.driftAngle);
    let slipMax = 0;
    for (let i = 0; i < t.wheels.length; i++) {
      if (t.wheels[i].slipMagnitude > slipMax) slipMax = t.wheels[i].slipMagnitude;
    }
    ov.steer = st.v;
    ov.handbrake = 0; ov.brake = 0;
    // Throttle holds the angle: more to extend the slide, less to catch it.
    ov.throttle = slide < target ? 1 : slide > target * 1.5 ? 0.15 : 0.6;
    return { slide, slipMax, lateral: Math.abs(proj.lateral), hw, kmh: t.speedAbs * 3.6 };
  };

  /**
   * One drift attempt: break traction steering INTO the corner (dir = sign of
   * the corner's curvature, positive = right-hander), then hold the slide and
   * watch the telemetry. Succeeds only when the slide is REAL and SUSTAINED:
   * drift angle above ~17 deg with live wheel slip, 40-125 km/h, on tarmac, for
   * 10 consecutive frames — the same conditions under which the smoke/skid
   * systems emit. pass09 shipped a frame with DRIFT 0 deg at 44 km/h because
   * the old burst fired on a timer with no such gate.
   * The level option escalates entry aggression across retries; level 2 adds a
   * Scandinavian-flick weight transfer before the pull.
   */
  const attemptDrift = async ({ dir = 1, level = 0, target = 0.55 }) => {
    const smp = mkRoadSample();
    const fwd = v3();
    const aim = v3();
    const st = { v: 0 };
    window.__harnessDriving = true;
    const hbTime = [0.8, 1.1, 1.3][level] || 1.3;
    const hbSteer = [0.55, 0.75, 0.9][level] || 0.9;
    const hbThr = [0.5, 0.7, 1.0][level] || 1.0;

    if (level >= 2) {
      const tf = ctx.time;
      while (ctx.time - tf < 0.35) {
        ov.steer = -dir * 0.5; ov.throttle = 1; ov.brake = 0; ov.handbrake = 0;
        await waitFrames(1);
      }
    }
    const t0 = ctx.time;
    while (ctx.time - t0 < hbTime) {
      ov.steer = dir * hbSteer; ov.throttle = hbThr; ov.brake = 0; ov.handbrake = 1;
      await waitFrames(1);
    }

    st.v = dir * hbSteer;
    let okFrames = 0;
    const tHold = ctx.time;
    while (ctx.time - tHold < 5) {
      const s = slideControl(smp, fwd, aim, st, target);
      if (s.lateral > s.hw * 1.25) return false;          // leaving the tarmac
      if (s.kmh < 25) return false;                        // scrubbed off, no slide came
      const live = s.slide > 0.30 && s.slide < 1.2 &&
                   s.kmh >= 40 && s.kmh <= 125 &&
                   s.slipMax > 0.4 && s.lateral <= s.hw;
      okFrames = live ? okFrames + 1 : 0;
      if (okFrames >= 10) return true;
      await waitFrames(1);
    }
    return false;
  };

  /** Detached continuation: keeps the slide alive through the screenshot. */
  const holdSlide = async (token, seconds) => {
    const smp = mkRoadSample();
    const fwd = v3();
    const aim = v3();
    const st = { v: ov.steer };
    const t0 = ctx.time;
    while (ctx.time - t0 < seconds && window.__driftToken === token) {
      const s = slideControl(smp, fwd, aim, st, 0.55);
      if (s.lateral > s.hw * 1.4) break;
      await waitFrames(1);
    }
    if (window.__driftToken === token) {
      ov.throttle = 0.2; ov.steer = 0; ov.handbrake = 0; ov.brake = 0;
    }
  };

  /** Pick a corner worth sliding through: sustained curvature in the 45-140 m
   *  radius band on tarmac wide enough to hold an angle. */
  const findDriftCorner = () => {
    const L = ctx.road.length;
    const smp = mkRoadSample();
    let best = null;
    for (let s = 200; s < L - 100; s += 20) {
      let kSum = 0, kMin = Infinity, hwMin = Infinity;
      for (let d = 0; d <= 60; d += 15) {
        ctx.road.sampleAt(s + d, smp);
        const k = Math.abs(smp.curvature);
        kSum += k;
        if (k < kMin) kMin = k;
        if (smp.halfWidth < hwMin) hwMin = smp.halfWidth;
      }
      const kAvg = kSum / 5;
      if (kAvg < 0.007 || kAvg > 0.025 || kMin < 0.004 || hwMin < 4.0) continue;
      const score = hwMin + 200 * Math.min(kAvg, 0.02);
      if (!best || score > best.score) best = { s, score };
    }
    return best ? best.s : 400;
  };

  /**
   * The full drift shot: approach a chosen corner at speed, attempt the slide
   * with escalating aggression, and only RETURN — which is what releases the
   * screenshot — while a verified slide is live (holdSlide keeps driving it,
   * detached, for the settle frames and the capture itself). Result is stashed
   * in window.__driftResult so report.json records whether the manoeuvre the
   * shot exists to judge actually happened.
   */
  const driftShot = async ({ entryKmh = 95 } = {}) => {
    const L = ctx.road.length;
    const cornerS = findDriftCorner();
    const smp = mkRoadSample();
    ctx.road.sampleAt(cornerS + 25, smp);
    const dir = smp.curvature >= 0 ? 1 : -1;
    const result = { cornerS: Math.round(cornerS), dir, attempts: 0, drifting: false };
    window.__driftResult = result;

    for (let attempt = 0; attempt < 3; attempt++) {
      result.attempts = attempt + 1;
      await spawn(((cornerS - 220) % L + L) % L);
      await autopilot({ seconds: 20, kmh: entryKmh, untilS: ((cornerS - 35) % L + L) % L });
      if (await attemptDrift({ dir, level: attempt })) {
        result.drifting = true;
        const token = (window.__driftToken = (window.__driftToken || 0) + 1);
        window.__keepInputs = true;
        holdSlide(token, 3.0);        // deliberately NOT awaited
        return result;
      }
    }
    // Every attempt failed (physics would not hold a slide). Leave the car
    // mid-corner under power so the frame is at least dynamic, and let
    // drifting:false in the report say the manoeuvre could not be produced.
    await spawn(((cornerS - 120) % L + L) % L);
    await autopilot({ seconds: 10, kmh: 85, untilS: ((cornerS + 25) % L + L) % L });
    window.__keepInputs = true;
    return result;
  };

  /**
   * Bring the car to a GENUINE standstill, then hold it there. The old
   * fixed-duration version left the static detail shots rolling at 12-18 km/h,
   * so the one frame meant to showcase texel density was smeared by motion
   * blur. Condition-based: brake until stopped (with a hard time cap), then
   * keep brake+handbrake held through the screenshot via __keepInputs.
   */
  const halt = async (maxSeconds = 6) => {
    const t0 = ctx.time;
    window.__harnessDriving = true;
    Object.assign(ov, { throttle: 0, brake: 1, steer: 0, handbrake: 0 });
    while (ctx.time - t0 < maxSeconds && ctx.physics.telemetry.speedAbs > 0.3) await waitFrames(1);
    Object.assign(ov, { throttle: 0, brake: 1, steer: 0, handbrake: 1 });
    window.__keepInputs = true;
    await waitFrames(4);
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
  /**
   * Where is the car relative to the road, and what is it doing? Used to
   * assert shot validity. driftDeg/slip prove (or disprove) a live slide at
   * capture time; the env block proves which weather state was actually
   * captured — pass09's "rain or snow?" ambiguity was undecidable without it.
   */
  const roadInfo = () => {
    const p = ctx.physics.position;
    const pr = ctx.road.projectPoint(p.x, p.z);
    const t = ctx.physics.telemetry;
    let slipMax = 0;
    for (let i = 0; i < t.wheels.length; i++) {
      if (t.wheels[i].slipMagnitude > slipMax) slipMax = t.wheels[i].slipMagnitude;
    }
    const e = ctx.env.state;
    return {
      lateral: Number(pr.lateral.toFixed(2)),
      onRoad: ctx.road.isOnRoad(p.x, p.z),
      kmh: Math.round(t.speedAbs * 3.6),
      driftDeg: Math.round(Math.abs(t.driftAngle) * 180 / Math.PI),
      slip: Number(slipMax.toFixed(2)),
      env: {
        rain: Number(e.rain.toFixed(2)),
        fog: Number(e.fogDensity.toFixed(3)),
        cloud: Number(e.cloudCover.toFixed(2)),
        timeOfDay: Number(e.timeOfDay.toFixed(1)),
      },
    };
  };

  return { ctx, drive, autopilot, driftShot, halt, spawn, cam, orbit, hud, waitFrames, roadInfo, env: ctx.env };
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

  // ── which circuit to capture.
  //
  // There is more than one now, and the choice is made BEFORE the world builds
  // (Terrain grading, Scatter and Props are all shaped around the road
  // corridor, so it cannot be changed at runtime) — the start screen persists
  // it to localStorage under 'horizondrive.circuit' and RoadNetwork reads it
  // through src/world/circuits.ts. A fresh Playwright context has empty
  // storage, so without this the harness can only ever capture the default
  // layout, whatever else is added.
  //
  // Seeding the same key the menu writes means `--circuit` exercises the real
  // path rather than a back channel. Omitting the flag leaves storage untouched
  // and the behaviour is exactly what it was.
  if (CIRCUIT) {
    await page.addInitScript((cid) => {
      try { localStorage.setItem('horizondrive.circuit', cid); } catch { /* private mode */ }
    }, CIRCUIT);
  }

  // ── kill vite's HMR socket for this page.
  //
  // This harness shares one dev server with every other agent working the tree,
  // and a full ten-shot run is minutes long, so it reliably straddles somebody
  // else's save. Vite answers a save with a full page reload, which destroys
  // the execution context mid-shot; the run then dies with "Execution context
  // was destroyed, most likely because of a navigation" and — before this — was
  // reported as though the game had failed to boot, which is a lie about the
  // circuit. Two of five runs died this way while reviewing the second circuit,
  // and with two circuits to capture, every review pass costs twice the harness
  // time and the flake rate doubles with it.
  //
  // `location.reload` cannot be redefined (Chrome makes it non-configurable)
  // and stubbing `/@vite/client` means reimplementing a version-specific
  // module. Blocking the socket is neither: with no socket the client never
  // receives an update message, so the page keeps running the build it loaded
  // at boot. That is also what SHOULD be captured — one coherent snapshot of
  // the tree, not whatever it drifted into halfway through the run.
  //
  // Lifted verbatim from tools/probe71.mjs, where it was already doing this job.
  await page.routeWebSocket(/vite-hmr|ws:\/\/|wss:\/\//, () => { /* never connect */ });

  const logs = [];
  page.on('console', (m) => logs.push({ type: m.type(), text: m.text() }));
  page.on('pageerror', (e) => logs.push({ type: 'pageerror', text: String(e && e.stack || e) }));

  const report = {
    url: URL_, width: W, height: H,
    /** What was ASKED for. `circuitBuilt` below is what the world was made of. */
    circuit: CIRCUIT || '(stored default)',
    circuitRequested: CIRCUIT || null,
    circuitBuilt: null,
    shots: [], logs, ok: false,
  };

  try {
    // ── THE MAIN SCREEN IS PART OF THE CAPTURE, AND SO IS THE HANDOVER.
    //
    // The circuit menu skips itself under `navigator.webdriver`, which is the
    // right call — it keeps this harness and the other fifty probes working —
    // but the consequence was that everything except one hand-run probe
    // exercised a code path NO PLAYER EVER TAKES, and no art-critic pass could
    // ever see the first screen of the game. `--circuit` and `?circuit=` route
    // around the menu too, so even the per-circuit captures skipped it.
    //
    // So the run now goes THROUGH it: `?menu=1` forces the real screen, the
    // circuit is picked with real key events, and Enter hands over. That also
    // puts the sequence that actually ships — menu → onExit cross-fade →
    // hadUserGesture() → audio.resume() at boot — under the standing gate.
    // `--skip-menu` restores the old straight-to-world path.
    const menuURL = SKIP_MENU
      ? URL_
      : URL_ + (URL_.includes('?') ? '&' : '?') + 'menu=1';
    await page.goto(menuURL, { waitUntil: 'domcontentloaded', timeout: 30000 });

    if (!SKIP_MENU) {
      await page.waitForFunction('!!window.__menu', null, { timeout: 30000, polling: 100 });
      // entry stagger (max 690ms) + the open trace (430 + 1100ms) + settle
      await page.waitForTimeout(2400);
      const ids = await page.evaluate(() => window.__menu.ids);
      const want = CIRCUIT && ids.includes(CIRCUIT)
        ? CIRCUIT
        : await page.evaluate(() => window.__menu.selected);
      const target = Math.max(0, ids.indexOf(want));
      await page.keyboard.press('Home');
      for (let i = 0; i < target; i++) {
        await page.keyboard.press('ArrowRight');
        await page.waitForTimeout(140);
      }
      // let the newly selected card finish tracing before the frame is taken
      await page.waitForTimeout(1500);
      const menuFile = join(OUT, '00-main-menu.png');
      await page.screenshot({ path: menuFile, type: 'png' });
      report.shots.push({
        name: '00-main-menu',
        caption:
          'Circuit select — the first screen of the game, driven with real key ' +
          'events and handed over with Enter.',
        file: menuFile,
        selected: await page.evaluate(() => window.__menu.selected),
      });
      await page.keyboard.press('Enter');
    }

    // Wait for boot to publish the context.
    await page.waitForFunction('!!window.__game', null, { timeout: BOOT_TIMEOUT, polling: 250 });
    // Let shaders finish compiling and the first frames settle.
    await page.waitForFunction('window.__game.frame > 40', null, { timeout: 60000, polling: 100 });

    // ── WHICH CIRCUIT DID WE ACTUALLY BUILD?
    //
    // The authoritative answer, read off the built road rather than inferred
    // from what was requested. Nothing else in this report recorded it:
    // `roadInfo()` returns lateral/onRoad/kmh/drift/env and no circuit
    // identity, so a stale or typo'd id produced a full ten-frame capture of
    // the wrong layout under the right label. Both numbers go into report.json
    // so a critic reading the file can see them agree.
    report.circuitBuilt = await page.evaluate(() => ({
      id: window.__game.road.circuitId,
      lengthM: Math.round(window.__game.road.length),
    }));
    if (CIRCUIT && report.circuitBuilt.id !== CIRCUIT) {
      throw new Error(
        `CIRCUIT MISMATCH: asked for "${CIRCUIT}", the world was built from ` +
        `"${report.circuitBuilt.id}" (${report.circuitBuilt.lengthM} m). ` +
        `An unrecognised id falls back to the default layout without a word — ` +
        `known ids: ${knownCircuitIds.join(', ') || '(could not read circuits.ts)'}.`,
      );
    }
    process.stdout.write(
      `  circuit: ${report.circuitBuilt.id}  ${(report.circuitBuilt.lengthM / 1000).toFixed(3)} km` +
      `${CIRCUIT ? ' (requested, and confirmed against the built road)' : ' (stored default)'}\n`,
    );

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
             const { drive, autopilot, driftShot, halt, spawn, cam, orbit, hud, env, waitFrames, roadInfo } = window.__harness;
             window.__trace = []; window.__traceLast = -1; window.__resetCount = 0;
             // Cancel any detached continuation from the previous shot and
             // start this one with clean input ownership.
             window.__driftToken = (window.__driftToken || 0) + 1;
             window.__keepInputs = false;
             window.__driftResult = null;
             ${shot.setup}
             // A shot that must be captured mid-action (live drift) or held
             // static (brake on) sets __keepInputs; everything else releases
             // the controls before the settle frames.
             if (!window.__keepInputs) window.__harnessDriving = false;
             await waitFrames(${shot.settle ?? 14});
             return { ...roadInfo(), drift: window.__driftResult,
                      trace: window.__trace.slice(), resets: window.__resetCount };
           })()`,
        );
        const file = join(OUT, `${shot.name}.png`);
        await page.screenshot({ path: file, type: 'png' });
        report.shots.push({ name: shot.name, caption: shot.caption, file, ms: Date.now() - t0, ...info });
        if (flag('trace') && info.trace) { for (const r of info.trace) process.stdout.write('      ' + JSON.stringify(r) + '\n'); }
        process.stdout.write(
          `  ✓ ${shot.name}  ${info.kmh} km/h  lateral=${info.lateral}m  ${info.onRoad ? 'ON ROAD' : 'OFF ROAD'}` +
          `  drift=${info.driftDeg}°/slip=${info.slip}` +
          (info.drift ? `  [drift ${info.drift.drifting ? 'LIVE' : 'FAILED'} after ${info.drift.attempts} attempt(s)]` : '') +
          (info.env.rain > 0 ? `  rain=${info.env.rain} fog=${info.env.fog}` : '') + `\n`,
        );
      } catch (e) {
        const msg = String(e && e.message || e);
        report.shots.push({ name: shot.name, error: msg, lostToNavigation: isNavigationLoss(msg) });
        process.stdout.write(`  ${isNavigationLoss(msg) ? '↻' : '✗'} ${shot.name}: ${msg}\n`);
      }
    }
    report.ok = report.shots.some((s) => !s.error);
  } catch (e) {
    const msg = String(e && e.message || e);
    report.fatal = String(e && e.stack || e);
    // ── "the page went away under us" is not "the game is broken".
    //
    // These two used to print the same word. A vite reload triggered by another
    // agent's save kills the execution context mid-run, and the harness said
    // FATAL and exited non-zero exactly as it does for a genuinely broken
    // build — so a lost run was indistinguishable from a circuit defect, and
    // was filed as one. The HMR socket is blocked above, which should stop this
    // happening at all; this branch is what says so honestly if it still does.
    report.lostToNavigation = isNavigationLoss(msg);
    process.stdout.write(
      report.lostToNavigation
        ? `LOST: the page navigated out from under the harness (${msg}).\n` +
          `      This is the harness losing its page, NOT the game failing to boot ` +
          `and NOT a defect in the circuit. Re-run.\n`
        : `FATAL: ${msg}\n`,
    );
  } finally {
    await browser.close();
    writeFileSync(join(OUT, 'report.json'), JSON.stringify(report, null, 2));
  }

  const errs = logs.filter((l) => l.type === 'error' || l.type === 'pageerror');
  process.stdout.write(
    `\n${report.ok ? 'OK' : (report.lostToNavigation ? 'LOST (re-run)' : 'FAILED')}  ` +
    `circuit=${(report.circuitBuilt && report.circuitBuilt.id) || 'unknown'}  ` +
    `gl=${report.gl && report.gl.renderer}  fps=${report.fps}  ` +
    `draws=${report.gl && report.gl.drawCalls}  tris=${report.gl && report.gl.triangles}  errors=${errs.length}\n`,
  );
  for (const e of errs.slice(0, 12)) process.stdout.write(`  [${e.type}] ${e.text.slice(0, 300)}\n`);
  // 3 = "we lost the page", distinct from 1 = "the build is bad" and 2 = "bad
  // arguments", so a CI step or a wrapper script can retry the one that is
  // worth retrying without treating a real failure as flake.
  process.exit(report.ok && errs.length === 0 ? 0 : (report.lostToNavigation ? 3 : 1));
}

run();
