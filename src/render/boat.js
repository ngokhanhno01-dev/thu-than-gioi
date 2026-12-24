// Thuyền gỗ, mái chèo và ông lái đò, cùng kiểu nét mực với phần còn lại.
import { INK, rng, blob, line, oval } from './ink.js';
import { drawCharacter } from './sprites.js';

const HULL = [[98, 0], [68, -34], [18, -48], [-52, -42], [-82, -24], [-82, 24], [-52, 42], [18, 48], [68, 34]];
const WOOD = '#8d6238', WOOD_DK = '#5a3b22', WOOD_LT = '#b98a52', INSIDE = '#3b2616';

export function drawBoat(g, p, time) {
  const b = p.boat, r = rng(41), c = Math.cos(b.angle), s = Math.sin(b.angle);
  const y0 = b.y + Math.sin(time * 2) * 2.5;
  const at = (l, o, lift = 0) => [b.x + l * c - o * s, y0 + (l * s + o * c) * 0.65 - lift];
  const ring = (k, lift) => HULL.map(([l, o]) => at(l * k, o * k, lift));

  g.strokeStyle = 'rgba(170,204,192,.35)'; g.lineWidth = 3;                 // gợn nước quanh thân
  g.beginPath(); g.ellipse(b.x, y0 + 4, 76 + 34 * Math.abs(c), 46 + 24 * Math.abs(s), 0, 0, 7); g.stroke();

  const low = ring(0.82, 0), top = ring(1, 28);
  blob(g, r, low, WOOD_DK, { width: 4, shade: 0.4 });
  // vách ván: vẽ từ xa đến gần
  HULL.map((_, i) => [i, (i + 1) % HULL.length]).sort(([a, d], [e, f]) => top[a][1] + top[d][1] - top[e][1] - top[f][1])
    .forEach(([i, j]) => {
      blob(g, r, [low[i], low[j], top[j], top[i]], WOOD, { width: 3, amp: 0.6, shade: 0.2 });
      for (const k of [0.36, 0.68]) {
        const mix = (n) => [low[n][0] + (top[n][0] - low[n][0]) * k, low[n][1] + (top[n][1] - low[n][1]) * k];
        line(g, [mix(i), mix(j)], r, 2, INK);
      }
    });
  blob(g, r, top, WOOD_LT, { width: 4.5, shade: 0.15 });                    // mép thuyền
  blob(g, r, ring(0.82, 28), INSIDE, { width: 3, shade: 0.3 });             // lòng thuyền
  for (const o of [-22, 0, 22]) line(g, [at(-62, o, 14), at(62, o * 0.7, 14)], r, 2.4, '#6d4a2b');
  for (const l of [-52, -6]) {                                             // ván ngồi
    blob(g, r, [at(l - 9, -37, 24), at(l + 9, -38, 24), at(l + 9, 38, 24), at(l - 9, 37, 24)], WOOD, { width: 3, shade: 0.25 });
  }
  line(g, [at(94, 0, 22), at(104, 0, 48)], r, 10);                          // sống mũi
  line(g, [at(94, 0, 22), at(104, 0, 48)], r, 5, WOOD_LT);

  const phase = b.rowing ? b.row : 0, sweep = b.rowing ? Math.sin(phase) * 30 : 4;
  const oars = [-1, 1].map((side) => {
    const hand = at(-6 - sweep * 0.45, side * 17, 46);
    const lock = at(-6, side * 46, 36);
    const tip = at(-6 + sweep, side * 118, b.rowing ? Math.max(0, -Math.cos(phase)) * 22 : 2);
    return { side, hand, lock, tip, y: at(0, side * 46)[1] };
  }).sort((a, d) => a.y - d.y);
  const oar = ({ hand, lock, tip }) => {
    const dx = tip[0] - lock[0], dy = tip[1] - lock[1], d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d;
    const pt = (back, w) => [tip[0] - ux * back - uy * w, tip[1] - uy * back + ux * w];
    for (const [width, color] of [[10, INK], [5.5, WOOD_LT]]) line(g, [hand, lock, pt(26, 0)], r, width, color);
    blob(g, r, [pt(32, -4), pt(22, -11), pt(-6, -10), pt(-10, 0), pt(-6, 10), pt(22, 11), pt(32, 4)], WOOD, { width: 3.5, shade: 0.3 });
    line(g, [pt(28, 0), pt(-6, 0)], r, 2);                                  // thớ gỗ
    blob(g, r, oval(lock[0], lock[1], 6, 6, 8), '#4a4540', { width: 2.6, shade: 0 });   // cọc chèo sắt
  };
  // tay: từ vai tới chuôi chèo, nắm tay ôm quanh cán
  const origin = y0 + 2, side = p.facing === 'left' || p.facing === 'right';
  const arm = ({ side: k, hand }) => {
    const sh = [b.x + (side ? k * 4 : -s * k * 12 || k * 12), origin - 49];
    const elbow = [(sh[0] + hand[0]) / 2 + (hand[0] > sh[0] ? 6 : -6), (sh[1] + hand[1]) / 2 + 9];
    line(g, [sh, elbow, hand], r, 7);
    line(g, [sh, elbow], r, 9, INK); line(g, [sh, elbow], r, 5, p.hero === 'nu' ? '#7a5560' : '#8b7a5b');
    blob(g, r, oval(hand[0], hand[1], 6, 5.5, 8), '#e6e0cf', { width: 2.6, shade: 0 });
  };

  if (!b.aboard) return oars.forEach(oar);
  const rower = () => {
    g.save();
    g.beginPath(); g.rect(b.x - 130, y0 - 260, 260, 242); g.clip();
    drawCharacter(g, { ...p, x: b.x, y: origin, moving: false, rowing: true }, 'player', time);
    g.restore();
  };
  oar(oars[0]);
  if (p.facing === 'up') { arm(oars[0]); arm(oars[1]); rower(); oar(oars[1]); }
  else { rower(); arm(oars[0]); oar(oars[1]); arm(oars[1]); }
}

/** Nhãn trên đầu, vẽ theo pixel màn hình để luôn đọc được dù camera xa. */
export function drawLabel(g, x, y, lines, time = null) {
  g.save();
  g.font = '16px "Patrick Hand", cursive'; g.textAlign = 'center'; g.textBaseline = 'middle';
  const w = Math.max(...lines.map((t) => g.measureText(t).width)) / 2 + 12, h = lines.length * 18 + 8;
  const bob = time === null ? 0 : Math.sin(time * 5) * 4, bottom = y - (time === null ? 0 : 24);
  blob(g, rng(8), [[x - w, bottom - h], [x + w, bottom - h], [x + w, bottom], [x - w, bottom]], '#e6d3a4', { width: 3, shade: 0 });
  g.fillStyle = INK;
  lines.forEach((t, i) => g.fillText(t, x, bottom - h + 13 + i * 18));
  if (time !== null) {                                                     // mũi tên chỉ xuống
    blob(g, rng(9), [[x - 5, y - 20 + bob], [x + 5, y - 20 + bob], [x + 5, y - 9 + bob], [x + 12, y - 9 + bob], [x, y + 5 + bob],
      [x - 12, y - 9 + bob], [x - 5, y - 9 + bob]], '#ffcf6e', { width: 3, shade: 0 });
  }
  g.restore();
}

export function drawFerryman(g, n, time) {
  const r = rng(52);
  drawCharacter(g, { x: n.x, y: n.y, facing: 'down', moving: false, walk: 0, hero: 'nam', id: 'f1' }, 'player', time);
  const { x, y } = n;
  blob(g, r, [[x - 44, y - 108], [x - 4, y - 158], [x + 4, y - 158], [x + 44, y - 108], [x, y - 98]], '#c8ab6c', { width: 4, shade: 0.35 });
  for (const dx of [-24, 0, 24]) line(g, [[x, y - 154], [x + dx, y - 104]], r, 1.4);
}
