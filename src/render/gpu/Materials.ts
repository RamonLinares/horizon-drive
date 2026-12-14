import * as THREE from 'three';
import { propShader } from '../../world/Props';
import type { Scatter } from '../../world/Scatter';
import { textures, type SurfaceName } from '../../core/Textures';
import { bind, TextureCache } from './Resources';

// These flags mirror the inputs in world.wgsl. All instances sharing a
// material reuse one binding, including multi-material cars and road chunks.
const enum Style {
  VertexColor = 1, Unlit = 2, Mapped = 4, Normal = 8, ORM = 16, Paint = 32, Glass = 64,
  Tail = 128, EmissiveMap = 256, Wind = 512, Billboard = 1024, Leaves = 2048,
  Flag = 4096, Rotor = 8192, People = 16384, Car = 32768, Cutout = 65536, Outcrop = 131072, Mirror = 262144, SideMirror = 524288,
  Hedge = 1048576, Shrink = 2097152, Dissolve = 4194304, Wire = 8388608,
}
const roadMaps: Record<string, SurfaceName> = { tarmac: 'asphalt', kerb: 'kerb', verge: 'gravel' };

export interface Surface {
  material: THREE.MeshPhysicalMaterial;
  group: GPUBindGroup;
  offset: number;
  id: number;
  flags: number;
  tile: number;
  mappedRoughness: boolean;
  mappedMetal: boolean;
  mappedAO: boolean;
  retro?: { value: number };
}

/** One uniform upload also covers animated lights, brake intensity, changing
 * wetness, cockpit glass opacity and colour changes on restart. */
export class Materials {
  private all = new Map<THREE.Material, Surface>();
  private stride: number;
  private data: Float32Array<ArrayBuffer>;
  private buffer: GPUBuffer;

  constructor(private device: GPUDevice, private cache: TextureCache, private layout: GPUBindGroupLayout, private scatter: Scatter) {
    this.stride = Math.max(192, device.limits.minUniformBufferOffsetAlignment) / 4;
    this.data = new Float32Array(this.stride * 512);
    this.buffer = device.createBuffer({ label: 'Materials', size: this.data.byteLength,
      usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST });
  }

  get(source: THREE.Material, mesh: THREE.Object3D, car: boolean): Surface {
    const found = this.all.get(source);
    if (found) return found;
    const prop = propShader(source);
    const m = (prop?.source ?? source) as THREE.MeshPhysicalMaterial;
    const key = m.name || mesh.name;
    const kit = roadMaps[key] ? textures.surface(roadMaps[key]) : null;
    const map = kit?.map ?? m.map;
    const normal = kit?.normalMap ?? m.normalMap;
    const orm = kit?.ormMap ?? m.roughnessMap ?? m.metalnessMap ?? m.aoMap;
    const index = this.all.size;
    const offset = this.stride * index;
    if (offset >= this.data.length) throw Error('Material table exhausted');
    const { cache } = this;
    let flags = (m.vertexColors ? Style.VertexColor : 0) | (map ? Style.Mapped : 0) |
      (normal ? Style.Normal : 0) | (orm ? Style.ORM : 0) | (m.emissiveMap ? Style.EmissiveMap : 0);
    if (m.type === 'MeshBasicMaterial' || m.type === 'LineBasicMaterial') flags |= Style.Unlit;
    if (car) {
      flags |= Style.Car;
      if (key === 'rivalPaint' || (m.clearcoat > 0.6 && m.metalness > 0.5 && !map)) flags |= Style.Paint;
      if (m.transparent && !(flags & Style.Unlit)) flags |= Style.Glass;
      if (key === 'rivalTailLamp') flags |= Style.Tail;
      if (key === 'cockpit.rear') flags |= Style.Mirror;
      if (key === 'cockpit.side') flags |= Style.SideMirror;
    }
    if (m.alphaTest > 0) flags |= Style.Cutout;
    if (key === 'sc.rock') flags |= Style.Outcrop;
    const plant = this.scatter.renderSettings(m);
    if (plant) {
      if (plant.windMul || plant.warp || plant.shrink) flags |= Style.Wind;
      if (plant.family !== 'solid') flags |= Style.Leaves;
      if (key.includes('billboard')) flags |= Style.Billboard;
      this.data.set([
        plant.fadeIn0,plant.fadeIn1,plant.fadeOut0,plant.fadeOut1,
        plant.windMul, plant.warp ?? 0,+plant.shrink,plant.dryBias ?? 0,
        ...plant.dry, plant.translucency,
        plant.leafVariant ? 1 : plant.coniferVariant ? 2 : 0, plant.leafDetail ?? 0,
        plant.leafDetailScale ?? 1, plant.flattenUp,
      ], offset+24);
    }
    if (key === 'props.hedge') {
      flags |= Style.Leaves | Style.Hedge;
      this.data.set([.48,0,1.04,.97,.56],offset+35);
    }
    if (prop?.fade) {
      const { mode, start, end } = prop.fade;
      flags |= mode === 'shrink' ? Style.Shrink : mode === 'wire' ? Style.Wire : Style.Dissolve;
      this.data.set([start,end],offset+24);
    }
    this.data[offset+40] = prop?.retro?.power ?? 0;
    if (key === 'props.flag') flags |= Style.Flag;
    if (key.includes('turbineRotors')) flags |= Style.Rotor;
    if (key === 'props.crowd') flags |= Style.People;

    const surface: Surface = {
      material: m, offset, id: index, flags, retro: prop?.retro?.gain, tile: kit?.tileMetres || 1,
      mappedMetal: !!(m.metalnessMap || kit), mappedRoughness: !!(m.roughnessMap || kit),
      mappedAO: !!(m.aoMap || kit),
      group: bind(this.device, this.layout, key || 'Body material',
        { buffer: this.buffer, offset: offset * 4, size: 192 },
        map ? cache.get(map) : cache.white, normal ? cache.get(normal) : cache.normal,
        orm ? cache.get(orm) : cache.orm,
        map?.wrapS === THREE.ClampToEdgeWrapping ? cache.clamp : kit ? cache.road : cache.repeat,
      ),
    };
    // Each fade and depth variant owns its own uniform offset, even
    // when several of them read the same live base material.
    this.all.set(source, surface);
    return surface;
  }

  update() {
    const d = this.data;
    for (const s of this.all.values()) {
      const o = s.offset, m = s.material, c = m.color, e = m.emissive;
      d[o] = c?.r ?? 1; d[o+1] = c?.g ?? 1; d[o+2] = c?.b ?? 1; d[o+3] = m.opacity;
      d[o+4] = m.roughness ?? 1; d[o+5] = m.metalness ?? 0;
      d[o+6] = m.clearcoat ?? 0; d[o+7] = m.clearcoatRoughness ?? 0;
      d[o+8] = e ? e.r * m.emissiveIntensity : 0;
      d[o+9] = e ? e.g * m.emissiveIntensity : 0;
      d[o+10] = e ? e.b * m.emissiveIntensity : 0;
      d[o+11] = m.alphaTest;
      d[o+12] = s.flags; d[o+13] = s.tile;
      d[o+14] = m.normalScale?.x ?? 1; d[o+15] = m.normalScale?.y ?? 1;
      d[o+16] = m.map?.repeat.x ?? 1; d[o+17] = m.map?.repeat.y ?? 1;
      d[o+18] = m.map?.offset.x ?? 0; d[o+19] = m.map?.offset.y ?? 0;
      d[o+20] = s.mappedAO ? 1 : 0; d[o+21] = s.mappedRoughness ? 1 : 0;
      d[o+22] = s.mappedMetal ? 1 : 0; d[o+23] = m.polygonOffset ? m.polygonOffsetUnits : 0;
      d[o+41] = s.retro?.value ?? 0;
    }
    this.device.queue.writeBuffer(this.buffer, 0, d, 0, this.all.size * this.stride);
  }

  dispose() { this.buffer.destroy(); this.all.clear(); }
}
