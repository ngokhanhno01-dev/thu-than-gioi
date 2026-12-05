"""Tính toạ độ cắt khung từ assets/nhan-vat/goc.png, sinh META cho choi-thu.html.

Dùng: python3 tools/cat_atlas.py assets/nhan-vat/goc.png
Kết quả (ghi vào thư mục hiện tại):
  atlas.json  - META (dán vào `const META=` trong choi-thu.html): toạ độ cắt (sx,sy,w,h), vị trí trong ô (ox,oy),
                điểm cầm vũ khí (hx,hy), đỉnh/đáy thân (top,bot) cho từng khung.
  atlas.png   - bảng khung nền trong suốt, căn chân (chỉ để kiểm tra bằng mắt; trang tự dựng lại từ goc.png)
  check.png   - bảng kiểm tra: đường vàng = mặt đất, vòng đỏ = điểm cầm
Cần: pillow, numpy, scipy.
"""
import sys, json
from PIL import Image, ImageDraw
import numpy as np
from scipy import ndimage as ndi

SRC = sys.argv[1] if len(sys.argv) > 1 else 'goc.png'
src = np.array(Image.open(SRC).convert('RGB')).astype(int)
r, g, b = src[..., 0], src[..., 1], src[..., 2]
H, W = r.shape
bg = ((np.minimum(r, b) - g) > 55) & (r > 110) & (b > 110)   # nền hồng
fg = ~bg
lab, n = ndi.label(ndi.binary_dilation(fg, iterations=2))
objs = ndi.find_objects(lab)
comps = []
for i, s in enumerate(objs):
    m = (lab == i + 1) & fg
    ys, xs = np.where(m)
    if len(ys) == 0:
        continue
    comps.append(dict(id=i + 1, y0=ys.min(), y1=ys.max() + 1, x0=xs.min(), x1=xs.max() + 1, area=len(ys)))
# khung nhân vật: vùng lớn, cao > 50px, bên dưới hàng nhãn (y >= 340)
main = [c for c in comps if c['y0'] >= 340 and c['area'] > 3000 and (c['y1'] - c['y0']) > 50]
# (tên, y_trên, y_dưới, x_trái, x_phải) của từng hoạt ảnh trong ảnh 1536x1024
ROWS = [('idle', 340, 500, 0, 430), ('run', 340, 500, 430, 990), ('jump', 340, 500, 990, 1536),
        ('attack', 520, 670, 0, 430), ('power', 520, 670, 430, 960), ('bow', 520, 670, 960, 1536),
        ('sling', 690, 820, 0, 430), ('spear', 690, 820, 430, 1000), ('sword', 690, 820, 1000, 1536),
        ('axe', 840, 990, 0, 400), ('guard', 840, 990, 400, 730), ('hurt', 840, 990, 730, 1085),
        ('die', 840, 990, 1085, 1536)]
CW, CH, BASE = 168, 150, 142
found = {}
for name, ya, yb, xa, xb in ROWS:
    cs = sorted([c for c in main if ya <= c['y0'] < yb and xa <= c['x0'] < xb], key=lambda c: c['x0'])
    base = max(c['y1'] for c in cs)          # mặt đất của hàng
    for k, c in enumerate(cs):
        ex = 16
        bx0, bx1, by0, by1 = c['x0'] - ex, c['x1'] + ex, c['y0'] - ex, c['y1'] + ex
        mask = (lab == c['id']) & fg
        for d in comps:                      # nhặt mảnh nhỏ đi kèm (nắm đấm tách rời...)
            if d['id'] == c['id'] or d['area'] > 2500:
                continue
            cx = (d['x0'] + d['x1']) / 2; cy = (d['y0'] + d['y1']) / 2
            if bx0 <= cx <= bx1 and by0 <= cy <= by1 and d['y0'] >= ya - 20:
                mask |= (lab == d['id']) & fg
        ys, xs = np.where(mask)
        x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
        sub = mask[y0:y1, x0:x1]; col = src[y0:y1, x0:x1]
        lying = (name == 'die' and k == len(cs) - 1)
        if lying:
            ax = (x0 + x1) / 2
        else:                                # căn theo tâm đầu (40% trên) cho khung đứng yên không bị trượt
            top = sub[:int((y1 - y0) * .4)]
            yy, xx = np.where(top); ax = x0 + xx.mean() if len(xx) else (x0 + x1) / 2
        ox = int(round(CW / 2 - (ax - x0))); oy = int(BASE - (base - y0))
        found.setdefault(name, []).append(dict(ox=ox, oy=oy, w=int(x1 - x0), h=int(y1 - y0), sub=sub, col=col, sx=int(x0), sy=int(y0)))

cols = 10
allf = [(nm, f) for nm, _, _, _, _ in ROWS for f in found[nm]]
rowsN = (len(allf) + cols - 1) // cols
atlas = np.zeros((rowsN * CH, cols * CW, 4), np.uint8)
meta = {'cw': CW, 'ch': CH, 'cols': cols, 'anims': {}}
for i, (name, f) in enumerate(allf):
    cx = (i % cols) * CW; cy = (i // cols) * CH
    sub, col = f['sub'], f['col']
    cc = col.copy()
    fr = (cc[..., 0] - cc[..., 1] > 40) & (cc[..., 2] - cc[..., 1] > 40) & (cc[..., 2] > 80)
    cc[fr] = [50, 24, 28]                    # viền hồng sót -> viền tối (JS làm y hệt)
    for yy in range(f['h']):
        for xx in range(f['w']):
            if sub[yy, xx]:
                X = f['ox'] + xx; Y = f['oy'] + yy
                if 0 <= X < CW and 0 <= Y < CH:
                    atlas[cy + Y, cx + X, :3] = cc[yy, xx]; atlas[cy + Y, cx + X, 3] = 255
    cell = atlas[cy:cy + CH, cx:cx + CW]
    al = cell[..., 3] > 0
    R_, G_, B_ = cell[..., 0].astype(int), cell[..., 1].astype(int), cell[..., 2].astype(int)
    skin = al & (R_ > 205) & (G_ > 120) & (G_ < 205) & (B_ < 185) & (R_ - B_ > 40)
    ys, xs = np.where(al); top, bot = ys.min(), ys.max()
    zone = skin.copy(); zone[:int(top + (bot - top) * .47)] = False; zone[int(top + (bot - top) * .85):] = False
    yy, xx = np.where(zone)
    if len(xx):
        mx = xx.max(); sel = (xx >= mx - 8); hx = int(mx - 4); hy = int(yy[sel].mean())   # bàn tay: da phải cùng, dưới cằm
    else:
        hx, hy = int(CW * .6), int(BASE - 50)
    meta['anims'].setdefault(name, []).append(dict(i=i, hx=hx, hy=hy, top=int(top), bot=int(bot),
        sx=f['sx'], sy=f['sy'], w=f['w'], h=f['h'], ox=f['ox'], oy=f['oy']))
Image.fromarray(atlas, 'RGBA').save('atlas.png')
json.dump(meta, open('atlas.json', 'w'), separators=(',', ':'))
print({k: len(v) for k, v in meta['anims'].items()})
sheet = Image.new('RGBA', (atlas.shape[1], atlas.shape[0]), (90, 110, 80, 255))
sheet.alpha_composite(Image.fromarray(atlas, 'RGBA'))
d = ImageDraw.Draw(sheet)
for name, fs in meta['anims'].items():
    for f in fs:
        cx = (f['i'] % cols) * CW; cy = (f['i'] // cols) * CH
        d.line([cx, cy + BASE, cx + CW, cy + BASE], fill=(255, 255, 0, 255))
        d.ellipse([cx + f['hx'] - 3, cy + f['hy'] - 3, cx + f['hx'] + 3, cy + f['hy'] + 3], outline=(255, 0, 0, 255))
sheet.save('check.png')
