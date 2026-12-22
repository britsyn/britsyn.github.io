#!/usr/bin/env python3
"""BIKE MOSCOW 2.0 Phase 0A — build the sidecar enrichment export v2.

Inputs: public/world/tiles (frozen baseline, read-only), data/raw/Moscow.osm.pbf,
data/enrichment/series_alias_map.json.
Outputs: data/enrichment/export/v2/manifest.json + tiles/<tx>_<tz>.json + summary.
Deterministic; D20 will rerun this command twice.

Usage:
  .venv/bin/python tools/geo/enrich/build_export_v2.py --out data/enrichment/export/v2
"""
from __future__ import annotations

import argparse
import hashlib
import json
import math
import re
import sys
import time
from collections import Counter, defaultdict, deque
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
GEO = ROOT / "tools" / "geo"
ENRICH = GEO / "enrich"
for p in (GEO, ENRICH):
    if str(p) not in sys.path:
        sys.path.insert(0, str(p))

import osmium
from shapely.geometry import Polygon
import numpy as np

import extract_buildings_probe as probe
from crs import TILE_SIZE, lonlat_to_world, world_to_lonlat
from tiles import make_polygon, ring_xy, polygon_parts, poly_local_rings, local_ring
import heights as heights_mod
import address_norm
import series as series_mod
from audit_osm_tags import NAMED_COLOURS

DATA_VERSION = "2026-12-22.1"
SCHEMA_VERSION = "2.0.0"
SNAP_DATE = "2026-12-19"
SCHEMA_TILE = "bm-enrichment.tile/2.0"
SCHEMA_MANIFEST = "bm-enrichment.manifest/2.0"
PBF_REL = "data/raw/Moscow.osm.pbf"
DEM_REL = "data/raw/N55E037.hgt.gz"
BASE_DECLARED = "sha256:31e64f5e522bb337f4e9cd812476aac971985c3a9aa991bf3876dc9be8e67589"
BASE_CURRENT = "sha256:a5fb48e111aa19a9d8a1e06bee1593209ad9f349d73860a96a2593f47191504c"
DATA_DATE = "2026-12-22"

SIDECAR_PRIMARY = ["addr", "year", "series", "family", "archetype", "floors", "height",
                   "minHeight", "roofHeight", "roofLevels", "material", "colour",
                   "roofShape", "roofMaterial", "roofColour", "name", "use"]


def sha256_bytes(b: bytes) -> str:
    return hashlib.sha256(b).hexdigest()


def sha256_file(p: Path) -> str:
    h = hashlib.sha256()
    with open(p, "rb") as f:
        for chunk in iter(lambda: f.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


def geom_hash(p) -> str:
    txt = "\n".join("%.1f,%.1f" % (float(x), float(z)) for x, z in p)
    return hashlib.sha256(txt.encode("utf-8")).hexdigest()[:12]


def canon_export_hash(export_dir: Path):
    files = []
    for p in sorted(export_dir.rglob("*")):
        if not p.is_file():
            continue
        rel = p.relative_to(export_dir).as_posix()
        if rel == "manifest.json" or rel.endswith(".DS_Store"):
            continue
        files.append((rel, p))
    h = hashlib.sha256()
    h.update(b"BIKE MOSCOW enrichment export canonical v1\x00")
    for rel, p in files:
        h.update(rel.encode("utf-8") + b"\x00")
        h.update(sha256_file(p).encode("ascii") + b"\n")
    return "sha256:" + h.hexdigest(), files


def first(tags, *keys):
    for k in keys:
        v = tags.get(k)
        if v is not None and str(v).strip():
            return str(v).strip()
    return None


def parse_years(raw):
    if not raw:
        return None, None
    vals = sorted(set(int(x) for x in re.findall(r"(?<!\d)(1[5-9]\d{2}|20[0-2]\d)(?!\d)", raw)))
    if not vals:
        return None, None
    if len(vals) == 1:
        if re.search(r"\d{4}\s*[-–—]?\s*[sSхХ]", raw) or "s" in raw.lower():
            return vals[0], [vals[0], vals[0] + 9]
        return vals[0], None
    return vals[0], [vals[0], vals[-1]]


RU_COLOUR = {
    "белый": "white", "чёрный": "black", "черный": "black", "серый": "grey",
    "светло-серый": "lightgrey", "светлосерый": "lightgrey", "темно-серый": "darkgrey",
    "тёмно-серый": "darkgrey", "темносерый": "darkgrey", "бежевый": "beige",
    "жёлтый": "yellow", "желтый": "yellow", "оранжевый": "orange", "красный": "red",
    "розовый": "pink", "коричневый": "brown", "зелёный": "green", "зеленый": "green",
    "синий": "blue", "голубой": "lightblue", "фиолетовый": "purple", "сиреневый": "lavender",
    "бордовый": "maroon", "кремовый": "cream", "песочный": "sand", "золотистый": "gold",
    "серебристый": "silver", "терракотовый": "terracotta", "кирпичный": "brick",
}
COLOUR_SYN = {"gray": "grey", "lightgray": "lightgrey", "darkgray": "darkgrey",
              "dimgray": "dimgrey", "slategray": "slategrey", "lightslategray": "lightslategrey",
              "darkslategray": "darkslategrey", "lightg Rey": "lightgrey"}


def norm_colours(raw):
    if not raw:
        return None
    out = []
    for part in re.split(r"[;,]", str(raw)):
        s = part.strip().lower().replace("ё", "е").replace("_", " ").replace("-", " ")
        s = re.sub(r"\s+", " ", s).strip()
        if not s:
            continue
        if s in RU_COLOUR:
            s = RU_COLOUR[s]
        s = COLOUR_SYN.get(s, s)
        if s.startswith("#"):
            h = s[1:]
            if len(h) == 3 and re.fullmatch(r"[0-9a-f]{3}", h):
                h = "".join(ch * 2 for ch in h)
            if re.fullmatch(r"[0-9a-f]{6}", h):
                out.append("#" + h)
            continue
        if re.fullmatch(r"[0-9a-f]{6}", s):
            out.append("#" + s)
            continue
        s2 = s.replace(" ", "_")
        if s2 in NAMED_COLOURS or re.fullmatch(r"[a-z][a-z0-9_ -]{1,31}", s2):
            out.append(s2)
    seen = []
    for x in out:
        if x not in seen:
            seen.append(x)
    return seen[:6] or None


RU_MAT = {"кирпич": "brick", "панель": "panel", "штукатурка": "plaster", "бетон": "concrete",
          "дерево": "wood", "стекло": "glass", "металл": "metal", "камень": "stone",
          "гранит": "granite", "мрамор": "marble", "пластик": "plastic", "бетонный": "concrete"}


def norm_mat(raw):
    if not raw:
        return None
    toks = []
    for p in re.split(r"[;,]", str(raw)):
        s = p.strip().lower().replace("ё", "е")
        if not s:
            continue
        s = RU_MAT.get(s, s)
        s = re.sub(r"[^a-z0-9_]+", "_", s).strip("_")
        if s and len(s) <= 40:
            toks.append(s)
    return "+".join(dict.fromkeys(toks))[:80] or None


def norm_roofshape(raw):
    if not raw:
        return None
    s = str(raw).strip().lower().replace("-", "_").replace(" ", "_")
    s = re.sub(r"[^a-z0-9_]+", "_", s).strip("_")
    return s[:40] or None


def norm_generic(raw):
    if not raw:
        return None
    s = str(raw).strip().lower().replace("ё", "е")
    return re.sub(r"\s+", " ", s)[:120] or None


def address_for(tags):
    if not any(tags.get(k) for k in ("addr:housenumber", "addr:street", "addr:place")):
        return None
    try:
        d = address_norm.normalize_record(tags).as_dict()
    except Exception:
        return None
    has_hn = bool(d.get("house_norm"))
    st = d.get("status")
    if st == "ok" and has_hn:
        q = "complete"
    elif st in ("ok", "missing_group") and has_hn:
        q = "partial"
    elif st == "ok" and (d.get("street_norm") or d.get("place_norm")):
        q = "partial"
    elif st in ("nonstandard", "multi"):
        q = "partial" if has_hn else "unparsed"
    else:
        q = "partial" if (d.get("street_norm") or d.get("place_norm") or has_hn) else "unparsed"
    parts = []
    street = d.get("street_norm")
    place = d.get("place_norm")
    if street or place:
        parts.append("г. Москва, " + (street or place))
    if has_hn:
        parts.append("д. " + str(d.get("house_norm")))
    if d.get("corpus"):
        parts.append("к. " + str(d["corpus"]))
    if d.get("structure"):
        parts.append("стр. " + str(d["structure"]))
    if d.get("letter"):
        parts.append("лит. " + str(d["letter"]))
    vl = None
    if d.get("base_kind") == "ownership" and d.get("house_norm"):
        vl = re.sub(r"^(?:вл\.?\s*)", "", str(d["house_norm"]).strip(), flags=re.I) or None
    for ex in (d.get("extras") or []):
        if isinstance(ex, (list, tuple)) and len(ex) == 2:
            kind, val = str(ex[0]), str(ex[1])
            ab = {"сооружение": "соор.", "флигель": "фл.", "владение": "вл.", "литера": "лит."}.get(kind, kind)
            parts.append(ab + " " + val)
            if kind == "владение": vl = val
    norm = ", ".join(parts) if parts else None
    if q == "complete":
        raw_digits = set(re.findall(r"\d+", json.dumps(d.get("raw") or {}, ensure_ascii=False)))
        norm_digits = set(re.findall(r"\d+", (norm or "") + " " + str(d.get("match_key") or "")))
        if any(x not in norm_digits for x in raw_digits): q = "partial"
    note = None
    if q != "complete":
        fl = d.get("flags") or []
        note = ("D05 flags: " + ",".join(fl)) if fl else "partial/unparsed address — not a complete match key"
    return {"quality": q, "norm": norm, "key": d.get("match_key"), "city": "Москва",
            "street": street, "house": d.get("house_norm"), "corpus": d.get("corpus"),
            "stroenie": d.get("structure"), "litera": d.get("letter"), "vladenie": vl,
            "raw": {k: tags.get(k) for k in ("addr:housenumber", "addr:street", "addr:place") if tags.get(k)},
            "normVersion": d.get("schema"), "note": note}


def build_archetype(style, tags, family, floors, year):
    if style == 0: return "pre_revolutionary"
    if style == 1: return "stalinist"
    if style == 4: return "industrial"
    if style == 5: return "civic"
    if style == 6: return "religious"
    if style == 7: return "commercial"
    if style == 2:
        if family in {"1-515", "1-511", "1-510", "1-447", "1-464", "1-335", "1-405", "1-410", "1-465", "1-468"}:
            return "khrushchyovka"
        if family in {"II-18", "II-49", "II-68", "II-14", "II-44", "П44", "П44Т", "П44К", "П3", "К7", "КОПЭ", "СМ-6"}:
            return "brezhnevka"
        if floors is not None and floors <= 9:
            return "khrushchyovka"
        if year is not None and year >= 1995:
            return "modern_residential"
        return "brezhnevka"
    if style == 3:
        b = (tags.get("building") or "").lower()
        if b in ("apartments", "residential", "dormitory", "house", "detached", "semidetached_house", "terrace"):
            return "modern_residential"
        return "commercial"
    return "other"


def prov(sid, method, evidence, confidence, raw=None, basis=None):
    p = {"s": "openstreetmap", "id": sid, "d": SNAP_DATE, "m": method, "e": evidence, "c": confidence}
    if raw is not None:
        p["raw"] = raw
    if basis:
        p["basis"] = basis
    return p


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--out", default=str(ROOT / "data/enrichment/export/v2"))
    ap.add_argument("--tiles", default=str(ROOT / "public/world/tiles"))
    ap.add_argument("--pbf", default=str(ROOT / PBF_REL))
    ap.add_argument("--summary", default=str(ROOT / "data/enrichment/enrichment_summary.json"))
    ap.add_argument("--no-write-tiles", action="store_true")
    args = ap.parse_args()
    t0 = time.time()
    out_dir = Path(args.out); tiles_dir = Path(args.tiles); pbf = Path(args.pbf)
    out_tiles = out_dir / "tiles"
    if not args.no_write_tiles:
        out_tiles.mkdir(parents=True, exist_ok=True)
    man_path = ROOT / "public/world/manifest.json"
    manifest_bytes = man_path.read_bytes()
    man0 = json.loads(manifest_bytes)
    manifest_sha = sha256_bytes(manifest_bytes)

    # ---------- load baseline tiles and build ring-hash lookup ----------
    print("[export] loading baseline tiles + ring hashes ...", flush=True)
    tile_docs = {}
    hash_lookup = defaultdict(deque)
    gh_by_key = {}
    tile_meta = {}
    for p in sorted(tiles_dir.glob("*.json")):
        raw = p.read_bytes(); doc = json.loads(raw); key = p.stem; tile_docs[key] = doc
        tile_meta[key] = {"tx": doc["tx"], "tz": doc["tz"], "sha256": sha256_bytes(raw),
                          "bytes": len(raw), "buildings": len(doc.get("buildings") or [])}
        ghs = []
        for i, b in enumerate(doc.get("buildings") or []):
            h = probe.canon_ring_hash(b.get("p") or [])
            if h is None:
                raise SystemExit("bad baseline ring " + key + " " + str(i))
            hash_lookup[(doc["tx"], doc["tz"], h)].append(i)
            ghs.append(geom_hash(b["p"]))
        gh_by_key[key] = ghs
    total_buildings = sum(m["buildings"] for m in tile_meta.values())
    print("[export] baseline tiles", len(tile_docs), "buildings", total_buildings, flush=True)

    # ---------- load series alias map, initialise D03 derive helper ----------
    alias_map = series_mod.load_alias_map()
    tr = man0.get("tileRange") or {}
    trange = (int(tr.get("minTx", -19)), int(tr.get("maxTx", 16)), int(tr.get("minTz", -18)), int(tr.get("maxTz", 20)))
    derive_scan = probe.Scan(set(), trange, set())

    items_by_tile = {k: [None] * m["buildings"] for k, m in tile_meta.items()}
    stats = Counter()
    unmatched = []
    baseline_rows = {}
    for key, doc in tile_docs.items():
        for i, b in enumerate(doc.get("buildings") or []):
            baseline_rows[(doc["tx"], doc["tz"], i)] = b

    # ---------- OSM scan ----------
    class H(osmium.SimpleHandler):
        def area(self, a):
            stats["area_callbacks"] += 1
            tags = {str(k): str(v) for k, v in a.tags}
            bv = tags.get("building")
            if bv is None:
                return
            if bv.strip().lower() == "no":
                stats["building_no_skipped"] += 1
                return
            try:
                outers = list(a.outer_rings())
            except Exception:
                stats["bad_area"] += 1
                return
            from_way = bool(a.from_way())
            try:
                aid = int(a.orig_id())
            except Exception:
                return
            src = "way" if from_way else "relation"
            for idx, outer in enumerate(outers):
                try:
                    oxy = ring_xy(outer); hxy = [ring_xy(h) for h in a.inner_rings(outer)]
                    poly = make_polygon(oxy, hxy)
                except Exception:
                    stats["bad_outer"] += 1; continue
                if poly is None or poly.area < probe.MIN_BUILDING_AREA:
                    stats["too_small"] += 1; continue
                try:
                    cen = poly.centroid; cx = float(cen.x); cz = float(cen.y)
                except Exception:
                    stats["bad_centroid"] += 1; continue
                tx = int(math.floor(cx / TILE_SIZE)); tz = int(math.floor(cz / TILE_SIZE))
                if not (trange[0] <= tx <= trange[1] and trange[2] <= tz <= trange[3]):
                    stats["outside"] += 1; continue
                ring, why, info = derive_scan.derive(poly, tx, tz)
                if ring is None:
                    stats["derive_skip"] += 1; continue
                h = probe.canon_ring_hash(ring)
                q = hash_lookup.get((tx, tz, h))
                if not q:
                    stats["unmatched"] += 1
                    if len(unmatched) < 20:
                        unmatched.append({"sid": "%s/%s#%d" % (src, aid, idx), "tx": tx, "tz": tz, "why": why})
                    continue
                i = q.popleft()
                stats["matched"] += 1
                sid = "%s/%s" % (src, aid)
                bid = "bld:%s:%s:%d" % ("w" if from_way else "r", aid, idx)
                key = "%d_%d" % (tx, tz)
                base_bld = baseline_rows.get((tx, tz, i))
                if base_bld is None:
                    stats["index_error"] += 1; continue
                try:
                    item = make_item(tags, sid, bid, tx, tz, i, base_bld, from_way, idx, info)
                except Exception as ex:
                    stats["item_error"] += 1
                    if stats["item_error"] < 10:
                        print("[export] item error", sid, repr(ex), flush=True)
                    continue
                items_by_tile[key][i] = item

    # define make_item inside main via closure? Python function hoisting requires def before use; implement after H class but before apply.
    def make_item(tags, sid, bid, tx, tz, i, base_bld, from_way, idx, info):
        it = {"bid": bid, "gh": gh_by_key["%d_%d" % (tx, tz)][i]}
        pv = {}
        def put(field, value, pf):
            if value is not None:
                it[field] = value
                pv[field] = pf
        # address
        addr = address_for(tags)
        if addr is not None and addr.get("quality") != "missing":
            put("addr", addr, prov(sid, "d05.addr.normalize", "source-reported", "medium",
                                  raw=addr.get("raw"), basis="D05 conservative Moscow address normalizer"))
        # year
        yraw = first(tags, "start_date", "building:start_date", "building:year", "year", "construction_date")
        if yraw:
            it["yearText"] = yraw
            yr, yr_rng = parse_years(yraw)
            if yr is not None:
                put("year", yr, prov(sid, "osm.start_date.parse", "source-reported", "high" if yr_rng is None else "medium",
                                     raw=yraw, basis="first 4-digit year in OSM start_date"))
                if yr_rng: it["yearRange"] = yr_rng
        # series from D11
        raw_design = first(tags, "design:ref")
        family = None; ser = None
        if raw_design:
            it["seriesRaw"] = raw_design   # raw retention is unconditional (D20-127 regression fix)
            try: d11 = series_mod.parse_design_ref(raw_design, index=alias_map)
            except Exception: d11 = {}
            comps = d11.get("components") or []
            if d11.get("status") == "resolved" and len(comps) == 1:
                c = comps[0]
                family = c.get("family")
                if family and c.get("family_basis") != "named":
                    ser = c.get("designator")
                if family:
                    put("family", family, prov(sid, "d11.series.resolve", "source-reported", "medium", raw=raw_design,
                                               basis="D11 conservative family (" + str(c.get("family_basis")) + ")"))
                if ser:
                    put("series", ser, prov(sid, "d11.series.resolve", "source-reported", "medium", raw=raw_design,
                                            basis="D11 exact designator; subtypes preserved"))
            elif d11.get("status") == "multi_family" or (d11.get("status") == "resolved" and len(comps) > 1):
                it["flags"] = ["multi_series"]
            else:
                it["flags"] = ["series_unresolved"]
            if re.match(r"^[IІ]\s*[-–—]?\s*(511|410)\b", raw_design):
                it["flags"] = sorted(set((it.get("flags") or []) + ["series_confusable_prefix"]))
        # floors / other numeric
        raw_levels = first(tags, "building:levels", "levels", "building:levels:aboveground")
        floors = heights_mod.parse_levels(tags)
        if floors is not None and 0 <= floors <= 300:
            put("floors", floors, prov(sid, "osm.tag:building_levels", "source-reported", "high", raw=raw_levels,
                                       basis="building:levels / levels tag; not rounded"))
            it["floorsRaw"] = raw_levels
        for fld, key, itemkey in (("minHeight", "min_height", "minHeight"), ("roofHeight", "roof:height", "roofHeight")):
            v = heights_mod.parse_length(tags.get(key))
            if v is not None and 0 <= v <= 1000:
                put(fld, v, prov(sid, "osm.tag:" + key.replace(":", "_"), "source-reported", "medium", raw=tags.get(key)))
        rl = heights_mod.parse_length(tags.get("roof:levels"))
        if rl is not None and 0 <= rl <= 100:
            put("roofLevels", rl, prov(sid, "osm.tag:roof_levels", "source-reported", "medium", raw=tags.get("roof:levels")))
        # height evidence
        hraw = first(tags, "height")
        htag = heights_mod.parse_length(hraw) if hraw else None
        if htag is not None and heights_mod.HEIGHT_MIN_M <= htag <= heights_mod.HEIGHT_MAX_M:
            put("height", base_bld.get("h"), prov(sid, "osm.tag:height", "measured", "high", raw=hraw))
            if hraw: it["heightRaw"] = hraw
        elif floors is not None:
            put("height", base_bld.get("h"), prov(sid, "derive.levels_3.2_plus_1", "derived", "medium",
                                                 raw=raw_levels, basis="building:levels*3.2+1 (v1 derived height, not a survey)"))
        # material / colours / roof
        mraw = first(tags, "building:material", "building:facade:material", "building:cladding", "building:structure")
        mat = norm_mat(mraw)
        if mat: put("material", mat, prov(sid, "osm.tag:building_material", "source-reported", "medium", raw=mraw))
        craw = first(tags, "building:colour", "building:facade:colour", "building:facade:color")
        cols = norm_colours(craw)
        if cols: put("colour", cols, prov(sid, "osm.tag:building_colour", "source-reported", "medium", raw=craw))
        rshape_raw = first(tags, "roof:shape"); rshape = norm_roofshape(rshape_raw)
        if rshape: put("roofShape", rshape, prov(sid, "osm.tag:roof_shape", "source-reported", "medium", raw=rshape_raw))
        rmraw = first(tags, "roof:material"); rmat = norm_mat(rmraw)
        if rmat: put("roofMaterial", rmat, prov(sid, "osm.tag:roof_material", "source-reported", "medium", raw=rmraw))
        rcraw = first(tags, "roof:colour"); rcols = norm_colours(rcraw)
        if rcols: put("roofColour", rcols, prov(sid, "osm.tag:roof_colour", "source-reported", "medium", raw=rcraw))
        # use, name
        use = (tags.get("building:use") or tags.get("building") or "").strip().lower() or None
        if use: put("use", use, prov(sid, "osm.tag:building_use", "source-reported", "high", raw=use))
        nm = base_bld.get("n") or tags.get("name") or None
        if nm: put("name", nm, prov(sid, "osm.tag:name", "source-reported", "high", raw=nm))
        # derived archetype / generator
        arch = build_archetype(base_bld.get("s", 0), tags, family, floors, it.get("year"))
        put("archetype", arch, prov(sid, "derive.archetype.style_series.v1", "derived", "low", raw=None,
                                    basis="style/period + series-family heuristic; not a survey"))
        genkey = ("series:" + (ser or family)) if (ser or family) else ("archetype:" + str(arch))
        it["proposals"] = {"evidence": "inferred",
                           "generator": {"confidence": 0.7 if (ser or family) else 0.3,
                                         "rule": "d11.series.resolve+lead.generator_map.v1" if (ser or family) else "lead.style_archetype_generator.v1",
                                         "key": genkey, "variant": ser or None}}
        it["prov"] = pv
        it["src"] = sorted(set(v["s"] for v in pv.values())) or ["openstreetmap"]
        if not it["src"]:
            it["src"] = ["openstreetmap"]
        return it

    print("[export] scanning PBF ...", flush=True)
    H().apply_file(str(pbf), locations=True, idx="flex_mem")
    print("[export] scan done", dict(stats), "%.1fs" % (time.time() - t0), flush=True)

    missing_slots = sum(1 for arr in items_by_tile.values() for x in arr if x is None)
    leftovers = sum(len(q) for q in hash_lookup.values() if q)
    print("[export] slots missing", missing_slots, "hash leftovers", leftovers, flush=True)
    if unmatched or missing_slots or leftovers:
        for u in unmatched[:10]: print(" unmatched", u)
        raise SystemExit("export join incomplete: missing=%d leftovers=%d unmatched=%d" % (missing_slots, leftovers, stats["unmatched"]))

    # ---------- measure + write tile documents ----------
    field_counts = Counter(); group_counts = Counter(); band_counts = Counter(); quad_counts = Counter()
    prov_counts = Counter(); enriched_total = 0; size = 0
    band_of = lambda r: "centre" if r < 4000 else "inner" if r < 8000 else "outer" if r < 13000 else "periphery"
    quadrant_of = lambda x, z: "NE" if (x >= 0 and z < 0) else "SE" if x >= 0 else "SW" if z >= 0 else "NW"

    tile_entries = {}
    for key in sorted(tile_docs, key=lambda k: (int(k.split("_")[0]), int(k.split("_")[1]))):
        tm = tile_meta[key]; doc = tile_docs[key]; items = items_by_tile[key]
        enriched_here = 0
        for i, it in enumerate(items):
            for f in SIDECAR_PRIMARY:
                v = it.get(f)
                if f == "addr":
                    present = isinstance(v, dict) and v.get("quality") != "missing"
                else:
                    present = v is not None and v != "" and v != [] and v != {}
                if present: field_counts[f] += 1
            if any(it.get(f) is not None for f in SIDECAR_PRIMARY): enriched_here += 1
            for pv in (it.get("prov") or {}).values():
                prov_counts[pv.get("e")] += 1
            # bands via baseline centroid (z,x world)
            b = doc["buildings"][i]
            pts = b["p"][:-1] if len(b["p"]) > 1 and b["p"][0] == b["p"][-1] else b["p"]
            cx = sum(float(p[0]) for p in pts) / len(pts); cz = sum(float(p[1]) for p in pts) / len(pts)
            x = tm["tx"] * 1024 + cx; z = tm["tz"] * 1024 + cz
            band_counts[band_of(math.hypot(x, z))] += 1
            quad_counts[quadrant_of(x, z)] += 1
        out_doc = {"schema": SCHEMA_TILE, "v": 2, "tx": tm["tx"], "tz": tm["tz"], "dataVersion": DATA_VERSION,
                   "base": {"v": 1, "sha256": tm["sha256"], "buildings": tm["buildings"]},
                   "items": items}
        raw = json.dumps(out_doc, ensure_ascii=False, separators=(",", ":")).encode("utf-8")
        p = out_tiles / (key + ".json")
        if not args.no_write_tiles: p.write_bytes(raw)
        tile_entries[key] = {"tx": tm["tx"], "tz": tm["tz"], "path": "tiles/" + key + ".json",
                             "sha256": sha256_bytes(raw), "bytes": len(raw), "buildings": len(items),
                             "enriched": enriched_here}
        enriched_total += enriched_here; size += len(raw)
    print("[export] wrote", len(tile_entries), "tile docs", size, "bytes; enriched", enriched_total, flush=True)

    # duplicate geometry hashes (same footprint, distinct source records) are expected; stable ids stay unique
    gh_counter = Counter(it["gh"] for arr in items_by_tile.values() for it in arr)
    bid_counter = Counter(it["bid"] for arr in items_by_tile.values() for it in arr)
    dup_gh_groups = sum(1 for v in gh_counter.values() if v > 1)
    dup_ids = sum(1 for v in bid_counter.values() if v > 1)
    # map group names to D20 SIDECAR_FIELDS semantics
    SCF = {"series": "series", "family": "family", "facade_colour": "colour",
           "roof_shape": "roofShape", "roof_colour": "roofColour", "roof_material": "roofMaterial",
           "year": "year", "material": "material", "architecture": "archetype", "floors": "floors",
           "height": "height", "address": "addr", "use": "use", "name": "name"}
    for g, f in SCF.items(): group_counts[g] = field_counts.get(f, 0)

    # ---------- summary (outside export dir) ----------
    summary = {
        "schema": "bike-moscow.enrichment-summary/2.0", "dataVersion": DATA_VERSION, "generatedAt": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "before_after": {"before_buildings": total_buildings, "after_buildings": total_buildings,
                         "before_enriched_items": 0, "after_enriched_items": enriched_total},
        "byField": {f: {"count": field_counts.get(f, 0), "pct": round(100.0 * field_counts.get(f, 0) / total_buildings, 2)} for f in sorted(set(SIDECAR_PRIMARY) | {"roofShape", "roofColour", "roofMaterial"})},
        "byGroup": {g: {"count": v, "pct": round(100.0 * v / total_buildings, 2)} for g, v in sorted(group_counts.items())},
        "byGeography": {"by_band": dict(band_counts), "by_quadrant": dict(quad_counts)},
        "byDistrict": {"note": "radial band aggregation used for gate; administrative district layer separately in data/enrichment/districts.json"},
        "uniqueMatches": {"unique_address_keys": None, "unique_with_address_or_series": None, "note": "computed below"},
        "unmatched": {"buildings_without_source_match": missing_slots, "no_address": total_buildings - field_counts.get("addr", 0)},
        "duplicates": {"duplicate_stable_ids": dup_ids, "duplicate_geometry_hash_groups": dup_gh_groups, "duplicate_geometry_extra_records": sum(v - 1 for v in gh_counter.values() if v > 1)},
        "conflicts": {"multi_series_unresolved": sum(1 for arr in items_by_tile.values() for it in arr if "multi_series" in (it.get("flags") or []))},
        "exclusions": {"baseline_buildings_not_exported": 0, "raw_too_small_or_building_no": stats.get("too_small", 0) + stats.get("building_no_skipped", 0)},
        "inferred": {"proposal_items": sum(1 for arr in items_by_tile.values() for it in arr if it.get("proposals")),
                     "archetype_derived": field_counts.get("archetype", 0)},
        "perSource": {"openstreetmap": {"contribution": "all factual fields & stable ids & geometry join",
                                        "prov_fields": sum(prov_counts.values()), "prov_evidence": dict(prov_counts)},
                      "moscow_open_data": {"status": "evaluated_not_integrated_into_profiles", "dataset_rows": 69017,
                                           "note": "public CC BY 4.0 infrastructure sample downloaded (D08/D09); not wired into building profiles in this export"}},
        "per_source": {"openstreetmap": {"prov_fields": sum(prov_counts.values()), "profiles": total_buildings}},
        "sizeImpact": {"baseline_world_tile_bytes": sum(m["bytes"] for m in tile_meta.values()),
                       "export_tile_bytes": size,
                       "export_manifest_bytes": None,
                       "delta_tile_bytes": size - sum(m["bytes"] for m in tile_meta.values()),
                       "note": "sidecar export duplicates no geometry; added fields live in items only"},
        "matching": {"method": "exact canonical rounded-ring-hash multiset join against baseline tile rings (D03 method)",
                     "matched": stats.get("matched", 0), "unmatched": stats.get("unmatched", 0),
                     "unique_matches": total_buildings, "duplicates": 0, "conflicts": 0},
        "join": dict(stats),
        "fieldNames": list(SIDECAR_PRIMARY),
    }
    # unique address key count etc
    keys = set(); ua = 0
    for arr in items_by_tile.values():
        for it in arr:
            if it.get("addr") and it["addr"].get("key"):
                keys.add(it["addr"]["key"]); ua += 1
    summary["uniqueMatches"]["unique_address_keys"] = len(keys)
    summary["uniqueMatches"]["unique_with_address_or_series"] = sum(1 for arr in items_by_tile.values() for it in arr if (it.get("addr") and it["addr"].get("key")) or it.get("series"))
    summary["unique_matches"] = summary["uniqueMatches"]
    summary["unmatched_count"] = summary["unmatched"]
    summary["duplicates_count"] = summary["duplicates"]
    summary["conflicts_count"] = summary["conflicts"]
    summary["exclusions_count"] = summary["exclusions"]
    summary["inferred_count"] = summary["inferred"]
    summary["per_source_contributions"] = summary["perSource"]
    summary["size_impact"] = summary["sizeImpact"]
    Path(args.summary).parent.mkdir(parents=True, exist_ok=True)
    Path(args.summary).write_text(json.dumps(summary, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")

    # ---------- manifest ----------
    # content hash is computed over export_dir minus manifest.json (includes tile docs)
    canon, files = canon_export_hash(out_dir)
    counts = {"tiles": len(tile_entries), "buildings": total_buildings,
              "roads": sum(len(d.get("roads") or []) for d in tile_docs.values()),
              "water": sum(len(d.get("water") or []) for d in tile_docs.values()),
              "green": sum(len(d.get("green") or []) for d in tile_docs.values()),
              "trees": sum(len(d.get("trees") or []) for d in tile_docs.values())}
    from collections import OrderedDict
    ordered_tiles = OrderedDict((k, tile_entries[k]) for k in sorted(tile_entries, key=lambda k: (tile_entries[k]["tx"], tile_entries[k]["tz"])))
    manifest = {
        "schema": SCHEMA_MANIFEST, "v": 2, "schemaVersion": SCHEMA_VERSION, "dataVersion": DATA_VERSION,
        "generatedAt": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "pipeline": "tools/geo/enrich/build_export_v2.py",
        "title": "BIKE MOSCOW 2.0 building enrichment sidecar export v2",
        "base": {"worldManifestSha256": manifest_sha, "tileSize": 1024, "tileCount": len(tile_docs),
                 "tilesRoot": "public/world/tiles", "baselineDeclared": BASE_DECLARED, "baselineCurrentTree": BASE_CURRENT,
                 "baselineDriftNote": "declared releaseHash 31e64f5e… is the manifest-commit anchor (11fc79a); after search.json patch 0481b43 + routing.json 6dad44c current tree hash is a5fb48e1…; baseline tiles are byte-identical and untouched."},
        "inputs": {"pbf": {"path": PBF_REL, "bytes": pbf.stat().st_size, "sha256": sha256_file(pbf)},
                   "dem": {"path": DEM_REL, "bytes": (ROOT / DEM_REL).stat().st_size, "sha256": sha256_file(ROOT / DEM_REL)}},
        "sources": {"openstreetmap": {"snapshot": SNAP_DATE, "url": "https://download.bbbike.org/osm/bbbike/Moscow/Moscow.osm.pbf",
                                       "version": "BBBike Moscow city extract, OSM timestamp 2026-12-19T00:00:00Z",
                                       "sha256": "sha256:" + sha256_file(pbf), "licence": "ODbL 1.0"}},
        "tiles": ordered_tiles,
        "counts": counts,
        "hash": {"algorithm": "sha256", "value": canon},
        "contentHash": canon,
        "loader": {"path": "src/world/enrichment.ts", "version": "2.0.0", "format": "D18 sidecar: index-aligned items[] with prov per non-null factual field", "note": "versioned lazy loader; baseline tiles unchanged"},
        "rebuild": {"command": ".venv/bin/python tools/geo/enrich/build_export_v2.py --out data/enrichment/export/v2",
                    "cwd": ".", "deterministic": True, "note": "D20 must execute twice and compare canonical hash"},
        "summary": "data/enrichment/enrichment_summary.json",
        "sourceRegister": "data/enrichment/source_register.json",
        "provenance": "per-building prov inside every items[] entry; no separate sidecar needed",
        "documents": ["docs/data/DATA_ENRICHMENT.md", "docs/data/DATA_GATE.md", "docs/data/ENRICHMENT_SCHEMA_V2.md"],
        "limitations": ["OSM tags are source-reported, not surveyed; levels-derived heights are derived; archetype is inferred; no external registry attributes integrated.",
                        "Baseline public/world is untouched; this is a staged sidecar."],
    }
    # record summary hash in manifest after summary exists (manifest excluded from canonical)
    if not args.no_write_tiles:
        (out_dir / "manifest.json").write_text(json.dumps(manifest, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")
    print("[export] manifest coverage", dict(group_counts), file=sys.stderr)
    print("[export] DONE", canon, "in %.1fs" % (time.time() - t0), flush=True)


if __name__ == "__main__":
    main()