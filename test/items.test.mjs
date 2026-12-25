import test from 'node:test';
import assert from 'node:assert/strict';
import { createWorld, addPlayer, updateWorld } from '../src/world/world.js';
import { nearItem, itemThere, PICK } from '../src/world/items.js';

test('nhặt đồ: đứng gần, bấm một lần được một món, không đấm; đồ mọc lại sau', () => {
  const world = createWorld(), p = addPlayer(world, 'a');
  assert.ok(world.items.filter((i) => i.type === 'branch').length >= 10);
  assert.ok(world.items.filter((i) => i.type === 'stone').length >= 8);
  const item = world.items[0];
  Object.assign(p, { x: item.x, y: item.y });
  assert.equal(nearItem(world, p), item);
  const step = (attack) => updateWorld(world, new Map([['a', { attack }]]), 1 / 60);
  for (let i = 0; i < 30; i++) step(true);                 // giữ nút vẫn chỉ một món
  assert.equal(p.bag[item.type], 1);
  assert.equal(p.attack, 0);
  assert.ok(!itemThere(world, item));
  world.time += PICK.respawn + 1;
  assert.ok(itemThere(world, item));
});
