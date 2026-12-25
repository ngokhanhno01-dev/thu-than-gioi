// Nút tròn lớn làm gì lúc này: nói chuyện, nhặt, hay đánh. HUD và vòng lặp chính dùng chung một luật.
import { nearFerryman } from '../entities/boat.js';
import { nearItem } from './items.js';

export function mainAction(world, p) {
  if (p.dead) return 'fist';
  const npc = !p.boat?.aboard && !p.swimming && nearFerryman(world.map, p);
  const item = nearItem(world, p);
  const far = (o) => Math.hypot(o.x - p.x, o.y - p.y);
  if (npc && (!item || far(npc) <= far(item))) return 'talk';   // cái nào gần hơn thì ưu tiên
  return item ? 'hand' : 'fist';
}
