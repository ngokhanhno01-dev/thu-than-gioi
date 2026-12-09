#!/usr/bin/env python3
"""Tách 3 bộ mới (Tuần Lộc Giáng Sinh, Void, Lân Sư Tết) từ ảnh gốc `assets/trang-bi-goc/bo-moi/<tên>-goc.png`
(mỗi ảnh 4 món, nền trắng: mũ trên-trái, áo trên-phải, ủng dưới-trái, áo choàng dưới-phải)
-> assets/trang-bi-goc/bo-moi/<tên>-{mu,ao,quan,choang}.png (nền trong suốt).
MŨ: phần tối bên trong (lỗ mặt: đen của Void, lớp lót đỏ sẫm của Tuần Lộc / Lân Sư) được ĐỤC THÀNH TRONG SUỐT để
đè lên đầu nhân vật mà vẫn lộ mặt + mắt. Số đo lỗ ghi vào assets/trang-bi-goc/bo-moi/mu-lo.json = {tên: [tâm x lỗ, tâm y lỗ, rộng mũ, rộng lỗ]}
(px ảnh mũ), tools/nv_trang_bi_khung.py đọc để đặt mũ khớp 2 mắt.
Chạy ở gốc repo: python3 tools/nv_bo_moi.py [thư mục xem thử]"""
import json, os, sys
import numpy as np
from PIL import Image
from scipy import ndimage

TEN = ['tuanloc', 'void', 'lansu']
D = 'assets/trang-bi-goc/bo-moi/'

def tach_nen(a):
    """nền trắng NỐI với mép ảnh -> trong suốt (giữ phần trắng bên trong như lông trắng)"""
    gan = (255 - a).max(2) < 30
    lab, _ = ndimage.label(gan)
    bien = np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))
    nen = np.isin(lab, bien[bien > 0])
    vat = ndimage.binary_opening(~nen, iterations=1)
    return vat

def bon_mon(a, vat):
    lab, n = ndimage.label(ndimage.binary_dilation(vat, iterations=6))
    co = ndimage.sum(vat, lab, range(1, n + 1))
    obj = ndimage.find_objects(lab)
    chon = list(np.argsort(co)[::-1][:4])
    H = a.shape[0]
    chon.sort(key=lambda i: ((obj[i][0].start + obj[i][0].stop) // 2 // (H // 2), obj[i][1].start))
    ra = []
    for i in chon:
        sl = obj[i]
        al = vat[sl] & (lab[sl] == i + 1)
        rgba = np.dstack([a[sl].astype(np.uint8), (al * 255).astype(np.uint8)])
        ys, xs = np.nonzero(al)
        ra.append(rgba[ys.min():ys.max() + 1, xs.min():xs.max() + 1])
    return ra            # mũ, áo, ủng, choàng

# luật tìm lỗ mặt của mũ: hàm (r, g, b) -> mặt nạ "tối bên trong"
LO = {
    'void': lambda r, g, b: (np.maximum(np.maximum(r, g), b) < 16),                    # lỗ đen tuyền
    'tuanloc': lambda r, g, b: (r < 175) & (g < 75) & (b < 85) & (r > g + 25),         # lớp lót đỏ sẫm trong mũ lông
    'lansu': lambda r, g, b: (r < 172) & (g < 60) & (b < 70),                          # lớp lót đỏ thẫm trong miệng sư tử
}

def duc_lo(ten, mu):
    """đục lỗ mặt: lấy mảng tối LỚN NHẤT bên trong mũ, nới 1 px cho hết viền mờ -> trong suốt"""
    rgb = mu[..., :3].astype(int)
    m = LO[ten](rgb[..., 0], rgb[..., 1], rgb[..., 2]) & (mu[..., 3] > 128)
    m = ndimage.binary_opening(m, iterations=2)
    lab, n = ndimage.label(m)
    co = ndimage.sum(m, lab, range(1, n + 1))
    lo = lab == 1 + int(np.argmax(co))
    lo = ndimage.binary_fill_holes(ndimage.binary_closing(np.pad(lo, 6), iterations=4)[6:-6, 6:-6])
    lo = ndimage.binary_dilation(lo, iterations=2) & (mu[..., 3] > 128)
    ra = mu.copy()
    ra[lo, 3] = 0
    return ra, lo

def do_lo(lo, mu):
    """[tâm x lỗ, tâm y lỗ, rộng mũ, rộng lỗ] (px ảnh mũ); tâm = trọng tâm mặt nạ lỗ"""
    ys, xs = np.nonzero(lo)
    hang = [np.count_nonzero(lo[y]) for y in range(ys.min(), ys.max() + 1)]
    rong_lo = float(np.percentile([n for n in hang if n], 75))
    ym, xm = np.nonzero(mu[..., 3] > 128)
    return [round(float(xs.mean()), 1), round(float(ys.mean()), 1), int(xm.max() - xm.min() + 1), round(rong_lo, 1)]

MU_BANG = ['tuanloc', 'lansu']      # 2 bộ có bảng 10 mũ nhìn thẳng (nền xám) riêng: <tên>-mu-goc.png, lấy mũ ĐẦU TIÊN (trên-trái)

def mu_thang(ten):
    """mũ nhìn thẳng (vòm, mặt hở ở dưới) như 10 mũ cũ: nền xám NỐI mép -> trong suốt, giữ mũ trên-trái"""
    a = np.array(Image.open(D + ten + '-mu-goc.png').convert('RGB'), int)
    nen = np.abs(a - a[3, 3]).max(2) < 20
    lab, _ = ndimage.label(nen)
    vat = ndimage.binary_opening(~(lab == lab[3, 3]), iterations=1)
    lab, n = ndimage.label(ndimage.binary_dilation(vat, iterations=3))
    co = ndimage.sum(vat, lab, range(1, n + 1))
    obj = ndimage.find_objects(lab)
    chon = sorted(np.argsort(co)[::-1][:10], key=lambda i: (obj[i][0].start > 450, obj[i][1].start))[0]
    sl = obj[chon]
    al = vat[sl] & (lab[sl] == chon + 1)
    rgba = np.dstack([a[sl].astype(np.uint8), (al * 255).astype(np.uint8)])
    ys, xs = np.nonzero(al)
    return rgba[ys.min():ys.max() + 1, xs.min():xs.max() + 1]

def main():
    xem = sys.argv[1] if len(sys.argv) > 1 else None
    if xem:
        os.makedirs(xem, exist_ok=True)
    so = {}
    for ten in TEN:
        a = np.array(Image.open(D + ten + '-goc.png').convert('RGB'), int)
        mu, ao, quan, choang = bon_mon(a, tach_nen(a))
        if ten in MU_BANG:
            mu = mu_thang(ten)
        else:
            mu, lo = duc_lo(ten, mu)
            so[ten] = do_lo(lo, mu)
        for loai, m in (('mu', mu), ('ao', ao), ('quan', quan), ('choang', choang)):
            Image.fromarray(m).save(D + '%s-%s.png' % (ten, loai))
            if xem:
                nen = Image.new('RGBA', (m.shape[1], m.shape[0]), (59, 116, 72, 255))
                nen.alpha_composite(Image.fromarray(m))
                nen.save('%s/%s-%s.png' % (xem, ten, loai))
        print(ten, 'mũ', mu.shape[:2], 'lỗ', so.get(ten))
    json.dump(so, open(D + 'mu-lo.json', 'w'))
    # áo choàng -> assets/trang-bi/choang-<tên>.webp (như tools/nv_ao_choang.py) + dòng CHOANG_NEO dán vào nhanvat.js
    neo = {}
    for ten in TEN:
        im = Image.open(D + ten + '-choang.png')
        im.save('assets/trang-bi/choang-%s.webp' % ten, lossless=True)
        b = np.array(im)[..., 3] > 128
        h, w = b.shape
        yy, xx = np.nonzero(b[:max(2, int(h * 0.16))])
        # áo choàng mới rộng hơn áo cũ (khổ ngang ~ 1,1 lần cao): thu cao còn hs để bề ngang ~ 16 hạt như áo cũ khi cao 18,5
        neo[ten] = [round(float(xx.mean()) / w, 3), 0.1, w, h, round(16 / (18.5 * w / h), 3)]
    print('CHOANG_NEO (mới) =', json.dumps(neo, separators=(',', ':')))

main()
