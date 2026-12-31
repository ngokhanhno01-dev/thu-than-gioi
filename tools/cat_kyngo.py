"""Cắt khung và 12 icon kỳ ngộ (nền hồng) -> assets/ui/kyngo/*.png"""
import numpy as np
from PIL import Image
from scipy import ndimage
def khoa(f): # chỉ bỏ hồng tím thuần, giữ màu tím của cánh, cờ, ngọc
    a=np.array(Image.open(f).convert('RGBA'));r,g,b=(a[...,i].astype(int) for i in range(3))
    a[(r>190)&(b>190)&(g<100)]=0;return a
k=Image.fromarray(khoa('assets/ui/goc/kn_khung.png'));box=k.getbbox();k=k.crop(box)
print('khung',box,k.size)
k.resize((880,round(880*k.height/k.width)),Image.LANCZOS).save('assets/ui/kyngo/khung.png',optimize=True)
a=khoa('assets/ui/goc/kn_icon.png');w,h=a.shape[1]/4,a.shape[0]/3
lab,_=ndimage.label(a[...,3]>0,structure=np.ones((3,3)))
cell={n:int((y.start+y.stop)/2//h)*4+int((x.start+x.stop)/2//w) for n,(y,x) in enumerate(ndimage.find_objects(lab),1)}
for i,n in enumerate('muavang thantoc vanmay songsinh quytoc khobau the2 sinhtu laito heovang saochep khodo'.split()):
    one=a.copy();one[~np.isin(lab,[m for m,c in cell.items() if c==i])]=0
    c=Image.fromarray(one);c=c.crop(c.getbbox());s=max(c.size)
    q=Image.new('RGBA',(s,s));q.paste(c,((s-c.width)//2,(s-c.height)//2));q.resize((144,144),Image.LANCZOS).save(f'assets/ui/kyngo/{n}.png')
