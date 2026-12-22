import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import crypto from 'node:crypto';
import { decodeEnrichmentManifest, decodeEnrichmentTile, validateEnrichmentAlignment } from '../src/world/enrichment.ts';

const manifest = decodeEnrichmentManifest(JSON.parse(fs.readFileSync('data/enrichment/export/v2/manifest.json','utf8')));
const samplePairs = [['0','0'], ['1','0'], ['-10','2'], ['14','-3'], ['-19','20']];

test('enrichment manifest covers all 1,404 baseline tiles and all 198,951 buildings', () => {
  assert.equal(manifest.schema, 'bm-enrichment.manifest/2.0'); assert.equal(manifest.v, 2);
  assert.equal(Object.keys(manifest.tiles).length, 1404);
  assert.equal(manifest.counts?.buildings, 198951); assert.equal(manifest.counts?.roads, 479461);
  assert.ok(manifest.dataVersion && manifest.dataVersion === '2026-12-22.1');
});

test('sample enrichment tiles align index-for-index with baseline buildings and D18 geomHash', async () => {
  for (const [tx, tz] of samplePairs) {
    const key = tx + '_' + tz;
    const base = JSON.parse(fs.readFileSync('public/world/tiles/' + key + '.json','utf8'));
    const doc = decodeEnrichmentTile(JSON.parse(fs.readFileSync('data/enrichment/export/v2/tiles/' + key + '.json','utf8')), base.buildings.length);
    assert.equal(doc.dataVersion, manifest.dataVersion);
    assert.equal(doc.tx, Number(tx)); assert.equal(doc.tz, Number(tz));
    const baseSha = crypto.createHash('sha256').update(fs.readFileSync('public/world/tiles/' + key + '.json')).digest('hex');
    assert.equal(doc.base.sha256, baseSha);
    const r = await validateEnrichmentAlignment(doc, base.buildings, 40);
    assert.equal(r.ok, true, key + ': ' + r.errors.join('; '));
  }
});

test('prov covers exactly the non-null factual fields; missing stays absent; core gains exist', () => {
  const doc = decodeEnrichmentTile(JSON.parse(fs.readFileSync('data/enrichment/export/v2/tiles/1_0.json','utf8')));
  let series = 0, colour = 0, roof = 0, noYear = 0;
  for (const it of doc.items) {
    if (it.series) series++; if (it.colour) colour++; if (it.roofShape || it.roofColour) roof++;
    if (it.year === undefined || it.year === null) { noYear++; assert.equal((it.prov || {}).year, undefined); }
    for (const [f, p] of Object.entries(it.prov || {})) { assert.ok(p.s && p.id && p.d && p.m && p.e && p.c, f + ' provenance incomplete'); assert.notEqual(it[f as keyof typeof it], null); }
  }
  assert.ok(series > 0 && colour > 0 && roof > 0);
  assert.ok(noYear > 0);
});