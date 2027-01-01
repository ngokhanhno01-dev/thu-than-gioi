"""Cắt ảnh GPT vẽ cho ụ pháo (assets/units/goc4/nhan/, lưới 4x2, nền #FF00FF):
   phao1..4.png -> assets/units/quai/unno.png, unno2..4.png: dải 8 khung 224x176, chân ở (112,168)
   dan1..4,dan4x.png -> assets/fx/dan*.png: dải 8 khung 160x160, 4 khung bay (đầu đạn ở (130,80)) + 4 khung nổ (tâm (80,80))"""
import numpy as np
from PIL import Image
from scipy import ndimage as nd
S,D='assets/units/goc4/nhan/','assets/units/quai/'
def cat(n):
    a=np.array(Image.open(S+n+'.png').convert('RGBA'));r,g,b=(a[...,i].astype(int) for i in range(3))
    nen=(r>180)&(b>150)&(g<75)&(b-g>110) # hồng nền; tím của cấp 3 có g hoặc r khác nên còn
    m=~nen
    lab,k=nd.label(m,np.ones((3,3)))
    for sl_i,sl in enumerate(nd.find_objects(lab),1): # hai khung dính nhau (lửa chạm cờ khung bên): cắt ở cột ít điểm nhất
        W4=m.shape[1]/4
        if sl[1].stop-sl[1].start<=W4*1.15: continue
        for bx in (W4,2*W4,3*W4):
            if sl[1].start<bx-60 and sl[1].stop>bx+60:
                lo=int(bx)-20;col=(lab[sl[0],lo:int(bx)+70]==sl_i).sum(0);x=lo+int(col.argmin());m[sl[0],x-1:x+1]&=lab[sl[0],x-1:x+1]!=sl_i
    lab,k=nd.label(m,np.ones((3,3)));size=np.bincount(lab.ravel());H,W=m.shape
    o=np.full(k+1,-1)
    for i,(y,x) in enumerate(nd.center_of_mass(m,lab,range(1,k+1)),1):
        if size[i]>12: o[i]=int(y*2//H)*4+int(x*4//W)
    a[...,3]=m*255
    ra=[]
    for c in range(8):
        f=a.copy();f[...,3]*=(o[lab]==c);ra.append((f,int(c%4*W/4),int(c//4*H/2)))
    return ra
hop=lambda f:Image.fromarray(f).getbbox()
def dat(f,box,z):
    im=Image.fromarray(f).crop(box);return im.resize((max(1,round(im.width*z)),max(1,round(im.height*z))),Image.NEAREST)
for c,cao in enumerate([78,94,110,126]): # chiều cao ụ trong khung
    fr=cat(f'phao{c+1}');neo=[];box=[]
    for f,_,_ in fr:
        x0,y0,x1,y1=hop(f);day=f[int(y1-(y1-y0)*.12):y1,:,3].any(0).nonzero()[0]
        neo.append((day[0],y1));box.append((x0,y0,x1,y1))
    x0,y0,x1,y1=box[0];tam=(x0+x1)/2-neo[0][0] # lệch từ mép trái chân tới giữa thân
    trai=max(ax+tam-b[0] for (ax,_),b in zip(neo,box));phai=max(b[2]-ax-tam for (ax,_),b in zip(neo,box))
    len_=max(ay-b[1] for (_,ay),b in zip(neo,box))
    z=min(cao/(y1-y0),111/trai,111/phai,167/len_)
    out=Image.new('RGBA',(224*8,176))
    for i,((f,_,_),(ax,ay),b) in enumerate(zip(fr,neo,box)):
        im=dat(f,b,z);out.alpha_composite(im,(224*i+round(112+(b[0]-ax-tam)*z),round(168+(b[1]-ay)*z)))
    out.save(D+('unno.png' if c==0 else f'unno{c+1}.png'));print('ụ',c+1,'cao',round((y1-y0)*z))
for n in ['dan1','dan2','dan3','dan4','dan4x']:
    fr=cat(n);box=[hop(f) for f,_,_ in fr];out=Image.new('RGBA',(160*8,160))
    z=min(min(150/max(b[2]-b[0] for b in box[:4]),150/max(b[3]-b[1] for b in box[:4])),1)
    zn=min(156/max(max(b[2]-b[0],b[3]-b[1]) for b in box[4:]),1)
    for i,((f,_,_),b) in enumerate(zip(fr,box)):
        im=dat(f,b,z if i<4 else zn)
        x,y=(152-im.width,80-im.height//2) if i<4 else (80-im.width//2,80-im.height//2)
        out.alpha_composite(im,(160*i+x,y))
    out.save(f'assets/fx/{n}.png');print('đạn',n)
# icon kỹ năng (unokn.png 3x3) -> assets/ui/unokn/<mã>.png; hiệu ứng (unofx.png 4x4) -> assets/fx/unofx.png ô 160x160
import os
def nen_trong(n):
    a=np.array(Image.open(S+n+'.png').convert('RGBA'));r,g,b=(a[...,i].astype(int) for i in range(3))
    a[(r>210)&(b>210)&(g<70),3]=0;return Image.fromarray(a)
os.makedirs('assets/ui/unokn',exist_ok=True)
im=nen_trong('unokn');w=im.width/3
for i,ma in enumerate(['xuyen','doc','giap','no','nhanh','xuyengiap','mua','daiphao','kho']):
    o=im.crop((round(i%3*w),round(i//3*w),round((i%3+1)*w),round((i//3+1)*w)))
    o.resize((96,96),Image.NEAREST).save(f'assets/ui/unokn/{ma}.png')
im=nen_trong('unofx');w=im.width/4;out=Image.new('RGBA',(640,640))
for i in range(16):
    o=im.crop((round(i%4*w),round(i//4*w),round((i%4+1)*w),round((i//4+1)*w)))
    out.paste(o.resize((160,160),Image.NEAREST),(i%4*160,i//4*160))
out.save('assets/fx/unofx.png');print('xong icon, hiệu ứng')
