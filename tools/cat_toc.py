#!/usr/bin/env python3
"""Cắt 36 kiểu tóc từ assets/toc.png rồi căn theo ĐẦU của nhân vật, mỗi kiểu 1 lớp tóc.

Chạy: python3 tools/cat_dau.py  rồi  python3 tools/cat_toc.py
Vào:  assets/toc.png (4 hàng x 9 kiểu, nền hồng, đầu 3/4 quay PHẢI)
      assets/dau.png + assets/nhan-vat/dau-neo.json (vị trí đầu từng khung)
Ra:   assets/nhan-vat/toc-<id>.png (CHỈ tóc, cùng lưới ô 176x160 với thân và đầu)
Cách căn: mỗi kiểu đo trong hệ toạ độ của ảnh đầu gốc (HEAD_W x HEAD_H): tâm tai vẽ sẵn, hệ số cỡ, độ lệch tinh chỉnh.
Mọi khung đặt tóc theo đúng đầu của khung đó, nên tóc không trượt trên đầu.
"""
import os, json, importlib.util
import numpy as np
from PIL import Image
from scipy import ndimage

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.join(HERE, '..', 'assets')
spec = importlib.util.spec_from_file_location('cnv', os.path.join(HERE, 'cat_nhan_vat.py'))
cnv = importlib.util.module_from_spec(spec); spec.loader.exec_module(cnv)
CW, CH = cnv.CW, cnv.CH

PAD = 16             # thêm chỗ phía trên mỗi ô cho tóc cao (ô 176x160, neo chân y = 152)
MUTE = (.88, .95)    # giống bước dịu màu trong cat_nhan_vat.py
HEAD_W, HEAD_H = 142, 162      # mọi đầu được đưa về đúng cỡ này (cat_dau.py) nên 1 lớp tóc vừa mọi đầu
HEAD_SC = .37                  # phải khớp cat_dau.py
EAR = (.17, .72)               # tai trên ảnh đầu (tỉ lệ ngang / cao), khớp EAR_FRAC của cat_dau.py

# id, tên, tâm tai trong khung tóc (px ảnh toc.png), hệ số cỡ so với đầu, lệch tinh chỉnh (px ảnh đầu: ngang, dọc)
STYLES = [   # đúng thứ tự trong ảnh: trái -> phải, trên -> dưới
    ('01', 'Gai đen', (54,128), 1.22, (0, -1)),
    ('02', 'Gai nâu', (49,118), 1.22, (0, -1)),
    ('03', 'Đuôi cao đen', (68,131), 1.22, (0, 0)),
    ('04', 'Rối đen', (48,114), 1.22, (0, -1)),
    ('05', 'Gai bạc', (46,115), 1.22, (0, -1)),
    ('06', 'Búi nâu nơ đỏ', (43,131), 1.22, (1, -1)),
    ('07', 'Trâm ngọc', (44,114), 1.24, (0, 0)),
    ('08', 'Gai đỏ', (45,123), 1.24, (1, -1)),
    ('09', 'Xám tro', (43,120), 1.22, (0, -1)),
    ('10', 'Búi trâm vàng', (60,126), 1.22, (0, -1)),
    ('11', 'Vàng rối', (50,119), 1.22, (0, -1)),
    ('12', 'Xanh đêm', (55,133), 1.22, (0, -2)),
    ('13', 'Hai chùm hồng', (56,107), 1.22, (0, -1)),
    ('14', 'Tết hoa đào', (43,107), 1.22, (1, 0)),
    ('15', 'Đuôi bạc', (52,125), 1.22, (1, -1)),
    ('16', 'Xanh rêu', (45,131), 1.22, (1, -1)),
    ('17', 'Băng đô tím', (48,106), 1.24, (2, -2)),
    ('18', 'Nâu vàng', (46,115), 1.22, (0, -1)),
    ('19', 'Búi bạc nơ đỏ', (70,116), 1.22, (0, -1)),
    ('20', 'Dải lụa đỏ', (61,112), 1.22, (0, -1)),
    ('21', 'Tím nhạt', (50,127), 1.22, (1, -1)),
    ('22', 'Gai vàng', (47,117), 1.22, (0, -1)),
    ('23', 'Đuôi dài đen', (59,117), 1.22, (1, -1)),
    ('24', 'Ngang vai hoa trắng', (31,98), 1.22, (1, -6)),
    ('25', 'Xoăn bướm vàng', (45,108), 1.22, (0, -1)),
    ('26', 'Xanh lam', (44,117), 1.24, (0, -1)),
    ('27', 'Dài hồng hoa', (66,103), 1.22, (1, -1)),
    ('28', 'Hai búi đen', (64,117), 1.22, (0, -1)),
    ('29', 'Bạc xù', (50,118), 1.22, (0, -1)),
    ('30', 'Đai trán đỏ', (59,130), 1.22, (0, 0)),
    ('31', 'Dài lượn sóng', (50,115), 1.22, (0, -1)),
    ('32', 'Xanh biển', (34,117), 1.2, (-1, -2)),
    ('33', 'Hai chùm vàng', (47,99), 1.22, (0, -2)),
    ('34', 'Tím than', (48,121), 1.22, (0, -1)),
    ('35', 'Tết xanh lá', (46,115), 1.22, (0, -1)),
    ('36', 'Vương miện', (42,123), 1.26, (2, -2)),
]
TIGHT = {'11'}              # tóc vàng: tai lẫn màu tóc
PINK_HAIR = {'13', '27'}       # tóc hồng: chỉ coi là tai khi màu hồng thật đậm, tránh xoá nhầm tóc
BG_MIN = 170                   # độ "ám hồng" của nền

def clean(c):
    a = c[..., 3] > 0
    lab, k = ndimage.label(a, structure=np.ones((3, 3)))
    if k == 0: return None
    size = ndimage.sum(a, lab, range(1, k + 1))
    main = lab == 1 + np.argmax(size)
    near = ndimage.binary_dilation(main, iterations=7)           # giữ kẹp/ghim sát tóc, bỏ tóc ô bên cạnh lấn sang
    keep = np.isin(lab, np.unique(lab[near & a]))
    keep &= ~((lab != lab[main][0]) & (ndimage.sum(a, lab, lab) < 25))
    c[..., 3] = np.where(keep, 255, 0)
    ys, xs = np.where(keep)
    return c[ys.min():ys.max() + 1, xs.min():xs.max() + 1]

def head_box(a):
    """(tâm x, đỉnh y, rộng) của đầu trong 1 khung nhân vật trọc"""
    ys = np.where(a.any(1))[0]; y0 = ys[0]
    xs = np.where(a[y0 + 34])[0]
    return (xs.min() + xs.max()) / 2, y0, xs.max() - xs.min() + 1

# Khung lộn ngược / nằm: đầu phải XOAY. (hàng, cột): (tâm đầu x, tâm đầu y trong ô 144, góc xoay theo chiều kim đồng hồ)
POSES = {(7, 1): (95, 93, 40), (7, 2): (99, 99, 115), (7, 3): (94, 96, 150), (7, 4): (95, 94, 40), (6, 4): (66, 108, -100, True)}
PRONE = (6, 4)       # nằm sấp úp mặt: đầu không có mắt mũi, tóc phủ kín phần mặt
GROUND = 136 + PAD   # đáy chân trong ô 160: đầu/tóc không được thò xuống dưới đất
SS = 4               # vẽ lớn gấp 4 rồi mới thu, mép xoay đỡ răng cưa

def posed(src, scale, left, top, pose, body_alpha):
    """Đặt ảnh src (cỡ scale, góc trên trái left/top như khi đứng thẳng) rồi xoay quanh tâm đầu; thân nằm TRƯỚC đầu."""
    cx, cy, deg = pose[:3]; flip = len(pose) > 3 and pose[3]; M = 100                                   # lề để xoay không mất góc
    big = Image.new('RGBa', ((CW + 2 * M) * SS, (CH + PAD + 2 * M) * SS))
    im = Image.fromarray(src).convert('RGBa').resize((round(src.shape[1] * scale * SS), round(src.shape[0] * scale * SS)), Image.BOX)
    big.paste(im, (round((left + M) * SS), round((top + M) * SS)))
    if flip:                                                       # lật gương quanh tâm đầu (nằm sấp: mặt quay sang trái rồi úp xuống)
        k = round(2 * (cx + M) * SS) - big.width
        big = big.transpose(Image.FLIP_LEFT_RIGHT).transform(big.size, Image.AFFINE, (1, 0, -k, 0, 1, 0), Image.NEAREST)
    big = big.rotate(-deg, resample=Image.BILINEAR, center=((cx + M) * SS, (cy + PAD + M) * SS))
    q = np.array(big.crop((M * SS, M * SS, (M + CW) * SS, (M + CH + PAD) * SS)).resize((CW, CH + PAD), Image.BOX).convert('RGBA'))
    q[..., 3] = np.where((q[..., 3] > 110) & ~body_alpha, 255, 0)
    q[GROUND:, :, 3] = 0
    return Image.fromarray(q)

def mute(a):
    f = a.astype(float)
    lum = (f[..., :3] @ [.299, .587, .114])[..., None]
    f[..., :3] = np.clip((lum + (f[..., :3] - lum) * MUTE[0]) * MUTE[1], 0, 255)
    return f.astype(np.uint8)

def hair_cells():
    """36 kiểu tóc (RGBA, nền đã tách, viền hồng đã khử), theo thứ tự đọc."""
    im = np.array(Image.open(os.path.join(ROOT, 'toc.png')).convert('RGB')).astype(int)
    r, g, b = im[..., 0], im[..., 1], im[..., 2]
    bg = (np.minimum(r, b) - g > BG_MIN) & (r > 200) & (b > 200)
    # quầng tím hồng viền trong (r ~ b, rất ít xanh lá): ăn dần từ nền vào. Tóc tím/xanh có b > r nhiều nên không bị.
    halo = (r > 60) & (b > 60) & (g < .45 * np.minimum(r, b)) & (abs(r - b) < .35 * np.maximum(r, b))
    for _ in range(6): bg |= halo & ndimage.binary_dilation(bg)
    lab, n = ndimage.label(~bg, structure=np.ones((3, 3)))
    area = ndimage.sum(~bg, lab, range(1, n + 1)); objs = ndimage.find_objects(lab)
    big = sorted((i for i in range(n) if area[i] > 3000), key=lambda i: objs[i][0].start + objs[i][0].stop)
    assert len(big) == len(STYLES), f'tìm thấy {len(big)} kiểu tóc'
    out = []
    for row in range(4):
        for i in sorted(big[row * 9:(row + 1) * 9], key=lambda i: objs[i][1].start):
            sl = objs[i]
            near = ndimage.binary_dilation(lab[sl] == i + 1, iterations=6)       # giữ tua/ghim rời sát tóc
            keep = near & ~bg[sl] & ((lab[sl] == i + 1) | (area[lab[sl] - 1] < 3000))
            rgb = im[sl].copy()
            edge = keep & ndimage.binary_dilation(~keep, iterations=2)           # khử ám hồng còn lại ở mép
            spill = np.minimum(rgb[..., 0], rgb[..., 2]) - rgb[..., 1]
            fix = edge & (spill > 40) & (abs(rgb[..., 0] - rgb[..., 2]) < 50) & (rgb[..., 1] < 90)
            for ch in (0, 2): rgb[..., ch][fix] -= (spill[fix] * .8).astype(int)
            r_, g_, b_ = rgb[..., 0], rgb[..., 1], rgb[..., 2]                  # đốm tím hồng chói còn sót gần mép
            dot = keep & ndimage.binary_dilation(~keep, iterations=4) & (r_ > 80) & (b_ > 80) & (g_ < .4 * np.minimum(r_, b_)) & (abs(r_ - b_) < .3 * np.maximum(r_, b_))
            rgb[dot] = (rgb[dot] * [.35, 1, .45]).astype(int)
            out.append(np.dstack([np.clip(rgb, 0, 255), np.where(keep, 255, 0)]).astype(np.uint8))
    return out

def drop_ear(c, ear, pink_hair, tight=False):
    """Bỏ tai + mẩu da vẽ sẵn trong tóc: tai thật là tai của lớp đầu, nên không bị 2 tai.
    Chỉ lấy MẢNG hồng tím liền nhau ngay tại tai (và da sáng dính vào nó), không xoá theo vùng nên tóc quanh tai còn nguyên."""
    h, w = c.shape[:2]; yy, xx = np.mgrid[0:h, 0:w]; ex, ey = ear
    r, g, b = (c[..., i].astype(float) for i in range(3))
    op = c[..., 3] > 0
    lum = c[..., :3] @ np.array([.299, .587, .114])
    if pink_hair or tight:                       # tóc hồng / vàng nhạt: chỉ xoá trong đúng hình bầu dục của tai
        oval = ((xx - ex + 1) / 11) ** 2 + ((yy - ey) / 14) ** 2 < 1
        m = op & oval & (g < (.50 if pink_hair else .62) * r) & (b > .65 * g)
        if not pink_hair: m |= op & oval & (g < .80 * r) & (b > .84 * g) & (b < 1.15 * g)
        m |= ndimage.binary_dilation(m, iterations=2) & op & oval & (lum < 75)
        c = c.copy(); c[m, 3] = 0
        return c
    near = ((xx - ex) / 17) ** 2 + ((yy - ey) / 25) ** 2 < 1
    core = op & (r > 95) & (r - g > 38) & (b - g > 14) & (b > .48 * r) & (g < (.50 if pink_hair else .64) * r)
    lab, k = ndimage.label(core, structure=np.ones((3, 3)))
    ids = [i for i in np.unique(lab[near & core]) if (lab == i).sum() >= 8]
    m = np.isin(lab, ids)
    if not m.any(): return c
    m = ndimage.binary_fill_holes(ndimage.binary_closing(m, iterations=3)) & op
    if not pink_hair:                                                           # viền tai sáng + mẩu da dưới tai
        tail = ((xx - ex - 9) / 26) ** 2 + ((yy - ey - 12) / 34) ** 2 < 1
        peach = op & tail & (r > 170) & (r - g > 26) & (b > .78 * g) & (b < 1.15 * g)
        for _ in range(30): m |= peach & ndimage.binary_dilation(m, iterations=2)
    below = (((xx - ex - 14) / 18) ** 2 + ((yy - ey - 24) / 16) ** 2 < 1)
    m |= op & below & (r > 190) & (r - g > 45) & (b > g) & (not pink_hair)
    m |= ndimage.binary_dilation(m, iterations=2) & op & (lum < 55)             # viền đen quanh tai
    c = c.copy(); c[m, 3] = 0
    lab, k = ndimage.label(c[..., 3] > 0, structure=np.ones((3, 3)))            # dọn vụn
    if k: c[(lab > 0) & (ndimage.sum(c[..., 3] > 0, lab, lab) < 20), 3] = 0
    return c

def place(hair, ear, scale, off, anchor, pose=None, body_alpha=None):
    """Vẽ 1 kiểu tóc vào 1 ô theo đầu của khung (anchor = [tai x, tai y, cỡ đầu])."""
    ax, ay, k = anchor[:3]; s = HEAD_SC * k                                          # px ảnh đầu -> px ô
    hx, hy = ax - EAR[0] * HEAD_W * s, ay - EAR[1] * HEAD_H * s                  # góc trên trái của đầu
    hx, hy = round(hx), round(hy)
    t = scale * s                                                                # px ảnh tóc -> px ô
    left = hx + (EAR[0] * HEAD_W + off[0]) * s - ear[0] * t
    top = hy + (EAR[1] * HEAD_H + off[1]) * s - ear[1] * t + PAD
    if pose: return posed(hair, t, left, top, pose, body_alpha)
    pm = Image.fromarray(hair).convert('RGBa')                                   # thu nhỏ 1 lần, nhân sẵn alpha để mép không ám nền
    q = np.array(pm.resize((round(hair.shape[1] * t), round(hair.shape[0] * t)), Image.BOX).convert('RGBA'))
    q[..., 3] = np.where(q[..., 3] > 110, 255, 0)
    r, g, b = (q[..., i].astype(float) for i in range(3)); op = q[..., 3] > 0          # chấm hồng tím sót ở mép sau khi thu nhỏ
    edge = op & ndimage.binary_dilation(~op, iterations=2)
    dot = edge & (r > 70) & (b > 70) & (g < .45 * np.minimum(r, b)) & (abs(r - b) < .32 * np.maximum(r, b))
    q[dot, :3] = (q[dot, :3] * [.35, 1, .45]).astype(np.uint8)
    left, top = round(left), round(top)
    assert left >= 0 and top >= 0 and left + q.shape[1] <= CW and top + q.shape[0] <= CH + PAD + 8, \
        ('tóc tràn ô', left, top, q.shape)
    tile = Image.new('RGBA', (CW, CH + PAD)); tile.paste(Image.fromarray(q), (left, top))
    return tile

def cover_face(layer, hair, ear, scale, off, anchor, pose, body_alpha, head_alpha):
    """Nằm sấp: lót thêm 1 lớp tóc xoay tiếp 100 độ để che kín chỗ trống của mặt, chừa lại cái tai."""
    under = np.array(place(hair, ear, scale, off, anchor, (pose[0], pose[1], pose[2] - 100, pose[3]), body_alpha))
    inner = ndimage.binary_erosion(head_alpha, iterations=2) & ~body_alpha      # chừa viền đầu
    ax, ay, k = anchor; s = HEAD_SC * k
    yy, xx = np.mgrid[0:round(HEAD_H * s), 0:round(HEAD_W * s)]
    dot = np.zeros((*xx.shape, 4), np.uint8)
    dot[((xx - EAR[0] * HEAD_W * s) / (15 * s)) ** 2 + ((yy - EAR[1] * HEAD_H * s) / (21 * s)) ** 2 < 1] = 255
    ear_hole = np.array(posed(dot, 1, ax - EAR[0] * HEAD_W * s, ay - EAR[1] * HEAD_H * s + PAD, pose, body_alpha))[..., 3] > 0
    base = np.median(hair[hair[..., 3] > 0][:, :3], 0).astype(np.uint8)
    fill = np.zeros_like(under)
    fill[inner, :3] = base; fill[inner, 3] = 255
    use = inner & (under[..., 3] > 0); fill[use] = under[use]
    fill[ear_hole, 3] = 0
    out = Image.fromarray(fill); out.alpha_composite(layer)
    return out

def main():
    neo = json.load(open(os.path.join(ROOT, 'nhan-vat', 'dau-neo.json')))
    than = np.array(Image.open(os.path.join(ROOT, 'nhan-vat', 'than.png')))[..., 3] > 0
    head_alpha = np.array(Image.open(os.path.join(ROOT, 'nhan-vat', 'dau-nau.png')))[..., 3] > 0
    for (sid, name, ear, scale, off), raw in zip(STYLES, hair_cells()):
        hair = mute(drop_ear(raw, ear, sid in PINK_HAIR, sid in TIGHT))
        out = Image.new('RGBA', (6 * CW, 8 * (CH + PAD)))
        for key, anchor in neo.items():
            fr, fc = map(int, key.split(','))
            y, x = fr * (CH + PAD), fc * CW
            body = than[y:y + CH + PAD, x:x + CW]
            layer = place(hair, ear, scale, off, anchor, POSES.get((fr, fc)), body)
            if (fr, fc) == PRONE:
                layer = cover_face(layer, hair, ear, scale, off, anchor, POSES[PRONE], body, head_alpha[y:y + CH + PAD, x:x + CW])
            out.paste(layer, (x, y))
        out.save(os.path.join(ROOT, 'nhan-vat', f'toc-{sid}.png'), optimize=True)
        print(sid, name, 'scale %.2f' % scale, 'lệch', off)

if __name__ == '__main__':
    main()
