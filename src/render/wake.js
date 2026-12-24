// Nước quanh thuyền đang chạy: vệt rẽ sau đuôi, nước xé ở mũi, chèo khuấy, sóng đập mạn.
// Chỉ là hiệu ứng nhìn: không đổi gì trong world. Số hạt có trần để điện thoại không giật.
import { isOpenWater } from '../world/hubIsland.js';
import { floatPose } from '../world/sea.js';

const MAX_DROPS = 220, TRAIL_LIFE = 1.8, STEP = 0.07, TOP_SPEED = 320;
const FOAM = '214,232,220';
const BOW = 96, STERN = -80;

export function createWake() {
  const boats = new Map(), drops = [], rings = [];

  const drop = (x, y, vx, vy, up, size) => {
    if (drops.length < MAX_DROPS) drops.push({ x, y, vx, vy, z: 4, up, size, t: 0 });
  };
  const rand = (a, b) => a + Math.random() * (b - a);

  /** Sinh hạt theo trạng thái thuyền rồi cho mọi hạt chạy thêm dt giây. */
  function update(map, players, time, dt) {
    for (const p of players) {
      const b = p.boat;
      if (!b) { boats.delete(p.id); continue; }
      let w = boats.get(p.id);
      if (!w) boats.set(p.id, (w = { trail: [], next: 0, wet: true, hit: 0 }));
      const c = Math.cos(b.angle), s = Math.sin(b.angle);
      const at = (l, o) => [b.x + l * c - o * s, b.y + (l * s + o * c) * 0.65];
      const speed = Math.hypot(b.vx, b.vy), k = Math.min(1, speed / TOP_SPEED);

      for (const q of w.trail) q.t += dt;
      while (w.trail.length && w.trail[0].t > TRAIL_LIFE) w.trail.shift();
      w.next -= dt;
      if (speed > 45 && w.next <= 0) {
        w.next = STEP;
        const [x, y] = at(STERN, 0);
        w.trail.push({ x, y, nx: -b.vy / speed, ny: b.vx / speed, k, t: 0 });
        for (let i = 0; i < 2; i++) drop(x + rand(-14, 14), y + rand(-8, 8), rand(-20, 20), rand(-12, 12), rand(30, 110) * k, rand(2, 4.5));
      }
      // mũi thuyền xé nước, hắt sang hai bên
      if (speed > 90 && Math.random() < k * dt * 45) {
        const side = Math.random() < 0.5 ? -1 : 1, [x, y] = at(BOW - 14, side * 20);
        drop(x, y, -s * side * rand(40, 110) * k, c * side * rand(25, 70) * k, rand(70, 170) * k, rand(2, 4));
      }
      // mái chèo vừa cắm xuống nước
      const wet = b.rowing && Math.cos(b.row) >= 0;
      if (wet && !w.wet) {
        for (const side of [-1, 1]) {
          const [x, y] = at(-6 + Math.sin(b.row) * 30, side * 118);
          if (!isOpenWater(map, x, y)) continue;
          rings.push({ x, y, t: 0 });
          for (let i = 0; i < 6; i++) drop(x, y, rand(-60, 60), rand(-30, 30), rand(60, 150), rand(2, 4));
        }
      }
      w.wet = wet;
      // sóng lớn đập vào mạn phía sóng tới
      const sea = floatPose(map, b.x, b.y, time);
      w.hit -= dt;
      if (sea.h > 0.35 && w.hit <= 0) {
        w.hit = 0.5;
        const len = Math.hypot(sea.dx, sea.dy) || 1, ux = sea.dx / len, uy = sea.dy / len;
        const power = Math.min(1.3, sea.h + 0.3);
        for (let i = 0; i < 40 * power; i++) {
          const spread = rand(-90, 90);
          drop(b.x - ux * 90 - uy * spread, b.y - uy * 56 + ux * spread * 0.65,
            ux * rand(30, 190), uy * rand(20, 120), rand(160, 420) * power, rand(3, 7));
        }
        rings.push({ x: b.x - ux * 90, y: b.y - uy * 56, t: 0 });
      }
    }
    for (let i = drops.length - 1; i >= 0; i--) {
      const d = drops[i];
      d.t += dt; d.up -= 560 * dt; d.z += d.up * dt; d.x += d.vx * dt; d.y += d.vy * dt;
      if (d.z <= 0 || d.t > 1.4) drops.splice(i, 1);
    }
    for (let i = rings.length - 1; i >= 0; i--) if ((rings[i].t += dt) > 0.6) rings.splice(i, 1);
  }

  /** Lớp nằm trên mặt nước, vẽ TRƯỚC thuyền: hai nét bọt xoè chữ V, bọt giữa luồng, vòng nước. */
  function drawWaterline(g, map) {
    g.save();
    g.lineCap = 'round';
    for (const { trail } of boats.values()) {
      for (let i = 1; i < trail.length; i++) {
        const a = trail[i - 1], b = trail[i];
        if (Math.hypot(b.x - a.x, b.y - a.y) > 80 || !isOpenWater(map, a.x, a.y) || !isOpenWater(map, b.x, b.y)) continue;
        const fade = (1 - b.t / TRAIL_LIFE) * b.k;
        for (const side of [-1, 1]) {
          const pt = (q) => [q.x + q.nx * side * (22 + q.t * 52), q.y + q.ny * side * (22 + q.t * 52) * 0.8];
          const [x0, y0] = pt(a), [x1, y1] = pt(b), jit = (i % 2 ? 3 : -3) * side;
          g.strokeStyle = `rgba(3,12,18,${fade * 0.6})`; g.lineWidth = 3 + fade * 9;
          g.beginPath(); g.moveTo(x0, y0 + 5); g.lineTo(x1, y1 + 5); g.stroke();
          g.strokeStyle = `rgba(${FOAM},${fade})`; g.lineWidth = 1.5 + fade * 5;
          g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo((x0 + x1) / 2, (y0 + y1) / 2 + jit, x1, y1); g.stroke();
        }
        g.fillStyle = `rgba(${FOAM},${fade * 0.55})`;                // bọt cuộn giữa luồng
        for (let j = 0; j < 3; j++) {
          g.beginPath(); g.arc(b.x + Math.sin(i * 7 + j * 2.4) * (8 + b.t * 24), b.y + Math.cos(i * 5 + j * 4) * (5 + b.t * 13), 2 + (1 - b.t / TRAIL_LIFE) * 4, 0, 7); g.fill();
        }
      }
    }
    for (const r of rings) {
      const k = r.t / 0.6;
      g.strokeStyle = `rgba(${FOAM},${(1 - k) * 0.8})`; g.lineWidth = 1 + (1 - k) * 3;
      g.beginPath(); g.ellipse(r.x, r.y, 8 + k * 40, 4 + k * 20, 0, 0, 7); g.stroke();
    }
    g.restore();
  }

  /** Giọt nước bay, vẽ SAU thuyền. Giọt là vệt kéo theo hướng rơi, viền mực mảnh. */
  function drawDrops(g) {
    g.save();
    g.lineCap = 'round';
    for (const d of drops) {
      const x = d.x, y = d.y - d.z, tx = x - d.vx * 0.035, ty = y + (d.up - d.vy) * 0.035;
      for (const [color, width] of [['rgba(10,12,14,.55)', d.size + 2.5], [`rgb(${FOAM})`, d.size]]) {
        g.strokeStyle = color; g.lineWidth = width;
        g.beginPath(); g.moveTo(tx, ty); g.lineTo(x, y); g.stroke();
      }
    }
    g.restore();
  }

  return { update, drawWaterline, drawDrops };
}
