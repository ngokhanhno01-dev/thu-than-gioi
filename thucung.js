// ===== THÚ CƯNG (15/12/2026): mở bằng icon chân thú ở thanh dưới / phím P. Dùng lại khung trang-bi-khung.png.
// Ngăn trái: lưới thú đã nở (PET.ds, aptrung.js). Ngăn phải: thú đang chọn trên bệ đá + nút Mang theo / Cất về. Con đang mang = PET.mang (mới ghi nhớ, chưa đi theo - bước 2).
// Nút Chọn (chọn nhiều) / Chọn tất cả / Thả / Khóa: ngoài chế độ chọn thì Thả / Khóa áp cho con đang xem. Con bị khóa và con đang mang theo KHÔNG thả được. game.js gọi: THUCUNG.mo / dong / down / move / up / wheel / ve / dangMo. Esc, nút X hoặc bị đánh thì đóng.
(function () {
  const FW = 1375, FH = 837, anh = {};
  const nap = (k, f) => { const im = new Image(); im.onload = () => { anh[k] = im; }; im.src = 'assets/ui/' + f + '.png'; };
  nap('khung', 'trang-bi-khung'); nap('be', 'trang-bi-be'); nap('o', 'trang-bi-o-thuong'); nap('chon', 'trang-bi-o-chon'); nap('nut', 'balo-nut'); nap('chan', 'menu-thu-cung'); nap('khoa', 'nut-o-khoa');
  const TEN_VUNG = { 'dong-co': 'Đồng Cỏ', 'rung-ram': 'Rừng Rậm', 'dam-lay': 'Đầm Lầy', 'sa-mac': 'Sa Mạc', 'nui-tuyet': 'Núi Tuyết', 'nui-lua': 'Núi Lửa' };
  const DONG = { x: 1255, y: 40, w: 110, h: 110 };
  const DS = { x: 100, y: 145, w: 728, h: 500 }, COT = 5, O = 136, BUOC = 148;      // lưới ô thú
  const HANG_NUT = [0, 1, 2, 3].map(i => ({ x: 100 + i * 184, y: 668, w: 176, h: 88 })), [NUT_CHON, NUT_HET, NUT_THA, NUT_KHOA] = HANG_NUT;
  const NUT_TT = { x: 908, y: 668, w: 190, h: 88 }, NUT_MANG = { x: 1108, y: 668, w: 190, h: 88 };
  let nhieu = false, chacT = 0; const dsChon = new Set();      // chế độ chọn nhiều; chacT = hạn bấm lần 2 để thả
  const dangChon = () => nhieu ? PET.ds.filter(t => dsChon.has(t)) : chon ? [chon] : [];
  const thaDuoc = () => dangChon().filter(t => !t.khoa && t !== PET.mang);
  let daChon = false;                                   // nhiệm vụ D2: người chơi đã chạm chọn thú chưa (hướng dẫn Bước 1 -> 2)
  let dangMo = false, K = 1, X = 0, Y = 0, hp0 = 0, cuon = 0, tay = null, chon = null, xemTT = false;
  const KIEU = { gan: 'Cận chiến', xa: 'Tầm xa', hotro: 'Hỗ trợ', bossGan: 'Boss cận chiến', bossXa: 'Boss tầm xa' };

  const P = r => ({ x: X + r.x * K, y: Y + r.y * K, w: r.w * K, h: r.h * K });
  const trong = (p, r, le = 0) => { const a = P(r); return p.x >= a.x - le && p.x <= a.x + a.w + le && p.y >= a.y - le && p.y <= a.y + a.h + le; };
  const cuonMax = () => Math.max(0, Math.ceil(PET.ds.length / COT) * BUOC - DS.h);
  const datCuon = c => { cuon = Math.max(0, Math.min(cuonMax(), c)); };

  // NÂNG CẤP (17/12/2026, người dùng chốt): chỉ mở ở NPC Người nuôi thú cưng. Giá = cấp hiện tại / 5 làm tròn lên (Amber), không vượt cấp nhân vật.
  let nang = false;
  const NUT_NANG = { x: 908, y: 668, w: 390, h: 88 };
  const giaNang = t => Math.ceil(t.lv / 5);
  const chanNang = t => t.lv >= window.GAME.pl.lv ? 'Đã bằng cấp nhân vật' : TIEN.vi.amber < giaNang(t) ? 'Không đủ Amber' : '';
  function nangCap(t) { if (chanNang(t) || !TIEN.tru('amber', giaNang(t))) return; t.lv++; }

  function mo(kieuNang) { nang = !!kieuNang; dangMo = true; tay = null; xemTT = false; nhieu = false; chacT = 0; dsChon.clear(); daChon = false; chon = PET.mang || chon || PET.ds[0] || null; datCuon(cuon); hp0 = window.GAME.pl.hp + (window.GAME.pl.doiMat || 0); }
  function dong() { dangMo = false; tay = null; }
  function down(p, id) {
    if (!dangMo) return false;
    if (trong(p, DONG, 4)) dong();
    else if (nang) {
      if (chon && trong(p, NUT_NANG)) nangCap(chon);
      else if (trong(p, DS)) tay = { id, x: p.x, y: p.y, goc: cuon, keo: false };
    }
    else if (trong(p, NUT_CHON)) { nhieu = !nhieu; dsChon.clear(); xemTT = false; chacT = 0; }
    else if (trong(p, NUT_HET)) {
      const het = nhieu && dsChon.size === PET.ds.length; nhieu = true; xemTT = false; chacT = 0; dsChon.clear(); if (!het) PET.ds.forEach(t => dsChon.add(t));
    } else if (trong(p, NUT_THA)) {
      const bo = thaDuoc(); if (!bo.length) return true;
      if (performance.now() > chacT) { chacT = performance.now() + 3000; return true; }   // bấm 2 lần mới thả
      for (const t of bo) { PET.ds.splice(PET.ds.indexOf(t), 1); dsChon.delete(t); }
      if (!PET.ds.includes(chon)) chon = PET.mang || PET.ds[0] || null; chacT = 0; datCuon(cuon);
    } else if (trong(p, NUT_KHOA)) { const ds = dangChon(), khoa = ds.some(t => !t.khoa); ds.forEach(t => { t.khoa = khoa; }); chacT = 0; }
    else if (chon && trong(p, NUT_TT)) xemTT = !xemTT;
    else if (chon && trong(p, NUT_MANG)) { PET.mang = PET.mang === chon ? null : chon; if (PET.mang && window.NHIEMVU) NHIEMVU.bao('mang', 'thu'); }   // nhiệm vụ D2: mang thú theo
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
      const t = c >= 0 && c < COT && PET.ds[h * COT + c];
      if (t) { chon = t; daChon = true; chacT = 0; if (nhieu && !dsChon.delete(t)) dsChon.add(t); }
    }
    tay = null;
  }
  function wheel(d) { if (!dangMo) return false; datCuon(cuon + d / K); return true; }

  function ve(ctx, W, H) {
    if (!dangMo) return;
    const pl = window.GAME.pl;
    if (pl.hp + (pl.doiMat || 0) < hp0 - 0.01 || pl.hp <= 0) { dong(); return; }
    hp0 = pl.hp + (pl.doiMat || 0);
    const im = anh.khung, fw = im ? im.width : FW, fh = im ? im.height : FH;
    K = Math.min((W - 12) / fw, (H - 12) / fh); X = (W - fw * K) / 2; Y = (H - fh * K) / 2;
    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(0, 0, W, H);
    if (im) ctx.drawImage(im, X, Y, fw * K, fh * K); else { ctx.fillStyle = '#2a1c14'; ctx.fillRect(X, Y, fw * K, fh * K); }
    ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    const chu = (t, x, y, co, mau = '#f3ead2', rong = 330, canh = 'center') => {
      ctx.textAlign = canh; ctx.font = 'bold ' + Math.max(8, Math.round(co * K)) + 'px Tiny5, sans-serif'; ctx.lineWidth = 3; ctx.strokeStyle = '#140a06';
      ctx.strokeText(t, X + x * K, Y + y * K, rong * K); ctx.fillStyle = mau; ctx.fillText(t, X + x * K, Y + y * K, rong * K);
    };
    const hinh = (img, x, y, w, h) => { if (img) ctx.drawImage(img, X + x * K, Y + y * K, w * K, h * K); };
    const thu = (t, cx, day, rong, cao) => {                  // con thú đứng, đáy ở `day`; chưa nạp xong thì vẽ tạm ảnh trứng
      const c = t.con;
      if (c && c.im.complete && c.im.naturalWidth) { const s = Math.min(rong / c.w, cao / c.h); ctx.drawImage(c.im, c.x, c.y, c.w, c.h, X + (cx - c.w * s / 2) * K, Y + (day - c.h * s) * K, c.w * s * K, c.h * s * K); }
      else if (t.anh && t.anh.complete && t.anh.naturalWidth) { const s = Math.min(rong, cao); hinh(t.anh, cx - s / 2, day - s, s, s); }
    };
    const nut = (r, t, mau) => { hinh(anh.nut, r.x, r.y, r.w, r.h); chu(t, r.x + r.w / 2, r.y + r.h / 2 + 1, 32, mau, r.w * 0.72); };
    chu(nang ? 'Nâng Cấp Thú Cưng' : 'Thú Cưng', 687, 75, 44, '#ffe9a8', 360);

    const thongTin = () => {                                   // ngăn trái: vai trò + kỹ năng cưng của loài (dữ liệu trong thu.js)
      const L = THU.LOAI[chon.id], kn = THU.knThu(chon.id, chon.ta);
      let y = 165;
      const doan = (t, co = 28, mau = '#f3ead2') => {          // chữ dài: tự xuống dòng
        ctx.font = 'bold ' + Math.max(8, Math.round(co * K)) + 'px Tiny5, sans-serif';
        let dong = '';
        for (const tu of t.split(' ')) {
          if (dong && ctx.measureText(dong + ' ' + tu).width > 690 * K) { chu(dong, 120, y, co, mau, 700, 'left'); y += co + 10; ctx.font = 'bold ' + Math.max(8, Math.round(co * K)) + 'px Tiny5, sans-serif'; dong = tu; }
          else dong = dong ? dong + ' ' + tu : tu;
        }
        chu(dong, 120, y, co, mau, 700, 'left'); y += co + 10;
      };
      const muc = (ten, t) => { if (!t) return; y += 14; doan(ten, 30, '#ffc977'); doan(t); };
      doan('Kiểu đánh: ' + (KIEU[L.loai] || L.loai), 32, '#ffe9a8');
      muc('Vai trò', L.vai);
      muc('Đánh thường', (L.danhPhu || '').replace(/\s*\([^)]*chưa làm[^)]*\)/, ''));   // bỏ ghi chú nội bộ
      if (kn.ten) muc('Kỹ năng: ' + kn.ten + '  (hồi ' + kn.cd + ' giây)', kn.moTa);
      const cs = THU.chiSoCung(chon), so = n => n.toLocaleString('vi-VN');
      y += 14; doan('Công ' + so(cs.cong), 30, '#9fe07a');
    };
    const a = P(DS);
    if (xemTT && chon) thongTin(); else {
    ctx.save(); ctx.beginPath(); ctx.rect(a.x, a.y, a.w, a.h); ctx.clip();
    PET.ds.forEach((t, i) => {
      const x = DS.x + (i % COT) * BUOC, y = DS.y + Math.floor(i / COT) * BUOC - cuon;
      if (y > DS.y + DS.h || y + O < DS.y) return;
      hinh((nhieu ? dsChon.has(t) : t === chon) ? anh.chon : anh.o, x, y, O, O);
      thu(t, x + O / 2, y + O - 20, O - 30, O - 36);
      if (nang) chu('C.' + t.lv, x + O - 14, y + O - 22, 26, '#f3ead2', 70, 'right');
      chu(t.pham, x + 14, y + O - 22, 28, PET.mauPham(t.pham), 70, 'left');
      if (t === PET.mang) hinh(anh.chan, x + O - 52, y + 6, 46, 46);
      if (t.khoa) hinh(anh.khoa, x + 8, y + 8, 42, 42);
    });
    ctx.restore();
    if (!PET.ds.length) { chu('Chưa có thú cưng', 465, 340, 36, '#c3b190', 600); chu('Ấp trứng ở Người nuôi thú cưng', 465, 396, 28, '#c3b190', 600); }
    }
    const ds = dangChon(), cho = performance.now() < chacT;
    if (nang) {
      chu('Amber đang có: ' + TIEN.vi.amber, 464, 712, 34, '#ffc24a', 700);
    } else {
    nut(NUT_CHON, nhieu ? 'Xong' : 'Chọn', nhieu ? '#9fe07a' : '#f3ead2');
    nut(NUT_HET, 'Tất cả', '#f3ead2');
    nut(NUT_THA, cho ? 'Chắc chứ?' : nhieu ? 'Thả (' + thaDuoc().length + ')' : 'Thả', cho ? '#ff8a6a' : thaDuoc().length ? '#f3ead2' : '#8d7d65');
    nut(NUT_KHOA, ds.length && ds.every(t => t.khoa) ? 'Mở khóa' : 'Khóa', ds.length ? '#f3ead2' : '#8d7d65');
    if (chon) nut(NUT_TT, xemTT ? 'Danh sách' : 'Thông tin', '#f3ead2');
    }

    if (anh.be) { const w = 360, h = w * anh.be.height / anh.be.width; hinh(anh.be, 923, 330, w, h); }
    if (!chon) chu('Chưa chọn thú', 1103, 560, 30, '#c3b190', 350);
    else if (nang) {
      const chan = chanNang(chon), tran = chon.lv >= pl.lv, cong = THU.chiSoCung(chon).cong, sau = THU.chiSoCung(Object.assign({}, chon, { lv: chon.lv + 1 })).cong;
      const so = n => n.toLocaleString('vi-VN');
      thu(chon, 1103, 392, 300, 235);
      chu(chon.ten, 1103, 475, 34, '#ffffff', 360);
      chu(tran ? 'Cấp ' + chon.lv : 'Cấp ' + chon.lv + '  →  ' + (chon.lv + 1), 1103, 521, 38, '#ffe9a8', 360);
      chu(tran ? 'Công ' + so(cong) : 'Công ' + so(cong) + '  →  ' + so(sau), 1103, 565, 30, '#9fe07a', 360);
      if (!tran) chu('Giá: ' + giaNang(chon) + ' Amber', 1103, 607, 30, '#ffc24a', 360);
      if (chan) chu(chan, 1103, 646, 26, '#ff8a6a', 360);
      nut(NUT_NANG, 'Nâng cấp', chan ? '#8d7d65' : '#ffe9a8');
    } else {
      thu(chon, 1103, 392, 300, 235);
      chu(chon.ten, 1103, 493, 34, '#ffffff', 360);
      chu('Phẩm ' + chon.pham, 1103, 537, 42, PET.mauPham(chon.pham), 360);
      chu('Cấp ' + chon.lv + '  ·  ' + TEN_VUNG[chon.vung], 1103, 579, 28, '#c3b190', 360);
      chu(PET.mang === chon ? 'Đang mang theo' : chon.boss ? 'Boss' : chon.tl ? 'Thủ Lĩnh' : chon.ta ? 'Tinh Anh' : '', 1103, 650, 24, PET.mang === chon ? '#9fe07a' : chon.boss ? '#ff8a5a' : chon.tl ? '#ff7ad9' : '#ffd65a', 360);
      nut(NUT_MANG, PET.mang === chon ? 'Cất về' : 'Mang theo', '#ffe9a8');
    }
    // ---- hướng dẫn từng bước (nhiệm vụ D2 Mang thú theo): vòng sáng nhấp nháy chỉ đúng ô thú / nút Mang theo + dòng chữ phía trên danh sách
    const hd = window.NHIEMVU && NHIEMVU.goiYMang && NHIEMVU.goiYMang();
    if (hd) {
      let r = null, buoc = '';
      if (nang) buoc = 'Đóng màn này, rồi bấm icon Thú cưng ở thanh dưới';
      else if (!PET.ds.length) buoc = 'Chưa có thú cưng: ấp trứng ở Người nuôi thú cưng';
      else if (nhieu) { r = NUT_CHON; buoc = 'Bấm Xong để thoát chế độ chọn nhiều'; }
      else if (!daChon) {
        const i = PET.ds.indexOf(chon), y = DS.y + Math.floor(i / COT) * BUOC - cuon;
        if (i >= 0 && y >= DS.y - 4 && y + O <= DS.y + DS.h + 4) r = { x: DS.x + (i % COT) * BUOC, y, w: O, h: O };
        buoc = 'Bước 1/2: chạm thú cưng muốn mang';
      } else { r = NUT_MANG; buoc = 'Bước 2/2: bấm Mang theo'; }
      const bn = P({ x: 100, y: 98, w: 728, h: 44 });
      ctx.fillStyle = 'rgba(20,10,4,0.78)'; ctx.fillRect(bn.x, bn.y, bn.w, bn.h);
      chu(buoc, 464, 121, 26, '#ffe27a', 700);
      if (r) {
        const a = P(r), xung = 0.5 + 0.5 * Math.sin(Date.now() / 1000 * 5);
        ctx.save(); ctx.lineWidth = (3 + 2 * xung) * K + 1; ctx.strokeStyle = 'rgba(255,214,74,' + (0.65 + 0.35 * xung) + ')'; ctx.shadowColor = '#ffd24a'; ctx.shadowBlur = 14 * K;
        ctx.strokeRect(a.x - 3 * K, a.y - 3 * K, a.w + 6 * K, a.h + 6 * K); ctx.restore();
      }
    }
    ctx.restore();
  }
  window.THUCUNG = { mo, dong, down, move, up, wheel, ve, dangMo: () => dangMo };
})();
