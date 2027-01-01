"""Cắt sheet hoa sen 4x4 nền xanh lá (hàng: nở, nhịp thở, tỏa sáng, tàn).
Vào: assets/units/goc4/tinhlinh/hoasen.png  Ra: assets/fx/hoasen.png (16 khung 148x116, đáy hoa ở y=112)."""
import numpy as np
from PIL import Image
a=np.array(Image.open('assets/units/goc4/tinhlinh/hoasen.png').convert('RGB')).astype(int)
r,g,b=a[...,0],a[...,1],a[...,2]
nen=(g>190)&(g-np.maximum(r,b)>110)                 # lá sen tối hơn hẳn nền
vien=(g-np.maximum(r,b)>60)&(g>170)&~nen            # viền ngả xanh sát nền
g2=np.where(vien,np.maximum(r,b),g)
rgba=np.dstack([r,g2,b,np.where(nen,0,255)]).astype(np.uint8)
im=Image.fromarray(rgba,'RGBA')
k=a.shape[0]/1254
DAY=[247,563,877,1190]                              # đáy lá của từng hàng
out=Image.new('RGBA',(148*4,116*4))
for h in range(4):
    for c in range(4):
        cx=(c+.5)*1254/4; y=DAY[h]+8
        o=im.crop(tuple(round(v*k) for v in (cx-148,y-232,cx+148,y))).resize((148,116),Image.NEAREST)
        out.paste(o,(c*148,h*116))
out.save('assets/fx/hoasen.png',optimize=True)
