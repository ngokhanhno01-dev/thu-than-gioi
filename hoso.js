// ===== NHÂN VẬT (14/12/2026): mở bằng icon "Nhân vật" ở thanh dưới / phím C. Dùng chung khung trang-bi-khung.png.
// Ngăn trái (rộng): bảng CHỈ SỐ TỔNG (gốc theo cấp + trang bị + vũ khí), dưới cùng là vũ khí + thông thạo. Ngăn phải: nhân vật + cấp, kinh nghiệm (người dùng chốt 14/12).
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
  function mo() { dangMo = true; hp0 = window.GAME.pl.hp + (window.GAME.pl.doiMat || 0); }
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
    if (pl.hp + (pl.doiMat || 0) < hp0 - 0.01 || pl.hp <= 0) { dong(); return; }   // bị đánh: tự đóng để còn thấy đường chạy
    hp0 = pl.hp + (pl.doiMat || 0);
    const im = anh.khung, fw = im ? im.width : FW, fh = im ? im.height : FH;
    K = Math.min((W - 12) / fw, (H - 12) / fh); X = (W - fw * K) / 2; Y = (H - fh * K) / 2;
    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(0, 0, W, H);
    if (im) ctx.drawImage(im, X, Y, fw * K, fh * K); else { ctx.fillStyle = '#2a1c14'; ctx.fillRect(X, Y, fw * K, fh * K); }
    ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    const chu = (t, x, y, co, mau = '#f3ead2', rong = 330, canh = 'left') => {
      ctx.textAlign = canh; ctx.font = 'bold ' + Math.max(8, Math.round(co * K)) + 'px Tiny5, sans-serif'; ctx.lineWidth = 3; ctx.strokeStyle = '#140a06';
      ctx.strokeText(t, X + x * K, Y + y * K, rong * K); ctx.fillStyle = mau; ctx.fillText(t, X + x * K, Y + y * K, rong * K);
    };
    const hop = (x, y, w, h, nen = 'rgba(243,234,210,0.09)') => {   // ô nền bo góc
      ctx.beginPath(); ctx.roundRect(X + x * K, Y + y * K, w * K, h * K, 12 * K); ctx.fillStyle = nen; ctx.fill();
    };
    const thanh = (x, y, w, h, p, mau, nhan) => {          // thanh tiến độ: rãnh nâu sáng (trống vẫn thấy) + chữ ở giữa
      hop(x, y, w, h, '#140a06'); hop(x + 3, y + 3, w - 6, h - 6, '#5a4130');
      const q = Math.max(0, Math.min(1, p)); if (q > 0) { ctx.fillStyle = mau; ctx.fillRect(X + (x + 5) * K, Y + (y + 5) * K, (w - 10) * K * q, (h - 10) * K); }
      chu(nhan, x + w / 2, y + h / 2 + 1, h * 0.72, '#ffffff', w - 16, 'center');
    };
    chu('Nhân Vật', 687, 75, 44, '#ffe9a8', 300, 'center');

    // ----- ngăn phải (hẹp): nhân vật + cấp + kinh nghiệm
    const be = anh.be;
    if (be) {
      const bw = 370 * K, bh = bw * be.height / be.width, bx = X + 918 * K, by = Y + 440 * K;
      ctx.drawImage(be, bx, by, bw, bh);
      if (G.veNguoi) G.veNguoi(ctx, bx + bw * 0.5, by + bh * 0.3, 255 * K);
    }
    const max = pl.lv >= 100, pKn = max ? 1 : (pl.xp || 0) / (pl.xpMax || 1);
    chu('Cấp ' + pl.lv, 1103, 650, 48, '#ffe9a8', 370, 'center');
    thanh(923, 695, 360, 42, pKn, '#4a82c0', max ? 'Cấp tối đa' : 'KN ' + so(pl.xp) + ' / ' + so(pl.xpMax));

    // ----- ngăn trái (rộng): bảng chỉ số, mỗi dòng một ô; vũ khí + thông thạo ở cuối
    const tb = window.TRANGBI ? TRANGBI.tong() : {}, tbMau = tb['Máu'] || 0, tbCong = tb['Công'] || 0, tbThu = tb['Thủ'] || 0;
    const ghep = (goc, do_, vkc, cuoi) => 'Gốc ' + so(goc) + (do_ ? ' + Đồ ' + so(do_) : '') + (vkc ? ' + Vũ khí ' + so(vkc) : '') + (cuoi ? ' + Thú cưỡi ' + so(cuoi) : '');
    const congVk = pl.congVk || 0, critX = pl.vkNt && pl.vkNt.critX ? pl.vkNt.critX : 1.5;
    const loai = G.vkLoai();
    const DONG = [
      ['Máu', so(pl.hpMax), ghep(pl.hpMax - tbMau - (pl.cuoiMau || 0), tbMau, 0, pl.cuoiMau), '#ff8a7a'],
      ['Công', so(pl.cong + congVk), ghep(pl.cong - tbCong - (pl.cuoiCong || 0), tbCong, congVk, pl.cuoiCong), '#ffb347'],
      ['Thủ', so(pl.thu), ghep(pl.thu - tbThu - (pl.cuoiThu || 0), tbThu, 0, pl.cuoiThu), '#8fc7ff'],
      ['Chí mạng', pt(pl.vkCrit || 0), pl.cuoiCrit ? 'Thú cưỡi +' + pt(pl.cuoiCrit) : '', '#ffe066'],
      ['ST chí mạng', 'x' + thapPhan(critX), '', '#e7a6ff'],
      ['Né tránh', pt(pl.cuoiNe || 0), pl.cuoiNe ? 'Thú cưỡi' : '', '#9fe0ff'],
      ['Xuyên giáp', pt(pl.cuoiXg || 0), pl.cuoiXg ? 'Thú cưỡi' : '', '#ffa36b'],
    ];
    DONG.forEach(([ten, gt, phu, mau], i) => {
      const y = 142 + i * 62;
      hop(95, y, 740, 56);
      chu(ten, 118, y + 29, 30, mau, 200);
      if (phu) chu(phu, 335, y + 29, 23, '#c3b190', 340);
      chu(gt, 812, y + 29, 36, '#ffffff', 130, 'right');
    });

    const mac = window.TRANGBI ? TRANGBI.daMac() : {}, vk = mac.vukhi, t = loai && G.thongThao();
    hop(95, 588, 740, 170, 'rgba(0,0,0,0.28)');
    if (!loai) {
      chu('Tay không', 465, 650, 34, '#f3ead2', 700, 'center');
      chu('Cầm vũ khí để có chí mạng', 465, 698, 26, '#c3b190', 700, 'center');
    } else {
      chu(vk ? vk.ten : loai, 118, 618, 34, vk ? VK_CHISO.pham(vk.pham).mau : '#f3ead2', 440);
      chu(VK_CHISO.VAI_TRO[loai] || '', 812, 618, 26, '#ffc977', 260, 'right');
      chu(moTaNoiTai(pl.vkNt), 118, 662, 26, '#f3ead2', 690);
      if (t) thanh(118, 694, 694, 44, t.lv >= 100 ? 1 : t.xp / t.can, '#c2842c', 'Thông thạo cấp ' + t.lv);
    }
    ctx.restore();
  }
  window.HOSO = { mo, dong, down, ve, dangMo: () => dangMo };
})();
