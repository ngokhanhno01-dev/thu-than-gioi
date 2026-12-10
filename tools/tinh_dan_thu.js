// Bước 2a: tính vị trí đàn thú (vòng nhà chung + chỗ đứng từng con) ra assets/thu-game/<vùng>/dan.json. Không đụng game.
// Dùng (ở gốc repo): node tools/tinh_dan_thu.js [vùng]   tính + ghi JSON (cùng hạt giống => cùng kết quả)
//                    node tools/tinh_dan_thu.js --kiem   chỉ kiểm file JSON đang có
// Đơn vị: tx, ty = ô tính từ tâm map (ty âm = Bắc); x, y, r_px = px thế giới.
const fs = require('fs'), path = require('path');
const T = require('./kiem_thu_node.js');
const { blocked, roadDist, shoreR, shoreR2, shoreR3, RIVER_W, TEDAN, TEDAN2, onDock, PONDS, HALF, TILE, mid } = T;

// rMin/rMax (ô, tính từ tâm map) = dải bán kính để chọn tâm vòng. kieu 'rung' = dải rừng giữa 2 con sông ranh giới, có tế đàn + sân boss.
const VUNG = {
  'dong-co': { seed: 20261210, rTrong: 40, rMin: 40, rMax: 89, bfsR: 92, loai: ['naisungxanh', 'cuubong', 'slime'], danMoiLoai: 3 },
  // Rừng Rậm (2a, 11/12/2026): dải rừng chỉ rộng ~28 ô (r ~92-121), nên vòng nhà NHỎ hơn Đồng Cỏ, vật cản dày hơn (nền ~5-8%).
  'rung-ram': { seed: 20261211, kieu: 'rung', thuMuc: 'rung-ram-luoi', rMin: 92, rMax: 122, bfsR: 126, loai: ['heorung', 'raptor', 'soixam', 'baoden'], danMoiLoai: 3,
    soCon: { heorung: [10, 10], raptor: [7, 8], soixam: [7, 8], baoden: [7, 8] }, canToiDa: 0.12, cachDan: 0, gapVong: 2, cachCungLoai: 55, cachTedan: 20, leSong: 0.8 },
  // Đầm Lầy (2a, 11/12/2026): dải r ~126-156 giữa sông rừng/đầm (shoreR2 + RIVER_W) và sông đầm/sa mạc (shoreR3). Hồ nước đục + vũng độc đã nằm trong blocked() nên chỉ cần dò vật cản; bến gỗ (DOCKS) không đặt thú lên.
  'dam-lay': { seed: 20261212, kieu: 'rung', dam: true, thuMuc: 'dam-lay-luoi', rMin: 126, rMax: 156, bfsR: 160, loai: ['cockhonglo', 'ruada', 'slimedoc', 'chuongchuong', 'hoaanthit'], danMoiLoai: 3,
    soCon: { cockhonglo: [7, 8], ruada: [7, 8], slimedoc: [7, 8], chuongchuong: [7, 8], hoaanthit: [7, 8] }, ganDuong: 12, thuGan: 300, canToiDa: 0.2, cachDan: 0, gapVong: 2, cachCungLoai: 55, cachTedan: 20, leSong: 0.8 },
};
const R_NHA = { cockhonglo: 600, ruada: 600, slimedoc: 560, chuongchuong: 580, hoaanthit: 560, naisungxanh: 800, cuubong: 750, slime: 700, heorung: 640, raptor: 600, soixam: 620, baoden: 580 };   // bán kính vòng nhà (px). Người dùng chốt 10/12/2026: nhà RỘNG để tạo áp lực khi bị đuổi
const CACH_DAN = 35, CACH_CUNG_LOAI = 60, CACH_DUONG = 3;   // ô. Đường tính tới MÉP vòng; 2 mức kia tính tâm - tâm
const CAN_TOI_DA = 0.05;    // tỉ lệ điểm bị chặn cho phép trong vòng (cây, đá lẻ); biển + tường thì 0; ao hồ ĐƯỢC phủ (sau này đi được dưới nước), không tính vào tỉ lệ

const px = t => mid + t * TILE;
const rng = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t ^= t + Math.imul(t ^ t >>> 7, 61 | t); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const goc = (tx, ty) => (ty < 0 ? 'B' : 'N') + (tx < 0 ? 'T' : 'Đ');   // BĐ, BT, NĐ, NT
// chỗ đứng được: giống thu.js, dò 3 điểm chân
const matAo = (x, y) => PONDS.some(([ax, ay, rx, ry]) => (((x - mid) / TILE - ax) / rx) ** 2 + (((y - mid) / TILE - ay) / ry) ** 2 < 0.78);
const dungDuoc = (x, y, cao) => { const r = Math.max(6, cao * 0.18); return [x, x - r, x + r].every(a => !blocked(a, y) && !matAo(a, y) && !(onDock && onDock(a, y))); };   // chỗ đứng ban đầu luôn trên cạn

// lý do vòng (tâm tx,ty bán kính R ô) không hợp lệ, null = hợp lệ
function loiVong(tx, ty, R, V) {
  if (V.kieu === 'rung') return loiVongRung(tx, ty, R, V);
  if (Math.hypot(tx, ty) - R < V.rTrong) return 'lấn vào trong vành';
  if (Math.max(Math.abs(tx), Math.abs(ty)) - R < HALF + 2) return 'sát tường';
  for (let i = 0; i < 72; i++) {
    const a = i * Math.PI / 36, ex = tx + Math.cos(a) * R, ey = ty + Math.sin(a) * R;
    if (Math.hypot(ex, ey) > shoreR(ex, ey) - 2.4) return 'chạm bờ biển';
    if (roadDist(ex, ey) < CACH_DUONG) return 'gần đường';
  }
  if (roadDist(tx, ty) < CACH_DUONG + R - 0.5) return 'gần đường';
  if (tiLeChan(tx, ty, R) > CAN_TOI_DA) return 'nhiều vật cản';
  return null;
}
// Rừng Rậm: vòng phải nằm gọn giữa 2 sông ranh giới (trong +RIVER_W, ngoài shoreR2), cách đường >= CACH_DUONG, cách sân tế đàn >= cachTedan. Lối mòn tới tế đàn phủ gần hết mọi góc nên KHÔNG tránh.
const duong = (V, x, y) => roadDist(x, y);   // 'đường đi' = 4 đường chính (lối mòn tế đàn phủ kín dải đầm nên không tính, đã thử: không còn chỗ nào)
let boQuaGan = false;   // tinh(): sau nhiều lần thử không còn chỗ gần đường thì mới cho đặt xa đường
function loiVongRung(tx, ty, R, V) {
  for (let i = 0; i < 72; i++) {
    const a = i * Math.PI / 36, ex = tx + Math.cos(a) * R, ey = ty + Math.sin(a) * R, d = Math.hypot(ex, ey);
    if (d < (V.dam ? shoreR2(ex, ey) : shoreR(ex, ey)) + RIVER_W + V.leSong) return 'chạm sông trong';
    if (d > (V.dam ? shoreR3(ex, ey) : shoreR2(ex, ey)) - V.leSong) return 'chạm sông ngoài';
    if (duong(V, ex, ey) < CACH_DUONG) return 'gần đường';
  }
  if (duong(V, tx, ty) < CACH_DUONG + R - 0.5) return 'gần đường';
  if (V.ganDuong && !boQuaGan && duong(V, tx, ty) - R > V.ganDuong) return 'xa đường (> ' + V.ganDuong + ' ô)';   // cho người chơi dễ thấy thú: mép vòng cách đường 3 - V.ganDuong ô
  for (const a of (V.dam ? TEDAN2 : TEDAN)) {
    const ax = (a.arena.x - mid) / TILE, ay = (a.arena.y - mid) / TILE, ar = a.arena.r / TILE;
    if (Math.hypot(tx - ax, ty - ay) - R - ar < V.cachTedan) return 'gần tế đàn ' + a.id;
  }
  if (tiLeChan(tx, ty, R) > V.canToiDa) return 'nhiều vật cản';
  return null;
}
const trongAo = (x, y) => PONDS.some(([ax, ay, rx, ry]) => ((x - ax) / rx) ** 2 + ((y - ay) / ry) ** 2 < 1);
function tiLeChan(tx, ty, R) {
  let n = 0, c = 0;
  for (let dy = -R; dy <= R; dy += 0.25) for (let dx = -R; dx <= R; dx += 0.25)
    if (dx * dx + dy * dy <= R * R && !trongAo(tx + dx, ty + dy)) { n++; if (blocked(px(tx + dx), px(ty + dy))) c++; }
  return c / n;
}

function tinh(ten) {
  const V = VUNG[ten], rand = rng(V.seed), LOAI = T.THU.LOAI;
  const ds = [];
  for (let k = 0; k < V.danMoiLoai; k++) for (const id of V.loai) ds.push(id);
  for (let lan = 0; lan < 600; lan++) {
    const dan = [], dem = {};
    const toiDa = Math.ceil(ds.length / 4);
    for (const id of ds) {
      const R = R_NHA[id] / TILE;
      for (let thu = 0; thu < 400; thu++) {
        boQuaGan = thu >= (V.thuGan || 400);
        const a = rand() * Math.PI * 2, d = V.rMin + R + rand() * (V.rMax - V.rMin - 2 * R);
        const tx = Math.round(Math.cos(a) * d * 2) / 2, ty = Math.round(Math.sin(a) * d * 2) / 2, g = goc(tx, ty);
        if ((dem[g] || 0) >= toiDa) continue;
        if (dan.some(o => Math.hypot(o.tx - tx, o.ty - ty) < Math.max(o.loai === id ? (V.cachCungLoai || CACH_CUNG_LOAI) : (V.cachDan === undefined ? CACH_DAN : V.cachDan), R + o.R + (V.gapVong || 0)))) continue;
        if (loiVong(tx, ty, R, V)) continue;
        dan.push({ loai: id, goc: g, tx, ty, R }); dem[g] = (dem[g] || 0) + 1; break;
      }
    }
    if (dan.length !== ds.length || Object.keys(dem).length !== 4 || Math.min(...Object.values(dem)) < Math.floor(ds.length / 4)) continue;   // chia đều 4 góc
    // chỗ đứng từng con: trong 80% bán kính, không chồng nhau
    let du = true;
    for (const o of dan) {
      const cao = LOAI[o.loai].cao, sc = V.soCon ? V.soCon[o.loai] : [4, 5], so = sc[0] + (rand() < 0.5 ? sc[1] - sc[0] : 0), con = [];
      for (let thu = 0; thu < 2000 && con.length < so; thu++) {
        const a = rand() * Math.PI * 2, d = Math.sqrt(rand()) * o.R * TILE * 0.8;
        const x = Math.round(px(o.tx) + Math.cos(a) * d), y = Math.round(px(o.ty) + Math.sin(a) * d);
        if (dungDuoc(x, y, cao) && con.every(c => Math.hypot(c.x - x, c.y - y) >= cao * 3)) con.push({ x, y });
      }
      if (con.length < so) du = false;
      o.con = con;
    }
    if (!du) continue;
    return { vung: ten, seed: V.seed, dan: dan.map((o, i) => ({ id: `${ten}-${i + 1}`, loai: o.loai, goc: o.goc, tx: o.tx, ty: o.ty, x: px(o.tx), y: px(o.ty), r_px: Math.round(o.R * TILE), con: o.con })) };
  }
  throw new Error('không tìm được cách rải thoả hết điều kiện');
}

function kiem(J) {
  const V = VUNG[J.vung], LOAI = T.THU.LOAI, loi = [];
  boQuaGan = true;   // kiểm: xa đường không phải lỗi, chỉ đếm số đàn gần đường (in ở cuối)
  // loang từ cổng Đông (bước 32 px) để chắc mọi con đều đi tới được
  const B = 32, thay = new Set(), q = [[Math.round(px(HALF + 6) / B), Math.round(px(0) / B)]];
  thay.add(q[0] + '');
  for (let i = 0; i < q.length; i++) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const n = [q[i][0] + dx, q[i][1] + dy], x = n[0] * B, y = n[1] * B;
    if (thay.has(n + '') || Math.hypot(x - mid, y - mid) > V.bfsR * TILE || blocked(x, y)) continue;
    thay.add(n + ''); q.push(n);
  }
  const toiDuoc = (x, y) => [0, 1, -1].some(i => [0, 1, -1].some(j => thay.has([Math.round(x / B) + i, Math.round(y / B) + j] + '')));
  const goc4 = {};
  J.dan.forEach((o, i) => {
    const R = o.r_px / TILE, e = loiVong(o.tx, o.ty, R, V), cao = LOAI[o.loai].cao;
    if (e) loi.push(`${o.id}: ${e}`);
    goc4[o.goc] = (goc4[o.goc] || 0) + 1;
    const sc = V.soCon ? V.soCon[o.loai] : [4, 5];
    if (o.con.length < sc[0] || o.con.length > sc[1]) loi.push(`${o.id}: ${o.con.length} con`);
    for (const c of o.con) {
      if (!dungDuoc(c.x, c.y, cao)) loi.push(`${o.id}: con ở chỗ bị chặn`);
      if (Math.hypot(c.x - o.x, c.y - o.y) > o.r_px) loi.push(`${o.id}: con ngoài vòng`);
      if (!toiDuoc(c.x, c.y)) loi.push(`${o.id}: con không đi tới được`);
    }
    for (const p of J.dan.slice(i + 1)) {
      const d = Math.hypot(o.tx - p.tx, o.ty - p.ty);
      if (d < (o.loai === p.loai ? (V.cachCungLoai || CACH_CUNG_LOAI) : (V.cachDan === undefined ? CACH_DAN : V.cachDan)) || d * TILE < o.r_px + p.r_px) loi.push(`${o.id} - ${p.id}: gần nhau (${d.toFixed(1)} ô)`);
    }
    console.log(o.id, o.loai.padEnd(12), o.goc, `ô (${o.tx}, ${o.ty})`, `r ${o.r_px}px`, `${o.con.length} con`, `chặn ${(tiLeChan(o.tx, o.ty, R) * 100).toFixed(1)}%`);
  });
  for (const id of V.loai) if (J.dan.filter(o => o.loai === id).length !== V.danMoiLoai) loi.push(`${id}: sai số đàn`);
  if (Object.keys(goc4).length !== 4) loi.push('không đủ 4 góc');
  if (V.ganDuong) console.log('đàn gần đường (mép vòng cách đường <= ' + V.ganDuong + ' ô):', J.dan.filter(o => roadDist(o.tx, o.ty) - o.r_px / TILE <= V.ganDuong).length + '/' + J.dan.length);
  console.log('góc', JSON.stringify(goc4), '| tổng con', J.dan.reduce((s, o) => s + o.con.length, 0));
  console.log(loi.length ? 'LỖI:\n' + loi.join('\n') : 'ĐẠT, 0 lỗi');
  if (loi.length) process.exitCode = 1;
}

const chon = process.argv.slice(2).filter(a => VUNG[a]);   // node tools/tinh_dan_thu.js rung-ram [--kiem]; không nêu tên vùng = làm hết
for (const ten of chon.length ? chon : Object.keys(VUNG)) {
  const f = path.join(__dirname, '..', 'assets', 'thu-game', VUNG[ten].thuMuc || ten, 'dan.json');
  if (!process.argv.includes('--kiem')) { fs.writeFileSync(f, JSON.stringify(tinh(ten)) + '\n'); console.log('đã ghi', path.relative('.', f)); }
  kiem(JSON.parse(fs.readFileSync(f, 'utf8')));
}
