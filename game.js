(() => {
  'use strict';

  // ===== Cấu hình =====
  const TILE = 64, COLS = 890, WORLD = TILE * COLS;  // map 540x540 ô (vùng xếp vòng tròn đồng tâm quanh quảng trường, xem THIET_KE_MAP.md mục 4a), mỗi ô 64 px thế giới
  const HALF = 38;                 // tường bao cách tâm 38 ô => quảng trường trong tường rộng 76x76 ô (~4864 px)
  const GATE = 2.5;                // nửa bề ngang cửa (ô); đường đi qua cửa rộng ~5 ô
  const CORE = 6.5;                // nửa cạnh lõi đá lát quanh bục (ô); phần còn lại của quảng trường là đường lưới + sân trạm (QT_*)
  const ZOOM_MIN = 0.5, ZOOM_MAX = 1.5, ZOOM_START = ZOOM_MIN; // vào game là góc nhìn xa nhất (người dùng chọn)
  const ASSET = './assets/';
  // (độ bão hòa, độ sáng) giữ lại sau khi hạ màu: 1 = nguyên bản. Tone dịu, không chói.
  const MUTE = { nuoc: [0.78, 0.95], da: [0.80, 0.95], dat: [0.68, 0.92], co: [0.60, 0.90], diemNhan: [0.82, 0.96], vat: [0.82, 0.96],
    rung: [0.72, 0.86], rungDat: [0.72, 0.88], rungDa: [0.74, 0.90],
    dam: [0.74, 0.88], damNuoc: [0.80, 0.92], doc: [0.80, 0.94],
    sa: [0.76, 0.90], saNut: [0.76, 0.90], saDa: [0.78, 0.92], saNuoc: [0.82, 0.94],
    tuyet: [0.86, 0.93], tuyetDa: [0.82, 0.92], bang: [0.86, 0.95],
    lavaDat: [0.78, 0.86], lavaDa: [0.80, 0.92], lavaNuoc: [0.70, 0.80] };   // núi lửa: đất nứt, đá đen, dung nham (hạ đỏ + sáng để không chói, không lẫn vòng cảnh báo đỏ)   // núi tuyết: tuyết, đá nền lộ, băng (hạ nhẹ độ sáng để tuyết không chói)   // sa mạc: cát, đất nứt, đá lát, nước ốc đảo   // đầm lầy: bùn, nước đục, vũng độc (hạ màu để không chói)   // nền rừng rậm: hạ màu mạnh hơn cho dịu, tối hơn đồng cỏ
  const SEAM_F = 0.35;             // độ rộng vùng làm ô nền liền mạch
  const TEX = 256, CELL = 128;     // ô nền nguồn 256 px phủ 2x2 ô map; mỗi ô map lấy 128 px nguồn
  const EDGE_SOFT = 0.34;          // độ mềm mép pha trộn (đơn vị trọng số 0..1)
  const EDGE_NOISE = 0.32;         // độ gợn của mép
  const CENTER_W = 20 * TILE;      // bề ngang điểm nhấn trung tâm (bục có bãi cát để chạy)
  const PLAT_DY = 26;               // (14/12/2026) nhích bục lên (Bắc) ~0,4 ô để chân 2 cầu thang Đông / Tây nằm đúng giữa đường lớn ngang (y = 0)
  const GRASS = 0, DIRT = 1, STONE = 2, WATER = 3; // số lớn hơn thì "lấn" sang ô số nhỏ khi pha trộn
  const FGRASS = 4, FDIRT = 5, FMOSS = 6, FMUD = 7;  // nền rừng rậm: cỏ rừng, đất mục có rễ, đá lát rêu (sân tế đàn + bến cạn), bùn
  const SMUD = 8, SWATER = 9, SPURP = 10, SGREEN = 11;  // nền đầm lầy: bùn có cây nước, nước đục có sen, vũng độc tím, vũng độc xanh
  const DSAND = 12, DCRACK = 13, DROCK = 14, DOASIS = 15;  // nền sa mạc: cát vàng, đất nứt đỏ (đường + lối mòn), đá lát (sân tế đàn + bến cạn), nước ốc đảo
  const LDIRT = 19, LROCK = 20, LLAVA = 21;  // nền núi lửa: đất nứt đỏ nâu có vệt dung nham, đá đen lát (đường + lối mòn + sân tế đàn + bến cạn), dung nham (hồ, CHẶN đi)
  const NSNOW = 16, NROCK = 17, NICE = 18;  // nền núi tuyết: tuyết, đá nền lộ (đường + lối mòn + sân tế đàn), băng (bến cạn + mảng băng)
  const BG = '#1e221e';

  const canvas = document.getElementById('gameCanvas');
  const ctx = canvas.getContext('2d');
  let W = 0, H = 0, dpr = 1;

  // ===== Màn hình luôn ngang (CSS xoay canvas khi cầm dọc) =====
  const isPortrait = () => innerHeight > innerWidth;
  const toLocal = e => isPortrait() ? { x: e.clientY, y: innerWidth - e.clientX } : { x: e.clientX, y: e.clientY };
  function resize() {
    W = isPortrait() ? innerHeight : innerWidth;
    H = isPortrait() ? innerWidth : innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 1.5);   // 14/12/2026: 2 -> 1.5 cho đỡ giật (ít hơn ~44% điểm ảnh)
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
  }

  // ===== Nạp ảnh =====
  const loadImg = name => new Promise((ok, no) => {
    const im = new Image();
    CHO.them();
    im.onload = () => { CHO.xong(); ok(im); };
    im.onerror = () => no(new Error('Không nạp được ' + name));
    im.src = ASSET + name;
  });

  // ===== Bản đồ: bảng số loại nền =====
  const hash = (x, y) => {
    let h = (x * 374761393 + y * 668265263) >>> 0;
    h = ((h ^ (h >>> 13)) * 1274126177) >>> 0;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const smooth = t => t * t * (3 - 2 * t);
  function vnoise(x, y) { // value noise 0..1
    const ix = Math.floor(x), iy = Math.floor(y), fx = smooth(x - ix), fy = smooth(y - iy);
    const a = hash(ix, iy), b = hash(ix + 1, iy), c = hash(ix, iy + 1), d = hash(ix + 1, iy + 1);
    return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
  }

  // Bản đồ lưu loại nền ở các ĐỈNH lưới (V x V). Mỗi ô vẽ pha trộn từ 4 đỉnh góc của nó
  // nên mép giữa các loại nền thành đường cong mềm, không lộ bậc thang ô vuông.
  // Ao (tâm x, tâm y, bán kính x, bán kính y) tính bằng ô so với tâm map
  // 6 ao nằm trong vòng đồng cỏ (r 54 -> 89 ô từ tâm), tránh 4 con đường (trục) và tường quảng trường
  const PONDS = [[62, 30, 9, 6], [30, 63, 7, 5], [-32, 62, 8, 5.5], [-64, -24, 8.5, 5.5], [-30, -64, 7, 5], [54, -44, 9, 6]];
  // Bờ ngoài của đồng cỏ (vòng 2): ~87 ô từ tâm, uốn bằng nhiễu (85..89), tức đi từ tường (38) ra bờ 47-51 ô. Ngoài bờ là nước, chặn đi.
  // Chỗ đó sau này là dải nước ranh giới + vùng rừng rậm (r 89 -> 124); chưa làm nên tạm là biển.
  const R_MEADOW = 89;
  // MỞ RỘNG VÙNG (11/12/2026): mỗi vòng từ rừng rậm tới núi lửa dày RT = 70 ô (trước 35). RZ(k) = bán kính NGOÀI của vòng k (0 đồng cỏ 89, 1 rừng 159, 2 đầm lầy 229, 3 sa mạc 299, 4 núi tuyết 369, 5 núi lửa 439). Map COLS 890.
  const RT = 70, RZ = k => R_MEADOW + RT * k;
  const altA = k => Math.round((RZ(k - 1) + RZ(k)) / 2 / Math.SQRT2), altPts = k => { const a = altA(k); return [[-a, -a], [a, -a], [-a, a], [a, a]]; };   // 4 tế đàn của vòng k nằm giữa bề dày vòng, ở 4 hướng chéo
  const TS = k => altA(k) * Math.SQRT2 - 4;                  // bán kính điểm đầu lối mòn tới tế đàn vòng k (cách bán kính tế đàn 4 ô)
  // CHIA ĐỀU VẬT (11/12/2026, người dùng chốt): 6 vòng dày ngang nhau (~45 vật / 1000 ô). DEU[k] = hệ số số vật rải của vòng k (0 đồng cỏ .. 5 núi lửa).
  // Đổi số ở đây thì đo lại bằng `node tools/do_mat_do.js` và tính lại dan.json cả 6 vùng.
  const DEU = [0.2, 0.27, 0.88, 1.92, 2.65, 7.0];
  // rải đều: dãy lệch thấp (R2) thay cho ngẫu nhiên thuần, vật không chụm / không bỏ trống
  const deuU = i => (0.5 + i * 0.7548776662466927) % 1, deuV = i => (0.5 + i * 0.5698402909980532) % 1;
  // MỘT NGUỒN cho 5 bờ trong của 5 con sông ranh giới (bán kính ~87, 121, 156, 191, 226 ô, uốn bằng nhiễu): game + cổng dịch chuyển cùng dùng (shoreR..shoreR5 bên dưới là bí danh)
  const RIVER_W = 6;                                          // sông ranh giới rộng 6 ô (5 -> 6 ngày 11/12/2026), KHÔNG còn bến cạn: qua sông chỉ bằng CỔNG DỊCH CHUYỂN (mục GATES)
  const SHORE = [[87, 41, 7], [87 + RT, 77, 19], [87 + 2 * RT, 151, 43], [87 + 3 * RT, 251, 83], [87 + 4 * RT, 351, 123]].map(([r0, a, b]) => (tx, ty) => r0 + (vnoise(tx * 0.05 + a, ty * 0.05 + b) - 0.5) * 4);
  const shoreR = SHORE[0];
  // Đường ra khỏi 4 cổng uốn lượn dần khi đi xa tường (gần cổng vẫn thẳng); d = khoảng cách dọc trục
  const roadOff = (d, seed) => { const t = Math.min(1, Math.max(0, (d - HALF - 6) / 14)); return (vnoise(d * 0.06 + seed * 17, seed * 5) - 0.5) * 18 * t * t * (3 - 2 * t); };
  const roadDist = (tx, ty) => Math.min(gateDist(tx, ty), Math.abs(ty) > HALF ? Math.abs(tx - roadOff(Math.abs(ty), 1)) : 1e9, Math.abs(tx) > HALF ? Math.abs(ty - roadOff(Math.abs(tx), 2)) : 1e9);
  // ===== BỆ DỊCH CHUYỂN (11/12/2026, thay cổng vòm) =====
  // Mỗi chỗ 4 đường cắt sông: 1 bệ mỗi bên bờ (side 0 = bờ trong, 1 = bờ ngoài), tâm bệ NẰM TRÊN đường nên người đi dọc đường vào thẳng 1 cầu thang. Bệ kiểu tế đàn (bệ tròn + 4 cầu thang
  // chữ thập), đi lên từ hướng nào cũng được. Hình bệ theo vùng NGOÀI con sông (kind = j + 1), dùng cả 2 chiều. Đứng vào vòng tròn giữa thì dịch sang bệ đối diện, xuất hiện trên cầu thang quay ra xa sông.
  // Mọi số đo là ô, đo theo bờ thật (SHORE). gateDist() cho vật rải tránh + nền lát quanh bệ.
  const GATE_ROADS = [0, 1, 2, 3], GATE_RIVERS = [0, 1, 2, 3, 4];     // 0 Đông, 1 Nam, 2 Tây, 3 Bắc
  const GATE_PAVE = [STONE, FMOSS, FMOSS, DROCK, NICE, LROCK];   // nền lát quanh bệ theo vùng: đồng cỏ, rừng, đầm lầy, sa mạc, núi tuyết (băng), núi lửa
  const PAD_SC = 0.5, PAD_SZ = [[500, 430], [486, 429], [494, 429], [501, 431], [486, 431]], PAD_CV = 0.47;   // tỉ lệ vẽ, cỡ ảnh bệ (be-<vung>.png), tâm vòng tròn nằm ở v = 0,47 của ảnh
  const roadPt = (k, a) => k === 0 ? [a, roadOff(a, 2)] : k === 1 ? [roadOff(a, 1), a] : k === 2 ? [-a, roadOff(a, 2)] : [roadOff(a, 1), -a];
  const riverAxis = (j, k, w) => { for (let a = 50; a < 520; a += 0.05) { const p = roadPt(k, a); if (Math.hypot(p[0], p[1]) >= SHORE[j](p[0], p[1]) + w) return a; } return 0; };
  const padRx = j => 0.5 * PAD_SZ[j][0] * PAD_SC / 64, padRy = j => 0.5 * PAD_SZ[j][1] * PAD_SC / 64;   // nửa rộng / nửa cao của bệ (ô)
  const GATES = (() => {
    const out = [];
    for (const j of GATE_RIVERS) for (const k of GATE_ROADS) {
      const ain = riverAxis(j, k, 0), aout = riverAxis(j, k, RIVER_W), horiz = k === 0 || k === 2, half = horiz ? padRx(j) : padRy(j), pair = [];
      const okSide = (side, a) => {                                     // cả 12 điểm quanh bệ phải nằm trọn trên bờ của mình (không đè sông)
        const c = roadPt(k, a), rx = padRx(j) * 0.95, ry = padRy(j) * 0.95;
        for (let q = 0; q < 12; q++) {
          const x = c[0] + Math.cos(q * Math.PI / 6) * rx, y = c[1] + Math.sin(q * Math.PI / 6) * ry, d = Math.hypot(x, y), sr = SHORE[j](x, y);
          if (side ? d < sr + RIVER_W + 1.1 : d > sr - 1.1) return false;
        } return true;
      };
      for (const side of [0, 1]) {
        let a = side ? aout + 1.2 + half : ain - 1.2 - half;
        for (let n = 0; n < 80 && !okSide(side, a); n++) a += side ? 0.1 : -0.1;
        const c = roadPt(k, a), outS = (k === 0 || k === 1) ? 1 : -1, dirA = side ? outS : -outS;   // dirA: chiều trên trục đường đi RA XA sông (ngoài: ra ngoài, trong: vào trong)
        pair.push({ j, k, side, gx: c[0], gy: c[1], kind: j + 1, ax: horiz ? dirA : 0, ay: horiz ? 0 : dirA, boost: 0 });
      }
      pair[0].to = pair[1]; pair[1].to = pair[0]; for (const g of pair) out.push(g);
    }
    return out;
  })();
  function gateDist(tx, ty) {                                   // khoảng cách (ô) tới mép bệ gần nhất; âm = trong bệ
    let best = 1e9;
    for (const g of GATES) {
      if (Math.abs(tx - g.gx) > 8 || Math.abs(ty - g.gy) > 8) continue;
      const rx = padRx(g.j) * 1.05, ry = padRy(g.j) * 1.05;
      best = Math.min(best, (Math.hypot((tx - g.gx) / rx, (ty - g.gy) / ry) - 1) * ry);
    }
    return best;
  }
  const pondQ = (tx, ty) => { let q = 1e9; for (const [px, py, rx, ry] of PONDS) q = Math.min(q, ((tx - px) / rx) ** 2 + ((ty - py) / ry) ** 2); return q; };
  // ----- Rừng rậm (vòng 3: r 89 -> 124 ô) + 4 TẾ ĐÀN (06/12/2026) -----
  // Ranh giới đồng cỏ / rừng là DẢI SÔNG rộng RIVER_W ô chạy theo bờ đồng cỏ (shoreR); chỉ qua được ở BẾN CẠN (đá rêu) nơi 4 con đường cắt qua (rộng 2*FORD_HALF).
  // Rừng kéo từ sông tới bờ ngoài shoreR2 (~121 ô); ngoài đó tạm là biển (đầm lầy chưa làm), chặn đi.
  const R_FOREST = RZ(1);   // sông ranh giới rộng 6 ô, KHÔNG còn bến cạn (11/12/2026): qua sông chỉ bằng CỔNG DỊCH CHUYỂN (mục GATES)
  const shoreR2 = SHORE[1];
  // Tế đàn: bục spawn boss, 4 cái ở 4 hướng chéo (±75, ±75) = giữa bề dày vòng rừng (r ~106), không đè 4 con đường. Sân tế đàn là nền đá lát rêu bán kính ARENA_R quanh (tx, ty - 1).
  const ALT_SINK = 9;                                         // TẾ ĐÀN LÚN XUỐNG NỀN (px thế giới, cả 5 vùng): vẽ dịch xuống ALT_SINK và cắt phần đáy ảnh thừa ra, để chân tế đàn hòa vào nền không lơ lửng; mặt nạ va chạm + chỗ VFX/spawn đã cộng cùng độ lún
  const ARENA_R = 7.5, TEDAN_SC = 0.48;
  const TEDAN = altPts(1).map(([tx, ty], i) => ({ id: i + 1, tx, ty }));   // x, y, spawn gán lúc dựng vật (xem jungle())
  // Lối mòn từ 2 con đường gần nhất (đi theo vòng cung r 102 -> 106, gợn ±9 ô) tới mỗi tế đàn, để người chơi có đường đi tới sân boss
  const angD = (a, b) => ((a - b + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI;
  const ROAD_ANG = (() => { const R0 = TS(1), o2 = roadOff(R0, 2), o1 = roadOff(R0, 1); return [Math.atan2(o2, R0), Math.atan2(R0, o1), Math.atan2(o2, -R0), Math.atan2(-R0, o1)]; })();   // góc nơi đường Đông, Nam, Tây, Bắc vào rừng
  const axesOf = (ax, ay) => ax > 0 ? (ay > 0 ? [0, 1] : [0, 3]) : (ay > 0 ? [2, 1] : [2, 3]);
  const trailDist = (tx, ty) => {
    const ph = Math.atan2(ty, tx), r = Math.hypot(tx, ty); let best = 1e9;
    for (const a of TEDAN) {
      const pa = Math.atan2(a.ty, a.tx);
      for (const k of axesOf(a.tx, a.ty)) {
        const s = angD(ph, ROAD_ANG[k]) / angD(pa, ROAD_ANG[k]);
        if (s < -0.03 || s > 1.03) continue;
        const sc = Math.min(1, Math.max(0, s)), rt = TS(1) + 4 * sc + (vnoise(sc * 3.4 + a.id * 9 + k * 31, 5.3) - 0.5) * 18 * Math.sin(Math.PI * sc);
        best = Math.min(best, Math.abs(r - rt));
      }
    }
    return best;
  };

  // ----- Đầm lầy (vòng 4: r 124 -> 159 ô) + 4 TẾ ĐÀN (06/12/2026) -----
  // Ranh giới rừng / đầm lầy: dải sông RIVER_W ô chạy theo bờ ngoài rừng (shoreR2), bến cạn (đá rêu) ở 4 con đường. Đầm lầy kéo từ sông tới bờ ngoài shoreR3 (~156 ô); ngoài đó tạm là biển, chặn đi.
  // Hồ nước đục (swWet, sinh từ nhiễu, chừa đường / lối mòn / sân tế đàn) + vũng độc tím/xanh (POOLS, rải cố định) đều CHẶN đi. Bến gỗ (DOCKS) nhô ra mặt hồ thì đi được.
  const R_SWAMP = RZ(2), TED2_SC = 0.46, LAKE_T = 0.60;
  const shoreR3 = SHORE[2];
  // Tế đàn đầm lầy: (±100, ±100) = giữa bề dày vòng (r ~141). Ảnh là một nền tròn có vạc độc + 3 cột tô-tem; tâm nền ở ~3,2 ô phía trên chân ảnh.
  const TEDAN2 = altPts(2).map(([tx, ty], i) => ({ id: i + 5, tx, ty }));
  const awayAltar2 = (tx, ty, r) => { for (const a of TEDAN2) if (Math.hypot(tx - a.tx, ty - a.ty + 3.4) < r) return false; return true; };
  const ROAD_ANG2 = (() => { const R0 = TS(2), o2 = roadOff(R0, 2), o1 = roadOff(R0, 1); return [Math.atan2(o2, R0), Math.atan2(R0, o1), Math.atan2(o2, -R0), Math.atan2(-R0, o1)]; })();   // góc nơi đường Đông, Nam, Tây, Bắc vào đầm lầy
  const trailDist2 = (tx, ty) => {                               // lối mòn từ 2 con đường gần nhất tới mỗi tế đàn đầm lầy (cung r 138 -> 141,4)
    const ph = Math.atan2(ty, tx), r = Math.hypot(tx, ty); let best = 1e9;
    for (const a of TEDAN2) {
      const pa = Math.atan2(a.ty, a.tx);
      for (const k of axesOf(a.tx, a.ty)) {
        const s = angD(ph, ROAD_ANG2[k]) / angD(pa, ROAD_ANG2[k]);
        if (s < -0.03 || s > 1.03) continue;
        const sc = Math.min(1, Math.max(0, s)), rt = TS(2) + 4 * sc + (vnoise(sc * 3.4 + a.id * 9 + k * 31, 8.3) - 0.5) * 14 * Math.sin(Math.PI * sc);
        best = Math.min(best, Math.abs(r - rt));
      }
    }
    return best;
  };
  const lakeN = (tx, ty) => vnoise(tx * 0.065 + 500, ty * 0.065 + 250) * 0.62 + vnoise(tx * 0.16 + 90, ty * 0.16 + 310) * 0.38;
  const swWet = (tx, ty) => {                                    // hồ nước đục: nhiễu cao, trong vòng đầm lầy (cách sông / bờ >= 3 ô), chừa đường, lối mòn, sân tế đàn
    if (lakeN(tx, ty) <= LAKE_T) return false;
    const d = Math.hypot(tx, ty);
    return d > shoreR2(tx, ty) + RIVER_W + 3 && d < shoreR3(tx, ty) - 3 && roadDist(tx, ty) > 3.6 && trailDist2(tx, ty) > 3 && awayAltar2(tx, ty, 12);
  };
  const POOLS = (() => {                                         // vũng độc: [tâm x, tâm y, bán kính x, y (ô), 0 tím | 1 xanh], cố định theo hạt giống
    const L = [];
    for (let k = 0; k < 2400 && L.length < 60; k++) {
      const a = hash(k, 611) * Math.PI * 2, d = Math.sqrt((RZ(1) + 11) ** 2 + hash(k, 612) * ((RZ(2) - 11) ** 2 - (RZ(1) + 11) ** 2)), tx = Math.cos(a) * d, ty = Math.sin(a) * d, rx = 2.0 + hash(k, 613) * 1.6, ry = rx * (0.62 + hash(k, 614) * 0.2);
      if (lakeN(tx, ty) > LAKE_T - 0.1 || roadDist(tx, ty) < 7 || trailDist2(tx, ty) < 6 || !awayAltar2(tx, ty, 14)) continue;
      if (L.some(p => Math.hypot(p[0] - tx, p[1] - ty) < 15)) continue;
      L.push([tx, ty, rx, ry, hash(k, 615) < 0.5 ? 0 : 1]);
    }
    return L;
  })();
  let poolKind = 0;
  const poolQ = (tx, ty) => { let q = 1e9; for (const [px, py, rx, ry, k] of POOLS) { const v = ((tx - px) / rx) ** 2 + ((ty - py) / ry) ** 2; if (v < q) { q = v; poolKind = k; } } return q; };
  const swBlocked = (tx, ty) => (swWet(tx, ty) && lakeN(tx, ty) > LAKE_T + 0.015) || poolQ(tx, ty) < 0.78;   // mặt hồ (lấn vào trong 1 chút cho bờ đi được) + vũng độc
  const DOCKS = [];                                              // bến gỗ nhô ra hồ: ô chữ nhật [x0, y0, x1, y1] (px thế giới) đi được dù là nước
  const onDock = (x, y) => { for (const d of DOCKS) if (x > d[0] && x < d[2] && y > d[1] && y < d[3]) return true; return false; };

  // ----- Sa mạc (vòng 5: r 159 -> 194 ô) + 4 TẾ ĐÀN (07/12/2026) -----
  // Ranh giới đầm lầy / sa mạc: dải sông RIVER_W ô chạy theo bờ ngoài đầm lầy (shoreR3), bến cạn (đá lát DROCK) ở 4 con đường. Sa mạc kéo từ sông tới bờ ngoài shoreR4 (~191 ô); ngoài đó tạm là biển, chặn đi.
  // Nền: cát vàng + mảng đất nứt đỏ + cao nguyên đá; ốc đảo (OASES) là nước, CHẶN đi.
  const R_DESERT = RZ(3), TED3_SC = 0.46;
  const shoreR4 = SHORE[3];
  // Tế đàn sa mạc: (±124, ±124) = giữa bề dày vòng (r ~175). Ảnh là một nền tròn có vòng ma pháp đỏ + 4 bia ký tự + đầu sọ/xương sườn khổng lồ; tâm nền ~3,2 ô phía trên chân ảnh.
  const TEDAN3 = altPts(3).map(([tx, ty], i) => ({ id: i + 9, tx, ty }));
  const awayAltar3 = (tx, ty, r) => { for (const a of TEDAN3) if (Math.hypot(tx - a.tx, ty - a.ty + 3.4) < r) return false; return true; };
  const ROAD_ANG3 = (() => { const R0 = TS(3), o2 = roadOff(R0, 2), o1 = roadOff(R0, 1); return [Math.atan2(o2, R0), Math.atan2(R0, o1), Math.atan2(o2, -R0), Math.atan2(-R0, o1)]; })();   // góc nơi đường Đông, Nam, Tây, Bắc vào sa mạc
  const trailDist3 = (tx, ty) => {                               // lối mòn từ 2 con đường gần nhất tới mỗi tế đàn sa mạc (cung r 172 -> 175,4)
    const ph = Math.atan2(ty, tx), r = Math.hypot(tx, ty); let best = 1e9;
    for (const a of TEDAN3) {
      const pa = Math.atan2(a.ty, a.tx);
      for (const k of axesOf(a.tx, a.ty)) {
        const s = angD(ph, ROAD_ANG3[k]) / angD(pa, ROAD_ANG3[k]);
        if (s < -0.03 || s > 1.03) continue;
        const sc = Math.min(1, Math.max(0, s)), rt = TS(3) + 4 * sc + (vnoise(sc * 3.4 + a.id * 9 + k * 31, 11.3) - 0.5) * 14 * Math.sin(Math.PI * sc);
        best = Math.min(best, Math.abs(r - rt));
      }
    }
    return best;
  };
  const OASES = (() => {                                         // ốc đảo: [tâm x, tâm y, bán kính x, y (ô)], cố định theo hạt giống, nằm giữa vòng (r 168..186), chừa đường / lối mòn / sân tế đàn
    const L = [];
    for (let k = 0; k < 3000 && L.length < 22; k++) {
      const a = hash(k, 711) * Math.PI * 2, d = RZ(2) + 9 + hash(k, 712) * (RT - 17), tx = Math.cos(a) * d, ty = Math.sin(a) * d, rx = 3.2 + hash(k, 713) * 2.6, ry = rx * (0.62 + hash(k, 714) * 0.2);
      if (roadDist(tx, ty) < 9 || trailDist3(tx, ty) < 7 || !awayAltar3(tx, ty, 16)) continue;
      if (L.some(p => Math.hypot(p[0] - tx, p[1] - ty) < 24)) continue;
      L.push([tx, ty, rx, ry]);
    }
    return L;
  })();
  const oasisQ = (tx, ty) => { let q = 1e9; for (const [px, py, rx, ry] of OASES) q = Math.min(q, ((tx - px) / rx) ** 2 + ((ty - py) / ry) ** 2); return q; };

  // ----- Núi tuyết (vòng 6: r 194 -> 229 ô) + 4 TẾ ĐÀN (07/12/2026) -----
  // Ranh giới sa mạc / núi tuyết: dải sông RIVER_W ô chạy theo bờ ngoài sa mạc (shoreR4), bến cạn (BĂNG NICE) ở 4 con đường. Núi tuyết kéo từ sông tới bờ ngoài shoreR5 (~226 ô); ngoài đó tạm là biển, chặn đi.
  // Nền: tuyết + mảng đá nền lộ + mảng băng (đi được, sau này có thể làm trượt).
  const R_SNOW = RZ(4), TED4_SC = 0.46;
  const shoreR5 = SHORE[4];
  // Tế đàn núi tuyết: (±149, ±149) = giữa bề dày vòng (r ~211). Ảnh là một nền tròn có hoa văn bông tuyết + các bia đá + khối pha lê băng khổng lồ; tâm nền ~3,2 ô phía trên chân ảnh.
  const TEDAN4 = altPts(4).map(([tx, ty], i) => ({ id: i + 13, tx, ty }));
  const awayAltar4 = (tx, ty, r) => { for (const a of TEDAN4) if (Math.hypot(tx - a.tx, ty - a.ty + 3.4) < r) return false; return true; };
  const ROAD_ANG4 = (() => { const R0 = TS(4), o2 = roadOff(R0, 2), o1 = roadOff(R0, 1); return [Math.atan2(o2, R0), Math.atan2(R0, o1), Math.atan2(o2, -R0), Math.atan2(-R0, o1)]; })();   // góc nơi đường Đông, Nam, Tây, Bắc vào núi tuyết
  const trailDist4 = (tx, ty) => {                               // lối mòn từ 2 con đường gần nhất tới mỗi tế đàn núi tuyết (cung r 207 -> 210,7)
    const ph = Math.atan2(ty, tx), r = Math.hypot(tx, ty); let best = 1e9;
    for (const a of TEDAN4) {
      const pa = Math.atan2(a.ty, a.tx);
      for (const k of axesOf(a.tx, a.ty)) {
        const s = angD(ph, ROAD_ANG4[k]) / angD(pa, ROAD_ANG4[k]);
        if (s < -0.03 || s > 1.03) continue;
        const sc = Math.min(1, Math.max(0, s)), rt = TS(4) + 4 * sc + (vnoise(sc * 3.4 + a.id * 9 + k * 31, 14.3) - 0.5) * 14 * Math.sin(Math.PI * sc);
        best = Math.min(best, Math.abs(r - rt));
      }
    }
    return best;
  };

  // ----- Núi lửa (vòng 7: r 229 -> 264 ô) + 4 TẾ ĐÀN (07/12/2026) -----
  // Ranh giới núi tuyết / núi lửa: dải sông RIVER_W ô chạy theo bờ ngoài núi tuyết (shoreR5), bến cạn bằng ĐÁ ĐEN (LROCK) ở 4 con đường. Núi lửa kéo từ sông tới bờ ngoài shoreR6 (~261 ô); ngoài đó tạm là biển, chặn đi.
  // Nền: đất nứt đỏ nâu + mảng đá đen + HỒ DUNG NHAM (lavaWet, chặn đi, chừa đường/lối mòn/sân tế đàn).
  const R_LAVA = RZ(5), TED5_SC = 0.46, ARENA5_R = 8.8;
  const shoreR6 = (tx, ty) => R_LAVA - 3 + (vnoise(tx * 0.05 + 451, ty * 0.05 + 163) - 0.5) * 4;
  // Tế đàn núi lửa: (±174, ±174) = giữa bề dày vòng (r ~246).
  const TEDAN5 = altPts(5).map(([tx, ty], i) => ({ id: i + 17, tx, ty }));
  const awayAltar5 = (tx, ty, r) => { for (const a of TEDAN5) if (Math.hypot(tx - a.tx, ty - a.ty + 3.4) < r) return false; return true; };
  const ROAD_ANG5 = (() => { const R0 = TS(5), o2 = roadOff(R0, 2), o1 = roadOff(R0, 1); return [Math.atan2(o2, R0), Math.atan2(R0, o1), Math.atan2(o2, -R0), Math.atan2(-R0, o1)]; })();   // góc nơi đường Đông, Nam, Tây, Bắc vào núi lửa
  const trailDist5 = (tx, ty) => {                               // lối mòn từ 2 con đường gần nhất tới mỗi tế đàn núi lửa (cung r 242,3 -> 246)
    const ph = Math.atan2(ty, tx), r = Math.hypot(tx, ty); let best = 1e9;
    for (const a of TEDAN5) {
      const pa = Math.atan2(a.ty, a.tx);
      for (const k of axesOf(a.tx, a.ty)) {
        const s = angD(ph, ROAD_ANG5[k]) / angD(pa, ROAD_ANG5[k]);
        if (s < -0.03 || s > 1.03) continue;
        const sc = Math.min(1, Math.max(0, s)), rt = TS(5) + 4 * sc + (vnoise(sc * 3.4 + a.id * 9 + k * 31, 14.3) - 0.5) * 14 * Math.sin(Math.PI * sc);
        best = Math.min(best, Math.abs(r - rt));
      }
    }
    return best;
  };
  // Hồ dung nham: nhiễu > LAVA_T, chỉ nằm giữa sông ranh giới và bờ ngoài, cách đường >= 4,5 ô, lối mòn >= 3,5 ô, sân tế đàn >= 3,5 ô. CHẶN đi (`lavaBlocked`: lấn ra ngoài mép nhìn thấy 0,015 để nhân vật không đứng lên dung nham).
  const LAVA_T = 0.69;
  const lavaF = (tx, ty) => { const u = tx + (vnoise(tx * 0.05 + 50, ty * 0.05 + 70) - 0.5) * 16, v = ty + (vnoise(tx * 0.05 + 90, ty * 0.05 + 30) - 0.5) * 16;   // méo toạ độ để mép hồ cong, không lộ ô lưới nhiễu
    return vnoise(u * 0.07 + 1300, v * 0.07 + 900) * 0.8 + vnoise(u * 0.19 + 1700, v * 0.19 + 1100) * 0.2; };
  const lavaOK = (tx, ty) => { const d = Math.hypot(tx, ty); return d > shoreR5(tx, ty) + RIVER_W + 3 && d < shoreR6(tx, ty) - 3 && roadDist(tx, ty) > 4.5 && trailDist5(tx, ty) > 3.5 && awayAltar5(tx, ty, ARENA5_R + 3.5); };
  const lavaWet = (tx, ty) => lavaOK(tx, ty) && lavaF(tx, ty) > LAVA_T;
  const lavaBlocked = (tx, ty) => lavaOK(tx, ty) && lavaF(tx, ty) > LAVA_T - 0.015;

  const V = COLS + 1;
  const map = new Uint8Array(V * V);
  // Sân đá (lát đá) phụ: [tâm x, tâm y, nửa rộng, nửa cao] tính bằng ô so với tâm map.
  const YARDS = [];   // (13/12/2026) bỏ sân đá ngẫu nhiên: quảng trường quy hoạch tay bằng QT_*
  // ===== QUY HOẠCH QUẢNG TRƯỜNG (13/12/2026) =====
  // Đường lưới đá lát rộng 3 ô chia quảng trường thành các khung. Mỗi NPC có 1 TRẠM [tên, x, y đáy vật nghề] (ô, so với tâm):
  // vật nghề + nhà ở phía sau, NPC đứng phía trước (y + 2,5) trên sân đá 3 ô nối ra đường phía Nam. Cột trạm: +-8,5 / +-19 / +-30,5; hàng: |y| = 9 / 19 / 29.
  // Sơ đồ người dùng vẽ (13/12/2026): đường hồng = đường lớn (trục, rộng 5 ô), đường xanh = đường nhỏ (rộng 3 ô), chấm xanh = NPC.
  // v3 (14/12/2026): dàn đều cả 4 góc, kéo 2 cột trong ra xa bục (bục rộng +-10 ô x 13 ô), đường nhỏ dọc x = +-23, ngang y = -24, -13 (Bắc) và 16, 27 (Nam).
  const QT_H = [-24, -13, 16, 27], QT_V = [-22, 22], QT_RONG = 1.5, QT_BIEN = 36.5;   // đường nhỏ ngang (y), dọc (x), nửa bề rộng, mép
  const QT_Y_DUONG = [-24, -13, 0, 16, 27, 36];                                       // tâm các đường ngang kể cả trục chính + mép Nam (để kéo sân trạm tới đường)
  const QT_COT = [-30, -12.5, 12.5, 30];                                              // tâm 4 cột trạm (2 cột ngoài hẹp hơn: vật nghề thu 0,8)
  const QT_HANG = [-29.5, -18, -7.5, 11, 22, 33];                                   // y đáy nhà của 3 hàng Bắc + 3 hàng Nam
  const QT_TRAM = [
    // Tây Bắc: lò rèn / dân cư                                  Đông Bắc: chợ
    ['Thợ rèn', QT_COT[0], QT_HANG[0]], ['Thợ khai thác', QT_COT[1], QT_HANG[0]], ['Ngư phủ', QT_COT[2], QT_HANG[0]], ['Người nuôi thú cưng', QT_COT[3], QT_HANG[0]],
    ['Đầu bếp', QT_COT[0], QT_HANG[1]], ['Dược sư', QT_COT[1], QT_HANG[1]], ['Thương nhân', QT_COT[2], QT_HANG[1]], ['Chủ trại thú cưỡi', QT_COT[3], QT_HANG[1]],
    ['Thợ may', QT_COT[0], QT_HANG[2]], ['Kho', QT_COT[1], QT_HANG[2]], ['Thợ săn', QT_COT[2], QT_HANG[2]], ['Thu thập', QT_COT[3], QT_HANG[2]],
    ['Trưởng làng', QT_COT[2], QT_HANG[3]], ['Ly Ly', QT_COT[3], QT_HANG[3]]          // Đông Nam, ngay dưới bục
  ];
  const QT_LUYEN = [-20.2, -4.8, 17.2, 25];                                             // sân luyện tập (Tây Nam, cột trong): x0, x1, y0, y1
  const qtDuong = (u, v) => {
    if (Math.abs(u) > QT_BIEN || Math.abs(v) > QT_BIEN) return false;
    for (const y of QT_H) if (Math.abs(v - y) <= QT_RONG) return true;
    for (const x of QT_V) if (Math.abs(u - x) <= QT_RONG) return true;
    return false;
  };
  const qtSan = (u, v) => {
    for (const [, x, yp] of QT_TRAM) { let y1 = 0; for (const c of QT_Y_DUONG) if (c > yp + 1) { y1 = c; break; } if (Math.abs(u - x) <= 1.5 && v >= yp - 0.4 && v <= y1) return true; }
    return u >= QT_LUYEN[0] && u <= QT_LUYEN[1] && v >= QT_LUYEN[2] && v <= QT_LUYEN[3];
  };
  (function buildMap() {
    const cx = COLS / 2, cy = COLS / 2;
    for (let r = 0; r < V; r++) {
      for (let c = 0; c < V; c++) {
        const dx = c - cx, dy = r - cy, ax = Math.abs(dx), ay = Math.abs(dy), m = Math.max(ax, ay);
        if (dx * dx + dy * dy > (R_LAVA + 11) ** 2) { map[r * V + c] = WATER; continue; }                 // xa hơn núi lửa: biển (bỏ qua tính toán cho nhanh)
        const wob =(vnoise(c * 0.35, r * 0.35) - 0.5) * 0.3 + (vnoise(c * 0.9 + 40, r * 0.9) - 0.5) * 0.1;
        const inside = m < HALF + 0.5;
        let t = GRASS;
        if (inside) {
          t = DIRT;
          if (Math.pow(ax / CORE, 4) + Math.pow(ay / CORE, 4) + wob < 1) t = STONE;          // lõi đá lát
          for (const [yx, yy, rx, ry] of YARDS)                                                // sân đá các khu
            if (Math.pow((dx - yx) / rx, 4) + Math.pow((dy - yy) / ry, 4) + wob < 1) t = STONE;
          const g = vnoise(c * 0.2 + 11, r * 0.2 + 7);                                         // mảng cỏ lốm đốm
          if (t === DIRT && (g > 0.68 || (HALF - m < 2.5 && g > 0.42))) t = GRASS;
        } else if (m < HALF + 2.5) t = DIRT;                                                   // dải đất sát chân tường ngoài
        // 2 trục đường (qua 4 cửa): đá lát trong tường, đất ngoài tường (ngoài tường uốn lượn)
        if (inside) { if (ax <= 2 || ay <= 2) t = STONE; else if ((ax === 3 || ay === 3) && t === GRASS) t = DIRT; else if (qtDuong(dx + 0.5, dy + 0.5) || qtSan(dx + 0.5, dy + 0.5)) t = STONE; }
        else {
          const rx = ay > HALF ? Math.abs(dx - roadOff(ay, 1)) : 1e9, ry = ax > HALF ? Math.abs(dy - roadOff(ax, 2)) : 1e9, rd = Math.min(rx, ry, gateDist(dx, dy));
          if (rd <= 2) t = DIRT;
          else if (rd <= 3.2 && t === GRASS && vnoise(c * 0.5, r * 0.5) > 0.35) t = DIRT;
          else if (t === GRASS && m > HALF + 3 && vnoise(c * 0.07 + 90, r * 0.07 + 30) > 0.74) t = DIRT;      // mảng đất trống giữa đồng cỏ
          const q = pondQ(dx + (vnoise(c * 0.4, r * 0.4) - 0.5) * 0.5, dy + (vnoise(c * 0.4 + 9, r * 0.4) - 0.5) * 0.5);
          if (q < 1) t = WATER; else if (q < 1.55 && t !== WATER) t = DIRT;                                   // ao + bờ đất
          const sr = shoreR(dx, dy), dd = Math.hypot(dx, dy);
          if (dd > sr + RIVER_W) {                                                                              // RỪNG RẬM (r 89 -> 124)
            const fr = shoreR2(dx, dy);
            if (dd > fr + RIVER_W) {                                                                         // ĐẦM LẦY (r 124 -> 159)
              const f3 = shoreR3(dx, dy);
              if (dd > f3 + RIVER_W) {                                                                       // SA MẠC (r 159 -> 194)
                const f4 = shoreR4(dx, dy);
                if (dd > f4 + RIVER_W) {                                                                     // NÚI TUYẾT (r 194 -> 229)
                  const f5 = shoreR5(dx, dy);
                  if (dd > f5 + RIVER_W) {                                                                   // NÚI LỬA (r 229 -> 264)
                    const f6 = shoreR6(dx, dy);
                    if (dd > f6) t = WATER;                                                                  // biển ngoài núi lửa (tạm)
                    else {
                      t = LDIRT;
                      if (vnoise(c * 0.08 + 1050, r * 0.08 + 740) > 0.72) t = LROCK;                         // mảng đá đen
                      if (rd <= 2) t = LROCK; else if (rd <= 3.2 && t === LDIRT && vnoise(c * 0.5, r * 0.5) > 0.35) t = LROCK;   // 4 con đường đá đen xuyên núi lửa
                      const td5 = trailDist5(dx, dy);                                                        // lối mòn tới tế đàn
                      if (td5 <= 1.2) t = LROCK; else if (td5 <= 2.0 && t === LDIRT && vnoise(c * 0.5 + 5, r * 0.5) > 0.4) t = LROCK;
                      if (lavaWet(dx + (vnoise(c * 0.4, r * 0.4) - 0.5) * 0.5, dy + (vnoise(c * 0.4 + 9, r * 0.4) - 0.5) * 0.5)) t = LLAVA;   // hồ dung nham
                      for (const a of TEDAN5) if (Math.hypot(dx - a.tx, dy - a.ty + 3.2) < ARENA5_R + (vnoise(c * 0.4, r * 0.4) - 0.5) * 1.6) t = LROCK;   // nền sân tế đàn đá đen
                    }
                  } else if (dd > f5) t = WATER;                                         // dải sông ranh giới núi tuyết / núi lửa; bến cạn bằng đá đen ở chỗ đường cắt qua
                  else {
                    t = NSNOW;
                    if (vnoise(c * 0.08 + 950, r * 0.08 + 640) > 0.74) t = NROCK;                            // mảng đá nền lộ
                    if (vnoise(c * 0.07 + 1000, r * 0.07 + 700) > 0.80) t = NICE;                            // mảng băng
                    if (rd <= 2) t = NROCK; else if (rd <= 3.2 && t === NSNOW && vnoise(c * 0.5, r * 0.5) > 0.35) t = NROCK;   // 4 con đường đá lộ xuyên núi tuyết
                    const td4 = trailDist4(dx, dy);                                                          // lối mòn tới tế đàn
                    if (td4 <= 1.2) t = NROCK; else if (td4 <= 2.0 && t === NSNOW && vnoise(c * 0.5 + 5, r * 0.5) > 0.4) t = NROCK;
                    for (const a of TEDAN4) if (Math.hypot(dx - a.tx, dy - a.ty + 3.2) < 8.8 + (vnoise(c * 0.4, r * 0.4) - 0.5) * 1.6) t = NROCK;   // nền sân tế đàn đá lộ
                  }
                } else if (dd > f4) t = WATER;                                            // dải sông ranh giới sa mạc / núi tuyết; bến cạn bằng băng ở chỗ đường cắt qua
                else {
                  t = DSAND;
                  if (vnoise(c * 0.07 + 700, r * 0.07 + 410) > 0.62) t = DCRACK;                             // mảng đất nứt đỏ
                  if (vnoise(c * 0.09 + 800, r * 0.09 + 520) > 0.80) t = DROCK;                              // cao nguyên đá
                  const oq = oasisQ(dx + (vnoise(c * 0.4, r * 0.4) - 0.5) * 0.5, dy + (vnoise(c * 0.4 + 9, r * 0.4) - 0.5) * 0.5);
                  if (oq < 1) t = DOASIS; else if (oq < 1.8) t = DSAND;                                      // ốc đảo + bờ cát
                  if (rd <= 2) t = DCRACK; else if (rd <= 3.2 && t === DSAND && vnoise(c * 0.5, r * 0.5) > 0.35) t = DCRACK;   // 4 con đường đất nứt xuyên sa mạc
                  const td3 = trailDist3(dx, dy);                                                            // lối mòn tới tế đàn
                  if (td3 <= 1.2) t = DCRACK; else if (td3 <= 2.0 && t === DSAND && vnoise(c * 0.5 + 5, r * 0.5) > 0.4) t = DCRACK;
                  for (const a of TEDAN3) if (Math.hypot(dx - a.tx, dy - a.ty + 3.2) < 8.8 + (vnoise(c * 0.4, r * 0.4) - 0.5) * 1.6) t = DROCK;   // nền sân tế đàn lát đá
                  if ((dd < f3 + RIVER_W + 1.6 || dd > f4 - 1.8) && t === DOASIS) t = DSAND;                 // bờ hai mép không có nước
                }
              } else if (dd > f3) t = WATER;                                             // dải sông ranh giới đầm lầy / sa mạc; bến cạn bằng đá lát ở chỗ đường cắt qua
              else {
                t = SMUD;
                if (swWet(dx, dy)) t = SWATER;                                                               // hồ nước đục
                if (poolQ(dx, dy) < 1) t = poolKind ? SGREEN : SPURP;                                        // vũng độc
                if (rd <= 2) t = FDIRT; else if (rd <= 3.2 && t === SMUD && vnoise(c * 0.5, r * 0.5) > 0.35) t = FDIRT;   // 4 con đường đất xuyên đầm lầy
                const td2 = trailDist2(dx, dy);                                                              // lối mòn tới tế đàn
                if (td2 <= 1.2) t = FDIRT; else if (td2 <= 2.0 && t === SMUD && vnoise(c * 0.5 + 5, r * 0.5) > 0.4) t = FDIRT;
                for (const a of TEDAN2) if (Math.hypot(dx - a.tx, dy - a.ty + 3.2) < 8.8 + (vnoise(c * 0.4, r * 0.4) - 0.5) * 1.6) t = FDIRT;   // nền sân tế đàn
                if ((dd < fr + RIVER_W + 1.6 || dd > f3 - 1.8) && (t === SMUD || t === SWATER)) t = FDIRT;   // bờ đất hai mép
              }
            } else if (dd > fr) t = WATER;                                               // dải sông ranh giới rừng / đầm lầy; bến cạn bằng đá rêu ở chỗ đường cắt qua
            else {
              t = FGRASS;
              if (vnoise(c * 0.085 + 120, r * 0.085 + 60) > 0.70) t = FDIRT;                                // mảng đất mục có rễ
              if (vnoise(c * 0.08 + 300, r * 0.08 + 200) > 0.76) t = FMUD;                                  // vũng bùn
              if (rd <= 2) t = FDIRT; else if (rd <= 3.2 && t === FGRASS && vnoise(c * 0.5, r * 0.5) > 0.35) t = FDIRT;   // 4 con đường đất xuyên rừng
              const td = trailDist(dx, dy);                                                                  // lối mòn tới tế đàn
              if (td <= 1.2) t = FDIRT; else if (td <= 2.0 && t === FGRASS && vnoise(c * 0.5 + 5, r * 0.5) > 0.4) t = FDIRT;
              for (const a of TEDAN) if (Math.hypot(dx - a.tx, dy - a.ty + 1) < ARENA_R + (vnoise(c * 0.4, r * 0.4) - 0.5) * 1.6) t = FMOSS;   // sân tế đàn lát đá rêu
              if ((dd < sr + RIVER_W + 1.6 || dd > fr - 1.8) && (t === FGRASS || t === FMUD)) t = FDIRT;       // bờ đất hai mép
            }
          } else if (dd > sr) t = WATER;                                                 // dải sông ranh giới; bến cạn bằng đá rêu ở chỗ đường cắt qua
          else if (dd > sr - 2.4 && t !== WATER) t = DIRT;                                                   // bờ đất phía đồng cỏ                            // biển ngoài đồng cỏ + bờ đất
          { const gd = gateDist(dx, dy);                                                                       // NỀN LÁT quanh cổng + ĐƯỜNG MÒN lát đá dẫn từ đường tới trước bậc thang (cổng không lơ lửng, người chơi thấy lối vào)
            if (gd <= 0.5 && t !== WATER) { let ri = 0; for (let q = 0; q < 5; q++) if (dd > SHORE[q](dx, dy) + RIVER_W) ri = q + 1; t = GATE_PAVE[ri]; } }
        }
        map[r * V + c] = t;
      }
    }
  })();

  // Nhiễu giá trị tuần hoàn (chu kỳ 4 ô) để ô cùng chữ ký ghép liền nhau, mép gợn tự nhiên.
  const pnoise = (x, y, P) => {
    const ix = Math.floor(x), iy = Math.floor(y), fx = smooth(x - ix), fy = smooth(y - iy);
    const m = n => ((n % P) + P) % P;
    const a = hash(m(ix), m(iy)), b = hash(m(ix + 1), m(iy)), c = hash(m(ix), m(iy + 1)), d = hash(m(ix + 1), m(iy + 1));
    return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
  };

  // Cắt 1 loại nền (hàng row của lưới 4x3, ô đầu) -> ô 256x256 liền mạch, đã hạ màu. Trả mảng RGBA.
  // Ô gốc cao hơn rộng nên ép về vuông; chỉ dùng ô đầu vì ghép lẫn các biến thể sẽ lộ đường nối.
  function groundTex(img, row, mute, frac = 1, col = 0, rect = null) {   // rect = [x0, y0, x1, y1] phần của ô nguồn (0..1) cắt rồi phóng to ra cả ô (để lấy vùng sạch, không dính vật in sẵn)
    const cw = img.width / 4, ch = img.height / 3;
    const c = document.createElement('canvas'); c.width = c.height = TEX;
    const g = c.getContext('2d', { willReadFrequently: true });
    g.imageSmoothingQuality = 'high';
    const y0 = Math.round(row * ch) + 3, y1 = Math.round((row + frac) * ch) - 3;
    if (rect) g.drawImage(img, (col + rect[0]) * cw, (row + rect[1]) * ch, (rect[2] - rect[0]) * cw, (rect[3] - rect[1]) * ch, 0, 0, TEX, TEX);
    else g.drawImage(img, Math.round(col * cw) + 3, y0, Math.round(cw) - 6, y1 - y0, 0, 0, TEX, TEX);
    const a = g.getImageData(0, 0, TEX, TEX).data, out = new Uint8ClampedArray(a.length), H = TEX / 2;
    const wgt = i => { const t = (i + 0.5) / TEX, d = Math.min(t, 1 - t) / SEAM_F; return smoothstep(d); };
    for (let y = 0; y < TEX; y++) {
      for (let x = 0; x < TEX; x++) {
        const m = Math.min(wgt(x), wgt(y)), i = (y * TEX + x) * 4;
        const j = (((y + H) % TEX) * TEX + (x + H) % TEX) * 4; // bản dịch nửa ô: viền tự khớp khi lặp
        const r = a[i] * m + a[j] * (1 - m), gg = a[i + 1] * m + a[j + 1] * (1 - m), b = a[i + 2] * m + a[j + 2] * (1 - m);
        const l = 0.299 * r + 0.587 * gg + 0.114 * b;
        out[i] = (l + (r - l) * mute[0]) * mute[1];
        out[i + 1] = (l + (gg - l) * mute[0]) * mute[1];
        out[i + 2] = (l + (b - l) * mute[0]) * mute[1];
        out[i + 3] = 255;
      }
    }
    return out;
  }

  // Ảnh vẽ nền hồng (#FF00FF + bóng tím) -> canvas nền trong suốt, khử viền hồng, hạ màu.
  // crop = true: cắt sát vào vật; crop = false: giữ nguyên khổ (cho bảng nhiều vật).
  // Vật CÓ màu tím / hồng thật (nấm, hoa, quả, sen, đá núi lửa...): cách tách thường coi tím / hồng là nền nên bị thủng.
  // Trong khung các vật này chỉ xoá màu nền hồng (và bóng hồng) loang liền từ pixel hồng tươi; màu khác giữ nguyên. kieu 2 = thêm bỏ bóng xanh tím (lá sen).
  // Chỉ áp cho vật khai trong danh sách: cành khô / rào / nhà / cây có nhiều khe hở nhỏ, cách thường sạch hơn.
  function giuMauTim(p, al, vien, w, r, kieu) {
    const [rx, ry, rw, rh] = r, n = rw * rh, ung = new Uint8Array(n), nen = new Uint8Array(n), hang = [];
    for (let y = 0; y < rh; y++) for (let x = 0; x < rw; x++) {
      const j = ((ry + y) * w + rx + x) * 4, R = p[j], G = p[j + 1], B = p[j + 2], lo = Math.min(R, B), hi = Math.max(R, B), d = Math.abs(R - B), k = y * rw + x;
      if ((lo > 60 && G < lo * 0.25 && d < hi * 0.2) || (G <= 30 && R >= 60 && B >= R && B <= 200 && B - R <= 72 && G < B * 0.2)) {
        ung[k] = 1; if (G < 22 && lo > 170 && d <= hi * 0.18) { nen[k] = 1; hang.push(k); }
      }
    }
    while (hang.length) {
      const k = hang.pop(), x = k % rw;
      for (const q of [x > 0 ? k - 1 : -1, x < rw - 1 ? k + 1 : -1, k - rw, k + rw]) if (q >= 0 && q < n && ung[q] && !nen[q]) { nen[q] = 1; hang.push(q); }
    }
    for (let y = 0; y < rh; y++) for (let x = 0; x < rw; x++) {
      const i = (ry + y) * w + rx + x, j = i * 4, R = p[j], G = p[j + 1], B = p[j + 2], k = y * rw + x;
      if (nen[k] || (kieu === 2 && B > R && G < 45 && B > 90)) { al[i] = 0; continue; }
      let gan = false;
      for (let dy = -2; dy <= 2 && !gan; dy++) for (let dx = -2; dx <= 2; dx++) {
        const X = x + dx, Y = y + dy; if (X >= 0 && Y >= 0 && X < rw && Y < rh && nen[Y * rw + X]) { gan = true; break; }
      }
      const la = gan && (Math.abs(R - B) < Math.max(R, B) * 0.3 || (G < 60 && B > 90 && R > 170));   // viền pha nền: xử lý như cũ
      if (!la) al[i] = 1;
      vien[i] = la ? 1 : 2;                                  // 2 = màu thật của vật: không khử viền hồng
    }
  }
  function keyOut(img, mute, crop = true, tim = []) {
    const w = img.width, h = img.height;
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const g = c.getContext('2d', { willReadFrequently: true });
    g.drawImage(img, 0, 0);
    const id = g.getImageData(0, 0, w, h), p = id.data, n = w * h;
    const al = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const m = Math.min(p[i * 4], p[i * 4 + 2]) - p[i * 4 + 1];            // độ "hồng"
      al[i] = 1 - Math.min(1, Math.max(0, (m - 35) / 40));
    }
    const vien = new Uint8Array(n);
    for (const [r, kieu] of tim) giuMauTim(p, al, vien, w, r, kieu);
    const erode = src => { // min 3x3
      const o = new Float32Array(n);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        let v = 1;
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
          const X = x + dx, Y = y + dy;
          if (X < 0 || Y < 0 || X >= w || Y >= h) continue;
          const q = src[Y * w + X]; if (q < v) v = q;
        }
        o[y * w + x] = v;
      }
      return o;
    };
    const near = erode(erode(al)); // < 1 nghĩa là trong vòng 2 px quanh nền
    let x0 = w, y0 = h, x1 = 0, y1 = 0;
    for (let i = 0; i < n; i++) {
      let r = p[i * 4], gg = p[i * 4 + 1], b = p[i * 4 + 2];
      if (near[i] < 0.99 && al[i] > 0 && vien[i] !== 2) { const cap = gg + 18; if (r > cap) r = cap; if (b > cap) b = cap; } // khử viền hồng
      const l = 0.299 * r + 0.587 * gg + 0.114 * b;
      p[i * 4] = (l + (r - l) * mute[0]) * mute[1];
      p[i * 4 + 1] = (l + (gg - l) * mute[0]) * mute[1];
      p[i * 4 + 2] = (l + (b - l) * mute[0]) * mute[1];
      p[i * 4 + 3] = Math.round(al[i] * 255);
      if (al[i] > 0.05) { const x = i % w, y = (i / w) | 0; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    }
    g.putImageData(id, 0, 0);
    if (!crop) return c;
    const o = document.createElement('canvas'); o.width = x1 - x0 + 1; o.height = y1 - y0 + 1;
    o.getContext('2d').drawImage(c, x0, y0, o.width, o.height, 0, 0, o.width, o.height);
    o.ox = x0; o.oy = y0;                                       // điểm cắt trong ảnh gốc
    return o;
  }
  const mkCell = () => { const c = document.createElement('canvas'); c.width = c.height = CELL; return c; };
  const smoothstep = t => { t = t < 0 ? 0 : t > 1 ? 1 : t; return t * t * (3 - 2 * t); };

  // Ghép sẵn từng ô map (cache theo 4 đỉnh + pha 4x4 của nhiễu).
  function buildCells(texData) {
    const cache = new Map(), cells = new Array(COLS * COLS), plain = {};
    const plainCell = (T, px, py) => { // ô thuần 1 loại, lấy đúng pha của ô nền 2x2
      const k = T + '/' + px + '/' + py;
      if (!plain[k]) {
        const cv = mkCell(), g = cv.getContext('2d'), id = g.createImageData(CELL, CELL), d = texData[T];
        for (let y = 0; y < CELL; y++) for (let x = 0; x < CELL; x++) {
          const i = ((py * CELL + y) * TEX + px * CELL + x) * 4, o = (y * CELL + x) * 4;
          id.data[o] = d[i]; id.data[o + 1] = d[i + 1]; id.data[o + 2] = d[i + 2]; id.data[o + 3] = 255;
        }
        g.putImageData(id, 0, 0); plain[k] = cv;
      }
      return plain[k];
    };
    const make = (r, c) => {
      {
        const tl = map[r * V + c], tr = map[r * V + c + 1], bl = map[(r + 1) * V + c], br = map[(r + 1) * V + c + 1];
        if (tl === tr && tl === bl && tl === br) return (cells[r * COLS + c] = plainCell(tl, c & 1, r & 1));
        const key = tl + ',' + tr + ',' + bl + ',' + br + '|' + (c & 3) + (r & 3);   // có dấu phẩy vì id nền có 2 chữ số
        let cv = cache.get(key);
        if (!cv) {
          cv = mkCell();
          const g = cv.getContext('2d'), id = g.createImageData(CELL, CELL), out = id.data;
          const types = [...new Set([tl, tr, bl, br])].sort((a, b) => a - b);
          const px = c & 1, py = r & 1;
          for (let y = 0; y < CELL; y++) {
            const fy = (y + 0.5) / CELL, gy = ((r & 3) + fy) * 2;
            for (let x = 0; x < CELL; x++) {
              const fx = (x + 0.5) / CELL, gx = ((c & 3) + fx) * 2;
              const n = (pnoise(gx, gy, 8) * 0.65 + pnoise(gx * 2, gy * 2, 16) * 0.35 - 0.5) * 2 * EDGE_NOISE;
              const wTL = (1 - fx) * (1 - fy), wTR = fx * (1 - fy), wBL = (1 - fx) * fy, wBR = fx * fy;
              const i = ((py * CELL + y) * TEX + px * CELL + x) * 4;
              let R = texData[types[0]][i], G = texData[types[0]][i + 1], B = texData[types[0]][i + 2];
              for (let k = 1; k < types.length; k++) {
                const t = types[k];
                const w = (tl === t ? wTL : 0) + (tr === t ? wTR : 0) + (bl === t ? wBL : 0) + (br === t ? wBR : 0);
                const a = smoothstep(0.5 + (w - 0.5 + n) / EDGE_SOFT);
                const d = texData[t];
                R += (d[i] - R) * a; G += (d[i + 1] - G) * a; B += (d[i + 2] - B) * a;
              }
              const o = (y * CELL + x) * 4;
              out[o] = R; out[o + 1] = G; out[o + 2] = B; out[o + 3] = 255;
            }
          }
          g.putImageData(id, 0, 0);
          cache.set(key, cv);
        }
        return (cells[r * COLS + c] = cv);
      }
    };
    return (r, c) => cells[r * COLS + c] || make(r, c);   // dựng ô nền khi cần (map to nên không dựng sẵn hết)
  }

  // ===== Vật trang trí rời =====
  // Khung cắt [x, y, rộng, cao] (px ảnh gốc) của từng vật trong 2 tấm ảnh; đo bằng tách vùng liền nhau.
  const R1 = { // map/quang-truong/vat.png
    quan: [29, 40, 486, 437], bang: [568, 105, 388, 348], thung: [1014, 249, 280, 187], hop: [1333, 258, 168, 190],
    ghe1: [520, 557, 348, 128], lua: [69, 618, 376, 247], duoc1: [1073, 536, 129, 361], duoc2: [1345, 536, 125, 361],
    ghe2: [553, 769, 365, 130]
  };
  const R2 = { // map/quang-truong/vat-2.png
    // nhà ở, công trình
    nha: [12, 24, 318, 250], leu: [332, 24, 226, 250], hang: [560, 43, 282, 231], thap: [846, 11, 164, 257],
    // cổng, tường, hàng rào
    congGo: [1032, 30, 251, 232], tuongGai: [1289, 57, 238, 207], tuong1: [12, 291, 235, 147], tuong2: [261, 288, 225, 151],
    rao1: [505, 306, 193, 131], rao2: [723, 312, 184, 125], vomDa: [924, 281, 258, 172], vomDa2: [1185, 300, 209, 152],
    totem: [1403, 285, 111, 177],
    // lò, rèn, giếng, giá treo
    lo1: [9, 456, 218, 199], lo2: [233, 459, 251, 195], ren1: [497, 463, 285, 193], ren2: [793, 463, 224, 197],
    gieng: [1034, 467, 157, 186], giaTreo: [1195, 467, 202, 186], giaDa: [1402, 484, 123, 170],
    // đồ dùng
    co: [11, 672, 151, 143], xeCo: [179, 681, 181, 132], xeGo: [374, 699, 148, 113], thungBinh: [534, 685, 148, 127],
    binh: [690, 720, 72, 93], hop1: [778, 704, 96, 99], hop2: [882, 726, 77, 76], coCo: [965, 672, 83, 167],
    bien: [1071, 672, 72, 167], chong: [1163, 707, 141, 108], bia: [1308, 674, 102, 159], daDong: [1414, 723, 112, 98],
    // nền đá, bậc thang, đá, bụi
    bacDa: [184, 822, 204, 95], bucDa: [401, 857, 177, 59], vongDa: [704, 834, 216, 93], goc: [950, 861, 107, 58],
    bui1: [1306, 844, 105, 70], bui2: [1428, 855, 89, 62], bui3: [1077, 936, 92, 72], bui4: [1427, 939, 87, 64],
    da1: [11, 914, 137, 94], da2: [15, 836, 159, 78], da3: [160, 942, 135, 66], xuong: [1293, 920, 117, 85]
  };

  const R3 = { // map/dong-co/vat.png (bộ vật đồng cỏ mới 06/12/2026: cây, bụi, hoa, đá, rào, giếng, xe, rơm...)
    // cây, bụi
    cay1: [11, 10, 304, 367], cay2: [328, 10, 305, 366], cay3: [647, 36, 260, 341], cay4: [918, 72, 217, 296], bui1: [1147, 122, 140, 126], bui2: [1294, 139, 109, 106], buiQua: [1410, 122, 114, 123],
    // hoa, cỏ, quả
    hoaDo: [19, 396, 153, 113], hoaTim: [196, 397, 140, 112], hoaTrang: [356, 401, 136, 103], hoaVang: [511, 402, 126, 101], hoaHong: [655, 401, 133, 103], co1: [808, 408, 109, 81], huongNho: [937, 400, 97, 87], huong: [1051, 374, 96, 112], hoaLy: [1162, 374, 86, 112], quaXanh: [1262, 377, 125, 118], quaDo: [1398, 374, 126, 126],
    // đá, rào, cổng, biển, rơm
    daRem1: [11, 533, 170, 107], da2: [193, 558, 105, 79], da3: [311, 569, 89, 75], da4: [410, 601, 64, 41], rao1: [486, 547, 246, 99], congVom: [746, 510, 210, 141], rao2: [971, 547, 177, 100], bienChi: [1159, 503, 110, 154], rom2: [1430, 554, 95, 94], rom1: [1273, 539, 152, 125],
    // giếng, chuồng, xe, thùng, gốc, nấm
    gieng: [11, 648, 243, 204], chuong: [272, 678, 256, 158], xeHong: [553, 687, 232, 155], xeRom: [807, 682, 228, 161], thung: [1058, 693, 133, 138], goc: [1202, 692, 177, 151], namDo: [1391, 698, 133, 143],
    // bụi hoa, đá rêu, cỏ
    bo1: [18, 873, 169, 126], bo2: [198, 865, 154, 131], boQua: [364, 862, 169, 134], boTim: [546, 870, 167, 131], boVang: [726, 866, 150, 132], boDo: [893, 866, 149, 135], boTrang: [1058, 871, 154, 125], daRem2: [1225, 899, 170, 100], co2: [1409, 874, 114, 121]
  };

  const R4 = { // map/rung-ram/vat.png (rừng rậm, 32 vật, đo bằng tách vùng liền nhau 06/12/2026)
    // cây to
    cay1: [8, 10, 332, 370], cay2: [345, 8, 321, 384], cay3: [669, 10, 336, 385], cayCo: [1006, 34, 177, 350], cay4: [1164, 61, 219, 320], day: [1389, 44, 138, 349],
    // đá, rễ, thân gỗ, gốc
    daTo: [8, 390, 239, 171], daNho: [264, 435, 168, 125], daNhon: [447, 407, 172, 152], reCay: [631, 396, 291, 165], thanGo: [937, 402, 318, 158], goc: [1270, 394, 257, 166],
    // dương xỉ, lá to, hoa, bụi gai
    duong1: [8, 577, 243, 152], hoaDoLa: [260, 568, 217, 159], duong2: [496, 577, 197, 149], gai: [703, 573, 208, 158], hoaTrang: [925, 579, 199, 148], laTo: [1136, 568, 207, 154], hoaDo2: [1352, 568, 174, 153],
    // nấm, gốc rỗng, đá rêu, xương
    thanNam: [13, 741, 261, 121], namTo: [304, 743, 143, 119], namNho: [474, 783, 123, 78], gocRong: [617, 746, 167, 125], daRem: [807, 755, 218, 116], soTrau: [1040, 728, 231, 127], xuongSuon: [1292, 744, 229, 106],
    // dương xỉ, cỏ, ao nhỏ, thân gỗ, đá ếch, hoa tím, đá cao
    duong3: [8, 869, 220, 143], co1: [240, 868, 160, 143], ao: [414, 894, 200, 116], thanGo2: [630, 880, 193, 126], daEch: [838, 889, 173, 118], hoaTim: [1029, 882, 145, 128], duong4: [1184, 857, 188, 153], daCao: [1377, 854, 145, 157]
  };
  const R5 = { tedan: [32, 12, 1473, 991] };      // map/rung-ram/tedan.png: TẾ ĐÀN = gốc cây khổng lồ có hang, chỗ spawn boss (mỗi vùng 4 cái)
  const R6 = { // map/dam-lay/vat.png (đầm lầy, đo bằng tách vùng liền nhau 06/12/2026)
    // cây (4), sậy (2)
    cay1: [10, 10, 388, 411], cay2: [402, 16, 307, 406], cay3: [710, 11, 341, 414], cay4: [1063, 20, 300, 402], duoi1: [1380, 40, 146, 196], duoi2: [1380, 250, 142, 171],
    // lá to, dương xỉ, cỏ đuôi mèo, sen, nấm tím/xanh
    laTo: [14, 440, 222, 169], duong: [251, 446, 245, 164], coDuoi: [512, 435, 183, 173], senTo: [726, 446, 231, 160], senNho: [964, 484, 126, 106], namTim: [1118, 445, 192, 163], namXanh: [1336, 441, 180, 167],
    // vũng độc, bến gỗ, thân gỗ rỗng
    hoPhuy: [13, 627, 261, 141], hoXanh: [288, 633, 242, 140], banBe1: [548, 613, 314, 188], banBe2: [887, 625, 262, 150], thanGo: [1167, 631, 352, 165],
    // đá, hoa tím, nấm nâu, cụm sen
    daTo: [9, 786, 257, 193], daNho: [283, 825, 202, 149], hoaTim: [504, 810, 166, 171], da3: [689, 813, 232, 171], namNau: [944, 829, 121, 139], daBe: [1083, 852, 193, 118], sen2: [1296, 830, 231, 151]
  };
  const R8 = { // map/sa-mac/vat.png (sa mạc, đo bằng tách vùng liền nhau 07/12/2026)
    // xương rồng (3 cao, tròn, 2 cụm tròn, lê gai), đá đỏ
    xr1: [17, 31, 157, 234], xr2: [177, 20, 125, 236], xr3: [310, 20, 198, 237], xrTron: [526, 77, 141, 149], xrNhom: [677, 56, 190, 193], xrNhom2: [867, 55, 162, 193], xrGai: [1023, 17, 147, 242],
    daLon: [1185, 20, 227, 223], daNhon: [1422, 100, 106, 120], daPhien1: [10, 269, 329, 177], daPhien2: [355, 285, 220, 161], daCum: [586, 279, 173, 129], daVien1: [622, 410, 61, 36], daVien2: [700, 415, 69, 32],
    // bụi khô, cỏ khô, cây khô, bụi cành
    bui1: [779, 289, 160, 154], bui2: [957, 293, 155, 148], buiCo: [1125, 289, 150, 157], cayKho1: [1282, 253, 238, 250], cayKho2: [15, 461, 297, 221], buiKho1: [310, 479, 182, 186], buiKho2: [505, 476, 207, 151],
    // xương thú
    soBo: [734, 479, 156, 126], xuongSuon: [909, 471, 193, 132], soNho: [1124, 502, 114, 99], xuongDui: [1245, 511, 97, 72], xuongBe: [1331, 562, 52, 43], suonNho: [1394, 520, 122, 83],
    // bình gốm, cột + cổng tàn tích
    binh1: [24, 697, 149, 154], binhVo: [222, 711, 200, 133], binh2: [428, 715, 100, 123], binhDo: [548, 721, 214, 130], cot1: [776, 621, 154, 238], cotGay: [943, 645, 138, 206], cotThap: [1094, 690, 145, 161], cong: [1251, 627, 276, 228],
    // đá + cỏ, thùa, lê gai hoa, hoa vàng, đá dẹt, bụi hoa hồng
    daCo: [11, 868, 205, 133], thua1: [229, 868, 128, 129], thua2: [364, 865, 157, 136], lePhai: [537, 869, 174, 131], hoaVang: [721, 868, 158, 136], daBui: [889, 868, 240, 131], daDet1: [1142, 895, 124, 65], daDet2: [1254, 945, 102, 52], hoaHong: [1374, 869, 147, 131]
  };
  const R7 = { tedan: [16, 15, 1504, 990] };      // map/dam-lay/tedan.png: TẾ ĐÀN ĐẦM LẦY = nền tròn có vạc độc, 3 cột tô-tem, xương, nấm khổng lồ (chỗ spawn boss, 4 cái)
  const R9 = { tedan: [11, 10, 1513, 1000] };     // map/sa-mac/tedan.png: TẾ ĐÀN SA MẠC = sọ + sừng + xương sườn khổng lồ, vòng ma pháp đỏ, 5 bia chữ, bậc thang phía Nam (chỗ spawn boss, 4 cái)
  const R10 = { // map/nui-tuyet/vat-gon.png (núi tuyết, 28 vật, đóng gói lại từ vat.png cho khung cắt không dính vật bên cạnh, 07/12/2026)
    // thông tuyết (3), cây trụi (2), pha lê băng lớn
    thong1: [10, 10, 319, 419], thong2: [339, 10, 255, 413], thong3: [604, 10, 231, 406], cayTrui1: [845, 10, 265, 408], cayTrui2: [1120, 10, 284, 403], phaLeLon: [10, 439, 181, 341],
    // bụi tuyết, pha lê, đá phủ tuyết, bụi quả đỏ
    buiTuyet1: [201, 439, 188, 163], phaLe1: [399, 439, 167, 166], daTo: [576, 439, 226, 161], phaLe2: [812, 439, 130, 156], buiQua: [952, 439, 183, 156], daVua: [1145, 439, 183, 137], buiTuyet2: [10, 790, 200, 136], daNho: [220, 790, 131, 95],
    // biển chỉ đường, pha lê, khúc gỗ, đống tuyết
    bien3: [361, 790, 154, 183], phaLe3: [525, 790, 177, 176], bien2: [712, 790, 125, 162], gocLon: [847, 790, 320, 154], goc2: [1177, 790, 245, 138], dongTuyet1: [10, 983, 241, 117], dongTuyet2: [261, 983, 197, 86],
    // cỏ băng, cụm pha lê, bụi lớn, cành trụi, tháp đá, đá lớn
    coBang1: [468, 983, 204, 195], phaLeCum: [682, 983, 205, 192], buiLon: [897, 983, 265, 188], canhTrui: [1172, 983, 174, 184], thapDa: [1356, 983, 162, 181], coBang2: [10, 1188, 205, 179], daLon: [225, 1188, 238, 169]
  };
  const R14 = { // map/quang-truong/vat-npc.png (13/12/2026): vật nghề của 9 NPC, đo bằng tách vùng liền nhau
    mo: [52, 27, 401, 294], det: [553, 22, 420, 306], bep: [1045, 18, 457, 312], thuoc: [32, 357, 443, 305], san: [533, 354, 471, 309],
    hai: [1066, 378, 438, 285], ca: [35, 690, 419, 308], trai: [507, 684, 517, 315], kho: [1047, 720, 461, 275]
  };
  const R15 = { // map/quang-truong/luyen-tap.png (13/12/2026): đồ khu luyện tập + trang trí (nom3 = 3 hình nộm dính nhau, KHÔNG dùng)
    giaVuKhi: [40, 35, 351, 305], giaGiap: [444, 34, 332, 311], giaKhien: [826, 34, 356, 317], coSung: [1275, 22, 199, 340], bia3: [30, 361, 355, 292],
    nom3: [428, 367, 469, 294], giaCung: [912, 386, 259, 281], quayThuoc: [1212, 368, 298, 300], bangTin: [27, 682, 393, 314], chauLua: [449, 686, 192, 312],
    daSo: [667, 710, 252, 282], raoCo: [935, 770, 295, 177], biaTam: [1238, 718, 283, 269]
  };
  const R16 = { nom: [191, 14, 928, 1166] };      // map/quang-truong/hinh-nom.png: 1 hình nộm rơm (bia test sát thương)
  const R17 = { da: [19, 94, 312, 322], dong: [366, 90, 318, 326], bac: [721, 100, 314, 313], vang: [1067, 94, 318, 322], kimCuong: [19, 536, 313, 323], lucBao: [369, 539, 315, 321], hacDiem: [717, 521, 317, 341], dungNham: [1067, 537, 316, 325] };   // map/mo-quang/quang.png (15/12/2026): 8 mỏ quặng đào bằng Cúp (nhat.js bảng MO); tấm số 17
  const R13 = { tedan: [10, 10, 1514, 990] };      // map/nui-lua/tedan.png: TẾ ĐÀN NÚI LỬA = sàn tròn lát đá có vòng ma pháp (thái cực) phát sáng, 3 bia đá khổng lồ có sừng + xích phía sau, 2 chậu lửa, 2 bia + sọ thú phía trước, bậc thang phía Nam (chỗ spawn boss, 4 cái)
  const R11 = { tedan: [7, 13, 1522, 990] };      // map/nui-tuyet/tedan.png: TẾ ĐÀN NÚI TUYẾT = nền tròn lát đá có bông tuyết phát sáng, 9 bia đá khắc ký tự, khối pha lê băng khổng lồ phía sau, bậc thang phía Nam (chỗ spawn boss, 4 cái)
  const R12 = { // map/nui-lua/vat-gon.png (núi lửa, 34 vật, đóng gói lại từ vat.png cho khung cắt không dính vật bên cạnh, 07/12/2026)
    // gò dung nham lớn (2), cột rune (3), cổng vòm đá
    goCao1: [10, 10, 324, 222], goCao2: [344, 10, 302, 234], cotRune1: [656, 10, 146, 240], cotRune2: [812, 10, 143, 198], cotRune3: [965, 10, 172, 251], congVom: [1147, 10, 328, 252],
    // chậu lửa (3), núi lửa nhỏ phun khói, cụm đá cháy, pha lê đỏ (2), cây khô cháy
    chauLua1: [10, 272, 157, 238], chauLua2: [177, 272, 184, 225], chauLua3: [371, 272, 159, 189], nuiLuaNho: [540, 272, 204, 173], cumDaChay: [754, 272, 157, 165], phaLeLon: [921, 272, 154, 186], phaLeNho: [1085, 272, 125, 154], cayKho1: [1220, 272, 210, 207],
    // tàn tích (3), bệ tròn rune (2), bia đá (2), tường tàn tích
    tanTich1: [10, 520, 246, 136], tanTich2: [266, 520, 139, 141], tanTich3: [1372, 520, 128, 139], benTron: [415, 520, 255, 149], benNho: [680, 520, 155, 125], bia1: [845, 520, 65, 146], bia2: [920, 520, 131, 152], tuongTanTich: [1061, 520, 301, 157],
    // cây khô cháy (3), cụm đá pha lê, đá pha lê + bệ, bậc thang, bia xoắn
    cayKho2: [10, 687, 228, 199], cayKho3: [248, 687, 222, 194], cayKho4: [480, 687, 248, 199], cumDaPhaLe: [738, 687, 245, 172], daPhaLeBe: [993, 687, 189, 161], bacThang: [1192, 687, 189, 152], biaXoay: [1391, 687, 131, 173],
    // đống đá nứt dung nham (5)
    dongDa1: [10, 896, 317, 151], dongDa2: [337, 896, 187, 105], dongDa3: [534, 896, 244, 130], dongDa4: [788, 896, 341, 129], dongDa5: [1139, 896, 322, 138]
  };
  const EYEB = [];                                // vị trí bụi mắt đỏ (hiệu ứng, dựng lúc nạp ảnh)

  // ----- Bố cục thế giới: toạ độ tính bằng Ô so với tâm map (x sang phải, y xuống), y = chân vật -----
  const D = [];                                   // [sheet, khung, x px, y px, tỉ lệ, bóng(tùy chọn), lật ngang]
  const place = [];                               // vòng chiếm chỗ [x, y, r] để rải vật nhỏ không đè lên nhau
  const SOL = [];                                 // chân vật cản đường: {k:'e'|'r', x, y(đáy), hw, d(sâu), cy}
  const mid = WORLD / 2;
  const SHEET = new Map();                        // khung -> tấm ảnh (1 hoặc 2), để add() không phải ghi số tấm
  for (const k in R1) SHEET.set(R1[k], 1);
  for (const k in R2) SHEET.set(R2[k], 2);
  for (const k in R3) SHEET.set(R3[k], 3);
  for (const k in R4) SHEET.set(R4[k], 4);
  SHEET.set(R5.tedan, 5);
  for (const k in R6) SHEET.set(R6[k], 6);
  SHEET.set(R7.tedan, 7);
  for (const k in R8) SHEET.set(R8[k], 8);
  SHEET.set(R9.tedan, 9);
  for (const k in R10) SHEET.set(R10[k], 10);
  SHEET.set(R11.tedan, 11);
  for (const k in R12) SHEET.set(R12[k], 12);
  SHEET.set(R13.tedan, 13);
  for (const k in R14) SHEET.set(R14[k], 14);
  for (const k in R15) SHEET.set(R15[k], 15);
  SHEET.set(R16.nom, 16);
  for (const k in R17) SHEET.set(R17[k], 17);

  // Chân vật (va chạm): [bề ngang so với ảnh, độ sâu so với chiều cao ảnh, hình 'e' elip | 'r' chữ nhật | 'a' vòm 2 chân]
  // Nhân vật chỉ bị chặn ở phần CHÂN vật (đi sau vật thì vật che, đi trước vật thì vật không che).
  const FP = new Map();
  const fp = (r, wf, df, k = 'e') => FP.set(r, [wf, df, k]);
  fp(R1.quan, 0.80, 0.40, 'r'); fp(R1.bang, 0.80, 0.22, 'r'); fp(R1.thung, 0.85, 0.50); fp(R1.hop, 0.85, 0.50, 'r');
  fp(R1.ghe1, 0.85, 0.50, 'r'); fp(R1.ghe2, 0.85, 0.50, 'r'); fp(R1.lua, 0.75, 0.55); fp(R1.duoc1, 0.30, 0.12); fp(R1.duoc2, 0.30, 0.12);
  fp(R2.nha, 0.78, 0.42, 'r'); fp(R2.leu, 0.62, 0.30); fp(R2.hang, 0.80, 0.40, 'r'); fp(R2.thap, 0.55, 0.22, 'r');
  fp(R2.tuongGai, 0.95, 0.28, 'r'); fp(R2.tuong1, 0.95, 0.30, 'r'); fp(R2.tuong2, 0.95, 0.30, 'r');
  fp(R2.rao1, 0.95, 0.28, 'r'); fp(R2.rao2, 0.95, 0.28, 'r'); fp(R2.vomDa, 1, 1, 'a'); fp(R2.vomDa2, 1, 1, 'a'); fp(R2.totem, 0.50, 0.16);
  fp(R2.lo1, 0.82, 0.50, 'r'); fp(R2.lo2, 0.82, 0.50, 'r'); fp(R2.ren1, 0.88, 0.32, 'r'); fp(R2.ren2, 0.85, 0.32, 'r');
  fp(R2.gieng, 0.70, 0.45); fp(R2.giaTreo, 0.85, 0.28, 'r'); fp(R2.giaDa, 0.80, 0.25, 'r');
  fp(R2.co, 0.70, 0.50); fp(R2.xeCo, 0.85, 0.55, 'r'); fp(R2.xeGo, 0.85, 0.55, 'r'); fp(R2.thungBinh, 0.78, 0.50); fp(R2.binh, 0.60, 0.50);
  fp(R2.hop1, 0.80, 0.60, 'r'); fp(R2.hop2, 0.80, 0.60, 'r'); fp(R2.coCo, 0.30, 0.12); fp(R2.bien, 0.30, 0.12);
  fp(R2.chong, 0.90, 0.40, 'r'); fp(R2.bia, 0.60, 0.25); fp(R2.daDong, 0.80, 0.50); fp(R2.vongDa, 0.92, 0.55); fp(R2.goc, 0.80, 0.50);
  fp(R2.da1, 0.80, 0.50); fp(R2.da2, 0.80, 0.50); fp(R2.da3, 0.80, 0.50);
  fp(R3.cay1, 0.16, 0.07); fp(R3.cay2, 0.16, 0.07); fp(R3.cay3, 0.18, 0.08); fp(R3.cay4, 0.20, 0.09);
  fp(R3.daRem1, 0.80, 0.50); fp(R3.daRem2, 0.80, 0.50); fp(R3.da2, 0.80, 0.50); fp(R3.da3, 0.80, 0.50); fp(R3.da4, 0.80, 0.50);
  fp(R3.rao1, 0.95, 0.28, 'r'); fp(R3.rao2, 0.95, 0.28, 'r'); fp(R3.congVom, 1, 1, 'a'); fp(R3.bienChi, 0.30, 0.12);
  fp(R3.rom1, 0.80, 0.45); fp(R3.rom2, 0.80, 0.45); fp(R3.gieng, 0.70, 0.45); fp(R3.chuong, 0.88, 0.40, 'r');
  fp(R3.xeHong, 0.85, 0.55, 'r'); fp(R3.xeRom, 0.85, 0.55, 'r'); fp(R3.thung, 0.80, 0.50); fp(R3.goc, 0.55, 0.40);
  // rừng rậm: gốc cây to chặn ở phần rễ, đá/thân gỗ/gốc/bụi gai chặn; dương xỉ, hoa, nấm, xương đi xuyên được
  fp(R4.cay1, 0.26, 0.09); fp(R4.cay2, 0.25, 0.09); fp(R4.cay3, 0.30, 0.09); fp(R4.cayCo, 0.22, 0.07); fp(R4.cay4, 0.24, 0.09);
  fp(R4.daTo, 0.75, 0.50); fp(R4.daNho, 0.75, 0.50); fp(R4.daNhon, 0.55, 0.40); fp(R4.reCay, 0.60, 0.30); fp(R4.thanGo, 0.85, 0.34, 'r');
  fp(R4.goc, 0.50, 0.40); fp(R4.gai, 0.80, 0.45); fp(R4.thanNam, 0.85, 0.34, 'r'); fp(R4.gocRong, 0.50, 0.40); fp(R4.daRem, 0.82, 0.50);
  fp(R4.thanGo2, 0.85, 0.34, 'r'); fp(R4.daEch, 0.80, 0.50); fp(R4.daCao, 0.55, 0.40);
  // đầm lầy: gốc cây chặn ở rễ; đá, thân gỗ chặn; sậy, lá, nấm, sen, vũng độc, bến gỗ đi xuyên được
  fp(R6.cay1, 0.28, 0.09); fp(R6.cay2, 0.26, 0.09); fp(R6.cay3, 0.26, 0.09); fp(R6.cay4, 0.26, 0.09);
  fp(R6.daTo, 0.75, 0.50); fp(R6.daNho, 0.75, 0.50); fp(R6.da3, 0.75, 0.50); fp(R6.daBe, 0.80, 0.50); fp(R6.thanGo, 0.85, 0.34, 'r');
  // sa mạc: xương rồng chặn ở gốc, đá / bình / cột / cây khô chặn, cổng vòm chặn 2 chân; bụi, cỏ khô, hoa, xương thú, viên đá nhỏ đi xuyên được
  fp(R8.xr1, 0.30, 0.10); fp(R8.xr2, 0.30, 0.10); fp(R8.xr3, 0.34, 0.10); fp(R8.xrTron, 0.62, 0.34); fp(R8.xrNhom, 0.55, 0.22); fp(R8.xrNhom2, 0.62, 0.22); fp(R8.xrGai, 0.45, 0.14);
  fp(R8.daLon, 0.75, 0.50); fp(R8.daNhon, 0.70, 0.45); fp(R8.daPhien1, 0.80, 0.50); fp(R8.daPhien2, 0.80, 0.50); fp(R8.daCum, 0.80, 0.50); fp(R8.daCo, 0.80, 0.50); fp(R8.daBui, 0.80, 0.50);
  fp(R8.cayKho1, 0.22, 0.08); fp(R8.cayKho2, 0.22, 0.08);
  fp(R8.binh1, 0.70, 0.45); fp(R8.binhVo, 0.60, 0.40); fp(R8.binh2, 0.65, 0.40); fp(R8.binhDo, 0.80, 0.38, 'r');
  fp(R8.cot1, 0.62, 0.20, 'r'); fp(R8.cotGay, 0.62, 0.20, 'r'); fp(R8.cotThap, 0.70, 0.30, 'r'); fp(R8.cong, 1, 1, 'a');
  // núi tuyết: thông / cây trụi chặn ở gốc; pha lê, đá, tháp đá, khúc gỗ chặn; biển chặn nhỏ; bụi, cỏ băng, cành, đống tuyết đi xuyên được
  fp(R10.thong1, 0.20, 0.07); fp(R10.thong2, 0.20, 0.07); fp(R10.thong3, 0.20, 0.07); fp(R10.cayTrui1, 0.22, 0.08); fp(R10.cayTrui2, 0.22, 0.08);
  fp(R10.phaLeLon, 0.62, 0.30); fp(R10.phaLe1, 0.70, 0.38); fp(R10.phaLe2, 0.60, 0.34); fp(R10.phaLe3, 0.65, 0.34); fp(R10.phaLeCum, 0.70, 0.34);
  fp(R10.daTo, 0.80, 0.50); fp(R10.daVua, 0.80, 0.50); fp(R10.daNho, 0.80, 0.50); fp(R10.daLon, 0.80, 0.50); fp(R10.thapDa, 0.55, 0.40);
  fp(R10.gocLon, 0.85, 0.34, 'r'); fp(R10.goc2, 0.85, 0.34, 'r'); fp(R10.bien2, 0.30, 0.12); fp(R10.bien3, 0.30, 0.12);
  // núi lửa: cây khô chặn ở gốc; gò / đống đá / pha lê / chậu lửa / núi lửa nhỏ / cột / bia / tàn tích / bệ / bậc thang chặn; cổng vòm chặn 2 chân
  fp(R12.cayKho1, 0.22, 0.08); fp(R12.cayKho2, 0.22, 0.08); fp(R12.cayKho3, 0.22, 0.08); fp(R12.cayKho4, 0.24, 0.09);
  fp(R12.goCao1, 0.70, 0.45); fp(R12.goCao2, 0.70, 0.45);
  fp(R12.dongDa1, 0.80, 0.50); fp(R12.dongDa2, 0.80, 0.50); fp(R12.dongDa3, 0.80, 0.50); fp(R12.dongDa4, 0.80, 0.50); fp(R12.dongDa5, 0.80, 0.50);
  fp(R12.phaLeLon, 0.62, 0.32); fp(R12.phaLeNho, 0.62, 0.32); fp(R12.cumDaChay, 0.62, 0.40); fp(R12.cumDaPhaLe, 0.80, 0.50); fp(R12.daPhaLeBe, 0.80, 0.50);
  fp(R12.chauLua1, 0.55, 0.25); fp(R12.chauLua2, 0.65, 0.28); fp(R12.chauLua3, 0.60, 0.28); fp(R12.nuiLuaNho, 0.70, 0.45);
  fp(R12.cotRune1, 0.60, 0.22, 'r'); fp(R12.cotRune2, 0.70, 0.22, 'r'); fp(R12.cotRune3, 0.70, 0.22, 'r'); fp(R12.congVom, 1, 1, 'a');
  fp(R12.tanTich1, 0.85, 0.32, 'r'); fp(R12.tanTich2, 0.80, 0.32, 'r'); fp(R12.tanTich3, 0.75, 0.30, 'r'); fp(R12.tuongTanTich, 0.92, 0.30, 'r');
  fp(R12.benTron, 0.85, 0.45); fp(R12.benNho, 0.80, 0.45); fp(R12.bia1, 0.60, 0.20, 'r'); fp(R12.bia2, 0.60, 0.22, 'r'); fp(R12.biaXoay, 0.60, 0.22, 'r'); fp(R12.bacThang, 0.85, 0.40, 'r');
  // quảng trường 13/12/2026: vật nghề chặn phần đáy; hình nộm chặn nhỏ; cờ / chậu lửa chặn rất nhỏ
  for (const k of ['mo', 'det', 'bep', 'thuoc', 'san', 'hai', 'ca', 'trai', 'kho']) fp(R14[k], 0.78, 0.30, 'r');
  fp(R15.giaVuKhi, 0.80, 0.22, 'r'); fp(R15.giaGiap, 0.80, 0.22, 'r'); fp(R15.giaKhien, 0.80, 0.22, 'r'); fp(R15.bia3, 0.80, 0.22, 'r'); fp(R15.giaCung, 0.70, 0.22, 'r');
  fp(R15.quayThuoc, 0.75, 0.25, 'r'); fp(R15.bangTin, 0.80, 0.22, 'r'); fp(R15.chauLua, 0.50, 0.20); fp(R15.daSo, 0.70, 0.40); fp(R15.coSung, 0.30, 0.10);
  fp(R15.raoCo, 0.95, 0.28, 'r'); fp(R15.biaTam, 0.70, 0.25, 'r'); fp(R16.nom, 0.50, 0.12);
  for (const k in R17) fp(R17[k], 0.74, 0.34);   // mỏ quặng chặn phần đáy (nhat.js bật / tắt chân chặn khi đào / mọc lại)
  function solid(r, x, y, sc, [wf, df, k]) {
    const w = r[2] * sc, d = r[3] * sc * df;
    if (k === 'a') { for (const s of [-1, 1]) SOL.push({ k: 'r', x: x + s * w * 0.36, y, hw: w * 0.1, d: r[3] * sc * 0.3 }); return; }
    SOL.push({ k, x, y, hw: w * wf / 2, d, cy: y - d / 2 });
  }
  const VAC_H = 180, VAC_W = Math.round(VAC_H * 330 / 400);            // cỡ vẽ vạc thuốc
  let ICON_TRAM = null;                                       // hình thật vật đang tương tác, vẽ trong nút tương tác: [ảnh, vùng cắt?] (nạp ở .then)
  const MAY_H = 190, MAY_W = 150;                            // cỡ vẽ 3 máy gacha thú cưỡi (map/quang-truong/gacha/)
  const MAI_W = 130, MAI_H = 111;                             // cỡ vẽ bàn mài (map/quang-truong/ban-mai.png)
  const TRAM_CHE = [];                                        // trạm chế tạo + ổ ấp trên map (chetao.js)
  const put = (sh, r, tx, ty, sc, shadow, flip) => {
    const x = mid + tx * TILE, y = mid + ty * TILE;
    D.push([sh, r, x, y, sc, shadow, !!flip]);
    place.push([x, y - r[3] * sc * 0.25, r[2] * sc * 0.45]);
    const f = FP.get(r); if (f) solid(r, x, y, sc, f);
  };
  const putNoBlock = (sh, r, tx, ty, sc, shadow, flip) => D.push([sh, r, mid + tx * TILE, mid + ty * TILE, sc, shadow, !!flip]);
  const NOSHADOW = 0;
  // add: đặt 1 vật (tự biết tấm ảnh). o.f = lật ngang, o.sh = bóng, o.nb = không chặn đường
  const RING_LUA_SC = 0.24;                                   // đống củi nằm trong vòng đá (vòng đá che đống củi, lửa vẽ riêng ở giữa lòng vòng)
  const add = (r, tx, ty, sc, o = {}) => (o.nb ? putNoBlock : put)(SHEET.get(r), r, tx, ty, sc, o.sh, o.f);
  // nhóm đồ lặt vặt (thùng, bình, hộp, cỏ khô, quặng...) mỗi nhóm khác nhau, cố định theo hạt giống
  const GOODS = [[R2.thungBinh, .55], [R2.binh, .5], [R2.hop1, .52], [R2.hop2, .5], [R2.co, .5], [R1.thung, .28], [R1.hop, .28], [R2.daDong, .5]];
  function goods(tx, ty, n, seed, list = GOODS) {
    for (let i = 0; i < n; i++) {
      const k = hash(seed * 7 + i, 5), [r, sc] = list[Math.floor(hash(seed * 11 + i, 6) * list.length)];
      add(r, tx + (hash(seed * 13 + i, 7) - 0.5) * 3.4, ty + (hash(seed * 17 + i, 8) - 0.5) * 1.5, sc * (0.9 + k * 0.2), { f: k > 0.5 });
    }
  }

  // Tường bao 76x76 ô, 4 cửa (Bắc/Nam/Đông/Tây) rộng ~5 ô, tháp ở 4 góc và 2 bên mỗi cửa.
  (function walls() {
    const TOWER_OFF = GATE + 1.45;                               // tháp canh sát mép cửa (chạm cổng, không hở)
    // Thân tường (Bắc/Nam nhìn chính diện, Đông/Tây xoay ngang) được vẽ liền khối trong buildWalls() bên dưới.
    // cổng gỗ Bắc/Nam. Cửa Đông/Tây để trống giữa 2 tháp (vòm đá nhìn chính diện không hợp trục đi Đông-Tây)
    putNoBlock(2, R2.congGo, 0, -HALF + 0.2, 1.4, NOSHADOW); putNoBlock(2, R2.congGo, 0, HALF + 0.2, 1.4, NOSHADOW);
    // tháp canh: 2 bên mỗi cửa + 4 góc
    for (const s of [-1, 1]) {
      putNoBlock(2, R2.thap, s * TOWER_OFF, -HALF + 0.3, 1.0); putNoBlock(2, R2.thap, s * TOWER_OFF, HALF + 0.3, 1.0);
      putNoBlock(2, R2.thap, -HALF, s * TOWER_OFF + 0.3, 1.0); putNoBlock(2, R2.thap, HALF, s * TOWER_OFF + 0.3, 1.0);
      for (const t of [-1, 1]) putNoBlock(2, R2.thap, s * HALF, t * HALF + 0.3, 1.15);
    }
    // mặt ngoài cổng: cờ + biển chỉ đường + đầu sừng bên đường
    for (const [ex, ey] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) {
      const ox = ex * (HALF + 3.5), oy = ey * (HALF + 3.5), px = ey !== 0 ? 3.6 : 0, py = ex !== 0 ? 3.6 : 0;
      put(2, R2.coCo, ox - px, oy - py, 0.6); put(2, R2.coCo, ox + px, oy + py, 0.6, undefined, true);
      put(2, R2.totem, ox - px * 1.7, oy - py * 1.7 + 1, 0.6); put(2, R2.bien, ox + px * 1.7, oy + py * 1.7 + 1, 0.55);
    }
  })();

  // Đường chính: đuốc 2 bên, xếp đối xứng, né bục + các ngã tư đường nhỏ
  (function roadLamps() {
    const DY = [-33, -18.5, -9, 9, 21.5, 31.5], DX = [-35, -26, -17.5, 17.5, 26, 35];
    for (const s of [-1, 1]) {
      const R = s < 0 ? R1.duoc1 : R1.duoc2;
      for (const y of DY) add(R, s * 3.3, y, 0.32);
      for (const x of DX) add(R, x, s * 3.3, 0.32);
    }
  })();

  // ===== QUẢNG TRƯỜNG QUY HOẠCH LẠI (13/12/2026): xoá hết vật cũ, xếp theo đường lưới + trạm NPC (xem QT_* ở trên, QUANG-TRUONG-BO-CUC.md) =====
  // Mỗi trạm: vật nghề (+ nhà) ở phía sau, NPC đứng phía trước trên sân đá nối ra đường phía Nam. Hướng nhìn 3/4: vật luôn ở Bắc NPC.
  const NPC_POS = {};
  const NOM = [];                                              // hình nộm tập luyện [x px, y px]; thu.js đọc window.QT_NOM để tính sát thương
  (function quyHoach() {
    const n = (r, x, y, sc, f, o) => add(r, x, y, sc, Object.assign(f ? { f: true } : {}, o || {}));
    const GAP_NPC = 1.35, GAP_VAT = 0.8;                      // chừa quanh NPC / giữa các vật nghề (ô)
    const NPC_DY = -0.3;                                        // NPC đứng ngay trước cửa nhà (nhà đặt đáy ở yp - 1,4 => cách cửa ~1,1 ô)
    for (const [ten, x, yp] of QT_TRAM) NPC_POS[ten] = [x, yp + NPC_DY];
    // TRẠM: nhà (nền sau, giữa) + NPC đứng trước nhà + vật nghề 2 bên. props = [khung, dx, dy, tỉ lệ, lật]. Cột ngoài thu dx 0,8 cho vừa khung.
    const tram = (ten, nha, nhaSc, flip, props) => {
      const [, x, yp] = QT_TRAM.find(t => t[0] === ten), FH = 1.5, FP = 1.25;   // nhà phóng 1,5x, vật nghề 1,25x
      n(nha, x, yp - 1.4, nhaSc * FH, flip);
      // 14/12/2026: vật nghề XẾP SÁT NPC: mỗi bên xếp lần lượt từ NPC ra ngoài (gần NPC nhất = vật có |dx| nhỏ nhất), vật cách nhau GAP_VAT ô; hàng sau đứng ngang đáy nhà, hàng trước (dy >= 2) đứng ngang NPC
      const cur = { 1: GAP_NPC, '-1': GAP_NPC };                                       // mép đã dùng mỗi bên NPC (nửa bề rộng NPC ~0,5 + chừa lối)
      for (const [r, dx, dy, sc, f] of props.slice().sort((a, b) => Math.abs(a[1]) - Math.abs(b[1]))) {
        const w = r[2] * sc * FP / TILE, side = dx > 0 ? 1 : -1;
        const c = cur[side] + w / 2;
        if (Math.abs(x) > 20 && (Math.abs(x + side * (c + w / 2)) > 36.3 || (Math.abs(x + side * (c + w / 2)) < 23.6 && Math.abs(x + side * (c + w / 2)) > 20))) continue;   // cột ngoài: không đè đường nhỏ x = +-22 hay vượt mép 36,5
        cur[side] += w + GAP_VAT;
        n(r, x + side * c, yp + NPC_DY - (dy >= 2 ? 0 : 0.55), sc * FP, f);
      }
    };
    const R = { nha: R2.nha, leu: R2.leu, hang: R2.hang };
    const lua = (x, y) => { add(R1.lua, x, y - 0.4, RING_LUA_SC, { sh: 0 }); add(R2.vongDa, x, y, 0.95, { sh: 0 }); n(R1.ghe2, x - 3.6, y, 0.25, true); n(R1.ghe1, x + 3.6, y, 0.25); };   // đống lửa chung + 2 ghế
    const vuon = (x, y, f) => { n(R2.totem, x, y, 0.72, f); n(R2.bui1, x - 3, y + 0.8, 0.6, f); n(R2.bui3, x + 3, y + 1, 0.6, !f); n(R2.da1, x, y + 2.4, 0.55); };                 // vườn nhỏ trang trí

    // --- Đuốc ở các ngã tư đường nhỏ
    for (const x of QT_V) for (const y of QT_H) n(x < 0 ? R1.duoc1 : R1.duoc2, x + 2.0, y + 2.0, 0.30);
    // --- Cổng vòm đá ở 4 lối đường nhỏ nối ra đường lớn ngang (không chặn đường)
    for (const x of QT_V) for (const y of [-4.2, 4.2]) n(R2.vomDa2, x, y, 0.62, false, { nb: true });
    // --- Cờ đôi 2 bên đường nhỏ dọc (giữa mỗi hàng trạm); bụi cây 2 bên đường nhỏ ngang
    for (const x of QT_V) for (const y of QT_HANG) { n(R2.coCo, x - 1.9, y, 0.5); n(R2.coCo, x + 1.9, y, 0.5, true); }
    for (const y of QT_H) for (const x of [-17.5, -7.5, 7.5, 17.5]) n((x < 0 ? R2.bui1 : R2.bui3), x, y + 2.1, 0.5, x > 0);

    // ================= TÂY BẮC: LÒ RÈN + DÂN CƯ =================
    tram('Thợ rèn', R.nha, 0.58, true, [[R15.giaVuKhi, 3.1, 2.4, 0.28], [R15.giaGiap, -3.1, 2.4, 0.27]]);   // lò nung (có lửa + khói) + đe + kệ vũ khí / giáp
    tram('Thợ khai thác', R.hang, 0.56, false, [[R14.mo, 4.5, 0.8, 0.46], [R2.daDong, -4.3, 0.8, 0.5, true], [R2.chong, -6.6, 0.3, 0.45]]);
    tram('Đầu bếp', R.hang, 0.58, true, []);                  // 3 bếp nấu ăn (17/12/2026) đặt bên dưới, cùng cách Thợ may; bếp vạc trang trí cũ đã bỏ
    tram('Dược sư', R.leu, 0.62, false, []);                  // 3 vạc thuốc (17/12/2026) đặt bên dưới, cùng cách Đầu bếp
    tram('Thợ may', R.nha, 0.52, true, []);
    // 3 lò của Thợ rèn + 3 khung dệt của Thợ may (chế tạo có thời gian, chetao.js): 1 ở sau bên trái, 2 ở trước hai bên, chừa lối giữa tới NPC
    for (const [ten, r, sc] of [['Thợ rèn', R2.lo1, 0.5], ['Thợ may', R14.det, 0.42], ['Đầu bếp', R14.bep, 0.5]]) {   // Đầu bếp: 3 bếp (ảnh bếp lửa dưới vạc R14.bep), chỉ có lửa + khói khi đang nấu (t.chay)
      const [, x, yp] = QT_TRAM.find(t => t[0] === ten);
      (ten === 'Thợ rèn' ? [[-4.7, -1.9], [-4.7, 0.5], [-4.7, 2.9]] : [[-4.3, -0.7], [-4.3, 2.3], [4.3, 2.3]]).forEach(([dx, dy], i) => {   // Thợ rèn: 3 lò cột trái, 3 bàn mài cột phải
        n(r, x + dx, yp + dy, sc * 1.25, false);
        TRAM_CHE.push({ npc: ten, i, x: mid + (x + dx) * TILE, y: mid + (yp + dy) * TILE, h: r[3] * sc * 1.25 });
      });
    }
    {                                                          // 3 vạc thuốc của Dược sư (ảnh riêng map/quang-truong/vac-thuoc.webp)
      const [, x, yp] = QT_TRAM.find(t => t[0] === 'Dược sư');
      [[-4.3, -0.7], [-4.3, 2.3], [4.3, 2.3]].forEach(([dx, dy], i) => {
        const vx = mid + (x + dx) * TILE, vy = mid + (yp + dy) * TILE;
        solid([0, 0, VAC_W, VAC_H], vx, vy, 1, [0.85, 0.25, 'r']);
        TRAM_CHE.push({ npc: 'Dược sư', i, x: vx, y: vy, h: VAC_H });
      });
    }
    {                                                          // 3 máy quay thú cưỡi của Chủ trại thú cưỡi: Thường (sau trái), VIP (trước trái), Siêu VIP (trước phải)
      const [, x, yp] = QT_TRAM.find(t => t[0] === 'Chủ trại thú cưỡi');
      [[-4.3, -0.7], [-4.3, 2.3], [4.3, 2.3]].forEach(([dx, dy], i) => {
        const gx = mid + (x + dx) * TILE, gy = mid + (yp + dy) * TILE;
        solid([0, 0, MAY_W, MAY_H], gx, gy, 1, [0.85, 0.25, 'r']);
        TRAM_CHE.push({ npc: 'Máy gacha', i, x: gx, y: gy, h: MAY_H });
      });
    }
    {                                                          // 3 bàn mài (cột phải) + đe (trước, bên trái NPC)
      const [, x, yp] = QT_TRAM.find(t => t[0] === 'Thợ rèn');
      n(R2.ren2, x - 2.4, yp + 2.7, 0.5 * 1.25, false);
      [-1.9, 0.5, 2.9].forEach((dy, i) => {
        const bx = mid + (x + 4.7) * TILE, by = mid + (yp + dy) * TILE;
        solid([0, 0, MAI_W, MAI_H], bx, by, 1, [0.85, 0.4, 'r']);
        TRAM_CHE.push({ npc: 'Bàn mài', i, x: bx, y: by, h: MAI_H });
      });
    }
    tram('Kho', R.nha, 0.50, false, [[R14.kho, 4.5, 0.8, 0.5], [R2.thungBinh, -4.3, 0.8, 0.5], [R2.hop1, -6.3, 0.7, 0.5, true]]);

    // ================= ĐÔNG BẮC: KHU CHỢ =================
    tram('Ngư phủ', R.leu, 0.58, true, [[R14.ca, 4.5, 0.8, 0.54], [R2.thungBinh, -4.3, 0.8, 0.5], [R2.binh, -6.3, 0.7, 0.5, true]]);
    tram('Người nuôi thú cưng', R.hang, 0.52, false, [[R3.chuong, -4.8, 0.6, 0.8], [R3.rom1, -7.0, 0.5, 0.4]]);                                                // 3 ổ trứng đặt bên phải NPC (O_TRUNG)
    tram('Thương nhân', R.nha, 0.55, false, [[R1.quan, 4.6, 0.9, 0.40], [R2.thungBinh, -4.3, 0.8, 0.5], [R2.hop1, -6.3, 0.7, 0.5, true]]);
    tram('Chủ trại thú cưỡi', R.leu, 0.60, true, []);        // 3 máy gacha (17/12/2026) đặt bên dưới, cùng cách Dược sư; lều + rơm cũ đã bỏ
    tram('Thợ săn', R.leu, 0.62, false, [[R14.san, 4.5, 0.8, 0.54], [R15.giaCung, -4.4, 0.6, 0.30], [R15.bia3, -6.8, 0.6, 0.34]]);
    tram('Thu thập', R.hang, 0.52, true, [[R14.hai, 4.5, 0.8, 0.54], [R2.co, -4.3, 0.8, 0.5], [R2.binh, -6.0, 0.7, 0.5]]);

    // ================= ĐÔNG NAM, DƯỚI BỤC: TRƯỞNG LÀNG (nhà to nhất) + LY LY =================
    tram('Trưởng làng', R.nha, 0.86, false, [[R1.bang, 5.6, 1.0, 0.38], [R15.chauLua, -5.6, 0.9, 0.30], [R2.coCo, -7.2, 0.8, 0.55]]);
    tram('Ly Ly', R.leu, 0.66, true, [[R2.gieng, 4.8, 1.0, 0.8], [R15.chauLua, -4.6, 0.9, 0.30], [R2.bia, -6.8, 0.8, 0.7]]);

    // ================= KHU LUYỆN TẬP (Tây Nam, cột trong, y 17,2 -> 25) =================
    n(R15.giaVuKhi, -18.4, 19.4, 0.33); n(R15.giaGiap, -15.5, 19.4, 0.32); n(R15.giaKhien, -12.6, 19.4, 0.33); n(R15.bia3, -9.7, 19.4, 0.38); n(R15.giaCung, -6.8, 19.4, 0.33);
    n(R15.coSung, -19.6, 22.6, 0.28); n(R15.coSung, -5.4, 22.6, 0.28, true);
    for (const x of [-18, -15.2, -12.4, -9.6, -6.8]) { n(R16.nom, x, 22.4, 0.115); NOM.push([mid + x * TILE, mid + 22.4 * TILE - 14]); }
    for (let i = 0, x = -19.8; x <= -5.0; i++, x += 1.75) { if (x > -13.8 && x < -11.4) continue; n(i % 2 ? R2.rao2 : R2.rao1, x, QT_LUYEN[3] + 0.1, 0.58, i % 3 === 0); }   // hàng rào, chừa cửa ở giữa

    // ================= LẤP CÁC GÓC: khu nghỉ, vườn, chỗ để làm khu giải trí =================
    lua(-12.5, 12.5);                                                  // Tây Nam hàng 1 (cột trong): đống lửa chung cạnh bục
    vuon(-30, 9.5, false);                                         // Tây Nam hàng 1 (cột ngoài)
    n(R15.daSo, -30, 22, 0.40); n(R2.coCo, -27.0, 22.5, 0.55); n(R2.coCo, -34.0, 22.5, 0.55, true); n(R2.bui2, -30, 25, 0.6);          // Tây Nam hàng 2 (cột ngoài): bia đá
    lua(-12.5, 33); vuon(-30, 31, true);                             // Tây Nam hàng 3
    lua(12.5, 22.5); n(R2.vomDa, 30, 23.5, 0.62, false, { nb: true }); n(R2.coCo, 26.5, 22.5, 0.55); n(R2.coCo, 34.5, 22.5, 0.55, true); n(R2.bia, 30, 20.5, 0.75);   // Đông Nam hàng 2: khu nghỉ + vòm đá
    lua(12.5, 33); vuon(30, 31, false);                              // Đông Nam hàng 3 (khu giải trí làm sau)
    // Các góc Bắc: tháp tường + cờ đã có; thêm đá + bụi sát tường để đỡ trơ
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) { n(R2.da1, sx * 35.2, sy * 35.4, 0.6, sx > 0); n(R2.bui2, sx * 33.2, sy * 35.6, 0.6); }
    window.QT_NOM = NOM.map(([x, y]) => ({ x, y }));
  })();

  // ===== NPC đứng yên (npc/dan-lang.png: lấy cột trái, mỗi người 1 khung) =====
  // [tên, vai trò, khung cắt [x,y,rộng,cao], toạ độ ô (chân), tỉ lệ, vị trí bụng (0..1 tính từ đỉnh), màu dấu "!" nhiệm vụ]
  const NPCS = [
    // Trưởng làng: đứng trước bảng tin khu công cộng (nhiệm vụ chính)
    { name: 'Trưởng làng', role: 'Nhiệm vụ chính', r: [141, 32, 267, 334], tx: 11.8, ty: 22.6, sc: 0.36, belly: 0.74, ph: 0.0, mark: '#e3b73c' },
    // Thương nhân: đứng trước quầy sạp khu chợ
    { name: 'Thương nhân', role: '', r: [158, 780, 234, 342], tx: 26.0, ty: -21.3, sc: 0.36, belly: 0.66, ph: 2.1, mark: null },
    // Ly Ly: đứng cạnh giếng khu công cộng (nhiệm vụ hằng ngày)
    { name: 'Ly Ly', role: 'Nhiệm vụ hằng ngày', r: [178, 1139, 209, 363], tx: 13.6, ty: 14.2, sc: 0.36, belly: 0.74, ph: 3.4, mark: '#5db4e6' },
    // 10 NPC nghề + thú (13/12/2026): ảnh npc/nghe.png (tạo bằng tools/tao_npc_nghe.py)
    ...[ // tên, x khung, rộng khung, ô x, ô y
      ['Thợ rèn', 1450, 180, -15.0, -20.4],
      ['Thợ khai thác', 439, 212, -24.5, -12.2],
      ['Thợ may', 854, 174, -24.0, 20.5],
      ['Đầu bếp', 1032, 247, -17.6, 24.8],
      ['Dược sư', 1283, 163, -15.5, 17.8],
      ['Thợ săn', 655, 195, 15.5, 23.5],
      ['Thu thập', 220, 215, 18.5, 15.5],
      ['Ngư phủ', 0, 216, 8.8, 13.6],
      ['Chủ trại thú cưỡi', 1634, 191, 21.0, -24.5],
      ['Người nuôi thú cưng', 1829, 169, 14.0, -19.8]
    ].map((a, i) => ({ name: a[0], role: '', nghe: true, r: [a[1], 0, a[2], 260], tx: a[3], ty: a[4], sc: 0.48, belly: 0.72, ph: i * 0.7, mark: null }))
  ];
  NPCS.push({ name: 'Kho', role: 'Gửi đồ', kho: true, r: [0, 0, 163, 260], tx: -10.5, ty: 5.5, sc: 0.48, belly: 0.72, ph: 1.3, mark: null });   // NPC Kho (npc/kho.png)
  for (const n of NPCS) { const q = NPC_POS[n.name]; if (q) { n.tx = q[0]; n.ty = q[1]; } }   // vị trí NPC = trạm (QT_TRAM)
  const BLOCK = [];                                           // vòng chặn [x, y, r] của NPC
  for (const n of NPCS) {
    place.push([mid + n.tx * TILE, mid + n.ty * TILE - 20, n.r[2] * n.sc * 0.4]);   // giữ chỗ, vật nhỏ không rải đè
    BLOCK.push([mid + n.tx * TILE, mid + n.ty * TILE - 14, 26]);
  }
  // 3 ổ trứng trước Người nuôi thú cưng (npc/o-trung.png) [ô x, ô y của đáy ổ]
  const O_TRUNG = [2.0, 3.6, 5.2].map(d => [NPC_POS['Người nuôi thú cưng'][0] + d, NPC_POS['Người nuôi thú cưng'][1] + 0.2]);   // cạnh NPC nuôi thú cưng
  for (const [tx, ty] of O_TRUNG) {
    place.push([mid + tx * TILE, mid + ty * TILE - 30, 56]);
    BLOCK.push([mid + tx * TILE, mid + ty * TILE - 30, 34]);
  }
  const BREATH_AMP = 0.03, BREATH_T = 3.4;        // nhịp thở: phần từ bụng lên nở/co ~3%, chu kỳ 3,4 giây

  // ===== MỎ QUẶNG (15/12/2026): rải cuối từng hàm vùng (đã có sẵn gFree / gAdd / samp / ok / P của vùng đó) nên không đè vật khác, không ra ngoài vùng, không trên đường / bãi tế đàn / nước.
  // Người dùng chốt 15/12/2026: mỏ dồn vào NHÀ QUÁI (tâm mỗi đàn thú, bảng TAM_DAN sinh bởi tools/tinh_tam_dan.py): mỗi đàn 3 - 5 mỏ quanh tâm (cách tâm 130 - 460 px, né vị trí từng con thú), chỉ rải LẺ TẺ `le` mỏ ngoài lãnh thổ đàn.
  // ds = [khung, ...] (loại mỏ của vùng, chọn ngẫu nhiên từng mỏ); vung = thư mục vùng trong assets/thu-game; ok(tx, ty) do từng vùng truyền. Đào: nhat.js (bảng MO), icon quặng: balo.js.
  const MO_SC = 0.30, MO_RAD = 62, MO_QUANH = [3, 5], MO_LE = 2;
  function moRai(R, i0, gFree, gAdd, samp, ok, P, vung, ds, le = MO_LE) {
    const dens = (window.TAM_DAN && TAM_DAN[vung]) || [];
    const dat = (r, x, y, u) => {
      if (!gFree(x, y, MO_RAD)) return false;
      const sc = MO_SC * (0.92 + u * 0.16);
      D.push([17, r, x, y, sc, undefined, u < 0.5]);
      gAdd(x, y, MO_RAD);
      const f = FP.get(r); if (f) solid(r, x, y, sc, f);
      return true;
    };
    let j = 0;
    dens.forEach(([cx, cy, rr, con], di) => {                                  // cụm quanh nhà quái
      const n = MO_QUANH[0] + Math.floor(R(di * 53 + 11) * (MO_QUANH[1] - MO_QUANH[0] + 1));
      let dem = 0;
      for (let k = 0; k < 80 && dem < n; k++, j++) {
        const a = R(j * 7 + 2) * Math.PI * 2, d = 130 + R(j * 7 + 3) * Math.min(330, rr * 0.38), x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d * 0.75;
        if (con.some(c => Math.hypot(c[0] - x, c[1] - y) < 80) || !ok((x - mid) / TILE, (y - mid) / TILE)) continue;
        if (dat(ds[Math.floor(R(j * 7 + 4) * ds.length) % ds.length], x, y, R(j * 7 + 5))) dem++;
      }
    });
    let i = i0;                                                                  // lẻ tẻ ngoài lãnh thổ đàn (mỗi loại mỏ của vùng lần lượt)
    for (let m = 0; m < le; m++) {
      for (let k = 0; k < 3000; k++, i++) {
        const [tx, ty] = samp(i), [x, y] = P(tx, ty);
        if (!ok(tx, ty) || dens.some(d => Math.hypot(d[0] - x, d[1] - y) < d[2] * 0.8)) continue;
        if (dat(ds[m % ds.length], x, y, R(i * 5 + 4))) break;
      }
    }
  }
  // Rải vật nhỏ theo CỤM (cố định theo hạt giống): mỗi khu một bộ vật riêng, mỗi cụm 2-5 vật khác loại, lật ngang ngẫu nhiên.
  // Không rải đều khắp nơi nữa nên đỡ cảm giác "trùng lặp".
  (function scatter() {
    const LISTS = {
      out: [[R2.bui1, .85], [R2.bui3, .85], [R2.da1, .65], [R2.da2, .65], [R2.bui2, .8], [R2.bui4, .8], [R2.goc, .6], [R2.da3, .55]],
      mk: [[R2.binh, .5], [R2.hop2, .5], [R2.co, .5], [R2.bui2, .6], [R2.thungBinh, .5], [R2.bui4, .6]],
      fg: [[R2.da1, .55], [R2.daDong, .55], [R2.goc, .55], [R2.da2, .55], [R2.bui2, .5], [R2.hop1, .5]],
      dc: [[R2.co, .5], [R2.binh, .5], [R2.bui1, .6], [R2.bui3, .6], [R2.hop1, .5], [R2.bui4, .6], [R2.thungBinh, .5]],
      cm: [[R2.bui2, .65], [R2.bui4, .65], [R2.binh, .5], [R2.bui1, .6], [R2.bui3, .6], [R2.da3, .5]]
    };
    const R = k => hash(k, 91), free = (x, y, r) => place.every(p => Math.hypot(p[0] - x, p[1] - y) > p[2] + r);
    const lim = HALF;
    let n = 0;
    for (let i = 0; i < 1600 && n < 230; i++) {
      const tx = (R(i * 4) * 2 - 1) * lim, ty = (R(i * 4 + 1) * 2 - 1) * lim, ax = Math.abs(tx), ay = Math.abs(ty), m = Math.max(ax, ay);
      if (ax < 4.5 || ay < 4.5) continue;                       // chừa đường chính
      if (Math.abs(m - HALF) < 3.2) continue;                   // chừa chân tường
      if (m < HALF) continue;                                   // trong tường: đã quy hoạch tay (QT_TRAM), không rải vật ngẫu nhiên
      const zone = m >= HALF ? 'out' : tx > 0 ? (ty < 0 ? 'mk' : 'cm') : (ty < 0 ? 'fg' : 'dc'), list = LISTS[zone];
      const size = 2 + Math.floor(R(i * 4 + 2) * 3);            // 2-4 vật mỗi cụm
      for (let j = 0; j < size; j++) {
        const a = R(i * 31 + j * 7 + 3) * Math.PI * 2, d = 18 + R(i * 29 + j * 5 + 1) * 85;
        const x = mid + tx * TILE + Math.cos(a) * d, y = mid + ty * TILE + Math.sin(a) * d * 0.7;
        const [r, sc0] = list[Math.floor(R(i * 37 + j * 3 + 2) * list.length)], sc = sc0 * (0.88 + R(i * 41 + j) * 0.26);
        const cx = (x - mid) / TILE, cy = (y - mid) / TILE;
        if (Math.abs(cx) < 4 || Math.abs(cy) < 4) continue;
        if (!free(x, y, r[2] * sc * 0.45)) continue;
        D.push([2, r, x, y, sc, undefined, R(i * 43 + j * 11) < 0.5]);
        place.push([x, y - r[3] * sc * 0.25, r[2] * sc * 0.45]);
        const f = FP.get(r); if (f) solid(r, x, y, sc, f);
        n++;
      }
    }
  })();

  // ===== Đồng cỏ quanh làng (ngoài tường): rừng nhỏ, bụi, đồng hoa, nấm, đá, cỏ cao quanh ao, vài điểm nhấn dân dã =====
  // Theo "mật độ" từ nhiễu: chỗ có rừng thì cây dày, chỗ có đồng hoa thì hoa mọc thành đám cùng màu, đá mọc thành cụm.
  (function meadow() {
    const R = k => hash(k, 177), GR = 96, grid = new Map();
    const gk = (a, b) => (a + 4000) * 10007 + (b + 4000);
    const gAdd = (x, y, r) => { const k = gk(Math.floor(x / GR), Math.floor(y / GR)); let a = grid.get(k); if (!a) grid.set(k, a = []); a.push([x, y, r]); };
    const gFree = (x, y, r) => {
      const cx = Math.floor(x / GR), cy = Math.floor(y / GR);
      for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const a = grid.get(gk(cx + i, cy + j)); if (a) for (const p of a) if (Math.hypot(p[0] - x, p[1] - y) < p[2] + r) return false; }
      return true;
    };
    for (const p of place) gAdd(p[0], p[1], p[2]);
    const fld = (tx, ty, k, f) => vnoise(tx * f + k * 13, ty * f + k * 7);
    const forest = () => 0.55;   // phẳng: rải đều, không rừng dày / khoảng trống
    const ok = (tx, ty, minM, road) => {               // chỗ hợp lệ: ngoài tường, trong bờ đồng cỏ, không đè đường/ao
      const m = Math.max(Math.abs(tx), Math.abs(ty));
      return m >= minM && Math.hypot(tx, ty) < shoreR(tx, ty) - 1.5 && roadDist(tx, ty) > road && pondQ(tx, ty) > 1.7;
    };
    // d: thêm 1 vật; rad: bán kính chiếm chỗ (px); sh0: không bóng
    const drop = (r, x, y, sc, flip, rad, sh0) => {
      if (!gFree(x, y, rad)) return false;
      D.push([3, r, x, y, sc, sh0 ? NOSHADOW : undefined, flip]);
      gAdd(x, y, rad);
      const f = FP.get(r); if (f) solid(r, x, y, sc, f);
      return true;
    };
    const P = (tx, ty) => [mid + tx * TILE, mid + ty * TILE];
    // Chỉ rải trong ô vuông ±90 quanh tâm (đủ phủ vòng đồng cỏ r <= 87); số lần thử co theo diện tích so với bản map 200 (lim 98) để mật độ giữ nguyên
    const lim = 90, SC = (lim * lim) / (98 * 98) * DEU[0];
    let i = 0;
    // chọn có trọng số: mỗi phần tử [khung, tỉ lệ, bán kính chiếm chỗ, trọng số, không bóng?]
    const wp = (list, u) => { let t = 0; for (const e of list) t += e[3]; u *= t; for (const e of list) { u -= e[3]; if (u <= 0) return e; } return list[list.length - 1]; };
    // 1) Cây: rừng dày ở chỗ "forest" cao, thưa ở chỗ khác; viền map là một dải rừng liền
    const TREES = [[R3.cay1, 0.50, 0, 26], [R3.cay2, 0.50, 0, 28], [R3.cay3, 0.56, 0, 26], [R3.cay4, 0.64, 0, 20]];
    for (let k = 0; k < 11000 * SC; k++, i++) {
      const tx = (deuU(i) * 2 - 1) * lim, ty = (deuV(i) * 2 - 1) * lim;
      if (!ok(tx, ty, HALF + 7, 5.5)) continue;
      const f = forest(tx, ty), edge = Math.hypot(tx, ty) > shoreR(tx, ty) - 6;       // dải cây dày vừa sát bờ nước
      const p = edge ? 0.6 : Math.min(0.85, Math.max(0, (f - 0.5) * 4.2)) + 0.012;
      if (R(i * 5 + 2) > p) continue;
      const [r, sc0] = wp(TREES, R(i * 5 + 3)), [x, y] = P(tx, ty), sc = sc0 + R(i * 5 + 4) * 0.12;
      drop(r, x, y, sc, R(i * 5 + 4) < 0.5, r[2] * sc * 0.28);
    }
    // 2) Bụi: rải khắp nơi, nhiều hơn ở rìa rừng; thỉnh thoảng là bụi quả hoặc cụm cỏ
    const BUSH = [[R3.bui1, 0.62, 34, 30], [R3.bui2, 0.66, 28, 26], [R3.buiQua, 0.60, 26, 12], [R3.quaXanh, 0.55, 24, 8, true], [R3.quaDo, 0.55, 24, 8, true], [R3.co2, 0.60, 16, 8, true], [R3.co1, 0.65, 16, 8, true]];
    for (let k = 0; k < 6000 * SC; k++, i++) {
      const tx = (deuU(i) * 2 - 1) * lim, ty = (deuV(i) * 2 - 1) * lim;
      if (!ok(tx, ty, HALF + 4, 3.5)) continue;
      const f = forest(tx, ty);
      if (R(i * 5 + 2) > 0.1 + Math.max(0, 0.5 - Math.abs(f - 0.5) * 1.6) * 0.5) continue;
      const [r, sc, rad, , ns] = wp(BUSH, R(i * 5 + 3)), [x, y] = P(tx, ty);
      drop(r, x, y, sc * (0.9 + R(i * 5 + 4) * 0.25), R(i * 5 + 4) < 0.5, rad, ns);
    }
    // 3) Đồng hoa: mỗi đám hầu hết cùng 1 nhóm màu, vài bông màu khác
    const FG = [[R3.hoaDo, R3.boDo, R3.hoaDo], [R3.hoaTim, R3.huong, R3.huongNho, R3.boTim], [R3.hoaTrang, R3.boTrang, R3.bo1, R3.hoaLy, R3.bo2], [R3.hoaVang, R3.boVang, R3.hoaVang], [R3.hoaHong, R3.hoaHong, R3.hoaTrang]];
    const FALL = FG.flat();
    for (let k = 0; k < 2600 * SC; k++, i++) {
      const tx = (deuU(i) * 2 - 1) * lim, ty = (deuV(i) * 2 - 1) * lim;
      if (!ok(tx, ty, HALF + 4, 3.2) || fld(tx, ty, 3, 0.07) < 0.58 || forest(tx, ty) > 0.62) continue;
      const main = FG[Math.floor(R(i * 5 + 2) * FG.length)], n = 4 + Math.floor(R(i * 5 + 3) * 5), [bx, by] = P(tx, ty);
      for (let j = 0; j < n; j++) {
        const a = R(i * 31 + j * 7) * Math.PI * 2, d = 10 + R(i * 29 + j * 5) * 60, src = R(i * 37 + j * 3) < 0.75 ? main : FALL, r = src[Math.floor(R(i * 41 + j) * src.length)];
        drop(r, bx + Math.cos(a) * d, by + Math.sin(a) * d * 0.7, 0.42 + R(i * 43 + j) * 0.14, R(i * 47 + j) < 0.5, 14, true);
      }
    }
    // 4) Dưới tán rừng: gốc cây có nấm, nấm, cỏ, bụi hoa nhỏ, đá nhỏ
    const FLOOR = [[R3.goc, 0.50, 30, 3], [R3.namDo, 0.50, 18, 3, true], [R3.namDo, 0.42, 16, 2, true], [R3.co1, 0.60, 16, 2, true], [R3.co2, 0.60, 16, 2, true], [R3.bo2, 0.50, 24, 1, true], [R3.da4, 0.80, 14, 1]];
    for (let k = 0; k < 4200 * SC; k++, i++) {
      const tx = (deuU(i) * 2 - 1) * lim, ty = (deuV(i) * 2 - 1) * lim;
      if (!ok(tx, ty, HALF + 5, 3.5) || forest(tx, ty) < 0.5 || R(i * 5 + 2) > 0.2) continue;
      const [bx, by] = P(tx, ty), n = 1 + Math.floor(R(i * 5 + 3) * 3);
      for (let j = 0; j < n; j++) {
        const [r, sc, rad, , ns] = wp(FLOOR, R(i * 31 + j * 11)), a = R(i * 29 + j) * Math.PI * 2, d = 12 + R(i * 17 + j) * 40;
        drop(r, bx + Math.cos(a) * d, by + Math.sin(a) * d * 0.7, sc * (0.9 + R(i * 43 + j) * 0.2), R(i * 47 + j) < 0.5, rad, ns);
      }
    }
    // 5) Cụm đá: đá to ở giữa, đá nhỏ và đá phủ rêu xung quanh
    const AROUND = [[R3.da3, 0.85], [R3.da4, 0.85], [R3.daRem2, 0.62], [R3.co1, 0.6]];
    for (let k = 0; k < 1400 * SC; k++, i++) {
      const tx = (deuU(i) * 2 - 1) * lim, ty = (deuV(i) * 2 - 1) * lim;
      if (!ok(tx, ty, HALF + 5, 4.5) || fld(tx, ty, 4, 0.06) < 0.64 || R(i * 5 + 2) > 0.35) continue;
      const [bx, by] = P(tx, ty);
      const mossy = R(i * 5 + 3) < 0.5, big = mossy ? [[R3.daRem1, 0.62], [R3.daRem2, 0.68]] : [[R3.da2, 0.85], [R3.da3, 0.9]];
      const [br, bs] = big[Math.floor(R(i * 5 + 4) * 2)];
      drop(br, bx, by, bs + R(i * 7) * 0.15, R(i * 9) < 0.5, 34);
      const n = 2 + Math.floor(R(i * 11) * 3);
      for (let j = 0; j < n; j++) {
        const a = R(i * 31 + j * 3) * Math.PI * 2, d = 40 + R(i * 29 + j) * 40, [r, sc] = AROUND[Math.floor(R(i * 17 + j) * AROUND.length)];
        drop(r, bx + Math.cos(a) * d, by + Math.sin(a) * d * 0.7, sc * (0.9 + R(i * 43 + j) * 0.15), R(i * 47 + j) < 0.5, 18, r === R3.co1);
      }
    }
    // 6) Quanh ao: cỏ cao, hoa oải hương và hoa huệ mọc trên bờ, vài hòn đá
    const SHORE = [[R3.co2, 0.62, 12, 40, true], [R3.co1, 0.7, 12, 14, true], [R3.huong, 0.55, 12, 14, true], [R3.huongNho, 0.6, 12, 8, true], [R3.hoaLy, 0.55, 12, 8, true]];
    PONDS.forEach(([px, py, rx, ry], pi) => {
      for (let j = 0; j < 26; j++) {
        const a = R(pi * 997 + j * 3) * Math.PI * 2, k2 = 1.12 + R(pi * 991 + j) * 0.3, tx = px + Math.cos(a) * rx * k2, ty = py + Math.sin(a) * ry * k2;
        if (Math.hypot(tx, ty) > shoreR(tx, ty) - 3 || roadDist(tx, ty) < 3) continue;
        const [x, y] = P(tx, ty);
        if (R(pi * 983 + j) < 0.78) { const [r, sc, rad, , ns] = wp(SHORE, R(pi * 961 + j)); drop(r, x, y, sc + R(pi * 977 + j) * 0.15, R(pi * 971 + j) < 0.5, rad, ns); }
        else drop(R3.da2, x, y, 0.8, R(pi * 971 + j) < 0.5, 20);
      }
    });
    // 7) Điểm nhấn hiếm, rải xa làng: giếng làng, trại xe rơm, cổng vòm đèn lồng + biển chỉ đường
    for (let k = 0; k < 400 * SC; k++, i++) {
      const tx = (deuU(i) * 2 - 1) * lim, ty = (deuV(i) * 2 - 1) * lim;
      if (!ok(tx, ty, HALF + 14, 6) || R(i * 5 + 2) > 0.05) continue;       // vòng đồng cỏ nhỏ hơn map cũ nên nới xác suất + gần tường hơn để vẫn có vài điểm nhấn
      const [bx, by] = P(tx, ty), kind = Math.floor(R(i * 5 + 3) * 3), fl = R(i * 9) < 0.5;
      if (kind === 0) {                                         // giếng làng
        drop(R3.gieng, bx, by, 0.5, fl, 60); drop(R3.thung, bx + 95, by + 22, 0.5, false, 20); drop(R3.rom2, bx - 100, by + 28, 0.5, fl, 22, true);
        drop(R3.rao2, bx - 20, by + 80, 0.42, false, 30); drop(R3.bo2, bx + 80, by + 70, 0.5, fl, 20, true);
      } else if (kind === 1) {                                  // trại xe rơm
        drop(R3.xeRom, bx, by, 0.5, fl, 50); drop(R3.rom1, bx + 130, by + 24, 0.5, false, 36); drop(R3.thung, bx - 105, by + 16, 0.45, false, 20);
        drop(R3.chuong, bx - 20, by - 110, 0.5, fl, 60); drop(R3.xeHong, bx - 150, by + 70, 0.45, !fl, 45);
      } else {                                                  // cổng vòm + biển chỉ đường
        drop(R3.congVom, bx, by, 0.55, false, 56); drop(R3.rao1, bx - 140, by + 8, 0.45, false, 40); drop(R3.rao1, bx + 140, by + 8, 0.45, true, 40);
        drop(R3.bienChi, bx + 78, by + 70, 0.5, fl, 18); drop(R3.co2, bx - 70, by + 60, 0.6, false, 12, true);
      }
    }
    moRai(R, i, gFree, gAdd, k => [(R(k * 7 + 5) * 2 - 1) * 90, (R(k * 7 + 6) * 2 - 1) * 90], (tx, ty) => ok(tx, ty, HALF + 8, 5), P, 'dong-co', [R17.da]);   // mỏ đá
  })();

  // ===== Rừng rậm (r 89 -> 124 ô) + 4 tế đàn (06/12/2026) =====
  (function jungle() {
    const S = n => Math.max(1, Math.round(n * DEU[1]));   // số vật theo diện tích vùng mới (xem ZS)
    const R = k => hash(k, 233), GR = 96, grid = new Map();
    const gk = (a, b) => (a + 4000) * 10007 + (b + 4000);
    const gAdd = (x, y, r) => { const k = gk(Math.floor(x / GR), Math.floor(y / GR)); let a = grid.get(k); if (!a) grid.set(k, a = []); a.push([x, y, r]); };
    const gFree = (x, y, r) => {
      const cx = Math.floor(x / GR), cy = Math.floor(y / GR);
      for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const a = grid.get(gk(cx + i, cy + j)); if (a) for (const p of a) if (Math.hypot(p[0] - x, p[1] - y) < p[2] + r) return false; }
      return true;
    };
    // 1) 4 tế đàn: gốc cây khổng lồ, cửa hang quay về phía Nam (ảnh nhìn chính diện), tây thì lật ngang cho đỡ giống nhau
    const tw = R5.tedan[2] * TEDAN_SC, th = R5.tedan[3] * TEDAN_SC;
    for (const a of TEDAN) {
      a.x = mid + a.tx * TILE; a.y = mid + a.ty * TILE;
      add(R5.tedan, a.tx, a.ty, TEDAN_SC, { f: a.tx < 0, sh: 0.4, nb: true });
      // CHÂN CHẶN: dùng mặt nạ `altar1Blocked` (cạnh `platBlocked`), phủ kín cả gốc cây, chừa lối vào hang. KHÔNG dùng chân nhỏ rời rạc (lỗi đi xuyên).
      a.spawn = { x: a.x, y: a.y + ALT_SINK - th * 0.05 };                // chỗ boss xuất hiện: miệng hang
      a.arena = { x: a.x, y: a.y - TILE, r: ARENA_R * TILE };  // sân đá lát rêu (tâm, bán kính px)
    }
    for (const p of place) gAdd(p[0], p[1], p[2]);
    const P = (tx, ty) => [mid + tx * TILE, mid + ty * TILE];
    const fld = (tx, ty, k, f) => vnoise(tx * f + k * 13, ty * f + k * 7);
    const dense = () => 0.5;   // phẳng: không tạo khoảng trống / đám dày
    const awayAltar = (tx, ty, r) => { for (const a of TEDAN) if (Math.hypot(tx - a.tx, ty - a.ty + 1) < r) return false; return true; };
    // chỗ hợp lệ: trong rừng (cách sông >= 3 ô, cách bờ ngoài >= 3 ô), không đè đường, sân tế đàn, lối mòn
    const okJ = (tx, ty, road, trail) => { const d = Math.hypot(tx, ty); return d > shoreR(tx, ty) + RIVER_W + 3 && d < shoreR2(tx, ty) - 3 && roadDist(tx, ty) > road && awayAltar(tx, ty, ARENA_R + 3) && trailDist(tx, ty) > trail; };
    const drop = (r, x, y, sc, flip, rad, sh0) => {
      if (!gFree(x, y, rad)) return false;
      D.push([4, r, x, y, sc, sh0 ? NOSHADOW : undefined, flip]);
      gAdd(x, y, rad);
      const f = FP.get(r); if (f) solid(r, x, y, sc, f);
      return true;
    };
    const RIN = RZ(0) + 1, ROUT = RZ(1) - 2;                                                                    // lấy điểm đều theo diện tích trong vành 90..122 ô
    const samp = i => { const a = deuU(i) * Math.PI * 2, d = Math.sqrt(RIN * RIN + deuV(i) * (ROUT * ROUT - RIN * RIN)); return [Math.cos(a) * d, Math.sin(a) * d]; };
    const wp = (list, u) => { let t = 0; for (const e of list) t += e[3]; u *= t; for (const e of list) { u -= e[3]; if (u <= 0) return e; } return list[list.length - 1]; };
    let i = 0;
    // 2) Quanh sân tế đàn: vòng đá, nấm, hoa tím, 3 bụi mắt đỏ rình
    const RIM = [[R4.daTo, 0.55, 44, 3], [R4.daNhon, 0.55, 40, 3], [R4.daCao, 0.55, 36, 3], [R4.daNho, 0.62, 34, 3], [R4.namTo, 0.5, 22, 3, true], [R4.namNho, 0.58, 18, 3, true], [R4.hoaTim, 0.5, 22, 2, true]];
    for (const a of TEDAN) {
      for (let j = 0; j < 16; j++) {
        const ang = R(a.id * 100 + j) * Math.PI * 2, rr = ARENA_R + 0.5 + R(a.id * 100 + 50 + j) * 1.6;
        const [r, sc, rad, , ns] = wp(RIM, R(a.id * 100 + 80 + j)), [x, y] = P(a.tx + Math.cos(ang) * rr, a.ty - 1 + Math.sin(ang) * rr * 0.85);
        drop(r, x, y, sc * (0.9 + R(a.id * 100 + 20 + j) * 0.2), R(a.id * 100 + 30 + j) < 0.5, rad, ns);
      }
      for (let j = 0; j < 3; j++) {
        const ang = Math.PI * (0.15 + 0.7 * j / 2) + R(a.id * 7 + j) * 0.3, [x, y] = P(a.tx + Math.cos(ang) * (ARENA_R + 3), a.ty - 1 + Math.sin(ang) * (ARENA_R + 2.4) * 0.9);
        if (gFree(x, y, 46)) { gAdd(x, y, 46); EYEB.push([x, y, R(a.id * 11 + j)]); }
      }
    }
    // 3) Cây to: rậm ở chỗ "dense" cao, thưa ở khoảng trống; chừa đường, sân tế đàn, lối mòn
    const TREES = [[R4.cay1, 0.70, 0, 26], [R4.cay2, 0.70, 0, 26], [R4.cay3, 0.72, 0, 26], [R4.cayCo, 0.74, 0, 16], [R4.cay4, 0.78, 0, 22]];
    let nTree = 0;
    for (let k = 0; k < S(14000) && nTree < S(3200); k++, i++) {
      const [tx, ty] = samp(i);
      if (!okJ(tx, ty, 5, 3.2)) continue;
      const p = Math.min(0.9, Math.max(0.05, (dense(tx, ty) - 0.28) * 2.8));
      if (R(i * 5 + 2) > p) continue;
      const [r, sc0] = wp(TREES, R(i * 5 + 3)), [x, y] = P(tx, ty), sc = sc0 + R(i * 5 + 4) * 0.14;
      if (drop(r, x, y, sc, R(i * 5 + 4) < 0.5, r[2] * sc * 0.27)) nTree++;
    }
    // 4) Tầng thấp: dương xỉ, lá to, hoa rừng, cỏ (đi xuyên được)
    const PLANTS = [[R4.duong1, 0.62, 34, 14, true], [R4.hoaDoLa, 0.56, 30, 7, true], [R4.duong2, 0.62, 32, 14, true], [R4.laTo, 0.60, 30, 12, true], [R4.duong3, 0.60, 34, 14, true],
      [R4.duong4, 0.64, 34, 12, true], [R4.co1, 0.60, 26, 8, true], [R4.hoaDo2, 0.55, 28, 5, true], [R4.hoaTrang, 0.55, 26, 5, true], [R4.hoaTim, 0.50, 22, 5, true]];
    let nPlant = 0;
    for (let k = 0; k < S(16000) && nPlant < S(4500); k++, i++) {
      const [tx, ty] = samp(i);
      if (!okJ(tx, ty, 2.8, 2.2) || R(i * 5 + 2) > 0.22 + dense(tx, ty) * 0.5) continue;
      const [r, sc, rad, , ns] = wp(PLANTS, R(i * 5 + 3)), [x, y] = P(tx, ty);
      if (drop(r, x, y, sc * (0.9 + R(i * 5 + 4) * 0.25), R(i * 5 + 4) < 0.5, rad, ns)) nPlant++;
    }
    // 5) Vật cản thấp: đá, thân gỗ đổ, gốc rỗng, bụi gai (chặn đường, tạo ngõ ngách)
    const OBST = [[R4.daTo, 0.62, 40, 6], [R4.daNhon, 0.60, 36, 6], [R4.daNho, 0.70, 34, 6], [R4.daCao, 0.60, 34, 5], [R4.daRem, 0.62, 44, 6], [R4.daEch, 0.60, 40, 4], [R4.thanGo, 0.62, 56, 6],
      [R4.thanGo2, 0.62, 50, 6], [R4.thanNam, 0.60, 56, 4], [R4.reCay, 0.64, 48, 6], [R4.goc, 0.60, 36, 5], [R4.gocRong, 0.60, 34, 5], [R4.gai, 0.60, 42, 5]];
    let nObst = 0;
    for (let k = 0; k < S(3600) && nObst < S(480); k++, i++) {
      const [tx, ty] = samp(i);
      if (!okJ(tx, ty, 3.5, 2.4) || R(i * 5 + 2) > 0.24) continue;
      const [r, sc, rad] = wp(OBST, R(i * 5 + 3)), [x, y] = P(tx, ty);
      if (drop(r, x, y, sc * (0.9 + R(i * 5 + 4) * 0.2), R(i * 5 + 4) < 0.5, rad)) nObst++;
    }
    // 6) Điểm nhấn: cụm nấm, xương thú, ao nhỏ phủ rêu
    const ACC = [[R4.namTo, 0.46, 22, 6, true], [R4.namNho, 0.55, 16, 8, true], [R4.soTrau, 0.55, 40, 1], [R4.xuongSuon, 0.55, 40, 1], [R4.ao, 0.60, 50, 2, true]];
    for (let k = 0; k < S(3000); k++, i++) {
      const [tx, ty] = samp(i);
      if (!okJ(tx, ty, 3, 2.4) || R(i * 5 + 2) > 0.2) continue;
      const [bx, by] = P(tx, ty), n = 1 + Math.floor(R(i * 5 + 3) * 3);
      for (let j = 0; j < n; j++) {
        const [r, sc, rad, , ns] = wp(ACC, R(i * 31 + j * 11)), a = R(i * 29 + j) * Math.PI * 2, d = j ? 20 + R(i * 17 + j) * 30 : 0;
        drop(r, bx + Math.cos(a) * d, by + Math.sin(a) * d * 0.7, sc * (0.9 + R(i * 43 + j) * 0.2), R(i * 47 + j) < 0.5, rad, ns);
      }
    }
    // 7) Bụi mắt đỏ: bụi rình thú (hiệu ứng, đi xuyên được; sau này thú lao thẳng nấp ở đây)
    let nEye = 0;
    for (let k = 0; k < S(2500) && nEye < S(56); k++, i++) {
      const [tx, ty] = samp(i);
      if (!okJ(tx, ty, 6, 3.5) || R(i * 5 + 2) > 0.1) continue;
      const [x, y] = P(tx, ty);
      if (!gFree(x, y, 46)) continue;
      gAdd(x, y, 46); EYEB.push([x, y, R(i * 5 + 3)]); nEye++;
    }
    moRai(R, i, gFree, gAdd, samp, (tx, ty) => okJ(tx, ty, 5, 3), P, 'rung-ram-luoi', [R17.dong]);   // mỏ đồng
  })();

  // ----- Đầm lầy: rải vật + 4 tế đàn + bến gỗ + vũng độc (06/12/2026, đẩy trước test sau) -----
  // FLATZ: vật dẹt nằm sát đất (vũng độc, sen, bến gỗ). Khung -> hệ số; vật vẽ với z = y - (cao * hệ số) để nhân vật đứng trên / quanh nó luôn được vẽ SAU (không bị vật che).
  const ARENA2_R = 8.8, FLATZ = new Map();
  (function swamp() {
    const S = n => Math.max(1, Math.round(n * DEU[2]));   // số vật theo diện tích vùng mới (xem ZS)
    const R = k => hash(k, 419), GR = 96, grid = new Map();
    const gk = (a, b) => (a + 4000) * 10007 + (b + 4000);
    const gAdd = (x, y, r) => { const k = gk(Math.floor(x / GR), Math.floor(y / GR)); let a = grid.get(k); if (!a) grid.set(k, a = []); a.push([x, y, r]); };
    const gFree = (x, y, r) => {
      const cx = Math.floor(x / GR), cy = Math.floor(y / GR), rr = Math.ceil(r / GR) + 1;
      for (let i = -rr; i <= rr; i++) for (let j = -rr; j <= rr; j++) { const a = grid.get(gk(cx + i, cy + j)); if (a) for (const p of a) if (Math.hypot(p[0] - x, p[1] - y) < p[2] + r) return false; }
      return true;
    };
    const P = (tx, ty) => [mid + tx * TILE, mid + ty * TILE];
    // 1) 4 tế đàn đầm lầy: nền tròn có vạc độc + 3 cột tô-tem. Tây thì lật ngang. Chân chặn đo trên ảnh (phân số bề ngang tw / chiều cao th sau khi nhân TED2_SC):
    //    [lệch x so với giữa, đáy cao, nửa rộng, sâu, hình]
    const tw = R7.tedan[2] * TED2_SC, th = R7.tedan[3] * TED2_SC;
    // CHÂN CHẶN tế đàn: KHÔNG dùng chân nhỏ rời rạc nữa (lỗi đi xuyên) mà dùng mặt nạ `altar2Blocked` (cạnh `platBlocked`), phủ kín cả tế đàn.
    for (const a of TEDAN2) {
      a.x = mid + a.tx * TILE; a.y = mid + a.ty * TILE;
      add(R7.tedan, a.tx, a.ty, TED2_SC, { f: a.tx < 0, sh: 0.4, nb: true });
      const sg = a.tx < 0 ? -1 : 1;
      a.caul = { x: a.x + sg * -0.0015 * tw, y: a.y + ALT_SINK - 0.47 * th };   // mặt vạc độc (chỗ bong bóng + khí bốc lên)
      a.spawn = { x: a.x, y: a.y + ALT_SINK - th * 0.12 };                      // chỗ boss xuất hiện: bậc thềm phía trước vạc (CHƯA chỉnh trong game)
      a.arena = { x: a.x, y: a.y - 3.2 * TILE, r: ARENA2_R * TILE }; // sân (tâm, bán kính px)
    }
    for (const p of place) gAdd(p[0], p[1], p[2]);
    const fld = (tx, ty, k, f) => vnoise(tx * f + k * 13, ty * f + k * 7);
    const dense = () => 0.5;   // phẳng: không tạo khoảng trống / đám dày
    const okS = (tx, ty, road, trail, lk = 0.03, pq = 2.2) => {
      const d = Math.hypot(tx, ty);
      return d > shoreR2(tx, ty) + RIVER_W + 3 && d < shoreR3(tx, ty) - 3 && roadDist(tx, ty) > road && awayAltar2(tx, ty, ARENA2_R + 3.2) && trailDist2(tx, ty) > trail && lakeN(tx, ty) < LAKE_T - lk && poolQ(tx, ty) > pq;
    };
    const drop = (r, x, y, sc, flip, rad, sh0) => {
      if (!gFree(x, y, rad)) return false;
      D.push([6, r, x, y, sc, sh0 ? NOSHADOW : undefined, flip]);
      gAdd(x, y, rad);
      const f = FP.get(r); if (f) solid(r, x, y, sc, f);
      return true;
    };
    const RIN = RZ(1) + 2, ROUT = RZ(2) - 3;
    const samp = i => { const a = deuU(i) * Math.PI * 2, d = Math.sqrt(RIN * RIN + deuV(i) * (ROUT * ROUT - RIN * RIN)); return [Math.cos(a) * d, Math.sin(a) * d]; };
    const wp = (list, u) => { let t = 0; for (const e of list) t += e[3]; u *= t; for (const e of list) { u -= e[3]; if (u <= 0) return e; } return list[list.length - 1]; };
    let i = 0;
    // 2) Vũng độc (POOLS): ảnh vũng tím / xanh phủ lên chỗ chặn (va chạm đã có ở swBlocked), kèm nấm / sậy quanh bờ
    for (const [px, py, rx, ry, kd] of POOLS) {
      const r = kd ? R6.hoXanh : R6.hoPhuy, sc = rx * 2 * TILE * 1.15 / r[2], [cx, cy] = P(px, py);
      D.push([6, r, cx, cy + r[3] * sc * 0.5, sc, NOSHADOW, R(px * 7 + py * 3) < 0.5]);
      gAdd(cx, cy, rx * TILE * 1.25);
    }
    FLATZ.set(R6.hoPhuy, 1.3); FLATZ.set(R6.hoXanh, 1.3);
    // 3) Bến gỗ: nhô ra mặt hồ ở chỗ bờ (một bên là đất, một bên là nước). Mặt bến (hình chữ nhật) đi được (DOCKS -> onDock trong blocked)
    const DK = [[R6.banBe1, 0.75], [R6.banBe2, 0.8]];
    let nDock = 0;
    for (let k = 0; k < S(9000) && nDock < S(10); k++) {
      const a = R(k * 3 + 700) * Math.PI * 2, d = RIN + 4 + R(k * 3 + 701) * (ROUT - RIN - 8), tx = Math.cos(a) * d, ty = Math.sin(a) * d;
      if (!swWet(tx, ty) || lakeN(tx, ty) > LAKE_T + 0.03 || lakeN(tx, ty) < LAKE_T + 0.012) continue;     // tâm bến ngay mép trong mặt hồ
      const [r, sc] = DK[k % 2], w = r[2] * sc, h = r[3] * sc, hwT = w / 2 / TILE + 0.9;
      const lx = tx - hwT, rx2 = tx + hwT, bl = swBlocked(lx, ty), br = swBlocked(rx2, ty);
      if (bl === br) continue;                                                                           // phải có 1 bên đất, 1 bên nước
      const okSide = (sx, sy) => { const dd = Math.hypot(sx, sy); return dd > shoreR2(sx, sy) + RIVER_W + 1.5 && dd < shoreR3(sx, sy) - 1.5; };
      if (!okSide(lx, ty) || !okSide(rx2, ty)) continue;
      const [x, y] = P(tx, ty);
      if (!gFree(x, y, 150)) continue;
      // nối mặt bến với đất: từ giữa mặt bến đi về phía đất tới chỗ không còn chặn; nếu cách > 70 px sau mép bến thì bỏ, còn không thì kéo dài mặt bến tới đó
      const sd = bl ? -1 : 1, yd = y - h * 0.37;
      let uLand = -1;
      for (let u = 0; u <= w / 2 + 90; u += 6) if (!swBlocked((x + sd * u - mid) / TILE, (yd - mid) / TILE)) { uLand = u; break; }
      if (uLand < 0 || uLand > w * 0.5 + 70) continue;
      const ext = Math.max(w * 0.40, uLand + 12);
      D.push([6, r, x, y, sc, NOSHADOW, bl]);                                                              // lật để đầu bến quay về phía hồ (chưa kiểm hướng trong game)
      DOCKS.push([x - (bl ? ext : w * 0.40), y - h * 0.62, x + (bl ? w * 0.40 : ext), y - h * 0.12]);
      FLATZ.set(r, 0.72); gAdd(x, y, 150); nDock++;
    }
    // 4) Quanh sân tế đàn: đá, nấm tím/xanh, hoa tím, sậy
    const RIM = [[R6.daTo, 0.55, 44, 3], [R6.daNho, 0.55, 36, 3], [R6.da3, 0.55, 40, 3], [R6.daBe, 0.6, 34, 3], [R6.namTim, 0.55, 26, 3, true], [R6.namXanh, 0.55, 26, 3, true], [R6.hoaTim, 0.5, 24, 2, true], [R6.coDuoi, 0.55, 26, 2, true]];
    for (const a of TEDAN2) for (let j = 0; j < 16; j++) {
      const ang = R(a.id * 100 + j) * Math.PI * 2, rr = ARENA2_R + 0.5 + R(a.id * 100 + 50 + j) * 1.6;
      const [r, sc, rad, , ns] = wp(RIM, R(a.id * 100 + 80 + j)), [x, y] = P(a.tx + Math.cos(ang) * rr, a.ty - 3.2 + Math.sin(ang) * rr * 0.85);
      drop(r, x, y, sc * (0.9 + R(a.id * 100 + 20 + j) * 0.2), R(a.id * 100 + 30 + j) < 0.5, rad, ns);
    }
    // 5) Cây to: cây đầm lầy (4 loại), thưa hơn rừng, rậm ở chỗ "dense" cao
    const TREES = [[R6.cay1, 0.62, 0, 26], [R6.cay2, 0.64, 0, 26], [R6.cay3, 0.62, 0, 26], [R6.cay4, 0.64, 0, 26]];
    let nTree = 0;
    for (let k = 0; k < S(12000) && nTree < S(1100); k++, i++) {
      const [tx, ty] = samp(i);
      if (!okS(tx, ty, 5, 3.2, 0.04)) continue;
      const p = Math.min(0.7, Math.max(0.04, (dense(tx, ty) - 0.34) * 2.2));
      if (R(i * 5 + 2) > p) continue;
      const [r, sc0] = wp(TREES, R(i * 5 + 3)), [x, y] = P(tx, ty), sc = sc0 + R(i * 5 + 4) * 0.12;
      if (drop(r, x, y, sc, R(i * 5 + 4) < 0.5, r[2] * sc * 0.27)) nTree++;
    }
    // 6) Sậy / cỏ đuôi mèo dọc bờ hồ (lakeN gần ngưỡng) + quanh vũng độc
    const REEDS = [[R6.duoi1, 0.55, 26, 3, true], [R6.duoi2, 0.55, 26, 3, true], [R6.coDuoi, 0.58, 28, 3, true]];
    let nReed = 0;
    for (let k = 0; k < S(16000) && nReed < S(900); k++, i++) {
      const [tx, ty] = samp(i), ln = lakeN(tx, ty);
      if (ln < LAKE_T - 0.09 || !okS(tx, ty, 3, 2.4, 0.012)) continue;
      const [r, sc, rad, , ns] = wp(REEDS, R(i * 5 + 3)), [x, y] = P(tx, ty);
      if (drop(r, x, y, sc * (0.9 + R(i * 5 + 4) * 0.25), R(i * 5 + 4) < 0.5, rad, ns)) nReed++;
    }
    for (const [px, py, rx, ry, kd] of POOLS) for (let j = 0; j < 5; j++) {
      const ang = R(px * 13 + py * 7 + j) * Math.PI * 2, [x, y] = P(px + Math.cos(ang) * (rx * 1.3 + 0.5), py + Math.sin(ang) * (ry * 1.3 + 0.4));
      const pick = [R6.coDuoi, R6.duoi1, kd ? R6.namXanh : R6.namTim, R6.hoaTim, R6.duong][j % 5];
      drop(pick, x, y, 0.52 + R(px * 5 + j) * 0.12, R(px + j * 9) < 0.5, 24, true);
    }
    // 7) Tầng thấp: lá to, dương xỉ, hoa tím, nấm phát sáng (đi xuyên được)
    const PLANTS = [[R6.laTo, 0.55, 30, 10, true], [R6.duong, 0.58, 32, 10, true], [R6.hoaTim, 0.5, 24, 5, true], [R6.namTim, 0.5, 26, 4, true], [R6.namXanh, 0.5, 26, 4, true], [R6.coDuoi, 0.52, 28, 5, true]];
    let nPlant = 0;
    for (let k = 0; k < S(16000) && nPlant < S(1700); k++, i++) {
      const [tx, ty] = samp(i);
      if (!okS(tx, ty, 2.8, 2.2) || R(i * 5 + 2) > 0.16 + dense(tx, ty) * 0.4) continue;
      const [r, sc, rad, , ns] = wp(PLANTS, R(i * 5 + 3)), [x, y] = P(tx, ty);
      if (drop(r, x, y, sc * (0.9 + R(i * 5 + 4) * 0.25), R(i * 5 + 4) < 0.5, rad, ns)) nPlant++;
    }
    // 8) Vật cản thấp: đá, thân gỗ rỗng (chặn đường, tạo ngõ ngách)
    const OBST = [[R6.daTo, 0.6, 40, 6], [R6.daNho, 0.62, 34, 6], [R6.da3, 0.6, 40, 6], [R6.daBe, 0.62, 34, 5], [R6.thanGo, 0.6, 56, 5]];
    let nObst = 0;
    for (let k = 0; k < S(3600) && nObst < S(260); k++, i++) {
      const [tx, ty] = samp(i);
      if (!okS(tx, ty, 3.5, 2.4) || R(i * 5 + 2) > 0.2) continue;
      const [r, sc, rad] = wp(OBST, R(i * 5 + 3)), [x, y] = P(tx, ty);
      if (drop(r, x, y, sc * (0.9 + R(i * 5 + 4) * 0.2), R(i * 5 + 4) < 0.5, rad)) nObst++;
    }
    // 9) Điểm nhấn: cụm nấm nâu
    let nAcc = 0;
    for (let k = 0; k < S(2500) && nAcc < S(70); k++, i++) {
      const [tx, ty] = samp(i);
      if (!okS(tx, ty, 3, 2.4) || R(i * 5 + 2) > 0.12) continue;
      const [x, y] = P(tx, ty);
      if (drop(R6.namNau, x, y, 0.55 + R(i * 5 + 4) * 0.1, R(i * 5 + 4) < 0.5, 22, true)) nAcc++;
    }
    // 10) Sen nổi trên mặt hồ (chỉ để trang trí, không chặn): chỉ giữa hồ, cách bờ >= 0,04 nhiễu
    const LOTUS = [[R6.senTo, 0.6, 46, 4], [R6.senNho, 0.55, 30, 4], [R6.sen2, 0.6, 46, 3]];
    let nLotus = 0;
    for (let k = 0; k < S(14000) && nLotus < S(220); k++, i++) {
      const [tx, ty] = samp(i);
      if (!swWet(tx, ty) || lakeN(tx, ty) < LAKE_T + 0.045 || R(i * 5 + 2) > 0.25) continue;
      const [r, sc, rad] = wp(LOTUS, R(i * 5 + 3)), [x, y] = P(tx, ty);
      if (drop(r, x, y, sc * (0.9 + R(i * 5 + 4) * 0.2), R(i * 5 + 4) < 0.5, rad, true)) { nLotus++; FLATZ.set(r, 1.2); }
    }
    moRai(R, i, gFree, gAdd, samp, (tx, ty) => okS(tx, ty, 5, 3), P, 'dam-lay-luoi', [R17.bac]);   // mỏ bạc
  })();

  // ===== SA MẠC (vùng 5, r 159 -> 194): vật rải (bước 2, 07/12/2026) =====
  const ARENA3_R = 8.8;
  (function desert() {
    const S = n => Math.max(1, Math.round(n * DEU[3]));   // số vật theo diện tích vùng mới (xem ZS)
    const R = k => hash(k, 823), GR = 96, grid = new Map();
    const gk = (a, b) => (a + 4000) * 10007 + (b + 4000);
    const gAdd = (x, y, r) => { const k = gk(Math.floor(x / GR), Math.floor(y / GR)); let a = grid.get(k); if (!a) grid.set(k, a = []); a.push([x, y, r]); };
    const gFree = (x, y, r) => {
      const cx = Math.floor(x / GR), cy = Math.floor(y / GR), rr = Math.ceil(r / GR) + 1;
      for (let i = -rr; i <= rr; i++) for (let j = -rr; j <= rr; j++) { const a = grid.get(gk(cx + i, cy + j)); if (a) for (const p of a) if (Math.hypot(p[0] - x, p[1] - y) < p[2] + r) return false; }
      return true;
    };
    const P = (tx, ty) => [mid + tx * TILE, mid + ty * TILE];
    // 0) 4 tế đàn sa mạc (nền tròn lát đá có vòng ma pháp đỏ, sọ + xương sườn khổng lồ). Tây thì lật ngang. Va chạm = mặt nạ `altar3Blocked`, vẽ = dải ngang 12 px (nhánh tế đàn trong vòng lặp D).
    const tw = R9.tedan[2] * TED3_SC, th = R9.tedan[3] * TED3_SC;
    const iw = (a, ix, iy) => [a.x + (a.tx < 0 ? -1 : 1) * (ix - R9.tedan[2] / 2 - R9.tedan[0]) * TED3_SC, a.y + ALT_SINK - (R9.tedan[3] + R9.tedan[1] - iy) * TED3_SC];   // toạ độ ảnh -> thế giới
    for (const a of TEDAN3) {
      a.x = mid + a.tx * TILE; a.y = mid + a.ty * TILE;
      add(R9.tedan, a.tx, a.ty, TED3_SC, { f: a.tx < 0, sh: 0.4, nb: true });
      const [cx, cy] = iw(a, 777, 594), [sx, sy] = iw(a, 777, 560);
      a.circle = { x: cx, y: cy, rx: 211 * TED3_SC, ry: 91 * TED3_SC };   // vòng ma pháp đỏ (tâm, nửa rộng, nửa cao px): chỗ hiệu ứng VFX
      a.spawn = { x: sx, y: sy };                                          // chỗ boss xuất hiện: nửa trên vòng ma pháp (ƯỚC LƯỢNG, chưa chỉnh)
      a.arena = { x: a.x, y: a.y - 3.2 * TILE, r: ARENA3_R * TILE };       // sân (tâm, bán kính px)
      place.push([a.x, a.y - th * 0.45, tw * 0.5]);
    }
    for (const p of place) gAdd(p[0], p[1], p[2]);
    const fld = (tx, ty, k, f) => vnoise(tx * f + k * 13, ty * f + k * 7);
    const dense = () => 0.5;   // phẳng: không tạo khoảng trống / đám dày
    const stony = () => 0.5;   // phẳng: không tạo khoảng trống / đám dày
    const okD = (tx, ty, road, trail, oas = 2.4) => {
      const d = Math.hypot(tx, ty);
      return d > shoreR3(tx, ty) + RIVER_W + 3 && d < shoreR4(tx, ty) - 3 && roadDist(tx, ty) > road && awayAltar3(tx, ty, ARENA3_R + 3.2) && trailDist3(tx, ty) > trail && oasisQ(tx, ty) > oas;
    };
    const drop = (r, x, y, sc, flip, rad, sh0) => {
      if (!gFree(x, y, rad)) return false;
      D.push([8, r, x, y, sc, sh0 ? NOSHADOW : undefined, flip]);
      gAdd(x, y, rad);
      const f = FP.get(r); if (f) solid(r, x, y, sc, f);
      return true;
    };
    const RIN = RZ(2) + 2, ROUT = RZ(3) - 2;
    const samp = i => { const a = deuU(i) * Math.PI * 2, d = Math.sqrt(RIN * RIN + deuV(i) * (ROUT * ROUT - RIN * RIN)); return [Math.cos(a) * d, Math.sin(a) * d]; };
    const wp = (list, u) => { let t = 0; for (const e of list) t += e[3]; u *= t; for (const e of list) { u -= e[3]; if (u <= 0) return e; } return list[list.length - 1]; };
    let i = 0;
    // 1) Quanh ốc đảo: hoa vàng / hoa hồng, lê gai hoa, thùa, cỏ khô, viên đá (đi xuyên được, trừ đá)
    const OAS = [[R8.hoaVang, 0.5, 26, 3, true], [R8.hoaHong, 0.5, 26, 3, true], [R8.lePhai, 0.5, 30, 3, true], [R8.thua1, 0.5, 26, 3, true], [R8.thua2, 0.5, 26, 3, true], [R8.buiCo, 0.5, 26, 2, true], [R8.daVien1, 0.6, 18, 2, true], [R8.daVien2, 0.6, 18, 2, true]];
    let nOas = 0;
    OASES.forEach(([ox, oy, rx, ry], oi) => {
      for (let j = 0; j < 16; j++) {
        const ang = R(oi * 211 + j) * Math.PI * 2, k = 1.38 + R(oi * 211 + 60 + j) * 0.55, [x, y] = P(ox + Math.cos(ang) * rx * k, oy + Math.sin(ang) * ry * k);
        const [r, sc, rad, , ns] = wp(OAS, R(oi * 211 + 120 + j));
        if (drop(r, x, y, sc * (0.9 + R(oi * 211 + 180 + j) * 0.25), R(oi * 211 + 30 + j) < 0.5, rad, ns)) nOas++;
      }
    });
    // 1b) Quanh sân tế đàn (ngoài ảnh tế đàn): đá đỏ, xương rồng, xương thú, bụi khô
    const RIM = [[R8.daLon, 0.58, 70, 3], [R8.daPhien2, 0.55, 80, 2], [R8.daCum, 0.58, 70, 3], [R8.xr1, 0.58, 30, 3], [R8.xr3, 0.6, 36, 2], [R8.xrTron, 0.56, 34, 3], [R8.xuongSuon, 0.52, 60, 2, true], [R8.soBo, 0.52, 46, 2, true], [R8.xuongDui, 0.55, 34, 2, true], [R8.buiKho1, 0.52, 34, 3, true], [R8.bui1, 0.52, 30, 3, true]];
    let nRim = 0;
    for (const a of TEDAN3) for (let j = 0; j < 20; j++) {
      const ang = R(a.id * 100 + j) * Math.PI * 2, rr = 8.6 + R(a.id * 100 + 50 + j) * 2.2;
      const [r, sc, rad, , ns] = wp(RIM, R(a.id * 100 + 80 + j)), [x, y] = P(a.tx + Math.cos(ang) * rr, a.ty - 3.2 + Math.sin(ang) * rr * 0.85);
      if (roadDist((x - mid) / TILE, (y - mid) / TILE) < 3.4) continue;
      if (drop(r, x, y, sc * (0.9 + R(a.id * 100 + 20 + j) * 0.2), R(a.id * 100 + 30 + j) < 0.5, rad, ns)) nRim++;
    }
    // 2) Tàn tích: cổng vòm / cột + bình + xương + đá, ~9 cụm rải xa đường
    const RUIN_MAIN = [[R8.cong, 0.64, 130, 4], [R8.cot1, 0.62, 90, 3], [R8.cotGay, 0.62, 80, 3]];
    const RUIN_SIDE = [[R8.cotThap, 0.6, 60, 3], [R8.binh1, 0.6, 50, 2], [R8.binhVo, 0.6, 50, 2], [R8.binh2, 0.6, 44, 2], [R8.binhDo, 0.6, 60, 2], [R8.xuongSuon, 0.55, 60, 2, true], [R8.soBo, 0.55, 50, 2, true], [R8.daPhien2, 0.55, 70, 2], [R8.buiKho1, 0.5, 40, 2, true]];
    let nRuin = 0;
    for (let k = 0; k < S(4000) && nRuin < S(9); k++, i++) {
      const [tx, ty] = samp(i);
      if (!okD(tx, ty, 9, 8, 4)) continue;
      const [x, y] = P(tx, ty);
      if (!gFree(x, y, 280)) continue;
      const [rm, sc, rad] = wp(RUIN_MAIN, R(i * 5 + 3));
      if (!drop(rm, x, y, sc, R(i * 5 + 4) < 0.5, rad)) continue;
      for (let j = 0; j < 5; j++) {
        const a2 = R(i * 31 + j) * Math.PI * 2, dd = 2.2 + R(i * 31 + 9 + j) * 2.4, [x2, y2] = P(tx + Math.cos(a2) * dd, ty + Math.sin(a2) * dd * 0.7);
        const [r, sc2, rad2, , ns] = wp(RUIN_SIDE, R(i * 31 + 19 + j));
        drop(r, x2, y2, sc2 * (0.92 + R(i * 31 + 29 + j) * 0.18), R(i * 31 + 39 + j) < 0.5, rad2, ns);
      }
      nRuin++;
    }
    // 3) Cây khô to (thưa, rậm ở chỗ \"dense\" cao)
    const TREES = [[R8.cayKho1, 0.62, 0, 24], [R8.cayKho2, 0.60, 0, 24]];
    let nTree = 0;
    for (let k = 0; k < S(9000) && nTree < S(90); k++, i++) {
      const [tx, ty] = samp(i);
      if (!okD(tx, ty, 5, 3.2) || R(i * 5 + 2) > Math.min(0.5, Math.max(0.03, (dense(tx, ty) - 0.45) * 1.6))) continue;
      const [r, sc0] = wp(TREES, R(i * 5 + 3)), [x, y] = P(tx, ty);
      if (drop(r, x, y, sc0 + R(i * 5 + 4) * 0.1, R(i * 5 + 4) < 0.5, r[2] * sc0 * 0.22)) nTree++;
    }
    // 4) Xương rồng (cao, tròn, cụm, lê gai), mọc thành đám ở chỗ \"dense\"
    const CACT = [[R8.xr1, 0.6, 30, 5], [R8.xr2, 0.6, 30, 5], [R8.xr3, 0.62, 36, 4], [R8.xrTron, 0.58, 34, 5], [R8.xrNhom, 0.58, 40, 3], [R8.xrNhom2, 0.58, 40, 3], [R8.xrGai, 0.6, 36, 4], [R8.lePhai, 0.55, 34, 3, true]];
    let nCact = 0;
    for (let k = 0; k < S(14000) && nCact < S(520); k++, i++) {
      const [tx, ty] = samp(i);
      if (!okD(tx, ty, 3.2, 2.4) || R(i * 5 + 2) > 0.05 + Math.max(0, dense(tx, ty) - 0.35) * 0.9) continue;
      const [r, sc, rad, , ns] = wp(CACT, R(i * 5 + 3)), [x, y] = P(tx, ty);
      if (drop(r, x, y, sc * (0.9 + R(i * 5 + 4) * 0.25), R(i * 5 + 4) < 0.5, rad, ns)) nCact++;
    }
    // 5) Đá đỏ: cụm (đá to + vài đá nhỏ) ở chỗ \"stony\" cao; vật cản tạo ngõ ngách
    const ROCKS = [[R8.daLon, 0.62, 80, 4], [R8.daPhien1, 0.55, 110, 3], [R8.daPhien2, 0.58, 80, 3], [R8.daCum, 0.6, 70, 3], [R8.daCo, 0.6, 80, 3], [R8.daBui, 0.6, 80, 3], [R8.daNhon, 0.6, 50, 3]];
    const SMALL = [[R8.daVien1, 0.6, 18, 3, true], [R8.daVien2, 0.6, 18, 3, true], [R8.daDet1, 0.6, 30, 3, true], [R8.daDet2, 0.6, 28, 3, true], [R8.daNhon, 0.4, 30, 1]];
    let nRock = 0, nPeb = 0;
    for (let k = 0; k < S(9000) && nRock < S(230); k++, i++) {
      const [tx, ty] = samp(i);
      if (!okD(tx, ty, 3.5, 2.6) || R(i * 5 + 2) > Math.max(0.03, (stony(tx, ty) - 0.40) * 1.5)) continue;
      const [r, sc, rad] = wp(ROCKS, R(i * 5 + 3)), [x, y] = P(tx, ty);
      if (!drop(r, x, y, sc * (0.9 + R(i * 5 + 4) * 0.2), R(i * 5 + 4) < 0.5, rad)) continue;
      nRock++;
      for (let j = 0; j < 3; j++) {
        const a2 = R(i * 17 + j) * Math.PI * 2, dd = 1.6 + R(i * 17 + 9 + j) * 1.4, [x2, y2] = P(tx + Math.cos(a2) * dd, ty + Math.sin(a2) * dd * 0.7);
        const [r2, sc2, rad2, , ns] = wp(SMALL, R(i * 17 + 19 + j));
        if (drop(r2, x2, y2, sc2 * (0.9 + R(i * 17 + 29 + j) * 0.2), R(i * 17 + 39 + j) < 0.5, rad2, ns)) nPeb++;
      }
    }
    // 6) Tầng thấp: bụi khô, bụi cành, cỏ khô, thùa, hoa (đi xuyên được)
    const PLANTS = [[R8.bui1, 0.55, 30, 8, true], [R8.bui2, 0.55, 30, 7, true], [R8.buiCo, 0.52, 30, 7, true], [R8.buiKho1, 0.52, 34, 5, true], [R8.buiKho2, 0.52, 34, 5, true], [R8.thua1, 0.5, 26, 5, true], [R8.thua2, 0.5, 26, 5, true], [R8.hoaVang, 0.48, 24, 2, true], [R8.hoaHong, 0.48, 24, 2, true]];
    let nPlant = 0;
    for (let k = 0; k < S(22000) && nPlant < S(1100); k++, i++) {
      const [tx, ty] = samp(i);
      if (!okD(tx, ty, 2.6, 2.2) || R(i * 5 + 2) > 0.10 + dense(tx, ty) * 0.35) continue;
      const [r, sc, rad, , ns] = wp(PLANTS, R(i * 5 + 3)), [x, y] = P(tx, ty);
      if (drop(r, x, y, sc * (0.9 + R(i * 5 + 4) * 0.25), R(i * 5 + 4) < 0.5, rad, ns)) nPlant++;
    }
    // 7) Xương thú + bình lẻ (điểm nhấn hiếm, đi xuyên được trừ bình)
    const ACC = [[R8.soBo, 0.55, 46, 4, true], [R8.xuongSuon, 0.55, 60, 3, true], [R8.soNho, 0.55, 40, 3, true], [R8.xuongDui, 0.55, 34, 3, true], [R8.xuongBe, 0.6, 22, 2, true], [R8.suonNho, 0.55, 40, 3, true], [R8.binh1, 0.58, 40, 1], [R8.binh2, 0.58, 36, 1], [R8.binhVo, 0.58, 40, 1]];
    let nAcc = 0;
    for (let k = 0; k < S(6000) && nAcc < S(120); k++, i++) {
      const [tx, ty] = samp(i);
      if (!okD(tx, ty, 3, 2.4) || R(i * 5 + 2) > 0.10) continue;
      const [r, sc, rad, , ns] = wp(ACC, R(i * 5 + 3)), [x, y] = P(tx, ty);
      if (drop(r, x, y, sc * (0.9 + R(i * 5 + 4) * 0.2), R(i * 5 + 4) < 0.5, rad, ns)) nAcc++;
    }
    moRai(R, i, gFree, gAdd, samp, (tx, ty) => okD(tx, ty, 5, 3), P, 'sa-mac-luoi', [R17.vang]);   // mỏ vàng
  })();

  // ===== NÚI TUYẾT (vùng 6, r 194 -> 229): vật rải (bước 2, 07/12/2026) =====
  const ARENA4_R = 8.8, SNOW_CRY = [];                                 // SNOW_CRY: vị trí pha lê băng [x, y, rộng, cao] để rải tia lấp lánh (VFX)
  (function snow() {
    const S = n => Math.max(1, Math.round(n * DEU[4]));   // số vật theo diện tích vùng mới (xem ZS)
    const R = k => hash(k, 947), GR = 96, grid = new Map();
    const gk = (a, b) => (a + 4000) * 10007 + (b + 4000);
    const gAdd = (x, y, r) => { const k = gk(Math.floor(x / GR), Math.floor(y / GR)); let a = grid.get(k); if (!a) grid.set(k, a = []); a.push([x, y, r]); };
    const gFree = (x, y, r) => {
      const cx = Math.floor(x / GR), cy = Math.floor(y / GR), rr = Math.ceil(r / GR) + 1;
      for (let i = -rr; i <= rr; i++) for (let j = -rr; j <= rr; j++) { const a = grid.get(gk(cx + i, cy + j)); if (a) for (const p of a) if (Math.hypot(p[0] - x, p[1] - y) < p[2] + r) return false; }
      return true;
    };
    const P = (tx, ty) => [mid + tx * TILE, mid + ty * TILE];
    // 0) 4 tế đàn núi tuyết (nền tròn lát đá có bông tuyết phát sáng, bia đá, khối pha lê băng khổng lồ). Tây thì lật ngang. Va chạm = mặt nạ `altar4Blocked`, vẽ = dải ngang 12 px (nhánh tế đàn trong vòng lặp D).
    const tw = R11.tedan[2] * TED4_SC, th = R11.tedan[3] * TED4_SC;
    const iw = (a, ix, iy) => [a.x + (a.tx < 0 ? -1 : 1) * (ix - R11.tedan[2] / 2 - R11.tedan[0]) * TED4_SC, a.y + ALT_SINK - (R11.tedan[3] + R11.tedan[1] - iy) * TED4_SC];   // toạ độ ảnh -> thế giới
    for (const a of TEDAN4) {
      a.x = mid + a.tx * TILE; a.y = mid + a.ty * TILE;
      add(R11.tedan, a.tx, a.ty, TED4_SC, { f: a.tx < 0, sh: 0.4, nb: true });
      const [cx, cy] = iw(a, 800, 590), [sx, sy] = iw(a, 800, 560);
      a.circle = { x: cx, y: cy, rx: 200 * TED4_SC, ry: 75 * TED4_SC };    // vòng bông tuyết phát sáng (tâm, nửa rộng, nửa cao px): chỗ hiệu ứng VFX
      a.spawn = { x: sx, y: sy };                                          // chỗ boss xuất hiện: giữa bông tuyết (ƯỚC LƯỢNG, chưa chỉnh)
      a.arena = { x: a.x, y: a.y - 3.2 * TILE, r: ARENA4_R * TILE };       // sân (tâm, bán kính px)
      place.push([a.x, a.y - th * 0.45, tw * 0.5]);
    }
    for (const p of place) gAdd(p[0], p[1], p[2]);
    const fld = (tx, ty, k, f) => vnoise(tx * f + k * 13, ty * f + k * 7);
    const dense = () => 0.5;   // phẳng: không tạo khoảng trống / đám dày
    const stony = () => 0.5;   // phẳng: không tạo khoảng trống / đám dày
    const icy = (tx, ty) => fld(tx, ty, 35, 0.07) * 0.6 + fld(tx, ty, 36, 0.18) * 0.4;            // chỗ nhiều pha lê băng
    const okN = (tx, ty, road, trail) => {
      const d = Math.hypot(tx, ty);
      return d > shoreR4(tx, ty) + RIVER_W + 3 && d < shoreR5(tx, ty) - 3 && roadDist(tx, ty) > road && awayAltar4(tx, ty, ARENA4_R + 3.2) && trailDist4(tx, ty) > trail;
    };
    const drop = (r, x, y, sc, flip, rad, sh0) => {
      if (!gFree(x, y, rad)) return false;
      D.push([10, r, x, y, sc, sh0 ? NOSHADOW : undefined, flip]);
      if (r === R10.phaLeLon || r === R10.phaLe1 || r === R10.phaLe2 || r === R10.phaLe3 || r === R10.phaLeCum) SNOW_CRY.push([x, y, r[2] * sc, r[3] * sc]);
      gAdd(x, y, rad);
      const f = FP.get(r); if (f) solid(r, x, y, sc, f);
      return true;
    };
    const RIN = RZ(3) + 2, ROUT = RZ(4) - 2;
    const samp = i => { const a = deuU(i) * Math.PI * 2, d = Math.sqrt(RIN * RIN + deuV(i) * (ROUT * ROUT - RIN * RIN)); return [Math.cos(a) * d, Math.sin(a) * d]; };
    const wp = (list, u) => { let t = 0; for (const e of list) t += e[3]; u *= t; for (const e of list) { u -= e[3]; if (u <= 0) return e; } return list[list.length - 1]; };
    FLATZ.set(R10.dongTuyet1, 0.9); FLATZ.set(R10.dongTuyet2, 0.9);
    let i = 0;
    // 1) Quanh sân tế đàn (ngoài ảnh tế đàn): pha lê, đá, tháp đá, bụi, đống tuyết
    const RIM = [[R10.phaLe1, 0.5, 60, 3], [R10.phaLe2, 0.52, 50, 3], [R10.phaLeCum, 0.5, 60, 2], [R10.daTo, 0.5, 80, 2], [R10.daVua, 0.55, 60, 2], [R10.thapDa, 0.55, 40, 2], [R10.buiTuyet1, 0.5, 40, 3, true], [R10.buiTuyet2, 0.5, 40, 3, true], [R10.dongTuyet1, 0.5, 60, 2, true], [R10.coBang1, 0.5, 40, 2, true]];
    let nRim = 0;
    for (const a of TEDAN4) for (let j = 0; j < 20; j++) {
      const ang = R(a.id * 100 + j) * Math.PI * 2, rr = 8.6 + R(a.id * 100 + 50 + j) * 2.2;
      const [r, sc, rad, , ns] = wp(RIM, R(a.id * 100 + 80 + j)), [x, y] = P(a.tx + Math.cos(ang) * rr, a.ty - 3.2 + Math.sin(ang) * rr * 0.85);
      if (roadDist((x - mid) / TILE, (y - mid) / TILE) < 3.4) continue;
      if (drop(r, x, y, sc * (0.9 + R(a.id * 100 + 20 + j) * 0.2), R(a.id * 100 + 30 + j) < 0.5, rad, ns)) nRim++;
    }
    // 2) Thông tuyết (thành đám ở chỗ "dense")
    const PINES = [[R10.thong1, 0.66, 0, 4], [R10.thong2, 0.68, 0, 4], [R10.thong3, 0.70, 0, 4]];
    let nPine = 0;
    for (let k = 0; k < S(16000) && nPine < S(560); k++, i++) {
      const [tx, ty] = samp(i);
      if (!okN(tx, ty, 5, 3.2) || R(i * 5 + 2) > Math.min(0.55, Math.max(0.04, (dense(tx, ty) - 0.40) * 1.7))) continue;
      const [r, sc0] = wp(PINES, R(i * 5 + 3)), [x, y] = P(tx, ty), sc = sc0 * (0.9 + R(i * 5 + 4) * 0.2);
      if (drop(r, x, y, sc, R(i * 5 + 4) < 0.5, r[2] * sc * 0.22)) nPine++;
    }
    // 3) Cây trụi (thưa, lẫn trong rừng)
    const DEAD = [[R10.cayTrui1, 0.62, 0, 3], [R10.cayTrui2, 0.62, 0, 3]];
    let nDead = 0;
    for (let k = 0; k < S(9000) && nDead < S(120); k++, i++) {
      const [tx, ty] = samp(i);
      if (!okN(tx, ty, 5, 3.2) || R(i * 5 + 2) > Math.min(0.4, Math.max(0.03, (dense(tx, ty) - 0.35) * 0.9))) continue;
      const [r, sc0] = wp(DEAD, R(i * 5 + 3)), [x, y] = P(tx, ty), sc = sc0 * (0.9 + R(i * 5 + 4) * 0.2);
      if (drop(r, x, y, sc, R(i * 5 + 4) < 0.5, r[2] * sc * 0.2)) nDead++;
    }
    // 4) Pha lê băng: cụm ở chỗ "icy" cao (vật cản)
    const CRYS = [[R10.phaLeLon, 0.5, 70, 2], [R10.phaLe1, 0.55, 60, 3], [R10.phaLe2, 0.58, 50, 3], [R10.phaLe3, 0.55, 60, 3], [R10.phaLeCum, 0.55, 70, 3]];
    let nCrys = 0;
    for (let k = 0; k < S(12000) && nCrys < S(150); k++, i++) {
      const [tx, ty] = samp(i);
      if (!okN(tx, ty, 3.5, 2.6) || R(i * 5 + 2) > Math.max(0.01, (icy(tx, ty) - 0.52) * 1.2)) continue;
      const [r, sc, rad] = wp(CRYS, R(i * 5 + 3)), [x, y] = P(tx, ty);
      if (drop(r, x, y, sc * (0.9 + R(i * 5 + 4) * 0.2), R(i * 5 + 4) < 0.5, rad)) nCrys++;
    }
    // 5) Đá phủ tuyết: cụm (đá to + vài đá nhỏ) ở chỗ "stony" cao; tháp đá hiếm
    const ROCKS = [[R10.daTo, 0.58, 80, 4], [R10.daLon, 0.58, 90, 3], [R10.daVua, 0.6, 70, 4], [R10.daNho, 0.6, 50, 3], [R10.thapDa, 0.6, 40, 1]];
    let nRock = 0, nPeb = 0;
    for (let k = 0; k < S(9000) && nRock < S(200); k++, i++) {
      const [tx, ty] = samp(i);
      if (!okN(tx, ty, 3.5, 2.6) || R(i * 5 + 2) > Math.max(0.03, (stony(tx, ty) - 0.40) * 1.5)) continue;
      const [r, sc, rad] = wp(ROCKS, R(i * 5 + 3)), [x, y] = P(tx, ty);
      if (!drop(r, x, y, sc * (0.9 + R(i * 5 + 4) * 0.2), R(i * 5 + 4) < 0.5, rad)) continue;
      nRock++;
      for (let j = 0; j < 3; j++) {
        const a2 = R(i * 17 + j) * Math.PI * 2, dd = 1.6 + R(i * 17 + 9 + j) * 1.4, [x2, y2] = P(tx + Math.cos(a2) * dd, ty + Math.sin(a2) * dd * 0.7);
        if (drop(R10.dongTuyet2, x2, y2, 0.45 + R(i * 17 + 29 + j) * 0.12, R(i * 17 + 39 + j) < 0.5, 40, true)) nPeb++;
      }
    }
    // 6) Tầng thấp: bụi tuyết, bụi quả đỏ, cỏ băng, cành trụi, đống tuyết (đi xuyên được)
    const PLANTS = [[R10.buiTuyet1, 0.5, 34, 7, true], [R10.buiTuyet2, 0.5, 34, 7, true], [R10.buiLon, 0.46, 40, 4, true], [R10.buiQua, 0.5, 34, 3, true], [R10.coBang1, 0.5, 30, 6, true], [R10.coBang2, 0.5, 30, 6, true], [R10.canhTrui, 0.5, 30, 4, true], [R10.dongTuyet1, 0.5, 60, 3, true], [R10.dongTuyet2, 0.5, 50, 3, true]];
    let nPlant = 0;
    for (let k = 0; k < S(24000) && nPlant < S(1100); k++, i++) {
      const [tx, ty] = samp(i);
      if (!okN(tx, ty, 2.6, 2.2) || R(i * 5 + 2) > 0.10 + dense(tx, ty) * 0.35) continue;
      const [r, sc, rad, , ns] = wp(PLANTS, R(i * 5 + 3)), [x, y] = P(tx, ty);
      if (drop(r, x, y, sc * (0.9 + R(i * 5 + 4) * 0.25), R(i * 5 + 4) < 0.5, rad, ns)) nPlant++;
    }
    // 7) Điểm nhấn hiếm: khúc gỗ, biển chỉ đường, đá đứng
    const ACC = [[R10.gocLon, 0.55, 90, 3], [R10.goc2, 0.55, 80, 3], [R10.bien2, 0.55, 30, 2], [R10.bien3, 0.55, 30, 2], [R10.thapDa, 0.6, 40, 2]];
    let nAcc = 0;
    for (let k = 0; k < S(6000) && nAcc < S(70); k++, i++) {
      const [tx, ty] = samp(i);
      if (!okN(tx, ty, 3, 2.4) || R(i * 5 + 2) > 0.08) continue;
      const [r, sc, rad] = wp(ACC, R(i * 5 + 3)), [x, y] = P(tx, ty);
      if (drop(r, x, y, sc * (0.92 + R(i * 5 + 4) * 0.16), R(i * 5 + 4) < 0.5, rad)) nAcc++;
    }
    moRai(R, i, gFree, gAdd, samp, (tx, ty) => okN(tx, ty, 5, 3), P, 'nui-tuyet-luoi', [R17.kimCuong, R17.lucBao]);   // mỏ kim cương + lục bảo
  })();

  // ===== NÚI LỬA (vùng 7, r 229 -> 264): vật rải (bước 2, 07/12/2026) =====
  const LAVA_GLOW = [];                                                // LAVA_GLOW: vị trí pha lê đỏ / chậu lửa / núi lửa nhỏ [loại, x, y, rộng, cao] để làm VFX sau (bước 4)
  (function lava() {
    const S = n => Math.max(1, Math.round(n * DEU[5]));   // số vật theo diện tích vùng mới (xem ZS)
    const R = k => hash(k, 1013), GR = 96, grid = new Map();
    const gk = (a, b) => (a + 4000) * 10007 + (b + 4000);
    const gAdd = (x, y, r) => { const k = gk(Math.floor(x / GR), Math.floor(y / GR)); let a = grid.get(k); if (!a) grid.set(k, a = []); a.push([x, y, r]); };
    const gFree = (x, y, r) => {
      const cx = Math.floor(x / GR), cy = Math.floor(y / GR), rr = Math.ceil(r / GR) + 1;
      for (let i = -rr; i <= rr; i++) for (let j = -rr; j <= rr; j++) { const a = grid.get(gk(cx + i, cy + j)); if (a) for (const p of a) if (Math.hypot(p[0] - x, p[1] - y) < p[2] + r) return false; }
      return true;
    };
    const P = (tx, ty) => [mid + tx * TILE, mid + ty * TILE];
    // 0) 4 tế đàn núi lửa (sàn tròn có vòng ma pháp, 3 bia khổng lồ có sừng + xích, chậu lửa, sọ thú). Tây thì lật ngang. Va chạm = mặt nạ `altar5Blocked`, vẽ = dải ngang 12 px (nhánh tế đàn trong vòng lặp D).
    const iw = (a, ix, iy) => [a.x + (a.tx < 0 ? -1 : 1) * (ix - R13.tedan[2] / 2 - R13.tedan[0]) * TED5_SC, a.y + ALT_SINK - (R13.tedan[3] + R13.tedan[1] - iy) * TED5_SC];   // toạ độ ảnh -> thế giới
    for (const a of TEDAN5) {
      a.x = mid + a.tx * TILE; a.y = mid + a.ty * TILE;
      add(R13.tedan, a.tx, a.ty, TED5_SC, { f: a.tx < 0, sh: 0.4, nb: true });
      const [cx, cy] = iw(a, 846, 565), [fx, fy] = iw(a, 300, 560), [gx, gy] = iw(a, 1270, 550);
      a.circle = { x: cx, y: cy, rx: 215 * TED5_SC, ry: 80 * TED5_SC };    // vòng ma pháp phát sáng (tâm, nửa rộng, nửa cao px): chỗ hiệu ứng VFX
      a.spawn = { x: cx, y: cy };                                          // chỗ boss xuất hiện: giữa vòng ma pháp (ƯỚC LƯỢNG, chưa chỉnh)
      a.torches = [{ x: fx, y: fy }, { x: gx, y: gy }];                    // 2 chậu lửa trên tế đàn (chỗ VFX lửa, bước 4)
      a.arena = { x: a.x, y: a.y - 3.2 * TILE, r: ARENA5_R * TILE };       // sân (tâm, bán kính px)
    }
    const fld = (tx, ty, k, f) => vnoise(tx * f + k * 13, ty * f + k * 7);
    const dense = () => 0.5;   // phẳng: không tạo khoảng trống / đám dày
    const stony = () => 0.5;   // phẳng: không tạo khoảng trống / đám dày
    const cryst = (tx, ty) => fld(tx, ty, 45, 0.07) * 0.6 + fld(tx, ty, 46, 0.18) * 0.4;          // chỗ nhiều pha lê đỏ
    const ruin = (tx, ty) => fld(tx, ty, 47, 0.05) * 0.6 + fld(tx, ty, 48, 0.15) * 0.4;           // chỗ có tàn tích
    const okL = (tx, ty, road, trail) => {
      const d = Math.hypot(tx, ty);
      if (!(d > shoreR5(tx, ty) + RIVER_W + 3 && d < shoreR6(tx, ty) - 3 && roadDist(tx, ty) > road && awayAltar5(tx, ty, ARENA5_R + 3.2) && trailDist5(tx, ty) > trail)) return false;
      return !(lavaOK(tx, ty) && lavaF(tx, ty) > LAVA_T - 0.05);                                    // không đặt sát / trên hồ dung nham
    };
    const drop = (r, x, y, sc, flip, rad, sh0) => {
      if (!gFree(x, y, rad)) return false;
      D.push([12, r, x, y, sc, sh0 ? NOSHADOW : undefined, flip]);
      if (r === R12.phaLeLon || r === R12.phaLeNho || r === R12.cumDaChay || r === R12.cumDaPhaLe || r === R12.daPhaLeBe) LAVA_GLOW.push(['cry', x, y, r[2] * sc, r[3] * sc]);
      else if (r === R12.chauLua1 || r === R12.chauLua2 || r === R12.chauLua3) LAVA_GLOW.push(['fire', x, y, r[2] * sc, r[3] * sc]);
      else if (r === R12.nuiLuaNho) LAVA_GLOW.push(['vent', x, y, r[2] * sc, r[3] * sc]);
      gAdd(x, y, rad);
      const f = FP.get(r); if (f) solid(r, x, y, sc, f);
      return true;
    };
    const RIN = RZ(4) + 3, ROUT = RZ(5) - 3;
    const samp = i => { const a = deuU(i) * Math.PI * 2, d = Math.sqrt(RIN * RIN + deuV(i) * (ROUT * ROUT - RIN * RIN)); return [Math.cos(a) * d, Math.sin(a) * d]; };
    const wp = (list, u) => { let t = 0; for (const e of list) t += e[3]; u *= t; for (const e of list) { u -= e[3]; if (u <= 0) return e; } return list[list.length - 1]; };
    let i = 0;
    // 1) Quanh sân tế đàn (sân còn trống, tế đàn đặt ở bước 3): chậu lửa, pha lê đỏ, cột rune, bia, đống đá
    const RIM = [[R12.chauLua1, 0.5, 60, 2], [R12.chauLua2, 0.5, 60, 2], [R12.chauLua3, 0.5, 60, 2], [R12.phaLeLon, 0.5, 60, 3], [R12.phaLeNho, 0.52, 50, 3], [R12.cumDaChay, 0.5, 60, 2], [R12.cotRune1, 0.5, 50, 2], [R12.cotRune2, 0.5, 50, 2], [R12.bia1, 0.55, 40, 2], [R12.bia2, 0.55, 40, 2], [R12.dongDa1, 0.45, 80, 2], [R12.dongDa4, 0.45, 80, 2]];
    let nRim = 0;
    for (const a of TEDAN5) for (let j = 0; j < 22; j++) {
      const ang = R(a.id * 100 + j) * Math.PI * 2, rr = 8.6 + R(a.id * 100 + 50 + j) * 2.4;
      const [r, sc, rad, , ns] = wp(RIM, R(a.id * 100 + 80 + j)), [x, y] = P(a.tx + Math.cos(ang) * rr, a.ty - 3.2 + Math.sin(ang) * rr * 0.85);
      if (roadDist((x - mid) / TILE, (y - mid) / TILE) < 3.4) continue;
      if (lavaOK((x - mid) / TILE, (y - mid) / TILE) && lavaF((x - mid) / TILE, (y - mid) / TILE) > LAVA_T - 0.05) continue;
      if (drop(r, x, y, sc * (0.9 + R(a.id * 100 + 20 + j) * 0.2), R(a.id * 100 + 30 + j) < 0.5, rad, ns)) nRim++;
    }
    // 2) Cây khô cháy (thưa, thành đám ở chỗ "dense")
    const TREES = [[R12.cayKho1, 0.62, 0, 3], [R12.cayKho2, 0.62, 0, 3], [R12.cayKho3, 0.64, 0, 3], [R12.cayKho4, 0.64, 0, 3]];
    let nTree = 0;
    for (let k = 0; k < S(16000) && nTree < S(260); k++, i++) {
      const [tx, ty] = samp(i);
      if (!okL(tx, ty, 5, 3.2) || R(i * 5 + 2) > Math.min(0.5, Math.max(0.03, (dense(tx, ty) - 0.40) * 1.5))) continue;
      const [r, sc0] = wp(TREES, R(i * 5 + 3)), [x, y] = P(tx, ty), sc = sc0 * (0.9 + R(i * 5 + 4) * 0.2);
      if (drop(r, x, y, sc, R(i * 5 + 4) < 0.5, r[2] * sc * 0.22)) nTree++;
    }
    // 3) Pha lê đỏ + cụm đá cháy: cụm ở chỗ "cryst" cao (vật cản)
    const CRYS = [[R12.phaLeLon, 0.5, 60, 3], [R12.phaLeNho, 0.52, 50, 3], [R12.cumDaChay, 0.52, 60, 3], [R12.cumDaPhaLe, 0.5, 80, 2], [R12.daPhaLeBe, 0.5, 70, 2]];
    let nCrys = 0;
    for (let k = 0; k < S(12000) && nCrys < S(150); k++, i++) {
      const [tx, ty] = samp(i);
      if (!okL(tx, ty, 3.5, 2.6) || R(i * 5 + 2) > Math.max(0.01, (cryst(tx, ty) - 0.50) * 1.3)) continue;
      const [r, sc, rad] = wp(CRYS, R(i * 5 + 3)), [x, y] = P(tx, ty);
      if (drop(r, x, y, sc * (0.9 + R(i * 5 + 4) * 0.2), R(i * 5 + 4) < 0.5, rad)) nCrys++;
    }
    // 4) Gò dung nham + đống đá nứt: ở chỗ "stony" cao; thêm vài đống đá vụn nhỏ quanh mỗi gò
    const ROCKS = [[R12.goCao1, 0.5, 100, 2], [R12.goCao2, 0.5, 100, 2], [R12.dongDa1, 0.5, 90, 3], [R12.dongDa2, 0.52, 60, 3], [R12.dongDa3, 0.52, 70, 3], [R12.dongDa4, 0.5, 90, 3], [R12.dongDa5, 0.5, 90, 3]];
    let nRock = 0, nPeb = 0;
    for (let k = 0; k < S(12000) && nRock < S(240); k++, i++) {
      const [tx, ty] = samp(i);
      if (!okL(tx, ty, 3.5, 2.6) || R(i * 5 + 2) > Math.max(0.03, (stony(tx, ty) - 0.40) * 1.5)) continue;
      const [r, sc, rad] = wp(ROCKS, R(i * 5 + 3)), [x, y] = P(tx, ty);
      if (!drop(r, x, y, sc * (0.9 + R(i * 5 + 4) * 0.2), R(i * 5 + 4) < 0.5, rad)) continue;
      nRock++;
      for (let j = 0; j < 3; j++) {
        const a2 = R(i * 17 + j) * Math.PI * 2, dd = 1.8 + R(i * 17 + 9 + j) * 1.6, tx2 = tx + Math.cos(a2) * dd, ty2 = ty + Math.sin(a2) * dd * 0.7, [x2, y2] = P(tx2, ty2);
        if (!okL(tx2, ty2, 3, 2.4)) continue;
        if (drop(R(i * 17 + 19 + j) < 0.5 ? R12.dongDa2 : R12.dongDa5, x2, y2, 0.28 + R(i * 17 + 29 + j) * 0.1, R(i * 17 + 39 + j) < 0.5, 40, true)) nPeb++;
      }
    }
    // 5) Tàn tích: cột rune, tàn tích, bệ rune, bia, tường, bậc thang (nhóm thưa ở chỗ "ruin" cao)
    const RUINS = [[R12.cotRune1, 0.52, 50, 3], [R12.cotRune2, 0.52, 50, 3], [R12.cotRune3, 0.52, 60, 3], [R12.tanTich1, 0.55, 70, 3], [R12.tanTich2, 0.55, 50, 3], [R12.tanTich3, 0.55, 50, 3], [R12.tuongTanTich, 0.5, 90, 2], [R12.benTron, 0.45, 80, 2], [R12.benNho, 0.5, 60, 2], [R12.bia1, 0.55, 30, 3], [R12.bia2, 0.55, 40, 3], [R12.biaXoay, 0.55, 40, 3], [R12.bacThang, 0.55, 60, 2]];
    let nRuin = 0;
    for (let k = 0; k < S(12000) && nRuin < S(110); k++, i++) {
      const [tx, ty] = samp(i);
      if (!okL(tx, ty, 4, 3) || R(i * 5 + 2) > Math.max(0.01, (ruin(tx, ty) - 0.52) * 0.9)) continue;
      const [r, sc, rad] = wp(RUINS, R(i * 5 + 3)), [x, y] = P(tx, ty);
      if (drop(r, x, y, sc * (0.92 + R(i * 5 + 4) * 0.16), R(i * 5 + 4) < 0.5, rad)) nRuin++;
    }
    // 6) Điểm nhấn hiếm: cổng vòm đá, chậu lửa, núi lửa nhỏ phun khói
    const ACC = [[R12.congVom, 0.6, 130, 2], [R12.chauLua1, 0.5, 40, 3], [R12.chauLua2, 0.5, 40, 3], [R12.chauLua3, 0.5, 40, 3], [R12.nuiLuaNho, 0.55, 80, 4]];
    let nAcc = 0;
    for (let k = 0; k < S(9000) && nAcc < S(70); k++, i++) {
      const [tx, ty] = samp(i);
      if (!okL(tx, ty, 4, 3) || R(i * 5 + 2) > 0.06) continue;
      const [r, sc, rad] = wp(ACC, R(i * 5 + 3)), [x, y] = P(tx, ty);
      if (drop(r, x, y, sc * (0.92 + R(i * 5 + 4) * 0.16), R(i * 5 + 4) < 0.5, rad)) nAcc++;
    }
    moRai(R, i, gFree, gAdd, samp, (tx, ty) => okL(tx, ty, 5, 3), P, 'nui-lua-luoi', [R17.hacDiem, R17.dungNham]);   // mỏ hắc diệm + dung nham
  })();

  // ===== Tường bao liền khối =====
  // Không đặt từng mảnh rời nữa: ghép các "nhịp" tường (cột gỗ tới cột gỗ) thành MỘT dải liên tục.
  // Bắc/Nam: nhìn chính diện. Đông/Tây: xoay dải 90° (đỉnh tường hướng ra ngoài), bỏ lá cờ, vẽ như mặt đất dưới tháp.
  const WALL_SC = 0.75;                                  // tỉ lệ vẽ thân tường
  function makeRun(sheet, lenPx, banners) {
    const t1 = R2.tuong1, t2 = R2.tuong2;
    const bays = banners
      ? [{ r: t1, a: 52, b: 179 }, { r: t2, a: 67, b: 158 }]   // từ tâm cột này tới tâm cột kế (mép nối nằm giữa cột gỗ)
      : [{ r: t1, a: 52, b: 179 }];
    const hh = 151, c = document.createElement('canvas');
    c.width = Math.ceil(lenPx); c.height = hh;
    const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
    // dải không cờ: vá lá cờ bằng mảng đá bên cạnh
    let t1Plain = null;
    if (!banners) {
      t1Plain = document.createElement('canvas'); t1Plain.width = t1[2]; t1Plain.height = t1[3];
      const p = t1Plain.getContext('2d');
      p.drawImage(sheet, t1[0], t1[1], t1[2], t1[3], 0, 0, t1[2], t1[3]);
      p.drawImage(sheet, t1[0] + 68, t1[1] + 42, 50, 78, 118, 42, 50, 78);
    }
    let x = 0, k = 0;
    while (x < lenPx) {
      const bay = bays[k % bays.length], w = bay.b - bay.a, h = bay.r[3];
      const src = t1Plain && bay.r === t1 ? t1Plain : sheet, sx0 = t1Plain && bay.r === t1 ? 0 : bay.r[0];
      const sy0 = t1Plain && bay.r === t1 ? 0 : bay.r[1];
      const dw = Math.min(w, lenPx - x);
      g.drawImage(src, sx0 + bay.a, sy0, dw, h, Math.floor(x), hh - h, dw, h);
      x += w; k++;
    }
    return c;
  }
  function rotateRun(run, cw) { // xoay dải ngang thành dải dọc; cw: đỉnh tường hướng sang phải (Đông), ngược lại sang trái (Tây)
    const c = document.createElement('canvas'); c.width = run.height; c.height = run.width;
    const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
    if (cw) { g.translate(run.height, 0); g.rotate(Math.PI / 2); } else { g.translate(0, run.width); g.rotate(-Math.PI / 2); }
    g.drawImage(run, 0, 0);
    return c;
  }
  function buildWalls(sheet) {
    const out = [], TOWER_OFF = GATE + 1.45, RUN0 = TOWER_OFF + 0.95, END = HALF - 0.5;
    // Bắc/Nam: mỗi bên cửa một dải liền từ tháp cửa tới tháp góc
    const lenH = (END - RUN0) * TILE / WALL_SC, runH = makeRun(sheet, lenH, true);
    for (const ty of [-HALF, HALF]) for (const sgn of [-1, 1]) {
      const wpx = runH.width * WALL_SC, hpx = runH.height * WALL_SC;
      out.push({ img: runH, sx: 0, sy: 0, sw: runH.width, sh: runH.height, x: mid + sgn * (RUN0 + END) / 2 * TILE, y: mid + ty * TILE, w: wpx, h: hpx, shadow: 0 });
    }
    // Đông/Tây: dải dọc liền từ tháp cửa tới góc (nằm dưới mọi vật khác: z rất nhỏ).
    // Đầu dải phải nằm KHUẤT sau thân tháp, không thò vào khoảng cửa: tháp Bắc (y âm) thân vẽ lên phía trên nên đầu dải lùi ra xa cửa;
    // tháp Nam (y dương) thân vẽ lên phía cửa nên đầu dải lùi vào sau chân tháp.
    const y1 = HALF + 0.3, tY = TOWER_OFF + 0.3;
    for (const tx of [-HALF, HALF]) for (const sgn of [-1, 1]) {
      const y0 = sgn < 0 ? tY + 0.6 : tY - 0.6;
      const lenV = (y1 - y0) * TILE / WALL_SC, runV = makeRun(sheet, lenV, false);
      const strip = rotateRun(runV, tx > 0), wpx = strip.width * WALL_SC, hpx = strip.height * WALL_SC;
      out.push({ img: strip, sx: 0, sy: 0, sw: strip.width, sh: strip.height, x: mid + tx * TILE, y: mid + (sgn < 0 ? -y0 : y1) * TILE, w: wpx, h: hpx, shadow: 0, z: -1e9 });
    }
    return out;
  }
  const npcs = []; // NPC đã nạp: { n, img }
  window.QT_NPC = npcs;   // thu.js dùng để chọn mục tiêu
  const objs = []; // { sheet(canvas), sx, sy, sw, sh, x, y, w, h } đã xếp theo y (xa -> gần)

  // ===== Camera & zoom =====
  const cam = { x: WORLD / 2, y: WORLD / 2 + 60, zoom: ZOOM_START };
  const clampZoom = z => Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, z));
  function clampCam() {
    const hw = W / 2 / cam.zoom, hh = H / 2 / cam.zoom;
    cam.x = WORLD <= hw * 2 ? WORLD / 2 : Math.min(Math.max(cam.x, hw), WORLD - hw);
    cam.y = WORLD <= hh * 2 ? WORLD / 2 : Math.min(Math.max(cam.y, hh), WORLD - hh);
  }
  function zoomAt(z, sx, sy) { // zoom giữ nguyên điểm thế giới dưới (sx, sy)
    const wx = cam.x + (sx - W / 2) / cam.zoom, wy = cam.y + (sy - H / 2) / cam.zoom;
    cam.zoom = clampZoom(z);
    cam.x = wx - (sx - W / 2) / cam.zoom; cam.y = wy - (sy - H / 2) / cam.zoom;
    clampCam();
  }

  // ===== Điều khiển: cần trái (chạm nửa trái màn hình) = đi; 2 ngón (ngoài cần) hoặc cuộn chuột = zoom; WASD/mũi tên = đi =====
  const ptrs = new Map(); let pinch = null;
  const stick = { id: null, bx: 0, by: 0, dx: 0, dy: 0, R: 56 };   // bx,by: tâm cần; dx,dy: hướng (độ dài 0..1)
  const dist2 = () => { const [a, b] = [...ptrs.values()]; return { d: Math.hypot(a.x - b.x, a.y - b.y), x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }; };
  // Cần kiểu MOBA (10/12/2026): gốc CỐ ĐỊNH ở góc trái dưới, chạm trong vùng quanh gốc (STICK_ZONE x bán kính) mới nhận; ngón kéo ra xa thì núm chỉ bị chặn ở mép vòng, gốc KHÔNG chạy theo ngón (trước đây gốc nhảy theo chỗ chạm/ngón nên bị lệch)
  const STICK_BX = 105, STICK_BY = 85, STICK_ZONE = 2.2;
  const stickBase = () => ({ x: STICK_BX, y: H - STICK_BY });
  const setStick = p => {
    const b = stickBase(); stick.bx = b.x; stick.by = b.y;
    const vx = p.x - b.x, vy = p.y - b.y, L = Math.hypot(vx, vy) || 1;
    const m = Math.min(1, L / stick.R);
    stick.dx = vx / L * (m < 0.15 ? 0 : m); stick.dy = vy / L * (m < 0.15 ? 0 : m);
  };
  function chamIconMenu(p, ten) {                            // chạm ô `ten` của thanh dưới
    const { k, x, y } = duoiGeo(), r = UI_DUOI.o[MENU_DS.indexOf(ten)];
    return p.x >= x + r[0] * k - 2 && p.x <= x + (r[0] + r[2]) * k + 2 && p.y >= y + r[1] * k - 8 && p.y <= y + (r[1] + r[3]) * k + 8;
  }
  const chamIconBalo = p => chamIconMenu(p, 'balo'), chamIconTB = p => chamIconMenu(p, 'trang-bi');
  const NPC_TAM = 100;                                       // px thế giới: đứng gần NPC nào thì nút bàn tay đổi thành icon TƯƠNG TÁC (cưỡi thú vẫn dùng được)
  function ganNpcO() { if (pl.act === 'death') return null; const tr = window.CHETAO && CHETAO.gan(pl.x, pl.y); if (tr) return { tram: tr, x: tr.x, y: tr.y, h: tr.h, npc: { name: '' } }; const v = window.THU && THU.vatChon; if (v && v.kieu === 'npc' && Math.hypot(v.o.x - pl.x, (v.o.y - pl.y) * 1.2) < NPC_TAM) return v.o; let t = null, d0 = NPC_TAM; for (const o of npcs) { const d = Math.hypot(o.x - pl.x, (o.y - pl.y) * 1.2); if (d < d0) { d0 = d; t = o; } } return t; }
  const ganNpc = () => !!ganNpcO();
  function tuongTac(o) {                                     // NPC Kho mở Kho; NPC khác tạm chào (hội thoại / nhiệm vụ làm sau)
    if (!o || pl.act === 'death') return;
    if (o.tram) {
      if (o.tram.npc === 'Máy gacha') { THUCUOI.quayMay(o.tram.i); return; }
      if (CHETAO.tuongTac(o.tram) === 'ap') { const i = o.tram.i; stick.id = null; stick.dx = stick.dy = 0; ptrs.clear(); atkHeld.clear(); btnHeld.clear(); BALO.dong(); TRANGBI.dong(); HOSO.dong(); THUCUNG.dong(); THONGTHAO.dong(); KHAITHAC.dong(); THUCUOI.dong(); CHETAO.dong(); REN.dong(); APTRUNG.mo(i); APTRUNG.no(i); }
      else if (CHETAO.dangMo()) { stick.id = null; stick.dx = stick.dy = 0; ptrs.clear(); atkHeld.clear(); btnHeld.clear(); }
      return;
    }
    const gt = window.NHIEMVU && NHIEMVU.gioiThieu(o.npc.name);           // nhiệm vụ Làm quen: lần đầu chỉ nghe giới thiệu (Trưởng làng thì vẫn nhận quà)
    if (gt) {
      NHIEMVU.noi(o.npc.name, gt.loi, gt.hoanTat ? 'Xong: ' + gt.ten + '!' : gt.ten + ' ' + gt.xong + '/' + gt.tong, true);   // mọi NPC nói qua khung thoại (chạm để qua), tiến độ ghi ở trang cuối
      return;                                                              // lần đầu chỉ nghe giới thiệu: KHÔNG mở màn chức năng đè lên khung thoại
    }
    const tc = window.NHIEMVU && NHIEMVU.traNo(o.npc.name);                 // còn nợ quà vì túi đầy: nhận nốt
    if (tc) { NHIEMVU.noi(o.npc.name, tc.loi); return; }
    const gp = window.NHIEMVU && NHIEMVU.gap(o.npc.name);                 // nhiệm vụ đang chờ gặp NPC này: nghe dặn rồi mới dùng chức năng
    if (gp) { NHIEMVU.noi(o.npc.name, gp.loi, '', true); return; }
    if (o.npc.kho) { moBalo('hoi'); return; }
    if (o.npc.name === 'Thợ rèn' || o.npc.name === 'Thợ may') { stick.id = null; stick.dx = stick.dy = 0; ptrs.clear(); atkHeld.clear(); btnHeld.clear(); BALO.dong(); TRANGBI.dong(); HOSO.dong(); APTRUNG.dong(); CHETAO.dong(); THUCUNG.dong(); THONGTHAO.dong(); KHAITHAC.dong(); THUCUOI.dong(); REN.mo(o.npc.name); return; }
    if (o.npc.name === 'Người nuôi thú cưng') { stick.id = null; stick.dx = stick.dy = 0; ptrs.clear(); atkHeld.clear(); btnHeld.clear(); BALO.dong(); TRANGBI.dong(); HOSO.dong(); APTRUNG.dong(); CHETAO.dong(); REN.dong(); THUCUNG.mo(true); return; }   // nâng cấp thú cưng
    if (o.npc.name === 'Thợ săn') { stick.id = null; stick.dx = stick.dy = 0; ptrs.clear(); atkHeld.clear(); btnHeld.clear(); BALO.dong(); TRANGBI.dong(); HOSO.dong(); APTRUNG.dong(); CHETAO.dong(); REN.dong(); THUCUNG.dong(); THONGTHAO.dong(); KHAITHAC.dong(); THUCUOI.dong(); THONGTHAO.mo(); return; }   // màn Thông thạo (thongthao.js)
    if (o.npc.name === 'Thợ khai thác') { stick.id = null; stick.dx = stick.dy = 0; ptrs.clear(); atkHeld.clear(); btnHeld.clear(); BALO.dong(); TRANGBI.dong(); HOSO.dong(); APTRUNG.dong(); CHETAO.dong(); REN.dong(); THUCUNG.dong(); THONGTHAO.dong(); KHAITHAC.dong(); THUCUOI.dong(); KHAITHAC.mo(); return; }   // màn Khai thác (khaithac.js)
    if (o.npc.name === 'Chủ trại thú cưỡi') { stick.id = null; stick.dx = stick.dy = 0; ptrs.clear(); atkHeld.clear(); btnHeld.clear(); BALO.dong(); TRANGBI.dong(); HOSO.dong(); APTRUNG.dong(); CHETAO.dong(); REN.dong(); THUCUNG.dong(); THONGTHAO.dong(); KHAITHAC.dong(); THUCUOI.mo(); return; }   // gacha thú cưỡi (thucuoi.js)
    if (o.npc.name === 'Đầu bếp') { stick.id = null; stick.dx = stick.dy = 0; ptrs.clear(); atkHeld.clear(); btnHeld.clear(); BALO.dong(); TRANGBI.dong(); HOSO.dong(); APTRUNG.dong(); THUCUNG.dong(); THONGTHAO.dong(); KHAITHAC.dong(); THUCUOI.dong(); REN.dong(); CHETAO.dong(); CHETAO.moSo(); return; }   // Sổ công thức (chỉ tra lại, không nấu: nấu ở bếp)
    if (o.npc.name === 'Trưởng làng') { NHIEMVU.noi('Trưởng làng', 'Chào con! Cần gì cứ tới tìm ta.'); return; }
    NHIEMVU.noi(o.npc.name, 'Chào bạn!');
  }
  function moBalo(kieu) {                                        // mở balo: nhả cần + nút đang giữ
    if (pl.act === 'death') return;
    stick.id = null; stick.dx = stick.dy = 0; ptrs.clear(); atkHeld.clear(); btnHeld.clear(); TRANGBI.dong(); HOSO.dong(); APTRUNG.dong(); CHETAO.dong(); REN.dong(); THUCUNG.dong(); THONGTHAO.dong(); KHAITHAC.dong(); THUCUOI.dong(); BALO.mo(kieu);
  }
  function moTrangBi() {                                         // mở màn hình Trang bị (đóng balo nếu đang mở)
    if (pl.act === 'death') return;
    stick.id = null; stick.dx = stick.dy = 0; ptrs.clear(); atkHeld.clear(); btnHeld.clear(); BALO.dong(); HOSO.dong(); APTRUNG.dong(); CHETAO.dong(); REN.dong(); THUCUNG.dong(); THONGTHAO.dong(); KHAITHAC.dong(); THUCUOI.dong(); TRANGBI.mo();
  }
  function moThuCung() {                                         // mở màn hình Thú cưng
    if (pl.act === 'death') return;
    stick.id = null; stick.dx = stick.dy = 0; ptrs.clear(); atkHeld.clear(); btnHeld.clear(); BALO.dong(); TRANGBI.dong(); HOSO.dong(); APTRUNG.dong(); CHETAO.dong(); REN.dong(); THONGTHAO.dong(); KHAITHAC.dong(); THUCUNG.mo();
  }
  function moThuCuoi() {                                         // mở màn Trại Thú Cưỡi (icon đầu ngựa cạnh icon thú cưng)
    if (pl.act === 'death') return;
    stick.id = null; stick.dx = stick.dy = 0; ptrs.clear(); atkHeld.clear(); btnHeld.clear(); BALO.dong(); TRANGBI.dong(); HOSO.dong(); APTRUNG.dong(); CHETAO.dong(); REN.dong(); THUCUNG.dong(); THONGTHAO.dong(); KHAITHAC.dong(); THUCUOI.mo();
  }
  function moHoSo() {                                            // mở màn hình Nhân vật (chỉ số tổng)
    if (pl.act === 'death') return;
    stick.id = null; stick.dx = stick.dy = 0; ptrs.clear(); atkHeld.clear(); btnHeld.clear(); BALO.dong(); TRANGBI.dong(); APTRUNG.dong(); CHETAO.dong(); REN.dong(); THUCUNG.dong(); THONGTHAO.dong(); KHAITHAC.dong(); THUCUOI.dong(); HOSO.mo();
  }
  addEventListener('keydown', e => { if (e.key === 'Tab') { e.preventDefault(); if (!e.repeat && window.THU) THU.doiMucTieu(); } });   // đổi mục tiêu
  addEventListener('keydown', e => { if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return; const k = e.key.toLowerCase(); if (k === 'c') HOSO.dangMo() ? HOSO.dong() : moHoSo(); else if (k === 'i') BALO.dangMo() ? BALO.dong() : moBalo(); else if (k === 't') TRANGBI.dangMo() ? TRANGBI.dong() : moTrangBi(); else if (k === 'p') THUCUNG.dangMo() ? THUCUNG.dong() : moThuCung(); else if (k === 'escape') { THUCUNG.dong(); THONGTHAO.dong(); KHAITHAC.dong(); THUCUOI.dong(); BALO.dong(); TRANGBI.dong(); HOSO.dong(); APTRUNG.dong(); CHETAO.dong(); REN.dong(); THUCUNG.dong(); THONGTHAO.dong(); KHAITHAC.dong(); THUCUOI.dong(); } else if (k === 'f' && !REN.dangMo() && !CHETAO.dangMo() && !APTRUNG.dangMo() && !BALO.dangMo() && !TRANGBI.dangMo() && !HOSO.dangMo() && !THUCUNG.dangMo() && !THONGTHAO.dangMo() && !THUCUOI.dangMo() && ganNpc()) tuongTac(ganNpcO()); });
  canvas.addEventListener('pointerdown', e => {
    e.preventDefault(); canvas.setPointerCapture(e.pointerId);
    const p = toLocal(e);
    if (window.NHIEMVU && NHIEMVU.down(p)) return;           // khung thoại NPC: chạm để qua trang
    if (!bigMap && chamDebuff(p, e.pointerId)) return;       // đè icon debuff để xem thông tin
    if (REN.down(p)) return;                                 // màn rèn / may đang mở: nhận hết cú chạm
    if (CHETAO.down(p)) return;                              // màn chế tạo đang mở: nhận hết cú chạm
    if (APTRUNG.down(p, e.pointerId)) return;                // màn ấp trứng đang mở: nhận hết cú chạm
    if (THUCUOI.downNo()) return;                            // máy gacha vừa vỡ cầu: màn khoe thú phóng to, chạm để đóng
    if (THUCUOI.down(p, e.pointerId)) return;
    if (THUCUNG.down(p, e.pointerId)) return;                // màn Thú cưng đang mở: nhận hết cú chạm
    if (KHAITHAC.down(p)) return;
    if (THONGTHAO.down(p, e.pointerId)) return;              // màn Thông thạo đang mở: nhận hết cú chạm
    if (HOSO.down(p)) return;                                // màn hình Nhân vật đang mở: nhận hết cú chạm
    if (BALO.down(p, e.pointerId)) return;                   // balo đang mở: nhận hết cú chạm
    if (TRANGBI.down(p, e.pointerId)) return;                // màn hình Trang bị đang mở: nhận hết cú chạm
    if (window.NHIEMVU && NHIEMVU.downBoQua(p)) return;      // nút Bỏ qua nhiệm vụ (TẠM, xóa khi có lưu online)
    if (hudDown(p, e.pointerId)) return;                                  // chạm bản đồ nhỏ / nút +/- / đóng bản đồ lớn
    if (chamIconMenu(p, 'nhan-vat')) { moHoSo(); return; }
    if (chamIconBalo(p)) { moBalo(); return; }
    if (chamIconTB(p)) { moTrangBi(); return; }
    if (chamIconMenu(p, 'thu-cung')) { moThuCung(); return; }
    if (chamIconMenu(p, 'thu-cuoi')) { moThuCuoi(); return; }
    if (btnDown(e.pointerId, p)) return;                     // chạm nút Đánh/Lăn/Đỡ
    if (stick.id === null && Math.hypot(p.x - stickBase().x, p.y - stickBase().y) <= stick.R * STICK_ZONE) { stick.id = e.pointerId; setStick(p); return; }
    ptrs.set(e.pointerId, p);
    if (ptrs.size === 2) pinch = { ...dist2(), z: cam.zoom };
  });
  canvas.addEventListener('pointermove', e => {
    const p = toLocal(e);
    if (bigMap) { bmMove(p, e.pointerId); return; }   // bản đồ lớn đang mở: kéo / chụm ngón
    if (APTRUNG.dangMo()) { APTRUNG.move(p, e.pointerId); return; }
    if (THUCUOI.dangMo()) { THUCUOI.move(p, e.pointerId); return; }
    if (THUCUNG.dangMo()) { THUCUNG.move(p, e.pointerId); return; }
    if (THONGTHAO.dangMo() || KHAITHAC.dangMo()) return;
    if (BALO.move(p, e.pointerId)) return;
    if (TRANGBI.move(p, e.pointerId)) return;
    if (e.pointerId === ka.id) { skMove(p); return; }
    if (e.pointerId === stick.id) { setStick(p); return; }
    if (!ptrs.has(e.pointerId)) return;
    ptrs.set(e.pointerId, p);
    if (ptrs.size === 2 && pinch) { const n = dist2(); zoomAt(pinch.z * n.d / pinch.d, n.x, n.y); }
  });
  const up = e => { if (xemDb && e.pointerId === xemDb.id) xemDb = null; if (e.pointerId === ka.id) skUp(); btnHeld.delete(e.pointerId); atkHeld.delete(e.pointerId); if (e.pointerId === stick.id) { stick.id = null; stick.dx = stick.dy = 0; } ptrs.delete(e.pointerId); pinch = null; };
  canvas.addEventListener('pointerup', e => { APTRUNG.up(e.pointerId); THUCUNG.up(e.pointerId); THUCUOI.up(e.pointerId); BALO.up(e.pointerId); TRANGBI.up(e.pointerId); });
  canvas.addEventListener('pointercancel', e => { APTRUNG.up(e.pointerId, true); THUCUNG.up(e.pointerId, true); THUCUOI.up(e.pointerId, true); BALO.up(e.pointerId, true); TRANGBI.up(e.pointerId, true); });
  canvas.addEventListener('pointerup', up);
  canvas.addEventListener('pointerup', e => bmUp(e.pointerId));
  canvas.addEventListener('pointercancel', e => bmUp(e.pointerId));
  canvas.addEventListener('pointercancel', up);
  canvas.addEventListener('wheel', e => {
    if (bigMap) { e.preventDefault(); bmZoom(Math.exp(-e.deltaY * 0.0015)); return; }   // bản đồ lớn: lăn chuột để phóng / thu
    if (REN.dangMo() || CHETAO.dangMo() || APTRUNG.wheel(e.deltaY) || THUCUNG.wheel(e.deltaY) || THONGTHAO.wheel(e.deltaY) || KHAITHAC.wheel() || THUCUOI.wheel(e.deltaY) || HOSO.dangMo() || BALO.wheel(e.deltaY) || TRANGBI.wheel(e.deltaY)) { e.preventDefault(); return; }   // balo đang mở: lăn chuột cuộn lưới, không thu phóng
    e.preventDefault(); const p = toLocal(e);
    zoomAt(cam.zoom * Math.exp(-e.deltaY * 0.001), p.x, p.y);
  }, { passive: false });
  canvas.addEventListener('contextmenu', e => e.preventDefault());
  document.addEventListener('touchmove', e => e.preventDefault(), { passive: false });
  const keys = new Set();
  addEventListener('keydown', e => keys.add(e.key.toLowerCase()));
  addEventListener('keyup', e => keys.delete(e.key.toLowerCase()));
  addEventListener('blur', () => keys.clear());

  // ===== Nhân vật: ĐÃ XÓA nhân vật cũ (06/12/2026), làm lại từ đầu. Tạm là hình tròn để thử đi lại, va chạm, đánh/lăn/đỡ. =====
  const PL_SPEED = 260, PL_R = 10;                            // tốc độ (px thế giới/giây), bán kính chân để va chạm
  const PL_BODY_R = 16;                                       // bán kính thân tạm (cũng là bán kính vệt chém)
  const PL_H = 52;                                            // chiều cao tạm của người (px thế giới)
  const ATK_NHAM_R = 200;                                     // mục tiêu trong bấy nhiêu px thì bấm Đánh tự quay đòn về phía nó
  // ===== TRẠI LỬA (13/12/2026): 4/4/6/8/10/12 trại từ Đồng Cỏ tới Núi Lửa, chia đều quanh vòng, ngoài vòng nhà thú (toạ độ tính bằng `node tools/tinh_lua_trai.js`, chạy lại khi đổi nhà thú). Dọn cây / đá quanh trại rồi dựng đồ lấy từ quảng trường. =====
  const LUA_TRAI = [[0,-4,-52],[0,77,-3],[0,1,68],[0,-53,0],[1,2,-107],[1,145,3],[1,0,145],[1,-112,3],[2,-2,-184],[2,147,-85],[2,190,109],[2,2,174],[2,-190,114],[2,-162,-94],[3,0,-287],[3,169,-169],[3,254,0],[3,172,163],[3,0,280],[3,-167,171],[3,-279,0],[3,-166,-172],[4,0,-314],[4,181,-250],[4,296,-97],[4,294,95],[4,179,253],[4,0,314],[4,-180,248],[4,-297,96],[4,-311,-101],[4,-180,-251],[5,6,-389],[5,213,-365],[5,328,-195],[5,381,11],[5,346,174],[5,167,359],[5,-9,430],[5,-212,374],[5,-357,194],[5,-413,-4],[5,-369,-190],[5,-216,-324]]
    .map(([vung, tx, ty]) => ({ vung, tx, ty, x: mid + tx * TILE, y: mid + ty * TILE }));
  (function dungTrai() {
    const R_DON = 290, gan = (x, y) => LUA_TRAI.some(c => Math.hypot(x - c.x, y - c.y) < R_DON);
    const loc = (a, ix, iy) => { for (let i = a.length - 1; i >= 0; i--) if (gan(a[i][ix], a[i][iy])) a.splice(i, 1); };
    loc(D, 2, 3); loc(LAVA_GLOW, 1, 2); loc(SNOW_CRY, 0, 1); loc(EYEB, 0, 1);
    for (let i = SOL.length - 1; i >= 0; i--) if (gan(SOL[i].x, SOL[i].y)) SOL.splice(i, 1);
    for (const { tx, ty } of LUA_TRAI) {
      const d = (r, dx, dy, sc, o) => add(r, tx + dx, ty + dy, sc, o);
      d(R1.lua, 0, -0.4, RING_LUA_SC, { sh: 0 }); d(R2.vongDa, 0, 0, 0.95, { sh: 0 });             // bếp lửa giữa trại
      d(R2.leu, -2.6, -1.3, 0.75); d(R2.leu, 2.6, -1.3, 0.75, { f: true });                        // 2 lều
      d(R2.xeGo, 0, -2.7, 0.55); d(R2.coCo, -1.1, -2.6, 0.55);
      d(R1.ghe1, -1.9, 0.7, 0.24); d(R1.ghe2, 1.9, 0.7, 0.24, { f: true });                        // ghế quanh lửa
      d(R1.thung, -3.3, 0.2, 0.24); d(R2.co, -3.1, 1.1, 0.5); d(R2.thungBinh, 3.2, 0.3, 0.5); d(R2.hop2, 3.5, 1.2, 0.5);
      d(R1.duoc1, -2.6, 2.1, 0.3); d(R1.duoc2, 2.6, 2.1, 0.3);                                     // đuốc 2 bên lối vào (phía Nam)
    }
  })();

  const CV_T = 0.55;                                              // giây mỗi nhát vung khi nhặt / chặt (đánh giả)
  let ATK_T = NV.CFG.danhGiay; const HURT_T = 0.3;                // thời gian mỗi đòn đánh (24 khung, chỉnh ở nhanvat.js), thời gian bị thương
  const RUN_STEP_PX = 7;                                      // CHẠY NƯỚC RÚT: mỗi khung hình ứng với 7 px thế giới đã đi => 8 khung = 56 px/vòng, mỗi bước 28 px (~nửa thân người), chân luôn khớp quãng đường nên không bị lướt. Nhỏ hơn = bước ngắn, nhanh hơn
  const FOOT_FRAMES = 4;                                      // chạy 8 khung = 2 lần chạm đất (khung 1 và 5) để tung bụi
  const ATK_MOVE = 0.8;                                       // tốc độ lướt khi đang đánh = 80% tốc độ chạy (chỉnh khi test; 1 = chạy bình thường)
  const ATK_LUNGE = 90;                                       // lao tới khi đánh (px/giây, ở khung 6-10 của đòn)
  const GUARD_SLOW = 0.45;                                    // đang đỡ thì đi chậm còn 45%
  const ROLL_T = 0.34, ROLL_DIST = 250, ROLL_CD = 1.5, BUF_T = 0.4; // lăn: 0,34s, ~2,5 thân người, hồi 1,5s; lệnh bấm sớm được nhớ 0,4s
  const pl = { x: mid + 0 * TILE, y: mid + 11 * TILE, face: 1, t: 0, moving: false,
    act: null, at: 0,                                         // hành động hiện tại (atk1/atk2/roll/guard/hurt/death) và thời gian đã chạy
    buf: null, bufT: 0, dustT: 0, foot: -1, dir: 0, dist: 0, rollCd: 0, comboT: 0, lastAtk: null,  // lệnh nhớ, hồi chiêu lăn, cửa sổ nối đòn
    rx: 1, ry: 0, rback: false, ax: 1, ay: 0, invuln: false, mount: null, thuCuoi: null, khCd: 0 };   // thuCuoi: id thú ĐANG TRANG BỊ (null = chưa có). 17/12: người chơi KHÔNG còn có sẵn Ngựa thường, phải quay gacha / nhận thú   // khCd: giây còn lại hồi khiên sau khi đỡ 1 đòn (không giơ được lúc hồi)   // mount: id thú đang cưỡi (A2)
  // ---- CHỈ SỐ NHÂN VẬT (chốt 12/12/2026, THEM-CHI-SO.md): cấp 1 tay trắng, lên cấp bằng kinh nghiệm hạ thú. ----
  // Cấp 1: Máu 1000, Công 100, Thủ 40 (12/12/2026 hạ từ 1500/200: quá mạnh). Mỗi cấp +7% máu, +8% công, +7% thủ. Tối đa cấp LV_MAX. Chưa có lưu game: vào lại là về cấp 1.
  const LV_MAX = 100;
  const xpCan = lv => Math.round(100 * Math.pow(1.15, lv - 1));        // kinh nghiệm cần để lên từ cấp lv lên lv+1
  function datChiSoTheoCap() {                                           // chỉ số theo cấp + CỘNG chỉ số trang bị đang mặc (TRANGBI.tong(): 'Máu' / 'Công' / 'Thủ', số cộng thẳng)
    const tb = window.TRANGBI ? TRANGBI.tong() : {};
    pl.hpMax = Math.round(1000 * Math.pow(1.07, pl.lv - 1)) + (tb['Máu'] || 0); pl.cong = Math.round(100 * Math.pow(1.08, pl.lv - 1)) + (tb['Công'] || 0); pl.thu = Math.round(40 * Math.pow(1.07, pl.lv - 1)) + (tb['Thủ'] || 0); pl.xpMax = xpCan(pl.lv);
    { const bf = window.THUCUOI ? THUCUOI.buff(pl.thuCuoi) : {}, m0 = pl.hpMax, c0 = pl.cong, t0 = pl.thu;   // buff phụ của thú cưỡi đang Chọn cưỡi (thucuoi.js BUFF)
      pl.hpMax = Math.round(m0 * (1 + (bf.mau || 0))); pl.cong = Math.round(c0 * (1 + (bf.cong || 0))); pl.thu = Math.round(t0 * (1 + (bf.thu || 0)));
      pl.cuoiMau = pl.hpMax - m0; pl.cuoiCong = pl.cong - c0; pl.cuoiThu = pl.thu - t0; pl.cuoiCrit = bf.crit || 0; pl.cuoiNe = Math.min(0.5, bf.ne || 0); pl.cuoiXg = Math.min(0.6, bf.xg || 0); }
  }
  Object.assign(pl, { lv: 1, hp: 1000, xp: 0 }); datChiSoTheoCap();
  const knFx = { t: 0, ring: 0, so: [] };                                // hiệu ứng: số +KN bay lên, vòng vàng + chữ LÊN CẤP
  function nhanKinhNghiem(b) {                                           // gọi từ thu.js khi người chơi hạ một con thú
    if (pl.act === 'death' || !b) return;
    const L = THU.LOAI[b.id], boss = !!(L && /^boss/i.test(L.loai || ''));
    const ch = b.lv - pl.lv;                                             // thú thấp cấp cho ít hơn (sàn 10%), thú cao cấp cho nhiều hơn (trần x2)
    const he = ch > 0 ? Math.min(2, 1 + 0.1 * ch) : Math.max(0.1, 1 + 0.15 * ch);
    // 15/12/2026: KN chia theo cấp thú: con CÙNG CẤP thường cho 1 / soCon lượng KN cần lên cấp; soCon tăng đều 5 (cấp 1) -> ~64 (cấp 100). Tinh anh x8, boss x15.
    const soCon = 5 + 0.6 * (b.lv - 1);
    const xp = Math.max(1, Math.round(xpCan(b.lv) / soCon * (boss ? 15 : b.ta ? (b.ta.tl ? 11 : 8) : 1) * he * THUOC.he('kn', 1.3)));   // Thuốc kinh nghiệm +30%
    TB.kn(xp);
    nhanThongThao(xp);                                                   // vũ khí đang cầm (tính riêng, kể cả khi nhân vật đã max cấp)
    if (pl.lv >= LV_MAX) return;
    pl.xp += xp;
    while (pl.lv < LV_MAX && pl.xp >= pl.xpMax) {
      pl.xp -= pl.xpMax; pl.lv++; datChiSoTheoCap(); pl.hp = pl.hpMax;
      knFx.ring = 1.6; knFx.t = 0; knFx.so.push({ x: pl.x, y: pl.y - 88, age: -0.15, txt: 'LÊN CẤP ' + pl.lv + '!', lv: true });
    }
    if (pl.lv >= LV_MAX) pl.xp = 0;
  }
  // ---- THÔNG THẠO VŨ KHÍ (13/12/2026): mỗi LOẠI vũ khí có cấp + kinh nghiệm riêng, hạ thú khi đang cầm loại nào thì loại đó được cộng (bằng KN nhân vật). Để làm mốc mở khóa kỹ năng (CHƯA khóa gì). Số tạm, chưa lưu game. ----
  const thongThao = {};                                                  // { kiem: { lv, xp }, ... }
  const layThongThao = loai => thongThao[loai] || (thongThao[loai] = { lv: 1, xp: 0 });
  const MO_KN = [1, 5, 10, 20];                                          // cấp thông thạo mở KN1..KN4 (người dùng chốt 13/12/2026)
  const daMoKn = i => { const l = vkLoai(); return !!l && layThongThao(l).lv >= MO_KN[i]; };
  function nhanThongThao(xp) {
    const loai = vkLoai(); if (!loai) return;
    const t = layThongThao(loai); if (t.lv >= LV_MAX) return;
    t.xp += xp;
    while (t.lv < LV_MAX && t.xp >= xpCan(t.lv)) {
      t.xp -= xpCan(t.lv); t.lv++;
      knFx.so.push({ x: pl.x, y: pl.y - 108, age: -0.3, txt: 'THÔNG THẠO CẤP ' + t.lv + '!', lv: true });
      const i = MO_KN.indexOf(t.lv); if (i >= 0) knFx.so.push({ x: pl.x, y: pl.y - 132, age: -0.6, txt: 'Mở khóa: ' + SKDf()[i].ten, lv: true });
    }
    if (t.lv >= LV_MAX) t.xp = 0;
  }
  function updateKn(dt) {
    if (knFx.ring > 0) { knFx.ring -= dt; knFx.t += dt; }
    for (let i = knFx.so.length - 1; i >= 0; i--) { const q = knFx.so[i]; q.age += dt; if (q.age > 0) q.y -= (q.lv ? 14 : 24) * dt; if (q.age >= (q.lv ? 2.2 : 1.2)) knFx.so.splice(i, 1); }
  }
  function veKnVong() {                                                  // dưới chân: vòng vàng lan ra khi lên cấp
    if (knFx.ring <= 0) return;
    const u = 1 - knFx.ring / 1.6; ctx.save(); ctx.translate(pl.x, pl.y + 2); ctx.globalAlpha = (1 - u) * 0.8; ctx.strokeStyle = '#ffe27a'; ctx.lineWidth = 3;
    for (let i = 0; i < 2; i++) { const v = Math.min(1, u * 1.4 - i * 0.25); if (v <= 0) continue; ctx.globalAlpha = (1 - v) * 0.8; ctx.beginPath(); ctx.ellipse(0, 0, 16 + 56 * v, 6 + 22 * v, 0, 0, Math.PI * 2); ctx.stroke(); }
    ctx.restore();
  }
  function veKnChu() {                                                   // trên người: +KN và LÊN CẤP
    if (!knFx.so.length) return;
    ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    for (const q of knFx.so) {
      if (q.age < 0) continue; const tot = q.lv ? 2.2 : 1.2; ctx.globalAlpha = Math.min(1, (tot - q.age) * 2.5, q.age * 8 + 0.2);
      ctx.font = 'bold ' + (q.lv ? 22 : 14) + 'px Tiny5, sans-serif'; ctx.lineWidth = q.lv ? 4 : 3; ctx.strokeStyle = 'rgba(40,24,0,0.9)'; ctx.fillStyle = q.mau || (q.lv ? '#ffe27a' : '#9fd0ff'); ctx.strokeText(q.txt, q.x, q.y); ctx.fillText(q.txt, q.x, q.y);
    }
    ctx.restore();
  }
  window.nhanKinhNghiem = nhanKinhNghiem;
  function nhanKNNhiemVu(tiLe) {                                         // thưởng nhiệm vụ: tiLe x KN cần để lên cấp hiện tại (không phụ thuộc thú)
    if (pl.act === 'death' || pl.lv >= LV_MAX) return;
    const xp = Math.max(1, Math.round(xpCan(pl.lv) * tiLe));
    TB.kn(xp); pl.xp += xp;
    while (pl.lv < LV_MAX && pl.xp >= pl.xpMax) {
      pl.xp -= pl.xpMax; pl.lv++; datChiSoTheoCap(); pl.hp = pl.hpMax;
      knFx.ring = 1.6; knFx.t = 0; knFx.so.push({ x: pl.x, y: pl.y - 88, age: -0.15, txt: 'LÊN CẤP ' + pl.lv + '!', lv: true });
    }
    if (pl.lv >= LV_MAX) pl.xp = 0;
  }
  window.nhanKNNhiemVu = nhanKNNhiemVu;
  // ---- HÌNH PHẠT KHI CHẾT (13/12/2026): mất KN_PHAT_CHET (10%) lượng KN cần để lên cấp kế (xpMax), trừ vào thanh KN hiện tại. Sàn 0: KHÔNG tụt cấp, không âm. Chỉ KN nhân vật; thông thạo vũ khí không bị trừ. Max cấp thì không phạt (thanh KN không dùng). ----
  const KN_PHAT_CHET = 0.10;
  let phatKn = 0;                                                        // số KN vừa mất ở lần chết này (hiện trên màn hình chết)
  function phatChet() {
    phatKn = 0; if (pl.lv >= LV_MAX) return;
    const mat = Math.min(pl.xp, Math.round(pl.xpMax * KN_PHAT_CHET)); if (mat <= 0) return;
    pl.xp -= mat; phatKn = mat;
    TB.kn(-mat);
  }
  const HOI_SINH_S = 3, HOI_LUA = 0.02, HOI_QT = 0.04;      // chết 3 s thì hồi sinh còn 1 máu; trại lửa hồi 2% máu tối đa mỗi giây, quảng trường gấp đôi
  const NHA = { x: pl.x, y: pl.y };          // chỗ vào game + hồi sinh (trên bục quảng trường)
  function trenBuc(x, y) {                   // đứng trên bục (bãi cát + cầu thang)
    if (!PLAT || platBlocked(x, y)) return false;
    const ix = (x - PLAT.left) / PLAT.s + PLAT.ox, iy = (y - PLAT.top) / PLAT.s + PLAT.oy;
    return platCell(Math.floor(ix), Math.floor(iy)) === 2;
  }
  function matMau(dm) {                      // trừ máu; hết máu thì chết
    pl.hp = Math.max(0, pl.hp - dm); if (dm > 0) veHuy();   // trúng đòn: ngắt biến về
    if (pl.hp <= 0) { const chuaChet = pl.act !== 'death'; pl.act = 'death'; pl.at = 0; pl.buf = null; pl.sk = null; pl.mount = null; pl.mountE = 0; atkHeld.clear(); if (chuaChet) phatChet(); }   // phạt đúng 1 lần mỗi lần chết
  }
  // ---- HIỆU ỨNG HỒI MÁU Ở BỤC (12/12/2026): vòng xanh lan ra dưới chân + dấu "+" xanh bay lên + số "+X" mỗi giây. Chỉ vẽ khi đang hồi. ----
  const hFx = { a: 0, t: 0, sp: 0, num: 0, ps: [], so: [] };
  function hoiFx(dt, on, ti) {
    hFx.a = on ? Math.min(1, hFx.a + dt * 4) : Math.max(0, hFx.a - dt * 3);
    if (on) {
      hFx.t += dt; hFx.sp -= dt; hFx.num -= dt;
      if (hFx.sp <= 0) { hFx.sp = 0.08; hFx.ps.push({ x: pl.x + (Math.random() - 0.5) * 44, y: pl.y - Math.random() * 14, v: 34 + Math.random() * 26, age: 0, life: 0.9 + Math.random() * 0.4, z: 3 + Math.random() * 2 }); }
      if (hFx.num <= 0) { hFx.num = 1; hFx.so.push({ x: pl.x, y: pl.y - 78, age: 0, txt: '+' + Math.round(pl.hpMax * ti) }); }
    }
    for (let i = hFx.ps.length - 1; i >= 0; i--) { const q = hFx.ps[i]; q.age += dt; q.y -= q.v * dt; if (q.age >= q.life) hFx.ps.splice(i, 1); }
    for (let i = hFx.so.length - 1; i >= 0; i--) { const q = hFx.so[i]; q.age += dt; q.y -= 22 * dt; if (q.age >= 1.1) hFx.so.splice(i, 1); }
  }
  function veHoiVong() {                       // dưới chân người: vòng xanh nhịp thở + 2 vòng lan ra
    if (hFx.a <= 0) return;
    ctx.save(); ctx.translate(pl.x, pl.y + 2);
    ctx.globalAlpha = hFx.a * 0.28; ctx.fillStyle = '#7bff9a'; ctx.beginPath(); ctx.ellipse(0, 0, 34, 12, 0, 0, Math.PI * 2); ctx.fill();
    for (let i = 0; i < 2; i++) { const u = ((hFx.t * 0.9 + i * 0.5) % 1); ctx.globalAlpha = hFx.a * (1 - u) * 0.75; ctx.strokeStyle = '#a8ffb8'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(0, 0, 14 + 30 * u, 5 + 11 * u, 0, 0, Math.PI * 2); ctx.stroke(); }
    ctx.restore();
  }
  function veHoiHat() {                        // trên người: dấu + xanh bay lên + số hồi
    if (!hFx.ps.length && !hFx.so.length) return;
    ctx.save();
    for (const q of hFx.ps) { const p = q.age / q.life; ctx.globalAlpha = Math.min(1, p * 6) * (1 - p); ctx.fillStyle = '#8dff9f'; ctx.fillRect(q.x - q.z / 2, q.y - 1, q.z, 2); ctx.fillRect(q.x - 1, q.y - q.z / 2, 2, q.z); }
    ctx.font = 'bold 15px Tiny5, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.lineWidth = 3;
    for (const q of hFx.so) { ctx.globalAlpha = Math.min(1, (1.1 - q.age) * 2.5); ctx.strokeStyle = 'rgba(10,40,16,0.85)'; ctx.fillStyle = '#8dff9f'; ctx.strokeText(q.txt, q.x, q.y); ctx.fillText(q.txt, q.x, q.y); }
    ctx.restore();
  }
  // ---- BIẾN VỀ (13/12/2026, kiểu Liên Minh Huyền Thoại; chờ người dùng duyệt trong game, chưa test trình duyệt) ----
  // Bấm nút Về (phím B): đứng yên niệm VE_S giây (hào quang spawn lặp dưới chân + thanh niệm trên thanh dưới) rồi về bục quảng trường (NHA), hào quang spawn nổ ở cả hai nơi.
  // Bị ngắt khi: đi / lăn / đánh / kỹ năng / giơ khiên / trúng đòn / chết / qua cổng. Bấm nút lần nữa = huỷ. Không có thời gian hồi.
  const VE_S = 8;
  const ve = { on: false, t: 0, x0: 0, y0: 0, au: 0 };
  function veBatDau() {
    if (ve.on || pl.act || pl.sk || tele.on) return;
    ve.on = true; ve.t = 0; ve.x0 = pl.x; ve.y0 = pl.y; ve.au = 0;
  }
  function veHuy() { ve.on = false; ve.t = 0; NHAT.huy(); }   // cùng chỗ ngắt: huỷ cả nhặt
  function pressVe() { if (ve.on) veHuy(); else veBatDau(); }
  function veCapNhat(dt) {
    if (!ve.on) return;
    if (pl.act || pl.sk || tele.on || Math.hypot(pl.x - ve.x0, pl.y - ve.y0) > 3) { veHuy(); return; }
    ve.t += dt; ve.au -= dt;
    if (ve.au <= 0) { ve.au = AURA_T * 0.55; spawnAura(pl.x, pl.y, AURA_S * (0.75 + 0.55 * ve.t / VE_S)); }   // hào quang lặp, to dần theo tiến độ
    if (ve.t < VE_S) return;
    ve.on = false;
    spawnAura(pl.x, pl.y, AURA_S * 1.4);                    // nổ ở chỗ đi
    pl.x = NHA.x; pl.y = NHA.y; rigPX = pl.x; rigPY = pl.y; cam.x = pl.x; cam.y = pl.y - 30; clampCam();
    if (window.THU && THU.boDuoi) THU.boDuoi();             // thú đang đuổi bỏ cuộc
    spawnAura(pl.x, pl.y);                                  // hiện ở bục
  }
  const UI_NIEM = { w: 295, h: 50, mau: [11, 7, 274, 31] };   // khung thanh niệm (assets/ui/khung-niem.png) + ô thanh bên trong
  function duoiGeo() {                                      // vị trí thanh dưới (Cấp, Máu, KN, 8 ô): dùng cho HUD + hàng buff / debuff
    const rl = btnLayout().cuoi, phai = rl ? rl.x - rl.r - 10 : W - 20, trai = 190;
    const w = Math.max(150, Math.min(300, W * 0.34, phai - trai)), k = w / UI_DUOI.w;
    return { w, k, x: Math.max(trai, Math.min((W - w) / 2, phai - w)), y: H - UI_DUOI.h * k - 6 };
  }
  function veThanhVe() {                                    // 13/12/2026: thanh niệm DẸP, nằm dưới chân nhân vật (chừa chỗ trên thanh Máu / KN cho icon buff / debuff)
    if (!ve.on) return;
    const sx = W / 2 + (pl.x - cam.x) * cam.zoom, sy = H / 2 + (pl.y - cam.y) * cam.zoom;
    const bw = 130, k = bw / UI_NIEM.w, bh = UI_NIEM.h * k, bx = sx - bw / 2, by = Math.min(sy + 12, H - bh - 4), p = Math.min(1, ve.t / VE_S);
    const fr = UI['khung-niem'];
    ctx.save(); ctx.translate(bx, by);
    if (fr) ctx.drawImage(fr, 0, 0, bw, bh); else { ctx.fillStyle = 'rgba(14,10,6,0.78)'; ctx.fillRect(0, 0, bw, bh); }
    uiThanh(k, UI_NIEM.mau, p, ['#4f8fd0', '#bfe4ff'], null);
    const r = UI_NIEM.mau, tx = 'Biến về ' + Math.max(0, VE_S - ve.t).toFixed(1) + 's';
    ctx.font = 'bold 9px Tiny5, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.lineWidth = 2.5; ctx.strokeStyle = 'rgba(20,10,6,0.9)'; ctx.fillStyle = '#f3ead2';
    ctx.strokeText(tx, (r[0] + r[2] / 2) * k, (r[1] + r[3] / 2) * k + 0.5); ctx.fillText(tx, (r[0] + r[2] / 2) * k, (r[1] + r[3] / 2) * k + 0.5);
    ctx.restore();
  }
  // ---- BUFF TĂNG TỐC QUẢNG TRƯỜNG (13/12/2026; chờ người dùng duyệt) ----
  // Đứng trên BỤC quảng trường (người dùng chốt 13/12/2026; TOC_CHI_BUC = false thì tính cả khu trong tường bao): chạy nhanh +100%, thời gian giữ đầy BUFF_TOC_S giây. Ra khỏi quảng trường mới bắt đầu đếm ngược. Chết thì mất buff (hồi sinh ở bục lại có).
  const BUFF_TOC_S = 5, BUFF_TOC_X = 2, TOC_CHI_BUC = true;
  const toc = { on: false, t: 0, trong: false };
  function trongQuangTruong() { return TOC_CHI_BUC ? trenBuc(pl.x, pl.y) : Math.abs(pl.x - mid) < HALF * TILE && Math.abs(pl.y - mid) < HALF * TILE; }
  function tocNhan() { return (toc.on ? BUFF_TOC_X : 1) * (window.MONAN ? MONAN.heToc() : 1); }            // nhân vào tốc độ chạy (updatePlayer)
  function tocCapNhat(dt) {
    if (pl.act === 'death') { toc.on = false; toc.t = 0; toc.trong = false; return; }
    if (trongQuangTruong()) { toc.on = true; toc.t = BUFF_TOC_S; toc.trong = true; return; }
    toc.trong = false;
    if (toc.on) { toc.t -= dt; if (toc.t <= 0) { toc.on = false; toc.t = 0; } }
  }
  // ===== THỂ LỰC + THỜI TIẾT (13/12/2026, người dùng chốt) =====
  // Ra khỏi quảng trường thì mất thể lực theo vùng (Đồng Cỏ ít nhất, Núi Lửa nhiều nhất); thời tiết mất gấp đôi. Trong vòng sáng trại lửa: hồi TL_LUA/s; trong quảng trường: gấp đôi.
  // 3 mốc: <= 100 giảm 25% công / thủ / tốc đánh / tốc chạy; <= 50 thêm cấm lăn + cấm cưỡi; 0 giảm 50%, cấm lăn + cưỡi, viền đỏ gân máu. Đỡ khiên dùng được ở mọi mốc.
  const TL_MAX = 200, TL_MOC1 = 100, TL_MOC2 = 50, TL_LUA = 10, TL_QT = 20, TL_TT_X = 2, TL_DEM_X = 1.25;
  const TL_MAT = [0.2, 0.3, 0.4, 0.5, 0.65, 0.8];                    // mất mỗi giây theo playerZone()
  const TL_K = [1, 0.75, 0.75, 0.5], TL_TEN = ['', 'Thấm mệt', 'Đuối sức', 'Kiệt sức'];
  const LUA_RX = 260, LUA_RY = 210;                                   // vòng sáng trại lửa (elip, px thế giới)
  pl.tl = TL_MAX; pl.tlK = 1; let tlMocCu = 0;
  const tlMoc = () => pl.tl <= 0 ? 3 : pl.tl <= TL_MOC2 ? 2 : pl.tl <= TL_MOC1 ? 1 : 0;
  const trongTuong = () => Math.abs(pl.x - mid) < HALF * TILE && Math.abs(pl.y - mid) < HALF * TILE;
  const trongLua = () => LUA_TRAI.some(c => ((pl.x - c.x) / LUA_RX) ** 2 + ((pl.y - c.y) / LUA_RY) ** 2 < 1);
  // THỜI TIẾT: một vòng chung cho cả bản đồ. Yên TT_NGHI giây -> bốc ngẫu nhiên 1 loại -> kéo dài TT_KEO giây. Loại đã ra thì không bốc lại cho tới khi đủ 5 loại.
  // Mỗi loại chỉ có ở vùng của nó (vung = playerZone()), may = số ảnh trong cloudImgs.
  const TT_KEO = 300, TT_NGHI = 1800, TT_BAO = 30;
  const TT = [
    { id: 'mua', ten: 'Mưa', noi: 'Đồng Cỏ + Rừng Rậm', vung: [0, 1], mau: '#a8d4ff', deb: 'Ướt' },
    { id: 'suong', ten: 'Sương mù', noi: 'Đầm Lầy', vung: [2], may: 1, mau: '#b7e08a', deb: 'Ô nhiễm' },
    { id: 'cat', ten: 'Bão cát', noi: 'Sa Mạc', vung: [3], may: 2, mau: '#f0c878', deb: 'Bụi' },
    { id: 'tuyet', ten: 'Bão tuyết', noi: 'Núi Tuyết', vung: [4], may: 3, mau: '#d8f2ff', deb: 'Lạnh' },
    { id: 'lua', ten: 'Phun trào', noi: 'Núi Lửa', vung: [5], may: 4, mau: '#ff9a4a', deb: 'Nóng' }];
  const tt = { cur: null, ke: null, t: TT_NGHI, tui: [], a: 0, hinh: null };
  const boc = () => { if (!tt.tui.length) tt.tui = TT.slice(); return tt.tui.splice(Math.random() * tt.tui.length | 0, 1)[0]; };
  const baoTT = (txt, mau) => chuNoi(pl.x, pl.y - 140, txt, mau, true);
  function batTT(x) {
    tt.cur = x; tt.ke = null; tt.t = TT_KEO; baoTT(x.ten + ' ở ' + x.noi, x.mau);
    if (x.id === 'lua' && window.THU && THU.napDaLua) THU.napDaLua();
  }
  function tatTT() { if (tt.cur) baoTT('Hết ' + tt.cur.ten.toLowerCase(), tt.cur.mau); tt.cur = null; tt.ke = null; tt.t = TT_NGHI; }
  function ttCapNhat(dt) {
    tt.t -= dt;
    if (tt.cur) { if (tt.t <= 0) tatTT(); }
    else {
      if (!tt.ke && tt.t <= TT_BAO) { tt.ke = boc(); baoTT('Sắp có ' + tt.ke.ten.toLowerCase() + ' ở ' + tt.ke.noi, tt.ke.mau); }
      if (tt.t <= 0) batTT(tt.ke);
    }
    const o = tt.cur && tt.cur.vung.includes(playerZone()) ? tt.cur : null;          // hình: chỉ hiện khi đứng trong vùng, đổi loại thì mờ hết rồi mới hiện
    if (o && (tt.hinh === o || tt.a <= 0)) { tt.hinh = o; tt.a = Math.min(1, tt.a + dt / 2); } else tt.a = Math.max(0, tt.a - dt / 1);
  }
  // DEBUFF của thời tiết. Đứng ở lửa trại đủ DB_LUA_S giây thì sạch; rời lửa khi thời tiết còn thì bị lại ngay.
  const DB_LUA_S = 3, UOT_DU = 20, UOT_LAN = 1.5, DOC_TI = 0.002, BUI_HUT = 0.2, LANH_S = 8, LANH_CHAM = 0.05, LANH_MAX = 5, BANG_S = 1.5, NONG_HOI = 0.5;
  const db = { cur: null, luaT: 0, uot: 0, lanh: 0, lanhT: 0, bang: 0 };
  function xoaDebuff() { db.uot = 0; db.lanh = 0; db.lanhT = 0; db.bang = 0; }
  function debuffCapNhat(dt) {
    const song = pl.act !== 'death';
    db.luaT = song && trongLua() && !trongTuong() ? db.luaT + dt : 0;
    const sach = db.luaT >= DB_LUA_S;
    db.cur = song && !sach && tt.cur && tt.cur.vung.includes(playerZone()) ? tt.cur.id : (song && !sach && playerZone() === 3 && gio().pha === 'dem' ? 'tuyet' : null);   // ngày đêm: đêm ở Sa Mạc lạnh (dùng debuff Lạnh của Núi Tuyết), đứng lửa trại 3 giây thì sạch
    if (!song || sach) xoaDebuff();
    db.uot = THUOC.co('uot') ? 0 : db.cur === 'mua' ? UOT_DU : Math.max(0, db.uot - dt);
    if (db.cur === 'suong') { pl.hp = Math.max(0, pl.hp - pl.hpMax * DOC_TI * (window.MONAN ? MONAN.heDoc() : 1) * dt); if (pl.hp <= 0) matMau(0); }   // buff Chống ô nhiễm: mất máu giảm 75%   // trừ thẳng máu: không ngắt biến về
    if (db.cur === 'tuyet') {
      const lanhS = LANH_S * (window.MONAN ? MONAN.heLanh() : 1);   // buff Chịu lạnh: lên tầng chậm gấp đôi
      if (!(db.bang > 0) && (db.lanhT += dt) >= lanhS) {
        db.lanhT -= lanhS;
        if (++db.lanh >= LANH_MAX) { db.lanh = 0; db.bang = BANG_S; veHuy(); baoTT('Đóng băng!', '#bfe8ff'); } else baoTT('Lạnh ' + db.lanh, '#bfe8ff');
      }
    } else { db.lanh = 0; db.lanhT = 0; }
    daLuaCapNhat(dt);
  }
  const hutDon = () => db.cur === 'cat' && !THUOC.co('bui') ? BUI_HUT : 0;      // Bụi: tỉ lệ đánh hụt (thu.js hỏi qua GAME.hutDon)
  const chamLanh = () => 1 - LANH_CHAM * db.lanh;
  const dongBang = () => db.bang > 0 && pl.act !== 'death';
  // ĐÁ LỬA (Nóng): vòng đỏ báo trước DA_BAO giây (ảnh thiên thạch của boss Hỏa Long), trúng mất DA_ST máu tối đa, khiên đỡ được.
  const DA_NHIP = 2, DA_BAO = 1, DA_R = 60, DA_ST = 0.1, DA_ROI = 0.45;
  const daDs = []; let daCho = DA_NHIP;
  const trongVongDa = q => (pl.x - q.x) ** 2 + ((pl.y - q.y) / 0.6) ** 2 < (DA_R + 8) ** 2;
  function daLuaCapNhat(dt) {
    if (db.cur !== 'lua') daCho = DA_NHIP;
    else if ((daCho -= dt) <= 0) {
      daCho += DA_NHIP * (0.75 + Math.random() * 0.5);
      const a = Math.random() * Math.PI * 2, d = Math.random() * 130;
      daDs.push({ x: pl.x + Math.cos(a) * d, y: pl.y + Math.sin(a) * d * 0.6, t: 0, roi: false });
    }
    for (let i = daDs.length - 1; i >= 0; i--) {
      const q = daDs[i]; q.t += dt;
      if (!q.roi && q.t >= DA_BAO - DA_ROI) { q.roi = true; if (window.THU && THU.daLuaRoi) THU.daLuaRoi(q, DA_ROI); }
      if (q.t < DA_BAO) continue;
      daDs.splice(i, 1);
      if (window.THU && THU.daLuaNo) THU.daLuaNo(q, DA_R);
      if (pl.act === 'death' || pl.invuln || !trongVongDa(q)) continue;
      const dm = Math.round(pl.hpMax * DA_ST * THUOC.he('nong', 0.5));
      chuNoi(pl.x, pl.y - 92, '-' + (khDoDuoc() ? khDo(dm, null) : (matMau(dm), dm)), '#ff6a4a', true);
    }
  }
  function veVongDa(q) {
    const p = Math.min(1, q.t / DA_BAO);
    ctx.save(); ctx.translate(q.x, q.y); ctx.scale(1, 0.6);
    ctx.fillStyle = 'rgba(220,30,10,0.16)'; ctx.beginPath(); ctx.arc(0, 0, DA_R, 0, 6.283); ctx.fill();
    ctx.fillStyle = 'rgba(235,45,15,0.3)'; ctx.beginPath(); ctx.arc(0, 0, DA_R * p, 0, 6.283); ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(255,70,40,0.9)'; ctx.beginPath(); ctx.arc(0, 0, DA_R, 0, 6.283); ctx.stroke();
    ctx.restore();
  }
  function theLucCapNhat(dt) {
    ttCapNhat(dt); debuffCapNhat(dt);
    if (pl.act !== 'death') {
      const hs = window.MONAN ? MONAN.heHoiSuc() : 1;            // buff Mau hồi sức
      if (trongTuong()) pl.tl += TL_QT * hs * dt;
      else if (trongLua()) { if (!DOIKHAT.thieu()) pl.tl += TL_LUA * hs * dt; }   // đói / khát dưới 30: trại lửa không hồi thể lực
      else pl.tl -= THUOC.he('ben', 0.5) * TL_MAT[playerZone()] * (tt.cur && tt.cur.vung.includes(playerZone()) ? TL_TT_X : 1) * (playerZone() !== 5 && gio().pha === 'dem' ? TL_DEM_X : 1) * dt;   // đêm x1,25 (Núi Lửa nóng quanh năm không đổi)
      pl.tl = Math.max(0, Math.min(TL_MAX, pl.tl));
    }
    const m = tlMoc(); pl.tlK = TL_K[m];
    if (m > tlMocCu && pl.act !== 'death') chuNoi(pl.x, pl.y - 122, TL_TEN[m], m === 3 ? '#ff5a4a' : '#ffb347', true);
    tlMocCu = m;
    if (m >= 2 && pl.mount) setMount(null);
  }
  function veQuangLua(c) {                    // vòng sáng dưới đất, lập lòe
    const p = 0.9 + 0.06 * Math.sin(fxT * 7 + c.tx) + 0.04 * Math.sin(fxT * 17 + c.ty);
    ctx.save(); ctx.translate(c.x, c.y); ctx.scale(1, LUA_RY / LUA_RX);
    ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(0, 0, 20, 0, 0, LUA_RX);
    g.addColorStop(0, 'rgba(255,170,60,' + (0.34 * p).toFixed(3) + ')'); g.addColorStop(0.65, 'rgba(255,135,40,' + (0.17 * p).toFixed(3) + ')'); g.addColorStop(1, 'rgba(255,110,20,0.04)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, LUA_RX, 0, Math.PI * 2); ctx.fill();
    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 0.55 * p; ctx.strokeStyle = '#ffd27a'; ctx.lineWidth = 2.5; ctx.setLineDash([14, 12]); ctx.lineDashOffset = -fxT * 8; ctx.stroke();
    ctx.restore();
  }
  const veIcon = ve1 => { const c = document.createElement('canvas'); c.width = c.height = 36; const x = c.getContext('2d'); if (x && ve1) ve1(x); return c; };
  let icLua = null, icMet = null, icDb = null;
  function taoIcon() {
    icLua = veIcon(x => { for (const [mau, k] of [['#ff6a1a', 1], ['#ffc53a', 0.62], ['#fff3b0', 0.3]]) { x.fillStyle = mau; x.beginPath(); x.moveTo(18, 32 - 28 * k); x.quadraticCurveTo(18 + 16 * k, 32 - 8 * k, 18, 32); x.quadraticCurveTo(18 - 16 * k, 32 - 8 * k, 18, 32 - 28 * k); x.fill(); } });
    const chu = (mau, k) => veIcon(x => { x.fillStyle = mau; x.strokeStyle = mau; x.lineWidth = 3; x.lineCap = 'round'; x.beginPath(); k(x); });
    const giot = (x, cx, cy, r) => { x.moveTo(cx, cy - r * 2); x.quadraticCurveTo(cx + r * 1.4, cy, cx, cy + r); x.quadraticCurveTo(cx - r * 1.4, cy, cx, cy - r * 2); };
    icDb = {
      mua: chu('#6fb8ff', x => { giot(x, 12, 18, 7); giot(x, 25, 24, 6); x.fill(); }),
      suong: chu('#9be04a', x => { x.arc(18, 14, 9, 0, 6.283); x.fill(); x.fillRect(13, 20, 10, 8); x.fillStyle = '#1c2a10'; x.beginPath(); x.arc(14.5, 14, 2.6, 0, 6.283); x.arc(21.5, 14, 2.6, 0, 6.283); x.fill(); }),
      cat: chu('#e8bc62', x => { for (const [y, a, b] of [[10, 6, 26], [18, 10, 31], [26, 5, 22]]) { x.moveTo(a, y); x.quadraticCurveTo((a + b) / 2, y - 5, b, y); } x.stroke(); }),
      tuyet: chu('#d8f2ff', x => { for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3; x.moveTo(18 - Math.cos(a) * 13, 18 - Math.sin(a) * 13); x.lineTo(18 + Math.cos(a) * 13, 18 + Math.sin(a) * 13); } x.stroke(); }),
      lua: chu('#ff6a2a', x => { x.arc(18, 25, 7, 0, 6.283); x.fill(); x.fillRect(15, 5, 6, 18); })
    };
    icMet = [1, 2, 3].map(n => veIcon(x => { x.fillStyle = ['#ffd24a', '#ff9a3a', '#ff4a3a'][n - 1]; for (let i = 0; i < n; i++) { const y = 8 + i * 9 + (3 - n) * 4.5; x.beginPath(); x.moveTo(7, y); x.lineTo(18, y + 8); x.lineTo(29, y); x.lineTo(29, y + 4); x.lineTo(18, y + 12); x.lineTo(7, y + 4); x.fill(); } }));
  }
  const TL_MAU = ['#8fd14f', '#f2cf3f', '#f28a30', '#e23b2e'];
  function veTheLuc() {                        // thanh thể lực mảnh ngay trên thanh dưới, có 2 vạch mốc
    const { w, x, y } = duoiGeo(), bw = w * 0.92, bx = x + (w - bw) / 2, by = y - 12, m = tlMoc();   // cao 11 (trước 10) cho chữ Tiny5 cỡ 8
    ctx.save();
    ctx.fillStyle = 'rgba(20,12,8,0.82)'; ctx.fillRect(bx, by, bw, 11);
    ctx.fillStyle = TL_MAU[m]; ctx.fillRect(bx + 1, by + 1, (bw - 2) * pl.tl / TL_MAX, 9);
    ctx.fillStyle = 'rgba(20,12,8,0.9)'; for (const v of [TL_MOC1, TL_MOC2]) ctx.fillRect(bx + bw * v / TL_MAX, by + 1, 1.5, 9);
    ctx.lineWidth = 1; ctx.strokeStyle = '#d9c796'; ctx.strokeRect(bx + 0.5, by + 0.5, bw - 1, 10);
    ctx.font = 'bold 8px Tiny5, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.lineWidth = 1.5; ctx.strokeStyle = '#140a06'; ctx.fillStyle = '#f3ead2';
    const tx = 'Thể lực ' + Math.ceil(pl.tl) + ' / ' + TL_MAX; ctx.strokeText(tx, bx + bw / 2, by + 6.5); ctx.fillText(tx, bx + bw / 2, by + 6.5);
    ctx.restore();
  }
  // MƯA trên màn hình: 150 hạt cố định + phủ tối nhẹ
  const hatMua = Array.from({ length: 150 }, () => ({ x: Math.random(), y: Math.random(), v: 0.9 + Math.random() * 0.6, l: 10 + Math.random() * 10 }));
  let muaT = 0;
  function veMua(dt) {
    muaT += dt;
    ctx.save(); ctx.globalAlpha = tt.a; ctx.fillStyle = 'rgba(25,38,70,0.18)'; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = 'rgba(190,212,245,0.5)'; ctx.lineWidth = 1.2; ctx.beginPath();
    for (const h of hatMua) { const y = ((h.y + muaT * h.v * 1.6) % 1) * (H + 40) - 20, x = ((h.x * (W + 120) - y * 0.22) % (W + 120) + W + 120) % (W + 120) - 40; ctx.moveTo(x, y); ctx.lineTo(x - h.l * 0.22, y + h.l); }
    ctx.stroke(); ctx.restore();
  }
  // SƯƠNG / BÃO CÁT / BÃO TUYẾT / HƠI NÓNG: ảnh mây của vùng vẽ mờ trên canvas phụ nhỏ (nhẹ cho điện thoại), khoét thoáng quanh nhân vật.
  // may: độ đậm 2 lớp; v: tốc độ trôi (px màn hình / giây); phu: màu phủ; lo: độ khoét quanh người.
  const HINH = {
    suong: { may: [0.55, 0.35], v: [18, 4], phu: 'rgba(120,150,110,0.14)', lo: 0.75 },
    cat: { may: [0.42, 0.3], v: [260, 26], phu: 'rgba(196,140,60,0.22)', lo: 0.55, hat: { mau: 'rgba(244,210,140,0.75)', vx: 620, vy: 90, dai: 14, day: 1.4 } },
    tuyet: { may: [0.4, 0.28], v: [190, 60], phu: 'rgba(190,220,245,0.14)', lo: 0.55, hat: { mau: 'rgba(245,250,255,0.9)', vx: 300, vy: 170, dai: 1, day: 3.2 } },
    lua: { may: [0.22, 0.16], v: [0, -38], phu: 'rgba(255,90,20,0.07)', lo: 0.6, hoi: true }
  };
  const ttCv = document.createElement('canvas'), ttCtx = ttCv.getContext('2d'), ttPat = [];
  function veThoiTiet(dt) {
    const o = tt.hinh; if (!o || tt.a <= 0) return;
    if (o.id === 'mua') { veMua(dt); return; }
    muaT += dt;
    const H0 = HINH[o.id], q = 0.25, cw = Math.max(2, Math.round(W * q)), ch = Math.max(2, Math.round(H * q)), c = ttCtx;
    if (ttCv.width !== cw || ttCv.height !== ch) { ttCv.width = cw; ttCv.height = ch; }
    c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; c.clearRect(0, 0, cw, ch);
    const im = cloudImgs && cloudImgs[o.may];
    if (im) {
      const pat = ttPat[o.may] || (ttPat[o.may] = c.createPattern(im, 'repeat'));
      for (let lop = 0; lop < 2; lop++) {
        const sc = q * (lop ? 1.5 : 1), kv = lop ? -0.55 : 1;
        const lac = H0.hoi ? Math.sin(muaT * 1.3 + lop * 2) * 18 : 0;
        const dx = (H0.v[0] * muaT * (lop ? 1.4 : 1) + lac) * q, dy = H0.v[1] * muaT * (H0.hoi ? (lop ? 1.6 : 1) : kv) * q;
        c.save(); c.globalAlpha = H0.may[lop]; c.fillStyle = pat; c.translate(dx, dy); c.scale(sc, sc);
        c.fillRect(-dx / sc, -dy / sc, cw / sc, ch / sc); c.restore();
      }
    }
    c.fillStyle = H0.phu; c.fillRect(0, 0, cw, ch);
    const px = (pl.x - cam.x) * cam.zoom + W / 2, py = (pl.y - 30 - cam.y) * cam.zoom + H / 2, R = Math.min(W, H) * 0.55;
    const lo = c.createRadialGradient(px * q, py * q, R * q * 0.15, px * q, py * q, R * q);
    lo.addColorStop(0, 'rgba(0,0,0,' + H0.lo + ')'); lo.addColorStop(1, 'rgba(0,0,0,0)');
    c.globalCompositeOperation = 'destination-out'; c.fillStyle = lo; c.fillRect(0, 0, cw, ch);
    ctx.save(); ctx.globalAlpha = tt.a; ctx.imageSmoothingEnabled = true; ctx.drawImage(ttCv, 0, 0, W, H);
    const h = H0.hat;
    if (h) {
      ctx.strokeStyle = h.mau; ctx.lineWidth = h.day; ctx.lineCap = 'round'; ctx.beginPath();
      const d = Math.hypot(h.vx, h.vy), ux = h.vx / d, uy = h.vy / d;
      for (const p of hatMua) {
        const x = ((p.x * (W + 60) + muaT * h.vx * p.v) % (W + 60)) - 30, y = ((p.y * (H + 60) + muaT * h.vy * p.v + Math.sin(muaT * 3 + p.l) * 8) % (H + 60) + H + 60) % (H + 60) - 30;
        ctx.moveTo(x, y); ctx.lineTo(x + ux * h.dai, y + uy * h.dai);
      }
      ctx.stroke();
    }
    ctx.restore();
  }
  function veDongBang() {                                     // khối băng quanh người khi đóng băng
    if (!dongBang()) return;
    const z = cam.zoom, x = (pl.x - cam.x) * z + W / 2, y = (pl.y - cam.y) * z + H / 2;
    ctx.save(); ctx.fillStyle = 'rgba(170,225,255,0.45)'; ctx.strokeStyle = 'rgba(235,250,255,0.95)'; ctx.lineWidth = 2; ctx.beginPath();
    for (const [i, [a, b]] of [[-24, 4], [-30, -40], [-14, -76], [4, -92], [22, -70], [30, -34], [22, 6], [0, 12]].entries()) ctx[i ? 'lineTo' : 'moveTo'](x + a * z, y + b * z);
    ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
  }
  const HUONG = ['Đông →', 'Đông Nam ↘', 'Nam ↓', 'Tây Nam ↙', 'Tây ←', 'Tây Bắc ↖', 'Bắc ↑', 'Đông Bắc ↗'];
  function chiLuaTrai() {                                     // trại lửa gần nhất: hướng + khoảng cách (ô, cùng đơn vị với toạ độ dưới bản đồ)
    if (db.luaT > 0) return 'Đang sưởi lửa, còn ' + Math.ceil(DB_LUA_S - db.luaT) + ' giây là hết';
    let c = null, d = Infinity;
    for (const q of LUA_TRAI) { const e = Math.hypot(q.x - pl.x, q.y - pl.y); if (e < d) { d = e; c = q; } }
    const h = HUONG[(Math.round(Math.atan2(c.y - pl.y, c.x - pl.x) / (Math.PI / 4)) + 8) % 8];
    return 'Hãy đến lửa trại gần nhất: ' + h + ' ' + Math.round(d / TILE) + ' ô, đứng 3 giây';
  }
  function veTinTT() {                                        // góc trái trên: thời tiết | đang bị gì | chỉ đường tới lửa trại
    const o = tt.cur || tt.ke, ds = [];
    if (o) { const s = Math.ceil(tt.t); ds.push([(tt.cur ? '' : 'Sắp có ') + o.ten + ' · ' + o.noi + ' ' + Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'), o.mau]); }
    const bi = [];
    if (db.uot > 0) bi.push('Ướt (lăn hồi lâu hơn)' + (db.cur === 'mua' ? '' : ' ' + Math.ceil(db.uot) + 's'));
    if (db.cur === 'suong') bi.push('Ô nhiễm (mất máu dần)');
    if (db.cur === 'cat') bi.push('Bụi (đánh hay hụt)');
    if (db.cur === 'tuyet') bi.push('Lạnh ' + db.lanh + ' tầng (chậm ' + db.lanh * 5 + '%)');
    if (db.cur === 'lua') bi.push('Nóng (hồi máu giảm nửa)');
    if (bi.length && pl.act !== 'death') ds.push(['Bạn đang bị: ' + bi.join(', '), '#ff8a70'], [chiLuaTrai(), '#ffd27a']);
    if (!ds.length) return;
    ctx.save(); ctx.font = 'bold 12px Tiny5, sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'top'; ctx.lineJoin = 'round'; ctx.lineWidth = 3; ctx.strokeStyle = '#140a06';
    ds.forEach(([tx, mau], i) => { ctx.fillStyle = mau; ctx.strokeText(tx, 10, 76 + i * 17); ctx.fillText(tx, 10, 76 + i * 17); });
    ctx.restore();
  }
  // VIỀN ĐỎ GÂN MÁU khi kiệt sức: dựng 1 lần theo cỡ màn hình, đập nhẹ theo nhịp tim
  let gan = null, ganKey = '';
  function dungGan() {
    const c = document.createElement('canvas'); c.width = Math.max(2, Math.round(W)); c.height = Math.max(2, Math.round(H));
    const x = c.getContext('2d'), cx = c.width / 2, cy = c.height / 2, R = Math.hypot(cx, cy);
    x.save(); x.translate(cx, cy); x.scale(cx / R * 1.414, cy / R * 1.414);
    const g = x.createRadialGradient(0, 0, R * 0.42, 0, 0, R); g.addColorStop(0, 'rgba(120,0,0,0)'); g.addColorStop(0.55, 'rgba(130,0,0,0.22)'); g.addColorStop(1, 'rgba(110,0,0,0.7)');
    x.fillStyle = g; x.fillRect(-R, -R, R * 2, R * 2); x.restore();
    let s = 7; const rd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    const nhanh = (px, py, a, dai, day) => {
      x.lineWidth = day; x.beginPath(); x.moveTo(px, py);
      for (let i = 0; i < 4; i++) { a += (rd() - 0.5) * 0.9; px += Math.cos(a) * dai / 4; py += Math.sin(a) * dai / 4; x.lineTo(px, py); if (day > 1.2 && rd() < 0.45) { const qx = px, qy = py; x.stroke(); nhanh(qx, qy, a + (rd() < 0.5 ? 0.8 : -0.8), dai * 0.45, day * 0.55); x.lineWidth = day; x.beginPath(); x.moveTo(qx, qy); } }
      x.stroke();
    };
    x.strokeStyle = 'rgba(125,0,8,0.65)'; x.lineCap = 'round';
    for (let i = 0; i < 26; i++) {
      const canh = i % 4, t = rd(), px = canh === 0 ? t * c.width : canh === 1 ? c.width : canh === 2 ? t * c.width : 0, py = canh === 0 ? 0 : canh === 1 ? t * c.height : canh === 2 ? c.height : t * c.height;
      nhanh(px, py, Math.atan2(cy - py, cx - px) + (rd() - 0.5), 30 + rd() * 55, 2 + rd() * 2);
    }
    return c;
  }
  function veKietSuc() {
    if (tlMoc() !== 3 || pl.act === 'death') return;
    const key = Math.round(W) + 'x' + Math.round(H); if (key !== ganKey) { ganKey = key; gan = dungGan(); }
    const nhip = Math.pow(Math.max(0, Math.sin(fxT * 4)), 3);
    ctx.save(); ctx.globalAlpha = 0.6 + 0.3 * nhip; ctx.drawImage(gan, 0, 0, W, H); ctx.restore();
  }
  // ---- HÀNG ICON BUFF (trên thanh Máu) / DEBUFF (trên thanh KN): icon nhỏ BUFF_S px; ngoài khu giữ thì có vòng tối quét + số giây còn lại ----
  const BUFF_S = 20;
  function buffDs() { const a = []; if (!icLua) taoIcon(); if (trongLua() && !trongTuong()) a.push({ img: icLua, giu: true }); if (toc.on) a.push({ icon: 'buff-toc', t: toc.t, tot: BUFF_TOC_S, giu: toc.trong }); if (pl.khThuT > 0) a.push({ img: khIcon.complete && khIcon.naturalWidth ? khIcon : null, t: pl.khThuT, tot: 3 }); if (window.MONAN) a.push(...MONAN.buffDs()); a.push(...THUOC.buffDs()); return a; }   // + buff món ăn (cộng dồn, monan.js)
  function debuffDs() {
    if (!icDb) taoIcon(); const a = [];
    if (tlMoc()) a.push({ k: 'met', img: icMet[tlMoc() - 1], giu: true });
    if (db.uot > 0) a.push({ k: 'mua', img: icDb.mua, t: db.uot, tot: UOT_DU, giu: db.cur === 'mua' });
    if (db.cur && db.cur !== 'mua') a.push({ k: db.cur, img: icDb[db.cur], giu: true, so: db.cur === 'tuyet' ? db.lanh : 0 });
    if (window.MONAN) a.push(...MONAN.debuffDs());          // Trúng độc (Món kinh khủng), Đau bụng (Thịt sống)
    return a;
  }
  function veHangBuff(ds, x, yDay) {
    for (let i = 0; i < ds.length; i++) {
      const d = ds[i], bx = x + i * (BUFF_S + 3), by = yDay - BUFF_S, im = d.img || UI[d.icon];
      ctx.save();
      ctx.fillStyle = 'rgba(20,12,8,0.78)'; ctx.fillRect(bx, by, BUFF_S, BUFF_S);
      if (im) ctx.drawImage(im, bx + 1, by + 1, BUFF_S - 2, BUFF_S - 2);
      if (!d.giu) {                                           // đang đếm ngược: phần đã hết tối đi + số giây
        ctx.save(); ctx.beginPath(); ctx.rect(bx, by, BUFF_S, BUFF_S); ctx.clip();   // cắt theo ô TRƯỚC rồi mới dựng hình quạt
        ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.beginPath(); ctx.moveTo(bx + BUFF_S / 2, by + BUFF_S / 2);
        ctx.arc(bx + BUFF_S / 2, by + BUFF_S / 2, BUFF_S, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (1 - d.t / d.tot)); ctx.closePath();
        ctx.fill(); ctx.restore();
        ctx.font = 'bold 9px Tiny5, sans-serif'; ctx.textAlign = 'right'; ctx.textBaseline = 'alphabetic'; ctx.lineJoin = 'round'; ctx.lineWidth = 2.5; ctx.strokeStyle = '#140a06'; ctx.fillStyle = '#f3ead2';
        const tx = String(Math.ceil(d.t)); ctx.strokeText(tx, bx + BUFF_S - 1, by + BUFF_S - 2); ctx.fillText(tx, bx + BUFF_S - 1, by + BUFF_S - 2);
      }
      if (d.so) { ctx.font = 'bold 11px Tiny5, sans-serif'; ctx.textAlign = 'right'; ctx.textBaseline = 'alphabetic'; ctx.lineJoin = 'round'; ctx.lineWidth = 3; ctx.strokeStyle = '#140a06'; ctx.fillStyle = '#fff'; ctx.strokeText(d.so, bx + BUFF_S - 1, by + BUFF_S - 2); ctx.fillText(d.so, bx + BUFF_S - 1, by + BUFF_S - 2); }
      ctx.lineWidth = 1; ctx.strokeStyle = '#d9c796'; ctx.strokeRect(bx + 0.5, by + 0.5, BUFF_S - 1, BUFF_S - 1);
      ctx.restore();
    }
  }
  function veBuffHud() {
    const { k, x, y } = duoiGeo();
    veTheLuc();
    { const g = duoiGeo(), bw = g.w * 0.92; DOIKHAT.ve(ctx, g.x + (g.w - bw) / 2, g.y - 24, bw); }   // Đói + Khát ngay trên thể lực
    veHangBuff(buffDs(), x + UI_DUOI.mau[0] * k, y - 24);       // buff: trên thanh Máu
    const ds = debuffDs(), dx = x + UI_DUOI.kn[0] * k;
    veHangBuff(ds, dx, y - 24);                                 // debuff: trên thanh KN
    oDebuff = ds.map((d, i) => ({ k: d.k, x: dx + i * (BUFF_S + 3), y: y - 24 - BUFF_S }));
  }
  // ĐÈ GIỮ icon debuff -> bảng thông tin, thả tay thì tắt
  let oDebuff = [], xemDb = null;
  function chamDebuff(p, id) {
    let o = null, bd = 1e9;                                     // icon nhỏ: nới vùng chạm, lấy icon gần nhất
    for (const q of oDebuff) { const dx = Math.abs(p.x - q.x - BUFF_S / 2), dy = Math.abs(p.y - q.y - BUFF_S / 2); if (dx <= BUFF_S / 2 + 6 && dy <= BUFF_S / 2 + 12 && dx + dy < bd) { o = q; bd = dx + dy; } }
    if (!o) return false;
    xemDb = { id, k: o.k }; return true;
  }
  const TT_DB = {                                               // [tên, màu, các dòng tác dụng]
    mua: ['Ướt', '#8fcaff', ['Hồi chiêu lăn lâu hơn 50%', 'Còn thêm 20 giây sau khi hết mưa / rời vùng']],
    suong: ['Ô nhiễm', '#b7e08a', ['Mất 0,2% máu tối đa mỗi giây']],
    cat: ['Bụi', '#f0c878', ['20% đòn đánh và kỹ năng bị hụt']],
    tuyet: ['Lạnh', '#d8f2ff', ['8 giây thêm 1 tầng, mỗi tầng chậm 5%', 'Đủ 5 tầng: đóng băng 1,5 giây']],
    lua: ['Nóng', '#ff9a4a', ['Hồi máu giảm một nửa', 'Đá lửa rơi: mất 10% máu (khiên đỡ được)']]
  };
  function ttDebuff(k) {
    if (k === 'trungdoc' || k === 'daubung') return window.MONAN ? MONAN.ttDebuff(k) : null;
    if (k !== 'met') return TT_DB[k];
    const m = tlMoc(); if (!m) return null;
    const giam = Math.round((1 - TL_K[m]) * 100);
    return [TL_TEN[m], TL_MAU[m], ['Công, thủ, tốc đánh, tốc chạy -' + giam + '%'].concat(m >= 2 ? ['Không lăn, không cưỡi được'] : [], ['Vào lửa trại hoặc quảng trường để hồi'])];
  }
  function veTinDebuff() {
    if (!xemDb) return;
    const q = oDebuff.find(o => o.k === xemDb.k), t = q && ttDebuff(xemDb.k); if (!t) return;
    const [ten, mau, dong] = t, ds = dong.concat(xemDb.k === 'met' || xemDb.k === 'trungdoc' || xemDb.k === 'daubung' ? [] : ['Đứng lửa trại 3 giây là hết' + (xemDb.k === 'mua' ? '' : ', hoặc khi tan / rời vùng')]);
    ctx.save(); ctx.textAlign = 'left'; ctx.textBaseline = 'top'; ctx.font = '12px Tiny5, sans-serif';
    const w = Math.max(...ds.map(d => ctx.measureText(d).width), 90) + 20, h = 28 + ds.length * 16 + 6;
    const x = Math.max(6, Math.min(W - w - 6, q.x + BUFF_S / 2 - w / 2)), y = Math.max(6, q.y - h - 8);
    ctx.fillStyle = 'rgba(20,12,8,0.94)'; ctx.fillRect(x, y, w, h); ctx.strokeStyle = '#d9c796'; ctx.lineWidth = 1; ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
    ctx.font = 'bold 14px Tiny5, sans-serif'; ctx.fillStyle = mau; ctx.fillText(ten, x + 10, y + 8);
    ctx.font = '12px Tiny5, sans-serif'; ctx.fillStyle = '#f3ead2'; ds.forEach((d, i) => ctx.fillText(d, x + 10, y + 28 + i * 16));
    ctx.restore();
  }
  function capNhatMau(dt) {
    tocCapNhat(dt);
    theLucCapNhat(dt);
    DOIKHAT.capNhat(dt, { trong: trongTuong(), vung: playerZone() });
    if (pl.act === 'death') {
      veHuy();
      hoiFx(dt, false);
      if (pl.at < HOI_SINH_S) return;
      pl.act = null; pl.at = 0; pl.hp = 1; DOIKHAT.reset(); pl.x = NHA.x; pl.y = NHA.y; rigPX = pl.x; rigPY = pl.y; cam.x = pl.x; cam.y = pl.y - 30; clampCam();
      if (window.THU && THU.boDuoi) THU.boDuoi();
      spawnAura(pl.x, pl.y);
    } else {
      const ti = (trongTuong() ? HOI_QT : trongLua() ? HOI_LUA : 0) * (db.cur === 'lua' && !THUOC.co('nong') ? NONG_HOI : 1), hoi = ti > 0 && pl.hp < pl.hpMax;
      if (hoi) pl.hp = Math.min(pl.hpMax, pl.hp + pl.hpMax * ti * dt);
      hoiFx(dt, hoi, ti);
      veCapNhat(dt);
    }
  }
  // ---- HUD KIỂU KHUNG ĐÁ-GỖ-DÂY (12/12/2026): khung mục tiêu giữa trên + thanh dưới (Cấp, Máu, Kinh nghiệm, 8 ô trống). Ảnh: assets/ui/. Khung chat đã bỏ; khung bản đồ tròn (assets/ui/khung-ban-do.png) chưa dùng. ----
  const UI = {};
  for (const n of ['khung-muc-tieu', 'thanh-duoi', 'khung-ban-do-ngay-dem', 'mat-troi', 'mat-trang', 'nut-do-lan', 'nut-o-khoa', 'nut-icon-lan', 'nut-atk-kiem', 'nut-atk-dao', 'nut-atk-riu', 'nut-atk-thuong', 'nut-atk-bua', 'nut-atk-cung', 'nut-atk-no', 'nut-atk-boomerang', 'nut-atk-tay', 'nut-icon-do', 'nut-icon-ve', 'nut-icon-nhat', 'nut-icon-tuongtac', 'nut-icon-cuoi', 'khung-chien-dau', 'khung-niem', 'buff-toc', 'kn-kiem-1', 'kn-kiem-2', 'kn-kiem-3', 'kn-kiem-4', 'kn-dao-1', 'kn-dao-2', 'kn-dao-3', 'kn-dao-4', 'kn-riu-1', 'kn-riu-2', 'kn-riu-3', 'kn-riu-4', 'kn-thuong-1', 'kn-thuong-2', 'kn-thuong-3', 'kn-thuong-4', 'kn-bua-1', 'kn-bua-2', 'kn-bua-3', 'kn-bua-4', 'kn-cung-1', 'kn-cung-2', 'kn-cung-3', 'kn-cung-4', 'kn-no-1', 'kn-no-2', 'kn-no-3', 'kn-no-4', 'kn-boomerang-1', 'kn-boomerang-2', 'kn-boomerang-3', 'kn-boomerang-4', 'menu-nhan-vat', 'menu-balo', 'menu-trang-bi', 'menu-thu-cung', 'menu-thu-cuoi', 'menu-hop-thu', 'menu-cai-dat', 'menu-tai-khoan', 'can-nen', 'can-num']) loadImg('ui/' + n + '.png').then(im => { UI[n] = im; }).catch(() => {});
  // vùng ô trong ảnh (px ảnh đã cắt): [x, y, w, h]
  const UI_MT = { w: 674, h: 172, anh: [58, 30, 97, 99], mau: [181, 30, 437, 68], ten: [216, 114, 279, 33] };
  const UI_DUOI = { w: 837, h: 212, cap: [42, 23, 49, 49], mau: [121, 28, 325, 41], kn: [488, 29, 289, 38],
    o: [[45, 90, 85, 87], [145, 90, 84, 87], [244, 90, 85, 87], [344, 90, 85, 87], [442, 90, 86, 87], [539, 90, 84, 87], [633, 90, 78, 87], [720, 90, 76, 87]], oIcon: 74 };   // 8 ô vuông (toạ độ ảnh gốc 837x212, đo từ vùng tối của thanh-duoi.png); oIcon = cỡ icon vẽ trong ô
  // 8 NÚT CHỨC NĂNG (13/12/2026, người dùng vẽ icon): mới bấm được Balo (balo.js), còn lại chỉ hiển thị. Thứ tự trái -> phải; ảnh assets/ui/menu-<tên>.png (128x128).
  const MENU_DS = ['nhan-vat', 'balo', 'trang-bi', 'thu-cung', 'thu-cuoi', 'hop-thu', 'cai-dat', 'tai-khoan'];
  function veOMenu(k) {                                            // ctx đã translate về góc thanh dưới; k = tỉ lệ thu nhỏ của khung
    for (let i = 0; i < MENU_DS.length; i++) {
      const im = UI['menu-' + MENU_DS[i]], r = UI_DUOI.o[i]; if (!im) continue;
      const s = UI_DUOI.oIcon * k, cx = (r[0] + r[2] / 2) * k, cy = (r[1] + r[3] / 2) * k;
      ctx.drawImage(im, cx - s / 2, cy - s / 2, s, s);
    }
  }
  // ---- KHUNG CHIẾN ĐẤU (14/12/2026, ảnh người dùng vẽ): nút Đánh + 4 kỹ năng + tên vũ khí + cấp / % thông thạo trong MỘT khung. Toạ độ theo ảnh gốc đã cắt 1174 x 1074 ----
  const KCD = { w: 1174, h: 1074, atk: [854, 625, 222], sk: [[318, 723, 112], [267, 437, 112], [505, 226, 112], [800, 143, 112]],   // [x, y, r vùng bấm]
    lo: [96, 200],                                                                 // bán kính lòng ô kỹ năng / ô Đánh
    ten: [[319, 855, 205], [269, 567, 205], [506, 360, 208], [800, 278, 210]], vk: [856, 882, 380, 66], cap: [241, 984, 84], xp: [614, 989, 555, 34], doi: [1095, 62, 78] };
  function kcdGeo() {                                                              // góc dưới phải; rộng ~23% màn hình ngang, cao không quá 48% màn hình
    const w = Math.min(215, W * 0.23, H * 0.48 * KCD.w / KCD.h), k = w / KCD.w, h = KCD.h * k;
    return { x: W - w - 2, y: H - h - 2, w, h, k };
  }
  const kcdDiem = (G, q) => ({ x: G.x + q[0] * G.k, y: G.y + q[1] * G.k, r: q[2] * G.k });
  function kcdChu(s, x, y, co, rong) {
    ctx.font = 'bold ' + co + 'px Tiny5, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.lineWidth = 2.5;
    ctx.strokeStyle = '#140a06'; ctx.fillStyle = '#f3ead2'; ctx.strokeText(s, x, y, rong); ctx.fillText(s, x, y, rong);
  }
  function veKhoa(b, cap) {                                                        // ô kỹ năng khoá: ảnh ổ khoá chung + cấp cần đạt (nếu đang cầm vũ khí)
    const o = UI['nut-o-khoa'], c = b.r * 1.15; if (o) ctx.drawImage(o, b.x - c / 2, b.y - c * (cap ? 0.68 : 0.5), c, c);
    if (cap) kcdChu('Cấp ' + cap, b.x, b.y + b.r * 0.46, Math.max(7, Math.round(b.r * 0.4)));
  }
  function veKhungChienDau() {                                                     // nền khung + thanh tên vũ khí + cấp / % thông thạo + ổ khoá khi tay không
    const G = kcdGeo(), k = G.k, im = UI['khung-chien-dau'], loai = vkLoai(), t = loai && layThongThao(loai), p = t ? t.xp / xpCan(t.lv) : 0;
    ctx.save();
    if (im) ctx.drawImage(im, G.x, G.y, G.w, G.h);
    if (!loai) for (const q of KCD.sk) veKhoa(kcdDiem(G, [q[0], q[1], KCD.lo[0]]));
    const [vx, vy, vw, vh] = KCD.vk, [cx, cy, cc] = KCD.cap, [ex, ey, ew, eh] = KCD.xp;
    if (p > 0) { const x = G.x + (ex - ew / 2) * k, y = G.y + (ey - eh / 2) * k; ctx.fillStyle = '#b8862b'; ctx.fillRect(x, y, ew * k * p, eh * k); ctx.fillStyle = '#e0b24a'; ctx.fillRect(x, y, ew * k * p, eh * k * 0.35); }
    kcdChu(loai ? TEN_VK[loai] : 'Tay', G.x + vx * k, G.y + vy * k + 0.5, Math.max(8, Math.round(vh * k * 0.8)), vw * k);
    kcdChu(t ? String(t.lv) : '-', G.x + cx * k, G.y + cy * k + 0.5, Math.max(8, Math.round(cc * k * 0.6)), cc * k);
    if (t) kcdChu(Math.floor(100 * p) + '%', G.x + ex * k, G.y + ey * k + 0.5, 7);
    ctx.restore();
  }
  const TEN_VK = { kiem: 'Kiếm', dao: 'Đao', riu: 'Rìu', thuong: 'Thương', bua: 'Búa', cung: 'Cung', no: 'Nỏ', boomerang: 'Boomerang' };
  function uiThanh(k, r, p, mau, chu) {            // đổ màu theo p (0..1) vào ô r của khung đang vẽ ở tỉ lệ k, rồi viết chữ giữa ô
    const x = r[0] * k, y = r[1] * k, w = r[2] * k, h = r[3] * k;
    const m = Math.max(2, 3 * k), ix = x + m, iy = y + m, iw = w - 2 * m, ih = h - 2 * m;
    if (p > 0) { ctx.fillStyle = mau[0]; ctx.fillRect(ix, iy, iw * p, ih); ctx.fillStyle = mau[1]; ctx.fillRect(ix, iy, iw * p, ih * 0.35); }
    if (chu) { ctx.font = 'bold ' + Math.max(10, Math.round(h * 0.5)) + 'px Tiny5, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(20,10,6,0.85)'; ctx.fillStyle = '#f3ead2'; ctx.strokeText(chu, x + w / 2, y + h / 2 + 1); ctx.fillText(chu, x + w / 2, y + h / 2 + 1); }
  }
  // ---- NGÀY ĐÊM, BƯỚC 1 (14/12/2026, theo THIET_KE_NGAY_DEM.md): 1 ngày game = 24 phút thật theo đồng hồ chung (Date.now), 6 đoạn. gio() trả { pha: ngay|hoang-hon|dem|binh-minh, doan, t: 0..1 trong chu kỳ, toi: 0..1 độ tối, sau: true khi đêm sâu, p: đoạn hiện tại, phut, con: giây còn lại của đoạn }. ----
  const NGAY_S = 1440;
  const GIO_PHA = [                                                     // a, b = phút trong chu kỳ 24 phút
    { id: 'ngay', ten: 'Ngày', a: 0, b: 11, mau: '#f2c640' },
    { id: 'hoang-hon', ten: 'Hoàng hôn', a: 11, b: 13, mau: '#ee7a34' },
    { id: 'dem-dau', ten: 'Đêm đầu', a: 13, b: 15, mau: '#8460d0' },
    { id: 'dem-sau', ten: 'Đêm sâu', a: 15, b: 20, mau: '#2a3aa8' },        // giờ cao điểm: thú ngủ (bước 3b)
    { id: 'dem-muon', ten: 'Đêm muộn', a: 20, b: 22, mau: '#5a74cc' },
    { id: 'binh-minh', ten: 'Bình minh', a: 22, b: 24, mau: '#f08aa0' }];
  function gio() {
    const ph = ((((Date.now() / 1000) % NGAY_S) + NGAY_S) % NGAY_S) / 60;
    let i = 0; while (i < 5 && ph >= GIO_PHA[i].b) i++;
    const p = GIO_PHA[i], f = (ph - p.a) / (p.b - p.a), e = f * f * (3 - 2 * f);
    const toi = [0, 0.6 * e, 0.6 + 0.4 * e, 1, 1 - 0.4 * e, 0.6 * (1 - e)][i];
    return { pha: i === 0 ? 'ngay' : i === 1 ? 'hoang-hon' : i < 5 ? 'dem' : 'binh-minh', doan: p.id, ky: Math.floor((Date.now() / 1000 - 11 * 60) / NGAY_S), t: ph / 24, toi, sau: i === 3, p, phut: ph, con: (p.b - ph) * 60 };
  }
  const toiCv = document.createElement('canvas'), toiCtx = toiCv.getContext('2d'), TOI_MAX = 0.55;
  const ZONE_TOI = [[14, 22, 70, 1], [8, 38, 40, 1], [10, 40, 74, 1], [44, 22, 84, 1], [34, 66, 120, 0.75], [76, 18, 14, 0.3]];   // màu đêm theo vùng [r, g, b, hệ số độ tối]: Đồng Cỏ xanh dương, Rừng lục thẫm, Đầm Lầy lam xanh, Sa Mạc tím lạnh, Núi Tuyết xanh băng (ít tối), Núi Lửa ám đỏ (gần như không tối)
  const zt = { v: [14, 22, 70, 1], t: 0 };
  const TOI_K = [[11, [255, 140, 50], 0], [13, [255, 125, 55], 0.3], [15, [14, 20, 62], 0.55], [20, [14, 20, 62], 0.55], [22, [150, 80, 95], 0.3], [24, [255, 160, 90], 0]];   // mốc màu phủ theo phút: hoàng hôn cam dần, đêm xanh tím, bình minh hồng cam nhạt dần
  function veToi() {                                                    // lớp tối phủ chung: canvas phụ 1/4 độ phân giải, phóng to cho mềm (bước 2 sẽ đục sáng quanh lửa ở đây)
    const G = gio(), ph = G.phut; if (ph < TOI_K[0][0]) return;
    let n = 1; while (n < TOI_K.length - 1 && ph > TOI_K[n][0]) n++;
    const A = TOI_K[n - 1], B = TOI_K[n], f = Math.min(1, Math.max(0, (ph - A[0]) / (B[0] - A[0]))), e = f * f * (3 - 2 * f);
    let a = A[2] + (B[2] - A[2]) * e; if (a < 0.01) return;
    const wz = Math.min(1, Math.max(0, (G.toi - 0.6) / 0.4)), zi = ZONE_TOI[playerZone()], dz = Math.min(0.1, Math.max(0, fxT - zt.t)), kz = 1 - Math.exp(-dz * 1.5);   // màu đêm theo vùng, đổi mượt ~2 giây khi sang vùng khác
    zt.t = fxT; for (let m = 0; m < 4; m++) zt.v[m] += (zi[m] - zt.v[m]) * kz;
    a *= 1 + (zt.v[3] - 1) * wz;
    const q = 0.25, cw = Math.max(2, Math.round(W * q)), ch = Math.max(2, Math.round(H * q));
    if (toiCv.width !== cw || toiCv.height !== ch) { toiCv.width = cw; toiCv.height = ch; }
    toiCtx.setTransform(1, 0, 0, 1, 0, 0); toiCtx.globalCompositeOperation = 'source-over'; toiCtx.globalAlpha = 1; toiCtx.clearRect(0, 0, cw, ch);
    toiCtx.fillStyle = 'rgb(' + A[1].map((v, m) => { const c0 = v + (B[1][m] - v) * e; return Math.round(c0 + (zt.v[m] - c0) * wz); }).join(',') + ')'; toiCtx.fillRect(0, 0, cw, ch);
    // ĐỤC SÁNG (bước 2): mỗi nguồn sáng xoá một vầng tròn khỏi lớp tối (destination-out), kèm vầng cam cộng nhẹ lên cảnh
    if (!luaSpr) taoLuaSpr();
    if (luaN !== fxObjs.length) { luaN = fxObjs.length; luaDs = taoDsSang(); }
    const zm = cam.zoom, lf = cam.x - W / 2 / zm, tp = cam.y - H / 2 / zm, t = fxT, sg = Math.min(1, a / TOI_MAX), dsl = [];
    const them = (x, y, r, ry, i, ph) => {                                           // x, y, r = toạ độ thế giới; ry = tỉ lệ cao / rộng
      const sx = (x - lf) * zm, sy = (y - tp) * zm, sr = r * zm; if (sx < -sr || sx > W + sr || sy < -sr * ry || sy > H + sr * ry) return;
      dsl.push([sx, sy, sr, ry, i * (0.9 + 0.1 * Math.sin(t * 9 + ph * 17) * Math.sin(t * 5.3 + ph * 7))]);
    };
    for (const l of luaDs) them(l[0], l[1], l[2], l[3], l[4], l[5]);
    if (window.THU && THU.tinhAnh) for (const b of THU.tinhAnh) them(b.x, b.y - b.L.cao * 0.35, b.L.cao * 1.3, 0.8, 0.6 * b.al, 0);   // thú tinh anh tự toả sáng (chủ động tìm săn được)
    for (const d of ROT.ds) them(d.x, d.y - 40, 90, 0.8, 0.5, 0);   // cột sáng đồ rớt vẫn rõ ban đêm
    const bucSang = [];                                                               // BỤC DỊCH CHUYỂN: tự sáng như đuốc, theo màu bục
    for (const g of GATES) {
      const sx = (g.x - lf) * zm, sy = (g.y - tp) * zm, sr = g.w * 0.8 * zm, rung = 0.93 + 0.07 * Math.sin(t * 4 + g.x) * Math.sin(t * 2.3 + g.y);
      if (sx > -sr && sx < W + sr && sy > -sr && sy < H + sr) { bucSang.push([sx, sy, sr * rung, g.kind]); dsl.push([sx, sy, sr, 0.8, 0.6 * rung]); }   // 0.6: không kèm vầng cam của lửa
    }
    them(pl.x, pl.y - 30, 150, 0.8, 0.8, 0);                                          // vòng sáng nhỏ quanh người chơi
    toiCtx.globalCompositeOperation = 'destination-out';
    for (const d of dsl) { toiCtx.globalAlpha = Math.min(1, d[4]); toiCtx.drawImage(luaSpr, (d[0] - d[2]) * q, (d[1] - d[2] * d[3]) * q, d[2] * 2 * q, d[2] * 2 * d[3] * q); }
    toiCtx.globalCompositeOperation = 'source-over'; toiCtx.globalAlpha = 1;
    ctx.save(); ctx.globalAlpha = a; ctx.imageSmoothingEnabled = true; ctx.drawImage(toiCv, 0, 0, cw, ch, 0, 0, W, H);
    if (glowSpr) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.22 * sg; for (const d of dsl) if (d[4] > 0.62 && d[2] < 700 * zm) ctx.drawImage(glowSpr, d[0] - d[2] * 0.8, d[1] - d[2] * 0.65 * d[3], d[2] * 1.6, d[2] * 1.3 * d[3]); }   // vầng cam ấm
    ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.45 * sg;
    for (const [sx, sy, sr, kind] of bucSang) ctx.drawImage(sangBuc(kind), sx - sr, sy - sr * 0.8, sr * 2, sr * 1.6);
    ctx.restore();
  }
  let luaSpr = null, luaN = -1, luaDs = [];
  const sangCache = [];                                                               // quầng sáng màu của từng loại bục
  function sangBuc(kind) {
    let c = sangCache[kind]; if (c) return c;
    c = sangCache[kind] = document.createElement('canvas'); c.width = c.height = 128;
    const rgb = GATE_COL[kind - 1], g = c.getContext('2d'), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, 'rgba(' + rgb + ',0.75)'); gr.addColorStop(0.45, 'rgba(' + rgb + ',0.32)'); gr.addColorStop(1, 'rgba(' + rgb + ',0)');
    g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return c;
  }
  const GATE_HIEN = ['Rừng Rậm', 'Đầm Lầy', 'Sa Mạc', 'Núi Tuyết', 'Núi Lửa'];
  function veTenCong() {                                                              // tên bục, vẽ SAU lớp tối để đêm vẫn đọc được
    const zm = cam.zoom, lf = cam.x - W / 2 / zm, tp = cam.y - H / 2 / zm;
    ctx.save(); ctx.font = 'bold 14px Tiny5, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.lineWidth = 4; ctx.strokeStyle = '#140a06';
    for (const g of GATES) {
      const sx = (g.x - lf) * zm, sy = (g.y - PAD_CV * g.h - 48 - tp) * zm;             // trên đầu nhân vật đứng ở mép trên bục
      if (sx < -60 || sx > W + 60 || sy < -10 || sy > H + 10) continue;
      ctx.strokeText(GATE_HIEN[g.kind - 1], sx, sy); ctx.fillStyle = 'rgb(' + GATE_COL[g.kind - 1] + ')'; ctx.fillText(GATE_HIEN[g.kind - 1], sx, sy);
    }
    ctx.restore();
  }
  function taoLuaSpr() {                                                              // vầng sáng: trắng đặc ở giữa, mờ dần ra rìa (dùng để đục lớp tối)
    luaSpr = document.createElement('canvas'); luaSpr.width = luaSpr.height = 128;
    const g = luaSpr.getContext('2d'), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.3, 'rgba(255,255,255,0.8)'); gr.addColorStop(0.65, 'rgba(255,255,255,0.3)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  }
  function taoDsSang() {                                                              // gom nguồn sáng tĩnh từ vật hiệu ứng: [x, y, bán kính, tỉ lệ cao, độ mạnh, pha]
    const ds = [];
    for (const o of fxObjs) {
      const f = o.fx; if (!f || (f.lo && !f.lo.chay)) continue;
      if (f.k === 'fire') ds.push([f.x, f.y, 300 * f.s + 70, 0.8, 0.95, f.ph || 0]);               // đuốc, chậu lửa, lửa trại, lò, bếp
      else if (f.k === 'lglow' && f.fire) ds.push([f.x, f.y, f.r * 3.2, 0.8, 0.8, f.ph || 0]);     // chậu lửa tế đàn núi lửa
      else if (f.k === 'circ' || f.k === 'lcirc' || f.k === 'icirc') ds.push([f.x, f.y, Math.max(f.rx, f.ry) * 1.9, 0.75, 0.7, f.ph || 0]);   // vòng ma pháp tế đàn
    }
    return ds;
  }
  // ---- BẢN ĐỒ NHỎ (12/12/2026): ảnh 1 px / ô dựng 1 lần từ mảng nền `map`, hiện vùng bán kính MINI_R ô quanh người trong khung tròn góc phải trên. Nhãn dưới: tên vùng + toạ độ ô so với tâm map. ----
  // KHUNG BẢN ĐỒ MỚI (14/12/2026, ngày đêm bước 1): ảnh khung-ban-do-ngay-dem.png (640x323) thay khung cũ. Lỗ tròn lớn = bản đồ + vòng giờ (viền đen nhỏ đổi màu theo pha, xoay quanh), lỗ tròn nhỏ = icon Mặt Trời / Mặt Trăng, khung dài bên trái = tên vùng + toạ độ. Số đo từ ảnh gốc.
  const UI_BD = { w: 640, h: 323, cx: 489.4, cy: 158.3, r: 111.9, r1: 108.5, r2: 118, nho: { cx: 350, cy: 51.5, r: 26.4 }, thanh: [46.4, 73.6, 268.1, 53.2], zin: [225, 196], zout: [285, 196] };
  const MINI_MAU = {
    0: '#6f9a4e', 1: '#a58459', 2: '#8d8d86', 3: '#3f7fae', 4: '#3f7a3a', 5: '#7a5a3a', 6: '#5b6e4a', 7: '#5a4a35', 8: '#5b5b3a', 9: '#4a6a5a', 10: '#7a4a8a', 11: '#5a9a4a',
    12: '#d8bc78', 13: '#b0603a', 14: '#8a7a62', 15: '#3fa0b0', 16: '#eef2f6', 17: '#8a929a', 18: '#a8d8ec', 19: '#7a4a3a', 20: '#3a3636', 21: '#e0561e' };
  let miniCv = null;
  function dungMini() {
    miniCv = document.createElement('canvas'); miniCv.width = miniCv.height = COLS;
    const c2 = miniCv.getContext('2d'), id = c2.createImageData(COLS, COLS), d = id.data, tab = {};
    for (const k in MINI_MAU) { const h = MINI_MAU[k]; tab[k] = [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]; }
    for (let r = 0; r < COLS; r++) for (let c = 0; c < COLS; c++) { const m = tab[map[r * V + c]] || [90, 90, 90], o = (r * COLS + c) * 4; d[o] = m[0]; d[o + 1] = m[1]; d[o + 2] = m[2]; d[o + 3] = 255; }
    c2.putImageData(id, 0, 0);
  }
  function tenVung(dt) {                               // dt = khoảng cách (ô) từ tâm map
    if (dt < 54) return 'Quảng Trường';
    const ten = ['Đồng Cỏ', 'Rừng Rậm', 'Đầm Lầy', 'Sa Mạc', 'Núi Tuyết', 'Núi Lửa'];
    for (let k = 0; k < 6; k++) if (dt <= RZ(k)) return ten[k];
    return 'Biển';
  }
  // ---- BẢN ĐỒ NHỎ, phần 2 (12/12/2026): mũi tên hướng, chấm thú/boss, tế đàn, cổng, nút +/- thu phóng, chạm khung để mở bản đồ lớn ----
  const MINI_ZOOM = [40, 50, 130, 220]; let miniZ = 1, bigMap = false;
  function miniGeo() {                                  // vị trí khung trên màn hình (px CSS): sát góc phải trên
    const w = Math.min(215, W * 0.29), k = w / UI_BD.w, x = W - w - 2, y = 2, cx = x + UI_BD.cx * k, cy = y + UI_BD.cy * k;
    return { w, k, x, y, cx, cy, r: UI_BD.r * k, zin: { x: x + UI_BD.zin[0] * k, y: y + UI_BD.zin[1] * k }, zout: { x: x + UI_BD.zout[0] * k, y: y + UI_BD.zout[1] * k }, zr: 10 };
  }
  function hudDown(p, id) {                             // true nếu chạm trúng phần giao diện (bản đồ nhỏ, nút +/-, bản đồ lớn)
    if (bigMap) { bmDown(p, id); return true; }
    const g = miniGeo();
    if (Math.hypot(p.x - g.zin.x, p.y - g.zin.y) <= g.zr + 4) { miniZ = Math.max(0, miniZ - 1); return true; }      // + : gần hơn (ít ô hơn)
    if (Math.hypot(p.x - g.zout.x, p.y - g.zout.y) <= g.zr + 4) { miniZ = Math.min(MINI_ZOOM.length - 1, miniZ + 1); return true; }
    if (Math.hypot(p.x - g.cx, p.y - g.cy) <= g.r + 4) { moBanDoLon(); return true; }
    return false;
  }
  function goc() {                                      // hướng nhân vật (rad): đang đi thì theo hướng đi, đứng yên thì theo hướng đang quay
    const i = dirInput();
    if (i.l > 0.2) return Math.atan2(i.vy, i.vx);
    return Math.atan2(pl.dir === 0 ? 1 : pl.dir === 2 ? -1 : 0, pl.dir === 1 ? pl.face : 0);
  }
  function veMuiTen(x, y, sz) {
    const g = goc(); ctx.save(); ctx.translate(x, y); ctx.rotate(g);
    ctx.beginPath(); ctx.moveTo(sz, 0); ctx.lineTo(-sz * 0.75, sz * 0.7); ctx.lineTo(-sz * 0.35, 0); ctx.lineTo(-sz * 0.75, -sz * 0.7); ctx.closePath();
    ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineJoin = 'round'; ctx.lineWidth = Math.max(1.2, sz * 0.22); ctx.strokeStyle = '#2a1a0a'; ctx.stroke(); ctx.restore();
  }
  const NPC_NHOM = {                                    // màu huy hiệu theo nhóm; biểu tượng riêng từng NPC ở NPC_GLYPH
    'Trưởng làng': '#e3b73c', 'Ly Ly': '#5db4e6', 'Thương nhân': '#e8873a', 'Kho': '#a07c52',
    'Người nuôi thú cưng': '#e07aa0', 'Chủ trại thú cưỡi': '#e07aa0'
  };                                                    // còn lại (nhóm nghề) = xanh lá
  const NPC_GLYPH = {                                   // (ctx, x, y, r): vẽ bằng màu nâu đen đã đặt sẵn (fillStyle / strokeStyle), r = bán kính huy hiệu
    'Trưởng làng': (c, x, y, r) => { c.fillRect(x - r * 0.14, y - r * 0.6, r * 0.28, r * 0.72); c.beginPath(); c.arc(x, y + r * 0.5, r * 0.18, 0, 7); c.fill(); },   // "!"
    'Ly Ly': (c, x, y, r) => { c.fillRect(x - r * 0.14, y - r * 0.6, r * 0.28, r * 0.72); c.beginPath(); c.arc(x, y + r * 0.5, r * 0.18, 0, 7); c.fill(); },
    'Thợ rèn': (c, x, y, r) => {                                                                 // đe + búa
      c.beginPath(); c.moveTo(x - r * 0.62, y - r * 0.05); c.lineTo(x + r * 0.5, y - r * 0.05); c.lineTo(x + r * 0.22, y + r * 0.2); c.lineTo(x + r * 0.3, y + r * 0.2); c.lineTo(x + r * 0.4, y + r * 0.5); c.lineTo(x - r * 0.4, y + r * 0.5); c.lineTo(x - r * 0.3, y + r * 0.2); c.lineTo(x - r * 0.1, y + r * 0.2); c.closePath(); c.fill();
      c.lineWidth = Math.max(1, r * 0.17); c.lineCap = 'round'; c.beginPath(); c.moveTo(x - r * 0.35, y - r * 0.12); c.lineTo(x + r * 0.35, y - r * 0.68); c.stroke();
      c.save(); c.translate(x + r * 0.38, y - r * 0.66); c.rotate(-0.67); c.fillRect(-r * 0.2, -r * 0.2, r * 0.4, r * 0.4); c.restore();
    },
    'Thợ khai thác': (c, x, y, r) => {                                                           // cuốc chim
      c.lineWidth = Math.max(1, r * 0.17); c.lineCap = 'round';
      c.beginPath(); c.moveTo(x - r * 0.35, y + r * 0.6); c.lineTo(x + r * 0.2, y - r * 0.45); c.stroke();
      c.beginPath(); c.arc(x, y + r * 0.3, r * 0.75, -Math.PI * 0.88, -Math.PI * 0.12); c.stroke();
    },
    'Thợ may': (c, x, y, r) => {                                                                 // kim + chỉ
      c.lineWidth = Math.max(1, r * 0.15); c.lineCap = 'round';
      c.beginPath(); c.moveTo(x - r * 0.55, y + r * 0.55); c.lineTo(x + r * 0.4, y - r * 0.45); c.stroke();
      c.beginPath(); c.arc(x + r * 0.45, y - r * 0.5, r * 0.15, 0, 7); c.stroke();
      c.beginPath(); c.moveTo(x - r * 0.55, y + r * 0.55); c.bezierCurveTo(x - r * 0.1, y + r * 0.7, x + r * 0.3, y + r * 0.1, x + r * 0.62, y + r * 0.35); c.stroke();
    },
    'Đầu bếp': (c, x, y, r) => {                                                                 // nồi
      c.beginPath(); c.moveTo(x - r * 0.5, y - r * 0.15); c.lineTo(x + r * 0.5, y - r * 0.15); c.quadraticCurveTo(x + r * 0.5, y + r * 0.6, x, y + r * 0.6); c.quadraticCurveTo(x - r * 0.5, y + r * 0.6, x - r * 0.5, y - r * 0.15); c.fill();
      c.fillRect(x - r * 0.62, y - r * 0.28, r * 1.24, r * 0.16);
      c.lineWidth = Math.max(1, r * 0.14); c.beginPath(); c.arc(x, y - r * 0.28, r * 0.42, Math.PI, 0); c.stroke();
    },
    'Dược sư': (c, x, y, r) => {                                                                 // bình thuốc
      c.beginPath(); c.moveTo(x - r * 0.14, y - r * 0.6); c.lineTo(x + r * 0.14, y - r * 0.6); c.lineTo(x + r * 0.14, y - r * 0.15); c.lineTo(x + r * 0.5, y + r * 0.5); c.lineTo(x - r * 0.5, y + r * 0.5); c.lineTo(x - r * 0.14, y - r * 0.15); c.closePath(); c.fill();
      c.fillRect(x - r * 0.22, y - r * 0.7, r * 0.44, r * 0.14);
    },
    'Thợ săn': (c, x, y, r) => {                                                                 // cung + tên
      c.lineWidth = Math.max(1, r * 0.17); c.lineCap = 'round';
      c.beginPath(); c.arc(x - r * 0.3, y, r * 0.7, -Math.PI * 0.42, Math.PI * 0.42); c.stroke();
      c.lineWidth = Math.max(1, r * 0.1); c.beginPath(); c.moveTo(x - r * 0.3 + Math.cos(-Math.PI * 0.42) * r * 0.7, y - Math.sin(Math.PI * 0.42) * r * 0.7); c.lineTo(x - r * 0.3 + Math.cos(Math.PI * 0.42) * r * 0.7, y + Math.sin(Math.PI * 0.42) * r * 0.7); c.stroke();
      c.lineWidth = Math.max(1, r * 0.14); c.beginPath(); c.moveTo(x - r * 0.45, y); c.lineTo(x + r * 0.6, y); c.stroke();
      c.beginPath(); c.moveTo(x + r * 0.7, y); c.lineTo(x + r * 0.4, y - r * 0.2); c.lineTo(x + r * 0.4, y + r * 0.2); c.closePath(); c.fill();
    },
    'Thu thập': (c, x, y, r) => {                                                                 // giỏ
      c.beginPath(); c.moveTo(x - r * 0.6, y - r * 0.1); c.lineTo(x + r * 0.6, y - r * 0.1); c.lineTo(x + r * 0.42, y + r * 0.55); c.lineTo(x - r * 0.42, y + r * 0.55); c.closePath(); c.fill();
      c.lineWidth = Math.max(1, r * 0.15); c.beginPath(); c.arc(x, y - r * 0.1, r * 0.45, Math.PI, 0); c.stroke();
    },
    'Ngư phủ': (c, x, y, r) => {                                                                  // con cá
      c.beginPath(); c.ellipse(x - r * 0.1, y, r * 0.5, r * 0.32, 0, 0, 7); c.fill();
      c.beginPath(); c.moveTo(x + r * 0.3, y); c.lineTo(x + r * 0.68, y - r * 0.3); c.lineTo(x + r * 0.68, y + r * 0.3); c.closePath(); c.fill();
    },
    'Chủ trại thú cưỡi': (c, x, y, r) => {                                                        // móng ngựa
      c.lineWidth = Math.max(1.2, r * 0.26); c.lineCap = 'butt';
      c.beginPath(); c.arc(x, y + r * 0.05, r * 0.45, Math.PI * 0.85, Math.PI * 0.15 + Math.PI * 2, false); c.stroke();
      c.beginPath(); c.arc(x, y + r * 0.05, r * 0.45, -Math.PI * 1.15, Math.PI * 0.15, true); c.stroke();
    },
    'Người nuôi thú cưng': (c, x, y, r) => {                                                      // quả trứng
      c.beginPath(); c.moveTo(x, y - r * 0.65); c.bezierCurveTo(x + r * 0.62, y - r * 0.5, x + r * 0.55, y + r * 0.6, x, y + r * 0.6); c.bezierCurveTo(x - r * 0.55, y + r * 0.6, x - r * 0.62, y - r * 0.5, x, y - r * 0.65); c.fill();
    },
    'Thương nhân': (c, x, y, r) => {                                                              // túi tiền
      c.beginPath(); c.arc(x, y + r * 0.2, r * 0.45, 0, 7); c.fill();
      c.beginPath(); c.moveTo(x - r * 0.2, y - r * 0.12); c.lineTo(x - r * 0.3, y - r * 0.55); c.lineTo(x + r * 0.3, y - r * 0.55); c.lineTo(x + r * 0.2, y - r * 0.12); c.closePath(); c.fill();
    },
    'Kho': (c, x, y, r) => {                                                                      // hòm
      c.fillRect(x - r * 0.55, y - r * 0.35, r * 1.1, r * 0.8);
      c.fillStyle = '#e8c89a'; c.fillRect(x - r * 0.55, y - r * 0.05, r * 1.1, r * 0.12); c.fillRect(x - r * 0.1, y - r * 0.12, r * 0.2, r * 0.26);
    }
  };
  function veIconNpcBanDo(x, y, r, n) {
    ctx.save(); ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fillStyle = NPC_NHOM[n.name] || '#4fae5a'; ctx.fill();
    const vd = Math.max(1.2, r * 0.2);
    ctx.lineWidth = vd; ctx.strokeStyle = '#fff8e0'; ctx.stroke();
    ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(26,15,6,0.9)'; ctx.beginPath(); ctx.arc(x, y, r + vd, 0, Math.PI * 2); ctx.stroke();   // viền tối ngoài cho nổi trên nền sáng
    const gl = NPC_GLYPH[n.name];
    if (gl && r >= 3.2) { ctx.fillStyle = '#2a1a0a'; ctx.strokeStyle = '#2a1a0a'; gl(ctx, x, y, r); }
    ctx.restore();
  }
  function veDauBanDo(f, sz, ppt) {                          // f(wx, wy) -> [x, y] trên màn hình. Thú, boss, tế đàn, cổng
    ctx.lineWidth = Math.max(1, sz * 0.3); ctx.strokeStyle = '#1a0f06'; ctx.lineJoin = 'round';
    for (const g of GATES) {
      const q = f(g.px != null ? g.px : mid + g.gx * TILE, g.py != null ? g.py : mid + g.gy * TILE); if (!q) continue;
      ctx.beginPath(); ctx.arc(q[0], q[1], sz * 1.3, 0, Math.PI * 2); ctx.strokeStyle = 'rgb(' + GATE_COL[g.j] + ')'; ctx.lineWidth = Math.max(1.4, sz * 0.5); ctx.stroke();
    }
    for (const c of LUA_TRAI) { const q = f(c.x, c.y); if (!q) continue; ctx.beginPath(); ctx.arc(q[0], q[1], sz * 1.2, 0, Math.PI * 2); ctx.fillStyle = '#ff8a1e'; ctx.fill(); ctx.strokeStyle = '#fff0b0'; ctx.lineWidth = Math.max(1, sz * 0.35); ctx.stroke(); }   // trại lửa: chấm cam viền sáng
    ctx.strokeStyle = '#1a0f06'; ctx.lineWidth = Math.max(1, sz * 0.3);
    for (const arr of [TEDAN, TEDAN2, TEDAN3, TEDAN4, TEDAN5]) for (const a of arr) {
      const q = f(a.x, a.y); if (!q) continue; const d = sz * 1.5;
      ctx.beginPath(); ctx.moveTo(q[0], q[1] - d); ctx.lineTo(q[0] + d, q[1]); ctx.lineTo(q[0], q[1] + d); ctx.lineTo(q[0] - d, q[1]); ctx.closePath(); ctx.fillStyle = '#f2c14e'; ctx.fill(); ctx.stroke();
    }
    // NPC quảng trường (16/12/2026): huy hiệu tròn có viền trắng, màu + biểu tượng theo nhóm để người chơi biết chỗ NPC
    for (const n of NPCS) {
      const q = f(mid + n.tx * TILE, mid + n.ty * TILE); if (!q) continue;
      veIconNpcBanDo(q[0], q[1], Math.max(2.6, Math.min(9, (ppt || 0.5) * 5)), n);   // cỡ theo thu phóng: các trạm cách nhau ~10 ô nên huy hiệu không chồng nhau
    }
    if (window.THU) {
      const ds = new Set(THU.beasts || []);
      for (const b of (THU.bosses || [])) ds.add(b);
      for (const b of ds) {
        if (!(b.hp > 0) || b.st === 'chet' || b.st === 'an') continue;
        const L = THU.LOAI[b.id], boss = !!(L && L.boss), q = f(b.x, b.y); if (!q) continue;
        const ta = b.ta && b.L; if (ta && performance.now() % 700 > 500) continue;   // tinh anh: chấm sáng nhấp nháy
        ctx.beginPath(); ctx.arc(q[0], q[1], sz * (boss ? 1.7 : ta ? 1.6 : 1), 0, Math.PI * 2); ctx.fillStyle = boss ? '#c04bd8' : ta ? (b.ta.tl ? '#8e0b0b' : ta.mauTa) : '#e24b3b'; ctx.fill(); ctx.stroke();   // thủ lĩnh: đỏ đậm, cũng nhấp nháy như tinh anh
      }
    }
  }
  function veBanDo() {
    const fr = UI['khung-ban-do-ngay-dem']; if (!fr) return;
    if (!miniCv) dungMini();
    const g = miniGeo(), k = g.k, R = MINI_ZOOM[miniZ], tx = pl.x / TILE, ty = pl.y / TILE, G = gio();
    ctx.save(); ctx.translate(g.x, g.y);
    const cx = UI_BD.cx * k, cy = UI_BD.cy * k, r = UI_BD.r * k;
    // 1) nền + chữ của khung dài (tên vùng + toạ độ): nền tối mờ sau chữ vì lỗ khung trong suốt
    const th = UI_BD.thanh, bx = th[0] * k, by = th[1] * k, bw = th[2] * k, bh = th[3] * k, br = bh / 2;
    ctx.fillStyle = 'rgba(18,12,6,0.82)'; ctx.beginPath(); ctx.moveTo(bx + br, by - 2); ctx.arc(bx + bw - br, by + br, br + 2, -Math.PI / 2, Math.PI / 2); ctx.arc(bx + br, by + br, br + 2, Math.PI / 2, Math.PI * 1.5); ctx.closePath(); ctx.fill();
    // 2) lỗ tròn nhỏ: Mặt Trời ban ngày, Mặt Trăng ban đêm (chuyển mờ dần lúc hoàng hôn / bình minh)
    const so = UI_BD.nho, sx = so.cx * k, sy = so.cy * k, sr = so.r * k, fm = Math.min(1, Math.max(0, (G.toi - 0.3) / 0.4));
    ctx.save(); ctx.beginPath(); ctx.arc(sx, sy, sr + 1.5, 0, Math.PI * 2); ctx.clip();
    ctx.fillStyle = '#0d1226'; ctx.fillRect(sx - sr - 2, sy - sr - 2, 2 * sr + 4, 2 * sr + 4);
    const ic = sr * 2.3, nh = 1 + Math.sin(fxT * 1.6) * 0.03;
    for (const [ten, al] of [['mat-troi', 1 - fm], ['mat-trang', fm]]) { const im = UI[ten]; if (!im || al <= 0.01) continue; ctx.globalAlpha = al; ctx.drawImage(im, sx - ic * nh / 2, sy - ic * nh / 2, ic * nh, ic * nh); }
    ctx.restore();
    // 3) bản đồ trong lỗ tròn lớn
    ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.clip();
    ctx.fillStyle = '#3f7fae'; ctx.fillRect(cx - r, cy - r, 2 * r, 2 * r);                       // ngoài rìa thế giới = biển
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(miniCv, tx - R, ty - R, 2 * R, 2 * R, cx - r, cy - r, 2 * r, 2 * r);
    ctx.fillStyle = 'rgba(0,0,0,0.12)'; ctx.fillRect(cx - r, cy - r, 2 * r, 2 * r);
    veDauBanDo((wx, wy) => { const dx = (wx / TILE - tx) / R * r, dy = (wy / TILE - ty) / R * r; return dx * dx + dy * dy > r * r ? null : [cx + dx, cy + dy]; }, Math.max(1.6, r * 0.045), r / R);
    veMuiTen(cx, cy, Math.max(5, r * 0.14));
    ctx.restore();
    ctx.drawImage(fr, 0, 0, g.w, UI_BD.h * k);
    // 4) vòng giờ: viền đen nhỏ quanh bản đồ, đổi màu theo pha và xoay; mũi tên đá trên đỉnh = bây giờ, đi theo chiều kim đồng hồ = sắp tới
    veVongGio(cx, cy, UI_BD.r1 * k, UI_BD.r2 * k, G);
    // 5) chữ khung dài
    const dt = Math.hypot(tx - COLS / 2, ty - COLS / 2), tg = (trongTuong() ? 'Quảng Trường' : dt < 54 ? 'Đồng Cỏ' : tenVung(dt)) + ' (' + Math.round(tx - COLS / 2) + ', ' + Math.round(ty - COLS / 2) + ')';
    const nw = bw - 2 * br * 0.5; let fs = Math.max(8, Math.min(14, Math.round(bh * 0.5))); ctx.font = 'bold ' + fs + 'px Tiny5, sans-serif';
    while (fs > 7 && ctx.measureText(tg).width > nw) { fs--; ctx.font = 'bold ' + fs + 'px Tiny5, sans-serif'; }
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#f3ead2'; ctx.fillText(tg, bx + bw / 2, by + bh / 2 + 1);
    ctx.restore();
    for (const [b, t] of [[g.zin, '+'], [g.zout, '\u2212']]) {                                      // nút thu phóng
      ctx.beginPath(); ctx.arc(b.x, b.y, g.zr, 0, Math.PI * 2); ctx.fillStyle = '#2a211a'; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = '#8a7660'; ctx.stroke();
      ctx.font = 'bold 16px Tiny5, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#f3ead2'; ctx.fillText(t, b.x, b.y + 1);
    }
  }
  function veVongGio(cx, cy, r1, r2, G) {               // vòng màu 6 pha (GIO_PHA) quanh bản đồ: đỉnh vòng = giờ hiện tại, quay ngược kim đồng hồ để pha kế tiếp đi tới đỉnh
    const mid = (r1 + r2) / 2, wd = r2 - r1, T2 = Math.PI * 2, goc = x => -Math.PI / 2 + (x / 24 - G.t) * T2;
    ctx.save(); ctx.lineCap = 'butt';
    for (const p of GIO_PHA) { ctx.beginPath(); ctx.arc(cx, cy, mid, goc(p.a), goc(p.b) + 0.012); ctx.lineWidth = wd; ctx.strokeStyle = p.mau; ctx.stroke(); }
    ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(10,6,2,0.85)';                                       // viền đen mảnh hai mép vòng
    ctx.beginPath(); ctx.arc(cx, cy, r1, 0, T2); ctx.stroke(); ctx.beginPath(); ctx.arc(cx, cy, r2, 0, T2); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,248,224,0.9)'; ctx.lineWidth = Math.max(1, wd * 0.2);               // vạch mốc đổi pha
    for (const p of GIO_PHA) { const a = goc(p.a), c = Math.cos(a), s = Math.sin(a); ctx.beginPath(); ctx.moveTo(cx + c * (r1 - 0.5), cy + s * (r1 - 0.5)); ctx.lineTo(cx + c * (r2 + 0.5), cy + s * (r2 + 0.5)); ctx.stroke(); }
    const sao = (x, ban, mau) => { const a = goc(x), px = cx + Math.cos(a) * mid, py = cy + Math.sin(a) * mid; ctx.beginPath(); ctx.moveTo(px, py - ban); ctx.lineTo(px + ban * 0.55, py); ctx.lineTo(px, py + ban); ctx.lineTo(px - ban * 0.55, py); ctx.closePath(); ctx.fillStyle = mau; ctx.fill(); ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(10,6,2,0.9)'; ctx.stroke(); };
    sao(17.5, wd * 0.95, '#fff6c8');                                                                // giờ cao điểm: giữa đêm sâu
    sao(5.5, wd * 0.7, '#fff2a0');                                                                  // trưa: giữa ban ngày
    ctx.restore();
  }
  // ===== BẢN ĐỒ LỚN (16/12/2026): nút + / − / về chỗ tôi / đóng, vuốt kéo để xem, chụm 2 ngón hoặc lăn chuột để phóng =====
  const BM = { z: 1, cx: 0, cy: 0, ptrs: new Map(), drag: null, pinch: null }, BM_ZMAX = 12;   // z = 1: thấy cả thế giới; cx, cy = tâm khung nhìn (ô)
  function bmGeo() {
    const sz = Math.min(W, H) - 24, x0 = (W - sz) / 2, y0 = (H - sz) / 2, bx = x0 + sz - 24, r = 17;
    return { sz, x0, y0, r, dong: { x: bx, y: y0 + 24 }, them: { x: bx, y: y0 + 68 }, bot: { x: bx, y: y0 + 108 }, ve: { x: bx, y: y0 + 148 } };
  }
  function bmKep() {                                    // giữ khung nhìn trong thế giới
    BM.z = Math.max(1, Math.min(BM_ZMAX, BM.z)); const h = COLS / (2 * BM.z);
    BM.cx = Math.max(h, Math.min(COLS - h, BM.cx)); BM.cy = Math.max(h, Math.min(COLS - h, BM.cy));
  }
  function bmZoom(k) { BM.z *= k; bmKep(); }
  function moBanDoLon() { bigMap = true; BM.z = 1; BM.cx = BM.cy = COLS / 2; BM.ptrs.clear(); BM.drag = BM.pinch = null; }
  function bmDown(p, id) {
    const g = bmGeo(), tr = b => Math.hypot(p.x - b.x, p.y - b.y) <= g.r + 6;
    if (tr(g.dong)) { bigMap = false; return; }
    if (tr(g.them)) { bmZoom(1.6); return; }
    if (tr(g.bot)) { bmZoom(1 / 1.6); return; }
    if (tr(g.ve)) { BM.z = Math.max(BM.z, 4); BM.cx = pl.x / TILE; BM.cy = pl.y / TILE; bmKep(); return; }          // về chỗ nhân vật (phóng gần nếu đang xa)
    if (p.x < g.x0 || p.x > g.x0 + g.sz || p.y < g.y0 || p.y > g.y0 + g.sz) { bigMap = false; return; }             // chạm ra ngoài khung bản đồ: đóng
    BM.ptrs.set(id, { x: p.x, y: p.y });
    if (BM.ptrs.size === 1) BM.drag = { x: p.x, y: p.y, cx: BM.cx, cy: BM.cy };
    else if (BM.ptrs.size === 2) { const a = [...BM.ptrs.values()]; BM.pinch = { d: Math.hypot(a[0].x - a[1].x, a[0].y - a[1].y) || 1, z: BM.z }; BM.drag = null; }
  }
  function bmMove(p, id) {
    if (!BM.ptrs.has(id)) return;
    BM.ptrs.set(id, { x: p.x, y: p.y });
    const g = bmGeo();
    if (BM.ptrs.size === 1 && BM.drag) {
      const sc = g.sz * BM.z / COLS; BM.cx = BM.drag.cx - (p.x - BM.drag.x) / sc; BM.cy = BM.drag.cy - (p.y - BM.drag.y) / sc; bmKep();
    } else if (BM.ptrs.size === 2 && BM.pinch) {
      const a = [...BM.ptrs.values()]; BM.z = BM.pinch.z * Math.hypot(a[0].x - a[1].x, a[0].y - a[1].y) / BM.pinch.d; bmKep();
    }
  }
  function bmUp(id) {
    if (!BM.ptrs.delete(id)) return;
    BM.pinch = null; BM.drag = null;
    if (BM.ptrs.size === 1) { const q = [...BM.ptrs.values()][0]; BM.drag = { x: q.x, y: q.y, cx: BM.cx, cy: BM.cy }; }   // còn 1 ngón: tiếp tục kéo, không giật
  }
  function bmNut(b, r, ve) {
    ctx.beginPath(); ctx.arc(b.x, b.y, r, 0, Math.PI * 2); ctx.fillStyle = '#2a211a'; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = '#8a7660'; ctx.stroke();
    ctx.strokeStyle = '#f3ead2'; ctx.fillStyle = '#f3ead2'; ctx.lineWidth = 2.4; ctx.lineCap = 'round'; const a = r * 0.45; ctx.beginPath();
    if (ve === 'dong') { ctx.moveTo(b.x - a, b.y - a); ctx.lineTo(b.x + a, b.y + a); ctx.moveTo(b.x + a, b.y - a); ctx.lineTo(b.x - a, b.y + a); }
    else if (ve === 'them') { ctx.moveTo(b.x - a, b.y); ctx.lineTo(b.x + a, b.y); ctx.moveTo(b.x, b.y - a); ctx.lineTo(b.x, b.y + a); }
    else if (ve === 'bot') { ctx.moveTo(b.x - a, b.y); ctx.lineTo(b.x + a, b.y); }
    ctx.stroke();
    if (ve === 've') { ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(b.x, b.y, r * 0.38, 0, Math.PI * 2); ctx.stroke(); ctx.beginPath(); ctx.arc(b.x, b.y, r * 0.1, 0, Math.PI * 2); ctx.fill(); for (const [dx, dy] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) { ctx.beginPath(); ctx.moveTo(b.x + dx * r * 0.38, b.y + dy * r * 0.38); ctx.lineTo(b.x + dx * r * 0.7, b.y + dy * r * 0.7); ctx.stroke(); } }
  }
  function veBanDoLon() {                                // bản đồ lớn: kéo để xem, + / − phóng thu
    if (!bigMap) return;
    if (!miniCv) dungMini();
    bmKep();
    const g = bmGeo(), sz = g.sz, x0 = g.x0, y0 = g.y0, h = COLS / (2 * BM.z), sc = sz * BM.z / COLS, ox = BM.cx - h, oy = BM.cy - h;
    const sx = tx => x0 + (tx - ox) * sc, sy = ty => y0 + (ty - oy) * sc;
    ctx.save(); ctx.fillStyle = 'rgba(10,8,6,0.88)'; ctx.fillRect(0, 0, W, H);
    ctx.save(); ctx.beginPath(); ctx.rect(x0, y0, sz, sz); ctx.clip();
    ctx.fillStyle = '#3f7fae'; ctx.fillRect(x0, y0, sz, sz);
    ctx.imageSmoothingEnabled = true; ctx.drawImage(miniCv, ox, oy, 2 * h, 2 * h, x0, y0, sz, sz);
    ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = 'bold 11px Tiny5, sans-serif';
    const ten = ['Đồng Cỏ', 'Rừng Rậm', 'Đầm Lầy', 'Sa Mạc', 'Núi Tuyết', 'Núi Lửa'], tm = sx(COLS / 2), ym = sy(COLS / 2);
    for (let q = 0; q < 6; q++) {
      ctx.beginPath(); ctx.arc(tm, ym, RZ(q) * sc, 0, Math.PI * 2); ctx.stroke();
      const rm = (q === 0 ? 54 + RZ(0) : RZ(q - 1) + RZ(q)) / 2 * sc; ctx.fillStyle = '#fff'; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(0,0,0,0.8)'; ctx.strokeText(ten[q], tm, ym - rm); ctx.fillText(ten[q], tm, ym - rm); ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(255,255,255,0.35)';
    }
    veDauBanDo((wx, wy) => [sx(wx / TILE), sy(wy / TILE)], Math.max(2, sz * 0.006) * Math.min(2.5, 1 + (BM.z - 1) * 0.3), sc);
    veMuiTen(sx(pl.x / TILE), sy(pl.y / TILE), Math.max(6, sz * 0.016));
    ctx.restore();
    ctx.lineWidth = 3; ctx.strokeStyle = '#8a7660'; ctx.strokeRect(x0, y0, sz, sz);
    bmNut(g.dong, g.r, 'dong'); bmNut(g.them, g.r, 'them'); bmNut(g.bot, g.r, 'bot'); bmNut(g.ve, g.r, 've');
    ctx.font = 'bold 13px Tiny5, sans-serif'; ctx.fillStyle = '#f3ead2'; ctx.textAlign = 'left'; ctx.textBaseline = 'top'; ctx.shadowColor = 'rgba(0,0,0,0.9)'; ctx.shadowBlur = 3;
    ctx.fillText('Kéo để xem  \u00b7  x' + BM.z.toFixed(1), x0 + 10, y0 + 8);
    ctx.restore();
  }
  function veMauNguoi() {
    ctx.save(); ctx.lineJoin = 'round';
    const T = window.THU && THU.mucTieu, im = UI['khung-muc-tieu'];
    if (T && im && T.hp > 0) {                       // khung mục tiêu: ảnh thú, máu, tên + cấp
      const w = Math.min(280, W * 0.3), k = w / UI_MT.w, x = (W - w) / 2, y = 6;
      ctx.save(); ctx.translate(x, y);
      ctx.drawImage(im, 0, 0, w, UI_MT.h * k);                  // khung trước (ô trong của khung là màu tối đặc), ảnh thú vẽ đè lên sau
      ctx.save(); ctx.beginPath(); ctx.rect(UI_MT.anh[0] * k + 2, UI_MT.anh[1] * k + 2, UI_MT.anh[2] * k - 4, UI_MT.anh[3] * k - 4); ctx.clip();
      THU.chanDung(ctx, T, UI_MT.anh[0] * k + 3, UI_MT.anh[1] * k + 3, UI_MT.anh[2] * k - 6, UI_MT.anh[3] * k - 6);
      ctx.restore();
      const L = T.L || THU.LOAI[T.id];
      uiThanh(k, UI_MT.mau, Math.max(0, T.hp / T.hpMax), ['#b23a30', '#d9675a'], Math.ceil(T.hp) + ' / ' + T.hpMax);
      uiThanh(k, UI_MT.ten, 0, null, 'Lv.' + T.lv + ' ' + (L ? L.ten : ''));
      ctx.restore();
    }
    veBanDo();
    { const g = miniGeo(); TIEN.ve(ctx, W - 2, g.y + UI_BD.h * g.k + 3, g.w); }   // tiền: 2 khung nhỏ ngay dưới bản đồ
    const bd = UI['thanh-duoi'];
    if (bd) {                                        // thanh dưới: Cấp, Máu, Kinh nghiệm, 8 ô trống
      const { w, k, x, y } = duoiGeo();                   // nằm giữa cần trái và nút Lăn, không đè nút
      ctx.save(); ctx.translate(x, y);
      ctx.drawImage(bd, 0, 0, w, UI_DUOI.h * k);
      uiThanh(k, UI_DUOI.cap, 0, null, String(pl.lv));
      uiThanh(k, UI_DUOI.mau, pl.hp / pl.hpMax, ['#b23a30', '#d9675a'], Math.ceil(pl.hp) + ' / ' + pl.hpMax);
      uiThanh(k, UI_DUOI.kn, (pl.xp || 0) / (pl.xpMax || 1), ['#3f78b8', '#6aa0d8'], 'KN ' + Math.floor(100 * (pl.xp || 0) / (pl.xpMax || 1)) + '%');
      veOMenu(k);                                          // 8 icon chức năng trong 8 ô (chưa bấm được)
      ctx.restore();
    }
    veBuffHud();
    veThanhVe();
    veBanDoLon();
    if (pl.act === 'death') { ctx.font = 'bold 22px Tiny5, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#f3ead2'; ctx.fillText('Hồi sinh sau ' + Math.max(1, Math.ceil(HOI_SINH_S - pl.at)), W / 2, H * 0.3); if (phatKn > 0) { ctx.font = 'bold 16px Tiny5, sans-serif'; ctx.fillStyle = '#ff6a5a'; ctx.fillText('Mất ' + phatKn + ' KN', W / 2, H * 0.3 + 30); } }
    ctx.restore();
  }

  // mặt nạ bục trung tâm (14/12/2026): người dùng TÔ XANH phần đi được trên ảnh diem-nhan.png (sàn, cầu thang Nam, lối Bắc, 2 cánh Đông / Tây); phần còn lại của bục (vật vẽ) chặn.
  // Lưới 4 px ảnh gốc (384 x 256 ô), mã hoá theo đoạn "giá trị + số ô": 0 = ngoài bục (đi tự do), 1 = chặn, 2 = đi được trên bục. Chỉnh bục: tô lại ảnh rồi sinh lại chuỗi này.
  const PLAT_MASK = (() => {
    const m = new Uint8Array(384 * 256); let k = 0;
    for (const t of '0880,12,0156,12,0224,13,0154,13,0224,14,011,11,0128,11,012,13,0224,14,02,11,07,13,0127,12,07,11,02,14,0221,111,06,13,0127,13,05,112,0202,11,012,114,04,14,0127,14,03,114,012,11,0188,12,010,122,0128,122,010,12,0188,14,08,122,0128,123,07,14,0189,15,05,123,0129,123,03,17,0189,132,0130,132,0191,130,0132,131,0192,128,0134,129,0194,129,02,12,0123,11,02,130,0196,128,02,13,09,11,0100,11,010,12,03,127,0200,125,03,13,09,12,099,11,09,13,03,125,0203,123,04,14,08,12,098,13,08,13,04,123,0202,125,04,14,07,13,098,13,07,14,05,124,0200,124,05,14,07,14,097,13,07,14,05,125,0200,124,04,14,07,14,096,15,06,14,05,123,0186,12,015,122,05,15,06,14,094,11,01,15,06,15,05,121,015,13,0168,13,010,12,04,120,05,16,06,16,092,17,05,16,05,120,04,12,010,14,0166,14,010,12,04,120,05,16,05,17,093,16,05,16,05,120,04,12,011,14,0164,14,011,13,02,121,04,17,05,16,094,16,06,16,04,121,03,13,010,14,0163,15,011,13,01,122,01,12,01,17,04,16,096,16,05,19,01,122,01,14,010,15,0162,15,05,12,04,136,04,17,097,16,04,137,04,11,06,15,0160,16,05,12,04,136,03,18,097,17,03,136,04,12,06,15,0160,16,05,12,04,17,01,11,01,126,01,111,096,136,01,11,01,17,04,13,05,15,0160,16,04,14,03,18,02,139,093,138,03,17,04,13,05,16,0158,17,04,15,03,18,01,125,01,16,01,15,094,148,03,14,05,16,0158,17,05,15,02,141,01,15,095,15,01,140,03,15,04,17,0158,17,05,16,02,139,02,15,07,19,063,19,06,16,01,140,01,16,05,17,0158,18,04,17,01,146,06,110,063,110,05,146,01,17,05,18,0157,18,05,153,06,110,063,110,05,154,05,18,0157,19,04,155,04,110,063,110,04,154,05,19,0157,19,05,155,03,110,063,110,03,155,05,19,0152,11,04,110,05,167,063,167,05,110,04,11,0147,12,03,110,03,169,21,062,169,03,110,04,12,0145,13,04,110,01,169,22,062,170,01,110,04,13,0145,13,04,180,21,063,181,04,13,0145,14,03,180,21,062,182,04,14,0143,15,04,179,22,02,26,045,25,03,21,180,05,14,0143,15,04,179,22,02,27,043,27,01,22,180,04,15,0138,11,04,15,04,179,211,043,210,180,05,14,04,11,0133,12,03,15,05,178,232,01,231,179,05,15,04,12,0131,13,03,15,06,177,264,178,06,15,03,13,0131,13,03,15,03,180,265,180,03,15,03,13,0131,14,02,15,03,180,265,180,03,15,03,14,0129,15,02,15,02,181,265,180,04,14,03,14,0129,15,02,188,265,182,02,14,02,15,0121,12,07,14,02,188,265,183,01,14,03,14,07,11,0113,13,06,14,02,188,265,188,02,15,06,13,0112,113,02,188,265,11,21,186,02,17,01,15,0113,113,02,188,269,184,02,113,0114,113,01,188,270,183,01,113,0116,1101,270,197,0118,199,269,196,0119,1100,268,197,0119,111,01,188,267,187,01,110,0119,1100,267,199,0117,11,02,198,267,195,01,14,095,11,017,13,02,11,01,197,267,195,02,11,01,13,018,11,073,12,016,14,01,12,01,197,267,195,01,12,02,14,015,13,071,14,013,15,02,12,01,197,267,195,01,12,02,15,014,13,070,15,012,16,02,12,01,197,267,195,01,12,03,15,012,15,069,15,011,17,01,13,01,196,269,195,01,12,02,16,011,16,067,17,09,17,02,11,01,11,01,196,269,195,01,12,02,17,010,16,067,17,09,17,06,196,269,195,06,16,09,18,066,17,08,18,06,191,274,196,05,17,08,18,066,17,07,18,03,13,01,11,01,183,280,198,03,18,07,18,066,18,06,18,01,15,01,11,01,179,285,194,01,13,03,17,07,18,064,110,06,17,01,15,02,11,01,176,295,187,01,15,01,18,06,19,062,111,05,114,02,11,01,173,2101,184,02,113,05,111,061,111,05,113,02,175,2104,182,02,15,01,17,05,112,060,111,05,113,02,173,2107,181,02,114,04,111,061,111,04,113,02,172,2112,14,23,172,02,16,01,16,04,111,061,112,02,17,01,172,2129,171,01,16,01,17,03,111,061,187,2138,177,01,120,061,120,01,161,2146,174,01,118,01,11,060,111,01,19,01,158,2152,171,02,119,060,111,02,164,2158,178,01,111,060,110,01,162,2169,170,01,111,060,171,2176,177,060,169,2182,173,060,117,03,146,2188,150,02,117,061,11,01,162,2194,147,02,114,01,11,061,162,2197,164,061,160,2201,163,059,159,2204,162,059,158,2209,158,055,12,02,157,2212,160,050,159,2215,161,048,159,2217,11,21,159,047,159,2220,14,23,151,047,159,2236,142,047,144,2258,135,047,140,2263,134,047,137,2267,133,047,134,2270,133,047,131,2275,131,047,129,2279,129,047,127,2284,126,046,126,2289,123,046,124,2294,121,045,121,2300,118,045,118,2306,115,045,115,2311,113,046,112,2316,19,046,112,2320,17,044,112,2324,15,043,19,2329,13,043,15,2335,11,043,12,2339,043,2341,043,2341,043,2341,041,2346,036,2349,033,260,13,2290,031,257,18,2289,029,256,110,2291,026,250,11,22,114,2221,11,269,025,249,119,2221,114,21,15,250,024,248,121,25,13,2213,122,248,023,247,123,25,13,2213,123,247,11,023,245,125,23,14,2213,123,248,11,023,242,129,21,14,2213,125,246,022,243,135,2209,11,23,127,243,11,022,241,138,2206,13,23,128,242,11,021,240,141,2204,14,23,131,240,11,020,238,143,2203,16,22,133,239,021,236,144,2203,142,238,023,232,146,2202,144,236,025,230,147,2203,144,233,027,228,151,2193,12,26,146,231,027,226,156,2190,13,23,150,228,11,027,224,159,2188,160,225,11,027,223,160,2188,162,224,026,222,161,234,19,2114,12,231,164,221,11,025,221,162,230,115,2105,110,231,165,219,026,219,164,210,13,215,119,2100,119,215,13,27,166,218,026,217,165,211,13,213,122,298,122,212,14,28,166,217,11,025,213,169,211,13,24,11,26,125,296,123,212,14,29,167,215,11,025,25,12,24,171,210,14,23,12,25,127,294,125,211,15,28,168,214,11,024,182,211,14,23,12,24,128,292,128,26,11,23,15,28,170,23,11,28,12,022,183,210,14,24,12,24,128,293,127,25,12,23,16,25,187,021,183,210,15,22,13,25,127,293,127,25,112,24,187,021,183,210,15,22,14,24,127,294,126,25,114,21,188,020,184,29,112,24,128,293,126,24,1105,017,187,27,113,24,127,294,125,25,1106,015,188,27,113,24,127,294,125,25,1108,012,190,26,114,23,127,294,125,24,1110,010,193,23,114,24,126,294,125,25,1111,09,1110,25,125,295,124,25,1111,08,1111,26,122,292,11,25,122,26,1112,06,1112,26,122,292,11,26,121,25,1113,06,1112,27,121,24,12,285,12,26,121,25,1114,04,1114,27,120,24,12,285,12,26,121,25,1114,05,1113,27,120,24,13,284,13,25,121,23,1116,06,1112,26,121,24,14,282,14,26,120,23,1115,06,1113,26,120,25,15,281,15,25,1139,04,1114,26,120,25,15,280,16,24,1141,03,1115,22,122,25,17,279,17,22,1142,03,1140,23,18,278,1152,03,1152,276,1152,05,1151,275,1153,06,1152,265,1160,06,1155,262,1162,04,1161,257,1162,04,1161,257,1163,03,1161,257,1163,03,1161,257,1163,04,1160,257,1162,08,1158,256,1159,015,1154,257,1154,019,115,01,12,06,1130,258,1126,09,118,020,113,012,1128,258,1124,014,114,047,1127,258,1124,074,1128,257,1127,070,1130,257,1128,068,1131,257,1129,067,1131,257,1129,067,1131,257,1129,068,1130,257,1129,070,1128,258,1125,075,1126,258,1123,080,1123,258,1119,087,1120,258,1118,089,1118,259,1118,089,1118,259,1117,091,1117,259,1117,093,1115,259,1117,093,1114,261,1115,095,1113,261,1113,098,1112,261,1112,0102,1109,261,1108,0108,1107,261,1106,0111,1106,261,1108,0108,1107,262,1107,0108,1107,262,1107,0108,1107,262,1107,0109,1105,263,1105,0113,1103,263,1102,0118,1101,263,1102,0118,1101,263,1102,0118,1101,263,1101,0119,1101,263,1102,0119,1100,263,1101,0123,12,02,193,264,192,02,12,0132,192,264,191,0139,13,01,186,264,190,0149,181,264,181,0158,180,265,179,0160,180,265,179,0160,180,265,179,0161,179,265,178,0164,177,265,178,0165,176,265,177,0167,175,265,177,0167,175,265,176,0171,171,266,174,0175,13,01,165,266,172,0181,165,266,167,0190,12,02,157,266,167,0195,156,266,164,0201,153,266,160,0205,153,266,158,0206,154,266,159,0205,154,266,159,0204,155,266,159,0204,155,267,158,0205,154,267,157,0208,152,267,154,0216,147,267,149,0223,145,267,146,0228,143,267,146,0231,140,267,146,0230,140,268,146,0230,140,269,143,0231,141,269,135,03,12,0235,140,269,133,0244,15,02,131,270,132,0253,129,270,128,0257,129,270,128,0258,128,270,127,0261,126,21,12,02,18,044,13,02,12,01,12,24,124,0270,120,067,12,21,117,0278,117,071,117,0280,115,073,115,02444'.split(',')) { const v = +t[0], n = +t.slice(1); m.fill(v, k, k + n); k += n; }
    return m;
  })();
  let PLAT = null;
  const platCell = (ix, iy) => (ix < 0 || iy < 0 || ix >= 1536 || iy >= 1024) ? 0 : PLAT_MASK[(iy >> 2) * 384 + (ix >> 2)];
  function platBlocked(x, y) {
    if (!PLAT) return false;
    return platCell(Math.floor((x - PLAT.left) / PLAT.s + PLAT.ox), Math.floor((y - PLAT.top) / PLAT.s + PLAT.oy)) === 1;
  }

  // MẶT NẠ TẾ ĐÀN RỪNG RẬM (cùng khuôn `platBlocked`/`altar2Blocked`; sửa lỗi đi xuyên tế đàn rừng, 06/12/2026).
  // Toạ độ ảnh gốc 1536x1024 của map/rung-ram/tedan.png. Chặn: (1) thân cây + tán phía sau (elip F, phần iy < CAVE_Y), (2) cả dải rễ/đá phía trước (elip G) + 2 elip rìa trái/phải.
  // CHỪA: lối vào hang (hành lang x 703..931, từ iy >= CAVE_Y trở xuống: bước vào ~60 px rồi dừng, như cũ). Chỉnh: sửa ALT1_*.
  const ALT1_M = 21;                                          // nới viền theo bán kính chân (PL_R / TEDAN_SC, px ảnh)
  const ALT1_F = [777, 594, 709, 377], ALT1_G = [777, 846, 731, 149], CAVE_Y = 860, CAVE_X0 = 703, CAVE_X1 = 931;
  const ALT1_SIDE = [[149, 869, 114, 109], [1406, 880, 126, 114]];
  function altar1Blocked(x, y) {
    for (const a of TEDAN) {
      if (a.x === undefined) continue;
      const dx = x - a.x, dy = a.y + ALT_SINK - y;
      if (Math.abs(dx) > R5.tedan[2] * TEDAN_SC * 0.5 + 40 || dy < -40 || dy > R5.tedan[3] * TEDAN_SC + 40) continue;
      const ix = (a.tx < 0 ? -dx : dx) / TEDAN_SC + R5.tedan[2] / 2 + R5.tedan[0], iy = R5.tedan[3] - dy / TEDAN_SC + R5.tedan[1];
      if (ix > CAVE_X0 && ix < CAVE_X1 && iy >= CAVE_Y) continue;   // lối vào hang: đi được
      const e = (cx, cy, rx, ry) => ((ix - cx) / (rx + ALT1_M)) ** 2 + ((iy - cy) / (ry + ALT1_M)) ** 2 < 1;
      if (iy < CAVE_Y + ALT1_M && e(...ALT1_F)) return true;
      if (e(...ALT1_G)) return true;
      for (const q of ALT1_SIDE) if (e(...q)) return true;
    }
    return false;
  }
  // MẶT NẠ TẾ ĐÀN ĐẦM LẦY (làm theo cách `platBlocked` của bục quảng trường; sửa lỗi nhân vật đi xuyên tế đàn, 06/12/2026).
  // Toạ độ ảnh gốc 1536x1024 của map/dam-lay/tedan.png. Chặn: (1) vành đá + vạc, (2) dải phía sau (3 cột tô-tem, nấm to, cây cỏ) trong elip nền, (3) thân nấm nhỏ, tảng đá, sọ, xương sườn.
  // Chừa đi được: toàn bộ phần đất phía trước (lối tới bậc thềm trước vạc = chỗ `spawn`), vũng độc nhỏ. Chỉnh: sửa các số ALT2_E / ALT2_BACK.
  const ALT2_M = 22;                                          // nới viền theo bán kính chân người chơi (PL_R / TED2_SC, đơn vị px ảnh)
  const ALT2_BACK = { e: [768, 686, 743, 326], yMax: 509 };   // elip nền + chỉ chặn phần iy < yMax (phía sau vành đá)
  const ALT2_E = [[760, 606, 375, 200],                                   // vành đá + vạc độc (cả bậc thềm sát vành)
    [135, 571, 57, 34], [1360, 623, 63, 34], [291, 789, 57, 25],          // thân 3 cây nấm ở rìa
    [560, 840, 78, 40], [1326, 720, 57, 25],                              // tảng đá lớn trước trái, khối đá phải
    [343, 686, 143, 43], [1154, 743, 120, 43]];                           // sọ thú, xương sườn
  function altar2Blocked(x, y) {
    for (const a of TEDAN2) {
      if (a.x === undefined) continue;
      const dx = x - a.x, dy = a.y + ALT_SINK - y;
      if (Math.abs(dx) > R7.tedan[2] * TED2_SC * 0.5 + 40 || dy < -40 || dy > R7.tedan[3] * TED2_SC + 40) continue;
      const ix = (a.tx < 0 ? -dx : dx) / TED2_SC + R7.tedan[2] / 2 + R7.tedan[0], iy = R7.tedan[3] - dy / TED2_SC + R7.tedan[1];
      const e = (cx, cy, rx, ry) => ((ix - cx) / (rx + ALT2_M)) ** 2 + ((iy - cy) / (ry + ALT2_M)) ** 2 < 1;
      if (iy < ALT2_BACK.yMax + ALT2_M && e(...ALT2_BACK.e)) return true;
      for (const q of ALT2_E) if (e(...q)) return true;
    }
    return false;
  }
  // MẶT NẠ TẾ ĐÀN SA MẠC (07/12/2026, cùng cách `altar2Blocked`). Toạ độ ảnh gốc 1536x1024 của map/sa-mac/tedan.png.
  // Chặn: (1) sọ + sừng + khối đá phía sau, (2) xương sườn khổng lồ, (3) 5 bia chữ, khối đá, xương rồng ở rìa và phía trước.
  // Chừa đi được: bậc thang phía Nam + sàn lát đá + vòng ma pháp (chỗ boss), đất cát phía trước, xương nằm dẹt.
  const ALT3_M = 22;                                          // nới viền theo bán kính chân người chơi (PL_R / TED3_SC, đơn vị px ảnh)
  const ALT3_BACK = [[520, 300, 400, 220, 460],               // [tâm x, tâm y, nửa rộng, nửa cao, yMax]: sọ + sừng trái + khối đá sau (chỉ phần iy < yMax)
    [1130, 300, 340, 215, 480]];                              // xương sườn khổng lồ phía sau bên phải
  const ALT3_E = [[457, 515, 62, 62], [880, 440, 52, 58], [1228, 600, 72, 85], [1085, 735, 68, 80], [412, 665, 68, 90],   // 5 bia chữ (cả bệ)
    [235, 590, 150, 110], [110, 505, 55, 100], [290, 780, 48, 62], [280, 880, 58, 42], [475, 925, 72, 58],                 // khối đá đỏ lớn bên trái, xương rồng, đá trái trước
    [490, 757, 55, 48], [955, 770, 58, 45],                                                                                // 2 khối đá hai bên bậc thang
    [1362, 825, 48, 62], [1405, 745, 68, 62], [1177, 735, 40, 66], [1355, 650, 55, 42], [1462, 540, 75, 80]];             // bên phải: xương rồng, đá đỏ
  function altar3Blocked(x, y) {
    for (const a of TEDAN3) {
      if (a.x === undefined) continue;
      const dx = x - a.x, dy = a.y + ALT_SINK - y;
      if (Math.abs(dx) > R9.tedan[2] * TED3_SC * 0.5 + 40 || dy < -40 || dy > R9.tedan[3] * TED3_SC + 40) continue;
      const ix = (a.tx < 0 ? -dx : dx) / TED3_SC + R9.tedan[2] / 2 + R9.tedan[0], iy = R9.tedan[3] - dy / TED3_SC + R9.tedan[1];
      const e = (cx, cy, rx, ry) => ((ix - cx) / (rx + ALT3_M)) ** 2 + ((iy - cy) / (ry + ALT3_M)) ** 2 < 1;
      for (const b of ALT3_BACK) if (iy < b[4] + ALT3_M && e(b[0], b[1], b[2], b[3])) return true;
      for (const q of ALT3_E) if (e(...q)) return true;
    }
    return false;
  }
  // MẶT NẠ TẾ ĐÀN NÚI TUYẾT (07/12/2026, cùng cách `altar3Blocked`). Toạ độ ảnh gốc 1536x1024 của map/nui-tuyet/tedan.png.
  // Chặn: (1) khối pha lê băng khổng lồ phía sau + hai bên (chỉ phần iy < yMax), (2) 9 bia đá khắc ký tự, (3) khối đá + cụm pha lê ở rìa và phía trước.
  // Chừa đi được: bậc thang phía Nam + sàn lát đá + bông tuyết phát sáng (chỗ boss), nền tuyết phía trước.
  const ALT4_M = 22;                                          // nới viền theo bán kính chân người chơi (PL_R / TED4_SC, đơn vị px ảnh)
  const ALT4_BACK = [[800, 300, 470, 260, 470],               // [tâm x, tâm y, nửa rộng, nửa cao, yMax]: pha lê lớn giữa + hai bên phía sau
    [330, 430, 150, 200, 560], [1270, 420, 200, 230, 610]];   // pha lê trái, pha lê phải
  const ALT4_E = [[520, 440, 70, 85], [1075, 440, 70, 85], [390, 640, 60, 85], [1230, 650, 60, 90], [540, 775, 58, 70], [990, 765, 58, 70], [470, 710, 38, 50], [1150, 700, 35, 50],   // bia đá
    [685, 790, 30, 50], [925, 785, 30, 50],                                                                                                                                      // 2 khối đá hai bên bậc thang
    [150, 575, 90, 75], [120, 660, 70, 50], [240, 775, 100, 80], [310, 885, 100, 60], [170, 745, 50, 70], [420, 830, 80, 80],                                                   // bên trái: đá, pha lê
    [1450, 590, 65, 75], [1350, 700, 70, 60], [1150, 820, 100, 80], [1285, 880, 60, 50], [1470, 670, 40, 40],                                                                    // bên phải: đá, pha lê
    [620, 880, 60, 60], [1035, 895, 70, 70], [640, 800, 35, 40]];                                                                                                                // cụm pha lê phía trước
  function altar4Blocked(x, y) {
    for (const a of TEDAN4) {
      if (a.x === undefined) continue;
      const dx = x - a.x, dy = a.y + ALT_SINK - y;
      if (Math.abs(dx) > R11.tedan[2] * TED4_SC * 0.5 + 40 || dy < -40 || dy > R11.tedan[3] * TED4_SC + 40) continue;
      const ix = (a.tx < 0 ? -dx : dx) / TED4_SC + R11.tedan[2] / 2 + R11.tedan[0], iy = R11.tedan[3] - dy / TED4_SC + R11.tedan[1];
      const e = (cx, cy, rx, ry) => ((ix - cx) / (rx + ALT4_M)) ** 2 + ((iy - cy) / (ry + ALT4_M)) ** 2 < 1;
      for (const b of ALT4_BACK) if (iy < b[4] + ALT4_M && e(b[0], b[1], b[2], b[3])) return true;
      for (const q of ALT4_E) if (e(...q)) return true;
    }
    return false;
  }
  // MẶT NẠ TẾ ĐÀN NÚI LỬA (07/12/2026, cùng cách `altar4Blocked`). Toạ độ ảnh gốc 1536x1024 của map/nui-lua/tedan.png.
  // Chặn: (1) 3 bia đá khổng lồ có sừng + đá nhọn phía sau (chỉ phần iy < yMax) và 2 đám đá nhọn hai rìa, (2) 2 chậu lửa, bia nhỏ, sọ thú, đống đá ở rìa và phía trước.
  // Chừa đi được: bậc thang phía Nam + sàn lát đá có vòng ma pháp (chỗ boss), nền phía trước.
  const ALT5_M = 22;                                          // nới viền theo bán kính chân người chơi (PL_R / TED5_SC, đơn vị px ảnh)
  const ALT5_BACK = [[785, 217, 175, 210, 470],               // [tâm x, tâm y, nửa rộng, nửa cao, yMax]: bia giữa
    [335, 335, 230, 215, 540], [1210, 335, 250, 220, 560],    // cột + đá trái, cột + đá phải
    [115, 585, 70, 110, 700], [1425, 600, 70, 110, 700]];     // đá nhọn hai rìa
  const ALT5_E = [[291, 617, 95, 105], [1269, 605, 95, 105],  // 2 chậu lửa (đế đá)
    [480, 789, 72, 100], [1097, 789, 72, 100],                // 2 bia trước
    [480, 457, 48, 62], [1086, 491, 52, 62], [389, 520, 42, 50], [1177, 520, 42, 50],   // bia nhỏ sau sàn
    [314, 823, 62, 58], [1314, 812, 62, 58], [1143, 909, 52, 42],                       // sọ thú
    [114, 789, 90, 75], [229, 880, 100, 60], [343, 949, 115, 58], [514, 962, 72, 48], [1006, 971, 72, 48],   // đống đá trái + hai bên bậc thang
    [1429, 735, 85, 85], [1257, 971, 100, 55], [1470, 640, 50, 70], [70, 700, 55, 70], [180, 700, 60, 70]];  // đống đá phải
  function altar5Blocked(x, y) {
    for (const a of TEDAN5) {
      if (a.x === undefined) continue;
      const dx = x - a.x, dy = a.y + ALT_SINK - y;
      if (Math.abs(dx) > R13.tedan[2] * TED5_SC * 0.5 + 40 || dy < -40 || dy > R13.tedan[3] * TED5_SC + 40) continue;
      const ix = (a.tx < 0 ? -dx : dx) / TED5_SC + R13.tedan[2] / 2 + R13.tedan[0], iy = R13.tedan[3] - dy / TED5_SC + R13.tedan[1];
      const e = (cx, cy, rx, ry) => ((ix - cx) / (rx + ALT5_M)) ** 2 + ((iy - cy) / (ry + ALT5_M)) ** 2 < 1;
      for (const b of ALT5_BACK) if (iy < b[4] + ALT5_M && e(b[0], b[1], b[2], b[3])) return true;
      for (const q of ALT5_E) if (e(...q)) return true;
    }
    return false;
  }
  const GATE_OPEN = GATE + 1.45 - 1.0;                        // nửa bề ngang chỗ qua được ở mỗi cửa (ô)
  // Lưới không gian cho chân vật (rừng có hàng nghìn vật, quét hết SOL mỗi lần kiểm tra sẽ chậm): ô 128 px, mỗi chân vật nằm trong mọi ô nó phủ (đã nới PL_R)
  let solGrid = null; const SG = 128, NOSOL = [];
  function buildSolGrid() {
    solGrid = new Map();
    for (const o of SOL) {
      const e = o.k === 'e', x0 = o.x - o.hw - PL_R, x1 = o.x + o.hw + PL_R, y0 = e ? o.cy - o.d / 2 - 5 : o.y - o.d - 5, y1 = e ? o.cy + o.d / 2 + 5 : o.y + 5;
      for (let cx = Math.floor(x0 / SG); cx <= Math.floor(x1 / SG); cx++) for (let cy = Math.floor(y0 / SG); cy <= Math.floor(y1 / SG); cy++) {
        const k = cx * 100003 + cy; let a = solGrid.get(k); if (!a) solGrid.set(k, a = []); a.push(o);
      }
    }
  }
  // ===== BỆ DỊCH CHUYỂN: toạ độ px, va chạm, dịch chuyển (11/12/2026) =====
  // Va chạm: chặn vành đá / bụi cây ở 4 góc quanh bệ (hình elip ngoài), CHỪA vòng tròn giữa + 4 cầu thang (đi vào từ hướng nào cũng được). Bệ vẽ như nền (z cực thấp) nên nhân vật luôn đứng trên bệ.
  const GATE_COL = ['70,230,70', '170,230,40', '255,190,40', '90,170,255', '255,110,30'], GATE_TEN = ['rung-ram', 'dam-lay', 'sa-mac', 'nui-tuyet', 'nui-lua'];
  const TIA_SC = 0.44, TIA_ANCH = 0.86;                         // tia sáng: tỉ lệ vẽ, vị trí (v) của vòng chân tia trong ảnh tia-<vung>.png
  for (const g of GATES) {
    const [w, h] = PAD_SZ[g.j]; g.w = w * PAD_SC; g.h = h * PAD_SC; g.x = mid + g.gx * TILE; g.y = mid + g.gy * TILE;     // (x, y) = tâm vòng tròn giữa bệ
    g.tx = g.x; g.ty = g.y; g.rx = 0.15 * g.w; g.ry = 0.11 * g.h;                                                         // vùng kích hoạt (elip quanh tâm)
    const dist = g.ax ? 0.33 * g.w : 0.31 * g.h; g.px = g.x + g.ax * dist; g.py = g.y + g.ay * dist;                   // chỗ xuất hiện: trên cầu thang quay ra xa sông
  }
  const PAD_ARM = 0.11;                                           // nửa bề rộng cầu thang (so với bề ngang / cao ảnh)
  function gateBlocked(x, y) {
    for (const g of GATES) {
      const dx = x - g.x, dy = y - g.y;
      if (Math.abs(dx) > g.w * 0.5 || Math.abs(dy) > g.h * 0.5) continue;
      const u = dx / g.w, v = dy / g.h;                         // lệch so với tâm vòng tròn, tính theo bề ngang / cao ảnh
      if (((u / 0.47) ** 2 + (v / 0.42) ** 2) > 1) continue;    // ngoài elip vành đá: không chặn
      if (((u / 0.31) ** 2 + (v / 0.25) ** 2) <= 1) continue;   // vòng tròn giữa (kể cả vành): đi được
      const pu = PL_R / g.w, pv = PL_R / g.h;
      if (Math.abs(u) <= PAD_ARM + pu * 0.5 || Math.abs(v) <= PAD_ARM * 0.82 + pv * 0.5) continue;   // 4 cầu thang
      return true;                                              // 4 góc chéo: vành đá, bụi cây, đá
    }
    return false;
  }
  const tele = { on: false, t: 0, g: null, cd: 0 }, TELE_OUT = 0.28, TELE_IN = 0.34;
  function updateGates(dt) {                                  // đứng vào vòng tròn giữa: tia sáng vút lên + loá -> sang bệ đối diện (xuất hiện trên cầu thang) -> sáng dần; thú đang đuổi bỏ cuộc
    tele.cd = Math.max(0, tele.cd - dt);
    for (const g of GATES) if (g.boost > 0) g.boost = Math.max(0, g.boost - dt * 0.9);
    if (tele.on) {
      const prev = tele.t; tele.t += dt; tele.g.boost = 1;
      if (prev < TELE_OUT && tele.t >= TELE_OUT) {
        const d = tele.g.to; pl.x = d.px; pl.y = d.py; rigPX = pl.x; rigPY = pl.y; cam.x = pl.x; cam.y = pl.y - 30; clampCam(); d.boost = 1;
        if (window.THU && THU.boDuoi) THU.boDuoi(); spawnAura(pl.x, pl.y);
      }
      if (tele.t >= TELE_OUT + TELE_IN) { tele.on = false; tele.cd = 0.8; }
      return;
    }
    if (tele.cd > 0 || pl.act === 'death') return;
    for (const g of GATES) {
      const dx = (pl.x - g.tx) / g.rx, dy = (pl.y - g.ty) / g.ry; if (dx * dx + dy * dy >= 1) continue;
      const ly = g.side === 0 && window.KHOACONG ? KHOACONG.khoa(g.j) : '';           // cổng khóa (khoacong.js): chỉ chặn chiều đi RA, báo lý do mỗi 2,5 giây
      if (ly) { const now = performance.now(); if (!g.baoT || now - g.baoT > 2500) { g.baoT = now; chuNoi(pl.x, pl.y - 104, ly, '#ffb347', true); } break; }
      tele.on = true; tele.t = 0; tele.g = g; g.boost = 1; break;
    }
  }
  function drawTele() {                                       // chuyển cảnh ngắn: loá màu vùng của bệ
    if (!tele.on) return;
    const p = tele.t < TELE_OUT ? tele.t / TELE_OUT : 1 - (tele.t - TELE_OUT) / TELE_IN, a = Math.max(0, Math.min(1, p)), c = GATE_COL[tele.g.kind - 1];
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    const gr = ctx.createRadialGradient(canvas.width / 2, canvas.height / 2, 0, canvas.width / 2, canvas.height / 2, Math.hypot(canvas.width, canvas.height) / 2);
    gr.addColorStop(0, 'rgba(255,255,255,' + (a * 0.95).toFixed(3) + ')'); gr.addColorStop(1, 'rgba(' + c + ',' + a.toFixed(3) + ')');
    ctx.fillStyle = gr; ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
  let altarOff = false;                                                    // true: bỏ mặt nạ 20 tế đàn (chỉ dùng trong blockedBoss)
  function blocked(x, y, vatChi) {                                         // vatChi = true: chỉ tính VẬT CẢN (tường, cổng, bục, tế đàn, nhà / đá / cây, NPC), bỏ sông / biển / dung nham (đạn bay qua được)
    if (x < 40 || y < 40 || x > WORLD - 40 || y > WORLD - 40) return true;
    const tx = (x - mid) / TILE, ty = (y - mid) / TILE, wt = 0.55;         // wt: nửa dày tường (ô)
    if (Math.abs(tx) < HALF + wt && Math.abs(ty) < HALF + wt) {
      if (Math.abs(Math.abs(ty) - HALF) < wt && Math.abs(tx) > GATE_OPEN) return true;  // tường Bắc/Nam
      if (Math.abs(Math.abs(tx) - HALF) < wt && Math.abs(ty) > GATE_OPEN) return true;  // tường Đông/Tây
    }
    if (gateBlocked(x, y)) return true;                                    // 8-40 cổng dịch chuyển: mặt nạ phủ kín, chỉ vào bằng bậc thang
    if (platBlocked(x, y)) return true;                                    // bục trung tâm: chỉ đi được bãi cát + cầu thang
    if (!altarOff) {                                                       // boss (thu.js) đi XUYÊN tế đàn để không kẹt; người chơi vẫn bị chặn
  if (altar1Blocked(x, y)) return true;                                  // 4 tế đàn rừng rậm: mặt nạ phủ kín gốc cây, chừa lối vào hang
  if (altar3Blocked(x, y)) return true;                                  // 4 tế đàn sa mạc: mặt nạ phủ kín
  if (altar4Blocked(x, y)) return true;                                  // 4 tế đàn núi tuyết: mặt nạ phủ kín
  if (altar5Blocked(x, y)) return true;                                  // 4 tế đàn núi lửa: mặt nạ phủ kín
  if (altar2Blocked(x, y)) return true;                                  // 4 tế đàn đầm lầy: mặt nạ phủ kín (không đi xuyên được)
    }
    if (!solGrid) buildSolGrid();
    const nearSol = solGrid.get(Math.floor(x / SG) * 100003 + Math.floor(y / SG)) || NOSOL;
    for (const o of nearSol) {                                                 // chân các vật (nhà, sạp, thùng, đá...)
      if (o.off) continue;                                                  // chân cây đã chặt (nhat.js): đi xuyên được tới khi mọc lại
      if (o.k === 'e') { const dx = (x - o.x) / (o.hw + PL_R), dy = (y - o.cy) / (o.d / 2 + 5); if (dx * dx + dy * dy < 1) return true; }
      else if (Math.abs(x - o.x) < o.hw + PL_R && y > o.y - o.d - 5 && y < o.y + 5) return true;
    }
    if (!vatChi) {
      const dr = Math.hypot(tx, ty), sr0 = shoreR(tx, ty);
      if (dr > sr0 - 0.7) {
        if (dr < sr0 + RIVER_W + 0.7) return true;                 // dải sông: chỉ qua ở bến cạn (đường đất)
        else {
          const f2 = shoreR2(tx, ty);
          if (dr > f2 - 0.7) {
            if (dr < f2 + RIVER_W + 0.7) return true;                   // dải sông rừng / đầm lầy: chỉ qua ở bến cạn
            else if (dr > shoreR3(tx, ty) - 0.7) {                                                            // dải sông đầm lầy / sa mạc, sa mạc
              if (dr < shoreR3(tx, ty) + RIVER_W + 0.7) return true;    // chỉ qua ở bến cạn
              else if (dr > shoreR4(tx, ty) - 0.7) {                                                          // bờ ngoài sa mạc: dải sông sa mạc / núi tuyết, núi tuyết
                if (dr < shoreR4(tx, ty) + RIVER_W + 0.7) return true;  // dải sông: chỉ qua ở bến cạn (băng)
                else if (dr > shoreR5(tx, ty) - 0.7) {                                                        // bờ ngoài núi tuyết: dải sông núi tuyết / núi lửa, núi lửa
                  if (dr < shoreR5(tx, ty) + RIVER_W + 0.7) return true;  // dải sông: chỉ qua ở bến cạn (đá đen)
                  else if (dr > shoreR6(tx, ty) - 0.7) return true;                                           // ngoài bờ núi lửa (biển)
                  else if (lavaBlocked(tx, ty)) return true;                                                  // hồ dung nham
                }
              }
            }
            else if (poolQ(tx, ty) < 0.78 && !onDock(x, y)) return true;                                       // vũng độc (hồ nước đục lội được, xem inWater)
          }
        }
      }
    }                                          // ngoài bờ đồng cỏ (biển)
    for (const b of BLOCK) { const dx = x - b[0], dy = y - b[1], r = b[2] + PL_R; if (dx * dx + dy * dy < r * r) return true; }
    return false;
  }
  // ---- AO HỒ LỘI ĐƯỢC (10/12/2026): ao đồng cỏ, ốc đảo, hồ đầm lầy. Sông ranh giới, biển, vũng độc, dung nham VẪN CHẶN ----
  const NUOC_NGUOI = 0.5;      // phần tốc của người khi lội; cưỡi thú vẫn cộng đủ % của thú: 0,5 + toc
  function inWater(x, y) {
    const tx = (x - mid) / TILE, ty = (y - mid) / TILE;
    return pondQ(tx, ty) < 0.9 || oasisQ(tx, ty) < 0.9 || (swWet(tx, ty) && !onDock(x, y));
  }
  function tryMove(dx, dy) {                                  // đi từng đoạn ngắn (lăn nhanh không xuyên tường), thử từng trục để trượt dọc vật cản
    const n = Math.max(1, Math.ceil(Math.hypot(dx, dy) / 10)), sx = dx / n, sy = dy / n;
    const bk = pl.mountE > 0 && !mountBlocked(pl.x, pl.y) ? mountBlocked : blocked;   // cưỡi thú to: chặn rộng hơn người; đang kẹt sẵn thì dùng chặn thường để thoát ra
    for (let i = 0; i < n; i++) {
      if (!bk(pl.x + sx, pl.y)) pl.x += sx;
      if (!bk(pl.x, pl.y + sy)) pl.y += sy;
    }
  }
  function mountBlocked(x, y) {                               // A3: thú to hơn người: kiểm thêm điểm hai bên (đầu/đuôi) + trước/sau; pl.mountE = nửa rộng thêm so với chân người
    const e = pl.mountE;
    return blocked(x, y) || blocked(x + e, y) || blocked(x - e, y) || blocked(x, y - e * 0.4) || blocked(x, y + e * 0.4);
  }
  function dirInput() {                                       // hướng đang đẩy cần/phím (độ dài <= 1)
    let vx = stick.dx, vy = stick.dy;
    if (keys.has('a') || keys.has('arrowleft')) vx -= 1;
    if (keys.has('d') || keys.has('arrowright')) vx += 1;
    if (keys.has('w') || keys.has('arrowup')) vy -= 1;
    if (keys.has('s') || keys.has('arrowdown')) vy += 1;
    const l = Math.hypot(vx, vy); if (l > 1) { vx /= l; vy /= l; }
    return { vx, vy, l: Math.min(1, l) };
  }

  // --- Hành động ---
  const atkHeld = new Set();                                  // ngón đang đè nút Đánh: đè là tự đánh liên tục (10/12/2026); phím J / Space giữ cũng vậy
  const btnHeld = new Map(), btnFlash = { atk: 0, roll: 0, guard: 0, hurt: 0, die: 0, sex: 0, sk0: 0, sk1: 0, sk2: 0, sk3: 0 };  // btnHeld: pointerId của ngón đang giữ nút Đỡ
  const guardHeld = () => !pl.mount && pl.khCd <= 0 && !(rig && rig.hai && rig.hai()) && (btnHeld.size > 0 || keys.has('l'));   // đang cưỡi: khoá Đỡ (A2)
  function setDir(vx, vy) {                                   // hướng nhìn: 0 xuống, 1 chéo 3/4 (đi ngang và chéo xuống), 2 lên; có vùng trễ để không giật ở ranh giới
    const ax = Math.abs(vx), ay = Math.abs(vy);
    if (ax + ay < 0.01) return;
    const t = Math.atan2(vy, ax) * 180 / Math.PI;             // -90 = thẳng lên, 0 = ngang, 90 = thẳng xuống
    const down = pl.dir === 0 ? 62 : 70, up = pl.dir === 2 ? -28 : -36;
    pl.dir = t > down ? 0 : t < up ? 2 : 1;
  }
  function startAct(name) {
    if (dongBang()) return;
    const inp = dirInput(); pl.act = name; pl.at = 0; pl.buf = null;
    if (name === 'roll' && window.NHIEMVU) NHIEMVU.bao('nom', 'Lăn');                    // nhiệm vụ hình nộm
    if (name === 'roll') {                                    // lăn theo hướng cần; không đẩy cần thì lăn LÙI (giữ mặt, quay ngược chiều)
      if (inp.l > 0.2) { pl.rx = inp.vx / inp.l; pl.ry = inp.vy / inp.l; pl.rback = false; if (Math.abs(pl.rx) > 0.2) pl.face = pl.rx > 0 ? 1 : -1; setDir(pl.rx, pl.ry); }
      else { pl.rx = -pl.face; pl.ry = 0; pl.rback = true; }
      pl.rollCd = pl.rollTot = ROLL_CD * (db.uot > 0 ? UOT_LAN : 1);
      for (let i = -1; i <= 1; i++) puff(pl.x - pl.rx * 8, pl.y + 1 - pl.ry * 8 + i * 4, 38, 0.4, -pl.rx * 70 + i * pl.ry * 40, -pl.ry * 70 - i * pl.rx * 40);  // đạp đất lấy đà
    } else if (name === 'atk1' || name === 'atk2') {          // đánh theo hướng cần, không đẩy cần thì đánh theo hướng đang quay
      if (window.THU && THU.khoaMucTieu) THU.khoaMucTieu(pl.x, pl.y, nhamR());              // bấm Đánh: chọn lại + KHÓA con gần nhất ngay (không chờ nhịp chọn)
      const mtd = window.THU && THU.nhamLai ? THU.nhamLai(pl.x, pl.y, nhamR(), chamP() * ATK_T, vanToc()) : null;   // có mục tiêu (mũi tên đỏ) trong tầm thì đánh thẳng vào chỗ nó SẼ đứng lúc đòn chạm
      if (mtd) { pl.ax = mtd.ax; pl.ay = mtd.ay; if (Math.abs(pl.ax) > 0.2) pl.face = pl.ax > 0 ? 1 : -1; setDir(pl.ax, pl.ay); }
      else if (inp.l > 0.2) { pl.ax = inp.vx / inp.l; pl.ay = inp.vy / inp.l; if (Math.abs(pl.ax) > 0.2) pl.face = pl.ax > 0 ? 1 : -1; setDir(pl.ax, pl.ay); }
      else { pl.ax = pl.dir === 1 ? pl.face : 0; pl.ay = pl.dir === 0 ? 1 : pl.dir === 2 ? -1 : 0; }
      pl.lunge = inp.l > 0.2;                                   // đứng yên bấm đánh thì không trượt, chỉ lao khi đang đẩy cần
    }
  }
  function endAct() {
    const was = pl.act; pl.act = null; pl.at = 0;
    if (was === 'atk1' || was === 'atk2') { pl.lastAtk = was; pl.comboT = 0.3; }   // 0,3s để nối đòn 2
  }
  function pressAttack() {
    if (pl.cv && !pl.mount && pl.act !== 'death' && pl.act !== 'hurt') NHAT.huy();   // đang nhặt / chặt (đánh giả): bấm Đánh = ngắt việc, đánh thật
    const a = pl.act;
    if (a === 'death' || a === 'hurt' || pl.mount) return;       // đang cưỡi: khoá Đánh (A2)
    if (a === 'roll' || a === 'atk1' || a === 'atk2') { pl.buf = 'atk'; pl.bufT = BUF_T; return; }   // đang bận: nhớ lệnh
    if (vkLoai() === 'boomerang' && boomChuaVe()) return;           // Boomerang chưa về thì chưa ném lại
    startAct(pl.comboT > 0 && pl.lastAtk === 'atk1' ? 'atk2' : 'atk1');
  }
  function pressRoll() {
    if (pl.act === 'death' || pl.act === 'hurt' || pl.mount) return;   // đang cưỡi: khoá Lăn (A2)
    if (tlMoc() >= 2) { chuNoi(pl.x, pl.y - 104, 'Quá mệt, không lăn được', '#ffb347', true); return; }
    if (pl.rollCd > 0) { if (pl.rollCd <= BUF_T) { pl.buf = 'roll'; pl.bufT = BUF_T; } return; }       // còn hồi: chỉ nhớ lệnh nếu sắp hết
    startAct('roll');                                         // lăn cắt được đòn đánh/đỡ
  }
  function hurtPlayer() { if (pl.act === 'death' || pl.invuln || (pl.sk && pl.sk.w === 'no' && pl.sk.i === 3)) return; pl.noKnock = false; pl.act = 'hurt'; pl.at = 0; pl.buf = null; }   // chưa có kẻ địch: thử bằng phím H
  addEventListener('keydown', e => {
    if (e.repeat) return;
    const k = e.key.toLowerCase();
    if (k === ' ') e.preventDefault();
    if (k === 'j' || k === ' ') pressAttack();
    else if (k === 'k' || k === 'shift') pressRoll();
    else if (k === 'b') pressVe();                            // phím B = Biến về (như LoL)
  });

  // ===== Bụi chân (assets/hieu-ung/bui-chay.png: 4 khung ngang, nền hồng) =====
  const DUST_CX = [246, 763, 1290, 1802], DUST_Y = 225, DUST_W = 360, DUST_H = 295, DUST_RED = 0.25; // khung cắt (px ảnh gốc), tỉ lệ thu sẵn
  const dust = [];
  let dustImg = null;
  function buildDust(img) {                                   // tách nền, khử đốm hồng sót, thu nhỏ sẵn cho mịn
    const k = keyOut(img, MUTE.vat, false), g = k.getContext('2d');
    const id = g.getImageData(0, 0, k.width, k.height), p = id.data;
    for (let i = 0; i < p.length; i += 4) if (Math.min(p[i], p[i + 2]) - p[i + 1] > 12) p[i + 3] = 0;
    g.putImageData(id, 0, 0);
    const o = document.createElement('canvas'); o.width = Math.round(k.width * DUST_RED); o.height = Math.round(k.height * DUST_RED);
    const og = o.getContext('2d'); og.imageSmoothingQuality = 'high'; og.drawImage(k, 0, 0, o.width, o.height);
    return o;
  }
  // x, y: chỗ chạm đất; size: bề ngang đám bụi to nhất (px thế giới); vx, vy: trôi
  function puff(x, y, size, life, vx = 0, vy = 0) {
    dust.push({ x: x + (Math.random() - 0.5) * 5, y: y + (Math.random() - 0.5) * 3, size: size * (0.85 + Math.random() * 0.3), life, age: 0, vx, vy, flip: Math.random() < 0.5 });
    if (dust.length > 60) dust.shift();
  }
  function updateDust(dt) {
    for (let i = dust.length - 1; i >= 0; i--) {
      const d = dust[i];
      d.age += dt; d.x += d.vx * dt; d.y += d.vy * dt; d.vx *= 1 - 4 * dt; d.vy *= 1 - 4 * dt;
      if (d.age >= d.life) dust.splice(i, 1);
    }
  }
  function drawDust() {
    if (!dustImg) return;
    for (const d of dust) {
      const t = d.age / d.life, f = Math.min(3, Math.floor(t * 4)), sc = d.size / 285;     // 285: bề ngang đám bụi to nhất trong ảnh
      const w = DUST_W * sc, h = DUST_H * sc, r = DUST_RED;
      ctx.save(); ctx.translate(d.x, d.y); if (d.flip) ctx.scale(-1, 1);
      ctx.globalAlpha = 0.95 * (1 - t * t * 0.7);
      ctx.drawImage(dustImg, (DUST_CX[f] - DUST_W / 2) * r, DUST_Y * r, DUST_W * r, DUST_H * r, -w / 2, -h * 0.88, w, h);
      ctx.restore();
    }
    ctx.globalAlpha = 1;
  }
  // ===== VFX quảng trường (map/quang-truong/vfx.png, nền hồng): hàng 1 lửa, 2 khói, 3 hào quang spawn, 4 bồ câu; mỗi hàng 6 khung =====
  // Khung [x, y, rộng, cao] đo bằng tách vùng liền nhau; neo = giữa đáy khung.
  const FXB = {
    fire: [[88, 80, 119, 168], [324, 84, 127, 164], [559, 55, 155, 195], [805, 26, 173, 225], [1067, 40, 160, 211], [1330, 82, 129, 167]],
    smoke: [[98, 353, 95, 133], [331, 331, 119, 144], [578, 302, 124, 200], [823, 283, 137, 222], [1076, 301, 150, 196], [1320, 298, 140, 192]],
    glow: [[48, 616, 174, 110], [301, 559, 175, 164], [549, 543, 177, 182], [798, 533, 188, 195], [1057, 557, 179, 170], [1316, 565, 171, 155]],
    dove: [[58, 823, 150, 134], [307, 834, 154, 104], [558, 782, 179, 171], [810, 754, 174, 199], [1062, 807, 202, 132], [1320, 810, 174, 121]]
  };   // dove: 0 đứng, 1 cúi mổ/đáp, 2 vỗ cánh giữa, 3 cánh giương cao, 4 cánh hạ, 5 lượn
  const GLOW_RING = 33;            // tâm vòng sáng nằm cách đáy khung hào quang 33 px (ảnh gốc)
  const choAnh = () => { const c = document.createElement('canvas'); c.width = c.height = 1; c.chua = true; return c; };
  let fxSheet = null, fxGlow = null, glowSpr = null, fxT = 0;
  // Chỗ phát hiệu ứng trên từng vật, tính theo tỉ lệ khung vật (ox, oy từ góc trên trái), r = cỡ hiệu ứng so với tỉ lệ vật
  // fire: lửa; smoke: khói (dy = lệch dọc theo px/tỉ lệ vật, rise = độ bốc lên px/tỉ lệ vật, life = giây mỗi cụm khói)
  const EMIT = new Map([
    [R1.duoc1, [{ k: 'fire', ox: 0.496, oy: 0.14, r: 0.78 }, { k: 'smoke', ox: 0.496, oy: 0, dy: -85, r: 0.5, rise: 230, life: 3.4 }]],
    [R1.duoc2, [{ k: 'fire', ox: 0.48, oy: 0.14, r: 0.78 }, { k: 'smoke', ox: 0.48, oy: 0, dy: -85, r: 0.5, rise: 230, life: 3.4 }]],
    [R15.chauLua, [{ k: 'fire', ox: 0.526, oy: 0.32, r: 0.8 }]],   // chậu lửa quảng trường: đã xoá ngọn lửa vẽ sẵn trong ảnh, lửa động đặt giữa lòng chậu
    [R1.lua, [{ k: 'fire', ox: 0.495, oy: 0.405, r: 1.45 }, { k: 'smoke', ox: 0.495, oy: 0.405, dy: -285, r: 1.1, rise: 380, life: 3.2 }]],
    [R2.lo1, [{ k: 'smoke', ox: 0.509, oy: 0.05, r: 0.42, rise: 150, life: 3.8 }, { k: 'fire', ox: 0.52, oy: 0.77, r: 0.23 }]],
    [R2.lo2, [{ k: 'smoke', ox: 0.586, oy: 0.04, r: 0.42, rise: 150, life: 3.8 }, { k: 'fire', ox: 0.59, oy: 0.77, r: 0.23 }]],
    [R2.leu, [{ k: 'smoke', ox: 0.504, oy: 0.15, r: 0.30, rise: 110, life: 4.2 }]]
  ]);
  const fxObjs = [];                                          // vật hiệu ứng, nhập vào objs để xếp theo y cùng các vật khác
  const SMOKE_Z = 5e8;                                        // khói luôn nằm trên mọi vật (nhưng dưới bồ câu đang bay)
  function addFire(x, y, s, z) {
    fxObjs.push({ fx: { k: 'fire', x, y, s, ph: hash(Math.round(x), Math.round(y)) }, x, y, z, w: 200 * s + 60, h: 240 * s + 20 });
  }
  function addSmoke(x, y, s, rise, life) {
    fxObjs.push({ fx: { k: 'smoke', x, y, s, rise, life, ph: hash(Math.round(x) + 7, Math.round(y) + 3) }, x, y, z: SMOKE_Z, w: 260 * s + 80, h: rise + 230 * s + 20 });
  }
  function addEmitters(r, x, y, sc, flip) {                   // x, y = chân vật
    const em = EMIT.get(r); if (!em) return;
    const w = r[2] * sc, h = r[3] * sc, top = y - h;
    for (const e of em) {
      const ex = x + (flip ? -(e.ox - 0.5) : (e.ox - 0.5)) * w, ey = top + e.oy * h + (e.dy || 0) * sc;
      if (e.k === 'fire') addFire(ex, ey, e.r * sc, y + 3); else addSmoke(ex, ey, e.r * sc, e.rise * sc, e.life);
      if (r === R2.lo1) fxObjs[fxObjs.length - 1].fx.lo = TRAM_CHE.find(t => (t.npc === 'Thợ rèn' || t.npc === 'Đầu bếp') && Math.hypot(t.x - x, t.y - y) < 4) || {};   // lò: chỉ cháy khi trạm đó đang nung (t.chay)
    }
  }
  function buildFx(img) {
    fxSheet = keyOut(img, [0.95, 0.99], false);               // lửa, khói, bồ câu: tách nền hồng như các vật khác
    // hào quang là ÁNH SÁNG cộng lên nền hồng: lấy độ sáng từ kênh xanh lục (nền hồng có xanh lục ~8), tô vàng ấm, vẽ chế độ cộng
    const c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
    const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0);
    const id = g.getImageData(0, 0, c.width, c.height), p = id.data;
    for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) {
      const i = (y * c.width + x) * 4;
      if (y < 525 || y > 740) { p[i + 3] = 0; continue; }
      const a = Math.min(1, Math.max(0, (p[i + 1] - 20) / 210));
      p[i] = 255; p[i + 1] = 185 + 70 * a; p[i + 2] = 55 + 150 * a * a; p[i + 3] = Math.round(255 * Math.pow(a, 0.85));
    }
    g.putImageData(id, 0, 0); fxGlow = c;
    glowSpr = document.createElement('canvas'); glowSpr.width = glowSpr.height = 128;                 // quầng sáng dưới lửa
    const gg = glowSpr.getContext('2d'), gr = gg.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, 'rgba(255,170,70,0.65)'); gr.addColorStop(0.45, 'rgba(255,120,40,0.25)'); gr.addColorStop(1, 'rgba(255,100,30,0)');
    gg.fillStyle = gr; gg.fillRect(0, 0, 128, 128);
  }
  function drawFx(e) {
    if (e.lo && !e.lo.chay) return;
    const t = fxT;
    if (e.k === 'circ') {                                      // vòng ma pháp tế đàn sa mạc: quầng sáng đỏ vàng nhấp nháy + tàn lửa bay lên (ánh sáng cộng)
      const pu = 0.5 + 0.5 * Math.sin(t * 1.7 + e.ph * 6);
      ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.14 + 0.10 * pu;
      ctx.drawImage(glowSpr, e.x - e.rx * 1.7, e.y - e.ry * 1.9, e.rx * 3.4, e.ry * 3.8);
      for (let i = 0; i < 8; i++) {
        const u = t / 2.8 + e.ph + i / 8, cyc = Math.floor(u), tt = u - cyc, hs = hash(cyc * 8 + i, e.sd);
        const an = hash(cyc * 8 + i, e.sd + 1) * 6.283, rr = Math.sqrt(hash(cyc * 8 + i, e.sd + 2));
        const px = e.x + Math.cos(an) * rr * e.rx * 0.9 + Math.sin(tt * 6 + hs * 9) * 5, py = e.y + Math.sin(an) * rr * e.ry * 0.9 - tt * 70, sz = hs > 0.7 ? 3 : 2;
        ctx.globalAlpha = Math.sin(Math.PI * tt) * 0.9; ctx.fillStyle = hs > 0.5 ? 'rgb(255,190,80)' : 'rgb(255,120,50)';
        ctx.fillRect(px - sz / 2, py - sz / 2, sz, sz);
      }
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1; return;
    }
    if (e.k === 'lcirc') {                                     // vòng ma pháp tế đàn núi lửa: quầng sáng cam nhấp nháy + tàn lửa bay lên (ánh sáng cộng)
      const pu = 0.5 + 0.5 * Math.sin(t * 1.6 + e.ph * 6);
      ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.16 + 0.12 * pu;
      ctx.drawImage(glowSpr, e.x - e.rx * 1.7, e.y - e.ry * 1.9, e.rx * 3.4, e.ry * 3.8);
      for (let i = 0; i < 7; i++) {
        const u = t / 2.6 + e.ph + i / 7, cyc = Math.floor(u), tt = u - cyc, hs = hash(cyc * 7 + i, e.sd + 5);
        const an = hash(cyc * 7 + i, e.sd + 6) * 6.283, rr = Math.sqrt(hash(cyc * 7 + i, e.sd + 7));
        const px = e.x + Math.cos(an) * rr * e.rx * 0.9 + Math.sin(tt * 6 + hs * 9) * 5, py = e.y + Math.sin(an) * rr * e.ry * 0.9 - tt * 75, sz = hs > 0.7 ? 3 : 2;
        ctx.globalAlpha = Math.sin(Math.PI * tt) * 0.9; ctx.fillStyle = hs > 0.5 ? 'rgb(255,200,90)' : 'rgb(255,110,40)';
        ctx.fillRect(px - sz / 2, py - sz / 2, sz, sz);
      }
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1; return;
    }
    if (e.k === 'lglow') {                                     // quầng sáng tĩnh: chậu lửa nhấp nháy nhanh, pha lê / núi lửa nhỏ nhịp thở chậm (ánh sáng cộng)
      const fl = e.fire ? 0.5 + 0.5 * Math.sin(t * 9 + e.ph * 17) * Math.sin(t * 5.3 + e.ph * 7) : 0.5 + 0.5 * Math.sin(t * 1.3 + e.ph * 6);
      ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = e.a * (0.55 + 0.45 * fl);
      ctx.drawImage(glowSpr, e.x - e.r, e.y - e.r, e.r * 2, e.r * 2);
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1; return;
    }
    if (e.k === 'tele') {                                      // tia sáng vùng trên bệ dịch chuyển: ẨN bình thường, chỉ hiện khi có người vào bệ (g.boost = 1 lúc bước vào / lúc xuất hiện, tắt dần) (ánh sáng cộng)
      const g = e.g;
      { const sd = g.sd || (g.sd = g.j * 13 + g.k * 5 + g.side * 3 + 1), rgb = GATE_COL[g.kind - 1], rx = g.w * 0.26, ry = g.h * 0.17, gi = 1 - Math.min(1, g.boost * 1.5);   // HẠT LẤP LÁNH quanh vòng xoáy lúc bình thường (9 hạt bay lên rồi tắt, màu vùng); lúc tia sáng bùng thì mờ đi
        ctx.globalCompositeOperation = 'lighter';
        for (let i = 0; i < 9; i++) {
          const u = t / (2.2 + hash(i, sd) * 1.6) + hash(i, sd + 1), cyc = Math.floor(u), tt = u - cyc, an = hash(cyc * 9 + i, sd + 2) * 6.283, rr = Math.sqrt(hash(cyc * 9 + i, sd + 3));
          const px = g.x + Math.cos(an) * rr * rx, py = g.y + Math.sin(an) * rr * ry - tt * g.h * 0.3, s = 2.5 + hash(cyc * 9 + i, sd + 4) * 3;
          const al = Math.sin(Math.PI * tt) * (0.65 + 0.35 * Math.sin(t * 7 + i * 2.1)) * gi; if (al < 0.03) continue;
          ctx.fillStyle = 'rgba(' + rgb + ',' + al.toFixed(2) + ')'; ctx.fillRect(px - s, py - s * 0.2, s * 2, s * 0.4); ctx.fillRect(px - s * 0.2, py - s, s * 0.4, s * 2);
          ctx.fillStyle = 'rgba(255,255,255,' + al.toFixed(2) + ')'; ctx.fillRect(px - s * 0.3, py - s * 0.3, s * 0.6, s * 0.6);
        }
        ctx.globalCompositeOperation = 'source-over'; }
      if (g.side === 0 && window.KHOACONG && KHOACONG.khoa(g.j)) {                  // cổng đang khóa: tối vòng xoáy + ổ khóa nut-o-khoa.png (quy tắc ổ khóa)
        ctx.save(); ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.beginPath(); ctx.ellipse(g.x, g.y, g.rx * 1.9, g.ry * 1.9, 0, 0, Math.PI * 2); ctx.fill();
        const lk = UI['nut-o-khoa'], c = g.w * 0.22; if (lk) ctx.drawImage(lk, g.x - c / 2, g.y - c * 0.62, c, c); ctx.restore();
      }
      if (g.boost <= 0.01) return;
      const fl = 0.5 + 0.5 * Math.sin(t * 9 + g.gx * 0.7), a = Math.min(1, g.boost * 1.15) * (0.9 + 0.1 * fl), k = 1 + 0.12 * g.boost, tw = e.tw * k, th = e.th * k;
      ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a;
      ctx.drawImage(e.tia, g.x - tw / 2, g.y - th * TIA_ANCH, tw, th);
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1; return;
    }
    if (e.k === 'icirc') {                                     // sàn bông tuyết tế đàn núi tuyết: quầng sáng xanh băng nhấp nháy + tia lấp lánh + hạt tuyết bay lên (ánh sáng cộng)
      const pu = 0.5 + 0.5 * Math.sin(t * 1.5 + e.ph * 6);
      ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.20 + 0.12 * pu;
      ctx.drawImage(icGlow, e.x - e.rx * 1.7, e.y - e.ry * 1.9, e.rx * 3.4, e.ry * 3.8);
      for (let i = 0; i < 5; i++) {
        const u = t / 1.9 + e.ph + i / 5, cyc = Math.floor(u), tt = u - cyc, hs = hash(cyc * 5 + i, e.sd);
        const an = hash(cyc * 5 + i, e.sd + 1) * 6.283, rr = Math.sqrt(hash(cyc * 5 + i, e.sd + 2));
        const f = SN.sp[Math.min(5, Math.floor(tt * 6))], s = 0.16 + 0.12 * hs;
        ctx.globalAlpha = 0.9; ctx.drawImage(snSheet, f[0], f[1], f[2], f[3], e.x + Math.cos(an) * rr * e.rx * 0.85 - f[2] * s / 2, e.y + Math.sin(an) * rr * e.ry * 0.85 - tt * 12 - f[3] * s / 2, f[2] * s, f[3] * s);
      }
      for (let i = 0; i < 7; i++) {
        const u = t / 3.2 + e.ph + i / 7, cyc = Math.floor(u), tt = u - cyc, hs = hash(cyc * 7 + i, e.sd + 5);
        const an = hash(cyc * 7 + i, e.sd + 6) * 6.283, rr = Math.sqrt(hash(cyc * 7 + i, e.sd + 7));
        const px = e.x + Math.cos(an) * rr * e.rx * 0.9 + Math.sin(tt * 5 + hs * 9) * 4, py = e.y + Math.sin(an) * rr * e.ry * 0.9 - tt * 60, sz = hs > 0.6 ? 3 : 2;
        ctx.globalAlpha = Math.sin(Math.PI * tt) * 0.9; ctx.fillStyle = hs > 0.4 ? 'rgb(215,240,255)' : 'rgb(150,210,255)'; ctx.fillRect(px - sz / 2, py - sz / 2, sz, sz);
      }
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1; return;
    }
    if (e.k === 'mote') {                                      // bào tử xanh xoáy ở cửa hang tế đàn (ánh sáng cộng)
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 2; i++) {
        const f = RJ.mote[(Math.floor(t * 6 + e.ph * 6) + i * 3) % 6], s = e.s * (i ? 0.62 : 1);
        ctx.globalAlpha = (i ? 0.55 : 0.8) * (0.8 + 0.2 * Math.sin(t * 2.3 + e.ph * 9 + i));
        ctx.drawImage(rjGlow, f[0], f[1], f[2], f[3], e.x - f[2] * s / 2, e.y - f[3] * s / 2 - i * 14 * e.s, f[2] * s, f[3] * s);
      }
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1; return;
    }
    if (e.k === 'eyes') {                                      // bụi rình: ngủ lâu, thỉnh thoảng lóe mắt đỏ
      const f = RJ.eyes[EYE_SEQ[Math.floor(((t / 7 + e.ph) % 1) * EYE_SEQ.length)]], s = e.s;
      ctx.fillStyle = 'rgba(15,20,10,0.22)'; ctx.beginPath(); ctx.ellipse(e.x, e.y - 2, f[2] * s * 0.42, f[2] * s * 0.09, 0, 0, Math.PI * 2); ctx.fill();
      ctx.drawImage(rjSheet, f[0], f[1], f[2], f[3], e.x - f[2] * s / 2, e.y - f[3] * s, f[2] * s, f[3] * s);
      return;
    }
    if (e.k === 'swp') {                                       // bong bóng nổi lên + khí độc bốc ra: vũng độc / vạc tế đàn đầm lầy
      for (let sl = 0; sl < e.n; sl++) {
        const u = t / 3.4 + e.ph + sl / e.n, cyc = Math.floor(u), tt = u - cyc, hs = hash(cyc * 7 + sl, e.sd), kd = e.kind === 2 ? (sl & 1) : e.kind;
        const bx = e.x + (hash(cyc * 7 + sl, e.sd + 1) - 0.5) * 2 * e.rx, by = e.y + (hash(cyc * 7 + sl, e.sd + 2) - 0.5) * 2 * e.ry;
        let fr;
        if (kd === 0) { if (tt < 0.72) fr = Math.min(3, Math.floor(tt / 0.72 * 4)); else if (tt < 0.82) fr = 4; else if (tt < 0.92) fr = 5; else continue; }
        else { if (tt < 0.6) fr = Math.min(2, Math.floor(tt / 0.6 * 3)); else if (tt < 0.72) fr = 3; else if (tt < 0.86) fr = 4; else continue; }
        const f = (kd ? SV.gb : SV.pb)[fr], s = e.s * (0.8 + hs * 0.4);
        ctx.globalAlpha = Math.min(1, tt / 0.08) * (kd && fr === 4 ? 0.6 : 1);
        ctx.drawImage(svSheet, f[0], f[1], f[2], f[3], bx - f[2] * s / 2, by - f[3] * s / 2, f[2] * s, f[3] * s);
      }
      if (e.gas) for (let g = 0; g < 2; g++) {
        const u = t / 5.5 + e.ph * 1.7 + g * 0.5, tt = u - Math.floor(u), f = SV.gas[Math.min(5, Math.floor(tt * 6))], s = SV_GAS * e.gs * (0.7 + tt * 0.5);
        ctx.globalAlpha = 0.5 * Math.sin(Math.PI * tt);
        ctx.drawImage(svSheet, f[0], f[1], f[2], f[3], e.x + Math.sin(u * 5 + e.ph * 9) * 8 - f[2] * s / 2, e.y - 10 - tt * 80 * e.gs - f[3] * s / 2, f[2] * s, f[3] * s);
      }
      ctx.globalAlpha = 1; return;
    }
    if (e.k === 'fire') {
      const f = FXB.fire[Math.floor(t * 11 + e.ph * 6) % 6], fl = 0.8 + 0.2 * Math.sin(t * 9 + e.ph * 20) * Math.sin(t * 5.3 + e.ph * 7), s = e.s * (1 + 0.07 * Math.sin(t * 13 + e.ph * 19) + 0.04 * Math.sin(t * 7.1 + e.ph * 5)), R = e.s * 420;   // bập bùng: đổi khung nhanh hơn + to nhỏ + lắc nhịp
      ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.2 * fl;
      ctx.drawImage(glowSpr, e.x - R, e.y - R * 0.45, R * 2, R * 0.9);
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
      ctx.drawImage(fxSheet, f[0], f[1], f[2], f[3], e.x - f[2] * s / 2, e.y - f[3] * s, f[2] * s, f[3] * s);
      return;
    }
    // khói: 3 cụm lệch pha, mỗi cụm đi từ khung 1 -> 6 (đặc -> tan), bốc lên, trôi nhẹ sang phải, to dần, mờ ở hai đầu
    for (let i = 0; i < 3; i++) {
      const a = (t / e.life + i / 3 + e.ph) % 1, f = FXB.smoke[Math.min(5, Math.floor(a * 6))], sc = e.s * (0.55 + a * 0.9);
      const x = e.x + Math.sin(a * 5 + e.ph * 9 + i) * 7 * e.s * 3 * a + a * 26 * e.s * 3, y = e.y - a * e.rise;
      ctx.globalAlpha = Math.min(1, a * 6) * Math.pow(1 - a, 0.8) * 0.85;
      ctx.drawImage(fxSheet, f[0], f[1], f[2], f[3], x - f[2] * sc / 2, y - f[3] * sc, f[2] * sc, f[3] * sc);
    }
    ctx.globalAlpha = 1;
  }

  // --- Hào quang khi nhân vật xuất hiện (vào game; sau này người chơi khác vào online cũng gọi spawnAura) ---
  const auras = [];
  const AURA_T = 1.8, AURA_S = 0.5;
  function spawnAura(x, y, s = AURA_S) { auras.push({ x, y, s, age: 0 }); }
  function drawAura(a) {
    const p = a.age / AURA_T, f = FXB.glow[Math.min(5, Math.floor(p * 6))], s = a.s;
    ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = Math.min(1, a.age / 0.15) * (p > 0.8 ? 1 - (p - 0.8) / 0.2 : 1) * 0.95;
    ctx.drawImage(fxGlow, f[0], f[1], f[2], f[3], a.x - f[2] * s / 2, a.y + GLOW_RING * s - f[3] * s, f[2] * s, f[3] * s);
    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
  }

  // --- Bồ câu: lâu lâu bay xuống đậu trong quảng trường, nhảy vài bước (mổ đất), rồi bay đi; mỗi lần ~7-8 giây ---
  const DOVE_S = 0.25, DOVE_IN = 1.6, DOVE_OUT = 1.7, DOVE_FLEE = 80;
  const dove = { on: false, wait: 8, air: false };            // wait: giây chờ tới lần ghé kế tiếp
  const inPlaza = () => Math.abs(pl.x - mid) < HALF * TILE - 160 && Math.abs(pl.y - mid) < HALF * TILE - 160;
  function doveSteps() {
    const s = [{ k: 'land', d: 0.15 }, { k: 'wait', d: 0.5 }], n = 4 + Math.floor(Math.random() * 2);
    for (let i = 0; i < n; i++) { s.push({ k: 'hop', d: 0.3 }); if (Math.random() < 0.5) s.push({ k: 'peck', d: 0.45 }); else if (Math.random() < 0.4) s.push({ k: 'wait', d: 0.35 }); }
    s.push({ k: 'wait', d: 0.4 }); return s;
  }
  function startDove() {                                      // chọn chỗ đáp trong màn hình, trong quảng trường, không vướng vật cản, cách người chơi xa chút
    const vw = W / cam.zoom, vh = H / cam.zoom;
    for (let k = 0; k < 40; k++) {
      const x = cam.x + (Math.random() - 0.5) * vw * 0.55, y = cam.y + (Math.random() - 0.5) * vh * 0.5 + 20;
      if (Math.abs(x - mid) > HALF * TILE - 140 || Math.abs(y - mid) > HALF * TILE - 140) continue;
      if (blocked(x, y) || blocked(x + 24, y) || blocked(x - 24, y) || Math.hypot(x - pl.x, y - pl.y) < 110) continue;
      if (PLAT) { const ix = (x - PLAT.left) / PLAT.s + PLAT.ox, iy = (y - PLAT.top) / PLAT.s + PLAT.oy; if (platCell(Math.floor(ix), Math.floor(iy)) !== 0) continue; }   // không đáp lên bục/cầu thang
      const side = Math.random() < 0.5 ? -1 : 1;
      Object.assign(dove, { on: true, ph: 'in', t: 0, lx: x, ly: y, sx: x + side * (vw * 0.6 + 80), sy: y - 80 - Math.random() * 60, gx: 0, gy: 0, h: 230, air: true, face: -side, steps: doveSteps(), si: 0, st: 0, bob: Math.random() * 6 });
      dove.gx = dove.sx; dove.gy = dove.sy;
      return true;
    }
    return false;
  }
  function startDoveOut() {
    const vw = W / cam.zoom, dir = dove.gx > pl.x ? 1 : -1;
    Object.assign(dove, { ph: 'out', t: 0, sx: dove.gx, sy: dove.gy, ox: dir * (vw * 0.65 + 80), face: dir, h0: 0 });
  }
  function updateDove(dt) {
    if (!dove.on) { dove.wait -= dt; if (dove.wait <= 0) { if (inPlaza() && startDove()) return; dove.wait = 3; } return; }
    dove.t += dt;
    if (dove.ph === 'in') {
      const p = Math.min(1, dove.t / DOVE_IN), e = 1 - (1 - p) * (1 - p);
      dove.gx = dove.sx + (dove.lx - dove.sx) * e; dove.gy = dove.sy + (dove.ly - dove.sy) * e; dove.h = 230 * Math.pow(1 - p, 1.6) + Math.sin(dove.t * 7 + dove.bob) * 3 * (1 - p);
      if (p >= 1) { dove.ph = 'ground'; dove.t = 0; dove.h = 0; dove.air = false; dove.gx = dove.lx; dove.gy = dove.ly; dove.si = 0; dove.st = 0; }
    } else if (dove.ph === 'ground') {
      if (Math.hypot(dove.gx - pl.x, dove.gy - pl.y) < DOVE_FLEE) { startDoveOut(); return; }       // người chơi lại gần: bay đi
      const s = dove.steps[dove.si];
      if (!s) { startDoveOut(); return; }
      if (dove.st === 0 && s.k === 'hop') {                   // chọn bước nhảy ngắn (thường theo ngang), tránh chỗ bị chặn
        dove.hx0 = dove.gx; dove.hy0 = dove.gy; dove.hx1 = dove.gx; dove.hy1 = dove.gy;
        for (let k = 0; k < 6; k++) {
          const sg = (Math.random() < 0.5 ? -1 : 1) * (k % 2 ? -1 : 1), nx = dove.gx + sg * (14 + Math.random() * 12), ny = dove.gy + (Math.random() - 0.5) * 10;
          if (!blocked(nx, ny)) { dove.hx1 = nx; dove.hy1 = ny; dove.face = sg; break; }
        }
      }
      dove.st += dt;
      if (s.k === 'hop') { const p = Math.min(1, dove.st / s.d); dove.gx = dove.hx0 + (dove.hx1 - dove.hx0) * p; dove.gy = dove.hy0 + (dove.hy1 - dove.hy0) * p; dove.h = Math.sin(p * Math.PI) * 9; }
      else dove.h = 0;
      if (dove.st >= s.d) { dove.si++; dove.st = 0; dove.h = 0; }
    } else {                                                  // 'out'
      const p = Math.min(1, dove.t / DOVE_OUT);
      dove.air = true; dove.gx = dove.sx + dove.ox * p * p; dove.gy = dove.sy - 90 * p; dove.h = 260 * Math.pow(p, 1.4) + 8 * Math.sin(Math.min(1, p * 4) * Math.PI / 2);
      if (p >= 1) { dove.on = false; dove.air = false; dove.wait = 18 + Math.random() * 18; }
    }
  }
  function drawDove() {
    const d = dove, flying = d.ph !== 'ground' || d.h > 12;
    let fi = 0;
    if (d.ph === 'ground') { const s = d.steps[d.si]; fi = s && (s.k === 'peck' || s.k === 'land') ? 1 : 0; }
    else if (d.ph === 'in' && d.t / DOVE_IN > 0.86) fi = 3;
    else fi = [3, 2, 4, 2][Math.floor(d.t * 12) % 4];
    const f = FXB.dove[fi], w = f[2] * DOVE_S, h = f[3] * DOVE_S, up = Math.min(1, d.h / 260);
    ctx.fillStyle = 'rgba(25,22,12,' + (0.2 * (1 - up * 0.6)).toFixed(3) + ')';
    ctx.beginPath(); ctx.ellipse(d.gx, d.gy - 1, 11 * (1 - up * 0.4), 3.5 * (1 - up * 0.3), 0, 0, Math.PI * 2); ctx.fill();
    ctx.save(); ctx.translate(d.gx, d.gy - d.h);
    if (d.face < 0) ctx.scale(-1, 1);                         // ảnh gốc nhìn sang phải
    ctx.drawImage(fxSheet, f[0], f[1], f[2], f[3], -w / 2, -h, w, h);
    ctx.restore();
    return flying;
  }
  function updateFx(dt) {
    for (let i = auras.length - 1; i >= 0; i--) { auras[i].age += dt; if (auras[i].age >= AURA_T) auras.splice(i, 1); }
    updateDove(dt); updateMeadow(dt); updateJungle(dt); updateSwamp(dt); updateDesert(dt); updateSnowFx(dt); updateLavaFx(dt);
  }

  // ===== VFX rừng rậm (map/rung-ram/vfx.png, nền hồng): hàng 1 đom đóm (6 khung chớp sáng), 2 lá rụng, 3 bào tử xanh xoáy, 4 bụi mắt đỏ =====
  // Đom đóm + lá rụng chỉ chạy khi người chơi ở trong rừng; bào tử xanh luôn xoáy ở cửa hang 4 tế đàn; bụi mắt đỏ rải trong rừng (EYEB).
  const RJ = {
    ff:   [[101, 129, 71, 66]],                                                                                                          // thân đom đóm (khung 0, chưa sáng)
    ffg:  [[102, 130, 69, 64], [330, 130, 89, 94], [566, 74, 144, 168], [788, 43, 197, 219], [1072, 77, 133, 163], [1350, 129, 74, 83]],   // 6 khung quầng sáng (chỉ lấy độ sáng)
    leaf: [[98, 324, 105, 92], [330, 345, 130, 64], [601, 335, 103, 95], [835, 354, 120, 83], [1102, 354, 111, 70], [1326, 384, 146, 56]],
    mote: [[10, 480, 236, 240], [266, 480, 236, 240], [522, 480, 236, 240], [778, 480, 236, 240], [1034, 480, 236, 240], [1290, 480, 236, 240]],   // bào tử xanh (chỉ lấy độ sáng)
    eyes: [[31, 760, 212, 155], [285, 764, 211, 151], [537, 761, 210, 154], [789, 761, 212, 153], [1042, 763, 211, 152], [1296, 769, 209, 145]]
  };
  // ===== VFX đầm lầy (map/dam-lay/vfx.png, nền hồng, 6 khung/hàng; khung đo bằng tách vùng 06/12/2026, CHƯA xem trong game) =====
  // Hàng 0 bong bóng tím (0-3 phình to, 4 nổ, 5 giọt bắn), hàng 1 bong bóng xanh (0-2 phình, 3 nổ, 4-5 khí), hàng 2 chuồn chuồn (0,5 cánh dang, 1-2 cánh vỗ mờ, 3-4 nhìn ngang đang lao), hàng 3 khí độc xanh (6 khung bốc lên rồi tan).
  // Bong bóng + khí độc: luôn chạy ở 26 vũng độc + vạc 4 tế đàn (fx 'swp' trong drawFx). Chuồn chuồn: chỉ khi người chơi trong đầm lầy (updateSwamp), vẽ trên mọi vật.
  const SV = {
    pb:  [[112, 131, 41, 40], [308, 114, 87, 75], [501, 108, 162, 97], [733, 53, 236, 184], [1018, 59, 244, 157], [1321, 71, 170, 146]],
    gb:  [[99, 345, 65, 63], [287, 320, 127, 107], [504, 304, 192, 137], [751, 281, 238, 192], [1064, 278, 161, 206], [1304, 280, 195, 204]],
    df:  [[27, 570, 200, 114], [275, 532, 189, 142], [512, 573, 192, 111], [757, 529, 215, 144], [1033, 557, 199, 115], [1307, 569, 202, 107]],
    gas: [[58, 768, 124, 173], [271, 772, 213, 166], [519, 756, 229, 193], [790, 763, 222, 184], [1061, 766, 194, 183], [1320, 777, 167, 170]]
  };
  const SV_BUB = 0.30, SV_GAS = 0.30, DF_S = 0.28;
  let svSheet = choAnh();
  const sfx = []; let sfxT = 0;
  function buildSv(img) { svSheet = keyOut(img, [0.95, 0.99], false); }
  const inSwampZone = () => Math.hypot(pl.x - mid, pl.y - mid) > (R_FOREST + 1) * TILE;
  function updateSwamp(dt) {
    const inS = inSwampZone(), vw = W / cam.zoom, vh = H / cam.zoom;
    for (let i = sfx.length - 1; i >= 0; i--) {
      const e = sfx[i]; e.age += dt; e.t -= dt;
      if (!inS) e.out = true;
      if (!e.out && (Math.abs(e.x - cam.x) > vw * 0.95 + 160 || Math.abs(e.y - cam.y) > vh * 0.95 + 160)) e.out = true;
      if (e.st === 'dash') {                                       // lao nhanh tới chỗ khác rồi đứng lơ lửng
        const dx = e.tx - e.x, dy = e.ty - e.y, d = Math.hypot(dx, dy);
        if (d < 8 || e.t <= 0) { e.st = 'hover'; e.t = 0.7 + Math.random() * 1.4; }
        else { const m = Math.min(150 * dt, d); e.x += dx / d * m; e.y += dy / d * m * 0.8; if (Math.abs(dx) > 4) e.face = dx > 0 ? 1 : -1; }
      } else {
        e.hy = Math.sin(e.age * 3 + e.ph * 6) * 4;
        if (e.t <= 0) {
          const a = Math.random() * 6.28, r = 60 + Math.random() * 120;
          e.tx = e.x + Math.cos(a) * r; e.ty = e.y + Math.sin(a) * r * 0.6;
          if (Math.abs(e.tx - cam.x) > vw * 0.55 || Math.abs(e.ty - cam.y) > vh * 0.55) { e.tx = cam.x + (Math.random() - 0.5) * vw * 0.8; e.ty = cam.y + (Math.random() - 0.5) * vh * 0.8; }
          e.st = 'dash'; e.t = 3;
        }
      }
      e.a = Math.min(1, Math.max(0, e.a + (e.out ? -1.6 : 1.6) * dt));
      if (e.out && e.a <= 0) sfx.splice(i, 1);
    }
    sfxT -= dt;
    if (!inS || sfxT > 0) return;
    sfxT = 0.7;
    if (sfx.reduce((m, e) => m + (e.out ? 0 : 1), 0) >= 5) return;
    for (let k = 0; k < 20; k++) {
      const x = cam.x + (Math.random() - 0.5) * vw * 1.2, y = cam.y + (Math.random() - 0.5) * vh * 1.2, d = Math.hypot(x - mid, y - mid) / TILE;
      if (d < R_FOREST + 3 || d > R_SWAMP - 3) continue;
      sfx.push({ k: 'df', x, y, tx: x, ty: y, h0: 35 + Math.random() * 45, hy: 0, st: 'hover', t: Math.random() * 1.2, age: 0, a: 0, out: false, ph: Math.random(), face: 1 });
      return;
    }
  }
  function drawSfx(e) {
    const dash = e.st === 'dash', f = SV.df[dash ? 3 + (Math.floor(e.age * 16) % 2) : [1, 2, 1, 0][Math.floor(e.age * 14) % 4]], s = DF_S;
    ctx.globalAlpha = e.a * 0.2; ctx.fillStyle = 'rgb(15,20,10)'; ctx.beginPath(); ctx.ellipse(e.x, e.y, 14, 4, 0, 0, Math.PI * 2); ctx.fill();   // bóng nhỏ dưới đất
    ctx.globalAlpha = e.a; ctx.save(); ctx.translate(e.x, e.y - e.h0 - e.hy); if (dash && e.face < 0) ctx.scale(-1, 1);
    ctx.drawImage(svSheet, f[0], f[1], f[2], f[3], -f[2] * s / 2, -f[3] * s / 2, f[2] * s, f[3] * s); ctx.restore(); ctx.globalAlpha = 1;
  }
  // ===== VFX sa mạc (map/sa-mac/vfx.png, nền hồng, 6 khung/hàng; khung đo bằng tách vùng 07/12/2026, CHƯA xem trong game) =====
  // Hàng 0 cỏ lăn (6 khung xoay), hàng 1 lốc cát (0 vòng cát hình thành, 1-4 xoáy to dần, 5 tan), hàng 2 bụi cát bay (6 khung: cụm bụi -> vệt gió -> tan), hàng 3 bọ cạp (6 khung bò, nhìn sang phải).
  // Chỉ chạy khi người chơi ở sa mạc (r > R_SWAMP + 1): cỏ lăn lăn theo gió (trái sang phải) và nảy trên cát (chạm đất thì tung bụi nhỏ), lốc cát thỉnh thoảng nổi lên rồi tan, bụi cát bay ngang màn hình, bọ cạp bò rồi chạy khi người lại gần.
  // Vòng ma pháp 4 tế đàn luôn có quầng sáng đỏ vàng nhấp nháy + tàn lửa bay lên (fx 'circ' trong drawFx, gắn ở `a.circle` của TEDAN3).
  const DS = {
    tw: [[56, 66, 155, 142], [308, 65, 158, 143], [556, 63, 182, 145], [823, 55, 156, 158], [1063, 63, 176, 153], [1322, 60, 178, 156]],
    wh: [[49, 376, 174, 89], [305, 327, 164, 145], [559, 292, 167, 182], [808, 269, 190, 213], [1075, 292, 167, 182], [1323, 335, 170, 139]],
    du: [[36, 590, 187, 77], [259, 588, 218, 81], [514, 577, 221, 95], [771, 560, 239, 112], [1059, 577, 194, 91], [1315, 579, 184, 87]],
    sc: [[44, 758, 178, 150], [295, 758, 185, 146], [542, 766, 198, 144], [822, 766, 190, 144], [1058, 762, 210, 148], [1321, 758, 178, 150]]
  };
  const TW_S = 0.30, WH_S = 0.55, DU_S = 0.42, SC_S = 0.24, DS_WIND = [1, 0.16], SC_FLEE = 170;
  let dsSheet = choAnh();
  const dfx = []; const dsT = { tw: 2, wh: 6, du: 3, sc: 1 };
  function buildDs(img) { dsSheet = keyOut(img, [0.95, 0.99], false); }
  const inDesertZone = () => { const d = Math.hypot(pl.x - mid, pl.y - mid); return d > (R_SWAMP + 1) * TILE && d < (R_DESERT + 1) * TILE; };   // chỉ trong vòng sa mạc (ra núi tuyết thì tắt)
  const dsOK = (x, y) => { const d = Math.hypot(x - mid, y - mid) / TILE; return d > R_SWAMP + 4 && d < R_DESERT - 4 && !blocked(x, y) && !inWater(x, y); };
  function spawnDesert(k, x, y) {                              // k: 'tw' cỏ lăn, 'wh' lốc cát, 'du' bụi bay, 'sc' bọ cạp (cũng dùng để kiểm thử: window.__g.spawnDesert)
    const e = { k, x, y, age: 0, a: 0, out: false, ph: Math.random(), s: 0.9 + Math.random() * 0.25, face: 1 };
    if (k === 'tw') { e.sp = 80 + Math.random() * 50; e.ang = 0; e.hop = 0; e.pp = 1; }
    else if (k === 'wh') { e.L = 5.5 + Math.random() * 2.5; e.vx = 14 + Math.random() * 10; }
    else if (k === 'du') { e.life = 2.2; e.air = true; e.vx = 120; e.a = 1; }
    else if (k === 'sc') { e.st = 'idle'; e.t = 0.5 + Math.random() * 1.5; e.wf = 0; e.tx = x; e.ty = y; }
    dfx.push(e); return e;
  }
  function addDsPuff(x, y) { const e = spawnDesert('du', x, y); e.s = 0.5; e.life = 0.9; e.air = false; e.vx = 26; e.small = true; }   // bụi nhỏ ở đất (cỏ lăn chạm đất)
  function updateDesert(dt) {
    const inD = inDesertZone(), vw = W / cam.zoom, vh = H / cam.zoom;
    for (let i = dfx.length - 1; i >= 0; i--) {
      const e = dfx[i]; e.age += dt;
      if (e.k === 'du') { e.x += e.vx * dt; if (e.age > e.life || !inD) dfx.splice(i, 1); continue; }
      if (!inD || Math.abs(e.x - cam.x) > vw * 0.95 + 200 || Math.abs(e.y - cam.y) > vh * 0.95 + 200) e.out = true;
      if (e.k === 'tw') {
        const nx = e.x + DS_WIND[0] * e.sp * dt, ny = e.y + DS_WIND[1] * e.sp * dt + Math.sin(e.age * 0.9 + e.ph * 6) * 12 * dt;
        if (blocked(nx, ny) || Math.hypot(nx - mid, ny - mid) / TILE > R_DESERT - 3) e.out = true; else { e.x = nx; e.y = ny; }
        e.ang += e.sp * dt / 22;
        const hp = e.age * 4.2 + e.ph * 6, p = hp - Math.floor(hp);   // nhịp nảy: 0 = chạm đất, 0,5 = lên cao nhất
        if (p < e.pp && !e.out && e.a > 0.5) addDsPuff(e.x - 8, e.y);
        e.pp = p; e.hop = Math.sin(Math.PI * p) * 24;
      } else if (e.k === 'wh') {
        e.x += e.vx * DS_WIND[0] * dt; e.y += e.vx * DS_WIND[1] * dt * 0.5;
        if (e.age > e.L) e.out = true;
      } else if (e.k === 'sc') {
        const dxp = e.x - pl.x, dyp = e.y - pl.y, dp = Math.hypot(dxp, dyp) || 1;
        if (dp < SC_FLEE) e.st = 'flee'; else if (e.st === 'flee' && dp > SC_FLEE * 1.9) { e.st = 'idle'; e.t = 1 + Math.random() * 2; }
        let vx = 0, vy = 0;
        if (e.st === 'flee') { vx = dxp / dp * 105; vy = dyp / dp * 84; }
        else if (e.st === 'walk') {
          const dx = e.tx - e.x, dy = e.ty - e.y, d = Math.hypot(dx, dy);
          e.t -= dt;
          if (d < 6 || e.t <= 0) { e.st = 'idle'; e.t = 1.2 + Math.random() * 2.5; } else { vx = dx / d * 38; vy = dy / d * 38; }
        } else {
          e.t -= dt;
          if (e.t <= 0) {
            const a = Math.random() * 6.28, r = 50 + Math.random() * 110; e.tx = e.x + Math.cos(a) * r; e.ty = e.y + Math.sin(a) * r * 0.7;
            if (dsOK(e.tx, e.ty)) { e.st = 'walk'; e.t = 5; } else e.t = 0.3;
          }
        }
        if (vx || vy) {
          const nx = e.x + vx * dt, ny = e.y + vy * dt, okp = (x, y) => !blocked(x, y) && !inWater(x, y) && Math.hypot(x - mid, y - mid) / TILE < R_DESERT - 3;
          if (okp(nx, ny)) { e.x = nx; e.y = ny; }
          else if (e.st === 'walk') { e.st = 'idle'; e.t = 0.6; }
          else if (okp(nx, e.y)) e.x = nx; else if (okp(e.x, ny)) e.y = ny;      // chạy trốn bị chặn: trượt dọc vật cản
          if (Math.abs(vx) > 2) e.face = vx > 0 ? 1 : -1;
          e.wf += dt * (e.st === 'flee' ? 15 : 9);
        }
        if (e.age > 50 && dp > 400) e.out = true;
      }
      if (e.k !== 'wh') e.a = Math.min(1, Math.max(0, e.a + (e.out ? -1.8 : 1.8) * dt));
      if (e.out && (e.k === 'wh' ? e.age > e.L + 0.5 : e.a <= 0)) dfx.splice(i, 1);
    }
    for (const k in dsT) dsT[k] -= dt;
    if (!inD) return;
    const cnt = k => dfx.reduce((m, e) => m + (e.k === k && !e.out && !e.small ? 1 : 0), 0);
    const pick = (fx, fy, minD, tries = 14) => {                // chọn chỗ trong màn hình, đi được, cách người chơi >= minD
      for (let n = 0; n < tries; n++) {
        const x = cam.x + fx(vw), y = cam.y + fy(vh);
        if (dsOK(x, y) && Math.hypot(x - pl.x, y - pl.y) >= minD) return [x, y];
      }
      return null;
    };
    if (dsT.tw <= 0) { dsT.tw = 7 + Math.random() * 8; if (cnt('tw') < 2) { const p = pick(w => -w * 0.55 - 40, h => (Math.random() - 0.5) * h * 0.8, 0); if (p) spawnDesert('tw', p[0], p[1]); } }
    if (dsT.wh <= 0) { dsT.wh = 16 + Math.random() * 14; if (cnt('wh') < 1) { const p = pick(w => (Math.random() - 0.5) * w * 0.9, h => (Math.random() - 0.5) * h * 0.8, 220); if (p) spawnDesert('wh', p[0], p[1]); } }
    if (dsT.du <= 0) { dsT.du = 3 + Math.random() * 3; if (cnt('du') < 3) { const x = cam.x - vw * 0.6, y = cam.y + (Math.random() - 0.5) * vh * 0.8; const e = spawnDesert('du', x, y); e.s = 0.9 + Math.random() * 0.4; } }
    if (dsT.sc <= 0) { dsT.sc = 5 + Math.random() * 4; if (cnt('sc') < 3) { const p = pick(w => (Math.random() - 0.5) * w * 1.0, h => (Math.random() - 0.5) * h * 1.0, 240); if (p) spawnDesert('sc', p[0], p[1]); } }
  }
  function drawDfx(e) {
    const a = e.a;
    if (e.k === 'tw') {                                         // cỏ lăn: xoay + nảy, bóng dưới đất co lại khi nảy cao
      const f = DS.tw[Math.floor(e.age * 9) % 6], s = TW_S * e.s, r = f[3] * s / 2;
      ctx.globalAlpha = a * 0.22; ctx.fillStyle = 'rgb(60,35,15)'; ctx.beginPath(); ctx.ellipse(e.x, e.y, r * 0.95 * (1 - e.hop / 90), r * 0.28, 0, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = a; ctx.save(); ctx.translate(e.x, e.y - r - e.hop); ctx.rotate(e.ang);
      ctx.drawImage(dsSheet, f[0], f[1], f[2], f[3], -f[2] * s / 2, -f[3] * s / 2, f[2] * s, f[3] * s); ctx.restore(); ctx.globalAlpha = 1;
    } else if (e.k === 'wh') {                                  // lốc cát: hình thành (0,1) -> xoáy (2,3,4,3) -> tan (5, 0); neo giữa đáy
      const age = e.age, L = e.L, fi = age < 0.4 ? 0 : age < 0.8 ? 1 : age < L - 0.9 ? [2, 3, 4, 3][Math.floor(age * 7) % 4] : age < L - 0.4 ? 5 : 0;
      const f = DS.wh[fi], s = WH_S * e.s, al = Math.min(1, age / 0.4) * Math.min(1, Math.max(0, (L + 0.5 - age) / 0.5));
      ctx.globalAlpha = al * 0.88; ctx.drawImage(dsSheet, f[0], f[1], f[2], f[3], e.x + Math.sin(age * 2.1 + e.ph * 6) * 5 - f[2] * s / 2, e.y - f[3] * s, f[2] * s, f[3] * s); ctx.globalAlpha = 1;
    } else if (e.k === 'du') {                                  // bụi cát bay ngang theo gió (6 khung theo tuổi), mờ hai đầu
      const u = Math.min(1, e.age / e.life), f = DS.du[Math.min(5, Math.floor(u * 6))], s = DU_S * e.s;
      ctx.globalAlpha = Math.sin(Math.PI * u) * (e.small ? 0.8 : 0.6);
      ctx.drawImage(dsSheet, f[0], f[1], f[2], f[3], e.x - f[2] * s / 2, e.y - f[3] * s, f[2] * s, f[3] * s); ctx.globalAlpha = 1;
    } else if (e.k === 'sc') {                                  // bọ cạp: đứng (thỉnh thoảng giật càng) / bò / chạy; ảnh gốc nhìn sang phải
      const mv = e.st !== 'idle', f = DS.sc[mv ? Math.floor(e.wf) % 6 : [0, 0, 0, 5, 0, 0, 1, 0][Math.floor(e.age * 2 + e.ph * 8) % 8]], s = SC_S * e.s;
      ctx.globalAlpha = a * 0.22; ctx.fillStyle = 'rgb(60,35,15)'; ctx.beginPath(); ctx.ellipse(e.x, e.y - 2, f[2] * s * 0.42, f[2] * s * 0.1, 0, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = a; ctx.save(); ctx.translate(e.x, e.y); if (e.face < 0) ctx.scale(-1, 1);
      ctx.drawImage(dsSheet, f[0], f[1], f[2], f[3], -f[2] * s / 2, -f[3] * s, f[2] * s, f[3] * s); ctx.restore(); ctx.globalAlpha = 1;
    }
  }
  // ===== VFX núi tuyết (map/nui-tuyet/vfx.png, nền hồng, 6 khung/hàng; khung đo bằng bbox từng ô 256 px 07/12/2026, CHƯA xem trong game) =====
  // Hàng 0 lốc tuyết (0-1 hình thành, 2-4 xoáy to, 5 tan), hàng 1 bông tuyết (0-4 năm kiểu bông, 5 tan thành hạt), hàng 2 tia lấp lánh (6 khung sáng dần rồi tắt), hàng 3 sương băng (6 khung: cụm bọt -> mây -> tan).
  // Chỉ chạy khi người chơi ở núi tuyết (r > R_DESERT + 1): bông tuyết rơi nghiêng theo gió khắp màn hình, lốc tuyết thỉnh thoảng nổi lên rồi tan, sương băng trôi ngang, tia lấp lánh nhấp nháy trên pha lê băng trong màn hình.
  // Sàn bông tuyết 4 tế đàn luôn có quầng sáng xanh băng nhấp nháy + lấp lánh + hạt tuyết bay lên (fx 'icirc' trong drawFx, gắn ở `a.circle` của TEDAN4).
  const SN = {
    sw: [[67, 99, 127, 112], [291, 74, 170, 147], [522, 50, 214, 194], [774, 28, 248, 221], [1053, 52, 213, 190], [1325, 53, 167, 184]],
    fl: [[51, 307, 84, 96], [298, 330, 145, 116], [576, 346, 108, 113], [831, 358, 135, 113], [1107, 375, 109, 100], [1364, 381, 109, 94]],
    sp: [[119, 608, 23, 23], [335, 586, 84, 81], [574, 562, 123, 129], [809, 531, 183, 191], [1107, 579, 106, 99], [1404, 608, 27, 29]],
    mi: [[72, 816, 98, 78], [291, 797, 181, 127], [533, 788, 204, 139], [797, 766, 218, 172], [1068, 785, 192, 145], [1349, 795, 146, 139]]
  };
  const SW_S = 0.55, FL_S = 0.24, SP_S = 0.34, MI_S = 0.6, SN_WIND = [1, 0.12], FL_N = 30;
  let snSheet = choAnh(), icGlow = choAnh();
  const snfx = []; const snT = { sw: 5, sp: 0, mi: 2 }; let snInit = false;
  function buildSn(img) {
    snSheet = keyOut(img, [0.95, 0.99], false);
    icGlow = document.createElement('canvas'); icGlow.width = icGlow.height = 128;                       // quầng sáng xanh băng quanh bông tuyết tế đàn
    const g = icGlow.getContext('2d'), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, 'rgba(150,220,255,0.75)'); gr.addColorStop(0.45, 'rgba(90,170,255,0.28)'); gr.addColorStop(1, 'rgba(70,140,255,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  }
  const inSnowZone = () => { const d = Math.hypot(pl.x - mid, pl.y - mid); return d > (R_DESERT + 1) * TILE && d < (R_SNOW + 3) * TILE; };
  const snOK = (x, y) => { const d = Math.hypot(x - mid, y - mid) / TILE; return d > R_DESERT + 5 && d < R_SNOW - 3 && !blocked(x, y); };
  function spawnSnow(k, x, y) {                                // k: 'sw' lốc tuyết, 'fl' bông tuyết, 'sp' lấp lánh, 'mi' sương băng (cũng dùng để kiểm thử: window.__g.spawnSnow)
    const e = { k, x, y, age: 0, a: 0, out: false, ph: Math.random(), s: 0.9 + Math.random() * 0.25 };
    if (k === 'sw') { e.L = 5.5 + Math.random() * 2.5; e.vx = 14 + Math.random() * 10; }
    else if (k === 'fl') { e.fr = Math.floor(Math.random() * 5); e.vy = 52 + Math.random() * 46; e.sway = 10 + Math.random() * 14; e.life = 20; e.air = true; e.s = 0.7 + Math.random() * 0.6; }
    else if (k === 'sp') { e.life = 0.7 + Math.random() * 0.4; e.air = true; e.a = 1; e.s = 0.7 + Math.random() * 0.6; }
    else if (k === 'mi') { e.life = 5 + Math.random() * 2; e.vx = 30 + Math.random() * 20; e.air = true; e.a = 1; }
    snfx.push(e); return e;
  }
  function updateSnowFx(dt) {
    const inS = inSnowZone(), vw = W / cam.zoom, vh = H / cam.zoom;
    if (!inS) snInit = false;
    for (let i = snfx.length - 1; i >= 0; i--) {
      const e = snfx[i]; e.age += dt;
      if (e.k === 'sp') { if (e.age > e.life || !inS) snfx.splice(i, 1); continue; }
      if (e.k === 'mi') { e.x += e.vx * dt; if (e.age > e.life || !inS) snfx.splice(i, 1); continue; }
      if (e.k === 'fl') {
        e.x += (SN_WIND[0] * 18 + Math.sin(e.age * 1.3 + e.ph * 6) * e.sway) * dt; e.y += e.vy * dt;
        if (!inS || e.y > cam.y + vh * 0.62 || e.age > e.life || Math.abs(e.x - cam.x) > vw * 0.75) e.out = true;
        e.a = Math.min(1, Math.max(0, e.a + (e.out ? -2 : 1.4) * dt));
        if (e.out && e.a <= 0) snfx.splice(i, 1);
        continue;
      }
      if (e.k === 'sw') {
        e.x += e.vx * SN_WIND[0] * dt; e.y += e.vx * SN_WIND[1] * dt * 0.5;
        if (!inS || Math.abs(e.x - cam.x) > vw * 0.95 + 200 || Math.abs(e.y - cam.y) > vh * 0.95 + 200) e.out = true;
        if (e.age > e.L) e.out = true;
        if (e.out && e.age > e.L + 0.5) snfx.splice(i, 1);
      }
    }
    for (const k in snT) snT[k] -= dt;
    if (!inS) return;
    const cnt = k => snfx.reduce((m, e) => m + (e.k === k && !e.out ? 1 : 0), 0);
    let nf = cnt('fl');
    if (!snInit) { snInit = true; for (; nf < FL_N; nf++) { const e = spawnSnow('fl', cam.x + (Math.random() - 0.5) * vw * 1.1, cam.y + (Math.random() - 0.6) * vh * 1.1); e.a = 0.6; } }   // vào núi tuyết: tuyết đã rơi sẵn khắp màn hình
    for (let n = 0; n < 2 && nf < FL_N; n++, nf++) spawnSnow('fl', cam.x + (Math.random() - 0.5) * vw * 1.1, cam.y - vh * 0.55 - Math.random() * 40);
    const pick = (fx, fy, minD, tries = 14) => {
      for (let n = 0; n < tries; n++) {
        const x = cam.x + fx(vw), y = cam.y + fy(vh);
        if (snOK(x, y) && Math.hypot(x - pl.x, y - pl.y) >= minD) return [x, y];
      }
      return null;
    };
    if (snT.sw <= 0) { snT.sw = 16 + Math.random() * 14; if (cnt('sw') < 1) { const p = pick(w => (Math.random() - 0.5) * w * 0.9, h => (Math.random() - 0.5) * h * 0.8, 220); if (p) spawnSnow('sw', p[0], p[1]); } }
    if (snT.mi <= 0) { snT.mi = 4 + Math.random() * 4; if (cnt('mi') < 3) { const e = spawnSnow('mi', cam.x - vw * 0.6, cam.y + (Math.random() - 0.3) * vh * 0.7); e.s = 0.9 + Math.random() * 0.5; } }
    if (snT.sp <= 0) {
      snT.sp = 0.18 + Math.random() * 0.3;
      if (cnt('sp') < 12) {
        const vis = SNOW_CRY.filter(c => Math.abs(c[0] - cam.x) < vw * 0.55 && Math.abs(c[1] - 0.5 * c[3] - cam.y) < vh * 0.55);
        if (vis.length) { const c = vis[Math.floor(Math.random() * vis.length)]; spawnSnow('sp', c[0] + (Math.random() - 0.5) * c[2] * 0.55, c[1] - c[3] * (0.25 + Math.random() * 0.6)); }
        else { const p = pick(w => (Math.random() - 0.5) * w, h => (Math.random() - 0.5) * h, 0); if (p) { const e = spawnSnow('sp', p[0], p[1]); e.s *= 0.6; } }   // không có pha lê trong màn hình: lấp lánh nhỏ trên tuyết
      }
    }
  }
  function drawSnfx(e) {
    if (e.k === 'fl') {                                         // bông tuyết rơi: lắc nhẹ, mờ hai đầu
      const f = SN.fl[e.fr], s = FL_S * e.s;
      ctx.globalAlpha = e.a * 0.9; ctx.save(); ctx.translate(e.x, e.y); ctx.rotate(Math.sin(e.age * 1.1 + e.ph * 6) * 0.5);
      ctx.drawImage(snSheet, f[0], f[1], f[2], f[3], -f[2] * s / 2, -f[3] * s / 2, f[2] * s, f[3] * s); ctx.restore(); ctx.globalAlpha = 1;
    } else if (e.k === 'sw') {                                  // lốc tuyết: hình thành (0,1) -> xoáy (2,3,4,3) -> tan (5, 0); neo giữa đáy
      const age = e.age, L = e.L, fi = age < 0.4 ? 0 : age < 0.8 ? 1 : age < L - 0.9 ? [2, 3, 4, 3][Math.floor(age * 7) % 4] : age < L - 0.4 ? 5 : 0;
      const f = SN.sw[fi], s = SW_S * e.s, al = Math.min(1, age / 0.4) * Math.min(1, Math.max(0, (L + 0.5 - age) / 0.5));
      ctx.globalAlpha = al * 0.88; ctx.drawImage(snSheet, f[0], f[1], f[2], f[3], e.x + Math.sin(age * 2.1 + e.ph * 6) * 5 - f[2] * s / 2, e.y - f[3] * s, f[2] * s, f[3] * s); ctx.globalAlpha = 1;
    } else if (e.k === 'sp') {                                  // tia lấp lánh: 6 khung theo tuổi, ánh sáng cộng
      const u = Math.min(1, e.age / e.life), f = SN.sp[Math.min(5, Math.floor(u * 6))], s = SP_S * e.s;
      ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.95;
      ctx.drawImage(snSheet, f[0], f[1], f[2], f[3], e.x - f[2] * s / 2, e.y - f[3] * s / 2, f[2] * s, f[3] * s); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
    } else if (e.k === 'mi') {                                  // sương băng trôi ngang (6 khung theo tuổi), mờ hai đầu
      const u = Math.min(1, e.age / e.life), f = SN.mi[Math.min(5, Math.floor(u * 6))], s = MI_S * e.s;
      ctx.globalAlpha = Math.sin(Math.PI * u) * 0.5;
      ctx.drawImage(snSheet, f[0], f[1], f[2], f[3], e.x - f[2] * s / 2, e.y - f[3] * s, f[2] * s, f[3] * s); ctx.globalAlpha = 1;
    }
  }
  // ===== VFX núi lửa (map/nui-lua/vfx.png, nền hồng, 6 khung/hàng; khung đo bằng bbox từng ô 256 px 07/12/2026, CHƯA xem trong game) =====
  // Hàng 0 bong bóng dung nham (0-2 phồng lên, 3-4 nổ, 5 miệng núi lửa nhỏ), hàng 1 tàn lửa + tro bắn (6 khung), hàng 2 khói đen cuộn (6 khung đặc -> tan), hàng 3 vết nứt đất phát sáng (6 khung mở -> tắt).
  // Chỉ chạy khi người chơi ở núi lửa (r > R_SNOW + 1): bong bóng sủi + nổ trên hồ dung nham trong màn hình (nổ ra tàn lửa), khói đen bốc từ núi lửa nhỏ, vết nứt đất sáng lóe lên rồi tắt.
  // Tĩnh (fx trong drawFx): quầng sáng nhấp nháy ở vòng ma pháp 4 tế đàn ('lcirc', gắn ở `a.circle` của TEDAN5) + quầng lửa ở chậu lửa (tế đàn + rải) + quầng đỏ nhịp thở ở pha lê / núi lửa nhỏ ('lglow', từ LAVA_GLOW).
  const LV = {
    bb: [[37, 107, 183, 91], [286, 97, 184, 105], [532, 83, 199, 127], [793, 44, 204, 166], [1061, 51, 185, 156], [1316, 88, 185, 123]],
    em: [[37, 376, 181, 88], [299, 317, 164, 146], [552, 292, 165, 174], [802, 276, 187, 236], [1082, 289, 153, 175], [1337, 312, 150, 145]],
    sm: [[40, 604, 177, 110], [288, 554, 182, 161], [538, 526, 197, 191], [802, 512, 195, 214], [1065, 520, 182, 196], [1322, 522, 177, 192]],
    cr: [[41, 825, 178, 112], [286, 816, 186, 121], [538, 814, 185, 122], [797, 810, 195, 126], [1059, 815, 189, 122], [1321, 817, 180, 120]]
  };
  const LB_S = 0.34, EM_S = 0.26, SM_S = 0.34, CR_S = 0.55;
  let lvSheet = choAnh(); const lvfx = []; const lvT = { bb: 0.3, sm: 1, cr: 2 };
  function buildLv(img) { lvSheet = keyOut(img, [0.95, 0.99], false); }
  const inLavaZone = () => Math.hypot(pl.x - mid, pl.y - mid) > (R_SNOW + 1) * TILE;
  const lvLavaAt = (x, y) => lavaWet((x - mid) / TILE, (y - mid) / TILE);
  const lvGroundAt = (x, y) => { const tx = (x - mid) / TILE, ty = (y - mid) / TILE, d = Math.hypot(tx, ty); return d > R_SNOW + 5 && d < R_LAVA - 3 && !blocked(x, y) && !lavaBlocked(tx, ty); };
  function spawnLava(k, x, y) {                                // k: 'bb' bong bóng, 'em' tàn lửa, 'sm' khói, 'cr' vết nứt (cũng dùng để kiểm thử: window.__g.spawnLava)
    const e = { k, x, y, age: 0, ph: Math.random(), s: 0.9 + Math.random() * 0.25, burst: false };
    if (k === 'bb') e.life = 1.6 + Math.random() * 1.0;
    else if (k === 'em') e.life = 0.9 + Math.random() * 0.3;
    else if (k === 'sm') { e.life = 3.4 + Math.random() * 1.2; e.vx = 6 + Math.random() * 6; }
    else if (k === 'cr') e.life = 1.5 + Math.random() * 0.6;
    lvfx.push(e); return e;
  }
  function updateLavaFx(dt) {
    const inZ = inLavaZone(), vw = W / cam.zoom, vh = H / cam.zoom;
    for (let i = lvfx.length - 1; i >= 0; i--) {
      const e = lvfx[i]; e.age += dt;
      if (e.k === 'bb' && !e.burst && e.age > e.life * 0.5) { e.burst = true; spawnLava('em', e.x, e.y - 6); }   // phồng đến nửa đời thì nổ ra tàn lửa
      if (e.k === 'sm') { e.y -= 26 * dt; e.x += e.vx * dt; }
      if (e.age > e.life || !inZ) lvfx.splice(i, 1);
    }
    for (const k in lvT) lvT[k] -= dt;
    if (!inZ) return;
    const cnt = k => lvfx.reduce((m, e) => m + (e.k === k ? 1 : 0), 0);
    const pick = (ok, minD, tries = 16) => { for (let n = 0; n < tries; n++) { const x = cam.x + (Math.random() - 0.5) * vw * 0.95, y = cam.y + (Math.random() - 0.5) * vh * 0.9; if (ok(x, y) && Math.hypot(x - pl.x, y - pl.y) >= minD) return [x, y]; } return null; };
    if (lvT.bb <= 0) { lvT.bb = 0.2 + Math.random() * 0.4; if (cnt('bb') < 9) { const p = pick(lvLavaAt, 0); if (p) spawnLava('bb', p[0], p[1]); } }
    if (lvT.cr <= 0) { lvT.cr = 2.5 + Math.random() * 3.5; if (cnt('cr') < 3) { const p = pick(lvGroundAt, 110); if (p) spawnLava('cr', p[0], p[1]); } }
    if (lvT.sm <= 0) {
      lvT.sm = 0.8 + Math.random() * 0.8;
      if (cnt('sm') < 10) {
        const vis = LAVA_GLOW.filter(c => c[0] === 'vent' && Math.abs(c[1] - cam.x) < vw * 0.6 && Math.abs(c[2] - 0.5 * c[4] - cam.y) < vh * 0.6);
        if (vis.length) { const c = vis[Math.floor(Math.random() * vis.length)]; spawnLava('sm', c[1] + (Math.random() - 0.5) * c[3] * 0.15, c[2] - c[4] * 0.72); }
      }
    }
  }
  function drawLvfx(e) {
    const u = Math.min(1, e.age / e.life), fi = Math.min(5, Math.floor(u * 6));
    if (e.k === 'bb') {                                         // bong bóng dung nham: neo giữa đáy, mờ ở đầu / cuối
      const f = LV.bb[fi], s = LB_S * e.s;
      ctx.globalAlpha = Math.min(1, e.age / 0.25) * Math.min(1, (e.life - e.age) / 0.3);
      ctx.drawImage(lvSheet, f[0], f[1], f[2], f[3], e.x - f[2] * s / 2, e.y - f[3] * s, f[2] * s, f[3] * s); ctx.globalAlpha = 1;
    } else if (e.k === 'em') {                                  // tàn lửa + tro bắn: ánh sáng cộng, neo giữa đáy
      const f = LV.em[fi], s = EM_S * e.s;
      ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.95;
      ctx.drawImage(lvSheet, f[0], f[1], f[2], f[3], e.x - f[2] * s / 2, e.y - f[3] * s, f[2] * s, f[3] * s); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
    } else if (e.k === 'sm') {                                  // khói đen bốc lên từ núi lửa nhỏ: to dần, mờ hai đầu
      const f = LV.sm[fi], s = SM_S * (0.7 + 0.5 * u) * e.s;
      ctx.globalAlpha = Math.sin(Math.PI * u) * 0.8;
      ctx.drawImage(lvSheet, f[0], f[1], f[2], f[3], e.x - f[2] * s / 2, e.y - f[3] * s, f[2] * s, f[3] * s); ctx.globalAlpha = 1;
    } else if (e.k === 'cr') {                                  // vết nứt đất phát sáng: nằm trên mặt đất, ánh sáng cộng
      const f = LV.cr[fi], s = CR_S * e.s;
      ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.9 * Math.sin(Math.PI * Math.min(1, u * 1.05));
      ctx.drawImage(lvSheet, f[0], f[1], f[2], f[3], e.x - f[2] * s / 2, e.y - f[3] * s / 2, f[2] * s, f[3] * s); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
    }
  }
  const FF_S = 0.30, LEAF_S = 0.30, EYE_S = 0.50;
  const EYE_SEQ =[3, 3, 3, 3, 3, 3, 3, 0, 1, 2, 2, 4, 5, 3];    // nhịp mở mắt trong 7 giây: ngủ lâu rồi lóe sáng
  let rjSheet = choAnh(), rjGlow = choAnh();
  const jfx = []; let jfxT = 0;
  function buildRj(img) {
    rjSheet = keyOut(img, [0.95, 0.99], false);                  // thân đom đóm, lá, bụi mắt đỏ: tách nền hồng như vật thường
    // quầng sáng đom đóm (vàng lục) và bào tử (xanh lam) là ÁNH SÁNG cộng lên nền hồng: lấy độ sáng từ kênh xanh lục (nền hồng ~3), vẽ chế độ cộng
    const c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
    const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0);
    const id = g.getImageData(0, 0, c.width, c.height), p = id.data;
    for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) {
      const i = (y * c.width + x) * 4;
      const ff = y >= 40 && y <= 300, mo = y >= 470 && y <= 720;
      if (!ff && !mo) { p[i + 3] = 0; continue; }
      const a = Math.min(1, Math.max(0, (p[i + 1] - 20) / 200));
      if (ff) { p[i] = 215; p[i + 1] = 255; p[i + 2] = 60 + 110 * a * a; }
      else { p[i] = 95 + 110 * a; p[i + 1] = 165 + 90 * a; p[i + 2] = 255; }
      p[i + 3] = Math.round(255 * Math.pow(a, 0.9));
    }
    g.putImageData(id, 0, 0); rjGlow = c;
  }
  const inForestZone = () => Math.hypot(pl.x - mid, pl.y - mid) > (R_MEADOW + 3) * TILE;
  function spawnJfx(kind) {
    const vw = W / cam.zoom, vh = H / cam.zoom;
    for (let k = 0; k < 20; k++) {
      const x = cam.x + (Math.random() - 0.5) * vw * 1.3, y = cam.y + (Math.random() - 0.5) * vh * 1.3, d = Math.hypot(x - mid, y - mid);
      if (d < (R_MEADOW + 5) * TILE || d > (R_FOREST - 4) * TILE) continue;
      const e = { k: kind, x, y, age: 0, a: 0, out: false, ph: Math.random() };
      if (kind === 'ff') Object.assign(e, { h0: rnd(25, 80), h: 40, ang: Math.random() * 6.28, sp: rnd(14, 28), face: 1 });
      else Object.assign(e, { h: rnd(160, 300), vx: rnd(8, 22), sw: Math.random() * 6.28 });
      jfx.push(e); return true;
    }
    return false;
  }
  function updateJungle(dt) {
    const inF = inForestZone(), vw = W / cam.zoom, vh = H / cam.zoom;
    for (let i = jfx.length - 1; i >= 0; i--) {
      const e = jfx[i]; e.age += dt;
      if (!inF) e.out = true;
      if (!e.out && (Math.abs(e.x - cam.x) > vw * 0.95 + 160 || Math.abs(e.y - cam.y) > vh * 0.95 + 160)) e.out = true;
      if (e.k === 'ff') {                                           // đom đóm: bay lượn chậm quanh màn hình
        e.ang += Math.sin(e.age * 0.8 + e.ph * 6) * dt * 1.5 + (Math.random() - 0.5) * dt * 3;
        if (Math.abs(e.x - cam.x) > vw * 0.6 || Math.abs(e.y - cam.y) > vh * 0.6) e.ang += Math.sin(Math.atan2(cam.y - e.y, cam.x - e.x) - e.ang) * dt * 2.2;
        e.x += Math.cos(e.ang) * e.sp * dt; e.y += Math.sin(e.ang) * e.sp * dt * 0.6;
        e.h = e.h0 + Math.sin(e.age * 1.7 + e.ph * 6) * 10; e.face = Math.cos(e.ang) < 0 ? -1 : 1;
      } else {                                                      // lá rụng: rơi từ tán xuống, đung đưa, chạm đất thì tan
        e.h -= 34 * dt; e.x += (e.vx + Math.sin(e.age * 1.6 + e.sw) * 18) * dt;
        if (e.h <= 0) { e.h = 0; e.out = true; }
      }
      e.a = Math.min(1, Math.max(0, e.a + (e.out ? -1.6 : 1.6) * dt));
      if (e.out && e.a <= 0) jfx.splice(i, 1);
    }
    if (!inF) return;
    jfxT -= dt;
    if (jfxT <= 0) {
      jfxT = 0.6;
      for (const [k, n] of [['ff', 10], ['leaf', 6]]) if (jfx.reduce((m, e) => m + (e.k === k && !e.out ? 1 : 0), 0) < n) spawnJfx(k);
    }
  }
  function drawJfx(e) {
    if (e.k === 'ff') {
      const fi = Math.min(5, Math.floor(((e.age * 0.7 + e.ph) % 1) * 6)), x = e.x, y = e.y - e.h, b = RJ.ff[0], w = b[2] * FF_S, h = b[3] * FF_S;
      ctx.globalAlpha = e.a;
      ctx.save(); ctx.translate(x, y); if (e.face < 0) ctx.scale(-1, 1); ctx.drawImage(rjSheet, b[0], b[1], b[2], b[3], -w / 2, -h / 2, w, h); ctx.restore();
      const g = RJ.ffg[fi], gs = FF_S * 1.15;
      ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = e.a * 0.9;
      ctx.drawImage(rjGlow, g[0], g[1], g[2], g[3], x - g[2] * gs / 2, y - g[3] * gs / 2, g[2] * gs, g[3] * gs);
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
      return;
    }
    const f = RJ.leaf[Math.floor(e.age * 3 + e.ph * 6) % 6], w = f[2] * LEAF_S, h = f[3] * LEAF_S;
    ctx.globalAlpha = e.a * 0.95; ctx.drawImage(rjSheet, f[0], f[1], f[2], f[3], e.x - w / 2, e.y - e.h - h / 2, w, h); ctx.globalAlpha = 1;
  }

  // ===== VFX đồng cỏ (map/dong-co/vfx.png, nền hồng): hàng 1 chim sẻ, 2 bướm, 3 thỏ, 4 gió; mỗi hàng 6 khung =====
  // Chỉ chạy khi người chơi ở ngoài quảng trường. Neo = giữa đáy khung, ảnh gốc nhìn sang phải (tự lật theo hướng).
  const MDB = {
    bird: [[33, 50, 196, 181], [284, 106, 182, 142], [543, 146, 205, 100], [801, 101, 172, 146], [1063, 50, 190, 182], [1324, 50, 187, 147]],   // 0 vỗ cánh thấp, 1 đứng, 2 mổ đất, 3 đứng, 4 cánh giương, 5 cánh giữa
    fly:  [[31, 321, 213, 143], [328, 315, 151, 153], [610, 314, 97, 150], [837, 315, 127, 154], [1056, 323, 195, 146], [1330, 333, 172, 133]],  // 6 khung vỗ cánh liên tiếp
    rab:  [[28, 536, 176, 190], [301, 579, 175, 145], [551, 531, 169, 184], [783, 536, 232, 142], [1086, 564, 179, 163], [1339, 542, 162, 184]], // 0 ngồi, 1 thu người, 2 bật lên, 3 phóng, 4 đáp (bới đất), 5 ngồi
    wind: [[26, 842, 199, 84], [268, 829, 234, 107], [550, 820, 183, 113], [795, 810, 221, 132], [1072, 823, 179, 101], [1321, 829, 168, 103]]   // 6 khung gió xoáy + lá
  };
  const BIRD_S = 0.17, FLY_S = 0.12, RAB_S = 0.20, WIND_S = 0.7;     // cỡ vẽ (nhân với khung gốc)
  const MD_N = { bird: 3, rab: 2, fly: 4 };                            // số lượng mỗi loại quanh màn hình
  const BIRD_FLEE = 95, RAB_FLEE = 150;                                // người chơi lại gần bao nhiêu px thì chim bay / thỏ chạy
  let mdSheet = null, mdWind = null;
  const fauna = []; let faunaT = 1, gust = null, gustWait = 8;
  const rnd = (a, b) => a + Math.random() * (b - a);
  function buildMd(img) {
    mdSheet = keyOut(img, [0.95, 0.99], false);                        // chim, bướm, thỏ: tách nền hồng như các vật khác
    // gió là màu trắng trong suốt trên nền hồng: lấy độ trong từ kênh xanh lục (nền hồng ~4), lá xanh thì tách như vật thường
    const c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
    const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0);
    const id = g.getImageData(0, 0, c.width, c.height), p = id.data, P = [250, 4, 252];
    for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) {
      const i = (y * c.width + x) * 4;
      if (y < 780 || y > 960) { p[i + 3] = 0; continue; }
      const r = p[i], gg = p[i + 1], b = p[i + 2];
      if (gg > r + 25) { p[i + 3] = Math.round(255 * (1 - Math.min(1, Math.max(0, (Math.min(r, b) - gg - 35) / 40)))); continue; }   // lá
      const a = Math.min(1, Math.max(0, (gg - 6) / 225));
      if (a < 0.03) { p[i + 3] = 0; continue; }
      p[i] = Math.min(255, Math.max(0, (r - (1 - a) * P[0]) / a)); p[i + 1] = Math.min(255, Math.max(0, (gg - (1 - a) * P[1]) / a)); p[i + 2] = Math.min(255, Math.max(0, (b - (1 - a) * P[2]) / a));
      p[i + 3] = Math.round(255 * Math.pow(a, 1.1));
    }
    g.putImageData(id, 0, 0); mdWind = c;
  }
  const inPlazaRect = (x, y, m) => Math.abs(x - mid) < HALF * TILE + m && Math.abs(y - mid) < HALF * TILE + m;
  const okGround = (x, y) => x > 120 && y > 120 && x < WORLD - 120 && y < WORLD - 120 && !inPlazaRect(x, y, 60) && !blocked(x, y) && !inWater(x, y);
  function spawnFauna(kind) {
    const vw = W / cam.zoom, vh = H / cam.zoom;
    for (let k = 0; k < 30; k++) {
      const x = cam.x + (Math.random() - 0.5) * vw * 1.4, y = cam.y + (Math.random() - 0.5) * vh * 1.4;
      if (Math.hypot(x - pl.x, y - pl.y) < (kind === 'rab' ? 230 : 170)) continue;
      if (kind === 'fly' ? (inPlazaRect(x, y, 60) || x < 120 || y < 120 || x > WORLD - 120 || y > WORLD - 120) : !okGround(x, y)) continue;
      const e = { k: kind, x, y, h: 0, face: Math.random() < 0.5 ? -1 : 1, age: 0, a: 0, out: false, t: 0, dur: rnd(0.4, 1.5), ph: Math.random() * 6.28, fr: 0, st: 'g' };
      if (kind === 'bird') { e.sub = 'stand'; e.life = rnd(9, 18); e.fr = 1; }
      else if (kind === 'rab') { e.st = 'sit'; e.dur = rnd(1, 3); }
      else { e.ang = Math.random() * 6.28; e.h0 = rnd(30, 85); e.h = e.h0; e.sp = rnd(26, 46); }
      fauna.push(e); return true;
    }
    return false;
  }
  function hopTo(e, away, dist) {                              // chọn điểm nhảy tới (tránh vật cản); away = chạy xa người chơi
    const base = away ? Math.atan2(e.y - pl.y, e.x - pl.x) + rnd(-0.4, 0.4) : Math.random() * 6.28;
    for (let k = 0; k < 8; k++) {
      const a = base + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 0.55, nx = e.x + Math.cos(a) * dist, ny = e.y + Math.sin(a) * dist * 0.8;
      if (okGround(nx, ny) && okGround((e.x + nx) / 2, (e.y + ny) / 2)) { e.x0 = e.x; e.y0 = e.y; e.x1 = nx; e.y1 = ny; if (Math.abs(nx - e.x) > 4) e.face = nx > e.x ? 1 : -1; return true; }
    }
    return false;
  }
  // Nhịp đập cánh chim: ảnh không có khung cánh HẠ nên dùng khung cánh xếp (3) làm nhịp hạ.
  // Chu kỳ khung [4 cánh giương, 5 cánh giữa, 3 cánh hạ, 5 cánh giữa]; thân nâng lên + co dọc khi cánh hạ, hạ xuống + giãn dọc khi cánh giương.
  const WING_FPS = 12;
  function birdWing(e, amp) {
    const ph = (e.age * WING_FPS / 4) % 1, c = 0.5 - 0.5 * Math.cos(ph * Math.PI * 2);   // c: 0 cánh giương, 1 cánh hạ
    e.wb = c * amp; e.sy = 1.04 - 0.14 * c;
    return [4, 5, 3, 5][Math.floor((ph + 0.125) * 4) % 4];
  }
  function updateFauna(e, dt) {
    e.age += dt; e.t += dt; e.wb = 0; e.sy = 1;
    const vw = W / cam.zoom, vh = H / cam.zoom, d = Math.hypot(e.x - pl.x, e.y - pl.y);
    if (!e.out && (Math.abs(e.x - cam.x) > vw * 0.95 + 160 || Math.abs(e.y - cam.y) > vh * 0.95 + 160)) e.out = true;
    e.a = Math.min(1, Math.max(0, e.a + (e.out ? -1.6 : 1.6) * dt));
    if (e.k === 'fly') {                                       // bướm: bay lượn tự do, tránh quảng trường, quay về nếu ra xa màn hình
      e.ang += Math.sin(e.age * 0.9 + e.ph) * dt * 1.7 + (Math.random() - 0.5) * dt * 3.2;
      if (inPlazaRect(e.x, e.y, 20)) e.ang = Math.atan2(e.y - mid, e.x - mid);
      else if (Math.abs(e.x - cam.x) > vw * 0.62 || Math.abs(e.y - cam.y) > vh * 0.62) e.ang += Math.sin(Math.atan2(cam.y - e.y, cam.x - e.x) - e.ang) * dt * 2.2;
      e.x += Math.cos(e.ang) * e.sp * dt; e.y += Math.sin(e.ang) * e.sp * dt * 0.7;
      e.h = e.h0 + Math.sin(e.age * 2.1 + e.ph) * 12; e.fr = Math.floor(e.age * 11 + e.ph * 3) % 6;
      return;
    }
    if (e.k === 'bird') {
      if (e.st === 'g') {
        if (d < BIRD_FLEE || e.age > e.life) {                 // bay đi: xa người chơi, vừa bay vừa lên cao
          const a = d > 1 ? Math.atan2(e.y - pl.y, e.x - pl.x) : Math.random() * 6.28;
          e.st = 'fly'; e.t = 0; e.vx = Math.cos(a) * 150 + (Math.cos(a) < 0 ? -40 : 40); e.vy = Math.sin(a) * 60; e.face = e.vx < 0 ? -1 : 1; return;
        }
        const mv = e.sub === 'hop' || e.sub === 'glide';
        if (mv) { const p = Math.min(1, e.t / e.dur); e.x = e.x0 + (e.x1 - e.x0) * p; e.y = e.y0 + (e.y1 - e.y0) * p; e.h = Math.sin(p * Math.PI) * (e.sub === 'glide' ? 42 : 11); }
        else e.h = 0;
        if (e.t >= e.dur) {
          if (mv) { e.x = e.x1; e.y = e.y1; e.h = 0; }
          e.t = 0; const r = Math.random();
          if (r < 0.32) { e.sub = 'peck'; e.dur = rnd(0.5, 0.9); }
          else if (r < 0.46 && hopTo(e, false, rnd(100, 170))) { e.sub = 'glide'; e.dur = 1.1; }          // bay ngắn sang chỗ khác rồi đáp
          else if (r < 0.58) { e.sub = 'flap'; e.dur = rnd(0.4, 0.7); }                                    // đứng vỗ cánh phành phạch
          else if (r < 0.82 && hopTo(e, false, rnd(10, 18))) { e.sub = 'hop'; e.dur = 0.3; }              // nhảy ngắn có vỗ cánh
          else { e.sub = 'stand'; e.dur = rnd(0.5, 1.3); if (Math.random() < 0.3) e.face = -e.face; }
        }
        if (e.sub === 'peck') e.fr = 2;
        else if (e.sub === 'hop') e.fr = [4, 5, 3][Math.min(2, Math.floor(e.t / e.dur * 3))];
        else if (e.sub === 'glide') e.fr = e.t / e.dur > 0.86 ? 4 : birdWing(e, 3.5);
        else if (e.sub === 'flap') e.fr = birdWing(e, 2.5);
        else e.fr = 1;
      } else {
        e.x += e.vx * dt; e.y += e.vy * dt; e.h += (70 + e.t * 60) * dt; e.fr = birdWing(e, 3.5);
        if (e.t > 2.4) e.out = true;
      }
      return;
    }
    // thỏ: ngồi (lâu lâu nhảy 1 bước), thấy người chơi thì chạy từng bước nhảy dài ra xa
    if (e.st === 'sit') {
      e.h = 0; e.fr = Math.floor(e.age / 2.2) % 2 ? 5 : 0;
      if (d < RAB_FLEE && hopTo(e, true, rnd(70, 100))) { e.st = 'run'; e.t = 0; e.dur = 0.34; return; }
      if (e.t >= e.dur) { e.t = 0; if (Math.random() < 0.6 && hopTo(e, false, rnd(30, 55))) { e.st = 'hop'; e.dur = 0.55; } else e.dur = rnd(1.5, 4); }
    } else {
      const p = Math.min(1, e.t / e.dur);
      e.x = e.x0 + (e.x1 - e.x0) * p; e.y = e.y0 + (e.y1 - e.y0) * p; e.h = Math.sin(p * Math.PI) * (e.st === 'run' ? 26 : 16);
      e.fr = p < 0.15 ? 1 : p < 0.4 ? 2 : p < 0.7 ? 3 : 4;
      if (p >= 1) {
        e.h = 0; e.t = 0;
        if (e.st === 'run' && d < 320 && hopTo(e, true, rnd(70, 100))) e.dur = 0.34;
        else { e.st = 'sit'; e.dur = rnd(1.5, 3.5); }
      }
    }
  }
  function updateMeadow(dt) {
    const out = Math.abs(pl.x - mid) > HALF * TILE - 100 || Math.abs(pl.y - mid) > HALF * TILE - 100;   // người chơi đã ra ngoài tường quảng trường
    if (!out) { fauna.length = 0; gust = null; return; }
    const inF = inForestZone();                                  // vào rừng rậm: chim sẻ/thỏ/bướm đồng cỏ tan dần, thay bằng đom đóm + lá rụng (updateJungle)
    for (let i = fauna.length - 1; i >= 0; i--) { if (inF) fauna[i].out = true; updateFauna(fauna[i], dt); if (fauna[i].out && fauna[i].a <= 0) fauna.splice(i, 1); }
    faunaT -= dt;
    if (faunaT <= 0 && !inF) {
      faunaT = 1.2;
      for (const k of ['fly', 'bird', 'rab']) if (fauna.reduce((n, e) => n + (e.k === k && !e.out ? 1 : 0), 0) < MD_N[k]) spawnFauna(k);
    }
    if (gust) { gust.t += dt; if (gust.t >= gust.dur) gust = null; }
    else { gustWait -= dt; if (gustWait <= 0) { startGust(); gustWait = rnd(14, 28); } }
  }
  function startGust() { gust = { t: 0, dur: 3.4, ph: Math.random() * 6, ys: [rnd(-0.3, -0.1), rnd(-0.05, 0.12), rnd(0.15, 0.32)] }; }
  function drawFauna(e) {
    const b = e.k === 'bird' ? MDB.bird : e.k === 'rab' ? MDB.rab : MDB.fly, s = e.k === 'bird' ? BIRD_S : e.k === 'rab' ? RAB_S : FLY_S, f = b[e.fr];
    const w = f[2] * s, h = f[3] * s, up = Math.min(1, e.h / 120);
    ctx.globalAlpha = e.a;
    ctx.fillStyle = 'rgba(25,22,12,' + (0.2 * (1 - up * 0.6)).toFixed(3) + ')';
    ctx.beginPath(); ctx.ellipse(e.x, e.y - 1, (e.k === 'rab' ? 16 : e.k === 'bird' ? 10 : 7) * (1 - up * 0.4), (e.k === 'rab' ? 4.5 : 3) * (1 - up * 0.3), 0, 0, Math.PI * 2); ctx.fill();
    ctx.save(); ctx.translate(e.x, e.y - e.h - (e.wb || 0));
    if (e.k !== 'fly' && e.face < 0) ctx.scale(-1, 1);       // ảnh gốc nhìn sang phải
    if (e.k === 'bird' && e.sy !== 1) ctx.scale(1, e.sy);    // co/giãn dọc theo nhịp cánh (neo ở chân)
    ctx.drawImage(mdSheet, f[0], f[1], f[2], f[3], -w / 2, e.k === 'fly' ? -h / 2 : -h, w, h);
    ctx.restore(); ctx.globalAlpha = 1;
  }
  function drawGust() {                                        // 3 dải gió quét ngang màn hình (theo camera), mờ hai đầu
    const vw = W / cam.zoom, vh = H / cam.zoom, g = gust;
    for (let i = 0; i < 3; i++) {
      const p = g.t / g.dur - i * 0.1; if (p <= 0 || p >= 1) continue;
      const f = MDB.wind[(Math.floor(g.t * 8) + i * 2) % 6], s = WIND_S * (0.9 + i * 0.15);
      const x = cam.x - vw / 2 - 120 + p * (vw + 240), y = cam.y + vh * g.ys[i] + Math.sin(p * 7 + g.ph + i) * 14;
      ctx.globalAlpha = Math.sin(p * Math.PI) * 0.6;
      ctx.drawImage(mdWind, f[0], f[1], f[2], f[3], x - f[2] * s / 2, y - f[3] * s / 2, f[2] * s, f[3] * s);
    }
    ctx.globalAlpha = 1;
  }

  // --- Nút bấm bên phải (chạm); vị trí tính theo màn hình ---
  function btnLayout() {
    // 14/12/2026: Đánh + 4 kỹ năng nằm trong khung chiến đấu (kcdGeo); Lăn / Cưỡi bên trái khung, Biến về + Đỡ cùng hàng trên khung, Đổi ở góc trên-phải khung
    const G = kcdGeo(), a = kcdDiem(G, KCD.atk), d = kcdDiem(G, KCD.doi), L = G.x - 23;
    return { atk: { ...a, t: 'Đánh' }, roll: { x: L, y: H - 34, r: 21, t: 'Lăn' }, cuoi: { x: L - 48, y: H - 34, r: 21, t: pl.mount ? 'Xuống' : 'Cưỡi' },
      ...(ganNpc() || NHAT.co() || ROT.co() ? { nhat: { x: L - 8, y: H - 148, r: 27, t: ganNpc() ? (ganNpcO().tram ? CHETAO.nhanTram(ganNpcO().tram) : ganNpcO().npc.kho ? 'Kho' : ganNpcO().npc.name === 'Thợ rèn' ? 'Rèn đồ' : ganNpcO().npc.name === 'Thợ may' ? 'May đồ' : ganNpcO().npc.name === 'Đầu bếp' ? 'Sổ công thức' : 'Nói chuyện') : NHAT.nhan() } } : {}),
      ...(DOIKHAT.coNuoc() && !ganNpc() ? { uong: { x: L - 70, y: H - 148, r: 23, t: 'Uống' } } : {}),   // cạnh sông / ao / giếng; nút riêng để không tranh chỗ nút Nhặt
      ...(rig && rig.hai && rig.hai() ? {} : { guard: { x: W - 28, y: G.y - 34, r: 21, t: 'Đỡ' } }),   // Cung / Nỏ cầm HAI TAY: không khiên nên không có nút Đỡ
      ve: { x: W - 76, y: G.y - 34, r: 21, t: 'Biến về' },
      doi: { x: d.x, y: d.y, r: d.r, t: 'Đổi' },          // đổi mục tiêu: nhỏ, 3 mũi tên xoay vòng
      ...skBtns() };
  }
  function btnDown(id, p) {                                   // true nếu chạm trúng nút
    let kb = null, bb = null, bd = 1e9;                                   // chọn nút gần nhất (tính từ mép nút) trong vùng chạm: các nút xếp sát nhau nên không để nút đầu danh sách ăn chạm của nút bên cạnh
    for (const [k, b] of Object.entries(btnLayout())) {
      const e = Math.hypot(p.x - b.x, p.y - b.y) - b.r;
      if (e > (b.r < 20 ? 3 : 8) || e >= bd) continue;
      kb = k; bb = b; bd = e;
    }
    if (kb) {
      const k = kb, b = bb;
      if (k[0] === 's' && k[1] === 'k') { btnFlash[k] = 0.12; skDown(id, +k[2], p, b); return true; }
      btnFlash[k] = 0.12;
      if (k === 'atk') { atkHeld.add(id); pressAttack(); } else if (k === 'roll') pressRoll(); else if (k === 've') pressVe(); else if (k === 'cuoi') pressCuoi(); else if (k === 'doi') THU.doiMucTieu(); else if (k === 'uong') DOIKHAT.uong(); else if (k === 'nhat') { if (ganNpc()) tuongTac(ganNpcO()); else NHAT.batDau(); } else if (k === 'guard') btnHeld.set(id, true);   // giữ nút = giơ khiên, thả tay (up) thì hạ
      return true;
    }
    const G = kcdGeo();                                        // chạm vào ô khoá trong khung thì không lọt xuống màn chơi
    return KCD.sk.some(q => { const b = kcdDiem(G, q); return Math.hypot(p.x - b.x, p.y - b.y) <= b.r; });
  }
  function veKhungNut(ten, b) {                               // khung đá-gỗ-dây; ảnh chưa tải xong thì vẽ vòng tròn trơn
    const im = UI[ten];
    if (im) { ctx.drawImage(im, b.x - b.r, b.y - b.r, b.r * 2, b.r * 2); return; }
    ctx.fillStyle = 'rgba(20,18,12,0.6)'; ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2); ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = '#e8dfc4'; ctx.stroke();
  }
  function drawButtons() {
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    veKhungChienDau();
    for (const [k, b] of Object.entries(btnLayout())) {
      if (k[0] === 's' && k[1] === 'k') { skBtnVe(k, b); continue; }
      const on = btnFlash[k] > 0 || (k === 'guard' && guardHeld()) || (k === 've' && ve.on);
      ctx.globalAlpha = pl.mount && k !== 've' && k !== 'cuoi' && k !== 'nhat' && k !== 'uong' && k !== 'doi' ? 0.2 : on ? 1 : 0.85;   // cưỡi: Đánh/Lăn/Đỡ mờ; nút Về + Cưỡi vẫn dùng được
      if (k !== 'atk') veKhungNut('nut-do-lan', b);
      else if (on) { ctx.lineWidth = 3; ctx.strokeStyle = '#ffe2a0'; ctx.beginPath(); ctx.arc(b.x, b.y, KCD.lo[1] * kcdGeo().k, 0, Math.PI * 2); ctx.stroke(); }   // Đánh nằm sẵn trong khung: bấm thì sáng viền
      // icon thay chữ (vẽ dưới vòng hồi chiêu). Đánh: theo vũ khí đang cầm + màu bậc; tay không / Đỡ / Lăn: giữ màu cam
      const icL = k === 'atk' ? (vkLoai() ? runeBac('nut-atk-' + vkLoai()) : UI['nut-atk-tay']) : UI[k === 'roll' ? 'nut-icon-lan' : k === 've' ? 'nut-icon-ve' : k === 'cuoi' ? 'nut-icon-cuoi' : k === 'uong' ? 'nut-icon-tuongtac' : k === 'nhat' ? (ganNpc() ? 'nut-icon-tuongtac' : 'nut-icon-nhat') : 'nut-icon-do'];
      if (k === 'doi') { veMuiXoay(b); continue; }
      const spIc = k === 'uong' ? ICON_TRAM && ICON_TRAM.uong : k === 'nhat' && ganNpc() && ganNpcO().tram && ICON_TRAM ? (t => t.npc === 'Máy gacha' ? ICON_TRAM[t.npc][t.i] : ICON_TRAM[t.npc])(ganNpcO().tram) : null;
      if (spIc && spIc.width) {                                // nút tương tác trạm / uống nước: hình thật của vật (đã cắt khít + đặt nền đá sáng ở taoIconTram), thay icon tin nhắn
        const R = b.r * 1.36 / 2 * 0.94;
        ctx.save(); ctx.beginPath(); ctx.arc(b.x, b.y, R, 0, Math.PI * 2); ctx.fillStyle = '#140a06'; ctx.fill();
        ctx.beginPath(); ctx.arc(b.x, b.y, R - 3, 0, Math.PI * 2); ctx.clip();
        ctx.drawImage(spIc, b.x - R, b.y - R, R * 2, R * 2);
        ctx.restore();
        ctx.beginPath(); ctx.arc(b.x, b.y, R - 3.5, 0, Math.PI * 2); ctx.lineWidth = 3; ctx.strokeStyle = '#c8923a'; ctx.stroke();
      } else if (icL) { const s = k === 'atk' ? KCD.lo[1] * kcdGeo().k * 1.6 : b.r * 1.36; ctx.drawImage(icL, b.x - s / 2, b.y - s / 2, s, s); }
      if (k === 'cuoi' && window.NHIEMVU && NHIEMVU.goiYCuoi()) NHIEMVU.chiNut(ctx, b.x, b.y, b.r, 'Bấm Cưỡi (phím M)');   // nhiệm vụ D3
      if (k === 'roll' && pl.rollCd > 0) {                    // vòng hồi chiêu
        ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.beginPath(); ctx.moveTo(b.x, b.y);
        ctx.arc(b.x, b.y, b.r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (pl.rollCd / (pl.rollTot || ROLL_CD))); ctx.closePath(); ctx.fill();
      }
      if (k === 've' && ve.on) {                              // vòng tiến độ niệm quanh nút
        ctx.lineWidth = 3; ctx.strokeStyle = '#9fd4ff'; ctx.beginPath(); ctx.arc(b.x, b.y, b.r - 1.5, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, ve.t / VE_S)); ctx.stroke();
      }
      const td = k === 'nhat' && NHAT.tienDo();
      if (td) {                                               // đang nhặt: vòng tiến độ + số giây còn lại trên nút bàn tay
        ctx.lineWidth = 4; ctx.strokeStyle = '#ffc24a'; ctx.beginPath(); ctx.arc(b.x, b.y, b.r - 2, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * td.u); ctx.stroke();
        ctx.font = 'bold 14px Tiny5, sans-serif'; ctx.lineJoin = 'round'; ctx.strokeStyle = '#140a06'; ctx.strokeText(td.con.toFixed(1), b.x, b.y + 1); ctx.fillStyle = '#f3ead2'; ctx.fillText(td.con.toFixed(1), b.x, b.y + 1);
      }
      if (k === 'guard' && pl.khCd > 0) {                     // khiên đang hồi sau khi đỡ: vòng hồi chiêu như nút Lăn
        ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.beginPath(); ctx.moveTo(b.x, b.y);
        ctx.arc(b.x, b.y, b.r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (pl.khCd / KH_HOI)); ctx.closePath(); ctx.fill();
      }
      ctx.fillStyle = '#e8dfc4'; ctx.font = 'bold ' + Math.max(8, Math.round(b.r * 0.4)) + 'px Tiny5, sans-serif'; if (!icL) ctx.fillText(b.t, b.x, b.y + 1);
    }
    skTenVe();
    ctx.globalAlpha = 1;
  }
  function veMuiXoay(b) {                                     // 3 mũi tên xoay vòng tròn (nút Đổi)
    const r = b.r * 0.5;
    ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (const [w, c] of [[4, '#140a06'], [2, '#f3ead2']]) {
      ctx.lineWidth = w; ctx.strokeStyle = c;
      for (let i = 0; i < 3; i++) {
        const a = i * Math.PI * 2 / 3, e = a + 1.45, x = b.x + Math.cos(e) * r, y = b.y + Math.sin(e) * r, t = e + Math.PI / 2;
        ctx.beginPath(); ctx.arc(b.x, b.y, r, a, e); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(x - Math.cos(t - 0.75) * r * 0.55, y - Math.sin(t - 0.75) * r * 0.55); ctx.lineTo(x, y); ctx.lineTo(x - Math.cos(t + 0.75) * r * 0.55, y - Math.sin(t + 0.75) * r * 0.55); ctx.stroke();
      }
    }
    ctx.restore();
  }
  function skTenVe() {                                        // tên kỹ năng nhỏ, viền đậm, nằm hẳn dưới khung nút; vẽ sau cùng để nút khác không che
    ctx.save(); ctx.font = 'bold 8px Tiny5, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.lineWidth = 3;
    ctx.strokeStyle = '#140a06'; ctx.fillStyle = '#f3ead2';
    for (const [k, b] of Object.entries(btnLayout())) {                // tên dưới khung: kỹ năng + Lăn + Đỡ + Về (không có Đánh)
      if (k === 'atk' || k === 'doi') continue;
      if (k[0] === 's' && k[1] === 'k') {                              // tên kỹ năng nằm trong thanh dưới ô của khung
        const G = kcdGeo(), q = KCD.ten[+k[2]]; ctx.globalAlpha = pl.mount ? 0.2 : 1; kcdChu(b.t, G.x + q[0] * G.k, G.y + q[1] * G.k + 0.5, 7, q[2] * G.k); continue;
      }
      ctx.globalAlpha = pl.mount && k !== 've' && k !== 'cuoi' && k !== 'nhat' && k !== 'uong' && k !== 'doi' ? 0.2 : 1;
      const w = ctx.measureText(b.t).width, x = Math.min(b.x, W - w / 2 - 2), y = b.y + b.r + 5;
      ctx.strokeText(b.t, x, y); ctx.fillText(b.t, x, y);
    }
    ctx.restore();
  }

  // ===== KHIÊN: ĐỠ MỌI HƯỚNG + ICON + VỠ (12/12/2026, BƯỚC 2 mục d; chưa test trình duyệt) =====
  // Giơ khiên (act 'guard', có khiên, hết hồi): hiện icon trên đầu. Đòn thú trúng người (g.hurt) lúc đó = ĐỠ: không bị thương, icon vỡ văng ra, hồi KH_HOI s không giơ lại được.
  // Mức giảm sát thương + hiệu ứng theo bậc: `VK_KHIEN` (assets/vu-khi/neo.js), áp ở `khDo`.
  const KH_HOI = (window.VK_KHIEN && window.VK_KHIEN.hoi) || 5, KH_S = 44, KH_DY = -82;   // KH_S: cỡ icon (px thế giới); KH_DY: tâm icon cao hơn chân
  const khIcon = new Image(); khIcon.src = ASSET + 'vu-khi/icon-do-khien.png';
  const khManh = [], kh = { fx: 0, fy: 0, fT: 9 };                                    // mảnh vỡ (mảng cố định, tạo 1 lần) + vị trí / giờ của vòng sáng
  function khTaoManh() {                                                              // chia icon 128x128 thành tam giác (lưới 3x3 lệch nhẹ), bỏ mảnh ở góc trống
    const J = [[-9, 6], [8, -7], [-6, -9], [7, 8]], P = [];
    for (let j = 0; j < 4; j++) { P.push([]); for (let i = 0; i < 4; i++) { const inn = i > 0 && i < 3 && j > 0 && j < 3, o = inn ? J[(j - 1) * 2 + (i - 1)] : [0, 0]; P[j].push([i * 128 / 3 + o[0], j * 128 / 3 + o[1]]); } }
    const add = (a, b, c) => {
      const ox = (a[0] + b[0] + c[0]) / 3, oy = (a[1] + b[1] + c[1]) / 3;
      if (Math.hypot(ox - 64, oy - 60) > 64) return;
      khManh.push({ ox, oy, t: [a[0] - ox, a[1] - oy, b[0] - ox, b[1] - oy, c[0] - ox, c[1] - oy], x: 0, y: 0, vx: 0, vy: 0, r: 0, vr: 0, T: -1 });
    };
    for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) {
      const a = P[j][i], b = P[j][i + 1], c = P[j + 1][i], d = P[j + 1][i + 1];
      if ((i + j) % 2) { add(a, b, d); add(a, d, c); } else { add(a, b, c); add(b, d, c); }
    }
  }
  const khDoDuoc = () => !!(rig && rig.kh) && pl.act === 'guard' && pl.khCd <= 0 && !pl.mount;
  function khVo() {                                                                   // đỡ xong: icon vỡ văng ra, vào hồi
    if (!khManh.length) khTaoManh();
    const s = KH_S / 128; kh.fx = pl.x; kh.fy = pl.y + KH_DY; kh.fT = 0;
    for (const f of khManh) {
      const dx = f.ox - 64, dy = f.oy - 60, d = Math.hypot(dx, dy) || 1, sp = 80 + Math.random() * 110;
      f.x = kh.fx + dx * s; f.y = kh.fy + dy * s; f.vx = dx / d * sp; f.vy = dy / d * sp - 70; f.r = 0; f.vr = (Math.random() - 0.5) * 12; f.T = 0;
    }
    pl.khCd = KH_HOI; pl.act = null; pl.at = 0;
    if (rig && rig.kh) SK.phun(rig.kh.bac, kh.fx, kh.fy, 24, 14);
  }
  // NỘI TẠI KHIÊN theo bậc (VK_KHIEN, neo.js): giảm % đòn bị đỡ; bậc 9 tăng thủ, bậc 10 phản sát thương gốc, bậc 11 choáng kẻ ra đòn. Trả về sát thương còn lọt qua.
  function khDo(dm, ai) {
    const bac = Math.max(1, Math.min(11, rig.kh.bac || 1)), K = window.VK_KHIEN, giam = K ? K.giam[bac - 1] : 100, kem = K && K.kem[bac - 1];
    const con = Math.round(dm * (100 - giam) / 100);
    khVo();
    chuNoi(pl.x, pl.y - 104, giam >= 100 ? 'Đỡ hoàn toàn' : 'Đỡ -' + giam + '%', '#bfe8ff', true);
    if (kem && kem.thuTang) { pl.khThuT = kem.giay; pl.khThuK = kem.thuTang / 100; chuNoi(pl.x, pl.y - 124, 'Thủ +' + kem.thuTang + '%', '#8dff9f', true); }
    if (kem && kem.phan && ai && window.THU) THU.phanDon(ai, dm * kem.phan / 100);
    if (kem && kem.choang && ai && window.THU) THU.choangThu(ai, kem.choang);
    if (con > 0) matMau(con);
    return con;
  }
  // CHỮ NỔI báo nội tại / kỹ năng. theo = true: bám theo người chơi.
  const CHU_S = 1.1, chuDs = [];
  function chuNoi(x, y, txt, mau, theo) {
    if (chuDs.length >= 24) chuDs.shift();
    chuDs.push({ x: theo ? x - pl.x : x, y: theo ? y - pl.y : y, txt, mau, theo: !!theo, t: 0 });
  }
  function capNhatChu(dt) { for (let i = chuDs.length - 1; i >= 0; i--) if ((chuDs[i].t += dt) >= CHU_S) chuDs.splice(i, 1); }
  function veChuNoi() {
    if (!chuDs.length) return;
    ctx.save(); ctx.font = 'bold 20px Tiny5, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(20,10,4,0.9)';
    for (const q of chuDs) {
      const x = q.theo ? pl.x + q.x : q.x, y = (q.theo ? pl.y + q.y : q.y) - 20 * q.t / CHU_S;
      ctx.globalAlpha = Math.min(1, (CHU_S - q.t) * 3); ctx.strokeText(q.txt, x, y); ctx.fillStyle = q.mau; ctx.fillText(q.txt, x, y);
    }
    ctx.restore();
  }
  function khUpdate(dt) {
    if (kh.fT < 1) kh.fT += dt;
    for (const f of khManh) if (f.T >= 0) { f.T += dt; if (f.T > 0.75) f.T = -1; else { f.vy += 420 * dt; f.x += f.vx * dt; f.y += f.vy * dt; f.r += f.vr * dt; } }
  }
  function drawKhienIcon() {
    const s = KH_S / 128;
    if (pl.act === 'guard' && rig && rig.kh && !pl.mount && pl.khCd <= 0 && khIcon.complete && khIcon.naturalWidth) {   // đang giơ khiên: icon hiện lên trên đầu, nảy ra nhẹ
      const p = Math.min(1, pl.at / 0.14), e = 1 - (1 - p) * (1 - p) * (1 - p), sc = (0.4 + 0.6 * e) * (1 + 0.12 * Math.sin(p * Math.PI));
      ctx.save(); ctx.globalAlpha = 0.95 * e; ctx.translate(pl.x, pl.y + KH_DY + (1 - e) * 8 + Math.sin(fxT * 4) * 1.2); ctx.scale(sc * s, sc * s);
      ctx.drawImage(khIcon, -64, -60); ctx.restore();
    }
    if (kh.fT < 0.28) {                                                               // vòng sáng nhạt lúc vỡ
      const q = kh.fT / 0.28;
      ctx.save(); ctx.globalAlpha = 0.7 * (1 - q); ctx.strokeStyle = '#bfe8ff'; ctx.lineWidth = 0.6 + 2.4 * (1 - q);
      ctx.beginPath(); ctx.arc(kh.fx, kh.fy, 12 + 34 * q, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
    }
    if (!khIcon.complete || !khIcon.naturalWidth) return;
    for (const f of khManh) {                                                         // mảnh vỡ: mỗi mảnh = tam giác cắt từ ảnh icon, quay + rơi + mờ dần
      if (f.T < 0) continue;
      ctx.save(); ctx.globalAlpha = f.T < 0.45 ? 1 : Math.max(0, 1 - (f.T - 0.45) / 0.3);
      ctx.translate(f.x, f.y); ctx.rotate(f.r); ctx.scale(s, s);
      ctx.beginPath(); ctx.moveTo(f.t[0], f.t[1]); ctx.lineTo(f.t[2], f.t[3]); ctx.lineTo(f.t[4], f.t[5]); ctx.closePath(); ctx.clip();
      ctx.drawImage(khIcon, -f.ox, -f.oy); ctx.restore();
    }
  }

  // ===== VỆT ĐÁNH TAY KHÔNG (12/12/2026; ảnh người dùng gửi `hieu-ung/vet-tay-khong.png`, 4 khung 185x224; chưa test trình duyệt thật) =====
  // Chỉ khi KHÔNG cầm vũ khí (rig.vk = null). Hiện lúc đòn vung tới (p >= 0.28), phát 4 khung trong ~0,11 x ATK_T mỗi khung, vệt quay theo hướng đánh (pl.ax, pl.ay), đi theo người. Đòn 2 lật dọc.
  const TK_H = 92, TK_OFF = 12, TK_BODY = -26, TK_FR = 4, TK_FW = 185, TK_FH = 224;   // TK_H: cao vệt (px thế giới); TK_OFF: cách thân; TK_BODY: tâm thân cao hơn chân
  const tkImg = new Image(); tkImg.src = ASSET + 'hieu-ung/vet-tay-khong.png';
  const tkFx = [{ t: -1, a: 0, f: 1, x: 0, y: 0 }, { t: -1, a: 0, f: 1, x: 0, y: 0 }, { t: -1, a: 0, f: 1, x: 0, y: 0 }];   // mảng cố định, không tạo đối tượng mỗi khung
  function tkSpawn(lat) {
    const e = tkFx.find(o => o.t < 0) || tkFx[0];
    e.t = 0; e.a = Math.atan2(pl.ay, pl.ax); e.f = lat ? -1 : 1; e.x = pl.x; e.y = pl.y;   // x, y: chỗ đứng lúc ra đòn (vệt Búa ghim xuống đất tại điểm đập)
  }
  function tkSoKhung() { const l = vkLoai(); return l === 'kiem' ? KS.vet.n : l === 'dao' ? KS.vetD.n : l === 'thuong' ? KS.vetT.n : l === 'riu' ? KS.vetR.n : l === 'bua' ? KS.vetB.n : TK_FR; }   // số khung vệt của vũ khí đang cầm: vệt chạy hết ảnh, mỗi khung 0,11 x nhịp đòn (ảnh nhiều khung thì vệt dài hơn)
  const tkDt = () => vkLoai() === 'bua' ? BUA_VET_DT : 0.11;                          // thời gian 1 khung vệt = tkDt x nhịp đòn (Búa chậm hơn: khung 3 = sóng chạm đất rơi đúng lúc đòn chạm)
  function tkUpdate(dt) { for (const e of tkFx) if (e.t >= 0) { e.t += dt; if (e.t >= ATK_T * tkDt() * tkSoKhung()) e.t = -1; } }
  function drawVetTay() {
    if (rig && rig.vk) { if (rig.vk.loai === 'kiem') drawVetKiem(); else if (rig.vk.loai === 'dao') drawVetDao(); else if (rig.vk.loai === 'thuong') drawVetThuong(); else if (rig.vk.loai === 'riu') drawVetRiu(); else if (rig.vk.loai === 'bua') drawVetBua(); return; }
    if (!tkImg.complete || !tkImg.naturalWidth) return;
    const s = TK_H / TK_FH;
    for (const e of tkFx) {
      if (e.t < 0) continue;
      const i = Math.min(TK_FR - 1, Math.floor(e.t / (ATK_T * 0.11)));
      ctx.save(); ctx.translate(pl.x, pl.y + TK_BODY); ctx.rotate(e.a); ctx.scale(s, s * e.f);
      ctx.globalAlpha = 0.95; ctx.drawImage(tkImg, i * TK_FW, 0, TK_FW, TK_FH, TK_OFF / s, -TK_FH / 2, TK_FW, TK_FH); ctx.restore();
    }
  }

  // ===== KIẾM: VỆT CHÉM ĐỔI MÀU THEO BẬC + 4 KỸ NĂNG NÚT KÉO NGẮM (12/12/2026; ảnh người dùng nhờ GPT vẽ; chờ duyệt; SỐ LIỆU KỸ NĂNG LÀ TẠM, chờ bảng chỉ số) =====
  // Ảnh vẽ màu trắng bạc/xanh nhạt -> `kNhuom` nhuộm theo màu bậc (TIER_COL, 11 bậc) bằng bản đồ độ sáng, cache từng bậc. Kỹ năng: nút 1-4 quanh nút Đánh, giữ + kéo để ngắm (thả không kéo = theo hướng đang quay, kéo về tâm rồi thả = huỷ), phím 1-4 = tung theo hướng quay.
  const TIER_COL = ['#b07a3c', '#9aa3ad', '#efe3bf', '#e08a3c', '#cfe0f5', '#ffd23c', '#6fe9ff', '#35e08a', '#7a6bff', '#ff6a1f', '#d24dff', '#bfeaff', '#ffb52e'];   // Gỗ, Đá, Xương, Đồng, Bạc, Vàng, Kim cương, Lục bảo, Hắc diệm, Dung nham, Hư không
  const KS = { vet: { src: 'kiem-vet.png', n: 6, fw: 260, fh: 199 }, dash: { src: 'kiem-nhatthiem.png', n: 6, fw: 260, fh: 113 },
    bay: { src: 'kiem-kiemkhi-bay.png', n: 3, fw: 252, fh: 177 }, no: { src: 'kiem-kiemkhi-no.png', n: 3, fw: 260, fh: 177 },
    xoay: { src: 'kiem-phongvu.png', n: 6, fw: 260, fh: 163 }, thap: { src: 'kiem-thaptu.png', n: 6, fw: 260, fh: 285 },
    // ĐAO (ảnh người dùng nhờ GPT vẽ 12/12/2026, tách bằng tools/dao_cat_hieu_ung.py): vệt chém thường + 4 kỹ năng
    vetD: { src: 'dao-vet.png', n: 6, fw: 260, fh: 175 }, cuong: { src: 'dao-cuong.png', n: 6, fw: 260, fh: 158 }, liet: { src: 'dao-liet.png', n: 6, fw: 260, fh: 166 },
    bayD: { src: 'dao-nguyet-bay.png', n: 3, fw: 260, fh: 179 }, noD: { src: 'dao-nguyet-no.png', n: 3, fw: 260, fh: 179 }, tram: { src: 'dao-tram.png', n: 6, fw: 260, fh: 252 },
    // THƯƠNG (ảnh người dùng nhờ GPT vẽ 12/12/2026, tách bằng tools/thuong_cat_hieu_ung.py): vệt đâm + 4 kỹ năng. Vệt / Liên Thích / Long Xuyên neo mép TRÁI (mọc ra từ người); Phi Thương bay / nổ + Địa Thứ neo GIỮA
    vetT: { src: 'thuong-vet.png', n: 4, fw: 394, fh: 126 }, lienT: { src: 'thuong-lien.png', n: 6, fw: 279, fh: 114 }, phiBay: { src: 'thuong-phi-bay.png', n: 3, fw: 258, fh: 124 },
    phiNo: { src: 'thuong-phi-no.png', n: 3, fw: 251, fh: 140 }, diaT: { src: 'thuong-dia.png', n: 6, fw: 250, fh: 148 }, longT: { src: 'thuong-long.png', n: 6, fw: 292, fh: 280 },
    // RÌU (ảnh người dùng nhờ GPT vẽ 12/12/2026, tách bằng tools/riu_cat_hieu_ung.py): vệt chém 6 khung (neo mép PHẢI: mép lồi luôn một chỗ) + 4 kỹ năng. Phách Lạc / Toàn Phong / Phi Phủ bay + cắm / Thiên Phủ neo GIỮA
    vetR: { src: 'riu-vet.png', n: 6, fw: 220, fh: 188 }, phachR: { src: 'riu-phach.png', n: 6, fw: 275, fh: 202 }, toanR: { src: 'riu-toan.png', n: 6, fw: 263, fh: 160 },
    phiBayR: { src: 'riu-phi-bay.png', n: 3, fw: 253, fh: 160 }, phiNoR: { src: 'riu-phi-no.png', n: 3, fw: 273, fh: 160 }, thienR: { src: 'riu-thien.png', n: 6, fw: 262, fh: 252 },
    // BÚA (ảnh người dùng nhờ GPT vẽ 12/12/2026, tách bằng tools/bua_cat_hieu_ung.py): vệt đập 6 khung (2 khung đầu = búa giáng, 4 khung sau = sóng chạm đất) + 4 kỹ năng, tất cả neo GIỮA
    vetB: { src: 'bua-vet.png', n: 6, fw: 260, fh: 190 }, chanB: { src: 'bua-chan.png', n: 6, fw: 265, fh: 160 }, lienB: { src: 'bua-lien.png', n: 6, fw: 296, fh: 166 },
    thienB: { src: 'bua-thien.png', n: 6, fw: 266, fh: 194 }, sonB: { src: 'bua-son.png', n: 6, fw: 262, fh: 270 },
    // CUNG (ảnh người dùng nhờ GPT vẽ 12/12/2026, tách bằng tools/cung_cat_hieu_ung.py): mũi tên bay 3 khung + chạm 3 khung (neo GIỮA); Liên Xạ / Lộn Tiễn / Lưu Tinh Tiễn giữ vị trí theo ô lưới (neo 'F'); Vũ Tiễn neo GIỮA
    bayC: { src: 'cung-bay.png', n: 3, fw: 243, fh: 98 }, chamC: { src: 'cung-cham.png', n: 3, fw: 251, fh: 140 }, lienC: { src: 'cung-lien.png', n: 6, fw: 242, fh: 136 },
    lonC: { src: 'cung-lon.png', n: 6, fw: 244, fh: 140 }, vuC: { src: 'cung-vu.png', n: 6, fw: 231, fh: 174 }, luuC: { src: 'cung-luu.png', n: 6, fw: 262, fh: 230 },
    tenN: { src: 'no-ten.png', n: 6, fw: 269, fh: 164 }, noN: { src: 'no-no.png', n: 6, fw: 277, fh: 184 }, dayN: { src: 'no-day.png', n: 6, fw: 272, fh: 184 },
    tuN: { src: 'no-tu.png', n: 6, fw: 290, fh: 170 }, thanN: { src: 'no-than.png', n: 6, fw: 295, fh: 254 },
    boomT: { src: 'boom-thuong.png', n: 6, fw: 223, fh: 171 }, boomD: { src: 'boom-doi.png', n: 6, fw: 234, fh: 182 }, boomL: { src: 'boom-loc.png', n: 6, fw: 273, fh: 200 },
    boomH: { src: 'boom-lien.png', n: 6, fw: 251, fh: 181 }, boomN: { src: 'boom-nguyet.png', n: 6, fw: 260, fh: 258 },
    // HIỆU ỨNG THÔNG THẠO (ảnh người dùng gửi 17/12/2026, tách bằng tools/thongthao_cat_hieu_ung.py). ax, ay = điểm neo; rong = bề rộng chuẩn (px ảnh); giu = giữ màu gốc, không nhuộm theo bậc
    ttGio: { src: 'tt-boom-gio.png', n: 4, fw: 356, fh: 232, ax: 178, ay: 128, rong: 335 },
    ttTuLuc: { src: 'tt-no-tuluc.png', n: 4, fw: 337, fh: 338, ax: 167, ay: 250, rong: 310, giu: true },
    ttXuyen: { src: 'tt-no-xuyentam.png', n: 4, fw: 385, fh: 202, ax: 224, ay: 104, rong: 340, giu: true },
    ttTienXuyen: { src: 'tt-cung-tienxuyen.png', n: 4, fw: 383, fh: 249, ax: 193, ay: 130, rong: 340, giu: true },
    ttThoSan: { src: 'tt-cung-thosan.png', n: 4, fw: 286, fh: 290, ax: 145, ay: 143, rong: 270, giu: true },
    ttThapTu: { src: 'tt-kiem-thaptu.png', n: 4, fw: 289, fh: 248, ax: 146, ay: 120, rong: 230, giu: true },
    ttKiemThanh: { src: 'tt-kiem-kiemthanh.png', n: 4, fw: 371, fh: 263, ax: 223, ay: 137, rong: 210, giu: true },
    ttThuong: { src: 'tt-thuong-cam.png', n: 4, fw: 377, fh: 288, ax: 182, ay: 201, rong: 340 },
    ttDiaChan: { src: 'tt-bua-diachan.png', n: 4, fw: 395, fh: 296, ax: 211, ay: 156, rong: 335 },
    ttDa: { src: 'tt-bua-da.png', n: 6, fw: 249, fh: 362, ax: 120, ay: 320, rong: 225 },
    ttHuyet: { src: 'tt-riu-huyetno.png', n: 4, fw: 406, fh: 322, ax: 205, ay: 197, rong: 345, giu: true },
    ttVung: { src: 'tt-riu-vung.png', n: 4, fw: 358, fh: 298, ax: 183, ay: 181, rong: 330 },
    ttVet: { src: 'tt-dao-vet.png', n: 6, fw: 297, fh: 247, ax: 131, ay: 155, rong: 230 } };
  for (const k in KS) { const S = KS[k]; S.img = new Image(); S.img.src = ASSET + 'hieu-ung/' + S.src; S.cache = {}; }
  function kNhuom(img, hex) {
    const c = document.createElement('canvas'); c.width = img.naturalWidth; c.height = img.naturalHeight;
    const g = c.getContext('2d'); g.drawImage(img, 0, 0);
    try {
      const id = g.getImageData(0, 0, c.width, c.height), d = id.data, m = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
      const lo = m.map(v => v * 0.35), hi = m.map(v => v + (255 - v) * 0.88);
      for (let i = 0; i < d.length; i += 4) {
        if (!d[i + 3]) continue;
        const l = (0.3 * d[i] + 0.59 * d[i + 1] + 0.11 * d[i + 2]) / 255, t = Math.max(0, Math.min(1, (l - 0.3) / 0.7));
        const u = t < 0.55 ? t / 0.55 : (t - 0.55) / 0.45, A = t < 0.55 ? lo : m, B = t < 0.55 ? m : hi;
        d[i] = A[0] + (B[0] - A[0]) * u; d[i + 1] = A[1] + (B[1] - A[1]) * u; d[i + 2] = A[2] + (B[2] - A[2]) * u;
      }
      g.putImageData(id, 0, 0);
    } catch (e) { return img; }                                                    // mở bằng file:// thì canvas bị khoá: dùng ảnh gốc chưa nhuộm
    return c;
  }
  const kBac = () => Math.max(1, Math.min(13, (rig && rig.vk && rig.vk.bac) || 1));
  function kSheet(k) { const S = KS[k]; if (!S.img.complete || !S.img.naturalWidth) return null; if (S.giu) return S.img; const b = kBac(); return S.cache[b] || (S.cache[b] = kNhuom(S.img, TIER_COL[b - 1])); }
  const kBoost = () => 1 + 0.04 * (Math.min(11, kBac()) - 1);                                      // HOÀNH TRÁNG THEO BẬC (12/12/2026): kỹ năng bậc 11 to hơn bậc 1 40%
  function kVe(k, i, x, y, ang, sc, flip, al, ox, bs, rot) {                        // khung i của tấm k tại (x, y), quay ang, co sc; ox = điểm neo ngang (0 mép trái, 0.5 giữa); bs = kỹ năng (to dần + vầng sáng cộng màu từ bậc 5); rot = góc xoay riêng của hình (rad, trước lật)
    const sh = kSheet(k); if (!sh) return; const S = KS[k], b = kBac(), m = bs ? kBoost() : 1, fr = Math.min(S.n - 1, Math.max(0, i)) * S.fw;
    if (b > 11) SK.phun(b, x + Math.cos(ang) * S.fw * sc * (0.5 - ox), y + Math.sin(ang) * S.fw * sc * (0.5 - ox), S.fw * sc * 0.3);   // hiệu ứng sự kiện bám theo vệt / đạn / kỹ năng
    for (let pass = 0; pass < 2; pass++) {
      if (pass === 1 && !(bs && b >= 5)) break;
      const s2 = pass ? sc * m * 1.14 : sc * m;
      ctx.save(); ctx.globalAlpha = pass ? Math.min(0.55, (b - 4) * 0.07) * al : al; if (pass) ctx.globalCompositeOperation = 'lighter';
      ctx.translate(x, y); ctx.rotate(ang); ctx.scale(s2, s2 * flip); if (rot) ctx.rotate(rot);
      ctx.drawImage(sh, fr, 0, S.fw, S.fh, -S.fw * ox, -S.fh / 2, S.fw, S.fh); ctx.restore();
    }
  }
  function ttVe(k, i, x, y, w, al, ang) {                                                          // hiệu ứng Thông thạo: điểm neo tại (x, y), bề rộng chuẩn = w px thế giới, xoay ang
    const sh = kSheet(k); if (!sh) return; const S = KS[k], s = w / S.rong;
    ctx.save(); ctx.globalAlpha = Math.max(0, Math.min(1, al)); ctx.translate(x, y); if (ang) ctx.rotate(ang); ctx.scale(s, ang && Math.cos(ang) < 0 ? -s : s);
    ctx.drawImage(sh, Math.max(0, Math.min(S.n - 1, i)) * S.fw, 0, S.fw, S.fh, -S.ax, -S.ay, S.fw, S.fh); ctx.restore();
  }
  const vkLoai = () => rig && rig.vk ? rig.vk.loai : null;
  // CHỈ SỐ VŨ KHÍ (13/12/2026, assets/vu-khi/chiso.js): công vũ khí cộng vào công người (pl.congVk), chí mạng theo bậc (pl.vkCrit). Cấp vũ khí = rig.vk.cap, chưa có hệ chế tạo thì lấy theo cấp người chơi.
  const vkCrit = loai => Math.min(1, (window.VK_CHISO ? VK_CHISO.crit(loai, kBac()) : 0) + (pl.cuoiCrit || 0) + (window.THONGTHAO ? THONGTHAO.chiSo(loai).crit / 100 : 0) + (loai === 'kiem' ? ktKyCrit() : 0));   // + buff chí mạng của thú cưỡi + nút Chí mạng ở màn Thông thạo; trần 100%
  let vkNtKey = '', ttDefs = null, ttBanV = -1, ktS = null;                         // ttDefs: bảng kỹ năng 8 vũ khí (gán sau khi KN_DEF có), ttBanV: ver Thông thạo lần áp gần nhất
  const ntVk = loai => pl.vkNt && pl.vkNt.loai === loai ? pl.vkNt : null;
  function vkCapNhatChiSo() { const lo = vkLoai(), key = lo + ':' + kBac(); if (key !== vkNtKey) { vkNtKey = key; pl.vkNt = lo && window.VK_CHISO ? VK_CHISO.noiTai(lo, kBac()) : null; }
    pl.congVk = (lo && window.VK_CHISO ? VK_CHISO.cong(lo, kBac(), (rig.vk && rig.vk.cap) || pl.lv, rig.vk && rig.vk.pham) : 0) * (1 + (lo && window.THONGTHAO ? THONGTHAO.chiSo(lo).cong / 100 : 0)); pl.vkCrit = lo ? vkCrit(lo) : 0;   // Công vũ khí x (1 + nút Công Thông thạo)
    ttApBang(); }
  const kiemOn = () => (vkLoai() === 'kiem' || vkLoai() === 'dao' || vkLoai() === 'thuong' || vkLoai() === 'riu' || vkLoai() === 'bua' || vkLoai() === 'cung' || vkLoai() === 'no' || vkLoai() === 'boomerang') && !pl.mount && pl.act !== 'death';   // Kiếm, Đao, Thương, Rìu, Búa, Cung đều có 4 nút kỹ năng (tên hàm giữ từ lúc chỉ có Kiếm)
  const KV_H = 104, KV_OFF = 10;                                                    // vệt chém thường của Kiếm: cao 104 px, cách thân 10 px (tầm ~95 px)
  function drawVetKiem() {
    for (const e of tkFx) {
      if (e.t < 0) continue;
      kVe('vet', Math.floor(e.t / (ATK_T * 0.11)), pl.x + Math.cos(e.a) * KV_OFF, pl.y + TK_BODY + Math.sin(e.a) * KV_OFF, e.a, KV_H / KS.vet.fh, e.f, 0.95, 0);
    }
  }
  // ĐAO đánh thường (bảng 🎯 đã duyệt): quạt RỘNG 150 độ (nửa góc 75), tầm 90 px, nhịp 0,55 s, chạm ở 45% đòn. Vệt chém riêng `dao-vet.png` (4 khung, nhuộm theo bậc), vẽ vòng cung rộng phía trước.
  const DAO_TAM = 90, DAO_ATK_T = 0.55, DAO_GOC = Math.PI * 75 / 180, DAO_CHAM = 0.45;
  const DV_S = 0.42, DV_OFF = 46, DV_ROT = 0.8;                                      // DV_S: co ảnh vệt (khung 318 px -> ~134 px); DV_OFF: tâm vệt cách thân; DV_ROT: xoay ảnh cho bụng cung chĩa thẳng ra trước
  function drawVetDao() {
    for (const e of tkFx) {
      if (e.t < 0) continue;
      kVe('vetD', Math.floor(e.t / (ATK_T * 0.11)), pl.x + Math.cos(e.a) * DV_OFF, pl.y + TK_BODY + Math.sin(e.a) * DV_OFF, e.a, DV_S, e.f, 0.95, 0.5, false, DV_ROT);
    }
  }
  // THƯƠNG đánh thường (người dùng chốt 12/12/2026: tốc độ / sát thương / chí mạng / tầm đều TRUNG; bảng 🎯 đã duyệt): DẢI THẲNG dài 160 px, rộng 36 px (nửa bề rộng 18), nhịp 0,8 s, chạm ở 50% đòn.
  // Vệt đâm `thuong-vet.png` (4 khung, nhuộm theo bậc, neo mép trái): mọc từ người ra trước. Thân vẫn chạy dáng vung của tay không / Kiếm; mũi thương chĩa ngang ra trước nhờ `VK_GOC_LOAI` (neo.js).
  const THUONG_TAM = 160, THUONG_RONG = 18, THUONG_ATK_T = 0.80, THUONG_CHAM = 0.50;
  const TV_S = 0.5, TV_OFF = 12;                                                    // TV_S: co ảnh vệt (khung dài ~350 px -> ~175 px); TV_OFF: gốc vệt cách thân
  function drawVetThuong() {
    for (const e of tkFx) {
      if (e.t < 0) continue;
      kVe('vetT', Math.floor(e.t / (ATK_T * 0.11)), pl.x + Math.cos(e.a) * TV_OFF, pl.y + TK_BODY + Math.sin(e.a) * TV_OFF, e.a, TV_S, 1, 0.95, 0);
    }
  }
  // RÌU đánh thường (bảng 🎯 đã duyệt): quạt HẸP 80 độ (nửa góc 40), tầm 100 px, nhịp 0,80 s, chạm ở 55% đòn (bổ xuống, chậm vừa). Công RẤT CAO, chí mạng THẤP, KHÔNG CHOÁNG (của Búa); đòn có xác suất gây CHẢY MÁU (RIU_CHAY: số TẠM chờ người dùng).
  // Chảy máu = sát thương theo thời gian, vẽ giọt máu đỏ trên thú trúng (thu.js: chayMau / capNhatChay / veGiotMau). Vệt `riu-vet.png` (6 khung, nhuộm theo bậc): mép lồi ở cách thân RV_OFF px, quay theo hướng đánh.
  const RIU_TAM = 100, RIU_GOC = Math.PI * 40 / 180, RIU_ATK_T = 0.80, RIU_CHAM = 0.55;
  const riuChay = () => { const nt = ntVk('riu'), tc = riuC(); return nt ? { xs: nt.xs + (tc ? 0.15 * tc.noiTai / 5 : 0), giay: nt.giay, dps: nt.dps, key: 'riu', xep: true } : null; };   // Xuất Huyết: cộng dồn tối đa 4 tầng                       // đòn thường: 25% gây chảy máu 3 s (2 sát thương/s) - TẠM
  const RV_S = 0.58, RV_OFF = 98;                                                   // RV_S: co ảnh vệt (khung cao 188 -> ~109 px); RV_OFF: mép lồi (mép phải khung) cách thân
  function drawVetRiu() {
    for (const e of tkFx) {
      if (e.t < 0) continue;
      kVe('vetR', Math.floor(e.t / (ATK_T * 0.11)), pl.x + Math.cos(e.a) * RV_OFF, pl.y + TK_BODY + Math.sin(e.a) * RV_OFF * 0.8, e.a, RV_S, e.f, 0.95, 1);
    }
  }
  // 4 KỸ NĂNG RÌU (thiết kế 12/12/2026; Rìu = chẻ / bổ, nặng, CHẢY MÁU cộng dồn, KHÔNG choáng). SỐ LIỆU TẠM chờ bảng chỉ số. tam = dài (px), r = nửa rộng / bán kính, chay = {giay, dps, key, xep}.
  // Phách Lạc: bổ dọc 150 x 70, nứt đất, chảy máu 3 s (4/s) | Toàn Phong Phủ: xoay + lướt 160 px, 4 nhát r 70, mỗi nhát +1 tầng chảy máu (tối đa 4 tầng, 2 s, 2/s mỗi tầng)
  // Phi Phủ: ném rìu bay 300 px, trúng con đầu (hoặc hết tầm) thì CẮM, bắn mảnh vỡ quạt 90 độ r 90, mảnh nào trúng cũng chảy máu 3 s (3/s) | Thiên Phủ (tuyệt chiêu): rìu ánh sáng giáng xuống điểm ngắm r 80, vết thương sâu chảy máu 6 s (8/s).
  const KR_DEF = [{ ten: 'Phách Lạc', hoi: 4, dur: 0.62, dame: 28, tam: 150, r: 35, chay: { giay: 3, dps: 4, key: 'pl' } },
    { ten: 'Toàn Phong Phủ', hoi: 7, dur: 0.7, dame: 10, tam: 160, r: 70, lao: 160, chay: { giay: 2, dps: 2, xep: true } },
    { ten: 'Phi Phủ', hoi: 9, dur: 0.4, dame: 25, tam: 300, r: 20, v: 480, no: 90, dameNo: 15, g: Math.PI / 4, chay: { giay: 3, dps: 3, key: 'pp' } },
    { ten: 'Thiên Phủ', hoi: 20, dur: 0.5, dame: 70, tam: 240, r: 80, chay: { giay: 6, dps: 8, key: 'tp' } }];
  // PHẠM VI + HỒI CHIÊU (người dùng giao mình chọn, 12/12/2026). tam = tầm (px thế giới), r = nửa bề rộng (lướt / đạn) hoặc bán kính nổ, hoi = hồi (s), v = tốc độ đạn (px/s). SÁT THƯƠNG + chí mạng vẫn là số TẠM chờ bảng chỉ số.
  // Kiếm đánh thường: quạt 120 độ, tầm KIEM_TAM = 95 px, nhịp KIEM_ATK_T = 0,5 s (bảng 🎯 đã duyệt). Nhất Thiểm lướt 1,5 lần tầm đánh; Kiếm Khí bay hơn 3 lần tầm đánh (đòn xa duy nhất); Phong Vũ vòng r 110; Thập Tự đặt xa tối đa 190 px.
  const KIEM_TAM = 95, KIEM_ATK_T = 0.5;
  const KS_DEF = [{ ten: 'Nhất Thiểm', hoi: 5, dur: 0.42, dame: 12, tam: 140, r: 28 }, { ten: 'Kiếm Khí', hoi: 7, dur: 0.36, dame: 12, tam: 300, r: 24, v: 460 },
    { ten: 'Phong Vũ', hoi: 10, dur: 0.64, dame: 8, tam: 110, r: 110 }, { ten: 'Thập Tự Trảm', hoi: 16, dur: 0.5, dame: 30, tam: 190, r: 90 }];
  // 4 KỸ NĂNG ĐAO (người dùng chốt 12/12/2026: Đao nhanh, công CAO, chí mạng TRUNG; kỹ năng giữ như đề xuất). Sát thương cao hơn Kiếm, chí mạng thấp hơn (vkCrit('dao')). SỐ LIỆU TẠM.
  // Cuồng Đao: 3 nhát nhanh quạt 150 độ, lao nhẹ | Liệt Phong: quét nửa vòng 180 độ, đẩy lùi mạnh | Nguyệt Đao: vầng trăng bay, trúng con đầu thì NỔ (không xuyên) | Trảm Sơn: bổ cực lớn xuống điểm ngắm. g = nửa góc quạt (rad), no = bán kính nổ.
  const KD_DEF = [{ ten: 'Cuồng Đao', hoi: 4, dur: 0.5, dame: 14, tam: 100, g: Math.PI * 75 / 180 }, { ten: 'Liệt Phong', hoi: 7, dur: 0.46, dame: 28, tam: 110, g: Math.PI / 2, lui: 2.2 },
    { ten: 'Nguyệt Đao', hoi: 9, dur: 0.4, dame: 36, tam: 260, r: 30, v: 380, no: 56 }, { ten: 'Trảm Sơn', hoi: 16, dur: 0.6, dame: 56, tam: 150, r: 85 }];
  // 4 KỸ NĂNG THƯƠNG (thiết kế 12/12/2026, người dùng duyệt "ổn"; Thương = ĐƯỜNG THẲNG: đâm, xuyên, dải; cả 4 ngắm theo HƯỚNG). SỐ LIỆU TẠM chờ bảng chỉ số. tam = dài (px), r = NỬA bề rộng (px), no = bán kính nổ.
  // Liên Thích: 5 mũi đâm liên hoàn dải 160 x 36, lao nhẹ | Phi Thương: ném thương bay xuyên 320 px, cắm cuối đường rồi nổ xung kích | Địa Thứ: gai đá trồi dọc dải thẳng 220, choáng 1 s | Long Xuyên (tuyệt chiêu): lao 140 px khoan xoáy dải 260 x 70, nổ cuối đường.
  const KT_DEF = [{ ten: 'Liên Thích', hoi: 5, dur: 0.7, dame: 12, tam: THUONG_TAM, r: THUONG_RONG }, { ten: 'Phi Thương', hoi: 8, dur: 0.4, dame: 30, tam: 320, r: 20, v: 520, no: 50, dameNo: 20 },
    { ten: 'Địa Thứ', hoi: 10, dur: 0.6, dame: 32, tam: 220, r: 26, choang: 1 }, { ten: 'Long Xuyên', hoi: 18, dur: 0.75, dame: 40, tam: 260, r: 35, no: 70, dameNo: 20, lao: 140 }];
  // BÚA đánh thường (bảng 🎯 đã duyệt): VÒNG TRÒN đập, tâm cách người 60 px, bán kính 55 px, nhịp 1,10 s (chậm nhất cận chiến), chạm ở 60% đòn. Công CAO NHẤT, chí mạng THẤP, tầm TRUNG, có CHOÁNG (ở kỹ năng; Rìu không choáng).
  // Vệt `bua-vet.png` (6 khung, nhuộm theo bậc): 2 khung đầu = búa giáng xuống, 4 khung sau = sóng chạm đất + bụi; ghim xuống tâm vòng đập (không quay theo hướng, chỉ lật trái / phải). Khung chạm đất (khung 3) rơi đúng lúc đòn chạm 60% nhờ BUA_VET_DT.
  const BUA_TAM = 60, BUA_R = 55, BUA_ATK_T = 1.10, BUA_CHAM = 0.60, BUA_DAME = 10;   // BUA_DAME: sát thương đòn thường - TẠM chờ bảng chỉ số (tay không / Rìu = 10)
  const BUA_VET_DT = 0.16, BV_S = 0.6, BV_RING = 0.16;                              // BUA_VET_DT: 1 khung vệt = 0,16 x nhịp (0,176 s); BV_S: co ảnh (vòng đá ~190 px -> ~114 px = vòng đập); BV_RING: tâm vòng đá thấp hơn tâm khung 16% chiều cao
  function drawVetBua() {
    for (const e of tkFx) {
      if (e.t < 0) continue;
      const L = Math.cos(e.a) < 0, d = diemDung(e.x, e.y - 10, e.x + Math.cos(e.a) * BUA_TAM, e.y - 10 + Math.sin(e.a) * BUA_TAM);
      kVe('vetB', Math.floor(e.t / (ATK_T * BUA_VET_DT)), d[0], d[1] + 8 - BV_RING * KS.vetB.fh * BV_S, L ? Math.PI : 0, BV_S, L ? -1 : 1, 0.95, 0.5);
    }
  }
  // 4 KỸ NĂNG BÚA (thiết kế 12/12/2026, người dùng duyệt; Búa = đập vùng TRÒN + CHOÁNG, không quét cung / quay vòng / nứt thẳng). SỐ LIỆU TẠM chờ bảng chỉ số. tam = tầm ngắm tối đa (px), r = bán kính vùng đập.
  // Chấn Địa: dậm tại chỗ, sóng tròn r 100, choáng 1,5 s | Liên Chấn: 3 cú đập tiến lên theo hướng ngắm (tâm cách nhau 70 px, r 55 mỗi cú), đẩy lùi | Thiên Cân: nhảy bổ xuống điểm ngắm (tối đa 200 px), r 80, choáng 2 s, lúc nhảy miễn sát thương | Sơn Băng (tuyệt chiêu): búa ánh sáng giáng xuống điểm ngắm (tối đa 220 px), r 110, choáng 3 s.
  const KB_DEF = [{ ten: 'Chấn Địa', hoi: 6, dur: 0.8, dame: 25, tam: 100, r: 100, choang: 1.5 },
    { ten: 'Liên Chấn', hoi: 8, dur: 0.9, dame: 14, tam: 255, r: 55, lui: 1.8 },
    { ten: 'Thiên Cân', hoi: 12, dur: 0.7, dame: 38, tam: 200, r: 80, choang: 2 },
    { ten: 'Sơn Băng', hoi: 22, dur: 0.8, dame: 80, tam: 220, r: 110, choang: 3 }];
  const KB_BUOC = 70, KB_T0 = 0.18, KB_DT = 0.18;                                   // Liên Chấn: mỗi cú tiến thêm 70 px; cú đập ở 0,18 / 0,36 / 0,54 s
  // ===== CUNG (12/12/2026; thiết kế đã duyệt ở THEM-VU-KHI.md BƯỚC 8; ảnh người dùng nhờ GPT vẽ; chờ duyệt trong game; SỐ LIỆU TẠM chờ bảng chỉ số) =====
  // Cung = TẦM XA nhất, nhanh, công thấp-trung, chí mạng trung-cao, ĐẠN BAY THẬT (mũi tên). HAI TAY: không khiên, không nút Đỡ (rig.hai()). Dáng đánh dùng nguyên dáng sẵn có (người dùng chốt: cứ dùng tư thế hiện tại).
  // Đòn thường: thả dây ở 50% đòn, mũi tên bay 650 px/s tới tối đa 380 px, trúng con đầu thì DỪNG, chạm vật cản thì dừng (diemDung). Không tiêu hao mũi tên. Tên bay ở mặt đất (x, y) và VẼ nâng lên CH_Y (cùng tầm thân).
  const CUNG_TAM = 300, CUNG_V = 650, CUNG_ATK_T = 0.45, CUNG_CHAM = 0.5, CUNG_DAME = 10, CUNG_R = 9;   // CUNG_DAME / vkCrit('cung'): TẠM chờ bảng chỉ số (tay không / Rìu = 10)
  // 4 KỸ NĂNG CUNG (số liệu TẠM). tam = tầm (px), r = nửa bề rộng đạn / bán kính vùng, g = nửa góc quạt (rad), lui = lùi (px), cham = làm chậm {giay, he}.
  // Liên Xạ: 3 mũi quạt ±12 độ, mỗi mũi trúng 1 con | Lộn Tiễn: lộn ngược lùi 120 px (miễn sát thương) rồi bắn 1 mũi + LÀM CHẬM 50% 2 s | Vũ Tiễn: mưa tên vòng r 90 xuống điểm ngắm (tối đa 300), 6 đợt trong 1,2 s | Lưu Tinh Tiễn (tuyệt chiêu): mũi tên ánh sáng bay 420 px xuyên mọi thú, chắc chắn chí mạng, cuối đường nổ r 100.
  const KC_DEF = [{ ten: 'Liên Xạ', hoi: 5, dur: 0.5, dame: 8, tam: 300, r: 9, v: CUNG_V, g: 12 * Math.PI / 180 },
    { ten: 'Lộn Tiễn', hoi: 8, dur: 0.7, dame: 16, tam: 300, r: 11, v: CUNG_V, lui: 120, cham: { giay: 2, he: 0.5 } },
    { ten: 'Vũ Tiễn', hoi: 12, dur: 0.5, dame: 7, tam: 250, r: 90, dot: 6 },
    { ten: 'Lưu Tinh Tiễn', hoi: 20, dur: 0.7, dame: 40, tam: 360, r: 20, v: 700, no: 100, dameNo: 35 }];
  const CH_Y = -24, CGB_S = 0.34, CGC_S = 0.5, LX_S = 0.95, LN_S = 0.85, VT_S = 0.95, LT_S = 0.95;   // CH_Y: tên bay cao hơn mặt đất; *_S: cỡ ảnh (CGB_S mũi tên bay, CGC_S chạm, LX_S Liên Xạ, LN_S Lộn Tiễn, VT_S Vũ Tiễn, LT_S Lưu Tinh)
  // NHẮM LẠI lúc vung (13/12/2026): chamP = tỉ lệ thời gian đòn tới lúc CHẠM; vanToc = tốc độ đạn (đoán trước chỗ thú sẽ đứng). Xem THU.nhamLai.
  const chamP = () => vkLoai() === 'boomerang' ? BM_CHAM : vkLoai() === 'no' ? NO_CHAM : vkLoai() === 'cung' ? CUNG_CHAM : vkLoai() === 'dao' ? DAO_CHAM : vkLoai() === 'thuong' ? THUONG_CHAM : vkLoai() === 'riu' ? RIU_CHAM : vkLoai() === 'bua' ? BUA_CHAM : 0.4;
  const vanToc = () => vkLoai() === 'cung' ? CUNG_V : vkLoai() === 'no' ? NO_V : 0;
  function quayVeMucTieu(tCho, doiDang) {                                          // chỉnh hướng đòn (pl.ax, pl.ay) về mục tiêu đang khóa; doiDang = true: đổi luôn mặt / dáng đứng. Trả về kết quả THU.nhamLai (có d = khoảng cách tới điểm ngắm) hoặc null
    const h = window.THU && THU.nhamLai ? THU.nhamLai(pl.x, pl.y, nhamR(), tCho, vanToc()) : null;
    if (h) { pl.ax = h.ax; pl.ay = h.ay; if (doiDang) { if (Math.abs(pl.ax) > 0.2) pl.face = pl.ax > 0 ? 1 : -1; setDir(pl.ax, pl.ay); } }
    return h;
  }
  const nhamR = () => vkLoai() === 'cung' ? CUNG_TAM : vkLoai() === 'no' ? NO_TAM : vkLoai() === 'boomerang' ? BM_TAM : ATK_NHAM_R;                   // tầm tự quay đòn về phía mục tiêu: Cung bắn xa nên nhắm xa hơn
  function cungBan() {                                                              // đòn thường: thả dây -> 1 mũi tên theo hướng đánh (pl.ax, pl.ay)
    skDan.push({ w: 'cung', k: 0, x: pl.x + pl.ax * 16, y: pl.y + pl.ay * 8, ax: pl.ax, ay: pl.ay, d: 0, t: 0, daTrung: new Set(), xuyen: cungXuyen() });
  }
  function skTickCung(S, dt) {                                                      // kỹ năng CUNG đang tung (xem KC_DEF); Vũ Tiễn ngắm điểm (S.dist), 3 kỹ năng còn lại ngắm hướng
    const D = KC_DEF[S.i];
    if (S.i === 0) {                                                                // Liên Xạ: ở 0,1 s bắn 3 mũi cùng lúc quạt hẹp
      if (!S.ok && S.t >= 0.1) {
        S.ok = true; skFx.push({ w: 'cung', i: 4, t: 0, ax: S.ax, ay: S.ay }); const a0 = Math.atan2(S.ay, S.ax);
        for (let j = -1; j <= 1; j++) { const a = a0 + j * D.g, cx = Math.cos(a), cy = Math.sin(a); skDan.push({ w: 'cung', k: 1, x: pl.x + cx * 16, y: pl.y + cy * 8, ax: cx, ay: cy, d: 0, t: 0, daTrung: new Set() }); }
        if (cungLv5(0)) for (const j of [-2, 2]) { const a = a0 + j * D.g, cx = Math.cos(a), cy = Math.sin(a); skDan.push({ w: 'cung', k: 1, he: 0.5, x: pl.x + cx * 16, y: pl.y + cy * 8, ax: cx, ay: cy, d: 0, t: 0, daTrung: new Set() }); }   // cấp 5: thêm 2 mũi 50%
      }
    } else if (S.i === 1) {                                                         // Lộn Tiễn: 0,3 s đầu lộn ngược lùi D.lui px (miễn sát thương), rồi bắn 1 mũi làm chậm
      if (S.t < 0.3) { pl.invuln = true; tryMove(-S.ax * D.lui / 0.3 * dt, -S.ay * D.lui / 0.3 * dt); }
      if (!S.ok) { S.ok = true; skFx.push({ w: 'cung', i: 5, t: 0, ax: S.ax, ay: S.ay }); }
      if (!S.n && S.t >= 0.3) { S.n = 1; skDan.push({ w: 'cung', k: 2, x: pl.x + S.ax * 16, y: pl.y + S.ay * 8, ax: S.ax, ay: S.ay, d: 0, t: 0, daTrung: new Set() }); }
      if (S.n === 1 && S.t >= 0.45 && cungLv5(1)) { S.n = 2; skDan.push({ w: 'cung', k: 2, chac: true, x: pl.x + S.ax * 16, y: pl.y + S.ay * 8, ax: S.ax, ay: S.ay, d: 0, t: 0, daTrung: new Set() }); }   // cấp 5: thêm 1 mũi chí mạng chắc chắn
    } else if (S.i === 2) {                                                         // Vũ Tiễn: đặt vùng mưa tên tại điểm ngắm (bị vật cản chặn thì dừng trước vật), 6 đợt (xem cungFx)
      if (!S.ok) { S.ok = true; const L = Math.min(S.dist, D.tam), dd = diemDung(pl.x, pl.y, pl.x + S.ax * L, pl.y + S.ay * L); skFx.push({ w: 'cung', i: 2, t: 0, x: dd[0], y: dd[1], n: 0, to: cungLv5(2) ? 1.3 : 1 }); }
    } else {                                                                        // Lưu Tinh Tiễn: gom sáng 0,3 s rồi bắn mũi tên ánh sáng xuyên mọi thú (xem cungDan)
      if (!S.ok) { S.ok = true; skFx.push({ w: 'cung', i: 6, t: 0, ax: S.ax, ay: S.ay }); }
      if (!S.n && S.t >= 0.3) { S.n = 1; skDan.push({ w: 'cung', k: 3, x: pl.x + S.ax * 20, y: pl.y + S.ay * 8, ax: S.ax, ay: S.ay, d: 0, t: 0, daTrung: new Set() }); }
    }
  }
  function cungDan(q, dt) {                                                         // mũi tên bay (k 0 thường, 1 Liên Xạ, 2 Lộn Tiễn, 3 Lưu Tinh). Thường / Liên Xạ / Lộn Tiễn: trúng con đầu thì DỪNG; Lưu Tinh xuyên mọi thú, hết tầm hoặc chạm vật thì NỔ. Trả true khi xong
    const k = q.k, D = k === 0 ? null : KC_DEF[k === 1 ? 0 : k === 2 ? 1 : 3];
    const v = k === 0 ? CUNG_V : D.v, tam = k === 0 ? CUNG_TAM : D.tam, r = k === 0 ? CUNG_R : D.r, dame = k === 0 ? CUNG_DAME : D.dame;
    const px = q.x, py = q.y, st = Math.min(v * dt, tam - q.d); q.t += dt;
    const dd = diemDung(px, py, px + q.ax * st, py + q.ay * st);                    // chạm tường / vật thì dừng ngay trước vật
    q.x = dd[0]; q.y = dd[1]; q.d += Math.hypot(q.x - px, q.y - py);
    const o = { t: 'doan', x1: px, y1: py, x2: q.x, y2: q.y, w: r }; if (k === 2) o.cham = D.cham;
    const ntC = k === 0 ? cungGhim() : null; o.mui = true; if (ntC) { o.cham = { giay: ntC.giay, he: 1 - ntC.cham }; o.chamXs = ntC.xs; }   // Ghim Chân (chỉ đòn thường)
    const n = gay(o, dame * (q.he || 1), q.daTrung, k === 3 || q.chac ? 1 : vkCrit('cung'), KS_CRIT_X);
    if (ntC && o.procN) { pl.nhanhT = ntC.giay; pl.nhanhK = 1 + ntC.chay; }                  // làm chậm được địch thì người chạy nhanh hơn           // Lưu Tinh Tiễn: chắc chắn chí mạng
    const het = dd[2] || q.d >= tam - 0.01;
    if (k === 3) { if (!het) return false; gay({ t: 'tron', x: q.x, y: q.y, r: D.no }, D.dameNo, null, 1, KS_CRIT_X); skFx.push({ w: 'cung', i: 3, t: 0, x: q.x, y: q.y, ax: q.ax }); cungNo2Moi(q.x, q.y); return true; }
    if (q.xuyen && n === 1 && !het) { q.xuyen = false; skFx.push({ w: 'tt', k: 'ttTienXuyen', t: 0, d: 0.28, x: q.x, y: q.y + CH_Y, ang: Math.atan2(q.ay, q.ax), rong: 100 }); return false; }   // Tiễn Xuyên: bay tiếp tới con thứ hai
    if (n > 0 || het) { skFx.push({ w: 'cung', i: k === 2 ? 1 : 0, t: 0, x: q.x, y: q.y, ax: q.ax, ay: q.ay }); return true; }
    return false;
  }
  function cungFx(f) {                                                              // cập nhật hiệu ứng Cung mỗi khung; trả true khi xong để xoá
    if (f.i === 2) { const D = KC_DEF[2]; while (f.n < D.dot && f.t >= 0.2 + f.n * 0.2) { f.n++; gay({ t: 'tron', x: f.x, y: f.y, r: D.r * f.to, cham: f.to > 1 ? { giay: 0.5, he: 0.8 } : null }, D.dame, null, vkCrit('cung'), KS_CRIT_X); } return f.t >= 1.5; }   // Vũ Tiễn: 6 đợt ở 0,2 / 0,4 ... 1,2 s, mỗi đợt trúng lại cả vùng
    return f.t >= (f.i === 0 ? 0.27 : f.i === 1 ? 0.4 : f.i === 3 ? 0.6 : f.i === 4 ? 0.5 : 0.3);
  }
  function drawCungDan(q) {
    const a = Math.atan2(q.ay, q.ax), fl = q.ax < 0 ? -1 : 1;
    if (q.k === 3) kVe('luuC', 2, q.x, q.y + CH_Y, a, LT_S, fl, 1, 0.9, true);
    else kVe('bayC', Math.floor(q.t / 0.07) % 3, q.x, q.y + CH_Y, a, CGB_S, fl, 1, 0.82, q.k === 2);
  }
  function drawCungFx(f) {
    const a = Math.atan2(f.ay || 0, f.ax || 1), L = Math.cos(a) < 0, fl = L ? -1 : 1, bx = pl.x, by = pl.y + TK_BODY;
    if (f.i === 0) kVe('chamC', Math.min(2, Math.floor(f.t / 0.09)), f.x, f.y + CH_Y, L ? Math.PI : 0, CGC_S, fl, 0.95, 0.58);                      // mũi tên chạm: loé sáng + vòng gợn
    else if (f.i === 1) kVe('lonC', 4 + Math.min(1, Math.floor(f.t / 0.2)), f.x, f.y + CH_Y, 0, LN_S, 1, 1, 0.5, true);                          // Lộn Tiễn trúng: vòng + tinh thể làm chậm
    else if (f.i === 2) { const sc = VT_S * f.to * kBoost(); kVe('vuC', Math.min(5, Math.floor(f.t / 1.5 * 6)), f.x, f.y - 0.2 * KS.vuC.fh * sc, 0, VT_S * f.to, 1, 1, 0.5, true); }   // Vũ Tiễn: tâm vòng đất cách tâm khung ~20% chiều cao
    else if (f.i === 3) { const sc = LT_S * kBoost(); kVe('luuC', 3 + Math.min(2, Math.floor(f.t / 0.2)), f.x, f.y + CH_Y, L ? Math.PI : 0, LT_S, fl, 1, 0.5, true); }   // Lưu Tinh nổ: loé + vòng + mảnh sáng
    else if (f.i === 4) kVe('lienC', Math.min(5, Math.floor(f.t / 0.5 * 6)), bx + Math.cos(a) * 8, by + Math.sin(a) * 8, a, LX_S, fl, 0.9, 0.27, true);   // Liên Xạ: chùm sáng toả ra từ tay
    else if (f.i === 5) kVe('lonC', Math.min(2, Math.floor(f.t / 0.1)), bx, by + 12, a, LN_S, fl, 0.95, 0.35, true);                            // Lộn Tiễn: xoáy gió lúc lộn
    else kVe('luuC', Math.min(1, Math.floor(f.t / 0.15)), bx + Math.cos(a) * 8, by + Math.sin(a) * 8, a, LT_S, fl, 0.95, 0.3, true);             // Lưu Tinh: gom ánh sáng
  }
  // ===== BOOMERANG (12/12/2026; thiết kế ở THEM-VU-KHI.md BƯỚC 10; chờ duyệt trong game; SỐ LIỆU TẠM) =====
  // Ném ra rồi bay về, trúng cả đi lẫn về. Nội tại ĐÀ XOAY: lượt về mạnh hơn 30%. Chưa về thì chưa ném lại. Cầm một tay (khiên được).
  // Vệt sáng kéo dài sau lưỡi = các vị trí cũ của nó (mảng cố định BM_VET điểm mỗi lưỡi, tạo lúc ném).
  const BM_TAM = 300, BM_T = 0.45, BM_ATK_T = 0.80, BM_CHAM = 0.40, BM_DAME = 10, BM_R = 20, BM_CONG = 30, BM_VET = 18;
  const KM_DEF = [{ ten: 'Song Nguyệt', hoi: 6, dur: 0.45, dame: 14, giao: 20, giaoR: 45, tam: 300, r: 30, cong: 45 },
    { ten: 'Lốc Xoáy', hoi: 10, dur: 0.45, dame: 6, nhip: 6, giay: 1.5, tam: 260, r: 70, hut: 130, v: 620 },
    { ten: 'Liên Hoàn', hoi: 9, dur: 0.45, dame: 22, so: 5, nay: 300, tam: 300, r: 14, v: 760 },
    { ten: 'Nhật Nguyệt Luân', hoi: 22, dur: 0.45, dame: 35, giay: 1.6, vong: 2, r0: 60, tam: 180, r: 180, day: 110 }];
  const boom = [];
  function boomMoi(k, o) {
    const q = Object.assign({ k, t: 0, x: pl.x, y: pl.y, sx: pl.x, sy: pl.y, ax: pl.ax, ay: pl.ay, pha: 0, daTrung: new Set(), vet: new Float32Array(BM_VET * 2), n: 0, vt: 0, xong: false }, o);
    boom.push(q); return q;
  }
  // ===== THÔNG THẠO bước 3b - BOOMERANG (17/12/2026): Đà Xoay, Dội Liên Hoàn, Gió Xoáy, Vòng Tử Thần + 4 hiệu ứng cấp 5 =====
  const BM_GIO_R = 55, BM_VTT_R = 130, BM_VTT_CD = 5;                                              // bán kính vùng Gió Xoáy | vòng Tử Thần | giây giữa 2 lần quét
  function bmC() { return window.THONGTHAO && vkLoai() === 'boomerang' ? THONGTHAO.chiSo('boomerang') : null; }
  function bmLv5(i) { const c = bmC(); return !!(c && c.kn[i].dacBiet); }
  function bmNt() {                                                                                // Đà Xoay: lượt về +20%, dội +15%, tầm dội +100 px (cấp / 5)
    const nt = ntVk('boomerang'), c = bmC(); if (!nt) return null;
    const k = c ? c.noiTai / 5 : 0; return { them: nt.them + 0.2 * k, doi: nt.doi + 0.15 * k, tam: nt.tam + 100 * k };
  }
  function bmSoDoi() {                                                                             // Dội Liên Hoàn: 1 lên 3 con (cấp lẻ: phần dư tính theo xác suất)
    const c = bmC(), v = c ? 2 * c.r1 / 5 : 0; return 1 + Math.floor(v) + (Math.random() < v % 1 ? 1 : 0);
  }
  function bmDoi(q, dm, tam) {                                                                     // dội chuỗi từ lưỡi đang về: mỗi con 1 lần, không tự dội tiếp
    let x = q.x, y = q.y;
    for (let n = bmSoDoi(); n > 0; n--) {
      const b = THU.timThu(x, y, tam, q.daTrung); if (!b) return;
      q.daTrung.add(b); THU.danhMot(b, dm, x, y, vkCrit('boomerang'), KS_CRIT_X); x = b.x; y = b.y; skFx.push({ w: 'boom', i: 2, t: 0, x, y });
    }
  }
  function bmVongTuThan(dm) {                                                                      // Tuyệt kỹ: lưỡi đòn thường về tới tay thì quét 1 vòng quanh người
    const c = bmC(); if (!c || !c.tuyetKy || ktS.ttCd > 0) return;
    ktS.ttCd = BM_VTT_CD; chuNoi(pl.x, pl.y - 74, 'Vòng Tử Thần', '#d8b8ff');
    skFx.push({ w: 'boom', i: 3, t: 0, x: pl.x, y: pl.y, r: BM_VTT_R });
    gay({ t: 'tron', x: pl.x, y: pl.y, r: BM_VTT_R }, dm, null, vkCrit('boomerang'), KS_CRIT_X);
  }
  function bmCapNhat(dt) {
    ktS.ttCd = Math.max(0, ktS.ttCd - dt);
    const c = bmC(); if (!c || !(c.r2 > 0) || !window.THU || !THU.lamCham) return;                  // Gió Xoáy: quanh mỗi lưỡi đang bay làm chậm 25% (cấp / 5)
    for (const q of boom) if (!q.xong) THU.lamCham(q.x, q.y, BM_GIO_R, 0.3, 1 - 0.25 * c.r2 / 5);
  }
  const boomChuaVe = () => boom.some(q => q.k === -1 && !q.xong);
  function boomNem() { if (!boomChuaVe()) boomMoi(-1, { cong: BM_CONG }); }
  function skTickBoom(S) {
    if (S.ok || S.t < 0.1) return; S.ok = true;
    const o = { ax: S.ax, ay: S.ay };
    if (S.i === 0) { const cap = { n: 0, ve: 0, no: bmLv5(0) }; boomMoi(0, Object.assign({ cong: KM_DEF[0].cong, cap }, o)); boomMoi(0, Object.assign({ cong: -KM_DEF[0].cong, cap }, o)); }
    else if (S.i === 1) { const D = KM_DEF[1], L = Math.min(S.dist, D.tam), dd = diemDung(pl.x, pl.y, pl.x + S.ax * L, pl.y + S.ay * L); const to = bmLv5(1); boomMoi(1, Object.assign({ ex: dd[0], ey: dd[1], nh: 0, giay: D.giay + (to ? 1 : 0), nhip: Math.round(D.nhip * (D.giay + (to ? 1 : 0)) / D.giay), hut: D.hut * (to ? 1.25 : 1) }, o)); }
    else if (S.i === 2) boomMoi(2, Object.assign({ dich: window.THU && THU.timThu ? THU.timThu(pl.x, pl.y, KM_DEF[2].tam, null, S.ax, S.ay) : null, so: 0, hop: 0, toiDa: KM_DEF[2].so + (bmLv5(2) ? 2 : 0) }, o));
    else boomMoi(3, Object.assign({ goc: Math.atan2(S.ay, S.ax), vong: -1, soVong: KM_DEF[3].vong + (bmLv5(3) ? 1 : 0) }, o));
  }
  function boomQuayVe(q) { q.pha = 1; q.t = 0; q.ex = q.x; q.ey = q.y; q.daTrung = new Set(); }
  function boomNo(x, y) { skFx.push({ w: 'boom', i: 0, t: 0, x, y }); }
  function boomBay(q, dt) {                                                        // cập nhật 1 lưỡi; đặt q.xong khi đã về tay
    q.t += dt;
    const px = q.x, py = q.y, nx = -q.ay, ny = q.ax, k = q.k;
    if (k === 3) {                                                                  // Nhật Nguyệt Luân: xoáy 2 vòng quanh người, mở rộng dần
      const D = KM_DEF[3], giayVong = D.giay / D.vong, p = Math.min(1, q.t / D.giay), luot = Math.min(q.soVong, q.t / giayVong), ang = q.goc + luot * Math.PI * 2, rad = D.r0 + (D.tam - D.r0) * p;
      q.x = pl.x + Math.cos(ang) * rad; q.y = pl.y + Math.sin(ang) * rad;
      const v = Math.min(q.soVong - 1, Math.floor(luot)); if (v !== q.vong) { q.vong = v; q.daTrung = new Set(); }
      gay({ t: 'quat', x: pl.x, y: pl.y, ax: Math.cos(ang), ay: Math.sin(ang), r: rad + 35, g: 0.45, day: v >= D.vong ? D.day : 0 }, D.dame, q.daTrung, vkCrit('boomerang'), KS_CRIT_X);
      if (luot >= q.soVong) { q.xong = true; skFx.push({ w: 'boom', i: 3, t: 0, x: pl.x, y: pl.y }); if (window.THU && THU.dayRa) THU.dayRa(pl.x, pl.y, D.tam + 30, D.day); }
      return;
    }
    if (q.pha === 1) {                                                              // LƯỢT VỀ: đuổi theo người
      const p = Math.min(1, q.t / BM_T), e = p * p, c = (k === -1 ? -q.cong : k === 0 ? q.cong : 0) * Math.sin(Math.PI * p);
      q.x = q.ex + (pl.x - q.ex) * e + nx * c; q.y = q.ey + (pl.y - q.ey) * e + ny * c;
      if (k === -1 || k === 0) {                                                      // lượt về
        const ntB = k === -1 ? bmNt() : null, dmV = k === -1 ? Math.round(BM_DAME * (1 + (ntB ? ntB.them : 0))) : KM_DEF[0].dame;   // Đà Xoay: chỉ đòn thường
        const nv = gay({ t: 'doan', x1: px, y1: py, x2: q.x, y2: q.y, w: k === 0 ? KM_DEF[0].r : BM_R }, dmV, q.daTrung, vkCrit('boomerang'), KS_CRIT_X);
        if (nv > 0 && ntB && window.THU) { if (!q.daBao) { q.daBao = true; chuNoi(q.x, q.y - 74, 'Đà Xoay', '#9ff0d0'); } bmDoi(q, Math.round(dmV * ntB.doi), ntB.tam); }   // dội sang con gần (Thông thạo: tới 3 con)
      }
      if (p >= 1) {
        q.xong = true;
        if (k === -1) { const nt = bmNt(); bmVongTuThan(Math.round(BM_DAME * (1 + (nt ? nt.them : 0)))); }
        else if (k === 0 && q.cap.no && ++q.cap.ve === 2) { const D = KM_DEF[0]; skFx.push({ w: 'boom', i: 1, t: 0, x: q.x, y: q.y }); gay({ t: 'tron', x: q.x, y: q.y, r: D.giaoR }, D.giao * 0.6, null, vkCrit('boomerang'), KS_CRIT_X); }   // cấp 5: hai lưỡi giao nhau lần nữa ở tay
      }
      return;
    }
    if (k === -1 || k === 0) {                                                      // lượt đi đường cong
      const p = Math.min(1, q.t / BM_T), u = Math.sin(p * Math.PI / 2) * BM_TAM, c = q.cong * Math.sin(Math.PI * p);
      const dd = diemDung(px, py, q.sx + q.ax * u + nx * c, q.sy + q.ay * u + ny * c);
      q.x = dd[0]; q.y = dd[1];
      const n = gay({ t: 'doan', x1: px, y1: py, x2: q.x, y2: q.y, w: k === 0 ? KM_DEF[0].r : BM_R }, k === -1 ? BM_DAME : KM_DEF[0].dame, q.daTrung, vkCrit('boomerang'), KS_CRIT_X);
      if (n > 0) boomNo(q.x, q.y);
      if (p >= 1 || dd[2]) {
        if (k === 0 && ++q.cap.n === 2) {                                           // hai lưỡi gặp nhau: nổ chữ X
          const D = KM_DEF[0]; skFx.push({ w: 'boom', i: 1, t: 0, x: q.x, y: q.y });
          gay({ t: 'tron', x: q.x, y: q.y, r: D.giaoR }, D.giao, null, vkCrit('boomerang'), KS_CRIT_X);
        }
        boomQuayVe(q);
      }
    } else if (k === 1) {                                                           // Lốc Xoáy: bay tới điểm ngắm, xoay hút, rồi về
      const D = KM_DEF[1];
      if (q.pha === 0) {
        const dx = q.ex - px, dy = q.ey - py, d = Math.hypot(dx, dy), st = D.v * dt;
        if (d <= st) { q.x = q.ex; q.y = q.ey; q.pha = 2; q.t = 0; } else { q.x = px + dx / d * st; q.y = py + dy / d * st; }
      } else {
        if (window.THU && THU.hutVao) THU.hutVao(q.x, q.y, D.r + 20, q.hut * dt);
        while (q.nh < q.nhip && q.t >= (q.nh + 0.5) * q.giay / q.nhip) { q.nh++; gay({ t: 'tron', x: q.x, y: q.y, r: D.r }, D.dame, null, vkCrit('boomerang'), KS_CRIT_X); }
        if (q.t >= q.giay) boomQuayVe(q);
      }
    } else {                                                                        // Liên Hoàn: nảy qua tối đa D.so con
      const D = KM_DEF[2]; q.hop += dt;
      let tx, ty;
      if (q.dich) { tx = q.dich.x; ty = q.dich.y; } else { tx = q.sx + q.ax * D.tam; ty = q.sy + q.ay * D.tam; }
      const dx = tx - px, dy = ty - py, d = Math.hypot(dx, dy), st = D.v * dt, toi = d <= st + 4;
      const dd = diemDung(px, py, toi ? tx : px + dx / d * st, toi ? ty : py + dy / d * st); q.x = dd[0]; q.y = dd[1];
      if (q.dich && (toi || Math.hypot(tx - q.x, ty - q.y) <= D.r)) {
        q.daTrung.add(q.dich); THU.danhMot(q.dich, D.dame * Math.pow(0.8, Math.max(0, q.so + 1 - D.so)), px, py, vkCrit('boomerang'), KS_CRIT_X); skFx.push({ w: 'boom', i: 2, t: 0, x: q.x, y: q.y });
        q.so++; q.hop = 0; q.dich = q.so < q.toiDa ? THU.timThu(q.x, q.y, D.nay, q.daTrung) : null;
        if (!q.dich) boomQuayVe(q);
      } else if (toi || dd[2] || q.hop > 0.8) boomQuayVe(q);
    }
  }
  function boomUpdate(dt) {
    const l = vkLoai();
    if (boom.length && (l !== 'boomerang' || pl.act === 'death' || pl.mount)) boom.length = 0;
    for (let j = boom.length - 1; j >= 0; j--) {
      const q = boom[j]; if (!q.xong) boomBay(q, dt);
      q.vt += dt;
      if (q.vt >= 1 / 70) {                                                        // ghi vệt; đã về thì vệt ngắn dần rồi mất
        q.vt = 0;
        if (q.xong) q.n -= 2; else { q.vet.copyWithin(2, 0); q.vet[0] = q.x; q.vet[1] = q.y; if (q.n < BM_VET) q.n++; }
      }
      if (q.xong && q.n <= 1) boom.splice(j, 1);
    }
    if (rig && rig.vk) rig.vk.an = boom.some(q => !q.xong);                        // đang bay thì tay trống
  }
  const BM_S = 0.3, BM_LOC_S = 0.62, BM_TO_S = 0.5;                                // cỡ ảnh: lưỡi thường, lốc xoáy, lưỡi khổng lồ
  // HÌNH THẬT của Boomerang (đúng bậc đang cầm) vẽ ĐÈ lên chỗ boomerang trắng trong khung VFX (người dùng yêu cầu 12/12/2026). VFX giữ nguyên.
  // Khung bay: hình thật đặt đúng tâm đạn và xoay liên tục. BM_CHO[tấm][khung] = [tâm x, tâm y (px trong khung), dài đầu-tới-đầu (px), góc (độ; 0 = hình "<" như ảnh gốc)]. Đổi ảnh VFX thì đo lại.
  const BM_CHO = { boomT: { 3: [86, 116, 98, -45] }, boomH: { 3: [155, 95, 92, -45], 4: [133, 99, 76, -90] } };   // chỉ còn khung trúng đòn; khung BAY đã xoá boomerang trắng (tools/boomerang_cat_hieu_ung.py)
  const BM_XOAY = 20;                                                              // tốc độ xoay của hình thật khi bay (rad/giây, ~3 vòng/giây)
  const bmAnh = [];
  function boomHinh(x, y, dai, goc, al) {                                          // vẽ boomerang thật: tâm tại (x, y), dài `dai` px thế giới, xoay goc (rad)
    const b = kBac(), tt = window.VU_KHI_ANH && VU_KHI_ANH.boomerang; if (!tt) return;
    const a = bmAnh[b] || (bmAnh[b] = Object.assign(new Image(), { src: ASSET + 'vu-khi/boomerang-' + String(b).padStart(2, '0') + '.png' }));
    if (!a.complete || !a.naturalWidth) return;
    const gh = tt.goc[b - 1][1], s = 1.3 * dai / gh;                                   // hình thật nằm giữa ngang, sát đáy khung
    ctx.save(); ctx.globalAlpha = al == null ? 1 : al; ctx.translate(x, y); ctx.rotate(goc); ctx.drawImage(a, -tt.w * s / 2, -(tt.h - gh / 2) * s, tt.w * s, tt.h * s); ctx.restore();
  }
  function boomVe(k, i, x, y, sc, al, bs, xoay, dai) {                           // xoay (rad) + dai (px): khung bay, hình thật xoay tại tâm (x, y)                                        // khung VFX + boomerang thật đè lên
    kVe(k, i, x, y, 0, sc, 1, al, 0.5, bs);
    if (xoay != null) { boomHinh(x, y, dai, xoay, al); return; }
    const c = BM_CHO[k] && BM_CHO[k][i], S = KS[k]; if (!c) return;
    const s = sc * (bs ? kBoost() : 1);
    boomHinh(x + (c[0] - S.fw / 2) * s, y + (c[1] - S.fh / 2) * s, c[2] * s * 1.12, c[3] * Math.PI / 180, al);
  }
  function boomVet(q, rong) {                                                      // vệt sáng thuôn dần phía sau
    if (q.n < 2) return;
    const col = TIER_COL[kBac() - 1], v = q.vet;
    ctx.save(); ctx.lineCap = 'round';
    for (let pass = 0; pass < 2; pass++) {
      ctx.strokeStyle = pass ? '#ffffff' : col;
      for (let i = q.n - 1; i > 0; i--) {
        const f = 1 - (i - 1) / (q.n - 1);
        ctx.globalAlpha = pass ? 0.75 * f * f : 0.62 * f; ctx.lineWidth = Math.max(1, (pass ? rong * 0.34 : rong) * f);
        ctx.beginPath(); ctx.moveTo(v[i * 2], v[i * 2 + 1] + CH_Y); ctx.lineTo(v[i * 2 - 2], v[i * 2 - 1] + CH_Y); ctx.stroke();
      }
    }
    ctx.restore();
  }
  function drawBoom() {
    for (const q of boom) {
      const k = q.k, fr = Math.floor(q.t / 0.05) % 3, y = q.y + CH_Y;
      boomVet(q, k === 3 ? 34 * kBoost() : k === -1 ? 13 : 16);
      if (q.xong) continue;
      const gio3 = bmC(); if (gio3 && gio3.r2 > 0) ttVe('ttGio', Math.floor(q.t / 0.08) % 3, q.x, q.y, BM_GIO_R * 2, 0.7);   // Gió Xoáy
      if (k === 1 && q.pha === 2) boomVe('boomL', q.t < 0.1 ? 1 : q.t > q.giay - 0.15 ? 4 : 2 + Math.floor(q.t / 0.08) % 2, q.x, y, BM_LOC_S, 0.95, true, q.t * 30, 50 * kBoost());
      else if (k === 2) boomVe('boomH', fr === 1 ? 2 : 0, q.x, y, BM_S * 1.1, 1, true, q.t * BM_XOAY, 42);
      else if (k === 3) {
        if (q.t < 0.25) kVe('boomN', 0, pl.x, pl.y + CH_Y, 0, BM_TO_S * 1.4, 1, 0.8, 0.5, true);
        kVe('boomN', 2 + Math.floor(q.t / 0.06) % 2, q.x, y, 0, BM_TO_S, 1, 1, 0.5, true);
        boomHinh(q.x, y, 96 * kBoost(), q.t * 16);                              // lưỡi khổng lồ: hình thật xoay giữa vòng trống đồng
      } else boomVe('boomT', fr, q.x, y, k === 0 ? BM_S * 1.15 : BM_S, 1, k === 0, (q.cong < 0 ? -1 : 1) * q.t * BM_XOAY + q.pha * 2, k === 0 ? 44 : 40);
    }
  }
  function drawBoomFx(f) {
    const p = Math.min(2, Math.floor(f.t / 0.12)), y = f.y + CH_Y;
    if (f.i === 0) boomVe('boomT', 3 + p, f.x, y, BM_S, 0.95);
    else if (f.i === 1) kVe('boomD', 3 + p, f.x, y, 0, 0.55, 1, 1, 0.5, true);
    else if (f.i === 2) boomVe('boomH', 3 + p, f.x, y, 0.36, 1, true);
    else kVe('boomN', f.t < 0.18 ? 4 : 5, f.x, y, 0, (f.r || KM_DEF[3].tam) * 2 / KS.boomN.fw, 1, f.t < 0.18 ? 0.85 : 0.6, 0.5);
  }
  function boomVach(i, D, bx, by, ang) {                                           // vạch báo khi kéo ngắm (ctx đã đặt màu / nét đứt trong skVach)
    if (i === 3) { ctx.globalAlpha = 0.22; ctx.beginPath(); ctx.arc(pl.x, pl.y - 6, D.r, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 0.9; ctx.stroke(); return; }
    if (i === 1) {
      const d = Math.max(40, Math.min(1, ka.len / KA_MAX) * D.tam), dd = diemDung(pl.x, pl.y, pl.x + ka.dx * d, pl.y + ka.dy * d);
      ctx.globalAlpha = 0.28; ctx.beginPath(); ctx.arc(dd[0], dd[1], D.r, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 0.9; ctx.stroke(); ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(dd[0], dd[1]); ctx.stroke(); return;
    }
    ctx.translate(bx, by); ctx.rotate(ang);
    if (i === 0) { ctx.globalAlpha = 0.25; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(D.tam / 2, -D.cong * 2, D.tam, 0); ctx.quadraticCurveTo(D.tam / 2, D.cong * 2, 0, 0); ctx.fill(); ctx.globalAlpha = 0.9; ctx.stroke(); }
    else { ctx.globalAlpha = 0.3; ctx.fillRect(0, -D.r, D.tam, D.r * 2); ctx.globalAlpha = 0.9; ctx.strokeRect(0, -D.r, D.tam, D.r * 2); }
  }

  // ===== NỎ (12/12/2026; thiết kế đã duyệt ở THEM-VU-KHI.md BƯỚC 9; chờ duyệt trong game; SỐ LIỆU TẠM) =====
  // Bắn CHẬM, công CAO, hai tay. Mọi đòn Nỏ PHÁ GIÁP: thú trúng nhận thêm 20% sát thương trong 3 s (thu.js). Đòn thường + Tên Nổ + Tên Đẩy Lùi trúng 1 con; Tụ Lực xuyên; Nỏ Thần 3 đợt quạt 120 độ.
  const NO_TAM = 350, NO_V = 1000, NO_ATK_T = 1.30, NO_CHAM = 0.30, NO_DAME = 10, NO_R = 9;
  const phaGiapNt = () => { const nt = ntVk('no'), c = noC(), k = c ? c.noiTai / 5 : 0; return nt ? { he: 1 + nt.them + 0.2 * k, giay: nt.giay + 1.5 * k } : null; };   // Phá Giáp: chỉ đòn thường
  const KN_DEF = [{ ten: 'Tên Nổ', hoi: 6, dur: 0.45, dame: 30, tam: 350, r: 11, no: 70 },
    { ten: 'Tên Đẩy Lùi', hoi: 8, dur: 0.45, dame: 20, tam: 350, r: 13, day: 120 },
    { ten: 'Tụ Lực Xuyên Giáp', hoi: 11, dur: 0.45, dame: 30, dameMax: 55, tu: 1.2, tam: 350, r: 18 },
    { ten: 'Nỏ Thần', hoi: 22, dur: 1.55, dame: 30, tam: 350, r: 60, g: Math.PI / 3, dot: [0.45, 0.8, 1.15], day: 90 }];
  // ===== THÔNG THẠO bước 3a (17/12/2026): áp chỉ số chung + kỹ năng cấp 1-4 vào bảng *_DEF của 8 vũ khí =====
  // Mỗi kỹ năng: cấp 1 và 3 = +10% sát thương (dame / dameMax / giao / dameNo), cấp 2 và 4 = -8% hồi chiêu; cộng nút Hồi chiêu chung (-3% / cấp). TRẦN giảm hồi chiêu tổng 35% (người dùng chốt; phần Hồi Kiếm ở bước 3b cũng tính vào trần).
  // Giá trị gốc cất ở D._g, mỗi lần nâng / tẩy tính lại từ gốc (không cộng chồng). HUD hồi chiêu và skCast đọc thẳng D.hoi nên tự theo.
  const TT_TRAN_HOI = 35, TT_TRUONG_DAME = ['dame', 'dameMax', 'giao', 'dameNo'];
  ttDefs = { kiem: KS_DEF, dao: KD_DEF, riu: KR_DEF, bua: KB_DEF, thuong: KT_DEF, cung: KC_DEF, no: KN_DEF, boomerang: KM_DEF };
  function ttApBang() {
    if (!ttDefs || !window.THONGTHAO) return;
    const v = THONGTHAO.ver(); if (v === ttBanV) return; ttBanV = v;
    Object.keys(ttDefs).forEach(l => {
      const c = THONGTHAO.chiSo(l);
      ttDefs[l].forEach((D, i) => {
        const g = D._g || (D._g = { hoi: D.hoi }); TT_TRUONG_DAME.forEach(f => { if (D[f] !== undefined && g[f] === undefined) g[f] = D[f]; });
        const k = c.kn[i], mul = 1 + k.dame / 100;
        TT_TRUONG_DAME.forEach(f => { if (g[f] !== undefined) D[f] = g[f] * mul; });
        D.hoi = g.hoi * (1 - Math.min(TT_TRAN_HOI, k.hoi + c.hoiChieu) / 100);
      });
    });
  }
  const NB_S = 0.3, NC_S = 0.45, NN_S = 0.82, ND_S = 0.55, NT_S = 0.5, NTH_S = 0.62;   // cỡ ảnh: tên bay, chạm, nổ, đẩy lùi, tụ lực, Nỏ Thần
  function noBan() { skDan.push({ w: 'no', k: -1, x: pl.x + pl.ax * 16, y: pl.y + pl.ay * 8, ax: pl.ax, ay: pl.ay, d: 0, t: 0, daTrung: new Set(), he: noMui() }); }
  function skTickNo(S, dt) {
    const D = KN_DEF[S.i];
    if (S.i < 3) {                                                                  // 3 kỹ năng đầu: bắn 1 phát ở 0,08 s
      if (!S.ok && S.t >= 0.08) {
        S.ok = true; const luc = S.luc || 0;
        skDan.push({ w: 'no', k: S.i, x: pl.x + S.ax * 18, y: pl.y + S.ay * 8, ax: S.ax, ay: S.ay, d: 0, t: 0, daTrung: new Set(), luc, he: noMui() });
        if (S.i === 2) skFx.push({ w: 'no', i: 2, t: 0, ax: S.ax, ay: S.ay, luc });
      }
    } else if (!S.ok) { S.ok = true; skFx.push({ w: 'no', i: 3, t: 0, n: 0, ang: Math.atan2(S.ay, S.ax), dich: Math.atan2(S.ay, S.ax), dot: [0, 0, 0] }); }
  }
  function noDan(q, dt) {                                                           // tên nỏ bay (k -1 thường, 0 nổ, 1 đẩy lùi, 2 tụ lực). Trả true khi xong
    const k = q.k, D = k < 0 ? null : KN_DEF[k], tam = k < 0 ? NO_TAM : D.tam, r = k < 0 ? NO_R : D.r;
    const px = q.x, py = q.y, st = Math.min(NO_V * dt, tam - q.d); q.t += dt;
    const dd = diemDung(px, py, px + q.ax * st, py + q.ay * st);
    q.x = dd[0]; q.y = dd[1]; q.d += Math.hypot(q.x - px, q.y - py);
    const o = { t: 'doan', x1: px, y1: py, x2: q.x, y2: q.y, w: r, phaGiap: k < 0 ? phaGiapNt() : null, xg: noXg() }, he = q.he || 1;
    const het = dd[2] || q.d >= tam - 0.01;
    if (k === 2) {                                                                  // Tụ Lực: xuyên mọi thú, sát thương theo lực giữ
      gay(o, Math.round((D.dame + (D.dameMax - D.dame) * q.luc) * he), q.daTrung, vkCrit('no'), KS_CRIT_X);
      if (!het) return false; skFx.push({ w: 'no', i: 4, t: 0, x: q.x, y: q.y, ax: q.ax, ay: q.ay }); return true;
    }
    o.mot = true; if (k === 1) o.day = D.day;
    if (k === 0) o.thu = true;                                                      // Tên Nổ: chỉ dò va chạm, sát thương tính trong vùng nổ
    if (q.xt) o.mot = false;                                                        // Xuyên Tâm Tiễn: đang xuyên cả hàng
    else if (k !== 0 && !q.daTrung.size) { const c = noC(); o.xetDay = !!(c && c.tuyetKy); }   // mũi đầu (đòn thường / Tên Đẩy Lùi) vào địch đầy máu
    if (k === 1 && noLv5(1)) o.ds = [];                                             // Tên Đẩy Lùi cấp 5: ghi lại con bị đẩy để tính va đập
    const n = gay(o, (k < 0 ? NO_DAME : D.dame) * he, q.daTrung, vkCrit('no'), KS_CRIT_X);
    if (o.dayMau) { q.xt = true; chuNoi(q.x, q.y - 60, 'Xuyên Tâm Tiễn', '#ffd9a0'); }
    if (o.ds) for (const z of o.ds) ktS.va.push({ x: z.x, y: z.y, dx: z.dx, dy: z.dy, bo: z.b, t: 0, dm: D.dame * he * 0.4 });
    if (!(n > 0 || het)) return false;
    if (k === 0) { const to = noLv5(0) ? 1.3 : 1; gay({ t: 'tron', x: q.x, y: q.y, r: D.no * to, xg: o.xg, giamThu: to > 1 ? 3 : 0 }, D.dame * he, null, vkCrit('no'), KS_CRIT_X); skFx.push({ w: 'no', i: 0, t: 0, x: q.x, y: q.y, ax: q.ax, ay: q.ay, to }); return true; }
    skFx.push({ w: 'no', i: k < 0 ? -1 : k, t: 0, x: q.x, y: q.y, ax: q.ax, ay: q.ay }); return !q.xt || het;
  }
  function noFx(f, dt) {
    if (f.i === 3) {                                                                // Nỏ Thần: tự xoay nỏ về phía mục tiêu trong tầm, 3 đợt
      const D = KN_DEF[3], h = window.THU && THU.huongDen ? THU.huongDen(pl.x, pl.y, D.tam) : null;
      const them = noLv5(3), so = them ? 4 : 3, cuoiT = them ? NO_DOT4 : D.dot[2];   // cấp 5: thêm một loạt cuối 70%
      if (h && f.t < cuoiT) f.dich = Math.atan2(h.ay, h.ax);
      let da = f.dich - f.ang; da = Math.atan2(Math.sin(da), Math.cos(da)); f.ang += Math.max(-14 * dt, Math.min(14 * dt, da));
      const ax = Math.cos(f.ang), ay = Math.sin(f.ang);
      if (f.t < cuoiT && pl.sk) { if (Math.abs(ax) > 0.2) pl.face = ax > 0 ? 1 : -1; setDir(ax, ay); }
      while (f.n < so && f.t >= (f.n < 3 ? D.dot[f.n] : NO_DOT4)) {
        const cuoi = f.n === 2; f.dot[f.n] = f.ang;
        gay({ t: 'quat', x: pl.x, y: pl.y, ax, ay, r: D.tam, g: D.g, day: cuoi ? D.day : 0, no: cuoi ? skFx : null, xg: noXg() }, D.dame * (f.n < 3 ? 1 : 0.7), null, vkCrit('no'), KS_CRIT_X);
        f.n++;
      }
      return f.t >= (them ? NO_DOT4 + 0.35 : D.dur);
    }
    return f.t >= (f.i === 0 ? 0.42 : f.i === 1 ? 0.4 : f.i === 2 ? 0.18 : f.i === 4 ? 0.3 : 0.36);
  }
  function drawNoDan(q) {
    const a = Math.atan2(q.ay, q.ax), fl = q.ax < 0 ? -1 : 1, fr = Math.floor(q.t / 0.05) % 2, y = q.y + CH_Y;
    if (q.xt) { ttVe('ttXuyen', Math.floor(q.t / 0.06) % 4, q.x, y, 115, 1, a); return; }          // Xuyên Tâm Tiễn đang xuyên hàng
    if (q.k < 0) kVe('tenN', fr, q.x, y, a, NB_S, fl, 1, 0.74);
    else if (q.k === 0) kVe('noN', fr, q.x, y, a, NB_S * 1.15, fl, 1, 0.74, true);
    else if (q.k === 1) kVe('dayN', fr, q.x, y, a, NB_S * 1.2, fl, 1, 0.72, true);
    else kVe('tuN', 3, q.x, y, a, NT_S * (0.8 + 0.3 * q.luc), fl, 1, 0.78, true);
  }
  function drawNoFx(f) {
    const a = Math.atan2(f.ay || 0, f.ax || 1), L = Math.cos(a) < 0, fl = L ? -1 : 1;
    if (f.i === -1) kVe('tenN', 2 + Math.min(3, Math.floor(f.t / 0.09)), f.x, f.y + CH_Y, a, NC_S, fl, 0.95, 0.58);
    else if (f.i === 0) kVe('noN', 2 + Math.min(3, Math.floor(f.t / 0.105)), f.x, f.y + CH_Y * 0.6, 0, NN_S * (f.to || 1), 1, 1, 0.5, true);
    else if (f.i === 1) kVe('dayN', 2 + Math.min(3, Math.floor(f.t / 0.1)), f.x, f.y + CH_Y, a, ND_S, fl, 1, 0.5, true);
    else if (f.i === 2) kVe('tuN', 2, pl.x + Math.cos(a) * 34, pl.y + TK_BODY + Math.sin(a) * 34, a, NT_S, fl, 1, 0.5, true);
    else if (f.i === 4) kVe('tuN', 4 + Math.min(1, Math.floor(f.t / 0.15)), f.x, f.y + CH_Y, a, NT_S, fl, 1, 0.6, true);
    else if (f.i === 5) kVe('tenN', 2 + Math.min(3, Math.floor(f.t / 0.09)), f.x, f.y + CH_Y, 0, NC_S * 1.5, 1, 1, 0.5, true);
    else {
      const D = KN_DEF[3], ax = Math.cos(f.ang), ay = Math.sin(f.ang);
      let fr = f.t < 0.15 ? 0 : f.t < 0.3 ? 1 : 2;
      const dotT = n => n < 3 ? D.dot[n] : NO_DOT4;
      for (let n = 0; n < f.n; n++) { const u = f.t - dotT(n); if (u < 0.12) fr = 3; else if (u < 0.24) fr = 4; }
      if (f.t > dotT(Math.max(2, f.n - 1)) + 0.22) fr = 5;
      kVe('thanN', fr, pl.x - ax * 44, pl.y + TK_BODY - 10 - ay * 44, f.ang, NTH_S, ax < 0 ? -1 : 1, 0.82, 0.42, true);   // lùi ra SAU LƯNG, hơi trong để còn thấy người
      for (let n = 0; n < f.n; n++) {                                                // mưa tên mỗi đợt: 13 mũi toả quạt (chỉ là hình, sát thương đã tính)
        const u = f.t - dotT(n), d = 40 + u * 900; if (d > D.tam) continue;
        for (let j = -6; j <= 6; j++) {
          const b = f.dot[n] + j * D.g / 6.4 + (n - 1) * 0.03, c = Math.cos(b), s = Math.sin(b);
          kVe('tenN', (j & 1), pl.x + c * d, pl.y + CH_Y + s * d, b, NB_S * 0.9, c < 0 ? -1 : 1, 0.95, 0.74);
        }
      }
    }
  }
  // ===== VÒNG TẦM ĐÁNH quanh nhân vật (12/12/2026, mọi vũ khí kể cả tay không; luôn bật) =====
  let vtA = 0, vtT = 0;                            // vtA: độ hiện 0..1 (mờ dần khi đứng yên), vtT: mốc giờ khung trước
  const tamDanhVk = () => { const l = vkLoai(); return l === 'kiem' ? KIEM_TAM : l === 'dao' ? DAO_TAM : l === 'riu' ? RIU_TAM : l === 'bua' ? BUA_TAM + BUA_R : l === 'thuong' ? THUONG_TAM : l === 'cung' ? CUNG_TAM : l === 'no' ? NO_TAM : l === 'boomerang' ? BM_TAM : 70; };   // tầm tối đa của đòn thường (px thế giới, tính từ chân người); tay không = HIT_R 70 (thu.js); Boomerang = BM_TAM
  function drawVongTam() {
    const now = performance.now() / 1000, dt = Math.min(0.1, Math.max(0, now - vtT)); vtT = now;
    if (pl.mount || pl.act === 'death') { vtA = 0; return; }
    const r = tamDanhVk(), coThu = !!(window.THU && THU.coThuTrongTam && THU.coThuTrongTam(pl.x, pl.y, r));
    const dong = coThu || pl.moving || pl.act === 'roll' || /^atk/.test(pl.act || '');   // đứng yên thì ẩn vòng; đi / lăn / đánh hoặc CÓ THÚ TRONG TẦM thì hiện
    vtA = Math.max(0, Math.min(1, vtA + (dong ? dt / 0.1 : -dt / 0.25)));
    if (vtA <= 0) return;
    const z = 1 / (cam.zoom || 1);
    ctx.save(); ctx.beginPath(); ctx.arc(pl.x, pl.y, r, 0, Math.PI * 2);
    ctx.setLineDash([6 * z, 7 * z]);
    if (coThu) {                    // có thú trong tầm: vòng sáng ĐỎ (quầng rộng rất mờ + nét đỏ)
      ctx.globalAlpha = 0.22 * vtA; ctx.strokeStyle = '#ff3b28'; ctx.lineWidth = 4 * z; ctx.stroke();
      ctx.globalAlpha = 0.9 * vtA; ctx.strokeStyle = '#ff5542'; ctx.lineWidth = 1.3 * z; ctx.stroke();
    } else {
      ctx.globalAlpha = 0.4 * vtA; ctx.strokeStyle = '#14120c'; ctx.lineWidth = 2.4 * z; ctx.stroke();    // viền tối rất nhẹ để còn thấy trên nền sáng
      ctx.globalAlpha = 0.75 * vtA; ctx.strokeStyle = '#efe6cc'; ctx.lineWidth = 1.2 * z; ctx.stroke();     // nét kem mảnh, không tô nền: chỉ báo tầm, không che cảnh
    }
    ctx.restore();
  }
  const SKDf = () => vkLoai() === 'boomerang' ? KM_DEF : vkLoai() === 'no' ? KN_DEF : vkLoai() === 'cung' ? KC_DEF : vkLoai() === 'bua' ? KB_DEF : vkLoai() === 'dao' ? KD_DEF : vkLoai() === 'thuong' ? KT_DEF : vkLoai() === 'riu' ? KR_DEF : KS_DEF;   // bảng kỹ năng của vũ khí đang cầm
  const KS_CRIT_X = 1.5, KA_DEAD = 16, KA_MAX = 90;                 // tỉ lệ + nhân chí mạng TẠM; vùng chết 16 px; kéo tối đa 90 px
  const sk = { cd: [0, 0, 0, 0], w: null }, ka = { i: -1, id: null, bx: 0, by: 0, dx: 1, dy: 0, len: 0, keo: false };
  const skFx = [], skDan = [];                                                      // hiệu ứng đang chạy + đạn Kiếm Khí (chỉ tạo đối tượng lúc tung, không mỗi khung)
  const gay = (k, d, set, c, m) => window.THU && THU.nguoiGayVung ? THU.nguoiGayVung(k, d, set, c, m) : 0;

  // ===== THÔNG THẠO bước 3b - KIẾM (17/12/2026): Nội tại Sắc Bén, Hướng riêng Kiếm Ý + Hồi Kiếm, Tuyệt kỹ Kiếm Thánh, hiệu ứng cấp 5 của 4 kỹ năng =====
  // Mô tả trong bảng là hiệu quả khi ĐỦ cấp 5; cấp 1-4 của Nội tại / Hướng riêng tăng đều theo cấp (cấp / 5). Chỉ chạy khi đang cầm Kiếm (ktC() = null thì thôi).
  // Sự kiện đòn trúng báo từ thu.js (GAME.kiemDon). Gom theo KHUNG: nhiều con trúng cùng lúc chỉ tính 1 lần (có chí mạng bất kỳ = chí mạng), khỏi đòn vùng cộng dồn quá nhanh.
  const KT_SB = 0.2, KT_KY = 0.03, KT_KY_TANG = 3, KT_KY_GIAY = 3, KT_HOI_KIEM = 0.3, KT_TK_DAME = 15;   // Sắc Bén +0,2x chí mạng | Kiếm Ý +3% / tầng, 3 tầng, 3 s | Hồi Kiếm 0,3 s / lần chí mạng | Kiếm Thánh 150% Công (đơn vị `dame`: 10 = 100% Công)
  ktS = { kyN: 0, kyT: 0, chuoi: 0, chayT: 0, danhK: false, danhT: 0, danhDung: false, fHit: false, fCrit: false, ngan: [0, 0, 0, 0], dN: 0, dT: 0, dHit: false, vet: [], vung: [], da: [], thanhT: 0, canT: 0, bHit: false, truyT: 0, lxDa: false, cam: [], gai: [], no2: [], yenT: 0, yenX: 0, yenY: 0, va: [], ttCd: 0 };
  const ktC = () => window.THONGTHAO && vkLoai() === 'kiem' ? THONGTHAO.chiSo('kiem') : null;
  const ktCritX = () => { const c = ktC(); return c ? KT_SB * c.noiTai / 5 : 0; };
  function ktKyCrit() { if (!ktS || ktS.kyN <= 0 || !window.THONGTHAO) return 0; return KT_KY * THONGTHAO.chiSo('kiem').r1 / 5 * ktS.kyN; }
  const ktDon = crit => { if (!ktS) return; const l = vkLoai(); if (l === 'kiem') { ktS.fHit = true; if (crit) ktS.fCrit = true; } else if (l === 'dao') ktS.dHit = true; else if (l === 'bua') ktS.bHit = true; };
  function ktDonKe() { if (!ktS || !ktS.danhK) return 1; ktS.danhDung = true; return 1.3; }      // Nhất Thiểm cấp 5: +30% cho đòn thường kế (hết khi dùng hoặc sau 5 s)
  const ktToc = () => { if (!ktS) return 1; const c = ktS.dN > 0 ? daoC() : null; const t = ktS.truyT > 0 ? thuongC() : null; return (ktS.chayT > 0 ? 1.2 : 1) * (c ? 1 + 0.02 * c.r2 / 5 * ktS.dN : 1) * (t ? 1 + 0.15 * t.r2 / 5 : 1); };   // + Bước Dao: +2% / tầng (cấp / 5), tối đa 3 tầng                                           // Nhất Thiểm cấp 5: chạy nhanh +20% trong 2 s
  const ktPhongR = () => { const c = ktC(); return c && c.kn[2].dacBiet ? 1.3 : 1; };             // Phong Vũ cấp 5: vòng rộng thêm 30%
  function ktDatNgan(i) { const D = SKDf()[i]; if (ktS && D._g) ktS.ngan[i] = Math.max(0, D.hoi - D._g.hoi * (1 - TT_TRAN_HOI / 100)); }   // quỹ giảm hồi chiêu còn lại của Hồi Kiếm cho lượt hồi này: tổng giảm (% + Hồi Kiếm) không vượt trần 35%
  function ktHoiKiem(giay) { for (let i = 0; i < 4; i++) { if (sk.cd[i] <= 0 || ktS.ngan[i] <= 0) continue; const b = Math.min(giay, sk.cd[i], ktS.ngan[i]); sk.cd[i] -= b; ktS.ngan[i] -= b; } }
  function ktKiemThanh() {                                                                        // Tuyệt kỹ: chí mạng liên tiếp lần thứ 3 chém ra kiếm khí 150% Công (dùng đạn Kiếm Khí, không chí mạng, không tính vào chuỗi)
    const L = Math.hypot(pl.ax, pl.ay), ax = L > 0.01 ? pl.ax / L : (pl.face || 1), ay = L > 0.01 ? pl.ay / L : 0;   // chưa có hướng đòn thì chém theo hướng đang quay mặt
    skDan.push({ x: pl.x + ax * 22, y: pl.y + TK_BODY + ay * 10, ax, ay, d: 0, t: 0, daTrung: new Set(), dm: KT_TK_DAME, kc: true });
    chuNoi(pl.x, pl.y - 112, 'Kiếm Thánh', '#ffd24a', true);
  }
  // ===== THÔNG THẠO bước 3b - ĐAO (17/12/2026). Phần trong thu.js (trungDon): Liên Trảm +40%, Liên Hoàn, Vạn Dao (đọc GAME.daoTT). Ở đây: Bước Dao + 4 hiệu ứng cấp 5 =====
  const daoC = () => window.THONGTHAO && vkLoai() === 'dao' ? THONGTHAO.chiSo('dao') : null;
  const daoLv5 = i => { const c = daoC(); return !!(c && c.kn[i].dacBiet); };
  function daoVeMoi(q) { if (daoLv5(2)) skDan.push({ w: 'dao', ve: true, x: q.x, y: q.y, ax: -q.ax, ay: -q.ay, d: 0, t: 0, daTrung: new Set() }); }   // Nguyệt Đao cấp 5: dao bay VỀ TAY, trúng thêm lần nữa 60%
  function daoVe(q, dt) {                                                                          // true = xong (về tới tay / chạm vật / quá 2,5 s)
    const D = KD_DEF[2], dx = pl.x - q.x, dy = pl.y + TK_BODY - q.y, L = Math.hypot(dx, dy); q.t += dt;
    if (L < 24 || q.t > 2.5) return true;
    q.ax = dx / L; q.ay = dy / L;
    const px = q.x, py = q.y, st = Math.min(D.v * dt, L), dd = diemDung(px, py, px + q.ax * st, py + q.ay * st); q.x = dd[0]; q.y = dd[1];
    gay({ t: 'doan', x1: px, y1: py, x2: q.x, y2: q.y, w: D.r }, D.dame * 0.6, q.daTrung, vkCrit('dao'), KS_CRIT_X);
    return dd[2];
  }
  // ===== THÔNG THẠO bước 3b - RÌU (17/12/2026). Phần trong thu.js (chayMau / chet / noMauXuLy): Xuất Huyết, Vết Thương Sâu, Khát Máu, Huyết Nộ. Ở đây: xác suất đòn thường + 4 hiệu ứng cấp 5 =====
  function riuC() { return window.THONGTHAO && vkLoai() === 'riu' ? THONGTHAO.chiSo('riu') : null; }
  const riuLv5 = i => { const c = riuC(); return !!(c && c.kn[i].dacBiet); };
  function riuHa() {                                                                               // Khát Máu: hồi 10% máu tối đa (cấp / 5)
    const c = riuC(); if (!c || !(c.r2 > 0) || pl.act === 'death' || pl.hp <= 0 || pl.hp >= pl.hpMax) return;
    const h = Math.min(pl.hpMax - pl.hp, pl.hpMax * 0.1 * c.r2 / 5); pl.hp += h; chuNoi(pl.x, pl.y - 132, 'Khát Máu +' + Math.max(1, Math.round(h)), '#7dff8a');
  }
  function riuChayKn(i) {                                                                          // chảy máu của kỹ năng; Phách Lạc cấp 5: lâu thêm 1 s + luôn thêm 1 tầng mới
    const c = KR_DEF[i].chay; return i === 0 && riuLv5(0) ? { giay: c.giay + 1, dps: c.dps, xep: true } : c;
  }
  function riuVeMoi(q) { if (riuLv5(2)) skDan.push({ w: 'riu', ve: true, cho: 0.27, x: q.x, y: q.y, ax: -q.ax, ay: -q.ay, d: 0, t: 0, daTrung: new Set() }); }   // Phi Phủ cấp 5: cắm xong thì bay về tay
  function riuVe(q, dt) {                                                                          // true = xong (về tới tay / chạm vật / quá 2,5 s)
    if (q.cho > 0) { q.cho -= dt; return false; }
    const D = KR_DEF[2], dx = pl.x - q.x, dy = pl.y + TK_BODY - q.y, L = Math.hypot(dx, dy); q.t += dt;
    if (L < 24 || q.t > 2.5) return true;
    q.ax = dx / L; q.ay = dy / L;
    const px = q.x, py = q.y, st = Math.min(D.v * dt, L), dd = diemDung(px, py, px + q.ax * st, py + q.ay * st); q.x = dd[0]; q.y = dd[1];
    gay({ t: 'doan', x1: px, y1: py, x2: q.x, y2: q.y, w: D.r, chay: { giay: D.chay.giay, dps: D.chay.dps, key: 'ppv' } }, D.dame * 0.6, q.daTrung, vkCrit('riu'), KS_CRIT_X);
    return dd[2];
  }
  function riuVungCapNhat(dt) {                                                                    // Thiên Phủ cấp 5: vùng 6 s, mỗi 1 s hồi 2% máu nếu trong vùng có địch đang chảy máu. Kèm vòng nổ Huyết Nộ (chỉ là hình)
    const no = THU.noMauXuLy(); if (no) for (const z of no) ktS.vung.push({ no: true, x: z.x, y: z.y, r: z.r, t: 0 });
    const v = ktS.vung;
    for (let i = v.length - 1; i >= 0; i--) {
      const z = v[i]; z.t += dt;
      if (!z.no) while (z.n < 6 && z.t >= z.n + 1) { z.n++; if (pl.act !== 'death' && pl.hp > 0 && pl.hp < pl.hpMax && THU.coChayMau(z.x, z.y, z.r)) pl.hp = Math.min(pl.hpMax, pl.hp + pl.hpMax * 0.02); }
      if (z.t >= (z.no ? 0.35 : 6)) v.splice(i, 1);
    }
  }
  function riuVeVung() {                                                                           // Thiên Phủ (vùng 6 s), Huyết Nộ (vòng nổ), Địa Chấn (vòng sóng, z.mau)
    if (!ktS) return;
    for (const z of ktS.vung) {
      if (z.no) ttVe(z.mau ? 'ttDiaChan' : 'ttHuyet', Math.floor(z.t / 0.35 * 4), z.x, z.y, z.r * 2.1, 1);
      else ttVe('ttVung', z.t > 5.5 ? 3 : [0, 1, 2, 1][Math.floor(z.t / 0.2) % 4], z.x, z.y, z.r * 2.05, 0.8 * (6 - z.t) / 0.5 > 0.8 ? 0.8 : 0.8 * (6 - z.t) / 0.5);
    }
  }
  // ===== THÔNG THẠO bước 3b - BÚA (17/12/2026). Phần trong thu.js: Giáp Nứt (satThuong), Địa Chấn (diaChan). Ở đây: Chấn Động, Tường Thành + 4 hiệu ứng cấp 5 =====
  function buaC() { return window.THONGTHAO && vkLoai() === 'bua' ? THONGTHAO.chiSo('bua') : null; }
  const buaLv5 = i => { const c = buaC(); return !!(c && c.kn[i].dacBiet); };
  function buaNut() { const c = buaC(); return c ? 1 + 0.2 * c.r1 / 5 : 1; }                       // Giáp Nứt: địch đang choáng chịu thêm 20% (cấp / 5)
  function buaGiam() {                                                                             // hệ số sát thương mình nhận: Tường Thành -10% (cấp / 5), Thiên Cân cấp 5 -20%; hai cái nhân nhau
    const c = buaC(); if (!c || !ktS) return 1;
    return (ktS.thanhT > 0 ? 1 - 0.1 * c.r2 / 5 : 1) * (ktS.canT > 0 ? 0.8 : 1);
  }
  function buaChoang() {                                                                           // đòn thường: Chấn Động (+10% xác suất, +0,75 s; cấp / 5)
    const nt = ntVk('bua'), c = buaC(); if (!nt) return {};
    const k = c ? c.noiTai / 5 : 0; return { choang: nt.giay + 0.75 * k, choangXs: nt.xs + 0.1 * k };
  }
  function buaSong(x, y, r) { if (ktS) ktS.vung.push({ no: true, mau: '#ffe066', x, y, r, t: 0 }); }
  const DARO_N = 5, DARO_R = 45;
  function buaDaRoi(x, y, r) { for (let i = 0; i < DARO_N; i++) { const a = i * Math.PI * 2 / DARO_N - Math.PI / 2; ktS.da.push({ x: x + Math.cos(a) * r * 0.6, y: y + Math.sin(a) * r * 0.6 * 0.7, t: -0.12 * i, no: false }); } }   // Sơn Băng cấp 5: 5 đá nhỏ rơi lần lượt
  function buaCapNhat(dt) {
    ktS.thanhT = Math.max(0, ktS.thanhT - dt); ktS.canT = Math.max(0, ktS.canT - dt);
    if (ktS.bHit) { ktS.bHit = false; const c = buaC(); if (c && c.r2 > 0) ktS.thanhT = 3; }
    for (let i = ktS.da.length - 1; i >= 0; i--) {
      const z = ktS.da[i]; z.t += dt;
      if (!z.no && z.t >= 0.3) { z.no = true; gay({ t: 'tron', x: z.x, y: z.y, r: DARO_R }, KB_DEF[3].dame * 0.2, null, vkCrit('bua'), KS_CRIT_X); }
      if (z.t >= 0.55) ktS.da.splice(i, 1);
    }
  }
  function buaVeDa() {                                                                             // Sơn Băng cấp 5: đá rơi (2 khung) rồi vỡ (4 khung)
    if (!ktS) return;
    for (const z of ktS.da) if (z.t >= 0) ttVe('ttDa', z.t < 0.3 ? Math.floor(z.t / 0.15) : 2 + Math.min(3, Math.floor((z.t - 0.3) / 0.063)), z.x, z.y, DARO_R * 2, 1);
  }
  // ===== THÔNG THẠO bước 3b - THƯƠNG (17/12/2026). Phần trong thu.js: Kết Liễu, Xuyên Tâm, Đoạt Mệnh. Ở đây: Truy Kích + 4 hiệu ứng cấp 5 =====
  function thuongC() { return window.THONGTHAO && vkLoai() === 'thuong' ? THONGTHAO.chiSo('thuong') : null; }
  const thuongLv5 = i => { const c = thuongC(); return !!(c && c.kn[i].dacBiet); };
  function thuongHa(nguon) {                                                                       // đòn của mình vừa hạ 1 con. Mọi giảm hồi chiêu đi qua quỹ ktS.ngan (trần tổng 35%)
    const c = thuongC(); if (!c || !ktS) return;
    if (nguon === 'lx' && c.kn[3].dacBiet && !ktS.lxDa) {                                          // Long Xuyên cấp 5: trả lại tối đa 50% hồi chiêu, 1 lần mỗi lượt tung
      ktS.lxDa = true; const b = Math.min(KT_DEF[3].hoi * 0.5, sk.cd[3], ktS.ngan[3]);
      if (b > 0) { sk.cd[3] -= b; ktS.ngan[3] -= b; chuNoi(pl.x, pl.y - 132, 'Hoàn Chiêu -' + b.toFixed(1) + 's', '#9fe8ff'); }
    }
    if (c.r2 > 0) { ktHoiKiem(c.r2 / 5); ktS.truyT = 2; }                                          // Truy Kích: -1 s mọi kỹ năng + chạy +15% trong 2 s (cấp / 5)
  }
  const CAM_R = 55, CAM_GIAY = 2;
  function thuongCamMoi(q) { if (thuongLv5(1)) ktS.cam.push({ x: q.x, y: q.y - TK_BODY, t: 0 }); }   // Phi Thương cấp 5
  function thuongCapNhat(dt) {
    ktS.truyT = Math.max(0, ktS.truyT - dt);
    for (let i = ktS.cam.length - 1; i >= 0; i--) { const z = ktS.cam[i]; z.t += dt; THU.lamCham(z.x, z.y, CAM_R, 0.2, 0.7); if (z.t >= CAM_GIAY) ktS.cam.splice(i, 1); }
    for (let i = ktS.gai.length - 1; i >= 0; i--) { const z = ktS.gai[i]; z.cho -= dt; if (z.cho <= 0) { skFx.push(z.fx); ktS.gai.splice(i, 1); } }   // Địa Thứ cấp 5: hàng gai thứ 2
  }
  function thuongVeCam() {                                                                         // Phi Thương cấp 5: thương cắm + vòng làm chậm
    if (!ktS) return;
    for (const z of ktS.cam) ttVe('ttThuong', z.t < 0.15 ? 0 : z.t > CAM_GIAY - 0.4 ? 3 : 1 + Math.floor(z.t / 0.15) % 2, z.x, z.y, CAM_R * 2.2, (CAM_GIAY - z.t) / 0.2);
  }
  // ===== THÔNG THẠO bước 3b - CUNG (17/12/2026). Phần trong thu.js (nguoiGayVung): Mắt Ưng, Thợ Săn Bóng Đêm. Ở đây: Ghim Chân, Tiễn Xuyên + 4 hiệu ứng cấp 5 =====
  function cungC() { return window.THONGTHAO && vkLoai() === 'cung' ? THONGTHAO.chiSo('cung') : null; }
  const cungLv5 = i => { const c = cungC(); return !!(c && c.kn[i].dacBiet); };
  function cungGhim() {                                                                            // nội tại đòn thường: chậm +15%, bản thân chạy +10% (cấp / 5)
    const nt = ntVk('cung'), c = cungC(); if (!nt) return null;
    const k = c ? c.noiTai / 5 : 0; return { giay: nt.giay, xs: nt.xs, cham: nt.cham + 0.15 * k, chay: nt.chay + 0.1 * k };
  }
  const cungXuyen = () => { const c = cungC(); return !!c && Math.random() < 0.3 * c.r2 / 5; };    // Tiễn Xuyên
  function cungNo2Moi(x, y) { if (cungLv5(3)) ktS.no2.push({ x, y, t: 0 }); }                      // Lưu Tinh cấp 5: nổ lần hai sau 0,3 s, 50%
  function cungCapNhat(dt) {
    for (let i = ktS.no2.length - 1; i >= 0; i--) {
      const z = ktS.no2[i]; z.t += dt; if (z.t < 0.3) continue;
      const D = KC_DEF[3]; gay({ t: 'tron', x: z.x, y: z.y, r: D.no }, D.dameNo * 0.5, null, 1, KS_CRIT_X); skFx.push({ w: 'cung', i: 3, t: 0, x: z.x, y: z.y, ax: 1 }); ktS.no2.splice(i, 1);
    }
  }
  // ===== THÔNG THẠO bước 3b - NỎ (17/12/2026). Phần trong thu.js (nguoiGayVung): Xuyên Tâm Tiễn (k.xetDay), giảm Thủ (k.giamThu), ghi con bị đẩy (k.ds). Ở đây: Phá Giáp, Tụ Lực, Xuyên Giáp + 4 hiệu ứng cấp 5 =====
  const NO_DOT4 = 1.45, NO_TU5 = 0.9, NO_VA_R = 18, NO_DUNG_GIAY = 1;                              // loạt 4 Nỏ Thần | tụ lực cấp 5 | nửa bề rộng quét va đập | đứng yên để Tụ Lực
  function noC() { return window.THONGTHAO && vkLoai() === 'no' ? THONGTHAO.chiSo('no') : null; }
  function noLv5(i) { const c = noC(); return !!(c && c.kn[i].dacBiet); }
  const noXg = () => { const c = noC(); return c ? 0.15 * c.r2 / 5 : 0; };                         // Xuyên Giáp (trần 60% chung trong satThuong)
  function noMui() {                                                                               // Tụ Lực: đã đứng yên đủ 1 s thì mũi này +40% (cấp / 5), rồi đếm lại
    const c = noC(); if (!c || !(c.r1 > 0) || ktS.yenT < NO_DUNG_GIAY) return 1;
    ktS.yenT = 0; chuNoi(pl.x, pl.y - 70, 'Tụ Lực', '#ffe066'); return 1 + 0.4 * c.r1 / 5;
  }
  function noCapNhat(dt) {
    const k = ktS, c = noC();
    if (c && c.r1 > 0 && pl.act !== 'death' && Math.hypot(pl.x - k.yenX, pl.y - k.yenY) < 0.5) k.yenT += dt; else k.yenT = 0;
    k.yenX = pl.x; k.yenY = pl.y;
    for (let i = k.va.length - 1; i >= 0; i--) {                                                   // Tên Đẩy Lùi cấp 5: con bị đẩy đập vào con khác, con bị va chịu 40%
      const z = k.va[i]; z.t += dt; if (z.t < 0.12) continue; k.va.splice(i, 1);
      if (!c) continue;
      const L = KN_DEF[1].day;
      gay({ t: 'doan', x1: z.x, y1: z.y, x2: z.x + z.dx * L, y2: z.y + z.dy * L, w: NO_VA_R, xg: noXg() }, z.dm, new Set([z.bo]), vkCrit('no'), KS_CRIT_X);
    }
  }
  function ktVetCapNhat(dt) {                                                                      // Trảm Sơn cấp 5: vết nứt đất 2 s, mỗi 0,5 s gây 40% sát thương
    const v = ktS.vet;
    for (let i = v.length - 1; i >= 0; i--) { const z = v[i]; z.t += dt; while (z.n < 4 && z.t >= (z.n + 1) * 0.5) { z.n++; z.sang = 0.2; gay({ t: 'tron', x: z.x, y: z.y, r: z.r }, KD_DEF[3].dame * 0.4, null, vkCrit('dao'), KS_CRIT_X); } z.sang = Math.max(0, (z.sang || 0) - dt); if (z.t >= 2) v.splice(i, 1); }
  }
  function ktVeVet() {                                                                             // Trảm Sơn cấp 5: vết nứt đất
    if (!ktS) return;
    for (const z of ktS.vet) ttVe('ttVet', z.sang > 0 ? 3 : z.t < 0.12 ? 0 : z.t > 1.75 ? (z.t > 1.88 ? 5 : 4) : 1 + Math.floor(z.t / 0.12) % 2, z.x, z.y, z.r * 2.2, 1);
  }
  function ttVeThem() {                                                                            // vòng Tụ Lực dưới chân (Nỏ) + dấu Thập Tự / Thợ Săn trên đầu quái
    const c = noC();
    if (c && c.r1 > 0 && pl.act !== 'death' && ktS && ktS.yenT >= NO_DUNG_GIAY) { const u = ktS.yenT - NO_DUNG_GIAY; ttVe('ttTuLuc', u < 0.2 ? 2 : Math.floor(u / 0.2) % 2, pl.x, pl.y, 72, 0.8); }
    if (!window.THU || !THU.dauDs) return;
    for (const d of THU.dauDs()) {
      const doi = d.dau > 0 && d.san > 0 ? 21 : 0;
      if (d.dau > 0) ttVe('ttThapTu', d.dau > 3.8 ? 0 : d.dau < 0.5 ? 3 : 1 + Math.floor(d.dau / 0.25) % 2, d.x - doi, d.y, 36, 1);
      if (d.san > 0) ttVe('ttThoSan', Math.floor(d.san * 6) % 4, d.x + doi, d.y, 44, d.san / 0.4);
    }
  }
  function ktCapNhat(dt) {
    const k = ktS; if (!k) return;
    k.dT = Math.max(0, k.dT - dt); if (k.dT <= 0) k.dN = 0;                                       // Bước Dao: mỗi nhát trúng +1 tầng, tối đa 3, giữ 2 s
    if (k.dHit) { k.dHit = false; const cd = daoC(); if (cd && cd.r2 > 0) { k.dN = Math.min(3, k.dN + 1); k.dT = 2; } }
    ktVetCapNhat(dt); riuVungCapNhat(dt); buaCapNhat(dt); thuongCapNhat(dt); cungCapNhat(dt); noCapNhat(dt); bmCapNhat(dt);
    k.kyT = Math.max(0, k.kyT - dt); if (k.kyT <= 0) k.kyN = 0;
    k.chayT = Math.max(0, k.chayT - dt); k.danhT = Math.max(0, k.danhT - dt);
    if (k.danhDung || k.danhT <= 0) { k.danhK = false; k.danhDung = false; }
    if (!k.fHit) return;
    const crit = k.fCrit; k.fHit = k.fCrit = false;
    const c = ktC(); if (!c) return;
    if (!crit) { k.chuoi = 0; return; }
    if (c.r1 > 0) { k.kyN = Math.min(KT_KY_TANG, k.kyN + 1); k.kyT = KT_KY_GIAY; }                // Kiếm Ý
    if (c.r2 > 0) ktHoiKiem(KT_HOI_KIEM * c.r2 / 5);                                              // Hồi Kiếm
    if (c.tuyetKy && ++k.chuoi >= 3) { k.chuoi = 0; ktKiemThanh(); }                              // Kiếm Thánh
  }
  // ---- ĐÒN KHÔNG XUYÊN VẬT (12/12/2026): đạn, lướt, đòn vùng đều bị tường / nhà / đá / tế đàn / NPC chặn; sông và nước KHÔNG chặn (đạn bay qua) ----
  function diemDung(x1, y1, x2, y2) {                                               // điểm xa nhất đi tới được trên đoạn (x1,y1)-(x2,y2) trước khi chạm vật: [x, y, chamVat]
    const L = Math.hypot(x2 - x1, y2 - y1), n = Math.max(1, Math.ceil(L / 5));
    let lx = x1, ly = y1;
    for (let i = 1; i <= n; i++) {
      const x = x1 + (x2 - x1) * i / n, y = y1 + (y2 - y1) * i / n;
      if (blocked(x, y, true)) return [lx, ly, true];
      lx = x; ly = y;
    }
    return [x2, y2, false];
  }
  function chanTia(x1, y1, x2, y2) {                                                // true nếu có vật nằm giữa 2 điểm (bỏ 14 px cuối: thú đứng sát vật vẫn đánh được từ phía trước)
    const L = Math.hypot(x2 - x1, y2 - y1) - 14;
    if (L <= 0) return false;
    const n = Math.ceil(L / 6);
    for (let i = 1; i <= n; i++) { const t = i / n * L / (L + 14); if (blocked(x1 + (x2 - x1) * t, y1 + (y2 - y1) * t, true)) return true; }
    return false;
  }
  function skBtns() {                                                               // 4 ô tròn trong khung chiến đấu, Kỹ năng 1 dưới cùng -> 4 trên cùng; tay không: không có nút (khung vẽ ổ khoá)
    if (!vkLoai()) return {};
    const G = kcdGeo(), o = {};
    KCD.sk.forEach((q, i) => { o['sk' + i] = { ...kcdDiem(G, q), t: SKDf()[i].ten }; });
    return o;
  }
  // NHẮM LẠI KỸ NĂNG (13/12/2026): kỹ năng tung KHÔNG kéo (tự nhắm) thì mỗi khung bám mục tiêu đang khóa (hướng S.ax / S.ay + khoảng cách S.dist), vì đòn chạm sau 0,1-0,6 s. Kéo tay ngắm = người chơi tự quyết, không đụng tới.
  const skNhamR = () => Math.max(nhamR(), 260);                                      // kỹ năng tầm xa hơn đòn thường (Phi Thương 320, Vũ Tiễn 300...) nên nhắm xa hơn
  function skNhamLai(S) {
    if (!S.tu || !window.THU || !THU.nhamLai) return;
    const h = THU.nhamLai(pl.x, pl.y, skNhamR(), 0.2, vanToc());
    if (!h || h.d < 25) return;                                                      // sát người / vừa lao tới nơi: giữ hướng cũ cho khỏi đảo chiều
    S.ax = h.ax; S.ay = h.ay; S.dist = Math.max(40, h.d); pl.ax = h.ax; pl.ay = h.ay;
    if (S.t < 0.15) { if (Math.abs(h.ax) > 0.2) pl.face = h.ax > 0 ? 1 : -1; setDir(h.ax, h.ay); }
  }
  function skHuong() {                                                              // không kéo: mục tiêu trong tầm -> cần -> hướng đang quay (giống đòn Đánh)
    const inp = dirInput(); if (window.THU && THU.khoaMucTieu) THU.khoaMucTieu(pl.x, pl.y, skNhamR());   // bấm kỹ năng không kéo: khóa con gần nhất ngay
    const mtd = window.THU && THU.nhamLai ? THU.nhamLai(pl.x, pl.y, skNhamR(), 0.2, vanToc()) : null;
    if (mtd) return [mtd.ax, mtd.ay, Math.max(40, mtd.d)];                          // phần tử 3 = khoảng cách tới mục tiêu (kỹ năng ngắm ĐIỂM đặt thẳng vào chỗ thú)
    if (inp.l > 0.2) return [inp.vx / inp.l, inp.vy / inp.l];
    return [pl.dir === 1 ? pl.face : 0, pl.dir === 0 ? 1 : pl.dir === 2 ? -1 : 0];
  }
  function skCast(i, ax, ay, dist, luc, tu) {
    if (dongBang() || !kiemOn() || !daMoKn(i) || sk.cd[i] > 0) return false;
    const a = pl.act; if (a === 'roll' || a === 'hurt' || a === 'death') return false;
    const L = Math.hypot(ax, ay) || 1; ax /= L; ay /= L;
    pl.sk = { i, w: vkLoai(), t: 0, dur: SKDf()[i].dur, ax, ay, dist: dist || 110, ok: false, n: 0, luc: luc || 0, tu: !!tu, daTrung: new Set() };
    pl.act = 'atk1'; pl.at = 0; pl.buf = null; pl.ax = ax; pl.ay = ay; pl.lunge = false;
    if (Math.abs(ax) > 0.2) pl.face = ax > 0 ? 1 : -1; setDir(ax, ay);
    sk.cd[i] = SKDf()[i].hoi * (2 - pl.tlK); ktDatNgan(i); chuNoi(pl.x, pl.y - 112, SKDf()[i].ten, '#ffe9a8', true); return true;
  }
  function skTick(dt, inp) {                                                        // mỗi khung của kỹ năng đang tung (act 'atk1' mượn dáng đánh)
    const S = pl.sk, D = KS_DEF[S.i]; S.t += dt; skNhamLai(S);
    if (S.w === 'dao') { skTickDao(S, dt); return; }
    if (S.w === 'thuong') { skTickThuong(S, dt); return; }
    if (S.w === 'riu') { skTickRiu(S, dt); return; }
    if (S.w === 'bua') { skTickBua(S, dt); return; }
    if (S.w === 'cung') { skTickCung(S, dt); return; }
    if (S.w === 'no') { skTickNo(S, dt); return; }
    if (S.w === 'boomerang') { skTickBoom(S); return; }
    if (S.i === 0) {                                                                // Nhất Thiểm: gồng 0,06 s rồi lướt D.tam px trong 0,18 s, miễn sát thương, chém mọi thú trên đường
      if (S.t >= 0.06 && !S.ok) { S.ok = true; skFx.push({ i: 0, t: 0, x0: pl.x, y0: pl.y, ax: S.ax, ay: S.ay, L: 0 }); puff(pl.x, pl.y + 1, 34, 0.35, -S.ax * 60, -S.ay * 60); }
      if (S.t >= 0.06 && S.t < 0.24) {
        const v = D.tam / 0.18, px = pl.x, py = pl.y; pl.invuln = true;
        tryMove(S.ax * v * dt, S.ay * v * dt);
        gay({ t: 'doan', x1: px, y1: py, x2: pl.x, y2: pl.y, w: D.r }, D.dame, S.daTrung, vkCrit('kiem'), KS_CRIT_X);
      }
      if (S.t >= 0.24 && !S.n && ktC() && ktC().kn[0].dacBiet) { S.n = 1; ktS.chayT = 2; ktS.danhK = true; ktS.danhT = 5; chuNoi(pl.x, pl.y - 132, 'Thân Pháp', '#9fe8ff'); }   // cấp 5: lướt xong chạy nhanh +20% 2 s, đòn thường kế +30%
    } else if (S.i === 1) {                                                         // Kiếm Khí: sau 0,12 s bắn lưỡi trăng bay D.tam px, xuyên mọi thú
      if (S.t >= 0.12 && !S.ok) { S.ok = true; skDan.push({ x: pl.x + S.ax * 22, y: pl.y + TK_BODY + S.ay * 10, ax: S.ax, ay: S.ay, d: 0, t: 0, daTrung: new Set() });
      if (ktC() && ktC().kn[1].dacBiet) skDan.push({ x: pl.x - S.ax * 24, y: pl.y + TK_BODY - S.ay * 14, ax: S.ax, ay: S.ay, d: 0, t: 0, daTrung: new Set(), mul: 0.6 }); }   // cấp 5: lưỡi thứ hai bay theo sau, 60% sát thương
    } else if (S.i === 2) {                                                         // Phong Vũ: 4 nhịp chém vòng tròn quanh người (0,08 / 0,20 / 0,32 / 0,44 s), mỗi nhịp mỗi con 1 lần, vừa chém vừa đi chậm
      if (inp.l > 0.05) tryMove(inp.vx * PL_SPEED * 0.6 * dt, inp.vy * PL_SPEED * 0.6 * dt);
      if (!S.ok) { S.ok = true; skFx.push({ i: 2, t: 0 }); }
      if (ktPhongR() > 1 && window.THU && THU.hutVao && S.t < 0.56) THU.hutVao(pl.x, pl.y, D.tam * ktPhongR(), 60 * dt);   // cấp 5: hút nhẹ địch vào tâm
      while (S.n < 4 && S.t >= 0.08 + S.n * 0.12) { S.n++; gay({ t: 'tron', x: pl.x, y: pl.y - 10, r: D.tam * ktPhongR() }, D.dame, null, vkCrit('kiem'), KS_CRIT_X); }
    } else if (!S.ok) {                                                             // Thập Tự Trảm: đánh dấu điểm ngắm (kéo xa = đánh xa, tối đa D.tam); nổ sau 0,3 s (xem skUpdate)
      S.ok = true; const dd = diemDung(pl.x, pl.y, pl.x + S.ax * Math.min(S.dist, D.tam), pl.y + S.ay * Math.min(S.dist, D.tam)); skFx.push({ i: 3, t: 0, x: dd[0], y: dd[1], hit: false });   // điểm đặt bị vật cản chặn thì dừng trước vật
    }
  }
  const TS_STEP = 44;                                                                // Địa Thứ: khoảng cách giữa 2 gai (px)
  function skTickThuong(S, dt) {                                                    // kỹ năng THƯƠNG đang tung (xem KT_DEF); cả 4 ngắm theo hướng (S.ax, S.ay)
    const D = KT_DEF[S.i];
    if (S.i === 0) {                                                                // Liên Thích: lao nhẹ, 5 mũi ở 0,06 + n x 0,11 s, mỗi mũi trúng lại cả dải (bị vật cản chặn thì ngắn lại)
      if (S.t < 0.6) tryMove(S.ax * 70 * dt, S.ay * 70 * dt);
      if (!S.ok) { S.ok = true; skFx.push({ w: 'thuong', i: 0, t: 0, ax: S.ax, ay: S.ay }); }
      while (S.n < 5 && S.t >= 0.06 + S.n * 0.11) { S.n++; const dd = diemDung(pl.x, pl.y - 10, pl.x + S.ax * D.tam, pl.y - 10 + S.ay * D.tam); gay({ t: 'doan', x1: pl.x, y1: pl.y - 10, x2: dd[0], y2: dd[1], w: D.r, xg: S.n === 3 && thuongLv5(0) ? 0.2 : 0 }, D.dame, null, vkCrit('thuong'), KS_CRIT_X); }
    } else if (S.i === 1) {                                                         // Phi Thương: sau 0,12 s ném thương bay D.tam px, xuyên mọi thú, cuối đường nổ (xem skUpdate)
      if (S.t >= 0.12 && !S.ok) { S.ok = true; skDan.push({ w: 'thuong', x: pl.x + S.ax * 22, y: pl.y + TK_BODY + S.ay * 10, ax: S.ax, ay: S.ay, d: 0, t: 0, daTrung: new Set() }); }
    } else if (S.i === 2) {                                                         // Địa Thứ: gai trồi lần lượt dọc dải (m gai cách nhau TS_STEP; bị vật cản chặn thì ít gai hơn), xem skUpdate
      if (!S.ok) {
        S.ok = true; const dd = diemDung(pl.x, pl.y, pl.x + S.ax * D.tam, pl.y + S.ay * D.tam), L = Math.hypot(dd[0] - pl.x, dd[1] - pl.y);
        const m = Math.max(1, Math.floor(L / TS_STEP)); skFx.push({ w: 'thuong', i: 2, t: 0, x0: pl.x, y0: pl.y, ax: S.ax, ay: S.ay, m, n: 0, daTrung: new Set() });
        if (thuongLv5(2)) ktS.gai.push({ cho: 0.08 * m + 0.3, fx: { w: 'thuong', i: 2, t: 0, x0: pl.x, y0: pl.y, ax: S.ax, ay: S.ay, m, n: 0, daTrung: new Set(), k: 0.6 } });
      }
    } else {                                                                        // Long Xuyên: gồng 0,1 s rồi lao D.lao px trong 0,2 s; dải khoan D.tam x (2 x D.r) từ chỗ đứng cũ quét LIÊN TỤC 8 nhịp (LX_NHIP), nổ ở cuối dải (xem skUpdate)
      if (S.t >= 0.1 && S.t < 0.3) tryMove(S.ax * D.lao / 0.2 * dt, S.ay * D.lao / 0.2 * dt);
      if (S.t >= 0.1 && !S.ok) {
        S.ok = true; ktS.lxDa = false; const dd = diemDung(pl.x, pl.y - 10, pl.x + S.ax * D.tam, pl.y - 10 + S.ay * D.tam);
        skFx.push({ w: 'thuong', i: 3, t: 0, x0: pl.x, y0: pl.y - 10, ex: dd[0], ey: dd[1], ax: S.ax, ay: S.ay, daTrung: new Set(), hit: false, hit2: false });
      }
    }
  }
  // SÁT THƯƠNG LIÊN TỤC KHI LAO (13/12/2026, người dùng yêu cầu): thay 1 nhát / 4 nhát rời bằng nhiều nhịp dày, mỗi nhịp nhẹ hơn, tổng ~ +20-30%. LUI = nhân lực đẩy lùi mỗi nhịp (thấp để thú không bị văng ra khỏi vùng đòn giữa chừng).
  const LX_NHIP = 8, LX_GAP = 0.045, LX_K = 0.16, LX_LUI = 0.3;                       // Long Xuyên: 8 nhịp cách 0,045 s từ 0,04 s, mỗi nhịp 16% sát thương gốc dọc cả dải khoan
  const TP_NHIP = 8, TP_GAP = 0.055, TP_K = 0.55, TP_LUI = 0.3;                       // Toàn Phong Phủ: 8 nhịp cách 0,055 s từ 0,08 s, mỗi nhịp 55% sát thương gốc, chảy máu cách nhịp (4 tầng như cũ)
  function thuongFx(f) {                                                            // cập nhật hiệu ứng Thương mỗi khung (gây sát thương đúng nhịp); trả true khi xong để xoá
    const D = KT_DEF[f.i];
    if (f.i === 2) {
      while (f.n < f.m && f.t >= 0.08 + 0.08 * f.n) { f.n++; gay({ t: 'tron', x: f.x0 + f.ax * TS_STEP * f.n, y: f.y0 + f.ay * TS_STEP * f.n, r: D.r + 6, choang: f.k ? 0 : D.choang }, D.dame * (f.k || 1), f.daTrung, vkCrit('thuong'), KS_CRIT_X); }
      return f.t >= 0.08 + 0.08 * f.m + 0.45;
    }
    if (f.i === 3) {
      f.nt = f.nt || 0;                                                             // Long Xuyên: mũi khoan quét liên tục cả dải (LX_NHIP nhịp), không dùng daTrung nên mỗi nhịp trúng lại mọi con trong dải
      while (f.nt < LX_NHIP && f.t >= 0.04 + LX_GAP * f.nt) { f.nt++; f.hit = true; gay({ t: 'doan', x1: f.x0, y1: f.y0, x2: f.ex, y2: f.ey, w: D.r, lui: LX_LUI, nguon: 'lx' }, Math.max(1, Math.round(D.dame * LX_K)), null, vkCrit('thuong'), KS_CRIT_X); }
      if (!f.hit2 && f.t >= 0.42) { f.hit2 = true; gay({ t: 'tron', x: f.ex, y: f.ey, r: D.no, nguon: 'lx' }, D.dameNo, null, vkCrit('thuong'), KS_CRIT_X); }
      return f.t >= 0.72;
    }
    return f.t >= (f.i === 0 ? 0.66 : 0.27);                                        // Liên Thích 0,66 s; Phi Thương (vòng nổ) 0,27 s
  }
  function thuongDan(q, dt) {                                                       // Phi Thương bay: xuyên mọi thú trên đường; hết tầm hoặc chạm vật thì CẮM xuống và nổ xung kích. Trả true khi xong
    const D = KT_DEF[1], px = q.x, py = q.y, st = Math.min(D.v * dt, D.tam - q.d); q.t += dt;
    const dd = diemDung(px, py, px + q.ax * st, py + q.ay * st);
    q.x = dd[0]; q.y = dd[1]; q.d += Math.hypot(q.x - px, q.y - py);
    gay({ t: 'doan', x1: px, y1: py, x2: q.x, y2: q.y, w: D.r }, D.dame, q.daTrung, vkCrit('thuong'), KS_CRIT_X);
    if (dd[2] || q.d >= D.tam - 0.01) { gay({ t: 'tron', x: q.x, y: q.y, r: D.no }, D.dameNo, null, vkCrit('thuong'), KS_CRIT_X); skFx.push({ w: 'thuong', i: 1, t: 0, x: q.x, y: q.y }); thuongCamMoi(q); return true; }
    return false;
  }
  function skTickRiu(S, dt) {                                                       // kỹ năng RÌU đang tung (xem KR_DEF); cả 4 ngắm theo hướng (S.ax, S.ay), Thiên Phủ có thêm khoảng cách
    const D = KR_DEF[S.i];
    if (S.i === 0) {                                                                // Phách Lạc: gồng 0,2 s, nhát bổ chạm cả dải D.tam x (2 x D.r) trước mặt (bị vật cản chặn thì ngắn lại) + chảy máu
      if (!S.ok) { S.ok = true; const dd = diemDung(pl.x, pl.y - 10, pl.x + S.ax * D.tam, pl.y - 10 + S.ay * D.tam), L = Math.hypot(dd[0] - pl.x, dd[1] - (pl.y - 10)); skFx.push({ w: 'riu', i: 0, t: 0, cx: pl.x + S.ax * L / 2, cy: pl.y + S.ay * L / 2 + 2, x1: pl.x, y1: pl.y - 10, x2: dd[0], y2: dd[1], hit: false, daTrung: new Set() }); }
    } else if (S.i === 1) {                                                         // Toàn Phong Phủ: gồng 0,08 s rồi lướt D.lao px trong 0,4 s, 8 nhịp vòng r D.r cách 0,055 s từ 0,08 s (TP_NHIP), nhịp chẵn +1 tầng chảy máu
      if (S.t >= 0.08 && S.t < 0.48) tryMove(S.ax * D.lao / 0.4 * dt, S.ay * D.lao / 0.4 * dt);
      if (!S.ok) { S.ok = true; skFx.push({ w: 'riu', i: 1, t: 0, ax: S.ax }); }
      while (S.n < TP_NHIP && S.t >= 0.08 + TP_GAP * S.n) { const cm = riuLv5(1) || S.n % 2 === 0; S.n++; gay({ t: 'tron', x: pl.x, y: pl.y - 10, r: D.r, lui: TP_LUI, chay: cm ? D.chay : null }, Math.max(1, Math.round(D.dame * TP_K)), null, vkCrit('riu'), KS_CRIT_X); }   // vòng xoáy bám theo người suốt lúc lướt
    } else if (S.i === 2) {                                                         // Phi Phủ: sau 0,12 s ném rìu bay D.tam px; trúng con đầu / hết tầm / chạm vật thì cắm + bắn mảnh vỡ (xem riuDan)
      if (S.t >= 0.12 && !S.ok) { S.ok = true; skDan.push({ w: 'riu', x: pl.x + S.ax * 22, y: pl.y + TK_BODY + S.ay * 10, ax: S.ax, ay: S.ay, d: 0, t: 0, daTrung: new Set() }); }
    } else if (!S.ok) {                                                             // Thiên Phủ: điểm ngắm (kéo xa = xa, tối đa D.tam), nổ ở 0,3 s (xem riuFx); bị vật cản chặn thì dừng trước vật
      S.ok = true; const L = Math.min(S.dist, D.tam), dd = diemDung(pl.x, pl.y, pl.x + S.ax * L, pl.y + S.ay * L); skFx.push({ w: 'riu', i: 3, t: 0, x: dd[0], y: dd[1], hit: false });
    }
  }
  function skTickBua(S, dt) {                                                       // kỹ năng BÚA đang tung (xem KB_DEF); Chấn Địa không cần hướng, Liên Chấn ngắm hướng, Thiên Cân + Sơn Băng ngắm điểm (S.dist)
    const D = KB_DEF[S.i];
    if (S.i === 0) {                                                                // Chấn Địa: dậm ở 0,16 s, sóng tròn r 100 quanh người + choáng 1,5 s (hình: 2 vòng sóng, xem drawBuaFx)
      if (!S.ok) { S.ok = true; skFx.push({ w: 'bua', i: 0, t: 0, x: pl.x, y: pl.y, to: buaLv5(0) ? 1.3 : 1 }); }
      if (!S.n && S.t >= 0.16) { S.n = 1; gay({ t: 'tron', x: pl.x, y: pl.y - 6, r: D.r * (buaLv5(0) ? 1.3 : 1), choang: D.choang + (buaLv5(0) ? 0.5 : 0) }, D.dame, null, vkCrit('bua'), KS_CRIT_X); }
    } else if (S.i === 1) {                                                         // Liên Chấn: 3 cú đập ở KB_T0 + n x KB_DT s, mỗi cú tâm cách người 60 px (vòng r 55) rồi người TIẾN 70 px => tâm các cú cách nhau 70 px; đẩy lùi
      if (!S.ok) { S.ok = true; if (Math.abs(S.ax) >= 0.5) skFx.push({ w: 'bua', i: 1, t: 0, x: pl.x, y: pl.y, ax: S.ax, ay: S.ay }); }   // hướng gần ngang: 1 dải 3 vòng liền; hướng gần dọc: mỗi cú 1 vòng riêng (i 4)
      const ph = (S.t - KB_T0 - 0.03) / KB_DT, k = Math.floor(ph);
      if (k >= 0 && k < 2 && ph - k < 0.7) tryMove(S.ax * KB_BUOC / (KB_DT * 0.7) * dt, S.ay * KB_BUOC / (KB_DT * 0.7) * dt);
      while (S.n < 3 && S.t >= KB_T0 + S.n * KB_DT) {
        S.n++; const dd = diemDung(pl.x, pl.y - 10, pl.x + S.ax * BUA_TAM, pl.y - 10 + S.ay * BUA_TAM);
        gay({ t: 'tron', x: dd[0], y: dd[1], r: D.r, lui: D.lui }, D.dame, null, vkCrit('bua'), KS_CRIT_X);
        if (Math.abs(S.ax) < 0.5) skFx.push({ w: 'bua', i: 4, t: 0, x: dd[0], y: dd[1] + 10 });
      }
      if (S.n === 3 && S.t >= KB_T0 + 3 * KB_DT && buaLv5(1)) {                     // cấp 5: thêm 1 đợt chấn ở cuối, rộng hơn chút, đẩy lùi mạnh
        S.n = 4; const dd = diemDung(pl.x, pl.y - 10, pl.x + S.ax * BUA_TAM, pl.y - 10 + S.ay * BUA_TAM);
        gay({ t: 'tron', x: dd[0], y: dd[1], r: D.r * 1.3, lui: D.lui * 2 }, D.dame, null, vkCrit('bua'), KS_CRIT_X);
        skFx.push({ w: 'bua', i: 4, t: 0, x: dd[0], y: dd[1] + 10 }); puff(dd[0], dd[1] + 10, 46, 0.4, 0, -8);
      }
    } else if (S.i === 2) {                                                         // Thiên Cân: nhảy bổ tới điểm ngắm trong 0,4 s (miễn sát thương), tiếp đất ở 0,4 s: vùng r 80 + choáng 2 s
      if (!S.ok) { S.ok = true; const L = Math.min(S.dist, D.tam), dd = diemDung(pl.x, pl.y, pl.x + S.ax * L, pl.y + S.ay * L); S.tx = dd[0]; S.ty = dd[1]; S.ox = pl.x; S.oy = pl.y; skFx.push({ w: 'bua', i: 2, t: 0, x: dd[0], y: dd[1] }); }
      if (S.t < 0.4) { pl.invuln = true; const dx = S.tx - pl.x, dy = S.ty - pl.y, d = Math.hypot(dx, dy), v = Math.hypot(S.tx - S.ox, S.ty - S.oy) / 0.4; if (d > 1) { const st = Math.min(d, v * dt); tryMove(dx / d * st, dy / d * st); } }
      else if (!S.n) { S.n = 1; if (gay({ t: 'tron', x: pl.x, y: pl.y, r: D.r, choang: D.choang }, D.dame, null, vkCrit('bua'), KS_CRIT_X) > 0 && buaLv5(2)) ktS.canT = 3; puff(pl.x, pl.y + 1, 46, 0.4, 0, -8); }
    } else if (!S.ok) {                                                             // Sơn Băng: điểm ngắm (kéo xa = xa, tối đa D.tam), búa ánh sáng giáng xuống, nổ ở 0,4 s (xem buaFx); bị vật cản chặn thì dừng trước vật
      S.ok = true; const L = Math.min(S.dist, D.tam), dd = diemDung(pl.x, pl.y, pl.x + S.ax * L, pl.y + S.ay * L); skFx.push({ w: 'bua', i: 3, t: 0, x: dd[0], y: dd[1], hit: false });
    }
  }
  function buaFx(f) {                                                               // cập nhật hiệu ứng Búa mỗi khung; trả true khi xong để xoá
    if (f.i === 3) { const D = KB_DEF[3]; if (!f.hit && f.t >= 0.4) { f.hit = true; gay({ t: 'tron', x: f.x, y: f.y, r: D.r, choang: D.choang }, D.dame, null, vkCrit('bua'), KS_CRIT_X); if (buaLv5(3)) buaDaRoi(f.x, f.y, D.r); } return f.t >= 0.88; }
    return f.t >= (f.i === 0 ? 0.76 : f.i === 1 ? 1.1 : f.i === 2 ? 0.8 : 0.6);
  }
  function riuFx(f) {                                                               // cập nhật hiệu ứng Rìu mỗi khung; trả true khi xong để xoá
    if (f.i === 0) { const D = KR_DEF[0]; if (!f.hit && f.t >= 0.2) { f.hit = true; gay({ t: 'doan', x1: f.x1, y1: f.y1, x2: f.x2, y2: f.y2, w: D.r, chay: riuChayKn(0) }, D.dame, f.daTrung, vkCrit('riu'), KS_CRIT_X); } return f.t >= 0.66; }
    if (f.i === 1) return f.t >= 0.66;
    if (f.i === 2) return f.t >= 0.27;                                              // Phi Phủ cắm + mảnh vỡ 0,27 s
    const D = KR_DEF[3]; if (!f.hit && f.t >= 0.3) { f.hit = true; gay({ t: 'tron', x: f.x, y: f.y, r: D.r, chay: D.chay }, D.dame, null, vkCrit('riu'), KS_CRIT_X); if (riuLv5(3)) ktS.vung.push({ x: f.x, y: f.y, r: D.r, t: 0, n: 0 }); } return f.t >= 0.72;
  }
  function riuDan(q, dt) {                                                          // Phi Phủ bay: trúng con đầu thì DỪNG + cắm (không xuyên); hết tầm hoặc chạm vật cũng cắm. Cắm xong bắn mảnh vỡ quạt D.g (mỗi mảnh trúng gây chảy máu). Trả true khi xong
    const D = KR_DEF[2], px = q.x, py = q.y, st = Math.min(D.v * dt, D.tam - q.d); q.t += dt;
    const dd = diemDung(px, py, px + q.ax * st, py + q.ay * st);
    q.x = dd[0]; q.y = dd[1]; q.d += Math.hypot(q.x - px, q.y - py);
    const n = gay({ t: 'doan', x1: px, y1: py, x2: q.x, y2: q.y, w: D.r, chay: D.chay }, D.dame, q.daTrung, vkCrit('riu'), KS_CRIT_X);
    if (n > 0 || dd[2] || q.d >= D.tam - 0.01) {
      gay({ t: 'quat', x: q.x, y: q.y, ax: q.ax, ay: q.ay, r: D.no, g: D.g, chay: D.chay }, D.dameNo, q.daTrung, vkCrit('riu'), KS_CRIT_X);
      skFx.push({ w: 'riu', i: 2, t: 0, x: q.x, y: q.y, ax: q.ax }); riuVeMoi(q); return true;
    }
    return false;
  }
  function skTickDao(S, dt) {                                                       // kỹ năng ĐAO đang tung (xem KD_DEF)
    const D = KD_DEF[S.i], qd = (r, lui) => ({ t: 'quat', x: pl.x, y: pl.y - 10, ax: S.ax, ay: S.ay, r, g: D.g, lui });
    if (S.i === 0) {                                                                // Cuồng Đao: lao nhẹ, 3 nhát ở 0,06 / 0,19 / 0,32 s, mỗi nhát trúng lại cả quạt
      if (S.t < 0.4) tryMove(S.ax * 90 * dt, S.ay * 90 * dt);
      if (!S.ok) { S.ok = true; skFx.push({ w: 'dao', i: 0, t: 0, ax: S.ax, ay: S.ay }); }
      while (S.n < 3 && S.t >= 0.06 + S.n * 0.13) { S.n++; gay(qd(D.tam), D.dame, null, vkCrit('dao'), KS_CRIT_X); }
      if (S.t >= 0.42 && !S.ex && daoLv5(0)) { S.ex = true; gay(qd(D.tam), D.dame * 0.5, null, vkCrit('dao'), KS_CRIT_X); }   // cấp 5: chém thêm một nhát nữa, 50% sát thương (0,42 s, trong thời lượng 0,5 s)
    } else if (S.i === 1) {                                                         // Liệt Phong: quét nửa vòng, trúng ở 0,14 s, đẩy lùi mạnh
      if (!S.ok) { S.ok = true; skFx.push({ w: 'dao', i: 1, t: 0, ax: S.ax, ay: S.ay }); }
      if (!S.n && S.t >= 0.14) { S.n = 1; const k = qd(D.tam, D.lui); if (daoLv5(1)) k.choang = 0.8; gay(k, D.dame, null, vkCrit('dao'), KS_CRIT_X); }   // cấp 5: địch bị đẩy lùi còn choáng 0,8 s
    } else if (S.i === 2) {                                                         // Nguyệt Đao: sau 0,12 s tung vầng trăng (nổ khi trúng, xem skUpdate)
      if (S.t >= 0.12 && !S.ok) { S.ok = true; skDan.push({ w: 'dao', x: pl.x + S.ax * 22, y: pl.y + TK_BODY + S.ay * 10, ax: S.ax, ay: S.ay, d: 0, t: 0, daTrung: new Set() }); }
    } else if (!S.ok) {                                                             // Trảm Sơn: điểm ngắm (kéo xa = xa, tối đa D.tam), nổ ở 0,25 s (xem skUpdate); bị vật cản chặn thì dừng trước vật
      S.ok = true; const L = Math.min(S.dist, D.tam), dd = diemDung(pl.x, pl.y, pl.x + S.ax * L, pl.y + S.ay * L); skFx.push({ w: 'dao', i: 3, t: 0, x: dd[0], y: dd[1], hit: false });
    }
  }
  function skUpdate(dt) {
    boomUpdate(dt);
    for (let i = 0; i < 4; i++) if (sk.cd[i] > 0) sk.cd[i] = Math.max(0, sk.cd[i] - dt);
    for (let j = skFx.length - 1; j >= 0; j--) {
      const f = skFx[j]; f.t += dt;
      if (f.w === 'tt') { if (f.t >= f.d) skFx.splice(j, 1); continue; }
      if (f.w === 'thuong') { if (thuongFx(f)) skFx.splice(j, 1); continue; }
      if (f.w === 'riu') { if (riuFx(f)) skFx.splice(j, 1); continue; }
      if (f.w === 'bua') { if (buaFx(f)) skFx.splice(j, 1); continue; }
      if (f.w === 'cung') { if (cungFx(f)) skFx.splice(j, 1); continue; }
      if (f.w === 'no') { if (noFx(f, dt)) skFx.splice(j, 1); continue; }
      if (f.w === 'boom') { if (f.t >= 0.36) skFx.splice(j, 1); continue; }
      if (f.w === 'dao') {                                                           // hiệu ứng Đao: Trảm Sơn nổ ở 0,25 s; thời lượng từng hiệu ứng
        if (f.i === 3 && !f.hit && f.t >= 0.25) { f.hit = true; gay({ t: 'tron', x: f.x, y: f.y, r: KD_DEF[3].r }, KD_DEF[3].dame, null, vkCrit('dao'), KS_CRIT_X); if (daoLv5(3)) ktS.vet.push({ x: f.x, y: f.y, r: KD_DEF[3].r * 0.8, t: 0, n: 0 }); }   // cấp 5: để lại vết nứt đất
        if (f.t >= (f.i === 0 ? 0.5 : f.i === 1 ? 0.46 : f.i === 2 ? 0.27 : 0.66)) skFx.splice(j, 1);
        continue;
      }
      if (f.i === 0 && f.t < 0.3) f.L = Math.max(f.L, Math.hypot(pl.x - f.x0, pl.y - f.y0));
      if (f.i === 3 && !f.hit && f.t >= 0.3) { f.hit = true; gay({ t: 'tron', x: f.x, y: f.y, r: KS_DEF[3].r, dauAn: ktC() && ktC().kn[3].dacBiet ? 4 : 0 }, KS_DEF[3].dame, null, 1, 2); }   // luôn chí mạng x2; cấp 5: địch trúng chịu thêm 15% sát thương mọi nguồn 4 s (dauAn)
      if (f.t >= (f.i === 0 ? 0.5 : f.i === 1 ? 0.27 : f.i === 2 ? 0.64 : 0.66)) skFx.splice(j, 1);
    }
    for (let j = skDan.length - 1; j >= 0; j--) {
      const q = skDan[j]; if (q.w === 'no') { if (noDan(q, dt)) skDan.splice(j, 1); continue; } if (q.w === 'cung') { if (cungDan(q, dt)) skDan.splice(j, 1); continue; } if (q.w === 'thuong') { if (thuongDan(q, dt)) skDan.splice(j, 1); continue; } if (q.w === 'riu') { if ((q.ve ? riuVe : riuDan)(q, dt)) skDan.splice(j, 1); continue; }
      if (q.ve) { if (daoVe(q, dt)) skDan.splice(j, 1); continue; }                              // Nguyệt Đao cấp 5: lượt bay về tay
      const dao = q.w === 'dao', D = dao ? KD_DEF[2] : KS_DEF[1], px = q.x, py = q.y, st = Math.min(D.v * dt, D.tam - q.d); q.t += dt;
      const dd = diemDung(px, py, px + q.ax * st, py + q.ay * st);               // chạm tường / vật thì dừng ngay trước vật, nổ tại đó
      q.x = dd[0]; q.y = dd[1]; q.d += Math.hypot(q.x - px, q.y - py);
      const n = gay({ t: 'doan', x1: px, y1: py, x2: q.x, y2: q.y, w: D.r, ktBo: !!q.kc }, q.dm || D.dame * (q.mul || 1), q.daTrung, q.kc ? 0 : dao ? vkCrit('dao') : vkCrit('kiem'), KS_CRIT_X);   // q.dm / q.kc: Kiếm Thánh; q.mul: lưỡi phụ
      if (dao && n > 0) {                                                        // Nguyệt Đao: trúng con đầu thì NỔ (không xuyên), thú quanh đó ăn thêm 60% sát thương
        gay({ t: 'tron', x: q.x, y: q.y, r: D.no }, Math.round(D.dame * 0.6), q.daTrung, vkCrit('dao'), KS_CRIT_X);
        skFx.push({ w: 'dao', i: 2, t: 0, x: q.x, y: q.y }); daoVeMoi(q); skDan.splice(j, 1); continue;
      }
      if (dd[2] || q.d >= D.tam - 0.01) { skFx.push(dao ? { w: 'dao', i: 2, t: 0, x: q.x, y: q.y } : { i: 1, t: 0, x: q.x, y: q.y }); if (dao) daoVeMoi(q); skDan.splice(j, 1); }
    }
  }
  function skDown(id, i, p, b) { if (!kiemOn() || !daMoKn(i) || sk.cd[i] > 0) return; ka.i = i; ka.id = id; ka.bx = b.x; ka.by = b.y; ka.dx = 1; ka.dy = 0; ka.len = 0; ka.keo = false; ka.t0 = performance.now(); }
  function skMove(p) { const vx = p.x - ka.bx, vy = p.y - ka.by, L = Math.hypot(vx, vy); ka.len = L; if (L > KA_DEAD) { ka.keo = true; ka.dx = vx / L; ka.dy = vy / L; } }
  const tuLuc = t0 => Math.max(0, Math.min(1, (performance.now() - t0) / 1000 / (noLv5(2) ? NO_TU5 : KN_DEF[2].tu)));   // lực tụ 0..1 theo thời gian giữ
  function skUp() {
    const i = ka.i; if (i < 0) return; ka.i = -1; ka.id = null;
    const luc = vkLoai() === 'no' && i === 2 ? tuLuc(ka.t0) : 0;
    if (!ka.keo) { const h = skHuong(); skCast(i, h[0], h[1], h[2] || 110, luc, true); return; }      // không kéo: tung theo hướng đang quay
    if (ka.len < KA_DEAD) return;                                                   // kéo rồi đưa về tâm nút: huỷ
    skCast(i, ka.dx, ka.dy, Math.max(40, Math.min(1, ka.len / KA_MAX) * SKDf()[vkLoai() === 'boomerang' ? 1 : (vkLoai() === 'bua' || vkLoai() === 'cung') && i === 2 ? 2 : 3].tam), luc);
  }
  function skIcon(i, x, y, r) {                                                     // icon nút TẠM vẽ bằng nét (người dùng chốt: vẽ tạm)
    ctx.save(); ctx.strokeStyle = '#ffffff'; ctx.fillStyle = '#ffffff'; ctx.lineCap = 'round'; ctx.lineWidth = Math.max(2.5, r * 0.12);
    if (i === 0) { ctx.beginPath(); ctx.moveTo(x - r * 0.55, y); ctx.lineTo(x + r * 0.5, y); ctx.moveTo(x + r * 0.15, y - r * 0.3); ctx.lineTo(x + r * 0.5, y); ctx.lineTo(x + r * 0.15, y + r * 0.3); ctx.moveTo(x - r * 0.5, y - r * 0.25); ctx.lineTo(x - r * 0.1, y - r * 0.25); ctx.moveTo(x - r * 0.5, y + r * 0.25); ctx.lineTo(x - r * 0.1, y + r * 0.25); ctx.stroke(); }
    else if (i === 1) { ctx.beginPath(); ctx.arc(x - r * 0.3, y, r * 0.7, -1.05, 1.05); ctx.stroke(); ctx.beginPath(); ctx.arc(x - r * 0.12, y, r * 0.5, -1.05, 1.05); ctx.stroke(); }
    else if (i === 2) { ctx.beginPath(); ctx.arc(x, y, r * 0.55, 0.4, 4.4); ctx.stroke(); ctx.beginPath(); ctx.arc(x, y, r * 0.3, 3.5, 7.4); ctx.stroke(); }
    else { ctx.beginPath(); ctx.moveTo(x - r * 0.5, y - r * 0.5); ctx.lineTo(x + r * 0.5, y + r * 0.5); ctx.moveTo(x + r * 0.5, y - r * 0.5); ctx.lineTo(x - r * 0.5, y + r * 0.5); ctx.stroke(); ctx.beginPath(); ctx.arc(x, y, r * 0.12, 0, Math.PI * 2); ctx.fill(); }
    ctx.restore();
  }
  // Rune trên nút: chỉ nhuộm phần khảm cam theo màu bậc (đá + viền giữ nguyên), cache từng ảnh + bậc
  const runeCache = {};
  function runeBac(ten) {
    const img = UI[ten]; if (!img) return null;
    const b = kBac(), key = ten + ':' + b; if (runeCache[key]) return runeCache[key];
    const c = document.createElement('canvas'); c.width = img.naturalWidth; c.height = img.naturalHeight;
    const g = c.getContext('2d'); g.drawImage(img, 0, 0);
    try {
      const id = g.getImageData(0, 0, c.width, c.height), d = id.data, m = [1, 3, 5].map(i => parseInt(TIER_COL[b - 1].slice(i, i + 2), 16));
      const nx = c.width / 2, ny = c.height / 2; let xa = 0;                        // xa: điểm hình xa tâm nhất
      for (let i = 0; i < d.length; i += 4) {
        const R = d[i], G = d[i + 1], B = d[i + 2];
        if (d[i + 3] > 128) xa = Math.max(xa, Math.hypot((i / 4) % c.width + 0.5 - nx, Math.floor(i / 4 / c.width) + 0.5 - ny));
        const vang = R > 200 && G - B > 60;                                         // khảm vàng sáng
        if (!d[i + 3] || (!vang && (R <= 110 || R - B <= 70 || R - B <= R * 0.66 || R - G <= 30))) continue;   // không phải phần khảm cam / vàng
        const l = (0.3 * R + 0.59 * G + 0.11 * B) / 150;
        d[i] = Math.min(255, m[0] * l); d[i + 1] = Math.min(255, m[1] * l); d[i + 2] = Math.min(255, m[2] * l);
      }
      g.putImageData(id, 0, 0);
      const k = Math.min(1, 1.08 * nx / xa);                                        // hình vuông / dài (Địa Thứ...) thu vào cho lọt vòng khung
      if (k < 1) {
        const c2 = document.createElement('canvas'); c2.width = c.width; c2.height = c.height;
        c2.getContext('2d').drawImage(c, nx * (1 - k), ny * (1 - k), c.width * k, c.height * k);
        return (runeCache[key] = c2);
      }
    } catch (e) { return img; }                                                    // file://: canvas bị khóa, dùng màu gốc
    return (runeCache[key] = c);
  }
  function skBtnVe(k, b) {
    const i = +k[2], cd = sk.cd[i], on = ka.i === i || btnFlash[k] > 0, col = TIER_COL[kBac() - 1];
    const mo = daMoKn(i);
    const lo = KCD.lo[0] * kcdGeo().k;                                               // bán kính lòng ô
    ctx.save(); ctx.globalAlpha = pl.mount ? 0.2 : on ? 1 : 0.9;
    if (on) { ctx.lineWidth = 2.5; ctx.strokeStyle = '#ffe2a0'; ctx.beginPath(); ctx.arc(b.x, b.y, lo, 0, Math.PI * 2); ctx.stroke(); }
    if (!mo) { veKhoa({ x: b.x, y: b.y, r: lo }, MO_KN[i]); ctx.restore(); return; }   // chưa mở: ổ khóa + cấp thông thạo cần đạt
    const ru = ['kiem', 'dao', 'riu', 'thuong', 'bua', 'cung', 'no', 'boomerang'].includes(vkLoai()) && runeBac('kn-' + vkLoai() + '-' + (i + 1)), cr = lo * 1.7;   // biểu tượng rune 8 vũ khí; ảnh chưa tải xong thì vẽ nét
    if (ru) ctx.drawImage(ru, b.x - cr / 2, b.y - cr / 2, cr, cr); else skIcon(i, b.x, b.y, lo);
    if (cd > 0) {                                                                   // vòng hồi chiêu + số giây còn lại
      ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.beginPath(); ctx.moveTo(b.x, b.y); ctx.arc(b.x, b.y, lo, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (cd / SKDf()[i].hoi)); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.font = 'bold ' + Math.round(lo * 0.8) + 'px Tiny5, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(String(Math.ceil(cd)), b.x, b.y + 1);
    }
    ctx.restore();
  }
  function skVach() {                                                               // vạch báo trước khi đang kéo ngắm
    const i = ka.i, D = SKDf()[i], dao = vkLoai() === 'dao', tv = vkLoai() === 'thuong' || (vkLoai() === 'riu' && i < 3), ang = Math.atan2(ka.dy, ka.dx), col = TIER_COL[kBac() - 1], bx = pl.x, by = pl.y + TK_BODY;
    const z = 1 / (cam.zoom || 1);                                                  // nét vẽ tính theo màn hình (zoom nhỏ thì nét thế giới phải dày lên)
    ctx.save(); ctx.fillStyle = col; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.5 * z; ctx.setLineDash([8 * z, 6 * z]);
    if (vkLoai() === 'boomerang') { boomVach(i, D, bx, by, ang); }
    else if (vkLoai() === 'no') {                                                        // Nỏ: 3 kỹ năng đầu là dải thẳng, Nỏ Thần là quạt 120 độ
      ctx.translate(bx, by); ctx.rotate(ang); ctx.globalAlpha = 0.25; ctx.beginPath();
      if (i === 3) { ctx.moveTo(0, 0); ctx.arc(0, 0, D.tam, -D.g, D.g); ctx.closePath(); } else ctx.rect(0, -D.r, D.tam, D.r * 2);
      ctx.fill(); ctx.globalAlpha = 0.9; ctx.stroke();
    }
    else if (vkLoai() === 'cung' && i !== 2) {                                          // Cung: Liên Xạ = quạt hẹp ±12 độ; Lộn Tiễn + Lưu Tinh Tiễn = dải thẳng mảnh (Lộn Tiễn thêm vạch lùi); Vũ Tiễn = vòng đánh dấu (nhánh cuối)
      ctx.translate(bx, by); ctx.rotate(ang);
      if (i === 0) { ctx.globalAlpha = 0.3; ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, D.tam, -D.g, D.g); ctx.closePath(); ctx.fill(); ctx.globalAlpha = 0.9; ctx.stroke(); }
      else { ctx.globalAlpha = 0.3; ctx.fillRect(0, -D.r, D.tam, D.r * 2); ctx.globalAlpha = 0.9; ctx.strokeRect(0, -D.r, D.tam, D.r * 2); if (i === 1) { ctx.globalAlpha = 0.6; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-D.lui, 0); ctx.stroke(); } }
    }
    else if (vkLoai() === 'bua' && i === 0) { ctx.globalAlpha = 0.28; ctx.beginPath(); ctx.arc(pl.x, pl.y - 6, D.r, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 0.9; ctx.stroke(); }   // Búa - Chấn Địa: vòng sóng quanh người (không cần hướng)
    else if (vkLoai() === 'bua' && i === 1) { ctx.translate(bx, by); ctx.rotate(ang); ctx.globalAlpha = 0.3; ctx.fillRect(0, -D.r, D.tam, D.r * 2); ctx.globalAlpha = 0.9; ctx.strokeRect(0, -D.r, D.tam, D.r * 2); }   // Búa - Liên Chấn: dải thẳng chứa 3 vòng
    else if (tv) { ctx.translate(bx, by); ctx.rotate(ang); ctx.globalAlpha = 0.3; ctx.fillRect(0, -D.r, D.tam, D.r * 2); ctx.globalAlpha = 0.9; ctx.strokeRect(0, -D.r, D.tam, D.r * 2); }   // Thương: cả 4 kỹ năng là DẢI THẲNG dài D.tam, nửa rộng D.r; Rìu: 3 kỹ năng đầu là dải thẳng, Thiên Phủ là vòng đánh dấu (rơi xuống nhánh cuối)
    else if (vkLoai() === 'bua') { /* Búa i 2-3: xuống nhánh ngắm điểm bên dưới */ const d = Math.max(40, Math.min(1, ka.len / KA_MAX) * D.tam), dd = diemDung(pl.x, pl.y, pl.x + ka.dx * d, pl.y + ka.dy * d), tx = dd[0], ty = dd[1]; ctx.globalAlpha = 0.28; ctx.beginPath(); ctx.arc(tx, ty, D.r, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 0.9; ctx.stroke(); ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(tx, ty); ctx.stroke(); }
    else if (dao && i <= 1) { ctx.globalAlpha = 0.3; ctx.beginPath(); ctx.moveTo(pl.x, pl.y - 10); ctx.arc(pl.x, pl.y - 10, D.tam, ang - D.g, ang + D.g); ctx.closePath(); ctx.fill(); ctx.globalAlpha = 0.9; ctx.stroke(); }   // Đao: quạt (Cuồng Đao 150, Liệt Phong 180)
    else if (dao ? i === 2 : i <= 1) { ctx.translate(bx, by); ctx.rotate(ang); const w = D.r; ctx.globalAlpha = 0.3; ctx.fillRect(0, -w, D.tam, w * 2); ctx.globalAlpha = 0.9; ctx.strokeRect(0, -w, D.tam, w * 2); }
    else if (!dao && vkLoai() === 'kiem' && i === 2) { ctx.globalAlpha = 0.28; ctx.beginPath(); ctx.arc(pl.x, pl.y - 10, D.tam, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 0.9; ctx.stroke(); }
    else {
      const d = Math.max(40, Math.min(1, ka.len / KA_MAX) * D.tam), dd = diemDung(pl.x, pl.y, pl.x + ka.dx * d, pl.y + ka.dy * d), tx = dd[0], ty = dd[1];
      ctx.globalAlpha = 0.28; ctx.beginPath(); ctx.arc(tx, ty, D.r, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 0.9; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(tx, ty); ctx.stroke();
    }
    ctx.restore();
  }
  function drawKiemSkill() {
    if (ka.i >= 0 && ka.keo && ka.len >= KA_DEAD && kiemOn()) skVach();
    if (kiemOn() && vkLoai() === 'no' && ((ka.i === 2) || phimTu)) {               // đang giữ Tụ Lực: cầu sáng + vòng đầy dần
      const l = tuLuc(phimTu || ka.t0), y = pl.y + TK_BODY;
      kVe('tuN', l < 0.5 ? 0 : 1, pl.x + pl.face * 26, y, 0, NT_S * (0.45 + 0.4 * l), 1, 0.9, 0.5);
      ctx.save(); ctx.strokeStyle = l >= 1 ? '#ffd24a' : '#efe6cc'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(pl.x, pl.y - 70, 8, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * l); ctx.stroke(); ctx.restore();
    }
    drawBoom(); ktVeVet(); riuVeVung(); buaVeDa(); thuongVeCam(); ttVeThem();
    for (const f of skFx) {
      if (f.w === 'tt') { ttVe(f.k, Math.floor(f.t / f.d * 4), f.x, f.y, f.rong, 1, f.ang); continue; }
      if (f.w === 'boom') { drawBoomFx(f); continue; }
      if (f.w === 'dao') { drawDaoFx(f); continue; }
      if (f.w === 'thuong') { drawThuongFx(f); continue; }
      if (f.w === 'riu') { drawRiuFx(f); continue; }
      if (f.w === 'bua') { drawBuaFx(f); continue; }
      if (f.w === 'cung') { drawCungFx(f); continue; }
      if (f.w === 'no') { drawNoFx(f); continue; }
      if (f.i === 0) kVe('dash', Math.floor(f.t / 0.5 * 6), f.x0, f.y0 + TK_BODY, Math.atan2(f.ay, f.ax), Math.max(70, f.L + 24) / KS.dash.fw, 1, 1, 0, true);
      else if (f.i === 1) kVe('no', Math.floor(f.t / 0.09), f.x, f.y, 0, 100 / KS.no.fh, 1, 1, 0.5, true);
      else if (f.i === 2) kVe('xoay', Math.floor(f.t / 0.64 * 6), pl.x, pl.y - 18, 0, KS_DEF[2].r * ktPhongR() * 2 / KS.xoay.fw, 1, 1, 0.5, true);
      else kVe('thap', Math.floor(f.t / 0.66 * 6), f.x, f.y - 8, 0, KS_DEF[3].r * 2.16 / KS.thap.fw, 1, 1, 0.5, true);
    }
    for (const q of skDan) { if (q.w === 'no') { drawNoDan(q); continue; } if (q.w === 'cung') { drawCungDan(q); continue; } const a = Math.atan2(q.ay, q.ax); if (q.kc) { ttVe('ttKiemThanh', Math.min(2, Math.floor(q.t / 0.06)), q.x, q.y, 100, 1, a); continue; } if (q.w === 'riu') { kVe('phiBayR', Math.floor(q.t / 0.07) % 3, q.x, q.y, a, RP_S, q.ax < 0 ? -1 : 1, 1, 0.5, true); continue; } if (q.w === 'thuong') { kVe('phiBay', Math.floor(q.t / 0.07) % 3, q.x, q.y, a, TP_S, q.ax < 0 ? -1 : 1, 1, 0.5, true); continue; } if (q.w === 'dao') kVe('bayD', Math.floor(q.t / 0.07) % 3, q.x, q.y, a, DN_S, 1, 1, 0.5, true); else kVe('bay', Math.floor(q.t / 0.07) % 3, q.x, q.y, a, 90 / KS.bay.fh, 1, 1, 0.5, true); }
  }
  // Hình 4 kỹ năng Đao. Cuồng Đao: 3 vệt xước phía trước | Liệt Phong: xoáy quét quanh người | Nguyệt Đao: vầng trăng bay (đuôi chĩa sau) + nổ | Trảm Sơn: gai chém mọc lên từ điểm ngắm (đáy ảnh = điểm ngắm). Chỉnh cỡ: DC_S, DL_S, DN_S, DNO_S, DT_S.
  const DC_S = 0.6, DL_S = 0.85, DN_S = 0.55, DNO_S = 0.7, DT_S = 0.62;
  // Hình 4 kỹ năng Thương. Liên Thích: chùm vệt đâm mọc từ người | Phi Thương: thương bay (mũi chĩa trước) + vòng xung kích lúc cắm | Địa Thứ: cụm gai đá trồi dọc dải (đáy ảnh = mặt đất) | Long Xuyên: mũi khoan đầu rồng mọc từ người, nổ cuối. Chỉnh cỡ: TL_S, TP_S, TPN_S, TD_S, TLX_S.
  const TL_S = 0.7, TP_S = 0.5, TPN_S = 0.45, TD_S = 0.38, TLX_S = 0.6;
  // Hình 4 kỹ năng Rìu. Phách Lạc: rìu ánh sáng bổ xuống + nứt đất ở GIỮA dải (đáy ảnh = mặt đất) | Toàn Phong Phủ: vòng 3 lưỡi xoáy quanh người (bụi chĩa sau, lật theo hướng lướt) | Phi Phủ: rìu xoay bay + cắm nổ mảnh vỡ | Thiên Phủ: rìu khổng lồ giáng xuống điểm ngắm (tâm vòng đất nứt cách đáy ảnh ~26%). Chỉnh cỡ: RPL_S, RT_S, RP_S, RPN_S, RTH_S.
  const RPL_S = 0.62, RT_S = 0.58, RP_S = 0.55, RPN_S = 0.55, RTH_S = 0.68;
  function drawRiuFx(f) {
    if (f.i === 0) { const sc = RPL_S * kBoost(); kVe('phachR', Math.floor(f.t / 0.66 * 6), f.cx, f.cy - 0.465 * KS.phachR.fh * sc, 0, RPL_S, 1, 1, 0.5, true); }
    else if (f.i === 1) { const L = f.ax < 0; kVe('toanR', Math.floor(f.t / 0.66 * 6), pl.x, pl.y - 14, L ? Math.PI : 0, RT_S, L ? -1 : 1, 1, 0.5, true); }
    else if (f.i === 2) { const L = f.ax < 0; kVe('phiNoR', Math.floor(f.t / 0.09), f.x, f.y, L ? Math.PI : 0, RPN_S, L ? -1 : 1, 1, 0.5, true); }
    else { const sc = RTH_S * kBoost(); kVe('thienR', Math.floor(f.t / 0.72 * 6), f.x, f.y - 0.24 * KS.thienR.fh * sc, 0, RTH_S, 1, 1, 0.5, true); }
  }
  // Hình 4 kỹ năng Búa (tất cả đặt theo tâm vòng đá dưới đất: BB_RING = tâm vòng đá thấp hơn tâm khung bao nhiêu phần chiều cao). Chấn Địa: 2 vòng sóng r 100 quanh người | Liên Chấn: dải 3 vòng liền (hướng ngang) hoặc mỗi cú 1 vòng nhỏ (hướng dọc) | Thiên Cân: tia sáng + búa rơi, nổ ở 0,4 s | Sơn Băng: búa ánh sáng khổng lồ giáng xuống, nổ ở 0,4 s. Chỉnh cỡ: CD_S, LC_S, CB_S, TC_S, SB_S.
  const CD_S = 0.95, LC_S = 0.95, CB_S = 0.55, TC_S = 0.62, SB_S = 0.68, BB_RING = 0.2;
  function drawBuaFx(f) {
    if (f.i === 0) { const to = f.to || 1, sc = CD_S * to * kBoost(); if (f.t >= 0.1) kVe('chanB', Math.min(5, Math.floor((f.t - 0.1) / 0.11)), f.x, f.y + 4 - BB_RING * KS.chanB.fh * sc, 0, CD_S * to, 1, 1, 0.5, true); }
    else if (f.i === 1) {                                                           // dải 3 vòng: khung 0 = 1 vòng (cú 1), khung 1 = 2 vòng (cú 2), khung 2+ = 3 vòng; đặt giữa 3 tâm đập
      const k = KB_T0, i = f.t < k ? -1 : f.t < k + KB_DT ? 0 : f.t < k + 2 * KB_DT ? 1 : 2 + Math.floor((f.t - k - 2 * KB_DT) / 0.14), L = f.ax < 0, sc = LC_S * kBoost();
      const d = BUA_TAM + KB_BUOC, mx = f.x + f.ax * d, my = f.y + f.ay * d - 10;
      if (i >= 0) kVe('lienB', i, mx, my + 10 - BB_RING * KS.lienB.fh * sc, L ? Math.PI : 0, LC_S, L ? -1 : 1, 1, 0.5, true);
    }
    else if (f.i === 4) kVe('chanB', Math.min(5, Math.floor(f.t / 0.1)), f.x, f.y - BB_RING * KS.chanB.fh * CB_S, 0, CB_S, 1, 1, 0.5, true);
    else if (f.i === 2) { const sc = TC_S * kBoost(); kVe('thienB', f.t < 0.4 ? Math.floor(f.t / 0.2) : Math.min(5, 2 + Math.floor((f.t - 0.4) / 0.1)), f.x, f.y + 4 - BB_RING * KS.thienB.fh * sc, 0, TC_S, 1, 1, 0.5, true); }
    else { const sc = SB_S * kBoost(); kVe('sonB', f.t < 0.4 ? Math.floor(f.t / 0.2) : Math.min(5, 2 + Math.floor((f.t - 0.4) / 0.12)), f.x, f.y + 4 - BB_RING * KS.sonB.fh * sc, 0, SB_S, 1, 1, 0.5, true); }
  }
  function drawThuongFx(f) {
    const a = Math.atan2(f.ay || 0, f.ax || 1), fl = Math.cos(a) < 0 ? -1 : 1;      // quay về trái thì lật dọc để đầu rồng không bị úp ngược
    if (f.i === 0) kVe('lienT', Math.floor(f.t / 0.66 * 6), pl.x + Math.cos(a) * 10, pl.y + TK_BODY + Math.sin(a) * 10, a, TL_S, 1, 1, 0, true);
    else if (f.i === 1) kVe('phiNo', Math.floor(f.t / 0.09), f.x, f.y, 0, TPN_S, 1, 1, 0.5, true);
    else if (f.i === 2) {
      for (let k = 1; k <= f.m; k++) {
        const tk = f.t - (0.08 + 0.08 * (k - 1)); if (tk < 0 || tk >= 0.5) continue;
        kVe('diaT', Math.min(5, Math.floor(tk / 0.5 * 6)), f.x0 + f.ax * TS_STEP * k, f.y0 + f.ay * TS_STEP * k - 30 * TD_S, 0, TD_S, 1, 1, 0.5, true);
      }
    }
    else kVe('longT', Math.floor(f.t / 0.72 * 6), pl.x + Math.cos(a) * 10, pl.y + TK_BODY + Math.sin(a) * 10, a, TLX_S, fl, 1, 0, true);
  }
  function drawDaoFx(f) {
    const a = Math.atan2(f.ay, f.ax);
    if (f.i === 0) kVe('cuong', Math.floor(f.t / 0.5 * 6), pl.x + Math.cos(a) * 48, pl.y + TK_BODY + Math.sin(a) * 40, a, DC_S, 1, 1, 0.5, true);
    else if (f.i === 1) kVe('liet', Math.floor(f.t / 0.46 * 6), pl.x, pl.y + TK_BODY + 4, a, DL_S, 1, 1, 0.5, true);
    else if (f.i === 2) kVe('noD', Math.floor(f.t / 0.09), f.x, f.y, 0, DNO_S, 1, 1, 0.5, true);
    else { const sc = DT_S * kBoost(); kVe('tram', Math.floor(f.t / 0.66 * 6), f.x, f.y - KS.tram.fh * sc / 2 + 6, 0, DT_S, 1, 1, 0.5, true); }
  }
  addEventListener('keydown', e => { if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return; const n = '1234'.indexOf(e.key); if (n >= 0 && kiemOn()) { if (n === 2 && vkLoai() === 'no') { phimTu = performance.now(); return; } const h = skHuong(); skCast(n, h[0], h[1], h[2] || 110, 0, true); } });
  let phimTu = 0;
  addEventListener('keyup', e => { if (e.key !== '3' || !phimTu) return; const l = tuLuc(phimTu); phimTu = 0; if (kiemOn() && vkLoai() === 'no') { const h = skHuong(); skCast(2, h[0], h[1], h[2] || 110, l, true); } });

  // DÂY CUNG / NỎ theo nhịp bắn (chỉ là hình). Cung: nghỉ = dây thẳng; kéo dần kèm tên, nhả đúng lúc tên bay ra, dây rung. Nỏ: nghỉ = đã lên dây + lắp tên; bắn thì dây bật, sau đó kéo lại.
  let dayNhaT = 9, dayTruoc = false;
  function capNhatDay(dt) {
    const vk = rig && rig.vk, l = vk && vk.loai; if (l !== 'cung' && l !== 'no') return;
    vk.mau = TIER_COL[kBac() - 1];                                                // dây + tên đang lắp cùng màu bậc với tên bay
    let p = -1, nha = 0;                                                            // p: giây đã qua của phát bắn đang diễn ra, nha: giây nhả dây
    if ((pl.act === 'atk1' || pl.act === 'atk2') && !pl.mount) {
      if (pl.sk) { if (!(l === 'no' && pl.sk.i === 3)) { p = pl.sk.t; nha = l === 'no' ? 0.08 : [0.1, 0.3, 0.2, 0.3][pl.sk.i]; } }
      else { p = pl.at; nha = l === 'no' ? NO_ATK_T * NO_CHAM : CUNG_ATK_T * CUNG_CHAM; }
    }
    const daNha = p >= 0 && p >= nha;
    if (daNha && !dayTruoc) dayNhaT = 0; else dayNhaT += dt;
    dayTruoc = daNha; vk.rung = dayNhaT;
    if (l === 'cung') {
      const keo = p >= 0 && !daNha ? Math.min(1, p / (nha * 0.85)) : 0;
      vk.keo = keo; vk.ten = p >= 0 && !daNha;
      vk.nham = p < 0 ? 0 : !daNha ? Math.min(1, p / (nha * 0.5)) : Math.max(0, 1 - (p - nha) / 0.18);
    } else {
      const dai = p >= 0 && pl.sk ? 0.3 : NO_ATK_T * 0.5;                           // thời gian lên lại dây
      const keo = daNha ? Math.max(0, Math.min(1, (p - nha - 0.2) / dai)) : 1;
      vk.keo = keo; vk.ten = keo >= 1;
    }
  }

  function updatePlayer(dt) {
    vkCapNhatChiSo(); if (pl.nhanhT > 0) pl.nhanhT -= dt;
    if ((atkHeld.size > 0 || keys.has('j') || keys.has(' ')) && !pl.mount) pressAttack();   // đè nút/phím Đánh: tự nối đòn (lúc bận thì pressAttack nhớ lệnh, đòn xong đánh tiếp)
    ATK_T = vkLoai() === 'boomerang' ? BM_ATK_T : vkLoai() === 'no' ? NO_ATK_T : vkLoai() === 'cung' ? CUNG_ATK_T : vkLoai() === 'kiem' ? KIEM_ATK_T : vkLoai() === 'dao' ? DAO_ATK_T : vkLoai() === 'thuong' ? THUONG_ATK_T : vkLoai() === 'riu' ? RIU_ATK_T : vkLoai() === 'bua' ? BUA_ATK_T : NV.CFG.danhGiay; ATK_T *= 2 - pl.tlK; if (pl.cv) ATK_T = CV_T;   // mệt: đòn chậm lại (+25% / +50% thời gian); đánh giả khi nhặt / chặt: nhịp riêng
          // nhịp đánh theo vũ khí (Kiếm nhanh hơn tay không)
    if (sk.w !== vkLoai()) { sk.w = vkLoai(); sk.cd.fill(0); ka.i = -1; }               // đổi loại vũ khí: hồi chiêu kỹ năng làm lại từ đầu (đổi bậc thì giữ)
    if (pl.cv && !pl.act && !pl.mount && !dongBang()) { pl.act = pl.lastAtk === 'atk1' ? 'atk2' : 'atk1'; pl.at = 0; pl.buf = null; pl.cvAct = true; pl.lunge = false; pl.ax = pl.dir === 1 ? pl.face : 0; pl.ay = pl.dir === 0 ? 1 : pl.dir === 2 ? -1 : 0; pl.daDanh = true; pl.daVet = true; }   // NHẶT / CHẶT (15/12/2026): vung công cụ liên tục tới khi xong = đòn đánh GIẢ (không sát thương, không vệt chém, đứng yên; đẩy cần thì ngắt)
    const inp = dirInput(), a = pl.act;
    pl.t += dt; pl.at += dt * (!pl.sk && (pl.act === 'atk1' || pl.act === 'atk2') ? 1 + (pl.cungDanh || 0) : 1); pl.invuln = false;   // cungDanh: thú cưng buff tốc đánh
    pl.rollCd = Math.max(0, pl.rollCd - dt); pl.khCd = Math.max(0, pl.khCd - dt); pl.khThuT = pl.act === 'death' ? 0 : Math.max(0, (pl.khThuT || 0) - dt); khUpdate(dt); capNhatChu(dt); tkUpdate(dt); skUpdate(dt); ktCapNhat(dt); if (pl.sk && pl.act !== 'atk1') pl.sk = null; pl.comboT = Math.max(0, pl.comboT - dt); pl.bufT = Math.max(0, pl.bufT - dt);
    for (const k in btnFlash) btnFlash[k] = Math.max(0, btnFlash[k] - dt);
    pl.moving = false;
    if (dongBang()) { db.bang -= dt; pl.act = null; pl.at = 0; pl.buf = null; pl.sk = null; return; }   // đóng băng: đứng yên, không làm gì được
    if (a === 'roll') {
      const p = Math.min(1, pl.at / ROLL_T), v = ROLL_DIST / (ROLL_T * 0.7) * (1 - 0.6 * p) * (inWater(pl.x, pl.y) ? NUOC_NGUOI : 1);   // nhanh lúc đầu, chậm dần (tổng ~ROLL_DIST)
      const ox = pl.x, oy = pl.y;
      tryMove(pl.rx * v * dt, pl.ry * v * dt);
      pl.dustT -= dt;
      if (pl.dustT <= 0 && Math.hypot(pl.x - ox, pl.y - oy) > 0.5) { puff(pl.x - pl.rx * 14, pl.y + 1 - pl.ry * 14, 32, 0.36, -pl.rx * 30, -pl.ry * 30 - 8); pl.dustT = 0.07; }  // vệt bụi khi lăn
      pl.invuln = p > 0.2 && p < 0.8;                         // ~0,2s miễn sát thương giữa lúc lăn
      if (p >= 1) { endAct(); puff(pl.x + pl.rx * 6, pl.y + 2, 38, 0.38, pl.rx * 25, -6); }    // bật dậy
    } else if ((a === 'atk1' || a === 'atk2') && pl.sk) {                       // đang tung kỹ năng Kiếm (skTick)
      skTick(dt, inp); if (pl.at >= pl.sk.dur) { pl.sk = null; endAct(); }
    } else if ((a === 'atk1' || a === 'atk2') && pl.cvAct) {                    // đánh giả (nhặt / chặt): chỉ chạy hoạt ảnh
      if (inp.l > 0.05) NHAT.huy(); else if (pl.at >= ATK_T) { endAct(); pl.cvAct = false; }
    } else if (a === 'atk1' || a === 'atk2') {
      const dur = ATK_T, p = pl.at / dur;
      const kn = inWater(pl.x, pl.y) ? NUOC_NGUOI : 1;
      if (inp.l > 0.05) tryMove(inp.vx * PL_SPEED * ATK_MOVE * kn * dt, inp.vy * PL_SPEED * ATK_MOVE * kn * dt);   // vừa đánh vừa LƯỚT theo cần (10/12/2026, thay cú lao cố định): hướng đòn khoá lúc bắt đầu, thân đi theo cần; thả cần thì đứng đánh
      if (p < chamP()) quayVeMucTieu((chamP() - p) * dur, p < 0.25);                 // đang vung chưa chạm: hướng đòn bám theo mục tiêu mỗi khung (đổi dáng chỉ ở 25% đầu cho khỏi giật)
      if (p < 0.25) { pl.daDanh = false; pl.daVet = false; }
      else if (p >= 0.28 && !pl.daVet) { pl.daVet = true; if (!(rig && rig.vk) || vkLoai() === 'kiem' || vkLoai() === 'dao' || vkLoai() === 'thuong' || vkLoai() === 'riu' || vkLoai() === 'bua') tkSpawn(a === 'atk2'); }   // vệt tay không / Kiếm / Đao / Thương / Rìu / Búa
      else if (p >= chamP() && !pl.daDanh) { pl.daDanh = true; const hh = quayVeMucTieu(0, false); if (vkLoai() === 'boomerang') boomNem(); else if (vkLoai() === 'no') noBan(); else if (vkLoai() === 'cung') cungBan(); else if (window.THU && vkLoai() === 'bua') { const bdd = hh ? Math.max(20, Math.min(BUA_TAM + 25, hh.d)) : BUA_TAM, dd = diemDung(pl.x, pl.y - 10, pl.x + pl.ax * bdd, pl.y - 10 + pl.ay * bdd);   // Búa: tâm vòng đập đặt ngay chỗ thú (tối đa tầm + 25)
          THU.nguoiGayVung({ t: 'tron', x: dd[0], y: dd[1], r: BUA_R, ...buaChoang() }, BUA_DAME, null, vkCrit('bua'), KS_CRIT_X); } else if (window.THU) THU.nguoiDanh(pl.x, pl.y, pl.ax, pl.ay, vkLoai() === 'kiem' ? KIEM_TAM : vkLoai() === 'dao' ? DAO_TAM : vkLoai() === 'thuong' ? THUONG_TAM : vkLoai() === 'riu' ? RIU_TAM : 0, vkLoai() === 'dao' ? DAO_GOC : vkLoai() === 'riu' ? RIU_GOC : 0, vkLoai() === 'thuong' ? THUONG_RONG : 0, vkLoai() === 'riu' ? riuChay() : null); }   // đòn chạm: thú trong quạt bị trừ máu + chọc giận (thu.js, B0.5)
      if (pl.at >= dur) endAct();
    } else if (a === 'hurt') {
      if (!pl.noKnock) tryMove(-pl.face * 140 * Math.max(0, 1 - pl.at / 0.3) * dt, 0);   // noKnock: thú đánh thử (B0.4) chỉ nháy đỏ, không đẩy lùi
      if (pl.at >= HURT_T) endAct();
    } else if (a !== 'death') {
      if (guardHeld() && a !== 'guard') { pl.act = 'guard'; pl.at = 0; if (window.NHIEMVU) NHIEMVU.bao('nom', 'Đỡ'); }
      else if (!guardHeld() && a === 'guard') { pl.act = null; pl.at = 0; }
      const wasMoving = pl.prevMoving; pl.moving = inp.l > 0.05; pl.prevMoving = pl.moving;
      if (pl.moving && !wasMoving) { pl.dist = 0; pl.foot = 0; }       // bắt đầu chạy: vào khung chạm đất số 1
      if (pl.moving) {
        const uot = inWater(pl.x, pl.y);
        const step = PL_SPEED * ((uot ? NUOC_NGUOI : 1) + (pl.mount ? MOUNT_BY_ID[pl.mount].toc : 0)) * (pl.act === 'guard' ? GUARD_SLOW : 1) * tocNhan() * pl.tlK * chamLanh() * (pl.nhanhT > 0 ? pl.nhanhK : 1) * (1 + (pl.cungToc || 0)) * ktToc() * dt;   // buff tăng tốc quảng trường + thú cưng x2; cưỡi: tốc độ gốc x (1 + % của thú) (A3)
        const ox = pl.x, oy = pl.y;
        tryMove(inp.vx * step, inp.vy * step);
        const went = Math.hypot(pl.x - ox, pl.y - oy);        // bị chặn thì không tung bụi
        pl.dist += went; setDir(inp.vx, inp.vy);
        if (went > step * 0.3 && pl.mount && !uot) stampPrint(inp.vx / inp.l, inp.vy / inp.l);
        if (went > step * 0.3 && pl.mount) {
          // đang cưỡi: bụi + dấu chân lấy từ ảnh thú, không tung bụi người
        } else if (went > step * 0.3 && pl.act !== 'guard' && !uot) {
          const foot = Math.floor(pl.dist / (RUN_STEP_PX * FOOT_FRAMES));    // 2 lần chạm đất mỗi vòng chạy, tính theo quãng đường
          if (foot !== pl.foot) { pl.foot = foot; puff(pl.x - inp.vx / inp.l * 14, pl.y + 1 - inp.vy / inp.l * 10, 31, 0.38, -inp.vx * 28, -inp.vy * 28 - 8); }
        }
        if (Math.abs(inp.vx) > 0.2) pl.face = inp.vx > 0 ? 1 : -1;       // chỉ đổi hướng khi thật sự đi ngang
      }
    }
    // lệnh đã nhớ: chạy khi rảnh (lăn khi hết hồi, đánh khi xong hành động)
    if (pl.buf && pl.bufT > 0 && pl.act !== 'death' && pl.act !== 'hurt') {
      if (pl.buf === 'roll' && pl.rollCd <= 0) startAct('roll');
      else if (pl.buf === 'atk' && pl.act !== 'roll' && pl.act !== 'atk1' && pl.act !== 'atk2') { pl.buf = null; pressAttack(); }
    }
  }
  // ===== Nhân vật pixel vẽ bằng code (nhanvat.js): Di chuyển, Đánh, Lăn, Đỡ, Thương (nháy đỏ), Chết. Bóng + vệt chém do rig tự vẽ =====
  let rig = null, rigPX = pl.x, rigPY = pl.y;
  const RIG_PXU = 0.30;
  function updateRig(dt) {
    if (!rig) return;
    const went = Math.hypot(pl.x - rigPX, pl.y - rigPY); rigPX = pl.x; rigPY = pl.y;
    rig.pxu = RIG_PXU;
    if (pl.act === 'roll' && !rig.roll) { rig.dir = pl.dir; rig.face = pl.face; rig.startRoll(ROLL_T); }
    capNhatDay(dt);
    rig.update(dt, { moving: !pl.mount && pl.moving && pl.act !== 'roll' && pl.act !== 'death', dist: pl.act === 'roll' || pl.mount ? 0 : went, dir: pl.mount ? 1 : pl.dir, face: pl.face, act: pl.act, at: pl.at, atkT: ATK_T, hurtT: HURT_T });
    rig.events.length = 0;                                    // bụi chân đã do game xử lý
  }
  // ---- LỘI NƯỚC (10/12/2026, Phần 1): ngập nửa chân + gợn sóng. Chỉ hình ảnh, tốc độ giảm đã có ở inWater/NUOC_NGUOI ----
  const WADE_SINK = 11;        // độ ngập tối đa (px thế giới) - khoảng nửa cẳng chân
  const WADE_RATE = 7;         // tốc độ ngập/nhô lên khi bước vào/ra khỏi nước (1/giây) -> mép nước không bị cắt cụt đột ngột
  const RIP_MAX = 40;
  const ripples = [];          // gợn sóng đứng yên tại chỗ đã tạo ra (tọa độ thế giới)
  let wet = 0, ripT = 0;       // wet 0..1: mức ngập hiện tại
  function addRipple(x, y, r1, life) { ripples.push({ x, y, r1, life, age: 0 }); if (ripples.length > RIP_MAX) ripples.shift(); }
  function updateWade(dt) {
    const inW = pl.act !== 'death' && inWater(pl.x, pl.y);
    wet += ((inW ? 1 : 0) - wet) * Math.min(1, WADE_RATE * dt); if (wet < 0.01) wet = 0;
    if (inW) {
      ripT -= dt;
      if (ripT <= 0) {                                        // đang đi: gợn dày + rộng hơn; đứng yên: gợn thưa, nhẹ
        const mv = pl.moving && pl.act !== 'death';
        ripT = mv ? 0.22 : 0.95;
        addRipple(pl.x + (Math.random() - 0.5) * 6, pl.y + 1, mv ? 24 + (pl.mount ? 14 : 0) : 16, mv ? 0.7 : 1.0);
      }
    } else ripT = 0;
    for (let i = ripples.length - 1; i >= 0; i--) { const r = ripples[i]; r.age += dt; if (r.age >= r.life) ripples.splice(i, 1); }
  }
  function drawRipples() {
    if (!ripples.length) return;
    ctx.save(); ctx.lineWidth = 1.6;
    for (const r of ripples) {
      const t = r.age / r.life, e = 1 - (1 - t) * (1 - t);    // nở nhanh lúc đầu rồi chậm
      const rx = 5 + (r.r1 - 5) * e, a = (1 - t) * 0.75;
      ctx.strokeStyle = 'rgba(225,245,250,' + a.toFixed(3) + ')';
      ctx.beginPath(); ctx.ellipse(r.x, r.y, rx, rx * 0.36, 0, 0, Math.PI * 2); ctx.stroke();
      if (t < 0.7) {                                          // vòng trong mờ hơn, nở chậm hơn
        ctx.strokeStyle = 'rgba(190,225,235,' + (a * 0.55).toFixed(3) + ')';
        ctx.beginPath(); ctx.ellipse(r.x, r.y, rx * 0.6, rx * 0.6 * 0.36, 0, 0, Math.PI * 2); ctx.stroke();
      }
    }
    ctx.restore();
  }
  function drawWaterline(x, y, d) {   // dải nước phủ quanh chỗ ngập (vẽ SAU thân): mặt nước nửa trong suốt + viền sáng + gợn nhẹ
    const wob = Math.sin(fxT * 6) * 0.8, yy = y - d + 1;
    ctx.save();
    ctx.fillStyle = 'rgba(60,125,150,0.50)';
    ctx.beginPath(); ctx.ellipse(x, yy, 19, 5.5 + wob * 0.3, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(225,245,250,0.85)'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.ellipse(x, yy, 19 + wob, 5.5, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  }
  function drawPlayer() {
    const a = pl.act, dead = a === 'death';
    if (pl.mount && !dead && drawMounted()) return;           // đang cưỡi: vẽ thú + người ngồi (A2)
    if (rig) {
      ctx.save();
      if (pl.invuln && a !== 'roll') ctx.globalAlpha = 0.65;
      const sink = a === 'roll' || dead ? 0 : WADE_SINK * wet;            // lăn / chết: không cắt chân (thân xoay, cắt sẽ lỗi)
      if (sink > 0.5) {                                                   // ngập: chỉ vẽ phần thân phía trên mặt nước
        ctx.beginPath(); ctx.rect(pl.x - 400, pl.y - 600, 800, 600 - sink); ctx.clip();
        rig.draw(ctx, pl.x, pl.y);
        ctx.restore();
        drawWaterline(pl.x, pl.y, sink);
        return;
      }
      rig.draw(ctx, pl.x, pl.y);
      ctx.restore();
    }
  }

  const drawPlayerLayer = () => { drawDust(); drawRipples(); drawPlayer(); drawKhienIcon(); drawVetTay(); drawKiemSkill(); };

  // ===== THÚ CƯỠI: Ngựa, Báo, Hổ răng kiếm, Sói, Heo rừng, Gấu khổng lồ, Tê giác, Trike, Lạc đà, Hươu sừng tấm, VIP: Sư tử dung nham, Báo tuyết băng giá, Kỳ lân sấm sét, Hổ bão tố, Sói lửa địa ngục, Magmasaur, Megalania độc, Manticore, SIÊU VIP hư không (5 con), Sự kiện: Lân sư Tết, Tuần lộc Giáng sinh (sheet kiểu mới 4x4; xem HUONG-DAN-THEM-THU-CUOI.md) =====
  // toc = cộng thêm vào tốc độ chạy (0,20 = +20%). h = chiều cao thân lúc đứng trong thế giới (px). grid = sheet nền trắng chia lưới đều.
  const MOUNT_STEP_PX = 28;                                   // mỗi khung chạy của thú ứng 28 px đã đi
  const MOUNTS = [
    { id: 'ngua-thuong', ten: 'Ngựa thường', toc: 0.50, file: 'thu-cuoi/ngua-thuong.webp', h: 141, grid: { cot: 4, hang: ['dung', 'chay', 'bui', 'dau'] }, step: 46, soloEdge: true, puffMax: 6000, split: 1, buiK: 0.64, buiX: -0.41, dauK: 0.63 },
    { id: 'bao-thuong', ten: 'Báo thường', toc: 0.60, file: 'thu-cuoi/bao-thuong.webp', h: 113, grid: { cot: 4, hang: ['dung', 'chay', 'bui', 'dau'] }, step: 46, soloEdge: true, puffMax: 6000, split: 1, buiK: 0.65, buiX: -0.41, dauK: 0.66 },
    { id: 'ho-rang-kiem-thuong', ten: 'Hổ răng kiếm thường', toc: 0.55, file: 'thu-cuoi/ho-rang-kiem-thuong.webp', h: 142, grid: { cot: 4, hang: ['dung', 'chay', 'bui', 'dau'] }, step: 46, soloEdge: true, puffMax: 6000, split: 1, buiK: 0.62, buiX: -0.45, dauK: 0.76 },
    { id: 'soi-thuong', ten: 'Sói thường', toc: 0.55, file: 'thu-cuoi/soi-thuong.webp', h: 132, grid: { cot: 4, hang: ['dung', 'chay', 'bui', 'dau'] }, step: 46, soloEdge: true, haloMin: 235, puffMax: 6000, split: 1, buiK: 0.65, buiX: -0.40, dauK: 0.80 },
    { id: 'heo-rung-thuong', ten: 'Heo rừng thường', toc: 0.45, file: 'thu-cuoi/heo-rung-thuong.webp', h: 138, grid: { cot: 4, hang: ['dung', 'chay', 'bui', 'dau'] }, step: 46, soloEdge: true, puffMax: 6000, split: 1, buiK: 0.67, buiX: -0.43, dauK: 0.76 },
    { id: 'gau-khong-lo-thuong', ten: 'Gấu khổng lồ thường', toc: 0.40, file: 'thu-cuoi/gau-khong-lo-thuong.webp', h: 135, grid: { cot: 4, hang: ['dung', 'chay', 'bui', 'dau'] }, step: 46, soloEdge: true, puffMax: 6000, split: 1, buiK: 0.67, buiX: -0.46, dauK: 0.80 },
    { id: 'rhino-thuong', ten: 'Tê giác thường', toc: 0.40, file: 'thu-cuoi/rhino-thuong.webp', h: 124, grid: { cot: 4, hang: ['dung', 'chay', 'bui', 'dau'] }, step: 46, soloEdge: true, puffMax: 6000, split: 1, buiK: 0.56, buiX: -0.46, dauK: 0.72 },
    { id: 'trike-thuong', ten: 'Trike thường', toc: 0.40, file: 'thu-cuoi/trike-thuong.webp', h: 145, grid: { cot: 4, hang: ['dung', 'chay', 'bui', 'dau'] }, step: 46, soloEdge: true, puffMax: 6000, split: 1, buiK: 0.57, buiX: -0.47, dauK: 0.65 },
    { id: 'lac-da-thuong', ten: 'Lạc đà thường', toc: 0.45, file: 'thu-cuoi/lac-da-thuong.webp', h: 138, grid: { cot: 4, hang: ['dung', 'chay', 'bui', 'dau'] }, step: 46, soloEdge: true, puffMax: 6000, split: 1, buiK: 0.56, buiX: -0.29, dauK: 0.48 },
    { id: 'huu-sung-tam-thuong', ten: 'Hươu sừng tấm thường', toc: 0.55, file: 'thu-cuoi/huu-sung-tam-thuong.webp', h: 155, grid: { cot: 4, hang: ['dung', 'chay', 'bui', 'dau'] }, step: 46, soloEdge: true, puffMax: 6000, split: 1, buiK: 0.60, buiX: -0.42, dauK: 0.71 },
    { id: 'magma-lion-vip', ten: 'Sư tử dung nham VIP', toc: 0.95, file: 'thu-cuoi/magma-lion-vip.webp', h: 151, grid: { cot: 4, hang: ['dung', 'chay', 'bui', 'dau'] }, step: 46, puffMax: 6000, split: 1, buiK: 0.57, buiX: -0.47, dauK: 0.61 },
    { id: 'bao-tuyet-bang-gia-vip', ten: 'Báo tuyết băng giá VIP', toc: 1.00, file: 'thu-cuoi/bao-tuyet-bang-gia-vip.webp', h: 136, grid: { cot: 4, hang: ['dung', 'chay', 'bui', 'dau'] }, step: 46, soloEdge: true, haloMin: 235, puffMax: 6000, split: 1, buiK: 0.58, buiX: -0.32, dauK: 0.68 },
    { id: 'ky-lan-sam-set-vip', ten: 'Kỳ lân sấm sét VIP', toc: 1.00, file: 'thu-cuoi/ky-lan-sam-set-vip.webp', h: 166, grid: { cot: 4, hang: ['dung', 'chay', 'bui', 'dau'] }, step: 46, puffMax: 6000, split: 1, buiK: 0.58, buiX: -0.47, dauK: 0.66 },
    { id: 'ho-bao-to-vip', ten: 'Hổ bão tố VIP', toc: 1.00, file: 'thu-cuoi/ho-bao-to-vip.webp', h: 138, grid: { cot: 4, hang: ['dung', 'chay', 'bui', 'dau'] }, step: 46, soloEdge: true, haloMin: 235, puffMax: 6000, split: 1, buiK: 0.58, buiX: -0.34, dauK: 0.55 },
    { id: 'soi-lua-dia-nguc-vip', ten: 'Sói lửa địa ngục VIP', toc: 0.95, file: 'thu-cuoi/soi-lua-dia-nguc-vip.webp', h: 158, grid: { cot: 4, hang: ['dung', 'chay', 'bui', 'dau'] }, step: 46, puffMax: 6000, split: 1, buiK: 0.60, buiX: -0.33, dauK: 0.63 },
    { id: 'magmasaur-vip', ten: 'Magmasaur VIP', toc: 0.80, file: 'thu-cuoi/magmasaur-vip.webp', h: 137, grid: { cot: 4, hang: ['dung', 'chay', 'bui', 'dau'] }, step: 46, puffMax: 6000, split: 1, buiK: 0.59, buiX: -0.35, dauK: 0.64 },
    { id: 'venom-megalania-vip', ten: 'Megalania độc VIP', toc: 0.85, file: 'thu-cuoi/venom-megalania-vip.webp', h: 100, grid: { cot: 4, hang: ['dung', 'chay', 'bui', 'dau'] }, step: 46, puffMax: 6000, split: 1, buiK: 0.81, buiX: -0.34, dauK: 0.60 },
    { id: 'manticore-vip', ten: 'Manticore VIP', toc: 0.90, file: 'thu-cuoi/manticore-vip.webp', h: 168, grid: { cot: 4, hang: ['dung', 'chay', 'bui', 'dau'] }, step: 46, puffMax: 6000, split: 1, buiK: 0.60, buiX: -0.45, dauK: 0.57 },
    { id: 'void-cosmic-dragon-sieuvip', ten: 'Rồng vũ trụ hư không SIÊU VIP', toc: 1.30, file: 'thu-cuoi/void-cosmic-dragon-sieuvip.webp', h: 181, grid: { cot: 4, hang: ['dung', 'chay', 'bui', 'dau'] }, step: 46, puffMax: 6000, split: 1, buiK: 0.55, buiX: -0.34, dauK: 0.66 },
    { id: 'void-abyssal-griffin-sieuvip', ten: 'Griffin vực thẳm hư không SIÊU VIP', toc: 1.30, file: 'thu-cuoi/void-abyssal-griffin-sieuvip.webp', h: 154, grid: { cot: 4, hang: ['dung', 'chay', 'bui', 'dau'] }, step: 46, puffMax: 6000, split: 1, buiK: 0.59, buiX: -0.36, dauK: 0.63 },
    { id: 'void-devourer-wyrm-beast-sieuvip', ten: 'Wyrm nuốt chửng hư không SIÊU VIP', toc: 1.20, file: 'thu-cuoi/void-devourer-wyrm-beast-sieuvip.webp', h: 124, grid: { cot: 4, hang: ['dung', 'chay', 'bui', 'dau'] }, step: 46, puffMax: 6000, split: 1, buiK: 0.58, buiX: -0.36, dauK: 0.71 },
    { id: 'void-ocular-behemoth-sieuvip', ten: 'Behemoth nhãn cầu hư không SIÊU VIP', toc: 1.15, file: 'thu-cuoi/void-ocular-behemoth-sieuvip.webp', h: 161, grid: { cot: 4, hang: ['dung', 'chay', 'bui', 'dau'] }, step: 46, puffMax: 6000, split: 1, buiK: 0.58, buiX: -0.34, dauK: 0.73 },
    { id: 'void-rift-wolf-beast-sieuvip', ten: 'Sói khe nứt hư không SIÊU VIP', toc: 1.25, file: 'thu-cuoi/void-rift-wolf-beast-sieuvip.webp', h: 139, grid: { cot: 4, hang: ['dung', 'chay', 'bui', 'dau'] }, step: 46, puffMax: 6000, split: 1, buiK: 0.63, buiX: -0.36, dauK: 0.77 },
    { id: 'lan-su-tet-event', ten: 'Lân sư Tết (Sự kiện)', toc: 0.90, file: 'thu-cuoi/lan-su-tet-event.webp', h: 167, grid: { cot: 4, hang: ['dung', 'chay', 'bui', 'dau'] }, step: 46, soloEdge: true, puffMax: 6000, split: 1, buiK: 0.58, buiX: -0.49, dauK: 0.63 },
    { id: 'tuan-loc-giangsinh-event', ten: 'Tuần lộc Giáng sinh (Sự kiện)', toc: 0.90, file: 'thu-cuoi/tuan-loc-giangsinh-event.webp', h: 155, grid: { cot: 4, hang: ['dung', 'chay', 'bui', 'dau'] }, step: 46, soloEdge: true, haloMin: 235, puffMax: 6000, split: 1, buiK: 0.56, buiX: -0.42, dauK: 0.56 },
  ];
  const MOUNT_BY_ID = Object.fromEntries(MOUNTS.map(m => [m.id, m]));
  const mountCache = new Map();                               // id -> { st: 'load' | 'ok' | 'err', img, meta }
  // Sheet nền TRẮNG chia lưới đều (`grid`): game nạp thẳng rồi tự xoá nền trên canvas. NẠP LƯỜI: chỉ nạp khi được gọi.
  const WHITE_T = 40;                                         // hàng ngựa: cách #FFFFFF tối đa bao nhiêu thì coi là nền (cao để sạch quầng JPG quanh viền)
  const WHITE_T_BUI = 10;                                     // hàng bụi: màu kem lệch trắng >= 14, tăng quá số đó là bụi bị rỗng
  const WHITE_HOLE = 60;                                      // mảng trắng bị bao kín (giữa chân, đuôi) từ cỡ này cũng xoá; nhỏ hơn giữ lại (đốm sáng mắt)
  function keyWhite(img, yBui, soloEdge = false) {   // soloEdge: chỉ xoá nền NỐI VỚI MÉP ảnh (thú lông trắng: mảng trắng trong thân không bị coi là lỗ nền)                              // yBui = dòng bắt đầu hàng bụi
    const W = img.width, H = img.height, c = document.createElement('canvas'); c.width = W; c.height = H;
    const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0);
    const id = g.getImageData(0, 0, W, H), p = id.data, N = W * H;
    const lech = i => 255 - Math.min(p[i * 4], p[i * 4 + 1], p[i * 4 + 2]);
    const nen = i => lech(i) <= (i < yBui * W ? WHITE_T : WHITE_T_BUI);
    const seen = new Uint8Array(N), bg = new Uint8Array(N), q = new Int32Array(N);
    for (let s0 = 0; s0 < N; s0++) {                          // gom từng mảng gần trắng liền nhau
      if (seen[s0] || !nen(s0)) continue;
      let head = 0, tail = 0, edge = false; q[tail++] = s0; seen[s0] = 1;
      while (head < tail) {
        const i = q[head++], x = i % W, y = (i / W) | 0;
        if (!x || !y || x === W - 1 || y === H - 1) edge = true;
        for (const j of [x ? i - 1 : -1, x < W - 1 ? i + 1 : -1, i - W, i + W])
          if (j >= 0 && j < N && !seen[j] && nen(j)) { seen[j] = 1; q[tail++] = j; }
      }
      if (edge || (!soloEdge && tail >= WHITE_HOLE)) for (let n = 0; n < tail; n++) bg[q[n]] = 1;
    }
    for (let i = 0; i < N; i++) {                             // nền trong suốt; viền sát nền làm mờ theo độ trắng để không còn quầng
      if (bg[i]) { p[i * 4 + 3] = 0; continue; }
      const x = i % W;
      if ((x && bg[i - 1]) || (x < W - 1 && bg[i + 1]) || bg[i - W] || bg[i + W]) {
        const a = Math.min(1, lech(i) / 90);
        if (a < 1) { for (let k = 0; k < 3; k++) p[i * 4 + k] = Math.max(0, (p[i * 4 + k] - 255 * (1 - a)) / a); p[i * 4 + 3] = Math.round(a * 255); }
      }
    }
    g.putImageData(id, 0, 0);
    return { canvas: c, data: p };
  }
  // Chấm điểm ngồi: tròn xanh lá sáng (G cao, R và B thấp) vẽ sẵn trên yên. Quét từng ô, lấy tâm cụm xanh lớn nhất làm Seat Anchor,
  // rồi xoá (alpha 0) toàn bộ pixel xanh + viền JPG + lõi trắng bên trong chấm để không lộ trên yên khi vào game.
  const RING_RGB = [135, 244, 117], RING_DIST2 = 42 * 42, RING_NEAR = 3;   // vòng yên có màu RẤT ĐỒNG NHẤT ~ (135,244,117): nhận theo khoảng cách màu, KHÔNG theo "mọi màu xanh lá" (thú xanh lá/chanh/ngọc bị xoá nhầm)
  const GREEN_D2 = 20, GREEN_MIN = 12;                        // viền mờ quanh vòng: G hơn R,B >= 20 và nằm trong RING_NEAR px quanh điểm màu vòng; cụm nhỏ hơn GREEN_MIN px thì không tính là điểm ngồi
  function findSeatAnchors(canvas, x0, y0, x1, y1) {          // trả [ax, ay] theo toạ độ ảnh, hoặc null nếu ô không có chấm
    const g = canvas.getContext('2d', { willReadFrequently: true }), W = canvas.width, w = x1 - x0, h = y1 - y0;
    const id = g.getImageData(x0, y0, w, h), p = id.data, N = w * h;
    const S = new Uint8Array(N), tmp = new Uint8Array(N), near = new Uint8Array(N);
    for (let i = 0; i < N; i++) { const a = i * 4; if (p[a + 3] > 0 && (p[a] - RING_RGB[0]) ** 2 + (p[a + 1] - RING_RGB[1]) ** 2 + (p[a + 2] - RING_RGB[2]) ** 2 <= RING_DIST2) S[i] = 1; }
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (S[y * w + x]) for (let xx = Math.max(0, x - RING_NEAR); xx <= Math.min(w - 1, x + RING_NEAR); xx++) tmp[y * w + xx] = 1;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (tmp[y * w + x]) for (let yy = Math.max(0, y - RING_NEAR); yy <= Math.min(h - 1, y + RING_NEAR); yy++) near[yy * w + x] = 1;
    const strict = i => S[i] === 1;
    const loose = i => p[i * 4 + 3] > 0 && near[i] === 1 && p[i * 4 + 1] - p[i * 4] >= GREEN_D2 && p[i * 4 + 1] - p[i * 4 + 2] >= GREEN_D2;
    const seen = new Uint8Array(N), q = new Int32Array(N); let best = null;
    const comps = [];
    for (let s0 = 0; s0 < N; s0++) {
      if (seen[s0] || !loose(s0)) continue;
      let head = 0, tail = 0, sn = 0, mnx = w, mxx = 0, mny = h, mxy = 0; q[tail++] = s0; seen[s0] = 1;
      while (head < tail) {
        const i = q[head++], x = i % w, y = (i / w) | 0;
        if (strict(i)) { sn++; mnx = Math.min(mnx, x); mxx = Math.max(mxx, x); mny = Math.min(mny, y); mxy = Math.max(mxy, y); }
        for (const j of [x ? i - 1 : -1, x < w - 1 ? i + 1 : -1, y ? i - w : -1, y < h - 1 ? i + w : -1])
          if (j >= 0 && !seen[j] && loose(j)) { seen[j] = 1; q[tail++] = j; }
      }
      const c = { idx: Array.from(q.subarray(0, tail)), n: sn, cx: (mnx + mxx) / 2, cy: (mny + mxy) / 2, r: Math.max(mxx - mnx, mxy - mny) / 2 };
      comps.push(c); if (c.n >= GREEN_MIN && (!best || c.n > best.n)) best = c;
    }
    if (!best) return null;                                                           // không có vòng: KHÔNG đụng vào ảnh
    for (const c of comps) if (c.n >= Math.max(GREEN_MIN, best.n * 0.3)) for (const i of c.idx) p[i * 4 + 3] = 0;   // xoá vòng (cả mảnh vòng bị đứt); đốm xanh nhỏ khác của thân thú được giữ
    if (best) {                                                                       // lõi trắng/viền sáng bên trong và quanh chấm: xoá trong đĩa bán kính r + 2
      const R = best.r + 2.5;
      for (let y = Math.max(0, Math.floor(best.cy - R)); y <= Math.min(h - 1, Math.ceil(best.cy + R)); y++)
        for (let x = Math.max(0, Math.floor(best.cx - R)); x <= Math.min(w - 1, Math.ceil(best.cx + R)); x++) {
          const i = y * w + x, d = Math.hypot(x - best.cx, y - best.cy);
          if (d <= R && (Math.min(p[i * 4], p[i * 4 + 1], p[i * 4 + 2]) > 190 || (d <= R - 1 && p[i * 4 + 1] - p[i * 4] >= 8 && p[i * 4 + 1] - p[i * 4 + 2] >= 8))) p[i * 4 + 3] = 0;
        }
    }
    g.putImageData(id, x0, y0);
    return best ? [x0 + best.cx + 0.5, y0 + best.cy + 0.5] : null;
  }
  // Viền đen quanh mép ngoài thân thú (không áp cho hàng bụi). Chỉ vẽ phần NGOÀI hình, nằm trong ô khung; chỉnh dày bằng MOUNT_OUTLINE_PX (px ảnh gốc, ~0.55 px thế giới mỗi px ảnh).
  const MOUNT_HALO_PASS = 4, MOUNT_HALO_MIN = 150;                // gọt vòng sáng: tối đa 4 lượt; điểm mép sáng (kênh thấp nhất >= 150) hoặc xám nhạt ít màu coi là loang trắng
  const MOUNT_OUTLINE_PX = 3, MOUNT_OUTLINE_RGB = [26, 26, 26];   // #1a1a1a
  const MOUNT_RIM_PX = 2, MOUNT_RIM_MIN = 115, MOUNT_RIM_SAT = 45;   // [Viền sáng] dải 2 px sát mép: điểm gần trắng/xám nhạt ít màu (kênh thấp nhất >= 115, chênh kênh <= 45) tô thành màu viền
  function outlineCell(canvas, x0, y0, x1, y1, domMin = 0, haloMin = 0, puffMax = 0) {   // puffMax > 0: cụm rời nhỏ hơn số px này (khói thở) KHÔNG bị gọt vòng sáng   // domMin: xoá đốm rời nhỏ hơn số px này (mẩu râu còn sót) trước khi viền; haloMin > 0: chế độ nhẹ cho thú lông sáng (chỉ gọt điểm mép gần trắng, không gọt xám nhạt)
    const g = canvas.getContext('2d', { willReadFrequently: true }), w = x1 - x0, h = y1 - y0, R = MOUNT_OUTLINE_PX;
    const id = g.getImageData(x0, y0, w, h), p = id.data, out = new Uint8ClampedArray(w * h), offs = [];
    const prot = new Uint8Array(w * h);
    if (puffMax) {                                                // đánh dấu các cụm rời nhỏ (khói) để khỏi gọt
      const seen = new Uint8Array(w * h);
      for (let s0 = 0; s0 < w * h; s0++) {
        if (seen[s0] || p[s0 * 4 + 3] < 128) continue;
        const q = [s0]; seen[s0] = 1;
        for (let n = 0; n < q.length; n++) {
          const i = q[n], x = i % w, y = (i / w) | 0;
          for (let yy = Math.max(0, y - 1); yy <= Math.min(h - 1, y + 1); yy++) for (let xx = Math.max(0, x - 1); xx <= Math.min(w - 1, x + 1); xx++) { const j = yy * w + xx; if (!seen[j] && p[j * 4 + 3] >= 128) { seen[j] = 1; q.push(j); } }
        }
        if (q.length < puffMax) for (const i of q) prot[i] = 1;
      }
    }
    for (let pass = 0; pass < MOUNT_HALO_PASS; pass++) {          // gọt vòng sáng (loang trắng JPG) sát mép: điểm mép quá sáng thì bỏ, lặp vài lượt cho hết bề dày vòng
      const kill = [];
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const i = y * w + x, a = i * 4; if (p[a + 3] < 128 || prot[i]) continue;
        const edge = !x || !y || x === w - 1 || y === h - 1 || p[(i - 1) * 4 + 3] < 128 || p[(i + 1) * 4 + 3] < 128 || p[(i - w) * 4 + 3] < 128 || p[(i + w) * 4 + 3] < 128;
        if (edge) { const mn = Math.min(p[a], p[a + 1], p[a + 2]), mx = Math.max(p[a], p[a + 1], p[a + 2]); if (haloMin ? mn >= haloMin : (mn >= MOUNT_HALO_MIN || (mn >= 85 && mx - mn <= 45))) kill.push(a + 3); }   // quá sáng, hoặc xám nhạt ít màu
      }
      if (!kill.length) break;
      for (const a of kill) p[a] = 0;
    }
    if (domMin) {
      const seen = new Uint8Array(w * h);
      for (let s0 = 0; s0 < w * h; s0++) {
        if (seen[s0] || p[s0 * 4 + 3] < 128) continue;
        const q = [s0]; seen[s0] = 1;
        for (let n = 0; n < q.length; n++) {
          const i = q[n], x = i % w, y = (i / w) | 0;
          for (let yy = Math.max(0, y - 1); yy <= Math.min(h - 1, y + 1); yy++) for (let xx = Math.max(0, x - 1); xx <= Math.min(w - 1, x + 1); xx++) {
            const j = yy * w + xx; if (!seen[j] && p[j * 4 + 3] >= 128) { seen[j] = 1; q.push(j); }
          }
        }
        if (q.length < domMin) for (const i of q) p[i * 4 + 3] = 0;
      }
    }
    {                                                             // [Viền sáng] vòng trắng mảnh sát mép thân (nằm trong viền đen): tô thành màu viền thay vì xoá (xoá sẽ ăn vào lông trắng)
      const near = new Uint8Array(w * h);                         // 1 = điểm đặc cách mép trống tối đa MOUNT_RIM_PX
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const i = y * w + x; if (p[i * 4 + 3] < 128 || prot[i]) continue;
        let hit = false;
        for (let dy = -MOUNT_RIM_PX; dy <= MOUNT_RIM_PX && !hit; dy++) for (let dx = -MOUNT_RIM_PX; dx <= MOUNT_RIM_PX; dx++) {
          const xx = x + dx, yy = y + dy;
          if (xx < 0 || yy < 0 || xx >= w || yy >= h || p[(yy * w + xx) * 4 + 3] < 128) { hit = true; break; }
        }
        if (hit) near[i] = 1;
      }
      for (let i = 0; i < w * h; i++) if (near[i]) {
        const a = i * 4, mn = Math.min(p[a], p[a + 1], p[a + 2]), mx = Math.max(p[a], p[a + 1], p[a + 2]);
        if (mn >= MOUNT_RIM_MIN && mx - mn <= MOUNT_RIM_SAT) { p[a] = MOUNT_OUTLINE_RGB[0]; p[a + 1] = MOUNT_OUTLINE_RGB[1]; p[a + 2] = MOUNT_OUTLINE_RGB[2]; }
      }
    }
    for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++) { const d = Math.hypot(dx, dy); if (d <= R + 0.5 && (dx || dy)) offs.push([dx, dy, d]); }
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x; if (p[i * 4 + 3] >= 128) continue;       // chỉ xét điểm trống
      let dm = 99;
      for (const [dx, dy, d] of offs) { const xx = x + dx, yy = y + dy; if (xx >= 0 && yy >= 0 && xx < w && yy < h && p[(yy * w + xx) * 4 + 3] >= 128 && d < dm) dm = d; }
      if (dm <= R + 0.5) out[i] = Math.round(Math.min(1, R + 0.5 - dm) * 255);
    }
    for (let i = 0; i < w * h; i++) if (out[i] > p[i * 4 + 3]) { p[i * 4] = MOUNT_OUTLINE_RGB[0]; p[i * 4 + 1] = MOUNT_OUTLINE_RGB[1]; p[i * 4 + 2] = MOUNT_OUTLINE_RGB[2]; p[i * 4 + 3] = out[i]; }
    g.putImageData(id, x0, y0);
  }
  // Cắt lưới đều. Điểm neo (pivot) = giữa cạnh dưới: ngang = giữa ô, dọc = đáy hình thấp nhất của HÀNG đó (giữ được cú bật nhảy).
  function gridSheet(img, grid) {
    const ch = img.height / grid.hang.length, b = grid.hang.indexOf('bui');
    const { canvas } = keyWhite(img, Math.round((b < 0 ? grid.hang.length : b) * ch), grid.soloEdge), W = canvas.width, cw = W / grid.cot;
    const ex = (ten, col) => { const e = grid.edges && grid.edges[ten]; return e ? [e[col], e[col + 1]] : [Math.round(col * cw), Math.round((col + 1) * cw)]; };   // biên cột (px ảnh) của hàng; edges cho phép dời biên khi hình tràn sang ô bên cạnh (vd khói thở)
    const rows = {}, seat = {}; let hn = 0, bw = 0;
    grid.hang.forEach((ten, r) => {                           // quét chấm xanh + xoá TRƯỚC khi đo thân thú (hàng đứng + hàng chạy)
      if (ten === 'dung' || ten === 'chay') seat[ten] = Array.from({ length: grid.cot }, (_, col) => findSeatAnchors(canvas, ex(ten, col)[0], Math.round(r * ch), ex(ten, col)[1], Math.round((r + 1) * ch)));
    });
    grid.hang.forEach((ten, r) => {                           // viền đen cho hàng đứng + chạy (không viền hàng bụi); vẽ trước khi đo thân
      if (ten === 'dung' || ten === 'chay') for (let col = 0; col < grid.cot; col++) outlineCell(canvas, ex(ten, col)[0], Math.round(r * ch), ex(ten, col)[1], Math.round((r + 1) * ch), grid.domMin, grid.haloMin, grid.puffMax);
    });
    const data = canvas.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, W, canvas.height).data;
    grid.hang.forEach((ten, r) => {
      const y0 = Math.round(r * ch), y1 = Math.round((r + 1) * ch), cells = [];
      let ground = 0, top = y1 - y0, left = W, right = 0;
      for (let col = 0; col < grid.cot; col++) {
        const [x0, x1] = ex(ten, col);
        for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) if (data[(y * W + x) * 4 + 3] > 128) {
          ground = Math.max(ground, y - y0 + 1); top = Math.min(top, y - y0);
          if (!col) { left = Math.min(left, x - x0); right = Math.max(right, x - x0); }
        }
        cells.push([x0, y0, x1 - x0, y1 - y0, (col + 0.5) * cw - x0]);
      }
      rows[ten] = cells.map(f => [f[0], f[1], f[2], f[3], -f[4], -ground]);
      if (!r) { hn = ground - top; bw = right - left; }
    });
    return { img: canvas, meta: { hn, bw, cw, ch, rows, seat } };
  }
  // NẠP ẢNH THÚ CƯỠI (đã XỬ LÝ SẴN, hết đơ): mỗi thú có `thu-cuoi/<id>.webp` (nền trong suốt, đã tách nền + viền + xoá chấm yên) và `<id>.json` (meta: hn, bw, rows, seat).
  // Hai file do `python3 tools/bake_thu_cuoi.py` tạo từ ảnh gốc ở `assets/thu-cuoi-goc/` (chạy đúng gridSheet/keyWhite/outlineCell phía trên). Game KHÔNG quét điểm ảnh lúc chạy nữa.
  const MOUNT_CACHE_MAX = 3;                                  // giữ tối đa bấy nhiêu sheet trong bộ nhớ (mỗi cái ~13 MB canvas); thú đang cưỡi không bị đẩy ra
  function mountEvict() {
    const ready = [...mountCache.entries()].filter(([k, v]) => v.st === 'ok' && k !== pl.mount);
    ready.sort((a, b) => a[1].t - b[1].t);
    while (mountCache.size > MOUNT_CACHE_MAX && ready.length) { const [k, v] = ready.shift(); mountCache.delete(k); setTimeout(() => { if (v.img && v.img.close) v.img.close(); }, 3000); }   // dấu chân đang mờ dần vẫn dùng ảnh cũ tối đa ~1,6 giây nên đợi rồi mới giải phóng
  }
  function mountSheet(id) {                                   // trả bản ghi nạp ảnh của 1 thú; lần đầu gọi thì bắt đầu nạp
    let m = mountCache.get(id);
    if (!m) {
      m = { st: 'load', img: null, meta: null, t: 0 }; mountCache.set(id, m);
      const d = MOUNT_BY_ID[id], base = d.file.replace(/\.webp$/, '');
      Promise.all([loadImg(d.file), fetch(ASSET + base + '.json').then(r => { if (!r.ok) throw new Error('Thiếu ' + base + '.json (chạy tools/bake_thu_cuoi.py)'); return r.json(); })])
        .then(async ([img, meta]) => {
          if (img.decode) await img.decode().catch(() => {});   // giải mã ngoài luồng chính
          m.img = window.createImageBitmap ? await createImageBitmap(img) : (() => { const c = document.createElement('canvas'); c.width = img.naturalWidth; c.height = img.naturalHeight; c.getContext('2d').drawImage(img, 0, 0); return c; })();   // ImageBitmap: không chép điểm ảnh trên luồng chính
          m.meta = meta; m.st = 'ok'; mountEvict();
        })
        .catch(e => { m.st = 'err'; console.error(e); });
    }
    m.t = performance.now();
    return m;
  }
  function mountPrefetch(id) { if (id && !mountCache.has(id)) mountSheet(id); }   // nạp trước ở lúc rảnh để bấm Cưỡi / đổi thú không phải chờ
  async function bakeMount(id, src) {                         // CHỈ cho tools/bake_thu_cuoi.py (?bake): chạy pipeline xử lý pixel trên ảnh gốc, trả PNG + meta
    const d = MOUNT_BY_ID[id], img = await loadImg(src);
    const { img: canvas, meta } = gridSheet(img, { ...d.grid, domMin: d.domMin, haloMin: d.haloMin, soloEdge: d.soloEdge, puffMax: d.puffMax });
    return { png: canvas.toDataURL('image/png'), meta };
  }
  // ===== CƯỠI: nút Cưỡi / phím M để lên / xuống thú. pl.mount = id thú đang cưỡi hoặc null =====
  // Cỡ người ngồi (sc) và độ lệch ngang (offsetX) ở assets/thu-cuoi/thu-cuoi-chinh.json. Điểm ngồi lấy từ chấm xanh trong ảnh.
  // Thú chỉ có hướng mặt sang phải: nhìn trái thì lật ngang. Đang cưỡi: khoá Đánh / Lăn / Đỡ (nút mờ).
  let SADDLE = {};
  fetch(ASSET + 'thu-cuoi/thu-cuoi-chinh.json').then(r => r.json()).then(j => { SADDLE = j; }).catch(e => console.warn('không nạp được điểm yên', e));
  setTimeout(() => mountPrefetch(MOUNTS[0].id), 3000);           // nạp trước thú đầu tiên lúc rảnh: lần bấm Cưỡi đầu tiên không bị đơ
  const mountIdx = () => pl.mount ? MOUNTS.findIndex(m => m.id === pl.mount) : -1;
  function setMount(id) {                                     // window.__g.mount('ngua-thuong') cưỡi; mount(null) xuống
    if (id && !MOUNT_BY_ID[id]) { console.warn('không có thú cưỡi', id); return null; }
    if (pl.act === 'death') return null;
    if (id && tlMoc() >= 2) return null;                      // đuối sức: không cưỡi được
    const was = pl.mount; pl.mount = id || null; pl.mountE = pl.mount ? Math.max(0, 0.2 * MOUNT_BY_ID[pl.mount].h - PL_R) : 0; pl.dist = 0; pl.foot = 0;   // A3: nửa rộng thêm cho va chạm
    if (pl.mount) { mountSheet(pl.mount); const nx = MOUNTS[(mountIdx() + 1) % MOUNTS.length]; setTimeout(() => mountPrefetch(nx && nx.id), 600); if (pl.act === 'roll' || pl.act === 'atk1' || pl.act === 'atk2' || pl.act === 'guard') { pl.act = null; pl.at = 0; } pl.buf = null; }
    if (!!was !== !!pl.mount) for (let i = -1; i <= 1; i++) puff(pl.x + i * 12, pl.y + 1, 36, 0.38, i * 40, -14);   // bụi lúc lên / xuống
    return pl.mount;
  }
  function pressCuoi() {                                      // nút yên ngựa (phím M): cưỡi thú đang trang bị / xuống
    if (pl.act === 'death' || pl.sk) return;
    if (pl.mount) { setMount(null); return; }
    if (!pl.thuCuoi) { chuNoi(pl.x, pl.y - 104, 'Chưa có Thú Cưỡi được trang bị', '#ffe9a8', true); return; }
    if (tlMoc() >= 2) { chuNoi(pl.x, pl.y - 104, 'Quá mệt, không cưỡi được', '#ffb347', true); return; }
    veHuy(); setMount(pl.thuCuoi);
    if (pl.mount && window.NHIEMVU) NHIEMVU.bao('cuoi', 'thu');   // nhiệm vụ D3: cưỡi thử
  }
  addEventListener('keydown', e => { if (!e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey && e.key.toLowerCase() === 'm') pressCuoi(); });
  window.THUCUOI_DS = MOUNTS;                                  // cho thucuoi.js
  window.doiThuCuoi = id => { pl.thuCuoi = id; datChiSoTheoCap(); if (pl.hp > pl.hpMax) pl.hp = pl.hpMax; if (pl.mount) setMount(id); };
  // ===== CẤU HÌNH VẼ NGƯỜI NGỒI TRÊN THÚ - TINH CHỈNH Ở ĐÂY =====
  const MOUNT_HIDE_LEG = 'T';            // chân ẩn khi cưỡi: 'T' = chân xa, 'P' = chân gần, null = hiện cả hai
  const MOUNT_SEAT_SINK = 14;            // px thế giới (ở sc 0.78): hạ người xuống so với chấm xanh để hông + chân lún vào lòng yên; chỉnh 6-10
  const MOUNT_RIDER_SCALE = 2 / 1.764;   // cỡ người ngồi so với thú, giữ nguyên ở mọi mức zoom (= đúng như người dùng thấy ở zoom 0.70 trên điện thoại)
  function getSaddle(id) {               // mặc định + JSON của thú
    const c = SADDLE[id] || {};
    return { sc: c.sc || 1, offsetX: c.offsetX || 0 };
  }
  // ===== Dấu chân thú sheet lưới (ngựa): in xuống đất mỗi sải, nằm yên tại chỗ rồi mờ dần. Cắt từ hàng 'bui': trái = bụi (theo chân thú), phải = dấu chân =====
  const PRINT_SPLIT = 0.445;             // ranh giới bụi / dấu chân theo bề ngang ô
  const PRINT_STEP_PX = 56, PRINT_LIFE = 1.6, PRINT_MAX = 12;   // khoảng cách giữa 2 dấu (px), thời gian tồn tại (giây), số dấu tối đa
  const prints = [];
  let printAt = null;                    // chỗ in dấu gần nhất
  function stampPrint(ux, uy) {
    const d = MOUNT_BY_ID[pl.mount], m = mountSheet(pl.mount);
    if (m.st !== 'ok' || !(m.meta.rows.bui || m.meta.rows.dau)) return;
    if (printAt && Math.hypot(pl.x - printAt.x, pl.y - printAt.y) < PRINT_STEP_PX) return;
    printAt = { x: pl.x, y: pl.y };
    prints.push({ x: pl.x - ux * d.h * 0.25, y: pl.y - uy * d.h * 0.25 - 3, a: Math.atan2(uy, ux), t: performance.now() / 1000, img: m.img, fr: m.meta.rows.bui ? m.meta.rows.bui[d.dau || 0] : null, split: d.split || PRINT_SPLIT, k: d.h / m.meta.hn, lat: !!d.dauLat, frs: m.meta.rows.dau || null, dk: d.dauK || 1, rot: d.dauRot == null ? Math.PI / 2 : d.dauRot });
    if (prints.length > PRINT_MAX) prints.shift();
  }
  function drawPrints() {                // gọi ngay sau nền => nằm dưới mọi vật
    const now = performance.now() / 1000;
    while (prints.length && now - prints[0].t >= PRINT_LIFE) prints.shift();
    for (const p of prints) {
      if (p.frs) {                                            // hàng 'dau' riêng: mỗi mức tuổi một khung (nguyên → vỡ dần), in nguyên khung, xoay theo hướng chạy
        const age = (now - p.t) / PRINT_LIFE, i = Math.min(p.frs.length - 1, Math.floor(age * p.frs.length)), [fx, fy, fw, fh] = p.frs[i], c = printCenterFull(p, i), kk = p.k * p.dk;
        ctx.save(); ctx.globalAlpha = Math.min(1, 3 * (1 - age));
        ctx.translate(p.x, p.y); ctx.rotate(p.a + p.rot);
        ctx.drawImage(p.img, fx, fy, fw, fh, -c[0] * kk, -c[1] * kk, fw * kk, fh * kk);
        ctx.restore(); continue;
      }
      const [fx, fy, fw, fh] = p.fr, cx = Math.round(fw * p.split), w = fw - cx;
      const top = Math.round(fh * 0.6), h = fh - top;          // dấu chân nằm ở nửa dưới ô
      ctx.save();
      ctx.globalAlpha = Math.min(1, 2 * (1 - (now - p.t) / PRINT_LIFE));   // rõ nửa đầu, mờ dần nửa sau
      ctx.translate(p.x, p.y); ctx.rotate(p.a);
      if (Math.cos(p.a) < 0) ctx.scale(1, -1);
      if (p.lat) ctx.scale(-1, 1);                            // chỉ ngựa: hình móng gốc vẽ ngược chiều nên lật; hổ/voi/sói/tê giác/gấu ngón đã quay sang phải => không lật
      const c = printCenter(p);
      ctx.drawImage(p.img, fx + cx, fy + top, w, h, -c[0] * p.k, -c[1] * p.k, w * p.k, h * p.k);
      ctx.restore();
    }
  }
  function sheetPixels(img, x, y, w, h) {   // đọc điểm ảnh 1 vùng nhỏ (img là ImageBitmap hoặc canvas) qua canvas tạm
    const t = document.createElement('canvas'); t.width = w; t.height = h;
    const g = t.getContext('2d', { willReadFrequently: true }); g.drawImage(img, x, y, w, h, 0, 0, w, h);
    return g.getImageData(0, 0, w, h).data;
  }
  const printCentersD = new WeakMap();       // ảnh -> tâm từng khung của hàng 'dau'
  function printCenterFull(p, i) {
    let arr = printCentersD.get(p.img); if (!arr) { arr = []; printCentersD.set(p.img, arr); }
    if (arr[i]) return arr[i];
    const [fx, fy, fw, fh] = p.frs[i], d = sheetPixels(p.img, fx, fy, fw, fh);
    let x0 = fw, x1 = 0, y0 = fh, y1 = 0;
    for (let y = 0; y < fh; y++) for (let x = 0; x < fw; x++) if (d[(y * fw + x) * 4 + 3] > 128) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    return (arr[i] = x1 >= x0 ? [(x0 + x1 + 1) / 2, (y0 + y1 + 1) / 2] : [fw / 2, fh / 2]);
  }
  const printCenters = new WeakMap();        // ảnh -> tâm của cụm dấu chân trong vùng cắt (để xoay quanh đúng tâm)
  function printCenter(p) {
    let c = printCenters.get(p.img);
    if (c) return c;
    const [fx, fy, fw, fh] = p.fr, cx = Math.round(fw * p.split), top = Math.round(fh * 0.6), w = fw - cx, h = fh - top;
    const d = sheetPixels(p.img, fx + cx, fy + top, w, h);
    let x0 = w, x1 = 0, y0 = h, y1 = 0;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 128) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    c = x1 >= x0 ? [(x0 + x1 + 1) / 2, (y0 + y1 + 1) / 2] : [w / 2, h / 2];
    printCenters.set(p.img, c);
    return c;
  }
  // Nháy đỏ khi bị thương lúc cưỡi: vẽ phần cần nháy vào lớp phụ rồi tô đỏ đúng hình (source-atop), nên cả giáp / mũ / thú đều đỏ, nền không dính.
  const MOUNT_FLASH_RGB = '255,40,40';
  const flashCv = document.createElement('canvas');
  function mountHurtFlash(q) { q = Math.min(1, Math.max(0, q)); return q < 0.9 ? 0.75 * (1 - q * 0.85) : 0; }   // cùng công thức nháy của người đi bộ (nhanvat.js)
  function drawFlashed(level, fn) {
    if (!(level > 0)) { fn(ctx); return; }
    const c = flashCv; if (c.width !== canvas.width || c.height !== canvas.height) { c.width = canvas.width; c.height = canvas.height; }
    const g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, c.width, c.height);
    g.setTransform(ctx.getTransform()); g.imageSmoothingEnabled = ctx.imageSmoothingEnabled;
    fn(g);
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(' + MOUNT_FLASH_RGB + ',' + level + ')'; g.fillRect(0, 0, c.width, c.height); g.globalCompositeOperation = 'source-over';
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(c, 0, 0); ctx.restore();
  }
  function drawMounted() {                                    // trả true nếu đã vẽ (ảnh thú nạp xong); chưa nạp xong thì vẽ người đứng như thường
    const d = MOUNT_BY_ID[pl.mount], m = mountSheet(pl.mount);
    if (m.st !== 'ok') return false;
    const sad = getSaddle(pl.mount), k = d.h / m.meta.hn, f = pl.face, now = performance.now() / 1000;
    const anim = pl.moving && pl.act !== 'death' ? 'chay' : 'dung', row = m.meta.rows[anim];
    const seq = row.map((_, i) => i);
    // Khi đứng yên: giữ khung nghỉ đầu tiên lâu, thỉnh thoảng mới phát một lượt idle chậm.
    // 7 giây đứng im + từng khung idle giữ 0,6 giây; xong trở về khung 0.
    const currentMountFrame = anim === 'chay'
      ? seq[Math.floor(pl.dist / (d.step || MOUNT_STEP_PX)) % seq.length]
      : (() => {
          const idleElapsed = now % 10;
          if (idleElapsed < 7) return seq[0];
          const idleStep = Math.floor((idleElapsed - 7) / 0.6) + 1;
          return seq[Math.min(idleStep, seq.length - 1)];
        })();
    const fr = row[currentMountFrame]; if (!fr) return false;
    ctx.fillStyle = 'rgba(25,22,12,0.18)';
    const bong = (m.meta.bw || fr[2]) * k;                    // sheet lưới có lề trống nên lấy bề ngang thân, không lấy bề ngang ô
    ctx.beginPath(); ctx.ellipse(pl.x, pl.y - 2, 0.42 * bong, 0.1 * bong + 2, 0, 0, Math.PI * 2); ctx.fill();
    const flash = pl.act === 'hurt' ? mountHurtFlash(pl.at / HURT_T) : 0;   // bị thương khi cưỡi: thú + người cùng nháy đỏ
    const drawBeast = c => {                                  // lật ngang quanh pl.x
      c.save();
      if (f < 0) { c.translate(pl.x, 0); c.scale(-1, 1); c.translate(-pl.x, 0); }
      c.drawImage(m.img, fr[0], fr[1], fr[2], fr[3], pl.x + fr[4] * k, pl.y + fr[5] * k, fr[2] * k, fr[3] * k);
      c.restore();
    };
    const bui = anim === 'chay' && m.meta.rows.bui;           // bụi + dấu chân: chỉ khi đang chạy, nằm dưới chân thú
    if (bui) {
      const b = bui[currentMountFrame];
      ctx.save(); ctx.translate(pl.x, pl.y); ctx.scale(f, 1);
      const bk = d.buiK || 1, bx = (d.buiX || 0) * b[2] * k;   // thu nhỏ bụi quanh chân + lùi ra sau
      ctx.drawImage(m.img, b[0], b[1], b[2] * (d.split || PRINT_SPLIT), b[3], b[4] * k * bk + bx, b[5] * k * bk, b[2] * (d.split || PRINT_SPLIT) * k * bk, b[3] * k * bk);   // chỉ bụi; dấu chân do drawPrints in xuống đất
      ctx.restore();
    }
    drawFlashed(flash, drawBeast);                            // LỚP 1: thân thú (nháy đỏ khi bị thương)
    if (rig) {                                                // LỚP 2: nhân vật GỐC của game (idle, giữ nguyên mũ/giáp/vũ khí/giới tính), chân trùng Seat Anchor
      const u = RIG_PXU * sad.sc;
      rig.mv = false; rig.mt = 0; rig.roll = null;            // ép trạng thái idle (không chạy/lăn/đánh khi đang ngồi)
      const inp0 = rig.inp; if (inp0) rig.inp = { ...inp0, act: null, moving: false, at: 0 };
      // điểm ngồi bắt từ chấm xanh của khung hiện tại (nhún theo bước chạy của ngựa); khung thiếu chấm thì lấy giữa thân
      const A = m.meta.seat[anim][currentMountFrame] || [fr[0] - fr[4], fr[1] - fr[5] - 0.55 * m.meta.hn];
      const sx = pl.x + f * (fr[4] + (A[0] - fr[0])) * k + f * sad.offsetX * d.h;
      const sy = pl.y + (fr[5] + (A[1] - fr[1])) * k + MOUNT_SEAT_SINK * (sad.sc / 0.78);   // lún xuống lòng yên
      ctx.save();
      if (pl.invuln) ctx.globalAlpha = 0.65;
      rig.pxu = u; rig.face = f;
      drawFlashed(flash, c => rig.draw(c, sx, sy, { bong: false, dung: true, cuoi: true, anChan: MOUNT_HIDE_LEG, muot: MOUNT_RIDER_SCALE }));       // draw(x, y) = giữa-đáy chân; face = f nên nhân vật tự quay theo hướng ngựa
      rig.pxu = RIG_PXU; if (inp0) rig.inp = inp0;
      ctx.restore();
    }
    return true;
  }

  // ===== Vẽ =====
  let cells = null, napVungGan = null, dangTaiVung = false;
  // NỀN VẼ THEO TẤM (14/12/2026, sửa giật khi di chuyển): ghép sẵn KHOI x KHOI ô vào 1 canvas, mỗi khung chỉ vẽ ~30 tấm thay vì ~900 ô rời.
  const KHOI = 4, KHOI_PX = KHOI * CELL, khoiNen = new Map();   // khoá -> canvas; thứ tự trong Map = lâu chưa dùng nhất ở đầu
  let khoiCua = null;                                           // bộ ô nền đã dùng để ghép (đổi khi nạp thêm vùng)
  function layKhoi(kr, kc, toiDa) {
    const k = kr * 1000 + kc; let cv = khoiNen.get(k);
    if (cv) { khoiNen.delete(k); khoiNen.set(k, cv); return cv; }
    if (khoiNen.size >= toiDa) { const cu = khoiNen.keys().next().value; cv = khoiNen.get(cu); khoiNen.delete(cu); }   // dùng lại canvas cũ
    else { cv = document.createElement('canvas'); cv.width = cv.height = KHOI_PX; }
    const g = cv.getContext('2d'); g.clearRect(0, 0, KHOI_PX, KHOI_PX);
    for (let r = kr * KHOI; r < Math.min(COLS, (kr + 1) * KHOI); r++)
      for (let c = kc * KHOI; c < Math.min(COLS, (kc + 1) * KHOI); c++) g.drawImage(cells(r, c), (c - kc * KHOI) * CELL, (r - kr * KHOI) * CELL);
    khoiNen.set(k, cv); return cv;
  }
  function drawGround(left, top, right, bottom) {
    const s = cam.zoom * dpr, rong = KHOI * TILE, cuoi = Math.ceil(COLS / KHOI) - 1;
    const c0 = Math.max(0, Math.floor(left / rong)), c1 = Math.min(cuoi, Math.floor(right / rong));
    const r0 = Math.max(0, Math.floor(top / rong)), r1 = Math.min(cuoi, Math.floor(bottom / rong));
    if (khoiCua !== cells) { khoiNen.clear(); khoiCua = cells; }
    const toiDa = Math.max(48, (c1 - c0 + 1) * (r1 - r0 + 1) + 14);
    const sx = c => Math.round((c * rong - left) * s), sy = r => Math.round((r * rong - top) * s);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.imageSmoothingEnabled = true;
    for (let r = r0; r <= r1; r++) {
      const y0 = sy(r), y1 = sy(r + 1);
      for (let c = c0; c <= c1; c++) {
        const x0 = sx(c);
        ctx.drawImage(layKhoi(r, c, toiDa), x0, y0, sx(c + 1) - x0, y1 - y0);
      }
    }
  }
  // ===== MÂY CHE VÙNG (B3, 11/12/2026) =====
  // Đứng vùng z thì toàn bộ phần NGOÀI sông z (vùng z+1 trở ra) bị mây vùng z+1 phủ kín; nhìn ngược vào trong thì không che. Qua bệ sang vùng mới thì mây tan dần (0,35 s), mây vùng kế hiện dần (0,5 s).
  // Cách làm nhẹ cho điện thoại: 1 canvas phụ độ phân giải thấp (CLOUD_Q x màn hình), 2 lớp mẫu lặp (lớp 2 xoay 90 độ, tỉ lệ khác, trôi ngược) che vết lặp, rồi KHOÉT LỖ hình vòng sông (đa giác theo bờ thật) có viền mềm; vẽ 1 lần phóng to lên màn hình, trên cả vật và thú.
  // Khi cả màn hình nằm sâu trong vùng của mình (xa sông) thì BỎ QUA hoàn toàn (không tốn gì). Chỉnh: CLOUD_Q (độ nét), CLOUD_SC (cỡ mây), CLOUD_FEATHER (bề rộng mép mềm, ô), CLOUD_HOLE (vị trí mép lỗ tính từ bờ trong, theo tỉ lệ bề rộng sông), CLOUD_DRIFT (tốc độ trôi).
  const CLOUD_Q = 0.3, CLOUD_SC = 2.0, CLOUD_FEATHER = 3, CLOUD_HOLE = 0.35, CLOUD_DRIFT = [9, 3.5], CLOUD_BASE = [87, 87 + RT, 87 + 2 * RT, 87 + 3 * RT, 87 + 4 * RT];
  let cloudImgs = null, cloudZ = -1, cloudA = 0, cloudT = 0;
  const cloudCv = document.createElement('canvas'), cloudCtx = cloudCv.getContext('2d'), cloudPats = [];
  const CLOUD_POLY = SHORE.map((fn, j) => {                    // đa giác mép lỗ của sông j (toạ độ thế giới px), 360 điểm
    const pts = [];
    for (let i = 0; i < 360; i++) { const a = i / 360 * Math.PI * 2, co = Math.cos(a), si = Math.sin(a); let r = CLOUD_BASE[j]; for (let k = 0; k < 2; k++) r = fn(r * co, r * si); r += RIVER_W * CLOUD_HOLE; pts.push(mid + r * co * TILE, mid + r * si * TILE); }
    return pts;
  });
  function playerZone() {                                      // 0 quảng trường + đồng cỏ, 1 rừng, 2 đầm lầy, 3 sa mạc, 4 núi tuyết, 5 núi lửa (đổi vùng ở giữa sông)
    const tx = (pl.x - mid) / TILE, ty = (pl.y - mid) / TILE, d = Math.hypot(tx, ty); let z = 0;
    for (let j = 0; j < 5; j++) if (d > SHORE[j](tx, ty) + RIVER_W / 2) z = j + 1;
    return z;
  }
  function drawClouds(left, top) {
    if (!cloudImgs) return;
    const now = performance.now() / 1000, dt = Math.min(0.1, Math.max(0, now - cloudT)); cloudT = now;
    const z = playerZone();
    if (z !== cloudZ) { cloudA -= dt / 0.35; if (cloudA <= 0) { cloudA = 0; cloudZ = z; } } else if (cloudA < 1) cloudA = Math.min(1, cloudA + dt / 0.5);
    if (cloudA <= 0.01 || cloudZ < 0 || cloudZ > 4) return;
    const j = cloudZ, vw = W / cam.zoom, vh = H / cam.zoom;
    let dmax = 0;                                              // góc màn hình xa tâm nhất (ô): nếu còn nằm sâu trong lỗ thì khỏi vẽ
    for (const [x, y] of [[left, top], [left + vw, top], [left, top + vh], [left + vw, top + vh]]) dmax = Math.max(dmax, Math.hypot(x - mid, y - mid) / TILE);
    if (dmax < CLOUD_BASE[j] - 2 + RIVER_W * CLOUD_HOLE - CLOUD_FEATHER - 0.5) return;
    const cw = Math.max(2, Math.round(canvas.width * CLOUD_Q)), ch = Math.max(2, Math.round(canvas.height * CLOUD_Q));
    if (cloudCv.width !== cw || cloudCv.height !== ch) { cloudCv.width = cw; cloudCv.height = ch; }
    const c = cloudCtx, k = cam.zoom * dpr * CLOUD_Q;           // thế giới -> canvas mây
    if (!cloudPats[j]) cloudPats[j] = c.createPattern(cloudImgs[j], 'repeat');
    c.globalCompositeOperation = 'source-over'; c.fillStyle = cloudPats[j];
    const layer = (sc, ox, oy, rot, al) => {                    // 1 lớp mẫu lặp: cỡ sc, trôi (ox, oy), xoay rot
      c.setTransform(k, 0, 0, k, -left * k, -top * k); c.translate(ox, oy); c.scale(sc, sc); if (rot) c.rotate(rot);
      const inv = c.getTransform().invertSelf(), xs = [], ys = [];
      for (const [px, py] of [[0, 0], [cw, 0], [0, ch], [cw, ch]]) { const q = inv.transformPoint(new DOMPoint(px, py)); xs.push(q.x); ys.push(q.y); }
      const x0 = Math.min(...xs), y0 = Math.min(...ys);
      c.globalAlpha = al; c.fillRect(x0, y0, Math.max(...xs) - x0, Math.max(...ys) - y0);
    };
    layer(CLOUD_SC, now * CLOUD_DRIFT[0], now * CLOUD_DRIFT[1], 0, 1);
    layer(CLOUD_SC * 1.45, -now * 6, now * 4, Math.PI / 2, 0.45);
    c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'destination-out';
    const P = CLOUD_POLY[j];
    c.beginPath(); for (let i = 0; i < 360; i++) { const x = (P[i * 2] - left) * k, y = (P[i * 2 + 1] - top) * k; if (i) c.lineTo(x, y); else c.moveTo(x, y); } c.closePath();
    c.fillStyle = '#000'; c.fill();                              // lỗ trong (vùng của mình): xoá sạch
    c.lineJoin = 'round'; c.strokeStyle = 'rgba(0,0,0,0.33)';
    for (let m = 1; m <= 8; m++) { c.lineWidth = 2 * CLOUD_FEATHER * TILE * k * m / 8; c.stroke(); }   // mép mềm: 8 nét chồng, càng ra xa càng ít bị xoá
    c.globalCompositeOperation = 'source-over';
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = cloudA; ctx.imageSmoothingEnabled = true;
    ctx.drawImage(cloudCv, 0, 0, cw, ch, 0, 0, canvas.width, canvas.height); ctx.globalAlpha = 1;
  }
  function render() {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = BG; ctx.fillRect(0, 0, canvas.width, canvas.height);
    if (!cells) return;
    const s = cam.zoom * dpr;
    const rg = window.THU ? THU.rung : null;   // rung màn hình khi boss dậm/gầm (thu.js)
    const left = cam.x - W / 2 / cam.zoom + (rg ? rg.x : 0), top = cam.y - H / 2 / cam.zoom + (rg ? rg.y : 0);
    drawGround(left, top, left + W / cam.zoom, top + H / cam.zoom);
    // vật rời / điểm nhấn: vẽ theo toạ độ thế giới, xếp theo y (vật phía nam che vật phía bắc)
    ctx.setTransform(s, 0, 0, s, -left * s, -top * s);
    const right = left + W / cam.zoom, bottom = top + H / cam.zoom;
    drawPrints();
    const dyn = [{ z: pl.y, f: drawPlayerLayer }, { z: pl.y - 1, f: veHoiVong }, { z: 1e9 - 4, f: veHoiHat }, { z: pl.y - 0.9, f: veKnVong }, { z: 1e9 - 3, f: veKnChu }, { z: 1e9 - 2.9, f: veChuNoi }];            // vật động xếp theo y cùng vật tĩnh: người chơi, hào quang, bồ câu
    for (const c of LUA_TRAI) if (c.x > left - LUA_RX && c.x < right + LUA_RX && c.y > top - LUA_RY && c.y < bottom + LUA_RY) dyn.push({ z: -5e8, f: () => veQuangLua(c) });
    for (const q of daDs) dyn.push({ z: -4e8, f: () => veVongDa(q) });
    TIEN.dyn(dyn, ctx, left, top, right, bottom);
    ROT.dyn(dyn, ctx, left, top, right, bottom);      // trang bị rớt dưới đất (rot.js)
    for (const a of auras) dyn.push({ z: a.y - 0.5, f: () => drawAura(a) });
    if (dove.on) dyn.push({ z: dove.air || dove.h > 12 ? 1e9 : dove.gy, f: drawDove });
    for (const e of fauna) dyn.push({ z: e.k === 'fly' || (e.k === 'bird' && e.st === 'fly') ? 1e9 - 1 : e.y, f: () => drawFauna(e) });   // sinh vật đồng cỏ: chạy trên đất xếp theo y, đang bay thì trên mọi vật
    for (const e of sfx) dyn.push({ z: 1e9 - 2, f: () => drawSfx(e) });   // chuồn chuồn trong đầm lầy: vẽ trên mọi vật
    for (const e of dfx) dyn.push({ z: e.air ? 1e9 - 3 : e.y, f: () => drawDfx(e) });   // sa mạc: cỏ lăn, lốc cát, bọ cạp xếp theo y; bụi cát bay vẽ trên mọi vật
    for (const e of snfx) dyn.push({ z: e.k === 'sw' ? e.y : 1e9 - 3, f: () => drawSnfx(e) });   // núi tuyết: lốc tuyết xếp theo y; bông tuyết, lấp lánh, sương băng vẽ trên mọi vật
    for (const e of lvfx) dyn.push({ z: e.k === 'cr' ? -1e9 : e.k === 'bb' ? e.y : 1e9 - 3, f: () => drawLvfx(e) });   // núi lửa: vết nứt nằm dưới mọi vật, bong bóng xếp theo y, tàn lửa + khói vẽ trên mọi vật
    for (const e of jfx) dyn.push({ z: 1e9 - 2, f: () => drawJfx(e) });   // đom đóm + lá rụng trong rừng: vẽ trên mọi vật
    if (gust) dyn.push({ z: 1e9 + 1, f: drawGust });
    if (window.THU) THU.dyn(dyn, left, top, right, bottom, drawPlayerLayer, pl);   // thú vùng (thu.js): xếp theo y cùng người chơi và vật tĩnh
    dyn.sort((a, b) => a.z - b.z);
    let di = 0;
    for (const o of objs) {
      const oz = o.z !== undefined ? o.z : o.y;
      while (di < dyn.length && oz > dyn[di].z) dyn[di++].f();
      if (o.x + o.w / 2 < left || o.x - o.w / 2 > right || o.y < top || o.y - o.h > bottom) continue;
      if (o.fx) { drawFx(o.fx); continue; }
      const nh = o.nhat;                                       // vật nhặt được: ẩn khi đã nhặt, rung khi đang nhặt, mọc lại to dần
      if (nh && nh.an) continue;
      if (nh && (nh.rung || nh.nut || nh.hien < 1)) { ctx.save(); ctx.translate(o.x, o.y); ctx.rotate(nh.rung || 0); ctx.scale((o.flip ? -1 : 1) * nh.hien, nh.hien); if (nh.nut > 0.02) veCayNut(o, nh); else ctx.drawImage(o.img, o.sx, o.sy, o.sw, o.sh, -o.w / 2, -o.h, o.w, o.h); ctx.restore(); if (nh.k.mo) veLapLanh(o, nh); continue; }
      if (o.shadow) {
        ctx.fillStyle = 'rgba(25,22,12,0.15)';
        ctx.beginPath(); ctx.ellipse(o.x, o.y - 2, o.w * o.shadow, o.w * o.shadow * 0.22, 0, 0, Math.PI * 2); ctx.fill();
      }
      if (o.npc) { drawNpc(o); continue; }
      if (o.flip) { ctx.save(); ctx.translate(o.x, 0); ctx.scale(-1, 1); ctx.drawImage(o.img, o.sx, o.sy, o.sw, o.sh, -o.w / 2, o.y - o.h, o.w, o.h); ctx.restore(); if (nh && nh.k.mo) veLapLanh(o, nh); continue; }
      ctx.drawImage(o.img, o.sx, o.sy, o.sw, o.sh, o.x - o.w / 2, o.y - o.h, o.w, o.h); if (nh && nh.k.mo) veLapLanh(o, nh);
      if (o.oAp !== undefined) APTRUNG.veNgoai(ctx, o.oAp, o.x, o.y, o.w);   // trứng đang ấp (chỉ chủ thấy)
      if (o.may !== undefined) THUCUOI.veMay(ctx, o.may, o.x, o.y, o.w, o.h);   // cầu đảo / rơi / nứt của máy gacha (thucuoi.js)
    }
    while (di < dyn.length) dyn[di++].f();
    SK.ve(ctx, rig && rig.vk ? rig.vk.bac : 0, pl.x, pl.y);
    if (window.CHETAO) CHETAO.veNgoai(ctx);                    // vòng đếm giờ trên lò / khung dệt / ổ ấp
    drawVongTam();                                            // vẽ SAU mọi vật để nền bục / vật cản không che vòng
    drawClouds(left, top);                                    // mây che vùng ngoài kế bên (trên cả vật + thú)
    drawNpcTags(left, top, right, bottom); veMuiTenTram(left, top);
  }
  // LẤP LÁNH TRẮNG trên mỏ quặng (15/12/2026): người chạy ngang thấy mỏ từ xa. Mỗi mỏ 3 điểm sáng (mỏ bậc cao 4 điểm, to hơn), mỗi điểm chớp sao 4 cánh theo chu kỳ riêng (1,7 - 2,9 s), hình cố định theo vị trí mỏ. Vẽ ngay sau mỏ (nhân vật đứng trước mỏ vẫn che đúng). Zoom xa thì sao to lên để vẫn thấy.
  function veLapLanh(o, nh) {
    if (nh.an || nh.hien < 1) return;
    const hi = nh.k.bacCan >= 6, n = hi ? 4 : 3, kz = Math.max(1, 0.85 / Math.max(0.3, cam.zoom)), sd = (Math.round(o.x) * 7 + Math.round(o.y) * 13) | 0;
    ctx.save(); ctx.fillStyle = '#fff'; ctx.strokeStyle = 'rgba(35,45,75,0.6)'; ctx.lineWidth = 1.6 * kz; ctx.lineJoin = 'round';
    for (let j = 0; j < n; j++) {
      const per = 1.7 + hash(sd + j * 17, 3) * 1.2, t = ((fxT + hash(sd + j * 17, 4) * per) % per) / per;
      if (t < 0.5) continue;                                      // chỉ chớp ở nửa sau chu kỳ
      const b = Math.sin((t - 0.5) / 0.5 * Math.PI), r = (9 + hash(sd + j * 17, 5) * 7) * (hi ? 1.25 : 1) * kz * (0.55 + 0.45 * b);
      const x = o.x + (hash(sd + j * 17, 1) - 0.5) * o.w * 0.7, y = o.y - o.h * (0.22 + hash(sd + j * 17, 2) * 0.6);
      ctx.globalAlpha = 0.2 * b; ctx.beginPath(); ctx.arc(x, y, r * 1.25, 0, Math.PI * 2); ctx.fill();      // quầng sáng nhẹ
      ctx.globalAlpha = Math.min(1, b * 1.3); ctx.beginPath();                                              // sao 4 cánh
      ctx.moveTo(x, y - r); ctx.lineTo(x + r * 0.17, y - r * 0.17); ctx.lineTo(x + r, y); ctx.lineTo(x + r * 0.17, y + r * 0.17);
      ctx.lineTo(x, y + r); ctx.lineTo(x - r * 0.17, y + r * 0.17); ctx.lineTo(x - r, y); ctx.lineTo(x - r * 0.17, y - r * 0.17); ctx.closePath(); ctx.stroke(); ctx.fill();   // viền xanh đen mảnh để sao trắng vẫn nổi trên tuyết
    }
    ctx.restore();
  }
  // Cây đang bị chặt: vẽ cây + vết nứt (NHAT.veNut) lên canvas phụ, vết nứt chỉ dính vào điểm ảnh có cây (source-atop) rồi dán ra màn. Gọi khi ctx đã dời về chân cây.
  let nutCv = null;
  function veCayNut(o, nh) {
    const S = 2, W = Math.max(1, Math.ceil(o.w * S)), H = Math.max(1, Math.ceil(o.h * S));
    if (!nutCv) nutCv = document.createElement('canvas');
    if (nutCv.width !== W || nutCv.height !== H) { nutCv.width = W; nutCv.height = H; }
    const c = nutCv.getContext('2d'); c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, W, H); c.imageSmoothingEnabled = ctx.imageSmoothingEnabled;
    c.drawImage(o.img, o.sx, o.sy, o.sw, o.sh, 0, 0, W, H);
    c.globalCompositeOperation = 'source-atop'; c.save(); c.translate(W / 2, H); c.scale(S, S);
    NHAT.veNut(c, nh, Math.round(o.x * 7 + o.y * 13), o.w, o.h); c.restore(); c.globalCompositeOperation = 'source-over';
    ctx.drawImage(nutCv, -o.w / 2, -o.h, o.w, o.h);
  }
  // NPC thở: từ bụng xuống chân nằm im; từ bụng lên co giãn quanh điểm bụng (không cắt sprite, không nhích ngang)
  function drawNpc(o) {
    const n = o.npc, bs = Math.round(o.sh * n.belly), sc = n.sc;
    const k = 1 + BREATH_AMP * Math.sin(performance.now() / 1000 * 2 * Math.PI / BREATH_T + n.ph);
    const x0 = o.x - o.w / 2, yb = o.y - (o.sh - bs) * sc;             // yb = đường bụng trên màn hình (cố định)
    ctx.drawImage(o.img, o.sx, o.sy + bs, o.sw, o.sh - bs, x0, yb, o.w, (o.sh - bs) * sc);
    const uh = bs * sc * k, uw = o.w * (1 + (k - 1) * 0.5);            // phần trên: cao theo k, rộng nở nhẹ quanh trục giữa
    ctx.drawImage(o.img, o.sx, o.sy, o.sw, bs + 1, o.x - uw / 2, yb - uh, uw, uh + sc);
  }
  // tên + dấu "!" nhiệm vụ trên đầu NPC (cỡ chữ cố định theo màn hình, không phụ thuộc zoom)
  function drawNpcTags(left, top, right, bottom) {
    const s = cam.zoom, t = performance.now() / 1000;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    for (const o of npcs) {
      if (o.x < left - 100 || o.x > right + 100 || o.y < top || o.y - o.h > bottom + 100) continue;
      const n = o.npc, sx = (o.x - left) * s, sy = (o.y - o.h - top) * s - 8;
      let y = sy;
      if (n.role) { ctx.font = '11px Tiny5, sans-serif'; ctx.fillStyle = 'rgba(20,18,12,0.55)'; const w = ctx.measureText(n.role).width + 10; ctx.fillRect(sx - w / 2, y - 8, w, 16); ctx.fillStyle = '#e8dfc4'; ctx.fillText(n.role, sx, y); y -= 17; }
      ctx.font = 'bold 13px Tiny5, sans-serif'; const nw = ctx.measureText(n.name).width + 12;
      ctx.fillStyle = 'rgba(20,18,12,0.6)'; ctx.fillRect(sx - nw / 2, y - 9, nw, 18); ctx.fillStyle = '#f3ecd6'; ctx.fillText(n.name, sx, y); y -= 22;
      if (o === ganNpcO() || (window.THU && THU.vatChon && THU.vatChon.o === o)) {   // đang chọn / tương tác được: mũi tên chỉ xuống như vật nhặt
        const by = y - (n.mark ? 18 : 0) + Math.sin(t * 5) * 2.5;   // có dấu "!" thì nằm trên dấu, không bị che
        ctx.beginPath(); ctx.moveTo(sx, by); ctx.lineTo(sx - 8, by - 10); ctx.lineTo(sx + 8, by - 10); ctx.closePath();
        ctx.lineWidth = 3; ctx.strokeStyle = '#140a06'; ctx.stroke(); ctx.fillStyle = '#ffc24a'; ctx.fill();
      }
      if (n.mark) { // dấu "!" nảy nhẹ
        const by = y - 4 + Math.sin(t * 3 + n.ph) * 2;
        ctx.fillStyle = n.mark; ctx.beginPath(); ctx.arc(sx, by, 11, 0, Math.PI * 2); ctx.fill();
        ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(30,24,10,0.8)'; ctx.stroke();
        ctx.font = 'bold 16px Tiny5, sans-serif'; ctx.fillStyle = '#2a2010'; ctx.fillText('!', sx, by + 1);
      }
    }
  }
  function veMuiTenTram(left, top) {                          // mũi tên chỉ xuống đúng lò / bàn mài / khung dệt / ổ ấp đang chọn (như NPC)
    const g = ganNpcO(); if (!g || !g.tram) return;
    const s = cam.zoom, nang = CHETAO.dangLam(g.tram) ? 58 : 0;   // đang làm: nằm trên vòng đếm giờ
    const sx = (g.x - left) * s, by = (g.y - g.h - top - nang) * s - 4 + Math.sin(performance.now() / 1000 * 5) * 2.5;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.beginPath(); ctx.moveTo(sx, by); ctx.lineTo(sx - 8, by - 10); ctx.lineTo(sx + 8, by - 10); ctx.closePath();
    ctx.lineWidth = 3; ctx.strokeStyle = '#140a06'; ctx.stroke(); ctx.fillStyle = '#ffc24a'; ctx.fill();
  }
  let fps = 0, fpsN = 0, fpsT = 0;
  const cacheDen = {};                                         // vật nhặt theo tên, lập 1 lần (vật ẩn thì bỏ qua lúc xét)
  const vatDen = ten => { let a = cacheDen[ten]; if (a) return a; a = window.NHAT ? NHAT.ds().filter(o => { const k = o.nhat.k; return k.nhan === ten || (k.ra && k.ra.some(r => r[0] === ten)); }) : []; if (a.length) cacheDen[ten] = a; return a; };
  function veMuiTenNV() {                                      // A4: mũi tên chỉ đích của nhiệm vụ gần nhất (NPC, Hình nộm, Khung Dệt, vật nhặt)
    if (!window.NHIEMVU || bigMap || pl.act === 'death') return;
    const ds = NHIEMVU.dichDs(); if (!ds.length) return;
    let t = null, d0 = 1e9;
    const xet = (fx, fy, hy, ten, tam) => { const d = Math.hypot(fx - pl.x, fy - pl.y); if (d < d0) { d0 = d; t = { x: fx, y: hy, ten, tam }; } };
    for (const d of ds) {
      if (d === 'Hình nộm') for (const n of NOM) xet(n[0], n[1], n[1] - 118, d, 150);
      else if (d === 'Khung Dệt') for (const r of TRAM_CHE) { if (r.npc === 'Thợ may') xet(r.x, r.y, r.y - r.h - 10, d, 110); }
      else if (d === 'Bếp') for (const r of TRAM_CHE) { if (r.npc === 'Đầu bếp') xet(r.x, r.y, r.y - r.h - 10, d, 110); }
      else if (d === 'Vạc Thuốc') for (const r of TRAM_CHE) { if (r.npc === 'Dược sư') xet(r.x, r.y, r.y - r.h - 10, d, 110); }
      else if (d === 'Ổ ấp') for (const r of TRAM_CHE) { if (r.npc === 'ap') xet(r.x, r.y, r.y - r.h - 10, d, 110); }
      else if (d === 'Tế đàn Rừng Rậm') { const co = window.THU && THU.tedanConBoss ? THU.tedanConBoss('rung-ram') : [], ds = TEDAN.filter(a => a.spawn && co.includes(a.id)); for (const a of (ds.length ? ds : TEDAN.filter(a => a.spawn))) xet(a.spawn.x, a.spawn.y, a.spawn.y - 140, d, 320); }   // NV12: tế đàn còn boss gần nhất (boss đang hồi sinh thì bỏ; hết cả 4 thì chỉ tạm tất cả)
      else if (d === 'Máy gacha') for (const r of TRAM_CHE) { if (r.npc === 'Máy gacha' && r.i === 0) xet(r.x, r.y, r.y - r.h - 10, d, 110); }   // D3: máy THƯỜNG (i = 0)
      else if (d === 'Giếng') for (const g of DOIKHAT.gieng()) xet(g.x, g.y, g.y - (g.h || 100) - 8, d, 110);
      else if (d.startsWith('thu:')) { const id = d.slice(4); if (window.THU) for (const b of THU.beasts) if (b.id === id && b.st !== 'chet' && b.st !== 'an' && !(b.tanS > 0)) xet(b.x, b.y, b.y - ((b.L && b.L.cao) || 60) - 12, b.L && b.L.ten || id, 120); }
      else if (d.startsWith('vat:')) { const ten = d.slice(4); for (const o of vatDen(ten)) if (!o.nhat.an) xet(o.x, o.nhat.y, o.y - o.h - 8, ten, 70); }
      else for (const o of npcs) if (o.npc.name === d) xet(o.x, o.y, o.y - o.h, d, NPC_TAM);
    }
    if (!t) return;
    const z = cam.zoom;
    NHIEMVU.muiTen(ctx, W, H, W / 2 + (pl.x - cam.x) * z, H / 2 + (pl.y - 70 - cam.y) * z, W / 2 + (t.x - cam.x) * z, H / 2 + (t.y - cam.y) * z, t.ten, d0 < t.tam);
  }
  function veChiIconTB() {                                     // icon Trang bị sáng lên khi nhiệm vụ cần mặc đồ (không vẽ lúc đang mở màn Trang bị)
    if (!window.NHIEMVU || bigMap || TRANGBI.dangMo() || THUCUNG.dangMo()) return;
    const g = NHIEMVU.goiYIcon(); if (!g || BALO.dangMo()) return;
    const { k, x, y } = duoiGeo(), r = UI_DUOI.o[MENU_DS.indexOf(g.icon)];
    NHIEMVU.chiIcon(ctx, x + r[0] * k, y + r[1] * k, r[2] * k, r[3] * k, g.nhan);
  }
  function hud(dt) {
    fpsN++; fpsT += dt;
    if (fpsT >= 0.5) { fps = Math.round(fpsN / fpsT); fpsN = 0; fpsT = 0; }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = 'rgba(230,220,195,0.7)';
    ctx.font = '12px Tiny5, sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'top';
    veToi(); veDongBang(); veThoiTiet(dt); veTenCong(); veKietSuc(); veTinTT();
    NHAT.ve(ctx, W, H); drawStick(); drawButtons(); veMauNguoi(); veTinDebuff(); veMuiTenNV(); veChiIconTB(); if (window.NHIEMVU) NHIEMVU.ve(ctx, W, H); TB.ve(ctx, W, H); BALO.ve(ctx, W, H); TRANGBI.ve(ctx, W, H); HOSO.ve(ctx, W, H); APTRUNG.ve(ctx, W, H); THUCUNG.ve(ctx, W, H); THONGTHAO.ve(ctx, W, H); KHAITHAC.ve(ctx, W, H); THUCUOI.ve(ctx, W, H); CHETAO.ve(ctx, W, H); THUCUOI.veNo(ctx, W, H); REN.ve(ctx, W, H);
    if (window.NHIEMVU) NHIEMVU.veThoai(ctx, W, H);          // khung thoại NPC vẽ CUỐI CÙNG: luôn nằm trên mọi màn chức năng
  }

  const STICK_DEDAI = 125;                                // cỡ đế cần vẽ trên màn hình (px); núm = đế x 181/300 (đúng tỉ lệ ảnh); núm trượt tối đa R x 0,5
  function drawStick() { // cần trái (16/12/2026): ảnh đế + núm người dùng vẽ (assets/ui/can-nen.png, can-num.png); chưa nạp xong ảnh thì vẽ vòng tạm
    const on = stick.id !== null, b = stickBase(), bx = b.x, by = b.y, R = stick.R, en = UI['can-nen'], nu = UI['can-num'];
    if (en && nu) {
      const w = STICK_DEDAI, h = w * en.height / en.width, nw = w * nu.width / en.width, nh = nw * nu.height / nu.width, tr = R * 0.5;
      ctx.globalAlpha = on ? 0.95 : 0.7;
      ctx.drawImage(en, bx - w / 2, by - h / 2, w, h);
      ctx.drawImage(nu, bx + stick.dx * tr - nw / 2, by + stick.dy * tr - nh / 2, nw, nh);
      ctx.globalAlpha = 1; return;
    }
    ctx.globalAlpha = on ? 0.6 : 0.4;
    ctx.fillStyle = 'rgba(20,18,12,0.5)'; ctx.beginPath(); ctx.arc(bx, by, R, 0, Math.PI * 2); ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = '#e8dfc4'; ctx.stroke();
    ctx.fillStyle = '#e8dfc4'; ctx.beginPath(); ctx.arc(bx + stick.dx * R * 0.8, by + stick.dy * R * 0.8, 22, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 1;
  }

  // ===== Vòng lặp =====
  window.GAME = { cungTT: cungC, thuongTT: thuongC, thuongHa, buaTT: buaC, buaNut, buaSong, riuTT: riuC, riuHa, daoTT: daoC, ktCritX, ktDonKe, kiemDon: ktDon, tlMax: TL_MAX, xoaLanh: () => { db.lanh = 0; db.lanhT = 0; db.bang = 0; }, xoaUot: () => { db.uot = 0; }, inWater, loDoi: () => { luaN = -1; }, ngay: () => gio().ky, lamViec: on => { pl.cv = !!on; if (!on && pl.cvAct) { if (pl.act === 'atk1' || pl.act === 'atk2') { pl.act = null; pl.at = 0; } pl.cvAct = false; } }, congCu: loai => { if (!rig) return; const m = loai && window.TRANGBI ? TRANGBI.daMac()[loai] : null; rig.setCongCu(m ? loai : null, m ? m.bac : 0); return !!m; }, vuKhi: (loai, bac, cap, pham) => { if (!rig) return; rig.setVuKhi(loai, bac); if (rig.vk) { rig.vk.cap = cap; rig.vk.pham = pham; } }, khien: bac => { if (rig) rig.setKhien(bac); }, trangBi: (loai, bo) => { if (rig) rig.equip(loai, bo); }, datChiSo: () => { datChiSoTheoCap(); if (pl.hp > pl.hpMax) pl.hp = pl.hpMax; }, veNguoi: (c, x, y, cao) => { if (!rig) return; const s = cao / 52; c.save(); c.translate(x, y); c.scale(s, s); rig.draw(c, 0, 0, { bong: false }); c.restore(); }, vkLoai: () => vkLoai(), vkBac: () => kBac(), ttCap: loai => layThongThao(loai).lv,   /* TẠM: nút thử màn Thông thạo, xóa khi duyệt */ thongThao: () => { const l = vkLoai(); if (!l) return null; const t = layThongThao(l); return { lv: t.lv, xp: t.xp, can: xpCan(t.lv) }; }, gio, anToan: () => trongTuong() || trongLua(), hutDon, ctx, pl, cam, blocked, chanTia, blockedBoss: (x, y) => { altarOff = true; try { return blocked(x, y); } finally { altarOff = false; } }, inWater, TILE, mid, TEDAN, TEDAN2, TEDAN3, TEDAN4, TEDAN5, speed: PL_SPEED, puff, chuNoi, ganNpc, hurt: (dm, ai) => { if (pl.act === 'death' || pl.invuln || (pl.sk && pl.sk.w === 'no' && pl.sk.i === 3)) return false; if (pl.cuoiNe > 0 && Math.random() < pl.cuoiNe) { chuNoi(pl.x, pl.y - 70, 'Né', '#9fe0ff'); return false; } /* né tránh (buff thú cưỡi) */  const bg = buaGiam(); if (bg < 1 && dm > 0) dm = Math.max(1, Math.round(dm * bg)); /* Thông thạo Búa */ if (khDoDuoc()) return khDo(dm || 0, ai); hurtPlayer(); pl.noKnock = true; matMau(dm || 0); return dm || 0; } };   // cho thu.js (thú vùng) dùng
  let last = performance.now();
  function loop(now) {
    requestAnimationFrame(loop);                                   // hẹn khung sau TRƯỚC: một khung lỗi không làm đứng cả game
    const dt = Math.max(0, Math.min((now - last) / 1000, 0.05)); last = now;
    fxT = now / 1000; updateGates(dt); if (!tele.on || tele.t >= TELE_OUT) updatePlayer(dt); updateRig(dt); updateDust(dt); updateWade(dt); updateFx(dt); capNhatMau(dt); updateKn(dt); if (window.THU) THU.update(dt); ROT.capNhat(dt); TIEN.capNhat(dt); TB.capNhat(dt); NHAT.capNhat(dt, ve.on || guardHeld() || tele.on);
    const f = 1 - Math.exp(-dt * 8);                               // camera đuổi theo nhân vật (mượt)
    cam.x += (pl.x - cam.x) * f; cam.y += (pl.y - 30 - cam.y) * f;
    if (keys.has('=') || keys.has('+')) zoomAt(cam.zoom * (1 + dt), W / 2, H / 2);
    if (keys.has('-')) zoomAt(cam.zoom * (1 - dt), W / 2, H / 2);
    clampCam();
    if (napVungGan) napVungGan();
    render(); hud(dt); drawTele();
    if (dangTaiVung) { ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.font = 'bold 13px Tiny5, sans-serif'; ctx.textAlign = 'center'; ctx.lineWidth = 3; ctx.strokeStyle = '#1e221e'; ctx.fillStyle = '#fff3d6'; ctx.strokeText('Đang tải vùng đất…', W / 2, 24); ctx.fillText('Đang tải vùng đất…', W / 2, 24); }
  }

  addEventListener('resize', () => { resize(); clampCam(); });
  resize();
  Promise.all([loadImg('map/quang-truong/nen.webp'), loadImg('map/quang-truong/diem-nhan.webp'),
               loadImg('map/quang-truong/vat.webp'), loadImg('map/quang-truong/vat-2.webp'), loadImg('npc/dan-lang.webp'), loadImg('npc/nghe.png'), loadImg('npc/kho.png'), loadImg('npc/o-trung.png'), loadImg('map/quang-truong/ban-mai.webp'), loadImg('map/quang-truong/vac-thuoc.webp'), loadImg('hieu-ung/bui-chay.png'), 
               loadImg('trang-bi/trang-bi.webp'), fetch(ASSET + 'trang-bi/trang-bi-cat.json').then(r => r.json()),
               fetch(ASSET + 'trang-bi/trang-bi-chinh.json').then(r => r.json()).catch(() => ({})), loadImg('map/dong-co/nen.webp'), loadImg('map/dong-co/vat.webp'), loadImg('map/quang-truong/vfx.webp'), loadImg('map/dong-co/vfx.webp'),
               loadImg('map/quang-truong/vat-npc.webp'), loadImg('map/quang-truong/luyen-tap.webp'), loadImg('map/quang-truong/hinh-nom.webp'), loadImg('map/mo-quang/quang.webp'), ...['may-thuong', 'may-vip', 'may-sieuvip', 'cau-thuong', 'cau-vip', 'cau-sieuvip'].map(n => loadImg('map/quang-truong/gacha/' + n + '.webp')), ...GATE_TEN.map(n => loadImg('map/cong/be-' + n + '.png')), ...GATE_TEN.map(n => loadImg('map/cong/tia-' + n + '.png')), ...GATE_TEN.map(n => loadImg('map/may/may-' + n + '.png'))])
    .then(([nen, diem, v1, v2, npcImg, ngheImg, khoImg, oImg, maiImg, vacImg, buiImg, tbImg, tbCat, tbChinh, dnen, dvat, vfxImg, mvfxImg, npcVatImg, luyenImg, nomImg, moImg, gm0, gm1, gm2, gc0, gc1, gc2, ...gateImgs]) => {
      dustImg = buildDust(buiImg);
      buildFx(vfxImg); buildMd(mvfxImg);
      rig = new NV.Rig();
      rig.setTrangBi(tbImg, tbCat, tbChinh);                    // khuôn trang bị: rig.equip('giap'|'mu', id|null)
      TRANGBI.dongBo(true);                                     // món đã mặc trước khi rig có (nạp lại / thử) vào hình nhân vật
      // GRASS, DIRT, STONE = hàng 2, 1, 0 của ảnh nền
      const mauTam = c => { const d = new Uint8ClampedArray(TEX * TEX * 4); for (let i = 0; i < d.length; i += 4) { d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = 255; } return d; };
      const nhom = [[64, 82, 48], [88, 78, 56], [70, 84, 60], [92, 74, 62]];
      const tex = [groundTex(dnen, 0, MUTE.co), groundTex(nen, 1, MUTE.dat), groundTex(nen, 0, MUTE.da), groundTex(dnen, 2, MUTE.nuoc, 0.6)];   // GRASS, DIRT, STONE, nước: đồng cỏ + quảng trường
      const tam = [[46, 68, 42], [70, 62, 52], [156, 130, 90], [190, 204, 214], [66, 52, 50]].flatMap((c, k) => Array(k < 3 ? 4 : 3).fill(mauTam(c)));   // rừng 4, đầm 4, sa mạc 4, tuyết 3, núi lửa 3
      tex.push(...tam);
      cells = buildCells(tex);
      const center = keyOut(diem, MUTE.diemNhan);
      const tim = (ds, kieu = 1) => ds.map(r => [r, kieu]);
      const sheets = [null, keyOut(v1, MUTE.vat, false), keyOut(v2, MUTE.vat, false), keyOut(dvat, MUTE.vat, false, tim([R3.hoaTim, R3.hoaHong, R3.huong, R3.huongNho, R3.quaXanh, R3.goc, R3.boTim]))];
      for (let i = 4; i <= 13; i++) sheets[i] = choAnh();                       // 4..13 = vật + tế đàn 5 vùng ngoài
      sheets.push(keyOut(npcVatImg, MUTE.vat, false, tim(Object.values(R14))), keyOut(luyenImg, MUTE.vat, false, tim(Object.values(R15))), keyOut(nomImg, MUTE.vat, false), keyOut(moImg, MUTE.vat, false));   // sheets[17] = mỏ quặng
      window.GAME.anh = { vat: { 'sa-mac': [sheets[8], R8], 'dam-lay': [sheets[6], R6], 'nui-tuyet': [sheets[10], R10], 'nui-lua': [sheets[12], R12] }, vfx: { 'sa-mac': [dsSheet, DS], 'dam-lay': [svSheet, SV], 'nui-tuyet': [snSheet, SN], 'nui-lua': [lvSheet, LV] } };   // thu.js mượn vật map + VFX map làm hiệu ứng đòn
      const PAD = 1;
      // điểm nhấn trung tâm: cắt thành các DẢI NGANG, mỗi dải tự xếp theo y của nó => nhân vật trong bãi cát đứng
      // trước vành sau và cột sau, nhưng sau vành trước (đúng chiều sâu); đi lên cầu thang thì ở trước các dải phía trên
      const cs = CENTER_W / center.width, cw = CENTER_W, ch = center.height * cs, cBottom = WORLD / 2 + ch / 2 - 6 - PLAT_DY;
      PLAT = { s: cs, left: WORLD / 2 - cw / 2, top: cBottom - ch, ox: center.ox, oy: center.oy };
      const STRIP = 12;
      for (let sy = 0; sy < center.height; sy += STRIP) {
        const sh1 = Math.min(STRIP, center.height - sy), over = sy + sh1 < center.height ? 1 : 0;   // chồng 1 px xuống dải dưới để không hở đường nối
        objs.push({ img: center, sx: 0, sy, sw: center.width, sh: sh1 + over, x: WORLD / 2, y: PLAT.top + (sy + sh1) * cs, z: PLAT.top + sy * cs - 8, w: cw, h: (sh1 + over) * cs, shadow: 0 });   // z = đỉnh dải: dải chứa chân người vẫn vẽ TRƯỚC người, không che chân
      }
      // sinh ra giữa bãi cát
      const sp = [PLAT.left + (768 - PLAT.ox) * cs, PLAT.top + (445 - PLAT.oy) * cs];
      pl.x = sp[0]; pl.y = sp[1]; NHA.x = pl.x; NHA.y = pl.y; rigPX = pl.x; rigPY = pl.y; cam.x = pl.x; cam.y = pl.y - 30;
      for (const [sh, r, x, y, sc, shd, fl] of D) {
        const img = sheets[sh];
        const sx = Math.max(0, r[0] - PAD), sy = Math.max(0, r[1] - PAD);
        const sw = Math.min((img.chua ? 1e9 : img.width) - sx, r[2] + PAD * 2), sh2 = Math.min((img.chua ? 1e9 : img.height) - sy, r[3] + PAD * 2);
        // neo giữa đáy khung vật (bỏ PAD ở đáy để chân chạm đất)
        if (r === R5.tedan || r === R7.tedan || r === R9.tedan || r === R11.tedan || r === R13.tedan) {              // TẾ ĐÀN: cắt DẢI NGANG như bục quảng trường (chống lún chân): mỗi dải tự xếp độ sâu, z = đỉnh dải - 8 nên dải chứa chân người vẫn vẽ TRƯỚC người
          const y0 = y + PAD * sc - sh2 * sc + ALT_SINK, STR = 12, shC = sh2 - Math.ceil(ALT_SINK / sc);     // y0 = đỉnh ảnh trong thế giới (đã lún ALT_SINK); shC = số hàng ảnh còn vẽ (cắt đáy thừa để chân vẫn chạm đúng mốc cũ)
          objs.push({ img, sx, sy, sw, sh: 1, x, y: y + PAD * sc, w: sw * sc, h: 0, flip: fl, shadow: shd === undefined ? r[2] * sc * 0.0016 + 0.36 : shd, z: y0 - 9 });   // chỉ để vẽ bóng dưới chân (vẽ trước mọi dải)
          for (let k = 0; k < shC; k += STR) {
            const s1 = Math.min(STR, shC - k), over = k + s1 < shC ? 1 : 0;   // chồng 1 px xuống dải dưới để không hở đường nối
            objs.push({ img, sx, sy: sy + k, sw, sh: s1 + over, x, y: y0 + (k + s1 + over) * sc, w: sw * sc, h: (s1 + over) * sc, flip: fl, shadow: 0, z: y0 + k * sc - 8 });
          }
          continue;
        }
        const oo = { img, sx, sy, sw, sh: sh2, x, y: y + PAD * sc, w: sw * sc, h: sh2 * sc, flip: fl, shadow: shd === undefined ? r[2] * sc * 0.0016 + 0.36 : shd }; const fz = FLATZ.get(r); if (fz) oo.z = y - sh2 * sc * fz;   // vật dẹt sát đất (vũng độc, sen, bến gỗ): z = đỉnh vật nên nhân vật quanh/trên nó vẽ sau
        objs.push(oo);
        if (r === R1.lua && sc === RING_LUA_SC) {           // đống lửa nằm trong vòng đá: lửa ở giữa lòng vòng (cao hơn chân đống củi ~19 px), vẽ TRÊN vòng đá
          addFire(x, y - 19, 1.3 * sc, y + 27); addSmoke(x, y - 19 - 285 * sc, 1.1 * sc, 380 * sc, 3.2);
        } else if (r === R14.bep) {                              // bếp lửa dưới vạc: chỉ cháy khi bếp đó đang nấu (t.chay, chetao.js)
          const n0 = fxObjs.length, tb = TRAM_CHE.find(t => (t.npc === 'Đầu bếp') && Math.hypot(t.x - x, t.y - y) < 4);
          addFire(x + (fl ? 1 : -1) * r[2] * sc * 0.13, y - r[3] * sc * 0.20, 0.5, y + 1); addEmitters(r, x, y, sc, fl);
          if (tb) for (let q = n0; q < fxObjs.length; q++) fxObjs[q].fx.lo = tb;
        }
        else addEmitters(r, x, y, sc, fl);                // lửa/khói trên đuốc, đống lửa, lò, lều
      }
      cloudImgs = gateImgs.slice(10, 15);                           // 5 ô mây (rừng, đầm lầy, sa mạc, núi tuyết, núi lửa)
      for (const g of GATES) {                                      // BỆ: vẽ như nền (z cực thấp, nhân vật luôn đứng trên) + tia sáng vùng cộng sáng phía trên
        const img = gateImgs[g.kind - 1], tia = gateImgs[5 + g.kind - 1], top = g.y - PAD_CV * g.h;
        objs.push({ img, sx: 0, sy: 0, sw: img.width, sh: img.height, x: g.x, y: top + g.h, w: g.w, h: g.h, shadow: 0, z: -1e9 + g.y * 1e-3 });
        const tw = tia.width * TIA_SC, th = tia.height * TIA_SC;
        fxObjs.push({ fx: { k: 'tele', g, tia, tw, th }, x: g.x, y: g.y + 0.53 * g.h, z: g.y + 0.53 * g.h + 4, w: tw + 40, h: th + 80 });
      }
      // 4 chậu lửa trên bục trung tâm (toạ độ ảnh gốc của diem-nhan.png)
      for (const [ix, iy] of [[548, 168], [990, 168], [540, 592], [1010, 592]]) { const fx = PLAT.left + (ix - PLAT.ox) * cs, fy = PLAT.top + (iy - PLAT.oy) * cs + 8, z = fy + 0.5; addFire(fx - 8, fy + 3, 0.38, z); addFire(fx + 8, fy + 3, 0.38, z); addFire(fx, fy, 0.52, z + 0.1); }   // cháy mạnh, lấp đầy lòng chậu: 3 ngọn lệch pha chồng nhau
      for (const a of TEDAN) fxObjs.push({ fx: { k: 'mote', x: a.spawn.x, y: a.spawn.y - 8, s: 0.62, ph: a.id * 0.37 }, x: a.spawn.x, y: a.spawn.y + 4, z: a.y + 4, w: 300, h: 300 });   // bào tử xanh ở cửa hang tế đàn
      for (const a of TEDAN5) {                                    // núi lửa: quầng sáng vòng ma pháp + 2 chậu lửa trên tế đàn
        const c = a.circle; fxObjs.push({ fx: { k: 'lcirc', x: c.x, y: c.y, rx: c.rx * 0.9, ry: c.ry * 0.9, ph: a.id * 0.29, sd: a.id * 13 }, x: c.x, y: c.y + c.ry + 2, z: c.y + c.ry + 2, w: c.rx * 4, h: c.ry * 4 + 90 });
        for (const q of a.torches) fxObjs.push({ fx: { k: 'lglow', x: q.x, y: q.y, r: 52, a: 0.5, fire: true, ph: a.id * 0.13 + q.x * 0.01 }, x: q.x, y: q.y + 52, z: q.y + 40, w: 110, h: 110 });
      }
      for (const [kd, gx, gy, gw, gh] of LAVA_GLOW) {              // chậu lửa / pha lê đỏ / núi lửa nhỏ rải trong núi lửa: quầng sáng (z = chân vật + 3: vẽ sau vật)
        const fire = kd === 'fire', r = fire ? Math.max(gw, gh) * 0.5 : kd === 'vent' ? gw * 0.55 : Math.max(gw, gh) * 0.5, cy = gy - gh * (fire ? 0.74 : kd === 'vent' ? 0.3 : 0.42);
        fxObjs.push({ fx: { k: 'lglow', x: gx, y: cy, r, a: fire ? 0.5 : 0.28, fire, ph: gx * 0.013 + gy * 0.007 }, x: gx, y: cy + r, z: gy + 3, w: r * 2, h: r * 2 });
      }
      for (const [px, py, rx, ry, kd] of POOLS) {                  // bong bóng (+ khí độc ở vũng xanh) trên 26 vũng độc
        const x = mid + px * TILE, y = mid + py * TILE;
        fxObjs.push({ fx: { k: 'swp', x, y, rx: rx * TILE * 0.7, ry: ry * TILE * 0.6, kind: kd, n: 3, gas: !!kd, gs: 1, s: SV_BUB, ph: hash(px * 3 + py, 7), sd: Math.round(px * 5 + py * 11) }, x, y: y + ry * TILE * 0.5, z: y + ry * TILE * 0.5, w: rx * TILE * 3.2, h: ry * TILE * 2 + 220 });
      }
      for (const a of TEDAN2) fxObjs.push({ fx: { k: 'swp', x: a.caul.x, y: a.caul.y, rx: R7.tedan[2] * TED2_SC * 0.09, ry: R7.tedan[3] * TED2_SC * 0.03, kind: 2, n: 3, gas: true, gs: 1.1, s: 0.30, ph: a.id * 0.31, sd: a.id * 17 }, x: a.caul.x, y: a.y + 2, z: a.y + 2, w: 360, h: R7.tedan[3] * TED2_SC + 160 });   // vạc độc: bong bóng tím/xanh + khí
      for (const a of TEDAN3) { const c = a.circle; fxObjs.push({ fx: { k: 'circ', x: c.x, y: c.y, rx: c.rx * 0.9, ry: c.ry * 0.9, ph: a.id * 0.29, sd: a.id * 13 }, x: c.x, y: c.y + c.ry + 2, z: c.y + c.ry + 2, w: c.rx * 4, h: c.ry * 4 + 90 }); }   // vòng ma pháp 4 tế đàn sa mạc: quầng sáng đỏ vàng + tàn lửa (z = mép dưới vòng: vẽ sau các dải tế đàn chứa vòng)
      for (const a of TEDAN4) { const c = a.circle; fxObjs.push({ fx: { k: 'icirc', x: c.x, y: c.y, rx: c.rx * 0.9, ry: c.ry * 0.9, ph: a.id * 0.29, sd: a.id * 13 }, x: c.x, y: c.y + c.ry + 2, z: c.y + c.ry + 2, w: c.rx * 4, h: c.ry * 4 + 90 }); }   // sàn bông tuyết 4 tế đàn núi tuyết: quầng sáng xanh băng + lấp lánh + hạt tuyết (z = mép dưới sàn: vẽ sau các dải tế đàn chứa sàn)
      for (const [x, y, ph] of EYEB) fxObjs.push({ fx: { k: 'eyes', x, y, s: EYE_S, ph }, x, y, w: 110, h: 90 });                                                                       // bụi mắt đỏ
      objs.push(...fxObjs);
      objs.push(...buildWalls(sheets[2]));
      const npcSheet = keyOut(npcImg, MUTE.vat, false);
      for (const n of NPCS) {
        const o = { img: n.kho ? khoImg : n.nghe ? ngheImg : npcSheet, npc: n, sx: n.r[0], sy: n.r[1], sw: n.r[2], sh: n.r[3], x: mid + n.tx * TILE, y: mid + n.ty * TILE, w: n.r[2] * n.sc, h: n.r[3] * n.sc, shadow: 0.2 };
        objs.push(o); npcs.push(o);
      }
      for (const [oAp, [tx, ty]] of O_TRUNG.entries()) objs.push({ oAp, img: oImg, sx: 0, sy: 0, sw: oImg.width, sh: oImg.height, x: mid + tx * TILE, y: mid + ty * TILE, w: 100, h: 100 * oImg.height / oImg.width, shadow: 0.2 });
      for (const [i, [tx, ty]] of O_TRUNG.entries()) TRAM_CHE.push({ npc: 'ap', i, x: mid + tx * TILE, y: mid + ty * TILE, h: 100 * oImg.height / oImg.width });
      for (const t of TRAM_CHE) if (t.npc === 'Bàn mài') objs.push({ img: maiImg, sx: 0, sy: 0, sw: maiImg.width, sh: maiImg.height, x: t.x, y: t.y, w: MAI_W, h: MAI_H, shadow: 0.35 });
      for (const t of TRAM_CHE) if (t.npc === 'Dược sư') {        // vạc thuốc: lửa dưới đáy + khói miệng vạc, chỉ khi đang chế (t.chay)
        objs.push({ img: vacImg, sx: 0, sy: 0, sw: vacImg.width, sh: vacImg.height, x: t.x, y: t.y, w: VAC_W, h: VAC_H, shadow: 0.35 });
        const n0 = fxObjs.length;
        addFire(t.x, t.y - VAC_H * 0.11, 0.18, t.y + 1); addSmoke(t.x, t.y - VAC_H * 0.5, 0.35, 120, 2.8);
        for (let q = n0; q < fxObjs.length; q++) { fxObjs[q].fx.lo = t; objs.push(fxObjs[q]); }   // fxObjs đã nhập objs ở trên nên phải nhập thêm
      }
      THUCUOI.datAnh({ may: [gm0, gm1, gm2], cau: [gc0, gc1, gc2] });
      function taoIconTram(im, rc, giuMau) {   // giuMau = ảnh có alpha thật (không có viền hồng) nên không xóa màu; icon nút tương tác: cắt khít vật (bỏ viền trong suốt + viền hồng của nền tách), đặt giữa nền đá sáng, vật chiếm ~84% đường kính
        const S = 160, sx = rc ? rc[0] : 0, sy = rc ? rc[1] : 0, sw = rc ? rc[2] : im.width, sh = rc ? rc[3] : im.height;
        const t = document.createElement('canvas'); t.width = sw; t.height = sh; const tc = t.getContext('2d', { willReadFrequently: true });
        tc.drawImage(im, sx, sy, sw, sh, 0, 0, sw, sh);
        let x0 = 0, y0 = 0, x1 = sw - 1, y1 = sh - 1;
        try {
          const d = tc.getImageData(0, 0, sw, sh), q = d.data; x0 = sw; y0 = sh; x1 = -1; y1 = -1;
          for (let i = 0; i < q.length; i += 4) {
            if (!giuMau && q[i + 3] > 0 && q[i] > 100 && q[i + 2] > 100 && Math.abs(q[i] - q[i + 2]) < 70 && q[i + 1] < Math.min(q[i], q[i + 2]) * 0.65) q[i + 3] = 0;   // viền hồng
            if (q[i + 3] > 40) { const n = i >> 2, x = n % sw, y = (n / sw) | 0; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
          }
          tc.putImageData(d, 0, 0);
          if (x1 < x0) { x0 = 0; y0 = 0; x1 = sw - 1; y1 = sh - 1; }
        } catch (e) { x0 = 0; y0 = 0; x1 = sw - 1; y1 = sh - 1; }
        const bw = x1 - x0 + 1, bh = y1 - y0 + 1, k = S * 0.84 / Math.max(bw, bh);
        const o = document.createElement('canvas'); o.width = o.height = S; const c = o.getContext('2d');
        const g = c.createRadialGradient(S / 2, S * 0.42, S * 0.05, S / 2, S / 2, S * 0.72); g.addColorStop(0, '#a58f6c'); g.addColorStop(1, '#4e3d2a');
        c.fillStyle = g; c.fillRect(0, 0, S, S);
        c.fillStyle = 'rgba(0,0,0,0.28)'; c.beginPath(); c.ellipse(S / 2, S / 2 + bh * k / 2 - 2, bw * k * 0.42, S * 0.045, 0, 0, Math.PI * 2); c.fill();   // bóng dưới chân vật
        c.imageSmoothingEnabled = false;
        c.drawImage(t, x0, y0, bw, bh, (S - bw * k) / 2, (S - bh * k) / 2, bw * k, bh * k);
        return o;
      }
      ICON_TRAM = { 'Thợ rèn': taoIconTram(v2, R2.lo1), 'Bàn mài': taoIconTram(maiImg, null, true), 'Đầu bếp': taoIconTram(npcVatImg, [R14.bep[0], R14.bep[1], 265, R14.bep[3]]), 'Dược sư': taoIconTram(vacImg, null, true), 'Thợ may': taoIconTram(npcVatImg, [R14.det[0], R14.det[1], 255, R14.det[3]]), ap: taoIconTram(oImg, null, true), 'Máy gacha': [gm0, gm1, gm2].map(m => taoIconTram(m, null, true)), uong: taoIconTram(v2, R2.gieng) };   // bếp = nồi + giàn treo, dệt = khung dệt (bỏ phần thừa bên phải)
      for (const t of TRAM_CHE) if (t.npc === 'Máy gacha') { const im = [gm0, gm1, gm2][t.i]; objs.push({ img: im, sx: 0, sy: 0, sw: im.width, sh: im.height, x: t.x, y: t.y, w: MAY_H * im.width / im.height, h: MAY_H, shadow: 0.4, may: t.i }); }
      CHETAO.datTram(TRAM_CHE);
      objs.sort((a, b) => (a.z !== undefined ? a.z : a.y) - (b.z !== undefined ? b.z : b.y));
      const do_ = (ph, c) => { ph.width = c.width; ph.height = c.height; ph.getContext('2d').drawImage(c, 0, 0); delete ph.chua; };
      const VUNG_XA = [
        { ten: 'rung-ram', vat: 'vat', dau: 4, nen: a => [groundTex(a, 0, MUTE.rung), groundTex(a, 1, MUTE.rungDat), groundTex(a, 2, MUTE.rungDa), groundTex(a, 2, MUTE.rungDat, 1, 2)],
          tim: () => tim([R4.hoaTim]), timTD: () => [], vfx: a => buildRj(a) },
        { ten: 'dam-lay', vat: 'vat', dau: 8, nen: a => [groundTex(a, 0, MUTE.dam), groundTex(a, 1, MUTE.damNuoc, 1, 1), groundTex(a, 2, MUTE.doc, 1, 0), groundTex(a, 2, MUTE.doc, 1, 1)],
          tim: () => [...tim([R6.namTim, R6.hoaTim, R6.hoPhuy]), ...tim([R6.senTo, R6.senNho, R6.sen2], 2)], timTD: () => tim([R7.tedan]), vfx: a => { const ph = svSheet; buildSv(a); do_(ph, svSheet); svSheet = ph; } },
        { ten: 'sa-mac', vat: 'vat', dau: 12, nen: a => [groundTex(a, 0, MUTE.sa, 1, 0, [0.30, 0.18, 0.82, 0.66]), groundTex(a, 1, MUTE.saNut, 1, 1, [0.12, 0.22, 0.62, 0.80]), groundTex(a, 2, MUTE.saDa, 1, 1, [0.30, 0.55, 0.90, 1.0]), groundTex(a, 2, MUTE.saNuoc, 1, 0, [0.78, 0.21, 0.98, 0.43])],
          tim: () => tim([R8.xr1, R8.xr2, R8.xr3, R8.xrTron, R8.xrNhom, R8.xrNhom2, R8.xrGai, R8.lePhai, R8.hoaHong]), timTD: () => [], vfx: a => { const ph = dsSheet; buildDs(a); do_(ph, dsSheet); dsSheet = ph; } },
        { ten: 'nui-tuyet', vat: 'vat-gon', dau: 16, nen: a => [groundTex(a, 0, MUTE.tuyet, 1, 2, [0.24, 0.42, 0.62, 0.78]), groundTex(a, 1, MUTE.tuyetDa, 1, 2, [0.45, 0.28, 0.89, 0.62]), groundTex(a, 2, MUTE.bang, 1, 2, [0.32, 0.0, 0.94, 0.55])],
          tim: () => [], timTD: () => [], vfx: a => { const ph = snSheet; buildSn(a); do_(ph, snSheet); snSheet = ph; } },
        { ten: 'nui-lua', vat: 'vat-gon', dau: 19, nen: a => [groundTex(a, 0, MUTE.lavaDat, 1, 0, [0.22, 0.25, 0.78, 0.80]), groundTex(a, 1, MUTE.lavaDa, 1, 2, [0.22, 0.25, 0.78, 0.80]), groundTex(a, 2, MUTE.lavaNuoc, 1, 0, [0.54, 0.15, 0.94, 0.55])],
          tim: () => tim(Object.values(R12)), timTD: () => [], vfx: a => { const ph = lvSheet; buildLv(a); do_(ph, lvSheet); lvSheet = ph; } },
      ];
      const nhip = () => new Promise(r => setTimeout(r, 40));                  // nhường máy vẽ vài khung giữa 2 ảnh
      async function napVung(k) {
        const z = VUNG_XA[k]; z.st = 1;
        try {
          const [nenA, vatA, tdA, vfxA] = await Promise.all(['nen', z.vat, 'tedan', 'vfx'].map(t => loadImg('map/' + z.ten + '/' + t + '.webp')));
          await nhip(); z.nen(nenA).forEach((t, i) => { tex[z.dau + i] = t; }); cells = buildCells(tex);
          await nhip(); do_(sheets[4 + k * 2], keyOut(vatA, MUTE.vat, false, z.tim()));
          await nhip(); do_(sheets[5 + k * 2], keyOut(tdA, MUTE.vat, false, z.timTD()));
          await nhip(); z.vfx(vfxA);
          z.st = 2;
        } catch (err) { console.error(err); setTimeout(() => { z.st = 0; }, 3000); }   // rớt mạng: thử lại
      }
      // tới cách mép vùng 35 ô thì nạp (tính theo camera nên dịch chuyển / Biến Về cũng đúng); mỗi lúc 1 vùng
      napVungGan = () => {
        const d = Math.hypot(cam.x - mid, cam.y - mid) / TILE, can = [];
        for (let k = 0; k < 5; k++) if (d > [89, 159, 229, 299, 369][k] - 35 && d < [89, 159, 229, 299, 369][k] + 105) can.push(k);
        dangTaiVung = can.some(k => VUNG_XA[k].st !== 2 && d > [89, 159, 229, 299, 369][k] - 8);
        if (!VUNG_XA.some(z => z.st === 1)) { const k = can.find(k => !VUNG_XA[k].st); if (k !== undefined) napVung(k); }
      };
      NHAT.dung(objs, { R3, R4, R6, R8, R10, R12, R17 }, { R3: sheets[3], R4: sheets[4], R6: sheets[6], R8: sheets[8], R10: sheets[10], R12: sheets[12], R17: sheets[17] }, SOL, veHuy); solGrid = null;   // nhặt bằng tay (nhat.js)
      DOIKHAT.datGieng(objs.filter(o => [[sheets[2], R2.gieng], [sheets[3], R3.gieng]].some(([im, r]) => o.img === im && o.sx === r[0] - 1 && o.sy === r[1] - 1)));   // giếng: chỗ uống nước
      clampCam();
      if (location.search.includes('bake')) window.__g = { mounts: MOUNTS, bakeMount };   // chỉ cho tools/bake_thu_cuoi.py
      requestAnimationFrame(loop);                              // chạy sẵn phía sau màn hình chờ
      requestAnimationFrame(() => requestAnimationFrame(() => CHO.san(() => spawnAura(pl.x, pl.y))));
    })
    .catch(err => { console.error(err); document.body.insertAdjacentHTML('beforeend', '<p style="color:#e6dcc3;background:#1e221e;z-index:20;position:fixed;top:8px;left:8px;font:14px Tiny5, sans-serif">' + err.message + '</p>'); });
})();
