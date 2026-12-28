"""Create offline georeferenced relief maps. Pass a directory of GLO-90 tiles."""
from pathlib import Path
import sys, json
from PIL import Image
import numpy as np
from scipy.ndimage import map_coordinates
import rasterio

root=Path(__file__).resolve().parents[1]
out=root/'public'/'regions'
out.mkdir(exist_ok=True)
# Centre longitude, latitude, north/south extent in degrees.
regions={
  'pakistan':(73.95,35.11,3.94),
  'kaghan':(73.37,34.28,1.81),
  'babusar':(73.88,35.1,1.24),
  'gilgit':(74.37,35.86,1.62),
  'karimabad':(74.681,36.317,.18),
  'gojal':(74.79,36.39,.325),
  'lake':(74.865,36.354,.18),
}
mosaic=np.empty((4800,4800),dtype='int16')
for n in range(33,37):
    for e in range(72,76):
        with rasterio.open(next(Path(sys.argv[1]).glob(f'*N{n}_00_E0{e}_*.tif'))) as src:
            r,c=(36-n)*1200,(e-72)*1200
            mosaic[r:r+1200,c:c+1200]=src.read(1)
assert mosaic.min()>-1000
# Finer N36 E074 tile covers the close-ups.
with rasterio.open(sys.argv[2]) as src:
    detail=src.read(1)
    assert detail.shape==(3600,3600)
manifest={}
for key,(lon,lat,span) in regions.items():
    width=span/np.cos(np.radians(lat))
    manifest[key]=[lon,lat,width,span]
    def sample(count):
        axis=np.linspace(-.5,.5,count)
        yy,xx=np.meshgrid(1200*(37-lat+axis*span),1200*(lon-72+axis*width),indexing='ij')
        if span<1:
            assert xx.min()>=2400 and xx.max()<3600 and yy.max()<1200
            return map_coordinates(detail,[yy*3,(xx-2400)*3],order=1,output='float32')
        return map_coordinates(mosaic,[yy,xx],order=1,mode='constant',cval=-1,output='float32')
    h=sample(101)
    h.round().astype('<i2').tofile(out/(key+'.bin'))
    dim=1200 if span>1 else 1200 if span>.3 else 720
    h=sample(dim)
    slope_y,slope_x=np.gradient(h,span*111000/dim)
    light=(.7+.52*slope_x+.46*slope_y)/np.sqrt(1+slope_x**2+slope_y**2)
    colors=np.array([[94,132,109],[125,156,131],[191,187,145],[166,145,118],[210,203,180],[248,249,244]])
    color=np.stack([np.interp(h,[0,900,1800,3200,4500,5400],channel) for channel in colors.T],axis=-1)
    color*=np.clip(.65+.49*light,.45,1.1)[:,:,None]
    color[h<0]=[172,198,195]
    Image.fromarray(color.clip(0,255).astype('uint8')).save(out/(key+'.webp'),quality=91 if span<1 else 84)
(root/'src/journey/regions.json').write_text(json.dumps(manifest,indent=2)+'\n')
