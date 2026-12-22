#!/usr/bin/env python3
"""D-mine: OSM traffic signals, pedestrian crossings, traffic signs and stop lines.

Read-only audit of data/raw/Moscow.osm.pbf (BBBike Moscow extract, header
timestamp 2026-12-19T00:00:00Z).  The script reads the PBF with pyosmium,
projects candidate node coordinates into the BIKE MOSCOW world CRS
(tools/geo/crs.py; 1024 m tiles), aggregates tag availability, tile
distribution and street associations, and embeds a deterministic GeoJSON
sample (lon/lat geometry + world_x/world_z properties).

Run from the repository root:
  .venv/bin/python tools/geo/enrich/audit_signals.py
  .venv/bin/python tools/geo/enrich/audit_signals.py --pbf ... --out ...

Outputs only data/enrichment/osm_signals_crossings.json (stdout summary).
No tile files, no rendering, no geometry edits.
"""
from __future__ import annotations

import argparse
import hashlib
import json
import math
import sys
import time
from collections import Counter, defaultdict
from datetime import datetime, timezone
from pathlib import Path

import osmium
from shapely.geometry import LineString, Point
from shapely.strtree import STRtree

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
sys.path.insert(0, str(HERE.parent))  # tools/geo -> crs.py

from crs import TILE_SIZE, lonlat_to_world, tile_of  # noqa: E402

DEFAULT_PBF = ROOT / "data/raw/Moscow.osm.pbf"
DEFAULT_OUT = ROOT / "data/enrichment/osm_signals_crossings.json"
MANIFEST = ROOT / "public/world/manifest.json"

# Highway classes copied from tools/geo/roads.py (same ordering: lower = more important).
STREET_CLASS = {
    "motorway": 0, "motorway_link": 0, "trunk": 1, "trunk_link": 1,
    "primary": 2, "primary_link": 2, "secondary": 3, "secondary_link": 3,
    "tertiary": 4, "tertiary_link": 4, "residential": 5, "unclassified": 5,
    "service": 6, "living_street": 7, "pedestrian": 8, "footway": 9,
    "cycleway": 10, "path": 11, "track": 12, "steps": 12, "bridleway": 12,
    "busway": 12, "raceway": 12, "corridor": 12, "platform": 12, "road": 12,
}
NON_STREET_HIGHWAYS = {
    "construction", "proposed", "bus_stop", "rest_area", "street_lamp",
    "elevator", "services", "escalator",
}
NEAREST_STREET_MAX_M = 50.0
TILE_COUNT_DEFAULT = 1404

# Candidate-node context counters (not part of the signal/crossing counts).
CONTEXT_HIGHWAYS = ("speed_camera", "street_lamp", "traffic_mirror")

CROSSING_ATTR_FIELDS = [
    "crossing", "crossing:markings", "crossing:markings:colour", "crossing:island",
    "crossing:signals", "crossing_ref", "tactile_paving", "button_operated",
    "traffic_signals:sound", "traffic_signals:vibration", "traffic_signals:direction",
    "wheelchair", "lit", "ref", "direction", "kerb", "check_date:crossing",
]
SIGNAL_ATTR_FIELDS = [
    "traffic_signals", "traffic_signals:direction", "traffic_signals:sound",
    "traffic_signals:vibration", "traffic_signals:countdown", "traffic_signals:arrow",
    "traffic_signals:minimap", "button_operated", "crossing", "crossing:signals",
    "tactile_paving", "wheelchair", "lit", "name", "ref", "direction", "supervised",
]
TRAFFIC_SIGN_ATTR_FIELDS = [
    "traffic_sign", "traffic_sign:direction", "direction", "ref", "name", "maxspeed",
    "traffic_sign:backward", "traffic_sign:forward", "side",
]
STOP_LINE_ATTR_FIELDS = [
    "road_marking", "direction", "highway", "stop", "give_way", "colour", "lanes",
    "surface", "lit",
]


def now_iso():
    return datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")


def sha256_file(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as fh:
        for chunk in iter(lambda: fh.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


def pct(n: int, total: int) -> float:
    return round(100.0 * n / total, 2) if total else 0.0


def street_cls(h) -> int:
    return STREET_CLASS.get(str(h), 20)


class Scan(osmium.SimpleHandler):
    """One pass: candidate nodes, named-highway geometry, crossing/stop ways."""

    def __init__(self):
        super().__init__()
        self.universe = Counter()
        self.nodes = {}              # osm node id -> record (candidate nodes only)
        self.named_ways = []         # world geometry + street metadata
        self.crossing_ways = []
        self.stop_line_ways = []
        self.traffic_sign_way_count = 0
        self.crossing_way_subtypes = Counter()
        self.road_marking_way_values = Counter()
        self.highway_node_values = Counter()
        self.highway_way_values = Counter()
        self.invalid_way_nodes = 0
        self.relation_traffic_sign = 0

    def node(self, n):
        self.universe["nodes"] += 1
        t = n.tags
        h = t.get("highway")
        if h is not None:
            self.highway_node_values[str(h)] += 1
        is_sig = h == "traffic_signals"
        is_cross = h == "crossing"
        is_stop = h == "stop"
        is_gw = h == "give_way"
        is_ts = "traffic_sign" in t
        if not (is_sig or is_cross or is_stop or is_gw or is_ts):
            return
        loc = n.location
        if not loc.valid():
            self.invalid_way_nodes += 1
            return
        lon, lat = float(loc.lon), float(loc.lat)
        x, z = lonlat_to_world(lon, lat)
        tx, tz = tile_of(x, z)
        kinds = []
        if is_sig: kinds.append("traffic_signals")
        if is_cross: kinds.append("crossing")
        if is_stop: kinds.append("stop")
        if is_gw: kinds.append("give_way")
        if is_ts: kinds.append("traffic_sign")
        self.nodes[n.id] = {
            "id": n.id, "lon": lon, "lat": lat, "x": float(x), "z": float(z),
            "tx": tx, "tz": tz, "kinds": kinds,
            "tags": {tag.k: tag.v for tag in t}, "hits": [],
        }

    def way(self, w):
        self.universe["ways"] += 1
        t = w.tags
        h = t.get("highway")
        name = t.get("name")
        if h is not None:
            self.highway_way_values[str(h)] += 1
        rm = t.get("road_marking")
        if rm is not None:
            self.road_marking_way_values[str(rm)] += 1
        is_street = bool(name and h and str(h) not in NON_STREET_HIGHWAYS)
        crossing_subtypes = []
        if h == "crossing": crossing_subtypes.append("highway=crossing")
        if t.get("footway") == "crossing": crossing_subtypes.append("footway=crossing")
        if t.get("cycleway") == "crossing": crossing_subtypes.append("cycleway=crossing")
        if t.get("path") == "crossing": crossing_subtypes.append("path=crossing")
        is_crossing = bool(crossing_subtypes)
        rml = str(rm or "").lower()
        sl = str(t.get("stop_line", "")).lower()
        is_stopline = ("stop_line" in rml or "stopline" in rml
                       or h in ("stop", "give_way") or sl in ("yes", "both", "left", "right"))
        is_tsway = "traffic_sign" in t
        if is_tsway:
            self.traffic_sign_way_count += 1
        if not (is_street or is_crossing or is_stopline):
            return
        nodes = list(w.nodes)
        if is_street:
            cls = street_cls(h)
            for nr in nodes:
                rec = self.nodes.get(nr.ref)
                if rec is not None:
                    rec["hits"].append([name, cls, w.id])
        coords = []
        for nr in nodes:
            loc = nr.location
            if not loc.valid():
                self.invalid_way_nodes += 1
                continue
            lon, lat = float(loc.lon), float(loc.lat)
            x, z = lonlat_to_world(lon, lat)
            coords.append([lon, lat, float(x), float(z)])
        if len(coords) < 2:
            return
        tags = {tag.k: tag.v for tag in t}
        if is_street:
            self.named_ways.append({"id": w.id, "name": name, "class": cls,
                                    "highway": str(h), "coords": coords})
        if is_crossing:
            for st in crossing_subtypes:
                self.crossing_way_subtypes[st] += 1
            self.crossing_ways.append({"id": w.id, "tags": tags, "coords": coords,
                                       "subtype": crossing_subtypes})
        if is_stopline:
            self.stop_line_ways.append({"id": w.id, "tags": tags, "coords": coords})

    def relation(self, r):
        self.universe["relations"] += 1
        if "traffic_sign" in r.tags:
            self.relation_traffic_sign += 1


def counter_dist(counter: Counter, total=None, topn=30, with_pct=True):
    rows = []
    for value, n in counter.most_common(topn):
        row = {"value": value, "n": n}
        if with_pct and total:
            row["pct"] = pct(n, total)
        rows.append(row)
    return rows


def availability(records, total, field_order=None, topn=40):
    """Tag-key prevalence across records (a record = one node/way)."""
    counts = Counter()
    for r in records:
        for k in r["tags"]:
            counts[k] += 1
    rows = []
    seen = set()
    if field_order:
        for f in field_order:
            if counts.get(f):
                rows.append({"field": f, "n": counts[f], "pct": pct(counts[f], total)})
                seen.add(f)
    for k, n in counts.most_common():
        if k in seen or k in ("highway",):
            continue
        if len(rows) >= topn:
            break
        rows.append({"field": k, "n": n, "pct": pct(n, total)})
        seen.add(k)
    return {"n": total, "fields": rows}


def field_values(records, field, topn=20):
    vals = Counter()
    for r in records:
        if field in r["tags"]:
            vals[r["tags"][field]] += 1
    present = sum(vals.values())
    return {
        "field": field, "present": present, "missing": len(records) - present,
        "distinct": len(vals), "top": counter_dist(vals, total=present, topn=topn),
    }


def pick_even(records, k):
    """Deterministic spatially-spread sample after sorting by (tile, id)."""
    records = sorted(records, key=lambda r: (r["tx"], r["tz"], r["id"]))
    n = len(records)
    if n <= k:
        return records
    return [records[(i * n) // k] for i in range(k)]


def line_length_m(coords):
    """Planar length in world metres for [[lon,lat,x,z], ...]."""
    return round(sum(math.hypot(coords[i + 1][2] - coords[i][2],
                                coords[i + 1][3] - coords[i][3])
                     for i in range(len(coords) - 1)), 1)


def centroid_tile(coords):
    xs = [c[2] for c in coords]
    zs = [c[3] for c in coords]
    return tile_of(sum(xs) / len(xs), sum(zs) / len(zs))


def build_geojson(sig, cross, ts, stop, gw, crossing_ways, stop_lines):
    """Balanced deterministic GeoJSON sample: Point nodes + LineString ways."""
    features = []
    sig_s = pick_even(sig, 60)
    cs = [r for r in cross if r["tags"].get("crossing") == "traffic_signals"]
    co = [r for r in cross if r["tags"].get("crossing") != "traffic_signals"]
    cross_s = pick_even(cs, 30) + pick_even(co, 30)
    ts_s = pick_even(ts, 15)
    stop_s = pick_even(stop, 5)
    gw_s = pick_even(gw, 5)
    groups = [("traffic_signals", sig_s), ("crossing", cross_s),
              ("traffic_sign", ts_s), ("stop", stop_s), ("give_way", gw_s)]
    for kind, recs in groups:
        for r in sorted(recs, key=lambda r: (r["tx"], r["tz"], r["id"])):
            features.append({
                "type": "Feature",
                "id": "node/%d" % r["id"],
                "geometry": {"type": "Point",
                             "coordinates": [round(r["lon"], 7), round(r["lat"], 7)]},
                "properties": {
                    "osm_type": "node", "osm_id": r["id"], "kind": kind,
                    "tile": "%d_%d" % (r["tx"], r["tz"]),
                    "world_x": round(r["x"], 2), "world_z": round(r["z"], 2),
                    "tags": r["tags"],
                },
            })
    # Way features: all stop lines (the class is tiny) + an even crossing-way sample.
    for kind, recs, lim in (("stop_line", stop_lines, 20), ("crossing_way", crossing_ways, 10)):
        recs = sorted(recs, key=lambda r: r["id"])
        chosen = recs if len(recs) <= lim else [recs[(i * len(recs)) // lim] for i in range(lim)]
        for wd in chosen:
            coords = wd["coords"]
            tx, tz = centroid_tile(coords)
            cx = sum(c[2] for c in coords) / len(coords)
            cz = sum(c[3] for c in coords) / len(coords)
            features.append({
                "type": "Feature",
                "id": "way/%d" % wd["id"],
                "geometry": {"type": "LineString",
                             "coordinates": [[round(c[0], 7), round(c[1], 7)] for c in coords]},
                "properties": {
                    "osm_type": "way", "osm_id": wd["id"], "kind": kind,
                    "tile": "%d_%d" % (tx, tz),
                    "world_x": round(cx, 2), "world_z": round(cz, 2),
                    "world_coords": [[round(c[2], 2), round(c[3], 2)] for c in coords],
                    "length_m": line_length_m(coords),
                    "tags": wd["tags"],
                },
            })
    lons = []
    lats = []
    for f in features:
        if f["geometry"]["type"] == "Point":
            lons.append(f["geometry"]["coordinates"][0]); lats.append(f["geometry"]["coordinates"][1])
        else:
            for c in f["geometry"]["coordinates"]:
                lons.append(c[0]); lats.append(c[1])
    return {
        "type": "FeatureCollection",
        "name": "osm_signals_crossings_sample",
        "bbox": [min(lons), min(lats), max(lons), max(lats)] if features else None,
        "features": features,
    }, {"total": len(features),
        "node_features": sum(1 for f in features if f["geometry"]["type"] == "Point"),
        "way_features": sum(1 for f in features if f["geometry"]["type"] == "LineString"),
        "selection": "deterministic: sort by (tx,tz,osm_id), pick i*n//k; "
                     "signals 60; crossings 30 signalized (crossing=traffic_signals) + 30 other; "
                     "traffic_sign 15; stop 5; give_way 5; stop_line ways up to 20; crossing_way ways up to 10"}


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--pbf", type=Path, default=DEFAULT_PBF)
    ap.add_argument("--out", type=Path, default=DEFAULT_OUT)
    args = ap.parse_args()
    pbf = args.pbf.resolve()
    out = args.out.resolve()
    if not pbf.exists():
        ap.error("PBF not found: " + str(pbf))

    t0 = time.time()
    pbf_sha = sha256_file(pbf)

    scan = Scan()
    scan.apply_file(str(pbf), locations=True)
    secs_scan = round(time.time() - t0, 1)
    print("[signals] scan done in", secs_scan, "s; candidates:", len(scan.nodes), flush=True)

    recs = list(scan.nodes.values())
    sig = [r for r in recs if "traffic_signals" in r["kinds"]]
    cross = [r for r in recs if "crossing" in r["kinds"]]
    ts = [r for r in recs if "traffic_sign" in r["kinds"]]
    stop = [r for r in recs if "stop" in r["kinds"]]
    gw = [r for r in recs if "give_way" in r["kinds"]]

    # ---- street association: shared named-way node, else nearest named way (<= 50 m)
    for r in recs:
        r["street"] = None
        r["street_method"] = "unassigned"
        r["street_dist"] = None
        if r["hits"]:
            best = min(r["hits"], key=lambda h: (h[1], str(h[0])))
            r["street"] = str(best[0])
            r["street_method"] = "shared_node"

    geom_list = []
    geom_meta = []
    print("[signals] named ways:", len(scan.named_ways), "| building nearest-way index...", flush=True)
    for wd in scan.named_ways:
        try:
            line = LineString([(c[2], c[3]) for c in wd["coords"]])
            if line.is_empty or line.length <= 0:
                continue
        except Exception:
            continue
        geom_list.append(line)
        geom_meta.append(wd)
    tree = STRtree(geom_list) if geom_list else None
    nearest_fallback = 0
    pending = [r for r in recs if r["street"] is None]
    print("[signals] shared-node street hits:", len(recs) - len(pending), "| nearest fallback pending:", len(pending), flush=True)
    for r in pending:
        if tree is None:
            break
        pt = Point(r["x"], r["z"])
        idx = int(tree.nearest(pt))
        d = float(pt.distance(geom_list[idx]))
        if d <= NEAREST_STREET_MAX_M:
            r["street"] = str(geom_meta[idx]["name"])
            r["street_method"] = "nearest_named_way"
            r["street_dist"] = round(d, 1)
            nearest_fallback += 1
    print("[signals] street association done; nearest fallback:", nearest_fallback, flush=True)

    sig_street = Counter(r["street"] for r in sig if r["street"])
    cross_street = Counter(r["street"] for r in cross if r["street"])
    all_keys = sorted(set(sig_street) | set(cross_street))
    street_table_all = [{"street": s, "signals": sig_street.get(s, 0),
                         "crossings": cross_street.get(s, 0),
                         "total": sig_street.get(s, 0) + cross_street.get(s, 0)} for s in all_keys]

    def street_table(topn=30, key="total"):
        return sorted(street_table_all, key=lambda x: (-x[key], -x["total"], x["street"]))[:topn]

    def assignment_stats(subset):
        m = Counter(r["street_method"] for r in subset)
        dists = [r["street_dist"] for r in subset if r["street_dist"] is not None]
        d = {"total": len(subset), "named": sum(1 for r in subset if r["street"]),
             "shared_node": m.get("shared_node", 0),
             "nearest_named_way": m.get("nearest_named_way", 0),
             "unassigned": m.get("unassigned", 0)}
        d["named_pct"] = pct(d["named"], len(subset))
        if dists:
            ds = sorted(dists)
            d["fallback_distance_m"] = {"n": len(ds), "median": round(ds[len(ds) // 2], 1),
                                          "p90": round(ds[int(len(ds) * 0.9)], 1),
                                          "max": round(ds[-1], 1)}
        return d

    # ---- tile distribution
    manifest = {}
    if MANIFEST.exists():
        try:
            manifest = json.loads(MANIFEST.read_text(encoding="utf-8"))
        except Exception:
            manifest = {}
    tr = manifest.get("tileRange") or {}
    minTx, maxTx = int(tr.get("minTx", -19)), int(tr.get("maxTx", 16))
    minTz, maxTz = int(tr.get("minTz", -18)), int(tr.get("maxTz", 20))
    tile_total = (maxTx - minTx + 1) * (maxTz - minTz + 1) or TILE_COUNT_DEFAULT

    tile_sig = Counter((r["tx"], r["tz"]) for r in sig)
    tile_cross = Counter((r["tx"], r["tz"]) for r in cross)
    tile_ts = Counter((r["tx"], r["tz"]) for r in ts)
    all_tiles = set(tile_sig) | set(tile_cross)

    def in_manifest_grid(tx, tz):
        return minTx <= tx <= maxTx and minTz <= tz <= maxTz

    by_tile = []
    for (tx, tz) in sorted(all_tiles):
        s, c, t = tile_sig.get((tx, tz), 0), tile_cross.get((tx, tz), 0), tile_ts.get((tx, tz), 0)
        by_tile.append({"tx": tx, "tz": tz, "signals": s, "crossings": c,
                        "traffic_signs": t, "total": s + c,
                        "in_manifest_grid": in_manifest_grid(tx, tz)})
    by_tile.sort(key=lambda x: (-x["total"], x["tx"], x["tz"]))
    top_tiles = by_tile[:20]
    out_tiles = [row for row in by_tile if not row["in_manifest_grid"]]
    in_grid_tiles = {k for k in all_tiles if in_manifest_grid(*k)}
    hist = Counter()
    for row in by_tile:
        n = row["total"]
        b = "1" if n == 1 else "2-4" if n <= 4 else "5-9" if n <= 9 else "10-19" if n <= 19 else "20-49" if n <= 49 else "50+"
        hist[b] += 1

    def bbox_of(subset):
        if not subset:
            return None
        return {"minLon": round(min(r["lon"] for r in subset), 6), "minLat": round(min(r["lat"] for r in subset), 6),
                "maxLon": round(max(r["lon"] for r in subset), 6), "maxLat": round(max(r["lat"] for r in subset), 6),
                "minX": round(min(r["x"] for r in subset), 1), "minZ": round(min(r["z"] for r in subset), 1),
                "maxX": round(max(r["x"] for r in subset), 1), "maxZ": round(max(r["z"] for r in subset), 1)}

    bands = [("0-1 km", 0, 1000), ("1-3 km", 1000, 3000), ("3-6 km", 3000, 6000),
             ("6-10 km", 6000, 10000), ("10-15 km", 10000, 15000), ("15+ km", 15000, None)]

    def band_rows(subset):
        out = []
        for label, lo, hi in bands:
            n = sum(1 for r in subset if math.hypot(r["x"], r["z"]) >= lo and (hi is None or math.hypot(r["x"], r["z"]) < hi))
            out.append({"band": label, "n": n, "pct": pct(n, len(subset))})
        return out

    # ---- attribute / value distributions
    crossing_vals = Counter(r["tags"]["crossing"] for r in cross if "crossing" in r["tags"])
    signal_ts_vals = Counter(r["tags"]["traffic_signals"] for r in sig if "traffic_signals" in r["tags"])
    ts_vals = Counter(r["tags"]["traffic_sign"] for r in ts if "traffic_sign" in r["tags"])

    crossing_extra_vals = {}
    for f in ("crossing:markings", "crossing:island", "crossing:signals",
              "tactile_paving", "button_operated", "traffic_signals:sound",
              "traffic_signals:vibration", "crossing:markings:colour"):
        crossing_extra_vals[f] = field_values(cross, f, topn=10)
    signal_extra_vals = {}
    for f in ("traffic_signals:direction", "traffic_signals:sound", "traffic_signals:vibration",
              "traffic_signals:countdown", "traffic_signals:arrow", "button_operated",
              "crossing", "crossing:signals", "tactile_paving", "wheelchair", "lit",
              "name", "ref", "direction"):
        signal_extra_vals[f] = field_values(sig, f, topn=10)

    # ---- sample geojson
    geojson, gmeta = build_geojson(sig, cross, ts, stop, gw, scan.crossing_ways, scan.stop_line_ways)

    # ---- validation
    bbox = (37.322, 55.566, 37.881, 55.916)
    vchecks = {}
    vchecks["pbf_sha256"] = pbf_sha
    vchecks["pbf_sha256_matches_manifest"] = (
        manifest.get("inputs", {}).get("pbf", {}).get("sha256") == pbf_sha) if manifest else None
    vchecks["candidate_node_locations_valid"] = (scan.invalid_way_nodes == 0 or scan.invalid_way_nodes < 10)
    vchecks["invalid_way_node_locations"] = scan.invalid_way_nodes
    obs = bbox_of(sig + cross)
    obs_bbox = (obs["minLon"], obs["minLat"], obs["maxLon"], obs["maxLat"])
    vchecks["tile_totals_match"] = (sum(r["total"] for r in by_tile) == len(sig) + len(cross))
    vchecks["out_of_manifest_grid_tiles"] = len(out_tiles)
    vchecks["out_of_manifest_grid_nodes"] = sum(r["total"] for r in out_tiles)
    vchecks["in_grid_plus_outlier_tiles_accounted"] = (len(in_grid_tiles) + len(out_tiles) == len(all_tiles))
    sample_ok = True
    for f in geojson["features"]:
        if f["geometry"]["type"] == "Point":
            lon, lat = f["geometry"]["coordinates"]
            if not (obs_bbox[0] - 1e-6 <= lon <= obs_bbox[2] + 1e-6 and obs_bbox[1] - 1e-6 <= lat <= obs_bbox[3] + 1e-6):
                sample_ok = False
            x, z = lonlat_to_world(lon, lat)
            if abs(x - f["properties"]["world_x"]) > 0.02 or abs(z - f["properties"]["world_z"]) > 0.02:
                sample_ok = False
    vchecks["geojson_sample_points_in_observed_bbox_and_world_roundtrip"] = sample_ok
    vchecks["geojson_feature_count"] = len(geojson["features"])
    vchecks["geojson_meta_count_matches"] = gmeta["total"] == len(geojson["features"])
    vchecks["all_checks_ok"] = all(v is True for k, v in vchecks.items() if isinstance(v, bool))

    gen = now_iso()
    out_obj = {
        "schema": "bike-moscow.osm-signals-crossings.v1",
        "v": 1,
        "task": "task-33",
        "agent": "osm-signals",
        "phase": "0A",
        "generated_at_utc": gen,
        "input": {
            "path": "data/raw/Moscow.osm.pbf",
            "bytes": pbf.stat().st_size,
            "sha256": pbf_sha,
            "pbf_header_timestamp_utc": "2026-12-19T00:00:00Z",
            "generator": "https://download.BBBike.org",
            "bbox": {"minLon": bbox[0], "minLat": bbox[1], "maxLon": bbox[2], "maxLat": bbox[3]},
            "source_url": "https://download.bbbike.org/osm/bbbike/Moscow/Moscow.osm.pbf",
            "source_page": "https://download.bbbike.org/osm/bbbike/Moscow/",
            "licence": "ODbL 1.0 — © OpenStreetMap contributors",
            "licence_url": "https://www.openstreetmap.org/copyright",
            "retrieved": "2026-12-22 (DATA_SOURCES.md:7; input_integrity.json)",
        },
        "method": {
            "script": "tools/geo/enrich/audit_signals.py",
            "reproduce": ".venv/bin/python tools/geo/enrich/audit_signals.py",
            "reader": "pyosmium osmium.SimpleHandler, apply_file(locations=True); full PBF scan",
            "projection": "tools/geo/crs.py lonlat_to_world: x=(lon-37.6173)*cos(55.7558)*R*pi/180, z=-(lat-55.7558)*R*pi/180, R=6371008.8",
            "tile": "1024 m world grid, tile_of(x,z)=(floor(x/1024),floor(z/1024)); range from public/world/manifest.json",
            "street_association": "primary named highway way: (1) a named highway way that shares the node (lowest road class, then name); (2) otherwise nearest named highway way within 50 m; else unassigned",
            "definitions": {
                "traffic_signals": "node with highway=traffic_signals",
                "crossing": "node with highway=crossing (pedestrian crossing; all crossing=* values)",
                "signalized_crossing": "node with highway=crossing and crossing=traffic_signals",
                "traffic_sign": "node with a traffic_sign=* tag (road signs; mostly maxspeed/city_limit, not only signals)",
                "stop_line": "way with road_marking containing stop_line (observed: road_marking=solid_stop_line) or highway=stop/give_way",
                "crossing_way": "way with footway=crossing, cycleway=crossing, path=crossing or highway=crossing",
                "tile_counts": "node point counts by tile (tx,tz); combined = signals + crossings; traffic_signs not in total",
            },
            "sample": "GeoJSON sample is embedded in geojson_sample (RFC 7946: [lon,lat] geometry); world_x/world_z (metres) are in properties",
            "scan_seconds": secs_scan,
        },
        "universe": {
            "nodes": scan.universe["nodes"], "ways": scan.universe["ways"],
            "relations": scan.universe["relations"],
            "candidate_node_records": len(recs),
            "candidate_nodes_by_highway": {k: v for k, v in scan.highway_node_values.items()
                                            if k in ("traffic_signals", "crossing", "stop", "give_way") + CONTEXT_HIGHWAYS},
            "context_highways_not_in_scope": {k: scan.highway_node_values.get(k, 0) for k in CONTEXT_HIGHWAYS},
        },
        "counts": {
            "traffic_signal_nodes": len(sig),
            "crossing_nodes": len(cross),
            "signalized_crossing_nodes": crossing_vals.get("traffic_signals", 0),
            "crossing_nodes_missing_crossing_tag": len(cross) - sum(crossing_vals.values()),
            "traffic_sign_nodes": len(ts),
            "stop_nodes": len(stop),
            "give_way_nodes": len(gw),
            "signal_controlled_share_of_crossing_nodes_pct": pct(crossing_vals.get("traffic_signals", 0), len(cross)),
            "crossing_way_features": len(scan.crossing_ways),
            "crossing_way_total_length_m": round(sum(line_length_m(w["coords"]) for w in scan.crossing_ways), 1),
            "stop_line_ways": len(scan.stop_line_ways),
            "stop_line_total_length_m": round(sum(line_length_m(w["coords"]) for w in scan.stop_line_ways), 1),
            "traffic_sign_ways": scan.traffic_sign_way_count,
            "traffic_sign_relations": scan.relation_traffic_sign,
            "road_marking_ways_total": sum(scan.road_marking_way_values.values()),
        },
        "attribute_availability": {
            "traffic_signals_nodes": availability(sig, len(sig), SIGNAL_ATTR_FIELDS, 35),
            "crossing_nodes": availability(cross, len(cross), CROSSING_ATTR_FIELDS, 35),
            "traffic_sign_nodes": availability(ts, len(ts), TRAFFIC_SIGN_ATTR_FIELDS, 25),
            "stop_line_ways": availability(scan.stop_line_ways, len(scan.stop_line_ways), STOP_LINE_ATTR_FIELDS, 25),
            "crossing_way_features": availability(scan.crossing_ways, len(scan.crossing_ways),
                                                   ["footway", "cycleway", "path", "highway", "crossing", "tactile_paving", "lit", "surface"], 25),
        },
        "value_distributions": {
            "crossing_nodes.crossing": {"present": sum(crossing_vals.values()), "distinct": len(crossing_vals),
                                         "top": counter_dist(crossing_vals, total=len(cross), topn=15)},
            "traffic_signal_nodes.traffic_signals": {"present": sum(signal_ts_vals.values()), "distinct": len(signal_ts_vals),
                                                      "top": counter_dist(signal_ts_vals, total=len(sig), topn=15)},
            "traffic_sign_nodes.traffic_sign": {"present": sum(ts_vals.values()), "distinct": len(ts_vals),
                                                 "top": counter_dist(ts_vals, total=len(ts), topn=20)},
            "crossing_nodes.extra_fields": crossing_extra_vals,
            "traffic_signal_nodes.extra_fields": signal_extra_vals,
            "crossing_way_subtypes": counter_dist(scan.crossing_way_subtypes, topn=10, with_pct=False),
            "road_marking_way_values": counter_dist(scan.road_marking_way_values,
                                                     total=sum(scan.road_marking_way_values.values()), topn=15),
        },
        "spatial": {
            "crs": "BIKE MOSCOW world metres: x east, z south, origin lat0=55.7558 lon0=37.6173",
            "tile_size_m": TILE_SIZE,
            "tile_grid": {"minTx": minTx, "maxTx": maxTx, "minTz": minTz, "maxTz": maxTz,
                           "tiles_total": tile_total, "source": "public/world/manifest.json"},
            "bbox": {"signals": bbox_of(sig), "crossings": bbox_of(cross),
                      "traffic_signs": bbox_of(ts), "combined": bbox_of(sig + cross)},
            "tiles_with_signals_in_grid": sum(1 for k in tile_sig if in_manifest_grid(*k)),
            "tiles_with_crossings_in_grid": sum(1 for k in tile_cross if in_manifest_grid(*k)),
            "tiles_with_any_in_grid": len(in_grid_tiles),
            "tiles_with_both_in_grid": sum(1 for k in in_grid_tiles if tile_sig.get(k, 0) > 0 and tile_cross.get(k, 0) > 0),
            "tiles_with_any_in_grid_pct": pct(len(in_grid_tiles), tile_total),
            "tiles_empty_in_grid": tile_total - len(in_grid_tiles),
            "tiles_with_signals_all": len(tile_sig),
            "tiles_with_crossings_all": len(tile_cross),
            "tiles_with_any_all": len(all_tiles),
            "out_of_manifest_grid": {
                "tiles": out_tiles,
                "tile_count": len(out_tiles),
                "signal_nodes": sum(r["signals"] for r in out_tiles),
                "crossing_nodes": sum(r["crossings"] for r in out_tiles),
                "total_nodes": sum(r["total"] for r in out_tiles),
                "note": "PBF has candidate nodes outside public/world/manifest.json tileRange (header bbox 37.322..37.881 lon, 55.566..55.916 lat). They are kept in the counts (real PBF records) but lie outside the current 1404-tile world grid; the in_grid figures exclude them. Do not silently drop: decide whether to expand the grid before using them.",
            },
            "observed_node_extent": obs,
            "tile_histogram_by_combined_total": [{"bin": b, "tiles": hist.get(b, 0)}
                                                   for b in ("1", "2-4", "5-9", "10-19", "20-49", "50+")],
            "top_tiles_by_combined_total": top_tiles,
            "by_tile": by_tile,
            "distance_bands_from_world_origin": {
                "signal_nodes": band_rows(sig), "crossing_nodes": band_rows(cross),
                "combined": band_rows(sig + cross),
            },
            "mean_world_xy": {"signals": [round(sum(r["x"] for r in sig) / len(sig), 1), round(sum(r["z"] for r in sig) / len(sig), 1)],
                               "crossings": [round(sum(r["x"] for r in cross) / len(cross), 1), round(sum(r["z"] for r in cross) / len(cross), 1)]},
        },
        "top_streets": {
            "association": "primary named highway way per signal/crossing node; shared node preferred, else nearest named way <= 50 m; same names aggregated (not district-disambiguated)",
            "assignment": {"traffic_signals": assignment_stats(sig), "crossing_nodes": assignment_stats(cross)},
            "distinct_streets_with_signals_or_crossings": len(street_table_all),
            "top_by_combined_total": street_table(30),
            "top_by_signals": sorted([x for x in street_table_all if x["signals"] > 0],
                                      key=lambda x: (-x["signals"], -x["total"], x["street"]))[:20],
            "top_by_crossings": sorted([x for x in street_table_all if x["crossings"] > 0],
                                        key=lambda x: (-x["crossings"], -x["total"], x["street"]))[:20],
        },
        "geojson_sample": geojson,
        "geojson_sample_meta": gmeta,
        "validation": vchecks,
        "caveats": [
            "Counts are OSM tag carriers in the current PBF (header 2026-12-19T00:00:00Z), not field-verified signal counts. OSM coverage/completeness varies by area.",
            "highway=traffic_signals is a junction-level tag: one node may stand for a whole signalised junction; it is not one signal head.",
            "highway=crossing includes all pedestrian crossing nodes; crossing=* is missing on %d of %d crossing nodes. crossing=traffic_signals marks signal-controlled pedestrian crossings." % (len(cross) - sum(crossing_vals.values()), len(cross)),
            "traffic_sign nodes are mapped road signs of all kinds (top values: maxspeed, city_limit, ...); they are NOT synonymous with traffic signals.",
            "Stop-line mapping is sparse: only %d ways were found; most crossings/signals have no mapped stop-line geometry." % len(scan.stop_line_ways),
            "Top streets aggregate by OSM name and do not disambiguate homonymous streets; unassigned means no named highway way shared the node and none was within 50 m.",
            "Tile counts use node points for signals/crossings; crossing_way and stop_line ways are not included in tile totals. Sample features are a deterministic subset, not all features.",
            "The PBF contains candidate nodes outside the header bbox and the 1404-tile manifest grid: %d tiles, %d signal nodes and %d crossing nodes (see spatial.out_of_manifest_grid). Counts include them; in_grid tile metrics exclude them." % (len(out_tiles), sum(r["signals"] for r in out_tiles), sum(r["crossings"] for r in out_tiles)),
            "OSM attribution: © OpenStreetMap contributors, ODbL 1.0. No external or Moscow Open Data records were joined or integrated in this audit.",
        ],
        "related_source_not_integrated": {
            "name": "Moscow Open Data 62059 — Светофорные объекты на улично-дорожной сети",
            "url": "https://data.mos.ru/opendata/62059",
            "rows": 4351,
            "release": "v2 r280, 21.12.2026, per data/enrichment/mos_open_fetch.json",
            "note": "Different bbox (36.84..37.95 lon, 55.22..56.01 lat) and object model; not spatially joined here. Potential future cross-check only.",
        },
        "sources": [
            "https://download.bbbike.org/osm/bbbike/Moscow/Moscow.osm.pbf — current PBF (ODbL 1.0, © OpenStreetMap contributors)",
            "https://www.openstreetmap.org/copyright — ODbL 1.0 attribution terms",
            "https://wiki.openstreetmap.org/wiki/Tag:highway%3Dtraffic_signals",
            "https://wiki.openstreetmap.org/wiki/Tag:highway%3Dcrossing",
            "https://wiki.openstreetmap.org/wiki/Key:crossing",
            "https://wiki.openstreetmap.org/wiki/Key:traffic_signals",
            "https://wiki.openstreetmap.org/wiki/Key:traffic_sign",
            "https://wiki.openstreetmap.org/wiki/Tag:highway%3Dstop",
            "https://wiki.openstreetmap.org/wiki/Key:road_marking",
            "https://data.mos.ru/opendata/62059 — related source (not integrated)",
        ],
    }

    out.parent.mkdir(parents=True, exist_ok=True)
    with out.open("w", encoding="utf-8") as fh:
        json.dump(out_obj, fh, ensure_ascii=False, indent=2)
        fh.write("\n")

    print("[signals] candidate nodes:", len(recs), "| signals:", len(sig), "| crossings:", len(cross),
          "| traffic_sign nodes:", len(ts), "| stop:", len(stop), "| give_way:", len(gw))
    print("[signals] crossing=traffic_signals:", crossing_vals.get("traffic_signals", 0),
          "| crossing ways:", len(scan.crossing_ways), "| stop lines:", len(scan.stop_line_ways))
    print("[signals] tiles with any:", len(all_tiles), "/", tile_total, "| scan seconds:", secs_scan)
    print("[signals] top tiles:", ", ".join("%d_%d=%d" % (t["tx"], t["tz"], t["total"]) for t in top_tiles[:5]))
    print("[signals] top streets:", ", ".join("%s=%d" % (x["street"], x["total"]) for x in street_table(8)))
    print("[signals] validation ok:", vchecks["all_checks_ok"], "| geojson features:", len(geojson["features"]))
    print("[signals] wrote", out)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
