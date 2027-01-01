"""ring.py <the painting> <earth-linga.webp>: takes the gold ring out of the amber Linga: what is on either side of it runs together, with the painting's own grain."""
import sys,cv2,numpy as np
from PIL import Image
im=np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(np.float32); H,W=im.shape[:2]; cx,cy,R=837,491,173
yy,xx=np.mgrid[:H,:W].astype(np.float32); dx,dy=xx-cx,yy-cy; r=np.hypot(dx,dy)+1e-3; ux,uy=dx/r,dy/r
low=cv2.GaussianBlur(im,(0,0),5); hi=im-cv2.GaussianBlur(im,(0,0),5); a,b=R-19,R+19
at=lambda I,q:cv2.remap(I,cx+ux*q,cy+uy*q,cv2.INTER_LINEAR)
t=np.clip((r-a)/(b-a),0,1)[...,None]; fill=at(low,np.full_like(r,a-6))*(1-t)+at(low,np.full_like(r,b+6))*t+at(hi,r+34)
m=np.clip((15-np.abs(r-R))/5,0,1)*np.clip((cy+38-yy)/26,0,1); m=m[...,None]; o=im*(1-m)+fill*m
Image.fromarray(o.clip(0,255).astype(np.uint8)).save(sys.argv[2],quality=82,method=6)
