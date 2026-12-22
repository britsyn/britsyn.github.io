#!/usr/bin/env python3
"""BIKE MOSCOW geodata pipeline: OSM PBF + SRTM HGT -> browser world tiles.

Usage (from the repository root):
    .venv/bin/python tools/geo/build_world.py \
        --pbf data/raw/Moscow.osm.pbf --dem data/raw/N55E037.hgt.gz \
        --out public/world --report data/processed/stats.json

Outputs
    public/world/manifest.json
    public/world/tiles/{tx}_{tz}.json   (RawTile schema v1, tile-local metres)
    public/world/terrain.json            (257x257 SRTM sea-level height grid)
    public/world/search.json             (deduped name index, cap 5000)
    public/world/overview.png
    public/world/attribution.txt
    data/processed/stats.json
    data/processed/validation.json

The pipeline is deterministic (no Python hash(), fixed tree RNG seeds) except
for the 'generated' timestamp.
"""
from __future__ import annotations

import argparse
import hashlib
import json
import math
import shutil
import sys
import time
from collections import Counter, defaultdict
from datetime import datetime, timezone
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent.parent
if str(HERE) not in sys.path:
    sys.path.insert(0, str(HERE))

import numpy as np
import osmium
import shapely

from buildings import classify_style
from crs import (
    TILE_SIZE, COVERAGE_LAT_MAX, COVERAGE_LAT_MIN, COVERAGE_LON_MAX,
    COVERAGE_LON_MIN, lonlat_to_world, snap_extent_to_tiles, world_to_lonlat, tile_of,
)
from heights import estimate_height
from overview import render_overview
from roads import (
    SKIP_HIGHWAYS, class_for_highway, clean_name, is_bridge, is_tunnel,
    road_width,
)
from search import SearchIndex
from terrain import build_terrain
from tiles import (
    ShardWriter, line_parts, local_line, local_ring, make_polygon,
    polygon_parts, poly_local_rings, ring_xy, sample_trees, way_xy,
)
from water import green_class, is_water_polygon
from validate_world import validate_world, compute_release_hash

MIN_BUILDING_AREA = 12.0
BUILDING_SIMPLIFY_M = 0.5
MIN_CLIPPED_BUILDING_AREA = 0.5
MIN_WATER_AREA = 2.0
MIN_GREEN_AREA = 4.0
MIN_CLIPPED_POLY_AREA = 0.5
MAX_TILES_POSSIBLE = 1404

# Search importance by road class (added to a small length bonus).
STREET_SCORE = {0: 6200, 1: 6000, 2: 5400, 3: 4700, 4: 4000,
                5: 3100, 6: 1500, 7: 2400, 8: 2200,
                9: 1000, 10: 1000, 11: 800, 12: 600}

AMENITY_POI_SCORE = {
    "theatre": 5200, "museum": 5200, "arts_centre": 4200, "planetarium": 4800,
    "university": 5200, "college": 4200, "library": 4300, "townhall": 4600,
    "courthouse": 4400, "hospital": 3200, "community_centre": 3600,
    "marketplace": 3600, "cinema": 4000, "place_of_worship": 4200,
    "fire_station": 3000, "police": 2600, "post_office": 2700, "clinic": 2400,
    "bus_station": 3600, "ferry_terminal": 3400, "conference_centre": 3600,
    "exhibition_centre": 4200, "school": 2600, "kindergarten": 2200,
}
TOURISM_POI_SCORE = {
    "attraction": 5300, "museum": 5500, "gallery": 4600, "viewpoint": 3900,
    "zoo": 5000, "aquarium": 4800, "theme_park": 4800, "artwork": 2600,
    "hotel": 2800, "hostel": 2200, "motel": 2000, "information": 2200,
    "picnic_site": 1500, "camp_site": 1500,
}
HISTORIC_POI_SCORE = {
    "monument": 3000, "memorial": 2600, "castle": 5000, "manor": 4300,
    "palace": 4800, "church": 4500, "monastery": 4500,
    "archaeological_site": 3600, "citywalls": 4400, "tower": 3600,
    "fort": 3800, "building": 3000, "heritage": 3000, "ruins": 2800,
    "yes": 2500, "tomb": 2000, "aircraft": 2500, "spacecraft": 3500,
}
LEISURE_POI_SCORE = {
    "park": 4200, "garden": 3800, "stadium": 4200, "sports_centre": 3000,
    "zoo": 4800, "water_park": 3500, "beach_resort": 2500,
    "fitness_centre": 2000, "playground": 1800, "dog_park": 1500,
    "golf_course": 2700, "nature_reserve": 4200, "common": 2000,
}
RAILWAY_POI_SCORE = {"station": 4000, "halt": 3000, "tram_stop": 2200}


def now_iso():
    return datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")


def sha256_file(path, chunk=1024 * 1024):
    h = hashlib.sha256()
    with open(path, "rb") as f:
        while True:
            b = f.read(chunk)
            if not b:
                break
            h.update(b)
    return h.hexdigest()


def feature_name(tags):
    v = tags.get("name") or tags.get("name:ru")
    if v is None:
        return None
    s = " ".join(str(v).split()).strip()
    return s or None


def is_metro_station_tags(tags):
    st = str(tags.get("station", "")).strip().lower()
    if st == "subway":
        return True
    sub = str(tags.get("subway", "")).strip().lower()
    if sub == "yes" and str(tags.get("public_transport", "")).strip().lower() == "station":
        return True
    if sub == "yes" and str(tags.get("railway", "")).strip().lower() in ("station", "halt"):
        return True
    return False


def poi_score(tags):
    """Return an importance score for a notable named node, else None."""
    best = 0
    a = AMENITY_POI_SCORE.get(str(tags.get("amenity", "")).strip().lower())
    if a:
        best = max(best, a)
    tt = TOURISM_POI_SCORE.get(str(tags.get("tourism", "")).strip().lower())
    if tt:
        best = max(best, tt)
    h = HISTORIC_POI_SCORE.get(str(tags.get("historic", "")).strip().lower())
    if h:
        best = max(best, h)
    l = LEISURE_POI_SCORE.get(str(tags.get("leisure", "")).strip().lower())
    if l:
        best = max(best, l)
    r = RAILWAY_POI_SCORE.get(str(tags.get("railway", "")).strip().lower())
    if r:
        best = max(best, r)
    if str(tags.get("public_transport", "")).strip().lower() == "station":
        best = max(best, 3500)
    if str(tags.get("shop", "")).strip().lower() in ("mall", "department_store"):
        best = max(best, 3200)
    if str(tags.get("office", "")).strip().lower() == "government":
        best = max(best, 3200)
    return best or None


def building_search_score(tags, area):
    score = 1000.0 + math.sqrt(min(max(float(area), 0.0), 40000.0)) * 6.0
    if tags.get("tourism"):
        score += 2500.0
    if tags.get("historic"):
        score += 1500.0
    if str(tags.get("amenity", "")).strip().lower() in (
            "theatre", "museum", "university", "college", "library", "townhall",
            "courthouse", "place_of_worship", "hospital", "marketplace",
            "community_centre", "cinema"):
        score += 1700.0
    return score


def _ring_polygon_valid(ring):
    try:
        return shapely.Polygon(ring).is_valid
    except Exception:
        return False


def green_search_score(area):
    return 3200.0 + math.sqrt(min(max(float(area), 0.0), 2000000.0)) * 1.5


def water_search_score(area):
    return 3600.0 + math.sqrt(min(max(float(area), 0.0), 2000000.0)) * 1.5


class Builder:
    """All scan state; methods are called from the osmium SimpleHandler."""

    def __init__(self, shards, search, tile_range):
        self.shards = shards
        self.search = search
        self.txmin, self.txmax, self.tzmin, self.tzmax = tile_range
        self.c = Counter()
        self.height_sources = Counter()
        self.style_counts = Counter()
        self.road_class_ways = Counter()
        self.road_class_records = Counter()
        self.green_class_records = Counter()
        self.tile_measured = defaultdict(int)
        self.tile_inferred = defaultdict(int)
        self.tile_trees = defaultdict(int)
        self.street_best = {}
        self.metro = {}
        self.road_length_m = 0.0
        self.water_area_records = 0.0
        self.green_area_records = 0.0

    def add_metro(self, name, lat, lon, name_en=None):
        if "→" in name or "линия" in name.casefold() or "линии" in name.casefold():
            return
        e = self.metro.get(name)
        if e is None:
            self.metro[name] = {"lat": float(lat), "lon": float(lon), "n": 1,
                                 "en": name_en}
        else:
            e["lat"] += float(lat)
            e["lon"] += float(lon)
            e["n"] += 1
            if name_en and not e.get("en"):
                e["en"] = name_en

    def add_street_candidate(self, name, cls, length, x, z, name_en):
        score = STREET_SCORE.get(cls, 500) + min(250.0, 20.0 * math.log1p(max(length, 0.0)))
        prev = self.street_best.get(name)
        if prev is None or score > prev[0]:
            lat, lon = world_to_lonlat(x, z)
            self.street_best[name] = (score, float(lat), float(lon), name_en)

    # ---- nodes ---------------------------------------------------------
    def on_node(self, n):
        t = n.tags
        name = t.get("name")
        if not name:
            return
        name = " ".join(str(name).split()).strip()
        if not name:
            return
        try:
            loc = n.location
            lat = float(loc.lat)
            lon = float(loc.lon)
        except Exception:
            return
        if is_metro_station_tags(t):
            self.add_metro(name, lat, lon, t.get("name:en"))
        sc = poi_score(t)
        if sc:
            self.search.add_ru_en(name, t.get("name:en"), "poi", lat, lon, sc)

    # ---- ways ----------------------------------------------------------
    def on_way(self, w):
        self.c["wayCallbacks"] += 1
        t = w.tags
        hv = t.get("highway")
        if hv is not None:
            self.c["highwayWays"] += 1
            cls = class_for_highway(hv)
            if cls is None:
                if str(hv).strip().lower() in SKIP_HIGHWAYS:
                    self.c["roadWaysSkippedByRule"] += 1
                else:
                    self.c["roadWaysUnknownClass"] += 1
            else:
                self.process_road_way(w, t, cls)

        if is_metro_station_tags(t):
            name = t.get("name")
            if name:
                try:
                    xy = way_xy(w.nodes)
                    x = float(xy[:, 0].mean())
                    z = float(xy[:, 1].mean())
                    lat, lon = world_to_lonlat(x, z)
                    self.add_metro(name, lat, lon, t.get("name:en"))
                except Exception:
                    pass

    def process_road_way(self, w, t, cls):
        c = self.c
        if is_tunnel(t):
            c["roadWaysTunnelSkipped"] += 1
            return
        nodes = w.nodes
        if len(nodes) < 2:
            c["roadWaysTooShort"] += 1
            return
        try:
            xy = way_xy(nodes)
        except Exception:
            c["roadWaysInvalidGeom"] += 1
            return
        if len(xy) < 2:
            c["roadWaysTooShort"] += 1
            return
        if len(xy) > 2:
            keep = np.ones(len(xy), dtype=bool)
            keep[1:] = ((xy[1:, 0] != xy[:-1, 0]) | (xy[1:, 1] != xy[:-1, 1]))
            xy = xy[keep]
        if len(xy) < 2:
            c["roadWaysTooShort"] += 1
            return

        seg = np.hypot(np.diff(xy[:, 0]), np.diff(xy[:, 1]))
        length = float(seg.sum())
        if not math.isfinite(length) or length < 0.5:
            c["roadWaysTooShort"] += 1
            return

        name = clean_name(t)
        name_en = t.get("name:en")
        if name_en:
            name_en = " ".join(str(name_en).split()).strip() or None

        minx = float(xy[:, 0].min())
        maxx = float(xy[:, 0].max())
        minz = float(xy[:, 1].min())
        maxz = float(xy[:, 1].max())
        tx0 = max(self.txmin, int(math.floor(minx / TILE_SIZE)))
        tx1 = min(self.txmax, int(math.floor(maxx / TILE_SIZE)))
        tz0 = max(self.tzmin, int(math.floor(minz / TILE_SIZE)))
        tz1 = min(self.tzmax, int(math.floor(maxz / TILE_SIZE)))
        if tx0 > tx1 or tz0 > tz1:
            c["roadWaysOutsideExtent"] += 1
            return

        width = road_width(t, cls)
        bridge = 1 if is_bridge(t) else 0

        if name:
            mid = xy[len(xy) // 2]
            self.add_street_candidate(name, cls, length, float(mid[0]), float(mid[1]), name_en)

        if tx0 == tx1 and tz0 == tz1:
            chunks = [(tx0, tz0, xy)]
        else:
            line = shapely.LineString(xy)
            chunks = []
            for tx in range(tx0, tx1 + 1):
                bx0 = tx * TILE_SIZE
                for tz in range(tz0, tz1 + 1):
                    bz0 = tz * TILE_SIZE
                    try:
                        clipped = shapely.clip_by_rect(
                            line, bx0, bz0, bx0 + TILE_SIZE, bz0 + TILE_SIZE)
                    except Exception:
                        continue
                    for part in line_parts(clipped):
                        chunks.append((tx, tz, np.asarray(part.coords)[:, :2]))

        produced = 0
        for tx, tz, chunk in chunks:
            bx0 = tx * TILE_SIZE
            bz0 = tz * TILE_SIZE
            pts = local_line(chunk, bx0, bz0)
            if pts is None:
                continue
            rec = {"p": pts, "c": int(cls), "w": float(width)}
            if name:
                rec["n"] = name
            if bridge:
                rec["b"] = 1
            self.shards.add("roads", tx, tz, rec)
            self.road_class_records[cls] += 1
            c["roadRecords"] += 1
            if bridge:
                c["roadBridgeRecords"] += 1
            produced += 1

        if produced:
            c["roadWaysAccepted"] += 1
            self.road_class_ways[cls] += 1
            self.road_length_m += length
            if name:
                c["roadWaysNamed"] += 1
            if bridge:
                c["roadWaysBridged"] += 1
        else:
            c["roadWaysNoPieces"] += 1

    # ---- areas ---------------------------------------------------------
    def on_area(self, a):
        c = self.c
        c["areasSeen"] += 1
        t = a.tags
        if len(t) == 0:
            return
        bv = t.get("building")
        if bv is not None:
            if str(bv).strip().lower() == "no":
                c["buildingNoSkipped"] += 1
            else:
                self.handle_building_area(a, t)
        if is_water_polygon(t):
            self.handle_water_area(a, t)
        gk = green_class(t)
        if gk is not None:
            self.handle_green_area(a, t, gk)
        if is_metro_station_tags(t) and t.get("name"):
            self.add_metro_area(a, t)
        # named non-building tourism/historic areas (Kremlin, zoo, ...)
        if ("building" not in t and (t.get("tourism") or t.get("historic"))
                and feature_name(t) and poi_score(t)):
            self.add_area_poi(a, t)

    def add_area_poi(self, a, t):
        name = feature_name(t)
        sc = poi_score(t)
        if not name or not sc:
            return
        try:
            outers = list(a.outer_rings())
            if not outers:
                return
            best = None
            for outer in outers:
                xy = ring_xy(outer)
                if xy is None or len(xy) == 0:
                    continue
                # cheap representative point: bounding-box centre of the ring
                cx = float((xy[:, 0].min() + xy[:, 0].max()) / 2.0)
                cz = float((xy[:, 1].min() + xy[:, 1].max()) / 2.0)
                ext = float((xy[:, 0].max() - xy[:, 0].min()) *
                            (xy[:, 1].max() - xy[:, 1].min()))
                if best is None or ext > best[0]:
                    best = (ext, cx, cz)
            if best is not None:
                lat, lon = world_to_lonlat(best[1], best[2])
                self.search.add_ru_en(name, t.get("name:en"), "poi",
                                      float(lat), float(lon), float(sc))
        except Exception:
            pass

    def _outer_and_holes(self, a, outer):
        oxy = ring_xy(outer)
        hxy = [ring_xy(h) for h in a.inner_rings(outer)]
        return oxy, hxy

    def handle_building_area(self, a, t):
        c = self.c
        c["buildingAreaObjects"] += 1
        from_way = a.from_way()
        if not from_way:
            c["buildingAreaRelations"] += 1
        aid = a.orig_id()
        try:
            outers = list(a.outer_rings())
        except Exception:
            c["buildingInvalid"] += 1
            return
        if not outers:
            return
        name = feature_name(t)
        name_en = t.get("name:en")
        best_search = None
        src_flag = "w" if from_way else "r"

        for idx, outer in enumerate(outers):
            c["buildingOuterRings"] += 1
            try:
                oxy, hxy = self._outer_and_holes(a, outer)
            except Exception:
                c["buildingInvalid"] += 1
                continue
            poly = make_polygon(oxy, hxy)
            if poly is None:
                c["buildingInvalid"] += 1
                continue
            if poly.area < MIN_BUILDING_AREA:
                c["buildingTooSmall"] += 1
                continue

            try:
                cen = poly.centroid
                cx = float(cen.x)
                cz = float(cen.y)
            except Exception:
                c["buildingInvalid"] += 1
                continue
            tx = int(math.floor(cx / TILE_SIZE))
            tz = int(math.floor(cz / TILE_SIZE))
            if not (self.txmin <= tx <= self.txmax and self.tzmin <= tz <= self.tzmax):
                c["buildingOutsideExtent"] += 1
                continue

            style = classify_style(t, cx, cz)
            seed_key = f"bld:{src_flag}:{aid}:{idx}"
            height, hsrc = estimate_height(t, style, seed_key)

            try:
                simp = poly.simplify(BUILDING_SIMPLIFY_M, preserve_topology=True)
            except Exception:
                simp = poly
            if simp.is_empty or not simp.is_valid:
                simp = poly
            bx0 = tx * TILE_SIZE
            bz0 = tz * TILE_SIZE
            try:
                clipped = shapely.clip_by_rect(simp, bx0, bz0,
                                               bx0 + TILE_SIZE, bz0 + TILE_SIZE)
            except Exception:
                c["buildingClippedEmpty"] += 1
                continue
            parts = polygon_parts(clipped)
            if not parts:
                c["buildingClippedEmpty"] += 1
                continue
            part = max(parts, key=lambda p: p.area)
            lr = poly_local_rings(part, bx0, bz0, min_area_m2=MIN_CLIPPED_BUILDING_AREA)
            if lr is None:
                c["buildingClippedEmpty"] += 1
                continue

            if not _ring_polygon_valid(lr[0]):
                # Rounding to decimetres can turn a sliver into a bow-tie.
                c["buildingRoundedInvalid"] += 1
                recovered = None
                try:
                    clipped0 = shapely.clip_by_rect(poly, bx0, bz0,
                                                    bx0 + TILE_SIZE, bz0 + TILE_SIZE)
                    p0 = polygon_parts(clipped0)
                    if p0:
                        part0 = max(p0, key=lambda p: p.area)
                        lr0 = poly_local_rings(part0, bx0, bz0,
                                               min_area_m2=MIN_CLIPPED_BUILDING_AREA)
                        if lr0 is not None and _ring_polygon_valid(lr0[0]):
                            recovered = lr0
                            c["buildingRoundedRecoveredUnsimplified"] += 1
                except Exception:
                    recovered = None
                if recovered is None:
                    # Last resort: let GEOS repair the rounded ring, keep its
                    # largest valid polygonal piece.
                    try:
                        fixed = shapely.make_valid(shapely.Polygon(lr[0]))
                        for fp in sorted(polygon_parts(fixed), key=lambda g: -g.area):
                            lr1 = local_ring(np.asarray(fp.exterior.coords), 0, 0,
                                             min_area_m2=MIN_CLIPPED_BUILDING_AREA)
                            if lr1 is not None and _ring_polygon_valid(lr1):
                                recovered = (lr1, [])
                                c["buildingRoundedRecoveredMakeValid"] += 1
                                break
                    except Exception:
                        recovered = None
                if recovered is None:
                    c["buildingRoundedInvalidDropped"] += 1
                    continue
                lr = recovered
                c["buildingRoundedRecovered"] += 1
            outer_ring = lr[0]
            rec = {"p": outer_ring, "h": height, "s": int(style)}
            if name:
                rec["n"] = name
            self.shards.add("buildings", tx, tz, rec)
            c["buildingRecords"] += 1
            self.height_sources[hsrc] += 1
            self.style_counts[style] += 1
            if name:
                c["buildingNamedRecords"] += 1
            key = f"{tx}_{tz}"
            if hsrc == "height_tag":
                self.tile_measured[key] += 1
            else:
                self.tile_inferred[key] += 1

            if name and (best_search is None or poly.area > best_search[0]):
                best_search = (poly.area, cx, cz)

        if best_search is not None and name:
            area, cx, cz = best_search
            lat, lon = world_to_lonlat(cx, cz)
            self.search.add_ru_en(name, name_en, "building", float(lat), float(lon),
                                  building_search_score(t, area))

    def handle_water_area(self, a, t):
        c = self.c
        c["waterAreaObjects"] += 1
        try:
            outers = list(a.outer_rings())
        except Exception:
            c["waterInvalid"] += 1
            return
        best = None
        for outer in outers:
            try:
                oxy, hxy = self._outer_and_holes(a, outer)
            except Exception:
                c["waterInvalid"] += 1
                continue
            poly = make_polygon(oxy, hxy)
            if poly is None:
                c["waterInvalid"] += 1
                continue
            if poly.area < MIN_WATER_AREA:
                c["waterTooSmall"] += 1
                continue
            try:
                cen = poly.centroid
                if best is None or poly.area > best[0]:
                    best = (poly.area, float(cen.x), float(cen.y))
            except Exception:
                pass
            minx, minz, maxx, maxz = poly.bounds
            tx0 = max(self.txmin, int(math.floor(minx / TILE_SIZE)))
            tx1 = min(self.txmax, int(math.floor(maxx / TILE_SIZE)))
            tz0 = max(self.tzmin, int(math.floor(minz / TILE_SIZE)))
            tz1 = min(self.tzmax, int(math.floor(maxz / TILE_SIZE)))
            for tx in range(tx0, tx1 + 1):
                bx0 = tx * TILE_SIZE
                for tz in range(tz0, tz1 + 1):
                    bz0 = tz * TILE_SIZE
                    try:
                        clipped = shapely.clip_by_rect(
                            poly, bx0, bz0, bx0 + TILE_SIZE, bz0 + TILE_SIZE)
                    except Exception:
                        continue
                    for part in polygon_parts(clipped):
                        lr = poly_local_rings(part, bx0, bz0,
                                              min_area_m2=MIN_CLIPPED_POLY_AREA)
                        if lr is None:
                            continue
                        rec = {"o": lr[0]}
                        if lr[1]:
                            rec["h"] = lr[1]
                            c["waterHoleRings"] += len(lr[1])
                        self.shards.add("water", tx, tz, rec)
                        c["waterRecords"] += 1
                        self.water_area_records += part.area
        if best is not None:
            name = feature_name(t)
            if name:
                area, cx, cz = best
                lat, lon = world_to_lonlat(cx, cz)
                self.search.add_ru_en(name, t.get("name:en"), "water",
                                      float(lat), float(lon), water_search_score(area))

    def handle_green_area(self, a, t, k):
        c = self.c
        c["greenAreaObjects"] += 1
        try:
            outers = list(a.outer_rings())
        except Exception:
            c["greenInvalid"] += 1
            return
        best = None
        for outer in outers:
            try:
                oxy, hxy = self._outer_and_holes(a, outer)
            except Exception:
                c["greenInvalid"] += 1
                continue
            poly = make_polygon(oxy, hxy)
            if poly is None:
                c["greenInvalid"] += 1
                continue
            if poly.area < MIN_GREEN_AREA:
                c["greenTooSmall"] += 1
                continue
            try:
                cen = poly.centroid
                if best is None or poly.area > best[0]:
                    best = (poly.area, float(cen.x), float(cen.y))
            except Exception:
                pass
            minx, minz, maxx, maxz = poly.bounds
            tx0 = max(self.txmin, int(math.floor(minx / TILE_SIZE)))
            tx1 = min(self.txmax, int(math.floor(maxx / TILE_SIZE)))
            tz0 = max(self.tzmin, int(math.floor(minz / TILE_SIZE)))
            tz1 = min(self.tzmax, int(math.floor(maxz / TILE_SIZE)))
            for tx in range(tx0, tx1 + 1):
                bx0 = tx * TILE_SIZE
                for tz in range(tz0, tz1 + 1):
                    bz0 = tz * TILE_SIZE
                    try:
                        clipped = shapely.clip_by_rect(
                            poly, bx0, bz0, bx0 + TILE_SIZE, bz0 + TILE_SIZE)
                    except Exception:
                        continue
                    for part in polygon_parts(clipped):
                        lr = poly_local_rings(part, bx0, bz0,
                                              min_area_m2=MIN_CLIPPED_POLY_AREA)
                        if lr is None:
                            continue
                        rec = {"o": lr[0], "k": int(k)}
                        if lr[1]:
                            rec["h"] = lr[1]
                            c["greenHoleRings"] += len(lr[1])
                        self.shards.add("green", tx, tz, rec)
                        c["greenRecords"] += 1
                        self.green_class_records[k] += 1
                        self.green_area_records += part.area
        if best is not None:
            name = feature_name(t)
            if name:
                area, cx, cz = best
                lat, lon = world_to_lonlat(cx, cz)
                self.search.add_ru_en(name, t.get("name:en"), "park",
                                      float(lat), float(lon), green_search_score(area))

    def add_metro_area(self, a, t):
        name = t.get("name")
        if not name:
            return
        try:
            outers = list(a.outer_rings())
            if not outers:
                return
            # representative point: mean of the first outer ring's vertices
            xy = ring_xy(outers[0])
            x = float(xy[:, 0].mean())
            z = float(xy[:, 1].mean())
            lat, lon = world_to_lonlat(x, z)
            self.add_metro(str(name), float(lat), float(lon), t.get("name:en"))
        except Exception:
            pass


class Handler(osmium.SimpleHandler):
    def __init__(self, b):
        super().__init__()
        self.b = b

    def node(self, n):
        self.b.on_node(n)

    def way(self, w):
        self.b.on_way(w)

    def area(self, a):
        self.b.on_area(a)


def read_shard(kind, key, shard_root):
    p = Path(shard_root) / kind / f"{key}.jsonl"
    if not p.exists():
        return []
    text = p.read_text(encoding="utf-8")
    if not text.strip():
        return []
    return json.loads("[" + ",".join(text.splitlines()) + "]")


def read_pbf_bbox(pbf_path):
    reader = osmium.io.Reader(str(pbf_path))
    try:
        box = reader.header().box()
        bl = box.bottom_left
        tr = box.top_right
        return float(bl.lon), float(bl.lat), float(tr.lon), float(tr.lat)
    finally:
        reader.close()


def build(args):
    t_start = time.time()
    pbf = Path(args.pbf).resolve()
    dem = Path(args.dem).resolve()
    out = Path(args.out)
    report_path = Path(args.report)
    validation_path = (Path(args.validation) if args.validation
                       else report_path.parent / "validation.json")
    tiles_out = out / "tiles"
    out.mkdir(parents=True, exist_ok=True)
    report_path.parent.mkdir(parents=True, exist_ok=True)
    if tiles_out.exists():
        shutil.rmtree(tiles_out)
    tiles_out.mkdir(parents=True)

    shard_root = report_path.parent / ".geo_shards_tmp"
    if shard_root.exists():
        shutil.rmtree(shard_root)
    shard_root.mkdir(parents=True)

    generated = now_iso()
    print("[geo] reading PBF header ...", flush=True)
    minlon, minlat, maxlon, maxlat = read_pbf_bbox(pbf)
    print(f"[geo] bbox lon {minlon}..{maxlon} lat {minlat}..{maxlat}", flush=True)

    x0, z0 = lonlat_to_world(minlon, maxlat)
    x1, z1 = lonlat_to_world(maxlon, minlat)
    ext = snap_extent_to_tiles(min(float(x0), float(x1)), min(float(z0), float(z1)),
                               max(float(x0), float(x1)), max(float(z0), float(z1)))
    minX, minZ, maxX, maxZ, txmin, txmax, tzmin, tzmax = ext
    extent = {"minX": int(minX), "minZ": int(minZ),
              "maxX": int(maxX), "maxZ": int(maxZ)}
    tile_range = (int(txmin), int(txmax), int(tzmin), int(tzmax))
    print(f"[geo] extent {extent} tile range tx {txmin}..{txmax} tz {tzmin}..{tzmax}",
          flush=True)

    search = SearchIndex()
    shards = ShardWriter(shard_root)
    b = Builder(shards, search, tile_range)

    print("[geo] scanning OSM (2-pass osmium area assembly, locations=True) ...", flush=True)
    handler = Handler(b)
    handler.apply_file(str(pbf), locations=True, idx="flex_mem")
    shards.flush()
    print(f"[geo] scan done in {time.time() - t_start:.1f}s; "
          f"tiles touched: {len(shards.keys)}", flush=True)

    # ---- compose tiles -------------------------------------------------
    keys = sorted(shards.keys, key=lambda k: (int(k.split("_")[0]), int(k.split("_")[1])))
    tile_entries = []
    totals = Counter()
    total_trees = 0
    tile_bytes_list = []
    capped_tiles = 0
    print(f"[geo] composing {len(keys)} tiles ...", flush=True)

    for i, key in enumerate(keys):
        tx_s, tz_s = key.split("_")
        tx = int(tx_s)
        tz = int(tz_s)
        blds = read_shard("buildings", key, shard_root)
        roads = read_shard("roads", key, shard_root)
        water = read_shard("water", key, shard_root)
        greens = read_shard("green", key, shard_root)

        trees = sample_trees(greens, blds, water, tx, tz)
        if len(trees) >= 250:
            capped_tiles += 1
        b.tile_trees[key] = len(trees)

        tile = {"v": 1, "tx": tx, "tz": tz, "size": 1024,
                "buildings": blds, "roads": roads, "water": water, "green": greens}
        if trees:
            tile["trees"] = trees

        data = json.dumps(tile, ensure_ascii=False, separators=(",", ":")).encode("utf-8")
        (tiles_out / f"{key}.json").write_bytes(data)

        measured = int(b.tile_measured.get(key, 0))
        inferred = len(blds) - measured
        ent = {"tx": tx, "tz": tz, "buildings": len(blds), "roads": len(roads),
               "bytes": len(data), "water": len(water), "green": len(greens),
               "trees": len(trees), "measured": measured, "inferred": inferred}
        tile_entries.append(ent)
        tile_bytes_list.append(len(data))

        totals["buildings"] += len(blds)
        totals["roads"] += len(roads)
        totals["water"] += len(water)
        totals["green"] += len(greens)
        totals["trees"] += len(trees)
        total_trees += len(trees)

        if (i + 1) % 200 == 0:
            print(f"[geo]   composed {i + 1}/{len(keys)} tiles ...", flush=True)

    print(f"[geo] tiles written: {len(tile_entries)}", flush=True)

    # ---- terrain -------------------------------------------------------
    print("[geo] building SRTM terrain ...", flush=True)
    terrain_doc, terrain_info = build_terrain(
        dem, (minX, minZ, maxX, maxZ), width=257, height=257)
    terrain_path = out / "terrain.json"
    terrain_bytes = json.dumps(terrain_doc, ensure_ascii=False,
                               separators=(",", ":")).encode("utf-8")
    terrain_path.write_bytes(terrain_bytes)
    terrain_info["bytes"] = len(terrain_bytes)

    # ---- search --------------------------------------------------------
    for name, (score, lat, lon, name_en) in b.street_best.items():
        search.add_ru_en(name, name_en, "street", lat, lon, score)
    for name, e in b.metro.items():
        lat = e["lat"] / e["n"]
        lon = e["lon"] / e["n"]
        search.add_ru_en(name, e.get("en"), "metro", lat, lon, 9500)
    valid_tiles = {(e["tx"], e["tz"]) for e in tile_entries}
    def _search_tile_ok(lat, lon):
        sx, sz = lonlat_to_world(lon, lat)
        return tile_of(sx, sz) in valid_tiles
    search_doc = search.finalize(accept=_search_tile_ok)
    search_path = out / "search.json"
    search_bytes = json.dumps(search_doc, ensure_ascii=False,
                              separators=(",", ":")).encode("utf-8")
    search_path.write_bytes(search_bytes)
    sc_kind = Counter(it["k"] for it in search_doc["items"])
    print(f"[geo] search items: {len(search_doc['items'])} {dict(sc_kind)}", flush=True)

    # ---- overview ------------------------------------------------------
    print("[geo] rendering overview.png ...", flush=True)
    ov = render_overview(tiles_out, tile_entries, (minX, minZ, maxX, maxZ),
                         out / "overview.png", width=args.overview_width)
    print(f"[geo] overview: {ov['width']}x{ov['height']} {ov['bytes']} bytes", flush=True)

    # ---- attribution ---------------------------------------------------
    attribution_text = (
        "BIKE MOSCOW - world data attribution\n"
        "=====================================\n\n"
        "Map data \u00a9 OpenStreetMap contributors, available under the\n"
        "Open Database License (ODbL) 1.0 - https://www.openstreetmap.org/copyright\n"
        "Source: BBBike Moscow city extract (Moscow.osm.pbf), bbox\n"
        "  37.322..37.881 E, 55.566..55.916 N; extract dated 2026-12-19,\n"
        "  retrieved 2026-12-22. https://download.bbbike.org/osm/bbbike/Moscow/\n\n"
        "Elevation: NASA SRTM 1-arcsecond tile N55E037 (public domain),\n"
        "via the AWS elevation-tiles-prod / Tilezen packaging.\n\n"
        "Derived world tiles, terrain grid, search index and overview map are\n"
        "generated by tools/geo/build_world.py. Trees and building heights\n"
        "without an OSM height/levels tag are procedural / deterministic\n"
        "inferences, not surveyed measurements.\n\n"
        "You must keep this attribution with any substantial use of this data.\n"
    )
    attr_path = out / "attribution.txt"
    attr_path.write_text(attribution_text, encoding="utf-8")

    # ---- manifest ------------------------------------------------------
    road_classes = {str(i): int(b.road_class_records.get(i, 0)) for i in range(13)}
    road_way_classes = {str(i): int(b.road_class_ways.get(i, 0)) for i in range(13)}
    by_style = {str(i): int(b.style_counts.get(i, 0)) for i in range(8)}
    heights = {"measured": int(b.height_sources.get("height_tag", 0)),
               "inferred": int(totals["buildings"] - b.height_sources.get("height_tag", 0)),
               "bySource": {"height_tag": int(b.height_sources.get("height_tag", 0)),
                            "levels": int(b.height_sources.get("levels", 0)),
                            "fallback": int(b.height_sources.get("fallback", 0))}}

    counts = {
        "tiles": len(tile_entries),
        "buildings": int(totals["buildings"]),
        "roads": int(totals["roads"]),
        "water": int(totals["water"]),
        "green": int(totals["green"]),
        "trees": int(totals["trees"]),
        "measuredHeights": int(heights["measured"]),
        "inferredHeights": int(heights["inferred"]),
    }

    # release hash: tile files in manifest order, then terrain, search, overview
    release_hash = compute_release_hash(out, tile_entries)
    manifest = {
        "v": 1,
        "name": "BIKE MOSCOW world",
        "generated": generated,
        "tileSize": 1024,
        "coverage": {
            "minLat": minlat, "maxLat": maxlat,
            "minLon": minlon, "maxLon": maxlon,
            "note": ("BBBike Moscow OSM extract bbox (37.322..37.881 lon, "
                     "55.566..55.916 lat); world extent snapped outwards to whole "
                     "1024 m tiles. Tile coordinates are local tangent-plane metres: "
                     "x east, z south from lat0=55.7558 lon0=37.6173."),
        },
        "extent": extent,
        "tileRange": {"minTx": int(txmin), "maxTx": int(txmax),
                      "minTz": int(tzmin), "maxTz": int(tzmax)},
        "tiles": tile_entries,
        "counts": counts,
        "roadClasses": road_classes,
        "roadWayClasses": road_way_classes,
        "buildingsByStyle": by_style,
        "height": heights,
        "attribution": "\u00a9 OpenStreetMap contributors \u00b7 ODbL \u00b7 SRTM/NASA",
        "license": ("ODbL-1.0 for OpenStreetMap-derived data; SRTM elevation is "
                    "public domain (NASA/USGS)"),
        "hash": release_hash,
        "releaseHash": release_hash,
        "terrain": "terrain.json",
        "search": "search.json",
        "attributionFile": "attribution.txt",
        "overview": ov,
        "pipeline": "tools/geo/build_world.py",
        "inputs": {
            "pbf": {"name": pbf.name, "bytes": pbf.stat().st_size,
                     "sha256": sha256_file(pbf)},
            "dem": {"name": dem.name, "bytes": dem.stat().st_size,
                     "sha256": sha256_file(dem)},
        },
    }
    manifest_path = out / "manifest.json"
    manifest_bytes = json.dumps(manifest, ensure_ascii=False,
                                separators=(",", ":")).encode("utf-8")
    manifest_path.write_bytes(manifest_bytes)

    # ---- stats ---------------------------------------------------------
    tile_bytes_total = sum(tile_bytes_list)
    n_tiles = len(tile_entries)
    sorted_sizes = sorted(tile_bytes_list)
    median_bytes = (sorted_sizes[n_tiles // 2] if n_tiles % 2
                    else round((sorted_sizes[n_tiles // 2 - 1] + sorted_sizes[n_tiles // 2]) / 2))

    sizes = {
        "tilesBytes": int(tile_bytes_total),
        "tiles": n_tiles,
        "manifestBytes": len(manifest_bytes),
        "terrainBytes": len(terrain_bytes),
        "searchBytes": len(search_bytes),
        "overviewBytes": int(ov["bytes"]),
        "attributionBytes": attr_path.stat().st_size,
        "totalBytes": int(tile_bytes_total + len(manifest_bytes) + len(terrain_bytes)
                          + len(search_bytes) + ov["bytes"] + attr_path.stat().st_size),
        "avgTileBytes": round(tile_bytes_total / n_tiles, 1) if n_tiles else 0,
        "medianTileBytes": int(median_bytes),
        "maxTileBytes": max(tile_bytes_list) if tile_bytes_list else 0,
        "minTileBytes": min(tile_bytes_list) if tile_bytes_list else 0,
    }

    stats = {
        "v": 1,
        "generated": generated,
        "pipeline": "tools/geo/build_world.py",
        "runtimeSeconds": round(time.time() - t_start, 1),
        "counts": counts,
        "extent": extent,
        "tileRange": manifest["tileRange"],
        "heights": heights,
        "buildings": {
            "total": int(totals["buildings"]),
            "byStyle": by_style,
            "heightSources": heights["bySource"],
            "measured": heights["measured"],
            "inferred": heights["inferred"],
            "measuredShare": round(heights["measured"] / max(1, totals["buildings"]), 4),
            "areasFromWays": None,
            "areasFromRelations": int(b.c.get("buildingAreaRelations", 0)),
            "areaObjects": int(b.c.get("buildingAreaObjects", 0)),
            "outerRings": int(b.c.get("buildingOuterRings", 0)),
            "invalidDropped": int(b.c.get("buildingInvalid", 0)),
            "tooSmallDropped": int(b.c.get("buildingTooSmall", 0)),
            "clippedEmptyDropped": int(b.c.get("buildingClippedEmpty", 0)),
            "buildingNoSkipped": int(b.c.get("buildingNoSkipped", 0)),
            "namedRecords": int(b.c.get("buildingNamedRecords", 0)),
            "minAreaM2": MIN_BUILDING_AREA,
            "simplifyToleranceM": BUILDING_SIMPLIFY_M,
        },
        "roadClasses": road_classes,
        "roadWayClasses": road_way_classes,
        "roads": {
            "records": int(totals["roads"]),
            "waysAccepted": int(b.c.get("roadWaysAccepted", 0)),
            "highwayWays": int(b.c.get("highwayWays", 0)),
            "waysSkippedByRule": int(b.c.get("roadWaysSkippedByRule", 0)),
            "waysUnknownClass": int(b.c.get("roadWaysUnknownClass", 0)),
            "waysTunnelSkipped": int(b.c.get("roadWaysTunnelSkipped", 0)),
            "waysInvalidGeom": int(b.c.get("roadWaysInvalidGeom", 0)),
            "waysTooShort": int(b.c.get("roadWaysTooShort", 0)),
            "waysNoPieces": int(b.c.get("roadWaysNoPieces", 0)),
            "lengthM": round(b.road_length_m, 1),
            "bridges": int(b.c.get("roadWaysBridged", 0)),
            "bridgeRecords": int(b.c.get("roadBridgeRecords", 0)),
            "namedWays": int(b.c.get("roadWaysNamed", 0)),
        },
        "water": {
            "records": int(totals["water"]),
            "areaObjects": int(b.c.get("waterAreaObjects", 0)),
            "invalidDropped": int(b.c.get("waterInvalid", 0)),
            "tooSmallDropped": int(b.c.get("waterTooSmall", 0)),
            "holeRings": int(b.c.get("waterHoleRings", 0)),
            "areaM2": round(b.water_area_records, 1),
        },
        "green": {
            "records": int(totals["green"]),
            "byClass": {str(i): int(b.green_class_records.get(i, 0)) for i in range(5)},
            "areaObjects": int(b.c.get("greenAreaObjects", 0)),
            "invalidDropped": int(b.c.get("greenInvalid", 0)),
            "tooSmallDropped": int(b.c.get("greenTooSmall", 0)),
            "holeRings": int(b.c.get("greenHoleRings", 0)),
            "areaM2": round(b.green_area_records, 1),
        },
        "trees": {
            "total": int(totals["trees"]),
            "density": {"0": 0.0045, "1": 0.012, "2": 0.0012,
                         "3": 0.004, "4": 0.0008},
            "capPerTile": 250,
            "cappedTiles": int(capped_tiles),
            "note": "deterministic seeded scatter inside clipped green polygons; "
                    "rejected inside buildings/water; inferred, not surveyed",
        },
        "search": {
            "items": len(search_doc["items"]),
            "byKind": dict(sc_kind),
            "candidateNames": search.count(),
            "cap": 5000,
        },
        "terrain": {
            "width": terrain_info["width"],
            "height": terrain_info["height"],
            "minHeight": terrain_info["minHeight"],
            "maxHeight": terrain_info["maxHeight"],
            "meanHeight": terrain_info["meanHeight"],
            "voidSamplesInHgt": terrain_info["voidSamplesInHgt"],
            "voidNodesFilled": terrain_info["voidNodesFilled"],
            "bytes": terrain_info["bytes"],
            "source": terrain_doc["source"],
        },
        "overview": ov,
        "sizes": sizes,
        "schemaErrors": None,  # filled after validation below
        "validation": None,
        "rejections": {
            "buildingInvalid": int(b.c.get("buildingInvalid", 0)),
            "buildingTooSmall": int(b.c.get("buildingTooSmall", 0)),
            "buildingNoSkipped": int(b.c.get("buildingNoSkipped", 0)),
            "waterInvalid": int(b.c.get("waterInvalid", 0)),
            "greenInvalid": int(b.c.get("greenInvalid", 0)),
        },
        "rawCounters": {k: (round(v, 1) if isinstance(v, float) else v)
                         for k, v in sorted(b.c.items())},
        "notes": [
            "All tile coordinates are tile-local metres rounded to 0.1 m; rings are closed.",
            "Buildings are assigned to the tile of their polygon centroid, then clipped to it.",
            "Polygon multipolygon relations are assembled by osmium AreaManager; member "
            "ways are not re-added. Building holes are dropped (RawBuilding has no hole field).",
            "waterway=river linear ways are not emitted (only water polygons).",
            "tunnel=yes roads are omitted; bridge=* (not no) gets b=1.",
            "trees are deterministic seeded scatter; heights absent from OSM use levels or hash fallback.",
            "Building style 7 (glass) is assigned only for rare explicit glass+10-level buildings; "
            "s=7 buildings show in buildingsByStyle.",
        ],
    }
    # count buildings from ways (area handler does not expose per-source counts directly)
    stats["buildings"]["areasFromWays"] = int(b.c.get("buildingAreaObjects", 0)
                                               - b.c.get("buildingAreaRelations", 0))

    stats_path = report_path
    stats_path.write_text(json.dumps(stats, ensure_ascii=False, indent=1),
                          encoding="utf-8")

    # ---- validate ------------------------------------------------------
    print("[geo] validating world ...", flush=True)
    report = validate_world(out, report_path=str(validation_path))
    stats["schemaErrors"] = int(report.get("schemaErrors", report.get("errorCount", 0)))
    stats["validation"] = {
        "ok": report.get("ok"),
        "errorCount": report.get("errorCount"),
        "warningCount": report.get("warningCount"),
        "report": str(validation_path),
    }
    stats["runtimeSeconds"] = round(time.time() - t_start, 1)
    stats_path.write_text(json.dumps(stats, ensure_ascii=False, indent=1),
                          encoding="utf-8")

    print(f"[geo] DONE in {time.time() - t_start:.1f}s; validation ok={report.get('ok')} "
          f"errors={report.get('errorCount')} warnings={report.get('warningCount')}",
          flush=True)
    return report


def parse_args(argv=None):
    ap = argparse.ArgumentParser(description="Build BIKE MOSCOW world tiles")
    ap.add_argument("--pbf", default=str(ROOT / "data/raw/Moscow.osm.pbf"))
    ap.add_argument("--dem", default=str(ROOT / "data/raw/N55E037.hgt.gz"))
    ap.add_argument("--out", default=str(ROOT / "public/world"))
    ap.add_argument("--report", default=str(ROOT / "data/processed/stats.json"))
    ap.add_argument("--validation", default=None,
                    help="validation report path (default: report parent/validation.json)")
    ap.add_argument("--overview-width", type=int, default=1400)
    return ap.parse_args(argv)


def main(argv=None):
    args = parse_args(argv)
    report = build(args)
    if not report.get("ok", False):
        print("[geo] validation FAILED - see", args.validation or
              (Path(args.report).parent / "validation.json"), flush=True)
        return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
