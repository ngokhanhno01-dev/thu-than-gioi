#!/usr/bin/env python3
"""Cắt nhân vật trọc từ ảnh AI thành sprite sheet cho game.

Chạy: python3 tools/cat_nhan_vat.py   (cần pillow, numpy, scipy)
Vào:  assets/nhan-vat/troc.png       (các động tác; hàng CHẠY trong ảnh này hỏng, không dùng)
      assets/nhan-vat/troc-chay.jpg  (6 khung chạy mới; dùng thân + tay + chân)
      assets/nhan-vat/troc-lan.png   (6 khung lăn)
Ra:   assets/nhan-vat/troc-sheet.png (ô CW x CH, quay mặt PHẢI; neo: hông x = AX, đáy chân y = AY)
"""
import os
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets', 'nhan-vat')
CW, CH, AX, AY, COLS = 176, 144, 88, 136, 6

def key(path):
    """Xóa nền hồng + khử viền hồng. Trả về mảng RGBA."""
    a = np.array(Image.open(path).convert('RGB')).astype(int)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    spill = np.minimum(r, b) - g                       # độ "ám hồng"
    bg = (spill > 110) & (r > 150) & (b > 150)
    near = ndimage.binary_dilation(bg, iterations=3) & ~bg
    bg |= near & (spill > 60)
    fix = ndimage.binary_dilation(bg, iterations=3) & ~bg & (spill > 15)
    a[..., 0][fix] = np.maximum(g[fix], r[fix] - spill[fix])
    a[..., 2][fix] = np.maximum(g[fix], b[fix] - spill[fix])
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    dot = ~bg & (r - g > 40) & (b - g > 25)            # đốm hồng sót bên trong hình
    a[..., 2][dot] = g[dot]
    return np.dstack([a, np.where(bg, 0, 255)]).astype(np.uint8)

def blobs(img, y0, y1, x0, x1, n):
    """n hình lớn nhất trong vùng, xếp trái sang phải."""
    sub = img[y0:y1, x0:x1]
    lab, k = ndimage.label(sub[..., 3] > 0, structure=np.ones((3, 3)))
    size = ndimage.sum(sub[..., 3] > 0, lab, range(1, k + 1))
    ids = sorted(np.argsort(size)[::-1][:n] + 1, key=lambda i: np.where(lab == i)[1].mean())
    out = []
    for i in ids:
        ys, xs = np.where(lab == i)
        c = sub[ys.min():ys.max()+1, xs.min():xs.max()+1].copy()
        c[..., 3][lab[ys.min():ys.max()+1, xs.min():xs.max()+1] != i] = 0
        out.append(c)
    return out

def shorts(c):
    r, g, b, al = (c[..., i].astype(int) for i in range(4))
    return (al > 0) & (abs(r - g) < 18) & (abs(g - b) < 18) & (g > 45) & (g < 115)

def hip_x(c):
    m = shorts(c); m[:int(c.shape[0] * .5)] = False
    return np.where(m)[1].mean() if m.sum() > 20 else c.shape[1] / 2

def cell(c, ax, ay=None):
    out = Image.new('RGBA', (CW, CH))
    out.paste(Image.fromarray(c), (int(round(AX - ax)), AY - (c.shape[0] if ay is None else ay)))
    return out

# ---------------------------------------------------------------- khung chạy
def run_frames(sheet, head):
    img = key(os.path.join(ROOT, 'troc-chay.jpg'))
    top = blobs(img, 200, 600, 0, 896, 3)
    bot = blobs(img, 600, 1020, 0, 896, 3)
    F = [None] + top + bot                              # F[1..6] theo thứ tự đọc trong ảnh
    SC = .327                                           # đưa về đúng cỡ đầu trong troc.png
    CHIN = 203                                          # đỉnh đầu -> cằm (px ảnh chạy)
    BODY = 160                                          # cằm -> đất

    def canvas(f):
        """đặt khung vào nền chung: cằm ở y=CHIN, đáy chân ở y=400, hông ở x=150"""
        c = np.zeros((412, 300, 4), np.uint8)
        x = int(round(150 - hip_x(f))); h = f.shape[0]
        c[400 - h:400, x:x + f.shape[1]] = f
        chin = 400 - h + CHIN
        low = Image.fromarray(c[chin:400]).resize((300, BODY), Image.NEAREST)   # cằm -> đất bằng nhau mọi khung
        out = np.zeros_like(c)
        out[400 - BODY:400] = np.array(low)
        out[400 - BODY - CHIN:400 - BODY] = c[chin - CHIN:chin]
        return out, 400 - BODY

    def piece(i, x0, y0, x1, y1):
        """cắt 1 chân theo toạ độ ảnh gốc"""
        p = img[y0:y1, x0:x1].copy()
        lab, k = ndimage.label(p[..., 3] > 0)
        big = 1 + np.argmax(ndimage.sum(p[..., 3] > 0, lab, range(1, k + 1)))
        p[..., 3][lab != big] = 0
        ys, xs = np.where(p[..., 3] > 0)
        return p[ys.min():ys.max()+1, xs.min():xs.max()+1]

    def tone(p, to_far):
        """đổi sắc da chân: gần (sáng) <-> xa (sẫm)"""
        q = p.copy(); rgb = q[..., :3].astype(float)
        skin = (q[..., 3] > 0) & (rgb[..., 0] > 140) & (rgb[..., 0] - rgb[..., 2] > 35)
        k = np.array([.89, .76, .75])
        rgb[skin] = rgb[skin] * (k if to_far else 1 / k)
        q[..., :3] = np.clip(rgb, 0, 255)
        return q

    def over(dst, p, x, bottom):
        h, w = p.shape[:2]; y = bottom - h
        m = p[..., 3] > 0
        dst[y:bottom, x:x + w][m] = p[m]

    planted = piece(5, 468, 938, 540, 998)              # chân xa: đang trụ (khung 5)
    lifted = piece(5, 355, 920, 425, 978)               # chân gần: co ra sau, đang nhấc (khung 5)

    for p in (planted, lifted):                         # chỉ lấy da chân, quần vẽ lại
        sm = shorts(p); p[..., 3][sm] = 0

    def passing(upper, near_planted):
        """khung hai chân lướt qua nhau: thân của khung `upper` + 1 chân trụ + 1 chân co"""
        c, chin = canvas(F[upper])
        sm = shorts(c); sm[:chin + 45] = False
        waist = int(np.where(sm.sum(1) > 24)[0][0])         # mép trên quần
        sw = np.where(sm[waist:waist + 14])[1]
        mid = int((sw.min() + sw.max()) / 2)
        legs = np.zeros_like(c)
        a = tone(lifted, True) if near_planted else lifted
        b = tone(planted, False) if near_planted else planted
        for p in ((a, b) if near_planted else (b, a)):      # chân xa vẽ trước, chân gần đè lên
            over(legs, p, mid - 48 if p is a else mid - 24, 400 if p is b else 381)
        # quần gọn lại (ảnh chạy chỉ có quần đang xoạc)
        im = Image.fromarray(legs); d = ImageDraw.Draw(im)
        d.polygon([(mid - 34, waist - 4), (mid + 32, waist - 4), (mid + 38, waist + 38), (mid + 8, waist + 42),
                   (mid + 2, waist + 34), (mid - 10, waist + 42), (mid - 40, waist + 36)],
                  fill=(76, 77, 73, 255), outline=(8, 4, 4, 255), width=8)
        legs = np.array(im)
        # thân + tay lấy từ khung `upper`
        rgb = c[..., :3].astype(int)
        skin = (c[..., 3] > 0) & (rgb[..., 0] > 130) & (rgb[..., 0] - rgb[..., 2] > 30)
        skin[waist + 22:] = False
        arm = ndimage.binary_dilation(skin, iterations=9) & ~sm
        xx = np.arange(300)[None, :]
        flare = ndimage.binary_dilation(sm & ((xx < mid - 34) | (xx > mid + 32)), iterations=9)
        flare &= ~ndimage.binary_dilation(skin, iterations=8)   # ống quần xoạc còn sót phía trên
        keep = np.arange(c.shape[0])[:, None] < waist
        low = (np.arange(c.shape[0])[:, None] >= waist) & arm & ((np.arange(300) < mid - 24) | (np.arange(300) > mid + 30))
        m = (c[..., 3] > 0) & (keep | low) & ~flare
        legs[m] = c[m]
        return legs, chin

    # thứ tự 1 vòng chạy: chân GẦN vươn -> chạm đất -> lướt qua -> chân XA chạm đất -> đạp -> lướt qua
    seq = [canvas(F[4]), canvas(F[1]), passing(2, True), canvas(F[2]), canvas(F[5]), passing(1, False)]
    lift = [0, 0, 3, 0, 0, 3]                           # nhấp nhô: lúc lướt qua người cao hơn

    hh, hw = head.shape[:2]
    out = []
    for (c, chin), up in zip(seq, lift):
        c = c.copy()
        c[:chin - 4] = 0                                # bỏ đầu của ảnh chạy
        rgb = c[..., :3].astype(int)
        hand = (c[..., 3] > 0) & (rgb[..., 0] > 130) & (rgb[..., 0] - rgb[..., 2] > 30)
        hand[:chin + 12] = False                        # giữ nắm tay, dọn mẩu cằm thừa phía trước
        stub = np.zeros(hand.shape, bool); stub[:chin + 14, 172:] = True
        c[..., 3][stub & ~ndimage.binary_dilation(hand, iterations=8)] = 0
        im = Image.fromarray(c).convert('RGBa').resize((round(300 * SC), round(412 * SC)), Image.BOX).convert('RGBA')
        s = np.array(im)
        s[..., 3] = np.where(s[..., 3] > 110, 255, 0)
        body = cell(s, 150 * SC, round(400 * SC))
        body = Image.new('RGBA', (CW, CH)) if body is None else body
        cy = AY - round(400 * SC) + round(chin * SC)    # cằm trong ô
        full = Image.new('RGBA', (CW, CH))
        full.paste(body, (0, -up), body)
        h = Image.fromarray(head)
        full.paste(h, (AX - hw // 2 + 1, cy - hh + 2 - up), h)   # đầu giống hệt lúc đứng -> không giật
        a = np.array(full)
        lab, k = ndimage.label(a[..., 3] > 0, structure=np.ones((3, 3)))
        size = ndimage.sum(a[..., 3] > 0, lab, range(1, k + 1))
        a[..., 3][~np.isin(lab, 1 + np.where(size > 40)[0])] = 0     # dọn mẩu rời
        out.append(Image.fromarray(a))
    return out

# ---------------------------------------------------------------- khung lăn
def roll_frames(ref):
    img = key(os.path.join(ROOT, 'troc-lan.png'))
    F = [None] + blobs(img, 0, 510, 0, img.shape[1], 3) + blobs(img, 510, img.shape[0], 0, img.shape[1], 3)
    SC = .267                                           # cùng cỡ đầu với khung đứng
    out = []
    for i in (1, 2, 4, 3, 5, 6):                        # lấy đà -> chúi -> chống tay hất chân -> ngửa -> cuộn -> bật dậy
        c = F[i].copy()
        rgb = c[..., :3].astype(int)
        white = (c[..., 3] > 0) & (rgb[..., 0] > 240) & (rgb[..., 1] > 222) & (rgb[..., 2] > 195)
        if i in (1, 2, 5, 6):                           # bỏ đốm bóng trên đầu (các động tác khác không có)
            lab, k = ndimage.label(white)
            top = min(range(1, k + 1), key=lambda j: np.where(lab == j)[0].min() if (lab == j).sum() > 60 else 10**6)
            spot = ndimage.binary_dilation(lab == top, iterations=5) & (c[..., 3] > 0) & (rgb[..., 0] > 225)
            skin = (c[..., 3] > 0) & (rgb[..., 0] > 230) & (rgb[..., 1] > 170) & (rgb[..., 1] < 210)
            c[..., :3][spot] = np.median(rgb[skin], 0)
        h, w = c.shape[:2]
        im = Image.fromarray(c).convert('RGBa').resize((round(w * SC), round(h * SC)), Image.BOX).convert('RGBA')
        a = np.array(im)
        a[..., 3] = np.where(a[..., 3] > 110, 255, 0)
        out.append(a)
    skin = lambda a: np.median(a[(a[..., 3] > 0) & (a[..., 0] > 200) & (a[..., 0].astype(int) - a[..., 2] > 50) & (a[..., 1] > 150)][:, :3], 0)
    k = skin(ref) / skin(np.concatenate([a.reshape(-1, 1, 4) for a in out]))
    res = []
    for a in out:
        f = a.astype(float)
        m = (f[..., 0] > 120) & (f[..., 0] - f[..., 2] > 30)
        f[..., :3][m] *= k                               # khớp màu da với khung đứng
        res.append(cell(np.clip(f, 0, 255).astype(np.uint8), a.shape[1] / 2))
    return res

def match_skin(frames, ref):
    def med(a):
        a = a.astype(int)
        m = (a[..., 3] > 0) & (a[..., 0] > 180) & (a[..., 0] - a[..., 2] > 40) & (a[..., 1] > 130)
        return np.median(a[m][:, :3], 0)
    k = med(ref) / med(np.concatenate([np.array(f) for f in frames], 1))
    out = []
    for f in frames:
        a = np.array(f).astype(float)
        m = (a[..., 0] > 120) & (a[..., 0] - a[..., 2] > 30)
        a[..., :3][m] *= k
        out.append(Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)))
    return out

def main():
    img = key(os.path.join(ROOT, 'troc.png'))
    idle = blobs(img, 370, 495, 0, 420, 4)
    base = idle[1]
    rows = []
    chin = 67                                           # hàng đầu tiên dưới cằm của khung đứng
    head = base[:chin].copy()
    rows.append(('idle', [cell(base, base.shape[1] / 2)]))
    run = run_frames(img, head)
    ref = base[chin:]
    body_only = match_skin([f.crop((0, AY - 48, CW, CH)) for f in run], ref)
    for f, b in zip(run, body_only):                    # khớp màu da phần thân, giữ nguyên đầu
        a = np.array(f); n = np.array(b)
        top = AY - 44
        a[top:] = n[top - (AY - 48):]
        run[run.index(f)] = Image.fromarray(a)
    rows.append(('run', run))
    for name, box, n in (('atk1', (540, 665, 0, 450), 4), ('atk2', (540, 665, 480, 940), 4),
                         ('guard', (865, 980, 400, 720), 3), ('hurt', (865, 980, 735, 1090), 4)):
        rows.append((name, [cell(c, hip_x(c)) for c in blobs(img, *box, n)]))
    die = blobs(img, 865, 980, 1095, 1536, 5)
    rows.append(('death', [cell(c, hip_x(c) if i < 3 else c.shape[1] / 2) for i, c in enumerate(die)]))
    rows.append(('roll', roll_frames(base)))
    sheet = Image.new('RGBA', (COLS * CW, len(rows) * CH))
    for r, (name, frames) in enumerate(rows):
        for i, f in enumerate(frames[:COLS]):
            sheet.paste(f, (i * CW, r * CH))
        print(r, name, len(frames))
    a = np.array(sheet).astype(float)
    lum = (a[..., :3] @ [.299, .587, .114])[..., None]
    a[..., :3] = (lum + (a[..., :3] - lum) * .88) * .95            # dịu màu theo THIET_KE.md
    Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)).save(os.path.join(ROOT, 'troc-sheet.png'))

if __name__ == '__main__':
    main()
