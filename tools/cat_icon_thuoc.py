# Cắt 12 icon thuốc (lưới 4x3 nền hồng) + khung Vạc Thuốc (nền xanh lá). Chạy: python3 -I tools/cat_icon_thuoc.py <ảnh icon> <ảnh khung>
import sys, numpy as np
from PIL import Image
from scipy import ndimage
TEN = ['mau-nho','mau-lon','the-luc','giai-doc','chong-lanh','chong-nong','sang-mat','kinh-nghiem','vo-so','kho-rao','deo-dai','may-man']
a = np.array(Image.open(sys.argv[1]).convert('RGB')).astype(int); r,g,b = a[...,0],a[...,1],a[...,2]
bg = (r>200)&(b>200)&(g<90); bg |= ndimage.binary_dilation(bg, iterations=2)&(np.minimum(r,b)-g>100)
lab,n = ndimage.label(~bg); H,W = bg.shape
o = [[] for _ in range(12)]
for i,sl in enumerate(ndimage.find_objects(lab)):
    if (lab[sl]==i+1).sum() < 60: continue
    cy,cx = (sl[0].start+sl[0].stop)/2, (sl[1].start+sl[1].stop)/2
    o[int(cy*3//H)*4+int(cx*4//W)].append(i+1)
for k,ds in enumerate(o):
    al = np.isin(lab, ds); im = Image.fromarray(np.dstack([a, al*255]).astype(np.uint8)*al[...,None].astype(np.uint8), 'RGBA')
    c = im.crop(im.getbbox()).convert('RGBa'); s = 120/max(c.size)
    c = c.resize((round(c.width*s), round(c.height*s)), Image.LANCZOS).convert('RGBA')
    t = Image.new('RGBA',(128,128)); t.paste(c,((128-c.width)//2,(128-c.height)//2)); t.save(f'assets/vat-pham/thuoc-{TEN[k]}.png', optimize=True)
f = np.array(Image.open(sys.argv[2]).convert('RGB')).astype(int); r,g,b = f[...,0],f[...,1],f[...,2]
bg = (g>170)&(r<110)&(b<110); bg |= ndimage.binary_dilation(bg, iterations=2)&(g-np.maximum(r,b)>50)
f[...,1] = np.where(ndimage.binary_dilation(bg, iterations=4) & (g>np.maximum(r,b)), np.maximum(r,b), g)   # khử viền xanh
im = Image.fromarray(np.dstack([f, np.where(bg,0,255)]).astype(np.uint8), 'RGBA'); box = im.getbbox()
print('khung', im.size, 'cat', box); im.crop(box).save('assets/ui/thuoc-khung.webp', quality=92)
