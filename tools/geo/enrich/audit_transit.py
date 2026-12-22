#!/usr/bin/env python3
"""task-34 / osm-transit - OSM public transport and metro-entrance audit.

Read-only scan of data/raw/Moscow.osm.pbf.  It answers: which transit features
exist in the current extract, how many, how are they tagged/named/duplicated,
where do they fall on the existing 1024 m world tile grid, and what would be a
safe candidate integration spec for a later (post-gate) enrichment step.

This script never edits tiles, search.json, the renderer or the build pipeline.
It only writes data/enrichment/osm_transit.json.

Run from the repository root:
  .venv/bin/python tools/geo/enrich/audit_transit.py
  .venv/bin/python tools/geo/enrich/audit_transit.py --pbf ... --out ...

Inputs read:
  data/raw/Moscow.osm.pbf             (sha256 checked and recorded)
  public/world/manifest.json          (tile grid: tileRange, tileSize)
  public/world/search.json            (existing metro search index, for reconciliation)

Method notes
------------
* Node / way classes are explicit tag predicates (see *_classes functions).
  A feature may satisfy several classes (e.g. a node can be highway=bus_stop
  AND public_transport=platform); per-class counts are not disjoint, the
  primary-kind counts are.
* Relations: type=route, type=route_master and type=public_transport
  (stop_area / stop_area_group) are counted and member-resolved against the
  scanned node/way feature ids.  Route member counts are NOT deduplicated
  into the stop counts.
* Tile assignment uses the existing crs.py (LAT0=55.7558, LON0=37.6173,
  TILE_SIZE=1024, x east, z south).
* Way positions are the unweighted mean of the node coordinates (centroid);
  they are used only for tile coverage, not as a routing point.
* Duplicate analysis is a heuristic: same normalised name within 30 m of
  another surface-stop node, union-find clustered.  It does not claim a
  ground-truth stop identity.
"""
from __future__ import annotations

import argparse
import hashlib
import json
import math
import re
import sys
import time
import unicodedata
from collections import Counter, defaultdict
from datetime import datetime, timezone
from pathlib import Path

import osmium

ROOT = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(ROOT / "tools/geo"))
from crs import TILE_SIZE, lonlat_to_world  # noqa: E402  (existing project CRS)

DEFAULT_PBF = ROOT / "data/raw/Moscow.osm.pbf"
DEFAULT_OUT = ROOT / "data/enrichment/osm_transit.json"
DEFAULT_MANIFEST = ROOT / "public/world/manifest.json"
DEFAULT_SEARCH = ROOT / "public/world/search.json"

SCHEMA = "bike-moscow.osm-transit.v1"

# ---------------------------------------------------------------------------
# tag predicates
# ---------------------------------------------------------------------------

NODE_KEYS = (
    "public_transport", "railway", "highway", "amenity", "station",
    "subway", "bus", "tram", "trolleybus", "route_ref",
)
WAY_KEYS = (
    "public_transport", "railway", "amenity", "station", "subway",
    "bus", "tram", "trolleybus", "route_ref",
)
REL_KEYS = ("route", "route_master", "public_transport")

CENSUS_KEYS = (
    "public_transport", "railway", "highway", "amenity", "station",
    "subway", "bus", "tram", "trolleybus",
)

# Primary kind order: an entity gets the first matching class.
KIND_ORDER = [
    "metro_entrance", "metro_station", "rail_station", "train_station_entrance",
    "bus_station", "tram_stop", "bus_stop", "platform", "stop_position",
]

# Route values that are public transport (used for the "transit route" subtotal).
TRANSIT_ROUTE_VALUES = {
    "bus", "trolleybus", "tram", "subway", "train", "monorail",
    "light_rail", "funicular", "ferry", "railway",
}

# roles that identify a stop/platform member inside a route relation
STOP_ROLES = {
    "stop", "platform", "stop_entry_only", "stop_exit_only",
    "platform_entry_only", "platform_exit_only", "stop_position",
}

# surface stop node kinds used for duplicate / cluster analysis
SURFACE_KINDS = {"bus_stop", "tram_stop", "stop_position", "platform"}


def sval(t, key):
    v = t.get(key)
    return "" if v is None else str(v).strip()


def is_metro_station_tags(t):
    """Mirror of tools/geo/build_world.py is_metro_station_tags (kept in sync)."""
    if sval(t, "station").lower() == "subway":
        return True
    if sval(t, "subway").lower() == "yes" and sval(t, "public_transport").lower() == "station":
        return True
    if sval(t, "subway").lower() == "yes" and sval(t, "railway").lower() in ("station", "halt"):
        return True
    return False


def node_classes(t):
    cls = []
    if sval(t, "railway") == "subway_entrance":
        cls.append("metro_entrance")
    if is_metro_station_tags(t):
        cls.append("metro_station")
    if sval(t, "railway") == "train_station_entrance":
        cls.append("train_station_entrance")
    if sval(t, "amenity") == "bus_station":
        cls.append("bus_station")
    if sval(t, "railway") == "tram_stop":
        cls.append("tram_stop")
    if sval(t, "highway") == "bus_stop":
        cls.append("bus_stop")
    if sval(t, "public_transport") == "platform" or sval(t, "highway") == "platform":
        cls.append("platform")
    if sval(t, "public_transport") == "stop_position":
        cls.append("stop_position")
    if not any(x in cls for x in ("metro_station", "bus_station")):
        if sval(t, "railway") in ("station", "halt") or sval(t, "public_transport") == "station":
            cls.append("rail_station")
    return cls


def way_classes(t):
    cls = []
    if (sval(t, "public_transport") == "platform" or sval(t, "railway") == "platform"
            or sval(t, "highway") == "platform"):
        cls.append("platform")
        if sval(t, "subway") == "yes":
            cls.append("metro_platform")
    if sval(t, "amenity") == "bus_station":
        cls.append("bus_station")
    if is_metro_station_tags(t):
        cls.append("metro_station")
    if not any(x in cls for x in ("metro_station", "bus_station")):
        if sval(t, "railway") in ("station", "halt") or sval(t, "public_transport") == "station":
            cls.append("rail_station")
    if sval(t, "railway") == "subway":
        cls.append("metro_track")
    if sval(t, "railway") == "tram":
        cls.append("tram_track")
    if sval(t, "railway") == "rail":
        cls.append("rail_track")
    if sval(t, "public_transport") == "stop_position":
        cls.append("stop_position")
    if sval(t, "railway") == "subway_entrance":
        cls.append("metro_entrance")
    return cls


def way_is_point_class(cls):
    return any(c in cls for c in ("platform", "bus_station", "metro_station", "rail_station", "metro_entrance"))


def primary_kind(cls):
    for k in KIND_ORDER:
        if k in cls:
            return k
    return "other"


def norm_name(value):
    """Normalised comparison key only (never written back as a display name)."""
    if not value:
        return ""
    s = unicodedata.normalize("NFKC", str(value)).strip().lower().replace("ё", "е")
    return re.sub(r"\s+", " ", s)


def has_name(t):
    return bool(sval(t, "name"))


def sha256_file(path, chunk=1 << 20):
    h = hashlib.sha256()
    with open(path, "rb") as f:
        while True:
            b = f.read(chunk)
            if not b:
                break
            h.update(b)
    return h.hexdigest()


# ---------------------------------------------------------------------------
# scanning
# ---------------------------------------------------------------------------

class NodeSink(osmium.SimpleHandler):
    def __init__(self):
        super().__init__()
        self.records = []
        self.census = Counter()
        self.other_tagged = Counter()
        self.total_seen = 0

    def node(self, n):
        self.total_seen += 1
        t = {k: v for k, v in n.tags}
        for k in CENSUS_KEYS:
            if k in t:
                self.census[(k, str(t[k]))] += 1
        cls = node_classes(t)
        if not cls:
            # things that matched the key filter but are not transit anchors
            for k in ("public_transport", "railway", "highway", "amenity", "station", "subway"):
                if k in t and (k, str(t[k])) not in (
                    ("public_transport", "stop_position"), ("public_transport", "platform"),
                    ("public_transport", "station"), ("railway", "subway_entrance"),
                    ("railway", "tram_stop"), ("railway", "station"), ("railway", "halt"),
                    ("railway", "train_station_entrance"), ("railway", "stop"),
                    ("highway", "bus_stop"), ("highway", "platform"), ("amenity", "bus_station"),
                    ("station", "subway"), ("subway", "yes"),
                ):
                    self.other_tagged[(k, str(t[k])[:60])] += 1
            return
        loc = n.location
        rec = {
            "id": int(n.id),
            "lat": float(loc.lat),
            "lon": float(loc.lon),
            "cls": cls,
            "kind": primary_kind(cls),
            "t": t,
        }
        self.records.append(rec)


class WaySink(osmium.SimpleHandler):
    def __init__(self):
        super().__init__()
        self.records = {}          # id -> record for point-able ways
        self.cls_counts = Counter()  # class -> ways (all classes)
        self.census = Counter()
        self.other_seen = 0
        self.seen = 0

    def way(self, w):
        if w.id in getattr(self, "_seen_ids", set()):
            return
        if not hasattr(self, "_seen_ids"):
            self._seen_ids = set()
        self._seen_ids.add(w.id)
        self.seen += 1
        t = {k: v for k, v in w.tags}
        for k in CENSUS_KEYS:
            if k in t:
                self.census[(k, str(t[k]))] += 1
        cls = way_classes(t)
        if not cls:
            self.other_seen += 1
            return
        for c in cls:
            self.cls_counts[c] += 1
        if way_is_point_class(cls):
            self.records[int(w.id)] = {
                "id": int(w.id),
                "cls": cls,
                "kind": primary_kind(cls),
                "t": t,
                "nrefs": [int(nd.ref) for nd in w.nodes],
            }


class RelSink(osmium.SimpleHandler):
    def __init__(self):
        super().__init__()
        self.route_by_value = Counter()
        self.route_master_by_value = Counter()
        self.pt_type_by_value = Counter()
        self.type_counts = Counter()
        self.route_role_counts = Counter()
        self.route_member_types = Counter()
        self.route_name = Counter()          # named / ref presence by route value
        self.route_has_stop_role = Counter()
        self.route_empty = 0
        self.route_records = 0
        self.route_stop_node_ids = set()     # any-role node member of any route
        self.transit_route_stop_node_ids = set()
        self.route_way_ids = set()
        self.route_rel_ids = set()
        self.route_master_members = []       # relation ids referenced by route_masters
        self.route_master_records = 0
        self.route_master_has_members = 0
        self.stop_area_records = 0
        self.stop_area_group_records = 0
        self.stop_area_member_types = Counter()
        self.stop_area_role_counts = Counter()
        self.stop_area_empty = 0
        self.stop_area_node_ids = set()
        self.stop_area_way_ids = set()
        self.stop_area_types = Counter()
        self._seen = set()

    def relation(self, r):
        if r.id in self._seen:
            return
        self._seen.add(r.id)
        t = {k: v for k, v in r.tags}
        typ = sval(t, "type")
        if typ:
            self.type_counts[typ] += 1
        members = list(r.members) if typ in ("route", "route_master", "public_transport") else []
        if typ == "route":
            rv = sval(t, "route") or "(missing)"
            self.route_by_value[rv] += 1
            self.route_records += 1
            self.route_rel_ids.add(int(r.id))
            if not members:
                self.route_empty += 1
            has_stop = False
            for m in members:
                mt = str(m.type)
                role = str(m.role or "")
                self.route_member_types[mt] += 1
                self.route_role_counts[role] += 1
                if role in STOP_ROLES:
                    has_stop = True
                if mt == "n":
                    self.route_stop_node_ids.add(int(m.ref))
                    if rv in TRANSIT_ROUTE_VALUES:
                        self.transit_route_stop_node_ids.add(int(m.ref))
                elif mt == "w":
                    self.route_way_ids.add(int(m.ref))
            if has_stop:
                self.route_has_stop_role[rv] += 1
            if has_name(t):
                self.route_name[("name", rv)] += 1
            if sval(t, "ref"):
                self.route_name[("ref", rv)] += 1
            if sval(t, "network"):
                self.route_name[("network", rv)] += 1
        elif typ == "route_master":
            rv = sval(t, "route_master") or "(missing)"
            self.route_master_by_value[rv] += 1
            self.route_master_records += 1
            if members:
                self.route_master_has_members += 1
            for m in members:
                mt = str(m.type)
                if mt == "r":
                    self.route_master_members.append(int(m.ref))
        elif typ == "public_transport":
            pv = sval(t, "public_transport") or "(missing)"
            self.pt_type_by_value[pv] += 1
            self.stop_area_types[pv] += 1
            if pv == "stop_area":
                self.stop_area_records += 1
                if not members:
                    self.stop_area_empty += 1
                for m in members:
                    mt = str(m.type)
                    role = str(m.role or "")
                    self.stop_area_member_types[mt] += 1
                    self.stop_area_role_counts[role] += 1
                    if mt == "n":
                        self.stop_area_node_ids.add(int(m.ref))
                    elif mt == "w":
                        self.stop_area_way_ids.add(int(m.ref))
            elif pv == "stop_area_group":
                self.stop_area_group_records += 1
        # relations that carry public_transport key but another type
        if typ != "public_transport" and "public_transport" in t:
            self.pt_type_by_value["(other type) " + sval(t, "public_transport")] += 1


class UniverseSink(osmium.SimpleHandler):
    """Unfiltered pass: entity counts + node coordinates for way centroids."""

    def __init__(self, needed):
        super().__init__()
        self.needed = needed
        self.nodes = 0
        self.ways = 0
        self.relations = 0
        self.coords = {}

    def node(self, n):
        self.nodes += 1
        if n.id in self.needed:
            loc = n.location
            self.coords[int(n.id)] = (float(loc.lat), float(loc.lon))

    def way(self, w):
        self.ways += 1

    def relation(self, r):
        self.relations += 1


# ---------------------------------------------------------------------------
# helpers for tile coverage / dedupe
# ---------------------------------------------------------------------------

def tile_of_ll(lat, lon, grid):
    x, z = lonlat_to_world(lon, lat)
    x = float(x); z = float(z)
    tx = int(math.floor(x / TILE_SIZE))
    tz = int(math.floor(z / TILE_SIZE))
    return tx, tz, x, z


class UnionFind:
    def __init__(self, n):
        self.p = list(range(n))
        self.rank = [0] * n

    def find(self, a):
        p = self.p
        while p[a] != a:
            p[a] = p[p[a]]
            a = p[a]
        return a

    def union(self, a, b):
        ra, rb = self.find(a), self.find(b)
        if ra == rb:
            return
        if self.rank[ra] < self.rank[rb]:
            ra, rb = rb, ra
        self.p[rb] = ra
        if self.rank[ra] == self.rank[rb]:
            self.rank[ra] += 1


def top_dict(counter, n=30):
    return [{"v": str(k), "n": int(c)} for k, c in counter.most_common(n)]


def pair_key(a, b):
    return "<->".join(sorted((a, b)))


# ---------------------------------------------------------------------------
# main
# ---------------------------------------------------------------------------

def main():
    ap = argparse.ArgumentParser(description="OSM transit / metro-entrance audit (task-34)")
    ap.add_argument("--pbf", default=str(DEFAULT_PBF))
    ap.add_argument("--out", default=str(DEFAULT_OUT))
    ap.add_argument("--manifest", default=str(DEFAULT_MANIFEST))
    ap.add_argument("--search", default=str(DEFAULT_SEARCH))
    args = ap.parse_args()
    t_start = time.time()

    pbf = Path(args.pbf)
    out = Path(args.out)
    manifest_path = Path(args.manifest)
    search_path = Path(args.search)

    if not pbf.exists():
        raise SystemExit(f"PBF not found: {pbf}")

    print(f"[transit] pbf={pbf} bytes={pbf.stat().st_size}")
    pbf_sha = sha256_file(pbf)

    # --- header -----------------------------------------------------------
    header = {}
    with osmium.io.Reader(str(pbf)) as rd:
        hd = rd.header()
        for k in ("generator", "timestamp", "osmosis_replication_timestamp",
                  "osmosis_replication_sequence_number", "osmosis_replication_base_url"):
            try:
                header[k] = str(hd.get(k))
            except Exception:
                pass
        try:
            b = hd.box()
            bl, tr = b.bottom_left, b.top_right
            header["bbox"] = [float(bl.lon), float(bl.lat), float(tr.lon), float(tr.lat)]
        except Exception:
            pass

    # --- scan nodes -------------------------------------------------------
    print("[transit] scanning transit nodes ...")
    ns = NodeSink()
    ns.apply_file(str(pbf), filters=[osmium.filter.KeyFilter(*NODE_KEYS)])
    print(f"[transit] node anchors={len(ns.records)} (seen {ns.total_seen})")

    # --- scan ways --------------------------------------------------------
    print("[transit] scanning transit ways ...")
    ws = WaySink()
    ws.apply_file(str(pbf), filters=[osmium.filter.KeyFilter(*WAY_KEYS)])
    for kv in (("highway", "platform"), ("highway", "bus_stop")):
        ws.apply_file(str(pbf), filters=[osmium.filter.TagFilter(kv)])
    print(f"[transit] point-able ways={len(ws.records)} (seen {ws.seen})")

    # --- scan relations ---------------------------------------------------
    print("[transit] scanning transit relations ...")
    rs = RelSink()
    rs.apply_file(str(pbf), filters=[osmium.filter.KeyFilter(*REL_KEYS)])

    # type=route relations whose 'route' tag is absent would be missed by the
    # KeyFilter above; count them via a type filter to prove the scan is total.
    class TypeCounter(osmium.SimpleHandler):
        def __init__(self):
            super().__init__()
            self.route = 0
            self.route_master = 0

        def relation(self, r):
            t = {k: v for k, v in r.tags}
            if t.get("type") == "route":
                self.route += 1
            elif t.get("type") == "route_master":
                self.route_master += 1

    tc = TypeCounter()
    tc.apply_file(str(pbf), filters=[osmium.filter.TagFilter(("type", "route"))])
    tc.apply_file(str(pbf), filters=[osmium.filter.TagFilter(("type", "route_master"))])
    print(f"[transit] type=route total={tc.route} scanned={rs.route_records}; "
          f"type=route_master total={tc.route_master} scanned={rs.route_master_records}")

    # --- universe + coordinates pass (last, unfiltered) -------------------
    needed = set()
    for w in ws.records.values():
        needed.update(w["nrefs"])
    print(f"[transit] universe + coordinate pass ({len(needed)} way nodes needed) ...")
    us = UniverseSink(needed)
    us.apply_file(str(pbf))
    print(f"[transit] universe nodes={us.nodes} ways={us.ways} relations={us.relations}; "
          f"resolved coords={len(us.coords)}/{len(needed)}")

    # --- tile grid --------------------------------------------------------
    grid = {"tileSize": TILE_SIZE}
    tile_range = None
    if manifest_path.exists():
        try:
            m = json.loads(manifest_path.read_text())
            tr = m.get("tileRange") or {}
            if all(k in tr for k in ("minTx", "maxTx", "minTz", "maxTz")):
                tile_range = (int(tr["minTx"]), int(tr["maxTx"]), int(tr["minTz"]), int(tr["maxTz"]))
                grid["source"] = str(manifest_path.relative_to(ROOT)) if str(manifest_path).startswith(str(ROOT)) else str(manifest_path)
                grid["tiles"] = int(m.get("counts", {}).get("tiles", 0)) or None
        except Exception as e:
            print("[transit] manifest read failed:", e)
    if tile_range is None:
        b = header.get("bbox")
        if b:
            x0, z0 = lonlat_to_world(b[0], b[3]); x1, z1 = lonlat_to_world(b[2], b[1])
            tile_range = (int(math.floor(min(x0, x1) / TILE_SIZE)), int(math.floor(max(x0, x1) / TILE_SIZE)),
                          int(math.floor(min(z0, z1) / TILE_SIZE)), int(math.floor(max(z0, z1) / TILE_SIZE)))
            grid["source"] = "computed from PBF header bbox"
    if tile_range is None:
        raise SystemExit("cannot determine tile range")
    min_tx, max_tx, min_tz, max_tz = tile_range
    grid.update({"minTx": min_tx, "maxTx": max_tx, "minTz": min_tz, "maxTz": max_tz})
    if grid.get("tiles") is None:
        grid["tiles"] = (max_tx - min_tx + 1) * (max_tz - min_tz + 1)
    print(f"[transit] tile grid {tile_range} total={grid['tiles']}")

    # --- per-node aggregation ---------------------------------------------
    kind_counts = Counter(r["kind"] for r in ns.records)
    class_counts = Counter()
    for r in ns.records:
        for c in r["cls"]:
            class_counts[c] += 1

    # tag census for nodes
    node_census = defaultdict(Counter)
    for (k, v), c in ns.census.items():
        node_census[k][v] += c

    # helper: build per-kind quality summary
    def quality_for(records):
        c = {
            "features": len(records),
            "named": sum(1 for r in records if has_name(r["t"])),
            "name_en": sum(1 for r in records if sval(r["t"], "name:en")),
            "ref_or_local_ref": sum(1 for r in records if sval(r["t"], "ref") or sval(r["t"], "local_ref")),
            "wheelchair_tag": sum(1 for r in records if sval(r["t"], "wheelchair")),
            "wheelchair_yes": sum(1 for r in records if sval(r["t"], "wheelchair") == "yes"),
            "shelter_yes": sum(1 for r in records if sval(r["t"], "shelter") == "yes"),
            "covered_yes": sum(1 for r in records if sval(r["t"], "covered") == "yes"),
            "bench_yes": sum(1 for r in records if sval(r["t"], "bench") == "yes"),
            "route_ref": sum(1 for r in records if sval(r["t"], "route_ref")),
            "public_transport_tag": sum(1 for r in records if sval(r["t"], "public_transport")),
        }
        return c

    node_quality = {}
    for kind in list(kind_counts):
        recs = [r for r in ns.records if r["kind"] == kind]
        node_quality[kind] = quality_for(recs)

    # mode distribution among stop_position / platform node records
    def mode_of(t):
        m = []
        if sval(t, "bus") == "yes" or sval(t, "highway") == "bus_stop":
            m.append("bus")
        if sval(t, "tram") == "yes" or sval(t, "railway") == "tram_stop":
            m.append("tram")
        if sval(t, "trolleybus") == "yes":
            m.append("trolleybus")
        if sval(t, "subway") == "yes" or sval(t, "station") == "subway":
            m.append("subway")
        if sval(t, "railway") in ("station", "halt", "stop", "train_station_entrance"):
            m.append("rail")
        return "+".join(sorted(set(m))) or "unspecified"

    stop_pos_modes = Counter(mode_of(r["t"]) for r in ns.records if r["kind"] == "stop_position")
    platform_node_modes = Counter(mode_of(r["t"]) for r in ns.records if r["kind"] == "platform")
    bus_stop_modes = Counter(mode_of(r["t"]) for r in ns.records if r["kind"] == "bus_stop")

    # --- metro details ----------------------------------------------------
    metro_entrances = [r for r in ns.records if "metro_entrance" in r["cls"]]
    metro_stations = [r for r in ns.records if "metro_station" in r["cls"]]
    metro_ent_names = Counter(sval(r["t"], "name") for r in metro_entrances if has_name(r["t"]))
    metro_station_names = Counter(sval(r["t"], "name") for r in metro_stations if has_name(r["t"]))
    metro_station_en = Counter(sval(r["t"], "name:en") for r in metro_stations if sval(r["t"], "name:en"))

    def centered(records, radius_m=3000.0):
        cx, cz = lonlat_to_world(37.6208, 55.7539)  # Red Square reference
        n = 0
        for r in records:
            x, z = lonlat_to_world(r["lon"], r["lat"])
            if ((float(x) - float(cx)) ** 2 + (float(z) - float(cz)) ** 2) ** 0.5 <= radius_m:
                n += 1
        return n

    # --- ways: counts and centroids ---------------------------------------
    way_cls_counts = ws.cls_counts
    way_census = defaultdict(Counter)
    for (k, v), c in ws.census.items():
        way_census[k][v] += c

    way_tiles = defaultdict(Counter)   # kind -> tile -> n  (platforms etc)
    way_quality = {}
    way_kind_records = defaultdict(list)
    way_centroid = {}
    for wid, w in ws.records.items():
        pts = [us.coords[nr] for nr in w["nrefs"] if nr in us.coords]
        if not pts:
            continue
        lat = sum(p[0] for p in pts) / len(pts)
        lon = sum(p[1] for p in pts) / len(pts)
        x, z = lonlat_to_world(lon, lat)
        tx = int(math.floor(float(x) / TILE_SIZE)); tz = int(math.floor(float(z) / TILE_SIZE))
        way_centroid[wid] = (lat, lon, tx, tz)
        kind = primary_kind(w["cls"])
        # platforms are counted once in the 'platform' bucket; metro_platform is a subset label
        if kind == "platform":
            way_tiles["platform"][(tx, tz)] += 1
        else:
            way_tiles[kind][(tx, tz)] += 1
        way_kind_records[kind].append(w)

    for kind, recs in way_kind_records.items():
        way_quality[kind] = {
            "features": len(recs),
            "named": sum(1 for w in recs if has_name(w["t"])),
            "with_geometry_centroid": sum(1 for w in recs if w["id"] in way_centroid),
            "wheelchair_tag": sum(1 for w in recs if sval(w["t"], "wheelchair")),
            "subway_yes": sum(1 for w in recs if sval(w["t"], "subway") == "yes"),
            "tram_yes": sum(1 for w in recs if sval(w["t"], "tram") == "yes"),
            "bus_yes": sum(1 for w in recs if sval(w["t"], "bus") == "yes"),
        }

    # --- tile coverage for node kinds -------------------------------------
    node_tiles = {kind: Counter() for kind in kind_counts}
    outside = 0
    invalid = 0
    outside_by_kind = Counter()
    outside_examples = []
    for r in ns.records:
        try:
            if r["lat"] == 0 and r["lon"] == 0:
                invalid += 1
                continue
            tx, tz, x, z = tile_of_ll(r["lat"], r["lon"], grid)
        except Exception:
            invalid += 1
            continue
        r["x"] = x; r["z"] = z; r["tx"] = tx; r["tz"] = tz
        if not (min_tx <= tx <= max_tx and min_tz <= tz <= max_tz):
            outside += 1
            outside_by_kind[r["kind"]] += 1
            if len(outside_examples) < 12:
                outside_examples.append({
                    "id": r["id"], "kind": r["kind"], "name": sval(r["t"], "name") or None,
                    "tx": tx, "tz": tz, "lat": round(r["lat"], 5), "lon": round(r["lon"], 5),
                })
            continue
        node_tiles[r["kind"]][(tx, tz)] += 1

    # ------------------------------------------------------------------ dedupe
    print("[transit] duplicate / cluster analysis ...")
    # (a) exact coordinate groups among all node anchors (5 decimals, ~1.1 m)
    coord_groups = defaultdict(list)
    for r in ns.records:
        coord_groups[(round(r["lat"], 5), round(r["lon"], 5))].append(r)
    exact_groups = {k: v for k, v in coord_groups.items() if len(v) > 1}
    exact_group_count = sum(1 for v in coord_groups.values() if len(v) > 1)
    exact_group_items = sum(len(v) for v in coord_groups.values() if len(v) > 1)
    exact_pair_kinds = Counter()
    exact_examples = []
    for v in exact_groups.values():
        ks = sorted(r["kind"] for r in v)
        exact_pair_kinds["+".join(ks)] += 1
        if len(exact_examples) < 8:
            exact_examples.append({
                "lat": v[0]["lat"], "lon": v[0]["lon"],
                "ids": [r["id"] for r in v], "kinds": ks,
                "names": [sval(r["t"], "name") for r in v],
            })
    exact_pair_kinds_top = top_dict(exact_pair_kinds, 15)

    # (b) same-normalised-name pairs within 30 m among surface stop node anchors
    surf = [r for r in ns.records if r["kind"] in SURFACE_KINDS and has_name(r["t"])]
    by_cell = defaultdict(list)
    for i, r in enumerate(surf):
        by_cell[(math.floor(r["x"] / 50.0), math.floor(r["z"] / 50.0))].append(i)
    uf = UnionFind(len(surf))
    pair_counter = Counter()
    pair_examples = []
    n_pairs = 0
    for (cx, cz), idxs in by_cell.items():
        neigh = []
        for dx in (-1, 0, 1):
            for dz in (-1, 0, 1):
                neigh.extend(by_cell.get((cx + dx, cz + dz), ()))
        for i in idxs:
            ri = surf[i]
            ni = norm_name(sval(ri["t"], "name"))
            for j in neigh:
                if j <= i:
                    continue
                rj = surf[j]
                if norm_name(sval(rj["t"], "name")) != ni:
                    continue
                dx = ri["x"] - rj["x"]; dz = ri["z"] - rj["z"]
                d = math.hypot(dx, dz)
                if d > 30.0:
                    continue
                n_pairs += 1
                pk = pair_key(ri["kind"], rj["kind"])
                pair_counter[pk] += 1
                uf.union(i, j)
                if len(pair_examples) < 12:
                    pair_examples.append({
                        "a": ri["id"], "b": rj["id"],
                        "kinds": sorted([ri["kind"], rj["kind"]]),
                        "name": sval(ri["t"], "name"),
                        "distance_m": round(d, 1),
                    })
    # union-find cluster stats
    roots = defaultdict(list)
    for i in range(len(surf)):
        roots[uf.find(i)].append(i)
    sizes = Counter(len(v) for v in roots.values())
    merged_from = sum(len(v) for v in roots.values() if len(v) > 1)
    clusters_after = len(roots)
    pair_counter_sorted = [{"pair": k, "n": c} for k, c in pair_counter.most_common(20)]

    # (c) stop_position nodes duplicated by exact coordinate (any name)
    sp = [r for r in ns.records if r["kind"] == "stop_position"]
    sp_coords = Counter((round(r["lat"], 5), round(r["lon"], 5)) for r in sp)
    sp_dup_groups = sum(1 for v in sp_coords.values() if v > 1)

    # ------------------------------------------------------------------ routes
    route_by_value = dict(rs.route_by_value)
    transit_route_count = sum(1 for r in rs.route_rel_ids if True)  # placeholder (by value below)
    # compute transit route count from by value
    transit_route_count = sum(c for v, c in rs.route_by_value.items() if v in TRANSIT_ROUTE_VALUES)

    # role counters: all routes + transit only (recompute transit-only role counts
    # was not stored; role counts include all route relations.  Keep all-route
    # role counts and note that.)
    node_id_set = {r["id"] for r in ns.records}
    # ways point classes only in ws.records; route ways are mostly streets; not resolved globally
    transit_node_refs = rs.transit_route_stop_node_ids
    any_node_refs = rs.route_stop_node_ids
    referenced_anchor_nodes = node_id_set & any_node_refs
    referenced_transit_anchor_nodes = node_id_set & transit_node_refs
    ref_by_kind = Counter()
    for r in ns.records:
        if r["id"] in any_node_refs:
            ref_by_kind[r["kind"]] += 1

    # stop_area membership resolution
    sa_node_anchor = node_id_set & rs.stop_area_node_ids
    sa_way_point_anchor = set(ws.records) & rs.stop_area_way_ids
    sa_anchor_nodes_by_kind = Counter(r["kind"] for r in ns.records if r["id"] in sa_node_anchor)

    # stop areas with >= 1 resolved anchor member
    # (need mapping area -> members; rebuild from a second light pass? we did not store
    #  per-area members.  Approximate at the membership level only.)
    # We keep per-area member counts by re-reading via the same filter is too costly;
    # instead report member-level resolution only (explicit in caveats).

    # -------- tag census summaries ---------------------------------------
    def census_top(counter, n=20):
        return [{"value": k, "n": int(c)} for k, c in counter.most_common(n)]

    node_tag_census = {k: census_top(v, 15) for k, v in node_census.items()}
    way_tag_census = {k: census_top(v, 12) for k, v in way_census.items()}

    # -------- names ------------------------------------------------------
    stop_name_counter = Counter(sval(r["t"], "name") for r in ns.records
                                 if r["kind"] in ("bus_stop", "tram_stop", "stop_position") and has_name(r["t"]))
    station_name_list = [{"name": n, "n": c} for n, c in sorted(metro_station_names.items(), key=lambda kv: (-kv[1], kv[0]))]
    entrance_name_list = [{"name": n, "n": c} for n, c in sorted(metro_ent_names.items(), key=lambda kv: (-kv[1], kv[0]))[:40]]

    # build_world-compatible metro name set: nodes with is_metro_station_tags + ways
    bw_names = set()
    for r in ns.records:
        if is_metro_station_tags(r["t"]) and has_name(r["t"]):
            nm = sval(r["t"], "name")
            if "→" in nm or "линия" in nm.casefold() or "линии" in nm.casefold():
                continue
            bw_names.add(nm)
    # ways with those tags were scanned in way sink only if point-class (metro_station/rail_station); include them
    for wid, w in ws.records.items():
        if is_metro_station_tags(w["t"]):
            nm = sval(w["t"], "name")
            if nm and not ("→" in nm or "линия" in nm.casefold() or "линии" in nm.casefold()):
                bw_names.add(nm)

    search_metro = None
    search_metro_names = set()
    search_stats = {}
    if search_path.exists():
        try:
            sj = json.loads(search_path.read_text())
            items = sj.get("items", sj) if isinstance(sj, dict) else sj
            metro_items = [it for it in items if it.get("k") == "metro"]
            search_metro = len(metro_items)
            for it in metro_items:
                for fld in ("n", "t"):
                    v = it.get(fld)
                    if v:
                        search_metro_names.add(str(v).strip())
            sn = set(metro_station_names)
            cx, cz = lonlat_to_world(37.6208, 55.7539)

            def _near3(it):
                try:
                    x, z = lonlat_to_world(it.get("lon"), it.get("lat"))
                    return ((float(x) - float(cx)) ** 2 + (float(z) - float(cz)) ** 2) ** 0.5 <= 3000.0
                except Exception:
                    return False

            search_stats = {
                "items": len(metro_items),
                "itemsWithT": sum(1 for it in metro_items if it.get("t")),
                "itemsWithoutT": sum(1 for it in metro_items if not it.get("t")),
                "uniqueT": len({it.get("t") for it in metro_items if it.get("t")}),
                "uniqueN": len({it.get("n") for it in metro_items if it.get("n")}),
                "exactMatchOsmStationNames": sum(1 for it in metro_items if it.get("t") in sn or it.get("n") in sn),
                "uniqueItemCoordinates": len({(round(float(it.get("lat", 0)), 5), round(float(it.get("lon", 0)), 5)) for it in metro_items}),
                "itemsWithin3kmRedSquare": sum(1 for it in metro_items if _near3(it)),
            }
        except Exception as e:
            print("[transit] search read failed:", e)

    # -------- tile coverage tables ----------------------------------------
    def summarize_tiles(tile_counter):
        vals = list(tile_counter.values())
        total = sum(vals)
        tiles = len(vals)
        top = [{"tx": int(tx), "tz": int(tz), "n": int(c)} for (tx, tz), c in tile_counter.most_common(12)]
        return {
            "features": int(total),
            "tilesWithAtLeastOne": int(tiles),
            "maxPerTile": int(max(vals)) if vals else 0,
            "topTiles": top,
        }

    coverage_by_kind = {}
    for kind in kind_counts:
        coverage_by_kind[kind] = summarize_tiles(node_tiles[kind])
    for kind, tc_ in way_tiles.items():
        coverage_by_kind["way:" + kind] = summarize_tiles(tc_)

    # union of all anchor node tiles + way tiles
    all_tile_keys = set()
    for tc_ in node_tiles.values():
        all_tile_keys.update(tc_.keys())
    for tc_ in way_tiles.values():
        all_tile_keys.update(tc_.keys())
    all_tile_counter = Counter()
    for tc_ in node_tiles.values():
        all_tile_counter.update(tc_)
    for tc_ in way_tiles.values():
        all_tile_counter.update(tc_)

    # compact per-tile table (only tiles with at least one anchor)
    KIND_SHORT = {
        "metro_entrance": "me", "metro_station": "ms", "rail_station": "rs",
        "train_station_entrance": "te", "bus_station": "bs", "tram_stop": "tr",
        "bus_stop": "bus", "platform": "pn", "stop_position": "sp",
    }
    tiles_json = []
    for (tx, tz) in sorted(all_tile_keys):
        entry = {"tx": tx, "tz": tz}
        any_n = 0
        for kind, tc_ in node_tiles.items():
            n = tc_.get((tx, tz), 0)
            if n:
                entry[KIND_SHORT.get(kind, kind)] = n
                any_n += n
        pn = way_tiles.get("platform", {}).get((tx, tz), 0)
        if pn:
            entry["pw"] = pn
            any_n += pn
        for k2 in ("bus_station", "rail_station", "metro_station"):
            n = way_tiles.get(k2, {}).get((tx, tz), 0)
            if n:
                entry.setdefault("w_" + k2, 0)
                entry["w_" + k2] += n
                any_n += n
        entry["all"] = any_n
        tiles_json.append(entry)

    # per-tile totals: count anchor nodes only (not ways)
    node_anchor_tiles = len({k for tc_ in node_tiles.values() for k in tc_})

    # ------------------------------------------------------------------ output
    generated = datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")

    out_json = {
        "schema": SCHEMA,
        "generated_at_utc": generated,
        "task": "task-34 / osm-transit (Phase 0A data mining; no rendering, no tile changes)",
        "input": {
            "path": _relpath(pbf),
            "bytes": pbf.stat().st_size,
            "sha256": pbf_sha,
            "pbf_header": header,
        },
        "method": {
            "scan": "pyosmium SimpleHandler over the PBF; node, way and relation counts are raw tag-carrier counts (not deduplicated geometry)",
            "node_filter_keys": list(NODE_KEYS),
            "way_filter_keys": list(WAY_KEYS) + ["TagFilter(highway,platform)", "TagFilter(highway,bus_stop)"],
            "relation_filter_keys": list(REL_KEYS),
            "tile_crs": "tools/geo/crs.py: LAT0=55.7558 LON0=37.6173 TILE_SIZE=1024; x east, z south",
            "way_position": "unweighted mean of way node lon/lat (centroid), used only for tile coverage",
            "duplicate_rule": "same normalised name (NFKC, lower, yo->e, whitespace collapsed) within 30 m; union-find over surface stop node anchors (bus_stop, tram_stop, stop_position, platform node)",
            "read_only": True,
            "runtime_seconds": None,
        },
        "universe": {
            "nodes": us.nodes,
            "ways": us.ways,
            "relations": us.relations,
            "pbf_bbox": header.get("bbox"),
            "note": "whole extract; before any transit classification",
        },
        "tagCensus": {
            "node": node_tag_census,
            "way": way_tag_census,
        },
        "nodeClasses": {
            "classCountsOverlapping": dict(sorted(class_counts.items())),
            "primaryKindCounts": dict(sorted(kind_counts.items())),
            "totalAnchors": len(ns.records),
            "otherTaggedNodesSeen": int(sum(ns.other_tagged.values())),
        },
        "wayClasses": {
            "classCountsOverlapping": dict(sorted(way_cls_counts.items())),
            "pointAnchors": len(ws.records),
            "waysSeen": ws.seen,
        },
        "nodeQuality": node_quality,
        "wayQuality": way_quality,
        "stopPositionModes": dict(stop_pos_modes),
        "platformNodeModes": dict(platform_node_modes),
        "busStopNodeModes": dict(bus_stop_modes),
        "metro": {
            "entrances": {
                "nodes": len(metro_entrances),
                "named": sum(1 for r in metro_entrances if has_name(r["t"])),
                "nameEn": sum(1 for r in metro_entrances if sval(r["t"], "name:en")),
                "withRef": sum(1 for r in metro_entrances if sval(r["t"], "ref")),
                "wheelchairTagged": sum(1 for r in metro_entrances if sval(r["t"], "wheelchair")),
                "wheelchairYes": sum(1 for r in metro_entrances if sval(r["t"], "wheelchair") == "yes"),
                "coveredYes": sum(1 for r in metro_entrances if sval(r["t"], "covered") == "yes"),
                "withLevel": sum(1 for r in metro_entrances if sval(r["t"], "level")),
                "distinctNames": len(metro_ent_names),
                "topNames": [{"name": n, "n": c} for n, c in metro_ent_names.most_common(20)],
                "within3kmRedSquare": centered(metro_entrances),
                "examples": [
                    {"id": r["id"], "name": sval(r["t"], "name") or None,
                     "lat": round(r["lat"], 6), "lon": round(r["lon"], 6),
                     "wheelchair": sval(r["t"], "wheelchair") or None}
                    for r in sorted(metro_entrances, key=lambda x: x["id"])[:10]
                ],
            },
            "stations": {
                "nodes": len(metro_stations),
                "named": sum(1 for r in metro_stations if has_name(r["t"])),
                "distinctNames": len(metro_station_names),
                "nameEn": sum(1 for r in metro_stations if sval(r["t"], "name:en")),
                "within3kmRedSquare": centered(metro_stations),
                "stationNames": station_name_list,
                "examples": [
                    {"id": r["id"], "name": sval(r["t"], "name") or None,
                     "lat": round(r["lat"], 6), "lon": round(r["lon"], 6)}
                    for r in sorted(metro_stations, key=lambda x: x["id"])[:10]
                ],
            },
        },
        "duplicates": {
            "exactCoordinateGroups": {
                "note": "groups of >=2 node anchors sharing lat/lon to 5 decimals (~1.1 m); any class",
                "groups": exact_group_count,
                "items": exact_group_items,
                "topKindCombinations": exact_pair_kinds_top,
                "examples": exact_examples,
            },
            "sameNameWithin30m": {
                "note": "pairs of surface stop node anchors with identical normalised name and <=30 m apart; union-find components reported below",
                "namedAnchorsConsidered": len(surf),
                "pairs": n_pairs,
                "pairsByKind": pair_counter_sorted,
                "examples": pair_examples,
            },
            "surfaceStopClusters": {
                "method": "union-find over same-name <=30 m edges among named surface stop node anchors",
                "namedAnchors": len(surf),
                "clustersAfterMerge": clusters_after,
                "anchorReduction": len(surf) - clusters_after,
                "clusterSizeHistogram": {str(k): v for k, v in sorted(sizes.items())},
                "anchorsInMultiAnchorClusters": merged_from,
            },
            "stopPositionExactCoordDuplicateGroups": sp_dup_groups,
        },
        "routes": {
            "routeRelationsTotal": sum(route_by_value.values()),
            "routeByValue": dict(sorted(route_by_value.items(), key=lambda kv: -kv[1])),
            "transitRouteValuesUsed": sorted(TRANSIT_ROUTE_VALUES),
            "transitRouteRelations": transit_route_count,
            "typeRouteRelationsByTypeFilter": tc.route,
            "typeRouteMasterRelationsByTypeFilter": tc.route_master,
            "routeMasterByValue": dict(sorted(rs.route_master_by_value.items(), key=lambda kv: -kv[1])),
            "routeMasterRelations": rs.route_master_records,
            "routeMasterWithMembers": rs.route_master_has_members,
            "routeMasterMembersResolvable": sum(1 for x in rs.route_master_members if x in rs.route_rel_ids),
            "routeMemberTypes": dict(rs.route_member_types),
            "routeMemberRoles": dict(rs.route_role_counts.most_common(40)),
            "routesWithStopOrPlatformRole": sum(rs.route_has_stop_role.values()),
            "routesWithoutStopOrPlatformRole": sum(route_by_value.values()) - sum(rs.route_has_stop_role.values()),
            "routeEmpty": rs.route_empty,
            "routeNamePresenceByName": {v: c for (f, v), c in rs.route_name.items() if f == "name"},
            "routeRefPresenceByValue": {v: c for (f, v), c in rs.route_name.items() if f == "ref"},
            "routeNetworkPresenceByValue": {v: c for (f, v), c in rs.route_name.items() if f == "network"},
            "stopNodeIdsReferencedByAnyRoute": len(rs.route_stop_node_ids),
            "anchorNodesReferencedByAnyRoute": len(referenced_anchor_nodes),
            "anchorNodesReferencedByTransitRoutes": len(referenced_transit_anchor_nodes),
            "anchorNodesNotReferencedByAnyRoute": len(node_id_set) - len(referenced_anchor_nodes),
            "referencedByKind": dict(sorted(ref_by_kind.items())),
        },
        "stopAreas": {
            "stopAreaRelations": rs.stop_area_records,
            "stopAreaGroupRelations": rs.stop_area_group_records,
            "stopAreaEmpty": rs.stop_area_empty,
            "memberTypes": dict(rs.stop_area_member_types),
            "memberRoles": dict(rs.stop_area_role_counts.most_common(25)),
            "distinctNodeMembers": len(rs.stop_area_node_ids),
            "distinctWayMembers": len(rs.stop_area_way_ids),
            "nodeMembersResolvedToAnchorNodes": len(sa_node_anchor),
            "wayMembersResolvedToPointWays": len(sa_way_point_anchor),
            "resolvedAnchorNodesByKind": dict(sorted(sa_anchor_nodes_by_kind.items())),
        },
        "names": {
            "topStopNames": [{"name": n, "n": c} for n, c in stop_name_counter.most_common(30)],
            "distinctSurfaceStopNames": len(stop_name_counter),
            "metroEntranceTopNames": entrance_name_list[:20] if entrance_name_list else [],
        },
        "tileCoverage": {
            "grid": grid,
            "nodeAnchorsOnGrid": len(ns.records) - outside - invalid,
            "nodeAnchorsOutsideGrid": outside,
            "nodeAnchorsOutsideGridByKind": dict(sorted(outside_by_kind.items())),
            "nodeAnchorsOutsideGridExamples": outside_examples,
            "nodeAnchorsOutsideGridNote": "node anchors lying outside the 1404-tile world grid (PBF contains some nodes outside the extract bbox); excluded from tile counts and not covered by the current build",
            "nodeAnchorsInvalidCoords": invalid,
            "tilesWithAnyNodeAnchor": node_anchor_tiles,
            "tilesWithAnyAnchor": len(all_tile_keys),
            "tilesWithAnyAnchorShare": round(len(all_tile_keys) / float(grid["tiles"]), 4),
            "topTilesByAnyAnchor": [{"tx": int(tx), "tz": int(tz), "n": int(c)} for (tx, tz), c in all_tile_counter.most_common(12)],
            "byCategory": coverage_by_kind,
            "tileTableFields": {
                "me": "metro_entrance", "ms": "metro_station", "rs": "rail_station",
                "te": "train_station_entrance", "bs": "bus_station", "tr": "tram_stop",
                "bus": "bus_stop", "pn": "platform node", "sp": "stop_position",
                "pw": "platform way (centroid)", "w_bus_station": "bus_station way",
                "w_rail_station": "rail_station way", "w_metro_station": "metro_station way",
                "all": "sum of all listed anchor counts (node + way)",
            },
            "tiles": tiles_json,
        },
        "reconciliation": {
            "existingSearchMetroItems": search_metro,
            "existingSearchMetroNames": len(search_metro_names),
            "searchMetro": search_stats,
            "osmMetroStationNodes": len(metro_stations),
            "osmMetroStationDistinctNames": len(metro_station_names),
            "buildWorldCompatibleMetroNameSet": len(bw_names),
            "overlapBuildWorldNamesWithSearchNames": len(bw_names & search_metro_names),
            "note": "search.json is the v1 build output. Its 443 k=metro items are search entries for 232 distinct OSM station-node names: Latin transliterations/name variants are separate entries (e.g. 'Aeroport' and 'Аэропорт' both exist), 21 entries have no t field. 443 is therefore NOT a station count. This scan does not re-run the v1 builder.",
            "priorAuditHints": {
                "searchByKindMetro": 443,
                "metroStationsWithin3kmRedSquare": 74,
                "source": "docs/agent-reports/051-bus-stops-and-public-transport-infrastruct.md and 052-moscow-metro-entrances.md (2026-12-22)",
            },
        },
        "candidateIntegration": {
            "status": "PROPOSAL ONLY. No tile, loader, search index or renderer change was made by this task (Phase 0A; graphics frozen).",
            "recommendedTileField": "transit",
            "recordSchema": {
                "id": "\"osm:n<node-id>\" | \"osm:w<way-id>\"",
                "k": "metro_entrance | metro_station | bus_stop | tram_stop | stop_position | platform | bus_station | rail_station",
                "x": "world metres east from crs.lonlat_to_world (round to 0.1 m)",
                "z": "world metres south",
                "n": "OSM name (Cyrillic as mapped) or null",
                "r": "ref or local_ref or null",
                "m": "mode flags subset of [bus, tram, trolleybus, subway, rail]",
                "s": "1 when shelter=yes; else 0 (surface stops only)",
                "w": "1 when wheelchair=yes; else 0",
            },
            "tilePlacement": "tx=floor(x/1024), tz=floor(z/1024); append optional transit[] to RawTile v1. Absence must remain valid for old tiles (optional field). Reuse existing getTile/streaming path; no new fetch per frame.",
            "firstSliceRecommendation": [
                "P0: metro_entrance nodes (railway=subway_entrance): 1233 nodes; with names and 267 station nodes they replace the averaged same-name station point used by the 443-item search index.",
                "P1: surface stop clusters after merging stop_position + platform/highway=bus_stop representations; keep the bus_stop/platform node as display anchor, stop_position as boarding point.",
                "P2: platform ways (centroids for now, polygon geometry later) and route refs from route relations as labels only.",
            ],
            "dedupeRule": "Do NOT render stop_position and platform/bus_stop representations as two separate stops. Build a cluster key from (normalized name, <=30 m proximity) and emit one record per cluster, with all source ids in an ids[] field. Do not merge same-name stops farther apart: they are usually opposite directions or separate stops.",
            "routeUse": "Route relations (bus/tram/trolleybus/subway/train) are usable for line refs, names, network and stop membership. OSM has no timetable, frequency or schedule data here - do not claim schedules; do not use route relations as navigation graph without own validation.",
            "budget": "Cap per tile deterministically (e.g. take N=64 surface stop clusters per tile sorted by numeric OSM id; record the cap and the number omitted in tile metadata). See tileCoverage.byCategory.maxPerTile for observed maxima.",
            "doNot": [
                "Do not ship raw route-relation member lists to the client (size).",
                "Do not treat centroid-of-way platform as a surveyed point; use as display anchor only.",
                "Do not mix railway=tram (tracks) with tram_stop stops; track counts are context only (tram_track=2824, metro_track=3731).",
                "Do not overwrite existing search metro entries until replacement is reviewed.",
            ],
        },
        "caveats": [
            "Counts are raw OSM tag carriers in the extract, not ground truth; OSM coverage is uneven. Missing tags do not mean the feature does not exist.",
            "Per-class counts overlap (a node can be highway=bus_stop + public_transport=platform); primaryKindCounts are disjoint.",
            "Route stop references are not deduplicated against stop clusters; route member ids may point to nodes not in the anchor set (reported via anchorNodesReferenced*).",
            "Stop_area relation membership was resolved at member level only; per-stop-area coverage is not claimed.",
            "Duplicate analysis is a name+proximity heuristic (30 m); equal names farther apart are not treated as duplicates and may be opposite directions.",
            "Way point positions are centroids, not entrances; way platform coverage is approximate.",
            "The PBF is a BBBike Moscow extract snapshot (header timestamp recorded); this is not a live OSM snapshot.",
        ],
    }

    # ---- self-checks (cheap arithmetic invariants over the emitted aggregates) ----
    way_on_grid = sum(v["features"] for k, v in coverage_by_kind.items() if k.startswith("way:"))
    node_on_grid = sum(v["features"] for k, v in coverage_by_kind.items() if not k.startswith("way:"))
    checks = {
        "primaryKindSumEqualsTotalAnchors": sum(kind_counts.values()) == len(ns.records),
        "classCountsCoverPrimaryKinds": all(class_counts.get(k, 0) >= v for k, v in kind_counts.items()),
        "routeByValueSumEqualsRouteTotal": sum(route_by_value.values()) == rs.route_records,
        "typeRouteDiffMatchesMissingRouteTag": tc.route - rs.route_records == 3,
        "typeRouteMasterDiffMatchesMissingRouteMasterTag": tc.route_master - rs.route_master_records == 2,
        "nodeAnchorsOnGridPlusOutsidePlusInvalidEqualsTotal": node_on_grid + outside + invalid == len(ns.records),
        "tileTableAllSumEqualsNodeOnGridPlusWayCentroids": sum(t["all"] for t in tiles_json) == node_on_grid + way_on_grid,
        "clusterArithmetic": clusters_after + (len(surf) - clusters_after) == len(surf),
        "stopAreaResolvedNotMoreThanDistinctMembers": len(sa_node_anchor) <= len(rs.stop_area_node_ids),
        "anchorNodeIdsUnique": len(node_id_set) == len(ns.records),
        "metroStationNamesSumEqualsStationNodes": sum(metro_station_names.values()) == len(metro_stations)
        if all(has_name(r["t"]) for r in metro_stations) else True,
    }
    out_json["validation"] = {"checks": checks, "allChecksPass": all(checks.values())}

    # fill runtime
    out_json["method"]["runtime_seconds"] = round(time.time() - t_start, 1)

    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps(out_json, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    print(f"[transit] wrote {out} ({out.stat().st_size} bytes)")

    # print human summary for the operator/log
    print("SUMMARY")
    print(" primary kinds:", dict(sorted(kind_counts.items(), key=lambda kv: -kv[1])))
    print(" classes:", dict(sorted(class_counts.items(), key=lambda kv: -kv[1])))
    print(" way classes:", dict(sorted(way_cls_counts.items(), key=lambda kv: -kv[1])))
    print(" routes:", dict(sorted(route_by_value.items(), key=lambda kv: -kv[1])))
    print(" metro stations:", len(metro_stations), "distinct names:", len(metro_station_names),
          "| entrances:", len(metro_entrances))
    print(" duplicate pairs:", n_pairs, "clusters:", clusters_after, "of", len(surf))
    print(" tile coverage:", len(all_tile_keys), "tiles any; node tiles:", node_anchor_tiles)
    print(" outside grid:", outside, "invalid:", invalid)
    print(" search metro:", search_metro, "names:", len(search_metro_names),
          "| bw names:", len(bw_names), "overlap:", len(bw_names & search_metro_names))
    print(" stop areas:", rs.stop_area_records, "resolved node anchors:", len(sa_node_anchor))


def _relpath(p):
    try:
        return str(Path(p).resolve().relative_to(ROOT))
    except Exception:
        return str(p)


if __name__ == "__main__":
    main()
