// Mắt đỏ rình trong tối: vẽ sau lớp bóng tối, cùng nét bút mực với cả game. Càng gần lúc cắn càng áp sát.
import { INK, rng, line, blob } from './ink.js';

const SPOTS = [[-190, -60], [180, -120], [200, 55], [-170, 100], [10, -260]];   // quanh nhân vật, đơn vị thế giới
const sprites = [];

/** Bóng quái lông xù, mắt lệch viền mực, hàm răng nhọn. Vẽ sẵn một lần cho nhẹ máy. */
function creature(seed) {
  const c = document.createElement('canvas');
  c.width = 192; c.height = 168;
  const g = c.getContext('2d'), r = rng(71 + seed * 13);
  g.setTransform(3, 0, 0, 3, 96, 78);
  const fur = Array.from({ length: 26 }, (_, i) => {
    const a = (i / 26) * Math.PI * 2, k = i % 2 ? 0.72 : 1 + r() * 0.22;
    return [Math.cos(a) * 27 * k, Math.sin(a) * 21 * k];
  });
  blob(g, r, fur, '#0d0807', { width: 2.2, amp: 1.4, shade: 0 });
  for (const [x, y] of fur.filter((_, i) => !(i % 2))) line(g, [[x * 0.8, y * 0.8], [x * 1.15, y * 1.15]], r, 1.3, '#4a1712', 1);   // nét cào
  for (const d of [-1, 1]) {
    const h = d < 0 ? 1 : 0.8;                        // hai mắt không đều
    const eye = [[d * 2, 0], [d * 8, -7 * h], [d * 19, -10 * h], [d * 16, 0], [d * 9, 4 * h]];
    blob(g, r, eye, '#c9261a', { width: 2.4, amp: 0.7, shade: 0.3, gap: 3 });
    line(g, [[d * 10, -5 * h], [d * 10, 2 * h]], r, 2, INK, 0.4);
    line(g, [[d * 1, -5], [d * 20, -15 * h]], r, 2.6, '#6e1a12', 0.6);   // chân mày quặp
  }
  const teeth = [[-13, 10], [-9, 15], [-6, 10], [-2, 16], [2, 10], [6, 15], [9, 10], [13, 13]];
  line(g, teeth, r, 1.6, '#cfc39a', 0.5);
  return c;
}

export function drawStalkers(g, x, y, zoom, st, warn, time) {
  const k = Math.min(1, st.t / warn);
  g.save();
  SPOTS.forEach(([dx, dy], i) => {
    const show = Math.min(1, (k * 8 - i) / 1.5);      // hiện từng đôi một
    if (show <= 0) return;
    const near = 1 - 0.25 * k * k;
    const ex = x + dx * near * zoom + Math.sin(time * 31 + i) * k * 2;
    const ey = y - 50 * zoom + (dy + 50) * near * zoom;
    const s = Math.max(0.8, zoom * 1.6) * (1 + 0.5 * k);
    g.globalAlpha = show;
    sprites[i] ??= creature(i);
    g.drawImage(sprites[i], ex - 26 * s, ey - 21 * s, 52 * s, 45.5 * s);
  });
  g.restore();
}
