# Cắt icon tiền tệ (Amber, Vỏ Sò) + khung tiền từ 2 ảnh nền xanh lá của người dùng.
# Dùng: python3 tools/cat_tien.py <anh_2_icon> <anh_2_khung>
import sys, numpy as np
from PIL import Image
from scipy import ndimage

def tach_nen(path):
    a = np.array(Image.open(path).convert('RGB')).astype(int)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    nen = (g > 150) & (g - r > 70) & (g - b > 70)
    fg = ~nen
    # viền còn ám xanh: hạ kênh xanh
    vien = fg & ndimage.binary_dilation(nen, iterations=3)
    a[..., 1] = np.where(vien, np.minimum(g, np.maximum(r, b)), g)
    return np.dstack([a, np.where(fg, 255, 0)]).astype(np.uint8)

def manh_lon(rgba, n):
    lab, k = ndimage.label(rgba[..., 3] > 0)
    s = ndimage.sum(np.ones_like(lab), lab, range(1, k + 1))
    ids = np.argsort(s)[::-1][:n] + 1
    out = []
    for i in ids:
        ys, xs = np.where(lab == i)
        c = rgba[ys.min():ys.max() + 1, xs.min():xs.max() + 1].copy()
        c[..., 3] = np.where(lab[ys.min():ys.max() + 1, xs.min():xs.max() + 1] == i, c[..., 3], 0)
        out.append((xs.min(), Image.fromarray(c)))
    return [im for _, im in sorted(out, key=lambda t: t[0])]

icons, khung = sys.argv[1], sys.argv[2]
amber, voso = manh_lon(tach_nen(icons), 2)
for ten, im in (('tien-amber', amber), ('tien-vo-so', voso)):
    s = max(im.size)
    o = Image.new('RGBA', (s, s))
    o.paste(im, ((s - im.width) // 2, (s - im.height) // 2))
    o.resize((128, 128), Image.LANCZOS).save('assets/ui/%s.png' % ten)

# 2 khung trong ảnh chạm / đè vuốt nhau ở giữa -> ghép 1 khung đủ vuốt: nửa trái của khung TRÁI + nửa phải của khung PHẢI
k = Image.fromarray(tach_nen(khung))
o = Image.new('RGBA', (660 + k.width - 1590, k.height))
o.paste(k.crop((0, 0, 660, k.height)), (0, 0))
o.paste(k.crop((1590, 0, k.width, k.height)), (660, 0))
k = o.crop(o.getbbox())
k.resize((360, round(360 * k.height / k.width)), Image.LANCZOS).save('assets/ui/khung-tien.png')
print(k.size)
