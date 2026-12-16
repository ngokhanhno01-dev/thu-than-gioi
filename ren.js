// ===== MÀN RÈN / MAY ĐỒ ở NPC Thợ rèn + Thợ may (công thức: congthuc.js). Chế tức thì, phẩm ngẫu nhiên, cấp = cấp người chơi.
// Thợ may: giáp bậc 1-2. Thợ rèn: vũ khí, khiên, công cụ bậc 1-10, giáp bậc 3-10, sửa công cụ (tốn khoảng 1/4 công thức).
// game.js gọi: REN.mo(tên NPC) / dong / down / ve / dangMo.
(function () {
  const TEN = { kiem: 'Kiếm', dao: 'Đao', riuChien: 'Rìu chiến', bua: 'Búa', thuong: 'Thương', cung: 'Cung', no: 'Nỏ', boomerang: 'Boomerang', khien: 'Khiên', mu: 'Mũ', giap: 'Giáp', quan: 'Quần', choang: 'Choàng', riu: 'Rìu củi', cup: 'Cuốc', liem: 'Liềm', sua: 'Sửa đồ' };
  const GIAP = ['mu', 'giap', 'quan', 'choang'], CONG_CU = { riu: 'riu', cup: 'cuoc', liem: 'liem' };
  const MON = { 'Thợ rèn': Object.keys(TEN), 'Thợ may': GIAP };
  const bacCua = (n, m) => n === 'Thợ may' ? [1, 2] : GIAP.includes(m) ? [3, 4, 5, 6, 7, 8, 9, 10] : [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
  const BAC = ['Gỗ', 'Đá', 'Xương', 'Đồng', 'Bạc', 'Vàng', 'Kim cương', 'Ngọc', 'Hắc diệm', 'Dung nham'], BAC_GIAP = ['Lá', 'Da'];
  const tenBac = (m, b) => (GIAP.includes(m) && BAC_GIAP[b - 1]) || BAC[b - 1];
  const b2 = b => String(b).padStart(2, '0');
  const cacheHinh = {};
  function hinhMon(m, b) {                                    // icon món (dùng chung cách nạp với màn Trang bị)
    const k = m + b;
    if (!cacheHinh[k]) cacheHinh[k] = GIAP.includes(m) ? TRANGBI.tao(m, b, 1, 'tho')
      : { icon: CONG_CU[m] ? 'assets/cong-cu/' + CONG_CU[m] + '-' + b2(b) + '.png' : 'assets/vu-khi/' + (m === 'riuChien' ? 'riu' : m) + '-' + b2(b) + '.png' };
    return TRANGBI.anhCua(cacheHinh[k]);
  }

  let npc = null, mon = 'kiem', bac = 1, chonSua = 0, bao = '', mauBao = '', baoT = 0, truoc = 0, hp0 = 0, K = 1, X = 0, Y = 0;
  const anh = {};
  const nap = (k, f) => { const im = new Image(); im.onload = () => { anh[k] = im; }; im.src = 'assets/' + f; };
  nap('khung', 'ui/trang-bi-khung.png'); nap('nut', 'ui/balo-nut.png');
  const thongBao = (t, mau = '#ffe9a8') => { bao = t; mauBao = mau; baoT = 2.5; };

  const du = (nl, vo) => TIEN.vi.voso >= vo && Object.entries(nl).every(([t, n]) => CHETAO.dem(t) >= n);
  function tra(nl, vo) {                                      // trừ Vỏ Sò + nguyên liệu (đã kiểm du())
    TIEN.tru('voso', vo);
    for (const [t, n] of Object.entries(nl)) CHETAO.tru(t, n, {});
  }
  const canSua = () => { const d = TRANGBI.daMac(); return [...['riu', 'cup', 'liem'].map(l => d[l]), ...TRANGBI.tui()].filter(m => m && m.benMax && m.ben < m.benMax && m.bac <= 10); };
  function giaSua(m) {                                        // khoảng 1/4 công thức: mỗi loại làm tròn n/4, ít nhất 1 chất liệu chính
    const [nl, vo] = CONGTHUC[m.loai][m.bac - 1], ra = {};
    Object.entries(nl).forEach(([t, n], i) => { const k = i ? Math.round(n / 4) : Math.max(1, Math.round(n / 4)); if (k) ra[t] = k; });
    return [ra, Math.round(vo / 4)];
  }
  function che() {
    const [nl, vo] = CONGTHUC[mon][bac - 1];
    if (!du(nl, vo)) return thongBao(TIEN.vi.voso < vo ? 'Thiếu Vỏ Sò' : 'Thiếu nguyên liệu', '#ff8a6a');
    if (TRANGBI.tui().length >= 100) return thongBao('Túi trang bị đầy', '#ff8a6a');
    const cap = window.GAME.pl.lv, pham = VK_CHISO.ngauNhienPham();
    const ok = GIAP.includes(mon) ? TRANGBI.themGiap(mon, bac, cap, pham)
      : CONG_CU[mon] ? TRANGBI.themCongCu(mon, bac, cap, pham)
      : mon === 'khien' ? TRANGBI.themKhien(bac, cap, pham)
      : TRANGBI.themVuKhi(mon === 'riuChien' ? 'riu' : mon, bac, cap, pham);
    if (!ok) return;
    tra(nl, vo);
    const m = TRANGBI.tui().pop();
    thongBao('Đã chế ' + m.ten, CONG_CU[mon] ? '#9fe07a' : VK_CHISO.pham(m.pham).mau);
    if (window.TB) TB.trangBi(m, 'Chế ');
  }
  function sua() {
    const m = canSua()[chonSua]; if (!m) return;
    const [nl, vo] = giaSua(m);
    if (!du(nl, vo)) return thongBao(TIEN.vi.voso < vo ? 'Thiếu Vỏ Sò' : 'Thiếu nguyên liệu', '#ff8a6a');
    tra(nl, vo); m.ben = m.benMax; chonSua = 0; thongBao('Đã sửa ' + m.ten, '#9fe07a');
  }
  function nhanThu() {                                        // TẠM: cho đủ phần còn thiếu của món đang chọn để thử, xóa khi duyệt
    const m = mon === 'sua' ? canSua()[chonSua] : null;
    if (mon === 'sua' && !m) return;
    const [nl, vo] = m ? giaSua(m) : CONGTHUC[mon][bac - 1];
    for (const [t, n] of Object.entries(nl)) if (CHETAO.dem(t) < n && !BALO.them(t, n - CHETAO.dem(t))) return thongBao('Balo đầy', '#ff8a6a');
    if (TIEN.vi.voso < vo) TIEN.them('voso', vo - TIEN.vi.voso);
    thongBao('Đã nhận nguyên liệu thử');
  }

  // ---- bố cục (px ảnh khung 1375x837)
  const DONG = { x: 1255, y: 40, w: 110, h: 110 }, THU_R = { x: 90, y: 700, w: 330, h: 66 }, NUT = { x: 975, y: 682, w: 260, h: 78 };
  const TAB = i => ({ x: 82 + (i % 6) * 127, y: 145 + Math.floor(i / 6) * 70, w: 122, h: 64 });
  const O_BAC = i => ({ x: 82 + (i % 5) * 152, y: 375 + Math.floor(i / 5) * 160, w: 146, h: 150 });
  const P = r => ({ x: X + r.x * K, y: Y + r.y * K, w: r.w * K, h: r.h * K });
  const trong = (p, r, le = 0) => { const a = P(r); return p.x >= a.x - le && p.x <= a.x + a.w + le && p.y >= a.y - le && p.y <= a.y + a.h + le; };

  function chonMon(m) { mon = m; chonSua = 0; if (m !== 'sua' && !bacCua(npc, m).includes(bac)) bac = bacCua(npc, m)[0]; }
  function mo(ten) { if (!MON[ten]) return; npc = ten; bao = ''; baoT = 0; hp0 = window.GAME.pl.hp + (window.GAME.pl.doiMat || 0); bac = bacCua(ten, MON[ten][0])[0]; chonMon(MON[ten][0]); }
  const dong = () => { npc = null; };
  function down(p) {
    if (!npc) return false;
    if (trong(p, DONG, 4)) dong();
    else if (trong(p, THU_R, 4)) nhanThu();
    else if (trong(p, NUT, 6)) mon === 'sua' ? sua() : che();
    else {
      MON[npc].forEach((m, i) => { if (trong(p, TAB(i), 2)) chonMon(m); });
      if (mon === 'sua') canSua().slice(0, 10).forEach((_, i) => { if (trong(p, O_BAC(i), 2)) chonSua = i; });
      else bacCua(npc, mon).forEach((b, i) => { if (trong(p, O_BAC(i), 2)) bac = b; });
    }
    return true;
  }

  function ve(ctx, W, H) {
    const now = performance.now() / 1000, dt = Math.min(0.1, now - truoc); truoc = now;
    if (!npc) return;
    const pl = window.GAME.pl;
    if (pl.hp + (pl.doiMat || 0) < hp0 - 0.01 || pl.hp <= 0) { dong(); return; }
    hp0 = pl.hp + (pl.doiMat || 0); baoT -= dt;
    const im = anh.khung, fw = im ? im.width : 1375, fh = im ? im.height : 837;
    K = Math.min((W - 12) / fw, (H - 12) / fh); X = (W - fw * K) / 2; Y = (H - fh * K) / 2;
    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(0, 0, W, H);
    if (im) ctx.drawImage(im, X, Y, fw * K, fh * K); else { ctx.fillStyle = '#2a1c14'; ctx.fillRect(X, Y, fw * K, fh * K); }
    ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    const chu = (t, x, y, co, mau = '#f3ead2', rong = 300, canh = 'center') => {
      ctx.textAlign = canh; ctx.font = 'bold ' + Math.max(8, Math.round(co * K)) + 'px sans-serif'; ctx.lineWidth = 3; ctx.strokeStyle = '#140a06';
      ctx.strokeText(t, X + x * K, Y + y * K, rong * K); ctx.fillStyle = mau; ctx.fillText(t, X + x * K, Y + y * K, rong * K);
    };
    const hop = (r, nen, vien) => { const a = P(r); ctx.beginPath(); ctx.roundRect(a.x, a.y, a.w, a.h, 12 * K); ctx.fillStyle = nen; ctx.fill(); if (vien) { ctx.lineWidth = 2; ctx.strokeStyle = vien; ctx.stroke(); } };
    const hinh = (a, x, y, c) => { if (a) ctx.drawImage(a, X + (x - c / 2) * K, Y + (y - c / 2) * K, c * K, c * K); };
    const nut = (r, t, bat) => { const a = P(r); ctx.globalAlpha = bat ? 1 : 0.45; if (anh.nut) ctx.drawImage(anh.nut, a.x, a.y, a.w, a.h); else hop(r, '#5a4130'); chu(t, r.x + r.w / 2, r.y + r.h / 2 + 1, 30, '#f3ead2', r.w * 0.76); ctx.globalAlpha = 1; };
    const giaVo = vo => chu('Vỏ Sò: ' + TIEN.vi.voso + ' / ' + vo, 1103, 650, 30, TIEN.vi.voso >= vo ? '#9fe07a' : '#ff8a6a', 370);
    const dsNl = (nl, y0) => Object.entries(nl).forEach(([t, n], k) => {
      const y = y0 + k * 52, co = CHETAO.dem(t);
      hop({ x: 915, y, w: 376, h: 48 }, 'rgba(243,234,210,0.09)'); hinh(BALO.anhVat(t), 943, y + 24, 46);
      chu(t, 975, y + 25, 26, '#f3ead2', 210, 'left'); chu(co + '/' + n, 1280, y + 25, 28, co >= n ? '#9fe07a' : '#ff8a6a', 110, 'right');
    });

    chu(npc, 687, 75, 40, '#ffe9a8', 320);
    MON[npc].forEach((m, i) => {
      const r = TAB(i), dang = m === mon;
      hop(r, dang ? 'rgba(232,165,58,0.35)' : 'rgba(243,234,210,0.09)', dang ? '#ffd04a' : null);
      chu(TEN[m], r.x + r.w / 2, r.y + r.h / 2 + 1, 26, dang ? '#ffe9a8' : '#f3ead2', r.w - 8);
    });
    if (mon === 'sua') {
      const ds = canSua().slice(0, 10);
      if (!ds.length) { chu('Chưa có công cụ nào cần sửa', 468, 450, 32, '#c3b190', 740); }
      else {
        chonSua = Math.min(chonSua, ds.length - 1);
        ds.forEach((m, i) => {
          const r = O_BAC(i);
          hop(r, 'rgba(243,234,210,0.09)', i === chonSua ? '#ffd04a' : null);
          hinh(TRANGBI.anhCua(m), r.x + 73, r.y + 60, 100);
          chu(m.ben + '/' + m.benMax, r.x + 73, r.y + 128, 26, m.ben ? '#f3ead2' : '#ff8a6a', 140);
        });
        const m = ds[chonSua], [nl, vo] = giaSua(m);
        chu(m.ten, 1103, 165, 32, '#ffe9a8', 370);
        hinh(TRANGBI.anhCua(m), 1103, 245, 110);
        dsNl(nl, 312); giaVo(vo); nut(NUT, 'Sửa', du(nl, vo));
      }
    } else {
      bacCua(npc, mon).forEach((b, i) => {
        const r = O_BAC(i), [nl, vo] = CONGTHUC[mon][b - 1];
        hop(r, 'rgba(243,234,210,0.09)', b === bac ? '#ffd04a' : null);
        hinh(hinhMon(mon, b), r.x + 73, r.y + 62, 104);
        chu(tenBac(mon, b), r.x + 73, r.y + 128, 25, '#f3ead2', 140);
        if (du(nl, vo)) chu('✔', r.x + 124, r.y + 24, 32, '#8dff9f');
      });
      const [nl, vo] = CONGTHUC[mon][bac - 1];
      chu(TEN[mon] + ' ' + tenBac(mon, bac), 1103, 165, 34, '#ffe9a8', 370);
      hinh(hinhMon(mon, bac), 1103, 245, 110);
      dsNl(nl, 312); giaVo(vo); nut(NUT, npc === 'Thợ may' ? 'May' : 'Rèn', du(nl, vo));
    }
    nut(THU_R, 'Nhận nguyên liệu thử', true);
    if (baoT > 0) chu(bao, 687, 805, 30, mauBao, 800);
    ctx.restore();
  }
  window.REN = { mo, dong, down, ve, dangMo: () => !!npc };
})();
