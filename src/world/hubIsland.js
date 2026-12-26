// Dữ liệu Đảo Chính (Hub / Safe Zone). Chỉ là DỮ LIỆU + hình học, không vẽ.
// Thêm đảo mới (vùng cày, PvP) = tạo file tương tự rồi đưa vào createWorld().

import { FOREST, SWAMP, GREYSTONE, STUMPS, islandProps } from './islands.js';

const W = 3200, H = 2200;
const C = { x: W / 2, y: H / 2 };
const RX = 1250, RY = 900;            // đảo rộng hơn cao, hợp màn hình ngang

/** Hệ số mép đảo theo góc: tạo bờ biển lồi lõm tự nhiên. */
export function coastFactor(a) {
  return 1 + 0.045 * Math.sin(3 * a + 1.3) + 0.028 * Math.sin(7 * a + 0.4) + 0.012 * Math.sin(17 * a);
}

const HUB_SHAPE = { center: C, rx: RX, ry: RY };

/** Điểm trên bờ biển của một đảo (mặc định đảo chính); scale < 1 lùi vào trong, > 1 nhô ra biển. */
export function coastPoint(a, scale = 1, land = HUB_SHAPE) {
  const f = coastFactor(a + (land.turn ?? 0)) * scale;
  return { x: land.center.x + Math.cos(a) * land.rx * f, y: land.center.y + Math.sin(a) * land.ry * f };
}

/** Đảo chính và mọi đảo ngoài khơi của bản đồ. */
export const landsOf = (map) => [map, ...(map.islands ?? [])];

/** (x,y) có nằm trong đảo `land` không; margin (px) > 0 nới ra ngoài, < 0 thu vào trong. */
function inside(land, x, y, margin) {
  const dx = (x - land.center.x) / land.rx, dy = (y - land.center.y) / land.ry;
  return Math.hypot(dx, dy) <= coastFactor(Math.atan2(dy, dx) + (land.turn ?? 0)) + margin / Math.min(land.rx, land.ry);
}

// Đường mòn: từ rìa trận pháp ra tới bến ở bờ biển, hơi uốn lượn.
function makePath(id, angle) {
  const from = { x: C.x + Math.cos(angle) * 190, y: C.y + Math.sin(angle) * 190 };
  const to = coastPoint(angle, 0.97);
  const nx = -Math.sin(angle), ny = Math.cos(angle);
  const points = [];
  for (let i = 0; i <= 8; i++) {
    const t = i / 8;
    const wobble = Math.sin(t * Math.PI * 2) * 34;   // = 0 ở hai đầu
    points.push({ x: from.x + (to.x - from.x) * t + nx * wobble, y: from.y + (to.y - from.y) * t + ny * wobble });
  }
  return { id, angle, points, width: 96 };
}

// Bến gỗ cuối mỗi đường: chỗ đi bộ được nhô ra biển, sau này làm cổng sang đảo khác.
function makeDock(path) {
  const end = coastPoint(path.angle, 0.97), tip = coastPoint(path.angle, 1.12);
  return { id: path.id, from: end, to: tip, width: 92, destination: null /* id đảo đích – làm sau */ };
}

const paths = [
  makePath('east', 0),
  makePath('south', Math.PI / 2),
  makePath('west', Math.PI),
  makePath('north', -Math.PI / 2),
];

// Bãi đất trống chừa cho NPC / chợ / công trình. Chưa có vật cản nào bên trong.
const plots = [
  { id: 'market', label: 'Đất dựng Chợ',       x: C.x - 720, y: C.y - 470, w: 440, h: 270 },
  { id: 'npc',    label: 'Đất cho NPC',        x: C.x + 280, y: C.y - 470, w: 440, h: 270 },
  { id: 'craft',  label: 'Đất dựng Xưởng',     x: C.x - 720, y: C.y + 200, w: 440, h: 270 },
  { id: 'guild',  label: 'Đất Công trình',     x: C.x + 280, y: C.y + 200, w: 440, h: 270 },
];

// Vật trang trí (KHÔNG khai thác được). solid = bán kính va chạm, light = bán kính sáng ban đêm.
const props = [];
for (let i = 0; i < 8; i++) {                       // 8 trụ đá cổ quanh trận pháp, né 4 lối ra
  const a = Math.PI / 8 + (i * Math.PI) / 4;
  props.push({ type: 'stone', x: C.x + Math.cos(a) * 200, y: C.y + Math.sin(a) * 200, solid: 18, light: 0 });
}
for (const p of paths) {                            // đèn lồng dọc đường
  const nx = -Math.sin(p.angle), ny = Math.cos(p.angle);
  [3, 6].forEach((idx, k) => {
    const side = k % 2 ? -1 : 1, q = p.points[idx];
    props.push({ type: 'lantern', x: q.x + nx * 78 * side, y: q.y + ny * 78 * side, solid: 10, light: 170 });
  });
}
for (const plot of plots) {
  props.push({ type: 'sign', x: plot.x + plot.w / 2, y: plot.y + plot.h / 2, solid: 14, light: 0, label: plot.label });
}

for (const p of paths) {                            // lái đò đứng đầu mỗi cảng
  const q = coastPoint(p.angle, 0.9);
  props.push({ type: 'ferryman', x: q.x - Math.sin(p.angle) * 80, y: q.y + Math.cos(p.angle) * 80, solid: 18, light: 0 });
}

const ring = (r, a) => ({ x: C.x + Math.cos(a) * r, y: C.y + Math.sin(a) * r });
const along = (i, from, to) => [paths[i].points[from], paths[i].points[to]];

// Lộ trình tuần tra: danh sách điểm, lính đi vòng lặp.
const patrols = [
  { id: 'g1', route: Array.from({ length: 8 }, (_, i) => ring(265, (i * Math.PI) / 4)) },
  { id: 'g2', route: along(0, 1, 7) },   // đường Đông
  { id: 'g3', route: along(2, 7, 1) },   // đường Tây
  { id: 'g4', route: along(3, 1, 7) },   // đường Bắc
  { id: 'g5', route: along(1, 7, 1) },   // đường Nam
];

// Đảo ngoài khơi: bến và vật thể gộp chung danh sách của bản đồ để đi bộ, va chạm, neo thuyền dùng một luật.
function islandDock(isl) {
  const at = (s) => coastPoint(isl.dockAngle, s, isl);
  const reach = isl.dockAngle > 0 ? 1.27 : 1.16;     // bến quay xuống nam phải dài hơn vì vách đá che mất một đoạn
  return { id: isl.id, island: isl.id, from: at(0.95), to: at(reach), width: 92, destination: null };
}
const islands = [FOREST, SWAMP, GREYSTONE, STUMPS];
for (const isl of islands) props.push(...islandProps(isl));

export const HUB_ISLAND = {
  islands,
  id: 'hub',
  name: 'Đảo Khởi Nguyên',
  width: W, height: H, center: C, rx: RX, ry: RY,
  rules: { safeZone: true, combat: false, resources: false },
  spawn: { x: C.x, y: C.y, radius: 140, light: 380 },
  paths,
  docks: [...paths.map(makeDock), ...islands.map(islandDock)],
  plots,
  props,
  patrols,
};

function distToSegment(px, py, a, b) {
  const dx = b.x - a.x, dy = b.y - a.y;
  const t = Math.max(0, Math.min(1, ((px - a.x) * dx + (py - a.y) * dy) / (dx * dx + dy * dy || 1)));
  return Math.hypot(px - a.x - dx * t, py - a.y - dy * t);
}

/** Vị trí (x,y) với bán kính r có đứng được không (đất liền hoặc bến, không đụng vật cản). */
export function isWalkable(map, x, y, r) {
  const onLand = landsOf(map).some((l) => inside(l, x, y, -(r + 14)));
  const onDock = !onLand && map.docks.some((d) => distToSegment(x, y, d.from, d.to) <= d.width / 2 - r);
  if (!onLand && !onDock) return false;
  return !map.props.some((p) => p.solid && Math.hypot(x - p.x, y - p.y) < p.solid + r);
}

export const SEA = 4600;                             // biển rộng thêm bấy nhiêu mỗi phía ngoài đảo chính

/** Thuyền có nổi được ở (x,y) không: ngoài bờ, né vách đá, bến và trong giới hạn biển. */
export function isSailable(map, x, y) {
  if (x < -SEA || y < -SEA || x > map.width + SEA || y > map.height + SEA) return false;
  const land = (px, py) => landsOf(map).some((l) => inside(l, px, py, 65));
  return !land(x, y) && !land(x, y - 45) && !map.docks.some((d) => distToSegment(x, y, d.from, d.to) < d.width / 2 + 48);
}

/** Khoảng cách (px, xấp xỉ) tới bờ gần nhất: âm = trong đảo, dương = ngoài biển. */
export function coastDistance(map, x, y) {
  let best = Infinity;
  for (const l of landsOf(map)) {
    const dx = (x - l.center.x) / l.rx, dy = (y - l.center.y) / l.ry;
    const a = Math.atan2(dy, dx);
    best = Math.min(best, (Math.hypot(dx, dy) - coastFactor(a + (l.turn ?? 0))) * Math.hypot(l.rx * Math.cos(a), l.ry * Math.sin(a)));
  }
  return best;
}

export const CLIFF = 52;                             // vách đá phía nam thò xuống dưới mép bờ bấy nhiêu

/** Chỗ người bơi được: mặt nước thật sự, đã ra khỏi mép bờ, chân vách và sàn bến. */
export function isOpenWater(map, x, y) {
  if (x < -SEA || y < -SEA || x > map.width + SEA || y > map.height + SEA) return false;
  return coastDistance(map, x, y) > 6 && coastDistance(map, x, y - CLIFF) > 6
    && !map.docks.some((d) => distToSegment(x, y, d.from, d.to) < d.width / 2);
}
