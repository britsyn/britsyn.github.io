import { chromium } from 'playwright-core';
const exe='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
async function probe(name, args, headless){ let browser; try { browser=await chromium.launch({executablePath:exe,headless,args}); const p=await browser.newPage(); await p.goto('data:text/html,<canvas id=c></canvas>'); const r=await p.evaluate(()=>{const gl=document.querySelector('#c').getContext('webgl2'); if(!gl)return {no:true}; const e=gl.getExtension('WEBGL_debug_renderer_info'); return {renderer:e?gl.getParameter(e.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER),vendor:e?gl.getParameter(e.UNMASKED_VENDOR_WEBGL):gl.getParameter(gl.VENDOR)};}); console.log(name,JSON.stringify(r)); } catch(e){ console.log(name,'ERR',String(e).slice(0,500)); } finally { if(browser) await browser.close(); } }
await probe('default-headless', ['--no-sandbox','--enable-webgl','--ignore-gpu-blocklist'], true);
await probe('metal-headless', ['--no-sandbox','--enable-webgl','--ignore-gpu-blocklist','--enable-gpu','--use-angle=metal'], true);
await probe('metal-headed', ['--no-sandbox','--enable-webgl','--ignore-gpu-blocklist','--enable-gpu','--use-angle=metal'], false);
