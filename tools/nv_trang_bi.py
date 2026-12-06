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
from nv_key import comps
from scipy import ndimage as ndi

def key(path):
    """Tách nền xanh theo MÀU NỀN THẬT của từng ảnh (không xoá mọi màu xanh) nên bộ lá/lục bảo giữ nguyên màu xanh của chúng."""
    im = np.array(Image.open(path).convert('RGB')).astype(int)
    H, W = im.shape[:2]
    corners = np.concatenate([im[:12, :12].reshape(-1, 3), im[:12, -12:].reshape(-1, 3), im[-12:, :12].reshape(-1, 3), im[-12:, -12:].reshape(-1, 3)])
    bgc = np.median(corners, axis=0)
    dist = np.sqrt(((im - bgc) ** 2).sum(-1))
    bg0 = dist < 70                                          # màu giống nền (khá thuần: lệch ~5 ở mọi ảnh)
    # CHỈ coi là nền phần nối với mép ảnh (hoặc mảng rất lớn): các mảnh xanh nhỏ NẰM TRONG món đồ (ngọc lục bảo, lá...) không bị xoá thành lỗ trong suốt
    lab, nl = ndi.label(bg0)
    edge = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    sizes = ndi.sum(bg0, lab, range(nl + 1))
    keep = np.zeros(nl + 1, bool)
    for i in range(1, nl + 1):
        if i in edge or sizes[i] > 6000: keep[i] = True
    bg = keep[lab]
    near = ndi.binary_dilation(bg, iterations=3) & ~bg       # viền răng cưa/ám xanh sát nền
    r, g, b = im[..., 0], im[..., 1], im[..., 2]
    halo = near & (dist < 125) & (g - np.maximum(r, b) > 55)
    bg = bg | halo
    out = im.copy()
    ring = ndi.binary_dilation(bg, iterations=3) & ~bg       # còn lại sát nền: bớt ám xanh, màu lá bên trong giữ nguyên
    out[..., 1] = np.where(ring, np.minimum(g, np.maximum(r, b) + 28 + (g - np.maximum(r, b)).clip(0, 40) // 2), g)
    a = ~bg
    a = ndi.binary_opening(a, iterations=1)
    if path.endswith('.jpg'):                                # xoá logo ngôi sao ở góc phải dưới
        yy, xx = np.mgrid[0:H, 0:W]
        sp = (xx > W * 0.92) & (yy > H * 0.88) & (np.minimum(np.minimum(r, g), b) > 120) & (np.abs(r - b) < 40)
        a &= ~ndi.binary_dilation(sp, iterations=3)
    return np.dstack([out, a * 255]).astype(np.uint8)

SS = 0.5          # thu nhỏ khi đóng gói (ảnh gốc ~400px/bộ phận, trong game chỉ vẽ ~40-120px)
ALIAS = {'osidian': 'osidan'}   # file giap-osidian-nam.jpg đánh máy khác các file còn lại (osidan): gộp về 1 id
MIN_AREA = 1500   # bỏ vụn (logo sao, nhiễu)

def merge_x(boxes, gap=24):
    boxes = sorted(boxes, key=lambda b: b[0]); out = []
    for b in boxes:
        if out and b[0] <= out[-1][2] + gap:
            o = out[-1]; out[-1] = (min(o[0], b[0]), min(o[1], b[1]), max(o[2], b[2]), max(o[3], b[3]))
        else: out.append(tuple(b[:4]))
    return out

def trim(rgba, b):
    c = rgba[b[1]:b[3], b[0]:b[2]].copy()
    # bỏ mảnh rác (logo ngôi sao Gemini, nhiễu) nằm trong khung nhưng tách rời món đồ: giữ cụm lớn nhất + cụm >= 15% cụm lớn nhất
    lab, n = ndi.label(ndi.binary_dilation(c[..., 3] > 0, iterations=4))
    if n > 1:
        ar = ndi.sum(c[..., 3] > 0, lab, range(1, n + 1)); mx = ar.max()
        for i, a in enumerate(ar, 1):
            if a < mx * 0.15: c[lab == i] = 0
    ys, xs = np.where(c[..., 3] > 0)
    return c[ys.min():ys.max() + 1, xs.min():xs.max() + 1]

def small(a):
    im = Image.fromarray(a); w, h = max(1, round(im.width * SS)), max(1, round(im.height * SS))
    return np.array(im.resize((w, h), Image.LANCZOS))

parts = {}
def add(name, arr): parts[name] = small(arr)

for g in ('nam', 'nu'):                                   # giáp: 1 hàng x 3 góc
    for f in sorted(glob.glob(f'assets/giap-{g}/giap-*-{g}.jpg') + glob.glob(f'assets/giap-{g}/giap-*-{g}.png')):
        loai = re.match(rf'giap-(.+)-{g}\.(?:jpg|png)', os.path.basename(f)).group(1); loai = ALIAS.get(loai, loai)
        rg = key(f); bx = merge_x([b for b in comps(rg, minarea=MIN_AREA)])
        if len(bx) != 3: print('!! CẦN XEM LẠI', f, 'tìm thấy', len(bx), 'khối'); continue
        for n, b in zip(['truoc', 'ngang', 'sau'], bx): add(f'giap_{loai}_{g}_{n}', trim(rg, b))

for f in sorted(glob.glob('assets/mu/mu-*.png')):          # mũ: 2 hàng (nam trên, nữ dưới) x 3 góc (trước, sau, ngang)
    loai = re.match(r'mu-(.+)\.png', os.path.basename(f)).group(1); loai = ALIAS.get(loai, loai)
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
