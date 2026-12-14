import { DataTexture, RedFormat } from 'three';
import type { Scatter } from '../../world/Scatter';
import type { WebGPUDisplay } from './Display';
import type { Frame } from './Frame';
import type { Geometry, GeometryStream } from './Geometry';
import type { Materials, Surface } from './Materials';
import { Pipe, type Pipelines } from './Pipelines';
import { bind, upload } from './Resources';

// Main camera, two sun cascades and the active reflection face(s). Each
// list reserves enough space for every candidate, even after a camera cut.
const LISTS = 4;
interface Draw {
  geo: Geometry;
  surface: Surface;
  offset: number;
  command: number;
  casts: boolean;
  reflects: boolean;
  shadow: Pipe;
}

/** The CPU uploads one array per species at boot. Visibility, individual
 * tree LOD and draw counts are selected on the GPU each frame. Branches,
 * bark and leaves of a tree share a single compacted instance list. */
export class Scenery {
  readonly matrices: GPUBuffer;
  readonly canopy: DataTexture;
  private runs: GPUBuffer;
  private groups = 0;
  private visible: GPUBuffer;
  private commands: GPUBuffer;
  private clear: GPUBuffer;
  private readback: GPUBuffer;
  private pending = false;
  private bindings: GPUBindGroup;
  private draws: Draw[] = [];
  private sampledTris = new Float64Array(LISTS);
  visibleInstances = 0;
  readonly candidates: number;

  constructor(private display: WebGPUDisplay, private pipes: Pipelines, frame: Frame,
    scatter: Scatter, materials: Materials, stream: GeometryStream, extent: number) {
    const device = display.device;
    const source = scatter.takeRenderSources();
    this.canopy = canopyDensity(source,extent);
    const offsets = new Map<Float32Array, number>();
    let total = 0, capacity = 0;
    for (const layer of source) {
      const m = layer.matrices;
      if (!offsets.has(m)) {
        offsets.set(m, total);
        total += m.length / 16;
      }
      capacity += m.length / 16;
      this.groups += Math.ceil(m.length / (16*64));
    }
    const matrices = new Float32Array(Math.max(1,total) * 16);
    for (const [source, start] of offsets) matrices.set(source, start * 16);
    this.candidates = total;
    this.matrices = upload(device, 'Species transforms', matrices, GPUBufferUsage.STORAGE);
    const runs = new Uint32Array(12 * Math.max(1,this.groups));
    const floats = new Float32Array(runs.buffer);
    let dst = 0, run = 0;
    for (const layer of source) {
      const start = offsets.get(layer.matrices)!;
      const count = layer.matrices.length / 16;
      const end = start + count;
      const firstDraw = this.draws.length;
      let radius = .3;
      // Near and far casts use one canopy apiece. The L1 trunks are
      // complete, including on the palms whose crowns consist of cards.
      const first = layer.meshes[0];
      const name = first.name;
      const patch = scatter.renderSettings(Array.isArray(first.material) ? first.material[0] : first.material);
      const proxy = name.includes('.l1.');
      const reflects = proxy || name.startsWith('rock') || name.startsWith('bush');
      const casts = layer.meshes.some(mesh => mesh.castShadow);
      for (const mesh of layer.meshes) {
        const g = mesh.geometry;
        if (!g.boundingSphere) g.computeBoundingSphere();
        radius = Math.max(radius, g.boundingSphere!.center.length() + g.boundingSphere!.radius);
        const geo = stream.get(g, mesh.name, true);
        const surface = materials.get(Array.isArray(mesh.material) ? mesh.material[0] : mesh.material, mesh, false);
        this.draws.push({
          geo, surface, offset: dst * 4, command: this.draws.length * 20,
          reflects, casts: mesh.castShadow || mesh.name.endsWith('.l0.bark'), shadow: surface.material.alphaTest > 0 ? Pipe.LeafShadow : Pipe.TreeShadow,
        });
      }
      for (let i = start; i < end; i += 64) {
        runs[run] = i; runs[run+1] = end; runs[run+2] = dst; runs[run+3] = firstDraw;
        floats[run+4] = layer.near; floats[run+5] = layer.range;
        runs[run+6] = layer.meshes.length | (+casts << 8) | (+reflects << 9) | (+proxy << 10) |
          (+name.includes('.l0.') << 11);
        floats[run+7] = radius;
        // Adjacent levels use the very same overlap interval. Group
        // membership and dither thresholds are computed per plant.
        floats[run+8] = patch?.fadeIn0 ?? -2;
        floats[run+9] = patch?.fadeIn1 ?? -1;
        floats[run+10] = patch?.fadeOut0 ?? layer.range-1;
        floats[run+11] = patch?.fadeOut1 ?? layer.range;
        run += 12;
      }
      dst += count;
    }
    this.runs = upload(device,'LOD runs',runs,GPUBufferUsage.STORAGE);
    const stride = 5 * Math.max(1,this.draws.length);
    const commands = new Uint32Array(stride * LISTS);
    for (let i=0;i<LISTS;i++) {
      for (const draw of this.draws) commands[i*stride + draw.command/4] = draw.geo.count;
    }
    this.clear = upload(device,'Indirect templates',commands,GPUBufferUsage.COPY_SRC);
    this.commands = device.createBuffer({ label: 'Scenery draws', size: commands.byteLength,
      usage: GPUBufferUsage.INDIRECT | GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST | GPUBufferUsage.COPY_SRC });
    this.visible = device.createBuffer({ label: 'Visible plant IDs', size: Math.max(1,capacity) * 4 * LISTS,
      usage: GPUBufferUsage.STORAGE | GPUBufferUsage.VERTEX });
    this.bindings = bind(device,pipes.cull.getBindGroupLayout(0),'Visibility inputs',
      frame.binding(), { buffer: this.matrices }, { buffer: this.runs },
      { buffer: this.visible }, { buffer: this.commands });
    this.readback = device.createBuffer({ label: 'Sampled scenery stats', size: commands.byteLength,
      usage: GPUBufferUsage.MAP_READ | GPUBufferUsage.COPY_DST });
  }

  cull(encoder: GPUCommandEncoder, times?: GPUComputePassTimestampWrites) {
    encoder.copyBufferToBuffer(this.clear,0,this.commands,0,this.commands.size);
    const pass = encoder.beginComputePass({ label: 'Scenery visibility', timestampWrites: times });
    pass.setPipeline(this.pipes.cull);
    pass.setBindGroup(0,this.bindings);
    pass.dispatchWorkgroups(this.groups);
    pass.end();
  }

  draw(pass: GPURenderPassEncoder, list: number) {
    const probe = list === 3, shadow = list === 1 || list === 2;
    const base = (this.visible.size / LISTS) * list;
    const commands = (this.commands.size / LISTS) * list;
    const stats = this.display.info.render;
    let last = -1;
    for (const draw of this.draws) {
      if ((shadow && !draw.casts) || (probe && !draw.reflects)) continue;
      const key = probe ? Pipe.ProbeTrees : shadow ? draw.shadow : Pipe.Foliage;
      if (key !== last) pass.setPipeline(this.pipes.render[last = key]);
      pass.setBindGroup(1,draw.surface.group);
      draw.geo.bind(pass);
      pass.setVertexBuffer(1,this.visible,base + draw.offset);
      pass.drawIndexedIndirect(this.commands,commands + draw.command);
      stats.calls++;
    }
    stats.triangles += this.sampledTris[list];
  }

  /** Diagnostics are asynchronous. Draws never wait for the visibility count. */
  sample(encoder: GPUCommandEncoder) {
    if (this.pending) return false;
    encoder.copyBufferToBuffer(this.commands,0,this.readback,0,this.readback.size);
    this.pending = true;
    return true;
  }
  collect() {
    this.readback.mapAsync(GPUMapMode.READ).then(() => {
      const data = new Uint32Array(this.readback.getMappedRange());
      this.sampledTris.fill(0);
      this.visibleInstances = 0;
      let previous = -1;
      for (let list=0;list<LISTS;list++) {
        const base = list * data.length / LISTS;
        for (const draw of this.draws) {
          if (list === 3 ? !draw.reflects : list > 0 && !draw.casts) continue;
          const count = data[base + draw.command/4 + 1];
          if (list === 0 && previous !== draw.offset) this.visibleInstances += count;
          previous = draw.offset;
          this.sampledTris[list] += count * draw.geo.count / 3;
        }
      }
      this.readback.unmap();
    }).catch(() => { /* Device loss also cancels outstanding maps. */ }).finally(() => { this.pending = false; });
  }
  dispose() {
    this.canopy.dispose();
    this.matrices.destroy(); this.runs.destroy(); this.visible.destroy();
    this.clear.destroy(); this.commands.destroy(); this.readback.destroy();
  }
}
/** A small, static cover map anchors the forest beyond the live cascades.
 * Use just one LOD per tree. A smooth, overlapping footprint conserves the
 * difference between an isolated sapling and a mature stand. */
function canopyDensity(layers: ReturnType<Scatter['takeRenderSources']>, extent: number) {
  const size = 1536, scale = size/(2*extent), field = new Uint8Array(size*size);
  for (const {meshes,matrices:m} of layers) {
    if (!meshes[0]?.name.includes('.billboard')) continue;
    const g = meshes[0].geometry;
    if (!g.boundingBox) g.computeBoundingBox();
    const box = g.boundingBox!;
    const span = Math.max(box.max.x-box.min.x,box.max.z-box.min.z);
    const width = Math.min(7,Math.max(3,span*.68)) * scale;
    for (let i=0; i<m.length; i+=16) {
      const px = m[i+12]*scale + (size-1)*.5;
      const py = m[i+14]*scale + (size-1)*.5;
      const radius = Math.max(1.02,Math.min(5,width*Math.hypot(m[i],m[i+1],m[i+2])));
      const inverse = 1/(radius*radius);
      const x0 = Math.max(0,Math.ceil(px-radius)), x1 = Math.min(size-1,Math.floor(px+radius));
      const y0 = Math.max(0,Math.ceil(py-radius)), y1 = Math.min(size-1,Math.floor(py+radius));
      for (let y=y0; y<=y1; y++) for (let x=x0; x<=x1; x++) {
        const d2 = ((x-px)**2+(y-py)**2)*inverse;
        if (d2 >= 1) continue;
        const k = x+y*size;
        field[k] += (255-field[k])*(1-d2)*.94;
      }
    }
  }
  const cover = new DataTexture(field,size,size,RedFormat);
  cover.name = 'Canopy coverage';
  return cover;
}
