"""Offline overview map renderer (public/world/overview.png) for BIKE MOSCOW.

World -> pixel mapping (also recorded in manifest.overview):
    px = (x - minX) / (maxX - minX) * width
    py = (z - minZ) / (maxZ - minZ) * height
The north edge (minZ) is the top row. Drawn at 2x and downsampled for a
cheap anti-aliased map: green -> water -> buildings -> roads.
"""
from __future__ import annotations

import json
from pathlib import Path

from PIL import Image, ImageDraw

BG = (245, 240, 229)
GREEN = {0: (181, 210, 154), 1: (150, 190, 133), 2: (212, 230, 195),
         3: (193, 216, 165), 4: (198, 221, 176)}
WATER = (135, 190, 214)
BUILDING = (214, 202, 185)
ROAD = {
    0: (196, 105, 78), 1: (207, 124, 84), 2: (210, 148, 88),
    3: (191, 160, 98), 4: (166, 166, 108), 5: (139, 144, 128),
    6: (166, 167, 153), 7: (162, 158, 124), 8: (180, 157, 129),
    9: (157, 159, 137), 10: (115, 152, 120), 11: (150, 157, 129),
    12: (168, 168, 155),
}
ROAD_PX = {0: 3.2, 1: 2.9, 2: 2.6, 3: 2.2, 4: 1.9, 5: 1.4, 6: 0.8,
           7: 1.0, 8: 1.2, 9: 0.65, 10: 0.65, 11: 0.55, 12: 0.55}


def render_overview(tiles_dir, tile_entries, extent, out_png, width=1400,
                    supersample=2):
    """Render every manifest tile to an RGB overview PNG. Returns info dict."""
    minx, minz, maxx, maxz = extent
    W = int(width)
    H = int(round(W * (maxz - minz) / (maxx - minx)))
    ss = int(supersample)
    img = Image.new("RGB", (W * ss, H * ss), BG)
    draw = ImageDraw.Draw(img)
    sx = (W * ss) / (maxx - minx)
    sy = (H * ss) / (maxz - minz)

    def px(ring, ox, oz):
        return [((ox + p[0] - minx) * sx, (oz + p[1] - minz) * sy) for p in ring]

    tile_entries = sorted(tile_entries, key=lambda t: (t["tz"], t["tx"]))
    for ent in tile_entries:
        tx, tz = ent["tx"], ent["tz"]
        p = Path(tiles_dir) / f"{tx}_{tz}.json"
        if not p.exists():
            continue
        with p.open("r", encoding="utf-8") as f:
            tile = json.load(f)
        ox, oz = tx * 1024, tz * 1024

        for g in tile.get("green", []):
            pts = px(g["o"], ox, oz)
            if len(pts) >= 3:
                draw.polygon(pts, fill=GREEN.get(int(g.get("k", 2)), GREEN[2]))
                for h in g.get("h") or []:
                    hp = px(h, ox, oz)
                    if len(hp) >= 3:
                        draw.polygon(hp, fill=BG)

        for w in tile.get("water", []):
            pts = px(w["o"], ox, oz)
            if len(pts) >= 3:
                draw.polygon(pts, fill=WATER)
                for h in w.get("h") or []:
                    hp = px(h, ox, oz)
                    if len(hp) >= 3:
                        draw.polygon(hp, fill=BG)

        for b in tile.get("buildings", []):
            pts = px(b["p"], ox, oz)
            if len(pts) >= 3:
                draw.polygon(pts, fill=BUILDING)

        for r in sorted(tile.get("roads", []), key=lambda r: -int(r["c"])):
            pts = px(r["p"], ox, oz)
            if len(pts) < 2:
                continue
            c = int(r["c"])
            wpx = max(1, int(round(ROAD_PX.get(c, 0.6) * ss)))
            draw.line(pts, fill=ROAD.get(c, ROAD[12]), width=wpx, joint="curve")

    final = img.resize((W, H), Image.Resampling.LANCZOS)
    out_png = Path(out_png)
    final.save(out_png, format="PNG", optimize=True)
    return {
        "file": out_png.name,
        "width": W,
        "height": H,
        "minX": float(minx),
        "minZ": float(minz),
        "maxX": float(maxx),
        "maxZ": float(maxz),
        "projection": "px=(x-minX)/(maxX-minX)*width; py=(z-minZ)/(maxZ-minZ)*height",
        "bytes": out_png.stat().st_size,
        "supersample": ss,
    }
