// ===== BALO + KHO (13/12/2026): khung 100 ô cuộn dọc bên trái, thông tin + thanh số lượng + nút bên phải. Mở bằng icon balo ở thanh dưới (phím I).
// Đồ lưu trong bộ nhớ (tải lại game là mất, chưa có lưu game). Sử dụng: CHƯA có công dụng (chờ thiết kế). game.js gọi: BALO.mo / down / move / up / wheel / ve.
(function () {
  const SO_O = 100, COT = 5;
  const TUI = { o: new Array(SO_O).fill(null), mo: 50 }, KHO = { o: new Array(SO_O).fill(null), mo: 10 };   // mo = số ô đã mở; ô còn lại khóa (sau này mở bằng tiền)
  const ICON = { 'Gỗ': 'go', 'Quả mọng': 'qua-mong', 'Lá cây': 'la-cay', 'Lá to': 'la-to', 'Lá thùa': 'la-thua', 'Cỏ sợi': 'co-soi', 'Cỏ rừng': 'co-rung', 'Cỏ đuôi mèo': 'co-duoi-meo', 'Cỏ băng': 'co-bang', 'Nấm đỏ': 'nam-do', 'Nấm lớn': 'nam-lon', 'Nấm nâu': 'nam-nau', 'Nấm tím': 'nam-tim', 'Hoa đỏ': 'hoa-do', 'Lan rừng': 'lan-rung', 'Hoa đầm lầy': 'hoa-dam-lay', 'Hoa sa mạc': 'hoa-sa-mac', 'Đá cuội': 'da-cuoi', 'Đá dung nham vụn': 'da-dung-nham', 'Cành khô': 'canh-kho', 'Cành băng': 'canh-bang', 'Lá thông tuyết': 'la-thong-tuyet', 'Xương': 'xuong', 'Quả đỏ': 'qua-do', 'Quả tím': 'qua-tim', 'Quả lê gai': 'le-gai', 'Quả tuyết': 'qua-tuyet', 'Nấm rừng': 'nam-rung', 'Nấm độc': 'nam-doc', 'Hoa oải hương': 'hoa-oai-huong', 'Hoa sen': 'hoa-sen', 'Đá': 'da', 'Quặng đồng': 'quang-dong', 'Quặng bạc': 'quang-bac', 'Quặng vàng': 'quang-vang', 'Kim cương': 'kim-cuong', 'Lục bảo': 'luc-bao', 'Đá hắc diệm': 'da-hac-diem', 'Quặng dung nham': 'quang-dung-nham', 'Da thú': 'da-thu', 'Lông len': 'long-len', 'Nanh vuốt': 'nanh-vuot', 'Thịt': 'thit', 'Vảy cứng': 'vay-cung', 'Mảnh băng': 'manh-bang', 'Tim lửa': 'tim-lua', 'Gel slime': 'gel-slime', 'Túi độc': 'tui-doc', 'Lõi Rừng': 'loi-rung', 'Lõi Đầm': 'loi-dam', 'Lõi Sa Mạc': 'loi-sa-mac', 'Lõi Tuyết': 'loi-tuyet', 'Lõi Lửa': 'loi-lua', 'Thỏi đồng': 'thoi-dong', 'Thỏi bạc': 'thoi-bac', 'Thỏi vàng': 'thoi-vang', 'Dây thừng': 'day-thung', 'Vải': 'vai', 'Da thuộc': 'da-thuoc', 'Than': 'than', 'Kim cương mài': 'kim-cuong-mai', 'Lục bảo mài': 'luc-bao-mai', 'Hắc diệm mài': 'hac-diem-mai', 'Khối dung nham': 'khoi-dung-nham', 'Thịt nướng': 'thit-nuong', 'Mứt quả': 'mut-qua', 'Canh nấm': 'canh-nam', 'Nấm xào': 'nam-xao', 'Thịt hầm hoa': 'thit-ham-hoa', 'Trà hoa sen': 'tra-hoa-sen', 'Cháo đầm lầy': 'chao-dam-lay', 'Súp lê gai': 'sup-le-gai', 'Chè quả tuyết': 'che-qua-tuyet', 'Tiệc thịt': 'tiec-thit' };
  for (const t of THUOC.ten) ICON[t] = THUOC.icon(t);
  for (const t of MONAN.tenKK) ICON[t] = 'mon-la';   // Món kinh khủng: nhiều tên, chung 1 icon   // đủ icon cho mọi vật nhặt; vật mới thiếu icon thì hiện tên trong ô
  const anh = {};
  const nap = (k, f) => { const im = new Image(); im.onload = () => { anh[k] = im; }; im.src = 'assets/' + f + '.png'; };
  for (const n of ['khung', 'nut', 'nut-nhan', 'tru', 'cong', 'ray', 'num']) nap(n, 'ui/balo-' + n);
  nap('khoa', 'ui/nut-o-khoa');
  for (const n in ICON) nap(n, 'vat-pham/' + ICON[n]);

  const dangNap = {};                          // ảnh vật phẩm nạp khi cần (trứng): tên -> Image
  function themAnh(ten, src) { let im = dangNap[ten]; if (!im) { im = dangNap[ten] = new Image(); im.onload = () => { anh[ten] = im; }; im.src = src; } return im; }

  let cur = TUI, che = 'balo';                 // che: 'balo' | 'lay' (mở kho) | 'cat' (cất vào kho) | 'hoi' (menu 3 lựa chọn ở NPC Kho); ô = { ten, n }
  let dangMo = false, chon = -1, nhieu = false, sl = 1, keo = null, hoi = 0, hp0 = 0, nhan = null, nhanT = 0, bao = '', baoT = 0;
  const danh = new Set();                      // ô được đánh dấu ở chế độ Chọn
  let X = 0, Y = 0, K = 1;                     // góc + tỉ lệ khung trên màn hình

  // toạ độ theo px của balo-khung.png (ảnh đã cắt nền)
  const CAT = [22, 48];                        // góc cắt so với ảnh gốc 1536x1024 -> các số dưới ghi theo ảnh gốc cho dễ đo
  const R = (x, y, w, h) => ({ x: x - CAT[0], y: y - CAT[1], w, h });
  // Lưới ô: cửa sổ cuộn LUOI, mỗi hàng cao BUOC; hình ô cắt lại từ chính khung (ô đầu tiên). cuon / v tính theo px ảnh.
  const COT_X = [121, 282, 441, 599, 759], BUOC = 126, LUOI = R(112, 230, 824, 508), THANH = R(914, 236, 18, 496), MAU_O = R(121, 238, 144, 115);
  const CUON_MAX = Math.ceil(SO_O / COT) * BUOC - LUOI.h + 8;
  const oR = i => R(COT_X[i % COT], 238 + Math.floor(i / COT) * BUOC - cuon, 144, 115);
  let cuon = 0, da = 0, tay = null;             // tay = ngón đang đè lên lưới / thanh cuộn
  const datCuon = c => { cuon = Math.max(0, Math.min(CUON_MAX, c)); };
  const V = {
    tieuDe: R(590, 92, 353, 70), dong: R(1400, 95, 112, 112), hinh: R(1064, 220, 326, 210), ten: R(1021, 453, 414, 160), soChu: R(1020, 625, 420, 40),
    tru: R(1018, 672, 96, 84), ray: R(1122, 690, 214, 48), cong: R(1344, 672, 96, 84),
    dung: R(1008, 764, 222, 98), vut: R(1236, 764, 222, 98), chon: R(190, 758, 300, 100), tatCa: R(548, 758, 300, 100),
  };
  const P = r => ({ x: X + r.x * K, y: Y + r.y * K, w: r.w * K, h: r.h * K });
  const trong = (p, r, le = 0) => { const a = P(r); return p.x >= a.x - le && p.x <= a.x + a.w + le && p.y >= a.y - le && p.y <= a.y + a.h + le; };

  // chỉ dùng ô đã mở; cùng loại gộp 1 ô
  const choCua = (tui, ten) => { const i = tui.o.findIndex(v => v && v.ten === ten); if (i >= 0) return i; const j = tui.o.indexOf(null); return j < tui.mo ? j : -1; };
  const conCho = ten => choCua(TUI, ten) >= 0;
  function them(ten, sln = 1, tui = TUI) {
    const i = choCua(tui, ten); if (i < 0) return false;
    if (tui.o[i]) tui.o[i].n += sln; else tui.o[i] = { ten, n: sln };
    return true;
  }
  const dem = tui => tui.o.filter(Boolean).length;
  function chuyen() {                          // Lấy Đồ Ra (kho -> balo) / Cất Vào Kho (balo -> kho)
    const dich = che === 'lay' ? TUI : KHO;
    let het = false;
    for (const i of nhieu ? [...danh] : [chon]) {
      const v = cur.o[i]; if (!v) continue;
      const n = nhieu ? v.n : sl;
      if (!them(v.ten, n, dich)) { het = true; continue; }
      if (che === 'cat' && window.NHIEMVU) NHIEMVU.bao('cat', 'do', 1);   // nhiệm vụ Kho: cất xong 1 món
      if ((v.n -= n) <= 0) { cur.o[i] = null; danh.delete(i); if (i === chon) chon = -1; }
      sl = 1;
    }
    if (het) { bao = dich === KHO ? 'Kho đầy' : 'Balo đầy'; baoT = 2; }
  }
  function anUong() {                          // Sử dụng ở Balo: ăn 1 cái (quả, thịt) để hồi đói / khát
    const o = !nhieu && cur.o[chon], kq = o ? DOIKHAT.an(o.ten) : null;
    bao = kq === null ? 'Vật phẩm này chưa dùng được' : kq ? (o.ten === 'Thịt' ? 'Ăn Thịt sống, bị Đau bụng' : (THUOC.la(o.ten) ? 'Đã uống ' : 'Đã ăn ') + o.ten) : 'Đang no'; baoT = 2;
    if (kq && (o.n -= 1) <= 0) { cur.o[chon] = null; chon = -1; }
    sl = chon >= 0 ? Math.min(sl, cur.o[chon].n) : 1;
  }
  function mo(kieu = 'balo') { che = kieu; cur = kieu === 'lay' ? KHO : TUI; cuon = 0; bao = ''; tay = null; da = 0; dangMo = true; chon = -1; nhieu = false; danh.clear(); sl = 1; keo = null; hoi = 0; baoT = 0; hp0 = window.GAME.pl.hp + (window.GAME.pl.doiMat || 0); }
  function dong() { dangMo = false; keo = null; tay = null; }
  const boChon = () => { chon = -1; sl = 1; hoi = 0; };
  const coGi = () => nhieu ? danh.size > 0 : chon >= 0 && !!cur.o[chon];
  const datSl = v => { if (chon >= 0 && cur.o[chon]) sl = Math.max(1, Math.min(cur.o[chon].n, Math.round(v))); hoi = 0; };
  const keoSl = p => { const a = P(V.ray); if (chon >= 0 && cur.o[chon]) datSl(1 + (cur.o[chon].n - 1) * Math.max(0, Math.min(1, (p.x - a.x) / a.w))); };

  function bam(k) {                            // bấm 1 nút
    nhan = k; nhanT = 0.15;
    if (k === 'chon') { nhieu = !nhieu; danh.clear(); boChon(); }
    else if (k === 'tatCa') {
      const co = cur.o.map((v, i) => v ? i : -1).filter(i => i >= 0), het = nhieu && co.length && danh.size === co.length;
      nhieu = true; boChon(); danh.clear(); if (!het) for (const i of co) danh.add(i);
    } else if (k === 'dung' && coGi()) { if (che === 'balo') anUong(); else chuyen(); hoi = 0; }
    else if (k === 'vut' && coGi()) {
      if (hoi <= 0) { hoi = 3; return; }       // vứt là mất hẳn: bấm lần 2 mới vứt
      if (nhieu) { for (const i of danh) cur.o[i] = null; danh.clear(); }
      else { if ((cur.o[chon].n -= sl) <= 0) { cur.o[chon] = null; chon = -1; } sl = 1; }
      hoi = 0;
    }
  }
  function down(p, id) {                       // đang mở: nuốt mọi cú chạm
    if (!dangMo) return false;
    if (che === 'hoi') {                                       // menu ở NPC Kho; chạm ra ngoài = Thôi
      const k = oMenu.findIndex(a => p.x >= a.x && p.x <= a.x + a.w && p.y >= a.y && p.y <= a.y + a.h);
      if (k === 0) mo('lay'); else if (k === 1) mo('cat'); else dong();
      return true;
    }
    if (trong(p, V.dong, 6)) { dong(); return true; }
    if (trong(p, THANH, 12)) { tay = { id, thanh: true }; keoThanh(p); da = 0; return true; }
    if (trong(p, LUOI)) { tay = { id, y0: p.y, y: p.y, t: performance.now(), keo: Math.abs(da) > 60, p }; da = 0; return true; }   // chưa biết chạm hay vuốt: quyết lúc nhả tay
    for (const k of ['chon', 'tatCa', 'dung', 'vut']) if (trong(p, V[k], 2)) { bam(k); return true; }
    if (!nhieu && chon >= 0) {
      if (trong(p, V.tru, 3)) { datSl(sl - 1); nhan = 'tru'; nhanT = 0.12; }
      else if (trong(p, V.cong, 3)) { datSl(sl + 1); nhan = 'cong'; nhanT = 0.12; }
      else if (trong(p, V.ray, 10)) { keo = id; keoSl(p); }
    }
    return true;
  }
  function keoThanh(p) { const a = P(THANH); datCuon((p.y - a.y) / a.h * (CUON_MAX + LUOI.h) - LUOI.h / 2); }
  function chamO(p) {
    for (let i = 0; i < SO_O; i++) if (trong(p, oR(i), 1)) {
      if (nhieu) { if (i >= cur.mo) { bao = 'Ô đang khóa'; baoT = 1.5; return; }
      if (cur.o[i]) danh.has(i) ? danh.delete(i) : danh.add(i); hoi = 0; }
      else { boChon(); if (cur.o[i]) chon = i; }
      return;
    }
  }
  function move(p, id) {
    if (keo === id) { keoSl(p); return true; }
    if (!tay || tay.id !== id) return false;
    if (tay.thanh) { keoThanh(p); return true; }
    if (Math.abs(p.y - tay.y0) > 8) tay.keo = true;
    if (tay.keo) {
      const now = performance.now(), d = (tay.y - p.y) / K;
      datCuon(cuon + d); da = d / Math.max(8, now - tay.t) * 1000; tay.y = p.y; tay.t = now;
    }
    return true;
  }
  function up(id, huy) {
    if (keo === id) keo = null;
    if (!tay || tay.id !== id) return;
    if (!tay.thanh && !tay.keo && !huy) chamO(tay.p);
    if (!tay.keo || performance.now() - tay.t > 90) da = 0;    // giữ yên rồi mới nhả: không trôi
    tay = null;
  }
  function wheel(d) { if (!dangMo) return false; datCuon(cuon + d / K); da = 0; return true; }

  const MENU = ['Mở Kho', 'Cất Đồ Vào Kho', 'Thôi'];
  let oMenu = [];
  function veMenu(ctx, W, H) {
    const w = 230, h = 62, kh = 10, x = (W - w) / 2, y0 = (H - (3 * h + 2 * kh)) / 2 + 14;
    oMenu = MENU.map((_, i) => ({ x, y: y0 + i * (h + kh), w, h }));
    ctx.save(); ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(0, 0, W, H);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.lineWidth = 3; ctx.strokeStyle = '#140a06';
    ctx.font = 'bold 22px Tiny5, sans-serif'; ctx.strokeText('Kho', W / 2, y0 - 22); ctx.fillStyle = '#ffe9a8'; ctx.fillText('Kho', W / 2, y0 - 22);
    ctx.font = 'bold 15px Tiny5, sans-serif'; ctx.fillStyle = '#f3ead2';
    oMenu.forEach((a, i) => { if (anh.nut) ctx.drawImage(anh.nut, a.x, a.y, a.w, a.h); ctx.strokeText(MENU[i], W / 2, a.y + h / 2 + 1); ctx.fillText(MENU[i], W / 2, a.y + h / 2 + 1); });
    const hd = window.NHIEMVU && NHIEMVU.goiYBalo && NHIEMVU.goiYBalo();   // nhiệm vụ cất đồ: chỉ nút 'Cất Đồ Vào Kho'
    if (hd && hd.che === 'cat') {
      const a = oMenu[1], xung = 0.5 + 0.5 * Math.sin(Date.now() / 1000 * 5);
      ctx.font = 'bold 18px Tiny5, sans-serif'; ctx.strokeText('Bước 1/3: chọn Cất Đồ Vào Kho', W / 2, y0 - 52); ctx.fillStyle = '#ffe27a'; ctx.fillText('Bước 1/3: chọn Cất Đồ Vào Kho', W / 2, y0 - 52);
      ctx.lineWidth = 3 + 2 * xung; ctx.strokeStyle = 'rgba(255,214,74,' + (0.65 + 0.35 * xung) + ')'; ctx.shadowColor = '#ffd24a'; ctx.shadowBlur = 14;
      ctx.strokeRect(a.x - 3, a.y - 3, a.w + 6, a.h + 6);
    }
    ctx.restore();
  }
  const tinCache = {};
  function thongTinVat(ten) {                  // loại + đoạn mô tả (VATPHAM trong vatpham.js), nhớ lại để khỏi tính mỗi khung
    if (!tinCache[ten]) { const r = window.VATPHAM ? VATPHAM.dong(ten) : { loai: 'Vật phẩm', dong: [] }; tinCache[ten] = { loai: r.loai, van: r.dong.join(' ') }; }
    return tinCache[ten];
  }
  function xuongDong(ctx, chuoi, rong, toiDa) { // cắt theo từ cho vừa bề rộng; quá số dòng thì thêm …
    const tu = chuoi.split(' '), out = []; let cur = '';
    for (const w of tu) {
      const th = cur ? cur + ' ' + w : w;
      if (cur && ctx.measureText(th).width > rong) { out.push(cur); cur = w; } else cur = th;
    }
    if (cur) out.push(cur);
    if (out.length > toiDa) { out.length = toiDa; let l = out[toiDa - 1]; while (l.length > 1 && ctx.measureText(l + '…').width > rong) l = l.slice(0, -1); out[toiDa - 1] = l + '…'; }
    return out;
  }
  let truoc = 0;
  function ve(ctx, W, H) {
    const now = performance.now() / 1000, dt = Math.min(0.1, now - truoc); truoc = now;
    if (!dangMo) return;
    const pl = window.GAME.pl;
    if (pl.hp + (pl.doiMat || 0) < hp0 - 0.01 || pl.hp <= 0) { dong(); return; }   // bị đánh: tự đóng để còn thấy đường chạy
    hp0 = pl.hp + (pl.doiMat || 0); nhanT -= dt; baoT -= dt; hoi -= dt;
    if (che === 'hoi') { veMenu(ctx, W, H); return; }
    const im = anh.khung, fw = im ? im.width : 1501, fh = im ? im.height : 902;
    K = Math.min((W - 12) / fw, (H - 12) / fh); X = (W - fw * K) / 2; Y = (H - fh * K) / 2;
    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(0, 0, W, H);
    if (im) ctx.drawImage(im, X, Y, fw * K, fh * K); else { ctx.fillStyle = '#2a1c14'; ctx.fillRect(X, Y, fw * K, fh * K); }
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    const chu = (t, x, y, co, mau = '#f3ead2', rong) => { ctx.font = 'bold ' + Math.max(8, Math.round(co * K)) + 'px Tiny5, sans-serif'; ctx.lineWidth = 3; ctx.strokeStyle = '#140a06'; ctx.strokeText(t, x, y, rong); ctx.fillStyle = mau; ctx.fillText(t, x, y, rong); };
    const giua = r => { const a = P(r); return [a.x + a.w / 2, a.y + a.h / 2, a]; };
    const veVat = (ten, r, co) => {
      const [x, y, a] = giua(r), s = Math.min(a.w, a.h) * (ten.startsWith('Trứng ') ? 1.1 : 0.82);   // ảnh trứng có viền trống nên vẽ to hơn
      if (anh[ten]) ctx.drawImage(anh[ten], x - s / 2, y - s / 2, s, s);
      else { const t = ten.split(' '), m = Math.ceil(t.length / 2), d = t.length > 1 ? [t.slice(0, m).join(' '), t.slice(m).join(' ')] : t; d.forEach((c, i) => chu(c, x, y + (i - (d.length - 1) / 2) * co * 1.15 * K, co, '#f3e7b0', a.w * 0.9)); }
    };
    chu(che === 'cat' ? 'Cất Vào Kho' : (che === 'lay' ? 'Kho ' : 'Balo ') + dem(cur) + '/' + cur.mo, ...giua(V.tieuDe).slice(0, 2), 40, '#ffe9a8', P(V.tieuDe).w * 0.94);
    if (!tay && da) { datCuon(cuon + da * dt); da *= Math.exp(-4 * dt); if (Math.abs(da) < 20 || cuon <= 0 || cuon >= CUON_MAX) da = 0; }   // trôi theo đà sau khi vuốt
    const lg = P(LUOI);
    ctx.save(); ctx.beginPath(); ctx.rect(lg.x, lg.y, lg.w, lg.h); ctx.clip();
    ctx.fillStyle = '#3d281e'; ctx.fillRect(lg.x, lg.y, lg.w, lg.h);     // che 20 ô vẽ sẵn trên khung
    for (let i = 0; i < SO_O; i++) {
      const r = oR(i), a = P(r); if (a.y + a.h < lg.y || a.y > lg.y + lg.h) continue;
      if (im) ctx.drawImage(im, MAU_O.x, MAU_O.y, MAU_O.w, MAU_O.h, a.x, a.y, a.w, a.h);
      const v = cur.o[i];
      if (i >= cur.mo) {                                    // ô khóa: tối đi + ổ khóa
        ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(a.x + 3, a.y + 3, a.w - 6, a.h - 6);
        const s = a.h * 0.62; if (anh.khoa) ctx.drawImage(anh.khoa, a.x + (a.w - s) / 2, a.y + (a.h - s) / 2, s, s);
        continue;
      }
      if (!v) continue;
      veVat(v.ten, r, 28);
      ctx.textAlign = 'right'; chu(String(v.n), a.x + a.w - 12 * K, a.y + a.h - 24 * K, 32); ctx.textAlign = 'center';
      if (i === chon || danh.has(i)) { ctx.lineWidth = 2.5; ctx.strokeStyle = '#ffd04a'; ctx.strokeRect(a.x + 3, a.y + 3, a.w - 6, a.h - 6); }
      if (danh.has(i)) chu('✔', a.x + 30 * K, a.y + 30 * K, 40, '#8dff9f');
    }
    ctx.restore();
    { const a = P(THANH), h = a.h * LUOI.h / (CUON_MAX + LUOI.h);       // thanh cuộn
      ctx.fillStyle = 'rgba(20,10,6,0.75)'; ctx.fillRect(a.x, a.y, a.w, a.h);
      ctx.fillStyle = '#e8a53a'; ctx.fillRect(a.x + 1, a.y + (a.h - h) * cuon / CUON_MAX + 1, a.w - 2, h - 2); }
    const v = !nhieu && chon >= 0 ? cur.o[chon] : null, [tx, ty, ta] = giua(V.ten);
    if (v) {
      veVat(v.ten, V.hinh, 40);
      const tt = thongTinVat(v.ten), y0 = ta.y;                 // tên + loại / số lượng + 4 dòng mô tả (nguồn, công dụng)
      chu(v.ten, tx, y0 + 22 * K, 36, '#ffe9a8', ta.w * 0.92); chu(tt.loai + ' · Đang có: ' + v.n, tx, y0 + 52 * K, 24, '#cdbfa0', ta.w * 0.96);
      const co = 20, cf = 'bold ' + Math.max(8, Math.round(co * K)) + 'px Tiny5, sans-serif'; ctx.font = cf;
      const ds = xuongDong(ctx, tt.van, ta.w * 0.96, 4);
      ds.forEach((c, i) => chu(c, tx, y0 + (80 + i * 25) * K, co, '#f3ead2'));
    } else chu(nhieu ? 'Đã chọn ' + danh.size + ' ô' : 'Chạm vào vật để xem', tx, ty, 32, '#cdbfa0', ta.w * 0.92);
    if (baoT > 0) chu(bao, tx, P(V.soChu).y + P(V.soChu).h / 2, 28, '#ffb347', ta.w);
    else if (v) chu('Số lượng: ' + sl, tx, P(V.soChu).y + P(V.soChu).h / 2, 30);
    else if (che !== 'balo') chu(che === 'cat' ? 'Kho: ' + dem(KHO) + '/' + KHO.mo + ' ô' : 'Balo: ' + dem(TUI) + '/' + TUI.mo + ' ô', tx, P(V.soChu).y + P(V.soChu).h / 2, 30);
    const veAnh = (k, r) => { const a = P(r); if (anh[k]) ctx.drawImage(anh[k], a.x, a.y, a.w, a.h); };
    ctx.globalAlpha = v ? 1 : 0.35;
    for (const k of ['tru', 'cong']) { const r = V[k], d = nhanT > 0 && nhan === k ? 4 : 0; veAnh(k, { x: r.x + d, y: r.y + d, w: r.w - 2 * d, h: r.h - 2 * d }); }
    veAnh('ray', V.ray);
    { const a = P(V.ray), u = v && v.n > 1 ? (sl - 1) / (v.n - 1) : 0, s = 74 * K; if (anh.num) ctx.drawImage(anh.num, a.x + 20 * K + (a.w - 40 * K) * u - s / 2, a.y + a.h / 2 - s / 2, s, s); }
    for (const [k, t, bat] of [['dung', che === 'lay' ? 'Lấy Đồ Ra' : che === 'cat' ? 'Cất Vào Kho' : 'Sử dụng', coGi()], ['vut', hoi > 0 ? 'Chắc chắn?' : 'Vứt bỏ', coGi()], ['chon', nhieu ? 'Bỏ chọn' : 'Chọn', true], ['tatCa', 'Chọn tất cả', true]]) {
      ctx.globalAlpha = bat ? 1 : 0.45;
      veAnh(nhanT > 0 && nhan === k ? 'nut-nhan' : 'nut', V[k]);
      const [x, y, a] = giua(V[k]); chu(t, x, y + 1, 32, k === 'vut' && hoi > 0 ? '#ff8a6a' : '#f3ead2', a.w * 0.7);
    }
    // ---- hướng dẫn từng bước (nhiệm vụ cần ăn / uống / cất đồ): vòng sáng nhấp nháy chỉ ô đồ rồi nút Sử dụng / Cất Vào Kho + dòng chữ giữa phía trên lưới
    const hd = window.NHIEMVU && NHIEMVU.goiYBalo && NHIEMVU.goiYBalo();
    if (hd && hd.che === che) {
      const i0 = cur.o.findIndex(v => v && v.ten === hd.ten);
      if (i0 >= 0) {
        const xong = !nhieu && chon === i0, nut = che === 'cat' ? 'Cất Vào Kho' : 'Sử dụng', ra = P(oR(i0));
        const thay = ra.y + ra.h > lg.y && ra.y < lg.y + lg.h, r = xong ? V.dung : (thay ? oR(i0) : null);
        const bn = P({ x: 190, y: 172, w: 800, h: 56 });
        ctx.fillStyle = 'rgba(20,10,4,0.78)'; ctx.fillRect(bn.x, bn.y, bn.w, bn.h);
        chu(xong ? 'Bước ' + (che === 'cat' ? '3/3' : '2/2') + ': bấm nút ' + nut : (thay ? 'Bước ' + (che === 'cat' ? '2/3' : '1/2') + ': chạm vào ' + hd.ten : 'Vuốt lưới để tìm ' + hd.ten), bn.x + bn.w / 2, bn.y + bn.h / 2 + 1, 30, '#ffe27a', bn.w * 0.96);
        if (r) {
          const a = P(r), xung = 0.5 + 0.5 * Math.sin(now * 5);
          ctx.save(); ctx.lineWidth = (3 + 2 * xung) * K + 1; ctx.strokeStyle = 'rgba(255,214,74,' + (0.65 + 0.35 * xung) + ')'; ctx.shadowColor = '#ffd24a'; ctx.shadowBlur = 14 * K;
          ctx.strokeRect(a.x - 3 * K, a.y - 3 * K, a.w + 6 * K, a.h + 6 * K); ctx.restore();
        }
      }
    }
    ctx.restore();
  }
  window.BALO = { mo, dong, down, move, up, wheel, ve, them, themAnh, conCho, anhVat: ten => anh[ten], tui: TUI, kho: KHO, dangMo: () => dangMo };
})();
