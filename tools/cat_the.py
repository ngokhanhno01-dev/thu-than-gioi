"""Cắt tranh thẻ hỗ trợ (lưới 4x3, nền hồng) -> assets/ui/the/*.png"""
import numpy as np
from PIL import Image
from scipy import ndimage
src=open('tools/cat_ui.py').read()
exec(src[:src.index('nho,toc,may,nen')])
im=key('assets/ui/goc/the_1.png');a=np.array(im)
a[(a[...,0]>150)&(a[...,2]>150)&(a[...,1]<110)]=0;im=Image.fromarray(a)
names='banh damai khien giay giap nuoc rang ten heo co trong chieu'.split()
w,h=im.width//4,im.height//3
for i,n in enumerate(names):
    c=im.crop((i%4*w,i//4*h,(i%4+1)*w,(i//4+1)*h));c=c.crop(c.getbbox());s=max(c.size)
    q=Image.new('RGBA',(s,s));q.paste(c,((s-c.width)//2,(s-c.height)//2));q.resize((96,96),Image.LANCZOS).save(f'assets/ui/the/{n}.png')
