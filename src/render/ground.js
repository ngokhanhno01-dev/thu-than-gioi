// Nền tĩnh của đảo (đất, đường mòn, bến, trận pháp) vẽ MỘT LẦN ra canvas phụ cho nhẹ máy.
import { coastPoint } from '../world/hubIsland.js';

export const INK = '#171009';   // màu viền đậm chung của phong cách Dark Cartoon

function coastPath(g, scale, dy = 0) {
  g.beginPath();
  for (let i = 0; i <= 240; i++) {
    const p = coastPoint((i / 240) * Math.PI * 2, scale);
    i ? g.lineTo(p.x, p.y + dy) : g.moveTo(p.x, p.y + dy);
  }
  g.closePath();
}

function fillStroke(g, fill, width = 6) {
  g.fillStyle = fill; g.fill();
  g.lineWidth = width; g.strokeStyle = INK; g.stroke();
}

function polyline(g, pts, width, color) {
  g.beginPath();
  pts.forEach((p, i) => (i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y)));
  g.lineCap = g.lineJoin = 'round';
  g.lineWidth = width; g.strokeStyle = color; g.stroke();
}

/** Số giả ngẫu nhiên cố định seed: mọi máy thấy chi tiết nền giống nhau. */
function mulberry32(seed) {
  return () => {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function drawSpawnCircle(g, { x, y, radius: R }) {
  g.save();
  g.translate(x, y);
  g.beginPath(); g.arc(0, 0, R + 30, 0, 7); fillStroke(g, '#5d5548', 8);
  g.beginPath(); g.arc(0, 0, R, 0, 7); fillStroke(g, '#8a7f6b', 6);
  for (let i = 0; i < 24; i++) {                    // khe giữa các phiến đá viền
    const a = (i / 24) * Math.PI * 2;
    polyline(g, [{ x: Math.cos(a) * R, y: Math.sin(a) * R }, { x: Math.cos(a) * (R + 30), y: Math.sin(a) * (R + 30) }], 4, INK);
  }
  g.beginPath(); g.arc(0, 0, R - 22, 0, 7); fillStroke(g, '#453b35', 4);
  const glyph = '#f4b45a';
  for (const [r, w] of [[R - 34, 5], [52, 4]]) {
    g.beginPath(); g.arc(0, 0, r, 0, 7); g.lineWidth = w; g.strokeStyle = glyph; g.stroke();
  }
  const pt = (i, r) => ({ x: Math.cos((i / 8) * Math.PI * 2 - Math.PI / 2) * r, y: Math.sin((i / 8) * Math.PI * 2 - Math.PI / 2) * r });
  polyline(g, Array.from({ length: 9 }, (_, i) => pt((i * 3) % 8, R - 34)), 4, glyph);   // sao 8 cánh
  for (let i = 0; i < 8; i++) {                     // ký tự cổ
    const p = pt(i + 0.5, R - 52);
    polyline(g, [{ x: p.x - 7, y: p.y - 7 }, { x: p.x + 7, y: p.y }, { x: p.x - 5, y: p.y + 8 }], 3, glyph);
  }
  g.beginPath(); g.arc(0, 0, 22, 0, 7); fillStroke(g, '#ffd98a', 5);
  g.restore();
}

export function buildGround(map) {
  const canvas = document.createElement('canvas');
  canvas.width = map.width; canvas.height = map.height;
  const g = canvas.getContext('2d');
  const rand = mulberry32(2026);

  // vách đất + bãi cát + cỏ úa
  coastPath(g, 1, 34); fillStroke(g, '#3b2a1d', 8);
  coastPath(g, 1); fillStroke(g, '#b59a64', 7);
  coastPath(g, 0.93); fillStroke(g, '#6f7438', 5);

  g.save(); coastPath(g, 0.93); g.clip();
  for (let i = 0; i < 420; i++) {                   // mảng màu loang
    g.fillStyle = rand() < 0.5 ? 'rgba(40,45,15,.16)' : 'rgba(190,170,70,.10)';
    g.beginPath();
    g.ellipse(rand() * map.width, rand() * map.height, 30 + rand() * 90, 18 + rand() * 45, rand() * 3, 0, 7);
    g.fill();
  }
  g.strokeStyle = 'rgba(30,30,10,.55)'; g.lineWidth = 3; g.lineCap = 'round';
  for (let i = 0; i < 1500; i++) {                  // nét cỏ (chỉ trang trí)
    const x = rand() * map.width, y = rand() * map.height;
    g.beginPath();
    g.moveTo(x - 6, y - 8); g.lineTo(x, y); g.lineTo(x + 1, y - 12);
    g.moveTo(x, y); g.lineTo(x + 7, y - 7);
    g.stroke();
  }
  g.restore();

  // bến gỗ
  for (const d of map.docks) {
    polyline(g, [d.from, d.to], d.width + 14, INK);
    polyline(g, [d.from, d.to], d.width, '#8a5a34');
    const len = Math.hypot(d.to.x - d.from.x, d.to.y - d.from.y);
    const ux = (d.to.x - d.from.x) / len, uy = (d.to.y - d.from.y) / len;
    for (let s = 18; s < len; s += 24) {
      const x = d.from.x + ux * s, y = d.from.y + uy * s, h = d.width / 2;
      polyline(g, [{ x: x - uy * h, y: y + ux * h }, { x: x + uy * h, y: y - ux * h }], 4, '#3c2415');
    }
  }

  // đường mòn: vẽ viền cả 4 đường trước rồi mới tô, để chỗ giao không bị cắt ngang
  for (const p of map.paths) polyline(g, p.points, p.width + 12, '#3f321e');
  for (const p of map.paths) polyline(g, p.points, p.width, '#a68355');
  for (const p of map.paths) polyline(g, p.points, p.width * 0.45, '#b79464');
  for (const p of map.paths) {
    for (let i = 0; i < 50; i++) {                  // sỏi
      const q = p.points[Math.floor(rand() * p.points.length)];
      g.fillStyle = 'rgba(55,40,22,.55)';
      g.beginPath();
      g.ellipse(q.x + (rand() - 0.5) * 70, q.y + (rand() - 0.5) * 70, 2 + rand() * 5, 2 + rand() * 3, rand() * 3, 0, 7);
      g.fill();
    }
  }

  // viền nét đứt đánh dấu bãi đất trống
  g.setLineDash([22, 20]); g.lineWidth = 5; g.strokeStyle = 'rgba(25,18,8,.45)';
  for (const p of map.plots) g.strokeRect(p.x, p.y, p.w, p.h);
  g.setLineDash([]);

  drawSpawnCircle(g, map.spawn);
  return canvas;
}
