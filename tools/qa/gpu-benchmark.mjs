import { chromium } from 'playwright-core';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import osModule from 'node:os';
import crypto from 'node:crypto';

// Hardware-GPU benchmark for BIKE MOSCOW. Uses system Chrome with Chrome's
// real GPU path (verified ANGLE Metal on Apple M2); does NOT pass SwiftShader args.
const EXE='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const BASE='http://127.0.0.1:4173';
const args=['--no-sandbox','--enable-webgl','--ignore-gpu-blocklist','--enable-precise-memory-info'];
const scenarios=[
  { id:'desktop-default', url:BASE+'/', viewport:{width:1280,height:800}, dpr:1, device:'desktop' },
  { id:'desktop-low', url:BASE+'/?quality=low', viewport:{width:1280,height:800}, dpr:1, device:'desktop' },
  { id:'mobile-emulated', url:BASE+'/', viewport:{width:390,height:844}, dpr:2, device:'mobile', isMobile:true, hasTouch:true },
];
function stats(a){ a=a.slice().sort((x,y)=>x-y); const q=p=>a[Math.min(a.length-1,Math.floor(a.length*p))]; return {n:a.length, median:+q(.5).toFixed(2), p95:+q(.95).toFixed(2), p99:+q(.99).toFixed(2), max:+a[a.length-1].toFixed(2), mean:+(a.reduce((s,x)=>s+x,0)/a.length).toFixed(2)}; }
async function measureSample(page, ms){ return await page.evaluate((ms)=>new Promise(res=>{ const ds=[]; let last=performance.now(), start=last, frames=0; function tick(t){ const d=t-last; if(frames>0) ds.push(d); last=t; frames++; if(t-start>=ms){ const sorted=ds.slice().sort((a,b)=>a-b); const q=p=>sorted[Math.min(sorted.length-1,Math.floor(sorted.length*p))]; res({frames, elapsedMs:+(t-start).toFixed(1), meanFps:+(frames/((t-start)/1000)).toFixed(2), p5Fps:+(1000/q(.95)).toFixed(2), p95FrameMs:+q(.95).toFixed(2), worstFrameMs:+sorted[sorted.length-1].toFixed(2)}); return; } requestAnimationFrame(tick); } requestAnimationFrame(tick); }), ms); }
async function runScenario(sc){
  const browser=await chromium.launch({executablePath:EXE, headless:true, args});
  try {
    const ctx=await browser.newContext({viewport:sc.viewport, deviceScaleFactor:sc.dpr, isMobile:!!sc.isMobile, hasTouch:!!sc.hasTouch});
    const page=await ctx.newPage(); const errs=[]; page.on('pageerror',e=>errs.push(e.message)); page.on('console',m=>{ if(m.type()==='error') errs.push(m.text()); });
    const t0=Date.now(); await page.goto(sc.url,{waitUntil:'domcontentloaded',timeout:60000}); await page.waitForSelector('.cover',{timeout:60000}); const coverMs=Date.now()-t0;
    await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))); const firstFrameMs=Date.now()-t0;
    const info=await page.evaluate(()=>{ const b=window.__bikeMoscow.getState(), st=window.__bikeMoscow.getStats(); const gl=document.getElementById('view').getContext('webgl2'); const e=gl&&gl.getExtension('WEBGL_debug_renderer_info'); const paints={}; for(const p of performance.getEntriesByType('paint')) paints[p.name]=p.startTime; return {renderer:e?gl.getParameter(e.UNMASKED_RENDERER_WEBGL):null, vendor:e?gl.getParameter(e.UNMASKED_VENDOR_WEBGL):null, paints, state:b, stats:st, coarse:matchMedia('(pointer: coarse)').matches, dpr:devicePixelRatio, innerWidth:innerWidth, innerHeight:innerHeight}; });
    await page.click('[data-action=go-start]'); await page.waitForFunction(()=>window.__bikeMoscow.getState().phase==='ride',null,{timeout:60000}); const rideMs=Date.now()-t0;
    await page.waitForTimeout(1200);
    const samples=[]; for(let i=0;i<3;i++){ samples.push(await measureSample(page, 10000)); }
    const afterStats=await page.evaluate(()=>window.__bikeMoscow.getStats()); const afterState=await page.evaluate(()=>window.__bikeMoscow.getState());
    // Movement sample: deterministic physics for 20 seconds, then quick 5s FPS sample.
    await page.evaluate(()=>window.__bikeMoscow.advance(20,{throttle:1,sprint:false,steer:0}));
    const afterMove=await page.evaluate(()=>window.__bikeMoscow.getState());
    const moveSample=await measureSample(page,5000);
    const finalStats=await page.evaluate(()=>window.__bikeMoscow.getStats());
    const avgMean=+(samples.reduce((s,x)=>s+x.meanFps,0)/samples.length).toFixed(2);
    const minMean=Math.min(...samples.map(s=>s.meanFps));
    await ctx.close();
    return {id:sc.id, url:sc.url, viewport:sc.viewport, dpr:sc.dpr, device:sc.device, renderer:info.renderer, vendor:info.vendor, coarse:info.coarse, coverMs, firstFrameMs, rideMs, paints:info.paints, samples, avgMeanFps:avgMean, minMeanFps:minMean, moveSample, afterMove, afterStats, afterState, finalStats, pageErrors:errs.slice(0,10)};
  } finally { await browser.close(); }
}
const startedAt=new Date().toISOString(); const results=[]; for(const sc of scenarios){ console.log('running',sc.id); results.push(await runScenario(sc)); console.log('done',sc.id); }
const html=await fs.readFile('dist/index.html','utf8'); const jsRef=html.match(/assets\/index-[^"']+\.js/)?.[0]||''; const jsBuf=jsRef?await fs.readFile('dist/'+jsRef):Buffer.alloc(0); const buildInfo={indexHtmlSha256:crypto.createHash('sha256').update(html).digest('hex'), indexHtmlBytes:Buffer.byteLength(html), js:jsRef, jsBytes:jsBuf.length, jsSha256:crypto.createHash('sha256').update(jsBuf).digest('hex')};
const out={build:buildInfo,schemaVersion:1,kind:'bike-moscow-gpu-benchmark',startedAt,measuredAt:new Date().toISOString(),environment:{host:osModule.hostname(),platform:process.platform,arch:process.arch,cpu:osModule.cpus()[0]?.model,logicalCpus:osModule.cpus().length,memoryGB:Math.round(osModule.totalmem()/1073741824),node:process.version,chrome:await (async()=>{const b=await chromium.launch({executablePath:EXE,headless:true,args});const v=b.version();await b.close();return v;})(),headless:true},scenarios:results,notes:['Hardware WebGL exposed via ANGLE Metal (Apple M2). No --use-angle=swiftshader flags.','3 x 10s rAF windows after 1.2s settle following landing; mobile-emulated scenario hasTouch/isMobile (sets COARSE/LOW_QUALITY automatically).','Not a real phone test. Limits: DPR cap 1 in low quality.']};
await fs.mkdir('data/benchmarks',{recursive:true}); await fs.writeFile('data/benchmarks/gpu-run.json',JSON.stringify(out,null,2));
for(const r of results) console.log(r.id, 'renderer='+r.renderer, 'cover='+r.coverMs, 'ride='+r.rideMs, 'avgMean='+r.avgMeanFps, 'minMean='+r.minMeanFps, 'stats='+JSON.stringify({calls:r.afterStats.rendererCalls,tris:r.afterStats.rendererTriangles,loaded:r.afterStats.loaded,pixelRatio:r.afterStats.pixelRatio,fps:r.afterStats.fps}));
