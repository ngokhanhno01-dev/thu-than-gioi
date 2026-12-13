# Cắt khung balo + bộ nút từ 2 ảnh nền hồng. Chạy: python3 tools/cat_balo.py <khung.png> <nut.png>
import sys, numpy as np
from PIL import Image
from scipy import ndimage
def tach(f):
    a = np.array(Image.open(f).convert('RGB')).astype(int); r, g, b = a[..., 0], a[..., 1], a[..., 2]
    bg = (r > 170) & (b > 170) & (g < 100)
    bg = ndimage.binary_opening(bg) | bg
    fg = ~bg
    fg &= ~(ndimage.binary_dilation(bg, iterations=3) & (np.minimum(r, b) - g > 45))
    return np.dstack([a, fg * 255]).astype(np.uint8), fg
k, fg = tach(sys.argv[1]); im = Image.fromarray(k, 'RGBA'); box = im.getbbox(); print('khung bbox', box)
im.crop(box).save('assets/ui/balo-khung.png', optimize=True)
s, fg = tach(sys.argv[2]); lab, n = ndimage.label(fg)
obj = [o for o in ndimage.find_objects(lab) if (o[0].stop - o[0].start) > 80]
obj.sort(key=lambda o: ((o[0].start + o[0].stop) // 600, o[1].start))
assert len(obj) == 5, len(obj)
img = Image.fromarray(s, 'RGBA')
ct = [img.crop((o[1].start, o[0].start, o[1].stop, o[0].stop)) for o in obj]
for ten, c in zip(['balo-nut', 'balo-nut-nhan', 'balo-tru', 'balo-cong'], ct): c.save('assets/ui/%s.png' % ten, optimize=True)
# thanh trượt: tách núm tròn (tâm ~995,788) rồi vá ray bằng đoạn ray sạch
o = obj[4]; x0, y0 = o[1].start, o[0].start
yy, xx = np.mgrid[0:s.shape[0], 0:s.shape[1]]
num = s.copy(); num[..., 3] = np.where((xx - 995) ** 2 + (yy - 787) ** 2 <= 80 ** 2, num[..., 3], 0)
Image.fromarray(num).crop(Image.fromarray(num).getbbox()).save('assets/ui/balo-num.png', optimize=True)
ray = s.copy(); ray[:, 905:1085] = s[:, 600:780]
Image.fromarray(ray).crop((x0, y0, o[1].stop, o[0].stop)).crop(Image.fromarray(ray).crop((x0, y0, o[1].stop, o[0].stop)).getbbox()).save('assets/ui/balo-ray.png', optimize=True)
for f in ['nut', 'nut-nhan', 'tru', 'cong', 'ray', 'num']: print(f, Image.open('assets/ui/balo-%s.png' % f).size)
