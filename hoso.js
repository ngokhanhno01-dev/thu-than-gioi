// ===== NHÂN VẬT (14/12/2026): mở bằng icon "Nhân vật" ở thanh dưới / phím C. Dùng chung khung trang-bi-khung.png.
// Nửa trái: nhân vật trên bệ + cấp, kinh nghiệm, vũ khí đang cầm, thông thạo. Nửa phải: CHỈ SỐ TỔNG (gốc theo cấp + trang bị + vũ khí).
// Chỉ đọc số, không đổi gì. game.js gọi: HOSO.mo / dong / down / ve / dangMo. Esc, nút X hoặc bị đánh thì đóng.
(function () {
  const FW = 1375, FH = 837, anh = {};
  const nap = (k, f) => { const im = new Image(); im.onload = () => { anh[k] = im; }; im.src = 'assets/ui/' + f + '.png'; };
  nap('khung', 'trang-bi-khung'); nap('be', 'trang-bi-be');
  const NUT_DONG = { x: 1255, y: 40, w: 110, h: 110 };
  let dangMo = false, K = 1, X = 0, Y = 0, hp0 = 0;
  const so = n => Math.round(n).toLocaleString('vi-VN');
  const pt = v => Math.round(v * 100) + '%';
  const thapPhan = v => v.toFixed(1).replace('.', ',');
  function moTaNoiTai(n) {
    if (!n) return '';
    switch (n.loai) {
      case 'kiem': return 'Chí mạng gây x' + thapPhan(n.critX) + ' sát thương';
      case 'dao': return 'Nhát thứ 3 liên tiếp +' + pt(n.them);
      case 'riu': return pt(n.xs) + ' gây xuất huyết ' + n.giay + ' giây';
      case 'bua': return pt(n.xs) + ' làm choáng ' + thapPhan(n.giay) + ' giây';
      case 'thuong': return 'Địch dưới ' + pt(n.nguong) + ' máu: +' + pt(n.them);
      case 'cung': return pt(n.xs) + ' làm chậm địch ' + pt(n.cham);
      case 'no': return 'Phá giáp: địch nhận thêm ' + pt(n.them);
      case 'boomerang': return 'Lượt về +' + pt(n.them) + ', có dội lan';
    }
    return '';
  }
  function mo() { dangMo = true; hp0 = window.GAME.pl.hp; }
  function dong() { dangMo = false; }
  function down(p) {                              // đang mở: nuốt mọi cú chạm, chỉ nút X đóng
    if (!dangMo) return false;
    const r = NUT_DONG;
    if (p.x >= X + r.x * K - 6 && p.x <= X + (r.x + r.w) * K + 6 && p.y >= Y + r.y * K - 6 && p.y <= Y + (r.y + r.h) * K + 6) dong();
    return true;
  }
  function ve(ctx, W, H) {
    if (!dangMo) return;
    const G = window.GAME, pl = G.pl;
    if (pl.hp < hp0 - 0.01 || pl.hp <= 0) { dong(); return; }   // bị đánh: tự đóng để còn thấy đường chạy
    hp0 = pl.hp;
    const im = anh.khung, fw = im ? im.width : FW, fh = im ? im.height : FH;
    K = Math.min((W - 12) / fw, (H - 12) / fh); X = (W - fw * K) / 2; Y = (H - fh * K) / 2;
    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(0, 0, W, H);
    if (im) ctx.drawImage(im, X, Y, fw * K, fh * K); else { ctx.fillStyle = '#2a1c14'; ctx.fillRect(X, Y, fw * K, fh * K); }
    ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    const chu = (t, x, y, co, mau = '#f3ead2', rong = 330, canh = 'left') => {
      ctx.textAlign = canh; ctx.font = 'bold ' + Math.max(8, Math.round(co * K)) + 'px sans-serif'; ctx.lineWidth = 3; ctx.strokeStyle = '#140a06';
      ctx.strokeText(t, X + x * K, Y + y * K, rong * K); ctx.fillStyle = mau; ctx.fillText(t, X + x * K, Y + y * K, rong * K);
    };
    const thanh = (x, y, w, h, p, mau) => {
      ctx.fillStyle = '#140a06'; ctx.fillRect(X + x * K, Y + y * K, w * K, h * K);
      ctx.fillStyle = mau; ctx.fillRect(X + (x + 3) * K, Y + (y + 3) * K, (w - 6) * K * Math.max(0, Math.min(1, p)), (h - 6) * K);
    };
    chu('Nhân Vật', 687, 75, 44, '#ffe9a8', 300, 'center');

    // ----- nửa trái: nhân vật + cấp + vũ khí
    const be = anh.be;
    if (be) {
      const bw = 340 * K, bh = bw * be.height / be.width, bx = X + 72 * K, by = Y + 510 * K;
      ctx.drawImage(be, bx, by, bw, bh);
      if (G.veNguoi) G.veNguoi(ctx, bx + bw * 0.5, by + bh * 0.3, 260 * K);
    }
    const tx = 525, tw = 318;
    chu('Cấp ' + pl.lv, tx, 180, 50, '#ffe9a8', tw);
    const max = pl.lv >= 100, pKn = max ? 1 : (pl.xp || 0) / (pl.xpMax || 1);
    thanh(tx, 220, tw, 26, pKn, '#5a93cc');
    chu(max ? 'Cấp tối đa' : 'KN ' + so(pl.xp) + ' / ' + so(pl.xpMax), tx, 275, 28, '#9fd0ff', tw);

    const mac = window.TRANGBI ? TRANGBI.daMac() : {}, vk = mac.vukhi, loai = G.vkLoai();
    chu('Vũ khí', tx, 355, 28, '#c9b893', tw);
    chu(loai ? (vk ? vk.ten : loai) : 'Tay không', tx, 400, 34, vk ? VK_CHISO.pham(vk.pham).mau : '#f3ead2', tw);
    if (loai) {
      chu(VK_CHISO.VAI_TRO[loai] || '', tx, 450, 28, '#ffc977', tw);
      chu(moTaNoiTai(pl.vkNt), tx, 490, 26, '#f3ead2', tw);
      const t = G.thongThao();
      if (t) {
        chu('Thông thạo cấp ' + t.lv, tx, 560, 30, '#c9b893', tw);
        thanh(tx, 592, tw, 24, t.lv >= 100 ? 1 : t.xp / t.can, '#d99a3d');
      }
    }

    // ----- nửa phải: chỉ số tổng
    const tb = window.TRANGBI ? TRANGBI.tong() : {}, tbMau = tb['Máu'] || 0, tbCong = tb['Công'] || 0, tbThu = tb['Thủ'] || 0;
    const ghep = (goc, do_, vkc) => 'Gốc ' + so(goc) + (do_ ? ' + Đồ ' + so(do_) : '') + (vkc ? ' + Vũ khí ' + so(vkc) : '');
    const congVk = pl.congVk || 0, critX = pl.vkNt && pl.vkNt.critX ? pl.vkNt.critX : 1.5;
    const DONG = [
      ['Máu', so(pl.hpMax), ghep(pl.hpMax - tbMau, tbMau), '#ff8a7a'],
      ['Công', so(pl.cong + congVk), ghep(pl.cong - tbCong, tbCong, congVk), '#ffb347'],
      ['Thủ', so(pl.thu), ghep(pl.thu - tbThu, tbThu), '#8fc7ff'],
      ['Chí mạng', pt(pl.vkCrit || 0), loai ? 'Theo vũ khí đang cầm' : 'Cần cầm vũ khí', '#ffe066'],
      ['ST chí mạng', 'x' + thapPhan(critX), 'Sát thương khi chí mạng', '#e7a6ff'],
    ];
    chu('Chỉ Số Tổng', 1102, 170, 36, '#ffe9a8', 370, 'center');
    DONG.forEach(([ten, gt, phu, mau], i) => {
      const y = 245 + i * 108;
      chu(ten, 920, y, 34, mau, 200);
      chu(gt, 1285, y, 38, '#ffffff', 165, 'right');
      chu(phu, 920, y + 42, 24, '#b9a888', 365);
      ctx.fillStyle = 'rgba(243,234,210,0.14)'; ctx.fillRect(X + 920 * K, Y + (y + 72) * K, 365 * K, Math.max(1, 2 * K));
    });
    ctx.restore();
  }
  window.HOSO = { mo, dong, down, ve, dangMo: () => dangMo };
})();
