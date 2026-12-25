// Mini map tròn viền gỗ, vòng ngoài là chu kỳ ngày → hoàng hôn → đêm, kim xương chỉ giờ hiện tại.
import { INK, rng, line, blob, oval, trace } from '../render/ink.js';
import { coastPoint, landsOf } from '../world/hubIsland.js';
import { CYCLE, PHASES, dayNightAt } from '../world/daynight.js';

const SIZE = 132, C = SIZE / 2, MAP = 46, RING = 55;   // đơn vị vẽ; canvas gấp đôi cho nét
const SHADES = { day: '#c99a3e', dusk: '#8e3a2f', night: '#2c3552' };
const angle = (p) => p * Math.PI * 2 - Math.PI / 2;    // đầu ngày ở đỉnh, chạy theo chiều kim đồng hồ

function layer() {
  const c = document.createElement('canvas');
  c.width = c.height = SIZE * 2;
  const g = c.getContext('2d');
  g.setTransform(2, 0, 0, 2, 0, 0);
  return [c, g];
}

/** Phần đứng yên: biển, đảo, đường, bến, trận pháp và vòng giờ. Chỉ vẽ một lần cho mỗi đảo. */
function paintBase(map) {
  const [base, g] = layer(), r = rng(19);
  const lands = landsOf(map);                          // mọi đảo nằm gọn trong vòng
  const x0 = Math.min(...lands.map((l) => l.center.x - l.rx * 1.16)), x1 = Math.max(...lands.map((l) => l.center.x + l.rx * 1.16));
  const k = ((MAP - 3) * 2) / (x1 - x0);
  const at = (x, y) => [C + (x - (x0 + x1) / 2) * k, C + (y - map.center.y) * k];

  blob(g, r, oval(C, C, 63, 63, 24), '#6a4d2c', { width: 3.5, amp: 1.2, shade: 0.4 });
  let from = 0;
  PHASES.forEach((phase, i) => {
    const to = (PHASES[i + 1]?.start ?? CYCLE) / CYCLE;
    g.strokeStyle = SHADES[phase.id]; g.lineWidth = 8;
    g.beginPath(); g.arc(C, C, RING, angle(from), angle(to)); g.stroke();
    line(g, [[C + Math.cos(angle(from)) * 49, C + Math.sin(angle(from)) * 49], [C + Math.cos(angle(from)) * 61, C + Math.sin(angle(from)) * 61]], r, 2, INK, 0.5);
    from = to;
  });

  blob(g, r, oval(C, C, MAP + 3, MAP + 3, 24), '#1d2b33', { width: 3, amp: 0.8, shade: 0 });
  g.save(); trace(g, oval(C, C, MAP, MAP, 32)); g.clip();
  for (let i = 0; i < 26; i++) {                        // gợn sóng
    const x = C - MAP + r() * MAP * 2, y = C - MAP + r() * MAP * 2;
    line(g, [[x, y], [x + 4, y - 1.5], [x + 8, y]], r, 1, 'rgba(160,190,190,.3)', 0.4);
  }
  const coast = Array.from({ length: 48 }, (_, i) => { const p = coastPoint((i / 48) * Math.PI * 2); return at(p.x, p.y); });
  for (const d of map.docks) line(g, [at(d.from.x, d.from.y), at(d.to.x, d.to.y)], r, 3.5, '#8b6a42', 0.3);
  blob(g, r, coast, '#5d5a36', { width: 2.2, amp: 0.7, shade: 0.3, gap: 3.5 });
  for (const isl of map.islands ?? []) {
    blob(g, r, Array.from({ length: 24 }, (_, i) => { const p = coastPoint((i / 24) * Math.PI * 2, 1, isl); return at(p.x, p.y); }), '#4a4234', { width: 1.8, amp: 0.6, shade: 0.3, gap: 3 });
  }
  for (const p of map.paths) line(g, p.points.map((q) => at(q.x, q.y)), r, 2.4, '#b08a55', 0.4);
  const [sx, sy] = at(map.spawn.x, map.spawn.y);
  blob(g, r, oval(sx, sy, 6, 6, 10), '#8d8570', { width: 1.6, amp: 0.5, shade: 0 });
  g.restore();
  return { base, at };
}

function sky(g, phase) {
  const r = rng(5), y = SIZE - 11;
  blob(g, r, oval(C, y, 11, 11, 12), '#1a130c', { width: 2.4, amp: 0.6, shade: 0 });
  if (phase === 'night') {
    blob(g, r, oval(C, y, 6.5, 6.5, 12), '#d8d6c0', { width: 1.4, amp: 0.4, shade: 0 });
    blob(g, r, oval(C + 3.5, y - 2, 5.5, 5.5, 12), '#1a130c', { width: 0.1, amp: 0.3, shade: 0 });
  } else {
    const color = phase === 'dusk' ? '#c4532c' : '#e8b23c';
    blob(g, r, oval(C, y, 4.5, 4.5, 10), color, { width: 1.2, amp: 0.3, shade: 0 });
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      line(g, [[C + Math.cos(a) * 6, y + Math.sin(a) * 6], [C + Math.cos(a) * 9, y + Math.sin(a) * 9]], r, 1.4, color, 0.3);
    }
  }
}

export function createMinimap(canvas) {
  canvas.width = canvas.height = SIZE * 2;
  const g = canvas.getContext('2d');
  let cache = null, last = -1;
  return (world, me) => {
    const now = performance.now();
    if (now - last < 100) return;                       // 10 lần/giây là đủ mượt, đỡ tốn máy
    last = now;
    if (cache?.map !== world.map) cache = { map: world.map, ...paintBase(world.map) };
    const day = dayNightAt(world.time);
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, canvas.width, canvas.height);
    g.drawImage(cache.base, 0, 0);
    g.setTransform(2, 0, 0, 2, 0, 0);
    g.fillStyle = `rgba(5,9,28,${day.darkness * 0.5})`;
    g.beginPath(); g.arc(C, C, MAP, 0, 7); g.fill();

    let [x, y] = cache.at(me.x, me.y);
    const far = Math.hypot(x - C, y - C), edge = MAP - 5;
    if (far > edge) { x = C + ((x - C) * edge) / far; y = C + ((y - C) * edge) / far; }   // ra khơi xa: ghim ở mép
    blob(g, rng(8), oval(x, y, 4.2, 4.2, 9), '#f1e6c4', { width: 2.2, amp: 0.3, shade: 0 });

    const a = angle(day.progress), dx = Math.cos(a), dy = Math.sin(a);
    blob(g, rng(9), [[C + dx * 47, C + dy * 47], [C + dx * 64 - dy * 5, C + dy * 64 + dx * 5], [C + dx * 64 + dy * 5, C + dy * 64 - dx * 5]], '#efe6c8', { width: 2, amp: 0.3, shade: 0 });
    sky(g, day.phase.id);
    canvas.setAttribute('aria-label', `Bản đồ ${world.map.name}, ${day.phase.name}`);
  };
}
