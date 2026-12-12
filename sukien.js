/* HIỆU ỨNG SỰ KIỆN (bậc 12 Giáng Sinh, 13 Tết): hạt vẽ bằng code, mảng cố định 40 hạt, không tạo đối tượng mỗi khung.
   game.js gọi: SK.phun(bac, x, y, ban_kinh) khi có hiệu ứng vũ khí, SK.ve(ctx, bac, x, y) mỗi khung (bac đang cầm, chỗ đứng). */
window.SK = (() => {
  const P = Array.from({ length: 40 }, () => ({ t: 1, d: 0, k: 0, x: 0, y: 0, vx: 0, vy: 0, r: 0, a: 0, va: 0 }));
  // 0 bông mai, 1 pháo, 2 lì xì, 3 tia pháo, 4 bông tuyết, 5 tinh thể băng, 6 hộp quà
  const BO = { 12: [4, 4, 5, 6], 13: [0, 0, 1, 2, 3] };
  let j = 0, truoc = 0, cho = 0, lan = 0;
  function mot(b, x, y, R, manh) {
    const p = P[j = (j + 1) % P.length], ds = BO[b], g = Math.random() * 6.283, v = (20 + Math.random() * 60) * manh;
    p.k = ds[Math.random() * ds.length | 0]; p.t = 0; p.d = 0.6 + Math.random() * 0.5;
    p.x = x + Math.cos(g) * R * Math.random(); p.y = y + Math.sin(g) * R * Math.random();
    p.vx = Math.cos(g) * v; p.vy = Math.sin(g) * v - 40 * manh; p.r = 4 + Math.random() * 3; p.a = g; p.va = (Math.random() - 0.5) * 7;
  }
  function phun(b, x, y, R, n) {
    const now = performance.now(); if (!BO[b] || (!n && now - lan < 60)) return; lan = now;
    for (let i = 0; i < (n || 3); i++) mot(b, x, y, R || 30, 1);
  }
  const VE = [
    (c, r) => { c.fillStyle = '#ffd21f'; for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(Math.cos(i * 1.257) * r * 0.6, Math.sin(i * 1.257) * r * 0.6, r * 0.5, 0, 6.283); c.fill(); } c.fillStyle = '#e8701a'; c.beginPath(); c.arc(0, 0, r * 0.3, 0, 6.283); c.fill(); },
    (c, r) => { c.fillStyle = '#d8231f'; c.fillRect(-r * 0.45, -r, r * 0.9, r * 2); c.fillStyle = '#ffcf3a'; c.fillRect(-r * 0.45, -r, r * 0.9, r * 0.4); c.fillRect(-r * 0.45, r * 0.6, r * 0.9, r * 0.4); c.fillRect(-1, -r - 3, 2, 3); },
    (c, r) => { c.fillStyle = '#e02a24'; c.fillRect(-r * 0.75, -r, r * 1.5, r * 2); c.fillStyle = '#ffd23c'; c.fillRect(-r * 0.75, -r * 0.45, r * 1.5, r * 0.2); c.beginPath(); c.arc(0, -r * 0.3, r * 0.35, 0, 6.283); c.fill(); },
    (c, r) => { c.strokeStyle = '#ffb52e'; c.lineWidth = 1.6; c.beginPath(); for (let i = 0; i < 8; i++) { const g = i * 0.785; c.moveTo(Math.cos(g) * r * 0.4, Math.sin(g) * r * 0.4); c.lineTo(Math.cos(g) * r * 1.4, Math.sin(g) * r * 1.4); } c.stroke(); },
    (c, r) => { c.strokeStyle = '#eaf8ff'; c.lineWidth = 1.5; c.beginPath(); for (let i = 0; i < 6; i++) { const g = i * 1.047, x = Math.cos(g) * r, y = Math.sin(g) * r; c.moveTo(0, 0); c.lineTo(x, y); c.moveTo(x * 0.55, y * 0.55); c.lineTo(x * 0.55 + Math.cos(g + 0.9) * r * 0.35, y * 0.55 + Math.sin(g + 0.9) * r * 0.35); } c.stroke(); },
    (c, r) => { c.fillStyle = '#8fdcff'; c.strokeStyle = '#2f7fc4'; c.lineWidth = 1; c.beginPath(); c.moveTo(0, -r * 1.4); c.lineTo(r * 0.6, 0); c.lineTo(0, r * 1.4); c.lineTo(-r * 0.6, 0); c.closePath(); c.fill(); c.stroke(); },
    (c, r) => { c.fillStyle = '#d8232f'; c.fillRect(-r, -r * 0.8, r * 2, r * 1.8); c.fillStyle = '#ffd23c'; c.fillRect(-r * 0.2, -r * 0.8, r * 0.4, r * 1.8); c.fillRect(-r, -r * 0.1, r * 2, r * 0.35); c.fillRect(-r * 0.6, -r * 1.2, r * 1.2, r * 0.4); }
  ];
  function ve(c, b, x, y) {
    const now = performance.now(), dt = Math.min(0.05, (now - truoc) / 1000); truoc = now;
    if (BO[b] && (cho -= dt) <= 0) { cho = 0.35; mot(b, x, y - 30, 26, 0.3); }   // lấp lánh nhẹ quanh người khi cầm đồ sự kiện
    for (const p of P) {
      if (p.t >= p.d) continue;
      p.t += dt; p.vy += 90 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.a += p.va * dt;
      c.save(); c.globalAlpha = Math.max(0, Math.min(1, (p.d - p.t) / 0.25)); c.translate(p.x, p.y); c.rotate(p.a); VE[p.k](c, p.r); c.restore();
    }
  }
  return { phun, ve };
})();
