#!/usr/bin/env python3
"""Cắt 10 áo choàng (assets/trang-bi-goc/ao-choang.png, nền trắng) -> assets/trang-bi/choang-<tên>.webp (nền trong).
Chạy ở gốc repo: python3 tools/nv_ao_choang.py [thư mục xem thử]
In ra bảng CHOANG_NEO (điểm cổ áo, tỉ lệ 0..1 trong ảnh) để dán vào nhanvat.js.
Thứ tự 10 áo trùng 10 bộ giáp: la, da, xuong, dong, bac / vang, kimcuong, ngoc, hacdiem, dungnham."""
import json, sys
import numpy as np
from PIL import Image
from scipy import ndimage

TEN = ['la', 'da', 'xuong', 'dong', 'bac', 'vang', 'kimcuong', 'ngoc', 'hacdiem', 'dungnham']
a = np.array(Image.open('assets/trang-bi-goc/ao-choang.png').convert('RGB'), int)
# nền trắng: chỉ xoá phần trắng NỐI với mép ảnh (giữ nét sáng bên trong áo bạc / băng)
gan_trang = (255 - a).max(2) < 22
lab, _ = ndimage.label(gan_trang)
bien = np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))
nen = np.isin(lab, bien[bien > 0])
vat = ndimage.binary_opening(~nen, iterations=1)
lab, n = ndimage.label(ndimage.binary_dilation(vat, iterations=4))
co = ndimage.sum(vat, lab, range(1, n + 1))
obj = ndimage.find_objects(lab)
chon = sorted(np.argsort(co)[::-1][:10], key=lambda i: ((obj[i][0].start + obj[i][0].stop) // 2 // 512, obj[i][1].start))
assert len(chon) == 10, len(chon)
neo = {}
ra = sys.argv[1] if len(sys.argv) > 1 else None
for ten, i in zip(TEN, chon):
    sl = obj[i]
    rgb = a[sl].astype(np.uint8)
    al = (vat[sl] & (lab[sl] == i + 1)) * 255
    im = Image.fromarray(np.dstack([rgb, al.astype(np.uint8)]), 'RGBA')
    ys, xs = np.nonzero(al > 128)
    im = im.crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1))
    im.save('assets/trang-bi/choang-%s.webp' % ten, lossless=True)
    # cổ áo = lỗ tối ở mép trên: lấy tâm hàng trên cùng (15% cao) làm điểm neo
    b = np.array(im)[..., 3] > 128
    h, w = b.shape
    top = b[:max(2, int(h * 0.16))]
    yy, xx = np.nonzero(top)
    neo[ten] = [round(float(xx.mean()) / w, 3), 0.1, w, h]
    if ra: im.save('%s/choang-%s.png' % (ra, ten))
print('const CHOANG_NEO = ' + json.dumps(neo, separators=(',', ':')) + ';')
