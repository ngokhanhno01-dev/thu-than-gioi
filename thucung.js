// ===== THÚ CƯNG (15/12/2026): mở bằng icon chân thú ở thanh dưới / phím P. Dùng lại khung trang-bi-khung.png.
// Ngăn trái: lưới thú đã nở (PET.ds, aptrung.js). Ngăn phải: thú đang chọn trên bệ đá + nút Mang theo / Cất về. Con đang mang = PET.mang (mới ghi nhớ, chưa đi theo - bước 2).
// Nút "Nhận thú thử" là TẠM để test, xóa khi người dùng duyệt. game.js gọi: THUCUNG.mo / dong / down / move / up / wheel / ve / dangMo. Esc, nút X hoặc bị đánh thì đóng.
(function () {
  const FW = 1375, FH = 837, anh = {};
  const nap = (k, f) => { const im = new Image(); im.onload = () => { anh[k] = im; }; im.src = 'assets/ui/' + f + '.png'; };
  nap('khung', 'trang-bi-khung'); nap('be', 'trang-bi-be'); nap('o', 'trang-bi-o-thuong'); nap('chon', 'trang-bi-o-chon'); nap('nut', 'balo-nut'); nap('chan', 'menu-thu-cung');
  const TEN_VUNG = { 'dong-co': 'Đồng Cỏ', 'rung-ram': 'Rừng Rậm', 'dam-lay': 'Đầm Lầy', 'sa-mac': 'Sa Mạc', 'nui-tuyet': 'Núi Tuyết', 'nui-lua': 'Núi Lửa' };
  const DONG = { x: 1255, y: 40, w: 110, h: 110 };
  const DS = { x: 100, y: 145, w: 728, h: 500 }, COT = 5, O = 136, BUOC = 148;      // lưới ô thú
  const NUT_THU = { x: 145, y: 668, w: 300, h: 88 }, NUT_TT = { x: 485, y: 668, w: 300, h: 88 }, NUT_MANG = { x: 953, y: 668, w: 300, h: 88 };
  let dangMo = false, K = 1, X = 0, Y = 0, hp0 = 0, cuon = 0, tay = null, chon = null, xemTT = false;
  const KIEU = { gan: 'Cận chiến', xa: 'Tầm xa', hotro: 'Hỗ trợ', bossGan: 'Boss cận chiến', bossXa: 'Boss tầm xa' };

  const P = r => ({ x: X + r.x * K, y: Y + r.y * K, w: r.w * K, h: r.h * K });
  const trong = (p, r, le = 0) => { const a = P(r); return p.x >= a.x - le && p.x <= a.x + a.w + le && p.y >= a.y - le && p.y <= a.y + a.h + le; };
  const cuonMax = () => Math.max(0, Math.ceil(PET.ds.length / COT) * BUOC - DS.h);
  const datCuon = c => { cuon = Math.max(0, Math.min(cuonMax(), c)); };

  function mo() { dangMo = true; tay = null; xemTT = false; chon = PET.mang || chon || PET.ds[0] || null; datCuon(cuon); hp0 = window.GAME.pl.hp; }
  function dong() { dangMo = false; tay = null; }
  function down(p, id) {
    if (!dangMo) return false;
    if (trong(p, DONG, 4)) dong();
    else if (trong(p, NUT_THU)) { chon = PET.thuThu(); xemTT = false; datCuon(1e9); }
    else if (chon && trong(p, NUT_TT)) xemTT = !xemTT;
    else if (chon && trong(p, NUT_MANG)) PET.mang = PET.mang === chon ? null : chon;
    else if (!xemTT && trong(p, DS)) tay = { id, x: p.x, y: p.y, goc: cuon, keo: false };
    return true;
  }
  function move(p, id) {
    if (!dangMo || !tay || tay.id !== id) return dangMo;
    if (Math.abs(p.y - tay.y) > 8) tay.keo = true;
    if (tay.keo) datCuon(tay.goc - (p.y - tay.y) / K);
    return true;
  }
  function up(id, huy) {
    if (!tay || tay.id !== id) return;
    if (!huy && !tay.keo) {
      const c = Math.floor(((tay.x - X) / K - DS.x) / BUOC), h = Math.floor(((tay.y - Y) / K - DS.y + cuon) / BUOC);
      if (c >= 0 && c < COT && PET.ds[h * COT + c]) chon = PET.ds[h * COT + c];
    }
    tay = null;
  }
  function wheel(d) { if (!dangMo) return false; datCuon(cuon + d / K); return true; }

  function ve(ctx, W, H) {
    if (!dangMo) return;
    const pl = window.GAME.pl;
    if (pl.hp < hp0 - 0.01 || pl.hp <= 0) { dong(); return; }
    hp0 = pl.hp;
    const im = anh.khung, fw = im ? im.width : FW, fh = im ? im.height : FH;
    K = Math.min((W - 12) / fw, (H - 12) / fh); X = (W - fw * K) / 2; Y = (H - fh * K) / 2;
    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(0, 0, W, H);
    if (im) ctx.drawImage(im, X, Y, fw * K, fh * K); else { ctx.fillStyle = '#2a1c14'; ctx.fillRect(X, Y, fw * K, fh * K); }
    ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    const chu = (t, x, y, co, mau = '#f3ead2', rong = 330, canh = 'center') => {
      ctx.textAlign = canh; ctx.font = 'bold ' + Math.max(8, Math.round(co * K)) + 'px sans-serif'; ctx.lineWidth = 3; ctx.strokeStyle = '#140a06';
      ctx.strokeText(t, X + x * K, Y + y * K, rong * K); ctx.fillStyle = mau; ctx.fillText(t, X + x * K, Y + y * K, rong * K);
    };
    const hinh = (img, x, y, w, h) => { if (img) ctx.drawImage(img, X + x * K, Y + y * K, w * K, h * K); };
    const thu = (t, cx, day, rong, cao) => {                  // con thú đứng, đáy ở `day`; chưa nạp xong thì vẽ tạm ảnh trứng
      const c = t.con;
      if (c && c.im.complete && c.im.naturalWidth) { const s = Math.min(rong / c.w, cao / c.h); ctx.drawImage(c.im, c.x, c.y, c.w, c.h, X + (cx - c.w * s / 2) * K, Y + (day - c.h * s) * K, c.w * s * K, c.h * s * K); }
      else if (t.anh && t.anh.complete && t.anh.naturalWidth) { const s = Math.min(rong, cao); hinh(t.anh, cx - s / 2, day - s, s, s); }
    };
    const nut = (r, t, mau) => { hinh(anh.nut, r.x, r.y, r.w, r.h); chu(t, r.x + r.w / 2, r.y + r.h / 2 + 1, 32, mau, r.w * 0.72); };
    chu('Thú Cưng', 687, 75, 44, '#ffe9a8', 300);

    const thongTin = () => {                                   // ngăn trái: vai trò + kỹ năng cưng của loài (dữ liệu trong thu.js)
      const L = THU.LOAI[chon.id], kn = L.kn || {}, cung = kn.cung;
      let y = 165;
      const doan = (t, co = 28, mau = '#f3ead2') => {          // chữ dài: tự xuống dòng
        ctx.font = 'bold ' + Math.max(8, Math.round(co * K)) + 'px sans-serif';
        let dong = '';
        for (const tu of t.split(' ')) {
          if (dong && ctx.measureText(dong + ' ' + tu).width > 690 * K) { chu(dong, 120, y, co, mau, 700, 'left'); y += co + 10; ctx.font = 'bold ' + Math.max(8, Math.round(co * K)) + 'px sans-serif'; dong = tu; }
          else dong = dong ? dong + ' ' + tu : tu;
        }
        chu(dong, 120, y, co, mau, 700, 'left'); y += co + 10;
      };
      const muc = (ten, t) => { if (!t) return; y += 14; doan(ten, 30, '#ffc977'); doan(t); };
      doan('Kiểu đánh: ' + (KIEU[L.loai] || L.loai), 32, '#ffe9a8');
      muc('Vai trò', L.vai);
      muc('Đánh thường', (L.danhPhu || '').replace(/\s*\([^)]*chưa làm[^)]*\)/, ''));   // bỏ ghi chú nội bộ
      if (cung) muc('Kỹ năng: ' + kn.ten + '  (hồi ' + (kn.cdThat || kn.cd || 15) + ' giây)', cung.moTa.replace(/^CƯNG: /, ''));
      else muc('Kỹ năng', 'Thú boss chưa có kỹ năng thú cưng.');
      const cs = THU.chiSoCung(chon), so = n => n.toLocaleString('vi-VN');
      y += 14; doan('Máu ' + so(cs.mau) + '  ·  Công ' + so(cs.cong) + '  ·  Thủ ' + so(cs.thu), 30, '#9fe07a');
    };
    const a = P(DS);
    if (xemTT && chon) thongTin(); else {
    ctx.save(); ctx.beginPath(); ctx.rect(a.x, a.y, a.w, a.h); ctx.clip();
    PET.ds.forEach((t, i) => {
      const x = DS.x + (i % COT) * BUOC, y = DS.y + Math.floor(i / COT) * BUOC - cuon;
      if (y > DS.y + DS.h || y + O < DS.y) return;
      hinh(t === chon ? anh.chon : anh.o, x, y, O, O);
      thu(t, x + O / 2, y + O - 20, O - 30, O - 36);
      chu(t.pham, x + 14, y + O - 22, 28, PET.mauPham(t.pham), 70, 'left');
      if (t === PET.mang) hinh(anh.chan, x + O - 52, y + 6, 46, 46);
    });
    ctx.restore();
    if (!PET.ds.length) { chu('Chưa có thú cưng', 465, 340, 36, '#c3b190', 600); chu('Ấp trứng ở Người nuôi thú cưng', 465, 396, 28, '#c3b190', 600); }
    }
    nut(NUT_THU, 'Nhận thú thử', '#f3ead2');
    if (chon) nut(NUT_TT, xemTT ? 'Danh sách' : 'Thông tin', '#f3ead2');

    if (anh.be) { const w = 360, h = w * anh.be.height / anh.be.width; hinh(anh.be, 923, 330, w, h); }
    if (!chon) chu('Chưa chọn thú', 1103, 560, 30, '#c3b190', 350);
    else {
      thu(chon, 1103, 392, 300, 235);
      chu(chon.ten, 1103, 493, 34, '#ffffff', 360);
      chu('Phẩm ' + chon.pham, 1103, 537, 42, PET.mauPham(chon.pham), 360);
      chu('Cấp ' + chon.lv + '  ·  ' + TEN_VUNG[chon.vung], 1103, 579, 28, '#c3b190', 360);
      const max = chon.lv >= PET.LV_MAX, q = max ? 1 : chon.xp / PET.xpCan(chon), o = (x, y, w, h, mau) => { ctx.fillStyle = mau; ctx.fillRect(X + x * K, Y + y * K, w * K, h * K); };
      o(953, 600, 300, 32, '#140a06'); o(956, 603, 294, 26, '#5a4130'); o(956, 603, 294 * Math.min(1, q), 26, '#4a82c0');
      chu(max ? 'Cấp tối đa' : 'KN ' + chon.xp.toLocaleString('vi-VN') + ' / ' + PET.xpCan(chon).toLocaleString('vi-VN'), 1103, 617, 23, '#ffffff', 280);
      chu(PET.mang === chon ? 'Đang mang theo' : chon.boss ? 'Boss' : chon.ta ? 'Tinh Anh' : '', 1103, 650, 24, PET.mang === chon ? '#9fe07a' : chon.boss ? '#ff8a5a' : '#ffd65a', 360);
      nut(NUT_MANG, PET.mang === chon ? 'Cất về' : 'Mang theo', '#ffe9a8');
    }
    ctx.restore();
  }
  window.THUCUNG = { mo, dong, down, move, up, wheel, ve, dangMo: () => dangMo };
})();
