import json, glob, math, time, heapq, sys
t0=time.time()
files=glob.glob('public/world/tiles/*.json'); print('files',len(files))
node_id={}; coords=[]; adj=[]; edges=0; par=[]
def find(x):
 while par[x]!=x:
  par[x]=par[par[x]]; x=par[x]
 return x
def union(a,b):
 ra,rb=find(a),find(b)
 if ra!=rb: par[rb]=ra
def nid(x,z):
 key=(round(x,1),round(z,1))
 if key in node_id: return node_id[key]
 i=len(coords); node_id[key]=i; coords.append(key); adj.append([]); par.append(i); return i
weights={10:0.85,11:1.0,9:1.05,8:1.15,7:1.2,5:1.2,6:1.3,4:1.35,3:1.55,2:1.8,1:2.2,0:4.0,12:1.4}
for fi,f in enumerate(files):
 t=json.load(open(f)); ox=t['tx']*1024; oz=t['tz']*1024
 for r in t['roads']:
  c=r.get('c',9); w=weights.get(c,1.5); p=r['p']
  for a,b in zip(p,p[1:]):
   ia=nid(ox+a[0],oz+a[1]); ib=nid(ox+b[0],oz+b[1]);
   if ia==ib: continue
   d=math.hypot(a[0]-b[0],a[1]-b[1]); cost=d*w; adj[ia].append((ib,cost)); adj[ib].append((ia,cost)); union(ia,ib); edges+=1
print('nodes',len(coords),'edges',edges,'time',round(time.time()-t0,1))
from collections import Counter
comps=Counter(find(i) for i in range(len(coords))); print('components',len(comps),'top',comps.most_common(6))
# route test from Red Square to VDNKh approx world coords
import importlib.util
def w(lat,lon): return ((lon-37.6173)*63695.48, -(lat-55.7558)*111195.08)
def nearest(x,z):
 best=1e18; bi=-1
 for i,(nx,nz) in enumerate(coords):
  d=(nx-x)**2+(nz-z)**2
  if d<best: best=d; bi=i
 return bi,math.sqrt(best)
def astar(a,b):
 g={a:0}; f=[(0,a)]; prev={}; seen=set()
 while f:
  _,u=heapq.heappop(f)
  if u==b: break
  if u in seen: continue
  seen.add(u); ux,uz=coords[u]
  for v,cost in adj[u]:
   ng=g[u]+cost
   if ng<g.get(v,1e18):
    g[v]=ng; prev[v]=u; vx,vz=coords[v]; heapq.heappush(f,(ng+math.hypot(vx-bx,vz-bz),v))
 return g.get(b), prev
for (name,lat,lon) in [('VDNKh',55.82628,37.63761),('Gorky',55.7292,37.6008),('MSU',55.70306,37.53056)]:
 sx,sz=w(55.75373,37.62076); tx,tz=w(lat,lon); a,da=nearest(sx,sz); b,db=nearest(tx,tz); g,prev=astar(a,b); print(name,'near',round(da,1),round(db,1),'cost',None if g is None else round(g,1),'reachable',g is not None)
 if g is not None:
  path=[]; u=b
  while u!=a: path.append(coords[u]); u=prev[u]
  path.append(coords[a]); print(' path nodes',len(path),'dist',round(sum(math.dist(path[i],path[i+1]) for i in range(len(path)-1)),1))
