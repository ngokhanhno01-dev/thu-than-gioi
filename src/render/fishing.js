// Dây câu và phao, vẽ bằng nét mực.
import { INK, rng, line, blob, oval } from './ink.js';
import { rodTip } from './sprites.js';

const FLY = 0.45;                                   // giây phao bay từ ngọn cần xuống nước

export function drawFishing(g, c) {
  const f = c.fishing;
  if (!f) return;
  const tip = rodTip(c), k = Math.min(1, f.t / FLY), down = f.t - FLY;
  const x = tip.x + (f.x - tip.x) * k;
  const y = tip.y + (f.y - tip.y) * k - Math.sin(k * Math.PI) * 90 + (k === 1 ? Math.sin(down * 3) * 2.5 : 0);
  const sag = k === 1 ? 18 : -14;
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
  g.restore();
}
