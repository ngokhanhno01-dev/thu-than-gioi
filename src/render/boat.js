// Thuyền gỗ, mái chèo và ông lái đò, cùng kiểu nét mực với phần còn lại.
import { INK, rng, blob, line } from './ink.js';
import { drawCharacter } from './sprites.js';

const HULL = [[62, 0], [40, -25], [-6, -31], [-48, -22], [-55, 0], [-48, 22], [-6, 31], [40, 25]];

export function drawBoat(g, p, time) {
  const b = p.boat, r = rng(41), c = Math.cos(b.angle), s = Math.sin(b.angle);
  const y0 = b.y + Math.sin(time * 2) * 2.5;
  const at = (l, o, lift = 0) => [b.x + l * c - o * s, y0 + (l * s + o * c) * 0.65 - lift];
  const hull = (k, lift) => HULL.map(([l, o]) => at(l * k, o * k, lift));
  const oar = (side) => {
    const sweep = b.rowing ? Math.sin(b.row) * 30 : 6;
    const tip = at(-4 + sweep, side * 82, b.rowing && Math.cos(b.row) * side > 99 ? 12 : -4);
    line(g, [at(-4, side * 8, 30), at(-4, side * 30, 20), tip], r, 6);
    line(g, [at(-4, side * 8, 30), at(-4, side * 30, 20), tip], r, 2.5, '#8d6a43');
    blob(g, r, [[tip[0] - 9, tip[1] - 3], [tip[0], tip[1] - 8], [tip[0] + 9, tip[1] + 3], [tip[0], tip[1] + 8]], '#6b472b', { width: 3 });
  };
  const near = c >= 0 ? 1 : -1;                      // mạn nào đang quay về phía người xem
  blob(g, r, hull(1.04, -4), '#3a2617', { width: 5, shade: 0.4 });
  blob(g, r, hull(1, 12), '#8d6a43', { width: 4, shade: 0.2 });
  blob(g, r, hull(0.74, 12), '#4c321f', { width: 3, shade: 0.3 });
  oar(-near);
  if (b.aboard) {
    g.save();
    g.beginPath(); g.rect(b.x - 110, y0 - 240, 220, 232); g.clip();
    drawCharacter(g, { ...p, x: b.x, y: y0 + 14, moving: false }, 'player', time);
    g.restore();
  }
  const side = HULL.filter(([, o]) => o * near >= 0).map(([l, o]) => at(l, o, 12));
  line(g, side, r, 8);
  line(g, side, r, 3.5, '#a98252');
  oar(near);
}

export function drawFerryman(g, n, time) {
  const r = rng(52);
  drawCharacter(g, { x: n.x, y: n.y, facing: 'down', moving: false, walk: 0, hero: 'nam', id: 'f1' }, 'player', time);
  const { x, y } = n;
  blob(g, r, [[x - 44, y - 108], [x - 4, y - 158], [x + 4, y - 158], [x + 44, y - 108], [x, y - 98]], '#c8ab6c', { width: 4, shade: 0.35 });
  for (const dx of [-24, 0, 24]) line(g, [[x, y - 154], [x + dx, y - 104]], r, 1.4);
  g.font = '21px "Patrick Hand", cursive'; g.textAlign = 'center';
  g.lineWidth = 5; g.strokeStyle = INK; g.strokeText('Lái đò', x, y - 170);
  g.fillStyle = '#e6d3a4'; g.fillText('Lái đò', x, y - 170);
}
