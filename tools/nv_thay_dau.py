# Thay 6 đầu (nam/nữ x trước/sau/ngang) trong atlas bằng ảnh đầu mới (nền xanh #00FF00, 2 hàng x 3 cột: trước, sau, ngang).
# Dùng: python3 tools/nv_thay_dau.py <anh-dau.png>   (chạy ở gốc repo)
import sys, json, numpy as np
from PIL import Image
sys.path.insert(0, 'tools')
from nv_key import key, comps
def trim(rgba, box):
    x0, y0, x1, y1 = box[:4]
    c = rgba[y0:y1, x0:x1].copy()
    ys, xs = np.where(c[..., 3] > 0)
    return c[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
src = sys.argv[1]
rg = key(src); c = comps(rg)
top = sorted([b for b in c if b[1] < 300], key=lambda t: t[0])
bot = sorted([b for b in c if b[1] >= 300], key=lambda t: t[0])
assert len(top) == 3 and len(bot) == 3, (len(top), len(bot))
new = {}
for g, row in [('nam', top), ('nu', bot)]:
    for n, b in zip(['truoc', 'sau', 'ngang'], row):
        new[f'dau_{g}_{n}'] = trim(rg, b)
atlas = Image.open('assets/nhan-vat/nhan-vat.png').convert('RGBA')
pos = json.load(open('assets/nhan-vat/nhan-vat-cat.json'))
parts = {}
for k, (x, y, w, h) in pos.items():
    if k.startswith('dau_'): continue
    parts[k] = atlas.crop((x, y, x + w, y + h))
for k, arr in new.items(): parts[k] = Image.fromarray(arr)
ims = sorted(parts.items(), key=lambda t: -t[1].height)
W = 1400; x = y = rh = 0; npos = {}
for n, im in ims:
    if x + im.width + 2 > W: x = 0; y += rh + 2; rh = 0
    npos[n] = [x, y, im.width, im.height]; x += im.width + 2; rh = max(rh, im.height)
out = Image.new('RGBA', (W, y + rh), (0, 0, 0, 0))
for n, im in ims: out.alpha_composite(im, tuple(npos[n][:2]))
out.save('assets/nhan-vat/nhan-vat.png', optimize=True)
json.dump(npos, open('assets/nhan-vat/nhan-vat-cat.json', 'w'), separators=(',', ':'))
for k in new: print(k, npos[k])
print(out.size)
