import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { buildRedSquareProps, disposeRedSquareProps, redSquarePropPlacements } from '../src/world/redSquareProps.ts';
import { TerrainSampler } from '../src/world/terrain.ts';

const terrain = new TerrainSampler({ v: 1, width: 2, height: 2, minX: -2000, maxX: 2000, minZ: -2000, maxZ: 2000, heights: [0, 0, 0, 0], base: 0, source: 'test' });

test('redSquareProps: only tile 0_0 carries the square furniture', () => {
  assert.equal(buildRedSquareProps(1, 0, terrain), null);
  assert.equal(buildRedSquareProps(0, 1, terrain), null);
  assert.equal(buildRedSquareProps(-1, -1, terrain), null);
  const group = buildRedSquareProps(0, 0, terrain);
  assert.ok(group, 'tile 0_0 must build Red Square props');
  const stats = group!.userData.redSquareProps;
  assert.ok(stats.lamps >= 15, 'expected a full lamp row, got ' + stats.lamps);
  assert.ok(stats.benches >= 4);
  assert.ok(stats.bins >= 2);
  assert.ok(stats.bollards >= 8);
  assert.ok(stats.floodlights >= 6);
  assert.equal(stats.drawCalls, 2);
  assert.equal(group!.children.length, 2);
  disposeRedSquareProps(group!);
});

test('redSquareProps: placements stay on the Red Square (tile 0_0, not inside buildings)', () => {
  const p = redSquarePropPlacements();
  const isBlocked = (x: number, z: number): boolean => (
    // Lenin Mausoleum footprint OSM bbox 138..187 x 208..254
    (x > 138 && x < 187 && z > 208 && z < 254) ||
    // St Basil's OSM bbox 332..393 x 342..398
    (x > 332 && x < 393 && z > 342 && z < 398) ||
    // Lobnoye Mesto bbox 319..332 x 279..294
    (x > 319 && x < 332 && z > 279 && z < 294)
  );
  for (const kind of ['lamps', 'benches', 'bins', 'bollards', 'floods'] as const) {
    for (const item of p[kind]) {
      assert.ok(item.x > 0 && item.x < 1024 && item.z > 0 && item.z < 1024, kind + ' outside tile 0_0');
      assert.equal(isBlocked(item.x, item.z), false, kind + ' placement overlaps a landmark at ' + item.x.toFixed(1) + ',' + item.z.toFixed(1));
    }
  }
});

test('redSquareProps: geometry is deterministic, finite and grounded on terrain', () => {
  const a = buildRedSquareProps(0, 0, terrain)!;
  const b = buildRedSquareProps(0, 0, terrain)!;
  const sum = (g: THREE.Group): { verts: number; minY: number; maxY: number; finite: boolean } => {
    let verts = 0, minY = Infinity, maxY = -Infinity, finite = true;
    g.traverse((o) => {
      const m = o as THREE.Mesh;
      if (!m.isMesh) return;
      const pos = m.geometry.getAttribute('position') as THREE.BufferAttribute;
      verts += pos.count;
      for (let i = 0; i < pos.count; i++) {
        const y = pos.getY(i);
        if (!Number.isFinite(pos.getX(i)) || !Number.isFinite(y) || !Number.isFinite(pos.getZ(i))) finite = false;
        if (y < minY) minY = y; if (y > maxY) maxY = y;
      }
    });
    return { verts, minY, maxY, finite };
  };
  const sa = sum(a), sb = sum(b);
  assert.equal(sa.finite, true);
  assert.deepEqual(sa, sb);
  assert.ok(sa.minY > -0.2, 'props must not sink below ground: ' + sa.minY);
  assert.ok(sa.maxY > 7.0 && sa.maxY < 8.0, 'lamp height expected ~7.6 m, got ' + sa.maxY);
  // A non-zero terrain lifts the props with it.
  const raised = new TerrainSampler({ v: 1, width: 2, height: 2, minX: -2000, maxX: 2000, minZ: -2000, maxZ: 2000, heights: [12, 12, 12, 12], base: 0, source: 'test' });
  const c = buildRedSquareProps(0, 0, raised)!;
  const sc = sum(c);
  assert.ok(Math.abs(sc.minY - (sa.minY + 12)) < 1e-6, 'props follow terrain height');
  disposeRedSquareProps(a); disposeRedSquareProps(b); disposeRedSquareProps(c);
});
