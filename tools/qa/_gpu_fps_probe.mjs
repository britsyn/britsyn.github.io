import { chromium } from 'playwright-core';
const exe='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const browser=await chromium.launch({executablePath:exe,headless:true,args:['--no-sandbox','--enable-webgl','--ignore-gpu-blocklist','--enable-precise-memory-info']});
for (const mode of ['low','default']) {
 const p=await browser.newPage({viewport:{width:1280,height:800},deviceScaleFactor:1});
 const errs=[]; p.on('pageerror',e=>errs.push(e.message));
 const t0=Date.now(); await p.goto('http://127.0.0.1:4173/'+(mode==='low'?'?quality=low':''),{waitUntil:'domcontentloaded'});
 await p.waitForSelector('.cover',{timeout:60000}); const cover=Date.now()-t0;
 const wr=await p.evaluate(()=>{const c=document.getElementById('view');const gl=c.getContext('webgl2');const e=gl.getExtension('WEBGL_debug_renderer_info'); return e?gl.getParameter(e.UNMASKED_RENDERER_WEBGL):'?'});
 await p.click('[data-action=go-start]'); await p.waitForFunction(()=>window.__bikeMoscow.getState().phase==='ride',null,{timeout:60000}); const ride=Date.now()-t0;
 const stats=await p.evaluate(()=>window.__bikeMoscow.getStats());
 const fps=await p.evaluate(()=>new Promise(res=>{let n=0;let s=performance.now();function f(t){n++; if(t-s>=5000) res({n,frames:n,seconds:(t-s)/1000,fps:n/((t-s)/1000)}); else requestAnimationFrame(f)} requestAnimationFrame(f)}));
 const st2=await p.evaluate(()=>window.__bikeMoscow.getState());
 console.log(mode,'coverMs',cover,'rideMs',ride,'renderer',wr,'fps',JSON.stringify(fps),'stats',JSON.stringify(stats),'after',JSON.stringify(st2),'errs',JSON.stringify(errs.slice(0,3)));
 await p.close();
}
await browser.close();