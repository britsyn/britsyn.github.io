#!/usr/bin/env node
/**
 * 098 — Cross-browser and device smoke check for BIKE MOSCOW.
 *
 * Runs desktop Chromium at 1280x800 and a touch-enabled mobile Chromium at
 * 390x844 (isMobile, hasTouch, deviceScaleFactor 2), both against the existing
 * production preview with ?quality=low. It checks the cover, the start ->
 * landing -> HUD flow, overflow, F/M/Escape, map/menu open+close and (mobile)
 * touch controls plus touch pointer interactions.
 *
 * Usage:   node tools/qa/device-check.mjs
 * Env:     PREVIEW_URL (default http://127.0.0.1:4173), CHROME_PATH,
 *          DEVICE_CHECK_OUT (default data/qa/device.json)
 * Exit:    0 when every check passes, 1 when any check fails.
 * Output:  data/qa/device.json (structured checks + timings + details).
 */
import { chromium } from 'playwright-core';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const PREVIEW_URL = (process.env.PREVIEW_URL || 'http://127.0.0.1:4173').replace(/\/+$/, '');
const CHROME_PATH = process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const OUT_FILE = process.env.DEVICE_CHECK_OUT || path.join(ROOT, 'data', 'qa', 'device.json');
const TIMEOUT = 120000;
const LAUNCH_ARGS = [
  '--no-sandbox', '--enable-webgl', '--ignore-gpu-blocklist', '--use-angle=swiftshader',
  '--enable-unsafe-swiftshader', '--disable-gpu-sandbox',
];

const DEVICES = [
  {
    id: 'desktop-1280x800',
    label: 'Desktop Chromium 1280x800',
    viewport: { width: 1280, height: 800 },
    deviceScaleFactor: 1, hasTouch: false, isMobile: false, expectTouch: false,
  },
  {
    id: 'mobile-390x844',
    label: 'Mobile Chromium 390x844 (touch, DPR 2)',
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2, hasTouch: true, isMobile: true, expectTouch: true,
  },
];

const text = (v) => String(v ?? '').replace(/\s+/g, ' ').trim();
const short = (v, n = 500) => { const s = typeof v === 'string' ? v : JSON.stringify(v); return s && s.length > n ? s.slice(0, n) + '…' : s; };

async function waitFor(page, fn, arg = null, timeout = TIMEOUT, polling = 200) {
  try { await page.waitForFunction(fn, arg, { timeout, polling }); return true; } catch { return false; }
}

function makeChecks() {
  const checks = [];
  const add = (id, area, description, pass, detail, repro) => {
    const c = { id, area, description, pass: !!pass };
    if (detail !== undefined) c.detail = detail;
    if (!pass && repro) c.repro = repro;
    checks.push(c);
    console.log(`  ${pass ? 'PASS' : 'FAIL'} ${id}${pass ? '' : ' — ' + description}`);
    return !!pass;
  };
  return { checks, add };
}

const OVERFLOW_FN = () => {
  const vw = window.innerWidth; const de = document.documentElement; const b = document.body;
  const offenders = [];
  for (const el of document.querySelectorAll('body *')) {
    const cs = getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden' || cs.opacity === '0') continue;
    const r = el.getBoundingClientRect();
    if (r.width < 1 || r.height < 1) continue;
    if (r.right <= vw + 1 && r.left >= -1) continue;
    let p = el.parentElement; let clipped = false;
    while (p && p !== b) {
      const pcs = getComputedStyle(p);
      if (/(auto|scroll|hidden|clip)/.test(pcs.overflowX)) { clipped = true; break; }
      p = p.parentElement;
    }
    if (!clipped) offenders.push({ tag: el.tagName, cls: String(el.className || el.id || '').slice(0, 50), left: Math.round(r.left), right: Math.round(r.right) });
  }
  return {
    innerWidth: vw, clientWidth: de.clientWidth,
    docScrollWidth: de.scrollWidth, bodyScrollWidth: b.scrollWidth,
    overflowPx: Math.max(de.scrollWidth, b.scrollWidth) - vw,
    offenderCount: offenders.length, offenders: offenders.slice(0, 8),
  };
};

async function recordOverflow(page, add, label) {
  const o = await page.evaluate(OVERFLOW_FN);
  add('overflow-' + label, 'layout', `no horizontal overflow (${label})`, o.overflowPx <= 1, o,
    'Load ' + PREVIEW_URL + '/?quality=low, reach ' + label + ', then check documentElement.scrollWidth vs innerWidth.');
  return o;
}

function overlapArea(a, b) {
  if (!a || !b) return 0;
  const w = Math.min(a.right, b.right) - Math.max(a.x, b.x);
  const h = Math.min(a.bottom, b.bottom) - Math.max(a.y, b.y);
  return w > 0 && h > 0 ? Math.round(w * h) : 0;
}

async function touchStart(cdp, x, y, id = 1) {
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y, id, radiusX: 4, radiusY: 4, force: 1 }] });
}
async function touchMove(cdp, x, y, id = 1) {
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y, id, radiusX: 4, radiusY: 4, force: 1 }] });
}
async function touchEnd(cdp) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); }

async function runDevice(browser, def) {
  const { checks, add } = makeChecks();
  const start = Date.now();
  const timeline = {};
  const errors = { pageErrors: [], consoleErrors: [], requestFailures: [] };
  const result = {
    id: def.id, label: def.label, url: PREVIEW_URL + '/?quality=low',
    contextOptions: { viewport: def.viewport, deviceScaleFactor: def.deviceScaleFactor, hasTouch: def.hasTouch, isMobile: def.isMobile },
    environment: null, timeline, checks, measurements: {}, errors, status: 'fail',
  };
  let context = null;
  try {
    context = await browser.newContext({ viewport: def.viewport, deviceScaleFactor: def.deviceScaleFactor, hasTouch: def.hasTouch, isMobile: def.isMobile });
    const page = await context.newPage();
    page.setDefaultTimeout(TIMEOUT);
    page.setDefaultNavigationTimeout(TIMEOUT);
    page.on('pageerror', (e) => errors.pageErrors.push(short(e.message, 400)));
    page.on('console', (m) => { if (m.type() === 'error') errors.consoleErrors.push(short(m.text(), 400)); });
    page.on('requestfailed', (r) => { if (errors.requestFailures.length < 10) errors.requestFailures.push(short(r.method() + ' ' + r.url() + ' ' + (r.failure()?.errorText || ''), 400)); });
    let navCount = 0; page.on('framenavigated', (f) => { if (f === page.mainFrame()) navCount++; });

    console.log(`\n== ${def.label} ==`);
    const t0 = Date.now();
    await page.goto(result.url, { waitUntil: 'domcontentloaded', timeout: TIMEOUT });
    // getState() reads world.tiles, which is undefined between installDebugApi() and world creation.
    // Wrap the boot predicate so an early poll cannot throw (and abort the 120 s wait).
    let ready = await waitFor(page, () => { try { return window.__bikeMoscow?.getState?.().phase === 'cover' && !!document.querySelector('.cover'); } catch { return false; } }, null, TIMEOUT, 250);
    timeline.bootMs = Date.now() - t0;
    add('boot-to-cover', 'boot', 'preview boots to the cover within 120 s', ready, { ms: timeline.bootMs });
    if (!ready) throw new Error('cover did not appear within ' + TIMEOUT + ' ms');

    // --- environment actually applied by Chromium emulation ---
    const env = await page.evaluate(() => ({
      innerWidth: window.innerWidth, innerHeight: window.innerHeight, dpr: window.devicePixelRatio,
      maxTouchPoints: navigator.maxTouchPoints, coarse: matchMedia('(pointer: coarse)').matches,
      isTouchClass: document.documentElement.classList.contains('is-touch'),
      screenPointer: typeof matchMedia === 'function',
    }));
    result.environment = env;
    add('env-viewport', 'environment', 'CSS viewport equals the requested device viewport', env.innerWidth === def.viewport.width && env.innerHeight === def.viewport.height, env);
    add('env-dpr', 'environment', 'devicePixelRatio equals requested deviceScaleFactor', env.dpr === def.deviceScaleFactor, { dpr: env.dpr });
    add('env-coarse-pointer', 'environment', 'pointer:coarse matches touch expectation', env.coarse === def.expectTouch, { coarse: env.coarse, expected: def.expectTouch });
    add('env-touch-class', 'environment', '.is-touch class matches touch expectation', env.isTouchClass === def.expectTouch, { isTouchClass: env.isTouchClass, expected: def.expectTouch });
    add('env-max-touch-points', 'environment', 'maxTouchPoints is positive on the touch device (0 on desktop)', def.expectTouch ? env.maxTouchPoints > 0 : env.maxTouchPoints === 0, { maxTouchPoints: env.maxTouchPoints });

    // --- cover content ---
    const cover = await page.evaluate(() => {
      const q = (s) => document.querySelector(s);
      const nrm = (s) => (s || '').replace(/\s+/g, ' ').trim();
      const box = (el) => { if (!el) return null; const r = el.getBoundingClientRect(); return { x: +r.x.toFixed(1), y: +r.y.toFixed(1), w: +r.width.toFixed(1), h: +r.height.toFixed(1), right: +r.right.toFixed(1), bottom: +r.bottom.toFixed(1) }; };
      const vis = (el) => { if (!el) return false; const cs = getComputedStyle(el); const r = el.getBoundingClientRect(); return cs.display !== 'none' && cs.visibility !== 'hidden' && r.width > 0 && r.height > 0; };
      const c = q('.cover'); const h1 = q('.cover h1'); const cta = q('.cover [data-action="go-start"]'); const places = q('.cover [data-action="open-places"]');
      return {
        present: !!c, visible: vis(c), h1: nrm(h1 && h1.innerText), h1Visible: vis(h1), h1Box: box(h1),
        sub: nrm(q('.cover-sub') && q('.cover-sub').innerText), brand: nrm(q('.cover .brand') && q('.cover .brand').innerText),
        ctaText: nrm(cta && cta.innerText), ctaVisible: vis(cta), ctaDisabled: !!cta?.disabled, ctaBox: box(cta),
        placesText: nrm(places && places.innerText), placesVisible: vis(places),
        quickCount: document.querySelectorAll('.cover .quick-place').length,
        viewport: { w: innerWidth, h: innerHeight },
      };
    });
    add('cover-present', 'cover', 'cover is present and visible', cover.present && cover.visible, { present: cover.present, visible: cover.visible });
    add('cover-h1', 'cover', 'cover headline is «Город под колёсами.»', cover.h1.toLowerCase().includes('город') && cover.h1.toLowerCase().includes('колёс'), { h1: cover.h1 });
    add('cover-sub', 'cover', 'cover subtitle present', /без установки/i.test(cover.sub), { sub: cover.sub });
    add('cover-brand', 'cover', 'cover shows the BIKE MOSCOW brand', /bike/i.test(cover.brand) && /moscow/i.test(cover.brand), { brand: cover.brand });
    add('cover-cta', 'cover', 'primary start button is visible, enabled and labelled', cover.ctaVisible && !cover.ctaDisabled && cover.ctaText.includes('Начать на Красной площади'), { text: cover.ctaText, visible: cover.ctaVisible, disabled: cover.ctaDisabled });
    add('cover-places-cta', 'cover', '«Выбрать место» secondary action exists', cover.placesVisible && cover.placesText.includes('Выбрать место'), { text: cover.placesText, visible: cover.placesVisible });
    add('cover-quick-places', 'cover', 'quick start places are rendered (>=4)', cover.quickCount >= 4, { count: cover.quickCount });
    add('cover-cta-in-viewport', 'cover', 'cover start button is fully inside the viewport', !!cover.ctaBox && cover.ctaBox.x >= 0 && cover.ctaBox.y >= 0 && cover.ctaBox.right <= cover.viewport.w && cover.ctaBox.bottom <= cover.viewport.h, cover.ctaBox);
    add('cover-h1-in-viewport', 'cover', 'cover headline is fully inside the viewport', !!cover.h1Box && cover.h1Box.x >= 0 && cover.h1Box.y >= 0 && cover.h1Box.right <= cover.viewport.w && cover.h1Box.bottom <= cover.viewport.h, cover.h1Box);
    await recordOverflow(page, add, 'cover');

    // --- start -> landing -> HUD ---
    timeline.clickAt = Date.now();
    let clickErr = null;
    try { await page.click('.cover [data-action="go-start"]'); } catch (e) { clickErr = String(e.message).slice(0, 300); }
    add('start-click', 'flow', 'clicking [data-action=go-start] succeeds', !clickErr, clickErr);
    if (clickErr) throw new Error('could not click go-start: ' + clickErr);
    const landingSeen = await waitFor(page, () => window.__bikeMoscow.getState().phase === 'landing' && !!document.querySelector('.landing-reveal'));
    timeline.landingMs = Date.now() - timeline.clickAt;
    add('start-goes-to-landing', 'flow', 'go-start enters the landing phase', landingSeen, { msAfterClick: timeline.landingMs });
    if (!landingSeen) throw new Error('landing phase was not observed');
    const landing = await page.evaluate(() => {
      const el = document.querySelector('.landing-reveal');
      const r = el ? el.getBoundingClientRect() : null;
      return { text: (el?.innerText || '').replace(/\s+/g, ' ').trim(), present: !!el, box: r ? { w: r.width, h: r.height } : null };
    });
    add('landing-overlay-content', 'flow', 'landing reveal names Красная площадь', landing.present && landing.text.includes('ПРИЗЕМЛЯЕМСЯ') && landing.text.includes('Красная площадь'), landing);
    const rideSeen = await waitFor(page, () => window.__bikeMoscow.getState().phase === 'ride' && !!document.querySelector('.hud'));
    timeline.rideMs = Date.now() - timeline.clickAt;
    add('landing-reaches-hud', 'flow', 'landing ends in ride phase with .hud visible', rideSeen, { msAfterClick: timeline.rideMs });
    if (!rideSeen) throw new Error('ride/HUD was not observed');

    const hud = await page.evaluate(() => {
      const q = (s) => document.querySelector(s);
      const vis = (el) => { if (!el) return false; const cs = getComputedStyle(el); const r = el.getBoundingClientRect(); return cs.display !== 'none' && cs.visibility !== 'hidden' && r.width > 0 && r.height > 0; };
      const h = q('.hud'); const speed = q('#speedo-value')?.textContent?.trim() ?? null;
      const c = q('#minimap-canvas'); let mmDrawn = false, mmPx = null, mmSize = null;
      if (c) { mmSize = { w: c.width, h: c.height }; if (c.width && c.height) { try { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 3; i < d.length; i += 4 * 97) if (d[i] > 0) n++; mmPx = n; mmDrawn = n > 0; } catch { mmPx = -1; } } }
      const actions = {}; for (const a of ['toggle-audio', 'toggle-view', 'open-map', 'open-menu']) actions[a] = vis(q('.hud [data-action="' + a + '"]'));
      return { visible: vis(h), place: q('#hud-place-name')?.textContent?.trim() || '', speed, mmDrawn, mmPx, mmSize, actions, landingGone: !q('.landing-reveal'), hudButtons: document.querySelectorAll('.hud [data-action]').length };
    });
    add('hud-visible', 'hud', 'HUD element is visible after landing', hud.visible, { visible: hud.visible });
    add('hud-place-name', 'hud', 'HUD place name is populated', hud.place === 'Красная площадь', { place: hud.place });
    add('hud-speedo', 'hud', 'HUD speedometer shows a numeric value', !!hud.speed && /^\d+$/.test(hud.speed), { speed: hud.speed });
    const mmStart = Date.now();
    const minimapDrawn = await waitFor(page, () => {
      const c = document.querySelector('#minimap-canvas'); if (!c || !c.width || !c.height) return false;
      try { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; for (let i = 3; i < d.length; i += 4 * 97) if (d[i] > 0) return true; return false; } catch { return false; }
    }, null, TIMEOUT, 250);
    const mmAfter = await page.evaluate(() => { const c = document.querySelector('#minimap-canvas'); if (!c) return null; let n = 0; try { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; for (let i = 3; i < d.length; i += 4 * 97) if (d[i] > 0) n++; } catch {} return { w: c.width, h: c.height, sampledPixels: n }; });
    add('hud-minimap-drawn', 'hud', 'HUD minimap canvas is sized and drawn (waits for first frame)', minimapDrawn && !!mmAfter && mmAfter.w > 0 && mmAfter.h > 0, { waitedMs: Date.now() - mmStart, canvas: mmAfter, firstSample: { size: hud.mmSize, sampledPixels: hud.mmPx } });
    add('hud-action-buttons', 'hud', 'HUD exposes audio, view, map and menu buttons', Object.values(hud.actions).every(Boolean), hud.actions);
    add('landing-overlay-removed', 'hud', 'landing overlay is removed when HUD shows', hud.landingGone, { landingGone: hud.landingGone });
    const state0 = await page.evaluate(() => window.__bikeMoscow.getState());
    result.measurements.stateAfterRide = state0;
    add('hud-state', 'hud', 'state is ride, modal is null, view is a valid mode', state0.phase === 'ride' && state0.modal === null && (state0.view === 'first' || state0.view === 'third'), { phase: state0.phase, modal: state0.modal, view: state0.view, place: state0.place });
    await recordOverflow(page, add, 'hud');

    // --- F / M / Escape keyboard paths ---
    const view0 = state0.view;
    await page.keyboard.press('KeyF');
    const fOn = await waitFor(page, (v) => window.__bikeMoscow.getState().view !== v, view0, 5000, 50);
    const view1 = (await page.evaluate(() => window.__bikeMoscow.getState())).view;
    add('keyboard-f-toggle', 'keyboard', 'F switches view mode', fOn && view1 !== view0, { from: view0, to: view1 });
    await page.keyboard.press('KeyF');
    const fBack = await waitFor(page, (v) => window.__bikeMoscow.getState().view === v, view0, 5000, 50);
    add('keyboard-f-toggle-back', 'keyboard', 'F switches view mode back', fBack, { view: (await page.evaluate(() => window.__bikeMoscow.getState())).view });

    await page.keyboard.press('KeyM');
    const mapByKey = await waitFor(page, () => window.__bikeMoscow.getState().modal === 'map' && !!document.querySelector('.map-modal'));
    add('keyboard-m-opens-map', 'keyboard', 'M opens the map modal', mapByKey, { modal: (await page.evaluate(() => window.__bikeMoscow.getState())).modal });
    let mapDrawn = false; let mapInfo = null;
    if (mapByKey) {
      mapDrawn = await waitFor(page, () => { const c = document.querySelector('#bigmap-canvas'); if (!c || !c.width || !c.height) return false; try { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; for (let i = 3; i < d.length; i += 4 * 211) if (d[i] > 0) return true; return false; } catch { return false; } }, null, TIMEOUT, 300);
      mapInfo = await page.evaluate(() => { const c = document.querySelector('#bigmap-canvas'); const r = c?.getBoundingClientRect(); return { canvas: c ? { w: c.width, h: c.height } : null, box: r ? { w: Math.round(r.width), h: Math.round(r.height) } : null }; });
      add('map-canvas-drawn', 'modal', 'big map canvas has non-empty painted pixels', mapDrawn, mapInfo);
      await recordOverflow(page, add, 'map-keyboard');
    }
    await page.keyboard.press('KeyM');
    const mapClosedByKey = await waitFor(page, () => window.__bikeMoscow.getState().modal === null && document.getElementById('ui-modal').hidden === true);
    add('keyboard-m-closes-map', 'keyboard', 'M closes the map modal', mapClosedByKey, { modal: (await page.evaluate(() => window.__bikeMoscow.getState())).modal });

    await page.keyboard.press('Escape');
    const menuByEsc = await waitFor(page, () => window.__bikeMoscow.getState().modal === 'menu' && !!document.querySelector('.menu-modal'));
    add('keyboard-escape-opens-menu', 'keyboard', 'Escape opens the pause menu', menuByEsc, { modal: (await page.evaluate(() => window.__bikeMoscow.getState())).modal });
    await page.keyboard.press('Escape');
    const menuClosedByEsc = await waitFor(page, () => window.__bikeMoscow.getState().modal === null && document.getElementById('ui-modal').hidden === true);
    add('keyboard-escape-closes-menu', 'keyboard', 'Escape closes the open menu (no re-open)', menuClosedByEsc, { modal: (await page.evaluate(() => window.__bikeMoscow.getState())).modal });

    await page.keyboard.press('KeyM');
    await waitFor(page, () => window.__bikeMoscow.getState().modal === 'map');
    await page.keyboard.press('Escape');
    const mapClosedByEsc = await waitFor(page, () => window.__bikeMoscow.getState().modal === null && document.getElementById('ui-modal').hidden === true);
    add('keyboard-escape-closes-map', 'keyboard', 'Escape closes the open map', mapClosedByEsc, { modal: (await page.evaluate(() => window.__bikeMoscow.getState())).modal });

    // --- pointer (button) open/close paths: map and menu ---
    await page.click('.hud [data-action="open-map"]');
    const mapByButton = await waitFor(page, () => window.__bikeMoscow.getState().modal === 'map' && !!document.querySelector('.map-modal'));
    add('pointer-open-map', 'modal', 'map button opens the map', mapByButton, { modal: (await page.evaluate(() => window.__bikeMoscow.getState())).modal });
    if (mapByButton) await recordOverflow(page, add, 'map-button');
    await page.click('.modal-close');
    const mapClosedByButton = await waitFor(page, () => window.__bikeMoscow.getState().modal === null && document.getElementById('ui-modal').hidden === true);
    add('pointer-close-map', 'modal', '.modal-close closes the map', mapClosedByButton, { modal: (await page.evaluate(() => window.__bikeMoscow.getState())).modal });

    await page.click('.hud [data-action="open-menu"]');
    const menuByButton = await waitFor(page, () => window.__bikeMoscow.getState().modal === 'menu' && !!document.querySelector('.menu-modal'));
    add('pointer-open-menu', 'modal', 'menu button opens the menu', menuByButton, { modal: (await page.evaluate(() => window.__bikeMoscow.getState())).modal });
    if (menuByButton) await recordOverflow(page, add, 'menu');
    await page.click('.modal-close');
    const menuClosedByButton = await waitFor(page, () => window.__bikeMoscow.getState().modal === null && document.getElementById('ui-modal').hidden === true);
    add('pointer-close-menu', 'modal', '.modal-close closes the menu', menuClosedByButton, { modal: (await page.evaluate(() => window.__bikeMoscow.getState())).modal });

    // --- touch block ---
    if (!def.expectTouch) {
      const tp = await page.evaluate(() => ({ controls: document.querySelectorAll('#touch-root .touch-controls').length, isTouch: document.documentElement.classList.contains('is-touch') }));
      add('desktop-no-touch-controls', 'touch', 'desktop context does not get touch controls', tp.controls === 0 && !tp.isTouch, tp);
    } else {
      const ti = await page.evaluate(() => {
        const box = (sel) => { const el = document.querySelector(sel); if (!el) return null; const r = el.getBoundingClientRect(); const cs = getComputedStyle(el); return { x: +r.x.toFixed(1), y: +r.y.toFixed(1), w: +r.width.toFixed(1), h: +r.height.toFixed(1), right: +r.right.toFixed(1), bottom: +r.bottom.toFixed(1), display: cs.display, visibility: cs.visibility }; };
        const controls = document.querySelector('#touch-root .touch-controls');
        return {
          controlsExists: !!controls, controlsDisplay: controls ? getComputedStyle(controls).display : null,
          pad: box('.touch-pad'), brake: box('.touch-brake'), recover: box('.touch-recover'), hint: box('.touch-hint'),
          speedo: box('.speedo'), minimap: box('.minimap-card'), hudTop: box('.hud-top'),
          labels: { pad: document.querySelector('.touch-pad')?.getAttribute('aria-label') || null, brake: document.querySelector('.touch-brake')?.getAttribute('aria-label') || null, recover: document.querySelector('.touch-recover')?.getAttribute('aria-label') || null },
          viewport: { w: innerWidth, h: innerHeight },
        };
      });
      const visBox = (b) => !!b && b.display !== 'none' && b.visibility !== 'hidden' && b.w > 0 && b.h > 0;
      add('touch-controls-exists', 'touch', '#touch-root .touch-controls exists and is displayed', ti.controlsExists && ti.controlsDisplay !== 'none', { exists: ti.controlsExists, display: ti.controlsDisplay });
      add('touch-pad-exists', 'touch', 'touch pad exists and is visible', visBox(ti.pad), ti.pad);
      add('touch-brake-exists', 'touch', 'touch brake exists and is visible', visBox(ti.brake), ti.brake);
      add('touch-recover-exists', 'touch', 'touch recover control exists and is visible', visBox(ti.recover), ti.recover);
      add('touch-labels', 'touch', 'touch pad and brake have Russian aria labels', !!ti.labels.pad && !!ti.labels.brake && /Руль/.test(ti.labels.pad) && /Тормоз/.test(ti.labels.brake), ti.labels);
      const boxesForFit = ['pad', 'brake', 'recover'].map((k) => [k, ti[k]]);
      const outsideFit = boxesForFit.filter(([, b]) => !b || b.x < 0 || b.y < 0 || b.right > ti.viewport.w + 0.5 || b.bottom > ti.viewport.h + 0.5).map(([k]) => k);
      add('touch-controls-fit', 'touch', 'pad, brake and recover are fully inside the viewport', outsideFit.length === 0, { outside: outsideFit, viewport: ti.viewport });
      const hintInside = !!ti.hint && ti.hint.x >= 0 && ti.hint.right <= ti.viewport.w && ti.hint.y >= 0 && ti.hint.bottom <= ti.viewport.h;
      add('touch-hint-fits', 'touch', 'touch hint fits inside the viewport', hintInside, ti.hint);
      const overlapPairs = [['pad', 'brake'], ['pad', 'recover'], ['brake', 'recover'], ['pad', 'speedo'], ['pad', 'minimap'], ['brake', 'minimap'], ['recover', 'minimap'], ['hint', 'hudTop'], ['hint', 'pad'], ['hint', 'brake'], ['hint', 'recover']];
      const overlaps = overlapPairs.map(([a, b]) => ({ a, b, area: overlapArea(ti[a], ti[b]) })).filter((o) => o.area > 0);
      add('touch-no-overlap', 'touch', 'touch controls and hint do not overlap HUD panes or each other', overlaps.length === 0, overlaps);
      result.measurements.touchLayout = { pad: ti.pad, brake: ti.brake, recover: ti.recover, hint: ti.hint, speedo: ti.speedo, minimap: ti.minimap, hudTop: ti.hudTop };

      const cdp = await context.newCDPSession(page);
      const pad = ti.pad; const pcx = pad.x + pad.w / 2, pcy = pad.y + pad.h / 2, prad = Math.min(pad.w, pad.h) / 2;
      const throttleX = pcx, throttleY = pcy - prad * 0.55;
      await touchStart(cdp, throttleX, throttleY, 1);
      await page.waitForTimeout(300);
      const knob1 = await page.evaluate(() => document.querySelector('.touch-knob')?.style.transform || '');
      add('touch-pad-pointerdown', 'touch', 'touch pointerdown on the pad moves the stick knob', /translate\(/.test(knob1), { transform: knob1, point: [Math.round(throttleX), Math.round(throttleY)] });
      const sb = (await page.evaluate(() => window.__bikeMoscow.getState())).speed;
      const tAccel = Date.now();
      const accel = await waitFor(page, (b) => window.__bikeMoscow.getState().speed > b + 0.25, sb, TIMEOUT, 250);
      const sa = (await page.evaluate(() => window.__bikeMoscow.getState())).speed;
      add('touch-throttle-accelerates', 'touch', 'holding the touch pad accelerates the bike', accel, { speedBefore: sb, speedAfter: sa, ms: Date.now() - tAccel });
      const yaw0 = (await page.evaluate(() => window.__bikeMoscow.getState())).yaw;
      await touchMove(cdp, pcx + prad * 0.5, pcy - prad * 0.5, 1);
      await page.waitForTimeout(200);
      const knob2 = await page.evaluate(() => document.querySelector('.touch-knob')?.style.transform || '');
      const steered = await waitFor(page, (y0) => { const y = window.__bikeMoscow.getState().yaw; return Math.abs(Math.atan2(Math.sin(y - y0), Math.cos(y - y0))) > 0.02; }, yaw0, TIMEOUT, 250);
      add('touch-pad-steers', 'touch', 'moving the touch stick changes the bike yaw', steered && /translate\(/.test(knob2), { transformBefore: knob1, transformAfter: knob2, yawBefore: yaw0, yawAfter: (await page.evaluate(() => window.__bikeMoscow.getState())).yaw });
      await touchEnd(cdp);
      await page.waitForTimeout(200);
      const knob3 = await page.evaluate(() => document.querySelector('.touch-knob')?.style.transform || '');
      add('touch-pad-pointerup', 'touch', 'touch pointerup resets the stick knob', knob3 === '' || knob3 === 'none', { transform: knob3 });

      let speedForBrake = (await page.evaluate(() => window.__bikeMoscow.getState())).speed;
      let prepared = false;
      if (Math.abs(speedForBrake) < 0.3) { await page.evaluate(() => window.__bikeMoscow.advance(1, { throttle: 1 })); speedForBrake = (await page.evaluate(() => window.__bikeMoscow.getState())).speed; prepared = true; }
      const brakeCx = ti.brake.x + ti.brake.w / 2, brakeCy = ti.brake.y + ti.brake.h / 2;
      await touchStart(cdp, brakeCx, brakeCy, 2);
      await page.waitForTimeout(200);
      const brakeOk = await waitFor(page, (b) => Math.abs(window.__bikeMoscow.getState().speed) < Math.max(0.15, Math.abs(b) * 0.35), speedForBrake, TIMEOUT, 250);
      const speedAfterBrake = (await page.evaluate(() => window.__bikeMoscow.getState())).speed;
      add('touch-brake-slows', 'touch', 'holding the touch brake reduces speed', brakeOk, { speedBefore: speedForBrake, speedAfter: speedAfterBrake, preparedWithAdvance: prepared, point: [Math.round(brakeCx), Math.round(brakeCy)] });
      await touchEnd(cdp);

      // .touch-recover: real tap sequence via CDP, then expect the toast from recover().
      const rc = ti.recover; const rcx = rc.x + rc.w / 2, rcy = rc.y + rc.h / 2;
      await touchStart(cdp, rcx, rcy, 3); await touchEnd(cdp);
      const recoverToast = await waitFor(page, () => { const t = document.querySelector('#ui-toasts .toast'); return !!t && (t.textContent || '').trim().length > 0; }, null, 10000, 100);
      const toastText = recoverToast ? await page.evaluate(() => document.querySelector('#ui-toasts .toast')?.textContent?.trim() || '') : '';
      add('touch-recover-toast', 'touch', 'tapping .touch-recover triggers a toast', recoverToast, { toast: toastText });

      // Touch look: listen (capture) on the canvas, then send a touch drag over the canvas centre.
      await page.evaluate(() => {
        window.__qaTouchProbe = { down: 0, move: 0, up: 0, types: [] };
        const c = document.getElementById('view');
        c.addEventListener('pointerdown', (e) => { window.__qaTouchProbe.down++; window.__qaTouchProbe.types.push(e.pointerType); }, true);
        c.addEventListener('pointermove', () => { window.__qaTouchProbe.move++; }, true);
        c.addEventListener('pointerup', () => { window.__qaTouchProbe.up++; }, true);
      });
      const lookPoint = await page.evaluate(() => { const x = Math.round(innerWidth / 2), y = Math.round(innerHeight * 0.5); const el = document.elementFromPoint(x, y); return { x, y, hit: el ? (el.id || el.tagName) : null }; });
      await touchStart(cdp, lookPoint.x, lookPoint.y, 4);
      await touchMove(cdp, lookPoint.x + 40, lookPoint.y, 4);
      await touchMove(cdp, lookPoint.x + 80, lookPoint.y, 4);
      await touchEnd(cdp);
      await page.waitForTimeout(200);
      const probe = await page.evaluate(() => window.__qaTouchProbe);
      add('touch-look-pointer-path', 'touch', 'touch drag over the canvas reaches canvas pointer listeners', probe.down > 0 && probe.move > 0 && probe.up > 0 && probe.types.includes('touch') && lookPoint.hit === 'view', { probe, hit: lookPoint.hit, point: [lookPoint.x, lookPoint.y] });
    }

    const finalState = await page.evaluate(() => window.__bikeMoscow.getState());
    const finalStats = await page.evaluate(() => window.__bikeMoscow.getStats());
    result.measurements.finalState = finalState;
    result.measurements.finalStats = { fps: finalStats.fps, rendererCalls: finalStats.rendererCalls, rendererTriangles: finalStats.rendererTriangles, loadedTiles: finalStats.loadedTiles, pixelRatio: finalStats.pixelRatio, cars: finalStats.cars, pedestrians: finalStats.pedestrians };
    result.measurements.navCount = navCount;
    result.measurements.timings = timeline;

    add('no-page-errors', 'runtime', 'no uncaught page errors during the run', errors.pageErrors.length === 0, errors.pageErrors.slice(0, 5));
    add('no-console-errors', 'runtime', 'no console.error output during the run', errors.consoleErrors.length === 0, errors.consoleErrors.slice(0, 5));
    add('run-complete', 'runtime', 'all smoke steps completed', true, { durationMs: Date.now() - start });
  } catch (err) {
    add('run-complete', 'runtime', 'device run completes without an exception', false, short(String(err?.stack || err), 1000));
  } finally {
    try { await context?.close(); } catch { /* ignore */ }
    result.durationMs = Date.now() - start;
    result.finishedAt = new Date().toISOString();
    result.passed = checks.filter((c) => c.pass).length;
    result.failed = checks.filter((c) => !c.pass).length;
    result.status = result.failed === 0 ? 'pass' : 'fail';
  }
  return result;
}

async function previewIdentity() {
  try {
    const res = await fetch(PREVIEW_URL + '/', { cache: 'no-store' });
    const html = await res.text();
    return {
      status: res.status, etag: res.headers.get('etag'),
      assets: [...html.matchAll(/(?:src|href)="([^"]*assets\/[^"]*)"/g)].map((m) => m[1]),
      htmlLength: html.length,
    };
  } catch (e) { return { error: String(e.message || e) }; }
}

async function main() {
  const startedAt = new Date().toISOString();
  const t0 = Date.now();
  console.log('098 device-check → ' + PREVIEW_URL + '/?quality=low (timeout ' + TIMEOUT + ' ms per wait)');
  const browser = await chromium.launch({ executablePath: CHROME_PATH, headless: true, args: LAUNCH_ARGS });
  const version = browser.version();
  const devices = [];
  const previewBefore = await previewIdentity();
  try {
    for (const def of DEVICES) devices.push(await runDevice(browser, def));
  } finally { await browser.close().catch(() => {}); }
  const previewAfter = await previewIdentity();

  const allChecks = devices.flatMap((d) => d.checks.map((c) => ({ device: d.id, ...c })));
  const failed = allChecks.filter((c) => !c.pass);
  const issues = failed.map((c) => ({ id: c.device + ':' + c.id, device: c.device, area: c.area, summary: c.description, detail: c.detail ?? null, repro: c.repro || null }));
  const output = {
    meta: {
      agent: '098', task: 'Cross-Browser and Device Testing', tool: 'tools/qa/device-check.mjs',
      generatedAt: new Date().toISOString(), previewUrl: PREVIEW_URL, urlParams: '?quality=low',
      browser: 'Chromium via playwright-core, headless, Chrome at ' + CHROME_PATH, browserVersion: version,
      launchArgs: LAUNCH_ARGS, timeoutMs: TIMEOUT, totalDurationMs: Date.now() - t0,
      caveat: 'Software WebGL (SwiftShader) — fps is not a GPU benchmark. Timings are wall-clock on this machine.',
      previewBefore, previewAfter,
      previewStable: JSON.stringify(previewBefore) === JSON.stringify(previewAfter),
    },
    summary: {
      devices: devices.length, checks: allChecks.length, passed: allChecks.length - failed.length, failed: failed.length,
      status: failed.length === 0 ? 'pass' : 'fail',
      deviceStatus: Object.fromEntries(devices.map((d) => [d.id, { status: d.status, passed: d.passed, failed: d.failed, durationMs: d.durationMs }])),
    },
    issues, devices,
  };
  await mkdir(path.dirname(OUT_FILE), { recursive: true });
  await writeFile(OUT_FILE, JSON.stringify(output, null, 2) + '\n', 'utf8');
  console.log('\nSUMMARY ' + JSON.stringify(output.summary));
  console.log('wrote ' + OUT_FILE);
  if (failed.length) { console.log('\nFAILED CHECKS:'); for (const f of failed) console.log(' - ' + f.device + ' ' + f.id + ': ' + f.description); }
  process.exitCode = failed.length ? 1 : 0;
}

main().catch((err) => { console.error('device-check fatal:', err); process.exit(1); });
