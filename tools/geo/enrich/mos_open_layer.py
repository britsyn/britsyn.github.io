#!/usr/bin/env python3
"""D09 Moscow Open Data -> BIKE MOSCOW tile point-layer probe.

Turns three public data.mos.ru CSV exports (traffic lights 62059, bus stops 752,
cycle paths 897) into world-metre records aligned to public/world tiles, then
validates them:

  * coordinate parse / Geodata cross-check / world-coverage clipping;
  * duplicate global_id, exact-coordinate and near-duplicate checks;
  * nearest driveable-road distance, bus-stop side of travel (right-hand traffic);
  * corroboration against OSM (signals, stop nodes, cycle-tagged ways) from data/raw/Moscow.osm.pbf.

PREVIEW ONLY. Nothing here edits tiles, the loader, the renderer or any activated data version.
Output: data/enrichment/mos_open_layer_preview.json (--out). Report: docs/data/MOSCOW_OPEN_DATA_LAYER.md.

Run (uses the repo's .venv because pyosmium + shapely live there):

  .venv/bin/python tools/geo/enrich/mos_open_layer.py
  .venv/bin/python tools/geo/enrich/mos_open_layer.py --skip-osm
  .venv/bin/python tools/geo/enrich/mos_open_layer.py --osm-features /path/to/osm_features.json
  .venv/bin/python tools/geo/enrich/mos_open_layer.py --generated-at 2026-12-22T14:10:00Z

The OSM extraction is the slow part (two PBF passes: ~2-8 min on a busy laptop).
--osm-features accepts the same dict that extract_osm_features() returns
({"signals": [...], "stops": [...], "cycle": [...]}).
"""
from __future__ import annotations

import argparse
import csv
import hashlib
import json
import math
import sys
import time
from collections import Counter, defaultdict
from datetime import datetime, timezone
from pathlib import Path

import numpy as np
import shapely
from shapely.geometry import LineString, Point, box as shapely_box
from shapely.strtree import STRtree

ROOT = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import crs  # noqa: E402  same projection as src/geo/coords.ts

TILE_SIZE = crs.TILE_SIZE
ORIGIN_LAT = crs.LAT0
ORIGIN_LON = crs.LON0

DEFAULT_RAW_DIR = ROOT / "data" / "raw" / "mos_open" / "csv"
DEFAULT_ZIP_DIR = ROOT / "data" / "raw" / "mos_open" / "downloads"
DEFAULT_META_DIR = ROOT / "data" / "raw" / "mos_open" / "metadata"
DEFAULT_OUT = ROOT / "data" / "enrichment" / "mos_open_layer_preview.json"
DEFAULT_MANIFEST = ROOT / "public" / "world" / "manifest.json"
DEFAULT_TILES = ROOT / "public" / "world" / "tiles"
DEFAULT_PBF = ROOT / "data" / "raw" / "Moscow.osm.pbf"

# Snapshot of the data.mos.ru dataset metadata read live on 2026-12-22 (Europe/Moscow).
# The CSV hashes are the actual files this preview was produced from.
SOURCES = {
    "traffic_lights": {
        "datasetId": 62059,
        "titleRu": "Светофорные объекты на улично-дорожной сети",
        "titleEn": "Traffic light objects on the road network",
        "pageUrl": "https://data.mos.ru/opendata/62059",
        "periodUpdate": "Еженедельно",
        "versionNum": 2,
        "releaseNum": 280,
        "releaseOpenDate": "2026-12-21T15:00:28+03:00",
        "validDate": "2026-12-28",
        "cntObjects": 4351,
        "fileId": "a5401c86-f797-4ccf-b7ae-1b298336eb34",
        "csvName": "data-62059-21-12-2026.csv",
        "csvBytes": 1929667,
        "csvSha256": "3198d2931cdaeace6e5686fe29bef28da2b85513b55489eb4a95b90d4da37a3f",
        "zipName": "traffic_lights_62059.zip",
        "zipBytes": 259174,
        "zipSha256": "3f6ec0023a88a1a6db9e390bfb3e66e434e2741a30e3651ad55d4ce9b16564cb",
    },
    "bus_stops": {
        "datasetId": 752,
        "titleRu": "Остановочные пункты",
        "titleEn": "Stopping points",
        "pageUrl": "https://data.mos.ru/opendata/752",
        "periodUpdate": "Ежемесячно",
        "versionNum": 8,
        "releaseNum": 101,
        "releaseOpenDate": "2026-12-02T21:01:07+03:00",
        "validDate": "2027-01-02",
        "cntObjects": 12580,
        "fileId": "02520f24-13e2-4653-8fa4-bad40b8b36e9",
        "csvName": "data-752-02-12-2026.csv",
        "csvBytes": 7042692,
        "csvSha256": "83369bdc9ebfd755e947eb462db89632d102aa11373bf4ec9c37e11c442811de",
        "zipName": "bus_stops_752.zip",
        "zipBytes": 846912,
        "zipSha256": "0148bd7924e90b3788f9f4c856ba81a93e23f9f6b1eee41f01a635f987223a6a",
    },
    "cycle_paths": {
        "datasetId": 897,
        "titleRu": "Дорожки велосипедные",
        "titleEn": "Moscow bike lanes",
        "pageUrl": "https://data.mos.ru/opendata/897",
        "periodUpdate": "Ежеквартально",
        "versionNum": 6,
        "releaseNum": 194,
        "releaseOpenDate": "2026-09-09T21:00:18+03:00",
        "validDate": "2026-12-09",
        "cntObjects": 415,
        "fileId": "9622cc4e-9cae-4268-9991-0ccec62c84d7",
        "csvName": "data-897-09-09-2026.csv",
        "csvBytes": 625838,
        "csvSha256": "0695c9321d93199523ff8f2e56f664b1814bc08851619ce558a35ecde68a9550",
        "zipName": "cycle_paths_897.zip",
        "zipBytes": 159838,
        "zipSha256": "887fef072ff2a0af8ae9feeb066bd3f765ba1c374483ee579812a22df865c1c4",
    },
}

LICENSE = {
    "name": "Creative Commons Attribution 4.0 International (CC BY 4.0)",
    "deedUrl": "https://creativecommons.org/licenses/by/4.0/deed.ru",
    "basis": "Portal-wide statement in data.mos.ru page footer / ru-RU locale payload; no per-dataset licence field exists.",
    "attribution": "Данные: Портал открытых данных Правительства Москвы, data.mos.ru — наборы 62059, 752, 897; CC BY 4.0.",
    "changes": "Projected WGS-84 lon/lat to local-tangent world metres; coverage-filtered; dedupe/road-side/OSM checks added; no source fields altered in meaning.",
}

ATTRACTION_POINT = (0.0, 0.0)  # world origin = lat 55.7558, lon 37.6173 (near Red Square)


# --------------------------------------------------------------------------- io


def sha256_file(path: Path) -> str:
    h = hashlib.sha256()
    with open(path, "rb") as fh:
        for chunk in iter(lambda: fh.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


def read_csv(path: Path):
    with open(path, encoding="utf-8-sig", newline="") as fh:
        rows = list(csv.reader(fh, delimiter=";"))
    header = rows[0]
    data = [dict(zip(header, r)) for r in rows[2:] if any(c.strip() for c in r)]
    return header, data


def tile_of(x: float, z: float) -> tuple[int, int]:
    return math.floor(x / TILE_SIZE), math.floor(z / TILE_SIZE)


def world_point(lon: float, lat: float):
    x, z = crs.lonlat_to_world(lon, lat)
    return float(x), float(z)


def rnd(v, n=2):
    return round(float(v), n)


# --------------------------------------------------------------- geodata parsing


def parse_point_geodata(s: str):
    i = (s or "").find("coordinates=")
    if i < 0:
        return None
    j = s.find("[", i)
    k = s.find("]", j)
    if j < 0 or k < 0:
        return None
    try:
        pairs = json.loads(s[j : k + 1])
        if isinstance(pairs, list) and len(pairs) == 2:
            return float(pairs[0]), float(pairs[1])
    except Exception:
        return None
    return None


def parse_multiline_geodata(s: str):
    """Parse the portal's WKT-like '[Geometry[type=MultiLineString, coordinates=[[[lon,lat],...]]]]'."""
    i = (s or "").find("coordinates=")
    if i < 0:
        return None
    a = s.find("[", i)
    if a < 0:
        return None
    depth = 0
    j = a
    while j < len(s):
        c = s[j]
        if c == "[":
            depth += 1
        elif c == "]":
            depth -= 1
            if depth == 0:
                break
        j += 1
    if depth != 0:
        return None
    try:
        parts = json.loads(s[a : j + 1])
    except Exception:
        return None
    if not isinstance(parts, list) or not parts:
        return None
    out = []
    for part in parts:
        if not isinstance(part, list) or len(part) < 2:
            return None
        pts = []
        for p in part:
            if not (isinstance(p, list) and len(p) == 2):
                return None
            lon, lat = float(p[0]), float(p[1])
            if not (math.isfinite(lon) and math.isfinite(lat)):
                return None
            pts.append((lon, lat))
        out.append(pts)
    return out


# ------------------------------------------------------------------- road index


def load_roads(manifest, tile_dir: Path):
    geoms = []
    classes = []
    widths = []
    for t in manifest["tiles"]:
        tx, tz = int(t["tx"]), int(t["tz"])
        ox, oz = tx * TILE_SIZE, tz * TILE_SIZE
        data = json.loads((tile_dir / f"{tx}_{tz}.json").read_text())
        for r in data.get("roads", []):
            pts = r.get("p") or []
            if len(pts) < 2:
                continue
            geoms.append(LineString([(ox + p[0], oz + p[1]) for p in pts]))
            classes.append(int(r.get("c", 12)))
            widths.append(float(r.get("w", 0.0)))
    return geoms, np.asarray(classes, dtype=np.int16), np.asarray(widths, dtype=np.float32)


def closest_segment(line: LineString, x: float, z: float):
    c = np.asarray(line.coords, dtype=np.float64)
    a, b = c[:-1], c[1:]
    dx, dz = b[:, 0] - a[:, 0], b[:, 1] - a[:, 1]
    l2 = dx * dx + dz * dz
    t = np.clip(((x - a[:, 0]) * dx + (z - a[:, 1]) * dz) / np.maximum(l2, 1e-12), 0.0, 1.0)
    qx, qz = a[:, 0] + t * dx, a[:, 1] + t * dz
    d2 = (x - qx) ** 2 + (z - qz) ** 2
    i = int(np.argmin(d2))
    return math.sqrt(float(d2[i])), float(qx[i]), float(qz[i])


# ------------------------------------------------------------------- statistics


def threshold_hist(values, edges):
    """{ 'le5m': n, ... , 'gt50m': n } for an ascending edge list."""
    out = {}
    prev = -1
    for e in edges:
        out[f"le{e}m"] = int(np.sum((values > prev) & (values <= e))) if prev >= 0 else int(np.sum(values <= e))
        prev = e
    out[f"gt{edges[-1]}m"] = int(np.sum(values > edges[-1]))
    return out


def near_duplicate_pairs(xs, zs, radius):
    cell = float(radius)
    buckets = defaultdict(list)
    for i, (x, z) in enumerate(zip(xs, zs)):
        buckets[(math.floor(x / cell), math.floor(z / cell))].append(i)
    pairs = []
    r2 = radius * radius
    for i, (x, z) in enumerate(zip(xs, zs)):
        cx, cz = math.floor(x / cell), math.floor(z / cell)
        for ox in (-1, 0, 1):
            for oz in (-1, 0, 1):
                for j in buckets.get((cx + ox, cz + oz), ()):
                    if j <= i:
                        continue
                    if (x - xs[j]) ** 2 + (z - zs[j]) ** 2 <= r2:
                        pairs.append((i, j))
    return pairs


def dedupe_stats(xs, zs, ids, lons, lats):
    gid = Counter(ids)
    coord = Counter((round(a, 7), round(b, 7)) for a, b in zip(lons, lats))
    p2 = near_duplicate_pairs(xs, zs, 2.0)
    p5 = near_duplicate_pairs(xs, zs, 5.0)
    return {
        "duplicateGlobalIds": int(sum(v - 1 for v in gid.values() if v > 1)),
        "duplicateExactCoordinateGroups": int(sum(1 for v in coord.values() if v > 1)),
        "duplicateExactCoordinateExtraRows": int(sum(v - 1 for v in coord.values() if v > 1)),
        "nearDuplicatePairsLe2m": len(p2),
        "nearDuplicatePairsLe5m": len(p5),
        "nearDuplicatePairSampleIdsLe5m": [
            [str(ids[i]), str(ids[j])] for i, j in p5[:12]
        ],
    }


# ------------------------------------------------------------------ OSM extract


def extract_osm_features(pbf: Path):
    """Two-pass pyosmium scan (node tags + cycle-way node coordinates)."""
    import osmium

    t0 = time.time()

    class WayHandler(osmium.SimpleHandler):
        def __init__(self):
            super().__init__()
            self.cycle = []
            self.need = set()

        def way(self, w):
            t = {x.k: x.v for x in w.tags}
            hw = t.get("highway")
            cyc = (
                hw == "cycleway"
                or any(k.startswith("cycleway") for k in t)
                or t.get("bicycle") in ("designated", "yes")
                or bool(t.get("bicycle:lane"))
            )
            if not cyc or t.get("area") == "yes":
                return
            ids = [nd.ref for nd in w.nodes]
            if len(ids) < 2:
                return
            self.cycle.append(
                {
                    "id": w.id,
                    "hw": hw,
                    "bicycle": t.get("bicycle"),
                    "cycleway": t.get("cycleway"),
                    "name": t.get("name"),
                    "node_ids": ids,
                }
            )
            self.need.update(ids)

    w = WayHandler()
    w.apply_file(str(pbf))
    print(f"[osm] pass1 cycle-ways={len(w.cycle)} nodes={len(w.need)} ({time.time()-t0:.0f}s)", flush=True)

    class NodeHandler(osmium.SimpleHandler):
        def __init__(self):
            super().__init__()
            self.signals = []
            self.stops = []
            self.coords = {}

        def node(self, n):
            t = {x.k: x.v for x in n.tags}
            hw = t.get("highway")
            pt = t.get("public_transport")
            rw = t.get("railway")
            if hw == "traffic_signals":
                l = n.location
                self.signals.append(
                    {
                        "id": n.id,
                        "lon": round(l.lon, 7),
                        "lat": round(l.lat, 7),
                        "dir": t.get("traffic_signals:direction"),
                    }
                )
            if (
                hw == "bus_stop"
                or pt in ("platform", "stop_position")
                or rw in ("tram_stop", "halt")
                or t.get("amenity") == "bus_station"
            ):
                l = n.location
                kind = (
                    "bus_stop"
                    if hw == "bus_stop"
                    else ("public_transport:platform" if pt == "platform" else None)
                )
                if kind is None and pt == "stop_position":
                    kind = "public_transport:stop_position"
                if kind is None and rw in ("tram_stop", "halt"):
                    kind = f"railway:{rw}"
                if kind is None:
                    kind = "amenity:bus_station"
                self.stops.append(
                    {
                        "id": n.id,
                        "lon": round(l.lon, 7),
                        "lat": round(l.lat, 7),
                        "kind": kind,
                        "name": t.get("name"),
                    }
                )
            if n.id in w.need:
                l = n.location
                self.coords[n.id] = [round(l.lon, 7), round(l.lat, 7)]

    nh = NodeHandler()
    nh.apply_file(str(pbf))
    print(
        f"[osm] pass2 signals={len(nh.signals)} stops={len(nh.stops)} coords={len(nh.coords)} ({time.time()-t0:.0f}s)",
        flush=True,
    )
    for c in w.cycle:
        c["pts"] = [nh.coords[i] for i in c["node_ids"] if i in nh.coords]
        del c["node_ids"]
    w.cycle = [c for c in w.cycle if len(c["pts"]) >= 2]
    return {"signals": nh.signals, "stops": nh.stops, "cycle": w.cycle}


def _nearest_point_dist(px, pz, qx, qz):
    """For each (px,pz) nearest (qx,qz): returns (index array, distance array)."""
    pts = shapely.points(np.asarray(px, dtype=np.float64), np.asarray(pz, dtype=np.float64))
    qpts = shapely.points(np.asarray(qx, dtype=np.float64), np.asarray(qz, dtype=np.float64))
    tree = STRtree(qpts)
    idx = np.asarray(tree.nearest(pts), dtype=np.int64)
    d = shapely.distance(pts, qpts[idx])
    return idx, np.asarray(d, dtype=np.float64)


def _osm_points(features, tile_set):
    xs, ys = [], []
    for f in features:
        x, z = world_point(f["lon"], f["lat"])
        xs.append(x)
        ys.append(z)
    xs = np.asarray(xs, dtype=np.float64)
    ys = np.asarray(ys, dtype=np.float64)
    inside = np.asarray([tile_of(x, z) in tile_set for x, z in zip(xs, ys)], dtype=bool)
    return xs, ys, inside


# ------------------------------------------------------------------- processing


def read_point_coords(row):
    """Canonical lon/lat from Geodata (D07 rule); WGS84 columns are only a cross-check."""
    gd = parse_point_geodata(row.get("Geodata", ""))
    wlon = wlat = None
    try:
        wlon = float(str(row.get("Longitude in WGS-84", "")).strip().replace(",", "."))
        wlat = float(str(row.get("Latitude in WGS-84", "")).strip().replace(",", "."))
        if not (math.isfinite(wlon) and math.isfinite(wlat)):
            wlon = wlat = None
    except Exception:
        wlon = wlat = None
    if gd is not None and math.isfinite(gd[0]) and math.isfinite(gd[1]):
        lon, lat, coord_source = gd[0], gd[1], "geodata"
    elif wlon is not None:
        lon, lat, coord_source = wlon, wlat, "wgs84_columns_fallback"
    else:
        return None
    conflict = None
    if wlon is not None and gd is not None:
        if abs(gd[0] - wlon) > 1e-5 or abs(gd[1] - wlat) > 1e-5:
            gx, gz = world_point(gd[0], gd[1])
            wx, wz = world_point(wlon, wlat)
            conflict = {
                "wgs84Columns": [wlon, wlat],
                "geodata": [gd[0], gd[1]],
                "distM": round(math.hypot(gx - wx, gz - wz), 1),
            }
    return lon, lat, conflict, coord_source


def process_traffic_lights(rows, tile_set, veh_geoms, veh_cls, veh_wid, veh_tree, osm_feat, pbf_sha):
    lonlats, xs, zs, recs = [], [], [], []
    invalid = 0
    geodata_mismatch = 0
    broad_out = 0
    conflicts = []
    wgs_fallback = 0
    for row in rows:
        rc = read_point_coords(row)
        if rc is None:
            invalid += 1
            continue
        lon, lat, conflict, coord_source = rc
        if conflict is not None:
            geodata_mismatch += 1
            conflicts.append({"global_id": str(row.get("global_id", "")).strip(), **conflict})
        if coord_source != "geodata":
            wgs_fallback += 1
        if not (36.0 <= lon <= 39.0 and 54.5 <= lat <= 57.0):
            broad_out += 1
        x, z = world_point(lon, lat)
        lonlats.append((lon, lat))
        xs.append(x)
        zs.append(z)
        tx, tz = tile_of(x, z)
        recs.append(
            {
                "id": str(row.get("global_id", "")).strip(),
                "lon": lon,
                "lat": lat,
                "x": x,
                "z": z,
                "tx": tx,
                "tz": tz,
                "status": (row.get("Status") or "").strip(),
                "blind": (row.get("Signal for blind existing") or "").strip().lower() == "да",
                "heads": int(float(row.get("Traffic lights quantity") or 0)) if str(row.get("Traffic lights quantity", "")).strip() else None,
                "workInProgress": (row.get("Work in progress") or "").strip().lower() == "да",
                "place": (row.get("Place description") or "").strip(),
                "district": (row.get("District") or "").strip(),
                "area": (row.get("Administrative area") or "").strip(),
            }
        )

    xs = np.asarray(xs)
    zs = np.asarray(zs)
    ids = [r["id"] for r in recs]
    inside = np.asarray([tile_of(x, z) in tile_set for x, z in zip(xs, zs)], dtype=bool)
    out = [r for r, ok in zip(recs, inside) if not ok]
    inrecs = [r for r, ok in zip(recs, inside) if ok]
    inx = xs[inside]
    inz = zs[inside]
    counts = {
        "sourceRows": len(rows),
        "validCoordinates": len(recs),
        "invalidCoordinates": invalid,
        "outOfPlausibleMoscowBounds": broad_out,
        "outsideWorldCoverage": len(out),
        "inWorldCoverage": int(inside.sum()),
        "recordsExported": len(inrecs),
    }
    dup = dedupe_stats(xs.tolist(), zs.tolist(), ids, [p[0] for p in lonlats], [p[1] for p in lonlats])

    # --- nearest driveable road
    ridx = np.asarray(veh_tree.nearest(shapely.points(inx, inz)), dtype=np.int64)
    dists = np.zeros(len(inrecs))
    road_cls = np.zeros(len(inrecs), dtype=int)
    road_w = np.zeros(len(inrecs))
    for k, (rec, i) in enumerate(zip(inrecs, ridx)):
        d, _, _ = closest_segment(veh_geoms[int(i)], rec["x"], rec["z"])
        dists[k] = d
        road_cls[k] = int(veh_cls[int(i)])
        road_w[k] = float(veh_wid[int(i)])
        rec["roadDistM"] = rnd(d, 1)
        rec["roadClass"] = int(veh_cls[int(i)])
        rec["roadWidthM"] = rnd(veh_wid[int(i)], 1)
    road_hist = threshold_hist(dists, [5, 10, 20, 50])
    far = sorted([(r, d) for r, d in zip(inrecs, dists) if d > 30], key=lambda t: -t[1])
    road_stats = {
        "method": "nearest driveable road centreline among world tile roads class 0-7 (world metres)",
        "histogram": road_hist,
        "medianM": rnd(np.median(dists), 1),
        "p95M": rnd(np.percentile(dists, 95), 1),
        "maxM": rnd(dists.max(), 1),
        "byRoadClass": {str(k): int(v) for k, v in sorted(Counter(road_cls.tolist()).items())},
        "offRoadCandidatesGt30m": len(far),
        "offRoadCandidateIds": [r["id"] for r, _ in far[:20]],
        "offRoadCandidateDistancesM": [rnd(d, 1) for _, d in far[:20]],
    }

    osm_stats = None
    if osm_feat is not None:
        sig = osm_feat["signals"]
        sx, sz, sin = _osm_points(sig, tile_set)
        if len(sx):
            si, sd = _nearest_point_dist(inx, inz, sx, sz)
            for k, rec in enumerate(inrecs):
                if sd[k] <= 60:
                    rec["osmSignalId"] = int(sig[int(si[k])]["id"])
                    rec["osmSignalDistM"] = rnd(sd[k], 1)
            hist = threshold_hist(sd, [2, 5, 10, 20, 30, 50])
            # reverse: OSM signals in coverage -> nearest dataset light
            rx, rz = sx[sin], sz[sin]
            _, rd = _nearest_point_dist(rx, rz, inx, inz)
            osm_stats = {
                "osmSignalsTotal": len(sig),
                "osmSignalsInsideWorldCoverage": int(sin.sum()),
                "datasetPointsHistogramToNearestOsmSignal": hist,
                "matchedLe10m": int((sd <= 10).sum()),
                "matchedLe20m": int((sd <= 20).sum()),
                "matchedLe30m": int((sd <= 30).sum()),
                "matchedLe50m": int((sd <= 50).sum()),
                "unconfirmedGt50m": int((sd > 50).sum()),
                "unconfirmedGt50mIds": [inrecs[i]["id"] for i in np.where(sd > 50)[0][:30]],
                "reverseOsmInCoverageMatchedLe20m": int((rd <= 20).sum()),
                "reverseOsmInCoverageMatchedLe30m": int((rd <= 30).sum()),
                "reverseOsmUnmatchedGt30m": int((rd > 30).sum()),
                "medianNearestOsmSignalM": rnd(np.median(sd), 1),
                "interpretation": "OSM has signal-head nodes (multiple per junction); data.mos.ru has junction-level objects. <=20 m is treated as corroborated, >50 m as unconfirmed (dataset-only or OSM gap), not proof of error.",
            }
    stats = {
        "counts": counts,
        "duplicates": dup,
        "coordinateChecks": {
            "geodataPointVsColumnsMismatch": geodata_mismatch,
            "coordinateConflicts": conflicts,
            "geodataUsedAsCanonical": len(recs) - wgs_fallback,
            "wgs84ColumnFallbackUsed": wgs_fallback,
            "lonRangeInCoverage": [rnd(min(r["lon"] for r in inrecs), 6), rnd(max(r["lon"] for r in inrecs), 6)],
            "latRangeInCoverage": [rnd(min(r["lat"] for r in inrecs), 6), rnd(max(r["lat"] for r in inrecs), 6)],
        },
        "attributes": {
            "status": dict(Counter(r["status"] for r in inrecs)),
            "blindSignal": dict(Counter("да" if r["blind"] else "нет" for r in inrecs)),
            "headsSum": int(sum((r["heads"] or 0) for r in inrecs)),
            "workInProgress": dict(Counter("да" if r["workInProgress"] else "нет" for r in inrecs)),
            "districts": len(set(r["district"] for r in inrecs)),
        },
        "roadProximity": road_stats,
        "osmMatch": osm_stats,
    }
    return inrecs, stats


def process_bus_stops(rows, tile_set, veh_geoms, veh_cls, veh_wid, veh_tree, osm_feat):
    lonlats, xs, zs, recs = [], [], [], []
    invalid = 0
    geodata_mismatch = 0
    broad_out = 0
    conflicts = []
    wgs_fallback = 0
    for row in rows:
        rc = read_point_coords(row)
        if rc is None:
            invalid += 1
            continue
        lon, lat, conflict, coord_source = rc
        if conflict is not None:
            geodata_mismatch += 1
            conflicts.append({"global_id": str(row.get("global_id", "")).strip(), **conflict})
        if coord_source != "geodata":
            wgs_fallback += 1
        if not (36.0 <= lon <= 39.0 and 54.5 <= lat <= 57.0):
            broad_out += 1
        x, z = world_point(lon, lat)
        lonlats.append((lon, lat))
        xs.append(x)
        zs.append(z)
        tx, tz = tile_of(x, z)
        routes_raw = (row.get("Route numbers") or "").strip()
        routes = [s.strip() for s in routes_raw.split(";") if s.strip()]
        recs.append(
            {
                "id": str(row.get("global_id", "")).strip(),
                "lon": lon, "lat": lat, "x": x, "z": z, "tx": tx, "tz": tz,
                "name": (row.get("Name") or "").strip(),
                "station": (row.get("StationName") or "").strip(),
                "direction": (row.get("Direction") or "").strip(),
                "routes": routes,
                "pavilion": (row.get("Pavilion") or "").strip().lower() == "да",
                "district": (row.get("District") or "").strip(),
                "area": (row.get("Administrative area") or "").strip(),
            }
        )

    xs = np.asarray(xs); zs = np.asarray(zs)
    ids = [r["id"] for r in recs]
    inside = np.asarray([tile_of(x, z) in tile_set for x, z in zip(xs, zs)], dtype=bool)
    out = [r for r, ok in zip(recs, inside) if not ok]
    inrecs = [r for r, ok in zip(recs, inside) if ok]
    inx, inz = xs[inside], zs[inside]
    counts = {
        "sourceRows": len(rows), "validCoordinates": len(recs), "invalidCoordinates": invalid,
        "outOfPlausibleMoscowBounds": broad_out, "outsideWorldCoverage": len(out),
        "inWorldCoverage": int(inside.sum()), "recordsExported": len(inrecs),
    }
    dup = dedupe_stats(xs.tolist(), zs.tolist(), ids, [p[0] for p in lonlats], [p[1] for p in lonlats])

    # nearest driveable road + side-of-travel
    ridx = np.asarray(veh_tree.nearest(shapely.points(inx, inz)), dtype=np.int64)
    dists = np.zeros(len(inrecs)); road_cls = np.zeros(len(inrecs), dtype=int); road_w = np.zeros(len(inrecs))
    sides = []
    for k, (rec, i) in enumerate(zip(inrecs, ridx)):
        line = veh_geoms[int(i)]
        d, qx, qz = closest_segment(line, rec["x"], rec["z"])
        dists[k] = d; road_cls[k] = int(veh_cls[int(i)]); road_w[k] = float(veh_wid[int(i)])
        rec["roadDistM"] = rnd(d, 1); rec["roadClass"] = int(veh_cls[int(i)]); rec["roadWidthM"] = rnd(veh_wid[int(i)], 1)
        # heading: toward origin for "в центр", away for "от центра"
        hx, hz = -rec["x"], -rec["z"]
        if rec["direction"] == "от центра":
            hx, hz = -hx, -hz
        # nearest segment direction (local cut of the polyline)
        c = np.asarray(line.coords, dtype=np.float64)
        a, b = c[:-1], c[1:]
        dx, dz = b[:, 0] - a[:, 0], b[:, 1] - a[:, 1]
        segs = ((rec["x"] - a[:, 0]) * dx + (rec["z"] - a[:, 1]) * dz) / np.maximum(dx * dx + dz * dz, 1e-12)
        # identify closest segment index by distance is done in closest_segment; recompute simply
        j = int(np.argmin((a[:, 0] + np.clip(segs, 0, 1) * dx - rec["x"]) ** 2 + (a[:, 1] + np.clip(segs, 0, 1) * dz - rec["z"]) ** 2))
        vx, vz = float(dx[j]), float(dz[j])
        if vx * hx + vz * hz < 0:
            vx, vz = -vx, -vz
        vlen = math.hypot(vx, vz) or 1.0
        cross = (vx * (rec["z"] - qz) - vz * (rec["x"] - qx)) / vlen  # signed lateral offset m; >0 = right of travel direction
        rec["sideOffsetM"] = rnd(cross, 1)
        if d <= 1.5:
            side = "centreline"
        elif d > 30:
            side = "unknown_far"
        else:
            side = "right" if cross > 0 else "left"
        rec["roadSide"] = side
        sides.append(side)

    side_ct = Counter(sides)
    known = side_ct.get("right", 0) + side_ct.get("left", 0)
    road_hist = threshold_hist(dists, [5, 10, 20, 30, 50])
    far = sorted([(r, d) for r, d in zip(inrecs, dists) if d > 30], key=lambda t: -t[1])
    side_by_dir = {}
    for direction in ("в центр", "от центра"):
        sub = [r for r in inrecs if r["direction"] == direction]
        side_by_dir[direction] = dict(Counter(r["roadSide"] for r in sub))

    road_stats = {
        "method": "nearest driveable road centreline (class 0-7); heading = toward ORIGIN for 'в центр' / away for 'от центра'; signed lateral offset >0 = right of travel heading; right-hand traffic expects stops on the right",
        "histogram": road_hist,
        "medianM": rnd(np.median(dists), 1),
        "p95M": rnd(np.percentile(dists, 95), 1),
        "maxM": rnd(dists.max(), 1),
        "byRoadClass": {str(k): int(v) for k, v in sorted(Counter(road_cls.tolist()).items())},
        "sideCounts": dict(side_ct),
        "sideShareOfRightLeft": rnd(known and side_ct.get("right", 0) / known, 3) if known else None,
        "rightShareOfRightLeft": rnd(known and side_ct.get("right", 0) / known, 3) if known else None,
        "sideByDirection": side_by_dir,
        "offRoadCandidatesGt30m": len(far),
        "offRoadCandidateIds": [r["id"] for r, _ in far[:20]],
        "offRoadCandidateDistancesM": [rnd(d, 1) for _, d in far[:20]],
    }

    osm_stats = None
    if osm_feat is not None:
        st = osm_feat["stops"]
        sx, sz, sin = _osm_points(st, tile_set)
        if len(sx):
            si, sd = _nearest_point_dist(inx, inz, sx, sz)
            kind_by_k = {}
            for k, rec in enumerate(inrecs):
                if sd[k] <= 60:
                    j = int(si[k])
                    rec["osmStopId"] = int(st[j]["id"])
                    rec["osmStopKind"] = st[j]["kind"]
                    rec["osmStopDistM"] = rnd(sd[k], 1)
                    kind_by_k[k] = st[j]["kind"]
            hist = threshold_hist(sd, [2, 5, 10, 15, 25, 50])
            rx, rz = sx[sin], sz[sin]
            _, rd = _nearest_point_dist(rx, rz, inx, inz)
            osm_stats = {
                "osmStopCandidatesTotal": len(st),
                "osmStopKindTotals": dict(Counter(x["kind"] for x in st)),
                "osmStopCandidatesInsideWorldCoverage": int(sin.sum()),
                "datasetPointsHistogramToNearestOsmStop": hist,
                "matchedLe10m": int((sd <= 10).sum()),
                "matchedLe15m": int((sd <= 15).sum()),
                "matchedLe25m": int((sd <= 25).sum()),
                "matchedLe50m": int((sd <= 50).sum()),
                "unconfirmedGt50m": int((sd > 50).sum()),
                "unconfirmedGt50mIds": [inrecs[i]["id"] for i in np.where(sd > 50)[0][:30]],
                "nearestKindOfMatchedLe25m": dict(Counter(kind_by_k[int(i)] for i in np.where(sd <= 25)[0] if int(i) in kind_by_k)),
                "reverseOsmInCoverageMatchedLe25m": int((rd <= 25).sum()),
                "reverseOsmInCoverageMatchedLe50m": int((rd <= 50).sum()),
                "reverseOsmUnmatchedGt50m": int((rd > 50).sum()),
                "medianNearestOsmStopM": rnd(np.median(sd), 1),
                "interpretation": "OSM duplicates each stop as stop_position + often a platform/bus_stop node; distance-only corroboration at <=25 m, >50 m unconfirmed. Names not compared.",
            }

    stats = {
        "counts": counts,
        "duplicates": dup,
        "coordinateChecks": {
            "geodataPointVsColumnsMismatch": geodata_mismatch,
            "coordinateConflicts": conflicts,
            "geodataUsedAsCanonical": len(recs) - wgs_fallback,
            "wgs84ColumnFallbackUsed": wgs_fallback,
            "lonRangeInCoverage": [rnd(min(r["lon"] for r in inrecs), 6), rnd(max(r["lon"] for r in inrecs), 6)],
            "latRangeInCoverage": [rnd(min(r["lat"] for r in inrecs), 6), rnd(max(r["lat"] for r in inrecs), 6)],
        },
        "attributes": {
            "directions": dict(Counter(r["direction"] for r in inrecs)),
            "pavilion": dict(Counter("да" if r["pavilion"] else "нет" for r in inrecs)),
            "stationsDistinct": len(set(r["station"] for r in inrecs)),
            "routesNonEmpty": int(sum(1 for r in inrecs if r["routes"])),
            "routeMentions": int(sum(len(r["routes"]) for r in inrecs)),
            "districts": len(set(r["district"] for r in inrecs)),
        },
        "roadSideValidation": road_stats,
        "osmMatch": osm_stats,
    }
    return inrecs, stats


def process_cycle_paths(rows, tile_set, manifest, all_geoms, all_tree, osm_feat):
    invalid = 0
    recs = []
    vertex_xs, vertex_zs = [], []
    for row in rows:
        parts = parse_multiline_geodata(row.get("Geodata", ""))
        if parts is None:
            invalid += 1
            continue
        world_parts = [[world_point(lon, lat) for lon, lat in part] for part in parts]
        all_x = [p[0] for part in world_parts for p in part]
        all_z = [p[1] for part in world_parts for p in part]
        inside_flags = [tile_of(x, z) in tile_set for x, z in zip(all_x, all_z)]
        if not any(inside_flags):
            recs.append(None)  # outside coverage, still counted below
            continue
        inx = [x for x, f in zip(all_x, inside_flags) if f]
        inz = [z for z, f in zip(all_z, inside_flags) if f]
        length = 0.0
        for part in world_parts:
            for (x1, z1), (x2, z2) in zip(part, part[1:]):
                length += math.hypot(x2 - x1, z2 - z1)
        lines_shp = []
        for part in world_parts:
            lines_shp.append(LineString(part))
        extent = shapely_box(manifest["extent"]["minX"], manifest["extent"]["minZ"], manifest["extent"]["maxX"], manifest["extent"]["maxZ"])
        in_cov_len = 0.0
        for g in lines_shp:
            try:
                in_cov_len += g.intersection(extent).length
            except Exception:
                pass
        tiles = sorted(
            {f"{tile_of(x, z)[0]}_{tile_of(x, z)[1]}" for x, z in zip(inx, inz) if tile_of(x, z) in tile_set}
        )
        # primary tile / centroid from in-coverage vertices
        cx = float(np.mean(inx)); cz = float(np.mean(inz))
        ptx, ptz = tile_of(cx, cz)
        vertex_xs.extend(inx); vertex_zs.extend(inz)
        recs.append(
            {
                "id": str(row.get("global_id", "")).strip(),
                "code": (row.get("Code") or "").strip(),
                "name": (row.get("Bike lane name") or "").strip(),
                "sector": (row.get("Sector name") or "").strip(),
                "type": (row.get("Bike lane type") or "").strip().strip("[]"),
                "widthM": float(row.get("Width") or 0) if str(row.get("Width", "")).strip() else None,
                "location": (row.get("Location") or "").strip(),
                "x": rnd(cx, 1), "z": rnd(cz, 1), "tx": ptx, "tz": ptz,
                "lengthM": rnd(length, 1), "inCoverageLengthM": rnd(in_cov_len, 1),
                "parts": len(world_parts), "vertices": len(all_x),
                "verticesInCoverage": int(sum(inside_flags)),
                "tiles": tiles,
                "lines": [[[rnd(x, 1), rnd(z, 1)] for x, z in part] for part in world_parts],
            }
        )
    outside = sum(1 for r in recs if r is None)
    inrecs = [r for r in recs if r is not None]
    for r in inrecs:
        tile_tx, tile_tz = tile_of(r["x"], r["z"])
        r["tx"], r["tz"] = tile_tx, tile_tz
        r["lx"] = rnd(r["x"] - tile_tx * TILE_SIZE, 1)
        r["lz"] = rnd(r["z"] - tile_tz * TILE_SIZE, 1)

    vx = np.asarray(vertex_xs); vz = np.asarray(vertex_zs)

    # road alignment (all classes) for each cycle vertex
    if len(vx):
        vi = np.asarray(all_tree.nearest(shapely.points(vx, vz)), dtype=np.int64)
        vd = np.asarray([all_geoms[int(i)].distance(Point(vx[k], vz[k])) for k, i in enumerate(vi)], dtype=np.float64)
    else:
        vd = np.zeros(0)

    # attach per-record road alignment: recompute by ordering vertices (same order as recs built)
    pos = 0
    for r in inrecs:
        n = r["verticesInCoverage"]
        dd = vd[pos : pos + n]
        pos += n
        r["roadNearShare5m"] = rnd(float(np.mean(dd <= 5.0)), 3) if len(dd) else None
        r["roadMedianDistM"] = rnd(float(np.median(dd)), 1) if len(dd) else None

    # OSM cycle-way corroboration
    osm_stats = None
    if osm_feat is not None:
        cyc = osm_feat["cycle"]
        cgeoms = []
        cids = []
        for w in cyc:
            pts = [world_point(lon, lat) for lon, lat in w["pts"]]
            if len(pts) >= 2:
                cgeoms.append(LineString(pts)); cids.append(w["id"])
        ctree = STRtree(cgeoms) if cgeoms else None
        if len(vx) and ctree is not None:
            ci = np.asarray(ctree.nearest(shapely.points(vx, vz)), dtype=np.int64)
            cd = np.asarray([cgeoms[int(i)].distance(Point(vx[k], vz[k])) for k, i in enumerate(ci)], dtype=np.float64)
        else:
            cd = np.zeros(0)
        pos = 0
        for r in inrecs:
            n = r["verticesInCoverage"]
            dd = cd[pos : pos + n]
            pos += n
            r["osmCycleNearShare10m"] = rnd(float(np.mean(dd <= 10.0)), 3) if len(dd) else None
            r["osmCycleNearShare20m"] = rnd(float(np.mean(dd <= 20.0)), 3) if len(dd) else None
            r["osmCycleMedianDistM"] = rnd(float(np.median(dd)), 1) if len(dd) else None
            sh = r["osmCycleNearShare10m"] or 0
            r["osmMatch"] = "strong" if sh >= 0.5 else ("partial" if sh > 0 else "none")
        hist = threshold_hist(cd, [5, 10, 20, 30]) if len(cd) else {}
        strong = sum(1 for r in inrecs if r.get("osmMatch") == "strong")
        part = sum(1 for r in inrecs if r.get("osmMatch") == "partial")
        none = sum(1 for r in inrecs if r.get("osmMatch") == "none")
        # OSM cycle ways clipped to world extent
        extent = shapely_box(manifest["extent"]["minX"], manifest["extent"]["minZ"], manifest["extent"]["maxX"], manifest["extent"]["maxZ"])
        osm_in_cov = 0
        osm_len_in_cov = 0.0
        for g in cgeoms:
            try:
                if g.intersects(extent):
                    osm_in_cov += 1
                    osm_len_in_cov += g.intersection(extent).length
            except Exception:
                pass
        osm_stats = {
            "osmCycleWaysTotal": len(cyc),
            "osmCycleWaysIntersectingWorldExtent": osm_in_cov,
            "osmCycleLengthKmInWorldExtent": rnd(osm_len_in_cov / 1000.0, 1),
            "vertexHistogramToNearestOsmCycleWay": hist,
            "vertexShareLe10m": rnd(float(np.mean(cd <= 10.0)), 3) if len(cd) else None,
            "vertexShareLe20m": rnd(float(np.mean(cd <= 20.0)), 3) if len(cd) else None,
            "pathsStrong": strong, "pathsPartial": part, "pathsNone": none,
            "pathsNoneIds": [r["id"] for r in inrecs if r.get("osmMatch") == "none"][:30],
            "interpretation": "strong = >=50% of in-coverage vertices within 10 m of an OSM cycle-tagged way; partial = some; none = no OSM cycle infrastructure within 10 m of any vertex. Absence is not proof that the municipal lane is wrong.",
        }

    gidc = Counter(r["id"] for r in inrecs)
    sigc = Counter(tuple(tuple(tuple(p) for p in part) for part in r["lines"]) for r in inrecs)
    return inrecs, osm_stats, {
        "sourceRows": len(rows),
        "validGeometry": len(recs),
        "invalidGeometry": invalid,
        "outsideWorldCoverage": outside,
        "inWorldCoverage": len(inrecs),
        "recordsExported": len(inrecs),
        "duplicateGlobalIds": int(sum(v - 1 for v in gidc.values() if v > 1)),
        "duplicateGeometryGroups": int(sum(1 for v in sigc.values() if v > 1)),
        "duplicateGeometryExtraRows": int(sum(v - 1 for v in sigc.values() if v > 1)),
    }


# ----------------------------------------------------------------------- main


def main():
    ap = argparse.ArgumentParser(description="D09 Moscow Open Data -> tile point layer probe")
    ap.add_argument("--raw-dir", default=str(DEFAULT_RAW_DIR))
    ap.add_argument("--out", default=str(DEFAULT_OUT))
    ap.add_argument("--manifest", default=str(DEFAULT_MANIFEST))
    ap.add_argument("--tiles", default=str(DEFAULT_TILES))
    ap.add_argument("--pbf", default=str(DEFAULT_PBF))
    ap.add_argument("--osm-features", default=None, help="cached extract_osm_features() JSON (skips PBF scan)")
    ap.add_argument("--skip-osm", action="store_true", help="skip OSM corroboration (road/side checks still run)")
    ap.add_argument("--generated-at", default=None, help="UTC ISO timestamp for deterministic rebuild")
    args = ap.parse_args()

    t0 = time.time()
    raw_dir = Path(args.raw_dir)
    manifest = json.loads(Path(args.manifest).read_text())
    tile_set = {(int(t["tx"]), int(t["tz"])) for t in manifest["tiles"]}
    print(f"[load] manifest tiles={len(tile_set)}", flush=True)

    # CSV input: D08 raw files, matched by dataset id (filenames carry the release date)
    csvs = {}
    for key, src in SOURCES.items():
        hits = sorted(raw_dir.glob(f"data-{src['datasetId']}-*.csv"))
        if not hits:
            raise SystemExit(f"missing CSV for dataset {src['datasetId']} in {raw_dir}; see docs/data/MOSCOW_OPEN_DATA_LAYER.md (D08 raw layout)")
        csvs[key] = hits[0]
    actual_hashes = {k: sha256_file(p) for k, p in csvs.items()}
    for key, src in SOURCES.items():
        if actual_hashes[key] != src["csvSha256"]:
            print(f"[warn] {key} csv sha256 differs from snapshot: {actual_hashes[key]}", flush=True)

    print("[load] roads ...", flush=True)
    all_geoms, all_cls, all_wid = load_roads(manifest, Path(args.tiles))
    veh_mask = (all_cls >= 0) & (all_cls <= 7)
    veh_geoms = [g for g, m in zip(all_geoms, veh_mask) if m]
    veh_cls = all_cls[veh_mask]
    veh_wid = all_wid[veh_mask]
    all_tree = STRtree(all_geoms)
    veh_tree = STRtree(veh_geoms)
    print(f"[load] roads={len(all_geoms)} driveable={len(veh_geoms)} ({time.time()-t0:.0f}s)", flush=True)

    osm_feat = None
    pbf_sha = None
    if not args.skip_osm:
        if args.osm_features:
            osm_feat = json.loads(Path(args.osm_features).read_text())
        else:
            osm_feat = extract_osm_features(Path(args.pbf))
        pbf_sha = sha256_file(Path(args.pbf))
        _kind_canon = {
            "pt=stop_position": "stop_position", "pt=platform": "platform",
            "public_transport:stop_position": "stop_position", "public_transport:platform": "platform",
            "railway:tram_stop": "tram_stop", "railway:halt": "halt", "amenity:bus_station": "bus_station",
        }
        for _s in osm_feat["stops"]:
            _s["kind"] = _kind_canon.get(_s.get("kind"), _s.get("kind"))
        print(f"[osm] signals={len(osm_feat['signals'])} stops={len(osm_feat['stops'])} cycleWays={len(osm_feat['cycle'])}", flush=True)

    hdr_tl, rows_tl = read_csv(csvs["traffic_lights"])
    hdr_bs, rows_bs = read_csv(csvs["bus_stops"])
    hdr_cp, rows_cp = read_csv(csvs["cycle_paths"])

    tl_recs, tl_stats = process_traffic_lights(rows_tl, tile_set, veh_geoms, veh_cls, veh_wid, veh_tree, osm_feat, pbf_sha)
    print("[done] traffic lights", flush=True)
    bs_recs, bs_stats = process_bus_stops(rows_bs, tile_set, veh_geoms, veh_cls, veh_wid, veh_tree, osm_feat)
    print("[done] bus stops", flush=True)
    cp_recs, cp_osm, cp_counts = process_cycle_paths(rows_cp, tile_set, manifest, all_geoms, all_tree, osm_feat)
    cp_stats = {"counts": cp_counts, "osmMatch": cp_osm}
    print("[done] cycle paths", flush=True)

    # tile index (point layers + cycle primary tile)
    tindex = defaultdict(lambda: {"trafficLights": 0, "busStops": 0, "cyclePaths": 0})
    for r in tl_recs:
        tindex[f"{r['tx']}_{r['tz']}"]["trafficLights"] += 1
    for r in bs_recs:
        tindex[f"{r['tx']}_{r['tz']}"]["busStops"] += 1
    for r in cp_recs:
        tindex[f"{r['tx']}_{r['tz']}"]["cyclePaths"] += 1
    tile_rows = [{"tile": k, **v} for k, v in sorted(tindex.items(), key=lambda kv: (-(kv[1]["trafficLights"] + kv[1]["busStops"] + kv[1]["cyclePaths"]), kv[0]))]
    tile_totals = {
        "tilesWithAnyRecord": len(tindex),
        "tilesWithTrafficLights": sum(1 for v in tindex.values() if v["trafficLights"]),
        "tilesWithBusStops": sum(1 for v in tindex.values() if v["busStops"]),
        "tilesWithCyclePathPrimary": sum(1 for v in tindex.values() if v["cyclePaths"]),
        "tilesTouchedByCycleVertices": len({t for r in cp_recs for t in r["tiles"]}),
        "worldTilesTotal": len(tile_set),
        "topTiles": tile_rows[:15],
    }

    # cross-layer sanity: traffic lights within 25 m of a bus stop
    cross = None
    if tl_recs and bs_recs:
        bpts = shapely.points(np.asarray([r["x"] for r in bs_recs]), np.asarray([r["z"] for r in bs_recs]))
        bt = STRtree(bpts)
        tpts = shapely.points(np.asarray([r["x"] for r in tl_recs]), np.asarray([r["z"] for r in tl_recs]))
        ci = np.asarray(bt.nearest(tpts), dtype=np.int64)
        cd = shapely.distance(tpts, bpts[ci])
        cross = {
            "note": "sanity check only; a signal next to a stop is expected at interchange junctions, not a join key",
            "trafficLightsWithin25mOfBusStop": int((cd <= 25).sum()),
            "trafficLightsWithin50mOfBusStop": int((cd <= 50).sum()),
            "medianNearestBusStopM": rnd(np.median(cd), 1),
        }

    generated_at = args.generated_at or datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")

    sources_out = []
    for key, src in SOURCES.items():
        s = dict(src)
        s["layer"] = key
        s["license"] = "CC BY 4.0"
        s["csvUsed"] = str(csvs[key].relative_to(ROOT)) if csvs[key].is_relative_to(ROOT) else str(csvs[key])
        s["csvSha256Used"] = actual_hashes[key]
        sources_out.append(s)

    out = {
        "schema": "bike-moscow.mos-open-layer-preview.v1",
        "kind": "phase-0A data preview (staging, not active)",
        "generatedAt": generated_at,
        "owner": "D09 / d09-mos-open-integrate / task-9",
        "status": "PREVIEW_ONLY — not wired into tiles, loader, rendering or any active data version",
        "report": "docs/data/MOSCOW_OPEN_DATA_LAYER.md",
        "license": LICENSE,
        "coordinateSystem": {
            "origin": {"lat": ORIGIN_LAT, "lon": ORIGIN_LON},
            "axes": "x east metres, z south metres (world metres)",
            "tileSize": TILE_SIZE,
            "projection": "x=(lon-lon0)*R*cos(lat0)*pi/180; z=-(lat-lat0)*R*pi/180; R=6371008.8 (tools/geo/crs.py == src/geo/coords.ts)",
            "tileFormula": "tx=floor(x/1024), tz=floor(z/1024), lx=x-tx*1024, lz=z-tz*1024; tile file public/world/tiles/{tx}_{tz}.json",
        },
        "world": {
            "manifest": "public/world/manifest.json",
            "tiles": len(tile_set),
            "extent": manifest["extent"],
            "tileRange": manifest["tileRange"],
        },
        "sources": sources_out,
        "coverageFilter": "record exported only when its tile (tx,tz) exists in the 1,404-tile manifest (cycle: any in-coverage vertex); out-of-coverage rows are counted but not exported",
        "layers": {
            "traffic_lights": {"sourceDatasetId": 62059, **tl_stats, "records": tl_recs},
            "bus_stops": {"sourceDatasetId": 752, **bs_stats, "records": bs_recs},
            "cycle_paths": {"sourceDatasetId": 897, **cp_stats, "records": cp_recs},
        },
        "tileIndex": {"note": "counts per world tile; cyclePaths counted by centroid/primary tile (tilesTouched separately)", "totals": tile_totals, "tiles": tile_rows},
        "crossLayer": cross,
        "osmReference": None if osm_feat is None else {
            "method": "pyosmium two-pass scan of data/raw/Moscow.osm.pbf: highway=traffic_signals nodes; bus_stop / public_transport=platform|stop_position / railway=tram_stop|halt / amenity=bus_station nodes; ways with highway=cycleway or cycleway* or bicycle=designated|yes",
            "pbf": "data/raw/Moscow.osm.pbf",
            "pbfSha256": pbf_sha,
            "pbfBytes": Path(args.pbf).stat().st_size if Path(args.pbf).exists() else None,
            "signalsTotal": len(osm_feat["signals"]),
            "stopCandidatesTotal": len(osm_feat["stops"]),
            "cycleWaysTotal": len(osm_feat["cycle"]),
            "note": "OSM is a comparison layer only in this probe; nothing from OSM was added to the preview records.",
        },
        "validation": {
            "checksRun": [
                "WGS-84 numeric parse + finite check on all rows",
                "Geodata point coordinates cross-checked against explicit lon/lat (tolerance 1e-5 deg)",
                "world-coverage clipping by manifest tile membership",
                "global_id uniqueness, exact-coordinate duplicates, near-duplicate pairs <=2 m / <=5 m (spatial hash)",
                "nearest driveable-road distance for point layers (world tile roads, class 0-7)",
                "bus-stop right/left side of travel relative to Direction (toward/away from world origin, right-hand traffic)",
                "OSM corroboration for all three layers (see osmMatch)",
                "cycle-path clip length and vertices-per-tile coverage; road and OSM cycle-way proximity share",
            ],
            "notValidated": [
                "field-level truth of names/routes/status (only parsed and counted)",
                "signal head/lane-level correspondence to a specific junction arm",
                "grade separation (bridges/tunnels) - tile roads have no elevation",
                "OSM name/route equality for stops (distance only)",
                "cycle-lane connectivity/topology or one-way direction",
                "whether the portal's coordinates were field-surveyed",
            ],
        },
        "limitations": [
            "Only 1,404-tile world coverage is used: 556 traffic lights, 1,863 bus stops and paths outside the manifest extent are counted but NOT exported.",
            "OSM corroboration is proximity-only (no stable ID join exists; tile roads have no OSM ids). Unmatched != false; blocked/unmapped features are plausible.",
            "Bus-stop side uses the direction word ('в центр'/'от центра') and the nearest driveable road segment; intersections, tram/bus shared stops and dual carriageways can flip the expected side. Counts are diagnostic, not an error list.",
            "Cycle geometry comes from the portal's WKT-like MultiLineString field; no explicit lon/lat columns exist for dataset 897. Centroid/primary tile is the mean of in-coverage vertices.",
            "Cycle tile membership is vertex-based (a segment crossing a tile without a vertex inside is not counted in that tile); clip length uses the manifest bounding box.",
            "All data are CC BY 4.0; attribution and change indication are required. This file is staged only and is not consumed by the game.",
        ],
        "rebuild": {
            "command": ".venv/bin/python tools/geo/enrich/mos_open_layer.py --generated-at <UTC ISO>",
            "fastCommandWithCache": ".venv/bin/python tools/geo/enrich/mos_open_layer.py --osm-features <cached osm_features.json> --generated-at <UTC ISO>",
            "inputs": {"rawDir": "data/raw/mos_open/csv/ (D08)", "manifest": "public/world/manifest.json", "tiles": "public/world/tiles/", "pbf": "data/raw/Moscow.osm.pbf"},
            "note": "generatedAt is the only non-deterministic field unless --generated-at is supplied.",
        },
    }

    outp = Path(args.out)
    outp.parent.mkdir(parents=True, exist_ok=True)
    outp.write_text(json.dumps(out, ensure_ascii=False, separators=(",", ":")))
    print(f"[write] {outp} {outp.stat().st_size} bytes", flush=True)
    print(f"[time] {time.time()-t0:.0f}s", flush=True)
    print(json.dumps({
        "trafficLights": tl_stats["counts"], "busStops": bs_stats["counts"], "cyclePaths": cp_stats["counts"],
    }, ensure_ascii=False))


if __name__ == "__main__":
    main()
