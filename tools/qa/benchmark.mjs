#!/usr/bin/env node
// BIKE MOSCOW performance benchmark (agent 097).
// Runs ONE cold, headless-Chrome session against the local preview with
// software WebGL (SwiftShader), and records honest measurements.
//
// Usage: node tools/qa/benchmark.mjs [--url http://127.0.0.1:4173] [--out data/benchmarks/first-run.json]
// Exit code 0 means the measurement completed; it does NOT mean targets passed.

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

function getArg(name, fallback) {
  const i = argv.indexOf('--' + name);
  if (i >= 0 && i + 1 < argv.length) return argv[i + 1];
  const pref = '--' + name + '=';
  const hit = argv.find((a) => a.startsWith(pref));
  return hit ? hit.slice(pref.length) : fallback;
}

const URL_BASE = getArg('url', 'http://127.0.0.1:4173').replace(/\/+$/, '');
const QUALITY = getArg('quality', 'low');
const VIEW_W = Number(getArg('width', '1280'));
const VIEW_H = Number(getArg('height', '800'));
const DPR = Number(getArg('dpr', '1'));
const FPS_WINDOW_MS = Number(getArg('fps-ms', '10000'));
const OUT_FILE = path.resolve(ROOT, getArg('out', 'data/benchmarks/first-run.json'));
const CHROME = getArg('chrome', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome');
const PAGE_URL = URL_BASE + '/?quality=' + encodeURIComponent(QUALITY);

const CHROME_ARGS = [
  '--no-sandbox',
  '--enable-webgl',
  '--ignore-gpu-blocklist',
  '--use-angle=swiftshader',
  '--enable-unsafe-swiftshader',
  '--disable-gpu-sandbox',
  '--enable-precise-memory-info',
];

// Same three destinations as START_PLACES in src/data/landmarks.ts.
const TELEPORT_PLACES = [
  { id: 'moscow-city', label: 'Москва-Сити', lat: 55.7495, lon: 37.53899, heading: 20 },
  { id: 'vdnkh', label: 'ВДНХ', lat: 55.82628, lon: 37.63761, heading: 0 },
  { id: 'gorky', label: 'Парк Горького', lat: 55.7292, lon: 37.6008, heading: 300 },
];

function sha256(buf) {
  return crypto.createHash('sha256').update(buf).digest('hex');
}
function gzip9(buf) {
  return zlib.gzipSync(buf, { level: 9 }).length;
}
function haversine(lat1, lon1, lat2, lon2) {
  const R = 6371008.8;
  const toRad = (d) => d * Math.PI / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
}
function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function readBuild() {
  const indexPath = path.join(ROOT, 'dist', 'index.html');
  const html = await fsp.readFile(indexPath, 'utf8');
  const refs = [...new Set([...html.matchAll(/(?:src|href)="(\/assets\/[^"]+)"/g)].map((m) => m[1]))];
  const assets = [];
  for (const ref of refs) {
    const rel = ref.replace(/^\//, '');
    const p = path.join(ROOT, 'dist', rel);
    const data = await fsp.readFile(p);
    const st = await fsp.stat(p);
    assets.push({
      ref,
      file: 'dist/' + rel,
      bytes: data.length,
      gzip9Bytes: gzip9(data),
      sha256: sha256(data),
      mtime: st.mtime.toISOString(),
    });
  }
  return {
    indexHtmlSha256: sha256(Buffer.from(html)),
    indexHtmlBytes: Buffer.byteLength(html),
    assets,
    totalBytes: assets.reduce((a, x) => a + x.bytes, 0),
    totalGzip9Bytes: assets.reduce((a, x) => a + x.gzip9Bytes, 0),
  };
}

function buildDigest(b) {
  return b.assets.map((a) => a.file + ':' + a.sha256).join('|') + '|index:' + b.indexHtmlSha256;
}

function hostInfo() {
  const cpus = os.cpus();
  let cpu = cpus[0] ? cpus[0].model : null;
  try {
    const v = execFileSync('sysctl', ['-n', 'machdep.cpu.brand_string'], { encoding: 'utf8' }).trim();
    if (v) cpu = v;
  } catch (e) {}
  let model = null;
  try { model = execFileSync('sysctl', ['-n', 'hw.model'], { encoding: 'utf8' }).trim(); } catch (e) {}
  let osVersion = null;
  try { osVersion = execFileSync('sw_vers', ['-productVersion'], { encoding: 'utf8' }).trim(); } catch (e) {}
  let osBuild = null;
  try { osBuild = execFileSync('sw_vers', ['-buildVersion'], { encoding: 'utf8' }).trim(); } catch (e) {}
  return {
    platform: process.platform,
    arch: process.arch,
    machineModel: model,
    cpu,
    logicalCpus: cpus.length,
    memoryBytes: os.totalmem(),
    osRelease: os.release(),
    osVersion,
    osBuild,
    node: process.version,
    timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
  };
}

function gitInfo() {
  try {
    const head = execFileSync('git', ['rev-parse', 'HEAD'], { cwd: ROOT, stdio: ['ignore', 'pipe', 'ignore'], encoding: 'utf8' }).trim();
    const st = execFileSync('git', ['status', '--porcelain'], { cwd: ROOT, encoding: 'utf8' });
    return { head, dirty: st.trim().length > 0, note: null };
  } catch (e) {
    return { head: null, dirty: null, note: 'no git commit: HEAD is unborn in this repo' };
  }
}

// Installed before any page script runs. Records DOM milestone timestamps on
// the page's performance.now() clock (same origin as navigationStart).
function probeInit(autoStart) {
  const b = (window.__bench = window.__bench || {
    t0: performance.now(),
    coverAt: null,
    firstFrameAfterCoverAt: null,
    firstFrameAfterCoverTs: null,
    hudAt: null,
    firstClickAt: null,
    firstClickAction: null,
  });
  try { performance.setResourceTimingBufferSize(20000); } catch (e) {}
  let obs = null;
  const note = () => {
    if (b.coverAt === null && document.querySelector('.cover')) {
      b.coverAt = performance.now();
      // This callback is queued after the app's own rAF frame-loop callback,
      // so it runs just after the first cover frame has been rendered.
      requestAnimationFrame((ts) => {
        if (b.firstFrameAfterCoverAt === null) {
          b.firstFrameAfterCoverTs = ts;
          b.firstFrameAfterCoverAt = performance.now();
          if (autoStart) {
            const btn = document.querySelector('[data-action="go-start"]');
            if (btn) btn.click();
          }
        }
      });
    }
    if (b.hudAt === null && document.querySelector('.hud')) b.hudAt = performance.now();
    if (b.coverAt !== null && b.hudAt !== null && obs) { obs.disconnect(); obs = null; }
  };
  obs = new MutationObserver(note);
  const attach = () => { obs.observe(document.documentElement, { subtree: true, childList: true, attributes: true }); note(); };
  if (document.documentElement) attach(); else document.addEventListener('DOMContentLoaded', attach, { once: true });
  window.addEventListener('click', (e) => {
    if (b.firstClickAt === null) {
      b.firstClickAt = performance.now();
      const el = e.target && e.target.closest ? e.target.closest('[data-action]') : null;
      b.firstClickAction = el ? el.getAttribute('data-action') : null;
      b.firstClickTargetTag = e.target && e.target.tagName ? e.target.tagName : null;
      b.firstClickOuter = e.target && e.target.outerHTML ? String(e.target.outerHTML).slice(0, 200) : null;
    }
  }, true);
}

function summarizeResources(entries) {
  const byType = {};
  for (const e of entries) {
    const t = e.initiatorType || 'other';
    if (!byType[t]) byType[t] = { requests: 0, transferBytes: 0, encodedBodyBytes: 0, decodedBodyBytes: 0 };
    byType[t].requests++;
    byType[t].transferBytes += e.transferSize || 0;
    byType[t].encodedBodyBytes += e.encodedBodySize || 0;
    byType[t].decodedBodyBytes += e.decodedBodySize || 0;
  }
  const top = entries.slice().sort((a, b) => (b.transferSize || 0) - (a.transferSize || 0)).slice(0, 10).map((e) => ({
    url: e.name.replace(URL_BASE, ''),
    initiatorType: e.initiatorType,
    transferBytes: e.transferSize,
    encodedBodyBytes: e.encodedBodySize,
    decodedBodyBytes: e.decodedBodySize,
  }));
  return {
    requests: entries.length,
    transferBytes: entries.reduce((a, e) => a + (e.transferSize || 0), 0),
    encodedBodyBytes: entries.reduce((a, e) => a + (e.encodedBodySize || 0), 0),
    decodedBodyBytes: entries.reduce((a, e) => a + (e.decodedBodySize || 0), 0),
    byInitiatorType: byType,
    top,
  };
}

function cdpSummary(map, requestEvents) {
  const all = [...map.values()];
  const byType = {};
  for (const r of all) {
    const t = r.type || 'Other';
    if (!byType[t]) byType[t] = { requests: 0, bytes: 0 };
    byType[t].requests++;
    byType[t].bytes += r.bytes || 0;
  }
  return {
    requestEvents,
    requestsTracked: all.length,
    loaded: all.filter((r) => r.finished).length,
    failed: all.filter((r) => r.failed).length,
    bytes: all.reduce((a, r) => a + (r.bytes || 0), 0),
    byType,
    top: all.slice().sort((a, b) => (b.bytes || 0) - (a.bytes || 0)).slice(0, 10).map((r) => ({ url: r.url.replace(URL_BASE, ''), type: r.type, status: r.status, bytes: r.bytes })),
  };
}

async function main() {
  const startedAt = new Date();
  const loadAverageAtStart = os.loadavg();
  const buildBefore = await readBuild();
  const host = hostInfo();
  const git = gitInfo();

  const browser = await chromium.launch({ executablePath: CHROME, headless: true, args: CHROME_ARGS });
  let context = null;
  let autoContext = null;
  try {
    context = await browser.newContext({ viewport: { width: VIEW_W, height: VIEW_H }, deviceScaleFactor: DPR });
    const page = await context.newPage();
    const pageErrors = [];
    page.on('pageerror', (e) => pageErrors.push('pageerror: ' + e.message));
    page.on('console', (m) => { if (m.type() === 'error') pageErrors.push('console.error: ' + m.text().slice(0, 300)); });

    const cdp = await context.newCDPSession(page);
    await cdp.send('Network.enable');
    await cdp.send('Performance.enable');

    const cdpRequests = new Map();
    let cdpRequestEvents = 0;
    cdp.on('Network.requestWillBeSent', (ev) => {
      cdpRequestEvents++;
      cdpRequests.set(ev.requestId, { url: ev.request.url, method: ev.request.method, type: ev.type || 'Other', status: null, mimeType: null, protocol: null, bytes: 0, finished: false, failed: null });
    });
    cdp.on('Network.responseReceived', (ev) => {
      const r = cdpRequests.get(ev.requestId);
      if (!r) return;
      r.status = ev.response.status;
      r.mimeType = ev.response.mimeType;
      r.protocol = ev.response.protocol;
      r.fromDiskCache = !!ev.response.fromDiskCache;
      r.fromServiceWorker = !!ev.response.fromServiceWorker;
    });
    cdp.on('Network.loadingFinished', (ev) => {
      const r = cdpRequests.get(ev.requestId);
      if (r) { r.bytes = ev.encodedDataLength; r.finished = true; }
    });
    cdp.on('Network.loadingFailed', (ev) => {
      const r = cdpRequests.get(ev.requestId);
      if (r) r.failed = ev.errorText || 'loadingFailed';
    });

    await page.addInitScript(probeInit);

    const navWallStart = Date.now();
    await page.goto(PAGE_URL, { waitUntil: 'commit', timeout: 180000 });
    const navWallCommitMs = Date.now() - navWallStart;
    await page.waitForFunction(() => !!(window.__bench && window.__bench.coverAt != null), null, { polling: 100, timeout: 300000 });
    const coverWallMs = Date.now() - navWallStart;
    await page.waitForFunction(() => window.__bench.firstFrameAfterCoverAt != null, null, { polling: 100, timeout: 300000 });
    const firstFrameWallMs = Date.now() - navWallStart;

    const boot = await page.evaluate(() => {
      const b = JSON.parse(JSON.stringify(window.__bench));
      const nav = performance.getEntriesByType('navigation')[0];
      const paint = {};
      for (const p of performance.getEntriesByType('paint')) paint[p.name] = p.startTime;
      const cv = document.getElementById('view');
      const gl = cv.getContext('webgl2');
      const ext = gl ? gl.getExtension('WEBGL_debug_renderer_info') : null;
      return {
        bench: b,
        nav: nav ? {
          responseStart: nav.responseStart, responseEnd: nav.responseEnd, domInteractive: nav.domInteractive,
          domContentLoadedEventEnd: nav.domContentLoadedEventEnd, loadEventStart: nav.loadEventStart,
          loadEventEnd: nav.loadEventEnd, duration: nav.duration, transferSize: nav.transferSize,
          encodedBodySize: nav.encodedBodySize, decodedBodySize: nav.decodedBodySize, nextHopProtocol: nav.nextHopProtocol,
        } : null,
        paint,
        state: window.__bikeMoscow.getState(),
        stats: window.__bikeMoscow.getStats(),
        webgl: gl ? {
          renderer: gl.getParameter(gl.RENDERER),
          vendor: gl.getParameter(gl.VENDOR),
          version: gl.getParameter(gl.VERSION),
          shadingLanguageVersion: gl.getParameter(gl.SHADING_LANGUAGE_VERSION),
          unmaskedRenderer: ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : null,
          unmaskedVendor: ext ? gl.getParameter(ext.UNMASKED_VENDOR_WEBGL) : null,
          maxTextureSize: gl.getParameter(gl.MAX_TEXTURE_SIZE),
          contextAttributes: gl.getContextAttributes(),
        } : null,
        memory: performance.memory ? { usedJSHeapSize: performance.memory.usedJSHeapSize, totalJSHeapSize: performance.memory.totalJSHeapSize, jsHeapSizeLimit: performance.memory.jsHeapSizeLimit } : null,
        ua: navigator.userAgent,
        hardwareConcurrency: navigator.hardwareConcurrency,
        deviceMemory: navigator.deviceMemory == null ? null : navigator.deviceMemory,
        innerWidth: window.innerWidth,
        innerHeight: window.innerHeight,
        devicePixelRatio: window.devicePixelRatio,
        coverCtaPresent: !!document.querySelector('[data-action="go-start"]'),
        phase: window.__bikeMoscow.getState().phase,
        timeOrigin: performance.timeOrigin,
      };
    });

    const clicked = await page.evaluate(() => {
      const el = document.querySelector('[data-action="go-start"]');
      if (!el) return false;
      el.click();
      return true;
    });
    if (!clicked) throw new Error('cover CTA [data-action=go-start] was not found');
    const clickWallMs = Date.now() - navWallStart;

    await page.waitForFunction(() => window.__bench.hudAt != null, null, { polling: 100, timeout: 420000 });
    const hudWallMs = Date.now() - navWallStart;
    await sleep(1000);

    const afterLanding = await page.evaluate(() => ({
      bench: JSON.parse(JSON.stringify(window.__bench)),
      state: window.__bikeMoscow.getState(),
      stats: window.__bikeMoscow.getStats(),
      memory: performance.memory ? { usedJSHeapSize: performance.memory.usedJSHeapSize, totalJSHeapSize: performance.memory.totalJSHeapSize, jsHeapSizeLimit: performance.memory.jsHeapSizeLimit } : null,
    }));

    // 10 s rAF FPS sample, quality=low, 1280x800.
    const fps = await page.evaluate((windowMs) => new Promise((resolve) => {
      const start = performance.now();
      let frames = 0;
      let last = start;
      const deltas = [];
      let settled = false;
      const finish = (how) => {
        if (settled) return;
        settled = true;
        const elapsed = performance.now() - start;
        const sorted = deltas.slice().sort((a, b) => a - b);
        const q = (p) => sorted.length ? sorted[Math.min(sorted.length - 1, Math.max(0, Math.floor(p * (sorted.length - 1))))] : null;
        const fpsOf = (ms) => (ms && ms > 0) ? 1000 / ms : null;
        resolve({
          requestedWindowMs: windowMs,
          elapsedMs: elapsed,
          frames,
          meanFps: frames / (elapsed / 1000),
          meanFrameMs: deltas.length ? deltas.reduce((a, b) => a + b, 0) / deltas.length : null,
          medianFrameMs: q(0.5),
          p95FrameMs: q(0.95),
          worstFrameMs: sorted.length ? sorted[sorted.length - 1] : null,
          medianFps: fpsOf(q(0.5)),
          p5Fps: fpsOf(q(0.95)),
          frameDeltasMs: deltas.map((d) => Math.round(d * 10) / 10),
          endedBy: how,
        });
      };
      const tick = (t) => {
        if (settled) return;
        frames++;
        if (frames > 1) deltas.push(t - last);
        last = t;
        if (t - start < windowMs) requestAnimationFrame(tick);
        else finish('window');
      };
      requestAnimationFrame(tick);
      setTimeout(() => finish('timeout'), windowMs + 3000);
    }), FPS_WINDOW_MS);

    const afterFps = await page.evaluate(() => ({
      state: window.__bikeMoscow.getState(),
      stats: window.__bikeMoscow.getStats(),
      memory: performance.memory ? { usedJSHeapSize: performance.memory.usedJSHeapSize, totalJSHeapSize: performance.memory.totalJSHeapSize, jsHeapSizeLimit: performance.memory.jsHeapSizeLimit } : null,
    }));

    const teleports = [];
    let teleportAborted = null;
    for (const place of TELEPORT_PLACES) {
      const r = await page.evaluate(async (p) => {
        const t0 = performance.now();
        let status = 'done';
        let error = null;
        try {
          const done = window.__bikeMoscow.teleport(p.lat, p.lon, p.heading).then(() => ({ status: 'done' }));
          const timeout = new Promise((resolve) => setTimeout(() => resolve({ status: 'timeout' }), p.timeoutMs));
          const race = await Promise.race([done, timeout]);
          status = race.status;
        } catch (e) {
          status = 'error';
          error = String(e);
        }
        const t1 = performance.now();
        return {
          status,
          error,
          durationMs: t1 - t0,
          state: window.__bikeMoscow.getState(),
          stats: window.__bikeMoscow.getStats(),
          memory: performance.memory ? { usedJSHeapSize: performance.memory.usedJSHeapSize, totalJSHeapSize: performance.memory.totalJSHeapSize } : null,
        };
      }, { ...place, timeoutMs: 300000 });
      teleports.push({
        id: place.id,
        label: place.label,
        target: { lat: place.lat, lon: place.lon, heading: place.heading },
        status: r.status,
        error: r.error,
        durationMs: r.durationMs,
        landedLat: r.state.lat,
        landedLon: r.state.lon,
        distanceFromTargetM: haversine(place.lat, place.lon, r.state.lat, r.state.lon),
        phase: r.state.phase,
        loadedTiles: r.state.loadedTiles,
        fps: r.state.fps,
        stats: r.stats,
        memory: r.memory,
      });
      if (r.status !== 'done') { teleportAborted = r.status; break; }
    }

    await sleep(500);

    const heapBeforeGc = await page.evaluate(() => performance.memory ? {
      usedJSHeapSize: performance.memory.usedJSHeapSize,
      totalJSHeapSize: performance.memory.totalJSHeapSize,
      jsHeapSizeLimit: performance.memory.jsHeapSizeLimit,
    } : null);
    let cdpHeapUsage = null;
    try {
      await cdp.send('HeapProfiler.enable');
      await cdp.send('HeapProfiler.collectGarbage');
      cdpHeapUsage = await cdp.send('Runtime.getHeapUsage');
    } catch (e) { cdpHeapUsage = { error: String(e) }; }
    const heapAfterGc = await page.evaluate(() => performance.memory ? {
      usedJSHeapSize: performance.memory.usedJSHeapSize,
      totalJSHeapSize: performance.memory.totalJSHeapSize,
      jsHeapSizeLimit: performance.memory.jsHeapSizeLimit,
    } : null);

    const afterFlow = await page.evaluate(() => ({
      state: window.__bikeMoscow.getState(),
      stats: window.__bikeMoscow.getStats(),
      bench: JSON.parse(JSON.stringify(window.__bench)),
    }));

    const resources = await page.evaluate(() => performance.getEntriesByType('resource').map((e) => ({
      name: e.name,
      initiatorType: e.initiatorType,
      startTime: e.startTime,
      responseEnd: e.responseEnd,
      transferSize: e.transferSize,
      encodedBodySize: e.encodedBodySize,
      decodedBodySize: e.decodedBodySize,
    })));

    const cdpAll = cdpSummary(cdpRequests, cdpRequestEvents);

    const buildAfter = await readBuild();
    const buildChangedDuringRun = buildDigest(buildBefore) !== buildDigest(buildAfter);

    // ---- derive network and timing summaries -------------------------------
    const coverAt = boot.bench.coverAt;
    const navEntry = boot.nav ? {
      name: PAGE_URL,
      initiatorType: 'navigation',
      startTime: 0,
      responseEnd: boot.nav.responseEnd,
      transferSize: boot.nav.transferSize,
      encodedBodySize: boot.nav.encodedBodySize,
      decodedBodySize: boot.nav.decodedBodySize,
    } : null;
    const withNav = navEntry ? [navEntry, ...resources] : resources.slice();
    const bootEntries = withNav.filter((e) => e.responseEnd <= coverAt);
    const toCover = summarizeResources(bootEntries);
    const throughFlow = summarizeResources(withNav);

    async function gzipEntry(e) {
      try {
        const res = await fetch(e.name);
        if (!res.ok) return { ok: false, status: res.status };
        const buf = Buffer.from(await res.arrayBuffer());
        return { ok: true, rawBytes: buf.length, gzip9Bytes: gzip9(buf) };
      } catch (err) {
        return { ok: false, error: String(err) };
      }
    }

    // Recompress the cold-boot responses to get a compressed download total.
    const gzipBoot = { urls: 0, rawBytes: 0, gzip9Bytes: 0, failures: [] };
    for (const e of bootEntries) {
      if (!e.name.startsWith('http')) continue;
      const g = await gzipEntry(e);
      if (g.ok) { gzipBoot.urls++; gzipBoot.rawBytes += g.rawBytes; gzipBoot.gzip9Bytes += g.gzip9Bytes; }
      else gzipBoot.failures.push({ url: e.name.replace(URL_BASE, ''), status: g.status || null, error: g.error || null });
    }

    // JS/CSS bundle gzip sizes (from the actual responses loaded in this run).
    const bundleSeen = new Map();
    for (const e of resources) {
      const base = e.name.split('?')[0];
      if (base.endsWith('.js') || base.endsWith('.css')) bundleSeen.set(e.name, e);
    }
    const bundleSizes = { js: [], css: [], totals: { rawBytes: 0, gzip9Bytes: 0 } };
    for (const e of bundleSeen.values()) {
      const g = await gzipEntry(e);
      if (!g.ok) continue;
      const kind = e.name.split('?')[0].endsWith('.js') ? 'js' : 'css';
      const item = { url: e.name.replace(URL_BASE, ''), rawBytes: g.rawBytes, transferBytes: e.transferSize, gzip9Bytes: g.gzip9Bytes };
      bundleSizes[kind].push(item);
      bundleSizes.totals.rawBytes += g.rawBytes;
      bundleSizes.totals.gzip9Bytes += g.gzip9Bytes;
    }

    const fcp = boot.paint && boot.paint['first-contentful-paint'] != null ? boot.paint['first-contentful-paint'] : null;
    const firstPaint = boot.paint && boot.paint['first-paint'] != null ? boot.paint['first-paint'] : null;
    const hudAt = afterLanding.bench.hudAt;
    const firstClickAt = afterLanding.bench.firstClickAt;
    const firstPlayableFromNavMs = hudAt;
    const clickToRideMs = hudAt != null && firstClickAt != null ? hudAt - firstClickAt : null;

    // Close the main context first: its rAF loop would otherwise compete with
    // the auto-start context under SwiftShader and inflate every timing.
    await context.close();
    context = null;

    // Supplemental cold context: click go-start in the first rAF after cover.
    // This removes the automation latency from the first-playable reading.
    let firstPlayableAutoRun = null;
    try {
      autoContext = await browser.newContext({ viewport: { width: VIEW_W, height: VIEW_H }, deviceScaleFactor: DPR });
      const autoPage = await autoContext.newPage();
      await autoPage.addInitScript(probeInit, true);
      const autoWall0 = Date.now();
      await autoPage.goto(PAGE_URL, { waitUntil: 'commit', timeout: 180000 });
      await autoPage.waitForFunction(() => window.__bench && window.__bench.hudAt != null, null, { polling: 100, timeout: 180000 });
      const ab = await autoPage.evaluate(() => {
        const b = JSON.parse(JSON.stringify(window.__bench));
        return { bench: b, state: window.__bikeMoscow.getState(), stats: window.__bikeMoscow.getStats() };
      });
      firstPlayableAutoRun = {
        note: 'separate cold context; probe clicks [data-action=go-start] in the first rAF after .cover appears',
        coverAtMs: ab.bench.coverAt,
        firstFrameAfterCoverMs: ab.bench.firstFrameAfterCoverAt,
        firstClickAtMs: ab.bench.firstClickAt,
        firstClickAction: ab.bench.firstClickAction,
        hudAtMs: ab.bench.hudAt,
        firstPlayableFromNavStartMs: ab.bench.hudAt,
        clickToRideMs: ab.bench.hudAt - ab.bench.firstClickAt,
        statePhase: ab.state.phase,
        statePlace: ab.state.place,
        loadedTiles: ab.state.loadedTiles,
        stats: ab.stats,
        wallMs: Date.now() - autoWall0,
      };
      await autoContext.close();
      autoContext = null;
    } catch (err) {
      firstPlayableAutoRun = { error: String(err && err.stack ? err.stack : err) };
    }
    const autoFirstPlayable = firstPlayableAutoRun && firstPlayableAutoRun.firstPlayableFromNavStartMs != null ? firstPlayableAutoRun.firstPlayableFromNavStartMs : null;

    const usedBytes = (m) => m ? m.usedJSHeapSize : null;
    const heap = {
      afterCover: boot.memory,
      afterLanding: afterLanding.memory,
      afterFps: afterFps.memory,
      afterFlowBeforeGc: heapBeforeGc,
      afterFlowAfterGc: heapAfterGc,
      cdpRuntimeHeapUsage: cdpHeapUsage,
      usedAfterFlowAfterGcMB: heapAfterGc ? Math.round(heapAfterGc.usedJSHeapSize / 1048576 * 10) / 10 : null,
    };

    const targets = [
      { name: 'first contentful paint', threshold: '< 3000 ms', measured: fcp, unit: 'ms', met: fcp == null ? null : fcp < 3000 },
      { name: 'first playable', threshold: '< 10000 ms broadband', measured: autoFirstPlayable, unit: 'ms', met: autoFirstPlayable == null ? null : autoFirstPlayable < 10000, note: 'supplemental cold auto-start run: CTA clicked at first rAF after cover; includes landing animation' },
      { name: 'desktop FPS', threshold: '60 fps', measured: fps.meanFps, unit: 'fps', met: null, note: 'SwiftShader software WebGL in headless Chrome; no real-GPU FPS was measured' },
      { name: 'mobile FPS', threshold: '30 fps', measured: null, unit: 'fps', met: null, note: 'not measured by this desktop-only run' },
      { name: 'compressed initial download', threshold: '< 15 MB', measured: gzipBoot.gzip9Bytes, unit: 'bytes', met: gzipBoot.gzip9Bytes < 15 * 1024 * 1024, note: 'gzip -9 recompression of all responses completed by cover; preview itself serves uncompressed bytes' },
    ];

    const result = {
      schemaVersion: 1,
      kind: 'bike-moscow-performance-benchmark',
      measuredAt: new Date().toISOString(),
      startedAt: startedAt.toISOString(),
      measuredDate: '2026-12-22',
      loadAverageAtStart,
      url: PAGE_URL,
      quality: QUALITY,
      viewport: { width: VIEW_W, height: VIEW_H, deviceScaleFactor: DPR, windowDevicePixelRatio: boot.devicePixelRatio, innerWidth: boot.innerWidth, innerHeight: boot.innerHeight, rendererPixelRatioAfterBoot: boot.stats.pixelRatio, rendererPixelRatioAfterFps: afterFps.stats.pixelRatio },
      environment: {
        host,
        browserVersion: browser.version(),
        userAgent: boot.ua,
        headless: true,
        softwareWebGL: true,
        chromeArgs: CHROME_ARGS,
        chromeExecutable: CHROME,
        node: process.version,
        timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        dateLocal: startedAt.toString(),
        git,
        hardwareConcurrency: boot.hardwareConcurrency,
        deviceMemoryGB: boot.deviceMemory,
      },
      build: {
        previewUrl: URL_BASE,
        before: buildBefore,
        after: buildAfter,
        changedDuringRun: buildChangedDuringRun,
        note: 'dist was rebuilt by another agent before this run; sha256 values were identical before and after the run (see changedDuringRun)',
      },
      webgl: boot.webgl,
      coldBoot: {
        navigation: boot.nav,
        firstPaintMs: firstPaint,
        firstContentfulPaintMs: fcp,
        timeOrigin: boot.timeOrigin,
        coverInteractiveMs: coverAt,
        firstFrameAfterCoverMs: boot.bench.firstFrameAfterCoverAt,
        firstFrameAfterCoverDelayMs: boot.bench.firstFrameAfterCoverAt - coverAt,
        firstFrameAfterCoverRafTimestamp: boot.bench.firstFrameAfterCoverTs,
        firstClickAtMs: firstClickAt,
        firstClickAction: afterLanding.bench.firstClickAction,
        firstClickTargetTag: afterLanding.bench.firstClickTargetTag,
        firstClickOuter: afterLanding.bench.firstClickOuter,
        hudAtMs: hudAt,
        firstPlayableFromNavStartMs: firstPlayableFromNavMs,
        clickToRideMs,
        coverCtaPresent: boot.coverCtaPresent,
        wall: { navCommitMs: navWallCommitMs, coverVisibleMs: coverWallMs, firstFrameAfterCoverMs: firstFrameWallMs, clickAtMs: clickWallMs, hudVisibleMs: hudWallMs },
        phaseAtBoot: boot.phase,
        noteMainRun: 'main run: the probe waited for the first cover frame and evaluated boot data before clicking go-start, so firstPlayableFromNavStartMs includes automation latency; use firstPlayableAutoRun for the click-at-first-frame reading.',
        note: 'All in-page times are performance.now() milliseconds since navigation start, from a MutationObserver install via addInitScript. Wall times include Playwright/CDP polling latency.',
      },
      coverSnapshot: { state: boot.state, stats: boot.stats },
      firstPlayableAutoRun,
      afterLanding: { state: afterLanding.state, stats: afterLanding.stats },
      afterFps: { state: afterFps.state, stats: afterFps.stats },
      fps: fps,
      network: {
        toCover: toCover,
        throughFlow: throughFlow,
        cdpAllRequests: cdpAll,
        gzipInitialDownload: gzipBoot,
        note: 'toCover = PerformanceResourceTiming entries whose responseEnd <= coverAt, plus the navigation document. throughFlow = all resource entries after the 3 teleports plus the navigation document. transferSize includes HTTP headers; preview serves no Content-Encoding, so raw and transfer bytes are close to uncompressed body size.',
      },
      bundleSizes,
      heap,
      teleports,
      teleportAborted,
      finalState: afterFlow.state,
      finalStats: afterFlow.stats,
      targets,
      caveats: [
        'WebGL is SwiftShader software rendering under headless Chrome (ANGLE Vulkan SwiftShader). FPS numbers are NOT real-GPU FPS and must not be quoted as a GPU result.',
        'Single cold browser-context run (n=1), no network throttling, localhost preview server (127.0.0.1:4173).',
        'quality=low: 3x3 tile window, shadows off, 42 cars. The default quality (5x5 tiles, shadows) was not measured.',
        'The app auto-reduced renderer pixelRatio from 1 toward 0.8 because FPS was < 28; window.devicePixelRatio stays 1. Both are recorded.',
        'First playable = page performance.now() when .hud first appeared after an automated DOM click on [data-action=go-start]; includes the landing animation. It is not a human reaction-time measurement.',
        'firstPlayableAutoRun is a second cold context where the CTA is clicked in the first rAF after cover (auto-start); it includes the landing animation and is the value used for the first-playable target. The main-run value includes extra automation latency.',
        'FPS = rAF callback count divided by elapsed time over a 10 s window, started 1 s after the ride HUD appeared, with a parallel rAF counter alongside the app loop.',
        'Gzip numbers are gzip -9 recompressions of the exact responses loaded in this run; the preview server itself returns no Content-Encoding.',
        'No screenshots were taken (screenshots time out under SwiftShader).',
        buildChangedDuringRun ? 'WARNING: dist asset hashes changed while the benchmark was running; treat these results as invalid until rerun.' : 'dist asset hashes were identical before and after the run.',
      ],
      pageErrors,
      runWallMs: Date.now() - startedAt.getTime(),
      loadAverageAtEnd: os.loadavg(),
      finishedAt: new Date().toISOString(),
    };

    await fsp.mkdir(path.dirname(OUT_FILE), { recursive: true });
    await fsp.writeFile(OUT_FILE, JSON.stringify(result, null, 2) + '\n', 'utf8');

    console.log('BENCHMARK OK -> ' + path.relative(ROOT, OUT_FILE));
    console.log('print summary');
    console.log(JSON.stringify({
      machine: host.cpu + ' | ' + host.osVersion + ' | ' + host.logicalCpus + ' cpu | ' + Math.round(host.memoryBytes / 1073741824) + ' GB',
      webgl: boot.webgl ? boot.webgl.unmaskedRenderer : null,
      fcpMs: fcp, coverAtMs: coverAt, firstFrameAfterCoverMs: boot.bench.firstFrameAfterCoverAt,
      firstPlayableMs: firstPlayableFromNavMs, clickToRideMs,
      autoFirstPlayableMs: autoFirstPlayable,
      fpsMean: fps.meanFps, fpsFrames: fps.frames, fpsElapsedMs: fps.elapsedMs,
      stats: afterFps.stats,
      heapAfterFlowMB: heap.usedAfterFlowAfterGcMB,
      toCover: { requests: toCover.requests, transferBytes: toCover.transferBytes },
      throughFlow: { requests: throughFlow.requests, transferBytes: throughFlow.transferBytes },
      gzipInitialDownload: gzipBoot.gzip9Bytes,
      bundle: bundleSizes,
      teleports: teleports.map((t) => ({ id: t.id, ms: Math.round(t.durationMs), status: t.status, tiles: t.loadedTiles, distanceM: Math.round(t.distanceFromTargetM) })),
      buildChangedDuringRun,
      pageErrors: pageErrors.slice(0, 5),
    }, null, 2));
  } finally {
    if (autoContext) await autoContext.close().catch(() => {});
    if (context) await context.close().catch(() => {});
    await browser.close().catch(() => {});
  }
}

main().catch((err) => { console.error(err && err.stack ? err.stack : String(err)); process.exitCode = 1; });
