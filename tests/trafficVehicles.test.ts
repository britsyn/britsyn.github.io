import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { TrafficSystem } from '../src/world/traffic.ts';
import { TILE_SIZE } from '../src/config.ts';
import type { LoadedTile } from '../src/world/streaming.ts';

const terrain = { heightAt: () => 0 } as any;

function roadTile(tx: number, tz: number): LoadedTile {
  const roads: any[] = [];
  for (let i = 0; i < 18; i++) {
    const z = 60 + i * 45;
    roads.push({ p: [[40, z], [420, z], [820, z]], c: 2, w: 12, n: 'Synthetic avenue ' + i });
  }
  // A couple of narrower minor roads.
  roads.push({ p: [[100, 40], [100, 850]], c: 5, w: 6.5 });
  roads.push({ p: [[720, 40], [720, 850]], c: 5, w: 6.5 });
  return {
    key: tx + '_' + tz, tx, tz, loadedAt: 0,
    data: { v: 1, tx, tz, size: TILE_SIZE, roads, water: [], green: [], buildings: [] } as any,
    group: new THREE.Group(), stats: {} as any,
  };
}

function triCount(mesh: THREE.InstancedMesh): number {
  const g = mesh.geometry;
  return (g.index ? g.index.count : g.getAttribute('position').count) / 3;
}

test('traffic fleet uses four detailed vehicle types with rounded multi-segment meshes', () => {
  const scene = new THREE.Scene();
  const ts = new TrafficSystem(scene, terrain, { maxCars: 80 });
  assert.equal(ts.meshes.length, 4);
  const tris = ts.meshes.map(triCount);
  for (let i = 0; i < tris.length; i++) {
    assert.ok(tris[i] > 900, `vehicle type ${i} should be detailed, got ${tris[i]} tris`);
    assert.ok(tris[i] < 4000, `vehicle type ${i} triangle budget too high: ${tris[i]}`);
    ts.meshes[i].geometry.computeBoundingBox();
    const size = ts.meshes[i].geometry.boundingBox!.getSize(new THREE.Vector3());
    assert.ok(size.y > 1.3 && size.y < 2.6, `vehicle type ${i} height ${size.y.toFixed(2)} m`);
    assert.ok(size.z > 3.6 && size.z < 6.0, `vehicle type ${i} length ${size.z.toFixed(2)} m`);
    const pos = ts.meshes[i].geometry.getAttribute('position');
    for (let k = 0; k < pos.count; k += 37) {
      assert.ok(Number.isFinite(pos.getX(k)) && Number.isFinite(pos.getY(k)) && Number.isFinite(pos.getZ(k)));
    }
  }
  // Sedan, crossover/SUV, hatchback and van have distinct silhouettes (not one scaled box).
  const heights = ts.meshes.map(m => { m.geometry.computeBoundingBox(); return m.geometry.boundingBox!.max.y; });
  assert.ok(Math.max(...heights) - Math.min(...heights) > 0.25, 'vehicle heights should vary by type');
  ts.dispose();
});

test('traffic fleet is deterministic, capped and uses bounded per-type draw calls', () => {
  const build = (): TrafficSystem => {
    const ts = new TrafficSystem(new THREE.Scene(), terrain, { maxCars: 80 });
    ts.syncTiles([roadTile(10, 10), roadTile(11, 10)]);
    return ts;
  };
  const a = build();
  const b = build();
  assert.ok(a.getStats().cars > 20, 'expected a populated synthetic fleet, got ' + a.getStats().cars);
  assert.ok(a.getStats().cars <= 80);
  assert.equal(a.getStats().cars, b.getStats().cars);
  assert.ok(a.getStats().drawCalls >= 2 && a.getStats().drawCalls <= 4, 'draw calls ' + a.getStats().drawCalls);
  const countsA = a.meshes.map(m => m.count);
  const countsB = b.meshes.map(m => m.count);
  assert.deepEqual(countsA, countsB);
  assert.equal(countsA.reduce((s, n) => s + n, 0), a.getStats().cars);
  // At least three different vehicle types appear in a representative central fleet.
  assert.ok(countsA.filter(n => n > 0).length >= 3, 'fleet should mix vehicle types: ' + countsA.join(','));
  // Update moves cars without allocating new instance meshes and keeps counts stable.
  const beforeCounts = a.meshes.map(m => m.count);
  a.update(0.5);
  assert.deepEqual(a.meshes.map(m => m.count), beforeCounts);
  a.dispose(); b.dispose();
});
