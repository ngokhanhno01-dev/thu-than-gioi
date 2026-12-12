#!/usr/bin/env python3
"""Cắt 2 tấm vũ khí sự kiện (lưới 2x2, nền trắng) thành assets/vu-khi/<loai>-<12|13>.png + su-kien.js. Bậc 12 = Giáng Sinh, 13 = Tết."""
import os, json
import numpy as np
from PIL import Image
from scipy import ndimage as ndi
R = os.path.join(os.path.dirname(__file__), '..', 'assets')
# (bậc, ô 0..3, loại, điểm cầm trên ảnh gốc, cao xuất ra, cao khi vẽ (hạt), đầu dây cung trên ảnh gốc)
BO = {'su-kien-noel': (12, 627, [(0,'kiem',(340,520),443,22,None), (1,'bua',(940,455),440,24,None),
                                 (2,'cung',(275,915),490,22,[(395,665),(410,1150)]), (3,'khien',(940,950),350,20,None)]),
      'su-kien-tet':  (13, 692, [(0,'bua',(342,485),450,25,None), (1,'thuong',(938,480),487,38,None),
                                 (2,'cung',(280,895),490,22,[(455,665),(455,1130)]), (3,'khien',(940,925),350,20,None)])}
meta, day = {}, {}
for ten, (bac, cat_y, ds) in BO.items():
    rgb = np.array(Image.open(f'{R}/vu-khi-goc/{ten}.png').convert('RGB'))
    lab, _ = ndi.label(rgb.min(axis=2) >= 236)
    vien = (set(lab[0]) | set(lab[-1]) | set(lab[:, 0]) | set(lab[:, -1])) - {0}
    vat = ~np.isin(lab, list(vien))
    cum, n = ndi.label(ndi.binary_dilation(vat, iterations=2))
    cum = cum * vat
    tam = ndi.center_of_mass(vat, cum, range(1, n + 1)); dt = ndi.sum(vat, cum, range(1, n + 1))
    for o, loai, cam, cao, dai, dd in ds:
        ids = [i + 1 for i, (y, x) in enumerate(tam)
               if (x >= 627) == (o % 2 == 1) and (y >= cat_y) == (o >= 2) and dt[i] > (3000 if loai == 'thuong' else 40)]
        m = np.isin(cum, ids); ys, xs = np.where(m); x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
        a = np.dstack([rgb, np.where(m, 255, 0).astype(np.uint8)])[y0:y1, x0:x1]
        s = cao / (y1 - y0); w = round((x1 - x0) * s)
        Image.fromarray(a, 'RGBA').resize((w, cao), Image.LANCZOS).save(f'{R}/vu-khi/{loai}-{bac}.png')
        meta.setdefault(loai, {})[bac] = {'w': w, 'h': cao, 'goc': None, 'cam': {'cam': [round(float(cam[0]-x0)/float(x1-x0), 3), round(float(cam[1]-y0)/float(y1-y0), 3)], 'dai': dai}}
        if dd: day[bac] = [[round(float(px - x0) * s), round(float(py - y0) * s)] for px, py in dd]
        print(loai, bac, w, cao)
with open(f'{R}/vu-khi/su-kien.js', 'w') as f:
    f.write('/* TỰ SINH bởi tools/vk_su_kien.py. Bậc 12 = Giáng Sinh, 13 = Tết: khung + điểm cầm riêng từng ảnh. Nạp SAU vu-khi.js và neo.js. */\n')
    f.write('for (const [l, r] of Object.entries(%s)) window.VU_KHI_ANH[l].rieng = r;\n' % json.dumps(meta))
    for b, d in day.items(): f.write(f'window.VK_DAY.cung[{b - 1}] = {json.dumps(d)};\n')
