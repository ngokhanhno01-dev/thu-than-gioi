// Mang cá trên người (chủ dự án chốt 26/12, ghép hai kiểu):
// dưới 50 kg thì một tay xách đuôi giơ lên; từ 50 kg thì cột dây vào đuôi, kéo lê dưới đất.
// Toạ độ theo nhân vật: gốc ở chân, chưa lật trái phải (nhìn ngang là đang quay phải).
import { INK, rng, blob } from './ink.js';
import { paintFish, LONG } from './fish.js';

// chỗ nắm / buộc ở đuôi từng loài, đo trên ảnh. Thêm loài cá mới thì thêm vào đây và vào BELLY.
export const TAIL = { trich: [62, -1], mu: [51, 2], ngat: [61, 0], kim: [66, 1], noc: [52, -3], chuon: [49, 9], duoi: [59, -1], den: [56, 4] };
const BELLY = { trich: 28, mu: 34, ngat: 28, kim: 17, noc: 60, chuon: 34, duoi: 27, den: 34 };     // tâm ảnh tới đáy bụng

const PERSON = 124;                  // chiều cao nhân vật
export const MAX_LONG = 5;             // cá kéo lê dài tối đa mấy lần người
export const DRAG_KG = 50;             // từ số ký này mới kéo lê (chủ dự án chốt 26/12)

/** Cá kéo lê dài mấy lần người: như ngoài đời (10 kg bằng nửa người, ký gấp 8 thì dài gấp đôi), rất nặng thì lớn chậm dần, không quá MAX_LONG. */
export const dragLength = (kg) => { const real = 0.5 * Math.cbrt(kg / 10); return real / Math.hypot(1, real / MAX_LONG); };

/** Cách mang con cá nặng kg: bàn tay nào (s: -1 trái / sau, 1 phải / trước), ở đâu, cá to cỡ nào. */
export function carryPose(kg, facing, punching = false) {
  const side = facing === 'side';
  if (kg >= DRAG_KG) {
    return { rope: true, s: -1, hand: side ? [-9, -27] : [-18, -25], size: dragLength(kg) * PERSON / LONG };
  }
  const s = punching ? -1 : 1;               // đang đấm thì chuyển cá sang tay kia
  const [x, y] = side ? [25, -48] : [26, -50];
  return { rope: false, s, hand: [s * x, y], size: Math.max(0.1 + 0.06 * Math.cbrt(Math.min(2, kg)), dragLength(kg) * PERSON / LONG) };
}

/** Cá xách ở đuôi: ngắn thì thòng thẳng xuống, dài quá tầm tay thì đầu tì về phía ngoài. */
export function paintHeldFish(g, id, pose, wiggle) {
  const { hand: [x, y], size, s } = pose;
  const long = LONG * size, headY = -Math.max(3, 46 * size);
  const tilt = Math.asin(Math.max(-0.95, Math.min(1, (headY - y) / long)));
  g.save();
  g.translate(x, y);
  g.scale(-s, 1);
  g.rotate(-tilt + wiggle);
  g.scale(size, size);
  g.translate(-TAIL[id][0], -TAIL[id][1]);    // chỗ đuôi nằm đúng trong lòng bàn tay
  paintFish(g, id);
  g.restore();
}

/** Cá kéo lê: bóng, thân cá nằm đất, dây thừng nối từ bàn tay tới đuôi, nút buộc. bob: độ nảy khi chạy. */
export function paintDraggedFish(g, id, pose, lift, bob, wiggle) {
  const { size } = pose, hand = [pose.hand[0], pose.hand[1] - lift];
  const [tx, ty] = TAIL[id], cy = -Math.max(7, BELLY[id] * size) - bob, cx = -48 - tx * size;
  const tail = [-48, cy + ty * size];                 // điểm buộc dây trên đuôi
  g.save();
  g.fillStyle = 'rgba(23,17,15,.28)';
  g.beginPath(); g.ellipse(cx, 2, Math.max(10, 100 * size), 4 + size * 9, 0, 0, 7); g.fill();
  g.save();
  g.translate(cx, cy);
  g.rotate(wiggle);
  g.scale(size, size);
  paintFish(g, id);
  g.restore();

  const end = tail;
  const mid = [(hand[0] + end[0]) / 2, Math.max(hand[1], end[1]) + 7];
  g.lineCap = 'round';
  for (const [color, width] of [[INK, 4.2], ['#8b7a5b', 2]]) {
    g.strokeStyle = color; g.lineWidth = width;
    g.beginPath(); g.moveTo(...hand); g.quadraticCurveTo(...mid, ...end); g.stroke();
  }
  g.strokeStyle = INK; g.lineWidth = 1;                          // vân thừng vặn
  for (let k = 1; k < 9; k++) {
    const t = k / 9, u = 1 - t, [px, py] = [0, 1].map((i) => u * u * hand[i] + 2 * u * t * mid[i] + t * t * end[i]);
    g.beginPath(); g.moveTo(px - 1.5, py - 2); g.lineTo(px + 1.5, py + 2); g.stroke();
  }
  const [kx, ky] = tail;
  blob(g, rng(3), [[kx - 3, ky - 5], [kx + 3, ky - 6], [kx + 4, ky + 5], [kx - 3, ky + 6]], '#8b7a5b', { width: 2, amp: 0.6, shade: 0.4 });
  g.restore();
}
