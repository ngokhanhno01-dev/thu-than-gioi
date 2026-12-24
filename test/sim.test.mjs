// Chạy: node --test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CONFIG } from '../src/config.js';
import { createWorld, addPlayer, updateWorld } from '../src/world/world.js';
import { isWalkable } from '../src/world/hubIsland.js';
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

test('không đi xuống biển được', () => {
  const { world, p } = setup();
  run(world, 20, { mx: 1 });
  assert.ok(isWalkable(world.map, p.x, p.y, p.radius));
  const dock = world.map.docks.find((d) => d.id === 'east');
  assert.ok(p.x <= dock.to.x + dock.width / 2 - p.radius);   // dừng ở mép bến bo tròn
  assert.ok(dock.to.x + dock.width / 2 + 8 < world.map.width);   // bến không tràn khỏi bản đồ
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
  assert.equal(dayNightAt(10).phase.id, 'day');
  assert.equal(dayNightAt(100).phase.id, 'dusk');
  assert.equal(dayNightAt(150).phase.id, 'night');
  assert.equal(dayNightAt(150).darkness, CONFIG.dayNight.nightDark);
  assert.equal(dayNightAt(CYCLE).dayNumber, 2);
});

test('khu an toàn: đói cạn không làm chết, bóng tối không gây sát thương', () => {
  const { world, p } = setup();
  p.hunger = 0;
  run(world, 400);
  assert.equal(p.hp, CONFIG.stats.safeHpFloor);
});
