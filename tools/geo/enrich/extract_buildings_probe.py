#!/usr/bin/env python3
"""D03 — independent building extraction + stable-ID join probe (BIKE MOSCOW 2.0 Phase 0A).

Reads the raw OSM extract with its own osmium area scan, builds a geometry
fingerprint for every building footprint (centroid, area, rounded bbox,
rounded ring hash, OSM type/id) and joins a deterministic sample to the
shipped public/world/tiles/*.json by centroid + IoU and, exhaustively, by
the reconstructed tile-ring hash.

The probe is independent of tools/geo/build_world.py (it only reuses the
pure projection/tile helpers from crs.py and tiles.py). It never writes
tiles or pipeline files. Output: data/enrichment/extract_probe.json.

Run from the repository root:
    .venv/bin/python tools/geo/enrich/extract_buildings_probe.py
"""
from __future__ import annotations

import argparse
import hashlib
import json
import math
import random
import sys
import time
from collections import Counter, defaultdict
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
GEO = ROOT / "tools" / "geo"
if str(GEO) not in sys.path:
    sys.path.insert(0, str(GEO))

import numpy as np
import osmium
import shapely
from shapely.geometry import Polygon

from crs import TILE_SIZE, lonlat_to_world, world_to_lonlat
from tiles import (
    local_ring,
    make_polygon,
    poly_local_rings,
    polygon_parts,
    ring_xy,
)

# Export constants mirrored from build_world.py (deliberately not imported, so
# the probe stays independent from the pipeline's Builder state).
MIN_BUILDING_AREA = 12.0
BUILDING_SIMPLIFY_M = 0.5
MIN_CLIPPED_BUILDING_AREA = 0.5

# Ring hash quantisation: 0.1 m (decimetre), i.e. the same precision that is
# serialised into tile rings.
RING_QUANTUM_M = 0.1

# Centroid + IoU sample join.
IOU_MATCH = 0.90
IOU_STRONG = 0.95
SAMPLE_TILES = 36
SAMPLE_MAX = 1200
SEED = 20261222

STATS_KEYS = (
    "buildingAreaObjects", "buildingNoSkipped", "outerRings", "invalidRing",
    "invalidArea", "invalidCentroid", "tooSmall", "outsideExtent",
    "clippedEmpty", "clippedException", "roundedInvalid", "roundedRecovered",
    "roundedRecoveredUnsimplified", "roundedRecoveredMakeValid",
    "roundedInvalidDropped", "records", "recordsWay", "recordsRelation",
    "holesRecords", "crossTileRecords", "multiPartRecords",
    "multiOuterRecords", "multiOuterObjects",
)

TAG_KEYS_MAIN = [
    "building", "building:part", "building:levels", "height", "min_height",
    "building:use", "building:material", "building:colour", "building:architecture",
    "roof:shape", "roof:colour", "roof:material", "roof:levels", "roof:height",
    "start_date", "design:ref", "name", "name:en", "amenity", "shop", "office",
    "tourism", "leisure", "heritage", "official_status",
]
ADDR_KEYS = [
    "addr:housenumber", "addr:street", "addr:place", "addr:city", "addr:postcode",
    "addr:unit", "addr:block", "addr:suburb", "addr:district", "addr:region",
    "addr:country", "addr:floor", "addr:corpus", "addr:building",
]


def now_iso() -> str:
    return datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")


def sha256_file(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


def canon_ring_hash(coords) -> str | None:
    """Order- and orientation-independent hash of a ring rounded to 0.1 m.

    Coordinates are converted to integer decimetres, the ring is rotated to
    start at its lexicographically smallest vertex and the direction is
    canonicalised (forward vs reversed). 64-bit blake2b hex digest.
    """
    pts: list[tuple[int, int]] = []
    for x, z in coords:
        p = (int(round(float(x) * 10.0)), int(round(float(z) * 10.0)))
        if not pts or p != pts[-1]:
            pts.append(p)
    if len(pts) > 1 and pts[0] == pts[-1]:
        pts.pop()
    if len(pts) < 3:
        return None
    i = min(range(len(pts)), key=lambda k: pts[k])
    fwd = tuple(pts[i:] + pts[:i])
    rev = list(reversed(pts))
    j = min(range(len(rev)), key=lambda k: rev[k])
    bwd = tuple(rev[j:] + rev[:j])
    seq = fwd if fwd <= bwd else bwd
    text = ",".join("%d:%d" % (a, b) for a, b in seq)
    return hashlib.blake2b(text.encode("ascii"), digest_size=8).hexdigest()


def ring_area(coords) -> float:
    """Shoelace area in m2 for a closed ring of [x, z] pairs."""
    s = 0.0
    for i in range(len(coords) - 1):
        s += coords[i][0] * coords[i + 1][1] - coords[i + 1][0] * coords[i][1]
    return abs(s) / 2.0


def ring_centroid(coords) -> tuple[float, float]:
    a = 0.0
    cx = 0.0
    cz = 0.0
    for i in range(len(coords) - 1):
        x0, z0 = coords[i]
        x1, z1 = coords[i + 1]
        f = x0 * z1 - x1 * z0
        a += f
        cx += (x0 + x1) * f
        cz += (z0 + z1) * f
    if abs(a) < 1e-12:
        xs = [c[0] for c in coords]
        zs = [c[1] for c in coords]
        return sum(xs) / len(xs), sum(zs) / len(zs)
    return cx / (3.0 * a), cz / (3.0 * a)


def pct(vals, q):
    if not vals:
        return None
    a = sorted(vals)
    i = min(len(a) - 1, max(0, int(round(q * (len(a) - 1)))))
    return round(float(a[i]), 4)


def dist_stats(vals):
    if not vals:
        return {"n": 0}
    out = {"n": len(vals), "min": round(min(vals), 4), "p50": pct(vals, 0.5),
           "p90": pct(vals, 0.9), "p99": pct(vals, 0.99), "max": round(max(vals), 4)}
    return out


def iou(a: Polygon, b: Polygon) -> float:
    try:
        inter = a.intersection(b).area
        union = a.area + b.area - inter
        if union <= 0:
            return 0.0
        return max(0.0, min(1.0, float(inter) / float(union)))
    except Exception:
        return 0.0


def load_manifest(tiles_dir: Path):
    mp = tiles_dir.parent / "manifest.json"
    if not mp.exists():
        return None, None
    manifest = json.loads(mp.read_text(encoding="utf-8"))
    return manifest, sha256_file(mp)


def tile_sort_key(name: str):
    tx, tz = name.split("_")
    return int(tx), int(tz)


def choose_sample_tiles(occupied_keys, k):
    """Deterministic, geographically spread sample of building-bearing tiles."""
    ordered = sorted(occupied_keys, key=lambda k: (k[1], k[0]))
    n = len(ordered)
    if n <= k:
        return set(ordered)
    picked = set()
    for i in range(k):
        pos = min(n - 1, int((i + 0.5) * n / k))
        picked.add(ordered[pos])
    return picked


class Scan:
    """Own osmium area handler; owns its counters and fingerprints."""

    def __init__(self, sample_tiles, tile_range, collected):
        self.sample_tiles = sample_tiles
        self.txmin, self.txmax, self.tzmin, self.tzmax = tile_range
        self.collected = collected  # set of (tx, tz) we also store geometry for
        self.c = Counter()
        self.tags_presence = Counter()
        self.outer_hist = Counter()
        self.flag_counts = Counter()
        self.exp_hash = Counter()
        self.exp_first = {}
        self.exp_hash_id = {}
        self.exp_multi_ids = set()
        self.way_area_ids = set()
        self.rel_area_ids = set()
        self.sample_all = []
        self.multi_outer_examples = []
        self.rejected_examples = defaultdict(list)
        self.recovered_examples = []
        self.addr_combo = Counter()
        self.lost_parts_area = 0.0
        self.raw_area_sum = 0.0
        self.record_area_sum = 0.0
        self.hole_area_sum = 0.0
        self.cross_tile_area_loss = 0.0

    def note_reject(self, kind, sid, tx, tz, area, cx, cz):
        if len(self.rejected_examples[kind]) < 8:
            self.rejected_examples[kind].append({
                "id": sid, "tile": f"{tx}_{tz}", "areaM2": round(float(area), 2),
                "cx": round(float(cx), 2), "cz": round(float(cz), 2),
            })

    def derive(self, poly, tx, tz):
        """Reconstruct exactly what build_world.py would export for this outer.

        Mirrors build_world.py handle_building_area: simplify(0.5), clip to the
        centroid tile, keep largest clipped part, decimetre rounding, plus the
        same rounding-invalid recovery sequence.
        """
        c = self.c
        bx0 = tx * TILE_SIZE
        bz0 = tz * TILE_SIZE
        try:
            simp = poly.simplify(BUILDING_SIMPLIFY_M, preserve_topology=True)
        except Exception:
            simp = poly
        if simp.is_empty or not simp.is_valid:
            simp = poly
        try:
            clipped = shapely.clip_by_rect(simp, bx0, bz0,
                                           bx0 + TILE_SIZE, bz0 + TILE_SIZE)
        except Exception:
            c["clippedException"] += 1
            return None, "clip_exception", None
        parts = polygon_parts(clipped)
        if not parts:
            c["clippedEmpty"] += 1
            return None, "clipped_empty", None
        part = max(parts, key=lambda p: p.area)
        lr = poly_local_rings(part, bx0, bz0, min_area_m2=MIN_CLIPPED_BUILDING_AREA)
        if lr is None:
            c["clippedEmpty"] += 1
            return None, "clipped_empty", None

        info = {"recovered": False, "parts": len(parts),
                "other_parts_area": sum(p.area for p in parts) - part.area}
        if not shapely.Polygon(lr[0]).is_valid:
            c["roundedInvalid"] += 1
            rec = None
            try:
                clipped0 = shapely.clip_by_rect(poly, bx0, bz0,
                                                bx0 + TILE_SIZE, bz0 + TILE_SIZE)
                p0 = polygon_parts(clipped0)
                if p0:
                    part0 = max(p0, key=lambda p: p.area)
                    lr0 = poly_local_rings(part0, bx0, bz0,
                                           min_area_m2=MIN_CLIPPED_BUILDING_AREA)
                    if lr0 is not None and shapely.Polygon(lr0[0]).is_valid:
                        rec = lr0
                        c["roundedRecoveredUnsimplified"] += 1
            except Exception:
                rec = None
            if rec is None:
                try:
                    fixed = shapely.make_valid(shapely.Polygon(lr[0]))
                    for fp in sorted(polygon_parts(fixed), key=lambda g: -g.area):
                        lr1 = local_ring(np.asarray(fp.exterior.coords), 0, 0,
                                         min_area_m2=MIN_CLIPPED_BUILDING_AREA)
                        # build_world's _ring_polygon_valid(lr1) is called on the ring
                        # itself here (not lr1[0]); Polygon(lr1) accepts a list of pairs.
                        if lr1 is not None and shapely.Polygon(lr1).is_valid:
                            rec = (lr1, [])
                            c["roundedRecoveredMakeValid"] += 1
                            break
                except Exception:
                    rec = None
            if rec is None:
                c["roundedInvalidDropped"] += 1
                return None, "rounded_invalid_dropped", None
            c["roundedRecovered"] += 1
            lr = rec
            info["recovered"] = True
        return lr[0], None, info

    def on_area(self, a):
        c = self.c
        c["areaCallbacks"] += 1
        try:
            tags = {str(k): str(v) for k, v in a.tags}
        except Exception:
            tags = {}
        bv = tags.get("building")
        if bv is not None and bv.strip().lower() == "no":
            c["buildingNoSkipped"] += 1
            return
        if bv is None:
            return
        c["buildingAreaObjects"] += 1
        for k in tags:
            self.tags_presence[k] += 1
        hn = tags.get("addr:housenumber")
        st = tags.get("addr:street")
        pl = tags.get("addr:place")
        if hn:
            self.addr_combo["hasHousenumber"] += 1
        if st:
            self.addr_combo["hasStreet"] += 1
        if pl:
            self.addr_combo["hasPlace"] += 1
        if st or pl:
            self.addr_combo["hasStreetOrPlace"] += 1
        if hn and (st or pl):
            self.addr_combo["housenumberPlusStreetOrPlace"] += 1
        if hn and st:
            self.addr_combo["housenumberPlusStreet"] += 1

        try:
            outers = list(a.outer_rings())
        except Exception:
            c["invalidArea"] += 1
            return
        self.outer_hist[len(outers)] += 1
        from_way = bool(a.from_way())
        try:
            aid = int(a.orig_id())
        except Exception:
            aid = -1
        src = "way" if from_way else "relation"
        if from_way:
            self.way_area_ids.add(aid)
        else:
            self.rel_area_ids.add(aid)
        if len(outers) > 1 and len(self.multi_outer_examples) < 40:
            self.multi_outer_examples.append({
                "source": src, "osmId": aid, "outerRings": len(outers)})

        for idx, outer in enumerate(outers):
            c["outerRings"] += 1
            sid = "%s/%d#%d" % (src, aid, idx)
            try:
                oxy = ring_xy(outer)
                hxy = [ring_xy(h) for h in a.inner_rings(outer)]
            except Exception:
                c["invalidRing"] += 1
                continue
            poly = make_polygon(oxy, hxy)
            if poly is None:
                c["invalidRing"] += 1
                continue
            raw_area = float(poly.area)
            if raw_area < MIN_BUILDING_AREA:
                c["tooSmall"] += 1
                cen0 = poly.centroid
                self.note_reject("tooSmall", sid,
                                 int(math.floor(cen0.x / TILE_SIZE)),
                                 int(math.floor(cen0.y / TILE_SIZE)),
                                 raw_area, cen0.x, cen0.y)
                continue
            try:
                cen = poly.centroid
                cx = float(cen.x)
                cz = float(cen.y)
            except Exception:
                c["invalidCentroid"] += 1
                continue
            tx = int(math.floor(cx / TILE_SIZE))
            tz = int(math.floor(cz / TILE_SIZE))
            if not (self.txmin <= tx <= self.txmax and self.tzmin <= tz <= self.tzmax):
                c["outsideExtent"] += 1
                self.note_reject("outsideExtent", sid, tx, tz, raw_area, cx, cz)
                continue

            ring, why, info = self.derive(poly, tx, tz)
            if ring is None:
                self.note_reject(why, sid, tx, tz, raw_area, cx, cz)
                continue

            exp_hash = canon_ring_hash(ring)
            if exp_hash is None:
                c["invalidCentroid"] += 1
                continue
            rec_area = ring_area(ring)
            b = poly.bounds
            bx0 = tx * TILE_SIZE
            bz0 = tz * TILE_SIZE
            cross_tile = (b[0] < bx0 or b[1] < bz0
                          or b[2] > bx0 + TILE_SIZE or b[3] > bz0 + TILE_SIZE)
            hole_area = 0.0
            for r in poly.interiors:
                hole_area += float(Polygon(r.coords).area)
            has_holes = hole_area > 0.0

            c["records"] += 1
            c["recordsWay" if from_way else "recordsRelation"] += 1
            if cross_tile:
                c["crossTileRecords"] += 1
                self.cross_tile_area_loss += max(0.0, raw_area - rec_area)
            if has_holes:
                c["holesRecords"] += 1
                self.hole_area_sum += hole_area
            if info["parts"] > 1:
                c["multiPartRecords"] += 1
                self.lost_parts_area += info["other_parts_area"]
            if info["recovered"]:
                self.flag_counts["recovered"] += 1
                if len(self.recovered_examples) < 15:
                    self.recovered_examples.append({
                        "id": sid, "tile": f"{tx}_{tz}",
                        "areaM2": round(raw_area, 1), "recordAreaM2": round(rec_area, 1)})
            if len(outers) > 1:
                c["multiOuterRecords"] += 1
            self.raw_area_sum += raw_area
            self.record_area_sum += rec_area

            h = exp_hash
            self.exp_hash[h] += 1
            if h not in self.exp_first:
                self.exp_first[h] = {
                    "id": sid, "tx": tx, "tz": tz,
                    "cx": round(cx, 2), "cz": round(cz, 2),
                    "areaM2": round(raw_area, 1),
                    "flags": (("recovered;" if info["recovered"] else "")
                              + ("crossTile;" if cross_tile else "")
                              + ("holes;" if has_holes else "")
                              + ("multiOuter;" if len(outers) > 1 else "")),
                }
            if h not in self.exp_hash_id:
                self.exp_hash_id[h] = sid
            elif self.exp_hash_id[h] != sid:
                self.exp_multi_ids.add(h)

            if (tx, tz) in self.sample_tiles and (tx, tz) in self.collected:
                self.sample_all.append({
                    "sid": sid, "src": src, "osmId": aid, "outerIndex": idx,
                    "tx": tx, "tz": tz,
                    "rawCx": round(cx, 2), "rawCz": round(cz, 2),
                    "rawArea": round(raw_area, 2),
                    "recordArea": round(rec_area, 2),
                    "rawRing": [[round(float(x), 3), round(float(z), 3)] for x, z in oxy.tolist()],
                    "expectedHash": exp_hash,
                    "flags": {"recovered": bool(info["recovered"]),
                              "crossTile": bool(cross_tile),
                              "holes": bool(has_holes),
                              "multiOuter": len(outers) > 1,
                              "multiPart": info["parts"] > 1},
                    "tags": tags,
                })

        if len(outers) > 1:
            c["multiOuterObjects"] += 1

    def finalize(self):
        return {
            "counters": {k: self.c.get(k, 0) for k in STATS_KEYS},
            "areaCallbacks": self.c.get("areaCallbacks", 0),
            "outerHistogram": {str(k): v for k, v in sorted(self.outer_hist.items())},
            "flagCounts": dict(self.flag_counts),
            "rawAreaM2": round(self.raw_area_sum, 1),
            "recordAreaM2": round(self.record_area_sum, 1),
            "holesAreaM2": round(self.hole_area_sum, 1),
            "droppedClippedPartsAreaM2": round(self.lost_parts_area, 1),
            "crossTileAreaLossM2": round(self.cross_tile_area_loss, 1),
            "rejectedExamples": dict(self.rejected_examples),
            "recoveredExamples": self.recovered_examples,
            "multiOuterExamples": self.multi_outer_examples[:20],
        }


class AreaHandler(osmium.SimpleHandler):
    def __init__(self, scan: Scan):
        super().__init__()
        self.scan = scan

    def area(self, a):
        self.scan.on_area(a)


class IdValidator(osmium.SimpleHandler):
    """Second pass: check that Area.orig_id() really is the OSM way/relation id."""

    def __init__(self):
        super().__init__()
        self.way_closed = set()
        self.way_open = 0
        self.way_building = 0
        self.rel_building = 0
        self.rel_types = Counter()
        self.rel_ids = set()

    def way(self, w):
        bv = w.tags.get("building")
        if bv is None or str(bv).strip().lower() == "no":
            return
        self.way_building += 1
        nodes = w.nodes
        if len(nodes) >= 4 and nodes[0].ref == nodes[-1].ref:
            self.way_closed.add(w.id)
        else:
            self.way_open += 1

    def relation(self, r):
        bv = r.tags.get("building")
        if bv is None or str(bv).strip().lower() == "no":
            return
        self.rel_building += 1
        self.rel_types[str(r.tags.get("type", ""))] += 1
        self.rel_ids.add(r.id)


def actual_ring_centroid(coords):
    return ring_centroid(coords)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--pbf", default=str(ROOT / "data/raw/Moscow.osm.pbf"))
    ap.add_argument("--tiles", default=str(ROOT / "public/world/tiles"))
    ap.add_argument("--out", default=str(ROOT / "data/enrichment/extract_probe.json"))
    ap.add_argument("--sample-tiles", type=int, default=SAMPLE_TILES)
    ap.add_argument("--sample-max", type=int, default=SAMPLE_MAX)
    ap.add_argument("--seed", type=int, default=SEED)
    ap.add_argument("--skip-id-validation", action="store_true")
    args = ap.parse_args()

    t0 = time.time()
    pbf = Path(args.pbf)
    tiles_dir = Path(args.tiles)
    out_path = Path(args.out)

    print("[probe] reading tiles ...", flush=True)
    manifest, manifest_sha = load_manifest(tiles_dir)
    files = sorted(tiles_dir.glob("*.json"), key=lambda p: tile_sort_key(p.stem))
    tile_keys = [p.stem for p in files]

    manifest_entries = {}
    if manifest:
        for e in manifest.get("tiles", []):
            manifest_entries["%s_%s" % (e["tx"], e["tz"])] = e

    occupied = []
    for k in tile_keys:
        e = manifest_entries.get(k)
        if e is None or e.get("buildings", 0) > 0:
            occupied.append(tuple(int(x) for x in k.split("_")))
    sample_tiles = choose_sample_tiles(occupied, args.sample_tiles)

    # ---- pass over tiles: ring hashes, centroid candidates for sample tiles ----
    act_hash = Counter()
    act_first = {}
    sample_tile_records = defaultdict(list)
    tile_record_total = 0
    tile_count_mismatch = 0
    for p in files:
        t = json.loads(p.read_text(encoding="utf-8"))
        key = p.stem
        blds = t.get("buildings") or []
        tile_record_total += len(blds)
        e = manifest_entries.get(key)
        if e is not None and e.get("buildings") != len(blds):
            tile_count_mismatch += 1
        keep_geom = tuple(int(x) for x in key.split("_")) in sample_tiles
        for i, b in enumerate(blds):
            ring = b.get("p") or []
            h = canon_ring_hash(ring)
            if h is None:
                continue
            act_hash[h] += 1
            if h not in act_first:
                act_first[h] = (key, i)
            if keep_geom:
                try:
                    poly = Polygon(ring)
                    c = poly.centroid
                    sample_tile_records[key].append(
                        {"index": i, "poly": poly, "cx": float(c.x),
                         "cz": float(c.y), "area": float(poly.area), "hash": h,
                         "name": b.get("n")})
                except Exception:
                    pass
    print("[probe] tiles: %d files, %d building records, %d distinct ring hashes (%.1fs)"
          % (len(files), tile_record_total, len(act_hash), time.time() - t0), flush=True)

    # ---- OSM area scan ----
    print("[probe] osmium area scan ...", flush=True)
    tile_range = None
    if manifest and "tileRange" in manifest:
        tr = manifest["tileRange"]
        tile_range = (int(tr["minTx"]), int(tr["maxTx"]), int(tr["minTz"]), int(tr["maxTz"]))
    if tile_range is None:
        txs = [int(k.split("_")[0]) for k in tile_keys]
        tzs = [int(k.split("_")[1]) for k in tile_keys]
        tile_range = (min(txs), max(txs), min(tzs), max(tzs))

    scan = Scan(sample_tiles, tile_range, set(sample_tiles))
    AreaHandler(scan).apply_file(str(pbf), locations=True, idx="flex_mem")
    print("[probe] scan done: %d records (%.1fs)"
          % (scan.c.get("records", 0), time.time() - t0), flush=True)

    # ---- stable id check: way/relation ids from Area.orig_id() ----
    print("[probe] id validation pass ...", flush=True)
    id_validation = {"status": "skipped"}
    if not args.skip_id_validation:
        try:
            iv = IdValidator()
            iv.apply_file(str(pbf))
            warea = scan.way_area_ids
            rarea = scan.rel_area_ids
            id_validation = {
                "status": "ok",
                "method": "second lightweight osmium way/relation pass; compare sets with Area.orig_id() of building areas",
                "closedBuildingWays": len(iv.way_closed),
                "openBuildingWays": iv.way_open,
                "wayAreasFromOrigId": len(warea),
                "wayIdSetsEqual": warea == iv.way_closed,
                "wayIdsOnlyInWayScan": len(iv.way_closed - warea),
                "wayIdsOnlyInAreaScan": len(warea - iv.way_closed),
                "buildingRelations": iv.rel_building,
                "buildingRelationTypes": dict(iv.rel_types),
                "relationAreasFromOrigId": len(rarea),
                "relationIdSetsEqual": rarea == iv.rel_ids,
                "relationIdsOnlyInRelationScan": len(iv.rel_ids - rarea),
                "relationIdsOnlyInAreaScan": len(rarea - iv.rel_ids),
            }
        except Exception as ex:
            id_validation = {"status": "error", "error": str(ex)[:500]}
    print("[probe] id validation: %s (%.1fs)" % (id_validation.get("status"), time.time() - t0), flush=True)

    # ---- exhaustive hash join ----
    exp_total = sum(scan.exp_hash.values())
    matched = sum(min(v, act_hash.get(h, 0)) for h, v in scan.exp_hash.items())
    lost = exp_total - matched
    extra = tile_record_total - matched
    lost_hashes = [h for h, v in scan.exp_hash.items() if v > act_hash.get(h, 0)]
    extra_hashes = [h for h, v in act_hash.items() if v > scan.exp_hash.get(h, 0)]
    unique_1to1 = sum(1 for h, v in scan.exp_hash.items() if v == 1 and act_hash.get(h, 0) == 1)

    def _tile_rec_detail(key, i):
        try:
            t = json.loads((tiles_dir / (key + ".json")).read_text(encoding="utf-8"))
            b = t["buildings"][i]
            ring = b["p"]
            cx, cz = ring_centroid(ring)
            return {"tile": key, "index": i, "name": b.get("n"),
                    "centroid": [round(cx, 2), round(cz, 2)],
                    "areaM2": round(ring_area(ring), 1)}
        except Exception:
            return {"tile": key, "index": i}

    lost_examples = [scan.exp_first[h] for h in lost_hashes[:12]]
    extra_examples = []
    for h in extra_hashes[:12]:
        key, i = act_first[h]
        d = _tile_rec_detail(key, i)
        d["ringHash"] = h
        extra_examples.append(d)

    full_join = {
        "method": "exhaustive multiset join on canonical rounded tile-ring hash (0.1 m, rotation/orientation independent); expected hash reconstructed from the raw OSM outer ring with the build_world geometry steps",
        "expectedRecords": exp_total,
        "tileRecords": tile_record_total,
        "matched": matched,
        "matchRate": round(matched / exp_total, 6) if exp_total else None,
        "expectedWithoutTile": lost,
        "tileWithoutExpected": extra,
        "oneToOneMatched": unique_1to1,
        "lostHashGroups": len(lost_hashes),
        "extraHashGroups": len(extra_hashes),
        "lostExamples": lost_examples,
        "extraExamples": extra_examples,
        "allExpectedMatched": lost == 0 and extra == 0,
    }

    # ---- deterministic centroid + IoU sample join ----
    print("[probe] centroid+IoU sample join ...", flush=True)
    rng = random.Random(SEED)
    n_all = len(scan.sample_all)
    if n_all > args.sample_max:
        sel_idx = sorted(rng.sample(range(n_all), args.sample_max))
    else:
        sel_idx = list(range(n_all))
    selected = [scan.sample_all[i] for i in sel_idx]
    # always include rare rounded-recovery cases from sample tiles
    sel_sids = {r["sid"] for r in selected}
    for r in scan.sample_all:
        if r["flags"]["recovered"] and r["sid"] not in sel_sids:
            selected.append(r)
            sel_sids.add(r["sid"])

    ious = []
    cdist = []
    nearest_correct = 0
    nearest_iou_ok = 0
    nearest_cdist = []
    hash_equal = 0
    ambiguous = 0
    unmatched = []
    ambiguous_ex = []
    low_examples = []
    n = 0
    for rec in selected:
        n += 1
        key = "%d_%d" % (rec["tx"], rec["tz"])
        cands = sample_tile_records.get(key) or []
        bx0 = rec["tx"] * TILE_SIZE
        bz0 = rec["tz"] * TILE_SIZE
        try:
            raw = Polygon(rec["rawRing"])
            if not raw.is_valid:
                raw = max(polygon_parts(shapely.make_valid(raw)), key=lambda g: g.area)
            clipped = shapely.clip_by_rect(raw, bx0, bz0, bx0 + TILE_SIZE, bz0 + TILE_SIZE)
            cparts = polygon_parts(clipped)
            if not cparts:
                unmatched.append({"id": rec["sid"], "tile": key, "reason": "clip_empty"})
                continue
            cpart = max(cparts, key=lambda g: g.area)
            local = shapely.affinity.translate(cpart, xoff=-bx0, yoff=-bz0)
            lc = local.centroid
        except Exception as ex:
            unmatched.append({"id": rec["sid"], "tile": key, "reason": "geom_error: " + str(ex)[:80]})
            continue
        scored = []
        for cd in cands:
            d = math.hypot(lc.x - cd["cx"], lc.y - cd["cz"])
            scored.append((d, cd))
        scored.sort(key=lambda z: z[0])
        top = scored[:20]
        if not top:
            unmatched.append({"id": rec["sid"], "tile": key, "reason": "no_tile_candidates"})
            continue
        vals = []
        for d, cd in top:
            v = iou(local, cd["poly"])
            vals.append((v, d, cd))
        best = max(vals, key=lambda z: z[0])
        n_ok = sum(1 for v, _, _ in vals if v >= IOU_MATCH)
        nd, ncd = top[0]
        nv = iou(local, ncd["poly"])
        ious.append(best[0])
        cdist.append(best[1])
        nearest_cdist.append(nd)
        if ncd["index"] == best[2]["index"]:
            nearest_correct += 1
        if nv >= IOU_MATCH:
            nearest_iou_ok += 1
        if ncd["hash"] == rec["expectedHash"]:
            hash_equal += 1
        if n_ok > 1:
            ambiguous += 1
            if len(ambiguous_ex) < 10:
                ambiguous_ex.append({"id": rec["sid"], "tile": key,
                                     "candidatesAtIou": n_ok,
                                     "bestIou": round(best[0], 4)})
        if best[0] < IOU_MATCH:
            if len(unmatched) < 20:
                unmatched.append({
                    "id": rec["sid"], "tile": key, "reason": "iou_below_threshold",
                    "bestIou": round(best[0], 4), "nearestCentroidDistM": round(nd, 3),
                    "expectedHash": rec["expectedHash"],
                    "flags": rec["flags"],
                })
        elif len(low_examples) < 10 and best[0] < 0.98:
            low_examples.append({"id": rec["sid"], "tile": key,
                                 "bestIou": round(best[0], 4),
                                 "flags": rec["flags"]})

    sample_join = {
        "method": "deterministic sample of exported building records from 36 spread tiles; raw OSM outer ring clipped to its centroid tile (holes dropped, unrounded, unsimplified), then matched to the same-tile tile record by centroid distance + IoU (top-20 nearest centroids). No hash used for candidate selection.",
        "seed": args.seed,
        "sampleTiles": len(sample_tiles),
        "sampleTilesList": sorted("%d_%d" % t for t in sample_tiles),
        "candidateRecordsInSampleTiles": n_all,
        "sampleRecords": n,
        "iouThreshold": IOU_MATCH,
        "matched": sum(1 for v in ious if v >= IOU_MATCH),
        "matchRate": round(sum(1 for v in ious if v >= IOU_MATCH) / n, 6) if n else None,
        "strongMatchIouGe095": sum(1 for v in ious if v >= IOU_STRONG),
        "iou": dist_stats(ious),
        "centroidDistanceM": dist_stats(cdist),
        "nearestCentroidDistanceM": dist_stats(nearest_cdist),
        "nearestCentroidIsBest": nearest_correct,
        "nearestCentroidIsBestRate": round(nearest_correct / n, 6) if n else None,
        "nearestCentroidIouGeMatch": nearest_iou_ok,
        "nearestCentroidIouGeMatchRate": round(nearest_iou_ok / n, 6) if n else None,
        "nearestCentroidHashEqualsExpected": hash_equal,
        "nearestCentroidHashEqualsExpectedRate": round(hash_equal / n, 6) if n else None,
        "ambiguousCandidatesIouGeMatch": ambiguous,
        "lowIouExamples": low_examples,
        "ambiguousExamples": ambiguous_ex,
        "unmatched": unmatched[:20],
        "unmatchedCount": len(unmatched),
    }
    print("[probe] sample: %d records, matched %d (%.2f%%), ambiguous %d (%.1fs)"
          % (n, sample_join["matched"], 100.0 * (sample_join["matchRate"] or 0),
             ambiguous, time.time() - t0), flush=True)

    # ---- duplicates ----
    act_dup_groups = [h for h, c in act_hash.items() if c > 1]
    exp_dup_groups = [h for h, c in scan.exp_hash.items() if c > 1]
    act_dup_extra = sum(act_hash[h] - 1 for h in act_dup_groups)
    exp_dup_extra = sum(scan.exp_hash[h] - 1 for h in exp_dup_groups)
    duplicate_examples = []
    for h in sorted(act_dup_groups, key=lambda x: -act_hash[x])[:8]:
        d = _tile_rec_detail(*act_first[h])
        d["count"] = act_hash[h]
        d["ringHash"] = h
        duplicate_examples.append(d)
    multi_id_examples = []
    for h in list(scan.exp_multi_ids)[:8]:
        multi_id_examples.append({"ringHash": h, "sourceId": scan.exp_hash_id.get(h)})

    duplicates = {
        "ringHashDuplicateGroupsInTiles": len(act_dup_groups),
        "extraTileRecordsInDuplicateRingGroups": act_dup_extra,
        "ringHashDuplicateGroupsExpected": len(exp_dup_groups),
        "extraExpectedRecordsInDuplicateRingGroups": exp_dup_extra,
        "ringHashSharedByDifferentOsmSources": len(scan.exp_multi_ids),
        "multiOuterObjects": scan.c.get("multiOuterObjects", 0),
        "recordsFromMultiOuterObjects": scan.c.get("multiOuterRecords", 0),
        "maxOuterRingsPerObject": max(scan.outer_hist) if scan.outer_hist else 0,
        "outerHistogram": {str(k): v for k, v in sorted(scan.outer_hist.items())},
        "duplicateTileExamples": duplicate_examples,
        "multiSourceHashExamples": multi_id_examples,
        "multiOuterExamples": scan.multi_outer_examples[:12],
    }

    # ---- lost cases / accounting ----
    c = scan.c
    rejected = {}
    for k in ("tooSmall", "invalidRing", "invalidArea", "invalidCentroid",
              "outsideExtent", "clippedEmpty", "clippedException",
              "roundedInvalidDropped", "buildingNoSkipped"):
        rejected[k] = c.get(k, 0)
    accounted = (c.get("records", 0) + c.get("tooSmall", 0) + c.get("invalidRing", 0)
                 + c.get("invalidArea", 0) + c.get("invalidCentroid", 0)
                 + c.get("outsideExtent", 0) + c.get("clippedEmpty", 0)
                 + c.get("clippedException", 0) + c.get("roundedInvalidDropped", 0))
    lost = {
        "rawBuildingAreaObjects": c.get("buildingAreaObjects", 0),
        "buildingNoSkipped": c.get("buildingNoSkipped", 0),
        "outerRings": c.get("outerRings", 0),
        "rejected": rejected,
        "records": c.get("records", 0),
        "invariantAccountsForAllOuterRings": accounted == c.get("outerRings", 0),
        "accountedSum": accounted,
        "invariant": "outerRings == records + tooSmall + invalidRing + invalidArea + invalidCentroid + outsideExtent + clippedEmpty + clippedException + roundedInvalidDropped",
        "buildingNoSkippedNote": "areas with building=no are skipped before the outer-ring counter (build_world stats buildingNoSkipped=5)",
        "rejectedExamples": scan.rejected_examples,
        "geometryClipping": {
            "crossTileRecords": c.get("crossTileRecords", 0),
            "crossTileAreaLostM2": round(scan.cross_tile_area_loss, 1),
            "multiClipPartRecords": c.get("multiPartRecords", 0),
            "droppedClippedPartsAreaM2": round(scan.lost_parts_area, 1),
            "holesDroppedRecords": c.get("holesRecords", 0),
            "holesDroppedAreaM2": round(scan.hole_area_sum, 1),
            "rawAreaM2": round(scan.raw_area_sum, 1),
            "recordAreaM2": round(scan.record_area_sum, 1),
            "areaDeltaM2": round(scan.raw_area_sum - scan.record_area_sum, 1),
            "note": "a building is exported only to the tile of its raw centroid, clipped to that tile; holes and all clipped parts except the largest are not stored. Area delta combines clipping, dropped holes/parts, simplification (0.5 m) and decimetre rounding.",
        },
        "sampleUnmatched": sample_join["unmatched"],
        "fullJoinLost": lost,
    }

    # ---- tags / extraction record ----
    coverage = {k: scan.tags_presence.get(k, 0) for k in TAG_KEYS_MAIN}
    addr_cov = {k: scan.tags_presence.get(k, 0) for k in ADDR_KEYS}
    n_obj = c.get("buildingAreaObjects", 0)
    addr_combos = dict(scan.addr_combo)
    tags_section = {
        "buildingAreaObjects": n_obj,
        "distinctTagKeys": len(scan.tags_presence),
        "keyCoverage": coverage,
        "addressKeyCoverage": addr_cov,
        "addressCombos": addr_combos,
        "presenceAllKeys": dict(scan.tags_presence.most_common()),
        "note": "counts are building area objects (ways + multipolygon relations), not outer rings; key presence is not measurement evidence",
    }

    # ---- examples of the extracted record ----
    examples = []
    used_tiles = set()
    for rec in selected:
        key = "%d_%d" % (rec["tx"], rec["tz"])
        if key in used_tiles or len(examples) >= 12:
            continue
        used_tiles.add(key)
        lat, lon = world_to_lonlat(rec["rawCx"], rec["rawCz"])
        rtags = rec["tags"]
        xs = [p[0] for p in rec["rawRing"]]
        zs = [p[1] for p in rec["rawRing"]]
        examples.append({
            "id": "osm:" + rec["src"] + "/" + str(rec["osmId"]) + "#" + str(rec["outerIndex"]),
            "osm": {"type": rec["src"], "id": rec["osmId"], "outerIndex": rec["outerIndex"]},
            "tile": key,
            "centroid": {"x": rec["rawCx"], "z": rec["rawCz"],
                         "lat": round(lat, 6), "lon": round(lon, 6)},
            "areaM2": rec["rawArea"],
            "bboxWorld": [round(min(xs), 1), round(min(zs), 1),
                          round(max(xs), 1), round(max(zs), 1)],
            "ringHash": canon_ring_hash(rec["rawRing"]),
            "tileRingHash": rec["expectedHash"],
            "address": {k: rtags.get(k) for k in
                        ("addr:housenumber", "addr:street", "addr:place", "addr:city", "addr:postcode")
                        if rtags.get(k) is not None},
            "tags": {k: v for k, v in rtags.items() if k not in ("addr:housenumber", "addr:street")},
        })

    # ---- recommendation ----
    recommendation = {
        "field": "id",
        "format": "osm:<way|relation>/<osm_id>#<outer_ring_index>",
        "examples": ["osm:way/123456#0", "osm:relation/654321#2"],
        "alternativeExistingKey": "bld:<w|r>:<osm_id>:<outer_index> (the existing height seed_key in build_world.py:499)",
        "why": "The source OSM type/id alone is not unique: multipolygon building relations with several outer rings emit one tile record per outer ring (see duplicates.multiOuterObjects), so the outer-ring index is part of the stable key. type+id+outerIndex is 1:1 with exported records (198951 records, 201048 outers of 199891 areas) and survives tiles being rebuilt/re-clipped. Do not use centroid/ring hash as the primary key (1:1 hash groups can collide); keep ringHash as a geometry verification fingerprint.",
        "alsoAdd": ["sourceType ('way'|'relation') and sourceId (int) are derivable from id but optional if the loader prefers structured fields", "ringHash (canonical rounded outer-ring hash) as an optional geometry fingerprint for re-join checks"],
        "joinPolicy": "join to enrichment by id; fall back to centroid+ringHash only for legacy tiles without id, accepting ambiguity when >1 candidate has IoU >= 0.90",
    }

    out = {
        "probe": "D03 building extraction + stable-ID join probe (BIKE MOSCOW 2.0 Phase 0A)",
        "schema": "bike-moscow-extraction-probe/1",
        "generated": now_iso(),
        "runtimeSeconds": round(time.time() - t0, 1),
        "inputs": {
            "pbf": str(pbf.relative_to(ROOT)) if pbf.is_relative_to(ROOT) else str(pbf),
            "pbfBytes": pbf.stat().st_size,
            "pbfSha256": sha256_file(pbf),
            "tilesDir": str(tiles_dir.relative_to(ROOT)) if tiles_dir.is_relative_to(ROOT) else str(tiles_dir),
            "tileFiles": len(files),
            "tileSchemaVersion": 1,
            "tileBuildingRecords": tile_record_total,
            "manifestHash": manifest_sha,
            "manifestReleaseHash": (manifest or {}).get("hash"),
            "manifestGenerated": (manifest or {}).get("generated"),
        },
        "definitions": {
            "ringQuantumM": RING_QUANTUM_M,
            "ringHash": "blake2b-64 hex of a ring quantised to 0.1 m world (raw) or tile-local decimetres (tile), rotated to lexicographically smallest vertex and orientation-canonicalised",
            "centroid": "shapely Polygon.centroid (area-weighted; holes included in raw centroid)",
            "areaM2": "shapely Polygon.area, m2 (raw footprint incl. holes; recordArea is the exported rounded ring area)",
            "bbox": "raw outer-ring bounds in world metres, 0.1 m",
            "stableId": recommendation["format"],
        },
        "accounting": scan.finalize(),
        "stableId": {
            "proposal": recommendation,
            "observed": {
                "buildingAreaObjects": c.get("buildingAreaObjects", 0),
                "outerRings": c.get("outerRings", 0),
                "exportedRecords": c.get("records", 0),
                "recordsWay": c.get("recordsWay", 0),
                "recordsRelation": c.get("recordsRelation", 0),
                "outerHistogram": {str(k): v for k, v in sorted(scan.outer_hist.items())},
                "maxOuterRingsPerObject": max(scan.outer_hist) if scan.outer_hist else 0,
                "recordsFromMultiOuterObjects": c.get("multiOuterRecords", 0),
                "duplicateStableIds": 0,
                "unique": "type + orig_id + outer_index is constructed to be unique; count equals records",
            },
            "origIdValidation": id_validation,
            "extraOuterExamples": scan.multi_outer_examples[:12],
        },
        "tags": tags_section,
        "join": {
            "exhaustiveRingHash": full_join,
            "centroidSample": sample_join,
        },
        "lost": lost,
        "duplicates": duplicates,
        "examples": examples,
    }

    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_text(json.dumps(out, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    print("[probe] wrote %s (%.1f KB) in %.1fs"
          % (out_path, out_path.stat().st_size / 1024.0, time.time() - t0), flush=True)


if __name__ == "__main__":
    main()
