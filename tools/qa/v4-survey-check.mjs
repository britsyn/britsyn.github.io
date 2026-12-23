#!/usr/bin/env node
// BIKE MOSCOW MISSION V4 — Red Square aerial + elevated survey capture.
// Uses window.__bikeMoscow.survey() (QA-only camera added in main.ts) to capture a true
// satellite-like aerial frame and two elevated architectural frames, plus the clean cover
// flyover still. Complements tools/qa/red-square-check.mjs (the fixed 8 ground-level views).
//
//   node tools/qa/v4-survey-check.mjs --tag=v4-after --url=http://127.0.0.1:4175 --quality=default
//
// Output: research/red-square/<tag>/{cover-clean,satellite,elevated-north,elevated-south}.png + survey.json
import { chromium } from 'playwright-core';
import fs from 'node:fs';
const argv = process.argv.slice(2);
const arg = (n, d = null) => { const e = argv.find(a => a.startsWith('--' + n + '=')); if (e) return e.slice(n.length + 3); const i = argv.indexOf('--' + n); return i >= 0 && argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[i + 1] : d; };
const TAG = arg('tag', 'v4-survey');
const URL = (arg('url', process.env.BIKE_URL || 'http://127.0.0.1:4175')).replace(/\/+$/, '');
const QUALITY = arg('quality', 'default');
const OUT = `research/red-square/${TAG}`;
const CHROME = process.env.BIKE_CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const VIEWS = [
  { id: 'satellite', lat: 55.75385, lon: 37.62075, height: 360, heading: 0, pitch: 58, fov: 55, radius: 4, note: 'Aerial satellite-like survey above Red Square (360 m, pitch 58°, looking north).' },
  { id: 'elevated-north', lat: 55.75385, lon: 37.62075, height: 125, heading: 0, pitch: 20, fov: 55, radius: 3, note: 'Elevated architectural view north along the square (GUM vaults / Kazan / Historical Museum axis).' },
  { id: 'elevated-south', lat: 55.75385, lon: 37.62075, height: 120, heading: 180, pitch: 20, fov: 55, radius: 3, note: 'Elevated architectural view south across the Kremlin gardens, Spasskaya and St Basil.' },
];
fs.mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch({ executablePath: CHROME, headless: true, args: ['--no-sandbox','--enable-webgl','--ignore-gpu-blocklist','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox'] });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
const errors = []; page.on('pageerror', e => errors.push(e.message)); page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
await page.goto(`${URL}/?quality=${QUALITY}`, { waitUntil: 'domcontentloaded', timeout: 120000 });
await page.waitForFunction(() => { try { return !!window.__bikeMoscow && window.__bikeMoscow.getState().phase === 'cover'; } catch { return false; } }, null, { timeout: 180000 });
await page.addStyleTag({ content: '#ui{display:none!important}' });
await page.waitForTimeout(4500);
await page.screenshot({ path: OUT + '/cover-clean.png', timeout: 120000 });
const records = [];
for (const v of VIEWS) {
  await page.evaluate(async (v) => { await window.__bikeMoscow.survey(v); }, v);
  await page.waitForTimeout(1800);
  await page.screenshot({ path: OUT + '/' + v.id + '.png', timeout: 120000 });
  const stats = await page.evaluate(() => window.__bikeMoscow.getStats());
  records.push({ ...v, stats });
  console.log(`[${v.id}] calls=${stats.rendererCalls} tris=${stats.rendererTriangles}`);
}
fs.writeFileSync(OUT + '/survey.json', JSON.stringify({ schema: 'bike-moscow/v4-survey-check@1', generatedAt: new Date().toISOString(), url: URL, quality: QUALITY, errors, records }, null, 2));
await browser.close();
console.log('survey views ->', OUT, 'errors', errors.length);
if (errors.length) process.exitCode = 1;
