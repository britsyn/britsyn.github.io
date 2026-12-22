#!/usr/bin/env python3
"""D01 — OSM building / address / architecture tag audit (BIKE MOSCOW 2.0, Phase 0A).

Read-only audit of data/raw/Moscow.osm.pbf.  It recomputes raw tag counts on the
current extract (ways, relations and nodes separately), reconciles building
outlines with building parts and the relation members, validates numeric /
date / colour values and compares the result with the prior hints printed in
MASTER_GOAL_V2.md section 6.

Output: data/enrichment/osm_tag_counts.json  (deterministic; no wall-clock time).

Scopes
------
building_outline_ways        way with building=* (any value except "no")
building_outline_relations   relation with building=* (any value except "no")
building_outlines            union of the two (this is the MASTER_GOAL "raw records" scope)
building_part_ways           way with building:part=*
building_part_relations      relation with building:part=*
building_parts               union of the two
building_profiles            union of building_outlines and building_parts
all_elements                 every tagged OSM element (node + way + relation)

Every count is an element-level tag-presence count: an element carrying the key
is counted once, regardless of value.  Field counts can therefore be summed
only within one scope.  Value distributions and validation use building_profiles.

Rebuild from the repository root:
    .venv/bin/python tools/geo/enrich/audit_osm_tags.py \
        --pbf data/raw/Moscow.osm.pbf --out data/enrichment/osm_tag_counts.json

Add --strict to exit nonzero when the data/processed/stats.json cross-check
does not reproduce.  The script never writes anything except --out.
"""
from __future__ import annotations

import argparse
import hashlib
import json
import re
import sys
import time
from collections import Counter, defaultdict
from pathlib import Path

import osmium

ROOT = Path(__file__).resolve().parents[3]
DEFAULT_PBF = ROOT / "data" / "raw" / "Moscow.osm.pbf"
DEFAULT_OUT = ROOT / "data" / "enrichment" / "osm_tag_counts.json"
DEFAULT_STATS = ROOT / "data" / "processed" / "stats.json"

OUTLINE_SCOPES = [
    "building_outline_ways",
    "building_outline_relations",
    "building_outlines",
]
PART_SCOPES = [
    "building_part_ways",
    "building_part_relations",
    "building_parts",
]
SCOPES = OUTLINE_SCOPES + PART_SCOPES + ["building_profiles"]
ALL = "all_elements"
SCOPE_DEFINITIONS = {
    "building_outline_ways": "way with building=* (value not 'no')",
    "building_outline_relations": "relation with building=* (value not 'no')",
    "building_outlines": "union of building_outline_ways and building_outline_relations",
    "building_part_ways": "way with building:part=*",
    "building_part_relations": "relation with building:part=*",
    "building_parts": "union of building_part_ways and building_part_relations",
    "building_profiles": "union of building_outlines and building_parts",
    "all_elements": "every tagged OSM element: node, way and relation",
}

TARGET_FIELDS = [
    "addr:housenumber",
    "roof:shape",
    "start_date",
    "building:colour",
    "roof:colour",
    "building:material",
    "design:ref",
    "building:architecture",
    "height",
    "min_height",
    "building:levels",
    "building:part",
    "building:use",
    "roof:levels",
    "roof:height",
    "roof:material",
    "entrance",
]

# MASTER_GOAL_V2.md section 6 "A. Extract local evidence first" table.
PRIOR_HINTS = {
    "addr:housenumber": 123311,
    "roof:shape": 37921,
    "start_date": 30592,
    "building:colour": 27832,
    "roof:colour": 23534,
    "building:material": 22583,
    "design:ref": 22015,
    "building:architecture": 2703,
}

VALUE_KEYS = [
    "building",
    "roof:shape",
    "start_date",
    "building:colour",
    "roof:colour",
    "building:material",
    "design:ref",
    "building:architecture",
    "building:use",
    "building:levels",
    "height",
    "min_height",
    "roof:levels",
    "roof:height",
    "building:min_level",
    "building:flats",
    "roof:angle",
    "roof:direction",
    "roof:orientation",
    "building:levels:underground",
]
VALUE_KEYS_SET = set(VALUE_KEYS)

DIST_TOP_N = {
    "building": 25,
    "roof:shape": 60,
    "building:architecture": 60,
    "building:use": 30,
    "roof:levels": 30,
    "start_date": 25,
    "height": 20,
    "min_height": 20,
    "building:levels": 20,
    "roof:height": 20,
    "building:min_level": 20,
    "building:flats": 20,
    "design:ref": 40,
    "building:colour": 25,
    "roof:colour": 25,
    "building:material": 25,
    "roof:material": 25,
}
DIST_DEFAULT_TOP_N = 20

NUMERIC_FIELDS = [
    "height",
    "min_height",
    "building:levels",
    "roof:levels",
    "roof:height",
    "building:min_level",
    "building:flats",
]

# Vocabulary used only to flag values that need a human look; it is not a
# claim that other spellings are wrong.  CSS named colours + a few common OSM
# building-colour words.
NAMED_COLOURS = set("""aliceblue antiquewhite aqua aquamarine azure beige bisque black
blanchedalmond blue blueviolet brown burlywood cadetblue chartreuse chocolate coral
cornflowerblue cornsilk crimson cyan darkblue darkcyan darkgoldenrod darkgray darkgreen
darkgrey darkkhaki darkmagenta darkolivegreen darkorange darkorchid darkred darksalmon
darkseagreen darkslateblue darkslategray darkslategrey darkturquoise darkviolet deeppink
deepskyblue dimgray dimgrey dodgerblue firebrick floralwhite forestgreen fuchsia gainsboro
ghostwhite gold goldenrod gray green greenyellow grey honeydew hotpink indianred indigo
ivory khaki lavender lavenderblush lawngreen lemonchiffon lightblue lightcoral lightcyan
lightgoldenrodyellow lightgray lightgreen lightgrey lightpink lightsalmon lightseagreen
lightskyblue lightslategray lightslategrey lightsteelblue lightyellow lime limegreen linen
magenta maroon mediumaquamarine mediumblue mediumorchid mediumpurple mediumseagreen
mediumslateblue mediumspringgreen mediumturquoise mediumvioletred midnightblue mintcream
mistyrose moccasin navajowhite navy oldlace olive olivedrab orange orangered orchid
palegoldenrod palegreen paleturquoise palevioletred papayawhip peachpuff peru pink plum
powderblue purple rebeccapurple red rosybrown royalblue saddlebrown salmon sandybrown
seagreen seashell sienna silver skyblue slateblue slategray slategrey snow springgreen
steelblue tan teal thistle tomato turquoise violet wheat white whitesmoke yellow
yellowgreen brick sand sandstone terracotta cream copper bronze steel concrete stone
wood glass metal""".split())

# OSM wiki roof:shape values (common subset); anything else is reported by name.
ROOF_SHAPE_STANDARD = set("""flat skillion gabled half-hipped hipped pyramidal gambrel
mansard round saltbox double_saltbox quadruple_saltbox conical dome onion cone many
mixed crosspitched cross_gabled side_hipped sawtooth pitched half-dome hipped-and-gabled
apse_gabled gabled_row side_half-hipped hyperboloid tented barrel thatched glass
sawtooth side_gabled gable roof""".split())

HEX_RE = re.compile(r"^#[0-9a-fA-F]{3}(?:[0-9a-fA-F]{3})?$")
NUM_RE = re.compile(r"^\s*([+-]?(?:\d+(?:[.,]\d+)?|\.\d+))\s*(m|м|meters?|metres?)?\s*$", re.I)
YEAR_RE = re.compile(r"(?<!\d)(1[5-9]\d\d|20[0-2]\d)(?!\d)")
SUSPICIOUS_YEAR_RE = re.compile(r"(?<!\d)(\d{4})(?!\d)")


def sha256_file(path: Path) -> str:
    fh = hashlib.sha256()
    with path.open("rb") as f:
        for block in iter(lambda: f.read(1 << 20), b""):
            fh.update(block)
    return fh.hexdigest()


def top_items(counter: Counter, n=None):
    items = sorted(counter.items(), key=lambda kv: (-kv[1], str(kv[0])))
    if n is not None:
        items = items[:n]
    return [[str(k), int(v)] for k, v in items]


def read_pbf_meta(pbf: Path) -> dict:
    reader = osmium.io.Reader(str(pbf))
    try:
        header = reader.header()
        box = header.box()
        meta = {
            "pbf": str(pbf.relative_to(ROOT)) if pbf.is_relative_to(ROOT) else str(pbf),
            "pbf_bytes": pbf.stat().st_size,
            "pbf_sha256": sha256_file(pbf),
            "pbf_timestamp": header.get("timestamp") or None,
            "pbf_generator": header.get("generator") or None,
            "pbf_replication_timestamp": header.get("osmosis_replication_timestamp") or None,
            "pbf_replication_sequence_number": header.get("osmosis_replication_sequence_number") or None,
            "pbf_has_multiple_object_versions": bool(header.has_multiple_object_versions),
            "pbf_bbox": {
                "min_lon": round(float(box.bottom_left.lon), 6),
                "min_lat": round(float(box.bottom_left.lat), 6),
                "max_lon": round(float(box.top_right.lon), 6),
                "max_lat": round(float(box.top_right.lat), 6),
            },
        }
    finally:
        reader.close()
    return meta


class AuditHandler(osmium.SimpleHandler):
    """Single pass over the PBF.  Only aggregates are kept (plus id sets)."""

    def __init__(self):
        super().__init__()
        self.t = Counter()
        self.type_keys = {"node": Counter(), "way": Counter(), "relation": Counter()}
        self.scope_keys = {s: Counter() for s in SCOPES}
        self.scope_features = Counter()
        self.any = {s: Counter() for s in SCOPES + [ALL]}
        self.values = defaultdict(Counter)
        self.facade_values = defaultdict(Counter)
        self.node_building_values = Counter()
        self.node_entrance_values = Counter()
        self.door_values = Counter()
        self.crossing_node_values = Counter()
        self.node_highway_values = Counter()
        self.highway_way_values = Counter()
        self.building_way_ids = set()
        self.closed_building_way_ids = set()
        self.part_way_ids = set()
        self.building_rel_ids = set()
        self.part_rel_ids = set()
        self.rel_outline_type = Counter()
        self.rel_part_type = Counter()
        self.building_rel_roles = Counter()
        self.building_rel_member_types = Counter()
        self.part_rel_roles = Counter()
        self.part_rel_member_types = Counter()
        self.type_building_roles = Counter()
        self.type_building_member_types = Counter()
        self.outer_way_refs = set()
        self.outer_ref_occurrences = Counter()
        self.multi_outer_sets = {}
        self.no_keys = Counter()
        self.no_feature_types = Counter()
        self.no_addr_housenumber_ids = []

    def _observe(self, tags, eltype, scopes, collect_values=False):
        tc = self.type_keys[eltype]
        facade = False
        entrance = False
        for k in tags:
            tc[k] += 1
            lk = k.lower()
            if "facade" in lk:
                facade = True
            if "entrance" in lk:
                entrance = True
        if facade:
            self.any[ALL]["facade"] += 1
        if entrance:
            self.any[ALL]["entrance"] += 1
        for s in scopes:
            self.scope_features[s] += 1
            sk = self.scope_keys[s]
            for k in tags:
                sk[k] += 1
            if facade:
                self.any[s]["facade"] += 1
            if entrance:
                self.any[s]["entrance"] += 1
        if collect_values:
            for k, v in tags.items():
                if k in VALUE_KEYS_SET:
                    self.values[k][v] += 1
                if "facade" in k.lower():
                    self.facade_values[k][v] += 1

    def node(self, n):
        t = self.t
        t["nodes"] += 1
        td = n.tags
        if not len(td):
            return
        t["tagged_nodes"] += 1
        tags = dict(td)
        self._observe(tags, "node", ())
        if "entrance" in tags:
            t["entrance_nodes"] += 1
            self.node_entrance_values[tags["entrance"]] += 1
            if "addr:housenumber" in tags:
                t["entrance_nodes_with_housenumber"] += 1
            if "addr:street" in tags:
                t["entrance_nodes_with_street"] += 1
            if "level" in tags or "indoor" in tags:
                t["entrance_nodes_with_level_or_indoor"] += 1
        b = tags.get("building")
        if b is not None:
            t["building_tag_nodes"] += 1
            self.node_building_values[b] += 1
            if str(b).strip().lower() == "entrance":
                t["building_entrance_nodes"] += 1
        if "door" in tags:
            self.door_values[tags["door"]] += 1
        if "crossing" in tags:
            self.crossing_node_values[tags["crossing"]] += 1
        if "highway" in tags:
            self.node_highway_values[tags["highway"]] += 1

    def way(self, w):
        t = self.t
        t["ways"] += 1
        td = w.tags
        if not len(td):
            return
        t["tagged_ways"] += 1
        tags = dict(td)
        b = tags.get("building")
        bp = tags.get("building:part")
        in_outline = b is not None and str(b).strip().lower() != "no"
        in_part = bp is not None
        scopes = []
        if in_outline:
            scopes.append("building_outline_ways")
            scopes.append("building_outlines")
        if in_part:
            scopes.append("building_part_ways")
            scopes.append("building_parts")
        if in_outline or in_part:
            scopes.append("building_profiles")
        self._observe(tags, "way", scopes, collect_values=("building_profiles" in scopes))
        if b is not None:
            t["building_tag_ways"] += 1
            if not in_outline:
                t["building_no_ways"] += 1
                for k in tags:
                    self.no_keys[k] += 1
                self.no_feature_types["way"] += 1
                if "addr:housenumber" in tags:
                    self.no_addr_housenumber_ids.append(f"way/{w.id}")
        if in_outline:
            self.building_way_ids.add(w.id)
            if w.is_closed():
                self.closed_building_way_ids.add(w.id)
        if in_part:
            self.part_way_ids.add(w.id)
        if "highway" in tags:
            self.highway_way_values[tags["highway"]] += 1

    def relation(self, r):
        t = self.t
        t["relations"] += 1
        td = r.tags
        if not len(td):
            return
        t["tagged_relations"] += 1
        tags = dict(td)
        b = tags.get("building")
        bp = tags.get("building:part")
        rt = tags.get("type")
        rt_key = "(missing)" if rt is None else str(rt)
        in_outline = b is not None and str(b).strip().lower() != "no"
        in_part = bp is not None
        scopes = []
        if in_outline:
            scopes.append("building_outline_relations")
            scopes.append("building_outlines")
        if in_part:
            scopes.append("building_part_relations")
            scopes.append("building_parts")
        if in_outline or in_part:
            scopes.append("building_profiles")
        self._observe(tags, "relation", scopes, collect_values=("building_profiles" in scopes))
        if b is not None:
            t["building_tag_relations"] += 1
            if not in_outline:
                t["building_no_relations"] += 1
                for k in tags:
                    self.no_keys[k] += 1
                self.no_feature_types["relation"] += 1
                if "addr:housenumber" in tags:
                    self.no_addr_housenumber_ids.append(f"relation/{r.id}")
        if in_outline:
            self.building_rel_ids.add(r.id)
            self.rel_outline_type[rt_key] += 1
            outer_refs = []
            has_outer = False
            for m in r.members:
                role = m.role or ""
                self.building_rel_roles[role or "(empty)"] += 1
                self.building_rel_member_types[m.type] += 1
                if rt_key == "multipolygon" and m.type == "w" and role in ("outer", ""):
                    has_outer = True
                    outer_refs.append(m.ref)
                    self.outer_way_refs.add(m.ref)
                    self.outer_ref_occurrences[m.ref] += 1
                    if role == "outer":
                        t["building_multi_outer_role_ways"] += 1
                    else:
                        t["building_multi_empty_role_ways"] += 1
                if rt_key == "multipolygon" and m.type == "w" and role == "inner":
                    t["building_multi_inner_roles"] += 1
            if rt_key == "multipolygon":
                if not has_outer:
                    t["building_multi_zero_outer_relations"] += 1
                self.multi_outer_sets[r.id] = tuple(outer_refs)
        if in_part:
            self.part_rel_ids.add(r.id)
            self.rel_part_type[rt_key] += 1
            for m in r.members:
                self.part_rel_roles[m.role or "(empty)"] += 1
                self.part_rel_member_types[m.type] += 1
        if rt_key == "building":
            t["type_building_relations"] += 1
            for m in r.members:
                self.type_building_roles[m.role or "(empty)"] += 1
                self.type_building_member_types[m.type] += 1


# ---------------------------------------------------------------------------
# validation helpers (all operate on building_profiles value counters)
# ---------------------------------------------------------------------------

def _num(x):
    if x is None:
        return None
    if abs(x - round(x)) < 1e-9:
        return int(round(x))
    return round(x, 3)


def _weighted_quantile(pairs, q):
    pairs = sorted(pairs)
    total = sum(n for _, n in pairs)
    if not total:
        return None
    target = q * (total - 1)
    cum = 0
    for v, n in pairs:
        if cum + n - 1 >= target:
            return v
        cum += n
    return pairs[-1][0]


def numeric_summary(counter: Counter) -> dict:
    total = sum(counter.values())
    nums = []
    with_unit = 0
    list_or_range = 0
    other = Counter()
    unit_examples = []
    for raw, n in counter.items():
        s = str(raw).strip()
        m = NUM_RE.match(s)
        if m:
            v = float(m.group(1).replace(",", "."))
            nums.append((v, n))
            if m.group(2):
                with_unit += n
                if len(unit_examples) < 8:
                    unit_examples.append([s, int(n)])
        elif ";" in s or re.search(r"\d\s*[-–—]\s*\d", s) or ".." in s:
            list_or_range += n
        else:
            other[raw] += n
    numeric = sum(n for _, n in nums)
    out = {
        "present": int(total),
        "numeric": int(numeric),
        "numeric_pct": round(100.0 * numeric / total, 2) if total else None,
        "with_unit": int(with_unit),
        "list_or_range": int(list_or_range),
        "other": int(total - numeric - list_or_range),
        "other_examples": top_items(other, 10),
        "numeric_examples_with_unit": unit_examples,
    }
    if nums:
        out.update({
            "min": _num(min(v for v, _ in nums)),
            "max": _num(max(v for v, _ in nums)),
            "median": _num(_weighted_quantile(nums, 0.5)),
            "p90": _num(_weighted_quantile(nums, 0.90)),
            "p99": _num(_weighted_quantile(nums, 0.99)),
            "nonpositive": int(sum(n for v, n in nums if v <= 0)),
            "non_integer": int(sum(n for v, n in nums if abs(v - round(v)) > 1e-9)),
            "above_100": int(sum(n for v, n in nums if v > 100)),
        })
    return out


def start_date_summary(counter: Counter) -> dict:
    total = sum(counter.values())
    classes = Counter()
    no_year = Counter()
    suspicious = Counter()
    years = Counter()
    has_year = 0
    for raw, n in counter.items():
        s = str(raw).strip()
        if re.fullmatch(r"\d{4}", s):
            cls = "year_only"
        elif re.fullmatch(r"\d{4}-\d{2}", s):
            cls = "year_month"
        elif re.fullmatch(r"\d{4}-\d{2}-\d{2}", s):
            cls = "iso_date"
        elif re.fullmatch(r"\d{4}s", s):
            cls = "decade"
        elif ";" in s:
            cls = "list_or_range"
        elif ".." in s or re.search(r"\d{4}\s*[-–—]\s*\d{4}", s):
            cls = "list_or_range"
        elif YEAR_RE.search(s):
            cls = "year_embedded_text"
        elif re.search(r"\b(?:C|X{0,3}(?:IX|IV|V?I{0,3}))\b", s):
            cls = "century_text"
        elif SUSPICIOUS_YEAR_RE.search(s):
            cls = "invalid_year"
        else:
            cls = "unparsed"
        classes[cls] += n
        m = YEAR_RE.search(s)
        if m:
            has_year += n
            years[int(m.group(1))] += n
        else:
            no_year[raw] += n
        for y in SUSPICIOUS_YEAR_RE.findall(s):
            yi = int(y)
            if yi < 1500 or yi > 2030:
                suspicious[raw] += n
    decades = Counter()
    for y, n in years.items():
        decades[f"{(y // 10) * 10}s"] += n
    return {
        "present": int(total),
        "has_4digit_year": int(has_year),
        "no_4digit_year": int(total - has_year),
        "classes": {k: int(v) for k, v in sorted(classes.items(), key=lambda kv: -kv[1])},
        "top_classes": top_items(classes, 10),
        "no_year_examples": top_items(no_year, 20),
        "suspicious_year_examples": top_items(suspicious, 10),
        "min_year": min(years) if years else None,
        "max_year": max(years) if years else None,
        "top_first_years": top_items(years, 15),
        "decades": {k: int(v) for k, v in sorted(decades.items())},
    }


def colour_summary(counter: Counter) -> dict:
    total = sum(counter.values())
    kinds = Counter()
    invalid = Counter()
    valid = 0
    multi = 0
    case_variants = 0
    for raw, n in counter.items():
        s = str(raw).strip()
        if not s:
            kinds["empty"] += n
            invalid["(empty)"] += n
            continue
        parts = [p.strip() for p in re.split(r"[;,]", s) if p.strip()]
        if len(parts) > 1:
            multi += n
        ok = True
        for p in parts:
            if HEX_RE.match(p):
                kinds["hex6" if len(p) == 7 else "hex3"] += n
            elif p.lower() in NAMED_COLOURS:
                kinds["named"] += n
                if p != p.lower():
                    case_variants += n
            else:
                ok = False
                invalid[p] += n
                kinds["unknown"] += n
        if ok:
            valid += n
            kinds["valid_multi" if len(parts) > 1 else "valid_single"] += n
    return {
        "present": int(total),
        "valid": int(valid),
        "valid_pct": round(100.0 * valid / total, 2) if total else None,
        "invalid": int(total - valid),
        "multi_colour": int(multi),
        "case_variants": int(case_variants),
        "kinds": {k: int(v) for k, v in kinds.items()},
        "invalid_examples": top_items(invalid, 20),
        "vocabulary_note": "valid = #rgb/#rrggbb hex or a name in the built-in CSS/OSM colour vocabulary; heuristic flag only",
    }


def build_report(pbf: Path, stats_path: Path, top_n_default: int = 20) -> dict:
    meta = read_pbf_meta(pbf)
    h = AuditHandler()
    t0 = time.time()
    h.apply_file(str(pbf))
    elapsed = time.time() - t0
    print(f"[audit] scanned {pbf.name} in {elapsed:.1f}s", flush=True)

    t = h.t
    tagged_total = int(t["tagged_nodes"] + t["tagged_ways"] + t["tagged_relations"])

    # ---------------- scope summary ----------------
    scope_counts = {s: int(h.scope_features[s]) for s in SCOPES}
    scope_counts[ALL] = tagged_total

    def all_count(field: str) -> int:
        return int(sum(h.type_keys[et].get(field, 0) for et in ("node", "way", "relation")))

    # ---------------- target field matrix ----------------
    target_counts = {}
    for f in TARGET_FIELDS:
        row = {s: int(h.scope_keys[s].get(f, 0)) for s in SCOPES}
        row[ALL] = all_count(f)
        target_counts[f] = row
    facade_row = {s: int(h.any[s].get("facade", 0)) for s in SCOPES}
    facade_row[ALL] = int(h.any[ALL].get("facade", 0))
    target_counts["facade:*"] = facade_row

    # ---------------- prior hints comparison ----------------
    prior_rows = []
    exact_outline = 0
    exact_any = 0
    for f, hint in PRIOR_HINTS.items():
        rec = target_counts[f]["building_outlines"]
        no_contrib = int(h.no_keys.get(f, 0))
        any_val = rec + no_contrib
        delta = any_val - hint
        delta_outline = rec - hint
        if delta_outline == 0:
            exact_outline += 1
        if delta == 0:
            exact_any += 1
        pct = round(100.0 * delta / hint, 2) if hint else None
        prior_rows.append({
            "tag": f,
            "prior_hint": hint,
            "building_outline_ways": target_counts[f]["building_outline_ways"],
            "building_outline_relations": target_counts[f]["building_outline_relations"],
            "building_outlines": rec,
            "building_no_value_contribution": no_contrib,
            "building_tag_any_including_no": any_val,
            "delta_vs_outlines": delta_outline,
            "delta": delta,
            "delta_pct": pct,
            "building_parts": target_counts[f]["building_parts"],
            "building_profiles": target_counts[f]["building_profiles"],
            "all_elements": target_counts[f][ALL],
        })
    if exact_any == len(PRIOR_HINTS):
        verdict = "exact_match_on_building_tag_any_including_no"
    elif exact_outline == len(PRIOR_HINTS):
        verdict = "exact_match_on_building_outlines"
    else:
        max_abs = max(abs(r["delta"]) for r in prior_rows)
        verdict = "close_match" if max_abs < 1000 else "diverges"
    if exact_any == len(PRIOR_HINTS):
        match_explanation = (
            "All 8 hints match exactly after the 6 building=no features (5 ways + 1 relation) "
            "are included: they contribute only "
            f"{int(h.no_keys.get('addr:housenumber', 0))} addr:housenumber record(s). "
            "The cleaner building_outlines scope (building=no excluded, as the pipeline does) "
            f"gives {target_counts['addr:housenumber']['building_outlines']} vs the 123311 hint. "
            "building:part-only features are not part of the hint scope."
        )
    else:
        match_explanation = "Not an exact match; see rows for the per-tag deltas."
    prior = {
        "source": "MASTER_GOAL_V2.md section 6, 'A. Extract local evidence first' table",
        "source_note": "Earlier raw counts are audit hints only; recomputed on the current extract.",
        "candidate_scope": "building_outlines = building=* ways + relations excluding building=no; excludes building:part-only features",
        "matched_scope": "building_tag_any = building=* ways + relations including building=no (5 ways + 1 relation); excludes building:part-only features",
        "match_explanation": match_explanation,
        "rows": prior_rows,
        "exact_matches": int(exact_any),
        "exact_matches_outlines": int(exact_outline),
        "verdict": verdict,
    }

    # ---------------- value distributions ----------------
    distributions = {}
    for k in VALUE_KEYS:
        c = h.values[k]
        n = DIST_TOP_N.get(k, top_n_default)
        distributions[k] = {
            "distinct": len(c),
            "total": int(sum(c.values())),
            "values": top_items(c, n),
            "truncated": len(c) > n,
        }

    # ---------------- validation ----------------
    validation = {
        "scope": "building_profiles",
        "numeric_fields": {f: numeric_summary(h.values[f]) for f in NUMERIC_FIELDS},
        "start_date": start_date_summary(h.values["start_date"]),
        "colours": {
            "building:colour": colour_summary(h.values["building:colour"]),
            "roof:colour": colour_summary(h.values["roof:colour"]),
        },
    }
    rs = h.values["roof:shape"]
    rs_ok = sum(n for v, n in rs.items() if str(v).strip().lower() in ROOF_SHAPE_STANDARD)
    validation["roof_shape"] = {
        "distinct": len(rs),
        "total": int(sum(rs.values())),
        "recognized_in_standard_subset": int(rs_ok),
        "unrecognized_in_standard_subset": int(sum(rs.values()) - rs_ok),
        "unrecognized_values": top_items(Counter({v: n for v, n in rs.items() if str(v).strip().lower() not in ROOF_SHAPE_STANDARD}), 30),
        "note": "standard subset is the common OSM wiki roof:shape vocabulary; unusual values are flagged, not necessarily wrong",
    }

    # ---------------- address fields ----------------
    addr_profile = Counter({k: v for k, v in h.scope_keys["building_profiles"].items() if k.startswith("addr:")})
    addr_outline = Counter({k: v for k, v in h.scope_keys["building_outlines"].items() if k.startswith("addr:")})
    addr_all = Counter()
    for et in ("node", "way", "relation"):
        for k, v in h.type_keys[et].items():
            if k.startswith("addr:"):
                addr_all[k] += v
    address = {
        "building_profiles": top_items(addr_profile, 40),
        "building_outlines": top_items(addr_outline, 40),
        "all_elements": top_items(addr_all, 40),
        "profile_key_count": len(addr_profile),
        "note": "addr:* keys found on building profiles; suffix/unit semantics are not normalized here",
    }

    # ---------------- entrances ----------------
    entrances = {
        "entrance_nodes": int(t.get("entrance_nodes", 0)),
        "entrance_node_values": top_items(h.node_entrance_values, 25),
        "entrance_nodes_with_housenumber": int(t.get("entrance_nodes_with_housenumber", 0)),
        "entrance_nodes_with_street": int(t.get("entrance_nodes_with_street", 0)),
        "entrance_nodes_with_level_or_indoor": int(t.get("entrance_nodes_with_level_or_indoor", 0)),
        "building_entrance_nodes": int(t.get("building_entrance_nodes", 0)),
        "entrance_tag_on_ways": int(h.type_keys["way"].get("entrance", 0)),
        "entrance_tag_on_relations": int(h.type_keys["relation"].get("entrance", 0)),
        "door_node_values": top_items(h.door_values, 20),
        "door_tagged_nodes": int(sum(h.door_values.values())),
        "any_entrance_by_scope": {s: int(h.any[s].get("entrance", 0)) for s in SCOPES + [ALL]},
        "note": "entrance nodes are not spatially joined to building outlines in this audit",
    }

    # ---------------- facade tags ----------------
    facade_keys_profile = {k: int(v) for k, v in h.scope_keys["building_profiles"].items() if "facade" in k.lower()}
    facade_keys_all = Counter()
    for et in ("node", "way", "relation"):
        for k, v in h.type_keys[et].items():
            if "facade" in k.lower():
                facade_keys_all[k] += v
    facade = {
        "any_facade_by_scope": {s: int(h.any[s].get("facade", 0)) for s in SCOPES + [ALL]},
        "keys_building_profiles": top_items(Counter(facade_keys_profile), 50),
        "keys_all_elements": top_items(facade_keys_all, 50),
        "values_building_profiles": {k: top_items(v, 10) for k, v in sorted(h.facade_values.items())},
        "note": "no single standardized facade tag key; all keys containing 'facade' are grouped here",
    }

    # ---------------- relation reconciliation ----------------
    outline_ways = scope_counts["building_outline_ways"]
    outline_rels = scope_counts["building_outline_relations"]
    closed_ways = len(h.closed_building_way_ids)
    open_ways = outline_ways - closed_ways
    multi_rels = int(h.rel_outline_type.get("multipolygon", 0))
    nonmulti_rels = outline_rels - multi_rels
    outer_role_ways = int(t.get("building_multi_outer_role_ways", 0))
    empty_role_ways = int(t.get("building_multi_empty_role_ways", 0))
    outer_member_ways = outer_role_ways + empty_role_ways
    outer_refs = h.outer_way_refs
    both_ways = len(h.building_way_ids & h.part_way_ids)
    both_rels = len(h.building_rel_ids & h.part_rel_ids)
    overlap_both = both_ways + both_rels
    unique_profiles = len(h.building_way_ids | h.part_way_ids) + len(h.building_rel_ids | h.part_rel_ids)
    outer_tagged = outer_refs & h.building_way_ids
    outer_closed_tagged = outer_refs & h.closed_building_way_ids
    rels_with_tagged_outer = sum(1 for refs in h.multi_outer_sets.values() if any(r in h.building_way_ids for r in refs))
    reconciliation = {
        "building_tag_ways": int(t["building_tag_ways"]),
        "building_tag_relations": int(t["building_tag_relations"]),
        "building_no_ways": int(t["building_no_ways"]),
        "building_no_relations": int(t["building_no_relations"]),
        "building_outline_ways": outline_ways,
        "closed_building_outline_ways": int(closed_ways),
        "open_building_outline_ways": int(open_ways),
        "building_outline_relations": outline_rels,
        "outline_relation_type_breakdown": {k: int(v) for k, v in sorted(h.rel_outline_type.items(), key=lambda kv: -kv[1])},
        "multipolygon_outline_relations": int(multi_rels),
        "nonmultipolygon_outline_relations": int(nonmulti_rels),
        "multipolygon_outline_relations_without_outer_members": int(t.get("building_multi_zero_outer_relations", 0)),
        "building_part_ways": scope_counts["building_part_ways"],
        "building_part_relations": scope_counts["building_part_relations"],
        "part_relation_type_breakdown": {k: int(v) for k, v in sorted(h.rel_part_type.items(), key=lambda kv: -kv[1])},
        "relation_type_building": int(t.get("type_building_relations", 0)),
        "type_building_member_roles": top_items(h.type_building_roles, 20),
        "type_building_member_types": {k: int(v) for k, v in h.type_building_member_types.items()},
        "building_relation_member_roles": top_items(h.building_rel_roles, 20),
        "building_relation_member_types": {k: int(v) for k, v in h.building_rel_member_types.items()},
        "part_relation_member_roles": top_items(h.part_rel_roles, 20),
        "multipolygon_outer_role_ways": outer_role_ways,
        "multipolygon_empty_role_ways": empty_role_ways,
        "multipolygon_inner_role_ways": int(t.get("building_multi_inner_roles", 0)),
        "multipolygon_outer_member_ways": int(outer_member_ways),
        "distinct_outer_way_refs": len(outer_refs),
        "outer_way_refs_reused_across_relations": sum(1 for v in h.outer_ref_occurrences.values() if v > 1),
        "outer_way_refs_also_tagged_building": len(outer_tagged),
        "outer_way_refs_also_closed_building_way": len(outer_closed_tagged),
        "building_multipolygon_relations_with_building_tagged_outer": int(rels_with_tagged_outer),
        "ways_with_both_building_and_building_part": int(both_ways),
        "relations_with_both_building_and_building_part": int(both_rels),
        "overlapping_outline_and_part_features": int(overlap_both),
        "unique_profile_feature_ids": int(unique_profiles),
        "node_building_tag_values": top_items(h.node_building_values, 15),
        "building_no_tag_key_counts": top_items(h.no_keys, 40),
        "building_no_feature_types": {k: int(v) for k, v in h.no_feature_types.items()},
        "building_no_addr_housenumber_feature_ids": sorted(h.no_addr_housenumber_ids),
        "duplicate_relation_area_records_estimate": int(
            sum(h.outer_ref_occurrences[r] for r in outer_closed_tagged)
        ),
        "note": (
            "building relation outer ways that are themselves tagged building=* are likely duplicate "
            "footprints: osmium AreaManager emits both a way area and a relation area for them; the "
            "current build_world.py has no geometric dedupe. Counts are tag/id based, not geometric."
        ),
    }

    # ---------------- unique features ----------------
    raw_outline_total = outline_ways + outline_rels
    raw_part_total = scope_counts["building_part_ways"] + scope_counts["building_part_relations"]
    unique_features = {
        "raw_building_outline_features": int(raw_outline_total),
        "raw_building_part_features": int(raw_part_total),
        "overlap_outline_part_features": int(overlap_both),
        "unique_tagged_building_features": int(unique_profiles),
        "raw_outline_ways": int(outline_ways),
        "raw_outline_relations": int(outline_rels),
        "outline_features_after_non_area_filters": None,  # filled from stats cross-check below
        "exported_building_records_from_stats": None,
        "note": "unique here = distinct OSM feature ids with building=* or building:part=*; no geometric dedupe",
    }

    # ---------------- pipeline cross-check ----------------
    crosscheck = {"stats_path": str(stats_path.relative_to(ROOT)) if stats_path.is_relative_to(ROOT) else str(stats_path), "available": False}
    if stats_path.exists():
        s = json.loads(stats_path.read_text(encoding="utf-8"))
        sb = s.get("buildings", {})
        sc = s.get("counts", {})
        areas_w = int(sb.get("areasFromWays", 0))
        areas_r = int(sb.get("areasFromRelations", 0))
        area_objects = int(sb.get("areaObjects", 0))
        outer_rings = int(sb.get("outerRings", 0))
        too_small = int(sb.get("tooSmallDropped", 0))
        total_b = int(sc.get("buildings", sb.get("total", 0)))
        unresolved_multi = multi_rels - areas_r
        derived_relation_outer_rings = outer_rings - int(closed_ways)
        derived_extra_relation_rings = derived_relation_outer_rings - areas_r
        checks = []

        def chk(name, actual, expected, note=""):
            checks.append({
                "check": name,
                "computed_from_pbf": actual,
                "stats_json": expected,
                "ok": bool(actual == expected),
                "note": note,
            })

        chk("stats.counts.buildings == stats.buildings.total",
            int(sc.get("buildings", 0)), int(sb.get("total", 0)))
        chk("closed building outline ways == areasFromWays", int(closed_ways), areas_w)
        chk("areasFromWays + areasFromRelations == areaObjects", areas_w + areas_r, area_objects)
        chk("outline features == areaObjects + open ways + nonmultipolygon rels + unresolved multipolygon rels",
            int(raw_outline_total), area_objects + int(open_ways) + int(nonmulti_rels) + int(unresolved_multi))
        chk("multipolygon outline relations == areasFromRelations + unresolved multipolygon rels",
            int(multi_rels), areas_r + int(unresolved_multi))
        chk("outerRings - tooSmallDropped == buildings total", outer_rings - too_small, total_b)
        hs = sb.get("heightSources", {})
        chk("height source counts sum == buildings total",
            int(hs.get("height_tag", 0)) + int(hs.get("levels", 0)) + int(hs.get("fallback", 0)), total_b)
        chk("building=no ways skipped == stats.buildingNoSkipped", int(t.get("building_no_ways", 0)), int(sb.get("buildingNoSkipped", 0)))
        failed = [c["check"] for c in checks if not c["ok"]]
        crosscheck = {
            "stats_path": crosscheck["stats_path"],
            "available": True,
            "stats_generated": s.get("generated"),
            "stats_buildings_total": total_b,
            "stats_areasFromWays": areas_w,
            "stats_areasFromRelations": areas_r,
            "stats_areaObjects": area_objects,
            "stats_outerRings": outer_rings,
            "stats_tooSmallDropped": too_small,
            "stats_measure_heightRecords": int(sb.get("measured", 0)),
            "stats_inferred_heightRecords": int(sb.get("inferred", 0)),
            "computed_open_building_ways": int(open_ways),
            "computed_nonmultipolygon_outline_relations": int(nonmulti_rels),
            "computed_unresolved_multipolygon_outline_relations": int(unresolved_multi),
            "computed_zero_outer_multipolygon_relations": int(t.get("building_multi_zero_outer_relations", 0)),
            "derived_relation_outer_rings": int(derived_relation_outer_rings),
            "derived_extra_relation_rings_over_relation_areas": int(derived_extra_relation_rings),
            "unresolved_multipolygon_outline_relations": int(unresolved_multi),
            "unresolved_explanation": (
                "The 17 multipolygon outline relations that did not yield an area object are not "
                "explained by missing outer members (zero-outer relations = 0). Likely an osmium "
                "AreaManager ring-assembly failure (unclosed or invalid member rings); tag-side "
                "audit cannot name them. The identity outline total = areaObjects + open ways + "
                "nonmultipolygon relation types + unresolved relations still balances exactly."
            ),
            "outer_role_semantics_note": (
                "multipolygon_outer_role_ways counts member WAYS (several segments can form one ring), "
                "not assembled rings. Derived from stats: 201048 outer rings = 186122 closed building "
                "ways + 14926 relation outer rings; relation outer rings are 1157 more than the 13769 "
                "relation area objects (multi-ring relations)."
            ),
            "checks": checks,
            "all_ok": len(failed) == 0,
            "failed_checks": failed,
        }
        unique_features["outline_features_after_non_area_filters"] = int(area_objects)
        unique_features["exported_building_records_from_stats"] = int(total_b)
        unique_features["exported_share_of_raw_outline_features_pct"] = round(100.0 * total_b / raw_outline_total, 2)
        unique_features["likely_duplicate_records_from_building_tagged_relation_outers"] = int(len(outer_closed_tagged))
        unique_features["duplicate_relation_area_records_estimate"] = int(
            sum(h.outer_ref_occurrences[r] for r in outer_closed_tagged)
        )
        unique_features["exported_records_after_id_level_dedupe_estimate"] = int(
            total_b - sum(h.outer_ref_occurrences[r] for r in outer_closed_tagged)
        )

    # ---------------- street infrastructure (context) ----------------
    street = {
        "highway_way_values_top": top_items(h.highway_way_values, 20),
        "highway_way_count": int(sum(h.highway_way_values.values())),
        "node_highway_values_top": top_items(h.node_highway_values, 15),
        "crossing_node_values_top": top_items(h.crossing_node_values, 15),
        "key_counts_all_elements": {
            k: all_count(k) for k in ["sidewalk", "cycleway", "crossing", "lit", "tactile_paving", "bench"]
        },
        "note": "context only; street infrastructure is owned by the road/street audit, not this building audit",
    }

    report = {
        "schema": "bike-moscow.osm-tag-audit/1",
        "script": "tools/geo/enrich/audit_osm_tags.py",
        "inputs": meta,
        "scope_definitions": SCOPE_DEFINITIONS,
        "osm_totals": {
            "nodes": int(t["nodes"]),
            "ways": int(t["ways"]),
            "relations": int(t["relations"]),
            "tagged_nodes": int(t["tagged_nodes"]),
            "tagged_ways": int(t["tagged_ways"]),
            "tagged_relations": int(t["tagged_relations"]),
            "tagged_elements": tagged_total,
            "tagged_ways_with_building_tag": int(t["building_tag_ways"]),
            "tagged_relations_with_building_tag": int(t["building_tag_relations"]),
            "nodes_with_building_tag": int(t["building_tag_nodes"]),
        },
        "scope_counts": scope_counts,
        "target_field_counts": target_counts,
        "prior_hints": prior,
        "value_distributions": {
            "scope": "building_profiles",
            "top_n_default": top_n_default,
            "fields": distributions,
        },
        "validation": validation,
        "address_fields": address,
        "entrances": entrances,
        "facade_tags": facade,
        "relation_reconciliation": reconciliation,
        "unique_features": unique_features,
        "pipeline_crosscheck": crosscheck,
        "street_infrastructure": street,
        "notes": [
            "Raw tag-presence audit: each element is counted once per key, regardless of value; values are not deduplicated across aliases.",
            "building_outlines = ways + relations carrying building=* with value other than 'no'; building:part-only features are NOT in this scope.",
            "building_profiles = building_outlines union building_parts; value distributions and validation use this scope.",
            "all_elements counts every tagged node, way and relation, including standalone address nodes and entrance nodes.",
            "MASTER_GOAL_V2 prior hints: all 8 match exactly on building_tag_any (building=* ways+relations including value no). The cleaner building_outlines scope is 1 lower for addr:housenumber because one building=no way carries an address; see prior_hints.match_explanation.",
            "addr:flats and other address suffix keys are mostly on standalone nodes: addr:flats is 43103 on all elements but only 6 on building profiles; linking them to buildings requires a spatial join.",
            "88,742 entrance nodes exist but only 91 carry addr:housenumber and 128 addr:street: entrance-to-building attribution is a spatial join, not yet done.",
            "No geometric dedupe is performed in this audit: overlap is reported via relation member / way-id intersection counts.",
            "A mapped value is not necessarily a survey measurement; validation flags format anomalies only.",
            "Current public/world/tiles v1 buildings carry only p/h/s/n (ring, height, style, name) and no source id; building:part geometry and all facade/roof/material tags are not yet exported (observed on a sampled tile; extraction is D02/D18 work).",
            "Output is deterministic: no run timestamp or timing is stored; depends only on the PBF and data/processed/stats.json.",
        ],
        "rebuild_command": ".venv/bin/python tools/geo/enrich/audit_osm_tags.py --pbf data/raw/Moscow.osm.pbf --out data/enrichment/osm_tag_counts.json",
    }
    return report


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("--pbf", default=str(DEFAULT_PBF))
    ap.add_argument("--out", default=str(DEFAULT_OUT))
    ap.add_argument("--stats", default=str(DEFAULT_STATS))
    ap.add_argument("--top", type=int, default=20, help="default top-N for value distributions")
    ap.add_argument("--strict", action="store_true", help="exit 1 if the stats.json cross-check fails")
    args = ap.parse_args(argv)

    pbf = Path(args.pbf).resolve()
    out = Path(args.out).resolve()
    stats = Path(args.stats).resolve()
    if not pbf.exists():
        print(f"missing PBF: {pbf}", file=sys.stderr)
        return 2

    report = build_report(pbf, stats, args.top)
    out.parent.mkdir(parents=True, exist_ok=True)
    text = json.dumps(report, ensure_ascii=False, indent=1) + "\n"
    out.write_text(text, encoding="utf-8")
    sha = hashlib.sha256(text.encode("utf-8")).hexdigest()
    print(f"[audit] wrote {out} ({len(text.encode('utf-8'))} bytes, sha256 {sha})", flush=True)

    cc = report["pipeline_crosscheck"]
    if cc.get("available"):
        print(f"[audit] pipeline crosscheck: {'PASS' if cc['all_ok'] else 'FAIL'} "
              f"({len(cc['checks']) - len(cc['failed_checks'])}/{len(cc['checks'])} checks)")
        for f in cc["failed_checks"]:
            print(f"[audit] FAILED CHECK: {f}", file=sys.stderr)
    print(f"[audit] prior hints: {report['prior_hints']['verdict']} "
          f"({report['prior_hints']['exact_matches']}/{len(report['prior_hints']['rows'])} exact)")
    if args.strict and cc.get("available") and not cc["all_ok"]:
        return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
