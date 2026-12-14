import type { Vector2 } from 'three';
import type { QualitySettings } from '../../core/types';
import { applyResolution } from '../Renderer';

/** Owns the presentation surface. Internal shading resolution belongs to the
 * temporal resolve, so changing it never clears or stretches the swapchain. */
export class WebGPUDisplay {
  readonly domElement = document.createElement('canvas');
  readonly context: GPUCanvasContext;
  readonly capabilities = { getMaxAnisotropy: () => 16 };
  readonly info = {
    render: { calls: 0, triangles: 0, lines: 0 },
    memory: { geometries: 0, textures: 0 },
    programs: [] as GPUPipelineBase[],
  };
  toneMappingExposure = 1;
  disposed = false;
  private ratio = 1;
  private width = 0;
  private height = 0;

  constructor(
    readonly device: GPUDevice, readonly format: GPUTextureFormat, readonly name: string,
    private quality: QualitySettings,
  ) {
    const context = this.domElement.getContext('webgpu');
    if (!context || !('configure' in context)) throw Error('WebGPU canvas unavailable');
    this.context = context;
    this.domElement.style.display = 'block';
    this.fit();
    context.configure({ device, format, alphaMode: 'opaque' });
  }

  /** The resolve can present a sharper image on Retina while limiting
   * internal shading independently. Leave the WebGL budget unchanged. */
  fit() {
    applyResolution(this,this.quality,1,this.quality.tier === 'ultra' ? 3.2e6 : 2.1e6);
  }

  dispose() {
    if (this.disposed) return;
    this.disposed = true;
    this.context.unconfigure();
    this.device.destroy();
  }

  getPixelRatio() { return this.ratio; }
  setPixelRatio(ratio: number) {
    this.ratio = ratio;
    if (this.width) this.setSize(this.width, this.height);
  }
  getSize(out: Vector2) { return out.set(this.width, this.height); }
  setSize(width: number, height: number, _updateStyle = false) {
    this.width = width;
    this.height = height;
    const max = this.device.limits.maxTextureDimension2D;
    const w = Math.max(1, Math.min(max, Math.floor(width * this.ratio)));
    const h = Math.max(1, Math.min(max, Math.floor(height * this.ratio)));
    if (this.domElement.width !== w) this.domElement.width = w;
    if (this.domElement.height !== h) this.domElement.height = h;
  }
  getDrawingBufferSize(out: Vector2) { return out.set(this.domElement.width, this.domElement.height); }
}

export async function requestDisplay(quality: QualitySettings): Promise<WebGPUDisplay | null> {
  const adapter = await navigator.gpu.requestAdapter({ powerPreference: 'high-performance' });
  if (!adapter || adapter.info?.isFallbackAdapter) return null;
  const info = adapter.info;
  const name = info?.description || [info?.vendor, info?.architecture].filter(Boolean).join(' ') || 'WebGPU';
  const requiredFeatures: GPUFeatureName[] = [];
  if (adapter.features.has('timestamp-query')) requiredFeatures.push('timestamp-query');
  const device = await adapter.requestDevice({ label: 'Horizon Drive', requiredFeatures });
  try {
    return new WebGPUDisplay(device, navigator.gpu.getPreferredCanvasFormat(), name, quality);
  } catch (error) {
    device.destroy();
    throw error;
  }
}
