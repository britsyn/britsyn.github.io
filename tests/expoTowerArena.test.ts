import test from 'node:test';
import assert from 'node:assert/strict';

import { createVdnkhArch, createOstankinoTower, createLuzhnikiArena } from '../src/world/expoTowerArena.ts';
import { createLandmark } from '../src/world/landmarks.ts';
import { LANDMARKS, LANDMARK_COLLIDERS } from '../src/data/landmarks.ts';
import { latLonToWorld } from '../src/geo/coords.ts';
import { CollisionWorld, pointInPolygon } from '../src/gameplay/collision.ts';
import type * as THREE from 'three';

function bounds(g: THREE.Group): { minY: number; maxY: number; minX: number; maxX: number; minZ: number; maxZ: number; verts: number; finite: boolean; checksum: number; tris: number } {
  let minY = Infinity, maxY = -Infinity, minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
  let verts = 0, finite = true, checksum = 0, tris = 0;
  for (const child of g.children) {
    const mesh = child as THREE.Mesh;
    const pos = mesh.geometry.getAttribute('position');
    const uv = mesh.geometry.getAttribute('uv');
    assert.ok(pos && pos.count > 0, 'mesh without positions: ' + mesh.name);
    assert.ok(uv, 'mesh without UVs: ' + mesh.name);
    assert.ok(mesh.geometry.getAttribute('normal'), 'mesh without normals');
    tris += pos.count / 3;
    verts += pos.count;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
      if (!Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(z)) finite = false;
      if (x < minX) minX = x; if (x > maxX) maxX = x;
      if (y < minY) minY = y; if (y > maxY) maxY = y;
      if (z < minZ) minZ = z; if (z > maxZ) maxZ = z;
      if (i % 211 === 0) checksum += x * 0.37 + y * 0.91 + z * 0.53;
    }
  }
  return { minY, maxY, minX, maxX, minZ, maxZ, verts, finite, checksum, tris };
}

test('VDNKh main entrance arch: high-poly, grounded, deterministic, real anchor/heading', () => {
  const a = createVdnkhArch({ seed: 9 });
  const b = createVdnkhArch({ seed: 9 });
  const A = bounds(a), B = bounds(b);
  assert.equal(A.finite, true, 'finite vertices');
  assert.equal(A.tris, B.tris, 'deterministic tri count');
  assert.ok(Math.abs(A.checksum - B.checksum) < 1e-6, 'deterministic geometry');
  assert.ok(A.tris > 15000, 'vdnkh tris ' + A.tris);
  const worldTop = A.maxY * a.scale.y;
  assert.ok(worldTop > 30 && worldTop < 50, 'world height ' + worldTop);
  assert.ok(A.maxX - A.minX > 50, 'width ' + (A.maxX - A.minX));
  // terrace/forecourt elements are recessed 0.55 m below the datum so every base-band vertex hugs the slope
  assert.ok(A.minY > -0.8 && A.minY < 0.2, 'base datum with buried recess: ' + A.minY);
  // anchor sits at the OSM arch centroid, front faces SE (heading 0.78)
  const def = LANDMARKS.find((l) => l.kind === 'vdnkh')!;
  const [x, z] = latLonToWorld(def.lat, def.lon);
  assert.ok(Math.hypot(x - 1270.8, z - (-7836.6)) < 2, 'anchor ' + x.toFixed(1) + ',' + z.toFixed(1));
  assert.ok(Math.abs((def.heading || 0) - 0.78) < 0.03, 'heading ' + def.heading);
  // lm_* materials (photo-PBR pass picks them up)
  const names = a.children.map((c) => (c as THREE.Mesh).material.name);
  assert.ok(names.filter((n) => n.startsWith('lm_')).length >= 10, 'lm_* materials present');
});

test('Ostankino Tower: 540 m silhouette, ribbed concrete base, decks and mast, deterministic', () => {
  const a = createOstankinoTower({ seed: 10 });
  const b = createOstankinoTower({ seed: 10 });
  const A = bounds(a), B = bounds(b);
  assert.equal(A.finite, true);
  assert.ok(Math.abs(A.checksum - B.checksum) < 1e-6, 'deterministic');
  assert.ok(A.tris > 12000, 'ostankino tris ' + A.tris);
  assert.ok(A.maxY > 535 && A.maxY < 548, 'height ' + A.maxY);
  assert.ok(A.minY > -0.6 && A.minY < 0.6, 'grounded base ' + A.minY);
  const width = Math.max(A.maxX - A.minX, A.maxZ - A.minZ);
  assert.ok(width > 60 && width < 85, 'base footprint width ' + width);
  // the deck bulge (r ~ 12.5 m) must exist around y 327-362
  let deckVerts = 0;
  for (const child of a.children) {
    const p = (child as THREE.Mesh).geometry.getAttribute('position');
    for (let i = 0; i < p.count; i++) {
      const y = p.getY(i);
      if (y > 330 && y < 360) { const r = Math.hypot(p.getX(i), p.getZ(i)); if (r > 9 && r < 14.5) deckVerts++; }
    }
  }
  assert.ok(deckVerts > 400, 'observation deck geometry verts ' + deckVerts);
  // anchor is the OSM tower centroid
  const def = LANDMARKS.find((l) => l.kind === 'ostankino')!;
  const [x, z] = latLonToWorld(def.lat, def.lon);
  assert.ok(Math.hypot(x - (-352.3), z - (-7107.6)) < 2, 'anchor ' + x.toFixed(1) + ',' + z.toFixed(1));
});

test('Luzhniki Stadium: elliptical bowl, colonnade, deep retaining plinth, noConform', () => {
  const a = createLuzhnikiArena({ seed: 11 });
  const b = createLuzhnikiArena({ seed: 11 });
  const A = bounds(a), B = bounds(b);
  assert.equal(A.finite, true);
  assert.ok(Math.abs(A.checksum - B.checksum) < 1e-6, 'deterministic');
  assert.ok(A.tris > 25000, 'luzhniki tris ' + A.tris);
  assert.ok(A.maxY > 55 && A.maxY < 70, 'roof/pylon height ' + A.maxY);
  assert.ok(A.minY < -15 && A.minY > -22, 'retaining plinth reaches the downhill slope: ' + A.minY);
  const w = A.maxX - A.minX, d = A.maxZ - A.minZ;
  assert.ok(w > 270 && w < 320, 'width ' + w);
  assert.ok(d > 235 && d < 285, 'depth ' + d);
  assert.equal(a.userData.noConform, true, 'Luzhniki embeds its own plinth; global conform must skip it');
  assert.equal(a.userData.kind, 'luzhniki');
  // pitch + bowl exist inside the roof opening
  let inner = 0;
  for (const child of a.children) {
    const p = (child as THREE.Mesh).geometry.getAttribute('position');
    for (let i = 0; i < p.count; i++) {
      if (Math.abs(p.getX(i)) < 45 && Math.abs(p.getZ(i)) < 30 && p.getY(i) < 2) inner++;
    }
  }
  assert.ok(inner > 50, 'pitch geometry inside bowl: ' + inner);
  // stadium collider blocks the centre and stays clear outside the footprint
  const def = LANDMARKS.find((l) => l.kind === 'luzhniki')!;
  const [x, z] = latLonToWorld(def.lat, def.lon);
  assert.ok(Math.hypot(x - (-3975.2), z - 4454.5) < 3);
  const cw = new CollisionWorld();
  assert.equal(cw.isInsideBuilding(x, z, 0.4), true, 'stadium centre solid');
  assert.equal(cw.isInsideBuilding(x + 142, z, 0.4), true, 'stadium rim solid');
  assert.equal(cw.isInsideBuilding(x + 320, z, 0.4), false, 'outside stadium clear');
  const stadiumPoly = LANDMARK_COLLIDERS.find((p) => p.some(([px, pz]) => Math.abs(px - (-3975.2 - 144)) < 0.5 && Math.abs(pz - 4454.5) < 1));
  assert.ok(stadiumPoly, 'stadium collider present');
  assert.equal(pointInPolygon(x, z, stadiumPoly!), true);
});

test('createLandmark dispatches the three rebuilds and exposes height/footprint metadata', () => {
  for (const kind of ['vdnkh', 'ostankino', 'luzhniki'] as const) {
    const g = createLandmark(kind, { seed: 9 });
    assert.equal(g.userData.kind, kind);
    assert.ok((g.userData.height as number) > 30, kind + ' height');
    const fp = g.userData.footprint as number[];
    assert.ok(fp[0] > 40 && fp[1] > 40, kind + ' footprint ' + fp.join('x'));
    assert.ok((g.userData.triangles as number) > 10000, kind + ' tris');
  }
});
