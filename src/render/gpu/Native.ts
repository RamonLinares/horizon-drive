import type { GameContext, IPostFX, QualitySettings } from '../../core/types';
import { requestDisplay, type WebGPUDisplay } from './Display';
import { Pipelines } from './Pipelines';
import { World, type RenderWorld } from './World';
import { Resolve } from './Resolve';
import { Budget } from './Budget';
import { Effects } from './Effects';

/** Request the adapter and compile in parallel with the circuit picker and
 * the terrain worker. No canvas is mounted until initialization succeeds. */
export async function prepareNative(quality: QualitySettings) {
  const display = await requestDisplay(quality);
  if (!display) return null;
  try {
    const pipes = new Pipelines(display);
    const resolve = new Resolve(display);
    const effects = new Effects(display);
    await Promise.all([pipes.ready,resolve.ready,effects.ready]);
    return {
      display,
      create(ctx: GameContext, sources: RenderWorld) {
        return new Native(ctx,display,pipes,resolve,effects,sources);
      },
    };
  } catch (error) {
    display.dispose();
    throw error;
  }
}

class Native implements IPostFX {
  readonly backend = 'webgpu';
  readonly gpuName: string;
  private world: World;
  private budget: Budget;
  private width = 0;
  private height = 0;
  private internalWidth = 0;
  private internalHeight = 0;
  private disposed = false;

  constructor(private ctx: GameContext, private display: WebGPUDisplay, pipes: Pipelines,
    private resolve: Resolve, effects: Effects, sources: RenderWorld) {
    this.gpuName = display.name;
    this.budget = new Budget(display.device);
    this.world = new World(ctx,display,pipes,sources,effects);
    this.setSize(display.domElement.width,display.domElement.height);
  }

  async warmUp() {
    this.render(0);
    // Boot only. This catches the first real render within the validation
    // scope before dismissing the overlay. No per-frame GPU waits.
    await this.display.device.queue.onSubmittedWorkDone();
    this.world.frame.reset = true;
  }
  setSize(w: number, h: number) {
    if (w === this.width && h === this.height) return;
    this.budget.resized(w,h);
    this.width = w;
    this.height = h;
    this.resolve.setSize(w,h,this.world.frame);
  }
  resetMeasurements() { this.budget.resetMeasurements(); }
  setAdaptive(active: boolean) { this.budget.setAdaptive(active); }
  update(dt: number, ctx: GameContext) {
    if (!ctx.paused && ctx.frame > 24) this.budget.update(dt);
  }
  render(dt: number) {
    if (this.disposed) return;
    const start = performance.now();
    const { display, budget, world, resolve } = this;
    const { device } = display;
    const stats = display.info.render;
    stats.calls = stats.lines = stats.triangles = 0;
    const width = this.internalWidth = Math.max(1,Math.round(this.width*budget.scale));
    const height = this.internalHeight = Math.max(1,Math.round(this.height*budget.scale));
    world.frame.update(width,height,this.width,this.height,dt);
    world.prepare();
    budget.begin(world.frame.serial);
    const encoder = device.createCommandEncoder({ label:'Horizon Drive frame' });
    world.scenery.cull(encoder,budget.stamp(0));
    world.shadows(encoder,budget.shadowStamp);
    if (world.frame.probeFaces) world.reflect(encoder,budget.stamp(8));
    const pass = resolve.scene(encoder,width,height,budget.stamp(3));
    world.draw(pass);
    pass.end();
    resolve.finish(encoder,budget.stamp);
    budget.resolve(encoder);
    const sample = world.frame.serial % 23 === 1 && world.scenery.sample(encoder);
    device.queue.submit([encoder.finish()]);
    if (sample) world.scenery.collect();
    if (!this.ctx.paused) world.stream.prefetch();
    budget.submitted(performance.now()-start);
  }

  metrics() {
    const { stream,scenery } = this.world;
    return {
      ...this.budget.metrics(), internal:[this.internalWidth,this.internalHeight],
      visiblePlants:scenery.visibleInstances, plants:scenery.candidates, geometryMB:stream.megabytes,
      peakGeometryMB:stream.peakMB, prefetched:stream.prefetched, predictedHits:stream.predictedHits,
      demand:stream.demand, evicted:stream.evicted,
    };
  }

  dispose() {
    if (this.disposed) return;
    this.disposed = true;
    this.resolve.dispose();
    this.world.dispose();
    this.budget.dispose();
    this.display.dispose();
  }
}
