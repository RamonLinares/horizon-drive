/**
 * Input — keyboard, gamepad and touch, normalised into a single `InputState`.
 *
 * Design notes
 * ────────────
 * 1. **`update(dt)` is the only place that writes `state`.** Everything else
 *    (event handlers, gamepad polling, touch tracking) writes *private* fields.
 *    The capture harness wraps `update()` and overwrites `state.steer/throttle/
 *    brake/handbrake` afterwards, so nothing in here may read `state` back as
 *    if it were authoritative — the filters keep their own accumulators.
 *
 * 2. A key press follows a progressive ramp. The steering rack in physics
 *    owns the usable lock and smoothing, so keys, touch and stick can all
 *    ask for a full turn without stacking travel limits or dead bands.
 *    The one exception is unassisted Simulation on digital keys, where
 *    precision at speed has to come from the virtual driver.
 *
 *    **Sign.** `state.steer` is a *semantic* signal, not an axis: positive means
 *    "the driver's right" = `cross(forward, up)` (see the HANDEDNESS block in
 *    types.ts). D / ArrowRight therefore emit POSITIVE and A / ArrowLeft emit
 *    NEGATIVE, and that stays true whatever the world's handedness turns out to
 *    be. The reversed-steering bug is a world-space defect in the producers of
 *    the lateral axis; negating it here would mirror the keys onto a mirrored
 *    world and hide it. Do not "fix" it in this file.
 *
 * 3. **Momentary edge detection.** `gearUp/gearDown/resetCar/changeCamera/
 *    toggleUI/horn` are latched: one physical press publishes the flag `true`
 *    for exactly one consumer read, then clears — even though `update()` runs
 *    at the fixed 120 Hz step while some consumers (camera rig, HUD) only read
 *    once per rendered frame. Two different scopes are needed:
 *      • physics-scoped (gear, reset) — consumed by `physics.step()` in the very
 *        same fixed tick, so the flag lives for exactly one `update()` call;
 *      • frame-scoped (camera, UI, horn) — consumed during the render pass, so
 *        the flag must survive every fixed tick of the current animation frame
 *        and is retired when the display frame counter advances.
 *    The display-frame counter is a private rAF tick; it never touches `state`.
 *
 * 4. Losing window focus clears every held key — otherwise alt-tabbing leaves
 *    the car pinned at full throttle.
 */
import { ASSIST_DEFAULT, type AssistLevel } from './assists';
import type { IInput, InputState } from './types';
import { clamp, damp, lerp, smoothstep } from './types';

// ───────────────────────────────────────────────────────────── tuning

interface DrivingState {
  readonly telemetry: { readonly speedAbs: number };
  readonly assistLevel: AssistLevel;
}

// Keyboard travel per second. A quick correction uses the gentle start of
// the curve. A sustained press has the full steering range for a hairpin.
const STEER_PROFILES = {
  novice:     { low: 4.2, high: 2.4, expo: 0.25 },
  casual:     { low: 4.4, high: 2.65, expo: 0.23 },
  sport:      { low: 4.35, high: 2.9, expo: 0.26 },
  simulation: { low: 4.6, high: 3.05, expo: 0.5 },
} satisfies Record<AssistLevel, { low: number; high: number; expo: number }>;

// The last few digital changes cover a full batch of physics ticks.
const KEY_HISTORY = 16;
const LEFT = 1, RIGHT = 2, THROTTLE = 4, BRAKE = 8, HANDBRAKE = 16;

const PEDAL_RATE_ON = 7.5;
const PEDAL_RATE_OFF = 18;

const PAD_DEADZONE = 0.10;
const PAD_TRIGGER_DEADZONE = 0.06;
/** Mild expo: precision near centre without making the stick feel dead. */
const PAD_EXPO = 0.32;
/** Seconds of pad silence before we hand the "using gamepad" flag back. */
const PAD_IDLE_TIMEOUT = 2.5;
/** Gamepad polling period — getGamepads() allocates, so don't do it at 120 Hz. */
const PAD_POLL = 1 / 60;

/** Minimum spacing between two queued presses of the same physics-scoped action. */
const LATCH_MIN_GAP = 0.11;
/** Safety net: a frame-scoped latch never lives longer than this. */
const LATCH_MAX_LIFE = 0.4;

/** Keys we swallow so the page never scrolls / the button never re-fires. */
const PREVENT = new Set([
  'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space',
]);

// ───────────────────────────────────────────────────────────── latch

/**
 * One momentary action. Presses are queued (so a fast double-tap is not eaten),
 * published for exactly one read window, then retired.
 */
class Latch {
  private pending = 0;
  private live = false;
  private frame = -1;
  private at = -1e9;

  press(): void {
    if (this.pending < 2) this.pending++;
  }

  reset(): void {
    this.pending = 0;
    this.live = false;
  }

  /**
   * @param frame  display-frame counter (only used when `frameScoped`)
   * @param now    seconds
   * @param frameScoped  keep alive for the whole animation frame
   */
  step(frame: number, now: number, frameScoped: boolean): boolean {
    if (this.live) {
      this.live = frameScoped && frame === this.frame && now - this.at < LATCH_MAX_LIFE;
    }
    if (!this.live && this.pending > 0 && now - this.at >= LATCH_MIN_GAP) {
      this.pending--;
      this.live = true;
      this.frame = frame;
      this.at = now;
    }
    return this.live;
  }
}

// ───────────────────────────────────────────────────────────── touch

interface TouchSlot {
  id: number;
  role: 0 | 1 | 2 | 3 | 4; // none, steer, throttle, brake, handbrake
  x0: number;
  y0: number;
  x: number;
  y: number;
}

/** Public (non-contract) view of the virtual controls so the HUD can draw them. */
export interface TouchView {
  enabled: boolean;
  steerActive: boolean;
  /** Normalised −1..1 wheel deflection. */
  steer: number;
  /** Screen-space anchor of the active steering drag, CSS pixels. */
  originX: number;
  originY: number;
  x: number;
  y: number;
  throttle: boolean;
  brake: boolean;
  handbrake: boolean;
}

// ───────────────────────────────────────────────────────────── input

export class Input implements IInput {
  readonly state: InputState = {
    steer: 0,
    throttle: 0,
    brake: 0,
    handbrake: 0,
    gearUp: false,
    gearDown: false,
    clutch: 0,
    resetCar: false,
    changeCamera: false,
    toggleUI: false,
    lookBack: false,
    horn: false,
    usingGamepad: false,
  };

  /**
   * Continuous companions to the momentary flags. `state.horn` fires once per
   * press (the frozen contract calls it momentary); the audio system wants to
   * know whether the key is still down, so it reads this instead.
   */
  hornHeld = false;
  /** Virtual control geometry for the HUD. Never read by the sim. */
  readonly touch: TouchView = {
    enabled: false, steerActive: false, steer: 0,
    originX: 0, originY: 0, x: 0, y: 0,
    throttle: false, brake: false, handbrake: false,
  };

  // ── keyboard
  private keys = new Set<string>();
  private readonly changeTimes = new Float64Array(KEY_HISTORY);
  private readonly priorKeys = new Uint8Array(KEY_HISTORY);
  private nextChange = 0;

  // ── filters (never read back from `state`)
  private steerRamp = 0;
  private steerOut = 0;
  private throttleVal = 0;
  private brakeVal = 0;
  private handbrakeVal = 0;

  // ── latches
  private lGearUp = new Latch();
  private lGearDown = new Latch();
  private lReset = new Latch();
  private lCamera = new Latch();
  private lToggleUI = new Latch();
  private lHorn = new Latch();

  // ── gamepad
  private padIndex = -1;
  private padTimer = 0;
  private padIdle = PAD_IDLE_TIMEOUT;
  private padSteer = 0;
  private padThrottle = 0;
  private padBrake = 0;
  private padHandbrake = 0;
  private padLookBack = false;
  private padActive = false;
  private padPrev: boolean[] = new Array(20).fill(false);

  // ── touch
  private touchCapable = false;
  private slots: TouchSlot[] = [];
  private touchSteer = 0;
  private touchThrottle = false;
  private touchBrake = false;
  private touchHandbrake = false;

  // ── clock / frame counter
  private now = 0;
  private displayFrame = 0;
  private raf = 0;

  constructor(private host: HTMLElement, private readonly vehicle?: DrivingState) {
    addEventListener('keydown', this.onKeyDown);
    addEventListener('keyup', this.onKeyUp);
    addEventListener('blur', this.onBlur);
    addEventListener('gamepadconnected', this.onPadConnected);
    addEventListener('gamepaddisconnected', this.onPadDisconnected);
    document.addEventListener('visibilitychange', this.onVisibility);

    this.touchCapable =
      typeof window !== 'undefined' &&
      ('ontouchstart' in window || (navigator.maxTouchPoints ?? 0) > 0);
    if (this.touchCapable) {
      this.touch.enabled = true;
      host.style.touchAction = 'none';
      host.addEventListener('pointerdown', this.onPointerDown);
      host.addEventListener('pointermove', this.onPointerMove);
      host.addEventListener('pointerup', this.onPointerUp);
      host.addEventListener('pointercancel', this.onPointerUp);
      host.addEventListener('lostpointercapture', this.onPointerUp);
      for (let i = 0; i < 5; i++) this.slots.push({ id: -1, role: 0, x0: 0, y0: 0, x: 0, y: 0 });
    }

    // Private display-frame counter. Deliberately does not touch `state`.
    const tick = () => {
      this.displayFrame++;
      this.raf = requestAnimationFrame(tick);
    };
    this.raf = requestAnimationFrame(tick);
  }

  // ───────────────────────────────────────────────── keyboard

  private isTyping(e: KeyboardEvent): boolean {
    const t = e.target as HTMLElement | null;
    if (!t) return false;
    const tag = t.tagName;
    return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || t.isContentEditable === true;
  }

  private driveKeys(): number {
    const k = this.keys;
    return (k.has('KeyA') || k.has('ArrowLeft') ? LEFT : 0) |
      (k.has('KeyD') || k.has('ArrowRight') ? RIGHT : 0) |
      (k.has('KeyW') || k.has('ArrowUp') ? THROTTLE : 0) |
      (k.has('KeyS') || k.has('ArrowDown') ? BRAKE : 0) |
      (k.has('Space') ? HANDBRAKE : 0);
  }

  private rememberKeys(e: KeyboardEvent): void {
    const i = this.nextChange;
    this.priorKeys[i] = this.driveKeys();
    this.changeTimes[i] = e.timeStamp > 1e12 ? performance.now() : e.timeStamp;
    this.nextChange = (i + 1) % KEY_HISTORY;
  }

  // A down and up can both arrive during one long render frame. Walk
  // backwards through only the changes newer than this physics tick.
  private keysAt(endMs: number): number {
    let mask = this.driveKeys();
    for (let n = 1; n <= KEY_HISTORY; n++) {
      const i = (this.nextChange + KEY_HISTORY - n) % KEY_HISTORY;
      if (this.changeTimes[i] <= endMs) break;
      mask = this.priorKeys[i];
    }
    return mask;
  }

  private onKeyDown = (e: KeyboardEvent) => {
    if (e.metaKey || this.isTyping(e)) return;
    const c = e.code;
    if (PREVENT.has(c) && !e.ctrlKey && !e.altKey) e.preventDefault();
    if (e.repeat) return;
    if (!this.keys.has(c)) {
      this.rememberKeys(e);
      switch (c) {
        case 'ShiftLeft': case 'ShiftRight': case 'KeyE': this.lGearUp.press(); break;
        case 'ControlLeft': case 'ControlRight': case 'KeyQ': this.lGearDown.press(); break;
        case 'KeyR': this.lReset.press(); break;
        case 'KeyC': this.lCamera.press(); break;
        case 'KeyU': this.lToggleUI.press(); break;
        case 'KeyH': this.lHorn.press(); break;
        default: break;
      }
    }
    this.keys.add(c);
  };

  private onKeyUp = (e: KeyboardEvent) => {
    if (PREVENT.has(e.code) && !e.ctrlKey && !e.altKey && !this.isTyping(e)) e.preventDefault();
    if (this.keys.has(e.code)) this.rememberKeys(e);
    this.keys.delete(e.code);
  };

  private onBlur = () => this.clearHeld();

  private onVisibility = () => {
    if (document.hidden) this.clearHeld();
  };

  /** Drop everything held — keys, pedals, touches, queued presses. */
  private clearHeld(): void {
    this.keys.clear();
    this.changeTimes.fill(0);
    this.nextChange = 0;
    this.padIdle = PAD_IDLE_TIMEOUT;
    this.padActive = false;
    this.steerRamp = this.steerOut = 0;
    this.throttleVal = this.brakeVal = this.handbrakeVal = 0;
    this.padSteer = 0;
    this.padThrottle = 0;
    this.padBrake = 0;
    this.padHandbrake = 0;
    this.padLookBack = false;
    this.touchSteer = 0;
    this.touchThrottle = false;
    this.touchBrake = false;
    this.touchHandbrake = false;
    for (let i = 0; i < this.slots.length; i++) this.slots[i].id = -1;
    this.lGearUp.reset();
    this.lGearDown.reset();
    this.lReset.reset();
    this.lCamera.reset();
    this.lToggleUI.reset();
    this.lHorn.reset();
    for (let i = 0; i < this.padPrev.length; i++) this.padPrev[i] = false;
  }

  // ───────────────────────────────────────────────── gamepad

  private onPadConnected = (e: Event) => {
    const g = (e as GamepadEvent).gamepad;
    if (g) this.padIndex = g.index;
  };

  private onPadDisconnected = (e: Event) => {
    const g = (e as GamepadEvent).gamepad;
    if (!g || g.index === this.padIndex) {
      this.padIndex = -1;
      this.padSteer = 0;
      this.padThrottle = 0;
      this.padBrake = 0;
      this.padHandbrake = 0;
      this.padLookBack = false;
      this.padActive = false;
      for (let i = 0; i < this.padPrev.length; i++) this.padPrev[i] = false;
    }
  };

  private static axis(v: number): number {
    const a = Math.abs(v);
    if (a < PAD_DEADZONE) return 0;
    const n = (a - PAD_DEADZONE) / (1 - PAD_DEADZONE);
    const shaped = (1 - PAD_EXPO) * n + PAD_EXPO * n * n * n;
    return v < 0 ? -shaped : shaped;
  }

  private static trigger(pad: Gamepad, button: number, axisFallback: number): number {
    const b = pad.buttons[button];
    let v = b ? b.value : 0;
    if (v <= 0 && b && b.pressed) v = 1;
    if (!b && pad.axes.length > axisFallback) {
      // Some pads report triggers as −1..1 axes.
      const a = pad.axes[axisFallback];
      if (a > -0.98 && a < 1.01) v = (a + 1) * 0.5;
    }
    return v < PAD_TRIGGER_DEADZONE ? 0 : clamp(v, 0, 1);
  }

  private pollPad(dt: number): void {
    this.padTimer -= dt;
    if (this.padTimer > 0) {
      this.padIdle += dt;
      return;
    }
    this.padTimer = PAD_POLL;

    if (!navigator.getGamepads) {
      this.padActive = false;
      return;
    }
    const pads = navigator.getGamepads();
    let pad: Gamepad | null = null;
    if (this.padIndex >= 0 && this.padIndex < pads.length) pad = pads[this.padIndex];
    if (!pad || !pad.connected) {
      pad = null;
      for (let i = 0; i < pads.length; i++) {
        const p = pads[i];
        if (p && p.connected && p.axes.length >= 2) {
          pad = p;
          this.padIndex = i;
          break;
        }
      }
    }
    if (!pad) {
      this.padActive = false;
      this.padIdle += dt;
      return;
    }

    const steer = Input.axis(pad.axes.length > 0 ? pad.axes[0] : 0);
    const throttle = Input.trigger(pad, 7, 5);
    const brake = Input.trigger(pad, 6, 4);
    const btn = (i: number) => {
      const b = pad!.buttons[i];
      return !!b && (b.pressed || b.value > 0.5);
    };

    this.padSteer = steer;
    this.padThrottle = throttle;
    this.padBrake = brake;
    this.padHandbrake = btn(0) ? 1 : 0;
    this.padLookBack = btn(2);

    // Rising edges → latched actions.
    const edge = (i: number): boolean => {
      const down = btn(i);
      const was = this.padPrev[i] ?? false;
      this.padPrev[i] = down;
      return down && !was;
    };
    // Evaluate every edge — `||` must not short-circuit or the state table rots.
    const eRB = edge(5), eDU = edge(12), eLB = edge(4), eDD = edge(13);
    const eY = edge(3), eB = edge(1), eStart = edge(9), eBack = edge(8);
    if (eRB || eDU) this.lGearUp.press();
    if (eLB || eDD) this.lGearDown.press();
    if (eY) this.lCamera.press();
    if (eB) this.lHorn.press();
    if (eStart) this.lReset.press();
    if (eBack) this.lToggleUI.press();
    // Keep the previous-state table honest for the buttons read as holds.
    this.padPrev[0] = btn(0);
    this.padPrev[2] = btn(2);

    let any =
      Math.abs(steer) > 0.02 || throttle > 0.02 || brake > 0.02 || this.padHandbrake > 0 || this.padLookBack;
    if (!any) {
      for (let i = 0; i < pad.buttons.length && i < 20; i++) {
        if (btn(i)) { any = true; break; }
      }
    }
    if (any) this.padIdle = 0;
    else this.padIdle += PAD_POLL;
    this.padActive = this.padIdle < PAD_IDLE_TIMEOUT;
  }

  // ───────────────────────────────────────────────── touch

  private slotFor(id: number): TouchSlot | null {
    for (let i = 0; i < this.slots.length; i++) if (this.slots[i].id === id) return this.slots[i];
    return null;
  }

  private onPointerDown = (e: PointerEvent) => {
    if (e.pointerType !== 'touch') return;
    let s: TouchSlot | null = null;
    for (let i = 0; i < this.slots.length; i++) if (this.slots[i].id < 0) { s = this.slots[i]; break; }
    if (!s) return;
    const w = window.innerWidth || 1;
    const h = window.innerHeight || 1;
    s.id = e.pointerId;
    s.x0 = s.x = e.clientX;
    s.y0 = s.y = e.clientY;
    if (e.clientX < w * 0.48) {
      s.role = e.clientY > h * 0.86 && e.clientX < w * 0.14 ? 4 : 1;
      if (s.role === 4) this.touchHandbrake = true;
    } else {
      s.role = e.clientY < h * 0.55 ? 2 : 3;
      if (s.role === 2) this.touchThrottle = true;
      else this.touchBrake = true;
    }
    this.host.setPointerCapture?.(e.pointerId);
    e.preventDefault();
  };

  private touchAxis(slot: TouchSlot): number {
    const span = Math.max(60, (window.innerWidth || 800) * 0.13);
    const raw = clamp((slot.x - slot.x0) / span, -1, 1);
    return raw * (0.7 + 0.3 * Math.abs(raw));
  }

  private onPointerMove = (e: PointerEvent) => {
    if (e.pointerType !== 'touch') return;
    const s = this.slotFor(e.pointerId);
    if (!s) return;
    s.x = e.clientX;
    s.y = e.clientY;
    if (s.role === 1) {
      this.touchSteer = this.touchAxis(s);
    }
    e.preventDefault();
  };

  private onPointerUp = (e: PointerEvent) => {
    const s = this.slotFor(e.pointerId);
    if (!s) return;
    s.id = -1;
    s.role = 0;
    this.touchBrake = false;
    this.touchThrottle = false;
    this.touchHandbrake = false;
    this.touchSteer = 0;
    for (const other of this.slots) {
      if (other.id < 0) continue;
      if (other.role === 1) this.touchSteer = this.touchAxis(other);
      if (other.role === 2) this.touchThrottle = true;
      if (other.role === 3) this.touchBrake = true;
      if (other.role === 4) this.touchHandbrake = true;
    }
  };

  // ───────────────────────────────────────────────── update

  update(dt: number, endMs = Infinity): void {
    const d = clamp(dt, 0, 0.1);
    this.now += d;
    const now = this.now;
    const k = this.keys;

    const speed = this.vehicle?.telemetry.speedAbs ?? 0;
    const level = this.vehicle?.assistLevel ?? ASSIST_DEFAULT;
    const prof = STEER_PROFILES[level];

    this.pollPad(d);

    // ── raw demands ────────────────────────────────────────────────────
    const drive = this.keysAt(endMs);
    const kThrottle = drive & THROTTLE ? 1 : 0;
    const kBrake = drive & BRAKE ? 1 : 0;
    const kLeft = drive & LEFT ? 1 : 0;
    const kRight = drive & RIGHT ? 1 : 0;
    const kHandbrake = drive & HANDBRAKE ? 1 : 0;
    const kLookBack = k.has('KeyB');

    const usingPad = this.padActive && this.padIdle < PAD_IDLE_TIMEOUT;

    // ── steering ───────────────────────────────────────────────────────
    // POSITIVE = the driver's right = cross(forward, up). See the header.
    const digital = kRight - kLeft;
    const stick = usingPad ? this.padSteer : 0;
    if (this.touchSteer !== 0 || (stick !== 0 && !kLeft && !kRight)) {
      // A held gamepad trigger must not take steering away from the keys.
      const raw = this.touchSteer || stick;
      this.steerOut = damp(this.steerOut, raw, 50, d);
      this.steerRamp = this.steerOut;
    } else {
      const rate = lerp(prof.low, prof.high, smoothstep(5, 48, speed));
      const reversing = digital * this.steerRamp < 0;
      const limit = d * (digital === 0 ? 7.5 : reversing ? 17 : rate);
      // Spend the fast part of a reversal returning to zero only.
      const target = reversing ? 0 : digital;
      this.steerRamp += clamp(target - this.steerRamp, -limit, limit);
      const a = Math.abs(this.steerRamp);
      // In Simulation the physical rack is unrestricted. A digital key
      // still needs fine travel at speed and full lock when manoeuvring.
      const travel = level === 'simulation'
        ? 0.35 + 0.65 / (1 + (speed / 11) ** 3)
        : 1;
      this.steerOut = this.steerRamp * lerp(1 - prof.expo, 1, a) * travel;
    }

    // ── pedals ─────────────────────────────────────────────────────────
    let thrTarget = kThrottle;
    let brkTarget = kBrake;
    if (usingPad) {
      thrTarget = Math.max(thrTarget, this.padThrottle);
      brkTarget = Math.max(brkTarget, this.padBrake);
    }
    if (this.touchThrottle) thrTarget = 1;
    if (this.touchBrake) brkTarget = 1;

    // With no TC/ABS, a short key press should be a partial pedal. Sticks
    // and triggers already have continuous travel and need much less delay.
    const manual = level === 'simulation';
    const digitalThrottle = kThrottle || this.touchThrottle;
    const digitalBrake = kBrake || this.touchBrake;
    this.throttleVal = manual && digitalThrottle
      ? Math.min(1, this.throttleVal + 2.1 * d)
      : damp(this.throttleVal, thrTarget, usingPad && !digitalThrottle ? 32 :
        thrTarget > this.throttleVal ? PEDAL_RATE_ON : PEDAL_RATE_OFF, d);
    this.brakeVal = manual && digitalBrake
      ? Math.min(1, this.brakeVal + 3.0 * d)
      : damp(this.brakeVal, brkTarget, usingPad && !digitalBrake ? 32 :
        brkTarget > this.brakeVal ? PEDAL_RATE_ON * 1.3 : PEDAL_RATE_OFF, d);
    if (this.throttleVal < 0.004) this.throttleVal = 0;
    if (this.brakeVal < 0.004) this.brakeVal = 0;
    if (this.throttleVal > 0.996) this.throttleVal = 1;
    if (this.brakeVal > 0.996) this.brakeVal = 1;

    let hbTarget = kHandbrake;
    if (usingPad) hbTarget = Math.max(hbTarget, this.padHandbrake);
    if (this.touchHandbrake) hbTarget = 1;
    this.handbrakeVal = damp(this.handbrakeVal, hbTarget, hbTarget > this.handbrakeVal ? 22 : 16, d);
    if (this.handbrakeVal < 0.004) this.handbrakeVal = 0;
    if (this.handbrakeVal > 0.996) this.handbrakeVal = 1;

    // ── latched momentaries ────────────────────────────────────────────
    const f = this.displayFrame;
    const gearUp = this.lGearUp.step(f, now, false);
    const gearDown = this.lGearDown.step(f, now, false);
    const resetCar = this.lReset.step(f, now, false);
    const changeCamera = this.lCamera.step(f, now, true);
    const toggleUI = this.lToggleUI.step(f, now, true);
    const horn = this.lHorn.step(f, now, true);

    this.hornHeld = k.has('KeyH');

    // ── touch view for the HUD ─────────────────────────────────────────
    if (this.touch.enabled) {
      let steerSlot: TouchSlot | null = null;
      for (let i = 0; i < this.slots.length; i++) {
        if (this.slots[i].id >= 0 && this.slots[i].role === 1) { steerSlot = this.slots[i]; break; }
      }
      this.touch.steerActive = steerSlot !== null;
      this.touch.originX = steerSlot ? steerSlot.x0 : 0;
      this.touch.originY = steerSlot ? steerSlot.y0 : 0;
      this.touch.x = steerSlot ? steerSlot.x : 0;
      this.touch.y = steerSlot ? steerSlot.y : 0;
      this.touch.steer = this.touchSteer;
      this.touch.throttle = this.touchThrottle;
      this.touch.brake = this.touchBrake;
      this.touch.handbrake = this.touchHandbrake;
    }

    // ── publish (the single write point) ───────────────────────────────
    const s = this.state;
    s.steer = this.steerOut;
    s.throttle = this.throttleVal;
    s.brake = this.brakeVal;
    s.handbrake = this.handbrakeVal;
    s.clutch = 0;
    s.gearUp = gearUp;
    s.gearDown = gearDown;
    s.resetCar = resetCar;
    s.changeCamera = changeCamera;
    s.toggleUI = toggleUI;
    s.lookBack = kLookBack || this.padLookBack;
    s.horn = horn;
    s.usingGamepad = usingPad;
  }

  dispose(): void {
    cancelAnimationFrame(this.raf);
    removeEventListener('keydown', this.onKeyDown);
    removeEventListener('keyup', this.onKeyUp);
    removeEventListener('blur', this.onBlur);
    removeEventListener('gamepadconnected', this.onPadConnected);
    removeEventListener('gamepaddisconnected', this.onPadDisconnected);
    document.removeEventListener('visibilitychange', this.onVisibility);
    if (this.touchCapable) {
      this.host.removeEventListener('pointerdown', this.onPointerDown);
      this.host.removeEventListener('pointermove', this.onPointerMove);
      this.host.removeEventListener('pointerup', this.onPointerUp);
      this.host.removeEventListener('pointercancel', this.onPointerUp);
      this.host.removeEventListener('lostpointercapture', this.onPointerUp);
    }
    this.keys.clear();
  }
}
