#!/usr/bin/env python3
"""Vẽ nhân vật TRỌC bằng pixel art (kiểu Tiny RPG), xuất sprite sheet.

Chạy:  python3 tools/tao_nhan_vat.py
Ra:    assets/nhan-vat/troc-pixel.png   (mỗi ô 64x64, mỗi hàng 1 hành động, nhân vật quay mặt sang PHẢI)
       assets/nhan-vat/troc-pixel-xem.png (ảnh xem trước phóng to, có nhãn; không dùng trong game)

Neo trong ô: giữa bàn chân x = 32, đáy chân y = 57 (xem PX trong game.js).
Hành động (hàng): idle, run, atk1, atk2, roll, guard, hurt, death. Số khung xem ANIMS bên dưới.
Muốn thêm trang bị: thêm lớp vẽ trong render() (cùng hệ khớp), không cần vẽ lại từng khung.
"""
import math, os, sys
import numpy as np
from PIL import Image, ImageDraw

S = 64          # kích thước ô
GY = 56         # hàng pixel cuối cùng của bàn chân
YY, XX = np.mgrid[0:S, 0:S]

# ---- Bảng màu (dịu, bão hoà thấp, theo THIET_KE.md) : (nền, sáng, tối)
SKIN = ((212, 160, 128), (232, 190, 160), (164, 112, 96))
PANT = ((72, 70, 80), (98, 96, 108), (46, 44, 54))
WRAP = ((214, 206, 188), (238, 230, 212), (158, 150, 138))
LINE = (40, 29, 34)          # viền ngoài
INNER = (122, 80, 72)        # nét ngăn giữa các phần da
EYE = (38, 28, 34)
MOUTH = (140, 66, 66)
FX = (236, 228, 208)


def dim(pal, f):
    return tuple(tuple(int(c * f) for c in col) for col in pal)


SKINB, PANTB, WRAPB = dim(SKIN, 0.82), dim(PANT, 0.82), dim(WRAP, 0.86)


def seg(p, q, r):
    px, py = p
    qx, qy = q
    dx, dy = qx - px, qy - py
    l2 = dx * dx + dy * dy
    t = np.zeros_like(XX, dtype=float) if l2 < 1e-6 else np.clip(((XX - px) * dx + (YY - py) * dy) / l2, 0, 1)
    return (XX - (px + t * dx)) ** 2 + (YY - (py + t * dy)) ** 2 <= r * r


def shift(m, dx, dy):
    o = np.zeros_like(m)
    ys, xs = slice(max(dy, 0), S + min(dy, 0)), slice(max(dx, 0), S + min(dx, 0))
    yd, xd = slice(max(-dy, 0), S + min(-dy, 0)), slice(max(-dx, 0), S + min(-dx, 0))
    o[ys, xs] = m[yd, xd]
    return o


def dilate(m):
    return m | shift(m, 1, 0) | shift(m, -1, 0) | shift(m, 0, 1) | shift(m, 0, -1)


class Fig:
    def __init__(s):
        s.rgb = np.zeros((S, S, 3), np.uint8)
        s.a = np.zeros((S, S), bool)

    def paint(s, m, pal, line=None, shade=True):
        base, lt, dk = pal
        if line is not None:                      # nét ngăn với phần đã vẽ bên dưới
            s.rgb[dilate(m) & ~m & s.a] = line
        s.rgb[m] = base
        s.a |= m
        if shade and m.sum() > 14:
            big = m.sum() > 70
            hl = m & ~shift(m, 1, 1)
            dn = m & ~shift(m, -1, -1)
            if big:
                dn = dn | (m & ~shift(m, -2, -2))
            s.rgb[hl] = lt
            s.rgb[dn] = dk

    def px(s, x, y, col):
        x, y = int(round(x)), int(round(y))
        if 0 <= x < S and 0 <= y < S:
            s.rgb[y, x] = col
            s.a[y, x] = True

    def rgba(s, fx=()):
        out = np.zeros((S, S, 4), np.uint8)
        edge = dilate(s.a) & ~s.a
        out[..., :3][s.a] = s.rgb[s.a]
        out[..., 3][s.a] = 255
        out[..., :3][edge] = LINE
        out[..., 3][edge] = 255
        img = Image.fromarray(out, 'RGBA')
        d = ImageDraw.Draw(img)
        for f in fx:                              # hiệu ứng vẽ sau viền
            if f[0] == 'line':
                d.line([f[1], f[2]], fill=FX + (230,))
            elif f[0] == 'dot':
                d.point(f[1], fill=FX + (255,))
            elif f[0] == 'burst':
                x, y = f[1]
                for dx, dy in ((0, 0), (1, 0), (-1, 0), (0, 1), (0, -1), (2, 2), (-2, 2), (2, -2), (-2, -2)):
                    d.point((x + dx, y + dy), fill=FX + (255,))
            elif f[0] == 'arc':
                cx, cy, r = f[1]
                for a in range(-55, 56, 5):
                    d.point((round(cx + r * math.cos(math.radians(a))), round(cy + r * math.sin(math.radians(a)))), fill=(196, 208, 214, 240))
        return img


def ik(a, b, l1, l2, bend):
    ax, ay = a
    bx, by = b
    d = math.hypot(bx - ax, by - ay)
    d = max(d, 0.001)
    dd = min(d, l1 + l2 - 0.05)
    t = (l1 * l1 - l2 * l2 + dd * dd) / (2 * dd)
    h = math.sqrt(max(l1 * l1 - t * t, 0))
    ux, uy = (bx - ax) / d, (by - ay) / d
    mx, my = ax + ux * t, ay + uy * t
    return (mx + bend * h * (-uy), my + bend * h * ux)


def render(p):
    """Vẽ 1 khung từ tư thế p (dict). Trả về ảnh RGBA 64x64."""
    rot = math.radians(p.get('rot', 0))
    pv = p.get('pv', (32, 56))
    pt = p.get('pt', pv)

    def T(x, y):
        if rot == 0 and pv == pt:
            return (x, y)
        dx, dy = x - pv[0], y - pv[1]
        return (pt[0] + dx * math.cos(rot) - dy * math.sin(rot), pt[1] + dx * math.sin(rot) + dy * math.cos(rot))

    hipx, hipy = 32 + p.get('ox', 0), 46 + p.get('oy', 0)
    lean, br = p.get('lean', 0), p.get('br', 0)
    torso_h = p.get('torso', 9)
    shx, shy = hipx + lean, hipy - torso_h - br
    hx, hy = shx + 1 + p.get('hdx', 0), shy - 7 + p.get('hdy', 0)
    face = p.get('face', 'n')

    # --- khớp (đã xoay)
    fsh = T(shx + 1.5, shy + 2)
    bsh = T(shx - 1.5, shy + 2)
    fa = p.get('fa', (5, 3)); ba = p.get('ba', (3, 3))
    ffist = T(shx + 1.5 + fa[0], shy + 2 + fa[1])
    bfist = T(shx - 1.5 + ba[0], shy + 2 + ba[1])
    fel = ik(fsh, ffist, 3.7, 3.7, p.get('fbend', 1))
    bel = ik(bsh, bfist, 3.7, 3.7, p.get('bbend', 1))

    ff = p.get('ff', (4, 0)); fb = p.get('fb', (-3, 0))
    fhip = T(hipx + 1.5, hipy + 1); bhip = T(hipx - 1.5, hipy + 1)
    fank = T(hipx + ff[0], GY - 2 - ff[1]); bank = T(hipx + fb[0], GY - 2 - fb[1])
    fkn = ik(fhip, fank, 4.8, 4.8, -1)
    bkn = ik(bhip, bank, 4.8, 4.8, -1)
    toe = lambda a: T(*(lambda q: (q[0] + 3 * math.cos(rot), q[1] + 1 + 3 * math.sin(rot)))(a))
    ftoe, btoe = toe(fank), toe(bank)

    hipc = T(hipx, hipy + 1); hipt = T(hipx, hipy - 2)
    shc = T(shx, shy); torso0 = T(hipx, hipy - 1)
    hc = T(hx, hy)

    g = Fig()

    def arm(sh, el, fist, pal, wrap):
        g.paint(seg(sh, el, 1.9), pal, line=INNER if pal is SKIN else None)
        g.paint(seg(el, fist, 1.9), pal)
        mid = (el[0] + (fist[0] - el[0]) * 0.35, el[1] + (fist[1] - el[1]) * 0.35)
        g.paint(seg(mid, fist, 2.0), wrap, shade=False)
        g.paint(seg(fist, fist, 2.5), wrap)

    def leg(hip, kn, an, tp, pal, ppal, wrap):
        g.paint(seg(hip, kn, 2.8), ppal)
        g.paint(seg(kn, an, 2.0), pal)
        w0 = (kn[0] + (an[0] - kn[0]) * 0.5, kn[1] + (an[1] - kn[1]) * 0.5)
        g.paint(seg(w0, an, 2.1), wrap, shade=False)
        g.paint(seg(an, tp, 1.7), pal)

    bafront = p.get('bafront', False)
    # 1. tay sau, chân sau
    if not bafront:
        arm(bsh, bel, bfist, SKINB, WRAPB)
    leg(bhip, bkn, bank, btoe, SKINB, PANTB, WRAPB)
    # 2. thân + quần
    g.paint(seg(torso0, shc, 4.6), SKIN)
    g.paint(seg(hipc, hipt, 4.7), PANT)
    # 3. đầu
    g.paint(seg(hc, hc, 7.6), SKIN)
    ear = T(hx - 3, hy + 2)
    g.paint(seg(ear, ear, 1.2), (SKIN[1], SKIN[0], SKIN[2]), line=INNER, shade=False)
    eyes = {
        'n': [(3, -1), (3, 0), (6, -1), (6, 0)],
        'atk': [(2, 0), (3, 0), (5, 0), (6, 0), (2, -2), (3, -1), (7, -2), (6, -1)],
        'hurt': [(2, -1), (3, 0), (2, 1), (7, -1), (6, 0), (7, 1)],
        'dead': [(1, -1), (3, -1), (2, 0), (1, 1), (3, 1), (5, -1), (7, -1), (6, 0), (5, 1), (7, 1)],
        'shut': [(2, 0), (3, 0), (5, 0), (6, 0), (7, 0)],
    }[face]
    for ex, ey in eyes:
        g.px(*T(hx + ex, hy + ey + 1), EYE)
    mouth = {'n': [(5, 5), (6, 5)], 'atk': [(4, 4), (5, 4), (4, 5), (5, 5), (6, 4)], 'hurt': [(4, 5), (5, 5), (4, 6), (5, 6)],
             'dead': [(4, 6), (5, 6)], 'shut': [(5, 5), (6, 5)]}[face]
    for mx, my in mouth:
        g.px(*T(hx + mx, hy + my), MOUTH)
    if face == 'n':
        for bx in (2, 3, 5, 6):
            g.px(*T(hx + bx, hy - 3), SKIN[2])
    # 4. chân trước, tay trước
    leg(fhip, fkn, fank, ftoe, SKIN, PANT, WRAP)
    if bafront:
        arm(bsh, bel, bfist, SKINB, WRAPB)
    arm(fsh, fel, ffist, SKIN, WRAP)

    fx = []
    for f in p.get('fx', ()):
        k = f[0]
        if k == 'burst':
            fx.append(('burst', tuple(int(round(v)) for v in T(*f[1]))))
        elif k == 'line':
            fx.append(('line', tuple(int(round(v)) for v in T(*f[1])), tuple(int(round(v)) for v in T(*f[2]))))
        elif k == 'arc':
            fx.append(('arc', (f[1][0], f[1][1], f[1][2])))
    return g.rgba(fx)


# ============================ CÁC HÀNH ĐỘNG ============================
def idle():
    out = []
    for i in range(4):
        br = (0, 1, 1, 0)[i]
        out.append(dict(br=br, fa=(5, 3 - br), ba=(3, 3 - br), ff=(4, 0), fb=(-3, 0), hdy=(0, 0, 1, 0)[i] * 0,
                        face='n'))
    return out


def run():
    out = []
    A, N = 8, 6
    for i in range(N):
        u = i / N
        def leg(u0):
            u0 = (u + u0) % 1
            if u0 < 0.5:
                return (A - 2 * A * (u0 / 0.5), 0)
            q = (u0 - 0.5) / 0.5
            return (-A + 2 * A * q, 4.5 * math.sin(math.pi * q))
        a, b = leg(0), leg(0.5)
        bob = -1 if i % 3 == 0 else 0     # nhún khi hai chân khép
        out.append(dict(ff=a, fb=b, oy=bob, lean=2, hdx=1,
                        fa=(3 - a[0] * 0.5, 3 - abs(a[0]) * 0.1), ba=(3 + a[0] * 0.5, 3), fbend=1, bbend=1, face='n'))
    return out


def atk1():
    base = dict(ba=(2, 1), ff=(5, 0), fb=(-4, 0))
    return [
        dict(base, lean=-1, hdx=-1, fa=(0, 4), ba=(3, 0), ff=(3, 0), fb=(-5, 0), face='n'),
        dict(base, lean=2, fa=(7, 1), ff=(6, 0), fb=(-5, 0), face='atk',
             fx=[('line', (38, 34), (28, 34)), ('line', (37, 36), (30, 36))]),
        dict(base, lean=3, hdx=1, fa=(10, -1), ff=(7, 0), fb=(-5, 0), face='atk', fx=[('burst', (51, 36))]),
        dict(base, lean=3, hdx=1, fa=(9, -1), ff=(7, 0), fb=(-5, 0), face='atk'),
        dict(base, lean=1, fa=(5, 2), ff=(5, 0), fb=(-3, 0), face='n'),
    ]


def atk2():
    base = dict(fa=(5, 0), bafront=False)
    return [
        dict(base, lean=-2, hdx=-1, ba=(-2, 3), fa=(5, 1), ff=(4, 0), fb=(-5, 0), face='n'),
        dict(base, lean=1, ba=(4, 1), fa=(4, 0), ff=(6, 0), fb=(-5, 0), face='atk', bafront=True,
             fx=[('line', (36, 37), (27, 37)), ('line', (35, 39), (29, 39))]),
        dict(base, lean=3, hdx=1, ba=(10, 1), fa=(3, 1), ff=(8, 0), fb=(-5, 0), face='atk', bafront=True, fx=[('burst', (51, 39))]),
        dict(base, lean=3, hdx=1, ba=(9, 1), fa=(3, 1), ff=(8, 0), fb=(-5, 0), face='atk', bafront=True),
        dict(base, lean=1, ba=(5, 3), fa=(5, 2), ff=(5, 0), fb=(-3, 0), face='n'),
    ]


def roll():
    tuck = dict(oy=-1, lean=5, torso=6, hdx=0, hdy=3, fa=(3, 4), ba=(2, 4), ff=(4, 4), fb=(2, 5), face='shut', pv=(34, 44), pt=(34, 44))
    out = [dict(oy=3, lean=3, torso=8, hdy=1, fa=(3, 3), ba=(2, 3), ff=(5, 0), fb=(-3, 0), face='n')]
    for ang in (60, 150, 240, 330):
        out.append(dict(tuck, rot=ang))
    out.append(dict(oy=2, lean=2, torso=8, hdy=1, fa=(4, 3), ba=(3, 3), ff=(5, 0), fb=(-4, 0), face='n'))
    return out


def guard():
    return [
        dict(oy=1, lean=0, fa=(4, -2), ba=(3, -1), ff=(5, 0), fb=(-4, 0), face='n'),
        dict(oy=1, lean=-1, fa=(5, -6), ba=(4, -4), ff=(5, 0), fb=(-4, 0), face='n', fx=[('arc', (44, 34, 11))]),
        dict(oy=1, lean=-1, fa=(5, -6), ba=(4, -4), ff=(5, 0), fb=(-4, 0), face='n', br=1, fx=[('arc', (44, 34, 11))]),
    ]


def hurt():
    return [
        dict(lean=-3, hdx=-2, hdy=1, fa=(-1, 4), ba=(-3, 3), ff=(2, 0), fb=(-5, 0), face='hurt'),
        dict(lean=-4, hdx=-2, hdy=1, oy=1, fa=(-2, 5), ba=(-4, 3), ff=(1, 0), fb=(-6, 0), face='hurt'),
        dict(lean=-2, hdx=-1, fa=(1, 4), ba=(0, 3), ff=(3, 0), fb=(-5, 0), face='hurt'),
    ]


def death():
    out = [dict(lean=-4, hdx=-2, hdy=1, fa=(-2, 5), ba=(-4, 3), ff=(1, 0), fb=(-6, 0), face='hurt')]
    for k, ang in enumerate((-22, -52, -82, -90, -90)):
        t = min(1, -ang / 90)
        out.append(dict(lean=-3, hdx=-2, hdy=1, fa=(-3, 4 + k), ba=(-5, 2 + k), ff=(1, 0), fb=(-5, 0),
                        face='hurt' if k < 2 else 'dead', rot=ang, pv=(32, 56), pt=(32 + 13 * t, 56 - 4 * t)))
    return out


ANIMS = [('idle', idle), ('run', run), ('atk1', atk1), ('atk2', atk2), ('roll', roll), ('guard', guard), ('hurt', hurt), ('death', death)]
COLS = 6


def build():
    sheet = Image.new('RGBA', (COLS * S, len(ANIMS) * S), (0, 0, 0, 0))
    for r, (name, fn) in enumerate(ANIMS):
        for c, pose in enumerate(fn()):
            sheet.alpha_composite(render(pose), (c * S, r * S))
    return sheet


def preview(sheet, scale=3):
    bg = Image.new('RGBA', sheet.size, (92, 128, 88, 255))
    d = ImageDraw.Draw(bg)
    for r in range(len(ANIMS)):
        d.line([(0, r * S + 57), (sheet.width, r * S + 57)], fill=(70, 100, 68, 255))
        for c in range(COLS):
            d.rectangle([c * S, r * S, c * S + S - 1, r * S + S - 1], outline=(80, 112, 78, 255))
    bg.alpha_composite(sheet)
    return bg.resize((bg.width * scale, bg.height * scale), Image.NEAREST)


if __name__ == '__main__':
    root = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets', 'nhan-vat')
    sh = build()
    sh.save(os.path.join(root, 'troc-pixel.png'))
    preview(sh).save(os.path.join(root, 'troc-pixel-xem.png'))
    print('ok', sh.size)
