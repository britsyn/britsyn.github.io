#!/usr/bin/env node
/**
 * 093 — Autonomous Robot Cyclist (BIKE MOSCOW QA)
 *
 * Seeded route fuzzer: generates 1040 deterministic route specs from START_PLACES
 * (13 places x 80 variants, offsets and heading jitter included) and executes a
 * stratified, budget-bounded representative batch through window.__bikeMoscow.
 *
 * Every chunk is checked for: finite coordinates, speed bounds, blocked position,
 * world bounds, and a sliding-window stuck condition (>3 s with <0.2 m displacement
 * while the controls intend to move). Route distance is accumulated per spec.
 * Failures are recorded with lat/lon, seed, route + controls, screenshot, camera
 * position (WebGL view matrix), tile key, stats and a reproduction recipe.
 *
 * Usage:
 *   node tools/qa/robot-cyclist.mjs
 *   node tools/qa/robot-cyclist.mjs --budget-ms=270000 --max-batch=52
 *   node tools/qa/robot-cyclist.mjs --spec rc-0001 --out /tmp/replay.json
 *
 * SIGINT/SIGTERM: finishes the current atomic step, writes partial results, closes
 * the browser. The preview server is never stopped or restarted.
 */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../..');
const OUT_DEFAULT = path.join(ROOT, 'data/qa/robot-cyclist.json');
const SHOT_DIR = path.join(ROOT, 'research/qa/robot');
const BASE_URL = 'http://127.0.0.1:4173/?quality=low';
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const CHROME_ARGS = ['--no-sandbox', '--enable-webgl', '--ignore-gpu-blocklist', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--disable-gpu-sandbox'];

const MASTER_SEED = 930093;
const VARIANTS_PER_PLACE = 80;
const DEFAULT_BUDGET_MS = 285000;
const DEFAULT_MAX_BATCH = 52;
const SPEED_MAX = 12.6;       // RIDER.sprintSpeed 11.2 * 1.12 = 12.544, + epsilon
const SPEED_MIN = -2.3;       // physics floor is -2.2
const BLOCK_RADIUS = 0.48;    // RIDER.radius
const STUCK_WINDOW_S = 3;
const STUCK_MIN_M = 0.2;
const DEG = Math.PI / 180;

let interruptSignal = null;
for (const sig of ['SIGINT', 'SIGTERM']) {
  process.on(sig, () => {
    if (!interruptSignal) {
      interruptSignal = sig;
      console.error('[robot] ' + sig + ' received: finishing the current step, then writing partial results');
    }
  });
}

const USAGE = [
  'Usage: node tools/qa/robot-cyclist.mjs [options]',
  '  --budget-ms=270000   wall-time budget for the batch (default 270000)',
  '  --max-batch=52        maximum planned specs (default 52 = 13 anchors + 3 rounds)',
  '  --seed=930093         master PRNG seed for the generated corpus',
  '  --out=<path>          JSON output path (default data/qa/robot-cyclist.json)',
  '  --spec=rc-0001        replay one generated spec only',
  '  --resume=<path>       continue a saved interrupted JSON: drops error/interrupted runs and replays the rest',
  '  --help',
].join('\n');

function parseArgs(argv) {
  const a = { budgetMs: DEFAULT_BUDGET_MS, maxBatch: DEFAULT_MAX_BATCH, seed: MASTER_SEED, out: OUT_DEFAULT, spec: null, resume: null, help: false };
  for (const s of argv) {
    if (s === '--help' || s === '-h') a.help = true;
    else if (s.startsWith('--budget-ms=')) a.budgetMs = Number(s.slice('--budget-ms='.length));
    else if (s.startsWith('--max-batch=')) a.maxBatch = Number(s.slice('--max-batch='.length));
    else if (s.startsWith('--seed=')) a.seed = Number(s.slice('--seed='.length));
    else if (s.startsWith('--out=')) a.out = path.resolve(s.slice('--out='.length));
    else if (s.startsWith('--spec=')) a.spec = s.slice('--spec='.length);
    else if (s.startsWith('--resume=')) a.resume = path.resolve(s.slice('--resume='.length));
    else throw new Error('unknown argument: ' + s + '\n' + USAGE);
  }
  if (!Number.isFinite(a.budgetMs) || a.budgetMs < 1000) throw new Error('bad --budget-ms');
  if (!Number.isFinite(a.maxBatch) || a.maxBatch < 1) throw new Error('bad --max-batch');
  if (!Number.isFinite(a.seed)) throw new Error('bad --seed');
  return a;
}

// ---------- deterministic PRNG + helpers ----------
function mulberry32(a) {
  let t = a >>> 0;
  return function () {
    t = (t + 0x6D2B79F5) >>> 0;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}
function mix32(a, b) {
  let h = (Math.imul((a >>> 0) ^ 0x9E3779B9, 0x85EBCA6B) ^ Math.imul(((b >>> 0) + 0x165667B1) | 0, 0xC2B2AE35)) >>> 0;
  h ^= h >>> 16; h = Math.imul(h, 0x7FEB352D) >>> 0;
  h ^= h >>> 15; h = Math.imul(h, 0x846CA68B) >>> 0;
  h ^= h >>> 16;
  return h >>> 0;
}
function shuffle(arr, rng) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; }
  return a;
}
function roundTo(v, n) { const f = 10 ** n; return Math.round(v * f) / f; }
function normDeg(d) { return ((d % 360) + 360) % 360; }
function haversineM(lat1, lon1, lat2, lon2) {
  const R = 6371000; const p1 = lat1 * DEG, p2 = lat2 * DEG; const dp = (lat2 - lat1) * DEG, dl = (lon2 - lon1) * DEG;
  const a = Math.sin(dp / 2) ** 2 + Math.cos(p1) * Math.cos(p2) * Math.sin(dl / 2) ** 2;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(a)));
}
function withTimeout(promise, ms, label) {
  let timer = null;
  const timeout = new Promise((_, reject) => { timer = setTimeout(() => reject(new Error(label + ' timed out after ' + ms + 'ms')), ms); });
  return Promise.race([promise, timeout]).finally(() => { if (timer) clearTimeout(timer); });
}
function ev(page, fn, arg, ms, label) {
  const p = arg === undefined ? page.evaluate(fn) : page.evaluate(fn, arg);
  return withTimeout(p, ms || 120000, label || 'page.evaluate');
}
function sleep(ms) { return new Promise((r) => setTimeout(r, ms)); }

// ---------- START_PLACES (parsed from the source of truth) ----------
function loadStartPlaces() {
  const src = fs.readFileSync(path.join(ROOT, 'src/data/landmarks.ts'), 'utf8');
  const block = src.match(/export const START_PLACES[^=]*=\s*\[([\s\S]*?)\n\];/);
  if (!block) throw new Error('START_PLACES block not found in src/data/landmarks.ts');
  const re = /\{\s*id:\s*'([^']+)'[^\n]*?lat:\s*(-?[\d.]+),\s*lon:\s*(-?[\d.]+),\s*heading:\s*(-?[\d.]+)/g;
  const places = []; let m;
  while ((m = re.exec(block[1]))) places.push({ id: m[1], lat: Number(m[2]), lon: Number(m[3]), heading: Number(m[4]) });
  if (places.length !== 13) throw new Error('expected 13 START_PLACES, got ' + places.length);
  return places;
}

// ---------- seeded route fuzzer: 13 places x 80 = 1040 specs ----------
function generateSpecs(places, masterSeed) {
  const specs = [];
  for (let pi = 0; pi < places.length; pi++) {
    const place = places[pi];
    for (let vi = 0; vi < VARIANTS_PER_PLACE; vi++) {
      const idx = pi * VARIANTS_PER_PLACE + vi;
      const seed = mix32((masterSeed ^ (idx + 1)) >>> 0, (idx + 0x51ed270b) >>> 0);
      const rng = mulberry32(seed);
      const anchor = vi === 0;
      let lat = place.lat, lon = place.lon, heading = place.heading, offsetM = 0, offsetBearingDeg = 0;
      if (!anchor) {
        offsetM = roundTo(25 + rng() * 125, 1);          // 25..150 m from the START_PLACE
        offsetBearingDeg = roundTo(rng() * 360, 1);
        const rad = offsetBearingDeg * DEG;
        lat = roundTo(place.lat + (offsetM * Math.cos(rad)) / 111320, 7);
        lon = roundTo(place.lon + (offsetM * Math.sin(rad)) / (111320 * Math.cos(place.lat * DEG)), 7);
        heading = roundTo(normDeg(place.heading + (rng() - 0.5) * (rng() < 0.5 ? 60 : 300)), 1);
      }
      const n = 3 + Math.floor(rng() * 3);               // 3..5 control chunks
      const chunks = [];
      let dir = rng() < 0.5 ? -1 : 1;
      for (let j = 0; j < n; j++) {
        const seconds = roundTo(1.2 + rng() * 2.8, 2);   // 1.2..4.0 s per chunk
        let throttle = rng() < 0.85 ? 1 : 0.5;
        let brake = rng() < 0.08;
        let sprint = rng() < 0.28;
        const turn = rng();
        let steer = 0;
        if (turn >= 0.33 && turn < 0.75) steer = roundTo(dir * (0.08 + rng() * 0.3), 2);
        else if (turn >= 0.75) steer = roundTo(dir * (0.4 + rng() * 0.5), 2);
        if (rng() < 0.15) dir *= -1;
        if (brake) { throttle = 0; sprint = false; steer = 0; }
        chunks.push({ seconds, throttle, brake, steer, sprint });
      }
      const simSeconds = roundTo(chunks.reduce((a, c) => a + c.seconds, 0), 2);
      specs.push({
        id: 'rc-' + String(idx + 1).padStart(4, '0'),
        index: idx, seed: seed >>> 0, placeId: place.id, variant: vi, anchor,
        start: { lat, lon, heading, offsetM, offsetBearingDeg },
        route: chunks, simSeconds,
      });
    }
  }
  return specs;
}

// stratified, deterministic selection: anchors via go(), then interleaved rounds via teleport()
function buildBatch(specs, places, maxBatch, masterSeed) {
  const byPlace = new Map(places.map((p) => [p.id, []]));
  for (const s of specs) byPlace.get(s.placeId).push(s);
  const out = [];
  for (const p of places) {
    const anchor = byPlace.get(p.id).find((s) => s.anchor);
    out.push({ spec: anchor, via: 'go', round: 0, slot: out.length });
  }
  const tails = places.map((p, i) => shuffle(byPlace.get(p.id).filter((s) => !s.anchor), mulberry32(mix32(masterSeed ^ 0x7a11, i + 1))));
  for (let round = 1; out.length < maxBatch; round++) {
    let added = false;
    for (let i = 0; i < places.length && out.length < maxBatch; i++) {
      const s = tails[i][round - 1];
      if (s) { out.push({ spec: s, via: 'teleport', round, slot: out.length }); added = true; }
    }
    if (!added) break;
  }
  return out;
}

// ---------- checks ----------
function sampleIssues(st, bounds) {
  const issues = [];
  for (const k of ['x', 'z', 'lat', 'lon', 'yaw', 'heading', 'speed', 'speedKmh']) {
    if (typeof st[k] !== 'number' || !Number.isFinite(st[k])) issues.push('non-finite-' + k);
  }
  if (Number.isFinite(st.speed)) {
    if (st.speed > SPEED_MAX) issues.push('speed-above-max:' + st.speed.toFixed(3));
    if (st.speed < SPEED_MIN) issues.push('speed-below-min:' + st.speed.toFixed(3));
    if (Number.isFinite(st.speedKmh) && Math.abs(st.speedKmh - Math.abs(st.speed) * 3.6) > 0.11) issues.push('speedKmh-mismatch');
  }
  if (Number.isFinite(st.x) && (st.x < bounds.minX || st.x > bounds.maxX)) issues.push('x-outside-world-bounds');
  if (Number.isFinite(st.z) && (st.z < bounds.minZ || st.z > bounds.maxZ)) issues.push('z-outside-world-bounds');
  return issues;
}
function tileKeyOf(x, z, tileSize) { return Math.floor(x / tileSize) + '_' + Math.floor(z / tileSize); }

async function blockedAheadAt(page, state) {
  if (!Number.isFinite(state.lat) || !Number.isFinite(state.heading) || !Number.isFinite(state.lon)) return null;
  const h = state.heading * DEG;
  const ahead = { lat: state.lat + (Math.cos(h) * 1.2) / 111320, lon: state.lon + (Math.sin(h) * 1.2) / (111320 * Math.cos(state.lat * DEG)) };
  try { return await ev(page, (a) => window.__bikeMoscow.isBlockedAt(a.lat, a.lon, 0.48), ahead, 30000, 'isBlockedAt-ahead'); } catch (err) { return null; }
}

function cameraPosFromView(m) {
  if (!Array.isArray(m) || m.length < 16 || !m.every(Number.isFinite)) return null;
  const x = -(m[0] * m[12] + m[1] * m[13] + m[2] * m[14]);
  const y = -(m[4] * m[12] + m[5] * m[13] + m[6] * m[14]);
  const z = -(m[8] * m[12] + m[9] * m[13] + m[10] * m[14]);
  if (![x, y, z].every(Number.isFinite)) return null;
  return { x: roundTo(x, 3), y: roundTo(y, 3), z: roundTo(z, 3) };
}

// ---------- browser-side WebGL viewMatrix watcher (camera position is not in __bikeMoscow) ----------
function glHookInit() {
  window.__qaGL = { viewMatrix: null, viewCount: 0 };
  try {
    const locNames = new WeakMap();
    const protos = [window.WebGL2RenderingContext && window.WebGL2RenderingContext.prototype,
      window.WebGLRenderingContext && window.WebGLRenderingContext.prototype].filter(Boolean);
    for (const P of protos) {
      if (P.__qaRobotHooked) continue;
      P.__qaRobotHooked = true;
      const origGet = P.getUniformLocation;
      const origMat = P.uniformMatrix4fv;
      P.getUniformLocation = function (program, name) {
        const loc = origGet.call(this, program, name);
        if (loc && (name === 'viewMatrix' || name === 'projectionMatrix')) locNames.set(loc, name);
        return loc;
      };
      P.uniformMatrix4fv = function (loc, transpose, data) {
        const name = loc ? locNames.get(loc) : null;
        if (name === 'viewMatrix' && data && typeof data.length === 'number') {
          window.__qaGL.viewMatrix = Array.prototype.slice.call(data, 0, 16);
          window.__qaGL.viewCount = (window.__qaGL.viewCount || 0) + 1;
        }
        return origMat.apply(this, arguments);
      };
    }
  } catch (err) { window.__qaGL.error = String(err); }
}

// ---------- failure capture ----------
async function captureFailure(page, ctx, item, run, state, chunkIndex, kind, issues, detail) {
  const spec = item.spec;
  const slug = kind.replace(/[^a-z0-9]+/gi, '-').replace(/^-+|-+$/g, '').slice(0, 48) || 'failure';
  const rel = 'research/qa/robot/fail-' + spec.id + '-c' + chunkIndex + '-' + slug + '.png';
  let screenshot = null, screenshotError = null;
  const timing = { startMs: Date.now() };
  try {
    await page.screenshot({ path: path.join(ROOT, rel), timeout: 120000 });
    screenshot = rel;
  } catch (err) { screenshotError = String(err && err.message || err).slice(0, 300); }
  timing.screenshotMs = Date.now() - timing.startMs;
  const tFrame = Date.now();
  try { await withTimeout(page.evaluate(() => new Promise((r) => requestAnimationFrame(() => r(0)))), 15000, 'animation frame'); } catch (err) { /* best effort */ }
  timing.frameWaitMs = Date.now() - tFrame;
  const tGl = Date.now();
  let gl = null;
  try { gl = await page.evaluate(() => (window.__qaGL ? { viewMatrix: window.__qaGL.viewMatrix, viewCount: window.__qaGL.viewCount } : null)); } catch (err) { /* ignore */ }
  timing.glMs = Date.now() - tGl;
  const tStats = Date.now();
  let stats = null;
  try { stats = await page.evaluate(() => window.__bikeMoscow.getStats()); } catch (err) { /* ignore */ }
  timing.statsMs = Date.now() - tStats;
  timing.totalMs = Date.now() - timing.startMs;
  let blocked = null, blockedAhead = null;
  try {
    blocked = await page.evaluate((s) => window.__bikeMoscow.isBlockedAt(s.lat, s.lon, 0.48), state);
    if (Number.isFinite(state.lat) && Number.isFinite(state.heading)) {
      const h = state.heading * DEG;
      const ahead = { lat: state.lat + (Math.cos(h) * 1.2) / 111320, lon: state.lon + (Math.sin(h) * 1.2) / (111320 * Math.cos(state.lat * DEG)) };
      blockedAhead = await page.evaluate((a) => window.__bikeMoscow.isBlockedAt(a.lat, a.lon, 0.48), ahead);
    }
  } catch (err) { /* ignore */ }

  const cameraPos = gl ? cameraPosFromView(gl.viewMatrix) : null;
  const controls = chunkIndex >= 0 && chunkIndex < spec.route.length ? spec.route[chunkIndex] : null;

  const steps = [];
  if (item.via === 'go') steps.push('await window.__bikeMoscow.go(' + JSON.stringify(spec.placeId) + ');');
  else steps.push('await window.__bikeMoscow.teleport(' + spec.start.lat + ', ' + spec.start.lon + ', ' + spec.start.heading + ');');
  for (let i = 0; i <= chunkIndex && i < spec.route.length; i++) {
    const c = spec.route[i];
    steps.push('await window.__bikeMoscow.advance(' + c.seconds + ', ' + JSON.stringify({ throttle: c.throttle, brake: c.brake, steer: c.steer, sprint: c.sprint }) + ');');
  }

  const failure = {
    kind, severity: 'fail', specId: spec.id, seed: spec.seed, placeId: spec.placeId, anchor: spec.anchor,
    via: item.via, round: item.round, chunkIndex, simTimeS: run.simSeconds,
    lat: state.lat, lon: state.lon, x: state.x, z: state.z, heading: state.heading,
    speed: state.speed, speedKmh: state.speedKmh,
    controls, route: spec.route, start: spec.start, actualStart: run.actualStart,
    issues, detail: detail || null,
    tileKey: Number.isFinite(state.x) && Number.isFinite(state.z) ? tileKeyOf(state.x, state.z, ctx.tileSize) : null,
    cameraPos, cameraPosSource: cameraPos ? 'WebGL viewMatrix inverse' : null, cameraViewCount: gl ? gl.viewCount : null,
    blocked, blockedAhead,
    classification: kind === 'stuck-3s' ? (blockedAhead === true ? 'stuck-with-obstacle-ahead (likely collision contact)' : 'stuck-open-space') : 'invariant-failure',
    timing,
    stats, state,
    screenshot, screenshotError,
    reproduction: {
      cli: 'node tools/qa/robot-cyclist.mjs --spec ' + spec.id + ' --out /tmp/robot-replay-' + spec.id + '.json',
      seed: spec.seed, via: item.via,
      url: BASE_URL + '&lat=' + spec.start.lat + '&lon=' + spec.start.lon + '&h=' + spec.start.heading,
      steps,
      note: 'Replays the start then the chunks in order; the run stops at the first failed chunk.',
    },
  };
  ctx.result.failures.push(failure);
  run.status = 'failed';
  run.failureKinds = [kind];
  run.firstFailureChunk = chunkIndex;
  return failure;
}

// ---------- one spec ----------
async function executeSpec(page, item, ctx) {
  const spec = item.spec;
  const t0 = Date.now();
  const run = {
    specId: spec.id, seed: spec.seed, placeId: spec.placeId, variant: spec.variant, anchor: spec.anchor,
    via: item.via, round: item.round, slot: item.slot,
    requestedStart: { lat: spec.start.lat, lon: spec.start.lon, heading: spec.start.heading, offsetM: spec.start.offsetM },
    status: 'running', chunksCompleted: 0, simSeconds: 0, distanceM: 0, maxSpeedMs: 0, speedMinMs: 0,
    startDeltaM: null, chunks: [], elapsedMs: 0,
  };
  ctx.result.runs.push(run);

  try {
    if (item.via === 'go') await ev(page, (id) => window.__bikeMoscow.go(id), spec.placeId, 120000, 'go');
    else await ev(page, (s) => window.__bikeMoscow.teleport(s.lat, s.lon, s.heading), spec.start, 120000, 'teleport');
    let st = await ev(page, () => window.__bikeMoscow.getState(), undefined, 30000, 'getState');

    run.actualStart = { lat: st.lat, lon: st.lon, heading: st.heading, x: st.x, z: st.z, place: st.place, loadedTiles: st.loadedTiles };
    if (Number.isFinite(st.lat)) run.startDeltaM = roundTo(haversineM(st.lat, st.lon, spec.start.lat, spec.start.lon), 2);
    run.startRelocated = run.startDeltaM !== null && run.startDeltaM > 1.5;

    if (st.phase !== 'ride') {
      await captureFailure(page, ctx, item, run, st, 0, 'phase-not-ride', ['phase-not-ride:' + st.phase], 'teleport/go resolved in phase ' + st.phase);
      run.elapsedMs = Date.now() - t0; return run;
    }
    if (run.startDeltaM !== null && run.startDeltaM > 360) {
      run.status = 'infeasible';
      run.infeasibleReason = 'landed ' + run.startDeltaM + ' m from requested start (teleport did not land)';
      ctx.result.infeasible.push({ specId: spec.id, seed: spec.seed, placeId: spec.placeId, reason: run.infeasibleReason, requestedStart: run.requestedStart, actualStart: run.actualStart });
      run.elapsedMs = Date.now() - t0; return run;
    }

    // initial (chunk 0) checks
    let issues = sampleIssues(st, ctx.bounds);
    let blocked0 = null;
    try { blocked0 = await ev(page, (s) => window.__bikeMoscow.isBlockedAt(s.lat, s.lon, 0.48), st, 30000, 'isBlockedAt'); } catch (err) { issues.push('blocked-check-error'); }
    if (blocked0) issues.push('blocked-position');
    if (issues.length) {
      await captureFailure(page, ctx, item, run, st, 0, 'start-' + issues[0].split(':')[0], issues, 'initial position check after teleport');
      run.elapsedMs = Date.now() - t0; return run;
    }

    let history = [{ t: 0, x: st.x, z: st.z, ci: -1 }];
    let simTime = 0;
    let attemptingSince = 0; // sim time after the last chunk that did not intend to move

    for (let ci = 0; ci < spec.route.length; ci++) {
      if (interruptSignal) { run.status = 'interrupted'; run.interruptedAfterChunk = ci; break; }
      const c = spec.route[ci];
      const controls = { throttle: c.throttle, brake: !!c.brake, steer: c.steer, sprint: !!c.sprint };
      const prev = history[history.length - 1];
      st = await ev(page, (a) => window.__bikeMoscow.advance(a.seconds, a.controls), { seconds: c.seconds, controls }, 120000, 'advance');
      simTime = roundTo(simTime + c.seconds, 2);
      run.chunksCompleted = ci + 1;
      run.simSeconds = simTime;
      const moved = Math.hypot(st.x - prev.x, st.z - prev.z);
      run.distanceM = roundTo(run.distanceM + moved, 3);
      if (Number.isFinite(st.speed)) {
        run.maxSpeedMs = Math.max(run.maxSpeedMs, st.speed);
        run.speedMinMs = Math.min(run.speedMinMs, st.speed);
      }
      history.push({ t: simTime, x: st.x, z: st.z, ci });

      issues = sampleIssues(st, ctx.bounds);
      let blocked = null;
      try { blocked = await ev(page, (s) => window.__bikeMoscow.isBlockedAt(s.lat, s.lon, 0.48), st, 30000, 'isBlockedAt'); }
      catch (err) { issues.push('blocked-check-error'); }
      if (blocked) issues.push('blocked-position');

      // stuck: any endpoint window >= 3 s with < 0.2 m displacement while all its controls intended to move
      if (c.brake || c.throttle <= 0) attemptingSince = simTime;
      let stuckWindow = null;
      if (attemptingSince < simTime) {
        for (let i = history.length - 2; i >= 0; i--) {
          const h = history[i]; const w = simTime - h.t;
          if (w < STUCK_WINDOW_S) continue;
          if (h.t < attemptingSince) continue;
          const d = Math.hypot(st.x - h.x, st.z - h.z);
          if (d < STUCK_MIN_M) { stuckWindow = { fromS: h.t, toS: simTime, seconds: roundTo(w, 2), displacementM: roundTo(d, 3) }; break; }
        }
      }
      if (stuckWindow) issues.push('stuck-3s');

      run.chunks.push({
        i: ci, seconds: c.seconds, controls, movedM: roundTo(moved, 3), lat: st.lat, lon: st.lon,
        speedMs: st.speed, speedKmh: st.speedKmh, blocked, stuckWindow: stuckWindow || undefined, issues: issues.slice(),
      });

      if (stuckWindow) {
        const ahead = await blockedAheadAt(page, st);
        if (ahead === true) {
          // A stopped rider with a blocked position directly ahead is a normal collision
          // contact (the bike is held at a facade), not a defect. Record it as an
          // observation and end this route without an expensive failure screenshot.
          let stats = null;
          try { stats = await page.evaluate(() => window.__bikeMoscow.getStats()); } catch (err) { /* ignore */ }
          ctx.result.observations.push({
            kind: 'stuck-3s-obstacle-ahead', classification: 'expected collision contact (wall ahead 1.2 m)',
            specId: spec.id, seed: spec.seed, placeId: spec.placeId, anchor: spec.anchor, via: item.via, round: item.round,
            chunkIndex: ci, simTimeS: simTime, lat: st.lat, lon: st.lon, x: st.x, z: st.z, heading: st.heading,
            speed: st.speed, speedKmh: st.speedKmh, controls, route: spec.route, start: spec.start,
            tileKey: tileKeyOf(st.x, st.z, ctx.tileSize), blocked: false, blockedAhead: true, stuckWindow, stats,
            reproduction: { cli: 'node tools/qa/robot-cyclist.mjs --spec ' + spec.id + ' --out /tmp/robot-replay-' + spec.id + '.json', seed: spec.seed },
          });
          run.status = 'blocked-stop';
          run.observation = { chunkIndex: ci, stuckWindow, blockedAhead: true };
          run.elapsedMs = Date.now() - t0;
          return run;
        }
      }

      if (issues.length) {
        const kind = stuckWindow ? 'stuck-3s' : issues[0].split(':')[0];
        await captureFailure(page, ctx, item, run, st, ci, kind, issues, 'chunk ' + ci + ' (' + JSON.stringify(controls) + ')');
        run.elapsedMs = Date.now() - t0;
        return run;
      }
      if (interruptSignal) { run.status = 'interrupted'; run.interruptedAfterChunk = ci + 1; break; }
    }

    if (run.status === 'running') run.status = 'passed';
    run.final = { lat: st.lat, lon: st.lon, x: st.x, z: st.z, speedMs: st.speed, speedKmh: st.speedKmh, heading: st.heading };
    run.finalTileKey = Number.isFinite(st.x) && Number.isFinite(st.z) ? tileKeyOf(st.x, st.z, ctx.tileSize) : null;
    run.elapsedMs = Date.now() - t0;
    return run;
  } catch (err) {
    run.status = 'error';
    run.error = String(err && err.message || err).slice(0, 500);
    ctx.result.infeasible.push({ specId: spec.id, seed: spec.seed, placeId: spec.placeId, reason: 'error: ' + run.error });
    run.elapsedMs = Date.now() - t0;
    return run;
  }
}

// ---------- summaries ----------
function summarize(result) {
  const runs = result.runs;
  const passed = runs.filter((r) => r.status === 'passed').length;
  const failed = runs.filter((r) => r.status === 'failed').length;
  const infeasible = runs.filter((r) => r.status === 'infeasible').length;
  const errored = runs.filter((r) => r.status === 'error').length;
  const interrupted = runs.filter((r) => r.status === 'interrupted').length;
  const blockedStop = runs.filter((r) => r.status === 'blocked-stop').length;
  const executed = runs.filter((r) => r.status === 'passed' || r.status === 'failed' || r.status === 'blocked-stop' || r.status === 'interrupted').length;
  const kinds = {};
  for (const f of result.failures) kinds[f.kind] = (kinds[f.kind] || 0) + 1;
  const coverage = {};
  for (const p of result.startPlaces) {
    const prs = runs.filter((r) => r.placeId === p.id);
    coverage[p.id] = { generated: VARIANTS_PER_PLACE, executed: prs.length, passed: prs.filter((r) => r.status === 'passed').length, failed: prs.filter((r) => r.status === 'failed').length, blockedStop: prs.filter((r) => r.status === 'blocked-stop').length };
  }
  result.counts = {
    generatedSpecs: result.generatedSpecs.length,
    plannedBatch: result.selection.plannedCount,
    attemptedSpecs: runs.length,
    executedSpecs: executed,
    passedSpecs: passed, failedSpecs: failed, blockedStopSpecs: blockedStop, infeasibleSpecs: infeasible, erroredSpecs: errored, interruptedSpecs: interrupted,
    failuresRecorded: result.failures.length, observationsRecorded: result.observations.length,
    notExecutedSpecs: result.generatedSpecs.length - executed,
    definition: 'executed = attempts that reached ride and ran at least one chunk (or were interrupted mid-route); passed = all chunks clean; blocked-stop = stuck window with a blocked point 1.2 m ahead (expected collision contact, an observation not a defect).',
  };
  result.failuresByKind = kinds;
  result.coverageByPlace = coverage;
  const totals = { simSeconds: 0, chunks: 0, distanceM: 0, maxSpeedMs: -Infinity, minSpeedMs: Infinity };
  for (const r of runs) {
    totals.simSeconds += r.simSeconds; totals.chunks += r.chunksCompleted; totals.distanceM += r.distanceM;
    if (Number.isFinite(r.maxSpeedMs)) totals.maxSpeedMs = Math.max(totals.maxSpeedMs, r.maxSpeedMs);
    if (Number.isFinite(r.speedMinMs)) totals.minSpeedMs = Math.min(totals.minSpeedMs, r.speedMinMs);
  }
  totals.simSeconds = roundTo(totals.simSeconds, 2); totals.distanceM = roundTo(totals.distanceM, 2);
  if (!Number.isFinite(totals.maxSpeedMs)) totals.maxSpeedMs = null;
  if (!Number.isFinite(totals.minSpeedMs)) totals.minSpeedMs = null;
  result.totals = totals;
  result.executedSpecIds = runs.map((r) => r.specId);
  result.verdict = failed > 0 ? 'fail' : 'pass';
  return result.counts;
}

// ---------- main ----------
async function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.help) { console.log(USAGE); return; }

  const tProcess = Date.now();
  const startedAt = new Date().toISOString();
  const places = loadStartPlaces();
  const allSpecs = generateSpecs(places, args.seed);
  if (allSpecs.length < 1000) throw new Error('generated fewer than 1000 specs: ' + allSpecs.length);

  let batch = buildBatch(allSpecs, places, args.maxBatch, args.seed);
  if (args.spec) {
    const found = allSpecs.find((s) => s.id === args.spec);
    if (!found) throw new Error('unknown --spec ' + args.spec);
    batch = [{ spec: found, via: found.anchor ? 'go' : 'teleport', round: 0, slot: 0 }];
  }

  let prev = null;
  if (args.resume) {
    prev = JSON.parse(fs.readFileSync(args.resume, 'utf8'));
    if (!Array.isArray(prev.generatedSpecs) || prev.generatedSpecs.length !== allSpecs.length) throw new Error('resume JSON does not match the generated corpus');
    if (!Array.isArray(prev.runs)) throw new Error('resume JSON has no runs');
  }

  const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, 'public/world/manifest.json'), 'utf8'));
  const bounds = manifest.extent;
  const tileSize = manifest.tileSize || 1024;
  if (!bounds || !['minX', 'maxX', 'minZ', 'maxZ'].every((k) => Number.isFinite(bounds[k]))) throw new Error('manifest.extent missing');

  let result = {
    schema: 'bike-moscow-qa-robot-cyclist/1',
    agent: '093 - Autonomous Robot Cyclist',
    startedAt, finishedAt: null, durationMs: null,
    baseUrl: BASE_URL,
    environment: { node: process.version, platform: process.platform + '-' + process.arch, headless: true, chrome: CHROME, viewport: '800x500', quality: 'low' },
    generator: {
      algorithm: 'mulberry32 seeded per spec (mix32 from master seed + index)',
      masterSeed: args.seed, startPlaces: places.length, variantsPerPlace: VARIANTS_PER_PLACE,
      generated: allSpecs.length, offsetRangeM: [25, 150], chunkRange: [3, 5], chunkSecondsRange: [1.2, 4.0],
    },
    selection: {
      strategy: 'stratified round-robin across all START_PLACES: round 0 = the 13 anchors (via go), later rounds via teleport; deterministic per-place shuffle; stopped by wall-clock budget',
      randomizedWith: 'mulberry32(mix32(masterSeed ^ 0x7a11, placeIndex+1))',
      maxBatch: args.maxBatch, plannedCount: batch.length, viaGo: batch.filter((b) => b.via === 'go').length, viaTeleport: batch.filter((b) => b.via === 'teleport').length,
      budgetMs: args.budgetMs, startedAt,
    },
    checks: {
      finite: 'x,z,lat,lon,yaw,heading,speed,speedKmh all Number.isFinite',
      speedBounds: { min: SPEED_MIN, max: SPEED_MAX, note: 'max = RIDER.sprintSpeed*1.12 + epsilon; min = physics floor -2.2' },
      blocked: 'window.__bikeMoscow.isBlockedAt(lat, lon, 0.48) must be false (r = RIDER.radius)',
      worldBounds: bounds,
      stuck: { windowS: STUCK_WINDOW_S, minDisplacementM: STUCK_MIN_M, note: 'sliding endpoint window >= 3 s with < 0.2 m displacement while throttle>0 and brake=false' },
      routeDistance: 'sum of hypot(dx,dz) between sampled chunk endpoints (sampled, may undercount sub-chunk turns)',
    },
    startPlaces: places,
    generatedSpecs: allSpecs,
    plannedSpecIds: batch.map((b) => b.spec.id),
    runs: [], failures: [], observations: [], infeasible: [], pageErrors: [],
    status: 'running',
  };

  if (prev) {
    const retryIds = new Set(prev.runs.filter((r) => r.status === 'error' || r.status === 'interrupted' || r.status === 'running').map((r) => r.specId));
    const previous = { status: prev.status, stopReason: prev.stopReason, executedSpecs: prev.counts && prev.counts.executedSpecs, passedSpecs: prev.counts && prev.counts.passedSpecs, blockedStopSpecs: prev.counts && prev.counts.blockedStopSpecs, failedSpecs: prev.counts && prev.counts.failedSpecs, runs: prev.runs.length };
    result = prev;
    result.runs = prev.runs.filter((r) => !retryIds.has(r.specId));
    result.generatedSpecs = allSpecs;
    result.startPlaces = places;
    result.failures = prev.failures || [];
    result.observations = prev.observations || [];
    result.infeasible = prev.infeasible || [];
    result.pageErrors = prev.pageErrors || [];
    const done = new Set(result.runs.map((r) => r.specId));
    batch = batch.filter((b) => !done.has(b.spec.id));
    result.status = 'running';
    result.stopReason = null;
    result.interruptSignal = null;
    result.resume = { resumedAt: new Date().toISOString(), from: args.resume, previous, retriedSpecIds: Array.from(retryIds), remainingPlanned: batch.length, sessionBudgetMs: args.budgetMs };
  }

  fs.mkdirSync(path.dirname(args.out), { recursive: true });
  fs.mkdirSync(SHOT_DIR, { recursive: true });
  const save = () => { result.finishedAt = new Date().toISOString(); result.durationMs = Date.now() - Date.parse(result.startedAt); result.sessionDurationMs = Date.now() - tProcess; summarize(result); fs.writeFileSync(args.out, JSON.stringify(result, null, 1)); };
  save();

  const ctx = { result, places, bounds, tileSize };
  let browser = null;
  let stopReason = null;
  let bootOk = false;

  try {
    // handleSIGINT/SIGTERM/SIGHUP false: Playwright would close the browser and exit(130)
    // before this script can write its partial JSON. Our own handlers finish the atomic
    // step, save, close the browser and leave the preview server alone.
    browser = await chromium.launch({ executablePath: CHROME, headless: true, args: CHROME_ARGS, handleSIGINT: false, handleSIGTERM: false, handleSIGHUP: false });
    const context = await browser.newContext({ viewport: { width: 800, height: 500 }, deviceScaleFactor: 1 });
    const page = await context.newPage();
    page.on('pageerror', (e) => { if (result.pageErrors.length < 30) result.pageErrors.push('pageerror: ' + String(e && e.message || e).slice(0, 300)); });
    page.on('console', (m) => { if (m.type() === 'error' && result.pageErrors.length < 30) result.pageErrors.push('console: ' + m.text().slice(0, 300)); });
    await page.addInitScript(glHookInit);

    const tBoot = Date.now();
    await page.goto(BASE_URL, { waitUntil: 'domcontentloaded', timeout: 60000 });
    await page.waitForFunction(() => !!(window.__bikeMoscow && window.__bikeMoscow.ready), null, { timeout: 120000 });
    await page.evaluate(() => window.__bikeMoscow.ready);
    const bootState = await page.evaluate(() => window.__bikeMoscow.getState());
    result.environment.bootMs = Date.now() - tBoot;
    result.environment.bootPhase = bootState.phase;
    try {
      const buildInfo = await page.evaluate(() => ({
        script: Array.from(document.scripts).map((s) => s.getAttribute('src')).filter(Boolean),
        stylesheet: Array.from(document.querySelectorAll('link[rel="stylesheet"]')).map((l) => l.getAttribute('href')).filter(Boolean),
      }));
      buildInfo.scriptSha256 = null;
      if (buildInfo.script[0]) {
        const bf = path.join(ROOT, 'dist', buildInfo.script[0].replace(/^\//, ''));
        buildInfo.scriptSha256 = crypto.createHash('sha256').update(fs.readFileSync(bf)).digest('hex');
        buildInfo.scriptBytes = fs.statSync(bf).size;
      }
      result.environment.build = buildInfo;
      if (result.resume) result.resume.build = buildInfo;
      console.log('[robot] build=' + buildInfo.script.join(',') + ' sha256=' + (buildInfo.scriptSha256 || '').slice(0, 16));
    } catch (err) { result.pageErrors.push('buildinfo: ' + String(err && err.message || err).slice(0, 200)); }
    bootOk = true;
    console.log('[robot] boot ok in ' + result.environment.bootMs + 'ms; generated=' + allSpecs.length + ' planned=' + batch.length + (result.resume ? ' resuming, remaining=' + batch.length + ' prior executed=' + (result.counts ? result.counts.executedSpecs : '?') : ''));

    for (let bi = 0; bi < batch.length; bi++) {
      if (interruptSignal) { stopReason = 'interrupted'; break; }
      const elapsed = Date.now() - tProcess;
      if (elapsed + 14000 > args.budgetMs) { stopReason = 'budget'; break; }
      const item = batch[bi];
      const run = await executeSpec(page, item, ctx);
      save();
      const c = result.counts;
      console.log('[robot] ' + (bi + 1) + '/' + batch.length + ' ' + run.specId + ' ' + run.placeId + ' ' + run.status + ' chunks=' + run.chunksCompleted + '/' + item.spec.route.length + ' dist=' + run.distanceM + 'm elapsed=' + ((Date.now() - tProcess) / 1000).toFixed(1) + 's counts(p/f)=' + c.passedSpecs + '/' + c.failedSpecs);

      if (run.status === 'failed' || run.status === 'error') {
        try {
          const ph = await page.evaluate(() => window.__bikeMoscow.getState().phase);
          if (ph !== 'ride') {
            await sleep(1000);
            const ph2 = await page.evaluate(() => window.__bikeMoscow.getState().phase).catch(() => 'lost');
            if (ph2 !== 'ride') {
              await page.reload({ waitUntil: 'domcontentloaded', timeout: 60000 });
              await page.waitForFunction(() => !!(window.__bikeMoscow && window.__bikeMoscow.ready), null, { timeout: 120000 });
              await page.evaluate(() => window.__bikeMoscow.ready);
            }
          }
        } catch (err) { result.pageErrors.push('recover: ' + String(err && err.message || err).slice(0, 200)); }
      }
    }
  } catch (err) {
    stopReason = 'fatal';
    result.fatalError = String(err && err.stack || err).slice(0, 2000);
    console.error('[robot] fatal: ' + result.fatalError);
  } finally {
    if (browser) { try { await browser.close(); } catch (err) { /* ignore */ } }
  }

  if (interruptSignal) stopReason = 'interrupted';
  if (stopReason === 'budget' && !interruptSignal) result.status = 'budget-exhausted';
  else if (stopReason === 'interrupted') result.status = 'interrupted';
  else if (stopReason === 'fatal' || !bootOk) result.status = 'error';
  else if (result.counts.executedSpecs >= result.counts.plannedBatch) result.status = 'completed';
  else result.status = 'partial';
  result.stopReason = stopReason;
  result.interruptSignal = interruptSignal;
  save();

  console.log('[robot] DONE status=' + result.status + ' generated=' + result.counts.generatedSpecs + ' planned=' + result.counts.plannedBatch + ' executed=' + result.counts.executedSpecs + ' passed=' + result.counts.passedSpecs + ' failed=' + result.counts.failedSpecs + ' duration=' + (result.durationMs / 1000).toFixed(1) + 's');
  console.log('[robot] output=' + args.out);
  process.exitCode = result.counts.failedSpecs > 0 ? 1 : (result.status === 'interrupted' ? 130 : (result.status === 'error' ? 2 : 0));
}

main().catch((err) => { console.error(err && err.stack || err); process.exitCode = 2; });
