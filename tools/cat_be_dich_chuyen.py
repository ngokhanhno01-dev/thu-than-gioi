# Cắt 6 BỆ DỊCH CHUYỂN (nền cyan) + 6 TIA SÁNG (nền đen) từ ảnh gốc người dùng gửi. Chạy ở gốc repo: python3 tools/cat_be_dich_chuyen.py
# Thứ tự (trái->phải, trên->dưới): rung-ram, dam-lay, sa-mac, nui-tuyet, nui-lua, void.
# Bệ -> assets/map/cong/be-<vung>.png (PNG nền trong). Nền cyan tách từ NGOÀI VIỀN VÀO (giữ màu xanh của bệ băng), lấp lỗ, mép mềm + khử viền cyan.
# Tia -> assets/map/cong/tia-<vung>.png: alpha = kênh sáng nhất, màu đã chia ngược alpha => vẽ chế độ 'lighter' (cộng sáng) là ra đúng ảnh gốc trên nền đen.
from PIL import Image
import numpy as np
from scipy import ndimage as ndi
names = ['rung-ram', 'dam-lay', 'sa-mac', 'nui-tuyet', 'nui-lua', 'void']
g = np.array(Image.open('assets/map/goc-cong-may/be-goc.png').convert('RGB')).astype(float)
H, W, _ = g.shape
bg = np.array([2, 252, 254.]); d = np.sqrt(((g - bg) ** 2).sum(2))
lab, n = ndi.label(d < 60)
border = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
bgm = np.isin(lab, list(border)); fg = ~bgm
fl, fn = ndi.label(fg); sz = ndi.sum(fg, fl, range(1, fn + 1))
big = [i + 1 for i, s in enumerate(sz) if s > 8000]
fg = ndi.binary_fill_holes(np.isin(fl, big))
alpha = fg.astype(float); edge = fg & ~ndi.binary_erosion(fg, iterations=2)
alpha[edge] = np.clip((d[edge] - 15) / 60, 0.05, 1)
rgb = g.copy(); ea = alpha[edge][:, None]; rgb[edge] = np.clip((g[edge] - (1 - ea) * bg) / ea, 0, 255)
out = np.dstack([rgb, alpha * 255]).round().astype(np.uint8)
objs = ndi.find_objects(fl); boxes = []
for i in big:
    sl = objs[i - 1]; boxes.append((sl[0].start, sl[0].stop, sl[1].start, sl[1].stop))
boxes.sort(key=lambda b: (0 if (b[0] + b[1]) / 2 < H / 2 else 1, (b[2] + b[3]) / 2))
print('bệ', len(boxes), boxes)
for nm, (y0, y1, x0, x1) in zip(names, boxes):
    Image.fromarray(out[y0:y1, x0:x1]).save(f'assets/map/cong/be-{nm}.png')
t = np.array(Image.open('assets/map/goc-cong-may/tia-goc.png').convert('RGB')).astype(float)
h, w, _ = t.shape; mx = t.max(2); a = np.clip((mx - 6) / 249 * 1.0, 0, 1)
rgbt = np.where(a[..., None] > 0.004, t / np.maximum(a[..., None], 0.004), 0).clip(0, 255)
ot = np.dstack([rgbt, a * 255]).round().astype(np.uint8)
for k, nm in enumerate(names):
    r, c = divmod(k, 3); y0, y1, x0, x1 = r * h // 2, (r + 1) * h // 2, c * w // 3, (c + 1) * w // 3
    cell = mx[y0:y1, x0:x1] > 30; ys, xs = np.where(cell)
    by0, by1, bx0, bx1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
    Image.fromarray(ot[y0 + by0:y0 + by1, x0 + bx0:x0 + bx1]).save(f'assets/map/cong/tia-{nm}.png')
    print('tia', nm, bx1 - bx0, by1 - by0)
