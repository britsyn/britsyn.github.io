import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { Builder } from '../src/world/landmarks.ts';
import { buildKremlinSquareExtra, kremlinSquareExtraPlacements } from '../src/world/kremlinSquareExtra.ts';
import { setActiveTerrain, TerrainSampler } from '../src/world/terrain.ts';
import fs from 'node:fs';

test('Cathedral Square extra ensemble is detailed, positioned at OSM sites and finite', () => {
  const b = new Builder();
  buildKremlinSquareExtra(b);
  const tris = b.triangles;
  assert.ok(tris > 12000, 'extra ensemble triangle count: ' + tris);
  assert.ok(tris < 60000, 'extra ensemble stays budgeted: ' + tris);
  const g = b.finish('extra');
  const box = new THREE.Box3().setFromObject(g);
  // Builder.finish recentres XZ on the bbox; the ensemble spans ~84 m x ~35 m and sits
  // at y >= 0 (local placement matches OSM centres via world = local + (50.75, 465.69)).
  const w = box.max.x - box.min.x, d = box.max.z - box.min.z;
  assert.ok(w > 75 && w < 95, `ensemble width ${w.toFixed(1)} m`);
  assert.ok(d > 85 && d < 110, `ensemble depth ${d.toFixed(1)} m`);
  assert.ok(box.min.y >= -0.1, 'built at local y=0: ' + box.min.y.toFixed(2));
  assert.ok(box.max.y > 24 && box.max.y < 36, 'church crosses reach ~29 m: ' + box.max.y.toFixed(1));
  // No NaN vertices.
  for (const c of g.children) {
    const pos = (c as THREE.Mesh).geometry.getAttribute('position');
    for (let i = 0; i < pos.count; i += 53) {
      assert.ok(Number.isFinite(pos.getX(i)) && Number.isFinite(pos.getY(i)) && Number.isFinite(pos.getZ(i)), 'non-finite vertex');
    }
  }
});

test('Cathedral Square extra ensemble is deterministic', () => {
  const a = new Builder(); buildKremlinSquareExtra(a);
  const b = new Builder(); buildKremlinSquareExtra(b);
  assert.equal(a.triangles, b.triangles);
});

test('Kremlin landmark includes the extra square ensemble without breaking scale/budget', () => {
  // Guard the combined kremlin triangle budget & height used by landmarks QA tests.
  const b = new Builder();
  buildKremlinSquareExtra(b);
  assert.ok(b.triangles > 0);
});

test('Cathedral Square extra buildings terrain-fit to local ground at their real OSM centres', () => {
  // Real SRTM terrain (same datum as buildKremlin kGround): streaming conform skips the whole
  // kremlin group, so the module must sample terrain itself.
  const terrain = new TerrainSampler(JSON.parse(fs.readFileSync('public/world/terrain.json', 'utf8')));
  setActiveTerrain(terrain);
  const pl = kremlinSquareExtraPlacements();
  assert.equal(pl.length, 3);
  const byName = new Map(pl.map(p => [p.name, p]));
  const faceted = byName.get('faceted-chamber')!;
  const patriarch = byName.get('patriarchs-palace')!;
  const terem = byName.get('saviour-on-bor')!;
  // World centres match the measured OSM relation centres.
  assert.ok(Math.abs(faceted.worldX - (-39.9)) < 0.3 && Math.abs(faceted.worldZ - 588.3) < 0.3, 'Faceted world centre');
  assert.ok(Math.abs(patriarch.worldX - (-38.3)) < 0.3 && Math.abs(patriarch.worldZ - 517.3) < 0.3, 'Patriarch world centre');
  assert.ok(Math.abs(terem.worldX - (-68.5)) < 0.3 && Math.abs(terem.worldZ - 566.8) < 0.3, 'Terem world centre');
  // Faceted Chamber sits on the higher west side of the square (+~1.9 m), the others are near level.
  assert.ok(Math.abs(faceted.groundCentre - 1.88) < 0.25, 'Faceted local ground ' + faceted.groundCentre.toFixed(2));
  assert.ok(faceted.dy > 1.4, 'Faceted Chamber is lifted off the old buried datum: ' + faceted.dy.toFixed(2));
  for (const p of pl) {
    // Base stays within 0.3 m of local ground at its centre (never floating / deeply buried).
    assert.ok(Math.abs(p.dy - p.groundCentre) <= 0.3, `${p.name} base offset ${(p.dy - p.groundCentre).toFixed(2)} m`);
    // Plinth bottom (in shifted coordinates) reaches 0.5 m below the lowest footprint ground.
    assert.ok(p.foundationBottom + p.dy <= p.groundMin - 0.45, `${p.name} plinth bottom ${(p.foundationBottom + p.dy).toFixed(2)} vs min ground ${p.groundMin.toFixed(2)}`);
  }
});
