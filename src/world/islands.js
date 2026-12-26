// Các đảo tân thủ ngoài khơi. Chỉ DỮ LIỆU. Đặt xa đảo chính để ở giữa là vùng biển rộng cho việc câu cá.
// coast: hàm bờ biển chung; turn xoay nó đi để mỗi đảo một hình.

export const FOREST = {
  id: 'forest', name: 'Đảo Rừng Chết',
  center: { x: 6600, y: 1100 }, rx: 850, ry: 640, turn: 2.1,
  dockAngle: Math.PI,                         // bến quay về đảo chính
};

/** Chỗ người bán mồi đứng; sạp nằm ngay sau lưng. */
const baitSpot = (isl) => ({ x: isl.center.x - isl.rx * 0.78 + 200, y: isl.center.y - 110 });

/** Người thu mua cá: sạp đứng cạnh sạp mồi, thành một dãy chợ. */
const buyerSpot = (isl) => ({ x: baitSpot(isl).x + 340, y: baitSpot(isl).y });

/** Người bán cần: sạp thứ ba trong dãy chợ. */
const rodSpot = (isl) => ({ x: baitSpot(isl).x + 680, y: baitSpot(isl).y });

/** Khoảng đất trống quanh các sạp: không cây, không đá, không đồ rơi. */
export function inMarket(isl, x, y) {
  return [baitSpot(isl), buyerSpot(isl), rodSpot(isl)].some((b) => Math.hypot((x - b.x) * 0.85, y - b.y - 20) < 230);
}

/** Cây khô, gốc cụt, đá: rải cố định, chừa lối từ bến vào khoảng trống giữa đảo. */
export function forestProps(isl) {
  const out = [];
  let seed = 7;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 400 && out.length < 58; i++) {
    const a = rand() * Math.PI * 2, d = 0.22 + Math.sqrt(rand()) * 0.62;
    const x = isl.center.x + Math.cos(a) * isl.rx * d, y = isl.center.y + Math.sin(a) * isl.ry * d;
    if (x < isl.center.x && Math.abs(y - isl.center.y) < 130) continue;            // lối từ bến
    if (out.some((p) => Math.hypot(p.x - x, (p.y - y) * 1.4) < 135)) continue;
    if (Math.hypot(x - (isl.center.x - isl.rx * 0.78), (y - isl.center.y) * 0.8) < 250) continue;   // thoáng quanh lái đò
    const k = rand(), type = k < 0.68 ? 'deadtree' : k < 0.84 ? 'stump' : 'rock';
    out.push({ type, x, y, solid: type === 'deadtree' ? 16 : 24, light: 0 });
  }
  const clear = out.filter((p) => !inMarket(isl, p.x, p.y));
  out.length = 0;
  out.push(...clear);
  const west = isl.center.x - isl.rx * 0.78;
  out.push({ type: 'lantern', x: west, y: isl.center.y - 90, solid: 10, light: 210 });
  out.push({ type: 'ferryman', x: west + 10, y: isl.center.y + 95, solid: 18, light: 0 });
  for (const [b, type, label, goods] of [[baitSpot(isl), 'baitman', 'Bán Mồi', 'bait'], [buyerSpot(isl), 'buyer', 'Thu Mua', 'fish'], [rodSpot(isl), 'rodman', 'Bán Cần', 'rod']]) {
    out.push({ type: 'baitstall', x: b.x, y: b.y - 45, solid: 34, light: 0, label, goods });
    for (const side of [-1, 1]) out.push({ type: 'post', x: b.x + side * 76, y: b.y - 45, solid: 14, light: 0 });   // chỉ để chặn đi xuyên chân sạp
    out.push({ type, x: b.x, y: b.y, solid: 18, light: 0 });
  }
  return out;
}
