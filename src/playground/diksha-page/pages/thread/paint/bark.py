"""The tree of the Diksha page in watercolour: washes laid over one another on paper, light from the right. No photograph goes into it.
   `python bark.py` (numpy, opencv) paints bark.webp, foot.webp and bark-near.webp here; they go one folder up. Its outline is in windings.js too (treeAt, nearAt)."""
import numpy as np, cv2
K=1.7                       # picture px to one of the page
def noise(r,H,W,sy,sx,wrap=True):
    """soft noise, sy/sx px large, mean 0, deviation 1; repeats at its edges"""
    n=np.fft.rfft2(r.standard_normal((H,W)))
    fy=np.fft.fftfreq(H)[:,None]; fx=np.fft.rfftfreq(W)[None]
    n*=np.exp(-2*np.pi**2*((fy*sy)**2+(fx*sx)**2)); n=np.fft.irfft2(n,(H,W)); return ((n-n.mean())/n.std()).astype(np.float32)
def sm(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def rgb(h): return np.array([int(h[i:i+2],16) for i in (5,3,1)],np.float32)/255
def shape(y,P,C,R):
    t=2*np.pi*y/P
    return C+7*np.sin(t+.6)+4*np.sin(2*t+2), R*(1+.035*np.sin(t+4)+.018*np.sin(3*t+1))
def paint(seed,W,H,mid,rad,big=1.0,wrap=True):
    r=np.random.default_rng(seed); yy,xx=np.mgrid[:H,:W].astype(np.float32)
    k=K*big
    wob=lambda s,a:a*K*noise(r,H,1,s*k,1)        # the outline, drawn by hand
    le=mid-rad+wob(26,1.5)+wob(6,.5); re=mid+rad+wob(30,1.5)+wob(7,.5)
    u=(xx-mid)/rad; uc=np.clip(u,-1,1)
    # the marks follow the bark: long, leaning a little, wandering
    wx=noise(r,H,W,120*k,60*k)*9*k; lean=.05
    def grain(sy,sx):
        n=noise(r,H,W,sy*k,sx*k)
        return cv2.remap(n,(xx+wx)%(W-1),yy,cv2.INTER_LINEAR,borderMode=cv2.BORDER_WRAP)
    lit=np.cos(np.arcsin(uc)-.62)                 # 1 where the light falls, at the right of the middle
    dark=1-np.clip(lit,0,1)                       # 0..1
    g1=grain(170,15); g2=grain(80,7); g3=grain(120,10); g4=grain(50,4); hair=grain(26,1.5); hair2=grain(40,2.4); cloud=noise(r,H,W,120*k,44*k)
    inside=np.clip((xx-le)/1.6+.5,0,1)*np.clip((re-xx)/1.6+.5,0,1)
    # where the brush runs dry the paper comes through: all along the light side, and here and there at the other
    dry=.8*hair+.6*hair2+.5*g2; open_=1.5*sm(.66,1.04,u)+.9*sm(-.80,-1.06,u)*sm(-.2,1.2,cloud)
    body=inside*(1-sm(.95,1.5,open_+.30*dry))
    out=np.ones((H,W,3),np.float32); paper=.6*noise(r,H,W,1.0,1.0)+.6*noise(r,H,W,3,3)
    def wash(m,c,s,rim=.30,g=.07):
        """one glaze of colour c; its pigment gathers at its edge"""
        nonlocal out
        m=np.clip(m,0,1)*inside; edge=np.clip(m-cv2.GaussianBlur(m,(0,0),2.6*K),0,1)
        a=np.clip(m*s*(1+rim*edge*2)*(1+g*paper),0,1)[...,None]; out*=1-a*(1-c)
    soft=lambda v,t,w:sm(t-w,t+w,v)
    rag=.05*hair+.05*hair2
    wash(body*(.80+.16*np.clip(cloud,-1.5,1.5)),rgb('#e3c596'),.85)                        # the ground, warm and thin
    wash(np.clip(dark*1.15-.06+.05*g1,0,1)**1.1*body,rgb('#c9ab7c'),.9,0)                  # and it turns away from the light, slowly
    wash(soft(dark*1.25+.22*g1+.14*cloud+rag,.46,.16)*body,rgb('#dac096'),.75)              # wet in wet
    wash(soft(dark*1.25+.20*g3+.07*g2+rag*1.4,.74,.07)*body,rgb('#c9b28b'),.80)
    wash(soft(dark*1.20+.24*g1+.10*g4+rag*1.6,.90,.05),rgb('#b9a68c'),.68)                  # shade, cooler
    wash(soft(dark*1.10+.22*g2+.18*cloud+rag*1.6,1.10,.06),rgb('#b3a290'),.55)
    wash(soft(dark*.9+.34*noise(r,H,W,90*k,20*k)+.10*g2+rag*2,.98,.10),rgb('#b9bd98'),.62)     # a breath of moss, the valley's green
    # the furrows: long, tapering, dry at their ends
    f=soft(g3*.55+g4*.38+.62*dark+rag*3.2,1.25,.10)*(.35+.65*soft(cloud,-.2,.6)); wash(f,rgb('#a38a68'),.72,.1)
    f=soft(g2*.66+g4*.42+.45*dark+rag*3.4,1.78,.10); wash(f,rgb('#8a6f52'),.70,.1)
    f=soft(g4*.8+g1*.4+.3*dark+rag*3,2.30,.08); wash(f,rgb('#75593f'),.70,.1)
    return out
def ends(r,H,W,y,at,run,streak=1.0):
    """how much is left of it where the brush leaves the paper: 1 before `at`, 0 after at+run; long soft streaks (px of the picture)"""
    n=noise(r,H,W,120*K*streak,20*K*streak)*.12+noise(r,H,W,80*K*streak,4*K*streak)*.07+noise(r,H,W,70*K,60*K)*.06
    t=(y-at)/run; return 1-sm(0,1,t+n*np.clip(t*4+.3,0,1)*np.clip((1-t)*3,0,1))**.8
def save(n,o,q): cv2.imwrite(n,np.clip(o*255,0,255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,q])
if __name__=='__main__':
    P,w,C,R=1280,380,190,150; H,W=int(P*K),int(w*K); y=(np.arange(H,dtype=np.float32)/K)[:,None]
    m,rd=shape(y,P,C,R); o=paint(5,W,H,m*K,rd*K)
    save('bark.webp',o,74)
    # where the tree ends: the pigment thins, as with more and more water
    FH=440; h=int(FH*K); r=np.random.default_rng(3); yy=np.mgrid[:h,:W][0].astype(np.float32)
    f=np.clip(o[:h],.02,1)**ends(r,h,W,yy,50*K,(FH-60)*K)[...,None]; save('foot.webp',f,74)
    # the same tree from near, for the end of the page
    wN,hN,CN,RN=620,760,310,205; H,W=int(hN*K),int(wN*K); y=(np.arange(H,dtype=np.float32)/K)[:,None]
    m=CN+6*np.sin(y/hN*4.2+.4); rd=RN*(1+.03*np.sin(y/hN*3.4+1)); o=paint(21,W,H,m*K,rd*K,big=1.45)
    yy=np.mgrid[:H,:W][0].astype(np.float32); r=np.random.default_rng(8)
    e=ends(r,H,W,yy,500*K,255*K,1.3)*ends(r,H,W,(H-yy),(hN-215)*K,215*K,1.3)
    o=np.clip(o,.02,1)**e[...,None]; save('bark-near.webp',o,74)
