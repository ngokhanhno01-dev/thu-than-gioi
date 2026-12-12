#!/usr/bin/env python3
"""Tách ảnh hiệu ứng Boomerang (nền xanh lá, 5 hàng x 6 ô đều nhau) thành các dải khung trong suốt.
Dùng: python3 tools/boomerang_cat_hieu_ung.py   (ghi assets/hieu-ung/boom-*.png)
Hàng 1: ném thường (3 bay + 3 chạm) | 2 Song Nguyệt | 3 Lốc Xoáy | 4 Liên Hoàn | 5 Nhật Nguyệt Luân. Mọi khung canh GIỮA nội dung.
"""
import numpy as np, os
from PIL import Image, ImageDraw, ImageFilter
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
im = Image.open(os.path.join(R, 'assets/vu-khi-goc/boomerang-hieu-ung-goc.png')).convert('RGB')
a = np.array(im).astype(float)
W = a.shape[1]
gr = a[:, :, 1] - np.maximum(a[:, :, 0], a[:, :, 2])
al = np.clip((1 - gr / 245.0) * 1.2, 0, 1)                # 0 = nền xanh thuần, 1 = hiệu ứng
al = np.where(al < 0.05, 0, al)
inv = np.where(al[..., None] > 0.02, 1 / np.maximum(al[..., None], 0.02), 0)
bg = np.array([2, 250, 2.0])
fg = np.clip((a - (1 - al[..., None]) * bg) * inv, 0, 255)
fg[:, :, 1] = np.minimum(fg[:, :, 1], (fg[:, :, 0] + fg[:, :, 2]) / 2)            # bỏ ánh xanh lá còn sót: kênh G không vượt trung bình R,B
rgba = np.dstack([fg, al * 255]).astype(np.uint8)
rows = []                                                    # các hàng = khoảng liên tục có điểm ảnh
m = (al > 0.05).sum(1) > 2; s = None
for y, v in enumerate(m):
    if v and s is None: s = y
    if not v and s is not None: rows.append((s, y)); s = None
if s is not None: rows.append((s, len(m)))
rows = [r for r in rows if r[1] - r[0] > 20]
while len(rows) < 5:                                         # hai hàng dính nhau theo chiều dọc (Phi Phủ + Thiên Phủ): tách tại chỗ ít điểm ảnh nhất, trong hàng cao nhất
    i = max(range(len(rows)), key=lambda k: rows[k][1] - rows[k][0]); y0, y1 = rows[i]
    cnt = (al[y0:y1] > 0.05).sum(1); lo, hi = int((y1 - y0) * 0.25), int((y1 - y0) * 0.75)
    cut = y0 + lo + int(np.argmin(cnt[lo:hi]))
    rows[i:i + 1] = [(y0, cut), (cut, y1)]
assert len(rows) == 5, rows

os.makedirs(os.path.join(R, 'assets/hieu-ung'), exist_ok=True)
for name, (y0, y1) in zip(['boom-thuong', 'boom-doi', 'boom-loc', 'boom-lien', 'boom-nguyet'], rows):
    e = [round(W * i / 6) for i in range(7)]; box = []
    for i in range(6):
        sub = al[y0:y1, e[i]:e[i + 1]] > 0.05
        xs = np.where(sub.any(0))[0]; ys = np.where(sub.any(1))[0]
        box.append((e[i] + xs[0], e[i] + xs[-1] + 1, y0 + ys[0], y0 + ys[-1] + 1))
    fw = max(b[1] - b[0] for b in box) + 4; fh = max(b[3] - b[2] for b in box) + 4
    strip = Image.new('RGBA', (fw * 6, fh), (0, 0, 0, 0))
    for i, (x0, x1, by0, by1) in enumerate(box):
        strip.paste(Image.fromarray(rgba[by0:by1, x0:x1]), (i * fw + (fw - (x1 - x0)) // 2, (fh - (by1 - by0)) // 2))
    strip.save(os.path.join(R, 'assets/hieu-ung', name + '.png'), optimize=True)
    print(name, 'fw=%d fh=%d' % (fw, fh))

# XOÁ boomerang trắng trong các khung BAY (game vẽ hình thật xoay liên tục thay vào). Toạ độ = 2 x px trong khung, đo trên bản phóng to.
XOA = {
    'boom-thuong': {0: [(65,285),(70,255),(195,130),(215,140),(325,255),(320,278),(295,272),(200,215),(90,290)],
                    1: [(55,140),(180,55),(205,57),(200,75),(135,145),(215,250),(205,267),(170,262),(55,158)],
                    2: [(103,125),(125,125),(228,188),(335,122),(352,140),(345,160),(230,280),(110,160)]},
    'boom-lien': {0: [(175,230),(215,195),(290,127),(305,135),(392,245),(388,265),(370,260),(290,195),(185,245)],
                  2: [(265,170),(395,85),(418,88),(410,115),(345,170),(400,270),(392,280),(365,275)]},
}
for name, khung in XOA.items():
    path = os.path.join(R, 'assets/hieu-ung', name + '.png'); strip = Image.open(path).convert('RGBA'); fw = strip.width // 6
    mask = Image.new('L', strip.size, 0); d = ImageDraw.Draw(mask)
    for i, pts in khung.items():
        d.polygon([(i * fw + x / 2, y / 2) for x, y in pts], fill=255)
    mask = mask.filter(ImageFilter.MaxFilter(7))
    px = np.array(strip); px[np.array(mask) > 0, 3] = 0
    Image.fromarray(px).save(path, optimize=True)

# LỐC XOÁY (skill 2): dời mỗi khung cho MẮT LỐC nằm đúng giữa khung, rồi KHOÉT LỖ TRÒN bán kính LO px ở giữa để boomerang thật xoay bên trong.
MAT = {1: (128, 78), 2: (125, 80), 3: (121, 86), 4: (128, 89)}     # mắt lốc đo trên khung gốc (px); khung 0, 5 lấy giữa khung
LO, DEM = 46, 12
path = os.path.join(R, 'assets/hieu-ung/boom-loc.png'); strip = Image.open(path).convert('RGBA')
fw, fh = strip.width // 6, strip.height; W2, H2 = fw + 2 * DEM, fh + 2 * DEM
out = Image.new('RGBA', (W2 * 6, H2), (0, 0, 0, 0))
yy, xx = np.mgrid[0:H2, 0:W2]
ria = np.clip((np.hypot(xx + 0.5 - W2 / 2, yy + 0.5 - H2 / 2) - LO) / 3.0, 0, 1)    # 0 trong lỗ, mép mềm 3 px
for i in range(6):
    ex, ey = MAT.get(i, (fw / 2, fh / 2))
    o = Image.new('RGBA', (W2, H2), (0, 0, 0, 0))
    o.paste(strip.crop((i * fw, 0, (i + 1) * fw, fh)), (int(round(W2 / 2 - ex)), int(round(H2 / 2 - ey))))
    px = np.array(o); px[:, :, 3] = (px[:, :, 3] * ria).astype(np.uint8)
    out.paste(Image.fromarray(px), (i * W2, 0))
out.save(path, optimize=True)
print('boom-loc (khoét lỗ) fw=%d fh=%d' % (W2, H2))
