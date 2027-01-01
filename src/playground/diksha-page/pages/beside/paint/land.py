"""The ranges, the hill and the mist, each a layer: land.py far <Terracotta watercolor mountain divider.png> | hill | mists"""
from brush import *
import sys
W,H=2880,1620
PAPER=hexc('#fef2dc'); BARK=hexc('#33201a')
yy,xx=np.mgrid[:H,:W].astype(np.float32)
def wr(n,s): cv2.imwrite(n,cv2.cvtColor(np.clip(s,0,255).astype(np.uint8),cv2.COLOR_RGBA2BGRA))
def far():
    src=cv2.cvtColor(cv2.imread(sys.argv[2]),cv2.COLOR_BGR2RGB).astype(np.float32); h,w=src.shape[:2]
    top=int(H*.40); k=1.42; m=cv2.resize(src,(int(W*1.06),int(W*1.06*h/w*k/1.3)),interpolation=cv2.INTER_LANCZOS4)
    out=np.ones((H,W,3),np.float32)*src[6:20].mean((0,1)); ox=int(W*.0); hh=min(m.shape[0],H-top+40); out[top-40:top-40+hh]=m[:hh,ox:ox+W]
    sky=src[6:20].mean((0,1)); a=np.clip((yy-(top-40))/170,0,1)
    # only what is painted: the sky's own paper is left out, so that the page's shows
    d=np.abs(out-sky).max(2); a=np.clip((cv2.GaussianBlur(d,(0,0),2)-3)/16,0,1)*np.clip((yy-top+40)/60,0,1); a=np.maximum(a,np.clip((yy-H*.60)/60,0,1))
    # the colour of a thin wash on paper c = p(1-a)+x a  ->  x
    x=np.where(a[...,None]>.05,(out-PAPER*(1-a[...,None]))/np.maximum(a[...,None],.05),out); wr('far.png',np.dstack([x,a*255]))
def crest(x,a):  # a hill that carries the two: three slopes, each its own line
    u=x/W
    return {0:1352-95*np.exp(-((u-.66)/.27)**2)+70*np.clip(u-.72,0,1)-40*np.clip(.3-u,0,1),
            1:1420-72*np.sin(u*2.6+.35)+150*np.clip(.36-u,0,1)*0+70*(u-.5)**2*2,
            2:1560-150*np.clip(.42-u,0,1)-100*np.clip(u-.62,0,1)*1.3}[a]+7*np.sin(x/170+a*2)+4*np.sin(x/67+a)
def hill():
    C=np.zeros((H,W,3),np.float32); A=np.zeros((H,W),np.float32)
    cols=[(hexc('#c9683a'),hexc('#8a3a22')),(hexc('#a04a2a'),hexc('#5c281a')),(hexc('#6d3120'),BARK)]
    for i,(li,da) in enumerate(cols):
        c=crest(xx,i)+5*noise(H,W,90,90,30+i)+1.6*noise(H,W,12,12,40+i); d=yy-c
        m=np.clip(d/2.6+.5,0,1)
        sl=cv2.remap(noise(H,W,460,40,50+i,4),xx,np.mod(d*1.0+700+.10*(xx-W*.6),H),cv2.INTER_LINEAR); n1=noise(H,W,300,120,60+i); gr=noise(H,W,2.6,2.6,70+i,2); br=noise(H,W,60,7,80+i)
        g=np.clip(d/(190 if i<2 else 120),0,1)
        t=np.clip(.10+.62*g+.13*sl+.10*n1+.05*br+.03*gr+.30*np.exp(-np.clip(d,0,None)/5),0,1)[...,None]
        # where the light lies along the crest
        l=np.exp(-np.clip(d-6,0,None)/26)*np.clip(.5+.5*n1,0,1)[...]*(.5 if i<2 else .25); col=li*(1-t)+da*t; col=col*(1-l[...,None]*.5)+hexc('#eea262')*l[...,None]*.5
        C=C*(1-m[...,None])+col*m[...,None]; A=np.maximum(A,m)
    # the way they have come: a pale wash winding up from the foot to where they stand
    P=[(1010,1640,300),(1190,1560,230),(1420,1500,150),(1560,1448,104),(1600,1404,74),(1660,1366,54),(1740,1330,40)]
    Q=spline(P,n=40); w=np.interp(np.linspace(0,1,len(Q)),np.linspace(0,1,len(P)),[p[2] for p in P])
    dist=np.full((H,W),9.,np.float32)
    # across the slope: how far from the middle of the way each point of a row is, in half widths of it
    ys=np.arange(H); o=np.argsort(Q[:,1]); cx=np.interp(ys,Q[o,1],Q[o,0]); ww=np.interp(ys,Q[o,1],w[o]); dist=np.abs(xx-cx[:,None]+14*noise(H,W,90,16,92))/(ww[:,None]*.5)
    M=np.clip(1.25-dist,0,1); M=M*M*(3-2*M)*np.clip(.72+.16*noise(H,W,120,14,91)+.08*noise(H,W,5,4,93),0,1)
    M=M*np.clip((1600-yy)/170,0,1)*np.clip((yy-1322)/30,0,1)*A*.42; C=C*(1-M[...,None])+hexc('#f3b988')*M[...,None]
    # grass where it grows: soft tufts, a few blades each, fewer than one thinks
    r=np.random.default_rng(8); G=np.zeros((H,W),np.uint8)
    def tuft(x,y,L,n,dark):
        for _ in range(n):
            x0=x+r.normal(0,L*.45); dx=(x0-x)*.5+r.normal(L*.12,L*.18); l=L*r.uniform(.45,1)
            q=np.array([(x0,y+3),(x0+dx*.25,y-l*.55),(x0+dx,y-l)],np.float32); q=spline(q,n=6)
            cv2.polylines(G,[np.round(q*16).astype(np.int32)],False,int(dark*r.uniform(.5,1)),1 if r.random()<.6 else 2,cv2.LINE_AA,4)
    for i,nn in ((0,70),(1,46),(2,30)):
        for _ in range(nn):
            x=r.uniform(0,W); y=crest(np.float32(x),i)+r.uniform(2,8+30*i); tuft(x,y,r.uniform(9,19)*(1+.55*i),r.integers(4,10),[120,120,110][i])
    G=cv2.GaussianBlur(G.astype(np.float32)/255,(0,0),1.1); near=np.clip((yy-1390)/150,0,1)[...,None]; gc=hexc('#8a4226')*(1-near)+hexc('#4a2216')*near
    C=np.where(A[...,None]>.01,C,gc); C=C*(1-G[...,None])+gc*G[...,None]; A=np.maximum(A,G)
    # its foot is the earth of what follows
    e=np.clip((yy-(H-210))/200,0,1); e=(e*e*(3-2*e))[...,None]; C=C*(1-e)+BARK*e
    wr('hill.png',np.dstack([C,A*255]))
def fbm(h,w,seed,sx,sy,warp=60):
    a=noise(h,w,sx,sy,seed,5); Y,X=np.mgrid[:h,:w].astype(np.float32)
    return cv2.remap(a,X+warp*noise(h,w,sx*.6,sy,seed+1),Y+warp*.45*noise(h,w,sx*.6,sy,seed+2),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT)
def mists():
    h,w=900,1600; Y,X=np.mgrid[:h,:w].astype(np.float32); v=Y/h; u=X/w; S=lambda x:np.clip(x,0,1)**2*(3-2*np.clip(x,0,1))
    col=hexc('#fff6e6'); 
    def out(n,a): 
        a=cv2.GaussianBlur(a,(0,0),2); wr(n,np.dstack([np.ones((h,w,3),np.float32)*col,np.clip(a,0,1)*255])); return a
    f1=fbm(h,w,5,420,90); f2=fbm(h,w,15,260,70); f3=fbm(h,w,25,340,80)
    rise=S((v-.415+.012*f2)/.115)
    out('mist-far.png',rise*np.clip(.90+.16*f1,0,1))                                     # lies before the ranges, lets a peak out
    out('mist-mid.png',S((v-.50+.03*f2)/.16)*S(.58+.42*f2)*S((1.0-v)/.1))                 # banks that go one after another
    out('mist-low.png',np.exp(-((v-.775-.02*f3)/.085)**2)*S(.72+.30*f3))                  # in the valley, behind the hill
    out('mist-near.png',np.exp(-((v-.835-.012*f1)/.042)**2)*S(.50+.42*f3)*S((.93-v)/.06))                 # over the hill
if __name__=='__main__':
    {'far':far,'hill':hill,'mists':mists}[sys.argv[1]]()
