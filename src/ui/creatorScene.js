// Cảnh màn tạo nhân vật: một khu rừng đêm liền mạch, bảng gỗ treo dây, tất cả vẽ bằng nét mực của game.
import { INK, rng, line, blob, oval, hatch } from '../render/ink.js';

function tree(g, r, x, y, len, angle, width) {
  if (width < 1.5) return;
  const ex = x + Math.cos(angle) * len, ey = y + Math.sin(angle) * len;
  line(g, [[x, y], [ex, ey]], r, width, INK, 2);
  if (width > 6) line(g, [[x, y], [ex, ey]], r, width * 0.3, '#3a2c1c', 2.5);
  for (const d of [-0.6, 0.5]) tree(g, r, ex, ey, len * (0.62 + r() * 0.2), angle + d + (r() - 0.5) * 0.5, width * 0.55);
}

/** Phần đứng yên: trời, trăng, cây, đất. Vẽ một lần cho mỗi cỡ màn hình. */
export function paintBackdrop(g, w, h, foot, cx) {
  const r = rng(41);
  const sky = g.createLinearGradient(0, 0, 0, foot);
  sky.addColorStop(0, '#0c0f0e');
  sky.addColorStop(1, '#3b4034');
  g.fillStyle = sky; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 90; i++) line(g, [[r() * w, r() * foot], [r() * w * 0.04 + r() * w, r() * foot]].map(([x, y], j, a) => (j ? [a[0][0] + 14, a[0][1] - 9] : [x, y])), r, 1, 'rgba(10,8,5,.35)');   // vệt cọ trên trời
  blob(g, r, oval(cx - h * 0.38, h * 0.14, h * 0.085, h * 0.085, 16), '#c3bd94', { width: 3, amp: 2, shade: 0.35, gap: 6 });
  for (let i = 0; i < 9; i++) tree(g, r, (i / 8) * w + (r() - 0.5) * 30, foot - 6, h * (0.09 + r() * 0.05), -1.57 + (r() - 0.5) * 0.4, 6);   // rừng xa
  g.fillStyle = 'rgba(59,64,52,.55)'; g.fillRect(0, 0, w, foot);
  tree(g, r, 14, foot + 20, h * 0.27, -1.4, 22);
  tree(g, r, w - 8, foot + 20, h * 0.25, -1.75, 20);
  const ground = [[-20, foot - 4], [w * 0.2, foot - 14], [w * 0.45, foot + 2], [w * 0.72, foot - 10], [w + 20, foot - 2], [w + 20, h + 20], [-20, h + 20]];
  blob(g, r, ground, '#2b2416', { width: 5, amp: 3, shade: 0 });
  hatch(g, r, 0, foot + 8, w, h - foot, { gap: 11, color: 'rgba(8,5,2,.5)' });
  for (let i = 0; i < 90; i++) {                                          // cỏ úa
    const x = r() * w, y = foot - 4 + r() * (h - foot);
    for (const d of [-5, 0, 5]) line(g, [[x, y], [x + d, y - 7 - r() * 8]], r, 1.8, i % 3 ? '#15100a' : '#6b5a30');
  }
}

/** Bảng ván gỗ treo bằng hai sợi dây, đúng khung của phần lựa chọn. */
export function paintBoard(g, { x, y, width: w, height: h }) {
  const r = rng(77);
  blob(g, r, [[x - 7, y - 5], [x + w * 0.5, y - 8], [x + w + 8, y - 4], [x + w + 5, y + h * 0.5], [x + w + 7, y + h + 7], [x + w * 0.5, y + h + 5], [x - 6, y + h + 8], [x - 4, y + h * 0.5]],
    '#1c130c', { width: 5, amp: 2.4, shade: 0 });                    // khung gỗ đen
  for (const k of [0.12, 0.88]) line(g, [[x + w * k + 4, -10], [x + w * k, y + 16]], r, 4, '#8d7747', 1.5);
  const n = 4, ph = h / n;
  for (let i = 0; i < n; i++) {
    const top = y + i * ph, a = (r() - 0.5) * 12, b = (r() - 0.5) * 12;
    blob(g, r, [[x + a, top], [x + w + b, top + 2], [x + w + b - 4, top + ph + 2], [x + a + 3, top + ph]], i % 2 ? '#34261a' : '#3b2c1d', { width: 4, amp: 1.8, shade: 0 });
    for (let j = 0; j < 5; j++) {
      const lx = x + 14 + r() * w * 0.7, ly = top + 6 + r() * (ph - 12);
      line(g, [[lx, ly], [lx + 25 + r() * 50, ly + (r() - 0.5) * 4]], r, 1.2, 'rgba(10,6,2,.6)');
    }
    g.save();                                                         // gạch bóng đan chéo ở mép phải
    g.beginPath(); g.rect(x + w * 0.86, top + 3, w * 0.13, ph - 4); g.clip();
    hatch(g, r, x + w * 0.86, top, w * 0.14, ph, { gap: 7, color: 'rgba(8,4,2,.3)', cross: true });
    g.restore();
    for (const nx of [x + 14, x + w - 14]) blob(g, r, oval(nx, top + ph / 2, 3, 3, 7), '#8a8270', { width: 2, shade: 0 });
  }
}

/** Ảnh nền nút: mảnh gỗ cưa tay, dùng cùng nét mực (trả về data URL cho CSS). */
export function woodImage(fill, grain, seed = 5) {
  const c = Object.assign(document.createElement('canvas'), { width: 120, height: 80 });
  const g = c.getContext('2d'), r = rng(seed);
  blob(g, r, [[7, 8], [60, 5], [113, 9], [109, 40], [114, 72], [58, 75], [6, 71], [11, 40]], fill, { width: 5, amp: 2, shade: 0 });
  for (const [x, y] of [[18, 17], [62, 14], [30, 64], [74, 66]]) line(g, [[x, y], [x + 28, y + 1]], r, 1.5, grain);
  return `url(${c.toDataURL()})`;
}

/** Phần động: từng đôi mắt mở ra rồi nhắm lại, và sương trôi. */
export function drawEyes(g, w, h, t) {
  [[0.06, 0.52, 0], [0.4, 0.4, 2.1], [0.035, 0.72, 4.3]].forEach(([x, y, phase]) => {
    const open = (t + phase) % 7;
    if (t && (open > 3 || (open > 1.4 && open < 1.55))) return;
    g.fillStyle = '#e8b23c';
    for (const d of [-6, 6]) { g.beginPath(); g.ellipse(w * x + d, h * y, 3.2, 1.8, d * 0.03, 0, 7); g.fill(); }
  });
}

export function drawFog(g, w, foot, t) {
  g.fillStyle = 'rgba(160,170,140,.07)';
  for (let i = 0; i < 9; i++) {
    const x = ((i * 0.15 + t * (0.012 + (i % 3) * 0.006)) % 1.4 - 0.2) * w;
    g.beginPath(); g.ellipse(x, foot + 8 + (i % 3) * 9, w * 0.14, 9 + (i % 2) * 5, 0, 0, 7); g.fill();
  }
}
