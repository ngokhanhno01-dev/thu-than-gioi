#!/usr/bin/env python3
"""Cat sprite sheet thu theo luoi deu (KHONG trim sat vat). Xem HUONG-DAN-CAT-ANH.md.

Vi du (chay o goc repo):
  python3 tools/cat_luoi.py --src assets/thu-vung/rung-ram --out assets/thu-game/rung-ram-luoi \
      --cols 4 heorung:4 raptor:4 baoden:4 soixam:4 boss-gaucodai:5 boss-horankiem:5
Moi doi so cuoi la  <ten file khong duoi .png>:<so hang>.
Them --frames-le de ghi them cac frame PNG le <ten>_01.png ...  (mac dinh chi ghi sheet webp + ket-qua.json)
"""
import argparse, json, os
import numpy as np
from PIL import Image

DARK = 50  # pixel toi hon muc nay (max kenh) coi la vach luoi den

def dom(p, kind):
    p = p.astype(int)
    return (p[..., 1] - np.maximum(p[..., 0], p[..., 2])) if kind == 'xanh' else (np.minimum(p[..., 0], p[..., 2]) - p[..., 1])

def ring(cell):
    return np.concatenate([cell[0, :], cell[-1, :], cell[:, 0], cell[:, -1]])

def mode_color(px):
    q = px // 8
    keys, cnt = np.unique(q.reshape(-1, 3), axis=0, return_counts=True)
    k = keys[cnt.argmax()]
    return np.median(px[(q == k).all(axis=1)], axis=0).astype(int)

def sach(a, cw, ch, rows, cols, n):
    """Sau khi lui n px, vong ngoai cung moi frame con vach den khong? tra ve so frame loi"""
    fw, fh = int(cw) - 2 * n, int(ch) - 2 * n
    bad = 0
    for r in range(rows):
        for c in range(cols):
            x0, y0 = round(c * cw) + n, round(r * ch) + n
            cell = a[y0:y0 + fh, x0:x0 + fw]
            for st in (cell[:2, :], cell[-2:, :], cell[:, :2], cell[:, -2:]):
                if (st.max(axis=2) < DARK).mean() > 0.03:
                    bad += 1
                    break
    return bad

def bam_vach(a, cw, ch, rows, cols, M=2):
    """Vach luoi nghieng: tim vach that quanh moi ranh o, tra ve hop trong (l,t,r,b) tung o"""
    dark = a.max(axis=2) < DARK
    H, W = dark.shape
    out = {}
    for r in range(rows):
        for c in range(cols):
            xn0, xn1 = round(c * cw), round((c + 1) * cw)
            yn0, yn1 = round(r * ch), round((r + 1) * ch)
            ym0, ym1 = yn0 + int(ch * .2), yn1 - int(ch * .2)
            xm0, xm1 = xn0 + int(cw * .2), xn1 - int(cw * .2)
            vcol = lambda x: dark[ym0:ym1, max(0, min(W - 1, x))].mean() > 0.6
            hrow = lambda y: dark[max(0, min(H - 1, y)), xm0:xm1].mean() > 0.6
            l = xn0 + 14
            while l > xn0 - 14 and not vcol(l): l -= 1
            l = l + 1 + M if vcol(l) else xn0 + M
            rr = xn1 - 14
            while rr < xn1 + 14 and not vcol(rr): rr += 1
            rr = rr - M if vcol(rr) else xn1 - M
            t = yn0 + 14
            while t > yn0 - 14 and not hrow(t): t -= 1
            t = t + 1 + M if hrow(t) else yn0 + M
            b = yn1 - 14
            while b < yn1 + 14 and not hrow(b): b += 1
            b = b - M if hrow(b) else yn1 - M
            out[(r, c)] = (l, t, rr, b)
    return out

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--src', required=True); ap.add_argument('--out', required=True)
    ap.add_argument('--cols', type=int, required=True)
    ap.add_argument('--tol', type=int, default=20, help='dung sai mau nen quanh mau mau goc (15-25)')
    ap.add_argument('--min-inset', type=int, default=3, help='lui vien toi thieu (px)')
    ap.add_argument('--max-inset', type=int, default=12, help='qua muc nay thi chuyen sang bam vach that')
    ap.add_argument('--frames-le', action='store_true')
    ap.add_argument('files', nargs='+', help='<ten>:<so hang>')
    o = ap.parse_args()
    COLS = o.cols
    res = {}
    for spec in o.files:
        name, rows = spec.rsplit(':', 1); rows = int(rows)
        a = np.asarray(Image.open(f'{o.src}/{name}.png').convert('RGB')).astype(int)
        H, W, _ = a.shape; cw, ch = W / COLS, H / rows
        n = o.min_inset
        while sach(a, cw, ch, rows, COLS, n) > 0 and n < o.max_inset: n += 1
        boxes = None
        if sach(a, cw, ch, rows, COLS, n) > 0:
            n = None; boxes = bam_vach(a, cw, ch, rows, COLS)
            fw = min(b[2] - b[0] for b in boxes.values()); fh = min(b[3] - b[1] for b in boxes.values())
        else:
            fw, fh = int(cw) - 2 * n, int(ch) - 2 * n
        # loai nen (xanh chroma / hong) + nguong do troi, uoc luong tu mau chu dao cua vien tung o
        kind = None; Ds = []
        for r in range(rows):
            for c in range(COLS):
                xx, yy = round(c * cw) + 8, round(r * ch) + 8
                m = mode_color(ring(a[yy:yy + int(ch) - 16, xx:xx + int(cw) - 16]))
                if kind is None: kind = 'xanh' if m[1] > m[0] and m[1] > m[2] else 'hong'
                Ds.append(int(dom(m, kind)))
        T = max(50, int(0.45 * float(np.median(Ds))))
        d = os.path.join(o.out, name); os.makedirs(d, exist_ok=True)
        sheet = Image.new('RGBA', (fw * COLS, fh * rows), (0, 0, 0, 0)); k = 0; bgs = []
        for r in range(rows):
            for c in range(COLS):
                if boxes:
                    l, t, rr, bb = boxes[(r, c)]; x0 = (l + rr) // 2 - fw // 2; y0 = (t + bb) // 2 - fh // 2
                else:
                    x0, y0 = round(c * cw) + n, round(r * ch) + n
                cell = a[y0:y0 + fh, x0:x0 + fw]
                bg = cell[0, 0]                                  # mau o goc tren-trai (sau khi lui vien)
                mc = mode_color(ring(cell))
                if np.abs(bg - mc).max() > o.tol: bg = mc        # goc con nhieu -> lay mau chu dao cua vien
                bgs.append(tuple(int(v) for v in bg))
                isbg = (np.abs(cell - bg).max(axis=2) <= o.tol) | (dom(cell, kind) >= T)
                f = Image.fromarray(np.dstack([cell.astype(np.uint8), np.where(isbg, 0, 255).astype(np.uint8)]), 'RGBA')
                k += 1; sheet.paste(f, (c * fw, r * fh))
                if o.frames_le: f.save(f'{d}/{name}_{k:02d}.png')
        sheet.save(f'{d}/{name}_sheet.webp', lossless=True, quality=100, method=6)
        res[name] = dict(anh=[W, H], luoi=f'{COLS}x{rows}', o=[round(cw, 2), round(ch, 2)],
                         lui=(n if n is not None else 'bam vach that'), frame=[fw, fh], so_frame=k,
                         mau_nen_pho_bien=list(max(set(bgs), key=bgs.count)), loai_nen=kind, nguong_troi=T,
                         frame_sheet=[fw * COLS, fh * rows])
        print(name, res[name])
    json.dump(res, open(f'{o.out}/ket-qua.json', 'w'), indent=1)

if __name__ == '__main__':
    main()
