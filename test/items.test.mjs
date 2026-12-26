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

test('cầm quả trên tay, bấm nút lớn một lần thì nhai rồi mới hồi; cất giữa chừng thì thôi', async () => {
  const { emptyBag, EAT_SECONDS } = await import('../src/world/items.js');
  const world = createWorld(), p = addPlayer(world, 'd');
  p.bag = emptyBag(); p.bag[0] = { type: 'berry', count: 3 };
  Object.assign(p, { held: 0, hunger: 50, thirst: 50 });
  const run = (seconds, attack) => { for (let i = 0; i < seconds * 60; i++) updateWorld(world, new Map([['d', { attack }]]), 1 / 60); };
  run(0.1, true);
  assert.ok(p.eating > 0);
  assert.equal(p.bag[0].count, 3);
  assert.equal(p.attack, 0);
  run(EAT_SECONDS + 1, true);                              // giữ nút vẫn chỉ ăn một quả
  assert.equal(p.bag[0].count, 2);
  assert.ok(p.hunger > 55 && p.thirst > 55);
  run(0.1, false); run(0.3, true);
  p.held = null; run(EAT_SECONDS, false);
  assert.equal(p.bag[0].count, 2);
  assert.equal(p.eating, 0);
});

test('chế cần câu: đủ 8 cành + 3 đá mới được, cần không chồng, thiếu thì balo giữ nguyên', async () => {
  const { RECIPES, craft, addItem, countOf, emptyBag } = await import('../src/world/items.js');
  const [rod] = RECIPES, p = { bag: emptyBag(), dead: false };
  const give = (type, n) => { for (let i = 0; i < n; i++) addItem(p.bag, type); };
  give('branch', 16); give('stone', 2);
  const before = JSON.stringify(p.bag);
  assert.equal(craft(p, rod), false);
  assert.equal(JSON.stringify(p.bag), before);
  give('stone', 4);
  assert.equal(craft(p, rod), true);
  assert.equal(craft(p, rod), true);
  assert.equal(countOf(p.bag, 'branch'), 0);
  assert.equal(countOf(p.bag, 'stone'), 0);
  assert.deepEqual(p.bag.filter(Boolean), [{ type: 'rod', count: 1 }, { type: 'rod', count: 1 }]);
});

test('mồi không lên thanh ô được', async () => {
  const { addItem, moveSlot, emptyBag, BAG } = await import('../src/world/items.js');
  const bag = emptyBag();
  addItem(bag, 'bait');
  assert.equal(bag.findIndex((s) => s?.type === 'bait'), BAG.hot);
  moveSlot(bag, BAG.hot, 0);
  assert.equal(bag[0], null);
  addItem(bag, 'branch');
  moveSlot(bag, 0, BAG.hot);                  // đổi chỗ cũng không được đẩy mồi lên thanh
  assert.equal(bag[0].type, 'branch');
});

test('quăng cần: cầm cần + trang bị mồi + gần nước; bấm lần nữa hoặc đi chỗ khác thì thu', async () => {
  const { addItem } = await import('../src/world/items.js');
  const { mainAction } = await import('../src/world/use.js');
  const world = createWorld(), p = addPlayer(world, 'f');
  const dock = world.map.docks[0];
  Object.assign(p, { x: dock.to.x, y: dock.to.y });
  addItem(p.bag, 'rod'); addItem(p.bag, 'bait'); p.held = 0;
  const step = (i) => updateWorld(world, new Map([['f', i]]), 1 / 60);
  assert.notEqual(mainAction(world, p), 'cast');          // chưa trang bị mồi
  p.bait = 'bait';
  assert.equal(mainAction(world, p), 'cast');
  step({ attack: true }); step({ attack: true });
  assert.ok(p.fishing);
  step({}); step({ attack: true });
  assert.equal(p.fishing, null);
  step({}); step({ attack: true }); step({});
  step({ mx: -Math.sign(dock.to.x - dock.from.x), my: -Math.sign(dock.to.y - dock.from.y) });
  assert.equal(p.fishing, null);
  Object.assign(p, { x: world.map.spawn.x, y: world.map.spawn.y });
  assert.equal(mainAction(world, p), 'fist');             // giữa đảo thì không quăng
});

test('đang lái thuyền thì không quăng cần, bỏ lái mới được', async () => {
  const { hasTackle } = await import('../src/world/fishing.js');
  const p = { held: 0, bait: 'bait', bag: [{ type: 'rod', count: 1 }, { type: 'bait', count: 1 }], boat: { aboard: true, helm: true } };
  assert.equal(hasTackle(p), false);
  p.boat.helm = false;
  assert.equal(hasTackle(p), true);
});

test('cá cắn: rỉa mồi rồi đớp thì trừ 1 mồi; giật đúng lúc mới trúng', async () => {
  const { addItem, countOf } = await import('../src/world/items.js');
  const { startFishing, updateFishing, strike, BITE } = await import('../src/world/fishing.js');
  const world = createWorld(), p = addPlayer(world, 'f');
  const dock = world.map.docks[0];
  Object.assign(p, { x: dock.to.x, y: dock.to.y, held: 0, bait: 'bait' });
  addItem(p.bag, 'rod'); addItem(p.bag, 'bait'); addItem(p.bag, 'bait'); addItem(p.bag, 'bait');
  const cast = () => { p.fishing = null; assert.ok(startFishing(world.map, p, () => 0)); };
  const run = (s) => updateFishing(p, s, () => 0);

  cast();
  assert.equal(strike(p), 'reel');                 // cá chưa tới: thu dây, còn mồi
  assert.equal(countOf(p.bag, 'bait'), 3);

  cast(); run(BITE.wait[0]);
  assert.equal(p.fishing.phase, 'nibble');
  assert.equal(strike(p), 'early');
  assert.equal(countOf(p.bag, 'bait'), 3);

  cast(); run(BITE.wait[0]);
  assert.equal(run(BITE.nibble), 'bite');
  assert.equal(countOf(p.bag, 'bait'), 2);
  assert.equal(strike(p), 'hit');
  assert.equal(p.fishing.phase, 'fight');

  cast(); run(BITE.wait[0]); run(BITE.nibble);
  assert.equal(run(BITE.window), 'late');
  assert.equal(countOf(p.bag, 'bait'), 1);

  cast(); run(BITE.wait[0]); run(BITE.nibble);      // mồi cuối cùng: vẫn giật được
  assert.equal(countOf(p.bag, 'bait'), 0);
  run(0.1);
  assert.equal(strike(p), 'hit');
});

test('đang câu mà đứng cạnh đồ: bấm vẫn là giật cần, không nhặt', async () => {
  const { addItem, nearItem } = await import('../src/world/items.js');
  const { startFishing } = await import('../src/world/fishing.js');
  const world = createWorld(), p = addPlayer(world, 'g');
  const dock = world.map.docks[0];
  Object.assign(p, { x: dock.to.x, y: dock.to.y, held: 0, bait: 'bait' });
  addItem(p.bag, 'rod'); addItem(p.bag, 'bait');
  assert.ok(startFishing(world.map, p, () => 0));
  Object.assign(p.fishing, { phase: 'bite', pt: 0 });
  Object.assign(world.items[0], { x: p.x + 10, y: p.y });
  assert.ok(nearItem(world, p));
  updateWorld(world, new Map([['g', { attack: true }]]), 0.016);
  assert.equal(p.fishing.phase, 'fight');
});

test('cá khổng lồ vờn quanh mồi rồi mới rỉa; thu dây lúc đó vẫn còn mồi', async () => {
  const { addItem, countOf } = await import('../src/world/items.js');
  const { startFishing, updateFishing, strike, BITE } = await import('../src/world/fishing.js');
  const world = createWorld(), p = addPlayer(world, 'h');
  const dock = world.map.docks[0];
  Object.assign(p, { x: dock.to.x, y: dock.to.y, held: 0, bait: 'bait' });
  addItem(p.bag, 'rod'); addItem(p.bag, 'bait');
  assert.ok(startFishing(world.map, p, () => 0));
  p.fishing.kg = 2.5;
  updateFishing(p, BITE.wait[0]);
  assert.equal(p.fishing.phase, 'circle');
  updateFishing(p, BITE.circle);
  assert.equal(p.fishing.phase, 'nibble');
  p.fishing.phase = 'circle';
  assert.equal(strike(p), 'reel');
  assert.equal(countOf(p.bag, 'bait'), 1);
});

test('rung: nhẹ mỗi nhịp rỉa, mạnh khi đớp, giật xong thì ngừng', async () => {
  const { createRumble } = await import('../src/ui/rumble.js');
  const got = [], rumble = createRumble((p) => got.push(p));
  for (const [phase, pt] of [['wait', 0], ['nibble', 0], ['nibble', 0.5], ['nibble', 1.2], ['bite', 0], ['bite', 0.3], ['fight', 0]]) rumble({ phase, pt, kg: 0.05 });
  assert.deepEqual(got, [[90], [90], [400, 80, 400, 80, 500], 0]);
});

test('bán cá, mua mồi, cho mồi khi sạch túi', async () => {
  const { addItem, countOf, emptyBag } = await import('../src/world/items.js');
  const T = await import('../src/world/trade.js');
  assert.equal(T.fishPrice('Thường', 0.1), 3);
  assert.equal(T.fishPrice('Thường', 1.6), 10);
  assert.equal(T.fishPrice('Hiếm', 10), 208);
  const p = { coins: 0, bag: emptyBag() };
  assert.ok(T.freeBait(p));
  assert.equal(T.buyBait(p), 5);
  assert.equal(p.coins, 0);
  assert.equal(T.buyBait(p), 0);                       // còn mồi, không có tiền
  addItem(p.bag, 'fish_mu', { kg: 1.6 }); addItem(p.bag, 'fish_duoi', { kg: 10 });
  const mu = T.fishInBag(p)[0];
  assert.equal(T.sellFish(p, mu.i), 10);
  assert.equal(T.sellFish(p, mu.i), 0);                // bán rồi thì thôi
  assert.equal(T.sellAll(p), 208);
  assert.equal(p.coins, 218);
  assert.equal(T.fishInBag(p).length, 0);
  assert.equal(T.buyBait(p), 5);
  assert.deepEqual([p.coins, countOf(p.bag, 'bait')], [213, 10]);
  assert.equal(T.pay(p, 300), false);
  assert.equal(p.coins, 213);
});

test('chợ Đảo Rừng Chết có người thu mua đứng cạnh người bán mồi, nói chuyện được', async () => {
  const { nearNpc } = await import('../src/entities/boat.js');
  const { createWorld } = await import('../src/world/world.js');
  const map = createWorld().map;
  const buyer = map.props.find((n) => n.type === 'buyer');
  assert.ok(buyer);
  assert.equal(nearNpc(map, { x: buyer.x, y: buyer.y + 60 }), buyer);
});

test('người bán cần: đủ tiền mới mua được, cần sau mạnh hơn cần trước', async () => {
  const { ITEMS, emptyBag, countOf } = await import('../src/world/items.js');
  const { ROD_GOODS, buyRod } = await import('../src/world/trade.js');
  const p = { coins: 79, bag: emptyBag() };
  assert.equal(buyRod(p, 'rod_wood'), 'poor');
  p.coins = 80;
  assert.equal(buyRod(p, 'rod_wood'), 'ok');
  assert.deepEqual([p.coins, countOf(p.bag, 'rod_wood')], [0, 1]);
  const powers = ['rod', ...ROD_GOODS.map((g) => g.type)].map((t) => ITEMS[t].power);
  assert.deepEqual(powers, [6, 8, 10, 12]);
});

test('lên cấp: chỉ tăng máu, EXP dư chuyển sang cấp sau, dừng ở cấp tối đa', async () => {
  const { gainExp, fishExp, MAX_LEVEL } = await import('../src/world/level.js');
  const p = { level: 1, exp: 0, expMax: 30, hp: 60, maxHp: 100, maxHunger: 100 };
  assert.equal(gainExp(p, 75), 2);                             // 30 + 40, dư 5
  assert.deepEqual([p.level, p.exp, p.expMax, p.hp, p.maxHp, p.maxHunger], [3, 5, 50, 70, 110, 100]);
  assert.equal(fishExp(10, 'Hiếm'), 60);
  assert.equal(fishExp(10, 'Hiếm', 50), 600);
  gainExp(p, 1e9);
  assert.deepEqual([p.level, p.exp], [MAX_LEVEL, p.expMax]);
});

test('tài khoản: lưu rồi chơi tiếp thì còn nguyên đồ, tên không phân biệt hoa thường', async () => {
  const { createAccounts, snapshot, restore } = await import('../src/entities/save.js');
  const { createPlayer } = await import('../src/entities/player.js');
  const data = {};
  const accounts = createAccounts({ getItem: (k) => data[k] ?? null, setItem: (k, v) => { data[k] = v; } });
  const p = createPlayer('a', { x: 0, y: 0 });
  Object.assign(p, { level: 7, coins: 250, maxHp: 130, hp: 90, boats: ['wood'], boatType: 'wood', held: 0 });
  p.bag[0] = { type: 'rod_bone', count: 1 };
  const who = { user: 'haidang99', name: 'HảiĐăng', hero: 'nam', look: p.look };
  assert.equal((await accounts.register(who, '123')).ok, false);                    // quá ngắn
  assert.equal((await accounts.register(who, 'biensau1')).ok, true);
  assert.equal((await accounts.register({ ...who, user: 'HaiDang99' }, 'khac123')).ok, false);
  assert.equal((await accounts.register({ ...who, user: 'hải đăng' }, 'khac123')).ok, false);
  await accounts.save(who, snapshot(p));
  assert.equal(JSON.stringify(data).includes('biensau1'), false);                   // không lưu mật khẩu gốc
  assert.equal((await accounts.login('HaiDang99', 'saimatkhau')).error, 'Sai mật khẩu.');
  const q = createPlayer('b', { x: 0, y: 0 });
  restore(q, (await accounts.login('HaiDang99', 'biensau1')).record.data);
  assert.deepEqual([q.level, q.coins, q.hp, q.boatType, q.hasBoat, q.held, q.bag[0].type], [7, 250, 90, 'wood', true, 0, 'rod_bone']);
  assert.equal((await accounts.remove('haidang99', 'saimatkhau')).ok, false);
  assert.equal((await accounts.remove('haidang99', 'biensau1')).ok, true);
  assert.equal(accounts.list().length, 0);
});
