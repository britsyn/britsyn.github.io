import test from 'node:test';
import assert from 'node:assert/strict';
import { Box3 } from 'three';
import { createMsu } from '../src/world/msu.ts';
import { createSevenSisters } from '../src/world/sevenSisters.ts';
import { createLandmark } from '../src/world/landmarks.ts';
import { LANDMARKS } from '../src/data/landmarks.ts';

function scan(g: import('three').Group): { tris: number; bad: number; names: string[] } {
  let tris = 0, bad = 0; const names: string[] = [];
  g.traverse((o) => {
    const m = o as import('three').Mesh;
    if (!m.isMesh) return;
    const mat = m.material as import('three').Material; names.push(mat.name);
    const pos = m.geometry.getAttribute('position');
    tris += pos.count / 3;
    for (let i = 0; i < pos.count; i++) if (!Number.isFinite(pos.getX(i)) || !Number.isFinite(pos.getY(i)) || !Number.isFinite(pos.getZ(i))) bad++;
  });
  return { tris, bad, names };
}

test('MSU main building: detailed, deterministic, PBR-mapped and correctly scaled', () => {
  const a = createLandmark('msu', { seed: 7 });
  const b = createMsu({ seed: 7 });
  const sa = scan(a), sb = scan(b);
  assert.equal(sa.bad, 0); assert.equal(sb.bad, 0);
  assert.equal(sa.tris, sb.tris);
  assert.ok(sa.tris > 50000 && sa.tris < 130000, 'MSU tris ' + sa.tris);
  assert.ok((a.userData.height as number) > 285 && (a.userData.height as number) < 320, 'MSU height ' + a.userData.height);
  const fp = a.userData.footprint as number[];
  assert.ok(fp[0] > 170 && fp[0] < 195 && fp[1] > 230 && fp[1] < 265, 'MSU footprint ' + fp.join('x'));
  // PBR hooks + at least 8 material groups (wall, trim, white, granite, glass, warm glass, roof, gold, bronze).
  assert.ok(sa.names.includes('lm_ochre') && sa.names.includes('lm_stalinLight') && sa.names.includes('lm_window') && sa.names.includes('lm_granite'));
  assert.ok(new Set(sa.names).size >= 8, 'material groups ' + new Set(sa.names).size);
  // Model base sits at y = 0; the global landmarkFoundation module adds the terrain skirt.
  const box = new Box3().setFromObject(a);
  assert.ok(box.min.y > -0.05 && box.min.y < 0.05, 'expected architectural base at y=0, got minY ' + box.min.y);
});

test('Seven Sisters: six distinct high-fidelity silhouettes with real-world heights', () => {
  const entries = LANDMARKS.filter((l) => l.kind === 'sevenSisters');
  assert.equal(entries.length, 6);
  const seenFootprints = new Set<string>();
  const expectedHeights: Record<number, [number, number]> = {
    21: [195, 220], // Ukraina
    22: [165, 190], // Kotelnicheskaya
    23: [185, 210], // Kudrinskaya
    24: [150, 172], // Leningradskaya
    25: [162, 186], // MFA
    26: [130, 150], // Red Gates
  };
  for (const e of entries) {
    const seed = e.seed || 0; const scale = e.scale || 1;
    const g = createLandmark('sevenSisters', { seed, scale });
    const s = scan(g);
    assert.equal(s.bad, 0, e.id + ' non-finite vertex');
    assert.ok(s.tris > 22000 && s.tris < 60000, e.id + ' tris ' + s.tris);
    const h = g.userData.height as number;
    const [lo, hi] = expectedHeights[seed];
    assert.ok(h >= lo && h <= hi, `${e.id} height ${h} outside ${lo}-${hi}`);
    const fp = g.userData.footprint as number[];
    const key = fp.map((v) => Math.round(v)).join('x');
    seenFootprints.add(key);
    assert.ok(s.names.includes('lm_ochre') && s.names.includes('lm_window'));
    // deterministic
    const g2 = createSevenSisters({ seed, scale });
    assert.equal(scan(g2).tris, s.tris);
  }
  // Variants must not all share one footprint.
  assert.ok(seenFootprints.size >= 5, 'distinct footprints ' + [...seenFootprints].join(','));
});

test('MSU main building has a matching solid collider while the esplanade stays rideable', async () => {
  const { CollisionWorld } = await import('../src/gameplay/collision.ts');
  const cw = new CollisionWorld();
  // Tower, front wing and rear block are solid.
  assert.equal(cw.isBlocked(-5427.48, 5864.43, 0.48), true, 'MSU tower centre should be solid');
  assert.equal(cw.isBlocked(-5360, 5900, 0.48), true, 'east front wing should be solid');
  assert.equal(cw.isBlocked(-5427.48, 5800, 0.48), true, 'rear block should be solid');
  // The esplanade between the two front wings (local x=0, z~85) and the forecourt stay free.
  assert.equal(cw.isBlocked(-5427.48, 5950, 0.48), false, 'esplanade between front wings must stay rideable');
  assert.equal(cw.isBlocked(-5427.48, 6100, 0.48), false, 'forecourt outside the footprint must stay free');
});
