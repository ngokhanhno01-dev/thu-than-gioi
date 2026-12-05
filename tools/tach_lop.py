# Thử tách tóc/mặt/khố = ảnh gốc trừ thân trọc. Chạy từ gốc repo: python3 tools/tach_lop.py (xem ảnh ở /tmp)
from PIL import Image, ImageDraw, ImageFont
import numpy as np
from scipy import ndimage
D='assets/nhan-vat/'
def load(f):
    a=np.array(Image.open(D+f).convert('RGB')).astype(int); r,g,b=a[...,0],a[...,1],a[...,2]
    m=~((r>140)&(b>140)&(g<110)&(np.minimum(r,b)-g>80))
    m=ndimage.binary_erosion(m)|(m&(r<90)&(b<90))
    fr=m&(r-g>50)&(b-g>50)&(b>90); a[fr]=(50,24,28)
    lab,_=ndimage.label(m,structure=np.ones((3,3)))
    fs=[]
    for i,s in enumerate(ndimage.find_objects(lab)):
        y,x=s
        if y.stop-y.start>45 and x.stop-x.start>30 and y.start>360:
            rgba=np.dstack([a[s],(lab[s]==i+1)*255]).astype(np.uint8); fs.append((x.start,y.start,x.stop,y.stop,rgba))
    return fs
old=load('goc.png'); new=load('troc.png')
def row(fs,y0,y1,x0,x1): return sorted([f for f in fs if y0<(f[1]+f[3])/2<y1 and x0<(f[0]+f[2])/2<x1],key=lambda f:f[0])
W,H=170,170
def layers(o):
    n=min(new,key=lambda z:abs((z[0]+z[2])-(o[0]+o[2]))+2*abs(z[3]-o[3]))
    ox=int(W/2-(o[2]-o[0])/2); oy=152-(o[3]-o[1])
    def put(f):
        c=np.zeros((H,W,4),np.uint8); x=ox+f[0]-o[0]; y=oy+f[1]-o[1]; h,w=f[4].shape[:2]; c[y:y+h,x:x+w]=f[4]; return c
    O,N=put(o),put(n)
    r,g,b=[O[...,i].astype(int) for i in range(3)]; on=O[...,3]>0
    diff=(np.abs(O[...,:3].astype(int)-N[...,:3].astype(int)).sum(-1)>75)|(N[...,3]==0)
    head_bottom=oy+int((o[3]-o[1])*.62); yy=np.arange(H)[:,None]
    brown=on&(r-g>22)&(g-b>-12)&(r<205)&(g<120)
    dark=on&(r<90)&(g<60)&(b<60)
    def big(m,k):
        lab,n_=ndimage.label(m,structure=np.ones((3,3)))
        if not n_: return m
        s=ndimage.sum(m,lab,range(1,n_+1)); return np.isin(lab,1+np.nonzero(s>=k)[0])
    hair=big(brown&diff&(yy<head_bottom),120)
    hair=ndimage.binary_closing(hair,iterations=2)&on&(yy<head_bottom)
    hair|=ndimage.binary_dilation(hair,iterations=2)&(dark|brown)&diff
    # mặt: nét mắt, mày, miệng nằm dưới tóc
    hy,hx=np.nonzero(hair)
    face=np.zeros_like(on)
    if len(hx):
        x1,x2=int(np.percentile(hx,30)),int(hx.max())-4
        reg=np.zeros_like(on); reg[oy+int((o[3]-o[1])*.28):head_bottom-3, x1:x2]=True
        face=reg&on&diff&~hair
    cloth=big(on&diff&(yy>oy+(o[3]-o[1])*.66)&(yy<oy+(o[3]-o[1])*.90)&(r<215)&(g<150)&(r-b>12),40)
    def lay(m): c=O.copy(); c[...,3]=np.where(m,255,0); return c
    # thân trọc: xoá nét mặt còn sót
    skin=N.copy()
    return skin,lay(hair),lay(face),lay(cloth),O
def tint(l,mul):
    c=l.copy(); lum=c[...,:3].astype(float)@[.3,.55,.15]
    c[...,:3]=np.clip(lum[...,None]/110*np.array(mul),0,255); return c
def comp(*ls):
    c=Image.new('RGBA',(W,H),(80,94,68,255))
    ImageDraw.Draw(c).ellipse((55,146,115,158),fill=(60,72,52,255))
    for l in ls: c.alpha_composite(Image.fromarray(l))
    return c
run=[layers(f) for f in row(old,362,500,430,960)]
atk=[layers(f) for f in row(old,535,665,480,960)]
f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',17)
cols=['Thân trọc','Tóc','Mặt','Khố','Ráp lại','Đổi màu tóc, khố']
def sheet(s):
    skin,h,fc,cl,O=s
    blank=np.zeros_like(skin)
    return [comp(skin),comp(h),comp(fc),comp(cl),comp(skin,cl,fc,h),comp(skin,tint(cl,(70,110,75)),fc,tint(h,(235,200,100)))]
frames=[]
for t in range(24):
    s=run[t%6] if t<12 else atk[(t//2)%4]
    im=Image.new('RGB',(W*3,H*2))
    for i,c in enumerate(sheet(s)):
        ImageDraw.Draw(c).text((W/2,4),cols[i],font=f,fill='white',anchor='ma'); im.paste(c.convert('RGB'),((i%3)*W,(i//3)*H))
    frames.append(im.resize((W*6,H*4),Image.LANCZOS))
frames[0].save('/tmp/tach-lop-thu.gif',save_all=True,append_images=frames[1:],duration=110,loop=0)
chk=Image.new('RGB',(W*6,H*3))
for j,s in enumerate([run[0],run[2],atk[2]]):
    for i,c in enumerate(sheet(s)): chk.paste(c.convert('RGB'),(i*W,j*H))
chk.resize((W*9,int(H*4.5)),Image.LANCZOS).save('/tmp/tach-lop-kiem.png')
