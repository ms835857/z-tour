"""Build a bounded local preview at each catalog anchor from public Mapzen Terrain Tiles.
Run from z-tour with numpy, Pillow and a scratch directory argument.
"""
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import io,json,math,sys,time,urllib.request
import numpy as np
from PIL import Image

cache=Path(sys.argv[1])
cache.mkdir(exist_ok=True)
places=json.loads(Path('src/catalog/places.json').read_text())
out=Path('public/regions/places')
out.mkdir(exist_ok=True)
def xy(lat,lon,z):
    return (lon+180)*2**z/360,(1-np.arcsinh(np.tan(np.radians(lat)))/np.pi)*2**(z-1)
def patch(lat,lon,span,z):
    w=span/math.cos(math.radians(lat))
    x,y=xy(lat+span/2,lon-w/2,z)
    b,c=xy(lat-span/2,lon+w/2,z)
    return [(z,i,j) for i in range(int(x),int(b)+1) for j in range(int(y),int(c)+1)]
def file(tile):
    return cache/('%s-%s-%s.png'%tile)
def fetch(tile):
    if file(tile).is_file(): return
    url='https://s3.amazonaws.com/elevation-tiles-prod/terrarium/%d/%d/%d.png'%tile
    for attempt in range(3):
        try:
            with urllib.request.urlopen(url,timeout=25) as r:
                data=r.read()
                Image.open(io.BytesIO(data)).verify()
                file(tile).write_bytes(data)
                file(tile).with_suffix('.txt').write_text(r.headers.get('x-amz-meta-x-imagery-sources',''))
            return
        except OSError:
            if attempt==2:raise
            time.sleep(2)
areas={key:(lat,lon,.64,9) for key,(lat,lon) in places.items()}
areas['overview']=(30.5,69,17,6)
tiles={t for area in areas.values() for t in patch(*area)}
print(len(tiles),'tiles',flush=True)
with ThreadPoolExecutor(5) as pool:list(pool.map(fetch,sorted(tiles)))
for name,(lat,lon,span,z) in areas.items():
    n=512 if z==9 else 1024
    w=span/math.cos(math.radians(lat))
    coords=patch(lat,lon,span,z)
    _,left,top=coords[0]
    _,right,bottom=coords[-1]
    data=np.zeros(((bottom-top+1)*256,(right-left+1)*256),dtype='float32')
    for t in coords:
        _,i,j=t
        col,row=(i-left)*256,(j-top)*256
        rgb=np.array(Image.open(file(t)).convert('RGB'),dtype='float32')
        data[row:row+256,col:col+256]=rgb[:,:,0]*256+rgb[:,:,1]+rgb[:,:,2]/256-32768
    def sample(size):
        u=np.linspace(-.5,.5,size)
        x,y=xy(lat-span*u,lon+w*u,z)
        x=np.clip((x-left)*256-.5,0,data.shape[1]-1.001)
        y=np.clip((y-top)*256-.5,0,data.shape[0]-1.001)
        i,j=x.astype(int),y.astype(int)
        rows=data[:,i]*(1-x+i)+data[:,i+1]*(x-i)
        return rows[j]*(1-y+j)[:,None]+rows[j+1]*(y-j)[:,None]
    sample(101).round().astype('<i2').tofile(out/(name+'.bin'))
    h=sample(n)
    dy,dx=np.gradient(h,span*111200/n)
    light=(.7+.63*dx+.53*dy)/np.sqrt(1+dx**2+dy**2)
    colors=np.array([[44,98,96],[80,134,105],[133,157,118],[185,164,127],[147,128,113],[224,219,196],[253,254,249]])
    rgb=np.stack([np.interp(h,[0,120,500,1400,3000,4300,5400],c) for c in colors.T],axis=-1)
    rgb*=np.clip(.56+.62*light,.38,1.14)[:,:,None]
    # Bring out subtle elevation differences on plains without changing the DEM.
    lo,hi=np.percentile(h,[3,97])
    if hi-lo<170 and hi>0:
        u=np.clip((h-lo)/max(hi-lo,12),0,1)
        relief=np.stack([np.interp(u,[0,.33,.67,1],c) for c in np.array([[18,68,88],[39,117,118],[113,157,115],[211,194,135]]).T],axis=-1)
        shade=np.clip(1+10*dx+9*dy,.62,1.22)
        rgb=relief*shade[:,:,None]
    rgb[h<0]=[17,77,98]
    Image.fromarray(rgb.clip(0,255).astype('uint8')).save(out/(name+'.webp'),quality=86)
print('done',len(areas))
