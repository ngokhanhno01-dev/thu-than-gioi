// Quăng cần: chỉ logic, không dùng DOM. Cá cắn và kéo cá làm ở bước sau (chưa trừ mồi).
import { isOpenWater } from './hubIsland.js';
import { heldStack, countOf } from './items.js';

export const CAST = { near: 170, far: 100, maxLine: 450 };   // nước cách bao xa thì quăng được, phao văng thêm, dây dài nhất

export const hasTackle = (p) => !p.dead && !p.swimming && heldStack(p)?.type === 'rod' && !!p.bait && countOf(p.bag, p.bait) > 0;

const FACE = { right: 0, down: Math.PI / 2, left: Math.PI, up: -Math.PI / 2 };

/** Chỗ phao sẽ rơi: ưu tiên phía đang nhìn, không thì phía có nước gần nhất. null = xa nước quá. */
export function castSpot(map, p) {
  const at = (a, d) => ({ x: p.x + Math.cos(a) * d, y: p.y + Math.sin(a) * d });
  const water = (a, d) => { const q = at(a, d); return isOpenWater(map, q.x, q.y); };
  const edge = (a) => { for (let d = 60; d <= CAST.near; d += 10) if (water(a, d)) return d; return Infinity; };
  let angle = FACE[p.facing] ?? 0, best = edge(angle);
  if (best === Infinity) {
    for (let i = 0; i < 16; i++) {
      const a = (i * Math.PI) / 8, d = edge(a);
      if (d < best) { angle = a; best = d; }
    }
  }
  if (best === Infinity) return null;
  let d = best;
  const far = CAST.far + (Math.sin(angle) < -0.7 ? 110 : 0);      // quăng lên phía trên thì xa hơn, khỏi che đầu
  while (d < best + far && water(angle, d + 10)) d += 10;
  return at(angle, d);
}

export function startFishing(map, p) {
  const spot = hasTackle(p) && castSpot(map, p);
  if (!spot) return false;
  const dx = spot.x - p.x, dy = spot.y - p.y;
  p.facing = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up';
  if (p.boat?.aboard) p.boat.helm = false;                  // đang cầm chèo thì đứng dậy rồi mới quăng
  Object.assign(p, { fishing: { ...spot, t: 0, aboard: !!p.boat?.aboard }, target: null, moving: false, recall: 0 });
  return true;
}

/** Đi chỗ khác, cất cần, hết mồi, xuống nước, biến về… thì thu dây. */
export function updateFishing(p, dt) {
  const f = p.fishing;
  if (!f) return;
  f.t += dt;
  if (!hasTackle(p) || p.moving || p.recall || f.aboard !== !!p.boat?.aboard || (p.boat?.aboard && p.boat.helm)
    || Math.hypot(f.x - p.x, f.y - p.y) > CAST.maxLine) p.fishing = null;
}
