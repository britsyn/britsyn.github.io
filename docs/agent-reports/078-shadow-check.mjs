import { chromium } from 'playwright-core';

function instrument(js) {
  const i = js.indexOf('window.__bikeMoscow={'); const chunk = js.slice(i, i + 9000);
  const world = /getStats:\(\)=>\(\{\.\.\.([\w$]+)\.getStats\(\)/.exec(chunk)[1];
  const renderer = /rendererCalls:([\w$]+)\.info\.render\.calls/.exec(chunk)[1];
  const m = new RegExp(renderer.replace(/[$]/g, '\\$&') + '\\.render\\(([\\w$]+),([\\w$]+)\\)').exec(js);
  return js + '\n;Object.defineProperty(window,\'__instAudit\',{configurable:true,value:{get renderer(){return ' + renderer + '},get scene(){return ' + m[1] + '},get camera(){return ' + m[2] + '},get world(){return ' + world + '}}});\n';
}

const browser = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true, args: ['--no-sandbox','--enable-webgl','--ignore-gpu-blocklist','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox'] });
const context = await browser.newContext({ viewport: { width: 1280, height: 720 } });
await context.route(/\/assets\/index-[^/]+\.js$/, async route => { const r = await route.fetch(); const t = await r.text(); const h = { ...r.headers() }; delete h['content-encoding']; delete h['content-length']; await route.fulfill({ status: r.status(), headers: h, body: instrument(t) }); });
const page = await context.newPage();
await page.goto('http://127.0.0.1:4173/', { waitUntil: 'domcontentloaded', timeout: 120000 });
await page.waitForFunction(() => { try { return window.__instAudit && window.__bikeMoscow && window.__bikeMoscow.getState().phase === 'cover'; } catch { return false; } }, null, { timeout: 180000 });
await page.evaluate(async () => { await window.__bikeMoscow.go('red-square'); });
await page.waitForFunction(() => { try { return window.__bikeMoscow.getState().phase === 'ride'; } catch { return false; } }, null, { timeout: 240000 });
await page.waitForFunction(() => { try { const s = window.__bikeMoscow.getStats(); return s.loaded >= 25 && s.pending === 0 && s.queued === 0; } catch { return false; } }, null, { timeout: 480000 });
await page.waitForTimeout(1200);
const res = await page.evaluate(async () => {
  const R = window.__instAudit.renderer;
  const frame = () => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
  const before = window.__bikeMoscow.getStats();
  R.shadowMap.enabled = false;
  await frame(); await frame();
  const off = window.__bikeMoscow.getStats();
  R.shadowMap.enabled = true;
  await frame(); await frame();
  const on = window.__bikeMoscow.getStats();
  const shot = window.__bikeMoscow.getState();
  return { before, off, on, phase: shot.phase, view: shot.view, shadowAfter: R.shadowMap.enabled };
});
console.log(JSON.stringify(res, null, 1));
await browser.close();
