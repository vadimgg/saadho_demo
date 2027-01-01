"""dawn.py <Watercolor Sky Mist Divider.png>: the sky between the earth's night and the mist: the collection's painting, its top and foot running into what lies over and under it."""
from brush import *
import sys
def sky():
    s=cv2.cvtColor(cv2.imread(sys.argv[1]),cv2.COLOR_BGR2RGB).astype(np.float32); s=cv2.resize(s,(1920,760),interpolation=cv2.INTER_CUBIC); h,w=s.shape[:2]; v=(np.arange(h)/h)[:,None]
    e=np.clip(1-v/.30,0,1); e=(e*e*(3-2*e))[...,None]; s=s*(1-e)+hexc('#33201a')*e
    a=np.clip((1-v)/.34,0,1); a=a*a*(3-2*a)*np.ones((h,w),np.float32); a=np.clip(a+.10*noise(h,w,260,60,3)*a*(1-a)*4,0,1)
    return np.dstack([s,a*255]).clip(0,255).astype(np.uint8)
if __name__=='__main__': save('dawn.png',sky())
