#!/usr/bin/env python3
"""Tách ảnh hiệu ứng Nỏ (nền xanh lá, 5 hàng) thành các dải khung trong suốt.
Dùng: python3 tools/no_cat_hieu_ung.py   (đọc assets/vu-khi-goc/no-hieu-ung-goc.png, ghi assets/hieu-ung/no-*.png)
Hàng 1: tên thường (3 bay + 3 chạm) | 2 Tên Nổ 6 | 3 Tên Đẩy Lùi 6 | 4 Tụ Lực Xuyên Giáp 6 | 5 Nỏ Thần 6.
Các khung sát nhau nên cắt theo vạch x đo tay (CUT); mỗi khung canh giữa nội dung (riêng Nỏ Thần canh mép trái: thân nỏ đứng yên).
"""
import numpy as np, os
from PIL import Image
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
im = Image.open(os.path.join(R, 'assets/vu-khi-goc/no-hieu-ung-goc.png')).convert('RGB')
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

CUT = [[262, 525, 785, 1052, 1305], [262, 525, 785, 1023, 1300], [265, 520, 775, 1030, 1305], [245, 490, 750, 1030, 1315], [255, 508, 755, 1048, 1312]]
os.makedirs(os.path.join(R, 'assets/hieu-ung'), exist_ok=True)
for name, ri, neo in [('no-ten', 0, 'C'), ('no-no', 1, 'C'), ('no-day', 2, 'C'), ('no-tu', 3, 'C'), ('no-than', 4, 'L')]:
    y0, y1 = rows[ri]; e = [0] + CUT[ri] + [W]; box = []
    for i in range(6):
        sub = al[y0:y1, e[i]:e[i + 1]] > 0.05
        xs = np.where(sub.any(0))[0]; ys = np.where(sub.any(1))[0]
        box.append((e[i] + xs[0], e[i] + xs[-1] + 1, y0 + ys[0], y0 + ys[-1] + 1))
    fw = max(b[1] - b[0] for b in box) + 6
    cy = (y0 + y1) / 2.0
    half = int(max(max(cy - b[2], b[3] - cy) for b in box)) + 3
    strip = Image.new('RGBA', (fw * 6, half * 2), (0, 0, 0, 0))
    for i, (x0, x1, by0, by1) in enumerate(box):
        piece = Image.fromarray(rgba[by0:by1, x0:x1])
        dx = 3 if neo == 'L' else (fw - (x1 - x0)) // 2
        strip.paste(piece, (i * fw + dx, int(by0 - (cy - half))))
    strip.save(os.path.join(R, 'assets/hieu-ung', name + '.png'), optimize=True)
    print(name, 'fw=%d fh=%d' % (fw, half * 2))
