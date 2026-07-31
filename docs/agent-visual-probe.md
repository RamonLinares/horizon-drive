# Bespoke visual verification probe (wave-4 agents)

You may verify your own pixels with a MINIMAL headless probe. Do NOT run
capture.mjs or tools/probe*.mjs. Write your probe to the scratchpad (NOT
tools/), run it, read the PNG with the Read tool, iterate, and DELETE nothing
in the repo. One browser launch per probe run (a second launch in the same
process comes up software-only). The dev server runs on 127.0.0.1:5199.

Pattern (adapt freely — station, camera, time of day):

```js
import { chromium } from 'playwright';
const browser = await chromium.launch({ headless: true,
  args: ['--use-angle=metal', '--ignore-gpu-blocklist', '--mute-audio'] });
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
page.on('console', m => { if (m.type() === 'error') console.log('[page]', m.text()); });
await page.goto('http://127.0.0.1:5199/?circuit=monte-carlo', { waitUntil: 'domcontentloaded' });
await page.waitForFunction('!!window.__game && window.__game.frame > 40', null, { timeout: 120000, polling: 250 });
await page.evaluate(async () => {
  const g = window.__game;
  g.env.setTimeOfDay(10.5); g.env.setWeather(0.35, 0);      // pick your light
  const V = g.physics.position.constructor;
  const smp = { position: new V(), tangent: new V(), right: new V(),
                halfWidth: 4, banking: 0, curvature: 0, distance: 0 };
  g.road.sampleAt(2960, smp);                                // pick your station
  g.physics.reset(smp.position.clone(), Math.atan2(smp.tangent.x, smp.tangent.z));
  g.cameraRig.mode = 5;                                      // orbit; 2 = cockpit
  g.cameraRig.orbitParams = { distance: 5.4, height: 0.6, azimuth: 1.1, pitch: 0.02 };
  await new Promise(r => setTimeout(r, 2500));               // let exposure settle
});
await new Promise(r => setTimeout(r, 1500));
await page.screenshot({ path: process.env.OUT || '/tmp/probe.png' });
await browser.close();
```

Run it from the repo root (`node <path-to-your-probe>.mjs`) so playwright
resolves. Note the race controller may re-seat the car during countdown —
waiting ~8 s after boot before reset avoids it, and `g.race.state.phase` tells
you what is happening. Screenshot into the scratchpad directory and Read it.
The point: your report's "fixed" claims must be statements about pixels you
have seen, not about code you believe.
