#!/usr/bin/env python3
"""D06 - address-matching feasibility probe (BIKE MOSCOW 2.0, Phase 0A).

Scans the current Moscow PBF with pyosmium area assembly and measures how far
exact normalized address keys can be matched to OSM building features.

Design guardrail: a candidate is linked to an address only by equality of a
normalized key (street|place + house). Geometry is used for diagnostics of
ambiguous groups only - never as a proximity-only join.

Output: data/enrichment/address_matching_sample.json (counts + real examples).

Run from the repository root:
    .venv/bin/python tools/geo/enrich/address_match_probe.py \
        --pbf data/raw/Moscow.osm.pbf \
        --out data/enrichment/address_matching_sample.json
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

import numpy as np
import osmium

ROOT = Path(__file__).resolve().parents[3]
GEO = ROOT / "tools" / "geo"
if str(GEO) not in sys.path:
    sys.path.insert(0, str(GEO))

from crs import LAT0, LON0, M_PER_DEG_LAT, M_PER_DEG_LON, world_to_lonlat  # noqa: E402

NORM_VERSION = "d06-norm-v1"
ADDR_FIELDS = (
    "addr:housenumber", "addr:street", "addr:place", "addr:city",
    "addr:housenumber2", "addr:street2", "addr:full", "addr:unit",
)
# Fields that define a "building has some address" count.
CORE_ADDR = ("addr:housenumber", "addr:street", "addr:place")


# --------------------------------------------------------------------------
# Normalization (self-contained conservative prototype; D05 is the canonical
# implementation for integration. Documented in docs/data/ADDRESS_MATCHING.md).
# --------------------------------------------------------------------------

# Latin lookalikes commonly typed into Russian house numbers (16 c1 -> 16 s1).
HOUSENUM_HOMOGLYPHS = str.maketrans(
    "abcehkmoptxyABCEHKMOPTXY",
    "авсенкмортухавсенкмортух",
)

HOUSE_VALUE_RE = re.compile(
    r"^(?:\d+[а-я]?(?:[-/][0-9а-я]+)*"
    r"|[а-я](?:\d+[а-я]?)?(?:[-/][0-9а-я]+)*)$"
)
SUFFIX_RE = re.compile(
    r"(?:(?<=^)|(?<=[\s\d]))"
    r"(сооружение|строение|корпус|литера|соор|лит|корп|кор|стр|к|с|л)"
    r"\s*([0-9a-zа-я][0-9a-zа-я/\-]*)"
)
SUFFIX_MAP = {
    "корпус": "к", "корп": "к", "кор": "к",
    "строение": "с", "стр": "с",
    "сооружение": "соор", "соор": "соор",
    "литера": "лит", "лит": "лит", "л": "лит",
    "к": "к", "с": "с",
}
HOUSE_BASE_RE = re.compile(
    r"^(вл|влд|владение|д|дом)?\s*(\d+[а-я]?(?:[-/][0-9а-я]+)*)$"
)

STREET_ABBREV = {
    "ул": "улица", "пр-т": "проспект", "пр-кт": "проспект",
    "пркт": "проспект", "просп": "проспект", "пер": "переулок",
    "наб": "набережная", "б-р": "бульвар", "бул": "бульвар",
    "пл": "площадь", "туп": "тупик", "мкр": "микрорайон",
    "кв-л": "квартал",
}


def _basic_house(raw) -> str:
    """Lower-case, unify Cyrillic/Latin lookalikes, drop punctuation."""
    s = unicodedata.normalize("NFC", str(raw)).strip().lower().replace("ё", "е")
    s = s.replace("–", "-").replace("—", "-").replace("−", "-")
    s = s.translate(HOUSENUM_HOMOGLYPHS)
    s = re.sub(r"[«»\"'()]", " ", s).replace(".", " ")
    return " ".join(s.split())


def _parse_house_core(s: str):
    """Return a canonical house string or None. Input is a basic_house() string."""
    comps = []
    spans = []
    for m in SUFFIX_RE.finditer(s):
        val = m.group(2)
        if not HOUSE_VALUE_RE.match(val):
            continue  # e.g. the "к" inside "квартал4"
        comps.append((SUFFIX_MAP[m.group(1)], val))
        spans.append((m.start(), m.end()))
    left = ""
    pos = 0
    for a, b in spans:
        left += s[pos:a]
        pos = b
    left += s[pos:]
    left = " ".join(re.sub(r"[^0-9а-я/\-\s]", " ", left).split())
    m = HOUSE_BASE_RE.match(left)
    if not m:
        return None
    base = m.group(2)
    if m.group(1) in ("вл", "влд", "владение"):
        base = "вл" + base
    return " ".join([base] + [t + v for t, v in comps])


def parse_house(raw):
    """Return (status, value).

    status "ok"           -> value is the canonical house string
    status "multi"        -> value is a list of canonical house strings
    status "nonstandard"  -> value is None
    """
    s = _basic_house(raw)
    if ";" in s:
        ps = [_parse_house_core(x.strip()) for x in s.split(";") if x.strip()]
        if ps and all(ps):
            return "multi", ps
        return "nonstandard", None
    if "," in s:
        # "10, стр. 1" is a suffix separator; "85А, 85Б" is a list.
        p = _parse_house_core(s.replace(",", " "))
        if p:
            return "ok", p
        ps = [_parse_house_core(x.strip()) for x in s.split(",") if x.strip()]
        if ps and all(ps):
            return "multi", ps
        return "nonstandard", None
    p = _parse_house_core(s)
    if p:
        return "ok", p
    return "nonstandard", None


def _norm_text_base(raw) -> str | None:
    if raw is None:
        return None
    s = unicodedata.normalize("NFC", str(raw)).strip().lower().replace("ё", "е")
    s = s.replace("–", "-").replace("—", "-").replace("−", "-")
    s = re.sub(r"[«»\"'().,;:]", " ", s).replace("№", " ")
    s = re.sub(r"[^0-9a-zа-я\-\s/]", " ", s)
    return " ".join(s.split()) or None


def norm_street(raw) -> str | None:
    """Conservative street normalization: punctuation, case, common abbreviations."""
    if raw is None:
        return None
    s = unicodedata.normalize("NFC", str(raw)).strip().lower().replace("ё", "е")
    s = s.replace("–", "-").replace("—", "-").replace("−", "-")
    s = re.sub(r"[«»\"'().,;:]", " ", s).replace("№", " ")
    toks = [t.strip(".") for t in s.split()]
    toks = [STREET_ABBREV.get(t, t) for t in toks]
    s = " ".join(toks)
    s = re.sub(r"[^0-9a-zа-я\-\s/]", " ", s)
    return " ".join(s.split()) or None


def norm_place(raw) -> str | None:
    return _norm_text_base(raw)


def norm_city(raw) -> str | None:
    return _norm_text_base(raw)


# --------------------------------------------------------------------------
# PBF scan
# --------------------------------------------------------------------------

def sha256_file(path: Path) -> str:
    h = hashlib.sha256()
    with open(path, "rb") as fh:
        for chunk in iter(lambda: fh.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


def read_bbox(pbf: Path):
    reader = osmium.io.Reader(str(pbf))
    try:
        box = reader.header().box()
        return {
            "minLon": float(box.bottom_left.lon),
            "minLat": float(box.bottom_left.lat),
            "maxLon": float(box.top_right.lon),
            "maxLat": float(box.top_right.lat),
        }
    finally:
        reader.close()


def ring_metrics(ring):
    """Outer-ring area (m2) and area-weighted centroid in world metres."""
    n = len(ring)
    if n < 4:
        return None
    lon = np.fromiter((p.lon for p in ring), dtype=np.float64, count=n)
    lat = np.fromiter((p.lat for p in ring), dtype=np.float64, count=n)
    wx = (lon - LON0) * M_PER_DEG_LON
    wz = -(lat - LAT0) * M_PER_DEG_LAT
    x0 = float(wx[0])
    z0 = float(wz[0])
    x = wx - x0
    z = wz - z0
    xn = np.roll(x, -1)
    zn = np.roll(z, -1)
    cross = x * zn - xn * z
    a2 = float(cross.sum())
    if abs(a2) < 1e-6:
        return None
    area = a2 / 2.0
    cx = float(((x + xn) * cross).sum() / (6.0 * area)) + x0
    cz = float(((z + zn) * cross).sum() / (6.0 * area)) + z0
    return abs(area), cx, cz


class ScanHandler(osmium.SimpleHandler):
    """Area-assembled OSM building features (ways + multipolygon relations)."""

    def __init__(self):
        super().__init__()
        self.features = []
        self.skipped = Counter()
        self.parts = Counter()

    def area(self, a):
        t = dict(a.tags)
        if not t:
            return
        bval = t.get("building")
        if bval is not None and str(bval).strip().lower() != "no":
            self._add_building(a, t)
        elif bval is not None:
            self.skipped["buildingNo"] += 1
        if "building:part" in t:
            self.parts["buildingPartTaggedAreas"] += 1
            if "addr:housenumber" in t:
                self.parts["withHousenumber"] += 1
            if any(k in t for k in CORE_ADDR):
                self.parts["withAnyCoreAddress"] += 1

    def _add_building(self, a, t):
        try:
            rings = list(a.outer_rings())
        except Exception:
            self.skipped["outerRingError"] += 1
            return
        if not rings:
            self.skipped["noOuterRings"] += 1
            return
        area_sum = 0.0
        cx_sum = 0.0
        cz_sum = 0.0
        nouter = 0
        for r in rings:
            m = ring_metrics(r)
            if m is None:
                self.skipped["degenerateRing"] += 1
                continue
            ar, cx, cz = m
            area_sum += ar
            cx_sum += ar * cx
            cz_sum += ar * cz
            nouter += 1
        if area_sum <= 0 or nouter == 0:
            self.skipped["zeroArea"] += 1
            return
        cx = cx_sum / area_sum
        cz = cz_sum / area_sum
        lat, lon = world_to_lonlat(cx, cz)
        self.features.append({
            "src": "way" if a.from_way() else "relation",
            "id": int(a.orig_id()),
            "nouter": nouter,
            "area": area_sum,
            "x": cx,
            "z": cz,
            "lon": float(lon),
            "lat": float(lat),
            "tags": {k: t[k] for k in ADDR_FIELDS if k in t},
            "building": t.get("building"),
        })


# --------------------------------------------------------------------------
# Analysis helpers
# --------------------------------------------------------------------------

def pct(a, b):
    return round(100.0 * a / b, 2) if b else None


def dist_m(a, b) -> float:
    return math.hypot(a["x"] - b["x"], a["z"] - b["z"])


def variant_key(key):
    ns, rest = key.split(":", 1)
    name, house = rest.rsplit("|", 1)
    return {
        "namespace": "street" if ns == "s" else "place",
        "name": name,
        "house": house,
    }


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--pbf", default=str(ROOT / "data/raw/Moscow.osm.pbf"))
    ap.add_argument("--out", default=str(ROOT / "data/enrichment/address_matching_sample.json"))
    args = ap.parse_args()

    t0 = time.time()
    pbf = Path(args.pbf).resolve()
    out_path = Path(args.out).resolve()
    out_path.parent.mkdir(parents=True, exist_ok=True)

    print("[d06] scanning %s ..." % pbf.name, flush=True)
    handler = ScanHandler()
    handler.apply_file(str(pbf), locations=True, idx="flex_mem")
    features = handler.features
    n = len(features)
    print("[d06] scanned %d building features in %.1fs" % (n, time.time() - t0), flush=True)

    # ---------------- normalize + index ----------------
    house_status = [None] * n
    house_norm = [None] * n
    street_norm = [None] * n
    place_norm = [None] * n

    for i, f in enumerate(features):
        t = f["tags"]
        h = t.get("addr:housenumber")
        street_norm[i] = norm_street(t.get("addr:street"))
        place_norm[i] = norm_place(t.get("addr:place"))
        if h is not None:
            st, val = parse_house(h)
            house_status[i] = st
            if st == "ok":
                house_norm[i] = val

    index = defaultdict(list)       # key -> feature indices (primary addresses)
    key_of = [None] * n
    for i in range(n):
        if house_status[i] != "ok":
            continue
        if street_norm[i]:
            key = "s:" + street_norm[i] + "|" + house_norm[i]
        elif place_norm[i]:
            key = "p:" + place_norm[i] + "|" + house_norm[i]
        else:
            continue
        key_of[i] = key
        index[key].append(i)

    # ---------------- outcome partition ----------------
    outcome = [None] * n
    by_outcome = defaultdict(list)
    for i in range(n):
        t = features[i]["tags"]
        if t.get("addr:housenumber") is None:
            o = "no_housenumber"
        elif house_status[i] == "nonstandard":
            o = "nonstandard_housenumber"
        elif house_status[i] == "multi":
            o = "multiple_housenumber_values"
        elif (street_norm[i] and place_norm[i]
              and street_norm[i] != place_norm[i]):
            o = "conflicting_street_place"
        elif key_of[i] is None:
            o = "missing_street_or_place"
        elif key_of[i][0] == "s":
            o = "matched_unique_street" if len(index[key_of[i]]) == 1 else "ambiguous_street"
        else:
            o = "matched_unique_place" if len(index[key_of[i]]) == 1 else "ambiguous_place"
        outcome[i] = o
        by_outcome[o].append(i)

    assert sum(len(v) for v in by_outcome.values()) == n

    # ---------------- basic counts ----------------
    hn_idx = [i for i in range(n) if features[i]["tags"].get("addr:housenumber") is not None]
    hs = Counter(house_status[i] for i in hn_idx)
    with_any = sum(1 for f in features if any(k in f["tags"] for k in CORE_ADDR))
    no_hn = n - len(hn_idx)
    no_hn_street = by_outcome["no_housenumber"]
    n_no_hn_street_only = sum(1 for i in no_hn_street if street_norm[i] and not place_norm[i])
    n_no_hn_place_only = sum(1 for i in no_hn_street if place_norm[i] and not street_norm[i])
    n_no_hn_both = sum(1 for i in no_hn_street if place_norm[i] and street_norm[i])
    n_no_hn_neither = sum(1 for i in no_hn_street if not place_norm[i] and not street_norm[i])

    hn_ok = [i for i in hn_idx if house_status[i] == "ok"]
    both_sp = [i for i in hn_ok if street_norm[i] and place_norm[i]]
    both_same = [i for i in both_sp if street_norm[i] == place_norm[i]]
    both_diff = [i for i in both_sp if street_norm[i] != place_norm[i]]

    key_sizes = Counter(len(v) for v in index.values())
    unique_keys = key_sizes.get(1, 0)
    ambiguous_keys = sum(v for k, v in key_sizes.items() if k > 1)
    ambiguous_features = sum(k * v for k, v in key_sizes.items() if k > 1)
    street_keys = sum(1 for k in index if k[0] == "s")
    place_keys = sum(1 for k in index if k[0] == "p")

    # ---------------- ambiguity diagnostics ----------------
    amb_groups = [(k, v) for k, v in index.items() if len(v) > 1]
    amb_stats = []
    bucket = Counter()
    city_class = Counter()
    city_resolvable = 0
    for k, idxs in amb_groups:
        fids = [features[i] for i in idxs]
        ds = []
        for a in range(len(fids)):
            for b in range(a + 1, len(fids)):
                ds.append(dist_m(fids[a], fids[b]))
        mind = min(ds) if ds else 0.0
        maxd = max(ds) if ds else 0.0
        if mind < 5:
            bucket["<5m"] += 1
        elif mind < 15:
            bucket["5-15m"] += 1
        elif mind < 50:
            bucket["15-50m"] += 1
        elif mind < 200:
            bucket["50-200m"] += 1
        else:
            bucket[">=200m"] += 1
        cities = [norm_city(features[i]["tags"].get("addr:city")) for i in idxs]
        present = [c for c in cities if c]
        distinct = set(present)
        if len(distinct) > 1:
            cc = "different_cities"
        elif present and len(present) == len(cities):
            cc = "same_city"
        else:
            cc = "city_missing_or_partial"
        city_class[cc] += 1
        # Would scoping by addr:city split the group into singletons?
        # Only count it when every candidate actually has a city: treating a
        # missing city as its own bucket would falsely "resolve" groups.
        all_cities_known = all(c is not None for c in cities)
        cg = defaultdict(int)
        for c in cities:
            cg[c] += 1
        would = all_cities_known and all(v == 1 for v in cg.values())
        if would:
            city_resolvable += 1
        amb_stats.append({
            "key": k, "idxs": idxs, "min_dist": mind, "max_dist": maxd,
            "city_class": cc, "cities": cities, "city_would_resolve": would,
            "all_cities_known": all_cities_known,
        })

    def amb_brief(s):
        d = {
            "key": s["key"],
            "candidates": len(s["idxs"]),
            "minPairDistanceM": round(s["min_dist"], 1),
            "maxPairDistanceM": round(s["max_dist"], 1),
            "cityClass": s["city_class"],
            "cities": [c for c in s["cities"] if c],
            "cityScopingWouldResolve": s["city_would_resolve"],
        }
        return d

    # ---------------- conflicts / normalization collisions ----------------
    conflict_cases = []
    for i in both_diff:
        conflict_cases.append({
            "osm": features[i]["src"] + "/" + str(features[i]["id"]),
            "raw": {k: v for k, v in features[i]["tags"].items() if k in ("addr:housenumber", "addr:street", "addr:place")},
            "streetNorm": street_norm[i],
            "placeNorm": place_norm[i],
            "centroid": {"lat": round(features[i]["lat"], 7), "lon": round(features[i]["lon"], 7)},
        })
    conflict_cases.sort(key=lambda x: (x["raw"].get("addr:street") or "", x["osm"]))

    multi_house_cases = []
    for i in by_outcome["multiple_housenumber_values"]:
        st, val = parse_house(features[i]["tags"]["addr:housenumber"])
        multi_house_cases.append({
            "osm": features[i]["src"] + "/" + str(features[i]["id"]),
            "raw": features[i]["tags"].get("addr:housenumber"),
            "parsedParts": val,
            "street": features[i]["tags"].get("addr:street"),
            "place": features[i]["tags"].get("addr:place"),
        })

    raw_name_by_key = defaultdict(set)
    raw_house_by_key = defaultdict(set)
    for k, idxs in index.items():
        for i in idxs:
            t = features[i]["tags"]
            raw_name_by_key[k].add(t.get("addr:street") if k[0] == "s" else t.get("addr:place"))
            raw_house_by_key[k].add(t.get("addr:housenumber"))
    name_variant_keys = [k for k, v in raw_name_by_key.items() if len(v) > 1]
    house_variant_keys = [k for k, v in raw_house_by_key.items() if len(v) > 1]

    # ---------------- secondary addresses (addr:*2) ----------------
    sec = Counter()
    alt_index = defaultdict(list)
    for i, f in enumerate(features):
        t = f["tags"]
        hn2 = t.get("addr:housenumber2")
        st2 = t.get("addr:street2")
        if hn2 is None and st2 is None:
            continue
        sec["featuresWithHousenumber2"] += hn2 is not None
        sec["featuresWithStreet2"] += st2 is not None
        sec["featuresWithEither"] += 1
        if hn2 is not None:
            s2, hv2 = parse_house(hn2)
            sec["housenumber2_" + s2] += 1
            if s2 != "ok":
                continue
        else:
            hv2 = house_norm[i]
            if hv2 is None:
                continue
        sn2 = norm_street(st2) if st2 else None
        if not sn2:
            sn2 = street_norm[i]
        if sn2:
            k2 = "s:" + sn2 + "|" + hv2
        elif place_norm[i]:
            k2 = "p:" + place_norm[i] + "|" + hv2
        else:
            continue
        sec["parsedSecondaryLinks"] += 1
        if key_of[i] == k2:
            sec["equalToPrimaryKey"] += 1
        else:
            alt_index[k2].append(i)
            sec["distinctSecondaryLinks"] += 1

    merged = {k: set(v) for k, v in index.items()}
    for k, v in alt_index.items():
        merged.setdefault(k, set()).update(v)
    merged_unique_keys = sum(1 for v in merged.values() if len(v) == 1)
    new_unique_keys = [k for k, v in merged.items() if len(v) == 1 and k not in index]
    lost_unique_keys = [k for k, v in index.items() if len(v) == 1 and len(merged[k]) > 1]
    alt_unique_keys = [k for k, v in alt_index.items() if len(v) == 1]
    alt_cross_keys = [k for k in alt_index if k in index]

    # ---------------- samples ----------------
    samples = []

    def brief(i):
        f = features[i]
        t = f["tags"]
        return {
            "osm": "%s/%d" % (f["src"], f["id"]),
            "stableRecordIds": ["osm:%s/%d#%d" % (f["src"], f["id"], j) for j in range(f["nouter"])],
            "nOuterRings": f["nouter"],
            "areaM2": round(f["area"], 1),
            "centroid": {"lat": round(f["lat"], 7), "lon": round(f["lon"], 7)},
            "addr": {k: t[k] for k in ADDR_FIELDS if k in t},
            "building": f.get("building"),
        }

    def add_case(category, note, idxs, key=None):
        c = {"category": category, "note": note}
        if key is not None:
            c["key"] = key
            c["normalized"] = variant_key(key)
        c["candidates"] = [brief(i) for i in idxs]
        samples.append(c)
        return c

    used = set()

    def pick(seq, pred=lambda i: True):
        for i in seq:
            if i not in used and pred(i):
                return i
        return None

    # 1. unique street match with a normalization-collapse example (Latin c -> Cyrillic s)
    i = pick(by_outcome["matched_unique_street"],
             lambda i: any(x in features[i]["tags"]["addr:housenumber"] for x in (" c", "c", "C"))
             and "с" in house_norm[i])
    if i is None:
        i = pick(by_outcome["matched_unique_street"])
    if i is not None:
        used.add(i)
        add_case("unique_street_normalized",
                 "One feature for an exact normalized street+house key; raw house used a Latin lookalike or non-canonical suffix spelling.",
                 [i], key_of[i])

    # 2. plain unique street (prefer an ordinary-sized footprint, not a giant outlier)
    i = pick(by_outcome["matched_unique_street"],
             lambda i: 50.0 <= features[i]["area"] <= 20000.0)
    if i is None:
        i = pick(by_outcome["matched_unique_street"])
    if i is not None:
        used.add(i)
        add_case("unique_street", "Single OSM building feature for an exact normalized key.", [i], key_of[i])

    # 3. unique relation with several outer rings (same feature -> record ids)
    i = pick(by_outcome["matched_unique_street"],
             lambda i: features[i]["src"] == "relation" and features[i]["nouter"] > 1)
    if i is not None:
        used.add(i)
        add_case("unique_street_relation_multiouter",
                 "One relation feature owns the address; all outer-ring records share it (stable ids differ by #index).",
                 [i], key_of[i])

    # 4. vladlenie (владение) house
    i = pick(by_outcome["matched_unique_street"], lambda i: house_norm[i].startswith("вл"))
    if i is not None:
        used.add(i)
        add_case("unique_street_vladenie",
                 "Владение is preserved as its own house component; it is not conflated with a plain house number.",
                 [i], key_of[i])

    # 5. place-based unique
    i = pick(by_outcome["matched_unique_place"])
    if i is not None:
        used.add(i)
        add_case("unique_place",
                 "Place-scoped key (addr:place, no addr:street). Medium confidence: place names are weaker identifiers than streets.",
                 [i], key_of[i])

    # 6. ambiguous co-located
    colocated = sorted([s for s in amb_stats if s["min_dist"] < 15], key=lambda s: (s["min_dist"], s["key"]))
    if colocated:
        s = colocated[0]
        add_case("ambiguous_colocated",
                 "Same normalized key on multiple features whose centroids are close: probable duplicate / split footprints; review, do not auto-assign.",
                 s["idxs"], s["key"])
        samples[-1]["diagnostics"] = amb_brief(s)
        used.update(s["idxs"])

    # 7. ambiguous different cities
    diffc = sorted([s for s in amb_stats if s["city_class"] == "different_cities"],
                   key=lambda s: (-s["max_dist"], s["key"]))
    if diffc:
        s = diffc[0]
        add_case("ambiguous_different_cities",
                 "Same street+house key occurs in several settlements (addr:city differs): a bare street|house key is unsafe across the extract.",
                 s["idxs"], s["key"])
        samples[-1]["diagnostics"] = amb_brief(s)
        used.update(s["idxs"])

    # 8. largest ambiguous group
    largest = sorted(amb_stats, key=lambda s: (-len(s["idxs"]), s["key"]))[0]
    add_case("ambiguous_largest_group",
             "Largest normalized-key group in the extract: many OSM features claim the same address -> manual review only.",
             largest["idxs"], largest["key"])
    samples[-1]["diagnostics"] = amb_brief(largest)
    used.update(largest["idxs"])

    # 9. ambiguous same city
    samec = sorted([s for s in amb_stats if s["city_class"] == "same_city"],
                   key=lambda s: (s["min_dist"], s["key"]))
    if samec:
        s = samec[0]
        add_case("ambiguous_same_city",
                 "All candidates report the same addr:city: city scoping does not resolve this group.",
                 s["idxs"], s["key"])
        samples[-1]["diagnostics"] = amb_brief(s)
        used.update(s["idxs"])

    # 10. ambiguous group involving a relation
    relamb = [s for s in amb_stats
              if s["key"] != largest["key"]
              and any(features[i]["src"] == "relation" for i in s["idxs"])]
    if relamb:
        s = sorted(relamb, key=lambda s: (-len(s["idxs"]), s["key"]))[0]
        add_case("ambiguous_with_relation",
                 "Ambiguity can mix way and relation features; relations may contribute several outer-ring records via the same stable-id prefix.",
                 s["idxs"], s["key"])
        samples[-1]["diagnostics"] = amb_brief(s)

    # 11. conflicting street + place
    if both_diff:
        i = both_diff[0]
        used.add(i)
        c = add_case("conflict_street_place",
                     "addr:street and addr:place disagree after normalization -> conflict, excluded from automatic matching.",
                     [i], key_of[i])
        c["raw"] = {"addr:housenumber": features[i]["tags"].get("addr:housenumber"),
                    "addr:street": features[i]["tags"].get("addr:street"),
                    "addr:place": features[i]["tags"].get("addr:place")}

    # 12. missing street and place
    if by_outcome["missing_street_or_place"]:
        i = by_outcome["missing_street_or_place"][0]
        used.add(i)
        c = add_case("missing_street",
                     "addr:housenumber exists but neither addr:street nor addr:place does: a house number alone is not matchable.",
                     [i])
        c["raw"] = dict(features[i]["tags"])

    # 13. nonstandard house number
    for j in by_outcome["nonstandard_housenumber"]:
        if "квартал" in features[j]["tags"]["addr:housenumber"].lower():
            i = j
            break
    else:
        i = by_outcome["nonstandard_housenumber"][0]
    used.add(i)
    add_case("nonstandard_housenumber",
             "Housenumber outside the conservative grammar (e.g. quarter-based or suffix without a base number) -> unmatched, review only.",
             [i])
    samples[-1]["raw"] = dict(features[i]["tags"])

    # 14. multiple housenumber values
    if multi_house_cases:
        s0 = multi_house_cases[0]
        i = next(i for i in by_outcome["multiple_housenumber_values"]
                 if features[i]["src"] + "/" + str(features[i]["id"]) == s0["osm"])
        add_case("multiple_housenumbers",
                 "One housenumber field holds a list of distinct houses -> multi-value; never collapse to one auto-match key.",
                 [i])
        samples[-1]["raw"] = {"addr:housenumber": features[i]["tags"].get("addr:housenumber"),
                              "addr:street": features[i]["tags"].get("addr:street")}
        samples[-1]["parsedParts"] = s0["parsedParts"]

    # 15. secondary address gives a unique additional key
    if new_unique_keys:
        k2 = sorted(new_unique_keys)[0]
        i = sorted(merged[k2])[0]
        add_case("secondary_address_unique",
                 "addr:housenumber2 / addr:street2 supplies a second address for one feature; after adding it to the index the key is unique (medium confidence).",
                 [i], k2)
        samples[-1]["primaryKey"] = key_of[i]

    # 16. normalization merge (several raw spellings, one canonical key)
    hv_street = [k for k in house_variant_keys if k.startswith("s:")] or house_variant_keys
    cand = sorted(hv_street, key=lambda k: (-len(raw_house_by_key[k]), k))[0] if hv_street else None
    if cand:
        add_case("normalization_merge",
                 "Several raw spellings collapse to one canonical key (spacing, case, Latin/Cyrillic lookalike, 'стр.'/'корпус' abbreviations).",
                 index[cand], cand)
        samples[-1]["rawVariants"] = {
            "housenumber": sorted(raw_house_by_key[cand]),
            "nameField": sorted(raw_name_by_key[cand]),
        }
    nv_street = sorted([k for k in name_variant_keys if k.startswith("s:")]) or sorted(name_variant_keys)
    street_merge = nv_street[0] if nv_street else None
    if street_merge and street_merge != cand:
        add_case("normalization_merge_street",
                 "Raw street spellings differ but normalize to one street name.",
                 index[street_merge], street_merge)
        samples[-1]["rawVariants"] = {"nameField": sorted(raw_name_by_key[street_merge])}

    # ---------------- assemble ----------------
    tier_counts = {
        "high_unique_street": len(by_outcome["matched_unique_street"]),
        "medium_unique_place": len(by_outcome["matched_unique_place"]),
        "review_ambiguous": len(by_outcome["ambiguous_street"]) + len(by_outcome["ambiguous_place"]),
        "review_conflict_or_multivalue": len(by_outcome["conflicting_street_place"]) + len(by_outcome["multiple_housenumber_values"]),
        "unmatched_missing_street_or_place": len(by_outcome["missing_street_or_place"]),
        "unmatched_nonstandard_housenumber": len(by_outcome["nonstandard_housenumber"]),
        "no_housenumber": len(by_outcome["no_housenumber"]),
    }
    assert sum(tier_counts.values()) == n

    counts = {
        "buildingFeatures": n,
        "buildingOuterRings": sum(f["nouter"] for f in features),
        "buildingFeaturesWithAnyCoreAddressField": with_any,
        "buildingFeaturesWithHousenumber": len(hn_idx),
        "buildingFeaturesWithoutHousenumber": no_hn,
        "noHousenumber_hasStreetOnly": n_no_hn_street_only,
        "noHousenumber_hasPlaceOnly": n_no_hn_place_only,
        "noHousenumber_hasBothStreetAndPlace": n_no_hn_both,
        "noHousenumber_hasNeither": n_no_hn_neither,
        "housenumberParse_ok": hs.get("ok", 0),
        "housenumberParse_nonstandard": hs.get("nonstandard", 0),
        "housenumberParse_multiValue": hs.get("multi", 0),
        "houseNumberOk_withStreet": sum(1 for i in hn_ok if street_norm[i]),
        "houseNumberOk_placeOnly": sum(1 for i in hn_ok if not street_norm[i] and place_norm[i]),
        "houseNumberOk_neitherStreetNorPlace": sum(1 for i in hn_ok if not street_norm[i] and not place_norm[i]),
        "houseNumberOk_bothStreetAndPlace": len(both_sp),
        "bothStreetAndPlace_sameAfterNormalization": len(both_same),
        "bothStreetAndPlace_differAfterNormalization": len(both_diff),
        "buildingPartTaggedAreas": handler.parts.get("buildingPartTaggedAreas", 0),
        "buildingPartsWithHousenumber": handler.parts.get("withHousenumber", 0),
        "buildingPartsWithAnyCoreAddress": handler.parts.get("withAnyCoreAddress", 0),
        "buildingPartsExcludedFromCandidates": True,
        "buildingNoSkipped": handler.skipped.get("buildingNo", 0),
        "buildingsWithAddrHousenumber2": sec.get("featuresWithHousenumber2", 0),
        "buildingsWithAddrStreet2": sec.get("featuresWithStreet2", 0),
        "buildingsWithEitherSecondaryAddressField": sec.get("featuresWithEither", 0),
    }

    key_stats = {
        "addressKeys": len(index),
        "streetKeys": street_keys,
        "placeKeys": place_keys,
        "uniqueKeys": unique_keys,
        "ambiguousKeys": ambiguous_keys,
        "ambiguousCandidateFeatures": ambiguous_features,
        "candidateCountDistribution": {str(k): v for k, v in sorted(key_sizes.items())},
        "maxCandidatesPerKey": max(key_sizes) if key_sizes else 0,
        "streetVariantKeys": len(name_variant_keys),
        "houseVariantKeys": len(house_variant_keys),
    }

    coverage = {
        "housenumberShareOfBuildingFeaturesPct": pct(len(hn_idx), n),
        "usableKeyShareOfBuildingFeaturesPct": pct(unique_keys + ambiguous_features, n),
        "uniqueMatchShareOfBuildingFeaturesPct": pct(unique_keys, n),
        "ambiguousFeatureShareOfBuildingFeaturesPct": pct(ambiguous_features, n),
        "usableKeyShareOfHousenumberFeaturesPct": pct(unique_keys + ambiguous_features, len(hn_idx)),
        "uniqueMatchShareOfHousenumberFeaturesPct": pct(unique_keys, len(hn_idx)),
        "ambiguousFeatureShareOfHousenumberFeaturesPct": pct(ambiguous_features, len(hn_idx)),
        "housenumberFeaturesWithUsableKey": unique_keys + ambiguous_features,
        "sharedAddressFeatures": ambiguous_features,
    }

    ambiguity = {
        "definition": "An address key is ambiguous when two or more distinct OSM building features (way or multipolygon relation) normalize to the same (street|place, house) key. Building:parts are not candidates. Outer rings of one feature are record ids of that same candidate, not separate candidates.",
        "ambiguousKeyCount": ambiguous_keys,
        "candidateFeaturesInAmbiguousKeys": ambiguous_features,
        "minPairDistanceBuckets": dict(bucket),
        "cityClass": dict(city_class),
        "cityScopingWouldResolveGroups": city_resolvable,
        "examples": [amb_brief(s) for s in sorted(amb_stats, key=lambda s: (-len(s["idxs"]), s["key"]))[:15]],
        "interpretation": "Small-distance groups are likely duplicate/split footprints; far groups likely same street name in different settlements or shared addresses. Never auto-join without review.",
    }

    conflicts = {
        "streetPlaceConflicts": len(both_diff),
        "multipleHousenumberValueFeatures": len(by_outcome["multiple_housenumber_values"]),
        "streetPlaceConflictExamples": conflict_cases[:12],
        "multipleHousenumberExamples": multi_house_cases,
        "normalizationMergeKeys": {"streetVariants": len(name_variant_keys), "houseVariants": len(house_variant_keys)},
    }

    multi_address = {
        "featuresWithHousenumber2": sec.get("featuresWithHousenumber2", 0),
        "featuresWithStreet2": sec.get("featuresWithStreet2", 0),
        "parsedSecondaryLinks": sec.get("parsedSecondaryLinks", 0),
        "equalToPrimaryKey": sec.get("equalToPrimaryKey", 0),
        "distinctSecondaryLinks": sec.get("distinctSecondaryLinks", 0),
        "housenumber2Parse": {k.replace("housenumber2_", "housenumber2_"): v for k, v in sec.items() if k.startswith("housenumber2_")},
        "distinctSecondaryKeys": len(alt_index),
        "distinctSecondaryKeysUnique": len(alt_unique_keys),
        "secondaryKeysCollidingWithPrimary": len(alt_cross_keys),
        "augmentedUniqueKeys": merged_unique_keys,
        "augmentationNewUniqueKeys": len(new_unique_keys),
        "augmentationLostUniqueKeys": len(lost_unique_keys),
        "augmentationNetUniqueKeys": merged_unique_keys - unique_keys,
        "note": "Secondary addresses are treated as extra candidate keys for the same feature ('medium' confidence), not as primary keys. Not included in the main coverage figures.",
    }

    confidence = {
        "policy": "A link requires equality of the normalized key. Geometry is diagnostic only and never creates or completes a join between different keys. Unresolved/ambiguous/conflict rows stay unresolved.",
        "tiers": [
            {"tier": "high", "confidence": 0.95, "autoJoin": True, "condition": "exactly one OSM building feature for the normalized street+house key; house parsed; street and place agree (or place absent); not multi-value", "buildingFeatures": tier_counts["high_unique_street"]},
            {"tier": "medium", "confidence": 0.75, "autoJoin": True, "condition": "exactly one OSM building feature for the normalized place+house key (addr:place, no street); place is a weaker scope than a street", "buildingFeatures": tier_counts["medium_unique_place"]},
            {"tier": "review_ambiguous", "confidence": None, "autoJoin": False, "condition": "normalized key maps to 2+ distinct building features; emit candidate set for review, never pick one by distance", "buildingFeatures": tier_counts["review_ambiguous"]},
            {"tier": "review_conflict", "confidence": None, "autoJoin": False, "condition": "normalized addr:street and addr:place disagree, or addr:housenumber lists multiple distinct houses", "buildingFeatures": tier_counts["review_conflict_or_multivalue"]},
            {"tier": "unmatched_missing_street", "confidence": None, "autoJoin": False, "condition": "usable housenumber but no addr:street or addr:place", "buildingFeatures": tier_counts["unmatched_missing_street_or_place"]},
            {"tier": "unmatched_nonstandard_house", "confidence": None, "autoJoin": False, "condition": "housenumber outside the conservative grammar", "buildingFeatures": tier_counts["unmatched_nonstandard_housenumber"]},
            {"tier": "no_housenumber", "confidence": None, "autoJoin": False, "condition": "no addr:housenumber (street/place alone, or no address at all)", "buildingFeatures": tier_counts["no_housenumber"]},
        ],
        "tierCounts": tier_counts,
        "noProximityOnlyJoins": True,
    }

    findings = [
        "%d OSM building features (ways + multipolygon relations, building:part excluded), %d outer rings." % (n, counts["buildingOuterRings"]),
        "%d features (%.2f%%) carry addr:housenumber; %d of them (%.2f%%) normalize to a usable street/place+house key." % (len(hn_idx), pct(len(hn_idx), n), unique_keys + ambiguous_features, pct(unique_keys + ambiguous_features, len(hn_idx))),
        "%d address keys: %d unique (one feature) and %d ambiguous (2+ features, %d features); max group size %d." % (len(index), unique_keys, ambiguous_keys, ambiguous_features, key_stats["maxCandidatesPerKey"]),
        "High-confidence auto-join covers %d building features (%.2f%% of all); place-only medium covers %d." % (tier_counts["high_unique_street"], pct(tier_counts["high_unique_street"], n), tier_counts["medium_unique_place"]),
        "%d buildings have a conflict or multi-value address; %d have a usable house number but no street/place; %d have a nonstandard house number." % (tier_counts["review_conflict_or_multivalue"], tier_counts["unmatched_missing_street_or_place"], tier_counts["unmatched_nonstandard_housenumber"]),
        "%d ambiguous groups (of %d) have >=2 different addr:city values; %d groups have addr:city on every candidate and would split into singletons by city." % (city_class.get("different_cities", 0), ambiguous_keys, city_resolvable),
        "Secondary fields (addr:housenumber2 / addr:street2) add %d distinct links; after adding them the index has %d unique keys (net %+d)." % (sec.get("distinctSecondaryLinks", 0), merged_unique_keys, merged_unique_keys - unique_keys),
    ]

    out = {
        "schema": "bike-moscow-address-matching-sample/1",
        "task": "D06 address matching feasibility - BIKE MOSCOW 2.0 Phase 0A",
        "generated": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "runtimeSeconds": round(time.time() - t0, 1),
        "normVersion": NORM_VERSION,
        "inputs": {
            "pbf": str(pbf.relative_to(ROOT)) if pbf.is_relative_to(ROOT) else str(pbf),
            "pbfBytes": pbf.stat().st_size,
            "pbfSha256": sha256_file(pbf),
            "extractBbox": read_bbox(pbf),
            "tileSchemaNote": "public/world/tiles/*.json v1 buildings store only p,h,s[,n]; no address, no source id. D03 proposes stable id osm:<way|relation>/<id>#<outerRingIndex> for the join.",
        },
        "definitions": {
            "buildingFeature": "osmium area object with building tag and building != no; way or multipolygon relation. building:part is NOT a candidate.",
            "candidate": "one OSM building feature (way or relation); an ambiguous key lists distinct features.",
            "record": "one exported outer-ring record; a feature with N outer rings yields N record ids osm:<type>/<id>#0..N-1 per D03's stable-id proposal. All rings of one feature share its address and are not an ambiguity.",
            "normalizedKey": "s:<street_norm>|<house_norm> for addr:street keys, p:<place_norm>|<house_norm> for addr:place-only keys.",
            "houseNorm": "base number + letter (lowercased, Latin lookalikes -> Cyrillic) + ordered suffix components k/c/лит/соор, e.g. '15 к1 с2', 'вл3 с2', '10/12', '165б'.",
            "universe": "all OSM building features in the current PBF, before build_world.py's 12 m2 filter and clipping; see limitations.",
        },
        "normalization": {
            "version": NORM_VERSION,
            "houseRules": [
                "Unicode NFC; lower-case; ё -> е; typographic dashes -> '-'",
                "Latin lookalike letters in housenumbers map to Cyrillic (e.g. '16 c1' -> '16 с1', '1A' -> '1а')",
                "Suffix words: корпус/корп/кор -> к; строение/стр -> с; литера/лит -> лит; сооружение/соор -> соор; bare к/с/л accepted only with a valid value",
                "владение/влд/вл -> prefix 'вл'; leading 'д'/'дом' dropped; slash and hyphen compounds preserved (10/12)",
                "semicolon or comma lists of distinct houses -> status multi (never one key); suffix-separating comma ('10, стр. 1') parses as one house",
                "anything outside this grammar -> nonstandard (not forced into a key)",
            ],
            "streetRules": [
                "NFC, lower-case, ё -> е, punctuation/quotes/№ removed, whitespace collapsed",
                "common abbreviations expanded: ул -> улица, пр-т/пр-кт -> проспект, пер -> переулок, наб -> набережная, б-р/бул -> бульвар, пл -> площадь, туп -> тупик, мкр -> микрорайон, кв-л -> квартал",
                "word order and street type are preserved; 'улица Мира' and 'проспект Мира' stay distinct",
                "place names and city names use the same punctuation/case cleanup without abbreviation expansion",
            ],
            "differencesFromD05": "This is a self-contained prototype for the D06 feasibility measurement (d06-norm-v1); D05's address_norm.py is the canonical shared implementation for integration. The design intent is the same: conservative, no conflation, match_key only when fully parsed. Swap in D05 before exporting production keys and re-run this probe.",
        },
        "counts": counts,
        "keyStats": key_stats,
        "coverage": coverage,
        "confidence": confidence,
        "ambiguity": ambiguity,
        "conflicts": conflicts,
        "multiAddress": multi_address,
        "findings": findings,
        "samples": samples,
        "limitations": [
            "Counts are raw PBF building features; exported tiles additionally drop footprints <12 m2 and split/clip by tile, so tile-record totals differ (198951 records in the current baseline). Re-run against the stable-id join (D03) when available.",
            "Area in samples is the shoelace area of outer rings only (holes ignored), used for diagnostics, not an export field.",
            "City scoping is diagnostic: addr:city is absent for most features (28963 'Москва' plus suburbs), so city cannot be a required key component.",
            "Standalone address nodes / address-tagged POIs without a building tag are not part of the target set; they would need a separate evidence-based design, not proximity joins.",
            "The normalizer is an independent prototype; any divergence from D05's canonical implementation must be reconciled before production export.",
            "No external dataset (Moscow Open Data addresses etc.) is used here; this is local-PBF only.",
        ],
        "reproduce": ".venv/bin/python tools/geo/enrich/address_match_probe.py --pbf data/raw/Moscow.osm.pbf --out data/enrichment/address_matching_sample.json",
    }

    out_path.write_text(json.dumps(out, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    print("[d06] wrote %s (%.1f KB) in %.1fs" % (out_path, out_path.stat().st_size / 1024.0, time.time() - t0), flush=True)
    print("[d06] key counts:", json.dumps(tier_counts, ensure_ascii=False), flush=True)


if __name__ == "__main__":
    main()
