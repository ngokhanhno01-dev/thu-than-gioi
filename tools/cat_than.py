"""Bước C2: ghép các nhóm khung hoạt hình thành sheet thân chung theo lưới.
Vào : assets/nhan-vat/goc-<hành động>-<nam|nu>.png  (các khung xếp THÀNH 1 HÀNG NGANG, nền xanh lá hoặc hồng, cùng đường chân)
      hành động: idle(2) run(8) atk(3) guard(2) hurt(2) death(3) roll(4). Thiếu nhóm nào thì dùng tạm khung đứng (C1).
Ra  : assets/nhan-vat/than-nam.png, than-nu.png (lưới 8 cột x 7 hàng, ô 96x140, neo giữa thân x=48, đáy chân y=138)
      assets/nhan-vat/mau-luoi.png (khuôn trống đánh số ô, làm chuẩn cho mọi lớp đồ sau này)
Chạy: python3 tools/cat_than.py [--cao roll=520]   (--cao: chiều cao px ảnh gốc của người đứng thẳng, nếu nhóm không có khung nào đứng thẳng)
"""
import os, sys
import numpy as np
from PIL import Image, ImageDraw

D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets', 'nhan-vat')
ACTIONS = [('idle', 2), ('run', 8), ('atk', 3), ('guard', 2), ('hurt', 2), ('death', 3), ('roll', 4)]
CW, CH, AX, AY, COLS = 96, 140, 48, 138, 8
H_STAND = 128                       # người đứng thẳng cao 128 px trong ô


def key_out(im):                    # nền xanh lá hoặc hồng -> trong suốt, khử viền
    a = np.asarray(im.convert('RGB')).astype(float)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    bad = np.maximum(g - np.maximum(r, b), np.minimum(r, b) - g)
    alpha = 1 - np.clip((bad - 25) / 55, 0, 1)
    g2 = np.minimum(g, np.maximum(r, b))
    return Image.fromarray(np.dstack([r, g2, b, alpha * 255]).astype(np.uint8), 'RGBA')


def runs(flags, gap=6):             # các đoạn liên tiếp True, nối đoạn cách nhau < gap
    out, s = [], None
    for i, v in enumerate(list(flags) + [False]):
        if v and s is None: s = i
        if not v and s is not None: out.append([s, i - 1]); s = None
    merged = []
    for r in out:
        if merged and r[0] - merged[-1][1] < gap: merged[-1][1] = r[1]
        else: merged.append(r)
    return [r for r in merged if r[1] - r[0] > 12]


def frames_of(img, n, name):        # -> [(ảnh khung cắt sát, đáy y trong ảnh gốc, x neo trong khung)]
    A = np.asarray(img.getchannel('A')) > 40
    segs = runs(A.any(axis=0))
    if len(segs) != n:
        xs = np.where(A.any(axis=0))[0]; x0, x1 = xs.min(), xs.max() + 1
        print(f'  ! {name}: tìm thấy {len(segs)} khung, cần {n} -> chia đều theo bề ngang')
        w = (x1 - x0) / n; segs = [[round(x0 + i * w), round(x0 + (i + 1) * w) - 1] for i in range(n)]
    out = []
    for s0, s1 in segs:
        sub = A[:, s0:s1 + 1]; ys = np.where(sub.any(axis=1))[0]; xs = np.where(sub.any(axis=0))[0]
        if len(ys) == 0: raise SystemExit(f'{name}: khung trống')
        y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min() + s0, xs.max() + 1 + s0
        top = A[y0:y0 + max(1, int((y1 - y0) * 0.4)), x0:x1]; tx = np.where(top.any(axis=0))[0]   # neo = giữa đầu
        out.append((img.crop((x0, y0, x1, y1)), y1, (tx.min() + tx.max()) / 2))
    return out


def place(frames, cao):
    G = max(f[1] for f in frames)   # đường chân chung của cả nhóm (giữ nguyên độ nảy)
    h = cao or max(f[0].height for f in frames)
    sc = H_STAND / h
    cells = []
    for im, bot, ax in frames:
        im2 = im.resize((max(1, round(im.width * sc)), max(1, round(im.height * sc))), Image.LANCZOS)
        cell = Image.new('RGBA', (CW, CH), (0, 0, 0, 0))
        x, y = round(AX - ax * sc), round(AY - im2.height - (G - bot) * sc)
        if x < 0 or y < 0 or x + im2.width > CW: print(f'  ! khung rộng/cao quá ô ({im2.width}x{im2.height}), bị cắt')
        cell.paste(im2, (x, y), im2); cells.append(cell)
    return cells


def c1_idle(i):                     # khung đứng C1 (goc-than.png: trái nam, phải nữ) dùng làm khung tạm
    full = key_out(Image.open(os.path.join(D, 'goc-than.png')))
    p = full.crop((0, 0, 780, full.height) if i == 0 else (780, 0, full.width, full.height))
    return frames_of(p, 1, 'C1')


def main():
    cao = {}
    if '--cao' in sys.argv:
        for kv in sys.argv[sys.argv.index('--cao') + 1:]:
            if '=' in kv: k, v = kv.split('='); cao[k] = float(v)
    for gi, g in enumerate(('nam', 'nu')):
        sheet = Image.new('RGBA', (COLS * CW, len(ACTIONS) * CH), (0, 0, 0, 0)); real = []
        base = place(c1_idle(gi), None)[0]
        for ri, (act, n) in enumerate(ACTIONS):
            path = os.path.join(D, f'goc-{act}-{g}.png')
            if os.path.exists(path):
                cf = path[:-4] + '.cao'            # file .cao (nếu có): chiều cao px ảnh gốc của người đứng thẳng, do tool rig ghi
                ch = float(open(cf).read()) if os.path.exists(cf) else None
                cells = place(frames_of(key_out(Image.open(path)), n, f'{act}-{g}'), cao.get(act) or ch); real.append(act)
            else: cells = [base] * n
            for ci, c in enumerate(cells): sheet.paste(c, (ci * CW, ri * CH))
        sheet.save(os.path.join(D, f'than-{g}.png'))
        print(f'than-{g}.png: hành động đã vẽ thật = {real or "chưa có (dùng khung đứng tạm)"}')
    t = Image.new('RGB', (COLS * CW, len(ACTIONS) * CH), (238, 238, 232)); d = ImageDraw.Draw(t)   # khuôn lưới trống
    for ri, (act, n) in enumerate(ACTIONS):
        for ci in range(COLS):
            x, y = ci * CW, ri * CH
            if ci >= n: d.rectangle([x, y, x + CW - 1, y + CH - 1], fill=(214, 214, 208))
            d.rectangle([x, y, x + CW - 1, y + CH - 1], outline=(150, 150, 140))
            if ci < n:
                d.line([x, y + AY, x + CW, y + AY], fill=(200, 80, 80))                          # đường chân
                d.line([x + AX, y + AY - 10, x + AX, y + AY + 3], fill=(200, 80, 80))             # neo giữa thân
                d.line([x, y + AY - H_STAND, x + CW, y + AY - H_STAND], fill=(80, 140, 200))      # đỉnh đầu khi đứng
                d.text((x + 3, y + 3), f'{act} {ci + 1}', fill=(60, 60, 60))
    t.save(os.path.join(D, 'mau-luoi.png'))
    print('mau-luoi.png: xong')


if __name__ == '__main__':
    main()
