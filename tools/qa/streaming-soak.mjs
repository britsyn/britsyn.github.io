#!/usr/bin/env node
// Browser-level streaming soak across all 13 START_PLACES on the final build.
import { chromium } from 'playwright-core';
import fs from 'node:fs';
const EXE='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const IDS=['red-square','zaryadye','bolshoi','christ-saviour','arbat','patriarch','gorky','luzhniki','moscow-city','msu','vdnkh','ostankino','sokolniki'];
const browser=await chromium.launch({executablePath:EXE,headless:true,args:['--no-sandbox','--enable-webgl','--ignore-gpu-blocklist','--enable-precise-memory-info']});
const ctx=await browser.newContext({viewport:{width:1280,height:800}}); const page=await ctx.newPage();
const errs=[]; page.on('pageerror',e=>errs.push(e.message)); page.on('console',m=>{if(m.type()==='error')errs.push(m.text());});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
await page.goto('http://127.0.0.1:4173/?quality=low',{waitUntil:'domcontentloaded'}); await page.waitForSelector('.cover',{timeout:60000});
await page.click('[data-action=go-start]'); await page.waitForFunction(()=>window.__bikeMoscow.getState().phase==='ride',null,{timeout:60000});
const rows=[]; const mem0=await page.evaluate(()=>performance.memory?.usedJSHeapSize??null);
for(const id of IDS){
 const t0=Date.now(); await page.evaluate(id=>window.__bikeMoscow.go(id),id);
 await page.waitForFunction(()=>window.__bikeMoscow.getState().phase==='ride',null,{timeout:30000});
 await page.waitForFunction(()=>{const s=window.__bikeMoscow.getStats();return s.pending===0&&s.queued===0;},null,{timeout:30000}); await sleep(250);
 const r=await page.evaluate(()=>{const s=window.__bikeMoscow.getStats(),st=window.__bikeMoscow.getState();return {loaded:s.loaded,pending:s.pending,queued:s.queued,buildings:s.buildings,trees:s.trees,place:st.place,phase:st.phase,heap:performance.memory?.usedJSHeapSize??null};});
 rows.push({id,ms:Date.now()-t0,...r});
}
const after=await page.evaluate(()=>{const s=window.__bikeMoscow.getStats(),st=window.__bikeMoscow.getState();return {loaded:s.loaded,pending:s.pending,queued:s.queued,place:st.place,phase:st.phase};});
await sleep(10000); const idle=await page.evaluate(()=>{const s=window.__bikeMoscow.getStats();return {loaded:s.loaded,pending:s.pending,queued:s.queued,heap:performance.memory?.usedJSHeapSize??null};});
await browser.close();
const maxLoaded=Math.max(...rows.map(r=>r.loaded)); const ok=errs.length===0&&rows.every(r=>r.phase==='ride'&&r.pending===0&&r.queued===0&&r.loaded>=9&&r.loaded<=16)&&after.pending===0&&after.queued===0;
const out={v:1,agent:'lead streaming soak',generated:new Date().toISOString(),ok,places:IDS.length,rows,after,idle,memory:{beforeBytes:mem0,afterBytes:rows.at(-1)?.heap??null,idleBytes:idle.heap},maxLoaded,pageErrors:errs};
fs.mkdirSync('data/qa',{recursive:true}); fs.writeFileSync('data/qa/streaming-soak.json',JSON.stringify(out,null,2));
console.log(JSON.stringify({ok,places:rows.length,maxLoaded,avgTeleportMs:Math.round(rows.reduce((s,r)=>s+r.ms,0)/rows.length),after,idle,errors:errs.length,rows:rows.map(r=>({id:r.id,ms:r.ms,loaded:r.loaded,place:r.place}))},null,2));
if(!ok) process.exitCode=1;
