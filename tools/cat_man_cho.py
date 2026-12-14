# Cắt ảnh người dùng gửi (14/12/2026) thành icon + màn hình chờ. Chạy: python3 tools/cat_man_cho.py <icon> <nen> <nut> <thanh>
import sys, numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage
icon, nen, nut, thanh = sys.argv[1:5]

def bo_xanh(path):
    a = np.array(Image.open(path).convert('RGB')).astype(float)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    al = np.clip((190 - (g - np.maximum(r, b))) / 70, 0, 1)
    mep = ndimage.binary_dilation(al < 0.5, iterations=3)          # chỉ khử ám xanh ở mép, không đụng lá
    a[..., 1] = np.where(mep, np.minimum(g, np.maximum(r, b) + 25), g)
    return Image.fromarray(np.dstack([a, al * 255]).astype(np.uint8), 'RGBA')

def khung(im):   # danh sách khung từng vật tách rời, theo thứ tự trên->dưới, trái->phải
    m = np.array(im)[..., 3] > 128
    lab, _ = ndimage.label(ndimage.binary_dilation(m, iterations=4))
    bs = [(s[1].start, s[0].start, s[1].stop, s[0].stop) for s in ndimage.find_objects(lab)]
    bs = [x for x in bs if x[2] - x[0] > 200]
    return sorted(bs, key=lambda x: (round(x[1] / 80), x[0]))

# Icon: bỏ 4 góc đen -> trong suốt; bản maskable thu nhỏ trên nền nâu để Android cắt tròn không mất chi tiết
im = Image.open(icon).convert('RGB'); W, H = im.size
m = im.copy()
for p in [(0, 0), (W - 1, 0), (0, H - 1), (W - 1, H - 1)]:
    ImageDraw.floodfill(m, p, (255, 0, 255), thresh=30)
trong = np.all(np.array(m) == (255, 0, 255), axis=2)
rgba = Image.fromarray(np.dstack([np.array(im), np.where(trong, 0, 255)]).astype(np.uint8), 'RGBA')
for s in (192, 512):
    rgba.resize((s, s), Image.LANCZOS).save('icons/booga-%d.png' % s, optimize=True)
mk = Image.new('RGBA', (512, 512), (74, 44, 22, 255))
nho = rgba.resize((440, 440), Image.LANCZOS); mk.alpha_composite(nho, (36, 36))
mk.convert('RGB').save('icons/booga-maskable-512.png', optimize=True)

Image.open(nen).convert('RGB').save('assets/ui/cho-nen.webp', quality=90, method=6)
n = bo_xanh(nut); n = n.crop(n.getchannel('A').point(lambda v: 255 if v > 128 else 0).getbbox()); n.resize((760, round(760 * n.height / n.width)), Image.LANCZOS).save('assets/ui/cho-nut.png', optimize=True)

# Thanh tải: khung rỗng (ô 1) + ruột xanh của thanh đầy (ô 5)
t = bo_xanh(thanh); bs = khung(t)
rong, day = bs[0], bs[4]
w, h = rong[2] - rong[0], rong[3] - rong[1]
# ruột lấy từ ảnh GỐC (tách nền xanh làm thủng màu xanh của ruột)
d = np.array(Image.open(thanh).convert('RGBA').crop(day).resize((w, h), Image.LANCZOS))
# rãnh = vùng tối ở giữa khung rỗng
c = np.array(t.crop(rong)).astype(int)
toi = (c[..., :3].max(2) < 75) & (c[..., 3] > 200)
toi = ndimage.binary_opening(toi, iterations=4)
lab, k = ndimage.label(toi)
ranh = ndimage.binary_fill_holes(lab == 1 + np.argmax(ndimage.sum(toi, lab, range(1, k + 1))))
ys, xs = np.where(ranh); x0, y0, x1, y1 = xs.min(), ys.min(), xs.max() + 1, ys.max() + 1
d[..., 3] = np.where(ranh, 255, 0)
# kéo dài PHẦN GIỮA khung (giữ nguyên 2 đầu xương) để thanh mảnh hơn
W2 = 1100
def keo(im, dau):
    o = Image.new('RGBA', (W2, h)); wi = im.width
    o.paste(im.crop((0, 0, dau, h)), (0, 0)); o.paste(im.crop((wi - dau, 0, wi, h)), (W2 - dau, 0))
    o.paste(im.crop((dau, 0, wi - dau, h)).resize((W2 - 2 * dau, h), Image.LANCZOS), (dau, 0))
    return o
dau = round(w * 0.22)
keo(t.crop(rong), dau).save('assets/ui/cho-thanh.png', optimize=True)
x2 = W2 - (w - x1)
Image.fromarray(d).crop((x0, y0, x1, y1)).resize((x2 - x0, y1 - y0), Image.LANCZOS).save('assets/ui/cho-ruot.png', optimize=True)
print('ruot % trái, trên, rộng, cao:', [round(float(100 * v), 2) for v in (x0 / W2, y0 / h, (x2 - x0) / W2, (y1 - y0) / h)])
