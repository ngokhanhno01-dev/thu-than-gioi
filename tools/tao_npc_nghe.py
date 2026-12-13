# Tách nền xanh ảnh NPC nghề + gộp 1 tấm assets/npc/nghe.png. Chạy: python3 tools/tao_npc_nghe.py <thư mục ảnh gốc>
import sys, numpy as np
from PIL import Image
from scipy import ndimage
TEN = ['cauca','thuthap','khaithac','thosan','may','daubep','duocsu','thoren']
TEN = ['npc-nghe-' + t for t in TEN] + ['npc-thucuoi','npc-thucung']
H = 260                                   # cao mỗi NPC trong tấm (px), game thu còn một nửa
out = []
for t in TEN:
    a = np.array(Image.open(f'{sys.argv[1]}/{t}.png').convert('RGB')).astype(int)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    bg = (g > 215) & (r < 90) & (b < 90)                       # nền xanh thuần (kể cả lỗ kín trong dây, bẫy)
    near = ndimage.binary_dilation(bg, iterations=3)
    bg |= near & (g - np.maximum(r, b) > 50) & (g > 110)       # viền răng cưa còn ám xanh
    al = np.where(bg, 0, 255)
    edge = ndimage.binary_dilation(bg, iterations=3) & ~bg
    g2 = np.where(edge, np.minimum(g, np.maximum(r, b) + 12), g)
    im = Image.fromarray(np.dstack([r, g2, b, al]).astype(np.uint8), 'RGBA')
    lab, n = ndimage.label(al > 0)                             # bỏ chấm rác
    size = ndimage.sum(np.ones_like(lab), lab, range(1, n + 1))
    keep = np.isin(lab, 1 + np.where(size > 200)[0])
    arr = np.array(im); arr[~keep] = 0; im = Image.fromarray(arr)
    im = im.crop(im.getbbox())
    # thu nhỏ theo alpha nhân sẵn để không ám viền
    im = im.convert('RGBa').resize((round(im.width * H / im.height), H), Image.LANCZOS).convert('RGBA')
    out.append((t, im))
W = sum(i.width + 4 for _, i in out)
sheet = Image.new('RGBA', (W, H)); x = 0
for t, i in out:
    sheet.paste(i, (x, 0)); print(t, f'[{x}, 0, {i.width}, {H}]'); x += i.width + 4
sheet.save('assets/npc/nghe.png', optimize=True)
