import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import http from 'node:http';
import { latLonToWorld, tileOf } from '../src/geo/coords.ts';
import {
  INFRA_ATTRIBUTION, INFRA_DATA_VERSION, INFRA_MANIFEST_SCHEMA, INFRA_TILE_SCHEMA,
  clearInfrastructureCache, decodeInfrastructureManifest, decodeInfrastructureTile,
  getInfrastructureCacheStats, hasInfrastructureTile, infrastructureAttribution,
  infrastructureTileKey, loadInfrastructureManifest, loadInfrastructureTile,
  worldToTileLocal,
} from '../src/world/infrastructure.ts';

const DIR = 'public/world-v2-infra';
const TILES = path.join(DIR, 'tiles');
const sha256Hex = (buf: Buffer): string => crypto.createHash('sha256').update(buf).digest('hex');
const manifestRaw = JSON.parse(fs.readFileSync(path.join(DIR, 'manifest.json'), 'utf8'));
const manifest = decodeInfrastructureManifest(manifestRaw);
const previewBytes = fs.readFileSync('data/enrichment/mos_open_layer_preview.json');
const preview = JSON.parse(previewBytes.toString('utf8'));

function tileKeysByCoord(): string[] {
  return Object.keys(manifest.tiles).sort((a, b) => {
    const [ax, az] = a.split('_').map(Number);
    const [bx, bz] = b.split('_').map(Number);
    return ax - bx || az - bz;
  });
}

interface ServerControl { failNext: string | null }
interface TestServer { base: string; requests: string[]; control: ServerControl; close: () => Promise<void> }

async function startServer(): Promise<TestServer> {
  const control: ServerControl = { failNext: null };
  const requests: string[] = [];
  const root = path.resolve(DIR);
  const server = http.createServer((req, res) => {
    const url = decodeURIComponent((req.url || '/').split('?')[0]);
    requests.push(url);
    if (control.failNext === url) {
      control.failNext = null;
      res.writeHead(500, { 'content-type': 'text/plain' });
      res.end('injected failure');
      return;
    }
    const file = path.resolve(root, '.' + url);
    if (!file.startsWith(root + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) {
      res.writeHead(404, { 'content-type': 'text/plain' });
      res.end('not found');
      return;
    }
    res.writeHead(200, { 'content-type': 'application/json' });
    res.end(fs.readFileSync(file));
  });
  await new Promise<void>((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', () => resolve());
  });
  const addr = server.address();
  if (!addr || typeof addr === 'string') throw new Error('no server address');
  return {
    base: 'http://127.0.0.1:' + addr.port,
    requests,
    control,
    close: () => new Promise<void>((resolve) => server.close(() => resolve())),
  };
}

test('infra manifest: D09 counts, CC BY 4.0 attribution, tile index and content hash', () => {
  assert.equal(manifest.schema, INFRA_MANIFEST_SCHEMA);
  assert.equal(manifest.v, 2);
  assert.equal(manifest.dataVersion, INFRA_DATA_VERSION);
  assert.equal(manifest.dataVersion, '2026-12-22.1');
  assert.equal(manifest.source.sha256, sha256Hex(previewBytes));
  assert.equal(manifest.source.path, 'data/enrichment/mos_open_layer_preview.json');
  assert.equal(manifest.license.name, 'Creative Commons Attribution 4.0 International (CC BY 4.0)');
  assert.match(manifest.license.deedUrl, /creativecommons\.org\/licenses\/by\/4\.0/);
  assert.equal(manifest.attribution, INFRA_ATTRIBUTION);
  assert.equal(infrastructureAttribution(manifest), INFRA_ATTRIBUTION);
  for (const needle of ['data.mos.ru', 'CC BY 4.0', '62059', '752', '897']) {
    assert.ok(manifest.attribution.includes(needle), 'attribution missing ' + needle);
  }
  const attrTxt = fs.readFileSync(path.join(DIR, 'ATTRIBUTION.txt'), 'utf8');
  for (const needle of ['CC BY 4.0', 'data.mos.ru', 'creativecommons.org/licenses/by/4.0', '62059', '752', '897', 'Данные: Портал открытых данных']) {
    assert.ok(attrTxt.includes(needle), 'ATTRIBUTION.txt missing ' + needle);
  }
  assert.equal(manifest.attributionFile, 'ATTRIBUTION.txt');

  assert.equal(preview.layers.traffic_lights.records.length, 3795);
  assert.equal(preview.layers.bus_stops.records.length, 10717);
  assert.equal(preview.layers.cycle_paths.records.length, 378);
  assert.equal(preview.layers.traffic_lights.records.length + preview.layers.bus_stops.records.length + preview.layers.cycle_paths.records.length, 14890);

  const c = manifest.counts;
  assert.equal(c.tiles, 1404);
  assert.equal(c.tilesWithRecords, 998);
  assert.equal(c.tilesWithTrafficLights, 829);
  assert.equal(c.tilesWithBusStops, 958);
  assert.equal(c.tilesWithCyclePaths, 464);
  assert.equal(c.trafficLights, 3795);
  assert.equal(c.busStops, 10717);
  assert.equal(c.cyclePaths, 378);
  assert.equal(c.cyclePathTileEntries, 895);
  assert.equal(c.tileRecordEntries, 15407);
  assert.equal(Object.keys(manifest.tiles).length, 998);

  const world = JSON.parse(fs.readFileSync('public/world/manifest.json', 'utf8'));
  const worldKeys = new Set(world.tiles.map((t: any) => t.tx + '_' + t.tz));
  assert.equal(worldKeys.size, 1404);
  for (const k of Object.keys(manifest.tiles)) assert.ok(worldKeys.has(k), 'tile not in world manifest: ' + k);
  assert.equal(manifest.world.manifestSha256, sha256Hex(fs.readFileSync('public/world/manifest.json')));

  assert.equal(manifest.validation.ok, true);
  assert.equal(manifest.validation.invalidCoordinates, 0);
  assert.equal(manifest.validation.invalidRows, 0);
  assert.equal(manifest.validation.duplicateIds, 0);
  assert.equal(manifest.validation.duplicateExactCoordinateGroups, 0);
  assert.equal(manifest.validation.tileAssignmentMismatches, 0);
  assert.ok(manifest.validation.pointProjectionMaxErrorM < 0.001);
  assert.equal(manifest.validation.checks.length, 9);
  for (const chk of manifest.validation.checks) assert.equal(chk.ok, true, 'check failed: ' + chk.name);
  assert.equal(manifest.validation.cycle.uniquePaths, 378);
  assert.equal(manifest.validation.cycle.tileEntries, 895);
  assert.equal(manifest.validation.cycle.tiles, 464);
  assert.equal(manifest.validation.cycle.maxTilesPerPath, 12);
  assert.equal(manifest.validation.cycle.tileBoundsViolations, 0);
  assert.equal(manifest.validation.cycle.vertexCountMismatches, 0);
  assert.ok(Math.abs(manifest.validation.cycle.lengthDeltaM) < 5);
  assert.equal(manifest.validation.nearDuplicates.pairsLe5m.length, 5);

  const keys = tileKeysByCoord();
  const basis = JSON.stringify([
    INFRA_DATA_VERSION,
    manifest.counts,
    keys.map((k) => ({
      key: k,
      tx: manifest.tiles[k].tx,
      tz: manifest.tiles[k].tz,
      sha256: manifest.tiles[k].sha256,
      bytes: manifest.tiles[k].bytes,
      counts: manifest.tiles[k].counts,
    })),
  ]);
  assert.equal(manifest.contentHash, 'sha256:' + sha256Hex(Buffer.from(basis, 'utf8')));
  assert.equal(manifest.hash.value, manifest.contentHash);
});

test('all 998 tile documents: hashes, bounds, unique ids, D09 fidelity and cycle clipping', () => {
  // JSON round-trip normalises -0 to 0 (JSON.stringify(-0) === '0'); values are otherwise identical.
  const norm = (v: any): any => JSON.parse(JSON.stringify(v));
  const srcLight = new Map(preview.layers.traffic_lights.records.map((r: any) => [r.id, norm(r)]));
  const srcStop = new Map(preview.layers.bus_stops.records.map((r: any) => [r.id, norm(r)]));
  const srcCycle = new Map(preview.layers.cycle_paths.records.map((r: any) => [r.id, norm(r)]));
  assert.equal(srcLight.size, 3795);
  assert.equal(srcStop.size, 10717);
  assert.equal(srcCycle.size, 378);

  const lightIds = new Set<string>();
  const stopIds = new Set<string>();
  const exactCoords = new Set<string>();
  let exactDup = 0;
  let maxProjErr = 0;
  let sumLights = 0, sumStops = 0, sumCycleEntries = 0, sumTileLen = 0;
  let tLights = 0, tStops = 0, tCycles = 0;
  const cycleAcc = new Map<string, { entries: number; primary: number; len: number }>();

  for (const key of tileKeysByCoord()) {
    const e = manifest.tiles[key];
    assert.equal(key, infrastructureTileKey(e.tx, e.tz));
    const buf = fs.readFileSync(path.join(TILES, key + '.json'));
    assert.equal(buf.length, e.bytes, key + ' bytes');
    assert.equal(sha256Hex(buf), e.sha256, key + ' sha256');
    const doc = decodeInfrastructureTile(JSON.parse(buf.toString('utf8')), { tx: e.tx, tz: e.tz, dataVersion: manifest.dataVersion });
    assert.equal(doc.schema, INFRA_TILE_SCHEMA);
    assert.deepEqual(doc.counts, e.counts, key + ' manifest counts != tile counts');
    assert.equal(doc.tx, e.tx);
    assert.equal(doc.tz, e.tz);

    sumLights += doc.trafficLights.length;
    sumStops += doc.busStops.length;
    sumCycleEntries += doc.cyclePaths.length;
    if (doc.trafficLights.length) tLights++;
    if (doc.busStops.length) tStops++;
    if (doc.cyclePaths.length) tCycles++;

    for (const r of doc.trafficLights) {
      assert.ok(!lightIds.has(r.id), 'duplicate traffic light id ' + r.id);
      lightIds.add(r.id);
      assert.deepEqual(r, srcLight.get(r.id), 'traffic light differs from D09: ' + r.id);
      assert.equal(r.tx, e.tx);
      assert.equal(r.tz, e.tz);
      const [ftx, ftz] = tileOf(r.x, r.z);
      assert.equal(ftx, e.tx, 'light tile x ' + r.id);
      assert.equal(ftz, e.tz, 'light tile z ' + r.id);
      assert.ok(r.x >= e.tx * 1024 && r.x < (e.tx + 1) * 1024, 'light x in tile ' + r.id);
      assert.ok(r.z >= e.tz * 1024 && r.z < (e.tz + 1) * 1024, 'light z in tile ' + r.id);
      const [wx, wz] = latLonToWorld(r.lat, r.lon);
      const err = Math.hypot(wx - r.x, wz - r.z);
      if (err > maxProjErr) maxProjErr = err;
      const ck = r.x + '|' + r.z;
      if (exactCoords.has(ck)) exactDup++;
      exactCoords.add(ck);
    }
    for (const r of doc.busStops) {
      assert.ok(!stopIds.has(r.id), 'duplicate bus stop id ' + r.id);
      stopIds.add(r.id);
      assert.deepEqual(r, srcStop.get(r.id), 'bus stop differs from D09: ' + r.id);
      assert.equal(r.tx, e.tx);
      assert.equal(r.tz, e.tz);
      const [ftx, ftz] = tileOf(r.x, r.z);
      assert.equal(ftx, e.tx, 'stop tile x ' + r.id);
      assert.equal(ftz, e.tz, 'stop tile z ' + r.id);
      assert.ok(r.x >= e.tx * 1024 && r.x < (e.tx + 1) * 1024, 'stop x in tile ' + r.id);
      assert.ok(r.z >= e.tz * 1024 && r.z < (e.tz + 1) * 1024, 'stop z in tile ' + r.id);
      const [wx, wz] = latLonToWorld(r.lat, r.lon);
      const err = Math.hypot(wx - r.x, wz - r.z);
      if (err > maxProjErr) maxProjErr = err;
      const ck = r.x + '|' + r.z;
      if (exactCoords.has(ck)) exactDup++;
      exactCoords.add(ck);
    }
    for (const c of doc.cyclePaths) {
      const src: any = srcCycle.get(c.id);
      assert.ok(src, 'unknown cycle path id ' + c.id);
      for (const k of ['code', 'name', 'sector', 'type', 'widthM', 'location', 'x', 'z', 'tx', 'tz', 'lx', 'lz', 'lengthM', 'inCoverageLengthM', 'parts', 'vertices', 'verticesInCoverage', 'tiles', 'roadNearShare5m', 'roadMedianDistM', 'osmCycleNearShare10m', 'osmCycleNearShare20m', 'osmCycleMedianDistM', 'osmMatch']) {
        assert.deepEqual((c as any)[k], src[k], 'cycle field ' + k + ' changed for ' + c.id);
      }
      assert.equal(c.primaryTile, src.tx === e.tx && src.tz === e.tz, 'primaryTile flag ' + c.id);
      assert.ok(c.lines.length >= 1);
      let nv = 0;
      let len = 0;
      for (const line of c.lines) {
        assert.ok(line.length >= 2, 'degenerate clipped line ' + c.id);
        for (let i = 0; i < line.length; i++) {
          const x = line[i][0], z = line[i][1];
          assert.ok(Number.isFinite(x) && Number.isFinite(z), 'non-finite cycle vertex ' + c.id);
          assert.ok(x >= e.tx * 1024 - 1e-6 && x <= (e.tx + 1) * 1024 + 1e-6, 'cycle x outside tile ' + c.id);
          assert.ok(z >= e.tz * 1024 - 1e-6 && z <= (e.tz + 1) * 1024 + 1e-6, 'cycle z outside tile ' + c.id);
          nv++;
          if (i > 0) len += Math.hypot(x - line[i - 1][0], z - line[i - 1][1]);
        }
      }
      assert.equal(nv, c.tileVertices, 'tileVertices ' + c.id);
      assert.equal(c.lines.length, c.tileParts, 'tileParts ' + c.id);
      assert.ok(Math.abs(len - c.tileLengthM) < 0.01, 'tileLengthM vs clipped geometry ' + c.id);
      let acc = cycleAcc.get(c.id);
      if (!acc) { acc = { entries: 0, primary: 0, len: 0 }; cycleAcc.set(c.id, acc); }
      acc.entries++;
      if (c.primaryTile) acc.primary++;
      acc.len += c.tileLengthM;
      sumTileLen += c.tileLengthM;
    }
  }

  assert.equal(lightIds.size, 3795);
  assert.equal(stopIds.size, 10717);
  assert.equal(cycleAcc.size, 378);
  assert.equal(lightIds.size + stopIds.size + cycleAcc.size, 14890);
  assert.equal(sumLights, manifest.counts.trafficLights);
  assert.equal(sumStops, manifest.counts.busStops);
  assert.equal(sumCycleEntries, manifest.counts.cyclePathTileEntries);
  assert.equal(sumCycleEntries, 895);
  assert.equal(sumLights + sumStops + sumCycleEntries, manifest.counts.tileRecordEntries);
  assert.equal(tLights, manifest.counts.tilesWithTrafficLights);
  assert.equal(tStops, manifest.counts.tilesWithBusStops);
  assert.equal(tCycles, manifest.counts.tilesWithCyclePaths);
  assert.equal(exactDup, 0);
  assert.ok(maxProjErr < 0.001, 'max WGS-84 -> world error ' + maxProjErr);

  for (const id of srcLight.keys()) assert.ok(lightIds.has(id), 'missing light ' + id);
  for (const id of srcStop.keys()) assert.ok(stopIds.has(id), 'missing stop ' + id);
  for (const [id, acc] of cycleAcc) {
    assert.ok(acc.entries >= 1, id + ' has no tile entry');
    assert.equal(acc.primary, 1, id + ' must have exactly one primaryTile entry');
    const src: any = srcCycle.get(id);
    assert.ok(Math.abs(acc.len - src.inCoverageLengthM) <= 1.5, id + ' clipped length drift ' + (acc.len - src.inCoverageLengthM));
  }
  assert.ok(Math.abs(sumTileLen - manifest.validation.cycle.tileLengthM) < 0.05);
  assert.ok(Math.abs(sumTileLen - 555508.3) < 5, 'clipped cycle length vs D09 inCoverageLengthM: ' + sumTileLen);

  for (const pair of manifest.validation.nearDuplicates.pairsLe5m) {
    for (const id of pair) assert.ok(lightIds.has(id) || stopIds.has(id), 'near-duplicate id missing ' + id);
  }
});

test('loader is lazy over real HTTP: manifest once, tile once, single-flight cache, null for empty tile', async () => {
  const srv = await startServer();
  try {
    clearInfrastructureCache();
    assert.deepEqual(getInfrastructureCacheStats(), { bases: 0, manifests: 0, tiles: 0 });
    assert.equal(srv.requests.length, 0);
    const m = await loadInfrastructureManifest(srv.base + '/');
    assert.equal(m.dataVersion, INFRA_DATA_VERSION);
    assert.deepEqual(srv.requests, ['/manifest.json']);
    assert.deepEqual(getInfrastructureCacheStats(), { bases: 1, manifests: 1, tiles: 0 });

    const p1 = loadInfrastructureTile(8, 8, srv.base);
    const p2 = loadInfrastructureTile(8, 8, srv.base);
    assert.equal(p1, p2, 'concurrent requests must share one promise');
    const [t1, t2] = await Promise.all([p1, p2]);
    assert.equal(t1, t2);
    assert.ok(t1);
    assert.equal(srv.requests.length, 2);
    assert.deepEqual(srv.requests.slice().sort(), ['/manifest.json', '/tiles/8_8.json']);
    assert.deepEqual(t1!.counts, manifest.tiles['8_8'].counts);
    assert.deepEqual(t1, JSON.parse(fs.readFileSync(path.join(TILES, '8_8.json'), 'utf8')));
    assert.deepEqual(getInfrastructureCacheStats(), { bases: 1, manifests: 1, tiles: 1 });
    await loadInfrastructureTile(8, 8, srv.base);
    assert.equal(srv.requests.length, 2, 'cached tile must not refetch');

    let missingKey = '';
    for (let tx = -19; tx <= 16 && !missingKey; tx++) for (let tz = -18; tz <= 20; tz++) if (!manifest.tiles[tx + '_' + tz]) { missingKey = tx + '_' + tz; break; }
    assert.ok(missingKey.length > 0);
    const [mx, mz] = missingKey.split('_').map(Number);
    assert.equal(hasInfrastructureTile(m, mx, mz), false);
    assert.equal(await loadInfrastructureTile(mx, mz, srv.base), null);
    assert.equal(srv.requests.length, 2, 'empty tile must not be fetched');
    assert.equal(getInfrastructureCacheStats().tiles, 2);
    assert.equal(await loadInfrastructureTile(mx, mz, srv.base), null);
    assert.equal(srv.requests.length, 2);
    await assert.rejects(loadInfrastructureTile(1.5, 0, srv.base), /integers/);

    assert.equal(hasInfrastructureTile(m, 8, 8), true);
    const [lx, lz] = worldToTileLocal(t1!.trafficLights[0].x, t1!.trafficLights[0].z, 8, 8);
    assert.equal(lx, t1!.trafficLights[0].x - 8 * 1024);
    assert.ok(lx >= 0 && lx < 1024 && lz >= 0 && lz < 1024);

    clearInfrastructureCache();
    assert.deepEqual(getInfrastructureCacheStats(), { bases: 0, manifests: 0, tiles: 0 });
    await loadInfrastructureManifest(srv.base);
    assert.equal(srv.requests.length, 3, 'cache clear must force a manifest refetch');
  } finally {
    clearInfrastructureCache();
    await srv.close();
  }
});

test('loader evicts failed manifest/tile fetches so a retry succeeds', async () => {
  const srv = await startServer();
  try {
    clearInfrastructureCache();
    srv.control.failNext = '/manifest.json';
    await assert.rejects(loadInfrastructureManifest(srv.base), /manifest HTTP 500/);
    assert.equal(getInfrastructureCacheStats().manifests, 0);
    const m = await loadInfrastructureManifest(srv.base);
    assert.equal(m.schema, INFRA_MANIFEST_SCHEMA);
    srv.control.failNext = '/tiles/8_8.json';
    await assert.rejects(loadInfrastructureTile(8, 8, srv.base), /tile 8_8 HTTP 500/);
    assert.equal(getInfrastructureCacheStats().tiles, 0);
    const t = await loadInfrastructureTile(8, 8, srv.base);
    assert.ok(t);
    assert.equal(getInfrastructureCacheStats().tiles, 1);
  } finally {
    clearInfrastructureCache();
    await srv.close();
  }
});

test('decode rejects malformed manifests/tiles (schema, counts, duplicates, out-of-tile coords)', () => {
  const goodRaw = JSON.parse(fs.readFileSync(path.join(TILES, '8_8.json'), 'utf8'));
  const clone = (): any => structuredClone(goodRaw);
  assert.throws(() => decodeInfrastructureTile({ ...clone(), schema: 'bm-infrastructure.tile/1.0' }), /schema/);
  assert.throws(() => decodeInfrastructureTile({ ...clone(), v: 1 }), /v2/);
  assert.throws(() => decodeInfrastructureTile(clone(), { tx: 9, tz: 8 }), /tx 8 != expected 9/);
  assert.throws(() => decodeInfrastructureTile(clone(), { dataVersion: 'other' }), /dataVersion/);
  {
    const d = clone();
    d.counts.trafficLights += 1;
    assert.throws(() => decodeInfrastructureTile(d), /counts do not match/);
  }
  {
    const d = clone();
    d.trafficLights[0].x += 1024;
    assert.throws(() => decodeInfrastructureTile(d), /outside its tile/);
  }
  {
    const d = clone();
    d.trafficLights.push(structuredClone(d.trafficLights[0]));
    d.counts.trafficLights += 1;
    assert.throws(() => decodeInfrastructureTile(d), /duplicate trafficLight id/);
  }
  {
    const d = clone();
    d.cyclePaths[0].lines[0][0][0] = d.tx * 1024 - 5;
    assert.throws(() => decodeInfrastructureTile(d), /vertex outside tile/);
  }
  {
    const d = clone();
    d.cyclePaths[0].tileVertices += 1;
    assert.throws(() => decodeInfrastructureTile(d), /tileVertices mismatch/);
  }
  assert.equal(decodeInfrastructureTile(clone()).tx, 8);

  assert.throws(() => decodeInfrastructureManifest({ ...manifestRaw, schema: 'x' }), /schema/);
  assert.throws(() => decodeInfrastructureManifest({ ...manifestRaw, counts: { ...manifestRaw.counts, trafficLights: 1 } }), /disagree/);
  {
    const m = structuredClone(manifestRaw);
    m.tiles['8_8'].path = '../manifest.json';
    assert.throws(() => decodeInfrastructureManifest(m), /bad tile path/);
  }
});
