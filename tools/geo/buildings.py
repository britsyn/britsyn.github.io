"""Building attribute classification for the BIKE MOSCOW geodata pipeline.

Style codes (src/types.ts / ARCHITECTURE.md):
  0 historic, 1 Stalin, 2 Soviet panel, 3 modern,
  4 industrial, 5 civic, 6 religious, 7 glass tower.

The rules combine OSM building type, date tags and location (a 3.0 km radius
around the Kremlin origin stands in for the historic central core).
"""
from __future__ import annotations

import math

from heights import parse_levels, parse_year

CENTRAL_RADIUS_M = 3000.0

RELIGIOUS_BUILDINGS = {
    "church", "chapel", "cathedral", "mosque", "synagogue", "temple",
    "monastery", "abbey", "basilica", "shrine", "presbytery", "convent",
    "religious", "chapel_of_ease",
}

INDUSTRIAL_BUILDINGS = {
    "industrial", "warehouse", "hangar", "factory", "manufacture",
    "manufacturing", "works", "depot", "garages", "garage", "garage_boxes",
    "storage_tank", "substation", "data_center", "water_works", "gasometer",
    "barn", "farm_auxiliary", "greenhouse", "service", "roof", "cowshed",
    "stable", "mill", "silo", "power_plant", "transformer_tower",
    "cooling_tower", "workshop", "barn", "quonset_hut",
}

CIVIC_BUILDINGS = {
    "kindergarten", "school", "college", "university", "hospital", "clinic",
    "public", "civic", "government", "administrative", "fire_station",
    "train_station", "transportation", "sports_centre", "sports_hall",
    "sport_hall", "stadium", "grandstand", "stands", "theatre", "museum",
    "library", "cinema", "community_centre", "courthouse", "townhall",
    "police", "barracks", "military", "observatory", "bridge", "theatre",
    "exhibition_centre", "convention_centre", "customs", "post_office",
    "education", "research", "laboratory", "sauna", "sports_hall",
    "aquarium", "planetarium", "circus",
}

CIVIC_AMENITIES = {
    "theatre", "museum", "place_of_worship", "university", "college",
    "hospital", "library", "townhall", "courthouse", "community_centre",
    "cinema", "marketplace", "school", "kindergarten", "fire_station",
    "police", "post_office", "clinic", "planetarium",
}

MODERN_BUILDINGS = {
    "office", "retail", "commercial", "hotel", "supermarket", "store",
    "mall", "shop", "kiosk", "parking", "parking_entrance",
}

HISTORIC_BUILDINGS = {"historic", "mansion", "ruins", "palace", "castle", "manor"}

APARTMENT_BUILDINGS = {
    "apartments", "residential", "dormitory", "terrace", "detached",
    "semidetached_house", "house", "yes", "appartments", "bungalow",
    "allotment_house",
}


def _year_from_tags(tags) -> int | None:
    for key in ("start_date", "year", "building:start_date", "building:year",
                "construction_date", "building:construction_date"):
        y = parse_year(tags.get(key))
        if y is not None:
            return y
    return None


def _material(tags) -> str:
    return " ".join(
        str(tags.get(k, "")) for k in (
            "building:material", "building:facade:material",
            "building:cladding", "building:structure", "material",
        )
    ).lower()


def classify_style(tags, x: float, z: float) -> int:
    """Assign a building style code from OSM tags and location."""
    b = str(tags.get("building", "")).strip().lower()
    amenity = str(tags.get("amenity", "")).strip().lower()
    mat = _material(tags)

    # Strong functional signals win over era heuristics.
    if b in RELIGIOUS_BUILDINGS or amenity == "place_of_worship" or tags.get("religion"):
        return 6
    if b in INDUSTRIAL_BUILDINGS:
        return 4
    if b in CIVIC_BUILDINGS or amenity in CIVIC_AMENITIES:
        return 5
    if b in HISTORIC_BUILDINGS:
        return 0

    year = _year_from_tags(tags)
    if year is not None:
        if year <= 1917:
            return 0
        if year <= 1955:
            return 1
        if year <= 1994:
            return 2
        return 3

    # Rare glass towers: explicit glass facade + genuinely tall volume.
    levels = parse_levels(tags)
    if ("glass" in mat) and levels is not None and levels >= 10:
        return 7

    central = (x * x + z * z) <= CENTRAL_RADIUS_M * CENTRAL_RADIUS_M
    if central:
        # Central core defaults to the pre-revolutionary historic style.
        return 0

    if b in APARTMENT_BUILDINGS:
        return 2
    if "panel" in mat or "prefab" in mat:
        return 2
    if b in MODERN_BUILDINGS:
        return 3
    if levels is not None and levels >= 10:
        return 3
    return 3


def is_glass_material(tags) -> bool:
    return "glass" in _material(tags)
