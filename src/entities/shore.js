// Ranh giới bờ ↔ nước: đi bộ xuống biển và bơi lên bờ. Chỉ logic, không dùng DOM.
import { isWalkable, isOpenWater } from '../world/hubIsland.js';

export const SHORE = {
  hold: 0.3,        // phải cố đi ra biển chừng này giây mới nhảy xuống, đỡ trượt chân oan
  facing: 0.7,      // hướng đi phải quay ra biển (cos góc), men theo bờ thì không rơi
  jump: 160,        // nhảy xa tối đa
  climb: 130,       // với lên bờ xa tối đa (đủ qua vách đá phía nam)
};

const DIRS = Array.from({ length: 16 }, (_, i) => [Math.cos((i * Math.PI) / 8), Math.sin((i * Math.PI) / 8)]);

/** Đang đứng sát mép và hướng (ux,uy) có quay ra ngoài không. */
function facesOut(map, p, ux, uy) {
  let nx = 0, ny = 0;
  for (const [x, y] of DIRS) {
    if (!isWalkable(map, p.x + x * 24, p.y + y * 24, p.radius)) { nx += x; ny += y; }
  }
  const len = Math.hypot(nx, ny);
  return len > 0.5 && (ux * nx + uy * ny) / len > SHORE.facing;
}

/** Điểm rơi xuống nước nếu từ chỗ đứng nhảy theo hướng (ux,uy); null nếu phía đó không phải biển. */
function waterAhead(map, p, ux, uy) {
  for (let d = 20; d <= SHORE.jump; d += 8) {
    const x = p.x + ux * (d + 24), y = p.y + uy * (d + 24);
    if (isOpenWater(map, p.x + ux * d, p.y + uy * d) && isOpenWater(map, x, y)) return { x, y };
  }
  return null;
}

/**
 * Gọi mỗi bước khi đang đi trên bộ theo hướng (ux,uy) (đơn vị). Trả true nếu vừa nhảy xuống biển.
 * eager = người chơi đã bấm thẳng vào một điểm ngoài biển nên không cần chần chừ.
 */
export function tryWade(map, p, ux, uy, dt, eager) {
  const blocked = !isWalkable(map, p.x + ux * 10, p.y + uy * 10, p.radius);
  const to = blocked && (eager || facesOut(map, p, ux, uy)) ? waterAhead(map, p, ux, uy) : null;
  p.wade = to ? (p.wade ?? 0) + dt : 0;
  if (!to || (!eager && p.wade < SHORE.hold)) return false;
  Object.assign(p, to, { swimming: true, swimAngle: Math.atan2(uy, ux), wade: 0, recall: 0 });
  return true;
}

/** Chỗ đứng được gần (x,y) nhất để leo lên, hoặc null. */
export function climbSpot(map, x, y, radius) {
  for (let r = 0; r <= SHORE.climb; r += 6) {
    for (const [ux, uy] of DIRS) {
      if (isWalkable(map, x + ux * r, y + uy * r, radius)) return { x: x + ux * r, y: y + uy * r };
    }
  }
  return null;
}
