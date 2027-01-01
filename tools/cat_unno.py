"""Cắt ảnh ụ súng GPT vẽ (assets/units/goc4/nhan/unno1..4.png, lưới 4x2, nền #FF00FF)
   -> dải 8 khung 224x176, chân ở (112,168): assets/units/quai/unno.png, unno2..4.png"""
import os,numpy as np
from PIL import Image
S,D='assets/units/goc4/nhan/','assets/units/quai/'
CAO=[76,92,108,124] # chiều cao (px) của ụ 1..4 sao trong khung
for c in range(4):
    f=S+f'unno{c+1}.png'
    if not os.path.exists(f): print('thiếu',f);continue
    a=np.array(Image.open(f).convert('RGBA'));r,g,b=(a[...,i].astype(int) for i in range(3))
    a[(r>170)&(b>170)&(g<90),3]=0;a[...,3]=np.where(a[...,3]>127,255,0)
    h,w=a.shape[0]//2,a.shape[1]//4
    o=[a[y*h:(y+1)*h,x*w:(x+1)*w] for y in range(2) for x in range(4)]
    boxes=[Image.fromarray(k).getbbox() for k in o]
    if not all(boxes): raise SystemExit(f+': có ô trống')
    x0,y0=(min(q[i] for q in boxes) for i in (0,1));x1,y1=(max(q[i] for q in boxes) for i in (2,3))
    z=min(CAO[c]/(y1-y0),216/(x1-x0))
    out=Image.new('RGBA',(224*8,176))
    for i,k in enumerate(o):
        im=Image.fromarray(k).crop((x0,y0,x1,y1));im=im.resize((max(1,round(im.width*z)),max(1,round(im.height*z))),Image.NEAREST)
        out.paste(im,(224*i+112-im.width//2,168-im.height))
    out.save(D+('unno.png' if c==0 else f'unno{c+1}.png'));print('xong cấp',c+1)
