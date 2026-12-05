#!/usr/bin/env python3
"""Tạo thân NỮ từ thân nam: assets/nhan-vat/than.png -> than-nu.png (cùng lưới ô 176x160, cùng neo chân).

Các bước mỗi khung: (1) xoá vải quấn tay, (2) thu mảnh vai-eo-hông (ép ngang từng hàng, giữ cổ và chân tại chỗ
nên đầu/tóc không lệch), (3) áo ngực, (4) váy ngắn loe thay quần.
Khung lăn / nằm (hàng 7, hàng 6 cột 3-4) chỉ đổi màu, không ép dáng vì thân đang xoay.
Chạy: python3 tools/tao_than_nu.py
"""
import os, colorsys
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, '..', 'assets', 'nhan-vat', 'than.png')
DST = os.path.join(HERE, '..', 'assets', 'nhan-vat', 'than-nu.png')
CW, CH = 176, 160
FOOT_X = 88                                    # neo hông/chân (giữ cố định khi ép)

VAI = np.array([158, 58, 78], float)           # màu áo + váy (đỏ mận dịu)
VIEN = np.array([8, 4, 4], np.uint8)           # viền đen của sprite
VANG = np.array([214, 172, 98], float)         # đường chỉ vàng ở cạp váy / gấu váy / mép áo
SKIP_SQUEEZE = {(6, 3), (6, 4), (7, 1), (7, 2), (7, 3), (7, 4)}   # thân đang xoay / nằm


def hsv(a):
    r, g, b = [a[..., i].astype(float) / 255 for i in range(3)]
    mx, mn = np.maximum(np.maximum(r, g), b), np.minimum(np.minimum(r, g), b)
    v = mx; s = np.where(mx > 0, (mx - mn) / np.maximum(mx, 1e-6), 0)
    return s, v * 255


def masks(a):
    solid = a[..., 3] > 128
    s, lum = hsv(a)
    r, g, b = [a[..., i].astype(int) for i in range(3)]
    outline = solid & (lum < 45)
    pants = solid & (s < .16) & (lum >= 45) & (lum < 92)
    wrap = solid & ~pants & ~outline & (((s < .22) & (lum >= 92)) | ((r > 190) & (g > 150) & (b < 140) & (r - b > 90) & (g > b + 45)))
    lab, n = ndi.label(pants, structure=np.ones((3, 3)))              # quần thật = mảng lớn; vạch xám lẻ trên tay là vải quấn
    if n > 1:
        sz = ndi.sum(pants, lab, range(1, n + 1)); keep = [i + 1 for i, v in enumerate(sz) if v >= .35 * sz.max()]
        small = pants & ~np.isin(lab, keep); pants = pants & ~small; wrap = wrap | small
    skin = solid & ~pants & ~outline & ~wrap
    return solid, outline, pants, wrap, skin


def remove_wraps(a):
    """Xoá vải quấn tay: điểm vải + vạch tối nằm giữa các vòng vải -> màu da làm mượt từ vùng da quanh đó."""
    solid, outline, pants, wrap, skin = masks(a)
    if not wrap.any(): return a
    near_edge = ndi.distance_transform_edt(solid) <= 2                 # viền ngoài (giữ), khác vạch tối bên trong
    zone = ndi.binary_dilation(wrap, iterations=3) & solid & ~pants
    fix = (wrap | (outline & ~near_edge & zone)) | (zone & ~outline & ~skin)
    fix = ndi.binary_dilation(fix, iterations=1) & solid & ~pants & ~(outline & near_edge)
    ref = (skin & ~fix).astype(float)
    out = a.copy()
    for c in range(3):                                                  # trung bình có trọng số (chỉ tính điểm da sạch)
        num = ndi.gaussian_filter(a[..., c].astype(float) * ref, 2.0)
        den = ndi.gaussian_filter(ref, 2.0)
        v = np.where(den > 1e-3, num / np.maximum(den, 1e-3), a[..., c])
        out[..., c] = np.where(fix, np.clip(v, 0, 255), a[..., c]).astype(np.uint8)
    return despeckle(out)


def despeckle(a):
    """Đốm nâu lẻ trên da (vết vải cũ): thay bằng màu trung vị quanh nó; giữ nguyên viền đen."""
    solid, outline, pants, wrap, skin = masks(a)
    inner = ndi.distance_transform_edt(solid) > 2
    med = np.stack([ndi.median_filter(a[..., c], size=3) for c in range(3)], -1)
    _, lum = hsv(a); _, lm = hsv(med)
    sp = inner & skin & (lum < lm - 30) & (lum >= 45)
    out = a.copy(); out[sp, :3] = med[sp]
    return out


def squeeze(a, key):
    """Ép ngang từng hàng theo dáng mảnh: vai ~.9, eo ~.72, hông ~.82, chân ~.88."""
    solid, outline, pants, wrap, skin = masks(a)
    ys = np.where(solid.any(1))[0]; ytop, yb = ys.min(), ys.max()
    py = np.where(pants.any(1))[0]
    if len(py) < 4: return a
    ypt, ypb = py.min(), py.max()
    H = max(ypt - ytop, 4); Hp = max(ypb - ypt, 4)
    xs_top = np.where(solid[ytop:ytop + 4].any(0))[0]
    cneck = xs_top.mean()
    pts = [(ytop, .96), (ytop + .30 * H, .85), (ypt - 1, .72), (ypt + .45 * Hp, .82), (ypb, .87), (yb, .88)]
    py_, pf_ = zip(*pts)
    out = np.zeros_like(a, dtype=float)
    pm = a.astype(float); pm[..., :3] *= pm[..., 3:4] / 255            # nhân alpha trước khi nội suy
    for y in range(ytop, yb + 1):
        f = float(np.interp(y, py_, pf_))
        s = np.clip((y - ytop) / max(yb - ytop, 1), 0, 1)
        c = cneck * (1 - s) + FOOT_X * s                                 # cổ giữ chỗ, chân neo tại FOOT_X
        xo = np.arange(CW)
        xsrc = c + (xo - c) / f
        x0 = np.floor(xsrc).astype(int); t = xsrc - x0
        ok = (x0 >= 0) & (x0 < CW - 1)
        x0c = np.clip(x0, 0, CW - 2)
        row = pm[y]
        v = row[x0c] * (1 - t)[:, None] + row[x0c + 1] * t[:, None]
        v[~ok] = 0
        out[y] = v
    al = out[..., 3] / 255
    res = np.zeros_like(a)
    m = al > .5
    for i in range(3):
        res[..., i] = np.where(m, np.clip(out[..., i] / np.maximum(al, 1e-3), 0, 255), 0)
    res[..., 3] = np.where(m, 255, 0)
    return res


def bra_and_skirt(a, key, rotated):
    solid, outline, pants, wrap, skin = masks(a)
    out = a.copy()
    py = np.where(pants.any(1))[0]
    if len(py) < 4: return out
    ys = np.where(solid.any(1))[0]; ytop = ys.min()
    ypt, ypb = py.min(), py.max()
    H = max(ypt - ytop, 4)
    _, lum = hsv(a)

    # ---- váy: đổi màu quần, kéo dài gấu 3 px, loe 2 bên ----
    sh = np.clip(lum / 72.0, .72, 1.28)
    out[pants, :3] = np.clip(VAI[None] * .92 * sh[pants][:, None], 0, 255).astype(np.uint8)
    skirt = pants.copy()
    for x in range(CW):                                      # gấu: kéo xuống 3 px theo từng cột
        col = np.where(pants[:, x])[0]
        if len(col):
            b = col.max()
            for k, y in enumerate(range(b + 1, min(CH, b + 6))):
                skirt[y, x] = True
    Hp = max(ypb - ypt, 4)
    for y in range(ypt, min(CH, ypb + 6)):                   # loe: hàng càng thấp càng rộng, chỉ lấn ra chỗ trống
        d = int(round(7 * ((y - ypt) / (Hp + 5)) ** 1.15))
        if d <= 0: continue
        row = np.where(skirt[y])[0]
        if not len(row): continue
        l, r = row.min(), row.max()
        for x in list(range(max(0, l - d), l)) + list(range(r + 1, min(CW, r + d + 1))):
            if not solid[y, x]: skirt[y, x] = True
    new = skirt & ~pants
    shade = np.clip(1.0 - 0.012 * np.maximum(0, np.arange(CH) - ypt), .8, 1)[:, None]
    for y, x in zip(*np.where(new)):
        base = VAI * .90 * shade[y, 0]
        out[y, x] = [*np.clip(base, 0, 255).astype(np.uint8), 255]
    # viền quanh váy (chỉ chỗ váy giáp trống)
    edge = ndi.binary_dilation(skirt, iterations=1) & ~skirt & ~solid
    out[edge] = [*VIEN, 255]
    # đường chỉ vàng: cạp váy (hàng trên cùng của váy) và gấu (hàng dưới cùng mỗi cột)
    for x in range(CW):
        col = np.where(skirt[:, x])[0]
        if len(col):
            y0, y1 = col.min(), col.max()
            if pants[y0, x] or skirt[y0, x]: out[y0, x, :3] = np.clip(VANG * .9, 0, 255).astype(np.uint8)
            if y1 - y0 >= 3: out[y1, x, :3] = np.clip(VANG * .8, 0, 255).astype(np.uint8)

    # ---- áo ngực: chỉ phần da ngực (thành phần liên thông chứa tâm ngực), trong dải ngang ngực ----
    if not rotated:
        skin2 = skin
        yc = int(ytop + .46 * H)
        row_x = np.where(skin2[yc])[0]
        if len(row_x):
            xs_p = np.where(pants[ypt + 1])[0] if pants[ypt + 1].any() else row_x
            cx = int((xs_p.min() + xs_p.max()) / 2)
            hw = max(6, int((xs_p.max() - xs_p.min()) / 2 * 1.02))
            lab, n = ndi.label(skin2, structure=np.ones((3, 3)))
            seed = lab[yc, cx] if lab[yc, cx] else (lab[yc, row_x[len(row_x) // 2]])
            comp = lab == seed if seed else skin2
            y0, y1 = int(ytop + .40 * H), int(ytop + .78 * H)
            band = np.zeros_like(skin2)
            for y in range(y0, y1 + 1):                       # áo hình thang thu dần xuống + khía chữ V ở giữa mép trên
                k = (y - y0) / max(1, y1 - y0)
                w = int(round(hw * (.88 - .22 * k)))
                band[y, max(0, cx - w):cx + w + 1] = True
                if y - y0 <= 1 and w > 4: band[y, cx - 1 + (y - y0):cx + 2 - (y - y0)] = False
            m = comp & band
            if m.sum() > 12:
                shd = np.clip(lum / 185.0, .6, 1.12)
                out[m, :3] = np.clip(VAI[None] * shd[m][:, None], 0, 255).astype(np.uint8)
                # mép trên/dưới của áo: đường chỉ vàng + vạch tối cho rõ hình
                for x in range(CW):
                    col = np.where(m[:, x])[0]
                    if len(col) >= 3:
                        out[col.min(), x, :3] = np.clip(VANG * .9, 0, 255).astype(np.uint8)
                        out[col.max(), x, :3] = (VAI * .55).astype(np.uint8)
    return out


def main():
    im = Image.open(SRC).convert('RGBA')
    A = np.array(im)
    out = np.zeros_like(A)
    rows, cols = A.shape[0] // CH, A.shape[1] // CW
    for r in range(rows):
        for c in range(cols):
            cell = A[r * CH:(r + 1) * CH, c * CW:(c + 1) * CW].copy()
            if cell[..., 3].max() < 128: continue
            rot = (r, c) in SKIP_SQUEEZE
            cell = remove_wraps(cell)
            if not rot: cell = squeeze(cell, (r, c))
            cell = bra_and_skirt(cell, (r, c), rot)
            out[r * CH:(r + 1) * CH, c * CW:(c + 1) * CW] = cell
    Image.fromarray(out).save(DST)
    print('Đã ghi', DST)


if __name__ == '__main__':
    main()
