#!/usr/bin/env python3
"""Tách sprite sheet kiểu mới 4x4 THEO TỪNG HÀNG THẬT, để hiệu ứng khung này không dính sang khung/hàng khác.
Khác tools/chia_khung.py: hàng được xác định bằng KHE TRỐNG NGANG có thật trong ảnh gốc (dòng không có mực, dài >= 6 px),
mỗi hàng chỉ lấy đúng dải dòng của nó (hiệu ứng hàng trên tràn xuống dưới mốc 1/4 ảnh vẫn thuộc hàng trên).
Cột: nếu hàng có khe trống dọc gần biên cột danh nghĩa (trong +-GAPR px) thì cắt tại giữa khe; không có khe (hiệu ứng dính
nhau) thì dùng lõi (mực > THR) làm mốc, điểm mờ (> LOW) theo lõi gần nhất trong 220 px, mảnh nhỏ < BIG theo hình lớn gần nhất.
Ô mới = ô danh nghĩa + PAD mỗi bên (ngang) + VPAD mỗi phía (dọc): hình học y hệt tools/chia_khung.py nên game dùng như cũ
(neo/chấm xanh giữ nguyên vị trí so với tâm ô danh nghĩa; KHÔNG cần grid.edges).
Chạy: python3 tools/chia_khung_hang.py <anh_goc.png> <anh_ra.png> [PAD=60] [VPAD=80] [THR=130] [LOW=15] [BIG=2500] [GAPR=60]
Ảnh gốc giữ nguyên (ghi ra file khác)."""
import sys
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

src_path, out_path = sys.argv[1], sys.argv[2]
a = lambda i, d: int(sys.argv[i]) if len(sys.argv) > i else d
PAD, VPAD, THR, LOW, BIG, GAPR = a(3, 60), a(4, 80), a(5, 130), a(6, 15), a(7, 2500), a(8, 60)
SLABS = a(10, 4)                                          # số dải ngang mỗi hàng khi cắt kiểu valley
MODE = sys.argv[9] if len(sys.argv) > 9 else 'valley'   # valley: hàng không có khe trống thì cắt tại cột ÍT MỰC NHẤT gần biên; lab: theo lõi gần nhất (hay gán nhầm mảnh nhỏ lấn qua biên)
COT = HANG = 4
src = np.array(Image.open(src_path).convert('RGB')); H, W, _ = src.shape
cw = W / COT
xs = [round(i * cw) for i in range(COT + 1)]
ys_ = [round(i * H / HANG) for i in range(HANG + 1)]
widths = [xs[i + 1] - xs[i] for i in range(COT)]
x0_new = np.cumsum([0] + [w + 2 * PAD for w in widths])
W2 = int(x0_new[-1]); H2 = H + HANG * 2 * VPAD
out = np.full((H2, W2, 3), 255, np.uint8)
dark = 255 - src.min(axis=2)

# 1) dải hàng thật: giữa các khe trống ngang
ink_rows = (dark > 25).sum(axis=1) > 2
bands = []; y = 0
while y < H:
    if ink_rows[y]:
        y0 = y
        gap = 0
        while y < H and (ink_rows[y] or gap < 6):
            gap = 0 if ink_rows[y] else gap + 1
            y += 1
        bands.append((y0, y - gap))
    else:
        y += 1
if len(bands) != HANG:
    sys.exit(f'Tìm thấy {len(bands)} dải hàng {bands}, cần {HANG}: hàng dính nhau, chỉnh tay hoặc dùng chia_khung.py')
print('dải hàng:', bands)

for r, (ya, yb) in enumerate(bands):
    sub = dark[ya:yb + 1]; subimg = src[ya:yb + 1]; hb = yb - ya + 1
    ink_cols = (sub > 25).sum(axis=0) > 2
    # 2) biên cột: khe trống dọc gần biên danh nghĩa, nếu không có thì None
    cuts = [0]; nogap = False
    for i in range(1, COT):
        b = xs[i]; best = None
        for dx in range(0, GAPR + 1):
            for x in (b - dx, b + dx):
                if 0 < x < W and not ink_cols[x]:
                    best = x; break
            if best is not None: break
        if best is None: nogap = True
        cuts.append(best)
    cuts.append(W)
    if not nogap:
        # đưa biên về giữa khe
        for i in range(1, COT):
            x = cuts[i]; l = x; rr = x
            while l > 0 and not ink_cols[l - 1]: l -= 1
            while rr < W - 1 and not ink_cols[rr + 1]: rr += 1
            cuts[i] = (l + rr) // 2
        col = np.zeros((hb, W), int)
        for c in range(COT): col[:, cuts[c]:cuts[c + 1]] = c
        mode = 'khe trống'
        sel_ok = (sub > 0)
        colmap = col
    elif MODE == 'valley':
        # đường cắt theo từng DẢI NGANG (SLABS dải mỗi hàng): mỗi dải chọn khe trống/thung lũng mực riêng quanh biên danh nghĩa,
        # vì hiệu ứng khung bên cạnh lấn vào ở độ cao khác với thân thú (vd đuôi lửa phía dưới lấn qua, đầu sư tử phía trên chạm biên)
        col = np.zeros((hb, W), int); allcuts = []
        for k in range(SLABS):
            ra, rb = k * hb // SLABS, (k + 1) * hb // SLABS
            cnt = (sub[ra:rb] > 25).sum(axis=0).astype(float); cs = [0]
            for i in range(1, COT):
                b = xs[i]; lo, hi = max(1, b - GAPR), min(W - 1, b + GAPR)
                seg = cnt[lo:hi + 1]; mn = seg.min(); ok = seg <= mn + (1 if mn <= 2 else 0)
                runs = []; j = 0
                while j < len(ok):
                    if ok[j]:
                        j0 = j
                        while j < len(ok) and ok[j]: j += 1
                        runs.append((lo + j0, lo + j - 1))
                    else: j += 1
                cx = min(((u + v) // 2 for u, v in runs), key=lambda x: abs(x - b))   # giữa khe gần biên danh nghĩa nhất
                cs.append(cx)
            cs.append(W); allcuts.append(cs[1:COT])
            for c in range(COT): col[ra:rb, cs[c]:cs[c + 1]] = c
        mode = 'đường cắt theo dải ngang, biên ' + str(allcuts)
        sel_ok = (sub > 0)
        colmap = col
    else:
        mask = sub > THR
        lab, n = ndi.label(ndi.binary_dilation(mask, iterations=1), structure=np.ones((3, 3)))
        cents = ndi.center_of_mass(mask, lab, range(1, n + 1))
        col_of = np.zeros(n + 1, int)
        for i, (cy, cx) in enumerate(cents, 1):
            col_of[i] = min(COT - 1, max(0, int(np.searchsorted(xs, cx, side='right') - 1)))
        areas = ndi.sum(mask, lab, range(0, n + 1)); areas[0] = 0
        bigl = np.where(areas >= BIG)[0]
        if len(bigl):
            isbig = np.isin(lab, bigl)
            dist, (iy, ix) = ndi.distance_transform_edt(~isbig, return_indices=True)
            for i in range(1, n + 1):
                if areas[i] >= BIG: continue
                yy, xx = np.nonzero(lab == i)
                if not len(yy): continue
                k = np.argmin(dist[yy, xx]); j = lab[iy[yy[k], xx[k]], ix[yy[k], xx[k]]]
                if dist[yy[k], xx[k]] <= 220: col_of[i] = col_of[j]
        low = sub > LOW
        d2, (iy2, ix2) = ndi.distance_transform_edt(lab == 0, return_indices=True)
        labf = np.where(low & (d2 <= 220), lab[iy2, ix2], 0)
        colmap = np.where(labf > 0, col_of[labf], -1)
        sel_ok = labf > 0
        mode = 'lõi gần nhất (hiệu ứng dính nhau)'
    moved = 0
    for c in range(COT):
        sel = sel_ok & (colmap == c)                              # chế độ khe/thung lũng: chép NGUYÊN điểm ảnh trong cột (kể cả trắng/xanh rất nhạt: ruột khói tuyết, bóng mờ); không lọc theo độ đậm
        yy, xx = np.nonzero(sel)
        ny = yy + ya + VPAD * (2 * r + 1)
        nx = xx - xs[c] + PAD + x0_new[c]
        ok = (nx >= x0_new[c]) & (nx < x0_new[c + 1])
        out[ny[ok], nx[ok]] = subimg[yy[ok], xx[ok]]
        moved += int(((xx < xs[c]) | (xx >= xs[c + 1])).sum())
        if (~ok).any(): print(f'  hàng {r + 1} cột {c + 1}: {int((~ok).sum())} px tràn quá PAD, bị cắt')
    print(f'hàng {r + 1}: dải y {ya}..{yb}, cắt theo {mode}, {moved} px nằm ngoài ô danh nghĩa đã đưa về đúng khung')
Image.fromarray(out).save(out_path, optimize=True)
print(f'{src_path}: {W}x{H} -> {out_path} {W2}x{H2}')
