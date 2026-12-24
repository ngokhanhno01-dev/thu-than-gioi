// Sóng lớn ngoài khơi: chỉ logic, không dùng DOM. Lớp vẽ và thuyền đọc chung nên luôn khớp nhau.
// Mọi con sóng tính thẳng từ world.time (không lưu trạng thái) → sau này server và client giống hệt nhau.
import { coastFactor } from './hubIsland.js';

export const WAVE = {
  period: 13,          // giây giữa hai con sóng lớn (xê dịch thêm cho khỏi đều)
  jitter: 6,
  speed: 330,          // chậm hơn thuyền gỗ một chút cũng được, miễn kịp thấy nó ập tới
  width: 150,          // nửa bề dày sống sóng
  reach: 5200,         // sóng sinh ra và tan đi cách tâm đảo bấy nhiêu
  heading: 0.6,        // hướng sóng chính (rad): từ tây bắc đổ xuống đông nam
  calm: 250,           // cách bờ dưới mức này: biển lặng
  rough: 1100,         // cách bờ từ mức này: sóng đủ sức
};

const hash = (n) => { const x = Math.sin(n * 127.1 + 31.7) * 43758.5453; return x - Math.floor(x); };

/** 0 = sát bờ, 1 = hẳn ngoài khơi. */
export function offshore(map, x, y) {
  const dx = (x - map.center.x) / map.rx, dy = (y - map.center.y) / map.ry;
  const r = Math.hypot(dx, dy), a = Math.atan2(dy, dx);
  const dist = (r - coastFactor(a)) * Math.hypot(map.rx * Math.cos(a), map.ry * Math.sin(a));
  const t = Math.max(0, Math.min(1, (dist - WAVE.calm) / (WAVE.rough - WAVE.calm)));
  return t * t * (3 - 2 * t);
}

/** Các con sóng đang có lúc `time`: hướng (dx,dy), vị trí sống sóng `front` dọc theo hướng đó, độ cao. */
export function wavesAt(time) {
  const life = (WAVE.reach * 2) / WAVE.speed, out = [];
  const last = Math.floor(time / WAVE.period);
  for (let n = last - Math.ceil((life + WAVE.jitter) / WAVE.period); n <= last; n++) {
    const age = time - (n * WAVE.period + hash(n) * WAVE.jitter);
    if (age < 0 || age > life) continue;
    const a = WAVE.heading + (hash(n + 0.37) - 0.5) * 0.7;
    out.push({ n, dx: Math.cos(a), dy: Math.sin(a), front: age * WAVE.speed - WAVE.reach,
      height: 0.65 + hash(n + 0.71) * 0.55 });
  }
  return out;
}

/** Mặt biển tại một điểm: h = độ dâng (0..~1.2), slope = độ nghiêng (+ sườn trước, − sườn sau), dx/dy = hướng xô. */
export function waveAt(map, x, y, time) {
  const sea = { h: 0, slope: 0, dx: 0, dy: 0, off: offshore(map, x, y) };
  if (!sea.off) return sea;
  for (const w of wavesAt(time)) {
    const u = (x - map.center.x) * w.dx + (y - map.center.y) * w.dy - w.front;   // >0: sóng chưa tới
    if (Math.abs(u) > WAVE.width * 3) continue;
    const k = u / WAVE.width, h = Math.exp(-k * k) * w.height * sea.off;
    sea.h += h;
    sea.slope += h * k * 2.33;
    sea.dx += w.dx * h;
    sea.dy += w.dy * h;
  }
  return sea;
}

/** Dáng của vật nổi (thuyền, người bơi): nhấc lên bao nhiêu px, nghiêng bao nhiêu rad, phóng to bao nhiêu. */
export function floatPose(map, x, y, time) {
  const s = waveAt(map, x, y, time);
  const chop = 0.35 + s.off;                                  // ngoài khơi lúc nào cũng tròng trành
  return {
    ...s,
    lift: Math.sin(time * 2) * 2.5 * chop + Math.sin(time * 1.3 + 1) * 4 * s.off + s.h * 46,
    tilt: Math.sin(time * 1.7) * 0.03 * chop + Math.sin(time * 2.9) * 0.015 * s.off
      + s.slope * (0.1 + 0.16 * Math.sign(s.dx || 1)),
    scale: 1 + s.h * 0.08,
  };
}
