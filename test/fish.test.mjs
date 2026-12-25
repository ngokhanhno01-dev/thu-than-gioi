import test from 'node:test';
import assert from 'node:assert/strict';
import { FISH } from '../src/world/fish.js';
import { ITEMS } from '../src/world/items.js';

test('cá bậc 5: cần sức mạnh 10, người 100 máu đều thắng được', () => {
  for (const f of FISH) assert.ok((f.hp / 10) * f.atk < 100, f.name);
});
test('mỗi loài cá là một món trong balo có chỉ số', () => {
  for (const f of FISH) assert.equal(ITEMS[`fish_${f.id}`].stats.length, 2);
});
