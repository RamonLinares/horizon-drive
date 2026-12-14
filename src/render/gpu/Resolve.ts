import type { WebGPUDisplay } from './Display';
import type { Frame } from './Frame';
import { HDR, DEPTH, shader } from './Pipelines';
import { fullscreen } from './Resources';
import common from './common.wgsl?raw';
import post from './resolve.wgsl?raw';

function group(device: GPUDevice, pipeline: GPURenderPipeline, ...resources: (GPUBindingResource | null)[]) {
  const entries: GPUBindGroupEntry[] = [];
  resources.forEach((resource,binding) => { if (resource) entries.push({binding,resource}); });
  return device.createBindGroup({ layout: pipeline.getBindGroupLayout(0), entries });
}

export class Resolve {
  readonly ready: Promise<void>;
  private pipelines: GPURenderPipeline[] = [];
  private device: GPUDevice;
  private linear: GPUSampler;
  private resources: GPUTexture[] = [];
  private w = 0;
  private h = 0;
  private color!: GPUTextureView;
  private vectors!: GPUTextureView;
  private depth!: GPUTextureView;
  private surface!: GPUTextureView;
  private screen!: GPUTextureView;
  private bloom!: GPUTextureView;
  private blurred!: GPUTextureView;
  private history: GPUTextureView[] = [];
  private groups: GPUBindGroup[] = [];
  private index = 0;

  constructor(private display: WebGPUDisplay) {
    this.device = display.device;
    this.linear = this.device.createSampler({ minFilter:'linear',magFilter:'linear' });
    this.ready = this.compile();
  }

  private async compile() {
    const module = await shader(this.device,'Temporal reconstruction',common+fullscreen+post);
    const entries = ['bloomFS','blurFS','resolveFS','presentFS','screenFS'];
    this.pipelines = await Promise.all(entries.map((entryPoint,i) => this.device.createRenderPipelineAsync({
      label: entryPoint, layout:'auto',
      vertex:{ module,entryPoint:'quad' },
      fragment:{ module,entryPoint, targets:[{ format:i===3 ? this.display.format : HDR }] },
    })));
    this.display.info.programs.push(...this.pipelines);
  }

  private target(label: string, width: number, height: number, format: GPUTextureFormat = HDR) {
    const tex = this.device.createTexture({ label,size:[width,height],format,
      usage: GPUTextureUsage.RENDER_ATTACHMENT | GPUTextureUsage.TEXTURE_BINDING });
    this.resources.push(tex);
    return tex.createView();
  }

  /** Reallocate only for a real output resize. Budget adjustments change the
   * viewport. Both full-resolution histories survive, including on Retina. */
  setSize(width: number, height: number, frame: Frame) {
    if (this.w === width && this.h === height) return;
    this.dispose();
    this.w = width;
    this.h = height;
    this.index = 0;
    frame.reset = true;
    const d = this.device, p = this.pipelines, linear = this.linear, view = frame.binding();
    this.color = this.target('Scene HDR',width,height);
    this.vectors = this.target('Previous position and depth',width,height);
    this.surface = this.target('Normal and film',width,height,'rgba8unorm');
    this.screen = this.target('Local occlusion and reflections',Math.ceil(width/2),Math.ceil(height/2));
    this.depth = this.target('Reversed depth',width,height,DEPTH);
    this.bloom = this.target('Bright pass',Math.ceil(width/4),Math.ceil(height/4));
    this.blurred = this.target('Bloom',Math.ceil(width/8),Math.ceil(height/8));
    this.history = [this.target('History A',width,height), this.target('History B',width,height)];
    this.groups[0] = group(d,p[0],view,this.color,linear);
    this.groups[6] = group(d,p[4],view,this.color,linear,null,this.depth,null,null,this.surface);
    this.groups[1] = group(d,p[1],null,this.bloom,linear);
    for (let i=0; i<2; i++) {
      this.groups[2+i] = group(d,p[2],view,this.color,linear,this.vectors,this.depth,this.history[1-i],null,null,this.screen);
      this.groups[4+i] = group(d,p[3],view,this.history[i],linear,this.vectors,null,null,this.blurred);
    }
  }

  scene(encoder: GPUCommandEncoder, width: number, height: number, times?: GPURenderPassTimestampWrites) {
    const pass = encoder.beginRenderPass({
      label:'World',timestampWrites:times,
      colorAttachments: [
        { view:this.color,loadOp:'clear',storeOp:'store' },
        { view:this.vectors,loadOp:'clear',storeOp:'store' },
        { view:this.surface,loadOp:'clear',storeOp:'store' },
      ],
      depthStencilAttachment:{ view:this.depth,depthClearValue:0,depthLoadOp:'clear',depthStoreOp:'store' },
    });
    pass.setViewport(0,0,width,height,0,1);
    pass.setScissorRect(0,0,width,height);
    return pass;
  }

  private pass(encoder: GPUCommandEncoder, index: number, view: GPUTextureView, group: number,
    timestampWrites?: GPURenderPassTimestampWrites) {
    const pipeline = this.pipelines[index];
    const pass = encoder.beginRenderPass({
      label:pipeline.label, timestampWrites, colorAttachments:[{view,loadOp:'clear',storeOp:'store'}],
    });
    pass.setPipeline(pipeline);
    pass.setBindGroup(0,this.groups[group]);
    pass.draw(3);
    pass.end();
  }
  finish(encoder: GPUCommandEncoder, stamps: (index: number) => GPURenderPassTimestampWrites | undefined) {
    const i = this.index;
    this.pass(encoder,0,this.bloom,0,stamps(4));
    this.pass(encoder,1,this.blurred,1,stamps(5));
    this.pass(encoder,4,this.screen,6,stamps(9));
    this.pass(encoder,2,this.history[i],2+i,stamps(6));
    this.pass(encoder,3,this.display.context.getCurrentTexture().createView(),4+i,stamps(7));
    this.display.info.render.calls += 5;
    this.display.info.render.triangles += 5;
    this.index = 1-i;
  }

  dispose() {
    for (const texture of this.resources) texture.destroy();
    this.resources.length = 0;
    this.groups.length = this.history.length = 0;
  }
}
