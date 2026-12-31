"""Cắt tranh thẻ hỗ trợ (lưới 4x3, nền hồng) -> assets/ui/the/*.png"""
import numpy as np
from PIL import Image
from scipy import ndimage
src=open('tools/cat_ui.py').read()
exec(src[:src.index('nho,toc,may,nen')])
SHEETS=[('the_1',4,3,'banh damai khien giay giap nuoc rang ten heo co trong chieu'),
 ('the_2',5,4,'tui ve day dubi doi dotkich chienloi baohiem phieu cuuthuong comuon quanluong lai hagia chieumo bua bansao vando homenh khienvuong')]
for f,cols,rows,names in SHEETS:
    a=np.array(key(f'assets/ui/goc/{f}.png'))
    a[(a[...,0]>150)&(a[...,2]>150)&(a[...,1]<110)]=0;im=Image.fromarray(a)
    w,h=im.width/cols,im.height/rows
    lab,num=ndimage.label(a[...,3]>0,structure=np.ones((3,3)))
    # mỗi mảng hình thuộc về ô chứa tâm của nó, nên không dính vệt của ô bên cạnh
    cell={k:int((y.start+y.stop)/2//h)*cols+int((x.start+x.stop)/2//w) for k,(y,x) in enumerate(ndimage.find_objects(lab),1)}
    for i,n in enumerate(names.split()):
        one=a.copy();one[~np.isin(lab,[k for k,c in cell.items() if c==i])]=0
        c=Image.fromarray(one);c=c.crop(c.getbbox());s=max(c.size)
        q=Image.new('RGBA',(s,s));q.paste(c,((s-c.width)//2,(s-c.height)//2));q.resize((96,96),Image.LANCZOS).save(f'assets/ui/the/{n}.png')
