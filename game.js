(() => {
  'use strict';

  // ===== Cấu hình =====
  const TILE = 64, COLS = 48, WORLD = TILE * COLS;   // map 48x48 ô, mỗi ô 64 px thế giới
  const ZOOM_MIN = 0.7, ZOOM_MAX = 1.5, ZOOM_START = 0.8;
  const ASSET = './assets/';
  // (độ bão hòa, độ sáng) giữ lại sau khi hạ màu: 1 = nguyên bản. Tone dịu, không chói.
  const MUTE = { da: [0.80, 0.95], dat: [0.68, 0.92], co: [0.60, 0.90], diemNhan: [0.82, 0.96], vat: [0.82, 0.96] };
  const SEAM_F = 0.35;             // độ rộng vùng làm ô nền liền mạch
  const TEX = 256, CELL = 128;     // ô nền nguồn 256 px phủ 2x2 ô map; mỗi ô map lấy 128 px nguồn
  const EDGE_SOFT = 0.34;          // độ mềm mép pha trộn (đơn vị trọng số 0..1)
  const EDGE_NOISE = 0.32;         // độ gợn của mép
  const CENTER_W = 11 * TILE;      // bề ngang điểm nhấn trung tâm
  const PLAZA_RX = 9, PLAZA_RY = 6.6;   // bán kính nền đá (ô), elip vì nhìn 3/4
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
  (function buildMap() {
    const cx = COLS / 2, cy = COLS / 2;
    for (let r = 0; r < V; r++) {
      for (let c = 0; c < V; c++) {
        const x = c, y = r;
        const wob = (vnoise(c * 0.35, r * 0.35) - 0.5) * 0.3 + (vnoise(c * 0.9 + 40, r * 0.9) - 0.5) * 0.1;
        const d = Math.hypot((x - cx) / PLAZA_RX, (y - cy) / PLAZA_RY) + wob;
        let t = d < 1 ? STONE : d < 1.3 ? DIRT : GRASS;
        // đường đá chính xuống phía nam (ngay cầu thang), vai đường là đất
        if (y > cy && c >= 22 && c <= 26) t = Math.max(t, STONE);
        else if (y > cy && (c === 21 || c === 27)) t = Math.max(t, DIRT);
        // đường đất đông - tây
        if ((r === 24 || r === 25) && Math.abs(x - cx) > 6) t = Math.max(t, DIRT);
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
    gieng: [1034, 467, 157, 186], xeCo: [179, 681, 181, 132], binh: [690, 720, 72, 93], hop1: [778, 704, 96, 99],
    hop2: [882, 726, 77, 76], coCo: [965, 672, 82, 167], bien: [1071, 678, 71, 161], goc: [951, 862, 105, 57],
    bui1: [1306, 844, 105, 70], bui2: [1428, 855, 89, 62], bui3: [1077, 936, 92, 72], bui4: [1427, 939, 87, 64],
    da1: [11, 914, 137, 94], da2: [15, 836, 159, 78], da3: [160, 942, 135, 66], xuong: [1293, 920, 117, 85]
  };
  // sheet 1|2, khung, (x, y) = giữa đáy vật trong thế giới, s = tỉ lệ vẽ
  const OBJ_DEF = [
    // cổng vào quảng trường: đuốc 2 bên cầu thang, cờ + biển ở đầu đường nam
    [1, R1.duoc1, 1386, 1830, 0.30], [1, R1.duoc2, 1686, 1830, 0.30],
    [2, R2.coCo, 1400, 2070, 0.55], [2, R2.coCo, 1672, 2070, 0.55], [2, R2.bien, 1730, 2170, 0.58],
    // góc nghỉ: lửa trại + 2 ghế
    [1, R1.lua, 1290, 1935, 0.28], [1, R1.ghe2, 1290, 1878, 0.26], [1, R1.ghe1, 1290, 2012, 0.26],
    // chợ bên trái
    [1, R1.quan, 1050, 1480, 0.40], [1, R1.thung, 985, 1595, 0.30], [1, R1.hop, 1090, 1600, 0.28], [2, R2.binh, 1160, 1610, 0.50],
    // bảng tin + giếng bên phải
    [1, R1.bang, 2030, 1500, 0.36], [2, R2.hop1, 1985, 1610, 0.55], [2, R2.hop2, 2060, 1618, 0.55],
    [2, R2.gieng, 2000, 1850, 0.55], [2, R2.xeCo, 2110, 1730, 0.50],
    // trang trí ngoài rìa (đất / cỏ)
    [2, R2.da1, 700, 1400, 0.60], [2, R2.bui1, 640, 1200, 0.70], [2, R2.bui3, 760, 1760, 0.65], [2, R2.da2, 2360, 1330, 0.60],
    [2, R2.bui2, 2300, 1710, 0.70], [2, R2.bui4, 2390, 1600, 0.65], [2, R2.goc, 980, 2170, 0.60], [2, R2.xuong, 2160, 2200, 0.55],
    [2, R2.da3, 1100, 1060, 0.60], [2, R2.bui1, 2050, 1040, 0.70], [2, R2.da1, 2250, 2050, 0.55], [2, R2.bui3, 860, 2000, 0.60]
  ];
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

  // ===== Điều khiển xem map: kéo 1 ngón = đi, 2 ngón = zoom, cuộn chuột = zoom, WASD = đi =====
  const ptrs = new Map(); let pinch = null;
  const dist2 = () => { const [a, b] = [...ptrs.values()]; return { d: Math.hypot(a.x - b.x, a.y - b.y), x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }; };
  canvas.addEventListener('pointerdown', e => {
    e.preventDefault(); canvas.setPointerCapture(e.pointerId);
    ptrs.set(e.pointerId, toLocal(e));
    if (ptrs.size === 2) pinch = { ...dist2(), z: cam.zoom };
  });
  canvas.addEventListener('pointermove', e => {
    if (!ptrs.has(e.pointerId)) return;
    const p = toLocal(e), old = ptrs.get(e.pointerId);
    ptrs.set(e.pointerId, p);
    if (ptrs.size === 1) {
      cam.x -= (p.x - old.x) / cam.zoom; cam.y -= (p.y - old.y) / cam.zoom; clampCam();
    } else if (ptrs.size === 2 && pinch) {
      const n = dist2();
      zoomAt(pinch.z * n.d / pinch.d, n.x, n.y);
    }
  });
  const up = e => { ptrs.delete(e.pointerId); pinch = null; };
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
    for (const o of objs) {
      if (o.x + o.w / 2 < left || o.x - o.w / 2 > right || o.y < top || o.y - o.h > bottom) continue;
      if (o.shadow) {
        ctx.fillStyle = 'rgba(25,22,12,0.15)';
        ctx.beginPath(); ctx.ellipse(o.x, o.y - 2, o.w * o.shadow, o.w * o.shadow * 0.22, 0, 0, Math.PI * 2); ctx.fill();
      }
      ctx.drawImage(o.img, o.sx, o.sy, o.sw, o.sh, o.x - o.w / 2, o.y - o.h, o.w, o.h);
    }
  }
  let fps = 0, fpsN = 0, fpsT = 0;
  function hud(dt) {
    fpsN++; fpsT += dt;
    if (fpsT >= 0.5) { fps = Math.round(fpsN / fpsT); fpsN = 0; fpsT = 0; }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = 'rgba(230,220,195,0.7)';
    ctx.font = '12px sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'top';
    ctx.fillText('Quảng trường + vật | zoom ' + cam.zoom.toFixed(2) + ' | ' + fps + ' fps | kéo: đi, 2 ngón/cuộn: zoom', 10, 8);
  }

  // ===== Vòng lặp =====
  let last = performance.now();
  function loop(now) {
    const dt = Math.min((now - last) / 1000, 0.05); last = now;
    const k = 500 * dt / cam.zoom;
    if (keys.has('a') || keys.has('arrowleft')) cam.x -= k;
    if (keys.has('d') || keys.has('arrowright')) cam.x += k;
    if (keys.has('w') || keys.has('arrowup')) cam.y -= k;
    if (keys.has('s') || keys.has('arrowdown')) cam.y += k;
    if (keys.has('=') || keys.has('+')) zoomAt(cam.zoom * (1 + dt), W / 2, H / 2);
    if (keys.has('-')) zoomAt(cam.zoom * (1 - dt), W / 2, H / 2);
    clampCam();
    render(); hud(dt);
    requestAnimationFrame(loop);
  }

  addEventListener('resize', () => { resize(); clampCam(); });
  resize();
  Promise.all([loadImg('nen-quan-truong.png'), loadImg('diem-nhan-quang-truong.png'),
               loadImg('vat-quang-truong.png'), loadImg('vat-quang-truong-2.png')])
    .then(([nen, diem, v1, v2]) => {
      // GRASS, DIRT, STONE = hàng 2, 1, 0 của ảnh nền
      cells = buildCells([groundTex(nen, 2, MUTE.co), groundTex(nen, 1, MUTE.dat), groundTex(nen, 0, MUTE.da)]);
      const center = keyOut(diem, MUTE.diemNhan);
      const sheets = [null, keyOut(v1, MUTE.vat, false), keyOut(v2, MUTE.vat, false)];
      const PAD = 1;
      // điểm nhấn trung tâm (neo ở đáy cầu thang)
      const cw = CENTER_W, ch = CENTER_W * center.height / center.width;
      objs.push({ img: center, sx: 0, sy: 0, sw: center.width, sh: center.height, x: WORLD / 2, y: WORLD / 2 - ch / 2 + ch - 6, w: cw, h: ch, shadow: 0 });
      for (const [sh, r, x, y, sc] of OBJ_DEF) {
        const img = sheets[sh];
        const sx = Math.max(0, r[0] - PAD), sy = Math.max(0, r[1] - PAD);
        const sw = Math.min(img.width - sx, r[2] + PAD * 2), sh2 = Math.min(img.height - sy, r[3] + PAD * 2);
        // neo giữa đáy khung vật (bỏ PAD ở đáy để chân chạm đất)
        objs.push({ img, sx, sy, sw, sh: sh2, x, y: y + PAD * sc, w: sw * sc, h: sh2 * sc, shadow: r[2] * sc * 0.0016 + 0.36 });
      }
      objs.sort((a, b) => a.y - b.y);
      clampCam();
      requestAnimationFrame(loop);
    })
    .catch(err => { console.error(err); document.body.insertAdjacentHTML('beforeend', '<p style="color:#e6dcc3;position:fixed;top:8px;left:8px;font:14px sans-serif">' + err.message + '</p>'); });
})();
