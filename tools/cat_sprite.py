"""Cắt sheet 4x2 nền hồng -> dải 8 khung 80x76. Dùng: python3 tools/cat_sprite.py sheet.jpg assets/units/nhan_3.png
Hàng 1: đi, hàng 2: đánh. CX = tâm đầu nhân vật trong từng khung (chỉnh nếu lệch)."""
import sys, numpy as np
from PIL import Image
a=np.array(Image.open(sys.argv[1]).convert('RGB').resize((1344,756))).astype(int)
a[668:730,1255:1320]=(255,0,255)  # xoá dấu sao watermark
r,g,b=a[...,0],a[...,1],a[...,2]
al=np.where((np.minimum(r,b)-g>90)&(r>150)&(b>150),0,255)
m=np.minimum(r,b)-g
e=m>35  # khử viền tím
a[...,0]=np.where(e,r-m,r); a[...,2]=np.where(e,b-m,b)
im=Image.fromarray(np.dstack([a,al]).astype(np.uint8),'RGBA')
CX=[168,503,840,1175,168,510,828,1175]
out=Image.new('RGBA',(640,76))
for i,cx in enumerate(CX):
    top=i//4*378
    base=top+int(np.where(al[top:top+378,cx-110:cx+110].any(1))[0].max())+1
    f=im.crop((cx-180,base-342,cx+180,base)).resize((80,76),Image.BOX)
    out.paste(f,(i*80,0))
alpha=out.getchannel('A').point(lambda v:255 if v>127 else 0)
q=out.convert('RGB').quantize(48,dither=Image.Dither.NONE).convert('RGBA'); q.putalpha(alpha); q.save(sys.argv[2])
