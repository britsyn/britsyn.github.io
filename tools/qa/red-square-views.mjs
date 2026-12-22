import { chromium } from 'playwright-core';
import fs from 'node:fs';
const OUT = process.argv[2] || '/tmp/rs-shots';
const ONLY = (process.argv[3] || '').split(',').map(s => s.trim()).filter(Boolean);
const URL = process.env.BIKE_URL || 'http://127.0.0.1:4173/?quality=low';
const views = [
  { name: 'start', lat: 55.75373, lon: 37.62076, heading: 140 },
  { name: 'gum', lat: 55.75455, lon: 37.62045, heading: 100 },
  { name: 'kremlin-wall', lat: 55.75365, lon: 37.62015, heading: 290 },
  { name: 'spasskaya', lat: 55.75360, lon: 37.62055, heading: 300 },
  { name: 'saint-basil', lat: 55.75355, lon: 37.62240, heading: 158 },
  { name: 'history-museum', lat: 55.75490, lon: 37.61930, heading: 330 },
];
fs.mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', headless: true, args: ['--no-sandbox','--enable-webgl','--ignore-gpu-blocklist','--enable-unsafe-swiftshader'] });
const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1, locale: 'ru-RU' });
const page = await ctx.newPage();
const errors = [];
page.on('pageerror', e => errors.push('pageerror: ' + (e.message || e)));
page.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
page.on('requestfailed', r => errors.push('reqfail: ' + r.url()));
page.setDefaultTimeout(120000);
await page.goto(URL, { waitUntil: 'domcontentloaded', timeout: 90000 });
await page.waitForSelector('.cover', { timeout: 90000 });
await page.waitForFunction(() => window.__bikeMoscow && window.__bikeMoscow.getState().phase === 'cover', null, { timeout: 60000, polling: 100 });
await page.evaluate(() => window.__bikeMoscow.ready);
await page.addStyleTag({ content: '#ui { display: none !important; }' });
const selected = ONLY.length ? views.filter(v => ONLY.some(o => v.name === o || v.name.startsWith(o))) : views;
for (const v of selected) {
  await page.evaluate(({ lat, lon, heading }) => { window.__bikeMoscow.setView('first'); return window.__bikeMoscow.teleport(lat, lon, heading); }, v);
  await page.waitForFunction(() => window.__bikeMoscow.getState().phase === 'ride', null, { timeout: 90000, polling: 100 });
  await page.waitForFunction(() => { const s = window.__bikeMoscow.getStats(); return s.pending === 0 && s.queued === 0; }, null, { timeout: 30000, polling: 100 }).catch(() => {});
  await page.waitForTimeout(4000);
  const state = await page.evaluate(() => window.__bikeMoscow.getState());
  const stats = await page.evaluate(() => window.__bikeMoscow.getStats());
  await page.screenshot({ path: OUT + '/' + v.name + '.png' });
  console.log(v.name, 'landed', state.lat.toFixed(5), state.lon.toFixed(5), 'heading', state.heading, 'landmarks', stats.landmarks, 'tris', stats.rendererTriangles, 'errors', errors.length);
}
console.log(JSON.stringify({ errors }));
await browser.close();
