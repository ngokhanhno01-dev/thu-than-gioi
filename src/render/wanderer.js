// Người chơi: chibi phác bút mực. Gốc (0,0) ở chân; 'side' quay mặt sang phải.
import { INK, rng } from './ink.js';

const SKIN = '#e6e0cf', SKIN_SH = '#b9ae9d', HAIR = '#17110f';
const CLOTH = '#8b7a5b', CLOTH_SH = '#64553f', SHORTS = '#4a3b30';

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
function nib(g, r, pts, w, color = INK, jit = 0.35) {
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
}

function fill(g, pts, color, smooth = true) {
  const s = smooth ? curve(pts, true) : pts;
  g.fillStyle = color; g.beginPath();
  s.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.closePath(); g.fill();
}

/** Tô hình + bóng gạch mảnh bên phải + viền nhiều nét rời. */
function shape(g, r, pts, color, shade, { w = 2.6, smooth = true, hatchFrom = 0.64 } = {}) {
  fill(g, pts, color, smooth);
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  const sx = x0 + (x1 - x0) * hatchFrom;
  g.save(); g.clip();
  for (let y = y0; y < y1 + 8; y += 3.6) {
    const x = sx + (r() - 0.3) * 6;
    nib(g, r, [[x, y], [x1 + 3, y - 6 - r() * 3]], 1.3, shade);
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
  nib(g, r, [[mx, my], side(mx, my, 0.85), [tx - (tx - mx) * 0.2, ty - (ty - my) * 0.2]], 0.9, '#6d5b50');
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
  stick(g, r, [hip, [(hip[0] + x) / 2 + d * bend, (hip[1] + y) / 2], [x, y]], 5.2, 3);
  fill(g, [[x - 2.5 * d, y - 2], [x + 2 * d, y - 2], [x + 10 * d, y + 2.5], [x + 1 * d, y + 3.2], [x - 3 * d, y + 2]], INK, false);
  nib(g, r, [[x, y + 1], [x + 5 * d, y + 3], [x + 8 * d, y + 4.5]], 1.6);                  // ngón chân
}

/** Tay que thò ra từ ống áo rách, ngón dài nhọn. */
function arm(g, r, sh, hand, out, bent) {
  const [x, y] = hand;
  const elbow = bent || [(sh[0] + x) / 2 + out * 2.2, (sh[1] + y) / 2];
  stick(g, r, [sh, elbow, hand], 4.2, 2.4);
  for (const [dx, dy] of [[-4.5, 6], [-0.5, 9], [4, 6.5]]) nib(g, r, [[x, y - 1.5], [x + dx * 0.6, y + dy * 0.4], [x + dx, y + dy]], 2.2);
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

function eye(g, r, x, y, rx, ry, look, shut) {
  if (shut) { nib(g, r, [[x - rx - 1, y], [x, y + 4], [x + rx + 1, y - 0.5]], 3.6); return; }   // chớp mắt
  fill(g, [[x - rx - 2, y], [x, y - ry - 2], [x + rx + 2, y - 0.5], [x + 1, y + ry + 3]], 'rgba(80,52,70,.28)');
  fill(g, [[x - rx, y], [x, y - ry], [x + rx, y], [x, y + ry]], '#fbf8ec');
  g.fillStyle = INK; g.beginPath(); g.ellipse(x + look, y + 1.2, rx * 0.5, ry * 0.58, 0, 0, 7); g.fill();
  g.fillStyle = '#fbf8ec'; g.beginPath(); g.arc(x + look - 1.3, y - 0.6, 1.2, 0, 7); g.fill();
  nib(g, r, [[x - rx - 2, y + 1], [x - rx * 0.5, y - ry], [x + rx * 0.5, y - ry - 0.5], [x + rx + 2, y - 1]], 4);   // mí trên nặng
  nib(g, r, [[x - rx, y], [x - rx * 0.3, y + ry + 0.5], [x + rx, y + 1]], 1.7);
  nib(g, r, [[x - rx * 0.2, y + ry + 2.5], [x + rx * 0.9, y + ry + 0.5]], 0.9);                                       // quầng mắt
}

// Nhân vật nữ: chung mặt và khung người với nam, khác tóc dài, váy vải thô, lông mi, dây buộc tóc.
const DRESS = '#7a5560', DRESS_SH = '#573a47', RIBBON = '#8e3a2f';
let cloth = [CLOTH, CLOTH_SH];

function longHair(g, r, side) {
  const pts = side ? [[-6, -100], [-26, -88], [-31, -62], [-28, -38], [-10, -34], [2, -54]]
    : [[-23, -92], [0, -101], [23, -92], [31, -64], [29, -36], [0, -31], [-29, -36], [-31, -64]];
  shape(g, r, pts, HAIR, '#3a2d27', { w: 2.8 });
  const tips = side ? [[[-30, -52], [-17, -40], [-36, -20]], [[-21, -44], [-5, -37], [-20, -18]]]
    : [[[-30, -52], [-17, -38], [-35, -22]], [[17, -38], [30, -52], [35, -22]], [[-12, -36], [2, -34], [-9, -20]]];
  for (const [a, b, tip] of tips) lock(g, r, a, b, tip, tip[0] < 0 ? -5 : 5);
}

/** run: pha chạy (radian), null khi đứng; blink, glance: cử chỉ lúc đứng. */
export function paintWanderer(g, facing, { run = null, blink = false, glance = 0, female = false, noArms = false, headOnly = false } = {}) {
  const hand = (...a) => { if (!noArms) arm(...a); };
  const r = rng(11), moving = run !== null;
  const t = moving ? Math.sin(run) : 0;
  const lag = moving ? Math.sin(run - 0.9) : 0, step = Math.abs(lag);   // đầu và tóc trễ nhịp
  const side = facing === 'side', back = facing === 'up';
  thin = side ? 0.74 : 1;
  flow = !moving ? [0, 0] : side ? [-10 - step * 4, step * 6 - 1] : [lag * 5, step * 9 - 4];
  cloth = female ? [DRESS, DRESS_SH] : [CLOTH, CLOTH_SH];
  if (female && !back && !headOnly) longHair(g, r, side);

  // nhìn ngang: tay gần thẳng, vung rộng trước sau, ngược chân
  const pump = (x, s) => hand(g, r, [x, -40], [x + s * 21, -23 - Math.abs(s) * 9], 1, [x + s * 10, -30 - Math.abs(s) * 2]);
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
      if (moving) hand(g, r, [s * 8, -40], [s * (22 + Math.abs(t) * 3), -27 + s * t * 9], s);
      else hand(g, r, [s * 8, -40], [s * 18, -23], s);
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
  if (side && moving) pump(1, t);
  else if (side) hand(g, r, [1, -39], [7, -23], 1);

  }
  // đầu (lắc nhẹ theo bước)
  g.save();
  g.translate(side && moving ? 2 : 0, -46); g.rotate(lag * (side ? 0.06 : 0.08)); g.translate(0, 46 + step * 2);
  if (female && back) longHair(g, r, false);

  // khối tóc + lọn lớn trên đỉnh: một lọn cuộn như móc câu
  fill(g, [[-28, -74], [-25, -94], [-8, -104], [14, -102], [28, -89], [29, -72], [18, -64], [-18, -64]].map(slim), HAIR);
  lock(g, r, [-27, -76], [-18, -95], [-43, -93], 9);
  lock(g, r, [-25, -88], [-6, -102], [-27, -117], 9);
  lock(g, r, [-13, -99], [12, -101], [28, -115], -18, false);   // chỏm cong: một lọn liền, ngọn chúc xuống
  lock(g, r, [8, -102], [25, -89], [39, -102], -7);
  lock(g, r, [23, -93], [28, -74], [42, -73], -9);

  if (back) {
    shape(g, r, [[-29, -78], [-22, -96], [0, -104], [23, -95], [30, -76], [22, -57], [0, -49], [-22, -57]], HAIR, '#3a2d27', { w: 3 });
    lock(g, r, [-25, -70], [-8, -54], [-29, -43], -5);
    lock(g, r, [-10, -56], [10, -54], [3, -37], 5);
    lock(g, r, [8, -54], [25, -70], [30, -44], 5);
    for (const [x, y] of [[-15, -92], [-3, -97], [9, -93], [18, -83], [-21, -79]])
      nib(g, r, [[x, y], [x * 1.25, y + 14], [x * 1.05 + 2, y + 27]], 1.2, '#7a675a');
  } else {
    const face = side
      ? [[-8, -88], [9, -93], [24, -85], [29, -73], [30, -66], [34, -62.5], [29, -60], [25, -52], [14, -46], [0, -48], [-9, -64]]
      : [[-23, -82], [-8, -93], [11, -92], [23, -81], [24, -67], [17, -55], [5, -46], [-3, -46], [-17, -55], [-25, -68]];
    shape(g, r, face, SKIN, SKIN_SH, { w: 2.8, hatchFrom: 0.78 });

    if (side) eye(g, r, 18, -69, 6.2, 7.5, 1.6 + glance, blink);
    else { eye(g, r, -10.5, -68, 7.6, 8, 0.4 + glance, blink); eye(g, r, 11, -68.5, 6.8, 7.2, -0.4 + glance, blink); }

    if (!side) nib(g, r, [[1, -61], [2.5, -58], [0.5, -57.5]], 1.4);                       // mũi (nhìn ngang: nhô ở viền mặt)
    nib(g, r, side ? [[19, -54], [23, -55.5], [26, -54]] : [[-4, -52], [-1, -53.5], [2, -52.5], [4.5, -53.5]], 2);   // miệng
    const sx = side ? 9 : 16;                                                                             // sẹo khâu trên má
    nib(g, r, [[sx - 4, -58], [sx + 3, -55]], 1.2);
    for (const d of [-2, 1]) nib(g, r, [[sx + d + 1, -59], [sx + d - 1, -54]], 0.9);

    if (female) {                                        // lông mi
      for (const [x, d] of side ? [[25, 1]] : [[-18, -1], [18, 1]]) {
        nib(g, r, [[x, -72], [x + d * 5, -76]], 1.8); nib(g, r, [[x - d, -69], [x + d * 6, -71]], 1.4);
      }
    }

    // mái
    if (side) {                                          // tóc ôm kín nửa sau đầu, mặt chỉ lộ phía trước
      shape(g, r, [[-14, -100], [6, -95], [3, -82], [5, -70], [0, -58], [-9, -49], [-22, -55], [-30, -70], [-28, -90]].map(slim), HAIR, '#3a2d27', { w: 2.6 });
      lock(g, r, [-29, -72], [-14, -55], [-35, -44], -6);
      lock(g, r, [-19, -59], [-3, -61], [-8, -42], -4);
      lock(g, r, [-10, -98], [12, -97], [7, -77], 7);
      lock(g, r, [6, -98], [25, -86], [29, -73], -5);
      for (const [x, y] of [[-19, -88], [-9, -82], [-22, -72]])
        nib(g, r, [[x + 5, y - 6], [x - 3, y + 5], [x - 2, y + 18]].map(slim), 1.1, '#7a675a');
    } else {
      lock(g, r, [-25, -79], [-7, -96], [-23, -64], 7);
      lock(g, r, [-14, -94], [8, -98], [-6, -77], 8);
      lock(g, r, [0, -98], [17, -92], [7, -81], 5);
      lock(g, r, [9, -96], [25, -82], [24, -71], -5);
    }
    for (const x of [-15, -4, 9]) nib(g, r, [[x + 6, -101], [x - 4, -96], [x - 9, -87]], 1.1, '#7a675a');
  }
  if (female) {                                          // dây buộc tóc
    const x = side ? -14 : 17;
    for (const d of [-1, 1]) shape(g, r, [[x, -98], [x + d * 10, -105], [x + d * 9, -93]], RIBBON, '#5e251e', { w: 1.8, smooth: false });
  }
  g.restore();
}
