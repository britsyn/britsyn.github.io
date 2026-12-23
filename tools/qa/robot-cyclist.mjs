#!/usr/bin/env node
/**
 * 094 — Autonomous Robot Cyclist (BIKE MOSCOW 2.0 QA)
 *
 * Seeded route fuzzer: generates the 1,040 pre-existing deterministic route specs
 * from START_PLACES (13 places x 80 variants, offsets and heading jitter included)
 * and executes them through window.__bikeMoscow in a real headless Chrome page.
 *
 * v2 expansion (P1-08):
 *   --all                 execute the whole 1,040-scenario corpus, not the 52-spec batch
 *   --workers=N           N sharded browser workers in parallel, merged into one report
 *   --no-fast-landing     disable the QA-only rAF clock compression of the landing cinematic
 *   yields a mutually exclusive outcome taxonomy: completed / failed / expected_stop /
 *   unexpected_blocked / invalid_spawn / unexecuted (never counted as successes),
 *   per-failure reproducible reports under data/qa/robot_v2/reports/ and summary.md.
 *
 * Every chunk is checked for: finite coordinates, speed bounds, blocked position,
 * world bounds, and a sliding-window stuck condition (>3 s with <0.2 m displacement
 * while the controls intend to move). Route distance is accumulated per spec.
 * Failures are recorded with lat/lon, heading/camera direction, seed, route + controls,
 * screenshot, camera position (WebGL view matrix), tile key, stats, suspected subsystem
 * and a reproduction recipe.
 *
 * Usage:
 *   node tools/qa/robot-cyclist.mjs --all --workers=4 --out=data/qa/robot_v2/robot-cyclist-v2.json
 *   node tools/qa/robot-cyclist.mjs --budget-ms=270000 --max-batch=52
 *   node tools/qa/robot-cyclist.mjs --spec rc-0001 --out /tmp/replay.json
 *
 * SIGINT/SIGTERM: finishes the current atomic step, writes partial results, closes
 * the browser. The preview server is never stopped or restarted.
 */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../..');
const OUT_DEFAULT = path.join(ROOT, 'data/qa/robot_v2/robot-cyclist-v2.json');
const SHOT_DIR = path.join(ROOT, 'data/qa/robot_v2/screenshots');
const SHOT_DIR_REL = 'data/qa/robot_v2/screenshots';
const BASE_URL = 'http://127.0.0.1:4173/?quality=low';
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const CHROME_ARGS = ['--no-sandbox', '--enable-webgl', '--ignore-gpu-blocklist', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--disable-gpu-sandbox'];

const MASTER_SEED = 930093;
const VARIANTS_PER_PLACE = 80;
const DEFAULT_BUDGET_MS = 285000;
const DEFAULT_MAX_BATCH = 52;
const CLOCK_SCALE = 30;        // QA-only landing-cinematic time compression (see clockInit)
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
  '  --all                 execute the full 1,040-scenario pre-existing corpus (implies --max-batch=1040)',
  '  --workers=N           run N sharded browser workers in parallel and merge them into one report (default 1)',
  '  --shard=i/N           execute only slice i of N of the selected batch (used by --workers; 0-based)',
  '  --no-fast-landing     disable QA-only rAF clock compression of the landing cinematic',
  '  --budget-ms=270000   wall-time budget for the batch (default 270000)',
  '  --max-batch=52        maximum planned specs (default 52 = 13 anchors + 3 rounds)',
  '  --seed=930093         master PRNG seed for the generated corpus',
  '  --out=<path>          JSON output path (default data/qa/robot_v2/robot-cyclist-v2.json)',
  '  --spec=rc-0001        replay one generated spec only',
  '  --resume=<path>       continue a saved interrupted JSON: drops error/interrupted runs and replays the rest',
  '  --help',
].join('\n');

function parseArgs(argv) {
  const a = { budgetMs: DEFAULT_BUDGET_MS, maxBatch: DEFAULT_MAX_BATCH, seed: MASTER_SEED, out: OUT_DEFAULT, spec: null, resume: null, help: false, all: false, workers: 1, shard: null, fastLanding: true };
  for (const s of argv) {
    if (s === '--help' || s === '-h') a.help = true;
    else if (s === '--all') a.all = true;
    else if (s === '--no-fast-landing') a.fastLanding = false;
    else if (s.startsWith('--workers=')) a.workers = Number(s.slice('--workers='.length));
    else if (s.startsWith('--shard=')) {
      const m = /^(\d+)\/(\d+)$/.exec(s.slice('--shard='.length));
      if (!m) throw new Error('bad --shard, expected i/N');
      a.shard = { index: Number(m[1]), total: Number(m[2]) };
    }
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
  if (!Number.isInteger(a.workers) || a.workers < 1 || a.workers > 32) throw new Error('bad --workers (1..32)');
  if (a.shard && (!Number.isInteger(a.shard.total) || a.shard.total < 1 || a.shard.index < 0 || a.shard.index >= a.shard.total)) throw new Error('bad --shard');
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

// ---------- QA-only landing clock compression ----------
// The landing transition is a 2.3-2.75 s camera descent driven by requestAnimationFrame.
// In headless software WebGL a frame can take >1 s, so 1040 teleports spend ~1 h purely
// in the cinematic. We feed requestAnimationFrame an accelerated timestamp while the
// teleport/go call is pending and restore a continuous 1x clock the moment it resolves.
// Physics during a route is NOT driven by rAF: advance(seconds, controls) steps the
// simulation deterministically at 1/60 s, so route outcomes are unaffected.
function clockInit() {
  try {
    const orig = window.requestAnimationFrame.bind(window);
    let anchorReal = performance.now();
    let shift = 0;
    let scale = 1;
    const map = (t) => t + shift + (t - anchorReal) * (scale - 1);
    window.__qaClockScale = (s) => {
      const now = performance.now();
      const mapped = map(now);
      anchorReal = now; shift = mapped - now; scale = s;
      window.__qaClock = { scale: s, shift: Math.round(shift) };
    };
    window.__qaClock = { scale: 1, shift: 0 };
    window.requestAnimationFrame = (cb) => orig((t) => cb(map(t)));
  } catch (err) { window.__qaClockError = String(err); }
}

function cameraForwardFromView(m) {
  if (!Array.isArray(m) || m.length < 16 || !m.every(Number.isFinite)) return null;
  let x = -m[2], y = -m[6], z = -m[10];
  const len = Math.hypot(x, y, z);
  if (!Number.isFinite(len) || len < 1e-9) return null;
  return { x: roundTo(x / len, 3), y: roundTo(y / len, 3), z: roundTo(z / len, 3) };
}

function suspectedSubsystemFor(kind, info) {
  const k = String(kind || '');
  if (k === 'phase-not-ride') return 'spawn/teleport validation (beginAt did not reach ride)';
  if (k.startsWith('start-')) return 'spawn validation / collision at seeded start (safeTeleportTarget)';
  if (k === 'stuck-3s') return info && info.blockedAhead ? 'collision contact (obstacle ahead)' : 'road connectivity / collision (stalled in open space)';
  if (k === 'blocked-position') return 'collision world geometry (position inside blocked cell)';
  if (k.startsWith('speed-')) return 'bicycle physics (speed bounds)';
  if (k.startsWith('non-finite')) return 'bicycle physics / numeric state';
  if (k.includes('outside-world-bounds')) return 'world bounds / teleport';
  if (k.includes('blocked-check-error')) return 'QA bridge / collision query';
  return 'triage required (unclassified)';
}

// ---------- failure capture ----------
async function captureFailure(page, ctx, item, run, state, chunkIndex, kind, issues, detail) {
  const spec = item.spec;
  const slug = kind.replace(/[^a-z0-9]+/gi, '-').replace(/^-+|-+$/g, '').slice(0, 48) || 'failure';
  const rel = (ctx.shotDirRel || SHOT_DIR_REL) + '/fail-' + spec.id + '-c' + chunkIndex + '-' + slug + '.png';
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
  const cameraForward = gl ? cameraForwardFromView(gl.viewMatrix) : null;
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
    direction: { headingDeg: state.heading, yaw: state.yaw, cameraPos, cameraForward },
    controls, route: spec.route, start: spec.start, actualStart: run.actualStart,
    issues, detail: detail || null,
    tileKey: Number.isFinite(state.x) && Number.isFinite(state.z) ? tileKeyOf(state.x, state.z, ctx.tileSize) : null,
    cameraPos, cameraForward, cameraPosSource: cameraPos ? 'WebGL viewMatrix inverse' : null, cameraViewCount: gl ? gl.viewCount : null,
    blocked, blockedAhead,
    classification: kind === 'stuck-3s' ? (blockedAhead === true ? 'stuck-with-obstacle-ahead (likely collision contact)' : 'stuck-open-space') : 'invariant-failure',
    suspectedSubsystem: suspectedSubsystemFor(kind, { blockedAhead, classification: kind === 'stuck-3s' ? (blockedAhead === true ? 'stuck-with-obstacle-ahead' : 'stuck-open-space') : 'invariant-failure' }),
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
  run.failureKind = kind;
  run.failureClassification = failure.classification;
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
    if (ctx.fastLanding) {
      // Compress only the landing cinematic clock while go()/teleport() is pending; restore 1x in finally.
      if (item.via === 'go') await ev(page, async (a) => { if (window.__qaClockScale) window.__qaClockScale(a.scale); try { await window.__bikeMoscow.go(a.id); } finally { if (window.__qaClockScale) window.__qaClockScale(1); } }, { id: spec.placeId, scale: CLOCK_SCALE }, 120000, 'go-fast');
      else await ev(page, async (s) => { if (window.__qaClockScale) window.__qaClockScale(s.scale); try { await window.__bikeMoscow.teleport(s.lat, s.lon, s.heading); } finally { if (window.__qaClockScale) window.__qaClockScale(1); } }, { lat: spec.start.lat, lon: spec.start.lon, heading: spec.start.heading, scale: CLOCK_SCALE }, 120000, 'teleport-fast');
    } else {
      if (item.via === 'go') await ev(page, (id) => window.__bikeMoscow.go(id), spec.placeId, 120000, 'go');
      else await ev(page, (s) => window.__bikeMoscow.teleport(s.lat, s.lon, s.heading), spec.start, 120000, 'teleport');
    }
    let st = await ev(page, () => window.__bikeMoscow.getState(), undefined, 30000, 'getState');

    run.actualStart = { lat: st.lat, lon: st.lon, heading: st.heading, x: st.x, z: st.z, place: st.place, loadedTiles: st.loadedTiles };
    if (Number.isFinite(st.lat)) run.startDeltaM = roundTo(haversineM(st.lat, st.lon, spec.start.lat, spec.start.lon), 2);
    run.startRelocated = run.startDeltaM !== null && run.startDeltaM > 1.5;
    run.spawn = {
      requested: { lat: spec.start.lat, lon: spec.start.lon, heading: spec.start.heading },
      actual: { lat: st.lat, lon: st.lon, heading: st.heading },
      deltaM: run.startDeltaM, relocated: !!run.startRelocated, phase: st.phase,
      valid: st.phase === 'ride' && Number.isFinite(st.x) && Number.isFinite(st.z),
    };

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
    run.spawn.valid = true;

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

// ---------- v2 outcome classification ----------
const OUTCOME_KEYS = ['completed', 'failed', 'expected_stop', 'unexpected_blocked', 'invalid_spawn', 'unexecuted'];

const OUTCOME_DEFINITIONS = {
  completed: 'All route chunks ran within invariants (finite state, speed bounds, not blocked, inside world bounds, no stuck window). ONLY this is a success.',
  failed: 'A hard invariant failure other than unexpected-blocked: non-finite state, speed out of bounds, world-bounds violation, blocked-check query error.',
  expected_stop: 'A >=3 s stuck window while throttle intends to move, with isBlockedAt(lat, lon, 0.48) true at a point 1.2 m ahead (expected collision contact). NOT a success.',
  unexpected_blocked: 'Stuck in open space (no blocked point 1.2 m ahead) or the rider ended inside blocked geometry (blocked-position). Defect candidate.',
  invalid_spawn: 'Spawn could not be established as a valid ride state: phase not ride, blocked start, non-finite start, or teleport landed >360 m from the requested seed point.',
  unexecuted: 'Scenario has no terminal run: not attempted (wall-clock budget / worker failure), harness error, interrupted or still running. Never counted as success.',
};

const OUTCOME_FIELD = { completed: 'completed', failed: 'failed', expected_stop: 'expectedStops', unexpected_blocked: 'unexpectedBlocked', invalid_spawn: 'invalidSpawn', unexecuted: 'unexecuted' };

function classifyOutcomeForRun(run, failure) {
  if (!run) return { outcome: 'unexecuted', reason: 'not-attempted' };
  if (run.status === 'passed') return { outcome: 'completed' };
  if (run.status === 'blocked-stop') return { outcome: 'expected_stop' };
  if (run.status === 'infeasible') return { outcome: 'invalid_spawn', reason: run.infeasibleReason || 'infeasible-start' };
  if (run.status === 'error') return { outcome: 'unexecuted', reason: 'harness-error: ' + String(run.error || '').slice(0, 200) };
  if (run.status === 'interrupted') return { outcome: 'unexecuted', reason: 'interrupted' };
  if (run.status === 'running') return { outcome: 'unexecuted', reason: 'not-finished' };
  if (run.status === 'failed') {
    const kind = String(run.failureKind || (run.failureKinds && run.failureKinds[0]) || 'unknown');
    if (kind === 'phase-not-ride' || kind.startsWith('start-')) return { outcome: 'invalid_spawn', reason: kind };
    if (kind === 'stuck-3s' || kind === 'blocked-position') {
      const cl = String(run.failureClassification || (failure && failure.classification) || '');
      if (cl.indexOf('obstacle-ahead') >= 0) return { outcome: 'expected_stop', reason: 'late obstacle-ahead classification: ' + cl };
      return { outcome: 'unexpected_blocked', reason: kind };
    }
    return { outcome: 'failed', reason: kind };
  }
  return { outcome: 'unexecuted', reason: 'unknown-status:' + run.status };
}

function computeOutcomes(result) {
  const outcomes = {};
  const ids = { completed: [], failed: [], expected_stop: [], unexpected_blocked: [], invalid_spawn: [], unexecuted: [] };
  const bySpec = new Map((result.runs || []).map((r) => [r.specId, r]));
  const failureBySpec = new Map();
  for (const f of result.failures || []) if (!failureBySpec.has(f.specId)) failureBySpec.set(f.specId, f);
  const counts = { completed: 0, failed: 0, expectedStops: 0, unexpectedBlocked: 0, invalidSpawn: 0, unexecuted: 0 };
  for (const spec of result.generatedSpecs || []) {
    const run = bySpec.get(spec.id) || null;
    const cls = classifyOutcomeForRun(run, run ? failureBySpec.get(spec.id) : null);
    outcomes[spec.id] = cls.reason ? { outcome: cls.outcome, reason: cls.reason } : { outcome: cls.outcome };
    ids[cls.outcome].push(spec.id);
    counts[OUTCOME_FIELD[cls.outcome]] += 1;
  }
  const known = new Set((result.generatedSpecs || []).map((s) => s.id));
  const extraRuns = (result.runs || []).filter((r) => !known.has(r.specId)).map((r) => r.specId);
  const totalClassified = Object.values(counts).reduce((a, b) => a + b, 0);
  if (totalClassified !== (result.generatedSpecs || []).length) throw new Error('outcome taxonomy is not exhaustive: ' + totalClassified + ' vs ' + result.generatedSpecs.length);
  return { outcomes, ids, counts: { generatedScenarios: (result.generatedSpecs || []).length, ...counts, totalClassified, unexpectedFailures: counts.failed + counts.unexpectedBlocked }, extraRuns };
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
    definition: 'LEGACY status counts. executed = attempts that reached ride and ran at least one chunk (or were interrupted mid-route); passed = all chunks clean; blocked-stop = stuck window with a blocked point 1.2 m ahead (expected collision contact, an observation not a defect). See outcomeCounts for the authoritative v2 taxonomy.',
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

  // ---- authoritative v2 outcome taxonomy: mutually exclusive, exhaustive over generatedSpecs ----
  const oc = computeOutcomes(result);
  result.scenarioOutcomes = oc.outcomes;
  result.outcomeSpecIds = oc.ids;
  result.outcomeCounts = oc.counts;
  result.outcomeDefinitions = OUTCOME_DEFINITIONS;
  if (oc.extraRuns.length) result.extraRunSpecIds = oc.extraRuns;

  const outcomeByPlace = {};
  for (const p of result.startPlaces) outcomeByPlace[p.id] = { generated: 0, completed: 0, failed: 0, expectedStops: 0, unexpectedBlocked: 0, invalidSpawn: 0, unexecuted: 0 };
  for (const spec of result.generatedSpecs) {
    const o = result.scenarioOutcomes[spec.id];
    const b = outcomeByPlace[spec.placeId];
    if (!b) continue;
    b.generated += 1; b[OUTCOME_FIELD[o.outcome]] += 1;
  }
  result.outcomeByPlace = outcomeByPlace;

  const unexpected = oc.counts.failed + oc.counts.unexpectedBlocked;
  const gaps = oc.counts.unexecuted + oc.counts.invalidSpawn;
  result.verdict = unexpected > 0 ? 'fail' : (gaps > 0 ? 'incomplete' : 'pass');
  result.verdictDefinition = 'pass = no failed/unexpected_blocked and no invalid_spawn/unexecuted; fail = any failed or unexpected_blocked; incomplete = no unexpected failures but invalid_spawn or unexecuted > 0. expected_stop (blocked) and unexecuted are never counted as successes; only completed is a success.';
  return result.counts;
}

// ---------- v2 reproducible failure reports + summary ----------
function buildFailureReport(result, specId, run, failure, oc, spec) {
  const report = {
    schema: 'bike-moscow-qa-robot-v2-failure-report/1',
    task: 'P1-08 — Autonomous robot cyclist expansion',
    generatedAt: new Date().toISOString(),
    specId,
    outcome: oc.outcome,
    outcomeReason: oc.reason || null,

    seed: spec ? spec.seed : null,
    placeId: spec ? spec.placeId : null,
    anchor: spec ? spec.anchor : null,
    via: run ? run.via : null,
    round: run ? run.round : null,

    start: spec ? spec.start : (run ? run.requestedStart : null),
    actualStart: run ? (run.actualStart || null) : null,
    startDeltaM: run ? (run.startDeltaM === undefined ? null : run.startDeltaM) : null,
    startRelocated: run ? !!run.startRelocated : null,
    route: spec ? spec.route : null,
    simSecondsPlanned: spec ? spec.simSeconds : null,

    chunkIndex: failure && failure.chunkIndex !== undefined ? failure.chunkIndex : null,
    simTimeS: failure ? failure.simTimeS : (run ? run.simSeconds : null),
    controls: failure ? failure.controls : null,
    inputSequence: spec ? spec.route : null,

    coordinates: {
      lat: failure ? failure.lat : (run && run.actualStart ? run.actualStart.lat : null),
      lon: failure ? failure.lon : (run && run.actualStart ? run.actualStart.lon : null),
      x: failure ? failure.x : (run && run.actualStart ? run.actualStart.x : null),
      z: failure ? failure.z : (run && run.actualStart ? run.actualStart.z : null),
      heading: failure ? failure.heading : (run && run.actualStart ? run.actualStart.heading : null),
      yaw: failure && failure.state ? failure.state.yaw : null,
    },
    direction: failure ? (failure.direction || { headingDeg: failure.heading, cameraPos: failure.cameraPos, cameraForward: failure.cameraForward }) : null,
    tileKey: failure ? failure.tileKey : (run ? run.finalTileKey || null : null),
    cameraPos: failure ? failure.cameraPos : null,
    cameraForward: failure ? failure.cameraForward : null,
    blocked: failure ? failure.blocked : null,
    blockedAhead: failure ? failure.blockedAhead : null,
    issues: failure ? failure.issues : (oc.reason ? [oc.reason] : []),
    classification: failure ? failure.classification : oc.outcome,
    suspectedSubsystem: failure ? failure.suspectedSubsystem : suspectedSubsystemFor(oc.reason || oc.outcome, null),
    stats: failure ? failure.stats : null,
    perf: failure ? failure.stats : null,
    state: failure ? failure.state : null,
    timing: failure ? failure.timing : null,
    screenshot: failure ? failure.screenshot : null,
    screenshotError: failure ? failure.screenshotError : null,
    reproduction: failure ? failure.reproduction : {
      cli: 'node tools/qa/robot-cyclist.mjs --spec ' + specId + ' --out=data/qa/robot_v2/repro-' + specId + '.json',
      seed: spec ? spec.seed : null, via: run ? run.via : null,
      steps: ['teleport/go to the seeded start', 'replay route chunks in order via window.__bikeMoscow.advance(seconds, controls)'],
      note: 'invalid spawn: replay the start; observe whether phase becomes ride and where the spawn lands.',
    },
    build: result.environment ? result.environment.build : null,
  };
  return report;
}

function writeV2Reports(result, outPath) {
  const dir = path.dirname(outPath);
  const reportsDir = path.join(dir, 'reports');
  fs.mkdirSync(reportsDir, { recursive: true });
  const runBy = new Map((result.runs || []).map((r) => [r.specId, r]));
  const failBy = new Map();
  for (const f of result.failures || []) if (!failBy.has(f.specId)) failBy.set(f.specId, f);
  const specBy = new Map((result.generatedSpecs || []).map((s) => [s.id, s]));
  const items = [];
  for (const [specId, oc] of Object.entries(result.scenarioOutcomes || {})) {
    if (oc.outcome === 'completed' || oc.outcome === 'expected_stop' || oc.outcome === 'unexecuted') continue;
    const run = runBy.get(specId) || null;
    const failure = failBy.get(specId) || null;
    const spec = specBy.get(specId) || null;
    const report = buildFailureReport(result, specId, run, failure, oc, spec);
    const rp = path.join(reportsDir, specId + '.json');
    fs.writeFileSync(rp, JSON.stringify(report, null, 1));
    items.push({
      specId, outcome: oc.outcome, outcomeReason: oc.reason || null,
      kind: failure ? failure.kind : (oc.reason || null),
      placeId: spec ? spec.placeId : null, seed: spec ? spec.seed : null,
      lat: report.coordinates.lat, lon: report.coordinates.lon, heading: report.coordinates.heading,
      tileKey: report.tileKey,
      screenshot: report.screenshot,
      report: path.relative(ROOT, rp),
      suspectedSubsystem: report.suspectedSubsystem,
      reproduction: report.reproduction ? report.reproduction.cli : null,
    });
  }
  fs.writeFileSync(path.join(reportsDir, 'index.json'), JSON.stringify({ generatedAt: new Date().toISOString(), count: items.length, items }, null, 1));

  // ---- summary.json ----
  const oc = result.outcomeCounts;
  const runs = result.runs || [];
  const relocated = runs.filter((r) => r.startRelocated);
  const relocDeltas = relocated.map((r) => r.startDeltaM).filter(Number.isFinite).sort((a, b) => a - b);
  const elapsed = runs.map((r) => r.elapsedMs).filter(Number.isFinite);
  const summary = {
    schema: 'bike-moscow-qa-robot-cyclist-v2-summary/1',
    task: 'P1-08 — Autonomous robot cyclist expansion',
    generatedAt: new Date().toISOString(),
    resultFile: path.relative(ROOT, outPath),
    build: result.environment ? result.environment.build : null,
    seed: result.generator ? result.generator.masterSeed : null,
    generatedScenarios: oc.generatedScenarios,
    outcomeCounts: oc,
    perPlace: result.outcomeByPlace,
    unexpectedFailureSpecIds: (result.outcomeSpecIds.failed || []).concat(result.outcomeSpecIds.unexpected_blocked || []),
    invalidSpawnSpecIds: result.outcomeSpecIds.invalid_spawn || [],
    unexecutedSpecIds: result.outcomeSpecIds.unexecuted || [],
    expectedStopSpecIds: result.outcomeSpecIds.expected_stop || [],
    spawnRelocations: {
      count: relocated.length,
      thresholdM: 1.5,
      maxDeltaM: relocDeltas.length ? relocDeltas[relocDeltas.length - 1] : 0,
      medianDeltaM: relocDeltas.length ? relocDeltas[Math.floor(relocDeltas.length / 2)] : 0,
      note: 'Seeded start point landed in blocked geometry (or on a wall) and the app safeTeleportTarget moved the spawn 1.5-360 m to a free point. Recorded per run as startRelocated/startDeltaM; these runs are NOT invalid_spawn unless the spawn then failed validation (>360 m, blocked, non-finite, phase not ride).',
    },
    timing: {
      durationMs: result.durationMs,
      avgRunElapsedMs: elapsed.length ? roundTo(elapsed.reduce((a, b) => a + b, 0) / elapsed.length, 1) : null,
      totalRunElapsedMs: elapsed.reduce((a, b) => a + b, 0),
      avgMsPerExecuted: runs.length ? roundTo(elapsed.reduce((a, b) => a + b, 0) / runs.length, 1) : null,
    },
    workers: result.environment ? (result.environment.workers || null) : null,
    fastLanding: result.environment ? result.environment.fastLanding : null,
    verdict: result.verdict,
    status: result.status,
    definitions: OUTCOME_DEFINITIONS,
  };
  fs.writeFileSync(path.join(dir, 'summary.json'), JSON.stringify(summary, null, 1));

  // ---- summary.md ----
  const L = [];
  L.push('# P1-08 — Autonomous robot cyclist expansion: v2 execution report');
  L.push('');
  L.push('- Generated: ' + summary.generatedAt);
  L.push('- Task: P1-08 (owned files: tools/qa/robot-cyclist.mjs, data/qa/robot_v2/, tests/robot-v2.test.ts)');
  L.push('- Result: ' + summary.resultFile + ' (schema ' + result.schema + ')');
  L.push('- Build: ' + (summary.build && summary.build.script ? summary.build.script.join(', ') : 'unknown') + ' sha256 ' + (summary.build && summary.build.scriptSha256 ? summary.build.scriptSha256 : 'unknown'));
  L.push('- Corpus: ' + oc.generatedScenarios + ' pre-existing generated scenarios (13 START_PLACES x 80 variants, master seed ' + summary.seed + '), identical to data/qa/robot-cyclist.json generatedSpecs');
  L.push('- Execution: ' + result.runs.length + ' attempts, ' + (result.environment && result.environment.workers ? result.environment.workers.length + ' parallel browser workers' : '1 browser worker') + ', headless Chrome + SwiftShader WebGL, quality=low, deterministic advance(seconds, controls) fixed 1/60 s steps');
  L.push('');
  L.push('## Outcome taxonomy (mutually exclusive, exhaustive)');
  L.push('');
  L.push('| Outcome | Count | Meaning |');
  L.push('|---|---:|---|');
  for (const key of OUTCOME_KEYS) L.push('| ' + key + ' | ' + oc[OUTCOME_FIELD[key]] + ' | ' + OUTCOME_DEFINITIONS[key].replace(/\|/g, '/') + ' |');
  L.push('| **total classified** | **' + oc.totalClassified + '** | must equal generated ' + oc.generatedScenarios + ' |');
  L.push('');
  L.push('- Unexpected failures (failed + unexpected_blocked): **' + oc.unexpectedFailures + '**');
  L.push('- Unexecuted: **' + oc.unexecuted + '**; invalid spawns: **' + oc.invalidSpawn + '**');
  L.push('- Verdict: **' + result.verdict + '** — ' + result.verdictDefinition);
  L.push('- Blocked (expected_stop) and unexecuted are NOT counted as successes; only completed is a success.');
  L.push('');
  L.push('## Per-place outcome matrix');
  L.push('');
  L.push('| START_PLACE | generated | completed | failed | expected stops | unexpected blocked | invalid spawn | unexecuted |');
  L.push('|---|---:|---:|---:|---:|---:|---:|---:|');
  for (const p of result.startPlaces) {
    const b = result.outcomeByPlace[p.id];
    L.push('| ' + p.id + ' | ' + b.generated + ' | ' + b.completed + ' | ' + b.failed + ' | ' + b.expectedStops + ' | ' + b.unexpectedBlocked + ' | ' + b.invalidSpawn + ' | ' + b.unexecuted + ' |');
  }
  L.push('');
  L.push('## Findings');
  L.push('');
  if (oc.unexpectedFailures === 0) L.push('- No unexpected failures: 0 failed, 0 unexpected_blocked.');
  else {
    L.push('- ' + oc.unexpectedFailures + ' unexpected failure(s); one reproducible report per scenario in reports/*.json (index: reports/index.json):');
    for (const it of items) if (it.outcome === 'failed' || it.outcome === 'unexpected_blocked') L.push('  - ' + it.specId + ' [' + it.outcome + '] ' + (it.kind || '') + ' — ' + it.suspectedSubsystem + ' — report: ' + it.report + ' — screenshot: ' + (it.screenshot || 'none'));
  }
  if (oc.invalidSpawn > 0) L.push('- ' + oc.invalidSpawn + ' invalid spawn(s): ' + (summary.invalidSpawnSpecIds.join(', ') || '') .slice(0, 800));
  if (oc.unexecuted > 0) L.push('- ' + oc.unexecuted + ' unexecuted scenarios (never counted as success): ' + (summary.unexecutedSpecIds.join(', ') || '').slice(0, 800));
  L.push('- Spawn relocations by safeTeleportTarget (seeded point blocked, app moved it to a free point before riding): ' + summary.spawnRelocations.count + ' of ' + runs.length + ' attempts; max ' + summary.spawnRelocations.maxDeltaM + ' m, median ' + summary.spawnRelocations.medianDeltaM + ' m. NOT counted as invalid_spawn; recorded per run.');
  L.push('');
  L.push('## Invariants checked per chunk');
  L.push('- finite: x, z, lat, lon, yaw, heading, speed, speedKmh');
  L.push('- speed in [' + SPEED_MIN + ', ' + SPEED_MAX + '] m/s; speedKmh == |speed|*3.6');
  L.push('- isBlockedAt(lat, lon, 0.48) must be false (RIDER.radius)');
  L.push('- x,z inside manifest.extent; sliding stuck window >= ' + STUCK_WINDOW_S + ' s with < ' + STUCK_MIN_M + ' m displacement while throttle intends to move');
  L.push('- a stuck window with a blocked point 1.2 m ahead is classified expected_stop (collision contact); without it → unexpected_blocked');
  L.push('');
  L.push('## Method notes / limitations');
  L.push('- Scenarios are the untouched pre-existing corpus: generateSpecs output is byte-identical to data/qa/robot-cyclist.json generatedSpecs (asserted by tests/robot-v2.test.ts).');
  L.push('- Deterministic simulation: window.__bikeMoscow.advance(seconds, controls) steps physics at fixed 1/60 s; no keyboard/pointer events are used (the robot drives the QA bridge, same as the baseline harness).');
  L.push('- QA-only landing compression: requestAnimationFrame timestamps are accelerated ' + ((result.environment && result.environment.fastLanding) ? (CLOCK_SCALE + 'x') : '1x (disabled)') + ' only while the go()/teleport() landing cinematic is pending, then a continuous 1x clock is restored. Route physics does not read rAF time. --no-fast-landing disables it.');
  if (result.environment && result.environment.workers) L.push('- Parallel workers: ' + result.environment.workers.length + ' isolated Chromium browser instances, sharded round-robin over the 1,040-scenario batch, merged deterministically.');
  L.push('- Not verified by this harness: qualitative geometry/visual defects (screenshots are captured only on unexpected failures); per-spec results depend on the build sha above. Re-run the same command on a new build and diff summary.json.');
  L.push('');
  L.push('## Evidence files');
  L.push('- robot-cyclist-v2.json — full merged result (1,040 generatedSpecs, runs, failures, observations, outcomeSpecIds, scenarioOutcomes)');
  L.push('- summary.json / summary.md — this summary');
  L.push('- reports/index.json + reports/<specId>.json — reproducible report per failed / unexpected_blocked / invalid_spawn scenario');
  L.push('- screenshots/fail-<specId>-c<n>-<kind>.png — failure screenshot captured at the failing state (when capture succeeded)');
  L.push('- shards/shard-i-of-N.json — per-worker outputs (parallel execution)');
  L.push('');
  fs.writeFileSync(path.join(dir, 'summary.md'), L.join('\n'));
  return { summary, items };
}

// ---------- parallel workers: shards + deterministic merge ----------
async function runWorkers(args, allSpecs, places) {
  const N = args.workers;
  const shardDir = path.join(path.dirname(args.out), 'shards');
  fs.mkdirSync(shardDir, { recursive: true });
  const self = fileURLToPath(import.meta.url);
  const jobs = [];
  for (let i = 0; i < N; i++) {
    const out = path.join(shardDir, 'shard-' + (i + 1) + '-of-' + N + '.json');
    const argv = [self, '--shard=' + i + '/' + N, '--out=' + out, '--seed=' + args.seed, '--budget-ms=' + args.budgetMs];
    if (args.all) argv.push('--all'); else argv.push('--max-batch=' + args.maxBatch);
    if (!args.fastLanding) argv.push('--no-fast-landing');
    jobs.push({ i, out, argv });
  }
  console.log('[robot] launching ' + N + ' parallel shard workers (all=' + !!args.all + ', budget=' + args.budgetMs + 'ms, fastLanding=' + args.fastLanding + ')');
  const t0 = Date.now();
  const exits = await Promise.all(jobs.map((j) => new Promise((resolve) => {
    const child = spawn(process.execPath, j.argv, { cwd: ROOT, stdio: 'inherit' });
    child.on('error', (err) => resolve({ code: null, signal: null, error: String(err) }));
    child.on('exit', (code, signal) => resolve({ code, signal }));
  })));
  const shards = jobs.map((j, k) => {
    let parsed = null; let readError = null;
    try { parsed = JSON.parse(fs.readFileSync(j.out, 'utf8')); } catch (err) { readError = String(err && err.message || err); }
    return { ...j, exit: exits[k], parsed, readError };
  });
  const merged = mergeShardResults(shards.map((s) => s.parsed), args, allSpecs, places);
  merged.workers = shards.map((s) => ({
    shard: s.i + '/' + N, out: path.relative(ROOT, s.out), exitCode: s.exit.code, signal: s.exit.signal || null,
    status: s.parsed ? s.parsed.status : 'missing', stopReason: s.parsed ? s.parsed.stopReason : null,
    counts: s.parsed ? s.parsed.counts : null, durationMs: s.parsed ? s.parsed.durationMs : null,
    buildSha256: s.parsed && s.parsed.environment && s.parsed.environment.build ? s.parsed.environment.build.scriptSha256 : null,
    readError: s.readError || null,
  }));
  merged.durationMs = Date.now() - Date.parse(merged.startedAt);
  merged.sessionDurationMs = Date.now() - t0;
  fs.writeFileSync(args.out, JSON.stringify(merged, null, 1));
  writeV2Reports(merged, args.out);
  return merged;
}

function mergeShardResults(shardResults, args, allSpecs, places) {
  const shards = (shardResults || []).filter(Boolean);
  const runs = [];
  const seen = new Set();
  const duplicates = [];
  for (const s of shards) for (const r of s.runs || []) {
    if (seen.has(r.specId)) { duplicates.push(r.specId); continue; }
    seen.add(r.specId); runs.push(r);
  }
  const idx = new Map(allSpecs.map((s, i) => [s.id, i]));
  runs.sort((a, b) => (idx.get(a.specId) ?? 1e9) - (idx.get(b.specId) ?? 1e9));
  const shardsWithData = shards;
  const failedShards = shardsWithData.filter((s) => s.status === 'error' || s.status === 'budget-exhausted' || s.status === 'interrupted');
  const startedAt = shardsWithData.map((s) => s.startedAt).filter(Boolean).sort()[0] || new Date().toISOString();
  const first = shardsWithData[0] || {};
  const planned = shardsWithData.flatMap((s) => s.plannedSpecIds || []);
  const result = {
    schema: 'bike-moscow-qa-robot-cyclist/2',
    task: 'P1-08 — Autonomous robot cyclist expansion',
    agent: '094 — Autonomous Robot Cyclist',
    startedAt,
    finishedAt: new Date().toISOString(),
    durationMs: null,
    baseUrl: BASE_URL,
    environment: {
      node: process.version, platform: process.platform + '-' + process.arch, headless: true, chrome: CHROME, viewport: '800x500', quality: 'low',
      build: (first.environment && first.environment.build) || null,
      fastLanding: args.fastLanding, clockScale: args.fastLanding ? CLOCK_SCALE : 1,
      workers: shardsWithData.map((s) => ({ shard: s.selection && s.selection.shard, bootMs: s.environment && s.environment.bootMs, buildSha256: s.environment && s.environment.build && s.environment.build.scriptSha256 })),
      bootMsMax: Math.max(0, ...shardsWithData.map((s) => (s.environment && s.environment.bootMs) || 0)),
    },
    generator: first.generator || null,
    selection: {
      strategy: 'full corpus: deterministic stratified batch (13 anchors via go, 79 rounds x 13 via teleport) split round-robin over ' + shardsWithData.length + ' parallel browser workers; every generated spec exactly once',
      maxBatch: args.all ? allSpecs.length : args.maxBatch,
      plannedCount: planned.length,
      viaGo: shardsWithData.reduce((a, s) => a + ((s.selection && s.selection.viaGo) || 0), 0),
      viaTeleport: shardsWithData.reduce((a, s) => a + ((s.selection && s.selection.viaTeleport) || 0), 0),
      budgetMs: args.budgetMs, workers: shardsWithData.length, fastLanding: args.fastLanding,
      shards: shardsWithData.map((s) => ({ index: s.selection && s.selection.shard && s.selection.shard.index, total: s.selection && s.selection.shard && s.selection.shard.total, plannedCount: s.selection && s.selection.plannedCount, status: s.status || null, stopReason: s.stopReason || null })),
      startedAt,
    },
    checks: first.checks || null,
    startPlaces: places,
    generatedSpecs: allSpecs,
    plannedSpecIds: planned,
    runs,
    failures: shardsWithData.flatMap((s) => s.failures || []),
    observations: shardsWithData.flatMap((s) => s.observations || []),
    infeasible: shardsWithData.flatMap((s) => s.infeasible || []),
    pageErrors: shardsWithData.flatMap((s) => s.pageErrors || []).slice(0, 300),
    status: 'running',
    stopReason: null,
    interruptSignal: null,
    duplicateSpecIds: duplicates,
    shardSummary: shardsWithData.map((s) => ({ status: s.status, stopReason: s.stopReason || null, durationMs: s.durationMs || null, counts: s.counts || null, fatalError: s.fatalError || null })),
  };
  if (shardsWithData.some((s) => s.fatalError)) result.fatalErrors = shardsWithData.map((s) => s.fatalError).filter(Boolean);
  summarize(result);
  const oc = result.outcomeCounts;
  const complete = oc.unexecuted === 0 && oc.totalClassified === allSpecs.length && duplicates.length === 0;
  result.status = complete ? 'completed' : 'partial';
  result.stopReason = complete ? null : 'incomplete';
  if (failedShards.length) result.partialShardStatuses = failedShards.map((s) => ({ status: s.status, stopReason: s.stopReason || null }));
  return result;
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
  if (args.all) args.maxBatch = allSpecs.length;

  if (args.workers > 1 && !args.spec) {
    if (args.resume) throw new Error('--resume is supported with --workers=1 only');
    const merged = await runWorkers(args, allSpecs, places);
    const oc = merged.outcomeCounts;
    console.log('[robot] ALL DONE status=' + merged.status + ' verdict=' + merged.verdict + ' generated=' + oc.generatedScenarios + ' completed=' + oc.completed + ' failed=' + oc.failed + ' expectedStops=' + oc.expectedStops + ' unexpectedBlocked=' + oc.unexpectedBlocked + ' invalidSpawn=' + oc.invalidSpawn + ' unexecuted=' + oc.unexecuted + ' duration=' + (merged.durationMs / 1000).toFixed(1) + 's');
    console.log('[robot] output=' + args.out);
    process.exitCode = oc.unexpectedFailures > 0 ? 1 : (merged.status === 'completed' ? 0 : 3);
    return;
  }

  let batch = buildBatch(allSpecs, places, args.maxBatch, args.seed);
  if (args.shard) batch = batch.filter((_, idx) => idx % args.shard.total === args.shard.index);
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
    schema: 'bike-moscow-qa-robot-cyclist/2',
    task: 'P1-08 — Autonomous robot cyclist expansion',
    agent: '094 — Autonomous Robot Cyclist',
    startedAt, finishedAt: null, durationMs: null,
    baseUrl: BASE_URL,
    environment: { node: process.version, platform: process.platform + '-' + process.arch, headless: true, chrome: CHROME, viewport: '800x500', quality: 'low', fastLanding: args.fastLanding, clockScale: args.fastLanding ? CLOCK_SCALE : 1 },
    generator: {
      algorithm: 'mulberry32 seeded per spec (mix32 from master seed + index)',
      masterSeed: args.seed, startPlaces: places.length, variantsPerPlace: VARIANTS_PER_PLACE,
      generated: allSpecs.length, offsetRangeM: [25, 150], chunkRange: [3, 5], chunkSecondsRange: [1.2, 4.0],
    },
    selection: {
      strategy: 'stratified round-robin across all START_PLACES: round 0 = the 13 anchors (via go), later rounds via teleport; deterministic per-place shuffle; stopped by wall-clock budget' + (args.all ? '; --all = the full 1040-scenario corpus' : '') + (args.shard ? '; shard ' + args.shard.index + '/' + args.shard.total + ' (round-robin slice)' : ''),
      randomizedWith: 'mulberry32(mix32(masterSeed ^ 0x7a11, placeIndex+1))',
      maxBatch: args.maxBatch, plannedCount: batch.length, viaGo: batch.filter((b) => b.via === 'go').length, viaTeleport: batch.filter((b) => b.via === 'teleport').length,
      budgetMs: args.budgetMs, startedAt, fastLanding: args.fastLanding,
      shard: args.shard ? { index: args.shard.index, total: args.shard.total } : null,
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

  const ctx = { result, places, bounds, tileSize, shotDir: SHOT_DIR, shotDirRel: SHOT_DIR_REL, fastLanding: args.fastLanding };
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
    await page.addInitScript(clockInit);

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
    console.log('[robot] boot ok in ' + result.environment.bootMs + 'ms; generated=' + allSpecs.length + ' planned=' + batch.length + (args.shard ? ' shard=' + args.shard.index + '/' + args.shard.total : '') + (result.resume ? ' resuming, remaining=' + batch.length + ' prior executed=' + (result.counts ? result.counts.executedSpecs : '?') : ''));

    for (let bi = 0; bi < batch.length; bi++) {
      if (interruptSignal) { stopReason = 'interrupted'; break; }
      const elapsed = Date.now() - tProcess;
      if (elapsed + 14000 > args.budgetMs) { stopReason = 'budget'; break; }
      const item = batch[bi];
      const run = await executeSpec(page, item, ctx);
      if ((bi + 1) % 25 === 0 || bi === batch.length - 1) save();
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
  try { writeV2Reports(result, args.out); } catch (err) { console.error('[robot] report write failed: ' + String(err && err.stack || err)); }

  const ocFinal = result.outcomeCounts;
  console.log('[robot] DONE status=' + result.status + ' verdict=' + result.verdict + ' generated=' + result.counts.generatedSpecs + ' planned=' + result.counts.plannedBatch + ' executed=' + result.counts.executedSpecs + ' completed=' + ocFinal.completed + ' failed=' + ocFinal.failed + ' expectedStops=' + ocFinal.expectedStops + ' unexpectedBlocked=' + ocFinal.unexpectedBlocked + ' invalidSpawn=' + ocFinal.invalidSpawn + ' unexecuted=' + ocFinal.unexecuted + ' duration=' + (result.durationMs / 1000).toFixed(1) + 's');
  console.log('[robot] output=' + args.out);
  process.exitCode = ocFinal.unexpectedFailures > 0 ? 1 : (result.status === 'interrupted' ? 130 : (result.status === 'error' ? 2 : 0));
}

const IS_MAIN = (() => { try { return !!process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url); } catch (err) { return false; } })();
if (IS_MAIN) main().catch((err) => { console.error(err && err.stack || err); process.exitCode = 2; });

export {
  generateSpecs, loadStartPlaces, buildBatch, classifyOutcomeForRun, computeOutcomes, summarize,
  mergeShardResults, OUTCOME_KEYS, OUTCOME_DEFINITIONS, OUTCOME_FIELD,
};
