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

/** 'light' = sáng rõ, 'dim' = chạng vạng, 'dark' = bóng tối. */
export function lightLevel(world, x, y, darkness) {
  if (darkness < 0.2) return 'light';
  if (lightSources(world).some((l) => Math.hypot(x - l.x, y - l.y) < l.r * 0.75)) return 'light';
  return darkness < 0.6 ? 'dim' : 'dark';
}

export function updateStats(world, p, sky, dt, config) {
  const s = config.stats, { safeZone } = world.map.rules, { spawn } = world.map;
  p.hunger = Math.max(0, p.hunger - s.hungerPerSec * dt);
  p.light = lightLevel(world, p.x, p.y, sky.darkness);

  if (p.hunger === 0) {
    const floor = safeZone ? s.safeHpFloor : 0;
    if (p.hp > floor) p.hp = Math.max(floor, p.hp - s.starveDamagePerSec * dt);
  }
  if (p.light === 'dark' && !safeZone) p.hp = Math.max(0, p.hp - s.darkDamagePerSec * dt);
  if (p.hunger > 0 && Math.hypot(p.x - spawn.x, p.y - spawn.y) < spawn.radius) {
    p.hp = Math.min(p.maxHp, p.hp + s.spawnRegenPerSec * dt);
  }
}
