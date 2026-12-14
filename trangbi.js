// ===== TRANG BỊ (14/12/2026): khung ngang, nửa trái = nhân vật trên bệ đá + 10 ô, nửa phải = thông tin món đồ + nút Tháo / Mặc.
// Mới là BỐ CỤC: ô đồ mặc chưa có món nào (chờ hệ rớt đồ); ô Vũ khí hiện vũ khí đang cầm. Mở bằng icon "Trang bị" ở thanh dưới (phím T).
// game.js gọi: TRANGBI.mo / dong / down / move / up / wheel / ve / dangMo. Thêm đồ sau này: TRANGBI.dat('mu', { ten, anh?, dong: [['Thủ', '+5']] }) / TRANGBI.thao('mu').
(function () {
  const FW = 1375, FH = 837;                    // cỡ ảnh khung; mọi toạ độ dưới đây theo px của ảnh khung
  const anh = {};
  const nap = (k, f) => { const im = new Image(); im.onload = () => { anh[k] = im; }; im.src = 'assets/ui/' + f + '.png'; };
  nap('khung', 'trang-bi-khung'); nap('be', 'trang-bi-be'); nap('o', 'trang-bi-o-thuong'); nap('chon', 'trang-bi-o-chon'); nap('cu', 'trang-bi-o-cu');
  nap('nut', 'balo-nut'); nap('nut-nhan', 'balo-nut-nhan');
  for (const n of ['mu', 'choang', 'giap', 'quan', 'tay', 'vukhi', 'khien', 'riu', 'cup', 'liem']) nap('bong-' + n, 'trang-bi-bong-' + n);
  const VK = { kiem: 'Kiếm', dao: 'Đao', riu: 'Rìu', thuong: 'Thương', bua: 'Búa', cung: 'Cung', no: 'Nỏ', boomerang: 'Boomerang' };

  // ---- bố cục (px ảnh khung): vùng trái x 75..855, vùng phải x 905..1300, cùng y 135..765
  const S = 108, BUOC = 124;                    // cỡ ô + bước dọc
  const COT_T = 100, COT_P = 725;               // cột ô bên trái / bên phải nhân vật
  const SLOTS = [
    { id: 'mu', ten: 'Mũ', x: COT_T, y: 150, kieu: 'o' }, { id: 'giap', ten: 'Giáp', x: COT_T, y: 150 + BUOC, kieu: 'o' },
    { id: 'quan', ten: 'Quần', x: COT_T, y: 150 + 2 * BUOC, kieu: 'o' }, { id: 'tay', ten: 'Găng tay', x: COT_T, y: 150 + 3 * BUOC, kieu: 'o' },
    { id: 'choang', ten: 'Choàng', x: COT_P, y: 150, kieu: 'o' }, { id: 'vukhi', ten: 'Vũ khí', x: COT_P, y: 150 + BUOC, kieu: 'o' }, { id: 'khien', ten: 'Khiên', x: COT_P, y: 150 + 2 * BUOC, kieu: 'o' },
    { id: 'riu', ten: 'Rìu', x: 282, y: 644, kieu: 'cu' }, { id: 'cup', ten: 'Cúp', x: 412, y: 644, kieu: 'cu' }, { id: 'liem', ten: 'Liềm', x: 542, y: 644, kieu: 'cu' },
  ];
  const BE = { x: 231, y: 430, w: 470 };         // bệ đá; chân nhân vật đứng giữa mặt bệ
  const BE_CHAN = [0.5, 0.30];                   // vị trí mặt bệ trong ảnh bệ (tỉ lệ)
  const NV_CAO = 290;                            // chiều cao nhân vật trên khung (px ảnh khung)
  const V = { tieuDe: { x: 520, y: 38, w: 335, h: 74 }, dong: { x: 1255, y: 40, w: 110, h: 110 },
    ten: { x: 920, y: 150, w: 370, h: 60 }, hinh: { x: 1017, y: 225, w: 170, h: 170 }, dong1: { x: 925, y: 420, w: 360, h: 40 },
    thao: { x: 920, y: 655, w: 180, h: 80 }, mac: { x: 1110, y: 655, w: 180, h: 80 } };

  const cacheVk = {};                           // ảnh vũ khí đang cầm: assets/vu-khi/<loại>-<bậc 01..13>.png, nạp lúc cần
  const anhVk = (l, bac) => { const k = l + '-' + String(bac).padStart(2, '0'); if (!cacheVk[k]) { const im = new Image(); im.onload = () => { im.ok = true; }; im.src = 'assets/vu-khi/' + k + '.png'; cacheVk[k] = im; } return cacheVk[k].ok ? cacheVk[k] : null; };
  const o = {};                                  // đồ đang mặc: o[id] = { ten, anh?, dong: [[nhãn, giá trị]] }
  let dangMo = false, chon = null, K = 1, X = 0, Y = 0, nhan = null, nhanT = 0, bao = '', baoT = 0, hp0 = 0, truoc = 0;
  const P = r => ({ x: X + r.x * K, y: Y + r.y * K, w: r.w * K, h: r.h * K });
  const trong = (p, r, le = 0) => { const a = P(r); return p.x >= a.x - le && p.x <= a.x + a.w + le && p.y >= a.y - le && p.y <= a.y + a.h + le; };
  const oR = s => ({ x: s.x, y: s.y, w: S, h: S });

  function mo() { dangMo = true; chon = null; bao = ''; baoT = 0; nhan = null; hp0 = window.GAME.pl.hp; }
  function dong() { dangMo = false; }
  const dat = (id, mon) => { o[id] = mon; };
  const thao = id => { const m = o[id]; delete o[id]; return m || null; };
  function mon(id) {                             // món trong ô: đồ đã mặc, riêng Vũ khí lấy vũ khí đang cầm
    if (o[id]) return o[id];
    if (id === 'vukhi' && window.GAME.vkLoai) { const l = window.GAME.vkLoai(); if (l && VK[l]) { const bac = window.GAME.vkBac ? window.GAME.vkBac() : 1; return { ten: VK[l], anh: anhVk(l, bac), dong: [['Bậc', bac], ['Đang cầm', '']], cung: true }; } }
    return null;
  }
  function bam(k) {
    nhan = k; nhanT = 0.15;
    const m = chon && mon(chon);
    if (k === 'thao') { if (!m) { bao = 'Chưa chọn món để tháo'; baoT = 2; } else if (m.cung) { bao = 'Chưa tháo vũ khí ở đây được'; baoT = 2; } else { const t = thao(chon); bao = 'Đã tháo ' + t.ten; baoT = 2; } }
    else { bao = 'Chưa có đồ để mặc'; baoT = 2; }
  }
  function down(p) {                             // đang mở: nuốt mọi cú chạm
    if (!dangMo) return false;
    if (trong(p, V.dong, 6)) { dong(); return true; }
    for (const s of SLOTS) if (trong(p, oR(s), 2)) { chon = chon === s.id ? null : s.id; bao = ''; baoT = 0; return true; }
    for (const k of ['thao', 'mac']) if (trong(p, V[k], 2)) { bam(k); return true; }
    return true;
  }

  function ve(ctx, W, H) {
    const now = performance.now() / 1000, dt = Math.min(0.1, now - truoc); truoc = now;
    if (!dangMo) return;
    const pl = window.GAME.pl;
    if (pl.hp < hp0 - 0.01 || pl.hp <= 0) { dong(); return; }   // bị đánh: tự đóng để còn thấy đường chạy
    hp0 = pl.hp; nhanT -= dt; baoT -= dt;
    const im = anh.khung, fw = im ? im.width : FW, fh = im ? im.height : FH;
    K = Math.min((W - 12) / fw, (H - 12) / fh); X = (W - fw * K) / 2; Y = (H - fh * K) / 2;
    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(0, 0, W, H);
    if (im) ctx.drawImage(im, X, Y, fw * K, fh * K); else { ctx.fillStyle = '#2a1c14'; ctx.fillRect(X, Y, fw * K, fh * K); }
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    const chu = (t, x, y, co, mau = '#f3ead2', rong) => { ctx.font = 'bold ' + Math.max(8, Math.round(co * K)) + 'px sans-serif'; ctx.lineWidth = 3; ctx.strokeStyle = '#140a06'; ctx.strokeText(t, x, y, rong); ctx.fillStyle = mau; ctx.fillText(t, x, y, rong); };
    const giua = r => { const a = P(r); return [a.x + a.w / 2, a.y + a.h / 2, a]; };
    chu('Trang Bị', ...giua(V.tieuDe).slice(0, 2), 44, '#ffe9a8', P(V.tieuDe).w * 0.9);

    // bệ đá + nhân vật
    const be = anh.be;
    if (be) {
      const bw = BE.w * K, bh = bw * be.height / be.width, bx = X + BE.x * K, by = Y + BE.y * K;
      ctx.drawImage(be, bx, by, bw, bh);
      if (window.GAME.veNguoi) window.GAME.veNguoi(ctx, bx + bw * BE_CHAN[0], by + bh * BE_CHAN[1], NV_CAO * K);
    }

    // 10 ô
    for (const s of SLOTS) {
      const r = oR(s), a = P(r), m = mon(s.id), sel = chon === s.id;
      const nen = sel ? anh.chon : (s.kieu === 'cu' ? anh.cu : anh.o);
      if (nen) ctx.drawImage(nen, a.x, a.y, a.w, a.h);
      const ic = m ? (m.anh || null) : anh['bong-' + s.id], c = a.w * (m ? 0.66 : 0.58);
      if (ic) ctx.drawImage(ic, a.x + (a.w - c) / 2, a.y + (a.h - c) / 2, c, c);
      else if (m) chu(m.ten, a.x + a.w / 2, a.y + a.h / 2, 18, '#f3e7b0', a.w * 0.8);
    }

    // nửa phải: thông tin
    const m = chon ? mon(chon) : null, sl = chon ? SLOTS.find(s => s.id === chon) : null, [tx, ty, ta] = giua(V.ten);
    const hh = P(V.hinh);
    if (anh.o) ctx.drawImage(anh.o, hh.x, hh.y, hh.w, hh.h);
    if (sl) {
      chu(m ? m.ten : sl.ten, tx, ty, 38, m ? '#ffe9a8' : '#cdbfa0', ta.w * 0.94);
      const ic = m ? m.anh : anh['bong-' + sl.id], c = hh.w * (m ? 0.7 : 0.55);
      if (ic) ctx.drawImage(ic, hh.x + (hh.w - c) / 2, hh.y + (hh.h - c) / 2, c, c);
      const d = P(V.dong1);
      if (m) (m.dong || []).slice(0, 8).forEach(([nh, gt], i) => { chu(gt ? nh + ': ' + gt : nh, d.x + d.w / 2, d.y + d.h / 2 + i * 44 * K, 30, '#f3ead2', d.w * 0.95); });
      else chu('Ô trống', d.x + d.w / 2, d.y + d.h / 2, 30, '#cdbfa0');
    } else {
      chu('Nhân vật', tx, ty, 38, '#ffe9a8', ta.w * 0.94);
      const d = P(V.dong1);
      [['Cấp', Math.max(1, Math.round(pl.lv || 1))], ['Công vũ khí', Math.round(pl.congVk || 0)]].forEach(([nh, gt], i) => chu(nh + ': ' + gt, d.x + d.w / 2, d.y + d.h / 2 + i * 44 * K, 30, '#f3ead2', d.w * 0.95));
      chu('Chạm vào một ô để xem', d.x + d.w / 2, d.y + d.h / 2 + 150 * K, 26, '#cdbfa0', d.w * 0.95);
    }
    if (baoT > 0) { const b = P({ x: 920, y: 590, w: 370, h: 50 }); chu(bao, b.x + b.w / 2, b.y + b.h / 2, 26, '#ffb347', b.w); }

    // nút Tháo / Mặc
    for (const [k, t, bat] of [['thao', 'Tháo', !!(m && !m.cung)], ['mac', 'Mặc', false]]) {
      ctx.globalAlpha = bat ? 1 : 0.45;
      const im2 = nhanT > 0 && nhan === k ? anh['nut-nhan'] : anh.nut, a = P(V[k]);
      if (im2) ctx.drawImage(im2, a.x, a.y, a.w, a.h);
      const [x, y, aa] = giua(V[k]); chu(t, x, y + 1, 32, '#f3ead2', aa.w * 0.7);
    }
    ctx.restore();
  }
  window.TRANGBI = { mo, dong, down, move: () => dangMo, up: () => {}, wheel: () => dangMo, ve, dat, thao, dangMo: () => dangMo };
})();
