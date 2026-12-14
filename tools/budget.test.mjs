// Run with Node 22.18+ using node --test tools/budget.test.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Budget } from '../src/render/gpu/Budget.ts';

const untimed = () => new Budget({features:new Set()});
function frames(budget, hz, count) {
  for (let i=0; i<count; i++) budget.update(1/hz);
}

test('Starts at native 1080p and a bounded internal resolution on Retina', () => {
  const b = untimed();
  b.resized(1920,1080);
  assert.equal(b.scale,1);
  b.resized(2268,1350);
  assert.ok(Math.abs((2268*1350*b.scale**2)-2.1e6)<1);
  frames(b,60,1200);
  assert.equal(b.scale,1);
  assert.equal(b.metrics().gpuSamples,null);
  b.dispose();
});

test('Two missed refreshes lower cost before the long averaging window', () => {
  const b = untimed();
  b.update(.5); // background gap
  frames(b,30,1);
  frames(b,60,4);
  assert.equal(b.scale,1);
  frames(b,30,1);
  assert.ok(b.scale < .95);
  frames(b,30,500);
  assert.equal(b.scale,.65);
  frames(b,60,20);
  assert.equal(b.scale,.65); // no oscillation immediately after recovery
  frames(b,60,1800);
  assert.equal(b.scale,1);
});

test('A single hitch and high refresh displays keep full resolution', () => {
  const b = untimed();
  for (const hz of [60,90,120,144]) {
    frames(b,hz,90);
    frames(b,30,1);
    frames(b,hz,140);
    assert.equal(b.scale,1);
  }
  assert.equal(b.metrics().bursts,0);
});

test('A diagnostic pin survives sustained load and window changes', () => {
  const b = untimed();
  b.setAdaptive(false);
  b.resized(2268,1350);
  frames(b,24,200);
  assert.equal(b.scale,1);
  b.setAdaptive(true);
  frames(b,24,100);
  assert.ok(b.scale<1);
});

test('Sample duration covers overlapping passes once and omits unused slots', async t => {
  // Mock only WebGPU buffer mapping. The real device and shader cases live
  // in rendercheck.mjs and racebench.mjs.
  if (!globalThis.GPUBufferUsage) {
    globalThis.GPUBufferUsage={QUERY_RESOLVE:1,COPY_SRC:2,COPY_DST:4,MAP_READ:8};
    t.after(()=>delete globalThis.GPUBufferUsage);
  }
  if (!globalThis.GPUMapMode) {
    globalThis.GPUMapMode={READ:1};
    t.after(()=>delete globalThis.GPUMapMode);
  }
  let ticks;
  const device={
    features:new Set(['timestamp-query']),
    createQuerySet({count}) {ticks=new BigUint64Array(count);return {destroy(){}};},
    createBuffer() {return {async mapAsync(){},getMappedRange(){return ticks.buffer;},unmap(){},destroy(){}};},
  };
  const b=new Budget(device);
  const encoder={resolveQuerySet(){},copyBufferToBuffer(){}};
  async function sample(serial, durationMs) {
    b.begin(serial);
    for(const [index,start,end] of [[0,0,2],[3,1,7],[7,4,durationMs]]) {
      const pair=b.stamp(index);
      ticks[pair.beginningOfPassWriteIndex]=BigInt(start)*1000000n;
      ticks[pair.endOfPassWriteIndex]=BigInt(end)*1000000n;
    }
    ticks[17]=110000000n; // an older probe timestamp that was skipped
    b.resolve(encoder);
    b.submitted(1.3);
    await new Promise(resolve=>setImmediate(resolve));
    b.update(1/60);
  }
  await sample(1,11);
  await sample(6,19);
  await sample(11,18);
  assert.deepEqual(b.metrics().gpuSamples,{count:3,meanMs:16,p95Ms:19,p99Ms:19,maxMs:19,overBudget:2});
  assert.ok(b.scale<1);
  b.resetMeasurements();
  assert.equal(b.metrics().gpuSamples,null);
  await sample(16,281);
  await sample(21,2);  // the final pass ends before its start
  assert.deepEqual(b.metrics().gpuSamples,{count:1,meanMs:281,p95Ms:281,p99Ms:281,maxMs:281,overBudget:1});
  assert.equal(b.metrics().invalidGpuSamples,1);
  b.resetMeasurements();
  assert.equal(b.metrics().invalidGpuSamples,0);
  b.dispose();
});
