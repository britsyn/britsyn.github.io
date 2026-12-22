#!/usr/bin/env python3
"""Derive a real MKAD boundary polygon from the local OSM extract and audit tile coverage.

Data provenance: OpenStreetMap relation 2094222 "Московская кольцевая автомобильная
дорога" (route=road, 629 member ways, distance tag 108.9 km, wikidata Q925808), read from
the checked-in BBBike Moscow extract data/raw/Moscow.osm.pbf. ODbL-1.0.

The 629 carriageway ways are noded and polygonized. polygonize() returns two faces:
  * the interior face bounded by the inner carriageway edge (the conservative "within MKAD")
  * the annular corridor between the inner and outer carriageway edges
Their union is the outer-envelope polygon (boundary at the outer carriageway edge).

Outputs (assigned files only):
  data/enrichment/mkad_boundary.geojson
  data/enrichment/mkad_coverage.json

Run:  .venv/bin/python tools/geo/enrich/mkad_boundary.py
"""
from __future__ import annotations

import argparse
import datetime as dt
import hashlib
import json
import math
import sys
import warnings
from pathlib import Path

warnings.filterwarnings("ignore", category=DeprecationWarning)

import osmium
import numpy as np
from shapely.geometry import LineString, Polygon, box, mapping
from shapely.geometry.polygon import orient
from shapely.ops import polygonize, transform, unary_union
from shapely.validation import explain_validity

ROOT = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(ROOT / "tools" / "geo"))
from crs import TILE_SIZE, lonlat_to_world, world_to_lonlat  # noqa: E402

RELATION_ID = 2094222
SIMPLIFY_M = 5.0
MIN_AREA_M2 = 1.0  # intersection smaller than 1 m2 is treated as boundary noise
PBF_REL = "data/raw/Moscow.osm.pbf"
MANIFEST_REL = "public/world/manifest.json"
GEOJSON_REL = "data/enrichment/mkad_boundary.geojson"
COVERAGE_REL = "data/enrichment/mkad_coverage.json"


def sha256_file(path: Path) -> str:
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for chunk in iter(lambda: f.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


def to_world(geom):
    return transform(lambda xs, ys, zs=None: lonlat_to_world(xs, ys), geom)


def to_lonlat(geom):
    def f(xs, ys, zs=None):
        lat, lon = world_to_lonlat(xs, ys)
        return lon, lat
    return transform(f, geom)


def extract_relation_ways(pbf: Path):
    """Pass 1: relation members. Pass 2: their way geometry with node locations."""
    class RelHandler(osmium.SimpleHandler):
        wids = None
        tags = None
        def relation(self, r):
            if r.id == RELATION_ID:
                self.wids = [m.ref for m in r.members if m.type == "w"]
                self.tags = {t.k: t.v for t in r.tags}

    rh = RelHandler()
    rh.apply_file(str(pbf))
    if not rh.wids:
        raise SystemExit(f"relation {RELATION_ID} not found in {pbf}")
    wanted = set(rh.wids)
    ways = {}

    class WayHandler(osmium.SimpleHandler):
        def way(self, w):
            if w.id in wanted:
                ways[w.id] = [[n.location.lon, n.location.lat] for n in w.nodes]

    WayHandler().apply_file(str(pbf), locations=True)
    missing = sorted(wanted - set(ways))
    if missing:
        raise SystemExit(f"missing member ways: {missing[:10]} ({len(missing)})")
    return rh.wids, rh.tags, ways


def validate_polygon(p: Polygon):
    ring = p.exterior
    coords = list(ring.coords)
    return {
        "valid_shapely": bool(p.is_valid),
        "validity_reason": explain_validity(p),
        "exterior_ring_simple": bool(ring.is_simple),
        "ring_closed": bool(coords[0] == coords[-1]),
        "interior_rings": len(p.interiors),
        "vertex_count": len(coords) - 1,
        "orientation": "CCW" if ring.is_ccw else "CW",
        "self_intersections": 0 if ring.is_simple else "present",
    }


def round_geom(p: Polygon, nd: int = 7) -> Polygon:
    return transform(lambda xs, ys, zs=None: (np.round(xs, nd), np.round(ys, nd)), p)


def lonlat_bounds(p: Polygon):
    minx, miny, maxx, maxy = p.bounds
    return {"minLon": round(minx, 6), "minLat": round(miny, 6), "maxLon": round(maxx, 6), "maxLat": round(maxy, 6)}


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--root", default=str(ROOT))
    args = ap.parse_args(argv)
    root = Path(args.root).resolve()
    pbf = root / PBF_REL
    manifest_path = root / MANIFEST_REL
    out_geojson = root / GEOJSON_REL
    out_coverage = root / COVERAGE_REL

    generated = dt.datetime.now(dt.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
    wids, rel_tags, ways = extract_relation_ways(pbf)
    print(f"relation {RELATION_ID}: {len(wids)} member ways, {sum(len(v) for v in ways.values())} nodes", flush=True)

    lines = [LineString(coords) for coords in ways.values()]
    noded = unary_union(lines)
    faces_w = sorted((to_world(f) for f in polygonize(noded)), key=lambda g: g.area, reverse=True)
    if len(faces_w) < 1:
        raise SystemExit("polygonize produced no faces")
    interior = faces_w[0]
    outer = unary_union(faces_w)
    if outer.geom_type != "Polygon":
        raise SystemExit(f"outer envelope is {outer.geom_type}, expected Polygon")
    corridor_area = outer.area - interior.area

    simple = interior.simplify(SIMPLIFY_M, preserve_topology=True)
    simple_outer = outer.simplify(SIMPLIFY_M, preserve_topology=True)
    if not simple.is_valid or not simple_outer.is_valid:
        raise SystemExit("simplified polygon invalid")
    simple_ll = round_geom(orient(to_lonlat(simple), sign=1.0))
    outer_ll = round_geom(orient(to_lonlat(simple_outer), sign=1.0))

    # ---- geometry validation on the delivered (WGS84, rounded) polygon ----
    val = validate_polygon(simple_ll)
    val_outer = validate_polygon(outer_ll)
    val["simplify_tolerance_m"] = SIMPLIFY_M
    val["simplify_area_delta_km2"] = round(abs(simple.area - interior.area) / 1e6, 4)
    val["simplify_symmetric_diff_km2"] = round(simple.symmetric_difference(interior).area / 1e6, 4)
    val["simplify_symmetric_diff_pct"] = round(100 * simple.symmetric_difference(interior).area / interior.area, 4)
    val["hausdorff_m"] = round(simple.hausdorff_distance(interior), 2)
    if not (val["valid_shapely"] and val["exterior_ring_simple"] and val["ring_closed"] and val["orientation"] == "CCW"):
        raise SystemExit(f"delivered polygon failed validation: {val}")

    # ---- landmark / sanity checks in world metres ----
    from shapely.geometry import Point
    samples = {
        "kremlin": (37.6175, 55.7520),
        "msu": (37.5306, 55.7026),
        "vdnkh": (37.6325, 55.8264),
        "zelenograd_outside": (37.2, 56.0),
        "south_of_mkad_outside": (37.6, 55.56),
        "north_of_mkad_outside": (37.6, 55.92),
    }
    sample_checks = {}
    for name, (lon, lat) in samples.items():
        x, z = lonlat_to_world(lon, lat)
        sample_checks[name] = bool(simple.contains(Point(float(x), float(z))))
    if not (sample_checks["kremlin"] and sample_checks["msu"] and sample_checks["vdnkh"]):
        raise SystemExit(f"inside landmark check failed: {sample_checks}")
    if any(sample_checks[k] for k in ("zelenograd_outside", "south_of_mkad_outside", "north_of_mkad_outside")):
        raise SystemExit(f"outside check failed: {sample_checks}")

    # ---- coverage against current manifest tile extent ----
    manifest = json.loads(manifest_path.read_text())
    ex = manifest["extent"]
    extent = box(ex["minX"], ex["minZ"], ex["maxX"], ex["maxZ"])
    tiles = manifest["tiles"]
    tile_boxes = {
        (t["tx"], t["tz"]): box(t["tx"] * TILE_SIZE, t["tz"] * TILE_SIZE, (t["tx"] + 1) * TILE_SIZE, (t["tz"] + 1) * TILE_SIZE)
        for t in tiles
    }
    tile_union = unary_union(list(tile_boxes.values()))
    expected_cells = {(tx, tz) for tx in range(manifest["tileRange"]["minTx"], manifest["tileRange"]["maxTx"] + 1) for tz in range(manifest["tileRange"]["minTz"], manifest["tileRange"]["maxTz"] + 1)}
    missing_tiles = sorted(expected_cells - set(tile_boxes))

    covered = simple.intersection(tile_union)
    uncovered = simple.difference(tile_union)
    uncovered_components = []
    if not uncovered.is_empty:
        geoms = getattr(uncovered, "geoms", [uncovered])
        for g in geoms:
            if g.area >= MIN_AREA_M2:
                uncovered_components.append({
                    "area_km2": round(g.area / 1e6, 4),
                    "bbox_world": [round(v, 1) for v in g.bounds],
                    "geometry_wgs84": mapping(to_lonlat(g)),
                })

    tile_class = {"fully_inside": [], "partial": [], "outside": [], "intersecting": []}
    for t in tiles:
        tb = tile_boxes[(t["tx"], t["tz"])]
        a = tb.intersection(simple).area
        frac = a / tb.area
        key = (t["tx"], t["tz"])
        if a <= MIN_AREA_M2:
            tile_class["outside"].append(key)
        elif frac >= 0.999:
            tile_class["fully_inside"].append(key)
            tile_class["intersecting"].append(key)
        else:
            tile_class["partial"].append({"tx": t["tx"], "tz": t["tz"], "inside_km2": round(a / 1e6, 3), "inside_fraction": round(frac, 4)})
            tile_class["intersecting"].append(key)
    inter_keys = set(tile_class["intersecting"])
    zero_building = [t for t in tiles if (t["tx"], t["tz"]) in inter_keys and t.get("buildings", 0) == 0]
    zero_road = [t for t in tiles if (t["tx"], t["tz"]) in inter_keys and t.get("roads", 0) == 0]
    zero_feature = [t for t in tiles if (t["tx"], t["tz"]) in inter_keys and all(t.get(k, 0) == 0 for k in ("buildings", "roads", "water", "green", "trees"))]
    zero_bldg_area = sum(tile_boxes[(t["tx"], t["tz"])].intersection(simple).area for t in zero_building)

    b = simple.bounds
    margins = {
        "north_m": round(b[1] - ex["minZ"], 1),
        "south_m": round(ex["maxZ"] - b[3], 1),
        "west_m": round(b[0] - ex["minX"], 1),
        "east_m": round(ex["maxX"] - b[2], 1),
    }

    mkad_area = simple.area
    extent_area = extent.area
    covered_area = covered.area
    uncovered_area = uncovered.area if not uncovered.is_empty else 0.0
    inside_extent = simple.intersection(extent).area
    outside_extent = simple.difference(extent).area
    extent_inside = simple.intersection(extent).area
    extent_outside = extent.difference(simple).area

    coverage = {
        "schema": "mkad-coverage/1",
        "generated": generated,
        "task": "mkad-boundary — actual MKAD boundary + tile-extent coverage audit (Phase 0A)",
        "boundary_source": {
            "dataset": "OpenStreetMap — relation 2094222 «Московская кольцевая автомобильная дорога» (route=road)",
            "url": "https://www.openstreetmap.org/relation/2094222",
            "relation_tags": {k: rel_tags[k] for k in ("name", "short_name", "route", "type", "distance", "start_date", "wikidata", "wikipedia") if k in rel_tags},
            "licence": "ODbL-1.0 (© OpenStreetMap contributors)",
            "extract": PBF_REL,
            "extract_sha256": sha256_file(pbf),
            "member_ways": len(wids),
            "member_way_nodes": sum(len(v) for v in ways.values()),
            "method": "polygonize(unary_union(member carriageway LineStrings)); interior face = inner carriageway edge; outer envelope = union of interior face + annular corridor face",
            "definition": "primary polygon = interior face inside the inner edge of the MKAD carriageways (conservative region within MKAD); outer envelope = boundary at the outer carriageway edge",
        },
        "boundary": {
            "primary_feature_id": "mkad-interior",
            "envelope_feature_id": "mkad-outer-envelope",
            "area_km2": round(mkad_area / 1e6, 3),
            "area_km2_unsimplified": round(interior.area / 1e6, 3),
            "outer_envelope_area_km2": round(outer.area / 1e6, 3),
            "carriageway_corridor_area_km2": round(corridor_area / 1e6, 3),
            "perimeter_km": round(simple.length / 1000, 2),
            "perimeter_km_unsimplified": round(interior.length / 1000, 2),
            "bbox_wgs84": lonlat_bounds(simple_ll),
            "bbox_world_m": [round(v, 1) for v in b],
            "simplification": {"tolerance_m": SIMPLIFY_M, "vertex_count": val["vertex_count"], "area_delta_km2": val["simplify_area_delta_km2"], "symmetric_diff_km2": val["simplify_symmetric_diff_km2"], "symmetric_diff_pct": val["simplify_symmetric_diff_pct"], "hausdorff_m": val["hausdorff_m"]},
            "validation": val,
            "validation_outer_envelope": val_outer,
            "sample_point_checks": sample_checks,
            "relation_distance_tag_km": float(rel_tags.get("distance", "nan")),
            "note": "OSM relation 102269 (Москва administrative boundary) includes New Moscow and Zelenograd and is NOT an MKAD polygon; not used.",
        },
        "tile_extent": {
            "source": MANIFEST_REL,
            "manifest_sha256": sha256_file(manifest_path),
            "manifest_generated": manifest.get("generated"),
            "bounds_world_m": {"minX": ex["minX"], "minZ": ex["minZ"], "maxX": ex["maxX"], "maxZ": ex["maxZ"]},
            "tile_range": manifest["tileRange"],
            "tile_size_m": TILE_SIZE,
            "tiles_expected": len(expected_cells),
            "tiles_present": len(tiles),
            "missing_tiles": [list(t) for t in missing_tiles],
            "area_km2": round(extent_area / 1e6, 2),
            "tile_union_equals_bbox_rect": bool(abs(tile_union.area - extent_area) < 1.0),
        },
        "coverage": {
            "mkad_area_km2": round(mkad_area / 1e6, 3),
            "covered_by_tiles_area_km2": round(covered_area / 1e6, 3),
            "uncovered_area_km2": round(uncovered_area / 1e6, 4),
            "covered_pct_of_mkad": round(100 * covered_area / mkad_area, 3),
            "uncovered_pct_of_mkad": round(100 * uncovered_area / mkad_area, 3),
            "mkad_area_inside_extent_km2": round(inside_extent / 1e6, 3),
            "mkad_area_outside_extent_km2": round(outside_extent / 1e6, 4),
            "extent_area_inside_mkad_km2": round(extent_inside / 1e6, 2),
            "extent_area_outside_mkad_km2": round(extent_outside / 1e6, 2),
            "extent_pct_inside_mkad": round(100 * extent_inside / extent_area, 2),
            "extent_pct_outside_mkad": round(100 * extent_outside / extent_area, 2),
            "mkad_bounds_margin_to_extent_m": margins,
            "tiles_fully_inside": len(tile_class["fully_inside"]),
            "tiles_partial": len(tile_class["partial"]),
            "tiles_outside": len(tile_class["outside"]),
            "tiles_intersecting": len(tile_class["intersecting"]),
            "uncovered_interior": uncovered_components,
            "uncovered_interior_note": "empty list = every point of the MKAD interior polygon lies inside the existing tile extent",
            "partial_tiles": tile_class["partial"],
            "content_gaps": {
                "note": "diagnostic only: tiles intersecting the MKAD interior whose manifest feature counts are zero; they are geometrically covered but carry no building data (expected in parks/forests/water)",
                "tiles_intersecting_with_zero_buildings": [{"tx": t["tx"], "tz": t["tz"], "roads": t["roads"], "water": t["water"], "green": t["green"], "trees": t["trees"]} for t in zero_building],
                "tiles_intersecting_with_zero_buildings_count": len(zero_building),
                "tiles_intersecting_with_zero_buildings_area_km2": round(zero_bldg_area / 1e6, 2),
                "tiles_intersecting_with_zero_buildings_pct_of_mkad": round(100 * zero_bldg_area / mkad_area, 2),
                "tiles_intersecting_with_zero_roads": [{"tx": t["tx"], "tz": t["tz"], "buildings": t["buildings"]} for t in zero_road],
                "tiles_intersecting_with_zero_features": [{"tx": t["tx"], "tz": t["tz"]} for t in zero_feature],
            },
        },
        "verdict": {
            "tile_extent_covers_mkad_interior": bool(uncovered_area < MIN_AREA_M2),
            "uncovered_interior_found": bool(len(uncovered_components) > 0),
            "all_expected_tiles_present": bool(len(missing_tiles) == 0),
        },
    }

    def feature(fid, role, poly_ll, poly_w, definition, props):
        return {
            "type": "Feature",
            "id": fid,
            "properties": {
                "id": fid, "role": role, "definition": definition,
                "area_km2": round(poly_w.area / 1e6, 3),
                "perimeter_km": round(poly_w.length / 1000, 2),
                "source_relation": RELATION_ID,
                "source": "OpenStreetMap contributors, ODbL-1.0",
                **props,
            },
            "geometry": mapping(poly_ll),
        }

    fc = {
        "type": "FeatureCollection",
        "name": "mkad_boundary",
        "description": "MKAD (Moscow Ring Road) boundary derived from OSM relation 2094222 — interior face (primary) and outer envelope. ODbL-1.0, © OpenStreetMap contributors.",
        "generated": generated,
        "source": {"relation": RELATION_ID, "url": "https://www.openstreetmap.org/relation/2094222", "licence": "ODbL-1.0", "extract": PBF_REL, "extract_sha256": sha256_file(pbf)},
        "crs": {"type": "name", "properties": {"name": "urn:ogc:def:crs:OGC:1.3:CRS84"}},
        "features": [
            feature("mkad-interior", "primary", simple_ll, simple, "Interior face bounded by the inner carriageway edge of the MKAD ring; the conservative region used for the coverage audit.", {"used_for_coverage_audit": True}),
            feature("mkad-outer-envelope", "envelope", outer_ll, simple_outer, "Outer envelope = interior face plus the carriageway corridor, boundary at the outer carriageway edge.", {"used_for_coverage_audit": False}),
        ],
    }

    out_geojson.parent.mkdir(parents=True, exist_ok=True)
    out_geojson.write_text(json.dumps(fc, ensure_ascii=False, separators=(",", ":")) + "\n")
    coverage["outputs"] = {
        "geojson": GEOJSON_REL,
        "geojson_sha256": sha256_file(out_geojson),
        "geojson_bytes": out_geojson.stat().st_size,
    }
    out_coverage.write_text(json.dumps(coverage, ensure_ascii=False, indent=2) + "\n")
    print(json.dumps({"mkad_area_km2": coverage["boundary"]["area_km2"], "covered_pct": coverage["coverage"]["covered_pct_of_mkad"], "uncovered_interior": len(uncovered_components), "tiles_intersecting": len(tile_class["intersecting"])}, ensure_ascii=False), flush=True)
    print(f"wrote {GEOJSON_REL} ({out_geojson.stat().st_size} bytes) and {COVERAGE_REL}", flush=True)


if __name__ == "__main__":
    main()
