// Chọn chỗ đặt TRẠI LỬA: 4 trại mỗi vùng, ngoài vòng nhà thú, sân boss, cổng, nước, đường. In ra mảng LUA_TRAI để dán vào game.js.
// Dùng (ở gốc repo): node tools/tinh_lua_trai.js      (chạy lại khi đổi dan.json / bản đồ)
const T = require('./kiem_thu_node.js');
T.SOL.length = 0;   // bỏ qua cây / đá trang trí (game tự dọn quanh trại), chỉ còn địa hình + tường + tế đàn + cổng
const { blocked, mid, TILE, roadDist, HALF, GATES, RIVER_W } = T;
const SHORE = [T.shoreR, T.shoreR2, T.shoreR3, T.shoreR4, T.shoreR5, T.shoreR6];
const VUNG = ['dong-co', 'rung-ram-luoi', 'dam-lay-luoi', 'sa-mac-luoi', 'nui-tuyet-luoi', 'nui-lua-luoi'];
const DAN = VUNG.flatMap(v => require('../assets/thu-game/' + v + '/dan.json').dan);
const TRAIL = [null, T.trailDist, T.trailDist2, T.trailDist3, T.trailDist4, T.trailDist5];
const SAN = [null, T.TEDAN, T.TEDAN2, T.TEDAN3, T.TEDAN4, T.TEDAN5];
const R_TRAI = 320;   // px: vùng phải thoáng quanh tâm trại
const thoang = (x, y) => { for (let r = 0; r <= R_TRAI; r += 46) for (let i = 0; i < 24; i++) { const a = i * Math.PI / 12; const px = x + Math.cos(a) * r, py = y + Math.sin(a) * r; if (blocked(px, py) || T.inWater(px, py)) return false; } return true; };
const ketQua = [];
for (let z = 0; z < 6; z++) {
  const ds = [];
  for (let tx = -445; tx <= 445; tx += 1) for (let ty = -445; ty <= 445; ty += 1) {
    const d = Math.hypot(tx, ty);
    if (z === 0 ? (Math.max(Math.abs(tx), Math.abs(ty)) < HALF + 6 || d > SHORE[0](tx, ty) - 5) : (d < SHORE[z - 1](tx, ty) + RIVER_W + 5 || d > SHORE[z](tx, ty) - 5)) continue;
    const rd = roadDist(tx, ty); if (rd < 5) continue;
    if (TRAIL[z] && TRAIL[z](tx, ty) < 5) continue;
    const x = mid + tx * TILE, y = mid + ty * TILE;
    const du = Math.min(...DAN.map(n => Math.hypot(n.x - x, n.y - y) - n.r_px));
    if (du < 300) continue;
    if (SAN[z] && SAN[z].some(a => Math.hypot(tx - a.tx, ty - a.ty) < 24)) continue;
    if (GATES.some(g => Math.hypot(g.x - x, g.y - y) < 640)) continue;
    ds.push({ tx, ty, x, y, rd, du });
  }
  // mỗi góc phần tư 1 trại (BĐ, BT, NĐ, NT): gần đường nhất
  for (const [sx, sy] of [[1, -1], [-1, -1], [1, 1], [-1, 1]]) {
    const q = ds.filter(c => c.tx * sx > 0 && c.ty * sy > 0).sort((a, b) => a.rd - b.rd);
    const c = q.find(c => thoang(c.x, c.y));
    if (c) ketQua.push([z, c.tx, c.ty, Math.round(c.du)]); else console.log('vùng', z, 'góc', sx, sy, 'KHÔNG có chỗ', q.length);
  }
}
console.log('số trại', ketQua.length);
console.log(JSON.stringify(ketQua.map(k => [k[0], k[1], k[2]])));
console.log('khoảng hở tới vòng nhà gần nhất (px):', Math.min(...ketQua.map(k => k[3])));
