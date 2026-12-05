#!/usr/bin/env python3
"""Tách nhân vật thành LỚP: thân không đầu (than.png) + các sheet đầu riêng (dau-<id>.png), game ráp lúc chạy.

Chạy: python3 tools/cat_dau.py   (rồi chạy tools/cat_toc.py để căn tóc)
Vào:  assets/nhan-vat/troc-sheet.png, assets/dau.png (lưới 9 cột x 4 hàng, đầu nhìn 3/4 sang phải)
Ra:   than.png, dau-<id>.png (mỗi đầu 1 sheet, ô 176x160 cùng lưới thân), dau-neo.json (mỗi khung: tâm sọ x, đỉnh y, rộng sọ, tai x, tai y)
Thêm đầu mới = thêm 1 dòng vào HEADS. Khung lăn / nằm: đầu và tóc XOAY theo T.POSES.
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

HEAD_SC = .37                     # cỡ đầu mới so với ảnh gốc (đầu trọc cũ ứng với .45; thu nhỏ ~18% cho vừa thân, 05/12/2026)
HEAD_K = 64 / 66                  # MỌI khung dùng chung 1 cỡ đầu (bằng khung đứng); trước đây theo từng khung nên đánh/đỡ bị to đầu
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

# Các đầu cho người chơi chọn lúc tạo nhân vật: (id, tên, (hàng, cột) trong dau.png). Đầu đầu tiên là mặc định.
HEADS = [('nau', 'Mắt nâu', (0, 7)), ('xam', 'Mắt xám', (2, 0)), ('lam', 'Mắt xanh dương', (0, 8)), ('luc', 'Mắt xanh lá', (1, 7))]
PAD = T.PAD

# Khung lộn / nằm: đa giác bao PHẦN THÂN cần giữ (toạ độ ô 144, đo tay trên troc-sheet.png); ngoài đa giác là đầu cũ -> xoá.
BODY_KEEP = {
    (7, 1): [(40,132),(40,117),(45,116),(45,98),(54,91),(69,91),(75,94),(79,102),(88,113),(94,124),(100,127),(100,136),(40,136)],
    (7, 2): [(42,96),(42,79),(54,73),(61,75),(71,79),(72,65),(84,57),(96,59),(96,66),(87,70),(85,78),(91,80),(93,98),(88,106),(98,108),(100,117),(92,120),(100,123),(109,129),(108,136),(96,136),(85,132),(69,124),(60,116),(57,100),(51,92),(47,96)],
    (7, 3): [(48,79),(56,71),(64,71),(65,82),(76,87),(74,74),(86,65),(98,67),(100,75),(94,79),(97,100),(94,106),(92,119),(86,120),(84,130),(81,133),(60,132),(49,119)],
    (7, 4): [(43,107),(50,100),(51,94),(58,89),(69,90),(75,98),(82,104),(90,117),(95,124),(102,128),(102,136),(79,136),(76,133),(55,134),(54,123),(45,119)],
    (6, 4): [(87,100),(98,100),(114,103),(130,106),(138,121),(143,128),(142,136),(114,136),(88,136),(79,134),(85,121),(89,109)],
}

def erase_ball(a, key):
    from PIL import ImageDraw
    m = Image.new('L', (CW, CH)); ImageDraw.Draw(m).polygon(BODY_KEEP[key], fill=255)
    from scipy import ndimage as ndi
    out = a.copy(); out[np.array(m) == 0] = 0
    cut = (a[..., 3] > 0) & (out[..., 3] == 0)                       # chỗ vừa cắt khỏi đầu cũ: kẻ lại viền đen cho thân
    out[(out[..., 3] > 0) & ndi.binary_dilation(cut, iterations=2), :3] = (8, 4, 4)
    return np.array(clean_specks(Image.fromarray(out)))

def make_body(arr):
    """Thân KHÔNG đầu cho từng khung: [(hàng, cột, ảnh ô, (cx, top, w), alpha gốc)]. Khung lăn / nằm (POSES) xoá đầu cũ."""
    from scipy import ndimage as ndi
    res = []
    yy, xx = np.mgrid[0:CH, 0:CW]
    for fr in range(8):
        for fc in range(6):
            a = arr[fr * CH:(fr + 1) * CH, fc * CW:(fc + 1) * CW]
            al = a[..., 3] > 0
            if not al.any(): continue
            if (fr, fc) in T.POSES: res.append((fr, fc, Image.fromarray(erase_ball(a, (fr, fc))), None, al)); continue
            cx, top, w = T.head_box(al)
            e = ((xx - cx - 3) / (w / 2 + 11)) ** 2 + ((yy - (top + w * .5)) / (w * .5 + 2)) ** 2 < 1
            if fr <= 1:                                   # đứng/chạy: tay không ở ngang cằm nên xoá cả góc dưới
                e |= (abs(xx - cx - 3) < w / 2 + 11) & (yy >= top + w * .5) & (yy < top + w * 1.04)
            e &= yy < top + w * (1.04 if fr <= 1 else .93)                       # chỉ xoá đầu cũ phía trên cằm, giữ vai và tay
            a2 = a.copy(); a2[e] = 0
            cut = e & al                                  # vai / nắm đấm bị cắt ngang theo đầu cũ: kẻ lại viền trên
            a2[(a2[..., 3] > 0) & ndi.binary_dilation(cut, iterations=2) & (yy >= top + w * .85), :3] = (8, 4, 4)
            op = (a2[..., 3] > 0).astype(int)             # bỏ nét đen mảnh sót quanh cổ
            nb = ndi.convolve(op, np.ones((3, 3), int), mode='constant') - op
            lum = a2[..., :3] @ np.array([.299, .587, .114])
            band = (yy >= top + w * .85) & (yy < top + w * 1.15)
            a2[band & (op > 0) & (lum < 80) & (nb < 5)] = 0
            res.append((fr, fc, clean_specks(Image.fromarray(a2)), (cx, top, w), al))
    return res

def head_cells(faces):
    """Cắt từng đầu của dau.png theo HÌNH đầu (thành phần liên thông), không theo lưới đều: lưới đều cắt mất mép mặt. Trả {(hàng, cột): ảnh}."""
    from scipy import ndimage
    a = faces[..., 3] > 0
    lab, n = ndimage.label(a, structure=np.ones((3, 3)))
    area = ndimage.sum(a, lab, range(1, n + 1)); objs = ndimage.find_objects(lab)
    big = [i for i in range(n) if area[i] > 4000]
    cs = sorted(big, key=lambda i: (objs[i][0].start + objs[i][0].stop) / 2)
    rows = [cs[r * 9:(r + 1) * 9] for r in range(4)]
    out = {}
    for r, row in enumerate(rows):
        for c, i in enumerate(sorted(row, key=lambda i: (objs[i][1].start + objs[i][1].stop) / 2)):
            sl = objs[i]; cell = faces[sl].copy()
            cell[..., 3] = np.where(lab[sl] == i + 1, 255, 0)
            out[(r, c)] = cell
    return out

EAR_FRAC = (.17, .72)             # tai nằm ở bấy nhiêu bề ngang / bề cao ảnh đầu (mọi đầu cùng khuôn)

def faceless(h):
    """Đầu không mắt mũi miệng (cho khung nằm sấp úp mặt): tô da đè lên các nét mặt, giữ tai và viền."""
    from scipy import ndimage as ndi
    yy, xx = np.mgrid[0:h.shape[0], 0:h.shape[1]]; fx, fy = xx / h.shape[1], yy / h.shape[0]
    inner = ndi.binary_erosion(h[..., 3] > 0, iterations=9)
    skin = np.median(h[inner & (fx > .4) & (fx < .7) & (fy > .2) & (fy < .4)][:, :3], 0)
    marks = inner & (fx > .30) & (fy > .40) & (fy < .92) & (np.abs(h[..., :3].astype(int) - skin).sum(2) > 35)
    out = h.copy(); out[ndi.binary_dilation(marks, iterations=3) & inner, :3] = skin
    return out

def make_head(faces, cell, body):
    """Sheet CHỈ có đầu (cùng lưới ô với thân) + neo tóc."""
    head = T.mute(T.clean(head_cells(faces)[cell]))
    # các đầu trong dau.png rộng hẹp khác nhau (142-157 px): đưa về CÙNG cỡ để 1 lớp tóc vừa khít mọi đầu
    head = np.array(Image.fromarray(head).resize((T.HEAD_W, T.HEAD_H), Image.NEAREST))
    hw = head.shape[1]
    ear = (hw * EAR_FRAC[0], head.shape[0] * EAR_FRAC[1])
    chin = np.where(head[..., 3] > 0)[0].max()
    sk_l = hw * (1 - SKULL_FRAC)
    out = Image.new('RGBA', (6 * CW, 8 * (CH + PAD))); anchors = {}
    body_img = {(r, c): tile for r, c, tile, _, _ in body}
    for fr, fc, _, box, al in body:
        pose = T.POSES.get((fr, fc))
        if pose:                                           # khung xoay: dựng đầu thẳng quanh tâm rồi xoay
            s = HEAD_SC * HEAD_K
            px, py = pose[0] - hw * s / 2, pose[1] - head.shape[0] * s / 2
            alpha = np.array(body_img[(fr, fc)])
            full = np.zeros((CH + PAD, CW), bool); full[PAD:] = alpha[..., 3] > 0
            face = faceless(head) if (fr, fc) == T.PRONE else head
            out.paste(T.posed(face, s, px, py + PAD, pose, full), (fc * CW, fr * (CH + PAD)))
            anchors[f'{fr},{fc}'] = [px + ear[0] * s, py + ear[1] * s, s / HEAD_SC]
            continue
        cx, top, w = box
        s = HEAD_SC * HEAD_K
        im = Image.fromarray(head).resize((round(hw * s), round(head.shape[0] * s)), Image.BOX)
        q = np.array(im); q[..., 3] = np.where(q[..., 3] > 110, 255, 0); im = Image.fromarray(q)
        px = round(cx - (sk_l + (hw - sk_l) / 2) * s)
        ys_, xs_ = np.where(q[..., 3] > 0)                # kéo đầu về giữa thân, lệch ra sau tối đa ~2 px
        hc = px + (xs_.min() + xs_.max()) / 2
        y0 = int(top + w); cols = al[y0 + 2:y0 + 24].sum(0)
        tc = (cols * np.arange(CW)).sum() / max(1, cols.sum())
        px += int(min(max(round(tc - 2 - hc), 0), 9))
        py = round(top + w * 1.07 - chin * s)             # cằm khớp chỗ cằm cũ, không hở cổ
        out.alpha_composite(im, (fc * CW + px, fr * (CH + PAD) + PAD + py)) if px >= 0 and py + PAD >= 0 else out.paste(im, (fc * CW + px, fr * (CH + PAD) + PAD + py), im)
        anchors[f'{fr},{fc}'] = [px + ear[0] * s, py + ear[1] * s, s / HEAD_SC]
    return out, anchors

def main():
    faces = T.cnv.key(os.path.join(ROOT, 'dau.png'))
    arr = np.array(Image.open(os.path.join(ROOT, 'nhan-vat', 'troc-sheet.png')).convert('RGBA'))
    body = make_body(arr)
    than = Image.new('RGBA', (6 * CW, 8 * (CH + PAD)))
    for fr, fc, tile, _, _ in body: than.paste(tile, (fc * CW, fr * (CH + PAD) + PAD))
    than.save(os.path.join(ROOT, 'nhan-vat', 'than.png'))
    for k, (hid, name, cell) in enumerate(HEADS):
        sheet, anchors = make_head(faces, cell, body)
        sheet.save(os.path.join(ROOT, 'nhan-vat', f'dau-{hid}.png'))
        if k == 0:                                        # neo đầu mặc định cho cat_toc.py
            json.dump(anchors, open(os.path.join(ROOT, 'nhan-vat', 'dau-neo.json'), 'w'))
        print('đầu', hid, name, len(anchors), 'khung')

if __name__ == '__main__':
    main()
