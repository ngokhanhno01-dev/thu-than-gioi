// Kiểm thử map KHÔNG CẦN TRÌNH DUYỆT: chạy game.js trong Node với môi trường giả, lấy hàm blocked(), SOL, TEDAN... để dò va chạm/đường đi.
// Dùng: node tools/kiem_thu_node.js            (chạy các bài kiểm tra mặc định, in kết quả)
//       node tools/kiem_thu_node.js --map out.ppm   (xuất ảnh bản đồ toàn thế giới màu theo loại nền + ô bị chặn)
// Cách hoạt động: chèn dòng `globalThis.__T = {...}` trước dòng addEventListener('resize') của game.js rồi chạy trong vm. Ảnh không nạp (Image giả), nên chỉ chạy phần dựng map/vật/va chạm (đồng bộ).
const fs = require('fs'), vm = require('vm'), path = require('path');
const src0 = fs.readFileSync(path.join(__dirname, '..', 'game.js'), 'utf8');
const marker = "addEventListener('resize'";
if (!src0.includes(marker)) throw new Error('không thấy điểm chèn');
const EXPORTS = ['GATES', 'gateBlocked', 'SHORE', 'blocked', 'SOL', 'D', 'TEDAN', 'TEDAN2', 'map', 'V', 'COLS', 'TILE', 'WORLD', 'mid', 'roadDist', 'shoreR', 'shoreR2', 'shoreR3', 'trailDist', 'trailDist2', 'swWet', 'POOLS', 'EYEB', 'HALF', 'DOCKS', 'onDock', 'FLATZ', 'RIVER_W', 'FORD_HALF', 'LAKE_T', 'lakeN', 'altar2Blocked', 'R7', 'TED2_SC', 'altar1Blocked', 'R5', 'TEDAN_SC', 'R8', 'R9', 'TED3_SC', 'altar3Blocked', 'TEDAN3', 'OASES', 'oasisQ', 'shoreR4', 'trailDist3', 'DS', 'dfx', 'spawnDesert', 'TEDAN4', 'shoreR5', 'trailDist4', 'R_SNOW', 'R10', 'ARENA4_R', 'R11', 'TED4_SC', 'altar4Blocked', 'TEDAN5', 'shoreR6', 'trailDist5', 'R_LAVA', 'lavaWet', 'lavaBlocked', 'ARENA5_R', 'TED5_SC', 'R12', 'LAVA_GLOW', 'R13', 'altar5Blocked', 'MOUNTS', 'PONDS', 'inWater'];
const inject = 'globalThis.__T = {' + EXPORTS.map(n => `get ${n}() { try { return ${n}; } catch (e) { return undefined; } }`).join(', ') + '};\n  ';
const src = src0.replace(marker, inject + marker);
const fake = () => new Proxy(function () {}, { get: (t, k) => k === Symbol.toPrimitive ? () => 0 : fake(), set: () => true, apply: () => fake() });
const cv = { width: 0, height: 0, getContext: () => fake(), addEventListener() {}, style: {} };
const sb = {
  console, Math, Date, Promise, Uint8Array, Uint8ClampedArray, Float32Array, Map, Set, Array, Object, JSON, Number, String, Symbol, Error, isNaN, parseInt, parseFloat,
  document: { getElementById: () => cv, createElement: () => ({ ...cv, getContext: () => fake() }), body: { insertAdjacentHTML() {} }, addEventListener() {} },
  location: { search: '?dbg' }, innerWidth: 1280, innerHeight: 720, devicePixelRatio: 1, performance: { now: () => 0 },
  Image: class { set src(v) {} }, fetch: () => new Promise(() => {}), requestAnimationFrame() {}, addEventListener() {}, setTimeout, clearTimeout, setInterval() {}, navigator: { maxTouchPoints: 0 },
  NV: { Rig: class {}, CFG: { danhGiay: 0.6 } },        // nhanvat.js không chạy trong Node: giả CFG đủ cho game.js
};
sb.window = sb; sb.globalThis = sb;
vm.createContext(sb);
const t0 = Date.now();
vm.runInContext(src, sb, { filename: 'game.js' });
const T = sb.__T;
// B0.6: chạy thêm thu.js (thú vùng) trong cùng môi trường, xuất BEASTS (danh sách thú sống) + THU (spawn, update, LOAI...) để dò
vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'thu.js'), 'utf8'), sb, { filename: 'thu.js' });
Object.defineProperty(T, 'BEASTS', { get: () => sb.THU && sb.THU.beasts, enumerable: true });
Object.defineProperty(T, 'THU', { get: () => sb.THU, enumerable: true });
console.log('dựng map + vật xong trong', Date.now() - t0, 'ms; SOL =', T.SOL.length, '; D =', T.D.length);
module.exports = T;

if (require.main === module) {
  const { blocked, mid, TILE } = T;
  const arg = process.argv.indexOf('--map');
  if (arg > 0) {                         // xuất ảnh ppm: mỗi pixel = 1 ô, màu theo loại nền; đỏ = bị chặn
    const N = T.COLS, V = T.V, step = 1, out = Buffer.alloc(N * N * 3);
    const col = [[110, 150, 80], [150, 120, 80], [150, 150, 150], [40, 90, 170], [60, 110, 50], [120, 85, 55], [100, 130, 110], [70, 55, 40], [75, 80, 45], [50, 85, 80], [140, 50, 170], [140, 220, 40], [220, 190, 110], [170, 90, 60], [150, 130, 120], [40, 170, 200], [235, 240, 250], [90, 90, 100], [120, 190, 240], [130, 60, 45], [70, 65, 70], [255, 140, 20]];
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
      let k = T.map[r * V + c], rgb = col[k] || [255, 0, 255];
      if (blocked(mid + (c - N / 2 + 0.5) * TILE, mid + (r - N / 2 + 0.5) * TILE)) rgb = [rgb[0] * 0.4 + 150, rgb[1] * 0.3, rgb[2] * 0.3];
      out.set(rgb, (r * N + c) * 3);
    }
    fs.writeFileSync(process.argv[arg + 1], Buffer.concat([Buffer.from(`P6 ${N} ${N} 255\n`), out]));
    console.log('đã ghi', process.argv[arg + 1]);
  }
}
