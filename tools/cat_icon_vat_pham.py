# Cắt tấm icon 4x2 nền xanh/hồng thành assets/vat-pham/<tên>.png 128x128 nền trong.
# Chạy: python3 tools/cat_icon_vat_pham.py <tấm> ten1 ... ten8   (trái -> phải, trên -> dưới)
# Vật màu xanh lá trên nền xanh bị thủng: đặt VIEN=1.
# Tấm 3 cột x 2 hàng (6 icon): đặt biến môi trường COT=3 (mặc định 4 cột).
import sys, os, numpy as np
COT = int(os.environ.get('COT', 4))
from PIL import Image
from scipy import ndimage
a = np.array(Image.open(sys.argv[1]).convert('RGB')).astype(int)
r, g, b = a[..., 0], a[..., 1], a[..., 2]
if g[2, 2] > r[2, 2]:                                   # nền xanh lá
    bg = (g > 215) & (r < 90) & (b < 90)
    bg |= ndimage.binary_dilation(bg, iterations=3) & (g - np.maximum(r, b) > 50) & (g > 110)
    if os.environ.get('VIEN'):                          # vật màu xanh lá (lục bảo): chỉ xoá nền nối với mép tấm
        lb, _ = ndimage.label(bg); bg = np.isin(lb, np.unique(np.r_[lb[0], lb[-1], lb[:, 0], lb[:, -1]])) & bg
    edge = ndimage.binary_dilation(bg, iterations=3) & ~bg
    g = np.where(edge, np.minimum(g, np.maximum(r, b) + 12), g)
else:                                                   # nền hồng: chỉ xoá đúng màu nền, giữ vật tím / hồng
    bg = (r > 215) & (b > 215) & (g < 90)
    bg |= ndimage.binary_dilation(bg, iterations=2) & (np.minimum(r, b) - g > 120) & (r > 180) & (b > 180)
arr = np.dstack([r, g, b, np.where(bg, 0, 255)]).astype(np.uint8)
lab, n = ndimage.label(~bg); size = np.bincount(lab.ravel()); arr[~((lab > 0) & (size[lab] > 200))] = 0
H, W = bg.shape
os.makedirs('assets/vat-pham', exist_ok=True)
for i, ten in enumerate(sys.argv[2:2 + COT * 2]):
    x, y = i % COT, i // COT
    c = Image.fromarray(arr[y * H // 2:(y + 1) * H // 2, x * W // COT:(x + 1) * W // COT], 'RGBA')
    c = c.crop(c.getbbox()).convert('RGBa')
    k = 120 / max(c.size)
    c = c.resize((round(c.width * k), round(c.height * k)), Image.LANCZOS).convert('RGBA')
    o = Image.new('RGBA', (128, 128)); o.paste(c, ((128 - c.width) // 2, (128 - c.height) // 2))
    o.save(f'assets/vat-pham/{ten}.png', optimize=True)
