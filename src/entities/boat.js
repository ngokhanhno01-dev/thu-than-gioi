// Thuyền chèo: chỉ logic, không dùng DOM.
import { isWalkable, isSailable, isOpenWater, coastDistance } from '../world/hubIsland.js';
import { climbSpot } from './shore.js';
import { waveAt } from '../world/sea.js';

// Các loại thuyền. Chưa có tiền tệ nên thuyền gỗ tạm giá 0.
export const BOATS = {
  raft: { name: 'Bè tre', hp: 1, speed: 160, price: null },   // null = được tặng
  wood: { name: 'Thuyền gỗ', hp: 1, speed: 320, price: 300 },
};
export const SWIM = { speed: BOATS.raft.speed, oxygen: 100, drain: 100 / 15, refill: 40, deckSpeed: 150 };
const DECK = { raft: { l: 80, o: 46, lift: 10 }, wood: { l: 88, o: 42, lift: 26 } };
export const deckLift = (boat) => DECK[boat.type].lift;

export const BOAT = { accel: 2.2, drag: 1.1, reach: 210, talk: 170 };
// Sóng lớn: xô thuyền, xô người bơi, làm người đứng trên sàn trượt chân (px/giây ở con sóng cao 1).
export const SURGE = { boat: 110, swim: 80, deck: 55 };
const facingFrom = (x, y) => (Math.abs(x) > Math.abs(y) ? (x > 0 ? 'right' : 'left') : y > 0 ? 'down' : 'up');
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

export const nearFerryman = (map, p) => map.props.find((n) => n.type === 'ferryman' && dist(n, p) < BOAT.talk) ?? null;

/** NPC gần nhất trong tầm nói chuyện (lái đò, người bán mồi), hoặc null. */
export const nearNpc = (map, p) => map.props.filter((n) => ['ferryman', 'baitman', 'buyer', 'rodman'].includes(n.type) && dist(n, p) < BOAT.talk)
  .sort((a, b) => dist(a, p) - dist(b, p))[0] ?? null;

/** Đang ở gần mép biển hoặc trên bến. */
export function nearSea(map, p) {
  return coastDistance(map, p.x, p.y) > -230;
}

/** Gọi thuyền về cạnh cảng gần nhất. */
export function summonBoat(map, p) {
  if (!p.hasBoat || p.swimming || p.boat?.aboard || !(nearFerryman(map, p) || nearSea(map, p))) return false;
  const d = map.docks.reduce((a, b) => (dist(a.to, p) <= dist(b.to, p) ? a : b));
  const ux = d.to.x - d.from.x, uy = d.to.y - d.from.y, len = Math.hypot(ux, uy);
  p.boat = { x: d.to.x - (uy / len) * 135 + (ux / len) * 55, y: d.to.y + (ux / len) * 135 + (uy / len) * 55, vx: 0, vy: 0,
    angle: Math.atan2(uy, ux), row: 0, rowing: false, aboard: false, helm: true, type: p.boatType, hp: BOATS[p.boatType].hp };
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
  if (p.boat?.aboard) return p.boat.helm && landingSpot(map, p) ? 'leave' : null;
  if (p.boat && dist(p.boat, p) < BOAT.reach) return 'board';
  return nearFerryman(map, p) ? 'talk' : null;
}

export function useAction(map, p) {
  const action = contextAction(map, p);
  if (action === 'board') {
    p.boat.aboard = true;
    Object.assign(p, { x: p.boat.x, y: p.boat.y, target: null, recall: 0, moving: false });
    p.boat.helm = !p.swimming;                       // trèo từ dưới nước lên thì đứng trên sàn trước
    p.swimming = false;
  } else if (action === 'leave') {
    Object.assign(p, landingSpot(map, p), { target: null });
    Object.assign(p.boat, { aboard: false, vx: 0, vy: 0, rowing: false });
  }
}

/** Chèo: có đà, thả tay thì trôi chậm dần. */
export function rowBoat(map, p, intent, dt, time = 0) {
  const b = p.boat;
  const sea = waveAt(map, b.x, b.y, time), surge = SURGE.boat * dt;
  if (isSailable(map, b.x + sea.dx * surge, b.y)) b.x += sea.dx * surge;
  if (isSailable(map, b.x, b.y + sea.dy * surge)) b.y += sea.dy * surge;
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

/** Bỏ lái ↔ cầm lái. */
export function toggleHelm(p) {
  const b = p.boat;
  if (!b?.aboard) return;
  b.helm = !b.helm;
  b.rowing = false;
  Object.assign(p, { x: b.x, y: b.y, target: null, moving: false });
}

function onDeck(boat, x, y) {
  const dx = x - boat.x, dy = (y - boat.y) / 0.65, c = Math.cos(boat.angle), s = Math.sin(boat.angle);
  const { l, o } = DECK[boat.type];
  return Math.abs(dx * c + dy * s) <= l && Math.abs(dy * c - dx * s) <= o;
}

function steer(p, intent, speed, dt) {
  let { mx = 0, my = 0 } = intent;
  const len = Math.hypot(mx, my);
  if (len > 1) { mx /= len; my /= len; }
  p.moving = len > 0.05;
  if (!p.moving) return { x: p.x, y: p.y };
  p.facing = facingFrom(mx, my);
  p.swimAngle = Math.atan2(my, mx);
  p.walk += dt * 9;
  return { x: p.x + mx * speed * dt, y: p.y + my * speed * dt };
}

/** Đi lại trên thuyền đã bỏ lái; thuyền trôi chậm dần. Bước hụt thì rơi xuống nước hoặc sang bờ. */
export function walkDeck(map, p, intent, dt, time = 0) {
  const b = p.boat, before = { x: b.x, y: b.y };
  rowBoat(map, { boat: b }, {}, dt, time);
  p.x += b.x - before.x; p.y += b.y - before.y;
  Object.assign(p, steer(p, intent, SWIM.deckSpeed, dt));
  const sea = waveAt(map, b.x, b.y, time);              // sàn nghiêng: chúi trước, ngả sau theo sóng
  const slide = sea.slope * SURGE.deck * dt / (Math.hypot(sea.dx, sea.dy) || 1);
  p.x += sea.dx * slide; p.y += sea.dy * slide * 0.65;
  if (onDeck(b, p.x, p.y)) return;
  b.aboard = false;
  p.swimming = !isWalkable(map, p.x, p.y, p.radius);
}

/** Bơi: chậm như bè tre; chạm bờ, chân vách hoặc bến thì leo lên. */
export function swim(map, p, intent, dt, time = 0) {
  let { mx = 0, my = 0 } = intent;
  if (Math.hypot(mx, my) > 0.05) p.target = null;           // bấm chuột: bơi tới điểm đó
  else if (intent.moveTo) p.target = intent.moveTo;
  if (p.target) {
    const dx = p.target.x - p.x, dy = p.target.y - p.y, d = Math.hypot(dx, dy);
    if (d < 12) p.target = null;
    else { mx = dx / d; my = dy / d; }
  }
  const to = steer(p, { mx, my }, SWIM.speed, dt);
  const sea = waveAt(map, p.x, p.y, time);
  to.x += sea.dx * SURGE.swim * dt; to.y += sea.dy * SURGE.swim * dt;
  if (isOpenWater(map, to.x, to.y)) { Object.assign(p, to); return; }
  const spot = p.moving ? climbSpot(map, to.x, to.y, p.radius) : null;
  if (spot) Object.assign(p, spot, { swimming: false, target: null });
  else if (!isOpenWater(map, p.x, p.y)) Object.assign(p, to);   // lỡ kẹt sát mép thì vẫn bơi ra được
}
