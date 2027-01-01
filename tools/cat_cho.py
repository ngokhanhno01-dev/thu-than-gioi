# Cắt hình đi chợ từ assets/ui/goc/cho_*.png (nền hồng #FF00FF) -> assets/ui/cho/
import numpy as np
from PIL import Image
from scipy import ndimage as nd
G,R='assets/ui/goc/cho_','assets/ui/cho/'
def mo(n): return np.array(Image.open(G+n+'.png').convert('RGB')).astype(float)
def tach(c,sang=False):
    r,g,b=c[...,0],c[...,1],c[...,2]
    bg=(r>205)&(b>205)&(g<75)&(abs(r-b)<45)
    a=np.where(bg,0.,255.)
    vien=nd.binary_dilation(bg,iterations=2)&~bg&(r>g+130)&(b>g+130)&(abs(r-b)<50)
    a[vien]=0
    ra=c.copy()
    if sang: # quầng sáng pha với nền hồng: tách lại độ trong theo kênh lục
        toi=~((r>205)&((b>100)|(g>150)))           # viền tối / thân vật
        vung,_=nd.label(~toi)
        ngoai=set(np.unique(np.concatenate([vung[0],vung[-1],vung[:,0],vung[:,-1]])))-{0}
        q=np.isin(vung,list(ngoai))
        k=np.clip(g/235,0,1); k[k<.06]=0
        a[q]=k[q]*255
        s=np.maximum(k,1e-3)[...,None]
        F=np.clip((c-(1-s)*np.array([255,0,255]))/s,0,255)
        ra[q]=F[q]
    return np.dstack([ra,a]).astype(np.uint8)
def o(a,cot,hang,i):
    h,w=a.shape[0]/hang,a.shape[1]/cot; x,y=i%cot,i//cot
    return a[round(y*h):round((y+1)*h),round(x*w):round((x+1)*w)]
def thu(a,w,h): # thu nhỏ với alpha nhân trước để không viền bẩn
    return Image.fromarray(a,'RGBA').convert('RGBa').resize((w,h),Image.LANCZOS).convert('RGBA')
def hop(a):
    y,x=np.nonzero(a[...,3]>30); return x.min(),y.min(),x.max()+1,y.max()+1

# bệ quà: chung 1 khung ngang, đáy thẳng hàng
be=mo('be'); ds=[tach(o(be,4,2,i),i in(3,6,7)) for i in range(8)]
day=[hop(tach(o(be,4,2,i)))[3] if i<7 else 0 for i in range(8)]
x0,_,x1,y1=hop(ds[0]); w=x1-x0; cx=(x0+x1)//2
rong=round(w*1.14); cao=round(w*1.0); S=124/w
for i,a in enumerate(ds):
    d=day[i] if i<7 else hop(a)[3]
    p=np.zeros((cao,rong,4),np.uint8)
    sx,sy=cx-rong//2,d+4-cao
    xa,ya,xb,yb=max(sx,0),max(sy,0),min(sx+rong,a.shape[1]),min(sy+cao,a.shape[0])
    p[ya-sy:yb-sy,xa-sx:xb-sx]=a[ya:yb,xa:xb]
    thu(p,round(rong*S),round(cao*S)).save(R+f'be{i}.png')

# chỗ đứng
cd=mo('chodung'); ds=[tach(o(cd,4,2,i)) for i in range(8)]
x0,y0,x1,y1=hop(ds[0])
for i,a in enumerate(ds):
    bx0,by0,bx1,by1=hop(a); mx=(bx0+bx1)//2
    p=a[by1-(y1-y0):by1, mx-(x1-x0)//2:mx-(x1-x0)//2+(x1-x0)]
    thu(p,152,round(152*(y1-y0)/(x1-x0))).save(R+f'cho{i}.png')

# thương nhân: canh theo chân (giữa, đáy) -> dải 4x4, mỗi khung 200x180
tn=mo('thuongnhan'); W,H=340,306; tam=Image.new('RGBA',(800,720))
for i in range(16):
    a=tach(o(tn,4,4,i))
    lab,n=nd.label(a[...,3]>30); sz=nd.sum(np.ones_like(lab),lab,range(1,n+1)); than=lab==np.argmax(sz)+1
    y,x=np.nonzero(than); d=y.max()+1; chan=x[y>d-14]; mx=(chan.min()+chan.max())//2
    p=np.zeros((H,W,4),np.uint8); sx,sy=mx-W//2,d+6-H
    xa,ya,xb,yb=max(sx,0),max(sy,0),min(sx+W,a.shape[1]),min(sy+H,a.shape[0])
    p[ya-sy:yb-sy,xa-sx:xb-sx]=a[ya:yb,xa:xb]
    tam.paste(thu(p,200,180),(i%4*200,i//4*180))
tam.save(R+'thuongnhan.png')

# súc sắc: canh theo thân -> dải 8 khung 162x162
ss=mo('sucsac'); tam=Image.new('RGBA',(162*8,162)); C=390
for i in range(8):
    a=tach(o(ss,4,2,i),i==7)
    r,g,b=[a[...,k].astype(int) for k in range(3)]
    than=(a[...,3]>200)&(r>70)&(g<90)&(b<90)          # phần đỏ của viên súc sắc
    lab,n=nd.label(nd.binary_closing(than,iterations=12)); sz=nd.sum(np.ones_like(lab),lab,range(1,n+1))
    y,x=np.nonzero(lab==np.argmax(sz)+1); mx,my=(x.min()+x.max())//2,(y.min()+y.max())//2
    p=np.zeros((C,C,4),np.uint8); sx,sy=mx-C//2,my-C//2
    xa,ya,xb,yb=max(sx,0),max(sy,0),min(sx+C,a.shape[1]),min(sy+C,a.shape[0])
    p[ya-sy:yb-sy,xa-sx:xb-sx]=a[ya:yb,xa:xb]
    tam.paste(thu(p,162,162),(i*162,0))
tam.save(R+'sucsac.png')

Image.open(G+'nen.png').convert('RGB').crop((0,165,1536,937)).resize((1432,720),Image.LANCZOS).save(R+'nen.jpg',quality=86)

# lính bí ẩn: 5 ô ngang theo độ hiếm -> linh0..4.png 128x128, cùng khung quanh thân
li=mo('linh'); M=np.array([255,0,255.])
MAU=[(255,255,255),(74,168,255),(199,125,255),(255,160,58),(255,85,85)]
for i,F in enumerate(MAU):
    c=o(li,5,1,i); d=np.array(F)-M
    k=np.clip(((c-M)*d).sum(-1)/(d*d).sum(),0,1)        # độ trong theo màu quầng của ô
    k=np.maximum(k,np.clip((c[...,1]-8)/245,0,1)); k[k<.08]=0
    s=np.maximum(k,1e-3)[...,None]
    ra=np.clip((c-(1-s)*M)/s,0,255); a=k*255
    toi=(c.sum(-1)<240)                                  # thân tối -> lấp kín cả dấu ? rồi nới ra viền
    lab,n=nd.label(toi); than=lab==np.argmax(nd.sum(toi,lab,range(1,n+1)))+1
    than=nd.binary_fill_holes(nd.binary_closing(than,iterations=4))
    dac=nd.binary_dilation(than,iterations=7)&(k>.5)|than
    ra[dac]=c[dac]; a[dac]=255
    y,x=np.nonzero(than); W=round((y.max()-y.min())*1.3)  # thân chiếm ~3/4 khung
    cx,cy=(x.min()+x.max())//2,(y.min()+y.max())//2-round(W*.04)
    rgba=np.dstack([ra,a]).astype(np.uint8)
    p=np.zeros((W,W,4),np.uint8); sx,sy=cx-W//2,cy-W//2
    xa,ya,xb,yb=max(sx,0),max(sy,0),min(sx+W,c.shape[1]),min(sy+W,c.shape[0])
    p[ya-sy:yb-sy,xa-sx:xb-sx]=rgba[ya:yb,xa:xb]
    e=np.minimum(np.arange(W),np.arange(W)[::-1])/(W*.07); e=np.clip(e,0,1)
    p[...,3]=(p[...,3]*np.minimum.outer(e,e)).astype(np.uint8) # mờ dần ở mép, tia dài không bị cụt
    thu(p,128,128).save(R+f'linh{i}.png')
