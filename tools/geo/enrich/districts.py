#!/usr/bin/env python3
"""BIKE MOSCOW 2.0 - administrative district (admin_level=8) boundary layer.

Extracts Moscow administrative-okrug (admin_level=5) and district (admin_level=8)
boundaries from the current BBBike/OSM PBF, projects them into the game world
coordinate system (local tangent plane metres, x east, z south), and writes a
self-contained lookup layer:

    data/enrichment/districts.json

The PBF extract clips the city boundary, so several outer district relations
have open rings (missing way members).  We do NOT invent the missing arcs:
  - complete relations -> exact stitched multipolygons;
  - clipped relations whose in-extent patch is bounded almost entirely by one
    district boundary (>= 50%% of patch perimeter) -> provisional "fragment";
  - remaining clipped districts -> geometry null, candidate list recorded;
  - every residual face of the planar partition is reported in
    coverage.unresolved_faces.

No renderer, tile or other source file is touched.  Rebuild:

    .venv/bin/python tools/geo/enrich/districts.py

Lookup helpers:

    .venv/bin/python tools/geo/enrich/districts.py --lookup 0 0
    .venv/bin/python tools/geo/enrich/districts.py --lookup-tile -1 -1
"""
from __future__ import annotations

import argparse
import collections
import datetime as _dt
import hashlib
import json
import math
import re
import sys
import time
from pathlib import Path

import osmium
import shapely
from shapely.geometry import LineString, Point, Polygon, box, shape
from shapely.ops import polygonize, unary_union
from shapely.strtree import STRtree

ROOT = Path(__file__).resolve().parents[3]
PBF = ROOT / "data" / "raw" / "Moscow.osm.pbf"
MANIFEST = ROOT / "public" / "world" / "manifest.json"
OUT = ROOT / "data" / "enrichment" / "districts.json"
LANDMARKS = ROOT / "src" / "data" / "landmarks.ts"

# Same constants as tools/geo/crs.py and src/geo/coords.ts.
R = 6371008.8
LAT0 = 55.7558
LON0 = 37.6173
TILE_SIZE = 1024
M_LAT = R * math.pi / 180.0
M_LON = M_LAT * math.cos(math.radians(LAT0))

ADMIN_LEVELS = ("4", "5", "8")
# admin_level=8 districts without name:en in the PBF (checked 2026-12-22).
EN_FALLBACK = {380704: "Kommunarka", 380705: "Filimonkovsky", 380708: "Vnukovo"}
CYR_REF = {"ЦАО": "cao", "САО": "sao", "СВАО": "svao", "ВАО": "vao",
           "ЮВАО": "yuvao", "ЮАО": "yuao", "ЮЗАО": "yuzao", "ЗАО": "zao",
           "СЗАО": "szao", "НАО": "nao", "ЗелАО": "zelaо", "ТАО": "tao"}

# Fragment confidence rule (documented in docs/data/DISTRICT_BOUNDARIES.md):
# a residual face is accepted as a clipped district fragment only when its
# boundary overlaps exactly one clipped relation's linework for >=50% of the
# face perimeter (2 m buffer), and no other clipped relation overlaps >=100 m.
FRAGMENT_RATIO = 0.50
CANDIDATE_MIN_OVERLAP_M = 100.0
BOUNDARY_BUFFER_M = 2.0


def w(lon, lat):
    return ((lon - LON0) * M_LON, -(lat - LAT0) * M_LAT)


def world_to_lonlat(x, z):
    return (LAT0 - z / M_LAT, LON0 + x / M_LON)


def sha256_file(path: Path) -> str:
    h = hashlib.sha256()
    with open(path, "rb") as fh:
        for chunk in iter(lambda: fh.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


def slugify(name: str) -> str:
    s = name.lower()
    s = re.sub(r"\bdistrict\b", "", s)
    s = re.sub(r"[^a-z0-9]+", "-", s).strip("-")
    return s or "district"


# ---------------------------------------------------------------------------
# PBF read
# ---------------------------------------------------------------------------
def load_boundary_graph(pbf: Path):
    """Read admin boundary relations and the ways/nodes they reference."""
    rels = {}
    for o in osmium.FileProcessor(str(pbf)).with_filter(
            osmium.filter.EntityFilter(osmium.osm.RELATION)):
        t = dict(o.tags)
        if t.get("boundary") == "administrative" and t.get("admin_level") in ADMIN_LEVELS:
            rels[o.id] = {
                "id": o.id,
                "level": int(t["admin_level"]),
                "tags": t,
                "wmembers": [(m.ref, m.role) for m in o.members if m.type == "w"],
                "nmembers": [(m.ref, m.role) for m in o.members if m.type == "n"],
                "rmembers": [(m.ref, m.role) for m in o.members if m.type == "r"],
            }
    wids = {ref for r in rels.values() for ref, _ in r["wmembers"]}
    nids = {ref for r in rels.values() for ref, _ in r["nmembers"]}
    ways = {}
    nodes = {}
    for o in osmium.FileProcessor(str(pbf)).with_locations().with_filter(
            osmium.filter.IdFilter(wids | nids)):
        if o.is_way():
            ways[o.id] = [(n.ref, n.location.lon, n.location.lat) for n in o.nodes]
        elif o.is_node():
            nodes[o.id] = (o.location.lon, o.location.lat)
    return rels, ways, nodes


def stitch_rings(node_seqs):
    """Join oriented way node-sequences by endpoint node id.

    Returns (closed_rings, open_chains), both lists of node-id lists.
    """
    unused = set(range(len(node_seqs)))
    adj = collections.defaultdict(list)
    for i, s in enumerate(node_seqs):
        if s:
            adj[s[0]].append(i)
            adj[s[-1]].append(i)
    rings, opens = [], []
    while unused:
        i = min(unused)
        unused.remove(i)
        chain = list(node_seqs[i])
        while True:
            if chain and chain[0] == chain[-1]:
                break
            extended = False
            for j in sorted(adj.get(chain[-1], [])):
                if j in unused:
                    unused.remove(j)
                    s = node_seqs[j]
                    if s[0] == chain[-1]:
                        chain.extend(s[1:])
                    else:
                        chain.extend(list(reversed(s))[1:])
                    extended = True
                    break
            if extended:
                continue
            for j in sorted(adj.get(chain[0], [])):
                if j in unused:
                    unused.remove(j)
                    s = node_seqs[j]
                    if s[-1] == chain[0]:
                        chain = s[:-1] + chain
                    else:
                        chain = list(reversed(s[:-1])) + chain
                    extended = True
                    break
            if not extended:
                break
        (rings if chain and chain[0] == chain[-1] else opens).append(chain)
    return rings, opens


def node_ring_to_world(ring, node_xy):
    pts = [node_xy[n] for n in ring]
    return [(round(x, 1), round(z, 1)) for x, z in pts]


def build_relation_geometry(rel, ways, node_xy):
    """Return dict: rings/open chains and, if closed, a shapely polygon."""
    outer_seqs = [[n for n, _, _ in ways[w]] for w, role in rel["wmembers"]
                  if w in ways and role != "inner"]
    inner_seqs = [[n for n, _, _ in ways[w]] for w, role in rel["wmembers"]
                  if w in ways and role == "inner"]
    orings, oopens = stitch_rings(outer_seqs)
    irings, iopens = stitch_rings(inner_seqs)
    info = {
        "outer_rings": len(orings), "open_outer_chains": len(oopens),
        "inner_rings": len(irings), "open_inner_chains": len(iopens),
        "missing_way_members": sum(1 for w, _ in rel["wmembers"] if w not in ways),
        "present_way_members": sum(1 for w, _ in rel["wmembers"] if w in ways),
    }
    geom = None
    if not oopens and not iopens and orings:
        outers = [node_ring_to_world(c, node_xy) for c in orings]
        inners = [node_ring_to_world(c, node_xy) for c in irings]
        polys = []
        for o in outers:
            po = Polygon(o)
            if not po.is_valid:
                po = po.buffer(0)
            holes = []
            for h in inners:
                ph = Polygon(h)
                if po.contains(Point(h[0])):
                    holes.append(h)
            p = Polygon(o, holes)
            if not p.is_valid:
                p = p.buffer(0)
            polys.append(p)
        geom = unary_union(polys) if polys else None
        if geom is not None and not geom.is_valid:
            geom = geom.buffer(0)
    info["geometry"] = geom
    info["complete"] = geom is not None
    return info


def geo_json(geom):
    """Shapely Polygon/MultiPolygon -> GeoJSON dict with 0.1 m rounded coords."""
    if geom is None or geom.is_empty:
        return None

    def ring(c):
        return [[round(float(x), 1), round(float(z), 1)] for x, z in c]

    if geom.geom_type == "Polygon":
        return {"type": "Polygon",
                "coordinates": [ring(geom.exterior.coords)] + [ring(i.coords) for i in geom.interiors]}
    if geom.geom_type == "MultiPolygon":
        return {"type": "MultiPolygon",
                "coordinates": [[ring(p.exterior.coords)] + [ring(i.coords) for i in p.interiors]
                                for p in geom.geoms]}
    raise ValueError("unexpected geometry type: " + geom.geom_type)


# ---------------------------------------------------------------------------
# Main build
# ---------------------------------------------------------------------------
def build(pbf: Path = PBF, manifest_path: Path = MANIFEST, out: Path = OUT):
    t0 = time.time()
    manifest = json.loads(manifest_path.read_text())
    ext = manifest["extent"]
    E = box(ext["minX"], ext["minZ"], ext["maxX"], ext["maxZ"])
    tr = manifest["tileRange"]
    all_tiles = [(tx, tz) for tx in range(tr["minTx"], tr["maxTx"] + 1)
                 for tz in range(tr["minTz"], tr["maxTz"] + 1)]
    assert len(all_tiles) == len(manifest["tiles"]), "tile manifest range/count mismatch"

    rels, ways, nodes = load_boundary_graph(pbf)
    node_xy = {}
    for seq in ways.values():
        for nid, lon, lat in seq:
            if nid not in node_xy:
                node_xy[nid] = w(lon, lat)

    rel_geom = {rid: build_relation_geometry(r, ways, node_xy)
                for rid, r in rels.items()}

    # --- district keys -----------------------------------------------------
    districts = [r for r in rels.values() if r["level"] == 8]
    districts.sort(key=lambda r: (r["tags"].get("name:en") or r["tags"].get("name", ""), r["id"]))
    keys = {}
    used = set()
    for r in districts:
        t = r["tags"]
        en = t.get("name:en") or EN_FALLBACK.get(r["id"]) or t.get("name", "")
        base = slugify(en) or ("district-%d" % r["id"])
        if base in used:
            base = "%s-%d" % (base, r["id"])
        used.add(base)
        keys[r["id"]] = base

    # --- okrug keys and district->okrug via subarea members ----------------
    okrugs = sorted([r for r in rels.values() if r["level"] == 5], key=lambda r: r["id"])
    okrug_key = {}
    for r in okrugs:
        t = r["tags"]
        k = CYR_REF.get(t.get("ref", ""))
        if not k:
            k = slugify(t.get("name:en") or t.get("name", ""))
            k = k.replace("-administrative-okrug", "").replace("administrative-okrug", "okrug")
        okrug_key[r["id"]] = k or ("okrug-%d" % r["id"])
    child_okrug = {}
    for r in okrugs:
        for child, role in r["rmembers"]:
            if role == "subarea":
                child_okrug[child] = okrug_key[r["id"]]

    # --- face partition of the world extent from all district linework -----
    seen_ways = set()
    lines = []
    for r in districts:
        for w_id, role in r["wmembers"]:
            if role == "inner" or w_id in seen_ways or w_id not in ways:
                continue
            seen_ways.add(w_id)
            g = LineString([node_xy[n] for n, _, _ in ways[w_id]])
            g = g.intersection(E)
            if g.is_empty:
                continue
            if g.geom_type == "LineString":
                lines.append(g)
            elif g.geom_type == "MultiLineString":
                lines.extend(g.geoms)
            elif g.geom_type == "GeometryCollection":
                lines.extend(x for x in g.geoms if x.geom_type == "LineString")
    extent_ring = LineString(list(E.exterior.coords))
    faces = list(polygonize(unary_union([extent_ring] + lines)))
    faces = [f for f in faces if f.area > 1.0]
    faces_area = sum(f.area for f in faces)
    assert abs(faces_area - E.area) < 1.0, ("face partition does not cover extent", faces_area, E.area)

    complete_rids = {rid for rid in keys if rel_geom[rid]["complete"]}
    # face -> complete district (representative point; overlap must be ~total)
    face_owner = {}
    for i, fg in enumerate(faces):
        p = fg.representative_point()
        hits = [rid for rid in complete_rids if rel_geom[rid]["geometry"].covers(p)]
        if len(hits) > 1:
            hits.sort(key=lambda rid: -rel_geom[rid]["geometry"].intersection(fg).area)
        if hits:
            rid = hits[0]
            overlap = rel_geom[rid]["geometry"].intersection(fg).area / fg.area
            assert overlap > 0.999, ("face/complete polygon mismatch", rid, overlap)
            face_owner[i] = rid

    # --- clipped districts: fragment heuristic -----------------------------
    incomplete = [rid for rid in keys if rid not in complete_rids]
    clipped_lines = {}
    for rid in incomplete:
        ls = []
        for w_id, role in rels[rid]["wmembers"]:
            if role == "inner" or w_id not in ways:
                continue
            g = LineString([node_xy[n] for n, _, _ in ways[w_id]]).intersection(E)
            if g.is_empty:
                continue
            if g.geom_type == "LineString":
                ls.append(g)
            elif g.geom_type == "MultiLineString":
                ls.extend(g.geoms)
        clipped_lines[rid] = unary_union(ls) if ls else LineString()

    unassigned = [i for i in range(len(faces)) if i not in face_owner]
    fragment_faces = {}   # face idx -> rid
    unresolved_faces = []
    for i in unassigned:
        fg = faces[i]
        per = fg.boundary.length
        ov = {}
        for rid in incomplete:
            cl = clipped_lines[rid]
            n = fg.boundary.buffer(BOUNDARY_BUFFER_M).intersection(cl).length
            if n > 0:
                ov[rid] = n
        cand = {rid: n for rid, n in ov.items() if n >= CANDIDATE_MIN_OVERLAP_M}
        cand_sorted = sorted(cand.items(), key=lambda kv: -kv[1])
        ratio = (cand_sorted[0][1] / per) if (cand_sorted and per > 0) else 0.0
        if len(cand) == 1 and ratio >= FRAGMENT_RATIO:
            fragment_faces[i] = cand_sorted[0][0]
        else:
            unresolved_faces.append({
                "face_index": i,
                "area_km2": round(fg.area / 1e6, 3),
                "bbox_world": [round(v, 1) for v in fg.bounds],
                "candidate_districts": [
                    {"key": keys[rid], "osm_relation_id": rid,
                     "name_ru": rels[rid]["tags"].get("name"),
                     "boundary_overlap_m": round(n, 0),
                     "boundary_overlap_ratio": round(n / per, 3)}
                    for rid, n in cand_sorted
                ],
                "label_points_inside": [keys[rid] for rid in keys
                                        if rid in incomplete and rid in nodes
                                        and fg.covers(Point(*w(*nodes[rid])))],
            })

    # --- lookup geometries: union of assigned faces -------------------------
    lookup_geom = collections.defaultdict(list)
    for i, rid in face_owner.items():
        lookup_geom[rid].append(faces[i])
    for i, rid in fragment_faces.items():
        lookup_geom[rid].append(faces[i])
    lookup_geom = {rid: unary_union(v) for rid, v in lookup_geom.items()}
    # all lookup geoms must be disjoint and cover their faces exactly
    total_lookup_area = sum(g.area for g in lookup_geom.values())
    assert abs(total_lookup_area - sum(faces[i].area for i in list(face_owner) + list(fragment_faces))) < 1.0
    overlap_area = 0.0
    lk_keys = list(lookup_geom)
    lk_tree = STRtree([lookup_geom[k] for k in lk_keys])
    for a, k in enumerate(lk_keys):
        for b in lk_tree.query(lookup_geom[k]):
            if int(b) > a:
                ia = lookup_geom[k].intersection(lookup_geom[lk_keys[int(b)]]).area
                if ia > 1.0:
                    overlap_area += ia

    # --- complete polygon area vs face area cross-check ---------------------
    area_diffs = []
    for rid in complete_rids:
        diff = abs(rel_geom[rid]["geometry"].area - lookup_geom[rid].area)
        area_diffs.append(diff)
    max_area_diff = max(area_diffs) if area_diffs else 0.0

    # --- label validation ---------------------------------------------------
    label_in = label_out = label_none = 0
    for rid in keys:
        nid = None
        for ref, role in rels[rid]["nmembers"]:
            if role in ("label", "admin_centre"):
                nid = ref
                break
        if nid is None or nid not in nodes:
            label_none += 1
            continue
        pt = Point(*w(*nodes[nid]))
        g = lookup_geom.get(rid)
        if g is not None and g.covers(pt):
            label_in += 1
        else:
            label_out += 1

    # --- tile lookup --------------------------------------------------------
    tile_entries = {}
    tile_district_counts = collections.Counter()
    multi_tile = 0
    ambig_tile = 0
    with_district = 0
    full_cov = 0
    only_unresolved = 0
    for tx, tz in all_tiles:
        tb = box(tx * TILE_SIZE, tz * TILE_SIZE, (tx + 1) * TILE_SIZE, (tz + 1) * TILE_SIZE)
        for idx in lk_tree.query(tb):
            pass
        areas = collections.defaultdict(float)
        for idx in lk_tree.query(tb):
            g = lookup_geom[lk_keys[int(idx)]]
            if not g.intersects(tb):
                continue
            ia = g.intersection(tb).area
            if ia > 0.5:
                areas[keys[lk_keys[int(idx)]]] += ia
        tot = sum(areas.values())
        unresolved = max(0.0, 1.0 - tot / (TILE_SIZE * TILE_SIZE))
        # drop sub-0.01% slivers so a tile never lists a 0.0000 share
        shares = {}
        for k, v in sorted(areas.items(), key=lambda kv: (-kv[1], kv[0])):
            sv = round(v / (TILE_SIZE * TILE_SIZE), 4)
            if sv >= 0.0001:
                shares[k] = sv
        if not shares:
            unresolved = 1.0
        n_here = sum(1 for v in shares.values() if v >= 0.05)
        entry = {"districts": shares,
                 "unresolved_share": round(unresolved, 4) if shares else 1.0,
                 "ambiguous": n_here > 1}
        tile_entries["%d_%d" % (tx, tz)] = entry
        if shares:
            with_district += 1
            for k in shares:
                tile_district_counts[k] += 1
            if entry["unresolved_share"] <= 0.01:
                full_cov += 1
            if len([v for v in shares.values() if v >= 0.001]) > 1:
                multi_tile += 1
            if n_here > 1:
                ambig_tile += 1
        else:
            only_unresolved += 1

    # recount tiles per district from the rounded share table (>=0.1% share)
    tile_district_counts.clear()
    for e in tile_entries.values():
        for k, v in e["districts"].items():
            if v >= 0.001:
                tile_district_counts[k] += 1

    # --- assemble district records -----------------------------------------
    district_records = []
    by_key = {}
    for r in districts:
        rid = r["id"]
        t = r["tags"]
        key = keys[rid]
        g = lookup_geom.get(rid)
        status = ("complete" if rid in complete_rids else
                  "partial_fragment" if rid in fragment_faces.values() else "unresolved")
        geom = geo_json(g) if g is not None else None
        rec = {
            "key": key,
            "osm_relation_id": rid,
            "name_ru": t.get("name:ru") or t.get("name"),
            "name_en": t.get("name:en") or EN_FALLBACK.get(rid),
            "alt_name": t.get("alt_name"),
            "wikidata": t.get("wikidata"),
            "wikipedia": t.get("wikipedia"),
            "okrug": child_okrug.get(rid),
            "geometry_status": status,
            "geometry": geom,
            "area_km2": round(g.area / 1e6, 3) if g is not None else None,
            "bbox_world": [round(v, 1) for v in g.bounds] if g is not None else None,
            "label_world": None,
            "tiles_touched": tile_district_counts.get(key, 0),
            "osm_relation_complete": bool(rel_geom[rid]["complete"]),
            "osm_relation_members": rel_geom[rid]["present_way_members"] + rel_geom[rid]["missing_way_members"],
            "missing_way_members": rel_geom[rid]["missing_way_members"],
            "outer_rings": rel_geom[rid]["outer_rings"],
            "open_outer_chains": rel_geom[rid]["open_outer_chains"],
        }
        if g is not None:
            rp = g.representative_point()
            rec["label_world"] = [round(rp.x, 1), round(rp.y, 1)]
        # source label node coordinate if available
        for nref, role in r["nmembers"]:
            if role in ("label", "admin_centre") and nref in nodes:
                lx, lz = w(*nodes[nref])
                rec["osm_label_world"] = [round(lx, 1), round(lz, 1)]
                rec["osm_label_role"] = role
                break
        district_records.append(rec)
        by_key[key] = rec

    # --- okrug records ------------------------------------------------------
    okrug_records = []
    for r in okrugs:
        rid = r["id"]
        t = r["tags"]
        key = okrug_key[rid]
        info = rel_geom[rid]
        children = [keys[c] for c, role in r["rmembers"] if role == "subarea" and c in keys]
        known = [k for k in children if by_key[k]["geometry"] is not None]
        known_area = sum(by_key[k]["area_km2"] or 0 for k in known)
        rec = {
            "key": key,
            "osm_relation_id": rid,
            "name_ru": t.get("name:ru") or t.get("name"),
            "name_en": t.get("name:en"),
            "ref": t.get("ref"),
            "wikidata": t.get("wikidata"),
            "district_keys": sorted(children),
            "district_count": len(children),
            "geometry_status": "complete" if info["complete"] else "clipped_incomplete",
            "geometry": geo_json(info["geometry"]) if info["complete"] else None,
            "area_km2": round(info["geometry"].area / 1e6, 3) if info["complete"] else None,
            "known_district_area_km2": round(known_area, 3),
            "missing_way_members": info["missing_way_members"],
        }
        okrug_records.append(rec)

    # --- landmark sanity check ---------------------------------------------
    lmchecks = []
    try:
        src = LANDMARKS.read_text()
        block = src.split("export const LANDMARKS", 1)[1].split("export const ", 1)[0]
        pat = re.compile(r"id:\s*'([^']+)'[^\n]*?lat:\s*([0-9.]+)\s*,\s*lon:\s*([0-9.]+)")
        for m in pat.finditer(block):
            lid, lat, lon = m.group(1), float(m.group(2)), float(m.group(3))
            x, z = w(lon, lat)
            hits = [keys[k] for k in lk_keys if lookup_geom[k].covers(Point(x, z))]
            lmchecks.append({"id": lid, "x": round(x, 1), "z": round(z, 1),
                             "district": hits[0] if hits else None,
                             "ambiguous": len(hits) > 1})
    except Exception as e:  # pragma: no cover - sanity data only
        lmchecks = [{"error": repr(e)}]

    # --- coverage summary ---------------------------------------------------
    complete_area = sum(by_key[keys[rid]]["area_km2"] or 0 for rid in complete_rids)
    fragment_area = sum((by_key[keys[rid]]["area_km2"] or 0) for rid in set(fragment_faces.values()))
    total_unresolved_area = sum(f["area_km2"] for f in unresolved_faces)
    extent_km2 = E.area / 1e6
    covered_area = complete_area + fragment_area
    assert abs(covered_area + total_unresolved_area - extent_km2) < 0.05, (covered_area, total_unresolved_area, extent_km2)

    unresolved_districts = [keys[rid] for rid in keys if rid not in lookup_geom]
    partial_districts = sorted({keys[rid] for rid in fragment_faces.values()})
    stable = {k: by_key[k]["osm_relation_id"] for k in sorted(by_key)}

    out_obj = {
        "schema": "bike-moscow/districts/v1",
        "generated_at": _dt.datetime.now(_dt.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "provenance": {
            "source": "OpenStreetMap via BBBike Moscow extract (current PBF)",
            "pbf": "data/raw/Moscow.osm.pbf",
            "pbf_bytes": pbf.stat().st_size,
            "pbf_sha256": sha256_file(pbf),
            "osm_replication_timestamp": "2026-12-19T00:00:00Z",
            "pbf_header_bbox_lonlat": [37.322, 55.566, 37.881, 55.916],
            "license": "ODbL 1.0 (c) OpenStreetMap contributors",
            "attribution": "Boundary data (c) OpenStreetMap contributors, ODbL 1.0",
            "extractor": "pyosmium %s / tools/geo/enrich/districts.py" % getattr(osmium, "__version__", "4.4.0"),
            "method": "admin_level=8 relations -> stitched rings -> world-metre polygons; planar face partition for clipped areas",
            "rebuild": ".venv/bin/python tools/geo/enrich/districts.py",
        },
        "crs": {
            "name": "BIKE MOSCOW local tangent plane",
            "units": "metres", "x": "east", "z": "south",
            "lat0": LAT0, "lon0": LON0, "earth_radius_m": R,
            "tile_size": TILE_SIZE,
            "formula": "x=(lon-lon0)*R*pi/180*cos(lat0); z=-(lat-lat0)*R*pi/180",
            "note": "Same as tools/geo/crs.py and src/geo/coords.ts (no renderer changes).",
        },
        "world_extent": ext,
        "tile_range": tr,
        "counts": {
            "admin_level_8_relations": len(districts),
            "admin_level_5_relations": len(okrugs),
            "admin_level_4_relations": sum(1 for r in rels.values() if r["level"] == 4),
            "districts_with_geometry": len(lookup_geom),
            "districts_lookup_keys": len(keys),
            "districts_complete": len(complete_rids),
            "districts_partial_fragment": len(partial_districts),
            "districts_unresolved": len(unresolved_districts),
            "unresolved_faces": len(unresolved_faces),
            "tiles_total": len(all_tiles),
            "tiles_with_district": with_district,
            "tiles_fully_covered": full_cov,
            "tiles_mixed": multi_tile,
            "tiles_ambiguous_5pct": ambig_tile,
            "tiles_only_unresolved": only_unresolved,
        },
        "coverage": {
            "world_extent_km2": round(extent_km2, 2),
            "complete_districts_area_km2": round(complete_area, 2),
            "fragment_districts_area_km2": round(fragment_area, 2),
            "districts_lookup_area_km2": round(covered_area, 2),
            "districts_lookup_share": round(covered_area / extent_km2, 4),
            "unresolved_area_km2": round(total_unresolved_area, 2),
            "unresolved_share": round(total_unresolved_area / extent_km2, 4),
            "note": ("unresolved area is a mix of clipped Moscow districts (borders missing from the extract) "
                     "and Moscow Oblast land inside the world extent; it is NOT all city territory."),
            "unresolved_districts": sorted(unresolved_districts),
            "partial_districts": partial_districts,
        },
        "validation": {
            "face_partition_area_km2": round(faces_area / 1e6, 3),
            "world_extent_area_km2": round(extent_km2, 3),
            "district_overlap_area_km2": round(overlap_area / 1e6, 4),
            "max_complete_polygon_vs_face_area_diff_m2": round(max_area_diff, 2),
            "labels_inside_own_geometry": label_in,
            "labels_outside_own_geometry": label_out,
            "labels_absent": label_none,
            "landmarks": lmchecks,
        },
        "okrugs": okrug_records,
        "districts": district_records,
        "unresolved_faces": unresolved_faces,
        "tile_lookup": {
            "how_to_use": ("key = 'tx_tz' (tile index, tx=floor(x/1024), tz=floor(z/1024)). "
                           "'districts' values are area shares of the 1024x1024 m tile (0..1). "
                           "'unresolved_share' = 1 - sum(districts) (clipped districts / non-Moscow land). "
                           "ambiguous=true when >=2 districts each hold >=5% of the tile."),
            "ambiguous_definition": ">=2 districts with area share >= 0.05",
            "tiles": tile_entries,
        },
    }

    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps(out_obj, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")

    # --- console summary ----------------------------------------------------
    print("wrote", out, "%.1f KB" % (out.stat().st_size / 1024), "in %.1fs" % (time.time() - t0))
    print("districts: complete=%d fragment=%d unresolved=%d" % (
        len(complete_rids), len(partial_districts), len(unresolved_districts)))
    print("partial:", partial_districts)
    print("unresolved:", unresolved_districts)
    print("areas km2: complete=%.2f fragment=%.2f unresolved=%.2f total=%.2f" % (
        complete_area, fragment_area, total_unresolved_area, extent_km2))
    print("tiles: total=%d with_district=%d full=%d mixed=%d ambiguous=%d only_unresolved=%d" % (
        len(all_tiles), with_district, full_cov, multi_tile, ambig_tile, only_unresolved))
    print("validation: overlap_km2=%.4f max_area_diff_m2=%.2f labels in/out/none=%d/%d/%d" % (
        overlap_area / 1e6, max_area_diff, label_in, label_out, label_none))
    print("okrugs:", [(o["key"], o["district_count"], o["geometry_status"]) for o in okrug_records])
    print("landmarks:", [(d["id"], d["district"]) for d in lmchecks if "id" in d][:20])
    return out_obj


# ---------------------------------------------------------------------------
# Lookup CLI (reads the written JSON; no PBF needed)
# ---------------------------------------------------------------------------
def _load_for_lookup(path: Path):
    data = json.loads(path.read_text())
    geoms, keys = [], []
    for d in data["districts"]:
        if d["geometry"]:
            geoms.append(shape(d["geometry"]))
            keys.append(d["key"])
    return data, keys, geoms


def lookup_point(x: float, z: float, path: Path = OUT):
    data, keys, geoms = _load_for_lookup(path)
    pt = Point(x, z)
    hits = [keys[i] for i, g in enumerate(geoms) if g.covers(pt)]
    if not hits:
        return {"x": x, "z": z, "district": None, "status": "unresolved_or_outside"}
    if len(hits) > 1:
        return {"x": x, "z": z, "district": hits[0], "all": hits, "status": "boundary_ambiguous"}
    return {"x": x, "z": z, "district": hits[0], "status": "ok"}


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("--pbf", type=Path, default=PBF)
    ap.add_argument("--manifest", type=Path, default=MANIFEST)
    ap.add_argument("--out", type=Path, default=OUT)
    ap.add_argument("--lookup", nargs=2, type=float, metavar=("X", "Z"))
    ap.add_argument("--lookup-tile", nargs=2, type=int, metavar=("TX", "TZ"))
    a = ap.parse_args(argv)
    if a.lookup:
        print(json.dumps(lookup_point(a.lookup[0], a.lookup[1], a.out), ensure_ascii=False, indent=2))
        return 0
    if a.lookup_tile:
        data = json.loads(a.out.read_text())
        print(json.dumps(data["tile_lookup"]["tiles"].get("%d_%d" % tuple(a.lookup_tile)),
                         ensure_ascii=False, indent=2))
        return 0
    build(a.pbf, a.manifest, a.out)
    return 0


if __name__ == "__main__":
    sys.exit(main())