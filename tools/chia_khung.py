#!/usr/bin/env python3
"""Tách lại bố cục sprite sheet kiểu mới (4x4) khi hình của khung này TRÀN sang ô khung bên cạnh
(khói thở trùng cột với đuôi khung sau: không cắt thẳng được bằng grid.edges).
Cách làm: gom các hình rời (có nối lỏng 3 px) rồi gán mỗi hình về khung chứa TÂM của nó, vẽ vào ô rộng thêm PAD px mỗi bên
(ô mới = ô gốc + 2*PAD; vị trí so với tâm ô danh nghĩa giữ nguyên nên neo/ chấm xanh không đổi). Chiều cao ô giữ nguyên.
Chạy ở gốc repo:  python3 tools/chia_khung.py assets/thu-cuoi/<id>.png [PAD=60]   (GHI ĐÈ file, ảnh gốc còn trong thư mục uploads)
Sau đó chạy lại tools/do_thu_cuoi.py: hết cảnh báo TRÀN biên."""
import sys
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

path = sys.argv[1]; PAD = int(sys.argv[2]) if len(sys.argv) > 2 else 60
COT = HANG = 4
src = np.array(Image.open(path).convert('RGB')); H, W, _ = src.shape
cw, ch = W / COT, H / HANG
xs = [round(i * cw) for i in range(COT + 1)]
widths = [xs[i + 1] - xs[i] for i in range(COT)]
W2 = sum(w + 2 * PAD for w in widths)
out = np.full((H, W2, 3), 255, np.uint8)
mask = (255 - src.min(axis=2)) > 25
lab, n = ndi.label(ndi.binary_dilation(mask, iterations=3), structure=np.ones((3, 3)))
cents = ndi.center_of_mass(mask, lab, range(1, n + 1))
col_of = np.zeros(n + 1, int)
for i, (cy, cx) in enumerate(cents, 1):
    col_of[i] = min(COT - 1, max(0, int(np.searchsorted(xs, cx, side='right') - 1)))
x0_new = np.cumsum([0] + [w + 2 * PAD for w in widths])
moved = 0
for c in range(COT):
    sel = (col_of[lab] == c) & (lab > 0)
    ys, xx = np.nonzero(sel)
    nx = xx - xs[c] + PAD + x0_new[c]
    out[ys, nx] = src[ys, xx]
    moved += int(((xx < xs[c]) | (xx >= xs[c + 1])).sum())
Image.fromarray(out).save(path, optimize=True)
print(f'{path}: {W}x{H} -> {W2}x{H}, {n} hình rời, {moved} px nằm ngoài ô gốc đã đưa về đúng khung')
