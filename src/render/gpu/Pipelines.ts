import common from './common.wgsl?raw';
import world from './world.wgsl?raw';
import light from './light.wgsl?raw';
import ground from './ground.wgsl?raw';
import road from './road.wgsl?raw';
import cull from './cull.wgsl?raw';
import { buffer, C, F, fullscreen, sample, sampler, V } from './Resources';
import { vertex } from './Geometry';
import type { WebGPUDisplay } from './Display';

const ids: GPUVertexBufferLayout = {
  arrayStride: 4, stepMode: 'instance', attributes: [{ shaderLocation: 4, offset: 0, format: 'uint32' }],
};
export const HDR: GPUTextureFormat = 'rgba16float';
export const DEPTH: GPUTextureFormat = 'depth32float';
export const enum Pipe {
  Opaque, TwoSided, Mirrored, Line, Glass, GlassFront, Additive,
  Road, Kerb, Verge, Terrain, Water, Foliage, Sky,
  Probe, ProbeRoad, ProbeTerrain, ProbeTrees,
  Shadow, CutoutShadow, GroundShadow, TreeShadow, LeafShadow,
}
export async function shader(device: GPUDevice, label: string, code: string) {
  const module = device.createShaderModule({ label, code });
  const result = await module.getCompilationInfo();
  const errors = result.messages.filter(m => m.type === 'error');
  if (errors.length) {
    const lines = code.split('\n');
    throw Error(label + '\n' + errors.slice(0,8).map(m => m.lineNum + ': ' + m.message +
      '\n  ' + lines[m.lineNum-1]).join('\n'));
  }
  return module;
}

export class Pipelines {
  readonly view: GPUBindGroupLayout;
  readonly surface: GPUBindGroupLayout;
  readonly fields: GPUBindGroupLayout;
  readonly lighting: GPUBindGroupLayout;
  readonly render: GPURenderPipeline[] = [];
  cull!: GPUComputePipeline;
  readonly ready: Promise<void>;

  constructor(private display: WebGPUDisplay) {
    const d = display.device;
    this.view = d.createBindGroupLayout({ label: 'Camera and instance streams', entries: [
      buffer(0,V|F), buffer(1,V,'read-only-storage'), buffer(2,V,'read-only-storage'),
    ] });
    this.surface = d.createBindGroupLayout({ label: 'Surface', entries: [
      buffer(0,V|F), sample(1), sample(2), sample(3), sampler(4),
    ] });
    this.fields = d.createBindGroupLayout({ label: 'Height, biome and surface fields', entries: [
      sample(0,V,'unfilterable-float'), sample(1,V,'unfilterable-float'),
      sample(2), sample(3), sample(4), sample(5), sample(6), sample(7), sample(8), sampler(9), sampler(10), sample(11), sample(12), sample(13),
    ] });
    this.lighting = d.createBindGroupLayout({ label: 'Light and shadow', entries: [
      sample(0,F,'depth','2d-array'), sampler(1,'comparison'), sample(2), sample(3,F,'float','2d-array'),
    ] });
    this.ready = this.compile();
  }

  private async compile() {
    const device = this.display.device;
    const [main, plants] = await Promise.all([
      shader(device, 'Forward shading', [common, fullscreen, world, light, ground, road].join('\n')),
      shader(device, 'Visibility', common + cull),
    ]);
    const views = [this.view,this.surface,this.fields];
    const layout = device.createPipelineLayout({ bindGroupLayouts: [...views,this.lighting] });
    const depthLayout = device.createPipelineLayout({ bindGroupLayouts: views });
    const tasks: Promise<void>[] = [];
    const make = (key: Pipe, label: string, vs: string, fs: string | null, faces: GPUCullMode = 'back') => {
      const shadow = key >= Pipe.Shadow;
      const probe = key >= Pipe.Probe && key < Pipe.Shadow;
      const transparent = key === Pipe.Glass || key === Pipe.GlassFront || key === Pipe.Additive || key === Pipe.Line;
      const sky = key === Pipe.Sky;
      const blend: GPUBlendState | undefined = transparent ? {
        color: { srcFactor: 'src-alpha', dstFactor: key === Pipe.Additive ? 'one' : 'one-minus-src-alpha' },
        alpha: { srcFactor: 'one', dstFactor: 'one-minus-src-alpha' },
      } : undefined;
      const targets: GPUColorTargetState[] = shadow ? [] : probe ? [{format:HDR}] : [
        { format: HDR, blend }, { format: HDR, writeMask: transparent ? 0 : 0xf },
        { format: 'rgba8unorm', writeMask: transparent ? 0 : 0xf },
      ];
      tasks.push(device.createRenderPipelineAsync({
        label, layout: shadow || probe ? depthLayout : layout,
        vertex: { module: main, entryPoint: vs, buffers: sky ? [] : vs === 'plantVS' ? [vertex,ids] : [vertex] },
        primitive: { topology: key === Pipe.Line ? 'line-list' : 'triangle-list',
          cullMode: sky ? 'none' : faces, frontFace: key === Pipe.Mirrored ? 'cw' : 'ccw' },
        depthStencil: {
          format: DEPTH, depthCompare: shadow ? 'less' : sky ? 'greater-equal' : 'greater',
          depthWriteEnabled: !transparent && !sky, depthBias: shadow ? 1 : 0, depthBiasSlopeScale: shadow ? 1.15 : 0,
        },
        fragment: fs ? { module: main, entryPoint: fs, targets } : undefined,
      }).then(p => { this.render[key] = p; }));
    };
    make(Pipe.Opaque, 'Solid', 'modelVS','modelFS');
    make(Pipe.TwoSided, 'Two-sided', 'modelVS','modelFS','none');
    make(Pipe.Mirrored, 'Mirrored wheels', 'modelVS','modelFS');
    make(Pipe.Line, 'Catenaries', 'modelVS','modelFS','none');
    make(Pipe.Glass, 'Transparent', 'modelVS','modelFS','none');
    make(Pipe.GlassFront, 'Single-layer glass', 'modelVS','modelFS');
    make(Pipe.Additive, 'Lamp glows', 'modelVS','modelFS','none');
    make(Pipe.Road, 'Tarmac', 'roadVS','tarmacFS');
    make(Pipe.Kerb, 'Kerbs', 'roadVS','kerbFS');
    make(Pipe.Verge, 'Verges', 'roadVS','vergeFS');
    make(Pipe.Terrain, 'Landscape', 'terrainVS','terrainFS');
    make(Pipe.Water, 'Harbour', 'modelVS','waterFS');
    make(Pipe.Foliage, 'Vegetation', 'plantVS','modelFS','none');
    make(Pipe.Sky, 'Sky', 'quad','skyFS');
    make(Pipe.Probe, 'Reflection scenery', 'modelVS','probeFS','none');
    make(Pipe.ProbeRoad, 'Reflection road', 'roadVS','probeRoadFS');
    make(Pipe.ProbeTerrain, 'Reflection terrain', 'terrainVS','probeTerrainFS');
    make(Pipe.ProbeTrees, 'Reflection canopy', 'plantVS','probeFS','none');
    make(Pipe.Shadow, 'Cast', 'modelVS',null,'none');
    make(Pipe.CutoutShadow, 'Cutout cast', 'modelVS','alphaShadow','none');
    make(Pipe.GroundShadow, 'Terrain cast', 'terrainVS',null);
    make(Pipe.TreeShadow, 'Tree cast', 'plantVS',null,'none');
    make(Pipe.LeafShadow, 'Leaves cast', 'plantVS','alphaShadow','none');
    tasks.push(device.createComputePipelineAsync({
      label: 'Compact scenery', layout: 'auto', compute: { module: plants, entryPoint: 'compact' },
    }).then(p => { this.cull = p; }));
    await Promise.all(tasks);
    this.display.info.programs.push(...this.render, this.cull);
  }
}
