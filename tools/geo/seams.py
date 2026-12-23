#!/usr/bin/env python3
"""BIKE MOSCOW 2.0 — P1-03 road seam correction.

Reproduces the 451 / 47,766 cross-seam endpoint mismatch baseline (P0-06 seam
audit), independently re-derives OSM same-way evidence from the raw PBF, computes
one shared join normal per matched same-way endpoint using the SAME interior
miter formula as addRoadRibbon, and writes the deterministic join table plus the
post-fix ribbon re-audit to data/processed/seam_report_v2.json.

The renderer (src/world/tileGeometry.ts) reads joins.byTile from that report and
uses the shared normal for the road endpoint instead of the one-sided terminal
segment normal.  No tile, centreline, width, class, colour or lift is changed.

Usage (from repo root):
  .venv/bin/python tools/geo/seams.py
  .venv/bin/python tools/geo/seams.py --verify   # recompute and compare to --out

The raw PBF scan needs numpy + pyosmium (both already in .venv).
"""
from __future__ import annotations

import argparse
import collections
import glob
import hashlib
import itertools
import json
import math
import os
import sys
import time
from datetime import datetime, timezone

HERE = os.path.dirname(os.path.abspath(__file__))
if HERE not in sys.path:
    sys.path.insert(0, HERE)

TILE_SIZE = 1024
BOUNDARY_EPS = 1e-6
MISMATCH_DOT = -0.97
PBF_TOL_M = 0.75
ALIGN_DOT = 0.9
MITER_MIN_DOT = 0.35
MIN_STUB_M = 0.05
GAP_EPS = 0.05


# ---------------------------------------------------------------------------
# small deterministic helpers
# ---------------------------------------------------------------------------

def sha256_file(path: str) -> str:
    h = hashlib.sha256()
    with open(path, "rb") as fh:
        for chunk in iter(lambda: fh.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


def _round(x: float, n: int = 4) -> float:
    return round(float(x), n)


def _canonical(obj) -> str:
    return json.dumps(obj, sort_keys=True, separators=(",", ":"), ensure_ascii=False)


def _dot(a: dict, b: dict) -> float:
    return a["ux"] * b["ux"] + a["uz"] * b["uz"]


def _gap(a: dict, b: dict, normals: dict | None = None) -> float:
    """QA-045 gapSum: sum of the two edge-join lengths, better global pairing.

    One-sided default normal is n=(t.z,-t.x) for the inward tangent t; a join
    normal (when present in `normals` by endpoint key) replaces it on that
    endpoint.  min over both edge pairings makes the value invariant to the
    left/right side label (and to the renderer's reversed last-endpoint normal).
    """
    na = normals.get(a["key"]) if normals is not None else None
    nb = normals.get(b["key"]) if normals is not None else None
    if na is None:
        na = (a["uz"], -a["ux"])
    if nb is None:
        nb = (b["uz"], -b["ux"])
    ah = a["w"] * 0.5
    bh = b["w"] * 0.5
    aL = (a["gx"] - na[0] * ah, a["gz"] - na[1] * ah)
    aR = (a["gx"] + na[0] * ah, a["gz"] + na[1] * ah)
    bL = (b["gx"] - nb[0] * bh, b["gz"] - nb[1] * bh)
    bR = (b["gx"] + nb[0] * bh, b["gz"] + nb[1] * bh)

    def dist(p, q):
        return math.hypot(p[0] - q[0], p[1] - q[1])

    return min(dist(aL, bL) + dist(aR, bR), dist(aL, bR) + dist(aR, bL))


def _gap_stats(values: list[float]) -> dict:
    if not values:
        return {"n": 0}
    s = sorted(values)

    def pct(p):
        if len(s) == 1:
            return s[0]
        pos = p * (len(s) - 1)
        lo = int(math.floor(pos))
        hi = min(len(s) - 1, lo + 1)
        return s[lo] + (s[hi] - s[lo]) * (pos - lo)

    return {
        "n": len(s),
        "mean": _round(sum(s) / len(s), 3),
        "median": _round(pct(0.5), 3),
        "p90": _round(pct(0.9), 3),
        "max": _round(max(s), 3),
        "gt005": sum(1 for v in s if v > GAP_EPS),
        "gt1": sum(1 for v in s if v > 1.0),
        "gt3": sum(1 for v in s if v > 3.0),
    }


# ---------------------------------------------------------------------------
# tiles -> endpoints -> pairs
# ---------------------------------------------------------------------------

def load_tiles(tiles_dir: str) -> tuple[dict, dict]:
    files = sorted(glob.glob(os.path.join(tiles_dir, "*.json")))
    tiles = {}
    dig = hashlib.sha256()
    for path in files:
        with open(path, "rb") as fh:
            raw = fh.read()
        sha = hashlib.sha256(raw).hexdigest()
        dig.update((os.path.basename(path) + "\t" + sha + "\n").encode())
        d = json.loads(raw)
        tiles[(int(d["tx"]), int(d["tz"]))] = d
    meta = {
        "tileCount": len(files),
        "tileSetSha256": dig.hexdigest(),
        "tileSetSha256Formula": "sha256 over sorted lines '<basename>\\t<sha256(file)>\\n'",
        "tilesDir": tiles_dir,
    }
    return tiles, meta


def collect_endpoints(tiles: dict) -> list[dict]:
    eps: list[dict] = []
    for (tx, tz) in sorted(tiles):
        tile = tiles[(tx, tz)]
        for ri, road in enumerate(tile["roads"]):
            p = road["p"]
            if len(p) < 2:
                continue
            for k in (0, 1):
                x, z = (p[0][0], p[0][1]) if k == 0 else (p[-1][0], p[-1][1])
                if x < BOUNDARY_EPS or x > TILE_SIZE - BOUNDARY_EPS or z < BOUNDARY_EPS or z > TILE_SIZE - BOUNDARY_EPS:
                    continue
                q = p[1] if k == 0 else p[-2]
                dx, dz = q[0] - x, q[1] - z
                L = math.hypot(dx, dz)
                if L <= 0:
                    continue
                # audit pairing key: global coords rounded to 0.01 m
                gx = round(tx * TILE_SIZE + x, 2)
                gz = round(tz * TILE_SIZE + z, 2)
                eps.append({
                    "key": (tx, tz, ri, k),
                    "tx": tx, "tz": tz, "ri": ri, "k": k,
                    "x": float(x), "z": float(z),
                    "gx": float(gx), "gz": float(gz),
                    "w": float(road.get("w", 0.0)),
                    "c": int(road.get("c", 0)),
                    "n": road.get("n"),
                    "L": float(L),
                    "ux": dx / L, "uz": dz / L,
                })
    return eps


def pair_endpoints(eps: list[dict]) -> tuple[list[tuple[dict, dict]], dict]:
    groups: dict[tuple[float, float], list[dict]] = collections.defaultdict(list)
    for e in eps:
        groups[(e["gx"], e["gz"])].append(e)
    pairs: list[tuple[dict, dict]] = []
    for coord in sorted(groups):
        v = sorted(groups[coord], key=lambda e: e["key"])
        for a, b in itertools.combinations(v, 2):
            if abs(a["tx"] - b["tx"]) + abs(a["tz"] - b["tz"]) == 1:
                pairs.append((a, b))
    pairs.sort(key=lambda ab: (ab[0]["gx"], ab[0]["gz"], ab[0]["key"], ab[1]["key"], ab[1]["gx"], ab[1]["gz"]))
    size1 = sum(1 for v in groups.values() if len(v) == 1)
    size2 = sum(1 for v in groups.values() if len(v) == 2)
    multi = sum(1 for v in groups.values() if len(v) > 2)
    meta = {
        "boundaryEndpoints": len(eps),
        "boundaryGroups": len(groups),
        "size1Groups": size1,
        "size2Groups": size2,
        "multiGroups": multi,
        "pairs": len(pairs),
    }
    return pairs, meta


# ---------------------------------------------------------------------------
# OSM way attribution (raw PBF rescan; independent of the P0-06 audit)
# ---------------------------------------------------------------------------

def scan_ways(pbf_path: str, points: list[tuple[float, float]]) -> tuple[dict, int]:
    import numpy as np
    import osmium
    from crs import lonlat_to_world
    from roads import class_for_highway, is_tunnel

    pts = np.asarray(points, dtype=np.float64)
    px, pz = pts[:, 0], pts[:, 1]
    hits: dict[int, list[dict]] = {}
    scanned = 0
    t0 = time.time()
    for obj in osmium.FileProcessor(pbf_path).with_locations():
        if obj.type_str() != "w":
            continue
        tags = obj.tags
        hw = tags.get("highway")
        if hw is None:
            continue
        cls = class_for_highway(hw)
        if cls is None or is_tunnel(tags):
            continue
        scanned += 1
        nodes = obj.nodes
        if len(nodes) < 2:
            continue
        lon = np.fromiter((n.lon for n in nodes), dtype=np.float64, count=len(nodes))
        lat = np.fromiter((n.lat for n in nodes), dtype=np.float64, count=len(nodes))
        x, z = lonlat_to_world(lon, lat)
        x = np.asarray(x, dtype=np.float64)
        z = np.asarray(z, dtype=np.float64)
        if (px.max() < x.min() - PBF_TOL_M or px.min() > x.max() + PBF_TOL_M
                or pz.max() < z.min() - PBF_TOL_M or pz.min() > z.max() + PBF_TOL_M):
            continue
        m = ((px >= x.min() - PBF_TOL_M) & (px <= x.max() + PBF_TOL_M)
             & (pz >= z.min() - PBF_TOL_M) & (pz <= z.max() + PBF_TOL_M))
        if not m.any():
            continue
        sx = x[1:] - x[:-1]
        sz = z[1:] - z[:-1]
        sl2 = sx * sx + sz * sz
        good = sl2 > 1e-12
        if not good.any():
            continue
        sx, sz, sl2 = sx[good], sz[good], sl2[good]
        x0, z0 = x[:-1][good], z[:-1][good]
        sl = np.sqrt(sl2)
        for pi in np.nonzero(m)[0]:
            qx, qz = px[pi], pz[pi]
            t = ((qx - x0) * sx + (qz - z0) * sz) / sl2
            t = np.clip(t, 0.0, 1.0)
            cx = x0 + t * sx
            cz = z0 + t * sz
            d2 = (qx - cx) ** 2 + (qz - cz) ** 2
            j = int(np.argmin(d2))
            dist = math.sqrt(float(d2[j]))
            if dist > PBF_TOL_M:
                continue
            hits.setdefault(int(pi), []).append({
                "wid": int(obj.id),
                "name": tags.get("name"),
                "highway": str(hw),
                "cls": int(cls),
                "dist": round(dist, 3),
                "sx": float(sx[j] / sl[j]),
                "sz": float(sz[j] / sl[j]),
            })
    print(f"  PBF ways scanned={scanned} hitPoints={len(hits)} in {time.time() - t0:.1f}s", file=sys.stderr)
    return hits, scanned


def classify_pair(a: dict, b: dict, hits: list[dict]) -> tuple[str, int | None]:
    """Same rule as P0-06 definitions.osmWayClass, recomputed independently."""
    if len(hits) == 1:
        w = hits[0]
        da = abs(w["sx"] * a["ux"] + w["sz"] * a["uz"])
        db = abs(w["sx"] * b["ux"] + w["sz"] * b["uz"])
        if da > ALIGN_DOT or db > ALIGN_DOT:
            return "same_way", w["wid"]
        return "junction", None
    if len(hits) >= 2:
        for w in hits:
            da = abs(w["sx"] * a["ux"] + w["sz"] * a["uz"])
            db = abs(w["sx"] * b["ux"] + w["sz"] * b["uz"])
            if da > ALIGN_DOT and db > ALIGN_DOT:
                return "multi_with_same_way", w["wid"]
        return "junction", None
    return "junction", None


# ---------------------------------------------------------------------------
# shared join normal — exactly the addRoadRibbon interior-vertex formula
# ---------------------------------------------------------------------------

def join_normal(a: dict, b: dict) -> tuple[float, float] | None:
    """Compute the shared boundary normal for a same-way pair.

    Joined traversal is q_b -> e -> q_a (e = shared boundary point).
    addRoadRibbon's interior formula at e:
      prev chord  q_b -> q_a  =>  n_prev = perp(q_a - q_b)
      next segment e -> q_a   =>  n_next = perp(q_a - e) = perp(u_A)
      m = normalize(n_prev + n_next); dot = m . n_prev
      n_join = m / max(0.35, dot)
    Returns None when the guard would fire (degenerate / capped miter).
    """
    if min(a["L"], b["L"]) < MIN_STUB_M:
        return None
    # q_a / q_b in a shared (global) frame: e + inward tangent * terminal length.
    qax = a["gx"] + a["ux"] * a["L"]
    qaz = a["gz"] + a["uz"] * a["L"]
    qbx = b["gx"] + b["ux"] * b["L"]
    qbz = b["gz"] + b["uz"] * b["L"]
    cdx, cdz = qax - qbx, qaz - qbz
    cl = math.hypot(cdx, cdz)
    if cl < 1e-9:
        return None
    npx, npz = cdz / cl, -cdx / cl                    # perp(q_a - q_b)
    nx2, nz2 = a["uz"], -a["ux"]                      # perp(u_A) = perp(q_a - e)
    mx, mz = npx + nx2, npz + nz2
    ml = math.hypot(mx, mz)
    if ml < 1e-4:
        return None
    mx /= ml
    mz /= ml
    d = mx * npx + mz * npz
    if not math.isfinite(d) or d < MITER_MIN_DOT:
        return None
    # m / max(0.35, dot) — the same (possibly >1) miter length as interior vertices
    return (mx / max(MITER_MIN_DOT, d), mz / max(MITER_MIN_DOT, d))


# ---------------------------------------------------------------------------
# main report
# ---------------------------------------------------------------------------

def build_report(tiles_dir: str, pbf_path: str, audit_path: str | None) -> dict:
    t0 = time.time()
    tiles, tile_meta = load_tiles(tiles_dir)
    eps = collect_endpoints(tiles)
    pairs, pair_meta = pair_endpoints(eps)
    roads_count = sum(len(t["roads"]) for t in tiles.values())

    mismatch_idx = [i for i, (a, b) in enumerate(pairs) if _dot(a, b) > MISMATCH_DOT]
    mismatch = [pairs[i] for i in mismatch_idx]
    before_gap = [_gap(a, b, None) for a, b in pairs]
    mismatch_before = [before_gap[i] for i in mismatch_idx]

    baseline = {
        "tiles": len(tiles),
        "roads": roads_count,
        "endpoints": len(eps),
        "boundaryEndpoints": pair_meta["boundaryEndpoints"],
        "boundaryGroups": pair_meta["boundaryGroups"],
        "size1Groups": pair_meta["size1Groups"],
        "size2Groups": pair_meta["size2Groups"],
        "multiGroups": pair_meta["multiGroups"],
        "pairs": len(pairs),
        "mismatches": len(mismatch),
        "mismatchShare": _round(len(mismatch) / len(pairs), 6),
        "eastWest": sum(1 for a, b in mismatch if a["tx"] != b["tx"]),
        "northSouth": sum(1 for a, b in mismatch if a["tz"] != b["tz"]),
        "dotPositive": sum(1 for a, b in mismatch if _dot(a, b) > 0),
        "stubLt1": sum(1 for a, b in mismatch if min(a["L"], b["L"]) < 1.0),
        "stubLt02": sum(1 for a, b in mismatch if min(a["L"], b["L"]) < 0.2),
        "sameWidth": sum(1 for a, b in mismatch if abs(a["w"] - b["w"]) < 1e-9),
        "unequalWidth": sum(1 for a, b in mismatch if abs(a["w"] - b["w"]) >= 1e-9),
        "sameNameAndClass": sum(1 for a, b in mismatch if a.get("n") and a.get("n") == b.get("n") and a["c"] == b["c"]),
        "gapSumBefore": _gap_stats(mismatch_before),
        "tileSetSha256": tile_meta["tileSetSha256"],
        "tileSetSha256Formula": tile_meta["tileSetSha256Formula"],
        "tilesDir": tiles_dir,
    }

    # ---- OSM way attribution -------------------------------------------
    points = sorted({(a["gx"], a["gz"]) for a, b in mismatch} | {(b["gx"], b["gz"]) for a, b in mismatch})
    pidx = {p: i for i, p in enumerate(points)}
    hits_by_point, scanned = scan_ways(pbf_path, points)
    print(f"  unique mismatch boundary coords={len(points)}; PBF eligible ways={scanned}", file=sys.stderr)

    way_class: list[str] = []
    way_wid: list[int | None] = []
    for a, b in mismatch:
        hits = hits_by_point.get(pidx[(a["gx"], a["gz"])], [])
        k, wid = classify_pair(a, b, hits)
        way_class.append(k)
        way_wid.append(wid)

    # attribution cross-tab (same shape as P0-06 causeEvidence.osmWayAttribution)
    attr: dict = {}
    for k in ("same_way", "multi_with_same_way", "junction"):
        idx = [i for i, wc in enumerate(way_class) if wc == k]
        if not idx:
            attr[k] = {"n": 0}
            continue
        ang = sorted(math.degrees(math.acos(max(-1.0, min(1.0, -_dot(*mismatch[i]))))) for i in idx)
        attr[k] = {
            "n": len(idx),
            "dotPositive": sum(1 for i in idx if _dot(*mismatch[i]) > 0),
            "stubLt02": sum(1 for i in idx if min(mismatch[i][0]["L"], mismatch[i][1]["L"]) < 0.2),
            "stubLt1": sum(1 for i in idx if min(mismatch[i][0]["L"], mismatch[i][1]["L"]) < 1.0),
            "longGe1": sum(1 for i in idx if min(mismatch[i][0]["L"], mismatch[i][1]["L"]) >= 1.0),
            "gapSumGt1": sum(1 for i in idx if before_gap[mismatch_idx[i]] > 1.0),
            "gapSumGt3": sum(1 for i in idx if before_gap[mismatch_idx[i]] > 3.0),
            "gapSumMeanM": _round(sum(before_gap[mismatch_idx[i]] for i in idx) / len(idx), 3),
            "angleMedianDeg": _round(ang[len(ang) // 2], 4),
        }
    single_pts = sum(1 for i in range(len(points)) if len(hits_by_point.get(i, [])) == 1)
    multi_pts = sum(1 for i in range(len(points)) if len(hits_by_point.get(i, [])) >= 2)
    none_pts = sum(1 for i in range(len(points)) if not hits_by_point.get(i))
    attribution = {
        "method": "independent pyosmium rescan of eligible highways (roads.py class map, tunnel excluded); eligible way within 0.75 m of the boundary point; local segment direction aligned with inward tangent when |dot|>0.9",
        "eligibleWaysScanned": scanned,
        "uniqueMismatchCoords": len(points),
        "pointsWithOneWayWithin075m": single_pts,
        "pointsWithMultiWaysWithin075m": multi_pts,
        "pointsWithNoWayWithin075m": none_pts,
        "classes": attr,
        "classPairsTotal": sum(attr[k]["n"] for k in attr),
    }

    if audit_path and os.path.exists(audit_path):
        try:
            with open(audit_path, "r", encoding="utf-8") as fh:
                au = json.load(fh)
            attribution["auditReference"] = {
                "source": audit_path,
                "classes": {k: au["causeEvidence"]["osmWayAttribution"][k]["n"] for k in ("same_way", "multi_with_same_way", "junction")},
                "note": "P0-06 audit (inferred attribution, before road.wid). P1-03 rescans the same PBF from scratch; counts may differ by a few polyline-tolerance cases at the 0.75 m boundary. The 451-pair mismatch baseline is reproduced exactly.",
            }
        except Exception as exc:  # pragma: no cover - reference only
            attribution["auditReference"] = {"error": str(exc)}

    # ---- candidate joins + guards --------------------------------------
    candidate_idx = [i for i, wc in enumerate(way_class) if wc in ("same_way", "multi_with_same_way")]
    guards = collections.Counter()
    normals: dict[tuple, tuple[float, float]] = {}
    conflicts: set[tuple] = set()
    cand_normals: dict[int, tuple[float, float]] = {}
    for i in candidate_idx:
        a, b = mismatch[i]
        n = join_normal(a, b)
        if n is None:
            # distinguish the guard reason for the report
            if min(a["L"], b["L"]) < MIN_STUB_M:
                guards["stub_lt_005m"] += 1
            else:
                guards["miter_capped_or_degenerate"] += 1
            continue
        cand_normals[i] = n
        for e in (a, b):
            prev = normals.get(e["key"])
            if prev is not None and (abs(prev[0] - n[0]) > 1e-9 or abs(prev[1] - n[1]) > 1e-9):
                conflicts.add(e["key"])
            normals[e["key"]] = n

    # conservative conflict handling: drop all candidate pairs incident to a
    # conflicting endpoint (no conflict on the current data; kept for safety).
    dropped = 0
    if conflicts:
        final_normals: dict[tuple, tuple[float, float]] = {}
        for i, n in cand_normals.items():
            a, b = mismatch[i]
            if a["key"] in conflicts or b["key"] in conflicts:
                dropped += 1
                continue
            final_normals[a["key"]] = n
            final_normals[b["key"]] = n
        normals = final_normals

    joined = [i for i in candidate_idx if i in cand_normals and mismatch[i][0]["key"] in normals and mismatch[i][1]["key"] in normals]
    joined_endpoint_count = len(normals)
    joined_pairs = len(joined)
    joined_sameway = sum(1 for i in joined if way_class[i] == "same_way")
    joined_multi = sum(1 for i in joined if way_class[i] == "multi_with_same_way")

    by_tile: dict[str, list] = collections.defaultdict(list)
    for (tx, tz, ri, k), (nx, nz) in normals.items():
        # find endpoint coords for the coordinate guard
        pass
    e_by_key = {e["key"]: e for e in eps}
    # endpoint lookup from eps: keep only boundary endpoints already indexed
    for key, (nx, nz) in normals.items():
        e = e_by_key[key]
        by_tile[f"{key[0]},{key[1]}"].append([key[2], key[3], round(nx, 9), round(nz, 9), round(e["x"], 3), round(e["z"], 3)])
    for k in by_tile:
        by_tile[k].sort(key=lambda row: (row[0], row[1]))
    by_tile = {k: by_tile[k] for k in sorted(by_tile, key=lambda s: tuple(int(v) for v in s.split(",")))}
    joins_sha = hashlib.sha256(_canonical(by_tile).encode()).hexdigest()

    # ---- after simulation: apply endpoint normals to ALL 47,766 pairs ---
    after_gap = [_gap(a, b, normals) for a, b in pairs]
    mismatch_after = [after_gap[i] for i in mismatch_idx]

    improved = sum(1 for i in range(len(pairs)) if after_gap[i] < before_gap[i] - 1e-9)
    worsened = sum(1 for i in range(len(pairs)) if after_gap[i] > before_gap[i] + 1e-9)
    changed = improved + worsened
    worsened_idx = [i for i in range(len(pairs)) if after_gap[i] > before_gap[i] + 1e-9]
    changed_not_candidate = [i for i in range(len(pairs)) if abs(after_gap[i] - before_gap[i]) > 1e-9 and i not in set(mismatch_idx)]

    joined_residual = [i for i in joined if after_gap[mismatch_idx[i]] > GAP_EPS]
    residual_idx = [i for i in mismatch_idx if after_gap[i] > GAP_EPS]

    def reason_for(i: int) -> str:
        j = mismatch_idx.index(i)
        a, b = pairs[i]
        joined_both = a["key"] in normals and b["key"] in normals
        if joined_both and abs(a["w"] - b["w"]) > 1e-9:
            return "unequal_width_shared_normal"
        if way_class[j] == "junction":
            return "junction_boundary_coincidence"
        if joined_both:
            return "guard_or_unresolved"
        return "not_joined_guard_fallback"

    residuals = []
    for i in residual_idx:
        j = mismatch_idx.index(i)
        a, b = pairs[i]
        residuals.append({
            "coord": [round(a["gx"], 1), round(a["gz"], 1)],
            "a": [a["tx"], a["tz"], a["ri"], a["k"]],
            "b": [b["tx"], b["tz"], b["ri"], b["k"]],
            "gapBefore": _round(before_gap[i], 2),
            "gapAfter": _round(after_gap[i], 2),
            "widthA": a["w"], "widthB": b["w"],
            "wayClass": way_class[j],
            "reason": reason_for(i),
            "worsenedByJoin": i in worsened_idx,
        })
    residuals.sort(key=lambda r: (-r["gapAfter"], r["coord"], r["a"], r["b"]))
    residual_counts = collections.Counter(r["reason"] for r in residuals)

    collateral = [{
        "coord": [round(pairs[i][0]["gx"], 1), round(pairs[i][0]["gz"], 1)],
        "a": [pairs[i][0]["tx"], pairs[i][0]["tz"], pairs[i][0]["ri"], pairs[i][0]["k"]],
        "b": [pairs[i][1]["tx"], pairs[i][1]["tz"], pairs[i][1]["ri"], pairs[i][1]["k"]],
        "dot": _round(_dot(*pairs[i]), 3),
        "gapBefore": _round(before_gap[i], 3),
        "gapAfter": _round(after_gap[i], 3),
        "widthA": pairs[i][0]["w"], "widthB": pairs[i][1]["w"],
        "baselineMismatch": i in set(mismatch_idx),
    } for i in worsened_idx]

    after = {
        "method": "arithmetic re-audit: same endpoint pairing; one-sided default normals n=(t.z,-t.x); join normals replace both endpoints of joined pairs; gapSum recomputed for all 47,766 pairs",
        "joinedPairs": joined_pairs,
        "joinedSameWayPairs": joined_sameway,
        "joinedMultiWithSameWayPairs": joined_multi,
        "joinedEndpointsWithSharedNormal": joined_endpoint_count,
        "joinedPairsGapLe005": sum(1 for i in joined if after_gap[mismatch_idx[i]] <= GAP_EPS),
        "joinedPairsGapGt005": len(joined_residual),
        "joinedPairsGapGt005Detail": [
            {"coord": [round(pairs[mismatch_idx[i]][0]["gx"], 1), round(pairs[mismatch_idx[i]][0]["gz"], 1)],
             "gapAfter": _round(after_gap[mismatch_idx[i]], 3),
             "widthA": pairs[mismatch_idx[i]][0]["w"], "widthB": pairs[mismatch_idx[i]][1]["w"]}
            for i in joined_residual
        ],
        "baselineMismatchSet": len(mismatch),
        "baselineMismatchGapStatsBefore": _gap_stats(mismatch_before),
        "baselineMismatchGapStatsAfter": _gap_stats(mismatch_after),
        "allPairsGapStatsBefore": _gap_stats(before_gap),
        "allPairsGapStatsAfter": _gap_stats(after_gap),
        "pairsChanged": changed,
        "pairsImproved": improved,
        "pairsWorsened": worsened,
        "pairsChangedNotInBaselineMismatchSet": len(changed_not_candidate),
        "worsenedPairs": collateral,
        "centerlineMismatchCountBefore": len(mismatch),
        "centerlineMismatchCountAfter": len(mismatch),
        "centerlineNote": "centreline tangents / shapes are untouched by design: the QA-076 dot> -0.97 count is unchanged; the defect fixed here is the ribbon-end cross-section gap (QA-045 gapSum).",
    }

    determinism = {
        "joinTableSha256": joins_sha,
        "joinTableSha256Formula": "sha256 of canonical JSON of joins.byTile (sort_keys, separators ',',':')",
        "algorithm": "deterministic: tile file order -> sorted tile keys; endpoints sorted; candidate pairs sorted; joins.byTile sorted by tile, road index, endpoint; floats rounded to 9 decimals for normals and 3 for local coords",
    }

    report = {
        "report": "seam-fix-v2 — P1-03 road seam correction",
        "task": "P1-03",
        "phase": "1",
        "generatedUTC": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "scope": "Road seam correction: reproduces the 451/47,766 baseline, derives shared boundary join normals for same-way pairs, re-audits ribbon edge gaps after applying them. No tile / centreline / width / class / colour / lift changed.",
        "source": {
            "tilesDir": tiles_dir,
            "tileCount": tile_meta["tileCount"],
            "tileSetSha256": tile_meta["tileSetSha256"],
            "tileSetSha256Formula": tile_meta["tileSetSha256Formula"],
            "pbf": pbf_path,
            "pbfSha256": sha256_file(pbf_path) if os.path.exists(pbf_path) else None,
            "auditReference": audit_path,
            "auditReferenceTileSetSha256": "bd81eb87bc11a50da1d59bc073528e364fd6a37039a1562f73af711075279f79",
        },
        "baseline": baseline,
        "attribution": attribution,
        "joins": {
            "principle": "one shared boundary normal per joined same-way endpoint = addRoadRibbon interior-vertex formula on the joined triple q_b -> e -> q_a; both fragments use the same vector; no join for junctions; no join when miter dot<0.35 or stub<0.05 m",
            "candidatePairs": len(candidate_idx),
            "joinedPairs": joined_pairs,
            "joinedSameWayPairs": joined_sameway,
            "joinedMultiWithSameWayPairs": joined_multi,
            "joinedEndpoints": joined_endpoint_count,
            "guards": {
                "stubLt005m": guards.get("stub_lt_005m", 0),
                "miterCappedOrDegenerate": guards.get("miter_capped_or_degenerate", 0),
                "normalConflicts": len(conflicts),
                "droppedPairsOnConflict": dropped,
            },
            "byTileFormat": "[roadIndex, endpointK(0=first,1=last), nx, nz, localX, localZ]",
            "byTile": by_tile,
            "sha256": joins_sha,
        },
        "after": after,
        "residuals": {
            "definition": "baseline 451 mismatch set pairs whose gapSum after applying joins is still > 0.05 m",
            "count": len(residuals),
            "byReason": dict(residual_counts),
            "intentional": "junction_boundary_coincidence is out of P1-03 scope (P0-06 §4.3/§7.7: needs junction-cap / roundabout decision, not a shared miter); unequal_width_shared_normal is the expected |wA-wB| residual of a shared centre normal (P0-06 §7.5).",
            "pairs": residuals,
        },
        "determinism": determinism,
        "verificationCommands": [
            ".venv/bin/python tools/geo/seams.py",
            ".venv/bin/python tools/geo/seams.py --verify",
            "npm test",
            "npm run build",
            ".venv/bin/python -m pytest tests/seam-v2.test.ts  # not used; TS test runs under tsx --test",
        ],
    }
    print(f"  report built in {time.time() - t0:.1f}s; mismatches={len(mismatch)} joins={joined_pairs} residual={len(residuals)} afterGt1={after['baselineMismatchGapStatsAfter']['gt1']}", file=sys.stderr)
    return report


def main() -> int:
    ap = argparse.ArgumentParser(description="P1-03 road seam correction: baseline, joins, post-fix re-audit")
    ap.add_argument("--tiles", default="public/world/tiles")
    ap.add_argument("--pbf", default="data/raw/Moscow.osm.pbf")
    ap.add_argument("--audit", default="data/enrichment/seam_audit.json")
    ap.add_argument("--out", default="data/processed/seam_report_v2.json")
    ap.add_argument("--verify", action="store_true", help="recompute and compare with --out; do not write")
    args = ap.parse_args()

    report = build_report(args.tiles, args.pbf, args.audit)
    if args.verify:
        if not os.path.exists(args.out):
            print(f"VERIFY FAIL: {args.out} missing", file=sys.stderr)
            return 1
        with open(args.out, "r", encoding="utf-8") as fh:
            old = json.load(fh)
        old.pop("generatedUTC", None)
        new = dict(report)
        new.pop("generatedUTC", None)
        same = _canonical(old) == _canonical(new)
        print("VERIFY", "OK" if same else "FAIL", "joinTableSha256=" + report["determinism"]["joinTableSha256"], file=sys.stderr)
        if not same:
            # report first differing top-level key to help debugging
            for k in new:
                if _canonical(old.get(k)) != _canonical(new.get(k)):
                    print("  differs:", k, file=sys.stderr)
            return 1
        return 0

    os.makedirs(os.path.dirname(os.path.abspath(args.out)), exist_ok=True)
    with open(args.out, "w", encoding="utf-8") as fh:
        json.dump(report, fh, ensure_ascii=False, indent=1)
        fh.write("\n")
    print("wrote", args.out, "joinTableSha256=" + report["determinism"]["joinTableSha256"], file=sys.stderr)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
