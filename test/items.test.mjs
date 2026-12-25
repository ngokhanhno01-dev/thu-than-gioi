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
  assert.deepEqual(p.bag[0], { type: item.type, count: 1 });
  assert.equal(p.attack, 0);
  assert.ok(!itemThere(world, item));
  world.time += PICK.respawn + 1;
  assert.ok(itemThere(world, item));
});

test('balo: mở 50 ô, mỗi ô 99; đầy thì không nhặt thêm', async () => {
  const { addItem, canTake, countOf, emptyBag, BAG, pickUp } = await import('../src/world/items.js');
  const bag = emptyBag();
  for (let i = 0; i < 100; i++) addItem(bag, 'branch');
  assert.deepEqual(bag.slice(0, 2).map((s) => s.count), [99, 1]);
  assert.equal(countOf(bag, 'branch'), 100);
  const full = emptyBag().map(() => ({ type: 'branch', count: BAG.stack }));
  assert.equal(canTake(full, 'branch'), false);
  const world = createWorld(), p = addPlayer(world, 'b');
  p.bag = full;
  pickUp(world, p, world.items[0]);
  assert.equal(countOf(p.bag, 'branch'), BAG.stack * BAG.open);
  assert.ok(itemThere(world, world.items[0]));
});

test('kéo thả: đổi chỗ, chuyển sang ô trống, dồn cùng loại; ô không hợp lệ thì bỏ qua', async () => {
  const { moveSlot, emptyBag } = await import('../src/world/items.js');
  const bag = emptyBag();
  bag[0] = { type: 'branch', count: 60 };
  bag[1] = { type: 'stone', count: 2 };
  moveSlot(bag, 0, 1);
  assert.deepEqual([bag[0].type, bag[1].type], ['stone', 'branch']);
  moveSlot(bag, 1, 7);
  assert.equal(bag[1], null);
  bag[3] = { type: 'branch', count: 50 };
  moveSlot(bag, 3, 7);
  assert.deepEqual([bag[7].count, bag[3].count], [99, 11]);
  moveSlot(bag, 3, NaN);
  moveSlot(bag, 3, 150);
  assert.equal(bag[3].count, 11);
});

test('quả dại và khát: khát giảm dần, ăn quả hồi no và khát, hết chồng thì ô trống', async () => {
  const { eat, ITEMS, emptyBag } = await import('../src/world/items.js');
  const world = createWorld(), p = addPlayer(world, 'c');
  assert.ok(world.items.filter((i) => i.type === 'berry').length >= 8);
  for (let i = 0; i < 100; i++) updateWorld(world, new Map(), 0.1);
  assert.ok(p.thirst < 100);
  p.bag = emptyBag(); p.bag[0] = { type: 'berry', count: 1 }; p.bag[1] = { type: 'stone', count: 1 };
  Object.assign(p, { hunger: 50, thirst: 95 });
  assert.equal(eat(p, 1), false);
  assert.equal(eat(p, 0), true);
  assert.deepEqual([p.hunger, p.thirst, p.bag[0]], [50 + ITEMS.berry.food.hunger, 100, null]);
});
