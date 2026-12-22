import test from 'node:test';
import assert from 'node:assert/strict';
import { getShopfrontMaterial, getBuildingTrimMaterial } from '../src/render/facadeMaterials.ts';

test('shopfront and trim materials are cached, named and safe without DOM', () => {
  for (const kind of [0, 1, 2]) {
    const a = getShopfrontMaterial(kind);
    const b = getShopfrontMaterial(kind);
    assert.equal(a, b, 'shopfront material must be cached');
    assert.equal(a.name, 'shopfront_' + kind);
    assert.ok(a.isMeshStandardMaterial);
  }
  const t = getBuildingTrimMaterial();
  assert.equal(t, getBuildingTrimMaterial());
  assert.equal(t.name, 'building_trim');
});

