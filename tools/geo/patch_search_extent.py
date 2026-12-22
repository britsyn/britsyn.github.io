#!/usr/bin/env python3
"""Refill search.json after dropping points outside servable tiles.

We patch only the two out-of-extent street rows; replacements are real road
names from the generated tiles (most frequent names not already indexed).
"""
import json, glob, collections, math, os, sys
ROOT=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sys.path.insert(0, os.path.join(ROOT,'tools/geo'))
from crs import lonlat_to_world, tile_of, world_to_lonlat

def main():
    sp=os.path.join(ROOT,'public/world/search.json'); mp=os.path.join(ROOT,'public/world/manifest.json')
    doc=json.load(open(sp)); man=json.load(open(mp)); valid={(t['tx'],t['tz']) for t in man['tiles']}
    items=doc['items']; bad=[]; good=[]
    for it in items:
        x,z=lonlat_to_world(it['lon'],it['lat']); (tx,tz)=tile_of(x,z)
        (bad if (tx,tz) not in valid else good).append(it)
    if not bad: print('search.json: all items inside servable tiles'); return
    print('removing',len(bad)); [print(' -',it['n'],it['lat'],it['lon']) for it in bad]
    names={it['n'].casefold() for it in good}; ct=collections.Counter(); mid={}
    for f in glob.glob(os.path.join(ROOT,'public/world/tiles/*.json')):
        t=json.load(open(f)); ox=t['tx']*1024; oz=t['tz']*1024
        for r in t.get('roads',[]):
            n=(r.get('n') or '').strip(); p=r.get('p') or []
            if not n or n.casefold() in names or len(p)<2: continue
            ct[n]+=1
            if n not in mid or len(p)>len(mid[n][1]): mid[n]=(t,p)
    need = len(bad)
    for n in [n for n,_ in ct.most_common()]:
        if need == 0: break
        t,p=mid[n]; ox=t['tx']*1024; oz=t['tz']*1024
        ax=sum(q[0] for q in p)/len(p); az=sum(q[1] for q in p)/len(p)
        lat,lon=world_to_lonlat(ox+ax, oz+az)
        it={'n':n,'k':'street','lat':round(float(lat),6),'lon':round(float(lon),6)}
        x,z=lonlat_to_world(it['lon'],it['lat']); ok=tile_of(x,z) in valid and n.casefold() not in names
        if not ok: continue
        good.append(it); names.add(n.casefold()); need -= 1; print(' +',n,it['lat'],it['lon'],'tile',tile_of(x,z))
    if len(good)!=5000: raise SystemExit('expected 5000 slots, got '+str(len(good)))
    doc['items']=good; json.dump(doc,open(sp,'w'),ensure_ascii=False,separators=(',',':'))
    print('search.json now',len(good),'items')

if __name__=='__main__': main()