import test from 'node:test';
import assert from 'node:assert/strict';
import { createWorld, addPlayer, updateWorld } from '../src/world/world.js';
import { offshore, waveAt, floatPose } from '../src/world/sea.js';

const map = createWorld().map;
const far = { x: map.center.x + map.rx + 1600, y: map.center.y };
const near = { x: map.docks[0].to.x + 40, y: map.docks[0].to.y };

test('sát bờ biển lặng, ngoài khơi thỉnh thoảng có sóng lớn', () => {
  assert.equal(offshore(map, near.x, near.y), 0);
  assert.equal(offshore(map, far.x, far.y), 1);
  let peaks = 0, high = false, calm = 0;
  for (let t = 0; t < 130; t += 0.1) {
    assert.equal(waveAt(map, near.x, near.y, t).h, 0);
    const { h } = waveAt(map, far.x, far.y, t);
    if (h < 0.1) calm++;
    if (h > 0.5 && !high) { peaks++; high = true; }
    if (h < 0.3) high = false;
  }
  assert.ok(peaks >= 6 && peaks <= 14, `${peaks} con sóng trong 130 giây`);
  assert.ok(calm > 650, 'phần lớn thời gian là lặng giữa hai con sóng');
  const tilts = Array.from({ length: 300 }, (_, i) => Math.abs(floatPose(map, far.x, far.y, i / 10).tilt));
  assert.ok(Math.max(...tilts) > 0.15, 'sóng tới thì thuyền nghiêng rõ');
});

test('ngoài khơi: sóng xô thuyền, người đứng giữa sàn không bị hất xuống', () => {
  const world = createWorld(), p = addPlayer(world, 'a');
  Object.assign(p, map.docks[0].to, { hasBoat: true });
  const step = (intent, n = 1) => { for (let i = 0; i < n; i++) updateWorld(world, new Map([['a', intent]]), 1 / 60); };
  step({ summon: true }); step({ act: true });
  Object.assign(p.boat, far); step({ helm: true });
  step({}, 60 * 60);
  assert.equal(p.swimming, false);
  assert.equal(p.boat.aboard, true);
  assert.ok(Math.hypot(p.boat.x - far.x, p.boat.y - far.y) > 100, 'thuyền bị sóng đẩy trôi');
});
