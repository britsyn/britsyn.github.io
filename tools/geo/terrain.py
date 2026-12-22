"""SRTM HGT terrain decoder and resampler for BIKE MOSCOW.

The N55E037 1-arcsecond tile is 3601 x 3601 int16 big-endian samples in
north-to-south row order (row 0 = lat 56, last row = lat 55; col 0 = lon 37).
We area-average the SRTM samples around each of 257 x 257 node positions of
the (tile-grid-snapped) world extent. Values remain raw sea-level metres.

Coordinates: heights[i * width + j] is at row z index i (north -> south) and
column x index j (west -> east). Node j maps to minX + j * (maxX-minX)/(width-1);
node i maps to minZ + i * (maxZ-minZ)/(height-1).
"""
from __future__ import annotations

import gzip
import math
import re
from pathlib import Path

import numpy as np

from crs import LAT0, LON0, M_PER_DEG_LAT, M_PER_DEG_LON

NO_DATA = -32768
TERRAIN_WIDTH = 257
TERRAIN_HEIGHT = 257


def parse_hgt_name(path):
    """Return (north_lat, west_lon, side) for N55E037.hgt.gz style names."""
    name = Path(path).name
    m = re.search(r"([NS])(\d{1,2})([EW])(\d{1,3})", name, re.IGNORECASE)
    if not m:
        raise ValueError(f"cannot parse HGT tile name: {name}")
    lat = int(m.group(2)) * (1 if m.group(1).upper() == "N" else -1)
    lon = int(m.group(4)) * (1 if m.group(3).upper() == "E" else -1)
    return lat + 1.0, float(lon)


def read_hgt(path):
    """Decode a gzipped or plain HGT file to float32 array, NaN for no-data."""
    p = Path(path)
    if p.suffix == ".gz":
        with gzip.open(p, "rb") as fh:
            raw = fh.read()
    else:
        raw = p.read_bytes()
    if len(raw) % 2:
        raise ValueError("HGT byte length is odd")
    side = int(round(math.sqrt(len(raw) // 2)))
    if side * side * 2 != len(raw):
        raise ValueError(f"HGT is not square: {len(raw)} bytes")
    arr = np.frombuffer(raw, dtype=">i2").astype(np.float32).reshape(side, side)
    arr = arr.astype(np.float64)
    arr[arr <= NO_DATA + 1] = np.nan
    return arr, side


def _box_sum(arr):
    """2-D prefix sum with a zero row/column at index 0."""
    ints = np.cumsum(np.cumsum(arr, axis=0), axis=1)
    return np.pad(ints, ((1, 0), (1, 0)), mode="constant")


def resample_terrain(arr, side, north, west, extent, width=TERRAIN_WIDTH,
                     height=TERRAIN_HEIGHT):
    """Area-average HGT samples around 257 x 257 world-aligned nodes.

    Returns (heights list row-major, info dict).
    """
    minx, minz, maxx, maxz = extent
    xs = np.linspace(minx, maxx, width, dtype=np.float64)
    zs = np.linspace(minz, maxz, height, dtype=np.float64)
    lat = LAT0 - zs / M_PER_DEG_LAT
    lon = LON0 + xs / M_PER_DEG_LON
    rowf = (north - lat) * (side - 1)
    colf = (lon - west) * (side - 1)
    rowf = np.clip(rowf, 0, side - 1)
    colf = np.clip(colf, 0, side - 1)

    drow = abs(float(rowf[1] - rowf[0])) if height > 1 else 1.0
    dcol = abs(float(colf[1] - colf[0])) if width > 1 else 1.0
    half_r = max(0.5, drow / 2.0)
    half_c = max(0.5, dcol / 2.0)

    valid = ~np.isnan(arr)
    vals = np.where(valid, arr, 0.0)
    ii_sum = _box_sum(vals)
    ii_cnt = _box_sum(valid.astype(np.float64))

    r0 = np.clip(np.floor(rowf - half_r).astype(np.int64), 0, side)
    r1 = np.clip(np.ceil(rowf + half_r).astype(np.int64) + 1, 0, side)
    c0 = np.clip(np.floor(colf - half_c).astype(np.int64), 0, side)
    c1 = np.clip(np.ceil(colf + half_c).astype(np.int64) + 1, 0, side)

    R0 = r0[:, None]
    R1 = r1[:, None]
    C0 = c0[None, :]
    C1 = c1[None, :]
    sums = ii_sum[R1, C1] - ii_sum[R0, C1] - ii_sum[R1, C0] + ii_sum[R0, C0]
    cnts = ii_cnt[R1, C1] - ii_cnt[R0, C1] - ii_cnt[R1, C0] + ii_cnt[R0, C0]
    out = np.full((height, width), np.nan, dtype=np.float64)
    ok = cnts > 0
    out[ok] = sums[ok] / cnts[ok]

    missing = int(np.isnan(out).sum())
    if missing:
        # Fill from the nearest valid HGT sample with a simple expanding window
        # (there are expected to be no voids in this tile, but handle anyway).
        for _ in range(50):
            if not np.isnan(out).any():
                break
            m = np.isnan(out)
            stack = np.stack([
                np.roll(out, 1, 0), np.roll(out, -1, 0),
                np.roll(out, 1, 1), np.roll(out, -1, 1),
            ])
            with np.errstate(all="ignore"):
                nb = np.nanmean(stack, axis=0)
            fill = m & ~np.isnan(nb)
            out[fill] = nb[fill]
        out[np.isnan(out)] = float(np.nanmean(arr))
    out = np.round(out, 1)

    info = {
        "width": width,
        "height": height,
        "minHeight": float(np.nanmin(out)),
        "maxHeight": float(np.nanmax(out)),
        "meanHeight": round(float(np.nanmean(out)), 2),
        "voidSamplesInHgt": int(np.isnan(arr).sum()),
        "voidNodesFilled": missing,
        "sampleWindowSrtmCells": [round(half_r * 2, 2), round(half_c * 2, 2)],
    }
    return out, info


def build_terrain(dem_path, extent, width=TERRAIN_WIDTH, height=TERRAIN_HEIGHT):
    """Return a TerrainFile-shaped dict for the world extent."""
    arr, side = read_hgt(dem_path)
    north, west = parse_hgt_name(dem_path)
    grid, info = resample_terrain(arr, side, north, west, extent, width, height)
    heights = [float(v) for v in grid.reshape(-1)]
    doc = {
        "v": 1,
        "width": width,
        "height": height,
        "minX": float(extent[0]),
        "minZ": float(extent[1]),
        "maxX": float(extent[2]),
        "maxZ": float(extent[3]),
        "heights": heights,
        "base": 0.0,
        "source": (
            "NASA SRTM 1-arcsecond N55E037 (public domain), area-averaged "
            "around 257x257 nodes; raw sea-level metres; row-major north-to-south"
        ),
        "rowOrder": "north-to-south (increasing z); heights[z*width + x]",
        "datum": "sea level metres (SRTM orthometric elevation)",
        "minHeight": info["minHeight"],
        "maxHeight": info["maxHeight"],
        "meanHeight": info["meanHeight"],
        "hgtSize": side,
    }
    return doc, info
