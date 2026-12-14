/**
 * Renderer startup, controls, resizing and recovery on real hardware.
 * CHROME_CHANNEL=chrome node tools/rendercheck.mjs http://127.0.0.1:4181/
 * Pass case names after the URL to run a subset. Native cases require WebGPU.
 * WebGL-only machines can run "webgl absent denied software mobile timeout".
 */
import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';

const [base = 'http://127.0.0.1:4181/', ...selected] = process.argv.slice(2);
const cases = ['menu', 'no-timestamps', 'loss', 'webgl', 'mobile', 'absent', 'denied',
  'software', 'rejected', 'pipeline', 'timeout'];
const out = process.env.OUT || 'shots/rendercheck';
await mkdir(out, { recursive:true });
const browser = await chromium.launch({
  channel: process.env.CHROME_CHANNEL || undefined,
  args:['--mute-audio', '--force-color-profile=srgb', ...(process.platform==='darwin'?['--use-angle=metal']:[])],
});
const results = [];

async function rendered(page) {
  await page.waitForFunction(() => window.__game?.frame >= 16 && document.querySelector('#boot.done'), null,
    {timeout: 90000});
  return page.evaluate(() => {
    const { renderer:r, road, quality } = __game;
    return {
      backend:__post.backend || 'webgl', tier:quality.tier, circuit:road.circuitId,
      hasTimestamps:r.device?.features.has('timestamp-query'),
      output:[r.domElement.width, r.domElement.height],
      programs:r.info.programs.length, calls:r.info.render.calls,
      canvases:document.querySelectorAll('#app canvas').length,
    };
  });
}

// Sample the composited PNG, since a presented swapchain image can't be
// read back with drawImage() in the next task. Avoid the HUD and corners.
async function imageCheck(page, name) {
  const shot = await page.screenshot({path:out+'/'+name+'.png',scale:'css'});
  const check = await page.evaluate(async data => {
    const img = new Image();
    img.src='data:image/png;base64,'+data;
    await img.decode();
    const c=document.createElement('canvas');
    c.width=64; c.height=40;
    const ctx=c.getContext('2d');
    ctx.drawImage(img,img.width*.25,img.height*.25,img.width*.5,img.height*.5,0,0,64,40);
    const pixels=ctx.getImageData(0,0,64,40).data;
    let sum=0,sq=0;
    for(let i=0;i<pixels.length;i+=4) {
      const l=.21*pixels[i]+.72*pixels[i+1]+.07*pixels[i+2];
      sum+=l;sq+=l*l;
    }
    const n=pixels.length/4;
    return {mean:Math.round(sum/n),sigma:Math.round(Math.sqrt(sq/n-(sum/n)**2))};
  },shot.toString('base64'));
  assert.ok(check.sigma > 4 && check.mean > 5 && check.mean < 248, 'blank image in '+name);
  return check;
}

async function test(page, name, result) {
  const url = new URL(base);
  if(name !== 'menu') {
    if (name!=='mobile') url.searchParams.set('renderer', name === 'webgl' ? 'webgl':'webgpu');
    url.searchParams.set('circuit', name === 'loss' ? 'monte-carlo' : 'ashcombe-gp');
  }
  await page.addInitScript(test => {
    const gpu = value => Object.defineProperty(navigator,'gpu',{configurable:true,value});
    if(test==='mobile') Object.defineProperty(navigator,'userAgent',{value:'Android Mobile'});
    if(test==='absent') gpu(undefined);
    if(test==='software') gpu({requestAdapter:async()=>({info:{isFallbackAdapter:true},
      requestDevice:()=>{throw Error('software device requested');}})});
    if(test==='pipeline') {
      GPUDevice.prototype.createRenderPipelineAsync=async()=>{throw Error('pipeline compilation unavailable');};
    }
    if(test==='denied') gpu({requestAdapter:async()=>null});
    if(test==='rejected') gpu({requestAdapter:async()=>({features:new Set(),
      requestDevice:async()=>{ throw Error('test device unavailable'); }})});
    if(test==='timeout') gpu({requestAdapter:()=>new Promise(()=>{})});
    if(test==='no-timestamps') {
      const request=GPUAdapter.prototype.requestDevice;
      GPUAdapter.prototype.requestDevice=function(options) {
        return request.call(this,{...options,requiredFeatures:[]});
      };
    }
  },name);
  await page.goto(url.href,{waitUntil:'domcontentloaded'});
  if(name==='menu') await page.getByRole('button',{name:/Start race on/}).click();
  result.start=await rendered(page);
  const native=['menu','no-timestamps','loss'].includes(name);
  assert.equal(result.start.backend,native?'webgpu':'webgl');
  assert.equal(result.start.canvases,1);
  assert.ok(result.start.calls>0);
  assert.ok(result.start.programs>0);
  if (native) {
    // A shadow or fade variant can share its source's textures and lights,
    // but every bind group must point at its own live uniform table entry.
    result.materials = await page.evaluate(() => {
      const w = __post.world, table = w.materials;
      const slots = new Set(table.all.values());
      const referenced = new Set();
      for (const item of w.items) for (const draw of item.draws) {
        referenced.add(draw.surface);
        referenced.add(draw.caster);
      }
      return {
        count: slots.size, offsets: new Set([...slots].map(s=>s.offset)).size,
        missing: [...referenced].filter(s=>!slots.has(s)).length,
        variants: w.items.filter(item=>item.draws.some(d=>d.caster!==d.surface)).length,
      };
    });
    assert.equal(result.materials.count,result.materials.offsets);
    assert.equal(result.materials.missing,0);
    if (name==='menu') assert.ok(result.materials.variants>0);
  }
  if(name==='no-timestamps') assert.equal(result.start.hasTimestamps,false);
  if(name==='timeout') assert.ok(result.warnings.some(w=>w.includes('initialization timed out')));
  if(name==='rejected'||name==='pipeline') assert.ok(result.warnings.some(w=>w.includes('initialization failed')));
  if(name==='software') assert.ok(!result.warnings.some(w=>w.includes('initialization failed')));
  if(name==='mobile') assert.ok(['low','medium'].includes(result.start.tier));
  if(name==='absent'||name==='webgl'||name==='mobile') {
    const imported=await page.evaluate(()=>performance.getEntriesByType('resource').some(r=>/\/Native(\.|-)/.test(r.name)));
    assert.equal(imported,false,'native module requested by WebGL');
  }
  result.image=await imageCheck(page,name);
  if(name==='loss') {
    await page.waitForFunction(()=>__game.race.state.phase==='racing');
    await page.keyboard.down('w');
    await page.waitForFunction(()=>__game.physics.telemetry.speedAbs>13);
    await page.keyboard.up('w');
    result.beforeLoss=await page.evaluate(()=>{
      window.oldScene=__game.scene;
      const state=__game.race.state;
      const sample={frame:__game.frame,phase:state.phase,time:state.totalTime,lap:state.lap,progress:state.lapProgress};
      __game.renderer.device.destroy();
      return sample;
    });
    await page.waitForFunction(n=>window.__game?.renderer?.isWebGLRenderer && __game.frame>n+6,
      result.beforeLoss.frame,{timeout:45000});
    result.recovery=await rendered(page);
    assert.equal(result.recovery.backend,'webgl');
    assert.equal(result.recovery.circuit,result.start.circuit);
    assert.equal(result.recovery.canvases,1);
    result.afterLoss=await page.evaluate(()=>{
      const state=__game.race.state;
      return {sameScene:window.oldScene===__game.scene,frame:__game.frame,phase:state.phase,time:state.totalTime,
        lap:state.lap,progress:state.lapProgress,speed:__game.physics.telemetry.speedAbs};
    });
    assert.ok(result.afterLoss.sameScene && result.afterLoss.speed>3);
    assert.equal(result.afterLoss.phase,'racing');
    assert.equal(result.afterLoss.lap,result.beforeLoss.lap);
    assert.ok(result.afterLoss.time>result.beforeLoss.time && result.afterLoss.time-result.beforeLoss.time<1.6);
    result.recoveredImage=await imageCheck(page,'loss-recovered');
    return;
  }
  if(name==='no-timestamps') {
    await page.waitForFunction(()=>__game.frame > 80);
    const metrics=await page.evaluate(()=>__post.metrics());
    assert.equal(metrics.gpuSamples,null);
    assert.ok(metrics.adaptive && metrics.cpuMs>0);
  }
  if(name!=='menu' && name!=='webgl') return;

  // Real controls through the same HUD and 120 Hz physics on both paths.
  await page.waitForFunction(()=>__game.race.state.phase==='racing');
  await page.keyboard.down('w');
  await page.waitForFunction(()=>__game.physics.telemetry.speedAbs>12);
  await page.keyboard.up('w');
  const mode=await page.evaluate(()=>__game.cameraRig.mode);
  await page.keyboard.press('c',{delay:100});
  await page.waitForFunction(prev=>__game.cameraRig.mode!==prev,mode,{timeout:5000});
  await page.keyboard.press('o');
  await page.waitForFunction(()=>__game.paused);
  const frozen=await page.evaluate(()=>__game.physics.position.toArray());
  for(const [width,height] of [[1607,947],[801,473],[1139,657]]) {
    await page.setViewportSize({width,height});
    await page.waitForFunction(([w,h])=>__game.width===w && __game.height===h,[width,height]);
    const size=await page.evaluate(async()=>{
      await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
      const c=__game.renderer.domElement;
      return [c.width,c.height];
    });
    assert.ok(size[0]>0 && size[1]>0 && size[0]*size[1]<=3200000);
    assert.ok(Math.abs(size[0]/size[1]-width/height)<.01,'incorrect aspect ratio');
  }
  assert.deepEqual(await page.evaluate(()=>__game.physics.position.toArray()),frozen);
  await page.keyboard.press('Escape');
  await page.waitForFunction(()=>!__game.paused);
  await page.evaluate(()=>{__game.env.setTimeOfDay(18.5);__game.env.setWeather(.9,.9);});
  await page.waitForFunction(n=>__game.frame>n+45,await page.evaluate(()=>__game.frame));
  result.weather=await imageCheck(page,name+'-resized');
  if(native) {
    await page.evaluate(()=>__post.setAdaptive(false));
    await page.waitForFunction(()=>{
      const m=__post.metrics(),c=__game.renderer.domElement;
      return m.internal[0]===c.width && m.internal[1]===c.height && !m.adaptive;
    });
    await page.evaluate(()=>__post.setAdaptive(true));
  }
  await page.keyboard.press('Shift+r');
  await page.waitForFunction(()=>__game.race.state.phase==='countdown',{},{timeout:5000});
}

try {
  for(const name of selected.length?selected:cases) {
    assert.ok(cases.includes(name),'Invalid case '+name);
    const page=await browser.newPage({viewport:{width:1143,height:695},deviceScaleFactor:name==='menu'?2:1});
    const result={name,browser:browser.version(),errors:[],warnings:[]};
    results.push(result);
    page.on('pageerror',e=>result.errors.push(e.message));
    page.on('console',m=>{
      if(m.type()==='warning') result.warnings.push(m.text().slice(0,300));
      if(m.type()==='error') result.errors.push(m.text().slice(0,300));
    });
    try {
      await test(page,name,result);
      assert.deepEqual(result.errors,[]);
      console.log('PASS',name,result.start.backend,result.start.output,result.recovery?.backend||'');
    } catch (e) {
      result.failed=String(e);
      console.error('FAIL',name,e,result.errors.slice(0,3));
      process.exitCode=1;
    } finally {
      await page.close();
      await writeFile(out+'/report.json',JSON.stringify(results,null,2));
    }
  }
} finally { await browser.close(); }
