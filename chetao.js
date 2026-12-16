// ===== CHẾ TẠO / GIA CÔNG (16/12/2026, CHO-TIEU-NGUYEN-LIEU.md mục 0b): Thợ may gia công (làm ngay), Thợ rèn nung ở lò (mất thời gian, lò có lửa + khói khi đang nung).
// Lò đếm theo đồng hồ thật, đóng màn hình vẫn nung; nung xong cái nào tự vào Balo cái đó (đầy thì nằm chờ trong lò). Chưa có lưu game.
// game.js gọi: CHETAO.mo(tên NPC) / dong / down / up / ve / dangMo / co(tên NPC).
(function () {
  // [ra, {nguyên liệu: số}, giây nung mỗi cái (0 = làm ngay)]. Công thức dùng cho rèn / nấu / thuốc sau này thêm vào đây.
  const CT = {
    'Thợ may': [['Dây thừng', { 'Cỏ sợi': 3 }, 0], ['Vải', { 'Cỏ sợi': 8 }, 0], ['Da thuộc', { 'Da thú': 2 }, 0]],   // Vải 8 cỏ: số TẠM
    'Thợ rèn': [['Than', { 'Gỗ': 2 }, 5], ['Thỏi đồng', { 'Quặng đồng': 2, 'Than': 1 }, 8], ['Thỏi bạc', { 'Quặng bạc': 2, 'Than': 1 }, 8], ['Thỏi vàng', { 'Quặng vàng': 2, 'Than': 1 }, 8]],   // giây: TẠM
  };
  const TIEU_DE = { 'Thợ may': 'Thợ May - Gia Công', 'Thợ rèn': 'Lò Nung' };
  const GOP = { 'Gỗ': ['Gỗ', 'Cành khô', 'Cành băng'] };      // vật được tính chung 1 loại nguyên liệu (trừ theo thứ tự này)
  const THU_NL = { 'Thợ may': { 'Cỏ sợi': 30, 'Da thú': 10 }, 'Thợ rèn': { 'Gỗ': 20, 'Quặng đồng': 6, 'Quặng bạc': 6, 'Quặng vàng': 6 } };   // TẠM: nút nhận nguyên liệu thử, xóa khi duyệt

  const dem = ten => (GOP[ten] || [ten]).reduce((s, t) => s + BALO.tui.o.reduce((a, v) => a + (v && v.ten === t ? v.n : 0), 0), 0);
  function tru(ten, n) {
    for (const t of GOP[ten] || [ten]) for (let i = 0; i < BALO.tui.o.length && n > 0; i++) {
      const v = BALO.tui.o[i]; if (!v || v.ten !== t) continue;
      const k = Math.min(n, v.n); n -= k; if ((v.n -= k) <= 0) BALO.tui.o[i] = null;
    }
  }
  const toiDa = c => Math.min(...Object.entries(c[1]).map(([t, n]) => Math.floor(dem(t) / n)));

  let lo = null;                                              // mẻ đang nung: { ra, con: số cái chưa vào Balo, giay, moc: ms bắt đầu cái hiện tại }
  function chay() {                                           // đẩy mẻ nung đi tiếp + bật / tắt lửa lò
    if (lo) {
      const ms = lo.giay * 1000;
      while (lo.con > 0 && Date.now() - lo.moc >= ms) { if (!BALO.them(lo.ra)) break; lo.con--; lo.moc += ms; }
      if (lo.con <= 0) lo = null;
    }
    if (window.GAME && GAME.loRen) GAME.loRen(!!lo && Date.now() - lo.moc < lo.giay * 1000);   // nung xong mà Balo đầy thì tắt lửa
  }
  setInterval(chay, 500);

  let npc = null, bao = '', baoT = 0, truoc = 0, hp0 = 0, K = 1, X = 0, Y = 0;
  const anh = {};
  const nap = (k, f) => { const im = new Image(); im.onload = () => { anh[k] = im; }; im.src = 'assets/' + f; };
  nap('khung', 'ui/trang-bi-khung.png'); nap('nut', 'ui/balo-nut.png');
  const thongBao = t => { bao = t; baoT = 2; };
  function che(i, het) {
    const c = CT[npc][i], n = het ? toiDa(c) : Math.min(1, toiDa(c));
    if (n < 1) return thongBao('Thiếu nguyên liệu');
    if (c[2] && lo) return thongBao('Lò đang bận');
    if (!c[2] && !BALO.conCho(c[0])) return thongBao('Balo đầy');
    for (const [t, k] of Object.entries(c[1])) tru(t, k * n);
    if (c[2]) { lo = { ra: c[0], con: n, giay: c[2], moc: Date.now() }; chay(); }
    else { BALO.them(c[0], n); thongBao('+' + n + ' ' + c[0]); }
  }

  // ---- bố cục (px ảnh khung 1375x837)
  const DONG = { x: 1255, y: 40, w: 110, h: 110 }, THU_R = { x: 90, y: 715, w: 300, h: 70 };
  const HANG = i => ({ x: 90, y: 160 + i * 134, w: 1195, h: 126 });
  const NUT = (i, k) => ({ x: 900 + k * 190, y: 188 + i * 134, w: 175, h: 72 });
  const P = r => ({ x: X + r.x * K, y: Y + r.y * K, w: r.w * K, h: r.h * K });
  const trong = (p, r, le = 0) => { const a = P(r); return p.x >= a.x - le && p.x <= a.x + a.w + le && p.y >= a.y - le && p.y <= a.y + a.h + le; };

  const mo = ten => { if (!CT[ten]) return; npc = ten; bao = ''; baoT = 0; hp0 = window.GAME.pl.hp; };
  const dong = () => { npc = null; };
  function down(p) {
    if (!npc) return false;
    if (trong(p, DONG, 4)) dong();
    else if (trong(p, THU_R, 4)) { for (const [t, n] of Object.entries(THU_NL[npc])) BALO.them(t, n); thongBao('Đã nhận nguyên liệu thử'); }
    else for (let i = 0; i < CT[npc].length; i++) for (let k = 0; k < 2; k++) if (trong(p, NUT(i, k), 3)) che(i, k === 1);
    return true;
  }

  function ve(ctx, W, H) {
    const now = performance.now() / 1000, dt = Math.min(0.1, now - truoc); truoc = now;
    if (!npc) return;
    const pl = window.GAME.pl;
    if (pl.hp < hp0 - 0.01 || pl.hp <= 0) { dong(); return; }
    hp0 = pl.hp; baoT -= dt; chay();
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
    chu(TIEU_DE[npc], 687, 75, 40, '#ffe9a8', 330);
    CT[npc].forEach((c, i) => {
      const r = HANG(i), y = r.y + r.h / 2, max = toiDa(c), ban = c[2] && lo;
      hop(r, 'rgba(243,234,210,0.09)');
      hinh(c[0], r.x + 70, y, 100);
      chu(c[0], r.x + 140, y - 24, 32, '#ffe9a8', 220, 'left');
      chu('Đang có: ' + dem(c[0]) + (c[2] ? '  ·  ' + c[2] + 's' : ''), r.x + 140, y + 24, 24, '#c3b190', 220, 'left');
      Object.entries(c[1]).forEach(([t, n], j) => {
        const x = r.x + 420 + j * 200, co = dem(t);
        hinh(t, x, y, 76);
        chu(t, x + 45, y - 20, 22, '#c3b190', 145, 'left');
        chu(co + '/' + n, x + 45, y + 18, 30, co >= n ? '#9fe07a' : '#ff8a6a', 145, 'left');
      });
      nut(NUT(i, 0), c[2] ? 'Nung 1' : 'Làm 1', max > 0 && !ban);
      nut(NUT(i, 1), 'Tất cả' + (max > 1 ? ' ' + max : ''), max > 0 && !ban);
    });
    nut(THU_R, 'Nhận nguyên liệu thử', true);
    if (npc === 'Thợ rèn' && lo) {
      const con = lo.giay * 1000 - (Date.now() - lo.moc);
      chu(con > 0 ? 'Đang nung ' + lo.ra + ': còn ' + lo.con + ' cái (' + Math.ceil(con / 1000) + 's)' : 'Balo đầy, còn ' + lo.con + ' ' + lo.ra + ' trong lò', 840, 735, 30, '#ffb347', 700);
    }
    if (baoT > 0) chu(bao, 840, 780, 28, '#ffe9a8', 700);
    ctx.restore();
  }
  window.CHETAO = { mo, dong, down, ve, dangMo: () => !!npc, co: ten => !!CT[ten] };
})();
