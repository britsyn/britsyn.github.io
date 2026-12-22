#!/usr/bin/env node
import { chromium } from 'playwright-core';
import fs from 'node:fs';
const EXE='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const URL='http://127.0.0.1:4173/?quality=low';
const browser=await chromium.launch({executablePath:EXE,headless:true,args:['--no-sandbox','--enable-webgl','--ignore-gpu-blocklist','--enable-precise-memory-info']});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function settle(page){ await page.waitForFunction(()=>{const s=window.__bikeMoscow.getStats(); return s.pending===0&&s.queued===0&&s.loaded>=9;},null,{timeout:30000}); await sleep(350); }
async function capture(){
  const ctx=await browser.newContext({viewport:{width:1280,height:800},deviceScaleFactor:1}); const page=await ctx.newPage();
  const errs=[]; page.on('pageerror',e=>errs.push(e.message)); page.on('console',m=>{if(m.type()==='error')errs.push(m.text());});
  await page.goto(URL,{waitUntil:'domcontentloaded'}); await page.waitForSelector('.cover',{timeout:60000});
  await page.click('[data-action=go-start]'); await page.waitForFunction(()=>window.__bikeMoscow.getState().phase==='ride',null,{timeout:60000}); await settle(page);
  const red=await page.evaluate(()=>window.__bikeMoscow.worldFingerprint()); const redRepeat=await page.evaluate(()=>window.__bikeMoscow.worldFingerprint());
  const redState=await page.evaluate(()=>window.__bikeMoscow.getState()); const redStats=await page.evaluate(()=>window.__bikeMoscow.getStats());
  await page.evaluate(()=>window.__bikeMoscow.go('gorky')); await page.waitForFunction(()=>window.__bikeMoscow.getState().phase==='ride',null,{timeout:60000}); await settle(page);
  const gorky=await page.evaluate(()=>window.__bikeMoscow.worldFingerprint()); const gorkyRepeat=await page.evaluate(()=>window.__bikeMoscow.worldFingerprint());
  const gorkyState=await page.evaluate(()=>window.__bikeMoscow.getState()); const gorkyStats=await page.evaluate(()=>window.__bikeMoscow.getStats());
  await ctx.close(); return {red,redRepeat,redState,redStats,gorky,gorkyRepeat,gorkyState,gorkyStats,pageErrors:errs};
}
const a=await capture(); const b=await capture(); await browser.close();
const same=(x,y)=>JSON.stringify(x)===JSON.stringify(y);
const checks={
 red_same_session: same(a.red,a.redRepeat)&&same(a.gorky,a.gorkyRepeat),
 red_identical_across_loads: same(a.red,b.red),
 gorky_identical_across_loads: same(a.gorky,b.gorky),
 state_red_place: a.redState.place, state_gorky_place: a.gorkyState.place,
 page_errors_zero: [...a.pageErrors,...b.pageErrors].length===0
};
const ok=checks.red_same_session&&checks.red_identical_across_loads&&checks.gorky_identical_across_loads&&checks.page_errors_zero&&/Красн/.test(a.redState.place)&&/Горьк/.test(a.gorkyState.place);
const out={v:1,agent:'lead determinism check',generated:new Date().toISOString(),ok,url:URL,build:/index-[A-Za-z0-9_-]+\.js/.exec(fs.readFileSync('dist/index.html','utf8'))?.[0],checks,a,b};
fs.writeFileSync('data/qa/determinism.json',JSON.stringify(out,null,2));
console.log(JSON.stringify({ok,checks,redA:a.red,redB:b.red,gorkyA:a.gorky,gorkyB:b.gorky,redPlace:a.redState.place,gorkyPlace:a.gorkyState.place,errors:[...a.pageErrors,...b.pageErrors].length},null,2));
if(!ok) process.exitCode=1;
