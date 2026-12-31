"""Cắt 5 tấm trang bị (assets/items/goc/, nền tím hồng) -> assets/items/<tên>.png 64x64. Chạy từ gốc repo."""
import numpy as np
from PIL import Image
from scipy import ndimage as nd
TAM={'nho':(2,2,['kiemlon','cunggio','giapsat','phale']),
     'lon':(3,2,['huyetkiem','giaphoisinh','songkiem','kiemhove','cungsinhmenh','giapgai']),
     'them':(3,2,['dolong','thanphong','thanhgiap','timcothu','chepnho','cheplon']),
     'lai':(3,2,['kiemphong','kiemkhien','nanhmau','cungthiet','cunglinh','khienngoc']),
     'lailon':(3,2,['phongdao','chienkydao','huyetphong','nophaodai','cungphuong','vuonggiap'])}
for tam,(cot,hang,ten) in TAM.items():
    a=np.array(Image.open(f'assets/items/goc/{tam}.png').convert('RGBA'))
    r,g,b=(a[...,i].astype(int) for i in range(3))
    nen=(r>150)&(b>150)&(g<110)&(np.minimum(r,b)-g>100)
    m=nd.binary_erosion(~nen)                      # gọt 1 điểm viền ám tím
    a[...,3]=m*255
    h,w=m.shape
    for i,n in enumerate(ten):
        x,y=i%cot*w//cot,i//cot*h//hang
        if tam=='lailon': # hình tràn qua ranh ô: chia theo tâm từng mảng liền, không cắt thẳng theo lưới
            nhan,so=nd.label(m,np.ones((3,3)))
            giu=[k+1 for k,(cy,cx) in enumerate(nd.center_of_mass(m,nhan,range(1,so+1)))
                 if int(cx*cot//w)==i%cot and int(cy*hang//h)==i//cot]
            o=a.copy(); o[...,3]=np.isin(nhan,giu)*255
        else: o=a[y:y+h//hang,x:x+w//cot]
        ys,xs=np.where(o[...,3]); o=o[ys.min():ys.max()+1,xs.min():xs.max()+1]
        s=max(o.shape[:2]); c=Image.new('RGBA',(s,s)); c.paste(Image.fromarray(o),((s-o.shape[1])//2,(s-o.shape[0])//2))
        c=c.convert('RGBa').resize((62,62),Image.BOX).convert('RGBA') # RGBa: nền trong suốt không lem màu
        al=c.getchannel('A').point(lambda v:255 if v>110 else 0); c.putalpha(al)
        out=Image.new('RGBA',(64,64)); out.paste(c,(1,1)); out.save(f'assets/items/{n}.png',optimize=True)
