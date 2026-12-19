// ===== GACHA THÚ CƯỠI (17/12/2026, người dùng chốt): mở ở NPC Chủ trại thú cưỡi. 3 vòng quay riêng, trúng con đã có thì hoàn 1/3 giá vòng đó.
// Màn NPC: trái = thú đã có, phải = con đang xem + nút Chọn cưỡi. QUAY nằm ở 3 MÁY ngoài quảng trường (cuối file, người dùng chốt 17/12). Chưa lưu game. Thú sự kiện không nằm trong vòng quay.
(function () {
  const FW = 1375, FH = 837, anh = {};
  const nap = (k, f) => { const im = new Image(); im.onload = () => { anh[k] = im; }; im.src = 'assets/ui/' + f + '.png'; };
  nap('khung', 'trang-bi-khung'); nap('be', 'trang-bi-be'); nap('o', 'trang-bi-o-thuong'); nap('chon', 'trang-bi-o-chon'); nap('nut', 'balo-nut'); nap('chan', 'menu-thu-cuoi');
  const BAC = { thuong: ['Thường', '#efe6cf'], vip: ['VIP', '#7fbdf0'], sieuvip: ['Siêu VIP', '#ff7ad9'], event: ['Sự kiện', '#9fe07a'] };
  const bacCua = id => id.slice(id.lastIndexOf('-') + 1);
  const VONG = [{ bac: 'thuong', gia: 30, len: 'vip', tl: 0.03 }, { bac: 'vip', gia: 150, len: 'sieuvip', tl: 0.02 }, { bac: 'sieuvip', gia: 500, tl: 0 }];
  // BUFF PHỤ THÚ CƯỠI (17/12/2026, người dùng chốt): thú đang Chọn cưỡi cộng chỉ số, không cần đang cưỡi. mau / cong / thu = % chỉ số nhân vật; crit = cộng vào tỉ lệ chí mạng; ne = tỉ lệ né đòn (tối đa 50%); xg = bỏ qua % Thủ của địch (tối đa 60%).
  const BUFF = {
    'ngua-thuong': { mau: 0.03 }, 'bao-thuong': { ne: 0.05 }, 'ho-rang-kiem-thuong': { xg: 0.05 }, 'soi-thuong': { cong: 0.04 }, 'huu-sung-tam-thuong': { ne: 0.04 },
    'heo-rung-thuong': { mau: 0.04 }, 'lac-da-thuong': { mau: 0.05 }, 'gau-khong-lo-thuong': { mau: 0.06 }, 'rhino-thuong': { thu: 0.06 }, 'trike-thuong': { thu: 0.05 },
    'bao-tuyet-bang-gia-vip': { ne: 0.10, crit: 0.09 }, 'ho-bao-to-vip': { cong: 0.10, ne: 0.08 }, 'ky-lan-sam-set-vip': { xg: 0.10, cong: 0.09 }, 'magma-lion-vip': { cong: 0.11, crit: 0.08 },
    'soi-lua-dia-nguc-vip': { cong: 0.10, crit: 0.10 }, 'manticore-vip': { xg: 0.11, crit: 0.09 }, 'venom-megalania-vip': { xg: 0.09, mau: 0.09 }, 'magmasaur-vip': { thu: 0.12, mau: 0.10 },
    'void-cosmic-dragon-sieuvip': { cong: 0.18, mau: 0.18, xg: 0.15 }, 'void-abyssal-griffin-sieuvip': { ne: 0.18, crit: 0.16, cong: 0.16 }, 'void-rift-wolf-beast-sieuvip': { crit: 0.18, cong: 0.17, ne: 0.16 },
    'void-devourer-wyrm-beast-sieuvip': { mau: 0.20, cong: 0.17, xg: 0.16 }, 'void-ocular-behemoth-sieuvip': { thu: 0.20, mau: 0.20, ne: 0.15 },
    'lan-su-tet-event': { mau: 0.10, thu: 0.10 }, 'tuan-loc-giangsinh-event': { ne: 0.10, mau: 0.10 }
  };
  const BUFF_TEN = { mau: 'Máu', cong: 'Công', thu: 'Thủ', crit: 'Chí mạng', ne: 'Né tránh', xg: 'Xuyên giáp' };
  const buff = id => BUFF[id] || {};
  const moTaBuff = id => Object.entries(buff(id)).map(([k, v]) => BUFF_TEN[k] + ' +' + Math.round(v * 100) + '%');
  const co = [];                                              // thú đã có (17/12: không còn thú ban đầu, quay gacha mới có)
  const ds = () => window.THUCUOI_DS, thu = id => ds().find(m => m.id === id);
  const DONG = { x: 1255, y: 40, w: 110, h: 110 };
  const DS = { x: 100, y: 145, w: 728, h: 444 }, COT = 5, O = 136, BUOC = 148;
  const NUT_DUNG = { x: 908, y: 668, w: 390, h: 88 };
  let dangMo = false, K = 1, X = 0, Y = 0, hp0 = 0, cuon = 0, tay = null, chon = null;

  const hinhThu = {};                                         // ảnh đứng của từng con, chỉ nạp khi cần hiện
  function anhThu(id) {
    if (hinhThu[id]) return hinhThu[id];
    const a = hinhThu[id] = { im: new Image(), f: null }; a.im.src = 'assets/thu-cuoi/' + id + '.webp';
    fetch('assets/thu-cuoi/' + id + '.json').then(r => r.json()).then(j => { a.f = j.rows.dung[0]; }).catch(() => { delete hinhThu[id]; });
    return a;
  }
  function quay(v) {
    if (!TIEN.tru('amber', v.gia)) return null;
    const bac = v.len && Math.random() < v.tl ? v.len : v.bac, nhom = ds().filter(m => bacCua(m.id) === bac);
    const id = nhom[Math.floor(Math.random() * nhom.length)].id, trung = co.includes(id), hoan = trung ? Math.floor(v.gia / 3) : 0;
    if (trung) TIEN.them('amber', hoan); else co.push(id);
    chon = id; return { id, trung, hoan };
  }
  const trong = (p, r, le = 0) => { const x = X + r.x * K, y = Y + r.y * K; return p.x >= x - le && p.x <= x + r.w * K + le && p.y >= y - le && p.y <= y + r.h * K + le; };
  const cuonMax = () => Math.max(0, Math.ceil(co.length / COT) * BUOC - DS.h);
  const datCuon = c => { cuon = Math.max(0, Math.min(cuonMax(), c)); };
  function mo() { dangMo = true; cuon = 0; tay = null; chon = window.GAME.pl.thuCuoi || co[0]; hp0 = window.GAME.pl.hp + (window.GAME.pl.doiMat || 0); }
  function dong() { dangMo = false; tay = null; }
  function down(p, id) {
    if (!dangMo) return false;
    if (trong(p, DONG, 4)) { dong(); return true; }
    else if (trong(p, NUT_DUNG)) { if (chon) { if (chon === window.GAME.pl.thuCuoi) window.doiThuCuoi(null); else { window.doiThuCuoi(chon); if (window.NHIEMVU) NHIEMVU.bao('chon', 'thu'); } } }   // nút Trang Bị / Tháo (nhiệm vụ D3 chỉ tính khi Trang Bị)
    else if (trong(p, DS)) tay = { id, x: p.x, y: p.y, goc: cuon, keo: false };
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
      if (c >= 0 && c < COT && co[h * COT + c]) chon = co[h * COT + c];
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
    const chu = (t, x, y, coChu, mau = '#f3ead2', rong = 330, canh = 'center') => {
      ctx.textAlign = canh; ctx.font = 'bold ' + Math.max(8, Math.round(coChu * K)) + 'px Tiny5, sans-serif'; ctx.lineWidth = 3; ctx.strokeStyle = '#140a06';
      ctx.strokeText(t, X + x * K, Y + y * K, rong * K); ctx.fillStyle = mau; ctx.fillText(t, X + x * K, Y + y * K, rong * K);
    };
    const hinh = (img, x, y, w, h) => { if (img) ctx.drawImage(img, X + x * K, Y + y * K, w * K, h * K); };
    const veThu = (id, cx, day, rong, cao) => {
      const a = anhThu(id), f = a.f; if (!f || !a.im.complete || !a.im.naturalWidth) return;
      const s = Math.min(rong / f[2], cao / f[3]);
      ctx.drawImage(a.im, f[0], f[1], f[2], f[3], X + (cx - f[2] * s / 2) * K, Y + (day - f[3] * s) * K, f[2] * s * K, f[3] * s * K);
    };
    chu('Trại Thú Cưỡi', 687, 75, 44, '#ffe9a8', 360);
    ctx.save(); ctx.beginPath(); ctx.rect(X + DS.x * K, Y + DS.y * K, DS.w * K, DS.h * K); ctx.clip();
    co.forEach((id, i) => {
      const x = DS.x + (i % COT) * BUOC, y = DS.y + Math.floor(i / COT) * BUOC - cuon;
      if (y > DS.y + DS.h || y + O < DS.y) return;
      hinh(id === chon ? anh.chon : anh.o, x, y, O, O);
      veThu(id, x + O / 2, y + O - 12, O - 16, O - 30);
      chu(BAC[bacCua(id)][0], x + O / 2, y + O - 20, 24, BAC[bacCua(id)][1], O - 16);
      if (id === pl.thuCuoi) hinh(anh.chan, x + O - 52, y + 6, 46, 46);
    });
    ctx.restore();
    chu('Amber đang có: ' + TIEN.vi.amber, 464, 628, 30, '#ffc24a', 700);
    chu('Quay thú ở 3 máy ngoài quảng trường', 464, 690, 30, '#f3ead2', 700);
    chu(VONG.map(v => BAC[v.bac][0] + ' ' + v.gia).join('  ·  ') + ' Amber', 464, 735, 26, '#ffc24a', 700);
    if (anh.be) { const w = 360; hinh(anh.be, 923, 300, w, w * anh.be.height / anh.be.width); }
    const m = thu(chon);
    if (!m) chu('Chưa có thú cưỡi nào', 1103, 480, 32, '#ffe9a8', 360);
    if (m) {
      veThu(chon, 1103, 395, 340, 235);
      chu(m.ten, 1103, 458, 30, '#ffffff', 370);
      chu(BAC[bacCua(chon)][0], 1103, 497, 34, BAC[bacCua(chon)][1], 360);
      chu('Tốc chạy +' + Math.round(m.toc * 100) + '%', 1103, 535, 28, '#9fe07a', 360);
      moTaBuff(chon).forEach((t, i) => chu(t, 1103, 574 + i * 30, 25, '#ffd27a', 360));
      hinh(anh.nut, NUT_DUNG.x, NUT_DUNG.y, NUT_DUNG.w, NUT_DUNG.h);
      chu(chon === pl.thuCuoi ? 'Tháo' : 'Trang Bị', 1103, NUT_DUNG.y + 45, 32, chon === pl.thuCuoi ? '#ff9a7a' : '#ffe9a8', 280);
    }
    // ---- hướng dẫn (nhiệm vụ D3 Thú cưỡi đầu tiên): dòng chữ phía trên danh sách + vòng sáng nhấp nháy quanh nút Trang Bị
    const hd = window.NHIEMVU && NHIEMVU.goiYChon && NHIEMVU.goiYChon();
    if (hd) {
      const ba = { x: X + 100 * K, y: Y + 98 * K, w: 728 * K, h: 44 * K };
      ctx.fillStyle = 'rgba(20,10,4,0.78)'; ctx.fillRect(ba.x, ba.y, ba.w, ba.h);
      chu(m ? 'Bấm nút Trang Bị bên phải' : 'Chưa có thú: quay máy Thường ngoài quảng trường', 464, 121, 26, '#ffe27a', 700);
      if (m) {
        const xung = 0.5 + 0.5 * Math.sin(Date.now() / 1000 * 5);
        ctx.save(); ctx.lineWidth = (3 + 2 * xung) * K + 1; ctx.strokeStyle = 'rgba(255,214,74,' + (0.65 + 0.35 * xung) + ')'; ctx.shadowColor = '#ffd24a'; ctx.shadowBlur = 14 * K;
        ctx.strokeRect(X + (NUT_DUNG.x - 3) * K, Y + (NUT_DUNG.y - 3) * K, (NUT_DUNG.w + 6) * K, (NUT_DUNG.h + 6) * K); ctx.restore();
      }
    }
    ctx.restore();
  }
  // ===== 3 MÁY QUAY NGOÀI QUẢNG TRƯỜNG (17/12/2026, người dùng chốt): lại gần máy nào bấm Quay máy đó, bấm 2 lần mới quay.
  // Diễn biến: cầu đảo trong lồng -> 1 cầu tụt xuống máng -> rơi ra đất, nảy 2 lần -> rung, nứt dần (hình thú trong ô sáng lộ ra) -> vỡ, thú hiện ra.
  // Ảnh máy + cầu: assets/map/quang-truong/gacha/ (cắt từ ảnh AI). game.js gọi: datAnh, veMay(ctx, i, x, y, w, h) trong vòng vẽ vật, quayMay(i), nhan(i).
  const GEO = [                                                       // lồng tròn (cx, cy, bán kính) + máng (mx, my) theo tỉ lệ ảnh máy
    { cx: 0.500, cy: 0.350, rx: 0.260, ry: 0.197, mx: 0.496, my: 0.797 },
    { cx: 0.492, cy: 0.366, rx: 0.261, ry: 0.194, mx: 0.492, my: 0.814 },
    { cx: 0.494, cy: 0.382, rx: 0.260, ry: 0.186, mx: 0.491, my: 0.819 }];
  const T_QUAY = 2400, T_TUT = 700, T_ROI = 1300, T_NUT = 1900, T_NO = 500;
  const T1 = T_QUAY, T2 = T1 + T_TUT, T3 = T2 + T_ROI, T4 = T3 + T_NUT, T5 = T4 + T_NO;   // sau T5: màn khoe thú phóng to (veNo), chạm để đóng
  const may = [0, 1, 2].map(() => ({ t0: 0, kq: null })), tamAnh = { may: [], cau: [] };
  let chacMay = -1, chacMayT = 0;
  const datAnh = o => { tamAnh.may = o.may; tamAnh.cau = o.cau; };
  const gl = (a, b, u) => a + (b - a) * u, kep = (u, a = 0, b = 1) => Math.max(a, Math.min(b, u)), maMay = [0.9, 0.35, 0.7];
  const rnd = k => { const v = Math.sin(k * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
  const NCAU = 7;
  const NUT_MAU = ['#efe6cf', '#7fbdf0', '#ff7ad9'];
  const vetNut = [0, 1, 2].map(i => Array.from({ length: 7 }, (_, j) => {                 // 7 vết nứt, mỗi vết 3 đoạn gấp khúc (đơn vị = đường kính cầu)
    let a = j / 7 * Math.PI * 2 + rnd(i * 10 + j) * 0.6, x = 0, y = 0; const pts = [[0, 0]];
    for (let k = 0; k < 3; k++) { a += (rnd(i * 100 + j * 7 + k) - 0.5) * 1.1; x += Math.cos(a) * 0.17; y += Math.sin(a) * 0.17; pts.push([x, y]); }
    return pts;
  }));
  function nhan(i) {                                                   // chữ trên nút tương tác khi đứng cạnh máy
    if (may[i].t0) return '...';
    return chacMay === i && performance.now() < chacMayT ? 'Chắc chứ?' : 'Quay ' + VONG[i].gia;
  }
  function quayMay(i) {
    const m = may[i], now = performance.now(), G = window.GAME, ty = m.x !== undefined ? m.x : G.pl.x, tz = m.y !== undefined ? m.y : G.pl.y;
    if (m.t0) return;
    const v = VONG[i];
    if (TIEN.vi.amber < v.gia) { G.chuNoi(ty, tz - 210, 'Không đủ Amber', '#ff8a6a'); chacMay = -1; return; }
    if (chacMay !== i || now > chacMayT) { chacMay = i; chacMayT = now + 3000; G.chuNoi(ty, tz - 210, v.gia + ' Amber: bấm lại để quay', '#ffe9a8'); return; }
    chacMay = -1;
    const kq = quay(v); if (!kq) return;
    m.kq = kq; m.t0 = now;
    if (v.bac === 'thuong' && window.NHIEMVU) NHIEMVU.bao('quay', 'thuong');   // nhiệm vụ D3: quay máy Thường
  }
  function veCau(ctx, i, cx, cy, d, goc, hinh, mo) {                   // 1 cầu; hinh = id thú hiện trong ô sáng ('?' nếu không hỗ trợ lọc màu); mo 0..1 = độ lộ màu thật
    const im = tamAnh.cau[i]; if (!im) return;
    const h = d * im.height / im.width;
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(goc); ctx.drawImage(im, -d / 2, -h / 2, d, h);
    if (hinh) {
      const r = d * 0.27, a = anhThu(hinh), f = a.f;
      ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.clip();
      if (f && a.im.complete && a.im.naturalWidth && 'filter' in ctx) {
        const s = Math.min(2.1 * r / f[2], 2.1 * r / f[3]), dx = -f[2] * s / 2, dy = -f[3] * s / 2;
        ctx.filter = 'brightness(0.12)'; ctx.drawImage(a.im, f[0], f[1], f[2], f[3], dx, dy, f[2] * s, f[3] * s); ctx.filter = 'none';
        if (mo > 0) { ctx.globalAlpha = mo; ctx.drawImage(a.im, f[0], f[1], f[2], f[3], dx, dy, f[2] * s, f[3] * s); }
      } else { ctx.fillStyle = '#5a4630'; ctx.font = 'bold ' + Math.round(d * 0.4) + 'px Tiny5, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('?', 0, 1); }
    }
    ctx.restore();
  }
  function veMay(ctx, i, x, y, w, h) {
    const m = may[i], g = GEO[i], now = performance.now(); m.x = x; m.y = y;
    const t = m.t0 ? now - m.t0 : -1;
    const cx = x - w / 2 + g.cx * w, cy = y - h + g.cy * h, rc = Math.min(g.rx * w, g.ry * h) * 0.97, rb = rc * 0.27, d = rb * 2;
    const mx = x - w / 2 + g.mx * w, my = y - h + g.my * h, yDat = y + 14, D = w * 0.36;
    // 1. cầu trong lồng: nằm đống dưới đáy, đảo xoáy khi quay
    let xoay = t < 0 ? 0 : t < 300 ? t / 300 : t < T1 ? 1 : t < T1 + 500 ? 1 - (t - T1) / 500 : 0;
    ctx.save(); ctx.beginPath(); ctx.ellipse(cx, cy, rc, rc, 0, 0, Math.PI * 2); ctx.clip();
    for (let k = 0; k < NCAU; k++) {
      const re = [cx + (k - 3) * rb * 1.45, cy + rc * 0.66 - (k % 2) * rb * 1.45 + Math.sin(now / 900 + k) * 0.6];
      const ph = k * 0.9 + now / 170 * (1 + k * 0.13) + maMay[i], fr = 0.3 + 0.6 * rnd(k + i * 9), R = rc - rb - 1;
      const sw = [cx + Math.cos(ph) * R * fr, cy + Math.sin(ph * 1.1) * R * fr];
      let px = gl(re[0], sw[0], xoay), py = gl(re[1], sw[1], xoay), al = 1;
      if (k === 0 && t >= T1) { const u = kep((t - T1) / T_TUT); px = gl(px, cx, u); py = gl(py, cy + rc * 0.82, u * u); al = 1 - kep((u - 0.7) / 0.3); }
      if (k === 0 && t >= T2) al = 0;
      if (al <= 0) continue;
      ctx.globalAlpha = al; veCau(ctx, i, px, py, d, now / 300 * (k % 2 ? 1 : -1) * xoay + k, null, 0);
    }
    ctx.restore();
    if (t < 0) return;
    // 2. cầu ra khỏi máng, rơi và nảy
    const mauB = NUT_MAU[i], kq = m.kq, goc0 = 0.35;
    let bx = mx, by = my, sc = 1, goc = 0, rung = 0, vo = false;
    if (t >= T2 && t < T4 + 40) {
      const u = kep((t - T2) / T_ROI);
      if (t < T3) {
        sc = kep(0.25 + u * 5, 0, 1);
        if (u < 0.5) by = gl(my, yDat, Math.pow(u / 0.5, 2));
        else if (u < 0.78) { const q = (u - 0.5) / 0.28; by = yDat - 30 * 4 * q * (1 - q); }
        else { const q = (u - 0.78) / 0.22; by = yDat - 10 * 4 * q * (1 - q); }
        goc = u * 5 * goc0;
      } else { by = yDat; goc = 5 * goc0; sc = 1; }
      if (t >= T3) rung = kep((t - T3) / T_NUT);
      if (rung > 0) goc += Math.sin(now / 38) * (0.05 + 0.3 * rung * rung);
      if (t < T3 || rung > 0) {
        ctx.save(); ctx.fillStyle = 'rgba(25,22,12,0.22)'; ctx.beginPath(); ctx.ellipse(bx, yDat + D * 0.42, D * 0.42 * sc, D * 0.09 * sc, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
        if (rung > 0.3) { const gr = ctx.createRadialGradient(bx, by, 0, bx, by, D * (0.5 + rung)); gr.addColorStop(0, mauB + 'cc'); gr.addColorStop(1, mauB + '00'); ctx.save(); ctx.globalAlpha = (rung - 0.3) * 0.9; ctx.fillStyle = gr; ctx.fillRect(bx - D * 1.6, by - D * 1.6, D * 3.2, D * 3.2); ctx.restore(); }
        veCau(ctx, i, bx, by, D * sc, goc, kq.id, kep((rung - 0.55) / 0.45));
        if (rung > 0.05) {                                               // vết nứt hiện dần
          ctx.save(); ctx.translate(bx, by); ctx.rotate(goc); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
          const nv = Math.ceil(rung * 7), M = D;
          for (let j = 0; j < nv; j++) {
            const pts = vetNut[i][j], q = j === nv - 1 ? (rung * 7) % 1 || 1 : 1, nd = Math.max(1, Math.ceil(q * 3));
            for (const [mauV, dayV] of [['#140a06', 4.2], [mauB, 1.8]]) {
              ctx.strokeStyle = mauV; ctx.lineWidth = dayV * sc; ctx.beginPath(); ctx.moveTo(0, 0);
              for (let k = 1; k <= nd; k++) ctx.lineTo(pts[k][0] * M * sc, pts[k][1] * M * sc); ctx.stroke();
            }
          }
          ctx.restore();
        }
      }
    }
    // 3. vỡ: vòng sáng + tia (thú hiện ở màn phóng to veNo)
    if (t >= T4 && t < T5 + 200) {
      const u = kep((t - T4) / T_NO), mauT = BAC[bacCua(kq.id)][1];
      ctx.save(); ctx.globalAlpha = 1 - u; ctx.strokeStyle = mauT; ctx.lineWidth = 6 * (1 - u) + 1; ctx.beginPath(); ctx.arc(bx, yDat, D * (0.4 + u * 1.3), 0, Math.PI * 2); ctx.stroke();
      for (let k = 0; k < 14; k++) { const a = k / 14 * Math.PI * 2 + rnd(k) * 0.4, r0 = D * (0.3 + u * (0.9 + rnd(k + 20) * 0.8)); ctx.beginPath(); ctx.arc(bx + Math.cos(a) * r0, yDat - u * 14 + Math.sin(a) * r0 * 0.7, 3.2 * (1 - u) + 0.8, 0, Math.PI * 2); ctx.fillStyle = k % 3 ? mauT : '#fff6c8'; ctx.fill(); }
      ctx.restore();
    }
  }
  // ===== MÀN KHOE THÚ PHÓNG TO (giống lúc nở trứng thú cưng, aptrung.js): hiện khi cầu vỡ, chạm để đóng
  const dangKhoe = () => { const now = performance.now(); return may.findIndex(m => m.t0 && now - m.t0 >= T5); };
  function downNo() {
    const i = dangKhoe(); if (i < 0) return false;
    if (performance.now() - may[i].t0 > T5 + 700) { may[i].t0 = 0; may[i].kq = null; }   // chờ chút để khỏi tắt nhầm
    return true;
  }
  function veNo(ctx, W, H) {
    const i = dangKhoe(); if (i < 0) return;
    const m = may[i], kq = m.kq, k = thu(kq.id), c = BAC[bacCua(kq.id)], im = anh.khung, fw = im ? im.width : FW, fh = im ? im.height : FH, now = performance.now();
    K = Math.min((W - 12) / fw, (H - 12) / fh); X = (W - fw * K) / 2; Y = (H - fh * K) / 2;
    const u = kep((now - m.t0 - T5) / 450), pop = 1 + 0.12 * Math.sin(u * Math.PI);
    ctx.save(); ctx.fillStyle = 'rgba(0,0,0,' + (0.45 * u) + ')'; ctx.fillRect(0, 0, W, H);
    ctx.globalAlpha = u;
    if (im) ctx.drawImage(im, X, Y, fw * K, fh * K);
    ctx.fillStyle = 'rgba(20,12,8,0.96)'; ctx.fillRect(X + 90 * K, Y + 135 * K, 1195 * K, 625 * K);
    ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    const chu = (t, x, y, co, mau, rong = 700) => { ctx.textAlign = 'center'; ctx.font = 'bold ' + Math.max(8, Math.round(co * K)) + 'px Tiny5, sans-serif'; ctx.lineWidth = 3; ctx.strokeStyle = '#140a06'; ctx.strokeText(t, X + x * K, Y + y * K, rong * K); ctx.fillStyle = mau; ctx.fillText(t, X + x * K, Y + y * K, rong * K); };
    chu('Trại Thú Cưỡi', 687, 75, 44, '#ffe9a8', 360);
    chu(kq.trung ? 'Bạn đã có con này' : 'Thú cưỡi mới!', 687, 195, 44, '#ffe9a8');
    const gx = X + 687 * K, gy = Y + 395 * K, gr = ctx.createRadialGradient(gx, gy, 0, gx, gy, 260 * K);
    gr.addColorStop(0, c[1] + '55'); gr.addColorStop(1, c[1] + '00'); ctx.fillStyle = gr; ctx.fillRect(gx - 270 * K, gy - 270 * K, 540 * K, 540 * K);
    const a = anhThu(kq.id), f = a.f;
    if (f && a.im.complete && a.im.naturalWidth) {
      const s = Math.min(560 / f[2], 330 / f[3]) * pop;
      ctx.drawImage(a.im, f[0], f[1], f[2], f[3], X + (687 - f[2] * s / 2) * K, Y + (400 - f[3] * s / 2) * K, f[2] * s * K, f[3] * s * K);
    }
    chu(k.ten, 687, 560, 38, '#ffffff');
    chu(c[0], 687, 612, 48, c[1], 600);
    chu('Tốc chạy +' + Math.round(k.toc * 100) + '%', 687, 658, 28, '#9fe07a');
    chu(moTaBuff(kq.id).join('  ·  '), 687, 698, 26, '#ffd27a', 1000);
    if (kq.trung) chu('Hoàn lại ' + kq.hoan + ' Amber', 687, 738, 28, '#ffc24a'); else chu('Chạm để đóng', 687, 738, 22, '#8d7d65');
    if (kq.trung) chu('Chạm để đóng', 1230, 738, 20, '#8d7d65', 200);
    ctx.restore();
  }
  window.THUCUOI = { mo, dong, down, move, up, wheel, ve, dangMo: () => dangMo, co, quay, VONG, datAnh, veMay, veNo, downNo, quayMay, nhan, buff, moTaBuff, BUFF_TEN };
})();
