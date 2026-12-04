(() => {
  'use strict';

  // ===== Cấu hình =====
  const WORLD = 2000, TILE = 64;
  const SPEED = 220, PLAYER_R = 14;
  const ROLL_TIME = 0.3, ROLL_SPEED = 600, ROLL_CD = 2;
  const ATTACK_CD = 0.4, ATTACK_VISUAL = 0.3; // 3 frame đấm x 0.1s
  const JOY_R = 60;
  const TILE_SRC = ['./assets/nen-dong-co.png', './assets/nen_dong_co.png'];
  const TILE_INSET = 2;         // cắt lùi vào trong mỗi ô cỏ (px nguồn) để bỏ mép viền
  const TILE_BLEED = 1;         // vẽ giãn ra mỗi phía 1px để các ô chồng mép, che đường nối
  const GRASS_SAT = 0.62;       // hạ độ tươi (1 = giữ nguyên)
  const GRASS_LIGHT = 0.9;      // hạ nhẹ độ sáng cho trầm hơn
  const CHAR_SCALE = 1.6;       // hệ số phóng to nhân vật (kèm bóng, vệt chém)
  const FOOT_OFF = 17;          // khoảng cách từ tâm di chuyển xuống mặt đất
  const HIT_R = 12;             // bán kính hitbox trúng đòn, đặt ở bàn chân
  const PART_SCALE = 0.083;     // px ảnh bộ phận -> px game (nhân vật cao ~68px)
  const PART_RES = 0.3;         // thu nhỏ sẵn mảnh ghép còn 30% ảnh gốc cho mịn
  const PARTS_SRC = ['./assets/nhan_vat_nam_parts.png', './assets/nhan-vat-nam-parts.png'];
  const RUN_RATE = 14;          // tốc độ vòng bước chân (rad/s)
  const KEY_RGB = [255, 0, 255];

  const canvas = document.getElementById('gameCanvas');
  const ctx = canvas.getContext('2d');
  let W = 0, H = 0, dpr = 1;
  let T = 0; // đồng hồ game (giây)

  // ===== Màn hình (luôn ngang, khớp CSS xoay canvas khi cầm dọc) =====
  const isPortrait = () => innerHeight > innerWidth;
  function toLocal(e) {
    return isPortrait() ? { x: e.clientY, y: innerWidth - e.clientX } : { x: e.clientX, y: e.clientY };
  }
  function resize() {
    const pw = innerWidth, ph = innerHeight;
    W = isPortrait() ? ph : pw;
    H = isPortrait() ? pw : ph;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    layoutButtons();
  }

  // ===== Bản đồ: ô cỏ hàng 1 của nen-dong-co.png (lưới 4x3) =====
  const COLS = Math.ceil(WORLD / TILE);
  const tiles = new Uint8Array(COLS * COLS);
  (function seed() {
    let s = 20260;
    for (let i = 0; i < tiles.length; i++) {
      s = (s * 1664525 + 1013904223) >>> 0;
      tiles[i] = (s >>> 16) & 3; // 0..3 -> 4 ô cỏ hàng 1
    }
  })();

  // Hạ saturation + độ sáng của ảnh cỏ, và cân bằng độ sáng giữa 4 ô cỏ
  // (hết các mảng tối/sáng lệch nhau giống bàn cờ). Xử lý 1 lần khi load.
  // Trả về null nếu trình duyệt chặn đọc pixel -> dùng lớp phủ dịu màu thay thế.
  function muteTiles(img) {
    try {
      const c = document.createElement('canvas');
      c.width = img.width; c.height = img.height;
      const gx = c.getContext('2d', { willReadFrequently: true });
      gx.drawImage(img, 0, 0);
      const d = gx.getImageData(0, 0, c.width, c.height);
      const px = d.data;
      for (let i = 0; i < px.length; i += 4) {
        const r = px[i], g = px[i + 1], b = px[i + 2];
        const l = 0.299 * r + 0.587 * g + 0.114 * b;
        px[i] = (l + (r - l) * GRASS_SAT) * GRASS_LIGHT;
        px[i + 1] = (l + (g - l) * GRASS_SAT) * GRASS_LIGHT;
        px[i + 2] = (l + (b - l) * GRASS_SAT) * GRASS_LIGHT;
      }
      // cân bằng độ sáng trung bình của 4 ô cỏ hàng 1
      const tw = Math.floor(c.width / 4), th = Math.floor(c.height / 3);
      const means = []; let sum = 0;
      for (let t = 0; t < 4; t++) {
        let s = 0, n = 0;
        for (let y = 0; y < th; y++) {
          for (let x = 0; x < tw; x++) {
            const i = (y * c.width + t * tw + x) * 4;
            s += 0.299 * px[i] + 0.587 * px[i + 1] + 0.114 * px[i + 2]; n++;
          }
        }
        means.push(s / n); sum += s / n;
      }
      const target = sum / 4;
      for (let t = 0; t < 4; t++) {
        const f = means[t] > 0 ? target / means[t] : 1;
        for (let y = 0; y < th; y++) {
          for (let x = 0; x < tw; x++) {
            const i = (y * c.width + t * tw + x) * 4;
            px[i] *= f; px[i + 1] *= f; px[i + 2] *= f;
          }
        }
      }
      gx.putImageData(d, 0, 0);
      return c;
    } catch (err) {
      return null;
    }
  }

  let tileImg = null, tileNeedOverlay = false;
  (function loadTiles(i = 0) {
    if (i >= TILE_SRC.length) return; // không có ảnh -> dùng nền #4a5d45
    const img = new Image();
    img.onload = () => {
      const muted = muteTiles(img);
      tileNeedOverlay = !muted;
      tileImg = muted || img;
    };
    img.onerror = () => loadTiles(i + 1);
    img.src = TILE_SRC[i];
  })();

  // ===== Sprite: load (thử nhiều tên file) + xóa nền #FF00FF =====
  function stripKey(img) {
    try {
      const c = document.createElement('canvas');
      c.width = img.width; c.height = img.height;
      const g = c.getContext('2d', { willReadFrequently: true });
      g.drawImage(img, 0, 0);
      const d = g.getImageData(0, 0, c.width, c.height);
      const px = d.data;
      for (let i = 0; i < px.length; i += 4) {
        const dr = px[i] - KEY_RGB[0], dg = px[i + 1] - KEY_RGB[1], db = px[i + 2] - KEY_RGB[2];
        if (dr * dr + dg * dg + db * db < 60 * 60) px[i + 3] = 0;                 // nền hồng
        else if (px[i] > 170 && px[i + 2] > 170 && px[i + 1] < 110) px[i + 3] = 0; // viền hồng răng cưa
      }
      g.putImageData(d, 0, 0);
      return c;
    } catch (err) {
      return img; // bị chặn đọc pixel -> dùng ảnh gốc
    }
  }

  function loadSheet(srcs, cols, rows) {
    const s = { img: null, cols, rows, cw: 0, ch: 0 };
    (function tryLoad(i) {
      if (i >= srcs.length) { console.warn('Không load được sprite:', srcs.join(' | ')); return; }
      const im = new Image();
      im.onload = () => {
        s.cw = im.width / cols; s.ch = im.height / rows;
        s.img = stripKey(im);
      };
      im.onerror = () => tryLoad(i + 1);
      im.src = srcs[i];
    })(0);
    return s;
  }
  const dustSheet = loadSheet(['./assets/bui-chay.png', './assets/bui_chay.png'], 4, 1);

  // ===== Nhân vật ghép mảnh: xóa nền hồng + tự tìm vùng bao 6 mảnh =====
  function extractParts(img) {
    const W0 = img.width, H0 = img.height;
    const c = document.createElement('canvas');
    c.width = W0; c.height = H0;
    const g = c.getContext('2d', { willReadFrequently: true });
    g.drawImage(img, 0, 0);
    const px = g.getImageData(0, 0, W0, H0).data;

    // 1) xóa nền #FF00FF (có sai số) + khử ám hồng ở viền
    for (let i = 0; i < px.length; i += 4) {
      const r = px[i], gr = px[i + 1], b = px[i + 2];
      const spill = Math.min(r, b) - gr; // da, tóc, vải đều có spill thấp
      const dr = r - KEY_RGB[0], dg = gr - KEY_RGB[1], db = b - KEY_RGB[2];
      if (dr * dr + dg * dg + db * db < 90 * 90 || spill > 90) px[i + 3] = 0;
      else if (spill > 20) { px[i] = r - spill; px[i + 2] = b - spill; }
    }

    // 2) gom các vùng pixel liền nhau
    const label = new Int32Array(W0 * H0);
    const stack = new Int32Array(W0 * H0);
    const blobs = [];
    const solid = j => px[j * 4 + 3] > 40;
    for (let start = 0; start < label.length; start++) {
      if (label[start] || !solid(start)) continue;
      const b = { id: blobs.length + 1, n: 0, x0: W0, y0: H0, x1: 0, y1: 0 };
      let top = 0;
      stack[top++] = start; label[start] = b.id;
      while (top) {
        const j = stack[--top], x = j % W0, y = (j / W0) | 0;
        b.n++;
        if (x < b.x0) b.x0 = x;
        if (x > b.x1) b.x1 = x;
        if (y < b.y0) b.y0 = y;
        if (y > b.y1) b.y1 = y;
        for (let oy = -1; oy <= 1; oy++) {
          for (let ox = -1; ox <= 1; ox++) {
            const nx = x + ox, ny = y + oy;
            if (nx < 0 || ny < 0 || nx >= W0 || ny >= H0) continue;
            const k = ny * W0 + nx;
            if (!label[k] && solid(k)) { label[k] = b.id; stack[top++] = k; }
          }
        }
      }
      blobs.push(b);
    }

    // 3) 6 vùng lớn nhất = 6 mảnh; phân loại theo vị trí
    const big = blobs.sort((a, b) => b.n - a.n).slice(0, 6);
    if (big.length < 6) return null;
    big.sort((a, b) => (a.x0 + a.x1) - (b.x0 + b.x1));
    const small = big.slice(4).sort((a, b) => a.y0 - b.y0);       // 2 mảnh bên phải: tay, chân
    const main = big.slice(0, 4).sort((a, b) => a.y0 - b.y0);
    const byX = list => list.sort((a, b) => a.x0 - b.x0);
    const heads = byX(main.slice(0, 2)), torsos = byX(main.slice(2));

    function cutOut(b) {
      const w = b.x1 - b.x0 + 1, h = b.y1 - b.y0 + 1;
      let cv = document.createElement('canvas');
      cv.width = w; cv.height = h;
      const cg = cv.getContext('2d');
      const d = cg.createImageData(w, h);
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          const j = (b.y0 + y) * W0 + b.x0 + x;
          if (label[j] === b.id) d.data.set(px.subarray(j * 4, j * 4 + 4), (y * w + x) * 4);
        }
      }
      cg.putImageData(d, 0, 0);
      // thu nhỏ từng nấc 1/2 để không bị răng cưa
      const tw = Math.max(1, Math.round(w * PART_RES));
      while (cv.width > tw) {
        const nw = Math.max(tw, Math.round(cv.width / 2));
        const next = document.createElement('canvas');
        next.width = nw; next.height = Math.max(1, Math.round(h * nw / w));
        const ng = next.getContext('2d');
        ng.imageSmoothingQuality = 'high';
        ng.drawImage(cv, 0, 0, next.width, next.height);
        cv = next;
      }
      return { img: cv, w, h }; // w, h tính theo px ảnh gốc
    }
    return {
      headF: cutOut(heads[0]), headB: cutOut(heads[1]),
      torsoF: cutOut(torsos[0]), torsoB: cutOut(torsos[1]),
      hand: cutOut(small[0]), foot: cutOut(small[1])
    };
  }

  let parts = null;
  (function loadParts(i = 0) {
    if (i >= PARTS_SRC.length) { console.warn('Không load được ảnh bộ phận nhân vật'); return; }
    const im = new Image();
    im.onload = () => {
      try { parts = extractParts(im); } catch (err) { console.warn('Không tách được mảnh:', err); }
    };
    im.onerror = () => loadParts(i + 1);
    im.src = PARTS_SRC[i];
  })();

  // ===== Người chơi & camera =====
  const player = {
    x: WORLD / 2, y: WORLD / 2,
    fx: 0, fy: 1,               // hướng đang nhìn
    rolling: false, rollT: 0, rx: 0, ry: 0,
    rollCd: 0, attackCd: 0, attackT: 0,
    dustT: 0, moving: false,
    face: 1, runT: 0              // hướng lật ngang (1 phải, -1 trái), pha bước chân
  };
  // Hitbox trúng đòn (dùng khi thêm quái): vòng tròn nhỏ ngay dưới bàn chân
  const playerHitbox = () => ({ x: player.x, y: player.y + FOOT_OFF, r: HIT_R });
  const cam = { x: 0, y: 0 };
  function camTarget() {
    const tx = WORLD <= W ? (WORLD - W) / 2 : Math.min(Math.max(player.x - W / 2, 0), WORLD - W);
    const ty = WORLD <= H ? (WORLD - H) / 2 : Math.min(Math.max(player.y - H / 2, 0), WORLD - H);
    return { tx, ty };
  }

  // ===== Hạt bụi =====
  const dust = [];
  function spawnDust(x, y, size, life, vx, vy) {
    dust.push({ x, y, size, life, age: 0, vx: vx || 0, vy: vy || 0 });
  }
  function updateDust(dt) {
    for (let i = dust.length - 1; i >= 0; i--) {
      const d = dust[i];
      d.age += dt; d.x += d.vx * dt; d.y += d.vy * dt;
      if (d.age >= d.life) dust.splice(i, 1);
    }
  }
  function drawDust() {
    if (!dustSheet.img) return;
    for (const d of dust) {
      const f = Math.min(3, Math.floor(d.age / d.life * 4));
      ctx.globalAlpha = 0.85 * (1 - d.age / d.life * 0.6);
      ctx.drawImage(dustSheet.img, f * dustSheet.cw, 0, dustSheet.cw, dustSheet.ch,
        d.x - d.size / 2, d.y - d.size * 0.7, d.size, d.size * dustSheet.ch / dustSheet.cw);
    }
    ctx.globalAlpha = 1;
  }

  // ===== Nút bấm góc dưới phải =====
  const btnAttack = { x: 0, y: 0, r: 52, label: 'ĐÁNH' };
  const btnRoll = { x: 0, y: 0, r: 36, label: 'LĂN' };
  function layoutButtons() {
    btnAttack.x = W - 90; btnAttack.y = H - 100;
    btnRoll.x = W - 190; btnRoll.y = H - 62;
  }
  const hit = (b, p) => Math.hypot(p.x - b.x, p.y - b.y) <= b.r + 8;

  // ===== Điều khiển =====
  const joy = { id: null, bx: 0, by: 0, kx: 0, ky: 0, vx: 0, vy: 0 };
  const keys = new Set();

  canvas.addEventListener('pointerdown', e => {
    e.preventDefault();
    const p = toLocal(e);
    if (hit(btnAttack, p)) return doAttack();
    if (hit(btnRoll, p)) return doRoll();
    if (p.x < W / 2 && joy.id === null) {
      joy.id = e.pointerId;
      joy.bx = joy.kx = p.x; joy.by = joy.ky = p.y;
      joy.vx = joy.vy = 0;
      canvas.setPointerCapture(e.pointerId);
    }
  });
  canvas.addEventListener('pointermove', e => {
    if (e.pointerId !== joy.id) return;
    const p = toLocal(e);
    let dx = p.x - joy.bx, dy = p.y - joy.by;
    const len = Math.hypot(dx, dy);
    if (len > JOY_R) { dx = dx / len * JOY_R; dy = dy / len * JOY_R; }
    joy.kx = joy.bx + dx; joy.ky = joy.by + dy;
    joy.vx = dx / JOY_R; joy.vy = dy / JOY_R;
  });
  const endJoy = e => {
    if (e.pointerId !== joy.id) return;
    joy.id = null; joy.vx = joy.vy = 0;
  };
  canvas.addEventListener('pointerup', endJoy);
  canvas.addEventListener('pointercancel', endJoy);
  canvas.addEventListener('contextmenu', e => e.preventDefault());
  document.addEventListener('touchmove', e => e.preventDefault(), { passive: false });

  addEventListener('keydown', e => {
    const k = e.key.toLowerCase();
    if (e.repeat) return;
    keys.add(k);
    if (k === ' ' || k === 'j') doAttack();
    if (k === 'shift' || k === 'k') doRoll();
  });
  addEventListener('keyup', e => keys.delete(e.key.toLowerCase()));
  addEventListener('blur', () => keys.clear());

  function inputVec() {
    let x = joy.vx, y = joy.vy;
    if (keys.has('a') || keys.has('arrowleft')) x -= 1;
    if (keys.has('d') || keys.has('arrowright')) x += 1;
    if (keys.has('w') || keys.has('arrowup')) y -= 1;
    if (keys.has('s') || keys.has('arrowdown')) y += 1;
    const m = Math.hypot(x, y);
    if (m > 1) { x /= m; y /= m; }
    return { x, y, m: Math.min(m, 1) };
  }

  function doAttack() {
    if (player.attackCd > 0 || player.rolling) return;
    player.attackCd = ATTACK_CD;
    player.attackT = ATTACK_VISUAL;
  }
  function doRoll() {
    if (player.rolling || player.rollCd > 0) return;
    const v = inputVec();
    if (v.m > 0.1) { player.rx = v.x / v.m; player.ry = v.y / v.m; }
    else { player.rx = -player.fx; player.ry = -player.fy; } // không đẩy cần -> lăn lùi
    player.rolling = true;
    player.rollT = ROLL_TIME;
    player.rollCd = ROLL_CD;
    player.attackT = 0;

    // 2-3 cụm bụi sau lưng khi bắt đầu lăn
    const n = 2 + (Math.random() < 0.5 ? 1 : 0);
    const gy = player.y + FOOT_OFF;
    for (let i = 0; i < n; i++) {
      const back = 8 + i * 18;
      const side = (Math.random() - 0.5) * 12;
      spawnDust(
        player.x - player.rx * back - player.ry * side,
        gy - player.ry * back + player.rx * side,
        26 + Math.random() * 10, 0.45 + i * 0.08,
        -player.rx * 25, -player.ry * 25 - 8
      );
    }
  }

  // ===== Cập nhật =====
  function update(dt) {
    T += dt;
    const p = player;
    p.rollCd = Math.max(0, p.rollCd - dt);
    p.attackCd = Math.max(0, p.attackCd - dt);
    p.attackT = Math.max(0, p.attackT - dt);
    p.moving = false;

    if (p.rolling) {
      p.x += p.rx * ROLL_SPEED * dt;
      p.y += p.ry * ROLL_SPEED * dt;
      p.rollT -= dt;
      if (p.rollT <= 0) p.rolling = false;
    } else {
      const v = inputVec();
      if (v.m > 0.05) {
        p.x += v.x * SPEED * dt;
        p.y += v.y * SPEED * dt;
        if (p.attackT <= 0) { p.fx = v.x / v.m; p.fy = v.y / v.m; }
        p.moving = true;
        p.runT += dt * RUN_RATE * Math.max(0.6, v.m);
        // bụi dưới chân khi chạy
        p.dustT -= dt;
        if (p.dustT <= 0) {
          p.dustT = 0.13;
          spawnDust(
            p.x - p.fx * 8 + (Math.random() - 0.5) * 8,
            p.y + FOOT_OFF + (Math.random() - 0.5) * 3,
            14 + Math.random() * 6, 0.35,
            -p.fx * 12, -6
          );
        }
      }
    }
    if (!p.moving) p.runT = 0;
    if (Math.abs(p.fx) > 0.15) p.face = p.fx < 0 ? -1 : 1;
    p.x = Math.min(Math.max(p.x, PLAYER_R), WORLD - PLAYER_R);
    p.y = Math.min(Math.max(p.y, PLAYER_R), WORLD - PLAYER_R);

    updateDust(dt);

    const { tx, ty } = camTarget();
    const k = 1 - Math.exp(-8 * dt);
    cam.x += (tx - cam.x) * k;
    cam.y += (ty - cam.y) * k;
  }

  // ===== Vẽ =====
  function drawWorld() {
    const ox = Math.round(cam.x), oy = Math.round(cam.y);
    ctx.save();
    ctx.translate(-ox, -oy);
    ctx.beginPath(); ctx.rect(0, 0, WORLD, WORLD); ctx.clip();
    ctx.fillStyle = '#44543f';
    ctx.fillRect(0, 0, WORLD, WORLD);

    if (tileImg) {
      const sw = tileImg.width / 4, sh = tileImg.height / 3;
      // cắt lùi vào trong mỗi ô TILE_INSET px, rồi vẽ giãn TILE_BLEED px mỗi phía để chồng mép
      const cw = sw - TILE_INSET * 2, chh = sh - TILE_INSET * 2;
      const c0 = Math.max(0, Math.floor(ox / TILE)), c1 = Math.min(COLS - 1, Math.floor((ox + W) / TILE));
      const r0 = Math.max(0, Math.floor(oy / TILE)), r1 = Math.min(COLS - 1, Math.floor((oy + H) / TILE));
      for (let r = r0; r <= r1; r++) {
        for (let c = c0; c <= c1; c++) {
          ctx.drawImage(tileImg,
            tiles[r * COLS + c] * sw + TILE_INSET, TILE_INSET, cw, chh,
            c * TILE - TILE_BLEED, r * TILE - TILE_BLEED, TILE + TILE_BLEED * 2, TILE + TILE_BLEED * 2);
        }
      }
      if (tileNeedOverlay) { // không đọc được pixel -> phủ lớp dịu màu
        ctx.fillStyle = 'rgba(58,66,52,0.3)';
        ctx.fillRect(ox, oy, W, H);
      }
    }
    drawDust();
    drawPlayer();
    ctx.restore();
  }

  // ===== Vẽ nhân vật ghép mảnh =====
  // Toạ độ dưới đây tính theo px ảnh gốc, gốc (0,0) ở mặt đất giữa hai chân, y âm = lên trên.
  // (x, y) = tâm ngang + MÉP DƯỚI của mảnh.
  function drawPart(part, x, y, mirror, rot) {
    ctx.save();
    ctx.translate(x, y - part.h / 2);
    if (rot) ctx.rotate(rot);
    if (mirror) ctx.scale(-1, 1);
    ctx.drawImage(part.img, -part.w / 2, -part.h / 2, part.w, part.h);
    ctx.restore();
  }

  // Vị trí bàn tay đánh theo tiến độ 0..1: lấy đà ra sau -> quét ngang trước mặt -> thu về
  const SWING_BACK = -2.3, SWING_END = 1.5, WINDUP = 0.35, SWING = 0.75;
  const SWING_RX = 22 * CHAR_SCALE, SWING_RY = 14 * CHAR_SCALE;
  const easeOut = t => 1 - (1 - t) * (1 - t);
  function swingAngle(prog) {
    if (prog < WINDUP) return SWING_BACK * easeOut(prog / WINDUP);
    if (prog < SWING) return SWING_BACK + (SWING_END - SWING_BACK) * easeOut((prog - WINDUP) / (SWING - WINDUP));
    return SWING_END * (1 - (prog - SWING) / (1 - SWING) * 0.6);
  }
  function swingPoint(rel, scale = 1) {
    const p = player;
    const a = Math.atan2(p.fy, p.fx) + rel * p.face;
    return {
      x: p.x + Math.cos(a) * SWING_RX * scale,
      y: p.y + FOOT_OFF - 17 * CHAR_SCALE + Math.sin(a) * SWING_RY * scale,
      a
    };
  }

  // Bàn tay đang đánh (toạ độ thế giới). Muốn gắn vũ khí: vẽ ảnh vũ khí ngay trong hàm này,
  // gốc tại (pose.x, pose.y) và xoay theo pose.a.
  function drawAttackHand(pose) {
    ctx.save();
    ctx.translate(pose.x, pose.y);
    ctx.scale(PART_SCALE * player.face, PART_SCALE);
    drawPart(parts.hand, 0, parts.hand.h / 2, true, 0);
    ctx.restore();
  }

  function drawSlash(prog) {
    if (prog < WINDUP) return;
    const now = swingAngle(Math.min(prog, SWING));
    const from = Math.max(SWING_BACK, now - 2.2);
    const alpha = 0.6 * (prog < SWING ? 1 : 1 - (prog - SWING) / (1 - SWING));
    ctx.save();
    const N = 14, outer = [], inner = [];
    for (let i = 0; i <= N; i++) { // dải liền: đuôi nhọn, đầu dày
      const k = i / N, rel = from + (now - from) * k, half = 0.13 * k;
      outer.push(swingPoint(rel, 1.25 + half));
      inner.push(swingPoint(rel, 1.25 - half));
    }
    const tail = outer[0], tip = outer[N];
    const grad = ctx.createLinearGradient(tail.x, tail.y, tip.x, tip.y);
    grad.addColorStop(0, 'rgba(255,240,205,0)');
    grad.addColorStop(1, 'rgba(255,240,205,' + alpha + ')');
    ctx.fillStyle = grad;
    ctx.beginPath();
    outer.concat(inner.reverse()).forEach((q, n) => n ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y));
    ctx.closePath(); ctx.fill();
    ctx.restore();
  }

  function drawPlayer() {
    const p = player;
    const footY = p.y + FOOT_OFF; // mặt đất dưới chân

    // bóng
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.beginPath();
    ctx.ellipse(p.x, footY - 1, PLAYER_R * 0.85 * CHAR_SCALE, PLAYER_R * 0.35 * CHAR_SCALE, 0, 0, Math.PI * 2);
    ctx.fill();

    if (!parts) { // chưa load xong -> vòng tròn tạm
      ctx.fillStyle = '#5b4331';
      ctx.beginPath(); ctx.arc(p.x, p.y, PLAYER_R, 0, Math.PI * 2); ctx.fill();
      return;
    }

    const back = p.fy < 0 && Math.abs(p.fy) > Math.abs(p.fx); // đi lên -> mảnh sau
    const head = back ? parts.headB : parts.headF;
    const torso = back ? parts.torsoB : parts.torsoF;
    const side = Math.abs(p.fx) >= Math.abs(p.fy);
    const attacking = p.attackT > 0 && !p.rolling;
    const prog = attacking ? 1 - p.attackT / ATTACK_VISUAL : 0;
    const pose = attacking ? swingPoint(swingAngle(prog)) : null;
    const handBehind = attacking && Math.sin(pose.a) < -0.15; // tay ở phía xa -> vẽ sau thân

    if (handBehind) { drawSlash(prog); drawAttackHand(pose); }

    // tư thế mặc định (đứng)
    let torsoY = 0, headY = 0, lean = 0;
    const feet = [{ x: -68, y: 0, mirror: false, rot: 0 }, { x: 68, y: 0, mirror: true, rot: 0 }];
    const hands = [{ x: -190, y: -135, mirror: false }, { x: 190, y: -135, mirror: true }];

    if (p.moving && !p.rolling) {
      feet.forEach((f, i) => { // hai chân đi vòng tròn, lệch nhau nửa vòng
        const th = p.runT + i * Math.PI, c = Math.cos(th), s = Math.sin(th);
        if (side) { f.x = (i ? 28 : -28) + c * 75; f.y = -Math.max(0, s) * 60; f.mirror = true; f.rot = -s * 0.35; }
        else { f.x += c * 8; f.y = c * 18 - Math.max(0, s) * 55; }
        hands[i].x -= c * (side ? 65 : 12);
        hands[i].y -= (side ? Math.abs(c) * 25 : c * 35);
      });
      const hop = Math.abs(Math.sin(p.runT));
      torsoY = -hop * 30;
      headY = -Math.abs(Math.sin(p.runT - 0.45)) * 36;
      lean = side ? 0.14 : 0.04 * Math.sin(p.runT);
    } else if (!p.rolling) { // thở: thân, đầu, tay lệch pha nhau
      torsoY = Math.sin(T * 3) * 11;
      headY = Math.sin(T * 3 - 0.7) * 17;
      hands.forEach((h, i) => {
        h.x += Math.sin(T * 2 + i * Math.PI) * 7;
        h.y += Math.sin(T * 3 - 1.5 + i * 0.9) * 18;
      });
    }

    ctx.save();
    ctx.translate(p.x, footY);
    ctx.scale(PART_SCALE * p.face, PART_SCALE);
    ctx.imageSmoothingQuality = 'high';

    if (p.rolling) { // cuộn tròn người, xoay đúng 360° theo hướng lăn
      const t = Math.min(1, Math.max(0, 1 - p.rollT / ROLL_TIME));
      const dir = (Math.abs(p.rx) > 0.15 ? Math.sign(p.rx) : p.face) * p.face;
      const curl = Math.sin(t * Math.PI);
      const CY = -330;
      ctx.translate(0, CY + curl * 60);
      ctx.rotate(dir * t * Math.PI * 2);
      ctx.scale(1 - 0.18 * curl, 1 - 0.18 * curl);
      ctx.translate(0, -CY);
      headY = 150 * curl; torsoY = -20 * curl;
      feet.forEach(f => { f.x *= 1 - 0.4 * curl; f.y = -110 * curl; });
      hands.forEach(h => { h.x *= 1 - 0.45 * curl; h.y -= 80 * curl; });
    }

    // thứ tự vẽ: chân -> tay phía xa -> thân -> đầu -> tay phía gần
    for (const f of feet) drawPart(parts.foot, f.x, f.y, f.mirror, f.rot);

    ctx.save(); // nghiêng thân trên quanh hông
    ctx.translate(0, -110); ctx.rotate(lean); ctx.translate(0, 110);
    const drawHand = i => {
      if (attacking && i === 1) return; // bàn tay này đang vung, vẽ riêng
      drawPart(parts.hand, hands[i].x, hands[i].y, hands[i].mirror, 0);
    };
    if (back) drawHand(1);
    drawHand(0);
    drawPart(torso, 0, -60 + torsoY, false, 0);
    drawPart(head, 0, -380 + headY, false, 0);
    if (!back) drawHand(1);
    ctx.restore();
    ctx.restore();

    if (attacking && !handBehind) { drawSlash(prog); drawAttackHand(pose); }
  }

  function drawButton(b, pressedFrac) {
    ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(40,30,24,0.55)'; ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(226,201,160,0.8)'; ctx.stroke();
    if (pressedFrac > 0) { // vòng đếm ngược hồi chiêu
      ctx.beginPath(); ctx.moveTo(b.x, b.y);
      ctx.arc(b.x, b.y, b.r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * pressedFrac);
      ctx.closePath(); ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fill();
    }
    ctx.fillStyle = '#f1e6cc';
    ctx.font = 'bold ' + Math.round(b.r * 0.38) + 'px sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(b.label, b.x, b.y);
  }

  function drawHUD() {
    if (joy.id !== null) {
      ctx.beginPath(); ctx.arc(joy.bx, joy.by, JOY_R, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255,255,255,0.08)'; ctx.fill();
      ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(255,255,255,0.3)'; ctx.stroke();
      ctx.beginPath(); ctx.arc(joy.kx, joy.ky, 26, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fill();
    }
    drawButton(btnAttack, 0);
    drawButton(btnRoll, player.rollCd / ROLL_CD);
  }

  function render() {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = '#1e221e';
    ctx.fillRect(0, 0, W, H);
    drawWorld();
    drawHUD();
  }

  // ===== Vòng lặp =====
  let last = performance.now();
  function loop(now) {
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    update(dt);
    render();
    requestAnimationFrame(loop);
  }

  addEventListener('resize', resize);
  resize();
  const t = camTarget(); cam.x = t.tx; cam.y = t.ty;
  requestAnimationFrame(loop);
})();
