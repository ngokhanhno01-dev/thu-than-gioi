import sys, os, json
import numpy as np
from PIL import Image
SRC='assets/thu-vung/rung-ram'
OUT=sys.argv[1]; TOL=int(sys.argv[2]) if len(sys.argv)>2 else 20
MIN_INSET=3; DARK=50
COLS=4
FILES={'heorung':4,'raptor':4,'baoden':4,'soixam':4,
       'boss-gaucodai':5,'boss-horankiem':5,'boss-mangxa':5,'boss-tinhlinhcothu':5}

def dom(p,kind):
    p=p.astype(int)
    return (p[...,1]-np.maximum(p[...,0],p[...,2])) if kind=='xanh' else (np.minimum(p[...,0],p[...,2])-p[...,1])
def ring(cell):
    return np.concatenate([cell[0,:],cell[-1,:],cell[:,0],cell[:,-1]])
def mode_color(px):
    q=(px//8)
    keys,cnt=np.unique(q.reshape(-1,3),axis=0,return_counts=True)
    k=keys[cnt.argmax()]; sel=(q==k).all(axis=1)
    return np.median(px[sel],axis=0).astype(int)
def bam_vach(a,cw,ch,rows,M=2):
    dark=a.max(axis=2)<DARK; H,W=dark.shape; out={}
    for r in range(rows):
        for c in range(COLS):
            xn0,xn1=round(c*cw),round((c+1)*cw); yn0,yn1=round(r*ch),round((r+1)*ch)
            ym0,ym1=yn0+int(ch*.2),yn1-int(ch*.2); xm0,xm1=xn0+int(cw*.2),xn1-int(cw*.2)
            def vcol(x): return dark[ym0:ym1,max(0,min(W-1,x))].mean()>0.6
            def hrow(y): return dark[max(0,min(H-1,y)),xm0:xm1].mean()>0.6
            l=xn0+14
            while l>xn0-14 and not vcol(l): l-=1
            l=l+1+M if vcol(l) else xn0+M
            rr=xn1-14
            while rr<xn1+14 and not vcol(rr): rr+=1
            rr=rr-M if vcol(rr) else xn1-M
            t=yn0+14
            while t>yn0-14 and not hrow(t): t-=1
            t=t+1+M if hrow(t) else yn0+M
            b=yn1-14
            while b<yn1+14 and not hrow(b): b+=1
            b=b-M if hrow(b) else yn1-M
            out[(r,c)]=(l,t,rr,bb:=b)
    return out
def sach(a,cw,ch,rows,n):
    """kiem moi frame sau khi lui n px: vong ngoai cung khong con vach den"""
    fw,fh=int(cw)-2*n,int(ch)-2*n; bad=0
    for r in range(rows):
        for c in range(COLS):
            x0=round(c*cw)+n; y0=round(r*ch)+n
            cell=a[y0:y0+fh,x0:x0+fw]
            for strip in (cell[:2,:],cell[-2:,:],cell[:,:2],cell[:,-2:]):
                if (strip.max(axis=2)<DARK).mean()>0.03: bad+=1;break
    return bad
res={}
for name,rows in FILES.items():
    im=Image.open(f'{SRC}/{name}.png').convert('RGB'); W,H=im.size
    a=np.asarray(im).astype(int); cw,ch=W/COLS,H/rows
    n=MIN_INSET
    while sach(a,cw,ch,rows,n)>0 and n<12: n+=1
    boxes=None
    if sach(a,cw,ch,rows,n)>0:      # vach nghieng: chia deu van khong sach -> bam theo vach that
        n=None; boxes=bam_vach(a,cw,ch,rows)
        fw=min(b[2]-b[0] for b in boxes.values()); fh=min(b[3]-b[1] for b in boxes.values())
    else:
        fw,fh=int(cw)-2*n,int(ch)-2*n
    # loai nen + nguong do troi (uoc luong tu mau chu dao vien cua cac o)
    kind=None; Ds=[]
    for r_ in range(rows):
        for c_ in range(COLS):
            xx=round(c_*cw)+8; yy=round(r_*ch)+8
            cc=a[yy:yy+int(ch)-16,xx:xx+int(cw)-16]; m=mode_color(ring(cc))
            if kind is None: kind='xanh' if m[1]>m[0] and m[1]>m[2] else 'hong'
            Ds.append(int(dom(m,kind)))
    T=max(50,int(0.45*float(np.median(Ds))))
    d=os.path.join(OUT,name); os.makedirs(d,exist_ok=True)
    sheet=Image.new('RGBA',(fw*COLS,fh*rows),(0,0,0,0)); k=0; bgs=[]
    for r in range(rows):
        for c in range(COLS):
            if boxes:
                l,t,rr,bb=boxes[(r,c)]; x0=(l+rr)//2-fw//2; y0=(t+bb)//2-fh//2
            else:
                x0=round(c*cw)+n; y0=round(r*ch)+n
            cell=a[y0:y0+fh,x0:x0+fw]
            bg=cell[0,0]                      # mau o goc tren-trai (sau khi lui vien)
            if np.abs(bg-mode_color(ring(cell))).max()>TOL: bg=mode_color(ring(cell))  # goc la nhieu -> lay mau chu dao cua vien
            bgs.append(tuple(int(v) for v in bg))
            isbg=(np.abs(cell-bg).max(axis=2)<=TOL)|(dom(cell,kind)>=T)
            alpha=np.where(isbg,0,255).astype(np.uint8)
            f=Image.fromarray(np.dstack([cell.astype(np.uint8),alpha]),'RGBA'); k+=1
            f.save(f'{d}/{name}_{k:02d}.png'); sheet.paste(f,(c*fw,r*fh))
    sheet.save(f'{d}/{name}_sheet.png')
    uniq=sorted(set(bgs),key=bgs.count,reverse=True)[:1]
    res[name]=dict(anh=[W,H],luoi=f'{COLS}x{rows}',o=[round(cw,2),round(ch,2)],lui=(n if n is not None else 'bam vach that'),frame=[fw,fh],so_frame=k,mau_nen_pho_bien=list(uniq[0]),loai_nen=kind,nguong_troi=T,
                   frame_sheet=[fw*COLS,fh*rows])
    print(name,res[name])
json.dump(res,open(f'{OUT}/ket-qua.json','w'),indent=1)
