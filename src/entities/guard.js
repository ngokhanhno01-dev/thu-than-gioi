// Lính canh tuần tra theo lộ trình, dừng ngó nghiêng, chào người chơi khi lại gần.
import { facingFrom } from './player.js';

const SPEED = 75, PAUSE = 1.6, NOTICE = 90;
const LINES = ['Đảo này an toàn.', 'Đêm xuống, nhớ ở gần ánh đèn.', 'Chúc một ngày bình an!', 'Lạc đường? Cứ Biến về trận pháp.'];

export function createGuard({ id, route }, index) {
  return {
    id, route, next: 1, x: route[0].x, y: route[0].y,
    facing: 'down', moving: false, walk: index, wait: 0,
    lantern: 130, say: null, line: LINES[index % LINES.length],
  };
}

export function updateGuard(g, players, dt) {
  const near = players.find((p) => Math.hypot(p.x - g.x, p.y - g.y) < NOTICE);
  g.say = near ? g.line : null;
  if (near) {                                   // đứng lại, quay mặt về người chơi
    g.moving = false;
    g.facing = facingFrom(near.x - g.x, near.y - g.y);
    return;
  }
  if (g.wait > 0) {
    g.wait -= dt;
    g.moving = false;
    if (g.wait < PAUSE / 2) g.facing = facingFrom(g.route[g.next].x - g.x, g.route[g.next].y - g.y);
    return;
  }
  const to = g.route[g.next];
  const dx = to.x - g.x, dy = to.y - g.y, d = Math.hypot(dx, dy);
  const step = SPEED * dt;
  if (d <= step) {
    g.x = to.x; g.y = to.y;
    // Lính đi tuần đường thẳng (2 điểm) thì nghỉ ở mỗi đầu; lính đi vòng thì ít nghỉ hơn.
    g.wait = g.route.length === 2 || g.next % 4 === 0 ? PAUSE : 0;
    g.next = (g.next + 1) % g.route.length;
    return;
  }
  g.x += (dx / d) * step;
  g.y += (dy / d) * step;
  g.facing = facingFrom(dx, dy);
  g.moving = true;
  g.walk += dt * 6;
}
