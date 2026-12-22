import { chromium } from 'playwright-core';
const browser = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true, args: ['--no-sandbox','--enable-webgl','--ignore-gpu-blocklist','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox'] });
const page = await browser.newPage({ viewport: { width: 1024, height: 640 } });
const logs=[]; page.on('pageerror',e=>logs.push('PAGEERROR '+e.message)); page.on('console',m=>{if(m.type()==='error') logs.push('CONSOLE '+m.text());});
await page.goto('http://127.0.0.1:4173/?quality=low', {waitUntil:'domcontentloaded'}); await page.waitForSelector('.cover', {timeout:45000}); await page.waitForTimeout(6000);
await page.screenshot({path:'research/cover-low3.png'}); console.log('cover', JSON.stringify(await page.evaluate(()=>window.__bikeMoscow.getStats())));
await page.click('[data-action=go-start]'); await page.waitForFunction(()=>window.__bikeMoscow.getState().phase==='ride', null, {timeout:60000}); await page.waitForTimeout(1200);
await page.screenshot({path:'research/ride-south3.png'}); console.log('ride', JSON.stringify(await page.evaluate(()=>window.__bikeMoscow.getState())));
console.log(logs.join('\n').slice(0,2000)); await browser.close();