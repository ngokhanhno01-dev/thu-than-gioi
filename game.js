(() => {
  'use strict';

  // ===== Cấu hình =====
  const TILE = 64, COLS = 104, WORLD = TILE * COLS;  // map 104x104 ô, mỗi ô 64 px thế giới
  const HALF = 38;                 // tường bao cách tâm 38 ô => quảng trường trong tường rộng 76x76 ô (~4864 px)
  const GATE = 2.5;                // nửa bề ngang cửa (ô); đường đi qua cửa rộng ~5 ô
  const CORE = 19;                 // nửa cạnh lõi đá lát ở giữa (ô)
  const ZOOM_MIN = 0.5, ZOOM_MAX = 1.5, ZOOM_START = ZOOM_MIN; // vào game là góc nhìn xa nhất (người dùng chọn)
  const ASSET = './assets/';
  // (độ bão hòa, độ sáng) giữ lại sau khi hạ màu: 1 = nguyên bản. Tone dịu, không chói.
  const MUTE = { da: [0.80, 0.95], dat: [0.68, 0.92], co: [0.60, 0.90], diemNhan: [0.82, 0.96], vat: [0.82, 0.96] };
  const SEAM_F = 0.35;             // độ rộng vùng làm ô nền liền mạch
  const TEX = 256, CELL = 128;     // ô nền nguồn 256 px phủ 2x2 ô map; mỗi ô map lấy 128 px nguồn
  const EDGE_SOFT = 0.34;          // độ mềm mép pha trộn (đơn vị trọng số 0..1)
  const EDGE_NOISE = 0.32;         // độ gợn của mép
  const CENTER_W = 12 * TILE;      // bề ngang điểm nhấn trung tâm
  const GRASS = 0, DIRT = 1, STONE = 2; // số lớn hơn thì "lấn" sang ô số nhỏ khi pha trộn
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
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
  }

  // ===== Nạp ảnh =====
  const loadImg = name => new Promise((ok, no) => {
    const im = new Image();
    im.onload = () => ok(im);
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
  const V = COLS + 1;
  const map = new Uint8Array(V * V);
  // Sân đá (lát đá) phụ: [tâm x, tâm y, nửa rộng, nửa cao] tính bằng ô so với tâm map.
  const YARDS = [[20, -20, 12, 11], [-20, -20, 12, 11], [20, 20, 12, 11]];
  (function buildMap() {
    const cx = COLS / 2, cy = COLS / 2;
    for (let r = 0; r < V; r++) {
      for (let c = 0; c < V; c++) {
        const dx = c - cx, dy = r - cy, ax = Math.abs(dx), ay = Math.abs(dy), m = Math.max(ax, ay);
        const wob = (vnoise(c * 0.35, r * 0.35) - 0.5) * 0.3 + (vnoise(c * 0.9 + 40, r * 0.9) - 0.5) * 0.1;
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
        // 2 trục đường (qua 4 cửa): đá lát trong tường, đất ngoài tường
        if (ax <= 2 || ay <= 2) t = inside ? STONE : DIRT;
        else if ((ax === 3 || ay === 3) && t === GRASS) t = DIRT;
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
  function groundTex(img, row, mute) {
    const cw = img.width / 4, ch = img.height / 3;
    const c = document.createElement('canvas'); c.width = c.height = TEX;
    const g = c.getContext('2d', { willReadFrequently: true });
    g.imageSmoothingQuality = 'high';
    const y0 = Math.round(row * ch) + 3, y1 = Math.round((row + 1) * ch) - 3;
    g.drawImage(img, 3, y0, Math.round(cw) - 6, y1 - y0, 0, 0, TEX, TEX);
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
  function keyOut(img, mute, crop = true) {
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
      if (near[i] < 0.99 && al[i] > 0) { const cap = gg + 18; if (r > cap) r = cap; if (b > cap) b = cap; } // khử viền hồng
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
    for (let r = 0; r < COLS; r++) {
      for (let c = 0; c < COLS; c++) {
        const tl = map[r * V + c], tr = map[r * V + c + 1], bl = map[(r + 1) * V + c], br = map[(r + 1) * V + c + 1];
        if (tl === tr && tl === bl && tl === br) { cells[r * COLS + c] = plainCell(tl, c & 1, r & 1); continue; }
        const key = tl + '' + tr + bl + br + '|' + (c & 3) + (r & 3);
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
        cells[r * COLS + c] = cv;
      }
    }
    return cells;
  }

  // ===== Vật trang trí rời =====
  // Khung cắt [x, y, rộng, cao] (px ảnh gốc) của từng vật trong 2 tấm ảnh; đo bằng tách vùng liền nhau.
  const R1 = { // vat-quang-truong.png
    quan: [29, 40, 486, 437], bang: [568, 105, 388, 348], thung: [1014, 249, 280, 187], hop: [1333, 258, 168, 190],
    ghe1: [520, 557, 348, 128], lua: [69, 618, 376, 247], duoc1: [1073, 536, 129, 361], duoc2: [1345, 536, 125, 361],
    ghe2: [553, 769, 365, 130]
  };
  const R2 = { // vat-quang-truong-2.png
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

  // ----- Bố cục thế giới: toạ độ tính bằng Ô so với tâm map (x sang phải, y xuống), y = chân vật -----
  const D = [];                                   // [sheet, khung, x px, y px, tỉ lệ, bóng(tùy chọn)]
  const place = [];                               // vòng chiếm chỗ [x, y, r] để rải vật nhỏ không đè lên nhau
  const mid = WORLD / 2;
  const put = (sh, r, tx, ty, sc, shadow) => {
    const x = mid + tx * TILE, y = mid + ty * TILE;
    D.push([sh, r, x, y, sc, shadow]);
    place.push([x, y - r[3] * sc * 0.25, r[2] * sc * 0.45]);
  };
  const putNoBlock = (sh, r, tx, ty, sc, shadow) => D.push([sh, r, mid + tx * TILE, mid + ty * TILE, sc, shadow]);
  const NOSHADOW = 0;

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
      put(2, R2.coCo, ox - px, oy - py, 0.6); put(2, R2.coCo, ox + px, oy + py, 0.6);
      put(2, R2.totem, ox - px * 1.7, oy - py * 1.7 + 1, 0.6); put(2, R2.bien, ox + px * 1.7, oy + py * 1.7 + 1, 0.55);
    }
  })();

  // Đường chính: đuốc 2 bên, cứ ~7 ô một cặp, từ lõi tới cổng
  (function roadLamps() {
    for (let d = 10; d < HALF - 4; d += 7) for (const s of [-1, 1]) {
      const R = s < 0 ? R1.duoc1 : R1.duoc2;
      put(1, R, s * 3.3, -d, 0.32); put(1, R, s * 3.3, d, 0.32);
      put(1, R, -d, s * 3.3, 0.32); put(1, R, d, s * 3.3, 0.32);
    }
  })();

  // Trung tâm: điểm nhấn ở giữa + đuốc, cờ, đầu sừng, bục đá quanh lõi
  (function core() {
    for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      put(2, R2.totem, sx * 13, sy * 11, 0.7); put(2, R2.coCo, sx * 9.5, sy * 4.5, 0.55);
      put(1, R1.lua, sx * 16, sy * 15, 0.3); put(2, R2.bucDa, sx * 8.5, sy * 9, 0.7, NOSHADOW);
      put(2, R2.vongDa, sx * 14.5, sy * 6, 0.75, NOSHADOW);
    }
    for (const s of [-1, 1]) { put(1, R1.duoc1, s * 4.8, 4.4, 0.34); put(1, R1.duoc2, s * 3.6, 4.4, 0.34); } // cầu thang nam
  })();

  // Khu chợ (Đông Bắc): hàng quán, thùng, bình, xe cỏ
  (function market() {
    const stall = (x, y) => {
      put(1, R1.quan, x, y, 0.45);
      put(1, R1.thung, x - 3.4, y + 0.9, 0.28); put(1, R1.hop, x + 3.3, y + 1.0, 0.28);
      put(2, R2.thungBinh, x - 4.6, y + 1.2, 0.55); put(2, R2.binh, x + 4.5, y + 0.7, 0.5);
    };
    for (const x of [12, 20.5, 29]) stall(x, -29);
    for (const x of [14, 26]) stall(x, -22);
    stall(11, -15); stall(31, -14);
    put(2, R2.xeCo, 19, -14.5, 0.55); put(2, R2.xeGo, 23.5, -14, 0.55); put(2, R2.co, 28, -17.5, 0.55);
    put(2, R2.hop1, 17, -18, 0.55); put(2, R2.hop2, 18.4, -17.6, 0.55); put(2, R2.hop1, 30.5, -25.6, 0.55);
    put(1, R1.bang, 22, -8.5, 0.34);
  })();

  // Khu lò rèn (Tây Bắc)
  (function forge() {
    put(2, R2.lo1, -28, -29.5, 0.8); put(2, R2.lo2, -20, -29.5, 0.8); put(2, R2.lo1, -12, -29, 0.75);
    put(2, R2.ren1, -26, -21, 0.85); put(2, R2.ren2, -15, -21, 0.85);
    put(2, R2.thungBinh, -31, -23.5, 0.6); put(2, R2.hop1, -9.5, -17, 0.6); put(2, R2.hop2, -10.8, -16.7, 0.6);
    put(2, R2.xeGo, -22, -13.5, 0.6); put(2, R2.chong, -28, -12, 0.7); put(2, R2.daDong, -17, -12.5, 0.6);
    put(2, R2.da1, -32, -17, 0.55); put(2, R2.rao2, -13, -10.5, 0.65, NOSHADOW);
  })();

  // Khu dân cư (Tây Nam): nhà, lều, hang quanh đống lửa chung
  (function homes() {
    put(2, R2.nha, -29, 13, 0.85); put(2, R2.nha, -20.5, 11.5, 0.85); put(2, R2.nha, -12, 13.5, 0.85);
    put(2, R2.hang, -30, 33, 0.75); put(2, R2.nha, -10, 33, 0.85); put(2, R2.hang, -20, 34, 0.75);
    put(2, R2.leu, -27, 22.5, 0.8); put(2, R2.leu, -13, 22.5, 0.8); put(2, R2.leu, -27, 29, 0.75); put(2, R2.leu, -13, 29, 0.75);
    put(1, R1.lua, -20, 24, 0.3); put(1, R1.ghe2, -20, 22.2, 0.26); put(1, R1.ghe1, -20, 26.2, 0.26);
    put(2, R2.co, -23.5, 16, 0.55); put(2, R2.xeCo, -16.5, 17, 0.55); put(2, R2.thungBinh, -32, 16.5, 0.55);
    put(2, R2.binh, -9, 20, 0.5); put(2, R2.hop1, -10.5, 28, 0.55); put(2, R2.co, -31, 27, 0.5);
    put(2, R2.rao1, -23, 18.5, 0.6, NOSHADOW);
  })();

  // Khu công cộng (Đông Nam): giếng, giá treo, bảng tin, bục đá, bia, đồ da
  (function commons() {
    put(2, R2.gieng, 12, 12.5, 0.8); put(2, R2.giaTreo, 20, 11.5, 0.65); put(2, R2.giaDa, 27, 12.5, 0.65); put(2, R2.giaDa, 30.5, 13, 0.65);
    put(1, R1.bang, 11, 21, 0.38); put(2, R2.bia, 31, 22, 0.9); put(2, R2.totem, 24, 24, 0.7);
    put(2, R2.vongDa, 19, 23, 0.95, NOSHADOW); put(2, R2.bacDa, 20, 32, 0.9, NOSHADOW);
    put(2, R2.xeCo, 14, 27, 0.6); put(2, R2.thungBinh, 28.5, 30, 0.6); put(2, R2.hop1, 16, 29, 0.55);
    put(2, R2.hop2, 17.3, 29.3, 0.55); put(2, R2.coCo, 9.5, 31, 0.6); put(2, R2.coCo, 33, 31, 0.6);
    put(1, R1.lua, 25, 29, 0.3); put(1, R1.ghe2, 25, 27.2, 0.26); put(1, R1.ghe1, 25, 31.2, 0.26);
  })();

  // ===== NPC đứng yên (npc-dan-lang.png: lấy cột trái, mỗi người 1 khung) =====
  // [tên, vai trò, khung cắt [x,y,rộng,cao], toạ độ ô (chân), tỉ lệ, vị trí bụng (0..1 tính từ đỉnh), màu dấu "!" nhiệm vụ]
  const NPCS = [
    // Trưởng làng: đứng trước bảng tin khu công cộng (nhiệm vụ chính)
    { name: 'Trưởng làng', role: 'Nhiệm vụ chính', r: [141, 32, 267, 334], tx: 11.8, ty: 22.6, sc: 0.36, belly: 0.74, ph: 0.0, mark: '#e3b73c' },
    // Thợ rèn: đứng trước đe/lò rèn khu lò rèn
    { name: 'Thợ rèn', role: '', r: [119, 395, 297, 351], tx: -15.0, ty: -20.4, sc: 0.36, belly: 0.70, ph: 1.3, mark: null },
    // Thương nhân: đứng trước quầy sạp khu chợ
    { name: 'Thương nhân', role: '', r: [158, 780, 234, 342], tx: 26.0, ty: -21.3, sc: 0.36, belly: 0.66, ph: 2.1, mark: null },
    // Ly Ly: đứng cạnh giếng khu công cộng (nhiệm vụ hằng ngày)
    { name: 'Ly Ly', role: 'Nhiệm vụ hằng ngày', r: [178, 1139, 209, 363], tx: 13.6, ty: 14.2, sc: 0.36, belly: 0.74, ph: 3.4, mark: '#5db4e6' }
  ];
  for (const n of NPCS) place.push([mid + n.tx * TILE, mid + n.ty * TILE - 20, n.r[2] * n.sc * 0.4]); // giữ chỗ, vật nhỏ không rải đè
  const BREATH_AMP = 0.03, BREATH_T = 3.4;        // nhịp thở: phần từ bụng lên nở/co ~3%, chu kỳ 3,4 giây

  const PLACED = place.slice();                                    // vật lớn + NPC (để làm vật cản cho nhân vật)

  // Rải vật nhỏ ngẫu nhiên (cố định theo hạt giống) trong chỗ trống: bụi, đá, gốc cây, xương, bình, cỏ khô
  (function scatter() {
    const props = [[R2.bui1, 0.7], [R2.bui2, 0.75], [R2.bui3, 0.7], [R2.bui4, 0.7], [R2.da1, 0.55], [R2.da2, 0.55], [R2.da3, 0.55],
                   [R2.goc, 0.6], [R2.xuong, 0.55], [R2.daDong, 0.55], [R2.bui1, 0.85], [R2.bui3, 0.85]];
    const inner = [[R2.binh, 0.5], [R2.hop1, 0.5], [R2.co, 0.5], [R2.da3, 0.5], [R2.bui2, 0.6], [R2.goc, 0.55], [R2.thungBinh, 0.5]];
    const R = k => hash(k, 91), free = (x, y, r) => place.every(p => Math.hypot(p[0] - x, p[1] - y) > p[2] + r);
    const lim = COLS / 2 - 2;
    let n = 0;
    for (let i = 0; i < 4000 && n < 520; i++) {
      const tx = (R(i * 3) * 2 - 1) * lim, ty = (R(i * 3 + 1) * 2 - 1) * lim, ax = Math.abs(tx), ay = Math.abs(ty), m = Math.max(ax, ay);
      if (ax < 4.5 || ay < 4.5) continue;                       // chừa đường chính
      if (Math.abs(m - HALF) < 3.2) continue;                   // chừa chân tường
      const inside = m < HALF;
      if (inside && Math.max(ax, ay) < 14) continue;            // chừa quanh trung tâm
      const list = inside ? inner : props, [r, sc] = list[Math.floor(R(i * 3 + 2) * list.length)];
      const x = mid + tx * TILE, y = mid + ty * TILE;
      if (!free(x, y, r[2] * sc * 0.45)) continue;
      D.push([2, r, x, y, sc]); place.push([x, y - r[3] * sc * 0.25, r[2] * sc * 0.45]); n++;
    }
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
  const setStick = p => {
    let vx = p.x - stick.bx, vy = p.y - stick.by; const l = Math.hypot(vx, vy);
    if (l > stick.R) { stick.bx += vx / l * (l - stick.R); stick.by += vy / l * (l - stick.R); vx = p.x - stick.bx; vy = p.y - stick.by; } // cần "kéo theo" ngón
    const m = Math.min(1, Math.hypot(vx, vy) / stick.R);
    const L = Math.hypot(vx, vy) || 1; stick.dx = vx / L * (m < 0.15 ? 0 : m); stick.dy = vy / L * (m < 0.15 ? 0 : m);
  };
  canvas.addEventListener('pointerdown', e => {
    e.preventDefault(); canvas.setPointerCapture(e.pointerId);
    const p = toLocal(e);
    if (btnDown(e.pointerId, p)) return;                     // chạm nút Đánh/Lăn/Đỡ
    if (stick.id === null && p.x < W * 0.5) { stick.id = e.pointerId; stick.bx = p.x; stick.by = p.y; stick.dx = stick.dy = 0; return; }
    ptrs.set(e.pointerId, p);
    if (ptrs.size === 2) pinch = { ...dist2(), z: cam.zoom };
  });
  canvas.addEventListener('pointermove', e => {
    const p = toLocal(e);
    if (e.pointerId === stick.id) { setStick(p); return; }
    if (!ptrs.has(e.pointerId)) return;
    ptrs.set(e.pointerId, p);
    if (ptrs.size === 2 && pinch) { const n = dist2(); zoomAt(pinch.z * n.d / pinch.d, n.x, n.y); }
  });
  const up = e => { btnHeld.delete(e.pointerId); if (e.pointerId === stick.id) { stick.id = null; stick.dx = stick.dy = 0; } ptrs.delete(e.pointerId); pinch = null; };
  canvas.addEventListener('pointerup', up);
  canvas.addEventListener('pointercancel', up);
  canvas.addEventListener('wheel', e => {
    e.preventDefault(); const p = toLocal(e);
    zoomAt(cam.zoom * Math.exp(-e.deltaY * 0.001), p.x, p.y);
  }, { passive: false });
  canvas.addEventListener('contextmenu', e => e.preventDefault());
  document.addEventListener('touchmove', e => e.preventDefault(), { passive: false });
  const keys = new Set();
  addEventListener('keydown', e => keys.add(e.key.toLowerCase()));
  addEventListener('keyup', e => keys.delete(e.key.toLowerCase()));
  addEventListener('blur', () => keys.clear());

  // ===== Nhân vật (Bước C2): thân chibi góc cao nam/nữ theo lưới khung chung (assets/nhan-vat/than-nam.png, than-nu.png, tạo bởi tools/tao_than.py) =====
  // Lưới 8 cột x 21 hàng, ô 128x144. 21 hàng = 3 hướng (0 xuống, 1 chéo 3/4 quay mặt PHẢI - quay trái = lật gương, 2 lên) x 7 hành động. Neo: giữa thân x = 64, đáy chân y = 140.
  // Người đứng cao 104 px trong ô => ở tỉ lệ 0,5 cao 52 px thế giới. Nút Thân (phím U) đổi nam/nữ, nút Cỡ (phím I) đổi cỡ.
  const PL_SPEED = 200, PL_R = 10;                            // tốc độ (px thế giới/giây), bán kính chân để va chạm
  const PL_BODY_R = 16;                                       // bán kính vệt chém
  const SHEET = { cw: 128, ch: 144, ax: 64, ay: 140 }, DIR_ROWS = 7;   // DIR_ROWS = số hàng mỗi hướng
  const BODY_KEYS = ['nam', 'nu'];
  // Hành động đã có khung VẼ THẬT trong sheet (cập nhật khi thêm nhóm khung ở C2). Chưa có thì sheet dùng khung đứng tạm và game thêm hiệu ứng tạm.
  const REAL = { nam: ['idle', 'run', 'atk', 'guard', 'hurt', 'death', 'roll'], nu: ['idle', 'run', 'atk', 'guard', 'hurt', 'death', 'roll'] };
  // [hàng trong lưới, số khung, khung/giây, lặp]; atk dùng chung cho atk1 và atk2
  const ANIM = { idle: [0, 2, 2, 1], run: [1, 8, 14, 1], atk: [2, 3, 3 / 0.31, 0], guard: [3, 2, 12, 0], hurt: [4, 2, 2 / 0.3, 0], death: [5, 3, 6, 0], roll: [6, 4, 4 / 0.34, 0] };
  const BODY_NAMES = ['Nam', 'Nữ'], SIZES = [0.4, 0.5, 0.6];  // tỉ lệ vẽ: 0,5 => thân cao 52 px thế giới
  // Giáp: mỗi giáp là 1 sheet cùng lưới (than-<nam|nu>-<ten>.png, tạo bởi tools/tao_than.py từ goc-giap-<ten>-<nam|nu>.png). Thêm giáp mới = thêm tên vào ARMORS và nạp 2 sheet (xem ARMOR_LOAD ở cuối file); KHÔNG sửa gì khác.
  const ARMORS = [null, 'da'], ARMOR_NAMES = ['Áo gốc', 'Giáp da'];            // null = thân gốc (áo da thô sơ)
  let bodyI = 0, sizeI = 1, armorI = 0;
  const bodySprites = [];                                     // bodySprites[bodyI][armorI]
  try { bodyI = parseInt(localStorage.getItem('than') || '0', 10) % 2; sizeI = Math.min(2, Math.max(0, parseInt(localStorage.getItem('co') || '1', 10))); armorI = Math.max(0, parseInt(localStorage.getItem('giap') || '0', 10)) % ARMORS.length; } catch (e) {}
  const saveLook = () => { try { localStorage.setItem('than', bodyI); localStorage.setItem('co', sizeI); localStorage.setItem('giap', armorI); } catch (e) {} };
  const nextBody = () => { bodyI = (bodyI + 1) % 2; saveLook(); };
  const nextSize = () => { sizeI = (sizeI + 1) % SIZES.length; saveLook(); };
  const nextArmor = () => { armorI = (armorI + 1) % ARMORS.length; saveLook(); };
  addEventListener('keydown', e => { if (e.repeat) return; const k = e.key.toLowerCase(); if (k === 'u') nextBody(); else if (k === 'i') nextSize(); else if (k === 'o') nextArmor(); });
  function muteImg(img, m) {                                  // hạ màu cho dịu, giữ nguyên độ trong suốt
    const c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
    const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0);
    const id = g.getImageData(0, 0, c.width, c.height), p = id.data;
    for (let i = 0; i < p.length; i += 4) {
      const r = p[i], gg = p[i + 1], b = p[i + 2], l = 0.299 * r + 0.587 * gg + 0.114 * b;
      p[i] = (l + (r - l) * m[0]) * m[1]; p[i + 1] = (l + (gg - l) * m[0]) * m[1]; p[i + 2] = (l + (b - l) * m[0]) * m[1];
    }
    g.putImageData(id, 0, 0); return c;
  }
  const ATK_T = 0.31, HURT_T = 0.3;                           // thời gian mỗi đòn đánh, thời gian bị thương
  const RUN_STEP_PX = 7;                                      // CHẠY NƯỚC RÚT: mỗi khung hình ứng với 7 px thế giới đã đi => 8 khung = 56 px/vòng, mỗi bước 28 px (~nửa thân người), chân luôn khớp quãng đường nên không bị lướt. Nhỏ hơn = bước ngắn, nhanh hơn
  const FOOT_FRAMES = 4;                                      // chạy 8 khung = 2 lần chạm đất (khung 1 và 5) để tung bụi
  const ATK_LUNGE = 90;                                       // lao tới khi đánh (px/giây, ở khoảng 15%-60% đòn)
  const GUARD_SLOW = 0.45;                                    // đang đỡ thì đi chậm còn 45%
  const ROLL_T = 0.34, ROLL_DIST = 250, ROLL_CD = 1.5, BUF_T = 0.4; // lăn: 0,34s, ~2,5 thân người, hồi 1,5s; lệnh bấm sớm được nhớ 0,4s
  const pl = { x: mid + 0 * TILE, y: mid + 11 * TILE, face: 1, t: 0, moving: false,
    act: null, at: 0,                                         // hành động hiện tại (atk1/atk2/roll/guard/hurt/death) và thời gian đã chạy
    buf: null, bufT: 0, dustT: 0, foot: -1, dir: 0, dist: 0, rollCd: 0, comboT: 0, lastAtk: null,  // lệnh nhớ, hồi chiêu lăn, cửa sổ nối đòn
    rx: 1, ry: 0, rback: false, ax: 1, ay: 0, invuln: false };
  const BLOCK = [];                                           // vòng chặn [x, y, r] lấy từ vật đã đặt (chưa gồm vật nhỏ rải ngẫu nhiên)
  const GATE_OPEN = GATE + 1.45 - 1.0;                        // nửa bề ngang chỗ qua được ở mỗi cửa (ô)
  function blocked(x, y) {
    if (x < 40 || y < 40 || x > WORLD - 40 || y > WORLD - 40) return true;
    const tx = (x - mid) / TILE, ty = (y - mid) / TILE, wt = 0.55;         // wt: nửa dày tường (ô)
    if (Math.abs(tx) < HALF + wt && Math.abs(ty) < HALF + wt) {
      if (Math.abs(Math.abs(ty) - HALF) < wt && Math.abs(tx) > GATE_OPEN) return true;  // tường Bắc/Nam
      if (Math.abs(Math.abs(tx) - HALF) < wt && Math.abs(ty) > GATE_OPEN) return true;  // tường Đông/Tây
    }
    // điểm nhấn trung tâm (bục tròn): elip nền của nó, tính từ ảnh (rộng 768, cao ~512, đáy neo ở tâm map + 250)
    { const dx = (x - (mid + 1)) / (320 + PL_R), dy = (y - (mid + 38)) / (175 + PL_R * 0.6); if (dx * dx + dy * dy < 1) return true; }
    for (const b of BLOCK) { const dx = x - b[0], dy = y - b[1], r = b[2] + PL_R; if (dx * dx + dy * dy < r * r) return true; }
    return false;
  }
  function tryMove(dx, dy) {                                  // đi từng đoạn ngắn (lăn nhanh không xuyên tường), thử từng trục để trượt dọc vật cản
    const n = Math.max(1, Math.ceil(Math.hypot(dx, dy) / 10)), sx = dx / n, sy = dy / n;
    for (let i = 0; i < n; i++) {
      if (!blocked(pl.x + sx, pl.y)) pl.x += sx;
      if (!blocked(pl.x, pl.y + sy)) pl.y += sy;
    }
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
  const btnHeld = new Map(), btnFlash = { atk: 0, roll: 0, guard: 0, hurt: 0, die: 0 };  // btnHeld: pointerId của ngón đang giữ nút Đỡ
  const guardHeld = () => btnHeld.size > 0 || keys.has('l');
  function setDir(vx, vy) {                                   // hướng nhìn: 0 xuống, 1 chéo 3/4 (đi ngang và chéo xuống), 2 lên; có vùng trễ để không giật ở ranh giới
    const ax = Math.abs(vx), ay = Math.abs(vy);
    if (ax + ay < 0.01) return;
    const t = Math.atan2(vy, ax) * 180 / Math.PI;             // -90 = thẳng lên, 0 = ngang, 90 = thẳng xuống
    const down = pl.dir === 0 ? 62 : 70, up = pl.dir === 2 ? -28 : -36;
    pl.dir = t > down ? 0 : t < up ? 2 : 1;
  }
  function startAct(name) {
    const inp = dirInput(); pl.act = name; pl.at = 0; pl.buf = null;
    if (name === 'roll') {                                    // lăn theo hướng cần; không đẩy cần thì lăn LÙI (giữ mặt, quay ngược chiều)
      if (inp.l > 0.2) { pl.rx = inp.vx / inp.l; pl.ry = inp.vy / inp.l; pl.rback = false; if (Math.abs(pl.rx) > 0.2) pl.face = pl.rx > 0 ? 1 : -1; setDir(pl.rx, pl.ry); }
      else { pl.rx = -pl.face; pl.ry = 0; pl.rback = true; }
      pl.rollCd = ROLL_CD;
      for (let i = -1; i <= 1; i++) puff(pl.x - pl.rx * 8, pl.y + 1 - pl.ry * 8 + i * 4, 38, 0.4, -pl.rx * 70 + i * pl.ry * 40, -pl.ry * 70 - i * pl.rx * 40);  // đạp đất lấy đà
    } else if (name === 'atk1' || name === 'atk2') {          // đánh theo hướng cần, không đẩy cần thì đánh theo hướng đang quay
      if (inp.l > 0.2) { pl.ax = inp.vx / inp.l; pl.ay = inp.vy / inp.l; if (Math.abs(pl.ax) > 0.2) pl.face = pl.ax > 0 ? 1 : -1; setDir(pl.ax, pl.ay); }
      else { pl.ax = pl.dir === 1 ? pl.face : 0; pl.ay = pl.dir === 0 ? 1 : pl.dir === 2 ? -1 : 0; }
      pl.lunge = inp.l > 0.2;                                   // đứng yên bấm đánh thì không trượt, chỉ lao khi đang đẩy cần
    }
  }
  function endAct() {
    const was = pl.act; pl.act = null; pl.at = 0;
    if (was === 'atk1' || was === 'atk2') { pl.lastAtk = was; pl.comboT = 0.3; }   // 0,3s để nối đòn 2
  }
  function pressAttack() {
    const a = pl.act;
    if (a === 'death' || a === 'hurt') return;
    if (a === 'roll' || a === 'atk1' || a === 'atk2') { pl.buf = 'atk'; pl.bufT = BUF_T; return; }   // đang bận: nhớ lệnh
    startAct(pl.comboT > 0 && pl.lastAtk === 'atk1' ? 'atk2' : 'atk1');
  }
  function pressRoll() {
    if (pl.act === 'death' || pl.act === 'hurt') return;
    if (pl.rollCd > 0) { if (pl.rollCd <= BUF_T) { pl.buf = 'roll'; pl.bufT = BUF_T; } return; }       // còn hồi: chỉ nhớ lệnh nếu sắp hết
    startAct('roll');                                         // lăn cắt được đòn đánh/đỡ
  }
  function hurtPlayer() { if (pl.act === 'death' || pl.invuln) return; pl.act = 'hurt'; pl.at = 0; pl.buf = null; }   // chưa có kẻ địch: thử bằng phím H
  addEventListener('keydown', e => {
    if (e.repeat) return;
    const k = e.key.toLowerCase();
    if (k === ' ') e.preventDefault();
    if (k === 'j' || k === ' ') pressAttack();
    else if (k === 'k' || k === 'shift') pressRoll();
    else if (k === 'h') hurtPlayer();
    else if (k === 'x') { pl.act = 'death'; pl.at = 0; pl.buf = null; }
    else if (k === 'r' && pl.act === 'death') { pl.act = null; pl.at = 0; }
  });

  // ===== Bụi chân (assets/bui-chay.png: 4 khung ngang, nền hồng) =====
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
  // --- Nút bấm bên phải (chạm); vị trí tính theo màn hình ---
  function btnLayout() {
    return { atk: { x: W - 98, y: H - 98, r: 52, t: 'Đánh' }, roll: { x: W - 205, y: H - 58, r: 34, t: 'Lăn' }, guard: { x: W - 62, y: H - 208, r: 34, t: 'Đỡ' }, body: { x: W - 48, y: 48, r: 26, t: BODY_NAMES[bodyI] }, size: { x: W - 48, y: 108, r: 26, t: 'Cỡ ' + SIZES[sizeI] }, armor: { x: W - 48, y: 168, r: 26, t: ARMOR_NAMES[armorI] },
      hurt: { x: W - 112, y: 48, r: 26, t: 'Thương' }, die: { x: W - 112, y: 108, r: 26, t: pl.act === 'death' ? 'Sống' : 'Chết' } };   // 2 nút thử bị thương / chết (bấm lại để hồi sinh)
  }
  function btnDown(id, p) {                                   // true nếu chạm trúng nút
    for (const [k, b] of Object.entries(btnLayout())) {
      if (Math.hypot(p.x - b.x, p.y - b.y) > b.r + 10) continue;
      btnFlash[k] = 0.12;
      if (k === 'atk') pressAttack(); else if (k === 'roll') pressRoll(); else if (k === 'body') nextBody(); else if (k === 'size') nextSize(); else if (k === 'armor') nextArmor(); else if (k === 'hurt') hurtPlayer(); else if (k === 'die') { if (pl.act === 'death') { pl.act = null; pl.at = 0; } else { pl.act = 'death'; pl.at = 0; pl.buf = null; } } else btnHeld.set(id, 1);
      return true;
    }
    return false;
  }
  function drawButtons() {
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    for (const [k, b] of Object.entries(btnLayout())) {
      const on = btnFlash[k] > 0 || (k === 'guard' && guardHeld());
      ctx.globalAlpha = on ? 0.8 : 0.45;
      ctx.fillStyle = 'rgba(20,18,12,0.55)'; ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2); ctx.fill();
      ctx.lineWidth = 2; ctx.strokeStyle = '#e8dfc4'; ctx.stroke();
      if (k === 'roll' && pl.rollCd > 0) {                    // vòng hồi chiêu
        ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.beginPath(); ctx.moveTo(b.x, b.y);
        ctx.arc(b.x, b.y, b.r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (pl.rollCd / ROLL_CD)); ctx.closePath(); ctx.fill();
      }
      ctx.fillStyle = '#e8dfc4'; ctx.font = 'bold ' + Math.round(b.r * 0.4) + 'px sans-serif'; ctx.fillText(b.t, b.x, b.y + 1);
    }
    ctx.globalAlpha = 0.9;
    ctx.globalAlpha = 1;
  }

  function updatePlayer(dt) {
    const inp = dirInput(), a = pl.act;
    pl.t += dt; pl.at += dt; pl.invuln = false;
    pl.rollCd = Math.max(0, pl.rollCd - dt); pl.comboT = Math.max(0, pl.comboT - dt); pl.bufT = Math.max(0, pl.bufT - dt);
    for (const k in btnFlash) btnFlash[k] = Math.max(0, btnFlash[k] - dt);
    pl.moving = false;
    if (a === 'roll') {
      const p = Math.min(1, pl.at / ROLL_T), v = ROLL_DIST / (ROLL_T * 0.7) * (1 - 0.6 * p);   // nhanh lúc đầu, chậm dần (tổng ~ROLL_DIST)
      const ox = pl.x, oy = pl.y;
      tryMove(pl.rx * v * dt, pl.ry * v * dt);
      pl.dustT -= dt;
      if (pl.dustT <= 0 && Math.hypot(pl.x - ox, pl.y - oy) > 0.5) { puff(pl.x - pl.rx * 14, pl.y + 1 - pl.ry * 14, 32, 0.36, -pl.rx * 30, -pl.ry * 30 - 8); pl.dustT = 0.07; }  // vệt bụi khi lăn
      pl.invuln = p > 0.2 && p < 0.8;                         // ~0,2s miễn sát thương giữa lúc lăn
      if (p >= 1) { endAct(); puff(pl.x + pl.rx * 6, pl.y + 2, 38, 0.38, pl.rx * 25, -6); }    // bật dậy
    } else if (a === 'atk1' || a === 'atk2') {
      const dur = ATK_T, p = pl.at / dur;
      if (pl.lunge && p > 0.15 && p < 0.6) tryMove(pl.ax * ATK_LUNGE * dt, pl.ay * ATK_LUNGE * dt);
      if (pl.at >= dur) endAct();
    } else if (a === 'hurt') {
      tryMove(-pl.face * 140 * Math.max(0, 1 - pl.at / 0.3) * dt, 0);
      if (pl.at >= HURT_T) endAct();
    } else if (a !== 'death') {
      if (guardHeld() && a !== 'guard') { pl.act = 'guard'; pl.at = 0; }
      else if (!guardHeld() && a === 'guard') { pl.act = null; pl.at = 0; }
      const wasMoving = pl.prevMoving; pl.moving = inp.l > 0.05; pl.prevMoving = pl.moving;
      if (pl.moving && !wasMoving) { pl.dist = 0; pl.foot = 0; }       // bắt đầu chạy: vào khung chạm đất số 1
      if (pl.moving) {
        const step = PL_SPEED * (pl.act === 'guard' ? GUARD_SLOW : 1) * dt;
        const ox = pl.x, oy = pl.y;
        tryMove(inp.vx * step, inp.vy * step);
        const went = Math.hypot(pl.x - ox, pl.y - oy);        // bị chặn thì không tung bụi
        pl.dist += went; setDir(inp.vx, inp.vy);
        if (went > step * 0.3 && pl.act !== 'guard') {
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
  function plAnim() {                                         // [tên hành động, khung đang hiển thị]
    const a = pl.act, name = !a ? (pl.moving ? 'run' : 'idle') : (a === 'atk1' || a === 'atk2') ? 'atk' : a, m = ANIM[name], n = m[1];
    if (name === 'roll') { const i = Math.min(n - 1, Math.floor(pl.at / ROLL_T * n)); return [name, pl.rback ? n - 1 - i : i]; }
    if (name === 'run') return [name, Math.floor(pl.dist / RUN_STEP_PX) % n];   // chân bước theo quãng đường đã đi (không theo thời gian) => không lướt
    const t = name === 'idle' ? pl.t : pl.at;
    return [name, m[3] ? Math.floor(t * m[2]) % n : Math.min(n - 1, Math.floor(t * m[2]))];
  }
  function drawPlayer() {
    const a = pl.act, spr = bodySprites[bodyI] && bodySprites[bodyI][armorI], S = SIZES[sizeI], dead = a === 'death';
    ctx.fillStyle = 'rgba(25,22,12,0.18)';
    ctx.beginPath(); ctx.ellipse(pl.x, pl.y - 2, (dead ? 27 : 18) * S / 0.5 * 0.8, 5, 0, 0, Math.PI * 2); ctx.fill();
    if (!spr) return;
    const [name, fi] = plAnim(), real = REAL[BODY_KEYS[bodyI]].includes(name), hh = SHEET.ch * S;
    ctx.save(); ctx.translate(pl.x, pl.y);
    if (pl.invuln) ctx.globalAlpha = 0.65;
    if (pl.face < 0 && pl.dir === 1) ctx.scale(-1, 1);       // lật gương chỉ cho hướng 3/4
    if (!real) {                                              // hiệu ứng tạm cho hành động chưa có khung vẽ thật
      if (name === 'run') ctx.translate(0, -Math.abs(Math.sin(pl.t * 14)) * 3);
      else if (name === 'roll') { const p = Math.min(1, pl.at / ROLL_T); ctx.translate(0, -hh * 0.35); ctx.rotate((pl.rback ? -1 : 1) * p * Math.PI * 2); ctx.translate(0, hh * 0.35); }
      else if (name === 'death') { ctx.translate(0, -hh * 0.1); ctx.rotate(Math.PI / 2); }
      else if (name === 'idle') ctx.scale(1, 1 + 0.02 * Math.sin(pl.t * 2 * Math.PI / BREATH_T));
    }
    ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(spr, fi * SHEET.cw, (pl.dir * DIR_ROWS + ANIM[name][0]) * SHEET.ch, SHEET.cw, SHEET.ch, -SHEET.ax * S, -SHEET.ay * S, SHEET.cw * S, SHEET.ch * S);
    ctx.restore();
    if (a === 'atk1' || a === 'atk2') {                         // vệt chém tạm theo hướng đánh (vũ khí thật làm ở C6)
      const p = Math.min(1, pl.at / ATK_T), ang = Math.atan2(pl.ay, pl.ax) + (a === 'atk1' ? -1 : 1) * (1.0 - 2.0 * p), cy = pl.y - hh * 0.3;
      ctx.strokeStyle = 'rgba(235,228,205,0.85)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(pl.x, cy, PL_BODY_R + 22, ang - 0.4, ang + 0.4); ctx.stroke();
    }
    if (a === 'guard') {                                      // vệt chắn trước mặt
      ctx.strokeStyle = 'rgba(205,215,220,0.8)'; ctx.lineWidth = 3;
      const gx = pl.dir === 1 ? pl.face * 20 : 0, gy = pl.dir === 0 ? 16 : pl.dir === 2 ? -20 : 0;     // vệt chắn trước mặt theo hướng nhìn
      const c = pl.dir === 1 ? (pl.face > 0 ? 0 : Math.PI) : pl.dir === 0 ? Math.PI / 2 : -Math.PI / 2;
      ctx.beginPath(); ctx.arc(pl.x + gx, pl.y - hh * 0.3 + gy, 16, c - 0.9, c + 0.9); ctx.stroke();
    }
  }

  // ===== Vẽ =====
  let cells = null;
  function drawGround(left, top, right, bottom) {
    const s = cam.zoom * dpr;
    const c0 = Math.max(0, Math.floor(left / TILE)), c1 = Math.min(COLS - 1, Math.floor(right / TILE));
    const r0 = Math.max(0, Math.floor(top / TILE)), r1 = Math.min(COLS - 1, Math.floor(bottom / TILE));
    const sx = c => Math.round((c * TILE - left) * s), sy = r => Math.round((r * TILE - top) * s);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.imageSmoothingEnabled = true;
    for (let r = r0; r <= r1; r++) {
      const y0 = sy(r), y1 = sy(r + 1);
      for (let c = c0; c <= c1; c++) {
        const x0 = sx(c);
        ctx.drawImage(cells[r * COLS + c], 0, 0, CELL, CELL, x0, y0, sx(c + 1) - x0, y1 - y0);
      }
    }
  }
  function render() {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = BG; ctx.fillRect(0, 0, canvas.width, canvas.height);
    if (!cells) return;
    const s = cam.zoom * dpr;
    const left = cam.x - W / 2 / cam.zoom, top = cam.y - H / 2 / cam.zoom;
    drawGround(left, top, left + W / cam.zoom, top + H / cam.zoom);
    // vật rời / điểm nhấn: vẽ theo toạ độ thế giới, xếp theo y (vật phía nam che vật phía bắc)
    ctx.setTransform(s, 0, 0, s, -left * s, -top * s);
    const right = left + W / cam.zoom, bottom = top + H / cam.zoom;
    let plDone = false;
    for (const o of objs) {
      if (!plDone && (o.z !== undefined ? o.z : o.y) > pl.y) { drawDust(); drawPlayer(); plDone = true; }
      if (o.x + o.w / 2 < left || o.x - o.w / 2 > right || o.y < top || o.y - o.h > bottom) continue;
      if (o.shadow) {
        ctx.fillStyle = 'rgba(25,22,12,0.15)';
        ctx.beginPath(); ctx.ellipse(o.x, o.y - 2, o.w * o.shadow, o.w * o.shadow * 0.22, 0, 0, Math.PI * 2); ctx.fill();
      }
      if (o.npc) { drawNpc(o); continue; }
      ctx.drawImage(o.img, o.sx, o.sy, o.sw, o.sh, o.x - o.w / 2, o.y - o.h, o.w, o.h);
    }
    if (!plDone) { drawDust(); drawPlayer(); }
    drawNpcTags(left, top, right, bottom);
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
      if (n.role) { ctx.font = '11px sans-serif'; ctx.fillStyle = 'rgba(20,18,12,0.55)'; const w = ctx.measureText(n.role).width + 10; ctx.fillRect(sx - w / 2, y - 8, w, 16); ctx.fillStyle = '#e8dfc4'; ctx.fillText(n.role, sx, y); y -= 17; }
      ctx.font = 'bold 13px sans-serif'; const nw = ctx.measureText(n.name).width + 12;
      ctx.fillStyle = 'rgba(20,18,12,0.6)'; ctx.fillRect(sx - nw / 2, y - 9, nw, 18); ctx.fillStyle = '#f3ecd6'; ctx.fillText(n.name, sx, y); y -= 22;
      if (n.mark) { // dấu "!" nảy nhẹ
        const by = y - 4 + Math.sin(t * 3 + n.ph) * 2;
        ctx.fillStyle = n.mark; ctx.beginPath(); ctx.arc(sx, by, 11, 0, Math.PI * 2); ctx.fill();
        ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(30,24,10,0.8)'; ctx.stroke();
        ctx.font = 'bold 16px sans-serif'; ctx.fillStyle = '#2a2010'; ctx.fillText('!', sx, by + 1);
      }
    }
  }
  let fps = 0, fpsN = 0, fpsT = 0;
  function hud(dt) {
    fpsN++; fpsT += dt;
    if (fpsT >= 0.5) { fps = Math.round(fpsN / fpsT); fpsN = 0; fpsT = 0; }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = 'rgba(230,220,195,0.7)';
    ctx.font = '12px sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'top';
    ctx.fillText('zoom ' + cam.zoom.toFixed(2) + ' | ' + fps + ' fps | cần trái: đi | phím: J đánh, K lăn, L đỡ, H bị thương, X chết, R hồi', 10, 8);
    drawStick(); drawButtons();
  }

  function drawStick() { // cần trái: vòng mờ ở góc khi chưa chạm; khi chạm thì nằm ở chỗ ngón đặt xuống
    const on = stick.id !== null, bx = on ? stick.bx : 105, by = on ? stick.by : H - 85, R = stick.R;
    ctx.globalAlpha = on ? 0.55 : 0.28;
    ctx.fillStyle = 'rgba(20,18,12,0.5)'; ctx.beginPath(); ctx.arc(bx, by, R, 0, Math.PI * 2); ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = '#e8dfc4'; ctx.stroke();
    ctx.fillStyle = '#e8dfc4'; ctx.beginPath(); ctx.arc(bx + stick.dx * R * 0.8, by + stick.dy * R * 0.8, 22, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 1;
  }

  // ===== Vòng lặp =====
  let last = performance.now();
  function loop(now) {
    const dt = Math.min((now - last) / 1000, 0.05); last = now;
    updatePlayer(dt); updateDust(dt);
    const f = 1 - Math.exp(-dt * 8);                               // camera đuổi theo nhân vật (mượt)
    cam.x += (pl.x - cam.x) * f; cam.y += (pl.y - 30 - cam.y) * f;
    if (keys.has('=') || keys.has('+')) zoomAt(cam.zoom * (1 + dt), W / 2, H / 2);
    if (keys.has('-')) zoomAt(cam.zoom * (1 - dt), W / 2, H / 2);
    clampCam();
    render(); hud(dt);
    requestAnimationFrame(loop);
  }

  addEventListener('resize', () => { resize(); clampCam(); });
  resize();
  Promise.all([loadImg('nen-quan-truong.png'), loadImg('diem-nhan-quang-truong.png'),
               loadImg('vat-quang-truong.png'), loadImg('vat-quang-truong-2.png'), loadImg('npc-dan-lang.png'), loadImg('bui-chay.png'), loadImg('nhan-vat/than-nam.png'), loadImg('nhan-vat/than-nu.png'),
               ...ARMORS.filter(Boolean).flatMap(a => [loadImg('nhan-vat/than-nam-' + a + '.png'), loadImg('nhan-vat/than-nu-' + a + '.png')])])   // ARMOR_LOAD: mỗi giáp nạp 2 sheet nam, nữ
    .then(([nen, diem, v1, v2, npcImg, buiImg, nam, nu, ...armorImgs]) => {
      bodySprites.push([muteImg(nam, MUTE.vat)], [muteImg(nu, MUTE.vat)]);
      armorImgs.forEach((im, i) => bodySprites[i % 2].push(muteImg(im, MUTE.vat)));          // thứ tự nạp: giáp 1 nam, giáp 1 nữ, giáp 2 nam, ...
      dustImg = buildDust(buiImg);
      // GRASS, DIRT, STONE = hàng 2, 1, 0 của ảnh nền
      cells = buildCells([groundTex(nen, 2, MUTE.co), groundTex(nen, 1, MUTE.dat), groundTex(nen, 0, MUTE.da)]);
      const center = keyOut(diem, MUTE.diemNhan);
      const sheets = [null, keyOut(v1, MUTE.vat, false), keyOut(v2, MUTE.vat, false)];
      const PAD = 1;
      // điểm nhấn trung tâm (neo ở đáy cầu thang)
      const cw = CENTER_W, ch = CENTER_W * center.height / center.width;
      objs.push({ img: center, sx: 0, sy: 0, sw: center.width, sh: center.height, x: WORLD / 2, y: WORLD / 2 - ch / 2 + ch - 6, w: cw, h: ch, shadow: 0 });
      for (const [sh, r, x, y, sc, shd] of D) {
        const img = sheets[sh];
        const sx = Math.max(0, r[0] - PAD), sy = Math.max(0, r[1] - PAD);
        const sw = Math.min(img.width - sx, r[2] + PAD * 2), sh2 = Math.min(img.height - sy, r[3] + PAD * 2);
        // neo giữa đáy khung vật (bỏ PAD ở đáy để chân chạm đất)
        objs.push({ img, sx, sy, sw, sh: sh2, x, y: y + PAD * sc, w: sw * sc, h: sh2 * sc, shadow: shd === undefined ? r[2] * sc * 0.0016 + 0.36 : shd });
      }
      objs.push(...buildWalls(sheets[2]));
      const npcSheet = keyOut(npcImg, MUTE.vat, false);
      for (const n of NPCS) {
        const o = { img: npcSheet, npc: n, sx: n.r[0], sy: n.r[1], sw: n.r[2], sh: n.r[3], x: mid + n.tx * TILE, y: mid + n.ty * TILE, w: n.r[2] * n.sc, h: n.r[3] * n.sc, shadow: 0.2 };
        objs.push(o); npcs.push(o);
      }
      for (const b of PLACED) BLOCK.push([b[0], b[1], b[2] * 0.75]);
      objs.sort((a, b) => (a.z !== undefined ? a.z : a.y) - (b.z !== undefined ? b.z : b.y));
      clampCam();
      requestAnimationFrame(loop);
    })
    .catch(err => { console.error(err); document.body.insertAdjacentHTML('beforeend', '<p style="color:#e6dcc3;position:fixed;top:8px;left:8px;font:14px sans-serif">' + err.message + '</p>'); });
})();
