import test from 'node:test';
import assert from 'node:assert/strict';
import { FISH, rollSize, fightStats } from '../src/world/fish.js';
import { ITEMS, emptyBag, addItem } from '../src/world/items.js';

test('mỗi loài cá là một món trong balo có chỉ số', () => {
  for (const f of FISH) assert.equal(ITEMS[`fish_${f.id}`].stats.length, 2);
});

test('số ký nằm trong khoảng của loài', () => {
  for (const f of FISH) {
    const small = rollSize(f, () => 0), big = rollSize(f, () => 0.999999);
    assert.deepEqual([small.kg, big.kg], f.kg, f.name);
    assert.ok(!('cm' in small), f.name);
  }
});
test('ký nặng nhất mỗi loài (tầm tân thủ, đã duyệt)', () => {
  assert.deepEqual(Object.fromEntries(FISH.map((f) => [f.id, f.kg[1]])), { trich: 0.3, kim: 1, chuon: 1, den: 1.5, noc: 2, ngat: 4, mu: 6, duoi: 10 });
});

test('hai con cá cùng loài nằm hai ô, giữ cỡ riêng', () => {
  const bag = emptyBag();
  addItem(bag, 'fish_mu', { kg: 0.2 });
  addItem(bag, 'fish_mu', { kg: 0.8 });
  assert.deepEqual([bag[0].kg, bag[1].kg], [0.2, 0.8]);
});

test('con to thì máu dày hơn, lực kéo mạnh hơn, giãy lâu hơn', () => {
  for (const f of FISH) {
    const small = fightStats(f, f.kg[0]), big = fightStats(f, f.kg[1]);
    assert.ok(big.hp > small.hp && big.pull > small.pull && big.thrash > small.thrash, f.name);
  }
});

test('mang cá: dưới 50 kg xách một tay, từ 50 kg cột dây kéo; loài nào cũng có chỗ buộc đuôi', async () => {
  const { carryPose, TAIL } = await import('../src/render/carry.js');
  const { FISH } = await import('../src/world/fish.js');
  assert.equal(carryPose(49.9, 'down').rope, false);
  assert.equal(carryPose(50, 'down').rope, true);
  assert.ok(carryPose(2, 'down').size > carryPose(1.5, 'down').size && carryPose(1.5, 'down').size > carryPose(1, 'down').size);
  for (const f of FISH) assert.ok(TAIL[f.id], f.id);
});

test('hình cá mang theo: 10 kg bằng nửa người, nặng mấy cũng không quá 5 lần người, ký hơn thì không nhỏ đi', async () => {
  const { carryPose, dragLength } = await import('../src/render/carry.js');
  assert.ok(Math.abs(dragLength(10) - 0.5) < 0.01);
  assert.ok(dragLength(1e6) > 4.5 && dragLength(1e12) <= 5);
  let last = 0;
  for (const kg of [0.02, 0.5, 1, 2, 2.01, 10, 49.9, 50, 100, 1000, 1e5]) {
    const { size } = carryPose(kg, 'down');
    assert.ok(size > last, `${kg}`);
    last = size;
  }
});

test('loài nào cũng có ảnh', async () => {
  const { existsSync } = await import('node:fs');
  const { fishUrl } = await import('../src/render/fish.js');
  for (const f of FISH) assert.ok(existsSync(fishUrl(f.id)), f.id);
});

test('tỉ lệ ra cá: thường 18%, khá hiếm 10%, hiếm 4%; may mắn của cần + mồi đẩy loài hiếm lên', async () => {
  const { fishOdds, rollFish } = await import('../src/world/fish.js');
  const { ITEMS } = await import('../src/world/items.js');
  const want = (luck, t) => {
    const odds = fishOdds(luck);
    FISH.forEach((f, i) => assert.ok(Math.abs(odds[i] - t[f.rare]) < 1e-9, `${f.name} ${odds[i]}`));
    assert.ok(Math.abs(odds.reduce((a, b) => a + b) - 1) < 1e-9);
  };
  want(0, { 'Thường': 0.18, 'Khá hiếm': 0.1, 'Hiếm': 0.04 });
  want(ITEMS.rod.luck + ITEMS.bait.luck, { 'Thường': 0.1744, 'Khá hiếm': 0.108, 'Hiếm': 0.0432 });
  assert.ok(fishOdds(100).every((x) => x >= -1e-9));
  for (const r of [0, 0.5, 0.999999]) assert.ok(rollFish(0.08, () => r));
});

test('đủ 9 bậc: tỉ lệ cả bậc chia đều cho các loài, bậc vắng mặt dồn về cá thường', async () => {
  const { fishOdds, fightStats, TIERS } = await import('../src/world/fish.js');
  const list = Object.keys(TIERS).flatMap((rare) => [{ rare }, { rare }]);
  const odds = fishOdds(0, list);
  Object.values(TIERS).forEach((t, i) => { if (t.rate) assert.ok(Math.abs(odds[2 * i] + odds[2 * i + 1] - t.rate) < 1e-9); });
  assert.ok(Math.abs(odds.reduce((a, b) => a + b) - 1) < 1e-9);
  assert.ok(Math.abs(fishOdds(0, [{ rare: 'Thường' }, { rare: 'Cổ đại' }])[0] - 0.9999) < 1e-9);
  assert.ok(fishOdds(100, list).every((x) => x >= -1e-9));
  for (const rare of Object.keys(TIERS)) assert.ok(fightStats({ hp: 100, pull: 5, kg: [1, 2], rare }, 1.5).thrash > 0, rare);
});
