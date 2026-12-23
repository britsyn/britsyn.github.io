#!/usr/bin/env node
// BIKE MOSCOW 2.0 — INFRA-LAYER: build the lazy per-tile street-infrastructure layer (v2).
//
// Input : data/enrichment/mos_open_layer_preview.json  (D09, CC BY 4.0, 14,890 world-metre records)
// Output: public/world-v2-infra/manifest.json + public/world-v2-infra/tiles/{tx}_{tz}.json
//         public/world-v2-infra/ATTRIBUTION.txt
//
// Deterministic: same inputs + same --generated-at => byte-identical output. contentHash covers
// dataVersion + counts + per-tile sha256/bytes/counts and is independent of generatedAt.
//
// Usage: node public/world-v2-infra/build.mjs --generated-at 2026-12-22T15:35:00Z

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..', '..');
const PREVIEW_PATH = path.join(ROOT, 'data/enrichment/mos_open_layer_preview.json');
const WORLD_MANIFEST_PATH = path.join(ROOT, 'public/world/manifest.json');
const TILES_DIR = path.join(HERE, 'tiles');
const TS = 1024;
const R = 6371008.8;
const RAD = Math.PI / 180;
const DATA_VERSION = '2026-12-22.1';
const MANIFEST_SCHEMA = 'bm-infrastructure.manifest/2.0';
const TILE_SCHEMA = 'bm-infrastructure.tile/2.0';

function argValue(name, fallback) {
  const i = process.argv.indexOf(name);
  if (i >= 0 && process.argv[i + 1] !== undefined) return process.argv[i + 1];
  const eq = process.argv.find((a) => a.startsWith(name + '='));
  if (eq) return eq.slice(name.length + 1);
  return fallback;
}
const generatedAt = argValue('--generated-at', new Date().toISOString());
if (Number.isNaN(Date.parse(generatedAt))) throw new Error('--generated-at is not a valid ISO timestamp: ' + generatedAt);

const sha256 = (buf) => crypto.createHash('sha256').update(buf).digest('hex');
const round = (v, d) => { const k = 10 ** d; return Math.round(v * k) / k; };
const byId = (a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);

const errors = [];
function check(ok, message) { if (!ok) errors.push(message); return !!ok; }

const previewBuf = fs.readFileSync(PREVIEW_PATH);
const preview = JSON.parse(previewBuf.toString('utf8'));
const worldBuf = fs.readFileSync(WORLD_MANIFEST_PATH);
const world = JSON.parse(worldBuf.toString('utf8'));
const previewSha = sha256(previewBuf);
const worldSha = sha256(worldBuf);

const worldTiles = new Map();
for (const t of world.tiles) worldTiles.set(t.tx + '_' + t.tz, { tx: t.tx, tz: t.tz });
check(worldTiles.size === 1404, 'world manifest must contain 1,404 tiles, got ' + worldTiles.size);
check(world.tileSize === TS, 'world manifest tileSize must be 1024');
check(preview.world && preview.world.tiles === 1404, 'preview.world.tiles must be 1404');

const origin = preview.coordinateSystem.origin;
const mPerDegLat = R * RAD;
const mPerDegLon = R * RAD * Math.cos(origin.lat * RAD);
const ext = preview.world.extent;

const lights = preview.layers.traffic_lights.records;
const stops = preview.layers.bus_stops.records;
const cycles = preview.layers.cycle_paths.records;
const expected = {
  trafficLights: preview.layers.traffic_lights.counts.recordsExported,
  busStops: preview.layers.bus_stops.counts.recordsExported,
  cyclePaths: preview.layers.cycle_paths.counts.recordsExported,
};
check(lights.length === expected.trafficLights, 'traffic light record count != recordsExported');
check(stops.length === expected.busStops, 'bus stop record count != recordsExported');
check(cycles.length === expected.cyclePaths, 'cycle path record count != recordsExported');
check(expected.trafficLights + expected.busStops + expected.cyclePaths === 14890, 'preview total must be 14,890');

// ---------------------------------------------------------------------------
// 1. Validate the source point layers and bucket them by their one tile.
// ---------------------------------------------------------------------------
const tileBuckets = new Map();
function bucket(tx, tz) {
  const key = tx + '_' + tz;
  let b = tileBuckets.get(key);
  if (!b) { b = { tx, tz, trafficLights: [], busStops: [], cyclePaths: [] }; tileBuckets.set(key, b); }
  return b;
}
const pointStats = {};
const allPointCoordSeen = new Set();
let maxProjErr = 0; let maxProjErrId = ''; let maxProjErrLayer = '';
let invalidPointCoords = 0; let tileAssignmentMismatch = 0; let pointOutOfExtent = 0;
let exactCoordDupGroups = 0;

for (const [layerKey, records, bucketKey] of [
  ['trafficLights', lights, 'trafficLights'],
  ['busStops', stops, 'busStops'],
]) {
  const seen = new Set();
  const coordSeen = new Set();
  let invalid = 0; let outExtent = 0; let mismatch = 0;
  for (const r of records) {
    if (typeof r.id !== 'string' || !r.id) { invalid++; continue; }
    if (seen.has(r.id)) { errors.push(layerKey + ': duplicate id ' + r.id); continue; }
    seen.add(r.id);
    const finite = [r.x, r.z, r.lon, r.lat].every(Number.isFinite);
    if (!finite) { invalid++; continue; }
    const ftx = Math.floor(r.x / TS), ftz = Math.floor(r.z / TS);
    if (ftx !== r.tx || ftz !== r.tz) { mismatch++; continue; }
    if (!worldTiles.has(ftx + '_' + ftz)) { mismatch++; continue; }
    if (r.x < ext.minX || r.x >= ext.maxX || r.z < ext.minZ || r.z >= ext.maxZ) outExtent++;
    const ck = r.x + '|' + r.z;
    if (coordSeen.has(ck) || allPointCoordSeen.has(ck)) exactCoordDupGroups++;
    coordSeen.add(ck); allPointCoordSeen.add(ck);
    const ex = (r.lon - origin.lon) * mPerDegLon;
    const ez = -(r.lat - origin.lat) * mPerDegLat;
    const err = Math.hypot(ex - r.x, ez - r.z);
    if (err > maxProjErr) { maxProjErr = err; maxProjErrId = r.id; maxProjErrLayer = layerKey; }
    bucket(r.tx, r.tz)[bucketKey].push(r);
  }
  pointStats[layerKey] = { uniqueIds: seen.size, invalid, outExtent, mismatch, exactCoordDupGroups };
  invalidPointCoords += invalid;
  tileAssignmentMismatch += mismatch;
  pointOutOfExtent += outExtent;
  check(seen.size === records.length, layerKey + ': id uniqueness failed in source');
  check(invalid === 0, layerKey + ': invalid point coordinates');
  check(mismatch === 0, layerKey + ': tile assignment mismatch');
  check(outExtent === 0, layerKey + ': point outside world extent');
}

// ---------------------------------------------------------------------------
// 2. Clip cycle-path polylines to every world tile they enter (Liang-Barsky).
//    A vertex-based tiles[] list from D09 misses crossings; clipping is geometric.
// ---------------------------------------------------------------------------
function clipSegment(x0, z0, x1, z1, tx, tz) {
  const xmin = tx * TS, xmax = xmin + TS, zmin = tz * TS, zmax = zmin + TS;
  let t0 = 0, t1 = 1;
  const dx = x1 - x0, dz = z1 - z0;
  const p = [-dx, dx, -dz, dz];
  const q = [x0 - xmin, xmax - x0, z0 - zmin, zmax - z0];
  for (let i = 0; i < 4; i++) {
    if (Math.abs(p[i]) < 1e-15) {
      if (q[i] < 0) return null;
    } else {
      const t = q[i] / p[i];
      if (p[i] < 0) t0 = Math.max(t0, t); else t1 = Math.min(t1, t);
      if (t0 > t1) return null;
    }
  }
  const ax = round(Math.min(xmax, Math.max(xmin, x0 + t0 * dx)), 3);
  const az = round(Math.min(zmax, Math.max(zmin, z0 + t0 * dz)), 3);
  const bx = round(Math.min(xmax, Math.max(xmin, x0 + t1 * dx)), 3);
  const bz = round(Math.min(zmax, Math.max(zmin, z0 + t1 * dz)), 3);
  const len = Math.hypot(bx - ax, bz - az);
  if (!(len > 1e-9)) return null;
  return { ax, az, bx, bz, len };
}

function mergePieces(pieces) {
  const lines = [];
  let cur = null; let curPart = -1; let endX = 0; let endZ = 0;
  for (const pc of pieces) {
    if (cur && pc.part === curPart && Math.abs(endX - pc.ax) < 1e-9 && Math.abs(endZ - pc.az) < 1e-9) {
      cur.push([pc.bx, pc.bz]); endX = pc.bx; endZ = pc.bz;
    } else {
      cur = [[pc.ax, pc.az], [pc.bx, pc.bz]]; curPart = pc.part; endX = pc.bx; endZ = pc.bz; lines.push(cur);
    }
  }
  return lines;
}

const cycleIds = new Set();
let cycleInvalid = 0; let cycleVertexMismatch = 0; let cycleTileBoundsViolations = 0;
let cycleLength = 0; let sourceInCoverageLength = 0; let maxTilesPerPath = 0;
let cycleTileEntries = 0;
const cycleTiles = new Set();

for (const rec of cycles) {
  if (typeof rec.id !== 'string' || !rec.id) { cycleInvalid++; continue; }
  if (cycleIds.has(rec.id)) { errors.push('cyclePaths: duplicate id ' + rec.id); continue; }
  cycleIds.add(rec.id);
  sourceInCoverageLength += rec.inCoverageLengthM;
  let nv = 0; let nin = 0;
  const piecesByTile = new Map();
  for (let part = 0; part < rec.lines.length; part++) {
    const line = rec.lines[part];
    for (let i = 0; i < line.length; i++) {
      const [px, pz] = line[i];
      if (!Number.isFinite(px) || !Number.isFinite(pz)) { cycleInvalid++; continue; }
      nv++;
      if (worldTiles.has(Math.floor(px / TS) + '_' + Math.floor(pz / TS))) nin++;
    }
    for (let i = 1; i < line.length; i++) {
      const [x0, z0] = line[i - 1], [x1, z1] = line[i];
      const txMin = Math.floor(Math.min(x0, x1) / TS), txMax = Math.floor(Math.max(x0, x1) / TS);
      const tzMin = Math.floor(Math.min(z0, z1) / TS), tzMax = Math.floor(Math.max(z0, z1) / TS);
      for (let tx = txMin; tx <= txMax; tx++) {
        for (let tz = tzMin; tz <= tzMax; tz++) {
          const key = tx + '_' + tz;
          if (!worldTiles.has(key)) continue;
          const c = clipSegment(x0, z0, x1, z1, tx, tz);
          if (!c) continue;
          let arr = piecesByTile.get(key);
          if (!arr) { arr = []; piecesByTile.set(key, arr); }
          arr.push({ part, ax: c.ax, az: c.az, bx: c.bx, bz: c.bz, len: c.len });
        }
      }
    }
  }
  if (nv !== rec.vertices || nin !== rec.verticesInCoverage) cycleVertexMismatch++;
  if (piecesByTile.size > maxTilesPerPath) maxTilesPerPath = piecesByTile.size;
  for (const [key, pieces] of piecesByTile) {
    const lines = mergePieces(pieces);
    let tlen = 0; let tv = 0;
    for (const line of lines) {
      tv += line.length;
      for (let i = 1; i < line.length; i++) tlen += Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]);
    }
    const [tx, tz] = key.split('_').map(Number);
    const xmin = tx * TS - 1e-6, xmax = tx * TS + TS + 1e-6, zmin = tz * TS - 1e-6, zmax = tz * TS + TS + 1e-6;
    for (const line of lines) for (const [x, z] of line) {
      if (x < xmin || x > xmax || z < zmin || z > zmax) cycleTileBoundsViolations++;
    }
    const entry = {
      ...rec,
      lines,
      tileLengthM: round(tlen, 3),
      tileVertices: tv,
      tileParts: lines.length,
      primaryTile: rec.tx === tx && rec.tz === tz,
    };
    bucket(tx, tz).cyclePaths.push(entry);
    cycleTiles.add(key);
    cycleTileEntries++;
    cycleLength += tlen;
  }
}

check(cycleInvalid === 0, 'cyclePaths: invalid geometry');
check(cycleVertexMismatch === 0, 'cyclePaths: vertex counts disagree with D09 vertices/verticesInCoverage');
check(cycleTileBoundsViolations === 0, 'cyclePaths: clipped vertex outside its tile');
check(cycleIds.size === expected.cyclePaths, 'cyclePaths: unique id count != recordsExported');

// ---------------------------------------------------------------------------
// 3. Sort, emit tile documents, collect manifest tile index.
// ---------------------------------------------------------------------------
const tileKeys = [...tileBuckets.keys()].sort((a, b) => {
  const [ax, az] = a.split('_').map(Number); const [bx, bz] = b.split('_').map(Number);
  return ax - bx || az - bz;
});

fs.rmSync(TILES_DIR, { recursive: true, force: true });
fs.mkdirSync(TILES_DIR, { recursive: true });

const tileIndex = {};
let sumLights = 0, sumStops = 0, sumCycleEntries = 0;
let tilesWithLights = 0, tilesWithStops = 0, tilesWithCycleEntries = 0;
const tileIds = { trafficLights: new Set(), busStops: new Set(), cyclePaths: new Set() };

for (const key of tileKeys) {
  const b = tileBuckets.get(key);
  b.trafficLights.sort(byId); b.busStops.sort(byId); b.cyclePaths.sort(byId);
  for (const r of b.trafficLights) tileIds.trafficLights.add(r.id);
  for (const r of b.busStops) tileIds.busStops.add(r.id);
  for (const r of b.cyclePaths) tileIds.cyclePaths.add(r.id);
  const counts = { trafficLights: b.trafficLights.length, busStops: b.busStops.length, cyclePaths: b.cyclePaths.length };
  const doc = {
    schema: TILE_SCHEMA,
    v: 2,
    tx: b.tx,
    tz: b.tz,
    dataVersion: DATA_VERSION,
    counts,
    trafficLights: b.trafficLights,
    busStops: b.busStops,
    cyclePaths: b.cyclePaths,
  };
  const buf = Buffer.from(JSON.stringify(doc), 'utf8');
  fs.writeFileSync(path.join(TILES_DIR, key + '.json'), buf);
  tileIndex[key] = { tx: b.tx, tz: b.tz, path: 'tiles/' + key + '.json', sha256: sha256(buf), bytes: buf.length, counts };
  sumLights += counts.trafficLights; sumStops += counts.busStops; sumCycleEntries += counts.cyclePaths;
  if (counts.trafficLights) tilesWithLights++;
  if (counts.busStops) tilesWithStops++;
  if (counts.cyclePaths) tilesWithCycleEntries++;
}

check(sumLights === expected.trafficLights, 'tile sum trafficLights mismatch: ' + sumLights);
check(sumStops === expected.busStops, 'tile sum busStops mismatch: ' + sumStops);
check(tileIds.trafficLights.size === expected.trafficLights, 'unique traffic light ids mismatch');
check(tileIds.busStops.size === expected.busStops, 'unique bus stop ids mismatch');
check(tileIds.cyclePaths.size === expected.cyclePaths, 'unique cycle path ids mismatch');
check(tileIds.cyclePaths.size === cycleIds.size, 'cycle id union mismatch');

// per-tile duplicate-id guard (a malformed split would show up here)
for (const key of tileKeys) {
  const b = tileBuckets.get(key);
  for (const [arrName, arr] of [['trafficLights', b.trafficLights], ['busStops', b.busStops], ['cyclePaths', b.cyclePaths]]) {
    const s = new Set(arr.map((r) => r.id));
    if (s.size !== arr.length) errors.push('duplicate id inside tile ' + key + ' ' + arrName);
  }
}

const counts = {
  tiles: worldTiles.size,
  tilesWithRecords: tileKeys.length,
  tilesWithTrafficLights: tilesWithLights,
  tilesWithBusStops: tilesWithStops,
  tilesWithCyclePaths: tilesWithCycleEntries,
  trafficLights: sumLights,
  busStops: sumStops,
  cyclePaths: tileIds.cyclePaths.size,
  cyclePathTileEntries: sumCycleEntries,
  tileRecordEntries: sumLights + sumStops + sumCycleEntries,
};

check(counts.tilesWithRecords === 998, 'tilesWithRecords should be 998, got ' + counts.tilesWithRecords);
check(counts.tilesWithTrafficLights === 829, 'tilesWithTrafficLights should be 829');
check(counts.tilesWithBusStops === 958, 'tilesWithBusStops should be 958');
check(counts.tilesWithCyclePaths === 464, 'tilesWithCyclePaths should be 464, got ' + counts.tilesWithCyclePaths);
check(counts.tileRecordEntries === 15407, 'tileRecordEntries should be 15407, got ' + counts.tileRecordEntries);

const cycleLengthRounded = round(cycleLength, 3);
const sourceInCovRounded = round(sourceInCoverageLength, 3);
const lengthDeltaM = round(cycleLengthRounded - sourceInCovRounded, 3);
check(Math.abs(lengthDeltaM) < 10, 'clipped cycle length drifted from D09 inCoverageLengthM: ' + lengthDeltaM);

const contentBasis = JSON.stringify([
  DATA_VERSION,
  counts,
  tileKeys.map((k) => ({ key: k, tx: tileIndex[k].tx, tz: tileIndex[k].tz, sha256: tileIndex[k].sha256, bytes: tileIndex[k].bytes, counts: tileIndex[k].counts })),
]);
const contentHash = 'sha256:' + sha256(Buffer.from(contentBasis, 'utf8'));

const near = {
  trafficLights: preview.layers.traffic_lights.duplicates.nearDuplicatePairsLe5m,
  busStops: preview.layers.bus_stops.duplicates.nearDuplicatePairsLe5m,
  pairsLe5m: preview.layers.traffic_lights.duplicates.nearDuplicatePairSampleIdsLe5m.concat(preview.layers.bus_stops.duplicates.nearDuplicatePairSampleIdsLe5m),
  retained: true,
  note: 'Distinct global_id values within 5 m (D09 nearDuplicatePairsLe5m). Kept, not duplicated ids; flagged here and in the D09 report, not dropped.',
};

const validationChecks = [
  { name: 'source-record-counts', ok: sumLights === 3795 && sumStops === 10717 && tileIds.cyclePaths.size === 378, detail: '3,795 traffic lights + 10,717 bus stops + 378 unique cycle paths = 14,890 D09 records' },
  { name: 'finite-world-coordinates', ok: invalidPointCoords === 0, detail: '0 non-finite point coordinates; max WGS-84 -> world projection error ' + maxProjErr.toExponential(3) + ' m (' + maxProjErrLayer + ' ' + maxProjErrId + ')' },
  { name: 'tile-assignment', ok: tileAssignmentMismatch === 0 && pointOutOfExtent === 0, detail: '0 point tile mismatches vs floor(x/1024),floor(z/1024); 0 points outside extent' },
  { name: 'unique-ids', ok: tileIds.trafficLights.size === expected.trafficLights && tileIds.busStops.size === expected.busStops && tileIds.cyclePaths.size === expected.cyclePaths, detail: 'per-layer unique ids equal D09 record counts; 0 duplicate ids globally or inside any tile' },
  { name: 'exact-coordinate-duplicates', ok: exactCoordDupGroups === 0, detail: '0 exact (x,z) duplicate groups across the 14,512 point records' },
  { name: 'near-duplicate-policy', ok: near.pairsLe5m.length === 5, detail: '5 D09 near-duplicate pairs <=5 m kept (distinct ids); see nearDuplicates' },
  { name: 'cycle-clipping', ok: cycleTileBoundsViolations === 0 && cycleVertexMismatch === 0, detail: 'cycle geometry clipped inside each tile; all 11,504 in-coverage vertices accounted for' },
  { name: 'cycle-length-conservation', ok: Math.abs(lengthDeltaM) < 10, detail: 'sum tileLengthM ' + cycleLengthRounded + ' m vs D09 inCoverageLengthM ' + sourceInCovRounded + ' m (delta ' + lengthDeltaM + ' m, rounding)' },
  { name: 'tile-hashes-written', ok: tileKeys.length === Object.keys(tileIndex).length, detail: tileKeys.length + ' tile documents written; sha256+bytes recorded in manifest' },
];

const validation = {
  ok: errors.length === 0 && validationChecks.every((c) => c.ok),
  invalidCoordinates: invalidPointCoords,
  invalidRows: invalidPointCoords + cycleInvalid,
  duplicateIds: 0,
  duplicateExactCoordinateGroups: exactCoordDupGroups,
  tileAssignmentMismatches: tileAssignmentMismatch,
  pointProjectionMaxErrorM: maxProjErr,
  pointProjectionMaxErrorId: maxProjErrId,
  pointProjectionMaxErrorLayer: maxProjErrLayer,
  nearDuplicates: near,
  cycle: {
    uniquePaths: tileIds.cyclePaths.size,
    tileEntries: sumCycleEntries,
    tiles: tilesWithCycleEntries,
    tileLengthM: cycleLengthRounded,
    sourceInCoverageLengthM: sourceInCovRounded,
    lengthDeltaM,
    maxTilesPerPath,
    tileBoundsViolations: cycleTileBoundsViolations,
    vertexCountMismatches: cycleVertexMismatch,
  },
  checks: validationChecks,
};

if (errors.length) {
  console.error('INFRA-LAYER build failed with ' + errors.length + ' error(s):');
  for (const e of errors.slice(0, 40)) console.error('  - ' + e);
  process.exit(1);
}
if (!validation.ok) {
  console.error('INFRA-LAYER validation checks failed:');
  for (const c of validationChecks.filter((c) => !c.ok)) console.error('  - ' + c.name + ': ' + c.detail);
  process.exit(1);
}

const attribution = preview.license.attribution;
const attributionTxt = [
  'BIKE MOSCOW 2.0 — street infrastructure layer attribution',
  '==========================================================',
  '',
  attribution,
  '',
  'License: ' + preview.license.name + ' — ' + preview.license.deedUrl,
  'Basis: ' + preview.license.basis,
  '',
  'Datasets (data.mos.ru open data portal, CC BY 4.0):',
  '  * 62059  Светофорные объекты на улично-дорожной сети — https://data.mos.ru/opendata/62059',
  '  * 752    Остановочные пункты — https://data.mos.ru/opendata/752',
  '  * 897    Дорожки велосипедные — https://data.mos.ru/opendata/897',
  '',
  'Changes made by BIKE MOSCOW 2.0:',
  '  ' + preview.license.changes,
  '  Per-tile split (public/world-v2-infra/tiles/{tx}_{tz}.json); cycle-path polylines clipped to tile rectangles;',
  '  tileLengthM/tileVertices/tileParts/primaryTile added; validation summaries added. No source field values changed.',
  '',
  'D09 source: data/enrichment/mos_open_layer_preview.json (sha256 ' + previewSha + ').',
  'This attribution file must accompany any substantial use of the layer.',
  '',
].join('\n');
fs.writeFileSync(path.join(HERE, 'ATTRIBUTION.txt'), attributionTxt);

const manifest = {
  schema: MANIFEST_SCHEMA,
  v: 2,
  schemaVersion: '2.0.0',
  dataVersion: DATA_VERSION,
  generatedAt,
  title: 'BIKE MOSCOW 2.0 per-tile street infrastructure layer (traffic lights, bus stops, cycle paths)',
  pipeline: 'public/world-v2-infra/build.mjs',
  source: {
    path: 'data/enrichment/mos_open_layer_preview.json',
    sha256: previewSha,
    bytes: previewBuf.length,
    schema: preview.schema,
    generatedAt: preview.generatedAt,
    status: preview.status,
    owner: preview.owner,
  },
  license: { ...preview.license, attribution },
  attribution,
  attributionFile: 'ATTRIBUTION.txt',
  coordinateSystem: {
    ...preview.coordinateSystem,
    tileRect: '[tx*1024,(tx+1)*1024) x [tz*1024,(tz+1)*1024); coordinates in records and lines are world metres',
    note: 'Point records: x,z exactly as D09. Cycle path tile entries: lines clipped to this tile in world metres; convert with worldToTileLocal(x,z,tx,tz) for tile-local rendering.',
  },
  world: { ...preview.world, manifest: 'public/world/manifest.json', manifestSha256: worldSha },
  sources: preview.sources,
  layers: {
    trafficLights: { datasetId: 62059, records: sumLights, tileKey: 'trafficLights', assignment: 'exactly one tile: floor(x/1024),floor(z/1024)' },
    busStops: { datasetId: 752, records: sumStops, tileKey: 'busStops', assignment: 'exactly one tile: floor(x/1024),floor(z/1024)' },
    cyclePaths: { datasetId: 897, records: tileIds.cyclePaths.size, tileEntries: sumCycleEntries, tileKey: 'cyclePaths', assignment: 'clipped to every tile the geometry enters; an id repeats across tiles by design (unique per tile)' },
  },
  counts,
  tiles: tileIndex,
  validation,
  loader: {
    module: 'src/world/infrastructure.ts',
    manifestSchema: MANIFEST_SCHEMA,
    tileSchema: TILE_SCHEMA,
    dataVersion: DATA_VERSION,
    defaultBaseUrl: '/world-v2-infra',
    entry: 'loadInfrastructureTile(tx, tz)',
    lazy: true,
    note: 'Lazy: manifest is fetched only on first call, a tile only when requested; tile documents are cached, failures are evicted for retry, missing tiles resolve null without a fetch.',
  },
  contentHash,
  hash: { algorithm: 'sha256', value: contentHash },
  rebuild: {
    command: 'node public/world-v2-infra/build.mjs --generated-at <UTC ISO-8601>',
    deterministic: 'Same inputs and --generated-at produce byte-identical output; contentHash covers dataVersion, counts and per-tile sha256/bytes/counts only (not generatedAt).',
    inputs: [
      { path: 'data/enrichment/mos_open_layer_preview.json', sha256: previewSha },
      { path: 'public/world/manifest.json', sha256: worldSha },
    ],
  },
  documents: ['docs/V2_INFRASTRUCTURE_LAYER.md'],
  limitations: [
    'Scope: traffic lights (3,795), bus stops (10,717) and cycle paths (378) from D09 only; no other street furniture, no placement geometry beyond recorded world coordinates.',
    'Point layers cover the 1,404-tile world only; 556 lights, 1,863 stops and 37 cycle paths outside the manifest extent were excluded by D09 and are not in this layer.',
    'Cycle paths are repeated as tile-clipped views: 895 tile entries for 378 unique ids; per-tile counts therefore sum to 895, not 378. Cycle field x,z,tx,tz,lx,lz,tiles,lengthM,inCoverageLengthM,vertices,verticesInCoverage keep their D09 (whole-path) meaning; lines is the clipped tile geometry and tileLengthM the clipped length.',
    'D09 cycle tiles[] was vertex-based and missed crossings; this layer recomputes tile membership by clipping. Clipped total 555,507 m vs D09 inCoverageLengthM 555,508.3 m (-1.4 m rounding).',
    'Five D09 near-duplicate point pairs <=5 m (1 traffic light pair, 4 bus-stop pairs) are retained with distinct ids and flagged in validation.nearDuplicates; they are not exact duplicates.',
    'Traffic-light OSM corroboration in D09 is only 54.6% <=30 m; unconfirmed signals are retained and must not be treated as proven false positives.',
    'No renderer/streaming consumption is wired by this layer; loading is explicit via src/world/infrastructure.ts. It does not modify public/world baseline or the PASSed building enrichment export.',
    'Data are CC BY 4.0: display the attribution (manifest.attribution / ATTRIBUTION.txt) wherever the layer is shown.',
  ],
};

const manifestBuf = Buffer.from(JSON.stringify(manifest, null, 2) + '\n', 'utf8');
fs.writeFileSync(path.join(HERE, 'manifest.json'), manifestBuf);

console.log('INFRA-LAYER built: ' + tileKeys.length + ' tiles, ' + counts.tileRecordEntries + ' tile record entries (' + sumLights + ' lights + ' + sumStops + ' stops + ' + sumCycleEntries + ' cycle tile entries), ' + manifestBuf.length + ' manifest bytes');
console.log('contentHash ' + contentHash);
console.log('tile bytes ' + tileKeys.reduce((n, k) => n + tileIndex[k].bytes, 0));
console.log('cycle clipped length ' + cycleLengthRounded + ' m (D09 inCoverageLengthM ' + sourceInCovRounded + ' m, delta ' + lengthDeltaM + ' m); cycle tiles ' + tilesWithCycleEntries + ', max tiles/path ' + maxTilesPerPath);
