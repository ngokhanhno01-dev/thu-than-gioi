// Hệ sinh tồn: Đói, HP, Ánh sáng/Bóng tối. Thêm Tinh thần, Nhiệt độ... thì viết tiếp ở đây.
/** Mọi nguồn sáng đang có (dùng chung cho logic và đồ họa). */
export function lightSources(world) {
  const { spawn, props } = world.map;
  return [
    { x: spawn.x, y: spawn.y, r: spawn.light },
    ...props.filter((p) => p.light).map((p) => ({ x: p.x, y: p.y - 52, r: p.light })),
    ...world.guards.map((g) => ({ x: g.x, y: g.y - 20, r: g.lantern })),
  ];
}

/** Đứng trong tối: lâu lâu mắt đỏ hiện quanh người, hết giờ báo trước thì cắn. Vào sáng là thoát. */
export function updateStalker(world, p, dt, config) {
  const s = config.stalker;
  const st = p.stalk ??= { wait: s.first, t: 0, active: false, count: 0 };
  if (p.light !== 'dark') {
    if (st.active) Object.assign(st, { active: false, wait: s.first });
    return;
  }
  if (!st.active) {
    st.wait -= dt;
    if (st.wait <= 0) Object.assign(st, { active: true, t: 0, count: st.count + 1 });
    return;
  }
  st.t += dt;
  if (st.t < s.warn) return;
  p.hp = Math.max(0, p.hp - p.maxHp * s.bite);
  st.active = false;
  st.wait = s.min + (s.max - s.min) * ((st.count * 0.618) % 1);   // lệch nhịp, khó đoán
  world.events.push({ type: 'bite', id: p.id, x: p.x, y: p.y });
}

/** 'light' = sáng rõ, 'dim' = chạng vạng, 'dark' = bóng tối. */
export function lightLevel(world, x, y, darkness) {
  if (darkness < 0.2) return 'light';
  if (lightSources(world).some((l) => Math.hypot(x - l.x, y - l.y) < l.r * 0.75)) return 'light';
  return darkness < 0.6 ? 'dim' : 'dark';
}

export function updateStats(world, p, sky, dt, config) {
  const s = config.stats, { safeZone } = world.map.rules, { spawn } = world.map;
  p.hunger = Math.max(0, p.hunger - s.hungerPerSec * dt);
  p.thirst = Math.max(0, p.thirst - s.thirstPerSec * dt);
  p.light = lightLevel(world, p.x, p.y, sky.darkness);

  const starving = p.hunger === 0 || p.thirst === 0;
  if (starving) {
    const floor = safeZone ? s.safeHpFloor : 0;
    if (p.hp > floor) p.hp = Math.max(floor, p.hp - s.starveDamagePerSec * dt);
  }
  if (p.light === 'dark' && !safeZone) p.hp = Math.max(0, p.hp - s.darkDamagePerSec * dt);
  updateStalker(world, p, dt, config);
  if (!starving && Math.hypot(p.x - spawn.x, p.y - spawn.y) < spawn.radius) {
    p.hp = Math.min(p.maxHp, p.hp + s.spawnRegenPerSec * dt);
  }
}
