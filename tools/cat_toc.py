#!/usr/bin/env python3
"""Cắt tóc từ assets/toc.png rồi ráp lên đầu nhân vật trọc, ra mỗi kiểu 1 sprite sheet.

Chạy: python3 tools/cat_toc.py   (cần tools/cat_nhan_vat.py + assets/nhan-vat/troc-sheet.png)
Vào:  assets/toc.png (lưới 9 cột x 7 hàng, nền hồng; mọi kiểu tóc quay mặt PHẢI, tai ở góc dưới trái)
      assets/nhan-vat/troc-sheet.png (nhân vật trọc)
Ra:   assets/nhan-vat/toc-<id>.png  (cùng khuôn troc-sheet.png, đã có tóc; game chỉ cần đổi ảnh nạp)
Thêm kiểu mới: thêm 1 dòng vào STYLES (id, hàng, cột, tên); hàng/cột đếm từ 0.
"""
import os, json, importlib.util
import numpy as np
from PIL import Image
from scipy import ndimage

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.join(HERE, '..', 'assets')
spec = importlib.util.spec_from_file_location('cnv', os.path.join(HERE, 'cat_nhan_vat.py'))
cnv = importlib.util.module_from_spec(spec); spec.loader.exec_module(cnv)
CW, CH = cnv.CW, cnv.CH

# id, hàng, cột, tên, (tuỳ chọn) hệ số cỡ, dịch y (px, âm = lên)
STYLES = [
    ('ngan',   0, 6, 'Ngắn gọn'),
    ('dung',   0, 0, 'Dựng gai'),
    ('vang',   2, 3, 'Gai vàng'),
    ('hat',    4, 1, 'Hất ngược', 1.08, -2),
    ('xu',     4, 3, 'Xù (afro)'),
    ('bui',    0, 5, 'Búi đỉnh đầu'),
    ('duoi',   4, 7, 'Đuôi ngựa', 1.12, -4),
    ('trang',  1, 8, 'Trắng bạc'),
]
HAIR_SC = .62        # cỡ chung: ảnh tóc và ảnh đầu cùng một họa sĩ nên chung 1 tỉ lệ; cột 5 của STYLES nhân thêm nếu muốn to/nhỏ hơn
PAD = 16             # thêm chỗ phía trên mỗi ô cho tóc cao (ô mới 176x160, neo chân y = 152)
MUTE = (.88, .95)    # giống bước dịu màu trong cat_nhan_vat.py

def hair_cells(img, rows=7, cols=9):
    h, w = img.shape[:2]
    for r in range(rows):
        for c in range(cols):
            y0, y1 = int(r * h / rows), int((r + 1) * h / rows)
            x0, x1 = int(c * w / cols), int((c + 1) * w / cols)
            yield (r, c), img[y0:y1, x0:x1].copy()

def clean(c):
    a = c[..., 3] > 0
    lab, k = ndimage.label(a, structure=np.ones((3, 3)))
    if k == 0: return None
    size = ndimage.sum(a, lab, range(1, k + 1))
    main = lab == 1 + np.argmax(size)
    near = ndimage.binary_dilation(main, iterations=7)           # giữ kẹp/ghim sát tóc, bỏ tóc ô bên cạnh lấn sang
    keep = np.isin(lab, np.unique(lab[near & a]))
    keep &= ~((lab != lab[main][0]) & (ndimage.sum(a, lab, lab) < 25))
    c[..., 3] = np.where(keep, 255, 0)
    ys, xs = np.where(keep)
    return c[ys.min():ys.max() + 1, xs.min():xs.max() + 1]

def ear_mask(c):
    """mặt nạ cái tai (da hồng, hơi cam) ở nửa dưới bên trái của kiểu tóc; None nếu không thấy"""
    rgb = c[..., :3].astype(float) / 255
    mx, mn = rgb.max(2), rgb.min(2)
    sat = (mx - mn) / np.maximum(mx, 1e-3)
    hue = np.degrees(np.arctan2(np.sqrt(3) * (rgb[..., 1] - rgb[..., 2]), 2 * rgb[..., 0] - rgb[..., 1] - rgb[..., 2])) % 360
    m = (c[..., 3] > 0) & (mx > .72) & (sat > .15) & (sat < .55) & ((hue < 22) | (hue > 340))
    h, w = m.shape
    m[:int(h * .35)] = False; m[:, int(w * .6):] = False
    lab, k = ndimage.label(m)
    if k == 0: return None
    size = ndimage.sum(m, lab, range(1, k + 1))
    return lab == 1 + np.argmax(size)

def ear_of(c):
    """tâm cái tai của kiểu tóc"""
    m = ear_mask(c)
    if m is None: return (c.shape[1] * .35, c.shape[0] * .72)
    ys, xs = np.where(m)
    return xs.mean(), ys.mean()

def drop_ear(c):
    """Bỏ cái tai vẽ sẵn trong tóc (cùng viền quanh nó): tai thật là tai của lớp đầu bên dưới, nên không bao giờ bị 2 tai."""
    m = ear_mask(c)
    if m is None: return c
    c = c.copy(); c[ndimage.binary_dilation(m, iterations=2), 3] = 0
    return c

def body_width(c):
    h = c.shape[0]; a = c[..., 3] > 0
    ws = [np.ptp(np.where(a[y])[0]) + 1 for y in range(int(h * .2), int(h * .55)) if a[y].any()]
    return float(np.median(ws)) if ws else c.shape[1]

def head_box(a):
    """(tâm x, đỉnh y, rộng) của đầu trong 1 khung nhân vật trọc"""
    ys = np.where(a.any(1))[0]; y0 = ys[0]
    xs = np.where(a[y0 + 34])[0]
    return (xs.min() + xs.max()) / 2, y0, xs.max() - xs.min() + 1

# khung không ráp tóc được (đầu lộn ngược / úp xuống đất): hàng, cột
SKIP = {(7, 2), (7, 3), (7, 4), (6, 4)}

def mute(a):
    f = a.astype(float)
    lum = (f[..., :3] @ [.299, .587, .114])[..., None]
    f[..., :3] = np.clip((lum + (f[..., :3] - lum) * MUTE[0]) * MUTE[1], 0, 255)
    return f.astype(np.uint8)

def main():
    src = cnv.key(os.path.join(ROOT, 'toc.png'))
    cells = dict(hair_cells(src))
    dau = os.path.join(ROOT, 'nhan-vat', 'dau-sheet.png')        # có thì dùng đầu mới (tools/cat_dau.py), không thì đầu trọc cũ
    neo = json.load(open(os.path.join(ROOT, 'nhan-vat', 'dau-neo.json'))) if os.path.exists(dau) else {}
    base = Image.open(dau if neo else os.path.join(ROOT, 'nhan-vat', 'troc-sheet.png')).convert('RGBA')
    bsh = np.array(base)
    for row in [('troc', 0, 0, 'Trọc')] + STYLES:
        sid, r, c, name = row[:4]
        hair = mute(clean(cells[(r, c)]))
        ex, ey = ear_of(hair); hair = drop_ear(hair); s0 = HAIR_SC * (row[4] if len(row) > 4 else 1)
        out = Image.new('RGBA', (6 * CW, 8 * (CH + PAD)))
        for fr in range(8):
            for fc in range(6):
                cell = Image.new('RGBA', (CW, CH + PAD))
                a = bsh[fr * CH:(fr + 1) * CH, fc * CW:(fc + 1) * CW, 3] > 0
                if sid != 'troc' and a.any() and (fr, fc) not in SKIP:
                    cx, top, w = head_box(a)
                    s = s0 * w / 66
                    im = Image.fromarray(hair).resize((max(1, round(hair.shape[1] * s)), max(1, round(hair.shape[0] * s))), Image.BOX)
                    al = np.array(im); al[..., 3] = np.where(al[..., 3] > 110, 255, 0); im = Image.fromarray(al)
                    tx, ty = (neo[f'{fr},{fc}'][:2] if f'{fr},{fc}' in neo else (cx - .30 * w, top + .83 * w))   # tai trên đầu
                    px = round(tx - ex * s); py = round(ty - ey * s) + (row[5] if len(row) > 5 else 0)
                    tile = Image.new('RGBA', (CW, CH + PAD)); tile.paste(im, (px, py + PAD), im)
                    cell.alpha_composite(tile)
                out.paste(cell, (fc * CW, fr * (CH + PAD)))
        if sid != 'troc': out.save(os.path.join(ROOT, 'nhan-vat', f'toc-{sid}.png'))   # CHỈ lớp tóc (game vẽ sau thân và đầu)
        print(sid, name, 'scale %.2f' % s0)

if __name__ == '__main__':
    main()
