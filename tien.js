// ===== TIỀN TỆ (15/12/2026, người dùng chốt): VỎ SÒ (thú thường, tinh anh, boss đều rớt) + AMBER (chỉ tinh anh, boss). Chưa có chỗ tiêu, chưa lưu game.
// thu.js gọi TIEN.roi(thú) lúc chết; game.js gọi TIEN.capNhat(dt), TIEN.dyn(list, ...) (tiền dưới đất) và TIEN.ve(ctx, x phải, y) (2 khung nhỏ dưới bản đồ).
// Không cần bấm nhặt: nảy ra đất, sau CHO giây chủ đứng trong TAM thì tự bay vào người.
(function () {
  const LOAI = { voso: { ten: 'Vỏ Sò', anh: 'assets/ui/tien-vo-so.png' }, amber: { ten: 'Amber', anh: 'assets/ui/tien-amber.png' } };
  // SỐ LƯỢNG (15/12/2026, chia theo cấp + vùng; chỉnh ở đây). Vỏ Sò theo CẤP thú: thường ~ 2 + 0,2 x cấp (lệch ±30%), tinh anh x8, boss x25.
  // Amber hiếm: thú thường không rớt; tinh anh CÓ TỈ LỆ rớt theo vùng (số viên theo loài, xem THU_TU); boss chắc chắn rớt.
  const HE_SO = { thuong: 1, tinhanh: 8, thulinh: 14, boss: 25 };   // thủ lĩnh x14 (ĐỀ XUẤT 16/12/2026, giữa tinh anh x8 và boss x25)
  // THỦ LĨNH (ĐỀ XUẤT 16/12/2026): tỉ lệ rớt Amber GẤP ĐÔI tinh anh cùng vùng; số viên luôn bằng mức TỐI ĐA của loài (tinh anh: từ mức đó trừ 1 tới mức đó) nên không vượt boss cùng vùng
  const AMBER_TL = { 'dong-co': 0.20, 'rung-ram': 0.30, 'dam-lay': 0.40, 'sa-mac': 0.50, 'nui-tuyet': 0.60, 'nui-lua': 0.70 };
  const AMBER_TA = { 'dong-co': 0.10, 'rung-ram': 0.15, 'dam-lay': 0.20, 'sa-mac': 0.25, 'nui-tuyet': 0.30, 'nui-lua': 0.35 };
  // SỐ VIÊN AMBER (người dùng chốt 15/12): xếp các loài theo thứ tự cấp (Slime Đồng Cỏ ... Đại Bàng Núi Lửa); loài thứ k (đếm từ 0) rớt tối đa k+1, tối thiểu max(1, k) -> slime 1, cừu 1-2, nai 2-3, heo 3-4...
  // Boss rớt đúng số CAO NHẤT của tinh anh vùng mình (loài cuối vùng). Tỉ lệ rớt của tinh anh vẫn là AMBER_TA.
  const THU_TU = ['slime', 'cuubong', 'naisungxanh', 'heorung', 'soixam', 'raptor', 'baoden', 'slimedoc', 'ruada', 'cockhonglo', 'chuongchuong', 'hoaanthit',
    'slimecat', 'lacda', 'bocap', 'thanlan', 'ranhomang', 'dadieu', 'slimephale', 'voimamut', 'tinhlinhtuyet', 'tuanloc', 'cutuyet', 'caotuyet', 'soituyet',
    'slimedungnham', 'tegiac', 'khunglongbasung', 'kynhong', 'doilua', 'chosan', 'chienma', 'thanglanbay'];
  const amberToiDa = id => THU_TU.indexOf(id) + 1;
  const amberCuoiVung = vung => { let m = 1; THU_TU.forEach((id, i) => { const L = window.THU && THU.LOAI[id]; if (L && L.vung === vung) m = i + 1; }); return m; };
  function thuong(b) {                                      // { voso, amber? } của 1 con vừa chết
    const L = b.L, boss = !!L.boss, ta = !boss && !!b.ta, tl = ta && !!b.ta.tl;
    const ra = { voso: Math.max(1, Math.round((2 + 0.2 * b.lv) * (0.7 + Math.random() * 0.6) * HE_SO[boss ? 'boss' : tl ? 'thulinh' : ta ? 'tinhanh' : 'thuong'])) };
    if (boss) ra.amber = amberCuoiVung(L.vung);
    else if (tl) { if (Math.random() < (AMBER_TL[L.vung] || 0)) ra.amber = Math.max(1, amberToiDa(b.id)); }
    else if (ta && Math.random() < (AMBER_TA[L.vung] || 0)) { const mx = Math.max(1, amberToiDa(b.id)), mn = Math.max(1, mx - 1); ra.amber = mn + Math.floor(Math.random() * (mx - mn + 1)); }
    return ra;
  }
  const CHO = 0.8, TAM = 3 * 64, SONG = 120, TOI_DA = 60;   // giây chờ trước khi bay; tầm hút (3 ô); giây nằm đất; số đống tối đa
  const vi = { voso: 0, amber: 0 }, ds = [];
  for (const k in LOAI) LOAI[k].im = BALO.themAnh(LOAI[k].ten, LOAI[k].anh);   // khung thông báo (thongbao.js) lấy hình theo tên
  const khung = new Image(); khung.src = 'assets/ui/khung-tien.png';
  const TRON = [76, 71, 74], BANG = [138, 33, 184, 72];     // px ảnh khung (360 x 143): tâm + đường kính ô tròn; ô chữ [x, y, w, h]
  const nhay = { voso: 0, amber: 0 };                       // giây còn phóng to icon sau khi cộng tiền

  function them(k, n) { vi[k] += n; nhay[k] = 0.25; }
  function tru(k, n) { if (vi[k] < n) return false; vi[k] -= n; return true; }   // cho chỗ tiêu tiền sau này
  function roi(b) {
    if (!b.L) return;
    const ra = thuong(b);
    if (ra.voso) ra.voso = Math.round(ra.voso * THUOC.he('so', 1.3));   // Thuốc vỏ sò +30%
    for (const k in ra) {
      if (ds.length >= TOI_DA) { const c = ds.shift(); them(c.k, c.n); }   // quá nhiều đống: đống cũ nhất vào ví luôn, không mất
      ds.push({ x: b.x + (k === 'amber' ? 22 : -22), y: b.y + 8, k, n: ra[k], t: 0 });
    }
  }
  function capNhat(dt) {
    for (const k in nhay) if (nhay[k] > 0) nhay[k] -= dt;
    const p = window.GAME.pl, song = p.hp > 0 && p.act !== 'death';
    for (let i = ds.length - 1; i >= 0; i--) {
      const d = ds[i]; d.t += dt;
      if (!d.bay) {
        if (d.t >= SONG) { ds.splice(i, 1); continue; }
        if (song && d.t >= CHO && Math.hypot(d.x - p.x, d.y - p.y) <= TAM) { d.bay = true; d.v = 0; d.tb = 0; }
        continue;
      }
      d.tb += dt; d.v = Math.min(900, d.v + 1500 * dt);
      const dx = p.x - d.x, dy = p.y - 6 - d.y, c = Math.hypot(dx, dy);
      if (c <= Math.max(10, d.v * dt) || d.tb > 1.5) { them(d.k, d.n); TB.vat(LOAI[d.k].ten, d.n); ds.splice(i, 1); }
      else { d.x += dx / c * d.v * dt; d.y += dy / c * d.v * dt; }
    }
  }
  function veDong(ctx, d) {
    const im = LOAI[d.k].im; if (!im.naturalWidth) return;
    const nay = d.t < 0.4 ? Math.sin(d.t / 0.4 * Math.PI) * 22 : 0, c = 24;
    ctx.save();
    if (!d.bay) {
      if (d.t > SONG - 10 && Math.sin(d.t * 14) < 0) ctx.globalAlpha = 0.15;
      ctx.fillStyle = 'rgba(25,22,12,0.3)'; ctx.beginPath(); ctx.ellipse(d.x, d.y, 9, 3, 0, 0, Math.PI * 2); ctx.fill();
    }
    ctx.drawImage(im, d.x - c / 2, d.y - c + 3 - nay, c, c);
    ctx.restore();
  }
  function dyn(list, ctx, left, top, right, bottom) {
    for (const d of ds) if (d.x > left - 40 && d.x < right + 40 && d.y > top - 40 && d.y < bottom + 40) list.push({ z: d.y, f: () => veDong(ctx, d) });
  }
  const gon = n => n < 10000 ? String(n) : (Math.floor(n / 100) / 10) + 'k';
  function ve(ctx, phai, y, rongBd) {                       // 2 khung nhỏ cạnh nhau, canh mép phải, ngay dưới bản đồ: Amber trái, Vỏ Sò phải
    if (!khung.complete || !khung.naturalWidth) return;
    const w = Math.round(Math.min(84, rongBd * 0.44)), k = w / khung.naturalWidth, h = khung.naturalHeight * k;
    ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    ['voso', 'amber'].forEach((ten, i) => {
      const x = phai - w - i * (w + 2), im = LOAI[ten].im;
      ctx.drawImage(khung, x, y, w, h);
      if (im.naturalWidth) { const c = TRON[2] * k * (1 + Math.max(0, nhay[ten])); ctx.drawImage(im, x + TRON[0] * k - c / 2, y + TRON[1] * k - c / 2, c, c); }
      ctx.font = 'bold ' + Math.max(9, Math.round(BANG[3] * k * 0.72)) + 'px Tiny5, sans-serif'; ctx.lineWidth = 2.5; ctx.strokeStyle = '#140a06';
      const chu = gon(vi[ten]), cx = x + (BANG[0] + BANG[2] / 2) * k, cy = y + (BANG[1] + BANG[3] / 2) * k + 0.5;
      ctx.strokeText(chu, cx, cy, BANG[2] * k); ctx.fillStyle = ten === 'amber' ? '#ffc24a' : '#f3ead2'; ctx.fillText(chu, cx, cy, BANG[2] * k);
    });
    ctx.restore();
  }
  window.TIEN = { vi, ds, them, tru, roi, capNhat, dyn, ve };
})();
