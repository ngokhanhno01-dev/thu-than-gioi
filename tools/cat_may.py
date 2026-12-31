"""Cắt ảnh GPT (khung | tay gạt | đế, nền #FF00FF) cho 1 cấp máy. Dùng: python3 tools/cat_may.py 7 anh.png
Khung được nắn để 9 ô khớp CX, CY trong game.js."""
import sys
from PIL import Image
import numpy as np
from scipy import ndimage
n=int(sys.argv[1]); a=np.array(Image.open(sys.argv[2]).convert('RGBA')).astype(int)
r,g,b=a[...,0],a[...,1],a[...,2]
nen=(r>190)&(b>190)&(g<90)
ria=ndimage.binary_dilation(nen,iterations=2)&(r>120)&(b>120)&(g<r*.6)&(g<b*.6)&(abs(r-b)<50)  # viền hồng còn sót
a[...,3]=np.where(nen|ria,0,255); im=Image.fromarray(a.astype(np.uint8))
# 3 vật: nhãn liền khối, chia theo tâm
lb,k=ndimage.label(a[...,3]>0); W=a.shape[1]
vat=[np.zeros(lb.shape,bool) for _ in range(3)]
for i,s in enumerate(ndimage.find_objects(lb),1):
    cx=(s[1].start+s[1].stop)/2/W
    vat[0 if cx<.66 else 1 if cx<.84 else 2][s]|=lb[s]==i
def cat(i):
    c=np.array(im); c[...,3]=np.where(vat[i],c[...,3],0); c=Image.fromarray(c); return c.crop(c.getbbox()),c.getbbox()
# 9 ô cửa: vùng nâu đen lớn
toi=ndimage.binary_opening((r<80)&(g<55)&(b<50)&(r>g)&(r>25)&vat[0],np.ones((9,9)))
l2,_=ndimage.label(toi)
o=[s for s in ndimage.find_objects(l2) if s[1].stop-s[1].start>110 and s[0].stop-s[0].start>100]
assert len(o)==9,len(o)
o.sort(key=lambda s:s[0].start); hang=[sorted(o[i:i+3],key=lambda s:s[1].start) for i in (0,3,6)]
med=lambda v:int(np.median(v))
sx=[med([h[c][1].start for h in hang]) if e==0 else med([h[c][1].stop for h in hang]) for c in range(3) for e in (0,1)]
sy=[med([s[0].start for s in h]) if e==0 else med([s[0].stop for s in h]) for h in hang for e in (0,1)]
_,(L,T,R,B)=cat(0)
DX=[40,162,378,415,628,664,887,1009]; DY=[28,294,503,544,760,799,1002,1160]
sx=[L]+sx+[R]; sy=[T]+sy+[B]
c0=np.array(im); c0[...,3]=np.where(vat[0],c0[...,3],0)
X,Y=np.meshgrid(np.arange(1254)+.5,np.arange(1254)+.5)
xs=np.interp(X,DX,sx).astype(int); ys=np.interp(Y,DY,sy).astype(int)
out=c0[np.clip(ys,0,c0.shape[0]-1),np.clip(xs,0,W-1)]
out[...,3]=np.where((X<DX[0])|(X>DX[-1])|(Y<DY[0])|(Y>DY[-1]),0,out[...,3])
Image.fromarray(out).save(f'assets/ui/khung_may_{n}.png')
# tay gạt 155x310, đế 190x295 (cùng khung với các cấp cũ)
t,_=cat(1); w=180; t=t.resize((w,round(t.height*w/t.width)),Image.NEAREST)  # rộng 180 cho ngọc to; đuôi thân khuất sau đế nên cắt ở 310
c=Image.new('RGBA',(w,310)); c.paste(t,(0,0)); c.save(f'assets/ui/can_gat_{n}.png')
d,_=cat(2); c=Image.new('RGBA',(190,295)); c.paste(d.resize((184,290),Image.NEAREST),(3,5)); c.save(f'assets/ui/de_gat_{n}.png')
print(n,'ok',sx,sy)
