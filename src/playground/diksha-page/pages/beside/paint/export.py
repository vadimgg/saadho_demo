"""export.py <folder>: the painted layers as the light pictures the page uses"""
import sys
from PIL import Image
D=sys.argv[1]+'/'
def put(n,w=None,h=None,q=80,crop=None,aq=90):
    i=Image.open(n+'.png')
    if crop: i=i.crop(crop)
    if w: i=i.resize((w,round(i.height*w/i.width)),Image.LANCZOS)
    if h: i=i.resize((round(i.width*h/i.height),h),Image.LANCZOS)
    i.save(D+n+'.webp',quality=q,alpha_quality=aq,method=6)
put('far',2400,q=78); put('hill',2400,q=80,crop=(0,1180,2880,1620)); put('dawn',1600,q=72)
for m in ('far','mid','low','near'): put('mist-'+m,1100,q=50,aq=70)
for f in ('guru','sadhak'): put(f,h=640,q=84)
