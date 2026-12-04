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
  const SPRITE_H = 50 * CHAR_SCALE; // chiều cao ô sprite khi vẽ
  const FEET_FRAC = 0.905;      // dự phòng khi không đo được chân từng khung
  const FOOT_OFF = 17;          // khoảng cách từ tâm va chạm xuống mặt đất
  const BREATH_X = 0.03;        // thở: bè ngang tối đa 3%
  const BREATH_Y = 0.04;        // thở: lún dọc tối đa 4%
  const HIT_R = 12;             // bán kính hitbox trúng đòn, đặt ở bàn chân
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

  // Đo đỉnh đầu + gót chân thật của TỪNG khung (sau khi xóa nền) để neo chân chạm đất.
  // Trả về bounds[row][col] = {top, bottom} (px nguồn) hoặc null.
  function measureBounds(c, cols, rows, cw, ch) {
    try {
      const g = c.getContext('2d', { willReadFrequently: true });
      const data = g.getImageData(0, 0, c.width, c.height).data;
      const out = [];
      for (let r = 0; r < rows; r++) {
        const rowArr = [];
        for (let k = 0; k < cols; k++) {
          const x0 = Math.floor(k * cw), x1 = Math.floor((k + 1) * cw);
          const y0 = Math.floor(r * ch), y1 = Math.floor((r + 1) * ch);
          let top = -1, bottom = -1;
          for (let y = y0; y < y1 && top < 0; y++) {
            for (let x = x0; x < x1; x++) {
              if (data[(y * c.width + x) * 4 + 3] > 40) { top = y - y0; break; }
            }
          }
          for (let y = y1 - 1; y >= y0 && bottom < 0; y--) {
            for (let x = x0; x < x1; x++) {
              if (data[(y * c.width + x) * 4 + 3] > 40) { bottom = y - y0; break; }
            }
          }
          rowArr.push(top >= 0 && bottom > top ? { top, bottom: bottom + 1 } : null);
        }
        out.push(rowArr);
      }
      return out;
    } catch (err) {
      return null;
    }
  }

  function loadSheet(srcs, cols, rows) {
    const s = { img: null, cols, rows, cw: 0, ch: 0, bounds: null };
    (function tryLoad(i) {
      if (i >= srcs.length) { console.warn('Không load được sprite:', srcs.join(' | ')); return; }
      const im = new Image();
      im.onload = () => {
        s.cw = im.width / cols; s.ch = im.height / rows;
        const stripped = stripKey(im);
        s.bounds = measureBounds(stripped, cols, rows, s.cw, s.ch);
        s.img = stripped;
      };
      im.onerror = () => tryLoad(i + 1);
      im.src = srcs[i];
    })(0);
    return s;
  }
  const SHEETS = {
    front: loadSheet(['./assets/nhan-vat-nam-truoc.png', './assets/nhan_vat_nam_truoc.png'], 4, 5),
    side: loadSheet(['./assets/nhan-vat-nam-ngang.png', './assets/nhan_vat_nam_ngang.png'], 4, 5),
    back: loadSheet(['./assets/nhan-vat-nam-sau.png', './assets/nhan_vat_nam_sau.png'], 4, 5)
  };
  const dustSheet = loadSheet(['./assets/bui-chay.png', './assets/bui_chay.png'], 4, 1);
  // Hàng: 0 đứng(2f) 1 chạy(4f) 2 lăn(4f) 3 đánh(3f) 4 trúng đòn(1f)
  const ROW = { idle: 0, run: 1, roll: 2, attack: 3, hit: 4 };

  // ===== Người chơi & camera =====
  const player = {
    x: WORLD / 2, y: WORLD / 2,
    fx: 0, fy: 1,               // hướng đang nhìn
    rolling: false, rollT: 0, rx: 0, ry: 0,
    rollCd: 0, attackCd: 0, attackT: 0,
    dustT: 0, moving: false
  };
  // Hitbox trúng đòn (dùng khi thêm quái): vòng tròn nhỏ ở bàn chân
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

  // Vẽ thực thể với Squash & Stretch quanh tâm đáy chân (footX, footY): chân đứng yên trên đất.
  // breath 0..1: 0 = dáng gốc, 1 = bè ngang nhất + lún nhất. Vẽ nguyên khung, không cắt sprite.
  function drawEntity(img, sx, sy, sw, sh, footX, footY, dw, dh, feetY, flip, breath) {
    ctx.save();
    ctx.translate(footX, footY);
    ctx.scale((flip ? -1 : 1) * (1 + BREATH_X * breath), 1 - BREATH_Y * breath);
    ctx.drawImage(img, sx, sy, sw, sh, -dw / 2, -feetY, dw, dh);
    ctx.restore();
  }

  // ===== Đấm thẳng khi nhìn từ sau =====
  // Ảnh sau chỉ vẽ tay duỗi NGANG, nên ghép lại: thân lấy khung thủ thế (khung 0) bỏ tay phải,
  // cánh tay duỗi lấy từ khung 1 xoay chĩa ra trước (lên trên), đầu vẽ đè để tay nằm phía xa.
  // Toạ độ tính theo px trong 1 ô sprite (~281x280).
  const ARM_CUT = [[170, 117], [224, 117], [224, 163], [184, 163], [174, 148], [171, 134]];
  const ARM_SRC = [[169, 122], [178, 111], [200, 105], [214, 99], [240, 101], [240, 131], [216, 134], [196, 138], [181, 143], [169, 137]];
  const SHOULDER = [175, 127], FIST = [224, 113], HEAD_H = 115;
  const AIM = -0.86, STRETCH = 1.6; // góc cánh tay khi duỗi (rad) và độ vươn tối đa
  const punchCanvas = document.createElement('canvas');
  function polyPath(g, pts) {
    g.beginPath();
    pts.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]));
    g.closePath();
  }
  const armLen = Math.hypot(FIST[0] - SHOULDER[0], FIST[1] - SHOULDER[1]);
  const fistAt = ext => { // vị trí nắm đấm (px ô sprite) theo độ duỗi 0..1
    const len = armLen * (1 + (STRETCH - 1) * ext);
    return [SHOULDER[0] + Math.cos(AIM) * len, SHOULDER[1] + Math.sin(AIM) * len];
  };
  function backPunchFrame(sheet, ext) {
    const cw = Math.round(sheet.cw), ch = Math.round(sheet.ch), sy = ROW.attack * sheet.ch;
    punchCanvas.width = cw; punchCanvas.height = ch; // gán lại = xóa canvas
    const g = punchCanvas.getContext('2d');
    g.drawImage(sheet.img, 0, sy, cw, ch, 0, 0, cw, ch);
    g.globalCompositeOperation = 'destination-out';
    polyPath(g, ARM_CUT); g.fill();
    g.globalCompositeOperation = 'source-over';
    g.save();
    g.translate(SHOULDER[0], SHOULDER[1]);
    g.rotate(AIM);
    g.scale(1 + (STRETCH - 1) * ext, 1);
    g.rotate(-Math.atan2(FIST[1] - SHOULDER[1], FIST[0] - SHOULDER[0]));
    g.translate(-SHOULDER[0], -SHOULDER[1]);
    polyPath(g, ARM_SRC); g.clip();
    g.drawImage(sheet.img, sheet.cw, sy, cw, ch, 0, 0, cw, ch);
    g.restore();
    g.drawImage(sheet.img, 0, sy, cw, HEAD_H, 0, 0, cw, HEAD_H);
    return punchCanvas;
  }
  // độ duỗi tay theo tiến độ đòn đánh: thủ thế -> phóng ra nhanh -> giữ -> thu về
  function punchExt(prog) {
    if (prog < 0.25) return 0;
    if (prog < 0.45) return (prog - 0.25) / 0.2;
    if (prog < 0.75) return 1;
    return Math.max(0, 1 - (prog - 0.75) / 0.25);
  }

  // Hiệu ứng đấm thẳng: vệt gió thẳng theo hướng đánh + tia chạm ở đầu nắm đấm
  function drawPunchFx(tx, ty, ux, uy, prog, streaks = true) {
    if (prog < 0.3 || prog > 0.9) return;
    const alpha = Math.sin((prog - 0.3) / 0.6 * Math.PI) * 0.75;
    ctx.save();
    ctx.lineCap = 'round';
    ctx.strokeStyle = 'rgba(255,240,205,' + alpha + ')';
    const line = (along1, along2, side1, side2, w) => {
      ctx.lineWidth = w;
      ctx.beginPath();
      ctx.moveTo(tx + ux * along1 - uy * side1, ty + uy * along1 + ux * side1);
      ctx.lineTo(tx + ux * along2 - uy * side2, ty + uy * along2 + ux * side2);
      ctx.stroke();
    };
    if (streaks) {                                // 3 vệt gió song song phía sau nắm đấm
      line(-22, -7, 0, 0, 3);
      line(-18, -8, 7, 7, 2); line(-18, -8, -7, -7, 2);
    }
    const grow = (prog - 0.3) * 10;               // 3 tia chạm phía trước
    line(7 + grow, 13 + grow, 0, 0, 3);
    line(5 + grow, 10 + grow, 6, 11, 2); line(5 + grow, 10 + grow, -6, -11, 2);
    ctx.restore();
  }

  function drawPlayer() {
    const p = player;
    const footY = p.y + FOOT_OFF; // mặt đất dưới chân

    // Nhân vật vẽ thẳng theo hệ toạ độ canvas (màn hình ngang), cùng chiều với chữ trên nút.
    // Khi trình duyệt báo cầm dọc, CSS đã xoay cả canvas nên không bù góc thêm.

    // bóng
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.beginPath();
    ctx.ellipse(p.x, footY - 1, PLAYER_R * 0.85 * CHAR_SCALE, PLAYER_R * 0.35 * CHAR_SCALE, 0, 0, Math.PI * 2);
    ctx.fill();

    let punch = null;

    // chọn hướng: trước / sau / ngang (lật ngang cho trái)
    let sheet, flip = false;
    if (Math.abs(p.fy) > Math.abs(p.fx)) sheet = p.fy > 0 ? SHEETS.front : SHEETS.back;
    else { sheet = SHEETS.side; flip = p.fx < 0; }

    if (!sheet.img) { // chưa load xong -> vòng tròn tạm
      ctx.fillStyle = '#5b4331';
      ctx.beginPath(); ctx.arc(p.x, p.y, PLAYER_R, 0, Math.PI * 2); ctx.fill();
    } else {
      // chọn hoạt ảnh
      let row, frame, breath = 0;
      if (p.rolling) {
        row = ROW.roll; frame = Math.min(3, Math.floor((1 - p.rollT / ROLL_TIME) * 4));
      } else if (p.attackT > 0) {
        row = ROW.attack; frame = Math.min(2, Math.floor((1 - p.attackT / ATTACK_VISUAL) * 3));
      } else if (p.moving) {
        row = ROW.run;
        if (sheet === SHEETS.side) frame = Math.floor(T * 10) % 4;
        else { // ảnh trước/sau chỉ vẽ bước 1 chân -> nửa chu kỳ sau lật gương để đổi chân
          const step = Math.floor(T * 10) % 4;
          frame = step % 2;
          flip = step >= 2;
        }
      } else {
        // đứng yên: giữ đúng 1 khung, thở bằng co giãn theo sóng sin
        row = ROW.idle; frame = 0; breath = (Math.sin(T * 3) + 1) / 2;
      }
      const dh = SPRITE_H, dw = SPRITE_H * sheet.cw / sheet.ch;
      const k = dh / sheet.ch;

      // neo gót chân THẬT của khung hiện tại xuống đất (chân luôn chạm đất khi chạy)
      const b = sheet.bounds && sheet.bounds[row] && sheet.bounds[row][frame];
      const feetY = b ? b.bottom * k : dh * FEET_FRAC;

      ctx.globalAlpha = p.rolling ? 0.85 : 1;
      let img = sheet.img, sx = frame * sheet.cw, sy = row * sheet.ch;
      let bx = p.x, by = footY, fy = feetY;
      if (row === ROW.attack) {
        const prog = 1 - p.attackT / ATTACK_VISUAL, ext = punchExt(prog);
        const lunge = ext * 5;                        // chồm người theo cú đấm
        bx += p.fx * lunge; by += p.fy * lunge * 0.6;
        let tx, ty, ux, uy;
        if (sheet === SHEETS.back) {
          const b0 = sheet.bounds && sheet.bounds[row][0];
          fy = b0 ? b0.bottom * k : feetY;
          img = backPunchFrame(sheet, ext); sx = 0; sy = 0;
          const f = fistAt(ext);
          tx = bx + (f[0] - sheet.cw / 2) * k; ty = by - fy + f[1] * k;
          ux = Math.cos(AIM) * 0.35; uy = -1;
          const n = Math.hypot(ux, uy); ux /= n; uy /= n;
        } else if (sheet === SHEETS.front) {
          tx = bx - 10; ty = by - 14; ux = 0; uy = 1;
        } else {
          ux = p.fx < 0 ? -1 : 1; uy = 0;
          tx = bx + ux * 31; ty = by - 31;
        }
        // nhìn từ sau: hiệu ứng nằm phía xa nên vẽ trước thân; hướng khác vẽ sau thân
        if (sheet === SHEETS.back) drawPunchFx(tx, ty, ux, uy, prog);
        else if (prog > 0.64) { // chỉ hiện khi tay đã duỗi (khung đấm thứ 3)
          punch = [tx, ty, ux, uy, 0.3 + (prog - 0.64) / 0.36 * 0.6, sheet !== SHEETS.front];
        }
      }
      drawEntity(img, sx, sy, sheet.cw, sheet.ch, bx, by, dw, dh, fy, flip, breath);
      ctx.globalAlpha = 1;
    }

    if (punch) drawPunchFx(...punch);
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
