import test from 'node:test';
import assert from 'node:assert/strict';
import { createWorld, addPlayer, updateWorld } from '../src/world/world.js';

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
    assert.ok(Math.hypot(p.x - start.x, p.y - start.y) > 300, dock.id);
    step({ mx: -out.mx, my: -out.my }, 300);
    step({}, 120);
    step({ act: true });
    assert.equal(p.boat.aboard, false, dock.id);
  }
});

test('bè tre chạy bằng nửa tốc độ thuyền gỗ', () => {
  const travel = (boatType) => {
    const world = createWorld(), p = addPlayer(world, 'a');
    Object.assign(p, world.map.docks[0].to, { hasBoat: true, boatType });
    const step = (intent) => updateWorld(world, new Map([['a', intent]]), 1 / 60);
    step({ summon: true }); step({ act: true });
    const x = p.x;
    for (let i = 0; i < 180; i++) step({ mx: 1 });
    return p.x - x;
  };
  assert.ok(Math.abs(travel('raft') / travel('wood') - 0.5) < 0.01);
});
