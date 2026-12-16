import numpy as np, os
from PIL import Image
from scipy import ndimage
U='/mnt/user-data/uploads/'
jobs=[('file_00000000827c82119bf7816ed688dff3.png',['tra-hoa-sen','chao-dam-lay','sup-le-gai','che-qua-tuyet','tiec-thit'],128,'assets/vat-pham'),
('file_000000002cf08211847aa38e5cc2256a.png',['thit-nuong','mut-qua','canh-nam','nam-xao','thit-ham-hoa'],128,'assets/vat-pham'),
('file_000000002520820799aa7392ca1e6839.png',['mon-la','buff-no-lau','buff-do-khat','buff-trung-doc','buff-dau-bung'],None,None)]
def mask(a):
    r,g,b=a[...,0],a[...,1],a[...,2]
    bg=(r>215)&(b>215)&(g<90)
    bg|=ndimage.binary_dilation(bg,iterations=2)&(np.minimum(r,b)-g>120)&(r>180)&(b>180)
    return bg
for f,names,S,out in jobs:
    a=np.array(Image.open(U+f).convert('RGB')).astype(int); bg=mask(a)
    arr=np.dstack([a,np.where(bg,0,255)]).astype(np.uint8)
    lab,n=ndimage.label(~bg); sz=np.bincount(lab.ravel()); keep=(lab>0)&(sz[lab]>60); arr[~keep]=0
    occ=keep.any(0); xs=np.where(occ)[0]
    # cluster by gaps > 60px
    groups=[];s=xs[0];p=xs[0]
    for x in xs[1:]:
        if x-p>60: groups.append((s,p));s=x
        p=x
    groups.append((s,p)); assert len(groups)==5,(f,groups)
    for (x0,x1),nm in zip(groups,names):
        c=Image.fromarray(arr[:,x0:x1+1],'RGBA'); c=c.crop(c.getbbox()).convert('RGBa')
        if nm.startswith('buff-'): size,d='64','assets/ui'; size=64
        else: size,d=128,'assets/vat-pham'
        tgt=size if size==64 else 120
        k=tgt/max(c.size); c=c.resize((max(1,round(c.width*k)),max(1,round(c.height*k))),Image.LANCZOS).convert('RGBA')
        o=Image.new('RGBA',(size,size)); o.paste(c,((size-c.width)//2,(size-c.height)//2)); o.save(f'{d}/{nm}.png',optimize=True)
        al=np.array(o)[...,3]; print(nm,d,o.size,'trong suot %.0f%%'%(100*(al==0).mean()))
