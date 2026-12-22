#!/usr/bin/env python3
"""Build a bike-weighted routable graph for BIKE MOSCOW from the generated road tiles.

Output: public/world/routing.json
  nodes: [x_dm, z_dm, ...] world metres ×10 (decimetres), largest connected component only
  offsets/to/cost: CSR adjacency for undirected graph; cost = metres * class weight
"""
import json, glob, math, os, sys, time
from collections import Counter

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
ALLOWED = {0,1,2,3,4,5,7,8,10}
WEIGHTS = {0:3.5, 1:2.0, 2:1.7, 3:1.45, 4:1.25, 5:1.15, 7:1.1, 8:1.1, 10:0.8}

def main():
    t0 = time.time()
    node_index = {}; xs = []; zs = []; adj = []; parent = []
    def find(a):
        while parent[a] != a:
            parent[a] = parent[parent[a]]; a = parent[a]
        return a
    def union(a,b):
        ra, rb = find(a), find(b)
        if ra != rb: parent[rb] = ra
    def nid(x, z):
        key = (round(x,1), round(z,1))
        i = node_index.get(key)
        if i is None:
            i = len(xs); node_index[key] = i; xs.append(key[0]); zs.append(key[1]); adj.append([]); parent.append(i)
        return i
    tile_files = sorted(glob.glob(os.path.join(ROOT,'public/world/tiles/*.json')))
    if not tile_files: raise SystemExit('no tiles')
    for f in tile_files:
        t = json.load(open(f)); ox = t['tx']*1024; oz = t['tz']*1024
        for r in t['roads']:
            c = r.get('c', 9)
            if c not in ALLOWED or len(r.get('p') or []) < 2: continue
            w = WEIGHTS.get(c, 1.5); p = r['p']
            for a, b in zip(p, p[1:]):
                ia = nid(ox+a[0], oz+a[1]); ib = nid(ox+b[0], oz+b[1])
                if ia == ib: continue
                d = math.hypot(a[0]-b[0], a[1]-b[1]); cost = d*w
                adj[ia].append((ib,cost)); adj[ib].append((ia,cost)); union(ia,ib)
    comps = Counter(find(i) for i in range(len(xs)))
    root = comps.most_common(1)[0][0]; keep = [i for i in range(len(xs)) if find(i) == root]
    remap = {old:i for i,old in enumerate(keep)}
    offsets = [0]; to = []; cost = []
    for old in keep:
        for v, c in adj[old]:
            nv = remap.get(v)
            if nv is None: continue
            to.append(nv); cost.append(round(c,2))
        offsets.append(len(to))
    nodes = []
    for old in keep:
        nodes.append(int(round(xs[old]*10))); nodes.append(int(round(zs[old]*10)))
    out = {
        'v': 1, 'generated': time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime()),
        'purpose': 'bike-weighted connected road graph; node coords decimetres; CSR adjacency',
        'nodeCount': len(keep), 'edgeCount': sum(offsets[i+1]-offsets[i] for i in range(len(keep)))//2,
        'coordScale': 10, 'allowedClasses': sorted(ALLOWED), 'classWeights': {str(k):v for k,v in WEIGHTS.items()},
        'nodes': nodes, 'offsets': offsets, 'to': to, 'cost': cost,
        'stats': {'tiles': len(tile_files), 'rawNodes': len(xs), 'components': len(comps), 'largestComponentNodes': len(keep),
                  'droppedDisconnectedNodes': len(xs)-len(keep), 'buildSeconds': round(time.time()-t0,2)}
    }
    outpath = os.path.join(ROOT, 'public/world/routing.json')
    with open(outpath,'w') as fh: json.dump(out, fh, separators=(',',':'))
    print('wrote', outpath, os.path.getsize(outpath), 'bytes', out['stats'])

if __name__ == '__main__': main()
