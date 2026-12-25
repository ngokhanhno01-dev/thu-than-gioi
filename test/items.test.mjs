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

test('balo: mở 50 ô, mỗi ô 99; đầy thì không nhặt thêm', async () => {
  const { slotsOf, canTake, BAG, pickUp } = await import('../src/world/items.js');
  assert.deepEqual(slotsOf({ branch: 100 }).map((s) => s.count), [99, 1]);
  const full = { branch: BAG.stack * BAG.open };
  assert.equal(canTake(full, 'branch'), false);
  assert.equal(canTake({ branch: BAG.stack * BAG.open - 1 }, 'branch'), true);
  const world = createWorld(), p = addPlayer(world, 'b');
  p.bag = { ...full };
  pickUp(world, p, world.items[0]);
  assert.equal(p.bag[world.items[0].type], world.items[0].type === 'branch' ? full.branch : undefined);
  assert.ok(itemThere(world, world.items[0]));
});
