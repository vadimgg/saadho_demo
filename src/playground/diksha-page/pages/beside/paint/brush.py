"""A small watercolour: shapes as washes with pooled edges, folds as glazes, light lifted out again."""
import cv2, numpy as np
def noise(h,w,sx,sy=None,seed=0,oct=3):
    sy=sy or sx; r=np.random.default_rng(seed); n=np.zeros((h,w),np.float32)
    for k in range(oct):
        f=.5**k; n+=f*cv2.resize(r.standard_normal((max(3,int(h/(sy*f))+2),max(3,int(w/(sx*f))+2))).astype(np.float32),(w,h),interpolation=cv2.INTER_CUBIC)
    return n/(n.std()+1e-6)
def hexc(s): s=s.lstrip('#'); return np.array([int(s[i:i+2],16) for i in (0,2,4)],np.float32)
def spline(P,closed=False,n=14):
    P=np.array([p[:2] for p in P],np.float32); m=len(P); out=[]
    rng=range(m if closed else m-1)
    for i in rng:
        g=(lambda j:P[j%m]) if closed else (lambda j:P[min(max(j,0),m-1)])
        a,b,c,d=g(i-1),g(i),g(i+1),g(i+2)
        for t in np.linspace(0,1,n,endpoint=False):
            out.append(.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    if not closed: out.append(P[-1])
    return np.array(out,np.float32)
class Sheet:
    def __init__(s,w,h,k=2,seed=1):
        s.k=k; s.w,s.h=w*k,h*k; s.C=np.zeros((s.h,s.w,3),np.float32); s.A=np.zeros((s.h,s.w),np.float32); s.seed=seed
    def _wob(s,M,amp,scale):
        s.seed+=7; k=s.k; yy,xx=np.mgrid[:s.h,:s.w].astype(np.float32)
        return cv2.remap(M,xx+amp*k*noise(s.h,s.w,scale*k,seed=s.seed),yy+amp*k*noise(s.h,s.w,scale*k,seed=s.seed+1),cv2.INTER_LINEAR)
    def mask(s,P,wob=1.6,scale=26,soft=.7):
        M=np.zeros((s.h,s.w),np.uint8); cv2.fillPoly(M,[np.round(spline(P,True)*s.k*16).astype(np.int32)],255,cv2.LINE_AA,4)
        M=s._wob(s._wob(M.astype(np.float32)/255,wob*1.5,scale*3.2),wob*.28,9); return cv2.GaussianBlur(M,(0,0),soft*s.k)
    def wash(s,P,light,dark,grad=((0,0),(0,1)),pool=.35,body=.5,var=.2,alpha=.96,wob=1.6,scale=26,soft=.7,lost=0,clip=None,M=None):
        k=s.k; M=s.mask(P,wob,scale,soft) if M is None else M
        if clip is not None: M=M*clip
        s.seed+=11; n1=noise(s.h,s.w,70*k,90*k,s.seed); n2=noise(s.h,s.w,14*k,seed=s.seed+1); gr=noise(s.h,s.w,1.5*k,seed=s.seed+2,oct=2)
        d=cv2.distanceTransform((M>.5).astype(np.uint8),cv2.DIST_L2,5)/k
        ys,xs=np.where(M>.5); y0,y1,x0,x1=ys.min(),ys.max(),xs.min(),xs.max()
        yy,xx=np.mgrid[:s.h,:s.w].astype(np.float32); u=(xx-x0)/(x1-x0); v=(yy-y0)/(y1-y0)
        (ax,ay),(bx,by)=grad; L=(bx-ax)**2+(by-ay)**2; g=np.clip(((u-ax)*(bx-ax)+(v-ay)*(by-ay))/L,0,1)
        t=body*.35+g*.5+var*n1+.07*n2+.035*gr+pool*np.exp(-d/3.2)*(.65+.35*n2)
        t=np.clip(t,0,1)[...,None]; col=light*(1-t)+dark*t
        a=M*alpha*np.clip(1-lost*np.clip(n1+.2,0,1.5),0,1)
        s.over(col,a); return M
    def over(s,col,a):
        A=a[...,None]; o=A+s.A[...,None]*(1-A); s.C=np.where(o>1e-4,(col*A+s.C*s.A[...,None]*(1-A))/np.maximum(o,1e-4),s.C); s.A=o[...,0]
    def stroke_mask(s,P,hard=0,soft=5):
        """P: (x,y,width) along the stroke; hard side is the left of its way, the other runs out softly."""
        k=s.k; Q=spline(P); wd=np.interp(np.linspace(0,1,len(Q)),np.linspace(0,1,len(P)),[p[2] for p in P])
        T=np.gradient(Q,axis=0); T/=np.linalg.norm(T,axis=1)[:,None]+1e-6; N=np.stack([T[:,1],-T[:,0]],1); wd=wd*np.sin(np.linspace(.06,1,len(Q))**.8*np.pi*.94)**.6
        poly=np.vstack([Q+N*wd[:,None]*.5,(Q-N*wd[:,None]*.5)[::-1]])*k
        M=np.zeros((s.h,s.w),np.uint8); cv2.fillPoly(M,[np.round(poly*16).astype(np.int32)],255,cv2.LINE_AA,4); M=M.astype(np.float32)/255
        B=cv2.GaussianBlur(M,(0,0),soft*k)
        if hard: M=B*cv2.GaussianBlur(M,(0,0),.8*k)*1.6
        else: M=B*1.3
        return np.clip(s._wob(M,1.2,18),0,1)
    def glaze(s,P,col,a=.4,hard=1,soft=5,clip=None):
        M=s.stroke_mask(P,hard,soft)*(1 if clip is None else clip); s.seed+=3; M=M*np.clip(.85+.25*noise(s.h,s.w,20*s.k,seed=s.seed),0,1.2)
        m=(M*a)[...,None]; s.C=s.C*(1-m)+col*m
    def hair(s,roots,col,n,width=1.6,a=.6,seed=5,clip=None,jit=5):
        """many fine strokes, each between the given guide lines"""
        r=np.random.default_rng(seed); k=s.k; G=[spline(g,n=10) for g in roots]; m=min(len(g) for g in G); G=np.array([g[np.linspace(0,len(g)-1,m).astype(int)] for g in G])
        for _ in range(n):
            u=r.uniform(0,len(G)-1); i=min(int(u),len(G)-2); f=u-i; Q=G[i]*(1-f)+G[i+1]*f
            e=int(m*r.uniform(.55,1)); b=int(m*r.uniform(0,.3)); Q=Q[b:e]
            if len(Q)<4: continue
            tt=np.linspace(0,1,len(Q)); Q=Q+np.stack([np.sin(tt*r.uniform(3,8)+r.uniform(0,6))*r.uniform(0,jit)*tt,np.zeros_like(tt)],1)
            M=np.zeros((s.h,s.w),np.uint8)
            for j in range(len(Q)-1): cv2.line(M,tuple((Q[j]*k*16).astype(int)),tuple((Q[j+1]*k*16).astype(int)),255,max(1,int(width*k*(1-.6*tt[j]))),cv2.LINE_AA,4)
            M=cv2.GaussianBlur(M.astype(np.float32)/255,(0,0),.5*k)*a*r.uniform(.5,1)
            if clip is not None: M=M*clip
            s.over(np.ones((s.h,s.w,3),np.float32)*col,M)
    def rgba(s,h=None):
        C=s.C*(1+.02*noise(s.h,s.w,1.2*s.k,seed=99,oct=1))[...,None]
        o=np.dstack([np.clip(C,0,255)*s.A[...,None],s.A*255]); H=h or s.h//s.k; W=round(s.w*H/s.h); o=cv2.resize(o,(W,H),interpolation=cv2.INTER_AREA)
        a=o[...,3:]/255; o[...,:3]=np.where(a>0,o[...,:3]/np.maximum(a,1e-3),0); return np.clip(o,0,255).astype(np.uint8)
def save(path,o): cv2.imwrite(path,cv2.cvtColor(o,cv2.COLOR_RGBA2BGRA))
def on(o,bg=(254,242,220)):
    a=o[...,3:].astype(np.float32)/255; return (o[...,:3]*a+np.array(bg,np.float32)*(1-a)).astype(np.uint8)
