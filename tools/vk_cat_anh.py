#!/usr/bin/env python3
"""Cắt 9 tấm ảnh vũ khí (assets/vu-khi-goc/<loai>.png, 11 bậc/tấm, nền trắng) thành 99 ảnh riêng.
Chạy: python3 tools/vk_cat_anh.py [thư mục xem thử]
Ra: assets/vu-khi/<loai>-<bac>.png (bac 01..11, nền trong, cùng cỡ khung trong 1 loại) + assets/vu-khi/vu-khi.js
Thứ tự bậc: 1 go 2 da 3 xuong 4 dong 5 bac 6 vang 7 kimcuong 8 lucbao 9 hacdiem 10 dungnham 11 hukhong
Phương pháp: nền = vùng gần trắng nối với mép ảnh (flood fill) -> trong suốt; gom mảnh (kể cả tia sáng nhỏ) thành 11 cụm; hàng 1 (6 bậc) rồi hàng 2 (5 bậc), trái sang phải."""
import sys, os, json
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

LOAI = ['khien', 'kiem', 'dao', 'riu', 'bua', 'thuong', 'cung', 'no', 'boomerang', 'cuoc']
BAC = ['go', 'da', 'xuong', 'dong', 'bac', 'vang', 'kimcuong', 'lucbao', 'hacdiem', 'dungnham', 'hukhong']
GOC = os.path.join(os.path.dirname(__file__), '..', 'assets', 'vu-khi-goc')
RA = os.path.join(os.path.dirname(__file__), '..', 'assets', 'vu-khi')

# ĐIỂM CẦM của từng loại (BƯỚC 1, THEM-VU-KHI.md): cam = [x, y] chỗ bàn tay nắm, tính theo TỈ LỆ khung chung (0..1, đo ở bậc 1);
# dai = chiều cao khung khi vẽ lên nhân vật (hạt nhân vật). Ảnh đứng thẳng: hướng cán = đầu vũ khí chĩa LÊN.
# None = chưa đo (làm ở bước của loại đó).
CAM = {
    'cuoc': {'cam': [0.5, 0.8], 'dai': 22},      # Cúp (công cụ): tay nắm chỗ quấn cuối cán
    'boomerang': {'cam': [0.38, 0.66], 'dai': 18},   # Boomerang (12/12/2026): tay nắm chỗ quấn giữa thân
    'khien': {'cam': [0.5, 0.5], 'dai': 20},    # khiên: tâm mặt khiên tại bàn tay; code vẽ lại theo cỡ thật từng bậc (nhanvat.js veKhien)
    'kiem': {'cam': [0.5, 0.817], 'dai': 22},   # giữa chuôi (dưới chắn tay, trên núm)
    'dao': {'cam': [0.52, 0.8], 'dai': 24},     # giữa chuôi Đao (12/12/2026; dài hơn Kiếm một chút: ảnh cao 487 so với 443)
    'thuong': {'cam': [0.5, 0.62], 'dai': 38},  # Thương (12/12/2026): cầm quãng 62% từ mũi xuống (mũi dài ra trước, đuôi ngắn sau); dài 38 hạt ~ 1,6 lần Kiếm
    'bua': {'cam': [0.49, 0.83], 'dai': 24},     # Búa (12/12/2026): tay nắm CUỐI cán (83% từ trên xuống, cán dài ~ nửa dưới ảnh, đầu búa chiếm 13%-48% từ trên), dài 24 hạt; không soi gương / không lật (đầu búa đối xứng, đầu ở phía trước như Kiếm)
    'no': {'cam': [0.5, 0.66], 'dai': 21},        # Nỏ (12/12/2026): tay nắm báng quấn da
    'cung': {'cam': [0.52, 0.48], 'dai': 21},     # Cung (12/12/2026): tay nắm GIỮA thân cung (tay cầm quấn da ở giữa ảnh), cung dựng đứng, dài 26 hạt
    'riu': {'cam': [0.49, 0.75], 'dai': 22},     # Rìu (sửa 12/12/2026): tay nắm CUỐI cán (85% từ trên xuống) như Kiếm 0.817 / Đao 0.8, đầu rìu ở phía trước (trước là 0.62 = giữa cán nên đầu rìu sát tay); dài 22 hạt như Kiếm
}

def nen_trong(rgb):
    """True = nền. Gần trắng và nối với mép ảnh."""
    sang = (rgb.min(axis=2) >= 236)
    lab, n = ndi.label(sang)
    bien = set(lab[0, :]) | set(lab[-1, :]) | set(lab[:, 0]) | set(lab[:, -1])
    bien.discard(0)
    return np.isin(lab, list(bien))

def cat(loai):
    im = Image.open(os.path.join(GOC, loai + '.png')).convert('RGB')
    rgb = np.array(im)
    nen = nen_trong(rgb)
    vat = ~nen
    g = ndi.binary_dilation(vat, iterations=2)
    lab, n = ndi.label(g)
    lab = lab * vat
    dien = ndi.sum(vat, lab, range(1, n + 1))
    lon = [i + 1 for i in np.argsort(-dien)[:11]]
    if n < 11: raise SystemExit(f'{loai}: chỉ thấy {n} cụm')
    # mảnh nhỏ (tia sáng, tàn lửa) -> gộp vào cụm lớn GẦN NHẤT
    chinh = np.where(np.isin(lab, lon), lab, 0)
    _, (iy, ix) = ndi.distance_transform_edt(chinh == 0, return_indices=True)
    lab = np.where(vat, chinh[iy, ix], 0)
    cum = []
    for i in lon:
        ys, xs = np.where(lab == i)
        cum.append((i, ys.mean(), xs.mean()))
    cum.sort(key=lambda c: c[1])
    h1 = sorted(cum[:6], key=lambda c: c[2]); h2 = sorted(cum[6:], key=lambda c: c[2])
    thutu = h1 + h2
    rgba = np.dstack([rgb, np.where(vat, 255, 0).astype(np.uint8)])
    # gán mọi điểm vật (kể cả mảnh nhỏ bị bỏ) về cụm gần nhất trong vùng giãn
    anh = []
    for i, _, _ in thutu:
        m = (lab == i) & vat
        ys, xs = np.where(m)
        y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
        sub = rgba[y0:y1, x0:x1].copy(); sub[~m[y0:y1, x0:x1], 3] = 0
        anh.append(Image.fromarray(sub, 'RGBA'))
    W = max(a.width for a in anh); H = max(a.height for a in anh)
    out = []
    for a in anh:
        c = Image.new('RGBA', (W, H), (0, 0, 0, 0))
        c.paste(a, ((W - a.width) // 2, H - a.height), a)      # giữa ngang, sát đáy
        out.append((c, a.size))
    return out, (W, H)

def main():
    xem = sys.argv[1] if len(sys.argv) > 1 else None
    os.makedirs(RA, exist_ok=True)
    meta = {}
    for loai in LOAI:
        out, (W, H) = cat(loai)
        meta[loai] = {'w': W, 'h': H, 'bac': BAC, 'goc': [list(s) for _, s in out], 'cam': CAM.get(loai)}
        for k, (c, _) in enumerate(out):
            c.save(os.path.join(RA, f'{loai}-{k + 1:02d}.png'))
        if xem:
            os.makedirs(xem, exist_ok=True)
            sheet = Image.new('RGBA', (11 * (W + 8), H + 8), (60, 64, 72, 255))
            for k, (c, _) in enumerate(out): sheet.alpha_composite(c, (k * (W + 8) + 4, 4))
            sheet.convert('RGB').save(os.path.join(xem, loai + '.png'))
        print(loai, f'khung {W}x{H}')
    with open(os.path.join(RA, 'vu-khi.js'), 'w', encoding='utf-8') as f:
        f.write('/* TỰ SINH bởi tools/vk_cat_anh.py, không sửa tay. Ảnh: assets/vu-khi/<loai>-<bac 01..11>.png\n   w,h = cỡ khung chung của loại (px ảnh gốc); goc = cỡ hình thật từng bậc trước khi đặt vào khung (giữa ngang, sát đáy);\n   cam = { cam: [x, y] điểm cầm theo tỉ lệ khung, dai: cao khung khi vẽ (hạt nhân vật) } hoặc null (chưa đo). */\n')
        f.write('window.VU_KHI_ANH = ' + json.dumps(meta, ensure_ascii=False) + ';\n')
main()
