import type { AssistLevel } from '../core/assists';
import { clamp, damp, smoothstep, type IRoadNetwork, type RoadSample } from '../core/types';

// Speeds and distances in SI. The lateral budget leaves headroom for braking
// and late turn-in. Sport uses the preview for a cue only.
const PREVIEW = {
  novice: { lateral: 7.6, decel: 7.8, reserve: 0.5, maxBrake: 0.6 },
  casual: { lateral: 9.2, decel: 7.1, reserve: 0.35, maxBrake: 0.36 },
  sport:  { lateral: 11.6, decel: 9.0, reserve: 0.24, maxBrake: 0 },
};

const STEP = 4;
const GRAVITY = 9.81;

/** Longitudinal assistance only. Never sets direction, gear or positive power. */
export class CornerAssist {
  /** Applied on top of the driver's pedals. */
  throttleScale = 1;
  brake = 0;
  /** Bend speed in m/s, zero while there is no useful cue. */
  targetSpeed = 0;
  direction = 0;
  private refresh = 0;
  private limit = Infinity;
  private apex = 0;
  private turn = 0;

  constructor(private readonly sample: RoadSample) {}

  reset(): void {
    this.throttleScale = 1;
    this.brake = this.targetSpeed = this.direction = this.refresh = 0;
    this.limit = Infinity;
    this.apex = this.turn = 0;
  }

  update(dt: number, level: Exclude<AssistLevel, 'simulation'>, road: IRoadNetwork,
         here: RoadSample, s: number, speed: number, rain: number): void {
    const profile = PREVIEW[level];
    this.refresh -= dt;
    if (this.refresh <= 0) {
      this.refresh = 1 / 20;
      const grip = 1 - 0.32 * rain;
      const decel = profile.decel * grip;
      const margin = speed * profile.reserve + 2;
      const horizon = Math.min(road.length * 0.5, 720, (speed + 6) ** 2 / (2 * decel) + margin + 15);
      const point = this.sample;
      let best = Infinity;
      this.apex = this.turn = 0;
      // Look through a sweeper to a tighter corner beyond it. At each point
      // solve v_now² = v_corner² + 2·a·distance + 2·g·Δheight and keep the
      // most restrictive result. sampleAt wraps over the start/finish line.
      for (let distance = 0; distance <= horizon; distance += STEP) {
        road.sampleAt(s + distance, point);
        const curvature = Math.abs(point.curvature);
        if (curvature < 0.0007) continue;
        const sign = Math.sign(point.curvature);
        const lateral = profile.lateral * grip + GRAVITY * point.banking * sign;
        // On a narrow fast sweeper, leave time for a keyboard correction
        // before a missed turn-in carries the car all the way to the verge.
        const ideal = Math.sqrt(Math.max(8 * 8, lateral / curvature));
        const narrow = 1 - smoothstep(3.75, 6, point.halfWidth);
        const apex = ideal - Math.max(0, ideal - 50) * narrow * 0.52;
        const apex2 = apex * apex;
        const run = Math.max(0, distance - margin);
        const height = clamp(point.position.y - here.position.y, -0.15 * run, 0.15 * run);
        const limit2 = apex2 + 2 * (decel * run + GRAVITY * height);
        if (limit2 < best) {
          best = limit2;
          this.apex = apex;
          this.turn = sign;
        }
      }
      this.limit = Math.sqrt(best);
    }

    const excess = speed - this.limit;
    const show = excess > (this.targetSpeed ? -4 : -2.5);
    this.targetSpeed = show ? this.apex : 0;
    this.direction = show ? this.turn : 0;
    if (!profile.maxBrake) return;

    // Lift before braking, then blend pressure in as the gap closes. Fade
    // both out promptly on exit so holding the accelerator remains natural.
    const lift = smoothstep(level === 'novice' ? -3 : -1.7, 0.1, excess);
    const pressure = clamp(excess * 0.19, 0, profile.maxBrake);
    this.throttleScale = damp(this.throttleScale, 1 - lift, 16, dt);
    this.brake = damp(this.brake, pressure, pressure > this.brake ? 15 : 22, dt);
    if (this.brake < 0.002) this.brake = 0;
    if (this.throttleScale > 0.998) this.throttleScale = 1;
  }
}
