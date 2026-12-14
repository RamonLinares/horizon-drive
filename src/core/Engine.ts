import * as THREE from 'three';
import type { EventBus, EventName, GameContext, QualitySettings } from './types';
import { clamp } from './types';

export function createEventBus(): EventBus {
  const map = new Map<EventName, Set<(p?: any) => void>>();
  return {
    on(name, fn) {
      let s = map.get(name);
      if (!s) map.set(name, (s = new Set()));
      s.add(fn);
      return () => s!.delete(fn);
    },
    emit(name, payload) {
      const s = map.get(name);
      if (!s) return;
      for (const fn of s) fn(payload);
    },
  };
}

export function detectQuality(): QualitySettings {
  const dpr = window.devicePixelRatio || 1;
  const mobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
  const cores = (navigator as any).hardwareConcurrency ?? 4;
  const mem = (navigator as any).deviceMemory ?? 8;

  // Probe the GL implementation for a coarse tier.
  let tier: QualitySettings['tier'] = 'high';
  try {
    const c = document.createElement('canvas');
    const gl = c.getContext('webgl2') as WebGL2RenderingContext | null;
    if (!gl) tier = 'low';
    else {
      const dbg = gl.getExtension('WEBGL_debug_renderer_info');
      const r = dbg ? String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL)) : '';
      const isSoftware = /swiftshader|basic render|software/i.test(r);
      const isApple = /apple/i.test(r);
      if (isSoftware) tier = 'low';
      else if (mobile) tier = 'medium';
      else if (isApple || cores >= 8) tier = 'ultra';
    }
  } catch {
    tier = 'medium';
  }
  if (cores <= 4 || mem <= 4) tier = tier === 'ultra' ? 'high' : 'medium';

  const presets: Record<QualitySettings['tier'], QualitySettings> = {
    low: {
      maxPixelRatio: 1, shadowMapSize: 1024, shadowCascades: 2, shadowDistance: 140,
      ssao: false, bloom: true, motionBlur: false, depthOfField: false,
      grassDensity: 0, treeDensity: 0.35, terrainDetail: 0.5, anisotropy: 2, tier: 'low',
    },
    medium: {
      maxPixelRatio: 1.5, shadowMapSize: 1536, shadowCascades: 3, shadowDistance: 220,
      ssao: false, bloom: true, motionBlur: true, depthOfField: false,
      grassDensity: 30000, treeDensity: 0.6, terrainDetail: 0.75, anisotropy: 4, tier: 'medium',
    },
    high: {
      maxPixelRatio: 1.75, shadowMapSize: 2048, shadowCascades: 3, shadowDistance: 320,
      ssao: true, bloom: true, motionBlur: true, depthOfField: true,
      grassDensity: 90000, treeDensity: 1, terrainDetail: 1, anisotropy: 8, tier: 'high',
    },
    ultra: {
      // Three cascades leave a texture unit free on 16-sampler GPUs.
      // Keep near-texel density by reducing the far extent proportionally.
      maxPixelRatio: 2, shadowMapSize: 2048, shadowCascades: 3, shadowDistance: 320,
      ssao: true, bloom: true, motionBlur: true, depthOfField: true,
      grassDensity: 180000, treeDensity: 1.35, terrainDetail: 1, anisotropy: 16, tier: 'ultra',
    },
  };
  const q = presets[tier];
  q.maxPixelRatio = Math.min(q.maxPixelRatio, dpr);
  return q;
}

/**
 * Fixed-step physics accumulator + variable-rate render loop.
 * Physics runs at PHYSICS_HZ so tyre forces stay stable regardless of frame rate;
 * the visual transform is interpolated between the last two physics states.
 */
export const PHYSICS_HZ = 120;
const PHYSICS_DT = 1 / PHYSICS_HZ;
const MAX_SUBSTEPS = 8;

export class Loop {
  private raf = 0;
  private last = 0;
  private acc = 0;
  private running = false;
  /** Interpolation alpha between previous and current physics state. */
  alpha = 0;

  constructor(
    private readonly fixed: (dt: number, endMs: number) => void,
    private readonly frame: (dt: number, alpha: number) => void,
  ) {}

  start() {
    if (this.running) return;
    this.running = true;
    this.last = performance.now();
    const tick = (now: number) => {
      this.raf = requestAnimationFrame(tick);
      const raw = (now - this.last) / 1000;
      this.last = now;
      const dt = clamp(raw, 0, 0.1);
      this.acc += dt;
      // Timestamp each tick on the same timeline as keyboard events. If a
      // hitch overflows the budget, keep the most recent slice of input.
      const skipped = Math.max(0, this.acc - MAX_SUBSTEPS * PHYSICS_DT);
      let steps = 0;
      while (this.acc >= PHYSICS_DT && steps < MAX_SUBSTEPS) {
        this.acc -= PHYSICS_DT;
        this.fixed(PHYSICS_DT, now - (this.acc - skipped) * 1000);
        steps++;
      }
      if (steps === MAX_SUBSTEPS) this.acc = 0; // don't accumulate debt on a hitch
      this.alpha = this.acc / PHYSICS_DT;
      this.frame(dt, this.alpha);
    };
    this.raf = requestAnimationFrame(tick);
  }

  stop() {
    this.running = false;
    cancelAnimationFrame(this.raf);
  }
}

/** Sample elapsed time rather than waiting for 60 slow frames. A locked
 * 60 Hz display can recover resolution, with a longer window on the way up. */
export class PerfGovernor {
  private elapsed = 0;
  private frames = 0;
  private cooldown = 0.6;
  fps = 60;
  scale = 1;

  constructor(public minScale = 0.62) {}

  update(dt: number): boolean {
    if (dt <= 0) return false;
    if (this.cooldown > 0) {
      this.cooldown -= dt;
      return false;
    }
    this.elapsed += dt;
    this.frames++;
    if (this.elapsed < 1 || this.frames < 12) return false;
    this.fps = this.frames / this.elapsed;
    if (this.fps >= 44 && this.elapsed < 3) return false;
    this.frames = this.elapsed = 0;
    const previous = this.scale;
    if (this.fps < 44) {
      this.scale = Math.max(this.minScale, this.scale - (this.fps < 32 ? 0.18 : 0.08));
    } else if (this.fps >= 57) {
      this.scale = Math.min(1, this.scale + 0.05);
    }
    if (previous === this.scale) return false;
    this.cooldown = 1;
    return true;
  }
}

export function boot(status: (msg: string, pct: number) => void) {
  return status;
}

export type { GameContext };
export { THREE };
