import { chromium } from 'playwright-core';
import fs from 'node:fs';

const OUT = 'docs/agent-reports/078-measurements.json';
const MODES = [
  { name: 'low', url: 'http://127.0.0.1:4173/?quality=low', expectTiles: 9 },
  { name: 'default', url: 'http://127.0.0.1:4173/', expectTiles: 25 },
];

const browser = await chromium.launch({
  executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  headless: true,
  args: ['--no-sandbox','--enable-webgl','--ignore-gpu-blocklist','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox'],
});

let out = { when: new Date().toISOString(), note: 'measured via window.__bikeMoscow.getStats only; no scene injection, no source edits', results: {} };
try { out = { ...JSON.parse(fs.readFileSync(OUT, 'utf8')), when: new Date().toISOString() }; } catch {}
const ONLY = process.argv.slice(2);
for (const m of MODES.filter(x => ONLY.length === 0 || ONLY.includes(x.name))) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 720 } });
  const page = await context.newPage();
  const logs = [];
  page.on('pageerror', e => logs.push('PAGEERROR ' + e.message));
  page.on('console', msg => { if (msg.type() === 'error') logs.push('CONSOLE ' + msg.text()); });
  const t0 = Date.now();
  console.log('navigate', m.name);
  await page.goto(m.url, { waitUntil: 'domcontentloaded', timeout: 120000 });
  await page.waitForFunction(() => { try { return !!window.__bikeMoscow && typeof window.__bikeMoscow.getStats === 'function'; } catch { return false; } }, null, { timeout: 180000 });
  await page.waitForFunction(() => { try { return window.__bikeMoscow.getState().phase === 'cover'; } catch { return false; } }, null, { timeout: 180000 });
  await page.waitForTimeout(1000);
  const cover = await page.evaluate(() => ({ stats: window.__bikeMoscow.getStats(), state: window.__bikeMoscow.getState() }));
  console.log(m.name, 'cover', cover.stats.rendererCalls, cover.stats.rendererTriangles, 'loaded', cover.stats.loaded);
  console.log('go red-square', m.name);
  await page.evaluate(async () => { await window.__bikeMoscow.go('red-square'); });
  await page.waitForFunction(() => { try { return window.__bikeMoscow.getState().phase === 'ride'; } catch { return false; } }, null, { timeout: 240000 });
  await page.waitForFunction((need) => { try { const s = window.__bikeMoscow.getStats(); return s.loaded >= need && s.pending === 0 && s.queued === 0; } catch { return false; } }, m.expectTiles, { timeout: 480000 });
  await page.waitForTimeout(1500);
  const samples = [];
  for (let i = 0; i < 5; i++) {
    samples.push(await page.evaluate(() => window.__bikeMoscow.getStats()));
    await page.waitForTimeout(700);
  }
  const state = await page.evaluate(() => window.__bikeMoscow.getState());
  try { await page.screenshot({ path: 'docs/agent-reports/078-' + m.name + '-red-square.png', timeout: 20000 }); } catch (e) { logs.push('screenshot: ' + String(e).slice(0, 200)); }
  out.results[m.name] = { url: m.url, expectTiles: m.expectTiles, cover: cover.stats, coverState: { phase: cover.state.phase, loadedTiles: cover.state.loadedTiles }, samples, state, elapsedMs: Date.now() - t0, logs: logs.slice(0, 20) };
  fs.writeFileSync(OUT, JSON.stringify(out, null, 1));
  console.log('measured', m.name, JSON.stringify(samples[samples.length - 1]));
  await context.close();
}
fs.writeFileSync(OUT, JSON.stringify(out, null, 1));
console.log('wrote', OUT);
await browser.close();