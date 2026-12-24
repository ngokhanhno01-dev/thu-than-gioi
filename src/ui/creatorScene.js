// Cảnh nền u ám của màn tạo nhân vật.
import { INK, rng, line } from '../render/ink.js';

function tree(g, r, x, y, len, angle, width) {
  if (width < 1.2) return;
  const ex = x + Math.cos(angle) * len, ey = y + Math.sin(angle) * len;
  line(g, [[x, y], [ex, ey]], r, width, INK, 1.6);
  for (const d of [-0.6, 0.5]) tree(g, r, ex, ey, len * (0.62 + r() * 0.2), angle + d + (r() - 0.5) * 0.5, width * 0.55);
}

export function drawNight(g, w, h, foot, t) {
  g.fillStyle = '#080b0d'; g.fillRect(0, 0, w, h);
  const mx = w * 0.74, my = h * 0.17, m = Math.min(w, h) * 0.09;
  const halo = g.createRadialGradient(mx, my, m, mx, my, m * 4);
  halo.addColorStop(0, 'rgba(150,170,140,.28)');
  halo.addColorStop(1, 'rgba(150,170,140,0)');
  g.fillStyle = halo; g.fillRect(0, 0, w, h);
  g.fillStyle = '#b9c2a4'; g.beginPath(); g.arc(mx, my, m, 0, 7); g.fill();
  g.fillStyle = 'rgba(70,82,62,.45)';                   // vết rỗ trên mặt trăng
  for (const [x, y, k] of [[-0.35, -0.2, 0.28], [0.3, 0.25, 0.2], [0.15, -0.45, 0.13]]) {
    g.beginPath(); g.arc(mx + x * m, my + y * m, k * m, 0, 7); g.fill();
  }
  const sky = g.createLinearGradient(0, h * 0.35, 0, foot + 20);    // chân trời nhạt cho bóng cây nổi lên
  sky.addColorStop(0, 'rgba(70,90,80,0)');
  sky.addColorStop(1, 'rgba(70,90,80,.45)');
  g.fillStyle = sky; g.fillRect(0, 0, w, h);

  const r = rng(41);                                     // seed cố định: cây không rung
  g.save();
  tree(g, r, w * 0.06, foot + 10, h * 0.24, -1.45, 13);
  tree(g, r, w * 0.95, foot + 10, h * 0.19, -1.72, 10);
  g.restore();

  // từng đôi mắt mở ra rồi nhắm lại trong bóng tối
  [[0.17, 0.3, 0], [0.86, 0.46, 2.1], [0.09, 0.66, 4.3]].forEach(([x, y, phase]) => {
    const open = (t + phase) % 7;
    if (t && (open > 3 || (open > 1.4 && open < 1.55))) return;
    g.fillStyle = '#e8b23c';
    for (const d of [-6, 6]) { g.beginPath(); g.ellipse(w * x + d, h * y, 3.2, 1.8, d * 0.03, 0, 7); g.fill(); }
  });
}

export function drawFog(g, w, foot, t) {
  g.fillStyle = 'rgba(150,170,165,.07)';
  for (let i = 0; i < 7; i++) {
    const x = ((i * 0.19 + t * (0.012 + (i % 3) * 0.006)) % 1.4 - 0.2) * w;
    g.beginPath(); g.ellipse(x, foot + 8 + (i % 3) * 9, w * 0.24, 11 + (i % 2) * 6, 0, 0, 7); g.fill();
  }
}

/** Khung chân dung bằng cành gỗ đen cong queo, buộc dây ở góc. */
export function drawFrame(g, w, h) {
  const r = rng(77), m = 12;
  const corners = [[m, m + 4], [w - m - 3, m], [w - m, h - m - 5], [m + 4, h - m]];
  corners.forEach(([ax, ay], i) => {
    const [bx, by] = corners[(i + 1) % 4];
    const dx = (bx - ax) * 0.07, dy = (by - ay) * 0.07;                 // đầu cành thò quá góc
    const bend = (k) => [ax + (bx - ax) * k + (r() - 0.5) * 7, ay + (by - ay) * k + (r() - 0.5) * 7];
    const pts = [[ax - dx, ay - dy], bend(0.3), bend(0.62), [bx + dx, by + dy]];
    line(g, pts, r, 13, INK, 2);
    line(g, pts, r, 6, '#3d2a1b', 1.6);
    for (let j = 0; j < 3; j++) line(g, pts, r, 1.2, j ? INK : '#7a5a38', 3);   // thớ gỗ
  });
  corners.forEach(([x, y]) => {
    for (let i = -2; i <= 2; i++) line(g, [[x - 10 + i * 2.5, y - 8], [x + 10 + i * 2.5, y + 8]], r, 2, '#a08a5c', 1.5);
  });
}
