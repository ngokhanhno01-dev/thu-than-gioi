// Chạy: node --test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CONFIG } from '../src/config.js';
import { createWorld, addPlayer, updateWorld } from '../src/world/world.js';
import { isWalkable, isOpenWater } from '../src/world/hubIsland.js';
import { dayNightAt, CYCLE } from '../src/world/daynight.js';

const dt = CONFIG.step;
function run(world, seconds, intent = {}) {
  for (let i = 0; i < seconds / dt; i++) updateWorld(world, new Map([['a', { ...intent }]]), dt);
}
const setup = () => { const world = createWorld(); return { world, p: addPlayer(world, 'a') }; };

test('đi được từ trận pháp ra tới 4 bến mà không kẹt', () => {
  const { map } = createWorld();
  for (const path of map.paths) {
    for (const q of path.points) assert.ok(isWalkable(map, q.x, q.y, 18), `${path.id} bị chặn tại ${q.x},${q.y}`);
  }
});

test('đi từ đảo xuống biển bơi được ở mọi phía, rồi bơi về lên lại đảo', () => {
  for (const [mx, my] of [[1, 0], [-1, 0], [0, 1], [0, -1], [0.7, 0.7], [-0.7, -0.7]]) {
    const { world, p } = setup();
    Object.assign(p, { x: world.map.center.x + mx * 400, y: world.map.center.y + my * 400 });
    for (let i = 0; i < 6 / dt && !p.swimming; i++) updateWorld(world, new Map([['a', { mx, my }]]), dt);
    assert.equal(p.swimming, true, `xuống nước hướng ${mx},${my}`);
    assert.ok(isOpenWater(world.map, p.x, p.y));
    run(world, 0.5, { mx, my });
    assert.equal(p.swimming, true);
    for (let i = 0; i < 4 / dt && p.swimming; i++) updateWorld(world, new Map([['a', { mx: -mx, my: -my }]]), dt);
    assert.equal(p.swimming, false, `lên bờ từ hướng ${mx},${my}`);
    assert.ok(isWalkable(world.map, p.x, p.y, p.radius));
  }
});

test('đi men bờ, hoặc chạm mép thoáng qua, thì không rơi xuống biển', () => {
  const { world, p } = setup();
  const east = world.map.center.x + world.map.rx;
  Object.assign(p, { x: east - 200, y: world.map.center.y + 250 });
  for (let i = 0; i < 3 / dt && isWalkable(world.map, p.x + 10, p.y, p.radius); i++) updateWorld(world, new Map([['a', { mx: 1 }]]), dt);
  run(world, 0.15, { mx: 1 });
  run(world, 0.5);
  assert.equal(p.swimming, false, 'chạm mép rồi nhả');
  run(world, 1.5, { mx: 0.35, my: -0.94 });
  assert.equal(p.swimming, false, 'men theo bờ');
});

test('bấm chuột ra biển thì đi tới mép, nhảy xuống và bơi tới đó', () => {
  const { world, p } = setup();
  const moveTo = { x: world.map.center.x + world.map.rx + 250, y: world.map.center.y + 300 };
  Object.assign(p, { x: moveTo.x - 700, y: moveTo.y });
  updateWorld(world, new Map([['a', { moveTo }]]), dt);
  run(world, 6);
  assert.equal(p.swimming, true);
  assert.ok(Math.hypot(p.x - moveTo.x, p.y - moveTo.y) < 20);
});

test('lính tuần tra luôn ở trên đất và không xuyên vật cản', () => {
  const world = createWorld();
  for (let i = 0; i < 120 / dt; i++) {
    updateWorld(world, new Map(), dt);
    if (i % 30) continue;
    for (const g of world.guards) assert.ok(isWalkable(world.map, g.x, g.y, 8), `${g.id} tại ${g.x.toFixed()},${g.y.toFixed()}`);
  }
});

test('biến về: niệm đủ thời gian thì về trận pháp, di chuyển thì hủy', () => {
  const { world, p } = setup();
  run(world, 2, { mx: 1 });
  const away = p.x;
  updateWorld(world, new Map([['a', { recall: true }]]), dt);
  run(world, 0.5);
  run(world, 0.1, { mx: 1 });
  assert.equal(p.recall, 0);
  assert.ok(p.x > away);
  updateWorld(world, new Map([['a', { recall: true }]]), dt);
  run(world, CONFIG.recallSeconds + 0.1);
  assert.equal(p.x, world.map.spawn.x);
});

test('chu kỳ ngày → hoàng hôn → đêm', () => {
  assert.equal(dayNightAt(50).phase.id, 'day');
  assert.equal(dayNightAt(500).phase.id, 'dusk');
  assert.equal(dayNightAt(750).phase.id, 'night');
  assert.equal(dayNightAt(750).darkness, CONFIG.dayNight.nightDark);
  assert.equal(dayNightAt(CYCLE).dayNumber, 2);
});

test('khu an toàn: đói cạn không làm chết, bóng tối không gây sát thương', () => {
  const { world, p } = setup();
  p.hunger = 0;
  run(world, 400);
  assert.equal(p.hp, CONFIG.stats.safeHpFloor);
});

test('tên buổi đổi đúng theo giờ', async () => {
  const { periodAt } = await import('../src/world/daynight.js');
  assert.deepEqual([0, 100, 200, 300, 500, 650, 750, 875].map(periodAt),
    ['Bình minh', 'Sáng', 'Trưa', 'Chiều', 'Hoàng hôn', 'Tối', 'Đêm khuya', 'Rạng sáng']);
  assert.equal(periodAt(CYCLE), 'Bình minh');
});
