#!/usr/bin/env python3
"""Tách ảnh hiệu ứng Búa (nền xanh lá, 5 hàng) thành các dải khung trong suốt.
Dùng: python3 tools/bua_cat_hieu_ung.py   (đọc assets/vu-khi-goc/bua-hieu-ung-goc.png, ghi assets/hieu-ung/riu-*.png)
Hàng 1: vệt đập 6 khung | 2 Chấn Địa 6 | 3 Liên Chấn 6 | 4 Thiên Cân 6 | 5 Sơn Băng 6.
Khác Đao: các khung KHÔNG cách đều nên tìm khe trống theo cột (n-1 khe rộng nhất) để chia khung.
Neo khung: 'L' = canh theo mép TRÁI nội dung; 'R' = canh theo mép PHẢI (vệt chém: mép lồi luôn ở một chỗ); 'C' = canh giữa nội dung."""
import numpy as np, os
from PIL import Image
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
im = Image.open(os.path.join(R, 'assets/vu-khi-goc/bua-hieu-ung-goc.png')).convert('RGB')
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
print('hang', rows)
while len(rows) < 5:                                         # hàng dính nhau theo chiều dọc (3-4-5): tách tại chỗ ít điểm ảnh nhất, trong hàng cao nhất, chia theo tỉ lệ 1/3 hoặc 1/2
    i = max(range(len(rows)), key=lambda k: rows[k][1] - rows[k][0]); y0, y1 = rows[i]
    cnt = (al[y0:y1] > 0.05).sum(1); h = y1 - y0
    parts = 5 - len(rows) + 1                                 # số mảnh cần tách ra từ hàng này
    cuts = []
    for k in range(1, parts):
        c = int(h * k / parts); lo, hi = max(0, c - int(h * 0.12)), min(h, c + int(h * 0.12))
        cuts.append(y0 + lo + int(np.argmin(cnt[lo:hi])))
    e = [y0] + cuts + [y1]
    rows[i:i + 1] = [(e[k], e[k + 1]) for k in range(parts)]
assert len(rows) == 5, rows

def tach_khung(y0, y1, n):
    """Chia hàng thành n khung theo n-1 khe cột trống rộng nhất."""
    for thr in (0.12, 0.25, 0.4, 0.55, 0.7):                # ngưỡng cao dần cho tới khi đủ n-1 khe (tia lửa mờ nối khung thì bỏ qua)
        col = (al[y0:y1] > thr).any(0)
        xs = np.where(col)[0]; x_lo, x_hi = xs[0], xs[-1] + 1
        gaps = []; s = None
        for x in range(x_lo, x_hi):
            if not col[x] and s is None: s = x
            if col[x] and s is not None: gaps.append((s, x)); s = None
        if len(gaps) >= n - 1: break
    gaps.sort(key=lambda g: g[0] - g[1])                    # rộng nhất trước
    cut = sorted(gaps[:n - 1])
    assert len(cut) == n - 1, (n, len(gaps))
    edges = [x_lo] + [c for g in cut for c in g] + [x_hi]
    return [(edges[2 * i], edges[2 * i + 1]) for i in range(n)]

# tên, hàng, tổng số khung trong hàng, khung đầu, số khung xuất, neo
OUT = [('bua-vet', 0, 6, 0, 6, 'C'), ('bua-chan', 1, 6, 0, 6, 'C'), ('bua-lien', 2, 6, 0, 6, 'C'),
       ('bua-thien', 3, 6, 0, 6, 'C'), ('bua-son', 4, 6, 0, 6, 'C')]
MANUAL = {2: [190, 470, 760, 1035, 1295], 3: [260, 510, 770, 1025, 1280], 4: [256, 512, 768, 1024, 1280]}   # hàng khung dính nhau: vạch cắt x tay (đo trên ảnh)
os.makedirs(os.path.join(R, 'assets/hieu-ung'), exist_ok=True)
for name, ri, tong, c0, n, neo in OUT:
    y0, y1 = rows[ri]
    if ri in MANUAL:                                         # hàng có khung dính nhau (tia lửa nối): cho vạch cắt tay
        e = [0] + MANUAL[ri] + [W]
        kh = [(e[i], e[i + 1]) for i in range(tong)][c0:c0 + n]
    else:
        kh = tach_khung(y0, y1, tong)[c0:c0 + n]
    box = []
    for (x0, x1) in kh:
        sub = al[y0:y1, x0:x1] > 0.05
        xs = np.where(sub.any(0))[0]; ys = np.where(sub.any(1))[0]
        box.append((x0 + xs[0], x0 + xs[-1] + 1, y0 + ys[0], y0 + ys[-1] + 1))
    if neo == 'L':
        fw = max(b[1] - b[0] for b in box) + 6
    else:
        fw = max(b[1] - b[0] for b in box) + 6
    cy = (y0 + y1) / 2.0                                     # canh theo giữa hàng để các khung cùng tâm dọc
    half = int(max(max(cy - b[2], b[3] - cy) for b in box)) + 3
    fh = half * 2
    strip = Image.new('RGBA', (fw * n, fh), (0, 0, 0, 0))
    for i, (bx0, bx1, by0, by1) in enumerate(box):
        sx0 = bx0 - 3 if neo == 'L' else bx1 + 3 - fw if neo == 'R' else int((bx0 + bx1) / 2 - fw / 2)
        sy0 = int(cy - half)
        crop = np.zeros((fh, fw, 4), np.uint8)
        xa, xb = max(sx0, 0), min(sx0 + fw, rgba.shape[1])
        ya, yb = max(sy0, 0), min(sy0 + fh, rgba.shape[0])
        # chỉ lấy điểm ảnh thuộc khung này (không kéo sót khung bên cạnh)
        piece = rgba[ya:yb, xa:xb].copy()
        mx = np.zeros(piece.shape[:2], bool); mx[:, max(kh[i][0] - 3 - xa, 0):max(kh[i][1] + 3 - xa, 0)] = True
        piece[~mx] = 0
        # LÀM MỜ MÉP CẮT: khung gốc dính nhau (khói, đá văng sang khung bên cạnh) nên vạch cắt x / ranh giới hàng cắt thẳng vào hiệu ứng -> mờ dần alpha trong FE_X px (ngang) / FE_Y px (dọc) cách mép cắt
        FE_X, FE_Y = 22.0, 16.0
        hh, ww = piece.shape[:2]
        xs_ = np.arange(ww)[None, :] + xa; ys_ = np.arange(hh)[:, None] + ya
        fe = np.ones((hh, ww))
        if i > 0 or ri in MANUAL: fe = np.minimum(fe, np.clip((xs_ - (kh[i][0] - 3)) / FE_X, 0, 1))
        if i < n - 1 or ri in MANUAL: fe = np.minimum(fe, np.clip(((kh[i][1] + 3) - xs_) / FE_X, 0, 1))
        if ri > 0: fe = np.minimum(fe, np.clip((ys_ - y0) / FE_Y, 0, 1))
        fe = np.minimum(fe, np.clip((y1 - ys_) / FE_Y, 0, 1))
        piece[:, :, 3] = (piece[:, :, 3] * fe).astype(np.uint8)
        crop[ya - sy0:yb - sy0, xa - sx0:xb - sx0] = piece
        strip.paste(Image.fromarray(crop), (i * fw, 0))
    strip.save(os.path.join(R, 'assets/hieu-ung', name + '.png'), optimize=True)
    print(name, 'n=%d fw=%d fh=%d' % (n, fw, fh))
