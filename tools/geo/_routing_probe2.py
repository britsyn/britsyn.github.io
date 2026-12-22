import json, glob, math, time, heapq
from collections import Counter
t0=time.time(); files=glob.glob('public/world/tiles/*.json')
ALLOWED=set([0,1,2,3,4,5,7,8,10])
node_id={}; coords=[]; adj=[]; par=[]; edges=0
def find(x):
 while par[x]!=x: par[x]=par[par[x]]; x=par[x]
 return x
def union(a,b):
 ra,rb=find(a),find(b)
 if ra!=rb: par[rb]=ra
def nid(x,z):
 key=(round(x,1),round(z,1))
 i=node_id.get(key)
 if i is None: i=len(coords); node_id[key]=i; coords.append(key); adj.append([]); par.append(i)
 return i
weights={10:0.8,8:1.1,4:1.25,3:1.45,2:1.7,1:2.0,0:3.5}
for f in files:
 t=json.load(open(f)); ox=t['tx']*1024; oz=t['tz']*1024
 for r in t['roads']:
  if r.get('c',9) not in ALLOWED: continue
  c=r['c']; w=weights.get(c,1.4); p=r['p']
  for a,b in zip(p,p[1:]):
   ia=nid(ox+a[0],oz+a[1]); ib=nid(ox+b[0],oz+b[1])
   if ia==ib: continue
   d=math.hypot(a[0]-b[0],a[1]-b[1]); cost=d*w; adj[ia].append((ib,cost)); adj[ib].append((ia,cost)); union(ia,ib); edges+=1
print('nodes',len(coords),'edges',edges,'time',round(time.time()-t0,1))
comps=Counter(find(i) for i in range(len(coords))); print('components',len(comps),'top',comps.most_common(4))
def w(lat,lon): return ((lon-37.6173)*63695.48, -(lat-55.7558)*111195.08)
# nearest via simple scan
def nearest(x,z):
 best=1e18;bi=-1
 for i,(nx,nz) in enumerate(coords):
  d=(nx-x)**2+(nz-z)**2
  if d<best: best=d;bi=i
 return bi,math.sqrt(best)
def astar(a,b):
 g={a:0}; f=[(0,a)]; prev={}; seen=set(); bx,bz=coords[b]
 while f:
  _,u=heapq.heappop(f)
  if u==b: break
  if u in seen: continue
  seen.add(u); ux,uz=coords[u]
  for v,cost in adj[u]:
   ng=g[u]+cost
   if ng<g.get(v,1e18):
    g[v]=ng; prev[v]=u; vx,vz=coords[v]; heapq.heappush(f,(ng+math.hypot(vx-bx,vz-bz),v))
 return g.get(b),prev
for name,lat,lon in [('VDNKh',55.82628,37.63761),('Gorky',55.7292,37.6008),('MSU',55.70306,37.53056),('Luzhniki',55.71574,37.55377),('Ostankino',55.81972,37.61167)]:
 sx,sz=w(55.75373,37.62076); tx,tz=w(lat,lon); a,da=nearest(sx,sz); b,db=nearest(tx,tz); g,prev=astar(a,b); print(name,'near',round(da,1),round(db,1),'cost',None if g is None else round(g,1),'reachable',g is not None)
 if g is not None:
  path=[]; u=b
  while u!=a: path.append(coords[u]); u=prev[u]
  path.append(coords[a]); print(' path nodes',len(path),'dist',round(sum(math.dist(path[i],path[i+1]) for i in range(len(path)-1)),1))
