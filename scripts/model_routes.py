"""Model the nine sample days from a local Geofabrik Pakistan OSM PBF.

Use only for visualization. Simplified speeds and access, no turn restrictions.
Run from project root with python3 scripts/model_routes.py pakistan.osm.pbf
"""
import osmium, json, sys, heapq, math, subprocess, tempfile
from pathlib import Path
from collections import defaultdict, Counter

def corridors(file):
    roads = osmium.FileProcessor(file, osmium.osm.NODE | osmium.osm.WAY).with_locations().with_filter(osmium.filter.KeyFilter('highway'))
    types = {'motorway','trunk','primary','secondary','tertiary','motorway_link','trunk_link','primary_link','secondary_link','tertiary_link','unclassified','residential','service'}
    for way in roads:
        if not way.is_way() or not way.nodes or not way.nodes[0].location.valid():
            continue
        x, y = way.nodes[0].lon, way.nodes[0].lat
        if not (72.5<x<74.95 and 33.55<y<36.6):
            continue
        t = way.tags
        if t.get('highway') not in types:
            continue
        if y<36 and not (34.885<y<34.92 and 73.62<x<73.67) and t.get('highway') in ('unclassified','residential','service'):
            continue
        yield way.id, dict(t), [(p.ref,p.lon,p.lat) for p in way.nodes if p.location.valid()]

roads = corridors(sys.argv[1])
xy={}
edges=defaultdict(list)
refs={}
speed={'motorway':99,'trunk':69,'primary':55,'secondary':45,'tertiary':28,'residential':15,'unclassified':14,'service':7}
def dist(a,b):
 return math.hypot((a[0]-b[0])*91000,(a[1]-b[1])*111000)
for w,t,node in roads:
 if len(node)<2:continue
 kind=t['highway']
 one=t.get('oneway','yes' if kind=='motorway' or t.get('junction')=='roundabout' else 'no')
 refs[w]=t.get('ref','?')
 if t.get('access') in ('private','no') or t.get('motor_vehicle')=='no':continue
 for i,x,y in node:
  xy[i]=(x,y)
 for (i,x,y),(j,u,v) in zip(node,node[1:]):
  cost=dist((x,y),(u,v))/speed.get(kind,22)
  if one!='-1':edges[i].append((cost,j,w))
  if one not in ('yes','true','1'):edges[j].append((cost,i,w))
def route(sa,sb):
 todo=[(0,sa,None,None)]
 seen={}
 while todo:
  c,n,parent,way=heapq.heappop(todo)
  if n in seen:continue
  seen[n]=(parent,way)
  if n==sb: break
  for a,b,w in edges[n]:
   if b not in seen:heapq.heappush(todo,(c+a,b,n,w))
 if sb not in seen:return []
 r=[]; w=[]
 while n:
  r.append(xy[n])
  n,f=seen[n]
  if f:w.append(refs[f])
 print(Counter(w).most_common(5),round(sum(dist(a,b) for a,b in zip(r,r[1:]))/1000,1),end=' ')
 return r[::-1]
days=json.loads(subprocess.check_output(['node','--input-type=module','-e','import {days} from "./src/itinerary/data.js"; console.log(JSON.stringify(days))']))
pts={}
for day in days:
 for stop in day['stops']:
  key=stop['name']
  if key in pts:continue
  p=(stop['lon'],stop['lat'])
  node=min(xy,key=lambda i:dist(xy[i],p))
  pts[key]=node
  print(key,node,xy[node],round(dist(xy[node],p)))
lines=[];splits=[]
for i,d in enumerate(days):
 stops=[s['name'] for s in d['stops']]

 way=[];fractions=[0]
 for a,b in zip(stops,stops[1:]):
  print(a,b,end=' ')
  r=route(pts[a],pts[b])
  print(len(r))
  if not r:
   raise ValueError(f'No path from {a} to {b}')
  way.extend(r[1:] if way else r)
  fractions.append(len(way)-1)
 lines.append(way)
 splits.append(fractions)

with tempfile.TemporaryDirectory() as workspace:
    paths, stops = [Path(workspace)/name for name in ('lines.json', 'indices.json')]
    paths.write_text(json.dumps(lines))
    stops.write_text(json.dumps(splits))
    subprocess.run([sys.executable, 'scripts/compact_routes.py', paths, stops], check=True)
