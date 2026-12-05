"""Bước C2: tạo nhóm khung CHẠY (8 khung) bằng cách co giãn nhẹ đoạn chân/tay (đỉnh giữ nguyên) trên ảnh thân C1.
Ra: assets/nhan-vat/goc-run-<nam|nu>.png (+ .cao) -> chạy tiếp tools/cat_than.py.
Toạ độ vùng đo trên ảnh crop của từng nhân vật (gốc crop = (X0, 180) trong goc-than.png)."""
import os, math
import numpy as np
from PIL import Image, ImageDraw
import cat_than as ct

D = ct.D
CFG = {
    'nam': dict(x0=300, x1=680,
                armN=[(50, 375), (172, 375), (172, 430), (130, 440), (128, 520), (50, 520)], pivN=(142, 392),
                armF=[(292, 395), (365, 395), (365, 520), (292, 520)], pivF=(300, 405),
                legY=540, legSplit=206, pivLN=(150, 538), pivLF=(258, 538), legL=90, legR=320),
    'nu':  dict(x0=880, x1=1260,
                armN=[(70, 370), (165, 370), (165, 440), (150, 455), (140, 545), (70, 545)], pivN=(150, 395),
                armF=[(285, 395), (355, 395), (355, 525), (285, 525)], pivF=(293, 405),
                legY=540, legSplit=206, pivLN=(155, 538), pivLF=(255, 538), legL=110, legR=320),
}
Y0, Y1 = 180, 860
N = 8
LEG_SQ, STRIDE, BOB, ARM_SQ = 0.12, 7, 4, 0.05   # biên độ: chân co 12%, đáy chân lệch 7 px, thân nhún 4 px, tay co giãn 5% (px ảnh gốc ~660 cao)


def part(img, poly=None, box=None):
    m = Image.new('L', img.size, 0); d = ImageDraw.Draw(m)
    if poly: d.polygon(poly, fill=255)
    else: d.rectangle(box, fill=255)
    a = img.copy(); a.putalpha(Image.fromarray((np.asarray(img.getchannel('A')).astype(int) * np.asarray(m) // 255).astype(np.uint8)))
    return a, m


def cut(img, mask):                 # xoá vùng mask khỏi ảnh
    a = np.asarray(img.getchannel('A')).astype(int) * (255 - np.asarray(mask)) // 255
    o = img.copy(); o.putalpha(Image.fromarray(a.astype(np.uint8))); return o


def stretch(layer, top, sy=1.0, dy=0.0, shear=0.0, hband=130.0):
    """Co giãn theo chiều dọc, giữ nguyên đỉnh (top) để không hở mối nối; shear = độ lệch ngang ở đáy đoạn."""
    f = top - (top + dy) / sy
    return layer.transform(layer.size, Image.AFFINE, (1, -shear / hband, shear * top / hband, 0, 1 / sy, f), resample=Image.BICUBIC)


def build(g):
    c = CFG[g]
    full = ct.key_out(Image.open(os.path.join(D, 'goc-than.png')))
    fig = full.crop((c['x0'], Y0, c['x1'], Y1)); W, H = fig.size
    armN, mN = part(fig, poly=c['armN']); armF, mF = part(fig, poly=c['armF'])
    legL, mLL = part(fig, box=(c['legL'], c['legY'], c['legSplit'], H)); legR, mLR = part(fig, box=(c['legSplit'], c['legY'], c['legR'], H))
    base = fig
    for m in (mN, mF, mLL, mLR): base = cut(base, m)
    A = np.asarray(fig.getchannel('A')) > 40; ys = np.where(A.any(axis=1))[0]; cao = ys.max() - ys.min() + 1
    GAP = 70; sheet = Image.new('RGB', (N * (W + GAP) + GAP, H + 120), (10, 255, 10))
    for i in range(N):
        ph = 2 * math.pi * i / N; s, co = math.sin(ph), math.cos(ph)
        # chân nhấc = co ngắn lại (ít thôi), chân chạm đất = nguyên chiều dài; đáy lệch ngang nhẹ theo nhịp bước
        sL, sR = 1 - LEG_SQ * max(0, co), 1 - LEG_SQ * max(0, -co)
        up = -BOB * co * co
        f = Image.new('RGBA', (W, H + 80), (0, 0, 0, 0))
        f.alpha_composite(stretch(legR, c['legY'], sR, 0, -STRIDE * s), (0, 40))
        f.alpha_composite(stretch(legL, c['legY'], sL, 0, STRIDE * s), (0, 40))
        f.alpha_composite(stretch(base, 0, 1, up), (0, 40))
        f.alpha_composite(stretch(armF, c['pivF'][1], 1 - ARM_SQ * s, up), (0, 40))
        f.alpha_composite(stretch(armN, c['pivN'][1], 1 + ARM_SQ * s, up), (0, 40))
        bg = Image.new('RGBA', f.size, (10, 255, 10, 255)); bg.alpha_composite(f)
        sheet.paste(bg.convert('RGB'), (GAP + i * (W + GAP), 40))
    sheet.save(os.path.join(D, f'goc-run-{g}.png'))
    open(os.path.join(D, f'goc-run-{g}.cao'), 'w').write(str(cao))
    print(g, 'ok, cao =', cao)


if __name__ == '__main__':
    for g in ('nam', 'nu'): build(g)
