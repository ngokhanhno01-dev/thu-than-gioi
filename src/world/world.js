// Trạng thái thế giới + vòng cập nhật. KHÔNG dùng DOM/Canvas → chạy được trên Node (server).
import { CONFIG } from '../config.js';
import { HUB_ISLAND } from './hubIsland.js';
import { dayNightAt, nextPhaseTime } from './daynight.js';
import { createPlayer, updatePlayer, respawn } from '../entities/player.js';
import { createGuard, updateGuard } from '../entities/guard.js';
import { summonBoat, useAction, rowBoat, toggleHelm, walkDeck, swim, SWIM, damageBoat, waveDamage, repairBoat } from '../entities/boat.js';
import { updateStats } from '../systems.js';
import { createItems, nearItem, pickUp, startEating, updateEating } from './items.js';
import { mainAction } from './use.js';
import { startFishing, updateFishing, strike, cutLine, isFighting } from './fishing.js';

export function createWorld(map = HUB_ISLAND) {
  return {
    map,
    time: 20,                               // bắt đầu giữa buổi sáng
    players: new Map(),                     // nhiều người chơi: khóa theo id
    guards: map.patrols.map(createGuard),
    items: createItems(map),                 // cành, đá… nhặt được
    events: [],                             // sự kiện cho lớp vẽ/âm thanh, xóa sau mỗi khung hình
  };
}

export function addPlayer(world, id) {
  const p = createPlayer(id, world.map.spawn);
  world.players.set(id, p);
  return p;
}

/** intents: Map<playerId, {mx,my,moveTo,recall,skipPhase}> */
export function updateWorld(world, intents, dt) {
  world.time += dt;
  for (const intent of intents.values()) {
    if (intent.skipPhase) world.time = nextPhaseTime(world.time);   // chỉ để thử nghiệm
  }
  const sky = dayNightAt(world.time);
  const players = [...world.players.values()];
  for (const g of world.guards) updateGuard(g, players, dt);
  for (const p of players) {
    let intent = intents.get(p.id) ?? {};
    if (p.dead) {                           // nằm chờ người chơi bấm hồi sinh
      p.deadTime += dt;
      if (intent.respawn && p.deadTime >= CONFIG.respawnSeconds) {
        Object.assign(p, { dead: false, hp: p.maxHp, hunger: p.maxHunger, thirst: p.maxThirst, oxygen: SWIM.oxygen });
        respawn(world, p);
      }
      continue;
    }
    const was = { x: p.x, y: p.y, swimming: p.swimming };
    // đang kéo cá thì đứng yên tại chỗ: muốn đi phải thắng hoặc buông cần
    if (isFighting(p)) intent = { attack: intent.attack, cut: intent.cut };
    // đứng cạnh đồ thì nút đánh thành nút nhặt; mỗi lần bấm nhặt một món
    const item = p.fishing ? null : nearItem(world, p);      // đang câu thì nút dành cho cần
    if (intent.attack && item && !p.grabbing && !p.attack) { pickUp(world, p, item); p.grabbing = true; }
    const act = mainAction(world, p);
    const eats = act === 'eat', fishes = act === 'cast' || act === 'reel' || act === 'strike' || act === 'fight';
    const tell = (what) => what && what !== 'reel' && world.events.push({ type: 'fishing', id: p.id, what, x: p.x, y: p.y });
    if (intent.attack && fishes && !p.grabbing && !p.attack) {
      if (p.fishing) tell(strike(p)); else startFishing(world.map, p);
      p.grabbing = true;
    }
    if (intent.attack && eats && !p.grabbing && !p.eating && !p.attack) { startEating(p); p.grabbing = true; p.recall = 0; }
    if (!intent.attack) p.grabbing = false;
    if (intent.cut) tell(cutLine(p));
    updateEating(world, p, dt);
    if (p.swimming || p.boat?.aboard || item || p.grabbing || eats || fishes || p.eating) p.attack = 0;               // đang bơi hay ngồi thuyền thì không đấm
    else if (p.attack) { p.attack += dt; if (p.attack >= CONFIG.attack.seconds) p.attack = 0; }
    else if (intent.attack) { p.attack = dt; p.recall = 0; }
    if (intent.summon) summonBoat(world.map, p);
    if (intent.act) useAction(world.map, p);
    if (intent.helm) toggleHelm(p);
    if (p.boat?.aboard) (p.boat.helm ? rowBoat : walkDeck)(world.map, p, intent, dt, world.time);
    else if (p.swimming) swim(world.map, p, intent, dt, world.time);
    else updatePlayer(world, p, intent, dt);
    const hull = (e) => e && world.events.push({ type: 'boat', id: p.id, ...e });
    if (intent.repair) hull(repairBoat(p));
    hull(waveDamage(world.map, p, world.time));
    tell(updateFishing(p, dt, Math.random, !!intent.attack));
    if (p.fishing?.boatHit) { hull(damageBoat(p, p.fishing.boatHit)); p.fishing.boatHit = 0; }
    // vừa xuống nước hoặc vừa leo lên: báo cho lớp vẽ làm cú nhảy + bắn nước
    if (p.swimming !== was.swimming && !p.boat?.aboard && Math.hypot(p.x - was.x, p.y - was.y) < 250) {
      world.events.push({ type: 'leap', id: p.id, from: { x: was.x, y: was.y }, to: { x: p.x, y: p.y }, dive: p.swimming });
    }
    p.oxygen = p.swimming ? Math.max(0, p.oxygen - SWIM.drain * dt) : Math.min(SWIM.oxygen, p.oxygen + SWIM.refill * dt);
    updateStats(world, p, sky, dt, CONFIG);
    if (p.oxygen <= 0) p.hp = Math.max(0, p.hp - p.maxHp * CONFIG.drownPerSec * dt);
    if (p.hp <= 0) {
      Object.assign(p, { dead: true, deadTime: 0, drowned: p.swimming, swimming: false, moving: false, recall: 0, target: null });
      if (p.boat) Object.assign(p.boat, { aboard: false, rowing: false, vx: 0, vy: 0 });
      p.stalk = null;
      p.fishing = null;
    }
  }
}
