#!/usr/bin/env python3
"""Derive aged-plaster and window-glass PBR textures for the landmark material set.

Reads the CC0 Poly Haven base textures in public/textures/red-square/ (see README.md)
and writes deterministic derived maps into the same directory:

  stucco_aged_diff.jpg / stucco_aged_nor.jpg / stucco_aged_arm.jpg  (from white_stucco)
  glass_diff.jpg / glass_rough.jpg                                   (procedural)
  glass_warm_diff.jpg / glass_warm_rough.jpg                         (procedural)

Run: .venv/bin/python tools/textures/gen_landmark_textures.py
"""
from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
TEX = ROOT / "public" / "textures" / "red-square"


def periodic_noise(h: int, w: int, sy: float, sx: float, seed: int) -> np.ndarray:
    """Seamlessly-tileable filtered Gaussian noise normalised to 0..1."""
    rng = np.random.default_rng(seed)
    white = rng.standard_normal((h, w))
    fy = np.fft.fftfreq(h)[:, None]
    fx = np.fft.fftfreq(w)[None, :]
    filt = np.exp(-2.0 * (np.pi ** 2) * ((fy * sy) ** 2 + (fx * sx) ** 2))
    out = np.real(np.fft.ifft2(np.fft.fft2(white) * filt))
    out -= out.min()
    out /= max(out.max(), 1e-9)
    return out


def save_rgb(name: str, arr: np.ndarray, quality: int = 88) -> None:
    a = (np.clip(arr, 0.0, 1.0) * 255.0 + 0.5).astype(np.uint8)
    Image.fromarray(a, "RGB").save(TEX / name, quality=quality)


def build_stucco() -> None:
    diff = np.asarray(Image.open(TEX / "stucco_diff.jpg").convert("RGB"), dtype=np.float32) / 255.0
    nor = np.asarray(Image.open(TEX / "stucco_nor.jpg").convert("RGB"), dtype=np.float32) / 255.0
    arm = np.asarray(Image.open(TEX / "stucco_arm.jpg").convert("RGB"), dtype=np.float32) / 255.0
    h, w = diff.shape[:2]

    blotch = periodic_noise(h, w, 110, 110, 11)
    mid = periodic_noise(h, w, 18, 18, 12)
    fine = periodic_noise(h, w, 2.2, 2.2, 13)
    streak = periodic_noise(h, w, 160, 3.5, 14)  # stretched vertically
    tint = periodic_noise(h, w, 70, 70, 15)

    # Weathering field: large patches + vertical run-off streaks + fine grain.
    weather = 0.86 + 0.20 * blotch + 0.13 * (mid - 0.5) + 0.07 * (fine - 0.5)
    weather -= 0.16 * np.clip(streak - 0.56, 0.0, 1.0) / 0.44
    weather -= 0.05 * np.clip(1.0 - fine * 4.0, 0.0, 1.0)
    out = diff * weather[..., None]
    # Subtle warm/cool patch variation (old limewash vs. grime).
    out[..., 0] *= 0.99 + 0.05 * (tint - 0.5)
    out[..., 1] *= 0.98 + 0.04 * (tint - 0.5)
    out[..., 2] *= 0.94 + 0.02 * (blotch - 0.5)
    save_rgb("stucco_aged_diff.jpg", out)

    # Stronger relief than the very soft original plaster normal map.
    n = (nor - 0.5) * 1.45 + 0.5
    save_rgb("stucco_aged_nor.jpg", n, quality=92)

    # Patchy roughness: clean plaster ~0.72, grimy patches up to ~0.92, AO kept near 1.
    aged = arm.copy()
    aged[..., 0] = np.clip(1.0 - 0.10 * np.clip(streak - 0.55, 0, 1) / 0.45, 0.82, 1.0)
    aged[..., 1] = np.clip(0.70 + 0.20 * mid + 0.12 * blotch, 0.55, 0.97)
    aged[..., 2] = 0.0
    save_rgb("stucco_aged_arm.jpg", aged)


def build_glass(name: str, seed: int, warm: bool) -> None:
    h = w = 512
    yy = np.linspace(0.0, 1.0, h, dtype=np.float32)[:, None]
    xx = np.linspace(0.0, 1.0, w, dtype=np.float32)[None, :]

    soft = periodic_noise(h, w, 70, 70, seed)
    mid = periodic_noise(h, w, 22, 22, seed + 1)
    fine = periodic_noise(h, w, 2.0, 2.0, seed + 2)
    band = periodic_noise(h, w, 30, 120, seed + 3)
    streak = periodic_noise(h, w, 150, 4.0, seed + 4)

    # Sky/building reflection gradient (top brighter) with soft distorted bands.
    if warm:
        top = np.array([0.34, 0.26, 0.17], dtype=np.float32)
        bottom = np.array([0.10, 0.08, 0.06], dtype=np.float32)
        glow_col = np.array([0.90, 0.72, 0.42], dtype=np.float32)
    else:
        top = np.array([0.36, 0.48, 0.58], dtype=np.float32)
        bottom = np.array([0.08, 0.11, 0.14], dtype=np.float32)
        glow_col = np.array([0.88, 0.72, 0.44], dtype=np.float32)

    grad = top[None, None, :] * (1.0 - yy[..., None]) + bottom[None, None, :] * yy[..., None]
    # Reflection bands: sky patches, darker building silhouettes, faint diagonals.
    refl = 0.72 + 0.42 * band + 0.18 * (mid - 0.5)
    img = grad * refl[..., None]
    img *= (0.94 + 0.12 * soft)[..., None]
    # Subtle dirt run-off streaks near edges.
    img -= 0.06 * np.clip(streak - 0.6, 0, 1)[..., None] / 0.4

    # Interior lights / shop-display glow behind the glass (soft blobs, periodic).
    blobs = np.zeros((h, w), dtype=np.float32)
    rng = np.random.default_rng(seed + 9)
    n_blobs = 5 if not warm else 7
    for _ in range(n_blobs):
        cx = rng.uniform(0.1, 0.9)
        cy = rng.uniform(warm and 0.25 or 0.45, 0.86)
        rx = rng.uniform(0.05, 0.16)
        ry = rng.uniform(0.06, 0.17)
        # wrap distances for seamlessness
        dx = np.abs(xx - cx)
        dx = np.minimum(dx, 1.0 - dx)
        dy = np.abs(yy - cy)
        dy = np.minimum(dy, 1.0 - dy)
        g = np.exp(-0.5 * ((dx / rx) ** 2 + (dy / ry) ** 2))
        blobs = np.maximum(blobs, g * rng.uniform(0.45, 1.0))
    strength = 0.62 if warm else 0.30
    img = img * (1.0 - strength * blobs[..., None] * 0.35) + glow_col[None, None, :] * (strength * blobs[..., None])
    # Fine glint noise.
    img += (0.02 * (fine - 0.5))[..., None]

    # Thin glazing-bar grid (pane mullions) at quarter positions. Kept subtle so
    # it reads as window structure regardless of how the box UVs fall on a wall.
    bar = np.zeros((h, w), dtype=np.float32)
    # vertical bars
    for pos in (0.25, 0.5, 0.75):
        xc = int(round(pos * w))
        bar[:, max(0, xc - 2):xc + 3] = 1.0
    # horizontal bars
    for pos in (0.25, 0.5, 0.75):
        yc = int(round(pos * h))
        bar[max(0, yc - 2):yc + 3, :] = 1.0
    bar_col = np.array([0.58, 0.55, 0.50], dtype=np.float32) if not warm else np.array([0.30, 0.24, 0.16], dtype=np.float32)
    bar_jitter = 0.85 + 0.3 * fine
    alpha = (bar * bar_jitter)[..., None] * 0.75
    img = img * (1.0 - alpha) + bar_col[None, None, :] * alpha
    save_rgb(name + "_diff.jpg", img, quality=90)

    rough = 0.06 + 0.10 * mid + 0.16 * blobs + 0.02 * fine
    rough = rough * (1.0 - bar) + 0.48 * bar
    rough = np.clip(rough, 0.03, 0.6)
    rgb = np.repeat(rough[..., None], 3, axis=2)
    save_rgb(name + "_rough.jpg", rgb, quality=90)


def build_gold() -> None:
    """Hammered pale-gold maps; the landmark tint supplies the final gold hue."""
    h = w = 512
    dent = periodic_noise(h, w, 34, 34, 71)
    dents = periodic_noise(h, w, 16, 16, 72)
    micro = periodic_noise(h, w, 2.4, 2.4, 73)
    fine = periodic_noise(h, w, 1.0, 1.0, 74)
    height = 0.55 * dent + 0.35 * dents + 0.10 * micro
    base = np.array([0.93, 0.86, 0.68], dtype=np.float32)
    shade = 0.86 + 0.22 * height + 0.05 * (fine - 0.5)
    img = base[None, None, :] * shade[..., None]
    save_rgb("gold_diff.jpg", img, quality=90)

    # normal map from the height field (periodic central differences)
    gy = np.roll(height, -1, axis=0) - np.roll(height, 1, axis=0)
    gx = np.roll(height, -1, axis=1) - np.roll(height, 1, axis=1)
    strength = 22.0
    nx, ny, nz = -gx * strength, -gy * strength, np.ones_like(gx)
    ln = np.sqrt(nx * nx + ny * ny + nz * nz)
    nor = np.stack([(nx / ln) * 0.5 + 0.5, (ny / ln) * 0.5 + 0.5, (nz / ln) * 0.5 + 0.5], axis=-1)
    save_rgb("gold_nor.jpg", nor, quality=92)

    rough = 0.15 + 0.16 * dent + 0.10 * (dents - 0.5) + 0.04 * (micro - 0.5)
    rough = np.clip(rough, 0.08, 0.46)
    save_rgb("gold_rough.jpg", np.repeat(rough[..., None], 3, axis=2), quality=90)


def build_metal() -> None:
    """Neutral brushed/aged metal maps (tinted to bronze, steel, iron or copper)."""
    h = w = 512
    streak = periodic_noise(h, w, 120, 3.0, 81)
    blotch = periodic_noise(h, w, 55, 55, 82)
    micro = periodic_noise(h, w, 3.0, 3.0, 83)
    height = 0.5 * streak + 0.35 * blotch + 0.15 * micro
    base = np.array([0.76, 0.76, 0.75], dtype=np.float32)
    shade = 0.78 + 0.30 * height + 0.10 * (micro - 0.5)
    img = base[None, None, :] * shade[..., None]
    # faint oxide patches
    oxide = np.clip(blotch - 0.58, 0, 1) * 2.2
    img = img * (1.0 - 0.22 * oxide[..., None]) + np.array([0.42, 0.36, 0.28])[None, None, :] * (0.22 * oxide[..., None])
    save_rgb("metal_diff.jpg", img, quality=90)

    gy = np.roll(height, -1, axis=0) - np.roll(height, 1, axis=0)
    gx = np.roll(height, -1, axis=1) - np.roll(height, 1, axis=1)
    strength = 14.0
    nx, ny, nz = -gx * strength, -gy * strength, np.ones_like(gx)
    ln = np.sqrt(nx * nx + ny * ny + nz * nz)
    nor = np.stack([(nx / ln) * 0.5 + 0.5, (ny / ln) * 0.5 + 0.5, (nz / ln) * 0.5 + 0.5], axis=-1)
    save_rgb("metal_nor.jpg", nor, quality=92)

    rough = 0.26 + 0.20 * blotch + 0.16 * streak + 0.12 * oxide
    rough = np.clip(rough, 0.12, 0.78)
    save_rgb("metal_rough.jpg", np.repeat(rough[..., None], 3, axis=2), quality=90)


def build_curtain() -> None:
    """Glazed curtain-wall / large window grid: cool sky reflection, panes and mullions."""
    h = w = 512
    soft = periodic_noise(h, w, 80, 80, 91)
    band = periodic_noise(h, w, 24, 140, 92)
    fine = periodic_noise(h, w, 2.0, 2.0, 93)
    yy = np.linspace(0.0, 1.0, h, dtype=np.float32)[:, None]
    top = np.array([0.46, 0.58, 0.68], dtype=np.float32)
    bottom = np.array([0.10, 0.15, 0.20], dtype=np.float32)
    grad = top[None, None, :] * (1.0 - yy[..., None]) + bottom[None, None, :] * yy[..., None]
    img = np.broadcast_to(grad, (h, w, 3)).astype(np.float32).copy()
    img *= (0.78 + 0.40 * band + 0.14 * (soft - 0.5))[..., None]
    img += (0.015 * (fine - 0.5))[..., None]

    # per-pane reflection variation (8 columns x 5 rows of glazing bays)
    cols, rows = 8, 5
    pw, ph = w / cols, h / rows
    rng = np.random.default_rng(94)
    pane_var = rng.uniform(0.82, 1.18, size=(rows, cols))
    for r in range(rows):
        for c in range(cols):
            y0, y1 = int(r * ph), int((r + 1) * ph)
            x0, x1 = int(c * pw), int((c + 1) * pw)
            img[y0:y1, x0:x1] *= pane_var[r, c]

    # mullions / spandrels
    bar = np.zeros((h, w), dtype=np.float32)
    for c in range(cols + 1):
        xc = int(round(c * pw)) % w
        xs = [(xc + d) % w for d in (-2, -1, 0, 1, 2)]
        bar[:, xs] = 1.0
    for r in range(rows + 1):
        yc = int(round(r * ph)) % h
        ys = [y % h for y in range(yc - 4, yc + 5)]
        bar[ys, :] = 1.0
    bar_col = np.array([0.12, 0.14, 0.16], dtype=np.float32)
    alpha = (bar * (0.9 + 0.1 * fine))[..., None]
    img = img * (1.0 - alpha) + bar_col[None, None, :] * alpha
    save_rgb("curtain_diff.jpg", img, quality=90)

    rough = 0.06 + 0.10 * soft + 0.04 * fine
    rough = rough * (1.0 - bar) + 0.55 * bar
    rough = np.clip(rough, 0.04, 0.62)
    save_rgb("curtain_rough.jpg", np.repeat(rough[..., None], 3, axis=2), quality=90)


def build_limestone() -> None:
    """Clean pale limestone / white-stone trim: subtle mottling, no heavy weathering.

    Derived from the CC0 white_stucco maps at much lower contrast than the aged
    plaster set, so large white walls (Christ the Saviour, white-stone dressings)
    read as pale stone/marble instead of mottled grey patches.
    """
    diff = np.asarray(Image.open(TEX / "stucco_diff.jpg").convert("RGB"), dtype=np.float32) / 255.0
    nor = np.asarray(Image.open(TEX / "stucco_nor.jpg").convert("RGB"), dtype=np.float32) / 255.0
    arm = np.asarray(Image.open(TEX / "stucco_arm.jpg").convert("RGB"), dtype=np.float32) / 255.0
    h, w = diff.shape[:2]

    blotch = periodic_noise(h, w, 130, 130, 31)
    mid = periodic_noise(h, w, 26, 26, 32)
    fine = periodic_noise(h, w, 3.0, 3.0, 33)
    streak = periodic_noise(h, w, 180, 4.5, 34)

    # very gentle limestone mottling: +/-4% large patches, faint streaks, fine grain
    shade = 0.97 + 0.055 * (blotch - 0.5) + 0.035 * (mid - 0.5) + 0.030 * (fine - 0.5)
    shade -= 0.030 * np.clip(streak - 0.60, 0.0, 1.0) / 0.40
    out = diff * shade[..., None]
    # nudge slightly warm/white (limewash)
    out[..., 0] *= 1.015
    out[..., 1] *= 1.010
    out[..., 2] *= 0.985
    save_rgb("limestone_diff.jpg", np.clip(out, 0.0, 1.0), quality=90)

    n = (nor - 0.5) * 1.10 + 0.5
    save_rgb("limestone_nor.jpg", n, quality=92)

    aged = arm.copy()
    aged[..., 0] = np.clip(0.97 + 0.02 * (blotch - 0.5), 0.9, 1.0)
    aged[..., 1] = np.clip(0.64 + 0.12 * mid + 0.08 * blotch, 0.5, 0.85)
    aged[..., 2] = 0.0
    save_rgb("limestone_arm.jpg", aged)


def main() -> None:
    build_stucco()
    build_limestone()
    build_glass("glass", 21, warm=False)
    build_glass("glass_warm", 41, warm=True)
    build_gold()
    build_metal()
    build_curtain()
    print("wrote derived landmark textures to", TEX)


if __name__ == "__main__":
    main()
