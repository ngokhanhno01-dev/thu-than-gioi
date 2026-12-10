"""Xử lý ảnh THÚ thành ảnh nhẹ cho game (dùng chung mọi nhóm thú; khai báo nhóm ở GROUPS).
Chạy ở gốc repo:   python3 tools/xu_ly_thu.py [nhóm] [id]
Đọc  <thư mục nhóm>/<file gốc>  (GIỮ NGUYÊN)
Ghi  assets/thu-game/<nhóm>/<id>.webp  (atlas WebP có alpha) + <id>.json  (toạ độ từng khung + điểm neo chân)
Cách làm (bài học `nv_trang_bi.py`): lấy màu nền xám THẬT từ 4 góc, chỉ xoá phần nền NỐI VỚI MÉP ảnh (flood fill), nên thân thú màu xám
không bị ăn mất; viền răng cưa được làm mờ nhẹ + gỡ ám xám (unmix). Hàng VFX (dấu chân: quầng sáng, khói bán trong suốt) tính độ trong
từ độ lệch so với nền thay vì tách cứng.
JSON:  {"id","w","h","ss","rows":{"<hàng>":[[x,y,w,h,ox,oy],...]}, "hn": cao thân (px ảnh đã thu) lúc đứng}
  - [x,y,w,h]: khung trong atlas. [ox,oy]: góc trên-trái của khung so với ĐIỂM NEO của hàng đó (px ảnh đã thu).
  - Điểm neo hàng thân thú (đứng/chạy...) = giữa thân theo chiều ngang (trung vị tâm các khung) + mặt đất (trung vị đáy các khung)
    => vẽ ở (x + ox*k, y + oy*k) thì chân chạm đúng (x, y), các khung không bị nhảy.
  - Hàng dấu chân/VFX: điểm neo = tâm (trung vị) của vệt.
"""
import json, os, sys
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

SS = 0.6            # thu nhỏ khi xuất (ảnh gốc khung ~256 px; trong game vẽ ~50-100 px)
T_BG = 34           # khoảng cách màu (RGB) tới nền coi là nền
COLS = 6
PAD = 2             # đệm trong suốt giữa các khung trong atlas (chống lem khi vẽ co giãn)
OUT = 'assets/thu-game'

# ---- Khai báo nhóm thú: GROUPS[tên nhóm] = (thư mục ảnh gốc, {id: (file gốc, [(tên hàng, 1 nếu là hàng VFX)])}). Chưa có nhóm nào. ----
_HANG = [('chay', 0), ('danh', 0), ('kynang', 0), ('vfx', 1)]      # thú vùng thường (_4x6): chạy / đánh thường / dùng kỹ năng / VFX kỹ năng
_HANG_BOSS = [('chay', 0), ('danh', 0), ('danhnang', 0), ('kynang', 0), ('vfx', 1)]   # BOSS (_5x6): di chuyển / đòn thường nhẹ / đòn thường nặng / kỹ năng / VFX kỹ năng
GROUPS = {
    'dong-co': ('assets/thu-vung/dong-co', {
        'naisungxanh': ('naisungxanh.png', _HANG),
        'cuubong': ('cuubong.png', _HANG),
        'slime': ('slime.png', _HANG),
    }),
    # Rừng Rậm 1a (10/12/2026): 4 loài thường (4 hàng) + 4 boss (5 hàng: di chuyển / đòn nhẹ / đòn nặng / kỹ năng / VFX kỹ năng)
    'rung-ram': ('assets/thu-vung/rung-ram', {
        'raptor': ('raptor.png', _HANG),
        'heorung': ('heorung.png', _HANG),
        'soixam': ('soixam.png', _HANG),
        'baoden': ('baoden.png', _HANG),
        'boss-tinhlinhcothu': ('boss-tinhlinhcothu.png', _HANG_BOSS),
        'boss-mangxa': ('boss-mangxa.png', _HANG_BOSS),
        'boss-horankiem': ('boss-horankiem.png', _HANG_BOSS),
        'boss-gaucodai': ('boss-gaucodai.png', _HANG_BOSS),
    }),
}


# Tuỳ chọn riêng từng nhóm (nhóm không khai báo = kiểu cũ: 6 cột, nền xám loang, không vạch lưới).
# 'chroma': ảnh mới (10/12/2026) nền MÀU PHẲNG (hồng #FF00FF hoặc xanh lá #00FF00 tuỳ ảnh) + vạch lưới ĐEN giữa các ô, 4 cột.
GROUP_OPT = {'rung-ram': {'cols': 4, 'chroma': True}}

# Hàng VFX chroma: bán kính (RGB) quanh màu nền mà trong đó mọi điểm bị coi là 'pha nền' (gỡ ám). Lớn hơn = sạch viền hồng/xanh hơn nhưng ăn cả màu hiệu ứng gần màu nền.
# Chỉ tăng cho ảnh VFX trắng/kem/xám (không có hồng-tím hay xanh lá thật): heorung, horankiem (nền hồng), soixam (nền xanh lá).
VFX_D = {'heorung': 235, 'boss-horankiem': 235, 'soixam': 200}


def _doan(idx, n, nho=9):
    """Gom chỉ số liền nhau thành đoạn [a,b], nới `nho` px mỗi phía (mép vạch bị mờ/loe, vạch hơi nghiêng nên lõi tối chỉ là một phần)."""
    segs = []
    for i in idx:
        if segs and i - segs[-1][1] <= 1: segs[-1][1] = i
        else: segs.append([i, i])
    return [(max(0, a - nho), min(n - 1, b + nho)) for a, b in segs]


def xoa_vach(im, cols=4):
    """Xoá vạch lưới đen (và viền khung ngoài) rồi tô bằng MÀU NỀN CHUẨN (trung vị cả ảnh; nền chiếm đa số diện tích).
    (Lần đầu tô bằng cột liền kề thì chép luôn vệt loe của vạch sang thành chấm đen ở mép khung.)
    Vạch NGANG: hàng tối gần suốt ảnh. Vạch DỌC: tìm riêng trong từng dải giữa hai vạch ngang (vạch hơi nghiêng) + quét lại quanh ranh ô."""
    H, W = im.shape[:2]
    out = im.copy()
    bgc = np.median(im.reshape(-1, 3)[::7], axis=0)
    dark = out.max(-1) < 70
    hs = _doan(np.where(dark.mean(1) > 0.80)[0], H)
    bands, y = [], 0
    for a, b in hs + [(H, H)]:
        if a - y > 20: bands.append((y, a))
        y = b + 1
    for y0, y1 in bands:
        d = (out[y0:y1].max(-1) < 70).mean(0)
        for a, b in _doan(np.where(d > 0.70)[0], W): out[y0:y1, a:b + 1] = bgc
        d = (out[y0:y1].max(-1) < 90).mean(0)                         # quét lại quanh ranh ô với ngưỡng thấp để không sót đoạn vạch rời
        for k in range(cols + 1):
            c = round(k * W / cols); lo, hi = max(0, c - 26), min(W, c + 26)
            for a, b in _doan(lo + np.where(d[lo:hi] > 0.20)[0], W): out[y0:y1, a:b + 1] = bgc
    for a, b in hs: out[a:b + 1] = bgc                                # vạch ngang
    return out


def bg_color(im):
    c = np.concatenate([im[:12, :12].reshape(-1, 3), im[:12, -12:].reshape(-1, 3), im[-12:, :12].reshape(-1, 3), im[-12:, -12:].reshape(-1, 3)])
    return np.median(c, axis=0)


RING_D = 90          # chroma: chỉ điểm cách màu nền < RING_D (RGB) mới tính độ trong theo "phần dư màu nền" (viền, khói, vệt sáng)


def chroma_est(im, bgc):
    """Nền chroma phẳng (hồng #FF00FF hoặc xanh lá #00FF00): ước độ trong + gỡ ám màu nền ở viền/khói.
    Hồng: dư E = min(R,B) - G.  Xanh lá: dư E = G - max(R,B).  Điểm pha nền: c = a*f + (1-a)*K  =>  a = 1 - E/E_K, f = (c - E*huong)/a
    (đúng khi f không ám màu nền, tức thân/vfx không tím-hồng hoặc xanh lá thuần). Trả (a, fg RGB, dist tới nền)."""
    R, G, B = im[..., 0], im[..., 1], im[..., 2]
    if bgc[1] > max(bgc[0], bgc[2]) + 100:                           # nền xanh lá
        E = G - np.maximum(R, B); EK = bgc[1] - max(bgc[0], bgc[2]); sub = (0, 1, 0)
    else:                                                            # nền hồng
        E = np.minimum(R, B) - G; EK = min(bgc[0], bgc[2]) - bgc[1]; sub = (1, 0, 1)
    E = np.maximum(E, 0)
    a = np.clip(1 - E / EK, 0, 1)
    af = np.maximum(a, 1e-3)[..., None]
    fg = np.clip((im - E[..., None] * np.array(sub)) / af, 0, 255)
    dist = np.sqrt(((im - bgc) ** 2).sum(-1))
    return a, fg, dist


def bong_xam(im, bg):
    """Bóng xám AI vẽ sẵn dưới chân (T-Rex, Fenrir...): mảng DÀY, trung tính (ít màu), hơi tối hơn nền, sát nền. Xoá để game tự vẽ bóng.
    Chỉ nhận mảng dày (mở hình thái bán kính 2) nên viền đen/xám mảnh quanh thú không bị ảnh hưởng; mảng nhỏ (< 150 px) bỏ qua."""
    mx, mn, lum = im.max(-1), im.min(-1), im.mean(-1)
    cand = ((mx - mn) < 14) & (lum > 84) & (lum < 128) & ~bg
    thick = ndi.binary_opening(cand, structure=np.ones((3, 3)), iterations=2)
    lab, n = ndi.label(thick)
    if n == 0: return np.zeros_like(bg)
    near = ndi.binary_dilation(bg, iterations=6)
    out = np.zeros_like(bg)
    for i in range(1, n + 1):
        m = lab == i
        if m.sum() < 150: continue
        flat = lum[m].std() < 5 and 92 < lum[m].mean() < 122      # bóng AI vẽ phẳng, đều màu; da/đá xám của thú thì có vân nên không dính
        if (m & near).any() or flat: out |= m
    # nới ra phần mép mềm của bóng (cũng trung tính, cùng dải sáng)
    return ndi.binary_dilation(out, structure=np.ones((3, 3)), iterations=3) & cand | out


HOLES = {'boss-mangxa'}   # thú cuộn nhiều vòng: khoảng hở giữa các vòng + bóng AI vẽ lọt trong thân là mảng xám trung tính bị bao kín => xoá hẳn (ảnh khác không dùng, tránh ăn mất thân xám)


def key_body(im, holes=False, chroma=False, rd=None):
    """Tách nền cho hàng thân thú: chỉ nền nối với mép (hoặc mảng rất lớn); viền mờ nhẹ + gỡ ám xám. Trả RGBA uint8."""
    bgc = bg_color(im)
    dist = np.sqrt(((im - bgc) ** 2).sum(-1))
    bg0 = dist < T_BG
    lab, n = ndi.label(bg0)
    edge = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    sizes = ndi.sum(bg0, lab, range(n + 1))
    keep = np.zeros(n + 1, bool)
    for i in range(1, n + 1):
        if i in edge or sizes[i] > 6000: keep[i] = True
    bg = keep[lab]
    if chroma:
        bg = bg0
        if bgc[1] < min(bgc[0], bgc[2]):                                # nền hồng: bóng AI vẽ dưới chân là mảng tím/hồng ĐẬM hơn nền, dính nền => xoá (game tự vẽ bóng). Nền xanh lá thì không động vào (lá cây xanh đậm của thân dễ bị ăn)
            R, G, B = im[..., 0], im[..., 1], im[..., 2]
            E = np.minimum(R, B) - G
            cand = (E >= 0.30 * (min(bgc[0], bgc[2]) - bgc[1])) & (np.minimum(R, B) >= 1.6 * G) & (np.abs(R - B) <= 0.3 * np.maximum(R, B)) & ~bg0
            lc, nc = ndi.label(cand)
            touch = np.unique(lc[ndi.binary_dilation(bg0, iterations=2) & cand])
            bg = bg0 | np.isin(lc, touch[touch > 0])
        # màu chroma không có trong thân thú: xoá cả mảng bao kín (giữa chân, giữa các vòng rắn)
    else:
        bg = bg | bong_xam(im, bg)
    if holes:
        mx, mn, lum = im.max(-1), im.min(-1), im.mean(-1)
        cand = ((mx - mn) < 18) & (lum > 70) & (lum < 150) & ~bg
        thick = ndi.binary_opening(cand, structure=np.ones((3, 3)), iterations=1)
        lh, nh = ndi.label(thick)
        for i, a_ in enumerate(ndi.sum(thick, lh, range(1, nh + 1)), 1):
            if a_ >= 200: bg |= ndi.binary_dilation(lh == i, iterations=2) & cand
    if chroma:
        a_e, fg_e, dist_e = chroma_est(im, bgc)
        if rd: bg = bg | (dist_e < 0.55 * rd)                         # ảnh trong VFX_D (thân không ám màu nền): mảng nền bao kín giữa đòn chém và thân (xanh lá/hồng hơi lệch) cũng là nền
        zone = ndi.binary_dilation(bg, iterations=10 if rd else 4) & ~bg & (dist_e < (rd or RING_D))   # dải viền 4 px quanh nền (10 px nếu ảnh có đòn trắng/xám nửa trong suốt, xem VFX_D): gỡ ám màu nền + độ trong theo phần dư
        a = np.where(bg, 0.0, np.where(zone, a_e, 1.0))
        a = np.where(a < 0.06, 0.0, a)
        fg = np.where(zone[..., None], fg_e, im)
        a = ndi.binary_opening(a > 0.05, iterations=1) * a
        return np.dstack([fg, a * 255]).astype(np.uint8)
    # nền bị bao kín trong khung (giữa chân, dưới bụng) nhưng vẫn là mảng lớn: giữ như nền ở trên; mảng nhỏ bao kín trong thân thì giữ lại
    ring = ndi.binary_dilation(bg, iterations=2) & ~bg                 # lớp viền sát nền: làm mờ + gỡ ám xám
    a = np.where(bg, 0.0, 1.0)
    ar = np.clip((dist - 22) / 44, 0, 1)
    a = np.where(ring, np.maximum(ar, 0.0), a)
    af = np.maximum(a, 1e-3)[..., None]
    fg = np.where(ring[..., None], np.clip((im - (1 - af) * bgc) / af, 0, 255), im)
    a = ndi.binary_opening(a > 0.05, iterations=1) * a                 # bỏ điểm lẻ 1 px
    return np.dstack([fg, a * 255]).astype(np.uint8)


def key_vfx(im, chroma=False, rd=None):
    """Hàng VFX (dấu chân): độ trong theo độ lệch so với nền (giữ khói/quầng sáng bán trong suốt)."""
    bgc = bg_color(im)
    if chroma:
        a_e, fg_e, dist_e = chroma_est(im, bgc)
        near = dist_e < (rd or RING_D)
        a = np.where(near, a_e, 1.0); a = np.where(a < 0.06, 0.0, a)
        fg = np.where(near[..., None], fg_e, im)
        return np.dstack([fg, a * 255]).astype(np.uint8)
    d = im - bgc
    dist = np.sqrt((d ** 2).sum(-1))
    a = np.clip((dist - 8) / 80, 0, 1)
    af = np.maximum(a, 0.05)[..., None]
    fg = np.clip(bgc + d / af, 0, 255)
    fg = np.where((a >= 1)[..., None], im, fg)
    return np.dstack([fg, a * 255]).astype(np.uint8)


def shrink(rgba):
    im = Image.fromarray(rgba, 'RGBA').convert('RGBa')                 # nhân trước alpha khi thu nhỏ để không lem viền
    w, h = max(1, round(im.width * SS)), max(1, round(im.height * SS))
    return np.array(im.resize((w, h), Image.LANCZOS).convert('RGBA'))


def process(grp, bid, src, rows):
    path = os.path.join(GROUPS[grp][0], src)
    global COLS
    opt = GROUP_OPT.get(grp, {})
    COLS = opt.get('cols', 6)
    im = np.array(Image.open(path).convert('RGB')).astype(float)
    if opt.get('chroma'): im = xoa_vach(im, COLS)
    H, W = im.shape[:2]
    nrows = len(rows)
    body, vfx = key_body(im, bid in HOLES, opt.get('chroma', False), VFX_D.get(bid)), None
    if any(v for _, v in rows): vfx = key_vfx(im, opt.get('chroma', False), VFX_D.get(bid))
    frames = {}                                                        # hàng -> list (mảng RGBA đã thu nhỏ, bbox gốc trong khung)
    for r, (name, is_vfx) in enumerate(rows):
        y0, y1 = round(r * H / nrows), round((r + 1) * H / nrows)
        lst = []
        strip = (vfx if is_vfx else body)[y0:y1]
        if not is_vfx:                                                 # THÂN thú: gán từng mảng liền khối cho ĐÚNG con thú (theo tâm), kể cả phần tràn qua ô bên cạnh
            strip = strip.copy(); op = strip[..., 3] > 10
            lab, n = ndi.label(ndi.binary_dilation(op, iterations=3))
            idx = range(1, n + 1)
            ar = np.array(ndi.sum(op, lab, idx))
            colcell = np.minimum(COLS - 1, (np.arange(W) * COLS // W))[None, :].repeat(strip.shape[0], 0)
            share = np.zeros((n, COLS))                                # diện tích mỗi mảng nằm trong từng ô
            for c_ in range(COLS): share[:, c_] = ndi.sum(op & (colcell == c_), lab, idx)
            own = np.argmax(share, 1); tron = share.max(1) < 0.85 * ar   # mảng dính 2 con (đuôi chạm con kế) => cắt theo ô
        for c in range(COLS):
            x0, x1 = round(c * W / COLS), round((c + 1) * W / COLS)
            xa = x0
            if is_vfx:
                cell = strip[:, x0:x1]
            else:
                xa, xb = max(0, x0 - 70), min(W, x1 + 70)
                mine = [i for i in range(n) if own[i] == c or (tron[i] and share[i, c] > 40)]
                if not mine: print('!!', bid, name, 'khung', c + 1, 'trống'); lst.append(None); continue
                big = max(mine, key=lambda i: share[i, c])
                ob = ndi.find_objects(lab)                                # mảnh mỏng dính mép trên/dưới hàng = phần đáy hiệu ứng của hàng bên cạnh bị cắt ngang => bỏ
                def sliver(i):
                    sl = ob[i][0]; hh = sl.stop - sl.start; hb = ob[big][0].stop - ob[big][0].start
                    return (sl.start == 0 or sl.stop >= strip.shape[0]) and hh < 0.3 * hb
                keep = [i + 1 for i in mine if i == big or (ar[i] >= 0.12 * ar[big] and not sliver(i))]
                cut = np.isin(lab, [i + 1 for i in mine if tron[i]]) & (colcell != c)   # phần mảng dính thuộc ô khác thì xoá   # mảnh nhỏ rời (dấu cảm xúc, nhiễu, mép khung kế bên) bị bỏ
                cell = strip[:, xa:xb].copy(); cell[~np.isin(lab[:, xa:xb], keep) | cut[:, xa:xb]] = 0
            ys, xs = np.where(cell[..., 3] > 10)
            if len(ys) == 0: print('!!', bid, name, 'khung', c + 1, 'trống'); lst.append(None); continue
            mb = None
            if not is_vfx:
                op = cell[..., 3] > 10
                lb, k = ndi.label(ndi.binary_dilation(op, iterations=4))
                ab = ndi.sum(op, lb, range(1, k + 1)); bg_ = 1 + int(np.argmax(ab))
                my, mx = np.where((lb == bg_) & op)
                mb = (mx.min(), my.min(), mx.max() + 1, my.max() + 1)
                mb = (mb[0] + xa - x0, mb[1], mb[2] + xa - x0, mb[3])   # về toạ độ so với góc ô
            bx = (xs.min(), ys.min(), xs.max() + 1, ys.max() + 1)
            crop = shrink(cell[bx[1]:bx[3], bx[0]:bx[2]])
            bx = (bx[0] + xa - x0, bx[1], bx[2] + xa - x0, bx[3])        # toạ độ trong khung (px gốc), có thể âm/vượt ô nếu thú tràn
            if mb is None: mb = bx
            lst.append((crop, bx, mb))
        frames[name] = (lst, is_vfx)
    # điểm neo từng hàng + vị trí trong atlas
    out_rows, atlas_w, y = {}, 0, PAD
    place = []
    for name, (lst, is_vfx) in frames.items():
        ok = [f for f in lst if f]
        if is_vfx:
            gx = float(np.median([(f[2][0] + f[2][2]) / 2 for f in ok])); gy = float(np.median([(f[2][1] + f[2][3]) / 2 for f in ok]))
        else:
            gx = float(np.median([(f[2][0] + f[2][2]) / 2 for f in ok])); gy = float(np.median([f[2][3] for f in ok]))
        x, rowh, rec = PAD, 0, []
        for f in lst:
            if f is None: rec.append(None); continue
            a, bx, mb = f
            h, w = a.shape[:2]
            ox, oy = (bx[0] - gx) * SS, (bx[1] - gy) * SS
            r_ = [x, y, w, h, round(ox, 1), round(oy, 1)]
            if not is_vfx:                                             # profile mặt lưng: NP cột, mỗi cột = y (px atlas, từ đỉnh khung) của pixel đặc đầu tiên => game đặt người ngồi bám theo lưng thật từng khung
                al = a[..., 3] > 60; NP = 24; pr = []
                for j in range(NP):
                    c0, c1 = int(j * w / NP), max(int(j * w / NP) + 1, int((j + 1) * w / NP))
                    cols = [int(np.argmax(al[:, c])) if al[:, c].any() else -1 for c in range(c0, c1)]
                    cols = [v for v in cols if v >= 0]; pr.append(int(np.median(cols)) if cols else -1)
                r_.append(pr)
            rec.append(r_); place.append((a, x, y))
            x += w + PAD; rowh = max(rowh, h)
        out_rows[name] = rec; atlas_w = max(atlas_w, x); y += rowh + PAD
    atlas = np.zeros((y, atlas_w, 4), np.uint8)
    for a, x, yy in place: atlas[yy:yy + a.shape[0], x:x + a.shape[1]] = a
    os.makedirs(os.path.join(OUT, grp), exist_ok=True)
    wp = os.path.join(OUT, grp, bid + '.webp')
    Image.fromarray(atlas, 'RGBA').save(wp, 'WEBP', quality=88, alpha_quality=100, method=6)
    hn = int(np.median([(f[2][3] - f[2][1]) * SS for f in frames[rows[0][0]][0] if f]))   # cao thân lúc đứng (px ảnh đã thu), để game tính tỉ lệ vẽ
    meta = {'id': bid, 'w': atlas_w, 'h': y, 'ss': SS, 'hn': hn, 'rows': out_rows}
    json.dump(meta, open(os.path.join(OUT, grp, bid + '.json'), 'w'), separators=(',', ':'))
    return os.path.getsize(wp) // 1024, atlas_w, y


if __name__ == '__main__':
    grps = [a for a in sys.argv[1:] if a in GROUPS] or list(GROUPS)
    only = [a for a in sys.argv[1:] if a not in GROUPS]
    for g in grps:
        tot = 0
        for bid, (src, rows) in GROUPS[g][1].items():
            if only and bid not in only: continue
            kb, w, h = process(g, bid, src, rows); tot += kb
            print(f'{g}/{bid}: {w}x{h}  {kb} KB')
        print(f'== {g}: tổng {tot} KB')
