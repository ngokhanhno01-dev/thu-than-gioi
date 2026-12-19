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
  nap('khung', 'ui/trang-bi-khung.png'); nap('bep', 'ui/bep-khung.webp'); nap('nut', 'ui/balo-nut.png');
  const tb = t => { bao = t; baoT = 2; };
  const O = () => window.CHETAO.o['Đầu bếp'];

  // ---- bố cục
  // Sổ công thức: khung cũ 1375x837. Bếp: khung riêng ui/bep-khung.webp (1625x905), toạ độ = toạ độ ảnh gốc trừ viền đã cắt (24, 16).
  const R = (x1, y1, x2, y2) => ({ x: x1 - 24, y: y1 - 16, w: x2 - x1, h: y2 - y1 });
  const DONG_SO = { x: 1255, y: 40, w: 110, h: 110 }, DONG = R(1497, 53, 1641, 196);
  const COT = 6, HANG_N = 4, PER = COT * HANG_N;
  const CX = [127, 263, 400, 537, 674, 807], CY = [205, 340, 475, 608];
  const CELL = i => R(CX[i % COT], CY[Math.floor(i / COT)], CX[i % COT] + 127, CY[Math.floor(i / COT)] + 127);
  const PREV = R(143, 746, 252, 836), NEXT = R(809, 746, 919, 836);
  const SLOT = i => R(i % 2 ? 1309 : 1147, i < 2 ? 335 : 456, i % 2 ? 1446 : 1284, i < 2 ? 450 : 564);
  const THAN = R(1086, 651, 1201, 755);
  const XOA = R(1248, 663, 1506, 744), NAU = R(1027, 761, 1543, 852), BTN = NAU;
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
    if (trong(p, mode === 'so' ? DONG_SO : DONG, 4)) { dong(); return true; }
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
    const im = mode === 'so' ? anh.khung : anh.bep, fw = im ? im.width : mode === 'so' ? 1375 : 1625, fh = im ? im.height : mode === 'so' ? 837 : 905;
    K = Math.min((W - 12) / fw, (H - 12) / fh); X = (W - fw * K) / 2; Y = (H - fh * K) / 2;
    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(0, 0, W, H);
    if (im) ctx.drawImage(im, X, Y, fw * K, fh * K); else { ctx.fillStyle = '#2a1c14'; ctx.fillRect(X, Y, fw * K, fh * K); }
    ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    const chu = (t, x, y, co, mau = '#f3ead2', rong = 300, canh = 'center') => {
      ctx.textAlign = canh; ctx.font = 'bold ' + Math.max(8, Math.round(co * K)) + 'px Tiny5, sans-serif'; ctx.lineWidth = 3; ctx.strokeStyle = '#140a06';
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

    const T = (t, x, y, co, mau, rong, canh) => chu(t, x - 24, y - 16, co, mau, rong, canh);   // chữ theo toạ độ ảnh gốc
    const giua = r => [r.x + r.w / 2, r.y + r.h / 2];
    const oDo = (r, ten, n, c) => { const [x, y] = giua(r); hinh(ten, x, y - 8, c); chu(ten, x, r.y + r.h - 18, 19, '#f3ead2', r.w - 14); if (n) chu('x' + n, r.x + r.w - 12, r.y + 22, 24, '#ffe9a8', 70, 'right'); };
    const nutDa = (r, t, bat) => { const [x, y] = giua(r); ctx.globalAlpha = bat ? 1 : 0.45; chu(t, x, y + 2, 34, '#fff1c4', r.w - 90); ctx.globalAlpha = 1; };   // nút đá đã vẽ sẵn trên khung

    T('Bếp ' + (tram.i + 1), 856, 101, 46, '#ffe9a8', 440);
    const v = O()[tram.i];
    if (v) {                                                  // ---- bếp đang nấu / xong
      const cn = Math.max(0, v.xong - Date.now()), xong = cn <= 0;
      hop(R(120, 195, 940, 835), 'rgba(52,30,16,0.97)');
      if (xong) hinh(v.ra, 531 - 24, 360 - 16, 200); else T('?', 531, 360, 170, '#8d7f66', 200);
      T(xong ? v.ra : 'Đang nấu...', 531, 520, 44, '#ffe9a8', 700);
      const s = Math.ceil(cn / 1000);
      T(xong ? 'Xong rồi!' : Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'), 531, 585, 48, xong ? '#9fe07a' : '#ffb347', 500);
      hop(R(281, 635, 781, 657), '#140a06'); hop(R(284, 638, 284 + Math.max(2, 494 * (xong ? 1 : 1 - cn / v.tong)), 654), xong ? '#9fe07a' : '#d99a3d');
      nutDa(BTN, xong ? 'Lấy đồ' : CHETAO.dangChac(tram.i) ? 'Chắc chứ?' : 'Hủy', true);
      if (!xong) T('Hủy: trả đủ nguyên liệu, mất thời gian đã chờ', 531, 740, 24, '#c3b190', 760);
      let k = 0;
      for (const [t, n] of Object.entries(v.nl)) { const r = t === 'Than' ? THAN : k < 4 ? SLOT(k++) : null; if (r) oDo(r, t, n, 66); }
    } else {                                                  // ---- bếp trống: tự bỏ nguyên liệu
      const ds = khoBalo(), tong = Math.max(1, Math.ceil(ds.length / PER)); if (trang >= tong) trang = tong - 1;
      for (let i = 0; i < PER; i++) {
        const o = ds[trang * PER + i]; if (!o) continue;
        const c = o[1] - daBo(o[0]); ctx.globalAlpha = c > 0 ? 1 : 0.4; oDo(CELL(i), o[0], 0, 70);
        chu('x' + c, CELL(i).x + CELL(i).w - 12, CELL(i).y + 22, 22, '#ffe9a8', 70, 'right'); ctx.globalAlpha = 1;
      }
      if (!ds.length) T('Balo trống', 531, 470, 34, '#8d7f66', 400);
      slots.forEach((s, i) => { if (s) oDo(SLOT(i), s.ten, s.n, 66); });
      if (than) oDo(THAN, 'Than', 0, 62); else T('Than', 1143, 703, 26, '#c98a4a', 95);
      nutDa(XOA, 'Bỏ ra hết', slots.some(Boolean) || than); nutDa(NAU, 'Nấu', than && slots.some(Boolean));
      if (!(baoT > 0)) {
        T('Balo ' + (trang + 1) + '/' + tong + ' · Chạm đồ để bỏ vào bếp', 531, 773, 23, '#e0cfa8', 530);
        T('Sai công thức: mất hết nguyên liệu', 531, 807, 21, '#c3b190', 530);
      }
    }
    // ---- hướng dẫn từng bước (nhiệm vụ nấu ăn, Thịt nướng = 1 Thịt + 1 Than): vòng sáng nhấp nháy chỉ đúng ô / nút + dòng chữ phía trên
    const hd = mode === 'nau' && window.NHIEMVU && NHIEMVU.goiYBep && NHIEMVU.goiYBep();
    if (hd) {
      let r = null, buoc = '';
      const vv = O()[tram.i];
      if (vv) { if (Date.now() >= vv.xong) { r = BTN; buoc = 'Bước 4/4: bấm Lấy đồ'; } else buoc = 'Đang nấu, chờ một chút rồi bấm Lấy đồ'; }
      else {
        const ds = khoBalo(), chiVao = ten => {
          const idx = ds.findIndex(o => o[0] === ten);
          if (idx < 0) return null;
          const pg = Math.floor(idx / PER);
          return pg !== trang ? NEXT : CELL(idx - pg * PER);
        };
        const sai = slots.some(o => o && (o.ten !== 'Thịt' || o.n > 1));
        if (sai) { r = XOA; buoc = 'Bỏ nhầm đồ: bấm Bỏ ra hết rồi làm lại'; }
        else if (!slots.some(Boolean)) {
          r = chiVao('Thịt'); buoc = r === NEXT ? 'Bước 1/4: bấm mũi tên sang trang để tìm Thịt' : r ? 'Bước 1/4: chạm Thịt trong Balo để bỏ vào bếp' : 'Balo chưa có Thịt: gặp lại Đầu bếp để nhận';
        } else if (!than) {
          r = chiVao('Than'); buoc = r === NEXT ? 'Bước 2/4: bấm mũi tên sang trang để tìm Than' : r ? 'Bước 2/4: chạm Than trong Balo (vào ô Than)' : 'Balo chưa có Than: gặp lại Đầu bếp để nhận';
        } else { r = NAU; buoc = 'Bước 3/4: bấm Nấu'; }
      }
      const bn = P(R(120, 132, 940, 188));
      ctx.fillStyle = 'rgba(20,10,4,0.78)'; ctx.fillRect(bn.x, bn.y, bn.w, bn.h);
      T(buoc, 530, 160, 28, '#ffe27a', 780);
      if (r) {
        const a = P(r), xung = 0.5 + 0.5 * Math.sin(Date.now() / 1000 * 5);
        ctx.save(); ctx.lineWidth = (3 + 2 * xung) * K + 1; ctx.strokeStyle = 'rgba(255,214,74,' + (0.65 + 0.35 * xung) + ')'; ctx.shadowColor = '#ffd24a'; ctx.shadowBlur = 14 * K;
        ctx.strokeRect(a.x - 3 * K, a.y - 3 * K, a.w + 6 * K, a.h + 6 * K); ctx.restore();
      }
    }
    if (baoT > 0) chu(bao, 531 - 24, 790 - 16, 28, '#ffe9a8', 530);
    ctx.restore();
  }
  window.BEP = { mo, moSo, dong, down, ve, dangMo: () => !!mode };
})();
