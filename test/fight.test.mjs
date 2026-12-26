import test from 'node:test';
import assert from 'node:assert/strict';
import { createWorld, addPlayer, updateWorld } from '../src/world/world.js';
import { startFishing, updateFishing, strike, BITE } from '../src/world/fishing.js';
import { addItem, countOf } from '../src/world/items.js';
import { FISH } from '../src/world/fish.js';

// quăng ở đầu bến, con chỉ định cắn, giật trúng
function hooked(fish = FISH[0], kg = fish.kg[0], rod = 'rod') {
  const world = createWorld(), p = addPlayer(world, 'k'), dock = world.map.docks[0];
  Object.assign(p, { x: dock.to.x, y: dock.to.y, held: 0, bait: 'bait' });
  addItem(p.bag, rod); addItem(p.bag, 'bait');
  assert.ok(startFishing(world.map, p, () => 0));
  Object.assign(p.fishing, { fish: fish.id, kg });
  updateFishing(p, BITE.wait[0]);
  if (p.fishing.phase === 'circle') updateFishing(p, BITE.circle);
  updateFishing(p, BITE.nibble);
  assert.equal(strike(p), 'hit');
  const step = (intent = {}, dt = 0.05) => updateWorld(world, new Map([['k', intent]]), dt);
  // chơi cả trận theo một cách đè nút; trả về kết cục
  const play = (hold) => {
    for (let i = 0; i < 4000 && p.fishing?.phase === 'fight'; i++) step({ attack: hold(p.fishing) });
    return countOf(p.bag, `fish_${fish.id}`) ? 'catch' : p.fishing.line <= 0 ? 'snap' : 'spent';
  };
  return { world, p, step, play };
}
const skilled = (f) => f.mood === 'calm';
const fish = FISH[0];

test('đè lúc cá lặng, thả lúc giãy: có Cần Xương Cá thì con nào to mấy cũng câu được', () => {
  for (const f of FISH) for (const kg of f.kg) {
    const { p, play } = hooked(f, kg, 'rod_bone');
    assert.equal(play(skilled), 'catch', `${f.name} ${kg}`);
    assert.ok(p.hp > 0 && !p.dead);
  }
});

test('đè mãi không thả thì con to đứt dây', () => {
  for (const f of FISH) assert.equal(hooked(f, f.kg[1]).play(() => true), 'snap', f.name);
});

test('thả tay thì cá không mất máu, dây trôi ra tới đứt', () => {
  const { p, play } = hooked(), { hp } = p.fishing;
  assert.equal(play(() => false), 'snap');
  assert.equal(p.fishing.hp, hp);
});

test('được cá thì vào balo đúng cỡ', () => {
  const { p, play } = hooked(fish, 0.5);
  play(skilled);
  assert.equal(p.bag.find((s) => s?.type === `fish_${fish.id}`).kg, 0.5);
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

test('bị kéo hết máu: cá thoát, không chết, còn 1 máu', () => {
  const { p, step } = hooked();
  p.hp = 0.01;
  step({ attack: true });
  assert.deepEqual([p.dead, p.hp, p.fishing.phase], [false, 1, 'gone']);
  assert.equal(countOf(p.bag, `fish_${fish.id}`), 0);
});

test('Cần Cơ Bản câu không nổi con Đuối to nhất', () => {
  const duoi = FISH.find((f) => f.id === 'duoi');
  assert.equal(hooked(duoi, duoi.kg[1]).play(skilled), 'spent');
});

test('đè kéo thì nảy số sát thương theo sức mạnh cần, thả tay thì không', () => {
  const { p, step } = hooked();
  for (let i = 0; i < 12; i++) step({ attack: true });
  assert.equal(p.fishing.hits.at(-1).value, 3);                 // Cần Cơ Bản 6 × 0,5 giây
  const count = p.fishing.hitCount;
  for (let i = 0; i < 12; i++) step({});
  assert.equal(p.fishing.hitCount, count);
});
