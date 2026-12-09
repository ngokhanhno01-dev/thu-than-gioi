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
THR = int(sys.argv[3]) if len(sys.argv) > 3 else 25      # ngưỡng 'có mực' (cao hơn = bỏ vầng sáng mờ nối các khung)
DIL = int(sys.argv[4]) if len(sys.argv) > 4 else 3       # số lượt nối lỏng các hình rời (thấp hơn = ít dính khung bên cạnh)
VPAD = int(sys.argv[5]) if len(sys.argv) > 5 else 0      # >0: gán hình theo cả HÀNG (hiệu ứng hàng trên tràn xuống hàng dưới), ô mới cao thêm VPAD px mỗi phía
BIG = int(sys.argv[6]) if len(sys.argv) > 6 else 0        # >0: hình rời nhỏ hơn BIG px đi theo khung của hình LỚN gần nhất (mảnh vỡ của vòng xoáy không bị gán nhầm sang khung/hàng bên cạnh)
LOW = int(sys.argv[7]) if len(sys.argv) > 7 else 0         # >0: THR chỉ dùng để chọn lõi/khung; điểm mờ hơn (> LOW) được gán về khung của lõi GẦN NHẤT (tách được hiệu ứng mờ dính nhau mà không mất phần mờ)
COT = HANG = 4
src = np.array(Image.open(path).convert('RGB')); H, W, _ = src.shape
cw, ch = W / COT, H / HANG
xs = [round(i * cw) for i in range(COT + 1)]
widths = [xs[i + 1] - xs[i] for i in range(COT)]
W2 = sum(w + 2 * PAD for w in widths)
ys_ = [round(i * ch) for i in range(HANG + 1)]
H2 = H + HANG * 2 * VPAD
out = np.full((H2, W2, 3), 255, np.uint8)
mask = (255 - src.min(axis=2)) > THR
lab, n = ndi.label(ndi.binary_dilation(mask, iterations=DIL), structure=np.ones((3, 3)))
cents = ndi.center_of_mass(mask, lab, range(1, n + 1))
col_of = np.zeros(n + 1, int); row_of = np.zeros(n + 1, int)
for i, (cy, cx) in enumerate(cents, 1):
    row_of[i] = min(HANG - 1, max(0, int(np.searchsorted(ys_, cy, side='right') - 1))) if VPAD else min(HANG - 1, max(0, int(np.searchsorted(ys_, cy, side='right') - 1)))
    col_of[i] = min(COT - 1, max(0, int(np.searchsorted(xs, cx, side='right') - 1)))
if BIG:
    areas = ndi.sum(mask, lab, range(0, n + 1)); areas[0] = 0
    bigl = np.where(areas >= BIG)[0]
    if len(bigl):
        isbig = np.isin(lab, bigl)
        dist, (iy, ix) = ndi.distance_transform_edt(~isbig, return_indices=True)
        for i in range(1, n + 1):
            if areas[i] >= BIG: continue
            ys_i, xs_i = np.nonzero(lab == i)
            if not len(ys_i): continue
            k = np.argmin(dist[ys_i, xs_i]); j = lab[iy[ys_i[k], xs_i[k]], ix[ys_i[k], xs_i[k]]]
            if dist[ys_i[k], xs_i[k]] <= 220: col_of[i] = col_of[j]; row_of[i] = row_of[j]
labf = lab
if LOW:
    low = (255 - src.min(axis=2)) > LOW
    dist2, (iy2, ix2) = ndi.distance_transform_edt(lab == 0, return_indices=True)
    labf = np.where(low & (dist2 <= 220), lab[iy2, ix2], 0)
x0_new = np.cumsum([0] + [w + 2 * PAD for w in widths])
moved = 0
for c in range(COT):
    for r in range(HANG if VPAD else 1):
        sel = (col_of[labf] == c) & (labf > 0)
        if VPAD: sel &= (row_of[labf] == r)
        ys, xx = np.nonzero(sel)
        nx = xx - xs[c] + PAD + x0_new[c]
        ny = (ys - ys_[r] + VPAD + r * 2 * VPAD + ys_[r]) if VPAD else ys
        out[ny, nx] = src[ys, xx]
        moved += int(((xx < xs[c]) | (xx >= xs[c + 1])).sum())
Image.fromarray(out).save(path, optimize=True)
print(f'{path}: {W}x{H} -> {W2}x{H2}, {n} hình rời, {moved} px nằm ngoài ô gốc đã đưa về đúng khung')
