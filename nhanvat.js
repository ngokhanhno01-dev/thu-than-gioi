/* NHÂN VẬT PIXEL (08/12/2026).
   DI CHUYỂN + ĐÁNH: dáng NGUYÊN cắt từ 2 dải ảnh mẫu (assets/nhan-vat/khung.js, tạo bằng tools/nv_cat_khung.py).
     KHÔNG xoay / co / ghép bộ phận (người dùng yêu cầu giữ nguyên vẹn từng bộ phận, không bóp méo).
   ĐỨNG, Lăn, Đỡ, Thương, Chết, ngồi thú: vẫn ghép 7 bộ phận (bo-phan.js) như trước.
   TRANG BỊ: 10 bộ, assets/trang-bi/ (tools/nv_xuat_dung.js rồi tools/nv_trang_bi_khung.py).
   Hình gốc quay mặt sang TRÁI (tai bên phải); nhìn sang phải thì lật.
   Phải nạp bo-phan.js + khung.js TRƯỚC file này.
   game.js gọi: new NV.Rig(); rig.update(dt, inp); rig.draw(ctx, x, y, {sit}); rig.startRoll(dur); */
(function (G) {
  'use strict';
  const PI = Math.PI, D2R = PI / 180;
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), lerp = (a, b, t) => a + (b - a) * t;

  // ===== THAM SỐ TINH CHỈNH =====
  const CFG = {
    fps: 24,               // tốc độ khung của chu kỳ Di chuyển (24 khung = 1 giây)
    danhGiay: 0.6,         // thời gian 1 đòn đánh TAY KHÔNG (giây) cho đủ 24 khung; 10/12/2026 giảm 1.0 -> 0.6 (tay không đầu game, dame bé; mỗi vũ khí sau này có nhịp riêng qua inp.atkT)
    kiem: false,           // cầm kiếm (gắn ở bàn tay)
    netNach: true,         // nét đen ngăn tay / chân với thân (giống ảnh ghép mẫu); false = chỉ viền ngoài, tay tách bằng màu bóng
    coHat: 2.1,            // 1 pixel nhân vật = bao nhiêu px thế giới trong game (ở pxu 0,30)
  };

  // ===== MÀU + BỘ PHẬN (cắt từ ảnh đứng mẫu, xem assets/nhan-vat/bo-phan.js) =====
  const M = G.NV_MANH;
  const DA = 1, MAT = 4, VIEN = 5, LUOI = 6, CAN = 7, DA4 = 8;            // 1,2,3,8 = các sắc da
  const MAU = [null, M.mau[0], M.mau[1], M.mau[2], M.mau[4], [0x08, 0x06, 0x04], [0xD5, 0xDD, 0xE4], [0x7A, 0x52, 0x30], M.mau[3]];
  const laDa = c => (c >= 1 && c <= 3) || c === DA4;
  const KY_TU = { a: 1, b: 2, c: 3, d: DA4, m: MAT, v: VIEN, s: LUOI, h: CAN };
  const luoi = rows => ({ w: rows[0].length, h: rows.length, d: Uint8Array.from(rows.join(''), c => KY_TU[c] || 0) });
  const manh = m => Object.assign(luoi(m.o), { x: m.x, y: m.y });        // x, y = góc trên trái ở dáng đứng
  const DAU = manh(M.dau), THAN = manh(M.than), TAY_T = manh(M.tayT), TAY_P = manh(M.tayP), CHAN_T = manh(M.chanT), CHAN = manh(M.chanP);
  const MATX = luoi(M.mat.o);
  const boNet = q => Object.assign({}, q, { d: q.d.map(c => c === VIEN ? 0 : c) });
  const TAY_T0 = boNet(TAY_T), TAY_P0 = boNet(TAY_P);                      // tay không kèm nét, dùng khi xoay xa dáng đứng
  const KIEM = luoi(['.s.', '.s.', '.s.', '.s.', '.s.', '.s.', '.s.', 'hhh', '.h.', '.h.']);   // kiếm thử (tắt mặc định)
  // lớp của từng ô (để biết chỗ nào cần nét ngăn)
  const L_CHAN = 1, L_TAY = 2, L_THAN = 3, L_DAU = 4;
  // ===== VỊ TRÍ KHỚP (pixel nhân vật; gốc = điểm đứng trên đất, y âm = lên) =====
  const KHOP = {
    vaiT: [-5, -10], vaiP: [4.5, -10],   // tâm xoay tay trái / phải
    nghiT: 22, nghiP: -22,               // góc tay có sẵn trong mảnh (dáng đứng mẫu): góc tư thế bằng số này thì không xoay
    hongT: [-4, -3], hongP: [4, -3],     // tâm xoay chân
    tayCamT: [-7, -7],                   // điểm bàn tay trái (cắm vũ khí)
    // VŨ KHÍ (BƯỚC 1 THEM-VU-KHI.md, người dùng chấm 11/12/2026 trên dáng Đứng, 2 hướng lấy chung):
    vkCam: [-7, -6.2],                   // điểm neo bàn tay cầm vũ khí ở dáng Đứng (hạt, hình quay trái)
    khienDx: 0, khienDy: 0,              // KHIÊN lúc Đỡ: dịch tâm khiên so với bàn tay (hạt), chỉnh nếu lệch
    khienDung: [7, -6.5],                // KHIÊN lúc ĐỨNG: neo tâm khiên ở bàn tay phải (chấm vàng người dùng chấm 11/12/2026, hạt, hình quay trái, gốc = điểm đứng)
    // CƯỠI THÚ (người dùng chốt 12/12/2026): ẨN khiên, kiếm thế chỗ khiên. Neo = chấm xanh người dùng chấm trên ảnh chụp (đo bằng tool, hạt, hình quay trái, gốc = điểm đứng)
    vkCuoi: [6.6, -6.7],                 // neo bàn tay cầm vũ khí lúc cưỡi (bàn tay phải, vẽ SAU thân: thân + tay đè lên kiếm, kiếm đè lên thú)
    vkLoCuoi: 1.05,                      // trượt kiếm dọc theo lưỡi (hạt) cho CHUÔI lộ ra khỏi tay một chút (người dùng nhờ 12/12/2026); 0 = chuôi nằm gọn dưới tay
    vkGocCuoi: 139,                      // hướng cán lúc cưỡi (độ, như vkGoc): đường người dùng vẽ lần 2 (12/12/2026), chĩa xéo xuống ra SAU lưng (về phía mông thú), kiểu xông pha
    khienDungTruoc: true,                // true = khiên vẽ TRÊN tay + thân (người dùng chốt 12/12/2026, vẽ sau thì bị che hết); false = vẽ sau thân
    vkGoc: -65,                          // hướng cán so với thẳng đứng (độ; âm = chếch về phía mặt) => ~25° trên mặt đất, chĩa ra trước (người dùng nhờ chúi xuống 12/2026, trước -50)
  };

  // ===== LƯỚI VẼ =====
  const W = 72, H = 64, OX = 36, OY = 52;        // (OX, OY) = điểm chân đứng trên đất
  // ma trận 2x3 [a b c d e f]: X = a*u + c*v + e ; Y = b*u + d*v + f
  const I = [1, 0, 0, 1, 0, 0];
  const nhan = (m, n) => [m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1], m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3], m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5]];
  const doi = (x, y) => [1, 0, 0, 1, x, y];
  const xoay = r => { const c = Math.cos(r), s = Math.sin(r); return [c, s, -s, c, 0, 0]; };   // dương = theo chiều kim đồng hồ
  const quanh = (x, y, r) => nhan(doi(x, y), nhan(xoay(r), doi(-x, -y)));
  const diem = (m, u, v) => [m[0] * u + m[2] * v + m[4], m[1] * u + m[3] * v + m[5]];
  // đặt bộ phận: điểm (px, py) của bộ phận nằm ở (x, y) của khung cha, xoay rot, co ngang sx
  const dat = (cha, px, py, x, y, rot, sx) => nhan(cha, nhan(doi(x, y), nhan(xoay(rot || 0), nhan([sx || 1, 0, 0, 1, 0, 0], doi(-px, -py)))));

  const LOP = new Uint8Array(W * H);
  // Lấy mẫu ngược nearest-neighbor: mỗi ô đích hỏi lại bộ phận => xoay không bị mờ, không lệch cỡ hạt
  // net = { len: [lớp bên dưới cần ngăn], khop: [x, y] (gần khớp vai thì không kẻ) }
  function dan(buf, part, m, lop, net) {
    const det = m[0] * m[3] - m[1] * m[2];
    if (!det) return;
    const goc = [diem(m, 0, 0), diem(m, part.w, 0), diem(m, 0, part.h), diem(m, part.w, part.h)];
    const x0 = Math.max(0, Math.floor(Math.min(...goc.map(p => p[0])) + OX)), x1 = Math.min(W, Math.ceil(Math.max(...goc.map(p => p[0])) + OX));
    const y0 = Math.max(0, Math.floor(Math.min(...goc.map(p => p[1])) + OY)), y1 = Math.min(H, Math.ceil(Math.max(...goc.map(p => p[1])) + OY));
    const o = [], mau = [];
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
      const X = x - OX + 0.5 - m[4], Y = y - OY + 0.5 - m[5];
      const u = Math.floor((m[3] * X - m[2] * Y) / det + 1e-6), v = Math.floor((-m[1] * X + m[0] * Y) / det + 1e-6);
      if (u < 0 || v < 0 || u >= part.w || v >= part.h) continue;
      const c = part.d[v * part.w + u];
      if (c) { o.push(y * W + x); mau.push(c); }
    }
    if (net) {
      const trong = new Set(o);
      for (const i of o) for (const j of [i - 1, i + 1, i + W, i - W]) {
        if (trong.has(j) || !laDa(buf[j]) || !net.len.includes(LOP[j])) continue;
        if (LOP[j] !== L_CHAN && net.khop && net.khop.some(k => Math.hypot(j % W - OX + 0.5 - k[0], ((j / W) | 0) - OY + 0.5 - k[1]) < 2.5)) continue;
        buf[j] = CFG.netNach ? VIEN : 3;
      }
    }
    for (let k = 0; k < o.length; k++) { buf[o[k]] = mau[k]; LOP[o[k]] = lop; }
  }

  // ===== TƯ THẾ =====
  // aL/aR: góc tay trái/phải trên màn hình (độ). aL dương = dang ra trái; aR âm = dang ra phải
  // zL/zR: 0 = sau thân, 1 = trước thân, 2 = trước cả đầu.  mat: 0 giữa mặt, -2 nhìn nghiêng, 1 nghiêng ngược lại
  // lx/ly/lr = chân trái (dịch x, dịch y, góc), rx/ry/rr = chân phải.  tx = bề ngang thân.  hx = dịch đầu
  const CHUAN = { aL: 22, aR: -22, zL: 0, zR: 0, mat: 0, hx: 0, tx: 1, lx: 0, ly: 0, lr: 0, rx: 0, ry: 0, rr: 0, nga: 0, dx: 0, lun: 0, tr: 0, vL: 0, vR: 0 };
  const T = o => Object.assign({}, CHUAN, o);

  // DI CHUYỂN + ĐÁNH: dáng NGUYÊN cắt từ 2 dải ảnh mẫu (khung.js), không xoay / co / ghép bộ phận
  const K = G.NV_KHUNG;
  const ANH = new Image(); ANH.src = K.anh;
  const DANG = bo => f => K.dang.find(d => d.bo === bo && f >= d.tu && f <= d.den);
  const NEO = G.VK_NEO || { goc: -65, di: {}, diBo: [] };
  const DANH_SEQ = [];                                                    // 24 khung Đánh theo thứ tự dáng mới (NEO.danhThuTu), mỗi dáng giữ số khung gốc
  (NEO.danhThuTu || K.dang.map((d, i) => i).filter(i => K.dang[i].bo === 'danh'))
    .forEach(i => { const d = K.dang[i]; for (let f = d.tu; f <= d.den; f++) DANH_SEQ.push(d); });
  const tuTheDanh = f => DANH_SEQ[clamp(f, 1, DANH_SEQ.length) - 1];   // f = khung 1..24
  const tuTheDi = f => {                                                 // dáng Đi bị gạch bỏ (NEO.diBo): khung của nó giữ dáng kế bên
    const d = DANG('di')(f);
    return d && NEO.diBo.includes(K.dang.indexOf(d)) ? K.dang[f <= 15 ? 2 : 4] : d;
  };
  function tuTheDung(t) {                                               // đứng thở
    const p = T({ zL: 1, zR: 1 }), tho = 0.5 + 0.5 * Math.sin(t * 2.6);
    p.nhay = tho > 0.6 ? 1 : 0; if (tho > 0.85) { p.aL += 4; p.aR -= 4; }
    return p;
  }

  // đặt tay: xoay quanh khớp vai theo độ chênh với dáng đứng; giơ cao thì nâng khớp lên; vL / vR kéo vai vào trong
  function matTay(than, p, trai) {
    const a = trai ? p.aL : p.aR, cao = clamp((Math.abs(a) - 90) / 60, 0, 1), v = trai ? KHOP.vaiT : KHOP.vaiP;
    const part = trai ? TAY_T : TAY_P, vao = (trai ? p.vL : p.vR) || 0;
    const hep = (1 - p.tx) * 5, dich = (trai ? 1 : -1) * Math.round(vao + hep - cao * 2 + (Math.abs(a - (trai ? KHOP.nghiT : KHOP.nghiP)) > 35 ? 1 : 0));   // xoay xa: ép vào 1 hạt cho khỏi rời vai
    return dat(than, v[0] - part.x, v[1] - part.y, v[0] + dich, v[1] - Math.round(cao * 6), (a - (trai ? KHOP.nghiT : KHOP.nghiP)) * D2R);
  }

  // biến đổi chung cả người (ngã khi chết, quay khi lăn)
  function gocNguoi(o) {
    if (o.quayHet) return nhan(doi(0, -(o.nang || 0)), quanh(0, -14, o.quayHet));
    if (o.nga90) return nhan(doi(0, -Math.abs(Math.sin(o.nga90)) * 7), xoay(o.nga90));
    return I;
  }

  // ===== GHÉP 1 KHUNG VÀO LƯỚI =====
  // p = tư thế; o = { sit, quayHet (rad, xoay cả người quanh giữa), nang, nga90 (rad, ngã quanh chân) }
  function ghep(buf, p, o) {
    buf.fill(0); LOP.fill(0);
    const R = Math.round;
    const goc = gocNguoi(o);
    const dx = R(p.dx || 0), nhay = R(p.nhay || 0), len = R(p.lun || 0) - nhay;   // dịch của phần thân trên
    const than = nhan(goc, nhan(doi(dx, len), quanh(0, -4, (p.nga || 0) * D2R)));
    const khopVai = [KHOP.vaiT, KHOP.vaiP].map(v => diem(than, v[0], v[1]));
    const tay = trai => {
      const z = trai ? p.zL : p.zR, m = matTay(than, p, trai), part = trai ? TAY_T : TAY_P;
      if (CFG.kiem && trai) {
        const cam = diem(m, KHOP.tayCamT[0] - part.x, KHOP.tayCamT[1] - part.y);
        dan(buf, KIEM, dat(I, 1.5, 8.5, cam[0], cam[1], p.aL * D2R + 90 * D2R), L_TAY);
      }
      const xa = Math.abs((trai ? p.aL - KHOP.nghiT : p.aR - KHOP.nghiP)) > 25 || z === 0;
      dan(buf, xa ? (trai ? TAY_T0 : TAY_P0) : part, m, L_TAY, z > 0 && xa ? { len: z > 1 ? [L_THAN, L_DAU] : [L_THAN], khop: khopVai } : null);
    };
    if (p.zR === 0 && !p.khongTay) tay(false);
    if (p.zL === 0 && !p.khongTay) tay(true);
    {
      const nhac = nhay >= 1 ? -1 : 0;                                   // nhún cao thì chân nhấc theo, không hở hông
      // Khi cưỡi nhìn 3/4: chỉ lộ chân gần camera; chân được gập nhẹ và áp vào sườn thú.
      // Chân còn lại nằm phía xa, được thân thú che để tránh hai chân chồng thành một khối.
      const dsChan = o.sit
        ? [[CHAN_T, KHOP.hongT, -1, 1, 12], [CHAN, KHOP.hongP, 1, 1, -12]]
        : [[CHAN, KHOP.hongP, p.rx, p.ry, p.rr], [CHAN_T, KHOP.hongT, p.lx, p.ly, p.lr]];
      for (const [part, h, ox, oy, r] of dsChan) {
        if (o.anChan && part === (o.anChan === 'T' ? CHAN_T : CHAN)) continue;   // ẩn 1 chân (đang cưỡi)
        dan(buf, part, dat(goc, h[0] - part.x, h[1] - part.y, h[0] + R(ox) + dx, h[1] + R(oy) + nhac, r * D2R), L_CHAN);
      }
    }
    const day = THAN.y + THAN.h;
    dan(buf, THAN, dat(nhan(than, quanh(0, day - THAN.h / 2, (p.tr || 0) * D2R)), -THAN.x, THAN.h, 0, day, 0, p.tx), L_THAN, { len: [L_CHAN, L_TAY], khop: khopVai });
    if (p.zR === 1 && !p.khongTay) tay(false);
    if (p.zL === 1 && !p.khongTay) tay(true);
    const dau = nhan(than, doi(DAU.x + R(p.hx), DAU.y));
    dan(buf, DAU, dau, L_DAU);
    const mat = R(p.mat), nghieng = mat <= -2;
    M.mat.x.forEach((x, i) => {
      // mắt là vạch DỌC, chỉ dời theo đầu khi nghiêng nhẹ (không xoay cho khỏi vỡ); ngã / lăn thì xoay theo
      const u = x - DAU.x + (nghieng ? -2 - i : mat), v = M.mat.y - DAU.y;
      if (o.nga90 || o.quayHet) { dan(buf, MATX, nhan(dau, doi(u, v)), L_DAU); return; }
      const c = diem(dau, u + 0.5, v + MATX.h / 2);
      dan(buf, MATX, doi(Math.floor(c[0]), Math.round(c[1] - MATX.h / 2)), L_DAU);
    });
    if (p.zR === 2 && !p.khongTay) tay(false);
    if (p.zL === 2 && !p.khongTay) tay(true);
    // dọn hạt lẻ do xoay (ô chỉ dính 1 cạnh)
    const le = [];
    for (let i = W; i < W * (H - 1); i++) if (laDa(buf[i]) && LOP[i] !== L_CHAN && !!buf[i - 1] + !!buf[i + 1] + !!buf[i - W] + !!buf[i + W] <= 1) le.push(i);
    for (const i of le) buf[i] = 0;
    // VIỀN ĐEN LIỀN KHỐI: ô trống kề (trên/dưới/trái/phải) 1 ô có màu => đen
    const vien = [];
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const i = y * W + x;
      if (buf[i]) continue;
      if ((x > 0 && buf[i - 1]) || (x < W - 1 && buf[i + 1]) || (y > 0 && buf[i - W]) || (y < H - 1 && buf[i + W])) vien.push(i);
    }
    for (const i of vien) buf[i] = VIEN;
    return than;
  }

  // ===== LƯỚI -> CANVAS =====
  class Tam {
    constructor() {
      this.c = document.createElement('canvas'); this.c.width = W; this.c.height = H;
      this.g = this.c.getContext('2d'); this.img = this.g.createImageData(W, H);
      this.buf = new Uint8Array(W * H);
      this.cm = document.createElement('canvas'); this.cm.width = W; this.cm.height = H;   // mặt nạ các ô da của tay (Đỡ / Thương mặc giáp)
      this.gm = this.cm.getContext('2d'); this.im = this.gm.createImageData(W, H);
      this.cn = document.createElement('canvas'); this.cn.width = W; this.cn.height = H;     // lớp LÓT màu giáp dưới mọi ô da (trừ đầu): chỗ giáp ảnh lệch / hở vẫn không lộ da
      this.gn = this.cn.getContext('2d'); this.in = this.gn.createImageData(W, H);
    }
    // o = { sit, bong, lat, flash, quayHet, nang, nga90 }
    ve(p, o) {
      o = o || {};
      const than = ghep(this.buf, p, o), d = this.img.data, buf = this.buf;
      d.fill(0);
      const to = (x, y, r, g, b, a) => {
        if (o.lat) x = 2 * OX - 1 - x;
        if (x < 0 || y < 0 || x >= W || y >= H) return;
        const k = (y * W + x) * 4;
        d[k] = r; d[k + 1] = g; d[k + 2] = b; d[k + 3] = a;
      };
      if (o.bong !== false && !o.sit) {                                  // bóng elip xanh rêu đậm
        const rx = 9.2 - (p.nhay || 0) * 0.4 + (o.nga90 ? 5 : 0), ry = 3.4, cx = Math.round((p.dx || 0) + (o.nga90 ? Math.sin(o.nga90) * 14 : 0));
        for (let y = -4; y <= 4; y++) for (let x = -18; x <= 18; x++)
          if (((x + 0.5) / rx) ** 2 + ((y + 0.5) / ry) ** 2 <= 1) to(OX + cx + x, OY + y, 0, 0, 0, 125);
      }
      for (let i = 0; i < buf.length; i++) {
        const c = buf[i]; if (!c) continue;
        let [r, g, b] = MAU[c];
        if (o.flash && c !== VIEN) { r = lerp(r, 255, o.flash); g = lerp(g, 40, o.flash); b = lerp(b, 40, o.flash); }
        to(i % W, (i / W) | 0, r, g, b, 255);
      }
      this.g.putImageData(this.img, 0, 0);
      if (o.nen) {
        const m = this.in.data;
        m.fill(0);
        for (let i = 0; i < buf.length; i++) {
          if (!buf[i] || !laDa(buf[i]) || LOP[i] === L_DAU) continue;
          const x = i % W, X = o.lat ? 2 * OX - 1 - x : x; if (X < 0 || X >= W) continue;
          const c = LOP[i] === L_CHAN ? o.nen[1] : o.nen[0], q = (((i / W) | 0) * W + X) * 4; if (!c) continue;   // lót chỉ phủ phần có mặc (áo / quần mặc riêng)
          m[q] = c[0]; m[q + 1] = c[1]; m[q + 2] = c[2]; m[q + 3] = 255;
        }
        this.gn.putImageData(this.in, 0, 0);
      }
      if (o.maskTay) {                                                   // mặt nạ các ô DA của 2 tay (đã tính che khuất bởi đầu / thân): giáp phủ đúng chừng đó
        const m = this.im.data;
        m.fill(0);
        for (let i = 0; i < buf.length; i++) {
          if (!buf[i] || !laDa(buf[i]) || LOP[i] !== L_TAY) continue;
          const x = i % W, X = o.lat ? 2 * OX - 1 - x : x; if (X < 0 || X >= W) continue;
          m[(((i / W) | 0) * W + X) * 4 + 3] = 255;
        }
        this.gm.putImageData(this.im, 0, 0);
      }
      return than;
    }
  }

  // ===== TRANG BỊ: ảnh đã đặt sẵn lên 15 dáng (tools/nv_trang_bi_khung.py), game chỉ vẽ đè =====
  const BO_TB = ['la', 'da', 'xuong', 'dong', 'bac', 'vang', 'kimcuong', 'ngoc', 'hacdiem', 'dungnham', 'lansu', 'tuanloc', 'void'];
  const GIAP_NEN = {"la":[[61,135,37],[66,121,36]],"da":[[116,64,37],[95,58,38]],"xuong":[[133,112,90],[189,171,140]],"dong":[[158,87,52],[148,88,48]],"bac":[[146,148,159],[150,160,178]],"vang":[[222,162,51],[227,157,55]],"kimcuong":[[10,168,210],[56,182,245]],"ngoc":[[39,139,60],[91,145,55]],"hacdiem":[[68,55,84],[50,44,77]],"dungnham":[[94,57,51],[102,54,46]],"lansu":[[217,125,73],[219,107,44]],"tuanloc":[[204,70,41],[161,55,39]],"void":[[33,25,71],[32,25,72]]};   // màu lót [áo, quần] từng bộ, do tools/nv_trang_bi_khung.py in ra
  const TB_O = { w: 34, h: 41, ax: 17, ay: 36, dung: 14 };              // cỡ 1 ô (hạt), điểm đứng trong ô, số ô dáng Đứng
  const tbKho = {};
  function tbAnh(ten) {                                                 // nạp lười, chỉ món đang mặc
    let a = tbKho[ten];
    if (!a) { a = tbKho[ten] = new Image(); a.src = 'assets/trang-bi/' + ten + '.webp'; }
    return a.complete && a.naturalWidth ? a : null;
  }
  // vẽ 1 món lên dáng số i; ctx đang ở đơn vị HẠT, gốc = điểm đứng, đã lật sẵn
  function veMon(ctx, ten, i) {
    const a = tbAnh(ten); if (!a) return;
    const w = a.naturalWidth / 15;
    ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(a, i * w, 0, w, a.naturalHeight, -TB_O.ax, -TB_O.ay, TB_O.w, TB_O.h);
  }
  // Đỡ / Thương: giáp = thân (không ống tay) + họa tiết ống tay đi theo tay (tools/nv_trang_bi_khung.py -> tay-<bộ>.webp = [thân | tay trái | tay phải])
  const TAY_HOP = [[-12, -13, 11, 11], [1, -13, 11, 11]];               // hộp (x, y, rộng, cao; hạt) của 2 ống tay ở dáng Đứng, khớp HOP trong tool
  function veThanGiap(ctx, ten) {                                       // thân giáp không tay; ctx đang ở hệ của `than`
    const a = tbAnh('tay-' + ten); if (!a) return false;
    const s = a.naturalHeight / TB_O.h;
    ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(a, 0, 0, Math.round(TB_O.w * s), a.naturalHeight, -TB_O.ax, -TB_O.ay, TB_O.w, TB_O.h);
    return true;
  }
  function veOngTay(ctx, ten, than, p, trai) {                          // ống tay đi theo đúng ma trận của tay da (matTay)
    const a = tbAnh('tay-' + ten); if (!a) return;
    const s = a.naturalHeight / TB_O.h, k = trai ? 0 : 1, h = TAY_HOP[k], part = trai ? TAY_T : TAY_P;
    const bw = Math.round(h[2] * s), sx = Math.round(TB_O.w * s) + k * bw;
    ctx.save(); ctx.transform(...matTay(than, p, trai));
    ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(a, sx, 0, bw, Math.round(h[3] * s), h[0] - part.x, h[1] - part.y, h[2], h[3]);
    ctx.restore();
  }


  // ===== ÁO CHOÀNG (ảnh assets/trang-bi/choang-<bộ>.webp, tools/nv_ao_choang.py) =====
  // Gắn CHẶT vào cổ: mỗi dáng có điểm cổ sau gáy [x, y] (hạt, gốc = điểm đứng, y âm = lên) + góc nghiêng (độ, dương = cùng chiều kim đồng hồ khi nhìn ảnh mẫu quay mặt TRÁI)
  // => áo luôn nghiêng theo thân. Vẽ SAU cùng phía lưng (trước thân người). Dáng Đứng (cuối bảng) dùng cho cả dáng ghép mảnh: áo đi theo ma trận `than` (thở, ngã, lăn).
  const CHOANG_NEO = {"la":[0.615,0.1,289,401],"da":[0.528,0.1,290,408],"xuong":[0.52,0.1,286,403],"dong":[0.501,0.1,294,409],"bac":[0.477,0.1,294,408],"vang":[0.463,0.1,300,423],"kimcuong":[0.477,0.1,276,414],"ngoc":[0.473,0.1,282,417],"hacdiem":[0.462,0.1,282,420],"dungnham":[0.461,0.1,291,422],"tuanloc":[0.473,0.1,636,540,0.734],"void":[0.478,0.1,637,595,0.808],"lansu":[0.407,0.1,612,556,0.786]};   // [tỉ lệ x cổ áo, tỉ lệ y cổ áo, rộng ảnh, cao ảnh, (tuỳ chọn) hệ số thu chiều cao cho áo choàng khổ rộng]
  const CHOANG_CO = { cao: 18.5, lui: -1.0, xoe: -5, nang: -1.4 };   // lui = dời áo ra phía lưng, nang = nâng cổ áo lên (chui sau gáy), cả hai tính bằng hạt; xoe = góc xoè thêm cho gấu áo bay ra sau (độ)                                           // chiều cao áo (hạt); rộng theo tỉ lệ ảnh
  const CHOANG_DANG = [                                                    // 6 Đi, 8 Đánh, 1 Đứng: [x cổ, y cổ, góc nghiêng]
    [1.2,-10.8,0],[0.8,-11.8,0],[-0.3,-12.2,3],[2.6,-10.8,-3],[1.6,-10.8,6],[1.2,-12.5,3],[2.1,-12.5,10],[-0.3,-12.9,0],[0.7,-11.5,-12],[-0.4,-11.5,-8],[1.2,-12.8,0],[2.1,-12.4,2],[2.0,-12.5,10],[2.0,-12.2,3],[4.9,-10.8,0]
  ];
  function veChoang(ctx, ten, i) {                                         // ctx: đơn vị HẠT, gốc = điểm đứng, đã lật sẵn
    const a = tbAnh('choang-' + ten), n = CHOANG_NEO[ten], d = CHOANG_DANG[i]; if (!a || !n || !d) return;
    const h = CHOANG_CO.cao * (n[4] || 1), w = h * n[2] / n[3];
    ctx.save(); ctx.translate(d[0], d[1] + CHOANG_CO.nang); ctx.rotate((d[2] + CHOANG_CO.xoe) * D2R);
    ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(a, -n[0] * w + CHOANG_CO.lui, -n[1] * h, w, h);
    ctx.restore();
  }

  // Vẽ 1 dáng nguyên: (x, y) = điểm đứng, k = số px canvas cho 1 hạt nhân vật
  function veDang(ctx, d, x, y, k, o) {
    o = o || {};
    const s = k / K.hat;
    ctx.save();
    ctx.translate(x, y); if (o.lat) ctx.scale(-1, 1);                    // ảnh mẫu quay mặt sang trái
    if (o.bong !== false) {
      ctx.fillStyle = 'rgba(0,0,0,0.49)';
      ctx.beginPath(); ctx.ellipse((d.lech || 0) * k, 0, d.bong * k, 3.2 * k, 0, 0, PI * 2); ctx.fill();
    }
    ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
    if (o.eq && o.eq.choang) { ctx.save(); ctx.scale(k, k); veChoang(ctx, o.eq.choang, K.dang.indexOf(d)); ctx.restore(); }   // áo choàng ở phía lưng: vẽ TRƯỚC thân
    const di = K.dang.indexOf(d), bang = d.bo === 'di' ? NEO.di : d.bo === 'danh' ? NEO.danh : null;
    let neo = o.vk && bang ? bang[di] : null;
    if (!neo && o.vk && d.bo === 'danh' && (o.vk.loai === 'cung' || o.vk.loai === 'no')) neo = NEO.danh[{ 12: 11, 7: 8, 13: 9 }[di]];   // bắn: giữ vũ khí ở neo dáng liền trước để thấy dây (dáng 12 / 7 / 13 chưa chấm neo)                          // vũ khí vẽ SAU thân (dưới ảnh dáng): bàn tay che chuôi; dáng chưa chấm neo thì ẩn
    const gl = o.vk && G.VK_GOC_LOAI && G.VK_GOC_LOAI[o.vk.loai];                // góc riêng theo loại (Thương)
    let gocVk = gl && gl[d.bo] != null ? gl[d.bo] : d.bo === 'danh' && NEO.danhGoc && NEO.danhGoc[di] != null ? NEO.danhGoc[di] : NEO.goc;
    if (o.vk && o.vk.loai === 'cung' && o.vk.nham > 0) gocVk += (-8 - gocVk) * o.vk.nham;   // đang giương: cung dựng gần thẳng
    if (neo) { ctx.save(); ctx.scale(k, k); veVuKhiTai(ctx, o.vk, neo[0], neo[1], (G.VK_LAT && G.VK_LAT[o.vk.loai] ? latGoc(gocVk) : gocVk) * D2R)   /* VK_LAT: cầm NGƯỢC = lật hướng cán theo chiều dọc (180 - góc), đầu chỉa xuống ra phía ngoài, không xoay vào người */; ctx.restore(); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high'; }
    if (ANH.complete && ANH.naturalWidth) ctx.drawImage(ANH, d.x, d.y, d.w, d.h, d.ox * s, d.oy * s, d.w * s, d.h * s);
    const eq = o.eq;
    if (eq) {
      const i = K.dang.indexOf(d);
      ctx.scale(k, k);
      if (eq.quan) veMon(ctx, 'quan-' + eq.quan, i); if (eq.giap) veMon(ctx, 'ao-' + eq.giap, i);
      if (eq.mu) veMon(ctx, 'mu-' + eq.mu, i);
    }
    // KHIÊN lúc Đi / Đánh (12/12/2026): tâm mặt khiên ở chấm xanh người dùng chấm (NEO.khienDi / khienDanh), vẽ TRÊN dáng + giáp (đè lên tay), đứng thẳng
    const bk = o.kh && (d.bo === 'di' ? NEO.khienDi : d.bo === 'danh' ? NEO.khienDanh : null), kn = bk && bk[di];
    if (kn) { ctx.save(); if (!eq) ctx.scale(k, k); veKhienTai(ctx, o.kh, kn[0], kn[1]); ctx.restore(); }
    ctx.restore();
  }

  // ===== VŨ KHÍ CẦM TAY =====
  // ảnh: assets/vu-khi/<loai>-<bac 01..11>.png, số liệu window.VU_KHI_ANH (assets/vu-khi/vu-khi.js, tools/vk_cat_anh.py)
  const VK_ANH = {};
  const VK_TO = 1.3, KH_TO = 1.15;   // phóng to khi vẽ (vũ khí / khiên), quanh điểm cầm; khiên to hơn nữa sẽ che gần hết người
  // CÔNG CỤ cầm tay (15/12/2026): loại 'cc-riu' / 'cc-cup' / 'cc-liem' dùng chung đường vẽ vũ khí. Ảnh assets/cong-cu/<riu|cuoc|liem>-<bậc>.png (đứng thẳng, đầu lên, lưỡi rìu quay TRÁI nên KHÔNG soi gương).
  // Số liệu khung + điểm cầm (đo từ ảnh 15/12/2026): điểm cầm = TÂM CÁN ở hàng cầm của từng bậc (x theo từng bậc, cán Rìu / Liềm lệch phải ~74% bề ngang ảnh, Cúp ở giữa), y cố định như Rìu / Búa vũ khí (tay nắm gần cuối cán,
  // Rìu 71% chiều cao vật; Cúp / Liềm 80% như Búa / Kiếm); dai = cao khung khi vẽ (hạt), chọn để chiều dài vật bằng Rìu / Búa vũ khí (~19-21 hạt).
  const CC_SO = { 'cc-riu': { w: 226, h: 424, y: 0.72, dai: 20, x: [0.741, 0.739, 0.754, 0.763, 0.77, 0.746, 0.772, 0.794, 0.779, 0.779, 0.768] }, 'cc-cup': { w: 278, h: 412, y: 0.813, dai: 22.4, x: [0.543, 0.509, 0.513, 0.514, 0.486, 0.489, 0.495, 0.496, 0.495, 0.493, 0.507] }, 'cc-liem': { w: 252, h: 419, y: 0.82, dai: 21, x: [0.738, 0.742, 0.754, 0.758, 0.778, 0.738, 0.762, 0.798, 0.802, 0.802, 0.782] } };
  const CC_ANH = {}; for (const k in CC_SO) { const c = CC_SO[k]; CC_ANH[k] = c.x.map(x => ({ w: c.w, h: c.h, cam: { cam: [x, c.y], dai: c.dai } })); }   // CC_ANH[loai][bậc - 1]
  const CC_FILE = { 'cc-riu': 'riu', 'cc-cup': 'cuoc', 'cc-liem': 'liem' };
  function anhVuKhi(loai, bac) {
    const ten = loai + '-' + String(bac).padStart(2, '0');
    if (!VK_ANH[ten]) { VK_ANH[ten] = new Image(); VK_ANH[ten].src = CC_FILE[loai] ? 'assets/cong-cu/' + CC_FILE[loai] + '-' + String(bac).padStart(2, '0') + '.png' : 'assets/vu-khi/' + ten + '.png'; }
    return VK_ANH[ten];
  }
  // khung + điểm cầm của (loại, bậc): đồ sự kiện (bậc 12, 13) có số liệu riêng (su-kien.js)
  const ttVK = (loai, bac) => { if (CC_ANH[loai]) return CC_ANH[loai][Math.max(0, Math.min(10, (bac | 0) - 1))]; const t = G.VU_KHI_ANH && G.VU_KHI_ANH[loai]; return t && t.rieng && t.rieng[bac] || t; };
  // ctx: đơn vị HẠT, gốc = điểm đứng, đã lật sẵn; m = ma trận tay trước (matTay) => vũ khí đi theo tay khi tay xoay (Đỡ, Thương, Lăn, Chết)
  function veVuKhi(ctx, vk, m, neo, part, goc, lo) {                         // neo / part / goc: điểm bàn tay, mảnh tay, hướng cán riêng (lúc cưỡi); không có thì tay trái + KHOP.vkCam + KHOP.vkGoc
    const tt = ttVK(vk.loai, vk.bac), a = anhVuKhi(vk.loai, vk.bac), nc = neo || KHOP.vkCam, pt = part || TAY_T;
    if (!tt || !tt.cam || !a.complete || !a.naturalWidth) return;
    const c = diem(m, nc[0] - pt.x, nc[1] - pt.y);
    const gl = G.VK_GOC_LOAI && G.VK_GOC_LOAI[vk.loai];                      // góc riêng theo loại (Thương): chỉ khi không truyền góc (lúc cưỡi vẫn dùng góc cưỡi)
    let gd = goc == null ? (gl && gl.dung != null ? gl.dung : KHOP.vkGoc) : goc; if (G.VK_LAT && G.VK_LAT[vk.loai]) gd = latGoc(gd);   // VK_LAT: lật dọc hướng cán (giữ nguyên chuyển động theo tay)
    const rad = Math.atan2(m[1], m[0]) + gd * D2R;
    if (lo) { c[0] += Math.sin(rad) * lo; c[1] -= Math.cos(rad) * lo; }   // lo (hạt): trượt kiếm dọc theo lưỡi => lộ chuôi ra khỏi tay
    veVuKhiTai(ctx, vk, c[0], c[1], rad);
  }
  // KHIÊN (BƯỚC 2): chỉ hiện lúc Đỡ, lúc đó ẩn vũ khí. Tâm mặt khiên đặt ở bàn tay cầm vũ khí, đứng thẳng, vẽ SAU thân (che tay)
  function veKhien(ctx, kh, m) {
    const tt = ttVK('khien', kh.bac), a = anhVuKhi('khien', kh.bac);
    if (!tt || !tt.cam || !a.complete || !a.naturalWidth) return;
    const c = diem(m, KHOP.vkCam[0] - TAY_T.x, KHOP.vkCam[1] - TAY_T.y);
    veKhienTai(ctx, kh, c[0] + KHOP.khienDx, c[1] + KHOP.khienDy);
  }
  // vẽ khiên có TÂM MẶT KHIÊN đặt tại (cx, cy) hạt, đứng thẳng, ảnh nhìn thẳng
  function veKhienTai(ctx, kh, cx, cy, rad) {                          // rad: xoay quanh tâm khiên (bị thương / chết / lăn), không có = đứng thẳng
    const tt = ttVK('khien', kh.bac), a = anhVuKhi('khien', kh.bac);
    if (!tt || !tt.cam || !a.complete || !a.naturalWidth) return;
    const s = tt.cam.dai / tt.h, gh = tt.goc ? tt.goc[kh.bac - 1][1] : tt.h;            // gh = cao thật của khiên bậc này trong khung (khiên nằm sát đáy khung)
    ctx.save(); ctx.translate(cx, cy); if (rad) ctx.rotate(rad); const to = kh.bac > 11 ? KH_TO * 0.8 : KH_TO; ctx.scale(to, to);   // khiên sự kiện (bậc 12, 13) nhỏ hơn 20%
    ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(a, -tt.w * s / 2, -(tt.h - gh / 2) * s, tt.w * s, tt.h * s);   // tâm mặt khiên = bàn tay
    ctx.restore();
  }
  // vẽ vũ khí có điểm cầm đặt tại (cx, cy) hạt, cán xoay rad
  // CẦM NGƯỢC (VK_LAT, Rìu): đầu rìu chỉa XUỐNG đất. Góc mới = 180 - 0,4 x góc Kiếm: cùng phía chếch như Kiếm / Đao nhưng thoải hơn nhiều (góc Kiếm -65 -> 206 độ = thẳng xuống, chếch ra ngoài 26 độ); dáng nào Kiếm vung sang sau thì rìu cũng vung theo (tỉ lệ 0,4). Chỉnh hệ số 0,4 nếu muốn chếch nhiều / ít hơn.
  const latGoc = g => 180 - 0.4 * g;
  function veVuKhiTai(ctx, vk, cx, cy, rad) {
    if (vk.an) return;                                                    // Boomerang đang bay: tay trống
    const tt = ttVK(vk.loai, vk.bac), a = anhVuKhi(vk.loai, vk.bac);
    if (!tt || !tt.cam || !a.complete || !a.naturalWidth) return;
    const s = tt.cam.dai / tt.h;
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(rad); ctx.scale(VK_TO, VK_TO);
    if (G.VK_GUONG && G.VK_GUONG[vk.loai]) ctx.scale(-1, 1);              // soi gương quanh cán (Rìu): lưỡi nằm phía dưới, cán / điểm cầm giữ nguyên
    ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(a, -tt.cam.cam[0] * tt.w * s, -tt.cam.cam[1] * tt.h * s, tt.w * s, tt.h * s);
    veDay(ctx, vk, tt, s);
    ctx.restore();
  }
  // DÂY CUNG / NỎ + tên đang lắp. Hệ toạ độ vũ khí (gốc = điểm cầm, hạt). game.js đặt: vk.keo 0..1 (độ kéo dây), vk.ten (đang lắp tên), vk.rung (giây từ lúc nhả dây).
  // Cung: dây kéo về +x (phía người bắn), tên chĩa -x. Nỏ: dây kéo xuống báng (+y), tên nằm dọc thân chĩa -y.
  function veDay(ctx, vk, tt, s) {
    const D = G.VK_DAY && G.VK_DAY[vk.loai]; if (!D) return;
    const no = vk.loai === 'no', P = D[vk.bac - 1];
    const x1 = (P[0][0] - tt.cam.cam[0] * tt.w) * s, y1 = (P[0][1] - tt.cam.cam[1] * tt.h) * s;
    const x2 = (P[1][0] - tt.cam.cam[0] * tt.w) * s, y2 = (P[1][1] - tt.cam.cam[1] * tt.h) * s;
    const keo = vk.keo == null ? (no ? 1 : 0) : vk.keo, ten = vk.ten == null ? no : vk.ten;
    const rung = vk.rung >= 0 && vk.rung < 0.3 ? Math.sin(vk.rung * 75) * Math.exp(-vk.rung * 12) * 1.3 : 0;
    const mx = (x1 + x2) / 2 + (no ? 0 : keo * 5 + rung), my = (y1 + y2) / 2 + (no ? keo * 3.4 + rung : 0);
    const net = (pts, mau, w) => { ctx.strokeStyle = mau; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]); ctx.stroke(); };
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const day = [x1, y1, mx, my, x2, y2];
    const mau = vk.mau || '#efe4c4', pha = t => '#' + [1, 3, 5].map(i => { const v = parseInt(mau.slice(i, i + 2), 16); return Math.round(v + (255 - v) * t).toString(16).padStart(2, '0'); }).join('');   // màu theo bậc, pha trắng t
    const sang = pha(0.45), rực = vk.bac >= 5;                                     // từ bậc 5 có quầng sáng cùng màu (như kỹ năng)
    if (rực) { ctx.save(); ctx.globalAlpha *= 0.3; net(day, mau, 1.5); ctx.restore(); }
    net(day, '#1d150e', 0.75); net(day, sang, 0.36);
    if (!ten) return;
    // mũi tên: đuôi ở điểm giữa dây, đầu chĩa ra trước (cung: -x; nỏ: -y)
    const L = no ? 10 : 12.5, ux = no ? 0 : -1, uy = no ? -1 : 0, px = -uy, py = ux;
    const tx = mx + ux * L, ty = my + uy * L, than = [mx, my, tx, ty];
    if (rực) { ctx.save(); ctx.globalAlpha *= 0.28; net(than, mau, no ? 2.6 : 2.2); ctx.restore(); }
    net(than, '#1d150e', no ? 1.4 : 1.1); net(than, mau, no ? 0.75 : 0.55);
    const w = no ? 1.5 : 1.15, h = no ? 2.6 : 2.3;
    ctx.fillStyle = pha(0.65); ctx.strokeStyle = '#1d150e'; ctx.lineWidth = 0.4;
    ctx.beginPath(); ctx.moveTo(tx + ux * h, ty + uy * h); ctx.lineTo(tx + px * w, ty + py * w); ctx.lineTo(tx - px * w, ty - py * w); ctx.closePath(); ctx.fill(); ctx.stroke();
    for (const d of [-1, 1]) net([mx + ux * 2.4, my + uy * 2.4, mx + px * d * 1.3, my + py * d * 1.3], sang, 0.6);   // lông / cánh đuôi
  }

  // ===== RIG cho game =====
  class Rig {
    constructor() {
      this.g = 'nam'; this.eq = { giap: null, quan: null, mu: null, choang: null };
      this.pxu = 0.30; this.dir = 1; this.face = 1; this.roll = null; this.events = [];
      this.pose = { lift: 0 };
      this.bodyBottom = 3 * CFG.coHat / 0.30;                            // đáy thân cao hơn đất (đơn vị pxu), game dùng khi ngồi lên thú
      this.t = 0; this.mt = 0; this.mv = false; this.tam = new Tam(); this.socket = { x: 0, y: 0 };
      this.vk = null;                                                    // vũ khí đang cầm { loai, bac }
      this.cc = null;                                                    // công cụ đang cầm { loai: 'cc-riu'|'cc-cup'|'cc-liem', bac }: chỉ để VẼ thay vũ khí lúc nhặt / đào / chặt, không đổi this.vk (đòn đánh vẫn theo vũ khí)
      this.kh = null;                                                    // khiên { bac }: hiện lúc Đỡ, Đứng, Đi, Đánh
    }
    hai() { return !!this.vk && (this.vk.loai === 'cung' || this.vk.loai === 'no'); }                  // vũ khí HAI TAY (Cung, Nỏ): không có khiên, không có nút Đỡ (người dùng chốt 12/12/2026)
    setVuKhi(loai, bac) {
      if (bac > 11 && !G.VU_KHI_ANH[loai]?.rieng?.[bac]) bac = [12, 13].find(b => G.VU_KHI_ANH[loai]?.rieng?.[b]) || 1;   // đổi loại: loại mới không có bậc sự kiện này
      this.vk = loai ? { loai, bac: bac || 1 } : null; if (this.vk) anhVuKhi(loai, this.vk.bac);
      if (this.hai() && this.kh) { this.khLuu = this.kh.bac; this.kh = null; }                          // đổi sang Cung / Nỏ: cất khiên (nhớ bậc)
      else if (!this.hai() && !this.kh && this.khLuu) { const b = this.khLuu; this.khLuu = 0; this.kh = { bac: b }; anhVuKhi('khien', b); }   // đổi lại vũ khí một tay: khiên hiện lại
    }
    setCongCu(loai, bac) {                                              // loai: 'riu' | 'cup' | 'liem' | null (cất, hiện lại vũ khí)
      const k = loai ? 'cc-' + loai : null; if (!k || !CC_ANH[k]) { this.cc = null; return; }
      if (!this.cc || this.cc.loai !== k || this.cc.bac !== bac) { this.cc = { loai: k, bac: bac || 1 }; anhVuKhi(k, this.cc.bac); }
    }
    vkVe() { return this.cc || this.vk; }                              // món đang hiện trong tay
    setKhien(bac) { if (this.hai()) { this.khLuu = bac || 0; return; } this.kh = bac ? { bac } : null; if (bac) anhVuKhi('khien', bac); }
    setGender() {} setTrangBi() {}                                      // nam / nữ: chưa làm cho nhân vật mới
    equipList() { return BO_TB; }
    equip(loai, id) { this.eq[loai] = BO_TB.includes(id) ? id : null; }  // 'giap' = áo, 'quan' = quần (ô riêng từ 14/12/2026), 'mu' = mũ, 'choang' = áo choàng
    equipNext(loai) { this.eq[loai] = BO_TB[BO_TB.indexOf(this.eq[loai]) + 1] || null; }
    startRoll(dur) { this.roll = { t: 0, dur }; }
    update(dt, inp) {
      this.t += dt; this.face = inp.face || 1; this.inp = inp;
      if (inp.moving) {
        const truoc = Math.floor(this.mt * CFG.fps / 12);
        if (this.mv) this.mt += dt;
        if (Math.floor(this.mt * CFG.fps / 12) !== truoc) this.events.push('step');
      } else this.mt = 0;
      this.mv = !!inp.moving;
      if (this.roll) { this.roll.t += dt; if (this.roll.t >= this.roll.dur) this.roll = null; }
    }
    get khung() { return Math.floor(this.mt * CFG.fps + 1e-6) % 24 + 1; }
    draw(ctx, x, y, opts) {
      const o = opts || {}, inp = this.inp || {}, act = inp.act, f = this.face, at = inp.at || 0;
      const ve = { sit: !!o.sit, lat: f > 0, bong: o.bong, anChan: o.anChan };   // o.bong === false: không vẽ bóng dưới chân (đang cưỡi thú)
      // đưa lên màn hình: hệ số phóng SỐ NGUYÊN, toạ độ nguyên
      const hat = CFG.coHat * this.pxu / 0.30, m = ctx.getTransform();
      // o.muot (đang cưỡi): KHÔNG làm tròn số nguyên, người phóng đúng theo camera như thú; giá trị = hệ số cỡ
      const k = o.muot ? hat * o.muot * m.a : Math.max(1, Math.round(hat * m.a));
      const sx = Math.round(m.a * x + m.c * y + m.e), sy = Math.round(m.b * x + m.d * y + m.f);
      // Đánh và Di chuyển: vẽ thẳng dáng nguyên
      const dang = this.roll || o.sit ? null
        : act === 'atk1' || act === 'atk2' ? tuTheDanh(clamp(Math.floor(at / (inp.atkT || CFG.danhGiay) * 24 + 1e-6) + 1, 1, 24))
        : this.mv && act !== 'death' && act !== 'hurt' && act !== 'guard' ? tuTheDi(this.khung) : null;
      if (dang) {
        this.pose.lift = 0;
        ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); veDang(ctx, dang, sx, sy, k, { lat: f > 0, eq: this.eq, vk: this.vkVe(), kh: this.kh }); ctx.restore();
        this.socket.x = x + f * 6 * hat; this.socket.y = y - 8 * hat;
        return;
      }
      const p = tuTheDung(o.dung ? 0 : this.t);                         // o.dung: đứng im, không nhấp nhô thở (đang cưỡi)
      if (o.dung) { p.nhay = 0; p.aL = T({}).aL; p.aR = T({}).aR; }
      if (o.sit) {
        // Tư thế cưỡi riêng: hạ trọng tâm, thu vai, hai tay hướng về phía trước
        // như đang bám/giữ thăng bằng; không dùng dáng đứng thở của nhân vật.
        Object.assign(p, {
          nhay: 0, lun: 1, tr: -4, nga: 0, tx: 0.96,
          aL: -8, aR: 8, zL: 1, zR: 1, vL: 1, vR: 1,
          rx: 4, ry: 5, rr: -18
        });
      }
      let lift = 0;
      if (act === 'hurt') {
        const q = clamp(at / (inp.hurtT || 0.3), 0, 1), k = Math.sin(q * PI);
        Object.assign(p, { nga: 18 * k, dx: 2 * k, aL: 20 + 55 * k, aR: -20 - 55 * k, lun: k });
        ve.flash = q < 0.9 ? 0.75 * (1 - q * 0.85) : 0;
      } else if (act === 'guard') {
        Object.assign(p, { aL: -75, aR: 75, zL: 1, zR: 1, lun: 2, nhay: 0, lx: -1, rx: 1 });
      } else if (act === 'death') {
        const q = clamp(at / 0.55, 0, 1);
        ve.nga90 = (1 - Math.pow(1 - q, 3)) * PI / 2;                    // ngã ra sau
        Object.assign(p, { aL: 20 + 60 * q, aR: -20 - 60 * q, nhay: 0 });
      }
      if (this.roll) {                                                   // lăn: quay tròn 360 độ
        const q = clamp(this.roll.t / this.roll.dur, 0, 1), e = clamp((q - 0.1) / 0.8, 0, 1);
        lift = Math.sin(q * PI) * 6;
        ve.quayHet = -e * PI * 2; ve.nang = lift;
        Object.assign(p, { aL: 45, aR: -45, lun: 2, nhay: 0 });
      }
      // mặc giáp: giữ tay ở thế đứng để giáp luôn khớp, không lộ da (ảnh giáp đặt sẵn theo thế đứng)
      // Thương / Đỡ: ống tay giáp đi theo tay (thân giáp không tay + 2 ống tay rời); các dáng khác: giữ tay ở thế đứng
      const tayRoi = !!this.eq.giap && (act === 'hurt' || act === 'guard') && !this.roll && !ve.sit && !!tbAnh('tay-' + this.eq.giap);
      if (this.eq.giap && !ve.sit) { const c = tuTheDung(0); Object.assign(p, tayRoi ? { lx: 0, rx: 0 } : { aL: c.aL, aR: c.aR, zL: c.zL, zR: c.zR, lx: 0, rx: 0, lun: act === 'hurt' || act === 'guard' || this.roll ? p.lun : 0 }); }
      if (!ve.sit && ((this.eq.giap && GIAP_NEN[this.eq.giap]) || (this.eq.quan && GIAP_NEN[this.eq.quan]))) ve.nen = [this.eq.giap && GIAP_NEN[this.eq.giap] ? GIAP_NEN[this.eq.giap][0] : null, this.eq.quan && GIAP_NEN[this.eq.quan] ? GIAP_NEN[this.eq.quan][1] : null];   // [lót áo, lót quần] theo từng món mặc
      if (tayRoi) ve.maskTay = true;                                     // Tam vẽ tay như thường (viền + hình chuẩn lưới), giáp phủ lên đúng các ô da
      this.pose.lift = lift * CFG.coHat / 0.30;
      const than = this.tam.ve(p, ve);
      ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = false;
      const dua = src => {                                               // đưa lưới nhân vật lên màn hình
        if (!o.muot) { ctx.drawImage(src, sx - OX * k, sy - OY * k, W * k, H * k); return; }
        // cỡ lẻ: phóng số nguyên (giữ nét) rồi thu mượt về đúng cỡ, hạt pixel không bị to nhỏ lệch nhau
        const n = Math.ceil(k), c = this.to || (this.to = document.createElement('canvas')), g = c.getContext('2d');
        if (c.width !== W * n || c.height !== H * n) { c.width = W * n; c.height = H * n; } else g.clearRect(0, 0, c.width, c.height);
        g.imageSmoothingEnabled = false; g.drawImage(src, 0, 0, W * n, H * n);
        ctx.save(); ctx.imageSmoothingEnabled = true; ctx.drawImage(c, sx - OX * k, sy - OY * k, W * k, H * k); ctx.restore();
      };
      if (this.eq.choang) {                                              // áo choàng dáng ghép mảnh: neo ở cổ dáng Đứng, đi theo ma trận thân (thở, ngã, lăn) => nghiêng theo người, nằm SAU thân
        ctx.translate(sx, sy); if (ve.lat) ctx.scale(-1, 1); ctx.scale(k, k);
        ctx.transform(...than);
        veChoang(ctx, this.eq.choang, 14);
        ctx.restore(); ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = false;
      }
      const khDo = !!this.kh && act === 'guard' && !this.roll && !ve.sit;   // Đỡ có khiên: chỉ hiện khiên, ẩn vũ khí
      // ĐỨNG yên (không Đỡ / Thương / Chết / Lăn / cưỡi): khiên hiện ở bàn tay phải (neo KHOP.khienDung), vũ khí vẫn hiện
      // 12/12/2026: khiên hiện cả lúc Thương / Chết / Lăn (xoay theo tay + thân như vũ khí); lúc CƯỠI khiên ẨN, kiếm thế chỗ (KHOP.vkCuoi)
      const cuoi = !!(o.cuoi || o.muot), xoayKh = !cuoi && (act === 'hurt' || act === 'death' || !!this.roll);
      const khDung = !!this.kh && !khDo && !ve.sit && !cuoi && !(act === 'guard' && !this.roll);
      const veKhDung = () => {
        const nk = KHOP.khienDung, mt = matTay(than, p, false);
        const c = diem(mt, nk[0] - TAY_P.x, nk[1] - TAY_P.y);
        ctx.save(); ctx.translate(sx, sy); if (ve.lat) ctx.scale(-1, 1); ctx.scale(k, k);
        veKhienTai(ctx, this.kh, c[0], c[1], xoayKh ? Math.atan2(mt[1], mt[0]) : 0);
        ctx.restore(); ctx.imageSmoothingEnabled = false;
      };
      if (khDung && !KHOP.khienDungTruoc) veKhDung();                    // khiên vẽ SAU thân (dưới ảnh người): bàn tay phải đè lên như đang cầm
      if (this.vkVe() && !ve.sit && !khDo) {                                 // vũ khí vẽ SAU thân: bàn tay che chuôi như đang nắm
        ctx.save(); ctx.translate(sx, sy); if (ve.lat) ctx.scale(-1, 1); ctx.scale(k, k);
        if (cuoi) veVuKhi(ctx, this.vkVe(), matTay(than, p, false), KHOP.vkCuoi, TAY_P, KHOP.vkGocCuoi, KHOP.vkLoCuoi); else veVuKhi(ctx, this.vkVe(), matTay(than, p, true));   // cưỡi: neo bàn tay phải, góc riêng
        ctx.restore(); ctx.imageSmoothingEnabled = false;
      }
      dua(this.tam.c);
      if (ve.nen) dua(this.tam.cn);                                      // lót màu giáp dưới ảnh giáp
      if (this.eq.giap || this.eq.quan || this.eq.mu) {                     // trang bị trên dáng ghép mảnh: đi theo thân (thở, ngã, lăn)
        ctx.translate(sx, sy); if (ve.lat) ctx.scale(-1, 1); ctx.scale(k, k);
        if (ve.anChan) {                                                 // đang cưỡi: cắt cả ống quần / giáp bên chân đã ẩn (từ đáy thân trở xuống)
          const hong = THAN.y + THAN.h;
          ctx.beginPath(); ctx.rect(-OX, -OY, W, H); ctx.rect(ve.anChan === 'T' ? -OX : 0, hong, OX, H - OY - hong); ctx.clip('evenodd');
        }
        if (this.eq.quan && !ve.sit) { ctx.save(); ctx.transform(...gocNguoi(ve)); ctx.translate(Math.round(p.dx || 0), p.nhay >= 1 ? -1 : 0); veMon(ctx, 'quan-' + this.eq.quan, TB_O.dung); ctx.restore(); }
        ctx.transform(...than);
        if (tayRoi) {
          veThanGiap(ctx, this.eq.giap);
          const oc = this.ong || (this.ong = document.createElement('canvas')), og = oc.getContext('2d');
          if (oc.width !== W * k || oc.height !== H * k) { oc.width = W * k; oc.height = H * k; } else og.clearRect(0, 0, oc.width, oc.height);
          og.setTransform(1, 0, 0, 1, OX * k, OY * k); if (ve.lat) og.scale(-1, 1); og.scale(k, k);
          for (const trai of [false, true]) veOngTay(og, this.eq.giap, than, p, trai);
          og.setTransform(1, 0, 0, 1, 0, 0); og.globalCompositeOperation = 'destination-in'; og.imageSmoothingEnabled = false;
          og.drawImage(this.tam.cm, 0, 0, W * k, H * k); og.globalCompositeOperation = 'source-over';   // chỉ giữ phần trùng ô da của tay
          ctx.restore(); ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(oc, sx - OX * k, sy - OY * k);
          ctx.translate(sx, sy); if (ve.lat) ctx.scale(-1, 1); ctx.scale(k, k); ctx.transform(...than);
        } else if (this.eq.giap) veMon(ctx, 'ao-' + this.eq.giap, TB_O.dung);
        if (this.eq.mu) veMon(ctx, 'mu-' + this.eq.mu, TB_O.dung);
      }
      ctx.restore();
      if (khDung && KHOP.khienDungTruoc) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); veKhDung(); ctx.restore(); }
      if (khDo) {                                                        // khiên vẽ sau cùng: che tay + giáp, đi theo tay
        ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.translate(sx, sy); if (ve.lat) ctx.scale(-1, 1); ctx.scale(k, k);
        veKhien(ctx, this.kh, matTay(than, p, true));
        ctx.restore();
      }
      const cam = diem(matTay(than, p, true), KHOP.tayCamT[0] - TAY_T.x, KHOP.tayCamT[1] - TAY_T.y);                  // ổ cắm vũ khí ở bàn tay trước (toạ độ thế giới)
      this.socket.x = x + (f > 0 ? -cam[0] : cam[0]) * hat; this.socket.y = y + cam[1] * hat;
    }
  }
  G.NV = { Rig, Tam, CFG, ANH, veDang, tuTheDi, tuTheDanh, tuTheDung, W, H, OX, OY };
})(window);
