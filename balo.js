// ===== BALO (13/12/2026): khung 20 ô bên trái, thông tin + thanh số lượng + nút bên phải. Mở bằng icon balo ở thanh dưới (phím I).
// Đồ lưu trong bộ nhớ (tải lại game là mất, chưa có lưu game). Sử dụng: CHƯA có công dụng (chờ thiết kế). game.js gọi: BALO.mo / down / move / up / ve.
(function () {
  const SO_O = 20;
  const ICON = { 'Quả mọng': 'qua-mong', 'Lá cây': 'la-cay', 'Lá to': 'la-to', 'Lá thùa': 'la-thua', 'Cỏ sợi': 'co-soi', 'Cỏ rừng': 'co-rung', 'Cỏ đuôi mèo': 'co-duoi-meo', 'Cỏ băng': 'co-bang', 'Nấm đỏ': 'nam-do', 'Nấm lớn': 'nam-lon', 'Nấm nâu': 'nam-nau', 'Nấm tím': 'nam-tim', 'Hoa đỏ': 'hoa-do', 'Lan rừng': 'lan-rung', 'Hoa đầm lầy': 'hoa-dam-lay', 'Hoa sa mạc': 'hoa-sa-mac', 'Đá cuội': 'da-cuoi', 'Đá dung nham vụn': 'da-dung-nham', 'Cành khô': 'canh-kho', 'Cành băng': 'canh-bang', 'Lá thông tuyết': 'la-thong-tuyet', 'Xương': 'xuong', 'Quả đỏ': 'qua-do', 'Quả tím': 'qua-tim', 'Quả lê gai': 'le-gai', 'Quả tuyết': 'qua-tuyet', 'Nấm rừng': 'nam-rung', 'Nấm độc': 'nam-doc', 'Hoa oải hương': 'hoa-oai-huong', 'Hoa sen': 'hoa-sen' };   // đủ icon cho mọi vật nhặt; vật mới thiếu icon thì hiện tên trong ô
  const anh = {};
  const nap = (k, f) => { const im = new Image(); im.onload = () => { anh[k] = im; }; im.src = 'assets/' + f + '.png'; };
  for (const n of ['khung', 'nut', 'nut-nhan', 'tru', 'cong', 'ray', 'num']) nap(n, 'ui/balo-' + n);
  for (const n in ICON) nap(n, 'vat-pham/' + ICON[n]);

  const o = new Array(SO_O).fill(null);        // { ten, n }
  let dangMo = false, chon = -1, nhieu = false, sl = 1, keo = null, hoi = 0, hp0 = 0, nhan = null, nhanT = 0, bao = '', baoT = 0;
  const danh = new Set();                      // ô được đánh dấu ở chế độ Chọn
  let X = 0, Y = 0, K = 1;                     // góc + tỉ lệ khung trên màn hình

  // toạ độ theo px của balo-khung.png (ảnh đã cắt nền)
  const CAT = [22, 48];                        // góc cắt so với ảnh gốc 1536x1024 -> các số dưới ghi theo ảnh gốc cho dễ đo
  const R = (x, y, w, h) => ({ x: x - CAT[0], y: y - CAT[1], w, h });
  const O = [];
  for (let j = 0; j < 4; j++) for (let i = 0; i < 5; i++) O.push(R([121, 282, 441, 599, 759][i], [238, 364, 490, 617][j], 144, 115));
  const V = {
    tieuDe: R(590, 92, 353, 70), dong: R(1400, 95, 112, 112), hinh: R(1064, 220, 326, 210), ten: R(1021, 453, 414, 160), soChu: R(1020, 625, 420, 40),
    tru: R(1018, 672, 96, 84), ray: R(1122, 690, 214, 48), cong: R(1344, 672, 96, 84),
    dung: R(1008, 764, 222, 98), vut: R(1236, 764, 222, 98), chon: R(190, 758, 300, 100), tatCa: R(548, 758, 300, 100),
  };
  const P = r => ({ x: X + r.x * K, y: Y + r.y * K, w: r.w * K, h: r.h * K });
  const trong = (p, r, le = 0) => { const a = P(r); return p.x >= a.x - le && p.x <= a.x + a.w + le && p.y >= a.y - le && p.y <= a.y + a.h + le; };

  const oCo = ten => o.findIndex(v => v && v.ten === ten);
  const conCho = ten => oCo(ten) >= 0 || o.indexOf(null) >= 0;
  function them(ten) {                         // cùng loại thì gộp 1 ô
    let i = oCo(ten);
    if (i >= 0) { o[i].n++; return true; }
    i = o.indexOf(null); if (i < 0) return false;
    o[i] = { ten, n: 1 }; return true;
  }
  function mo() { dangMo = true; chon = -1; nhieu = false; danh.clear(); sl = 1; keo = null; hoi = 0; baoT = 0; hp0 = window.GAME.pl.hp; }
  function dong() { dangMo = false; keo = null; }
  const boChon = () => { chon = -1; sl = 1; hoi = 0; };
  const coGi = () => nhieu ? danh.size > 0 : chon >= 0 && !!o[chon];
  const datSl = v => { if (chon >= 0 && o[chon]) sl = Math.max(1, Math.min(o[chon].n, Math.round(v))); hoi = 0; };
  const keoSl = p => { const a = P(V.ray); if (chon >= 0 && o[chon]) datSl(1 + (o[chon].n - 1) * Math.max(0, Math.min(1, (p.x - a.x) / a.w))); };

  function bam(k) {                            // bấm 1 nút
    nhan = k; nhanT = 0.15;
    if (k === 'chon') { nhieu = !nhieu; danh.clear(); boChon(); }
    else if (k === 'tatCa') {
      const co = o.map((v, i) => v ? i : -1).filter(i => i >= 0), het = nhieu && co.length && danh.size === co.length;
      nhieu = true; boChon(); danh.clear(); if (!het) for (const i of co) danh.add(i);
    } else if (k === 'dung') { if (coGi()) { bao = 'Vật phẩm này chưa dùng được'; baoT = 2; } }
    else if (k === 'vut' && coGi()) {
      if (hoi <= 0) { hoi = 3; return; }       // vứt là mất hẳn: bấm lần 2 mới vứt
      if (nhieu) { for (const i of danh) o[i] = null; danh.clear(); }
      else { if ((o[chon].n -= sl) <= 0) { o[chon] = null; chon = -1; } sl = 1; }
      hoi = 0;
    }
  }
  function down(p, id) {                       // đang mở: nuốt mọi cú chạm
    if (!dangMo) return false;
    if (trong(p, V.dong, 6)) { dong(); return true; }
    for (let i = 0; i < SO_O; i++) if (trong(p, O[i], 1)) {
      if (nhieu) { if (o[i]) danh.has(i) ? danh.delete(i) : danh.add(i); hoi = 0; }
      else { boChon(); if (o[i]) chon = i; }
      return true;
    }
    for (const k of ['chon', 'tatCa', 'dung', 'vut']) if (trong(p, V[k], 2)) { bam(k); return true; }
    if (!nhieu && chon >= 0) {
      if (trong(p, V.tru, 3)) { datSl(sl - 1); nhan = 'tru'; nhanT = 0.12; }
      else if (trong(p, V.cong, 3)) { datSl(sl + 1); nhan = 'cong'; nhanT = 0.12; }
      else if (trong(p, V.ray, 10)) { keo = id; keoSl(p); }
    }
    return true;
  }
  const move = (p, id) => { if (keo !== id) return false; keoSl(p); return true; };
  const up = id => { if (keo === id) keo = null; };

  let truoc = 0;
  function ve(ctx, W, H) {
    const now = performance.now() / 1000, dt = Math.min(0.1, now - truoc); truoc = now;
    if (!dangMo) return;
    const pl = window.GAME.pl;
    if (pl.hp < hp0 - 0.01 || pl.hp <= 0) { dong(); return; }   // bị đánh: tự đóng để còn thấy đường chạy
    hp0 = pl.hp; nhanT -= dt; baoT -= dt; hoi -= dt;
    const im = anh.khung, fw = im ? im.width : 1501, fh = im ? im.height : 902;
    K = Math.min((W - 12) / fw, (H - 12) / fh); X = (W - fw * K) / 2; Y = (H - fh * K) / 2;
    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(0, 0, W, H);
    if (im) ctx.drawImage(im, X, Y, fw * K, fh * K); else { ctx.fillStyle = '#2a1c14'; ctx.fillRect(X, Y, fw * K, fh * K); }
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    const chu = (t, x, y, co, mau = '#f3ead2', rong) => { ctx.font = 'bold ' + Math.max(8, Math.round(co * K)) + 'px sans-serif'; ctx.lineWidth = 3; ctx.strokeStyle = '#140a06'; ctx.strokeText(t, x, y, rong); ctx.fillStyle = mau; ctx.fillText(t, x, y, rong); };
    const giua = r => { const a = P(r); return [a.x + a.w / 2, a.y + a.h / 2, a]; };
    const veVat = (ten, r, co) => {
      const [x, y, a] = giua(r), s = Math.min(a.w, a.h) * 0.82;
      if (anh[ten]) ctx.drawImage(anh[ten], x - s / 2, y - s / 2, s, s);
      else { const t = ten.split(' '), m = Math.ceil(t.length / 2), d = t.length > 1 ? [t.slice(0, m).join(' '), t.slice(m).join(' ')] : t; d.forEach((c, i) => chu(c, x, y + (i - (d.length - 1) / 2) * co * 1.15 * K, co, '#f3e7b0', a.w * 0.9)); }
    };
    chu('Balo', ...giua(V.tieuDe).slice(0, 2), 46, '#ffe9a8');
    for (let i = 0; i < SO_O; i++) {
      const v = o[i], a = P(O[i]); if (!v) continue;
      veVat(v.ten, O[i], 28);
      ctx.textAlign = 'right'; chu(String(v.n), a.x + a.w - 12 * K, a.y + a.h - 24 * K, 32); ctx.textAlign = 'center';
      if (i === chon || danh.has(i)) { ctx.lineWidth = 2.5; ctx.strokeStyle = '#ffd04a'; ctx.strokeRect(a.x + 3, a.y + 3, a.w - 6, a.h - 6); }
      if (danh.has(i)) chu('✔', a.x + 30 * K, a.y + 30 * K, 40, '#8dff9f');
    }
    const v = !nhieu && chon >= 0 ? o[chon] : null, [tx, ty, ta] = giua(V.ten);
    if (v) {
      veVat(v.ten, V.hinh, 40);
      chu(v.ten, tx, ty - 28 * K, 40, '#ffe9a8', ta.w * 0.92); chu('Đang có: ' + v.n, tx, ty + 34 * K, 32);
    } else chu(nhieu ? 'Đã chọn ' + danh.size + ' ô' : 'Chạm vào vật để xem', tx, ty, 32, '#cdbfa0', ta.w * 0.92);
    if (baoT > 0) chu(bao, tx, P(V.soChu).y + P(V.soChu).h / 2, 28, '#ffb347', ta.w);
    else if (v) chu('Số lượng: ' + sl, tx, P(V.soChu).y + P(V.soChu).h / 2, 30);
    const veAnh = (k, r) => { const a = P(r); if (anh[k]) ctx.drawImage(anh[k], a.x, a.y, a.w, a.h); };
    ctx.globalAlpha = v ? 1 : 0.35;
    for (const k of ['tru', 'cong']) { const r = V[k], d = nhanT > 0 && nhan === k ? 4 : 0; veAnh(k, { x: r.x + d, y: r.y + d, w: r.w - 2 * d, h: r.h - 2 * d }); }
    veAnh('ray', V.ray);
    { const a = P(V.ray), u = v && v.n > 1 ? (sl - 1) / (v.n - 1) : 0, s = 74 * K; if (anh.num) ctx.drawImage(anh.num, a.x + 20 * K + (a.w - 40 * K) * u - s / 2, a.y + a.h / 2 - s / 2, s, s); }
    for (const [k, t, bat] of [['dung', 'Sử dụng', coGi()], ['vut', hoi > 0 ? 'Chắc chắn?' : 'Vứt bỏ', coGi()], ['chon', nhieu ? 'Bỏ chọn' : 'Chọn', true], ['tatCa', 'Chọn tất cả', true]]) {
      ctx.globalAlpha = bat ? 1 : 0.45;
      veAnh(nhanT > 0 && nhan === k ? 'nut-nhan' : 'nut', V[k]);
      const [x, y, a] = giua(V[k]); chu(t, x, y + 1, 32, k === 'vut' && hoi > 0 ? '#ff8a6a' : '#f3ead2', a.w * 0.7);
    }
    ctx.restore();
  }
  window.BALO = { mo, dong, down, move, up, ve, them, conCho, dangMo: () => dangMo };
})();
