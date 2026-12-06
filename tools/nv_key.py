import numpy as np
from PIL import Image
from scipy import ndimage as ndi
def key(path):
    im=np.array(Image.open(path).convert('RGB')).astype(int)
    r,g,b=im[...,0],im[...,1],im[...,2]
    d=g-np.maximum(r,b)
    a=(d<45)
    # also treat bright green region
    a&=~((g>150)&(d>60))
    a=ndi.binary_opening(a,iterations=1)
    out=im.copy()
    # spill removal: clamp green
    mx=np.maximum(r,b)
    out[...,1]=np.minimum(g,mx+6)
    if path.endswith('.jpg'):   # xoá logo ngôi sao (watermark) ở góc phải dưới
        H,W=a.shape; yy,xx=np.mgrid[0:H,0:W]
        sp=(xx>W*0.92)&(yy>H*0.88)&(np.minimum(np.minimum(r,g),b)>120)&(np.abs(r-b)<40)
        sp=ndi.binary_dilation(sp,iterations=3); a&=~sp
    rgba=np.dstack([out,(a*255)]).astype(np.uint8)
    return rgba
def comps(rgba,minarea=150,dil=3):
    a=rgba[...,3]>0
    lab,n=ndi.label(ndi.binary_dilation(a,iterations=dil))
    objs=ndi.find_objects(lab)
    res=[]
    for i,s in enumerate(objs):
        m=(lab[s]==i+1)&a[s]
        if m.sum()<minarea: continue
        res.append((s[1].start,s[0].start,s[1].stop,s[0].stop,int(m.sum())))
    return res
if __name__=='__main__':
    import sys,glob
    for f in ['chan.png','tay.png','than-nu.jpg','than-nam.png','dau.jpg']:
        rg=key('/mnt/user-data/uploads/'+f)
        Image.fromarray(rg).save('k_'+f.split('.')[0]+'.png')
        c=comps(rg)
        print(f,len(c))
        for x in sorted(c,key=lambda t:(t[1]//200,t[0])): print('  ',x)
