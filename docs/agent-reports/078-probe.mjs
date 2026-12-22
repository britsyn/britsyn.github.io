import { chromium } from 'playwright-core';
import fs from 'node:fs';

const PLACES = (process.argv[2] || 'red-square').split(',');
const OUT = process.argv[3] || 'docs/agent-reports/078-measurements.json';
const URL = 'http://127.0.0.1:4173/?quality=low';

function esc(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }

function instrument(js) {
  const i = js.indexOf('window.__bikeMoscow={');
  if (i < 0) throw new Error('debug API anchor missing from bundle');
  const chunk = js.slice(i, i + 9000);
  const world = (chunk.match(/getStats:\(\)=>\(\{\.\.\.([\w$]+)\.getStats\(\)/) || [])[1];
  const renderer = (chunk.match(/rendererCalls:([\w$]+)\.info\.render\.calls/) || [])[1];
  const traffic = (chunk.match(/cars:([\w$]+)\?\.getStats\(\)\.cars/) || [])[1];
  const pedestrians = (chunk.match(/pedestrians:([\w$]+)\?\.getStats\(\)\.people/) || [])[1];
  if (!world || !renderer) throw new Error('could not derive world/renderer names: ' + world + ' ' + renderer);
  const rm = new RegExp(esc(renderer) + '\\.render\\(([\\w$]+),([\\w$]+)\\)').exec(js);
  if (!rm) throw new Error('could not find renderer.render(scene,camera) call');
  const tail = '\n;window.__instancingAudit={world:' + world + ',renderer:' + renderer + ',scene:' + rm[1] + ',camera:' + rm[2] + ',traffic:' + (traffic || 'null') + ',pedestrians:' + (pedestrians || 'null') + '};\n';
  return { code: js + tail, names: { world, renderer, scene: rm[1], camera: rm[2], traffic, pedestrians } };
}

const browser = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true, args: ['--no-sandbox','--enable-webgl','--ignore-gpu-blocklist','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox'] });
const context = await browser.newContext({ viewport: { width: 1280, height: 720 } });
let names = null;
await context.route(/\/assets\/index-[^/]+\.js$/, async route => {
  const resp = await route.fetch();
  const text = await resp.text();
  const inst = instrument(text);
  if (!names) { names = inst.names; console.log('instrumented names', JSON.stringify(names)); }
  const h = { ...resp.headers() }; delete h['content-encoding']; delete h['content-length'];
  await route.fulfill({ status: resp.status(), headers: h, body: inst.code });
});
const page = await context.newPage();
const logs = [];
page.on('pageerror', e => logs.push('PAGEERROR ' + e.message));
page.on('console', m => { if (m.type() === 'error') logs.push('CONSOLE ' + m.text()); });

console.log('navigate');
await page.goto(URL, { waitUntil: 'domcontentloaded', timeout: 120000 });
await page.waitForFunction(() => window.__bikeMoscow && window.__instancingAudit, null, { timeout: 120000 });
await page.waitForTimeout(500);
console.log('booted, waiting for cover');
await page.waitForFunction(() => window.__bikeMoscow.getState().phase === 'cover', null, { timeout: 120000 }).catch(() => console.log('cover wait timeout'));

function measurePage() {
  const A = window.__instancingAudit;
  const S = A.scene, R = A.renderer, C = A.camera;
  const info = R.info;
  const prevAuto = info.autoReset;
  function renderOnce() { info.autoReset = false; info.reset(); R.render(S, C); return { calls: info.render.calls, triangles: info.render.triangles, lines: info.render.lines, points: info.render.points }; }
  info.autoReset = false;
  const base = renderOnce();
  const base2 = renderOnce();
  info.autoReset = prevAuto === true;
  function leaf(o) { return o.isMesh || o.isSprite || o.isPoints || o.isLine; }
  function hasAnc(o, p) { let x = o; while (x) { if (p(x)) return true; x = x.parent; } return false; }
  function tileOf(o) { let x = o; while (x) { if (x.userData && x.userData.tileStats) return x; x = x.parent; } return null; }
  function family(o) {
    if (o.isSprite) return 'labels';
    if (hasAnc(o, x => x.userData && x.userData.landmarkId)) return 'landmarks';
    if (hasAnc(o, x => x.userData && x.userData.streetFurniture)) {
      const n = o.name || '';
      const s = n.replace('street_furniture_', '');
      return 'furniture_' + (s === 'railings' ? 'railings' : s);
    }
    const t = tileOf(o);
    if (t) {
      const n = o.name || '';
      if (n === 'ground' || n === 'green' || n === 'water' || n === 'roads' || n === 'markings' || n === 'roofs') return n;
      if (n.startsWith('walls_')) return n;
      if (n.startsWith('trees_')) return 'trees';
      return 'tile_other:' + n;
    }
    if (o.name === 'traffic_cars') return 'traffic_cars';
    if ((o.name || '').startsWith('pedestrians_')) return 'pedestrians';
    if (o.name === 'BikeMoscowSky') return 'sky';
    if (hasAnc(o, x => x.name === 'BIKE_MOSCOW_PEDESTRIANS')) return 'pedestrians';
    return 'other:' + (o.name || '(unnamed)') + ':' + (o.type || '');
  }
  const leaves = [];
  S.traverseVisible(o => { if (leaf(o)) leaves.push(o); });
  const byFam = new Map();
  for (const o of leaves) { const f = family(o); if (!byFam.has(f)) byFam.set(f, []); byFam.get(f).push(o); }
  const famMeasure = {};
  for (const [f, objs] of byFam) {
    const prev = objs.map(o => o.visible);
    for (const o of objs) o.visible = false;
    const r = renderOnce();
    for (let i = 0; i < objs.length; i++) objs[i].visible = prev[i];
    let instances = 0; let instMeshes = 0;
    for (const o of objs) if (o.isInstancedMesh) { instances += o.count; instMeshes++; }
    famMeasure[f] = { objects: objs.length, instancedMeshes: instMeshes, instances, calls: base.calls - r.calls, triangles: base.triangles - r.triangles };
  }
  const tiles = [...A.world.tiles.values()];
  const tileMeasure = [];
  for (const t of tiles) {
    const prev = t.group.visible; t.group.visible = false; const r = renderOnce(); t.group.visible = prev;
    const childNames = t.group.children.map(c => c.name || ('(' + c.type + ')'));
    const namesCount = {};
    for (const n of childNames) { const k = n.startsWith('walls_') ? 'walls_' + n.split('_')[1] : n.startsWith('street_furniture_') ? 'street_furniture' : n.startsWith('street_labels_') ? 'street_labels' : n.startsWith('landmark_') ? 'landmark' : n; namesCount[k] = (namesCount[k] || 0) + 1; }
    tileMeasure.push({ key: t.key, tx: t.tx, tz: t.tz, children: t.group.children.length, childNames: namesCount, stats: t.stats, furnitureStats: t.furnitureStats, labelCount: t.labels ? (t.labels.userData.labelCount || 0) : 0, labelNames: t.labels ? (t.labels.userData.labelNames || []) : [], landmarkChildren: t.group.children.filter(c => c.userData && c.userData.landmarkId).map(c => c.userData.landmarkId), calls: base.calls - r.calls, triangles: base.triangles - r.triangles });
  }
  const instanced = [];
  for (const o of leaves) if (o.isInstancedMesh) instanced.push({ name: o.name, count: o.count, family: family(o) });
  const stats = window.__bikeMoscow.getStats();
  const st = window.__bikeMoscow.getState();
  info.autoReset = prevAuto;
  return {
    state: { phase: st.phase, view: st.view, place: st.place, x: st.x, z: st.z, loadedTiles: st.loadedTiles },
    getStats: stats,
    rendererBaseline: base, rendererBaseline2: base2,
    memory: JSON.parse(JSON.stringify(info.memory)),
    programs: info.programs ? info.programs.length : null,
    sceneTop: S.children.map(c => c.name || c.type),
    leavesVisible: leaves.length,
    famMeasure, tileMeasure, instanced,
    trafficStats: A.traffic && A.traffic.getStats ? A.traffic.getStats() : null,
    pedestrianStats: A.pedestrians && A.pedestrians.getStats ? A.pedestrians.getStats() : null,
    worldStats: A.world.getStats()
  };
}

const results = [];
for (const place of PLACES) {
  console.log('go', place);
  await page.evaluate(async (id) => { await window.__bikeMoscow.go(id); }, place);
  await page.waitForFunction(() => window.__bikeMoscow.getState().phase === 'ride', null, { timeout: 180000 });
  await page.waitForFunction(() => { const s = window.__bikeMoscow.getStats(); return s.loaded === 9 && s.pending === 0 && s.queued === 0; }, null, { timeout: 180000 });
  await page.waitForTimeout(1200);
  const res = await page.evaluate(measurePage);
  res.requestedPlace = place;
  results.push(res);
  console.log('measured', place, 'calls', res.getStats.rendererCalls, 'tri', res.getStats.rendererTriangles, 'loaded', res.getStats.loaded);
  await page.screenshot({ path: 'docs/agent-reports/078-' + place + '.png' });
}
fs.writeFileSync(OUT, JSON.stringify({ when: new Date().toISOString(), url: URL, names, results, logs: logs.slice(0, 50) }, null, 1));
console.log('wrote', OUT);
console.log('logs', logs.slice(0, 10).join('\n'));
await browser.close();
