#!/usr/bin/env node
// BIKE MOSCOW 2.0 — V2 baseline visual evaluation suite (MASTER_GOAL_V2.md §5, 25 locations).
//
// Captures, for each of the 25 mandated locations:
//   - a ground-level first-person bicycle view (after the safe-teleport + landing completes), and
//   - an elevated view where practical (the first frame of the teleport's own aerial approach,
//     before the landing interpolation descends to eye height).
//
// Evidence discipline:
//   * real headless system Chrome on the hardware GPU (ANGLE Metal), never SwiftShader;
//   * the build actually served by the local URL is recorded and must match dist/index.html;
//   * only the app's public QA API is used: window.__bikeMoscow.teleport()/setView()/getState()/getStats();
//   * the ride HUD is hidden for the screenshots with a runtime-injected CSS rule (no source change),
//     so the evaluation frames are not occluded by HUD; the state is still recorded in full;
//   * no source, renderer or graphic code is modified by this script.
//
// Usage:
//   node tools/qa/visual-suite-v2.mjs                  capture all 25 -> research/visual_v2/baseline/
//   node tools/qa/visual-suite-v2.mjs --only=01,05     recapture a subset (merges into index)
//   node tools/qa/visual-suite-v2.mjs --tag=after-fix  write to research/visual_v2/after-fix/ + index
//   node tools/qa/visual-suite-v2.mjs --skip-elevated  ground only
//   node tools/qa/visual-suite-v2.mjs --help
//
// Env: BIKE_VISUAL_URL (default http://127.0.0.1:4173), BIKE_CHROME, BIKE_VISUAL_QUALITY=low|default.
// Notes for the index are read from research/visual_v2/baseline_notes.json when present
// (per-location {ground, elevated, verdict} strings) and merged on every run.
//
// The default run is deterministic in choices (fixed coordinates/headings) but not byte-identical:
// traffic, pedestrians, water, cloud and timing make pixel hashes vary. Compare the same views by eye.

import { chromium } from 'playwright-core';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import crypto from 'node:crypto';
import os from 'node:os';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const argv = process.argv.slice(2);
if (argv.includes('--help') || argv.includes('-h')) {
  console.log([
    'BIKE MOSCOW 2.0 — V2 baseline visual suite (25 locations, MASTER_GOAL_V2 §5)',
    '',
    '  node tools/qa/visual-suite-v2.mjs [--only=01,05] [--tag=name] [--skip-elevated]',
    '      [--url=http://127.0.0.1:4173] [--quality=low|default] [--allow-software]',
    '',
    'Defaults: out research/visual_v2/baseline/, index research/visual_v2/baseline_index.json,',
    '          quality=low (same preset as the existing QA visual baseline), viewport 1440x900 @ DPR 1.',
    'Requires real hardware WebGL (ANGLE Metal): software/SwiftShader is rejected unless --allow-software.',
  ].join('\n'));
  process.exit(0);
}
const argValue = (name) => { const p = argv.find((a) => a.startsWith('--' + name + '=')); return p ? p.slice(name.length + 3) : null; };
const ONLY = (argValue('only') || '').split(',').map((s) => s.trim()).filter(Boolean);
const TAG = argValue('tag');
const SKIP_ELEVATED = argv.includes('--skip-elevated');
const ALLOW_SOFTWARE = argv.includes('--allow-software');
const QUALITY = (argValue('quality') || process.env.BIKE_VISUAL_QUALITY || 'low').toLowerCase();
if (!['low', 'default'].includes(QUALITY)) { console.error('--quality must be low or default'); process.exit(2); }
const BASE_URL = (argValue('url') || process.env.BIKE_VISUAL_URL || 'http://127.0.0.1:4173').replace(/\/+$/, '');
const TARGET_URL = BASE_URL + '/?quality=' + QUALITY;
const CHROME = process.env.BIKE_CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
// Hardware-GPU Chrome flags used by the existing GPU benchmark (ANGLE Metal on Apple M2).
// Deliberately no --use-angle=swiftshader / --enable-unsafe-swiftshader.
const BROWSER_ARGS = ['--no-sandbox', '--enable-webgl', '--ignore-gpu-blocklist', '--enable-precise-memory-info'];
const VIEWPORT = { width: 1440, height: 900 };
const HIDE_HUD_CSS = '#ui { display: none !important; }';
const TAG_DIR = TAG ? path.join('research', 'visual_v2', TAG) : path.join('research', 'visual_v2', 'baseline');
const OUT_DIR = path.resolve(ROOT, TAG_DIR);
const INDEX_PATH = path.resolve(ROOT, argValue('index') || (TAG ? path.join('research', 'visual_v2', TAG + '_index.json') : 'research/visual_v2/baseline_index.json'));
const NOTES_PATH = path.join(ROOT, 'research', 'visual_v2', 'baseline_notes.json');
const GALLERY_PATH = path.join(OUT_DIR, 'index.html');
const BLANK_STDDEV_FLOOR = 4;

// The 25 locations mandated by MASTER_GOAL_V2.md §5, in the mandated order.
// Coordinates/headings were chosen from the running app's own data (START_PLACES, tile roads,
// and tile building/green statistics) so each view is a real, reachable place. See `viewpoint`.
const LOCATIONS = [
  { item: 1, slug: 'red-square', title: 'Red Square', titleRu: 'Красная площадь', lat: 55.75373, lon: 37.62076, heading: 140,
    viewpoint: 'START_PLACES red-square (heading 140): the curated start inside Red Square.' },
  { item: 2, slug: 'saint-basil', title: "Saint Basil's Cathedral", titleRu: 'Собор Василия Блаженного', lat: 55.75355, lon: 37.62240, heading: 158,
    viewpoint: 'Red Square near GUM looking SE at the cathedral; same viewpoint as the 038 landmark spotcheck.' },
  { item: 3, slug: 'kremlin-embankment', title: 'Kremlin Embankment', titleRu: 'Кремлёвская набережная', lat: 55.74910, lon: 37.61907, heading: 255,
    viewpoint: 'Road centreline point for Кремлёвская набережная from tile roads (cls 2), heading west along the wall.' },
  { item: 4, slug: 'tverskaya', title: 'Tverskaya Street', titleRu: 'Тверская улица', lat: 55.76447, lon: 37.60575, heading: 315,
    viewpoint: 'Тверская улица centreline point (cls 2, 13.6 m), heading NW down the street.' },
  { item: 5, slug: 'bolshoi-theatre', title: 'Bolshoi Theatre', titleRu: 'Большой театр', lat: 55.75900, lon: 37.61860, heading: 0,
    viewpoint: 'Theatre Square south of the Bolshoi facing north, as used by the 038 landmark spotcheck.' },
  { item: 6, slug: 'old-arbat', title: 'Old Arbat', titleRu: 'Старый Арбат', lat: 55.74952, lon: 37.59180, heading: 60,
    viewpoint: 'Старый Арбат pedestrian street, shifted from the in-building start point to the street centreline (улица Арбат, cls 8).' },
  { item: 7, slug: 'new-arbat', title: 'New Arbat', titleRu: 'Новый Арбат', lat: 55.75245, lon: 37.59080, heading: 270,
    viewpoint: 'Novy Arbat roadway, heading west between the book-houses.' },
  { item: 8, slug: 'moscow-city', title: 'Moscow City', titleRu: 'Москва-Сити', lat: 55.74520, lon: 37.53850, heading: 4,
    viewpoint: 'Viewpoint across the river by Hotel Ukraina; same request as the 038 landmark spotcheck (safe-teleport may shift it).' },
  { item: 9, slug: 'gorky-park', title: 'Gorky Park', titleRu: 'Парк Горького', lat: 55.72920, lon: 37.60080, heading: 300,
    viewpoint: 'START_PLACES gorky (heading 300). Both 300 and 180 face an open lawn with the skyline; no park detail is near this point.' },
  { item: 10, slug: 'zaryadye', title: 'Zaryadye Park', titleRu: 'Зарядье', lat: 55.75121, lon: 37.62895, heading: 260,
    viewpoint: 'START_PLACES zaryadye (heading 260). Headings 260 and 180 both show an open lawn with sparse trees; the park reads as an empty field at ground level.' },
  { item: 11, slug: 'msu', title: 'Moscow State University', titleRu: 'МГУ', lat: 55.70500, lon: 37.53500, heading: 232,
    viewpoint: 'Viewpoint south of the main building facing the tower (038 spotcheck coordinates).' },
  { item: 12, slug: 'vorobyovy-gory', title: 'Vorobyovy Gory', titleRu: 'Воробьёвы горы', lat: 55.71090, lon: 37.54360, heading: 320,
    viewpoint: 'Sparrow Hills park path above the Moskva River bend (park POI 55.7131,37.5443 area), looking NW toward the MSU spire.' },
  { item: 13, slug: 'vdnkh', title: 'VDNKh', titleRu: 'ВДНХ', lat: 55.82450, lon: 37.63760, heading: 0,
    viewpoint: 'VDNKh main entrance from the south (038 spotcheck coordinates), facing the arch.' },
  { item: 14, slug: 'ostankino', title: 'Ostankino', titleRu: 'Останкино', lat: 55.82258, lon: 37.61676, heading: 225,
    viewpoint: 'Новомосковская улица ~450 m NE of the tower; building-polygon sightline test from tower to viewpoint is clear (80 m..430 m), heading 225 at the tower.' },
  { item: 15, slug: 'luzhniki', title: 'Luzhniki', titleRu: 'Лужники', lat: 55.71480, lon: 37.55800, heading: 291,
    viewpoint: 'Viewpoint ENE of the stadium toward the arena (038 spotcheck coordinates).' },
  { item: 16, slug: 'patriarch-ponds', title: "Patriarch's Ponds", titleRu: 'Патриаршие пруды', lat: 55.76405, lon: 37.59100, heading: 90,
    viewpoint: 'West shore of the pond (water centroid 55.76376,37.59226), heading 90 east across the water; the START_PLACES point at heading 120 faced a lawn.' },
  { item: 17, slug: 'kitay-gorod', title: 'Kitay-Gorod', titleRu: 'Китай-город', lat: 55.75670, lon: 37.63000, heading: 80,
    viewpoint: 'Никольская улица deeper in Kitay-Gorod, heading east along the pedestrian street (first point sat on the open Red Square edge).' },
  { item: 18, slug: 'chistye-prudy', title: 'Chistye Prudy', titleRu: 'Чистые пруды', lat: 55.76587, lon: 37.63903, heading: 220,
    viewpoint: 'Чистые пруды metro / boulevard point from the search index, facing the pond.' },
  { item: 19, slug: 'soviet-courtyard', title: 'Typical Soviet residential courtyard', titleRu: 'Типичный советский двор', lat: 55.78022, lon: 37.44169, heading: 0,
    viewpoint: 'Largest green-polygon centroid in a tile with 13 style-2 (soviet) buildings within 70 m (tile -11_-3); ground view shows a long panel block and roadside green, not an enclosed yard.' },
  { item: 20, slug: 'modern-residential', title: 'Typical modern residential district', titleRu: 'Типичный современный жилой район', lat: 55.78465, lon: 37.70352, heading: 200,
    viewpoint: 'Малая Семёновская улица in tile 5_-4, a top style-3 (modern) cluster (112 style-3 buildings); heading SW. Ground view shows park lawn/trees, not distinctive modern massing.' },
  { item: 21, slug: 'major-intersection', title: 'Major Moscow intersection', titleRu: 'Крупный московский перекрёсток', lat: 55.76950, lon: 37.59688, heading: 330,
    viewpoint: 'Тверская улица centreline at the Garden Ring (Садовая-Триумфальная) junction, heading NW.' },
  { item: 22, slug: 'residential-street', title: 'Residential street', titleRu: 'Жилая улица', lat: 55.67793, lon: 37.56290, heading: 20,
    viewpoint: 'Профсоюзная улица at the Профсоюзная metro, a residential avenue, heading NE.' },
  { item: 23, slug: 'forest-park', title: 'Forest park', titleRu: 'Лесопарк', lat: 55.79956, lon: 37.67150, heading: 270,
    viewpoint: 'Sokolniki Park POI (55.79956,37.67150), heading 270 into the forest; the START_PLACES point at 55.7957,37.6753 sat by a road and a tower.' },
  { item: 24, slug: 'river-bridge', title: 'Bridge crossing the Moscow River', titleRu: 'Мост через Москву-реку', lat: 55.68562, lon: 37.66527, heading: 185,
    viewpoint: 'Нагатинский мост mid-span (class-2, 10.2 m, проспект Андропова) inside the river water bbox 55.6843-55.6871, heading south along the bridge.' },
  { item: 25, slug: 'peripheral-mkad', title: 'Peripheral district near MKAD', titleRu: 'Периферийный район у МКАД', lat: 55.88800, lon: 37.72000, heading: 150,
    viewpoint: 'Трудовая улица near the north-eastern MKAD stretch, heading SE along the residential street.' },
].map((s, i) => ({ ...s, id: String(s.item).padStart(2, '0') + '_' + s.slug, order: i }));
const SELECTED = ONLY.length ? LOCATIONS.filter((l) => ONLY.some((o) => l.id === o || l.id.startsWith(o.padStart(2, '0') + '_') || l.slug === o)) : LOCATIONS;
if (!SELECTED.length) { console.error('--only matched no location: ' + ONLY.join(',')); process.exit(2); }

fs.mkdirSync(OUT_DIR, { recursive: true });
fs.mkdirSync(path.dirname(INDEX_PATH), { recursive: true });

function round2(n) { return Math.round(n * 100) / 100; }
function sha(buf) { return crypto.createHash('sha256').update(buf).digest('hex'); }
function haversine(aLat, aLon, bLat, bLon) {
  const R = 6371008.8, D = Math.PI / 180;
  const s = Math.sin((bLat - aLat) * D / 2) ** 2 + Math.cos(aLat * D) * Math.cos(bLat * D) * Math.sin((bLon - aLon) * D / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(s));
}

// --- minimal PNG decoder (8-bit RGB/RGBA, non-interlaced) — no extra dependency ---
function decodePng(buf) {
  if (buf.length < 8 || buf.readUInt32BE(0) !== 0x89504e47 || buf.readUInt32BE(4) !== 0x0d0a1a0a) throw new Error('Not a PNG screenshot');
  let pos = 8; let ihdr = null; const idat = [];
  while (pos + 8 <= buf.length) {
    const len = buf.readUInt32BE(pos); const type = buf.toString('ascii', pos + 4, pos + 8);
    const data = buf.subarray(pos + 8, pos + 8 + len);
    if (type === 'IHDR') ihdr = { width: data.readUInt32BE(0), height: data.readUInt32BE(4), bitDepth: data[8], colorType: data[9], interlace: data[12] };
    else if (type === 'IDAT') idat.push(data);
    else if (type === 'IEND') break;
    pos += 12 + len;
  }
  if (!ihdr) throw new Error('PNG has no IHDR');
  const channels = ihdr.colorType === 2 ? 3 : ihdr.colorType === 6 ? 4 : 0;
  if (!channels || ihdr.bitDepth !== 8 || ihdr.interlace !== 0) throw new Error('Unsupported PNG format');
  const width = ihdr.width, height = ihdr.height, bpp = channels, stride = width * bpp;
  const raw = zlib.inflateSync(Buffer.concat(idat));
  const out = Buffer.alloc(height * stride); let p = 0;
  for (let y = 0; y < height; y++) {
    const filter = raw[p++]; const row = y * stride;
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
      else if (filter === 4) { const pp = a + b - c; const pa = Math.abs(pp - a), pb = Math.abs(pp - b), pc = Math.abs(pp - c); v = cur + (pa <= pb && pa <= pc ? a : pb <= pc ? b : c); }
      else throw new Error('Bad PNG filter ' + filter);
      out[row + x] = v & 0xff;
    }
    p += stride;
  }
  return { width, height, channels, data: out };
}
function pngMetrics(buf) {
  const img = decodePng(buf); const { width, height, channels: ch, data } = img; const stride = width * ch;
  let sum = 0, sumSq = 0;
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
    const i = y * stride + x * ch; const lum = 0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2];
    sum += lum; sumSq += lum * lum;
  }
  const n = width * height; const mean = sum / n; const sd = Math.sqrt(Math.max(0, sumSq / n - mean * mean));
  return { width, height, meanLuminance: round2(mean), luminanceStdDev: round2(sd), blankSuspect: sd < BLANK_STDDEV_FLOOR || mean < 2 || mean > 253 };
}

function loadJson(p, fallback) { try { return JSON.parse(fs.readFileSync(p, 'utf8')); } catch { return fallback; } }
function buildInfo() {
  const htmlPath = path.join(ROOT, 'dist', 'index.html');
  const html = fs.existsSync(htmlPath) ? fs.readFileSync(htmlPath, 'utf8') : '';
  const jsRef = (html.match(/assets\/index-[^"']+\.js/) || [null])[0];
  const jsPath = jsRef ? path.join(ROOT, 'dist', jsRef) : null;
  const jsBuf = jsPath && fs.existsSync(jsPath) ? fs.readFileSync(jsPath) : Buffer.alloc(0);
  return { distIndexHtml: 'dist/index.html', indexHtmlSha256: sha(Buffer.from(html)), js: jsRef, jsBytes: jsBuf.length, jsSha256: sha(jsBuf), distExists: fs.existsSync(htmlPath) };
}

const pageErrors = []; const consoleErrors = []; const failedRequests = [];
function hook(page) {
  page.on('pageerror', (e) => pageErrors.push(String(e && e.message || e)));
  page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text()); });
  page.on('response', (r) => { if (r.status() >= 400) failedRequests.push('http ' + r.status() + ' ' + r.url()); });
  page.on('requestfailed', (r) => failedRequests.push('requestfailed ' + r.url() + ' (' + (r.failure() ? r.failure().errorText : '?') + ')'));
}
async function settleFrames(page, n = 2) {
  await page.evaluate((count) => new Promise((resolve) => { let i = 0; const tick = () => { if (++i >= count) resolve(true); else requestAnimationFrame(tick); }; requestAnimationFrame(tick); setTimeout(() => resolve(false), 5000); }), n);
}
function emptyShotRecord() { return null; }

async function main() {
  if (!fs.existsSync(CHROME)) throw new Error('Chrome not found: ' + CHROME);
  const startedAt = new Date().toISOString();
  const dist = buildInfo();
  console.log('[setup] url=' + TARGET_URL + ' out=' + path.relative(ROOT, OUT_DIR) + ' quality=' + QUALITY);
  const browser = await chromium.launch({ executablePath: CHROME, headless: true, args: BROWSER_ARGS });
  let exitCode = 0;
  try {
    const context = await browser.newContext({ viewport: VIEWPORT, deviceScaleFactor: 1, reducedMotion: 'reduce', locale: 'ru-RU' });
    const page = await context.newPage(); hook(page); page.setDefaultTimeout(120000);
    const t0 = Date.now();
    await page.goto(TARGET_URL, { waitUntil: 'domcontentloaded', timeout: 90000 });
    await page.waitForSelector('.cover', { timeout: 90000 });
    await page.waitForFunction(() => !!(window.__bikeMoscow && window.__bikeMoscow.getState().phase === 'cover'), null, { timeout: 60000, polling: 100 });
    await page.evaluate(() => window.__bikeMoscow.ready);
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(1500);
    const bootMs = Date.now() - t0;
    const gpu = await page.evaluate(() => {
      const gl = document.getElementById('view').getContext('webgl2') || document.getElementById('view').getContext('webgl');
      if (!gl) return null; const e = gl.getExtension('WEBGL_debug_renderer_info');
      return { renderer: e ? gl.getParameter(e.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER), vendor: e ? gl.getParameter(e.UNMASKED_VENDOR_WEBGL) : gl.getParameter(gl.VENDOR) };
    });
    const pageHtml = await page.content();
    const servedJsRef = (pageHtml.match(/assets\/index-[^"']+\.js/) || [null])[0];
    const scriptUrls = await page.evaluate(() => [...document.scripts].map((s) => s.src));
    const sw = /swiftshader|llvmpipe|software/i.test(String(gpu && gpu.renderer || ''));
    console.log('[gpu] ' + (gpu ? gpu.renderer : 'null') + ' | vendor ' + (gpu ? gpu.vendor : 'null'));
    if (!gpu) throw new Error('WebGL context unavailable');
    if (sw && !ALLOW_SOFTWARE) throw new Error('Software WebGL detected (' + gpu.renderer + '); this suite requires hardware GPU. Pass --allow-software only for a labelled fallback.');
    if (servedJsRef !== dist.js) throw new Error('Served build (' + servedJsRef + ') does not match dist/index.html (' + dist.js + ')');
    console.log('[build] served ' + servedJsRef + ' matches dist; js sha256 ' + dist.jsSha256.slice(0, 16) + '…');
    await page.addStyleTag({ content: HIDE_HUD_CSS });
    const browserVersion = browser.version();

    let index = loadJson(INDEX_PATH, null);
    const freshIndex = !index || index.schema !== 'bike-moscow/visual-v2-baseline@1';
    if (freshIndex) index = { schema: 'bike-moscow/visual-v2-baseline@1', locations: [], shots: [] };
    // preserve prior records for locations not recaptured this run (--only / --tag merge)
    const oldById = new Map((index.locations || []).map((l) => [l.id, l]));
    const oldShots = new Map((index.shots || []).map((s) => [s.locationId + '|' + s.view, s]));
    const notesBundle = loadJson(NOTES_PATH, null);
    const notesById = (notesBundle && notesBundle.locations) || {};

    const captured = new Map();
    for (const loc of SELECTED) {
      const tSite = Date.now();
      console.log('\n[site ' + loc.id + '] ' + loc.title + ' — ' + loc.lat + ',' + loc.lon + ' heading ' + loc.heading);
      const req = { lat: loc.lat, lon: loc.lon, heading: loc.heading };
      let elevated = null, ground = null, failure = null, stateRide = null, stats = null, shiftM = null, landingSeen = false;
      try {
        await page.evaluate(({ lat, lon, heading }) => {
          window.__bikeMoscow.setView('first');
          window.__vmTeleport = window.__bikeMoscow.teleport(lat, lon, heading);
          window.__vmTeleport.catch((e) => { window.__vmTeleportError = String(e && e.message || e); });
        }, req);
        if (!SKIP_ELEVATED) {
          try {
            await page.waitForFunction(() => window.__bikeMoscow.getState().phase === 'landing', null, { timeout: 40000, polling: 20 });
            landingSeen = true;
            const tLand = Date.now();
            const png = await page.screenshot({ type: 'png', timeout: 60000, caret: 'hide', animations: 'allow' });
            const delay = Date.now() - tLand;
            const m = pngMetrics(png);
            const fname = loc.id + '_elevated.png';
            fs.writeFileSync(path.join(OUT_DIR, fname), png);
            elevated = { locationId: loc.id, view: 'elevated', file: path.posix.join(path.relative(ROOT, OUT_DIR).split(path.sep).join('/'), fname), width: m.width, height: m.height, bytes: png.length, sha256: sha(png), meanLuminance: m.meanLuminance, luminanceStdDev: m.luminanceStdDev, blankSuspect: m.blankSuspect, capturedAt: new Date().toISOString(), screenshotMs: delay, msAfterLandingDetected: Date.now() - tLand };
            console.log('  [elevated] captured ' + delay + ' ms after landing phase detected, meanLum=' + m.meanLuminance + ' sd=' + m.luminanceStdDev);
          } catch (e) {
            console.log('  [elevated] SKIPPED — landing phase not observed: ' + String(e && e.message || e).split('\n')[0].slice(0, 200));
          }
        }
        await page.waitForFunction(() => window.__bikeMoscow.getState().phase === 'ride', null, { timeout: 90000, polling: 50 });
        await page.waitForFunction(() => { const s = window.__bikeMoscow.getStats(); return s.pending === 0 && s.queued === 0; }, null, { timeout: 30000, polling: 100 }).catch(() => {});
        await page.waitForTimeout(900);
        await settleFrames(page, 2);
        await page.waitForTimeout(150);
        stateRide = await page.evaluate(() => window.__bikeMoscow.getState());
        stats = await page.evaluate(() => window.__bikeMoscow.getStats());
        shiftM = round2(haversine(loc.lat, loc.lon, stateRide.lat, stateRide.lon));
        const tShot = Date.now();
        const png = await page.screenshot({ type: 'png', timeout: 60000, caret: 'hide', animations: 'disabled' });
        const shotMs = Date.now() - tShot;
        const m = pngMetrics(png);
        const fname = loc.id + '_ground.png';
        fs.writeFileSync(path.join(OUT_DIR, fname), png);
        ground = { locationId: loc.id, view: 'ground', file: path.posix.join(path.relative(ROOT, OUT_DIR).split(path.sep).join('/'), fname), width: m.width, height: m.height, bytes: png.length, sha256: sha(png), meanLuminance: m.meanLuminance, luminanceStdDev: m.luminanceStdDev, blankSuspect: m.blankSuspect, capturedAt: new Date().toISOString(), screenshotMs: shotMs };
        console.log('  [ground] phase=' + stateRide.phase + ' view=' + stateRide.view + ' place=' + stateRide.place + ' shift=' + shiftM + 'm meanLum=' + m.meanLuminance + ' sd=' + m.luminanceStdDev);
      } catch (e) {
        failure = String(e && e.message || e).split('\n')[0].slice(0, 400);
        console.log('  [FAIL] ' + failure);
        try { stateRide = await page.evaluate(() => window.__bikeMoscow.getState()); } catch {}
        // Recover: return to a known-good state if the page is stuck in landing/wait.
        try { await page.waitForFunction(() => window.__bikeMoscow.getState().phase === 'ride', null, { timeout: 30000, polling: 100 }); } catch {}
      }
      const old = oldById.get(loc.id) || {};
      const rec = {
        id: loc.id, item: loc.item, slug: loc.slug, title: loc.title, titleRu: loc.titleRu, viewpoint: loc.viewpoint,
        requested: req,
        landed: stateRide ? { lat: round2(stateRide.lat * 1e5) / 1e5, lon: round2(stateRide.lon * 1e5) / 1e5, heading: round2(stateRide.heading), place: stateRide.place } : (old.landed || null),
        shiftM: shiftM === null ? (old.shiftM ?? null) : shiftM,
        landingSeen: landingSeen || (elevated ? true : (old.landingSeen ?? false)),
        state: stateRide || old.state || null,
        stats: stats ? { loaded: stats.loaded, pending: stats.pending, queued: stats.queued, buildings: stats.buildings, trees: stats.trees, landmarks: stats.landmarks, triangles: stats.triangles, rendererCalls: stats.rendererCalls, rendererTriangles: stats.rendererTriangles, pixelRatio: stats.pixelRatio, fps: round2(stats.fps || 0), cars: stats.cars, pedestrians: stats.pedestrians } : (old.stats || null),
        ground: ground || old.ground || null,
        elevated: elevated || old.elevated || null,
        missing: !(ground || old.ground),
        error: failure || old.error || null,
        notes: notesById[loc.id] || old.notes || null,
        capturedThisRun: true,
        capturedAt: new Date().toISOString(),
        captureMs: Date.now() - tSite,
      };
      captured.set(loc.id, rec);
    }

    // Merge with previous index (keep all 25 order).
    const mergedLocations = LOCATIONS.map((loc) => captured.get(loc.id) || oldById.get(loc.id) || { id: loc.id, item: loc.item, slug: loc.slug, title: loc.title, titleRu: loc.titleRu, viewpoint: loc.viewpoint, requested: { lat: loc.lat, lon: loc.lon, heading: loc.heading }, ground: null, elevated: null, missing: true, notes: notesById[loc.id] || null });
    for (const l of mergedLocations) { if (!l.capturedThisRun) l.capturedThisRun = false; l.notes = notesById[l.id] || l.notes || null; }
    const shots = [];
    for (const l of mergedLocations) for (const view of ['ground', 'elevated']) { const s = l[view]; if (s) shots.push({ ...s, locationId: l.id, item: l.item, title: l.title, view }); }
    // Normalise note attachment onto shot records too.
    for (const s of shots) { const n = notesById[s.locationId]; if (n) s.note = n[s.view] || null; }
    const missingGround = mergedLocations.filter((l) => !l.ground).map((l) => l.id);
    const missingElevated = mergedLocations.filter((l) => !l.elevated).map((l) => l.id);
    const blankSuspects = shots.filter((s) => s.blankSuspect).map((s) => s.file);
    const totalBytes = shots.reduce((a, s) => a + (s.bytes || 0), 0);
    const indexOut = {
      schema: 'bike-moscow/visual-v2-baseline@1',
      generatedAt: new Date().toISOString(),
      suiteStartedAt: freshIndex ? startedAt : (index.suiteStartedAt || startedAt),
      purpose: 'Baseline visual evaluation suite required before V2 graphics work (MASTER_GOAL_V2.md §5, 25 locations). Evidence only; no source or graphic code changed.',
      source: 'MASTER_GOAL_V2.md §5 VISUAL QUALITY CONTROL',
      build: { ...dist, servedJsRef, scriptUrls, matchesDist: servedJsRef === dist.js },
      environment: {
        host: os.hostname(), platform: process.platform, arch: process.arch, cpu: os.cpus()[0] && os.cpus()[0].model, logicalCpus: os.cpus().length,
        node: process.version, playwrightCore: '1.66.1', chrome: browserVersion, chromePath: CHROME, headless: true, browserArgs: BROWSER_ARGS,
        gpu, software: sw, viewport: VIEWPORT, deviceScaleFactor: 1, reducedMotion: 'reduce', locale: 'ru-RU', quality: QUALITY, targetUrl: TARGET_URL,
        timeOfDay: 'afternoon (app default)', view: 'first-person bicycle camera', hud: 'hidden for screenshots via injected CSS #ui{display:none!important}',
      },
      methodology: {
        ground: 'await teleport(lat,lon,heading) -> phase=ride; wait pending=queued=0; +900 ms settle +2 rAF+150 ms; 1440x900 PNG screenshot',
        elevated: 'capture immediately when phase=landing is observed during teleport; the app\'s own aerial approach pose (camera ~245 m above the target at ~490 m stand-off) before descent; no separate camera hack',
        elevationCaveat: 'elevated frames are the app\'s landing approach, not a controllable orbit camera; they are captured ~0.1-0.6 s after landing starts and therefore show the district from above rather than a framed landmark portrait',
        responseMotion: 'water/clouds/traffic/pedestrians are live; pixel hashes vary between runs — compare by eye, not by hash',
        noteMerge: 'per-location notes come from research/visual_v2/baseline_notes.json (written after inspecting the images) and are merged into this index',
        notesStatus: notesBundle ? 'merged' : 'pending visual review',
      },
      summary: { locations: mergedLocations.length, groundShots: mergedLocations.filter((l) => l.ground).length, elevatedShots: mergedLocations.filter((l) => l.elevated).length, missingGround, missingElevated, blankSuspects, totalBytes },
      locations: mergedLocations,
      shots,
      captureLog: { bootMs, pageErrors: pageErrors.slice(0, 50), consoleErrors: consoleErrors.slice(0, 50), failedRequests: failedRequests.slice(0, 50) },
    };
    fs.writeFileSync(INDEX_PATH, JSON.stringify(indexOut, null, 2));
    writeGallery(indexOut);
    console.log('\n[index] ' + path.relative(ROOT, INDEX_PATH) + ' — locations ' + indexOut.summary.locations + ', ground ' + indexOut.summary.groundShots + ', elevated ' + indexOut.summary.elevatedShots);
    if (missingGround.length) console.log('[warn] missing ground: ' + missingGround.join(', '));
    if (missingElevated.length) console.log('[warn] missing elevated: ' + missingElevated.join(', '));
    if (blankSuspects.length) console.log('[warn] blank-suspect shots: ' + blankSuspects.join(', '));
    if (pageErrors.length) console.log('[warn] page errors: ' + pageErrors.slice(0, 5).join(' | '));
    if (missingGround.length || blankSuspects.length) exitCode = 1;
    await context.close();
  } finally {
    await browser.close();
  }
  process.exitCode = exitCode;
}

function esc(s) { return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
function writeGallery(index) {
  const cards = index.locations.map((l) => {
    const img = (view) => l[view] ? '<a href=\"' + esc(path.basename(l[view].file)) + '\"><img loading=\"lazy\" src=\"' + esc(path.basename(l[view].file)) + '\" alt=\"' + esc(l.title + ' — ' + view) + '\"></a>' : '<div class=\"missing\">not captured</div>';
    const n = l.notes || {};
    return '<section class=\"loc\" id=\"' + esc(l.id) + '\"><h2>' + esc(l.id) + ' · ' + esc(l.title) + ' <small>' + esc(l.titleRu || '') + '</small></h2>' +
      '<p class=\"meta\">requested ' + esc(JSON.stringify(l.requested)) + ' · landed ' + (l.landed ? esc(l.landed.lat + ',' + l.landed.lon + ' / ' + l.landed.heading + '° / ' + l.landed.place) : '—') + ' · shift ' + (l.shiftM ?? '—') + ' m</p>' +
      '<div class=\"pair\"><figure>' + img('ground') + '<figcaption><b>ground</b>' + (n.ground ? ' — ' + esc(n.ground) : '') + '</figcaption></figure>' +
      '<figure>' + img('elevated') + '<figcaption><b>elevated</b>' + (n.elevated ? ' — ' + esc(n.elevated) : '') + '</figcaption></figure></div>' +
      (n.verdict ? '<p class=\"verdict\"><b>verdict:</b> ' + esc(n.verdict) + '</p>' : '') + '</section>';
  }).join('\n');
  const html = ['<!doctype html>', '<html lang=\"en\"><head><meta charset=\"utf-8\"><title>BIKE MOSCOW 2.0 — V2 baseline visual suite</title>', '<style>', 'body{background:#15181c;color:#eee;font:15px/1.45 -apple-system,Segoe UI,Roboto,sans-serif;margin:0;padding:24px 28px 60px}', 'h1{font-size:24px} h2{font-size:18px;margin:28px 0 4px} small{opacity:.55;font-weight:400}', 'a{color:#8ecbff} .meta{opacity:.7;font-size:12px;margin:0 0 8px}', '.pair{display:grid;grid-template-columns:1fr 1fr;gap:14px}', 'figure{margin:0} img{width:100%;height:auto;display:block;border:1px solid #333;border-radius:4px}', 'figcaption{font-size:12px;opacity:.85;padding:5px 2px} .verdict{padding:6px 0;font-size:13px;border-bottom:1px solid #2a2e34}', '.missing{padding:40px;border:1px dashed #666;text-align:center;opacity:.5}', '@media(max-width:900px){.pair{grid-template-columns:1fr}}', '</style></head><body>', '<h1>BIKE MOSCOW 2.0 — V2 baseline visual suite — ' + esc(index.generatedAt) + '</h1>', '<p>MASTER_GOAL_V2 §5 · 25 locations · 1440×900 · hardware GPU (' + esc(index.environment.gpu && index.environment.gpu.renderer) + ') · quality ' + esc(index.environment.quality) + ' · HUD hidden · build ' + esc(index.build.servedJsRef) + '</p>', cards, '</body></html>'].join('\n');
  fs.writeFileSync(GALLERY_PATH, html);
}

main().catch((e) => { console.error('[fatal] ' + (e && e.stack || e)); process.exit(1); });
