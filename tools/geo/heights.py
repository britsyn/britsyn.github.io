"""Height, floor and year estimation for OSM buildings.

Explicit OSM `height` tags are treated as measured. `building:levels` is an
estimate (levels * 3.2 + 1 m). Everything else uses a deterministic fallback
that depends on style and a stable (hashlib) seed -- never Python's salted hash.
"""
from __future__ import annotations

import hashlib
import re

# style code -> (low, high) fallback height range in metres.
STYLE_HEIGHT_RANGE = {
    0: (8.0, 16.0),    # historic
    1: (20.0, 55.0),   # Stalin
    2: (22.0, 60.0),   # Soviet panel
    3: (18.0, 80.0),   # modern
    4: (8.0, 18.0),    # industrial
    5: (12.0, 32.0),   # civic
    6: (12.0, 32.0),   # religious
    7: (80.0, 200.0),  # glass tower (rare)
}

HEIGHT_MIN_M = 1.5
HEIGHT_MAX_M = 700.0  # above this an OSM height is treated as bad data

_NUM_RE = re.compile(r"[-+]?\d+(?:[.,]\d+)?")
_YEAR_RE = re.compile(r"(?<!\d)(1[5-9]\d{2}|20[0-2]\d)(?!\d)")


def parse_length(raw):
    """Parse an OSM length in metres. Supports m (default) and feet.

    Returns a float in metres or None. Examples: '12', '12.5 m', '40 ft',
    '40\'', '12,5'. Only the first number is used ('10;12' -> 10).
    """
    if raw is None:
        return None
    s = str(raw).strip().lower().replace(",", ".")
    if not s:
        return None
    m = _NUM_RE.search(s)
    if not m:
        return None
    try:
        v = float(m.group(0))
    except ValueError:
        return None
    if "ft" in s or "feet" in s or "foot" in s or "'" in s or "фут" in s:
        v *= 0.3048
    return v


def parse_year(raw):
    """Pull a plausible 4-digit year out of an OSM date string."""
    if raw is None:
        return None
    m = _YEAR_RE.search(str(raw))
    if not m:
        return None
    y = int(m.group(1))
    if 1500 <= y <= 2030:
        return y
    return None


def parse_levels(tags):
    """Return above-ground levels as a float, or None."""
    for key in ("building:levels", "levels", "building:levels:aboveground"):
        v = parse_length(tags.get(key))
        if v is not None and 0 < v <= 130:
            return v
    return None


def fallback_height(style: int, seed_key: str) -> float:
    """Deterministic style-aware fallback height (metres, rounded to 0.1)."""
    lo, hi = STYLE_HEIGHT_RANGE.get(style, (12.0, 40.0))
    digest = hashlib.blake2b(seed_key.encode("utf-8"), digest_size=8).digest()
    h = int.from_bytes(digest, "little")
    t = (h % 1000003) / 1000002.0
    return round(lo + (hi - lo) * t, 1)


def estimate_height(tags, style: int, seed_key: str):
    """Return (height_metres, source).

    source is one of: 'height_tag' (measured), 'levels' (estimated),
    'fallback' (inferred from style + stable hash).
    """
    h = parse_length(tags.get("height"))
    if h is not None and HEIGHT_MIN_M <= h <= HEIGHT_MAX_M:
        return round(h, 1), "height_tag"

    levels = parse_levels(tags)
    if levels is not None:
        h = levels * 3.2 + 1.0
        if HEIGHT_MIN_M <= h <= HEIGHT_MAX_M:
            return round(h, 1), "levels"

    return fallback_height(style, seed_key), "fallback"
