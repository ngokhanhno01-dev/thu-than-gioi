import test from 'node:test';
import assert from 'node:assert/strict';
import { createWorld, addPlayer, updateWorld } from '../src/world/world.js';
import { startFishing, updateFishing, strike, BITE } from '../src/world/fishing.js';
import { addItem, countOf } from '../src/world/items.js';
import { FISH } from '../src/world/fish.js';

// quăng ở đầu bến, con đầu bảng cắn, giật trúng
function hooked() {
  const world = createWorld(), p = addPlayer(world, 'k'), dock = world.map.docks[0];
  Object.assign(p, { x: dock.to.x, y: dock.to.y, held: 0, bait: 'bait' });
  addItem(p.bag, 'rod'); addItem(p.bag, 'bait');
  assert.ok(startFishing(world.map, p, () => 0));
  updateFishing(p, BITE.wait[0]); updateFishing(p, BITE.nibble);
  assert.equal(strike(p), 'hit');
  return { world, p, step: (intent = {}, dt = 0.1) => updateWorld(world, new Map([['k', intent]]), dt) };
}
const fish = FISH[0];

test('kéo cá: máu cá hết thì cá vào balo đúng cỡ, người mất máu theo sức tấn công', () => {
  const { p, step } = hooked(), { cm } = p.fishing, hp = p.hp;
  for (let i = 0; i < 100 && p.fishing.phase === 'fight'; i++) step();
  assert.equal(p.fishing.phase, 'landed');
  assert.equal(countOf(p.bag, `fish_${fish.id}`), 1);
  assert.equal(p.bag.find((s) => s?.type === `fish_${fish.id}`).cm, cm);
  assert.ok(Math.abs(hp - p.hp - (fish.hp / 11) * fish.atk) < 0.5);
});

test('đang kéo thì không đi, không biến về được', () => {
  const { p, step } = hooked(), { x, y } = p;
  step({ mx: 1, my: 0, recall: true });
  assert.deepEqual([p.x, p.y, p.fishing.phase], [x, y, 'fight']);
});

test('buông cần: mất cá, ngừng mất máu', () => {
  const { p, step } = hooked();
  step({ cut: true });
  assert.equal(p.fishing.phase, 'gone');
  const hp = p.hp;
  step();
  assert.equal(p.hp, hp);
  assert.equal(countOf(p.bag, `fish_${fish.id}`), 0);
});

test('cố quá hết máu thì chết, bị lôi xuống biển, không được cá', () => {
  const { p, step } = hooked();
  p.hp = 2;
  step({}, 1);
  assert.ok(p.dead && p.drowned && !p.fishing);
  assert.equal(countOf(p.bag, `fish_${fish.id}`), 0);
});
