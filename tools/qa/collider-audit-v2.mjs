#!/usr/bin/env node
// P1-01 collider audit v2 — invisible collider elimination + landmark collision reconciliation.
//
// Run from the repo root:   npx tsx tools/qa/collider-audit-v2.mjs
// Writes:                   data/qa/collider_audit_v2.json
// Exit code 0 = every check passed; 1 = at least one check failed.
//
// What this audit measures (all from the current tile files, the current visible landmark
// meshes and the current CollisionWorld; no hand-copied results):
//  1. Reproduces the 164 baseline suspects from docs/agent-reports/068-collision-detection.md
//     (raw ring centroid inside the renderer's landmark exclusion mask).
//  2. Re-runs every one of the 164 against the post-fix CollisionWorld and dispositions it.
//  3. Verifies the collision inclusion rule now equals the renderer's inclusion rule for all
//     198,951 raw building footprints.
//  4. Re-derives all 17 landmark solid masks from createLandmark() geometry and requires them
//     to equal the masks embedded in src/gameplay/collision.ts; then samples the collision
//     query against those visible masks.
//  5. Checks the adjacent water-hole fix (island centroids are dry again).

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import * as THREE from 'three';

import {
  CollisionWorld, LANDMARK_COLLIDERS, LANDMARK_SOLID_MASKS,
  circleIntersectsLandmark, circleIntersectsPolygon, pointInPolygon,
} from '../../src/gameplay/collision.ts';
import {
  LANDMARKS, EXCLUSION_CIRCLES_WORLD, KREMLIN_HULL_WORLD, isLandmarkExcluded, pointInPoly2D,
} from '../../src/data/landmarks.ts';
import { worldToLatLon } from '../../src/geo/coords.ts';
import { RIDER } from '../../src/config.ts';
import { createLandmark } from '../../src/world/landmarks.ts';

const STARTED = Date.now();
const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../..');
const TILE_DIR = path.join(ROOT, 'public/world/tiles');
const OUT = path.join(ROOT, 'data/qa/collider_audit_v2.json');
const R = RIDER.radius; // rider collision radius, 0.48 m
const TILE = 1024;

// Circle order of EXCLUSION_CIRCLES in src/data/landmarks.ts (kept explicit so a reorder there
// shows up as a failed baseline zone comparison rather than silently relabelling suspects).
const EXCLUSION_ZONE_IDS = [
  'st-basil', 'gum', 'history-museum', 'christ-saviour', 'bolshoi', 'msu', 'moscow-city',
  'vdnkh', 'ostankino', 'luzhniki', 'seven-ukraina', 'seven-kotelnicheskaya',
  'seven-kudrinskaya', 'seven-leningradskaya', 'seven-mid', 'seven-redgates',
];
// 068-collision-detection.md §2 L1: 164 suspects, 77 in the Kremlin hull, 87 in circles.
const REPORT_068 = { total: 164, kremlinHull: 77, exclusionCircles: 87 };

const round = (v, n = 2) => Math.round(v * 10 ** n) / 10 ** n;
const sha256Hex = (s) => crypto.createHash('sha256').update(s).digest('hex');
const maskHash = (m) => sha256Hex([m.id, m.x0, m.z0, m.nx, m.nz, m.runs.join(',')].join('|'));

function area2D(p) {
  let a = 0;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) a += p[j][0] * p[i][1] - p[i][0] * p[j][1];
  return Math.abs(a / 2);
}

// Mirror of cleanRing() in src/world/tileGeometry.ts (the renderer's centroid is the mean of
// this cleaned ring; collision.ts carries the same function as collisionRing()).
function cleanRing(raw) {
  const p = raw.filter((q, i) => i === 0 || Math.abs(q[0] - raw[i - 1][0]) + Math.abs(q[1] - raw[i - 1][1]) > 0.01);
  if (p.length > 2 && Math.abs(p[0][0] - p[p.length - 1][0]) + Math.abs(p[0][1] - p[p.length - 1][1]) < 0.02) p.pop();
  return p.length < 3 ? [] : p;
}

function zoneOf(x, z) {
  if (pointInPoly2D(x, z, KREMLIN_HULL_WORLD)) return 'kremlin-hull';
  for (let i = 0; i < EXCLUSION_CIRCLES_WORLD.length; i++) {
    const c = EXCLUSION_CIRCLES_WORLD[i];
    const dx = x - c.x, dz = z - c.z;
    if (dx * dx + dz * dz < c.r * c.r) return 'exclusion:' + (EXCLUSION_ZONE_IDS[i] || String(i));
  }
  return 'none';
}

// ---------------------------------------------------------------- 1. baseline reproduction

const tileFiles = fs.readdirSync(TILE_DIR).filter(f => f.endsWith('.json')).sort();
const tileExpect = new Map(); // key -> expected collider count after the render-mask fix
const suspects = [];
const cleanOnlyExcluded = [];
let totalBuildings = 0, rawExcludedTotal = 0, cleanExcludedTotal = 0, bothExcluded = 0, rawOnly = 0, cleanOnly = 0, cleanInvalid = 0;
const zoneCounts = {};

for (const file of tileFiles) {
  const tile = JSON.parse(fs.readFileSync(path.join(TILE_DIR, file), 'utf8'));
  const key = tile.tx + '_' + tile.tz;
  const ox = tile.tx * TILE, oz = tile.tz * TILE;
  let expected = 0;
  for (let i = 0; i < tile.buildings.length; i++) {
    const b = tile.buildings[i]; totalBuildings++;
    let sx = 0, sz = 0; for (const p of b.p) { sx += p[0]; sz += p[1]; }
    const rawCx = sx / b.p.length + ox, rawCz = sz / b.p.length + oz;
    const rawExcluded = isLandmarkExcluded(rawCx, rawCz);
    const ring = cleanRing(b.p); const cleanValid = ring.length >= 3;
    let cleanCx = rawCx, cleanCz = rawCz, cleanExcluded = false;
    if (cleanValid) {
      let qx = 0, qz = 0; for (const p of ring) { qx += p[0]; qz += p[1]; }
      cleanCx = qx / ring.length + ox; cleanCz = qz / ring.length + oz;
      cleanExcluded = isLandmarkExcluded(cleanCx, cleanCz);
    } else cleanInvalid++;
    if (cleanValid && !cleanExcluded) expected++;
    if (rawExcluded) rawExcludedTotal++;
    if (cleanExcluded) cleanExcludedTotal++;
    if (rawExcluded && cleanExcluded) bothExcluded++;
    if (rawExcluded && !cleanExcluded) rawOnly++;
    if (!rawExcluded && cleanExcluded) cleanOnly++;
    if (rawExcluded) {
      suspects.push({
        tile: key, buildingIndex: i, name: b.n || null, heightM: b.h ?? null,
        rawCentroid: [round(rawCx), round(rawCz)], cleanCentroid: [round(cleanCx), round(cleanCz)],
        areaM2: round(area2D(b.p), 1), zone: zoneOf(rawCx, rawCz),
        rendererSuppressed: cleanExcluded,
      });
      const z = zoneOf(rawCx, rawCz); zoneCounts[z] = (zoneCounts[z] || 0) + 1;
    } else if (cleanExcluded) {
      cleanOnlyExcluded.push({ tile: key, buildingIndex: i, name: b.n || null, cleanCentroid: [round(cleanCx), round(cleanCz)], zone: zoneOf(cleanCx, cleanCz), rendererSuppressed: true });
    }
  }
  tileExpect.set(key, expected);
}

// ---------------------------------------------------------------- 2. load the post-fix world

const world = new CollisionWorld();
for (const file of tileFiles) {
  const tile = JSON.parse(fs.readFileSync(path.join(TILE_DIR, file), 'utf8'));
  world.addTile(tile, tile.tx, tile.tz);
}

function landmarkAt(x, z, r) {
  for (const lm of LANDMARK_COLLIDERS) if (circleIntersectsLandmark(lm, x, z, r)) return lm.id;
  return null;
}
function visibleBuildingAt(x, z, r) {
  const tx0 = Math.floor((x - r) / TILE), tx1 = Math.floor((x + r) / TILE);
  const tz0 = Math.floor((z - r) / TILE), tz1 = Math.floor((z + r) / TILE);
  for (let tx = tx0; tx <= tx1; tx++) for (let tz = tz0; tz <= tz1; tz++) {
    const t = world.tiles.get(tx + '_' + tz); if (!t) continue;
    for (const b of t.buildings) {
      if (x + r < b.minX || x - r > b.maxX || z + r < b.minZ || z - r > b.maxZ) continue;
      if (circleIntersectsPolygon(x, z, r, b.p)) return tx + '_' + tz;
    }
  }
  return null;
}

const dispositionCounts = {};
const unresolved = [];
const suspectRecords = suspects.map((s, n) => {
  const [x, z] = s.rawCentroid;
  const blocked = world.isBlocked(x, z, R);
  const insideBuilding = world.isInsideBuilding(x, z, R);
  const lm = landmarkAt(x, z, R);
  const bTile = visibleBuildingAt(x, z, R);
  const water = world.isWaterAt(x, z, R) && !world.isOnBridge(x, z);
  let disposition;
  if (!s.rendererSuppressed) {
    disposition = bTile ? 'confirmed-real-visible-osm-building'
      : lm ? 'confirmed-real-visible-landmark-blocker'
      : blocked ? 'confirmed-real-other-blocker' : 'confirmed-real-not-blocked';
  } else if (lm) disposition = 'fixed-replaced-by-visible-landmark';
  else if (bTile) disposition = 'fixed-overlapping-visible-building';
  else if (water) disposition = 'fixed-water-blocker';
  else if (blocked || insideBuilding) disposition = 'UNRESOLVED-invisible-blocker';
  else disposition = 'fixed-free';
  dispositionCounts[disposition] = (dispositionCounts[disposition] || 0) + 1;
  if (disposition === 'UNRESOLVED-invisible-blocker') unresolved.push(n);
  const ll = worldToLatLon(x, z);
  return {
    suspectId: 'S' + String(n + 1).padStart(3, '0'),
    tile: s.tile, buildingIndex: s.buildingIndex, name: s.name, heightM: s.heightM,
    baselineCentroid: s.rawCentroid, cleanCentroid: s.cleanCentroid,
    latLon: [round(ll.lat, 6), round(ll.lon, 6)],
    areaM2: s.areaM2, zone: s.zone,
    baseline: s.rendererSuppressed
      ? 'renderer suppresses this footprint (clean-ring centroid is inside the landmark exclusion mask); baseline collision.ts still ingested it (068 L1 invisible collider)'
      : 'clean-ring centroid is outside the exclusion mask, so the OSM building is rendered; the raw-centroid hit is a boundary artefact and the collider is legitimate',
    rendererSuppressed: s.rendererSuppressed,
    disposition,
    postFix: {
      insideBuilding, blocked, blockedByLandmark: lm, blockedByVisibleBuildingTile: bTile, waterBlocked: water,
    },
  };
});

// ---------------------------------------------------------------- 3. render-mask vs collision inclusion

let actualColliders = 0, suppressedStillColliding = 0, expectedTotal = 0;
const tileMismatches = [];
for (const [key, expected] of tileExpect) {
  expectedTotal += expected;
  const t = world.tiles.get(key);
  const actual = t ? t.buildings.length : 0;
  actualColliders += actual;
  if (actual !== expected) tileMismatches.push({ tile: key, expected, actual });
  if (t) for (const b of t.buildings) {
    let cx = 0, cz = 0; for (const p of b.p) { cx += p[0]; cz += p[1]; }
    cx /= b.p.length; cz /= b.p.length;
    if (isLandmarkExcluded(cx, cz)) suppressedStillColliding++;
  }
}

// ---------------------------------------------------------------- 4. landmark mask reconstruction

function segInt(ax, ay, bx, by, cx, cy, dx, dy) {
  const d = (bx - ax) * (dy - cy) - (by - ay) * (dx - cx);
  if (Math.abs(d) < 1e-12) return false;
  const t = ((cx - ax) * (dy - cy) - (cy - ay) * (dx - cx)) / d;
  const u = ((cx - ax) * (by - ay) - (cy - ay) * (bx - ax)) / d;
  return t >= 0 && t <= 1 && u >= 0 && u <= 1;
}
function inTri(px, py, t) {
  const d1 = (px - t[2]) * (t[1] - t[3]) - (t[0] - t[2]) * (py - t[3]);
  const d2 = (px - t[4]) * (t[3] - t[5]) - (t[2] - t[4]) * (py - t[5]);
  const d3 = (px - t[0]) * (t[5] - t[1]) - (t[4] - t[0]) * (py - t[1]);
  return !((d1 < 0 || d2 < 0 || d3 < 0) && (d1 > 0 || d2 > 0 || d3 > 0));
}
function triCell(t, x0, z0, x1, z1) {
  for (const [px, py] of [[x0, z0], [x1, z0], [x1, z1], [x0, z1], [(x0 + x1) / 2, (z0 + z1) / 2]]) if (inTri(px, py, t)) return true;
  for (let k = 0; k < 6; k += 2) { const x = t[k], z = t[k + 1]; if (x >= x0 && x <= x1 && z >= z0 && z <= z1) return true; }
  const sh = [[x0, z0, x1, z0], [x1, z0, x1, z1], [x1, z1, x0, z1], [x0, z1, x0, z0]];
  for (let k = 0; k < 6; k += 2) {
    const ax = t[k], ay = t[k + 1], bx = t[(k + 2) % 6], by = t[(k + 3) % 6];
    for (const s of sh) if (segInt(ax, ay, bx, by, s[0], s[1], s[2], s[3])) return true;
  }
  return false;
}

const BAND = [0.5, 2.2];
function deriveLandmarkMasks() {
  const out = [];
  for (const l of LANDMARKS) {
    const g = createLandmark(l.kind, { seed: l.seed || 1, scale: l.scale || 1 });
    g.rotation.y = l.heading || 0;
    g.updateMatrixWorld(true);
    const tris = [];
    let bandTris = 0;
    const v = new THREE.Vector3();
    g.traverse((o) => {
      if (!o.isMesh) return;
      const pos = o.geometry.getAttribute('position'); const idx = o.geometry.index;
      const count = idx ? idx.count : pos.count;
      for (let i = 0; i < count; i += 3) {
        const ids = idx ? [idx.getX(i), idx.getX(i + 1), idx.getX(i + 2)] : [i, i + 1, i + 2];
        const px = []; let ymin = Infinity, ymax = -Infinity;
        for (const j of ids) { v.fromBufferAttribute(pos, j).applyMatrix4(o.matrixWorld); px.push([v.x, v.z]); ymin = Math.min(ymin, v.y); ymax = Math.max(ymax, v.y); }
        if (ymax < BAND[0] || ymin > BAND[1]) continue;
        bandTris++;
        tris.push([px[0][0], px[0][1], px[1][0], px[1][1], px[2][0], px[2][1]]);
      }
    });
    let minx = Infinity, maxx = -Infinity, minz = Infinity, maxz = -Infinity;
    for (const t of tris) for (let k = 0; k < 6; k += 2) { minx = Math.min(minx, t[k]); maxx = Math.max(maxx, t[k]); minz = Math.min(minz, t[k + 1]); maxz = Math.max(maxz, t[k + 1]); }
    const x0 = Math.floor(minx), z0 = Math.floor(minz);
    const nx = Math.ceil(maxx) - x0 + 1, nz = Math.ceil(maxz) - z0 + 1;
    const surf = new Uint8Array(nx * nz);
    for (const t of tris) {
      const bx0 = Math.max(0, Math.floor(Math.min(t[0], t[2], t[4]) - x0));
      const bx1 = Math.min(nx - 1, Math.floor(Math.max(t[0], t[2], t[4]) - x0));
      const bz0 = Math.max(0, Math.floor(Math.min(t[1], t[3], t[5]) - z0));
      const bz1 = Math.min(nz - 1, Math.floor(Math.max(t[1], t[3], t[5]) - z0));
      for (let zz = bz0; zz <= bz1; zz++) for (let xx = bx0; xx <= bx1; xx++) {
        if (surf[zz * nx + xx]) continue;
        if (triCell(t, x0 + xx, z0 + zz, x0 + xx + 1, z0 + zz + 1)) surf[zz * nx + xx] = 1;
      }
    }
    const outside = new Uint8Array(nx * nz); const q = [];
    const push = (i) => { if (!surf[i] && !outside[i]) { outside[i] = 1; q.push(i); } };
    for (let x = 0; x < nx; x++) { push(x); push((nz - 1) * nx + x); }
    for (let z = 0; z < nz; z++) { push(z * nx); push(z * nx + nx - 1); }
    for (let h = 0; h < q.length; h++) {
      const i = q[h], xx = i % nx, zz = (i / nx) | 0;
      if (xx > 0) push(i - 1); if (xx < nx - 1) push(i + 1); if (zz > 0) push(i - nx); if (zz < nz - 1) push(i + nx);
    }
    const runs = []; let solidCells = 0;
    for (let zz = 0; zz < nz; zz++) {
      let c = 0;
      while (c < nx) {
        if (outside[zz * nx + c]) { c++; continue; }
        let e = c; while (e < nx && !outside[zz * nx + e]) e++;
        runs.push(zz, c, e); solidCells += e - c; c = e;
      }
    }
    out.push({ id: l.id, kind: l.kind, x0, z0, nx, nz, runs, solidCells, bandTris, triangles: g.userData.triangles || null });
  }
  return out;
}

const derivedMasks = deriveLandmarkMasks();
const embeddedById = new Map(LANDMARK_SOLID_MASKS.map(m => [m.id, m]));
const landmarkRecords = [];
let masksMatch = 0;
const derivedDigest = sha256Hex(derivedMasks.map(maskHash).join('\n'));
const embeddedDigest = sha256Hex(LANDMARK_SOLID_MASKS.map(maskHash).join('\n'));
let sampleTotal = 0, sampleAgree = 0, falsePositive = 0, falseNegative = 0;
let centreAgree = 0, centreBlockedAtRiderRadius = 0, centreVisibleSolid = 0;
const centreFree = [], centreBlocked = [];

for (const d of derivedMasks) {
  const lm = LANDMARK_COLLIDERS.find(c => c.id === d.id);
  const emb = embeddedById.get(d.id);
  const match = !!lm && !!emb && !!lm.solid && emb.x0 === d.x0 && emb.z0 === d.z0 && emb.nx === d.nx && emb.nz === d.nz
    && JSON.stringify(emb.runs) === JSON.stringify(d.runs);
  if (match) masksMatch++;
  const centreSolid = (() => { const cx = Math.floor(lm.wx - lm.ox), cz = Math.floor(lm.wz - lm.oz); return cx >= 0 && cx < lm.nx && cz >= 0 && cz < lm.nz && lm.solid[cz * lm.nx + cx] === 1; })();
  const centreCollision = world.isInsideBuilding(lm.wx, lm.wz, 0);
  const centreCollisionR = world.isInsideBuilding(lm.wx, lm.wz, R);
  if (centreCollision === centreSolid) centreAgree++;
  if (centreSolid) centreVisibleSolid++;
  if (centreCollisionR) centreBlockedAtRiderRadius++;
  if (centreCollisionR) centreBlocked.push(d.id); else centreFree.push(d.id);

  // Deterministic sample of cell centres: collision at r=0 must equal the visible solid mask.
  const stride = Math.max(1, Math.ceil(Math.sqrt((lm.nx * lm.nz) / 1200)));
  const s = { total: 0, agree: 0, fp: 0, fn: 0 };
  for (let cz = Math.floor(stride / 2); cz < lm.nz; cz += stride) for (let cx = Math.floor(stride / 2); cx < lm.nx; cx += stride) {
    const px = lm.ox + cx + 0.5, pz = lm.oz + cz + 0.5;
    const visible = lm.solid[cz * lm.nx + cx] === 1;
    const collision = world.isInsideBuilding(px, pz, 0);
    s.total++; sampleTotal++;
    if (visible === collision) { s.agree++; sampleAgree++; }
    else if (collision && !visible) { s.fp++; falsePositive++; }
    else { s.fn++; falseNegative++; }
  }
  landmarkRecords.push({
    id: d.id, kind: d.kind, anchorTile: Math.floor(lm.wx / TILE) + '_' + Math.floor(lm.wz / TILE),
    anchorWorld: [round(lm.wx), round(lm.wz)],
    mask: { x0: d.x0, z0: d.z0, nx: d.nx, nz: d.nz, solidCells: d.solidCells, bandTriangles: d.bandTris, digest: maskHash(d) },
    embeddedMaskMatchesDerived: match,
    centre: { visibleSolid: centreSolid, collisionAtR0: centreCollision, blockedAtRiderRadius: centreCollisionR },
    sampleAgreement: s,
  });
}

// ---------------------------------------------------------------- 5. water holes

let holePolygons = 0, holeRings = 0, holeCentroidsInside = 0, holeCentroidsDry = 0, holeCentroidsStillWet = 0;
for (const t of world.tiles.values()) for (const w of t.water) {
  if (!w.h || !w.h.length) continue;
  holePolygons++;
  for (const h of w.h) {
    holeRings++;
    let cx = 0, cz = 0; for (const p of h) { cx += p[0]; cz += p[1]; }
    cx /= h.length; cz /= h.length;
    if (!pointInPolygon(cx, cz, h)) continue;
    holeCentroidsInside++;
    if (world.isWaterAt(cx, cz, 0)) holeCentroidsStillWet++; else holeCentroidsDry++;
  }
}

// ---------------------------------------------------------------- 6. verdict

const dispositionTotal = Object.values(dispositionCounts).reduce((a, b) => a + b, 0);
const checks = [
  { id: 'baseline-164-reproduced', pass: suspects.length === REPORT_068.total, detail: 'raw-centroid exclusion scan: ' + suspects.length + ' (report 068: ' + REPORT_068.total + ')' },
  { id: 'baseline-zones-match-068', pass: (zoneCounts['kremlin-hull'] || 0) === REPORT_068.kremlinHull && (suspects.length - (zoneCounts['kremlin-hull'] || 0)) === REPORT_068.exclusionCircles, detail: 'kremlin-hull ' + (zoneCounts['kremlin-hull'] || 0) + ' / circles ' + (suspects.length - (zoneCounts['kremlin-hull'] || 0)) + ' (report: 77 / 87)' },
  { id: 'all-164-suspects-dispositioned', pass: dispositionTotal === 164 && unresolved.length === 0, detail: JSON.stringify(dispositionCounts) },
  { id: 'no-unexplained-invisible-collider-in-suspects', pass: unresolved.length === 0, detail: 'unresolved=' + unresolved.length },
  { id: 'collider-inclusion-equals-render-exclusion', pass: tileMismatches.length === 0 && expectedTotal === actualColliders, detail: 'expected ' + expectedTotal + ' colliders, actual ' + actualColliders + ', tile mismatches ' + tileMismatches.length },
  { id: 'no-collider-has-a-suppressed-centroid', pass: suppressedStillColliding === 0, detail: 'colliders whose centroid is landmark-excluded: ' + suppressedStillColliding },
  { id: 'landmark-masks-match-rendered-geometry', pass: masksMatch === derivedMasks.length && derivedDigest === embeddedDigest, detail: masksMatch + '/' + derivedMasks.length + ' masks equal; derived sha256 ' + derivedDigest.slice(0, 16) },
  { id: 'landmark-mask-sample-agreement', pass: sampleTotal > 0 && falsePositive === 0 && falseNegative === 0, detail: sampleAgree + '/' + sampleTotal + ' sampled cell centres agree (fp ' + falsePositive + ', fn ' + falseNegative + ')' },
  { id: 'landmark-centres-agree-with-visible-solid', pass: centreAgree === derivedMasks.length, detail: centreAgree + '/' + derivedMasks.length + ' centres agree; blocked at r=' + R + ': ' + centreBlockedAtRiderRadius + ', free: ' + centreFree.join(',') },
  { id: 'water-hole-islands-are-dry', pass: holeCentroidsInside === 192 && holeCentroidsStillWet === 0, detail: 'hole rings ' + holeRings + ', centroids inside ring ' + holeCentroidsInside + ', dry ' + holeCentroidsDry + ', still wet ' + holeCentroidsStillWet },
];
const pass = checks.every(c => c.pass);

let gitHead = null;
try { gitHead = execFileSync('git', ['rev-parse', 'HEAD'], { cwd: ROOT, encoding: 'utf8' }).trim(); } catch { /* optional */ }
const collisionSha = sha256Hex(fs.readFileSync(path.join(ROOT, 'src/gameplay/collision.ts')));

const report = {
  audit: 'P1-01 collider-audit-v2',
  generatedAt: new Date().toISOString(),
  gitHead,
  collisionSha256: collisionSha,
  inputs: { tileDir: 'public/world/tiles', tileFiles: tileFiles.length, buildings: totalBuildings, riderRadius: R, landmarkCount: LANDMARKS.length },
  method: {
    baselineSuspect: 'raw ring centroid (mean of b.p) passes isLandmarkExcluded() — the predicate 068 used',
    rendererSuppression: 'mean of cleanRing(b.p) passes isLandmarkExcluded() — exactly what buildTileGroup()/tileGeometry.ts does',
    landmarkSolid: 'createLandmark() meshes -> triangles overlapping the y=0.5..2.2 m cyclist band -> 1 m raster -> flood-fill interiors from the bbox border -> row RLE',
    postFixQuery: 'CollisionWorld loaded with all 1404 tiles; isInsideBuilding/isBlocked evaluated at the baseline centroid with r=' + R,
  },
  baseline: {
    source: 'docs/agent-reports/068-collision-detection.md §2 L1 (164 suspects: 77 Kremlin hull, 87 circles)',
    reportClaims: REPORT_068,
    reproduced: suspects.length,
    zones: zoneCounts,
    counts: { rawExcluded: rawExcludedTotal, cleanExcluded: cleanExcludedTotal, bothExcluded, rawOnlyNowVisible: rawOnly, cleanOnlyExcludedNotInBaseline: cleanOnly, cleanInvalidRings: cleanInvalid },
    cleanOnlyExcludedNotInBaseline: cleanOnlyExcluded,
    dispositions: dispositionCounts,
    suspects: suspectRecords,
  },
  postFix: {
    collisionTiles: world.tiles.size,
    buildingColliders: actualColliders,
    buildingCollidersExpected: expectedTotal,
    removedInvisibleColliders: rawExcludedTotal - rawOnly,
    suppressedCentroidStillColliding: suppressedStillColliding,
    tileMismatches,
    unresolvedSuspectIndexes: unresolved,
  },
  landmarks: {
    count: landmarkRecords.length,
    bandMetres: BAND,
    derivedMaskDigest: derivedDigest,
    embeddedMaskDigest: embeddedDigest,
    masksMatch: masksMatch + '/' + landmarkRecords.length,
    sampleAgreement: { total: sampleTotal, agree: sampleAgree, falsePositive, falseNegative },
    centreAgreement: centreAgree + '/' + landmarkRecords.length,
    centreBlockedAtRiderRadius,
    centreFree,
    centreBlocked,
    records: landmarkRecords,
  },
  waterHoles: { holePolygons, holeRings, holeCentroidsInside, holeCentroidsDry, holeCentroidsStillWet },
  checks,
  verdict: pass ? 'PASS' : 'FAIL',
  durationMs: Date.now() - STARTED,
};

fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, JSON.stringify(report, null, 2) + '\n');

for (const c of checks) console.log((c.pass ? 'PASS ' : 'FAIL ') + c.id + ' — ' + c.detail);
console.log('verdict ' + report.verdict + '; dispositions ' + JSON.stringify(dispositionCounts));
console.log('wrote ' + path.relative(ROOT, OUT) + ' (' + (fs.statSync(OUT).size / 1024).toFixed(0) + ' KB) in ' + report.durationMs + ' ms');
process.exitCode = pass ? 0 : 1;
