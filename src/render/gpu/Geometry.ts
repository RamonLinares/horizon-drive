import * as THREE from 'three';
import type { GameContext, RoadSample } from '../../core/types';
import type { WebGPUDisplay } from './Display';
import { upload } from './Resources';

// The same input layout is shared by hero parts, road ribbons, LOD tiles,
// scenery and shadow passes. The last vec4 carries family-specific attributes.
export const vertex: GPUVertexBufferLayout = {
  arrayStride: 48, attributes: [
    { shaderLocation: 0, offset: 0, format: 'float32x3' },
    { shaderLocation: 1, offset: 12, format: 'float32x3' },
    { shaderLocation: 2, offset: 24, format: 'float32x2' },
    { shaderLocation: 3, offset: 32, format: 'float32x4' },
  ],
};

export class Geometry {
  readonly positions: GPUBuffer;
  readonly indices: GPUBuffer;
  readonly format: GPUIndexFormat;
  readonly count: number;
  readonly bytes: number;
  lastUsed = 0;
  pinned = false;

  private mapped?: Float32Array<ArrayBuffer>;
  private cursor = 0;
  predicted = false;

  constructor(device: GPUDevice, geometry: THREE.BufferGeometry, name: string) {
    const p = geometry.attributes.position;
    const size = p.count * vertex.arrayStride;
    this.positions = device.createBuffer({ label: name, size, usage: GPUBufferUsage.VERTEX, mappedAtCreation: true });
    this.mapped = new Float32Array(this.positions.getMappedRange());
    let index = geometry.index?.array;
    if (!index) {
      index = p.count < 65536 ? new Uint16Array(p.count) : new Uint32Array(p.count);
      for (let i = 0; i < p.count; i++) index[i] = i;
    }
    if (!(index instanceof Uint32Array || index instanceof Uint16Array)) index = new Uint32Array(index);
    this.indices = upload(device, name + ' indices', index, GPUBufferUsage.INDEX);
    this.count = index.length;
    this.format = index instanceof Uint16Array ? 'uint16' : 'uint32';
    this.bytes = size + this.indices.size;
  }

  /** Keep a large upload mapped across frames until complete. A visible
   * sector finishes synchronously before it can enter a render pass. */
  fill(geometry: THREE.BufferGeometry, vertices = Infinity): boolean {
    const data = this.mapped;
    if (!data) return true;
    const { position: p, normal: n, uv, color, aRoad: road, aMark: turn, aKerb, aVerge, aWind, aSkirt } = geometry.attributes;
    const edge = aKerb ?? aVerge;
    const end = Math.min(p.count,this.cursor+vertices);
    for (let i = this.cursor, t = i*12; i < end; i++, t += 12) {
      data[t] = p.getX(i); data[t+1] = p.getY(i); data[t+2] = p.getZ(i);
      data[t+3] = n?.getX(i) ?? 0; data[t+4] = n?.getY(i) ?? 1; data[t+5] = n?.getZ(i) ?? 0;
      data[t+6] = uv?.getX(i) ?? 0; data[t+7] = uv?.getY(i) ?? 0;
      if (road) {
        data[t+8] = road.getX(i); data[t+9] = road.getY(i); data[t+10] = road.getW(i);
        data[t+11] = turn ? turn.getX(i) * (1 + turn.getY(i)) : 0;
      } else if (edge) {
        data[t+8] = edge.getX(i); data[t+9] = edge.getY(i);
      } else {
        data[t+8] = color?.getX(i) ?? 1; data[t+9] = color?.getY(i) ?? 1; data[t+10] = color?.getZ(i) ?? 1;
        data[t+11] = aWind ? aWind.getX(i) : aSkirt ? aSkirt.getX(i) : color?.itemSize === 4 ? color.getW(i) : 1;
      }
    }
    this.cursor = end;
    if (end < p.count) return false;
    this.positions.unmap();
    this.mapped = undefined;
    return true;
  }
  bind(pass: GPURenderPassEncoder) {
    pass.setVertexBuffer(0, this.positions);
    pass.setIndexBuffer(this.indices, this.format);
  }
  dispose() {
    this.positions.destroy();
    this.indices.destroy();
  }
}

interface Sector {
  source: THREE.BufferGeometry;
  bounds: THREE.Sphere;
  name: string;
  bytes: number;
}

const MiB = 1024*1024;
const VERTICES_PER_UPLOAD = 16384;

/** Geometry remains authoritative on the CPU. Upload only the opening vista
 * at boot, then follow the spline (including bends) in the direction of travel.
 * A camera cut always has an immediate demand path, with no placeholder frame. */
export class GeometryStream {
  private cache = new Map<THREE.BufferGeometry, Geometry>();
  private sectors: Sector[] = [];
  private readonly ahead: RoadSample = {
    position: new THREE.Vector3(), tangent: new THREE.Vector3(), right: new THREE.Vector3(),
    halfWidth: 0, banking: 0, curvature: 0, distance: 0,
  };
  private readonly approach = new THREE.Vector3();
  private readonly forward = new THREE.Vector3();
  private readonly nearHeading = new THREE.Vector3();
  private readonly delta = new THREE.Vector3();
  private readonly previous = new THREE.Vector3(Infinity,Infinity,Infinity);
  private readonly capacity: number;
  private pending?: Sector;
  private used = 0;
  private fixed = 0;
  private emptyUntil = 0;
  private peak = 0;
  prefetched = 0;
  evicted = 0;
  demand = 0;
  predictedHits = 0;
  get megabytes() { return Math.round(this.used / MiB); }
  get peakMB() { return Math.round(this.peak / MiB); }

  constructor(private ctx: GameContext, private display: WebGPUDisplay) {
    // Limit only the moving window. The player's mesh, rivals, shared
    // terrain grids and species templates cannot be evicted. Charging these
    // twice forced the whole harbour front to be reloaded on every lap.
    this.capacity = (ctx.quality.tier === 'ultra' ? 96 : ctx.quality.tier === 'high' ? 72 : 48) * MiB;
  }

  register(source: THREE.BufferGeometry, bounds: THREE.Sphere, name: string) {
    // Some buildings and their simplified shadow casters share a buffer.
    const sector = this.sectors.find(s => s.source === source);
    if (sector) { sector.bounds.union(bounds); return; }
    const vertices = source.attributes.position.count;
    const bytes = vertices*vertex.arrayStride + (source.index?.array.byteLength ?? vertices*(vertices < 65536 ? 2 : 4));
    this.sectors.push({ source, bounds:bounds.clone(), name, bytes });
  }

  private allocate(source: THREE.BufferGeometry, name: string) {
    const geo = new Geometry(this.display.device,source,name);
    this.cache.set(source,geo);
    this.used += geo.bytes;
    this.peak = Math.max(this.peak,this.used);
    this.display.info.memory.geometries = this.cache.size;
    return geo;
  }

  get(source: THREE.BufferGeometry, name: string, pin = false) {
    let geo = this.cache.get(source);
    if (!geo || this.pending?.source === source) {
      geo ??= this.allocate(source,name);
      geo.fill(source);
      if (this.pending?.source === source) this.pending = undefined;
      if (!pin && this.ctx.frame > 1) this.demand++;
    }
    if (pin && !geo.pinned) {
      geo.pinned = true;
      this.fixed += geo.bytes;
    }
    if (geo.predicted) { geo.predicted = false; this.predictedHits++; }
    geo.lastUsed = this.ctx.time;
    return geo;
  }

  private reclaim() {
    // A cold sector must be both out of view for several seconds AND far
    // from the car. Never free geometry just because the budget is full.
    let oldest: Sector | undefined;
    let cutoff = this.ctx.time-10;
    for (const s of this.sectors) {
      const g = this.cache.get(s.source);
      if (!g || g.pinned || s === this.pending || g.lastUsed >= cutoff ||
          s.bounds.distanceToPoint(this.ctx.physics.position) < 280) continue;
      cutoff = g.lastUsed;
      oldest = s;
    }
    if (!oldest) return;
    const geo = this.cache.get(oldest.source)!;
    this.cache.delete(oldest.source);
    this.used -= geo.bytes;
    geo.dispose();
    this.evicted++;
    this.display.info.memory.geometries = this.cache.size;
  }

  private predict() {
    const {ctx} = this, car = ctx.physics, position = car.position;
    // The race distance stops at the finish line. Use the actual car when
    // reversing, recovering from a spin or exploring beyond the finish.
    let s = ctx.race.state.lapProgress*ctx.road.length;
    ctx.road.sampleAt(s,this.ahead);
    if (this.ahead.position.distanceToSquared(position) > 40*40) {
      s = ctx.road.projectPoint(position.x,position.z).s;
      ctx.road.sampleAt(s,this.ahead);
    }
    const speed = car.telemetry.speedAbs;
    const heading = speed > 1 ? car.velocity : this.forward.set(0,0,1).applyQuaternion(car.quaternion);
    const direction = heading.dot(this.ahead.tangent) < 0 ? -1 : 1;
    const lead = Math.min(780,110+speed*8);
    ctx.road.sampleAt(s + lead*.36*direction,this.ahead);
    this.approach.copy(this.ahead.position);
    this.nearHeading.copy(this.ahead.tangent).multiplyScalar(direction);
    ctx.road.sampleAt(s + lead*direction,this.ahead);
    ctx.camera.getWorldDirection(this.forward);
    let next: Sector | undefined;
    // The grid camera sweeps to the car before the lights go out.
    // Its closing view can expose a distant hill while the car is at rest.
    let best = ctx.race.state.phase === 'countdown' ? 635 : Math.min(880,310+speed*10);
    // Looking through a bend can expose a whole hillside well beyond
    // the local corridor. Test the current bearing and the tangents at
    // both future stations, with a margin for the chase camera swing.
    const cosLimit = Math.cos(Math.min(1.48,
      Math.atan(ctx.camera.aspect/ctx.camera.projectionMatrix.elements[5]) + .29));
    const available = this.capacity - (this.used-this.fixed);
    for (const item of this.sectors) {
      if (item.bytes > available || this.cache.has(item.source)) continue;
      const b = item.bounds;
      const along = this.delta.subVectors(b.center,position).dot(this.forward);
      const range = this.delta.length();
      const close = range + (along < -b.radius ? 185 : 15);
      const crossing = this.delta.subVectors(b.center,this.approach).length();
      const nearSight = this.delta.dot(this.nearHeading) + b.radius > crossing * cosLimit;
      const far = this.delta.subVectors(b.center,this.ahead.position).length();
      const farSight = this.delta.dot(this.ahead.tangent)*direction + b.radius > far * cosLimit;
      let distance = Math.min(close,crossing,far+70)-b.radius;
      if (along+b.radius > range*cosLimit || nearSight || farSight) {
        distance = Math.min(distance, 109 + .178*Math.max(0,range-b.radius));
      }
      if (distance < best) { best = distance; next = item; }
    }
    return next;
  }

  prefetch() {
    const { ctx } = this;
    if (ctx.frame === 0 || !this.sectors.length) return;
    if (this.used-this.fixed > this.capacity && ctx.frame%12 === 0) this.reclaim();
    if (!this.pending) {
      if (ctx.frame < this.emptyUntil && this.previous.distanceToSquared(ctx.physics.position) < 625) return;
      this.previous.copy(ctx.physics.position);
      const sector = this.predict();
      if (!sector) { this.emptyUntil = ctx.frame+16; return; }
      this.pending = sector;
      this.allocate(sector.source,sector.name);
    }
    const {source} = this.pending;
    const g = this.cache.get(source)!;
    if (g.fill(source,VERTICES_PER_UPLOAD)) {
      g.lastUsed = ctx.time;
      g.predicted = true;
      this.pending = undefined;
      this.prefetched++;
    }
  }

  dispose() {
    for (const geo of this.cache.values()) geo.dispose();
    this.cache.clear();
    this.pending = undefined;
    this.sectors.length = 0;
  }
}
