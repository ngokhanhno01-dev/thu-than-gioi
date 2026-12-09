/* THÚ VÙNG (nhánh the-gioi-mo) - xem THEM-THU.md.
   B0.1: khối hằng số + bảng loài.
   B0.2: danh sách thú sống, nạp ảnh lười theo loài, vẽ đứng yên (hàng chạy khung 1) đúng neo chân + bóng, xếp theo y qua `dyn` trong render(),
         nút thử "Gọi thú" (phím B), window.__g.spawnBeast / beasts / killAll (khi ?dbg).
   B0.3: hành vi đi lại (đứng / lang thang quanh nhà / quay về phía người khi < 140 px / chạy về nhà khi bị xa nhà), không xuyên vật cản, hàng chạy theo quãng đường đi.
   Các bước sau (B0.4 trở đi) thêm vùng đỏ báo hiệu, đòn, đánh thú, chết/hồi sinh vào file này.
   game.js chỉ có vài điểm móc: window.GAME (ctx, pl, cam, blocked...), THU.update(dt) trong loop, THU.dyn(...) trong render, nút `thu` + phím B. */
(function () {
  'use strict';

  // ---- HẰNG SỐ TEST CHUNG (chỉnh 1 chỗ, người dùng đã chốt 09/12/2026) ----
  const THU_HP_TEST = 50;          // máu mọi thú thường + boss
  const THU_DAME_TEST = 0;         // thú đánh/tung skill chỉ phát animation + VFX, KHÔNG trừ máu người chơi
  const NGUOI_DAME_TEST = 10;      // mỗi đòn của người chơi trừ 10 máu thú => 5 đòn giết 1 con
  const THU_HOI_SINH_S = 20;       // thú chết hồi sinh ở chỗ cũ sau 20 giây
  const BOSS_HOI_SINH_S = 30;      // boss hồi sinh ở tế đàn sau 30 giây
  const HIT_R = 70;                // bán kính vùng đánh hình quạt của người chơi (px thế giới)
  // Thời gian VÙNG ĐỎ báo hiệu trước đòn (giây): người chơi không bị gì trong lúc báo, chỉ kiểm vị trí lúc đòn ra
  const THU_BAO_HIEU_S = { danhThuong: 0.6, kyNang: 0.9, bossDanh: 1.0, bossKyNang: 1.4 };

  // ---- THAM SỐ B0.2 ----
  const GOI_CACH = 110;            // gọi thú: đứng cách người chơi bấy nhiêu px thế giới (phía trước mặt)
  const BONG_RONG = 0.40;          // nửa bề rộng bóng dưới chân = cao thân * hệ số này (nhân thêm `bong` của loài)
  const BONG_ALPHA = 0.20;         // cùng độ đậm bóng với sinh vật đồng cỏ

  // ---- THAM SỐ B0.3 (hành vi đi lại; tốc độ + bước chân tính theo cỡ thú `cao` để thú nhỏ/lớn đều trông tự nhiên) ----
  const NHIN_VAO = 140;            // người lại gần hơn bấy nhiêu px: thú đứng yên, quay mặt về phía người
  const NHIN_RA = 175;             // người đi xa hơn bấy nhiêu px mới thôi nhìn (trễ để khỏi nhấp nháy)
  const R_LANG = 70;               // lang thang trong bán kính này quanh điểm nhà (px)
  const R_XA = 110;                // xa nhà hơn mức này (mà người không ở gần) thì chạy về nhà
  const NGHI_S = [1.5, 4.5];       // đứng nghỉ giữa 2 lần đi (giây, ngẫu nhiên trong khoảng)
  const V_DI = 0.40;               // tốc độ lang thang = cao * hệ số này (px/s)
  const V_CHAY = 1.00;             // tốc độ chạy về nhà = cao * hệ số này (px/s)
  const BUOC = 0.09;               // quãng đường mỗi khung hình hàng chạy = cao * hệ số này (px)
  const KHUNG_CHAY = 6;            // số khung hàng chạy
  const DUNG_FPS = 8;              // khi dừng giữa bước: chạy nốt về khung đứng (khung 1) với tốc độ này, khỏi bị đơ giữa bước

  // ---- BẢNG LOÀI ----
  // Ảnh nhẹ do `python3 tools/xu_ly_thu.py` tạo ra (atlas WebP + JSON khung/neo chân), ảnh gốc ở assets/thu-vung/ KHÔNG nạp.
  // Các hàng trong JSON: chay / danh (đánh thường) / kynang (dùng kỹ năng) / vfx (VFX kỹ năng, vẽ ở vị trí thú).
  // cao: chiều cao thân lúc đứng (px thế giới, người chơi cao khoảng 60-70 px). bong: hệ số bề rộng bóng. CỠ LÀ SỐ TẠM để test, chỉnh 1 chỗ ở đây.
  const LOAI = {
    naisungxanh: { ten: 'Nai Sừng Xanh', vung: 'dong-co', cao: 100, bong: 1.0, anh: 'assets/thu-game/dong-co/naisungxanh.webp', meta: 'assets/thu-game/dong-co/naisungxanh.json' },
    cuubong:     { ten: 'Cừu Bông',      vung: 'dong-co', cao: 72,  bong: 1.0, anh: 'assets/thu-game/dong-co/cuubong.webp',     meta: 'assets/thu-game/dong-co/cuubong.json' },
    slime:       { ten: 'Slime Lá Xanh', vung: 'dong-co', cao: 50,  bong: 1.0, anh: 'assets/thu-game/dong-co/slime.webp',       meta: 'assets/thu-game/dong-co/slime.json' },
  };

  // ---- LÕI: danh sách thú sống (mảng phẳng) ----
  const beasts = [];                 // mỗi con: { id, x, y, hx, hy (nhà), face (1 = nhìn phải, -1 = trái), hp, hpMax, st (trạng thái), t }
  const sheets = {};                 // id loài -> { st: 0 chưa / 1 đang nạp / 2 xong / -1 lỗi, img, meta }
  const goiIdx = {};                 // vùng -> chỉ số loài kế tiếp sẽ gọi
  const G = () => window.GAME;

  function nap(id) {                 // nạp ảnh lười: lần đầu có thú loài này mới tải; ImageBitmap để giải mã ngoài luồng chính (như thú cưỡi)
    let s = sheets[id]; if (s) return s;
    const L = LOAI[id]; if (!L) return null;
    s = sheets[id] = { st: 1, img: null, meta: null };
    const im = new Image();
    const pImg = new Promise((ok, no) => { im.onload = ok; im.onerror = () => no(new Error('ảnh ' + L.anh)); im.src = L.anh; });
    const pMeta = fetch(L.meta).then(r => { if (!r.ok) throw new Error('json ' + L.meta); return r.json(); });
    Promise.all([pMeta, pImg]).then(async ([meta]) => {
      s.meta = meta;
      s.img = window.createImageBitmap ? await createImageBitmap(im) : im;
      s.st = 2;
    }).catch(e => { s.st = -1; console.warn('thu: lỗi nạp ' + id, e); });
    return s;
  }

  function vungCua(x, y) {           // vùng theo bán kính từ tâm map (ô). Mới có Đồng Cỏ (r <= 89, tính cả quảng trường để gọi thử được); vùng khác thêm ở các bước vùng
    const g = G(); if (!g) return 'dong-co';
    return Math.hypot((x - g.mid) / g.TILE, (y - g.mid) / g.TILE) <= 89 ? 'dong-co' : null;
  }

  function rnd(a, b) { return a + Math.random() * (b - a); }

  // Chỗ đứng hợp lệ cho thú: tâm + 2 điểm hai bên chân đều không bị chặn (bán kính theo cỡ thú)
  function trong(L, x, y) {
    const g = G(), r = Math.max(6, L.cao * 0.18);
    return !g.blocked(x, y) && !g.blocked(x - r, y) && !g.blocked(x + r, y);
  }

  // Đi 1 bước tới (tx, ty) với tốc độ v (px/s). Gặp vật cản thì thử trượt theo từng trục. Trả về quãng đường thực đi được.
  function di(b, tx, ty, v, dt) {
    const L = LOAI[b.id], g = G();
    const dx = tx - b.x, dy = ty - b.y, d = Math.hypot(dx, dy);
    if (d < 0.01) return 0;
    const st = Math.min(v * dt, d), ux = dx / d, uy = dy / d;
    const thoat = !trong(L, b.x, b.y);                                   // đang kẹt sẵn trong vật cản (vd spawn sát): cho đi ra, chỉ cần tâm không bị chặn
    const ok = (x, y) => thoat ? !g.blocked(x, y) : trong(L, x, y);
    let nx = b.x + ux * st, ny = b.y + uy * st;
    if (!ok(nx, ny)) {
      if (Math.abs(ux) > 0.2 && ok(b.x + ux * st, b.y)) { nx = b.x + ux * st; ny = b.y; }
      else if (Math.abs(uy) > 0.2 && ok(b.x, b.y + uy * st)) { nx = b.x; ny = b.y + uy * st; }
      else return 0;
    }
    const m = Math.hypot(nx - b.x, ny - b.y);
    if (Math.abs(nx - b.x) > st * 0.25) b.face = nx > b.x ? 1 : -1;     // quay mặt theo hướng đi ngang
    b.x = nx; b.y = ny;
    return m;
  }

  function chonDich(b) {             // chọn điểm lang thang quanh nhà, đường thẳng tới đó không được vướng vật cản
    const L = LOAI[b.id];
    for (let k = 0; k < 6; k++) {
      const a = rnd(0, Math.PI * 2), r = rnd(R_LANG * 0.25, R_LANG);
      const tx = b.hx + Math.cos(a) * r, ty = b.hy + Math.sin(a) * r * 0.7;   // ép dẹt theo trục dọc cho hợp nhìn 3/4
      let ok = trong(L, tx, ty);
      const d = Math.hypot(tx - b.x, ty - b.y), n = Math.ceil(d / 8);
      for (let i = 1; ok && i < n; i++) ok = trong(L, b.x + (tx - b.x) * i / n, b.y + (ty - b.y) * i / n);
      if (ok) { b.tx = tx; b.ty = ty; return true; }
    }
    return false;
  }

  function spawn(id, x, y, face) {
    const L = LOAI[id]; if (!L) { console.warn('thu: không có loài', id); return null; }
    const g = G();
    if (x === undefined && g) { x = g.pl.x + g.pl.face * GOI_CACH; y = g.pl.y; }
    if (face === undefined) face = g && x < g.pl.x ? 1 : -1;       // mặc định quay về phía người chơi
    nap(id);
    // st: 'dung' (nghỉ) / 'di' (lang thang tới điểm tx,ty) / 'nhin' (đứng quay về phía người) / 've' (chạy về nhà); fr: khung hàng chạy (số thực); w: hẹn giờ nghỉ; stk: thời gian kẹt
    const b = { id, x, y, hx: x, hy: y, face, hp: THU_HP_TEST, hpMax: THU_HP_TEST, st: 'dung', t: 0, fr: 0, w: rnd(NGHI_S[0], NGHI_S[1]), tx: x, ty: y, stk: 0 };
    beasts.push(b);
    return b;
  }

  function killAll() { beasts.length = 0; }

  function goi() {                   // nút thử: gọi con kế tiếp của vùng, đứng trước mặt người chơi
    const g = G(); if (!g) return null;
    const v = vungCua(g.pl.x, g.pl.y) || 'dong-co';
    const ids = Object.keys(LOAI).filter(k => LOAI[k].vung === v);
    if (!ids.length) return null;
    const i = (goiIdx[v] || 0) % ids.length; goiIdx[v] = i + 1;
    const f = g.pl.face || 1;
    const thu = [[f * GOI_CACH, 0], [-f * GOI_CACH, 0], [0, GOI_CACH], [0, -GOI_CACH], [f * GOI_CACH * 0.7, GOI_CACH * 0.7], [-f * GOI_CACH * 0.7, -GOI_CACH * 0.7]];   // trước mặt, rồi các hướng khác nếu bị chặn
    for (const [dx, dy] of thu) {
      const x = g.pl.x + dx, y = g.pl.y + dy;
      if (!g.blocked(x, y)) return spawn(ids[i], x, y, x < g.pl.x ? 1 : -1);
    }
    console.warn('thu: chỗ trước mặt bị chặn, không gọi được');
    return null;
  }

  function update(dt) {              // B0.3: đứng / lang thang quanh nhà / quay về phía người / chạy về nhà (chưa có đòn)
    const g = G(); if (!g) return;
    if (dt > 0.1) dt = 0.1;
    for (const b of beasts) {
      b.t += dt;
      const L = LOAI[b.id];
      const dp = Math.hypot(g.pl.x - b.x, g.pl.y - b.y), dn = Math.hypot(b.hx - b.x, b.hy - b.y);
      // 1) chọn trạng thái
      if (b.st === 'nhin') { if (dp > NHIN_RA) { b.st = 'dung'; b.w = rnd(0.3, 1.2); } }
      else if (dp < NHIN_VAO) { b.st = 'nhin'; }                                       // người lại gần: dừng mọi việc, quay mặt
      else if (b.st !== 've' && dn > R_XA) { b.st = 've'; b.stk = 0; }                // bị đẩy/đi quá xa nhà: chạy về
      // 2) làm theo trạng thái
      let m = 0;                                                                       // quãng đường đi được khung này
      if (b.st === 'nhin') {
        if (Math.abs(g.pl.x - b.x) > 4) b.face = g.pl.x > b.x ? 1 : -1;
      } else if (b.st === 've') {
        if (dn < 5) { b.st = 'dung'; b.w = rnd(NGHI_S[0], NGHI_S[1]); b.stk = 0; }
        else {
          m = di(b, b.hx, b.hy, L.cao * V_CHAY, dt);
          if (m <= 0) { b.stk += dt; if (b.stk > 1.5) { b.hx = b.x; b.hy = b.y; b.st = 'dung'; b.w = 1; b.stk = 0; } }   // kẹt hoài: coi chỗ này là nhà mới
          else b.stk = 0;
        }
      } else if (b.st === 'di') {
        if (Math.hypot(b.tx - b.x, b.ty - b.y) < 4) { b.st = 'dung'; b.w = rnd(NGHI_S[0], NGHI_S[1]); }
        else {
          m = di(b, b.tx, b.ty, L.cao * V_DI, dt);
          if (m <= 0) { b.stk += dt; if (b.stk > 0.4) { b.st = 'dung'; b.w = rnd(0.5, 1.5); b.stk = 0; } }                // vướng vật cản: nghỉ rồi chọn hướng khác
          else b.stk = 0;
        }
      } else {                                                                         // 'dung'
        b.w -= dt;
        if (b.w <= 0) { if (chonDich(b)) { b.st = 'di'; b.stk = 0; } else b.w = rnd(0.5, 1.5); }
      }
      // 3) khung hình hàng chạy theo quãng đường đi (như `step` thú cưỡi); dừng thì chạy nốt về khung đứng
      if (m > 0) b.fr = (b.fr + m / (L.cao * BUOC)) % KHUNG_CHAY;
      else {
        const f0 = b.fr % KHUNG_CHAY;
        if (f0 > 0) { b.fr += dt * DUNG_FPS; const f1 = b.fr % KHUNG_CHAY; if (f1 < f0) b.fr = 0; }   // qua khung cuối thì về hẳn khung 1
      }
    }
  }

  function khung(s, b) {             // đang đi: khung hàng chạy theo b.fr. Đứng yên (b.fr = 0): dáng đứng = khung 1 hàng 2 (hàng đánh thường), người dùng chốt 09/12/2026
    const rows = s.meta.rows, r = rows.chay;
    if (b.fr === 0 && rows.danh && rows.danh[0]) return rows.danh[0];
    const i = Math.floor(b.fr) % r.length;
    return r[i] || r.find(f => f) || null;
  }

  function ve(b) {                   // vẽ 1 con ở toạ độ thế giới (ctx đã có phép biến đổi của camera), chân chạm (x, y)
    const g = G(), ctx = g.ctx, L = LOAI[b.id], s = sheets[b.id];
    ctx.fillStyle = 'rgba(25,22,12,' + BONG_ALPHA + ')';
    const rx = L.cao * BONG_RONG * L.bong;
    ctx.beginPath(); ctx.ellipse(b.x, b.y - 1, rx, rx * 0.22, 0, 0, Math.PI * 2); ctx.fill();
    if (!s || s.st !== 2) return;     // ảnh chưa nạp xong: tạm chỉ có bóng
    const f = khung(s, b); if (!f) return;
    const k = L.cao / s.meta.hn;      // tỉ lệ atlas -> thế giới
    ctx.save(); ctx.translate(b.x, b.y);
    if (b.face < 0) ctx.scale(-1, 1);                              // ảnh gốc nhìn sang phải
    ctx.drawImage(s.img, f[0], f[1], f[2], f[3], f[4] * k, f[5] * k, f[2] * k, f[3] * k);   // (ox, oy) = góc trên-trái so với điểm neo chân
    ctx.restore();
  }

  function dyn(list, left, top, right, bottom) {   // render() gọi: thêm thú trong màn hình vào danh sách vật động xếp theo y
    const m = 160;
    for (const b of beasts) {
      if (b.x < left - m || b.x > right + m || b.y < top - m * 0.5 || b.y > bottom + m) continue;
      list.push({ z: b.y, f: () => ve(b) });
    }
  }

  window.THU = {
    CFG: { THU_HP_TEST, THU_DAME_TEST, NGUOI_DAME_TEST, THU_HOI_SINH_S, BOSS_HOI_SINH_S, HIT_R, THU_BAO_HIEU_S },
    LOAI, beasts, spawn, killAll, goi, update, dyn,
  };
  addEventListener('keydown', e => { if (!e.repeat && e.key.toLowerCase() === 'b') goi(); });   // phím B = nút Gọi thú
})();
