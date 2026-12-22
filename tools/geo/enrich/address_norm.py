#!/usr/bin/env python3
"""Conservative Moscow address normalization for OpenStreetMap address tags.

Scope: ``addr:housenumber``, ``addr:street`` and ``addr:place`` as mapped in
Russian OSM (see https://wiki.openstreetmap.org/wiki/RU:Адреса).  The module is
deliberately conservative: it only emits a canonical match key for an address
that parsed completely and unambiguously.  Everything else keeps its raw text,
its recognised components and an explicit flag, and gets ``match_key=None``.

Design rules
------------
* The house base, корпус (``k``), строение (``s``), литера (``lit``), владение
  (``vl``) and the rarer сооружение/флигель parts are separate components and
  are never conflated.  ``1 к2``, ``1 с2`` and ``1`` are three different keys.
* Word order of streets is canonicalised: the street type is moved in front and
  expanded (``ул. Тверская``, ``Тверская ул.`` -> ``улица тверская``).  The street
  type stays part of the key, so ``улица мира`` != ``проспект мира``.
* ``addr:street`` and ``addr:place`` are kept in separate namespaces and never
  merged with each other.  When both are present the street is the grouping
  key; the row is flagged ``both_street_place`` for review (a settlement in
  addr:place + a street is legitimate Russian tagging).
* Multiple addresses (``39; 41``, ``20 с1,2,4,7``) are never joined into one
  key: status ``multi`` and match_key None.
* Unicode NFC, typographic dashes folded to ``-``, ``ё`` folded to ``е`` in
  keys, and the common Latin->Cyrillic homoglyphs in house numbers are mapped
  (``10 c1`` -> ``10 с1``, ``1A`` -> ``1а``).  The raw text is always retained.
* ``match_key`` is a JSON array (UTF-8, no spaces) and only exists when
  ``status == "ok"``.  Field order is fixed, so equality is exact and stable:
  ``[namespace, group_key, base_kind, house_norm, corpus, structure, letter,
  extras]``.  ``extras`` is a list of ``[kind, value]`` pairs.

Public API::

    from address_norm import normalize_address, normalize_record
    r = normalize_address(housenumber="48А к2", street="ул. Тверская")
    r.as_dict()   # full auditable record
    r.match_key   # canonical key or None
    normalize_record(osm_tags_dict)

CLI (JSON lines -> JSON lines)::

    .venv/bin/python tools/geo/enrich/address_norm.py --jsonl < rows.jsonl

Rows may be plain ``{"housenumber","street","place"}`` objects or OSM tag
dicts (``addr:*`` keys), optionally wrapped as ``{"tags": {...}}``.
"""
from __future__ import annotations

import argparse
import json
import re
import sys
import unicodedata
from dataclasses import dataclass, field
from typing import Any, Iterable, Mapping

SCHEMA = "d05-address-norm-v1"

STATUS_OK = "ok"
STATUS_NONSTANDARD = "nonstandard"
STATUS_MULTI = "multi"
STATUS_MISSING_GROUP = "missing_group"
STATUS_EMPTY = "empty"

__all__ = [
    "SCHEMA",
    "NormalizedAddress",
    "normalize_address",
    "normalize_record",
    "normalize_housenumber",
    "normalize_street",
    "normalize_place",
]

# ---------------------------------------------------------------------------
# Text cleaning and folding
# ---------------------------------------------------------------------------

_DASH_TRANSLATION = str.maketrans({
    "\u2010": "-", "\u2011": "-", "\u2012": "-", "\u2013": "-",
    "\u2014": "-", "\u2015": "-", "\u2212": "-",
    "\u00a0": " ", "\u202f": " ", "\u2009": " ",
})

# Latin letters routinely typed instead of the visually identical Cyrillic
# letters in Russian house numbers (10 c1 -> 10 с1, 1A -> 1а, 110B -> 110в).
# Same table as d06-norm-v1 for cross-walk parity.
_HOMOGLYPHS = str.maketrans(
    "abcehkmoptxyABCEHKMOPTXY",
    "авсенкмортухавсенкмортух",
)

_PUNCT_FOR_NAMES = re.compile(r"[«»\"'().,;:№]")
_NON_NAME = re.compile(r"[^0-9a-zа-я\-\s/]")


def _clean(raw: Any) -> str:
    """NFC text with typographic spaces/dashes normalised; raw is not mutated."""
    if raw is None:
        return ""
    s = unicodedata.normalize("NFC", str(raw))
    s = s.translate(_DASH_TRANSLATION)
    return " ".join(s.split())


def _fold(raw: Any) -> str:
    """Lower-case key text: ё->е, punctuation -> spaces, hyphen/slash kept."""
    s = _clean(raw).lower().replace("ё", "е")
    s = _PUNCT_FOR_NAMES.sub(" ", s)
    s = _NON_NAME.sub(" ", s)
    return " ".join(s.split())


# ---------------------------------------------------------------------------
# Street / place type vocabularies (folded tokens -> canonical folded type)
# ---------------------------------------------------------------------------

_STREET_SINGLE = {
    "ул": "улица", "улица": "улица",
    "пр-т": "проспект", "пр-кт": "проспект", "пркт": "проспект",
    "просп": "проспект", "проспект": "проспект",
    "пер": "переулок", "переулок": "переулок",
    "наб": "набережная", "набережная": "набережная",
    "б-р": "бульвар", "бул": "бульвар", "бульв": "бульвар", "бульвар": "бульвар",
    "ш": "шоссе", "шоссе": "шоссе",
    "пл": "площадь", "площадь": "площадь",
    "туп": "тупик", "тупик": "тупик",
    "ал": "аллея", "аллея": "аллея",
    "пр-д": "проезд", "пр-езд": "проезд", "проезд": "проезд",
    "мкр": "микрорайон", "мкр-н": "микрорайон", "микрорайон": "микрорайон",
    "кв-л": "квартал", "квартал": "квартал",
}
_STREET_PHRASES: dict[str, str] = {}
_STREET_AMBIGUOUS = frozenset({"пр"})  # проспект or проезд - do not guess

_PLACE_SINGLE = {
    "пос": "поселок", "поселок": "поселок",
    "дер": "деревня", "деревня": "деревня",
    "село": "село",
    "снт": "снт", "тсн": "тсн", "днп": "днп", "кп": "кп", "тлпх": "тлпх",
    "мкр": "микрорайон", "мкр-н": "микрорайон", "микрорайон": "микрорайон",
    "кв-л": "квартал", "квартал": "квартал",
    "р-н": "район", "район": "район",
    "г": "город", "город": "город",
    "поселение": "поселение", "тер": "территория", "территория": "территория",
    "станица": "станица", "хутор": "хутор",
    "жк": "жилой комплекс",
}
_PLACE_PHRASES = {
    "коттеджный поселок": "коттеджный поселок",
    "жилой комплекс": "жилой комплекс",
    "жилой район": "жилой район",
    "военный городок": "военный городок",
    "садовое товарищество": "садовое товарищество",
    "дачный поселок": "дачный поселок",
    "садоводческое товарищество": "садоводческое товарищество",
}
_PLACE_AMBIGUOUS = frozenset({"с", "п"})  # село/садовое товарищество, посёлок/поселение


def _extract_type(tokens: list[str], single: dict[str, str], phrases: dict[str, str],
                  ambiguous: frozenset[str], flag_prefix: str,
                  flags: list[str]) -> tuple[str | None, list[str]]:
    """Return (canonical type, name tokens) from a folded token list."""
    if len(tokens) > 1:
        for k in (3, 2):
            if len(tokens) > k:
                head = " ".join(tokens[:k])
                if head in phrases:
                    return phrases[head], tokens[k:]
                tail = " ".join(tokens[-k:])
                if tail in phrases:
                    return phrases[tail], tokens[:-k]
        if tokens[0] in single:
            return single[tokens[0]], tokens[1:]
        if tokens[-1] in single:
            return single[tokens[-1]], tokens[:-1]
        if tokens[0] in ambiguous or tokens[-1] in ambiguous:
            flags.append(flag_prefix + "_type_ambiguous")
    return None, tokens


def _normalize_name(raw: Any, single: dict[str, str], phrases: dict[str, str],
                    ambiguous: frozenset[str], kind: str) -> dict[str, Any]:
    """Sharable street/place normalizer.  Returns a small result dict."""
    clean = _clean(raw)
    out: dict[str, Any] = {
        "norm": None, "key": None, "name_key": None, "type": None,
        "multi": (), "flags": [], "ok": False, "raw_present": bool(clean),
    }
    if not clean:
        return out
    if ";" in clean:
        parts = [p.strip() for p in clean.split(";") if p.strip()]
        if len(parts) > 1:
            out["multi"] = tuple(parts)
            out["flags"].append("multi_" + kind)
            return out
    folded = _fold(clean)
    tokens = folded.split()
    if not tokens:
        out["flags"].append("empty_" + kind + "_name")
        return out
    flags: list[str] = out["flags"]
    type_word, name_tokens = _extract_type(
        tokens, single, phrases, ambiguous, kind, flags)
    if not name_tokens:
        flags.append("empty_" + kind + "_name")
        return out
    name_key = " ".join(name_tokens)
    out["type"] = type_word
    out["name_key"] = name_key
    out["norm"] = (type_word + " " + name_key) if type_word else name_key
    out["key"] = out["norm"]
    out["ok"] = not any(f.endswith("_type_ambiguous") for f in flags)
    if not out["ok"]:
        out["key"] = None
    return out


def normalize_street(raw: Any) -> dict[str, Any]:
    """Normalise one addr:street value.  Returns dict with key/norm/type/flags."""
    r = _normalize_name(raw, _STREET_SINGLE, _STREET_PHRASES, _STREET_AMBIGUOUS, "street")
    return {"street_norm": r["norm"], "street_key": r["key"],
            "street_name_key": r["name_key"], "street_type": r["type"],
            "multi_values": list(r["multi"]), "flags": r["flags"], "ok": r["ok"]}


def normalize_place(raw: Any) -> dict[str, Any]:
    """Normalise one addr:place value.  Kept in its own namespace (never a street)."""
    r = _normalize_name(raw, _PLACE_SINGLE, _PLACE_PHRASES, _PLACE_AMBIGUOUS, "place")
    return {"place_norm": r["norm"], "place_key": r["key"],
            "place_name_key": r["name_key"], "place_type": r["type"],
            "multi_values": list(r["multi"]), "flags": r["flags"], "ok": r["ok"]}


# ---------------------------------------------------------------------------
# Housenumber grammar
# ---------------------------------------------------------------------------

# Value of a suffix: digits with an optional trailing letter, or a lone letter.
# The lookahead (?![кс]\d) keeps "к2с1" from being eaten as one value.
_SUFFIX_VALUE = (
    r"(?:\d+(?:(?![кс]\d)[а-яa-z])?(?:[-/]\d+(?:(?![кс]\d)[а-яa-z])?)*"
    r"|[а-яa-z](?=$|\s))"
)

_SUFFIX_PATTERNS = [
    ("corpus", re.compile(r"^(?:корпус|корп|кор|к)\s*(" + _SUFFIX_VALUE + r")")),
    ("structure", re.compile(r"^(?:строение|строения|строен|стр|с)\s*(" + _SUFFIX_VALUE + r")")),
    ("letter", re.compile(r"^(?:литера|литер|лит)\s*([0-9а-яa-z]{1,3})")),
    ("сооружение", re.compile(r"^(?:сооружение|соор)\s*(" + _SUFFIX_VALUE + r")")),
    ("флигель", re.compile(r"^(?:флигель|фл)\s*(" + _SUFFIX_VALUE + r")")),
]
_EXTRA_ABBR = {"сооружение": "соор", "флигель": "фл"}
_EXTRA_ORDER = {"сооружение": 0, "флигель": 1}
_NO_NUMBER_RE = re.compile(r"^(?:б\s*/\s*н|бн|без\s+номера|б\s+н|н\s*/\s*д)$")
_OWNERSHIP_RE = re.compile(r"^(?:владение|влд|влад|вл)\s*")
_HOUSE_PREFIX_RE = re.compile(r"^(?:дом|д)\s*(?=\d)")
_CORPUS_ONLY_RE = re.compile(r"^(?:корпус|корп|кор|к)\s*(" + _SUFFIX_VALUE + r")(?=$|\s)")
_STRUCTURE_ONLY_RE = re.compile(
    r"^(?:строение|строения|строен|стр|с)\s*(" + _SUFFIX_VALUE + r")(?=$|\s)")
_ALPHA_RE = re.compile(r"[а-яa-z]")


def _starts_suffix(s: str, pos: int) -> bool:
    """True when a suffix keyword (with its value) starts at ``pos``."""
    tail = s[pos:]
    return any(pat.match(tail) for _kind, pat in _SUFFIX_PATTERNS)


def _take_base_letter(s: str, pos: int) -> tuple[str, int]:
    """Take one house letter unless it actually starts a suffix keyword.

    This is what keeps ``52стр11`` = 52 + строение 11 (not house 52с) and
    ``20корп1`` = 20 + корпус 1, while ``48А`` / ``48АлитБ`` still accept the
    base letter.
    """
    if pos < len(s) and _ALPHA_RE.fullmatch(s[pos]) and not _starts_suffix(s, pos):
        return s[pos], pos + 1
    return "", pos


def _match_base(s: str) -> tuple[str, int] | None:
    """Parse the house base at the start of ``s``; return (base, end_pos)."""
    m = re.match(r"^\d+", s)
    if m is None:
        return None
    base = m.group(0)
    pos = m.end()
    let, pos = _take_base_letter(s, pos)
    base += let
    # Compound base numbers: 2/10, 17-23, 2-4/44, 30/1/2, 11-13/1.
    while pos < len(s) and s[pos] in "-/":
        m2 = re.match(r"^[-/]\d+", s[pos:])
        if m2 is None:
            break
        base += m2.group(0)
        pos += m2.end()
        let2, pos = _take_base_letter(s, pos)
        base += let2
    return base, pos


def _empty_house() -> dict[str, Any]:
    return {
        "multi": (), "flags": [], "base_kind": None, "base": None,
        "corpus": None, "structure": None, "letter": None, "extras": [],
        "unparsed": None, "house_norm": None, "housenumber_norm": None,
        "ok": False,
    }


def _format_house(base_kind: str | None, base: str | None, corpus: str | None,
                  structure: str | None, letter: str | None,
                  extras: list[tuple[str, str]]) -> str | None:
    """Canonical lower-case housenumber string: 48а к2 с1 литб соор3."""
    if base_kind is None:
        return None
    parts: list[str] = []
    if base_kind == "corpus_only":
        parts.append("к" + (corpus or ""))
    elif base_kind == "structure_only":
        parts.append("с" + (structure or ""))
        if corpus:
            parts.append("к" + corpus)
    elif base_kind == "ownership":
        parts.append("вл" + (base or ""))
        if corpus:
            parts.append("к" + corpus)
    else:
        parts.append(base or "")
        if corpus:
            parts.append("к" + corpus)
    if structure and base_kind != "structure_only":
        parts.append("с" + structure)
    if letter:
        parts.append("лит" + letter)
    for kind, value in sorted(extras, key=lambda kv: (_EXTRA_ORDER.get(kv[0], 9), kv[1])):
        parts.append(_EXTRA_ABBR.get(kind, kind) + value)
    return " ".join(p for p in parts if p) or None


def _parse_house_core(s: str) -> dict[str, Any]:
    """Parse a single already-cleaned (lower-case, homoglyph-mapped) house string."""
    out = _empty_house()
    flags: list[str] = out["flags"]
    s = re.sub(r"\s+", " ", s.replace(".", " ")).strip()
    if not s:
        return out
    if _NO_NUMBER_RE.match(s):
        flags.append("no_number")
        out["unparsed"] = s
        return out
    if " " in s and "  " in s:
        s = " ".join(s.split())

    ownership = False
    m = _OWNERSHIP_RE.match(s)
    if m and m.end() < len(s) and s[m.end():m.end() + 1].isdigit():
        ownership = True
        s = s[m.end():].lstrip()
    m = _HOUSE_PREFIX_RE.match(s)
    if m:
        flags.append("house_prefix_stripped")
        s = s[m.end():].lstrip()
    if not s:
        flags.append("unrecognized_housenumber")
        return out

    corpus: str | None = None
    structure: str | None = None
    letter: str | None = None
    extras: list[tuple[str, str]] = []
    base: str | None = None
    base_kind: str | None = None
    rest: str

    m = _CORPUS_ONLY_RE.match(s)
    sm = _STRUCTURE_ONLY_RE.match(s) if not ownership else None
    if sm:
        base_kind = "structure_only"
        structure = sm.group(1)
        rest = s[sm.end():].strip()
    elif m and (not ownership):
        base_kind = "corpus_only"
        corpus = m.group(1)
        rest = s[m.end():].strip()
    else:
        matched_base = _match_base(s)
        if matched_base is None:
            flags.append("unrecognized_housenumber")
            out["unparsed"] = s
            return out
        base, end_pos = matched_base
        base_kind = "ownership" if ownership else "house"
        rest = s[end_pos:].strip()

    seen_suffix = False
    while rest:
        rest = rest.lstrip(" ,")
        if not rest:
            break
        matched = None
        for kind, pat in _SUFFIX_PATTERNS:
            mm = pat.match(rest)
            if mm:
                matched = (kind, mm.group(1), mm.end())
                break
        if matched is not None:
            kind, value, end = matched
            if kind == "corpus":
                if corpus is not None:
                    flags.append("duplicate_housenumber_suffix")
                    break
                corpus = value
            elif kind == "structure":
                if structure is not None:
                    flags.append("duplicate_housenumber_suffix")
                    break
                structure = value
            elif kind == "letter":
                if letter is not None:
                    flags.append("duplicate_housenumber_suffix")
                    break
                letter = value
            else:
                if any(k == kind for k, _ in extras):
                    flags.append("duplicate_housenumber_suffix")
                    break
                extras.append((kind, value))
            seen_suffix = True
            rest = rest[end:].lstrip(" ,")
            continue
        # A bare letter after the number (e.g. "48 А") is the house letter;
        # after a suffix (e.g. "48 к2 А") it is a литerad letter.
        if letter is None and re.match(r"^[а-яa-z](?=$|\s)", rest):
            if (not seen_suffix and base is not None and base[-1:].isdigit()):
                base += rest[0]
            else:
                letter = rest[0]
            flags.append("letter_spaced")
            rest = rest[1:].lstrip(" ,")
            continue
        break

    if rest:
        out["unparsed"] = rest
        flags.append("unparsed_housenumber")

    out["base_kind"] = base_kind
    out["base"] = base
    out["corpus"] = corpus
    out["structure"] = structure
    out["letter"] = letter
    out["extras"] = extras
    if base_kind == "corpus_only":
        out["house_norm"] = "к" + (corpus or "")
    elif base_kind == "structure_only":
        out["house_norm"] = "с" + (structure or "")
    elif base_kind == "ownership":
        out["house_norm"] = "вл" + (base or "")
    else:
        out["house_norm"] = base
    out["housenumber_norm"] = _format_house(
        base_kind, base, corpus, structure, letter, extras)
    out["ok"] = (
        base_kind is not None
        and not any(f in ("unparsed_housenumber", "duplicate_housenumber_suffix") for f in flags)
    )
    return out


def _house_prepare(raw: Any) -> str:
    s = _clean(raw).lower().replace("ё", "е")
    s = s.translate(_HOMOGLYPHS)
    s = s.replace("«", " ").replace("»", " ").replace("\"", " ").replace("'", " ")
    s = s.replace("(", " ").replace(")", " ")
    s = re.sub(r"(?<=\d)\s*-\s*(?=\d)", "-", s)
    s = re.sub(r"\s*/\s*", "/", s)
    return " ".join(s.split())


def normalize_housenumber(raw: Any) -> dict[str, Any]:
    """Normalise one addr:housenumber value into auditable components."""
    out = _empty_house()
    latin = any(ch.isascii() and ch.isalpha() for ch in _clean(raw))
    s = _house_prepare(raw)
    if not s:
        out["flags"].append("missing_housenumber")
        return out
    # 1) semicolon list = several houses, never one key.
    if ";" in s:
        parts = [p.strip() for p in s.split(";") if p.strip()]
        if len(parts) > 1:
            out["multi"] = tuple(parts)
            out["flags"].append("multi_housenumber")
            if latin:
                out["flags"].append("latin_homoglyph")
            return out
    # 2) A comma can separate suffixes ("61, стр. 1") or list houses
    #    ("39, 41").  Try one house first; only then treat it as a list.
    if "," in s:
        joined = _parse_house_core(s.replace(",", " "))
        if joined["ok"]:
            joined["flags"].append("comma_joined")
            if latin:
                joined["flags"].append("latin_homoglyph")
            return joined
        parts = [p.strip() for p in s.split(",") if p.strip()]
        if len(parts) > 1:
            parsed = [_parse_house_core(p) for p in parts]
            if all(p["ok"] for p in parsed):
                out["multi"] = tuple(p["housenumber_norm"] for p in parsed)
                out["flags"].append("multi_housenumber")
                if latin:
                    out["flags"].append("latin_homoglyph")
                return out
        # fall through: report the joined parser's failure for auditability
        if latin:
            joined["flags"].append("latin_homoglyph")
        return joined
    res = _parse_house_core(s)
    if latin:
        res["flags"].append("latin_homoglyph")
    return res


# ---------------------------------------------------------------------------
# Whole-address assembly
# ---------------------------------------------------------------------------

@dataclass
class NormalizedAddress:
    """Auditable result of normalizing one OSM address triple."""

    raw: dict[str, str | None]
    status: str
    flags: tuple[str, ...]
    namespace: str | None
    street_norm: str | None
    street_key: str | None
    street_name_key: str | None
    street_type: str | None
    place_norm: str | None
    place_key: str | None
    place_name_key: str | None
    place_type: str | None
    base_kind: str | None
    house_norm: str | None
    housenumber_norm: str | None
    corpus: str | None
    structure: str | None
    letter: str | None
    extras: tuple[tuple[str, str], ...]
    unparsed: str | None
    multi_field: str | None
    multi_values: tuple[str, ...]
    match_key: str | None
    schema: str = SCHEMA

    def as_dict(self) -> dict[str, Any]:
        return {
            "schema": self.schema,
            "raw": dict(self.raw),
            "status": self.status,
            "flags": list(self.flags),
            "namespace": self.namespace,
            "street_norm": self.street_norm,
            "street_key": self.street_key,
            "street_name_key": self.street_name_key,
            "street_type": self.street_type,
            "place_norm": self.place_norm,
            "place_key": self.place_key,
            "place_name_key": self.place_name_key,
            "place_type": self.place_type,
            "base_kind": self.base_kind,
            "house_norm": self.house_norm,
            "housenumber_norm": self.housenumber_norm,
            "corpus": self.corpus,
            "structure": self.structure,
            "letter": self.letter,
            "extras": [list(x) for x in self.extras],
            "unparsed": self.unparsed,
            "multi_field": self.multi_field,
            "multi_values": list(self.multi_values),
            "match_key": self.match_key,
        }


def _make_match_key(namespace: str, group_key: str, base_kind: str,
                    house_norm: str, corpus: str | None, structure: str | None,
                    letter: str | None, extras: Iterable[Iterable[str]]) -> str:
    """Stable JSON-array match key; positional fields, UTF-8, no whitespace."""
    payload = [
        namespace, group_key, base_kind, house_norm, corpus, structure, letter,
        [list(x) for x in extras],
    ]
    return json.dumps(payload, ensure_ascii=False, separators=(",", ":"))


def normalize_address(housenumber: Any = None, street: Any = None,
                      place: Any = None) -> NormalizedAddress:
    """Normalise one OSM address triple into a conservative, auditable record.

    ``status`` is ``ok`` only when a match_key exists; see the module doc and
    docs/data/ADDRESS_NORMALIZATION.md for the complete field and flag table.
    """
    raw = {
        "housenumber": None if housenumber is None else str(housenumber),
        "street": None if street is None else str(street),
        "place": None if place is None else str(place),
    }
    hn = normalize_housenumber(housenumber)
    st = normalize_street(street)
    pl = normalize_place(place)
    flags: list[str] = []
    flags.extend(hn.get("flags", []))
    flags.extend(st.get("flags", []))
    flags.extend(pl.get("flags", []))

    hn_present = bool(_clean(housenumber))
    st_present = bool(_clean(street))
    pl_present = bool(_clean(place))

    multi_field: str | None = None
    multi_values: tuple[str, ...] = ()
    if hn.get("multi"):
        multi_field, multi_values = "housenumber", tuple(hn["multi"])
    elif st.get("multi_values"):
        multi_field, multi_values = "street", tuple(st["multi_values"])
    elif pl.get("multi_values"):
        multi_field, multi_values = "place", tuple(pl["multi_values"])

    namespace: str | None = None
    group_key: str | None = None
    if st_present and st.get("street_key"):
        namespace, group_key = "street", st["street_key"]
    elif pl_present and pl.get("place_key"):
        namespace, group_key = "place", pl["place_key"]

    if not hn_present and not st_present and not pl_present:
        return NormalizedAddress(
            raw=raw, status=STATUS_EMPTY, flags=("empty",), namespace=None,
            street_norm=None, street_key=None, street_name_key=None, street_type=None,
            place_norm=None, place_key=None, place_name_key=None, place_type=None,
            base_kind=None, house_norm=None, housenumber_norm=None, corpus=None,
            structure=None, letter=None, extras=(), unparsed=None,
            multi_field=None, multi_values=(), match_key=None,
        )

    if multi_field is not None:
        return NormalizedAddress(
            raw=raw, status=STATUS_MULTI, flags=tuple(dict.fromkeys(flags + ["multi_value"])),
            namespace=None,
            street_norm=st.get("street_norm"), street_key=st.get("street_key"),
            street_name_key=st.get("street_name_key"), street_type=st.get("street_type"),
            place_norm=pl.get("place_norm"), place_key=pl.get("place_key"),
            place_name_key=pl.get("place_name_key"), place_type=pl.get("place_type"),
            base_kind=hn.get("base_kind") if multi_field != "housenumber" else None,
            house_norm=hn.get("house_norm") if multi_field != "housenumber" else None,
            housenumber_norm=hn.get("housenumber_norm") if multi_field != "housenumber" else None,
            corpus=hn.get("corpus") if multi_field != "housenumber" else None,
            structure=hn.get("structure") if multi_field != "housenumber" else None,
            letter=hn.get("letter") if multi_field != "housenumber" else None,
            extras=tuple(hn.get("extras", [])) if multi_field != "housenumber" else (),
            unparsed=hn.get("unparsed") if multi_field != "housenumber" else None,
            multi_field=multi_field, multi_values=multi_values, match_key=None,
        )

    # Decide whether the address can get a match key at all.
    blocking = False
    if not hn_present:
        flags.append("missing_housenumber")
        blocking = True
    elif not hn.get("ok"):
        blocking = True
    if not st_present and not pl_present:
        flags.append("missing_street")
        blocking = True
    if st_present and pl_present:
        flags.append("both_street_place")
    if st_present and not st.get("ok"):
        blocking = True
    if pl_present and not pl.get("ok"):
        blocking = True
    if namespace is None:
        blocking = True

    flags = list(dict.fromkeys(flags))
    if not blocking and hn_present and namespace and group_key and hn.get("housenumber_norm"):
        status = STATUS_OK
        match_key = _make_match_key(
            namespace, group_key, hn["base_kind"], hn["house_norm"],
            hn.get("corpus"), hn.get("structure"), hn.get("letter"),
            hn.get("extras", []),
        )
    else:
        match_key = None
        if hn_present and hn.get("ok") and not st_present and not pl_present:
            status = STATUS_MISSING_GROUP
        else:
            status = STATUS_NONSTANDARD

    return NormalizedAddress(
        raw=raw, status=status, flags=tuple(flags), namespace=namespace,
        street_norm=st.get("street_norm"), street_key=st.get("street_key"),
        street_name_key=st.get("street_name_key"), street_type=st.get("street_type"),
        place_norm=pl.get("place_norm"), place_key=pl.get("place_key"),
        place_name_key=pl.get("place_name_key"), place_type=pl.get("place_type"),
        base_kind=hn.get("base_kind"), house_norm=hn.get("house_norm"),
        housenumber_norm=hn.get("housenumber_norm"), corpus=hn.get("corpus"),
        structure=hn.get("structure"), letter=hn.get("letter"),
        extras=tuple(hn.get("extras", [])), unparsed=hn.get("unparsed"),
        multi_field=None, multi_values=(), match_key=match_key,
    )


def normalize_record(tags: Mapping[str, Any]) -> NormalizedAddress:
    """Normalize an OSM tag mapping (or a plain housenumber/street/place dict)."""
    if not isinstance(tags, Mapping):
        raise TypeError("normalize_record expects a mapping of tags")
    if any(k in tags for k in ("addr:housenumber", "addr:street", "addr:place")):
        return normalize_address(
            tags.get("addr:housenumber"), tags.get("addr:street"), tags.get("addr:place"))
    return normalize_address(
        tags.get("housenumber"), tags.get("street"), tags.get("place"))


# ---------------------------------------------------------------------------
# CLI
# ---------------------------------------------------------------------------

def _iter_jsonl(stream: Iterable[str]) -> Iterable[dict[str, Any]]:
    for line in stream:
        line = line.strip()
        if not line:
            continue
        obj = json.loads(line)
        if isinstance(obj, dict) and isinstance(obj.get("tags"), Mapping):
            obj = obj["tags"]
        if isinstance(obj, dict):
            yield obj


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(
        description="Normalize Moscow OSM addresses (stdin JSON lines -> stdout JSON lines).")
    ap.add_argument("--jsonl", action="store_true",
                    help="read JSON objects from stdin and emit normalized JSON lines")
    args = ap.parse_args(argv)
    if not args.jsonl:
        ap.print_help()
        return 0
    for obj in _iter_jsonl(sys.stdin):
        print(json.dumps(normalize_record(obj).as_dict(), ensure_ascii=False))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
