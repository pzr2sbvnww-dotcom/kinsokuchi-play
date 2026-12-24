"""Original, deterministic material data; no third party images.
Skin RG = signed normal XY, B = roughness, A = dermal tint.
Shed atlas left steel/right timber: RGB sRGB albedo, A roughness.
Shed normal atlas RG = signed slope, B = oxide/dirt mask, A = 255.
"""
from pathlib import Path
import numpy as np
from PIL import Image

OUT = Path(__file__).resolve().parents[1] / 'js/rendering/assets'
N = 256
rng = np.random.default_rng(840271)
Y, X = np.mgrid[0:N, 0:N] / N
F = np.fft.fftfreq(N)
FY, FX = np.meshgrid(F, F, indexing='ij')

def noise(sx, sy=None):
    sy = sx if sy is None else sy
    a = np.fft.ifft2(np.fft.fft2(rng.normal(size=(N,N))) *
                     np.exp(-2*np.pi**2*((FX*sx)**2+(FY*sy)**2))).real
    return a / max(a.std(), 1e-8)

def sat(x): return np.clip(x,0,1)
def u8(x): return np.uint8(np.rint(sat(x)*255))
def save(name, a): Image.fromarray(u8(a)).save(OUT/name, optimize=True)
def normal(h, strength):
    dx=(np.roll(h,-1,1)-np.roll(h,1,1))*strength
    dy=(np.roll(h,-1,0)-np.roll(h,1,0))*strength
    den=np.sqrt(1+dx*dx+dy*dy)
    return .5-.5*dx/den,.5-.5*dy/den

# Irregular individual pore depressions, each with differing size/orientation.
pore=np.zeros((N,N))
for _ in range(1050):
    x,y=rng.integers(0,N,2); radx,rady=rng.uniform(.48,1.55,2)
    theta=rng.uniform(0,np.pi); c,s=np.cos(theta),np.sin(theta)
    a=rng.uniform(.26,.95)
    for dy in range(-4,5):
        for dx in range(-4,5):
            r2=((c*dx+s*dy)/radx)**2+((-s*dx+c*dy)/rady)**2
            pore[(y+dy)%N,(x+dx)%N] += a*np.exp(-r2*.9)
fine=noise(.75); medium=noise(2.2); coarse=noise(9)
# Irregular micro-fissures, not a regular crosshatch.
flow=noise(3.4,8); lines=np.exp(-np.abs(flow)*8)*.18
h=-pore*.34+fine*.026+medium*.049-lines
nx,ny=normal(h,1.1)
rough=sat(.57+.065*medium+.06*coarse+.07*pore)
tint=sat(.5+.10*coarse+.049*medium-.065*pore)
save('skin-detail.png',np.stack([nx,ny,rough,tint],-1))

# Weathered zinc has patchy oxidation, broad mottling, vertical water runs;
# corrosion alters both colour and gloss and is rougher than surviving zinc.
coarse=noise(17,21); medium=noise(5,8); fine=noise(.7)
runs=noise(1.6,30); bloom=noise(10,35)
rust=sat((coarse*.52+medium*.28+runs*.24+bloom*.22+.09)*1.04)
rust=rust*rust*(3-2*rust)
zinc=np.array([.46,.48,.465])+(.036*medium+.019*fine+.024*runs)[...,None]
oxide=np.array([.31,.145,.079])+(.042*medium+.018*fine)[...,None]
steel=sat(zinc*(1-rust[...,None])+oxide*rust[...,None])
steelrough=sat(.41+.43*rust+.032*medium+.025*fine)
snx,sny=normal(.16*rust+.024*fine+.023*medium+.013*runs,1.6)

# Timber fibres flow around knots, with split growth rings and dark water marks.
warp=X+.017*noise(10,28)
knots=np.zeros_like(X); knots_color=np.zeros_like(X)
for cx,cy in [(0.19,.23),(.73,.77),(.51,.48)]:
    dx=(X-cx+.5)%1-.5; dy=(Y-cy+.5)%1-.5
    r=np.sqrt((dx/.075)**2+(dy/.20)**2)
    influence=np.exp(-r*r*.4)
    warp+=.033*np.sign(dx)*influence
    knots+=np.cos(r*13)*influence*.14
    knots_color+=np.exp(-r*r*3)*.28
grain=np.sin(warp*2*np.pi*27+noise(3,26)*.7)*.16
fibres=noise(.75,16); bands=noise(3,35); age=noise(16,23)
cracks=np.exp(-np.abs(noise(1.3,24))*8)*sat(noise(12,25)+.25)
wet=sat((age+.55*noise(3,30)-.4)*.5)
val=.50+grain+knots-.18*knots_color-.11*cracks+.065*fibres+.065*bands
wood=np.array([.39,.275,.174])*(.62+val[...,None]*.85)
wood*=1-wet[...,None]*np.array([.38,.32,.25])
woodrough=sat(.84-.17*wet+.036*fibres)
wnx,wny=normal(grain*.16+knots*.11-.075*cracks+.024*fibres,2.1)
one=np.ones_like(X)
save('shed-surfaces.png',np.concatenate([np.dstack([steel,steelrough]),np.dstack([wood,woodrough])],axis=1))
save('shed-normal.png',np.concatenate([np.dstack([snx,sny,rust,one]),np.dstack([wnx,wny,wet,one])],axis=1))
