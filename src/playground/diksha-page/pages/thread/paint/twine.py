"""A length of the sacred thread (mauli), flat: loose cotton strands lying side by side and over one another, dyed red, with yellow where it was tied off.
   Two rows: as it is in the light, and in the shade. It repeats at its ends.
   `python twine.py` (numpy, opencv) makes twine.webp here; it goes one folder up, where twine.js lays it."""
import numpy as np, cv2
from bark import noise, sm, rgb
S=52; L=64*S; H=int(1.5*S); r=np.random.default_rng(14)   # S: px of its breadth; L: 64 breadths long
def line(sig,a=1): return a*noise(r,1,L,.01,sig*S)[0]
u=np.arange(L,dtype=np.float32); yy=((np.arange(H)+.5-H/2)/S)[:,None]
# where it is dipped in yellow
dips=[]; x=.8
while x<61.5:
    l=r.uniform(.7,1.9); dips.append((x,l)); x+=l+r.uniform(1.7,4.6)
N=7; top=np.full((H,L),-9,np.float32); tone=np.zeros((H,L),np.float32); yel=np.zeros((H,L),np.float32); al=np.zeros((H,L),np.float32)
fat=1+line(5,.05)
for i in range(N):
    c=((i+.5)/N-.5)*.80*fat+line(2.0,.06)+line(.9,.014)+line(6,.045); rad=(.118+.014*r.standard_normal())*(1+line(1.6,.10))
    v=(yy-c)/rad; d=1-v*v; z=.9*np.sqrt(np.clip(d,0,1))+.55*line(3.2)[None]+(.05*i)
    fib=noise(r,H,L,1.1,.42*S)*.055+noise(r,H,L,2.2,1.1*S)*.05
    t=.10+.80*np.clip(d,0,1)**.62*(.84-.20*np.clip(v,-1,1))+fib+.05*line(1.3)[None]
    m=np.zeros((H,L),np.float32); off=r.normal(0,.16); fray=noise(r,H,L,1.0,.30*S)*.17+line(.16,.07)[None]
    for (a,l) in dips:
        if r.random()<.15: continue
        o=off+r.normal(0,.2); k=l*r.uniform(.6,1.15)
        for w in (-64,0,64):
            ends_=.22*v*v; m=np.maximum(m,sm(-.06,.06,(u/S-(a+o+w))+fray-ends_)*sm(-.06,.06,(a+o+k+w)-u/S-fray-ends_))
    inn=np.clip(d*rad*S*.5/1.0,0,1); win=(z>top)&(d>0)
    b=np.where(win,inn,0); tone=tone*(1-b)+t*b; yel=yel*(1-b)+m*b; top=np.where(win&(inn>.5),z,top); al=np.maximum(al,inn)
# round as a whole: less light at its lower edge
tone=tone*(1-.34*sm(.12,.50,yy)-.10*sm(.25,.5,-yy))
def col(stops):
    c=[rgb(h) for h in stops]; t=np.clip(tone,0,1)[...,None]*(len(c)-1); o=c[0]+0*t
    for i in range(len(c)-1): o=o+(c[i+1]-c[i])*np.clip(t-i,0,1)
    return o
def make(red,gold):
    y=yel[...,None]; return col(red)*(1-y)+col(gold)*y
lit=make(['#7c1511','#b81e17','#d92c1e','#ec4a31'],['#a8641a','#dd9a24','#f3bf35','#fbd765'])
dim=make(['#35090c','#5f0f11','#7d1614','#96221b'],['#54300f','#7c4f19','#986a22','#ad8130'])
# hairs that stand off it
def hairs(c,a):
    c=(np.clip(c,0,1)*255).astype(np.uint8).copy(); a=(a*255).astype(np.uint8).copy(); q=np.random.default_rng(4)
    for x in range(20,L-60,23):
        if q.random()<.45: continue
        s=q.choice([-1,1]); l=q.uniform(18,52); x0=x+q.uniform(0,18); y0=H/2+s*S*.40; e=s*S*q.uniform(.08,.22)
        p=np.array([[x0+l*t,y0+e*t*(1.6-.6*t)] for t in np.linspace(0,1,9)]); k=int(q.uniform(70,150))
        m=np.zeros(a.shape,np.uint8); cv2.polylines(m,[np.int32(p*16)],False,k,1,cv2.LINE_AA,4); g=(a<m); c[g]=c[int(H/2)+int(s*S*.3),int(x0)]; a=np.maximum(a,m)
    return np.dstack([c,a])
A=al
# colour bleeds out under the alpha, so that no dark rim is drawn
def bleed(c):
    b=c.astype(np.float32)*A[...,None]; w=cv2.GaussianBlur(A,(0,0),4)[...,None]+1e-4; g=cv2.GaussianBlur(b,(0,0),4)/w; return np.where(A[...,None]>.5,c,g)
out=np.vstack([hairs(bleed(lit),A),hairs(bleed(dim),A)])
cv2.imwrite('twine.webp',out,[cv2.IMWRITE_WEBP_QUALITY,80])
