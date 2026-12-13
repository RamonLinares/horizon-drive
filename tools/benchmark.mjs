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
const menuMs = 2500, warmupMs = retina ? 13000 : 5500;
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
    const gl = renderer.getContext();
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
        buffer: [gl.drawingBufferWidth, gl.drawingBufferHeight],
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
      document.addEventListener('click', () => { window.clicked = performance.now(); }, { once: true });
      const boot = document.getElementById('boot');
      const watch = new MutationObserver(() => {
        if (boot.classList.contains('done')) {
          window.loadMs = performance.now() - window.clicked;
          watch.disconnect();
        }
      });
      watch.observe(boot, { attributes: true });
    });
    await button.click();
    await page.waitForFunction(() => window.__game && window.loadMs, null, { timeout: 120000 });
    const boot = await page.evaluate(pin => {
      const g = window.__game;
      const gl = g.renderer.getContext();
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      if (pin) g.renderer.setPixelRatio = () => {};
      return {
        loadMs: window.loadMs, tier: g.quality.tier,
        gpu: ext && gl.getParameter(ext.UNMASKED_RENDERER_WEBGL),
        buffer: [gl.drawingBufferWidth, gl.drawingBufferHeight],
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
    const terrainHash = await page.evaluate(() => {
      let h = 0x811c9dc5;
      for (const b of new Uint8Array(window.__game.terrain.heights.buffer)) h = Math.imul(h ^ b, 16777619);
      return (h >>> 0).toString(16);
    });
    const result = {
      url, circuit, viewport, retina, menuMs, warmupMs, browser: browser.version(),
      boot, grid, drive, terrainHash, warnings: [...warnings], errors,
    };
    writeFileSync(`${out}/${i}.json`, JSON.stringify(result, null, 2));
    console.log({grid, drive, terrainHash, errors, warnings: [...warnings].slice(0, 3)});
    const match = [circuit, boot.tier, boot.gpu, terrainHash].join('|');
    reference ??= match;
    if (reference !== match) {
      console.error('Different circuit, GPU, quality tier or terrain. Results are not directly comparable.');
      process.exitCode = 1;
    }
    if (!retina && [grid, drive].some(s => s.buffer[0] !== viewport.width || s.buffer[1] !== viewport.height)) {
      console.error('Drawing buffer changed during the fixed-resolution test.');
      process.exitCode = 1;
    }
    if (drive.kmh < 40 || !grid.frames || errors.length) process.exitCode = 1;
    await page.close();
  }
} finally {
  await browser.close();
}
