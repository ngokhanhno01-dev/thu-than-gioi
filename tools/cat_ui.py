"""Cắt ảnh giao diện trận (nền hồng). Dùng: python3 tools/cat_ui.py nho.png toc.png may.png nen.png"""
import sys, numpy as np
from PIL import Image
from scipy import ndimage
def key(f):
    a=np.array(Image.open(f).convert('RGB')).astype(int); r,g,b=a[...,0],a[...,1],a[...,2]
    pink=(r>170)&(b>170)&(g<90)
    lab,_=ndimage.label(pink); sizes=np.bincount(lab.ravel())
    edge=np.unique(np.r_[lab[0],lab[-1],lab[:,0],lab[:,-1]])
    bg=pink&(np.isin(lab,edge)|(sizes[lab]>1500))
    near=ndimage.binary_dilation(bg,iterations=3); m=np.minimum(r,b)-g; e=near&(m>40)
    a[...,0]=np.where(e,r-m,r); a[...,2]=np.where(e,b-m,b)
    al=np.where(bg,0,255)
    return Image.fromarray(np.dstack([a,al]).astype(np.uint8),'RGBA')
nho,toc,may,nen=sys.argv[1:]
def icon(im,box,size,out):
    c=im.crop(box); c=c.crop(c.getbbox()); n=max(c.size)
    q=Image.new('RGBA',(n,n)); q.paste(c,((n-c.width)//2,(n-c.height)//2)); q.resize((size,size),Image.LANCZOS).save('assets/ui/'+out)
im=key(nho); w=im.width//4
for i,n in enumerate(['vang','mau','day','nang']): icon(im,(i*w,0,(i+1)*w,im.height),96,'ic_'+n+'.png')
im=key(toc); h=im.width//2
for i in range(4): icon(im,(i%2*h,i//2*h,i%2*h+h,i//2*h+h),192,f'toc_{i}.png')
im=key(may)
im.crop((40,25,1005,1150)).save('assets/ui/khung_may.png',optimize=True)
lev=np.array(im); lev[:,:1020]=0
arm=lev.copy(); arm[705:]=0; arm[:,:1088]=0; arm[600:,:1102]=0
Image.fromarray(arm).crop((1085,395,1240,705)).save('assets/ui/can_gat.png')
base=lev.copy(); base[:700,1097:]=0; base[:645]=0
Image.fromarray(base).crop((1025,640,1215,935)).save('assets/ui/de_gat.png')
Image.open(nen).convert('RGB').resize((1600,720),Image.LANCZOS).save('assets/ui/bg_tran.jpg',quality=88)
