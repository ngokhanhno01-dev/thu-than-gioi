"""Cắt khung máy + cần gạc cấp 2..6 từ assets/ui/goc/may_N.png (nền hồng).
Nắn từng đoạn để 9 ô cửa trùng CX/CY trong game.js, phần trang trí không tràn khỏi khung vẽ."""
import numpy as np
from PIL import Image
from scipy import ndimage
src=open('tools/cat_ui.py').read()
exec(src[:src.index('nho,toc,may,nen')])
CX,CY=[265,523,775],[397,652,904]
def box(al):
    ys,xs=np.nonzero(al>0); return xs.min(),ys.min(),xs.max()+1,ys.max()+1
# hộp bao cần gạc cấp 1 (toạ độ 1254)
ref=np.zeros((1254,1254),np.uint8)
for f,x,y in (('can_gat',1085,395),('de_gat',1025,640)):
    a=np.array(Image.open(f'assets/ui/{f}.png'))[...,3]; h,w=a.shape
    ref[y:y+h,x:x+w]|=a
rx0,ry0,rx1,ry1=box(ref)
# mép trái của đế cần trong từng ảnh gốc
CUT={2:1018,3:1018,4:1018,5:1030,6:1070}
for n,cut in CUT.items():
    a=np.array(key(f'assets/ui/goc/may_{n}.png'))
    rgb=a[...,:3].astype(int)
    d=(abs(rgb[...,0]-40)<14)&(abs(rgb[...,1]-25)<12)&(abs(rgb[...,2]-14)<12)
    lab,_=ndimage.label(d); w=[o for i,o in enumerate(ndimage.find_objects(lab)) if (lab[o]==i+1).sum()>15000]
    assert len(w)==9
    xs=np.sort([(o[1].start+o[1].stop)/2 for o in w]).reshape(3,3).mean(1)
    ys=np.sort([(o[0].start+o[0].stop)/2 for o in w]).reshape(3,3).mean(1)
    mask=np.zeros((1254,1254),bool); mask[360:960,cut:]=True
    lev=a.copy(); lev[~mask]=0
    fr=a.copy(); fr[mask]=0
    for part in (fr,lev): # xoá điểm hồng còn sót
        part[(part[...,0]>150)&(part[...,2]>150)&(part[...,1]<110)]=0
    x0,y0,x1,y1=box(fr[...,3])
    sx=(CX[2]-CX[0])/(xs[2]-xs[0]); sy=(CY[2]-CY[0])/(ys[2]-ys[0])
    ox=[x0,*xs,x1]; tx=[max(45,CX[0]+(x0-xs[0])*sx),*CX,min(1065,CX[2]+(x1-xs[2])*sx)]
    oy=[y0,*ys,y1]; ty=[max(32,CY[0]+(y0-ys[0])*sy),*CY,min(1150,CY[2]+(y1-ys[2])*sy)]
    X,Y=np.meshgrid(np.arange(1254),np.arange(1254))
    mx=np.interp(X,tx,ox,left=-9,right=-9); my=np.interp(Y,ty,oy,left=-9,right=-9)
    out=np.dstack([ndimage.map_coordinates(fr[...,c].astype(float),[my,mx],order=0,cval=0) for c in range(4)]).astype(np.uint8)
    Image.fromarray(out,'RGBA').save(f'assets/ui/khung_may_{n}.png',optimize=True)
    lx0,ly0,lx1,ly1=box(lev[...,3])
    part=Image.fromarray(lev[ly0:ly1,lx0:lx1]).resize((rx1-rx0,ry1-ry0),Image.NEAREST)
    full=Image.new('RGBA',(1254,1254)); full.paste(part,(int(rx0),int(ry0))); L=np.array(full)
    arm=L.copy(); arm[705:]=0; arm[:,:1088]=0; arm[600:,:1102]=0
    Image.fromarray(arm).crop((1085,395,1240,705)).save(f'assets/ui/can_gat_{n}.png')
    b=L.copy(); b[:700,1097:]=0; b[:645]=0
    Image.fromarray(b).crop((1025,640,1215,935)).save(f'assets/ui/de_gat_{n}.png')
