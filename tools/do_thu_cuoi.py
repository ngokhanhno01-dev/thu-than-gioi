#!/usr/bin/env python3
"""Đo thông số cho thú cưỡi mới từ sprite sheet KIỂU MỚI (4 cột x 4 hàng: đứng / chạy / bụi / dấu móng).
Chạy ở gốc repo:  python3 tools/do_thu_cuoi.py assets/thu-cuoi-goc/<ten>.png [cot] [hang]   (mặc định 4 x 4)
In ra: khổ ảnh, h gợi ý (giữ cùng bề ngang thế giới với ngựa mới), khung nào có chấm xanh yên,
và các khung hàng đứng/chạy có hình TRÀN qua biên cột (khói, đuôi...) kèm biên `edges` gợi ý.
Số đo chỉ là gợi ý, luôn xem ảnh bằng mắt."""
import sys, os
import numpy as np
from PIL import Image

path = sys.argv[1]; cot = int(sys.argv[2]) if len(sys.argv) > 2 else 4; hang = int(sys.argv[3]) if len(sys.argv) > 3 else 4
im = Image.open(path).convert('RGB'); W, H = im.size
a = np.array(im).astype(int); cw, ch = W / cot, H / hang
print(f'{os.path.basename(path)}: {W}x{H}, khung {cw:.1f}x{ch:.1f}, {cot} cột x {hang} hàng')

def green(cell): return (cell[:, :, 1] > 170) & (cell[:, :, 1] > cell[:, :, 0] + 40) & (cell[:, :, 1] > cell[:, :, 2] + 40)
hs, ws = [], []
for r, ten in enumerate(['đứng', 'chạy']):
    for c in range(cot):
        cell = a[int(r*ch):int((r+1)*ch), int(c*cw):int((c+1)*cw)]
        g = green(cell); ink = (cell.min(axis=2) < 200) & ~g
        ys = np.where(ink.any(axis=1))[0]; xs = np.where(ink.any(axis=0))[0]
        if r == 0: hs.append(ys[-1]-ys[0]+1); ws.append(xs[-1]-xs[0]+1)
        print(f'  {ten} khung {c}: chấm xanh {"CÓ" if g.sum() > 20 else "THIẾU"}, mực x {xs[0]}..{xs[-1]} / {int(cw)}')
hn, w = np.mean(hs), np.mean(ws)
print(f'hàng đứng: cao TB {hn:.1f}px, rộng TB {w:.1f}px => h gợi ý (giữ cùng bề ngang như ngựa) = {hn * 139.0 / w:.1f}  (ngựa mới: 109.6)')
for r, ten in enumerate(['đứng', 'chạy']):
    ink = (255 - a[int(r*ch):int((r+1)*ch)].min(axis=2) > 12).any(axis=0); segs = []; s0 = None
    for x, v in enumerate(ink):
        if v and s0 is None: s0 = x
        if not v and s0 is not None: segs.append((s0, x-1)); s0 = None
    if s0 is not None: segs.append((s0, W-1))
    bien = [round(i*cw) for i in range(1, cot)]
    for b in bien:
        for (x0, x1) in segs:
            if x0 < b <= x1: print(f'  ⚠ hàng {ten}: hình ({x0}..{x1}) TRÀN qua biên cột {b} => dời biên bằng grid.edges (đặt giữa khe trống)')
