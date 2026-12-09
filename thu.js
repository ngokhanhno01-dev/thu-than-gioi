/* THÚ VÙNG (nhánh the-gioi-mo) - xem THEM-THU.md.
   B0.1: khối hằng số + bảng loài.
   B0.2: danh sách thú sống, nạp ảnh lười theo loài, vẽ đứng yên (hàng chạy khung 1) đúng neo chân + bóng, xếp theo y qua `dyn` trong render(),
         nút thử "Gọi thú" (phím B), window.__g.spawnBeast / beasts / killAll (khi ?dbg).
   B0.3: hành vi đi lại (đứng / lang thang quanh nhà / quay về phía người khi < 140 px / chạy về nhà khi bị xa nhà), không xuyên vật cản, hàng chạy theo quãng đường đi.
   B0.4: vùng đỏ báo hiệu (khóa vị trí) -> ra đòn (hàng đánh thường / hàng kỹ năng + hàng VFX cộng sáng) -> kiểm người còn trong vùng thì nháy đỏ + console.log('trúng'). KHÔNG trừ máu, KHÔNG đẩy lùi.
   B0.4b: tính cách dữ/hiền, đuổi theo + bỏ cuộc về nhà, tầm đánh theo từng đòn (cách 1), bị đánh thì kéo con đứng sát cùng đuổi.
          Đòn Đánh của người mới chỉ CHỌC GIẬN thú (chưa trừ máu: để B0.5).
   Các bước sau (B0.5 trở đi) thêm trừ máu, chết/hồi sinh vào file này.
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

  // ---- THAM SỐ B0.4 (đòn + vùng đỏ báo hiệu) ----
  const NHIP_DANH = 2.0;           // ~2 giây một đòn thường TÍNH CẢ báo hiệu + ra đòn (thời gian chờ = NHIP_DANH - báo hiệu - ra đòn), cộng ngẫu nhiên 0-0,4 s
  const DANH_GIAY = 0.5;           // thời gian chạy hết 6 khung hàng đánh thường (giây)
  const KN_GIAY = 0.7;             // thời gian chạy hết 6 khung hàng kỹ năng + VFX (giây)
  const PL_R = 8;                  // bán kính chân người chơi khi kiểm "đứng trong vùng" (px)
  const VUNG_FLASH_S = 0.25;       // vùng đỏ loé sáng rồi tắt khi đòn ra (giây)
  let TU_DANH = true;              // false: thú không tự ra đòn (dùng khi test, gọi THU.tanCong tay)

  // ---- THAM SỐ B0.4b (đuổi theo + kéo đàn; số đề xuất, chỉnh khi test) ----
  const V_DUOI = 0.87;             // tốc độ đuổi = tốc người đi bộ * hệ số này (người chạy thoát được)
  const R_DAN = 320;               // phạm vi đàn tính từ NHÀ của thú: người ra khỏi thì thú bỏ cuộc về nhà (px)
  const R_KEO = 90;                // con bị đánh có con khác đứng gần hơn mức này thì con đó đuổi theo luôn (px; chỉ 1 lớp, không lan dây chuyền)
  const TRE_KEO = 0.35;            // con bị kéo theo chậm 1 nhịp (giây) để người chơi thấy
  const TAM_DU = 6;                // bắt đầu đòn khi người cách <= tầm đòn + bấy nhiêu px (phải < PL_R để đứng yên thì chắc chắn trúng)
  const KET_S = 2.0;               // đang đuổi mà kẹt vật cản lâu hơn mức này thì bỏ cuộc (giây)
  const DAU_S = 0.8;               // dấu "!" trên đầu khi thú bắt đầu đuổi (giây)
  const NGUOI_NUA_GOC = Math.PI / 3;  // nửa góc quạt đòn Đánh của người chơi

  // ---- BẢNG LOÀI ----
  // Ảnh nhẹ do `python3 tools/xu_ly_thu.py` tạo ra (atlas WebP + JSON khung/neo chân), ảnh gốc ở assets/thu-vung/ KHÔNG nạp.
  // Các hàng trong JSON: chay / danh (đánh thường) / kynang (dùng kỹ năng) / vfx (VFX kỹ năng, vẽ ở vị trí thú).
  // cao: chiều cao thân lúc đứng (px thế giới, người chơi cao khoảng 60-70 px). bong: hệ số bề rộng bóng. CỠ LÀ SỐ TẠM để test, chỉnh 1 chỗ ở đây.
  // Hình vùng đỏ theo ĐỘNG TÁC trong ảnh (người dùng yêu cầu 10/12/2026, không làm giống nhau): quạt = hất/vung gần; dải thẳng = húc/lao/bắn; tròn = dẫm/đập/nổ quanh thân.
  // kn.vfxCuoi = true: hàng VFX vẽ ở ĐẦU XA của dải (bong bóng rơi/nổ tại điểm trúng) thay vì ở chỗ thú.
  // tinh: 'du' = thấy người là đuổi + đánh; 'hien' = chỉ đuổi khi bị đánh (hoặc bị kéo theo con đứng sát).
  // danh = đòn đánh thường: h 'quat' (hình quạt trước thú), r = bán kính (x cao), g = nửa góc (độ).
  // kn = kỹ năng: h 'dai' (dải thẳng từ thú, len/w x cao) | 'tron' (vòng quanh thân, r x cao) | 'tronNguoi' (vòng tại điểm người đứng lúc BẮT ĐẦU báo, r x cao) | null (hỗ trợ: không có vùng đỏ, chỉ phát hình + VFX).
  //     cd = CD dùng khi test (rút ngắn), cdThat = CD thật trong THIET_KE_THU.md (chưa dùng).
  const LOAI = {
    naisungxanh: { ten: 'Nai Sừng Xanh', tinh: 'hien', vung: 'dong-co', cao: 100, bong: 1.0, anh: 'assets/thu-game/dong-co/naisungxanh.webp', meta: 'assets/thu-game/dong-co/naisungxanh.json',
      danh: { h: 'quat', r: 0.95, g: 55 }, kn: { ten: 'Húc Sừng Đồng Cỏ', h: 'dai', len: 2.0, w: 0.55, cd: 6, cdThat: 14 } },
    cuubong:     { ten: 'Cừu Bông',      tinh: 'hien', vung: 'dong-co', cao: 72,  bong: 1.0, anh: 'assets/thu-game/dong-co/cuubong.webp',     meta: 'assets/thu-game/dong-co/cuubong.json',
      danh: { h: 'dai', len: 1.2, w: 0.85 }, kn: { ten: 'Bộ Lông Êm Ái', h: null, cd: 8, cdThat: 20 } },
    slime:       { ten: 'Slime Lá Xanh', tinh: 'du',   vung: 'dong-co', cao: 50,  bong: 1.0, anh: 'assets/thu-game/dong-co/slime.webp',       meta: 'assets/thu-game/dong-co/slime.json',
      danh: { h: 'tron', r: 1.1 }, kn: { ten: 'Bong Bóng Nhựa Cây', h: 'dai', len: 3.5, w: 0.7, vfxCuoi: true, cd: 5, cdThat: 12 } },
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
    // B0.4: st thêm 'bao' (báo hiệu, vùng đỏ đậm dần) / 'ra' (ra đòn); kind 'danh'|'kn'; q = giờ trong pha; T = thời gian báo; D = thời gian ra đòn; cdD/cdK = hẹn giờ đòn thường / kỹ năng; z = vùng đỏ (tạo 1 lần, tái dùng)
    const b = { id, x, y, hx: x, hy: y, face, hp: THU_HP_TEST, hpMax: THU_HP_TEST, st: 'dung', t: 0, fr: 0, w: rnd(NGHI_S[0], NGHI_S[1]), tx: x, ty: y, stk: 0,
      kind: 'danh', q: 0, T: 0, D: 0, cdD: rnd(0.8, 1.6), cdK: rnd(1.5, 3.5), z: { on: false, h: '', x: 0, y: 0, a: 0, half: 0, R: 0, len: 0, w: 0, fl: 0 },
      gian: false, boCuoc: false, tre: 0, dau: 0 };   // B0.4b: gian = đang đuổi người; boCuoc = đang về nhà sau khi bỏ cuộc; tre = trễ trước khi đuổi; dau = giờ hiện "!"
    b.fve = () => ve(b); b.fz = () => veVung(b);     // tạo 1 lần để mỗi khung không phải tạo hàm mới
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

  // ---- B0.4b: ĐUỔI THEO + KÉO ĐÀN ----
  function trongDan(b, g) { return g.pl.act !== 'death' && Math.hypot(g.pl.x - b.hx, g.pl.y - b.hy) <= R_DAN; }

  function noiGian(b, tre) {           // thú bắt đầu đuổi người (không làm gì nếu đang đuổi, hoặc người ở ngoài phạm vi đàn)
    const g = G();
    if (b.gian || !trongDan(b, g)) return false;
    b.gian = true; b.boCuoc = false; b.tre = tre || 0; b.dau = DAU_S; b.stk = 0;
    if (b.st !== 'bao' && b.st !== 'ra') b.st = 'duoi';
    b.cdD = Math.min(b.cdD, 0.3);
    return true;
  }

  function thoiGian(b) {               // bỏ cuộc: về nhà, trên đường về không tự kích lại
    b.gian = false; b.boCuoc = true; b.st = 've'; b.stk = 0; b.z.on = false;
  }

  function biDanh(b) {                 // người đánh trúng b: b đuổi; con CÙNG LOÀI (cùng đàn) đứng SÁT b cũng đuổi (không lan tiếp từ con đó). Khác loài thì mặc kệ nhau
    noiGian(b, 0);
    for (const o of beasts) {
      if (o !== b && o.id === b.id && Math.hypot(o.x - b.x, o.y - b.y) <= R_KEO) noiGian(o, TRE_KEO);
    }
  }

  function nguoiDanh(x, y, ax, ay) {   // game.js gọi 1 lần mỗi đòn Đánh: quạt HIT_R phía trước người. Chưa trừ máu (B0.5)
    const a = Math.atan2(ay, ax), trung = [];
    for (const b of beasts) {
      const L = LOAI[b.id], than = L.cao * 0.25, dx = b.x - x, dy = b.y - y, d = Math.hypot(dx, dy);
      if (d > HIT_R + than) continue;
      let da = Math.atan2(dy, dx) - a; da = Math.atan2(Math.sin(da), Math.cos(da));
      if (d <= than + PL_R || Math.abs(da) <= NGUOI_NUA_GOC) trung.push(b);
    }
    for (const b of trung) biDanh(b);
    return trung.length;
  }

  function tamDon(L, kind) {           // tầm THẬT của 1 đòn (px); kỹ năng hỗ trợ (không vùng đỏ) dùng tầm đòn thường
    const z = kind === 'kn' && L.kn.h ? L.kn : L.danh;
    return L.cao * (z.h === 'dai' ? z.len : z.h === 'tronNguoi' ? z.tam || 3 : z.r);
  }

  function duoi(b, L, dt, g) {         // 1 khung đuổi: vào tầm đòn thì đánh, ngoài tầm thì chạy tới. Trả về quãng đường đi được
    const dp = dp2(b, g);
    if (Math.abs(g.pl.x - b.x) > 4) b.face = g.pl.x > b.x ? 1 : -1;
    if (b.tre > 0) { b.tre -= dt; return 0; }
    const kn = b.cdK <= 0 && dp <= tamDon(L, 'kn') + TAM_DU, danh = dp <= tamDon(L, 'danh') + TAM_DU;
    if (kn || danh) {
      b.stk = 0;
      if (TU_DANH && b.cdD <= 0) batDau(b, kn ? 'kn' : 'danh');
      return 0;
    }
    const m = di(b, g.pl.x, g.pl.y, g.speed * V_DUOI, dt);
    if (m <= 0) { b.stk += dt; if (b.stk > KET_S) thoiGian(b); } else b.stk = 0;
    return m;
  }

  // ---- B0.4: ĐÒN + VÙNG ĐỎ BÁO HIỆU ----
  function datVung(b, L, z, g) {       // tính vùng đỏ, KHÓA vị trí lúc bắt đầu báo hiệu (người chạy ra khỏi vùng thì né được, vùng không đuổi theo)
    const v = b.z, ang = Math.atan2(g.pl.y - b.y, g.pl.x - b.x);
    v.on = true; v.h = z.h; v.fl = 0; v.a = ang; v.x = b.x; v.y = b.y;
    if (z.h === 'quat') { v.h = 'quat'; v.R = L.cao * z.r; v.half = z.g * Math.PI / 180; }
    else if (z.h === 'dai') { v.len = L.cao * z.len; v.w = L.cao * z.w; }
    else if (z.h === 'tron') { v.h = 'tron'; v.R = L.cao * z.r; }
    else if (z.h === 'tronNguoi') { v.h = 'tron'; v.R = L.cao * z.r; v.x = g.pl.x; v.y = g.pl.y; }
  }

  function batDau(b, kind) {           // bắt đầu 1 đòn: báo hiệu (nếu có vùng đỏ) rồi ra đòn
    const g = G(), L = LOAI[b.id], z = kind === 'kn' ? L.kn : L.danh;
    if (Math.abs(g.pl.x - b.x) > 4) b.face = g.pl.x > b.x ? 1 : -1;     // quay về phía người
    b.kind = kind; b.fr = 0; b.q = 0; b.stk = 0;
    if (z.h) {
      datVung(b, L, z, g);
      b.T = THU_BAO_HIEU_S[kind === 'kn' ? 'kyNang' : 'danhThuong']; b.st = 'bao';
    } else { b.z.on = false; b.T = 0; b.st = 'ra'; b.D = kind === 'kn' ? KN_GIAY : DANH_GIAY; }      // hỗ trợ: không có vùng đỏ, vào thẳng ra đòn (chỉ hình + VFX)
  }

  function trongVung(z, px, py) {      // chân người (bán kính PL_R) có chạm vùng đỏ không
    const dx = px - z.x, dy = py - z.y;
    if (z.h === 'tron') return dx * dx + dy * dy <= (z.R + PL_R) * (z.R + PL_R);
    if (z.h === 'quat') {
      const d = Math.hypot(dx, dy);
      if (d > z.R + PL_R) return false;
      if (d <= PL_R) return true;
      let da = Math.atan2(dy, dx) - z.a; da = Math.atan2(Math.sin(da), Math.cos(da));
      return Math.abs(da) <= z.half + Math.asin(Math.min(1, PL_R / d));
    }
    const c = Math.cos(z.a), s = Math.sin(z.a), u = dx * c + dy * s, v = -dx * s + dy * c;   // 'dai'
    return u >= -PL_R && u <= z.len + PL_R && Math.abs(v) <= z.w / 2 + PL_R;
  }

  function kiemTra(b, g) {             // KHOẢNH KHẮC đòn ra: chỉ lúc này mới kiểm vị trí người. Chưa trừ máu (THU_DAME_TEST = 0), chưa đẩy lùi
    b.z.fl = VUNG_FLASH_S;
    if (!b.z.on) return;
    if (trongVung(b.z, g.pl.x, g.pl.y)) {
      if (g.hurt && g.hurt()) { THU.trung++; console.log('trúng'); }      // nháy đỏ nhẹ (hoạt ảnh bị thương có sẵn của người chơi); lăn (bất tử) thì hurt() trả false = né
      else THU.ne++;
    } else THU.ne++;
  }

  function capNhatDon(b, L, dt, g) {
    b.q += dt;
    if (b.st === 'bao') {
      if (b.q >= b.T) { b.st = 'ra'; b.q = 0; b.D = b.kind === 'kn' ? KN_GIAY : DANH_GIAY; kiemTra(b, g); }
    } else {
      b.z.fl -= dt;
      if (b.q >= b.D) {                // xong đòn: về trạng thái nhìn/đứng, hẹn đòn kế
        b.st = b.gian ? 'duoi' : dp2(b, g) < NHIN_RA ? 'nhin' : 'dung'; b.w = rnd(0.3, 1.2); b.fr = 0; b.z.on = false;
        b.cdD = Math.max(0.3, NHIP_DANH - THU_BAO_HIEU_S.danhThuong - DANH_GIAY) + rnd(0, 0.4);   // NHIP_DANH = cả chu kỳ báo hiệu + ra đòn + chờ (~2-2,4 s/đòn)
        if (b.kind === 'kn') b.cdK = L.kn.cd;
      } else if (b.z.fl <= 0) b.z.on = false;
    }
  }
  function dp2(b, g) { return Math.hypot(g.pl.x - b.x, g.pl.y - b.y); }

  function tanCong(b, kind) {          // dùng để test: ép 1 con ra đòn ngay ('danh' | 'kn')
    if (b && b.st !== 'bao' && b.st !== 'ra') batDau(b, kind === 'kn' ? 'kn' : 'danh');
  }

  function veVung(b) {                 // vẽ vùng đỏ trên mặt đất (ctx đã có phép biến đổi camera). Vẽ trực tiếp, không tạo đối tượng mới
    const z = b.z; if (!z.on) return;
    const ctx = G().ctx, bao = b.st === 'bao';
    const a = bao ? 0.10 + 0.40 * Math.min(1, b.q / b.T) : 0.65 * Math.max(0, z.fl / VUNG_FLASH_S);
    ctx.save();
    ctx.beginPath();
    if (z.h === 'quat') { ctx.moveTo(z.x, z.y); ctx.arc(z.x, z.y, z.R, z.a - z.half, z.a + z.half); ctx.closePath(); }
    else if (z.h === 'tron') ctx.arc(z.x, z.y, z.R, 0, Math.PI * 2);
    else { ctx.translate(z.x, z.y); ctx.rotate(z.a); ctx.rect(0, -z.w / 2, z.len, z.w); }
    ctx.globalAlpha = a; ctx.fillStyle = bao ? '#ff2a1c' : '#ffd9c9'; ctx.fill();
    ctx.globalAlpha = Math.min(1, a + 0.35); ctx.strokeStyle = '#ff4a30'; ctx.lineWidth = 2; ctx.stroke();
    ctx.restore();
  }

  function update(dt) {              // B0.3: đứng / lang thang quanh nhà / quay về phía người / chạy về nhà (chưa có đòn)
    const g = G(); if (!g) return;
    if (dt > 0.1) dt = 0.1;
    for (const b of beasts) {
      b.t += dt;
      const L = LOAI[b.id];
      b.cdD -= dt; b.cdK -= dt; if (b.dau > 0) b.dau -= dt;
      if (b.st === 'bao' || b.st === 'ra') { capNhatDon(b, L, dt, g); continue; }       // đang báo hiệu / ra đòn: đứng yên, không đi lại
      const dp = Math.hypot(g.pl.x - b.x, g.pl.y - b.y), dn = Math.hypot(b.hx - b.x, b.hy - b.y);
      // 1) chọn trạng thái
      if (b.gian && !trongDan(b, g)) thoiGian(b);                                      // người rời phạm vi đàn (hoặc chết): thôi đuổi
      else if (!b.gian && !b.boCuoc && L.tinh === 'du' && dp < NHIN_VAO) noiGian(b, 0);   // thú dữ thấy người là đuổi
      if (b.gian || b.boCuoc) { /* đang đuổi / đang về: không xét nhìn, lang thang */ }
      else if (b.st === 'nhin') { if (dp > NHIN_RA) { b.st = 'dung'; b.w = rnd(0.3, 1.2); } }
      else if (dp < NHIN_VAO) { b.st = 'nhin'; }                                       // người lại gần: dừng mọi việc, quay mặt
      else if (b.st !== 've' && dn > R_XA) { b.st = 've'; b.stk = 0; }                // bị đẩy/đi quá xa nhà: chạy về
      // 2) làm theo trạng thái
      let m = 0;                                                                       // quãng đường đi được khung này
      if (b.st === 'duoi') {
        m = duoi(b, L, dt, g);
        if (b.st === 'bao' || b.st === 'ra') continue;
      } else if (b.st === 'nhin') {
        if (Math.abs(g.pl.x - b.x) > 4) b.face = g.pl.x > b.x ? 1 : -1;
      } else if (b.st === 've') {
        if (dn < 5) { b.st = 'dung'; b.w = rnd(NGHI_S[0], NGHI_S[1]); b.stk = 0; if (b.boCuoc) { b.boCuoc = false; b.hp = b.hpMax; } }
        else {
          m = di(b, b.hx, b.hy, b.boCuoc ? g.speed * V_DUOI * 0.7 : L.cao * V_CHAY, dt);
          if (m <= 0) { b.stk += dt; if (b.stk > 1.5) { b.hx = b.x; b.hy = b.y; b.st = 'dung'; b.w = 1; b.stk = 0; b.boCuoc = false; } }   // kẹt hoài: coi chỗ này là nhà mới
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
    if (b.st === 'ra') {               // ra đòn: chạy hết hàng đánh thường / hàng kỹ năng theo thời gian
      const row = (b.kind === 'kn' ? rows.kynang : rows.danh) || r;
      return row[Math.min(row.length - 1, Math.floor(b.q / b.D * row.length))] || row[0];
    }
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
    const vfxCuoi = L.kn && L.kn.vfxCuoi;
    if (b.st === 'ra' && b.kind === 'kn' && s.meta.rows.vfx && !vfxCuoi) {     // VFX kỹ năng (hàng 4): cùng khung, vẽ cộng sáng tại vị trí thú
      const row = s.meta.rows.vfx, v = row[Math.min(row.length - 1, Math.floor(b.q / b.D * row.length))];
      if (v) { ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(s.img, v[0], v[1], v[2], v[3], v[4] * k, v[5] * k, v[2] * k, v[3] * k); }
    }
    ctx.restore();
    if (b.dau > 0) veDau(b, ctx, L);
    if (b.st === 'ra' && b.kind === 'kn' && s.meta.rows.vfx && vfxCuoi && b.z.h === 'dai') {   // VFX ở đầu xa của dải (điểm bong bóng rơi/nổ), không lật theo hướng thú
      const row = s.meta.rows.vfx, v = row[Math.min(row.length - 1, Math.floor(b.q / b.D * row.length))];
      if (v) {
        ctx.save(); ctx.translate(b.z.x + Math.cos(b.z.a) * b.z.len, b.z.y + Math.sin(b.z.a) * b.z.len);
        ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(s.img, v[0], v[1], v[2], v[3], v[4] * k, v[5] * k, v[2] * k, v[3] * k);
        ctx.restore();
      }
    }
  }

  function veDau(b, ctx, L) {          // dấu "!" báo thú vừa chuyển sang đuổi
    ctx.save(); ctx.font = 'bold 40px sans-serif'; ctx.textAlign = 'center'; ctx.lineWidth = 7;
    ctx.strokeStyle = '#2a0d05'; ctx.fillStyle = '#ffd23a';
    ctx.strokeText('!', b.x, b.y - L.cao - 6); ctx.fillText('!', b.x, b.y - L.cao - 6); ctx.restore();
  }

  function dyn(list, left, top, right, bottom) {   // render() gọi: thêm thú trong màn hình vào danh sách vật động xếp theo y
    const m = 160;
    for (const b of beasts) {
      if (b.x < left - m || b.x > right + m || b.y < top - m * 0.5 || b.y > bottom + m) continue;
      if (b.z.on) list.push({ z: 1e9 - 4, f: b.fz });  // vùng đỏ: trên sàn quảng trường + mọi vật tĩnh, dưới tàn lửa/hiệu ứng bay (z = -1e9 bị các lát sàn ngang z = y đè kín)
      list.push({ z: b.y, f: b.fve });
    }
  }

  window.THU = {
    CFG: { THU_HP_TEST, THU_DAME_TEST, NGUOI_DAME_TEST, THU_HOI_SINH_S, BOSS_HOI_SINH_S, HIT_R, THU_BAO_HIEU_S },
    LOAI, beasts, spawn, killAll, goi, update, dyn, tanCong, nguoiDanh,
    trung: 0, ne: 0,                               // đếm để test: lần người còn trong vùng lúc đòn ra / lần né được
    get tuDanh() { return TU_DANH; }, set tuDanh(v) { TU_DANH = !!v; },
  };
  addEventListener('keydown', e => { if (!e.repeat && e.key.toLowerCase() === 'b') goi(); });   // phím B = nút Gọi thú
})();
