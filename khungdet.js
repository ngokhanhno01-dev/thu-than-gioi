// ===== KHUNG DỆT (17/12/2026): chạm thẳng món muốn dệt (mỗi lần +1), game tự lấy nguyên liệu trong Balo; bấm Dệt thì dệt LẦN LƯỢT theo thứ tự chọn.
// Công thức lấy từ CHETAO.ct['Thợ may'] (tối đa 4 món, đúng 4 ô trên khung). Hàng chờ lưu ở s.ds (chetao.js). Lưới trái chỉ để xem Balo.
(function () {
  let mo_ = false, tram = null, chon = [], cuoi = 0, trang = 0, bao = '', baoT = 0, hp0 = 0, K = 1, X = 0, Y = 0;
  const anh = {};
  const nap = (k, f) => { const im = new Image(); im.onload = () => { anh[k] = im; }; im.src = 'assets/' + f; };
  nap('khung', 'ui/khungdet-khung.webp');
  const tb = t => { bao = t; baoT = 2; };
  const O = () => window.CHETAO.o['Thợ may'];
  const CT = () => window.CHETAO.ct['Thợ may'];                // [ra, {nguyên liệu: số}, giây]
  const R = (x1, y1, x2, y2) => ({ x: x1 - 24, y: y1 - 17, w: x2 - x1, h: y2 - y1 });
  const DONG = R(1497, 53, 1641, 196), PER = 24, CX = [127, 263, 400, 537, 674, 807], CY = [205, 340, 475, 608];
  const CELL = i => R(CX[i % 6], CY[Math.floor(i / 6)], CX[i % 6] + 127, CY[Math.floor(i / 6)] + 127);
  const PREV = R(143, 746, 252, 836), NEXT = R(809, 746, 919, 836), THU = R(590, 756, 790, 826);
  const SLOT = i => R(i % 2 ? 1309 : 1146, i < 2 ? 320 : 450, i % 2 ? 1449 : 1286, i < 2 ? 443 : 573);
  const NL = R(1086, 653, 1198, 752), XOA = R(1246, 663, 1506, 743), DET = R(1027, 761, 1543, 852);
  const P = r => ({ x: X + r.x * K, y: Y + r.y * K, w: r.w * K, h: r.h * K });
  const trong = (p, r, le = 0) => { const a = P(r); return p.x >= a.x - le && p.x <= a.x + a.w + le && p.y >= a.y - le && p.y <= a.y + a.h + le; };
  const khoBalo = () => { const m = new Map(); for (const v of BALO.tui.o) if (v) m.set(v.ten, (m.get(v.ten) || 0) + v.n); return [...m]; };
  const canNL = () => chon.reduce((s, c) => { for (const [t, n] of Object.entries(CT()[c.i][1])) s[t] = (s[t] || 0) + n * c.n; return s; }, {});
  function them(i) {
    if (!CT()[i]) return;
    cuoi = i; const can = canNL();
    for (const [t, n] of Object.entries(CT()[i][1])) if (CHETAO.dem(t) < (can[t] || 0) + n) return tb('Không đủ ' + t);
    const c = chon.find(c => c.i === i); if (c) c.n++; else chon.push({ i, n: 1 });
  }
  const HANG = i => R(130, 205 + i * 135, 932, 328 + i * 135);   // bảng công thức bên trái
  function detNgay() {
    const j = tram.i, o = O(), can = canNL();
    if (o[j]) return tb('Khung đang bận');
    if (!chon.length) return tb('Chạm món muốn dệt trước');
    for (const [t, n] of Object.entries(can)) if (CHETAO.dem(t) < n) return tb('Thiếu ' + t);
    const ds = chon.map(c => ({ ra: CT()[c.i][0], n: c.n, giay: CT()[c.i][2], nl: CT()[c.i][1] })), nl = {};
    for (const [t, n] of Object.entries(can)) CHETAO.tru(t, n, nl);
    const tong = ds.reduce((a, d) => a + d.n * d.giay * 1000, 0);
    o[j] = { ra: ds[0].ra, n: ds[0].n, ds, nl, tong, xong: Date.now() + tong };
    chon = [];
  }
  function mo(t) { mo_ = true; tram = t; chon = []; cuoi = 0; trang = 0; bao = ''; baoT = 0; hp0 = window.GAME.pl.hp + (window.GAME.pl.doiMat || 0); }
  const dong = () => { mo_ = false; tram = null; chon = []; };
  function down(p) {
    if (!mo_) return false;
    if (trong(p, DONG, 4)) { dong(); return true; }
    const v = O()[tram.i];
    if (v) { if (Date.now() < v.xong && trong(p, XOA, 4)) CHETAO.nhan('Thợ may', tram.i); else if (trong(p, DET, 4)) { if (Date.now() >= v.xong) CHETAO.lay('Thợ may', tram.i); else CHETAO.huy('Thợ may', tram.i); } return true; }
    if (trong(p, THU, 4)) { for (const [t, n] of Object.entries(CHETAO.thu('Thợ may'))) BALO.them(t, n); tb('Đã nhận nguyên liệu thử'); }
    else if (trong(p, XOA, 4)) chon = [];
    else if (trong(p, DET, 4)) detNgay();
    else {
      for (let k = 0; k < 4; k++) if (trong(p, SLOT(k), 3)) { const c = chon[k]; if (c && --c.n <= 0) chon.splice(k, 1); return true; }
      CT().forEach((c, i) => { if (trong(p, HANG(i))) them(i); });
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

    T('Khung Dệt ' + (tram.i + 1), 856, 101, 46, '#ffe9a8', 440);
    const v = O()[tram.i];
    if (v) {                                                  // ---- đang dệt / đã xong
      const cn = Math.max(0, v.xong - Date.now()), xong = cn <= 0, tl = xong ? 1 : 1 - cn / v.tong, items = v.ds || [v];
      hop(R(120, 195, 940, 835), 'rgba(52,30,16,0.97)');
      T(xong ? 'Xong rồi!' : 'Đang dệt lần lượt', 531, 250, 40, xong ? '#9fe07a' : '#ffe9a8', 700);
      const xc = v.ds ? CHETAO.xongCua(v) : [], co = CHETAO.san(v);
      if (!xong) nutDa(XOA, co ? 'Nhận (' + co + ')' : 'Nhận', co > 0);
      let qua = v.tong - cn;
      items.forEach((d, k) => {
        const r = R(170, 295 + k * 92, 892, 379 + k * 92), t = d.n * (d.giay || 0) * 1000, da = xong || qua >= t, dang = !da && qua >= 0;
        hop(r, dang ? 'rgba(255,170,70,0.2)' : 'rgba(243,234,210,0.09)');
        hinh(d.ra, r.x + 55, r.y + 42, 68); chu(d.ra + ' x' + d.n, r.x + 110, r.y + 43, 28, '#f3ead2', 340, 'left');
        const nhanRoi = (d.lay || 0) >= d.n;
        chu(nhanRoi ? 'Đã nhận' : da ? 'Xong' : dang ? (xc[k] ? 'xong ' + xc[k] + '/' + d.n + ' · ' : '') + CHETAO.gio(t - qua) : 'Chờ', r.x + r.w - 24, r.y + 43, 28, nhanRoi ? '#8d7f66' : da ? '#9fe07a' : dang ? '#ffb347' : '#8d7f66', 260, 'right');
        qua -= t;
      });
      if (!xong) T('Tổng còn ' + CHETAO.gio(cn), 531, 700, 30, '#ffb347', 600);
      hop(R(281, 730, 781, 750), '#140a06'); hop(R(284, 733, 284 + Math.max(2, 494 * tl), 747), xong ? '#9fe07a' : '#d99a3d');
      if (!xong) T('Hủy: nhận cái đã xong, trả nguyên liệu phần còn lại', 531, 790, 23, '#c3b190', 760);
      // tấm vải dày dần từ dưới lên + con thoi chạy qua lại
      const cao = 270 * tl, y0 = 578 - cao, box = (x1, y1, x2, y2, mau) => { const a = P(R(x1, y1, x2, y2)); ctx.fillStyle = mau; ctx.fillRect(a.x, a.y, a.w, a.h); };
      box(1118, y0, 1478, 578, '#cdb185');
      for (let y = 570; y > y0; y -= 16) box(1118, y, 1478, y + 5, '#a88a5f');
      if (!xong) { const x = 1150 + (Math.sin(performance.now() / 260) + 1) * 148; box(1118, y0 - 3, 1478, y0, '#efe0bd'); box(x - 32, y0 - 12, x + 32, y0 + 6, '#7a4a24'); }
      let q = v.tong - cn, dang = items[items.length - 1]; for (const d of items) { const t = d.n * (d.giay || 0) * 1000; if (q < t) { dang = d; break; } q -= t; }
      hinh(dang.ra, 1298 - 24, 440 - 17, 110);
      nutDa(DET, xong ? 'Lấy đồ' : CHETAO.dangChac(tram.i) ? 'Chắc chứ?' : 'Hủy', true);
    } else {                                                  // ---- khung trống: bảng công thức
      const can = canNL();
      hop(R(120, 195, 940, 835), 'rgba(52,30,16,0.97)');
      CT().forEach(([ra, nl, giay], i) => {
        const r = HANG(i), y = r.y + r.h / 2;
        const du = Object.entries(nl).every(([t, n]) => CHETAO.dem(t) - (can[t] || 0) >= n);
        hop(r, du ? 'rgba(243,234,210,0.13)' : 'rgba(243,234,210,0.05)');
        ctx.globalAlpha = du ? 1 : 0.55; hinh(ra, r.x + 70, y, 92);
        chu(ra, r.x + 135, y - 22, 34, '#ffe9a8', 270, 'left'); chu(giay + ' giây / cái', r.x + 135, y + 24, 23, '#c3b190', 270, 'left');
        Object.entries(nl).forEach(([t, n], j) => {
          const x = r.x + 480 + j * 200, co = Math.max(0, CHETAO.dem(t) - (can[t] || 0));
          hinh(t, x, y, 76); chu(t, x + 50, y - 22, 23, '#e0cfa8', 160, 'left');
          chu(co + '/' + n, x + 50, y + 22, 32, co >= n ? '#9fe07a' : '#ff8a6a', 160, 'left');
        });
        ctx.globalAlpha = 1;
      });
      chon.forEach((c, k) => { oDo(SLOT(k), CT()[c.i][0], 'x' + c.n, 64); chu((k + 1) + '', SLOT(k).x + 22, SLOT(k).y + 22, 24, '#9fd7ff', 30); });
      const t = Object.keys(CT()[cuoi][1])[0];
      if (can[t]) oDo(NL, t, 'x' + can[t], 52);
      nutDa(XOA, 'Bỏ ra hết', chon.length > 0); nutDa(DET, 'Dệt', chon.length > 0);
      T('Chạm món để thêm 1 cái', 360, 791, 24, '#e0cfa8', 420);
      hop(THU, '#5a4130'); chu('Nhận đồ thử', THU.x + THU.w / 2, THU.y + THU.h / 2, 24, '#f3ead2', THU.w - 14);
    }
    if (baoT > 0) chu(bao, 531 - 24, 182 - 17, 30, '#ffe9a8', 760);
    ctx.restore();
  }
  window.KHUNGDET = { mo, dong, down, ve, dangMo: () => mo_ };
})();
