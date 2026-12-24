// Mắt đỏ rình trong tối: chỉ có từng cặp mắt nét mực, mở từ từ, chớp lệch nhau rồi lặng lẽ áp sát.
import { INK, rng, line, blob, trace } from './ink.js';

const SPOTS = [[-190, -60], [180, -120], [200, 55], [-170, 100], [10, -260]];   // quanh nhân vật, đơn vị thế giới
const FADE = 0.35;                       // giây để mắt nhắm lại khi cắn xong hoặc khi người chạy vào sáng
const sprites = [];
const seen = new WeakMap();              // stalk -> lúc còn hoạt động gần nhất

const ease = (v) => { const k = Math.max(0, Math.min(1, v)); return k * k * (3 - 2 * k); };

/** Một cặp mắt xếch, hai bên hơi lệch nhau. Vẽ sẵn một lần cho nhẹ máy. */
function pair(seed) {
  const c = document.createElement('canvas');
  c.width = 192; c.height = 96;
  const g = c.getContext('2d'), r = rng(71 + seed * 13);
  g.setTransform(3, 0, 0, 3, 96, 48);
  for (const d of [-1, 1]) {
    const h = 0.8 + r() * 0.3;
    const eye = [[d * 4, 2], [d * 10, -4 * h], [d * 24, -8 * h], [d * 20, 1], [d * 12, 5 * h]];
    blob(g, r, eye, '#d92c1b', { width: 2.2, amp: 0.6, shade: 0 });
    g.save(); trace(g, eye); g.clip();
    line(g, [[d * 13, -6], [d * 13, 6]], r, 2.4, INK, 0.3);              // đồng tử dọc
    g.restore();
    line(g, [[d * 3, -1], [d * 26, -11 * h]], r, 1.6, '#6e1a12', 0.5);     // mí trên
  }
  return c;
}

export function drawStalkers(g, x, y, zoom, st, warn, time) {
  if (st.active) seen.set(st, time);
  const gone = time - (seen.get(st) ?? -Infinity);
  if (gone >= FADE) return;
  const left = 1 - ease(gone / FADE);
  const k = Math.min(1, st.t / warn), near = 1 - 0.25 * ease(k);
  const s = Math.max(0.8, zoom * 1.6) * (1 + 0.35 * ease(k));
  g.save();
  SPOTS.forEach(([dx, dy], i) => {
    const open = ease((st.t - i * 0.22) / 0.4) * left;        // mở lần lượt
    if (open <= 0) return;
    const beat = (time + i * 0.57) % (1.1 + i * 0.23);        // mỗi cặp chớp một nhịp
    const lid = open * (beat < 0.18 ? 1 - Math.sin((beat / 0.18) * Math.PI) * 0.95 : 1);
    const ex = x + dx * near * zoom;
    const ey = y - 50 * zoom + (dy + 50) * near * zoom + Math.sin(time * 1.6 + i * 2) * 3 * zoom;   // trôi nhẹ
    sprites[i] ??= pair(i);
    g.globalAlpha = open;
    g.drawImage(sprites[i], ex - 26 * s, ey - 13 * s * lid, 52 * s, 26 * s * lid);
  });
  g.restore();
}
