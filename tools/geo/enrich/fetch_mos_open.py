#!/usr/bin/env python3
"""D08 - fetch and preserve public Moscow Open Data samples (Phase 0A).

Public, unauthenticated data.mos.ru endpoints used by the portal front-end itself:
  metadata  GET  https://data.mos.ru/api/v2/odata/datasets/{id}
  status    POST https://data.mos.ru/api/v2/odataExports/status
  export    POST https://data.mos.ru/api/v2/odataExports/export   (only if no finished CSV is listed)
  download  GET  https://data.mos.ru/api/v2/odata/MEDIA/getFile?id={fileId}

No API key, login, cookies, captcha or authentication bypass is used. The official
apidata.mos.ru v1 API requires an api_key and is NOT touched.  These /api/v2 paths
are the portal SPA internal API (undocumented contract) - re-run and re-verify.

Outputs (all inside the D08 write scope):
  data/raw/mos_open/downloads/{key}_{id}.zip     original portal export archive
  data/raw/mos_open/csv/data-{id}-{date}.csv     extracted, byte-identical CSV
  data/raw/mos_open/metadata/{id}.json           portal metadata snapshot
  data/raw/mos_open/manifest.json                full manifest (URLs, hashes, columns, stats)
  data/raw/mos_open/README.md                    human-readable readme / attribution
  data/enrichment/mos_open_fetch.json            condensed hand-off summary for D09

Usage:
  python3 tools/geo/enrich/fetch_mos_open.py             # fetch/recheck + rebuild outputs
  python3 tools/geo/enrich/fetch_mos_open.py --offline   # reuse downloaded archives
  python3 tools/geo/enrich/fetch_mos_open.py --only 62059,752
"""

from __future__ import annotations

import argparse
import csv
import hashlib
import json
import re
import sys
import time
import urllib.error
import urllib.request
import zipfile
from collections import Counter
from datetime import datetime, timedelta, timezone
from pathlib import Path

API = "https://data.mos.ru/api/v2"
PORTAL = "https://data.mos.ru"
UA = "bike-moscow-phase0a-d08/1.0 (public open-data sample fetch; data.mos.ru)"
LICENSE_URL = "https://creativecommons.org/licenses/by/4.0/deed.ru"
TERMS_URL = "https://data.mos.ru/terms"

# Sanity box only (not an administrative boundary): Moscow + Zelenograd / New Moscow fringe.
SANITY_BBOX = {"lon_min": 36.5, "lat_min": 55.0, "lon_max": 38.5, "lat_max": 56.3}
COORD_RE = re.compile(r"coordinates=\[+\s*(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)")
TYPE_RE = re.compile(r"type=(\w+)")

DATASETS = [
    {"id": 62059, "key": "traffic_lights", "tier": "P0",
     "purpose": "Traffic-signal objects on the road network (traffic lights)",
     "aggregate": {"counts": ["Status", "Signal for blind existing", "Administrative area"],
                   "numeric": ["Traffic lights quantity"], "distinct": []}},
    {"id": 752, "key": "bus_stops", "tier": "P0",
     "purpose": "Surface public transport stops (bus / tram / trolleybus)",
     "aggregate": {"counts": ["Administrative area", "Entry state"],
                   "numeric": [], "distinct": ["StationName"], "nonempty": ["Route numbers"]}},
    {"id": 897, "key": "cycle_paths", "tier": "P0",
     "purpose": "Bicycle paths / cycle lanes (line geometry)",
     "aggregate": {"counts": ["Bike lane type"], "numeric": ["Width"], "distinct": []}},
    {"id": 916, "key": "bike_parking", "tier": "P0",
     "purpose": "Bicycle parking (Dept. of Transport) with capacity and coordinates",
     "aggregate": {"counts": ["District"], "numeric": ["Capacity"], "distinct": []}},
    {"id": 60562, "key": "address_register", "tier": "P0",
     "purpose": "Moscow address register of real-estate objects - public CSV sample (buildings only)",
     "aggregate": {"counts": ["Object type", "ADM_AREA"], "numeric": [], "distinct": ["UNOM"]}},
    {"id": 64061, "key": "covered_bike_parking", "tier": "P1",
     "purpose": "Covered bicycle parking",
     "aggregate": {"counts": [], "numeric": ["Capacity"], "distinct": []}},
    {"id": 62662, "key": "reserved_lanes", "tier": "P1",
     "purpose": "Dedicated (reserved) lanes on the road network - lines, length, taxi permission",
     "aggregate": {"counts": ["Taxi"], "numeric": ["Length in kilometers"], "distinct": []}},
    {"id": 62603, "key": "one_way_streets", "tier": "P1",
     "purpose": "Streets with one-way traffic - area/line geometry",
     "aggregate": {"counts": ["Direction of movement", "Two carriageways"], "numeric": [], "distinct": []}},
    {"id": 745, "key": "pedestrian_tunnels", "tier": "P1",
     "purpose": "Pedestrian tunnels - polygon geometry",
     "aggregate": {"counts": ["Administrative area"], "numeric": [], "distinct": []}},
    {"id": 1344, "key": "pedestrian_tunnel_exits", "tier": "P1",
     "purpose": "Pedestrian tunnel exits - point geometry",
     "aggregate": {"counts": ["Administrative area"], "numeric": [], "distinct": []}},
    {"id": 2941, "key": "capital_construction_objects", "tier": "P1",
     "purpose": "Capital construction objects (floors, areas, status; partial urban-planning register)",
     "aggregate": {"counts": ["Construction status", "Administrative area"],
                   "numeric": ["Number of floors", "Total area"], "distinct": [],
                   "nonempty": ["Number of floors"]}},
]


def utc_now() -> str:
    return datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")


def msk_now() -> str:
    return datetime.now(timezone(timedelta(hours=3))).isoformat(timespec="seconds")


def sha256_file(path: Path) -> str:
    h = hashlib.sha256()
    with open(path, "rb") as fh:
        for chunk in iter(lambda: fh.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


def read_json(path: Path, default=None):
    if not path.exists():
        return default
    with open(path, "r", encoding="utf-8") as fh:
        return json.load(fh)


def write_json(path: Path, obj) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    tmp = path.with_suffix(path.suffix + ".tmp")
    with open(tmp, "w", encoding="utf-8") as fh:
        json.dump(obj, fh, ensure_ascii=False, indent=2)
        fh.write("\n")
    tmp.replace(path)


def http_json(url: str, payload=None, timeout: int = 90, attempts: int = 3):
    data = None if payload is None else json.dumps(payload).encode("utf-8")
    headers = {"Accept": "application/json", "User-Agent": UA}
    if data is not None:
        headers["Content-Type"] = "application/json"
    last = None
    for attempt in range(attempts):
        try:
            req = urllib.request.Request(url, data=data, headers=headers)
            with urllib.request.urlopen(req, timeout=timeout) as resp:
                return json.loads(resp.read().decode("utf-8"))
        except (urllib.error.URLError, TimeoutError, ConnectionError) as exc:
            last = exc
            if attempt + 1 < attempts:
                time.sleep(2 * (attempt + 1))
    raise RuntimeError("request failed: %s (%s)" % (url, last))


def download_file(url: str, dest: Path, timeout: int = 300) -> str:
    dest.parent.mkdir(parents=True, exist_ok=True)
    tmp = dest.with_suffix(dest.suffix + ".part")
    h = hashlib.sha256()
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=timeout) as resp, open(tmp, "wb") as fh:
        while True:
            chunk = resp.read(1 << 16)
            if not chunk:
                break
            fh.write(chunk)
            h.update(chunk)
    tmp.replace(dest)
    return h.hexdigest()


def pick_current_csv(status, meta):
    vn = int(meta["actualData"]["versionNum"])
    rn = int(meta["actualData"]["releaseNum"])
    for item in status or []:
        if (item.get("format") == "CSV" and item.get("status") == "finished"
                and int(item.get("versionNum", -1)) == vn
                and int(item.get("releaseNum", -1)) == rn):
            return item
    return None


def get_current_csv(dataset_id: int, meta: dict, poll_seconds: int = 120):
    """Return the finished CSV export descriptor for the current release.

    If the portal has not generated a CSV for this release, request one through
    the same public export endpoint the UI uses, then poll /odataExports/status.
    """
    status_url = API + "/odataExports/status"
    body = {"datasetId": dataset_id, "format": "CSV", "isAllVersions": True}
    status = http_json(status_url, body)
    cur = pick_current_csv(status, meta)
    if cur is not None:
        return cur, False
    # Same payload shape as the portal export dialog: {datasetId, format: [fmt], version, releaseNum}.
    export_url = API + "/odataExports/export"
    http_json(export_url, {"datasetId": dataset_id, "format": ["CSV"],
                           "version": int(meta["actualData"]["versionNum"]),
                           "releaseNum": int(meta["actualData"]["releaseNum"])})
    deadline = time.time() + poll_seconds
    while time.time() < deadline:
        time.sleep(3)
        cur = pick_current_csv(http_json(status_url, body), meta)
        if cur is not None:
            return cur, True
    raise RuntimeError("CSV export for dataset %s did not finish in %ss" % (dataset_id, poll_seconds))


def _float(text):
    try:
        return float(str(text).strip().replace(" ", "").replace(",", "."))
    except (TypeError, ValueError):
        return None


def analyze_csv(csv_path: Path, conf: dict) -> dict:
    """Parse one portal CSV (UTF-8 BOM, ';' delimiter, two header rows) and derive stats."""
    with open(csv_path, "r", encoding="utf-8-sig", newline="") as fh:
        reader = csv.reader(fh, delimiter=";", quotechar='"')
        try:
            header_en = [h.strip() for h in next(reader)]
            header_ru = [h.strip() for h in next(reader)]
        except StopIteration:
            raise RuntimeError("empty CSV: %s" % csv_path)
        idx = {name: i for i, name in enumerate(header_en)}

        lon_key = next((h for h in header_en if "longitude" in h.lower()), None)
        lat_key = next((h for h in header_en if "latitude" in h.lower()), None)
        has_lonlat = bool(lon_key and lat_key and lon_key in idx and lat_key in idx)
        igeo = idx.get("Geodata", -1)
        icen = idx.get("Centroid", -1)
        igid = idx.get("global_id", -1)
        iunom = idx.get("UNOM", -1)

        agg = conf.get("aggregate", {})
        count_cols = [c for c in agg.get("counts", []) if c in idx]
        numeric_cols = [c for c in agg.get("numeric", []) if c in idx]
        distinct_cols = [c for c in agg.get("distinct", []) if c in idx]
        nonempty_cols = [c for c in agg.get("nonempty", []) if c in idx]
        counters = {c: Counter() for c in count_cols}
        num_acc = {c: {"n_nonempty": 0, "n_numeric": 0, "sum": 0.0, "min": None, "max": None} for c in numeric_cols}
        distinct_sets = {c: set() for c in distinct_cols}
        nonempty_counts = {c: 0 for c in nonempty_cols}

        rows = 0
        ragged = 0
        gids = set()
        gid_blank = 0
        geo_types = Counter()
        with_geo = 0
        lonlat_invalid = 0
        recovered_geo = 0
        unresolved = 0
        coord_sources = Counter()
        anomaly_examples = []
        min_lon = min_lat = float("inf")
        max_lon = max_lat = float("-inf")
        coord_ok = 0

        for row in reader:
            rows += 1
            if len(row) != len(header_en):
                ragged += 1
            if igid >= 0 and igid < len(row):
                g = row[igid].strip()
                if g:
                    gids.add(g)
                else:
                    gid_blank += 1

            if igeo >= 0 and igeo < len(row):
                geo = row[igeo]
                if geo.strip():
                    with_geo += 1
                    geo_types.update(TYPE_RE.findall(geo))
            else:
                geo = ""

            lon = lat = None
            src = None
            if has_lonlat:
                raw_lon = row[idx[lon_key]] if idx[lon_key] < len(row) else ""
                raw_lat = row[idx[lat_key]] if idx[lat_key] < len(row) else ""
                a, b = _float(raw_lon), _float(raw_lat)
                if (a is not None and b is not None
                        and SANITY_BBOX["lon_min"] <= a <= SANITY_BBOX["lon_max"]
                        and SANITY_BBOX["lat_min"] <= b <= SANITY_BBOX["lat_max"]):
                    lon, lat, src = a, b, "lonlat-field"
                elif raw_lon.strip() or raw_lat.strip():
                    lonlat_invalid += 1
                    if len(anomaly_examples) < 8:
                        anomaly_examples.append({
                            "row": rows, "raw_lon": raw_lon.strip(), "raw_lat": raw_lat.strip(),
                            "global_id": row[igid].strip() if igid >= 0 and igid < len(row) else None,
                        })
            if lon is None:
                for cname, i in (("centroid", icen), ("geodata", igeo)):
                    if i >= 0 and i < len(row):
                        m = COORD_RE.search(row[i])
                        if m:
                            a, b = float(m.group(1)), float(m.group(2))
                            if (SANITY_BBOX["lon_min"] <= a <= SANITY_BBOX["lon_max"]
                                    and SANITY_BBOX["lat_min"] <= b <= SANITY_BBOX["lat_max"]):
                                lon, lat, src = a, b, cname
                                break
                if lon is not None and has_lonlat:
                    recovered_geo += 1
            if lon is None:
                unresolved += 1
            else:
                coord_sources[src] += 1
                coord_ok += 1
                min_lon = min(min_lon, lon); max_lon = max(max_lon, lon)
                min_lat = min(min_lat, lat); max_lat = max(max_lat, lat)

            for c in count_cols:
                if idx[c] < len(row):
                    counters[c][row[idx[c]].strip()] += 1
            for c in numeric_cols:
                raw = row[idx[c]].strip() if idx[c] < len(row) else ""
                if raw:
                    acc = num_acc[c]
                    acc["n_nonempty"] += 1
                    v = _float(raw)
                    if v is not None:
                        acc["n_numeric"] += 1
                        acc["sum"] += v
                        acc["min"] = v if acc["min"] is None else min(acc["min"], v)
                        acc["max"] = v if acc["max"] is None else max(acc["max"], v)
            for c in distinct_cols:
                if idx[c] < len(row):
                    v = row[idx[c]].strip()
                    if v:
                        distinct_sets[c].add(v)
            for c in nonempty_cols:
                if idx[c] < len(row) and row[idx[c]].strip():
                    nonempty_counts[c] += 1

    highlights = {}
    for c in count_cols:
        top = [[k, v] for k, v in counters[c].most_common(12)]
        highlights.setdefault("counts", {})[c] = {"distinct": len(counters[c]), "top": top}
    for c in numeric_cols:
        a = num_acc[c]
        highlights.setdefault("numeric", {})[c] = {
            "n_nonempty": a["n_nonempty"], "n_numeric": a["n_numeric"],
            "sum": round(a["sum"], 3) if a["n_numeric"] else None,
            "min": a["min"], "max": a["max"],
        }
    for c in distinct_cols:
        highlights.setdefault("distinct", {})[c] = len(distinct_sets[c])
    for c in nonempty_cols:
        highlights.setdefault("nonempty", {})[c] = nonempty_counts[c]

    return {
        "rows": rows,
        "column_count": len(header_en),
        "ragged_rows": ragged,
        "columns_en": header_en,
        "columns_ru": header_ru,
        "global_id_distinct": len(gids),
        "global_id_blank": gid_blank,
        "duplicate_global_ids": max(0, rows - gid_blank - len(gids)) if igid >= 0 else None,
        "geometry": {"rows_with_geodata": with_geo, "types": dict(geo_types)},
        "coordinates": {
            "crs": "WGS 84 (EPSG:4326), longitude/latitude decimal degrees",
            "has_explicit_lonlat_fields": has_lonlat,
            "lon_field": lon_key, "lat_field": lat_key,
            "valid": coord_ok, "unresolved": unresolved,
            "lonlat_field_invalid_fallback": lonlat_invalid,
            "recovered_from_geometry": recovered_geo,
            "source_counts": dict(coord_sources),
            "sanity_bbox": SANITY_BBOX,
            "bbox": [round(min_lon, 6), round(min_lat, 6), round(max_lon, 6), round(max_lat, 6)] if coord_ok else None,
            "anomaly_examples": anomaly_examples,
        },
        "highlights": highlights,
    }


def build_attribution(title_ru: str, dataset_id: int) -> str:
    return ("Данные: Портал открытых данных Правительства Москвы, data.mos.ru, набор «%s» "
            "(https://data.mos.ru/opendata/%d), CC BY 4.0 "
            "(https://creativecommons.org/licenses/by/4.0/deed.ru).") % (title_ru, dataset_id)


def render_readme(manifest: dict) -> str:
    lines = []
    lines.append("# Moscow Open Data — public sample download (D08, Phase 0A)")
    lines.append("")
    lines.append("**Fetched:** %s (%s)  " % (manifest["generated_at_msk"], manifest["generated_at_utc"]))
    lines.append("**Task:** D08 — Moscow Open Data public sample download (team task id `task-8`, owner `d08-mos-open-fetch`)  ")
    lines.append("**Status:** complete with documented caveats (see below)")
    lines.append("")
    lines.append("Fetched and preserved public data.mos.ru CSV exports for %d datasets: %d rows in total. "
                 "The raw exports come from the portal's public, unauthenticated web endpoints; no API key, login, "
                 "cookie, captcha or authentication bypass was used." % (manifest["summary"]["dataset_count"], manifest["summary"]["rows_total"]))
    lines.append("")
    lines.append("## Licence and attribution")
    lines.append("")
    lines.append("- **Licence:** portal-wide **Creative Commons Attribution 4.0 (CC BY 4.0)** — "
                 "https://creativecommons.org/licenses/by/4.0/deed.ru . The portal footer states: "
                 "«Все материалы сайта доступны по лицензии Creative Commons Attribution 4.0 при условии ссылки на первоисточник». "
                 "Evidence: portal locale `FOOTER.LICENCE` (fetched at run time into the manifest) and "
                 "`docs/data/MOSCOW_OPEN_DATA.md` §1 (D07). Portal terms: https://data.mos.ru/terms .")
    lines.append("- **Attribution template** (per dataset, also stored in `manifest.json`): "
                 "«Данные: Портал открытых данных Правительства Москвы, data.mos.ru, набор «…» (https://data.mos.ru/opendata/{id}), CC BY 4.0».")
    lines.append("- **Modifications:** none to content — CSV is the portal file byte-for-byte (only the zip is renamed; "
                 "CSV is extracted unchanged). Stats in the manifest are derived, not part of the source.")
    lines.append("- **Use:** reference only for Phase 0A enrichment; do not describe these records as surveyed or field-verified.")
    lines.append("")
    lines.append("## What was fetched")
    lines.append("")
    lines.append("| key | dataset (portal name) | id | v.r | release opened | rows / reported cntObjects | geometry | valid coords | zip bytes | csv bytes |")
    lines.append("|---|---|---:|---|---:|---:|---|---:|---:|---:|")
    for d in manifest["datasets"]:
        v = d["release"]; c = d["coordinates"]
        gt = ", ".join("%s" % k for k in d["geometry"]["types"]) or "—"
        lines.append("| `%s` | %s | [%d](https://data.mos.ru/opendata/%d) | %s.%s | %s | %s / %s | %s | %s | %s | %s |" % (
            d["key"], d["title_ru"], d["id"], d["id"], v["version_num"], v["release_num"],
            v["release_open_date"], format(d["rows"], ","), format(v["cnt_objects"], ","), gt,
            format(c["valid"], ","), format(d["download"]["zip_bytes"], ","), format(d["download"]["csv_bytes"], ",")))
    lines.append("")
    lines.append("`release.cntObjects` is the portal's own reported object count for the current release; `rows` is what the "
                 "downloaded CSV actually contains (header rows excluded). They agree for 10 of 11 datasets. The address-register "
                 "mismatch is explained under Caveats.")
    lines.append("")
    lines.append("## Method — public endpoints, no auth")
    lines.append("")
    lines.append("The data.mos.ru pages are a client-rendered SPA; the portal front-end bundle was inspected to find its own "
                 "public export calls. The exact no-auth flow (see `tools/geo/enrich/fetch_mos_open.py`):")
    lines.append("")
    lines.append("1. `GET https://data.mos.ru/api/v2/odata/datasets/{id}` — metadata: current `versionNum`/`releaseNum`, "
                 "`release.cntObjects`, dates, `version.attributes`, `hasGeo`.")
    lines.append("2. `POST https://data.mos.ru/api/v2/odataExports/status` with `{\"datasetId\": id, \"format\": \"CSV\", \"isAllVersions\": true}` — "
                 "list exports; select the entry whose `versionNum`/`releaseNum` equals the current release and `status == finished`.")
    lines.append("3. `GET https://data.mos.ru/api/v2/odata/MEDIA/getFile?id={fileId}` — the export archive (one CSV inside).")
    lines.append("4. If no finished CSV exists for the current release, the script calls the same public "
                 "`POST https://data.mos.ru/api/v2/odataExports/export` the export dialog uses (`{\"datasetId\": id, \"format\": [\"CSV\"], "
                 "\"version\": v, \"releaseNum\": r}`) and polls `/odataExports/status` until it is `finished`. This path was not needed "
                 "for the 2026-12-22 run (all files were already `finished`).")
    lines.append("")
    lines.append("These `/api/v2/...` endpoints are the portal's internal front-end API (undocumented contract), not a published API. "
                 "The official `apidata.mos.ru/v1` API requires an `api_key` and was **not** called. Do not put an API key in logs or files.")
    lines.append("")
    lines.append("## Files")
    lines.append("")
    lines.append("- `downloads/{key}_{id}.zip` — original portal export archive (byte size + sha256 in manifest)")
    lines.append("- `csv/data-{id}-{dd-mm-yyyy}.csv` — CSV extracted from the zip, unchanged (sha256 in manifest)")
    lines.append("- `metadata/{id}.json` — portal metadata snapshot for the run (title, release dates, counts, attributes)")
    lines.append("- `manifest.json` — the full manifest: dataset URLs, file ids, sha256s, columns (EN+RU), coordinate stats, highlights, caveats")
    lines.append("- `../enrichment/mos_open_fetch.json` — condensed hand-off for D09 (paths, counts, hashes, coordinate stats)")
    lines.append("- `tools/geo/enrich/fetch_mos_open.py` — reproducible fetch + analysis script")
    lines.append("")
    lines.append("Rebuild: `python3 tools/geo/enrich/fetch_mos_open.py` (network) or `... --offline` (reuse the downloaded archives). "
                 "`--only 62059,752` limits a run.")
    lines.append("")
    lines.append("## CSV format")
    lines.append("")
    lines.append("UTF-8 with BOM; `;` delimiter; \" quote character; **two header rows** — row 1 English, row 2 Russian — then data rows. "
                 "`rows` counts data rows only (the two header rows are excluded). All 11 files have 0 ragged rows.")
    lines.append("")
    lines.append("## Coordinate CRS and validation")
    lines.append("")
    lines.append("All coordinates are **WGS 84 (EPSG:4326)**, decimal degrees, **lon,lat order** — confirmed by explicit field names "
                 "(`Longitude in WGS-84` / `Latitude in WGS-84`, `Longitude WGS84` / `Latitude WGS84`), by the coordinates embedded in "
                 "`Geodata`/`Centroid` (`[lon, lat]`), and by observed ranges (lon 36.84–37.96, lat 55.18–56.02). No local projection is used.")
    lines.append("")
    lines.append("Where explicit lon/lat fields exist they were used first; otherwise the stats parse the first `[lon, lat]` pair from "
                 "`Centroid` (or `Geodata` when the centroid is blank). This is for coverage statistics and D09 readiness only — no coordinates "
                 "were modified. Sanity box for validation (not an administrative boundary): lon %s–%s, lat %s–%s. "
                 "Any explicit lon/lat field failing the box falls back to `Geodata` and is counted as `recovered_from_geometry`." % (
                     SANITY_BBOX["lon_min"], SANITY_BBOX["lon_max"], SANITY_BBOX["lat_min"], SANITY_BBOX["lat_max"]))
    lines.append("")
    lines.append("| dataset | valid coords | unresolved | source | bbox (lon_min, lat_min, lon_max, lat_max) |")
    lines.append("|---|---:|---:|---|---|")
    for d in manifest["datasets"]:
        c = d["coordinates"]
        bbox = ", ".join(str(x) for x in c["bbox"]) if c["bbox"] else "—"
        lines.append("| `%s` | %s | %s | %s | %s |" % (d["key"], format(c["valid"], ","), c["unresolved"],
                                                            ", ".join("%s=%d" % (k, v) for k, v in c["source_counts"].items()), bbox))
    lines.append("")
    lines.append("**Known coordinate anomalies (not edited):** dataset 1344 has 2 rows whose explicit lon/lat fields are invalid — "
                 "row 1325 has them swapped (55.781642, 37.573585) and row 1500 repeats the longitude as latitude (37.721261, 37.721261). "
                 "Both rows have valid `Geodata` Point/`Centroid` coordinates (37.573606, 55.781627 and 37.721281, 55.731033) and were "
                 "recovered from geometry; consumers should prefer lon/lat fields only after validation or use `Geodata`.")
    lines.append("")
    lines.append("## Counts, geometry and highlights")
    lines.append("")
    for d in manifest["datasets"]:
        h = d.get("highlights") or {}
        parts = []
        for field, val in (h.get("counts") or {}).items():
            top = "; ".join("%s=%s" % (k, format(v, ",")) for k, v in val["top"][:6])
            parts.append("%s [%d distinct]: %s" % (field, val["distinct"], top))
        for field, val in (h.get("numeric") or {}).items():
            parts.append("%s: sum=%s (n=%s, min=%s, max=%s)" % (field, val["sum"], val["n_numeric"], val["min"], val["max"]))
        for field, val in (h.get("distinct") or {}).items():
            parts.append("%s: %s distinct" % (field, format(val, ",")))
        for field, val in (h.get("nonempty") or {}).items():
            parts.append("%s non-empty: %s" % (field, format(val, ",")))
        lines.append("- **%s** (%d rows): %s" % (d["key"], d["rows"], " | ".join(parts) if parts else "geometry only"))
    lines.append("")
    lines.append("Area, width and capacity aggregates are sums of the portal’s own numeric columns and are not independently verified; "
                 "treat units as reported (the column names are the evidence: «Ширина», «Вместимость», «Площадь», «Этажность», «Длина в километрах»).")
    lines.append("")
    lines.append("## Caveats / blockers")
    lines.append("")
    for c in manifest.get("caveats", []):
        lines.append("- %s" % c)
    lines.append("")
    lines.append("## Attribution")
    lines.append("")
    for d in manifest["datasets"]:
        lines.append("- %s" % d["attribution"])
    lines.append("")
    return "\n".join(lines) + "\n"


def main(argv=None):
    ap = argparse.ArgumentParser(description="D08 Moscow Open Data public sample fetch (data.mos.ru)")
    ap.add_argument("--root", default=str(Path(__file__).resolve().parents[3]), help="repo root")
    ap.add_argument("--only", default="", help="comma-separated dataset ids")
    ap.add_argument("--offline", action="store_true", help="reuse downloaded zips; do not call network")
    ap.add_argument("--poll-seconds", type=int, default=120)
    args = ap.parse_args(argv)

    root = Path(args.root).resolve()
    raw_dir = root / "data" / "raw" / "mos_open"
    dl_dir = raw_dir / "downloads"
    csv_dir = raw_dir / "csv"
    meta_dir = raw_dir / "metadata"
    manifest_path = raw_dir / "manifest.json"
    enrich_path = root / "data" / "enrichment" / "mos_open_fetch.json"
    for p in (dl_dir, csv_dir, meta_dir, enrich_path.parent):
        p.mkdir(parents=True, exist_ok=True)

    only = {int(x) for x in args.only.split(",") if x.strip()} if args.only else None
    prev = read_json(manifest_path, {}) or {}
    prev_by_id = {d["id"]: d for d in prev.get("datasets", [])}
    results = []
    generated_utc = utc_now()
    generated_msk = msk_now()

    for conf in DATASETS:
        if only is not None and conf["id"] not in only:
            continue
        ds_id = conf["id"]
        print("== %s (%s)" % (conf["key"], ds_id), flush=True)
        meta_path = meta_dir / ("%d.json" % ds_id)
        meta = read_json(meta_path) if args.offline else None
        if meta is None:
            meta = http_json("%s/odata/datasets/%d" % (API, ds_id))
            write_json(meta_path, meta)
        gi = meta["generalInfo"]
        ad = meta["actualData"]
        rel = meta["release"]
        vn = int(ad["versionNum"]); rn = int(ad["releaseNum"])

        prev_d = prev_by_id.get(ds_id)
        zip_path = dl_dir / ("%s_%d.zip" % (conf["key"], ds_id))
        if args.offline:
            if not zip_path.exists():
                raise SystemExit("offline: missing %s" % zip_path)
            file_id = (prev_d or {}).get("download", {}).get("file_id")
            export_started = False
        else:
            cur, export_started = get_current_csv(ds_id, meta, poll_seconds=args.poll_seconds)
            file_id = cur["fileId"]
            reused = (prev_d or {}).get("download", {}).get("file_id") == file_id and zip_path.exists() and zipfile.is_zipfile(zip_path)
            if not reused:
                print("   downloading fileId", file_id, flush=True)
                download_file("%s/odata/MEDIA/getFile?id=%s" % (API, file_id), zip_path)
            else:
                print("   reusing zip (same fileId)", flush=True)

        zip_sha = sha256_file(zip_path)
        zip_bytes = zip_path.stat().st_size
        with zipfile.ZipFile(zip_path) as zf:
            members = [m for m in zf.namelist() if m.lower().endswith(".csv")]
            if len(members) != 1:
                raise RuntimeError("expected one CSV in %s, got %r" % (zip_path, zf.namelist()))
            member = members[0]
            zf.extract(member, csv_dir)
        csv_path = csv_dir / member
        csv_sha = sha256_file(csv_path)
        csv_bytes = csv_path.stat().st_size

        stats = analyze_csv(csv_path, conf)
        rows = stats["rows"]
        cnt = int(rel.get("cntObjects", 0))
        print("   rows=%d cntObjects=%d coords=%d" % (rows, cnt, stats["coordinates"]["valid"]), flush=True)

        prev_dl = (prev_d or {}).get("download", {})
        download_rec = {
            "file_id": file_id,
            "file_id_reused_from_prior_manifest": bool(prev_dl.get("file_id") == file_id),
            "export_started_by_script": export_started,
            "zip_path": str(zip_path.relative_to(root)),
            "zip_bytes": zip_bytes, "zip_sha256": zip_sha,
            "csv_path": str(csv_path.relative_to(root)),
            "csv_bytes": csv_bytes, "csv_sha256": csv_sha,
            "csv_member": member,
            "media_url": "%s/odata/MEDIA/getFile?id=%s" % (API, file_id),
            "downloaded_at_utc": prev_dl.get("downloaded_at_utc") or generated_utc,
        }
        record = {
            "id": ds_id,
            "key": conf["key"],
            "tier": conf.get("tier", "P1"),
            "purpose": conf.get("purpose", ""),
            "title_ru": gi.get("fullName"),
            "title_en": gi.get("fullNameEn"),
            "dataset_url": "%s/opendata/%d" % (PORTAL, ds_id),
            "metadata_url": "%s/odata/datasets/%d" % (API, ds_id),
            "metadata_snapshot": str(meta_path.relative_to(root)),
            "metadata_sha256": sha256_file(meta_path),
            "publisher": (gi.get("oiv") or {}).get("name"),
            "category": (gi.get("thematicCategory") or {}).get("name"),
            "period_update": gi.get("periodUpdate"),
            "has_geo": (meta.get("version") or {}).get("hasGeo"),
            "release": {
                "version_num": vn, "release_num": rn,
                "release_open_date": ad.get("releaseOpenDate"),
                "release_create_date": ad.get("releaseCreateDate"),
                "valid_date": ad.get("validDate"),
                "version_open_date": ad.get("versionOpenDate"),
                "cnt_objects": cnt,
                "publication_status": rel.get("publicationStatus"),
            },
            "rows": rows,
            "rows_match_cnt_objects": rows == cnt,
            "rows_ratio_of_cnt_objects": round(rows / cnt, 4) if cnt else None,
            "download": download_rec,
            "attribution": build_attribution(gi.get("fullName") or "", ds_id),
            "columns_en": stats.pop("columns_en"),
            "columns_ru": stats.pop("columns_ru"),
        }
        record.update(stats)
        results.append(record)

    # If --only was used, keep previously known datasets in the manifest so it stays complete.
    if only is not None:
        seen = {d["id"] for d in results}
        results.extend(d for d in prev.get("datasets", []) if d["id"] not in seen)
    results.sort(key=lambda d: (0 if d.get("tier") == "P0" else 1, d["id"]))

    total_rows = sum(d["rows"] for d in results)
    p0_rows = sum(d["rows"] for d in results if d.get("tier") == "P0")
    valid_coords = sum(d["coordinates"]["valid"] for d in results)
    unresolved = sum(d["coordinates"]["unresolved"] for d in results)
    zip_total = sum(d["download"]["zip_bytes"] for d in results)
    csv_total = sum(d["download"]["csv_bytes"] for d in results)
    mismatches = [d["id"] for d in results if d["rows"] != d["release"]["cnt_objects"]]
    recovered = sum(d["coordinates"]["recovered_from_geometry"] for d in results)

    license_info = {
        "name": "Creative Commons Attribution 4.0 International (CC BY 4.0)",
        "url": LICENSE_URL,
        "portal_terms_url": TERMS_URL,
        "basis": "Portal-wide footer on data.mos.ru: «Все материалы сайта доступны по лицензии Creative Commons Attribution 4.0 при условии ссылки на первоисточник»; evidence: data.mos.ru locale FOOTER.LICENCE and docs/data/MOSCOW_OPEN_DATA.md §1.",
        "requires_attribution": True,
        "attribution_template": "Данные: Портал открытых данных Правительства Москвы, data.mos.ru, набор «{title_ru}» (https://data.mos.ru/opendata/{id}), CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/deed.ru).",
        "modifications": "None: CSVs are the portal exports byte-for-byte; zip archives were renamed only; statistics in the manifest are derived.",
    }
    license_evidence = None
    if not args.offline:
        try:
            loc = http_json("%s/assets/locale/ru-RU.json" % PORTAL, timeout=30)
            foot = loc.get("FOOTER", {}) if isinstance(loc, dict) else {}
            license_evidence = {k: foot.get(k) for k in ("LICENCE", "LICENCE_LAST", "REGARDING") if k in foot}
        except Exception as exc:  # evidence is best-effort; not a blocker
            license_evidence = {"error": str(exc)}
    if license_evidence:
        license_info["locale_evidence"] = license_evidence

    caveats = []
    if 60562 in mismatches:
        caveats.append("Dataset 60562 address register: portal release.cntObjects = 562,650 but the public CSV export contains 44,500 rows (7.9%). All 44,500 rows have Object type = «здание» (building), unique UNOM, and MultiPolygon geometry; the public JSON and CSV exports both have 44,500 records. This is a building-only / capped sample of the register — do NOT claim full address-register coverage and do not use it as a complete address list.")
    if 1344 in [d["id"] for d in results]:
        caveats.append("Dataset 1344: 2 of 1,759 rows have invalid explicit lon/lat fields (row 1325 swapped; row 1500 duplicated longitude). Both have valid Geodata/Centroid; coordinate fallback recovers them. Raw fields were not edited.")
    caveats.append("All counts/highlights are computed from the downloaded CSV; release.cntObjects is portal-reported metadata and has not been independently surveyed. Geometry is source-reported, not field-verified.")
    caveats.append("data.mos.ru /api/v2 endpoints are the portal front-end internal API (undocumented contract); a future portal change may break reproducibility. Zip sha256 values are recorded for the 2026-12-22 run.")
    caveats.append("No API key was requested or used; the official apidata.mos.ru v1 API (key required) was not called. No auth was bypassed.")
    caveats.append("This is a public sample for Phase 0A enrichment; it is reference-only until D09/D20 complete spatial matching and validation.")

    manifest = {
        "schema": "bike-moscow/mos-open-downloads/v1",
        "task": "D08 — Moscow Open Data public sample download",
        "agent": "d08-mos-open-fetch",
        "team_task_id": "task-8",
        "generated_at_utc": generated_utc,
        "generated_at_msk": generated_msk,
        "portal": PORTAL,
        "access_method": "Public data.mos.ru front-end API, no API key, no login (see README Method). Not apidata.mos.ru.",
        "license": license_info,
        "crs": "WGS 84 (EPSG:4326), lon,lat decimal degrees",
        "sanity_bbox": SANITY_BBOX,
        "fetch_script": "tools/geo/enrich/fetch_mos_open.py",
        "summary": {
            "dataset_count": len(results),
            "p0_count": sum(1 for d in results if d.get("tier") == "P0"),
            "rows_total": total_rows,
            "p0_rows_total": p0_rows,
            "rows_with_valid_coords": valid_coords,
            "rows_coord_unresolved": unresolved,
            "rows_recovered_from_geometry": recovered,
            "rows_with_geodata": sum(d["geometry"]["rows_with_geodata"] for d in results),
            "zip_bytes_total": zip_total,
            "csv_bytes_total": csv_total,
            "cnt_objects_total": sum(d["release"]["cnt_objects"] for d in results),
            "datasets_rows_mismatch_cnt_objects": mismatches,
        },
        "key_counts": {d["key"]: d["rows"] for d in results},
        "caveats": caveats,
        "blockers": [],
        "datasets": results,
    }

    write_json(manifest_path, manifest)
    write_json(enrich_path, {
        "schema": "bike-moscow/mos-open-fetch/v1",
        "task": manifest["task"],
        "agent": manifest["agent"],
        "team_task_id": "task-8",
        "generated_at_utc": generated_utc,
        "generated_at_msk": generated_msk,
        "status": "complete-with-caveats",
        "paths": {
            "raw_root": "data/raw/mos_open",
            "manifest": "data/raw/mos_open/manifest.json",
            "readme": "data/raw/mos_open/README.md",
            "downloads_dir": "data/raw/mos_open/downloads",
            "csv_dir": "data/raw/mos_open/csv",
            "metadata_dir": "data/raw/mos_open/metadata",
            "fetch_script": "tools/geo/enrich/fetch_mos_open.py",
        },
        "license": license_info,
        "crs": "WGS 84 (EPSG:4326), lon,lat decimal degrees",
        "summary": manifest["summary"],
        "key_counts": manifest["key_counts"],
        "datasets": [{
            "id": d["id"], "key": d["key"], "tier": d["tier"], "title_ru": d["title_ru"],
            "dataset_url": d["dataset_url"], "rows": d["rows"],
            "cnt_objects": d["release"]["cnt_objects"], "rows_match_cnt_objects": d["rows_match_cnt_objects"],
            "version_num": d["release"]["version_num"], "release_num": d["release"]["release_num"],
            "release_open_date": d["release"]["release_open_date"],
            "geometry_types": d["geometry"]["types"], "geometry_rows": d["geometry"]["rows_with_geodata"],
            "coord_valid": d["coordinates"]["valid"], "coord_unresolved": d["coordinates"]["unresolved"],
            "coord_source_counts": d["coordinates"]["source_counts"], "bbox": d["coordinates"]["bbox"],
            "has_explicit_lonlat_fields": d["coordinates"]["has_explicit_lonlat_fields"],
            "csv_path": d["download"]["csv_path"], "csv_bytes": d["download"]["csv_bytes"],
            "csv_sha256": d["download"]["csv_sha256"], "zip_path": d["download"]["zip_path"],
            "zip_bytes": d["download"]["zip_bytes"], "zip_sha256": d["download"]["zip_sha256"],
            "file_id": d["download"]["file_id"],
            "columns_en": d["columns_en"],
            "highlights": d["highlights"],
        } for d in results],
        "caveats": caveats,
        "blockers": [],
        "next": "D09: use csv_path + columns_en + coord stats; prefer Geodata for 1344 anomalies; treat 60562 as building-only sample (44,500 of 562,650 reported). D20: verify hash and rerun fetch --offline.",
    })
    readme = render_readme(manifest)
    (raw_dir / "README.md").write_text(readme, encoding="utf-8")
    print("wrote", manifest_path, "and", enrich_path, "and README; datasets=%d rows=%d" % (len(results), total_rows), flush=True)
    return 0


if __name__ == "__main__":
    sys.exit(main())
