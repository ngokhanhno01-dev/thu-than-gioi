/* ===== 114-sen-aura.js (TTGSEN): AURA SEN quanh thú ở SẢNH theo số lần Tái Sinh (bản 2, 29/11/2026) =====
   Số bông = số lần tái sinh, cộng dồn: lần 1 = 1 bông trái-thấp | lần 2 + 1 bông phải-thấp | lần 3 + 1 bông trái-cao | lần 4 + 1 bông phải-cao | lần 5 + 1 bông TO trên đầu (BO).
   TẤT CẢ bông cùng màu của lần: 1 xanh lá, 2 lam, 3 tím, 4 đỏ, 5 cầu vồng. Mỗi CÁNH một sắc khác nhau (cùng tông; lần 5 mỗi cánh một màu cầu vồng), các sắc đổi chỗ cho nhau lần lượt (xoay vòng).
   Mỗi cánh LẤP LÁNH (sao 4 cánh nhấp nháy ở giữa cánh), viền sáng bập bùng như LỬA hừng lên. Sen NỞ RỒI KHÉP lặp lại (búp -> nở rộ -> búp). Thêm quầng sáng nhẹ + hạt sáng bay từ chân lên đầu.
   Ảnh: sen-ts/p-1..6.png (khung sen 160px, 6 giai đoạn nở) + sen-ts/l-1..6.png (bản đồ cánh: kênh đỏ = số thứ tự cánh, 0 = ngoài). Tách cánh làm sẵn offline.
   Lần 0 không vẽ gì. API: TTGSEN.draw(ctx, lan, x, chanY, ts, size, luot) luot = 'sau' (vẽ TRƯỚC thú) | 'truoc' (vẽ SAU thú: hạt sáng) | TTGSEN.test(n) ép lần n (0 = theo thú thật) | TTGSEN.CFG, MAU, SAC, BO */
(function (root) {
  'use strict';
  var CFG = { cao: 0.82, T: 3800, buoc: 380, hat: 10, quang: 0.34, dir: 'game-moi/sen-ts/' };
  var MAU = { 1: 130, 2: 215, 3: 275, 4: 2 };   /* độ màu 0..360 */
  var SAC = [[-12, 48], [0, 56], [12, 62], [-5, 40], [8, 68]];   /* các sắc cùng tông: [lệch độ màu, độ sáng %] */
  /* bông theo thứ tự xuất hiện: [x (nhân size), y (0 chân .. 1 đỉnh đầu, nhân cao thân), cỡ (nhân size), lệch pha nở] */
  var BO = [[-0.7, 0.28, 0.5, 0], [0.7, 0.28, 0.5, 0.5], [-0.66, 0.8, 0.5, 0.25], [0.66, 0.8, 0.5, 0.75], [0, 1.22, 0.92, 0.4]];
  var FR = null, TC = {}, force = 0, ready = 0;
  function nap() {
    if (FR) return; FR = [];
    for (var i = 1; i <= 6; i++) (function (k) {
      var f = { p: new Image(), l: new Image(), n: 0, ok: 0 }; FR[k - 1] = f;
      function xong() {
        if (!f.p.complete || !f.l.complete || !f.p.naturalWidth || !f.l.naturalWidth || f.ok) return;
        try {
          var c = document.createElement('canvas'); c.width = c.height = 160; var x = c.getContext('2d', { willReadFrequently: true });
          x.drawImage(f.p, 0, 0, 160, 160); f.pd = x.getImageData(0, 0, 160, 160).data;
          x.clearRect(0, 0, 160, 160); x.drawImage(f.l, 0, 0, 160, 160); f.ld = x.getImageData(0, 0, 160, 160).data;
          var i2, n = 0, sx = [], sy = [], ct = [], v;
          for (i2 = 0; i2 < 25600; i2++) { v = f.ld[i2 * 4]; if (f.ld[i2 * 4 + 3] > 0 && v > 0) { if (v > n) { n = v; } } }
          for (i2 = 0; i2 <= n; i2++) { sx[i2] = 0; sy[i2] = 0; ct[i2] = 0; }
          for (i2 = 0; i2 < 25600; i2++) { v = f.ld[i2 * 4]; if (f.ld[i2 * 4 + 3] > 0 && v > 0) { sx[v] += i2 % 160; sy[v] += (i2 / 160) | 0; ct[v]++; } }
          f.cx = []; f.cy = []; for (i2 = 1; i2 <= n; i2++) { f.cx[i2] = ct[i2] ? sx[i2] / ct[i2] / 160 : 0.5; f.cy[i2] = ct[i2] ? sy[i2] / ct[i2] / 160 : 0.5; }
          f.n = n; f.ok = 1;
        } catch (e) { f.ok = -1; }
      }
      f.p.onload = xong; f.l.onload = xong; f.p.src = CFG.dir + 'p-' + k + '.png'; f.l.src = CFG.dir + 'l-' + k + '.png';
    })(i);
  }
  function hsl2rgb(h, s, l) {
    h = (((h % 360) + 360) % 360) / 360; s /= 100; l /= 100;
    var a = s * Math.min(l, 1 - l);
    function f(n) { var k = (n + h * 12) % 12; return l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)); }
    return [f(0) * 255, f(8) * 255, f(4) * 255];
  }
  /* bảng màu của lần (mono: SAC quanh độ màu gốc; lần 5: 6 màu cầu vồng) */
  function bang(lan) {
    var out = [], i;
    if (lan >= 5) { for (i = 0; i < 6; i++) out.push(hsl2rgb(i * 60, 100, 56)); }
    else for (i = 0; i < SAC.length; i++) out.push(hsl2rgb((MAU[lan] || 0) + SAC[i][0], 100, SAC[i][1]));
    return out;
  }
  var PAL = {};
  /* ảnh sen đã tô màu: mỗi cánh 1 sắc, sắc của cánh c ở bước s = bang[(c + s) % N] */
  function tho(fi, lan, st) {
    var f = FR[fi]; if (!f || f.ok !== 1) return null;
    var pal = PAL[lan] || (PAL[lan] = bang(lan)), N = pal.length, k = fi + '_' + lan + '_' + (st % N), c = TC[k]; if (c) return c;
    c = document.createElement('canvas'); c.width = c.height = 160; var x = c.getContext('2d'), im = x.createImageData(160, 160), d = im.data, i, v, a, col, L, w;
    for (i = 0; i < 25600; i++) {
      a = f.pd[i * 4 + 3]; if (!a) continue;
      v = f.ld[i * 4]; col = pal[((v | 0) + st) % N]; L = (f.pd[i * 4] + f.pd[i * 4 + 1] + f.pd[i * 4 + 2]) / 765;
      w = 0.3 + 0.7 * L;
      var hi = Math.max(0, (L - 0.9) / 0.1) * 0.35;   /* chỗ rất sáng ngả trắng nhẹ, tạo lấp lánh */
      d[i * 4] = Math.min(255, col[0] * w + 255 * hi); d[i * 4 + 1] = Math.min(255, col[1] * w + 255 * hi); d[i * 4 + 2] = Math.min(255, col[2] * w + 255 * hi); d[i * 4 + 3] = a;
    }
    x.putImageData(im, 0, 0); TC[k] = c; return c;
  }
  function hsl(h, l, a) { return 'hsla(' + (((h % 360) + 360) % 360).toFixed(0) + ',100%,' + l + '%,' + a + ')'; }
  function hueBase(lan, ts) { return lan >= 5 ? (ts / 9) % 360 : (MAU[lan] || 0); }
  function sao(ctx, x, y, r, col) {
    ctx.fillStyle = col; ctx.fillRect(x - r, y - r * 0.2, r * 2, r * 0.4); ctx.fillRect(x - r * 0.2, y - r, r * 0.4, r * 2);
    ctx.fillRect(x - r * 0.45, y - r * 0.45, r * 0.9, r * 0.9);
  }
  /* vẽ 1 bông: q = 0 (búp) .. 5 (nở rộ) */
  function bong(ctx, lan, hb, q, x, y, sz, ts, off) {
    var fi = Math.min(5, Math.floor(q)), r = q - fi, nx = fi < 5 ? fi + 1 : fi, tt = ts / CFG.buoc + off, st = Math.floor(tt), fr = tt - st;
    var a0 = tho(fi, lan, st), a1 = tho(fi, lan, st + 1), b0 = r > 0.02 ? tho(nx, lan, st) : null, b1 = r > 0.02 ? tho(nx, lan, st + 1) : null;
    if (!a0 || !a1) return;
    var fl = 0.75 + 0.25 * Math.sin(ts / 90 + off * 3) * Math.sin(ts / 143 + off), bar = 0.35 + 0.65 * q / 5;
    var gw = (7 + 6 * fl) * sz / 128, h0 = lan >= 5 ? hb + off * 40 : hb;
    function chong(A, B, al) {   /* trộn mượt sắc cũ -> sắc mới */
      ctx.globalAlpha = al * (1 - fr); ctx.drawImage(A, x - sz / 2, y - sz / 2, sz, sz);
      ctx.globalAlpha = al * fr; ctx.drawImage(B, x - sz / 2, y - sz / 2, sz, sz);
    }
    ctx.save();
    /* lửa hừng ở viền: bản sao phóng to bốc lên, cộng sáng, chập chờn */
    ctx.globalCompositeOperation = 'lighter';
    for (var e = 3; e >= 1; e--) {
      var sc = 1 + 0.07 * e + 0.04 * fl * e, dy = -sz * (0.035 * e) * (0.6 + 0.8 * fl), al = (0.2 / e) * bar * fl;
      ctx.save(); ctx.translate(x, y + dy); ctx.scale(sc, sc * (1 + 0.04 * e * fl)); ctx.translate(-x, -y);
      chong(a0, a1, al); ctx.restore();
    }
    ctx.globalCompositeOperation = 'source-over';
    /* viền phát sáng */
    ctx.shadowColor = hsl(h0, 58, 0.95 * bar); ctx.shadowBlur = gw;
    chong(a0, a1, 1);
    if (b0 && b1) chong(b0, b1, r);
    ctx.shadowBlur = 0; ctx.shadowColor = 'transparent';
    /* mỗi cánh lấp lánh */
    var F = FR[fi]; ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 1;
    if (F && F.ok === 1 && q > 1.2) {
      for (var c = 1; c <= F.n; c++) {
        var tw = Math.sin(ts / (230 + c * 41) + c * 2.3 + off * 5), pw = tw > 0.55 ? (tw - 0.55) / 0.45 : 0;
        if (pw <= 0) continue;
        sao(ctx, x + (F.cx[c] - 0.5) * sz, y + (F.cy[c] - 0.5) * sz, sz * 0.045 * (0.5 + pw), 'rgba(255,255,255,' + (0.85 * pw * bar).toFixed(2) + ')');
      }
    }
    ctx.restore();
  }
  function draw(ctx, lan, x, cy, ts, size, luot) {
    if (force) lan = force;
    lan = Math.min(5, lan | 0); if (lan < 1 || !ctx) return;
    nap();
    var H = size * CFG.cao, hb = hueBase(lan, ts), i, p, old = ctx.globalAlpha, oc = ctx.globalCompositeOperation;
    ctx.save();
    if (luot === 'sau') {
      /* quầng sáng nhẹ bao toàn thân, đậm ở chân */
      var br = 0.85 + 0.15 * Math.sin(ts / 500), my = cy - H * 0.5;
      ctx.globalCompositeOperation = 'lighter';
      ctx.save(); ctx.translate(x, my); ctx.scale(1, (H * 0.66) / (size * 0.52));
      var g = ctx.createRadialGradient(0, 0, size * 0.06, 0, 0, size * 0.52);
      g.addColorStop(0, hsl(hb, 62, CFG.quang * 0.55 * br)); g.addColorStop(0.6, hsl(hb + (lan >= 5 ? 60 : 8), 55, CFG.quang * 0.25 * br)); g.addColorStop(1, hsl(hb, 50, 0));
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, size * 0.52, 0, Math.PI * 2); ctx.fill(); ctx.restore();
      ctx.save(); ctx.translate(x, cy - size * 0.02); ctx.scale(1, 0.32);
      var g2 = ctx.createRadialGradient(0, 0, 0, 0, 0, size * 0.5); g2.addColorStop(0, hsl(hb, 62, 0.45 * br)); g2.addColorStop(1, hsl(hb, 62, 0));
      ctx.fillStyle = g2; ctx.beginPath(); ctx.arc(0, 0, size * 0.5, 0, Math.PI * 2); ctx.fill(); ctx.restore();
      ctx.globalCompositeOperation = 'source-over';
      for (i = 0; i < lan && i < BO.length; i++) {
        var b = BO[i], q = (0.5 - 0.5 * Math.cos((ts / CFG.T + b[3]) * Math.PI * 2)) * 5, sz = size * b[2] * (0.92 + 0.08 * q / 5),
          bx = x + b[0] * size, by = cy - H * b[1] + Math.sin(ts / 700 + i * 1.7) * size * 0.015;
        bong(ctx, lan, hb, q, bx, by, sz, ts, i * 0.9);
      }
    } else {
      /* hạt sáng bay từ chân lên đầu */
      ctx.globalCompositeOperation = 'lighter';
      for (i = 0; i < CFG.hat; i++) {
        p = ((ts / 2400) + i / CFG.hat) % 1;
        var hx = x + Math.sin(i * 7.3 + p * 5) * size * 0.3 * (1 - p * 0.35), hy = cy - p * H * 1.08, a = Math.sin(Math.PI * p), r = size * (0.012 + 0.014 * ((i * 37) % 5) / 4);
        ctx.fillStyle = hsl(lan >= 5 ? hb + i * 40 : hb + (i % 3) * 8, 72, a * 0.9); ctx.globalAlpha = 1;
        ctx.beginPath(); ctx.arc(hx, hy, r * (0.6 + a * 0.6), 0, Math.PI * 2); ctx.fill();
      }
    }
    ctx.restore(); ctx.globalAlpha = old; ctx.globalCompositeOperation = oc;
  }
  function test(n) { force = Math.max(0, Math.min(5, n | 0)); return force; }
  nap();
  root.TTGSEN = { draw: draw, test: test, CFG: CFG, MAU: MAU, SAC: SAC, BO: BO };
  /* NÚT TEST ẨN (menu ẩn): bấm để xem lần 1..5 rồi về theo thú thật. Xóa khối này khi ra bản thật. */
  try {
    var N = root.TTGNV;
    if (N && N.add) N.add({ id: 'sen-aura-test', dev: true, ten: 'Thử aura sen (lần kế)', onTap: function () { var n = (force + 1) % 6; test(n); if (root.TTGTBAO && root.TTGTBAO.toast) root.TTGTBAO.toast(n ? 'Aura sen: lần ' + n : 'Aura sen: theo thú thật', 1800); } });
  } catch (e) {}
})(typeof window !== 'undefined' ? window : globalThis);
