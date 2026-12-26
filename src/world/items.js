// Đồ nhặt được trên đảo (cành khô, đá vụn). Chỉ logic, không dùng DOM.
import { inMarket, shore } from './islands.js';
import { isWalkable } from './hubIsland.js';
import { FISH } from './fish.js';

// kind: dòng mô tả ngắn trong khung thông tin. Món nhiều chỉ số (cần, mồi, cá) thêm stats: [['Sức mạnh', 10]].
const rodItem = (name, power, luck) => ({ name, kind: 'Cần câu', stack: 1, rod: true, power, luck: luck / 100, stats: [['Sức mạnh', power], ['May mắn', `+${luck}%`]] });
export const ITEMS = {
  branch: { name: 'Cành khô', kind: 'Nguyên liệu chế tạo' },
  stone: { name: 'Đá vụn', kind: 'Nguyên liệu chế tạo' },
  berry: { name: 'Quả dại', kind: 'Đồ ăn', food: { hunger: 8, thirst: 12 } },
  rod: rodItem('Cần Câu Cơ Bản', 6, 3),
  rod_wood: rodItem('Cần Gỗ Tinh Chế', 8, 4),
  rod_bamboo: rodItem('Cần Tre Già', 10, 5),
  rod_bone: rodItem('Cần Xương Cá', 12, 8),
  bait: { name: 'Mồi giun', kind: 'Mồi câu', bait: true, luck: 0.05, stats: [['May mắn', '+5%']] },     // chỉ nằm trong balo, không lên thanh ô
  ...Object.fromEntries(FISH.map((f) => [`fish_${f.id}`, { name: f.name, kind: `Cá · ${f.rare}`, stack: 1, stats: [['Máu', f.hp], ['Lực Kéo', f.pull]] }])),
};
/** Balo: 200 ô, mở sẵn 50; mỗi ô chồng tối đa 99; 6 ô đầu hiện trên thanh ô đồ. */
export const BAG = { slots: 200, open: 50, stack: 99, hot: 6 };

/** Balo rỗng: mỗi phần tử là một ô đã mở, null hoặc {type, count}. Vị trí ô do người chơi sắp. */
export const emptyBag = () => Array(BAG.open).fill(null);

/** Số món tối đa trong một ô (cần câu không chồng). */
export const stackOf = (type) => ITEMS[type]?.stack ?? BAG.stack;

export const countOf = (bag, type) => bag.reduce((n, s) => n + (s?.type === type ? s.count : 0), 0);

/** Bớt 1 món (lấy ở ô đầu tiên có nó), hết thì bỏ trống ô. */
export function useOne(bag, type) {
  const i = bag.findIndex((s) => s?.type === type);
  if (i >= 0 && --bag[i].count <= 0) bag[i] = null;
}

/** Ô này có được chứa món đó không: mồi không được lên thanh ô. */
export const fits = (i, type) => !(ITEMS[type]?.bait && i < BAG.hot);

const room = (bag, type) => {
  const stacked = bag.findIndex((s) => s?.type === type && s.count < stackOf(type));
  return stacked >= 0 ? stacked : bag.findIndex((s, i) => !s && fits(i, type));
};
export const canTake = (bag, type) => room(bag, type) >= 0;

/** Cất một món: dồn vào chồng cùng loại còn chỗ, không thì ô trống đầu tiên. Trả về false nếu đầy. data: cỡ cá {kg}. */
export function addItem(bag, type, data) {
  const i = room(bag, type);
  if (i < 0) return false;
  if (bag[i]) bag[i].count++;
  else bag[i] = { type, count: 1, ...data };
  return true;
}

/** Kéo ô `from` thả vào ô `to`: cùng loại thì dồn, khác loại thì đổi chỗ. */
export function moveSlot(bag, from, to) {
  const ok = (i) => Number.isInteger(i) && i >= 0 && i < bag.length;
  if (!ok(from) || !ok(to) || from === to || !bag[from]) return;
  const a = bag[from], b = bag[to];
  if (!fits(to, a.type) || (b && !fits(from, b.type))) return;
  if (b?.type === a.type && b.count < stackOf(a.type)) {
    const n = Math.min(a.count, stackOf(a.type) - b.count);
    b.count += n;
    a.count -= n;
    if (!a.count) bag[from] = null;
  } else {
    bag[to] = a;
    bag[from] = b;
  }
}

/** Công thức chế tạo: cần gì, ra món gì. Mồi do NPC đảo bán, chế mồi để sau (sự kiện, boss). */
export const RECIPES = [{ out: 'rod', count: 1, need: { branch: 8, stone: 3 } }];

/** Balo sau khi chế, hoặc null nếu thiếu nguyên liệu / hết chỗ. Không đụng balo gốc. */
export function crafted(bag, recipe) {
  if (Object.entries(recipe.need).some(([type, n]) => countOf(bag, type) < n)) return null;
  const next = bag.map((s) => s && { ...s });
  for (const [type, n] of Object.entries(recipe.need)) {
    for (let i = next.length - 1, left = n; left > 0; i--) {   // lấy từ cuối balo trước, chừa thanh ô
      if (next[i]?.type !== type) continue;
      const take = Math.min(left, next[i].count);
      left -= take;
      if (!(next[i].count -= take)) next[i] = null;
    }
  }
  for (let n = 0; n < recipe.count; n++) if (!addItem(next, recipe.out)) return null;
  return next;
}

export function craft(p, recipe) {
  const next = !p.dead && crafted(p.bag, recipe);
  if (!next) return false;
  p.bag.splice(0, p.bag.length, ...next);
  return true;
}

/** Ăn một món ở ô `i`. Trả về true nếu ăn được. */
export function eat(p, i) {
  const food = ITEMS[p.bag[i]?.type]?.food;
  if (!food || p.dead) return false;
  p.hunger = Math.min(p.maxHunger, p.hunger + food.hunger);
  p.thirst = Math.min(p.maxThirst, p.thirst + food.thirst);
  if (--p.bag[i].count <= 0) p.bag[i] = null;
  return true;
}

export const EAT_SECONDS = 1.7;

/** Món đang cầm trên tay (ô p.held của thanh ô), hoặc null. */
export const heldStack = (p) => (p.held == null ? null : p.bag[p.held]);       // == null: ông lái đò cũng vẽ bằng hàm người chơi

export function startEating(p) {
  if (ITEMS[heldStack(p)?.type]?.food) p.eating = 1e-6;
}

/** Nhai xong mới được tính; cất đồ, đổi món, xuống nước hay chết giữa chừng thì thôi. */
export function updateEating(world, p, dt) {
  if (!p.eating) return;
  const type = heldStack(p)?.type, food = ITEMS[type]?.food;
  if (!food || p.dead || p.swimming) { p.eating = 0; return; }
  p.eating += dt;
  if (p.eating < EAT_SECONDS) return;
  p.eating = 0;
  eat(p, p.held);
  world.events.push({ type: 'ate', id: p.id, x: p.x, y: p.y, item: type });
}

export const PICK = { reach: 100, respawn: 120 };          // tầm với (px), giây mọc lại

/** Rải đồ cố định trên các đảo ngoài khơi; vài món nằm gần bến cho dễ thấy. */
export function createItems(map) {
  const out = [];
  let seed = 31;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (const isl of map.islands ?? []) {
    const add = (type, x, y) => {
      if (inMarket(isl, x, y) || !isWalkable(map, x, y, 22) || out.some((i) => Math.hypot(i.x - x, i.y - y) < 90)) return false;
      out.push({ id: out.length, type, x, y, goneUntil: 0 });
      return true;
    };
    for (const [type, inward, side] of [['branch', 0, 30], ['stone', 40, -110], ['berry', 120, -20]]) {   // gần bến cho dễ thấy
      const q = shore(isl, 0.62, inward, side);
      add(type, q.x, q.y);
    }
    for (const [type, count] of [['branch', 14], ['stone', 10], ['berry', 11]]) {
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
  if (!addItem(p.bag, item.type)) { world.events.push({ type: 'full', id: p.id, x: item.x, y: item.y }); return; }
  item.goneUntil = world.time + PICK.respawn;
  world.events.push({ type: 'pick', id: p.id, item: item.type, x: item.x, y: item.y, count: countOf(p.bag, item.type) });
}
