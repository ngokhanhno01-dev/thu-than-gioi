// Các đảo tân thủ ngoài khơi. Chỉ DỮ LIỆU. Đặt xa đảo chính để ở giữa là vùng biển rộng cho việc câu cá.
// coast: hàm bờ biển chung; turn xoay nó đi để mỗi đảo một hình.

export const FOREST = {
  id: 'forest', name: 'Đảo Rừng Chết',
  center: { x: 6600, y: 1100 }, rx: 850, ry: 640, turn: 2.1,
  dockAngle: Math.PI,                         // bến quay về đảo chính
  seed: 7,                                    // rải cây đá
  mix: [0.68, 0.84],                          // tỉ lệ cộng dồn: cây khô, gốc cụt, còn lại là đá
  ground: ['#665945', '#38352a'],             // đất ngoài, đất mùn trong
};

// Ba đảo tân thủ còn lại (cùng level 5, chung bảng cá). Bến luôn quay về đảo chính. Tên tạm, chờ chủ dự án.
export const SWAMP = {
  id: 'swamp', name: 'Đảo Đầm Lầy',
  center: { x: -3400, y: 1100 }, rx: 850, ry: 640, turn: 0.7, dockAngle: 0,
  skins: { deadtree: 'mangrove', stump: 'reed', rock: 'mossrock' }, pools: 7,
  seed: 19, mix: [0.62, 0.92], ground: ['#4f5440', '#29332a'],
};
export const GREYSTONE = {
  id: 'greystone', name: 'Đảo Đá Xám',
  center: { x: 1600, y: 5500 }, rx: 850, ry: 640, turn: 4.0, dockAngle: -Math.PI / 2,
  skins: { deadtree: 'spire', stump: 'boulder' },
  seed: 43, mix: [0.2, 0.34], ground: ['#67645c', '#3d3d3b'],
};
export const STUMPS = {
  id: 'stumps', name: 'Đảo Gốc Cụt',
  center: { x: 1600, y: -3300 }, rx: 850, ry: 640, turn: 5.3, dockAngle: Math.PI / 2,
  skins: { deadtree: 'snag', stump: 'axestump' },
  seed: 91, mix: [0.25, 0.85], ground: ['#6a5438', '#3b2b1f'],
};

/** Điểm cách tâm đảo về phía bến một phần `reach` bán kính; in: lùi vào trong, side: lệch ngang (px). */
export function shore(isl, reach, inward = 0, side = 0) {
  const dx = Math.round(Math.cos(isl.dockAngle)), dy = Math.round(Math.sin(isl.dockAngle));
  return { x: isl.center.x + dx * (isl.rx * reach - inward) - dy * side, y: isl.center.y + dy * (isl.ry * reach - inward) + dx * side };
}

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
export function islandProps(isl) {
  const out = [];
  let seed = isl.seed;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const dx = Math.round(Math.cos(isl.dockAngle)), dy = Math.round(Math.sin(isl.dockAngle));
  const landing = shore(isl, 0.78);
  for (let i = 0; i < 400 && out.length < 58; i++) {
    const a = rand() * Math.PI * 2, d = 0.22 + Math.sqrt(rand()) * 0.62;
    const x = isl.center.x + Math.cos(a) * isl.rx * d, y = isl.center.y + Math.sin(a) * isl.ry * d;
    const ox = x - isl.center.x, oy = y - isl.center.y;
    if (ox * dx + oy * dy > 0 && Math.abs(oy * dx - ox * dy) < 130) continue;      // lối từ bến
    if (out.some((p) => Math.hypot(p.x - x, (p.y - y) * 1.4) < 135)) continue;
    if (Math.hypot(x - landing.x, (y - landing.y) * 0.8) < 250) continue;          // thoáng quanh lái đò
    const k = rand(), type = k < isl.mix[0] ? 'deadtree' : k < isl.mix[1] ? 'stump' : 'rock';
    out.push({ type, x, y, solid: type === 'deadtree' ? 16 : 24, light: 0, skin: isl.skins?.[type] });
  }
  const clear = out.filter((p) => !inMarket(isl, p.x, p.y));
  out.length = 0;
  out.push(...clear);
  out.push({ type: 'lantern', ...shore(isl, 0.78, 0, 90), solid: 10, light: 210 });
  out.push({ type: 'ferryman', ...shore(isl, 0.78, 10, -95), solid: 18, light: 0 });
  for (const [b, type, label, goods] of [[baitSpot(isl), 'baitman', 'Bán Mồi', 'bait'], [buyerSpot(isl), 'buyer', 'Thu Mua', 'fish'], [rodSpot(isl), 'rodman', 'Bán Cần', 'rod']]) {
    out.push({ type: 'baitstall', x: b.x, y: b.y - 45, solid: 34, light: 0, label, goods });
    for (const side of [-1, 1]) out.push({ type: 'post', x: b.x + side * 76, y: b.y - 45, solid: 14, light: 0 });   // chỉ để chặn đi xuyên chân sạp
    out.push({ type, x: b.x, y: b.y, solid: 18, light: 0 });
  }
  return out;
}
