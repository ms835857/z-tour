"""Offline crop. See docs/prototype/PHASE_1.md for sources and dependencies."""
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy.spatial import Delaunay
from scipy.interpolate import LinearNDInterpolator
import rasterio
from rasterio.warp import reproject, Resampling, transform
from rasterio.transform import from_bounds

root = Path(__file__).resolve().parents[1]
out = root / 'public/hunza'
out.mkdir(exist_ok=True)
dem, rgb, osm, town = sys.argv[1:]
records = json.loads(Path(osm).read_text())
ways = {w['id']:w for w in records['elements'] if w['type']=='way'}
crs = 'EPSG:32643'
cx, cy = [v[0] for v in transform('EPSG:4326', crs, [74.865], [36.354])]
size = 20000

def project(points):
    x,y = transform('EPSG:4326', crs, [p['lon'] for p in points], [p['lat'] for p in points])
    return np.column_stack([np.array(x)-cx, cy-np.array(y)])

def crop(path, dim, bands, dtype, edge=0):
    result = np.zeros((bands,dim,dim), dtype=dtype)
    radius = size/2+edge
    with rasterio.open(path) as src:
        for b in range(bands):
            reproject(rasterio.band(src,b+1), result[b], dst_crs=crs,
                dst_transform=from_bounds(cx-radius,cy-radius,cx+radius,cy+radius,dim,dim),
                resampling=Resampling.bilinear)
    return result

ids=[528811848,659187465,413129716,413129711,400697731,700610141,413129704,
     413129703,413129706,413129705,27230403,348323555,348323554]
points=[]
for i in ids:
    w=ways[i]
    assert w['tags']['ref']=='N-35' and 'tunnel' not in w['tags']
    if points:
        assert points[-1]==w['geometry'][0]
    points.extend(w['geometry'][int(bool(points)):])
xy=project(points).round(1)
distance=np.r_[0,np.cumsum(np.linalg.norm(np.diff(xy,axis=0),axis=1))]
print('route',len(xy),distance[-1],xy[0],xy[-1])
# Keep the original 10 m colour information around the mountains. Allocate
# more texels to the strip with street and footprint data. The mesh uses
# the same piecewise mapping so the road and shoreline stay registered.
xp = [-10000, -1600, 1600, 10000]
zp = [-10000, -4800, 4800, 10000]
u = [0, 580, 1604, 2184]
v = [0, 285, 2845, 3130]
def pixels(coords):
    return np.column_stack([np.interp(coords[:,0],xp,u),np.interp(coords[:,1],zp,v)])

# Precompute hillshade at source scale. Keep the lake flat and preserve shadows
# without washing out snow or bright, sun-facing rock.
heights=crop(dem,801,1,'float32',12.5)[0]
assert heights.min()>1000
photo=crop(rgb,2000,3,'uint8').transpose(1,2,0)
shore=project(ways[60065056]['geometry'])
mask=Image.new('L',(2000,2000))
ImageDraw.Draw(mask).polygon(list(map(tuple,shore/10+1000)),fill=255)
lake=np.asarray(mask)>0
dz,dx=np.gradient(heights,25)
light=(.8+.48*dx+.36*dz)/np.sqrt(1+dx**2+dz**2)
shade=Image.fromarray(light).resize((2000,2000),Image.Resampling.BICUBIC)
color=photo.astype('float32')*.87+18
color*=np.clip(.69+.39*np.asarray(shade),.50,1.04)[:,:,None]
color[lake]=[9,120,136]+photo[lake].astype(float)*.29
base=Image.fromarray(color.clip(0,255).astype('uint8'))
base=base.filter(ImageFilter.UnsharpMask(radius=1.35,percent=105,threshold=3))
atlas=Image.new('RGB',(u[-1],v[-1]))
for i in range(3):
    for j in range(3):
        box=(xp[i]/10+1000,zp[j]/10+1000,xp[i+1]/10+1000,zp[j+1]/10+1000)
        patch=base.resize((u[i+1]-u[i],v[j+1]-v[j]),Image.Resampling.LANCZOS,box=box)
        atlas.paste(patch,(u[i],v[j]))
del photo, color, base
draw=ImageDraw.Draw(atlas,'RGBA')
draw.line(list(map(tuple,pixels(shore))),fill=(147,224,213,160),width=2)
details=json.loads(Path(town).read_text())
for w in sorted(details['elements'],key=lambda w:'building' in w['tags']):
    coords=project(w['geometry'])
    if np.any(np.abs(coords)>10000):
        continue
    pts=pixels(coords)
    tags=w['tags']
    if 'building' in tags:
        if len(pts)<4 or not np.array_equal(pts[0],pts[-1]):
            continue
        # Cartographic outlines and shaded roofs, not measured building heights.
        draw.polygon(list(map(tuple,pts+[1,2])),fill=(23,28,25,158))
        draw.polygon(list(map(tuple,pts)),fill=(222,210,185,220),outline=(78,70,60,180))
    elif tags['highway'] not in ('track','path','trunk'):
        draw.line(list(map(tuple,pts)),fill=(67,58,52,120),width=4)
        draw.line(list(map(tuple,pts)),fill=(226,208,172,205),width=2)
atlas.save(out/'valley.webp', quality=81, method=5)

# Irregular triangulation. Pin vertices along UV break lines and beside the
# actual route. Spend remaining triangles on high-error ridges and gullies.
axis=np.arange(-10000,10001,25)
x,z=np.meshgrid(axis,axis)
xz=np.stack((x,z),axis=-1)
keep=(x%500==0)&(z%500==0)
keep|=((abs(x)==1600)&(z%100==0))|((abs(z)==4800)&(x%100==0))
near=(abs(x)<=4000)&(abs(z)<=6000)
keep|=near&(x%250==0)&(z%250==0)
for px,pz in xy:
    i,j=np.rint((np.array([px,pz])+10000)/25).astype(int)
    keep[j,i]=True
for count in [1500,1300,900]:
    points=xz[keep]
    tin=Delaunay(points)
    interp=LinearNDInterpolator(tin,heights[keep])
    candidates=xz[::2,::2]
    error=np.abs(interp(candidates)-heights[::2,::2])
    error*=np.where(near[::2,::2],1,.38)
    chosen=np.argpartition(error.ravel(),-count)[-count:]
    keep[::2,::2].flat[chosen]=True
points=xz[keep]
tin=Delaunay(points)
# Simplices are counterclockwise in X/Z so flip to face the positive Y axis.
indices=tin.simplices[:,::-1]
ground=heights[keep].round()
assert len(points)<65536
vertices=np.column_stack([points[:,0],ground-2400,points[:,1],pixels(points)])
with (out/'terrain.bin').open('wb') as f:
    np.array([len(points)],dtype='<u4').tofile(f)
    vertices.round().astype('<i2').tofile(f)
    indices.astype('<u2').tofile(f)
# Sample the final mesh along the line, including interpolated road points.
along=np.linspace(0,distance[-1],1201)
roadxz=np.column_stack([np.interp(along,distance,col) for col in xy.T])
profile=LinearNDInterpolator(tin,ground)(roadxz)
assert np.isfinite(profile).all()
data=dict(origin=[74.865,36.354],size=size,ways=ids,
          date=records['osm3s']['timestamp_osm_base'],points=xy.tolist(),
          elevation=profile.round().astype(int).tolist())
(root/'src/journey/road.json').write_text(json.dumps(data,separators=(',',':'))+'\n')
print('terrain vertices',len(vertices),'triangles',len(indices),'atlas',atlas.size)
