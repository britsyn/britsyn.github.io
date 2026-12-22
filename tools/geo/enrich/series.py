#!/usr/bin/env python3
"""Conservative design:ref / series alias normalizer for BIKE MOSCOW 2.0.

D11 Phase 0A deliverable. Reads raw OSM design:ref values and emits a
versioned alias map. It is deliberately conservative:

* Russian/English lookalike letters are used only for *matching*; the
  canonical spelling is the most frequent spelling seen in the extract.
* Subtypes are never merged: П44Т is its own family, И-209А is its own
  family, 1-447С is not 1-447, etc.
* A /suffix is kept verbatim. Only an unambiguous leading integer 5..25
  is interpreted as a storey count; 37, "М37", "Ю37" stay modifiers.
* Anything that is not series-like text stays in "unresolved".

CLI
---
  python tools/geo/enrich/series.py build --pbf data/raw/Moscow.osm.pbf
  python tools/geo/enrich/series.py build --counts /tmp/design_ref_counts.json
  python tools/geo/enrich/series.py summary
  python tools/geo/enrich/series.py classify "П44Т-1/17 тип 1"
"""
from __future__ import annotations

import argparse
import collections
import hashlib
import json
import re
import sys
import unicodedata
from pathlib import Path

SCHEMA = "bike-moscow.series-alias-map.v1"
PARSER_VERSION = "1.0.0"
REPO_ROOT = Path(__file__).resolve().parents[3]
DEFAULT_MAP = REPO_ROOT / "data/enrichment/series_alias_map.json"
DEFAULT_PBF = REPO_ROOT / "data/raw/Moscow.osm.pbf"

DASH_CHARS = "\u2010\u2011\u2012\u2013\u2014\u2015\u2212"
QUOTE_CHARS = "\u00ab\u00bb\u201c\u201d\u201e\u201f\u2039\u203a"

# Only lookalike letters: used for the *identity key*, never for display.
CYR_TO_LAT = str.maketrans(
    # П is included as a transliteration (П44 == P44), not a lookalike.
    "АВЕКМНОРСТУХІЈЅЁП",
    "ABEKMHOPCTYXIJSEP",
)
LAT_TO_CYR = str.maketrans(
    "ABEKMHOPCTYXIJSE",
    "АВЕКМНОРСТУХІЈЅЁ",
)

# Named (non-coded) design families observed in the extract.  These are
# mapped to themselves so they are reviewable; they are flagged kind=named.
NAMED_FAMILIES = {
    "МЮ", "КОПЭ", "ПИК", "Башня Вулыха", "Унифицированный каркас",
    "Айсберг", "Колос", "Бекерон", "ЕвроПа", "ДОМНАД", "ЛСР", "ШКД",
    "МПСМ", "Лебедь", "Призма", "ДОМРИК",
    "КОПЭ-М", "КОПЭ-Башня",
}

# Explicit review decisions: values that look code-like but we do NOT
# normalise to a family (damaged spellings / one-off notes).
UNRESOLVED_DESIGNATORS = {
    "Ired-410": "damaged_spelling_of_1-410",
    "1I-511": "damaged_spelling_of_1-511",
}

# Decision (flagged in `confusables`): leading Latin/Cyrillic I before a
# numeric code is read as digit 1 (I-511 -> 1-511, I-515 -> 1-515). Set to
# False to keep those forms as separate unknown designators instead.
LATIN_I_AS_ONE = True

# Review override after D10 catalogue evidence (2026-12-22).  Family
# assignment is lexical, but for K-7 the lexical identity group collides
# two unrelated things: classic 5-storey K-7 (К-7-3 x8, К-7-2-4 x4 = 12)
# and the unrelated 16-storey tower series К7/16 (4) plus two modern
# outliers K-7 / K-7(индивидуальный проект) (2).  D10 + ru.wikipedia
# "К-7 (серия домов)" say K-7/16 is a name coincidence only.  Split:
# classic -> "К7" (unchanged D10 key), the rest -> "К7/16".
FAMILY_OVERRIDES = {
    "К-7-3": "К7",
    "К-7-2-4": "К7",
    "К7": "К7/16",
}

STOREY_MIN = 5
STOREY_MAX = 25

_QUALIFIER_ATOM_RE = re.compile(r"^(тип|вариант)\b", re.IGNORECASE)
_VARIANT_RE = re.compile(
    r"\s*вариант\s*[«\"“]?\s*([^\s»\"”]+)\s*[»\"”]?\s*$", re.IGNORECASE
)
_TYPE_RE = re.compile(r"\s*тип\s+([A-Za-zА-Яа-яЁё0-9]+)\s*$", re.IGNORECASE)
_STOREY_RE = re.compile(r"^(\d{1,2})(?!\d)")


# ---------------------------------------------------------------------------
# text helpers
# ---------------------------------------------------------------------------

def clean_text(value: object) -> str:
    """NFKC, dash/space normalisation. Does not change letter case."""
    s = unicodedata.normalize("NFKC", str(value))
    for ch in DASH_CHARS:
        s = s.replace(ch, "-")
    for ch in QUOTE_CHARS:
        s = s.replace(ch, '"')
    s = s.replace("\u00a0", " ").replace("\u200b", "").replace("\ufeff", "")
    s = re.sub(r"\s+", " ", s).strip()
    return s


def identity_key(spelling: str) -> str:
    """Script-, case- and hyphen-insensitive lookup key.

    Examples: П-44 -> P44, P44 -> P44, I-511 -> 1511, 1-511 -> 1511,
    П44Т -> P44T, П-44Т -> P44T, И-209A -> I209A, И-209А -> I209A.
    It is a *lookup* key only; canonical display strings come from the map.
    Leading zeros are deliberately NOT unified: 1-515-04 stays a distinct
    designator from 1-515-4 (ambiguous project numbering is not guessed).
    """
    s = clean_text(spelling).upper().replace("Ё", "Е")
    s = s.translate(CYR_TO_LAT)
    # A lone Latin/Cyrillic "I" before digits is a common typo for digit 1.
    if LATIN_I_AS_ONE:
        s = re.sub(r"^I(?=[\s-]?\d)", "1", s)
    s = re.sub(r"[^0-9A-ZА-Я]+", "", s)
    s = re.sub(r"\d+", lambda m: m.group(0).lstrip("0") or "0", s)
    return s


def _has_digit(s: str) -> bool:
    return bool(re.search(r"\d", s))


def _has_letter(s: str) -> bool:
    return bool(re.search(r"[A-Za-zА-Яа-яЁё]", s))


def _designatorish(s: str) -> bool:
    """A code-like fragment (not a note like 'общежития' or '1949')."""
    s = clean_text(s)
    if not s:
        return False
    if _has_digit(s) and _has_letter(s):
        return True
    if "-" in s and _has_letter(s):
        return True
    return False


def _pop_first_paren(text: str):
    """Return (before, inner, rest) for the first balanced (...) group."""
    i = text.find("(")
    if i < 0:
        return text, None, None
    depth = 0
    j = i
    while j < len(text):
        if text[j] == "(":
            depth += 1
        elif text[j] == ")":
            depth -= 1
            if depth == 0:
                break
        j += 1
    if j >= len(text):
        return text[:i].strip(), text[i + 1:].strip(), ""
    return text[:i].strip(), text[i + 1:j].strip(), text[j + 1:].strip()


def _clean_note(note: str) -> str:
    s = clean_text(note).strip()
    while s.startswith("(") and s.endswith(")"):
        s = s[1:-1].strip()
    return s


# ---------------------------------------------------------------------------
# atom / record parsing
# ---------------------------------------------------------------------------

def split_atoms(raw: str):
    """Split a design:ref value into semicolon-separated atoms."""
    return [a for a in (clean_text(x) for x in str(raw).split(";")) if a]


def _strip_variant(text: str):
    """Pull a trailing 'вариант X' off text. Returns (rest, variant)."""
    m = _VARIANT_RE.search(text)
    if not m:
        return text, None
    variant = m.group(1).strip().strip('"').strip()
    return text[: m.start()].strip(), variant


def _strip_type(text: str):
    """Pull a trailing 'тип N' off text. Returns (rest, block_type)."""
    m = _TYPE_RE.search(text)
    if not m:
        return text, None
    return text[: m.start()].strip(), "тип " + m.group(1)


def _extract_atom_fields(atom: str):
    """Best-effort decomposition of one semicolon atom (no alias map needed).

    Keys: designator, suffix, storeys, modifier, variant, block_type,
    notes.  Family assignment happens later against the alias index.
    """
    text = clean_text(atom)
    notes = []

    before, inner, rest = _pop_first_paren(text)
    if inner is None:
        primary = before
    elif before and (_designatorish(before) or before in NAMED_FAMILIES):
        primary = before
        if inner:
            notes.append(inner)
        if rest:
            notes.append(rest)
    elif inner and _designatorish(inner):
        primary = inner
        if before:
            notes.append(before)
        if rest:
            notes.append(rest)
    else:
        primary = before
        if inner:
            notes.append(inner)
        if rest:
            notes.append(rest)

    # '1-410 (общежития);Тип IV' -- a bare continuation is attached to the
    # preceding component by parse_design_ref, not here.
    if "/" in primary:
        head, tail = primary.split("/", 1)
    else:
        head, tail = primary, ""

    tail = tail.strip()
    head = head.strip()

    tail, variant = _strip_variant(tail)
    head, head_variant = _strip_variant(head)
    if variant is None:
        variant = head_variant
    tail, block_type = _strip_type(tail)
    head, head_type = _strip_type(head)
    if block_type is None:
        block_type = head_type

    # A multi-word designator: take the code-like first word (II-67 ->
    # Смирновская), otherwise keep the whole name (Башня Вулыха).
    words = head.split()
    if len(words) > 1:
        first = words[0].strip('"')
        if _designatorish(first) or first in NAMED_FAMILIES or (
            "-" in first and len(first) >= 3 and _has_letter(first)
        ):
            designator = first
            notes.append(" ".join(words[1:]))
        else:
            designator = " ".join(words)
    else:
        designator = head.strip('"').strip()

    designator = clean_text(designator)
    suffix = clean_text(tail) if tail else None

    storeys = None
    modifier = None
    if suffix:
        m = _STOREY_RE.match(suffix)
        if m:
            n = int(m.group(1))
            if STOREY_MIN <= n <= STOREY_MAX:
                storeys = n
                modifier = suffix[m.end():].strip() or None
            else:
                modifier = suffix
        else:
            modifier = suffix

    return {
        "raw": clean_text(atom),
        "designator": designator or None,
        "suffix": suffix,
        "storeys": storeys,
        "modifier": modifier,
        "variant": variant,
        "block_type": block_type,
        "notes": [_clean_note(n) for n in notes if _clean_note(n)],
    }


def parse_design_ref(raw: str, index=None) -> dict:
    """Parse one raw design:ref value.

    index is the dict loaded from series_alias_map.json (or the
    module-level cached map when omitted).  Returns a JSON-serialisable
    record with components, families, status and status-specific fields.

    status: "resolved" (one family), "multi_family" (several mapped
    families, e.g. a combined КОПЭ/КТЖС record), "unresolved".
    """
    if index is None:
        index = load_alias_map()
    raw = clean_text(raw)
    atoms = split_atoms(raw)

    components = []
    for atom in atoms:
        if components and _QUALIFIER_ATOM_RE.match(atom):
            # continuation e.g. ";Тип IV" -- belongs to previous component
            prev = components[-1]
            if atom.lower().startswith("тип"):
                prev["block_type"] = (
                    (prev.get("block_type") + "; " if prev.get("block_type") else "")
                    + atom
                )
            else:
                prev["variant"] = prev.get("variant") or atom.split(None, 1)[1]
            prev.setdefault("qualifiers", []).append(atom)
            continue

        fields = _extract_atom_fields(atom)
        designator = fields["designator"]
        resolved = False
        family = None
        canonical_designator = None
        family_basis = None
        reason = None

        if not designator:
            reason = "empty_designator"
        else:
            hit = _lookup_designator(designator, index)
            if hit is not None:
                canonical_designator, family, family_basis = hit
                resolved = family is not None
                if not resolved:
                    reason = "non_series_designator"
            else:
                # Unknown to the index: accept only a clear series-like code.
                family, family_basis, reason = _fallback_family(designator)
                if family is not None:
                    resolved = True
                    canonical_designator = designator
                else:
                    canonical_designator = designator

        component = {
            "raw": atom,
            "designator_raw": designator,
            "designator": canonical_designator,
            "family": family if resolved else None,
            "family_basis": family_basis if resolved else None,
            "resolved": bool(resolved),
            "suffix": fields["suffix"],
            "storeys": fields["storeys"],
            "modifier": fields["modifier"],
            "variant": fields["variant"],
            "block_type": fields["block_type"],
            "notes": fields["notes"],
        }
        if fields.get("qualifiers"):
            component["qualifiers"] = fields["qualifiers"]
        if not resolved:
            component["reason"] = reason or "unresolved"
        components.append(component)

    families = []
    for c in components:
        if c["family"] and c["family"] not in families:
            families.append(c["family"])
    unresolved = [c["raw"] for c in components if not c["resolved"]]

    if unresolved:
        status = "unresolved"
    elif len(families) == 1:
        status = "resolved"
    elif len(families) > 1:
        status = "multi_family"
    else:
        status = "unresolved"

    return {
        "raw": raw,
        "status": status,
        "family": families[0] if status == "resolved" else None,
        "families": families,
        "unresolved_components": unresolved,
        "components": components,
    }


# ---------------------------------------------------------------------------
# alias index
# ---------------------------------------------------------------------------

_MAP_CACHE = {}


def load_alias_map(path=None) -> dict:
    """Load the alias map (cached). Missing file -> empty index."""
    p = Path(path) if path is not None else DEFAULT_MAP
    key = str(p.resolve())
    if key in _MAP_CACHE:
        return _MAP_CACHE[key]
    if p.exists():
        data = json.loads(p.read_text(encoding="utf-8"))
    else:
        data = {"aliases": {}, "identity": {}, "designators": {}, "families": []}
    # allow callers to pass the whole JSON document or its "index" value
    if "index" in data and isinstance(data["index"], dict) and "aliases" not in data:
        data = data["index"]
    _MAP_CACHE[key] = data
    return data


def _lookup_designator(designator: str, index: dict):
    """Return (canonical_designator, family, basis) or None if unknown."""
    spelling = clean_text(designator)
    canonical = None
    aliases = index.get("aliases") or {}
    ident = index.get("identity") or {}
    if spelling in aliases:
        canonical = aliases[spelling]
    else:
        canonical = ident.get(identity_key(spelling))
    if canonical is None:
        return None
    entry = (index.get("designators") or {}).get(canonical)
    if entry is None:
        return None
    return canonical, entry.get("family"), entry.get("family_basis")


def _fallback_family(designator: str):
    """Family decision for a designator not present in the map.

    Returns (family, basis, reason).  Only series-like values are accepted.
    """
    s = clean_text(designator)
    if s in UNRESOLVED_DESIGNATORS:
        return None, None, UNRESOLVED_DESIGNATORS[s]
    if s in NAMED_FAMILIES:
        return s, "named", None
    ok, reason = _is_series_designator(s)
    if not ok:
        return None, None, reason
    fam, basis = _structural_family_observed(s, None)
    return fam, "fallback-" + basis, None


def _is_series_designator(s: str):
    """Is this value a plausible series/project designator (not prose)?"""
    if not s:
        return False, "empty_designator"
    if s in NAMED_FAMILIES:
        return True, None
    if len(s.split()) > 2:
        return False, "prose_or_long_name"
    if not _has_digit(s):
        return False, "no_series_code"
    compact = re.sub(r"[^0-9A-Za-zА-Яа-яЁё]", "", s)
    if len(compact) < 2:
        return False, "too_short"
    if len(compact) == 2 and not (_has_letter(compact) and _has_digit(compact)):
        return False, "too_short"
    return True, None


def _structural_family_observed(canonical: str, observed: dict | None = None):
    """Derive a family by dropping trailing project-index tokens.

    Returns (family, basis) where basis is "observed-prefix" when the
    prefix is itself a designator seen in the extract, otherwise
    "structural-strip" or "self".
    """
    parts = canonical.split("-")
    if observed:
        for i in range(len(parts) - 1, 0, -1):
            if not _has_digit(parts[i]):
                continue
            prefix = "-".join(parts[:i])
            hit = observed.get(identity_key(prefix))
            if hit:
                return hit, "observed-prefix"
    cur = canonical
    changed = False
    while True:
        parts = cur.split("-")
        if len(parts) < 2:
            break
        last = parts[-1]
        if not _has_digit(last):
            break
        cand = "-".join(parts[:-1])
        if not _has_digit(cand):
            break
        cid = identity_key(cand)
        # Never reduce to a bare 1-2 character token (e.g. "65", "1Р").
        # Such roots are handled by the observed-prefix branch above.
        if len(cid) < 3:
            break
        cur = cand
        changed = True
    if observed:
        hit = observed.get(identity_key(cur))
        if hit:
            return hit, ("observed-prefix" if changed else "self")
    if changed:
        return cur, "structural-strip"
    return canonical, "self"


# ---------------------------------------------------------------------------
# PBF scan
# ---------------------------------------------------------------------------

def scan_pbf(pbf_path=DEFAULT_PBF) -> dict:
    """Count design:ref values on ways and relations with pyosmium."""
    import osmium

    counts = collections.Counter()
    ways = 0
    relations = 0
    series_tag_values = collections.Counter()

    class Handler(osmium.SimpleHandler):
        def way(self, w):
            nonlocal ways
            tags = {t.k: t.v for t in w.tags}
            if "design:ref" in tags:
                ways += 1
                counts[tags["design:ref"]] += 1
            if "building:series" in tags:
                series_tag_values[tags["building:series"]] += 1

        def relation(self, r):
            nonlocal relations
            tags = {t.k: t.v for t in r.tags}
            if "design:ref" in tags:
                relations += 1
                counts[tags["design:ref"]] += 1
            if "building:series" in tags:
                series_tag_values[tags["building:series"]] += 1

    Handler().apply_file(str(pbf_path), locations=False)
    return {
        "counts": dict(counts),
        "ways": ways,
        "relations": relations,
        "features_with_design_ref": ways + relations,
        "building_series": dict(series_tag_values),
    }


def _sha256(path: Path) -> str:
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for chunk in iter(lambda: f.read(1024 * 1024), b""):
            h.update(chunk)
    return h.hexdigest()


def _as_counts(payload) -> dict:
    """Accept {raw: n}, {'counts': {raw: n}}, or [[raw, n], ...]."""
    if isinstance(payload, list):
        return {str(k): int(v) for k, v in payload}
    if isinstance(payload, dict) and "counts" in payload and isinstance(payload["counts"], dict):
        return {str(k): int(v) for k, v in payload["counts"].items()}
    if isinstance(payload, dict):
        return {str(k): int(v) for k, v in payload.items()}
    raise TypeError("unsupported counts payload")


# ---------------------------------------------------------------------------
# map construction
# ---------------------------------------------------------------------------

def _preference(spelling: str, count: int):
    """Prefer digit-1 and glued-letter Russian spellings over odd variants."""
    digits = 1 if re.match(r"^\d", spelling) else 0
    glued = 1 if re.match(r"^[А-ЯЁA-Z]{1,5}\d", spelling) else 0
    return (digits, glued, count, -len(spelling), spelling)


def build_alias_map(counts: dict, source: dict | None = None) -> dict:
    """Build the alias map from a raw design:ref frequency dict."""
    counts = {clean_text(k): int(v) for k, v in counts.items() if clean_text(k)}
    total = sum(counts.values())

    # 1. collect designator spellings and per-atom field occurrences
    spelling_counts = collections.Counter()
    atom_component_count = 0
    for raw, n in counts.items():
        atoms = split_atoms(raw)
        for i, atom in enumerate(atoms):
            if i > 0 and _QUALIFIER_ATOM_RE.match(atom):
                continue
            f = _extract_atom_fields(atom)
            atom_component_count += n
            d = f["designator"]
            if d:
                spelling_counts[d] += n

    # 2. identity groups -> canonical spelling
    groups = collections.defaultdict(collections.Counter)
    for sp, n in spelling_counts.items():
        groups[identity_key(sp)][sp] += n
    identity_to_canonical = {}
    canonical_spellings = {}
    for key, spells in groups.items():
        canonical = max(spells.items(), key=lambda kv: _preference(kv[0], kv[1]))[0]
        identity_to_canonical[key] = canonical
        canonical_spellings[canonical] = dict(spells)

    designator_occ = {}
    for canon, spells in canonical_spellings.items():
        designator_occ[canon] = sum(spells.values())

    # 3. family derivation in descending frequency order
    ordered = sorted(designator_occ, key=lambda d: (-designator_occ[d], d))
    observed = dict(identity_to_canonical)
    designators = {}
    unresolved_designators = []
    for d in ordered:
        if d in UNRESOLVED_DESIGNATORS:
            unresolved_designators.append(
                {
                    "value": d,
                    "occurrences": designator_occ[d],
                    "reason": UNRESOLVED_DESIGNATORS[d],
                }
            )
            continue
        ok, reason = _is_series_designator(d)
        if not ok:
            unresolved_designators.append(
                {"value": d, "occurrences": designator_occ[d], "reason": reason}
            )
            continue
        if d in NAMED_FAMILIES:
            family, basis = d, "named"
        else:
            family, basis = _structural_family_observed(d, observed)
        if d in FAMILY_OVERRIDES:
            family, basis = FAMILY_OVERRIDES[d], "review-override"
        designators[d] = {
            "family": family,
            "family_basis": basis,
            "occurrences": designator_occ[d],
            "spellings": canonical_spellings[d],
            "storeys": [],
        }

    # 4. per-designator storeys observed (from all suffix variants)
    for raw, n in counts.items():
        atoms = split_atoms(raw)
        for i, atom in enumerate(atoms):
            if i > 0 and _QUALIFIER_ATOM_RE.match(atom):
                continue
            f = _extract_atom_fields(atom)
            d = f["designator"]
            if f["storeys"] is None or not d:
                continue
            canon = identity_to_canonical.get(identity_key(d))
            if canon in designators and f["storeys"] not in designators[canon]["storeys"]:
                designators[canon]["storeys"].append(f["storeys"])
    for d in designators.values():
        d["storeys"].sort()

    # 5. families aggregate
    fam_occ = collections.Counter()
    fam_designators = collections.defaultdict(list)
    fam_bases = {}
    for d, rec in designators.items():
        fam_occ[rec["family"]] += rec["occurrences"]
        fam_designators[rec["family"]].append(d)
        fam_bases.setdefault(rec["family"], set()).add(rec["family_basis"])
    families = []
    for fam in sorted(fam_occ, key=lambda f: (-fam_occ[f], f)):
        families.append(
            {
                "family": fam,
                "kind": "named" if fam in NAMED_FAMILIES else "series",
                "occurrences": fam_occ[fam],
                "designators": sorted(fam_designators[fam], key=lambda x: (-designator_occ[x], x)),
                "basis": sorted(b for b in fam_bases[fam] if b != "named") or ["named"],
            }
        )

    # 6. aliases: every observed spelling -> canonical designator
    aliases = {}
    for canon, spells in canonical_spellings.items():
        if canon not in designators:
            continue
        for sp in spells:
            aliases[sp] = canon
    identity_index = {
        k: v for k, v in identity_to_canonical.items() if v in designators
    }

    # 6b. digit/Latin-I confusables: explicitly flagged, decision recorded.
    confusables = []
    for key, spells in groups.items():
        latin_i = [s for s in spells if re.match(r"^[IІ]-", s)]
        digit_one = [s for s in spells if s.startswith("1-")]
        if latin_i and digit_one and key in identity_index:
            confusables.append(
                {
                    "identity": key,
                    "canonical_designator": identity_to_canonical[key],
                    "decision": "merged",
                    "spellings": dict(spells),
                    "why": (
                        "Latin/Cyrillic I before digits is a common typo for digit 1; "
                        "both forms occur for the same building code (cf. Wikipedia 1-515/5, I-515). "
                        "Flagged for review; disable by removing the ^I->1 rule in identity_key()."
                    ),
                }
            )
    confusables.sort(key=lambda c: -sum(c["spellings"].values()))

    review_flags = [
        {
            "code": "k7_identity_collision",
            "families": ["К7", "К7/16"],
            "evidence": (
                "D10 series catalogue + ru.wikipedia К-7 (серия домов): classic K-7 is "
                "5-storey (12 OSM records: К-7-3 x8, К-7-2-4 x4); К7/16 is an unrelated "
                "16-storey tower series (4 records, 1974-77); K-7 and "
                "K-7(индивидуальный проект) are 2 modern outliers at ул. Обручева (2020-21)."
            ),
            "action": (
                "Classic К-7-3 / К-7-2-4 -> family К7 (12). Designator К7 (spellings "
                "К7/16, K-7, K-7(индивидуальный проект)) -> family К7/16 (6: 4 towers + "
                "2 modern outliers). Do not use К7/16 for the classic K-7 profile."
            ),
            "source": "D10 series_catalogue.json d11_family_key_contract.k7_warning; https://ru.wikipedia.org/wiki/К-7_(серия_домов)",
        }
    ]

    index = {
        "aliases": aliases,
        "identity": identity_index,
        "designators": designators,
        "families": families,
    }
    _MAP_CACHE["<built>"] = index

    # 7. coverage accounting by re-parsing with the new index
    status_occ = collections.Counter()
    status_vals = collections.Counter()
    comp_total = comp_resolved = storey_components = 0
    unresolved_atoms = collections.Counter()
    unresolved_reason = {}
    for raw, n in counts.items():
        rec = parse_design_ref(raw, index)
        status_occ[rec["status"]] += n
        status_vals[rec["status"]] += 1
        for c in rec["components"]:
            comp_total += n
            if c["resolved"]:
                comp_resolved += n
            else:
                key = c["raw"]
                unresolved_atoms[key] += n
                unresolved_reason.setdefault(key, c.get("reason", "unresolved"))
            if c["storeys"] is not None:
                storey_components += n

    unresolved = [
        {"value": v, "occurrences": c, "reason": unresolved_reason.get(v, "unresolved")}
        for v, c in unresolved_atoms.most_common()
    ]

    doc = {
        "schema": SCHEMA,
        "parser_version": PARSER_VERSION,
        "generated_at": "2026-12-22",
        "source": source or {},
        "method": {
            "normalisation": "NFKC; dashes/quotes normalised; identity key folds Cyrillic/Latin lookalikes, case and hyphenation (NOT leading zeros: 1-515-04 stays apart from 1-515-4); canonical display = most frequent observed spelling (prefer digit-1 and glued-letter forms).",
            "family": "base series code; longest observed designator prefix whose trailing token is a project index (contains a digit), then a structural trailing-index strip; otherwise the designator itself. No cross-family merges.",
            "subtype_rule": "lettered families stay distinct (П44 != П44Т, И-209 != И-209А, 1-447 != 1-447С); subseries/storey suffix kept per component.",
            "storeys": f"leading integer {STOREY_MIN}..{STOREY_MAX} after '/' only; otherwise suffix stays a modifier (e.g. М37, Ю37, 37).",
            "multi_value": "semicolon components parsed separately; bare 'Тип ...' / 'Вариант ...' continues the previous component; mixed-family records get status=multi_family and family=null.",
        },
        "counts": {
            "raw_values": len(counts),
            "raw_occurrences": total,
            "components": atom_component_count,
            "components_resolved": comp_resolved,
            "components_unresolved": atom_component_count - comp_resolved,
            "component_coverage": round(comp_resolved / atom_component_count, 4) if atom_component_count else 0.0,
            "raw_values_resolved": status_vals.get("resolved", 0),
            "raw_values_multi_family": status_vals.get("multi_family", 0),
            "raw_values_unresolved": status_vals.get("unresolved", 0),
            "occurrences_resolved": status_occ.get("resolved", 0),
            "occurrences_multi_family": status_occ.get("multi_family", 0),
            "occurrences_unresolved": status_occ.get("unresolved", 0),
            "occurrence_coverage_single_family": round(
                status_occ.get("resolved", 0) / total, 4
            ) if total else 0.0,
            "occurrence_coverage_all_mapped": round(
                (status_occ.get("resolved", 0) + status_occ.get("multi_family", 0)) / total, 4
            ) if total else 0.0,
            "designators": len(designators),
            "designator_spellings": len(spelling_counts),
            "families": len(families),
            "named_families": sum(1 for f in families if f["kind"] == "named"),
            "aliases": len(aliases),
            "unresolved_values": len(unresolved),
            "unresolved_occurrences": sum(u["occurrences"] for u in unresolved),
            "components_with_storeys": storey_components,
            "unresolved_designators": len(unresolved_designators),
            "confusable_identity_groups": len(confusables),
            "review_flags": len(review_flags),
        },
        "families": families,
        "designators": designators,
        "aliases": aliases,
        "identity": identity_index,
        "confusables": confusables,
        "review_flags": review_flags,
        "unresolved": unresolved,
    }
    return doc


# ---------------------------------------------------------------------------
# CLI
# ---------------------------------------------------------------------------

def _rel(p: Path) -> str:
    try:
        return str(p.resolve().relative_to(REPO_ROOT))
    except ValueError:
        return str(p)


def cmd_build(args) -> int:
    if args.pbf:
        pbf = Path(args.pbf)
        scan = scan_pbf(pbf)
        counts = scan["counts"]
        source = {
            "pbf": _rel(pbf),
            "sha256": _sha256(pbf),
            "bytes": pbf.stat().st_size,
            "features_with_design_ref": scan["features_with_design_ref"],
            "ways_with_design_ref": scan["ways"],
            "relations_with_design_ref": scan["relations"],
            "building_series_tag": scan.get("building_series", {}),
        }
    else:
        payload = json.loads(Path(args.counts).read_text(encoding="utf-8"))
        counts = _as_counts(payload)
        source = {"counts_file": _rel(Path(args.counts))}
        if isinstance(payload, dict) and "source" in payload:
            source = payload["source"]
    doc = build_alias_map(counts, source=source)
    out = Path(args.out or DEFAULT_MAP)
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps(doc, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    c = doc["counts"]
    print(f"wrote {out}")
    print(
        "raw values {raw_values} / occurrences {raw_occurrences}; "
        "families {families}; designators {designators}; "
        "single-family coverage {occurrence_coverage_single_family:.1%}; "
        "unresolved occurrences {occurrences_unresolved}".format(**c)
    )
    return 0


def cmd_summary(args) -> int:
    doc = load_alias_map(Path(args.map) if args.map else None)
    print(json.dumps(doc["counts"], ensure_ascii=False, indent=2))
    print("top families:")
    for fam in doc["families"][:20]:
        print(f"  {fam['family']}: {fam['occurrences']} ({len(fam['designators'])} designators)")
    print(f"unresolved values ({len(doc.get('unresolved', []))}):")
    for u in doc.get("unresolved", [])[:20]:
        print(f"  {u['value']!r} ×{u['occurrences']} -- {u['reason']}")
    return 0


def cmd_classify(args) -> int:
    doc = load_alias_map(Path(args.map) if args.map else None)
    for value in args.values:
        print(json.dumps(parse_design_ref(value, doc), ensure_ascii=False, indent=2))
    return 0


def main(argv=None) -> int:
    p = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    sub = p.add_subparsers(dest="command")

    b = sub.add_parser("build", help="build the alias map")
    src = b.add_mutually_exclusive_group(required=True)
    src.add_argument("--pbf", help="OSM PBF to scan with pyosmium")
    src.add_argument("--counts", help="JSON raw design:ref -> count (or list of pairs)")
    b.add_argument("--out", default=str(DEFAULT_MAP))
    b.set_defaults(func=cmd_build)

    s = sub.add_parser("summary", help="print map counts and top families")
    s.add_argument("--map", default=None)
    s.set_defaults(func=cmd_summary)

    c = sub.add_parser("classify", help="parse one or more design:ref values")
    c.add_argument("values", nargs="+")
    c.add_argument("--map", default=None)
    c.set_defaults(func=cmd_classify)

    args = p.parse_args(argv)
    if not getattr(args, "func", None):
        p.print_help()
        return 1
    return args.func(args)


if __name__ == "__main__":
    raise SystemExit(main())
