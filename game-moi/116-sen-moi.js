/* ===== 116-sen-moi.js (TTGSEN): SEN MỚI (ảnh pixel phát sáng) cho TÁI SINH, thay 114-sen-aura.js (29/11/2026) =====
   Ảnh: game-moi/sen-ts/ts-<màu>.png, mỗi ảnh là 1 TỜ 3x2 gồm 6 khung (khung 256x300, nền trong suốt, tâm gợn nước ở (128,232)):
     khung 1 búp -> 2 -> 3 -> 4 -> 5 nở rộ có tia -> 6 nở rộ có vòng pháp trận.  Màu theo lần Tái Sinh: 1 xanh lá, 2 lam, 3 tím, 4 đỏ, 5 cầu vồng (mỗi cánh một màu).
   1) AURA ở SẢNH và TRẬN ĐẤU (bản 3): số bông NHỎ = số lần tái sinh, bay vòng vòng quanh thân thú như vòng Rank, nhấp nhô lên xuống; nửa sau vẽ trước thú, nửa trước vẽ sau thú. Chỉnh CFG: cop (cỡ bông), rx/ry (bán kính vòng ngang/dọc), than (độ cao vòng so với chân), nho2 (độ nhấp nhô), toc (tốc độ), al (độ rõ). (Mô tả cũ bên dưới đã lỗi thời)   chỉ 1 bông duy nhất ĐẶT DƯỚI CHÂN thú, nằm trong khoảng trống của vòng Rank, vẽ SAU lưng thú nên không vướng tầm nhìn.
      Vòng lặp (CFG.T ms): búp -> nở dần -> ĐỂ YÊN một chút -> mờ dần biến mất -> lặp lại từ búp. Lúc mờ lúc rõ (alpha dập dờn) cho cảm giác ảo ảo. Lần 0: không vẽ.
      API: TTGSEN.draw(ctx, lan, x, chanY, ts, size, luot, a)  luot = 'sau' (vẽ TRƯỚC thú) | 'truoc' (không vẽ gì, giữ cho khớp chỗ gọi cũ); a = độ trong suốt thêm (thú gục)
   2) HIỆU ỨNG TÁI SINH toàn màn hình (113-hieu-ung-tai-sinh.js): luôn dùng SEN CẦU VỒNG (màu 5): TTGSEN.blit(g, 5, q, x, y, rong, alpha) q = 0..5 (búp -> nở rộ).
   Chỉnh: CFG.rong (bề rộng gợn nước, điểm game), dy (xuống dưới chân), al (độ rõ tối đa), T (chu kỳ), tinh (độ dập dờn). TTGSEN.test(n) ép lần n (0 = theo thú thật). */
(function (root) {
  'use strict';
  var CFG = { dir: 'game-moi/sen-ts/', FW: 256, FH: 300, cop: 46, rx: 62, ry: 16, than: 46, nho2: 7, toc: 0.0011, al: 1, glow: 0.4 };
  var HUE = { 1: 130, 2: 215, 3: 275, 4: 5 };
  var IM = {}, force = 0;
  function nap(m) {
    var o = IM[m]; if (o) return o;
    o = IM[m] = { img: new Image(), ok: false };
    o.img.onload = function () { o.ok = true; }; o.img.onerror = function () { o.err = true; };
    o.img.src = CFG.dir + 'ts-' + m + '.png?v=1'; return o;
  }
  function hsl(h, l, a) { return 'hsla(' + (((h % 360) + 360) % 360).toFixed(0) + ',100%,' + l + '%,' + a + ')'; }
  function ss(x) { x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); }
  /* vẽ 1 khung k (0..5) của màu m, tâm khung đặt ở (x,y), rộng w */
  function khung(ctx, o, k, x, y, w, al) {
    if (al <= 0.003) return;
    var s = w / CFG.FW, h = CFG.FH * s, cx = (k % 3) * CFG.FW, cy = ((k / 3) | 0) * CFG.FH;
    ctx.globalAlpha = al; ctx.drawImage(o.img, cx, cy, CFG.FW, CFG.FH, x - w / 2, y - h / 2, w, h);
  }
  /* q = 0..5: trộn mượt 2 khung kề nhau. Trả true nếu đã vẽ (ảnh đã tải) */
  function blit(ctx, m, q, x, y, w, al) {
    var o = nap(m); if (!o.ok) return false;
    q = q < 0 ? 0 : q > 5 ? 5 : q; var k = Math.min(5, Math.floor(q)), r = q - k, old = ctx.globalAlpha;
    al = al == null ? 1 : al; ctx.save();
    khung(ctx, o, k, x, y, w, al * (k < 5 ? 1 - r * 0.85 : 1));
    if (k < 5 && r > 0.01) khung(ctx, o, k + 1, x, y, w, al * r);
    ctx.restore(); ctx.globalAlpha = old; return true;
  }
  /* AURA: lan bông nhỏ bay vòng quanh THÂN thú như vòng Rank nhưng nhấp nhô; nửa sau vẽ trước thú ('sau'), nửa trước vẽ sau thú ('truoc') */
  function draw(ctx, lan, x, cy, ts, size, luot, a) {
    if (force) lan = force;
    lan = Math.min(5, lan | 0); if (lan < 1 || !ctx || (luot !== 'sau' && luot !== 'truoc')) return;
    var o = nap(lan); if (!o.ok) return;
    var sc = (size || 128) / 128, A = a == null ? 1 : a, hb = lan >= 5 ? (ts / 14) % 360 : HUE[lan], old = ctx.globalAlpha, oc = ctx.globalCompositeOperation, i, ang, sn, bx, by, w, al, q;
    ctx.save();
    for (i = 0; i < lan; i++) {
      ang = ts * CFG.toc + i * Math.PI * 2 / lan; sn = Math.sin(ang);
      if (luot === 'sau' ? sn >= 0 : sn < 0) continue;   /* sn>0: nửa trước (gần người xem) */
      bx = x + Math.cos(ang) * CFG.rx * sc;
      by = cy - CFG.than * sc + sn * CFG.ry * sc + Math.sin(ts / 380 + i * 1.9) * CFG.nho2 * sc;
      w = CFG.cop * sc * (1 + 0.14 * sn);
      q = 2.4 + 2 * (0.5 + 0.5 * Math.sin(ts / 900 + i * 1.3));
      al = CFG.al * A * (0.88 + 0.12 * Math.sin(ts / 260 + i * 2.1)) * (luot === 'sau' ? 0.9 : 1);
      ctx.globalCompositeOperation = 'lighter';
      var R = w * 0.5, g = ctx.createRadialGradient(bx, by, 0, bx, by, R);
      g.addColorStop(0, hsl(hb + i * 18, 60, CFG.glow * al)); g.addColorStop(1, hsl(hb, 60, 0));
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(bx, by, R, 0, Math.PI * 2); ctx.fill();
      ctx.globalCompositeOperation = 'source-over';
      blit(ctx, lan, q, bx, by, w, al);
    }
    ctx.restore(); ctx.globalAlpha = old; ctx.globalCompositeOperation = oc;
  }
  function test(n) { force = Math.max(0, Math.min(5, n | 0)); return force; }
  for (var i = 1; i <= 5; i++) nap(i);
  root.TTGSEN = { draw: draw, blit: blit, test: test, CFG: CFG, HUE: HUE };
  /* NÚT TEST ẨN (menu ẩn): bấm để xem lần 1..5 rồi về theo thú thật. Xóa khối này khi ra bản thật. */
  try {
    var N = root.TTGNV;
    if (N && N.add) N.add({ id: 'sen-aura-test', dev: true, ten: 'Thử aura sen (lần kế)', onTap: function () { var n = (force + 1) % 6; test(n); if (root.TTGTBAO && root.TTGTBAO.toast) root.TTGTBAO.toast(n ? 'Aura sen: lần ' + n : 'Aura sen: theo thú thật', 1800); } });
  } catch (e) {}
})(typeof window !== 'undefined' ? window : globalThis);
