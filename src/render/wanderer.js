// Người chơi: chibi phác bút mực. Gốc (0,0) ở chân; 'side' quay mặt sang phải.
import { blob, INK, rng } from './ink.js';

import { HAIR_COLORS, normalizeLook } from '../entities/look.js';

const SKIN = '#d6cbaa', SKIN_SH = '#8f8066';
let HAIR = '#17110f', HAIR_SH = '#3a2d27', HAIR_HI = '#7a675a';   // đổi theo màu tóc đang vẽ
const CLOTH = '#75633f', CLOTH_SH = '#443620', SHORTS = '#372a1f';

/** Đường cong mượt đi qua các điểm (Catmull-Rom). */
function curve(p, closed = false, n = 8) {
  const out = [], len = p.length;
  const at = (i) => p[closed ? (i + len) % len : Math.max(0, Math.min(len - 1, i))];
  for (let i = 0; i < (closed ? len : len - 1); i++) {
    const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
    for (let s = 0; s < n; s++) {
      const t = s / n, t2 = t * t, t3 = t2 * t;
      out.push([0, 1].map((k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t
        + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
    }
  }
  out.push(closed ? out[0] : p[len - 1]);
  return out;
}

/** Một nét bút: phình giữa, nhọn hai đầu, dày mỏng không đều. */
function nib(g, r, pts, w, color = INK, jit = 0.85) {
  const s = curve(pts), L = [], R = [], ph = r() * 6, bias = 0.35 + r() * 0.3;
  s.forEach(([x, y], i) => {
    const u = i / (s.length - 1);
    const a = s[Math.max(0, i - 1)], b = s[Math.min(s.length - 1, i + 1)];
    const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const nx = -(b[1] - a[1]) / d, ny = (b[0] - a[0]) / d;
    const k = u < bias ? u / bias : (1 - u) / (1 - bias);
    const h = (w / 2) * Math.pow(Math.max(0, k), 0.45) * (1 + 0.28 * Math.sin(u * 9 + ph));
    const j = (r() - 0.5) * jit;
    L.push([x + nx * (h + j), y + ny * (h + j)]);
    R.push([x - nx * (h - j), y - ny * (h - j)]);
  });
  g.fillStyle = color; g.beginPath();
  [...L, ...R.reverse()].forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.fill();
}

/** Nét chính + một nét phác lệch chồng lên. */
function sketch(g, r, pts, w) {
  nib(g, r, pts, w);
  const dx = (r() - 0.5) * 2.4, dy = (r() - 0.5) * 2.4;
  nib(g, r, pts.map(([x, y]) => [x + dx, y + dy]), w * 0.32);
  nib(g, r, pts.map(([x, y]) => [x - dy * 1.4, y + dx * 1.4]), w * 0.22);              // nét cào thứ ba
}

function fill(g, pts, color, smooth = true) {
  const s = smooth ? curve(pts, true) : pts;
  g.fillStyle = color; g.beginPath();
  s.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.closePath(); g.fill();
}

/** Tô hình + bóng gạch mảnh bên phải + viền nhiều nét rời. */
function shape(g, r, pts, color, shade, { w = 2.6, smooth = true, hatchFrom = 0.46 } = {}) {
  fill(g, pts, color, smooth);
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  const sx = x0 + (x1 - x0) * hatchFrom;
  g.save(); g.clip();
  for (let y = y0; y < y1 + 8; y += 2.9) {
    const x = sx + (r() - 0.3) * 6;
    nib(g, r, [[x, y], [x1 + 3, y - 6 - r() * 3]], 1.7, shade);
    if (r() < 0.45) nib(g, r, [[x1 - (x1 - x) * 0.6, y - 6], [x1 + 2, y + 2]], 1, shade);   // gạch đan chéo
  }
  for (let i = 0; i < 14; i++) {                                                             // vết bẩn li ti
    const x = x0 + r() * (x1 - x0), y = y0 + r() * (y1 - y0);
    nib(g, r, [[x, y], [x + 1 + r() * 2, y - 1 - r() * 2]], 0.9, 'rgba(45,30,15,.4)');
  }
  g.restore();
  pts.forEach((p, i) => {
    const a = pts[(i - 1 + pts.length) % pts.length], b = pts[(i + 1) % pts.length], c = pts[(i + 2) % pts.length];
    const lead = smooth ? [p[0] + (p[0] - a[0]) * 0.1, p[1] + (p[1] - a[1]) * 0.1] : p;
    const mid = [(p[0] + b[0]) / 2 + (smooth ? (b[0] - a[0] - c[0] + p[0]) / 16 : 0),
                 (p[1] + b[1]) / 2 + (smooth ? (b[1] - a[1] - c[1] + p[1]) / 16 : 0)];
    sketch(g, r, [lead, mid, [b[0] + (b[0] - p[0]) * 0.14, b[1] + (b[1] - p[1]) * 0.14]], w);
  });
}

let flow = [0, 0];                                       // độ văng của ngọn tóc theo nhịp bước

let thin = 1;                                            // ép mỏng tóc sau gáy khi nhìn ngang
const slim = ([x, y]) => [x < 0 ? x * thin : x, y];

/** Lọn tóc: gốc trái, gốc phải, ngọn, và độ cong của hai mép. */
function lock(g, r, a, b, tip, bend, stray = true) {
  const [ax, ay] = slim(a), [bx, by] = slim(b), [tx0, ty0] = slim(tip);
  const k = thin < 1 && tip[0] > 0 && tip[1] > -100 ? 0.1 : 1;          // tóc mái không hất che mắt
  const tx = tx0 + flow[0] * k, ty = ty0 + flow[1] * k;
  const mx = (ax + bx) / 2, my = (ay + by) / 2;
  const d = Math.hypot(tx - mx, ty - my) || 1, nx = -(ty - my) / d, ny = (tx - mx) / d;
  const side = (x, y, k) => [(x + tx) / 2 + nx * bend * k, (y + ty) / 2 + ny * bend * k];
  const e1 = [[ax, ay], side(ax, ay, 1), [tx, ty]], e2 = [[bx, by], side(bx, by, 0.7), [tx, ty]];
  g.fillStyle = HAIR; g.beginPath();
  [...curve(e1), ...curve(e2).reverse()].forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.fill();
  nib(g, r, e1, 2.8); nib(g, r, e2, 2.2);
  // nét xước tràn quá ngọn
  const over = [tx + (tx - mx) * 0.1 + nx * bend * -0.12, ty + (ty - my) * 0.1 + ny * bend * -0.12];
  if (stray) nib(g, r, [[mx + (ax - mx) * 1.2, my + (ay - my) * 1.2], side(ax, ay, 1.3), over], 1);
  nib(g, r, [[mx, my], side(mx, my, 0.85), [tx - (tx - mx) * 0.2, ty - (ty - my) * 0.2]], 0.6, HAIR_HI);
  if (stray) nib(g, r, [[tx - (tx - mx) * 0.3, ty - (ty - my) * 0.3], [tx + nx * 4, ty + ny * 4], [tx + (tx - mx) * 0.22 + nx * 6, ty + (ty - my) * 0.22 + ny * 6]], 0.9);   // sợi xổ
}

/** Que mực thon dần từ w0 đến w1, thêm một nét phác lệch. */
function stick(g, r, pts, w0, w1) {
  const c = curve(pts), L = [], R = [];
  c.forEach(([x, y], i) => {
    const a = c[Math.max(0, i - 1)], b = c[Math.min(c.length - 1, i + 1)];
    const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const h = (w0 + (w1 - w0) * (i / (c.length - 1))) / 2 + (r() - 0.5) * 0.5;
    L.push([x - (b[1] - a[1]) / d * h, y + (b[0] - a[0]) / d * h]);
    R.push([x + (b[1] - a[1]) / d * h, y - (b[0] - a[0]) / d * h]);
  });
  fill(g, [...L, ...R.reverse()], INK, false);
  nib(g, r, pts.map(([x, y]) => [x + 1.3, y - 0.6]), 0.9);
}

/** Chân que, bàn chân đất nhỏ và nhọn. */
function leg(g, r, hip, foot, toe, bend = 1.6) {
  const [x, y] = foot, d = toe || 1;
  stick(g, r, [hip, [(hip[0] + x) / 2 + d * bend, (hip[1] + y) / 2], [x, y]], 4.3, 2.2);
  fill(g, [[x - 2.5 * d, y - 2], [x + 2 * d, y - 2], [x + 10 * d, y + 2.5], [x + 1 * d, y + 3.2], [x - 3 * d, y + 2]], INK, false);
  nib(g, r, [[x, y + 1], [x + 5 * d, y + 3], [x + 8 * d, y + 4.5]], 1.6);                  // ngón chân
}

/** Tay que thò ra từ ống áo rách, ngón dài nhọn. */
function arm(g, r, sh, hand, out, bent, point = [0, 1]) {   // point: hướng các ngón chĩa
  const [x, y] = hand;
  const elbow = bent || [(sh[0] + x) / 2 + out * 2.2, (sh[1] + y) / 2];
  stick(g, r, [sh, elbow, hand], 3.5, 1.8);
  const [px, py] = point;
  const at = (a, d) => [x + a * py + d * px, y - a * px + d * py];          // a: ngang bàn tay, d: theo hướng ngón
  for (const [a, d] of [[-4.5, 6], [-0.5, 9], [4, 6.5]]) nib(g, r, [at(0, -1.5), at(a * 0.6, d * 0.4), at(a, d)], 2.2);
  const k = 0.42;                                                                          // ống tay áo
  const ex = sh[0] + (elbow[0] - sh[0]) * k * 1.6, ey = sh[1] + (elbow[1] - sh[1]) * k * 1.6;
  shape(g, r, [[sh[0] - 3.5, sh[1] - 2], [sh[0] + 3.5, sh[1] - 2], [ex + 4.5, ey + 1], [ex, ey - 1.5], [ex - 4.5, ey + 1.5]],
    cloth[0], cloth[1], { w: 1.6, smooth: false });
}

/** Tay với tới một điểm (cầm chèo…): đúng kiểu tay que, ống áo rách như khi đứng trên bờ. */
export function paintReachingArm(g, r, sh, hand, out, female) {
  cloth = female ? [DRESS, DRESS_SH] : [CLOTH, CLOTH_SH];
  arm(g, r, sh, hand, out, [(sh[0] + hand[0]) / 2 + out * 4, (sh[1] + hand[1]) / 2 + 6]);
}

/** Hốc mắt trũng và nếp nhăn dưới mắt: mặt nào cũng có, kể cả mặt hiền. */
function socket(g, r, x, y, rx, ry) {
  fill(g, [[x - rx - 4, y - 1], [x - 1, y - ry - 5], [x + rx + 3, y - 2], [x + rx, y + ry + 3], [x, y + ry + 6], [x - rx - 1, y + ry + 2]], 'rgba(58,38,34,.45)');
  for (let i = 0; i < 4; i++) nib(g, r, [[x - rx + i * 3.6, y + ry + 7], [x - rx + i * 3.6 + 3, y + ry + 2]], 0.8);
}

/** Mảng màu nhỏ (lưỡi, miệng há, giọt nước…): luôn có viền mực run và vài nét gạch, không để phẳng. */
function inked(g, r, pts, color) {
  fill(g, pts, color);
  nib(g, r, [...pts, pts[0]], 2.2);
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
  const cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2, w = Math.max(...xs) - cx;
  for (const d of [-2.5, 1.5]) nib(g, r, [[cx + w * 0.15, cy + d + 2], [cx + w * 0.7, cy + d - 1]], 0.8);
}

function eye(g, r, x, y, rx, ry, look, shut) {
  if (shut) { nib(g, r, [[x - rx - 1, y], [x, y + 4], [x + rx + 1, y - 0.5]], 3.6); return; }   // chớp mắt
  socket(g, r, x, y, rx, ry);
  fill(g, [[x - rx, y], [x, y - ry], [x + rx, y], [x, y + ry]], '#fbf8ec');
  g.fillStyle = INK; g.beginPath(); g.ellipse(x + look, y + 1.2, rx * 0.5, ry * 0.58, 0, 0, 7); g.fill();
  g.fillStyle = '#fbf8ec'; g.beginPath(); g.arc(x + look - 1.3, y - 0.6, 1.2, 0, 7); g.fill();
  nib(g, r, [[x - rx - 2, y + 1], [x - rx * 0.5, y - ry], [x + rx * 0.5, y - ry - 0.5], [x + rx + 2, y - 1]], 4);   // mí trên nặng
  nib(g, r, [[x - rx, y], [x - rx * 0.3, y + ry + 0.5], [x + rx, y + 1]], 1.7);
  nib(g, r, [[x - rx * 0.2, y + ry + 2.5], [x + rx * 0.9, y + ry + 0.5]], 0.9);                                       // quầng mắt
}

/** Búi, đuôi, bím: các phần tóc thêm ngoài khối đầu. */
function bun(g, r, x, y, k) {
  const pts = [[-11, 2], [-13, -10], [-3, -17], [10, -13], [13, -2], [6, 5], [-5, 5]].map(([a, b]) => [x + a * k, y + b * k]);
  shape(g, r, pts, HAIR, HAIR_SH, { w: 2.6 });
  nib(g, r, [[x - 6 * k, y - 8 * k], [x + 2 * k, y - 4 * k], [x + 8 * k, y - 9 * k]], 1.3, HAIR_HI);
  nib(g, r, [[x - 19 * k, y - 16 * k], [x + 19 * k, y + 3 * k]], 3.4);                     // trâm cài
}

function braid(g, r, x, y, dir) {
  let px = x, py = y;
  for (let i = 0; i < 5; i++) {
    const s = 8.5 - i;
    px += dir * 1.6 + flow[0] * 0.12; py += s * 1.25 + flow[1] * 0.08;
    shape(g, r, [[px - s, py - 2], [px - s * 0.3, py - s], [px + s, py - 2], [px + s * 0.3, py + s * 0.8]], HAIR, HAIR_SH, { w: 2, smooth: false });
  }
  lock(g, r, [px - 3, py + 2], [px + 3, py + 2], [px + dir * 3, py + 16], dir * 3, false);
  nib(g, r, [[px - 5, py + 2], [px + 5, py + 3]], 3.2, RIBBON);
}

function ponytail(g, r, side, back) {
  if (side) {
    lock(g, r, [-20, -96], [-25, -78], [-52, -52], 14);
    lock(g, r, [-22, -92], [-26, -76], [-42, -36], 9);
  } else if (back) {
    lock(g, r, [-11, -88], [11, -88], [-4, -30], 13);
    lock(g, r, [-8, -86], [12, -90], [14, -36], -9);
    for (const d of [-1, 1]) shape(g, r, [[0, -88], [d * 12, -95], [d * 11, -81]], RIBBON, '#5e251e', { w: 1.8, smooth: false });
  } else {
    lock(g, r, [14, -96], [26, -84], [46, -50], -13);
    lock(g, r, [18, -90], [26, -76], [35, -40], -8);
  }
}

// Các lọn trên đỉnh đầu của từng kiểu: [gốc trái, gốc phải, ngọn, độ cong].
const CROWN = {
  nam: [
    [[[-27, -76], [-18, -95], [-43, -93], 9], [[-25, -88], [-6, -102], [-27, -117], 9], [[-13, -99], [12, -101], [28, -115], -18], [[8, -102], [25, -89], [39, -102], -7], [[23, -93], [28, -74], [42, -73], -9]],
    [[[-27, -82], [-18, -96], [-34, -90], 4], [[-8, -102], [8, -103], [4, -112], -4], [[20, -96], [28, -82], [34, -92], -4]],
    [[[-27, -80], [-20, -94], [-35, -68], 6], [[22, -93], [28, -78], [36, -66], -6]],
    [[[-28, -78], [-22, -94], [-46, -100], 5], [[-24, -92], [-10, -102], [-30, -126], 6], [[-13, -100], [5, -103], [-6, -134], 4], [[2, -103], [18, -97], [20, -130], -4], [[14, -99], [27, -86], [44, -112], -6], [[24, -92], [29, -76], [48, -84], -5]],
  ],
  nu: [
    null,
    [[[-27, -76], [-18, -95], [-34, -86], 5], [[-8, -102], [10, -102], [6, -110], -4], [[20, -96], [28, -80], [34, -88], -5]],
    [[[-27, -76], [-18, -95], [-36, -82], 6], [[-8, -102], [12, -101], [20, -114], -9]],
    [[[-26, -88], [-6, -102], [-22, -112], 6], [[-13, -99], [12, -101], [20, -111], -10]],
  ],
};
CROWN.nu[0] = CROWN.nam[0];

// Kiểu 4–9. Rễ tre: gai ngắn toả quanh đầu.
const spikes = (from, to, n, len) => Array.from({ length: n }, (_, i) => {
  const a = from + ((to - from) * i) / (n - 1), at = (d, k) => [Math.cos(a + d) * 27 * k, -78 + Math.sin(a + d) * 25 * k];
  return [at(-0.17, 1), at(0.17, 1), at(0.05, len + (i % 3) * 0.14), i % 2 ? 3 : -3];
});
CROWN.nam.push(
  spikes(-3.3, 0.15, 11, 1.55),                                                             // rễ tre
  [[[-14, -98], [0, -104], [-30, -128], 7], [[-7, -102], [7, -104], [-10, -142], 5], [[0, -104], [13, -100], [12, -138], -5], [[7, -101], [19, -95], [30, -122], -6]],  // mào quạ
  CROWN.nu[2],                                                                              // che một mắt
  CROWN.nu[1],                                                                              // rũ rượi
  [],                                                                                       // trọc
  [[[-28, -84], [-10, -101], [-40, -130], -16], [[10, -101], [28, -84], [40, -130], 16]],    // sừng quỷ
);
CROWN.nu.push(
  CROWN.nu[1],                                                                              // che mặt
  CROWN.nu[1],                                                                              // hai búi
  CROWN.nu[1],                                                                              // búi trâm
  [...spikes(-3.4, 0.3, 9, 1.5), [[-20, -92], [-4, -102], [-44, -124], 12], [[4, -102], [20, -92], [42, -128], -14]],  // tổ quạ
  [[[-28, -78], [-18, -96], [-42, -72], 8], [[-12, -100], [6, -103], [-16, -118], 4], [[16, -98], [28, -80], [44, -90], -3]],  // cắt lởm
  CROWN.nu[2],                                                                              // lê đất
);

// Kiểu 10–19.
const fringe = [[[-27, -76], [-10, -100], [-20, -68], 6], [[-18, -96], [2, -103], [-6, -70], 5], [[-4, -103], [18, -97], [8, -70], -4], [[8, -100], [28, -76], [23, -68], -5]];  // mái ngố
CROWN.nam.push(
  spikes(-3.5, 0.4, 17, 1.28),                                                              // chôm chôm
  fringe,
  [[[-4, -103], [-24, -90], [-44, -60], 16], [[4, -103], [24, -90], [44, -60], -16]],        // chẻ ngôi
  CROWN.nu[1],                                                                              // đuôi sam
  [[[-24, -88], [14, -103], [56, -104], -26], [[-28, -78], [-20, -94], [-36, -74], 5]],       // lưỡi liềm
  [[[-4, -103], [18, -97], [34, -122], -9], [[14, -99], [28, -82], [48, -90], -7], [[22, -92], [29, -74], [42, -60], -6]],  // nửa trọc
  [[[-24, -90], [-8, -102], [-12, -146], 15], [[-10, -102], [10, -102], [12, -152], -16], [[8, -102], [26, -86], [30, -136], 12]],  // khói đen
  [],                                                                                       // úp tô
  CROWN.nam[0],                                                                             // cắm dao
  [[[-28, -84], [-14, -98], [-58, -96], -14], [[14, -98], [28, -84], [58, -96], 14]],         // râu quỷ
);
CROWN.nu.push(
  CROWN.nu[1],                                                                              // búi cao
  CROWN.nu[1],                                                                              // bím đơn
  [[[-26, -88], [-14, -99], [-36, -124], 7], [[-8, -102], [8, -102], [2, -136], -6], [[14, -99], [26, -88], [38, -124], -7]],  // ba chỏm
  fringe,
  CROWN.nu[1],                                                                              // đuôi hai bên
  CROWN.nu[1],                                                                              // búi sừng
  CROWN.nam[4],                                                                             // rễ tre
  CROWN.nu[1],                                                                              // cắm trâm
  CROWN.nam[15],                                                                            // nửa trọc
  CROWN.nu[1],                                                                              // rắn cuộn
);

/** Tóc và đồ cắm thêm của kiểu 10–19, vẽ chồng lên đỉnh đầu. */
function extras(g, r, female, style, side, back) {
  const k = `${female ? 'nu' : 'nam'}${style}`;
  if (k === 'nu10') { bun(g, r, side ? -5 : 0, -104, 0.9); bun(g, r, side ? -7 : 0, -123, 0.65); }
  if (k === 'nu15') for (const d of side ? [-1] : [-1, 1]) {                                 // búi sừng
    bun(g, r, d * 20, -100, 0.7);
    lock(g, r, [d * 16, -110], [d * 28, -100], [d * 40, -134], d * 9, false);
  }
  if (k === 'nu17') { bun(g, r, side ? -8 : 0, -103, 1); for (const d of [-1, 1]) { nib(g, r, [[d * 6, -108], [d * 26, -136]], 3, RIBBON); nib(g, r, [[d * 24, -133], [d * 28, -139]], 7, '#c9a24a'); } }
  if (k === 'nam18') {                                                                       // dao cắm trên đầu
    fill(g, [[6, -100], [15, -104], [26, -128], [20, -131]], '#aeb4b6', false);
    nib(g, r, [[8, -101], [24, -130]], 2.2); nib(g, r, [[17, -134], [30, -126]], 4); nib(g, r, [[23, -129], [32, -146]], 6, '#5a3d26');
    nib(g, r, [[7, -99], [9, -88], [8, -82]], 3, '#8c1d12');
  }
  if (back) {
    if (k === 'nam13') braid(g, r, 0, -56, side ? -1 : 1);
    if (k === 'nu11') braid(g, r, 0, -56, 1);
  }
}

/** Đuôi tóc buông của kiểu 10–19 (vẽ trước mặt khi nhìn xuống / ngang). */
function tails(g, r, female, style, side) {
  if (female && style === 11) braid(g, r, side ? -18 : 22, -66, side ? -1 : 1);
  if (!female && style === 13) braid(g, r, side ? -25 : 27, -70, side ? -1 : 1);
  if (female && style === 14) for (const d of side ? [-1] : [-1, 1]) {                       // đuôi hai bên
    lock(g, r, [d * 22, -94], [d * 30, -76], [d * 54, -40], -d * 14);
    lock(g, r, [d * 24, -86], [d * 30, -72], [d * 40, -28], -d * 8);
    nib(g, r, [[d * 22, -92], [d * 30, -78]], 4, RIBBON);
  }
  if (female && style === 19) for (const d of side ? [-1] : [-1, 1]) {                       // rắn cuộn
    for (const [x, y, len] of [[24, -88, 50], [29, -70, 34]]) {
      nib(g, r, [[d * x, y], [d * (x + 16), y + 6], [d * (x + 8), y + len * 0.5], [d * (x + 20), y + len * 0.7], [d * (x + 14), y + len]], 9, HAIR);
      g.fillStyle = '#e8b23c'; g.beginPath(); g.arc(d * (x + 14), y + len - 3, 1.6, 0, 7); g.fill();
    }
  }
}


/** Mảng tóc rủ che một bên mặt. */
function curtain(g, r, side) {
  if (side) { lock(g, r, [2, -100], [24, -90], [26, -52], -9); lock(g, r, [-4, -98], [14, -97], [15, -46], -6); }
  else { lock(g, r, [-4, -101], [20, -94], [15, -50], -10); lock(g, r, [8, -100], [28, -82], [26, -46], -5); lock(g, r, [-8, -100], [9, -101], [6, -62], -6); }
}

/** Vài sợi tóc ướt dính ngang mặt. */
function wet(g, r, side) {
  for (const x of side ? [10, 20] : [-19, -3, 18]) nib(g, r, [[x * 0.6, -98], [x + 3, -80], [x - 1, -62], [x + 2, -46]], 2.4, HAIR);
}

/** Cành khô mắc trong tóc. */
function twigs(g, r) {
  nib(g, r, [[-6, -98], [-26, -112], [-46, -112]], 3, '#5a3d26');
  nib(g, r, [[-26, -112], [-30, -126]], 2.2, '#5a3d26');
  nib(g, r, [[12, -100], [30, -110], [40, -126]], 3, '#5a3d26');
  nib(g, r, [[30, -110], [46, -108]], 2, '#5a3d26');
}

/** Lọn tóc dài quét đất. */
function trailing(g, r, side) {
  for (const [a, b, tip, bend] of side
    ? [[[-30, -70], [-18, -48], [-46, -2], 8], [[-24, -62], [-8, -44], [-24, 1], -7]]
    : [[[-32, -68], [-20, -44], [-40, 0], 8], [[20, -44], [32, -68], [40, 0], -8], [[-18, -48], [0, -40], [-12, 2], -6], [[2, -40], [18, -48], [16, 2], 6]]) lock(g, r, a, b, tip, bend);
}

/** Đầu trọc: vết khâu và ba sợi còn sót. */
function stitches(g, r) {
  nib(g, r, [[-16, -99], [-6, -90], [8, -88], [17, -80]], 1.8, '#5a3a32');
  for (const [x, y] of [[-12, -95], [-3, -90], [6, -89], [13, -85]]) nib(g, r, [[x - 2, y + 4], [x + 2, y - 4]], 1.4);
  for (const x of [-4, 2, 7]) nib(g, r, [[x, -102], [x - 3, -112], [x + 2, -118]], 1.2, HAIR);
}

const BOB = {                                            // tóc ngang vai
  front: [[-22, -94], [0, -101], [22, -94], [33, -72], [36, -48], [22, -42], [0, -52], [-22, -42], [-36, -48], [-33, -72]],
  side: [[-4, -100], [-26, -90], [-34, -66], [-34, -44], [-16, -40], [2, -54]],
  back: [[-26, -88], [0, -103], [26, -88], [35, -62], [34, -44], [14, -38], [0, -43], [-14, -38], [-34, -44], [-35, -62]],
};

/** Đôi mắt, miệng và dấu riêng của bốn khuôn mặt. */
/** Miệng ngậm đầy trệu trạo (đè lên miệng thường), nếp má căng và vệt gạch đỏ xỉn. */
function chewing(g, r, side, l, k) {
  const mx = side ? 23 : (l - k) * 4;
  fill(g, side ? [[13, -57], [30, -58], [29, -47], [15, -47]] : [[-14, -57], [14, -57], [12, -47], [-12, -47]], SKIN);
  nib(g, r, [[mx - (side ? 5 : 9), -52 + (l - k) * 2], [mx - 3, -54.5], [mx + 1, -51], [mx + 4, -53.5], [mx + (side ? 5 : 9), -51 - (l - k) * 2]], 2.6);
  for (const x of side ? [mx] : [mx - 4, mx + 2]) nib(g, r, [[x, -53], [x + 0.5, -49]], 1.3);          // răng lòi
  for (const [x, d, puff] of side ? [[16, 1, k]] : [[-19, -1, l], [18, 1, k]]) {
    nib(g, r, [[x - d * 3, -62], [x - d * 5, -54], [x - d * 2, -48]], 1.4);                             // nếp má
    for (let i = 0; i < 4; i++) nib(g, r, [[x - 4 + i * 3 + d * puff * 3, -50], [x - 1 + i * 3 + d * puff * 3, -57]], 1.1, '#8c3a2c');
  }
}

function features(g, r, face, side, blink, glance) {
  const eyes = side ? [[18, -69, 6.2, 7.5, 1.6]] : [[-10.5, -68, 7.6, 8, 0.4], [11, -68.5, 6.8, 7.2, -0.4]];
  const mouth = (front, profile, w = 2) => nib(g, r, side ? profile : front, w);
  if (face === 2) {                                      // sắc lạnh: mắt xếch hẹp, mày chau
    for (const [x, y, rx, , look] of eyes) {
      const d = x < 0 && !side ? -1 : 1;
      if (blink) nib(g, r, [[x - rx - 1, y + 2 * d], [x, y + 3], [x + rx + 1, y - 2 * d]], 3.2);
      else {
        fill(g, [[x - rx, y + 2 * d], [x, y - 4], [x + rx, y - 2.5 * d], [x, y + 4.5]], '#fbf8ec');
        g.fillStyle = INK; g.beginPath(); g.ellipse(x + look + glance, y + 0.5, 2.6, 3.8, 0, 0, 7); g.fill();
        nib(g, r, [[x - rx - 2, y + 2.5 * d], [x, y - 4.5], [x + rx + 2, y - 3 * d]], 3.6);
        nib(g, r, [[x - rx, y + 2.5 * d], [x, y + 5], [x + rx, y - 1.5 * d]], 1.3);
      }
      nib(g, r, [[x - rx - 1, y - 9 - 2.5 * d], [x + rx + 1, y - 9 + 2.5 * d]], 3.4);
    }
    mouth([[-5, -52], [1, -52.5], [6, -55]], [[19, -53], [26, -55.5]], 2.2);
    const x = side ? 21 : 12;                            // sẹo xẻ ngang mắt
    nib(g, r, [[x + 5, -84], [x + 1, -76]], 1.8); nib(g, r, [[x - 2, -61], [x - 4, -55]], 1.6);
    return;
  }
  if (face >= 20) { funny(g, r, face, side, blink, glance, eyes, mouth); return; }
  if (face >= 10) { weird(g, r, face, side, blink, glance, eyes, mouth); return; }
  if (face >= 4) { horror(g, r, face, side, blink, glance, eyes, mouth); return; }
  const size = face === 3 ? 0.72 : 1;
  for (const [x, y, rx, ry, look] of eyes) {
    eye(g, r, x, y, rx * size, ry * size, look + glance, blink);
    if (face === 1 && !blink) {                          // lờ đờ: mí sụp nửa mắt, quầng sâu
      fill(g, [[x - rx - 1, y - 1], [x - rx * 0.6, y - ry - 1], [x + rx * 0.6, y - ry - 1], [x + rx + 1, y - 1]], SKIN, false);
      nib(g, r, [[x - rx - 2, y - 0.5], [x, y - 1.5], [x + rx + 2, y]], 4);
      nib(g, r, [[x - rx * 0.7, y + ry + 3], [x + rx * 0.3, y + ry + 4.5], [x + rx, y + ry + 2]], 1.6);
    }
    if (face === 3) nib(g, r, [[x - rx, y - ry - 3], [x, y - ry - 5], [x + rx, y - ry - 2.5]], 1.7);
  }
  if (!side) nib(g, r, [[1, -61], [2.5, -58], [0.5, -57.5]], 1.4);                       // mũi (nhìn ngang: nhô ở viền mặt)
  const sx = side ? 9 : 16;
  if (face === 0) {                                      // mắt trợn, sẹo khâu trên má
    mouth([[-4, -52], [-1, -53.5], [2, -52.5], [4.5, -53.5]], [[19, -54], [23, -55.5], [26, -54]]);
    nib(g, r, [[sx - 4, -58], [sx + 3, -55]], 1.2);
    for (const d of [-2, 1]) nib(g, r, [[sx + d + 1, -59], [sx + d - 1, -54]], 0.9);
  } else if (face === 1) {
    mouth([[-4, -52.5], [4, -52]], [[20, -53], [26, -53]]);
  } else {                                               // tàn nhang, miệng hé
    for (const k of side ? [1] : [-1, 1]) {
      const cx = side ? 9 : 14 * k;
      for (const [dx, dy] of [[-3, -58], [1, -56], [4, -59]]) { g.fillStyle = '#8a6a55'; g.beginPath(); g.arc(cx + dx, dy, 1.3, 0, 7); g.fill(); }
    }
    g.fillStyle = INK; g.beginPath(); g.ellipse(side ? 23 : 0.5, -52.5, 2.6, 3.4, 0, 0, 7); g.fill();
  }
}

/** Sáu khuôn mặt rùng rợn (4–9). */
function horror(g, r, face, side, blink, glance, eyes, mouth) {
  eyes.forEach(([x, y, rx, ry, look], i) => {
    if (face === 4 && i === eyes.length - 1) {            // một mắt khâu chéo
      for (const d of [-1, 1]) nib(g, r, [[x - 7, y - 6 * d], [x, y], [x + 7, y + 6 * d]], 2.8);
    } else if (face === 5) {                              // hốc đen, chỉ còn đốm sáng
      fill(g, [[x - rx - 1, y - 2], [x, y - ry - 2], [x + rx + 1, y - 1], [x + 2, y + ry + 3], [x - 4, y + ry]], INK);
      if (!blink) { g.fillStyle = '#f4efdd'; g.beginPath(); g.arc(x + look + glance, y + 1, 1.7, 0, 7); g.fill(); }
      nib(g, r, [[x - 2, y + ry], [x - 3, y + ry + 8]], 2);
    } else {
      eye(g, r, x, y, rx, ry, look + glance, blink);
    }
    if (face === 8) {                                     // hai dòng lệ đen
      nib(g, r, [[x - 3, y + 5], [x - 4, y + 13], [x - 2, y + 22]], 3.6);
      nib(g, r, [[x + 3, y + 7], [x + 4, y + 15]], 2);
    }
  });
  if (face === 6) {                                       // miệng bị khâu
    mouth([[-10, -52], [0, -51], [10, -53]], [[14, -52], [22, -53], [28, -55]], 1.8);
    for (const x of side ? [17, 21, 25] : [-7, -2.5, 2.5, 7]) nib(g, r, [[x - 1, -56], [x + 1, -48]], 1.5);
  } else if (face === 7) {                                // cười toác đến mang tai
    const lips = side ? [[12, -57], [20, -54], [28, -58], [22, -48], [15, -50]] : [[-17, -59], [-7, -54], [6, -54], [17, -60], [8, -48], [-7, -48]];
    fill(g, lips, '#3a0c0c');
    for (const x of side ? [18, 22] : [-9, -4, 1, 6]) fill(g, [[x - 2, -54.5], [x + 2, -54.5], [x, -50]], '#efe6cc', false);
    nib(g, r, [...lips.slice(0, side ? 3 : 4)], 2.4);
  } else if (face === 9) {                                // mặt sứ nứt
    const x = side ? 14 : -9;
    nib(g, r, [[x + 2, -92], [x - 3, -84], [x + 3, -78], [x - 1, -74]], 2.2);
    nib(g, r, [[x - 3, -84], [x - 9, -81]], 1.3);
    nib(g, r, [[x, -61], [x - 5, -55], [x + 1, -50]], 1.8);
    nib(g, r, [[x - 5, -55], [x - 11, -54]], 1.2);
    mouth([[-3, -51], [3, -52]], [[20, -52], [25, -53]], 2.4);
  } else {
    mouth([[-5, -51], [0, -53], [5, -50]], [[19, -52], [26, -54]], 2);
  }
}

/** Mười khuôn mặt quái (10–19). */
function weird(g, r, face, side, blink, glance, eyes, mouth) {
  const mid = side ? 17 : 0, frown = () => mouth([[-5, -51], [0, -53], [5, -51]], [[19, -52], [26, -54]], 2);
  if (face === 10) {                                      // độc nhãn
    eye(g, r, mid, -68, side ? 8 : 13, 11, glance, blink); frown(); return;
  }
  if (face === 16) {                                      // mặt sọ
    for (const [x, y] of eyes) fill(g, [[x - 9, y - 3], [x, y - 9], [x + 8, y - 3], [x + 5, y + 8], [x - 6, y + 7]], INK);
    fill(g, side ? [[27, -62], [31, -57], [25, -57]] : [[0, -62], [3, -56], [-3, -56]], INK, false);
    mouth([[-11, -51], [0, -50], [11, -51]], [[14, -50], [27, -52]], 1.6);
    for (const x of side ? [17, 21, 25] : [-8, -4, 0, 4, 8]) nib(g, r, [[x, -55], [x, -46]], 1.4);
    return;
  }
  eyes.forEach(([x, y, rx, ry, look], i) => {
    if (face === 19 || face === 14 || face === 13 && i === 0) socket(g, r, x, y, rx, ry);
    if (face === 19) nib(g, r, [[x - rx, y - 1], [x, y + 4], [x + rx, y - 1]], 3.4);          // nhắm nghiền
    else if (face === 14) {                               // mắt xoáy
      fill(g, [[x - rx, y], [x, y - ry], [x + rx, y], [x, y + ry]], '#fbf8ec');
      const s = Array.from({ length: 22 }, (_, n) => [x + Math.cos(n * 0.7) * (n * rx) / 22, y + Math.sin(n * 0.7) * (n * ry) / 22]);
      nib(g, r, s, 2.4, INK, 0.5);
      nib(g, r, [[x - rx - 2, y], [x, y - ry - 1], [x + rx + 2, y - 1]], 3.6);
    } else if (!(face === 13 && i === 0)) eye(g, r, x, y, rx, ry, look + glance, blink);
  });
  if (face === 11) { eye(g, r, side ? 14 : 0, -83, 6, 5.5, glance, blink); frown(); }
  else if (face === 12) {                                 // máu mũi
    nib(g, r, [[mid, -60], [mid - 1, -52], [mid + 1, -46]], 3.4, '#9c1c14');
    mouth([[-6, -50], [-2, -51], [4, -50]], [[20, -50], [26, -51]], 2);
  } else if (face === 13) {                               // băng bịt một mắt
    const [x, y] = eyes[0];
    inked(g, r, [[x - 10, y - 9], [x + 1, y - 11], [x + 10, y - 7], [x + 9, y + 9], [x - 2, y + 7], [x - 11, y + 8]], '#8f8366');
    for (const [dx, dy] of [[-10, -9], [10, -7], [9, 9], [-11, 8]]) nib(g, r, [[x + dx - 3, y + dy - 2], [x + dx + 3, y + dy + 2]], 1.3);   // mũi khâu
    nib(g, r, [[x - 16, y - 14], [x, y], [x + 16, y + 9]], 3.4, '#2d2418');
    nib(g, r, [[x - 4, y - 2], [x + 3, y + 5]], 4, '#8c1d12');
    frown();
  } else if (face === 15) {                               // mất miệng: chỉ còn da khâu mờ
    mouth([[-7, -51], [0, -52], [7, -51]], [[18, -52], [27, -53]], 0.8);
  } else if (face === 17) {                               // lè lưỡi
    mouth([[-9, -55], [0, -51], [9, -55]], [[15, -53], [27, -56]], 2.6);
    const x = side ? 22 : 2;
    inked(g, r, [[x - 4, -52], [x + 4, -52], [x + 5, -42], [x, -37], [x - 4, -43]], '#75251f');
    nib(g, r, [[x, -51], [x + 0.5, -42]], 1.2);
  } else if (face === 18) {                               // ba vết cào
    for (const d of [0, 6, 12]) nib(g, r, [[mid - 14 + d, -86], [mid - 8 + d, -68], [mid + d, -50]], 2.4, '#8c1d12');
    frown();
  } else if (face === 19) mouth([[-9, -54], [0, -49], [9, -54]], [[17, -51], [27, -55]], 2.4);
  else frown();
}

/** Mười khuôn mặt dễ thương, khờ, troll (20–29): biểu cảm hiền nhưng vẫn mắt trũng, nét mực run như các mặt khác. */
function funny(g, r, face, side, blink, glance, eyes, mouth) {
  const happy = (x, y, rx) => {                                                             // mắt cười ^ nặng mực
    nib(g, r, [[x - rx - 2, y + 3], [x - rx * 0.4, y - 3], [x + 1, y - 4], [x + rx + 2, y + 2]], 4.2);
    nib(g, r, [[x - rx, y + 6], [x, y + 3.5], [x + rx, y + 5]], 1);
    for (const d of [-1, 1]) nib(g, r, [[x + d * (rx + 1), y + 2], [x + d * (rx + 6), y + 4]], 1.2);
  };
  const tongue = (x, y) => {
    inked(g, r, [[x - 4, y], [x + 4, y], [x + 5, y + 8], [x + 1, y + 12], [x - 4, y + 9]], '#8a3a34');
    nib(g, r, [[x, y + 1], [x + 0.5, y + 8]], 1.3);
  };
  eyes.forEach(([x, y, rx, ry, look], i) => {
    const first = i === 0, shut = face === 21 || face === 22 || (face === 23 || face === 28) && !first;
    if (shut) { socket(g, r, x, y, rx, ry); happy(x, y, rx); }
    else if (face === 25) {                                                                 // trợn trắng, con ngươi bằng đầu kim
      eye(g, r, x, y, rx, ry * 1.1, 0, blink);
      if (!blink) { g.fillStyle = '#fbf8ec'; g.beginPath(); g.ellipse(x, y + 1, rx * 0.6, ry * 0.7, 0, 0, 7); g.fill(); g.fillStyle = INK; g.beginPath(); g.arc(x + glance, y + 1, 1.9, 0, 7); g.fill(); }
    } else if (face === 27) {                                                               // liếc đểu dưới mí sụp
      socket(g, r, x, y, rx, ry);
      inked(g, r, [[x - rx, y - 1], [x + rx, y - 2], [x + rx * 0.5, y + 5], [x - rx * 0.5, y + 5]], '#fbf8ec');
      g.fillStyle = INK; g.beginPath(); g.arc(x + rx * 0.45, y + 1.5, 2.6, 0, 7); g.fill();
      nib(g, r, [[x - rx - 3, y - 1], [x, y - 2], [x + rx + 3, y - 4]], 4.4);
    } else {
      const big = face === 20 || face === 29 ? 1.15 : 1;
      const cross = face === 24 && !side ? (first ? 3.6 : -3.6) : look + glance;            // lác trong
      eye(g, r, x, y, rx * big, ry * big * (face === 24 && first ? 1.25 : 1), cross, blink);
      if (face === 29) {                                                                    // mày nhíu, lệ mực
        nib(g, r, [[x - rx, y - 13 + (first ? 3 : -3)], [x + rx, y - 13 + (first ? -3 : 3)]], 3);
        nib(g, r, [[x - (first ? 5 : -5), y + 8], [x - (first ? 7 : -7), y + 16], [x - (first ? 5 : -5), y + 23]], 3.2);
      }
    }
    if (face === 20 || face === 22) {                                                       // má “hồng”: vệt gạch đỏ xỉn
      const bx = side ? 9 : x < 0 ? -18 : 18;
      if (!side || i === 0) for (let j = 0; j < 4; j++) nib(g, r, [[bx - 7 + j * 3.6, -53], [bx - 3 + j * 3.6, -60]], 1.5, '#8c3a2c');
    }
  });
  const smile = () => {                                                                     // cười mỉm méo, có ngấn khoé miệng
    mouth([[-9, -55], [-3, -50], [2, -51], [9, -56]], [[17, -53], [23, -50], [28, -55]], 2.6);
    for (const x of side ? [28] : [-9, 9]) nib(g, r, [[x - 1.5, -58], [x + 1.5, -53]], 1.2);
  };
  const teeth = (xs, y, len) => { for (const x of xs) inked(g, r, [[x - 2.3, y], [x + 2.3, y], [x + 1.8, y + len], [x - 1.8, y + len - 1]], '#e4dbbd'); };
  if (face === 21) {                                                                        // cười há miệng, răng thưa
    inked(g, r, side ? [[15, -55], [22, -56], [29, -58], [23, -46], [18, -49]] : [[-11, -56], [-2, -54], [11, -57], [6, -46], [-1, -43], [-7, -48]], '#3a0c0c');
    teeth(side ? [21] : [-5, 4], -55, 4);
  } else if (face === 24) {                                                                 // chảy dãi
    mouth([[-8, -53], [-2, -50], [3, -53], [8, -51]], [[16, -52], [22, -50], [27, -53]], 2.4);
    teeth([side ? 21 : -3], -52, 4);
    inked(g, r, side ? [[23, -49], [26, -41], [23, -37], [21, -42]] : [[4, -50], [7, -42], [4, -38], [2, -43]], '#8fa3a0');
  } else if (face === 25) {
    inked(g, r, side ? [[21, -54], [26, -53], [26, -47], [22, -45], [20, -49]] : [[-4, -54], [3, -55], [5, -49], [0, -45], [-5, -48]], '#2a0d0a');
  } else if (face === 26) {                                                                 // răng thỏ to, lệch
    smile();
    teeth(side ? [22] : [-2.6, 2.6], -51, 7);
  } else if (face === 27) {                                                                 // cười nhếch, nghiến răng
    const lips = side ? [[13, -55], [21, -54], [30, -61], [22, -47]] : [[-16, -57], [-4, -53], [8, -54], [20, -64], [9, -46], [-5, -47]];
    inked(g, r, lips, '#d8cba4');
    for (const x of side ? [19, 23] : [-9, -3, 3, 9]) nib(g, r, [[x, -55], [x + 1, -47]], 1.2);
  } else if (face === 28) { smile(); tongue(side ? 23 : 2, -51); }
  else if (face === 29) mouth([[-8, -47], [-4, -52], [0, -48], [4, -52], [8, -47]], [[17, -49], [21, -53], [27, -48]], 2.6);
  else smile();
}

// Nhân vật nữ: chung mặt và khung người với nam, khác tóc dài, váy vải thô, lông mi, dây buộc tóc.
const DRESS = '#62404a', DRESS_SH = '#3c252d', RIBBON = '#8e3a2f';
let cloth = [CLOTH, CLOTH_SH];

function longHair(g, r, side) {
  const pts = side ? [[-6, -100], [-26, -88], [-31, -62], [-28, -38], [-10, -34], [2, -54]]
    : [[-23, -92], [0, -101], [23, -92], [31, -64], [29, -36], [0, -31], [-29, -36], [-31, -64]];
  shape(g, r, pts, HAIR, HAIR_SH, { w: 2.8 });
  const tips = side ? [[[-30, -52], [-17, -40], [-36, -20]], [[-21, -44], [-5, -37], [-20, -18]]]
    : [[[-30, -52], [-17, -38], [-35, -22]], [[17, -38], [30, -52], [35, -22]], [[-12, -36], [2, -34], [-9, -20]]];
  for (const [a, b, tip] of tips) lock(g, r, a, b, tip, tip[0] < 0 ? -5 : 5);
}

/** run: pha chạy (radian), null khi đứng; blink, glance: cử chỉ lúc đứng. */
// khoe cá: hai tay thẳng chữ V, dài bằng tay lúc thường (đầu to nên bàn tay chỉ tới ngang má)
const CHEER = { len: 23, up: 0.66, sideUp: 0.36 };   // nhìn ngang ngẩng thấp hơn cho khỏi che miệng             // up: góc ngẩng so với phương ngang (radian)

export function paintWanderer(g, facing, { run = null, blink = false, glance = 0, female = false, noArms = false, headOnly = false, punch = null, reachTo = null, cheer = false, chew = null, look } = {}) {
  const { hair: style, face: mood, color } = normalizeLook(look);
  [, HAIR, HAIR_SH, HAIR_HI] = HAIR_COLORS[color];
  const long = female && [0, 4, 9].includes(style) || !female && style === 7;
  const bowl = !female && style === 17;
  const bob = female && (style === 3 || style === 13), bald = !female && style === 8, shorn = !female && [1, 2, 5, 8, 11, 13, 15].includes(style);
  const hand = (...a) => { if (!noArms && !cheer) arm(...a); };
  const r = rng(11), moving = run !== null;
  const t = moving ? Math.sin(run) : 0;
  const lag = moving ? Math.sin(run - 0.9) : 0, step = Math.abs(lag);   // đầu và tóc trễ nhịp
  const side = facing === 'side', back = facing === 'up';
  thin = side ? 0.74 : 1;
  flow = !moving ? [0, 0] : side ? [-10 - step * 4, step * 6 - 1] : [lag * 5, step * 9 - 4];
  cloth = female ? [DRESS, DRESS_SH] : [CLOTH, CLOTH_SH];
  if (long && !back && !headOnly) longHair(g, r, side);
  if (bob && !back) shape(g, r, side ? BOB.side : BOB.front, HAIR, HAIR_SH, { w: 2.8 });

  // nhìn ngang: tay gần thẳng, vung rộng trước sau, ngược chân
  const pump = (x, s) => hand(g, r, [x, -40], [x + s * 21, -23 - Math.abs(s) * 9], 1, [x + s * 10, -30 - Math.abs(s) * 2]);
  // cú đấm: 0 = co tay lấy đà, 1 = vung hết tầm
  // punch là tầm vươn: -1 co hết cỡ để lấy đà, 0 tay nghỉ, 1 vung hết tầm. Mỗi mốc: [bàn tay], [khuỷu]
  const REACH = {
    side: [[[-22, -46], [-16, -28]], [[9, -24], [5, -32]], [[46, -42], [23, -38]]],
    up: [[[25, -26], [27, -40]], [[18, -23], [13, -32]], [[15, -82], [23, -60]]],
    down: [[[29, -56], [27, -36]], [[18, -23], [13, -32]], [[13, 0], [21, -22]]],
  }[facing];
  // reachTo: [[bàn tay], [khuỷu]] — tay đưa món đồ lên miệng
  const jab = reachTo ?? (punch === null ? null : REACH[1].map((rest, i) => {
    const end = REACH[punch < 0 ? 0 : 2][i], k = Math.abs(punch);
    return [rest[0] + (end[0] - rest[0]) * k, rest[1] + (end[1] - rest[1]) * k];
  }));
  const fist = () => {                                     // nắm đấm to dần khi vung ra, kiểu hoạt hình
    const [x, y] = jab[0], s = 1 + Math.max(0, punch) * 0.75;
    blob(g, r, [[-5, -5], [2, -6], [7, -2], [6, 4], [0, 6], [-5, 3]].map(([px, py]) => [x + px * s, y + py * s]), SKIN, { width: 2.4, amp: 0.6, shade: 0.35 });
    for (const d of [-1.5, 2]) nib(g, r, [[x + d * s, y - 5 * s], [x + (d + 0.5) * s, y - 1 * s]], 1.3);
  };
  if (!headOnly) {
  if (side && moving) {
    pump(-1, -t);
    for (const [hx, p] of [[-3, run + Math.PI], [3, run]]) {       // chân co cao khi đưa ra trước
      const lift = Math.max(0, Math.cos(p));
      leg(g, r, [hx, -15], [hx - 2 + Math.sin(p) * 18, -3 - lift * 13], 1, 2 + lift * 8);
    }
  } else if (side) {
    hand(g, r, [-1, -39], [-2, -22], -1);
    leg(g, r, [-3, -15], [-3, -3], 1);
    leg(g, r, [3, -15], [3, -3], 1);
  } else {
    for (const s of [-1, 1]) {
      const up = Math.max(0, s * t) * 14;
      leg(g, r, [s * 5, -15], [s * (7 + up * 0.25), -3 - up], s, 1.6 + up * 0.4);
      if (jab && s === 1) continue;
      if (moving) hand(g, r, [s * 8, -40], [s * (22 + Math.abs(t) * 3), -27 + s * t * 9], s);
      else if (!(jab && s === 1)) hand(g, r, [s * 8, -40], [s * 18, -23], s);
    }
  }

  // quần cộc ống lệch, áo bao thô gấu rách
  const w = side ? 0.78 : 1;
  if (female) {
    shape(g, r, [[-9 * w, -45], [9 * w, -45], [11 * w, -31], [18 * w, -12], [9 * w, -15], [4, -9], [-3, -14], [-10 * w, -10], [-18 * w, -13], [-11 * w, -31]],
      DRESS, DRESS_SH, { w: 2.4, smooth: false });
  } else {
  shape(g, r, [[-10 * w, -22], [10 * w, -22], [11 * w, -11], [2, -13], [0, -17], [-2, -12], [-11 * w, -12]], SHORTS, '#251b16', { w: 2, smooth: false });
  shape(g, r, [[-9 * w, -45], [9 * w, -45], [12 * w, -31], [15 * w, -18], [8 * w, -21], [4, -15], [-2, -20], [-8 * w, -16], [-15 * w, -20], [-12 * w, -32]],
    CLOTH, CLOTH_SH, { w: 2.4, smooth: false });
  }
  if (!back) nib(g, r, side ? [[5, -44], [8, -36]] : [[-4, -41], [0, -34], [4, -41]], 1.8);
  for (const y of [-27, -23]) nib(g, r, [[-7 * w, y], [-3 * w, y + 0.6]], 1.1);             // vết khâu
  nib(g, r, [[-11 * w, -29], [0, -27], [11 * w, -30]], 2.2, '#2d2016');                     // dây buộc
  if (jab) { hand(g, r, [side ? 1 : 8, -40], jab[0], 1, jab[1]); if (!noArms && !reachTo) fist(); }
  else if (side && moving) pump(1, t);
  else if (side) hand(g, r, [1, -39], [7, -23], 1);

  }
  // đầu (lắc nhẹ theo bước)
  g.save();
  g.translate(side && moving ? 2 : 0, -46); g.rotate(lag * (side ? 0.06 : 0.08)); g.translate(0, 46 + step * 2);
  if (long && back) longHair(g, r, false);
  if (female && style === 2 && side) ponytail(g, r, true, false);
  if (female && style === 2 && !side && !back) ponytail(g, r, false, false);

  if (female && style === 5) for (const d of [-1, 1]) bun(g, r, side ? -12 + d * 11 : d * 23, -100, 0.85);

  // khối tóc + các lọn trên đỉnh theo kiểu
  const tight = shorn ? 0.93 : 1;                        // tóc ngắn ôm đầu hơn
  if (!bald) fill(g, [[-28, -74], [-25, -94], [-8, -104], [14, -102], [28, -89], [29, -72], [18, -64], [-18, -64]].map(([x, y]) => slim([x * tight, y])), HAIR);
  CROWN[female ? 'nu' : 'nam'][style].forEach(([a, c, tip, bend], i) => lock(g, r, a, c, tip, bend, !(style === 0 && i === 2)));
  if (female && style === 6) bun(g, r, side ? -9 : 0, -104, 1.05);
  if (female && style === 7) twigs(g, r);
  extras(g, r, female, style, side, false);
  if (!female && style === 2) bun(g, r, side ? -7 : 0, -102, 1.15);

  if (back && bald) {
    shape(g, r, [[-25, -78], [-19, -94], [0, -101], [20, -93], [26, -76], [20, -58], [0, -49], [-20, -58]], SKIN, SKIN_SH, { w: 3 });
    stitches(g, r);
  } else if (back) {
    shape(g, r, [[-29, -78], [-22, -96], [0, -104], [23, -95], [30, -76], [22, -57], [0, -49], [-22, -57]], HAIR, HAIR_SH, { w: 3 });
    if (!shorn && !bob) {
      lock(g, r, [-25, -70], [-8, -54], [-29, -43], -5);
      lock(g, r, [-10, -56], [10, -54], [3, -37], 5);
      lock(g, r, [8, -54], [25, -70], [30, -44], 5);
    }
    if (bob) shape(g, r, BOB.back, HAIR, HAIR_SH, { w: 3 });
    for (const [x, y] of [[-15, -92], [-3, -97], [9, -93], [18, -83], [-21, -79]])
      nib(g, r, [[x, y], [x * 1.25, y + 14], [x * 1.05 + 2, y + 27]], 1.2, HAIR_HI);
    if (female && style === 1) for (const d of [-1, 1]) braid(g, r, d * 17, -57, d);
    if (female && style === 2) ponytail(g, r, false, true);
    if (bowl) shape(g, r, BOB.back, HAIR, HAIR_SH, { w: 3 });
    extras(g, r, female, style, side, true);
    tails(g, r, female, style === 11 ? -1 : style, side);
  } else {
    // đang nhai: chính khuôn mặt phình ở hai má, bên căng bên xẹp (chew = [trái, phải])
    const [l, k] = chew ?? [0, 0];
    const face = chew
      ? side
        ? [[-8, -88], [9, -93], [24, -85], [29, -73], [30, -66], [34, -62.5], [31 + 6 * k, -57], [30 + 6 * k, -48], [17, -43], [0, -46], [-9, -64]]
        : [[-24, -83], [-9, -95], [12, -92], [24, -79], [23 + 2 * k, -66], [22 + 9 * k, -55], [17 + 7 * k, -46], [6, -43], [-5, -43], [-17 - 7 * l, -46], [-23 - 9 * l, -55], [-27, -69]]
      : side
      ? [[-8, -88], [9, -93], [24, -85], [29, -73], [30, -66], [34, -62.5], [29, -60], [25, -52], [14, -46], [0, -48], [-9, -64]]
      : [[-24, -83], [-9, -95], [12, -92], [24, -79], [23, -66], [15, -56], [4, -42], [-3, -45], [-16, -54], [-27, -69]];
    shape(g, r, face, SKIN, SKIN_SH, { w: 2.8, hatchFrom: 0.78 });

    features(g, r, mood, side, blink, glance);
    if (chew) chewing(g, r, side, l, k);
    else for (const x of side ? [8] : [-19, 17]) for (let i = 0; i < 3; i++)               // má hóp
      nib(g, r, [[x + i * 2.6 - 2, -54 - i], [x + i * 2.6 + 2, -60 - i]], 0.9, 'rgba(40,24,14,.6)');

    if (female) {                                        // lông mi
      for (const [x, d] of side ? [[25, 1]] : [[-18, -1], [18, 1]]) {
        nib(g, r, [[x, -72], [x + d * 5, -76]], 1.8); nib(g, r, [[x - d, -69], [x + d * 6, -71]], 1.4);
      }
    }

    // mái
    if (bald) stitches(g, r);
    else if (side) {                                          // tóc ôm kín nửa sau đầu, mặt chỉ lộ phía trước
      shape(g, r, [[-14, -100], [6, -95], [3, -82], [5, -70], [0, -58], [-9, -49], [-22, -55], [-30, -70], [-28, -90]].map(slim), HAIR, HAIR_SH, { w: 2.6 });
      if (!shorn) {
        lock(g, r, [-29, -72], [-14, -55], [-35, -44], -6);
        lock(g, r, [-19, -59], [-3, -61], [-8, -42], -4);
      }
      lock(g, r, [-10, -98], [12, -97], [7, -77], 7);
      lock(g, r, [6, -98], [25, -86], [29, -73], -5);
      for (const [x, y] of [[-19, -88], [-9, -82], [-22, -72]])
        nib(g, r, [[x + 5, y - 6], [x - 3, y + 5], [x - 2, y + 18]].map(slim), 1.1, HAIR_HI);
    } else {
      lock(g, r, [-25, -79], [-7, -96], [-23, -64], 7);
      lock(g, r, [-14, -94], [8, -98], [-6, -77], 8);
      lock(g, r, [0, -98], [17, -92], [7, -81], 5);
      lock(g, r, [9, -96], [25, -82], [24, -71], -5);
    }
    for (const x of [-15, -4, 9]) nib(g, r, [[x + 6, -101], [x - 4, -96], [x - 9, -87]], 1.1, HAIR_HI);
  }
  if (female && style === 1 && !back) for (const d of side ? [-1] : [-1, 1]) braid(g, r, side ? -13 : d * 25, -64, d);
  if (!back && (female && style === 4 || !female && style === 6)) curtain(g, r, side);
  if (!back && !female && style === 7) wet(g, r, side);
  if (female && style === 9) trailing(g, r, side);
  if (!back) tails(g, r, female, style, side);
  if (bowl && !back) shape(g, r, side ? [[-28, -66], [-26, -92], [0, -106], [24, -96], [31, -78], [10, -80], [-8, -74]] : [[-30, -70], [-24, -96], [0, -107], [24, -96], [30, -70], [22, -78], [0, -82], [-22, -78]], HAIR, HAIR_SH, { w: 2.8 });
  if (female && style === 0) {                           // dây buộc tóc
    const x = side ? -14 : 17;
    for (const d of [-1, 1]) shape(g, r, [[x, -98], [x + d * 10, -105], [x + d * 9, -93]], RIBBON, '#5e251e', { w: 1.8, smooth: false });
  }
  g.restore();
  if (cheer && !noArms && !headOnly) for (const s of [-1, 1]) {   // vẽ sau đầu cho tóc khỏi che; khuỷu nằm giữa: thẳng tắp
    const up = side ? CHEER.sideUp : CHEER.up, sh = [s * (side ? 3 : 8), -40];
    const dx = s * Math.cos(up), dy = -Math.sin(up);
    const hand = [sh[0] + dx * CHEER.len, sh[1] + dy * CHEER.len];
    const mid = [(sh[0] + hand[0]) / 2, (sh[1] + hand[1]) / 2], tip = [hand[0] + dx * 10, hand[1] + dy * 10];
    nib(g, r, [sh, mid, hand, tip], 8, SKIN);              // lót viền màu da: tay mực không chìm vào tóc đen
    arm(g, r, sh, hand, s, mid, [dx, dy]);
  }
}
