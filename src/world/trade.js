// Tiền và mua bán. Chỉ logic, không dùng DOM. Giá do chủ dự án duyệt 26/12.
import { FISH, TIERS } from './fish.js';
import { addItem, countOf } from './items.js';

export const MONEY = 'đồng cổ';
export const BAIT_PRICE = 1, BAIT_PACK = 5;          // 5 mồi giun giá 5 đồng

/** Giá một con = (2 + 5 × số ký) × hệ số bậc. */
export const fishPrice = (rare, kg) => Math.round((2 + 5 * kg) * TIERS[rare].price);

const fishOf = (stack) => stack?.type.startsWith('fish_') && FISH.find((f) => `fish_${f.id}` === stack.type);

/** Các con cá trong balo: {i: số ô, fish, kg, price}. */
export const fishInBag = (p) => p.bag.flatMap((stack, i) => {
  const fish = fishOf(stack);
  return fish ? [{ i, fish, kg: stack.kg, price: fishPrice(fish.rare, stack.kg) }] : [];
});

/** Bán con ở ô i. Trả về số tiền được, 0 nếu ô đó không có cá. */
export function sellFish(p, i) {
  const got = fishInBag(p).find((f) => f.i === i);
  if (!got) return 0;
  p.bag[i] = null;
  p.coins += got.price;
  return got.price;
}

export const sellAll = (p) => fishInBag(p).reduce((sum, f) => sum + sellFish(p, f.i), 0);

/** Sạch tiền, sạch mồi, không còn cá để bán: cho không một gói mồi, khỏi kẹt. */
export const freeBait = (p) => p.coins < BAIT_PACK * BAIT_PRICE && !countOf(p.bag, 'bait') && !fishInBag(p).length;

/** Mua một gói mồi; balo chỉ nhét được mấy con thì tính tiền bấy nhiêu. Trả về số mồi nhận được. */
export function buyBait(p) {
  const free = freeBait(p);
  if (!free && p.coins < BAIT_PACK * BAIT_PRICE) return 0;
  let got = 0;
  while (got < BAIT_PACK && addItem(p.bag, 'bait')) got++;
  if (!free) p.coins -= got * BAIT_PRICE;
  return got;
}

/** Trừ tiền nếu đủ. */
export function pay(p, price) {
  if (p.coins < price) return false;
  p.coins -= price;
  return true;
}

/** Cần người bán cần có (chủ dự án chốt 26/12: chỉ Cần Cơ Bản là tự chế, còn lại mua). */
export const ROD_GOODS = [{ type: 'rod_wood', price: 80 }, { type: 'rod_bamboo', price: 150 }, { type: 'rod_bone', price: 600 }];

/** Mua một cây cần: 'ok', 'poor' thiếu tiền, 'full' balo đầy. */
export function buyRod(p, type) {
  const good = ROD_GOODS.find((r) => r.type === type);
  if (!good || p.coins < good.price) return 'poor';
  if (!addItem(p.bag, type)) return 'full';
  p.coins -= good.price;
  return 'ok';
}
