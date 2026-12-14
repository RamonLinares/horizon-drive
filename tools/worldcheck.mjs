/**
 * Compare the actual road, terrain, biome and surface buffers after a real
 * menu selection with direct links. Pass an unmodified production preview
 * as the second origin to also check parity with the previous release.
 * CHROME_CHANNEL=chrome node tools/worldcheck.mjs http://127.0.0.1:4181 [reference]
 */
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { chromium } from 'playwright';

const [candidate = 'http://127.0.0.1:4181', reference = candidate] = process.argv.slice(2);
const out = process.env.OUT || 'shots/worldcheck';
await mkdir(out, { recursive:true });
const browser = await chromium.launch({
  channel:process.env.CHROME_CHANNEL || undefined,
  args:['--mute-audio', ...(process.platform==='darwin'?['--use-angle=metal']:[])],
});
const results = [];
const context = await browser.newContext({ viewport:{width:1250,height:720} });

async function load(id, mode) {
  const page = await context.newPage();
  const url = new URL(mode==='reference'?reference:candidate);
  const errors = [], warnings = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => {
    if(m.type()==='error') errors.push(m.text());
    if(m.type()==='warning') warnings.push(m.text().slice(0,200));
  });
  const result = { id, mode, errors, warnings };
  results.push(result);
  try {
    url.searchParams.set('renderer',mode==='reference'?'webgl':'webgpu');
    if(mode==='blocked') await page.addInitScript(()=>{
      Object.defineProperty(window,'Worker',{value:class {constructor(){throw Error('Worker blocked for test');}}});
    });
    if(mode==='menu') url.searchParams.set('menu','1');
    else url.searchParams.set('circuit',id);
    await page.goto(url.href,{waitUntil:'domcontentloaded'});
    if(mode==='menu'){
      await page.waitForFunction(()=>window.__menu?.ids);
      const { ids, selected } = await page.evaluate(()=>({ids:__menu.ids,selected:__menu.selected}));
      assert.ok(ids.includes(id));
      // Cross to a different landscape and immediately back. This exercises
      // both job cancellation and the path that reuses a valley heightmap.
      const here = ids.indexOf(selected);
      const other = here===ids.length-1 ? 0 : ids.length-1;
      for(let i=here;i!==other;i+=Math.sign(other-here))
        await page.keyboard.press(other>here?'ArrowRight':'ArrowLeft');
      for(let i=other;i!==ids.indexOf(id);i+=Math.sign(ids.indexOf(id)-other))
        await page.keyboard.press(ids.indexOf(id)>other?'ArrowRight':'ArrowLeft');
      assert.equal(await page.evaluate(()=>__menu.selected),id);
      await page.getByRole('button',{name:/Start race on/}).click();
    }
    await page.waitForFunction(()=>window.__game?.frame>=5 && document.querySelector('#boot.done'),null,{timeout:60000});
    result.world=await page.evaluate(async()=>{
      const {terrain:t,road:r,quality} = __game;
      const arrays={
        x:r.design.x, y:r.design.y, z:r.design.z, width:r.design.hw,
        heights:t.heights, ground:t.data, far:t.far, farData:t.farData,
        biome:t.biome, drainage:t.flowField, surface:t.surf, rawRoadHeights:r.design.raw,
        // The temporary pre-grading height copy is released at boot.
        // Compare the actual tunnel roof textures retained by both paths.
        lidHeights:t.lidTex[0]?.image.data, lidSlopes:t.lidTex[1]?.image.data,
        lidSurface:t.lidTex[2]?.image.data,
      };
      const digest = {};
      for(const [name,array] of Object.entries(arrays)){
        if(!array){digest[name]=null;continue;}
        const buffer=await crypto.subtle.digest('SHA-256',array);
        digest[name]=Array.from(new Uint8Array(buffer),b=>b.toString(16).padStart(2,'0')).join('');
      }
      return {id:r.circuitId, tier:quality.tier, length:r.length, height:t.heightRange, digest};
    });
    result.backend=await page.evaluate(()=>__post.backend || 'webgl');
    assert.equal(result.backend,mode==='reference'?'webgl':'webgpu');
    assert.equal(result.world.id,id);
    for(const name of ['x','y','z','width','heights','ground','far','farData','biome','drainage','rawRoadHeights'])
      assert.ok(result.world.digest[name], 'Missing '+name+' for '+id);
    if(id==='monte-carlo')for(const name of ['lidHeights','lidSlopes','lidSurface','surface'])
      assert.ok(result.world.digest[name], 'Missing tunnel data '+name);
    assert.deepEqual(errors,[]);
    assert.ok(!warnings.some(w=>w.includes('Background preparation failed')));
    return result.world;
  } finally {
    await page.close();
    await writeFile(out+'/worlds.json',JSON.stringify(results,null,2));
  }
}

try {
  const menu=await context.newPage();
  await menu.goto(new URL('?menu=1',candidate).href,{waitUntil:'domcontentloaded'});
  await menu.waitForFunction(()=>window.__menu?.ids);
  const ids=await menu.evaluate(()=>__menu.ids);
  await menu.close();
  assert.ok(ids.length>0);
  for(const [i,id] of ids.entries()) {
    const baseline = await load(id,'reference');
    assert.deepEqual(await load(id,'menu'),baseline);
    if(i===0 || id==='monte-carlo') assert.deepEqual(await load(id,'blocked'),baseline);
    console.log('PASS',id,baseline.length.toFixed(2),baseline.digest.heights.slice(0,12));
  }
} finally {
  await browser.close();
}
