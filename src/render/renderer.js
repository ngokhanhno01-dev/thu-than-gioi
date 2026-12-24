// Camera + thứ tự vẽ: biển → sóng bờ → nền đảo → vật thể (xếp theo y) → ánh sáng → phần phát sáng.
import { CONFIG } from '../config.js';
import { lightSources } from '../systems.js';
import { dayNightAt } from '../world/daynight.js';
import { coastPoint } from '../world/hubIsland.js';
import { buildGround, waymarks } from './ground.js';
import { INK, rng, rough, trace, line } from './ink.js';
import { portraitPhone } from '../core/screen.js';
import { createLighting } from './lighting.js';
import { BOATS, contextAction, deckLift } from '../entities/boat.js';
import { drawBoat, drawFerryman, drawLabel, drawSwimmer } from './boat.js';
import { flashRed, drawCharacter, drawProp, drawSpeech, clearSpriteCache, setSpriteResolution } from './sprites.js';

export function createRenderer(canvas) {
  const g = canvas.getContext('2d');
  const lighting = createLighting();
  const cam = { x: 0, y: 0, zoom: 1, ready: false };
  const flashes = [];
  let ground = null, groundScale = 1, surf = null, marks = null, view = { w: 0, h: 0, dpr: 1 };

  // Điện thoại có thể lặng lẽ xoá ảnh đệm để lấy lại bộ nhớ → đảo "biến mất".
  // Cách chữa: vẽ lại khi quay lại game, khi trình duyệt báo mất canvas, và định kỳ soi thử 1 điểm ảnh.
  const probe = document.createElement('canvas');
  probe.width = probe.height = 1;
  const pg = probe.getContext('2d', { willReadFrequently: true });
  let nextProbe = 0;
  const rebuild = () => { ground = null; clearSpriteCache(); };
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
  document.fonts?.load('20px "Patrick Hand"', 'ĐấtT').then(() => { ground = null; clearSpriteCache(); }).catch(() => {});

  // Cỡ ảnh đệm tính theo cạnh NGẮN của màn hình nên không đổi khi xoay máy → không phải vẽ lại đảo.
  const shortSide = Math.min(screen.width, screen.height);
  const basePixels = (shortSide / CONFIG.viewHeight) * Math.min(window.devicePixelRatio || 1, 1.5);
  groundScale = basePixels < 1.15 ? 0.75 : 1;
  setSpriteResolution(basePixels);

  function resize() {
    if (portraitPhone.matches) return;                         // cầm dọc: giữ nguyên, không cấp phát lại gì
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);   // trên 1.5 tốn GPU mà mắt khó thấy khác
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (w === view.w && h === view.h && dpr === view.dpr) return;
    view = { w, h, dpr };
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    cam.zoom = Math.max(h / CONFIG.viewHeight, w / (CONFIG.viewHeight * 2.5));
    lighting.resize(w, h);
  }
  // Lúc đang xoay, trình duyệt bắn 'resize' liên tục: đợi yên rồi mới xử lý một lần.
  let resizeTimer = 0;
  addEventListener('resize', () => { clearTimeout(resizeTimer); resizeTimer = setTimeout(resize, 200); });
  resize();

  const toScreen = (x, y) => ({ x: (x - cam.x) * cam.zoom + view.w / 2, y: (y - cam.y) * cam.zoom + view.h / 2 });
  const screenToWorld = (sx, sy) => ({ x: (sx - view.w / 2) / cam.zoom + cam.x, y: (sy - view.h / 2) / cam.zoom + cam.y });

  function worldTransform() {
    const s = cam.zoom * view.dpr;
    g.setTransform(s, 0, 0, s, (view.w / 2 - cam.x * cam.zoom) * view.dpr, (view.h / 2 - cam.y * cam.zoom) * view.dpr);
  }
  const screenTransform = () => g.setTransform(view.dpr, 0, 0, view.dpr, 0, 0);

  /** Biển sâu + nét sóng mực (vẽ trong toạ độ thế giới). */
  function drawSea(time) {
    screenTransform();
    g.fillStyle = '#122a33';
    g.fillRect(0, 0, view.w, view.h);
    worldTransform();
    const tl = screenToWorld(0, 0), br = screenToWorld(view.w, view.h), gap = 92;
    g.lineCap = 'round';
    for (let row = Math.floor(tl.y / gap); row <= br.y / gap + 1; row++) {
      for (let col = Math.floor(tl.x / 150) - 1; col <= br.x / 150 + 1; col++) {
        const k = Math.abs((row * 73 + col * 151) % 97) / 97;
        const x = col * 150 + k * 90 + Math.sin(time * 0.7 + row) * 18, y = row * gap + k * 40;
        for (const [dy, color, width] of [[4, 'rgba(2,8,12,.65)', 4], [0, 'rgba(146,188,180,.3)', 2.4]]) {
          g.strokeStyle = color; g.lineWidth = width;
          g.beginPath();
          g.moveTo(x, y + dy);
          g.quadraticCurveTo(x + 14, y - 11 + dy, x + 28, y + dy);
          g.quadraticCurveTo(x + 40, y + 8 + dy, x + 52 + k * 20, y - 2 + dy);
          g.stroke();
        }
      }
    }
  }

  /** Vành bọt sóng vỗ quanh bờ. */
  function drawSurf(time) {
    surf ??= [1.075, 1.13].map((scale, i) => rough(Array.from({ length: 150 }, (_, j) => {
      const p = coastPoint((j / 150) * Math.PI * 2, scale);
      return [p.x, p.y + 26];
    }), rng(7 + i), 5));
    surf.forEach((pts, i) => {
      g.setLineDash(i ? [22, 46] : [70, 26, 14, 26]);
      g.lineDashOffset = time * (i ? -14 : 20);
      g.strokeStyle = `rgba(170,204,192,${0.42 - i * 0.18 + 0.1 * Math.sin(time * 1.6 + i * 2)})`;
      g.lineWidth = 5 - i * 2;
      trace(g, pts); g.stroke();
    });
    g.setLineDash([]);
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
  }

  function draw(world, meId, time, dt) {
    checkGround(world.map, time);
    ground ??= buildGround(world.map, groundScale);
    marks ??= waymarks(world.map);
    const me = world.players.get(meId);
    const k = cam.ready ? 1 - Math.exp(-dt * 8) : 1;    // camera bám mượt
    cam.x += (me.x - cam.x) * k;
    cam.y += (me.y - 55 - cam.y) * k;
    cam.ready = true;

    drawSea(time);
    drawSurf(time);
    drawGround();

    const things = [
      ...world.map.props.map((p) => ({ y: p.y, draw: () => (p.type === 'ferryman' ? drawFerryman(g, p, time) : drawProp(g, p, time)) })),
      ...world.guards.map((c) => ({ y: c.y, draw: () => drawCharacter(g, c, 'guard', time) })),
      ...[...world.players.values()].filter((c) => !c.dead && !(c.boat?.aboard && c.boat.helm)).map((c) => {
        if (c.swimming) return { y: c.y, draw: () => flashRed(g, c, (t) => drawSwimmer(t, c, time)) };
        if (!c.boat?.aboard) return { y: c.y, draw: () => flashRed(g, c, (t) => drawCharacter(t, c, 'player', time)) };
        const up = { ...c, y: c.y - deckLift(c.boat) };
        return { y: c.boat.y + 60, draw: () => flashRed(g, up, (t) => drawCharacter(t, up, 'player', time)) };
      }),
      ...[...world.players.values()].filter((c) => c.boat).map((c) => ({ y: c.boat.y, draw: () => drawBoat(g, c, time) })),
    ].sort((a, b) => a.y - b.y);
    for (const t of things) t.draw();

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
    const duskness = Math.max(0, 1 - Math.abs(sky.darkness - 0.45) / 0.45);
    lighting.draw(g, lights, sky.darkness, duskness);

    drawGlows(world, sky.darkness, time);
    for (const c of world.guards) if (c.say) drawSpeech(g, c, c.say);
    screenTransform();
    for (const n of world.map.props) {
      if (n.type !== 'ferryman') continue;
      const q = toScreen(n.x, n.y - 165);
      drawLabel(g, q.x, q.y, ['Lái đò']);
    }
    if (contextAction(world.map, me) === 'board') {
      const q = toScreen(me.boat.x, me.boat.y - 60);
      drawLabel(g, q.x, q.y, [`${BOATS[me.boat.type].name} của bạn`, `Máu ${me.boat.hp}/${BOATS[me.boat.type].hp} · Tốc độ ${BOATS[me.boat.type].speed}`], time);
    }
    drawEffects(world, me, dt);
  }

  return { draw, screenToWorld };
}
