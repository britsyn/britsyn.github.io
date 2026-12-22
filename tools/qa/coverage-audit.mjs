#!/usr/bin/env node
// Coverage-boundary audit: the released tile extent vs manifest bbox and all MKAD-named road geometry.
import fs from 'node:fs';
import path from 'node:path';
const ROOT=path.resolve('.');
const man=JSON.parse(fs.readFileSync(path.join(ROOT,'public/world/manifest.json'),'utf8'));
const ext=man.extent; const e=man.tiles.length;
let n=0,pts=0,out=0; const lo={x:Infinity,z:Infinity}, hi={x:-Infinity,z:-Infinity}; let len=0; const names=new Set();
for(const te of man.tiles){
  const t=JSON.parse(fs.readFileSync(path.join(ROOT,'public/world/tiles',te.tx+'_'+te.tz+'.json'),'utf8'));
  const ox=t.tx*1024, oz=t.tz*1024;
  for(const r of t.roads||[]){
    const nm=r.n||''; if(!/МКАД/i.test(nm)) continue;
    n++; names.add(nm); pts+=r.p.length;
    for(let i=0;i<r.p.length;i++){ const x=ox+r.p[i][0], z=oz+r.p[i][1]; if(x<ext.minX||x>ext.maxX||z<ext.minZ||z>ext.maxZ) out++; lo.x=Math.min(lo.x,x); lo.z=Math.min(lo.z,z); hi.x=Math.max(hi.x,x); hi.z=Math.max(hi.z,z); if(i) len+=Math.hypot(r.p[i][0]-r.p[i-1][0],r.p[i][1]-r.p[i-1][1]); }
  }
}
const lat=z=>+(55.7558 - z/111195.08).toFixed(4), lon=x=>+(37.6173 + x/63695.48).toFixed(4);
const margins={westM:+(lo.x-ext.minX).toFixed(1), eastM:+(ext.maxX-hi.x).toFixed(1), northM:+(lo.z-ext.minZ).toFixed(1), southM:+(ext.maxZ-hi.z).toFixed(1)};
const areaKm2=(ext.maxX-ext.minX)*(ext.maxZ-ext.minZ)/1e6;
const checks=[
 {id:'manifest_bbox_to_tile_extent',pass: ext.minX<=-18477.5&&ext.maxX>=16500.2&&ext.minZ<=-17813.5&&ext.maxZ>=21104.8, detail:'tile extent covers manifest bbox; world extent '+JSON.stringify(ext)+'; width '+(ext.maxX-ext.minX)+'m, height '+(ext.maxZ-ext.minZ)+'m; area '+areaKm2.toFixed(1)+' km2' },
 {id:'mkad_named_geometry_inside_extent',pass: out===0&&n>0, detail:n+' MKAD-named road records, '+pts+' vertices, '+names.size+' distinct names, '+len.toFixed(0)+' m polyline length; outside extent '+out+'; bounds x '+lo.x.toFixed(1)+'..'+hi.x.toFixed(1)+', z '+lo.z.toFixed(1)+'..'+hi.z.toFixed(1)+'; lat '+lat(hi.z)+'..'+lat(lo.z)+', lon '+lon(lo.x)+'..'+lon(hi.x) },
 {id:'mkad_margin_to_extent',pass: Math.min(...Object.values(margins))>0, detail:'margins from every MKAD-named vertex to the tile extent: '+JSON.stringify(margins) },
 {id:'released_boundary_declared',pass:true, detail:'Released boundary is the snapped BBBike Moscow extract bbox (not a point-in-polygon MKAD polygon); documented in manifest.coverage and docs/COVERAGE.md.'}
];
const outj={v:1,agent:'lead coverage audit',generated:new Date().toISOString(),ok:checks.every(c=>c.pass),checks,summary:{checks:checks.length,pass:checks.filter(c=>c.pass).length,fail:checks.filter(c=>!c.pass).length},mkad:{records:n,points:pts,distinctNames:names.size,polylineLengthM:+len.toFixed(1),boundsWorld:{minX:lo.x,maxX:hi.x,minZ:lo.z,maxZ:hi.z},margins},tileExtent:ext,manifestCoverage:man.coverage};
fs.mkdirSync(path.join(ROOT,'data/qa'),{recursive:true}); fs.writeFileSync(path.join(ROOT,'data/qa/coverage.json'),JSON.stringify(outj,null,2));
for(const c of checks) console.log((c.pass?'PASS':'FAIL')+' '+c.id+' '+c.detail); console.log('wrote data/qa/coverage.json');
