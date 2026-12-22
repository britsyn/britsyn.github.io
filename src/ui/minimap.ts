import type { RawPolygon, RawRoad, Vec2 } from '../types';
import type { WorldStream } from '../world/streaming';
import { LANDMARKS, START_PLACES } from '../data/landmarks';
import { latLonToWorld } from '../geo/coords';

function pathPoly(ctx: CanvasRenderingContext2D, poly: RawPolygon, ox: number, oz: number, toPx: (x: number, z: number) => [number, number]): void {
  ctx.beginPath();
  for (let i = 0; i < poly.o.length; i++) { const p = toPx(poly.o[i][0] + ox, poly.o[i][1] + oz); if (i === 0) ctx.moveTo(p[0], p[1]); else ctx.lineTo(p[0], p[1]); }
  ctx.closePath();
  for (const h of poly.h || []) { for (let i = 0; i < h.length; i++) { const p = toPx(h[i][0] + ox, h[i][1] + oz); if (i === 0) ctx.moveTo(p[0], p[1]); else ctx.lineTo(p[0], p[1]); } ctx.closePath(); }
}

export class MinimapRenderer {
  overview: HTMLImageElement | null = null;
  overviewReady = false;
  overviewExtent: { minX: number; minZ: number; maxX: number; maxZ: number } | null = null;
  private loading = false;
  private route: Vec2[] | null = null;
  constructor() { /* overview.png (~4.4 MB) loads lazily only when the city map is opened */ }
  setRoute(path: Vec2[] | null): void { this.route = path; }
  preloadOverview(): void { this.ensureOverview(); }
  private ensureOverview(): void {
    if (this.overview || this.loading) return; this.loading = true;
    const img = new Image(); img.decoding = 'async'; img.onload = () => { this.overviewReady = true; this.overview = img; }; img.onerror = () => { this.overviewReady = false; this.loading = false; this.overview = null; }; img.src = '/world/overview.png'; this.overview = img;
  }
  private overviewArrived(): boolean { return this.overviewReady && !!this.overview && this.overview.naturalWidth > 0; }
  private prepare(canvas: HTMLCanvasElement): { ctx: CanvasRenderingContext2D; w: number; h: number; dpr: number } {
    const dpr = Math.min(2, window.devicePixelRatio || 1); const w = canvas.clientWidth || 220, h = canvas.clientHeight || 220;
    const pw = Math.round(w * dpr), ph = Math.round(h * dpr);
    if (canvas.width !== pw || canvas.height !== ph) { canvas.width = pw; canvas.height = ph; }
    const ctx = canvas.getContext('2d')!; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h); return { ctx, w, h, dpr };
  }

  /** North-up local vector minimap around the rider; reads only already-hydrated tiles. */
  drawLocal(canvas: HTMLCanvasElement, world: WorldStream, x: number, z: number, yaw: number, viewRadius = 420): void {
    const { ctx, w, h } = this.prepare(canvas); ctx.save();
    ctx.fillStyle = '#10251e'; ctx.fillRect(0, 0, w, h);
    const scale = Math.min(w, h) / (2 * viewRadius), cx = w / 2, cy = h / 2;
    const toPx = (wx: number, wz: number): [number, number] => [cx + (wx - x) * scale, cy + (wz - z) * scale];
    // soft radial vignette mask
    const grd = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(w, h) * 0.7); grd.addColorStop(0, 'rgba(10,30,24,0)'); grd.addColorStop(1, 'rgba(4,17,13,.8)');
    for (const t of world.tiles.values()) {
      const ox = t.tx * 1024, oz = t.tz * 1024; if (ox > x + viewRadius + 1024 || ox + 1024 < x - viewRadius || oz > z + viewRadius + 1024 || oz + 1024 < z - viewRadius) continue;
      for (const g of t.data.green) { pathPoly(ctx, g, ox, oz, toPx); ctx.fillStyle = g.k === 1 ? '#253d2a' : '#355634'; ctx.fill('evenodd'); }
      for (const wtr of t.data.water) { pathPoly(ctx, wtr, ox, oz, toPx); ctx.fillStyle = '#407083'; ctx.fill('evenodd'); }
      // Faint footprints make blocks legible without visual noise.
      ctx.fillStyle = 'rgba(190,179,149,.25)';
      for (const b of t.data.buildings) { ctx.beginPath(); for (let i = 0; i < b.p.length; i++) { const p = toPx(b.p[i][0] + ox, b.p[i][1] + oz); if (i === 0) ctx.moveTo(p[0], p[1]); else ctx.lineTo(p[0], p[1]); } ctx.closePath(); ctx.fill(); }
    }
    // First draw minor paths, then major roads with bright strokes.
    const roadOrder = [...Array(13).keys()].sort((a, b) => b - a);
    for (const cls of roadOrder) {
      ctx.strokeStyle = cls <= 3 ? '#e6d397' : cls === 10 ? '#76a896' : cls >= 8 ? '#8b8874' : cls >= 6 ? '#857d69' : '#c0b58b';
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      for (const t of world.tiles.values()) {
        const ox = t.tx * 1024, oz = t.tz * 1024;
        for (const r of t.data.roads as RawRoad[]) {
          if (r.c !== cls) continue; ctx.beginPath();
          for (let i = 0; i < r.p.length; i++) { const p = toPx(r.p[i][0] + ox, r.p[i][1] + oz); if (i === 0) ctx.moveTo(p[0], p[1]); else ctx.lineTo(p[0], p[1]); }
          ctx.lineWidth = Math.max(0.7, Math.min(5.5, (r.w || 4) * scale * (cls <= 3 ? 1.05 : 0.85))); ctx.stroke();
        }
      }
    }
    // Active route: dark halo plus warm line, drawn before landmark diamonds and the rider arrow.
    if (this.route && this.route.length > 1) {
      ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.beginPath();
      for (let i = 0; i < this.route.length; i++) { const p = toPx(this.route[i][0], this.route[i][1]); if (i === 0) ctx.moveTo(p[0], p[1]); else ctx.lineTo(p[0], p[1]); }
      ctx.strokeStyle = 'rgba(7,20,15,.9)'; ctx.lineWidth = 5.4; ctx.stroke();
      ctx.strokeStyle = '#ffd86b'; ctx.lineWidth = 2.7; ctx.stroke(); ctx.restore();
    }
    // Landmark diamonds from real coordinates.
    for (const l of LANDMARKS) {
      const [lx, lz] = latLonToWorld(l.lat, l.lon); const px = cx + (lx - x) * scale, py = cy + (lz - z) * scale; if (px < -10 || py < -10 || px > w + 10 || py > h + 10) continue;
      ctx.save(); ctx.translate(px, py); ctx.rotate(Math.PI / 4); ctx.fillStyle = '#f3cf6b'; ctx.fillRect(-2.4, -2.4, 4.8, 4.8); ctx.restore();
    }
    // Rider arrow, north-up map: yaw is counter-clockwise from north.
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(-yaw);
    ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 6; ctx.fillStyle = '#f6efdc'; ctx.beginPath(); ctx.moveTo(0, -9); ctx.lineTo(6, 7); ctx.lineTo(0, 4); ctx.lineTo(-6, 7); ctx.closePath(); ctx.fill();
    ctx.shadowBlur = 0; ctx.fillStyle = '#10241d'; ctx.beginPath(); ctx.arc(0, 0, 2.1, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    ctx.fillStyle = 'rgba(246,239,220,.8)'; ctx.font = '600 10px ui-sans-serif, system-ui, sans-serif'; ctx.fillText('С', 8, 14);
    ctx.restore(); ctx.fillStyle = grd; ctx.fillRect(0, 0, w, h);
  }

  /** City-scale overview with labels, a current-location ring and a 'you are here' arrow. */
  drawBig(canvas: HTMLCanvasElement, world: WorldStream, x: number, z: number, yaw: number): void {
    this.ensureOverview();
    const { ctx, w, h } = this.prepare(canvas); ctx.save();
    ctx.fillStyle = '#10251e'; ctx.fillRect(0, 0, w, h);
    const fallback = { minX: -18500, minZ: -17000, maxX: 18500, maxZ: 17500 };
    const ext = world.manifest?.extent || fallback;
    const spanX = ext.maxX - ext.minX, spanZ = ext.maxZ - ext.minZ; const pad = 18;
    const scale = Math.min((w - pad * 2) / spanX, (h - pad * 2) / spanZ); const ox = (w - spanX * scale) / 2, oy = (h - spanZ * scale) / 2;
    const toPx = (wx: number, wz: number): [number, number] => [ox + (wx - ext.minX) * scale, oy + (wz - ext.minZ) * scale];
    if (this.overviewArrived() && this.overview) { ctx.globalAlpha = 0.97; ctx.drawImage(this.overview, ox, oy, spanX * scale, spanZ * scale); ctx.globalAlpha = 1; }
    else {
      // Fallback: coarse vector from loaded tiles, if the overview PNG is still loading.
      for (const t of world.tiles.values()) for (const wtr of t.data.water) { pathPoly(ctx, wtr, t.tx * 1024, t.tz * 1024, toPx); ctx.fillStyle = '#4b7889'; ctx.fill(); }
    }
    if (this.route && this.route.length > 1) {
      ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.beginPath();
      for (let i = 0; i < this.route.length; i++) { const p = toPx(this.route[i][0], this.route[i][1]); if (i === 0) ctx.moveTo(p[0], p[1]); else ctx.lineTo(p[0], p[1]); }
      ctx.strokeStyle = 'rgba(7,20,15,.9)'; ctx.lineWidth = 4.4; ctx.stroke(); ctx.strokeStyle = '#ffd86b'; ctx.lineWidth = 2.2; ctx.stroke(); ctx.restore();
    }
    // Landmark labels for the city-scale view; skip labels that would collide on small maps.
    ctx.font = '600 10px ui-sans-serif, system-ui, sans-serif'; ctx.textBaseline = 'middle';
    const placed: [number, number, number, number][] = [];
    // Priority order keeps the most important labels on small maps (later labels skip if they collide).
    const labelOrder = ['kremlin', 'moscowCity', 'msu', 'luzhniki', 'vdnkh', 'ostankino'];
    for (const kind of labelOrder) { const l = LANDMARKS.find(x => x.kind === kind); if (!l) continue;
      const [lx, lz] = latLonToWorld(l.lat, l.lon); const [px, py] = toPx(lx, lz); if (px < 0 || py < 0 || px > w || py > h) continue;
      ctx.fillStyle = '#f3cf6b'; ctx.beginPath(); ctx.arc(px, py, 3.1, 0, Math.PI * 2); ctx.fill();
      const label = l.ru.length > 28 ? l.ru.slice(0, 27) + '…' : l.ru; const tw = ctx.measureText(label).width; const tx = px + 7, ty = py - 7;
      const rect: [number, number, number, number] = [tx - 2, ty - 7, tx + tw + 2, ty + 7];
      if (placed.some(r => !(rect[2] < r[0] || rect[0] > r[2] || rect[3] < r[1] || rect[1] > r[3]))) continue;
      placed.push(rect); ctx.fillStyle = 'rgba(246,239,220,.92)'; ctx.fillText(label, tx, ty);
    }
    const [px, py] = toPx(x, z);
    ctx.strokeStyle = '#f6efdc'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(px, py, 11, 0, Math.PI * 2); ctx.stroke();
    ctx.save(); ctx.translate(px, py); ctx.rotate(-yaw); ctx.fillStyle = '#f6efdc'; ctx.beginPath(); ctx.moveTo(0, -8); ctx.lineTo(5.5, 6); ctx.lineTo(0, 3.5); ctx.lineTo(-5.5, 6); ctx.closePath(); ctx.fill(); ctx.restore();
    ctx.fillStyle = 'rgba(246,239,220,.6)'; ctx.font = '500 10px ui-sans-serif, system-ui, sans-serif'; ctx.textAlign = 'right'; ctx.fillText('Москва · схема города', w - 14, h - 12);
    ctx.restore();
  }
}