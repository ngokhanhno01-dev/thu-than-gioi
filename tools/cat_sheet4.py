"""Cắt sheet 4x4 nền #FF00FF (hàng 1 idle, 2 đánh, 3 kỹ năng, 4 VFX).
Dùng: python3 tools/cat_sheet4.py nhan [tên...]
Vào: assets/units/goc4/<tộc>/<tên>.png
Ra:  assets/units/sheet4/<tên>.png    12 khung 224x176, chân ở (112,168)
     assets/units/sheet4/<tên>_vfx.png 4 khung 192x192
     sheet4.js  (con nào có hình mới + chiều cao để đặt thanh máu)
Không cắt cứng theo lưới: tìm khe trống gần vạch lưới, gom theo mảng liền."""
import sys,os,glob,json,numpy as np
from PIL import Image
from scipy import ndimage as nd
W,H,FX,FY,VS=224,176,112,168,192
CAO=76/(215/1145)   # cùng một tỉ lệ cho mọi sheet: lính thường cao ~76px
# VFX mọc từ mặt đất (neo đáy), còn lại neo giữa
DAT={'voi','khidot','khino','casau','thanlan','trau','lon','ho','sutu','daituong','phaothu','linhnemda','vebinhbua','linhkhien','kysi','mucsu','thaythuoc','gaccong',
     'thancay','reu','hsday','canhgo','nam','xagai','bongvuong','thanhnu','hacho','mauthan'}

def nen_trang(a):   # sheet vẽ nhầm nền trắng: đổi phần trắng nối với mép thành hồng
    lab,n=nd.label(a.min(2)>232)
    mep=np.unique(np.r_[lab[0],lab[-1],lab[:,0],lab[:,-1]])
    a[np.isin(lab,mep[mep>0])]=(255,0,255)
    return a

def khu_nen(a):
    r,g,b=a[...,0],a[...,1],a[...,2];m=np.minimum(r,b)-g
    nen=(m>90)&(r>150)&(b>150)
    vien=nd.binary_dilation(nen,iterations=4)&(m>35)   # chỉ khử viền hồng sát nền
    c=a.copy();c[...,0]=np.where(vien,r-m,r);c[...,2]=np.where(vien,b-m,b)
    return c,~nen

def khu_vfx(a,t):    # VFX mờ trên nền hồng: tách lại độ trong và màu gốc
    r,g,b=a[...,0],a[...,1],a[...,2];m=np.clip(np.minimum(r,b)-g,0,255)
    al=1-np.clip(m-t,0,None)/(245-t);al=np.clip(al,0,1);al[al<.14]=0
    d=np.maximum(al,.01)[...,None]
    c=(a-(1-d)*np.array([255,0,255]))/d
    return np.clip(c,0,255).astype(int),al

def khe(p,k,n):      # vạch cắt thứ k: giữa đoạn trống nhất quanh k*n/4
    lo,hi=k*n//4-n//11,k*n//4+n//11
    idx=np.where(p[lo:hi]==p[lo:hi].min())[0]
    chay=np.split(idx,np.where(np.diff(idx)!=1)[0]+1);c=max(chay,key=len)
    return lo+int(c[len(c)//2]),int(p[lo:hi].min())

def chia_o(fg,loi,ten):
    h,w=fg.shape;ys=[0]+[khe(fg.sum(1),k,h)[0] for k in (1,2,3)]+[h]
    o=np.full((h,w),-1)
    for r in range(4):
        dai=fg[ys[r]:ys[r+1]];xs=[0]
        for k in (1,2,3):
            x,dinh=khe(dai.sum(0),k,w);xs.append(x)
            if dinh>12: loi.append(f'{ten}: hàng {r+1} cột {k}|{k+1} dính nhau {dinh}px')
        xs.append(w)
        for c in range(4): o[ys[r]:ys[r+1],xs[c]:xs[c+1]]=r*4+c
    lab,n=nd.label(fg,np.ones((3,3)));ra=np.full((h,w),-1)
    for i,s in enumerate(nd.find_objects(lab),1):
        m=lab[s]==i;size=m.sum()
        if size<6: continue
        dem=np.bincount(o[s][m],minlength=16)
        ra[s]=np.where(m,dem.argmax() if dem.max()>=.85*size else o[s],ra[s])
    # hàng 1-3: mảnh rời (đá ném, đạn) thuộc về thân gần nhất; thân bên phải tính xa gấp nhiều lần vì lính quay phải
    # đầu vũ khí / vệt chém tràn qua vạch: mảnh rời dính mép trái ô thì trả về khung bên trái
    for c in (1,2,3,5,6,7,9,10,11):
        l,m=nd.label(ra==c,np.ones((3,3)))
        if m<2: continue
        chinh=np.bincount(l.ravel())[1:].argmax()+1;mep=np.where(o==c)[1].min()
        for i,s in enumerate(nd.find_objects(l),1):
            if i!=chinh and s[1].start<=mep+1: ra[s]=np.where(l[s]==i,c-1,ra[s])
    than={}
    for c in range(12):
        l,m=nd.label(ra==c,np.ones((3,3)))
        if m: than[c]=l==np.bincount(l.ravel())[1:].argmax()+1
    xa={c:nd.distance_transform_edt(~t) for c,t in than.items()}
    roi=(ra>=0)&(o<12)
    for t in than.values(): roi&=~t
    cum,n=nd.label(nd.binary_dilation(roi,iterations=12))   # đá + vệt bay đi chung một cụm
    for i,s in enumerate(nd.find_objects(cum),1):
        m=(cum[s]==i)&roi[s]
        if not 60<=m.sum()<9000 or s[0].start>=ys[3]: continue
        g=np.bincount(ra[s][m]).argmax();r=g//4;x=s[1].start
        d={c:xa[c][s][m].min()*(6 if np.where(than[c].any(0))[0].mean()>x else 1) for c in than if c//4==r}
        ra[s]=np.where(m,min(d,key=d.get),ra[s])
    return ra

def khung(rgb,al,mask,x0,y0,k,w,h):
    a=np.dstack([rgb,(al*mask*255)]).astype(np.uint8)
    im=Image.fromarray(a,'RGBA').convert('RGBa')
    return im.transform((w,h),Image.EXTENT,(x0,y0,x0+w/k,y0+h/k),Image.BICUBIC).convert('RGBA') if k>1 else \
      im.crop((round(x0),round(y0),round(x0+w/k),round(y0+h/k))).resize((w,h),Image.BOX).convert('RGBA')

def luu(out,path,cung):
    al=out.getchannel('A')
    if cung: al=al.point(lambda v:255 if v>127 else 0)
    q=out.convert('RGB').quantize(96,dither=Image.Dither.NONE).convert('RGBA');q.putalpha(al);q.save(path,optimize=True)

def cat(toc,ten,loi):
    a=np.array(Image.open(f'assets/units/goc4/{toc}/{ten}.png').convert('RGB')).astype(int)
    hh,ww=a.shape[:2]
    if a[:4,:4].min()>232: a=nen_trang(a)
    if abs(hh-ww)>4: loi.append(f'{ten}: ảnh không vuông {ww}x{hh}')
    rgb,fg=khu_nen(a);vrgb,val=khu_vfx(a,110 if ten in ('thichkhach','thaolang','nuhoang','bongvuong','mauthan','thanhnu') else 40)
    fg[hh*3//4:]=val[hh*3//4:]>0
    if ten in ('thaolang','nuhoang','mauthan','thanhnu'):   # quầng sáng vẽ bị ngả hồng: đổi về xanh lá / vàng
        r,g,b=vrgb[...,0],vrgb[...,1],vrgb[...,2];h=(np.minimum(r,b)-g>15)
        moi=(g,np.maximum(r,b),g) if ten in ('thaolang','mauthan') else (r,np.maximum(g,r*4//5),np.minimum(b,r//3))
        vrgb=np.where(h[...,None],np.dstack(moi),vrgb)
    o=chia_o(fg,loi,ten);k=CAO/ww
    for i in range(16):
        if (o==i).sum()<200: loi.append(f'{ten}: ô {i+1} trống')
    out=Image.new('RGBA',(W*12,H));cao=[];cx0=None
    for r in range(3):
        day=[np.where((o==r*4+c).any(1))[0].max() for c in range(4)];nen=int(np.median(day))
        for c in range(4):
            i=r*4+c;m=o==i
            lab,n=nd.label(m,np.ones((3,3)));chinh=lab==np.bincount(lab.ravel())[1:].argmax()+1
            ys,xs=np.where(chinh);top=ys.min();than=nen-top
            # neo ngang = giữa hai bàn chân (bỏ pixel sáng: lưỡi kiếm, hiệu ứng)
            chan=chinh.copy();chan[:int(nen-than*.12)]=False;chan&=rgb.sum(2)<360
            px=np.where(chan)[1]
            if len(px)<20: px=xs
            cx=(np.percentile(px,4)+np.percentile(px,96))/2
            if r==0: cao.append((nen-ys.min())*k)
            f=khung(rgb,np.ones(m.shape),m,cx-FX/k,nen-FY/k,k,W,H)
            bb=f.getchannel('A').getbbox()
            if bb and (bb[0]==0 or bb[2]==W or bb[1]==0): loi.append(f'{ten}: khung {i+1} bị cắt mép')
            out.paste(f,((i)*W,0))
    if ten=='xagai': out.paste(out.crop((7*W,0,8*W,H)),(11*W,0))  # khung kỹ năng cuối dính đầu mũi tên: dùng khung đánh cuối
    luu(out,f'assets/units/sheet4/{ten}.png',True)
    hop=[]
    for c in range(4):
        ys,xs=np.where(o==12+c);hop.append((xs.min(),xs.max(),ys.min(),ys.max()))
    kv=(VS-6)/max(max(x1-x0,y1-y0) for x0,x1,y0,y1 in hop)
    day=int(np.median([h[3] for h in hop]))
    out=Image.new('RGBA',(VS*4,VS))
    for c,(x0,x1,y0,y1) in enumerate(hop):
        cy=day-(VS-6-VS/2)/kv if ten in DAT else (y0+y1)/2
        out.paste(khung(vrgb,val,o==12+c,(x0+x1)/2-VS/2/kv,cy-VS/2/kv,kv,VS,VS),(c*VS,0))
    luu(out,f'assets/units/sheet4/{ten}_vfx.png',False)
    return {'h':round(float(np.median(cao))/2),'vy':VS-6 if ten in DAT else VS//2}

if __name__=='__main__':
    toc=sys.argv[1];os.makedirs('assets/units/sheet4',exist_ok=True);loi=[]
    ds={}
    if os.path.exists('sheet4.js'): ds=json.loads(open('sheet4.js').read().split('=',1)[1].strip().rstrip(';'))
    for ten in sys.argv[2:] or [os.path.basename(f)[:-4] for f in sorted(glob.glob(f'assets/units/goc4/{toc}/*.png'))]:
        ds[ten]=cat(toc,ten,loi)
    open('sheet4.js','w').write('/* sinh bởi tools/cat_sheet4.py */\nconst SHEET4='+json.dumps(ds,separators=(',',':'))+';\n')
    print(len(ds),'con');print('\n'.join(loi) or 'không lỗi')
