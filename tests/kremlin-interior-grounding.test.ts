import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { TerrainSampler, getActiveTerrain, setActiveTerrain } from '../src/world/terrain';
import { createLandmark } from '../src/world/landmarks';

const ANCHOR_X = 34.602224, ANCHOR_Z = 465.351411;

function terrainFixture(): TerrainSampler {
  return new TerrainSampler(JSON.parse(fs.readFileSync('public/world/terrain.json', 'utf8')));
}

test('Kremlin legacy interior plaza and lawns conform to terrain on the Kremlin hill', () => {
  const prev = getActiveTerrain();
  const terrain = terrainFixture();
  setActiveTerrain(terrain);
  try {
    const tBase = terrain.heightAt(ANCHOR_X, ANCHOR_Z);
    const kremlin = createLandmark('kremlin', { seed: 2 });
    const plaza = kremlin.children.find(c => c.name === 'kremlin:lm_plaza') as any;
    assert.ok(plaza, 'plaza mesh present');
    const pos = plaza.geometry.getAttribute('position');
    assert.ok(pos.count > 1500, 'plaza should be subdivided onto the terrain, got ' + pos.count + ' verts');
    let minY = Infinity, maxY = -Infinity, maxErr = 0;
    for (let i = 0; i < pos.count; i++) {
      const lx = pos.getX(i), y = pos.getY(i), lz = pos.getZ(i);
      const expected = terrain.heightAt(ANCHOR_X + lx, ANCHOR_Z + lz) - tBase + 0.055;
      maxErr = Math.max(maxErr, Math.abs(y - expected));
      minY = Math.min(minY, y); maxY = Math.max(maxY, y);
    }
    assert.ok(maxErr < 1e-3, 'plaza vertex terrain error ' + maxErr);
    assert.ok(maxY - minY > 8, 'plaza must follow the hill relief (range ' + (maxY - minY).toFixed(2) + ' m)');

    for (const matName of ['grass', 'grassDark']) {
      const lawn = kremlin.children.find(c => c.name === 'kremlin:lm_' + matName) as any;
      assert.ok(lawn, matName + ' lawn mesh present');
      const lp = lawn.geometry.getAttribute('position');
      assert.ok(lp.count > 300, matName + ' lawn should be subdivided, got ' + lp.count);
      let mErr = 0, lmin = Infinity, lmax = -Infinity;
      for (let i = 0; i < lp.count; i++) {
        const lx = lp.getX(i), y = lp.getY(i), lz = lp.getZ(i);
        const expected = terrain.heightAt(ANCHOR_X + lx, ANCHOR_Z + lz) - tBase + 0.17;
        mErr = Math.max(mErr, Math.abs(y - expected));
        lmin = Math.min(lmin, y); lmax = Math.max(lmax, y);
      }
      assert.ok(mErr < 1e-3, matName + ' lawn terrain error ' + mErr);
      assert.ok(lmax - lmin > 0.5, matName + ' lawn should follow local slope');
    }
  } finally {
    setActiveTerrain(prev as any);
  }
});

test('Kremlin interior grounding is deterministic and falls back to flat geometry without an active terrain', () => {
  const prev = getActiveTerrain();
  const terrain = terrainFixture();
  setActiveTerrain(terrain);
  let a: Float32Array, b: Float32Array;
  try {
    const p1 = (createLandmark('kremlin', { seed: 2 }).children.find(c => c.name === 'kremlin:lm_plaza') as any).geometry.getAttribute('position').array as Float32Array;
    const p2 = (createLandmark('kremlin', { seed: 2 }).children.find(c => c.name === 'kremlin:lm_plaza') as any).geometry.getAttribute('position').array as Float32Array;
    a = p1; b = p2;
    assert.equal(p1.length, p2.length);
    assert.deepEqual(Array.from(p1), Array.from(p2));
  } finally {
    setActiveTerrain(prev as any);
  }
  // No active terrain (Node unit context): flat plaza at y=0.055, same footprint.
  setActiveTerrain(null as any);
  try {
    const k = createLandmark('kremlin', { seed: 2 });
    const pos = (k.children.find(c => c.name === 'kremlin:lm_plaza') as any).geometry.getAttribute('position');
    let minY = Infinity, maxY = -Infinity;
    for (let i = 0; i < pos.count; i++) { minY = Math.min(minY, pos.getY(i)); maxY = Math.max(maxY, pos.getY(i)); }
    assert.ok(maxY - minY < 1e-4, 'flat fallback expected without terrain, range ' + (maxY - minY));
    assert.ok(Math.abs(maxY - 0.055) < 1e-4);
  } finally {
    setActiveTerrain(prev as any);
  }
});
