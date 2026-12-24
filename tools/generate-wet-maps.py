"""Deterministic original packed wet clay and hair-film material maps.
Mud RG normal slope, B retained moisture, A clay pigment.
Hair R strand roughness, G sebum film, B micro colour, A opaque.
No third-party pictures or recordings."""
import numpy as np
from PIL import Image
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]/'js/rendering/assets'
rng=np.random.default_rng(512190)
def noise(n,sx,sy=None):
 sy=sx if sy is None else sy
 f=np.fft.fftfreq(n);fy,fx=np.meshgrid(f,f,indexing='ij')
 a=np.fft.ifft2(np.fft.fft2(rng.normal(size=(n,n)))*np.exp(-2*np.pi**2*((fx*sx)**2+(fy*sy)**2))).real
 return a/max(1e-9,a.std())
def sat(v):return np.clip(v,0,1)
def save(name,a):Image.fromarray(np.uint8(np.rint(sat(a)*255))).save(ROOT/name,optimize=True)
n=512
b=noise(n,25,30);m=noise(n,7,9);f=noise(n,1.5,2.1);r=noise(n,3.5,14)
# Clods and water-saturated depressions, with elongated tire-smear creases.
clod=sat(.47+.21*m+.12*f+.17*r)
wet=sat(.52-.18*b-.14*m+.09*r)
wet=wet*wet*(3-2*wet)
h=.24*clod*(1-.70*wet)+.035*f*(1-.64*wet)+.05*r
dx=(np.roll(h,-1,1)-np.roll(h,1,1))*2.6;dy=(np.roll(h,-1,0)-np.roll(h,1,0))*2.6
den=np.sqrt(1+dx*dx+dy*dy)
pig=sat(.48+.10*b+.15*clod+.045*f-.12*wet)
save('wet-clay.png',np.dstack([.5-.5*dx/den,.5-.5*dy/den,wet,pig]))
n=256;f=noise(n,.9,9);b=noise(n,5,26);film=sat(.53+.18*b+.08*f);rough=sat(.52-.24*film+.075*f)
save('hair-film.png',np.dstack([rough,film,sat(.50+.14*f+.09*b),np.ones_like(film)]))
