/* NHÂN VẬT PIXEL BẰNG CODE (08/12/2026). Không dùng ảnh: 7 bộ phận là lưới pixel, chuyển động tính bằng hàm theo khung.
   Mỗi khung: ghép các bộ phận vào lưới W x H -> viền đen 1 px quanh CẢ KHỐI -> phóng to theo số nguyên (hạt pixel đều, sắc nét).
   Hình gốc quay mặt sang TRÁI (tai bên phải); nhìn sang phải thì lật cả lưới.
   Chỉnh chuyển động ở CFG (tham số) và DI / DANH (bảng tư thế 24 khung).
   game.js gọi: new NV.Rig(); rig.update(dt, inp); rig.draw(ctx, x, y, {sit}); rig.startRoll(dur);
   Trang xem thử: test-nhan-vat.html */
(function (G) {
  'use strict';
  const PI = Math.PI, D2R = PI / 180;
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), lerp = (a, b, t) => a + (b - a) * t;

  // ===== THAM SỐ TINH CHỈNH =====
  const CFG = {
    fps: 24,               // tốc độ khung của chu kỳ Di chuyển (24 khung = 1 giây)
    danhGiay: 1.0,         // thời gian 1 đòn đánh (giây) cho đủ 24 khung
    nhun: 1.5,             // biên độ nhún khi di chuyển (pixel nhân vật, 0..3)
    lacTay: 8,             // tay đung đưa thêm khi di chuyển (độ)
    muot: 1,               // số khung chuyển tiếp giữa 2 tư thế (0 = giật từng tư thế như mẫu)
    gioTay: 135,           // góc giơ tay lúc lấy đà (độ; 90 = ngang vai)
    ngaNguoi: 18,          // góc ngả người lúc ra đòn (độ)
    daChan: 75,            // góc chân nhấc lúc ra đòn (độ)
    vetChem: true,         // vệt chém khi đánh
    kiem: false,           // cầm kiếm (gắn ở bàn tay)
    netNach: false,        // chấm đen quanh tay đè trên thân (giống mẫu); false = chỉ tách bằng màu bóng
    coHat: 2.1,            // 1 pixel nhân vật = bao nhiêu px thế giới trong game (ở pxu 0,30)
  };

  // ===== MÀU (chỉ số trong bảng) =====
  const DA = 1, BONG = 2, MAT = 3, VIEN = 4, LUOI = 5, CAN = 6;
  const MAU = [null, [0xFC, 0xE4, 0xC4], [0xE0, 0xB4, 0x8C], [0x1E, 0x14, 0x0E], [0x0E, 0x09, 0x06], [0xD5, 0xDD, 0xE4], [0x7A, 0x52, 0x30]];
  const KY_TU = { a: DA, b: BONG, m: MAT, s: LUOI, h: CAN };
  const luoi = rows => ({ w: rows[0].length, h: rows.length, d: Uint8Array.from(rows.join(''), c => KY_TU[c] || 0) });

  // ===== 7 BỘ PHẬN (KHÔNG có viền đen) =====
  const DAU = luoi([           // 14 x 13, mấu tai bên phải
    '...aaaaaaa....',
    '.aaaaaaaaab...',
    '.aaaaaaaaaab..',
    'aaaaaaaaaaabb.',
    'aaaaaaaaaaaab.',
    'aaaaaaaaaaaab.',
    'aaaaaaaaaaaab.',
    'aaaaaaaaaaaaaa',
    'aaaaaaaaaaaaab',
    'aaaaaaaaaaabb.',
    'baaaaaaaaaabb.',
    '.baaaaaaaabb..',
    '...bbbbbbb....',
  ]);
  const MATX = luoi(['m', 'm', 'm']);   // mỗi mắt 1 x 3
  const THAN = luoi([          // 10 x 9 + 2 hàng cổ dư chui dưới cằm
    '..bbbbbb..',
    '.bbbbbbbb.',
    '.bbbbbbbb.',
    '.aaaaaaab.',
    'aaaaaaaaab',
    'aaaaaaaaab',
    'aaaaaaaaab',
    'aaaaaaaaab',
    'aaaaaaaaab',
    'baaaaaaabb',
    '.bbbbbbbb.',
  ]);
  const TAY_T = luoi(['.aa.', 'aaab', 'aaab', 'aaab', 'aaab', '.bb.']);   // 4 x 6, tâm xoay (2, 2)
  const TAY_P = luoi(['.aa.', 'baaa', 'baaa', 'aaab', 'aaab', '.bb.']);
  const CHAN = luoi(['.aa.', 'aaab', 'aaab', 'bbbb']);                   // 4 x 4, tâm xoay (2, 0)
  const CHAN_T = luoi(['.aa.', '.aab', 'aaab', 'bbbb']);                 // mũi chân hướng trước (trái)
  const KIEM = luoi(['.s.', '.s.', '.s.', '.s.', '.s.', '.s.', '.s.', 'hhh', '.h.', '.h.']);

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

  // Lấy mẫu ngược nearest-neighbor: mỗi ô đích hỏi lại bộ phận => xoay không bị mờ, không lệch cỡ hạt
  function dan(buf, part, m, vien) {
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
    if (vien) {   // tay đè lên thân/đầu: viền bằng MÀU BÓNG (không phải viền đen) để còn nhìn thấy tay
      const trong = new Set(o);
      for (const i of o) for (const j of [i - 1, i + 1, i + W, i - W]) {
        if (trong.has(j) || (buf[j] !== DA && buf[j] !== BONG)) continue;
        buf[j] = vien === 'cham' && (((j % W) + ((j / W) | 0)) & 1) ? VIEN : BONG;
      }
    }
    for (let k = 0; k < o.length; k++) buf[o[k]] = mau[k];
  }

  // ===== TƯ THẾ =====
  // aL/aR: góc tay trái/phải trên màn hình (độ). aL dương = dang ra trái; aR âm = dang ra phải
  // zL/zR: 0 = sau thân, 1 = trước thân, 2 = trước cả đầu.  mat: 0 giữa mặt, -2 nhìn nghiêng, 1 nghiêng ngược lại
  // lx/ly/lr = chân trái (dịch x, dịch y, góc), rx/ry/rr = chân phải.  tx = bề ngang thân.  hx = dịch đầu
  const CHUAN = { aL: 28, aR: -28, zL: 0, zR: 0, mat: 0, hx: 0, tx: 1, lx: 0, ly: 0, lr: 0, rx: 0, ry: 0, rr: 0, nga: 0, dx: 0, lun: 0 };
  const T = o => Object.assign({}, CHUAN, o);

  // DI CHUYỂN: [khung bắt đầu, tư thế] theo dải 24 khung mẫu
  const DI = [
    [1,  T({ aL: 55, aR: -92, mat: 0, lx: -1, lr: 35, rr: -10, ry: -1 })],                        // 1-4: hơi hướng trước, tay vung đối nhau
    [5,  T({ aL: 2, aR: 8, zL: 1, mat: -2, hx: -1, tx: 0.8, lx: -1, lr: 38, rx: 1, rr: -38 })],    // 5-8: xoay ngang, tay trái đè trước, chân sải
    [9,  T({ aL: -12, aR: -4, zL: 1, mat: -2, hx: -1, tx: 0.8, lx: -1, lr: 30, rx: 1, rr: -30 })], // 9-10
    [11, T({ aL: -20, aR: 38, zR: 1, mat: -2, hx: -1, tx: 0.85, lx: 1, ly: -1, rx: -1 })],         // 11-13: đổi tay trước, chân bắt chéo
    [14, T({ aL: 72, aR: -90, mat: 0, lx: -1, lr: 18, rx: 1, rr: -55, ry: -1 })],                  // 14-17: quay lại hướng trước
    [18, T({ aL: 12, aR: 42, zR: 1, mat: 1, tx: 0.9, lx: 1, rx: -1, ry: -1 })],                    // 18-22: xoay sang phía ngược lại
    [23, T({ aL: -34, aR: -8, zL: 1, mat: 0, hx: -1, tx: 0.9, lx: -1, lr: 40, rx: 1, rr: -40 })],  // 23-24: chuyển về đầu vòng
  ];
  // ĐÁNH: góc lấy theo CFG nên là hàm
  const DANH = () => {
    const g = CFG.gioTay, n = CFG.ngaNguoi, c = CFG.daChan;
    return [
      [1,  T({ aL: g * 0.7, aR: -g * 0.7, lx: -1, lr: 12, rx: 1, rr: -25, lun: 1 })],
      [3,  T({ aL: g, aR: -g, mat: -1, lx: -1, lr: 20, rx: 1, rr: -35, lun: 2, nga: 4 })],   // giơ cao, nhún dồn lực
      [6,  T({ aL: 100, aR: -45, zL: 2, mat: -1, dx: -2, nga: n, lr: 5, rx: 1, ry: -3, rr: -c })],         // lao tới, ngả người, nhấc chân
      [8,  T({ aL: 72, aR: -35, zL: 2, mat: -1, dx: -3, nga: n, lr: 8, rx: 1, ry: -3, rr: -c })],
      [11, T({ aL: 20, aR: -20, zL: 1, mat: -1, dx: -1, nga: n * 0.3, rr: -12 })],                                  // thu thế
      [13, T({ aL: 8, aR: -8, zL: 1, mat: -1 })],
      [18, T({ aL: 18, aR: -18, tx: 0.95 })],                                                              // hồi phục
      [21, T({ aL: 28, aR: -28 })],
    ];
  };

  // lấy tư thế ở khung f (1..24), trộn mượt CFG.muot khung đầu mỗi đoạn
  function theoBang(bang, f) {
    let i = 0; while (i + 1 < bang.length && f >= bang[i + 1][0]) i++;
    const [bd, P] = bang[i], truoc = bang[(i + bang.length - 1) % bang.length][1];
    const t = clamp((f - bd + 1) / (Math.max(0, CFG.muot) + 1), 0, 1);
    if (t >= 1) return Object.assign({}, P);
    const o = {};
    for (const k in P) o[k] = k === 'zL' || k === 'zR' ? (t < 0.5 ? truoc[k] : P[k]) : lerp(truoc[k], P[k], t);
    return o;
  }
  function tuTheDi(f) {
    const p = theoBang(DI, f), pha = (f - 9.5) / 24 * PI * 2;            // 2 lần chạm đất mỗi vòng: thấp nhất quanh khung 9-10 và 21-22
    p.nhay = Math.round(Math.abs(Math.sin(pha)) * CFG.nhun);
    const s = Math.sin((f - 1) / 12 * PI * 2) * CFG.lacTay;
    p.aL += s; p.aR += s;
    return p;
  }
  function tuTheDanh(f) {
    const p = theoBang(DANH(), f);
    p.nhay = 0;
    if (f >= 6 && f <= 10) p.chem = [[0, 0.55], [0, 1], [0.15, 1], [0.45, 1], [0.75, 1]][f - 6];
    return p;
  }
  function tuTheDung(t) {                                               // đứng thở
    const p = T({}), tho = 0.5 + 0.5 * Math.sin(t * 2.6);
    p.nhay = tho > 0.6 ? 1 : 0; p.aL += tho * 4; p.aR -= tho * 4;
    return p;
  }

  // khớp vai: tay dang ngang thì đẩy ra 1 px, giơ quá vai thì nâng khớp lên cho bàn tay tới ngang đầu (vẫn đè lên đầu/thân nên không hở)
  function vai(p, trai) {
    const a = Math.abs(trai ? p.aL : p.aR), cao = clamp((a - 90) / 60, 0, 1);
    const ra = 5 - Math.round((1 - p.tx) * 5) + Math.round(Math.max(0, Math.sin(a * D2R)) * 1.4 + cao * 1.5);
    return { x: (trai ? -1 : 1) * ra, y: -9 - Math.round(cao * 6) };
  }

  // ===== GHÉP 1 KHUNG VÀO LƯỚI =====
  // p = tư thế; o = { sit, quayHet (rad, xoay cả người quanh giữa), nang, nga90 (rad, ngã quanh chân) }
  function ghep(buf, p, o) {
    buf.fill(0);
    const R = Math.round;
    let goc = I;
    if (o.nga90) goc = nhan(doi(0, -Math.abs(Math.sin(o.nga90)) * 5), xoay(o.nga90));
    if (o.quayHet) goc = nhan(doi(0, -(o.nang || 0)), quanh(0, -11, o.quayHet));
    const dx = R(p.dx || 0), nhay = R(p.nhay || 0), len = R(p.lun || 0) - nhay;   // dịch của phần thân trên
    const than = nhan(goc, nhan(doi(dx, len), quanh(0, -4, (p.nga || 0) * D2R)));
    const vienTay = CFG.netNach ? 'cham' : true;
    const tay = trai => {
      const a = (trai ? p.aL : p.aR) * D2R, z = trai ? p.zL : p.zR;
      const { x, y } = vai(p, trai);
      const m = dat(than, 2, 2, x, y, a);
      if (CFG.kiem && trai) {                                            // kiếm cắm ở bàn tay trước, vuông góc cánh tay
        const cam = diem(m, 2, 4.5);
        dan(buf, KIEM, dat(I, 1.5, 8.5, cam[0], cam[1], a + 90 * D2R), false);
      }
      dan(buf, trai ? TAY_T : TAY_P, m, z > 0 ? vienTay : false);
    };
    if (p.zR === 0) tay(false);
    if (p.zL === 0) tay(true);
    if (!o.sit) {
      const nhac = nhay >= 2 ? -1 : 0;                                   // nhún cao thì chân nhấc theo, không hở hông
      dan(buf, CHAN, dat(goc, 2, 0, 3 + R(p.rx) + dx, -4 + R(p.ry) + nhac, p.rr * D2R), false);
      dan(buf, CHAN_T, dat(goc, 2, 0, -3 + R(p.lx) + dx, -4 + R(p.ly) + nhac, p.lr * D2R), false);
    }
    dan(buf, THAN, dat(than, 5, 11, 0, -3, 0, p.tx), false);
    if (p.zR === 1) tay(false);
    if (p.zL === 1) tay(true);
    const dau = dat(than, 7, 13, R(p.hx), -11, 0);
    dan(buf, DAU, dau, false);
    const mat = R(p.mat), mT = mat <= -2 ? 1 : 3 + mat, mP = mat <= -2 ? 5 : 8 + mat;
    for (const u of [mT, mP]) {                                          // mắt là vạch DỌC 1 x 3, chỉ dời theo đầu khi nghiêng nhẹ (không xoay cho khỏi vỡ); ngã / lăn thì xoay theo
      if (o.nga90 || o.quayHet) { dan(buf, MATX, nhan(dau, doi(u, 6)), false); continue; }
      const c = diem(dau, u + 0.5, 7.5);
      dan(buf, MATX, doi(Math.floor(c[0]), Math.floor(c[1]) - 1), false);
    }
    if (p.zR === 2) tay(false);
    if (p.zL === 2) tay(true);
    // dọn hạt lẻ do xoay (ô chỉ dính 1 cạnh)
    const le = [];
    for (let i = W; i < W * (H - 1); i++) if ((buf[i] === DA || buf[i] === BONG) && !!buf[i - 1] + !!buf[i + 1] + !!buf[i - W] + !!buf[i + W] <= 1) le.push(i);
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
        const rx = 9 - (p.nhay || 0) * 0.4 + (o.nga90 ? 5 : 0), ry = 2.6, cx = Math.round((p.dx || 0) + (o.nga90 ? Math.sin(o.nga90) * 12 : 0));
        for (let y = -3; y <= 3; y++) for (let x = -16; x <= 16; x++)
          if (((x + 0.5) / rx) ** 2 + ((y + 0.5) / ry) ** 2 <= 1) to(OX + cx + x, OY + y, 0x14, 0x2E, 0x1A, 150);
      }
      for (let i = 0; i < buf.length; i++) {
        const c = buf[i]; if (!c) continue;
        let [r, g, b] = MAU[c];
        if (o.flash && c !== VIEN) { r = lerp(r, 255, o.flash); g = lerp(g, 40, o.flash); b = lerp(b, 40, o.flash); }
        to(i % W, (i / W) | 0, r, g, b, 255);
      }
      if (p.chem && CFG.vetChem) {                                       // vệt chém: cung sáng trước mặt, không viền
        const tam = diem(than, -4, -9), [a0, a1] = p.chem;
        for (let k = 0; k <= 60; k++) {
          const goc = (-100 - 130 * lerp(a0, a1, k / 60)) * D2R;         // từ trên đầu quét xuống phía trước
          const day = Math.round(1 + 2 * Math.sin(k / 60 * PI));
          for (let t = 0; t < day; t++) to(Math.round(OX + tam[0] + Math.cos(goc) * (14 - t)), Math.round(OY + tam[1] + Math.sin(goc) * (14 - t)), 255, 248, 224, t ? 170 : 240);
        }
      }
      this.g.putImageData(this.img, 0, 0);
      return than;
    }
  }

  // ===== RIG cho game =====
  class Rig {
    constructor() {
      this.g = 'nam'; this.eq = { giap: null, mu: null };
      this.pxu = 0.30; this.dir = 1; this.face = 1; this.roll = null; this.events = [];
      this.pose = { lift: 0 };
      this.bodyBottom = 3 * CFG.coHat / 0.30;                            // đáy thân cao hơn đất (đơn vị pxu), game dùng khi ngồi lên thú
      this.t = 0; this.mt = 0; this.mv = false; this.tam = new Tam(); this.socket = { x: 0, y: 0 };
    }
    setGender() {} equipNext() {} equip() {} setTrangBi() {} equipList() { return []; }   // trang bị: chưa làm cho nhân vật mới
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
      const ve = { sit: !!o.sit, lat: f > 0 };
      let p;
      if (act === 'atk1' || act === 'atk2') p = tuTheDanh(clamp(Math.floor(at / (inp.atkT || CFG.danhGiay) * 24 + 1e-6) + 1, 1, 24));
      else if (this.mv && !o.sit && act !== 'death') p = tuTheDi(this.khung);
      else p = tuTheDung(this.t);
      let lift = 0;
      if (act === 'hurt') {
        const q = clamp(at / (inp.hurtT || 0.3), 0, 1), k = Math.sin(q * PI);
        Object.assign(p, { nga: 18 * k, dx: 2 * k, aL: 28 + 50 * k, aR: -28 - 50 * k, lun: k });
        ve.flash = q < 0.9 ? 0.75 * (1 - q * 0.85) : 0;
      } else if (act === 'guard') {
        Object.assign(p, { aL: -75, aR: 75, zL: 1, zR: 1, lun: 2, nhay: 0, lx: -1, rx: 1 });
      } else if (act === 'death') {
        const q = clamp(at / 0.55, 0, 1);
        ve.nga90 = (1 - Math.pow(1 - q, 3)) * PI / 2;                    // ngã ra sau
        Object.assign(p, { aL: 28 + 55 * q, aR: -28 - 55 * q, nhay: 0 });
      }
      if (this.roll) {                                                   // lăn: quay tròn 360 độ
        const q = clamp(this.roll.t / this.roll.dur, 0, 1), e = clamp((q - 0.1) / 0.8, 0, 1);
        lift = Math.sin(q * PI) * 6;
        ve.quayHet = -e * PI * 2; ve.nang = lift;
        Object.assign(p, { aL: 45, aR: -45, lun: 2, nhay: 0 });
      }
      this.pose.lift = lift * CFG.coHat / 0.30;
      const than = this.tam.ve(p, ve);
      // đưa lên màn hình: hệ số phóng SỐ NGUYÊN, toạ độ nguyên => mọi hạt pixel bằng nhau
      const hat = CFG.coHat * this.pxu / 0.30, m = ctx.getTransform();
      const k = Math.max(1, Math.round(hat * m.a));
      const sx = Math.round(m.a * x + m.c * y + m.e), sy = Math.round(m.b * x + m.d * y + m.f);
      ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = false;
      ctx.drawImage(this.tam.c, sx - OX * k, sy - OY * k, W * k, H * k);
      ctx.restore();
      const v = vai(p, true), cam = diem(dat(than, 2, 2, v.x, v.y, p.aL * D2R), 2, 4.5);      // ổ cắm vũ khí ở bàn tay trước (toạ độ thế giới)
      this.socket.x = x + (f > 0 ? -cam[0] : cam[0]) * hat; this.socket.y = y + cam[1] * hat;
    }
  }
  G.NV = { Rig, Tam, CFG, tuTheDi, tuTheDanh, tuTheDung, W, H, OX, OY };
})(window);
