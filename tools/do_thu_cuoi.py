#!/usr/bin/env python3
"""Đo thông số cho thú cưỡi mới từ sprite sheet (3 hàng x 5 cột: đứng / chạy / bụi+dấu chân).
Chạy ở gốc repo:  python3 tools/do_thu_cuoi.py assets/thu-cuoi/<ten>.jpg
In ra: khổ ảnh, cỡ h gợi ý (cùng tỉ lệ pixel với ngựa), khoảng trống cột hàng bụi (để chọn split),
và lưu <ten>-bui.png (hàng 3 có vạch split thử 0.30..0.55) vào /tmp để XEM BẰNG MẮT trước khi chốt.
Số đo chỉ là gợi ý: bụi và dấu chân hay chồng nhau theo chiều ngang, luôn nhìn ảnh vạch."""
import sys, os
import numpy as np
from PIL import Image, ImageDraw

RATIO = 0.726   # thế giới / pixel: ngựa 109.6/150.8, hổ 96/132.4 (cùng tỉ lệ pixel)
path = sys.argv[1]
im = Image.open(path).convert('RGB'); W, H = im.size
a = np.array(im).astype(int); cw, ch = W / 5, H / 3
print(f'{os.path.basename(path)}: {W}x{H}, khung {cw:.1f}x{ch:.1f}', '(chuẩn cũ 1279x768)' if (W, H) == (1279, 768) else '(KHỔ KHÁC bản cũ: bắt buộc đo lại split)')

hs, ws = [], []
for c in range(5):
    cell = a[0:int(ch), int(c*cw):int((c+1)*cw)]
    green = (cell[:, :, 1] > 170) & (cell[:, :, 1] > cell[:, :, 0] + 40) & (cell[:, :, 1] > cell[:, :, 2] + 40)   # bỏ chấm xanh yên
    ink = (cell.min(axis=2) < 200) & ~green
    ys = np.where(ink.any(axis=1))[0]; xs = np.where(ink.any(axis=0))[0]
    hs.append(ys[-1]-ys[0]+1); ws.append(xs[-1]-xs[0]+1)
print(f'hàng đứng: cao TB {np.mean(hs):.1f}px, rộng TB {np.mean(ws):.1f}px  => h gợi ý = {np.mean(hs)*RATIO:.1f} (chỉnh theo cảm giác; đuôi dựng cao làm số đo lệch)')

print('hàng bụi: các đoạn cột có mực (x trong khung):')
for c in range(5):
    cell = a[int(2*ch):int(3*ch), int(c*cw):int((c+1)*cw)]
    occ = (cell.min(axis=2) < 225).any(axis=0); segs = []; s = None
    for i, v in enumerate(occ):
        if v and s is None: s = i
        if not v and s is not None: segs.append((s, i-1)); s = None
    if s is not None: segs.append((s, len(occ)-1))
    print(f'  khung {c}: {segs}')

row = im.crop((0, int(2*ch), W, int(3*ch))); d = ImageDraw.Draw(row)
for c in range(5):
    for sp, col in zip((0.30, 0.36, 0.40, 0.44, 0.50, 0.55), ('red', 'blue', 'green', 'orange', 'purple', 'black')):
        d.line([(c*cw + sp*cw, 0), (c*cw + sp*cw, ch)], fill=col)
out = '/tmp/' + os.path.splitext(os.path.basename(path))[0] + '-bui.png'
row.save(out); print('vạch split thử: đỏ .30, xanh dương .36, xanh lá .40, cam .44, tím .50, đen .55 ->', out)
