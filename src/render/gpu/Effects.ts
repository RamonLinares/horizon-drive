import * as THREE from 'three';
import type { WebGPUDisplay } from './Display';
import type { Frame } from './Frame';
import { bind, buffer, F, sample, sampler, TextureCache, V } from './Resources';
import { DEPTH, HDR, shader } from './Pipelines';
import common from './common.wgsl?raw';
import effects from './effects.wgsl?raw';

const enum Kind { Contact, Skid, Sprite, Volume, Drops }
interface Layer {
  kind: Kind;
  mesh: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>;
  attributes?: THREE.InterleavedBuffer | THREE.BufferAttribute;
  version: number;
  count: number;
  offset: number;
  group: GPUBindGroup;
  data: GPUBuffer;
}

/** No second particle simulation. VehicleFX publishes the same interleaved
 * buffer to both graphics backends. Static rain cells are uploaded once. */
export class Effects {
  readonly ready: Promise<void>;
  private pipelines: GPURenderPipeline[] = [];
  private layout: GPUBindGroupLayout;
  private view: GPUBindGroupLayout;
  private camera!: GPUBindGroup;
  private layers: Layer[] = [];
  private uniforms: GPUBuffer;
  private values: Float32Array<ArrayBuffer>;
  private stride: number;

  constructor(private display: WebGPUDisplay) {
    const d = display.device;
    this.view = d.createBindGroupLayout({ entries: [buffer(0,V|F)] });
    this.layout = d.createBindGroupLayout({ entries: [
      buffer(0,V|F),buffer(1,V,'read-only-storage'),sample(2),sampler(3),
    ] });
    this.stride = Math.max(256,d.limits.minUniformBufferOffsetAlignment)/4;
    this.values = new Float32Array(this.stride*12);
    this.uniforms = d.createBuffer({ label:'Effect settings',size:this.values.byteLength,
      usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST });
    this.ready = this.compile();
  }

  private async compile() {
    const d = this.display.device;
    const module = await shader(d,'Vehicle effects',common+effects);
    const layout = d.createPipelineLayout({ bindGroupLayouts:[this.view,this.layout] });
    this.pipelines = await Promise.all(['Decal','Particle','Atmosphere','Raindrops'].map((label,i) => {
      const color: GPUBlendComponent = i === 0 ? { srcFactor:'dst',dstFactor:'zero' }
        : { srcFactor:'one',dstFactor:i === 2 ? 'one' : 'one-minus-src-alpha' };
      return d.createRenderPipelineAsync({
        label,layout,vertex:{ module,entryPoint:'effectsVS' },
        fragment:{ module,entryPoint:'effectsFS',targets:[
          {format:HDR,blend:{color,alpha:{srcFactor:'zero',dstFactor:'one'}}},
          {format:HDR,writeMask:0}, {format:'rgba8unorm',writeMask:0},
        ] },
        depthStencil:{ format:DEPTH,depthWriteEnabled:false,depthCompare:'greater-equal' },
      });
    }));
    this.display.info.programs.push(...this.pipelines);
  }

  attach(root: THREE.Object3D, frame: Frame, cache: TextureCache) {
    const device = this.display.device;
    this.camera = bind(device,this.view,'FX view',frame.binding());
    root.traverse(obj => {
      if (!('isMesh' in obj)) return;
      const mesh = obj as Layer['mesh'];
      const m = mesh.material, g = mesh.geometry;
      const a = g.attributes, u = m.uniforms;
      let kind: Kind;
      let attribute: THREE.BufferAttribute | THREE.InterleavedBufferAttribute | undefined;
      if (a.aHard) { kind=Kind.Contact; attribute=a.position; }
      else if (a.aBirth) { kind=Kind.Skid; attribute=a.position; }
      else if (a.aPos) { kind=Kind.Sprite; attribute=a.aPos; }
      else if (a.aCell) { kind=Kind.Volume; attribute=a.aCell; }
      else if (u.uDrop) kind=Kind.Drops;
      else return;
      const count = attribute ? attribute.count / (kind < Kind.Sprite ? 4 : 1) : 1;
      const attributes = attribute instanceof THREE.InterleavedBufferAttribute ? attribute.data : attribute;
      const data = device.createBuffer({ label:'VehicleFX stream',size:attributes?.array.byteLength ?? 4,
        usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST });
      const offset = this.layers.length*this.stride;
      const map = u.uMap?.value ?? u.uDrop?.value;
      const group = bind(device,this.layout,'Effect source',{buffer:this.uniforms,offset:offset*4,size:256},
        {buffer:data},map ? cache.get(map) : cache.white, kind===Kind.Skid ? cache.repeat : cache.clamp);
      this.layers.push({kind,mesh,attributes,version:-1,count,offset,group,data});
    });
    this.layers.sort((a,b) => a.mesh.renderOrder-b.mesh.renderOrder);
  }

  update() {
    const queue = this.display.device.queue, d = this.values;
    for (const layer of this.layers) {
      if (!layer.mesh.visible) continue;
      const { offset:o,mesh,kind,attributes } = layer;
      if (attributes && layer.version !== attributes.version) {
        const a = attributes.array;
        const bytes = a.buffer as ArrayBuffer;
        if (layer.version !== -1 && attributes.updateRanges.length) {
          for (const range of attributes.updateRanges) {
            queue.writeBuffer(layer.data,range.start*4,bytes,a.byteOffset+range.start*4,range.count*4);
          }
        } else queue.writeBuffer(layer.data,0,bytes,a.byteOffset,a.byteLength);
        layer.version = attributes.version;
        attributes.clearUpdateRanges();
      }
      const m = mesh.material, u = m.uniforms, flags = m.defines;
      d[o] = kind;
      d[o+1] = u.uTime?.value ?? 0;
      d[o+2] = u.uOpacity?.value ?? u.uIntensity?.value ?? 1;
      d[o+3] = flags.HD_VOL_PERIPHERY ? 2 : flags.HD_VOL_STREAK || flags.HD_STREAK ? 1 : 0;
      u.uWind?.value.toArray(d,o+4);
      u.uCurve?.value.toArray(d,o+8);
      (u.uLife ?? u.uNear)?.value.toArray(d,o+12);
      u.uLight?.value.toArray(d,o+16);
      (u.uColor ?? u.uRubber ?? u.uRim)?.value.toArray(d,o+20);
      (u.uColor2 ?? u.uCore)?.value.toArray(d,o+24);
      (u.uTint ?? u.uScuffColor)?.value.toArray(d,o+28);
      u.uBox?.value.toArray(d,o+32);
      u.uBox2?.value.toArray(d,o+36);
      u.uVel?.value.toArray(d,o+40);
      u.uAppVel?.value.toArray(d,o+44);
      u.uSize?.value.toArray(d,o+48);
      if (kind === Kind.Drops) { d[o+48] = u.uAspect.value; d[o+49] = u.uSpeed.value; }
      u.uSunColor?.value.toArray(d,o+52);
      u.uSkyColor?.value.toArray(d,o+56);
      u.uGroundColor?.value.toArray(d,o+60);
    }
    queue.writeBuffer(this.uniforms,0,d);
  }

  draw(pass: GPURenderPassEncoder) {
    const stats = this.display.info.render;
    pass.setBindGroup(0,this.camera);
    for (const l of this.layers) {
      if (!l.mesh.visible || !l.count) continue;
      const i = l.kind < Kind.Sprite ? 0 : l.kind === Kind.Sprite ? 1 : l.kind === Kind.Volume ? 2 : 3;
      pass.setPipeline(this.pipelines[i]);
      pass.setBindGroup(1,l.group);
      pass.draw(6,l.count);
      stats.calls++;
      stats.triangles += l.count*2;
    }
  }

  dispose() {
    for (const l of this.layers) l.data.destroy();
    this.layers.length = 0;
    this.uniforms.destroy();
  }
}
