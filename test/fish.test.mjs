import test from 'node:test';
import assert from 'node:assert/strict';
import { FISH, rollSize } from '../src/world/fish.js';
import { ITEMS, emptyBag, addItem } from '../src/world/items.js';

test('cá bậc 5: cần sức mạnh 10, người 100 máu đều thắng được', () => {
  for (const f of FISH) assert.ok((f.hp / 10) * f.atk < 100, f.name);
});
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
