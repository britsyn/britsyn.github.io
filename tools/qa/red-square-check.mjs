#!/usr/bin/env node
// BIKE MOSCOW — Red Square multi-view visual check (shared swarm harness).
//
// Captures the SAME seven Red Square viewpoints for every before/after comparison, so
// peers working on different pieces of the square can be judged on identical frames.
// Read-only: uses only the app's public QA API (window.__bikeMoscow.teleport /
// getState / getStats) and injects CSS to hide the HUD. No source file is modified.
//
// Usage:
//   node tools/qa/red-square-check.mjs                        capture all 7 views -> research/red-square/latest/
//   node tools/qa/red-square-check.mjs --tag=after-gum        -> research/red-square/after-gum/
//   node tools/qa/red-square-check.mjs --only=hero,basil      subset
//   node tools/qa/red-square-check.mjs --url=http://127.0.0.1:4175 --quality=low
//   node tools/qa/red-square-check.mjs --compare=baseline     add side-by-side pairs vs research/red-square/baseline/
//
// Env: BIKE_URL (default http://127.0.0.1:4173), BIKE_CHROME, BIKE_RED_SQUARE_OUT.
// Requires headless Chrome; SwiftShader flags are used by default so it runs on any host.

import { chromium } from 'playwright-core';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const argv = process.argv.slice(2);
if (argv.includes('--help') || argv.includes('-h')) {
  console.log([
    'BIKE MOSCOW — Red Square multi-view visual check',
    '',
    '  node tools/qa/red-square-check.mjs [--tag=name] [--only=hero,basil] [--url=URL]',
    '                                    [--quality=low|default] [--compare=tag]',
    '                                    [--width=1440] [--height=900] [--no-aerial]',
    '',
    'Views: start, hero, basil, gum, kremlin, north, mausoleum, aerial.',
    'Output: research/red-square/<tag>/<view>.png + index.json (+ compare.html with --compare).',
    'Env: BIKE_URL, BIKE_CHROME, BIKE_RED_SQUARE_OUT.',
  ].join('\n'));
  process.exit(0);
}
const arg = (name, dflt = null) => {
  const eq = argv.find((a) => a.startsWith('--' + name + '='));
  if (eq) return eq.slice(name.length + 3);
  const i = argv.indexOf('--' + name);
  return i >= 0 && argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[i + 1] : dflt;
};
const TAG = arg('tag', 'latest');
const ONLY = (arg('only', '') || '').split(',').map((s) => s.trim()).filter(Boolean);
const URL_BASE = (arg('url', process.env.BIKE_URL || 'http://127.0.0.1:4173')).replace(/\/+$/, '');
const QUALITY = (arg('quality', 'low') || 'low').toLowerCase();
const COMPARE = arg('compare', '');
const WIDTH = Number(arg('width', 1440));
const HEIGHT = Number(arg('height', 900));
const SKIP_AERIAL = argv.includes('--no-aerial');
const CHROME = process.env.BIKE_CHROME || (fs.existsSync('/usr/bin/google-chrome') ? '/usr/bin/google-chrome' : '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome');
const OUT = path.resolve(process.env.BIKE_RED_SQUARE_OUT || path.join(ROOT, 'research', 'red-square', TAG));
const TARGET = `${URL_BASE}/?quality=${QUALITY}`;
const BROWSER_ARGS = ['--no-sandbox', '--enable-webgl', '--ignore-gpu-blocklist', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--disable-gpu-sandbox'];
const HIDE_HUD = '#ui { display: none !important; }';

// Fixed viewpoints (lat, lon, heading in compass degrees, 0 = north, 90 = east).
const VIEWS = [
  { id: 'start', title: 'Default start — START_PLACES red-square', lat: 55.754164, lon: 37.620042, heading: 128, note: 'Current START_PLACES red-square pose; GUM arcade left, Mausoleum right, St Basil ahead, Spasskaya right.' },
  { id: 'hero', title: 'South end — previous hero viewpoint (heading 140°)', lat: 55.75373, lon: 37.62076, heading: 140, note: 'Legacy hero viewpoint kept for before/after comparability; GUM is behind-left after georef.' },
  { id: 'basil', title: "Saint Basil's from the south of the square", lat: 55.75310, lon: 37.62180, heading: 150, note: 'Close view: cathedral + Spasskaya tower on the right.' },
  { id: 'gum', title: 'GUM arcade facade', lat: 55.75400, lon: 37.62030, heading: 60, note: 'Across the square at the long GUM arcade.' },
  { id: 'kremlin', title: 'Kremlin east wall + Spasskaya', lat: 55.75355, lon: 37.62240, heading: 205, note: '038 spotcheck viewpoint; wall, towers, merlons.' },
  { id: 'north', title: 'North end — Historical Museum / Resurrection Gate', lat: 55.75270, lon: 37.62220, heading: 320, note: 'Looking NW along the square toward the north ensemble.' },
  { id: 'mausoleum', title: 'Mausoleum / wall from the square', lat: 55.75337, lon: 37.62098, heading: 305, note: 'On the paved square looking NW at the Mausoleum, Senatskaya tower, wall and GUM in one frame.' },
];
if (!SKIP_AERIAL) {
  VIEWS.push({ id: 'aerial', title: 'Elevated approach frame (aerial)', lat: 55.75373, lon: 37.62076, heading: 140, elevated: true, note: 'First observed landing-approach frame for the hero teleport.' });
}

fs.mkdirSync(OUT, { recursive: true });
const selected = ONLY.length ? VIEWS.filter((v) => ONLY.includes(v.id)) : VIEWS;
if (!selected.length) { console.error('No matching views. Available: ' + VIEWS.map((v) => v.id).join(', ')); process.exit(2); }

function pngMetrics(buf) {
  // Minimal PNG stats for blank-frame protection (8-bit RGB/RGBA, non-interlaced).
  try {
    let off = 8, w = 0, h = 0, bitDepth = 0, colorType = 0;
    const idat = [];
    while (off < buf.length) {
      const len = buf.readUInt32BE(off); const type = buf.toString('ascii', off + 4, off + 8);
      const data = buf.subarray(off + 8, off + 8 + len);
      if (type === 'IHDR') { w = data.readUInt32BE(0); h = data.readUInt32BE(4); bitDepth = data[8]; colorType = data[9]; }
      else if (type === 'IDAT') idat.push(data);
      else if (type === 'IEND') break;
      off += 12 + len;
    }
    if (bitDepth !== 8 || (colorType !== 2 && colorType !== 6)) return { width: w, height: h, note: 'metrics skipped (png format)' };
    const raw = zlib.inflateSync(Buffer.concat(idat));
    const bpp = colorType === 6 ? 4 : 3, stride = w * bpp;
    const prev = new Uint8Array(stride);
    let sum = 0, sum2 = 0, n = 0, rows = 0;
    let p = 0;
    for (let y = 0; y < h; y++) {
      const f = raw[p++];
      const row = new Uint8Array(stride);
      for (let x = 0; x < stride; x++) {
        const v = raw[p++], a = x >= bpp ? row[x - bpp] : 0, b = prev[x], c = x >= bpp ? prev[x - bpp] : 0;
        let val;
        if (f === 0) val = v; else if (f === 1) val = v + a; else if (f === 2) val = v + b;
        else if (f === 3) val = v + ((a + b) >> 1);
        else { const pa = Math.abs(b - c), pb = Math.abs(a - c), pc = Math.abs(a + b - 2 * c); val = v + (pa <= pb && pa <= pc ? a : pb <= pc ? b : c); }
        row[x] = val & 255;
      }
      for (let x = 0; x < w; x++) {
        const i = x * bpp; const l = 0.2126 * row[i] + 0.7152 * row[i + 1] + 0.0722 * row[i + 2];
        sum += l; sum2 += l * l; n++;
      }
      prev.set(row); rows++;
    }
    const mean = sum / n; const sd = Math.sqrt(Math.max(0, sum2 / n - mean * mean));
    return { width: w, height: h, meanLuminance: Math.round(mean * 100) / 100, luminanceStdDev: Math.round(sd * 100) / 100 };
  } catch (e) { return { note: 'metrics failed: ' + e.message }; }
}

const errors = [];
const browser = await chromium.launch({ executablePath: CHROME, headless: true, args: BROWSER_ARGS });
const page = await browser.newPage({ viewport: { width: WIDTH, height: HEIGHT }, deviceScaleFactor: 1 });
page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
page.on('console', (m) => { if (m.type() === 'error') errors.push('console.error: ' + m.text()); });
page.on('response', (r) => { if (r.status() >= 400) errors.push(`http ${r.status()}: ${r.url()}`); });
page.on('requestfailed', (r) => errors.push('requestfailed: ' + r.url()));

const bootT0 = Date.now();
await page.goto(TARGET, { waitUntil: 'domcontentloaded', timeout: 120000 });
await page.waitForFunction(() => {
  try { return !!window.__bikeMoscow && window.__bikeMoscow.getState().phase === 'cover'; } catch { return false; }
}, null, { timeout: 180000 });
const bootMs = Date.now() - bootT0;
await page.evaluate((css) => { const s = document.createElement('style'); s.textContent = css; document.head.appendChild(s); }, HIDE_HUD);

const build = await page.evaluate(() => {
  const entries = performance.getEntriesByType('resource').map((e) => e.name);
  const js = entries.find((n) => /assets\/index-[A-Za-z0-9_-]+\.js/.test(n));
  return js ? js.match(/assets\/index-[A-Za-z0-9_-]+\.js/)[0] : null;
});

const records = [];
for (const v of selected) {
  const t0 = Date.now();
  await page.evaluate((view) => { void window.__bikeMoscow.teleport(view.lat, view.lon, view.heading); }, v);
  let elevatedPng = null;
  if (v.elevated) {
    // Catch the landing-approach frame as soon as it appears.
    let seenLanding = false;
    for (let i = 0; i < 120; i++) {
      await page.waitForTimeout(120);
      const ph = await page.evaluate(() => { try { return window.__bikeMoscow.getState().phase; } catch { return 'boot'; } });
      if (ph === 'landing') { seenLanding = true; break; }
      if (ph === 'ride') break;
    }
    if (seenLanding) {
      elevatedPng = await page.screenshot({ type: 'png', timeout: 120000 });
    }
  }
  // Wait until the landing transition finishes.
  await page.waitForFunction(() => {
    try { return window.__bikeMoscow.getState().phase === 'ride'; } catch { return false; }
  }, null, { timeout: 180000 });
  await page.waitForTimeout(1000);
  await page.evaluate(() => new Promise((resolve) => {
    let n = 0; const tick = () => { if (++n >= 2) resolve(true); else requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
    setTimeout(resolve, 12000);
  }));
  await page.waitForTimeout(150);
  const png = elevatedPng || await page.screenshot({ type: 'png', timeout: 120000 });
  const state = await page.evaluate(() => window.__bikeMoscow.getState());
  const stats = await page.evaluate(() => window.__bikeMoscow.getStats());
  const file = path.join(OUT, v.id + '.png');
  fs.writeFileSync(file, png);
  const metrics = pngMetrics(png);
  const rec = {
    id: v.id, title: v.title, note: v.note, file: path.basename(file),
    requested: { lat: v.lat, lon: v.lon, heading: v.heading },
    landed: { lat: state.lat, lon: state.lon, heading: state.heading },
    state, stats,
    sha256: crypto.createHash('sha256').update(png).digest('hex'),
    bytes: png.length,
    metrics,
    captureMs: Date.now() - t0,
  };
  records.push(rec);
  const shift = Math.hypot((state.lat - v.lat) * 111195, (state.lon - v.lon) * 62570);
  console.log(`[${v.id}] ${file}  ${metrics.width}x${metrics.height}  meanLum=${metrics.meanLuminance ?? '?'} sd=${metrics.luminanceStdDev ?? '?'}  calls=${stats.rendererCalls} tris=${stats.rendererTriangles}  landedShift=${shift.toFixed(1)}m  ${rec.captureMs}ms`);
}

await browser.close();

const index = {
  schema: 'bike-moscow/red-square-check@1',
  generatedAt: new Date().toISOString(),
  url: TARGET, build, chrome: CHROME, viewport: [WIDTH, HEIGHT], quality: QUALITY,
  bootMs, errors, views: records,
};
const indexPath = path.join(OUT, 'index.json');
fs.writeFileSync(indexPath, JSON.stringify(index, null, 2));

// Optional side-by-side comparison gallery against another tag directory.
if (COMPARE) {
  const baseDir = path.resolve(ROOT, 'research', 'red-square', COMPARE);
  const rows = records.map((r) => {
    const base = fs.existsSync(path.join(baseDir, r.id + '.png'))
      ? `<div class="pair"><div><h3>before — ${COMPARE}</h3><img src="../${COMPARE}/${r.id}.png"></div><div><h3>after — ${TAG}</h3><img src="${r.id}.png"></div></div>`
      : `<div class="pair"><div><h3>before — ${COMPARE} (missing)</h3></div><div><h3>after — ${TAG}</h3><img src="${r.id}.png"></div></div>`;
    return `<section><h2>${r.title}</h2>${base}<p>${r.note}</p></section>`;
  }).join('\n');
  const html = `<!doctype html><meta charset="utf-8"><title>Red Square ${COMPARE} vs ${TAG}</title>
<style>body{font-family:system-ui,sans-serif;background:#111;color:#eee;margin:24px}section{margin-bottom:32px}.pair{display:grid;grid-template-columns:1fr 1fr;gap:12px}img{width:100%;border:1px solid #444}h2{margin:8px 0}h3{margin:4px 0;font-size:14px;color:#bbb}</style>
<h1>Red Square: ${COMPARE} → ${TAG}</h1>${rows}`;
  fs.writeFileSync(path.join(OUT, 'compare.html'), html);
  console.log('Wrote ' + path.join(OUT, 'compare.html'));
}

console.log(`\n${records.length} view(s) -> ${OUT}`);
console.log(`build=${build || 'unknown'} boot=${bootMs}ms errors=${errors.length}`);
if (errors.length) { for (const e of errors.slice(0, 20)) console.log('  ' + e); process.exitCode = 1; }
