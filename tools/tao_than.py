"""Bước C2 (thân mới, góc nhìn cao): tạo sheet thân chung từ assets/nhan-vat/goc-than.png.
Vào : goc-than.png = 2 hàng (trên NAM, dưới NỮ) x 4 hướng: trước(nhìn xuống), nghiêng phải (không dùng), sau(nhìn lên), chéo 3/4 trước (quay phải).
Ra  : assets/nhan-vat/than-nam.png, than-nu.png  (lưới 8 cột x 21 hàng, ô 128x144, neo giữa thân x=64, đáy chân y=140)
      21 hàng = 3 hướng (0 xuống, 1 chéo 3/4 quay phải, 2 lên) x 7 hành động (idle 2, run 8, atk 3, guard 2, hurt 2, death 3, roll 4 khung).
      Đã vẽ thật idle, run, atk, guard, hurt, death, roll.
      assets/nhan-vat/mau-luoi.png (khuôn trống đánh số ô cho mọi lớp tóc/đồ sau này).
Cỡ  : người đứng cao 104 px trong ô, game vẽ ở tỉ lệ 0,5 => cao 52 px thế giới.
Chuyển động chạy nước rút làm bằng MỘT phép biến dạng mềm (cv2.remap) trên cả hình: nhún thân, nhấc chân, bước dài, nghiêng người,
đưa tay. Không cắt rời bộ phận nên không có vết cắt/khe hở. Biên độ ở bảng AMP (px ảnh gốc, người cao ~300 px).
GIÁP (mặc lên THÂN): đặt ảnh giáp vào assets/nhan-vat/ tên goc-giap-<ten>-nam.(png|jpg) và goc-giap-<ten>-nu.(png|jpg): 1 hàng 3 mảnh
      theo thứ tự TRƯỚC, 3/4, SAU (nền xanh lá hoặc trong suốt; mảnh là phần thân áo/giáp, không tay, không đầu). Chạy lại tool là có
      assets/nhan-vat/than-nam-<ten>.png, than-nu-<ten>.png (cùng lưới 8x21, cùng neo như than-nam.png). Tool tự đo vùng thân và tự khớp
      (không cần đo tay): giáp thay đúng vùng THÂN trong không gian nguồn, rồi cả hình đi qua cùng MỘT phép biến dạng với thân/tay/chân/đầu.
      Chỉ mặc giáp thì ẩn áo cũ và tay áo, giữ bàn tay, bàn chân.
Chạy: python3 tools/tao_than.py [--xem]   (--xem: ghi thêm /tmp/xem_*.png để kiểm tra bằng mắt)
"""
import os, sys, math, glob
import numpy as np
import cv2
from PIL import Image, ImageDraw

D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets', 'nhan-vat')
CW, CH, AX, AY, COLS = 128, 144, 64, 140, 8
H_CHAR = 104
ACTIONS = [('idle', 2), ('run', 8), ('atk', 3), ('guard', 2), ('hurt', 2), ('death', 3), ('roll', 4)]
REAL_ACTS = ['run', 'atk', 'guard', 'hurt', 'death', 'roll']    # hành động đã vẽ thật (còn lại tạm lặp khung idle)
DIRS = ['xuong', 'cheo', 'len']              # thứ tự hàng
SRC = [0, 3, 2]                              # cột nguồn trong goc-than.png của từng hướng
# 2 chân của hình 3/4 (không ngang hàng): theo giới -> [(x tâm, nửa rộng, r bắt đầu bàn chân)], x tính theo tỉ lệ bề rộng hình cắt sát
FEET34 = [[(0.37, 0.19, 0.865), (0.77, 0.13, 0.815)], [(0.36, 0.18, 0.885), (0.72, 0.13, 0.835)]]
# Biên độ (px ảnh gốc ~300 cao). Chạy nước rút: nhún mạnh, nhấc chân cao, bước dài, người chúi tới.
AMP = dict(LIFT_FB=22, BOB_FB=22, SWAY=8, ARM_Y=26, IDLE_BOB=4, STRIDE34=17, LEAN34=11, ARM_ROT=32)
OV = 0
# Tay tách riêng theo nét khoanh của người dùng (khoanh-tay.png: nhãn 1..7 từ trái sang phải = nam: trước-T, trước-P, ngang, sau-T, sau-P, chéo-T, chéo-P;
# nhãn 8..14 = nữ, cùng thứ tự, vẽ tương tự nét khoanh nam).
# Chỉ tách phần tay/bàn tay (không cắt tại vai); phần trên của tay neo vào vai, phần dưới được kéo ra nên không có khe hở.
ARM_LABELS = {0: [1, 2], 1: [6, 7], 2: [4, 5]}      # hướng -> nhãn khoanh (theo thứ tự trái -> phải trên màn hình)


def key_out(im):                              # nền xanh lá -> trong suốt, khử viền
    a = np.asarray(im.convert('RGB')).astype(float)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    bad = np.maximum(g - np.maximum(r, b), np.minimum(r, b) - g)
    alpha = 1 - np.clip((bad - 25) / 55, 0, 1)
    g2 = np.minimum(g, np.maximum(r, b))
    return Image.fromarray(np.dstack([r, g2, b, alpha * 255]).astype(np.uint8), 'RGBA')


def runs(flags, gap=6, minlen=12):
    out, s = [], None
    for i, v in enumerate(list(flags) + [False]):
        if v and s is None: s = i
        if not v and s is not None: out.append([s, i - 1]); s = None
    merged = []
    for r in out:
        if merged and r[0] - merged[-1][1] < gap: merged[-1][1] = r[1]
        else: merged.append(r)
    return [r for r in merged if r[1] - r[0] >= minlen]


def split_figures(img):                       # -> [[4 khung nam], [4 khung nữ]] (ảnh cắt sát)
    A = np.asarray(img.getchannel('A')) > 40
    rows = runs(A.any(axis=1), gap=20, minlen=60)
    if len(rows) != 2: raise SystemExit(f'cần 2 hàng nhân vật, tìm thấy {len(rows)}')
    out = []
    for r0, r1 in rows:
        sub = A[r0:r1 + 1]; segs = runs(sub.any(axis=0), gap=6, minlen=40)
        if len(segs) != 4: raise SystemExit(f'cần 4 hình mỗi hàng, tìm thấy {len(segs)}')
        fr = []
        for s0, s1 in segs:
            ys = np.where(sub[:, s0:s1 + 1].any(axis=1))[0]
            fr.append((img.crop((s0, r0 + ys.min(), s1 + 1, r0 + ys.max() + 1)), s0, r0 + int(ys.min())))
        out.append(fr)
    return out


def smooth(t):
    t = np.clip(t, 0, 1); return t * t * (3 - 2 * t)


def cosw(x, c, hw, margin):                   # cửa sổ ngang: 1 trong [c-hw, c+hw], mượt về 0 ngoài `margin` px
    dx = np.maximum(np.abs(x - c) - hw, 0)
    return np.where(dx < margin, 0.5 + 0.5 * np.cos(np.pi * dx / margin), 0).astype(np.float32)



# ---- Đầu có tóc (assets/nhan-vat/goc-toc.png): hàng trên NAM, hàng dưới NỮ, cột: trước, sau, 3/4. Thay NGUYÊN lớp đầu của thân (tóc mặc định) ----
HEAD_DROP = 12                                 # hạ đầu tóc xuống chồng lên vai (px ảnh gốc) để không hở giữa cằm và vai
HAIR_COL = {0: 0, 1: 2, 2: 1}                  # hướng thân (0 xuống, 1 chéo 3/4, 2 lên) -> cột trong goc-toc.png


def load_hair():
    im = Image.open(os.path.join(D, 'goc-toc.png')).convert('RGBA')
    a = np.asarray(im).astype(float); r, g, b = a[..., 0], a[..., 1], a[..., 2]
    a[..., 3] *= (g - np.maximum(r, b) < 25)                   # xoá điểm xanh lá sót
    im = Image.fromarray(a.astype(np.uint8), 'RGBA'); A = np.asarray(im.getchannel('A')) > 40
    out = []
    for r0, r1 in runs(A.any(axis=1), gap=20, minlen=60)[:2]:
        sub = A[r0:r1 + 1]; row = []
        for s0, s1 in runs(sub.any(axis=0), gap=6, minlen=40)[:3]:
            ys = np.where(sub[:, s0:s1 + 1].any(axis=1))[0]
            row.append(im.crop((s0, r0 + ys.min(), s1 + 1, r0 + ys.max() + 1)))
        out.append(row)
    return out


def head_metrics(im):
    """Đầu trọc của hình nguồn: (cằm y, tâm x, rộng, đỉnh y) trong toạ độ ảnh cắt sát."""
    a = np.asarray(im.convert('RGBA')).astype(int); al = a[..., 3] > 40
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    sk = ((r > 180) & (g > 130) & (b > 90) & (r > b + 30) & al).astype(np.uint8)
    n, lab_, st, _ = cv2.connectedComponentsWithStats(cv2.dilate(sk, np.ones((9, 9), np.uint8)))
    i = min(range(1, n), key=lambda k: st[k, 1])             # mảng da cao nhất = đầu
    ys, xs = np.where((lab_ == i) & (sk > 0)); chin = ys.max()
    rows = al[:chin + 4]; cols = np.where(rows.any(axis=0))[0]
    return dict(chin=int(chin), cx=(cols.min() + cols.max()) / 2, w=int(cols.max() - cols.min() + 1))


# ---- Giáp thân (assets/nhan-vat/goc-giap-<ten>-<nam|nu>.*): 3 mảnh TRƯỚC, 3/4, SAU -> hướng thân 0, 1, 2 ----
ARMOR_COL = {0: 0, 1: 1, 2: 2}
ARMOR_HEM = 9                                  # đáy giáp thấp hơn đáy vải gốc (px ảnh gốc) để gấu giáp trùm lên đầu chân, không hở


def load_armor(path):
    im = key_out(Image.open(path)); a = np.asarray(im).astype(float); r, g, b = a[..., 0], a[..., 1], a[..., 2]
    a[..., 3] *= (g - np.maximum(r, b) < 25)                   # xoá điểm xanh lá sót (ảnh jpg viền xanh)
    im = Image.fromarray(a.astype(np.uint8), 'RGBA'); A = np.asarray(im.getchannel('A')) > 40
    rows = runs(A.any(axis=1), gap=20, minlen=40)
    if not rows: raise SystemExit(f'{path}: không thấy giáp')
    r0, r1 = max(rows, key=lambda r: r[1] - r[0]); sub = A[r0:r1 + 1]
    segs = runs(sub.any(axis=0), gap=6, minlen=30)
    if len(segs) != 3: raise SystemExit(f'{path}: cần 3 mảnh (trước, 3/4, sau) trên 1 hàng, tìm thấy {len(segs)}')
    out = []
    for s0, s1 in segs:
        ys = np.where(sub[:, s0:s1 + 1].any(axis=1))[0]
        out.append(im.crop((s0, r0 + ys.min(), s1 + 1, r0 + ys.max() + 1)))
    return out


def find_armors():                              # -> {ten: {'nam': path, 'nu': path}}
    res = {}
    for p in sorted(glob.glob(os.path.join(D, 'goc-giap-*-*.*'))):
        n = os.path.splitext(os.path.basename(p))[0][len('goc-giap-'):]; ten, _, gt = n.rpartition('-')
        if gt in ('nam', 'nu') and ten: res.setdefault(ten, {})[gt] = p
    return {t: v for t, v in res.items() if 'nam' in v and 'nu' in v}


class Fig:
    """Một hình nguồn (1 hướng của 1 giới) đã đệm lề + thông tin hình học đo tự động."""
    PAD = 70

    def __init__(self, im, view, masks=None, feet34=None, hair=None, armor=None):
        self.view = view; W, H = im.size; P = self.PAD; self.im_crop = im
        self.W, self.H = W, H
        self.img = Image.new('RGBA', (W + 2 * P, H + 2 * P), (0, 0, 0, 0)); self.img.paste(im, (P, P))
        a = np.asarray(im.getchannel('A')) > 40
        # neo ngang = tâm thân (hàng 55%-85% chiều cao), cố định cho mọi khung để không bị nhích
        rr = a[int(H * .55):int(H * .85)]; xs = np.where(rr.any(axis=0))[0]
        self.cx = P + (xs.min() + xs.max()) / 2
        # chân: dải đáy 8% chiều cao (hình 3/4 có 2 chân lệch cao thấp nên khai báo sẵn ở FEET34)
        strip = a[int(H * .92):]; segs = runs(strip.any(axis=0), gap=4, minlen=6)
        if feet34:
            self.feet = [(P + W * c, W * hw, r0) for c, hw, r0 in feet34]
        else:
            self.feet = [(P + (s0 + s1) / 2, (s1 - s0) / 2 + 6, .865) for s0, s1 in segs] if len(segs) == 2 else [(P + W * .3, W * .16, .865), (P + W * .7, W * .16, .865)]
        self.y0, self.ground = P, P + H          # đỉnh đầu, mặt đất (đáy chân) trong ảnh đệm
        yy, xx = np.mgrid[0:self.img.height, 0:self.img.width].astype(np.float32)
        self.yy, self.xx, self.r = yy, xx, (yy - self.y0) / H     # r: 0 đỉnh đầu .. 1 đáy chân
        a = np.asarray(self.img).astype(np.float32); a[..., :3] *= a[..., 3:4] / 255.0
        self.pm = a                                              # nhân trước alpha
        self.build_arms(masks or [])
        self.hair_scale = None; self.armor_scale = None
        if armor is not None: self.put_armor(im, *armor)          # giáp TRƯỚC tóc: tóc buông (hướng sau) phủ lên giáp
        if hair is not None: self.put_hair(im, *hair)

    def build_arms(self, masks):
        """Tách tay theo vùng khoanh: self.base = thân đã bỏ tay (vá phần hở), self.arm[k] = lớp tay (nhân trước alpha) + hộp bao."""
        P = self.PAD; hh, ww = self.img.height, self.img.width
        alpha = self.pm[..., 3]
        self.arm, hole = [], np.zeros((hh, ww), bool)
        for m in masks:                                          # m: bool (H,W) trong toạ độ ảnh cắt sát
            mm = np.zeros((hh, ww), np.uint8); mm[P:P + self.H, P:P + self.W] = m[:self.H, :self.W].astype(np.uint8)
            mm = cv2.dilate(mm, np.ones((3, 3), np.uint8)) > 0
            mm &= alpha > 8
            rgb0 = np.asarray(self.img).astype(np.float32)[..., :3]
            skin = mm & (rgb0[..., 0] > 150) & (rgb0.mean(axis=2) > 125) & (rgb0[..., 0] > rgb0[..., 2] + 30)
            core = cv2.dilate(skin.astype(np.uint8), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (7, 7))) > 0
            # tách cả tay áo: da + vải sát da (trong 12 px quanh da); vải xa da (gấu áo/váy) ở lại thân
            mm &= cv2.dilate(skin.astype(np.uint8), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (25, 25))) > 0
            ys, xs = np.where(mm)
            if len(xs) == 0: continue
            lay = self.pm * mm[..., None]
            self.arm.append(dict(pm=lay.astype(np.float32), mask=mm, x0=xs.min(), x1=xs.max(), y0=ys.min(), y1=ys.max(), cx=(xs.min() + xs.max()) / 2))
            hole |= mm
        self.arm.sort(key=lambda a: a['cx'])                      # trái -> phải trên màn hình
        base = self.pm.copy()
        if hole.any():
            rgb = np.asarray(self.img).astype(np.float32)[..., :3]
            lum = rgb.mean(axis=2)
            keep = (~hole) & (alpha > 200) & (lum > 45) & (lum < 135)       # chỉ lấy màu vải (bỏ da và nét viền đen)
            wgt = keep.astype(np.float32)
            glob = rgb[keep].mean(axis=0) if keep.any() else np.array([100., 72., 52.])
            fill = np.zeros_like(rgb); done = np.zeros(wgt.shape, bool)
            for sg in (4, 9, 20, 45):                                         # màu vải gần nhất; nếu quá xa thì lấy vùng rộng hơn
                num = cv2.GaussianBlur(rgb * wgt[..., None], (0, 0), sg); den = cv2.GaussianBlur(wgt, (0, 0), sg)
                ok = (den > 0.04) & ~done
                fill[ok] = (num / np.maximum(den, 1e-6)[..., None])[ok]; done |= ok
            fill[~done] = glob
            solid = ((alpha > 40) & ~hole).astype(np.uint8)
            kk = np.ones((95, 3), np.uint8)                                  # đóng THEO CHIỀU DỌC: chỉ vá chỗ có thân ở cả trên lẫn dưới, không vá ra ngoài rìa thân
            closed = cv2.morphologyEx(solid, cv2.MORPH_CLOSE, kk, borderType=cv2.BORDER_CONSTANT, borderValue=0) > 0
            near = cv2.dilate(solid, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (31, 31))) > 0      # chỉ vá chỗ sát phần thân còn lại (không tạo mảng trôi ngoài rìa)
            clip = np.zeros((hh, ww), bool)                        # giới hạn ngang theo bề rộng thân ngay trên và ngay dưới chỗ khoét (nội suy) => không vá ra ngoài rìa thân
            for a in self.arm:
                def ext(r0, r1):
                    sub = solid[max(0, r0):r1, a['x0'] - 8:a['x1'] + 9] > 0; cols = np.where(sub.any(axis=0))[0]
                    return None if len(cols) == 0 else (a['x0'] - 8 + cols.min(), a['x0'] - 8 + cols.max())
                up, dn = ext(a['y0'] - 8, a['y0'] - 1), ext(a['y1'] + 2, a['y1'] + 9)
                for y in range(a['y0'], a['y1'] + 1):
                    t = (y - a['y0']) / max(1, a['y1'] - a['y0'])
                    if up and dn: l, r = up[0] + (dn[0] - up[0]) * t, up[1] + (dn[1] - up[1]) * t
                    elif up or dn: l, r = (up or dn)
                    else: l, r = 0, ww
                    clip[y, int(max(0, l - 1)):int(min(ww, r + 2))] = True
            closed2 = cv2.morphologyEx(solid, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (71, 71)), borderType=cv2.BORDER_CONSTANT, borderValue=0) > 0
            near2 = cv2.dilate(solid, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (75, 75))) > 0
            F = hole & ((closed & near) | (closed2 & near2)) & clip                        # phần thân nằm sau tay: tô màu áo
            F = cv2.morphologyEx(F.astype(np.uint8), cv2.MORPH_OPEN, np.ones((7, 7), np.uint8)) > 0   # bỏ vệt mảnh sót ngoài rìa
            if self.view == 1:                                            # 3/4: tay gần to che sườn trái; giới hạn chỗ vá theo đường sườn áo để không thành mảng vuông
                side = P + self.W * np.interp(self.r, [.55, .68, .78, .86], [.30, .24, .18, .17])
                F &= self.xx >= side
            edge = F & ~cv2.erode((F | (solid > 0)).astype(np.uint8), np.ones((3, 3), np.uint8)).astype(bool)
            # vá THEO HÀNG NGANG: mỗi hàng lấy màu từ điểm vải gần nhất bên trái/phải rồi pha theo khoảng cách => thắc lưng, nếp áo chạy ngang vẫn liền qua chỗ tay vừa dời đi (không tô phẳng một màu)
            # vá bằng inpaint (Telea) từ vải xung quanh (bỏ nét viền đen), rồi kéo dài THẮC LƯNG xuyên qua chỗ khoét theo đường thẳng khớp với đoạn thắc lưng còn thấy
            dark = cv2.dilate((lum < 45).astype(np.uint8), np.ones((5, 5), np.uint8)).astype(bool)
            todo = (F | (dark & hole)).astype(np.uint8) * 255
            rgb8 = np.clip(rgb, 0, 255).astype(np.uint8)
            ring = cv2.dilate(hole.astype(np.uint8), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (41, 41))) > 0
            clo = (solid > 0) & ~dark & ~hole & ring & (lum > 55) & (lum < 135) & ~((rgb[..., 0] - rgb[..., 2]) > 80)
            cm = np.median(rgb[clo], axis=0) if clo.any() else fill[0, 0]      # màu vải nền: trung vị vải sạch (không viền, không thắc lưng)
            rowfill = np.tile(cm, (hh, ww, 1)).astype(np.float32)
            belt = (solid > 0) & ~hole & (lum > 40) & (lum < 92) & (rgb[..., 0] - rgb[..., 1] > 22) & (rgb[..., 0] - rgb[..., 2] > 25)
            for a_ in self.arm:
                x0_, x1_, y0_, y1_ = a_['x0'], a_['x1'], a_['y0'], a_['y1']
                win = np.zeros_like(belt); win[max(0, y0_ - 25):y1_ + 25, max(0, x0_ - 50):x1_ + 50] = True
                by, bx = np.where(belt & win)
                if len(bx) < 25: continue
                co = np.polyfit(bx, by, 1)                                   # y = co0 * x + co1
                th = max(2, int(round(np.median([(belt[:, x] & win[:, x]).sum() for x in np.unique(bx)]))))   # độ dày dải
                xr = int(min(ww - 1, x1_ + 12)); xr = int(bx[np.argmin(np.abs(bx - xr))])        # cột có thắc lưng gần mép phải chỗ khoét: lấy mặt cắt (cả nét viền tối trên/dưới) rồi chép dọc theo đường thẳng
                yr = int(round(co[0] * xr + co[1])); prof = {d: rgb[yr + d, xr] for d in range(-th // 2 - 3, th - th // 2 + 3) if 0 <= yr + d < hh and solid[yr + d, xr] > 0}
                for x in range(x0_ - 2, x1_ + 3):
                    yc = int(round(co[0] * x + co[1]))
                    for d, c_ in prof.items():
                        yy_ = yc + d
                        if 0 <= yy_ < hh and 0 <= x < ww and F[yy_, x]: rowfill[yy_, x] = c_
            F |= False
            fill = rowfill
            col = fill.copy(); col[edge] = (58, 38, 30)             # nét viền tối ở mép ngoài
            base[hole] = 0
            base[F, :3] = col[F]; base[F, 3] = 255
            base[F, :3] *= 1.0                                     # (premult với alpha 255 nên giữ nguyên)
            self.filled = F
        self.base = base

    def put_hair(self, im, sprite, scale=None):
        """Thay NGUYÊN lớp đầu (đầu trọc) bằng đầu có tóc: xoá mọi thứ từ cằm trở lên rồi dán đầu tóc đã thu theo bề rộng đầu gốc.
        Hướng xuống/chéo: đáy đầu tóc khớp cằm. Hướng lên (sau): đỉnh đầu tóc khớp đỉnh đầu (tóc buông phủ gáy). scale=None => tự tính theo bề rộng."""
        P = self.PAD; hm = head_metrics(im)
        s = scale if scale else hm['w'] / sprite.width
        self.hair_scale = s
        a = np.asarray(sprite).astype(np.float32); a[..., :3] *= a[..., 3:4] / 255.0           # nhân trước alpha rồi mới co
        w, h = max(1, round(sprite.width * s)), max(1, round(sprite.height * s))
        sp = cv2.resize(a, (w, h), interpolation=cv2.INTER_AREA)
        base = self.base
        base[:P + hm['chin'] + 4] = 0
        x = int(round(P + hm['cx'] - w / 2))
        y = int(round(P + hm['chin'] + 6 + HEAD_DROP - h)) if self.view != 2 else int(round(P - 6 + HEAD_DROP))
        hh, ww = base.shape[:2]
        x0, y0, x1, y1 = max(0, x), max(0, y), min(ww, x + w), min(hh, y + h)
        sub = sp[y0 - y:y1 - y, x0 - x:x1 - x]
        base[y0:y1, x0:x1] = sub + base[y0:y1, x0:x1] * (1 - sub[..., 3:4] / 255.0)

    def torso_metrics(self, im):
        """Đo vùng THÂN (vải, không tính da tay/chân) của hình nguồn: (hem = hàng đáy vải, cx = tâm ngang ở phần gấu, maxw = bề rộng lớn nhất), toạ độ ảnh cắt sát."""
        P = self.PAD; hm = head_metrics(im); lb = self.part_labels()
        rgb = np.asarray(self.img).astype(int)[..., :3]; al = np.asarray(self.img)[..., 3] > 40
        skin = (rgb[..., 0] > 150) & (rgb[..., 1] > 110) & (rgb[..., 2] > 70) & (rgb[..., 0] > rgb[..., 2] + 30)
        cloth = al & ~skin & (lb == 3)
        rows = []
        for y in range(P + hm['chin'] + 4, P + im.height):
            xs = np.where(cloth[y])[0]
            if len(xs): rows.append((y - P, len(xs), xs.min() - P, xs.max() - P))
        mx = max(r[1] for r in rows); good = [r for r in rows if r[1] > 0.3 * mx]
        low = good[int(len(good) * 0.7):]                                   # 30% hàng thấp nhất = gấu (không dính tay)
        return dict(hem=good[-1][0], cx=float(np.mean([(r[2] + r[3]) / 2 for r in low])), maxw=mx, chin=hm['chin'])

    def put_armor(self, im, sprite, scale=None):
        """Mặc giáp: xoá áo cũ + tay áo (vùng THÂN và TAY), chỉ giữ bàn tay + chân; dán giáp đã thu, đáy giáp ở đáy vải gốc, tâm giáp ở tâm gấu.
        scale=None => tự tính theo bề rộng vải gốc (hướng trước); các hướng khác dùng CÙNG tỉ lệ để nét/viền/thắc lưng đồng đều."""
        P = self.PAD; tm = self.torso_metrics(im)
        s = scale if scale else tm['maxw'] / sprite.width
        self.armor_scale = s
        lb = self.part_labels(); base = self.base
        base[(lb == 3) | (lb == 2)] = 0                                      # bỏ áo cũ + tay áo + chỗ vá
        rgb0 = np.asarray(self.img).astype(np.float32)[..., :3]
        for a in self.arm:                                                   # tay chỉ còn da (bàn tay) + nét viền sát da
            skin = a['mask'] & (rgb0[..., 0] > 150) & (rgb0.mean(axis=2) > 125) & (rgb0[..., 0] > rgb0[..., 2] + 30)
            loose = a['mask'] & (rgb0[..., 0] > 120) & (rgb0[..., 0] > rgb0[..., 2] + 30) & (rgb0.mean(axis=2) > 105)      # da trong bóng: hồng sẫm hơn, lấy nếu dính vào da sáng
            grow = cv2.dilate(skin.astype(np.uint8), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (15, 15))) > 0
            keep = (cv2.dilate((skin | (loose & grow)).astype(np.uint8), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5))) > 0) & a['mask']
            a['pm'] = (self.pm * keep[..., None]).astype(np.float32)
            if skin.sum() < 120: a['pm'][:] = 0                               # tay xa chỉ lộ một vệt da mảnh (hướng 3/4) thì bỏ: khỏi thành mảnh trôi rời thân
        sp = np.asarray(sprite).astype(np.float32); sp[..., :3] *= sp[..., 3:4] / 255.0
        w, h = max(1, round(sprite.width * s)), max(1, round(sprite.height * s))
        sp = cv2.resize(sp, (w, h), interpolation=cv2.INTER_AREA)
        x = int(round(P + tm['cx'] - w / 2)); y = int(round(P + tm['hem'] + ARMOR_HEM - h))
        hh, ww = base.shape[:2]; x0, y0, x1, y1 = max(0, x), max(0, y), min(ww, x + w), min(hh, y + h)
        sub = sp[y0 - y:y1 - y, x0 - x:x1 - x]
        base[y0:y1, x0:x1] = sub + base[y0:y1, x0:x1] * (1 - sub[..., 3:4] / 255.0)

    PART_NAMES = {1: 'dau', 2: 'tay', 3: 'than', 4: 'chan'}
    PART_RGB = {1: (110, 110, 215), 2: (245, 85, 70), 3: (205, 165, 40), 4: (175, 60, 205)}

    def part_labels(self):
        """Phân loại từng điểm ảnh của hình NGUỒN (đầu trọc gốc) thành 1 đầu / 2 tay / 3 thân / 4 chân (0 = trống), trong toạ độ ảnh đệm.
        Mọi lớp đồ (tóc, mũ, giáp, găng, giày) thay đúng vùng của mình TRONG KHÔNG GIAN NGUỒN rồi cả hình mới qua cùng một phép biến dạng => khớp tuyệt đối mọi khung."""
        P = self.PAD; al = self.pm[..., 3] > 40
        lab = np.zeros(al.shape, np.uint8); lab[al] = 3                            # mặc định: thân
        for (c, hw, r0) in self.feet:                                              # chân: dưới hàng bắt đầu bàn chân, trong cửa sổ của chân
            y = int(self.y0 + r0 * self.H)
            lab[y:, int(c - hw):int(c + hw) + 1][al[y:, int(c - hw):int(c + hw) + 1]] = 4
        for a in self.arm:                                                         # tay (da + tay áo, theo nét khoanh)
            lab[a['mask'] & al] = 2
        hm = head_metrics(self.im_crop)
        lab[:P + hm['chin'] + 5][al[:P + hm['chin'] + 5]] = 1                      # đầu: từ cằm trở lên
        return lab

    def arm_key(self, tag):                                       # 'L','R' = tay trái/phải trên màn hình -> chỉ số lớp tay
        if not self.arm: return None
        return 0 if tag == 'L' else len(self.arm) - 1

    def remap(self, src, dx, dy):
        out = cv2.remap(src, self.xx - dx, self.yy - dy, cv2.INTER_CUBIC, borderMode=cv2.BORDER_CONSTANT, borderValue=0)
        return out

    @staticmethod
    def to_img(a):
        al = np.clip(a[..., 3:4], 0, 255); rgb = a[..., :3] * 255.0 / np.maximum(al, 1)
        return Image.fromarray(np.clip(np.dstack([rgb, al]), 0, 255).astype(np.uint8), 'RGBA')

    def fields(self, up, lean, lifts, strides, arm, z=0.0, sh=(0.0, 0.0)):
        """Trường dịch chuyển (nội dung điểm ảnh dời dx, dy). up<0 = thân nhấc lên. z = phóng/thu cả hình quanh bàn chân (lao tới/lùi xa), sh = dời cả hình."""
        r, xx, yy = self.r, self.xx, self.yy
        dy = up * (1 - smooth((r - 0.55) / 0.45))                # nhún: thân dời `up`, về 0 ở mặt đất (gấu áo giãn nhẹ)
        dx = lean * np.clip(1 - r, 0, 1) ** 1.3                  # nghiêng: đầu lệch nhiều, chân đứng im
        for (c, hw, r0), lf, st in zip(self.feet, lifts, strides):   # chỉ bàn chân; gấu áo không bị kéo theo
            wy_f = smooth((r - r0) / 0.06)
            w = cosw(xx, c, hw, 10); dy = dy - lf * w * wy_f; dx = dx + st * w * wy_f
        for (x0, x1, amp, axis) in arm or []:                    # tay: biến dạng mềm trong khung chữ nhật quanh tay
            wy = np.sin(np.clip((r - 0.52) / 0.36, 0, 1) * np.pi)
            w = cosw(xx, (x0 + x1) / 2, (x1 - x0) / 2, 10) * wy
            if axis == 'y': dy = dy + amp * w
            else: dx = dx + amp * w
        if z: dx = dx + (xx - self.cx) * z; dy = dy + (yy - self.ground) * z
        dx = dx + sh[0]; dy = dy + sh[1]
        return dx.astype(np.float32), dy.astype(np.float32)

    def pose(self, kind, i, n):
        """Tư thế. P['arm'] = {tag: (tx, ty, s)}: tay dời (tx, ty) px ảnh gốc và phóng s (phần dưới tay đi theo, phần vai đứng yên => tay giãn ra).
        tag 'L'/'R' = tay trái/phải trên màn hình. Hướng 3/4 (v == 1, quay phải): 'L' là tay gần (tay phải nhân vật), 'R' là tay xa."""
        A = AMP; v = self.view; P = dict(up=0, lean=0, lifts=[0, 0], strides=[0, 0], arm={}, z=0, sh=(0, 0))
        ph = 2 * math.pi * i / n; s, c = math.sin(ph), math.cos(ph)
        if kind == 'idle':
            P['up'] = -A['IDLE_BOB'] * i / max(1, n - 1)
        elif kind == 'run':
            P['up'] = -A['BOB_FB'] * c * c                                # cao nhất lúc chân dang rộng, thấp nhất lúc chân qua dưới thân
            P['lifts'] = [A['LIFT_FB'] * max(0, s), A['LIFT_FB'] * max(0, -s)]
            if v == 1:                                                    # 3/4: 2 chân bước chéo, chúi tới; 2 tay vung ngược nhau theo hướng chạy
                P.update(strides=[-A['STRIDE34'] * c, A['STRIDE34'] * c], lean=A['LEAN34'] + 3 * s)
                P['arm'] = {'L': (0, -3 * abs(c), 1.0, -A['ARM_ROT'] * c), 'R': (0, -2 * abs(c), 1.0, 0.8 * A['ARM_ROT'] * c)}   # xoay cứng quanh vai: tay gần vung trước-sau, tay xa ngược lại
            else:                                                         # xuống/lên: 2 chân so le, thân lắc, 2 tay quơ lên xuống ngược nhau
                P.update(strides=[-3 * s, 3 * s], lean=A['SWAY'] * s)
                P['arm'] = {'L': (0, A['ARM_Y'] * s, 1.0), 'R': (0, -A['ARM_Y'] * s, 1.0)}
        elif kind == 'atk':                                               # 3 khung: giơ tay lên (gồng) -> đấm thụt ra -> thụt vô
            k = i
            if v == 1:                                                    # lao chéo xuống bên phải, tay gần đấm ra trước
                P.update(lean=[-16, 30, 12][k], up=[8, -3, 3][k], z=[-0.03, 0.07, 0.025][k], sh=([-5, 12, 5][k], [-2, 5, 2][k]), strides=[[6, 0, -2][k], [-4, 7, 3][k]])
                P['arm'] = {'L': [(-12, -30, 1.0), (30, -22, 1.22), (14, -12, 1.08)][k], 'R': [(-8, -16, 1.0), (-14, 4, 1.0), (-6, -6, 1.0)][k]}
            else:
                sg = 1 if v == 0 else -1                                  # xuống: lao về phía camera (phóng to); lên: lao ra xa (thu nhỏ)
                P.update(up=[7, -2, 3][k], z=sg * [-0.05, 0.13, 0.05][k], sh=(0, sg * [-4, 11, 4][k]), strides=[[-5, 6, 2][k] * -1, [-5, 6, 2][k]])
                pk, ok = ('L', 'R') if v == 0 else ('R', 'L')             # tay đấm = tay phải nhân vật; tay kia co giữ
                sgx = 1 if pk == 'L' else -1                              # +: hướng vào giữa thân
                big = 1.5 if v == 0 else 0.7
                P['arm'] = {pk: [(-sgx * 4, -40, 1.0), (sgx * 34, -46, big), (sgx * 8, -18, 1 + (big - 1) * .35)][k],
                            ok: [(sgx * 10, -14, 1.0), (sgx * 6, 8, 1.0), (sgx * 4, -4, 1.0)][k]}
        elif kind == 'guard':                                             # 2 khung: hạ thấp, 2 tay giơ lên che trước người
            k = i
            P.update(up=[9, 17][k], z=[-0.04, -0.08][k], strides=[[-6, -10][k], [6, 10][k]])
            if v == 1:                                                    # 3/4: tay gần đưa ngang ra trước ngực, tay xa giơ lên phía mặt quay
                P['lean'] = [-8, -16][k]
                P['arm'] = {'L': [(26, -28, 1.08), (34, -40, 1.12)][k], 'R': [(-3, -5, 1.0), (-5, -9, 1.0)][k]}   # tay xa ở lại sát chỗ cũ: che chỗ khoét, khỏi phải tô vá
            elif v == 0:                                                  # che trước ngực/mặt: 2 tay vào giữa, giơ lên, to hơn (gần camera)
                t = [(44, -44, 1.3), (50, -58, 1.4)][k]
                P['arm'] = {'L': t, 'R': (-t[0], t[1], t[2])}
            else:                                                         # nhìn từ sau: tay ở phía trước nên chỉ thấy khuỷu nhô lên hai bên
                t = [(14, -28, 0.9), (24, -44, 0.85)][k]
                P['arm'] = {'L': t, 'R': (-t[0], t[1], t[2])}
        elif kind == 'hurt':                                              # 2 khung: giật người ra sau, tay vung lên -> loạng choạng thu về
            k = i
            P.update(lean=[-58, -22][k], up=[10, 4][k], z=[-0.05, -0.015][k], strides=[-4 * (1 - k), 4 * (1 - k)])
            t = [(-18, -30, 1.0), (-8, -12, 1.0)][k]
            P['arm'] = {'L': t, 'R': (-t[0], t[1], t[2])}
        elif kind == 'death':                                             # 3 khung: nghiêng ra sau -> sụp -> bẹp (co giãn làm ở frame()); tay buông thả, không kéo giãn cho khỏi nhọn
            k = i
            P.update(lean=[-14, -6, 0][k], up=[4, 2, 0][k])
        elif kind == 'roll':                                              # 4 khung: cuộn tròn, tay co sát người
            P.update(up=10, lifts=[10, 10])
            P['arm'] = {'L': (30, -12, 1.1), 'R': (-20 if v == 1 else -30, -12, 1.1)}
        return P

    def arm_render(self, lay, spec, body_dx, body_dy):
        """Vẽ 1 lớp tay: dịch/phóng theo (tx, ty, s) với trọng số 0 ở vai -> 1 ở bàn tay, cộng thêm biến dạng của thân."""
        tx, ty, sc = spec[:3]
        xx, yy = self.xx, self.yy
        if len(spec) > 3:                                            # spec 4 phần tử: (tx, ty, s, góc°) => XOAY CỨNG quanh vai, tay giữ nguyên độ dài (không giãn như slime)
            a = math.radians(spec[3]); ca, sa = math.cos(a), math.sin(a)
            px = lay['x0'] + (lay['x1'] - lay['x0']) * 0.5; py = lay['y0'] + (lay['y1'] - lay['y0']) * 0.12     # vai: giữa mép trên của tay
            u = xx - px - tx - body_dx; v = yy - py - ty - body_dy
            mx = (px + ca * u + sa * v).astype(np.float32); my = (py - sa * u + ca * v).astype(np.float32)
            return cv2.remap(lay['pm'], mx, my, cv2.INTER_CUBIC, borderMode=cv2.BORDER_CONSTANT, borderValue=0)
        top, bot = lay['y0'], lay['y1']
        w = smooth(((yy - top) / max(1.0, (bot - top) * 0.85)))      # 0 ở mép trên (vai), 1 ở gần bàn tay
        px, py = lay['cx'], top
        d_x = body_dx + tx * w + (xx - px) * (1 - 1 / sc) * w
        d_y = body_dy + ty * w + (yy - py) * (1 - 1 / sc) * w
        return self.remap(lay['pm'], d_x.astype(np.float32), d_y.astype(np.float32))

    def render(self, P):
        dx, dy = self.fields(P['up'], P['lean'], P['lifts'], P['strides'], None, P['z'], P['sh'])
        main = self.remap(self.base, dx, dy)
        for tag, spec in P['arm'].items():                                # tay: vẽ ĐÈ lên thân
            kidx = self.arm_key(tag)
            if kidx is None: continue
            layer = self.arm_render(self.arm[kidx], spec, dx, dy)
            main = layer + main * (1 - layer[..., 3:4] / 255.0)
        # tay đứng yên vẫn phải vẽ lại (thân đã bị khoét tay)
        for kidx, lay in enumerate(self.arm):
            if any(self.arm_key(t) == kidx for t in P['arm']): continue
            layer = self.arm_render(lay, (0, 0, 1.0), dx, dy)
            main = layer + main * (1 - layer[..., 3:4] / 255.0)
        return main

    def clean_streaks(self, main):
        """Bỏ vệt dọc mảnh (viền gấu váy bị kéo dãn khi nhấc chân) ở phần thấp: ở các hàng thấp, đoạn ngang hẹp hơn 21 px bị xoá."""
        a = (main[..., 3] > 40).astype(np.uint8)
        op = cv2.morphologyEx(a, cv2.MORPH_OPEN, np.ones((1, 21), np.uint8))
        bad = (a > 0) & (op == 0)
        bad[:int(self.y0 + 0.80 * self.H)] = False
        if not bad.any(): return main
        bad = cv2.dilate(bad.astype(np.uint8), np.ones((1, 3), np.uint8)) > 0
        bad[:int(self.y0 + 0.80 * self.H)] = False
        main = main.copy(); main[bad] = 0
        return main

    @staticmethod
    def drop_specks(main, min_area=90):
        """Xoá điểm/vệt rác tách rời khỏi thân (mảnh nhỏ sót sau khi biến dạng): giữ mọi mảnh liên thông đủ lớn, bỏ mảnh nhỏ hơn min_area px."""
        a = (main[..., 3] > 8).astype(np.uint8)
        n, lab, st, _ = cv2.connectedComponentsWithStats(a, connectivity=8)
        bad = np.zeros(a.shape, bool)
        for k in range(1, n):
            if st[k, cv2.CC_STAT_AREA] < min_area: bad |= lab == k
        if not bad.any(): return main
        main = main.copy(); main[bad] = 0
        return main

    def frame(self, kind, i, n):
        main = self.render(self.pose(kind, i, n))
        if kind in ('idle', 'run', 'atk', 'guard', 'hurt'): main = self.clean_streaks(main)
        main = self.drop_specks(main)
        if kind == 'roll':
            h, w = main.shape[:2]; cy = self.y0 + self.H * 0.50
            if self.view == 1:                                            # 3/4: xoay cả khối quanh tâm, co lại như quả bóng
                ang = [30, 120, 210, 300][i]
                M = cv2.getRotationMatrix2D((float(self.cx), float(cy)), -ang, 0.82)
            else:                                                         # xuống/lên: lộn nhào (lật dọc), gần camera thì to, xa thì nhỏ
                sy = 0.86 * math.cos(math.radians([35, 135, 215, 315][i])); sx = 0.86
                zz = (1.12 if self.view == 0 else 0.9) if i in (1, 2) else 1.0
                sx, sy = sx * zz, sy * zz
                M = np.float32([[sx, 0, self.cx * (1 - sx)], [0, sy, cy * (1 - sy)]])
            main = cv2.warpAffine(main, M, (w, h), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_CONSTANT, borderValue=0)
        elif kind == 'death':                                             # NGÃ VỀ TRƯỚC, úp mặt, nằm sấp
            h, w = main.shape[:2]; cx, gy = float(self.cx), float(self.ground)
            if self.view == 1:                                            # 3/4 (mặt quay phải): đổ về phía trước = xoay thuận chiều kim đồng hồ quanh bàn chân, rồi sụp bẹp
                ang = -[30, 72, 90][i]
                EX = 220; main = np.pad(main, ((0, 0), (EX, EX), (0, 0))); w += 2 * EX; cx += EX          # nới ngang để đầu không bị cắt khi nằm dài
                R = cv2.getRotationMatrix2D((cx, gy), ang, 1.0)
                main = cv2.warpAffine(main, R, (w, h), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_CONSTANT, borderValue=0)
                sy = [1.0, 0.97, 0.82][i]
                main = cv2.warpAffine(main, np.float32([[1, 0, 0], [0, sy, gy * (1 - sy)]]), (w, h), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_CONSTANT, borderValue=0)
                ys, xs = np.where(main[..., 3] > 40)
                if len(ys):                                              # đặt giữa thân về neo giữa, đáy chạm đất
                    main = cv2.warpAffine(main, np.float32([[1, 0, cx - (xs.min() + xs.max()) / 2], [0, 1, gy - 2 - ys.max()]]), (w, h), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT, borderValue=0)
                main = main[:, EX:w - EX]
            else:                                                         # xuống/lên: ngã lại gần/ra xa camera => hình bị dẹp theo chiều dọc (khung 'nằm sấp' hướng xuống do hàm prone_front ghép)
                sy = [0.88, 0.62, 0.42][i]; sx = [1.02, 1.1, 1.2][i]
                S = np.float32([[sx, 0, cx * (1 - sx)], [0, sy, gy * (1 - sy)]])
                main = cv2.warpAffine(main, S, (w, h), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_CONSTANT, borderValue=0)
        return self.to_img(main)


def arm_masks(lab, figs, gi, v):
    """Mặt nạ tay của hình (giới gi, hướng v) trong toạ độ ảnh cắt sát. Nam: nhãn 1-7 là nét khoanh của người dùng. Nữ: nhãn 8-14 (vẽ tương tự nét khoanh nam, theo hình nữ)."""
    im, x0, y0 = figs[gi][SRC[v]]; W, H = im.size
    return [(lab == L + 7 * gi)[y0:y0 + H, x0:x0 + W] for L in ARM_LABELS[v]]


def prone_front(back_cell, k):
    """Hướng xuống, khung nằm sấp: ngã về phía camera nên thấy đỉnh đầu + lưng: lấy khung hướng lên (thấy lưng/đầu), lật dọc, đầu ở phía gần camera (dưới)."""
    a = np.asarray(back_cell.getchannel('A')) > 40; ys, xs = np.where(a)
    bb = back_cell.crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1)).transpose(Image.FLIP_TOP_BOTTOM)
    sy = [0.6, 0.45][k - 1]
    bb = bb.resize((bb.width, max(1, round(bb.height * sy))), Image.LANCZOS)
    cell = Image.new('RGBA', (CW, CH), (0, 0, 0, 0)); cell.alpha_composite(bb, (AX - bb.width // 2, AY - 2 - bb.height))
    return cell


def to_cell(img, fig, sc):                    # ảnh đệm -> ô 128x144 (neo thân giữa, đáy chân y=140)
    w, h = max(1, round(img.width * sc)), max(1, round(img.height * sc))
    im2 = img.resize((w, h), Image.LANCZOS)
    cell = Image.new('RGBA', (CW, CH), (0, 0, 0, 0))
    x, y = round(AX - fig.cx * sc), round(AY - fig.ground * sc)
    cell.alpha_composite(im2, (x, y)) if x >= 0 and y >= 0 else cell.paste(im2, (x, y), im2)
    return cell


CLASS = {}


def build_figs(figs, lab, hairs, gi, armor_sprites=None):
    """3 hình (xuống, 3/4, lên) của 1 giới. armor_sprites = 3 mảnh giáp (trước, 3/4, sau) hoặc None (thân gốc)."""
    out, sc_front, sc_armor = [], None, None
    for v in (0, 1, 2):
        sp = hairs[gi][HAIR_COL[v]]
        ar = None if armor_sprites is None else (armor_sprites[ARMOR_COL[v]], sc_armor)
        f = Fig(figs[gi][SRC[v]][0], v, arm_masks(lab, figs, gi, v), FEET34[gi] if v == 1 else None, hair=(sp, sc_front if v == 2 else None), armor=ar)
        if v == 0: sc_front = f.hair_scale                        # hướng sau dùng cùng tỉ lệ với hướng trước
        if v == 0 and armor_sprites is not None: sc_armor = f.armor_scale   # cả 3 hướng của 1 giáp dùng cùng tỉ lệ (đo ở hướng trước)
        out.append(f)
    return out


def build_sheet(view_figs, xem_name=None):
    sc = H_CHAR / view_figs[0].H                              # cùng tỉ lệ cho cả 3 hướng của 1 giới
    sheet = Image.new('RGBA', (COLS * CW, len(DIRS) * len(ACTIONS) * CH), (0, 0, 0, 0))
    prev = Image.new('RGBA', (8 * CW, 3 * len(REAL_ACTS) * CH), (60, 70, 55, 255)) if xem_name else None
    for di, fig in enumerate(view_figs):
        idle = [to_cell(fig.frame('idle', k, 2), fig, sc) for k in range(2)]
        for ri, (act, n) in enumerate(ACTIONS):
            row = di * len(ACTIONS) + ri
            if act == 'idle': cells = idle
            elif act in REAL_ACTS: cells = [to_cell(fig.frame(act, k, n), fig, sc) for k in range(n)]
            else: cells = [idle[0]] * n
            if act == 'death' and di == 0:
                cells = [cells[0]] + [prone_front(to_cell(view_figs[2].frame('idle', 0, 2), view_figs[2], sc), k) for k in (1, 2)]
            for ci, c in enumerate(cells): sheet.alpha_composite(c, (ci * CW, row * CH))
            if prev is not None and act in REAL_ACTS:
                for ci, c in enumerate(cells): prev.alpha_composite(c, (ci * CW, (di * len(REAL_ACTS) + REAL_ACTS.index(act)) * CH))
    if prev is not None: prev.save(xem_name)
    return sheet, sc


def main():
    src = key_out(Image.open(os.path.join(D, 'goc-than.png')))
    figs = split_figures(src)
    lab = np.asarray(Image.open(os.path.join(D, 'khoanh-tay.png')))
    xem = '--xem' in sys.argv
    hairs = load_hair()
    armors = find_armors()
    for gi, g in enumerate(('nam', 'nu')):
        view_figs = build_figs(figs, lab, hairs, gi)
        for v, f in enumerate(view_figs):                                        # bản phân loại để người dùng duyệt vùng cắt
            lb = f.part_labels(); rgb = np.zeros(lb.shape + (4,), np.uint8)
            for k, col in Fig.PART_RGB.items(): rgb[lb == k] = (*col, 255)
            ys, xs = np.where(lb > 0); CLASS.setdefault(gi, {})[v] = Image.fromarray(rgb, 'RGBA').crop((xs.min() - 4, ys.min() - 4, xs.max() + 5, ys.max() + 5))
        sheet, sc = build_sheet(view_figs, f'/tmp/xem_{g}.png' if xem else None)
        sheet.save(os.path.join(D, f'than-{g}.png'))
        print(f'than-{g}.png: {sheet.size}, tỉ lệ {sc:.3f}')
        for ten, paths in armors.items():                                        # mỗi giáp = 1 sheet đầy đủ (thân + tóc + giáp), khớp tuyệt đối vì cùng phép biến dạng
            vf = build_figs(figs, lab, hairs, gi, load_armor(paths[g]))
            sh, sc2 = build_sheet(vf, f'/tmp/xem_{g}_{ten}.png' if xem else None)
            sh.save(os.path.join(D, f'than-{g}-{ten}.png'))
            print(f'than-{g}-{ten}.png: giáp {ten}, tỉ lệ giáp {vf[0].armor_scale:.3f}')
    cw_ = max(im.width for g in CLASS.values() for im in g.values()) + 16; ch_ = max(im.height for g in CLASS.values() for im in g.values()) + 16
    cl = Image.new('RGBA', (3 * cw_, 2 * ch_), (20, 230, 20, 255))
    for gi in CLASS:
        for v, im in CLASS[gi].items(): cl.alpha_composite(im, (v * cw_ + (cw_ - im.width) // 2, gi * ch_ + (ch_ - im.height) // 2))
    cl.save(os.path.join(D, 'phan-loai.png')); print('phan-loai.png: xong (đầu xanh dương, tay đỏ, thân vàng, chân tím)')
    t = Image.new('RGB', (COLS * CW, len(DIRS) * len(ACTIONS) * CH), (238, 238, 232)); d = ImageDraw.Draw(t)
    for di, dn in enumerate(DIRS):
        for ri, (act, n) in enumerate(ACTIONS):
            for ci in range(COLS):
                x, y = ci * CW, (di * len(ACTIONS) + ri) * CH
                if ci >= n: d.rectangle([x, y, x + CW - 1, y + CH - 1], fill=(214, 214, 208))
                d.rectangle([x, y, x + CW - 1, y + CH - 1], outline=(150, 150, 140))
                if ci < n:
                    d.line([x, y + AY, x + CW, y + AY], fill=(200, 80, 80))                      # đường chân
                    d.line([x + AX, y + AY - 10, x + AX, y + AY + 3], fill=(200, 80, 80))        # neo giữa thân
                    d.line([x, y + AY - H_CHAR, x + CW, y + AY - H_CHAR], fill=(80, 140, 200))   # đỉnh đầu khi đứng
                    d.text((x + 3, y + 3), f'{dn} {act} {ci + 1}', fill=(60, 60, 60))
    t.save(os.path.join(D, 'mau-luoi.png')); print('mau-luoi.png: xong')


if __name__ == '__main__':
    main()
