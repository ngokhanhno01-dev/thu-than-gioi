// Thuyền chèo: chỉ logic, không dùng DOM.
import { isWalkable, isSailable, coastFactor } from '../world/hubIsland.js';

// Các loại thuyền. Chưa có tiền tệ nên thuyền gỗ tạm giá 0.
export const BOATS = {
  raft: { name: 'Bè tre', hp: 1, speed: 160, price: null },   // null = được tặng
  wood: { name: 'Thuyền gỗ', hp: 1, speed: 320, price: 0 },
};
export const BOAT = { accel: 2.2, drag: 1.1, reach: 210, talk: 170 };
const facingFrom = (x, y) => (Math.abs(x) > Math.abs(y) ? (x > 0 ? 'right' : 'left') : y > 0 ? 'down' : 'up');
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

export const nearFerryman = (map, p) => map.props.find((n) => n.type === 'ferryman' && dist(n, p) < BOAT.talk) ?? null;

/** Đang ở gần mép biển hoặc trên bến. */
export function nearSea(map, p) {
  const dx = (p.x - map.center.x) / map.rx, dy = (p.y - map.center.y) / map.ry;
  return Math.hypot(dx, dy) > coastFactor(Math.atan2(dy, dx)) - 230 / map.ry;
}

/** Gọi thuyền về cạnh cảng gần nhất. */
export function summonBoat(map, p) {
  if (!p.hasBoat || p.boat?.aboard || !nearSea(map, p)) return false;
  const d = map.docks.reduce((a, b) => (dist(a.to, p) <= dist(b.to, p) ? a : b));
  const ux = d.to.x - d.from.x, uy = d.to.y - d.from.y, len = Math.hypot(ux, uy);
  p.boat = { x: d.to.x - (uy / len) * 135 + (ux / len) * 55, y: d.to.y + (ux / len) * 135 + (uy / len) * 55, vx: 0, vy: 0,
    angle: Math.atan2(uy, ux), row: 0, rowing: false, aboard: false, type: p.boatType, hp: BOATS[p.boatType].hp };
  return true;
}

function landingSpot(map, p) {
  for (let r = 50; r <= 230; r += 10) {
    for (let i = 0; i < 24; i++) {
      const x = p.boat.x + Math.cos((i * Math.PI) / 12) * r, y = p.boat.y + Math.sin((i * Math.PI) / 12) * r;
      if (isWalkable(map, x, y, p.radius)) return { x, y };
    }
  }
  return null;
}

/** Việc nút hành động sẽ làm lúc này. */
export function contextAction(map, p) {
  if (p.boat?.aboard) return landingSpot(map, p) ? 'leave' : null;
  if (p.boat && dist(p.boat, p) < BOAT.reach) return 'board';
  return nearFerryman(map, p) ? 'talk' : null;
}

export function useAction(map, p) {
  const action = contextAction(map, p);
  if (action === 'board') {
    p.boat.aboard = true;
    Object.assign(p, { x: p.boat.x, y: p.boat.y, target: null, recall: 0, moving: false });
  } else if (action === 'leave') {
    Object.assign(p, landingSpot(map, p), { target: null });
    Object.assign(p.boat, { aboard: false, vx: 0, vy: 0, rowing: false });
  }
}

/** Chèo: có đà, thả tay thì trôi chậm dần. */
export function rowBoat(map, p, intent, dt) {
  const b = p.boat;
  let { mx = 0, my = 0 } = intent;
  if (Math.hypot(mx, my) > 0.05) p.target = null;
  else if (intent.moveTo) p.target = intent.moveTo;
  if (p.target) {
    const dx = p.target.x - b.x, dy = p.target.y - b.y, d = Math.hypot(dx, dy);
    if (d < 30) p.target = null;
    else { mx = dx / d; my = dy / d; }
  }
  const len = Math.hypot(mx, my);
  if (len > 1) { mx /= len; my /= len; }
  b.rowing = len > 0.05;
  const k = 1 - Math.exp(-dt * (b.rowing ? BOAT.accel : BOAT.drag));
  b.vx += (mx * BOATS[b.type].speed - b.vx) * k;
  b.vy += (my * BOATS[b.type].speed - b.vy) * k;
  if (b.rowing) {
    b.row += dt * 5.5;
    p.facing = facingFrom(mx, my);
    const turn = Math.atan2(Math.sin(Math.atan2(my, mx) - b.angle), Math.cos(Math.atan2(my, mx) - b.angle));
    b.angle += turn * Math.min(1, dt * 5);
  }
  if (isSailable(map, b.x + b.vx * dt, b.y)) b.x += b.vx * dt; else b.vx = 0;
  if (isSailable(map, b.x, b.y + b.vy * dt)) b.y += b.vy * dt; else b.vy = 0;
  p.x = b.x; p.y = b.y; p.moving = false;
}
