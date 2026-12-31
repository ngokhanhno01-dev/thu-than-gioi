"""Cắt sheet Cổ thụ 4x2 nền hồng (hàng 1 mọc lên, hàng 2 đứng) -> dải 8 khung 224x176, chân ở (112,168).
Chạy từ gốc repo. Vào: assets/units/goc/cothu.png  Ra: assets/units/quai/cothu.png"""
import numpy as np
from PIL import Image
from scipy import ndimage as nd
a=np.array(Image.open('assets/units/goc/cothu.png').convert('RGB')).astype(int)
r,g,b=a[...,0],a[...,1],a[...,2];m=np.minimum(r,b)-g
fg=~((m>90)&(r>150)&(b>150))
vien=nd.binary_dilation(~fg,iterations=4)&(m>35)   # khử viền hồng
a[...,0]=np.where(vien,r-m,r);a[...,2]=np.where(vien,b-m,b)
h,w=fg.shape;lab,n=nd.label(fg,np.ones((3,3)));o=np.full((h,w),-1)
for i,s in enumerate(nd.find_objects(lab),1):
    mm=lab[s]==i
    if mm.sum()<20: continue
    y,x=nd.center_of_mass(mm)
    o[s]=np.where(mm,int((y+s[0].start)*2//h)*4+int((x+s[1].start)*4//w),o[s])
nen=[max(np.where(o==c)[0].max() for c in range(r*4,r*4+4)) for r in (0,1)]
k=166/max(nen[c//4]-np.where(o==c)[0].min() for c in range(8))
out=Image.new('RGBA',(224*8,176))
for c in range(8):
    mk=o==c;ys,xs=np.where(mk);goc=xs[ys>ys.max()-20];cx=(goc.min()+goc.max())/2
    im=Image.fromarray(np.dstack([a,mk*255]).astype(np.uint8),'RGBA')
    x0,y0=cx-112/k,nen[c//4]-168/k
    out.paste(im.crop((round(x0),round(y0),round(x0+224/k),round(y0+176/k))).resize((224,176),Image.BOX),(c*224,0))
al=out.getchannel('A').point(lambda v:255 if v>127 else 0)
q=out.convert('RGB').quantize(64,dither=Image.Dither.NONE).convert('RGBA');q.putalpha(al)
q.save('assets/units/quai/cothu.png',optimize=True)
