// Bộ "bút mực": nét tay run nhẹ, viền chồng hai lần, gạch chéo tạo khối.
// Mọi ngẫu nhiên đều theo seed nên hình không nhấp nháy và giống nhau trên mọi máy.
export const INK = '#140d08';
const TAU = Math.PI * 2;

export function rng(seed) {
  return () => {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Chia nhỏ từng cạnh rồi xê dịch để đường không thẳng như thước kẻ. */
export function rough(points, r, amp = 2, closed = true, seg = 14) {
  const out = [];
  const n = closed ? points.length : points.length - 1;
  for (let i = 0; i < n; i++) {
    const [ax, ay] = points[i], [bx, by] = points[(i + 1) % points.length];
    const steps = Math.max(1, Math.round(Math.hypot(bx - ax, by - ay) / seg));
    for (let s = 0; s < steps; s++) {
      const t = s / steps;
      out.push([ax + (bx - ax) * t + (r() - 0.5) * amp * 2, ay + (by - ay) * t + (r() - 0.5) * amp * 2]);
    }
  }
  if (!closed) out.push(points[points.length - 1]);
  return out;
}

export function trace(g, pts, closed = true) {
  g.beginPath();
  pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  if (closed) g.closePath();
}

export const oval = (x, y, rx, ry, n = 18) =>
  Array.from({ length: n }, (_, i) => [x + Math.cos((i / n) * TAU) * rx, y + Math.sin((i / n) * TAU) * ry]);

/** Nét mực hở (cành, ký tự, giáo...). */
export function line(g, pts, r, width = 3, color = INK, amp = 1) {
  g.lineCap = g.lineJoin = 'round';
  g.strokeStyle = color; g.lineWidth = width;
  trace(g, rough(pts, r, amp, false, 10), false);
  g.stroke();
}

/** Gạch chéo trong vùng đang clip. */
export function hatch(g, r, x, y, w, h, { gap = 6, width = 1.3, color = 'rgba(15,8,4,.55)', slope = 1, cross = false } = {}) {
  g.strokeStyle = color; g.lineWidth = width; g.lineCap = 'round';
  g.beginPath();
  for (let d = -h; d < w; d += gap) {
    const j = () => (r() - 0.5) * gap * 0.6;
    g.moveTo(x + d + j(), y + (slope > 0 ? h : 0));
    g.lineTo(x + d + h + j(), y + (slope > 0 ? 0 : h));
  }
  g.stroke();
  if (cross) hatch(g, r, x, y, w, h, { gap: gap * 1.4, width, color, slope: -slope });
}

/**
 * Đa giác tô màu + bóng gạch chéo + viền mực.
 * shade: phần bên phải (0..1) bị đổ bóng, tạo khối dưới nguồn sáng từ trái.
 */
export function blob(g, r, points, fill, { width = 3.5, amp = 1.4, shade = 0.42, gap = 4.5 } = {}) {
  const pts = rough(points, r, amp);
  trace(g, pts);
  g.fillStyle = fill; g.fill();
  if (shade > 0) {
    const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
    const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    const sx = x1 - (x1 - x0) * shade;
    g.save();
    g.clip();
    g.fillStyle = 'rgba(12,6,4,.3)';
    g.fillRect(sx, y0, x1 - sx, y1 - y0);
    hatch(g, r, sx - 3, y0, x1 - sx + 3, y1 - y0, { gap });
    g.restore();
  }
  g.lineJoin = g.lineCap = 'round'; g.strokeStyle = INK;
  trace(g, pts); g.lineWidth = width; g.stroke();
  trace(g, rough(points, r, amp * 1.3)); g.lineWidth = width * 0.35; g.stroke();   // nét phác chồng
}
