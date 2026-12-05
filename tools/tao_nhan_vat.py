#!/usr/bin/env python3
"""Vẽ nhân vật TRỌC bằng pixel art (kiểu Tiny RPG, tỉ lệ theo ảnh mẫu: đầu to, thân hẹp), xuất sprite sheet.

Chạy:  python3 tools/tao_nhan_vat.py
Ra:    assets/nhan-vat/troc-pixel.png   (mỗi ô 64x64, mỗi hàng 1 hành động, nhân vật quay mặt sang PHẢI)
       assets/nhan-vat/troc-pixel-xem.png (ảnh xem trước phóng to; không dùng trong game)

Neo trong ô: giữa bàn chân x = 32, đáy chân y = 57 (xem PX trong game.js).
Hành động (hàng): idle, run, atk1, atk2, roll, guard, hurt, death. Số khung xem ANIMS bên dưới.
Muốn thêm trang bị: thêm lớp vẽ trong render() (cùng hệ khớp), không cần vẽ lại từng khung.
"""
import math, os
import numpy as np
from PIL import Image, ImageDraw

S = 64          # kích thước ô
GY = 56         # hàng pixel cuối cùng của bàn chân
YY, XX = np.mgrid[0:S, 0:S]

# ---- Bảng màu (dịu, bão hoà thấp, theo THIET_KE.md) : (nền, sáng, tối)
SKIN = ((232, 180, 150), (246, 204, 178), (186, 130, 110))
PANT = ((84, 84, 88), (108, 108, 112), (56, 56, 62))
WRAP = ((226, 214, 196), (244, 236, 220), (170, 156, 142))
LINE = (40, 29, 34)          # viền ngoài
INNER = (130, 84, 76)        # nét ngăn giữa các phần da
EYE = (52, 34, 36)
MOUTH = (150, 78, 72)
FX = (236, 228, 208)


def dim(pal, f):
    return tuple(tuple(int(c * f) for c in col) for col in pal)


SKINB, PANTB, WRAPB = dim(SKIN, 0.84), dim(PANT, 0.84), dim(WRAP, 0.88)


def seg(p, q, r):
    px, py = p
    qx, qy = q
    dx, dy = qx - px, qy - py
    l2 = dx * dx + dy * dy
    t = np.zeros_like(XX, dtype=float) if l2 < 1e-6 else np.clip(((XX - px) * dx + (YY - py) * dy) / l2, 0, 1)
    return (XX - (px + t * dx)) ** 2 + (YY - (py + t * dy)) ** 2 <= r * r


def ell(c, a, b, rot=0.0):
    """Elip tâm c, bán trục a (ngang), b (dọc), xoay rot (rad)."""
    dx, dy = XX - c[0], YY - c[1]
    cs, sn = math.cos(-rot), math.sin(-rot)
    u, v = dx * cs - dy * sn, dx * sn + dy * cs
    return (u / a) ** 2 + (v / b) ** 2 <= 1.0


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
            hl = m & ~shift(m, 1, 1)
            dn = m & ~shift(m, -1, -1)
            if m.sum() > 70:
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
    d = max(math.hypot(bx - ax, by - ay), 0.001)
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

    hipx, hipy = 32 + p.get('ox', 0), 48 + p.get('oy', 0)
    lean, br = p.get('lean', 0), p.get('br', 0)
    torso_h = p.get('torso', 7)
    shx, shy = hipx + lean, hipy - torso_h - br
    hx, hy = shx + 1 + p.get('hdx', 0), shy - 9 + p.get('hdy', 0)      # đầu to: tâm cao hơn vai 9 px
    face = p.get('face', 'n')
    ll = p.get('ll', 2.1)                                              # độ dài mỗi đoạn chân (ngắn -> đứng thẳng)

    # --- khớp (đã xoay)
    fsh = T(shx + 2.5, shy + 2.5)
    bsh = T(shx - 2.5, shy + 2.5)
    fa = p.get('fa', (4, 3)); ba = p.get('ba', (2, 3))
    ffist = T(shx + 2.5 + fa[0], shy + 2.5 + fa[1])
    bfist = T(shx - 2.5 + ba[0], shy + 2.5 + ba[1])
    fel = ik(fsh, ffist, 3.3, 3.3, p.get('fbend', 1))
    bel = ik(bsh, bfist, 3.3, 3.3, p.get('bbend', 1))

    ff = p.get('ff', (3.5, 0)); fb = p.get('fb', (-3.5, 0))
    fhip = T(hipx + 1.8, hipy + 2); bhip = T(hipx - 1.8, hipy + 2)
    fank = T(hipx + ff[0], GY - 2 - ff[1]); bank = T(hipx + fb[0], GY - 2 - fb[1])
    fkn = ik(fhip, fank, ll, ll, -1)
    bkn = ik(bhip, bank, ll, ll, -1)
    toe = lambda a: T(*(lambda q: (q[0] + 3 * math.cos(rot), q[1] + 1 + 3 * math.sin(rot)))(a))
    ftoe, btoe = toe(fank), toe(bank)

    g = Fig()

    def arm(sh, el, fist, pal, wrap):
        g.paint(seg(sh, el, 2.0), pal, line=INNER if pal is SKIN else None)
        g.paint(seg(el, fist, 2.0), pal)
        mid = (el[0] + (fist[0] - el[0]) * 0.2, el[1] + (fist[1] - el[1]) * 0.2)
        g.paint(seg(mid, fist, 2.1), wrap, shade=False)          # băng quấn cẳng tay
        dx, dy = fist[0] - mid[0], fist[1] - mid[1]
        l = math.hypot(dx, dy) or 1
        nx, ny = -dy / l, dx / l
        for t in (0.25, 0.55):                                  # vạch băng (sọc ngang cẳng tay)
            cx, cy = mid[0] + dx * t, mid[1] + dy * t
            for k in (-1.6, -0.8, 0, 0.8, 1.6):
                g.px(cx + nx * k, cy + ny * k, wrap[2])
        g.paint(seg(fist, fist, 2.5), wrap)

    def leg(hip, kn, an, tp, pal, ppal):
        g.paint(seg(hip, kn, 2.7), ppal)
        g.paint(seg(kn, an, 1.9), pal)
        g.paint(seg(an, tp, 1.7), pal)

    bafront = p.get('bafront', False)
    # 1. tay sau, chân sau
    if not bafront:
        arm(bsh, bel, bfist, SKINB, WRAPB)
    leg(bhip, bkn, bank, btoe, SKINB, PANTB)
    # 2. thân hẹp + quần đùi
    g.paint(seg(T(hipx, hipy - 1), T(shx, shy), 3.4), SKIN)
    g.px(*T(shx + 1, shy + 4), SKIN[2])                         # rốn/ngực
    g.paint(seg(T(hipx - 1.6, hipy + 0.5), T(hipx + 1.6, hipy + 0.5), 3.3), PANT)
    # 3. đầu to dạng elip (theo ảnh mẫu), mặt nhỏ nằm thấp bên phải
    hc = T(hx, hy)
    g.paint(ell(hc, 10.2, 9.5, rot), SKIN)
    ear = T(hx - 6.5, hy + 4.5)
    g.paint(seg(ear, ear, 1.8), (SKIN[1], SKIN[0], SKIN[2]), line=INNER, shade=False)
    g.px(*ear, INNER)
    eyes = {
        'n': [(5, 5), (5, 6), (6, 5), (6, 6)],
        'atk': [(5, 5), (6, 5), (3, 3), (4, 3), (5, 4), (6, 4)],
        'hurt': [(5, 4), (6, 5), (5, 6)],
        'dead': [(5, 4), (7, 4), (6, 5), (5, 6), (7, 6)],
        'shut': [(5, 5), (6, 5), (7, 5)],
    }[face]
    for ex, ey in eyes:
        g.px(*T(hx + ex, hy + ey), EYE)
    mouth = {'n': [(3, 7), (4, 7)], 'atk': [(3, 7), (4, 7), (3, 8), (4, 8)], 'hurt': [(3, 7), (4, 7), (3, 8)],
             'dead': [(3, 8), (4, 8)], 'shut': [(3, 7), (4, 7)]}[face]
    for mx, my in mouth:
        g.px(*T(hx + mx, hy + my), MOUTH)
    # 4. chân trước, tay trước
    leg(fhip, fkn, fank, ftoe, SKIN, PANT)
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
        br = (0, 1, 1, 0)[i]                    # từ bụng xuống chân im, từ bụng lên nhấp nhô
        out.append(dict(br=br, fa=(4, 3 - br), ba=(2, 3 - br), ff=(3.5, 0), fb=(-3.5, 0), face='n'))
    return out


def run():
    out = []
    A, N = 5.5, 6
    for i in range(N):
        u = i / N

        def leg(u0):
            u0 = (u + u0) % 1
            if u0 < 0.5:
                return (A - 2 * A * (u0 / 0.5), 0)
            q = (u0 - 0.5) / 0.5
            return (-A + 2 * A * q, 3.5 * math.sin(math.pi * q))
        a, b = leg(0), leg(0.5)
        bob = -1 if i % 3 == 0 else 0
        out.append(dict(ff=a, fb=b, oy=bob, lean=2, hdx=1, ll=2.9,
                        fa=(3 - a[0] * 0.5, 3), ba=(2 + a[0] * 0.5, 3), face='n'))
    return out


def atk1():
    base = dict(ba=(2, 1), ff=(4.5, 0), fb=(-4, 0))
    return [
        dict(base, lean=-1, hdx=-1, fa=(0, 4), ba=(3, 0), ff=(3, 0), fb=(-4.5, 0), face='n', ll=2.5),
        dict(base, lean=2, fa=(6, 1), ff=(6, 0), fb=(-5, 0), face='atk', ll=2.9,
             fx=[('line', (38, 38), (28, 38)), ('line', (37, 40), (30, 40))]),
        dict(base, lean=3, hdx=1, fa=(9, 0), ff=(7, 0), fb=(-5, 0), face='atk', ll=3.0, fx=[('burst', (50, 40))]),
        dict(base, lean=3, hdx=1, fa=(8, 0), ff=(7, 0), fb=(-5, 0), face='atk', ll=3.0),
        dict(base, lean=1, fa=(5, 2), ff=(5, 0), fb=(-3.5, 0), face='n', ll=2.5),
    ]


def atk2():
    base = dict(fa=(4, 0), bafront=False)
    return [
        dict(base, lean=-2, hdx=-1, ba=(-2, 3), fa=(4, 1), ff=(4, 0), fb=(-5, 0), face='n', ll=2.5),
        dict(base, lean=1, ba=(4, 1), fa=(3, 0), ff=(6, 0), fb=(-5, 0), face='atk', bafront=True, ll=2.9,
             fx=[('line', (36, 40), (27, 40)), ('line', (35, 42), (29, 42))]),
        dict(base, lean=3, hdx=1, ba=(9, 1), fa=(2, 1), ff=(8, 0), fb=(-5, 0), face='atk', bafront=True, ll=3.1, fx=[('burst', (50, 42))]),
        dict(base, lean=3, hdx=1, ba=(8, 1), fa=(2, 1), ff=(8, 0), fb=(-5, 0), face='atk', bafront=True, ll=3.1),
        dict(base, lean=1, ba=(5, 3), fa=(4, 2), ff=(5, 0), fb=(-3.5, 0), face='n', ll=2.5),
    ]


def roll():
    tuck = dict(oy=-2, lean=3, torso=4, hdx=0, hdy=3, fa=(2, 3), ba=(1, 3), ff=(3, 5), fb=(1, 6), ll=2.4,
                face='shut', pv=(34, 44), pt=(34, 44))
    out = [dict(oy=3, lean=3, torso=5, hdy=2, fa=(3, 3), ba=(2, 3), ff=(5, 0), fb=(-3, 0), ll=2.6, face='n')]
    for ang in (60, 150, 240, 330):
        out.append(dict(tuck, rot=ang))
    out.append(dict(oy=2, lean=2, torso=5, hdy=1, fa=(4, 3), ba=(3, 3), ff=(4.5, 0), fb=(-4, 0), ll=2.6, face='n'))
    return out


def guard():
    return [
        dict(oy=1, lean=0, fa=(4, -2), ba=(3, -1), ff=(4.5, 0), fb=(-4, 0), ll=2.5, face='n'),
        dict(oy=1, lean=-1, fa=(5, -6), ba=(4, -4), ff=(4.5, 0), fb=(-4, 0), ll=2.5, face='n', fx=[('arc', (46, 36, 12))]),
        dict(oy=1, lean=-1, fa=(5, -6), ba=(4, -4), ff=(4.5, 0), fb=(-4, 0), ll=2.5, face='n', br=1, fx=[('arc', (46, 36, 12))]),
    ]


def hurt():
    return [
        dict(lean=-3, hdx=-2, hdy=1, fa=(-1, 4), ba=(-3, 3), ff=(2, 0), fb=(-5, 0), ll=2.6, face='hurt'),
        dict(lean=-4, hdx=-2, hdy=1, oy=1, fa=(-2, 5), ba=(-4, 3), ff=(1, 0), fb=(-6, 0), ll=2.8, face='hurt'),
        dict(lean=-2, hdx=-1, fa=(1, 4), ba=(0, 3), ff=(3, 0), fb=(-5, 0), ll=2.6, face='hurt'),
    ]


def death():
    out = [dict(lean=-4, hdx=-2, hdy=1, fa=(-2, 5), ba=(-4, 3), ff=(1, 0), fb=(-6, 0), ll=2.8, face='hurt')]
    for k, ang in enumerate((-22, -52, -82, -90, -90)):
        t = min(1, -ang / 90)
        out.append(dict(lean=-3, hdx=-2, hdy=1, fa=(-3, 4 + k), ba=(-5, 2 + k), ff=(1, 0), fb=(-5, 0), ll=2.8,
                        face='hurt' if k < 2 else 'dead', rot=ang, pv=(32, 56), pt=(32 + 14 * t, 56 - 5 * t)))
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
