#!/usr/bin/env python3
"""Cắt 10 mũ / áo / quần (assets/trang-bi-goc/) và đặt sẵn lên 15 dáng nhân vật
-> assets/trang-bi/{ao,quan,mu}-<tên>.webp : dải 15 ô (6 Di, 8 Đánh, 1 Đứng), game chỉ việc vẽ đè.
Chạy ở gốc repo (sau node tools/nv_xuat_dung.js): python3 tools/nv_trang_bi_khung.py [thư mục xem thử]
Ngoài ra xuất tay-<tên>.webp: thân giáp không tay + họa tiết 2 tay cho Đỡ / Thương (game xoay theo tay).
Món KHÔNG bị kéo giãn: chỉ phóng đều + xoay. Vị trí khai ở bảng DANG (đơn vị HẠT, gốc = điểm đứng, y âm = lên)."""
import json, os, sys
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage

TEN_CU = ['la', 'da', 'xuong', 'dong', 'bac', 'vang', 'kimcuong', 'ngoc', 'hacdiem', 'dungnham']
TEN_MOI = ['lansu', 'tuanloc', 'void']          # 3 bộ thêm sau (ảnh đã tách bằng tools/nv_bo_moi.py); CHI_MOI=1 python3 tools/nv_trang_bi_khung.py => chỉ làm 3 bộ này
TEN = TEN_CU + TEN_MOI
MOI = 'assets/trang-bi-goc/bo-moi/'
GOC = 'assets/trang-bi-goc/'
RA = 'assets/trang-bi/'

# t = vùng thân; vat = đa giác từng ống tay; truc = (vai x, y, bàn tay x, y) của ống; kin / lap / dac: xem trong_tay(); tay, chan = số đo cũ (chan còn dùng làm vùng chân)
DANG = [
 # ---- Di chuyển
 dict(t=[(-5.5,-12),(2.5,-12.5),(4,-5),(-6,-4.2)], tay=[(-5.5,-11,-9.5,-7.5,0),(2.5,-11.5,9,-9.8,0)], chan=[(-3,-2,30),(1.5,-3,-30)],
      kin=0, truc=[(-6.8,-10,-9.8,-7.4), (3,-12,8.4,-10.6)],
      vat=[[(-11.8,-11),(-8,-11.6),(-6.2,-10),(-6.4,-8),(-8,-5.4),(-11.8,-5.4)],
           [(2.8,-13.8),(5,-13.8),(10.4,-11),(10.4,-8),(5,-8.8),(2.8,-9.8)]]),
 dict(t=[(-5.5,-12.5),(2,-13),(3.8,-6),(-6.8,-5.5)], tay=[(-5,-11.5,-5.2,-7,1),(1.5,-11.5,1.8,-7,1)], chan=[(-5.8,-2.4,35),(2.2,-2.6,-35)],
      vat=[[(-7.6,-11.6),(-5.2,-11.8),(-4.2,-10),(-4.1,-6.6),(-4.8,-4.8),(-7.6,-4.8)],
           [(-1,-12.6),(2.2,-12.6),(4.4,-10.6),(4.4,-5.4),(-0.3,-5.4),(-0.6,-7),(-0.6,-10.6)]]),
 dict(t=[(-5,-12.5),(1.5,-13),(2,-6),(-6,-5.8)], tay=[(0,-11.5,1.5,-8,1)], chan=[(-5,-2.6,5),(-2.2,-3.4,0)],
      vat=[[(-1.2,-12.2),(1,-12),(2.2,-10),(4.2,-9.2),(4.2,-7.6),(2.6,-6.8),(2,-5.4),(-0.3,-5.4),(-1,-7.8),(-1.8,-10.2)]]),
 dict(t=[(-5,-12),(3,-12.5),(4.2,-4.8),(-6,-4)], tay=[(-5.5,-10.5,-10.5,-7.5,0),(3,-11.8,10,-11.6,0)], chan=[(-4,-2,35),(3.8,-3,-70)],
      kin=0, truc=[(-6.8,-10,-11,-7.2), (3.2,-11.4,9,-11.6)],
      vat=[[(-13,-10.6),(-8,-11),(-6.4,-10),(-6.6,-8),(-9,-5.4),(-13,-5.4)],
           [(3,-13.6),(10.4,-13.6),(10.4,-9.2),(3,-9.2)]]),
 dict(t=[(-5.5,-12.5),(2,-13),(4,-6),(-6,-5.5)], tay=[(1.5,-11.5,5.5,-8,1)], chan=[(-3,-3,10),(-0.8,-2,0)],
      truc=[(2,-12,5.8,-8.2)],
      vat=[[(0.8,-12.8),(4,-13),(7.4,-10.4),(7.4,-6.4),(4.4,-6.8),(1.4,-10)]]),
 dict(t=[(-5.5,-12.5),(1.5,-12.5),(3.3,-6),(-7,-5.5)], tay=[(-2.2,-11.5,-6,-6.8,1)], chan=[(-6,-2.3,40),(3.5,-2.8,-40)],
      truc=[(-4.4,-11,-7,-5.8)],
      vat=[[(-2.2,-11.6),(-5.8,-4.8),(-9.4,-4.8),(-9.4,-11.6)]]),
 # ---- Đánh
 dict(t=[(-8,-12.5),(0,-12),(-1,-4),(-10.5,-6)], tay=[(-8,-12,-12.5,-14.5,0),(0.5,-12,5,-14.8,0)], chan=[(-9.3,-2.8,20),(0.8,-2.5,-20)],
      # tay giơ cao: ống tay riêng (vat) + trục vai -> bàn tay (truc); tay RỜI thân nên không lấp khe (kin=0)
      kin=0, lap=(1,), truoc_mu=(0, 1), truc=[(-9.4,-12.4,-14,-15), (0.8,-12.2,5,-14.4)],
      vat=[[(-15.6,-17),(-12,-16.6),(-9,-14),(-7.8,-12.2),(-9.4,-11.2),(-12.4,-12),(-15.6,-13.4)],
           [(0.9,-12.4),(1.8,-13.4),(2.8,-14.4),(3.8,-15.6),(6.6,-15.6),(6.6,-13),(3.4,-11.4),(0.9,-11.4)]]),
 dict(t=[(-7,-12.5),(0,-12.5),(1.5,-5.5),(-9,-5)], tay=[(-3,-11,-8,-6.3,1)], chan=[(-7,-2.4,25),(3.5,-3.8,-45)],
      thang=(-5.2,-11,-8.4,-4.9),      # tay chéo: mép trong kẻ THẲNG; đây là trục tay song song mép đó
      vat=[[(-3,-11.3),(-6.7,-4.2),(-10.2,-4.2),(-10.2,-11.8),(-3.2,-11.8)]]),
 dict(t=[(-6.5,-9.5),(0,-12.5),(4.2,-10.3),(-3.2,-4)], tay=[(-7.8,-10.5,-9.5,-5.5,0),(1.5,-13.3,6.5,-15,0)], chan=[(-3.2,-2,0),(6.3,-8,-70)],
      kin=0, truoc_mu=(0,), truc=[(1.6,-12.6,6.4,-15.8), (-9.8,-11,-10.6,-4.8)],
      vat=[[(-0.4,-13),(2.4,-15.2),(3.8,-17.6),(8,-17.4),(8.2,-14.4),(5,-12.6),(3,-11),(0.4,-11)],
           [(-12.6,-12),(-7.4,-12),(-7.4,-3.6),(-12.6,-3.6)]]),
 dict(t=[(-7.8,-8.8),(-1.3,-12),(3.2,-7.9),(-5.9,-4)], tay=[(-8,-11,-11,-6.8,0),(-0.2,-12.2,6,-11,0)], chan=[(-4.2,-2.2,10),(4.6,-4.8,-55)],
      kin=0, truoc_mu=(0,), truc=[(1.4,-12.8,6.4,-11.4), (-9.6,-11.4,-12,-6.2)],
      vat=[[(-0.2,-13.2),(2,-15.2),(4.6,-14.6),(7.8,-12.6),(7.8,-10.4),(4,-10.2),(1.4,-11),(-0.2,-11.6)],
           [(-13.8,-9),(-11,-12.6),(-7.8,-12.4),(-8.4,-10),(-9.8,-5),(-13.8,-5)]]),
 dict(t=[(-8,-12.5),(0,-12.5),(1,-5.5),(-9,-5.5)], tay=[(-8.8,-11.8,-12,-9,0),(0,-11.8,3.8,-7.8,0)], chan=[(-6.8,-2.6,0),(1.5,-2.6,0)],
      kin=0, dac=(1,), truc=[(-9.8,-12.4,-12.4,-9.4), (0,-12,3.2,-8.4)],
      vat=[[(-15,-14.2),(-9.6,-14.2),(-9,-12),(-10.2,-9),(-11,-7.4),(-15,-7.4)],
           [(-1.4,-13),(1.8,-12.6),(5,-9.4),(5,-6.6),(2,-6.8),(-0.8,-10.4)]]),
 dict(t=[(-7,-12.5),(0,-12.5),(1,-5.5),(-8.5,-5)], tay=[(-8,-12,-11,-13,0),(-0.5,-11.5,0.8,-6.5,1)], chan=[(-7.8,-2.4,15),(0.5,-2.4,-15)],
      vat=[[(-3,-12),(-0.8,-12),(0.4,-10),(1.8,-9),(1.8,-5.6),(-0.6,-5),(-1.4,-4),(-2.8,-4),(-3.6,-6.4),(-3.7,-9.6)],
           [(-13,-13.8),(-10.2,-13.4),(-8,-12.4),(-7.6,-10.6),(-9.4,-10.4),(-12.8,-11)]]),
 dict(t=[(-7,-12.5),(0,-12.5),(0,-4.5),(-9.5,-6)], tay=[(-5,-11.2,-11.5,-12,1)], chan=[(-8.8,-3,20),(1,-2.2,-15)],
      kin=0, truc=[(-8,-12,-13,-11.8)],
      vat=[[(-15,-13.8),(-9.4,-14),(-7.4,-11.4),(-9.6,-9.6),(-15,-9.8)]]),
 dict(t=[(-6.5,-12.5),(0,-12.5),(1.3,-5),(-8,-5)], tay=[(-3.8,-11,-9.3,-6.8,1)], chan=[(-7.5,-2.3,35),(3,-3.4,-50)],
      truc=[(-5.4,-11,-10,-6.4)],
      vat=[[(-3.4,-11.6),(-3.6,-10.6),(-9,-5.6),(-11.4,-5),(-11.4,-11.6)]]),
 # ---- Đứng (dáng ghép mảnh)
 dict(t=[(-5,-11),(5,-11),(5,-3),(-5,-3)], tay=[(-5,-10,-7.5,-6,0),(4.5,-10,7.5,-6,0)], chan=[(-3.5,-1.2,0),(4,-1.2,0)],
      truc=[(-5.8,-10,-7,-6), (4,-10,7,-6)],
      vat=[[(-9.4,-11.4),(-5.6,-11.4),(-5.4,-4),(-9.4,-4)],
           [(2.6,-11),(6,-10.6),(9.4,-7),(9.4,-4.4),(5.6,-4.4),(2.6,-9)]]),
]

js = open('assets/nhan-vat/khung.js').read()
K = json.loads(js[js.index('{'):js.rindex('}') + 1])
S = K['hat']                                   # px / 1 hạt
OW, OH, AX, AY = round(34 * S), round(41 * S), 17 * S, 36 * S          # đổi thì sửa cả TB_O trong nhanvat.js

def than_nguoi():
    """15 dáng thân người đặt vào ô chuẩn"""
    tam = Image.open('assets/nhan-vat/khung.png').convert('RGBA')
    ds = []
    for d in K['dang']:
        o = Image.new('RGBA', (OW, OH))
        o.alpha_composite(tam.crop((d['x'], d['y'], d['x'] + d['w'], d['y'] + d['h'])), (round(AX + d['ox']), round(AY + d['oy'])))
        ds.append(o)
    # dáng đứng: lưới 72 x 64, điểm chân (36, 52) - tools/nv_xuat_dung.js
    s = Image.open('assets/nhan-vat/dung-luoi.png').convert('RGBA')
    s = s.resize((round(72 * S), round(64 * S)), Image.NEAREST)
    o = Image.new('RGBA', (OW, OH))
    o.paste(s.crop((round(36 * S - AX), round(52 * S - AY), round(36 * S - AX) + OW, round(52 * S - AY) + OH)), (0, 0))
    ds.append(o)
    return ds

# ---------- cắt món từ ảnh gốc ----------
def cat(a):
    ys, xs = np.nonzero(a[..., 3] > 128)
    return Image.fromarray(a[ys.min():ys.max() + 1, xs.min():xs.max() + 1])

def cum(file, so):
    """tách ảnh nhiều món (nền trong) thành `so` món, thứ tự trái->phải, trên->dưới"""
    a = np.array(Image.open(GOC + file).convert('RGBA'))
    lab, n = ndimage.label(ndimage.binary_dilation(a[..., 3] > 128, iterations=6))
    co = ndimage.sum(a[..., 3] > 128, lab, range(1, n + 1))
    chon = np.argsort(co)[::-1][:so]
    obj = ndimage.find_objects(lab)
    chon = sorted(chon, key=lambda i: ((obj[i][0].start + obj[i][0].stop) // 2 // 250, obj[i][1].start))
    ra = []
    for i in chon:
        b = a[obj[i]].copy()
        b[..., 3] = np.where(lab[obj[i]] == i + 1, b[..., 3], 0)
        ra.append(np.array(cat(b)))
    return ra

def mu_cac():
    """mũ: nền xám -> trong suốt (chỉ xoá nền NỐI với mép, giữ phần xám bên trong mũ bạc)"""
    a = np.array(Image.open(GOC + 'mu.webp').convert('RGB'), int)
    nen = np.abs(a - a[3, 3]).max(2) < 20
    lab, n = ndimage.label(nen)
    ngoai = lab == lab[3, 3]
    vat = ndimage.binary_opening(~ngoai, iterations=1)
    rgba = np.dstack([a, vat * 255]).astype(np.uint8)
    lab, n = ndimage.label(ndimage.binary_dilation(vat, iterations=3))
    co = ndimage.sum(vat, lab, range(1, n + 1))
    obj = ndimage.find_objects(lab)
    chon = sorted(np.argsort(co)[::-1][:10], key=lambda i: (obj[i][0].start > 450, obj[i][1].start))
    ra = []
    for i in chon:
        b = rgba[obj[i]].copy()
        b[..., 3] = np.where(lab[obj[i]] == i + 1, b[..., 3], 0)
        ra.append(np.array(cat(b)))
    return ra

def ruot(im):
    """cắt bỏ viền đen ngoài của áo (để phủ kín thân; viền thân người đã có sẵn)"""
    a = np.array(im)
    mau = (a[..., 3] > 128) & (a[..., :3].max(2) > 45)
    ys, xs = np.nonzero(mau)
    return im.crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1))

# ---------- ống tay: gọn, có viền, theo màu từng bộ ----------
O = S / 2                                      # cỡ 1 điểm giáp = nửa hạt
VIEN = (10, 7, 5)

BO_HIEN = None                                 # bộ đang làm (đặt trong main)
LOC_MAU = dict(void=lambda c: (c.max(1) < 120) & (c.max(1) - c.min(1) < 70),     # Void: chỉ lấy mảng giáp tối, bỏ pha lê tím chói
               tuanloc=lambda c: c.min(1) < 175)                                  # Tuần Lộc: bỏ lông trắng (ống tay không thành trắng bệch)

def bang_mau(ao):
    """4 sắc (tối -> sáng) lấy từ chính áo của bộ"""
    a = np.array(ao).reshape(-1, 4)
    c = a[(a[:, 3] > 200) & (a[:, :3].max(1) > 55)][:, :3].astype(float)
    if BO_HIEN in LOC_MAU:
        c = c[LOC_MAU[BO_HIEN](c)]
    c = c[np.argsort(c @ [0.3, 0.59, 0.11])]
    n = len(c)
    return [c[int(n * lo):int(n * hi)].mean(0) for lo, hi in ((0.05, 0.25), (0.35, 0.6), (0.65, 0.85), (0.9, 0.99))]

def ruot_nguoi(than):
    """phần trong viền đen của người, lấp cả các chấm ngăn tay (đã thay bằng viền ống tay)"""
    b = np.array(than)
    da = (b[..., 3] > 128) & (b[..., :3].max(2) > 70)
    kin = ndimage.binary_closing(np.pad(da, 12), iterations=5)[12:-12, 12:-12]
    return (da | ndimage.binary_fill_holes(kin)) & (b[..., 3] > 128)

def ve_ong_tay(trong, da_giac, tay, mau, thang=0):
    """1 ống tay: tay = (vai x, vai y, bàn tay x, bàn tay y, _)"""
    nx, ny = int(np.ceil(OW / O)), int(np.ceil(OH / O))
    yy, xx = np.mgrid[0:ny, 0:nx]
    X, Y = np.minimum(((xx + 0.5) * O).astype(int), OW - 1), np.minimum(((yy + 0.5) * O).astype(int), OH - 1)
    m = (mat_na(lambda dr: dr.polygon([px(*p) for p in da_giac], fill=255)) & trong)[Y, X]
    m = ndimage.binary_opening(m)              # bo tròn góc, bỏ răng lẻ
    sx, sy, hx, hy = tay[:4]
    v = np.array([hx - sx, hy - sy], float)
    dai = np.linalg.norm(v)
    v /= dai
    gx, gy = (X - AX) / S - sx, (Y - AY) / S - sy
    t = gx * v[0] + gy * v[1]                  # dọc tay: 0 = vai, dai = bàn tay
    toi, vua, sang, choi = mau
    ngang = np.zeros((ny, nx))                 # 0 = mép trái ống tay, 1 = mép phải (theo từng hàng)
    for y in np.nonzero(m.any(1))[0]:
        xs = np.nonzero(m[y])[0]
        ngang[y, xs] = (xs - xs.min() + 0.5) / (xs.max() - xs.min() + 1)
    if thang:                                  # 0..1 đo VUÔNG GÓC với trục tay => sọc sáng tối chạy thẳng theo tay
        u = gy * v[0] - gx * v[1]
        if u[m].size:
            ngang = np.clip((u - u[m].min()) / (np.ptp(u[m]) + 1e-6), 0, 1)
            if np.corrcoef(u[m], (gx + gy)[m])[0, 1] < 0:           # luôn sáng phía trên - trái
                ngang = 1 - ngang
    c = np.zeros((ny, nx, 3))
    c[:] = vua
    c[ngang < 0.34] = sang                     # khối tròn: sáng bên trái, tối bên phải
    c[ngang > 0.72] = toi
    cong = (0 if thang else 3.0) * (ngang - 0.5) ** 2            # mép giáp vai / cổ găng cong theo ống tròn
    vai = m & (t < 2.1 - cong)                 # giáp vai nhỏ, vòm sáng
    c[vai & (ngang <= 0.72)] = sang
    c[vai & (t < 1.1) & (ngang > 0.15) & (ngang < 0.55)] = choi
    c[vai & (t >= 1.5 - cong) & (ngang <= 0.72)] = choi            # mép giáp vai bắt sáng
    c[m & (t >= 2.1 - cong) & (t < 2.6 - cong)] = toi * 0.5        # bóng dưới giáp vai (không dùng đen)
    ria = ndimage.binary_dilation(m, structure=np.ones((3, 3))) & ~m & trong[Y, X]
    c[ria] = VIEN                              # viền liền ngăn tay với thân
    c[m & ~np.roll(m, -1, 1) & trong[Y, X]] = VIEN
    lop = Image.fromarray(np.dstack([c, (m | ria) * 255]).astype(np.uint8))
    return lop.resize((round(nx * O), round(ny * O)), Image.NEAREST).crop((0, 0, OW, OH))

def trong_tay(than, d, k=None):
    """vùng được vẽ ống tay: tay dính thân thì lấp các chấm ngăn; tay rời (kin=0) giữ khe đen, trừ ống có đốm giữa tay (lap)"""
    if d.get('kin', 1) or k in d.get('lap', ()) + d.get('dac', ()):
        return ruot_nguoi(than)
    b = np.array(than)
    da = (b[..., 3] > 128) & (b[..., :3].max(2) > 70)
    return ndimage.binary_dilation(da, iterations=2) & (b[..., 3] > 128)

def ve_ao(than, d, ao, dau, chan):
    """thân = giáp ngực liền; mỗi tay = ống tay riêng đè lên; đầu tay = găng"""
    W, H = ao.size
    giua = ruot(ao.crop((round(W * 0.19), 0, round(W * 0.81), H)))
    P = np.array(d['t'], float)
    v = P[2] - P[3]
    goc = float(np.degrees(np.arctan2(v[1], v[0])))
    c = P.mean(0)
    sc = max((np.ptp(P[:, 0]) + 2.2) * S / giua.width, (np.ptp(P[:, 1]) + 2.4) * S / giua.height)
    mau = bang_mau(ao)
    trong = trong_tay(than, d)
    vung = mat_na(lambda dr: dr.polygon([px(*p) for p in d['t']], fill=255))
    vung = ndimage.binary_dilation(vung, iterations=round(S * 1.5)) & trong & ~dau
    nguc = Image.new('RGBA', (OW, OH), tuple(int(x) for x in mau[0]) + (255,))
    dat(nguc, giua, sc, goc, c[0], c[1])
    a = np.array(nguc)
    a[..., 3] = np.where(vung, 255, 0)
    nen = phu(than, ~dau & ~chan, ao)
    nen.alpha_composite(Image.fromarray(a))
    for k, da_giac in enumerate(d['vat']):
        tam = np.mean(da_giac, 0)              # ống nào đi với tay nào: vai - bàn tay gần tâm đa giác nhất
        tay = d.get('thang') or min(d['tay'], key=lambda t: np.hypot((t[0] + t[2]) / 2 - tam[0], (t[1] + t[3]) / 2 - tam[1]))
        if 'truc' in d:
            tay = d['truc'][k]
        lop = np.array(ve_ong_tay(trong_tay(than, d, k), da_giac, tay, mau, d.get('thang', 0) or 'truc' in d))
        if k not in d.get('lap', ()):           # ống 'lap' = tay nằm TRƯỚC đầu: lấp đốm đen, không để đầu cắt
            lop[..., 3] = np.where(dau, 0, lop[..., 3])
        nen.alpha_composite(Image.fromarray(lop))
    i = DANG.index(d)
    ung = np.array(ve_ung(than, d, i, d['mau_gang'], NHAN[d['bo']]))[..., 3] > 0     # áo không đè nét lên ủng
    a = np.array(nen)
    a[..., 3] = np.where(ung, 0, a[..., 3])
    nen = Image.fromarray(a)
    for k in range(len(GANG[i])):
        nen.alpha_composite(ve_gang(than, i, k, d['mau_gang'], NHAN[d['bo']]))
    return nen

# ---------- găng + ủng: ôm đúng bàn tay / bàn chân trên hình gốc ----------
# bàn tay (x, y, hướng x, hướng y: từ cánh tay ra đầu ngón), bàn chân (x, y) của 15 dáng, đơn vị hạt
GANG = [
 [(-9.4,-7.8,-.8,.6), (8,-10.8,1,.4)], [(-5.6,-6,0,1), (1.8,-6.6,0,1)], [(1.2,-7,.2,1)],
 [(-10.6,-7.4,-.9,.5), (8.2,-11.4,1,0)], [(5.6,-8.4,.5,.9)], [(-6.8,-6.2,-.5,.85), (3.5,-11.6,.3,-1)],
 [(-13.4,-14.6,-1,-.5), (4.6,-14,1,-.5)], [(-7.8,-5.8,-.5,.85)], [(6.4,-15.4,.8,-.6), (-9.8,-5.4,0,1)],
 [(5.8,-11.4,1,.3), (-11.4,-7,-.4,.9)], [(-12.2,-9.8,-.5,.85), (3.4,-8.2,.5,.85)], [(-1.6,-5.6,.1,1), (-11.4,-12.6,-1,-.4)],
 [(-12.8,-11.8,-1,-.1)], [(-9.6,-6.6,-.8,.6)], [(-7,-6.2,-.2,1), (6.8,-6.2,.2,1)],
]
CHAN_O = [
 [(-2.9,-2),(1.6,-2.9)], [(-5.9,-2.7),(2.8,-3.1)], [(-5,-2.8),(-2.1,-3.6)], [(-4.3,-1.8),(4.9,-3.1)], [(-3.4,-3.5),(-.6,-2.6)],
 [(-6.1,-2.5),(3.8,-3.2)], [(-9.6,-3.2),(.7,-2.3)], [(-7.3,-1.8),(3.6,-3.3)], [(-2.9,-1.8),(6.5,-8.1)], [(-4.6,-2),(4.8,-5.4)],
 [(-6.6,-2.6),(1.7,-2.7)], [(-7.9,-2.6),(.9,-2.2)], [(-9.2,-3.3),(.8,-2.1)], [(-7.8,-2.2),(3.2,-3.2)], [(-3.9,-1.1),(4.1,-1.1)],
]
NHAN = dict(la=(176, 128, 62), da=(232, 176, 70), xuong=(128, 84, 52), dong=(132, 66, 42), bac=(104, 124, 160),
            vang=(60, 165, 235), kimcuong=(30, 104, 196), ngoc=(244, 192, 48), hacdiem=(176, 76, 236), dungnham=(255, 156, 24),
            lansu=(244, 196, 52), tuanloc=(246, 238, 226), void=(206, 70, 255))

def luoi_diem():
    """toạ độ ảnh của tâm từng điểm giáp (nửa hạt)"""
    nx, ny = int(np.ceil(OW / O)), int(np.ceil(OH / O))
    yy, xx = np.mgrid[0:ny, 0:nx]
    return np.minimum(((xx + 0.5) * O).astype(int), OW - 1), np.minimum(((yy + 0.5) * O).astype(int), OH - 1)

def to_lop(c, m):
    ny, nx = m.shape
    lop = Image.fromarray(np.dstack([c, m * 255]).astype(np.uint8))
    return lop.resize((round(nx * O), round(ny * O)), Image.NEAREST).crop((0, 0, OW, OH))

def ve_mon_nho(m, doc, mau, nhan):
    """tô 1 chiếc găng / ủng: m = hình (lưới điểm), doc = toạ độ dọc (0 = miệng, tăng dần ra mũi)"""
    toi, vua, sang, choi = mau
    c = np.zeros(m.shape + (3,))
    c[:] = vua
    c[m & ~np.roll(np.roll(m, 2, 0), 2, 1)] = sang          # sáng phía trên - trái
    c[m & ~np.roll(np.roll(m, -1, 0), -1, 1)] = toi         # tối phía dưới - phải
    c[m & (doc < 0.7)] = nhan                               # cổ găng / cổ ủng: màu nhấn của bộ
    c[m & (doc >= 0.7) & (doc < 1.2)] = toi * 0.45
    loi = ndimage.binary_erosion(m) & (doc >= 1.4)
    if loi.any():                                           # 1 điểm bắt sáng
        ys, xs = np.nonzero(loi)
        i = np.argmin(xs + ys)
        c[ys[i], xs[i]] = choi
    ria = ndimage.binary_dilation(m) & ~m
    c[ria] = VIEN
    return c, m | ria

def hinh_chan(than, ds, k):
    """các mảng da rời (không dính thân) của bàn chân thứ k: mảng nào gần chân nào thì thuộc chân đó"""
    a = np.array(than)
    da = (a[..., 3] > 128) & (a[..., :3].max(2) > 120)
    lab, n = ndimage.label(da)
    co = ndimage.sum(da, lab, range(1, n + 1))
    lon = 1 + int(np.argmax(co))
    chon = []
    for j, (cy, cx) in enumerate(ndimage.center_of_mass(da, lab, range(1, n + 1)), 1):
        cach = [np.hypot((cx - AX) / S - x, (cy - AY) / S - y) for x, y in ds]
        if j != lon and co[j - 1] > 20 and cach[k] < 2.3 and int(np.argmin(cach)) == k:
            chon.append(j)
    assert chon, 'không thấy bàn chân %s' % (ds[k],)
    return np.isin(lab, chon)

def ve_ung(than, d, i, mau, nhan):
    X, Y = luoi_diem()
    nen = Image.new('RGBA', (OW, OH))
    hong = np.mean(d['t'], 0)
    for k, (x, y) in enumerate(CHAN_O[i]):
        m = ndimage.binary_dilation(hinh_chan(than, CHAN_O[i], k), structure=np.ones((3, 3)), iterations=3)[Y, X]
        m = ndimage.binary_fill_holes(ndimage.binary_closing(np.pad(m, 3), iterations=1)[3:-3, 3:-3])
        v = np.array([x - hong[0], (y - hong[1]) * 2.0])      # ống chân chúc xuống là chính
        v /= np.linalg.norm(v)
        t = ((X - AX) / S) * v[0] + ((Y - AY) / S) * v[1]
        c, al = ve_mon_nho(m, t - t[m].min(), mau, nhan)
        nen.alpha_composite(to_lop(c, al))
    return nen

def ve_gang(than, i, k, mau, nhan):
    """chiếc găng thứ k của dáng i"""
    x, y, vx, vy = GANG[i][k]
    v = np.array([vx, vy], float)
    v /= np.linalg.norm(v)
    X, Y = luoi_diem()
    gx, gy = (X - AX) / S - x, (Y - AY) / S - y
    t, u = gx * v[0] + gy * v[1], gy * v[0] - gx * v[1]
    b = np.array(than)
    da = (b[..., 3] > 128) & (b[..., :3].max(2) > 120)
    da = ndimage.binary_closing(np.pad(da, 8), iterations=3)[8:-8, 8:-8]
    m = ndimage.binary_dilation(da, iterations=2)[Y, X] & (((t + 0.1) / 1.6) ** 4 + (u / 1.45) ** 4 <= 1)         # ô vuông bo góc
    m = ndimage.binary_opening(m)
    if not m.any():
        return Image.new('RGBA', (OW, OH))
    c, al = ve_mon_nho(m, t + 1.3, mau, nhan)                  # cổ găng thẳng
    return to_lop(c, al)


# ---------- Đỡ / Thương: thân giáp (không ống tay) + 2 ống tay giáp rời, game xoay ống tay theo tay ----------
HOP = [(-12, -13, 11, 11), (1, -13, 11, 11)]      # hộp (x, y, rộng, cao; hạt) quanh tay trái / phải ở dáng Đứng; đổi thì sửa TAY_HOP trong nhanvat.js

def than_khong_tay():
    s = Image.open('assets/nhan-vat/dung-luoi-khong-tay.png').convert('RGBA').resize((round(72 * S), round(64 * S)), Image.NEAREST)
    o = Image.new('RGBA', (OW, OH))
    o.paste(s.crop((round(36 * S - AX), round(52 * S - AY), round(36 * S - AX) + OW, round(52 * S - AY) + OH)), (0, 0))
    return o

def ve_ao_than(than0, d, ao, dau, chan):
    """thân giáp dáng Đứng KHÔNG tay (người không tay), chưa có ống tay / găng"""
    giua = ruot(ao.crop((round(ao.width * 0.19), 0, round(ao.width * 0.81), ao.height)))
    P = np.array(d['t'], float)
    v = P[2] - P[3]
    goc = float(np.degrees(np.arctan2(v[1], v[0])))
    c = P.mean(0)
    sc = max((np.ptp(P[:, 0]) + 2.2) * S / giua.width, (np.ptp(P[:, 1]) + 2.4) * S / giua.height)
    mau = bang_mau(ao)
    trong = ruot_nguoi(than0)
    vung = mat_na(lambda dr: dr.polygon([px(*p) for p in d['t']], fill=255))
    vung = ndimage.binary_dilation(vung, iterations=round(S * 1.5)) & trong & ~dau
    nguc = Image.new('RGBA', (OW, OH), tuple(int(x) for x in mau[0]) + (255,))
    dat(nguc, giua, sc, goc, c[0], c[1])
    a = np.array(nguc)
    a[..., 3] = np.where(vung, 255, 0)
    nen = phu(than0, ~dau & ~chan, ao)
    nen.alpha_composite(Image.fromarray(a))
    return nen

PART = [(-8, -11, 4, 6), (3, -10, 5, 5)]           # ô da của tay trái / phải ở dáng Đứng (hạt), = TAY_T / TAY_P trong nhanvat.js
TRUC_TAY = [(-6.2, -11.2, -7.2, -4.8), (4.2, -10.2, 7.0, -4.8)]     # trục vai -> đầu bàn tay của 2 tay (hạt)

def ve_ong_roi(d, ao, k):
    """họa tiết ống tay thứ k (0 trái, 1 phải): vai sáng, thân tay 1 màu + mép sáng / tối, cổ găng màu nhấn, găng. Tay Thương / Đỡ chỉ dày 2-3 hạt nên giữ ĐƠN GIẢN.
    Phủ kín hình chữ nhật của tay (nới 1 hạt), cắt trong hộp HOP[k]. Game xoay họa tiết theo tay rồi chỉ giữ phần trùng các ô da => viền + hình tay vẫn là lưới hạt chuẩn."""
    toi, vua, sang, choi = bang_mau(ao)
    gt, gv, gs, _ = d['mau_gang']
    nhan = np.array(NHAN[d['bo']], float)
    X, Y = luoi_diem()
    gx, gy = (X - AX) / S, (Y - AY) / S
    sx, sy, hx, hy = TRUC_TAY[k]
    v = np.array([hx - sx, hy - sy]); dai = np.linalg.norm(v); v /= dai
    t = (gx - sx) * v[0] + (gy - sy) * v[1]                  # dọc tay: 0 = vai, dai = đầu bàn tay
    u = (gy - sy) * v[0] - (gx - sx) * v[1]                  # ngang tay (đơn vị hạt), 0 = trục
    c = np.zeros(X.shape + (3,))
    c[:] = vua
    c[u < -0.35] = sang                                       # mép sáng phía trên - trái
    c[u > 0.55] = toi                                         # mép tối phía dưới - phải
    c[t < 1.5] = sang                                         # giáp vai
    c[(t >= 1.5) & (t < 1.9)] = toi * 0.55                    # bóng dưới giáp vai
    c[(t >= 1.0) & (t < 1.5) & (u < 0.2) & (u > -1.0)] = choi
    g = t >= dai - 2.1                                        # găng: cổ găng màu nhấn rồi găng cùng màu ủng
    c[g] = np.array(gv)
    c[g & (u < -0.35)] = np.array(gs)
    c[g & (u > 0.55)] = np.array(gt)
    c[g & (t < dai - 1.6)] = nhan
    x, y, w, h = PART[k]
    m = (gx >= x - 1) & (gx <= x + w + 1) & (gy >= y - 1) & (gy <= y + h + 1)
    nen = to_lop(c, m)
    x, y, w, h = HOP[k]
    return nen.crop((round(AX + x * S), round(AY + y * S), round(AX + (x + w) * S), round(AY + (y + h) * S)))

# ---------- đặt lên dáng ----------
def dat(nen, im, scale, goc, cx, cy, neo=None):
    """dán `im` (phóng đều `scale`, xoay `goc` độ theo kim đồng hồ) sao cho điểm neo nằm ở (cx, cy) hạt"""
    w, h = max(1, round(im.width * scale)), max(1, round(im.height * scale))
    p = im.resize((w, h), Image.LANCZOS)
    nx, ny = (w / 2, h / 2) if neo is None else (neo[0] * scale, neo[1] * scale)
    lop = Image.new('RGBA', (OW, OH))
    to = Image.new('RGBA', (OW * 3, OH * 3))
    X, Y = OW + AX + cx * S, OH + AY + cy * S
    to.paste(p, (round(X - nx), round(Y - ny)))
    to = to.rotate(-goc, resample=Image.BICUBIC, center=(X, Y))
    lop.paste(to.crop((OW, OH, OW * 2, OH * 2)))
    nen.alpha_composite(lop)

def px(x, y):
    return (AX + x * S, AY + y * S)

def mat_na(ve):
    m = Image.new('L', (OW, OH))
    ve(ImageDraw.Draw(m))
    return np.array(m) > 0

def mat(than):
    """điểm giữa 2 mắt (hạt)"""
    a = np.array(than).astype(int)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    m = (a[..., 3] > 200) & (r > 30) & (r < 130) & (r > g + 10) & (g > b + 8)
    m[:max(0, int(AY - 23 * S))] = False
    m[int(AY - 13.5 * S):] = False
    lab, n = ndimage.label(m)
    co = ndimage.sum(m, lab, range(1, n + 1))
    hai = np.argsort(co)[::-1][:2]
    c = np.array(ndimage.center_of_mass(m, lab, [i + 1 for i in hai]))
    return (c[:, 1].mean() - AX) / S, (c[:, 0].mean() - AY) / S

def dau_mask(m):
    cx, cy = m[0] + 2, m[1] - 1.5
    return mat_na(lambda d: d.ellipse([*px(cx - 7.6, cy - 7.5), *px(cx + 7.6, cy + 6.6)], fill=255))

# ---------- phủ kín da ----------
def dau_that(nguoi, i):
    """mặt nạ ĐÚNG hình đầu: đầu mọi dáng giống nhau => lấy đầu dáng số 4 rồi dời theo 2 mắt (dáng Đứng lấy theo chính nó)"""
    if i == 14:
        m = np.array(nguoi[14])[..., 3] > 128
        m[round(AY - 11.4 * S):] = False
        return m
    goc = np.array(nguoi[4])[..., 3] > 128
    goc[round(AY - 13.2 * S):] = False
    a, b = mat(nguoi[4]), mat(nguoi[i])
    m = ndimage.shift(goc.astype(float), ((b[1] - a[1]) * S, (b[0] - a[0]) * S), order=1) > 0.5
    m = ndimage.binary_dilation(m, iterations=2)
    m[round(AY + (b[1] + 3.6) * S):, round(AX + (b[0] + 5) * S):] = False    # góc dưới sau tai là vai, không phải đầu
    return m

def phu(than, vung, mau):
    """tô chất liệu `mau` lên mọi pixel da trong `vung`, giữ đậm nhạt + nét đen của thân người"""
    b = np.array(than).astype(float)
    da = (b[..., 3] > 128) & (b[..., :3].max(2) > 70)
    da = ndimage.binary_dilation(da, iterations=2) & (b[..., 3] > 60) & vung
    W, H = mau.size
    o = ruot(mau).convert('RGB')
    o = o.crop((o.width // 5, o.height // 6, o.width * 4 // 5, o.height * 5 // 6))
    k = 6 * S / o.width
    o = np.array(o.resize((round(o.width * k), max(1, round(o.height * k))), Image.LANCZOS))
    o = np.concatenate([o, o[:, ::-1]], 1)
    o = np.concatenate([o, o[::-1]], 0)                                       # lát gương cho liền mạch
    o = np.tile(o, (OH // o.shape[0] + 1, OW // o.shape[1] + 1, 1))[:OH, :OW].astype(float)
    sang = np.clip(b[..., :3].mean(2) / 222.0, 0, 1)[..., None]
    return Image.fromarray(np.dstack([o * sang, da * 255]).astype(np.uint8))

def ve_quan(than, d, quan, dau, chan):
    i = DANG.index(d)
    nen = phu(than, chan & ~dau, quan)                                         # lót kín chân
    nen.alpha_composite(ve_ung(than, d, i, bang_mau(quan), NHAN[d['bo']]))
    return nen

def do_mu(mu):
    """mép dưới chóp mũ (trán) + tâm lỗ mặt, tính theo px ảnh mũ"""
    a = np.array(mu)[..., 3] > 128
    H, W = a.shape
    hang = a[int(H * 0.8)]
    xs = np.nonzero(hang)[0]
    trai, phai = xs.min(), xs.max()
    giua = (trai + phai) // 2
    trong = np.nonzero(~hang[trai:phai])[0] + trai
    khe = np.split(trong, np.nonzero(np.diff(trong) > 1)[0] + 1)
    khe = max(khe, key=len)
    cx = (khe[0] + khe[-1]) / 2
    tran = []
    for x in range(int(cx - len(khe) * 0.3), int(cx + len(khe) * 0.3)):
        y = int(H * 0.8)
        while y > 0 and not a[y, x]:
            y -= 1
        tran.append(y)
    return cx, float(np.percentile(tran, 40)), phai - trai, len(khe)

# mũ 3 bộ mới: ảnh mũ nhìn nghiêng, có LỖ MẶT trong suốt (tools/nv_bo_moi.py ghi mu-lo.json = [tâm x lỗ, tâm y lỗ, rộng mũ, rộng lỗ] px).
# Đặt sao cho TÂM LỖ trùng điểm giữa 2 mắt; rong = bề rộng mũ trên màn (hạt); dx, dy = dịch thêm (hạt); cua = nửa rộng, nửa cao cửa sổ mắt (hạt)
MU_LO = json.load(open(MOI + 'mu-lo.json')) if os.path.exists(MOI + 'mu-lo.json') else {}
MU_MOI = dict(void=dict(rong=27, dx=0, dy=0.2, cua=(5.3, 2.4)))      # chỉ Void (mũ nhìn nghiêng, đục lỗ); Tuần Lộc + Lân Sư dùng mũ nhìn thẳng, đặt như 10 mũ cũ (do_mu)

def ve_mu_moi(than, d, mu):
    ten = d['bo']
    cx, cy, rong, rlo = MU_LO[ten][:4]
    c = MU_MOI[ten]
    m = mat(than)
    lop = Image.new('RGBA', (OW, OH))
    dat(lop, mu, c['rong'] * S / rong, 0, m[0] + c['dx'], m[1] + c['dy'], neo=(cx, cy))
    # cửa sổ mắt: dù lỗ mũ hơi lệch, 2 mắt vẫn luôn lộ trọn (khoét mũ quanh mắt, bo góc)
    a = np.array(lop)
    hx, hy = c['cua']
    cua = mat_na(lambda dr: dr.rounded_rectangle([*px(m[0] - hx, m[1] - hy), *px(m[0] + hx, m[1] + hy)], radius=S * 1.4, fill=255))
    a[..., 3] = np.where(cua, 0, a[..., 3])
    return Image.fromarray(a)

def ve_mu(than, d, mu, dau, chan):
    if d['bo'] in MU_MOI:
        lop = ve_mu_moi(than, d, mu)
    else:
        m = mat(than)
        cx, tran, rong, lo = do_mu(mu)
        lop = Image.new('RGBA', (OW, OH))
        # phóng sao cho lỗ mặt đủ chứa 2 mắt (~9,4 hạt) nhưng mũ không quá to
        sc = float(np.clip(9.4 * S / lo, 17.5 * S / rong, 20.5 * S / rong))
        dat(lop, mu, sc, 0, m[0] + 0.1, m[1] - 2.6, neo=(cx, tran))
    if 'truoc_mu' in d:                        # tay giơ cao nằm TRƯỚC vành mũ: khoét mũ đúng bằng hình ống tay
        a = np.array(lop)
        for k in d['truoc_mu']:
            tay = np.array(ve_ong_tay(trong_tay(than, d, k), d['vat'][k], d['truc'][k], [np.zeros(3)] * 4, True))[..., 3] > 0
            if k not in d.get('lap', ()):
                tay &= ~dau
            vien = ndimage.binary_dilation(tay, structure=np.ones((3, 3)), iterations=4) & ~tay
            a[vien & (a[..., 3] > 128)] = VIEN + (255,)               # viền liền quanh tay đè lên mũ
            a[..., 3] = np.where(tay, 0, a[..., 3])
        lop = Image.fromarray(a)
    return lop

def main():
    os.makedirs(RA, exist_ok=True)
    nguoi = than_nguoi()
    assert len(nguoi) == len(DANG)
    che = []
    for i, d in enumerate(DANG):
        day = max(p[1] for p in d['t'])
        def ve_chan(dr, d=d):
            for x, y, g in d['chan']:
                dr.ellipse([*px(x - 2.6, y - 2.4), *px(x + 2.6, y + 2.4)], fill=255)
        chan = mat_na(ve_chan)
        chan[:round(AY + (day - 0.5) * S) if i not in (8, 9) else 0] = False  # dáng đá: chân giơ cao hơn đáy thân
        chan[round(AY + min(day + 0.6, -2.5) * S):] = True
        che.append((dau_that(nguoi, i), chan))
    if os.environ.get('CHI_MOI'):
        ao, quan, mu = [], [], []
    else:
        ao = [cum('giap-la.png', 1)[0]] + cum('giap.png', 9)
        quan = [cum('quan-la.png', 1)[0]] + cum('quan.png', 9)
        mu = mu_cac()
    ten_lam = TEN_CU if not os.environ.get('CHI_MOI') else []
    for t in TEN_MOI:                          # 3 bộ mới: ảnh đã tách sẵn (nền trong, mũ có lỗ mặt trong suốt)
        ao.append(np.array(Image.open(MOI + t + '-ao.png')))
        quan.append(np.array(Image.open(MOI + t + '-quan.png')))
        mu.append(np.array(Image.open(MOI + t + '-mu.png')))
    ten_lam = ten_lam + TEN_MOI
    than0, xem, NEN = than_khong_tay(), {}, {}
    global BO_HIEN
    for ten, a, q, m in zip(ten_lam, ao, quan, mu):
        BO_HIEN = ten
        for loai, ve, im in (('ao', ve_ao, a), ('quan', ve_quan, q), ('mu', ve_mu, m)):
            dai = Image.new('RGBA', (OW * len(DANG), OH))
            for i, (than, d) in enumerate(zip(nguoi, DANG)):
                d['bo'], d['mau_gang'] = ten, bang_mau(Image.fromarray(q))    # găng cùng màu với ủng
                lop = ve(than, d, Image.fromarray(im), *che[i])
                dai.paste(lop, (OW * i, 0))
                xem.setdefault(ten, {}).setdefault(i, []).append(lop)
            dai.save(RA + '%s-%s.webp' % (loai, ten), 'WEBP', quality=90, method=6)
        NEN[ten] = [[int(x) for x in bang_mau(Image.fromarray(a))[1]], [int(x) for x in bang_mau(Image.fromarray(q))[1]]]
        # Đỡ / Thương: [thân giáp không tay | ống tay trái | ống tay phải]
        d14 = DANG[14]
        d14['bo'], d14['mau_gang'] = ten, bang_mau(Image.fromarray(q))
        pa = Image.fromarray(a)
        than_a = ve_ao_than(than0, d14, pa, *che[14])
        bw, bh = round(HOP[0][2] * S), round(HOP[0][3] * S)
        dai = Image.new('RGBA', (OW + 2 * bw, OH))
        dai.paste(than_a, (0, 0))
        ong = [ve_ong_roi(d14, pa, k) for k in (0, 1)]
        for k, o in enumerate(ong):
            dai.paste(o, (OW + k * bw, 0))
        dai.save(RA + 'tay-%s.webp' % ten, 'WEBP', quality=90, method=6)
    if len(sys.argv) > 1:                      # ảnh xem thử: mặc cả bộ
        os.makedirs(sys.argv[1], exist_ok=True)
        for ten, v in xem.items():
            o = Image.new('RGBA', (OW * 5, OH * 3), (59, 116, 72, 255))
            for i, than in enumerate(nguoi):
                t = than.copy()
                ao_, quan_, mu_ = v[i]
                for l in (quan_, ao_, mu_):
                    t.alpha_composite(l)
                o.alpha_composite(t, (OW * (i % 5), OH * (i // 5)))
            o.save('%s/%s.png' % (sys.argv[1], ten))
    print('GIAP_NEN =', json.dumps(NEN).replace(' ', ''))      # dán vào nhanvat.js (màu lót: [áo, quần] của từng bộ)
    print('xong', OW, OH, AX, AY)

main()
