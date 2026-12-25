// Đồ nhặt được trên đảo (cành khô, đá vụn). Chỉ logic, không dùng DOM.
import { isWalkable } from './hubIsland.js';

export const ITEMS = { branch: { name: 'Cành khô' }, stone: { name: 'Đá vụn' } };
/** Balo: 200 ô, mở sẵn 50; mỗi ô chồng tối đa 99; 6 ô đầu hiện trên thanh ô đồ. */
export const BAG = { slots: 200, open: 50, stack: 99, hot: 6 };

/** Đồ trong balo chia thành từng ô: [{type, count}]. */
export function slotsOf(bag) {
  const out = [];
  for (const [type, total] of Object.entries(bag)) {
    for (let left = total; left > 0; left -= BAG.stack) out.push({ type, count: Math.min(left, BAG.stack) });
  }
  return out;
}

/** Còn chỗ nhận thêm một món loại này không. */
export const canTake = (bag, type) => (bag[type] ?? 0) % BAG.stack !== 0 || slotsOf(bag).length < BAG.open;

export const PICK = { reach: 100, respawn: 120 };          // tầm với (px), giây mọc lại

/** Rải đồ cố định trên các đảo ngoài khơi; vài món nằm gần bến cho dễ thấy. */
export function createItems(map) {
  const out = [];
  let seed = 31;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (const isl of map.islands ?? []) {
    const add = (type, x, y) => {
      if (!isWalkable(map, x, y, 22) || out.some((i) => Math.hypot(i.x - x, i.y - y) < 90)) return false;
      out.push({ id: out.length, type, x, y, goneUntil: 0 });
      return true;
    };
    const west = isl.center.x - isl.rx * 0.62;
    add('branch', west, isl.center.y - 30);
    add('stone', west + 40, isl.center.y + 110);
    for (const [type, count] of [['branch', 14], ['stone', 10]]) {
      for (let n = 0, tries = 0; n < count && tries < 500; tries++) {
        const a = rand() * Math.PI * 2, d = Math.sqrt(rand()) * 0.8;
        if (add(type, isl.center.x + Math.cos(a) * isl.rx * d, isl.center.y + Math.sin(a) * isl.ry * d)) n++;
      }
    }
  }
  return out;
}

export const itemThere = (world, item) => world.time >= item.goneUntil;

/** Món gần nhất trong tầm với, hoặc null. */
export function nearItem(world, p) {
  if (p.dead || p.swimming || p.boat?.aboard) return null;
  let best = null, far = PICK.reach;
  for (const item of world.items) {
    const d = Math.hypot(item.x - p.x, item.y - p.y);
    if (d < far && itemThere(world, item)) { best = item; far = d; }
  }
  return best;
}

export function pickUp(world, p, item) {
  if (!canTake(p.bag, item.type)) { world.events.push({ type: 'full', id: p.id, x: item.x, y: item.y }); return; }
  item.goneUntil = world.time + PICK.respawn;
  p.bag[item.type] = (p.bag[item.type] ?? 0) + 1;
  world.events.push({ type: 'pick', id: p.id, item: item.type, x: item.x, y: item.y, count: p.bag[item.type] });
}
