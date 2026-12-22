import { chromium } from 'playwright-core';
import fs from 'node:fs';

const OUT = 'docs/agent-reports/078-breakdown.json';
const MODES = [
  { name: 'low', url: 'http://127.0.0.1:4173/?quality=low', need: 9 },
  { name: 'default', url: 'http://127.0.0.1:4173/', need: 25 },
];
const ONLY = process.argv.slice(2);

function esc(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
function instrument(js) {
  const i = js.indexOf('window.__bikeMoscow={');
  if (i < 0) throw new Error('getStats anchor missing');
  const chunk = js.slice(i, i + 9000);
  const world = (chunk.match(/getStats:\(\)=>\(\{\.\.\.([\w$]+)\.getStats\(\)/) || [])[1];
  const renderer = (chunk.match(/rendererCalls:([\w$]+)\.info\.render\.calls/) || [])[1];
  const traffic = (chunk.match(/cars:([\w$]+)\?\.getStats\(\)\.cars/) || [])[1];
  const pedestrians = (chunk.match(/pedestrians:([\w$]+)\?\.getStats\(\)\.people/) || [])[1];
  const rm = new RegExp(esc(renderer) + '\\.render\\(([\\w$]+),([\\w$]+)\\)').exec(js);
  if (!world || !renderer || !rm) throw new Error('derive failed');
  const getters = 'Object.defineProperty(window,\'__instAudit\',{configurable:true,value:{'
    + 'get world(){return ' + world + '},get renderer(){return ' + renderer + '},get scene(){return ' + rm[1] + '},get camera(){return ' + rm[2] + '}'
    + (traffic ? ',get traffic(){return ' + traffic + '}' : '')
    + (pedestrians ? ',get pedestrians(){return ' + pedestrians + '}' : '')
    + '}});';
  return { code: js + '\n;' + getters + '\n', names: { world, renderer, scene: rm[1], camera: rm[2], traffic, pedestrians } };
}

function measurePage() {
  const A = window.__instAudit;
  const S = A.scene, R = A.renderer, C = A.camera;
  const info = R.info;
  const prevAuto = info.autoReset;
  info.autoReset = false;
  function renderOnce() { info.reset(); R.render(S, C); return { calls: info.render.calls, triangles: info.render.triangles }; }
  const base = renderOnce();
  function isLeaf(o) { return o.isMesh || o.isSprite || o.isPoints || o.isLine; }
  function hasAnc(o, pred) { let x = o; while (x) { if (pred(x)) return true; x = x.parent; } return false; }
  function tileOf(o) { let x = o; while (x) { if (x.userData && x.userData.tileStats) return x; x = x.parent; } return null; }
  function family(o) {
    if (o.isSprite) return 'labels';
    if (hasAnc(o, x => x.userData && x.userData.landmarkId)) return 'landmarks';
    if (hasAnc(o, x => x.userData && x.userData.streetFurniture)) return 'furniture:' + (o.name || '').replace('street_furniture_', '');
    if (tileOf(o)) {
      const n = o.name || '';
      if (n === 'ground' || n === 'green' || n === 'water' || n === 'roads' || n === 'markings' || n === 'roofs') return n;
      if (n.startsWith('walls_')) return 'walls_' + n.split('_')[1];
      if (n.startsWith('trees_')) return 'trees:' + n;
      return 'tile_other:' + n;
    }
    if (o.name === 'traffic_cars') return 'traffic_cars';
    if ((o.name || '').startsWith('pedestrians_')) return 'pedestrians';
    if (o.name === 'BikeMoscowSky') return 'sky';
    return 'other:' + (o.name || '(unnamed)') + ':' + (o.type || '');
  }
  const leaves = [];
  S.traverseVisible(o => { if (isLeaf(o)) leaves.push(o); });
  const byFam = new Map();
  for (const o of leaves) { const f = family(o); if (!byFam.has(f)) byFam.set(f, []); byFam.get(f).push(o); }
  const fam = {};
  for (const [f, objs] of byFam) {
    const prev = objs.map(o => o.visible);
    for (const o of objs) o.visible = false;
    const r = renderOnce();
    for (let i = 0; i < objs.length; i++) objs[i].visible = prev[i];
    let instances = 0, instMeshes = 0;
    for (const o of objs) if (o.isInstancedMesh) { instances += o.count; instMeshes++; }
    fam[f] = { objects: objs.length, instancedMeshes: instMeshes, instances, calls: base.calls - r.calls, triangles: base.triangles - r.triangles };
  }
  const tiles = [...A.world.tiles.values()];
  const tileInfo = [];
  for (const t of tiles) {
    const prev = t.group.visible; t.group.visible = false; const r = renderOnce(); t.group.visible = prev;
    const kids = t.group.children;
    const names = {};
    for (const c of kids) { let k = c.name || c.type; if (k.startsWith('walls_')) k = 'walls_' + k.split('_')[1]; if (k.startsWith('trees_')) k = 'trees'; if (k.startsWith('landmark_')) k = 'landmark'; names[k] = (names[k] || 0) + 1; }
    let leavesInTile = 0; const tileFams = {};
    t.group.traverseVisible(o => { if (isLeaf(o)) { leavesInTile++; const f = family(o); tileFams[f] = (tileFams[f] || 0) + 1; } });
    tileInfo.push({ key: t.key, tx: t.tx, tz: t.tz, children: kids.length, names, leavesInTile, calls: base.calls - r.calls, triangles: base.triangles - r.triangles, stats: t.stats, furnitureStats: t.furnitureStats || null, labelCount: t.labels ? (t.labels.userData.labelCount || 0) : 0, labelNames: t.labels ? (t.labels.userData.labelNames || []) : [], landmarkChildren: kids.filter(c => c.userData && c.userData.landmarkId).map(c => c.userData.landmarkId) });
  }
  const instanced = [];
  for (const o of leaves) if (o.isInstancedMesh) instanced.push({ name: o.name, count: o.count, family: family(o) });
  info.autoReset = prevAuto;
  return { base, leavesVisible: leaves.length, fam, tileInfo, instanced, tileCount: tiles.length };
}

let out = { when: new Date().toISOString(), results: {} };
try { out = { ...JSON.parse(fs.readFileSync(OUT, 'utf8')), when: new Date().toISOString() }; } catch {}

const browser = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true, args: ['--no-sandbox','--enable-webgl','--ignore-gpu-blocklist','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox'] });
for (const m of MODES.filter(x => ONLY.length === 0 || ONLY.includes(x.name))) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 720 } });
  let names = null;
  await context.route(/\/assets\/index-[^/]+\.js$/, async route => {
    const resp = await route.fetch(); const text = await resp.text();
    const inst = instrument(text); if (!names) { names = inst.names; console.log('names', JSON.stringify(names)); }
    const h = { ...resp.headers() }; delete h['content-encoding']; delete h['content-length'];
    await route.fulfill({ status: resp.status(), headers: h, body: inst.code });
  });
  const page = await context.newPage();
  const logs = []; page.on('pageerror', e => logs.push('PAGEERROR ' + e.message)); page.on('console', q => { if (q.type() === 'error') logs.push('CONSOLE ' + q.text()); });
  console.log('navigate', m.name);
  await page.goto(m.url, { waitUntil: 'domcontentloaded', timeout: 120000 });
  await page.waitForFunction(() => { try { return window.__bikeMoscow && window.__instAudit && window.__bikeMoscow.getState().phase === 'cover'; } catch { return false; } }, null, { timeout: 180000 });
  await page.evaluate(async () => { await window.__bikeMoscow.go('red-square'); });
  await page.waitForFunction(() => { try { return window.__bikeMoscow.getState().phase === 'ride'; } catch { return false; } }, null, { timeout: 240000 });
  await page.waitForFunction((need) => { try { const s = window.__bikeMoscow.getStats(); return s.loaded >= need && s.pending === 0 && s.queued === 0; } catch { return false; } }, m.need, { timeout: 480000 });
  await page.waitForTimeout(1200);
  const stats = await page.evaluate(() => window.__bikeMoscow.getStats());
  console.log(m.name, 'stats before breakdown', stats.rendererCalls, stats.rendererTriangles);
  const b = await page.evaluate(measurePage);
  b.statsBefore = stats; b.logs = logs.slice(0, 20);
  out.results[m.name] = b;
  fs.writeFileSync(OUT, JSON.stringify(out, null, 1));
  console.log(m.name, 'base', b.base, 'leaves', b.leavesVisible, 'tiles', b.tileCount, 'famCount', Object.keys(b.fam).length);
  await context.close();
}
await browser.close();
console.log('wrote', OUT);
