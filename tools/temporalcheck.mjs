/**
 * Compare the presented WebGPU image at native resolution, with temporal
 * upscaling, and with an empty history on every frame. Test the grid at
 * rest and at the end of repeated lateral sweeps across the player car.
 * Use capture.mjs for moving vehicles and effects in a live simulation.
 *
 * CHROME_CHANNEL=chrome node tools/temporalcheck.mjs http://127.0.0.1:4173/
 */
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { chromium } from 'playwright';

const url = new URL(process.argv[2] || 'http://127.0.0.1:4173/');
url.searchParams.set('renderer','webgpu');
url.searchParams.set('circuit','ashcombe-gp');
const out = process.env.OUT || 'shots/temporalcheck';
await mkdir(out,{recursive:true});
const browser = await chromium.launch({
  channel:process.env.CHROME_CHANNEL || undefined,
  args:['--mute-audio','--force-color-profile=srgb',...(process.platform==='darwin'?['--use-angle=metal']:[])],
});
const errors = [], result = [];
try {
  const page = await browser.newPage({viewport:{width:1280,height:720}});
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{ if(m.type()==='error') errors.push(m.text()); });
  await page.goto(url.href);
  await page.waitForFunction(()=>window.__game?.frame>20,null,{timeout:60000});
  for (const mode of [0,5]) {
    const data = await page.evaluate(async mode=>{
      const g=__game, post=__post, {context,device,format}=g.renderer;
      if (post.backend!=='webgpu') throw Error('A hardware WebGPU device is required');
      post.setAdaptive(false);
      document.getElementById('ui').style.display='none';
      g.paused=false;
      g.cameraRig.mode=mode;
      if (mode===5) g.cameraRig.orbitParams={distance:7.2,height:1.7,azimuth:2.5,pitch:-.06};
      const wait=()=>new Promise(r=>requestAnimationFrame(r));
      for (let i=0;i<48;i++) await wait();
      g.paused=true;
      context.configure({device,format,alphaMode:'opaque',
        usage:GPUTextureUsage.COPY_SRC | GPUTextureUsage.RENDER_ATTACHMENT});
      const width=640,height=320,x=320,y=mode===5 ? 210 : 330;
      const frames=32, pixels=width*height, bytes=pixels*4;
      const buffer=device.createBuffer({size:bytes*frames,usage:GPUBufferUsage.COPY_DST|GPUBufferUsage.MAP_READ});
      // Copy the same unmodified swapchain region before the animation
      // callback returns. Never read or wait on a running gameplay frame.
      const render=post.render;
      const origin=g.camera.position.clone(), right=origin.clone().set(1,0,0).applyQuaternion(g.camera.quaternion);
      let reference;
      const round=x=>+x.toFixed(3);
      async function sample(scale,clear,pan=false) {
        post.budget.scale=scale;
        const view=post.world.frame;
        // The last frame of each sweep has the exact reference pose.
        // 17 frames cycle through all 16 Halton offsets at that instant.
        const count=pan?16:frames, span=17;
        let index=pan?0:-32,step=0,valid=0;
        view.reset=true;
        post.render=function(dt) {
          if (index>=count) return;
          if (pan) {
            // Alternating direction exposes both sides of the rear wing.
            // Move 75 mm per frame, keeping the paused world identical.
            g.camera.position.copy(origin).addScaledVector(right,(step+1-span)*(index%2?-.075:.075));
            if (!step) view.reset=true;
          }
          if (clear) view.reset=true;
          render.call(post,dt);
          if (pan && ++step<span) return;
          step=0;
          if (index>=0) {
            if (view.history) valid++;
            const encoder=device.createCommandEncoder();
            encoder.copyTextureToBuffer({texture:context.getCurrentTexture(),origin:[x,y,0]},
              {buffer,offset:bytes*index,bytesPerRow:width*4},[width,height]);
            device.queue.submit([encoder.finish()]);
          }
          index++;
        };
        while (index<count) {
          await wait();
          if (post!==__post) throw Error('WebGPU lost while reading test images');
        }
        await buffer.mapAsync(GPUMapMode.READ);
        const d=new Uint8Array(buffer.getMappedRange());
        const blue=format==='bgra8unorm'?0:2, red=2-blue;
        let noise=0, mean=0, mae=0, highs=0;
        const average=new Float32Array(pixels);
        for(let i=0;i<pixels;i++) {
          let sum=0,square=0;
          for(let k=0;k<count;k++) {
            const j=i*4+k*bytes;
            const value=d[j+red]*.2126+d[j+1]*.7152+d[j+blue]*.0722;
            sum+=value;
            square+=value*value;
            if (reference) mae+=Math.abs(value-reference[i]);
          }
          average[i]=sum/count;
          mean+=average[i];
          const sigma=Math.sqrt(Math.max(0,square/count-average[i]**2));
          noise+=sigma;
          if(sigma>8) highs++;
        }
        buffer.unmap();
        if(!reference) reference=average;
        return {scale,count,valid,mean:round(mean/pixels),meanSigma:round(noise/pixels),
          highVariancePixels:highs,mae:scale===1?null:round(mae/(count*pixels))};
      }
      try {
        const native=await sample(1,false);
        const temporal=await sample(.75,false);
        const empty=await sample(.75,true);
        const panning=await sample(.75,false,true);
        const panningEmpty=await sample(.75,true,true);
        return {mode,frames,width,height,native,temporal,empty,panning,panningEmpty};
      } finally {
        g.camera.position.copy(origin);
        post.render=render;
        buffer.destroy();
      }
    },mode);
    result.push(data);
    console.log(JSON.stringify(data));
    assert.ok(data.native.mean>5 && data.native.mean<247);
    assert.equal(data.empty.valid,0);
    assert.equal(data.temporal.valid,data.frames);
    assert.ok(data.temporal.meanSigma<data.empty.meanSigma,'History increased shimmer');
    assert.ok(data.temporal.mae<data.empty.mae,'History moved further from the native reference');
    assert.equal(data.panning.valid,data.panning.count);
    assert.equal(data.panningEmpty.valid,0);
    assert.ok(data.panning.mae<data.panningEmpty.mae,'Panning increased error with history');
  }
  assert.deepEqual(errors,[]);
} finally {
  await writeFile(out+'/report.json',JSON.stringify({result,errors},null,2));
  await browser.close();
}
