# Ghép ảnh trứng: cắt 11 trứng từ tools/trung-goc.png (nền hồng), ráp PHẦN ĐẦU từng loài vào cửa sổ giữa -> assets/trung/<id>.webp (+ <id>-ta.webp viền sáng cho tinh anh).
# Chạy từ gốc repo: python3 tools/ghep_trung.py. Thêm loài mới: thêm 1 dòng vào DAU = ô quanh đầu (x0,y0,x1,y1 theo tỉ lệ khung đứng đầu tiên đã cắt sát).
import json, os, re, numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage
DAU = {
 'naisungxanh':(.45,0,1,.65),'slime':(.08,0,.92,1),'cuubong':(.24,.2,.98,.86),
 'heorung':(.55,.3,1,.95),'raptor':(.62,.25,1,.72),'soixam':(.63,.33,1,.82),'baoden':(.58,.2,1,.78),
 'slimedoc':(.25,0,1,1),'ruada':(.60,.30,1,.68),'cockhonglo':(.43,.36,.87,.85),'chuongchuong':(.66,.30,1,.75),'hoaanthit':(.2,0,1,.65),
 'thanlan':(.62,.2,1,.95),'dadieu':(.62,0,1,.45),'bocap':(.35,.40,.80,.92),'slimecat':(.25,0,1,1),'ranhomang':(.60,0,1,.75),'lacda':(.67,0,1,.45),
 'soituyet':(.65,.18,1,.78),'voimamut':(.35,.05,1,.95),'slimephale':(.1,0,.95,1),'cutuyet':(.45,.32,.85,.80),'caotuyet':(.60,.25,1,.88),'tinhlinhtuyet':(.45,0,1,.85),'tuanloc':(.40,0,1,.62),
 'khunglongbasung':(.55,0,1,.85),'slimedungnham':(.15,0,1,1),'thanglanbay':(.58,.35,.95,.80),'kynhong':(.66,.1,1,.90),'chosan':(.62,.10,1,.75),'doilua':(.30,.18,.72,.85),'chienma':(.62,0,1,.60),'tegiac':(.60,.25,1,.95),
 'boss-gaucodai':(.60,.36,1,.85),'boss-horankiem':(.62,.28,1,.92),'boss-mangxa':(.60,0,1,.45),'boss-tinhlinhcothu':(.35,0,.85,.50),
 'boss-casau':(.50,.40,1,1),'boss-retdoc':(.62,0,1,1),'boss-vuanam':(.12,0,1,.75),'boss-hydra':(.58,0,1,.85),
 'boss-giuncat':(.55,0,1,.95),'boss-nhansu':(.52,0,.98,.55),'boss-bohung':(.55,0,1,.85),'boss-daibang':(.50,.15,.88,.70),
 'boss-rongbang':(.55,.30,.83,.72),'boss-gautuyet':(.60,.22,1,.85),'boss-yeti':(.58,.20,1,.80),'boss-phuonghoang':(.60,0,1,.60),
 'boss-hoalong':(.57,.05,.87,.66),'boss-golem':(.50,.10,.92,.75),'boss-trex':(.62,0,1,.70),'boss-tinhlinhhoaphuong':(.48,.10,.85,.65),
}
VUNG = ['dong-co','rung-ram','dam-lay','sa-mac','nui-tuyet','nui-lua']
CO = 144   # cạnh dài ảnh xuất ra

def cat_trung():
    a = np.array(Image.open('tools/trung-goc.png').convert('RGB')).astype(int)
    mag = (a[...,0]>170)&(a[...,2]>170)&(a[...,1]<90)&(abs(a[...,0]-a[...,2])<60)
    bg = ndimage.label(mag)[0]
    edge = set(np.unique(np.concatenate([bg[0],bg[-1],bg[:,0],bg[:,-1]])))-{0}
    lab = ndimage.label(~np.isin(bg,list(edge)))[0]
    boxes = [(i+1,s) for i,s in enumerate(ndimage.find_objects(lab)) if (lab[s]==i+1).sum()>8000]
    boxes.sort(key=lambda b:(b[1][0].start>440, b[1][1].start))
    assert len(boxes)==11, len(boxes)
    out = []
    for i,(sy,sx) in boxes:
        m = lab[sy,sx]==i; rgb = a[sy,sx]
        al = ndimage.binary_erosion(m & ~mag[sy,sx])
        im = Image.fromarray(np.dstack([rgb,al*255]).astype(np.uint8),'RGBA')
        br = m&(abs(rgb[...,0]-66)<22)&(abs(rgb[...,1]-31)<18)&(rgb[...,2]<40)   # cửa sổ nâu ở giữa
        l2,k = ndimage.label(ndimage.binary_opening(br,iterations=3))
        w = ndimage.binary_fill_holes(l2==1+np.argmax(ndimage.sum(br,l2,range(1,k+1))))
        ys,xs = np.where(w)
        out.append((im,(xs.min()+xs.max())/2,(ys.min()+ys.max())/2,((xs.max()-xs.min())+(ys.max()-ys.min()))/2+4))
    return out

def cac_loai():
    ds, cur = [], None
    for l in open('thu.js',encoding='utf-8'):
        m = re.match(r"\s+'?([a-z-]+)'?:\s+\{ (?:bac: \d, )?ten: '", l)
        if m: cur = [m.group(1), None, None]
        if not cur: continue
        v = re.search(r"vung: '([a-z-]+)'", l)
        if v and not cur[1]: cur[1] = v.group(1)
        a = re.search(r"anh: '(assets/thu-game/[^']+?)\.webp'", l)
        if a and not cur[2]: cur[2] = a.group(1); ds.append(tuple(cur)); cur = None
    return ds

def dau(ten, anh):
    base = anh[:-6] if anh.endswith('_sheet') else anh
    x,y,w,h = json.load(open(base+'.json'))['rows']['chay'][0][:4]
    f = Image.open(anh+'.webp').convert('RGBA').crop((x,y,x+w,y+h))
    t = f.crop(f.getchannel('A').point(lambda v:255 if v>30 else 0).getbbox())
    x0,y0,x1,y1 = DAU[ten]
    cx,cy,c = (x0+x1)/2*t.width, (y0+y1)/2*t.height, max((x1-x0)*t.width,(y1-y0)*t.height)
    return t.crop((int(cx-c/2),int(cy-c/2),int(cx+c/2),int(cy+c/2)))

def ghep(egg, ten, anh):
    im,cx,cy,d = egg; D = int(round(d)); K = 4
    nen = Image.new('RGBA',(D,D),(66,31,8,255))
    g = Image.new('L',(D,D),0); ImageDraw.Draw(g).ellipse([D*.14,D*.14,D*.86,D*.86],fill=150)
    nen.paste((150,100,55,255),(0,0),g.filter(ImageFilter.GaussianBlur(D*.14)))
    t = dau(ten,anh); s = D*0.96/max(t.size); t = t.resize((max(1,int(t.width*s)),max(1,int(t.height*s))),Image.LANCZOS)
    nen.alpha_composite(t,((D-t.width)//2,(D-t.height)//2))
    mk = Image.new('L',(D*K,D*K),0); ImageDraw.Draw(mk).ellipse([K*2,K*2,D*K-K*2,D*K-K*2],fill=255)
    o = Image.new('RGBA',(D,D),(0,0,0,0)); o.paste(nen,(0,0),mk.resize((D,D),Image.LANCZOS))
    r = im.copy(); r.alpha_composite(o,(int(round(cx-D/2)),int(round(cy-D/2)))); return r

def vuong(e, sang=False):
    P = 26
    s = max(e.size)+2*P; c = Image.new('RGBA',(s,s),(0,0,0,0)); x,y = (s-e.width)//2,(s-e.height)//2
    if sang:
        al = Image.new('L',c.size,0); al.paste(e.getchannel('A'),(x,y))
        for r,b in ((15,9),(7,3)):
            L = Image.new('RGBA',c.size,(255,214,90,0)); L.putalpha(al.filter(ImageFilter.MaxFilter(r)).filter(ImageFilter.GaussianBlur(b))); c.alpha_composite(L)
    c.alpha_composite(e,(x,y))
    return c.resize((CO,CO),Image.LANCZOS)

if __name__ == '__main__':
    os.makedirs('assets/trung', exist_ok=True)
    eggs, ds = cat_trung(), cac_loai()
    thieu = [t for t,_,_ in ds if t not in DAU]; assert not thieu, thieu
    for ten, vung, anh in ds:
        i = VUNG.index(vung); boss = ten.startswith('boss-')
        e = ghep(eggs[5+i] if boss else eggs[i], ten, anh)          # trứng boss: 5 quả hàng dưới (Rừng -> Núi Lửa)
        vuong(e).save(f'assets/trung/{ten}.webp', quality=88)
        if not boss: vuong(e, True).save(f'assets/trung/{ten}-ta.webp', quality=88)
    print(len(ds), 'loài ->', len(os.listdir('assets/trung')), 'ảnh')
