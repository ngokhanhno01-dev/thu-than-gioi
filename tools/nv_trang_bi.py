"""Đóng gói giáp + mũ thành atlas cho khuôn trang bị.
Chạy ở gốc repo:  python3 tools/nv_trang_bi.py
Đọc  assets/giap-nam/giap-<loai>-nam.jpg, assets/giap-nu/giap-<loai>-nu.jpg, assets/mu/mu-<loai>.png
Ghi  assets/trang-bi/trang-bi.png  +  assets/trang-bi/trang-bi-cat.json
Tên khung: giap_<loai>_<nam|nu>_<truoc|ngang|sau>,  mu_<loai>_<nam|nu>_<truoc|sau|ngang>
Thêm loại mới = bỏ ảnh vào đúng thư mục theo quy ước tên rồi chạy lại (tự nhận).
"""
import glob, json, os, re, sys
import numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(__file__))
from nv_key import key, comps

SS = 0.5          # thu nhỏ khi đóng gói (ảnh gốc ~400px/bộ phận, trong game chỉ vẽ ~40-120px)
MIN_AREA = 1500   # bỏ vụn (logo sao, nhiễu)

def merge_x(boxes, gap=24):
    boxes = sorted(boxes, key=lambda b: b[0]); out = []
    for b in boxes:
        if out and b[0] <= out[-1][2] + gap:
            o = out[-1]; out[-1] = (min(o[0], b[0]), min(o[1], b[1]), max(o[2], b[2]), max(o[3], b[3]))
        else: out.append(tuple(b[:4]))
    return out

def trim(rgba, b):
    c = rgba[b[1]:b[3], b[0]:b[2]].copy(); ys, xs = np.where(c[..., 3] > 0)
    return c[ys.min():ys.max() + 1, xs.min():xs.max() + 1]

def small(a):
    im = Image.fromarray(a); w, h = max(1, round(im.width * SS)), max(1, round(im.height * SS))
    return np.array(im.resize((w, h), Image.LANCZOS))

parts = {}
def add(name, arr): parts[name] = small(arr)

for g in ('nam', 'nu'):                                   # giáp: 1 hàng x 3 góc
    for f in sorted(glob.glob(f'assets/giap-{g}/giap-*-{g}.jpg')):
        loai = re.match(rf'giap-(.+)-{g}\.jpg', os.path.basename(f)).group(1)
        rg = key(f); bx = merge_x([b for b in comps(rg, minarea=MIN_AREA)])
        if len(bx) != 3: print('!! CẦN XEM LẠI', f, 'tìm thấy', len(bx), 'khối'); continue
        for n, b in zip(['truoc', 'ngang', 'sau'], bx): add(f'giap_{loai}_{g}_{n}', trim(rg, b))

for f in sorted(glob.glob('assets/mu/mu-*.png')):          # mũ: 2 hàng (nam trên, nữ dưới) x 3 góc (trước, sau, ngang)
    loai = re.match(r'mu-(.+)\.png', os.path.basename(f)).group(1)
    rg = key(f); cs = comps(rg, minarea=MIN_AREA); mid = rg.shape[0] / 2
    for g, row in (('nam', [c for c in cs if (c[1] + c[3]) / 2 < mid]), ('nu', [c for c in cs if (c[1] + c[3]) / 2 >= mid])):
        bx = merge_x(row)
        if len(bx) != 3: print('!! CẦN XEM LẠI', f, g, 'tìm thấy', len(bx), 'khối'); continue
        for n, b in zip(['truoc', 'sau', 'ngang'], bx): add(f'mu_{loai}_{g}_{n}', trim(rg, b))

# xếp kệ (shelf packing)
W = 2048; x = y = rowh = 0; cut = {}
order = sorted(parts, key=lambda k: -parts[k].shape[0])
for k in order:
    h, w = parts[k].shape[:2]
    if x + w + 2 > W: x = 0; y += rowh + 2; rowh = 0
    cut[k] = [x, y, w, h]; x += w + 2; rowh = max(rowh, h)
H = y + rowh + 2
atlas = np.zeros((H, W, 4), np.uint8)
for k, (x, y, w, h) in cut.items(): atlas[y:y + h, x:x + w] = parts[k]
os.makedirs('assets/trang-bi', exist_ok=True)
Image.fromarray(atlas).save('assets/trang-bi/trang-bi.png', optimize=True)
json.dump({'ss': SS, 'cut': cut}, open('assets/trang-bi/trang-bi-cat.json', 'w'), separators=(',', ':'))
print(len(cut), 'khung, atlas', W, 'x', H, os.path.getsize('assets/trang-bi/trang-bi.png') // 1024, 'KB')
