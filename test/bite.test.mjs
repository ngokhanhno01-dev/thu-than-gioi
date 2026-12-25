import test from 'node:test';
import assert from 'node:assert/strict';
import { createBiteSound } from '../src/ui/biteSound.js';
import { biteShake } from '../src/render/fishing.js';

test('cá cắn thì kêu tõm đúng một lần mỗi cú', () => {
  let count = 0;
  const sound = createBiteSound(() => count++);
  for (const phase of ['wait', 'nibble', 'bite', 'bite', 'gone']) sound({ phase });
  sound(null);
  sound({ phase: 'bite' });
  assert.equal(count, 2);
});

test('màn hình chỉ giật lúc cá cắn, cú đầu mạnh nhất', () => {
  for (const f of [null, { phase: 'nibble', pt: 0.1 }]) assert.deepEqual(biteShake(f), { x: 0, y: 0 });
  const peak = (from) => Math.max(...Array.from({ length: 30 }, (_, i) => Math.abs(biteShake({ phase: 'bite', pt: from + i * 0.005 }).x)));
  assert.ok(peak(0) > peak(0.7) && peak(0.7) > 5);
});
