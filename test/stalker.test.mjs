import test from 'node:test';
import assert from 'node:assert/strict';
import { createWorld, addPlayer, updateWorld } from '../src/world/world.js';
import { CONFIG } from '../src/config.js';

const dt = CONFIG.step, s = CONFIG.stalker;
function setup() {
  const world = createWorld();
  const p = addPlayer(world, 'a');
  world.guards.length = 0;
  world.time = 150;                 // giữa đêm
  Object.assign(p, { x: 1000, y: 700 });
  return { world, p };
}
const run = (world, sec) => { for (let i = 0; i < Math.round(sec / dt); i++) updateWorld(world, new Map(), dt); };

test('đứng trong tối: mắt hiện trước, rồi cắn mất 20% máu', () => {
  const { world, p } = setup();
  run(world, s.first + 0.5);
  assert.equal(p.light, 'dark');
  assert.ok(p.stalk.active);
  assert.equal(p.hp, p.maxHp);
  run(world, s.warn);
  assert.equal(p.hp, p.maxHp * 0.8);
  assert.ok(world.events.some((e) => e.type === 'bite'));
});

test('chạy vào sáng kịp lúc thì không bị cắn', () => {
  const { world, p } = setup();
  run(world, s.first + 0.5);
  Object.assign(p, world.map.spawn);
  run(world, s.warn + 1);
  assert.equal(p.stalk.active, false);
  assert.equal(p.hp, p.maxHp);
});
