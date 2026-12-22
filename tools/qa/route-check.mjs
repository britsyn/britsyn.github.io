import { chromium } from 'playwright-core';
const browser=await chromium.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true,args:['--no-sandbox','--enable-webgl','--ignore-gpu-blocklist','--enable-precise-memory-info']});
const page=await browser.newPage({viewport:{width:1280,height:800}}); const errs=[]; page.on('pageerror',e=>errs.push(e.message)); page.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await page.goto('http://127.0.0.1:4173/?quality=low',{waitUntil:'domcontentloaded'}); await page.waitForSelector('.cover',{timeout:60000}); await page.click('[data-action=go-start]'); await page.waitForFunction(()=>window.__bikeMoscow.getState().phase==='ride',null,{timeout:60000});
await page.keyboard.press('Escape'); await page.waitForSelector('[data-action=open-route]',{timeout:5000}); await page.click('[data-action=open-route]'); await page.waitForSelector('#place-search',{timeout:5000});
console.log('route modal title', await page.locator('.places-modal h2').textContent(), 'placeholder', await page.locator('#place-search').getAttribute('placeholder'));
await page.fill('#place-search','ВДНХ'); await page.waitForTimeout(100); console.log('rows', await page.locator('.result-row').count());
await page.locator('.result-row').first().click();
try{ await page.waitForFunction(()=>window.__bikeMoscow.getRoute()!==null,null,{timeout:60000}); }catch(e){ console.log('route wait failed',e.message); }
console.log('route', JSON.stringify(await page.evaluate(()=>{const r=window.__bikeMoscow.getRoute(); return r?{name:r.name,distance:Math.round(r.distance),points:r.points,startSnap:Math.round(r.startSnap),endSnap:Math.round(r.endSnap)}:null;})));
console.log('chip', JSON.stringify(await page.evaluate(()=>{const c=document.getElementById('route-chip'); return c?{hidden:c.hidden,text:c.innerText}:null;})));
await page.waitForTimeout(400); await page.screenshot({path:'research/qa/route-test.png'});
await page.keyboard.press('KeyM'); await page.waitForTimeout(800); await page.screenshot({path:'research/qa/route-map-test.png'});
console.log('errors', JSON.stringify(errs.slice(0,5))); await browser.close();