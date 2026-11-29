# -*- coding: utf-8 -*-
"""
shiny_lib.py - Thuật toán ĐỔI MÀU SHINY (bản viết lại 29/11/2026, theo PROMPT_SHINY_PRISMATIC_v3).
Mỗi CON thú có hạt giống màu `bm` riêng -> cùng `bm` luôn ra cùng màu. Bản JS (89-bien-the.js)
phải port ĐÚNG thuật toán + hằng số ở đây (RNG mulberry32, thứ tự bốc số, công thức).

Các bước cho 1 ảnh (RGBA 0..1):
  1. Mỗi điểm ảnh tính độ thuộc (0..1) vào từng nhóm màu bằng MẶT NẠ MỀM (dốc dần, không cắt cứng).
  2. Mỗi điểm ảnh thuộc ĐÚNG 1 nhóm (nhóm có độ thuộc cao nhất, phải >= NGUONG_NHAN).
  3. Bỏ phiếu đa số 3x3 để xoá điểm lẻ.
  4. Đổi màu: HUE SHIFT theo độ lệch (cộng delta cho cả nhóm), nhóm lông trắng thì nhuộm nhẹ.
     Giữ NGUYÊN độ sáng v và alpha. Bỏ qua viền tối (v < V_VIEN).
"""
import json, math
import numpy as np

# ---------- HẰNG SỐ (giữ nguyên khi port sang JS) ----------
CFG = {
    "NGUONG_NHAN": 0.30,     # độ thuộc tối thiểu để điểm ảnh được tính vào 1 nhóm
    "V_VIEN": 0.20,          # v dưới mức này = viền tối, KHÔNG đổi
    "ALPHA_MIN": 0.5,        # alpha > mức này mới xử lý
    "VOTE_W": 0.70,          # trọng số tối thiểu cho điểm ảnh bị bỏ phiếu chuyển nhóm
    "CACH_NHOM": 0.15,       # các nhóm chính lệch nhau >= 0.15 hue
    "CACH_GOC": 0.12,        # mỗi nhóm lệch >= 0.12 so với màu gốc
    "CUNG_CHU_DAO": (0.78, 0.45),  # màu chủ đạo chạy từ 0.78 vòng qua đỏ/vàng/lục tới 0.45
    "SAT_NHUOM": 0.30,       # độ bão hoà nhuộm cho nhóm lông trắng (tint)
    "SAT_NHAN": 0.15,        # nhóm có hue: s' = s * (1 + SAT_NHAN * w)
    "THU_LAI": 400,          # số lần thử bốc màu trước khi dùng phương án dự phòng
}

# ---------- bộ sinh số ngẫu nhiên có hạt giống (mulberry32, JS viết y hệt) ----------
class RNG:
    def __init__(self, seed):
        self.a = int(seed) & 0xFFFFFFFF
    def next(self):
        M = 0xFFFFFFFF
        self.a = (self.a + 0x6D2B79F5) & M
        t = self.a
        t = ((t ^ (t >> 15)) * (t | 1)) & M
        t ^= (t + (((t ^ (t >> 7)) * (t | 61)) & M)) & M
        return ((t ^ (t >> 14)) & M) / 4294967296.0

def kc_hue(a, b):
    """khoảng cách vòng giữa 2 hue (0..0.5)"""
    d = abs(a - b) % 1.0
    return min(d, 1.0 - d)

# ---------- HSV ----------
def rgb_to_hsv(rgb):
    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    mx = np.maximum(np.maximum(r, g), b)
    mn = np.minimum(np.minimum(r, g), b)
    d = mx - mn
    s = np.where(mx > 0, d / np.maximum(mx, 1e-9), 0.0)
    h = np.zeros_like(mx)
    m = d > 1e-9
    rc = (mx == r) & m
    gc = (mx == g) & m & ~rc
    bc = m & ~rc & ~gc
    h[rc] = ((g - b)[rc] / d[rc]) % 6
    h[gc] = (b - r)[gc] / d[gc] + 2
    h[bc] = (r - g)[bc] / d[bc] + 4
    return h / 6.0, s, mx

def hsv_to_rgb(h, s, v):
    h = (h % 1.0) * 6.0
    i = np.floor(h).astype(int) % 6
    f = h - np.floor(h)
    p = v * (1 - s); q = v * (1 - s * f); t = v * (1 - s * (1 - f))
    r = np.choose(i, [v, q, p, p, t, v])
    g = np.choose(i, [t, v, v, q, p, p])
    b = np.choose(i, [p, p, t, v, v, q])
    return np.stack([r, g, b], -1)

# ---------- mặt nạ mềm ----------
def ramp(x, lo, hi, soft):
    """1 trong [lo,hi], giảm tuyến tính về 0 trong khoảng `soft` ngoài hai đầu"""
    if soft <= 0:
        return ((x >= lo) & (x <= hi)).astype(float)
    return np.clip(np.minimum((x - (lo - soft)) / soft, ((hi + soft) - x) / soft), 0, 1)

def ramp_hue(h, lo, hi, soft):
    """như ramp nhưng hue vòng tròn; lo > hi nghĩa là dải vắt qua 0"""
    if lo <= hi:
        c = (lo + hi) / 2.0; half = (hi - lo) / 2.0
    else:
        c = ((lo + hi + 1.0) / 2.0) % 1.0; half = (hi + 1.0 - lo) / 2.0
    d = np.abs(h - c) % 1.0
    d = np.minimum(d, 1.0 - d)
    return ramp(d, -1.0, half, soft)

def do_thuoc(nhom, h, s, v, W, H):
    """độ thuộc (H,W) của mọi điểm ảnh vào 1 nhóm"""
    m = np.ones_like(h)
    if "h" in nhom:
        a = nhom["h"]; m *= ramp_hue(h, a[0], a[1], a[2] if len(a) > 2 else 0.03)
    if "s" in nhom:
        a = nhom["s"]; m *= ramp(s, a[0], a[1], a[2] if len(a) > 2 else 0.07)
    if "v" in nhom:
        a = nhom["v"]; m *= ramp(v, a[0], a[1], a[2] if len(a) > 2 else 0.07)
    if "vung" in nhom:   # danh sách hình chữ nhật [x0,y0,x1,y1] (px, x1/y1 không gồm)
        mk = np.zeros_like(h)
        for x0, y0, x1, y1 in nhom["vung"]:
            mk[y0:y1, x0:x1] = 1.0
        m *= mk
    return m

# ---------- cấu hình theo loài / bậc ----------
def lay_nhom(cfg, slug, bac):
    """Trả danh sách nhóm đã áp ghi đè theo loài, rồi theo bậc (b1/b2/b3)."""
    loai = cfg.get("loai", {}).get(slug, {})
    nhom = json.loads(json.dumps(loai.get("nhom", cfg["mac_dinh"])))
    for gd in (loai.get("ghiDe", {}), loai.get("theoBac", {}).get(bac, {})):
        for ten, thay in gd.items():
            for n in nhom:
                if n["ten"] == ten:
                    n.update(thay)
    return nhom

# ---------- bốc màu từ hạt giống ----------
def mau_co_dinh(cfg, slug):
    """Màu Shiny CỐ ĐỊNH theo loài (kiểu Evomon): cfg.loai[slug].mau = {tên nhóm: hue đích}, hoặc None."""
    return cfg.get("loai", {}).get(slug, {}).get("mau")

def boc_mau(seed, nhom):
    """Trả {ten_nhom: hue đích}. Cùng seed + cùng cấu hình luôn ra cùng kết quả."""
    chinh = [n for n in nhom if n.get("vai", "chinh") == "chinh"]
    gom = [n for n in nhom if n.get("vai") == "gom"]
    chu = next((n for n in chinh if n.get("chuDao")), chinh[0])
    rng = RNG(seed)
    a0, a1 = CFG["CUNG_CHU_DAO"]
    dai = (1.0 - a0) + a1
    for lan in range(CFG["THU_LAI"] + 1):
        dich = {}
        ok = True
        for n in [chu] + [x for x in chinh if x is not chu]:
            if n is chu:
                t = (a0 + dai * rng.next()) % 1.0
            else:
                t = rng.next()
            if "goc" in n and kc_hue(t, n["goc"]) < CFG["CACH_GOC"]:
                ok = False
            if any(kc_hue(t, d) < CFG["CACH_NHOM"] for d in dich.values()):
                ok = False
            dich[n["ten"]] = t
        if ok:
            break
    else:  # dự phòng: rải đều quanh vòng từ màu chủ đạo
        for i, n in enumerate([chu] + [x for x in chinh if x is not chu]):
            dich[n["ten"]] = (dich[chu["ten"]] + i / max(1, len(chinh))) % 1.0
    for n in gom:   # nhóm gom nốt đi theo nhóm chủ đạo
        dich[n["ten"]] = dich[chu["ten"]]
    return dich

# ---------- đổi màu 1 ảnh ----------
def doi_mau(img, nhom, dich):
    """img: mảng (H,W,4) uint8. Trả ảnh uint8 đã đổi màu."""
    f = img.astype(float) / 255.0
    H, W = f.shape[:2]
    a = f[..., 3]
    h, s, v = rgb_to_hsv(f[..., :3])
    ok = (a > CFG["ALPHA_MIN"]) & (v >= CFG["V_VIEN"])
    M = np.stack([do_thuoc(n, h, s, v, W, H) for n in nhom])      # (G,H,W)
    nhan = np.where(M.max(0) >= CFG["NGUONG_NHAN"], M.argmax(0), -1)
    nhan = np.where(ok, nhan, -1)
    # bỏ phiếu đa số 3x3 (chỉ điểm ảnh hợp lệ được tính phiếu)
    G = len(nhom)
    pad = np.pad(nhan, 1, constant_values=-1)
    dem = np.zeros((G, H, W))
    for dy in (0, 1, 2):
        for dx in (0, 1, 2):
            nb = pad[dy:dy + H, dx:dx + W]
            for g in range(G):
                dem[g] += (nb == g)
    win = dem.argmax(0)
    moi = np.where(ok & (dem.max(0) >= 5), win, nhan)    # chỉ chuyển khi >=5/9 phiếu
    moi = np.where(ok, moi, -1)
    # trọng số mềm
    idx = np.maximum(moi, 0)
    mm = np.take_along_axis(M, idx[None], 0)[0]
    w = np.clip(mm / 0.9, 0, 1)
    w = w * w * (3 - 2 * w)                      # smoothstep
    doi = (moi != nhan) & (moi >= 0)
    w = np.where(doi, np.maximum(w, CFG["VOTE_W"]), w)
    w = np.where(moi >= 0, w, 0.0)
    h2, s2 = h.copy(), s.copy()
    for g, n in enumerate(nhom):
        sel = moi == g
        if not sel.any():
            continue
        t = dich.get(n["ten"])
        if t is None:                            # nhóm không có màu đích: giữ nguyên
            continue
        ww = w[sel]
        if n.get("nhuom"):                       # lông trắng: nhuộm nhẹ, hue đặt thẳng
            h2[sel] = np.where(ww > 0, t, h[sel])
            s2[sel] = np.clip(s[sel] + CFG["SAT_NHUOM"] * ww, 0, 1)
        else:                                    # hue shift theo độ lệch
            delta = (t - n["goc"] + 0.5) % 1.0 - 0.5
            h2[sel] = (h[sel] + delta * ww) % 1.0
            s2[sel] = np.clip(s[sel] * (1 + CFG["SAT_NHAN"] * ww), 0, 1)
    out = f.copy()
    out[..., :3] = hsv_to_rgb(h2, s2, v)
    out[..., :3] = np.where((moi >= 0)[..., None], out[..., :3], f[..., :3])
    return (np.clip(out, 0, 1) * 255 + 0.5).astype(np.uint8)
