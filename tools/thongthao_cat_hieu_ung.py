#!/usr/bin/env python3
"""Tách 13 ảnh hiệu ứng Thông thạo (17/12/2026, nền xanh lá, 1 hàng khung) thành dải khung trong suốt assets/hieu-ung/tt-*.png.
Đọc assets/vu-khi-goc/tt-<tên>-goc.png. Mỗi khung cắt quanh ĐIỂM NEO chỉ tay (tâm vòng / chỗ cắm đất) nên khung không nhảy."""
import numpy as np, os
from PIL import Image
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
# tên: (điểm neo (x, y) từng khung trong ảnh gốc 1536x1024, bạc?)  bạc = bỏ hết ánh xanh (game nhuộm theo bậc)
S = {
 'no-xuyentam': ([(213,509),(593,509),(981,509),(1360,509)], False),
 'no-tuluc': ([(200,537),(586,548),(963,553),(1341,548)], False),
 'cung-tienxuyen': ([(200,509),(590,509),(972,509),(1345,509)], False),
 'cung-thosan': ([(198,497),(590,500),(960,497),(1343,497)], False),
 'kiem-thaptu': ([(220,497),(597,497),(965,500),(1328,500)], False),
 'kiem-kiemthanh': ([(179,525),(582,525),(988,525),(1377,525)], False),
 'boom-gio': ([(204,532),(585,532),(958,532),(1338,532)], True),
 'thuong-cam': ([(182,575),(563,575),(945,575),(1328,575)], True),
 'bua-diachan': ([(185,520),(563,520),(958,520),(1341,520)], True),
 'bua-da': ([(133,590),(380,590),(626,590),(880,590),(1140,590),(1398,590)], True),
 'riu-huyetno': ([(190,525),(570,520),(955,520),(1345,525)], False),
 'riu-vung': ([(205,530),(581,530),(964,530),(1340,530)], True),
 'dao-vet': ([(137,522),(365,522),(614,522),(862,522),(1152,522),(1410,522)], True),
}
for name, (neo, bac) in S.items():
    a = np.array(Image.open(os.path.join(R, 'assets/vu-khi-goc/tt-%s-goc.png' % name)).convert('RGB').resize((1536, 1024))).astype(float)
    bg = np.median(a[:40].reshape(-1, 3), 0)
    gr = a[:, :, 1] - np.maximum(a[:, :, 0], a[:, :, 2]); g0 = bg[1] - max(bg[0], bg[2])
    al = np.clip((1 - gr / g0) * 1.15 - 0.04, 0, 1); al[al < 0.04] = 0
    al[:12] = 0; al[-12:] = 0; al[:, :6] = 0; al[:, -6:] = 0; al[:250] = 0; al[800:] = 0      # bỏ nhiễu mép (hình nằm trong dải 250-800)
    fg = np.clip((a - (1 - al[..., None]) * bg) / np.maximum(al[..., None], 0.05), 0, 255)
    lim = (fg[:, :, 0] + fg[:, :, 2]) / 2 if bac else np.maximum(fg[:, :, 0], fg[:, :, 2])
    mid = (fg[:, :, 0] + fg[:, :, 2]) / 2
    if name in ('no-xuyentam', 'no-tuluc', 'kiem-kiemthanh'): lim = fg[:, :, 0] * 0.9          # vàng / cam: hết ánh xanh lá
    elif name in ('riu-huyetno', 'kiem-thaptu', 'cung-thosan'): lim = mid                      # đỏ / tím
    elif name == 'cung-tienxuyen': lim = np.maximum(fg[:, :, 0], fg[:, :, 2] * 0.85)           # lam
    fg[:, :, 1] = np.minimum(fg[:, :, 1], lim)
    rgba = np.dstack([fg, al * 255]).astype(np.uint8)
    cnt = (al > 0.1).sum(0)
    cut = [0]
    for (x0, _), (x1, _) in zip(neo, neo[1:]):                 # ranh giới hai khung: cột ít điểm nhất ở khoảng giữa
        lo, hi = x0 + (x1 - x0) * 3 // 10, x0 + (x1 - x0) * 7 // 10
        cut.append(lo + int(np.argmin(cnt[lo:hi] + np.abs(np.arange(lo, hi) - (x0 + x1) / 2) * 0.01)))
    cut.append(1536)
    ex = []
    for i, (x, y) in enumerate(neo):
        ys, xs = np.where(al[:, cut[i]:cut[i + 1]] > 0.08); xs = xs + cut[i]
        ex.append((x - xs.min(), xs.max() - x, y - ys.min(), ys.max() - y))
    L, Rr, U, D = [max(0, int(max(e[k] for e in ex))) + 3 for k in range(4)]
    fw, fh = L + Rr, U + D
    strip = Image.new('RGBA', (fw * len(neo), fh), (0, 0, 0, 0))
    for i, (x, y) in enumerate(neo):
        m = np.zeros_like(rgba); m[:, cut[i]:cut[i + 1]] = rgba[:, cut[i]:cut[i + 1]]
        fr = Image.fromarray(m).crop((x - L, y - U, x + Rr, y + D))
        strip.paste(fr, (i * fw, 0))
    strip.save(os.path.join(R, 'assets/hieu-ung/tt-%s.png' % name), optimize=True)
    print("%s: n: %d, fw: %d, fh: %d, ax: %d, ay: %d" % (name, len(neo), fw, fh, L, U))
