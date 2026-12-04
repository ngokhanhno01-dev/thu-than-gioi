#!/usr/bin/env python3
"""Đưa ảnh GPT trong assets/parts/ về chung một lưới pixel.

Chạy: python3 tools/xu_ly_parts.py   (cần pillow, numpy, scipy)
Ra:   assets/parts/nho/*.png  (ảnh nhỏ, nền trong, CHƯA có viền - trang tự viền)
      assets/parts/nho/parts.js

Thêm món mới: bỏ ảnh vào assets/parts/ rồi thêm 1 dòng vào PARTS.
Cỡ tính theo "đơn vị ảnh mẫu" (nhân vật đứng trong mau-nhan-vat.png cao 840).
"""
import base64, io, json, os
import numpy as np
from PIL import Image
from scipy import ndimage

ROOT = os.path.join(os.path.dirname(__file__), '..', 'assets', 'parts')
OUT = os.path.join(ROOT, 'nho')
SAMPLE_H = 840
GRIDS = [64, 80, 96]       # chiều cao nhân vật tính bằng pixel lưới
GAIN = np.array([.95, .945, .95])   # dịu màu ảnh món cho khớp ảnh mẫu

# tên: (file, chiều rộng theo đơn vị mẫu, vùng cắt hoặc None)
PARTS = {
    'dau-truoc':  ('dau-truoc', 480, None),
    'dau-ngang':  ('dau-ngang', 485, None),
    'dau-sau':    ('dau-sau', 480, None),
    'than-truoc': ('than-truoc', 250, None),
    'than-ngang': ('than-ngang', 172, None),
    'than-sau':   ('than-sau', 240, None),
    'nam-tay':    ('nam-tay', 90, None),
    'ban-chan':   ('ban-chan', 112, None),
    'kiem-da':    ('kiem-da', 290, None),
    # Chưa có ảnh bàn chân nhìn trước/sau -> tạm cắt từ ảnh mẫu
    'chan-truoc': ('mau-nhan-vat', None, (158, 795, 272, 884)),
    'chan-sau':   ('mau-nhan-vat', None, (1260, 795, 1366, 880)),
}

def load(name):
    a = np.array(Image.open(os.path.join(ROOT, name + '.png')).convert('RGB')).astype(float)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    bg = (r > 140) & (b > 140) & (g < 100) & (np.abs(r - b) < 80)
    bg = ndimage.binary_dilation(bg, iterations=1)      # bỏ viền hồng răng cưa
    return a, ~bg

def strip_outline(a, fg, depth):
    """Bóc viền đen ngoài (tối + nối với nền, sâu tối đa `depth` px)."""
    dark = fg & (a @ [.299, .587, .114] < 38)
    gone = ~fg
    for _ in range(depth):
        gone = gone | (ndimage.binary_dilation(gone) & dark)
    return fg & ~gone

def shrink(a, solid, w, h):
    H, W = solid.shape
    xs = np.linspace(0, W, w + 1).round().astype(int)
    ys = np.linspace(0, H, h + 1).round().astype(int)
    out = np.zeros((h, w, 4), np.uint8)
    lum = a @ [.299, .587, .114]
    for j in range(h):
        for i in range(w):
            s = solid[ys[j]:ys[j+1], xs[i]:xs[i+1]]
            if s.size == 0 or s.mean() < .5:
                continue
            px = a[ys[j]:ys[j+1], xs[i]:xs[i+1]][s]
            l = lum[ys[j]:ys[j+1], xs[i]:xs[i+1]][s]
            dk = l < 55
            if dk.mean() > .3:                       # giữ nét trong (kẽ tóc, mắt)
                c = px[dk].mean(0)
            else:                                    # lấy màu giữa, không bị nhòe
                rest = px[~dk]; rl = l[~dk]
                order = np.argsort(rl); n = len(order)
                c = rest[order[n//4: max(n//4+1, 3*n//4)]].mean(0)
            out[j, i, :3] = np.clip(c, 0, 255); out[j, i, 3] = 255
    return out

def main():
    os.makedirs(OUT, exist_ok=True)
    data = {}
    for grid in GRIDS:
        k = grid / SAMPLE_H
        imgs = {}
        for key, (src, width, crop) in PARTS.items():
            a, fg = load(src)
            if crop:
                x0, y0, x1, y1 = crop
                a, fg = a[y0:y1, x0:x1], fg[y0:y1, x0:x1]
                lab, n = ndimage.label(fg)
                fg = lab == 1 + np.argmax(ndimage.sum(fg, lab, range(1, n+1)))
                depth, gain = 8, 1
            else:
                depth, gain = 24, GAIN
            ys, xs = np.where(fg)
            a, fg = a[ys.min():ys.max()+1, xs.min():xs.max()+1], fg[ys.min():ys.max()+1, xs.min():xs.max()+1]
            if width is None:
                width = fg.shape[1]
            else:
                lum = (a @ [.299, .587, .114])[..., None]
                a = (lum + (a - lum) * .9) * gain    # bớt tươi
            solid = strip_outline(np.pad(a, ((1,1),(1,1),(0,0))), np.pad(fg, 1), depth)[1:-1, 1:-1]
            ys, xs = np.where(solid)
            sc = fg.shape[1] / (width * k)          # px nguồn cho 1 pixel lưới
            a, solid = a[ys.min():ys.max()+1, xs.min():xs.max()+1], solid[ys.min():ys.max()+1, xs.min():xs.max()+1]
            w, h = max(1, round(solid.shape[1] / sc)), max(1, round(solid.shape[0] / sc))
            imgs[key] = shrink(a, solid, w, h)
        # bảng màu chung cho mọi món
        pix = np.concatenate([v[v[..., 3] > 0][:, :3] for v in imgs.values()])
        pal_img = Image.fromarray(pix[None]).quantize(48, method=Image.Quantize.MEDIANCUT, kmeans=3)
        pal = np.array(pal_img.getpalette()[:48*3]).reshape(-1, 3)
        data[grid] = {}
        for key, v in imgs.items():
            m = v[..., 3] > 0
            idx = ((v[m][:, None, :3].astype(int) - pal[None]) ** 2).sum(2).argmin(1)
            v[m, :3] = pal[idx]
            buf = io.BytesIO(); Image.fromarray(v).save(buf, 'PNG')
            data[grid][key] = 'data:image/png;base64,' + base64.b64encode(buf.getvalue()).decode()
            if grid == 80:
                Image.fromarray(v).save(os.path.join(OUT, key + '.png'))
            print(grid, key, v.shape[1], 'x', v.shape[0])
    with open(os.path.join(OUT, 'parts.js'), 'w') as f:
        f.write('// Tự sinh bởi tools/xu_ly_parts.py\nconst PARTS_DATA = ' + json.dumps(data) + ';\n')
        ref = Image.open(os.path.join(ROOT, 'mau-nhan-vat.png')).convert('RGB').resize((836, 470), Image.NEAREST)
        buf = io.BytesIO(); ref.save(buf, 'JPEG', quality=85)
        f.write('const PARTS_REF = "data:image/jpeg;base64,' + base64.b64encode(buf.getvalue()).decode() + '";\n')

if __name__ == '__main__':
    main()
