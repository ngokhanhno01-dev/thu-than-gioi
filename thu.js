/* THÚ VÙNG (nhánh the-gioi-mo) - xem THEM-THU.md.
   B0.1: khối hằng số + bảng loài.
   B0.2: danh sách thú sống, nạp ảnh lười theo loài, vẽ đứng yên (hàng chạy khung 1) đúng neo chân + bóng, xếp theo y qua `dyn` trong render(),
         nút thử "Gọi thú" (phím B), window.__g.spawnBeast / beasts / killAll (khi ?dbg).
   Các bước sau (B0.3 trở đi) thêm hành vi đi lại, vùng đỏ báo hiệu, đánh thú, chết/hồi sinh vào file này.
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

  function spawn(id, x, y, face) {
    const L = LOAI[id]; if (!L) { console.warn('thu: không có loài', id); return null; }
    const g = G();
    if (x === undefined && g) { x = g.pl.x + g.pl.face * GOI_CACH; y = g.pl.y; }
    if (face === undefined) face = g && x < g.pl.x ? 1 : -1;       // mặc định quay về phía người chơi
    nap(id);
    const b = { id, x, y, hx: x, hy: y, face, hp: THU_HP_TEST, hpMax: THU_HP_TEST, st: 'dung', t: 0 };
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

  function update(dt) {              // B0.2: thú đứng yên, chưa có hành vi (B0.3 thêm)
    for (const b of beasts) b.t += dt;
  }

  function khung(s) {                // khung đứng = khung đầu của hàng chạy (hàng 1)
    const r = s.meta.rows.chay;
    for (const f of r) if (f) return f;
    return null;
  }

  function ve(b) {                   // vẽ 1 con ở toạ độ thế giới (ctx đã có phép biến đổi của camera), chân chạm (x, y)
    const g = G(), ctx = g.ctx, L = LOAI[b.id], s = sheets[b.id];
    ctx.fillStyle = 'rgba(25,22,12,' + BONG_ALPHA + ')';
    const rx = L.cao * BONG_RONG * L.bong;
    ctx.beginPath(); ctx.ellipse(b.x, b.y - 1, rx, rx * 0.22, 0, 0, Math.PI * 2); ctx.fill();
    if (!s || s.st !== 2) return;     // ảnh chưa nạp xong: tạm chỉ có bóng
    const f = khung(s); if (!f) return;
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
