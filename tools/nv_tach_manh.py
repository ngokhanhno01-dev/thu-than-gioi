#!/usr/bin/env python3
"""TÁCH 7 BỘ PHẬN NHÂN VẬT TỪ ẢNH TẤM (chạy ở gốc repo: python3 tools/nv_tach_manh.py)
Vào : assets/nhan-vat/bo-phan-goc.jpeg  (nền trắng, 2 hàng bộ phận, chữ nhãn bên dưới mỗi hàng)
Ra  : assets/nhan-vat/bo-phan.js   (dữ liệu pixel cho game, KHÔNG viền)
      assets/nhan-vat/bo-phan.png  (xem lại 7 mảnh đã tách, phóng to)
Bước: 1) tự tìm 7 vùng, bỏ chữ  2) nền trắng -> trong suốt, bỏ viền đen các bộ phận cơ thể (mắt giữ nguyên)
      3) đưa về lưới hạt của ảnh (12 px/hạt) và cỡ ghép CO; viền đen do nhanvat.js vẽ quanh cả người."""
import json
import numpy as np
from PIL import Image

NGUON, RA_JS, RA_PNG = 'assets/nhan-vat/bo-phan-goc.jpeg', 'assets/nhan-vat/bo-phan.js', 'assets/nhan-vat/bo-phan.png'
HAT = 12.0                                   # 1 hạt pixel trong ảnh gốc = 12 px
TEN = [['dau', 'matT', 'matP', 'than'], ['tayT', 'tayP', 'chanT', 'chanP']]
# cỡ khi ghép so với ảnh gốc (1.0 = giữ nguyên từng hạt). Thân/tay/chân thu lại cho đúng dáng mẫu ghép
CO = {'dau': 1.0, 'than': 0.80, 'tayT': 0.75, 'tayP': 0.75, 'chanT': 0.80, 'chanP': 0.80}
MAT_CO = (2, 4)                              # mắt: rộng x cao (hạt)
# màu đo từ ảnh nhân vật mẫu người dùng gửi (da sáng, bóng chuyển, bóng; mảng bóng lớn trong mẫu là 234,200,160); ảnh tấm 7 mảnh cho màu đậm hơn
DA_MAU = [[252, 232, 197], [240, 212, 176], [233, 199, 160]]


def doan(v, khe):
    """các đoạn True liên tiếp, gộp nếu cách nhau <= khe"""
    o = []
    for i in np.flatnonzero(v):
        if o and i - o[-1][1] <= khe + 1:
            o[-1][1] = i
        else:
            o.append([i, i])
    return [(a, b + 1) for a, b in o]


def tim_vung(a):
    co_mau = a.sum(2) < 690                  # khác nền trắng
    hang = [(y0, y1) for y0, y1 in doan(co_mau.any(1), 3) if y1 - y0 > 80]   # hàng cao = bộ phận; hàng thấp (~32 px) = chữ
    assert len(hang) == 2, f'cần 2 hàng bộ phận, thấy {hang}'
    vung = {}
    for (y0, y1), ten in zip(hang, TEN):
        cot = doan(co_mau[y0:y1].any(0), 8)
        assert len(cot) == len(ten), f'cần {len(ten)} mảnh, thấy {cot}'
        for (x0, x1), n in zip(cot, ten):
            ys = np.flatnonzero(co_mau[y0:y1, x0:x1].any(1))
            vung[n] = (x0, y0 + ys[0], x1, y0 + ys[-1] + 1)
    return vung


def phan_loai(c):
    """mặt nạ da kem / bóng (giữ). Nền trắng, viền đen, viền mờ xám do nén JPEG -> bỏ"""
    c = c.astype(int)
    r, g, b = c[..., 0], c[..., 1], c[..., 2]
    sang = (r * 299 + g * 587 + b * 114) // 1000
    return (r - b > 28) & (sang > 120)


def pha_luoi(c):
    """lệch lưới của mảnh: pha (mod HAT) mà cạnh màu rơi vào nhiều nhất"""
    g = c.astype(float).mean(2)
    kq = []
    for truc in (1, 0):
        d = np.abs(np.diff(g, axis=truc))
        d[d < 40] = 0
        p = d.sum(1 - truc)
        z = np.sum(p * np.exp(2j * np.pi * (np.arange(len(p)) + 1) / HAT))
        kq.append((np.angle(z) / (2 * np.pi) * HAT) % HAT)
    return kq                                # (px, py)


def lay_manh(a, hop, co):
    x0, y0, x1, y1 = hop
    c = a[y0:y1, x0:x1]
    da = phan_loai(c)
    px, py = pha_luoi(c)
    buoc = HAT / co                          # 1 hạt đích = bao nhiêu px nguồn
    px, py = px - HAT, py - HAT
    w, h = int(np.ceil((c.shape[1] - px) / buoc)) + 1, int(np.ceil((c.shape[0] - py) / buoc)) + 1
    phu, mau = np.zeros((h, w)), np.zeros((h, w, 3))
    for j in range(h):
        for i in range(w):
            xa, xb = int(round(px + i * buoc)), int(round(px + (i + 1) * buoc))
            ya, yb = int(round(py + j * buoc)), int(round(py + (j + 1) * buoc))
            m = da[max(ya, 0):max(yb, 0), max(xa, 0):max(xb, 0)]
            if m.size == 0:
                continue
            phu[j, i] = m.sum() / ((xb - xa) * (yb - ya))
            if m.any():
                mau[j, i] = np.median(c[max(ya, 0):max(yb, 0), max(xa, 0):max(xb, 0)][m], 0)
    giu = phu >= 0.5
    ys, xs = np.flatnonzero(giu.any(1)), np.flatnonzero(giu.any(0))
    cat = (slice(ys[0], ys[-1] + 1), slice(xs[0], xs[-1] + 1))
    return giu[cat], mau[cat]


def bang_mau(ds, k=3):
    """gom màu da của mọi mảnh về k màu lấy từ chính ảnh (k-means, khởi đầu theo độ sáng)"""
    x = np.concatenate(ds)
    s = x[np.argsort(x.sum(1))]
    tam = np.array([s[int(len(s) * q)] for q in (0.9, 0.12, 0.04)], float)[:k]
    for _ in range(30):
        n = ((x[:, None] - tam[None]) ** 2).sum(2).argmin(1)
        tam = np.array([x[n == i].mean(0) if (n == i).any() else tam[i] for i in range(k)])
    return tam[np.argsort(-tam.sum(1))]      # sáng -> tối


def main():
    a = np.array(Image.open(NGUON).convert('RGB'))
    vung = tim_vung(a)
    manh = {n: lay_manh(a, vung[n], CO[n]) for n in CO}
    mau = bang_mau([m[g] for g, m in manh.values()])    # dùng để phân mỗi hạt vào 1 trong 3 sắc độ
    sac_do = mau
    x0, y0, x1, y1 = vung['matT']
    m = a[y0:y1, x0:x1].reshape(-1, 3)
    mau_mat = np.median(m[m.sum(1) < 200], 0)
    mau = [[int(round(float(v))) for v in c] for c in DA_MAU + [mau_mat]]
    ky = 'abc'
    ra = {}
    for n, (giu, m) in manh.items():
        gan = ((m[..., None, :] - sac_do[None, None]) ** 2).sum(3).argmin(2)
        ra[n] = [''.join(ky[gan[j, i]] if giu[j, i] else '.' for i in range(giu.shape[1])) for j in range(giu.shape[0])]
    ra['mat'] = ['m' * MAT_CO[0]] * MAT_CO[1]
    with open(RA_JS, 'w', encoding='utf-8') as f:
        f.write('/* TỰ SINH bởi tools/nv_tach_manh.py từ assets/nhan-vat/bo-phan-goc.jpeg. Đừng sửa tay. */\n')
        f.write('window.NV_MANH = ' + json.dumps({'mau': mau, **ra}, indent=1) + ';\n')
    # ảnh xem lại
    thu_tu = ['dau', 'mat', 'than', 'tayT', 'tayP', 'chanT', 'chanP']
    k, le = 10, 2
    W = sum(len(ra[n][0]) + le for n in thu_tu) + le
    H = max(len(ra[n]) for n in thu_tu) + le * 2
    im = Image.new('RGBA', (W, H))
    bang = {'a': mau[0], 'b': mau[1], 'c': mau[2], 'm': mau[3]}
    x = le
    for n in thu_tu:
        for j, hang in enumerate(ra[n]):
            for i, ch in enumerate(hang):
                if ch != '.':
                    im.putpixel((x + i, le + j), tuple(bang[ch]) + (255,))
        x += len(ra[n][0]) + le
    im.resize((W * k, H * k), Image.NEAREST).save(RA_PNG)
    for n in thu_tu:
        print(f'{n:6s} {len(ra[n][0])} x {len(ra[n])}', '| vùng cắt', tuple(int(v) for v in vung[n]) if n in vung else '')
    print('bảng màu', mau)


if __name__ == '__main__':
    main()
