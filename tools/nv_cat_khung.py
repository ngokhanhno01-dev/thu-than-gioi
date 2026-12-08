#!/usr/bin/env python3
"""Cắt NGUYÊN từng dáng từ 2 dải ảnh mẫu (mau-di.png, mau-danh.png) -> assets/nhan-vat/khung.js
Chạy ở gốc repo: python3 tools/nv_cat_khung.py
Không xoay / co / vẽ lại bộ phận nào: mỗi dáng là đúng hình trong ảnh mẫu (trung vị các khung giống nhau để khử nhiễu)."""
import base64, io, json
import numpy as np
from PIL import Image
from scipy import ndimage

Z = 4          # phóng ảnh mẫu trước khi tách nền
RA = 3         # cỡ lưu: 3 px ảnh = 1 px mẫu
HAT = 2.53     # 1 hạt khi vẽ = 2,53 px ảnh mẫu => đầu to bằng đầu dáng Đứng
# dáng -> các khung (1..24) giống nhau trong dải
BO = {
    'di':   ('mau-di.png',   [(1, 4), (5, 10), (11, 13), (14, 17), (18, 22), (23, 24)]),
    'danh': ('mau-danh.png', [(1, 1), (2, 5), (6, 6), (7, 10), (11, 15), (16, 19), (20, 23), (24, 24)]),
}

def o_khung(im, f):
    x = (f - 1) % 12 * 130
    y = 50 + (f - 1) // 12 * 130
    return im.crop((x, y, x + 130, y + 112 if f <= 12 else y + 110))

def tach(cell):
    big = np.array(cell.resize((cell.width * Z, cell.height * Z), Image.BICUBIC), float)
    r, g, b = big[..., 0], big[..., 1], big[..., 2]
    da = (r > 158) & (g > 120) & (r > g + 6) & (g > b + 4)
    lab, n = ndimage.label(da)
    co = ndimage.sum(da, lab, range(1, n + 1))
    da = np.isin(lab, [i + 1 for i in range(n) if co[i] > 40])
    # phần RUỘT = da + mọi thứ nằm lọt trong da (mắt, nét ngăn tay)
    trong = ndimage.binary_closing(np.pad(da, 12), iterations=4)[12:-12, 12:-12]
    trong = ndimage.binary_fill_holes(trong)
    trong = ndimage.gaussian_filter(trong.astype(float), 1.6) > 0.5
    lab, n = ndimage.label(ndimage.binary_dilation(trong, iterations=17))
    co = ndimage.sum(trong, lab, range(1, n + 1))
    trong &= lab == 1 + int(np.argmax(co))
    # VIỀN = đúng 1 hạt bốn phía (trên / dưới / trái / phải) như ảnh mẫu => liền nét, góc bậc thang
    N = 11
    chu = np.zeros((2 * N + 1, 2 * N + 1), bool)
    chu[N - 2:N + 3, :] = True
    chu[:, N - 2:N + 3] = True
    m = ndimage.binary_dilation(trong, chu)
    big = big.copy()
    big[m & ~trong] = (8, 6, 4)
    return big, m

def bong(cell, m):
    """tâm bóng dưới chân (px ảnh mẫu) = điểm đứng trên đất"""
    a = np.array(cell, float)
    mx = a.max(2)
    s = (mx >= 28) & (mx <= 66)
    nho = np.array(Image.fromarray(m.astype(np.uint8) * 255).resize(cell.size, Image.NEAREST)) > 0
    s &= ~ndimage.binary_dilation(nho, iterations=2)
    ys, xs = np.nonzero(nho)
    s[:int(ys.max() - 8)] = False
    s[:, :max(0, xs.min() - 12)] = False
    s[:, xs.max() + 14:] = False
    s = ndimage.binary_opening(s)
    lab, n = ndimage.label(s)
    co = ndimage.sum(s, lab, range(1, n + 1))
    s = np.isin(lab, [i + 1 for i in range(n) if co[i] > 25])
    ys, xs = np.nonzero(s)
    return (xs.min() + xs.max() + 1) / 2, ys.max() + 1 - 7.0, (xs.max() - xs.min() + 1) / 2

def main():
    ds = []
    for ten, (file, nhom) in BO.items():
        im = Image.open('assets/nhan-vat/' + file).convert('RGB')
        for a, b in nhom:
            khung = []
            for f in range(a, b + 1):
                cell = o_khung(im, f)
                big, m = tach(cell)
                khung.append((big, m, bong(cell, m)))
            big0, m0, _ = khung[0]
            rgb, mat, neo = [], [], []
            for big, m, bg in khung:                       # căn các khung theo hình rồi lấy trung vị
                def lech(d):
                    return (np.roll(m, d, (0, 1))[:m0.shape[0]] ^ m0[:m.shape[0]]).sum()
                h = min(m.shape[0], m0.shape[0])
                big, m = big[:h], m[:h]
                m0c = m0[:h]
                dy, dx = min(((y, x) for y in range(-40, 41, 4) for x in range(-40, 41, 4)),
                             key=lambda d: (np.roll(m, d, (0, 1)) ^ m0c).sum())
                dy, dx = min(((y, x) for y in range(dy - 3, dy + 4) for x in range(dx - 3, dx + 4)),
                             key=lambda d: (np.roll(m, d, (0, 1)) ^ m0c).sum())
                rgb.append(np.roll(big, (dy, dx), (0, 1)))
                mat.append(np.roll(m, (dy, dx), (0, 1)))
                neo.append((bg[0] + dx / Z, bg[1] + dy / Z, bg[2]))
            h = min(x.shape[0] for x in rgb)
            c = np.median([x[:h] for x in rgb], 0)
            m = np.mean([x[:h] for x in mat], 0) >= 0.5
            ds.append((ten, a, b, c, m, np.median(neo, 0)))

    # ĐÁNH: gạch nền làm dò bóng sai; máy quay đứng yên nên dùng MỘT điểm đứng chung cho cả dải
    dau = []
    for d in ds:
        if d[0] == 'danh':
            ys, xs = np.nonzero(d[4])
            dau.append(np.median(xs[ys < ys.min() + 14 * Z]) / Z)
        if d[0] == 'danh' and d[1] == 11:
            chan = (np.nonzero(d[4])[0].max() + 1) / Z
    neo_danh = (np.mean(dau) + 29 / RA, chan - 1, 9 * HAT)
    ds = [d[:5] + (np.array(neo_danh),) if d[0] == 'danh' else d for d in ds]

    # bảng màu chung (k-means) => nét gọn, không lem nền
    px = np.concatenate([c[m] for _, _, _, c, m, _ in ds])
    rng = np.random.default_rng(1)
    mau = np.array([[8, 6, 4], [95, 70, 42], [255, 233, 193], [240, 213, 182], [226, 193, 155], [200, 168, 130]], float)
    mau_k = px[rng.choice(len(px), 40000)]
    for _ in range(12):
        k = ((mau_k[:, None] - mau[None]) ** 2).sum(2).argmin(1)
        for i in range(2, len(mau)):
            if (k == i).any():
                mau[i] = mau_k[k == i].mean(0)

    anh, meta = [], []
    for ten, a, b, c, m, neo in ds:
        k = ((c[..., None, :] - mau) ** 2).sum(3).argmin(2)
        rgba = np.dstack([mau[k], m * 255]).astype(np.uint8)
        ys, xs = np.nonzero(m)
        x0, y0 = xs.min(), ys.min()
        p = Image.fromarray(rgba[y0:ys.max() + 1, x0:xs.max() + 1], 'RGBA')
        p = p.resize((round(p.width * RA / Z), round(p.height * RA / Z)), Image.LANCZOS)
        anh.append(p)
        meta.append(dict(bo=ten, tu=a, den=b, ox=round(float(x0 / Z - neo[0]) * RA, 1), oy=round(float(y0 / Z - neo[1]) * RA, 1),
                         bong=round(float(neo[2]) / HAT, 1), lech=1.5 if ten == 'danh' else 0))
    W = sum(p.width + 4 for p in anh)
    tam = Image.new('RGBA', (W, max(p.height for p in anh) + 4))
    x = 2
    for p, d in zip(anh, meta):
        tam.paste(p, (x, 2))
        d.update(x=x, y=2, w=p.width, h=p.height)
        x += p.width + 4
    buf = io.BytesIO()
    tam.save(buf, 'PNG', optimize=True)
    tam.save('assets/nhan-vat/khung.png')
    js = ('/* Sinh bởi tools/nv_cat_khung.py - đừng sửa tay. ox, oy = góc trên trái so với điểm đứng; bong = bán kính bóng, lech = bóng lệch sau lưng (hạt); hat = số px ảnh / 1 hạt. */\n'
          'window.NV_KHUNG = ' + json.dumps(dict(hat=HAT * RA, dang=meta, anh='data:image/png;base64,' + base64.b64encode(buf.getvalue()).decode())) + ';\n')
    open('assets/nhan-vat/khung.js', 'w').write(js)
    for d in meta:
        print(d)
    print(tam.size, len(js))

main()
