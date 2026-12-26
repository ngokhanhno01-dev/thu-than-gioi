import test from 'node:test';
import assert from 'node:assert/strict';
import { createWorld, addPlayer, updateWorld } from '../src/world/world.js';
import { BOATS, damageBoat, repairBoat, summonBoat } from '../src/entities/boat.js';
import { snapshot, restore } from '../src/entities/save.js';

function afloat() {
  const world = createWorld(), p = addPlayer(world, 'a'), { map } = world;
  Object.assign(p, map.docks[0].to, { hasBoat: true, boatType: 'raft', boats: ['raft'] });
  const step = (intent = {}, n = 1) => { for (let i = 0; i < n; i++) updateWorld(world, new Map([['a', intent]]), 1 / 60); };
  step({ summon: true }); step({ act: true });
  return { world, map, p, step };
}

test('sát bờ thuyền không hỏng; ngoài khơi mỗi con sóng trừ 5', () => {
  const { map, p, step } = afloat();
  step({}, 1800);
  assert.equal(p.boat.hp, 100);
  const far = { x: map.center.x + map.rx + 1600, y: map.center.y };
  step({ helm: true });
  for (let i = 0; i < 130 * 60; i++) { Object.assign(p.boat, far, { vx: 0, vy: 0 }); Object.assign(p, far); step(); }
  const lost = 100 - p.boat.hp;
  assert.ok(lost % 5 === 0 && lost >= 30 && lost <= 70, `mất ${lost} máu trong 130 giây`);
});

test('cành khô sửa 10 máu; chìm thì rơi xuống nước, gọi lại còn nửa máu', () => {
  const { map, p } = afloat();
  damageBoat(p, 25);
  p.bag[0] = { type: 'branch', count: 3 };
  for (const hp of [85, 95, 100]) { repairBoat(p); assert.equal(p.boat.hp, hp); }
  assert.equal(repairBoat(p), null);
  assert.equal(damageBoat(p, 100).what, 'sunk');
  assert.equal(p.boat, null);
  assert.equal(p.swimming, true);
  Object.assign(p, map.docks[0].to, { swimming: false });
  summonBoat(map, p);
  assert.equal(p.boat.hp, BOATS.raft.hp / 2);
});

test('máu thuyền được lưu, gọi lại không hồi đầy', () => {
  const { map, p } = afloat();
  damageBoat(p, 40);
  const q = addPlayer(createWorld(), 'b');
  restore(q, JSON.parse(JSON.stringify(snapshot(p))));
  Object.assign(q, map.docks[0].to);
  summonBoat(map, q);
  assert.equal(q.boat.hp, 60);
});

test('câu trên thuyền: mỗi đợt cá giãy trừ máu thuyền bằng Lực Kéo', () => {
  const { p, step } = afloat();
  step({ helm: true });                                   // đang lái thì không cầm cần
  p.fishing = { phase: 'fight', aboard: true, fish: 'trich', kg: 0.1, t: 0, pt: 0, x: p.x, y: p.y + 200, at: { x: p.x, y: p.y },
    hp: 1000, maxHp: 1000, line: 0.7, pull: 5.4, mood: 'warn', mt: 0.49, calm: 100, thrash: 1, hits: [], hitCount: 0, pending: 0, ticked: 0 };
  p.bag[0] = { type: 'rod', count: 1 }; p.held = 0;
  step({}, 30);
  assert.equal(p.boat.hp, 95);
});
