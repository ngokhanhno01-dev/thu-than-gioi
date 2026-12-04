(() => {
  'use strict';

  // ===== Cấu hình =====
  const WORLD = 2000, TILE = 64;
  const SPEED = 220, PLAYER_R = 18;
  const ROLL_TIME = 0.3, ROLL_SPEED = 600, ROLL_CD = 2;
  const ATTACK_CD = 0.4, ATTACK_VISUAL = 0.18;
  const JOY_R = 60;
  const TILE_SRC = ['./assets/nen-dong-co.png', './assets/nen_dong_co.png'];

  const canvas = document.getElementById('gameCanvas');
  const ctx = canvas.getContext('2d');
  let W = 0, H = 0, dpr = 1;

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

  let tileImg = null;
  (function loadTiles(i = 0) {
    if (i >= TILE_SRC.length) return; // không có ảnh -> dùng nền #4a5d45
    const img = new Image();
    img.onload = () => { tileImg = img; };
    img.onerror = () => loadTiles(i + 1);
    img.src = TILE_SRC[i];
  })();

  // ===== Người chơi & camera =====
  const player = {
    x: WORLD / 2, y: WORLD / 2,
    fx: 0, fy: 1,               // hướng đang nhìn
    rolling: false, rollT: 0, rx: 0, ry: 0,
    rollCd: 0, attackCd: 0, attackT: 0
  };
  const cam = { x: 0, y: 0 };
  function camTarget() {
    const tx = WORLD <= W ? (WORLD - W) / 2 : Math.min(Math.max(player.x - W / 2, 0), WORLD - W);
    const ty = WORLD <= H ? (WORLD - H) / 2 : Math.min(Math.max(player.y - H / 2, 0), WORLD - H);
    return { tx, ty };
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
  }

  // ===== Cập nhật =====
  function update(dt) {
    const p = player;
    p.rollCd = Math.max(0, p.rollCd - dt);
    p.attackCd = Math.max(0, p.attackCd - dt);
    p.attackT = Math.max(0, p.attackT - dt);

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
        p.fx = v.x / v.m; p.fy = v.y / v.m;
      }
    }
    p.x = Math.min(Math.max(p.x, PLAYER_R), WORLD - PLAYER_R);
    p.y = Math.min(Math.max(p.y, PLAYER_R), WORLD - PLAYER_R);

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
    ctx.fillStyle = '#4a5d45';
    ctx.fillRect(0, 0, WORLD, WORLD);

    if (tileImg) {
      const sw = tileImg.width / 4, sh = tileImg.height / 3;
      const c0 = Math.max(0, Math.floor(ox / TILE)), c1 = Math.min(COLS - 1, Math.floor((ox + W) / TILE));
      const r0 = Math.max(0, Math.floor(oy / TILE)), r1 = Math.min(COLS - 1, Math.floor((oy + H) / TILE));
      for (let r = r0; r <= r1; r++) {
        for (let c = c0; c <= c1; c++) {
          ctx.drawImage(tileImg, tiles[r * COLS + c] * sw, 0, sw, sh, c * TILE, r * TILE, TILE + 1, TILE + 1);
        }
      }
    }
    drawPlayer();
    ctx.restore();
  }

  function drawPlayer() {
    const p = player;
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.beginPath(); ctx.ellipse(p.x, p.y + PLAYER_R * 0.8, PLAYER_R, PLAYER_R * 0.45, 0, 0, Math.PI * 2); ctx.fill();

    ctx.globalAlpha = p.rolling ? 0.7 : 1;
    ctx.fillStyle = p.rolling ? '#7a5a40' : '#5b4331';
    ctx.strokeStyle = '#2e2018'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(p.x, p.y, PLAYER_R, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.globalAlpha = 1;

    ctx.fillStyle = '#e2c9a0'; // chấm chỉ hướng
    ctx.beginPath(); ctx.arc(p.x + p.fx * PLAYER_R * 0.6, p.y + p.fy * PLAYER_R * 0.6, 4, 0, Math.PI * 2); ctx.fill();

    if (p.attackT > 0) { // hiệu ứng đánh tạm
      const a = Math.atan2(p.fy, p.fx);
      ctx.strokeStyle = 'rgba(255,235,190,' + (p.attackT / ATTACK_VISUAL) + ')';
      ctx.lineWidth = 6;
      ctx.beginPath(); ctx.arc(p.x, p.y, PLAYER_R + 22, a - 0.9, a + 0.9); ctx.stroke();
    }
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
