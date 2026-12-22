#!/usr/bin/env python3
"""D02 - raw design:ref / series observations from the current OSM extract.

Read-only scan of data/raw/Moscow.osm.pbf.  No geometry is assembled: the unit is
one tagged OSM building feature (a way or a relation whose "building" tag exists
and is not "no").  Everything here is observational; the series boundary rule is
a transparent heuristic, not an authoritative catalogue.

Run from the repository root:
  .venv/bin/python tools/geo/enrich/series_observations.py
  .venv/bin/python tools/geo/enrich/series_observations.py --pbf ... --out ...
"""
from __future__ import annotations

import argparse
import hashlib
import json
import re
import unicodedata
from collections import Counter, defaultdict
from datetime import datetime, timezone
from pathlib import Path

import osmium

ROOT = Path(__file__).resolve().parents[3]
DEFAULT_PBF = ROOT / "data/raw/Moscow.osm.pbf"
DEFAULT_OUT = ROOT / "data/enrichment/series_observations.json"

FIELDS = ("design:ref", "building:architecture", "building:levels", "start_date")

# Cyrillic lookalikes for Latin capitals that occur in series codes / mixed labels.
# Roman numerals (I, II, IV, V ...) stay Latin and are NOT folded into digit 1.
LAT_TO_CYR = {
    "A": "А", "B": "В", "C": "С", "E": "Е", "H": "Н", "K": "К",
    "M": "М", "O": "О", "P": "Р", "T": "Т", "X": "Х", "Y": "У",
}
DASH_RE = re.compile("[\u2010-\u2015\u2212\uFE58\uFE63\uFF0D]")
SPACE_RE = re.compile(r"\s+")
PUNCT_RE = re.compile(r'[\s\-_/.,;:()\[\]\"\'*]')
YEAR_RE = re.compile(r"(?<!\d)(1[0-9]\d{2}|20\d{2})(?!\d)")
CENTURY_RE = re.compile(r"\bC(\d{1,2})\b")

LEVEL_BANDS = ["1-2", "3-4", "5", "6-9", "10-12", "13-16", "17-24", "25+", "unparsed", "missing"]
PERIODS = ["pre-1918", "1918-1955", "1956-1994", "1995-2010", "2011+", "unknown", "missing"]

# Prior raw counts printed in MASTER_GOAL_V2.md section 6A (audit hint, not a target).
PRIOR = {"design:ref": 22015, "building:architecture": 2703, "start_date": 30592}

MANUAL_ANOMALIES = {
    "ПЗ": "Cyrillic З after П: likely typo for П3 (digit 3); kept separate, NOT merged",
    "1I-511-3/М": "digit 1 + Latin I prefix; no safe match; kept unparsed",
    "Ired-410 (тип I, IV)": "corrupt I/1 prefix; kept unparsed",
}


def normalize_text(s: str) -> str:
    """NFKC, typographic dashes -> '-', curly quotes -> ', whitespace collapse, upper."""
    s = unicodedata.normalize("NFKC", str(s)).strip()
    s = DASH_RE.sub("-", s)
    s = s.replace("«", '"').replace("»", '"').replace("“", '"').replace("”", '"')
    s = s.replace("„", '"').replace("‟", '"').replace("ʼ", "'").replace("’", "'")
    return SPACE_RE.sub(" ", s).upper()


def fold_lookalikes(s: str) -> str:
    """Fold Latin capitals that are glyph-identical to Cyrillic ones (A->А, P->Р ...)."""
    return s.translate(str.maketrans(LAT_TO_CYR))


def series_key_from_head(head: str) -> str:
    """Comparison key: punctuation-blind, lookalike-folded. Subseries letters stay."""
    return PUNCT_RE.sub("", fold_lookalikes(normalize_text(head)))


def token_key(raw: str) -> str:
    return PUNCT_RE.sub("", fold_lookalikes(normalize_text(raw)))


def norm_arch(raw: str) -> str:
    s = unicodedata.normalize("NFKC", str(raw)).strip().lower()
    s = SPACE_RE.sub(" ", s)
    return s.replace(" ;", ";").replace("; ", ";").replace(" ;", ";")


def parse_levels(raw):
    """Return numeric storeys or None. '1.5' etc. are accepted as numeric."""
    s = unicodedata.normalize("NFKC", str(raw)).strip().replace(",", ".")
    if not re.fullmatch(r"-?\d+(?:\.\d+)?", s):
        return None
    try:
        v = float(s)
    except ValueError:
        return None
    if v <= 0 or v > 100:
        return None
    return v


def levels_band(raw):
    if raw is None:
        return "missing"
    v = parse_levels(raw)
    if v is None:
        return "unparsed"
    if v <= 2:
        return "1-2"
    if v <= 4:
        return "3-4"
    if v == 5:
        return "5"
    if v <= 9:
        return "6-9"
    if v <= 12:
        return "10-12"
    if v <= 16:
        return "13-16"
    if v <= 24:
        return "17-24"
    return "25+"


def period_from_year(y: int) -> str:
    if y <= 1917:
        return "pre-1918"
    if y <= 1955:
        return "1918-1955"
    if y <= 1994:
        return "1956-1994"
    if y <= 2010:
        return "1995-2010"
    return "2011+"


def parse_start_date(raw):
    """-> (year|None, kind, period).  Handles ISO dates, ranges, decades, C19/c. forms."""
    s = normalize_text(raw)
    m = YEAR_RE.search(s)
    if m:
        y = int(m.group(1))
        return y, "year", period_from_year(y)
    m = CENTURY_RE.search(s)
    if m:
        c = int(m.group(1))
        return None, "century", ("pre-1918" if c <= 19 else "unknown")
    return None, "unparsed", "unknown"


def parse_series_part(part: str):
    """Best-effort series head from one ';'-separated design:ref part.

    Returns ("code", head, key) | ("named", label) | ("descriptor", label) | None.
    The head is kept as written (upper, typography-normalised, lookalike-folded).
    """
    s = normalize_text(part)
    s = fold_lookalikes(s)
    s = re.sub(r"\s*\(.*$", "", s).strip()
    s = s.strip("* .;")
    if not s:
        return None
    if s.startswith(("ТИП ", "ВАРИАНТ ", "ПРОЕКТ ", "ПРОЕКТА ", "ИНДИВИДУАЛЬНЫЙ ", "ШКОЛА ")):
        return ("descriptor", s)
    tok = s.split()[0]

    # Roman-numeral series: II-18, II-68, VI-52, VII-40, IX-01, XI-36, V-76 ...
    m = re.match(r"^(I{1,3}|IV|V|VI{0,3}|I[XХ]|[XХ]I{0,3})-?(\d+)", tok)
    if m:
        return ("code", m.group(0))

    # 1-511, 1-515, 1-510, 1-410, 1-447С, 65-426, 222-02 ...
    m = re.match(r"^(\d+)-(\d+)([А-Я]?)", tok)
    if m:
        if len(m.group(1)) >= 4:      # 4570-63 -> 4570 (project suffix, not a pair)
            head = m.group(1)
        else:
            head = m.group(0)
        return ("code", head)

    # 1605АМ, 4572А, 111М, 1МГ-601, 2МГ-04, 1Р-447С ...
    m = re.match(r"^(\d+)([А-Я]{1,4})(?:-(\d+)([А-Я]{0,2})?)?", tok)
    if m:
        if len(m.group(1)) >= 4:
            head = m.group(1) + m.group(2)
        elif m.group(3):
            head = m.group(1) + m.group(2) + "-" + m.group(3) + (m.group(4) or "")
        else:
            head = m.group(1) + m.group(2)
        return ("code", head)

    # 1605-АМ -> 1605АМ, 222-М17 ...
    m = re.match(r"^(\d+)-([А-Я]{1,4})(?:-(\d+)([А-Я]{0,2})?)?(?=$|[-/])", tok)
    if m:
        head = m.group(1) + m.group(2)
        if m.group(3):
            head += "-" + m.group(3) + (m.group(4) or "")
        return ("code", head)

    # Letter-prefixed series: П44, П44Т, П-44, П3М, ПД4, СМ-6, КОПЭ-85, И-209А, К-7 ...
    m = re.match(r"^([А-Я]{1,5})-?(\d+)([А-Я]{0,3})?(?=$|[-/])", tok)
    if m:
        head = m.group(0)
        rest = tok[m.end():]
        # П44-Т -> П44Т (single-letter suffix written after a dash)
        m2 = re.match(r"^-([А-Я])$", rest)
        if m2:
            head = head + "-" + m2.group(1)
        return ("code", head)

    # Plain numeric labels: 4570, 111, 215 ...
    if re.fullmatch(r"\d+", tok):
        return ("code", tok)

    # Everything else is a named design, e.g. "Башня Вулыха", "МЮ", "КОПЭ-М «Парус»".
    return ("named", s)


def parse_design_ref(raw: str):
    """Return (code: key -> set(heads), named: set(labels), desc: set(labels))."""
    code = defaultdict(set)
    named = set()
    desc = set()
    for part in str(raw).split(";"):
        r = parse_series_part(part)
        if not r:
            continue
        if r[0] == "code":
            code[series_key_from_head(r[1])].add(r[1])
        elif r[0] == "named":
            named.add(r[1])
        else:
            desc.add(r[1])
    return code, named, desc


def sha256_file(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as fh:
        for chunk in iter(lambda: fh.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


class Scan(osmium.SimpleHandler):
    def __init__(self):
        super().__init__()
        self.counts = Counter()
        self.presence = {f: Counter() for f in FIELDS}
        self.raw = {f: Counter() for f in FIELDS}
        self.parse_cache = {}
        self.arch_counts = Counter()
        self.period_counts = Counter()
        self.level_band_counts = Counter()
        self.arch_period = defaultdict(Counter)
        self.arch_levels = defaultdict(Counter)
        self.levels_period = defaultdict(Counter)
        self.arch_dr_total = Counter()
        self.arch_dr_with = Counter()
        self.dr_other = Counter()
        self.dr_features = 0
        self.series_memberships = Counter()
        self.series_single = Counter()
        self.series_heads = defaultdict(Counter)
        self.series_raws = defaultdict(Counter)
        self.series_single_arch = defaultdict(Counter)
        self.series_single_levels = defaultdict(Counter)
        self.series_single_period = defaultdict(Counter)
        self.series_single_levels_sum = Counter()
        self.series_single_levels_n = Counter()
        self.named_memberships = Counter()
        self.named_raws = defaultdict(Counter)
        self.desc_counts = Counter()
        self.parts_only = Counter()
        self.outside_dr = Counter()
        self.outside_raw = Counter()
        self.outside_kind = Counter()
        self.dr_code = 0
        self.dr_no_code_named = 0
        self.dr_no_code_descriptor = 0
        self.dr_multi = 0
        self.dr_single = 0

    def way(self, w):
        self._handle(w, "way")

    def relation(self, r):
        self._handle(r, "relation")

    def _handle(self, o, kind):
        t = o.tags
        c = self.counts
        b = t.get("building")
        dr_present = "design:ref" in t

        if b is None:
            if "building:part" in t:
                self.parts_only["features"] += 1
                if dr_present:
                    self.parts_only["design:ref"] += 1
            if dr_present:
                self.outside_dr["building:part" if "building:part" in t else "other"] += 1
                self.outside_raw[str(t["design:ref"]).strip()] += 1
                self.outside_kind[kind] += 1
            return

        bs = str(b).strip()
        if bs.lower() == "no":
            c["building_no_skipped"] += 1
            return

        c["features"] += 1
        c["features_" + kind] += 1
        if not bs:
            c["empty_building_value"] += 1
        if "building:part" in t:
            c["building_features_with_part_tag"] += 1
        if kind == "way":
            try:
                if not o.is_closed():
                    c["open_building_ways"] += 1
            except Exception:
                c["open_building_ways_unknown"] += 1
        else:
            c["relations_by_type_" + str(t.get("type"))] += 1

        raw = {}
        for f in FIELDS:
            v = t.get(f)
            if v is None:
                continue
            s = str(v).strip()
            if s:
                raw[f] = s
                self.raw[f][s] += 1
                self.presence[f][kind] += 1
                self.presence[f]["all"] += 1

        arch_raw = raw.get("building:architecture")
        arch_n = norm_arch(arch_raw) if arch_raw is not None else "(missing)"
        lev_raw = raw.get("building:levels")
        lev_val = parse_levels(lev_raw) if lev_raw is not None else None
        lev_band = levels_band(lev_raw)
        sd_raw = raw.get("start_date")
        if sd_raw is None:
            sd_year, sd_kind, period = None, "missing", "missing"
        else:
            sd_year, sd_kind, period = parse_start_date(sd_raw)

        self.arch_counts[arch_n] += 1
        self.period_counts[period] += 1
        self.level_band_counts[lev_band] += 1
        self.arch_period[arch_n][period] += 1
        self.arch_levels[arch_n][lev_band] += 1
        self.levels_period[lev_band][period] += 1
        if arch_raw is not None:
            self.arch_dr_total[arch_n] += 1
            if dr_present:
                self.arch_dr_with[arch_n] += 1

        if not dr_present:
            return

        raw_dr = raw["design:ref"]
        self.dr_features += 1
        for key, present in (("architecture", arch_raw is not None),
                             ("building:levels", lev_raw is not None),
                             ("start_date", sd_raw is not None)):
            if present:
                self.dr_other[key] += 1

        parsed = self.parse_cache.get(raw_dr)
        if parsed is None:
            parsed = parse_design_ref(raw_dr)
            self.parse_cache[raw_dr] = parsed
        code, named, desc = parsed

        for key in code:
            self.series_memberships[key] += 1
            for h in code[key]:
                self.series_heads[key][h] += 1
            self.series_raws[key][raw_dr] += 1
        for nm in named:
            self.named_memberships[nm] += 1
            self.named_raws[nm][raw_dr] += 1
        for d in desc:
            self.desc_counts[d] += 1

        if code:
            self.dr_code += 1
        if len(code) == 1:
            k = next(iter(code))
            self.dr_single += 1
            self.series_single[k] += 1
            self.series_single_arch[k][arch_n] += 1
            self.series_single_levels[k][lev_band] += 1
            self.series_single_period[k][period] += 1
            if lev_val is not None:
                self.series_single_levels_sum[k] += lev_val
                self.series_single_levels_n[k] += 1
        elif len(code) > 1:
            self.dr_multi += 1
        else:
            if named:
                self.dr_no_code_named += 1
            else:
                self.dr_no_code_descriptor += 1


def ordered_counter(cnt: Counter, order):
    return {k: int(cnt.get(k, 0)) for k in order if cnt.get(k, 0)}


def build_output(h: Scan, pbf: Path) -> dict:
    n = h.counts["features"]
    raw_dr = h.raw["design:ref"]
    allkeys = set(h.series_memberships)

    def display_of(k):
        heads = h.series_heads[k]
        if not heads:
            return k
        return sorted(heads.items(), key=lambda kv: (-kv[1], kv[0]))[0][0]

    # ---- top 60 code series (membership counts, feature x series, non-exclusive)
    ranked = sorted(h.series_memberships.items(), key=lambda kv: (-kv[1], display_of(kv[0])))
    top_series = []
    for i, (k, cnt) in enumerate(ranked[:60], 1):
        single = h.series_single.get(k, 0)
        heads = sorted(h.series_heads[k].items(), key=lambda kv: (-kv[1], kv[0]))
        arches = [(a, c) for a, c in h.series_single_arch[k].most_common() if a != "(missing)"]
        top_series.append({
            "rank": i,
            "series": display_of(k),
            "series_key": k,
            "features": cnt,
            "share_of_design_ref_pct": round(100.0 * cnt / h.dr_features, 2),
            "single_series_features": single,
            "aliases": [{"form": a, "features": c} for a, c in heads],
            "example_raw_values": [{"raw": r, "features": c} for r, c in h.series_raws[k].most_common(3)],
            "levels": ordered_counter(h.series_single_levels[k], LEVEL_BANDS),
            "levels_mean": round(h.series_single_levels_sum[k] / h.series_single_levels_n[k], 2)
                           if h.series_single_levels_n[k] else None,
            "periods": ordered_counter(h.series_single_period[k], PERIODS),
            "architecture": {a: c for a, c in arches[:8]},
            "architecture_coverage_pct": round(100.0 * sum(c for _, c in arches) / single, 1) if single else 0.0,
        })

    # ---- top 60 exact raw design:ref tokens
    top_raw = [{"rank": i, "raw": r, "features": c}
               for i, (r, c) in enumerate(sorted(raw_dr.items(), key=lambda kv: (-kv[1], kv[0]))[:60], 1)]

    # ---- named designs (not numeric series; ranked separately)
    named_rank = sorted(h.named_memberships.items(), key=lambda kv: (-kv[1], kv[0]))
    named_designs = [{"rank": i, "name": nm, "features": c,
                      "example_raw_values": [{"raw": r, "features": rc} for r, rc in h.named_raws[nm].most_common(2)]}
                     for i, (nm, c) in enumerate(named_rank[:30], 1)]

    # ---- safe merges: raw forms that collapse to one token_key (case/punctuation/lookalike)
    tk = defaultdict(Counter)
    for r, c in raw_dr.items():
        tk[token_key(r)][r] += c
    merge_groups = []
    for k, forms in tk.items():
        if len(forms) > 1:
            merge_groups.append({"key": k,
                                 "features": sum(forms.values()),
                                 "forms": [{"raw": r, "features": c}
                                           for r, c in sorted(forms.items(), key=lambda kv: (-kv[1], kv[0]))]})
    merge_groups.sort(key=lambda g: (-g["features"], g["key"]))
    for g in merge_groups:
        g["script_lookalike"] = any(
            fold_lookalikes(normalize_text(f["raw"])) != normalize_text(f["raw"])
            for f in g["forms"])
    safe_merge_summary = {
        "groups": len(merge_groups),
        "raw_values_involved": sum(len(g["forms"]) for g in merge_groups),
        "features_involved": sum(g["features"] for g in merge_groups),
    }

    # ---- ambiguity: candidate merges NOT applied + multi-valued + alias forms
    amb = []
    conf_fams = {}
    for k in allkeys:
        if k.startswith("I") and k[1:2].isdigit():
            cand = "1" + k[1:]
            if cand in allkeys:
                conf_fams[k] = cand
    for raw, c in raw_dr.items():
        code, named, desc = h.parse_cache[raw]
        keys = sorted(code)
        cats = []
        notes = []
        if len(keys) > 1:
            cats.append("multi_series")
            notes.append("lists " + str(len(keys)) + " distinct series; counted in each, excluded from single-series crosstabs")
        conf = [k for k in keys if k in conf_fams]
        if conf:
            cats.append("digit_confusable_I_prefix")
            notes.append("I-prefix could be digit 1; NOT merged (unresolved)")
        if "(" in raw:
            cats.append("parenthetical_alias_or_note")
            notes.append("text in parentheses ignored for series parsing; may name another series (review)")
        if raw in MANUAL_ANOMALIES:
            cats.append("manual_anomaly")
            notes.append(MANUAL_ANOMALIES[raw])
        if cats:
            sug = None
            if conf:
                k = conf[0]
                sug = {"unresolved_counterpart_key": conf_fams[k],
                       "counterpart_features": h.series_memberships[conf_fams[k]]}
            amb.append({"raw": raw, "features": c, "categories": cats,
                        "parsed_series": keys, "candidate": sug,
                        "note": "; ".join(notes)})
    amb.sort(key=lambda r: (-r["features"], r["raw"]))

    cat_counts = Counter()
    cat_features = Counter()
    for a in amb:
        for cat in a["categories"]:
            cat_counts[cat] += 1
            cat_features[cat] += a["features"]

    conf_list = []
    for k, ck in sorted(conf_fams.items(), key=lambda kv: (-h.series_memberships[kv[0]], kv[0])):
        conf_list.append({
            "i_prefix_series": display_of(k),
            "i_prefix_features": h.series_memberships[k],
            "counterpart_series": display_of(ck),
            "counterpart_features": h.series_memberships[ck],
            "i_prefix_raw_forms": [{"raw": r, "features": n}
                                   for r, n in h.series_raws[k].most_common(6)],
        })

    # ---- category roll-up of all design:ref features
    cat_roll = Counter()
    for raw, c in raw_dr.items():
        code, named, desc = h.parse_cache[raw]
        if len(code) == 0:
            cat_roll["no_code_named" if named else "no_code_descriptor"] += c
        elif len(code) == 1:
            cat_roll["single_code_series"] += c
        else:
            cat_roll["multi_code_series"] += c

    # ---- crosstabs: single-series building features only (one design:ref series per feature)
    xtab_universe = h.dr_single
    series_order = [display_of(k) for k, _ in ranked[:20]]
    series_keys_order = [k for k, _ in ranked[:20]]

    arch_cols_all = [a for a, _ in h.arch_counts.most_common() if a != "(missing)"]
    top_arch_cols = arch_cols_all[:12]

    def arch_col_map(counter):
        row = {a: int(counter.get(a, 0)) for a in top_arch_cols}
        used = sum(row.values())
        miss = int(counter.get("(missing)", 0))
        row["(other)"] = int(sum(counter.values()) - used - miss)
        row["(missing)"] = miss
        return row

    series_arch = {series_order[i]: arch_col_map(h.series_single_arch[k])
                   for i, k in enumerate(series_keys_order)}
    series_levels = {series_order[i]: ordered_counter(h.series_single_levels[k], LEVEL_BANDS)
                     for i, k in enumerate(series_keys_order)}
    series_periods = {series_order[i]: ordered_counter(h.series_single_period[k], PERIODS)
                      for i, k in enumerate(series_keys_order)}

    arch_rows = arch_cols_all[:15]
    arch_period = {a: ordered_counter(h.arch_period[a], PERIODS) for a in arch_rows}
    arch_levels = {a: ordered_counter(h.arch_levels[a], LEVEL_BANDS) for a in arch_rows}
    levels_period = {b: ordered_counter(h.levels_period[b], PERIODS) for b in LEVEL_BANDS}

    # design:ref presence vs other tags
    dr_cover = {
        "features_with_design_ref": h.dr_features,
        "with_building:architecture": h.dr_other.get("architecture", 0),
        "with_building:levels": h.dr_other.get("building:levels", 0),
        "with_start_date": h.dr_other.get("start_date", 0),
    }

    arch_dr = []
    for a in arch_cols_all[:15]:
        tot = h.arch_dr_total[a]
        withdr = h.arch_dr_with[a]
        arch_dr.append({"architecture": a, "features": tot, "with_design_ref": withdr,
                        "pct_with_design_ref": round(100.0 * withdr / tot, 1) if tot else None})

    # ---- assemble
    out = {
        "schema": "bike-moscow.series-observations.v1",
        "generated_at_utc": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "input": {"path": str(pbf.relative_to(ROOT)) if pbf.is_relative_to(ROOT) else str(pbf),
                  "bytes": pbf.stat().st_size, "sha256": sha256_file(pbf)},
        "method": {
            "unit": "OSM building feature = way or relation with building tag present and != 'no'",
            "geometry": "none assembled; way.is_closed() recorded but not enforced; relations not reconciled with member ways",
            "read_only": True,
            "note": "raw tag carriers, not the geometry-validated tile export (data/processed/stats.json)",
        },
        "universe": {
            "building_features": n,
            "ways": h.counts["features_way"],
            "relations": h.counts["features_relation"],
            "open_building_ways": h.counts.get("open_building_ways", 0),
            "building_no_skipped": h.counts.get("building_no_skipped", 0),
            "empty_building_value": h.counts.get("empty_building_value", 0),
            "building_features_with_building_part_tag": h.counts.get("building_features_with_part_tag", 0),
            "building_part_only_features": h.parts_only.get("features", 0),
            "building_part_only_with_design_ref": h.parts_only.get("design:ref", 0),
            "non_building_features_with_design_ref": sum(h.outside_dr.values()),
            "design_ref_outside_building_universe": sum(h.outside_dr.values()),
            "design_ref_outside_breakdown": {
                "building_part_only": h.parts_only.get("design:ref", 0),
                "other_non_building": sum(h.outside_dr.values()) - h.parts_only.get("design:ref", 0),
                "ways": h.outside_kind.get("way", 0),
                "relations": h.outside_kind.get("relation", 0),
            },
            "design_ref_all_tag_carriers": h.dr_features + sum(h.outside_dr.values()),
            "design_ref_all_distinct_raw": len(set(h.raw["design:ref"]) | set(h.outside_raw)),
            "relations_by_type": {k[len("relations_by_type_"):]: v for k, v in sorted(h.counts.items())
                                  if k.startswith("relations_by_type_")},
        },
        "tag_coverage": {
            f: {
                "features": h.presence[f]["all"],
                "pct_of_building_features": round(100.0 * h.presence[f]["all"] / n, 2),
                "ways": h.presence[f]["way"],
                "relations": h.presence[f]["relation"],
                "distinct_raw_values": len(h.raw[f]),
            } for f in FIELDS
        },
        "normalization": {
            "rules": [
                "NFKC; trim; collapse whitespace; dash variants -> hyphen; curly quotes -> ASCII quote; uppercase",
                "fold Latin glyph-lookalikes to Cyrillic: A B C E H K M O P T X Y -> А В С Е Н К М О Р Т Х У",
                "Roman numerals I/II/III/IV/V/VI/VII/IX/X/XI/XII are NOT folded to digit 1",
                "safe comparison key removes space - _ / . , ; : ( ) [ ] quotes * only",
                "series head = leading designation token of each ';'-part, parenthetical text ignored",
                "subseries suffix letters are preserved (П44, П44Т, П44К, П44М, П44ТМ stay distinct)",
                "I-511 vs 1-511 and ПЗ vs П3 are NOT auto-merged; see ambiguous_raw_tokens",
            ],
            "safe_merge_groups": merge_groups[:25],
            "safe_merge_summary": {"groups": len(merge_groups),
                                   "raw_values_involved": sum(len(g["forms"]) for g in merge_groups),
                                   "features_involved": safe_merge_summary["features_involved"]},
            "digit_confusable_families_not_merged": conf_list,
        },
        "design_ref_categories": dict(cat_roll),
        "top_series": top_series,
        "top_raw_design_ref_tokens": top_raw,
        "named_design_families": named_designs,
        "ambiguous_raw_tokens": amb,
        "ambiguous_summary": {
            "tokens": len(amb), "features": sum(a["features"] for a in amb),
            "by_category_tokens": dict(cat_counts), "by_category_features": dict(cat_features),
            "digit_confusable_families": len(conf_list),
        },
        "non_series_labels": [{"label": k, "features": v} for k, v in h.desc_counts.most_common(20)],
        "crosstabs": {
            "universe": {
                "definition": "building features whose design:ref parses to exactly one code series",
                "features": xtab_universe,
                "of_design_ref_features": h.dr_features,
                "pct": round(100.0 * xtab_universe / h.dr_features, 1),
                "excluded_multi_series": h.dr_multi,
                "excluded_no_code": h.dr_no_code_named + h.dr_no_code_descriptor,
            },
            "series_x_architecture": {"rows": series_order, "columns": top_arch_cols + ["(other)", "(missing)"],
                                       "counts": series_arch},
            "series_x_levels_band": {"rows": series_order, "columns": LEVEL_BANDS, "counts": series_levels},
            "series_x_start_period": {"rows": series_order, "columns": PERIODS, "counts": series_periods},
            "architecture_x_start_period": {"rows": arch_rows, "columns": PERIODS, "counts": arch_period},
            "architecture_x_levels_band": {"rows": arch_rows, "columns": LEVEL_BANDS, "counts": arch_levels},
            "levels_band_x_start_period": {"rows": LEVEL_BANDS, "columns": PERIODS, "counts": levels_period},
            "design_ref_presence_by_architecture": arch_dr,
            "design_ref_overlap": dr_cover,
        },
        "reconciliation_with_master_goal_v2_6A": {
            f: {"prior_raw_records": PRIOR[f], "current_raw_records": h.presence[f]["all"],
                "delta": h.presence[f]["all"] - PRIOR[f]} for f in PRIOR
        },
        "caveats": [
            "Counts are raw OSM tag carriers, not geometry-validated building polygons; 7 open building ways included, relations not reconciled with member ways.",
            "design:ref is mappable evidence of variable quality: multiple series per building, aliases, typos and plain-language labels all occur.",
            "The series boundary (prefix + first designation number, optional suffix letters) is an explicit observational rule, not a catalog decision. Candidate digit-confusable merges (I-511/1-511) are left unresolved.",
            "Top-series counts are feature x series memberships and can total more than features; crosstabs use single-series features only.",
            "building:architecture values are reported as mapped; 43 distinct raw values including near-duplicates (kitch/kitsch, brutalist/brutalism) were NOT synonym-merged.",
            "start_date includes full ISO dates, ranges, decades and century notation; period is derived from the earliest 4-digit year or century. Missing != unknown.",
        ],
    }
    return out


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--pbf", type=Path, default=DEFAULT_PBF)
    ap.add_argument("--out", type=Path, default=DEFAULT_OUT)
    args = ap.parse_args()
    pbf = args.pbf.resolve()
    out = args.out.resolve()
    if not pbf.exists():
        ap.error("PBF not found: " + str(pbf))

    scan = Scan()
    scan.apply_file(str(pbf), locations=False)
    data = build_output(scan, pbf)
    out.parent.mkdir(parents=True, exist_ok=True)
    with out.open("w", encoding="utf-8") as fh:
        json.dump(data, fh, ensure_ascii=False, indent=2)
        fh.write("\n")

    print("[series] building features:", data["universe"]["building_features"])
    for f in FIELDS:
        t = data["tag_coverage"][f]
        print("[series] %-24s %7d  ways=%d rel=%d distinct_raw=%d" % (
            f, t["features"], t["ways"], t["relations"], t["distinct_raw_values"]))
    print("[series] design:ref categories:", data["design_ref_categories"])
    print("[series] top series:", ", ".join(
        s["series"] + "=" + str(s["features"]) for s in data["top_series"][:15]))
    print("[series] ambiguous tokens:", data["ambiguous_summary"]["tokens"],
          "features:", data["ambiguous_summary"]["features"])
    print("[series] wrote", out)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
