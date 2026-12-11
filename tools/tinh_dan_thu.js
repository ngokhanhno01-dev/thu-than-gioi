// Bước 2a: tính vị trí đàn thú (vòng nhà chung + chỗ đứng từng con) ra assets/thu-game/<vùng>/dan.json. Không đụng game.
// Dùng (ở gốc repo): node tools/tinh_dan_thu.js [vùng]   tính + ghi JSON (cùng hạt giống => cùng kết quả)
//                    node tools/tinh_dan_thu.js --kiem   chỉ kiểm file JSON đang có
// Đơn vị: tx, ty = ô tính từ tâm map (ty âm = Bắc); x, y, r_px = px thế giới.
const fs = require('fs'), path = require('path');
const T = require('./kiem_thu_node.js');
const { blocked, roadDist, shoreR, shoreR2, shoreR3, shoreR4, shoreR5, shoreR6, TEDAN5, RIVER_W, TEDAN, TEDAN2, TEDAN3, TEDAN4, OASES, oasisQ, onDock, PONDS, HALF, TILE, mid } = T;
// Sa Mạc: tế đàn chỉ có tx, ty (ô); sân tròn r 8,8 ô, tâm = (tx, ty - 3,4) (xem `awayAltar3` trong game.js). Đổi sang dạng `arena` px như TEDAN / TEDAN2 để dùng chung luật khoảng cách.
const ARENA3_R = 8.8, ARENAS3 = (TEDAN3 || []).map(a => ({ id: a.id, arena: { x: mid + a.tx * TILE, y: mid + (a.ty - 3.4) * TILE, r: ARENA3_R * TILE } }));

// Núi Tuyết: sân tròn r 8,8 ô, tâm = (tx, ty - 3,2) (game.js: a.arena = {y: a.y - 3.2 * TILE}). TEDAN4 id 13-16 ở (+-149, +-149).
const ARENA4_R = 8.8, ARENAS4 = (TEDAN4 || []).map(a => ({ id: a.id, arena: { x: mid + a.tx * TILE, y: mid + (a.ty - 3.2) * TILE, r: ARENA4_R * TILE } }));

// Núi Lửa: sân r 8,8 ô, tâm (tx, ty - 3,2); TEDAN5 id 17-20 ở (+-174, +-174).
const ARENAS5 = (TEDAN5 || []).map(a => ({ id: a.id, arena: { x: mid + a.tx * TILE, y: mid + (a.ty - 3.2) * TILE, r: 8.8 * TILE } }));

// rMin/rMax (ô, tính từ tâm map) = dải bán kính để chọn tâm vòng. kieu 'rung' = dải rừng giữa 2 con sông ranh giới, có tế đàn + sân boss.
const VUNG = {
  'dong-co': { seed: 20261210, rTrong: 40, rMin: 40, rMax: 89, bfsR: 92, loai: ['naisungxanh', 'cuubong', 'slime'], danMoiLoai: 3, deu: true, lechGoc: 5, heNha: +(process.env.HE_DONG_CO || 1.2), cachDan: 0 },
  // Rừng Rậm (2a, 11/12/2026): dải rừng chỉ rộng ~28 ô (r ~92-121), nên vòng nhà NHỎ hơn Đồng Cỏ, vật cản dày hơn (nền ~5-8%).
  'rung-ram': { seed: 20261211, kieu: 'rung', thuMuc: 'rung-ram-luoi', rMin: 92, rMax: 157, bfsR: 161, heNha: 2, loai: ['heorung', 'raptor', 'soixam', 'baoden'], danMoiLoai: 3,
    soCon: { heorung: [10, 10], raptor: [7, 8], soixam: [7, 8], baoden: [7, 8] }, deu: true, lechGoc: 5, canToiDa: 0.12, cachDan: 0, gapVong: 2, cachCungLoai: 55, cachTedan: 6, leSong: 0.8 },
  // Đầm Lầy (2a, 11/12/2026): dải r ~126-156 giữa sông rừng/đầm (shoreR2 + RIVER_W) và sông đầm/sa mạc (shoreR3). Hồ nước đục + vũng độc đã nằm trong blocked() nên chỉ cần dò vật cản; bến gỗ (DOCKS) không đặt thú lên.
  'dam-lay': { seed: 20261212, kieu: 'rung', dam: true, thuMuc: 'dam-lay-luoi', rMin: 162, rMax: 227, bfsR: 231, heNha: 2, loai: ['cockhonglo', 'ruada', 'slimedoc', 'chuongchuong', 'hoaanthit'], danMoiLoai: 3,
    soCon: { cockhonglo: [7, 8], ruada: [7, 8], slimedoc: [7, 8], chuongchuong: [7, 8], hoaanthit: [7, 8] }, deu: true, lechGoc: 5, canToiDa: 0.2, cachDan: 0, gapVong: 2, cachCungLoai: 55, cachTedan: 6, leSong: 0.8 },
  // Sa Mạc (2a, 11/12/2026): dải r ~164-191 giữa sông đầm/sa mạc (shoreR3 + RIVER_W) và bờ ngoài sa mạc (shoreR4); 4 tế đàn ở (+-124, +-124); ốc đảo (OASES) là nước nên chỗ đứng KHÔNG đặt trên ốc đảo.
  'sa-mac': { seed: 20261213, kieu: 'rung', sa: true, thuMuc: 'sa-mac-luoi', rMin: 232, rMax: 297, bfsR: 301, heNha: 2.5, loai: ['lacda', 'thanlan', 'dadieu', 'bocap', 'slimecat', 'ranhomang'], danMoiLoai: 3,
    soCon: { lacda: [7, 8], thanlan: [7, 8], dadieu: [7, 8], bocap: [7, 8], slimecat: [7, 8], ranhomang: [7, 8] }, deu: true, lechGoc: 5, canToiDa: 0.15, cachDan: 0, gapVong: 2, cachCungLoai: 55, cachTedan: 6, leSong: 0.8 },
  // Núi Tuyết (2a, 11/12/2026): dải r ~197-227 giữa sông sa mạc/núi tuyết (shoreR4 + RIVER_W) và bờ ngoài núi tuyết (shoreR5); 4 tế đàn ở (+-149, +-149). 21 đàn (3 đàn x 7 loài), 7-8 con/đàn.
  'nui-tuyet': { seed: 20261214, kieu: 'rung', tuyet: true, thuMuc: 'nui-tuyet-luoi', rMin: 302, rMax: 367, bfsR: 371, heNha: 2.5, loai: ['soituyet', 'voimamut', 'tuanloc', 'slimephale', 'cutuyet', 'caotuyet', 'tinhlinhtuyet'], danMoiLoai: 3,
    soCon: { soituyet: [7, 8], voimamut: [7, 8], tuanloc: [7, 8], slimephale: [7, 8], cutuyet: [7, 8], caotuyet: [7, 8], tinhlinhtuyet: [7, 8] }, deu: true, lechGoc: 5, canToiDa: 0.15, cachDan: 0, gapVong: 2, cachCungLoai: 55, cachTedan: 6, leSong: 0.8, heSoCach: 2 },   // heSoCach: 2 thân (mặc định 3) vì voi ma mút (cao 128) + tuần lộc (104) to, 3 thân không đủ chỗ trong vòng ~600 px
  // Núi Lửa (2a, 11/12/2026): giữa sông núi tuyết/núi lửa (shoreR5 + RIVER_W) và bờ ngoài shoreR6. 24 đàn (3 x 8 loài), 7-8 con/đàn.
  'nui-lua': { seed: 20261215, kieu: 'rung', lua: true, thuMuc: 'nui-lua-luoi', rMin: 372, rMax: 437, bfsR: 441, heNha: 2.5, loai: ['chienma', 'khunglongbasung', 'tegiac', 'thanglanbay', 'slimedungnham', 'kynhong', 'chosan', 'doilua'], danMoiLoai: 3,
    soCon: { chienma: [7, 8], khunglongbasung: [7, 8], tegiac: [7, 8], thanglanbay: [7, 8], slimedungnham: [7, 8], kynhong: [7, 8], chosan: [7, 8], doilua: [7, 8] }, deu: true, lechGoc: 5, canToiDa: 0.15, cachDan: 0, gapVong: 2, cachCungLoai: 55, cachTedan: 6, leSong: 0.8, heSoCach: 2 },
};
const R_NHA = { chienma: 620, khunglongbasung: 620, tegiac: 600, thanglanbay: 580, slimedungnham: 560, kynhong: 580, chosan: 600, doilua: 560, cockhonglo: 600, ruada: 600, slimedoc: 560, chuongchuong: 580, hoaanthit: 560, naisungxanh: 800, cuubong: 750, slime: 700, heorung: 640, raptor: 600, soixam: 620, baoden: 580, lacda: 600, thanlan: 560, dadieu: 580, bocap: 560, slimecat: 560, ranhomang: 560, soituyet: 600, voimamut: 600, tuanloc: 580, slimephale: 560, cutuyet: 580, caotuyet: 580, tinhlinhtuyet: 560 };   // bán kính vòng nhà (px). Người dùng chốt 10/12/2026: nhà RỘNG để tạo áp lực khi bị đuổi
const rNha = (V, id) => R_NHA[id] * (V.heNha || 1);   // bán kính vòng nhà (px) = R_NHA x hệ số vùng (heNha)
const CACH_DAN = 35, CACH_CUNG_LOAI = 60, CACH_DUONG = 3;   // ô. Đường tính tới MÉP vòng; 2 mức kia tính tâm - tâm
const CAN_TOI_DA = 0.05;    // tỉ lệ điểm bị chặn cho phép trong vòng (cây, đá lẻ); biển + tường thì 0; ao hồ ĐƯỢC phủ (sau này đi được dưới nước), không tính vào tỉ lệ

const px = t => mid + t * TILE;
const rng = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t ^= t + Math.imul(t ^ t >>> 7, 61 | t); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const goc = (tx, ty) => (ty < 0 ? 'B' : 'N') + (tx < 0 ? 'T' : 'Đ');   // BĐ, BT, NĐ, NT
// chỗ đứng được: giống thu.js, dò 3 điểm chân
const matAo = (x, y) => PONDS.some(([ax, ay, rx, ry]) => (((x - mid) / TILE - ax) / rx) ** 2 + (((y - mid) / TILE - ay) / ry) ** 2 < 0.78) || (OASES && oasisQ((x - mid) / TILE, (y - mid) / TILE) < 1.2);   // ốc đảo Sa Mạc cũng là nước: chỗ đứng ban đầu phải trên cạn
const dungDuoc = (x, y, cao) => { const r = Math.max(6, cao * 0.18); return [x, x - r, x + r].every(a => !blocked(a, y) && !matAo(a, y) && !(onDock && onDock(a, y)) && true); };   // chỗ đứng ban đầu luôn trên cạn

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
function loiVongRung(tx, ty, R, V) {
  for (let i = 0; i < 72; i++) {
    const a = i * Math.PI / 36, ex = tx + Math.cos(a) * R, ey = ty + Math.sin(a) * R, d = Math.hypot(ex, ey);
    if (d < (V.lua ? shoreR5(ex, ey) : V.tuyet ? shoreR4(ex, ey) : V.sa ? shoreR3(ex, ey) : V.dam ? shoreR2(ex, ey) : shoreR(ex, ey)) + RIVER_W + V.leSong) return 'chạm sông trong';
    if (d > (V.lua ? shoreR6(ex, ey) : V.tuyet ? shoreR5(ex, ey) : V.sa ? shoreR4(ex, ey) : V.dam ? shoreR3(ex, ey) : shoreR2(ex, ey)) - V.leSong) return 'chạm sông ngoài';
    if (duong(V, ex, ey) < CACH_DUONG) return 'gần đường';
  }
  if (duong(V, tx, ty) < CACH_DUONG + R - 0.5) return 'gần đường';
  for (const a of (V.lua ? ARENAS5 : V.tuyet ? ARENAS4 : V.sa ? ARENAS3 : V.dam ? TEDAN2 : TEDAN)) {
    const ax = (a.arena.x - mid) / TILE, ay = (a.arena.y - mid) / TILE, ar = a.arena.r / TILE;
    if (Math.hypot(tx - ax, ty - ay) - R - ar < V.cachTedan) return 'gần tế đàn ' + a.id;
  }
  if (tiLeChan(tx, ty, R) > V.canToiDa) return 'nhiều vật cản';
  return null;
}
const trongAo = (x, y) => PONDS.some(([ax, ay, rx, ry]) => ((x - ax) / rx) ** 2 + ((y - ay) / ry) ** 2 < 1) || (OASES && oasisQ(x, y) < 1);   // ao hồ + ốc đảo Sa Mạc (nước, không tính vào tỉ lệ vật cản)
function tiLeChan(tx, ty, R) {
  let n = 0, c = 0; const st = R > 14 ? 0.5 : 0.25;   // vòng to (nhà rộng) dò thưa hơn cho nhanh
  for (let dy = -R; dy <= R; dy += st) for (let dx = -R; dx <= R; dx += st)
    if (dx * dx + dy * dy <= R * R && !trongAo(tx + dx, ty + dy)) { n++; if (blocked(px(tx + dx), px(ty + dy))) c++; }
  return c / n;
}

// Rải ĐỀU theo vòng tròn (Đầm Lầy): n ô đặt cách nhau 360/n độ quanh tâm map, mỗi ô chỉ lệch góc <= lechGoc độ và chọn bán kính hợp lệ (gần giữa dải nhất);
// loài xen kẽ theo thứ tự (cùng loài cách nhau n/số loài ô = 120 độ). Thử nhiều góc xuất phát cho tới khi mọi ô đều hợp lệ.
function danDeu(V, ds, rand) {
  const n = ds.length, loaiXen = [], Rmax = Math.max(...V.loai.map(id => rNha(V, id))) / TILE;
  for (let i = 0; i < n; i++) loaiXen.push(V.loai[i % V.loai.length]);
  // 1) góc nào còn đặt được vòng nhà (có bán kính hợp lệ)? Tế đàn + sông chiếm một số góc.
  const hop = [], dm = (V.rMin + V.rMax) / 2, dMax = Math.max(14, (V.rMax - V.rMin) / 2 - Rmax);
  for (let a = 0; a < 360; a += 0.5) {
    let ok = false;
    for (let dr = 0; dr <= dMax && !ok; dr += 1) for (const sr of (dr ? [1, -1] : [1])) {
      const t = a * Math.PI / 180, d = dm + sr * dr;
      if (!loiVong(Math.round(Math.cos(t) * d * 2) / 2, Math.round(Math.sin(t) * d * 2) / 2, Rmax, V)) { ok = true; break; }
    }
    hop.push(ok);
  }
  // 2) chọn n góc trong các góc còn hợp lệ sao cho khoảng cách NHỎ NHẤT giữa 2 nhà kề nhau lớn nhất có thể (không chụm), rồi trong các cách đó lấy cách có khoảng cách LỚN NHẤT nhỏ nhất (không bỏ trống)
  const hopOk = j => hop[((j % 720) + 720) % 720];
  let ds2 = null;
  for (let g = Math.floor(360 / n / 0.5) * 0.5; g > 3 && !ds2; g -= 0.5) {
    let tot = null, totMax = 1e9;
    for (let st = 0; st < 720; st++) {
      if (!hopOk(st)) continue;
      const pts = [st]; let cur = st;
      while (pts.length < n) { let j = cur + Math.round(g / 0.5); while (j < st + 720 && !hopOk(j)) j++; if (j >= st + 720) break; pts.push(j); cur = j; }
      if (pts.length < n || (st + 720) - pts[n - 1] < g / 0.5) continue;   // phải đủ n điểm và nhà cuối cách nhà đầu >= g
      const gaps = pts.map((x, i) => (i + 1 < n ? pts[i + 1] : st + 720) - x), mx = Math.max(...gaps);
      if (mx < totMax) { totMax = mx; tot = pts; }
    }
    if (tot) ds2 = tot.map(j => (j % 720) * 0.5);
  }
  if (!ds2) return null;
  // 3) chỗ đặt thật: lệch góc nhỏ + chọn bán kính hợp lệ gần giữa dải nhất
  const dan = [];
  for (let i = 0; i < n; i++) {
    const id = loaiXen[i], R = rNha(V, id) / TILE; let tot = null;
    for (let dl = 0; dl <= V.lechGoc && !tot; dl += 0.5) for (const sg of (dl ? [1, -1] : [1])) {
      const ang = (ds2[i] + sg * dl) * Math.PI / 180;
      for (let dr = 0; dr <= dMax && !tot; dr += 0.5) for (const sr of (dr ? [1, -1] : [1])) {
        const d = dm + sr * dr, tx = Math.round(Math.cos(ang) * d * 2) / 2, ty = Math.round(Math.sin(ang) * d * 2) / 2;
        if (!loiVong(tx, ty, R, V)) { tot = { loai: id, goc: goc(tx, ty), tx, ty, R }; break; }
      }
    }
    if (!tot) return null;
    dan.push(tot);
  }
  for (let i = 0; i < n; i++) { const a = dan[i], b = dan[(i + 1) % n]; if (Math.hypot(a.tx - b.tx, a.ty - b.ty) * TILE < a.R * TILE + b.R * TILE + 2 * TILE) return null; }
  return dan;
}

function tinh(ten) {
  const V = VUNG[ten], rand = rng(V.seed), LOAI = T.THU.LOAI;
  const ds = [];
  for (let k = 0; k < V.danMoiLoai; k++) for (const id of V.loai) ds.push(id);
  for (let lan = 0; lan < 600; lan++) {
    let dan = [], dem = {};
    if (V.deu) { if (lan === 0 || !V._deu) V._deu = danDeu(V, ds, rand); const r = V._deu; if (!r) throw new Error('danDeu: không xếp được ' + ds.length + ' nhà đều quanh vòng (dải quá hẹp hoặc quá nhiều vật cản); giảm bán kính nhà / số đàn hoặc nới canToiDa'); dan = r.map(o => ({ ...o })); for (const o of dan) dem[o.goc] = (dem[o.goc] || 0) + 1; }
    const toiDa = Math.ceil(ds.length / 4);
    for (const id of (V.deu ? [] : ds)) {
      const R = rNha(V, id) / TILE;
      for (let thu = 0; thu < 400; thu++) {
        const a = rand() * Math.PI * 2, d = V.rMin + R + rand() * (V.rMax - V.rMin - 2 * R);
        const tx = Math.round(Math.cos(a) * d * 2) / 2, ty = Math.round(Math.sin(a) * d * 2) / 2, g = goc(tx, ty);
        if ((dem[g] || 0) >= toiDa) continue;
        if (dan.some(o => Math.hypot(o.tx - tx, o.ty - ty) < Math.max(o.loai === id ? (V.cachCungLoai || CACH_CUNG_LOAI) : (V.cachDan === undefined ? CACH_DAN : V.cachDan), R + o.R + (V.gapVong || 0)))) continue;
        if (loiVong(tx, ty, R, V)) continue;
        dan.push({ loai: id, goc: g, tx, ty, R }); dem[g] = (dem[g] || 0) + 1; break;
      }
    }
    if (dan.length !== ds.length) continue;
    if (!V.deu && (Object.keys(dem).length !== 4 || Math.min(...Object.values(dem)) < Math.floor(ds.length / 4))) continue;   // chia đều 4 góc
    // chỗ đứng từng con: trong 80% bán kính, không chồng nhau
    let du = true;
    for (const o of dan) {
      const cao = LOAI[o.loai].cao, sc = V.soCon ? V.soCon[o.loai] : [4, 5], so = sc[0] + (rand() < 0.5 ? sc[1] - sc[0] : 0), con = [];
      for (let thu = 0; thu < 2000 && con.length < so; thu++) {
        const a = rand() * Math.PI * 2, d = Math.sqrt(rand()) * o.R * TILE * 0.8;
        const x = Math.round(px(o.tx) + Math.cos(a) * d), y = Math.round(px(o.ty) + Math.sin(a) * d);
        if (dungDuoc(x, y, cao) && con.every(c => Math.hypot(c.x - x, c.y - y) >= cao * (V.heSoCach || 3))) con.push({ x, y });
      }
      if (con.length < so) { du = false; (V._thieu = V._thieu || {})[o.loai] = (V._thieu[o.loai] || 0) + 1; }
      o.con = con;
    }
    if (!du) continue;
    return { vung: ten, seed: V.seed, dan: dan.map((o, i) => ({ id: `${ten}-${i + 1}`, loai: o.loai, goc: o.goc, tx: o.tx, ty: o.ty, x: px(o.tx), y: px(o.ty), r_px: Math.round(o.R * TILE), con: o.con })) };
  }
  throw new Error('không tìm được cách rải thoả hết điều kiện; đàn thiếu chỗ đứng theo loài: ' + JSON.stringify(V._thieu || {}));
}

function kiem(J) {
  const V = VUNG[J.vung], LOAI = T.THU.LOAI, loi = [];
  // loang (bước 32 px) để chắc mọi con đều đi tới được. Đồng Cỏ: từ cổng Đông. Các vùng ngoài: từ BỆ DỊCH CHUYỂN bờ ngoài con sông trong của vùng (không còn bến cạn, đi bộ từ cổng Đông không tới được)
  const B = 32, thay = new Set(), q = [], key = (i, j) => i * 100003 + j, ring = [(V.rMin - 30) * TILE, V.bfsR * TILE];
  const hat = [];
  if (J.vung === 'dong-co') hat.push([px(HALF + 6), px(0)]);
  else { const j = Object.keys(VUNG).indexOf(J.vung) - 1; for (const g of T.GATES.filter(g => g.j === j && g.side === 1)) for (let k = 1; k <= 8; k += 1) hat.push([px(g.gx + g.ax * k * 1.5), px(g.gy + g.ay * k * 1.5)]); }
  for (const [x, y] of hat) { const n = [Math.round(x / B), Math.round(y / B)]; if (blocked(n[0] * B, n[1] * B) || thay.has(key(...n))) continue; thay.add(key(...n)); q.push(n); }
  if (!q.length) throw new Error('không có điểm xuất phát để loang (bệ ngoài sông bị chặn?)');
  for (let i = 0; i < q.length; i++) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const n = [q[i][0] + dx, q[i][1] + dy], x = n[0] * B, y = n[1] * B, d = Math.hypot(x - mid, y - mid);
    if (thay.has(key(...n)) || d > ring[1] || d < ring[0] || blocked(x, y)) continue;
    thay.add(key(...n)); q.push(n);
  }
  console.log(J.vung, '- loang tới được', q.length, 'điểm từ', hat.length, 'điểm xuất phát');
  const toiDuoc = (x, y) => [0, 1, -1].some(i => [0, 1, -1].some(j => thay.has(key(Math.round(x / B) + i, Math.round(y / B) + j))));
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
  if (V.deu) { const g = J.dan.map(o => (Math.atan2(o.ty, o.tx) * 180 / Math.PI + 360) % 360).sort((a, b) => a - b), kc = g.map((a, i) => (g[(i + 1) % g.length] - a + 360) % 360);
    console.log('khoảng cách góc giữa 2 nhà kề nhau (độ): nhỏ nhất ' + Math.min(...kc).toFixed(1) + ', lớn nhất ' + Math.max(...kc).toFixed(1) + ' (đều lý tưởng ' + (360 / g.length).toFixed(1) + ')'); }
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
