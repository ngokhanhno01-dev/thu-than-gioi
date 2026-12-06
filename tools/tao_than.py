"""Bước C2 (thân mới, góc nhìn cao): tạo sheet thân chung từ assets/nhan-vat/goc-than.png.
Vào : goc-than.png = 2 hàng (trên NAM, dưới NỮ) x 4 hướng: trước(nhìn xuống), nghiêng phải, sau(nhìn lên), chéo 3/4 (không dùng).
Ra  : assets/nhan-vat/than-nam.png, than-nu.png  (lưới 8 cột x 21 hàng, ô 128x144, neo giữa thân x=64, đáy chân y=140)
      21 hàng = 3 hướng (0 xuống, 1 ngang, 2 lên) x 7 hành động (idle 2, run 8, atk 3, guard 2, hurt 2, death 3, roll 4 khung).
      Hiện đã vẽ thật idle, run, atk, guard, roll; hurt/death tạm lặp khung idle.
      assets/nhan-vat/mau-luoi.png (khuôn trống đánh số ô cho mọi lớp tóc/đồ sau này).
Cỡ  : người đứng cao 104 px trong ô, game vẽ ở tỉ lệ 0,5 => cao 52 px thế giới.
Chuyển động chạy nước rút làm bằng MỘT phép biến dạng mềm (cv2.remap) trên cả hình: nhún thân, nhấc chân, bước dài, nghiêng người,
đưa tay. Không cắt rời bộ phận nên không có vết cắt/khe hở. Biên độ ở bảng AMP (px ảnh gốc, người cao ~300 px).
Chạy: python3 tools/tao_than.py [--xem]   (--xem: ghi thêm /tmp/xem_*.png để kiểm tra bằng mắt)
"""
import os, sys, math
import numpy as np
import cv2
from PIL import Image, ImageDraw

D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets', 'nhan-vat')
CW, CH, AX, AY, COLS = 128, 144, 64, 140, 8
H_CHAR = 104
ACTIONS = [('idle', 2), ('run', 8), ('atk', 3), ('guard', 2), ('hurt', 2), ('death', 3), ('roll', 4)]
REAL_ACTS = ['run', 'atk', 'guard', 'roll']    # hành động đã vẽ thật (còn lại tạm lặp khung idle)
DIRS = ['xuong', 'ngang', 'len']             # thứ tự hàng; nguồn: cột 0, 1, 2 của goc-than.png
# Biên độ (px ảnh gốc ~300 cao). Chạy nước rút: nhún mạnh, nhấc chân cao, bước dài, người chúi tới.
AMP = dict(BOB=18, LIFT=15, LIFT_FB=22, BOB_FB=22, STRIDE=46, LEAN=16, SWAY=8, ARM_Y=16, ARM_X=24, IDLE_BOB=4)
OV = 0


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
            fr.append(img.crop((s0, r0 + ys.min(), s1 + 1, r0 + ys.max() + 1)))
        out.append(fr)
    return out


def smooth(t):
    t = np.clip(t, 0, 1); return t * t * (3 - 2 * t)


def cosw(x, c, hw, margin):                   # cửa sổ ngang: 1 trong [c-hw, c+hw], mượt về 0 ngoài `margin` px
    dx = np.maximum(np.abs(x - c) - hw, 0)
    return np.where(dx < margin, 0.5 + 0.5 * np.cos(np.pi * dx / margin), 0).astype(np.float32)


class Fig:
    """Một hình nguồn (1 hướng của 1 giới) đã đệm lề + thông tin hình học đo tự động."""
    PAD = 70

    def __init__(self, im, view):
        self.view = view; W, H = im.size; P = self.PAD
        self.W, self.H = W, H
        self.img = Image.new('RGBA', (W + 2 * P, H + 2 * P), (0, 0, 0, 0)); self.img.paste(im, (P, P))
        a = np.asarray(im.getchannel('A')) > 40
        # neo ngang = tâm thân (hàng 55%-85% chiều cao), cố định cho mọi khung để không bị nhích
        rr = a[int(H * .55):int(H * .85)]; xs = np.where(rr.any(axis=0))[0]
        self.cx = P + (xs.min() + xs.max()) / 2
        # chân: dải đáy 8% chiều cao
        strip = a[int(H * .92):]; segs = runs(strip.any(axis=0), gap=4, minlen=6)
        self.feet = [(P + (s0 + s1) / 2, (s1 - s0) / 2 + 6) for s0, s1 in segs] if view != 1 and len(segs) == 2 else None
        if self.feet is None and view != 1: self.feet = [(P + W * .3, W * .16), (P + W * .7, W * .16)]
        xs2 = np.where(strip.any(axis=0))[0]; self.fc = P + (xs2.min() + xs2.max()) / 2; self.fw = (xs2.max() - xs2.min()) / 2 + 8
        self.y0, self.ground = P, P + H          # đỉnh đầu, mặt đất (đáy chân) trong ảnh đệm
        yy, xx = np.mgrid[0:self.img.height, 0:self.img.width].astype(np.float32)
        self.yy, self.xx, self.r = yy, xx, (yy - self.y0) / H     # r: 0 đỉnh đầu .. 1 đáy chân
        a = np.asarray(self.img).astype(np.float32); a[..., :3] *= a[..., 3:4] / 255.0
        self.pm = a                                              # nhân trước alpha
        # lớp "chân phụ" (chỉ dải đáy) cho hướng ngang: chỉ thấy 1 chân nên nhân đôi chân để có 2 chân bước
        self.foot_only = None
        if view == 1:
            f = self.pm.copy(); f[: int(self.y0 + H * .885)] = 0; self.foot_only = f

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
        wy_f = smooth((r - 0.865) / 0.06)                        # trọng số vùng CHÂN (chỉ bàn chân; gấu áo không bị kéo theo)
        if self.view == 1:
            w = cosw(xx, self.fc, self.fw, 14); dy = dy - lifts[0] * w * wy_f; dx = dx + strides[0] * w * wy_f
        else:
            for (c, hw), lf, st in zip(self.feet, lifts, strides):
                w = cosw(xx, c, hw, 10); dy = dy - lf * w * wy_f; dx = dx + st * w * wy_f
        for (x0, x1, amp, axis) in arm or []:                    # tay: biến dạng mềm trong khung chữ nhật quanh tay
            wy = np.sin(np.clip((r - 0.52) / 0.36, 0, 1) * np.pi)
            w = cosw(xx, (x0 + x1) / 2, (x1 - x0) / 2, 10) * wy
            if axis == 'y': dy = dy + amp * w
            else: dx = dx + amp * w
        if z: dx = dx + (xx - self.cx) * z; dy = dy + (yy - self.ground) * z
        dx = dx + sh[0]; dy = dy + sh[1]
        return dx.astype(np.float32), dy.astype(np.float32)

    def arms(self, y=0.0, x=0.0):
        """Danh sách vùng tay. y: dời dọc (âm = giơ lên), x: dời ngang (dương = ra trước / vào trong). Hướng ngang: 1 tay; xuống/lên: 2 tay đối xứng."""
        W, cx = self.W, self.cx
        if self.view == 1:
            r = [(cx - W * .30, cx + W * .15, x, 'x')]
            if y: r.append((cx - W * .30, cx + W * .15, y, 'y'))
            return r
        r = [(cx - W * .62, cx - W * .28, y, 'y'), (cx + W * .28, cx + W * .62, y, 'y')]
        if x: r += [(cx - W * .62, cx - W * .28, x, 'x'), (cx + W * .28, cx + W * .62, -x, 'x')]
        return r

    def pose(self, kind, i, n):
        A = AMP; v = self.view; P = dict(up=0, lean=0, lifts=[0, 0], strides=[0, 0], arm=[], z=0, sh=(0, 0), back=(0, 0))
        ph = 2 * math.pi * i / n; s, c = math.sin(ph), math.cos(ph)
        if kind == 'idle':
            P['up'] = -A['IDLE_BOB'] * i / max(1, n - 1)
        elif kind == 'run':
            L = A['LIFT'] if v == 1 else A['LIFT_FB']
            P['up'] = -(A['BOB'] if v == 1 else A['BOB_FB']) * c * c      # cao nhất lúc chân dang rộng, thấp nhất lúc chân qua dưới thân
            P['lifts'] = [L * max(0, s), L * max(0, -s)]
            if v == 1:                                                    # nghiêng: bước dài, chúi tới, tay vung; chân phụ ngược pha
                P.update(strides=[-A['STRIDE'] * c, 0], lean=A['LEAN'], arm=self.arms(x=A['ARM_X'] * c), back=(L * max(0, -s), A['STRIDE'] * c))
            else:                                                         # xuống/lên: 2 chân so le lên-xuống, thân lắc, tay đưa lên xuống
                P.update(strides=[-3 * s, 3 * s], lean=A['SWAY'] * s, arm=self.arms(y=A['ARM_Y'] * s))
                P['arm'] = [(self.cx - self.W * .62, self.cx - self.W * .28, A['ARM_Y'] * s, 'y'), (self.cx + self.W * .28, self.cx + self.W * .62, -A['ARM_Y'] * s, 'y')]
        elif kind == 'atk':                                               # 3 khung: gồng lùi -> lao tới chém -> thu về
            k = [0, 1, 2][i]
            if v == 1:
                P.update(lean=[-16, 36, 14][k], up=[8, -3, 3][k], strides=[[14, 46, 26][k], 0], back=(0, [-24, -32, -18][k]), arm=self.arms(y=[-14, 0, 0][k], x=[-28, 38, 14][k]))
            else:
                sg = 1 if v == 0 else -1                                  # xuống: lao về phía camera (phóng to); lên: lao ra xa (thu nhỏ)
                P.update(up=[7, -2, 3][k], z=sg * [-0.05, 0.13, 0.05][k], sh=(0, sg * [-4, 11, 4][k]), arm=self.arms(y=[-20, 12, 4][k], x=[0, 10, 0][k]),
                         strides=[[-5, 6, 2][k] * -1, [-5, 6, 2][k]])
        elif kind == 'guard':                                             # 2 khung: hạ thấp, giơ tay chắn
            k = i
            if v == 1:
                P.update(lean=[-10, -20][k], up=[9, 17][k], strides=[[14, 22][k], 0], back=(0, [-10, -18][k]), arm=self.arms(y=[-10, -22][k], x=[22, 36][k]))
            else:
                P.update(up=[9, 17][k], z=[-0.04, -0.08][k], arm=self.arms(y=[-16, -30][k], x=[14, 26][k]), strides=[[-6, -10][k], [6, 10][k]])
        elif kind == 'roll':                                              # 4 khung: cuộn tròn (hướng ngang xoay, xuống/lên lộn nhào); phép xoay làm ở frame()
            P.update(up=10, lifts=[10, 10], arm=self.arms(x=10 if v != 1 else -8))
            if v == 1: P['back'] = (10, 0)
        return P

    def render(self, P):
        dx, dy = self.fields(P['up'], P['lean'], P['lifts'], P['strides'], P['arm'], P['z'], P['sh'])
        main = self.remap(self.pm, dx, dy)
        if self.view == 1:                                                # chân phụ nằm sau thân
            dx2, dy2 = self.fields(P['up'], P['lean'], [P['back'][0]], [P['back'][1]], None, P['z'], P['sh'])
            main = main + self.remap(self.foot_only, dx2, dy2) * (1 - main[..., 3:4] / 255.0)
        return main

    def frame(self, kind, i, n):
        main = self.render(self.pose(kind, i, n))
        if kind == 'roll':
            h, w = main.shape[:2]; cy = self.y0 + self.H * 0.50
            if self.view == 1:                                            # ngang: xoay cả khối quanh tâm, co lại như quả bóng
                ang = [30, 120, 210, 300][i]
                M = cv2.getRotationMatrix2D((float(self.cx), float(cy)), -ang, 0.82)
            else:                                                         # xuống/lên: lộn nhào (lật dọc), gần camera thì to, xa thì nhỏ
                sy = 0.86 * math.cos(math.radians([35, 135, 215, 315][i])); sx = 0.86
                zz = (1.12 if self.view == 0 else 0.9) if i in (1, 2) else 1.0
                sx, sy = sx * zz, sy * zz
                M = np.float32([[sx, 0, self.cx * (1 - sx)], [0, sy, cy * (1 - sy)]])
            main = cv2.warpAffine(main, M, (w, h), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_CONSTANT, borderValue=0)
        return self.to_img(main)


def to_cell(img, fig, sc):                    # ảnh đệm -> ô 128x144 (neo thân giữa, đáy chân y=140)
    w, h = max(1, round(img.width * sc)), max(1, round(img.height * sc))
    im2 = img.resize((w, h), Image.LANCZOS)
    cell = Image.new('RGBA', (CW, CH), (0, 0, 0, 0))
    x, y = round(AX - fig.cx * sc), round(AY - fig.ground * sc)
    cell.alpha_composite(im2, (x, y)) if x >= 0 and y >= 0 else cell.paste(im2, (x, y), im2)
    return cell


def main():
    src = key_out(Image.open(os.path.join(D, 'goc-than.png')))
    figs = split_figures(src)
    xem = '--xem' in sys.argv
    for gi, g in enumerate(('nam', 'nu')):
        view_figs = [Fig(figs[gi][v], v) for v in (0, 1, 2)]
        sc = H_CHAR / view_figs[0].H                              # cùng tỉ lệ cho cả 3 hướng của 1 giới
        sheet = Image.new('RGBA', (COLS * CW, len(DIRS) * len(ACTIONS) * CH), (0, 0, 0, 0))
        prev = Image.new('RGBA', (8 * CW, 3 * len(REAL_ACTS) * CH), (60, 70, 55, 255)) if xem else None
        for di, fig in enumerate(view_figs):
            idle = [to_cell(fig.frame('idle', k, 2), fig, sc) for k in range(2)]
            for ri, (act, n) in enumerate(ACTIONS):
                row = di * len(ACTIONS) + ri
                if act == 'idle': cells = idle
                elif act in REAL_ACTS: cells = [to_cell(fig.frame(act, k, n), fig, sc) for k in range(n)]
                else: cells = [idle[0]] * n
                for ci, c in enumerate(cells): sheet.alpha_composite(c, (ci * CW, row * CH))
                if xem and act in REAL_ACTS:
                    for ci, c in enumerate(cells): prev.alpha_composite(c, (ci * CW, (di * len(REAL_ACTS) + REAL_ACTS.index(act)) * CH))
        sheet.save(os.path.join(D, f'than-{g}.png'))
        print(f'than-{g}.png: {sheet.size}, tỉ lệ {sc:.3f}')
        if xem: prev.save(f'/tmp/xem_{g}.png')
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
