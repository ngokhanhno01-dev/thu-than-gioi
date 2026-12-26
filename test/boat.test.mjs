import test from 'node:test';
import assert from 'node:assert/strict';
import { createWorld, addPlayer, updateWorld } from '../src/world/world.js';
import { BOAT } from '../src/entities/boat.js';

test('thuyền: mỗi cảng gọi được, lên, chèo ra khơi, quay vào và lên bờ', () => {
  for (const dock of createWorld().map.docks) {
    const world = createWorld(), p = addPlayer(world, 'a');
    const step = (intent, n = 1) => { for (let i = 0; i < n; i++) updateWorld(world, new Map([['a', intent]]), 1 / 60); };
    Object.assign(p, dock.to, { hasBoat: true, boatType: 'wood' });
    const out = { mx: Math.sign(Math.round((dock.to.x - dock.from.x) / 10)), my: Math.sign(Math.round((dock.to.y - dock.from.y) / 10)) };
    step({ summon: true });
    step({ act: true });
    assert.equal(p.boat.aboard, true, dock.id);
    const start = { x: p.x, y: p.y };
    step(out, 120);
    assert.ok(Math.hypot(p.x - start.x, p.y - start.y) > 250, dock.id);   // thuyền gỗ 190
    step({ mx: -out.mx, my: -out.my }, 300);
    step({}, 120);
    step({ act: true });
    assert.equal(p.boat.aboard, false, dock.id);
  }
});

test('bè tre chậm hơn thuyền gỗ một chút (160 / 190)', () => {
  const travel = (boatType) => {
    const world = createWorld(), p = addPlayer(world, 'a');
    Object.assign(p, world.map.docks[0].to, { hasBoat: true, boatType });
    const step = (intent) => updateWorld(world, new Map([['a', intent]]), 1 / 60);
    step({ summon: true }); step({ act: true });
    const x = p.x;
    for (let i = 0; i < 180; i++) step({ mx: 1 });
    return p.x - x;
  };
  assert.ok(Math.abs(travel('raft') / travel('wood') - 160 / 190) < 0.01);
});

test('bỏ lái, đi ra khỏi thuyền thì rơi xuống nước, leo lại được, hết oxy thì chết', () => {
  const world = createWorld(), p = addPlayer(world, 'a');
  Object.assign(p, world.map.docks[0].to, { hasBoat: true });
  const step = (intent, n = 1) => { for (let i = 0; i < n; i++) updateWorld(world, new Map([['a', intent]]), 1 / 60); };
  step({ summon: true }); step({ act: true }); step({ mx: 1 }, 120); step({}, 180);
  step({ helm: true });
  assert.equal(p.boat.helm, false);
  step({ my: 1 }, 30);
  assert.equal(p.swimming, true);
  step({ act: true });
  assert.equal(p.boat.aboard, true);
  step({ my: 1 }, 30); step({ mx: 1 }, 60);
  assert.ok(p.oxygen < 100);
  step({}, Math.ceil((p.oxygen / (100 / 15)) * 60) + 60);
  assert.ok(p.hp < 100 && p.hp > 80 && !p.dead, 'hết oxy thì mất máu dần');
  step({}, 600);
  assert.equal(p.dead, true);
  step({ respawn: true });
  assert.equal(p.dead, true, 'chưa đủ 10 giây');
  step({}, 600); step({ respawn: true });
  assert.equal(p.dead, false);
  assert.equal(p.swimming, false);
  assert.ok(Math.hypot(p.x - world.map.spawn.x, p.y - world.map.spawn.y) < 1);
});

test('gọi thuyền được ở mọi chỗ còn nói chuyện được với lái đò', () => {
  const { map } = createWorld();
  for (const n of map.props.filter((q) => q.type === 'ferryman')) {
    for (let i = 0; i < 8; i++) {
      const world = createWorld(), p = addPlayer(world, 'a');
      Object.assign(p, { x: n.x + Math.cos((i * Math.PI) / 4) * (BOAT.talk - 5), y: n.y + Math.sin((i * Math.PI) / 4) * (BOAT.talk - 5), hasBoat: true });
      updateWorld(world, new Map([['a', { summon: true }]]), 1 / 60);
      assert.ok(p.boat, `lái đò ${n.x},${n.y} hướng ${i}`);
    }
  }
});

test('đảo rừng: ở xa, có biển rộng ở giữa, chèo từ đảo chính sang và lên bờ được', async () => {
  const { coastDistance, isWalkable } = await import('../src/world/hubIsland.js');
  const world = createWorld(), { map } = world, isl = map.islands[0];
  const dock = map.docks.find((d) => d.island === isl.id);
  assert.ok(coastDistance(map, (map.center.x + map.rx + isl.center.x - isl.rx) / 2, isl.center.y) > 1100);   // giữa đường là biển khơi
  assert.ok(isWalkable(map, dock.to.x, dock.to.y, 20));
  for (let x = dock.to.x; x < isl.center.x - isl.rx * 0.6; x += 20) assert.ok(isWalkable(map, x, isl.center.y, 20), `kẹt ở x=${x}`);
});

test('bốn đảo tân thủ: đủ 3 sạp, từ bến đi vào giữa đảo và tới được từng người bán', async () => {
  const { isWalkable } = await import('../src/world/hubIsland.js');
  const { shore } = await import('../src/world/islands.js');
  const { map } = createWorld();
  assert.equal(map.islands.length, 4);
  for (const isl of map.islands) {
    const from = shore(isl, 0.78);
    for (let k = 0; k <= 1; k += 0.02) assert.ok(isWalkable(map, from.x + (isl.center.x - from.x) * k, from.y + (isl.center.y - from.y) * k, 18), `${isl.id} kẹt ${k}`);
    const near = map.props.filter((p) => Math.hypot(p.x - isl.center.x, p.y - isl.center.y) < isl.rx);
    for (const type of ['ferryman', 'baitman', 'buyer', 'rodman']) assert.equal(near.filter((p) => p.type === type).length, 1, `${isl.id} ${type}`);
    for (const n of near.filter((p) => ['baitman', 'buyer', 'rodman'].includes(p.type))) assert.ok(isWalkable(map, n.x, n.y + 45, 18), `${isl.id} ${n.type}`);
  }
});
