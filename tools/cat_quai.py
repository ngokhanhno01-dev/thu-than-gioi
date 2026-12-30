"""Cắt sheet quái 4x2 (assets/units/quai_goc/) -> dải 8 khung 224x176, chân ở (112,168); cắt 4 món đồ."""
import numpy as np
from PIL import Image
from scipy import ndimage as nd
S='assets/units/quai_goc/'
def load(n):
    a=np.array(Image.open(S+n+'.png').convert('RGBA'))
    rgb=a[...,:3].astype(int);al=a[...,3]
    light=(rgb.min(2)>210)&(np.ptp(rgb,axis=2)<22)
    lab,_=nd.label(light|(al<128))   # nền = vùng sáng/trong suốt nối ra mép
    edge=np.unique(np.r_[lab[0],lab[-1],lab[:,0],lab[:,-1]])
    bg=np.isin(lab,edge[edge>0])
    hole,h=nd.label((rgb.min(2)>244)&~bg)  # lỗ trắng kín (vd trong dây cung)
    big=np.where(np.bincount(hole.ravel())>1500)[0]
    bg|=np.isin(hole,big[big>0])
    m=~bg&(al>=128)
    a[...,3]=m*255
    return a,m
def split(m,cols,rows):
    lab,n=nd.label(m,np.ones((3,3)));size=np.bincount(lab.ravel())
    cell=np.full(n+1,-1)
    for i,(y,x) in enumerate(nd.center_of_mass(m,lab,range(1,n+1)),1):
        if size[i]>30: cell[i]=int(y*rows//m.shape[0])*cols+int(x*cols//m.shape[1])
    out=[]
    for c in range(cols*rows):
        ids=np.where(cell==c)[0];out.append((np.isin(lab,ids),lab==ids[np.argmax(size[ids])]))
    return out
for n in ['slime','golem','soi','chim','gau','heo','rong']:
    a,m=load(n);fr=[]
    for i,(mask,main) in enumerate(split(m,4,2)):
        ys,xs=np.where(main);fr.append([mask,(xs.min()+xs.max())//2,ys.max(),ys.min(),xs.min(),xs.max()])
    for r in (0,4):
        base=max(f[2] for f in fr[r:r+4])
        for f in fr[r:r+4]: f.append(base)
    body=fr[:4]
    k=min(190/max(f[5]-f[4] for f in body),130/max(f[6]-f[3] for f in body))
    out=Image.new('RGBA',(224*8,176))
    for i,f in enumerate(fr):
        im=Image.fromarray(np.dstack([a[...,:3],f[0]*255]).astype(np.uint8),'RGBA')
        x0,y0=f[1]-112/k,f[6]-168/k
        out.paste(im.crop((round(x0),round(y0),round(x0+224/k),round(y0+176/k))).resize((224,176),Image.BOX),(i*224,0))
    al=out.getchannel('A').point(lambda v:255 if v>127 else 0)
    q=out.convert('RGB').quantize(64,dither=Image.Dither.NONE).convert('RGBA');q.putalpha(al)
    q.save('assets/units/quai/'+n+'.png',optimize=True)
    print(n,round(max(f[6]-f[3] for f in body)*k))
a,m=load('vatpham')
for name,(mask,_) in zip(['kiem','cung','giap','ngoc'],split(m,4,1)):
    ys,xs=np.where(mask);box=(xs.min(),ys.min(),xs.max()+1,ys.max()+1)
    im=Image.fromarray(np.dstack([a[...,:3],mask*255]).astype(np.uint8),'RGBA').crop(box)
    im.thumbnail((60,60),Image.BOX)
    c=Image.new('RGBA',(64,64));c.paste(im,((64-im.width)//2,(64-im.height)//2));c.save('assets/items/'+name+'.png')
