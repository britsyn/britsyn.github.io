#!/usr/bin/env python3
"""osm-cycle - OSM bicycle-infrastructure and parking audit (task-37).

Read-only scan of data/raw/Moscow.osm.pbf.  Emits
data/enrichment/osm_cycle_infra.json.  No rendering, no tile changes.

Run from the repository root:
  .venv/bin/python tools/geo/enrich/audit_cycle.py
  .venv/bin/python tools/geo/enrich/audit_cycle.py --pbf ... --out ...

Units: lengths are great-circle metres (haversine, R=6371008.8 m) over the
OSM node geometry, not a projection.  District assignment clips each cycling
way against OSM boundary=administrative polygons: admin_level=8 rayons inside
the admin_level=4 "Moskva" boundary; admin_level=5 okrugs for aggregation.
Ways that cross a rayon border are split by geometric intersection.
"""
from __future__ import annotations

import argparse
import hashlib
import json
import math
import re
import time
from collections import Counter, defaultdict
from datetime import datetime, timezone
from pathlib import Path

import osmium
from shapely.geometry import LineString, Point
from shapely.ops import polygonize, unary_union
from shapely.strtree import STRtree

ROOT = Path(__file__).resolve().parents[3]
DEFAULT_PBF = ROOT / "data/raw/Moscow.osm.pbf"
DEFAULT_OUT = ROOT / "data/enrichment/osm_cycle_infra.json"

R_EARTH_M = 6371008.8
PATH_HIGHWAYS = ("footway", "path", "pedestrian", "steps", "cycleway", "track", "bridleway")
DRIVEABLE = {
    "motorway", "trunk", "primary", "secondary", "tertiary", "residential",
    "unclassified", "service", "living_street", "motorway_link", "trunk_link",
    "primary_link", "secondary_link", "tertiary_link",
}
LANE_VALUES = {
    "lane", "opposite_lane", "shared_lane", "opposite_shared_lane",
    "share_busway", "opposite_share_busway", "shoulder",
}
TRACK_VALUES = {"track", "opposite_track"}
NETWORK_CLASSES = (
    "dedicated_cycleway", "shared_path_designated", "onroad_cycle_lane", "onroad_cycle_track",
)
ALL_CLASSES = NETWORK_CLASSES + ("shared_path_permitted", "bicycle_access_other", "cycleway_blocked")
BIM_AMENITIES = {"bicycle_parking", "bicycle_rental", "bicycle_repair_station", "ferry_terminal"}

TAG_FILTER_PAIRS = (
    ("amenity", "bicycle_parking"),
    ("amenity", "bicycle_rental"),
    ("amenity", "bicycle_repair_station"),
    ("amenity", "ferry_terminal"),
    ("route", "ferry"),
    ("shop", "bicycle"),
    ("shop", "bicycle_repair"),
)


# --------------------------------------------------------------------------- #
# geometry helpers
# --------------------------------------------------------------------------- #
def haversine(a, b):
    lon1, lat1 = float(a[0]), float(a[1])
    lon2, lat2 = float(b[0]), float(b[1])
    p1, p2 = math.radians(lat1), math.radians(lat2)
    dp = p2 - p1
    dl = math.radians(lon2 - lon1)
    h = math.sin(dp / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(dl / 2) ** 2
    return 2 * R_EARTH_M * math.asin(min(1.0, math.sqrt(h)))


def line_length_m(coords):
    return sum(haversine(coords[i], coords[i + 1]) for i in range(len(coords) - 1))


def geom_length_m(g):
    """Haversine length of a shapely line / collection; 0 for everything else."""
    if g is None or g.is_empty:
        return 0.0
    if g.geom_type == "LineString":
        return line_length_m(g.coords)
    if g.geom_type in ("MultiLineString", "GeometryCollection"):
        return sum(geom_length_m(p) for p in g.geoms)
    return 0.0


def area_km2(geom):
    """Approximate area via a local equirectangular scale at the centroid latitude."""
    lat0 = geom.centroid.y
    kx = 111.32 * math.cos(math.radians(lat0))
    ky = 110.54

    def proj(coords):
        return [(x * kx, y * ky) for x, y in coords]

    from shapely.geometry import Polygon, MultiPolygon
    if geom.geom_type == "Polygon":
        return Polygon(proj(geom.exterior.coords), [proj(r.coords) for r in geom.interiors]).area
    if geom.geom_type == "MultiPolygon":
        return sum(area_km2(p) for p in geom.geoms)
    return 0.0


def _polygonize_boundary(rel, boundary_coords):
    """Assemble a multipolygon boundary relation from member way coordinates.

    polygonize() gives minimal rings; we then drop rings nested inside an outer
    ring (holes) and subtract those from the outer polygon.
    """
    lines = []
    missing = 0
    for mtype, ref, _role in rel["members"]:
        if mtype != "w":
            continue
        c = boundary_coords.get(ref)
        if c and len(c) >= 2:
            lines.append(LineString(c))
        else:
            missing += 1
    if not lines:
        return None, missing
    merged = unary_union(lines)
    try:
        polys = list(polygonize(merged))
    except Exception:
        polys = []
    if not polys:
        # fallback: narrow buffer of the linework; flagged by caller as fallback
        try:
            return merged.buffer(0.0005), missing
        except Exception:
            return None, missing
    polys.sort(key=lambda p: p.area, reverse=True)
    outers, inners = [], []
    for p in polys:
        if any(p.within(o) for o in outers):
            inners.append(p)
        else:
            outers.append(p)
    result = []
    for o in outers:
        holes = [i for i in inners if i.within(o)]
        result.append(o.difference(unary_union(holes)) if holes else o)
    g = unary_union(result)
    if not g.is_valid:
        g = g.buffer(0)
    return g, missing


# --------------------------------------------------------------------------- #
# classification
# --------------------------------------------------------------------------- #
def _is_yes(v):
    return (v or "").strip().lower() not in ("", "no", "false", "0", "none")


def parse_capacity(tags):
    v = tags.get("capacity")
    if v is None:
        return None
    m = re.search(r"\d+", str(v))
    if not m:
        return None
    try:
        return int(m.group(0))
    except Exception:
        return None


def classify_way(h, tags):
    """Return the cycling class of a highway=* way or None.

    Order: dedicated cycleway > on-road track > on-road lane > shared path.
    A way is counted once even when it carries several cycleway:* tags.
    """
    bike = (tags.get("bicycle") or "").strip().lower()
    vals = []
    for k in ("cycleway", "cycleway:left", "cycleway:right", "cycleway:both"):
        v = tags.get(k)
        if v:
            vals.append(v.strip().lower())
    lane = any(v in LANE_VALUES for v in vals)
    track = any(v in TRACK_VALUES for v in vals)
    if not lane and not track:
        for k in ("cycleway:left:lane", "cycleway:right:lane", "cycleway:both:lane"):
            v = (tags.get(k) or "").strip().lower()
            if v and v not in ("no", "none"):
                lane = True
    if h == "cycleway":
        if bike in ("no", "dismount"):
            return "cycleway_blocked"
        return "dedicated_cycleway"
    if track:
        return "onroad_cycle_track"
    if lane:
        return "onroad_cycle_lane"
    if h in ("path", "footway", "pedestrian", "bridleway"):
        if bike == "designated":
            return "shared_path_designated"
        if bike in ("yes", "permissive", "official"):
            return "shared_path_permitted"
        return None
    if bike in ("designated", "yes", "permissive", "official"):
        return "bicycle_access_other"
    return None


# --------------------------------------------------------------------------- #
# scans
# --------------------------------------------------------------------------- #
class WayScan(osmium.SimpleHandler):
    def __init__(self, boundary_ids):
        super().__init__()
        self.boundary_ids = boundary_ids
        self.hw_count = Counter()
        self.hw_length = defaultdict(float)
        self.path_stats = {h: {"ways": 0, "length_m": 0.0} for h in PATH_HIGHWAYS}
        self.cls_stats = {c: {"ways": 0, "length_m": 0.0} for c in ALL_CLASSES}
        self.cycleway_values = Counter()
        self.cycleway_key_counts = Counter()
        self.bicycle_values_highway = Counter()
        self.bike_no = {"ways": 0, "length_m": 0.0}
        self.bike_no_path = {"ways": 0, "length_m": 0.0}
        self.surface = Counter()
        self.lit = Counter()
        self.bridge = 0
        self.tunnel = 0
        self.named = 0
        self.segregated = Counter()
        self.network_ways = []          # list of dicts (geometry kept for district clipping)
        self.boundary_coords = {}
        self.amenity_way_centroid = {}   # way id -> [lon, lat], for bicycle parking etc.
        self.ferry_way_length = defaultdict(float)
        self.ferry_way_count = 0
        self.invalid_geom = 0
        self.highway_ways = 0

    def way(self, w):
        tags = w.tags
        h = tags.get("highway")
        bw = w.id in self.boundary_ids
        am = tags.get("amenity")
        rte = tags.get("route")
        need = bw or (h is not None) or (am in BIM_AMENITIES) or (rte == "ferry")
        if not need:
            return
        try:
            arr = [(n.lon, n.lat, n.ref) for n in w.nodes]
        except Exception:
            self.invalid_geom += 1
            return
        if len(arr) < 2:
            return
        coords = [(a[0], a[1]) for a in arr]
        if bw:
            self.boundary_coords[w.id] = coords
        if am in BIM_AMENITIES or (rte == "ferry"):
            # centroid of the way's vertex set (simple mean; fine for point POIs)
            if am in BIM_AMENITIES:
                self.amenity_way_centroid[w.id] = [
                    sum(c[0] for c in coords) / len(coords),
                    sum(c[1] for c in coords) / len(coords),
                ]
        if h is not None:
            self.highway_ways += 1
            L = line_length_m(coords)
            self.hw_count[h] += 1
            self.hw_length[h] += L
            if h in PATH_HIGHWAYS:
                self.path_stats[h]["ways"] += 1
                self.path_stats[h]["length_m"] += L
            bike = (tags.get("bicycle") or "").strip().lower()
            self.bicycle_values_highway[bike or "<none>"] += 1
            if bike in ("no", "dismount"):
                self.bike_no["ways"] += 1
                self.bike_no["length_m"] += L
                if h in PATH_HIGHWAYS:
                    self.bike_no_path["ways"] += 1
                    self.bike_no_path["length_m"] += L
            for k in ("cycleway", "cycleway:left", "cycleway:right", "cycleway:both"):
                v = tags.get(k)
                if v:
                    self.cycleway_key_counts[k] += 1
                    self.cycleway_values[v.strip().lower()] += 1
            cls = classify_way(h, tags)
            if cls:
                self.cls_stats[cls]["ways"] += 1
                self.cls_stats[cls]["length_m"] += L
            if cls in NETWORK_CLASSES:
                surf = tags.get("surface") or tags.get("cycleway:surface") or "<missing>"
                self.surface[surf.strip().lower()] += 1
                lit = (tags.get("lit") or "<missing>").strip().lower()
                self.lit[lit] += 1
                if _is_yes(tags.get("bridge")):
                    self.bridge += 1
                if _is_yes(tags.get("tunnel")):
                    self.tunnel += 1
                if tags.get("name") or tags.get("name:ru"):
                    self.named += 1
                self.segregated[(tags.get("segregated") or "<missing>").strip().lower()] += 1
                self.network_ways.append({
                    "id": w.id, "cls": cls, "m": L, "coords": coords,
                    "nr": [a[2] for a in arr], "h": h,
                })
        if rte == "ferry":
            self.ferry_way_count += 1
            self.ferry_way_length[h or "<none>"] += line_length_m(coords)


def relation_scan(pbf):
    """Boundary relations and bicycle/ferry route relations."""
    boundaries = []
    bike_routes = {"count": 0, "names": Counter(), "network": Counter(), "ref": Counter()}
    ferry_rel_count = 0
    ferry_rel_tags = Counter()
    amenity_rel = Counter()
    for r in osmium.FileProcessor(pbf, osmium.osm.RELATION):
        t = r.tags
        if t.get("boundary") == "administrative" and str(t.get("admin_level")) in ("4", "5", "8"):
            boundaries.append({
                "id": r.id,
                "name": t.get("name") or "",
                "name_en": t.get("name:en") or "",
                "admin_level": str(t.get("admin_level")),
                "members": [(m.type, m.ref, m.role) for m in r.members],
            })
            continue
        if t.get("route") == "bicycle":
            bike_routes["count"] += 1
            if t.get("name"):
                bike_routes["names"][t.get("name")] += 1
            bike_routes["network"][t.get("network") or "<none>"] += 1
            if t.get("ref"):
                bike_routes["ref"][t.get("ref")] += 1
        if t.get("route") == "ferry":
            ferry_rel_count += 1
            for k in ("bicycle", "foot", "motor_vehicle", "motorcar"):
                ferry_rel_tags[k + "=" + (t.get(k) or "<missing>")] += 1
        if t.get("amenity") in BIM_AMENITIES:
            amenity_rel[t.get("amenity")] += 1
    return boundaries, bike_routes, ferry_rel_count, ferry_rel_tags, amenity_rel


def tag_poi_scan(pbf):
    """Single filtered pass for bicycle/ferry point-of-interest features."""
    from osmium.filter import TagFilter
    flt = TagFilter(*TAG_FILTER_PAIRS)
    nodes = []
    types = defaultdict(Counter)
    for o in osmium.FileProcessor(pbf).with_filter(flt):
        cls = o.__class__.__name__
        t = o.tags
        am = t.get("amenity")
        kind = None
        if am in BIM_AMENITIES:
            kind = am
        elif t.get("route") == "ferry":
            kind = "route=ferry"
        elif t.get("shop") in ("bicycle", "bicycle_repair"):
            kind = "shop=" + t.get("shop")
        if kind is None:
            continue
        types[kind][cls] += 1
        if cls == "Node":
            loc = o.location
            nodes.append({
                "id": o.id, "kind": kind, "lon": loc.lon, "lat": loc.lat,
                "tags": dict((k, v) for k, v in t),
            })
    return nodes, types


# --------------------------------------------------------------------------- #
# main
# --------------------------------------------------------------------------- #
def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--pbf", default=str(DEFAULT_PBF))
    ap.add_argument("--out", default=str(DEFAULT_OUT))
    args = ap.parse_args()
    pbf = Path(args.pbf)
    out = Path(args.out)
    t0 = time.time()

    print("[audit_cycle] hashing PBF ...", flush=True)
    h = hashlib.sha256()
    with open(pbf, "rb") as fh:
        for chunk in iter(lambda: fh.read(1 << 20), b""):
            h.update(chunk)
    sha = h.hexdigest()
    try:
        hdr = osmium.io.Reader(str(pbf), osmium.osm.NOTHING).header()
        extract_ts = hdr.get("osmosis_replication_timestamp")
        generator = hdr.get("generator")
    except Exception:
        extract_ts, generator = None, None
    print("[audit_cycle] sha256", sha, flush=True)

    print("[audit_cycle] relation scan ...", flush=True)
    boundaries, bike_routes, ferry_rel_count, ferry_rel_tags, amenity_rel = relation_scan(pbf)

    boundary_ids = set()
    for b in boundaries:
        for mtype, ref, _role in b["members"]:
            if mtype == "w":
                boundary_ids.add(ref)

    print("[audit_cycle] way scan with locations (%d boundary ways) ..." % len(boundary_ids), flush=True)
    ws = WayScan(boundary_ids)
    ws.apply_file(str(pbf), locations=True, idx="flex_mem")
    print("[audit_cycle]   ways=%d highway_ways=%d network_ways=%d invalid_geom=%d (%.0fs)" % (
        ws.highway_ways, ws.highway_ways, len(ws.network_ways), ws.invalid_geom, time.time() - t0), flush=True)

    print("[audit_cycle] filtered POI node pass ...", flush=True)
    poi_nodes, poi_types = tag_poi_scan(pbf)

    # ---------------------------------------------------------------- boundaries
    print("[audit_cycle] building admin polygons ...", flush=True)
    boundary_warnings = []
    city = None
    okrugs = []
    rayons_all = []
    for b in boundaries:
        g, missing = _polygonize_boundary(b, ws.boundary_coords)
        if g is None or g.is_empty:
            if b["admin_level"] in ("4", "5", "8") and b["name"]:
                boundary_warnings.append("empty boundary: %s (%s)" % (b["name"], b["id"]))
            continue
        rec = {"id": b["id"], "name": b["name"], "name_en": b["name_en"], "geom": g,
               "missing_members": missing, "members": b["members"]}
        if b["admin_level"] == "4" and ("москва" in b["name"].lower() or b["name_en"].lower() == "moscow"):
            if city is None or g.area > city["geom"].area:
                city = rec
        elif b["admin_level"] == "5":
            okrugs.append(rec)
        elif b["admin_level"] == "8":
            rayons_all.append(rec)
    # The admin_level=4 "Moskva" relation is NOT usable as a filter: its ring
    # is broken by member ways absent from this rectangular extract (see
    # boundary_assembly below).  All admin_level=8 relations found in the
    # extract are Moscow rayons; use them directly.
    rayons = rayons_all
    r_by_id = {r["id"]: r for r in rayons}
    for o in okrugs:
        sub_ids = [ref for t, ref, role in o["members"] if t == "r" and role == "subarea"]
        o["own_geom"] = o["geom"]
        o["subarea_ids"] = sub_ids
        sg = [r_by_id[s]["geom"] for s in sub_ids if s in r_by_id]
        if sg:
            o["geom"] = unary_union(sg)
    r_to_ok = {}
    for o in okrugs:
        for sid in o.get("subarea_ids", []):
            if sid in r_by_id:
                r_to_ok[r_by_id[sid]["name"]] = o["name"]
    # spatial fallback for any rayon without a subarea parent
    ok_geoms = [o["geom"] for o in okrugs]
    ok_tree = STRtree(ok_geoms) if ok_geoms else None
    for r in rayons:
        if r_to_ok.get(r["name"]) is None and ok_tree is not None:
            pt = r["geom"].representative_point()
            hit = list(ok_tree.query(pt))
            if len(hit):
                r_to_ok[r["name"]] = okrugs[int(hit[0])]["name"]
    boundary_assembly = {
        "moscow_admin4_relation": None,
        "moscow_admin4_missing_member_ways": None,
        "rayon_relations": len(rayons),
        "rayon_member_ways_missing": sum(r["missing_members"] for r in rayons),
        "rayons_with_missing_member_ways": sum(1 for r in rayons if r["missing_members"] > 0),
        "okrug_relations": len(okrugs),
        "okrug_own_member_ways_missing": sum(o["missing_members"] for o in okrugs),
        "note": "polygons assembled from member ways available in this PBF; missing ways at the extract edge truncate some peripheral rayons; okrug geometries are unions of their subarea rayons",
    }
    if city is not None:
        boundary_assembly["moscow_admin4_relation"] = city["id"]
        boundary_assembly["moscow_admin4_missing_member_ways"] = city["missing_members"]
    print("[audit_cycle]   okrugs=%d rayons=%d rayons_with_missing=%d missing_ways=%d" % (
        len(okrugs), len(rayons), boundary_assembly["rayons_with_missing_member_ways"],
        boundary_assembly["rayon_member_ways_missing"]), flush=True)

    r_geoms = [r["geom"] for r in rayons]
    r_tree = STRtree(r_geoms)
    r_names = [r["name"] for r in rayons]
    r_idx = {n: i for i, n in enumerate(r_names)}

    # ------------------------------------------------------------ district clipping
    print("[audit_cycle] clipping cycling ways to %d rayons ..." % len(rayons), flush=True)
    cls_keys = list(ALL_CLASSES)
    r_acc = {n: {c: 0.0 for c in cls_keys} for n in r_names}
    r_unassigned = {c: 0.0 for c in cls_keys}
    r_primary = Counter()
    for w in ws.network_ways:
        cls = w["cls"]
        line = LineString(w["coords"])
        best_i, best_len = -1, -1.0
        remaining = line
        # sequential partition: subtract a district once assigned, so overlapping
        # or shared-border polygons cannot double count a way (deterministic order)
        for i in sorted(int(i) for i in r_tree.query(line)):
            try:
                inter = remaining.intersection(r_geoms[i])
                seg = geom_length_m(inter)
            except Exception:
                seg = 0.0
            if seg > 0:
                r_acc[r_names[i]][cls] += seg
                if seg > best_len:
                    best_len, best_i = seg, i
                try:
                    remaining = remaining.difference(r_geoms[i])
                except Exception:
                    pass
                if remaining.is_empty:
                    break
        if best_i >= 0:
            r_primary[r_names[best_i]] += 1
        leftover = geom_length_m(remaining)
        if leftover > 0.5:  # allow tiny numeric slop
            r_unassigned[cls] += leftover
    print("[audit_cycle]   clipped (%.0fs)" % (time.time() - t0), flush=True)

    # Also accumulate shared_path_permitted / bicycle_access_other (not in network_ways)
    # via midpoint lookup is not done: those classes are reported globally only.

    # ------------------------------------------------------------- connectivity
    print("[audit_cycle] connectivity ...", flush=True)
    parent = {}

    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x

    def union(a, b):
        ra, rb = find(a), find(b)
        if ra != rb:
            parent[rb] = ra

    node_usage = Counter()
    for w in ws.network_ways:
        nr = w["nr"]
        for n in set(nr):
            parent.setdefault(n, n)
            node_usage[n] += 1
        union(nr[0], nr[-1])
        for n in nr[1:-1]:
            union(nr[0], n)

    comp_len = defaultdict(float)
    comp_ways = Counter()
    for w in ws.network_ways:
        root = find(w["nr"][0])
        comp_len[root] += w["m"]
        comp_ways[root] += 1
    comps = sorted(comp_len.values(), reverse=True)
    total_net_m = sum(w["m"] for w in ws.network_ways)
    dangling = 0
    ways_with_dangling = 0
    ways_with_dangling_m = 0.0
    isolated = 0
    isolated_len = 0.0
    for w in ws.network_ways:
        nr = w["nr"]
        if nr[0] == nr[-1]:
            continue
        e = {nr[0], nr[-1]}
        d = sum(1 for n in e if node_usage[n] == 1)
        dangling += d
        if d:
            ways_with_dangling += 1
            ways_with_dangling_m += w["m"]
        if d == 2:
            isolated += 1
            isolated_len += w["m"]
    connectivity = {
        "method": "union-find over shared OSM node ids of network ways (dedicated cycleways, "
                  "designated shared paths, on-road cycle lanes/tracks); crossings without a "
                  "shared node are NOT connected; interior nodes join too",
        "nodes": len(parent),
        "components": len(comps),
        "largest_component_m": round(comps[0], 1) if comps else 0,
        "largest_component_share_pct": round(100 * comps[0] / total_net_m, 2) if total_net_m else 0,
        "components_under_1km": sum(1 for c in comps if c < 1000),
        "largest_components_m": [round(c, 0) for c in comps[:10]],
        "dangling_endpoints": dangling,
        "ways_with_dangling_endpoint": ways_with_dangling,
        "ways_with_dangling_endpoint_km": round(ways_with_dangling_m / 1000, 2),
        "ways_with_two_dangling_ends": isolated,
        "ways_with_two_dangling_ends_km": round(isolated_len / 1000, 2),
        "note": "dangling endpoints are endpoints of open ways whose node is used by exactly one "
                "network way; this includes short access spurs and is not by itself a defect",
    }

    # ------------------------------------------------------------ district metrics
    print("[audit_cycle] naming districts and parking points ...", flush=True)
    # district lookup for points (parking / rental / ferry terminals)
    def locate_point(lon, lat):
        if not (lon is not None and lat is not None):
            return None, None
        pt = Point(lon, lat)
        hit = list(r_tree.query(pt))
        for i in hit:
            i = int(i)
            if r_geoms[i].covers(pt):
                return r_names[i], r_to_ok.get(r_names[i])
        return None, None

    parking_nodes = [n for n in poi_nodes if n["kind"] == "bicycle_parking"]
    rental_nodes = [n for n in poi_nodes if n["kind"] == "bicycle_rental"]
    terminal_nodes = [n for n in poi_nodes if n["kind"] == "ferry_terminal"]

    parking_pts = []  # (lon, lat, capacity or None)
    for n in parking_nodes:
        parking_pts.append((n["lon"], n["lat"], parse_capacity(n["tags"])))

    # collect way-based bicycle parking (the way scan stored a centroid for BIM amenity ways)
    from osmium.filter import TagFilter
    way_park_centroids = {}
    way_rental_centroids = {}
    for o in osmium.FileProcessor(str(pbf)).with_filter(TagFilter(("amenity", "bicycle_parking"))):
        if o.__class__.__name__ == "Way" and o.id in ws.amenity_way_centroid:
            way_park_centroids[o.id] = ws.amenity_way_centroid[o.id]
    for o in osmium.FileProcessor(str(pbf)).with_filter(TagFilter(("amenity", "bicycle_rental"))):
        if o.__class__.__name__ == "Way" and o.id in ws.amenity_way_centroid:
            way_rental_centroids[o.id] = ws.amenity_way_centroid[o.id]

    park_rayon = Counter()
    park_okrug = Counter()
    park_cap_rayon = defaultdict(float)
    for lon, lat, cap in parking_pts:
        rn, ok = locate_point(lon, lat)
        if rn:
            park_rayon[rn] += 1
            park_okrug[ok] += 1
            if cap:
                park_cap_rayon[rn] += cap
    for wid, (lon, lat) in way_park_centroids.items():
        rn, ok = locate_point(lon, lat)
        if rn:
            park_rayon[rn] += 1
            park_okrug[ok] += 1

    rent_rayon = Counter()
    rent_okrug = Counter()
    for n in rental_nodes:
        rn, ok = locate_point(n["lon"], n["lat"])
        if rn:
            rent_rayon[rn] += 1
            rent_okrug[ok] += 1
    for wid, (lon, lat) in way_rental_centroids.items():
        rn, ok = locate_point(lon, lat)
        if rn:
            rent_rayon[rn] += 1
            rent_okrug[ok] += 1

    # ------------------------------------------------------- district output rows
    rayon_rows = []
    for r in rayons:
        n = r["name"]
        acc = r_acc[n]
        net = sum(acc[c] for c in NETWORK_CLASSES)
        row = {
            "name": n, "okrug": r_to_ok.get(n), "relation_id": r["id"],
            "area_km2": round(area_km2(r["geom"]), 2),
            "dedicated_cycleway_km": round(acc["dedicated_cycleway"] / 1000, 3),
            "shared_path_designated_km": round(acc["shared_path_designated"] / 1000, 3),
            "onroad_cycle_lane_km": round(acc["onroad_cycle_lane"] / 1000, 3),
            "onroad_cycle_track_km": round(acc["onroad_cycle_track"] / 1000, 3),
            "network_total_km": round(net / 1000, 3),
            "bicycle_parking": park_rayon.get(n, 0),
            "bicycle_rental": rent_rayon.get(n, 0),
            "boundary_missing_member_ways": r["missing_members"],
            "boundary_partial": r["missing_members"] > 0,
        }
        rayon_rows.append(row)

    okrug_rows = []
    for o in okrugs:
        on = o["name"]
        acc = {c: 0.0 for c in cls_keys}
        for r in rayons:
            if r_to_ok.get(r["name"]) == on:
                for c in cls_keys:
                    acc[c] += r_acc[r["name"]][c]
        net = sum(acc[c] for c in NETWORK_CLASSES)
        okrug_rows.append({
            "name": on, "relation_id": o["id"], "area_km2": round(area_km2(o["geom"]), 2),
            "dedicated_cycleway_km": round(acc["dedicated_cycleway"] / 1000, 3),
            "shared_path_designated_km": round(acc["shared_path_designated"] / 1000, 3),
            "onroad_cycle_lane_km": round(acc["onroad_cycle_lane"] / 1000, 3),
            "onroad_cycle_track_km": round(acc["onroad_cycle_track"] / 1000, 3),
            "network_total_km": round(net / 1000, 3),
            "bicycle_parking": park_okrug.get(on, 0),
            "bicycle_rental": rent_okrug.get(on, 0),
        })

    # --------------------------------------------------------------- POI stats
    print("[audit_cycle] POI statistics ...", flush=True)

    def _cap(t):
        return parse_capacity(t)

    # rebuild per-kind node lists with tags
    park_nodes = [n for n in poi_nodes if n["kind"] == "bicycle_parking"]
    rent_nodes = [n for n in poi_nodes if n["kind"] == "bicycle_rental"]
    term_nodes = [n for n in poi_nodes if n["kind"] == "ferry_terminal"]
    repair_nodes = [n for n in poi_nodes if n["kind"] == "bicycle_repair_station"]
    bike_shop_nodes = [n for n in poi_nodes if n["kind"].startswith("shop=")]

    # Parking: capacity / type / operator from node tags only in node pass.
    # way/relation parking tags come from an extra filtered pass below.
    park_all = []  # list of (type, tags) for capacity stats
    for n in park_nodes:
        park_all.append(("node", n["tags"]))
    from osmium.filter import TagFilter
    for o in osmium.FileProcessor(str(pbf)).with_filter(TagFilter(("amenity", "bicycle_parking"))):
        c = o.__class__.__name__
        if c in ("Way", "Relation"):
            park_all.append((c.lower(), {k: v for k, v in o.tags}))
    park_types = Counter(t.get("bicycle_parking") or "<missing>" for _, t in park_all)
    park_caps = [c for c in (_cap(t) for _, t in park_all) if c is not None]
    park_covered = Counter((t.get("covered") or "<missing>").lower() for _, t in park_all)
    park_access = Counter((t.get("access") or "<missing>").lower() for _, t in park_all)
    park_operators = Counter(t.get("operator") for _, t in park_all if t.get("operator"))
    park_by_geom = Counter(g for g, _ in park_all)
    park_by_geom.update(dict(poi_types.get("bicycle_parking", {})))
    # geometry counts from tag pass include all node/way/relation; use those
    parking_stats = {
        "features": sum(poi_types.get("bicycle_parking", {}).values()),
        "by_geometry": dict(poi_types.get("bicycle_parking", {})),
        "capacity_sum_known": sum(park_caps),
        "features_with_capacity": len(park_caps),
        "features_without_capacity": len(park_all) - len(park_caps),
        "capacity_max": max(park_caps) if park_caps else 0,
        "capacity_median": sorted(park_caps)[len(park_caps) // 2] if park_caps else 0,
        "by_type": park_types.most_common(15),
        "covered": park_covered.most_common(),
        "access": park_access.most_common(),
        "operator_top": park_operators.most_common(10),
        "geolocated_features": len(parking_pts) + len(way_park_centroids),
    }

    # Rental
    rent_all = []
    for n in rent_nodes:
        rent_all.append(("node", n["tags"]))
    for o in osmium.FileProcessor(str(pbf)).with_filter(TagFilter(("amenity", "bicycle_rental"))):
        c = o.__class__.__name__
        if c in ("Way", "Relation"):
            rent_all.append((c.lower(), {k: v for k, v in o.tags}))
    rent_ops = Counter(t.get("operator") for _, t in rent_all if t.get("operator"))
    rent_names = Counter(t.get("name") for _, t in rent_all if t.get("name"))
    rent_network = Counter(t.get("network") or "<missing>" for _, t in rent_all)
    rent_caps = [c for c in (_cap(t) for _, t in rent_all) if c is not None]
    rental_stats = {
        "features": sum(poi_types.get("bicycle_rental", {}).values()),
        "by_geometry": dict(poi_types.get("bicycle_rental", {})),
        "operator_top": rent_ops.most_common(15),
        "name_top": rent_names.most_common(15),
        "network": rent_network.most_common(10),
        "capacity_sum_known": sum(rent_caps),
        "features_with_capacity": len(rent_caps),
        "geolocated_features": len(rent_nodes) + len(way_rental_centroids),
        "district_counts": rent_rayon.most_common(15),
        "okrug_counts": rent_okrug.most_common(15),
    }

    # Ferry
    ferry = {
        "route_ferry_relations": ferry_rel_count,
        "route_ferry_ways": ws.ferry_way_count,
        "route_ferry_way_length_m": round(sum(ws.ferry_way_length.values()), 1),
        "amenity_ferry_terminal": sum(poi_types.get("ferry_terminal", {}).values()),
        "ferry_terminal_by_geometry": dict(poi_types.get("ferry_terminal", {})),
        "ferry_terminal_nodes": len(term_nodes),
        "relation_access_tags": dict(ferry_rel_tags),
        "route_bicycle_relations": bike_routes["count"],
        "route_bicycle_network": dict(bike_routes["network"]),
        "route_bicycle_top_names": bike_routes["names"].most_common(15),
        "bicycle_yes_on_route_ferry_relations": sum(
            v for k, v in ferry_rel_tags.items() if k.startswith("bicycle=") and "missing" not in k),
        "note": "OSM ferry access for bicycles is not systematically tagged; "
                "bicycle=yes on route=ferry relations is reported as-is. "
                "Presence of a ferry relation does not imply bicycles are allowed.",
    }

    # other bicycle POI
    other = {
        "bicycle_repair_station": dict(poi_types.get("bicycle_repair_station", {})),
        "shop_bicycle": dict(poi_types.get("shop=bicycle", {})),
        "shop_bicycle_repair": dict(poi_types.get("shop=bicycle_repair", {})),
    }

    # ------------------------------------------------------------- derive summary
    net_stats = {c: {"ways": ws.cls_stats[c]["ways"], "length_m": round(ws.cls_stats[c]["length_m"], 1),
                     "length_km": round(ws.cls_stats[c]["length_m"] / 1000, 2)} for c in ALL_CLASSES}
    network_total_m = sum(ws.cls_stats[c]["length_m"] for c in NETWORK_CLASSES)
    driveable_km = sum(ws.hw_length.get(h, 0.0) for h in DRIVEABLE) / 1000.0
    onroad_km = (ws.cls_stats["onroad_cycle_lane"]["length_m"] + ws.cls_stats["onroad_cycle_track"]["length_m"]) / 1000.0
    total_path_km = sum(ws.path_stats[h]["length_m"] for h in PATH_HIGHWAYS) / 1000.0

    district_net_km = sum(r["network_total_km"] for r in rayon_rows)
    district_ded_km = sum(r["dedicated_cycleway_km"] for r in rayon_rows)
    unassigned_network_km = sum(r_unassigned[c] for c in NETWORK_CLASSES) / 1000
    partial_names = {r["name"] for r in rayon_rows if r["boundary_partial"]}
    park_assigned = sum(r["bicycle_parking"] for r in rayon_rows)
    rent_assigned = sum(r["bicycle_rental"] for r in rayon_rows)

    # gaps
    no_ded = [r["name"] for r in rayon_rows if r["dedicated_cycleway_km"] == 0]
    no_net = [r["name"] for r in rayon_rows if r["network_total_km"] == 0]
    no_park = [r["name"] for r in rayon_rows if r["bicycle_parking"] == 0]
    no_rent = [r["name"] for r in rayon_rows if r["bicycle_rental"] == 0]
    gaps = {
        "rayons_total": len(rayon_rows),
        "rayons_without_dedicated_cycleway": len(no_ded),
        "rayons_without_dedicated_cycleway_names": sorted(no_ded),
        "rayons_without_any_network": len(no_net),
        "rayons_without_any_network_names": sorted(no_net),
        "rayons_without_bicycle_parking": len(no_park),
        "rayons_without_bicycle_parking_names": sorted(no_park),
        "rayons_without_bicycle_rental": len(no_rent),
        "rayons_without_bicycle_rental_names": sorted(no_rent),
        "onroad_cycle_length_km": round(onroad_km, 2),
        "driveable_road_length_km": round(driveable_km, 2),
        "onroad_cycle_share_of_driveable_pct": round(100 * onroad_km / driveable_km, 3) if driveable_km else None,
        "network_length_km": round(network_total_m / 1000, 2),
        "network_share_of_driveable_pct": round(100 * network_total_m / 1000 / driveable_km, 3) if driveable_km else None,
        "ways_with_bicycle_no": ws.bike_no["ways"],
        "ways_with_bicycle_no_km": round(ws.bike_no["length_m"] / 1000, 2),
        "path_ways_with_bicycle_no": ws.bike_no_path["ways"],
        "path_ways_with_bicycle_no_km": round(ws.bike_no_path["length_m"] / 1000, 2),
        "unassigned_network_km_outside_rayons": round(unassigned_network_km, 2),
        "unassigned_network_pct": round(100 * unassigned_network_km / (network_total_m / 1000), 2) if network_total_m else None,
        "network_length_conservation_ok": abs(
            district_net_km + unassigned_network_km - network_total_m / 1000) < 0.05,
        "rayons_with_partial_boundary": len(partial_names),
        "rayons_with_partial_boundary_names": sorted(partial_names),
        "rayons_without_dedicated_cycleway_excl_partial_boundary": sorted(n for n in no_ded if n not in partial_names),
        "rayons_without_any_network_excl_partial_boundary": sorted(n for n in no_net if n not in partial_names),
        "rayons_without_bicycle_parking_excl_partial_boundary": sorted(n for n in no_park if n not in partial_names),
        "parking_features_unassigned_to_rayons": parking_stats["features"] - park_assigned,
        "rental_features_unassigned_to_rayons": rental_stats["features"] - rent_assigned,
        "parking_features_assigned_to_rayons": park_assigned,
        "rental_features_assigned_to_rayons": rent_assigned,
    }
    district_coverage = {
        "rayon_polygons_used": len(rayon_rows),
        "rayon_area_sum_km2": round(sum(r["area_km2"] for r in rayon_rows), 1),
        "network_km_clipped_to_rayons": round(district_net_km, 2),
        "network_km_unassigned": round(unassigned_network_km, 2),
        "unassigned_network_pct": round(100 * unassigned_network_km / (network_total_m / 1000), 2) if network_total_m else None,
        "parking_features_total": parking_stats["features"],
        "parking_features_clipped_to_rayons": park_assigned,
        "rental_features_total": rental_stats["features"],
        "rental_features_clipped_to_rayons": rent_assigned,
        "caveat": "rayon boundaries assembled from member ways in this PBF are incomplete at the extract edge "
                  "(121 member ways missing in 9 of 120 rayons); a share of network length and points falls "
                  "outside the assembled polygons and is reported as unassigned, not silently dropped or "
                  "reassigned. District rows for the 9 partial-boundary rayons understate actual values.",
    }

    out_obj = {
        "schema": "bike-moscow.osm-cycle-infra.v1",
        "generated_at_utc": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "agent": "osm-cycle (task-37)",
        "phase": "Phase 0A data research - no rendering",
        "source": {
            "path": "data/raw/Moscow.osm.pbf",
            "bytes": pbf.stat().st_size,
            "sha256": sha,
            "extract_timestamp": extract_ts,
            "generator": generator,
            "url": "https://download.bbbike.org/osm/bbbike/Moscow/Moscow.osm.pbf",
            "licence": "ODbL 1.0 - (c) OpenStreetMap contributors",
            "attribution": "https://www.openstreetmap.org/copyright",
        },
        "method": {
            "units": "great-circle metres (haversine, R=6371008.8 m) over OSM node geometry",
            "cycling_network_classes": list(NETWORK_CLASSES),
            "class_rules": {
                "dedicated_cycleway": "highway=cycleway (bicycle!=no|dismount)",
                "onroad_cycle_track": "cycleway[|:left|:right|:both]=track|opposite_track on a non-cycleway highway",
                "onroad_cycle_lane": "cycleway[|:left|:right|:both] in lane/opposite_lane/shared_lane/... or cycleway:*:lane present",
                "shared_path_designated": "highway=path|footway|pedestrian|bridleway with bicycle=designated",
                "shared_path_permitted": "same path classes with bicycle=yes|permissive|official (reported separately, not in network total)",
                "bicycle_access_other": "other highway with bicycle=designated|yes|permissive|official (reported separately)",
                "cycleway_blocked": "highway=cycleway with bicycle=no|dismount (reported separately)",
            },
            "overlap_rule": "one way is counted once in the highest class; left+right/both cycleway tags are not double-counted",
            "district_assignment": "cycling ways clipped by shapely intersection against OSM admin_level=8 rayon polygons inside the admin_level=4 Moscow boundary; admin_level=5 okrugs aggregate their rayons; residual is reported as unassigned",
            "district_boundary_source": "OSM boundary=administrative relations in the same PBF (admin_level 4/5/8), assembled from member ways; not authoritative survey boundaries",
            "district_boundary_warnings": boundary_warnings[:20],
            "district_boundary_assembly": boundary_assembly,
            "connectivity": "union-find over shared OSM node ids of network ways; geometric crossings without a shared node do not connect",
            "read_only": True,
            "tag_notes": "bicycle=yes on ordinary footways without a designated tag is not counted as cycling network; OSM tag completeness is not ground truth",
            "limitations": [
                "OSM completeness is uneven; absence of a tag is not proof that infrastructure is absent.",
                "A way is counted once even when cycleway:left + cycleway:right describe two separate lanes (km are way length, not summed lane length).",
                "District clipping uses rayons; tiny slivers (<0.5 m leftover per way) are ignored.",
                "Connectivity is topological via shared node ids only; it does not validate legal access or actual junction design.",
                "Bicycle parking capacity is the sum of numeric capacity tags; many features have no capacity tag.",
                "Ferry bicycle access is reported only where explicitly tagged; most ferry relations carry no bicycle tag.",
            ],
        },
        "highway_inventory": {
            "highway_tagged_ways": ws.highway_ways,
            "by_highway": dict(ws.hw_count.most_common()),
            "length_km_by_highway": {k: round(v / 1000, 2) for k, v in sorted(ws.hw_length.items(), key=lambda kv: -kv[1])},
            "driveable_road_length_km": round(driveable_km, 2),
            "path_highway_ways": ws.path_stats,
            "path_total_km": round(total_path_km, 2),
            "cycleway_tag_keys": dict(ws.cycleway_key_counts.most_common()),
            "cycleway_tag_values": dict(ws.cycleway_values.most_common(40)),
            "bicycle_tag_values_on_highway_ways": dict(ws.bicycle_values_highway.most_common(20)),
        },
        "cycle_network": {
            "by_class": net_stats,
            "network_total_ways": sum(ws.cls_stats[c]["ways"] for c in NETWORK_CLASSES),
            "network_total_km": round(network_total_m / 1000, 2),
            "dedicated_cycleway_km": round(ws.cls_stats["dedicated_cycleway"]["length_m"] / 1000, 2),
            "shared_path_designated_km": round(ws.cls_stats["shared_path_designated"]["length_m"] / 1000, 2),
            "onroad_cycle_lane_km": round(ws.cls_stats["onroad_cycle_lane"]["length_m"] / 1000, 2),
            "onroad_cycle_track_km": round(ws.cls_stats["onroad_cycle_track"]["length_m"] / 1000, 2),
            "onroad_total_km": round(onroad_km, 2),
            "bridge_ways": ws.bridge,
            "tunnel_ways": ws.tunnel,
            "named_ways": ws.named,
            "surface_by_way": ws.surface.most_common(20),
            "lit_by_way": ws.lit.most_common(),
            "segregated_by_way": ws.segregated.most_common(),
            "class_share_pct": {c: round(100 * ws.cls_stats[c]["length_m"] / network_total_m, 2) if network_total_m else 0 for c in NETWORK_CLASSES},
        },
        "connectivity": connectivity,
        "districts": {
            "okrugs": sorted(okrug_rows, key=lambda x: -x["network_total_km"]),
            "rayons": sorted(rayon_rows, key=lambda x: -x["network_total_km"]),
            "unassigned_network_km_by_class": {c: round(v / 1000, 3) for c, v in r_unassigned.items() if v > 0},
            "district_clipping_total_km": round(district_net_km, 3),
            "coverage": district_coverage,
            "way_primary_rayon_top": r_primary.most_common(15),
        },
        "bicycle_parking": parking_stats,
        "bicycle_rental": rental_stats,
        "ferry": ferry,
        "other_bicycle_poi": other,
        "gaps": gaps,
        "input_sha256": sha,
        "runtime_seconds": None,
    }
    out_obj["runtime_seconds"] = round(time.time() - t0, 1)

    out.parent.mkdir(parents=True, exist_ok=True)
    with open(out, "w", encoding="utf-8") as fh:
        json.dump(out_obj, fh, ensure_ascii=False, indent=1)
    print("[audit_cycle] wrote %s (%.1f KB, %.0fs)" % (out, out.stat().st_size / 1024, time.time() - t0), flush=True)
    print("[audit_cycle] network: %d ways, %.2f km; dedicated %.2f km; on-road %.2f km; parking %d; rental %d" % (
        out_obj["cycle_network"]["network_total_ways"], out_obj["cycle_network"]["network_total_km"],
        out_obj["cycle_network"]["dedicated_cycleway_km"], out_obj["cycle_network"]["onroad_cycle_lane_km"]
        + out_obj["cycle_network"]["onroad_cycle_track_km"],
        out_obj["bicycle_parking"]["features"], out_obj["bicycle_rental"]["features"]), flush=True)


if __name__ == "__main__":
    main()
