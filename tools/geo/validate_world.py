#!/usr/bin/env python3
"""Full self-validation of the BIKE MOSCOW world output.

Checks every tile JSON (schema shape, coordinate range, ring closure, areas),
manifest totals, terrain grid, search index, overview PNG and attribution.
Writes data/processed/validation.json and exits 1 when any error is found.

Run: .venv/bin/python tools/geo/validate_world.py --world public/world \
        --report data/processed/validation.json
"""
from __future__ import annotations

import argparse
import hashlib
import json
import math
import sys
from datetime import datetime, timezone
from pathlib import Path

from PIL import Image
import shapely

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent.parent
if str(HERE) not in sys.path:
    sys.path.insert(0, str(HERE))

MAX_ERROR_DETAIL = 200
MAX_WARNING_DETAIL = 60


def _num(v):
    return isinstance(v, (int, float)) and not isinstance(v, bool) and math.isfinite(float(v))


def _int(v):
    return isinstance(v, int) and not isinstance(v, bool)


def _pts_ok(ring):
    if not isinstance(ring, list) or len(ring) < 4:
        return False
    for p in ring:
        if (not isinstance(p, (list, tuple)) or len(p) != 2
                or not _num(p[0]) or not _num(p[1])):
            return False
        if p[0] < 0 or p[0] > 1024 or p[1] < 0 or p[1] > 1024:
            return False
    return True


def _ring_area(ring):
    s = 0.0
    for i in range(len(ring) - 1):
        s += ring[i][0] * ring[i + 1][1] - ring[i + 1][0] * ring[i][1]
    return abs(s) / 2.0


def compute_release_hash(out_dir, tile_entries):
    """SHA-256 over tiles (in manifest order), terrain, search, overview, attribution."""
    out = Path(out_dir)
    h = hashlib.sha256()
    h.update(b"BIKE MOSCOW world release v1\x00")
    for e in tile_entries:
        name = f"{e['tx']}_{e['tz']}.json"
        h.update(name.encode("utf-8") + b"\x00")
        h.update((out / "tiles" / name).read_bytes())
    for nm in ("terrain.json", "search.json", "overview.png", "attribution.txt"):
        p = out / nm
        h.update(b"\x00" + nm.encode("utf-8") + b"\x00")
        if p.exists():
            h.update(p.read_bytes())
    return "sha256:" + h.hexdigest()


class Validator:
    def __init__(self, world_dir):
        self.world = Path(world_dir)
        self.errors = []
        self.warnings = []
        self.error_count = 0
        self.warning_count = 0
        self.totals = {
            "tiles": 0, "buildings": 0, "roads": 0, "water": 0, "green": 0,
            "trees": 0, "measured": 0, "inferred": 0,
            "roadClasses": {}, "buildingStyles": {},
        }
        self.bytes = {"tileBytes": 0, "tileFiles": 0}

    def err(self, msg):
        self.error_count += 1
        if len(self.errors) < MAX_ERROR_DETAIL:
            self.errors.append(msg)

    def warn(self, msg):
        self.warning_count += 1
        if len(self.warnings) < MAX_WARNING_DETAIL:
            self.warnings.append(msg)

    # -------- per tile -------------------------------------------------
    def validate_tile(self, entry, path, manifest):
        where = f"tile {entry.get('tx')}_{entry.get('tz')}"
        raw = path.read_bytes()
        if len(raw) != entry.get("bytes"):
            self.err(f"{where}: entry.bytes {entry.get('bytes')} != file size {len(raw)}")
        try:
            tile = json.loads(raw.decode("utf-8"))
        except Exception as ex:
            self.err(f"{where}: JSON parse error: {ex}")
            return
        if not isinstance(tile, dict):
            self.err(f"{where}: top-level is not an object")
            return
        for k in ("v", "tx", "tz", "size", "buildings", "roads", "water", "green"):
            if k not in tile:
                self.err(f"{where}: missing key {k}")
        if tile.get("v") != 1:
            self.err(f"{where}: v != 1")
        if tile.get("tx") != entry.get("tx") or tile.get("tz") != entry.get("tz"):
            self.err(f"{where}: tile tx/tz mismatch vs manifest")
        if tile.get("size") != 1024:
            self.err(f"{where}: size != 1024")
        for k in ("buildings", "roads", "water", "green"):
            if not isinstance(tile.get(k), list):
                self.err(f"{where}: {k} is not a list")
                tile[k] = []
        blds = tile.get("buildings", [])
        roads = tile.get("roads", [])
        water = tile.get("water", [])
        green = tile.get("green", [])
        trees = tile.get("trees", [])

        self.totals["tiles"] += 1
        self.bytes["tileFiles"] += 1
        self.bytes["tileBytes"] += len(raw)

        nb = 0
        for i, b in enumerate(blds):
            if not isinstance(b, dict):
                self.err(f"{where}: building {i} not object")
                continue
            p = b.get("p")
            if not _pts_ok(p):
                self.err(f"{where}: building {i} ring invalid/out of bounds")
                continue
            if p[0] != p[-1]:
                self.err(f"{where}: building {i} ring not closed")
            if not _num(b.get("h")) or b.get("h", 0) <= 0 or b.get("h", 0) > 1000:
                self.err(f"{where}: building {i} invalid height")
            s = b.get("s")
            if not _int(s) or not (0 <= s <= 7):
                self.err(f"{where}: building {i} invalid style {s!r}")
            if "n" in b and not isinstance(b["n"], str):
                self.err(f"{where}: building {i} name not string")
            area = _ring_area(p)
            if area <= 0:
                self.err(f"{where}: building {i} zero area")
            try:
                poly = shapely.Polygon(p)
                if not poly.is_valid:
                    self.err(f"{where}: building {i} polygon invalid/self-intersecting")
            except Exception as ex:
                self.err(f"{where}: building {i} polygon error {ex}")
            nb += 1
            self.totals["buildingStyles"].setdefault(str(s), 0)
            self.totals["buildingStyles"][str(s)] = self.totals["buildingStyles"].get(str(s), 0) + 1
        self.totals["buildings"] += len(blds)

        class_tmp = {}
        for i, r in enumerate(roads):
            if not isinstance(r, dict):
                self.err(f"{where}: road {i} not object")
                continue
            p = r.get("p")
            if (not isinstance(p, list) or len(p) < 2):
                self.err(f"{where}: road {i} p invalid")
                continue
            ok = True
            for pt in p:
                if (not isinstance(pt, (list, tuple)) or len(pt) != 2
                        or not _num(pt[0]) or not _num(pt[1])
                        or pt[0] < 0 or pt[0] > 1024 or pt[1] < 0 or pt[1] > 1024):
                    ok = False
                    break
            if not ok:
                self.err(f"{where}: road {i} point invalid/out of bounds")
                continue
            c = r.get("c")
            if not _int(c) or not (0 <= c <= 12):
                self.err(f"{where}: road {i} class invalid {c!r}")
                continue
            if not _num(r.get("w")) or r.get("w", 0) <= 0 or r.get("w", 0) > 60:
                self.err(f"{where}: road {i} width invalid")
            if "b" in r and r["b"] != 1:
                self.err(f"{where}: road {i} b must be 1 when present")
            if "n" in r and not isinstance(r["n"], str):
                self.err(f"{where}: road {i} name not string")
            class_tmp[str(c)] = class_tmp.get(str(c), 0) + 1
        self.totals["roads"] += len(roads)
        for k, v in class_tmp.items():
            self.totals["roadClasses"][k] = self.totals["roadClasses"].get(k, 0) + v

        for kind, arr in (("water", water), ("green", green)):
            for i, w in enumerate(arr):
                if not isinstance(w, dict):
                    self.err(f"{where}: {kind} {i} not object")
                    continue
                o = w.get("o")
                if not _pts_ok(o):
                    self.err(f"{where}: {kind} {i} outer ring invalid")
                    continue
                if o[0] != o[-1]:
                    self.err(f"{where}: {kind} {i} outer ring not closed")
                if _ring_area(o) <= 0:
                    self.err(f"{where}: {kind} {i} zero area")
                holes = w.get("h") or []
                if not isinstance(holes, list):
                    self.err(f"{where}: {kind} {i} h not list")
                    holes = []
                for j, h in enumerate(holes):
                    if not _pts_ok(h):
                        self.err(f"{where}: {kind} {i} hole {j} invalid")
                    elif h[0] != h[-1]:
                        self.err(f"{where}: {kind} {i} hole {j} not closed")
                if kind == "green":
                    k = w.get("k")
                    if not _int(k) or not (0 <= k <= 4):
                        self.err(f"{where}: green {i} invalid k {k!r}")
            self.totals[kind] += len(arr)

        if not isinstance(trees, list):
            self.err(f"{where}: trees not a list")
            trees = []
        if len(trees) > 250:
            self.err(f"{where}: trees {len(trees)} > cap 250")
        for i, t in enumerate(trees):
            if (not isinstance(t, (list, tuple)) or len(t) != 3
                    or not all(_num(v) for v in t)):
                self.err(f"{where}: tree {i} invalid tuple")
                continue
            if t[0] < 0 or t[0] > 1024 or t[1] < 0 or t[1] > 1024:
                self.err(f"{where}: tree {i} out of bounds")
            if t[2] <= 0 or t[2] > 5:
                self.err(f"{where}: tree {i} scale invalid")
        self.totals["trees"] += len(trees)

        # manifest entry counts must match actual arrays
        if entry.get("buildings") != len(blds):
            self.err(f"{where}: manifest buildings count mismatch")
        if entry.get("roads") != len(roads):
            self.err(f"{where}: manifest roads count mismatch")
        for k in ("water", "green", "trees"):
            if k in entry and entry[k] != len(tile.get(k, [])):
                self.err(f"{where}: manifest {k} count mismatch")
        m = entry.get("measured")
        inf = entry.get("inferred")
        if m is not None and _int(m):
            self.totals["measured"] += m
        if inf is not None and _int(inf):
            self.totals["inferred"] += inf
        if m is not None and inf is not None and m + inf != len(blds):
            self.err(f"{where}: measured+inferred != buildings")
        if len(blds) + len(roads) + len(water) + len(green) + len(trees) == 0:
            self.err(f"{where}: empty tile listed in manifest")

    # -------- main ------------------------------------------------------
    def run(self):
        manifest_path = self.world / "manifest.json"
        try:
            manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
        except Exception as ex:
            self.err(f"manifest.json unreadable: {ex}")
            return self._report()
        if not isinstance(manifest, dict):
            self.err("manifest is not an object")
            return self._report()
        for k in ("v", "name", "generated", "tileSize", "coverage", "tiles",
                  "counts", "attribution", "license", "extent"):
            if k not in manifest:
                self.err(f"manifest missing key {k}")
        if manifest.get("v") != 1:
            self.err("manifest v != 1")
        if manifest.get("tileSize") != 1024:
            self.err("manifest tileSize != 1024")
        cov = manifest.get("coverage", {})
        for k in ("minLat", "maxLat", "minLon", "maxLon"):
            if not _num(cov.get(k)):
                self.err(f"coverage.{k} not numeric")
        if (cov.get("minLat", 0) >= cov.get("maxLat", 0)
                or cov.get("minLon", 0) >= cov.get("maxLon", 0)):
            self.err("coverage bbox is empty/inverted")
        ext = manifest.get("extent", {})
        for k in ("minX", "minZ", "maxX", "maxZ"):
            if not _num(ext.get(k)):
                self.err(f"extent.{k} not numeric")
        if ext.get("minX", 0) >= ext.get("maxX", 0) or ext.get("minZ", 0) >= ext.get("maxZ", 0):
            self.err("extent is empty/inverted")
        if "OpenStreetMap" not in str(manifest.get("attribution", "")):
            self.err("attribution missing OpenStreetMap")
        if "ODbL" not in str(manifest.get("license", "")):
            self.err("license missing ODbL")

        tiles = manifest.get("tiles", [])
        if not isinstance(tiles, list):
            self.err("manifest.tiles not a list")
            tiles = []
        keys = set()
        for e in tiles:
            if not _int(e.get("tx")) or not _int(e.get("tz")):
                self.err(f"manifest tile entry bad tx/tz: {e!r}")
                continue
            key = f"{e['tx']}_{e['tz']}"
            if key in keys:
                self.err(f"duplicate manifest tile {key}")
            keys.add(key)
            for k in ("buildings", "roads", "bytes"):
                if not _int(e.get(k)):
                    self.err(f"tile {key} manifest {k} not int")

        tile_dir = self.world / "tiles"
        files_on_disk = {p.name for p in tile_dir.glob("*.json")} if tile_dir.exists() else set()
        want_files = {f"{k}.json" for k in keys}
        missing = want_files - files_on_disk
        extra = files_on_disk - want_files
        for f in sorted(missing)[:20]:
            self.err(f"listed tile file missing: {f}")
        for f in sorted(extra)[:20]:
            self.err(f"tile file not in manifest: {f}")
        if len(extra) > 20:
            self.err(f"{len(extra) - 20} more unlisted tile files")

        for e in tiles:
            if not (_int(e.get("tx")) and _int(e.get("tz"))):
                continue
            p = tile_dir / f"{e['tx']}_{e['tz']}.json"
            if p.exists():
                self.validate_tile(e, p, manifest)

        counts = manifest.get("counts", {})
        for k in ("tiles", "buildings", "roads", "water", "green", "trees"):
            if counts.get(k) != self.totals.get(k, 0):
                self.err(f"manifest counts.{k} {counts.get(k)} != actual {self.totals.get(k, 0)}")
        if counts.get("tiles") != len(tiles):
            self.err("manifest counts.tiles != len(tiles)")
        for k, v in self.totals["roadClasses"].items():
            if manifest.get("roadClasses", {}).get(k) != v:
                self.err(f"manifest roadClasses[{k}] != actual {v}")
        for k, v in self.totals["buildingStyles"].items():
            if manifest.get("buildingsByStyle", {}).get(k) != v:
                self.err(f"manifest buildingsByStyle[{k}] != actual {v}")
        hh = manifest.get("height", {})
        if hh.get("measured") != self.totals["measured"]:
            self.err("manifest height.measured != sum of tile measured")
        if hh.get("inferred") != self.totals["inferred"]:
            self.err("manifest height.inferred != sum of tile inferred")
        if counts.get("measuredHeights") != hh.get("measured"):
            self.err("counts.measuredHeights != height.measured")
        if counts.get("inferredHeights") != hh.get("inferred"):
            self.err("counts.inferredHeights != height.inferred")
        bs = hh.get("bySource", {})
        if sum(bs.values()) != self.totals["buildings"]:
            self.err("height.bySource does not sum to buildings")

        # ---- terrain ---------------------------------------------------
        try:
            terrain = json.loads((self.world / "terrain.json").read_text(encoding="utf-8"))
        except Exception as ex:
            self.err(f"terrain.json unreadable: {ex}")
            terrain = None
        if isinstance(terrain, dict):
            for k in ("v", "width", "height", "minX", "minZ", "maxX", "maxZ",
                      "heights", "base", "source"):
                if k not in terrain:
                    self.err(f"terrain missing {k}")
            if terrain.get("v") != 1:
                self.err("terrain v != 1")
            tw, th = terrain.get("width"), terrain.get("height")
            if not (_int(tw) and _int(th) and tw >= 100 and th >= 100):
                self.err("terrain width/height invalid")
            hs = terrain.get("heights", [])
            if _int(tw) and _int(th) and len(hs) != tw * th:
                self.err("terrain heights length != width*height")
            if hs and all(_num(v) for v in hs) is False:
                self.err("terrain contains non-numeric heights")
            else:
                try:
                    if not (min(hs) < max(hs)):
                        self.err("terrain heights constant")
                except Exception:
                    pass
            for k in ("minX", "minZ", "maxX", "maxZ"):
                if not _num(terrain.get(k)):
                    self.err(f"terrain {k} not numeric")
            if not _num(terrain.get("base")) or not terrain.get("source"):
                self.err("terrain base/source invalid")
            if _int(tw) and _int(th):
                if not (math.isclose(terrain.get("minX", 0), ext.get("minX", 0), abs_tol=1e-6)
                        and math.isclose(terrain.get("maxX", 0), ext.get("maxX", 0), abs_tol=1e-6)
                        and math.isclose(terrain.get("minZ", 0), ext.get("minZ", 0), abs_tol=1e-6)
                        and math.isclose(terrain.get("maxZ", 0), ext.get("maxZ", 0), abs_tol=1e-6)):
                    self.err("terrain extent does not exactly match manifest extent")
                # tiles must be covered by the terrain extent
                if tiles:
                    tminx = min(e["tx"] for e in tiles if _int(e.get("tx"))) * 1024
                    tmaxx = (max(e["tx"] for e in tiles if _int(e.get("tx"))) + 1) * 1024
                    tminz = min(e["tz"] for e in tiles if _int(e.get("tz"))) * 1024
                    tmaxz = (max(e["tz"] for e in tiles if _int(e.get("tz"))) + 1) * 1024
                    if (terrain.get("minX", 0) > tminx or terrain.get("maxX", 1e20) < tmaxx
                            or terrain.get("minZ", 0) > tminz or terrain.get("maxZ", 1e20) < tmaxz):
                        self.err("terrain extent does not cover all tiles")

        # ---- search ----------------------------------------------------
        try:
            search = json.loads((self.world / "search.json").read_text(encoding="utf-8"))
        except Exception as ex:
            self.err(f"search.json unreadable: {ex}")
            search = None
        if isinstance(search, dict):
            if search.get("v") != 1:
                self.err("search v != 1")
            items = search.get("items")
            if not isinstance(items, list):
                self.err("search.items not list")
                items = []
            if len(items) > 5000:
                self.err(f"search items {len(items)} > 5000")
            seen = set()
            kinds = {}
            for it in items:
                if not isinstance(it, dict):
                    self.err("search item not object")
                    continue
                n = it.get("n")
                if not isinstance(n, str) or not n.strip():
                    self.err("search item missing n")
                if not isinstance(it.get("k"), str) or not it.get("k"):
                    self.err("search item missing k")
                if not (_num(it.get("lat")) and _num(it.get("lon"))):
                    self.err("search item lat/lon not numeric")
                elif not (-90 <= it["lat"] <= 90 and -180 <= it["lon"] <= 180):
                    self.err("search item lat/lon out of range")
                elif (cov.get("minLat") is not None
                      and not (cov["minLat"] - 0.05 <= it["lat"] <= cov["maxLat"] + 0.05
                               and cov["minLon"] - 0.05 <= it["lon"] <= cov["maxLon"] + 0.05)):
                    self.err(f"search item outside coverage: {it.get('n')!r}")
                if "t" in it and not isinstance(it["t"], str):
                    self.err("search item t not string")
                kk = (str(n).casefold(), it.get("k"))
                if kk in seen:
                    self.err(f"duplicate search item: {n!r} {it.get('k')!r}")
                seen.add(kk)
                kinds[it.get("k")] = kinds.get(it.get("k"), 0) + 1
            self.search_kinds = kinds

        # ---- overview + attribution ------------------------------------
        ov = manifest.get("overview", {})
        ovp = self.world / "overview.png"
        if not ovp.exists():
            self.err("overview.png missing")
        else:
            try:
                with Image.open(ovp) as im:
                    w, h = im.size
                    if w < 1000 or h < 1000:
                        self.err(f"overview too small {w}x{h}")
                    if ov.get("width") and ov["width"] != w:
                        self.err("overview width mismatch")
                    if ov.get("height") and ov["height"] != h:
                        self.err("overview height mismatch")
                    ex = im.convert("L").getextrema()
                    if ex[0] == ex[1]:
                        self.err("overview.png appears blank")
            except Exception as ex2:
                self.err(f"overview unreadable: {ex2}")
        ap = self.world / "attribution.txt"
        if not ap.exists():
            self.err("attribution.txt missing")
        else:
            txt = ap.read_text(encoding="utf-8", errors="replace").lower()
            for needle in ("openstreetmap", "odbl", "srtm"):
                if needle not in txt:
                    self.err(f"attribution.txt missing '{needle}'")

        # ---- release hash ----------------------------------------------
        try:
            computed = compute_release_hash(self.world, tiles)
            declared = manifest.get("releaseHash") or manifest.get("hash")
            if declared != computed:
                self.err("releaseHash mismatch")
        except Exception as ex:
            computed = None
            self.err(f"releaseHash computation failed: {ex}")

        self.report_extra = {
            "computedHash": computed,
            "declaredHash": manifest.get("releaseHash") or manifest.get("hash"),
            "searchKinds": getattr(self, "search_kinds", {}),
            "manifest": manifest,
        }
        return self._report()

    def _report(self):
        report = {
            "v": 1,
            "generated": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
            "ok": self.error_count == 0,
            "errorCount": self.error_count,
            "warningCount": self.warning_count,
            "schemaErrors": self.error_count,
            "errorsTruncated": self.error_count > len(self.errors),
            "errors": self.errors,
            "warnings": self.warnings,
            "totals": self.totals,
            "bytes": self.bytes,
            "scope": [
                "tile JSON parse and required schema keys/types",
                "tile-local coordinate range 0..1024 and ring closure",
                "polygon nonzero area and shapely validity",
                "manifest counts, per-tile bytes and road/style aggregates",
                "terrain dimensions, finiteness and tile coverage",
                "search item schema, coordinate coverage and dedupe cap",
                "overview PNG presence/dimensions and attribution text",
                "releaseHash recomputation",
            ],
        }
        extra = getattr(self, "report_extra", None)
        if extra:
            report["hash"] = {"computed": extra.get("computedHash"),
                               "declared": extra.get("declaredHash"),
                               "match": extra.get("computedHash") == extra.get("declaredHash")}
            report["searchKinds"] = extra.get("searchKinds")
        return report


def validate_world(world_dir, report_path=None):
    v = Validator(world_dir)
    try:
        report = v.run()
    except Exception as ex:
        import traceback
        report = {
            "v": 1, "generated": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
            "ok": False, "errorCount": 1, "warningCount": 0, "schemaErrors": 1,
            "errors": [f"validator crashed: {ex}", traceback.format_exc()[-2000:]],
            "warnings": [],
        }
    if report_path:
        p = Path(report_path)
        p.parent.mkdir(parents=True, exist_ok=True)
        p.write_text(json.dumps(report, ensure_ascii=False, indent=1), encoding="utf-8")
    return report


def main(argv=None):
    ap = argparse.ArgumentParser(description="Validate BIKE MOSCOW world output")
    ap.add_argument("--world", default=str(ROOT / "public/world"))
    ap.add_argument("--report", default=str(ROOT / "data/processed/validation.json"))
    a = ap.parse_args(argv)
    report = validate_world(a.world, a.report)
    print(json.dumps({"ok": report.get("ok"), "errors": report.get("errorCount"),
                      "warnings": report.get("warningCount"),
                      "totals": report.get("totals", {}).get("tileStats", {})},
                     ensure_ascii=False)[:2000])
    if not report.get("ok"):
        for e in report.get("errors", [])[:20]:
            print("ERROR:", e)
        return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
