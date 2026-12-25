// Nút tròn lớn làm gì lúc này: nói chuyện, nhặt, ăn món đang cầm, hay đánh. HUD và vòng lặp chính dùng chung một luật.
import { nearFerryman } from '../entities/boat.js';
import { nearItem, heldStack, ITEMS } from './items.js';

export function mainAction(world, p) {
  if (p.dead) return 'fist';
  const npc = !p.boat?.aboard && !p.swimming && nearFerryman(world.map, p);
  const item = nearItem(world, p);
  const far = (o) => Math.hypot(o.x - p.x, o.y - p.y);
  if (npc && (!item || far(npc) <= far(item))) return 'talk';   // cái nào gần hơn thì ưu tiên
  if (item) return 'hand';
  return !p.swimming && ITEMS[heldStack(p)?.type]?.food ? 'eat' : 'fist';
}
