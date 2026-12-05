#!/usr/bin/env python3
"""Thay đầu trọc cũ trong troc-sheet.png bằng 1 đầu từ assets/mat-nghieng.png.

Chạy: python3 tools/cat_dau.py   (rồi chạy tools/cat_toc.py để ráp tóc)
Vào:  assets/nhan-vat/troc-sheet.png, assets/dau.png (lưới 9 cột x 4 hàng, đầu nhìn 3/4 sang phải)
Ra:   assets/nhan-vat/dau-sheet.png (thân cũ + đầu mới), assets/nhan-vat/dau-neo.json (mỗi khung: tâm sọ x, đỉnh y, rộng sọ, tai x, tai y)
Chọn đầu: HEAD = (hàng, cột). Khung lộn ngược (SKIP) giữ đầu cũ vì chưa xoay đầu mới.
"""
import os, json, importlib.util
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.join(HERE, '..', 'assets')
def load(name):
    sp = importlib.util.spec_from_file_location(name, os.path.join(HERE, name + '.py'))
    m = importlib.util.module_from_spec(sp); sp.loader.exec_module(m); return m
T = load('cat_toc'); CW, CH = T.CW, T.CH

HEAD = (0, 7)
HEAD_SC = .37                     # cỡ đầu mới so với ảnh gốc (đầu trọc cũ ứng với .45; thu nhỏ ~18% cho vừa thân, 05/12/2026)
SKULL_FRAC = .88                  # sọ (không tính tai) chiếm bấy nhiêu bề ngang ảnh đầu

def clean_specks(tile, min_px=25):
    """Xoá mảnh rời nhỏ (nét đen/hồng sót của đầu cũ)."""
    from scipy import ndimage
    q = np.array(tile); m = q[..., 3] > 0
    lab, n = ndimage.label(m, structure=np.ones((3, 3)))
    if n:
        sizes = ndimage.sum(m, lab, range(1, n + 1))
        for i, sz in enumerate(sizes, 1):
            if sz < min_px: q[lab == i] = 0
    return Image.fromarray(q)

def main():
    faces = T.cnv.key(os.path.join(ROOT, 'dau.png'))
    head = T.clean(dict(T.hair_cells(faces, 4, 9))[HEAD])
    head = T.mute(head)
    hw, hh = head.shape[1], head.shape[0]
    ear = T.ear_of(head)                                  # tai trong ảnh đầu
    ear = (min(ear[0], hw * .25), ear[1])
    chin = np.where(head[..., 3] > 0)[0].max()               # hàng cuối của đầu (cằm) trong ảnh đầu
    sk_l = hw * (1 - SKULL_FRAC)                          # mép trái sọ
    sheet = Image.open(os.path.join(ROOT, 'nhan-vat', 'troc-sheet.png')).convert('RGBA')
    arr = np.array(sheet); out = sheet.copy(); anchors = {}
    for fr in range(8):
        for fc in range(6):
            a = arr[fr * CH:(fr + 1) * CH, fc * CW:(fc + 1) * CW]
            al = a[..., 3] > 0
            if not al.any() or (fr, fc) in T.SKIP: continue
            cx, top, w = T.head_box(al)
            s = HEAD_SC * w / 66
            im = Image.fromarray(head).resize((round(hw * s), round(hh * s)), Image.BOX)
            q = np.array(im); q[..., 3] = np.where(q[..., 3] > 110, 255, 0); im = Image.fromarray(q)
            # xoá đầu cũ: elip quanh đầu
            yy, xx = np.mgrid[0:CH, 0:CW]
            e = ((xx - cx - 3) / (w / 2 + 11)) ** 2 + ((yy - (top + w * .5)) / (w * .5 + 2)) ** 2 < 1
            if fr <= 1:                                   # đứng/chạy: tay không ở ngang cằm nên xoá cả góc dưới (hết nét đen thừa cạnh cằm)
                e |= (abs(xx - cx - 3) < w / 2 + 11) & (yy >= top + w * .5) & (yy < top + w * .93)
            e &= yy < top + w * .93                       # chỉ xoá phần đầu cũ phía trên cằm, giữ vai và tay (trước đây xoá lẹm cả vai)
            a2 = a.copy(); a2[e] = 0
            # bỏ nét đen mảnh (vết cổ/tóc cũ) quanh chỗ cằm: pixel tối mà quanh nó có ít hơn 5/8 ô đặc thì xoá
            from scipy import ndimage as ndi
            op = (a2[..., 3] > 0).astype(int)
            nb = ndi.convolve(op, np.ones((3, 3), int), mode='constant') - op
            lum = a2[..., :3] @ np.array([.299, .587, .114])
            band = (yy >= top + w * .85) & (yy < top + w * 1.15)
            a2[band & (op > 0) & (lum < 80) & (nb < 5)] = 0
            tile = Image.fromarray(a2)
            px = round(cx - (sk_l + (hw - sk_l) / 2) * s)
            # kéo đầu về phía thân: tâm cả đầu (gồm tai) không được lệch ra sau thân quá ~2 px (05/12/2026)
            ys_, xs_ = np.where(np.array(im)[..., 3] > 0)
            hc = px + (xs_.min() + xs_.max()) / 2
            y0 = int(top + w); cols = al[y0 + 2:y0 + 24].sum(0)
            tc = (cols * np.arange(CW)).sum() / max(1, cols.sum())
            dx = int(min(max(round(tc - 2 - hc), 0), 9)); px += dx
            py = round(top + w * 1.07 - chin * s)        # hạ đầu xuống để cằm giữ đúng chỗ cằm cũ, không hở cổ
            tile.alpha_composite(im, (px, py)) if px >= 0 and py >= 0 else tile.paste(im, (px, py), im)
            tile = clean_specks(tile)
            out.paste(tile, (fc * CW, fr * CH))
            anchors[f'{fr},{fc}'] = [px + ear[0] * s, py + ear[1] * s, s / HEAD_SC]
    out.save(os.path.join(ROOT, 'nhan-vat', 'dau-sheet.png'))
    json.dump(anchors, open(os.path.join(ROOT, 'nhan-vat', 'dau-neo.json'), 'w'))
    print('xong', len(anchors), 'khung')

if __name__ == '__main__':
    main()
