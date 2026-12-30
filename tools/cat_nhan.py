"""Cắt 18 sheet 4x2 nền hồng ở assets/units/nhan_toc/ -> dải 8 khung 224x176 (chân ở 112,168)."""
import glob,os,numpy as np
from PIL import Image
from scipy import ndimage as nd
S='assets/units/nhan_toc/';O='assets/units/nhan/';os.makedirs(O,exist_ok=True)
def load(f):
    a=np.array(Image.open(f).convert('RGB')).astype(int)
    r,g,b=a[...,0],a[...,1],a[...,2];m=np.minimum(r,b)-g
    bg=(m>90)&(r>150)&(b>150)
    edge=nd.binary_dilation(bg,iterations=5)&(m>35)  # chỉ khử viền tím sát nền, giữ màu tím của lính
    a[...,0]=np.where(edge,r-m,r);a[...,2]=np.where(edge,b-m,b)
    lab,n=nd.label(~bg,np.ones((3,3)))
    size=np.bincount(lab.ravel());com=nd.center_of_mass(~bg,lab,range(1,n+1))
    cell=np.zeros(n+1,int)-1
    for i,(y,x) in enumerate(com,1):
        if size[i]>30: cell[i]=min(1,int(y//(a.shape[0]/2)))*4+min(3,int(x//(a.shape[1]/4)))
    frames=[]
    for c in range(8):
        ids=np.where(cell==c)[0];main=lab==ids[np.argmax(size[ids])]
        ys,xs=np.where(main);top,bot=ys.min(),ys.max()
        head=xs[ys<top+(bot-top)*.55]
        frames.append((np.isin(lab,ids),int(np.median(head)),bot,bot-top))
    return a.astype(np.uint8),frames
data={os.path.basename(f)[:-4]:load(f) for f in sorted(glob.glob(S+'*.png'))}
k=72/np.median([np.median([fr[3] for fr in d[1][:4]]) for d in data.values()])
for name,(a,frames) in data.items():
    out=Image.new('RGBA',(224*8,176))
    for i,(mask,cx,bot,_) in enumerate(frames):
        base=max(f[2] for f in frames[i//4*4:i//4*4+4])
        im=Image.fromarray(np.dstack([a,mask*255]).astype(np.uint8),'RGBA')
        w,h=224/k,176/k;x0,y0=cx-112/k,base-168/k
        c=im.crop((round(x0),round(y0),round(x0+w),round(y0+h))).resize((224,176),Image.BOX)
        out.paste(c,(i*224,0))
    al=out.getchannel('A').point(lambda v:255 if v>127 else 0)
    q=out.convert('RGB').quantize(64,dither=Image.Dither.NONE).convert('RGBA');q.putalpha(al);q.save(O+name+'.png',optimize=True)
print(len(data),round(float(k),3))
