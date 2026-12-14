/**
 * Compare production previews without touching the working tree. Each
 * argument is one run. Repeat an origin to exercise the cached landscape.
 * At 1080p the backing store is pinned. RETINA=1 keeps dynamic sizing live.
 * node tools/benchmark.mjs http://127.0.0.1:4173 http://127.0.0.1:4181
 * CHROME_CHANNEL=chrome RETINA=1 node tools/benchmark.mjs ...
 */
import { chromium } from 'playwright';
import { mkdirSync, writeFileSync } from 'node:fs';

const urls = process.argv.slice(2);
if (!urls.length) throw new Error('Provide at least one production preview URL');
const retina = process.env.RETINA === '1';
const viewport = retina ? {width: 1512, height: 900} : {width: 1920, height: 1080};
const menuMs = Number(process.env.MENU_MS ?? 2500), warmupMs = retina ? 13000 : 5500;
const out = process.env.OUT || 'shots/benchmark';
mkdirSync(out, { recursive: true });
const browser = await chromium.launch({
  channel: process.env.CHROME_CHANNEL || undefined,
  args: ['--mute-audio', '--force-color-profile=srgb', ...(process.platform === 'darwin' ? ['--use-angle=metal'] : [])],
});
const context = await browser.newContext({ viewport, deviceScaleFactor: retina ? 2 : 1 });

async function measure(page) {
  return page.evaluate(() => new Promise(resolve => {
    const { renderer, physics, frame } = window.__game;
    const canvas = renderer.domElement;
    const samples = [];
    const start = performance.now();
    let previous = start;
    function tick() {
      const now = performance.now();
      samples.push(now - previous);
      previous = now;
      if (now - start < 3500) return requestAnimationFrame(tick);
      samples.sort((a, b) => a - b);
      const frames = window.__game.frame - frame;
      const ms = (now - start) / frames;
      resolve({
        frames, ms, fps: 1000 / ms, p95: samples[Math.floor(samples.length * 0.95)],
        buffer: [canvas.width, canvas.height],
        ...window.__post?.metrics?.(),
        kmh: physics.telemetry.speedAbs * 3.6,
        calls: renderer.info.render.calls, triangles: renderer.info.render.triangles,
        ...renderer.info.memory, programs: renderer.info.programs.length,
      });
    }
    requestAnimationFrame(tick);
  }));
}

let reference;
try {
  for (const [i, url] of urls.entries()) {
    const page = await context.newPage();
    const errors = [], warnings = new Set();
    page.on('pageerror', e => errors.push(e.message));
    page.on('console', m => {
      if (m.type() === 'error') errors.push(m.text() + ' ' + m.location().url);
      if (m.type() === 'warning') warnings.add(m.text().slice(0, 180));
    });
    await page.goto(url, { waitUntil: 'domcontentloaded' });
    const button = page.getByRole('button', { name: /Start race/i });
    await button.waitFor();
    const circuit = await button.getAttribute('aria-label');
    await page.waitForTimeout(menuMs);
    await page.evaluate(() => {
      window.stages = [];
      document.addEventListener('click', () => { window.clicked = performance.now(); }, { capture: true, once: true });
      const stage = document.getElementById('boot-status');
      const progress = new MutationObserver(() => {
        window.stages.push({ name: stage.textContent, ms: +(performance.now() - window.clicked).toFixed(1) });
      });
      progress.observe(stage, { childList: true, characterData: true, subtree: true });
      const boot = document.getElementById('boot');
      const watch = new MutationObserver(() => {
        if (boot.classList.contains('done')) {
          window.loadMs = performance.now() - window.clicked;
          watch.disconnect();
          progress.disconnect();
        }
      });
      watch.observe(boot, { attributes: true });
    });
    await button.click();
    await page.waitForFunction(() => window.__game && window.loadMs, null, { timeout: 120000 });
    const boot = await page.evaluate(pin => {
      const g = window.__game;
      const canvas = g.renderer.domElement;
      const gl = g.renderer.getContext?.();
      const ext = gl?.getExtension('WEBGL_debug_renderer_info');
      if (pin) {
        g.renderer.setPixelRatio = () => {};
        window.__post?.setAdaptive?.(false);
      }
      return {
        loadMs: window.loadMs, stages: window.stages, tier: g.quality.tier,
        backend: window.__post?.backend || 'webgl',
        gpu: ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : window.__post?.gpuName,
        buffer: [canvas.width, canvas.height],
        ...window.__post?.metrics?.(),
      };
    }, !retina);
    console.log(url, circuit, boot);
    await page.waitForTimeout(warmupMs);
    const grid = await measure(page);
    await page.screenshot({path: `${out}/${i}-grid.png`, scale: 'css'});
    await page.keyboard.down('w');
    const drive = await measure(page);
    await page.screenshot({path: `${out}/${i}-drive.png`, scale: 'css'});
    await page.keyboard.up('w');
    // WebGPU normally exposes only a vendor/architecture, whereas ANGLE
    // reports a model. Use the same WebGL probe on both pages, *after* timing.
    const { terrainHash, fields, glAdapter } = await page.evaluate(() => {
      const digest = array => {
        if (!array) return null;
        let h = 0x811c9dc5;
        for (const b of new Uint8Array(array.buffer, array.byteOffset, array.byteLength))
          h = Math.imul(h ^ b, 16777619);
        return (h >>> 0).toString(16);
      };
      const { terrain, road } = window.__game;
      const fields = {
        ground: digest(terrain.data), biome: digest(terrain.biome), surface: digest(terrain.surf),
        road: digest(road.design.y), far: digest(terrain.far),
      };
      const gl = document.createElement('canvas').getContext('webgl2', { powerPreference: 'high-performance' });
      const ext = gl?.getExtension('WEBGL_debug_renderer_info');
      const glAdapter = ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : null;
      gl?.getExtension('WEBGL_lose_context')?.loseContext();
      return { terrainHash: digest(terrain.heights), fields, glAdapter };
    });
    const result = {
      url, circuit, viewport, retina, menuMs, warmupMs, browser: browser.version(),
      boot, grid, drive, terrainHash, fields, glAdapter, warnings: [...warnings], errors,
    };
    writeFileSync(`${out}/${i}.json`, JSON.stringify(result, null, 2));
    console.log({grid, drive, terrainHash, errors, warnings: [...warnings].slice(0, 3)});
    const match = [circuit, boot.tier, glAdapter || boot.gpu, terrainHash, ...Object.values(fields)].join('|');
    reference ??= match;
    if (reference !== match) {
      console.error('Different circuit, GPU, quality tier or terrain. Results are not directly comparable.');
      process.exitCode = 1;
    }
    const requested = new URL(url).searchParams.get('renderer');
    if (requested && requested !== boot.backend) {
      console.error('Requested backend', requested, 'but ran', boot.backend);
      process.exitCode = 1;
    }
    if (!retina && [grid, drive].some(s => s.buffer[0] !== viewport.width || s.buffer[1] !== viewport.height
        || (s.internal && String(s.internal) !== String(s.buffer)))) {
      console.error('Drawing buffer changed during the fixed-resolution test.');
      process.exitCode = 1;
    }
    if (drive.kmh < 40 || !grid.frames || errors.length) process.exitCode = 1;
    await page.close();
  }
} finally {
  await browser.close();
}
