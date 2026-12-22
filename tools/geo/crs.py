"""Coordinate transforms and tile math for the BIKE MOSCOW geodata pipeline.

These conventions mirror src/geo/coords.ts and ARCHITECTURE.md exactly:
  x = east metres, z = south metres
  x = (lon - LON0) * cos(LAT0) * R * pi/180
  z = -(lat - LAT0) * R * pi/180
  R = 6371008.8, LAT0 = 55.7558, LON0 = 37.6173, TILE_SIZE = 1024.

Running this file directly prints the projected coverage of the source bbox.
"""
from __future__ import annotations

import math

import numpy as np

R = 6371008.8
LAT0 = 55.7558
LON0 = 37.6173
TILE_SIZE = 1024

M_PER_DEG_LAT = R * math.pi / 180.0
M_PER_DEG_LON = M_PER_DEG_LAT * math.cos(math.radians(LAT0))

# Source bbox of the BBBike Moscow extract (also verified from the PBF header).
COVERAGE_LON_MIN = 37.322
COVERAGE_LON_MAX = 37.881
COVERAGE_LAT_MIN = 55.566
COVERAGE_LAT_MAX = 55.916


def lonlat_to_world(lon, lat):
    """Project lon/lat (degrees) to world metres (x east, z south).

    Accepts scalars or numpy arrays; arrays are preferred by the pipeline.
    """
    lon_a = np.asarray(lon, dtype=np.float64)
    lat_a = np.asarray(lat, dtype=np.float64)
    x = (lon_a - LON0) * M_PER_DEG_LON
    z = -(lat_a - LAT0) * M_PER_DEG_LAT
    return x, z


def world_to_lonlat(x, z):
    """Inverse of lonlat_to_world."""
    x_a = np.asarray(x, dtype=np.float64)
    z_a = np.asarray(z, dtype=np.float64)
    lon = LON0 + x_a / M_PER_DEG_LON
    lat = LAT0 - z_a / M_PER_DEG_LAT
    return lat, lon


def tile_of(x, z):
    """Tile indices for a world coordinate (Python ints)."""
    return int(math.floor(float(x) / TILE_SIZE)), int(math.floor(float(z) / TILE_SIZE))


def tile_bounds(tx: int, tz: int):
    """(minX, minZ, maxX, maxZ) of a tile in world metres."""
    x0 = tx * TILE_SIZE
    z0 = tz * TILE_SIZE
    return x0, z0, x0 + TILE_SIZE, z0 + TILE_SIZE


def snap_extent_to_tiles(minx: float, minz: float, maxx: float, maxz: float):
    """Expand a world extent outwards to whole 1024 m tiles.

    Returns (minX, minZ, maxX, maxZ, txmin, txmax, tzmin, tzmax).
    """
    txmin = math.floor(minx / TILE_SIZE)
    txmax = math.floor(maxx / TILE_SIZE)
    tzmin = math.floor(minz / TILE_SIZE)
    tzmax = math.floor(maxz / TILE_SIZE)
    return (
        txmin * TILE_SIZE,
        tzmin * TILE_SIZE,
        (txmax + 1) * TILE_SIZE,
        (tzmax + 1) * TILE_SIZE,
        txmin,
        txmax,
        tzmin,
        tzmax,
    )


def tile_name(tx: int, tz: int) -> str:
    return f"{tx}_{tz}"


if __name__ == "__main__":
    x0, z0 = lonlat_to_world(COVERAGE_LON_MIN, COVERAGE_LAT_MAX)
    x1, z1 = lonlat_to_world(COVERAGE_LON_MAX, COVERAGE_LAT_MIN)
    snap = snap_extent_to_tiles(min(x0, x1), min(z0, z1), max(x0, x1), max(z0, z1))
    print("coverage world:", round(min(x0, x1), 1), round(min(z0, z1), 1), round(max(x0, x1), 1), round(max(z0, z1), 1))
    print("snapped extent + tile range:", snap)
    print("tiles (incl. empty cells):", (snap[5] - snap[4] + 1) * (snap[7] - snap[6] + 1))
