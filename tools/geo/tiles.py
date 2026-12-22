"""Tile geometry utilities, sharded accumulation and deterministic tree scatter.

All tile-local coordinates are rounded to 0.1 m (decimetres) before JSON
serialisation. Polygon rings are always explicitly closed.
"""
from __future__ import annotations

import hashlib
import json
import math
from collections import defaultdict
from pathlib import Path

import numpy as np
import shapely
from shapely.geometry import Polygon

from crs import TILE_SIZE, lonlat_to_world

DM = 10  # decimetres per metre
MAX_DM = TILE_SIZE * DM

GREEN_DENSITY = {0: 0.0045, 1: 0.012, 2: 0.0012, 3: 0.004, 4: 0.0008}
MAX_TREES_PER_TILE = 250


def ring_xy(ring):
    """Convert an osmium area ring (NodeRef sequence) to world xy floats."""
    n = len(ring)
    lon = np.fromiter((p.lon for p in ring), dtype=np.float64, count=n)
    lat = np.fromiter((p.lat for p in ring), dtype=np.float64, count=n)
    x, z = lonlat_to_world(lon, lat)
    return np.column_stack((x, z))


def way_xy(nodes):
    """Convert way node refs (with .lon/.lat) to world xy floats."""
    n = len(nodes)
    lon = np.fromiter((p.lon for p in nodes), dtype=np.float64, count=n)
    lat = np.fromiter((p.lat for p in nodes), dtype=np.float64, count=n)
    x, z = lonlat_to_world(lon, lat)
    return np.column_stack((x, z))


def _closed(a):
    a = np.asarray(a, dtype=np.float64)
    if len(a) < 3:
        return None
    if not (a[0, 0] == a[-1, 0] and a[0, 1] == a[-1, 1]):
        a = np.vstack((a, a[:1]))
    return a


def make_polygon(outer_xy, holes_xy=()):
    """Build a valid shapely Polygon or return None. Invalid rings are dropped."""
    outer = _closed(outer_xy)
    if outer is None:
        return None
    holes = []
    for h in holes_xy or ():
        hc = _closed(h)
        if hc is not None and len(hc) >= 4:
            holes.append(hc)
    try:
        poly = Polygon(outer, holes) if holes else Polygon(outer)
    except Exception:
        return None
    if poly.is_empty or poly.area <= 0:
        return None
    if not poly.is_valid:
        return None
    return poly


def polygon_parts(geom):
    """Return all Polygon parts of any (multi)geometry, flattening collections."""
    if geom is None or geom.is_empty:
        return []
    t = geom.geom_type
    if t == "Polygon":
        return [geom]
    if t == "MultiPolygon" or t == "GeometryCollection":
        out = []
        for g in geom.geoms:
            out.extend(polygon_parts(g))
        return out
    return []


def line_parts(geom):
    """Return all LineString parts of any (multi)geometry."""
    if geom is None or geom.is_empty:
        return []
    t = geom.geom_type
    if t == "LineString":
        return [geom]
    if t in ("MultiLineString", "GeometryCollection"):
        out = []
        for g in geom.geoms:
            out.extend(line_parts(g))
        return out
    return []


def local_ring(coords, ox, oz, min_area_m2=0.0):
    """Round a world-coordinate ring to tile-local decimetres.

    Returns a closed list [[x,z],...] or None when the ring collapses/too small.
    """
    arr = np.asarray(coords, dtype=np.float64)
    if arr.ndim != 2 or len(arr) < 3:
        return None
    ix = np.rint((arr[:, 0] - ox) * DM).astype(np.int64)
    iz = np.rint((arr[:, 1] - oz) * DM).astype(np.int64)
    np.clip(ix, 0, MAX_DM, out=ix)
    np.clip(iz, 0, MAX_DM, out=iz)

    # drop consecutive duplicate vertices
    keep = np.ones(len(ix), dtype=bool)
    keep[1:] = (ix[1:] != ix[:-1]) | (iz[1:] != iz[:-1])
    ix = ix[keep]
    iz = iz[keep]
    if len(ix) < 3:
        return None
    # close the ring
    if ix[0] != ix[-1] or iz[0] != iz[-1]:
        ix = np.append(ix, ix[0])
        iz = np.append(iz, iz[0])
    # after closing there could be a duplicate if input had partial closure
    keep = np.ones(len(ix), dtype=bool)
    keep[1:] = (ix[1:] != ix[:-1]) | (iz[1:] != iz[:-1])
    ix = ix[keep]
    iz = iz[keep]
    if len(ix) < 4:
        return None
    if ix[0] != ix[-1] or iz[0] != iz[-1]:
        ix = np.append(ix, ix[0])
        iz = np.append(iz, iz[0])
    if len(ix) < 4:
        return None

    area2 = abs(int(np.dot(ix[:-1], iz[1:]) - np.dot(ix[1:], iz[:-1])))
    if area2 <= 0:
        return None
    area_m2 = area2 / 2.0 / (DM * DM)
    if area_m2 < min_area_m2:
        return None
    return [[float(a) / DM, float(b) / DM] for a, b in zip(ix.tolist(), iz.tolist())]


def local_line(coords, ox, oz):
    """Round a world-coordinate polyline to tile-local decimetres.

    Returns a list of [x,z] points (not ring-closed) or None if it collapses.
    """
    arr = np.asarray(coords, dtype=np.float64)
    if arr.ndim != 2 or len(arr) < 2:
        return None
    ix = np.rint((arr[:, 0] - ox) * DM).astype(np.int64)
    iz = np.rint((arr[:, 1] - oz) * DM).astype(np.int64)
    np.clip(ix, 0, MAX_DM, out=ix)
    np.clip(iz, 0, MAX_DM, out=iz)
    keep = np.ones(len(ix), dtype=bool)
    keep[1:] = (ix[1:] != ix[:-1]) | (iz[1:] != iz[:-1])
    ix = ix[keep]
    iz = iz[keep]
    if len(ix) < 2:
        return None
    if int(np.abs(np.diff(ix)).sum() + np.abs(np.diff(iz)).sum()) == 0:
        return None
    return [[float(a) / DM, float(b) / DM] for a, b in zip(ix.tolist(), iz.tolist())]


def poly_local_rings(poly, ox, oz, min_area_m2=0.0):
    """Return (outer_ring, hole_rings) in local dm coords, or None."""
    outer = local_ring(np.asarray(poly.exterior.coords), ox, oz, min_area_m2=0.0)
    if outer is None:
        return None
    holes = []
    for ring in poly.interiors:
        h = local_ring(np.asarray(ring.coords), ox, oz, min_area_m2=0.0)
        if h is not None:
            holes.append(h)
    # use the rounded exterior area for the minimum-area gate
    if min_area_m2 > 0:
        a = abs(sum(outer[i][0] * outer[i + 1][1] - outer[i + 1][0] * outer[i][1]
                    for i in range(len(outer) - 1))) / 2.0
        if a < min_area_m2:
            return None
    return outer, holes


class ShardWriter:
    """Append-shaped record store: one JSONL shard per tile+kind on disk."""

    KINDS = ("buildings", "roads", "water", "green")

    def __init__(self, root, flush_bytes=24 * 1024 * 1024):
        self.root = Path(root)
        self.root.mkdir(parents=True, exist_ok=True)
        self.flush_bytes = flush_bytes
        self.buf = defaultdict(list)
        self.buf_bytes = 0
        self.keys = set()

    def add(self, kind: str, tx: int, tz: int, rec: dict):
        line = json.dumps(rec, ensure_ascii=False, separators=(",", ":"), allow_nan=False)
        key = f"{tx}_{tz}"
        self.buf[(kind, key)].append(line)
        self.buf_bytes += len(line) + 1
        self.keys.add(key)
        if self.buf_bytes >= self.flush_bytes:
            self.flush()

    def flush(self):
        if not self.buf:
            return
        for (kind, key), lines in self.buf.items():
            d = self.root / kind
            d.mkdir(parents=True, exist_ok=True)
            p = d / f"{key}.jsonl"
            with p.open("a", encoding="utf-8") as f:
                f.write("\n".join(lines) + "\n")
        self.buf.clear()
        self.buf_bytes = 0

    def count_lines(self):
        """Count shard records per kind/tile after a flush."""
        out = {}
        for kind in self.KINDS:
            d = self.root / kind
            if not d.exists():
                continue
            for p in d.glob("*.jsonl"):
                key = p.stem
                with p.open("r", encoding="utf-8") as f:
                    n = sum(1 for line in f if line.strip())
                out.setdefault(key, {})[kind] = n
        return out

    def read(self, kind: str, key: str):
        p = self.root / kind / f"{key}.jsonl"
        if not p.exists():
            return []
        with p.open("r", encoding="utf-8") as f:
            return [json.loads(line) for line in f if line.strip()]


def _seed_int(text: str) -> int:
    return int.from_bytes(hashlib.blake2b(text.encode("utf-8"), digest_size=8).digest(), "little")


def _poly_from_record(rec):
    holes = rec.get("h") or []
    try:
        p = Polygon(rec["o"], holes) if holes else Polygon(rec["o"])
    except Exception:
        return None
    if p.is_empty:
        return None
    return p


def sample_trees(green_records, building_records, water_records, tx: int, tz: int):
    """Deterministic tree scatter inside clipped green polygons for one tile.

    Density comes from green class (forest densest, parks/gardens moderate,
    grass sparse). Points that fall in a building or water polygon are
    rejected. Total is capped at MAX_TREES_PER_TILE.
    """
    if not green_records:
        return []

    polys = []
    kinds = []
    for rec in green_records:
        p = _poly_from_record(rec)
        if p is None or p.is_empty or p.area <= 0:
            continue
        polys.append(p)
        kinds.append(int(rec.get("k", 2)))
    if not polys:
        return []

    rng = np.random.Generator(np.random.PCG64(_seed_int(f"trees:{tx}:{tz}")))
    areas = np.array([p.area for p in polys], dtype=np.float64)
    dens = np.array([GREEN_DENSITY.get(k, 0.001) for k in kinds], dtype=np.float64)
    desired = areas * dens

    if desired.sum() > MAX_TREES_PER_TILE:
        desired = desired * (MAX_TREES_PER_TILE / desired.sum())
    counts = np.floor(desired).astype(np.int64)
    frac = desired - counts
    remaining = MAX_TREES_PER_TILE - int(counts.sum())
    if remaining > 0:
        order = np.argsort(-frac, kind="stable")
        for i in order:
            if remaining <= 0:
                break
            if frac[i] > 1e-9:
                counts[i] += 1
                remaining -= 1
    if counts.sum() > MAX_TREES_PER_TILE:
        # scale down (only happens with tiny fractional rounding spread)
        factor = MAX_TREES_PER_TILE / float(counts.sum())
        counts = np.floor(counts * factor).astype(np.int64)

    allx = []
    allz = []
    for i, p in enumerate(polys):
        n = int(counts[i])
        if n <= 0:
            continue
        minx, minz, maxx, maxz = p.bounds
        got_x = []
        got_z = []
        tries = 0
        while len(got_x) < n and tries < 40:
            need = n - len(got_x)
            draw = max(32, need * 4)
            xs = rng.uniform(minx, maxx, draw)
            ysd = rng.uniform(minz, maxz, draw)
            inside = shapely.contains_xy(p, xs, ysd)
            got_x.extend(xs[inside].tolist())
            got_z.extend(ysd[inside].tolist())
            tries += 1
        allx.extend(got_x[:n])
        allz.extend(got_z[:n])

    if not allx:
        return []

    xs = np.asarray(allx, dtype=np.float64)
    ys = np.asarray(allz, dtype=np.float64)

    avoid = []
    for rec in building_records:
        try:
            avoid.append(Polygon(rec["p"]))
        except Exception:
            pass
    for rec in water_records:
        p = _poly_from_record(rec)
        if p is not None:
            avoid.append(p)
    if avoid:
        tree = shapely.STRtree(avoid)
        pts = shapely.points(xs, ys)
        hits = tree.query(pts)
        if len(hits):
            bad = np.zeros(len(xs), dtype=bool)
            bad[np.unique(hits[0])] = True
            keep = ~bad
            xs = xs[keep]
            ys = ys[keep]

    if len(xs) > MAX_TREES_PER_TILE:
        xs = xs[:MAX_TREES_PER_TILE]
        ys = ys[:MAX_TREES_PER_TILE]

    scales = rng.uniform(0.75, 1.25, len(xs))
    out = []
    for x, z, s in zip(xs.tolist(), ys.tolist(), scales.tolist()):
        out.append([round(x, 1), round(z, 1), round(float(s), 2)])
    return out
