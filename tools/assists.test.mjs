// Run from the repository root with node --test tools/assists.test.mjs.
// Use the game's TS modules and fixed timestep. No canvas or GPU is required.
import assert from 'node:assert/strict';
import test from 'node:test';
import { Vector3 } from 'three';
import { runnerImport } from 'vite';

const source = async path => (await runnerImport('./src/' + path + '.ts', { configFile: false })).module;
const { Input } = await source('core/Input');
const { Loop } = await source('core/Engine');
const { VehiclePhysics } = await source('vehicle/VehiclePhysics');
const { ASSIST_IDS } = await source('core/assists');
const dt = 1 / 120;
const degrees = 180 / Math.PI;

const win = Object.assign(new EventTarget(), { innerWidth: 1000, innerHeight: 600, ontouchstart: null });
let pad = null;
Object.assign(globalThis, {
  window: win, document: new EventTarget(),
  addEventListener: win.addEventListener.bind(win),
  removeEventListener: win.removeEventListener.bind(win),
  requestAnimationFrame: () => 1, cancelAnimationFrame() {},
});
Object.defineProperty(globalThis, 'navigator', { configurable: true, value: {
  getGamepads: () => [pad],
} });

function rig(t, level = 'novice') {
  const host = Object.assign(new EventTarget(), { style: {} });
  const ctx = {
    events: { emit() {} }, env: { state: { rain: 0 } },
    terrain: {
      extent: 20000, sampleHeight: () => 0,
      sampleNormal: (x, z, out) => out.set(0, 1, 0),
      sampleSurface(x, z, out) {
        out.normal.set(0, 1, 0);
        out.height = out.surface = out.roughness = out.wetness = 0;
        out.grip = out.drag = 1;
        return out;
      },
    },
  };
  const car = ctx.physics = new VehiclePhysics(ctx);
  const input = ctx.input = new Input(host, car);
  t.after(() => { input.dispose(); pad = null; });
  car.setAssistLevel(level);
  const tel = car.telemetry;
  function key(code, down, timeStamp) {
    const event = Object.assign(new Event(down ? 'keydown' : 'keyup'), { code });
    if (timeStamp !== undefined) Object.defineProperty(event, 'timeStamp', { value: timeStamp });
    win.dispatchEvent(event);
  }
  const touch = (type, pointerId, clientX, clientY) => host.dispatchEvent(Object.assign(
    new Event(type), { pointerType: 'touch', pointerId, clientX, clientY },
  ));
  function step() {
    input.update(dt);
    car.step(dt, input.state);
  }
  function run(steps) { for (let i = 0; i < steps; i++) step(); }
  function spawn(kmh, rain = 0) {
    ctx.road = null;
    ctx.env.state.rain = rain;
    win.dispatchEvent(new Event('blur'));
    car.reset(new Vector3(), 0);
    run(30);
    key('KeyW', true);
    for (let i = 0; i < 5000 && tel.speedAbs < kmh / 3.6; i++) step();
    key('KeyW', false);
    assert.ok(tel.speedAbs >= kmh / 3.6, 'test car reached requested speed');
  }
  return { ctx, car, tel, input, key, touch, step, run, spawn };
}

// A straight leading into a constant-radius turn. The controller must
// see the arc before entry and keep following it once the car turns in.
function approach(z0, distance, signedRadius, grade = 0) {
  const side = Math.sign(signedRadius);
  const radius = Math.abs(signedRadius);
  return {
    length: 2000,
    projectPoint(x, z) {
      const along = z - z0 - distance;
      if (along <= 0) return { s: z - z0, lateral: -x };
      return {
        s: distance + radius * Math.atan2(along, side * x + radius),
        lateral: side * (radius - Math.hypot(side * x + radius, along)),
      };
    },
    sampleAt(s, point) {
      const angle = Math.max(0, s - distance) / radius;
      point.position.set(side * radius * (Math.cos(angle) - 1), grade * s,
        z0 + Math.min(distance, s) + radius * Math.sin(angle));
      point.tangent.set(-side * Math.sin(angle), 0, Math.cos(angle));
      point.right.set(-Math.cos(angle), 0, -side * Math.sin(angle));
      point.curvature = angle > 0 ? side / radius : 0;
      point.banking = 0;
      point.halfWidth = 6;
      point.distance = s;
      return point;
    },
  };
}

test('keyboard taps, holds, reversals and releases use the same sign on every setting', t => {
  const { car, tel, spawn, key, run } = rig(t);
  for (const level of ASSIST_IDS) {
    car.setAssistLevel(level);
    spawn(150);
    key('KeyD', true);
    run(12);
    const tap = -tel.steerAngle * degrees;
    assert.ok(tap > 0.1 && tap < 1.4, level + ' small tap');
    run(36);
    assert.ok(-tel.steerAngle * degrees > tap * 2, level + ' sustained turn');
    assert.ok(car.angularVelocity.y < 0);
    key('KeyD', false);
    key('ArrowLeft', true);
    run(20);
    assert.ok(tel.steerAngle > 0, level + ' changed direction');
    key('ArrowLeft', false);
    run(36);
    assert.ok(Math.abs(tel.steerAngle) < 0.015, level + ' released');
  }
});

test('a 100 ms tap at 150 km/h makes a small, comparable change of heading in every mode', t => {
  const { car, key, spawn, run } = rig(t);
  const turns = [];
  for (const level of ASSIST_IDS) {
    car.setAssistLevel(level);
    for (const sign of [-1, 1]) {
      spawn(150);
      const code = sign === 1 ? 'ArrowRight' : 'KeyA';
      key(code, true);
      run(12);
      key(code, false);
      run(120);
      const fwd = new Vector3(0, 0, 1).applyQuaternion(car.quaternion);
      const turn = -sign * Math.atan2(fwd.x, fwd.z) * degrees;
      assert.ok(turn > 0.25 && turn < 0.7, level + ' changed heading by ' + turn);
      turns.push(turn);
    }
  }
  assert.ok(Math.max(...turns) < 1.65 * Math.min(...turns), 'large jump between modes');
});

test('the same taps drive the same physics ticks across smooth and uneven render frames', t => {
  const { car, key, input, spawn } = rig(t, 'casual');
  let render;
  t.mock.method(globalThis, 'requestAnimationFrame', callback => { render = callback; return 1; });
  t.mock.method(performance, 'now', () => 1000);
  function drive(frameMs) {
    spawn(150);
    const samples = [];
    const loop = new Loop((dt, endMs) => {
      input.update(dt, endMs);
      car.step(dt, input.state);
      samples.push([input.state.steer, input.state.brake, car.telemetry.steerAngle]);
    }, () => {});
    const changes = [
      [3, 'KeyD', true], [53, 'KeyD', false],
      [80, 'KeyS', true], [105, 'ArrowLeft', true],
      [149, 'KeyS', false], [174, 'ArrowLeft', false],
    ];
    loop.start();
    for (let time = 0, i = 0; time < 300; i++) {
      time += frameMs[i % frameMs.length];
      while (changes.length && changes[0][0] <= time) {
        const [at, code, down] = changes.shift();
        key(code, down, 1000 + at);
      }
      render(1000 + time);
    }
    loop.stop();
    return samples.slice(0, 35);
  }
  const reference = drive([8.34]);
  assert.ok(reference[5][0] > 0.08 && reference[15][0] < 0 && reference[15][1] > 0);
  for (const frames of [[16.67], [33.34], [60, 12, 24, 45, 50]]) {
    const trial = drive(frames);
    const different = reference.findIndex((values, i) => values.some((v, j) => v !== trial[i][j]));
    assert.equal(different, -1, 'frame times ' + frames + ', first mismatch at tick ' + different);
  }
});

test('releasing a sustained turn cannot pull the rack through centre', t => {
  const { car, tel, key, spawn, run, step } = rig(t);
  for (const level of ASSIST_IDS) {
    car.setAssistLevel(level);
    for (const code of ['ArrowRight', 'KeyA']) {
      spawn(150);
      key(code, true);
      run(108);
      const side = Math.sign(tel.steerAngle);
      assert.ok(Math.abs(tel.steerAngle) * degrees > 2);
      key(code, false);
      for (let i = 0; i < 120; i++) {
        step();
        assert.ok(tel.steerAngle * side >= -0.0001, level + ' self-steered on release');
        if (i === 30) assert.ok(Math.abs(tel.steerAngle) * degrees < 0.3, level + ' slow return');
      }
    }
  }
});

test('Simulation allows partial keyboard pedals before full throttle or full lockup', t => {
  const { input, key, run } = rig(t, 'simulation');
  for (const [code, axis] of [['KeyW', 'throttle'], ['ArrowDown', 'brake']]) {
    key(code, true);
    run(12);
    assert.ok(input.state[axis] > 0.1 && input.state[axis] < 0.45);
    run(60);
    assert.equal(input.state[axis], 1);
    key(code, false);
    run(48);
    assert.equal(input.state[axis], 0);
  }
});

test('a standard pad with idle triggers does not brake, and a trigger alone does not steal steering', t => {
  const { input, key, run } = rig(t);
  pad = { connected: true, axes: [0, 0, 0, 0, 0, 0], buttons: Array.from({ length: 16 },
    () => ({ value: 0, pressed: false })) };
  run(20);
  assert.equal(input.state.throttle, 0);
  assert.equal(input.state.brake, 0);
  pad.buttons[7].value = 0.6;
  key('ArrowRight', true);
  run(40);
  assert.ok(input.state.throttle > 0.5 && input.state.steer > 0.5);
  key('ArrowRight', false);
  pad.axes[0] = -0.75;
  run(20);
  assert.ok(input.state.steer < -0.3);
});

test('touch brakes release independently and losing focus drops all held controls', t => {
  const { input, touch, run } = rig(t);
  touch('pointerdown', 1, 850, 500);
  touch('pointerdown', 2, 45, 580);
  touch('pointerdown', 3, 240, 280);
  touch('pointermove', 3, 330, 280);
  run(30);
  assert.ok(input.state.handbrake > 0.9 && input.state.brake > 0.8 && input.state.steer > 0.4);
  touch('lostpointercapture', 2, 45, 580);
  run(45);
  assert.equal(input.state.handbrake, 0);
  assert.ok(input.state.brake > 0.95 && input.state.steer > 0.4);
  win.dispatchEvent(new Event('blur'));
  run(1);
  assert.equal(input.state.brake, 0);
  assert.equal(input.state.steer, 0);
});

test('holding a turn into a bend has prompt, progressive turn-in without crossing a lane', t => {
  const { ctx, car, spawn, key, run, tel } = rig(t);
  for (const level of ASSIST_IDS) {
    car.setAssistLevel(level);
    spawn(100);
    const road = ctx.road = approach(car.position.z, 0, 80);
    key('KeyD', true);
    run(60);
    assert.ok(car.angularVelocity.y < -0.15, level + ' turns in');
    run(60);
    const offset = road.projectPoint(car.position.x, car.position.z).lateral;
    const tolerance = level === 'novice' || level === 'casual' ? 1 : 2;
    assert.ok(Math.abs(offset) < tolerance, level + ' lane offset ' + offset);
    assert.ok(Math.abs(tel.driftAngle) < 0.17, level + ' stable under load');
  }
});

test('assisted steering leaves room to overtake at different speeds and manoeuvre at low speed', t => {
  const { ctx, car, spawn, key, run, tel } = rig(t);
  for (const level of ['novice', 'casual', 'sport']) {
    car.setAssistLevel(level);
    for (const kmh of [30, 80, 100, 150, 200]) {
      spawn(kmh);
      ctx.road = approach(car.position.z, 900, 200);
      key('ArrowLeft', true);
      run(120);
      if (kmh === 30) {
        assert.ok(tel.steerAngle * degrees > 20, level + ' low speed steering');
        continue;
      }
      assert.ok(car.position.x > 0.8 && car.position.x < 2, level + ' initial correction at ' + kmh);
      run(120);
      assert.ok(car.position.x > 3 && car.position.x < 5, level + ' lane change at ' + kmh);
    }
  }
});

test('manual braking overrides held gas in Novice and Casual without selecting reverse', t => {
  const { car, tel, key, spawn, run } = rig(t);
  for (const level of ['novice', 'casual']) {
    car.setAssistLevel(level);
    spawn(105);
    key('KeyW', true);
    key('KeyS', true);
    run(24);
    assert.ok(tel.brake > 0.8 && tel.throttle === 0);
    run(450);
    assert.ok(tel.speedAbs < 0.5 && tel.gear >= 1);
    key('KeyS', false);
    run(180);
    assert.ok(tel.speed > 5, 'accelerates again when brake is released');
  }
});

test('preview lifts and brakes only on the two assisted modes and never steers into a bend', t => {
  const { car, ctx, input, tel, key, run, spawn } = rig(t);
  for (const level of ASSIST_IDS) {
    car.setAssistLevel(level);
    spawn(165);
    ctx.road = approach(car.position.z, 75, 65);
    key('ArrowUp', true);
    run(24);
    const aid = car.cornerAssist;
    assert.ok(input.state.throttle > 0.95 && input.state.brake === 0);
    assert.ok(Math.abs(tel.steerAngle) < 0.0001 && Math.abs(car.position.x) < 0.002);
    if (level === 'novice' || level === 'casual') {
      assert.ok(tel.brake > 0.25 && tel.throttle < 0.1);
      assert.ok(level === 'novice' ? tel.brake > 0.5 : tel.brake < 0.4);
      key('KeyS', true);
      run(32);
      assert.equal(tel.brake, input.state.brake, 'driver can brake harder');
      key('Space', true);
      run(2);
      assert.equal(aid.brake, 0);
      assert.equal(aid.targetSpeed, 0);
    } else {
      assert.equal(tel.brake, 0);
      assert.equal(tel.throttle, input.state.throttle);
      assert.equal(aid.direction, level === 'sport' ? 1 : 0);
    }
  }
});

test('both directions show the same target and an expired preview returns the pedals', t => {
  const { ctx, car, spawn, key, run, tel, input } = rig(t);
  let speed = 0;
  for (const side of [-1, 1]) {
    spawn(160);
    key('KeyW', true);
    ctx.road = approach(car.position.z, 45, side * 65);
    run(16);
    const aid = car.cornerAssist;
    assert.equal(aid.direction, side);
    assert.ok(aid.targetSpeed > 0 && aid.brake > 0.1);
    if (speed) assert.equal(aid.targetSpeed, speed);
    speed = aid.targetSpeed;
    ctx.road = approach(car.position.z, 900, 250);
    run(64);
    assert.equal(aid.targetSpeed, 0);
    assert.equal(tel.throttle, input.state.throttle);
    assert.equal(tel.brake, 0);
  }
});

test('the preview responds to grip and slope and clears immediately on a reset or mode change', t => {
  const { ctx, car, spawn, run } = rig(t);
  const aid = car.cornerAssist;
  function brakeAt(grade, rain, water = 0) {
    spawn(162, rain);
    ctx.road = approach(car.position.z, 116, 80, grade);
    ctx.road.surfaceWetness = water;
    run(12);
    return aid.brake;
  }
  const up = brakeAt(0.10, 0);
  const down = brakeAt(-0.10, 0);
  assert.ok(down > up, 'slows sooner downhill');
  assert.ok(brakeAt(0, 1) > down, 'slows sooner in rain');
  assert.ok(brakeAt(0, 0, 1) > down, 'slows sooner on wet tarmac after rain');
  car.setAssistLevel('simulation');
  assert.equal(aid.brake, 0);
  assert.equal(aid.throttleScale, 1);
  assert.equal(aid.targetSpeed, 0);
  car.setAssistLevel('casual');
  run(10);
  assert.ok(aid.brake > 0);
  car.reset(new Vector3(), 0);
  assert.equal(aid.brake, 0);
  assert.equal(aid.targetSpeed, 0);
});

test('the preview stands down when facing the wrong way or leaving the road', t => {
  const { car, ctx, spawn, run, key, tel } = rig(t);
  for (const wrongWay of [true, false]) {
    spawn(160);
    key('KeyW', true);
    const road = ctx.road = approach(car.position.z, 65, 65);
    run(18);
    assert.ok(car.cornerAssist.brake > 0.1);
    const sample = road.sampleAt;
    road.sampleAt = (s, point) => {
      sample(s, point);
      if (wrongWay) point.tangent.negate();
      else point.position.x += 8;
      return point;
    };
    run(2);
    assert.equal(car.cornerAssist.targetSpeed, 0);
    assert.equal(tel.brake, 0);
    assert.ok(tel.throttle > 0.6);
  }
});

test('assisted modes can catch a short handbrake slide on dry and wet roads', t => {
  const { car, tel, spawn, key, step, run } = rig(t);
  for (const level of ['novice', 'casual', 'sport']) {
    car.setAssistLevel(level);
    for (const rain of [0, 1]) {
      spawn(90, rain);
      key('KeyD', true);
      run(24);
      key('Space', true);
      run(30);
      key('Space', false);
      key('KeyD', false);
      let peak = 0;
      for (let i = 0; i < 150; i++) {
        if (i === 12) key('KeyA', true);
        if (i === 56) key('KeyA', false);
        step();
        peak = Math.max(peak, Math.abs(tel.driftAngle) * degrees);
      }
      assert.ok(peak > 2 && peak < 22, level + ' handbrake slide ' + peak);
      assert.ok(Math.abs(tel.driftAngle) * degrees < 3, level + ' recovered after countersteer');
      assert.ok(tel.speed > 10, 'still moving forward');
    }
  }
});

test('assisted wet stops release individual wheels, Simulation keeps direct braking', t => {
  const { car, tel, spawn, key, step } = rig(t);
  for (const level of ASSIST_IDS) {
    car.setAssistLevel(level);
    spawn(144, 1);
    const start = car.position.z;
    key('KeyS', true);
    let locked = 0;
    for (let i = 0; i < 720 && tel.speedAbs > 5; i++) {
      step();
      if (tel.wheels.some(w => w.slipRatio < -0.4)) locked++;
    }
    assert.ok(tel.speedAbs <= 5, level + ' slowed to 18 km/h');
    if (level === 'simulation') {
      assert.ok(locked > 60, 'no hidden ABS');
    } else {
      assert.ok(locked < 15, level + ' releases a locking wheel');
      assert.ok(car.position.z - start < 85, level + ' wet stopping distance');
    }
  }
});
