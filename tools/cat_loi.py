"""Cắt icon lõi (lưới 4x2, nền hồng) -> assets/ui/loi/*.png"""
import numpy as np
from PIL import Image
from scipy import ndimage
SHEETS={'bac':'trocap thoquen ruong doquen daday namdam tienphong donghuong',
 'vang':'quaysom laikep khoqk loren khatmau nhipdon antoc huyetthong',
 'kc':'movang maythan khohg guongthan doicanh cuongchien thanhluy daian'}
for f,names in SHEETS.items():
    a=np.array(Image.open(f'assets/ui/goc/loi_{f}.png').convert('RGBA'))
    r,g,b=(a[...,i].astype(int) for i in range(3))
    a[(r>150)&(b>150)&(g<110)&(abs(r-b)<90)]=0
    w,h=a.shape[1]/4,a.shape[0]//2
    # ranh giữa các ô: cột ít điểm ảnh nhất quanh mốc chia đều (khung kim cương gần chạm nhau)
    for i,n in enumerate(names.split()):
        row,col=divmod(i,4);band=a[row*h:(row+1)*h];dem=(band[...,3]>0).sum(0)
        def ranh(k):
            if k in(0,4):return 0 if k==0 else a.shape[1]
            m=int(k*w);return m-30+int(np.argmin(dem[m-30:m+31]))
        one=band[:,ranh(col):ranh(col+1)].copy()
        lab,num=ndimage.label(one[...,3]>0,structure=np.ones((3,3)))
        size=np.bincount(lab.ravel());one[size[lab]<200]=0 # bỏ vụn
        c=Image.fromarray(one);c=c.crop(c.getbbox());s=max(c.size)
        q=Image.new('RGBA',(s,s));q.paste(c,((s-c.width)//2,(s-c.height)//2))
        q.resize((96,96),Image.LANCZOS).save(f'assets/ui/loi/{n}.png')
