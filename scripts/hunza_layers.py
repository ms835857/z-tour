"""Reproject the licensed Copernicus inputs for a local Mapbox GL overlay.
Usage: python3 scripts/hunza_layers.py TCI.tif N36_E074.tif
"""
import json, math, sys
from pathlib import Path
import rasterio
from rasterio.warp import reproject, transform_bounds, Resampling
from rasterio.transform import from_bounds
from PIL import Image
import numpy as np

output=Path('public/hunza')
output.mkdir(exist_ok=True, parents=True)
bounds=(74.53,36.21,74.99,36.57)
west,south,east,north=bounds
edge=math.pi*6378137
def sample(dataset,box,w,h):
    data=np.zeros((dataset.count,h,w),dtype='float32' if dataset.count==1 else 'uint8')
    for i in range(dataset.count):
        reproject(rasterio.band(dataset,i+1),data[i],dst_transform=from_bounds(*box,w,h),
                  dst_crs='EPSG:3857',resampling=Resampling.bilinear,num_threads=1,warp_mem_limit=32)
    return data
with rasterio.open(sys.argv[1]) as src:
    box=transform_bounds('EPSG:4326','EPSG:3857',*bounds)
    # ~10 m ground resolution. Four quadrants keep each upload below 4096px.
    tiles=[]
    for i in range(2):
        for j in range(2):
            x0,y0=box[0]+i*(box[2]-box[0])/2,box[1]+j*(box[3]-box[1])/2
            part=(x0,y0,x0+(box[2]-box[0])/2,y0+(box[3]-box[1])/2)
            a,b,c,d=transform_bounds('EPSG:3857','EPSG:4326',*part)
            name=f'sentinel-{i}{j}.webp'
            rgb=sample(src,part,2048,2000)
            Image.fromarray(rgb.transpose(1,2,0)).save(output/name,quality=86)
            tiles.append(dict(name=name,coordinates=[[a,d],[c,d],[c,b],[a,b]]))
    Path('src/journey/imagery.json').write_text(json.dumps(dict(bounds=bounds,tiles=tiles)))
with rasterio.open(sys.argv[2]) as dem:
    for z in range(8,12):
        side=2*edge/(2**z)
        for x in range(int((box[0]+edge)/side),1+int((box[2]+edge)/side)):
            for y in range(int((edge-box[3])/side),1+int((edge-box[1])/side)):
                x0,y1=x*side-edge,edge-y*side
                height=sample(dem,(x0,y1-side,x0+side,y1),512,512)[0]
                # Pad the raster past its true extent to prevent steep edges.
                valid=np.argwhere(height>0)
                if valid.size:
                    top,left=valid.min(axis=0)
                    bottom,right=valid.max(axis=0)
                    height=np.pad(height[top:bottom+1,left:right+1],[(top,511-bottom),(left,511-right)],mode='edge')
                value=np.rint((height+10000)*10).astype('uint32')
                pixels=np.stack([value>>16,value>>8,value],axis=-1).astype('uint8')
                folder=output/'heights'/str(z)/str(x)
                folder.mkdir(parents=True,exist_ok=True)
                Image.fromarray(pixels).save(folder/(str(y)+'.png'))
