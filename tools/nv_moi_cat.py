#!/usr/bin/env python3
"""Cắt ảnh nhân vật MỚI (chibi trọc, 1 kiểu duy nhất) thành các bộ phận: đầu, thân, tay trái/phải, chân trái/phải.
Chạy ở gốc repo:  python3 tools/nv_moi_cat.py
Đọc  assets/nhan-vat/nv-moi-goc.png  (ảnh gốc, nền xanh lá, GIỮ NGUYÊN)
Ghi  assets/nhan-vat/nv-moi.png (atlas có alpha) + nv-moi.json (khung từng bộ phận theo toạ độ ảnh gốc).
Toạ độ trong JSON là toạ độ ẢNH GỐC (px), game tự đổi sang đơn vị thế giới (nhanvat.js)."""
import json, os
import numpy as np
from PIL import Image

os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
SRC = 'assets/nhan-vat/nv-moi-goc.png'
S = 0.1455                       # tỉ lệ atlas: 1 ô pixel-art (~27,5 px ảnh gốc) = 4 px atlas
im = Image.open(SRC).convert('RGB')
a = np.array(im).astype(int)
R, G, B = a[..., 0], a[..., 1], a[..., 2]
bg = (G > R + 20) & (G > B + 20)                 # nền xanh + bóng xanh đậm; da kem và viền đen không bị dính
alpha = np.where(bg, 0, 255).astype(np.uint8)
rgba = np.dstack([a.astype(np.uint8), alpha])
H, W = alpha.shape
yy, xx = np.mgrid[0:H, 0:W]

head = (yy < 702)
legL = (yy >= 1005) & (xx < 580)
legR = (yy >= 1005) & (xx >= 580)
armL = (yy >= 722) & (yy < 1005) & (xx < 380)
armR = (yy >= 722) & (yy < 1005) & (xx >= 790)
torso = (yy >= 702) & (yy < 1005) & ~armL & ~armR
parts = {'dau': head, 'than': torso, 'tayT': armL, 'tayP': armR, 'chanT': legL, 'chanP': legR}

out, meta, x0 = [], {}, 0
for name, m in parts.items():
    m = m & (alpha > 0)
    ys, xs = np.where(m)
    sx0, sx1, sy0, sy1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
    crop = rgba[sy0:sy1, sx0:sx1].copy()
    crop[..., 3] = np.where(m[sy0:sy1, sx0:sx1], crop[..., 3], 0)
    img = Image.fromarray(crop, 'RGBA')
    w, h = max(1, round((sx1 - sx0) * S)), max(1, round((sy1 - sy0) * S))
    img = img.resize((w, h), Image.BOX)
    out.append((name, img)); meta[name] = {'sx': int(sx0), 'sy': int(sy0), 'sw': int(sx1 - sx0), 'sh': int(sy1 - sy0)}
AW = sum(i.size[0] + 2 for _, i in out); AH = max(i.size[1] for _, i in out)
atlas = Image.new('RGBA', (AW, AH), (0, 0, 0, 0)); x = 0
for name, img in out:
    atlas.paste(img, (x, 0)); meta[name].update({'ax': x, 'ay': 0, 'aw': img.size[0], 'ah': img.size[1]}); x += img.size[0] + 2
atlas.save('assets/nhan-vat/nv-moi.png', optimize=True)
meta['_chung'] = {'xc': 575, 'yFoot': 1108, 'cao': 853, 'ghi_chu': 'toạ độ ảnh gốc; xc = giữa thân, yFoot = đáy chân; cao = đầu->chân (px ảnh gốc)'}
json.dump(meta, open('assets/nhan-vat/nv-moi.json', 'w'), ensure_ascii=False, indent=1)
print('atlas', atlas.size, {k: (v['aw'], v['ah']) for k, v in meta.items() if k[0] != '_'})
