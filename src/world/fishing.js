// Quăng cần: chỉ logic, không dùng DOM. Kéo cá làm ở bước sau (giật trúng xong cá vẫn tuột).
import { isOpenWater } from './hubIsland.js';
import { heldStack, countOf, useOne } from './items.js';
import { FISH, rollSize } from './fish.js';

export const CAST = { near: 170, far: 100, maxLine: 450 };   // nước cách bao xa thì quăng được, phao văng thêm, dây dài nhất

// giây: chờ cá tới [ít nhất, nhiều nhất]; mỗi lần rỉa; khoảng giật kịp; hoạt ảnh sau khi giật trúng / hụt
export const BITE = { wait: [3, 10], nibble: 1.1, window: 1, circle: 4.5, hooked: 1.8, gone: 1.2 };

export const atHelm = (p) => !!(p.boat?.aboard && p.boat.helm);      // đang lái thì không cầm cần

const hasRod = (p) => !p.dead && !p.swimming && !atHelm(p) && heldStack(p)?.type === 'rod';
export const hasTackle = (p) => hasRod(p) && !!p.bait && countOf(p.bag, p.bait) > 0;

/** Cỡ bóng cá: 0 nhỏ, 1 vừa, 2 khổng lồ (lượn vờn trước khi ăn mồi). */
export const sizeTier = (cm) => (cm >= 36 ? 2 : cm >= 22 ? 1 : 0);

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

export function startFishing(map, p, rand = Math.random) {
  const spot = hasTackle(p) && castSpot(map, p);
  if (!spot) return false;
  const dx = spot.x - p.x, dy = spot.y - p.y;
  p.facing = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up';
  const [lo, hi] = BITE.wait;
  const fishing = { ...spot, t: 0, aboard: !!p.boat?.aboard, phase: 'wait', pt: 0, wait: lo + (hi - lo) * rand(), nibbles: 1 + Math.floor(rand() * 3) };
  // cá định sẵn từ lúc quăng để bóng lượn tới đã đúng cỡ
  // TẠM: 8 loài ra đều nhau, % may mắn chưa tính (chủ dự án chưa chốt tỉ lệ)
  const fish = FISH[Math.floor(rand() * FISH.length)];
  Object.assign(fishing, { fish: fish.id, ...rollSize(fish, rand) });
  Object.assign(p, { fishing, target: null, moving: false, recall: 0 });
  return true;
}

const turn = (f, phase) => Object.assign(f, { phase, pt: 0 });

/** Bấm nút khi đang thả câu. Trả về: 'reel' thu dây, 'early' giật sớm, 'hit' giật trúng, null nếu đang diễn hoạt ảnh. */
export function strike(p) {
  const f = p.fishing;
  if (!f) return null;
  if (f.phase === 'wait' || f.phase === 'circle') { p.fishing = null; return 'reel'; }      // cá chưa đụng mồi: thu dây, còn mồi
  if (f.phase === 'nibble') { turn(f, 'gone'); return 'early'; }
  if (f.phase === 'bite') { turn(f, 'hooked'); return 'hit'; }
  return null;
}

/**
 * Chờ → (cá khổng lồ lượn vờn) → rỉa mồi 1–3 lần → cắn thật (trừ 1 mồi) → giật kịp hay hụt. Trả về 'bite' hoặc 'late' đúng lúc xảy ra.
 * Đi chỗ khác, cất cần, hết mồi, xuống nước, biến về… thì thu dây.
 */
export function updateFishing(p, dt, rand = Math.random) {
  const f = p.fishing;
  if (!f) return null;
  f.t += dt;
  f.pt += dt;
  const baited = ['wait', 'circle', 'nibble'].includes(f.phase);       // cá đã đớp thì mồi cuối cùng mất cũng không thu dây
  if (!(baited ? hasTackle(p) : hasRod(p)) || p.moving || p.recall || f.aboard !== !!p.boat?.aboard || Math.hypot(f.x - p.x, f.y - p.y) > CAST.maxLine) {
    p.fishing = null;
    return null;
  }
  if (f.phase === 'wait' && f.pt >= f.wait) {
    turn(f, sizeTier(f.cm) === 2 ? 'circle' : 'nibble');
  } else if (f.phase === 'circle' && f.pt >= BITE.circle) {
    turn(f, 'nibble');
  } else if (f.phase === 'nibble' && f.pt >= f.nibbles * BITE.nibble) {
    useOne(p.bag, p.bait);
    turn(f, 'bite');
    return 'bite';
  } else if (f.phase === 'bite' && f.pt >= BITE.window) {
    turn(f, 'gone');
    return 'late';
  } else if ((f.phase === 'hooked' || f.phase === 'gone') && f.pt >= BITE[f.phase]) p.fishing = null;
  return null;
}
