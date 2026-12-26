// Camera + thứ tự vẽ: biển → sóng bờ → nền đảo → vật thể (xếp theo y) → ánh sáng → phần phát sáng.
import { CONFIG } from '../config.js';
import { lightSources } from '../systems.js';
import { drawStalkers } from './stalker.js';
import { dayNightAt } from '../world/daynight.js';
import { offshore, floatPose } from '../world/sea.js';
import { createSea, waveShake } from './sea.js';
import { buildGround, buildIsland, waymarks } from './ground.js';
import { INK, rng, line } from './ink.js';
import { portraitPhone } from '../core/screen.js';
import { createLighting } from './lighting.js';
import { clearLabelCache, drawBoatTag, drawNameTag, drawNpcTag, drawSpeech, drawPickArrow, drawGain, drawDamage, DAMAGE_LIFE } from './labels.js';
import { BOATS, contextAction, nearNpc, deckLift } from '../entities/boat.js';
import { drawBoat, drawFerryman, drawBaitman, drawBuyer, drawRodman, drawSwimmer } from './boat.js';
import { createWake } from './wake.js';
import { paintItem, paintBush } from './items.js';
import { drawFishing, drawTension, drawDread, biteShake, drawFightBars, drawHullBar } from './fishing.js';
import { ITEMS, itemThere, nearItem } from '../world/items.js';
import { mainAction } from '../world/use.js';
import { flashRed, drawCharacter, drawProp, clearSpriteCache, setSpriteResolution, headFollow } from './sprites.js';

// chữ hiện trên đầu khi câu; kéo cá chưa làm nên giật trúng xong cá vẫn tuột
const FISH_SAYS = { bite: 'Cá cắn! Giật!', early: 'Giật sớm quá!', late: 'Chậm mất rồi!', hit: 'Dính rồi!', spent: 'Kiệt sức, cá thoát mất!', snap: 'Đứt dây, cá chạy mất!', cut: 'Buông cần, cá chạy mất', full: 'Balo đầy, đành thả cá!' };

const HULL_SHOW = 4;                                     // giây

export function createRenderer(canvas) {
  const g = canvas.getContext('2d');
  const lighting = createLighting();
  const cam = { x: 0, y: 0, zoom: 1, ready: false };
  const flashes = [], splashes = [], gains = [];
  let hullUntil = 0;                                      // thanh máu thuyền chỉ hiện sau khi trúng đòn hoặc vừa sửa
  const wake = createWake();
  const leaps = new Map();                                   // id người chơi → cú nhảy đang diễn
  const LEAP = 0.3;
  const sideways = new Map();                                // id người chơi → độ lệch ngang của bảng tên (đổi hướng thì lướt qua)
  let fit = 1, pinched = 1;                                  // zoom vừa màn hình × mức người chơi chụm tay
  let ground = null, isles = null, groundScale = 1, marks = null, view = { w: 0, h: 0, dpr: 1 };

  // Điện thoại có thể lặng lẽ xoá ảnh đệm để lấy lại bộ nhớ → đảo "biến mất".
  // Cách chữa: vẽ lại khi quay lại game, khi trình duyệt báo mất canvas, và định kỳ soi thử 1 điểm ảnh.
  const probe = document.createElement('canvas');
  probe.width = probe.height = 1;
  const pg = probe.getContext('2d', { willReadFrequently: true });
  let nextProbe = 0;
  const rebuild = () => { ground = null; isles = null; sea.reset(); clearSpriteCache(); clearLabelCache(); };
  // Quay lại game: chỉ soi ngay, mất thật mới vẽ lại.
  document.addEventListener('visibilitychange', () => { nextProbe = 0; });
  canvas.addEventListener('contextrestored', rebuild);

  function checkGround(map, time) {
    if (!ground || time < nextProbe) return;
    nextProbe = time + 2;
    pg.clearRect(0, 0, 1, 1);
    pg.drawImage(ground, map.spawn.x * groundScale, map.spawn.y * groundScale, 1, 1, 0, 0, 1, 1);
    if (pg.getImageData(0, 0, 1, 1).data[3] === 0) rebuild();   // tâm trận pháp luôn phải có màu
  }

  // Font viết tay tải xong thì vẽ lại những thứ có chữ.
  document.fonts?.load('20px "Patrick Hand"', 'ĐấtT').then(() => { ground = null; isles = null; clearSpriteCache(); clearLabelCache(); }).catch(() => {});

  // Cỡ ảnh đệm tính theo cạnh NGẮN của màn hình nên không đổi khi xoay máy → không phải vẽ lại đảo.
  const shortSide = Math.min(screen.width, screen.height);
  const basePixels = (shortSide / CONFIG.viewHeight) * Math.min(window.devicePixelRatio || 1, 1.5);
  groundScale = basePixels < 1.15 ? 0.75 : 1;
  setSpriteResolution(basePixels);
  const sea = createSea(Math.min(1, Math.max(0.6, basePixels)));
  const follow = { x: 0, y: 0 };                             // vị trí camera trước khi cộng rung

  function resize() {
    if (portraitPhone.matches) return;                         // cầm dọc: giữ nguyên, không cấp phát lại gì
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);   // trên 1.5 tốn GPU mà mắt khó thấy khác
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (w === view.w && h === view.h && dpr === view.dpr) return;
    view = { w, h, dpr };
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    fit = Math.max(h / CONFIG.viewHeight, w / (CONFIG.viewHeight * 2.5));
    cam.zoom = fit * pinched;
    lighting.resize(w, h);
  }
  // Lúc đang xoay, trình duyệt bắn 'resize' liên tục: đợi yên rồi mới xử lý một lần.
  let resizeTimer = 0;
  addEventListener('resize', () => { clearTimeout(resizeTimer); resizeTimer = setTimeout(resize, 200); });
  resize();

  /** Phóng to (factor > 1) hay thu nhỏ quanh nhân vật, kẹp trong CONFIG.zoom. */
  function zoomBy(factor) {
    pinched = Math.min(CONFIG.zoom.max, Math.max(CONFIG.zoom.min, pinched * factor));
    cam.zoom = fit * pinched;
  }

  const toScreen = (x, y) => ({ x: (x - cam.x) * cam.zoom + view.w / 2, y: (y - cam.y) * cam.zoom + view.h / 2 });
  const screenToWorld = (sx, sy) => ({ x: (sx - view.w / 2) / cam.zoom + cam.x, y: (sy - view.h / 2) / cam.zoom + cam.y });

  function worldTransform() {
    const s = cam.zoom * view.dpr;
    g.setTransform(s, 0, 0, s, (view.w / 2 - cam.x * cam.zoom) * view.dpr, (view.h / 2 - cam.y * cam.zoom) * view.dpr);
  }
  const screenTransform = () => g.setTransform(view.dpr, 0, 0, view.dpr, 0, 0);

  /** Chỗ đứng trong lúc nhảy xuống hay leo lên (bay theo vòng cung). */
  function leapAt(l) {
    const k = l.t / LEAP;
    return { x: l.from.x + (l.to.x - l.from.x) * k, y: l.from.y + (l.to.y - l.from.y) * k - Math.sin(k * Math.PI) * 70 };
  }

  /** Điểm treo tên trên đầu (toạ độ thế giới): đi theo đầu khi chạy, nhảy, và nhấp nhô cùng thuyền / sóng. */
  function nameSpot(map, c, tide, dt) {
    const l = leaps.get(c.id), swim = !l && c.swimming, aboard = !l && c.boat?.aboard;
    const head = headFollow(l || swim ? { ...c, moving: false } : c);
    const dx = (sideways.get(c.id) ?? 0);
    const eased = dx + (head.dx - dx) * (1 - Math.exp(-dt * 12));
    sideways.set(c.id, eased);
    const base = l ? leapAt(l) : c;
    let x = base.x + eased, y = base.y + head.dy - (swim ? 85 : 172) - (aboard ? deckLift(c.boat) : 0);
    if (swim || aboard) {                                    // cùng phép nghiêng, nhấc với thân người đang nổi
      const at = aboard ? c.boat : c, s = floatPose(map, at.x, at.y, tide);
      const ox = (x - at.x) * s.scale, oy = (y - at.y) * s.scale, cos = Math.cos(s.tilt), sin = Math.sin(s.tilt);
      x = at.x + ox * cos - oy * sin;
      y = at.y - s.lift + ox * sin + oy * cos;
    }
    return { x, y, tilt: head.tilt };
  }

  /** Vòng sóng và giọt nước khi có người nhảy xuống hay leo lên. */
  function drawSplashes(dt) {
    for (let i = splashes.length - 1; i >= 0; i--) {
      const s = splashes[i];
      s.t += dt;
      if (s.t > 0.7) { splashes.splice(i, 1); continue; }
      const k = s.t / 0.7, fade = 1 - k;
      g.strokeStyle = `rgba(214,232,220,${fade})`; g.lineWidth = 2 + fade * 5;
      g.beginPath(); g.ellipse(s.x, s.y + 6, 30 + k * 90, 16 + k * 46, 0, 0, 7); g.stroke();
      g.fillStyle = `rgba(214,232,220,${fade})`;
      for (let j = 0; j < 14; j++) {
        const a = j * 2.4, far = (20 + (j % 4) * 14) * (0.4 + k);
        g.beginPath();
        g.arc(s.x + Math.cos(a) * far, s.y + Math.sin(a) * far * 0.5 - Math.sin(k * Math.PI) * (30 + (j % 5) * 12), 2 + (j % 3) * 2 * fade, 0, 7);
        g.fill();
      }
    }
  }

  /** Những thứ tự phát sáng, vẽ sau bóng tối: rune trên trụ đá, mốc đường, tâm trận pháp. */
  function drawGlows(world, darkness, time) {
    const { spawn, props } = world.map;
    worldTransform();
    g.save();
    g.globalCompositeOperation = 'lighter';
    const halo = (x, y, r, rgb, a) => {
      const grad = g.createRadialGradient(x, y, 0, x, y, r);
      grad.addColorStop(0, `rgba(${rgb},${a})`);
      grad.addColorStop(1, `rgba(${rgb},0)`);
      g.fillStyle = grad;
      g.fillRect(x - r, y - r, r * 2, r * 2);
    };
    const pulse = 0.75 + 0.25 * Math.sin(time * 1.8);
    halo(spawn.x, spawn.y, 90, '150,210,190', (0.14 + darkness * 0.16) * pulse);
    for (let i = 0; i < 14; i++) {                      // đốm linh khí bay lên
      const k = (time * 0.18 + i / 14) % 1, a = i * 2.4;
      halo(spawn.x + Math.cos(a) * (18 + (i % 5) * 17) + Math.sin(time + i) * 6,
        spawn.y + Math.sin(a) * (14 + (i % 4) * 13) - k * 90, 7, '255,214,140', Math.sin(k * Math.PI) * 0.75);
    }
    for (const p of props) {
      if (p.type === 'stone') halo(p.x - 3, p.y - 48, 26, '255,168,70', (0.1 + darkness * 0.3) * (0.7 + 0.3 * Math.sin(time * 2 + p.x)));
    }
    if (darkness > 0.2) for (const m of marks) halo(m.x, m.y, 30, '120,220,200', darkness * 0.34 * pulse);
    g.restore();
  }

  function drawEffects(world, me, dt) {
    screenTransform();
    for (const e of world.events) if (e.type === 'teleport') flashes.push({ x: e.x, y: e.y, t: 0 });
    for (let i = flashes.length - 1; i >= 0; i--) {
      const f = flashes[i];
      f.t += dt;
      if (f.t > 0.6) { flashes.splice(i, 1); continue; }
      const s = toScreen(f.x, f.y);
      g.strokeStyle = `rgba(255,225,150,${1 - f.t / 0.6})`;
      g.lineWidth = 8 * cam.zoom;
      g.beginPath(); g.ellipse(s.x, s.y, (30 + f.t * 260) * cam.zoom, (20 + f.t * 180) * cam.zoom, 0, 0, 7); g.stroke();
    }
    if (me.recall) {                                    // vòng tiến độ niệm "Biến về"
      const s = toScreen(me.x, me.y - 70), r = 74 * cam.zoom;
      g.lineCap = 'round';
      for (const [color, width, portion] of [[INK, 11, 1], ['#ffcf6e', 5, me.recall / CONFIG.recallSeconds]]) {
        g.strokeStyle = color; g.lineWidth = width;
        g.beginPath(); g.arc(s.x, s.y, r, -Math.PI / 2, -Math.PI / 2 + portion * Math.PI * 2); g.stroke();
      }
    }
  }

  /** Chỉ chép phần đảo đang nhìn thấy, không chép cả ảnh nền 3200×2200 mỗi khung. */
  function drawGround() {
    const tl = screenToWorld(0, 0), br = screenToWorld(view.w, view.h);
    const x = Math.max(0, Math.floor(tl.x)), y = Math.max(0, Math.floor(tl.y));
    const k = groundScale;
    const w = Math.min(ground.width / k, Math.ceil(br.x)) - x, h = Math.min(ground.height / k, Math.ceil(br.y)) - y;
    if (w > 0 && h > 0) g.drawImage(ground, x * k, y * k, w * k, h * k, x, y, w, h);
    for (const i of isles) {
      if (i.x < br.x && i.x + i.w > tl.x && i.y < br.y && i.y + i.h > tl.y) g.drawImage(i.img, i.x, i.y, i.w, i.h);
    }
  }

  function draw(world, meId, time, dt) {
    checkGround(world.map, time);
    ground ??= buildGround(world.map, groundScale);
    isles ??= (world.map.islands ?? []).map((i) => buildIsland(world.map, i, groundScale));
    marks ??= waymarks(world.map);
    const me = world.players.get(meId);
    const k = cam.ready ? 1 - Math.exp(-dt * 8) : 1;    // camera bám mượt
    follow.x += (me.x - follow.x) * k;
    follow.y += (me.y - 55 - follow.y) * k;
    cam.ready = true;
    const tide = world.time;                             // sóng theo giờ thế giới để khớp với thuyền
    const onWater = me.swimming || me.boat?.aboard;
    const shake = onWater ? waveShake(world.map, me.x, me.y, tide) : { x: 0, y: 0 };
    const jolt = biteShake(me.fishing);                  // cá đớp mồi
    cam.x = follow.x + shake.x + jolt.x;
    cam.y = follow.y + shake.y + jolt.y;
    const off = offshore(world.map, me.x, me.y);

    worldTransform();
    const tl = screenToWorld(0, 0), br = screenToWorld(view.w, view.h);
    const area = { x0: tl.x, y0: tl.y, x1: br.x, y1: br.y };
    sea.drawWater(g, area, tide, off);
    sea.drawBigWaves(g, world.map, area, tide);
    sea.drawSurf(g, world.map, tide);
    drawGround();

    // Vật nổi: nhấc, nghiêng và phóng nhẹ quanh mớn nước theo con sóng đang đi qua.
    const floating = (at, draw) => () => {
      const s = floatPose(world.map, at.x, at.y, tide);
      g.save();
      g.translate(at.x, at.y - s.lift);
      g.rotate(s.tilt);
      g.scale(s.scale, s.scale);
      g.translate(-at.x, -at.y);
      draw();
      g.restore();
    };

    for (const e of world.events) {
      if (e.type !== 'leap') continue;
      leaps.set(e.id, { ...e, t: 0 });
      if (!e.dive) splashes.push({ ...e.from, t: 0 });
    }
    for (const [id, l] of leaps) {
      l.t += dt;
      if (l.t < LEAP) continue;
      if (l.dive) splashes.push({ ...l.to, t: 0 });
      leaps.delete(id);
    }

    for (const item of world.items) {                       // đồ dưới đất nằm dưới mọi người
      const there = itemThere(world, item), bush = item.type === 'berry';
      if (!there && !bush || item.x < area.x0 - 60 || item.x > area.x1 + 60 || item.y < area.y0 - 60 || item.y > area.y1 + 60) continue;
      g.save();
      g.translate(item.x, item.y);
      g.fillStyle = 'rgba(6,4,2,.35)';
      g.beginPath(); g.ellipse(0, 9, 30, 10, 0, 0, 7); g.fill();
      if (bush) paintBush(g, there, 3 + (item.id % 7));
      else paintItem(g, item.type, 3 + (item.id % 7));
      g.restore();
    }

    wake.update(world.map, world.players.values(), tide, dt);
    wake.drawWaterline(g, world.map);

    const things = [
      // vật thể ngoài khung nhìn thì khỏi vẽ
      ...world.map.props.filter((p) => p.x > area.x0 - 200 && p.x < area.x1 + 200 && p.y > area.y0 - 60 && p.y < area.y1 + 340).map((p) => ({ y: p.y, draw: () => (p.type === 'ferryman' ? drawFerryman(g, p, time) : p.type === 'baitman' ? drawBaitman(g, p, time) : p.type === 'buyer' ? drawBuyer(g, p, time) : p.type === 'rodman' ? drawRodman(g, p, time) : drawProp(g, p, time)) })),
      ...world.guards.map((c) => ({ y: c.y, draw: () => drawCharacter(g, c, 'guard', time) })),
      ...[...world.players.values()].filter((c) => !c.dead && !(c.boat?.aboard && c.boat.helm)).map((c) => {
        const l = leaps.get(c.id);
        if (l) {                                             // đang nhảy: bay theo vòng cung
          const air = { ...c, ...leapAt(l), swimming: false, moving: true };
          return { y: Math.max(l.from.y, l.to.y), draw: () => drawCharacter(g, air, 'player', time) };
        }
        if (c.swimming) return { y: c.y, draw: floating(c, () => flashRed(g, c, (t) => drawSwimmer(t, c, time))) };
        if (!c.boat?.aboard) return { y: c.y, draw: () => { flashRed(g, c, (t) => drawCharacter(t, c, 'player', time)); drawFishing(g, c); } };
        const up = { ...c, y: c.y - deckLift(c.boat) };
        return { y: c.boat.y + 60, draw: floating(c.boat, () => { flashRed(g, up, (t) => drawCharacter(t, up, 'player', time)); drawFishing(g, up); }) };
      }),
      ...[...world.players.values()].filter((c) => c.boat).map((c) => ({ y: c.boat.y, draw: floating(c.boat, () => drawBoat(g, c, time)) })),
    ].sort((a, b) => a.y - b.y);
    for (const t of things) t.draw();
    wake.drawDrops(g);
    drawSplashes(dt);
    for (const c of world.players.values()) {
      if (c.boat) sea.drawSpray(g, world.map, c.boat.x, c.boat.y, tide);
      else if (c.swimming) sea.drawSpray(g, world.map, c.x, c.y, tide);
    }

    if (me.target) {                                    // dấu X mực nơi sẽ đi tới
      const { x, y } = me.target, r = rng(3);
      for (const [color, width] of [[INK, 7], ['#e9d3a0', 3]]) {
        line(g, [[x - 11, y - 7], [x + 11, y + 7]], r, width, color, 0);
        line(g, [[x + 11, y - 7], [x - 11, y + 7]], r, width, color, 0);
      }
    }

    const sky = dayNightAt(world.time);
    const lights = lightSources(world).map((l, i) => {
      const s = toScreen(l.x, l.y);
      return { ...s, r: l.r * cam.zoom * (1 + 0.02 * Math.sin(time * 9 + i * 2) + 0.012 * Math.sin(time * 23 + i)) };
    }).filter((l) => l.x > -l.r * 1.2 && l.y > -l.r * 1.2 && l.x < view.w + l.r * 1.2 && l.y < view.h + l.r * 1.2);
    screenTransform();
    sea.drawMood(g, view.w, view.h, tide, off);
    const duskness = Math.max(0, 1 - Math.abs(sky.darkness - 0.45) / 0.45);
    lighting.draw(g, lights, sky.darkness, duskness);

    drawGlows(world, sky.darkness, time);
    screenTransform();
    for (const c of world.players.values()) {
      if (c.dead || !c.stalk) continue;
      const q = toScreen(c.x, c.y);
      drawStalkers(g, q.x, q.y, cam.zoom, c.stalk, CONFIG.stalker.warn, time);
    }
    const tags = { ferryman: 'Lái đò', baitman: '', buyer: '', rodman: '' };         // người bán mồi, thu mua đã có biển trên sạp
    const talkTo = mainAction(world, me) === 'talk' ? nearNpc(world.map, me) : null;     // mũi tên = thứ nút lớn sẽ tương tác
    const npcs = world.map.props.filter((p) => p.type in tags).map((p) => ({ ...toScreen(p.x, p.y - 165), tag: tags[p.type], pointed: p === talkTo }));
    for (const q of npcs) drawNpcTag(g, q.x, q.y, q.tag, time, q.pointed);
    const names = [];                                    // chỗ đã có tên, để lời nói né lên trên
    for (const c of world.players.values()) {             // tên trên đầu
      if (!c.name || c.dead) continue;
      const spot = nameSpot(world.map, c, tide, dt);
      const q = toScreen(spot.x, spot.y);
      // đứng sát NPC thì ẩn tên mình, nhường chỗ cho bảng tên NPC
      if (c === me && npcs.some((n) => Math.abs(n.x - q.x) < 80 && q.y + 10 - n.y > -50 && q.y + 10 - n.y < 29)) continue;
      drawNameTag(g, q.x, q.y + 10, c.name, spot.tilt);
      names.push({ x: q.x, y: q.y + 10 });
    }
    for (const c of world.guards) {
      if (!c.say) continue;
      const q = toScreen(c.x, c.y - 165);
      const y = names.reduce((top, n) => (Math.abs(n.x - q.x) < 160 && Math.abs(n.y - q.y) < 45 ? Math.min(top, n.y - 30) : top), q.y);
      drawSpeech(g, q.x, y, c.say);
    }
    if (me.boat?.aboard && !me.dead && time < hullUntil) {
      const q = toScreen(me.boat.x, me.boat.y + 75);
      drawHullBar(g, q.x, Math.min(q.y, view.h - 90), me.boat.hp, BOATS[me.boat.type].hp);   // chừa thanh ô đồ
    }
    const boardable = contextAction(world.map, me) === 'board';
    for (const c of world.players.values()) {             // thuyền đậu: ghi rõ của ai
      if (!c.boat || c.boat.aboard) continue;             // đang ngồi trên thuyền thì đã có tên trên đầu
      const q = toScreen(c.boat.x, c.boat.y - 60), kind = BOATS[c.boat.type];
      const y = names.reduce((top, n) => (Math.abs(n.x - q.x) < 160 && n.y > q.y - 100 && n.y < q.y + 50 ? Math.min(top, n.y - 32) : top), q.y);
      const detail = c === me && boardable ? `Máu ${c.boat.hp}/${kind.hp} · Tốc độ ${kind.speed}` : null;
      drawBoatTag(g, q.x, y, `${kind.name} của ${c.name || 'bạn'}`, detail, time);
    }
    const item = mainAction(world, me) === 'hand' ? nearItem(world, me) : null;   // nút đang là bàn tay mới chỉ đồ
    if (item) {
      const q = toScreen(item.x, item.y - 30);
      drawPickArrow(g, q.x, q.y, time);
    }
    for (const e of world.events) if (e.type === 'boat' && e.id === meId) {
      hullUntil = e.what === 'sunk' ? 0 : time + HULL_SHOW;
      gains.push({ ...e, text: e.what === 'sunk' ? 'Thuyền chìm!' : e.what === 'repair' ? `+${e.value} máu thuyền` : `-${e.value} máu thuyền` });
      gains[gains.length - 1].t = 0;
    }
    for (const e of world.events) if (['pick', 'full', 'ate'].includes(e.type) && e.id === meId) gains.push({ ...e, t: 0 });
    for (let i = gains.length - 1; i >= 0; i--) {
      const e = gains[i];
      e.t += dt;
      const life = e.what === 'catch' ? 2.6 : 1.1;
      if (e.t > life) { gains.splice(i, 1); continue; }
      const q = toScreen(e.x, e.y - 40);
      g.globalAlpha = Math.min(1, (life - e.t) * 2.5);
      drawGain(g, q.x, q.y - Math.min(e.t, 1.1) * 36, e.type === 'fishing' || e.type === 'boat' ? e.text : e.type === 'full' ? 'Balo đầy!' : e.type === 'ate' ? `+${ITEMS[e.item].food.hunger} No   +${ITEMS[e.item].food.thirst} Khát` : `+1 ${ITEMS[e.item].name} (${e.count})`);
      g.globalAlpha = 1;
    }
    for (const e of world.events) if (e.type === 'fishing' && e.id === meId && (FISH_SAYS[e.what] || e.what === 'catch')) {
      for (let i = gains.length - 1; i >= 0; i--) if (gains[i].type === 'fishing') gains.splice(i, 1);   // chữ sau thay chữ trước
      const got = me.fishing;                                    // được cá: khoe tên, dài, nặng
      const text = e.what === 'catch' ? `${ITEMS[`fish_${got.fish}`].name} · ${got.kg.toLocaleString('vi-VN')} kg` : FISH_SAYS[e.what];
      gains.push({ ...e, text, y: e.what === 'catch' ? e.y - 260 : e.y - 150, t: 0 });
      if (e.what === 'catch') gains.push({ ...e, text: got.levelUp ? `+${got.exp} EXP · Lên cấp ${got.levelUp}!` : `+${got.exp} EXP`, y: e.y - 170, t: 0 });
    }
    if (me.fishing) { screenTransform(); drawDread(g, view.w, view.h, me.fishing); }
    if (me.fishing?.phase === 'bite') { screenTransform(); drawTension(g, view.w, view.h, me.fishing.pt); }
    if (me.fishing?.phase === 'fight') {
      const f = me.fishing, spot = toScreen(f.x, f.y + 70);
      screenTransform();
      for (const hit of f.hits) {                       // so le trái phải cho khỏi đè nhau
        const age = f.t - hit.at;
        if (age < DAMAGE_LIFE) drawDamage(g, spot.x + (hit.n % 2 ? 18 : -18), spot.y, hit.value, age);
      }
      drawFightBars(g, view.w / 2 - 8, me.fishing);
    }
    drawEffects(world, me, dt);
  }

  return { draw, screenToWorld, toScreen, zoomBy };
}
