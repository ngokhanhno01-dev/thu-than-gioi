"""Bước C2: tạo nhóm khung CHẠY (8 khung) bằng cách cắt rời tay/chân từ ảnh thân C1 rồi lắc quanh khớp.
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


def part(img, poly=None, box=None):
    m = Image.new('L', img.size, 0); d = ImageDraw.Draw(m)
    if poly: d.polygon(poly, fill=255)
    else: d.rectangle(box, fill=255)
    a = img.copy(); a.putalpha(Image.fromarray((np.asarray(img.getchannel('A')).astype(int) * np.asarray(m) // 255).astype(np.uint8)))
    return a, m


def cut(img, mask):                 # xoá vùng mask khỏi ảnh
    a = np.asarray(img.getchannel('A')).astype(int) * (255 - np.asarray(mask)) // 255
    o = img.copy(); o.putalpha(Image.fromarray(a.astype(np.uint8))); return o


def rot(layer, ang, piv, dx=0, dy=0):
    r = layer.rotate(ang, resample=Image.BICUBIC, center=piv)
    return r.transform(r.size, Image.AFFINE, (1, 0, -dx, 0, 1, -dy), resample=Image.BICUBIC)


def build(g):
    c = CFG[g]
    full = ct.key_out(Image.open(os.path.join(D, 'goc-than.png')))
    fig = full.crop((c['x0'], Y0, c['x1'], Y1)); W, H = fig.size
    armN, mN = part(fig, poly=c['armN']); armF, mF = part(fig, poly=c['armF'])
    legL, mLL = part(fig, box=(c['legL'], c['legY'], c['legSplit'], H)); legR, mLR = part(fig, box=(c['legSplit'], c['legY'], c['legR'], H))
    base = fig
    for m in (mN, mLL, mLR): base = cut(base, m)       # tay xa giữ nguyên trong thân (tránh hở), chỉ lắc nhẹ phía trên
    A = np.asarray(fig.getchannel('A')) > 40; ys = np.where(A.any(axis=1))[0]; cao = ys.max() - ys.min() + 1
    GAP = 70; sheet = Image.new('RGB', (N * (W + GAP) + GAP, H + 120), (10, 255, 10))
    for i in range(N):
        ph = 2 * math.pi * i / N; s, co = math.sin(ph), math.cos(ph)
        liftN, liftF = 12 * max(0, co), 12 * max(0, -co)
        up = -5 * co * co                                   # thân nhún
        f = Image.new('RGBA', (W, H + 80), (0, 0, 0, 0))
        f.alpha_composite(rot(armF, -6 * s, c['pivF']).convert('RGBA'), (0, 40))                               # tay xa: dưới thân (lắc nhẹ)
        f.alpha_composite(rot(legR, -13 * s, c['pivLF'], 0, -liftF), (0, 40))
        f.alpha_composite(rot(legL, 13 * s, c['pivLN'], 0, -liftN), (0, 40))
        f.alpha_composite(rot(base, 0, (0, 0), 0, up), (0, 40))
        f.alpha_composite(rot(armF, -6 * s, c['pivF'], 0, up).convert('RGBA'), (0, 40)) if False else None
        f.alpha_composite(rot(armN, 9 * s, c['pivN'], 0, up * 0.5), (0, 40))                                   # tay gần: trên thân
        bg = Image.new('RGBA', f.size, (10, 255, 10, 255)); bg.alpha_composite(f)
        sheet.paste(bg.convert('RGB'), (GAP + i * (W + GAP), 40))
    sheet.save(os.path.join(D, f'goc-run-{g}.png'))
    open(os.path.join(D, f'goc-run-{g}.cao'), 'w').write(str(cao))
    print(g, 'ok, cao =', cao)


if __name__ == '__main__':
    for g in ('nam', 'nu'): build(g)
