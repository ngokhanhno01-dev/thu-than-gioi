#!/usr/bin/env python3
"""Xử lý ảnh gốc SỰ KIỆN GIÁNG SINH -> ảnh trong suốt đúng tên/cỡ cho game.

Cách dùng:
    pip install pillow numpy scipy
    python3 tools/xu-ly-anh-noel.py --nguon /đường/dẫn/thư-mục-ảnh-gốc
(ảnh gốc KHÔNG commit vào repo - nặng ~18MB và sẽ bị tải trước. Chỉ commit ảnh kết quả.)

Nền ảnh gốc: hồng/magenta ~#FF00FF (riêng VFX là xanh lá ~#00FF00).
Tách nền theo "độ magenta" = min(R,B) - G (xanh lá: G - max(R,B)), có dốc mềm ở viền
và khử viền (despill) để không còn quầng hồng. Màu đỏ (R cao, B thấp) và xanh băng
(R thấp) KHÔNG bị ăn vì chúng có độ magenta ~0.
"""
import argparse, os, sys
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'game-moi', 'su-kien-noel')

# tên file gốc -> (loại nền, khóa)
NGUON = {
    'boss':      ('boss-event-giangsinh.webp', 'mg'),
    'thu':       ('thu-event-tuan-loc.webp', 'mg'),
    'sach':      ('sach-ky-nang-gsvv.webp', 'mg'),
    'vfx':       ('file_0000000085e881f8a52371730dc8d8d2.webp', 'gr'),
    'nut':       ('icon-event.webp', 'mg'),
    'tuyet':     ('icon-item-bong-thuyet.webp', 'mg'),
    'khung':     ('khung-event-giangsinh.webp', 'mg'),
    'bonut':     ('nut-ui-event-giang-sinh.webp', 'mg'),
    'danhhieu':  ('danh-hieu-event-giang-sinh.webp', 'mg'),
    'khungui':   ('khung-ui-event-giang-sinh.webp', 'mg'),
    'lanh':      ('icon-debuff-lanh.png', 'mg'),
}


def tach_nen(im, kieu):
    """Trả về ảnh RGBA đã tách nền."""
    a = np.asarray(im.convert('RGB')).astype(np.float32)
    R, G, B = a[..., 0], a[..., 1], a[..., 2]
    if kieu == 'mg':
        m = np.minimum(R, B) - G          # magenta ~255, màu thường ~<=60
        bg = np.array([255, 0, 255], np.float32)
        lo, hi = 70.0, 190.0
    else:
        m = G - np.maximum(R, B)          # xanh lá ~255
        bg = np.array([0, 255, 0], np.float32)
        lo, hi = 70.0, 190.0
    alpha = 1.0 - np.clip((m - lo) / (hi - lo), 0, 1)   # 1 = giữ, 0 = nền
    # khử viền: obs = a*C + (1-a)*bg  ->  C = (obs - (1-a)*bg)/a  (chỉ ở vùng dốc)
    rim = (alpha > 0.02) & (alpha < 0.98)
    C = a.copy()
    al = np.maximum(alpha, 0.05)[..., None]
    despill = (a - (1 - alpha)[..., None] * bg) / al
    C[rim] = np.clip(despill[rim], 0, 255)
    out = np.dstack([C, alpha * 255]).astype(np.uint8)
    out[alpha <= 0.02] = 0
    return Image.fromarray(out, 'RGBA')


def mat_na(rgba, nguong=8):
    return np.asarray(rgba)[..., 3] > nguong


def cat_vien(rgba, le=6):
    bb = rgba.getchannel('A').point(lambda v: 255 if v > 8 else 0).getbbox()
    if not bb:
        return rgba
    x0, y0, x1, y1 = bb
    return rgba.crop((max(0, x0 - le), max(0, y0 - le), min(rgba.width, x1 + le), min(rgba.height, y1 + le)))


def thu_nho(im, canh_max):
    if max(im.size) <= canh_max:
        return im
    k = canh_max / max(im.size)
    return im.resize((max(1, round(im.width * k)), max(1, round(im.height * k))), Image.LANCZOS)


def luu(im, ten, q=88):
    os.makedirs(OUT, exist_ok=True)
    p = os.path.join(OUT, ten)
    im.save(p, 'WEBP', quality=q, method=6, alpha_quality=100)
    print(f'  {ten:28s} {im.width}x{im.height}  {os.path.getsize(p)//1024} KB')
    return p


def thanh_phan(rgba, dilate, toi_thieu):
    """Các cụm rời nhau (sau khi nở viền `dilate` px). Trả về list bbox (x0,y0,x1,y1) đã lọc cụm nhỏ."""
    m = mat_na(rgba)
    md = ndi.binary_dilation(m, iterations=dilate)
    lab, n = ndi.label(md)
    boxes = []
    for i, sl in enumerate(ndi.find_objects(lab), 1):
        area = int(((lab[sl] == i) & m[sl]).sum())
        if area >= toi_thieu:
            boxes.append((sl[1].start, sl[0].start, sl[1].stop, sl[0].stop, area, i))
    thanh_phan.lab = lab        # nhãn cụm, dùng để xóa mẩu vụn của mảnh kề bên
    return boxes


def chi_cum(rgba, box):
    """Cắt đúng 1 cụm: bỏ mọi điểm ảnh thuộc cụm khác nằm lẫn trong khung chữ nhật."""
    x0, y0, x1, y1, _, i = box
    lab = thanh_phan.lab[y0:y1, x0:x1]
    t = rgba.crop((x0, y0, x1, y1))
    a = np.asarray(t).copy()
    a[lab != i] = 0
    return Image.fromarray(a, 'RGBA')


def bo_vun_o_bien(rgba, nho=600):
    """Xóa cụm NHỎ chạm mép ô (mẩu của hiệu ứng ô bên cạnh khi cắt lưới đều)."""
    a = np.asarray(rgba).copy()
    lab, n = ndi.label(a[..., 3] > 8, structure=np.ones((3, 3)))
    for i, sl in enumerate(ndi.find_objects(lab), 1):
        ys, xs = sl
        cham = ys.start == 0 or xs.start == 0 or ys.stop == a.shape[0] or xs.stop == a.shape[1]
        if cham and int((lab[sl] == i).sum()) < nho:
            a[sl][lab[sl] == i] = 0
    return Image.fromarray(a, 'RGBA')


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--nguon', required=True, help='thư mục chứa ảnh gốc')
    a = ap.parse_args()

    def mo(khoa):
        f, kieu = NGUON[khoa]
        p = os.path.join(a.nguon, f)
        if not os.path.exists(p):
            sys.exit('Thiếu file gốc: ' + p)
        return tach_nen(Image.open(p), kieu)

    print('-> ' + OUT)
    # --- boss (<=1024) ---
    luu(thu_nho(cat_vien(mo('boss')), 900), 'boss-noel.webp')

    # --- thú Tuần Lộc 3 dạng: tách theo cụm rời nhau ---
    t = mo('thu')
    bx = sorted(thanh_phan(t, 6, 3000), key=lambda b: b[0])
    if len(bx) != 3:
        sys.exit(f'Thú: mong 3 cụm, thấy {len(bx)}')
    for i, bb in enumerate(bx, 1):
        luu(thu_nho(cat_vien(chi_cum(t, bb)), 640), f'thu-tuan-loc-{i}.webp')

    # --- sách kỹ năng + icon (<=256) ---
    s = cat_vien(mo('sach'))
    luu(thu_nho(s, 256), 'sach-gsvv.webp')
    luu(thu_nho(cat_vien(mo('lanh')), 128), 'icon-lanh.webp')
    luu(thu_nho(cat_vien(mo('tuyet')), 256), 'bong-tuyet.webp')
    luu(thu_nho(cat_vien(mo('nut')), 420), 'nut-su-kien.webp')

    # --- VFX lưới 3x2 -> 6 khung 512x512 (xếp theo hàng rồi cột) ---
    v = mo('vfx')
    bx = thanh_phan(v, 10, 8000)
    if len(bx) == 6:
        bx.sort(key=lambda b: ((b[1] + b[3]) / 2 > v.height / 2, b[0]))
        ds = [(b[0], b[1], b[2], b[3]) for b in bx]
    else:   # cụm dính nhau -> cắt lưới đều
        print('  (VFX: cắt lưới đều vì không tách được 6 cụm, thấy %d)' % len(bx))
        w, h = v.width // 3, v.height // 2
        ds = [(c * w, r * h, (c + 1) * w, (r + 1) * h) for r in range(2) for c in range(3)]
    for i, d in enumerate(ds, 1):
        tile = bo_vun_o_bien(v.crop(d))
        tile = thu_nho(cat_vien(tile, 0), 512)
        can = Image.new('RGBA', (512, 512), (0, 0, 0, 0))
        can.paste(tile, ((512 - tile.width) // 2, (512 - tile.height) // 2), tile)
        luu(can, f'vfx-{i}.webp')

    # --- khung bảng sự kiện ---
    luu(thu_nho(cat_vien(mo('khung'), 0), 1152), 'khung-bang.webp')

    # --- bộ nút/thanh: tách từng mảnh, xếp theo hàng (trên->dưới) rồi trái->phải ---
    b = mo('bonut')
    bx = thanh_phan(b, 4, 2000)
    bx.sort(key=lambda z: (round((z[1] + z[3]) / 2 / 260), z[0]))
    lab_nut = thanh_phan.lab
    ten = ['nut-xanh-sang', 'nut-toi', 'thanh-tieu-de', 'o-vuong', 'san-khau', 'thanh-do-nho', 'nut-do-lon', 'nut-xanh-lon']
    print('  (bộ nút: %d mảnh)' % len(bx))
    for i, bb in enumerate(bx):
        nm = ten[i] if i < len(ten) else f'manh-{i+1}'
        thanh_phan.lab = lab_nut
        luu(thu_nho(cat_vien(chi_cum(b, bb), 2), 640), f'bo-nut-{i+1}-{nm}.webp')

    # --- danh hiệu + khung UI chiến đấu (đặt thư mục riêng của chúng) ---
    dh = thu_nho(cat_vien(mo('danhhieu'), 2), 720)
    p = os.path.join(ROOT, 'game-moi', 'danh-hieu', 'img-title-giang-sinh.webp')
    dh.save(p, 'WEBP', quality=88, method=6, alpha_quality=100)
    print(f'  danh-hieu/img-title-giang-sinh.webp {dh.width}x{dh.height}  {os.path.getsize(p)//1024} KB')
    ku = thu_nho(cat_vien(mo('khungui'), 0), 1400)
    p = os.path.join(ROOT, 'game-moi', 'khung', 'khung-chien-dau-noel.webp')
    ku.save(p, 'WEBP', quality=88, method=6, alpha_quality=100)
    print(f'  khung/khung-chien-dau-noel.webp {ku.width}x{ku.height}  {os.path.getsize(p)//1024} KB')


if __name__ == '__main__':
    main()
