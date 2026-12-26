// Nền tĩnh của đảo vẽ MỘT LẦN ra canvas phụ: vách đá, đất, rêu, đường mòn, bến, trận pháp.
import { drawPool } from './skins.js';
import { coastPoint } from '../world/hubIsland.js';
import { INK, rng, rough, trace, oval, line, hatch, blob } from './ink.js';

const TAU = Math.PI * 2;
const coast = (scale, dy = 0, n = 220, land) =>
  Array.from({ length: n }, (_, i) => { const p = coastPoint((i / n) * TAU, scale, land); return [p.x, p.y + dy]; });

/** Vị trí các mốc khắc chữ chỉ hướng (renderer cũng dùng để thắp rune ban đêm). */
export function waymarks(map) {
  const letter = { east: 'Đ', west: 'T', north: 'B', south: 'N' };
  return map.paths.flatMap((p) => [2, 5].map((i) => {
    const q = p.points[i], side = i === 2 ? 1 : -1;
    return { x: q.x - Math.sin(p.angle) * 72 * side, y: q.y + Math.cos(p.angle) * 72 * side, letter: letter[p.id] };
  }));
}

function inkTuft(g, r, x, y, s) {
  const color = ['#1d2110', '#2c3216', '#4f5327'][Math.floor(r() * 3)];
  for (let i = -3; i <= 3; i++) {
    const h = s * (0.6 + r() * 0.8);
    g.strokeStyle = color; g.lineWidth = 1.2 + r() * 1.4;
    g.beginPath();
    g.moveTo(x + i * 2.4, y);
    g.quadraticCurveTo(x + i * 3.5, y - h * 0.6, x + i * 6 + (r() - 0.5) * 6, y - h);
    g.stroke();
  }
}

const stone = (g, r, x, y, rx, ry, fill = '#6f6a5e') =>
  blob(g, r, oval(x, y, rx, ry, 7), fill, { width: 2.4, amp: rx * 0.16, shade: 0.5, gap: 3.5 });

function drawCliff(g, r, map) {
  blob(g, r, coast(1.012, 52), '#2a211b', { width: 7, amp: 3, shade: 0 });
  for (let i = 0; i < 620; i++) {                       // thớ đá dọc vách phía dưới
    const p = coastPoint(r() * Math.PI, 0.995 + r() * 0.012);
    line(g, [[p.x, p.y + 6], [p.x + (r() - 0.5) * 8, p.y + 20 + r() * 30]], r, 1.5 + r() * 2.5, r() < 0.3 ? '#5a4a3a' : INK, 2);
  }
}

function drawLand(g, r, map) {
  blob(g, r, coast(1), '#7d6645', { width: 6, amp: 2.5, shade: 0 });        // đất mép bờ
  blob(g, r, coast(0.935), '#474a27', { width: 3.5, amp: 7, shade: 0 });    // thảm rêu úa
  g.save();
  trace(g, coast(0.93)); g.clip();
  for (let i = 0; i < 260; i++) {                       // mảng đất khô / rêu đậm
    const x = r() * map.width, y = r() * map.height, rx = 40 + r() * 110;
    trace(g, rough(oval(x, y, rx, rx * 0.55, 12), r, 14));
    g.fillStyle = ['rgba(92,62,34,.34)', 'rgba(22,30,14,.34)', 'rgba(140,116,58,.18)'][i % 3];
    g.fill();
    if (i % 4 === 0) { g.save(); g.clip(); hatch(g, r, x - rx, y - rx, rx * 2, rx * 2, { gap: 11, color: 'rgba(14,10,4,.22)' }); g.restore(); }
  }
  for (let i = 0; i < 1500; i++) inkTuft(g, r, r() * map.width, r() * map.height, 9 + r() * 12);
  for (let i = 0; i < 260; i++) {                       // vết nứt đất
    const x = r() * map.width, y = r() * map.height;
    line(g, [[x, y], [x + 14 + r() * 18, y + (r() - 0.5) * 18], [x + 34 + r() * 24, y + (r() - 0.5) * 30]], r, 1.6, 'rgba(14,8,3,.6)', 3);
  }
  g.restore();
  for (let i = 0; i < 230; i++) {                       // bờ đá
    const p = coastPoint((i / 230) * TAU + r() * 0.01, 0.968 + r() * 0.03);
    stone(g, r, p.x, p.y, 7 + r() * 16, 5 + r() * 9, r() < 0.5 ? '#625c52' : '#77705f');
  }
}

function drawDock(g, r, d) {
  const len = Math.hypot(d.to.x - d.from.x, d.to.y - d.from.y);
  const ux = (d.to.x - d.from.x) / len, uy = (d.to.y - d.from.y) / len, h = d.width / 2;
  const at = (s, o) => [d.from.x + ux * s - uy * o, d.from.y + uy * s + ux * o];
  for (let s = -10; s < len + 18; s += 23) {            // từng tấm ván xộc xệch
    const j = (r() - 0.5) * 10;
    blob(g, r, [at(s, -h - j), at(s + 21, -h + j), at(s + 21, h + j), at(s, h - j)], r() < 0.5 ? '#6b472b' : '#5a3b24',
      { width: 3, shade: 0.25 });
    line(g, [at(s + 9, -h + 10), at(s + 11, h - 18)], r, 1.2, 'rgba(20,10,4,.6)', 2);
  }
  for (const s of [len * 0.45, len + 8]) for (const o of [-h - 4, h + 4]) {   // cọc buộc thuyền
    const [x, y] = at(s, o);
    blob(g, r, oval(x, y, 11, 11, 9), '#3f2a1a', { width: 3.5 });
    line(g, [[x - 5, y], [x + 4, y + 2]], r, 2);
  }
}

function drawPaths(g, r, map) {
  const stroke = (pts, width, color) => {
    g.lineCap = g.lineJoin = 'round'; g.lineWidth = width; g.strokeStyle = color;
    trace(g, pts.map((p) => [p.x, p.y]), false); g.stroke();
  };
  for (const p of map.paths) stroke(p.points, p.width + 18, '#2a1d10');
  for (const p of map.paths) stroke(p.points, p.width, '#806140');
  for (const p of map.paths) stroke(p.points, p.width * 0.55, '#94744c');
  for (const p of map.paths) {
    for (let i = 0; i < p.points.length - 1; i++) {
      const a = p.points[i], b = p.points[i + 1];
      const len = Math.hypot(b.x - a.x, b.y - a.y), nx = -(b.y - a.y) / len, ny = (b.x - a.x) / len;
      const at = (t, o) => [a.x + (b.x - a.x) * t + nx * o, a.y + (b.y - a.y) * t + ny * o];
      for (let s = 0; s < len; s += 9) {                // mép đường lởm chởm + sỏi
        for (const side of [-1, 1]) {
          const [x, y] = at(s / len, side * (p.width / 2 + (r() - 0.5) * 12));
          line(g, [[x, y], [x + (r() - 0.5) * 16, y + (r() - 0.5) * 16]], r, 2 + r() * 2.5, 'rgba(24,15,6,.8)');
        }
        const [x, y] = at(s / len, (r() - 0.5) * p.width * 0.85);
        if (r() < 0.45) stone(g, r, x, y, 2.5 + r() * 4, 2 + r() * 3, '#a8926c');
        else line(g, [[x, y], [x + 6, y + 2]], r, 1.3, 'rgba(30,18,8,.55)');
      }
      for (let s = 20; s < len; s += 58) {              // đá kè hai bên
        for (const side of [-1, 1]) {
          const [x, y] = at(s / len, side * (p.width / 2 + 13));
          stone(g, r, x, y, 9 + r() * 5, 7 + r() * 3);
        }
      }
    }
  }
  for (const m of waymarks(map)) {                      // phiến đá mốc khắc chữ hướng
    blob(g, r, oval(m.x, m.y, 27, 21, 8), '#837c6b', { width: 4, amp: 3 });
    g.font = '38px "Patrick Hand", serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.strokeStyle = INK; g.lineWidth = 6; g.strokeText(m.letter, m.x, m.y + 1);
    g.fillStyle = '#f0c780'; g.fillText(m.letter, m.x, m.y + 1);
  }
}

function drawPlot(g, r, p) {
  blob(g, r, oval(p.x + p.w / 2, p.y + p.h / 2, p.w * 0.55, p.h * 0.56, 20), '#6a5236', { width: 2, amp: 9, shade: 0 });
  for (let i = 0; i < 90; i++) {
    const x = p.x + r() * p.w, y = p.y + r() * p.h;
    line(g, [[x, y], [x + 5 + r() * 9, y - 3 - r() * 5]], r, 1.4, 'rgba(30,18,8,.5)');
  }
  const corners = [[p.x, p.y], [p.x + p.w, p.y], [p.x + p.w, p.y + p.h], [p.x, p.y + p.h]];
  corners.forEach(([x, y], i) => {                      // dây thừng căng giữa 4 cọc
    const [bx, by] = corners[(i + 1) % 4];
    line(g, [[x, y], [(x + bx) / 2, (y + by) / 2 + 12], [bx, by]], r, 3.5, '#2b1c0e', 2);
  });
  for (const [x, y] of corners) blob(g, r, [[x - 7, y + 6], [x - 5, y - 22], [x + 1, y - 29], [x + 7, y - 20], [x + 8, y + 6]], '#5d4026', { width: 3 });
}

/** Ký tự rune góc cạnh, mỗi seed một hình. */
export function rune(g, r, x, y, s, color, width = 3) {
  const p = () => [x + (Math.floor(r() * 3) - 1) * s * 0.6, y + (Math.floor(r() * 3) - 1) * s];
  line(g, [[x, y - s], [x, y + s]], r, width, color);
  line(g, [p(), [x, y], p()], r, width, color);
}

function drawSpawnCircle(g, r, { x, y, radius: R }) {
  const ring = (n, inner, outer, colors) => {           // vòng phiến đá ghép tay
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU, b = ((i + 0.93) / n) * TAU;
      const pt = (t, rad) => [x + Math.cos(t) * rad, y + Math.sin(t) * rad];
      blob(g, r, [pt(a, inner), pt(a, outer), pt((a + b) / 2, outer + r() * 7), pt(b, outer), pt(b, inner), pt((a + b) / 2, inner)],
        colors[i % colors.length], { width: 3.5, amp: 2, shade: 0.3 });
    }
  };
  blob(g, r, oval(x, y, R + 52, R + 52, 40), '#3a3127', { width: 3, amp: 9, shade: 0 });
  ring(22, R + 4, R + 34, ['#777062', '#69645a', '#807666']);
  ring(14, R - 36, R, ['#565045', '#615a4e']);
  blob(g, r, oval(x, y, R - 40, R - 40, 40), '#302923', { width: 5, shade: 0 });
  g.save();
  trace(g, oval(x, y, R - 43, R - 43, 40)); g.clip();
  hatch(g, r, x - R, y - R, R * 2, R * 2, { gap: 9, color: 'rgba(0,0,0,.35)', cross: true });
  g.restore();
  for (let i = 0; i < 14; i++) {                        // rune khắc trên vòng đá trong
    const a = ((i + 0.46) / 14) * TAU;
    rune(g, r, x + Math.cos(a) * (R - 18), y + Math.sin(a) * (R - 18), 10, '#e0b36a', 2.6);
  }
  const circle = (rad, color, w) => line(g, [...oval(x, y, rad, rad, 36), [x + rad, y]], r, w, color, 1.2);
  circle(R - 50, '#c9955a', 3.5); circle(R - 59, '#8f6a42', 1.6); circle(48, '#c9955a', 3);
  const pt = (i, rad) => [x + Math.cos((i / 7) * TAU - Math.PI / 2) * rad, y + Math.sin((i / 7) * TAU - Math.PI / 2) * rad];
  line(g, Array.from({ length: 8 }, (_, i) => pt((i * 3) % 7, R - 52)), r, 2.8, '#c9955a');   // sao 7 cánh
  for (let i = 0; i < 7; i++) {
    const [px, py] = pt(i, R - 52);
    blob(g, r, oval(px, py, 9, 9, 9), '#e8c27c', { width: 3, shade: 0.35 });
  }
  blob(g, r, oval(x, y, 24, 24, 14), '#1d1713', { width: 5, shade: 0 });
  blob(g, r, oval(x, y, 14, 14, 10), '#f1d79a', { width: 2.5, shade: 0.3 });
}

/** Hạt giấy da: phủ lên toàn đảo cho chất liệu cũ. */
function grain(g, r, w, h) {
  const tile = document.createElement('canvas');
  tile.width = tile.height = 256;
  const t = tile.getContext('2d');
  for (let i = 0; i < 2600; i++) {
    t.fillStyle = r() < 0.6 ? `rgba(20,10,0,${r() * 0.28})` : `rgba(230,205,150,${r() * 0.16})`;
    t.fillRect(r() * 256, r() * 256, 1 + r() * 2, 1 + r() * 2);
  }
  g.save();
  g.globalCompositeOperation = 'source-atop';           // chỉ phủ lên đất, không phủ ra biển
  g.fillStyle = g.createPattern(tile, 'repeat');
  g.fillRect(0, 0, w, h);
  g.restore();
}

/** scale < 1: ảnh nền nhỏ hơn cho máy có màn hình nhỏ, đỡ tốn bộ nhớ. */
export function buildGround(map, scale = 1) {
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(map.width * scale); canvas.height = Math.round(map.height * scale);
  const g = canvas.getContext('2d');
  g.scale(scale, scale);
  const r = rng(2026);
  drawCliff(g, r, map);
  drawLand(g, r, map);
  for (const d of map.docks) if (!d.island) drawDock(g, r, d);
  for (const p of map.plots) drawPlot(g, r, p);
  drawPaths(g, r, map);
  drawSpawnCircle(g, r, map.spawn);
  grain(g, r, map.width, map.height);
  return canvas;
}

/** Nền đảo ngoài khơi (màu đất theo isl.ground): đất xám, lá mục, rễ bò. Trả về ảnh và vị trí của nó trong thế giới. */
export function buildIsland(map, isl, scale = 1) {
  const x = isl.center.x - isl.rx * 1.3, y = isl.center.y - isl.ry * 1.25, w = isl.rx * 2.6, h = isl.ry * 2.5 + 80;
  const canvas = Object.assign(document.createElement('canvas'), { width: Math.round(w * scale), height: Math.round(h * scale) });
  const g = canvas.getContext('2d');
  g.scale(scale, scale);
  g.translate(-x, -y);
  const r = rng(404), ring = (s, dy = 0) => coast(s, dy, 180, isl);
  blob(g, r, ring(1.012, 52), '#231c19', { width: 7, amp: 3, shade: 0 });                 // vách đá
  for (let i = 0; i < 300; i++) {
    const p = coastPoint(r() * Math.PI, 0.995, isl);
    line(g, [[p.x, p.y + 6], [p.x + (r() - 0.5) * 8, p.y + 20 + r() * 30]], r, 1.5 + r() * 2.5, r() < 0.3 ? '#4a4038' : INK, 2);
  }
  blob(g, r, ring(1), isl.ground[0], { width: 6, amp: 2.5, shade: 0 });
  blob(g, r, ring(0.92), isl.ground[1], { width: 3.5, amp: 9, shade: 0 });                    // đất mùn xám
  g.save();
  trace(g, ring(0.91)); g.clip();
  const px = () => isl.center.x + (r() - 0.5) * isl.rx * 2, py = () => isl.center.y + (r() - 0.5) * isl.ry * 2;
  for (let i = 0; i < 120; i++) {
    const cx = px(), cy = py(), rx = 40 + r() * 100;
    trace(g, rough(oval(cx, cy, rx, rx * 0.55, 12), r, 14));
    g.fillStyle = ['rgba(20,16,14,.4)', 'rgba(104,66,34,.28)', 'rgba(120,112,92,.16)'][i % 3];
    g.fill();
    if (i % 3 === 0) { g.save(); g.clip(); hatch(g, r, cx - rx, cy - rx, rx * 2, rx * 2, { gap: 10, color: 'rgba(8,6,3,.3)', cross: true }); g.restore(); }
  }
  for (let i = 0; i < 900; i++) {                                                          // lá mục
    const cx = px(), cy = py();
    line(g, [[cx, cy], [cx + 4 + r() * 7, cy - 3 + r() * 6]], r, 2 + r() * 3, ['#6e4a26', '#4a3a24', '#1c170f'][i % 3], 1.5);
  }
  for (let i = 0; i < (isl.pools ?? 0); i++) {                                           // vũng nước đầm
    const a = (i / isl.pools) * TAU + 0.6, d = 0.42 + (i % 3) * 0.14;
    drawPool(g, isl.center.x + Math.cos(a) * isl.rx * d, isl.center.y + Math.abs(Math.sin(a)) * isl.ry * d * 0.9 + 20, 52 + r() * 40);
  }
  for (let i = 0; i < 220; i++) inkTuft(g, r, px(), py(), 8 + r() * 10);
  for (const p of map.props) {                                                             // rễ bò quanh gốc
    if (p.type !== 'deadtree' && p.type !== 'stump') continue;
    for (let i = 0; i < 4; i++) {
      const a = r() * TAU, len = 34 + r() * 40;
      line(g, [[p.x, p.y], [p.x + Math.cos(a) * len * 0.5, p.y + Math.sin(a) * len * 0.3 + 6], [p.x + Math.cos(a) * len, p.y + Math.sin(a) * len * 0.55]], r, 4, '#17100b', 3);
    }
  }
  g.restore();
  for (let i = 0; i < 130; i++) {
    const p = coastPoint((i / 130) * TAU + r() * 0.01, 0.965 + r() * 0.03, isl);
    stone(g, r, p.x, p.y, 7 + r() * 16, 5 + r() * 9, r() < 0.5 ? '#4f4b45' : '#66615a');
  }
  for (const d of map.docks) if (d.island === isl.id) drawDock(g, r, d);
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); grain(g, r, canvas.width, canvas.height); g.restore();
  return { img: canvas, x, y, w, h };
}
