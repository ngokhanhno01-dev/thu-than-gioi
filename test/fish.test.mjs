import test from 'node:test';
import assert from 'node:assert/strict';
import { FISH, rollSize, fightStats } from '../src/world/fish.js';
import { ITEMS, emptyBag, addItem } from '../src/world/items.js';

test('mỗi loài cá là một món trong balo có chỉ số', () => {
  for (const f of FISH) assert.equal(ITEMS[`fish_${f.id}`].stats.length, 2);
});

test('cỡ cá nằm trong khoảng của loài, con to thì nặng hơn', () => {
  for (const f of FISH) {
    const small = rollSize(f, () => 0), big = rollSize(f, () => 0.999999);
    assert.deepEqual([small.cm, big.cm], f.cm);
    assert.ok(small.kg >= f.kg[0] && big.kg <= f.kg[1] && big.kg > small.kg, f.name);
  }
});
test('hai con cá cùng loài nằm hai ô, giữ cỡ riêng', () => {
  const bag = emptyBag();
  addItem(bag, 'fish_mu', { cm: 20, kg: 0.2 });
  addItem(bag, 'fish_mu', { cm: 35, kg: 0.8 });
  assert.deepEqual([bag[0].cm, bag[1].cm], [20, 35]);
});

test('con to thì máu dày hơn, lực kéo mạnh hơn, giãy lâu hơn', () => {
  for (const f of FISH) {
    const small = fightStats(f, f.cm[0]), big = fightStats(f, f.cm[1]);
    assert.ok(big.hp > small.hp && big.pull > small.pull && big.thrash > small.thrash, f.name);
  }
});

test('mang cá: dưới 36 cm xách một tay, từ 36 cm cột dây kéo; loài nào cũng có chỗ buộc đuôi', async () => {
  const { carryPose, TAIL } = await import('../src/render/carry.js');
  const { FISH } = await import('../src/world/fish.js');
  assert.equal(carryPose(35, 'down').rope, false);
  assert.equal(carryPose(36, 'down').rope, true);
  for (const f of FISH) assert.ok(TAIL[f.id], f.id);
});
