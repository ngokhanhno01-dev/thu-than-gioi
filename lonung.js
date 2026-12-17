// ===== LÒ NUNG (17/12/2026): tự bỏ nguyên liệu như bếp. Bỏ tối đa 4 loại + Than, lò nung LẦN LƯỢT theo thứ tự ô.
// Công thức lấy từ CHETAO.ct['Thợ rèn']: mỗi thỏi / khối tốn 2 quặng + 1 Than; Than = 2 Gỗ (không tốn Than). Hàng chờ lưu ở s.ds (chetao.js).
(function () {
  let mo_ = false, tram = null, slots = [null, null, null, null], than = 0, trang = 0, bao = '', baoT = 0, hp0 = 0, K = 1, X = 0, Y = 0;
  const anh = {};
  const nap = (k, f) => { const im = new Image(); im.onload = () => { anh[k] = im; }; im.src = 'assets/' + f; };
  nap('khung', 'ui/lonung-khung.webp');
  const tb = t => { bao = t; baoT = 2; };
  const O = () => window.CHETAO.o['Thợ rèn'];
  const R = (x1, y1, x2, y2) => ({ x: x1 - 24, y: y1 - 17, w: x2 - x1, h: y2 - y1 });   // toạ độ ảnh gốc trừ viền đã cắt
  const DONG = R(1497, 53, 1641, 196), PER = 24, CX = [127, 263, 400, 537, 674, 807], CY = [205, 340, 475, 608];
  const CELL = i => R(CX[i % 6], CY[Math.floor(i / 6)], CX[i % 6] + 127, CY[Math.floor(i / 6)] + 127);
  const PREV = R(143, 746, 252, 836), NEXT = R(809, 746, 919, 836), THU = R(590, 756, 790, 826);
  const SLOT = i => R(i % 2 ? 1314 : 1156, i < 2 ? 336 : 457, i % 2 ? 1449 : 1292, i < 2 ? 450 : 565);
  const THAN = R(1083, 654, 1197, 752), XOA = R(1243, 662, 1513, 744), NUNG = R(1027, 761, 1543, 852);
  const P = r => ({ x: X + r.x * K, y: Y + r.y * K, w: r.w * K, h: r.h * K });
  const trong = (p, r, le = 0) => { const a = P(r); return p.x >= a.x - le && p.x <= a.x + a.w + le && p.y >= a.y - le && p.y <= a.y + a.h + le; };

  // ---- công thức theo nguyên liệu chính: { ra, can: số nguyên liệu / 1 cái, than, giay }
  function ct(nl) {
    for (const [ra, c, giay] of CHETAO.ct['Thợ rèn']) {
      const chinh = Object.keys(c).find(t => t !== 'Than');
      if (chinh === nl) return { ra, can: c[chinh], than: c.Than || 0, giay };
    }
    return null;
  }
  const loai = ten => CHETAO.gop['Gỗ'].includes(ten) ? 'Gỗ' : ten;          // Cành khô / Cành băng tính là Gỗ
  const canThan = () => slots.reduce((s, o) => s + (o ? o.n * ct(o.ten).than : 0), 0);
  const daBo = t => t === 'Than' ? than : slots.reduce((s, o) => s + (o && o.ten === t ? o.n * ct(t).can : 0), 0);
  const con = t => CHETAO.dem(t) - daBo(t);
  const khoBalo = () => { const m = new Map(); for (const v of BALO.tui.o) if (v) m.set(v.ten, (m.get(v.ten) || 0) + v.n); return [...m]; };
  const HANG = i => R(130, 200 + i * 107, 932, 298 + i * 107);   // bảng công thức bên trái
  function them(k) {                                          // chạm 1 dòng: thêm 1 cái, tự lấy cả Than
    const [ra, nl] = CHETAO.ct['Thợ rèn'][k], t = Object.keys(nl).find(x => x !== 'Than'), c = ct(t);
    let j = slots.findIndex(o => o && o.ten === t);
    if (j < 0) j = slots.indexOf(null);
    if (j < 0) return tb('Một mẻ tối đa 4 loại');
    if (con(t) < c.can) return tb('Không đủ ' + t);
    if (CHETAO.dem('Than') - canThan() < c.than) return tb('Không đủ Than');
    if (slots[j]) slots[j].n++; else slots[j] = { ten: t, n: 1 };
  }
  const xoaHet = () => { slots = [null, null, null, null]; };
  function nungNgay() {
    const i = tram.i, o = O(), sl = slots.filter(Boolean), k = canThan();
    if (o[i]) return tb('Lò đang bận');
    if (!sl.length) return tb('Chưa bỏ nguyên liệu');
    for (const s of sl) if (CHETAO.dem(s.ten) < s.n * ct(s.ten).can) return tb('Thiếu ' + s.ten);
    if (CHETAO.dem('Than') < k) return tb('Thiếu Than');
    const ds = sl.map(s => { const c = ct(s.ten); return { ra: c.ra, n: s.n, giay: c.giay, nl: c.than ? { [s.ten]: c.can, Than: c.than } : { [s.ten]: c.can } }; }), nl = {};
    for (const s of sl) CHETAO.tru(s.ten, s.n * ct(s.ten).can, nl);
    if (k) CHETAO.tru('Than', k, nl);                           // chỉ trừ đúng số Than cần, Than dư vẫn ở Balo
    const tong = ds.reduce((a, d) => a + d.n * d.giay * 1000, 0);
    o[i] = { ra: ds[0].ra, n: ds[0].n, ds, nl, tong, xong: Date.now() + tong };
    CHETAO.chay(); xoaHet();
  }
  function mo(t) { mo_ = true; tram = t; xoaHet(); trang = 0; bao = ''; baoT = 0; hp0 = window.GAME.pl.hp + (window.GAME.pl.doiMat || 0); }
  const dong = () => { mo_ = false; tram = null; xoaHet(); };
  function down(p) {
    if (!mo_) return false;
    if (trong(p, DONG, 4)) { dong(); return true; }
    const v = O()[tram.i];
    if (v) { if (Date.now() < v.xong && trong(p, XOA, 4)) CHETAO.nhan('Thợ rèn', tram.i); else if (trong(p, NUNG, 4)) { if (Date.now() >= v.xong) CHETAO.lay('Thợ rèn', tram.i); else CHETAO.huy('Thợ rèn', tram.i); } return true; }
    if (trong(p, THU, 4)) { for (const [t, n] of Object.entries(CHETAO.thu('Thợ rèn'))) BALO.them(t, n); tb('Đã nhận nguyên liệu thử'); }
    else if (trong(p, XOA, 4)) xoaHet();
    else if (trong(p, NUNG, 4)) nungNgay();
    else {
      for (let i = 0; i < 4; i++) if (trong(p, SLOT(i), 3)) { const s = slots[i]; if (s && --s.n <= 0) slots[i] = null; return true; }
      CHETAO.ct['Thợ rèn'].forEach((c, i) => { if (trong(p, HANG(i))) them(i); });
    }
    return true;
  }
  function ve(ctx, W, H, dt = 1 / 60) {
    if (!mo_) return;
    const pl = window.GAME.pl;
    if (pl.hp + (pl.doiMat || 0) < hp0 - 0.01 || pl.hp <= 0) { dong(); return; }
    hp0 = pl.hp + (pl.doiMat || 0); baoT -= dt; CHETAO.chay();
    const im = anh.khung, fw = im ? im.width : 1624, fh = im ? im.height : 904;
    K = Math.min((W - 12) / fw, (H - 12) / fh); X = (W - fw * K) / 2; Y = (H - fh * K) / 2;
    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(0, 0, W, H);
    if (im) ctx.drawImage(im, X, Y, fw * K, fh * K); else { ctx.fillStyle = '#2a1c14'; ctx.fillRect(X, Y, fw * K, fh * K); }
    ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    const chu = (t, x, y, co, mau = '#f3ead2', rong = 300, canh = 'center') => {
      ctx.textAlign = canh; ctx.font = 'bold ' + Math.max(8, Math.round(co * K)) + 'px sans-serif'; ctx.lineWidth = 3; ctx.strokeStyle = '#140a06';
      ctx.strokeText(t, X + x * K, Y + y * K, rong * K); ctx.fillStyle = mau; ctx.fillText(t, X + x * K, Y + y * K, rong * K);
    };
    const T = (t, x, y, co, mau, rong) => chu(t, x - 24, y - 17, co, mau, rong);   // chữ theo toạ độ ảnh gốc
    const hop = (r, nen) => { const a = P(r); ctx.beginPath(); ctx.roundRect(a.x, a.y, a.w, a.h, 14 * K); ctx.fillStyle = nen; ctx.fill(); };
    const hinh = (ten, x, y, c) => { const a = BALO.anhVat(ten); if (a) ctx.drawImage(a, X + (x - c / 2) * K, Y + (y - c / 2) * K, c * K, c * K); };
    const oDo = (r, ten, so, c, mau = '#ffe9a8') => { const x = r.x + r.w / 2; hinh(ten, x, r.y + r.h / 2 - 8, c); chu(ten, x, r.y + r.h - 18, 19, '#f3ead2', r.w - 14); if (so !== '') chu(so, r.x + r.w - 12, r.y + 22, 23, mau, r.w - 20, 'right'); };
    const nutDa = (r, t, bat) => { ctx.globalAlpha = bat ? 1 : 0.45; chu(t, r.x + r.w / 2, r.y + r.h / 2 + 2, 34, '#fff1c4', r.w - 90); ctx.globalAlpha = 1; };

    T('Lò Nung ' + (tram.i + 1), 856, 101, 46, '#ffe9a8', 440);
    const v = O()[tram.i];
    if (v) {                                                  // ---- đang nung / đã xong
      const cn = Math.max(0, v.xong - Date.now()), xong = cn <= 0, ds = v.ds || [v];
      hop(R(120, 195, 940, 835), 'rgba(52,30,16,0.97)');
      T(xong ? 'Xong rồi!' : 'Đang nung lần lượt', 531, 250, 40, xong ? '#9fe07a' : '#ffe9a8', 700);
      const xc = v.ds ? CHETAO.xongCua(v) : [], co = CHETAO.san(v);
      if (!xong) nutDa(XOA, co ? 'Nhận (' + co + ')' : 'Nhận', co > 0);
      let qua = v.tong - cn;                                    // thời gian đã chạy, chia cho từng món theo thứ tự
      ds.forEach((d, k) => {
        const r = R(170, 295 + k * 92, 892, 379 + k * 92), t = d.n * (d.giay || 0) * 1000, da = xong || qua >= t, dang = !da && qua >= 0;
        hop(r, dang ? 'rgba(255,170,70,0.2)' : 'rgba(243,234,210,0.09)');
        hinh(d.ra, r.x + 55, r.y + 42, 68); chu(d.ra + ' x' + d.n, r.x + 110, r.y + 43, 28, '#f3ead2', 340, 'left');
        const nhanRoi = (d.lay || 0) >= d.n;
        chu(nhanRoi ? 'Đã nhận' : da ? 'Xong' : dang ? (xc[k] ? 'xong ' + xc[k] + '/' + d.n + ' · ' : '') + CHETAO.gio(t - qua) : 'Chờ', r.x + r.w - 24, r.y + 43, 28, nhanRoi ? '#8d7f66' : da ? '#9fe07a' : dang ? '#ffb347' : '#8d7f66', 260, 'right');
        qua -= t;
      });
      if (!xong) T('Tổng còn ' + CHETAO.gio(cn), 531, 700, 30, '#ffb347', 600);
      hop(R(281, 730, 781, 750), '#140a06'); hop(R(284, 733, 284 + Math.max(2, 494 * (xong ? 1 : 1 - cn / v.tong)), 747), xong ? '#9fe07a' : '#d99a3d');
      if (!xong) T('Hủy: nhận cái đã xong, trả nguyên liệu phần còn lại', 531, 790, 23, '#c3b190', 760);
      nutDa(NUNG, xong ? 'Lấy đồ' : CHETAO.dangChac(tram.i) ? 'Chắc chứ?' : 'Hủy', true);
      let k = 0;
      for (const [t, n] of Object.entries(v.nl)) { const r = t === 'Than' ? THAN : k < 4 ? SLOT(k++) : null; if (r) oDo(r, t, 'x' + n, 62); }
    } else {                                                  // ---- lò trống: bảng công thức
      const k = canThan();
      hop(R(120, 195, 940, 835), 'rgba(52,30,16,0.97)');
      CHETAO.ct['Thợ rèn'].forEach(([ra, nl, giay], i) => {
        const r = HANG(i), y = r.y + r.h / 2;
        const du = Object.entries(nl).every(([t, n]) => (t === 'Than' ? CHETAO.dem(t) - k : con(t)) >= n);
        hop(r, du ? 'rgba(243,234,210,0.13)' : 'rgba(243,234,210,0.05)');
        ctx.globalAlpha = du ? 1 : 0.55; hinh(ra, r.x + 55, y, 74);
        chu(ra, r.x + 105, y - 18, 30, '#ffe9a8', 225, 'left'); chu(giay + ' giây / cái', r.x + 105, y + 22, 21, '#c3b190', 225, 'left');
        Object.entries(nl).forEach(([t, n], j) => {
          const x = r.x + 370 + j * 220, co = Math.max(0, t === 'Than' ? CHETAO.dem(t) - k : con(t));
          hinh(t, x, y, 62); chu(t, x + 40, y - 18, 20, '#e0cfa8', 170, 'left');
          chu(co + '/' + n, x + 40, y + 20, 28, co >= n ? '#9fe07a' : '#ff8a6a', 170, 'left');
        });
        ctx.globalAlpha = 1;
      });
      slots.forEach((s, i) => { if (s) { const c = ct(s.ten); oDo(SLOT(i), c.ra, 'x' + s.n, 62); chu((i + 1) + '', SLOT(i).x + 22, SLOT(i).y + 22, 24, '#9fd7ff', 30); } });
      if (k) oDo(THAN, 'Than', 'x' + k, 56); else T('Than', 1140, 704, 26, '#c98a4a', 95);
      nutDa(XOA, 'Bỏ ra hết', slots.some(Boolean)); nutDa(NUNG, 'Nung', slots.some(Boolean));
      T('Chạm món để thêm 1 cái', 360, 791, 24, '#e0cfa8', 420);
      hop(THU, '#5a4130'); chu('Nhận đồ thử', THU.x + THU.w / 2, THU.y + THU.h / 2, 24, '#f3ead2', THU.w - 14);
    }
    if (baoT > 0) chu(bao, 531 - 24, 182 - 17, 30, '#ffe9a8', 760);
    ctx.restore();
  }
  window.LONUNG = { mo, dong, down, ve, dangMo: () => mo_ };
})();
