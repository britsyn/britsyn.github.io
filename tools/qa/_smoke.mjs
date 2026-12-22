import { chromium } from 'playwright-core';
const chrome = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const browser = await chromium.launch({ executablePath: chrome, headless: true, args: ['--no-sandbox','--enable-webgl','--ignore-gpu-blocklist','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox'] });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
const logs = []; page.on('console', m => logs.push(m.type()+': '+m.text())); page.on('pageerror', e => logs.push('PAGEERROR: '+e.message));
const t0=Date.now(); await page.goto('http://127.0.0.1:4173/', { waitUntil: 'domcontentloaded', timeout: 60000 });
try { await page.waitForFunction(() => !!window.__bikeMoscow || !!document.querySelector('.loader-screen'), null, {timeout: 15000}); } catch {}
try { await page.waitForFunction(() => !!document.querySelector('.cover'), null, {timeout: 45000}); } catch(e) { console.log('no cover', e.message); }
await page.waitForTimeout(3500);
console.log('elapsed',Date.now()-t0,'state',JSON.stringify(await page.evaluate(() => window.__bikeMoscow?.getState?.() ?? null)));
console.log('stats',JSON.stringify(await page.evaluate(() => window.__bikeMoscow?.getStats?.() ?? null)));
console.log(logs.slice(-30).join('\n'));
await page.screenshot({path:'/Users/artembritsyn/Downloads/bike_msc/research/smoke-cover.png'});
await browser.close();