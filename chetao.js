// ===== CHẾ TẠO / GIA CÔNG (16/12/2026, CHO-TIEU-NGUYEN-LIEU.md mục 0b): Thợ may + Thợ rèn, mỗi người 3 trạm (khung dệt / lò) trên map, làm việc có thời gian như ấp trứng.
// Đang làm: trên trạm hiện vòng tròn đếm giờ + icon vật (lò rèn có lửa + khói). Xong: lại gần trạm bấm Lấy đồ. Đồng hồ thật, đóng màn vẫn chạy. Chưa có lưu game.
// Ổ ấp trứng cũng dùng vòng đếm giờ này, xong thì bấm Nở ngay tại ổ.
// MỖI trạm là riêng (người dùng chốt 16/12): lại gần trạm nào có mũi tên chỉ trạm đó, bấm thì mở màn CỦA TRẠM ĐÓ (chọn công thức / đếm giờ / hủy / lấy đồ). NPC không liên quan.
// game.js gọi: CHETAO.datTram(ds) / mo(trạm) / dong / down / ve / veNgoai / dangMo / gan(x, y) / dangLam(trạm) / tuongTac(trạm).
(function () {
  // [ra, {nguyên liệu: số}, giây làm mỗi cái]. Công thức dùng cho rèn / nấu / thuốc sau này thêm vào đây.
  const CT = {
    'Thợ may': [['Dây thừng', { 'Cỏ sợi': 3 }, 5], ['Vải', { 'Cỏ sợi': 8 }, 10], ['Da thuộc', { 'Da thú': 2 }, 8]],   // Vải 8 cỏ + giây: TẠM
    'Thợ rèn': [['Than', { 'Gỗ': 2 }, 5], ['Thỏi đồng', { 'Quặng đồng': 2, 'Than': 1 }, 8], ['Thỏi bạc', { 'Quặng bạc': 2, 'Than': 1 }, 8], ['Thỏi vàng', { 'Quặng vàng': 2, 'Than': 1 }, 8], ['Khối dung nham', { 'Quặng dung nham': 2, 'Than': 1 }, 12]],   // giây: TẠM
    'Bàn mài': [['Kim cương mài', { 'Kim cương': 2 }, 10], ['Lục bảo mài', { 'Lục bảo': 2 }, 10], ['Hắc diệm mài', { 'Đá hắc diệm': 2 }, 12]],   // bàn mài cạnh Thợ rèn; số lượng + giây: TẠM
  };
  CT['Dược sư'] = THUOC.DS.map(d => [d.ten, d.nl, d.giay]);   // thuốc: màn riêng ở thuoc.js
  const TIEU_DE = { 'Thợ may': 'Khung Dệt', 'Thợ rèn': 'Lò Nung', 'Bàn mài': 'Bàn Mài', 'Đầu bếp': 'Bếp', 'Dược sư': 'Vạc Thuốc' };   // 'Đầu bếp' = bếp nấu: màn riêng ở bep.js (tự bỏ nguyên liệu, công thức ẩn), không có trong CT
  const GOP = { 'Gỗ': ['Gỗ', 'Cành khô', 'Cành băng'], 'Đá': ['Đá', 'Đá cuội'] };      // vật được tính chung 1 loại nguyên liệu (trừ theo thứ tự này)
  const THU_NL = { 'Thợ may': { 'Cỏ sợi': 30, 'Da thú': 10 }, 'Thợ rèn': { 'Gỗ': 20, 'Quặng đồng': 6, 'Quặng bạc': 6, 'Quặng vàng': 6, 'Quặng dung nham': 6 }, 'Bàn mài': { 'Kim cương': 6, 'Lục bảo': 6, 'Đá hắc diệm': 6 } };   // TẠM: nút nhận nguyên liệu thử, xóa khi duyệt

  const dem = ten => (GOP[ten] || [ten]).reduce((s, t) => s + BALO.tui.o.reduce((a, v) => a + (v && v.ten === t ? v.n : 0), 0), 0);
  function tru(ten, n, da) {                                  // trừ khỏi Balo, ghi vào da đúng những vật đã trừ (để trả lại khi hủy)
    for (const t of GOP[ten] || [ten]) for (let i = 0; i < BALO.tui.o.length && n > 0; i++) {
      const v = BALO.tui.o[i]; if (!v || v.ten !== t) continue;
      const k = Math.min(n, v.n); n -= k; da[t] = (da[t] || 0) + k; if ((v.n -= k) <= 0) BALO.tui.o[i] = null;
    }
  }
  const toiDa = c => Math.min(...Object.entries(c[1]).map(([t, n]) => Math.floor(dem(t) / n)));

  const O = { 'Thợ may': [null, null, null], 'Thợ rèn': [null, null, null], 'Bàn mài': [null, null, null], 'Đầu bếp': [null, null, null], 'Dược sư': [null, null, null] };   // mỗi trạm 1 mẻ: { ra, n: số cái, tong: ms, xong: mốc ms }
  let tram = [];                                              // trạm trên map (game.js): { npc, i, x, y: đáy giữa, h: cao ảnh }; npc = 'ap' là ổ ấp trứng
  const datTram = ds => { tram = ds; };
  function viec(t) {                                          // việc đang chạy ở 1 trạm: { ten, n, tong, con: ms còn lại } | null
    const s = t.npc === 'ap' ? window.APTRUNG && APTRUNG.o[t.i] : O[t.npc][t.i];
    if (s && s.ds) { let qua = Date.now() - (s.xong - s.tong), d = s.ds[0]; for (const x of s.ds) { d = x; if (qua < x.n * x.giay * 1000) break; qua -= x.n * x.giay * 1000; }
      return { ten: d.ra, n: d.n, tong: s.tong, con: Math.max(0, s.xong - Date.now()) }; }
    return s ? { ten: s.tr ? s.tr.vat : s.giau && Date.now() < s.xong ? '???' : s.ra, n: s.tr ? 1 : s.n, tong: s.tong, con: Math.max(0, s.xong - Date.now()) } : null;
  }
  function chay() {                                           // bật / tắt lửa từng lò rèn
    let doi = false;
    for (const t of tram) if (t.npc === 'Thợ rèn' || t.npc === 'Đầu bếp' || t.npc === 'Dược sư') { const v = viec(t), c = !!v && v.con > 0; if (c !== !!t.chay) { t.chay = c; doi = true; } }
    if (doi && window.GAME && GAME.loDoi) GAME.loDoi();
  }
  setInterval(chay, 300);
  function xongCua(s) {                                       // hàng chờ (s.ds): số cái ĐÃ làm xong của từng món
    let qua = Date.now() - (s.xong - s.tong); const het = Date.now() >= s.xong;
    return s.ds.map(d => { const m = d.giay * 1000, k = het ? d.n : Math.max(0, Math.min(d.n, Math.floor(qua / m))); qua -= d.n * m; return k; });
  }
  const san = s => s && s.ds ? xongCua(s).reduce((a, k, j) => a + k - (s.ds[j].lay || 0), 0) : 0;   // số cái xong chưa nhận
  function nhan(ten, i) {                                     // nhận các cái đã xong, phần còn lại làm tiếp
    const s = O[ten][i]; if (!s || !s.ds) return;
    const txt = [];
    xongCua(s).forEach((k, j) => {
      const d = s.ds[j], m = k - (d.lay || 0); if (m <= 0) return;
      if (!BALO.them(d.ra, m)) return thongBao('Balo đầy');
      d.lay = k; txt.push('+' + m + ' ' + d.ra);
      for (const [t, c] of Object.entries(d.nl)) {            // bỏ nguyên liệu đã dùng khỏi phần được trả lại khi hủy
        let can = c * m;
        for (const x of GOP[t] || [t]) { const tru_ = Math.min(can, s.nl[x] || 0); can -= tru_; if (tru_ && !(s.nl[x] -= tru_)) delete s.nl[x]; }
      }
    });
    if (txt.length) thongBao(txt.join(', '));
    if (s.ds.every(d => (d.lay || 0) >= d.n)) { O[ten][i] = null; chay(); }
  }
  function lay(ten, i) {                                      // lấy đồ đã xong vào Balo
    const s = O[ten][i]; if (!s || Date.now() < s.xong) return false;
    const ra = (s.ds || [s]).map(d => ({ ra: d.ra, n: d.n - (d.lay || 0) })).filter(d => d.n > 0), o = BALO.tui.o;                    // mẻ lò nung có thể ra nhiều loại: đủ chỗ cho tất cả mới lấy
    if (ra.filter(d => !o.some(v => v && v.ten === d.ra)).length > o.slice(0, BALO.tui.mo).filter(v => !v).length) { thongBao('Balo đầy'); return false; }
    for (const d of ra) BALO.them(d.ra, d.n);
    O[ten][i] = null; thongBao(ra.map(d => '+' + d.n + ' ' + d.ra).join(', '));
    if (ten === 'Đầu bếp' && window.MONAN) MONAN.daLay(s);   // nấu ĐÚNG lần đầu: lưu công thức vào Sổ của Đầu bếp
    return true;
  }
  let chacO = -1, chacT = 0;                                  // hủy mẻ: chạm 2 lần
  function huy(ten, i) {                                      // hủy mẻ đang làm: trả đủ nguyên liệu, mất thời gian đã chờ
    const s = O[ten][i]; if (!s || Date.now() >= s.xong) return;
    if (chacO !== i || chacT <= 0) { chacO = i; chacT = 3; return; }
    nhan(ten, i); if (!O[ten][i]) return;                      // cái đã xong thì nhận, chỉ trả nguyên liệu phần chưa làm
    const o = BALO.tui.o, moi = Object.keys(s.nl).filter(t => !o.some(v => v && v.ten === t)).length;
    if (moi > o.slice(0, BALO.tui.mo).filter(v => !v).length) return thongBao('Balo đầy, chưa hủy được');
    for (const [t, n] of Object.entries(s.nl)) BALO.them(t, n);
    O[ten][i] = null; chacO = -1; thongBao('Đã hủy, trả lại nguyên liệu'); chay();
  }
  const gio = ms => { const s = Math.ceil(ms / 1000), h = Math.floor(s / 3600), p = Math.floor(s / 60) % 60; return (h ? h + ':' + String(p).padStart(2, '0') : p) + ':' + String(s % 60).padStart(2, '0'); };

  // ---- ngoài map
  function gan(x, y) {                                        // trạm tương tác được gần nhất
    let best = null, d0 = 90;
    for (const t of tram) { const d = Math.hypot(t.x - x, (t.y - y) * 1.2); if (d < d0) { d0 = d; best = t; } }
    return best;
  }
  function nhanTram(t) { const v = viec(t); if (t.npc === 'ap') return v && v.con <= 0 ? 'Nở' : 'Ấp trứng'; return v && v.con <= 0 ? 'Lấy đồ' : t.npc === 'Bàn mài' ? 'Mài' : t.npc === 'Thợ rèn' ? 'Nung' : t.npc === 'Đầu bếp' ? 'Nấu' : t.npc === 'Dược sư' ? 'Chế' : 'Gia công'; }
  function tuongTac(t) {                                      // trả về 'ap' nếu game cần mở màn ấp trứng
    if (t.npc === 'ap') return 'ap';
    const v = viec(t);
    if (v && v.con <= 0) { const s = O[t.npc][t.i], txt = (s.ds || [s]).filter(d => d.n > (d.lay || 0)).map(d => '+' + (d.n - (d.lay || 0)) + ' ' + d.ra).join(', ');
      if (lay(t.npc, t.i)) window.GAME.chuNoi(t.x, t.y - t.h - 40, txt, '#9fe07a'); else window.GAME.chuNoi(t.x, t.y - t.h - 40, 'Balo đầy', '#ff8a6a'); }
    else mo(t);
    return '';
  }
  function veNgoai(ctx) {                                     // vòng đếm giờ + icon vật trên từng trạm đang làm
    for (const t of tram) {
      const v = viec(t); if (!v) continue;
      const xong = v.con <= 0, x = t.x, y = t.y - t.h - 30 + (xong ? Math.sin(performance.now() / 180) * 3 : 0), R = 24;
      ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.beginPath(); ctx.arc(x, y, R, 0, Math.PI * 2); ctx.fillStyle = 'rgba(25,16,10,0.85)'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = '#140a06'; ctx.stroke();
      ctx.beginPath(); ctx.arc(x, y, R, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (xong ? 1 : 1 - v.con / v.tong)); ctx.lineWidth = 4; ctx.strokeStyle = xong ? '#9fe07a' : '#ffb347'; ctx.stroke();
      if (t.npc === 'Bàn mài' && !xong) {                     // đang mài: tia lửa nhỏ bắn ra từ đá mài
        ctx.strokeStyle = '#ffd86a'; ctx.lineWidth = 2;
        for (let k = 0; k < 6; k++) { const u = (performance.now() / 380 + k / 6) % 1, g = -2.6 + (k % 3) * 0.35, sx = t.x + 8 + Math.cos(g) * u * 34, sy = t.y - t.h * 0.62 + Math.sin(g) * u * 26 + u * u * 22; ctx.globalAlpha = 1 - u; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx - Math.cos(g) * 6, sy - Math.sin(g) * 5); ctx.stroke(); }
        ctx.globalAlpha = 1;
      }
      const a = BALO.anhVat(v.ten); if (a) ctx.drawImage(a, x - 18, y - 18, 36, 36);
      ctx.font = 'bold 13px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineWidth = 3; ctx.strokeStyle = '#140a06';
      const chu = (s, cx, cy, mau) => { ctx.strokeText(s, cx, cy); ctx.fillStyle = mau; ctx.fillText(s, cx, cy); };
      chu(xong ? 'Xong!' : gio(v.con), x, y + R + 11, xong ? '#9fe07a' : '#f3ead2');
      if (v.n > 1) chu('x' + v.n, x + R, y + 12, '#ffe9a8');
      ctx.restore();
    }
  }

  let npc = null, vt = 0, bao = '', baoT = 0, truoc = 0, hp0 = 0, K = 1, X = 0, Y = 0;
  const anh = {};
  const nap = (k, f) => { const im = new Image(); im.onload = () => { anh[k] = im; }; im.src = 'assets/' + f; };
  nap('khung', 'ui/trang-bi-khung.png'); nap('nut', 'ui/balo-nut.png');
  const thongBao = t => { bao = t; baoT = 2; };
  function che(i, het) {
    const c = CT[npc][i], n = het ? toiDa(c) : Math.min(1, toiDa(c));
    if (n < 1) return thongBao('Thiếu nguyên liệu');
    const j = vt;
    if (O[npc][j]) return thongBao('Đang bận');
    const nl = {}; for (const [t, k] of Object.entries(c[1])) tru(t, k * n, nl);
    const tong = c[2] * n * 1000; O[npc][j] = { ra: c[0], n, nl, tong, xong: Date.now() + tong }; chay();
  }

  // ---- bố cục (px ảnh khung 1375x837)
  const DONG = { x: 1255, y: 40, w: 110, h: 110 }, THU_R = { x: 90, y: 715, w: 270, h: 70 };
  const BTN = { x: 340, y: 600, w: 255, h: 85 };               // nút Lấy đồ / Hủy khi trạm đang bận
  const BUOC = () => Math.min(134, 540 / CT[npc].length);     // 5 công thức thì hàng thấp lại
  const HANG = i => ({ x: 90, y: 155 + i * BUOC(), w: 1195, h: BUOC() - 8 });
  const NUT = (i, k) => ({ x: 900 + k * 190, y: 155 + i * BUOC() + (BUOC() - 80) / 2, w: 175, h: 72 });
  const P = r => ({ x: X + r.x * K, y: Y + r.y * K, w: r.w * K, h: r.h * K });
  const trong = (p, r, le = 0) => { const a = P(r); return p.x >= a.x - le && p.x <= a.x + a.w + le && p.y >= a.y - le && p.y <= a.y + a.h + le; };

  const mo = t => { if (t && t.npc === 'Dược sư') { THUOC.mo(t); return; } if (t && t.npc === 'Thợ may') { if (window.KHUNGDET) KHUNGDET.mo(t); return; } if (t && t.npc === 'Thợ rèn') { if (window.LONUNG) LONUNG.mo(t); return; } if (t && t.npc === 'Đầu bếp') { if (window.BEP) BEP.mo(t); return; } if (!t || !CT[t.npc]) return; npc = t.npc; vt = t.i; bao = ''; baoT = 0; chacO = -1; hp0 = window.GAME.pl.hp + (window.GAME.pl.doiMat || 0); };
  const dong = () => { npc = null; THUOC.dong(); if (window.BEP) BEP.dong(); if (window.LONUNG) LONUNG.dong(); if (window.KHUNGDET) KHUNGDET.dong(); };
  function down(p) {
    if (THUOC.dangMo()) return THUOC.down(p);
    if (window.BEP && BEP.dangMo()) return BEP.down(p);
    if (window.LONUNG && LONUNG.dangMo()) return LONUNG.down(p);
    if (window.KHUNGDET && KHUNGDET.dangMo()) return KHUNGDET.down(p);
    if (!npc) return false;
    const v = O[npc][vt];
    if (trong(p, DONG, 4)) dong();
    else if (trong(p, THU_R, 4)) { for (const [t, n] of Object.entries(THU_NL[npc])) BALO.them(t, n); thongBao('Đã nhận nguyên liệu thử'); }
    else if (v) { if (trong(p, BTN, 4)) { if (Date.now() >= v.xong) lay(npc, vt); else huy(npc, vt); } }
    else for (let i = 0; i < CT[npc].length; i++) for (let k = 0; k < 2; k++) if (trong(p, NUT(i, k), 3)) che(i, k === 1);
    return true;
  }

  function ve(ctx, W, H) {
    const now = performance.now() / 1000, dt = Math.min(0.1, now - truoc); truoc = now;
    chacT -= dt;
    if (THUOC.dangMo()) { THUOC.ve(ctx, W, H, dt); return; }
    if (window.BEP && BEP.dangMo()) { BEP.ve(ctx, W, H, dt); return; }
    if (window.LONUNG && LONUNG.dangMo()) { LONUNG.ve(ctx, W, H, dt); return; }
    if (window.KHUNGDET && KHUNGDET.dangMo()) { KHUNGDET.ve(ctx, W, H, dt); return; }
    if (!npc) return;
    const pl = window.GAME.pl;
    if (pl.hp + (pl.doiMat || 0) < hp0 - 0.01 || pl.hp <= 0) { dong(); return; }
    hp0 = pl.hp + (pl.doiMat || 0); baoT -= dt; chay();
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
    chu(TIEU_DE[npc] + ' ' + (vt + 1), 687, 75, 40, '#ffe9a8', 330);
    const v = O[npc][vt];
    if (v) {                                                  // trạm này đang làm / đã xong
      const con = Math.max(0, v.xong - Date.now()), xong = con <= 0;
      hinh(v.ra, 467, 285, 200);
      chu(v.ra + (v.n > 1 ? ' x' + v.n : ''), 467, 440, 40, '#ffe9a8', 700);
      chu(xong ? 'Xong rồi!' : gio(con), 467, 495, 44, xong ? '#9fe07a' : '#ffb347', 500);
      hop({ x: 217, y: 535, w: 500, h: 20 }, '#140a06'); hop({ x: 220, y: 538, w: Math.max(2, 494 * (xong ? 1 : 1 - con / v.tong)), h: 14 }, xong ? '#9fe07a' : '#d99a3d');
      const chac = !xong && chacO === vt && chacT > 0;
      nut(BTN, xong ? 'Lấy đồ' : chac ? 'Chắc chứ?' : 'Hủy', true);
      if (!xong) chu('Hủy: trả đủ nguyên liệu, mất thời gian đã chờ', 467, 710, 22, '#c3b190', 740);
      chu('Đã bỏ vào', 1103, 170, 30, '#ffe9a8', 370);       // nửa phải: nguyên liệu của mẻ này
      Object.entries(v.nl).forEach(([t, n], k) => {
        const r = { x: 915, y: 200 + k * 111, w: 376, h: 103 };
        hop(r, 'rgba(243,234,210,0.09)'); hinh(t, r.x + 55, r.y + 52, 90);
        chu(t, r.x + 110, r.y + 36, 26, '#f3ead2', 255, 'left'); chu('x' + n, r.x + 110, r.y + 72, 28, '#ffe9a8', 255, 'left');
      });
    } else CT[npc].forEach((c, i) => {
      const r = HANG(i), y = r.y + r.h / 2, max = toiDa(c);
      hop(r, 'rgba(243,234,210,0.09)');
      hinh(c[0], r.x + 70, y, Math.min(100, r.h - 8));
      chu(c[0], r.x + 140, y - 21, 32, '#ffe9a8', 220, 'left');
      chu('Đang có: ' + dem(c[0]) + '  ·  ' + c[2] + 's', r.x + 140, y + 21, 24, '#c3b190', 220, 'left');
      Object.entries(c[1]).forEach(([t, n], j) => {
        const x = r.x + 420 + j * 200, co = dem(t);
        hinh(t, x, y, Math.min(76, r.h - 14));
        chu(t, x + 45, y - 20, 22, '#c3b190', 145, 'left');
        chu(co + '/' + n, x + 45, y + 18, 30, co >= n ? '#9fe07a' : '#ff8a6a', 145, 'left');
      });
      nut(NUT(i, 0), npc === 'Thợ rèn' ? 'Nung 1' : npc === 'Bàn mài' ? 'Mài 1' : 'Làm 1', max > 0);
      nut(NUT(i, 1), 'Tất cả' + (max > 1 ? ' ' + max : ''), max > 0);
    });
    nut(THU_R, 'Nhận nguyên liệu thử', true);
    if (baoT > 0) chu(bao, 687, 805, 28, '#ffe9a8', 700);
    ctx.restore();
  }
  window.CHETAO = { nhan, san, xongCua, thu: n => THU_NL[n], gop: GOP, gio, moSo: () => window.BEP && BEP.moSo(), lay, huy, chay, tru, dangChac: i => chacO === i && chacT > 0, ct: CT, tieuDe: TIEU_DE, dem, tru, datTram, mo, dong, down, ve, veNgoai, gan, nhanTram, tuongTac, dangMo: () => !!npc || THUOC.dangMo() || !!(window.BEP && BEP.dangMo()) || !!(window.LONUNG && LONUNG.dangMo()) || !!(window.KHUNGDET && KHUNGDET.dangMo()), dangLam: t => !!viec(t), tram: () => tram, o: O };
})();
