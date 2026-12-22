# Agent 094 — Automated Collision Testing: bug report

Scope: `src/gameplay/collision.ts` (read-only; NOT modified). `tests/collision.test.ts` — 8 tests, all pass.

## BUG 094-01 — building circle collision leaks across a tile seam

**Severity:** low/medium, edge case in shipping data.
**Where:** `src/gameplay/collision.ts:73-90` (`tileAt` + `isInsideBuilding`).

`tileAt(x, z)` picks a single tile with `Math.floor(x / TILE_SIZE)` and
`isInsideBuilding` scans building colliders only from that tile. A collision
circle whose centre is on one side of a tile seam can therefore overlap a
building whose polygon reaches the seam from the adjacent tile, while the
collision check reports the position as free. Loading both tiles does not help:
only the centre's tile is ever scanned.

### Synthetic repro (passes as a bug demo, i.e. overlap=true, blocked=false)

```ts
const TILE = 1024, TX = 100, TZ = 100, O = TX * TILE;
const tile = { v: 1, tx: TX, tz: TZ, size: 1024, roads: [], water: [], green: [],
  buildings: [{ p: [[974,100],[1024,100],[1024,200],[974,200]], h: 10, s: 1 }] };
const empty = { v: 1, tx: TX + 1, tz: TZ, size: 1024, buildings: [], roads: [], water: [], green: [] };
const world = new CollisionWorld();
world.addTile(tile, TX, TZ);
world.addTile(empty, TX + 1, TZ); // neighbour tile is loaded too

const poly = tile.buildings[0].p.map(([x, z]) => [x + O, z + O]);
const qx = O + TILE + 0.2, qz = O + 150, r = 0.45;
circleIntersectsPolygon(qx, qz, r, poly) // true: 0.2 m overlap
world.isInsideBuilding(qx, qz, r) // false
world.isBlocked(qx, qz, r)        // false  <-- should be true
```

### Evidence in the shipped world

Scan of the 40 files in `public/world/tiles`: 491 buildings, of which 60 touch a
tile edge (local coordinate 0 or 1024); 3 of those edges also have an existing
neighbour tile file. Concrete case: tile `-19_-1.json`, building bbox
x 1014.2..1024, z 1017.3..1024, centre x 1019.1. Load `-19_-1.json` and its
neighbour `-19_0.json`, then query:

```ts
qx = -19 * 1024 + 1019.1; qz = 0.2; r = 0.45;
circleIntersectsPolygon(qx, qz, r, shiftedBuildingPolygon) // true
world.isBlocked(qx, qz, r)   // false
world.isInsideBuilding(qx, qz, r) // false
```

### Impact

At seams, the 0.45 m collision circle can clip up to its radius into a
building footprint (the centre remains outside the polygon). This weakens the
"bike never enters a building" guarantee at tile boundaries.

### Suggested fix

In `isInsideBuilding`, gather candidate tiles by iterating every tile whose
rect is within `r` of the point (e.g. tx0=floor((x-r)/TILE_SIZE) ..
floor((x+r)/TILE_SIZE), same for z) instead of only `tileAt(x, z)`, and run the
existing grid query for each loaded candidate tile. No other file was changed.

### Other checks

- 30 trials x 500 small random `slide` moves (r=0.45) against 40 random
  rectangular buildings produced 0 moves ending at a blocked position.
- pointInPolygon, circleIntersectsPolygon, addTile grid indexing, inside/outside
  isBlocked, edge sliding, water blocking vs. b:1 bridge, findNearestFree and
  removeTile are covered by passing tests in `tests/collision.test.ts`.

Reproduced 2026-12-22. No changes to `src/gameplay/collision.ts`.
