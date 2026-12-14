import * as THREE from 'three';
import type { WebGPUDisplay } from './Display';

export const V = GPUShaderStage.VERTEX;
export const F = GPUShaderStage.FRAGMENT;
export const C = GPUShaderStage.COMPUTE;
export const sample = (binding: number, visibility = F, sampleType: GPUTextureSampleType = 'float',
  viewDimension: GPUTextureViewDimension = '2d'): GPUBindGroupLayoutEntry =>
  ({ binding, visibility, texture: { sampleType, viewDimension } });
export const sampler = (binding: number, type: GPUSamplerBindingType = 'filtering',
  visibility = F): GPUBindGroupLayoutEntry => ({ binding, visibility, sampler: { type } });
export const buffer = (binding: number, visibility: number, type: GPUBufferBindingType = 'uniform'): GPUBindGroupLayoutEntry =>
  ({ binding, visibility, buffer: { type } });

export function bind(device: GPUDevice, layout: GPUBindGroupLayout, label: string,
  ...resources: GPUBindingResource[]) {
  return device.createBindGroup({ label, layout, entries: resources.map((resource, binding) => ({ binding, resource })) });
}

export function upload(device: GPUDevice, label: string, data: ArrayBufferView, usage: GPUBufferUsageFlags) {
  const size = Math.max(4, Math.ceil(data.byteLength / 4) * 4);
  const buffer = device.createBuffer({ label, size, usage, mappedAtCreation: true });
  new Uint8Array(buffer.getMappedRange()).set(new Uint8Array(data.buffer, data.byteOffset, data.byteLength));
  buffer.unmap();
  return buffer;
}

export const fullscreen = /* wgsl */ `
struct Quad {
  @builtin(position) pos: vec4f,
  @location(0) uv: vec2f,
}
@vertex fn quad(@builtin(vertex_index) id: u32) -> Quad {
  let uv = vec2f(f32((id << 1u) & 2u), f32(id & 2u));
  return Quad(vec4f(uv * vec2f(2, -2) + vec2f(-1, 1), 0, 1), uv);
}
`;

/** Reuse the game's procedural canvases, including atlas orientation, alpha,
 * and sRGB decoding. The mip chain is filtered in linear light on the GPU. */
export class TextureCache {
  readonly repeat: GPUSampler;
  readonly clamp: GPUSampler;
  readonly road: GPUSampler;
  readonly white: GPUTextureView;
  readonly normal: GPUTextureView;
  readonly orm: GPUTextureView;
  private views = new Map<THREE.Texture, GPUTextureView>();
  private filters = new Map<GPUTextureFormat, GPURenderPipeline>();
  private pending: GPUCommandEncoder | null = null;
  private readonly device: GPUDevice;
  private readonly downsample: GPUShaderModule;
  private readonly textures: GPUTexture[] = [];

  constructor(private readonly display: WebGPUDisplay) {
    const device = this.device = display.device;
    const linear: GPUSamplerDescriptor = {
      minFilter: 'linear', magFilter: 'linear', mipmapFilter: 'linear',
    };
    this.clamp = device.createSampler(linear);
    this.repeat = device.createSampler({ ...linear, addressModeU: 'repeat', addressModeV: 'repeat' });
    this.road = device.createSampler({ ...linear, addressModeU: 'repeat', addressModeV: 'repeat', maxAnisotropy: 8 });
    this.downsample = device.createShaderModule({ label: 'Linear mip filter', code: fullscreen + /* wgsl */ `
      @group(0) @binding(0) var source: texture_2d<f32>;
      @group(0) @binding(1) var linear: sampler;
      @fragment fn reduce(in: Quad) -> @location(0) vec4f {
        return textureSampleLevel(source, linear, in.uv, 0.0);
      }
    ` });
    this.white = this.pixel(255, 255, 255);
    this.normal = this.pixel(128, 128, 255);
    this.orm = this.pixel(255, 255, 0);
  }

  private pixel(r: number, g: number, b: number) {
    return this.get(new THREE.DataTexture(new Uint8Array([r, g, b, 255]), 1, 1));
  }

  get(map: THREE.Texture): GPUTextureView {
    const cached = this.views.get(map);
    if (cached) return cached;
    const { device } = this;
    const image = map.image as HTMLCanvasElement | { width: number; height: number; data: ArrayBufferView };
    const { width, height } = image;
    const single = map.format === THREE.RedFormat;
    const format: GPUTextureFormat = single ? (map.type === THREE.FloatType ? 'r32float' : 'r8unorm')
      : map.colorSpace === THREE.SRGBColorSpace ? 'rgba8unorm-srgb' : 'rgba8unorm';
    const mips = !single && map.generateMipmaps ? 1 + Math.floor(Math.log2(Math.max(width, height))) : 1;
    const size = { width, height };
    const texture = device.createTexture({
      label: map.name || 'Procedural surface', size, format, mipLevelCount: mips,
      usage: GPUTextureUsage.TEXTURE_BINDING | GPUTextureUsage.COPY_DST
        | (single ? 0 : GPUTextureUsage.RENDER_ATTACHMENT),
    });
    this.textures.push(texture);
    this.display.info.memory.textures = this.textures.length;
    if ('data' in image) {
      const row = image.data.byteLength / height;
      const bytes = new Uint8Array(image.data.buffer as ArrayBuffer, image.data.byteOffset, image.data.byteLength);
      device.queue.writeTexture({ texture }, bytes, { bytesPerRow: row }, size);
    } else {
      device.queue.copyExternalImageToTexture({ source: image, flipY: map.flipY }, { texture }, size);
    }
    if (mips > 1) this.mipChain(texture);
    const view = texture.createView();
    this.views.set(map, view);
    return view;
  }

  private mipChain(texture: GPUTexture) {
    const { device } = this;
    const encoder = this.pending ??= device.createCommandEncoder({ label: 'Prefilter procedural textures' });
    let pipeline = this.filters.get(texture.format);
    if (!pipeline) {
      const module = this.downsample;
      pipeline = device.createRenderPipeline({
        label: 'Downsample ' + texture.format, layout: 'auto',
        vertex: { module, entryPoint: 'quad' },
        fragment: { module, entryPoint: 'reduce', targets: [{ format: texture.format }] },
      });
      this.filters.set(texture.format, pipeline);
    }
    let previous = texture.createView({ baseMipLevel: 0, mipLevelCount: 1 });
    for (let i = 1; i < texture.mipLevelCount; ++i) {
      const view = texture.createView({ baseMipLevel: i, mipLevelCount: 1 });
      const pass = encoder.beginRenderPass({ colorAttachments: [{ view, loadOp: 'clear', storeOp: 'store' }] });
      pass.setPipeline(pipeline);
      pass.setBindGroup(0, bind(device, pipeline.getBindGroupLayout(0), 'Filter source', previous, this.clamp));
      pass.draw(3);
      pass.end();
      previous = view;
    }
  }

  flush() {
    if (this.pending) {
      this.device.queue.submit([this.pending.finish()]);
      this.pending = null;
    }
  }

  dispose() {
    for (const texture of this.textures) texture.destroy();
    this.views.clear();
    this.textures.length = 0;
  }
}
