// Người chơi: chỉ đọc "intent" (ý định), không đọc bàn phím/chạm trực tiếp.
// Nhờ vậy sau này server có thể chạy lại đúng logic này với intent gửi từ client.
import { emptyBag } from '../world/items.js';
import { CONFIG } from '../config.js';
import { isWalkable, isOpenWater } from '../world/hubIsland.js';
import { tryWade } from './shore.js';

export function createPlayer(id, spawn) {
  const { maxHp, maxHunger, radius } = CONFIG.player;
  return {
    id, x: spawn.x, y: spawn.y, radius,
    oxygen: 100, swimming: false, dead: false, deadTime: 0,
    boats: [],         // thuyền đã có
    boatType: 'raft',  // thuyền đang dùng, khóa trong BOATS
    hero: 'nam',      // 'nam' | 'nu'
    look: { hair: 0, face: 0, color: 0 },
    name: '',
    facing: 'down', moving: false, walk: 0,
    hp: maxHp, maxHp, hunger: maxHunger, maxHunger, thirst: 100, maxThirst: 100,
    target: null,     // điểm đến khi bấm chuột
    held: null,       // số ô trên thanh đang cầm trên tay
    eating: 0,        // giây đã nhai; 0 = không ăn
    bait: null,       // loại mồi đang trang bị (khóa trong ITEMS)
    fishing: null,    // đang thả câu: {x, y, t, aboard}
    coins: 0,         // đồng cổ
    gems: 0,          // đá quý (chưa có cách kiếm)
    level: 1, exp: 0, expMax: 30,    // câu cá được EXP, xem world/level.js
    bag: emptyBag(),  // các ô balo đã mở: null hoặc {type, count}
    attack: 0,        // thời gian đã trôi của cú đấm, 0 = không đấm
    recall: 0,        // tiến độ niệm "Biến về" (giây), 0 = không niệm
    light: 'light',   // 'light' | 'dim' | 'dark'
  };
}

export const facingFrom = (dx, dy) =>
  Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up';

/** Đi từng trục để trượt dọc theo vật cản thay vì dính cứng. */
function tryMove(map, p, dx, dy) {
  let moved = false;
  if (dx && isWalkable(map, p.x + dx, p.y, p.radius)) { p.x += dx; moved = true; }
  if (dy && isWalkable(map, p.x, p.y + dy, p.radius)) { p.y += dy; moved = true; }
  return moved;
}

export function respawn(world, p) {
  p.x = world.map.spawn.x;
  p.y = world.map.spawn.y;
  p.target = null;
  p.recall = 0;
  if (p.boat) p.boat.aboard = false;
  p.swimming = false;
  p.facing = 'down';
  world.events.push({ type: 'teleport', x: p.x, y: p.y });
}

export function updatePlayer(world, p, intent, dt) {
  let { mx = 0, my = 0 } = intent;
  const manual = Math.hypot(mx, my) > 0.05;

  if (intent.recall && !p.recall) { p.recall = dt; p.target = null; }
  if (manual) p.target = null;
  else if (intent.moveTo) p.target = intent.moveTo;

  if (p.target) {
    const dx = p.target.x - p.x, dy = p.target.y - p.y, d = Math.hypot(dx, dy);
    if (d < 6) p.target = null;
    else {
      const k = Math.min(1, d / (CONFIG.player.speed * dt)) / d;
      mx = dx * k; my = dy * k;
    }
  }

  const len = Math.hypot(mx, my);
  if (len > 1) { mx /= len; my /= len; }
  p.moving = len > 0.05;

  if (p.moving) {
    p.recall = intent.recall ? p.recall : 0;      // di chuyển sẽ hủy niệm
    p.facing = facingFrom(mx, my);
    const step = CONFIG.player.speed * dt, m = Math.hypot(mx, my);
    const eager = !!p.target && isOpenWater(world.map, p.target.x, p.target.y);
    if (tryWade(world.map, p, mx / m, my / m, dt, eager)) return;
    if (tryMove(world.map, p, mx * step, my * step)) p.walk += dt * 14 * Math.min(1, len);
    else { p.moving = false; if (!eager) p.target = null; }
  } else p.wade = 0;

  if (p.recall) {
    p.recall += dt;
    if (p.recall >= CONFIG.recallSeconds) respawn(world, p);
  }
}
