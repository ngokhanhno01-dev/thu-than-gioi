// Hình đồ nhặt được, vẽ bằng nét mực. Dùng chung cho mặt đất và balo.
import { INK, rng, line, blob, oval, trace } from './ink.js';
import { paintFish } from './fish.js';

export function paintItem(g, type, seed = 3, bare = false, bend = 0) {
  if (type.startsWith('fish_')) {                             // hình cá thu nhỏ cho vừa ô balo, tay cầm
    g.save(); g.scale(0.31, 0.31); paintFish(g, type.slice(5)); g.restore();
    return;
  }
  const r = rng(seed);
  if (type === 'berry') {                                   // chùm quả đỏ sẫm với hai lá
    line(g, [[0, -18], [-2, -8], [-10, 1]], r, 3.5); line(g, [[-2, -8], [9, -1]], r, 3); line(g, [[-2, -8], [1, 7]], r, 3);
    blob(g, r, [[-2, -13], [-18, -19], [-25, -10], [-12, -7]], '#59643a', { width: 3, amp: 1.5, shade: 0.4 });
    blob(g, r, [[1, -14], [15, -22], [25, -15], [12, -8]], '#4c5732', { width: 3, amp: 1.5, shade: 0.4 });
    for (const [x, y] of [[-11, 6], [10, 3], [1, 13]]) berry(g, r, x, y, 8.5);
  } else if (type === 'branch') {                                  // khúc cây khô: vỏ xù, đầu gãy toác, gạch bóng như đá
    const twig = (pts, w) => {
      line(g, pts, r, w, INK, 2.2);
      line(g, pts, r, w * 0.5, '#a8926c', 1.4);
    };
    twig([[-13, 2], [-17, -10], [-12, -15], [-16, -23]], 6.5);
    twig([[-15, -11], [-23, -16]], 4);
    twig([[9, -2], [15, -13], [23, -16]], 5.5);
    twig([[3, 4], [9, 13], [8, 18]], 4.5);
    blob(g, r, [[-31, 7], [-27, 3], [-32, 0], [-17, -1], [-5, -6], [6, -3], [17, -9], [31, -13], [27, -8], [33, -5], [19, -2], [8, 6], [-4, 3], [-15, 9], [-28, 13], [-25, 9]],
      '#a58d66', { width: 3.6, amp: 2.2, shade: 0.35, gap: 3.5 });
    for (const [x, y] of [[-21, 5], [-8, 0], [12, -3]]) line(g, [[x, y], [x + 6, y - 2], [x + 11, y - 1]], r, 1.3, INK, 1.2);   // thớ nứt
    blob(g, r, [[-3, -1], [1, -3], [3, 0], [0, 2]], '#140d08', { width: 1.5, amp: 0.6, shade: 0 });                               // mắt gỗ
    } else if (type === 'rod') {                                     // cần cơ bản: một cành cây cong queo, buộc dây
    paintRod(g, r, bare, bend);
  } else if (ROD_LOOK[type]) {
    paintShopRod(g, r, ROD_LOOK[type], bare, bend);
  } else if (type === 'bait') {                                    // đống đất ẩm và hai con giun béo
    blob(g, r, [[-27, 17], [-20, 7], [-9, 8], [-3, 2], [9, 7], [18, 6], [27, 16], [13, 22], [-13, 23]], '#4a3826', { width: 3.2, amp: 2.2, shade: 0.45, gap: 3.5 });
    for (let i = 0; i < 9; i++) { const x = -19 + r() * 36, y = 11 + r() * 8; line(g, [[x, y], [x + 3, y + 1]], r, 1.6); }
    paintWorm(g, r, [[-22, 14], [-19, -2], [-11, -14], [-1, -11], [0, 1], [7, 7], [15, 2], [15, -9], [23, -17]], 9);
    paintWorm(g, r, [[-14, 20], [-5, 11], [4, 17], [13, 18], [26, 8]], 7, '#83504c');
  } else {
    blob(g, r, [[-24, 9], [-19, -6], [-7, -10], [2, 2], [-3, 12]], '#77726a', { width: 3.5, amp: 1.5, shade: 0.45 });
    blob(g, r, [[-2, 10], [2, -12], [15, -17], [25, -3], [21, 11]], '#98928a', { width: 3.5, amp: 1.5, shade: 0.45 });
    blob(g, r, [[-9, 15], [-4, 5], [8, 6], [11, 15]], '#6c675f', { width: 3, amp: 1, shade: 0.3 });
  }
}

/** Cần Câu Cơ Bản. Chỗ nắm (-19,18) và ngọn (23,-23) phải khớp GRIP, TIP trong sprites.js. */
function paintRod(g, r, bare, bend) {
  // cá kéo thì ngọn cong oằn xuống: càng gần ngọn càng lệch nhiều
  const bent = ([x, y]) => { const t = Math.max(0, Math.min(1, ((x + 19) * 42 - (y - 18) * 41) / 3445)); return [x + bend * t * t * 0.7, y + bend * t * t * 0.7]; };
  const pen = (pts, ...a) => line(g, bend ? pts.map(bent) : pts, r, ...a);
  const ink = (pts, ...a) => blob(g, r, bend ? pts.map(bent) : pts, ...a);
  if (!bare) {                                                     // trong balo: dây thừng buông và lưỡi câu rỉ có ngạnh
    pen([[23, -23], [26, -11], [23, 1], [25, 12]], 1.5, INK, 1.2);
    const hook = [[25, 12], [25, 21], [21, 25], [16, 23], [16, 17], [19, 19]];
    pen(hook, 4.2, INK, 0.5);
    pen(hook, 1.6, '#8a5a3c', 0.3);
  }
  const stub = (pts) => { pen(pts, 4.6, INK, 0.8); pen(pts, 1.8, '#8d7453', 0.5); };   // mẩu nhánh bẻ cụt
  stub([[-4, 2], [-5, -6], [-8, -9]]);
  stub([[9, -12], [16, -11], [18, -9]]);
  // thân: một mảnh liền, thót dần và gãy khúc nhẹ như cành thật
  ink([[-28, 23], [-18, 13], [-11, 9], [-6, 0], [2, -7], [9, -10], [14, -18], [23, -24],
    [24, -22], [16, -15], [12, -7], [4, -3], [-2, 4], [-6, 12], [-14, 18], [-22, 29]], '#8d7453', { width: 2.6, amp: 0.7, shade: 0 });
  for (let i = 0; i < 13; i++) {                                   // gạch bóng dọc sườn dưới
    const t = i / 13, x = -21 + t * 40 + (r() - 0.5) * 2, y = 23 - t * 41;
    pen([[x + 0.5, y - 0.5], [x + 4.5 - t * 2.5, y + 2 - t]], 1.1, INK, 0.4);
  }
  pen([[-7, 6], [-3, -1], [3, -5]], 0.9, INK, 0.6);        // thớ nứt
  pen([[8, -8], [12, -12], [14, -16]], 0.9, INK, 0.6);
  ink(oval(1, -3, 2, 1.5, 7), '#2a1c10', { width: 1.2, amp: 0.3, shade: 0 });                   // mắt gỗ
  // tay cầm quấn vải rách, có đuôi vải thõng
  ink([[-25, 20], [-16, 11], [-11, 16], [-20, 26]], '#8e3a2f', { width: 2.4, amp: 0.6, shade: 0.4, gap: 2.6 });
  for (const d of [0, 3.5]) pen([[-22 + d, 17 - d], [-17 + d, 23 - d]], 1.1, INK, 0.4);
  pen([[-20, 25], [-19, 30], [-21, 33]], 2.4, INK, 0.8);
  // dây thừng quấn buộc ở ngọn
  for (const [x, y] of [[18, -20], [20.5, -22]]) pen([[x - 2, y - 2.5], [x + 2.5, y + 2]], 1.8, INK, 0.3);
}

// cần mua: thân, quấn tay, bề dày ở cán / ở ngọn
const ROD_LOOK = {
  rod_wood: { wood: '#7a5530', wrap: '#4c5732', butt: 5.4, tip: 2.2 },
  rod_bamboo: { wood: '#8c8447', wrap: '#6a4d2c', butt: 4.6, tip: 2 },
  rod_bone: { wood: '#c9bd9c', wrap: '#6d2a22', butt: 4.8, tip: 1.8 },
};

/** Cần mua: to, thẳng, chắc hơn cần cơ bản, có cuộn dây. Chỗ nắm và ngọn trùng với paintRod. */
function paintShopRod(g, r, look, bare, bend) {
  const bent = ([x, y]) => { const t = Math.max(0, Math.min(1, (x + 19) / 42)); return [x + bend * t * t * 0.7, y + bend * t * t * 0.7]; };
  const map = (pts) => (bend ? pts.map(bent) : pts);
  const pen = (pts, ...a) => line(g, map(pts), r, ...a);
  const ink = (pts, ...a) => blob(g, r, map(pts), ...a);
  const at = (t, side = 0) => { const w = look.butt + (look.tip - look.butt) * t; return [-27 + 50 * t + side * w * 0.707, 26 - 49 * t + side * w * 0.707]; };
  if (!bare) {
    pen([[23, -23], [27, -10], [24, 2], [25, 12]], 1.5, INK, 1.2);
    const hook = [[25, 12], [25, 21], [21, 25], [16, 23], [16, 17], [19, 19]];
    pen(hook, 4.2, INK, 0.5);
    pen(hook, 1.6, '#8a5a3c', 0.3);
  }
  const ts = [0, 0.25, 0.5, 0.75, 1];
  ink([...ts.map((t) => at(t, -1)), ...[...ts].reverse().map((t) => at(t, 1))], look.wood, { width: 2.6, amp: 0.5, shade: 0.4, gap: 3 });
  if (look === ROD_LOOK.rod_bamboo) for (const t of [0.3, 0.52, 0.74]) pen([at(t, -1.3), at(t, 1.3)], 2.6, INK, 0.3);        // đốt tre
  if (look === ROD_LOOK.rod_bone) for (const t of [0.34, 0.48, 0.62, 0.76]) {                                                    // gai xương sống
    const [x, y] = at(t, -0.8);
    ink([[x - 3, y + 2], [x - 7, y - 6], [x + 1, y - 2]], look.wood, { width: 1.8, amp: 0.4, shade: 0.3 });
  }
  for (const t of [0.42, 0.68, 0.94]) pen([at(t, -1.2), at(t + 0.015, 1.2)], 1.8, INK, 0.3);                                    // khoen xỏ dây
  ink([at(0.02, -1.4), at(0.24, -1.4), at(0.24, 1.4), at(0.02, 1.4)], look.wrap, { width: 2.4, amp: 0.5, shade: 0.45, gap: 2.6 });
  for (const t of [0.07, 0.13, 0.19]) pen([at(t, -1.3), at(t + 0.03, 1.3)], 1.1, INK, 0.3);
  const [cx, cy] = at(0.31, 2);                                                                                                  // cuộn dây
  ink(oval(cx, cy, 7, 7, 10), '#8b7a5b', { width: 2.6, amp: 0.6, shade: 0.45 });
  ink(oval(cx, cy, 2.4, 2.4, 7), '#2a1c10', { width: 1.2, amp: 0.3, shade: 0 });
  pen([[cx, cy], [cx + 6, cy + 4], [cx + 8, cy + 3]], 2, INK, 0.4);
  if (look === ROD_LOOK.rod_wood) for (const [dx, dy] of [[17, -1], [14, 12], [1, 17]]) {                                        // lá bám quanh cuộn dây
    const root = [cx + dx * 0.3, cy + dy * 0.3], tip = [cx + dx * 0.95, cy + dy * 0.95];
    const side = (t, w) => [root[0] + (tip[0] - root[0]) * t - (tip[1] - root[1]) * w, root[1] + (tip[1] - root[1]) * t + (tip[0] - root[0]) * w];
    ink([root, side(0.25, 0.36), side(0.6, 0.34), tip, side(0.6, -0.34), side(0.25, -0.36)], '#6b7a3e', { width: 1.5, amp: 0.4, shade: 0.2 });
    pen([root, side(0.75, 0)], 0.8, INK, 0.3);                                                                                   // gân lá
  }
}

/** Đường cong mượt đi qua các điểm. */
function curve(p, steps = 4) {
  const out = [];
  for (let i = 0; i < p.length - 1; i++) {
    const a = p[i - 1] ?? p[i], b = p[i], c = p[i + 1], d = p[i + 2] ?? c;
    for (let k = 0; k < steps; k++) {
      const t = k / steps;
      out.push([0, 1].map((j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t)));
    }
  }
  out.push(p[p.length - 1]);
  return out;
}

/** Thân dài dày mỏng theo `wide(t)` (t: 0 đầu → 1 cuối), viền mực và gạch bóng dọc một bên. */
function body(g, r, mid, wide, fill, width) {
  const sides = mid.map(([x, y], i) => {
    const [ax, ay] = mid[i - 1] ?? mid[i], [bx, by] = mid[i + 1] ?? mid[i];
    const len = Math.hypot(bx - ax, by - ay) || 1, h = wide(i / (mid.length - 1)) / 2;
    const nx = -(by - ay) / len * h, ny = (bx - ax) / len * h;
    return [[x + nx, y + ny], [x - nx, y - ny]];
  });
  const shape = () => trace(g, [...sides.map((s) => s[0]), ...sides.map((s) => s[1]).reverse()]);
  shape(); g.fillStyle = fill; g.fill();
  g.save(); g.clip();
  sides.forEach(([a, b], i) => {                       // gạch xiên từ giữa thân ra mép bên phải / dưới
    const [edge, far] = a[0] + a[1] > b[0] + b[1] ? [a, b] : [b, a];
    const from = [(edge[0] * 3 + far[0] * 2) / 5, (edge[1] * 3 + far[1] * 2) / 5];
    if (i % 2 === 0) line(g, [from, [edge[0] + 1.5, edge[1] + 1.5]], r, 1.5, 'rgba(15,8,4,.7)', 0.4);
  });
  g.restore();
  for (const side of [0, 1]) line(g, sides.map((s) => s[side]), r, width, INK, 0.5);
  for (const i of [0, sides.length - 1]) line(g, sides[i], r, width, INK, 0.3);
  return sides;
}

/** Giun: hai đầu thuôn, thân chia đốt, có khoang nhạt. */
export function paintWorm(g, r, pts, size, fill = '#9a6056') {
  const mid = curve(pts, 5);
  const sides = body(g, r, mid, (t) => size * (0.12 + 0.88 * Math.sin(Math.PI * (0.03 + t * 0.94)) ** 0.7), fill, size * 0.2);
  const n = sides.length - 1, band = Math.round(n * 0.64);
  if (size > 7) for (let i = band; i < band + 3 && i < n; i++) {             // khoang giun, nằm gọn trong viền
    const [a, b] = sides[i], at = (k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
    line(g, [at(0.18), at(0.82)], r, 1.7, '#ad7a68', 0.2);
  }
  for (let i = 3; i < n - 1; i += 3) {
    const [a, b] = sides[i];
    line(g, [a, [a[0] + (b[0] - a[0]) * 0.75, a[1] + (b[1] - a[1]) * 0.75]], r, size * 0.11, '#3a1a16', 0.5);
  }
}

function berry(g, r, x, y, size) {
  blob(g, r, oval(x, y, size, size, 9), '#8e1f1a', { width: size * 0.34, amp: size * 0.1, shade: 0.45, gap: 3 });
  g.fillStyle = '#e8b9a4'; g.beginPath(); g.arc(x - size * 0.35, y - size * 0.35, size * 0.18, 0, 7); g.fill();
}

/** Bụi quả dại mọc trên đất; hái rồi thì còn bụi trơ, chờ ra quả lại. */
export function paintBush(g, ripe, seed = 3) {
  const r = rng(seed);
  for (const [x, y] of [[-24, -18], [-10, -34], [8, -31], [25, -16], [2, -20]]) line(g, [[0, 6], [x * 0.5, y * 0.4], [x, y]], r, 3.5);
  blob(g, r, [[-30, 2], [-33, -15], [-21, -20], [-18, -33], [-4, -29], [6, -40], [15, -27], [29, -27], [27, -13], [35, -3], [21, 8], [-12, 9]],
    '#414a2b', { width: 4, amp: 4, shade: 0.5 });
  for (let i = 0; i < 9; i++) line(g, [[-22 + r() * 44, -28 + r() * 30], [-18 + r() * 44, -33 + r() * 30]], r, 1.6);
  if (ripe) for (const [x, y] of [[-20, -9], [-6, -23], [12, -19], [21, -5], [-2, -5]]) berry(g, r, x, y, 5.5);
}
