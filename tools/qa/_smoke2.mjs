import { chromium } from 'playwright-core';
const chrome = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const browser = await chromium.launch({ executablePath: chrome, headless: true, args: ['--no-sandbox','--enable-webgl','--ignore-gpu-blocklist','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox'] });
const page = await browser.newPage({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1 });
const logs=[]; page.on('console', m=>logs.push(m.type()+': '+m.text())); page.on('pageerror',e=>logs.push('PAGEERROR: '+e.message));
await page.goto('http://127.0.0.1:4173/?quality=low', {waitUntil:'domcontentloaded', timeout:60000});
await page.waitForSelector('.cover', {timeout:45000}); console.log('covered', JSON.stringify(await page.evaluate(()=>window.__bikeMoscow.getState())));
await page.screenshot({path:'research/cover-low.png'});
const t0=Date.now(); await page.click('[data-action=go-start]');
try { await page.waitForFunction(()=>window.__bikeMoscow.getState().phase==='ride', null, {timeout:60000}); console.log('ride after',Date.now()-t0,'ms'); } catch(e) { console.log('no ride',e.message, JSON.stringify(await page.evaluate(()=>window.__bikeMoscow.getState()))); }
await page.waitForTimeout(1200); console.log('ride state',JSON.stringify(await page.evaluate(()=>window.__bikeMoscow.getState()))); console.log('stats',JSON.stringify(await page.evaluate(()=>window.__bikeMoscow.getStats())));
await page.screenshot({path:'research/ride-low.png'});
// hold W then screenshot moving
await page.keyboard.down('KeyW'); await page.waitForTimeout(3000); await page.keyboard.up('KeyW'); console.log('moved', JSON.stringify(await page.evaluate(()=>window.__bikeMoscow.getState())));
await page.screenshot({path:'research/ride-moving-low.png'});
console.log(logs.filter(x=>x.includes('ERROR')||x.includes('error')||x.includes('warn')).slice(-15).join('\n'));
await browser.close();