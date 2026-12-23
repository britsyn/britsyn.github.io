#!/usr/bin/env node
// tools/qa/profile-v2.mjs -- BIKE MOSCOW 2.0 P1-10 V2 performance budgets and
// profiling harness (roles 086 Frame-time optimisation and profiling, 097
// Performance and memory testing).
//
// Captures a hardware-GPU pre-change baseline on the Phase 0A PASS world.
// Chrome runs on the real GPU (ANGLE Metal on Apple Silicon here): no
// SwiftShader flags. The approach follows tools/qa/gpu-benchmark.mjs
// (hardware args, rAF frame windows) and tools/qa/benchmark.mjs (cold-boot
// resource timing, gzip-9 recompute, performance.memory plus CDP heap usage).
//
// Per scenario (desktop-default, desktop-low, mobile-emulated) it measures:
//   - cold startup: DOMContentLoaded, load, FCP, cover interactive, first playable;
//   - compressed initial download: gzip -9 of every response completed by
//     cover interactive (the preview server serves uncompressed bodies);
//   - 5 s idle rAF window and a 30 s sustained-movement rAF window: median,
//     P95, P99, max frame time, mean FPS, per-second breakdown, hitch counts;
//   - movement is real-time riding: the harness routes Red Square -> Cathedral
//     of Christ the Saviour and an in-page pure-pursuit autopilot holds the
//     throttle and steers along that route. Speed samples prove movement;
//   - memory: JS heap at cover / landing / before / after movement, CDP heap
//     usage after an explicit GC, plus tile and renderer counters;
//   - renderer calls, triangles, pixelRatio and page errors.
//
// Usage (needs dist/ served by vite preview; default http://127.0.0.1:4173):
//   npm run build && npm run preview
//   node tools/qa/profile-v2.mjs
//   node tools/qa/profile-v2.mjs --movement-ms 30000 --out data/benchmarks/v2/baseline.json
// Options: --url --out --chrome --movement-ms --idle-ms --settle-ms --scenario --headed
// Exit code 0 means the measurement completed; it is NOT a PASS verdict.

import { chromium } from 'playwright-core';
import zlib from 'node:zlib';
import crypto from 'node:crypto';
import fsp from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..', '..');
const argv = process.argv.slice(2);
function arg(name, fallback) {
  const i = argv.indexOf('--' + name);
  if (i >= 0 && i + 1 < argv.length) return argv[i + 1];
  const pref = '--' + name + '=';
  const hit = argv.find((a) => a.startsWith(pref));
  return hit ? hit.slice(pref.length) : fallback;
}
const URL_BASE = arg('url', 'http://127.0.0.1:4173').replace(/\/+$/, '');
const OUT_FILE = path.resolve(ROOT, arg('out', 'data/benchmarks/v2/baseline.json'));
const CHROME = arg('chrome', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome');
const MOVE_MS = Number(arg('movement-ms', '30000'));
const IDLE_MS = Number(arg('idle-ms', '5000'));
const SETTLE_MS = Number(arg('settle-ms', '1500'));
const ONLY = arg('scenario', '').split(',').map((s) => s.trim()).filter(Boolean);
const HEADED = argv.includes('--headed');
const CHROME_ARGS = ['--no-sandbox', '--enable-webgl', '--ignore-gpu-blocklist', '--enable-precise-memory-info'];

// Same default start as the cover CTA and one central destination reached by
// the routing graph. The tour crosses the dense historic centre.
const TOUR = { name: 'Храм Христа Спасителя', lat: 55.74452, lon: 37.60551 };
const SCENARIOS = [
  { id: 'desktop-default', description: '1280x800 DPR 1, default quality (5x5 tiles, shadows on)', viewport: { width: 1280, height: 800 }, dpr: 1, isMobile: false, hasTouch: false, query: '', quality: 'default' },
  { id: 'desktop-low', description: '1280x800 DPR 1, ?quality=low (3x3 tiles, shadows off)', viewport: { width: 1280, height: 800 }, dpr: 1, isMobile: false, hasTouch: false, query: '?quality=low', quality: 'low' },
  { id: 'mobile-emulated', description: '390x844 DPR 2, isMobile+hasTouch -> coarse pointer auto-selects low quality; emulation only, not a phone', viewport: { width: 390, height: 844 }, dpr: 2, isMobile: true, hasTouch: true, query: '', quality: 'auto-coarse-low' },
];

const round1 = (v) => (v == null ? null : Math.round(v * 10) / 10);
const round2 = (v) => (v == null ? null : Math.round(v * 100) / 100);
const sha256 = (buf) => crypto.createHash('sha256').update(buf).digest('hex');
const gzip9 = (buf) => zlib.gzipSync(buf, { level: 9 }).length;
function quantile(sorted, p) {
  if (!sorted.length) return null;
  return sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * p))];
}

// ---- in-page probe: rAF recorder + state sampler + pure-pursuit autopilot ----
// Injected before any page script runs. Everything it returns is measurement
// data only; it never mutates the app except through real keyboard events
// (KeyW throttle, KeyA/KeyD steer, dispatched on window so the app's own
// Input handlers treat them exactly like a rider's keys).
function probeInit() {
  const P = { frames: [], states: [], auto: null, stateTimer: null };
  window.__v2perf = P;
  let last = null;
  function frame() {
    const now = performance.now();
    P.frames.push([Math.round(now * 10) / 10, last == null ? null : Math.round((now - last) * 10) / 10]);
    last = now;
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  P.startStates = (everyMs) => {
    P.states = [];
    if (P.stateTimer) clearInterval(P.stateTimer);
    P.stateTimer = setInterval(() => {
      try {
        const s = window.__bikeMoscow.getState();
        const st = window.__bikeMoscow.getStats();
        const m = performance.memory || null;
        P.states.push({
          t: Math.round(performance.now()), x: Math.round(s.x * 100) / 100, z: Math.round(s.z * 100) / 100,
          speedKmh: Math.round(s.speedKmh * 10) / 10, place: s.place, loadedTiles: s.loadedTiles,
          rendererCalls: st.rendererCalls == null ? null : st.rendererCalls,
          rendererTriangles: st.rendererTriangles == null ? null : st.rendererTriangles,
          pixelRatio: st.pixelRatio == null ? null : st.pixelRatio,
          heapUsed: m ? m.usedJSHeapSize : null,
        });
      } catch (e) { P.states.push({ t: Math.round(performance.now()), error: String(e) }); }
    }, everyMs);
  };
  P.stopStates = () => { if (P.stateTimer) clearInterval(P.stateTimer); P.stateTimer = null; };
  P.startRide = (path) => {
    if (!Array.isArray(path) || path.length < 2) throw new Error('empty route path');
    const cum = [0];
    for (let i = 1; i < path.length; i++) cum.push(cum[i - 1] + Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]));
    const keys = new Set();
    const setKey = (code, on) => {
      if (keys.has(code) === on) return;
      if (on) { keys.add(code); window.dispatchEvent(new KeyboardEvent('keydown', { code, bubbles: true, cancelable: true })); }
      else { keys.delete(code); window.dispatchEvent(new KeyboardEvent('keyup', { code, bubbles: true, cancelable: true })); }
    };
    const auto = { startedAt: performance.now(), timer: null, events: [], stuckCount: 0, keys, routePoints: path.length, routeDistanceM: Math.round(cum[cum.length - 1] * 10) / 10 };
    P.auto = auto;
    let nearest = 0; let stuckSince = null; let lastX = null; let lastZ = null;
    setKey('KeyW', true);
    auto.timer = setInterval(() => {
      try {
        const s = window.__bikeMoscow.getState();
        if (s.phase !== 'ride') return;
        let best = nearest; let bestD = Infinity;
        const lo = Math.max(0, nearest - 5); const hi = Math.min(path.length - 1, nearest + 80);
        for (let i = lo; i <= hi; i++) { const d = (path[i][0] - s.x) * (path[i][0] - s.x) + (path[i][1] - s.z) * (path[i][1] - s.z); if (d < bestD) { bestD = d; best = i; } }
        nearest = best;
        const look = 10 + Math.abs(s.speed) * 1.8;
        let ti = nearest;
        while (ti + 1 < path.length && cum[ti] - cum[nearest] < look) ti++;
        const tx = path[ti][0]; const tz = path[ti][1];
        const desired = Math.atan2(-(tx - s.x), -(tz - s.z));
        let err = desired - s.yaw; err = Math.atan2(Math.sin(err), Math.cos(err));
        const dead = 0.07;
        if (err > dead) { setKey('KeyA', true); setKey('KeyD', false); }
        else if (err < -dead) { setKey('KeyD', true); setKey('KeyA', false); }
        else { setKey('KeyA', false); setKey('KeyD', false); }
        if (lastX !== null) {
          const moved = Math.hypot(s.x - lastX, s.z - lastZ);
          if (moved < 0.15 && Math.abs(s.speed) < 0.8) { if (stuckSince == null) stuckSince = performance.now(); }
          else stuckSince = null;
        }
        lastX = s.x; lastZ = s.z;
        if (stuckSince != null && performance.now() - stuckSince > 3000) {
          auto.stuckCount++;
          auto.events.push({ t: Math.round(performance.now()), kind: 'stuck-recover', x: Math.round(s.x), z: Math.round(s.z) });
          stuckSince = null; nearest = Math.max(0, nearest - 10);
          window.__bikeMoscow.recover();
          if (auto.stuckCount > 2) { auto.events.push({ t: Math.round(performance.now()), kind: 'abort-stuck' }); P.stopRide(); }
        }
      } catch (e) { if (auto.events.length < 20) auto.events.push({ t: Math.round(performance.now()), kind: 'error', message: String(e) }); }
    }, 80);
    return { startedAt: auto.startedAt, routePoints: auto.routePoints, routeDistanceM: auto.routeDistanceM };
  };
  P.stopRide = () => {
    const a = P.auto; if (!a) return null;
    if (a.timer) clearInterval(a.timer);
    for (const code of Array.from(a.keys)) { a.keys.delete(code); window.dispatchEvent(new KeyboardEvent('keyup', { code, bubbles: true, cancelable: true })); }
    a.endedAt = performance.now();
    const s = window.__bikeMoscow.getState(); const st = window.__bikeMoscow.getStats();
    return {
      startedAt: a.startedAt, endedAt: a.endedAt, elapsedMs: Math.round(a.endedAt - a.startedAt),
      events: a.events, stuckCount: a.stuckCount,
      endState: { x: s.x, z: s.z, lat: s.lat, lon: s.lon, yaw: s.yaw, speedKmh: Math.round(s.speedKmh * 10) / 10, place: s.place, loadedTiles: s.loadedTiles },
      endStats: { rendererCalls: st.rendererCalls, rendererTriangles: st.rendererTriangles, pixelRatio: st.pixelRatio, loaded: st.loaded, pending: st.pending, queued: st.queued },
    };
  };
}

// In-page helpers (serialized by page.evaluate; must be self-contained).
function snapshotResources() {
  const out = [];
  for (const e of performance.getEntriesByType('navigation')) {
    out.push({ name: e.name, kind: 'navigation', startTime: 0, responseEnd: e.responseEnd, transferSize: e.transferSize || 0, encodedBodySize: e.encodedBodySize || 0, decodedBodySize: e.decodedBodySize || 0 });
  }
  for (const e of performance.getEntriesByType('resource')) {
    out.push({ name: e.name, kind: e.initiatorType || 'resource', startTime: e.startTime, responseEnd: e.responseEnd, transferSize: e.transferSize || 0, encodedBodySize: e.encodedBodySize || 0, decodedBodySize: e.decodedBodySize || 0 });
  }
  return out;
}
function readPerfMemory() {
  return performance.memory ? { usedJSHeapSize: performance.memory.usedJSHeapSize, totalJSHeapSize: performance.memory.totalJSHeapSize, jsHeapSizeLimit: performance.memory.jsHeapSizeLimit } : null;
}
function readGlInfo() {
  const gl = document.getElementById('view').getContext('webgl2');
  const ext = gl && gl.getExtension('WEBGL_debug_renderer_info');
  const nav = performance.getEntriesByType('navigation')[0];
  const paints = {};
  for (const p of performance.getEntriesByType('paint')) paints[p.name] = p.startTime;
  return {
    renderer: ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : null,
    vendor: ext ? gl.getParameter(ext.UNMASKED_VENDOR_WEBGL) : null,
    glVersion: gl ? gl.getParameter(gl.VERSION) : null,
    coarse: matchMedia('(pointer: coarse)').matches,
    innerWidth, innerHeight, devicePixelRatio, paints,
    nav: nav ? { responseStart: nav.responseStart, domInteractive: nav.domInteractive, domContentLoadedEventEnd: nav.domContentLoadedEventEnd, loadEventEnd: nav.loadEventEnd, duration: nav.duration } : null,
    timeOrigin: performance.timeOrigin,
  };
}

// ---- host / build / git metadata -------------------------------------------
function hostInfo() {
  const cpus = os.cpus();
  let cpu = cpus[0] ? cpus[0].model : null;
  try { const v = execFileSync('sysctl', ['-n', 'machdep.cpu.brand_string'], { encoding: 'utf8' }).trim(); if (v) cpu = v; } catch (e) {}
  let hwModel = null; try { hwModel = execFileSync('sysctl', ['-n', 'hw.model'], { encoding: 'utf8' }).trim(); } catch (e) {}
  let osVersion = null; try { osVersion = execFileSync('sw_vers', ['-productVersion'], { encoding: 'utf8' }).trim(); } catch (e) {}
  let osBuild = null; try { osBuild = execFileSync('sw_vers', ['-buildVersion'], { encoding: 'utf8' }).trim(); } catch (e) {}
  return {
    hostname: os.hostname(), platform: process.platform, arch: process.arch, cpu, hwModel, logicalCpus: cpus.length,
    memoryGB: Math.round(os.totalmem() / 1073741824), osVersion, osBuild, kernel: os.release(),
    node: process.version, loadAverageAtStart: os.loadavg().map(round2), uptimeSec: Math.round(os.uptime()),
  };
}
function gitInfo() {
  const run = (args) => { try { return execFileSync('git', args, { encoding: 'utf8', cwd: ROOT }).trim(); } catch (e) { return null; } };
  const status = (run(['status', '--porcelain']) || '').split('\n').filter(Boolean);
  return { head: run(['rev-parse', 'HEAD']), headDate: run(['log', '-1', '--format=%cI']), branch: run(['rev-parse', '--abbrev-ref', 'HEAD']), dirty: status.length > 0, statusLines: status.slice(0, 30) };
}
async function readBuild() {
  const html = await fsp.readFile(path.join(ROOT, 'dist', 'index.html'), 'utf8');
  const refs = [...new Set(html.split('"').filter((s) => s.startsWith('/assets/')))];
  const assets = [];
  for (const ref of refs) {
    const p = path.join(ROOT, 'dist', ref.replace(/^\//, ''));
    try {
      const data = await fsp.readFile(p);
      assets.push({ ref, file: 'dist/' + ref.replace(/^\//, ''), bytes: data.length, gzip9Bytes: gzip9(data), sha256: sha256(data) });
    } catch (e) { assets.push({ ref, error: String(e) }); }
  }
  assets.sort((a, b) => String(a.ref).localeCompare(String(b.ref)));
  let world = null; let lazy = null;
  try {
    const m = JSON.parse(await fsp.readFile(path.join(ROOT, 'dist', 'world', 'manifest.json'), 'utf8'));
    world = { releaseHash: m.releaseHash || m.hash || null, generated: m.generated || null, tiles: m.tiles ? (Array.isArray(m.tiles) ? m.tiles.length : m.tiles) : null, counts: m.counts || null };
  } catch (e) { world = { error: String(e) }; }
  try {
    const out = {};
    for (const f of ['routing.json', 'search.json', 'terrain.json', 'overview.png']) {
      const buf = await fsp.readFile(path.join(ROOT, 'dist', 'world', f));
      out[f] = { bytes: buf.length, gzip9Bytes: gzip9(buf), sha256: sha256(buf) };
    }
    out.note = 'lazy world assets; routing.json is fetched on the first routeTo call and is not part of the initial download';
    lazy = out;
  } catch (e) { lazy = { error: String(e) }; }
  return {
    indexHtmlSha256: sha256(Buffer.from(html)), indexHtmlBytes: Buffer.byteLength(html), assets,
    totalAssetsBytes: assets.reduce((a, x) => a + (x.bytes || 0), 0),
    totalAssetsGzip9Bytes: assets.reduce((a, x) => a + (x.gzip9Bytes || 0), 0),
    world, lazyWorld: lazy,
  };
}
function buildDigest(b) { return b.assets.map((a) => a.ref + ':' + a.sha256).join('|') + '|' + b.indexHtmlSha256; }

// ---- frame-window statistics ------------------------------------------------
function frameWindow(frames, start, end, includeRaw) {
  const inWin = frames.filter((f) => f[0] >= start && f[0] <= end && f[1] != null && f[1] > 0);
  const dts = inWin.map((f) => f[1]);
  const sorted = dts.slice().sort((a, b) => a - b);
  const n = sorted.length;
  const firstT = n ? inWin[0][0] : null; const lastT = n ? inWin[n - 1][0] : null;
  const elapsed = n ? lastT - firstT : 0;
  const mean = n ? dts.reduce((a, b) => a + b, 0) / n : null;
  const buckets = new Map();
  for (const f of inWin) { const b = Math.floor((f[0] - start) / 1000); if (!buckets.has(b)) buckets.set(b, []); buckets.get(b).push(f[1]); }
  const perSecond = [...buckets.keys()].sort((a, b) => a - b).map((b) => {
    const a = buckets.get(b).slice().sort((x, y) => x - y);
    const sum = a.reduce((s, x) => s + x, 0);
    return { second: b, frames: a.length, meanFps: round2(1000 * a.length / sum), p99Ms: round1(quantile(a, 0.99)), maxMs: round1(a[a.length - 1]) };
  });
  const over = (t) => dts.filter((d) => d >= t).length;
  const slowest = inWin.map((f) => ({ tMs: Math.round(f[0] - start), dtMs: f[1] })).sort((a, b) => b.dtMs - a.dtMs).slice(0, 10);
  const out = {
    windowStartMs: round1(start), windowEndMs: round1(end), elapsedMs: Math.round(elapsed), frames: n,
    meanFrameMs: round2(mean), medianMs: round1(quantile(sorted, 0.5)), p95Ms: round1(quantile(sorted, 0.95)), p99Ms: round1(quantile(sorted, 0.99)),
    maxMs: n ? round1(sorted[n - 1]) : null, minMs: n ? round1(sorted[0]) : null,
    meanFps: mean ? round2(1000 / mean) : null,
    fpsFromWallClock: elapsed ? round2(1000 * n / elapsed) : null,
    framesOver20ms: over(20), framesOver33_4ms: over(33.4), framesOver50ms: over(50), framesOver100ms: over(100), framesOver200ms: over(200),
    slowest, perSecond,
  };
  if (includeRaw) out.raw = { tMs: inWin.map((f) => round1(f[0] - start)), dtMs: dts };
  return out;
}

function stateSummary(states, start, end) {
  const win = states.filter((s) => s.t >= start && s.t <= end && !s.error);
  let dist = 0;
  for (let i = 1; i < win.length; i++) dist += Math.hypot(win[i].x - win[i - 1].x, win[i].z - win[i - 1].z);
  const speeds = win.map((s) => s.speedKmh || 0);
  const heaps = win.map((s) => s.heapUsed).filter((v) => v != null);
  const tiles = win.map((s) => s.loadedTiles).filter((v) => v != null);
  const places = []; for (const s of win) if (s.place && places[places.length - 1] !== s.place) places.push(s.place);
  return {
    samples: win.length,
    distanceM: Math.round(dist),
    avgSpeedKmh: speeds.length ? round1(speeds.reduce((a, b) => a + b, 0) / speeds.length) : null,
    maxSpeedKmh: speeds.length ? round1(Math.max(...speeds)) : null,
    minSpeedKmh: speeds.length ? round1(Math.min(...speeds)) : null,
    movingFraction: speeds.length ? round2(speeds.filter((v) => v > 5).length / speeds.length) : null,
    loadedTilesMin: tiles.length ? Math.min(...tiles) : null,
    loadedTilesMax: tiles.length ? Math.max(...tiles) : null,
    loadedTilesLast: tiles.length ? tiles[tiles.length - 1] : null,
    placesVisited: places,
    heapUsedMinBytes: heaps.length ? Math.min(...heaps) : null,
    heapUsedMaxBytes: heaps.length ? Math.max(...heaps) : null,
    heapUsedFirstBytes: heaps.length ? heaps[0] : null,
    heapUsedLastBytes: heaps.length ? heaps[heaps.length - 1] : null,
  };
}

// ---- download accounting ----------------------------------------------------
const gzipCache = new Map();
async function gzipForUrl(url) {
  if (gzipCache.has(url)) return gzipCache.get(url);
  try {
    const res = await fetch(url);
    if (!res.ok) { const v = { error: 'HTTP ' + res.status }; gzipCache.set(url, v); return v; }
    const buf = Buffer.from(await res.arrayBuffer());
    const v = { rawBytes: buf.length, gzip9Bytes: gzip9(buf) };
    gzipCache.set(url, v); return v;
  } catch (e) { const v = { error: String(e) }; gzipCache.set(url, v); return v; }
}
function summarizeEntries(entries) {
  const uniq = new Map(); for (const e of entries) uniq.set(e.name, e);
  const sum = (k) => entries.reduce((a, e) => a + (e[k] || 0), 0);
  return {
    requests: entries.length, uniqueUrls: uniq.size, transferBytes: sum('transferSize'), encodedBodySize: sum('encodedBodySize'), decodedBodySize: sum('decodedBodySize'),
    tileRequests: entries.filter((e) => e.name.includes('/world/tiles/')).length,
    jsonRequests: entries.filter((e) => e.name.split('?')[0].endsWith('.json')).length,
  };
}
async function withGzip(summary, entries) {
  const urls = [...new Set(entries.map((e) => e.name).filter((u) => u.startsWith('http')))];
  let gz = 0; const failures = [];
  for (const u of urls) { const g = await gzipForUrl(u); if (g.gzip9Bytes != null) gz += g.gzip9Bytes; else failures.push({ url: u.replace(URL_BASE, ''), error: g.error }); }
  return { ...summary, gzip9Bytes: gz, gzip9Urls: urls.length, gzip9Failures: failures.length, gzip9FailureDetail: failures.slice(0, 5) };
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function runScenario(sc, browser) {
  const url = URL_BASE + '/' + sc.query;
  const context = await browser.newContext({ viewport: sc.viewport, deviceScaleFactor: sc.dpr, isMobile: sc.isMobile, hasTouch: sc.hasTouch });
  const page = await context.newPage();
  const pageErrors = []; const consoleErrors = [];
  page.on('pageerror', (e) => pageErrors.push(String(e && e.message ? e.message : e)));
  page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text()); });
  await page.addInitScript(probeInit);
  const cdp = await context.newCDPSession(page);
  await cdp.send('Network.enable').catch(() => {});
  await cdp.send('Runtime.enable').catch(() => {});

  await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 120000 });
  await page.waitForSelector('.cover', { state: 'visible', timeout: 120000 });
  const coverAt = await page.evaluate(() => performance.now());
  const memAtCover = await page.evaluate(readPerfMemory);
  const clickAt = await page.evaluate(() => performance.now());
  await page.click('[data-action=go-start]');
  await page.waitForFunction(() => window.__bikeMoscow && window.__bikeMoscow.getState().phase === 'ride', null, { timeout: 120000 });
  const rideAt = await page.evaluate(() => performance.now());
  const gl = await page.evaluate(readGlInfo);
  const resAtRide = await page.evaluate(snapshotResources);
  const memAtRide = await page.evaluate(readPerfMemory);

  await sleep(SETTLE_MS);
  const afterLanding = await page.evaluate(() => ({ state: window.__bikeMoscow.getState(), stats: window.__bikeMoscow.getStats(), mem: performance.memory ? { usedJSHeapSize: performance.memory.usedJSHeapSize, totalJSHeapSize: performance.memory.totalJSHeapSize, jsHeapSizeLimit: performance.memory.jsHeapSizeLimit } : null }));
  await page.evaluate(() => window.__v2perf.startStates(500));
  const idleStart = await page.evaluate(() => performance.now());
  await page.waitForTimeout(IDLE_MS);
  const idleEnd = await page.evaluate(() => performance.now());

  const routeT0 = Date.now();
  const route = await page.evaluate(async (dest) => {
    const r = await window.__bikeMoscow.routeTo(dest.lat, dest.lon, dest.name);
    if (!r) return null;
    return { name: r.name, distance: r.distance, cost: r.cost, points: r.points, startSnap: r.startSnap, endSnap: r.endSnap, path: r.path };
  }, TOUR);
  const routeLoadMs = Date.now() - routeT0;
  if (!route || !Array.isArray(route.path) || route.path.length < 2) throw new Error('routeTo did not return a usable path for ' + TOUR.name);
  await page.waitForTimeout(300);
  const beforeMove = await page.evaluate(() => ({ state: window.__bikeMoscow.getState(), stats: window.__bikeMoscow.getStats() }));
  const memBeforeMove = await page.evaluate(readPerfMemory);
  const cdpBeforeGc = await cdp.send('Runtime.getHeapUsage').catch(() => null);
  const moveStart = await page.evaluate(() => performance.now());
  await page.evaluate((path) => window.__v2perf.startRide(path), route.path);
  await page.waitForTimeout(MOVE_MS);
  const moveEnd = await page.evaluate(() => performance.now());
  const auto = await page.evaluate(() => window.__v2perf.stopRide());
  await page.evaluate(() => window.__v2perf.stopStates());

  const memAfterMoveBeforeGc = await page.evaluate(readPerfMemory);
  const afterMove = await page.evaluate(() => ({ state: window.__bikeMoscow.getState(), stats: window.__bikeMoscow.getStats() }));
  let heapAfterGc = null;
  try { await cdp.send('HeapProfiler.collectGarbage'); heapAfterGc = await cdp.send('Runtime.getHeapUsage'); } catch (e) { heapAfterGc = { error: String(e) }; }
  const memAfterMoveAfterGc = await page.evaluate(readPerfMemory);
  const resAtEnd = await page.evaluate(snapshotResources);
  const framesRaw = await page.evaluate(() => window.__v2perf.frames);
  const statesRaw = await page.evaluate(() => window.__v2perf.states);

  // Build the download windows from the final resource snapshot (resource
  // entries carry responseEnd, so earlier cut-offs can be filtered after the fact).
  const navEntry = resAtEnd.find((e) => e.kind === 'navigation');
  const coverEntries = resAtEnd.filter((e) => e.kind === 'navigation' || e.responseEnd <= coverAt);
  const playableEntries = resAtEnd.filter((e) => e.kind === 'navigation' || e.responseEnd <= rideAt);
  const initialBase = summarizeEntries(coverEntries);
  const playableBase = summarizeEntries(playableEntries);
  const allBase = summarizeEntries(resAtEnd);
  const initial = await withGzip(initialBase, coverEntries);
  const toPlayable = await withGzip(playableBase, playableEntries);
  const all = { ...allBase, window: 'all responses through the end of the movement window (includes lazy routing.json + tiles streamed while riding)' };

  const idle = frameWindow(framesRaw, idleStart, idleEnd, true);
  const movement = frameWindow(framesRaw, moveStart, moveEnd, true);
  const st = stateSummary(statesRaw, moveStart, moveEnd);

  const memory = {
    afterCoverBytes: memAtCover ? memAtCover.usedJSHeapSize : null,
    afterLandingBytes: memAtRide ? memAtRide.usedJSHeapSize : null,
    beforeMovementBytes: memBeforeMove ? memBeforeMove.usedJSHeapSize : null,
    afterMovementBeforeGcBytes: memAfterMoveBeforeGc ? memAfterMoveBeforeGc.usedJSHeapSize : null,
    afterMovementAfterGcBytes: memAfterMoveAfterGc ? memAfterMoveAfterGc.usedJSHeapSize : null,
    jsHeapSizeLimitBytes: memBeforeMove ? memBeforeMove.jsHeapSizeLimit : null,
    cdpUsedBeforeGcBytes: cdpBeforeGc && cdpBeforeGc.usedSize != null ? cdpBeforeGc.usedSize : null,
    cdpUsedAfterGcBytes: heapAfterGc && heapAfterGc.usedSize != null ? heapAfterGc.usedSize : null,
    movementHeapMinBytes: st.heapUsedMinBytes,
    movementHeapMaxBytes: st.heapUsedMaxBytes,
    movementHeapFirstBytes: st.heapUsedFirstBytes,
    movementHeapLastBytes: st.heapUsedLastBytes,
    movementHeapDeltaBytes: st.heapUsedFirstBytes != null && st.heapUsedLastBytes != null ? st.heapUsedLastBytes - st.heapUsedFirstBytes : null,
    afterGcDeltaFromBeforeMovementBytes: memAfterMoveAfterGc && memBeforeMove ? memAfterMoveAfterGc.usedJSHeapSize - memBeforeMove.usedJSHeapSize : null,
    method: 'performance.memory.usedJSHeapSize (Chrome --enable-precise-memory-info) at checkpoints; CDP Runtime.getHeapUsage after HeapProfiler.collectGarbage; 2 Hz heap samples during the movement window',
  };

  const result = {
    id: sc.id, description: sc.description, url, viewport: sc.viewport, dpr: sc.dpr, isMobile: sc.isMobile, hasTouch: sc.hasTouch, quality: sc.quality,
    renderer: { renderer: gl.renderer, vendor: gl.vendor, glVersion: gl.glVersion, coarse: gl.coarse, innerWidth: gl.innerWidth, innerHeight: gl.innerHeight, devicePixelRatio: gl.devicePixelRatio },
    startup: {
      domContentLoadedMs: gl.nav ? round1(gl.nav.domContentLoadedEventEnd) : null,
      loadEventMs: gl.nav ? round1(gl.nav.loadEventEnd) : null,
      firstPaintMs: gl.paints['first-paint'] != null ? round1(gl.paints['first-paint']) : null,
      firstContentfulPaintMs: gl.paints['first-contentful-paint'] != null ? round1(gl.paints['first-contentful-paint']) : null,
      coverInteractiveMs: round1(coverAt),
      firstPlayableMs: round1(rideAt),
      clickAtMs: round1(clickAt),
      clickToRideMs: round1(rideAt - clickAt),
      coverToClickMs: round1(clickAt - coverAt),
      note: 'performance.now() from navigation start. coverInteractiveMs = .cover visible; firstPlayableMs = phase ride after the real page.click on [data-action=go-start]. clickToRideMs isolates the landing transition from automation latency.',
    },
    download: {
      initial: { ...initial, window: 'navigation + resources with responseEnd <= coverInteractiveMs' },
      toPlayable: { ...toPlayable, window: 'navigation + resources with responseEnd <= firstPlayableMs' },
      all,
      note: 'Preview serves identity-encoded bodies; gzip9Bytes is a gzip -9 recompute of the same response bodies (not the bytes on the wire). transferBytes comes from PerformanceResourceTiming (includes headers).',
    },
    idle,
    movement: {
      ...movement,
      targetWindowMs: MOVE_MS,
      route: { name: route.name, distanceM: round1(route.distance), points: route.points, startSnap: round1(route.startSnap), endSnap: round1(route.endSnap) },
      routeLoadMs,
      autopilot: auto,
      telemetry: st,
      startState: { place: beforeMove.state.place, loadedTiles: beforeMove.state.loadedTiles },
      endState: afterMove.state,
    },
    afterLanding: { state: afterLanding.state, stats: afterLanding.stats },
    afterMove: { state: afterMove.state, stats: afterMove.stats },
    memory,
    pageErrors, consoleErrors,
  };
  await context.close();
  return result;
}

// ---- budgets derived from MASTER_GOAL_V2 section 4 G -----------------------
function budgetEvaluation(scenarios) {
  const d = scenarios.find((s) => s.id === 'desktop-default');
  const m = scenarios.find((s) => s.id === 'mobile-emulated');
  if (!d || !m) return null;
  const mv = d.movement; const mo = m.movement;
  return [
    { id: 'desktop_fps', metric: 'desktop sustained-movement mean FPS', budget: '>= 60 FPS (60 Hz rAF cap; pass at >= 59.5)', measured: mv.meanFps, met: mv.meanFps >= 59.5 },
    { id: 'desktop_p95', metric: 'desktop sustained-movement P95 frame time', budget: '< 22 ms', measured: mv.p95Ms, met: mv.p95Ms < 22 },
    { id: 'desktop_p99', metric: 'desktop sustained-movement P99 frame time', budget: '< 50 ms', measured: mv.p99Ms, met: mv.p99Ms < 50 },
    { id: 'mobile_fps', metric: 'mobile-emulated sustained-movement mean FPS', budget: '>= 30 FPS (emulated only, not a phone)', measured: mo.meanFps, met: mo.meanFps >= 30 },
    { id: 'startup_cover', metric: 'desktop-default cover interactive', budget: '< 3000 ms', measured: d.startup.coverInteractiveMs, met: d.startup.coverInteractiveMs < 3000 },
    { id: 'startup_playable', metric: 'desktop-default first playable', budget: '< 10000 ms on broadband (localhost lower bound, unthrottled)', measured: d.startup.firstPlayableMs, met: d.startup.firstPlayableMs < 10000 },
    { id: 'download_initial', metric: 'desktop-default initial compressed download (gzip -9 recompute)', budget: '< 15 MB', measured: d.download.initial.gzip9Bytes, met: d.download.initial.gzip9Bytes < 15 * 1024 * 1024 },
    { id: 'streaming_hitches', metric: 'desktop sustained-movement frames >= 100 ms', budget: 'no recurring visible streaming freeze: <= 1 frame >= 100 ms per 30 s', measured: mv.framesOver100ms, met: mv.framesOver100ms <= 1 },
    { id: 'memory_growth', metric: 'desktop post-GC heap delta across movement window', budget: 'no continuous growth: delta <= 25 MB and movement min->max < 3x start', measured: d.memory.afterGcDeltaFromBeforeMovementBytes, met: d.memory.afterGcDeltaFromBeforeMovementBytes != null && d.memory.afterGcDeltaFromBeforeMovementBytes <= 25 * 1024 * 1024 },
    { id: 'tiles_bounded', metric: 'desktop loaded tiles peak during movement', budget: 'no full-city load: <= 30 tiles (5x5 view + margin)', measured: d.movement.telemetry.loadedTilesMax, met: d.movement.telemetry.loadedTilesMax != null && d.movement.telemetry.loadedTilesMax <= 30 },
  ];
}

async function main() {
  const startedAt = new Date().toISOString();
  const buildBefore = await readBuild();
  const host = hostInfo();
  const git = gitInfo();
  console.log('[profile-v2] host:', host.cpu, '|', host.osVersion, '| load', host.loadAverageAtStart.join(','));
  console.log('[profile-v2] build:', buildBefore.assets.map((a) => a.ref + ' ' + a.bytes + 'B').join(', '));
  console.log('[profile-v2] url:', URL_BASE, 'movement', MOVE_MS + 'ms', 'idle', IDLE_MS + 'ms');
  const browser = await chromium.launch({ executablePath: CHROME, headless: !HEADED, args: CHROME_ARGS });
  const chromeVersion = browser.version();
  const todo = SCENARIOS.filter((s) => !ONLY.length || ONLY.includes(s.id));
  if (!todo.length) throw new Error('no matching scenario: ' + ONLY.join(','));
  const results = [];
  try {
    for (const sc of todo) {
      console.log('[profile-v2] scenario start:', sc.id);
      const r = await runScenario(sc, browser);
      results.push(r);
      console.log('[profile-v2] scenario done:', sc.id, 'cover', r.startup.coverInteractiveMs, 'playable', r.startup.firstPlayableMs, 'meanFps', r.movement.meanFps, 'p95', r.movement.p95Ms, 'p99', r.movement.p99Ms, 'max', r.movement.maxMs, 'over100', r.movement.framesOver100ms, 'tiles', r.movement.telemetry.loadedTilesMax);
    }
  } finally { await browser.close(); }
  const buildAfter = await readBuild();
  const buildChangedDuringRun = buildDigest(buildBefore) !== buildDigest(buildAfter);
  const measuredAt = new Date().toISOString();
  const out = {
    schemaVersion: 1,
    kind: 'bike-moscow-v2-performance-baseline',
    task: 'P1-10',
    roles: ['086', '097'],
    startedAt, measuredAt,
    git, host,
    chrome: { version: chromeVersion, headless: !HEADED, executablePath: CHROME, args: CHROME_ARGS },
    build: buildBefore,
    buildChangedDuringRun,
    protocol: {
      url: URL_BASE, viewport: 'see scenario', scenarios: todo.map((s) => s.id),
      frameWindow: 'rAF callback timestamps; frame time = delta between consecutive rAF callbacks whose callback time falls in the window; quantiles nearest-rank sorted[floor(n*p)] (p50,p95,p99); meanFps = 1000 / mean frame time',
      idle: IDLE_MS + ' ms rAF window after ' + SETTLE_MS + ' ms settle after landing',
      movement: MOVE_MS + ' ms real-time rAF window riding the Red Square -> ' + TOUR.name + ' route; in-page pure-pursuit autopilot holds KeyW and steers with KeyA/KeyD (real window keyboard events) toward route waypoints from window.__bikeMoscow.routeTo',
      startup: 'cold browser context, page.goto -> .cover visible -> real click [data-action=go-start] -> phase ride; all from performance.now() at navigation start; localhost, no network or CPU throttling',
      download: 'PerformanceResourceTiming through cover interactive and first playable; gzip-9 recompute of response bodies because preview sends identity encoding',
      memory: 'performance.memory at checkpoints (--enable-precise-memory-info), CDP Runtime.getHeapUsage after HeapProfiler.collectGarbage, 2 Hz heap samples during movement',
      n: 1, 
      notes: ['n=1 per scenario, order desktop-default -> desktop-low -> mobile-emulated', 'headless Chrome on the real GPU (ANGLE Metal), not SwiftShader', 'mobile-emulated is an emulated 390x844 DPR 2 coarse-pointer viewport, not a real phone'],
    },
    budgetEvaluation: budgetEvaluation(results),
    scenarios: results,
    notes: [
      'Pre-change baseline: measured on the Phase 0A PASS v2 world at HEAD ' + (git.head || '?') + '; public/world and the PASSed enrichment export were not modified.',
      'All frame/memory/startup numbers are from this run only; no extrapolation to other hardware.',
    ],
  };
  await fsp.mkdir(path.dirname(OUT_FILE), { recursive: true });
  await fsp.writeFile(OUT_FILE, JSON.stringify(out, null, 2) + '\n');
  console.log('[profile-v2] wrote', path.relative(ROOT, OUT_FILE), '| buildChangedDuringRun=' + buildChangedDuringRun);
  if (out.budgetEvaluation) for (const b of out.budgetEvaluation) console.log('[budget]', b.id, b.met ? 'MET' : 'NOT MET', '|', b.metric, '=', b.measured, '|', b.budget);
}

main().catch((err) => { console.error('[profile-v2] FAILED', err && err.stack ? err.stack : err); process.exitCode = 1; });
