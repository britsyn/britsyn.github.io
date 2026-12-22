import * as THREE from 'three';
import type { RawRoad, RawTile, Vec2 } from '../types';
import type { TerrainSampler } from './terrain';
import { TILE_SIZE } from '../config';

/**
 * Cyrillic street-name plates for one tile.
 *
 * The returned group uses the same tile-local coordinates as buildTileGroup
 * (x/z in [0, TILE_SIZE]), so add it to the tile group that buildTileGroup
 * returned (or offset a standalone group by tx * TILE_SIZE / tz * TILE_SIZE).
 * Call disposeStreetLabels(group) when the tile is unloaded: label materials
 * and their CanvasTextures are reference-counted by street name so adjacent
 * tiles share one material without leaking after disposal.
 */

const MAX_LABELS_PER_TILE = 8;
const MAX_ROADS_PER_NAME = 4;
const MIN_LENGTH_MAJOR = 18;
const MIN_LENGTH_MINOR = 40;
const LABEL_LIFT = 3;
const LABEL_SEPARATION = 110;
const EDGE_MARGIN = 10;
const SPRITE_WIDTH = 12;
const SPRITE_HEIGHT = 3;
const SPRITE_RENDER_ORDER = 30;
const CANVAS_WIDTH = 512;
const CANVAS_HEIGHT = 128;
const FONT_FAMILY = '"Arial", "Helvetica Neue", "Segoe UI", "Liberation Sans", sans-serif';
const FONT_WEIGHT = 700;
const FRACTIONS = [0.5, 0.36, 0.64, 0.25, 0.75, 0.15, 0.85] as const;

// 0 motorway .. 4 tertiary, 5 residential, 8 pedestrian, 9+ foot/cycle/path.
const CLASS_WEIGHT = [14, 13, 12, 10, 8, 5.5, 2, 2.5, 3.5, 0, 0, 0, 0];

// A light bonus keeps recognisable Moscow arteries in the shortlist when a
// tile is crowded with roads of a similar class.
const KNOWN_ROADS = [
  'тверская', 'арбат', 'ленинский проспект', 'кутузовский проспект', 'проспект мира',
  'садовая', 'садовое кольцо', 'третье транспортное', 'мкад', 'московская кольцевая',
  'никольская', 'мясницкая', 'сретенка', 'покровка', 'пречистенка', 'остоженка',
  'пятницкая', 'новый арбат', 'большая никитская', 'малая бронная',
  'цветной бульвар', 'чистопрудный бульвар', 'покровский бульвар', 'яузский бульвар',
  'комсомольский проспект', 'проспект вернадского', 'ленинградский проспект',
  'волоколамское шоссе', 'шоссе энтузиастов', 'рязанский проспект', 'мичуринский проспект',
  'профсоюзная', 'бауманская', 'таганская', 'земляной вал',
];

interface RoadPart { pts: Vec2[]; len: number; c: number; w: number; }
interface NameGroup {
  name: string; roads: RoadPart[]; totalLen: number; bestClass: number; maxWidth: number; score: number;
}
interface CachedLabel { material: THREE.SpriteMaterial; texture: THREE.CanvasTexture; refs: number; }

const labelCache = new Map<string, CachedLabel>();

function normalizeStreetName(raw: string | undefined): string {
  if (!raw) return '';
  const name = raw.replace(/\s+/g, ' ').trim();
  if (name.length < 3 || name.length > 80) return '';
  if (!/[А-Яа-яЁё]/.test(name)) return ''; // Cyrillic names only
  return name;
}

function polylineLength(pts: Vec2[]): number {
  let total = 0;
  for (let i = 1; i < pts.length; i++) total += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
  return total;
}

function pointAlong(pts: Vec2[], fraction: number): Vec2 | null {
  let total = 0;
  for (let i = 1; i < pts.length; i++) total += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
  if (total < 1e-3) return null;
  const target = total * fraction;
  let acc = 0;
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1], b = pts[i];
    const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (acc + d >= target) {
      const t = d > 1e-6 ? (target - acc) / d : 0;
      return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
    }
    acc += d;
  }
  const last = pts[pts.length - 1];
  return [last[0], last[1]];
}

function hashString(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}

function hashTile(tx: number, tz: number): number {
  let h = Math.imul(tx | 0, 374761393) ^ Math.imul(tz | 0, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return (h ^ (h >>> 16)) >>> 0;
}

function isKnownRoad(name: string): boolean {
  const n = name.toLowerCase();
  for (const known of KNOWN_ROADS) if (n.includes(known)) return true;
  return false;
}

function collectNameGroups(tile: RawTile): NameGroup[] {
  const map = new Map<string, NameGroup>();
  const roads: RawRoad[] = tile.roads || [];
  for (const road of roads) {
    const name = normalizeStreetName(road.n);
    if (!name) continue;
    const pts = road.p;
    if (!Array.isArray(pts) || pts.length < 2) continue;
    const len = polylineLength(pts);
    if (!(len > 2)) continue;
    const c = Math.max(0, Math.min(12, road.c | 0));
    const w = Number.isFinite(road.w) ? Math.max(0, road.w) : 0;

    let g = map.get(name);
    if (!g) { g = { name, roads: [], totalLen: 0, bestClass: c, maxWidth: w, score: 0 }; map.set(name, g); }
    g.roads.push({ pts, len, c, w });
    g.totalLen += len;
    if (c < g.bestClass) g.bestClass = c;
    if (w > g.maxWidth) g.maxWidth = w;
  }

  const groups: NameGroup[] = [];
  for (const g of map.values()) {
    if (g.bestClass >= 9) continue; // footways, cycleways and paths get no plate
    const minLength = g.bestClass <= 4 ? MIN_LENGTH_MAJOR : MIN_LENGTH_MINOR;
    if (g.totalLen < minLength) continue;
    const classScore = CLASS_WEIGHT[g.bestClass] ?? 0;
    if (classScore <= 0) continue;
    const lengthBonus = Math.min(5, g.totalLen / 120);
    const widthBonus = Math.min(1.5, g.maxWidth / 12);
    const knownBonus = isKnownRoad(g.name) ? 5 : 0;
    g.score = classScore + lengthBonus + widthBonus + knownBonus;
    groups.push(g);
  }
  groups.sort((a, b) => (b.score - a.score) || (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
  return groups;
}

function pickLabelPoint(g: NameGroup, tx: number, tz: number, placed: Vec2[]): Vec2 | null {
  const roads = [...g.roads].sort((a, b) => b.len - a.len || a.c - b.c).slice(0, MAX_ROADS_PER_NAME);
  const start = (hashString(g.name) ^ hashTile(tx, tz)) % FRACTIONS.length;
  for (const road of roads) {
    for (let k = 0; k < FRACTIONS.length; k++) {
      const f = FRACTIONS[(start + k) % FRACTIONS.length];
      const p = pointAlong(road.pts, f);
      if (!p) continue;
      if (p[0] < EDGE_MARGIN || p[0] > TILE_SIZE - EDGE_MARGIN) continue;
      if (p[1] < EDGE_MARGIN || p[1] > TILE_SIZE - EDGE_MARGIN) continue;
      let clear = true;
      for (const q of placed) {
        if (Math.hypot(q[0] - p[0], q[1] - p[1]) < LABEL_SEPARATION) { clear = false; break; }
      }
      if (clear) return p;
    }
  }
  return null;
}

function splitName(name: string): [string, string] | null {
  const words = name.split(' ');
  if (words.length < 2) return null;
  let best = 0, bestDiff = Infinity, prefixLen = 0;
  for (let i = 0; i < words.length - 1; i++) {
    prefixLen += words[i].length + 1;
    const diff = Math.abs(prefixLen - name.length / 2);
    if (diff < bestDiff) { bestDiff = diff; best = i; }
  }
  return [words.slice(0, best + 1).join(' '), words.slice(best + 1).join(' ')];
}

function fitLines(ctx: CanvasRenderingContext2D, name: string): { lines: string[]; size: number } {
  const maxW = CANVAS_WIDTH - 64;
  const setFont = (size: number) => { ctx.font = FONT_WEIGHT + ' ' + size + 'px ' + FONT_FAMILY; };
  const widthOf = (s: string) => ctx.measureText(s).width;

  setFont(56);
  if (widthOf(name) <= maxW) return { lines: [name], size: 56 };

  const parts = splitName(name);
  if (parts) {
    setFont(46);
    const widest = Math.max(widthOf(parts[0]), widthOf(parts[1]));
    const size = Math.max(28, Math.min(46, Math.floor(46 * maxW / Math.max(1, widest))));
    setFont(size);
    if (Math.max(widthOf(parts[0]), widthOf(parts[1])) <= maxW) return { lines: parts, size };
  }

  setFont(56);
  const w = widthOf(name);
  const size = Math.max(18, Math.min(56, Math.floor(56 * maxW / Math.max(1, w))));
  setFont(size);
  if (widthOf(name) <= maxW) return { lines: [name], size };

  let cut = name;
  while (cut.length > 1 && widthOf(cut + '…') > maxW) cut = cut.slice(0, -1);
  return { lines: [cut + '…'], size };
}

function roundedRectPath(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number): void {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.lineTo(x + w - rr, y);
  ctx.arcTo(x + w, y, x + w, y + rr, rr);
  ctx.lineTo(x + w, y + h - rr);
  ctx.arcTo(x + w, y + h, x + w - rr, y + h, rr);
  ctx.lineTo(x + rr, y + h);
  ctx.arcTo(x, y + h, x, y + h - rr, rr);
  ctx.lineTo(x, y + rr);
  ctx.arcTo(x, y, x + rr, y, rr);
  ctx.closePath();
}

function drawLabelCanvas(ctx: CanvasRenderingContext2D, name: string): void {
  ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

  // Subtle translucent dark-green pill with a restrained warm hairline.
  roundedRectPath(ctx, 8, 12, CANVAS_WIDTH - 16, CANVAS_HEIGHT - 24, 46);
  ctx.fillStyle = 'rgba(16, 43, 29, 0.80)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(243, 229, 183, 0.38)';
  ctx.lineWidth = 2;
  ctx.stroke();

  const { lines, size } = fitLines(ctx, name);
  ctx.font = FONT_WEIGHT + ' ' + size + 'px ' + FONT_FAMILY;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffffff';
  ctx.shadowColor = 'rgba(0, 0, 0, 0.5)';
  ctx.shadowBlur = 5;
  ctx.shadowOffsetY = 2;
  if (lines.length === 1) {
    ctx.fillText(lines[0], CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 2);
  } else {
    const lineH = Math.round(size * 1.04);
    ctx.fillText(lines[0], CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 - lineH / 2 + 1);
    ctx.fillText(lines[1], CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + lineH / 2 + 1);
  }
  ctx.shadowColor = 'transparent';
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
}

function createLabelTexture(name: string): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = CANVAS_WIDTH;
  canvas.height = CANVAS_HEIGHT;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  drawLabelCanvas(ctx, name);
  const texture = new THREE.CanvasTexture(canvas);
  texture.name = 'street_label_tex_' + name;
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.ClampToEdgeWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.generateMipmaps = true;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
}

function acquireLabelMaterial(name: string): CachedLabel | null {
  const existing = labelCache.get(name);
  if (existing) { existing.refs += 1; return existing; }
  const texture = createLabelTexture(name);
  if (!texture) return null;
  const material = new THREE.SpriteMaterial({
    map: texture,
    transparent: true,
    depthTest: false,
    depthWrite: false,
    sizeAttenuation: true,
    toneMapped: false,
    fog: false,
    opacity: 0.96,
  });
  material.name = 'street_label_' + name;
  material.userData.streetLabelName = name;
  const entry: CachedLabel = { material, texture, refs: 1 };
  labelCache.set(name, entry);
  return entry;
}

export function buildStreetLabels(tile: RawTile, terrain: TerrainSampler, tx: number, tz: number): THREE.Group {
  const group = new THREE.Group();
  group.name = 'street_labels_' + tx + '_' + tz;
  group.userData.streetLabels = true;
  group.userData.labelCount = 0;
  const labelNames: string[] = [];
  group.userData.labelNames = labelNames;

  const groups = collectNameGroups(tile);
  const placed: Vec2[] = [];
  const ox = tx * TILE_SIZE;
  const oz = tz * TILE_SIZE;

  for (let i = 0; i < groups.length && placed.length < MAX_LABELS_PER_TILE; i++) {
    const g = groups[i];
    const p = pickLabelPoint(g, tx, tz, placed);
    if (!p) continue;
    const entry = acquireLabelMaterial(g.name);
    if (!entry) continue;
    const y = terrain.heightAt(ox + p[0], oz + p[1]) + LABEL_LIFT;
    const sprite = new THREE.Sprite(entry.material);
    sprite.name = 'street_label_' + g.name;
    sprite.position.set(p[0], y, p[1]);
    sprite.scale.set(SPRITE_WIDTH, SPRITE_HEIGHT, 1);
    sprite.renderOrder = SPRITE_RENDER_ORDER;
    sprite.userData.streetLabelName = g.name;
    group.add(sprite);
    placed.push(p);
    labelNames.push(g.name);
  }
  group.userData.labelCount = placed.length;
  return group;
}

export function disposeStreetLabels(group: THREE.Group): void {
  if (!group) return;
  if (group.userData && group.userData.streetLabelsDisposed) return;
  group.userData.streetLabelsDisposed = true;
  group.traverse((obj) => {
    const sprite = obj as THREE.Sprite;
    if (sprite.isSprite !== true) return;
    const name = sprite.userData.streetLabelName as string | undefined;
    if (typeof name !== 'string') return;
    const entry = labelCache.get(name);
    if (!entry) return;
    entry.refs -= 1;
    if (entry.refs <= 0) {
      labelCache.delete(name);
      entry.material.dispose();
      entry.texture.dispose();
    }
  });
  group.clear();
  group.removeFromParent();
}
