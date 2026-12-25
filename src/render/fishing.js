// Dây câu và phao, vẽ bằng nét mực.
import { INK, rng, line, blob, oval } from './ink.js';
import { rodTip } from './sprites.js';

const SWING = 0.42, FLY = 0.45, SPLASH = 0.7;       // giây: vung cần xong mới buông phao, phao bay, nước tóe

/** Nước tóe khi lưỡi câu chạm mặt: vòng nước dựng lên và giọt văng viền mực. */
function splash(g, f, t) {
  const r = rng(47), k = t / SPLASH;
  g.save();
  g.globalAlpha = Math.min(1, (1 - k) * 2);
  for (let i = -3; i <= 3; i++) {                    // tia nước dựng quanh chỗ rơi
    const h = (38 - Math.abs(i) * 6) * Math.sin(Math.min(1, k * 1.8) * Math.PI), x = f.x + i * (7 + k * 9);
    if (h < 4) continue;
    const pts = [[x, f.y + 3], [x + i * 2, f.y - h * 0.6], [x + i * 5, f.y - h]];
    line(g, pts, r, 7, INK, 0.8);
    line(g, pts, r, 3.2, '#d6e8dc', 0.6);
  }
  for (let i = 0; i < 9; i++) {
    const a = (i - 4) / 4, x = f.x + a * (22 + k * 34), y = f.y - Math.sin(k * Math.PI) * (58 - Math.abs(a) * 24 + (i % 3) * 8);
    blob(g, r, oval(x, y, 3.6, 5, 7), '#9fc4c4', { width: 2.4, amp: 0.5, shade: 0 });
  }
  g.restore();
}

export function drawFishing(g, c) {
  const f = c.fishing;
  if (!f) return;
  const tip = rodTip(c), k = Math.max(0, Math.min(1, (f.t - SWING) / FLY)), down = f.t - SWING - FLY;
  const from = k ? tip : { x: tip.x, y: tip.y + 30 };          // chưa buông: phao còn lủng lẳng ở ngọn cần
  const x = from.x + (f.x - from.x) * k;
  const y = from.y + (f.y - from.y) * k - Math.sin(k * Math.PI) * 90 + (k === 1 ? Math.sin(down * 3) * 2.5 : 0);
  const sag = k === 1 ? 18 : k ? -14 : 0;
  g.save();
  g.lineCap = 'round';
  for (const [color, width] of [[INK, 3.5], ['#d8cfae', 1.3]]) {
    g.strokeStyle = color; g.lineWidth = width;
    g.beginPath(); g.moveTo(tip.x, tip.y); g.quadraticCurveTo((tip.x + x) / 2, (tip.y + y) / 2 + sag, x, y - 9); g.stroke();
  }
  const r = rng(91);
  if (k === 1) {                                     // vòng gợn lan ra
    for (let i = 0; i < 2; i++) {
      const t = (down * 0.6 + i / 2) % 1;
      g.globalAlpha = (1 - t) * 0.8;
      line(g, oval(f.x, f.y + 4, 14 + t * 34, 5 + t * 12, 14).concat([[f.x + 14 + t * 34, f.y + 4]]), r, 2.4, '#d6e8dc', 1);
    }
    g.globalAlpha = 1;
  }
  blob(g, r, [[x - 8, y], [x - 6, y - 8], [x, y - 11], [x + 6, y - 8], [x + 8, y]], '#8e3a2f', { width: 2.6, amp: 0.7, shade: 0.4 });
  blob(g, r, [[x - 8, y], [x + 8, y], [x + 4, y + 6], [x - 4, y + 6]], '#e6e0cf', { width: 2.4, amp: 0.6, shade: 0.3 });
  line(g, [[x, y - 11], [x + 1, y - 18]], r, 2.4, INK, 0.5);
  if (k === 1 && down < SPLASH) splash(g, f, down);
  g.restore();
}
