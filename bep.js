// ===== BẾP + SỔ CÔNG THỨC (17/12/2026, THIET-KE-MON-AN.md mục 3, 4): màn nấu ăn ở bếp + màn Sổ công thức của NPC Đầu bếp.
// BẾP (3 bếp ở khu Đầu bếp, trạm của chetao.js): lại gần chạm bếp -> màn nấu. Người chơi TỰ chọn nguyên liệu từ Balo bỏ vào 4 ô + 1 ô Than, bấm Nấu.
//   Đúng công thức (monan.js khớp đúng số lượng) ra món đúng; sai ra Món kinh khủng, mất hết nguyên liệu. Không có danh sách công thức, không gợi ý.
//   Bếp đang nấu thì màn này hiện đồng hồ + Hủy (chạm 2 lần, trả đủ nguyên liệu) / Lấy đồ khi xong. Trong lúc nấu KHÔNG lộ món gì (hiện "???").
// SỔ CÔNG THỨC: nói chuyện với Đầu bếp. Chỉ để tra lại: món đã nấu ĐÚNG hiện đủ, món chưa nấu hiện "???". Không nấu từ sổ.
// chetao.js gọi: BEP.mo(trạm) / moSo / dong / down / ve / dangMo.
(function () {
  let mode = null, tram = null, slots = [null, null, null, null], than = false, trang = 0, bao = '', baoT = 0, hp0 = 0, K = 1, X = 0, Y = 0;
  const anh = {};
  const nap = (k, f) => { const im = new Image(); im.onload = () => { anh[k] = im; }; im.src = 'assets/' + f; };
  nap('khung', 'ui/trang-bi-khung.png'); nap('nut', 'ui/balo-nut.png');
  const tb = t => { bao = t; baoT = 2; };
  const O = () => window.CHETAO.o['Đầu bếp'];

  // ---- bố cục (px ảnh khung 1375x837)
  const DONG = { x: 1255, y: 40, w: 110, h: 110 }, BTN = { x: 340, y: 600, w: 255, h: 85 };
  // khung có cột gỗ ở x ~ 877: nửa trái (90..860) = đồ trong Balo, nửa phải (915..1285) = nồi
  const COT = 5, HANG_N = 4, PER = COT * HANG_N;
  const CELL = i => ({ x: 90 + (i % COT) * 153, y: 165 + Math.floor(i / COT) * 108, w: 145, h: 100 });
  const PREV = { x: 90, y: 610, w: 130, h: 70 }, NEXT = { x: 730, y: 610, w: 130, h: 70 };
  const SLOT = i => ({ x: 915 + (i % 2) * 185, y: 165 + Math.floor(i / 2) * 135, w: 175, h: 125 });
  const THAN = { x: 915, y: 435, w: 175, h: 120 };
  const XOA = { x: 1100, y: 455, w: 175, h: 80 }, NAU = { x: 915, y: 580, w: 360, h: 90 };
  const SO_Y = i => ({ x: 90, y: 150 + i * 54, w: 1195, h: 48 });
  const P = r => ({ x: X + r.x * K, y: Y + r.y * K, w: r.w * K, h: r.h * K });
  const trong = (p, r, le = 0) => { const a = P(r); return p.x >= a.x - le && p.x <= a.x + a.w + le && p.y >= a.y - le && p.y <= a.y + a.h + le; };

  // ---- kho nguyên liệu trong Balo (gộp theo tên) trừ phần đã bỏ vào bếp
  function khoBalo() { const m = new Map(); for (const v of BALO.tui.o) if (v) m.set(v.ten, (m.get(v.ten) || 0) + v.n); return [...m]; }
  const daBo = t => slots.reduce((s, o) => s + (o && o.ten === t ? o.n : 0), 0) + (t === 'Than' && than ? 1 : 0);
  const con = t => CHETAO.dem(t) - daBo(t);
  function bo(ten) {                                          // chạm 1 vật trong Balo: bỏ 1 cái vào bếp
    if (con(ten) < 1) return;
    if (ten === 'Than') { if (than) return tb('Chỉ cần 1 Than'); than = true; return; }
    const s = slots.find(o => o && o.ten === ten);
    if (s) { s.n++; return; }
    const j = slots.indexOf(null); if (j < 0) return tb('Hết ô nguyên liệu');
    slots[j] = { ten, n: 1 };
  }
  const lay1 = i => { const s = slots[i]; if (!s) return; if (--s.n <= 0) slots[i] = null; };   // chạm ô: lấy ra 1 cái
  const xoaHet = () => { slots = [null, null, null, null]; than = false; };

  function nauNgay() {
    const i = tram.i, o = O();
    if (o[i]) return tb('Bếp đang bận');
    const sl = slots.filter(Boolean);
    if (!sl.length) return tb('Chưa bỏ nguyên liệu');
    if (!than) return tb('Cần bỏ 1 Than để nhóm lửa');
    for (const s of sl) if (CHETAO.dem(s.ten) < s.n) return tb('Thiếu ' + s.ten);
    if (CHETAO.dem('Than') < 1) return tb('Hết Than');
    const kq = MONAN.nau(sl), nl = {};
    for (const s of sl) CHETAO.tru(s.ten, s.n, nl);
    CHETAO.tru('Than', 1, nl);
    const tong = kq.nau * 1000;
    o[i] = { ra: kq.ra, n: 1, nl, tong, xong: Date.now() + tong, giau: true, kk: kq.kk };   // giau: bếp chưa lộ ra món gì
    CHETAO.chay(); xoaHet();
  }

  function mo(t) { mode = 'nau'; tram = t; xoaHet(); trang = 0; bao = ''; baoT = 0; hp0 = window.GAME.pl.hp + (window.GAME.pl.doiMat || 0); }
  function moSo() { mode = 'so'; tram = null; bao = ''; baoT = 0; hp0 = window.GAME.pl.hp + (window.GAME.pl.doiMat || 0); }
  const dong = () => { mode = null; tram = null; xoaHet(); };

  function down(p) {
    if (!mode) return false;
    if (trong(p, DONG, 4)) { dong(); return true; }
    if (mode === 'so') return true;
    const v = O()[tram.i];
    if (v) {                                                  // bếp đang nấu / đã xong
      if (trong(p, BTN, 4)) { if (Date.now() >= v.xong) CHETAO.lay('Đầu bếp', tram.i); else CHETAO.huy('Đầu bếp', tram.i); }
      return true;
    }
    const ds = khoBalo(), tong = Math.max(1, Math.ceil(ds.length / PER));
    if (trong(p, PREV, 4)) trang = (trang + tong - 1) % tong;
    else if (trong(p, NEXT, 4)) trang = (trang + 1) % tong;
    else if (trong(p, XOA, 4)) xoaHet();
    else if (trong(p, NAU, 4)) nauNgay();
    else if (trong(p, THAN, 3)) { if (than) than = false; }
    else {
      for (let i = 0; i < 4; i++) if (trong(p, SLOT(i), 3)) { lay1(i); return true; }
      for (let i = 0; i < PER; i++) { const o = ds[trang * PER + i]; if (o && trong(p, CELL(i), 2)) { bo(o[0]); return true; } }
    }
    return true;
  }

  function ve(ctx, W, H, dt = 1 / 60) {
    const pl = window.GAME.pl;
    if (pl.hp + (pl.doiMat || 0) < hp0 - 0.01 || pl.hp <= 0) { dong(); return; }
    hp0 = pl.hp + (pl.doiMat || 0); baoT -= dt; CHETAO.chay();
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
    const hop = (r, nen) => { const a = P(r); ctx.beginPath(); ctx.roundRect(a.x, a.y, a.w, a.h, 14 * K); ctx.fillStyle = nen; ctx.fill(); };
    const hinh = (ten, x, y, c) => { const a = BALO.anhVat(ten); if (a) ctx.drawImage(a, X + (x - c / 2) * K, Y + (y - c / 2) * K, c * K, c * K); };
    const nut = (r, t, bat) => { const a = P(r); ctx.globalAlpha = bat ? 1 : 0.45; if (anh.nut) ctx.drawImage(anh.nut, a.x, a.y, a.w, a.h); else hop(r, '#5a4130'); chu(t, r.x + r.w / 2, r.y + r.h / 2 + 1, 30, '#f3ead2', r.w * 0.72); ctx.globalAlpha = 1; };

    if (mode === 'so') {                                      // ---- SỔ CÔNG THỨC
      const M = MONAN;
      chu('Sổ công thức ' + M.MON.filter(m => M.so.has(m.ten)).length + '/' + M.MON.length, 687, 75, 34, '#ffe9a8', 330);
      M.MON.forEach((m, i) => {
        const r = SO_Y(i), y = r.y + r.h / 2, biet = M.so.has(m.ten);
        hop(r, biet ? 'rgba(243,234,210,0.12)' : 'rgba(243,234,210,0.05)');
        if (biet) {
          hinh(m.ten, r.x + 36, y, 42);
          chu(m.ten, r.x + 75, y, 25, '#ffe9a8', 235, 'left');
          chu(M.ghiNL(m), r.x + 320, y, 21, '#f3ead2', 450, 'left');
          chu(M.ghiAn(m), r.x + 850, y, 21, '#9fd7ff', 170, 'left');
          chu(M.BUFF[m.buff].ten, r.x + 1030, y, 21, M.BUFF[m.buff].mau, 150, 'left');
        } else { chu('???', r.x + 75, y, 25, '#8d7f66', 235, 'left'); chu('???', r.x + 320, y, 21, '#8d7f66', 200, 'left'); }
      });
      chu('Nấu đúng một món lần đầu ở Bếp thì công thức được ghi vào đây. Món kinh khủng không vào sổ.', 687, 740, 22, '#c3b190', 1100);
      ctx.restore(); return;
    }

    chu('Bếp ' + (tram.i + 1), 687, 75, 40, '#ffe9a8', 330);
    const v = O()[tram.i];
    if (v) {                                                  // ---- bếp đang nấu / xong
      const cn = Math.max(0, v.xong - Date.now()), xong = cn <= 0;
      if (xong) hinh(v.ra, 467, 285, 200); else chu('?', 467, 285, 170, '#8d7f66', 200);
      chu(xong ? v.ra : 'Đang nấu...', 467, 440, 40, '#ffe9a8', 700);
      const s = Math.ceil(cn / 1000);
      chu(xong ? 'Xong rồi!' : Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'), 467, 495, 44, xong ? '#9fe07a' : '#ffb347', 500);
      hop({ x: 217, y: 535, w: 500, h: 20 }, '#140a06'); hop({ x: 220, y: 538, w: Math.max(2, 494 * (xong ? 1 : 1 - cn / v.tong)), h: 14 }, xong ? '#9fe07a' : '#d99a3d');
      nut(BTN, xong ? 'Lấy đồ' : CHETAO.dangChac(tram.i) ? 'Chắc chứ?' : 'Hủy', true);
      if (!xong) chu('Hủy: trả đủ nguyên liệu, mất thời gian đã chờ', 467, 710, 22, '#c3b190', 740);
      chu('Đã bỏ vào', 1103, 170, 30, '#ffe9a8', 370);
      Object.entries(v.nl).forEach(([t, n], k) => {
        const r = { x: 915, y: 200 + k * 111, w: 376, h: 103 }; if (r.y + r.h > 700) return;
        hop(r, 'rgba(243,234,210,0.09)'); hinh(t, r.x + 55, r.y + 52, 90);
        chu(t, r.x + 110, r.y + 36, 26, '#f3ead2', 255, 'left'); chu('x' + n, r.x + 110, r.y + 72, 28, '#ffe9a8', 255, 'left');
      });
    } else {                                                  // ---- bếp trống: tự bỏ nguyên liệu
      const ds = khoBalo(), tong = Math.max(1, Math.ceil(ds.length / PER)); if (trang >= tong) trang = tong - 1;
      for (let i = 0; i < PER; i++) {
        const o = ds[trang * PER + i], r = CELL(i); if (!o) { hop(r, 'rgba(243,234,210,0.04)'); continue; }
        const c = o[1] - daBo(o[0]); hop(r, c > 0 ? 'rgba(243,234,210,0.12)' : 'rgba(243,234,210,0.04)');
        ctx.globalAlpha = c > 0 ? 1 : 0.4; hinh(o[0], r.x + r.w / 2, r.y + 38, 58);
        chu(o[0], r.x + r.w / 2, r.y + 82, 18, '#f3ead2', r.w - 8); chu('x' + c, r.x + r.w - 6, r.y + 14, 20, '#ffe9a8', 70, 'right'); ctx.globalAlpha = 1;
      }
      if (!ds.length) chu('Balo trống', 475, 360, 30, '#8d7f66', 400);
      nut(PREV, '<', tong > 1); nut(NEXT, '>', tong > 1); chu('Balo ' + (trang + 1) + '/' + tong, 475, 645, 24, '#c3b190', 180);
      slots.forEach((s, i) => {
        const r = SLOT(i); hop(r, 'rgba(243,234,210,0.12)');
        if (s) { hinh(s.ten, r.x + r.w / 2, r.y + 48, 70); chu(s.ten, r.x + r.w / 2, r.y + 100, 20, '#f3ead2', r.w - 10); chu('x' + s.n, r.x + r.w - 8, r.y + 16, 28, '#ffe9a8', 80, 'right'); }
        else chu('Trống', r.x + r.w / 2, r.y + r.h / 2, 22, '#8d7f66', r.w - 10);
      });
      hop(THAN, 'rgba(255,170,70,0.16)');
      if (than) { hinh('Than', THAN.x + THAN.w / 2, THAN.y + 48, 70); chu('Than', THAN.x + THAN.w / 2, THAN.y + 98, 20, '#f3ead2', THAN.w - 10); }
      else chu('Ô Than', THAN.x + THAN.w / 2, THAN.y + THAN.h / 2, 24, '#c98a4a', THAN.w - 10);
      chu('Nguyên liệu (4 ô)', 1100, 142, 24, '#ffe9a8', 340);
      nut(XOA, 'Bỏ ra hết', slots.some(Boolean) || than); nut(NAU, 'Nấu', than && slots.some(Boolean));
      chu('Chạm đồ ở Balo để bỏ vào bếp, chạm ô để lấy ra 1 cái', 475, 715, 22, '#c3b190', 770);
      chu('Sai công thức: ra món kinh khủng và mất hết nguyên liệu', 475, 748, 22, '#c3b190', 770);
    }
    if (baoT > 0) chu(bao, 687, 805, 28, '#ffe9a8', 700);
    ctx.restore();
  }
  window.BEP = { mo, moSo, dong, down, ve, dangMo: () => !!mode };
})();
