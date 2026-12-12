#!/usr/bin/env python3
"""Tách ảnh hiệu ứng Kiếm (nền xanh lá, 5 hàng) thành các dải khung trong suốt.
Dùng: python3 tools/kiem_cat_hieu_ung.py   (đọc assets/vu-khi-goc/kiem-hieu-ung-goc.png, ghi assets/hieu-ung/dao-*.png)
Hàng 1: vệt chém 6 khung | 2 Nhất Thiểm 6 | 3 Kiếm Khí 3 bay + 3 nổ | 4 Phong Vũ 6 | 5 Thập Tự Trảm 6.
Cột chia đều theo số khung; mỗi dải cắt chung một hộp bao (giữ đúng tâm giữa các khung)."""
import numpy as np, os
from PIL import Image
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
im = Image.open(os.path.join(R, 'assets/vu-khi-goc/kiem-hieu-ung-goc.png')).convert('RGB')
a = np.array(im).astype(float)
W = a.shape[1]
gr = a[:, :, 1] - np.maximum(a[:, :, 0], a[:, :, 2])
al = np.clip((1 - gr / 245.0) * 1.2, 0, 1)                # 0 = nền xanh thuần, 1 = hiệu ứng
al = np.where(al < 0.05, 0, al)
inv = np.where(al[..., None] > 0.02, 1 / np.maximum(al[..., None], 0.02), 0)
bg = np.array([2, 250, 2.0])
fg = np.clip((a - (1 - al[..., None]) * bg) * inv, 0, 255)
fg[:, :, 1] = np.minimum(fg[:, :, 1], (fg[:, :, 0] + fg[:, :, 2]) / 2)            # bỏ ánh xanh lá còn sót (viền ngọc): kênh G không vượt trung bình R,B
rgba = np.dstack([fg, al * 255]).astype(np.uint8)
PAD = 24                                                     # đệm hai bên để hộp bao không bị cắt âm
rgba = np.pad(rgba, ((0, 0), (PAD, PAD), (0, 0))); al = np.pad(al, ((0, 0), (PAD, PAD)))
rows = []                                                    # các hàng = khoảng liên tục có điểm ảnh
m = (al > 0.05).sum(1) > 2; s = None
for y, v in enumerate(m):
    if v and s is None: s = y
    if not v and s is not None: rows.append((s, y)); s = None
if s is not None: rows.append((s, len(m)))
rows = [r for r in rows if r[1] - r[0] > 20]   # bỏ vệt mỏng sót ở mép
while len(rows) < 5:                                         # hai hàng dính nhau (hiệu ứng chạm nhau theo chiều dọc): tách tại chỗ ít điểm ảnh nhất, trong hàng cao nhất
    i = max(range(len(rows)), key=lambda k: rows[k][1] - rows[k][0]); y0, y1 = rows[i]
    cnt = (al[y0:y1] > 0.05).sum(1); lo, hi = int((y1 - y0) * 0.25), int((y1 - y0) * 0.75)
    cut = y0 + lo + int(np.argmin(cnt[lo:hi]))
    rows[i:i + 1] = [(y0, cut), (cut, y1)]
assert len(rows) == 5, rows
OUT = [('kiem-vet', 0, 6, 0), ('kiem-nhatthiem', 1, 6, 0), ('kiem-kiemkhi-bay', 2, 6, 0), ('kiem-kiemkhi-no', 2, 6, 3), ('kiem-phongvu', 3, 6, 0), ('kiem-thaptu', 4, 6, 0)]
os.makedirs(os.path.join(R, 'assets/hieu-ung'), exist_ok=True)
meta = {}
for name, ri, ncol, c0 in OUT:
    y0, y1 = rows[ri]; cw = W / ncol if name not in ('kiem-kiemkhi-bay', 'kiem-kiemkhi-no') else W / 6
    n = 3 if name.startswith('kiem-kiemkhi') else ncol
    cells = [(PAD + int(round((c0 + i) * cw)), PAD + int(round((c0 + i + 1) * cw))) for i in range(n)]
    ux0, ux1, uy0, uy1 = 9999, -1, y0, y1
    for (x0, x1) in cells:
        sub = al[y0 - 4:y1 + 4, x0:x1] > 0.05
        xs = np.where(sub.any(0))[0]
        if len(xs): ux0 = min(ux0, xs[0]); ux1 = max(ux1, xs[-1] + 1)
    fw = ux1 - ux0 + 4; fh = (y1 - y0) + 4; ux0 -= 2
    strip = Image.new('RGBA', (fw * n, fh), (0, 0, 0, 0))
    for i, (x0, x1) in enumerate(cells):
        fr = Image.fromarray(rgba[y0 - 2:y1 + 2, x0 + ux0:x0 + ux0 + fw])
        strip.paste(fr, (i * fw, 0))
    strip.save(os.path.join(R, 'assets/hieu-ung', name + '.png'), optimize=True)
    meta[name] = (n, fw, fh); print(name, 'n=%d fw=%d fh=%d' % (n, fw, fh))
