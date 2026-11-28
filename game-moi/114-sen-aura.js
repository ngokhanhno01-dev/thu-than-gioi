/* ===== 114-sen-aura.js (TTGSEN): AURA SEN quanh thú ở SẢNH theo số lần Tái Sinh (29/11/2026) =====
   Aura sáng bốc từ chân thú lên đầu, bao trùm toàn thân + các bông sen NỞ RỒI KHÉP lặp lại (búp -> nở rộ -> búp), dùng 6 khung game-moi/sen-ts/sen-1..6.png (sen trắng, nhuộm màu bằng code).
   Màu theo lần: 1 xanh lá, 2 lam, 3 tím, 4 đỏ, 5 cầu vồng đổi màu. Số bông = số lần (chỉnh ở BO):
     lần 1: 1 bông trên đầu | lần 2: 1 trái + 1 phải | lần 3: trái + phải + trên đầu | lần 4: 2 trái + 2 phải | lần 5: 2 trái + 2 phải + 1 bông TO trên đầu.
   Lần 0 (chưa tái sinh) không vẽ gì.
   API: TTGSEN.draw(ctx, lan, x, chanY, ts, size, luot) - luot 'sau' (vẽ TRƯỚC thú: quầng sáng + sen) | 'truoc' (vẽ SAU thú: hạt sáng bay lên)
        TTGSEN.test(n) ép hiện lần n (0 = trả về theo thú thật) | TTGSEN.CFG, TTGSEN.MAU, TTGSEN.BO
   x, chanY = tâm ngang và điểm chân thú; size = cạnh khung thú (128 ở sảnh). Cao thân thú = size * CFG.cao. */
(function (root) {
  'use strict';
  var CFG = { cao: 0.82, T: 3800, hat: 12, quang: 0.55, dir: 'game-moi/sen-ts/' };
  var MAU = { 1: 130, 2: 215, 3: 275, 4: 2 };   /* độ màu 0..360; lần 5 = cầu vồng */
  /* mỗi bông: [x (nhân size, âm = trái), y (0 = chân, 1 = đỉnh đầu, nhân cao thân), cỡ (nhân size), lệch pha nở] */
  var BO = {
    1: [[0, 1.16, 0.46, 0]],
    2: [[-0.66, 0.55, 0.40, 0], [0.66, 0.55, 0.40, 0.5]],
    3: [[-0.66, 0.5, 0.38, 0], [0.66, 0.5, 0.38, 0.5], [0, 1.16, 0.46, 0.25]],
    4: [[-0.62, 0.22, 0.36, 0], [-0.66, 0.72, 0.36, 0.5], [0.62, 0.22, 0.36, 0.5], [0.66, 0.72, 0.36, 0]],
    5: [[-0.62, 0.22, 0.36, 0], [-0.66, 0.72, 0.36, 0.5], [0.62, 0.22, 0.36, 0.5], [0.66, 0.72, 0.36, 0], [0, 1.2, 0.72, 0.25]]
  };
  var IMG = null, CACHE = {}, force = 0;
  function nap() { if (IMG) return IMG; IMG = []; for (var i = 1; i <= 6; i++) { var im = new Image(); im.src = CFG.dir + 'sen-' + i + '.png'; IMG.push(im); } return IMG; }
  function tint(f, h) {
    var im = nap()[f]; if (!im || !im.complete || !im.naturalWidth) return null;
    var hb = Math.round((((h % 360) + 360) % 360) / 10) * 10, k = f + '_' + hb, c = CACHE[k]; if (c) return c;
    c = document.createElement('canvas'); c.width = c.height = 160; var x = c.getContext('2d'); x.imageSmoothingEnabled = true;
    x.drawImage(im, 0, 0, 160, 160); x.globalCompositeOperation = 'multiply'; x.fillStyle = 'hsl(' + hb + ',100%,56%)'; x.fillRect(0, 0, 160, 160);
    x.globalCompositeOperation = 'destination-in'; x.drawImage(im, 0, 0, 160, 160);
    x.globalCompositeOperation = 'source-atop'; x.fillStyle = 'hsla(' + hb + ',100%,60%,0.22)'; x.fillRect(0, 0, 160, 160);
    CACHE[k] = c; return c;
  }
  function hsl(h, l, a) { return 'hsla(' + (((h % 360) + 360) % 360).toFixed(0) + ',100%,' + l + '%,' + a + ')'; }
  function hueOf(lan, ts, off) { return lan >= 5 ? (ts / 9 + off) % 360 : (MAU[lan] == null ? 0 : MAU[lan]); }
  function sen(ctx, h, q, x, y, sz, al) {   /* q = 0..5 (số khung); trộn mượt 2 khung kề nhau */
    var f = Math.min(5, Math.floor(q)), r = q - f, a = tint(f, h), b = f < 5 ? tint(f + 1, h) : null;
    if (!a) return;
    ctx.globalAlpha = al; ctx.drawImage(a, x - sz / 2, y - sz / 2, sz, sz);
    if (b && r > 0.02) { ctx.globalAlpha = al * r; ctx.drawImage(b, x - sz / 2, y - sz / 2, sz, sz); }
  }
  function draw(ctx, lan, x, cy, ts, size, luot) {
    if (force) lan = force;
    lan = Math.min(5, lan | 0); if (lan < 1 || !ctx) return;
    var H = size * CFG.cao, h0 = hueOf(lan, ts, 0), i, k, p, old = ctx.globalAlpha, oc = ctx.globalCompositeOperation;
    ctx.save();
    if (luot === 'sau') {
      /* quầng sáng bao toàn thân: đậm ở chân, nhạt dần lên đầu, thở nhẹ */
      var br = 0.85 + 0.15 * Math.sin(ts / 500), my = cy - H * 0.5;
      ctx.globalCompositeOperation = 'lighter';
      ctx.save(); ctx.translate(x, my); ctx.scale(1, (H * 0.66) / (size * 0.52));
      var g = ctx.createRadialGradient(0, 0, size * 0.06, 0, 0, size * 0.52);
      g.addColorStop(0, hsl(h0, 62, CFG.quang * 0.55 * br)); g.addColorStop(0.55, hsl(h0 + (lan >= 5 ? 60 : 8), 55, CFG.quang * 0.28 * br)); g.addColorStop(1, hsl(h0, 50, 0));
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, size * 0.52, 0, Math.PI * 2); ctx.fill(); ctx.restore();
      /* vầng sáng dưới chân + vệt sáng mềm dâng từ chân lên đầu (elip mờ, không có mép cứng) */
      var sw = ((ts / 2600) % 1), gy = cy - H * sw;
      function elip(ex, ey, rx, ry, l, al, hh) {
        ctx.save(); ctx.translate(ex, ey); ctx.scale(1, ry / rx);
        var q = ctx.createRadialGradient(0, 0, 0, 0, 0, rx); q.addColorStop(0, hsl(hh, l, al)); q.addColorStop(1, hsl(hh, l, 0));
        ctx.fillStyle = q; ctx.beginPath(); ctx.arc(0, 0, rx, 0, Math.PI * 2); ctx.fill(); ctx.restore();
      }
      elip(x, cy - size * 0.02, size * 0.5, size * 0.16, 62, 0.5 * br, h0);
      elip(x, gy, size * 0.46, H * 0.16, 78, 0.32 * Math.sin(Math.PI * sw), h0 + (lan >= 5 ? 25 : 0));
      /* các bông sen: nở rồi khép (q: 0 búp -> 5 nở rộ -> 0 búp) */
      ctx.globalCompositeOperation = 'source-over';
      var bo = BO[lan] || [];
      for (i = 0; i < bo.length; i++) {
        var b = bo[i], ph = ts / CFG.T + b[3], q = (0.5 - 0.5 * Math.cos(ph * Math.PI * 2)) * 5, sz = size * b[2] * (0.9 + 0.1 * q / 5),
          bx = x + b[0] * size, by = cy - H * b[1] + Math.sin(ts / 700 + i * 1.7) * size * 0.015, hh = hueOf(lan, ts, i * 70);
        ctx.globalCompositeOperation = 'lighter';
        var og = ctx.createRadialGradient(bx, by, 0, bx, by, sz * 0.8);
        og.addColorStop(0, hsl(hh, 70, 0.5 * (0.35 + 0.65 * q / 5))); og.addColorStop(1, hsl(hh, 70, 0));
        ctx.globalAlpha = 1; ctx.fillStyle = og; ctx.beginPath(); ctx.arc(bx, by, sz * 0.8, 0, Math.PI * 2); ctx.fill();
        ctx.globalCompositeOperation = 'source-over';
        sen(ctx, hh, q, bx, by, sz, 1);
      }
    } else {
      /* hạt sáng bay từ chân lên đầu, lắc nhẹ, lấp lánh (không lưu trạng thái, tính theo ts) */
      ctx.globalCompositeOperation = 'lighter';
      for (i = 0; i < CFG.hat; i++) {
        p = ((ts / 2400) + i / CFG.hat) % 1;
        var hx = x + Math.sin(i * 7.3 + p * 5) * size * 0.3 * (1 - p * 0.35), hy = cy - p * H * 1.08, a = Math.sin(Math.PI * p), r = size * (0.012 + 0.014 * ((i * 37) % 5) / 4);
        ctx.fillStyle = hsl(hueOf(lan, ts, i * 40), 78, a * 0.9); ctx.globalAlpha = 1;
        ctx.beginPath(); ctx.arc(hx, hy, r * (0.6 + a * 0.6), 0, Math.PI * 2); ctx.fill();
        if (i % 3 === 0) { ctx.fillRect(hx - r * 2.2, hy - r * 0.35, r * 4.4, r * 0.7); ctx.fillRect(hx - r * 0.35, hy - r * 2.2, r * 0.7, r * 4.4); }
      }
    }
    ctx.restore(); ctx.globalAlpha = old; ctx.globalCompositeOperation = oc;
  }
  function test(n) { force = Math.max(0, Math.min(5, n | 0)); return force; }
  nap();
  root.TTGSEN = { draw: draw, test: test, CFG: CFG, MAU: MAU, BO: BO };
  /* NÚT TEST ẨN (menu ẩn): bấm để xem lần 1..5 rồi về theo thú thật. Xóa khối này khi ra bản thật. */
  try {
    var N = root.TTGNV;
    if (N && N.add) N.add({ id: 'sen-aura-test', dev: true, ten: 'Thử aura sen (lần kế)', onTap: function () { var n = (force + 1) % 6; test(n); if (root.TTGTBAO && root.TTGTBAO.toast) root.TTGTBAO.toast(n ? 'Aura sen: lần ' + n : 'Aura sen: theo thú thật', 1800); } });
  } catch (e) {}
})(typeof window !== 'undefined' ? window : globalThis);
