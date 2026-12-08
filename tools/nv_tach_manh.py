#!/usr/bin/env python3
"""TÁCH BỘ PHẬN NHÂN VẬT TỪ ẢNH ĐỨNG MẪU (chạy ở gốc repo: python3 tools/nv_tach_manh.py)
Vào : assets/nhan-vat/mau-dung.png  (ảnh nhân vật đứng người dùng gửi 08/12/2026)
Ra  : assets/nhan-vat/bo-phan.js    (dữ liệu pixel cho game)
      assets/nhan-vat/bo-phan.png   (xem lại các mảnh)
Bước: 1) dò lưới hạt của ảnh (x ~34,9 px, y ~32,9 px)  2) mỗi hạt lấy màu giữa, xếp về bảng màu
      3) cắt theo bảng ô PHAN bên dưới. Toạ độ ô (cột, hàng) trên lưới 18 x 29; chân đứng ở hàng 25, giữa người ở cột 9.
Viền đen NGOÀI do nhanvat.js vẽ; nét ngăn tay với thân nằm sẵn trong mảnh tay (ký tự 'v')."""
import json
import numpy as np
from PIL import Image

NGUON, RA_JS, RA_PNG = 'assets/nhan-vat/mau-dung.png', 'assets/nhan-vat/bo-phan.js', 'assets/nhan-vat/bo-phan.png'
# a = da sáng, b = bóng nhạt, d = bóng vừa, c = bóng đậm (cổ)
MAU_DA = {'a': (252, 232, 197), 'b': (234, 200, 160), 'd': (222, 182, 142), 'c': (209, 164, 122)}
VIEN, MAT = (16, 11, 7), (38, 19, 8)


def luoi_hat(a):
    """lưới ô: dò bước + pha theo các cạnh màu"""
    kq = []
    for truc, lo, hi in ((1, 262, 891), (0, 255, 1207)):
        d = np.abs(np.diff(a[235:1230, 240:915], axis=truc)).sum(2)
        d[d < 40] = 0
        p = d.sum(1 - truc)
        pos = np.arange(len(p)) + (240 if truc == 1 else 235) + 1
        tong = lambda s: np.sum(p * np.exp(2j * np.pi * pos / s))
        buoc = max(np.arange(27, 36, 0.02), key=lambda s: abs(tong(s)))
        pha = (np.angle(tong(buoc)) / (2 * np.pi) * buoc) % buoc
        k0, k1 = int(np.floor((lo - pha) / buoc + 0.5)), int(np.ceil((hi - pha) / buoc - 0.5))
        kq.append([int(round(pha + k * buoc)) for k in range(k0, k1 + 1)])
    return kq


def hang(r, a, b):
    return [(c, r) for c in range(a, b + 1)]


# ===== CẮT MẢNH: ô da / ô nét của từng mảnh =====
DAU = sum([hang(r, a, b) for r, a, b in [(1, 4, 12), (2, 3, 13), (3, 3, 14), (4, 2, 15), (5, 2, 15), (6, 2, 15), (7, 2, 15),
                                         (8, 2, 14), (9, 2, 15), (10, 2, 15), (11, 2, 14), (12, 3, 13), (13, 3, 12)]], [])
THAN = sum([hang(r, a, b) for r, a, b in [(14, 5, 13), (15, 5, 12), (16, 4, 12), (17, 4, 12), (18, 4, 13), (19, 4, 13), (20, 4, 13), (21, 4, 13)]], [])
THAN_NET = [(11, 14)]
TAY_T = [(3, 15)] + hang(16, 2, 3) + hang(17, 1, 2) + hang(18, 1, 2) + hang(19, 1, 2)
TAY_T_NET = [(3, 14), (4, 14), (4, 15), (4, 16), (3, 17), (3, 18), (3, 19)]
TAY_P = hang(15, 13, 14) + hang(16, 13, 15) + hang(17, 13, 16) + hang(18, 14, 16) + hang(19, 15, 16)
TAY_P_NET = [(12, 17), (13, 18), (14, 19)]
CHAN_T = [(4, 22), (5, 22), (4, 23), (5, 23), (5, 24)]          # hàng 22 bị thân kẻ nét đè, chỉ lộ khi đá chân
CHAN_P = [(12, 22), (13, 22), (12, 23), (13, 23), (13, 24)]
MAT_O = [(4, 7), (9, 7)]                                        # góc trên của 2 mắt
MAT_CAO = 3


def main():
    a = np.array(Image.open(NGUON).convert('RGB')).astype(float)
    X, Y = luoi_hat(a)

    def ky(c, r):
        o = a[Y[r] + 9:Y[r + 1] - 8, X[c] + 9:X[c + 1] - 8].reshape(-1, 3)
        m = np.median(o, 0)
        return min(MAU_DA, key=lambda k: ((m - MAU_DA[k]) ** 2).sum()) if m[0] > 150 else None

    mat = {(c, r + i) for c, r in MAT_O for i in range(MAT_CAO + 1)}

    def manh(da, net=(), goc_da='a'):
        o = {}
        for c, r in da:
            if (c, r) in mat:
                o[c, r] = 'a'
            elif r >= 22:                                        # chân: da trơn như mẫu
                o[c, r] = 'a'
            else:
                o[c, r] = ky(c, r) or goc_da
        for p in net:
            o[p] = 'v'
        c0, r0 = min(c for c, r in o), min(r for c, r in o)
        w, h = max(c for c, r in o) - c0 + 1, max(r for c, r in o) - r0 + 1
        return {'x': c0 - 9, 'y': r0 - 25, 'o': [''.join(o.get((c0 + i, r0 + j), '.') for i in range(w)) for j in range(h)]}

    ra = {'dau': manh(DAU), 'than': manh(THAN, THAN_NET), 'tayT': manh(TAY_T, TAY_T_NET), 'tayP': manh(TAY_P, TAY_P_NET),
          'chanT': manh(CHAN_T), 'chanP': manh(CHAN_P)}
    ra['mat'] = {'x': [c - 9 for c, r in MAT_O], 'y': MAT_O[0][1] - 25, 'o': ['m'] * MAT_CAO}
    mau = [list(MAU_DA[k]) for k in 'abcd'] + [list(MAT)]
    with open(RA_JS, 'w', encoding='utf-8') as f:
        f.write('/* TỰ SINH bởi tools/nv_tach_manh.py từ assets/nhan-vat/mau-dung.png. Đừng sửa tay. */\n')
        f.write('window.NV_MANH = ' + json.dumps({'mau': mau, **ra}, indent=1) + ';\n')
    bang = {**MAU_DA, 'v': VIEN, 'm': MAT}
    ten = ['dau', 'mat', 'than', 'tayT', 'tayP', 'chanT', 'chanP']
    le = 2
    im = Image.new('RGBA', (sum(len(ra[n]['o'][0]) + le for n in ten) + le, max(len(ra[n]['o']) for n in ten) + le * 2))
    x = le
    for n in ten:
        for j, h in enumerate(ra[n]['o']):
            for i, ch in enumerate(h):
                if ch != '.':
                    im.putpixel((x + i, le + j), tuple(bang[ch]) + (255,))
        x += len(ra[n]['o'][0]) + le
    im.resize((im.width * 10, im.height * 10), Image.NEAREST).save(RA_PNG)


if __name__ == '__main__':
    main()
