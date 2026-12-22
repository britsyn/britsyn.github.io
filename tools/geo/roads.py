"""Road class, width and bridge/tunnel rules for the BIKE MOSCOW pipeline.

Class codes are the ARCHITECTURE.md contract:
 0 motorway, 1 trunk, 2 primary, 3 secondary, 4 tertiary, 5 residential,
 6 service, 7 living_street, 8 pedestrian, 9 footway, 10 cycleway, 11 path,
 12 other.

Non-driveable pedestrian, cycle and path classes are kept (they are major
bike/walking routes). construction/proposed and point-like highway values are
dropped; tunnel=yes roads are dropped rather than rendered as floating roofs.
"""
from __future__ import annotations

from heights import parse_length

HIGHWAY_CLASS = {
    "motorway": 0, "motorway_link": 0,
    "trunk": 1, "trunk_link": 1,
    "primary": 2, "primary_link": 2,
    "secondary": 3, "secondary_link": 3,
    "tertiary": 4, "tertiary_link": 4,
    "residential": 5, "unclassified": 5,
    "service": 6,
    "living_street": 7,
    "pedestrian": 8,
    "footway": 9,
    "cycleway": 10,
    "path": 11,
    # Everything below is mapped to the catch-all bike-adjacent class 12.
    "track": 12, "steps": 12, "bridleway": 12, "busway": 12,
    "raceway": 12, "corridor": 12, "platform": 12, "road": 12,
    "via_ferrata": 12,
}

# highway=* values that are not usable linear routes (or that the brief asks
# us to omit). `construction` / `proposed` must never reach the tiles.
SKIP_HIGHWAYS = {
    "construction", "proposed", "bus_stop", "rest_area", "street_lamp",
    "elevator", "services", "escalator",
}

# Default carriageway/path width in metres, by class code.
BASE_WIDTH = {
    0: 18.0, 1: 16.0, 2: 13.0, 3: 11.0, 4: 9.0, 5: 6.5,
    6: 4.5, 7: 5.0, 8: 6.0, 9: 2.5, 10: 2.5, 11: 1.8, 12: 2.0,
}

ROAD_CLASS_COUNT = 13


def class_for_highway(value):
    """Return class 0..12, or None if the highway value is not delivered."""
    v = str(value or "").strip().lower()
    if not v or v in SKIP_HIGHWAYS:
        return None
    return HIGHWAY_CLASS.get(v)  # unknown -> None (recorded as skipped)


def road_width(tags, cls: int) -> float:
    """Choose a sensible width in metres from tags, else a class default."""
    w = parse_length(tags.get("width"))
    if w is not None and 1.0 <= w <= 60.0:
        return round(w, 1)

    lanes = parse_length(tags.get("lanes"))
    if lanes is not None and 1 <= lanes <= 12 and cls <= 5:
        return round(min(45.0, max(2.5, lanes * 3.4)), 1)

    return BASE_WIDTH.get(cls, 2.0)


def is_bridge(tags) -> bool:
    v = tags.get("bridge")
    if v is None:
        return False
    return str(v).strip().lower() not in ("no", "false", "0", "none", "")


def is_tunnel(tags) -> bool:
    v = tags.get("tunnel")
    if v is None:
        return False
    return str(v).strip().lower() not in ("no", "false", "0", "none", "")


def clean_name(tags):
    for key in ("name", "name:ru"):
        v = tags.get(key)
        if v:
            name = " ".join(str(v).split()).strip()
            if name:
                return name
    return None

# lower / alternate names helpers used by the search index live with the builder
