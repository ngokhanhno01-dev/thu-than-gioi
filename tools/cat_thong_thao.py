"""Cắt ảnh nền tảng màn Thông thạo (17/12/2026): tách nền hồng #FF00FF (kể cả quầng sáng cam bị hồng), cắt theo lưới, xuất vào assets/ui/.
Chạy: python3 tools/cat_thong_thao.py <anh_C> <anh_F1> <anh_F2>
  C  (1254x1254, 2x2): tt-cong, tt-chimang, tt-hoichieu, tt-diem (128x128)
  F1 (1254x1254, 2x2): tt-o-max, tt-tk-khoa, tt-tk-mo, tt-tk-max (256x256; 3 khung Tuyệt kỹ dùng CHUNG một cửa sổ cắt để không lệch)
  F2 (2 nửa ngang):    tt-vien-rong, tt-vien-day (96x96)
"""
import sys, numpy as np
from PIL import Image

def go_nen(im, quang=None):   # quang = (R,G,B): ép màu cho quầng sáng bị hồng (khung có glow)
    a = np.array(im.convert('RGB')).astype(float)
    R, G, B = a[..., 0], a[..., 1], a[..., 2]
    m = np.minimum(R, B) - G                      # độ "hồng": nền ~255, cam ~0 (B thấp), nâu/xám ~0
    # quầng sáng cam trộn nền hồng: R cao, B vừa, G vừa -> m dương vừa phải
    alpha = np.clip(1 - (m - 40) / 170, 0, 1)
    # khử hồng ở viền: kéo B xuống theo G (màu thật là cam/vàng/nâu, không có sắc tím)
    spill = np.clip(m, 0, None)
    B2 = np.where(m > 0, np.minimum(B, G + 10), B)
    R2 = np.where(m > 60, np.minimum(R, G + 180), R)
    if quang is not None:
        h = (R > 200) & (m > 25) & (alpha < 0.97)                  # quầng: đỏ-hồng, nửa trong suốt (viền nét nâu đậm có R thấp nên không bị đụng)
        R2 = np.where(h, quang[0], R2); G2 = np.where(h, quang[1], G); B2 = np.where(h, quang[2], B2)
    else: G2 = G
    out = np.dstack([R2, G2, B2, alpha * 255]).clip(0, 255).astype('uint8')
    return Image.fromarray(out, 'RGBA')

def bbox(im, thr=40):
    al = np.array(im)[..., 3]; ys, xs = np.where(al > thr)
    return xs.min(), ys.min(), xs.max() + 1, ys.max() + 1

def vuong(im, box, size, le=0.06):
    x0, y0, x1, y1 = box; s = max(x1 - x0, y1 - y0); s = int(s * (1 + 2 * le)); cx, cy = (x0 + x1) // 2, (y0 + y1) // 2
    W = Image.new('RGBA', (s, s), (0, 0, 0, 0)); W.alpha_composite(im.crop((cx - s // 2, cy - s // 2, cx - s // 2 + s, cy - s // 2 + s)) if False else im, (s // 2 - cx, s // 2 - cy))
    return W.resize((size, size), Image.LANCZOS)

def o_luoi(im, c, r, n=2):
    w, h = im.size; return im.crop((c * w // n, r * h // n, (c + 1) * w // n, (r + 1) * h // n))

if __name__ == '__main__':
    pC, pF1, pF2 = sys.argv[1:4]; out = 'assets/ui/'
    C = go_nen(Image.open(pC))
    for (c, r), ten in zip([(0, 0), (1, 0), (0, 1), (1, 1)], ['tt-cong', 'tt-chimang', 'tt-hoichieu', 'tt-diem']):
        o = o_luoi(C, c, r); vuong(o, bbox(o), 128).save(out + ten + '.png')
    F = go_nen(Image.open(pF1))
    o = o_luoi(F, 0, 0); vuong(o, bbox(o), 256, 0.05).save(out + 'tt-o-max.png')
    FQ = [go_nen(Image.open(pF1), q) for q in [None, (255, 165, 45), (255, 225, 110)]]   # khóa / mở (quầng cam) / max (quầng vàng)
    cells = [o_luoi(FQ[0], 1, 0), o_luoi(FQ[1], 0, 1), o_luoi(FQ[2], 1, 1)]
    boxes = [bbox(o, 200) for o in cells]                      # lõi đặc (không tính quầng sáng)
    S = int(max(max(b[2] - b[0], b[3] - b[1]) for b in boxes) * 1.3)
    for o, b, ten in zip(cells, boxes, ['tt-tk-khoa', 'tt-tk-mo', 'tt-tk-max']):
        cx, cy = (b[0] + b[2]) // 2, (b[1] + b[3]) // 2
        W = Image.new('RGBA', (S, S), (0, 0, 0, 0)); W.alpha_composite(o, (S // 2 - cx, S // 2 - cy)); W.resize((256, 256), Image.LANCZOS).save(out + ten + '.png')
    V = go_nen(Image.open(pF2)); w, h = V.size
    for k, ten in enumerate(['tt-vien-rong', 'tt-vien-day']):
        o = V.crop((k * w // 2, 0, (k + 1) * w // 2, h)); vuong(o, bbox(o), 96, 0.04).save(out + ten + '.png')
    print('xong')
