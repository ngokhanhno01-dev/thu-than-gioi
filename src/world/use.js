// Nút tròn lớn làm gì lúc này: nói chuyện, nhặt, quăng / thu cần, ăn món đang cầm, hay đánh. HUD và vòng lặp chính dùng chung một luật.
import { nearNpc } from '../entities/boat.js';
import { nearItem, heldStack, ITEMS } from './items.js';
import { hasTackle, castSpot } from './fishing.js';

export function mainAction(world, p) {
  if (p.dead) return 'fist';
  if (p.fishing) return p.fishing.phase === 'bite' ? 'strike' : p.fishing.phase === 'fight' ? 'fight' : 'reel';
  const npc = !p.boat?.aboard && !p.swimming && nearNpc(world.map, p);
  const item = nearItem(world, p);
  const far = (o) => Math.hypot(o.x - p.x, o.y - p.y);
  if (npc && (!item || far(npc) <= far(item))) return 'talk';   // cái nào gần hơn thì ưu tiên
  if (item) return 'hand';
  if (hasTackle(p) && castSpot(world.map, p)) return 'cast';
  return !p.swimming && ITEMS[heldStack(p)?.type]?.food ? 'eat' : 'fist';
}
