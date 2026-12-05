"""Bước C1: tách 2 thân chibi (nam trái, nữ phải) từ assets/nhan-vat/goc-than.png (nền xanh lá).
Ra: assets/nhan-vat/than-nam.png, than-nu.png. Cùng khổ ô, chân sát đáy, giữa thân ở giữa.
Chạy: python3 tools/tach_than_c1.py"""
from PIL import Image
import numpy as np, os
D = os.path.join(os.path.dirname(__file__), '..', 'assets', 'nhan-vat')
SRC = Image.open(os.path.join(D, 'goc-than.png')).convert('RGB')
H_OUT = 128                      # chiều cao thân sau khi thu nhỏ (px ảnh); game vẽ tỉ lệ lại
SPLIT = 780                      # cột chia 2 nhân vật
a = np.asarray(SRC).astype(float)
r, g, b = a[..., 0], a[..., 1], a[..., 2]
gr = g - np.maximum(r, b)
alpha = 1 - np.clip((gr - 25) / 55, 0, 1)       # xanh lá -> trong suốt
g2 = np.minimum(g, np.maximum(r, b))             # khử viền xanh
rgba = np.dstack([r, g2, b, alpha * 255]).astype(np.uint8)
full = Image.fromarray(rgba, 'RGBA')
parts = []
for x0, x1 in ((0, SPLIT), (SPLIT, full.width)):
    p = full.crop((x0, 0, x1, full.height))
    bb = p.getchannel('A').point(lambda v: 255 if v > 40 else 0).getbbox()
    parts.append(p.crop(bb))
sc = H_OUT / max(p.height for p in parts)
parts = [p.resize((round(p.width * sc), round(p.height * sc)), Image.LANCZOS) for p in parts]
CW, CH = max(p.width for p in parts) + 4, H_OUT + 4
for name, p in zip(('than-nam', 'than-nu'), parts):
    cell = Image.new('RGBA', (CW, CH), (0, 0, 0, 0))
    cell.paste(p, ((CW - p.width) // 2, CH - 2 - p.height))
    cell.save(os.path.join(D, name + '.png'))
    print(name, cell.size)
