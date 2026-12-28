"""Write the nine ordered paths and their stop indices as 1e-5 degree deltas."""
import json,sys,math
from pathlib import Path
paths,splits=[json.loads(Path(arg).read_text()) for arg in sys.argv[1:]]
def simplify(points,lo,hi,tolerance):
    if hi<=lo+1:return [lo]
    a,b=points[lo]
    dx,dy=points[hi][0]-a,points[hi][1]-b
    def distance(i):
        u,v=points[i][0]-a,points[i][1]-b
        p=max(0,min(1,(u*dx+v*dy)/max(dx*dx+dy*dy,1)))
        return math.hypot(u-p*dx,v-p*dy)
    error,index=max((distance(i),i) for i in range(lo+1,hi))
    if error<tolerance:return [lo]
    return simplify(points,lo,index,tolerance)+simplify(points,index,hi,tolerance)
routes=[]
for path,stops in zip(paths,splits):
    if not path:
        routes.append([[],[0]])
        continue
    points=[(round(x*1e5),round(y*1e5)) for x,y in path]
    keep=[]
    for i,j in zip(stops,stops[1:]):
        keep.extend(simplify(points,i,j,2 if len(path)<4000 else 8))
    keep.append(len(points)-1)
    prev=(0,0)
    data=[]
    for index in keep:
        pt=points[index]
        data.extend([pt[0]-prev[0],pt[1]-prev[1]])
        prev=pt
    routes.append([data,[keep.index(i) for i in stops]])
    print(len(path),len(keep))
Path('src/itinerary/roads.json').write_text(json.dumps(routes,separators=(',',':'))+'\n')
