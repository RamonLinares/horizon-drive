const NAMES = ['culling','nearSun','farSun','scene','highlights','bloom','temporal','present','reflection','screen'];
const FRAME_MS = 1000 / 60;

/** Timestamp queries are optional. Never force a queue fence/readback in a
 * running frame. Sample one in five frames (coprime with the shadow cadence)
 * and drop the sample if the previous one hasn't reached the CPU. */
export class Budget {
  private timestamps?: GPUQuerySet;
  private resolved?: GPUBuffer;
  private readback?: GPUBuffer;
  private writes: GPURenderPassTimestampWrites[] = [];
  private used = 0;
  private active = false;
  private pending = false;
  private readonly passes = new Float32Array(NAMES.length);
  private gpu = 0;
  private cpu = 0;
  private elapsed = 0;
  private slow = 0;
  private frames = 0;
  private steady = 0;
  private adaptive = true;
  private cooldown = 0;
  private consecutiveGPU = 0;
  private recentLate = 0;
  private bursts = 0;
  private samples = 0;
  // 0.1 ms bins, with a final bin for intervals of one second or more.
  // Keep the full maximum and mean even for very long GPU stalls.
  private histogram = new Uint32Array(10001);
  private invalid = 0;
  private recorded = 0;
  private sinceReset = 0;
  private overBudget = 0;
  private peakGPU = 0;
  private generation = 0;
  scale = 1;

  constructor(device: GPUDevice) {
    if (!device.features.has('timestamp-query')) return;
    const count = NAMES.length * 2;
    this.timestamps = device.createQuerySet({type:'timestamp',count});
    this.resolved = device.createBuffer({label:'GPU durations',size:count*8,
      usage: GPUBufferUsage.QUERY_RESOLVE | GPUBufferUsage.COPY_SRC});
    this.readback = device.createBuffer({label:'Frame timing',size:count*8,
      usage: GPUBufferUsage.COPY_DST | GPUBufferUsage.MAP_READ});
    this.writes = NAMES.map((_,i) => ({
      querySet:this.timestamps!,beginningOfPassWriteIndex:i*2,endOfPassWriteIndex:i*2+1,
    }));
  }

  resized(width: number, height: number) {
    // At 1080p the initial image is native. For a larger presentation
    // surface, start at approximately the same shaded pixel count.
    if (this.adaptive) this.scale = Math.min(1,Math.sqrt(2.1e6/(width*height)));
    this.cooldown = this.steady = this.slow = this.elapsed = this.frames = 0;
    this.consecutiveGPU = this.recentLate = 0;
  }

  resetMeasurements() {
    this.histogram.fill(0);
    this.bursts = 0;
    this.invalid = this.recorded = this.sinceReset = this.overBudget = this.peakGPU = 0;
    this.generation++;
  }

  private percentile(q: number) {
    let count = Math.ceil(this.recorded*q);
    for (let i=0; i<this.histogram.length; i++) {
      count -= this.histogram[i];
      if (count <= 0) return i*.1;
    }
    return 0;
  }

  setAdaptive(adaptive: boolean) {
    this.adaptive = adaptive;
    if (!adaptive) this.scale = 1;
    this.elapsed = this.slow = this.frames = this.steady = this.cooldown = 0;
    this.consecutiveGPU = this.recentLate = 0;
  }

  begin(frame: number) {
    this.active = !!this.timestamps && !this.pending && frame % 5 === 1;
    this.used = 0;
  }
  stamp = (index: number) => {
    if (!this.active) return undefined;
    this.used |= 1 << index;
    return this.writes[index];
  };
  shadowStamp = (index: number) => this.stamp(index+1);
  resolve(encoder: GPUCommandEncoder) {
    if (!this.active) return;
    encoder.resolveQuerySet(this.timestamps!,0,NAMES.length*2,this.resolved!,0);
    encoder.copyBufferToBuffer(this.resolved!,0,this.readback!,0,NAMES.length*16);
  }
  submitted(cpu: number) {
    this.cpu = this.cpu ? this.cpu*.94 + cpu*.06 : cpu;
    if (!this.active) return;
    const used = this.used, buffer = this.readback!, generation = this.generation;
    this.pending = true;
    buffer.mapAsync(GPUMapMode.READ).then(() => {
      const t = new BigUint64Array(buffer.getMappedRange());
      let first: bigint | undefined, end = 0n;
      let valid = true;
      for (let i = 0; i < NAMES.length; i++) {
        const a = t[i*2], b = t[i*2+1];
        const live = (used & (1 << i)) !== 0;
        const ms = live ? Number(b-a)*1e-6 : 0;
        if (live && b < a) valid = false;
        if (live && (first === undefined || a < first)) first = a;
        if (live && b > end) end = b;
        if (ms >= 0) this.passes[i] = this.passes[i]*.87 + Math.min(ms,100)*.13;
      }
      const elapsed = first !== undefined ? Number(end-first)*1e-6 : 0;
      if (valid && elapsed > 0) {
        // Only bound the controller input. A lone long stall should not
        // force the next few seconds down to minimum resolution.
        const cost = Math.min(42,elapsed);
        this.gpu = this.samples ? .83*this.gpu + .17*cost : cost;
        this.samples++;
        this.consecutiveGPU = elapsed > 15.65 && this.cooldown <= 0 ? this.consecutiveGPU+1 : 0;
        if (generation === this.generation) {
          this.histogram[Math.min(this.histogram.length-1,Math.round(elapsed*10))]++;
          this.recorded++;
          this.sinceReset += elapsed;
          if (elapsed > FRAME_MS) this.overBudget++;
          this.peakGPU = Math.max(this.peakGPU,elapsed);
        }
      } else if (generation === this.generation) this.invalid++;
      buffer.unmap();
    }).catch(() => {
      if (generation === this.generation) this.invalid++;
    }).finally(() => { this.pending = false; });
  }

  update(dt: number) {
    if (!this.adaptive || dt <= 0 || dt > .095) return;
    if (this.cooldown > 0) { this.cooldown -= dt; return; }
    const lateFrame = dt * 1000 > FRAME_MS * 1.15;
    // Protect the frame immediately after two slow GPU samples or a pair
    // of missed refreshes in six frames. Ignore a lone scheduling hitch.
    // 60 Hz presentation can already miss several frames in half a second.
    this.recentLate = ((this.recentLate << 1) | +lateFrame) & 63;
    if (this.consecutiveGPU >= 2 || (this.recentLate & (this.recentLate-1)) !== 0) {
      this.scale = Math.max(.65,this.scale * Math.max(.82,Math.sqrt(12.46/Math.max(15.65,this.gpu))));
      this.consecutiveGPU = this.recentLate = 0;
      this.steady = this.elapsed = this.frames = this.slow = 0;
      this.cooldown = .235;
      this.bursts++;
      return;
    }
    this.elapsed += dt;
    this.frames++;
    if (lateFrame) this.slow++;
    if (this.elapsed < .55 || this.frames < 10) return;
    const mean = this.elapsed * 1000 / this.frames;
    const late = this.slow / this.frames;
    this.elapsed = this.slow = this.frames = 0;
    // A render budget below the refresh interval leaves room for simulation
    // and browser compositing. Fall back to presentation cadence alone on
    // devices without timestamp queries.
    if (this.gpu > 14.1 || mean > 17.65 || late > .12) {
      const pressure = Math.max(this.gpu / 13.3, mean / FRAME_MS, 1.08);
      this.scale = Math.max(.65,this.scale * Math.max(.85,1/Math.sqrt(pressure)));
      this.cooldown = .3;
      this.consecutiveGPU = this.recentLate = 0;
      this.steady = 0;
    } else if (mean < 17.1 && late < .04 && this.gpu < 11.6) {
      if (++this.steady >= 3 && this.scale < 1) {
        this.scale = Math.min(1,this.scale + .04);
        this.steady = 0;
        this.cooldown = .5;
      }
    } else this.steady = 0;
  }
  metrics() {
    return {
      adaptive:this.adaptive, scale:+this.scale.toFixed(3), bursts:this.bursts,
      cpuMs:+this.cpu.toFixed(2),gpuMs:this.samples ? +this.gpu.toFixed(2) : null,
      invalidGpuSamples:this.invalid,
      gpuSamples:this.recorded ? {
        count:this.recorded, meanMs:+(this.sinceReset/this.recorded).toFixed(2),
        p95Ms:+this.percentile(.95).toFixed(1),p99Ms:+this.percentile(.99).toFixed(1),
        maxMs:+this.peakGPU.toFixed(2), overBudget:this.overBudget,
      } : null,
      passes:this.samples ? Object.fromEntries(NAMES.map((name,i) => [name,+this.passes[i].toFixed(2)])) : null,
    };
  }
  dispose() {
    this.timestamps?.destroy(); this.resolved?.destroy(); this.readback?.destroy();
  }
}
