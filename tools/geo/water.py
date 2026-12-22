"""Water and green land-cover classification for the BIKE MOSCOW pipeline.

Water keeps only real polygon geometry (natural=water, landuse=reservoir/basin,
waterway=riverbank, plus multipolygon relations delivered by osmium's area
assembler). Linear waterway=river ways are not turned into green or fake
polygons.

Green k codes from the tile schema:
  0 park, 1 forest/wood, 2 grass/meadow, 3 garden, 4 recreation/pitch.
"""
from __future__ import annotations

WATER_NATURAL = {"water", "bay", "strait"}
WATER_LANDUSE = {"reservoir", "basin"}
WATER_LEISURE = {"swimming_pool"}

# leisure values that read as a green recreation/pitch polygon.
RECREATION_LEISURE = {
    "pitch", "playground", "sports_centre", "sports_hall", "stadium",
    "fitness_station", "track", "dog_park", "ice_rink", "golf_course",
    "horse_riding", "bleachers", "bandstand", "water_park",
    "miniature_golf", "shooting_ground", "disc_golf_course", "common",
    "recreation_ground", "picnic_table",
}
GARDEN_LANDUSE = {"garden", "orchard", "allotments", "plant_nursery"}
GRASS_LANDUSE = {"meadow", "village_green", "greenfield", "farmland",
                 "cemetery", "grass"}
GRASS_NATURAL = {"grassland", "meadow", "scrub", "heath", "shrubbery",
                 "grass", "wetland", "shrub"}


def is_water_polygon(tags) -> bool:
    if str(tags.get("natural", "")).strip().lower() in WATER_NATURAL:
        return True
    if str(tags.get("waterway", "")).strip().lower() == "riverbank":
        return True
    if str(tags.get("landuse", "")).strip().lower() in WATER_LANDUSE:
        return True
    if str(tags.get("leisure", "")).strip().lower() in WATER_LEISURE:
        return True
    return False


def green_class(tags):
    """Return 0..4 for a green polygon, else None."""
    nat = str(tags.get("natural", "")).strip().lower()
    lu = str(tags.get("landuse", "")).strip().lower()
    lei = str(tags.get("leisure", "")).strip().lower()

    # forest / wood first (so a park tagged natural=wood reads as woodland)
    if nat == "wood" or lu == "forest" or lei == "nature_reserve":
        return 1
    if lei == "park":
        return 0
    if lei == "garden" or lu in GARDEN_LANDUSE:
        return 3
    if lei in RECREATION_LEISURE or lu == "recreation_ground":
        return 4
    if lu in GRASS_LANDUSE or nat in GRASS_NATURAL:
        return 2
    return None
