"""Bước C2: tạo nhóm khung CHẠY (8 khung) bằng cách co giãn nhẹ đoạn chân (đỉnh giữ nguyên) + biến dạng mềm tay (không cắt rời) trên ảnh thân C1.
Ra: assets/nhan-vat/goc-run-<nam|nu>.png (+ .cao) -> chạy tiếp tools/cat_than.py.
Toạ độ vùng đo trên ảnh crop của từng nhân vật (gốc crop = (X0, 180) trong goc-than.png)."""
import os, math
import numpy as np
import cv2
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
LEG_SQ, STRIDE, BOB, ARM_AMP = 0.32, 22, 12, 16   # biên độ (px ảnh gốc ~660 cao): chân nhấc co 32%, đáy chân lệch 22 px, thân nhún 12 px, tay đưa lên xuống 16 px
OV = 8                                              # chân/tay chồng lên thân OV px, mép nhoè dần để KHÔNG còn vết cắt


def part(img, poly=None, box=None, ov=0):
    """Tách 1 bộ phận. Trả (lớp bộ phận, mask cắt khỏi thân). ov>0: lớp bộ phận lấn lên trên mép box ov px, nhoè dần
    (thân KHÔNG bị cắt ở vùng lấn nên chỗ nối luôn đặc, không còn khe)."""
    m = Image.new('L', img.size, 0); d = ImageDraw.Draw(m)
    if poly: d.polygon(poly, fill=255)
    else: d.rectangle(box, fill=255)
    lm = np.asarray(m).astype(float)
    if ov and box:
        x0, y0, x1, y1 = box
        for k in range(1, ov + 1):               # hàng cách mép trên k px: độ đặc giảm dần về 0
            lm[max(0, y0 - k):y0 - k + 1, x0:x1 + 1] = 255 * (1 - k / (ov + 1))
    a = img.copy(); a.putalpha(Image.fromarray((np.asarray(img.getchannel('A')).astype(float) * lm / 255).astype(np.uint8)))
    return a, m


def cut(img, mask):                 # xoá vùng mask khỏi ảnh
    a = np.asarray(img.getchannel('A')).astype(int) * (255 - np.asarray(mask)) // 255
    o = img.copy(); o.putalpha(Image.fromarray(a.astype(np.uint8))); return o


def stretch(layer, top, sy=1.0, dy=0.0, shear=0.0, hband=130.0):
    """Co giãn theo chiều dọc, giữ nguyên đỉnh (top) để không hở mối nối; shear = độ lệch ngang ở đáy đoạn."""
    f = top - (top + dy) / sy
    return layer.transform(layer.size, Image.AFFINE, (1, -shear / hband, shear * top / hband, 0, 1 / sy, f), resample=Image.BICUBIC)


def warp_arms(img, boxes, y_end, margin=14):
    """Đưa tay lên/xuống bằng BIẾN DẠNG MỀM (không cắt rời nên không thể hở/vết cắt).
    boxes: [((x0, y0, x1), độ dời px, dương = xuống)]. Độ dời lớn nhất ở giữa cánh tay, về 0 ở vai (y0) và ở y_end (trên đường cắt chân)."""
    a = np.asarray(img).astype(np.float32); a[..., :3] *= a[..., 3:4] / 255.0       # nhân trước alpha: tránh viền
    H, W = a.shape[:2]; yy, xx = np.mgrid[0:H, 0:W].astype(np.float32); d = np.zeros((H, W), np.float32)
    for (x0, y0, x1), amp in boxes:
        wy = np.sin(np.clip((yy - y0) / (y_end - y0), 0, 1) * np.pi)
        dx = np.maximum(np.maximum(x0 - xx, xx - x1), 0)
        wx = np.where(dx < margin, 0.5 + 0.5 * np.cos(np.pi * dx / margin), 0)
        d += amp * wy * wx
    out = cv2.remap(a, xx, yy - d, cv2.INTER_CUBIC, borderMode=cv2.BORDER_CONSTANT, borderValue=0)
    al = np.clip(out[..., 3:4], 0, 255); out[..., :3] = out[..., :3] * 255.0 / np.maximum(al, 1)
    return Image.fromarray(np.clip(out, 0, 255).astype(np.uint8), 'RGBA')


def build(g):
    c = CFG[g]
    full = ct.key_out(Image.open(os.path.join(D, 'goc-than.png')))
    fig = full.crop((c['x0'], Y0, c['x1'], Y1)); W, H = fig.size
    legL, mLL = part(fig, box=(c['legL'], c['legY'], c['legSplit'], H), ov=OV); legR, mLR = part(fig, box=(c['legSplit'], c['legY'], c['legR'], H), ov=OV)
    base = fig
    for m in (mLL, mLR): base = cut(base, m)                  # chỉ cắt chân; tay nằm liền trong thân
    A = np.asarray(fig.getchannel('A')) > 40; ys = np.where(A.any(axis=1))[0]; cao = ys.max() - ys.min() + 1
    bb = lambda poly: (min(p[0] for p in poly), min(p[1] for p in poly), max(p[0] for p in poly))
    bN, bF = bb(c['armN']), bb(c['armF'])
    GAP = 70; sheet = Image.new('RGB', (N * (W + GAP) + GAP, H + 120), (10, 255, 10))
    for i in range(N):
        ph = 2 * math.pi * i / N; s, co = math.sin(ph), math.cos(ph)
        # thân nhún lên `up` (âm = lên). Đỉnh chân đi theo thân; bàn chân chạm đất đứng im, chân nhấc co lên LEG_SQ*chiều dài chân
        up = -BOB * co * co
        Ly = H - c['legY']                                  # chiều dài đoạn chân (px)
        def legscale(lift):                                 # lift: độ nhấc bàn chân (px, dương = lên)
            return (Ly - up - lift) / Ly
        liftL, liftR = LEG_SQ * Ly * max(0, co), LEG_SQ * Ly * max(0, -co)
        f = Image.new('RGBA', (W, H + 80), (0, 0, 0, 0))
        f.alpha_composite(stretch(legR, c['legY'], legscale(liftR), up, -STRIDE * s), (0, 40))
        f.alpha_composite(stretch(legL, c['legY'], legscale(liftL), up, STRIDE * s), (0, 40))
        bw = warp_arms(base, [(bN, ARM_AMP * s), (bF, -ARM_AMP * s)], c['legY'] - 10)   # tay đưa lên/xuống, liền mạch với thân
        f.alpha_composite(stretch(bw, 0, 1, up), (0, 40))
        bg = Image.new('RGBA', f.size, (10, 255, 10, 255)); bg.alpha_composite(f)
        sheet.paste(bg.convert('RGB'), (GAP + i * (W + GAP), 40))
    sheet.save(os.path.join(D, f'goc-run-{g}.png'))
    open(os.path.join(D, f'goc-run-{g}.cao'), 'w').write(str(cao))
    print(g, 'ok, cao =', cao)


if __name__ == '__main__':
    for g in ('nam', 'nu'): build(g)
