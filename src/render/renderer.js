// Camera + thứ tự vẽ: biển → nền đảo → vật thể (xếp theo y) → bóng tối → lời thoại.
import { CONFIG } from '../config.js';
import { lightSources } from '../systems.js';
import { dayNightAt } from '../world/daynight.js';
import { buildGround, INK } from './ground.js';
import { drawCharacter, drawProp, drawSpeech } from './sprites.js';

const DARK_SCALE = 0.5;   // lớp bóng tối vẽ ở nửa độ phân giải để nhẹ GPU

export function createRenderer(canvas) {
  const g = canvas.getContext('2d');
  const darkCanvas = document.createElement('canvas');
  const dg = darkCanvas.getContext('2d');
  const cam = { x: 0, y: 0, zoom: 1, ready: false };
  const flashes = [];
  let ground = null, view = { w: 0, h: 0, dpr: 1 };

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    view = { w: canvas.clientWidth, h: canvas.clientHeight, dpr };
    canvas.width = Math.round(view.w * dpr);
    canvas.height = Math.round(view.h * dpr);
    darkCanvas.width = Math.max(1, Math.round(view.w * DARK_SCALE));
    darkCanvas.height = Math.max(1, Math.round(view.h * DARK_SCALE));
    cam.zoom = Math.max(view.h / CONFIG.viewHeight, view.w / 1600);
  }
  addEventListener('resize', resize);
  resize();

  const toScreen = (x, y) => ({ x: (x - cam.x) * cam.zoom + view.w / 2, y: (y - cam.y) * cam.zoom + view.h / 2 });
  const screenToWorld = (sx, sy) => ({ x: (sx - view.w / 2) / cam.zoom + cam.x, y: (sy - view.h / 2) / cam.zoom + cam.y });

  function drawSea(time) {
    g.fillStyle = '#173a45';
    g.fillRect(0, 0, view.w, view.h);
    g.save();
    g.strokeStyle = 'rgba(160,215,220,.22)'; g.lineWidth = 3 * cam.zoom; g.lineCap = 'round';
    const tl = screenToWorld(0, 0), br = screenToWorld(view.w, view.h), gap = 110;
    for (let row = Math.floor(tl.y / gap); row <= br.y / gap; row++) {
      for (let col = Math.floor(tl.x / gap) - 1; col <= br.x / gap; col++) {
        const s = toScreen(col * gap + (row % 2) * 55 + Math.sin(time * 0.8 + row) * 16, row * gap);
        g.beginPath();
        g.arc(s.x, s.y, 14 * cam.zoom, Math.PI * 0.2, Math.PI * 0.8);
        g.stroke();
      }
    }
    g.restore();
  }

  function glow(ctx, x, y, r, stops) {
    const grad = ctx.createRadialGradient(x, y, 0, x, y, r);
    for (const [at, color] of stops) grad.addColorStop(at, color);
    ctx.fillStyle = grad;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }

  function drawDarkness(world, darkness, time) {
    const lights = lightSources(world).map((l, i) => {
      const s = toScreen(l.x, l.y);
      return { ...s, r: l.r * cam.zoom * (1 + 0.025 * Math.sin(time * 7 + i * 2)) };
    }).filter((l) => l.x > -l.r && l.y > -l.r && l.x < view.w + l.r && l.y < view.h + l.r);

    if (darkness > 0.01) {
      dg.globalCompositeOperation = 'source-over';
      dg.clearRect(0, 0, darkCanvas.width, darkCanvas.height);
      dg.fillStyle = `rgba(8,6,22,${darkness})`;
      dg.fillRect(0, 0, darkCanvas.width, darkCanvas.height);
      dg.globalCompositeOperation = 'destination-out';     // "khoét" lỗ sáng
      for (const l of lights) {
        glow(dg, l.x * DARK_SCALE, l.y * DARK_SCALE, l.r * DARK_SCALE,
          [[0, 'rgba(0,0,0,1)'], [0.6, 'rgba(0,0,0,.92)'], [1, 'rgba(0,0,0,0)']]);
      }
      g.drawImage(darkCanvas, 0, 0, view.w, view.h);
    }
    // quầng ấm: luôn có nhẹ quanh trận pháp, đậm hơn về đêm
    g.save();
    g.globalCompositeOperation = 'lighter';
    const warm = 0.05 + darkness * 0.14;
    for (const l of lights) glow(g, l.x, l.y, l.r * 0.8, [[0, `rgba(255,150,50,${warm})`], [1, 'rgba(255,120,30,0)']]);
    g.restore();
  }

  function drawEffects(world, me, dt) {
    for (const e of world.events) if (e.type === 'teleport') flashes.push({ x: e.x, y: e.y, t: 0 });
    for (let i = flashes.length - 1; i >= 0; i--) {
      const f = flashes[i];
      f.t += dt;
      if (f.t > 0.6) { flashes.splice(i, 1); continue; }
      const s = toScreen(f.x, f.y);
      g.strokeStyle = `rgba(255,225,150,${1 - f.t / 0.6})`;
      g.lineWidth = 8 * cam.zoom;
      g.beginPath(); g.arc(s.x, s.y, (30 + f.t * 260) * cam.zoom, 0, 7); g.stroke();
    }
    if (me.recall) {                                  // vòng tiến độ niệm "Biến về"
      const s = toScreen(me.x, me.y - 40), r = 52 * cam.zoom;
      g.lineCap = 'round';
      for (const [color, width, portion] of [[INK, 10, 1], ['#ffd27a', 5, me.recall / CONFIG.recallSeconds]]) {
        g.strokeStyle = color; g.lineWidth = width;
        g.beginPath(); g.arc(s.x, s.y, r, -Math.PI / 2, -Math.PI / 2 + portion * Math.PI * 2); g.stroke();
      }
    }
  }

  function worldTransform() {
    const s = cam.zoom * view.dpr;
    g.setTransform(s, 0, 0, s, (view.w / 2 - cam.x * cam.zoom) * view.dpr, (view.h / 2 - cam.y * cam.zoom) * view.dpr);
  }
  const screenTransform = () => g.setTransform(view.dpr, 0, 0, view.dpr, 0, 0);

  function draw(world, meId, time, dt) {
    ground ??= buildGround(world.map);
    const me = world.players.get(meId);
    const k = cam.ready ? 1 - Math.exp(-dt * 8) : 1;      // camera bám mượt
    cam.x += (me.x - cam.x) * k;
    cam.y += (me.y - 30 - cam.y) * k;
    cam.ready = true;

    screenTransform();
    drawSea(time);
    worldTransform();
    g.drawImage(ground, 0, 0);

    const things = [
      ...world.map.props.map((p) => ({ y: p.y, draw: () => drawProp(g, p, time) })),
      ...world.guards.map((c) => ({ y: c.y, draw: () => drawCharacter(g, c, 'guard') })),
      ...[...world.players.values()].map((c) => ({ y: c.y, draw: () => drawCharacter(g, c, 'player') })),
    ].sort((a, b) => a.y - b.y);
    for (const t of things) t.draw();

    if (me.target) {
      g.strokeStyle = 'rgba(255,240,200,.8)'; g.lineWidth = 3;
      g.beginPath(); g.ellipse(me.target.x, me.target.y, 16, 8, 0, 0, 7); g.stroke();
    }

    screenTransform();
    drawDarkness(world, dayNightAt(world.time).darkness, time);
    drawEffects(world, me, dt);
    worldTransform();
    for (const c of world.guards) if (c.say) drawSpeech(g, c, c.say);
  }

  return { draw, screenToWorld };
}
