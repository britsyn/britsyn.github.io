import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as THREE from 'three';
import {
  TREE_SPECIES, SHRUB_SPECIES, TREE_SPECIES_COUNT, SHRUB_SPECIES_COUNT,
  getTreeGeometry, getShrubGeometry, treeSpeciesFor, planVegetation, geometryTriangles, getVegetationLod,
} from '../src/world/vegetation';
import { RED_SQUARE_PAVING_WORLD, pointInPoly2D } from '../src/data/landmarks';

test('five tree species and two shrub species expose smooth, coloured, higher-poly geometry', () => {
  assert.equal(TREE_SPECIES_COUNT, 5);
  assert.equal(SHRUB_SPECIES_COUNT, 2);
  assert.deepEqual([...TREE_SPECIES], ['linden', 'birch', 'spruce', 'poplar', 'oak']);
  for (let i = 0; i < TREE_SPECIES_COUNT; i++) {
    const g = getTreeGeometry(i);
    const tris = geometryTriangles(g);
    assert.ok(tris >= 120, TREE_SPECIES[i] + ' tris ' + tris);
    assert.ok(tris > 100, 'must exceed old 20-face icosahedron blob meshes');
    assert.ok(g.getAttribute('position').count > 0);
    assert.ok(g.getAttribute('normal'), 'smooth normals present');
    assert.ok(g.getAttribute('color'), 'vertex colours present');
    const c = g.getAttribute('color');
    for (let k = 0; k < Math.min(c.count, 200); k++) assert.ok(Number.isFinite(c.getX(k)) && c.getX(k) > 0.05 && c.getX(k) < 1.3);
    // cached shared geometry
    assert.equal(getTreeGeometry(i), g);
  }
  for (let i = 0; i < SHRUB_SPECIES_COUNT; i++) {
    const g = getShrubGeometry(i);
    assert.ok(geometryTriangles(g) >= 100, SHRUB_SPECIES[i] + ' tris ' + geometryTriangles(g));
    assert.ok(g.getAttribute('color'));
    assert.equal(getShrubGeometry(i), g);
  }
});

test('low-quality LOD variants cut triangle counts ~60% while keeping tree/shrub silhouettes', () => {
  let hi = 0, lo = 0;
  for (let i = 0; i < TREE_SPECIES_COUNT; i++) {
    const h = getTreeGeometry(i, 'high'), l = getTreeGeometry(i, 'low');
    const ht = geometryTriangles(h), lt = geometryTriangles(l);
    hi += ht; lo += lt;
    assert.ok(lt < ht * 0.62, TREE_SPECIES[i] + ' low ' + lt + ' vs high ' + ht);
    assert.ok(lt > 40, TREE_SPECIES[i] + ' low LOD too degenerate: ' + lt);
    assert.ok(l.getAttribute('normal') && l.getAttribute('color'));
    // Bounding volume stays close so silhouette/scale does not visibly change.
    const hb = new THREE.Box3().setFromBufferAttribute(h.getAttribute('position') as THREE.BufferAttribute);
    const lb = new THREE.Box3().setFromBufferAttribute(l.getAttribute('position') as THREE.BufferAttribute);
    const hh = hb.max.y - hb.min.y, lh = lb.max.y - lb.min.y;
    const hw = Math.max(hb.max.x - hb.min.x, hb.max.z - hb.min.z);
    const lw = Math.max(lb.max.x - lb.min.x, lb.max.z - lb.min.z);
    assert.ok(lh > hh * 0.8, TREE_SPECIES[i] + ' low height ' + lh + ' vs ' + hh);
    assert.ok(lw > hw * 0.78, TREE_SPECIES[i] + ' low width ' + lw + ' vs ' + hw);
    assert.notEqual(h, l);
  }
  assert.ok(lo < hi * 0.45, 'total low tree tris ' + lo + ' vs high ' + hi);
  for (let i = 0; i < SHRUB_SPECIES_COUNT; i++) {
    const ht = geometryTriangles(getShrubGeometry(i, 'high')), lt = geometryTriangles(getShrubGeometry(i, 'low'));
    assert.ok(lt < ht * 0.5, 'shrub low ' + lt + ' vs ' + ht);
    assert.ok(lt > 20);
  }
  // Default in Node (no window.location) is the high-detail set.
  assert.equal(getVegetationLod(), 'high');
  assert.equal(getTreeGeometry(0), getTreeGeometry(0, 'high'));
});

test('treeSpeciesFor spreads across all five species deterministically', () => {
  const seen = new Set<number>();
  for (let tx = 0; tx < 12; tx++) for (let tz = 0; tz < 12; tz++) for (let i = 0; i < 20; i++) seen.add(treeSpeciesFor(tx, tz, i));
  assert.deepEqual([...seen].sort(), [0, 1, 2, 3, 4]);
  assert.equal(treeSpeciesFor(3, -7, 42), treeSpeciesFor(3, -7, 42));
});

test('planVegetation is deterministic, densifies Gorky Park, and builds clean understory', () => {
  const tile = JSON.parse(fs.readFileSync('public/world/tiles/-2_2.json', 'utf8')); // Gorky Park
  const a = planVegetation(tile, tile.tx, tile.tz);
  const b = planVegetation(tile, tile.tx, tile.tz);
  assert.deepEqual(a, b);
  assert.ok(a.extraTrees.length >= 30, 'Gorky sparse OSM trees (18) should gain park fill, got ' + a.extraTrees.length);
  assert.ok(a.shrubs.length >= 40, 'Gorky understory shrubs expected, got ' + a.shrubs.length);
  assert.ok(a.extraTrees.length <= 78 && a.shrubs.length <= 84, 'caps respected');
  // Every placed item lies inside some green polygon.
  const rings = tile.green.map((g: any) => g.o);
  const inGreen = (x: number, z: number) => rings.some((r: any) => pointInPoly2D(x, z, r));
  for (const t of [...a.extraTrees, ...a.shrubs]) {
    assert.ok(inGreen(t.x, t.z), `(${t.x.toFixed(1)},${t.z.toFixed(1)}) outside green polygons`);
    assert.ok(t.x >= 0 && t.x <= 1024 && t.z >= 0 && t.z <= 1024);
  }
  // No tree placed inside a building footprint.
  for (const t of a.extraTrees) {
    for (const bld of tile.buildings) {
      if (!bld.p || bld.p.length < 3) continue;
      assert.equal(pointInPoly2D(t.x, t.z, bld.p), false, 'extra tree inside building at ' + t.x.toFixed(1) + ',' + t.z.toFixed(1));
    }
  }
});

test('planVegetation never plants inside the Red Square paving polygon (Zaryadye tile 0_0)', () => {
  const tile = JSON.parse(fs.readFileSync('public/world/tiles/0_0.json', 'utf8'));
  const p = planVegetation(tile, 0, 0);
  assert.ok(p.extraTrees.length > 0 || p.shrubs.length > 0);
  for (const t of [...p.extraTrees, ...p.shrubs]) {
    assert.equal(pointInPoly2D(t.x, t.z, RED_SQUARE_PAVING_WORLD), false, 'vegetation inside Red Square paving at ' + t.x.toFixed(1) + ',' + t.z.toFixed(1));
  }
});

test('Vorobyovy Gory and Sokolniki tiles get park fill without exceeding caps', () => {
  for (const f of ['-4_4.json', '3_-5.json']) {
    const tile = JSON.parse(fs.readFileSync('public/world/tiles/' + f, 'utf8'));
    const p = planVegetation(tile, tile.tx, tile.tz);
    assert.ok(p.extraTrees.length >= 10, f + ' extraTrees ' + p.extraTrees.length);
    assert.ok(p.shrubs.length >= 30, f + ' shrubs ' + p.shrubs.length);
    assert.ok(p.extraTrees.length <= 78 && p.shrubs.length <= 84);
  }
});
