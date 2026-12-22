#!/usr/bin/env node
// BIKE MOSCOW - visual regression check (agent 096).
//
// Captures the 8 baseline views at ?quality=low with playwright-core and records viewport, state,
// mean luminance, screenshot path and sha256 in data/qa/visual.json.
//
// Usage:
//   node tools/qa/visual-check.mjs              capture baselines -> research/qa/visual/*.png + data/qa/visual.json
//   node tools/qa/visual-check.mjs --check      recapture to research/qa/visual/current/ and diff against baseline
//   node tools/qa/visual-check.mjs --only=desktop|mobile
//   BIKE_VISUAL_URL=http://127.0.0.1:4173 BIKE_CHROME=/path/to/chrome node tools/qa/visual-check.mjs
//
// Conditions: headless system Chrome, SwiftShader WebGL, reducedMotion=reduce, deviceScaleFactor 1,
// desktop 1440x900; mobile 390x844 with hasTouch + isMobile; screenshot timeout 120 s.
// sha256 may vary between captures (SwiftShader rasterisation, traffic, cloud/water animation);
// meanLuminance (Rec.709 luma on 8-bit sRGB, 0-255) is the stable regression signal used by --check (tolerance 8).

import { chromium } from 'playwright-core';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const OUT_DIR = path.join(ROOT, 'research', 'qa', 'visual');
const CURRENT_DIR = path.join(OUT_DIR, 'current');
const DATA_FILE = path.join(ROOT, 'data', 'qa', 'visual.json');
const CHROME = process.env.BIKE_CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const BASE_URL = (process.env.BIKE_VISUAL_URL || 'http://127.0.0.1:4173').replace(/\/+$/, '');
const TARGET_URL = BASE_URL + '/?quality=low';
const BROWSER_ARGS = ['--no-sandbox', '--enable-webgl', '--ignore-gpu-blocklist', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--disable-gpu-sandbox'];
const DESKTOP_VIEWPORT = { width: 1440, height: 900 };
const MOBILE_VIEWPORT = { width: 390, height: 844 };
const SCREENSHOT_TIMEOUT_MS = 120000;
const MEAN_LUMINANCE_TOLERANCE = 8;
const BLANK_STDDEV_FLOOR = 4;

const argv = process.argv.slice(2);
if (argv.includes('--help') || argv.includes('-h')) {
  console.log([
    'BIKE MOSCOW visual check (agent 096)',
    '',
    '  node tools/qa/visual-check.mjs              capture 8 baselines -> research/qa/visual/ + data/qa/visual.json',
    '  node tools/qa/visual-check.mjs --check      recapture into research/qa/visual/current/ and diff against baseline',
    '  node tools/qa/visual-check.mjs --only=desktop|mobile',
    '',
    'Env: BIKE_VISUAL_URL=' + BASE_URL + '  BIKE_CHROME=' + CHROME,
    'Target: ' + TARGET_URL,
  ].join('\n'));
  process.exit(0);
}
const CHECK = argv.includes('--check');
const onlyArg = argv.find((a) => a.startsWith('--only='));
const ONLY = onlyArg ? onlyArg.slice('--only='.length) : 'all';
if (!['all', 'desktop', 'mobile'].includes(ONLY)) { console.error('--only must be all | desktop | mobile'); process.exit(2); }

const FILES = {
  'desktop-cover': '01-desktop-cover.png',
  'desktop-ride-first': '02-desktop-ride-first.png',
  'desktop-ride-third': '03-desktop-ride-third.png',
  'desktop-moved': '04-desktop-moved.png',
  'desktop-map': '05-desktop-map.png',
  'desktop-places-arbat': '06-desktop-places-arbat.png',
  'mobile-cover': '07-mobile-cover.png',
  'mobile-ride': '08-mobile-ride.png',
};

const outDir = CHECK ? CURRENT_DIR : OUT_DIR;
fs.mkdirSync(outDir, { recursive: true });
fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true });

const records = [];
const pageErrors = [];

function round2(n) { return Math.round(n * 100) / 100; }

function hookErrors(page) {
  page.on('pageerror', (e) => pageErrors.push('pageerror: ' + e.message));
  page.on('console', (m) => { if (m.type() === 'error') pageErrors.push('console.error: ' + m.text()); });
  page.on('response', (r) => { if (r.status() >= 400) { const s = 'http ' + r.status() + ': ' + r.url(); pageErrors.push(s); console.log('[http-error] ' + s); } });
  page.on('requestfailed', (r) => { const s = 'requestfailed: ' + r.url() + ' (' + (r.failure() ? r.failure().errorText : '?') + ')'; pageErrors.push(s); console.log('[requestfailed] ' + s); });
}

// Wait for real animation frames (the app renders in rAF), with a hard time cap.
async function settle(page, ms) {
  await page.waitForTimeout(ms);
  await page.evaluate(() => new Promise((resolve) => {
    let done = false;
    const finish = () => { if (!done) { done = true; resolve(true); } };
    setTimeout(finish, 10000);
    let n = 0;
    const tick = () => { n += 1; if (n >= 2) finish(); else requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  }));
  await page.waitForTimeout(150);
}

async function shot(page, id, meta) {
  const state = await page.evaluate(() => window.__bikeMoscow.getState());
  const stats = await page.evaluate(() => window.__bikeMoscow.getStats());
  const layout = await page.evaluate(() => ({
    innerWidth: window.innerWidth,
    innerHeight: window.innerHeight,
    scrollWidth: document.documentElement.scrollWidth,
    scrollHeight: document.documentElement.scrollHeight,
    devicePixelRatio: window.devicePixelRatio,
    pointerCoarse: matchMedia('(pointer: coarse)').matches,
    fonts: document.fonts.status,
  }));
  const at = new Date().toISOString();
  const t0 = Date.now();
  const png = await page.screenshot({ type: 'png', timeout: SCREENSHOT_TIMEOUT_MS, animations: 'disabled', caret: 'hide' });
  const screenshotMs = Date.now() - t0;
  const m = pngMetrics(png);
  const file = path.join(outDir, FILES[id]);
  fs.writeFileSync(file, png);
  const rec = {
    id,
    label: meta.label,
    action: meta.action,
    device: meta.device,
    viewport: page.viewportSize(),
    context: meta.context,
    state,
    stats,
    layout,
    meanLuminance: m.meanLuminance,
    luminanceStdDev: m.luminanceStdDev,
    blankSuspect: m.blankSuspect,
    width: m.width,
    height: m.height,
    path: path.relative(ROOT, file).split(path.sep).join('/'),
    sha256: crypto.createHash('sha256').update(png).digest('hex'),
    bytes: png.length,
    screenshotMs,
    capturedAt: at,
    url: page.url(),
    extra: meta.extra || null,
  };
  records.push(rec);
  console.log('[shot] ' + id + ' ' + m.width + 'x' + m.height + ' meanLum=' + m.meanLuminance + ' sd=' + m.luminanceStdDev + ' sha=' + rec.sha256.slice(0, 12) + ' (' + screenshotMs + ' ms)');
  if (m.blankSuspect) console.log('[WARN] ' + id + ' looks blank: meanLum=' + m.meanLuminance + ' sd=' + m.luminanceStdDev);
  return rec;
}

// --- minimal PNG decoder (8-bit RGB/RGBA, non-interlaced) so no extra dependency is needed ---
function decodePng(buf) {
  if (buf.length < 8 || buf.readUInt32BE(0) !== 0x89504e47 || buf.readUInt32BE(4) !== 0x0d0a1a0a) throw new Error('Not a PNG screenshot');
  let pos = 8; let ihdr = null; const idat = [];
  while (pos + 8 <= buf.length) {
    const len = buf.readUInt32BE(pos);
    const type = buf.toString('ascii', pos + 4, pos + 8);
    const data = buf.subarray(pos + 8, pos + 8 + len);
    if (type === 'IHDR') ihdr = { width: data.readUInt32BE(0), height: data.readUInt32BE(4), bitDepth: data[8], colorType: data[9], interlace: data[12] };
    else if (type === 'IDAT') idat.push(data);
    else if (type === 'IEND') break;
    pos += 12 + len;
  }
  if (!ihdr) throw new Error('PNG has no IHDR');
  const channels = ihdr.colorType === 2 ? 3 : ihdr.colorType === 6 ? 4 : 0;
  if (!channels || ihdr.bitDepth !== 8 || ihdr.interlace !== 0) throw new Error('Unsupported PNG (colorType ' + ihdr.colorType + ', bitDepth ' + ihdr.bitDepth + ', interlace ' + ihdr.interlace + ')');
  const width = ihdr.width; const height = ihdr.height; const bpp = channels; const stride = width * bpp;
  const raw = zlib.inflateSync(Buffer.concat(idat));
  const out = Buffer.alloc(height * stride);
  let p = 0;
  for (let y = 0; y < height; y++) {
    const filter = raw[p++];
    const row = y * stride;
    for (let x = 0; x < stride; x++) {
      const cur = raw[p + x];
      const a = x >= bpp ? out[row + x - bpp] : 0;
      const b = y > 0 ? out[row - stride + x] : 0;
      const c = x >= bpp && y > 0 ? out[row - stride + x - bpp] : 0;
      let v;
      if (filter === 0) v = cur;
      else if (filter === 1) v = cur + a;
      else if (filter === 2) v = cur + b;
      else if (filter === 3) v = cur + ((a + b) >> 1);
      else if (filter === 4) {
        const pp = a + b - c;
        const pa = Math.abs(pp - a); const pb = Math.abs(pp - b); const pc = Math.abs(pp - c);
        v = cur + (pa <= pb && pa <= pc ? a : pb <= pc ? b : c);
      } else throw new Error('Bad PNG filter ' + filter);
      out[row + x] = v & 0xff;
    }
    p += stride;
  }
  return { width, height, channels, data: out };
}

function pngMetrics(buf) {
  const img = decodePng(buf);
  const width = img.width; const height = img.height; const ch = img.channels; const data = img.data;
  const stride = width * ch; let sum = 0; let sumSq = 0;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = y * stride + x * ch;
      const lum = 0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2];
      sum += lum; sumSq += lum * lum;
    }
  }
  const n = width * height; const mean = sum / n;
  const sd = Math.sqrt(Math.max(0, sumSq / n - mean * mean));
  return { width, height, meanLuminance: round2(mean), luminanceStdDev: round2(sd), blankSuspect: sd < BLANK_STDDEV_FLOOR || mean < 2 || mean > 253 };
}

const DESKTOP_CTX = { hasTouch: false, isMobile: false };
const MOBILE_CTX = { hasTouch: true, isMobile: true };

async function captureDesktop(browser) {
  console.log('[flow] desktop ' + DESKTOP_VIEWPORT.width + 'x' + DESKTOP_VIEWPORT.height + ' @ ' + TARGET_URL);
  const context = await browser.newContext({ viewport: DESKTOP_VIEWPORT, deviceScaleFactor: 1, reducedMotion: 'reduce', locale: 'ru-RU' });
  const page = await context.newPage();
  hookErrors(page);
  try {
    await page.goto(TARGET_URL, { waitUntil: 'domcontentloaded', timeout: 60000 });
    await page.waitForSelector('.cover', { timeout: 60000 });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForFunction(() => !!(window.__bikeMoscow && window.__bikeMoscow.getState().phase === 'cover'), null, { timeout: 30000, polling: 200 });
    await settle(page, 2500);
    await shot(page, 'desktop-cover', {
      label: 'Desktop cover - aerial flyover',
      action: 'goto ?quality=low; wait .cover; settle 2.5 s',
      device: 'desktop', context: DESKTOP_CTX,
    });

    await page.click('[data-action="go-start"]');
    await page.waitForFunction(() => window.__bikeMoscow.getState().phase === 'ride', null, { timeout: 120000, polling: 200 });
    await page.waitForSelector('.hud', { timeout: 30000 });
    await settle(page, 1500);
    await shot(page, 'desktop-ride-first', {
      label: 'Desktop first-person ride after clicking start',
      action: 'click [data-action=go-start]; wait phase=ride; settle 1.5 s',
      device: 'desktop', context: DESKTOP_CTX,
    });

    await page.keyboard.press('f');
    await page.waitForFunction(() => window.__bikeMoscow.getState().viewMode === 'third', null, { timeout: 30000, polling: 200 });
    await settle(page, 1200);
    await shot(page, 'desktop-ride-third', {
      label: 'Desktop third-person view after F',
      action: 'keyboard F; wait viewMode=third; settle 1.2 s',
      device: 'desktop', context: DESKTOP_CTX,
    });

    const before = await page.evaluate(() => window.__bikeMoscow.getState());
    const after = await page.evaluate(() => window.__bikeMoscow.advance(8, { throttle: 1 }));
    const movedMeters = Math.hypot(after.x - before.x, after.z - before.z);
    console.log('[flow] advance(8,{throttle:1}) moved ' + movedMeters.toFixed(2) + ' m; speed ' + after.speedKmh.toFixed(1) + ' km/h');
    if (movedMeters < 1) throw new Error('advance(8,{throttle:1}) did not move the rider');
    await settle(page, 1200);
    await shot(page, 'desktop-moved', {
      label: 'Desktop moved view after advance(8,{throttle:1})',
      action: '__bikeMoscow.advance(8,{throttle:1}); settle 1.2 s',
      device: 'desktop', context: DESKTOP_CTX,
      extra: { movedMeters: round2(movedMeters), from: { x: round2(before.x), z: round2(before.z) }, to: { x: round2(after.x), z: round2(after.z) } },
    });

    await page.keyboard.press('m');
    await page.waitForSelector('#bigmap-canvas', { timeout: 15000 });
    await page.waitForFunction(() => window.__bikeMoscow.getState().modal === 'map', null, { timeout: 15000, polling: 200 });
    await settle(page, 1200);
    await shot(page, 'desktop-map', {
      label: 'Desktop big map after M',
      action: 'keyboard M; wait #bigmap-canvas; settle 1.2 s',
      device: 'desktop', context: DESKTOP_CTX,
    });

    await page.keyboard.press('Escape');
    await page.waitForFunction(() => window.__bikeMoscow.getState().modal === null, null, { timeout: 15000, polling: 200 });
    await settle(page, 200);
    await page.keyboard.press('Escape');
    await page.waitForSelector('.menu-modal', { timeout: 15000 });
    await page.click('.menu-modal [data-action="open-places"]');
    await page.waitForSelector('#place-search', { timeout: 15000 });
    await page.fill('#place-search', 'Арбат');
    await page.waitForFunction(() => document.querySelectorAll('.result-row').length > 0, null, { timeout: 15000, polling: 200 });
    const resultCount = await page.locator('.result-row').count();
    console.log('[flow] places search Арбат -> ' + resultCount + ' results');
    await page.waitForTimeout(500);
    await shot(page, 'desktop-places-arbat', {
      label: 'Desktop places modal with search Арбат',
      action: 'Escape map -> Escape menu -> click [data-action=open-places] -> #place-search="Арбат" -> wait .result-row',
      device: 'desktop', context: DESKTOP_CTX,
      extra: { query: 'Арбат', resultCount },
    });
  } finally {
    await context.close();
  }
}

async function captureMobile(browser) {
  console.log('[flow] mobile ' + MOBILE_VIEWPORT.width + 'x' + MOBILE_VIEWPORT.height + ' (hasTouch, isMobile) @ ' + TARGET_URL);
  const context = await browser.newContext({ viewport: MOBILE_VIEWPORT, deviceScaleFactor: 1, hasTouch: true, isMobile: true, reducedMotion: 'reduce', locale: 'ru-RU' });
  const page = await context.newPage();
  hookErrors(page);
  try {
    await page.goto(TARGET_URL, { waitUntil: 'domcontentloaded', timeout: 60000 });
    await page.waitForSelector('.cover', { timeout: 60000 });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForFunction(() => !!(window.__bikeMoscow && window.__bikeMoscow.getState().phase === 'cover'), null, { timeout: 30000, polling: 200 });
    await settle(page, 2500);
    await shot(page, 'mobile-cover', {
      label: 'Mobile 390x844 cover (hasTouch, isMobile)',
      action: 'mobile context; goto ?quality=low; wait .cover; settle 2.5 s',
      device: 'mobile', context: MOBILE_CTX,
    });

    await page.tap('[data-action="go-start"]');
    await page.waitForFunction(() => window.__bikeMoscow.getState().phase === 'ride', null, { timeout: 120000, polling: 200 });
    await page.waitForSelector('.hud', { timeout: 30000 });
    await settle(page, 1500);
    await shot(page, 'mobile-ride', {
      label: 'Mobile 390x844 ride after tapping start',
      action: 'tap [data-action=go-start]; wait phase=ride; settle 1.5 s',
      device: 'mobile', context: MOBILE_CTX,
    });
  } finally {
    await context.close();
  }
}

function runAssertions() {
  const byId = Object.fromEntries(records.map((r) => [r.id, r]));
  const checks = [];
  const add = (name, pass, detail) => checks.push({ name, pass: !!pass, detail: detail || '' });
  const has = (id) => byId[id];
  if (has('desktop-cover')) add('desktop-cover phase=cover 1440x900', has('desktop-cover').state.phase === 'cover' && has('desktop-cover').viewport.width === 1440 && has('desktop-cover').viewport.height === 900);
  if (has('desktop-ride-first')) add('desktop-ride-first phase=ride viewMode=first', has('desktop-ride-first').state.phase === 'ride' && has('desktop-ride-first').state.viewMode === 'first');
  if (has('desktop-ride-third')) add('desktop-ride-third viewMode=third', has('desktop-ride-third').state.viewMode === 'third');
  if (has('desktop-moved')) add('desktop-moved moved > 1 m', has('desktop-moved').extra && has('desktop-moved').extra.movedMeters > 1);
  if (has('desktop-map')) add('desktop-map modal=map', has('desktop-map').state.modal === 'map');
  if (has('desktop-places-arbat')) add('desktop-places-arbat modal=places with results', has('desktop-places-arbat').state.modal === 'places' && has('desktop-places-arbat').extra && has('desktop-places-arbat').extra.resultCount > 0);
  if (has('mobile-cover')) add('mobile-cover 390x844 hasTouch+isMobile', has('mobile-cover').viewport.width === 390 && has('mobile-cover').viewport.height === 844 && has('mobile-cover').context.hasTouch && has('mobile-cover').context.isMobile && has('mobile-cover').layout.pointerCoarse);
  if (has('mobile-ride')) add('mobile-ride phase=ride', has('mobile-ride').state.phase === 'ride');
  add('all screenshots non-blank (stdDev floor ' + BLANK_STDDEV_FLOOR + ')', records.every((r) => !r.blankSuspect));
  return checks;
}

function compareWithBaseline(baseline) {
  const failures = [];
  const lines = [];
  const tol = baseline.meanLuminanceTolerance || MEAN_LUMINANCE_TOLERANCE;
  for (const rec of records) {
    const b = (baseline.shots || []).find((s) => s.id === rec.id);
    if (!b) { failures.push(rec.id + ': no baseline entry'); continue; }
    if (b.viewport.width !== rec.viewport.width || b.viewport.height !== rec.viewport.height) failures.push(rec.id + ': viewport differs from baseline');
    const delta = round2(rec.meanLuminance - b.meanLuminance);
    const sameHash = rec.sha256 === b.sha256;
    lines.push('  ' + rec.id.padEnd(22) + ' meanLum ' + rec.meanLuminance + ' vs ' + b.meanLuminance + ' (delta ' + delta + ') hash ' + (sameHash ? 'identical' : 'changed'));
    if (Math.abs(delta) > tol) failures.push(rec.id + ': meanLuminance delta ' + delta + ' exceeds tolerance ' + tol);
    if (rec.blankSuspect) failures.push(rec.id + ': blank suspect');
  }
  return { failures, lines };
}

let exitCode = 0;
const browser = await chromium.launch({ executablePath: CHROME, headless: true, args: BROWSER_ARGS });
try {
  if (ONLY !== 'mobile') await captureDesktop(browser);
  if (ONLY !== 'desktop') await captureMobile(browser);

  const assertions = runAssertions();
  for (const c of assertions) console.log('[assert] ' + (c.pass ? 'PASS' : 'FAIL') + ' ' + c.name + (c.detail ? ' - ' + c.detail : ''));
  if (assertions.some((c) => !c.pass)) exitCode = 1;

  let pwVersion = 'unknown';
  try { pwVersion = JSON.parse(fs.readFileSync(path.join(ROOT, 'node_modules', 'playwright-core', 'package.json'), 'utf8')).version; } catch {}
  const meta = {
    schema: 'bike-moscow/visual-baseline@1',
    generatedAt: new Date().toISOString(),
    tool: 'tools/qa/visual-check.mjs',
    target: TARGET_URL,
    baseUrl: BASE_URL,
    quality: 'low',
    screenshotTimeoutMs: SCREENSHOT_TIMEOUT_MS,
    meanLuminanceTolerance: MEAN_LUMINANCE_TOLERANCE,
    luminanceDefinition: 'Rec.709 luma 0.2126*R + 0.7152*G + 0.0722*B on 8-bit sRGB pixels, 0..255',
    hashPolicy: 'sha256 recorded per screenshot; pixel hashes may vary between runs, so --check compares meanLuminance/blankness and reports hash equality informationally.',
    browser: browser.version(),
    playwrightCore: pwVersion,
    platform: process.platform,
    node: process.version,
    chromePath: CHROME,
    browserArgs: BROWSER_ARGS,
    conditions: {
      desktopViewport: DESKTOP_VIEWPORT,
      mobileViewport: MOBILE_VIEWPORT,
      deviceScaleFactor: 1,
      mobileContext: MOBILE_CTX,
      reducedMotion: 'reduce',
      screenshotAnimations: 'disabled',
      quality: 'low',
    },
    pageErrors,
    assertions: assertions.map((c) => ({ name: c.name, pass: c.pass })),
    shots: records,
  };

  if (CHECK) {
    if (!fs.existsSync(DATA_FILE)) throw new Error('No baseline at ' + DATA_FILE);
    const baseline = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
    const { failures, lines } = compareWithBaseline(baseline);
    console.log('[compare] against ' + DATA_FILE + ' (tolerance +/-' + MEAN_LUMINANCE_TOLERANCE + ' mean luminance)');
    for (const l of lines) console.log(l);
    fs.writeFileSync(path.join(CURRENT_DIR, 'visual-current.json'), JSON.stringify(meta, null, 2) + '\n');
    if (failures.length) { for (const f of failures) console.log('[FAIL] ' + f); exitCode = 1; }
    else console.log('[compare] PASS: mean luminance within tolerance and no blank frames');
  } else {
    fs.writeFileSync(DATA_FILE, JSON.stringify(meta, null, 2) + '\n');
    console.log('[write] ' + DATA_FILE + ' (' + records.length + ' shots)');
  }
  console.log('[done] ' + records.length + ' screenshots, exit ' + exitCode + ', pageErrors ' + pageErrors.length);
  if (pageErrors.length) console.log(pageErrors.slice(0, 10).join('\n'));
} finally {
  await browser.close();
}
process.exit(exitCode);
