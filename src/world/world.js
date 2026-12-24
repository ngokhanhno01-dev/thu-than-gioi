// Trạng thái thế giới + vòng cập nhật. KHÔNG dùng DOM/Canvas → chạy được trên Node (server).
import { CONFIG } from '../config.js';
import { HUB_ISLAND } from './hubIsland.js';
import { dayNightAt, nextPhaseTime } from './daynight.js';
import { createPlayer, updatePlayer, respawn } from '../entities/player.js';
import { createGuard, updateGuard } from '../entities/guard.js';
import { summonBoat, useAction, rowBoat } from '../entities/boat.js';
import { updateStats } from '../systems.js';

export function createWorld(map = HUB_ISLAND) {
  return {
    map,
    time: 20,                               // bắt đầu giữa buổi sáng
    players: new Map(),                     // nhiều người chơi: khóa theo id
    guards: map.patrols.map(createGuard),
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
    const intent = intents.get(p.id) ?? {};
    if (intent.summon) summonBoat(world.map, p);
    if (intent.act) useAction(world.map, p);
    if (p.boat?.aboard) rowBoat(world.map, p, intent, dt);
    else updatePlayer(world, p, intent, dt);
    updateStats(world, p, sky, dt, CONFIG);
    if (p.hp <= 0) {                        // chết → hồi sinh tại trận pháp
      p.hp = p.maxHp;
      p.hunger = p.maxHunger;
      respawn(world, p);
    }
  }
}
