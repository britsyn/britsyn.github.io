#!/usr/bin/env python3
"""osm-commercial - audit OSM shops, offices, food, entrances and addresses.

Read-only scan of the current BBBike Moscow OSM extract (data/raw/Moscow.osm.pbf).
It counts street-level commerce tag carriers on nodes and ways: shop=*, food/drink
amenity values, office=*, selected commercial service amenities, building entrances
(entrance=* and legacy building=entrance) and addr:housenumber address points.
Counts are observed tag carriers, not a business census. No geometry is written.

Outputs data/enrichment/osm_commercial.json; evidence for
docs/data/OSM_COMMERCIAL_FRONTAGE.md.

Run from the repository root:
  .venv/bin/python tools/geo/enrich/audit_commercial.py
  .venv/bin/python tools/geo/enrich/audit_commercial.py --pbf ... --out ...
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
import osmium.filter
from shapely.geometry import Point, Polygon
from shapely.ops import unary_union
from shapely.strtree import STRtree

ROOT = Path(__file__).resolve().parents[3]
DEFAULT_PBF = ROOT / "data/raw/Moscow.osm.pbf"
DEFAULT_OUT = ROOT / "data/enrichment/osm_commercial.json"
DEFAULT_MANIFEST = ROOT / "public/world/manifest.json"

sys.path.insert(0, str(ROOT / "tools" / "geo"))
from crs import LAT0, LON0, M_PER_DEG_LAT, M_PER_DEG_LON, TILE_SIZE  # noqa: E402

# --- tag taxonomy (single source of truth for this audit) -------------------
FOOD_AMENITY = frozenset({
    "cafe", "restaurant", "fast_food", "bar", "pub", "food_court",
    "ice_cream", "biergarten",
})
SERVICE_AMENITY = frozenset({
    "bank", "atm", "pharmacy", "fuel", "vending_machine", "car_wash",
    "payment_terminal", "hookah_lounge", "nightclub", "cinema", "theatre",
    "marketplace", "car_rental", "bicycle_rental", "internet_cafe",
    "events_venue", "casino", "gambling", "adult_gaming_centre", "stripclub",
})

SHOP, FOOD, OFFICE, SERVICE = 1, 2, 4, 8
CORE_MASK = SHOP | FOOD | OFFICE
PRIMARY_ORDER = (("food_drink", FOOD), ("shop", SHOP), ("office", OFFICE),
                 ("service_amenity", SERVICE))

KEYS = (
    "shop", "amenity", "office", "entrance", "building", "building:levels",
    "addr:housenumber", "addr:street", "addr:postcode", "addr:city",
    "addr:district", "name", "name:en", "level", "opening_hours", "phone",
    "contact:phone", "website", "contact:website", "brand", "operator",
    "wheelchair", "door", "access",
)

POI_FIELDS = ["name", "name:en", "level", "building:levels", "opening_hours",
              "phone", "website", "brand", "operator", "wheelchair",
              "addr:housenumber", "addr:street", "building"]
ENTRANCE_FIELDS = ["name", "level", "wheelchair", "door", "access",
                   "addr:housenumber", "building"]
ADDRESS_FIELDS = ["addr:street", "addr:postcode", "addr:city", "addr:district",
                  "building", "name"]
TILE_COLUMNS = ["tx", "tz", "shop", "food_drink", "office", "service_amenity",
                "commercial_core", "commercial_named", "commercial_level",
                "entrances", "addresses"]


def has(v) -> bool:
    return bool(v and str(v).strip())


def sha256_file(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as fh:
        for chunk in iter(lambda: fh.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


def classify(tags) -> int:
    """Bitmask: SHOP / FOOD / OFFICE / SERVICE for one OSM feature."""
    mask = 0
    shop = (tags.get("shop") or "").strip().lower()
    if shop and shop != "no":
        mask |= SHOP
    amenity = (tags.get("amenity") or "").strip().lower()
    if amenity in FOOD_AMENITY:
        mask |= FOOD
    elif amenity in SERVICE_AMENITY:
        mask |= SERVICE
    office = (tags.get("office") or "").strip().lower()
    if office and office != "no":
        mask |= OFFICE
    return mask


def primary_category(mask: int):
    for name, bit in PRIMARY_ORDER:
        if mask & bit:
            return name
    return None


def poi_flags(tags) -> dict:
    return {
        "name": has(tags.get("name")),
        "name:en": has(tags.get("name:en")),
        "level": has(tags.get("level")),
        "building:levels": has(tags.get("building:levels")),
        "opening_hours": has(tags.get("opening_hours")),
        "phone": has(tags.get("phone")) or has(tags.get("contact:phone")),
        "website": has(tags.get("website")) or has(tags.get("contact:website")),
        "brand": has(tags.get("brand")),
        "operator": has(tags.get("operator")),
        "wheelchair": has(tags.get("wheelchair")),
        "addr:housenumber": has(tags.get("addr:housenumber")),
        "addr:street": has(tags.get("addr:street")),
        "building": has(tags.get("building")),
    }


def coverage_block(field_counter: Counter, n: int, fields) -> dict:
    out = {"n": n}
    for f in fields:
        c = int(field_counter.get(f, 0))
        out[f] = {"n": c, "pct": round(100.0 * c / n, 2) if n else None}
    return out


def top_values(counter: Counter, n: int = 30) -> dict:
    return {
        "distinct": len(counter),
        "top": [{"value": k, "count": v} for k, v in counter.most_common(n)],
    }


def ring_area_m2(ring) -> float:
    """Shoelace area in world metres (x east, z south) for a lon/lat ring."""
    pts = list(ring.coords)
    s = 0.0
    for i in range(len(pts) - 1):
        x1 = (pts[i][0] - LON0) * M_PER_DEG_LON
        y1 = -(pts[i][1] - LAT0) * M_PER_DEG_LAT
        x2 = (pts[i + 1][0] - LON0) * M_PER_DEG_LON
        y2 = -(pts[i + 1][1] - LAT0) * M_PER_DEG_LAT
        s += x1 * y2 - x2 * y1
    return abs(s) / 2.0


def geom_area_km2(geom) -> float:
    if geom.is_empty:
        return 0.0
    if geom.geom_type == "Polygon":
        a = ring_area_m2(geom.exterior)
        a -= sum(ring_area_m2(r) for r in geom.interiors)
        return a / 1e6
    if geom.geom_type == "MultiPolygon":
        return sum(geom_area_km2(g) for g in geom.geoms)
    return 0.0


class DistrictCollector(osmium.SimpleHandler):
    """Assemble OSM boundary=administrative admin_level=8 district polygons."""

    def __init__(self):
        super().__init__()
        self.parts = defaultdict(list)
        self.attrs = {}
        self.areas_seen = 0
        self.skipped_empty = 0
        self.admin8_rel_names = set()

    def relation(self, r):
        t = r.tags
        if t.get("boundary") == "administrative" and t.get("admin_level") == "8":
            nm = (t.get("name") or "").strip()
            if nm:
                self.admin8_rel_names.add(nm)

    def area(self, a):
        t = a.tags
        if t.get("boundary") != "administrative" or t.get("admin_level") != "8":
            return
        name = (t.get("name") or "").strip()
        if not name:
            return
        self.areas_seen += 1
        geoms = []
        for ring in a.outer_rings():
            coords = [(n.location.lon, n.location.lat) for n in ring]
            if len(coords) < 3:
                continue
            holes = []
            try:
                for ir in a.inner_rings(ring):
                    hc = [(n.location.lon, n.location.lat) for n in ir]
                    if len(hc) >= 3:
                        holes.append(hc)
            except Exception:
                holes = []
            try:
                p = Polygon(coords, holes)
                if not p.is_valid:
                    p = p.buffer(0)
                if not p.is_empty:
                    geoms.append(p)
            except Exception:
                continue
        if not geoms:
            self.skipped_empty += 1
            return
        self.parts[name].append(unary_union(geoms))
        self.attrs[name] = {"name_en": (t.get("name:en") or "").strip() or None}


class DistrictLocator:
    def __init__(self, districts):
        self.districts = districts
        self.tree = STRtree([d["geom"] for d in districts])
        self.misses = 0
        self.multi = 0

    def lookup(self, lon: float, lat: float) -> int:
        p = Point(lon, lat)
        hits = self.tree.query(p, predicate="within")
        if len(hits) == 0:
            hits = self.tree.query(p, predicate="intersects")
        if len(hits) == 0:
            self.misses += 1
            return -1
        if len(hits) > 1:
            self.multi += 1
        return int(hits[0])


class CommercialAudit:
    def __init__(self, pbf: Path, locator: DistrictLocator, district_count: int):
        self.pbf = pbf
        self.locator = locator
        self.district_count = district_count
        self.stream = Counter()
        self.mask_counts = Counter()
        self.primary = Counter()
        self.class_members = Counter()
        self.excluded = Counter()
        self.relations = Counter()
        self.shop_vals = Counter()
        self.food_vals = Counter()
        self.office_vals = Counter()
        self.service_vals = Counter()
        self.amenity_vals = Counter()
        self.level_vals = Counter()
        self.building_levels_vals = Counter()
        self.coverage = defaultdict(Counter)
        self.samples = {}
        self.core_building = 0
        self.core_building_levels = 0
        # entrances
        self.entrance_total = 0
        self.entrance_osm = Counter()
        self.entrance_vals = Counter()
        self.entrance_legacy = 0
        self.entrance_via_tag = 0
        self.entrance_both = 0
        self.entrance_cov = Counter()
        # addresses
        self.address_total = 0
        self.address_osm = Counter()
        self.address_cov = Counter()
        self.address_streets = Counter()
        self.address_building = 0
        self.address_commercial = 0
        # spatial aggregates
        self.dstat = defaultdict(Counter)
        self.tstat = defaultdict(Counter)
        self.district_meta = {}

    def _note_sample(self, key, obj, tags, mask):
        if key not in self.samples and mask:
            self.samples[key] = {"osm_type": key[0], "id": obj.id,
                                 "name": tags.get("name"),
                                 "mask": mask}

    def _seed_samples(self, obj, tags, kind, mask):
        if mask:
            self._note_sample(("node" if kind == "node" else "way", "commercial"), obj, tags, mask)

    def run(self):
        filt = osmium.filter.KeyFilter(*KEYS)
        fp = osmium.FileProcessor(str(self.pbf)).with_locations().with_filter(filt)
        t0 = time.time()
        for obj in fp:
            kind = obj.__class__.__name__.lower()
            self.stream[kind] += 1
            t = obj.tags
            mask = classify(t)
            if kind == "relation":
                if mask:
                    self.relations["commercial"] += 1
                    self.relations["primary:" + (primary_category(mask) or "?")] += 1
                if has(t.get("entrance")) or t.get("building") == "entrance":
                    self.relations["entrance"] += 1
                if has(t.get("addr:housenumber")):
                    self.relations["address"] += 1
                if has(t.get("amenity")):
                    self.relations["amenity"] += 1
                continue
            if kind not in ("node", "way"):
                continue
            # --- coordinates (node: location; way: mean of node coordinates)
            lon = lat = None
            if kind == "node":
                loc = obj.location
                lon, lat = loc.lon, loc.lat
            else:
                xs = []; ys = []
                for n in obj.nodes:
                    loc = n.location
                    if loc is not None and loc.lon is not None:
                        xs.append(loc.lon); ys.append(loc.lat)
                if xs:
                    lon = sum(xs) / len(xs); lat = sum(ys) / len(ys)
            if lon is None or lat is None:
                self.excluded["no_coordinates"] += 1
                continue
            didx = self.locator.lookup(lon, lat)
            x = (lon - LON0) * M_PER_DEG_LON
            z = -(lat - LAT0) * M_PER_DEG_LAT
            tx, tz = int(math.floor(x / TILE_SIZE)), int(math.floor(z / TILE_SIZE))
            tkey = (tx, tz)
            # --- commercial classes
            if mask:
                self.mask_counts[mask] += 1
                self._seed_samples(obj, t, kind, mask)
                flags = poi_flags(t)
                members = []
                if mask & SHOP: members.append("shop")
                if mask & FOOD: members.append("food_drink")
                if mask & OFFICE: members.append("office")
                if mask & SERVICE: members.append("service_amenity")
                for cls in members:
                    self.class_members[cls] += 1
                    for f, v in flags.items():
                        if v: self.coverage[cls][f] += 1
                if mask & CORE_MASK:
                    self.primary[primary_category(mask)] += 1
                    for f, v in flags.items():
                        if v: self.coverage["commercial_core"][f] += 1
                    named = flags["name"]
                    lev = flags["level"]
                    for k, v in (("commercial_core", 1), ("shop", 1 if mask & SHOP else 0),
                                 ("food_drink", 1 if mask & FOOD else 0),
                                 ("office", 1 if mask & OFFICE else 0),
                                 ("commercial_named", 1 if named else 0),
                                 ("commercial_level", 1 if lev else 0)):
                        if v: self.dstat[didx][k] += 1; self.tstat[tkey][k] += 1
                    if flags["building"]:
                        self.core_building += 1
                        if flags["building:levels"]:
                            self.core_building_levels += 1
                if mask & SERVICE:
                    for k in ("service_amenity",):
                        self.dstat[didx][k] += 1; self.tstat[tkey][k] += 1
                # value distributions
                if mask & SHOP: self.shop_vals[(t.get("shop") or "").strip().lower()] += 1
                if mask & FOOD: self.food_vals[(t.get("amenity") or "").strip().lower()] += 1
                if mask & OFFICE: self.office_vals[(t.get("office") or "").strip().lower()] += 1
                if mask & SERVICE: self.service_vals[(t.get("amenity") or "").strip().lower()] += 1
                if has(t.get("level")): self.level_vals[(t.get("level") or "").strip()] += 1
                if flags["building"] and flags["building:levels"]:
                    self.building_levels_vals[(t.get("building:levels") or "").strip()] += 1
            # excluded explicit negatives
            if (t.get("shop") or "").strip().lower() == "no": self.excluded["shop=no"] += 1
            if (t.get("office") or "").strip().lower() == "no": self.excluded["office=no"] += 1
            if has(t.get("amenity")):
                self.amenity_vals[(t.get("amenity") or "").strip().lower()] += 1
            # --- entrances
            ev = (t.get("entrance") or "").strip().lower()
            legacy = (t.get("building") or "").strip() == "entrance"
            if ev or legacy:
                self.entrance_total += 1
                self.entrance_osm[kind] += 1
                if ev: self.entrance_vals[ev] += 1
                if ev: self.entrance_via_tag += 1
                if legacy: self.entrance_legacy += 1
                if ev and legacy: self.entrance_both += 1
                for f, val in (("name", has(t.get("name"))), ("level", has(t.get("level"))),
                               ("wheelchair", has(t.get("wheelchair"))), ("door", has(t.get("door"))),
                               ("access", has(t.get("access"))),
                               ("addr:housenumber", has(t.get("addr:housenumber"))),
                               ("building", has(t.get("building")))):
                    if val: self.entrance_cov[f] += 1
                self.dstat[didx]["entrances"] += 1
                self.tstat[tkey]["entrances"] += 1
            # --- addresses
            if has(t.get("addr:housenumber")):
                self.address_total += 1
                self.address_osm[kind] += 1
                if has(t.get("addr:street")): self.address_streets[(t.get("addr:street") or "").strip()] += 1
                if has(t.get("building")): self.address_building += 1
                if mask & CORE_MASK: self.address_commercial += 1
                for f, val in (("addr:street", has(t.get("addr:street"))),
                               ("addr:postcode", has(t.get("addr:postcode"))),
                               ("addr:city", has(t.get("addr:city"))),
                               ("addr:district", has(t.get("addr:district"))),
                               ("building", has(t.get("building"))),
                               ("name", has(t.get("name")))):
                    if val: self.address_cov[f] += 1
                self.dstat[didx]["addresses"] += 1
                self.tstat[tkey]["addresses"] += 1
        self.scan_seconds = round(time.time() - t0, 1)

    def build(self, districts, district_areas_km2, world_tiles, input_info, header_info, elapsed):
        core = sum(v for k, v in self.mask_counts.items() if k & CORE_MASK)
        all_commercial = sum(self.mask_counts.values())
        by_primary = {k: int(self.primary.get(k, 0)) for k in ("food_drink", "shop", "office")}
        # overlap reconciliation
        shop = self.class_members["shop"]; food = self.class_members["food_drink"]; office = self.class_members["office"]
        both_sf = sum(v for k, v in self.mask_counts.items() if (k & SHOP) and (k & FOOD))
        both_so = sum(v for k, v in self.mask_counts.items() if (k & SHOP) and (k & OFFICE))
        both_fo = sum(v for k, v in self.mask_counts.items() if (k & FOOD) and (k & OFFICE))
        all_three = sum(v for k, v in self.mask_counts.items() if (k & (SHOP | FOOD | OFFICE)) == (SHOP | FOOD | OFFICE))
        recon = shop + food + office - both_sf - both_so - both_fo + all_three
        # district rows
        dstat = self.dstat
        rows = []
        for i, d in enumerate(districts):
            c = dstat.get(i, Counter())
            area = district_areas_km2.get(d["name"], 0.0)
            nn = c.get("commercial_core", 0)
            rows.append({
                "name": d["name"], "name_en": d.get("name_en"),
                "area_km2": round(area, 2),
                "shop": c.get("shop", 0), "food_drink": c.get("food_drink", 0),
                "office": c.get("office", 0), "service_amenity": c.get("service_amenity", 0),
                "commercial_core": nn, "commercial_named": c.get("commercial_named", 0),
                "commercial_level": c.get("commercial_level", 0),
                "entrances": c.get("entrances", 0), "addresses": c.get("addresses", 0),
                "commercial_per_km2": round(nn / area, 1) if area else None,
                "name_share_pct": round(100.0 * c.get("commercial_named", 0) / nn, 1) if nn else None,
                "level_share_pct": round(100.0 * c.get("commercial_level", 0) / nn, 1) if nn else None,
            })
        rows.sort(key=lambda r: (-r["commercial_core"], r["name"]))
        unassigned = dict(dstat.get(-1, {}))
        # tile rows
        tile_rows = []
        for (tx, tz), c in sorted(self.tstat.items()):
            vals = [c.get(k, 0) for k in ("shop", "food_drink", "office", "service_amenity",
                                          "commercial_core", "commercial_named", "commercial_level",
                                          "entrances", "addresses")]
            if sum(vals) > 0:
                tile_rows.append([tx, tz] + vals)
        total_tile_core = sum(r[6] for r in tile_rows)
        total_tile_ent = sum(r[9] for r in tile_rows)
        total_tile_addr = sum(r[10] for r in tile_rows)
        out_of_world = sum(1 for (tx, tz) in self.tstat if (tx, tz) not in world_tiles)
        top_tiles = sorted(([r[0], r[1], r[6]] for r in tile_rows), key=lambda r: (-r[2], r[0], r[1]))[:20]
        out_of_world_rows = [
            {"tx": tx, "tz": tz, "commercial_core": c.get("commercial_core", 0),
             "entrances": c.get("entrances", 0), "addresses": c.get("addresses", 0)}
            for (tx, tz), c in sorted(self.tstat.items()) if (tx, tz) not in world_tiles
        ]
        # coverage blocks
        cov = {}
        for cls, n in (("commercial_core", core), ("shop", shop), ("food_drink", food),
                       ("office", office), ("service_amenity", self.class_members["service_amenity"])):
            cov[cls] = coverage_block(self.coverage.get(cls, Counter()), n, POI_FIELDS)
        # checks
        checks = {
            "commercial_core_equals_shop_plus_food_plus_office_minus_overlaps": recon == core,
            "commercial_core_expected": core, "commercial_core_reconciled": recon,
            "tile_sum_commercial_core_equals_total": total_tile_core == core,
            "tile_sum_entrances_equals_total": total_tile_ent == self.entrance_total,
            "tile_sum_addresses_equals_total": total_tile_addr == self.address_total,
            "district_sum_plus_unassigned_equals_core": sum(r["commercial_core"] for r in rows) + unassigned.get("commercial_core", 0) == core,
            "district_sum_plus_unassigned_equals_entrances": sum(r["entrances"] for r in rows) + unassigned.get("entrances", 0) == self.entrance_total,
            "district_sum_plus_unassigned_equals_addresses": sum(r["addresses"] for r in rows) + unassigned.get("addresses", 0) == self.address_total,
        }
        checks["no_tiles_outside_world_tile_universe"] = out_of_world == 0
        # pass = reconciliation checks only; the out-of-universe tile warning is reported separately
        checks["pass"] = all(v is True for k, v in checks.items()
                              if isinstance(v, bool) and k != "no_tiles_outside_world_tile_universe")
        # district coverage
        assigned_core = core - unassigned.get("commercial_core", 0)
        result = {
            "schema": "bike-moscow.osm-commercial.v1", "v": 1,
            "generated_at_utc": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
            "agent": "osm-commercial", "task_id": "task-35", "phase": "0A",
            "scope": "Read-only OSM commercial frontage / entrance / address audit. Counts are tag carriers on nodes and ways; no geometry or game loader output. Graphics frozen (Phase 0A).",
            "input": input_info, "header": header_info,
            "method": {
                "unit": "one unique OSM node or way carrying the relevant tag(s); relations excluded from node/way totals (see relations_excluded)",
                "classify": "shop -> shop; amenity in FOOD_AMENITY -> food_drink; office -> office; amenity in SERVICE_AMENITY -> service_amenity; shop=no / office=no excluded",
                "commercial_core": "unique features with any of shop / food_drink / office",
                "way_location": "unweighted mean of the way node coordinates; node location for nodes",
                "district_assignment": "point-in-polygon against OSM boundary=administrative admin_level=8 polygons; unassigned kept separate",
                "tile_assignment": "tools/geo/crs.py lonlat_to_world + tile_of (1024 m tiles, x east, z south)",
                "read_only": True,
                "scan_seconds": self.scan_seconds, "total_seconds": round(elapsed, 1),
            },
            "food_amenity_values": sorted(FOOD_AMENITY),
            "service_amenity_values": sorted(SERVICE_AMENITY),
            "universe": {
                "key_filtered_objects": dict(self.stream),
                "commercial_core": core, "commercial_any_class": all_commercial,
                "shop": shop, "food_drink": food, "office": office,
                "service_amenity": self.class_members["service_amenity"],
                "all_amenity_tag_features": sum(self.amenity_vals.values()),
                "entrance_features": self.entrance_total,
                "address_housenumber_features": self.address_total,
            },
            "commercial": {
                "by_primary": by_primary,
                "by_class_membership": {k: int(self.class_members[k]) for k in ("shop", "food_drink", "office", "service_amenity")},
                "overlaps": {"shop_and_food": both_sf, "shop_and_office": both_so, "food_and_office": both_fo, "all_three": all_three},
                "reconciliation": {"shop_plus_food_plus_office_minus_overlaps": recon, "commercial_core": core},
                "excluded": dict(self.excluded),
                "relations_excluded": dict(self.relations),
                "shop_values": top_values(self.shop_vals),
                "food_drink_values": top_values(self.food_vals),
                "office_values": top_values(self.office_vals),
                "service_amenity_values": top_values(self.service_vals),
                "all_amenity_values": top_values(self.amenity_vals, 25),
                "level_values_on_commercial": top_values(self.level_vals, 20),
                "building_levels_values_on_commercial_buildings": top_values(self.building_levels_vals, 20),
                "commercial_building_features": {"with_building_tag": self.core_building, "with_building_and_levels": self.core_building_levels},
                "samples": {f"{k[0]}:{k[1]}": v for k, v in self.samples.items()},
            },
            "tag_availability": {
                "commercial_core": cov["commercial_core"],
                "shop": cov["shop"], "food_drink": cov["food_drink"], "office": cov["office"],
                "service_amenity": cov["service_amenity"],
                "note": "tag present and non-empty on the same feature; absence is not evidence of absence in reality",
            },
            "entrances": {
                "total": self.entrance_total,
                "by_osm_type": dict(self.entrance_osm),
                "entrance_tag_features": self.entrance_via_tag,
                "building_entrance_legacy_features": self.entrance_legacy,
                "both_tags": self.entrance_both,
                "values": top_values(self.entrance_vals, 30),
                "tag_availability": coverage_block(self.entrance_cov, self.entrance_total, ENTRANCE_FIELDS),
                "note": "entrance=* on nodes/ways + building=entrance; no host-building or facade link; entrance=staircase is usually a staircase section, not a door",
            },
            "addresses": {
                "total": self.address_total,
                "by_osm_type": dict(self.address_osm),
                "on_building_tagged_features": self.address_building,
                "also_commercial_core": self.address_commercial,
                "tag_availability": coverage_block(self.address_cov, self.address_total, ADDRESS_FIELDS),
                "top_streets": [{"value": k, "count": v} for k, v in self.address_streets.most_common(20)],
                "distinct_street_strings": len(self.address_streets),
                "note": "addr:housenumber carriers on nodes/ways, raw (no normalization); not the Moscow address registry",
            },
            "spatial": {
                "crs": "tools/geo/crs.py: x east m, z south m, tile 1024 m; origin lat0=55.7558 lon0=37.6173",
                "districts": {
                    "source": "OSM boundary=administrative admin_level=8 areas assembled with osmium area handler from the same PBF",
                    "district_polygons": len(districts),
                    "admin_level_8_relations_seen": int(self.district_meta.get("admin8_relations", 0)),
                    "admin_level_8_relations_without_area": self.district_meta.get("admin8_missing_names", []),
                    "district_areas_km2_sum": round(sum(district_areas_km2.values()), 1),
                    "assigned_commercial_core": assigned_core,
                    "unassigned_commercial_core": unassigned.get("commercial_core", 0),
                    "district_coverage_pct": round(100.0 * assigned_core / core, 2) if core else None,
                    "multi_match_points": self.locator.multi,
                    "rows": rows,
                    "unassigned": {k: int(v) for k, v in unassigned.items()},
                },
                "tiles": {
                    "world_tiles": len(world_tiles),
                    "tiles_with_features": len(tile_rows),
                    "tiles_with_commercial_core": sum(1 for r in tile_rows if r[6] > 0),
                    "tiles_outside_world_tile_universe": out_of_world_rows,
                    "columns": TILE_COLUMNS,
                    "rows": tile_rows,
                    "top_by_commercial_core": [{"tx": t[0], "tz": t[1], "commercial_core": t[2]} for t in top_tiles],
                },
            },
            "checks": checks,
            "caveats": [
                "Counts are OSM tag carriers, not a business census; completeness and currency vary by district and by tag.",
                "Ways are located by the unweighted mean of their node coordinates; district/tile assignment uses that point only (no polygon clipping).",
                "Relations carrying commercial/entrance/address tags are counted in relations_excluded and excluded from node/way totals.",
                "District polygons are the admin_level=8 boundaries assembled by osmium area handler; missing/overlapping polygons leave features unassigned. admin_level=5 okrug polygons were not used.",
                "Entrances have no link to a host building; entrance=staircase is a staircase section and not necessarily a front door.",
                "level on a POI and building:levels on a commercial building feature are different tags; absence is unknown, not ground floor.",
                "Address points are raw addr:housenumber carriers with no normalization and no join to the Moscow address registry.",
                "The extract is the BBBike Moscow city extract (bbox 37.322..37.881 E, 55.566..55.916 N; OSM timestamp 2026-12-19); outside that bbox is not covered.",
                f"{len(out_of_world_rows)} tile(s) with feature data fall outside the 1404-tile world universe (see spatial.tiles.tiles_outside_world_tile_universe); they are outside the quantised world extent.",
            ],
            "reproduce": {
                "command": ".venv/bin/python tools/geo/enrich/audit_commercial.py --pbf data/raw/Moscow.osm.pbf --out data/enrichment/osm_commercial.json",
            },
        }
        return result, core, assigned_core, unassigned


def main():
    ap = argparse.ArgumentParser(description="OSM commercial frontage / entrance / address audit")
    ap.add_argument("--pbf", default=str(DEFAULT_PBF))
    ap.add_argument("--out", default=str(DEFAULT_OUT))
    ap.add_argument("--manifest", default=str(DEFAULT_MANIFEST))
    args = ap.parse_args()
    t0 = time.time()
    pbf = Path(args.pbf).resolve()
    out = Path(args.out).resolve()
    if not pbf.exists():
        sys.exit(f"PBF not found: {pbf}")
    print("[1/3] hashing input + collecting admin_level=8 district polygons ...", flush=True)
    # header metadata
    header_info = {}
    try:
        rd = osmium.io.Reader(str(pbf))
        hdr = rd.header()
        box = hdr.box()
        header_info = {
            "osm_timestamp": str(hdr.get("osmosis_replication_timestamp") or hdr.get("timestamp") or ""),
            "generator": str(hdr.get("generator") or ""),
            "bbox": [round(box.bottom_left.lon, 4), round(box.bottom_left.lat, 4),
                     round(box.top_right.lon, 4), round(box.top_right.lat, 4)],
        }
    except Exception as exc:
        header_info = {"error": repr(exc)}
    input_info = {
        "path": "data/raw/Moscow.osm.pbf",
        "bytes": pbf.stat().st_size,
        "sha256": sha256_file(pbf),
        "source": "BBBike Moscow city extract",
        "source_url": "https://download.bbbike.org/osm/bbbike/Moscow/",
        "license": "ODbL 1.0 - (c) OpenStreetMap contributors",
        "copyright_url": "https://www.openstreetmap.org/copyright",
    }
    dc = DistrictCollector()
    dc.apply_file(str(pbf), locations=True)
    districts = []
    district_areas_km2 = {}
    for name in sorted(dc.parts):
        geom = unary_union(dc.parts[name])
        districts.append({"name": name, "name_en": dc.attrs[name]["name_en"], "geom": geom})
        district_areas_km2[name] = geom_area_km2(geom)
    print(f"      districts={len(districts)} areas_seen={dc.areas_seen} empty={dc.skipped_empty}", flush=True)
    locator = DistrictLocator(districts)
    world_tiles = set()
    try:
        man = json.loads(Path(args.manifest).read_text())
        world_tiles = {(t["tx"], t["tz"]) for t in man.get("tiles", [])}
    except Exception as exc:
        print(f"      manifest tile list unavailable ({exc}); world tile check skipped", flush=True)
    print("[2/3] scanning key-filtered nodes/ways/relations ...", flush=True)
    audit = CommercialAudit(pbf, locator, len(districts))
    audit.district_meta = {
        "admin8_relations": len(dc.admin8_rel_names),
        "admin8_missing_names": sorted(dc.admin8_rel_names - set(dc.parts)),
    }
    audit.run()
    print(f"      scan done in {audit.scan_seconds}s; stream={dict(audit.stream)}", flush=True)
    print("[3/3] building result ...", flush=True)
    result, core, assigned_core, unassigned = audit.build(
        districts, district_areas_km2, world_tiles, input_info, header_info, time.time() - t0)
    payload = json.dumps(result, ensure_ascii=False, indent=1) + "\n"
    payload_bytes = payload.encode("utf-8")
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_bytes(payload_bytes)
    digest = hashlib.sha256(payload_bytes).hexdigest()
    print(f"wrote {out} ({len(payload_bytes)} bytes, sha256={digest[:16]}...) in {time.time() - t0:.1f}s", flush=True)
    print("SUMMARY", json.dumps({
        "commercial_core": core, "shop": result["universe"]["shop"], "food_drink": result["universe"]["food_drink"],
        "office": result["universe"]["office"], "service_amenity": result["universe"]["service_amenity"],
        "entrances": result["entrances"]["total"], "addresses": result["addresses"]["total"],
        "districts": len(districts), "district_coverage_pct": result["spatial"]["districts"]["district_coverage_pct"],
        "tiles_with_features": result["spatial"]["tiles"]["tiles_with_features"],
        "checks_pass": result["checks"]["pass"],
    }, ensure_ascii=False), flush=True)


if __name__ == "__main__":
    main()
