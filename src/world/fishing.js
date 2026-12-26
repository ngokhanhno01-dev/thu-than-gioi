// Quăng cần, cá cắn, kéo cá: chỉ logic, không dùng DOM.
import { fishExp, gainExp } from './level.js';
import { isOpenWater } from './hubIsland.js';
import { heldStack, countOf, useOne, addItem, ITEMS } from './items.js';
import { FISH, rollFish, rollSize, fightStats } from './fish.js';

export const CAST = { near: 170, far: 100, maxLine: 450 };   // nước cách bao xa thì quăng được, phao văng thêm, dây dài nhất

// giây: chờ cá tới [ít nhất, nhiều nhất]; mỗi lần rỉa; khoảng giật kịp; hoạt ảnh khi được cá / cá chạy
export const BITE = { wait: [3, 10], nibble: 1.1, window: 1, circle: 4.5, landed: 1.6, gone: 1.2 };

export const atHelm = (p) => !!(p.boat?.aboard && p.boat.helm);      // đang lái thì không cầm cần

const hasRod = (p) => !p.dead && !p.swimming && !atHelm(p) && !!ITEMS[heldStack(p)?.type]?.rod;
export const hasTackle = (p) => hasRod(p) && !!p.bait && countOf(p.bag, p.bait) > 0;

/** Cỡ bóng cá: 0 nhỏ, 1 vừa, 2 khổng lồ (lượn vờn trước khi ăn mồi). */
export const sizeTier = (kg) => (kg > 2 ? 2 : kg >= 0.3 ? 1 : 0);   // trên 2 kg là cá khủng

// Trận kéo. line = thanh lực 0..1 (hết là đứt dây); các số "/giây". drain: phần Lực Kéo ăn vào máu người.
export const FIGHT = { line: 0.7, reel: 0.18, run: 0.15, strain: 0.85, thrashRun: 0.12, warn: 0.5, calm: [2.5, 3.5], drain: 0.42 };

const HIT_EVERY = 0.5;

const FACE = { right: 0, down: Math.PI / 2, left: Math.PI, up: -Math.PI / 2 };

/** Chỗ phao sẽ rơi: ưu tiên phía đang nhìn, không thì phía có nước gần nhất. null = xa nước quá. */
export function castSpot(map, p) {
  const at = (a, d) => ({ x: p.x + Math.cos(a) * d, y: p.y + Math.sin(a) * d });
  const water = (a, d) => { const q = at(a, d); return isOpenWater(map, q.x, q.y); };
  const edge = (a) => { for (let d = 60; d <= CAST.near; d += 10) if (water(a, d)) return d; return Infinity; };
  let angle = FACE[p.facing] ?? 0, best = edge(angle);
  if (best === Infinity) {
    for (let i = 0; i < 16; i++) {
      const a = (i * Math.PI) / 8, d = edge(a);
      if (d < best) { angle = a; best = d; }
    }
  }
  if (best === Infinity) return null;
  let d = best;
  const far = CAST.far + (Math.sin(angle) < -0.7 ? 110 : 0);      // quăng lên phía trên thì xa hơn, khỏi che đầu
  while (d < best + far && water(angle, d + 10)) d += 10;
  return at(angle, d);
}

export function startFishing(map, p, rand = Math.random) {
  const spot = hasTackle(p) && castSpot(map, p);
  if (!spot) return false;
  const dx = spot.x - p.x, dy = spot.y - p.y;
  p.facing = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up';
  const [lo, hi] = BITE.wait;
  const fishing = { ...spot, t: 0, aboard: !!p.boat?.aboard, phase: 'wait', pt: 0, wait: lo + (hi - lo) * rand(), nibbles: 1 + Math.floor(rand() * 3) };
  // cá định sẵn từ lúc quăng để bóng lượn tới đã đúng cỡ
  // may mắn của cần cộng may mắn của mồi
  const fish = rollFish(ITEMS[heldStack(p).type].luck + ITEMS[p.bait].luck, rand);
  Object.assign(fishing, { fish: fish.id, ...rollSize(fish, rand) });
  Object.assign(p, { fishing, target: null, moving: false, recall: 0 });
  return true;
}

const turn = (f, phase) => Object.assign(f, { phase, pt: 0 });

/** Bấm nút khi đang thả câu. Trả về: 'reel' thu dây, 'early' giật sớm, 'hit' giật trúng, null nếu đang diễn hoạt ảnh. */
export function strike(p) {
  const f = p.fishing;
  if (!f) return null;
  if (f.phase === 'wait' || f.phase === 'circle') { p.fishing = null; return 'reel'; }      // cá chưa đụng mồi: thu dây, còn mồi
  if (f.phase === 'nibble') { turn(f, 'gone'); return 'early'; }
  if (f.phase === 'bite') {
    const stats = fightStats(FISH.find((x) => x.id === f.fish), f.kg);
    Object.assign(turn(f, 'fight'), { ...stats, maxHp: stats.hp, line: FIGHT.line, hits: [], pending: 0, ticked: 0, hitCount: 0, mood: 'calm', mt: 0, calm: FIGHT.calm[0], at: { x: p.x, y: p.y } });
    return 'hit';
  }
  return null;
}

export const isFighting = (p) => p.fishing?.phase === 'fight';

/** Buông cần giữa trận: mất cá, giữ mạng. */
export function cutLine(p) {
  if (!isFighting(p)) return null;
  turn(p.fishing, 'gone');
  return 'cut';
}

/** Cá lặng → sắp giãy (báo trước) → giãy → lặng. */
function mood(f, dt, rand) {
  f.mt += dt;
  const [lo, hi] = FIGHT.calm;
  if (f.mood === 'calm' && f.mt >= f.calm) Object.assign(f, { mood: 'warn', mt: 0 });
  else if (f.mood === 'warn' && f.mt >= FIGHT.warn) Object.assign(f, { mood: 'thrash', mt: 0 });
  else if (f.mood === 'thrash' && f.mt >= f.thrash) Object.assign(f, { mood: 'calm', mt: 0, calm: lo + (hi - lo) * rand() });
}

/**
 * Trận kéo, không tính giờ: đè nút thì cá mất máu và dây thu vào; thả thì dây trôi ra; đè lúc cá giãy thì thanh lực tụt rất nhanh.
 * Lực Kéo ăn máu người suốt trận. Hết máu người thì cá thoát, người còn 1 máu (không chết).
 */
function fight(p, f, dt, reeling, rand) {
  // sóng xô thuyền thì phao đi theo, khỏi đứt dây giữa trận
  f.x += p.x - f.at.x; f.y += p.y - f.at.y;
  f.at = { x: p.x, y: p.y };
  f.reeling = reeling;
  const was = f.mood;
  mood(f, dt, rand);
  // câu trên thuyền: mỗi đợt giãy quật thuyền một lần, mạnh bằng Lực Kéo (world.js trừ máu thuyền)
  if (f.aboard && was !== 'thrash' && f.mood === 'thrash') f.boatHit = Math.round(f.pull);
  const power = ITEMS[heldStack(p).type].power, wild = f.mood === 'thrash';
  const time = reeling ? Math.min(dt, f.hp / power) : dt;   // cá chết giữa khung hình thì chỉ kéo tới lúc đó
  f.line = Math.min(1, f.line + time * (reeling ? (wild ? -FIGHT.strain : FIGHT.reel) : -(wild ? FIGHT.thrashRun : FIGHT.run)));
  if (reeling) {
    const before = f.hp;
    f.hp = Math.max(0, f.hp - power * time);
    // số sát thương nổi: gom lại, cứ HIT_EVERY giây kéo mới nhả một số cho dễ đọc
    f.pending += before - f.hp;
    f.ticked += time;
    if (f.ticked >= HIT_EVERY - 1e-9) {
      f.hits.push({ n: ++f.hitCount, value: Math.round(f.pending), at: f.t });
      if (f.hits.length > 3) f.hits.shift();
      f.pending = f.ticked = 0;
    }
  }
  p.hp = Math.max(0, p.hp - f.pull * FIGHT.drain * time);
  if (p.hp <= 0) { p.hp = 1; turn(f, 'gone'); return 'spent'; }
  if (f.hp <= 1e-9) {
    const kept = addItem(p.bag, `fish_${f.fish}`, { kg: f.kg });
    if (kept) {
      f.exp = fishExp(f.kg, FISH.find((fish) => fish.id === f.fish).rare);
      f.levelUp = gainExp(p, f.exp) ? p.level : 0;
    }
    turn(f, 'landed');
    return kept ? 'catch' : 'full';
  }
  if (f.line <= 0) { f.line = 0; turn(f, 'gone'); return 'snap'; }
  return null;
}

/**
 * Chờ → (cá khổng lồ lượn vờn) → rỉa mồi 1–3 lần → cắn thật (trừ 1 mồi) → giật kịp hay hụt. Trả về 'bite', 'late', 'catch', 'full', 'spent', 'snap' đúng lúc xảy ra. reeling: đang đè nút kéo.
 * Đi chỗ khác, cất cần, hết mồi, xuống nước, biến về… thì thu dây.
 */
export function updateFishing(p, dt, rand = Math.random, reeling = false) {
  const f = p.fishing;
  if (!f) return null;
  f.t += dt;
  f.pt += dt;
  const baited = ['wait', 'circle', 'nibble'].includes(f.phase);       // cá đã đớp thì mồi cuối cùng mất cũng không thu dây
  const fighting = f.phase === 'fight';                               // đang kéo thì chỉ cất cần hay rơi xuống nước mới mất cá
  if (!(baited ? hasTackle(p) : hasRod(p)) || f.aboard !== !!p.boat?.aboard || (!fighting && (p.moving || p.recall || Math.hypot(f.x - p.x, f.y - p.y) > CAST.maxLine))) {
    p.fishing = null;
    return null;
  }
  if (fighting) return fight(p, f, dt, reeling, rand);
  if (f.phase === 'wait' && f.pt >= f.wait) {
    turn(f, sizeTier(f.kg) === 2 ? 'circle' : 'nibble');
  } else if (f.phase === 'circle' && f.pt >= BITE.circle) {
    turn(f, 'nibble');
  } else if (f.phase === 'nibble' && f.pt >= f.nibbles * BITE.nibble) {
    useOne(p.bag, p.bait);
    turn(f, 'bite');
    return 'bite';
  } else if (f.phase === 'bite' && f.pt >= BITE.window) {
    turn(f, 'gone');
    return 'late';
  } else if ((f.phase === 'landed' || f.phase === 'gone') && f.pt >= BITE[f.phase]) p.fishing = null;
  return null;
}
