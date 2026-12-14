/**
 * Real-time, closed-loop race benchmark. No teleports, time scaling or hidden
 * objects. The driver acts through InputState on the same 120 Hz tick on all
 * renderers so slow presentation doesn't slow the steering controller too.
 *
 * CHROME_CHANNEL=chrome node tools/racebench.mjs http://127.0.0.1:4181/
 * Append --all to a single URL to race every circuit in menu order.
 * OUT=shots/check SECONDS=30 ...   shorter diagnostic run
 * LAPS=1 ...                      first full lap instead of the whole race
 * RETINA=1 ...                    live governor, 1512x900 CSS at DPR 2
 * CAMERA=2 ...                    cockpit and rear-view mirror
 * WET=1 ...                       sustained rain at the circuit's time of day
 */
import { chromium } from 'playwright';
import fs from 'node:fs/promises';
import os from 'node:os';
const env = process.env;
const dir = env.OUT || 'shots/racebench';
const args = process.argv.slice(2);
const allCircuits = args.includes('--all');
const urls = args.filter(v=>v!=='--all');
if (allCircuits && urls.length!==1) throw Error('--all expects one preview URL');
if (!urls.length) throw Error('Supply production preview URL(s), including optional circuit and backend parameters.');
await fs.mkdir(dir, {recursive:true});
const retina = env.RETINA === '1';
const viewport = {width: Number(env.WIDTH || (retina ? 1512 : 1920)), height: Number(env.HEIGHT || (retina ? 900 : 1080))};
const pinned = env.PIN ? env.PIN === '1' : !retina;
// Record aggregate contention alongside the game, without inspecting
// applications or reading process names. Intervals use the host clock.
function hostSample() {
  const cpus=os.cpus();
  let idle=0, total=0;
  for(const {times:t} of cpus) {
    idle+=t.idle;
    total+=t.user+t.sys+t.irq+t.nice+t.idle;
  }
  return {time:Date.now(),idle,total};
}

const browser = await chromium.launch({
  channel: env.CHROME_CHANNEL || undefined,
  args:['--mute-audio', '--force-color-profile=srgb', ...(process.platform==='darwin'?['--use-angle=metal']:[])],
});
try {
  if (allCircuits) {
    const menu=await browser.newPage({viewport});
    const root=new URL(urls.pop());
    root.searchParams.delete('circuit');
    root.searchParams.set('menu','1');
    await menu.goto(root.href,{waitUntil:'domcontentloaded'});
    await menu.waitForFunction(()=>window.__menu?.ids?.length);
    const ids=await menu.evaluate(()=>__menu.ids);
    await menu.close();
    root.searchParams.delete('menu');
    for (const id of ids) {
      root.searchParams.set('circuit',id);
      urls.push(root.href);
    }
  }
  for (const [index,url] of urls.entries()) {
    const page = await browser.newPage({viewport,deviceScaleFactor:retina?2:1});
    const errors = [], warnings = new Set();
    const host={cpu:os.cpus()[0]?.model,cores:os.cpus().length,memoryGiB:Math.round(os.totalmem()/1073741824),
      samples:[]};
    let previousSample=hostSample();
    const monitor=setInterval(()=>{
      const sample=hostSample();
      const elapsed=sample.total-previousSample.total;
      host.samples.push({
        time:sample.time,load1:+os.loadavg()[0].toFixed(2),
        busyPct:elapsed>0?+(100*(1-(sample.idle-previousSample.idle)/elapsed)).toFixed(1):null,
      });
      previousSample=sample;
    },1000);
    page.on('console', m=>{
      if(m.type()==='warning') warnings.add(m.text().slice(0,320));
      if(m.type()==='error') errors.push(m.text().slice(0,640));
      if(m.text().startsWith('[racebench]')) console.log(m.text());
    });
    page.on('pageerror', e=>errors.push(String(e)));
    const write = async data => fs.writeFile(dir+'/'+index+'.json',JSON.stringify({
      url,browser:browser.version(),viewport,retina,pinned,host,errors,warnings:[...warnings],...data
    },null,2));
    try {
      await page.goto(url,{waitUntil:'domcontentloaded'});
      if (!new URL(url).searchParams.has('circuit')) {
        const start = page.getByRole('button',{name:/Start race on/});
        await start.waitFor();
        await page.waitForTimeout(2500);
        await start.click();
      }
      await page.waitForFunction(()=>window.__game?.frame>=1,null,{timeout:90000});
      const init = await page.evaluate(({pinned,limit,camera,wet})=>{
        const g=window.__game, r=g.renderer, post=window.__post, input=g.input;
        if (camera !== null) g.cameraRig.mode=camera;
        if (wet) g.env.setWeather(.85,1);
        if(pinned) {
          if(!post.setAdaptive) r.setPixelRatio=()=>{};
          post.setAdaptive?.(false);
        }
        // Same pure pursuit and curvature-based braking as capture.mjs.
        const position=g.physics.position;
        const s={position:position.clone(),tangent:position.clone(),right:position.clone()};
        const fwd=position.clone();
        let steer=0;
        const control=input.update.bind(input);
        input.update=(dt)=>{
          control(dt);
          if(g.race.state.phase!=='racing') return;
          const road=g.road, speed=g.physics.telemetry.speedAbs;
          const pr=road.projectPoint(position.x,position.z);
          road.sampleAt(pr.s,s);
          const off=Math.abs(pr.lateral)/s.halfWidth;
          const look=(7+speed*0.72)*(1-Math.min(1,off)*0.55);
          road.sampleAt(pr.s+look,s);
          fwd.set(0,0,1).applyQuaternion(g.physics.quaternion);
          const dx=s.position.x-position.x, dz=s.position.z-position.z;
          const angle=Math.atan2(-dx*fwd.z+dz*fwd.x,dx*fwd.x+dz*fwd.z);
          const ff=Math.max(-0.6,Math.min(0.6,2.75*s.curvature/Math.max(0.12,0.60-speed*0.0042)));
          const raw=ff+angle*(2.4+Math.min(1.5,off)*2.4);
          steer+=(Math.max(-1,Math.min(1,raw))-steer)*(1-Math.exp(-36*dt));
          let target=limit/3.6;
          for(let d=8;d<Math.max(260,speed*speed/14+35);d+=10) {
            road.sampleAt(pr.s+d,s);
            const k=Math.abs(s.curvature);
            if(k>1e-5) target=Math.min(target,Math.sqrt(5/k+14*d));
          }
          if(off>1) target=Math.min(18,target);
          input.state.steer=steer;
          input.state.brake=speed>target*1.06?0.55:0;
          input.state.throttle=speed<target*0.97?1:input.state.brake?0:0.35;
        };
        let gpu=post.gpuName;
        if(!gpu && !post.backend) {
          const gl=r.getContext();
          const ext=gl.getExtension('WEBGL_debug_renderer_info');
          gpu=ext&&gl.getParameter(ext.UNMASKED_RENDERER_WEBGL);
        }
        const files=performance.getEntriesByType('resource').map(e=>new URL(e.name).pathname)
          .filter(path=>/\/assets\/(index|Native|prepare\.worker)-.*\.js$/.test(path));
        return {backend:post.backend || 'webgl',gpu,tier:g.quality.tier,id:g.road.circuitId,files:[...new Set(files)],wet,
          length:g.road.length,lapCount:g.race.state.totalLaps,boot:performance.now(),camera:g.cameraRig.mode,
          output:[r.domElement.width,r.domElement.height],limit};
      },{pinned,limit:Number(env.KMH||205),wet:env.WET==='1',camera:env.CAMERA===undefined?null:Number(env.CAMERA)});
      const params = new URL(url).searchParams;
      const requested = params.get('renderer');
      if (params.get('circuit') && params.get('circuit')!==init.id) throw Error('Unexpected circuit '+init.id);
      if(requested && requested!==init.backend) throw Error('Expected '+requested+' but ran '+init.backend);
      console.log(index,init);
      await write({init});
      if(!env.NO_SHOTS) {
        await page.waitForTimeout(1150);
        await page.screenshot({path:dir+'/'+index+'-start.jpg', quality:93,scale:'css'});
      }
      const result=await page.evaluate(async({seconds,laps,warmup})=>{
        const g=__game, r=g.renderer, p=__post, state=g.race.state;
        const raf=()=>new Promise(resolve=>requestAnimationFrame(resolve));
        while(state.phase==='countdown') await raf();
        const t0=performance.now(), raceStarted=Date.now();
        let start=t0, lap=state.lap, chunk=start, lastReport=start, last=performance.now(), prevFrame=g.frame;
        let lastStamp=await raf(), previous=start, stall=0, abort='';
        const chunks=[], dt=[], gaps=[];
        let calls=0,tris=0,speed=0,off=0,frames=0;
        const f=(v)=>Math.round(v*100)/100;
        function record(t,done=false) {
          if(!frames) return;
          const block=dt.slice(dt.length-frames).sort((a,b)=>a-b);
          const stats={
            elapsed:f((t-t0)/1000),camera:g.cameraRig.mode,lap,s:f(state.lapProgress*g.road.length),
            kmh:f(3.6*speed/frames),off,frames,fps:f(frames*1000/(t-chunk)),
            p95:f(block[Math.floor(0.95*block.length)]),max:f(block.at(-1)),calls:Math.round(calls/frames),
            tris:Math.round(tris/frames),buffer:[r.domElement.width,r.domElement.height],
            rain:f(g.env.state.rain), wetness:f(g.road.surfaceWetness ?? g.env.wetness),
            heapMB:Math.round((performance.memory?.usedJSHeapSize||0)/1048576),
            ...p.metrics?.()
          };
          chunks.push(stats);
          if (t-lastReport>25000||done||lap!==state.lap) {
            console.log('[racebench]',JSON.stringify(stats));
            lastReport=t;
          }
          lap=state.lap;
          calls=tris=speed=frames=off=0;
          chunk=t;
        }
        // Mark the same first 50 seconds measured on the previous release.
        // Delay sorting and percentile calculations until the race is over.
        let opening=null;
        let warmed=false;
        for(;;) {
          const stamp=await raf(), t=performance.now();
          if(t-t0>1200000) {abort='timeout';break;}
          const sp=g.physics.telemetry.speedAbs;
          if(sp<1.5 && t-t0>6000)stall+=t-previous; else stall=0;
          previous=t;
          if(stall>10000){abort='car stalled';break;}
          if(t-t0<warmup*1000||!warmed) {
            warmed=t-t0>=warmup*1000;
            if(warmed) p.resetMeasurements?.();
            start=chunk=last=t;
            lastStamp=stamp;
            prevFrame=g.frame;
            continue;
          }
          if(g.frame===prevFrame) continue;
          prevFrame=g.frame;
          dt.push(t-last);
          gaps.push(stamp-lastStamp);
          last=t;lastStamp=stamp;
          calls+=r.info.render.calls;tris+=r.info.render.triangles;
          frames++;speed+=sp;
          if(state.offTrack)off++;
          if(!opening && t-start>=50000) {
            opening={frames:dt.length,seconds:f((t-start)/1000),fps:f(dt.length*1000/(t-start)),
              gpuSamples:p.metrics?.().gpuSamples};
          }
          const done=state.phase==='finished'||(laps&&state.lap>laps)||(seconds>0&&t-start>=1000*seconds);
          if(t-chunk>=5000||lap!==state.lap||done)record(t,done);
          if(done)break;
        }
        if(!dt.length) throw Error(abort||'No samples');
        const n=dt.length, median=(a,q)=>f(a[Math.floor(n*q)]), elapsed=last-start;
        if (opening) {
          const first=dt.slice(0,opening.frames).sort((a,b)=>a-b);
          opening.p95=f(first[Math.floor(first.length*.95)]);
          opening.p99=f(first[Math.floor(first.length*.99)]);
          opening.over50ms=first.filter(x=>x>50).length;
        }
        dt.sort((a,b)=>a-b);gaps.sort((a,b)=>a-b);
        const summary={abort,phase:state.phase,lap:state.lap,progress:f(state.lapProgress),time:f(state.totalTime),best:f(state.bestLapTime),
          warmup,seconds:f(elapsed/1000),frames:n,frameMs:f(elapsed/n),fps:f(1000*n/elapsed),
          median:median(dt,0.5),p95:median(dt,0.95),p99:median(dt,0.99),raf95:median(gaps,0.95),
          rafOver20Count:gaps.filter(t=>t>20).length,rafOver20Pct:f(100*gaps.filter(t=>t>20).length/n),
          over20ms:dt.filter(x=>x>20).length,over50ms:dt.filter(x=>x>50).length,
          maxMs:f(dt.at(-1)),rafMaxMs:f(gaps.at(-1)),
          gpuSamples:p.metrics?.().gpuSamples,invalidGpuSamples:p.metrics?.().invalidGpuSamples,
          slowestWindow:Math.min(...chunks.map(x=>x.frames>100?x.fps:Infinity)),
          offTrackFrames:chunks.reduce((a,b)=>a+b.off,0),geometries:r.info.memory.geometries,textures:r.info.memory.textures,
          programs:r.info.programs?.length,output:[r.domElement.width,r.domElement.height],
          backend:window.__post.backend || 'webgl'};
        return {chunks,opening,summary,raceStarted};
      },{seconds:Number(env.SECONDS||0),laps:Number(env.LAPS||0),warmup:Number(env.WARMUP||6)});
      if(!env.NO_SHOTS)await page.screenshot({path:dir+'/'+index+'-end.jpg',quality:94,scale:'css'});
      await write({init,...result});
      console.log(result.summary,'errors:',errors.slice(0,2),'warnings:',[...warnings].slice(0,3));
      if(env.CAMERA!==undefined && result.chunks.some(c => c.camera!==Number(env.CAMERA))) {
        console.error('Requested camera did not stay selected');
        process.exitCode=1;
      }
      if(init.wet && result.chunks.some(c=>c.rain<.95)) {
        console.error('Requested rain was not active');
        process.exitCode=1;
      }
      if (result.summary.backend!==init.backend) {
        console.error('Renderer changed during the race');
        process.exitCode=1;
      }
      if(result.summary.abort||errors.length||(pinned && result.chunks.some(c =>
        String(c.buffer)!==String(init.output) || (c.internal && String(c.internal)!==String(init.output)))))process.exitCode=1;
    } catch (e) {
      console.error(e,errors.slice(0,3));await write({failed:String(e)});process.exitCode=1;
    } finally {clearInterval(monitor);await page.close();}
  }
} finally {await browser.close();}
