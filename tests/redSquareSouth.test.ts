import { test } from 'node:test';
import assert from 'node:assert/strict';

import { createLandmark } from '../src/world/landmarks.ts';
import {
  RED_SQUARE_SOUTH_APPROX_HEIGHT,
  RED_SQUARE_SOUTH_COLLIDERS,
  RED_SQUARE_SOUTH_SITES,
  createRedSquareSouth,
  type RedSquareSouthKind,
} from '../src/world/redSquareSouth.ts';
import { CollisionWorld } from '../src/gameplay/collision.ts';
import { LANDMARKS } from '../src/data/landmarks.ts';
import { latLonToWorld } from '../src/geo/coords.ts';
import { TerrainSampler } from '../src/world/terrain.ts';
import { readFileSync } from 'node:fs';
import * as THREE from 'three';
import { groundMeshHeightAt } from '../src/world/tileGeometry.ts';
import { landmarkBaseY } from '../src/world/streaming.ts';

const KINDS: RedSquareSouthKind[] = ['leninMausoleum', 'lobnoyeMesto', 'mininPozharsky'];

test('Red Square south ensemble: all three landmarks build with real geometry', () => {
  for (const kind of KINDS) {
    const g = createLandmark(kind, { seed: 1 });
    assert.ok(g.children.length >= 3, `${kind} should have multiple material meshes`);
    const tris = g.userData.triangles as number;
    assert.ok(tris > 500, `${kind} should be detailed (got ${tris} triangles)`);
    const h = g.userData.height as number;
    assert.ok(h > 2 && h < 15, `${kind} height ${h} in metres is plausible`);
    assert.ok(Math.abs(h - RED_SQUARE_SOUTH_APPROX_HEIGHT[kind]) < 2.5, `${kind} height near metadata`);
  }
});

test('Red Square south ensemble: deterministic geometry (no RNG / clock)', () => {
  for (const kind of KINDS) {
    const a = createRedSquareSouth(kind);
    const b = createRedSquareSouth(kind);
    assert.equal(a.userData.triangles, b.userData.triangles);
    assert.deepEqual(a.userData.footprint, b.userData.footprint);
    assert.deepEqual(a.userData.height, b.userData.height);
  }
});

test('Red Square south ensemble: landmark registry places them at surveyed OSM coordinates', () => {
  const expected: Record<string, { lat: number; lon: number; heading: number }> = {
    'lenin-mausoleum': { lat: 55.75378, lon: 37.61997, heading: 2.476 },
    'lobnoye-mesto': { lat: 55.75323, lon: 37.62250, heading: -0.635 },
    'minin-pozharsky': { lat: 55.75280, lon: 37.62262, heading: -2.304 },
  };
  for (const [id, e] of Object.entries(expected)) {
    const def = LANDMARKS.find(l => l.id === id);
    assert.ok(def, `missing LANDMARKS entry ${id}`);
    assert.equal(def!.lat, e.lat);
    assert.equal(def!.lon, e.lon);
    assert.ok(Math.abs((def!.heading || 0) - e.heading) < 1e-6);
    assert.ok(typeof def!.ru === 'string' && def!.ru.length > 3, 'Cyrillic name present');
  }
});

test('Red Square south ensemble: sites match the registry entries', () => {
  assert.equal(RED_SQUARE_SOUTH_SITES.leninMausoleum.lat, 55.75378);
  assert.equal(RED_SQUARE_SOUTH_SITES.lobnoyeMesto.lon, 37.62250);
  assert.equal(RED_SQUARE_SOUTH_SITES.mininPozharsky.lat, 55.75280);
});

test('Red Square south ensemble: hard collision blocks the three objects and keeps the square ridable', () => {
  const c = new CollisionWorld();
  for (const kind of KINDS) {
    const [x, z] = latLonToWorld(RED_SQUARE_SOUTH_SITES[kind].lat, RED_SQUARE_SOUTH_SITES[kind].lon);
    assert.equal(c.isBlocked(x, z, 0.45), true, `${kind} must block the rider at its centre`);
  }
  assert.equal(RED_SQUARE_SOUTH_COLLIDERS.length, 3);
  // The Red Square start point and the open paving east of the Mausoleum stay free.
  const [sx, sz] = latLonToWorld(55.75373, 37.62076);
  assert.equal(c.isBlocked(sx, sz, 0.45), false, 'Red Square start must remain free');
  const [mx, mz] = latLonToWorld(RED_SQUARE_SOUTH_SITES.leninMausoleum.lat, RED_SQUARE_SOUTH_SITES.leninMausoleum.lon);
  assert.equal(c.isBlocked(mx + 20, mz, 0.45), false, 'paving 20 m east of the Mausoleum must be free');
  // St Basil's approach in front of the monument (5 m to its side) is not swallowed by the pedestal.
  const [px, pz] = latLonToWorld(RED_SQUARE_SOUTH_SITES.mininPozharsky.lat, RED_SQUARE_SOUTH_SITES.mininPozharsky.lon);
  assert.equal(c.isBlocked(px + 6, pz, 0.45), false, 'paving beside the Minin-Pozharsky pedestal must be free');
});

test('Red Square south ensemble: raw OSM buildings replaced by the models are skipped in collision', () => {
  // Synthetic tile containing a coarse OSM extrusion around the Mausoleum site plus a control block.
  const [mx, mz] = latLonToWorld(RED_SQUARE_SOUTH_SITES.leninMausoleum.lat, RED_SQUARE_SOUTH_SITES.leninMausoleum.lon);
  const tx = Math.floor(mx / 1024), tz = Math.floor(mz / 1024);
  const ox = tx * 1024, oz = tz * 1024;
  const raw = (x0: number, z0: number, x1: number, z1: number) => [[x0 - ox, z0 - oz], [x1 - ox, z0 - oz], [x1 - ox, z1 - oz], [x0 - ox, z1 - oz]] as [number, number][];
  const tile = {
    v: 1 as const, tx, tz, size: 1024 as const,
    buildings: [
      { p: raw(mx - 10, mz - 10, mx + 6, mz + 8), h: 26, s: 1, n: 'Мавзолей В. И. Ленина' },
      { p: raw(mx + 60, mz - 20, mx + 80, mz + 20), h: 10, s: 1, n: 'Control building' },
    ],
    roads: [], water: [], green: [],
  };
  const world = new CollisionWorld();
  world.addTile(tile, tx, tz);
  // (mx-9, mz+7) lies inside the coarse OSM box but outside the detailed model's own footprint.
  assert.equal(world.isInsideBuilding(mx - 9, mz + 7, 0.45), false, 'replaced OSM extrusion must not keep an invisible collider');
  assert.equal(world.isInsideBuilding(mx + 70, mz, 0.45), true, 'ordinary OSM buildings still collide');
});

test('Lenin Mausoleum: the «ЛЕНИН» frieze is deep-red granite, not a glowing neon sign', () => {
  const g = createLandmark('leninMausoleum', { seed: 1 });
  let found = 0;
  g.traverse((o) => {
    const mesh = o as { isMesh?: boolean; material?: { name?: string; emissiveIntensity?: number; color?: { r: number; g: number; b: number } } };
    if (!mesh.isMesh || !mesh.material || mesh.material.name !== 'rs_letterRed') return;
    found++;
    assert.ok((mesh.material.emissiveIntensity ?? 0) <= 0.2, 'inscription must not glow like a neon sign');
    assert.ok((mesh.material.color?.r ?? 0) > 0.35 && (mesh.material.color?.g ?? 1) < 0.35, 'inscription is deep red granite');
  });
  assert.ok(found >= 1, 'mausoleum exposes the red-granite inscription material');
});

test('Lenin Mausoleum: black labradorite cladding carries metre-scaled UVs for the polished-granite texture', () => {
  const g = createLandmark('leninMausoleum', { seed: 1 });
  let checked = 0;
  g.traverse((o) => {
    const mesh = o as { isMesh?: boolean; material?: { name?: string }; geometry?: { getAttribute: (n: string) => { count: number; getX: (i: number) => number; getY: (i: number) => number } | undefined } };
    if (!mesh.isMesh || !mesh.material || !mesh.geometry) return;
    if (mesh.material.name !== 'rs_blackGranite' && mesh.material.name !== 'rs_blackGraniteSoft') return;
    const uv = mesh.geometry.getAttribute('uv');
    assert.ok(uv, 'cladding mesh has UVs');
    let minU = Infinity, maxU = -Infinity, minV = Infinity, maxV = -Infinity;
    for (let i = 0; i < uv!.count; i++) { const u = uv!.getX(i), v = uv!.getY(i); if (u < minU) minU = u; if (u > maxU) maxU = u; if (v < minV) minV = v; if (v > maxV) maxV = v; }
    // The upper tiers span ~20 m wide and ~7 m tall: metre box UVs (2.4 m tile) must exceed one tile,
    // otherwise the texture would stretch as 0..1 per box face and read as a flat grey box again.
    assert.ok(maxU - minU > 3, `horizontal cladding UV span ${(maxU - minU).toFixed(2)} tiles`);
    assert.ok(maxV - minV > 2, `vertical cladding UV span ${(maxV - minV).toFixed(2)} tiles`);
    checked++;
  });
  assert.ok(checked >= 2, 'tier and column black-granite meshes inspected');
});

test('Lenin Mausoleum: labradorite and red granite are lifted and clearly separated for legibility', () => {
  const g = createLandmark('leninMausoleum', { seed: 1 });
  const mats = new Map<string, THREE.MeshStandardMaterial>();
  g.traverse((o) => {
    const m = o as THREE.Mesh; if (!m.isMesh) return;
    const mat = m.material as THREE.MeshStandardMaterial; if (mat && mat.name) mats.set(mat.name, mat);
  });
  for (const n of ['rs_blackGranite', 'rs_blackGraniteSoft', 'rs_redGranite', 'rs_redGraniteDark', 'rs_redGraniteLight']) {
    assert.ok(mats.has(n), 'missing granite material ' + n);
  }
  const lum = (m: THREE.MeshStandardMaterial): number => 0.2126 * m.color.r + 0.7152 * m.color.g + 0.0722 * m.color.b;
  const black = mats.get('rs_blackGranite')!, soft = mats.get('rs_blackGraniteSoft')!;
  const red = mats.get('rs_redGranite')!, redLight = mats.get('rs_redGraniteLight')!;
  // Labradorite is no longer a near-black silhouette: lifted albedo, cool blue cast,
  // a slightly softer column face and a shadow-side fill via emissive.
  assert.ok(lum(black) > 0.06, 'labradorite albedo lifted, got ' + lum(black).toFixed(3));
  assert.ok(black.color.b > black.color.r, 'labradorite keeps a cool blue cast');
  assert.ok(lum(soft) > lum(black), 'column faces stay slightly lighter than the pyramid');
  assert.ok(black.roughness < 0.5 && black.emissiveIntensity >= 0.6, 'polished look with lifted shadow side');
  // Red granite is clearly red and reads above the black tiers, so the stepped cornices separate.
  assert.ok(red.color.r > red.color.g * 2.5, 'red granite is saturated red');
  assert.ok(lum(red) > lum(black) * 1.4, 'red granite reads above the black labradorite');
  assert.ok(lum(redLight) > lum(red), 'highlight band is the lightest red granite');
});

test('Lobnoye Mesto and Minin-Pozharsky keep their white-stone and red-granite identities', () => {
  const lob = createLandmark('lobnoyeMesto', { seed: 1 });
  const lobMats = new Set<string>();
  lob.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) lobMats.add((m.material as THREE.Material).name); });
  for (const n of ['rs_whiteStone', 'rs_whiteStoneShade', 'rs_whiteStoneWarm']) assert.ok(lobMats.has(n), 'lobnoye white stone ' + n);
  const mon = createLandmark('mininPozharsky', { seed: 1 });
  const monMats = new Set<string>();
  mon.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) monMats.add((m.material as THREE.Material).name); });
  for (const n of ['rs_pedestalGranite', 'rs_pedestalTop', 'rs_bronze', 'rs_bronzeLight']) assert.ok(monMats.has(n), 'monument material ' + n);
});

test('Red Square south ensemble: terrain-fit foundation skirts cover the real rendered-ground drop at each site', () => {
  const terrain = new TerrainSampler(JSON.parse(readFileSync(new URL('../public/world/terrain.json', import.meta.url), 'utf8')));
  for (const kind of KINDS) {
    const g = createRedSquareSouth(kind);
    const box = new THREE.Box3().setFromObject(g);
    // Architectural base stays at y = 0; a skirt must extend at least 1 m below it.
    assert.ok(box.min.y <= -1.0, `${kind}: foundation skirt reaches ${box.min.y.toFixed(2)} m (expected <= -1)`);
    assert.ok(box.max.y > 2 && box.max.y < 15, `${kind}: architectural height ${box.max.y.toFixed(2)} m`);
    assert.ok(Math.abs((g.userData.height as number) - box.max.y) < 0.02, `${kind}: userData.height is architectural height above base`);

    // Seat the model with the live landmarkBaseY and compare its base-band vertices against the
    // rendered 64 m ground mesh, exactly as WorldStream does. The skirt must be deeper than the
    // largest remaining gap so no vertex hovers over sloped ground.
    const site = kind === 'leninMausoleum' ? RED_SQUARE_SOUTH_SITES.leninMausoleum
      : kind === 'lobnoyeMesto' ? RED_SQUARE_SOUTH_SITES.lobnoyeMesto : RED_SQUARE_SOUTH_SITES.mininPozharsky;
    const [wx, wz] = latLonToWorld(site.lat, site.lon);
    const baseY = landmarkBaseY(terrain, wx, wz, g.userData.footprint as number[], site.heading, 1, false);
    const c = Math.cos(site.heading), s = Math.sin(site.heading);
    let maxGap = -Infinity;
    g.traverse((o) => {
      const m = o as THREE.Mesh; if (!m.isMesh) return;
      const pos = m.geometry.getAttribute('position');
      for (let i = 0; i < pos.count; i++) {
        const ly = pos.getY(i); if (ly > 0.9) continue;
        const lx = pos.getX(i), lz = pos.getZ(i);
        const gh = groundMeshHeightAt(terrain, wx + lx * c + lz * s, wz - lx * s + lz * c);
        const gap = (baseY + ly) - gh;
        if (gap > maxGap) maxGap = gap;
      }
    });
    assert.ok(maxGap > 0.2, `${kind}: expected a real slope gap without a skirt (measured ${maxGap.toFixed(2)} m)`);
    assert.ok(-box.min.y > maxGap + 0.3, `${kind}: skirt depth ${(-box.min.y).toFixed(2)} m must exceed base gap ${maxGap.toFixed(2)} m`);
  }
});
