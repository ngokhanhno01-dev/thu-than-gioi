/* NHÂN VẬT MODULAR (làm lại 06/12/2026): ghép Đầu + Thân + Tay + Chân từ atlas, chuyển động bằng LÒ XO + EASING.
   Không dùng sóng sin đơn điệu / tuyến tính: mọi động tác = lấy đà -> bùng nổ -> vượt lố -> đàn hồi về cân bằng.
   Dùng:  const rig = new NV.Rig(atlasImg, cutJson, 'nam'|'nu');
          mỗi khung: rig.update(dt, {moving, dist, dir, face});  rig.draw(ctx, x, y, {px: số px màn hình / 1 đơn vị});
          rig.startRoll(dur);  rig.events (mảng sự kiện 'step'|'land'|'rollStart', host đọc xong thì xoá). */
(function (G) {
  'use strict';
  const PI = Math.PI, TAU = PI * 2, D2R = PI / 180;
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), lerp = (a, b, t) => a + (b - a) * t;

  // ===== EASING (phi tuyến) =====
  const E = {
    linear: t => t,
    easeInQuad: t => t * t, easeOutQuad: t => 1 - (1 - t) * (1 - t),
    easeInOutQuad: t => t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2,
    easeInCubic: t => t * t * t, easeOutCubic: t => 1 - Math.pow(1 - t, 3),
    easeInOutCubic: t => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2,
    easeOutExpo: t => t >= 1 ? 1 : 1 - Math.pow(2, -10 * t),
    easeOutExpoK: (t, k = 6) => t >= 1 ? 1 : (1 - Math.pow(2, -k * t)) / (1 - Math.pow(2, -k)),   // bản mềm hơn: vẫn bùng nổ nhưng trải đủ vài khung hình
    easeOutBack: (t, s = 1.70158) => { const c = s + 1; return 1 + c * Math.pow(t - 1, 3) + s * Math.pow(t - 1, 2); },
    easeInBack: (t, s = 1.70158) => { const c = s + 1; return c * t * t * t - s * t * t; },
  };
  // keyframe: keys = [[t, v, easeCủaĐoạnKếT?], ...]; mỗi đoạn có easing riêng (mặc định easeInOutCubic) => nhịp nhanh-chậm rõ rệt
  function kf(t, keys) {
    if (t <= keys[0][0]) return keys[0][1];
    for (let i = 1; i < keys.length; i++) if (t <= keys[i][0]) {
      const a = keys[i - 1], b = keys[i], u = (t - a[0]) / (b[0] - a[0]);
      return lerp(a[1], b[1], (b[2] || E.easeInOutCubic)(u));
    }
    return keys[keys.length - 1][1];
  }

  // ===== LÒ XO GIẢM CHẤN (damped spring), tích phân nửa ẩn, chia nhỏ bước để ổn định =====
  class Spring {
    constructor(k, c, x = 0) { this.k = k; this.c = c; this.x = x; this.v = 0; this.acc = 0; }
    step(dt, target) {
      const n = Math.max(1, Math.ceil(dt / 0.004)), h = dt / n;
      for (let i = 0; i < n; i++) { this.acc = this.k * (target - this.x) - this.c * this.v; this.v += this.acc * h; this.x += this.v * h; }
      return this.x;
    }
    kick(v) { this.v += v; }
    set(x) { this.x = x; this.v = 0; this.acc = 0; }
  }

  // ===== Cấu hình hình học (đơn vị: bề ngang thân chính diện ~100) =====
  // s*: hệ số đổi px ảnh gốc -> đơn vị. Chỉnh ở đây nếu tỉ lệ đầu/thân/tay/chân chưa ưng.
  const CFG = {
    nam: { sB: 0.25, sH: 0.292, sA: 0.20, sF: 0.22, hAy: 1.00 },   // hAy: điểm neo đầu theo chiều cao đầu (0.8 cũ = cằm đè xuống ngực; càng gần 1 đầu càng cao)
    nu:  { sB: 0.30, sH: 0.250, sA: 0.20, sF: 0.22, hAy: 1.00, hSy: 4.5 },   // hSy: hạ đầu khi NHÌN NGANG (đơn vị, dương = xuống) để hết khe hở giữa cằm và thân nữ. 06/12/2026: cho nữ giống nam (đầu không lún xuống thân, thân gọn: sB 0.31 -> 0.30, hAy 0.91 -> 1.00)
  };
  const FOOT_H = 26, BODY_BOTTOM = -16;      // chân cao ~26, đáy thân cao hơn đất 16 (gấu áo phủ lên mu chân)
  const STRIDE_PX = 30;                      // chạy nước rút: quãng đường thế giới cho 1 vòng (2 bước)
  const STANCE = 0.46;                       // tỉ lệ thời gian chân chạm đất trong 1 chu kỳ chân (<0.5 => có pha bay)
  const ROLL_A = 0.17, ROLL_R = 0.80;        // lăn: [0,A] lấy đà cúi, [A,R] bung xoay 360 trên không, [R,1] tiếp đất nén + bật dậy
  const FLASH_LV = 5, FLASH_T = 0.42;        // nháy đỏ: 5 bậc đậm nhạt (cache texture), kéo dài 0,42s
  const HEAD_TILT = 0.07;                    // nhìn ngang: đầu cúi nhẹ về phía trước (radian, dương = cúi xuống)
  const HEAD_BACK = -0.03;                   // đầu nhìn ngang lệch so với cổ (tỉ lệ bề ngang đầu): càng âm đầu càng lùi sau
  // Thứ tự các loại trang bị khi bấm nút thử (id = hậu tố tên file ảnh). Loại mới ngoài danh sách tự nối vào cuối.
  const EQ_ORDER = ['la', 'da', 'xuong', 'dong', 'sat', 'vang', 'kimcuong', 'lucbao', 'osidan', 'dungnham'];   // thứ tự thật do người dùng chốt; id 'sat' = BẠC (người dùng đổi tên sắt -> bạc, giữ nguyên tên file)
  const CM_Y = -58;                          // tâm khối (đơn vị) quanh đó xoay khi lăn

  class Rig {
    constructor(atlas, cut, gender) {
      this.atlas = atlas; this.cut = cut; this.cache = new Map();
      this.setGender(gender || 'nam');
      this.eq = { giap: null, mu: null }; this.eqImg = null; this.eqCut = {}; this.eqTune = {};   // KHUÔN TRANG BỊ (xem setTrangBi / equip)
      this.dir = 0; this.face = 1; this.phase = 0; this.stepN = 0; this.t = 0; this.events = [];
      this.pxu = 0.34;                        // px thế giới / 1 đơn vị
      this.fT = 99; this.prevAt = 0; this.roll = null; this.wasMoving = false; this.prevAct = null; this.fallBase = 0; this.dLand = false; this.atkKick = false;
      const S = (k, c) => new Spring(k, c);
      this.s = {
        spd: S(70, 13),                       // 0 đứng -> 1 chạy (trộn tư thế)
        lean: S(190, 12), skew: S(160, 11),   // xoay + xiên trục thân theo hướng chạy
        by: S(420, 24), bx: S(260, 20), brot: S(260, 16),
        sq: S(300, 11),                       // nén/giãn (squash & stretch), ζ≈0.32 => bật nảy vượt lố rõ
        hy: S(170, 9), hx: S(150, 9), hrot: S(130, 8),     // đầu: lò xo mềm hơn thân => trễ + văng theo quán tính
        aA: S(150, 9), aB: S(150, 9),         // tay: lò xo mềm nhất => trễ ở điểm vung cao nhất
        tk: S(280, 22),                       // thu gọn tay chân khi lăn
        fb: S(220, 9),                        // nảy khi ngã chạm đất
        gd: S(260, 15),                       // ĐỠ: 0 thả -> 1 giơ tay chắn; ζ≈0.46 nên tay bật lên hơi vượt lố rồi đóng lại, thả thì rơi xuống nảy nhẹ
      };
      this.pose = null;
    }
    setGender(g) { this.g = g; this.c = CFG[g]; }

    // ---------- KHUÔN TRANG BỊ ----------
    // Giáp THAY thân, mũ THAY đầu (ảnh mũ đã gồm cả mặt). Tay/chân/vai/cổ giữ nguyên nên đổi đồ là đổi ngay.
    // setTrangBi(img, cat, chinh): nạp atlas tạo bởi tools/nv_trang_bi.py (cat = trang-bi-cat.json, chinh = trang-bi-chinh.json hoặc {}).
    // equip('giap' | 'mu', 'da' | null): mặc / cởi.   Món mới KHÔNG cần sửa code: chỉ cần ảnh + chạy lại tool.
    setTrangBi(img, cat, chinh) { this.eqImg = img; this.eqCut = cat.cut || {}; this.eqTune = chinh || {}; this.cache.clear(); }
    equip(slot, id) { this.eq[slot] = id && this.eqCut[slot + '_' + id + '_' + this.g + '_truoc'] ? id : null; }
    equipList(slot) {
      const found = new Set(); for (const k in this.eqCut) { const m = k.match(/^([a-z]+)_(.+)_(nam|nu)_[a-z]+$/); if (m && m[1] === slot) found.add(m[2]); }
      return [...EQ_ORDER.filter(i => found.has(i)), ...[...found].filter(i => !EQ_ORDER.includes(i))];
    }
    equipNext(slot) { const l = this.equipList(slot), i = l.indexOf(this.eq[slot]); this.eq[slot] = i + 1 < l.length ? l[i + 1] : null; return this.eq[slot]; }
    // Tên khung + hệ số vừa khít: ảnh trang bị được co/giãn cho VỪA KHÍT khung đầu/thân gốc (cùng giới, cùng góc nhìn), rồi chỉnh tay thêm bằng sc/dx/dy
    // trong trang-bi-chinh.json (khoá "giap_da_nam_truoc": {sc, dx, dy}; dx/dy tính theo bề ngang/cao của khung gốc).
    fitEq(slot, baseName, baseS, vn) {
      const id = this.eq[slot]; if (!id) return null;
      const name = slot + '_' + id + '_' + this.g + '_' + vn, r = this.eqCut[name], b = this.cut[baseName]; if (!r || !b) return null;
      const T = this.eqTune[name] || {}, bw = b[2] * baseS, bh = b[3] * baseS;
      return { name, s: Math.min(bw / r[2], bh / r[3]) * (T.sc || 1), dx: (T.dx || 0) * bw, dy: (T.dy || 0) * bh };
    }

    // ---------- texture (thu nhỏ nhiều bậc cho nét pixel không rỗ) ----------
    tex(name, dark, k, fl) {
      fl = fl | 0;
      const lvl = k < 0.5 ? Math.min(4, Math.floor(Math.log2(1 / k))) : 0, key = name + '|' + (dark ? 1 : 0) + '|' + lvl + '|' + fl;
      let t = this.cache.get(key); if (t) return t;
      const own = this.cut[name], r = own || this.eqCut[name], src = own ? this.atlas : this.eqImg; let c = document.createElement('canvas'); c.width = r[2]; c.height = r[3];
      let g = c.getContext('2d'); g.drawImage(src, r[0], r[1], r[2], r[3], 0, 0, r[2], r[3]);
      for (let i = 0; i < lvl; i++) {
        const n = document.createElement('canvas'); n.width = Math.max(1, c.width >> 1); n.height = Math.max(1, c.height >> 1);
        const ng = n.getContext('2d'); ng.imageSmoothingQuality = 'high'; ng.drawImage(c, 0, 0, n.width, n.height); c = n;
      }
      if (dark) { g = c.getContext('2d'); g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(28,18,40,0.30)'; g.fillRect(0, 0, c.width, c.height); }
      if (fl > 0) { g = c.getContext('2d'); g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(255,45,35,' + (fl / FLASH_LV * 0.72).toFixed(3) + ')'; g.fillRect(0, 0, c.width, c.height); }   // NHÁY ĐỎ khi bị thương
      t = { c, w: r[2], h: r[3] }; this.cache.set(key, t); return t;
    }

    startRoll(dur) {
      if (this.roll) return;
      this.roll = { t: 0, dur: dur || 0.36, landed: false, face: this.face, dir: this.dir };
      this.events.push({ type: 'rollStart' });
    }

    // ---------- CẬP NHẬT ----------
    // inp: {moving:bool, dist:px thế giới đã đi khung này, dir:0 trước|1 ngang|2 sau, face:±1}
    update(dt, inp) {
      dt = Math.min(dt, 1 / 20); this.t += dt;
      const s = this.s, u = this.pxu;
      if (!this.roll) { this.dir = inp.dir; this.face = inp.face; }
      const R = this.roll, face = R ? R.face : this.face, dir = R ? R.dir : this.dir;
      const moving = !!inp.moving && !R;
      // nhấc bước: bắt đầu chạy -> khung chạm đất số 1 (phase 0); dừng -> thân đổ tiếp theo quán tính
      if (moving && !this.wasMoving) { this.phase = 0; this.stepN = 0; s.lean.kick(-face * 3.5 * (dir === 1 ? 1 : 0)); s.sq.kick(5); s.hy.kick(-30); }
      if (!moving && this.wasMoving && !R) { s.lean.kick(face * 5 * (dir === 1 ? 1 : 0)); s.sq.kick(-4); s.hy.kick(-24); s.aA.kick(face * 3); s.aB.kick(-face * 3); }
      this.wasMoving = moving;
      const spd = s.spd.step(dt, moving ? 1 : 0);
      if (moving) {
        this.phase += inp.dist / STRIDE_PX;
        const n = Math.floor(this.phase * 2);
        if (n !== this.stepN) {                                   // CHÂN CHẠM ĐẤT -> thân phản ứng -> đầu/tay văng sau
          this.stepN = n; const sd = clamp(spd, 0, 1);
          s.sq.kick(5 * sd); s.by.kick(34 * sd); s.hy.kick(-10 * sd); s.aA.kick(((n & 1) ? 1 : -1) * 2.5); s.aB.kick(((n & 1) ? -1 : 1) * 2.5);
          this.events.push({ type: 'step', foot: n & 1 });
        }
        this.phase %= 1; if (this.stepN >= 2) this.stepN %= 2;
      }
      const ph = this.phase, sv = dir === 1, sgn = dir === 2 ? -1 : 1;
      // trạng thái mục tiêu
      let T = { by: 0, bx: 0, rot: 0, sq: 0, lean: 0, skew: 0, hy: 0, hx: 0, hrot: 0, aA: 0, aB: 0, tk: 0, ang: 0, lift: 0, pitch: 0 };
      // ---- IDLE: thở bằng keyframe bất đối xứng (hít chậm, thở ra nhanh hơn)
      const br = (this.t % 2.8) / 2.8, breath = kf(br, [[0, 0], [0.55, 1, E.easeInOutQuad], [1, 0, E.easeInOutCubic]]);
      T.sq = -0.07 * breath * (1 - spd); T.by = -0.8 * breath * (1 - spd);
      // ---- CHẠY NƯỚC RÚT
      const stepT = (ph * 2) % 1;                                  // 0 = chạm đất, ~0.46 = nhấc chân, bay tới 1
      const parity = Math.floor(ph * 2) & 1;                       // bước chẵn/lẻ
      T.by += spd * (1.4 + 2.6 * kf(stepT, [[0, 0], [0.22, 1, E.easeOutQuad], [0.62, -0.75, E.easeInOutQuad], [1, 0, E.easeInQuad]]));   // nhún nhẹ (trước 3.2+4.2 làm cả người lùn xuống)
      T.sq += spd * kf(stepT, [[0, 0.04], [0.22, 0.3, E.easeOutQuad], [0.62, -0.2, E.easeInOutQuad], [1, 0.04, E.easeInQuad]]);
      const sway = kf(ph, [[0, -1], [0.5, 1, E.easeInOutCubic], [1, -1, E.easeInOutCubic]]);
      if (sv) { T.lean = face * 8 * D2R * spd; T.skew = -face * 0.10 * spd; T.hrot = -face * 5 * D2R * spd; T.hx = -face * 6 * spd; T.hy = -3.5 * spd; }   // thân ngả ít hơn; đầu kéo ngược lại để vẫn nằm trên thân, mặt không gục xuống
      else { T.rot = sway * 4.5 * D2R * spd; T.bx = -sway * 2.2 * spd; T.hrot = -sway * 3 * D2R * spd; T.lean = 0; T.hy = -2 * spd; }
      // tay đánh chéo: dừng ở điểm cao nhất (hold), đổi chiều dứt khoát
      const armCurve = f => kf(f, [[0, -1], [0.1, -1], [0.5, 1, E.easeInOutCubic], [0.6, 1], [1, -1, E.easeInOutCubic]]);
      T.aA = spd * armCurve((ph + 0.5) % 1); T.aB = spd * armCurve(ph);
      // ---- LĂN
      if (R) {
        R.t += dt; const p = clamp(R.t / R.dur, 0, 1);
        if (p < ROLL_A) {                                          // LẤY ĐÀ: cúi thấp, ngả ngược hướng lăn, tay thu về sau
          const q = E.easeOutQuad(p / ROLL_A);
          T.sq = 1.15 * q; T.by = 5 * q; T.lean = -face * 13 * D2R * q * (sv ? 1 : 0); T.aA = T.aB = -0.9 * q; T.hy = 4 * q; T.tk = 0.25 * q;
        } else if (p < ROLL_R) {                                   // BÙNG NỔ: xoay 360 easeOutExpo, thu gọn, bật lên rồi rơi
          const q = (p - ROLL_A) / (ROLL_R - ROLL_A);
          T.ang = TAU * E.easeOutExpoK(Math.min(1, q / 0.9), 5.5);
          T.lift = 15 * kf(q, [[0, 0], [0.26, 1, E.easeOutQuad], [0.84, 0, E.easeInQuad], [1, 0]]);
          T.tk = kf(q, [[0, 0.25], [0.12, 1, E.easeOutCubic], [0.6, 1], [0.92, 0.35, E.easeInOutQuad], [1, 0.35]]);
          T.sq = kf(q, [[0, 1.0], [0.1, -0.35, E.easeOutQuad], [0.7, 0.2, E.easeInOutQuad], [1, 0.4]]); T.by = 0; T.aA = T.aB = 0; T.hy = 10 * T.tk;
        } else {                                                   // TIẾP ĐẤT: nén mạnh rồi bật dậy (lò xo vượt lố)
          const q = (p - ROLL_R) / (1 - ROLL_R);
          if (!R.landed) { R.landed = true; s.sq.kick(24); s.by.kick(90); s.hy.kick(-40); this.events.push({ type: 'land' }); }
          T.sq = 1.5 * (1 - E.easeOutCubic(q)); T.by = 6 * (1 - E.easeOutCubic(q)); T.tk = 0.35 * (1 - E.easeInOutQuad(q)); T.ang = 0;
          T.lean = face * 6 * D2R * (1 - q) * (sv ? 1 : 0);
        }
        if (p >= 1) { this.roll = null; this.phase = 0; }
        this.rollP = p;
      }
      // ---- ĐÁNH / BỊ THƯƠNG / CHẾT (act, at do game truyền vào)
      const act = R ? null : (inp.act || null), at = inp.at || 0; let shx = 0, shy = 0, hsh = 0;
      const reHit = act === 'hurt' && act === this.prevAct && inp.at < this.prevAt;   // bị đánh trúng lần nữa khi đang thương
      this.prevAt = inp.at || 0;
      if (reHit) { this.fT = 0; s.hy.kick(-50); s.sq.kick(12); }
      if (act !== this.prevAct) {                                   // vừa vào trạng thái mới => đá lò xo
        if (act === 'guard') { s.sq.kick(9); s.hy.kick(-26); s.by.kick(30); }
        if (act === 'hurt') { this.fT = 0;  s.lean.kick(-face * 16 * (sv ? 1 : 0)); s.brot.kick(-face * 5); s.sq.kick(16); s.hy.kick(-70); s.hrot.kick(face * 9); s.aA.kick(7); s.aB.kick(-7); }
        if (act === 'death') { s.sq.kick(10); s.hy.kick(-40); this.dLand = false; }
        this.atkKick = false; this.prevAct = act;
      }
      const atk = act === 'atk1' || act === 'atk2';
      s.aA.k = s.aB.k = atk ? (dir === 2 ? 1100 : 380) : 150; s.aA.c = s.aB.c = atk ? (dir === 2 ? 44 : 19) : 9;   // CHỈ nhìn sau: tay bám sát nhịp đòn (lò xo cứng) để thấy rõ nắm đấm đúng lúc ra đòn
      if (atk) {
        const p = clamp(at / (inp.atkT || 0.31), 0, 1), second = act === 'atk2';
        let sw, ln, sqT, lg;
        if (p < 0.28) { const q = E.easeOutQuad(p / 0.28); sw = -q; ln = -q; sqT = 0.7 * q; lg = -2 * q; }                                   // LẤY ĐÀ
        else if (p < 0.55) { const q = (p - 0.28) / 0.27; sw = lerp(-1, 1.3, E.easeOutBack(q, 1.2)); ln = lerp(-1, 1.2, E.easeOutCubic(q)); sqT = lerp(0.7, -0.55, E.easeOutCubic(q)); lg = lerp(-2, 7, E.easeOutCubic(q)); }   // BÙNG NỔ + VƯỢT LỐ
        else { const q = E.easeInOutCubic((p - 0.55) / 0.45); sw = lerp(1.3, 0, q); ln = lerp(1.2, 0, q); sqT = lerp(-0.55, 0, q); lg = lerp(7, 0, q); }   // FOLLOW-THROUGH
        if (p >= 0.28 && !this.atkKick) { this.atkKick = true; s.sq.kick(-9); s.hy.kick(-26); s.by.kick(-30); }
        const k = second ? 1.15 : 1, sd = second ? -1 : 1, strikerB = second && !sv;
        if (strikerB) { T.aB = sw; T.aA = ln * 0.4; } else { T.aA = sw; T.aB = ln * 0.4; }
        T.sq += sqT;
        if (sv) { T.lean = face * 16 * D2R * ln * k; T.bx = face * lg * k; T.skew = -face * 0.12 * ln; T.hrot = -face * 8 * D2R * ln; T.hx = face * 2 * ln; }
        else { T.rot = sd * -9 * D2R * ln * k; T.bx = sd * lg * 0.35; T.hy = -lg * 0.8; T.hrot = sd * 6 * D2R * ln; }
      }
      if (act === 'hurt') {
        const p = clamp(at / (inp.hurtT || 0.3), 0, 1), f = 1 - E.easeOutQuad(p);
        T.lean = -face * 15 * D2R * f * (sv ? 1 : 0); T.sq += 0.8 * f; T.hrot = face * 10 * D2R * f; T.aA = -0.7 * f; T.aB = 0.7 * f; T.tk = 0.15 * f;
        const e = Math.exp(-at * 5.5);                               // RUNG LẮC tắt dần (cộng trực tiếp, không qua lò xo để không bị lọc mất)
        shx = Math.cos(at * 85) * e * 3.4; shy = Math.cos(at * 100 + 1) * e * 1.6; hsh = -Math.cos(at * 85 + 0.6) * e * 2.2;
      }
      const dead = act === 'death';
      if (dead) {
        const b = clamp(at / 0.28, 0, 1), TL = 0.64;
        T.sq = 1.3 * E.easeOutQuad(b); T.by = 9 * E.easeOutQuad(b); T.tk = 0.3 * b; T.aA = -0.5 * b; T.aB = 0.5 * b; T.hy = 4 * b;   // KHỤY GỐI
        this.fallBase = E.easeInQuad(clamp((at - 0.22) / (TL - 0.22), 0, 1));                            // ĐỔ SẬP theo trọng lực
        if (at >= TL && !this.dLand) { this.dLand = true; s.fb.kick(-4.2); s.hy.kick(-90); s.aA.kick(10); s.aB.kick(-10); s.sq.kick(12); }
        const ph = at < TL ? 0.12 : 1, e = at < TL ? 1 : Math.exp(-(at - TL) * 5.2);
        shx = Math.cos(at * 70) * e * 3.6 * ph; shy = Math.cos(at * 90 + 2) * e * 1.8 * ph; hsh = -Math.cos(at * 70 + 0.8) * e * 2.6 * ph;
      } else { this.fallBase += (0 - this.fallBase) * (1 - Math.exp(-9 * dt)); this.dLand = false; }
      const fallAng = -face * (this.fallBase * PI / 2 + s.fb.step(dt, 0));
      // ---- ĐỠ: hạ thấp trọng tâm, ngả người nhẹ ra sau, đầu rụt; tay/chân do hàm draw trộn theo gd
      const gdv = s.gd.step(dt, act === 'guard' ? 1 : 0), gb = clamp(gdv, 0, 1);
      if (gb > 0.002) {
        const sw = sv ? 1 : 0;
        T.sq = lerp(T.sq, 0.45 + 0.05 * breath, gb); T.by = lerp(T.by, 2.5, gb);
        T.lean = lerp(T.lean, -face * 6 * D2R * sw, gb); T.skew = lerp(T.skew, 0, gb); T.rot = lerp(T.rot, 0, gb); T.bx = lerp(T.bx, -face * 1.5 * sw, gb);
        T.hy = lerp(T.hy, 3.5, gb); T.hx = lerp(T.hx, 0, gb); T.hrot = lerp(T.hrot, 0, gb);
      }
      // ---- NHÁY ĐỎ khi bị thương: 2 nhịp sáng (sáng - tắt - sáng) rồi tan dần
      this.fT += dt;
      const flash = this.fT < FLASH_T ? kf(this.fT, [[0, 1], [0.09, 1], [0.15, 0.05, E.easeInOutQuad], [0.21, 0.05], [0.27, 0.9, E.easeOutQuad], [0.32, 0.9], [FLASH_T, 0, E.easeInOutQuad]]) : 0;
      // ---- lò xo bám mục tiêu
      const bY = s.by.step(dt, T.by) + shy, bX = s.bx.step(dt, T.bx) + shx, bR = s.brot.step(dt, T.rot), sq = s.sq.step(dt, T.sq);
      const lean = s.lean.step(dt, T.lean), skew = s.skew.step(dt, T.skew), tk = s.tk.step(dt, T.tk);
      // quán tính: gia tốc của thân kéo ngược đầu (đầu trễ 1-2 khung, văng sau)
      s.hy.kick(-s.by.acc * dt * 0.55); s.hx.kick(-s.bx.acc * dt * 0.5 - s.lean.acc * dt * 10 * (sv ? face : 0)); s.hrot.kick(-(s.brot.acc + s.lean.acc) * dt * 0.7);
      const hY = s.hy.step(dt, T.hy), hX = s.hx.step(dt, T.hx) + hsh, hR = s.hrot.step(dt, T.hrot);
      s.aA.kick(-s.by.acc * dt * 0.0016); s.aB.kick(-s.by.acc * dt * 0.0016);
      const aA = s.aA.step(dt, T.aA), aB = s.aB.step(dt, T.aB);
      // ---- CHÂN (bám đất, không lò xo; trộn với tư thế thu gọn)
      const Sx = STRIDE_PX * STANCE / u;                           // quãng chân lùi trong pha chạm đất (đơn vị) = quãng thân tiến => không trượt
      const foot = f => {                                          // f: pha riêng của chân 0..1
        if (f < STANCE) return { x: Sx / 2 - Sx * (f / STANCE), y: 0, rot: 0, st: true };
        const v = (f - STANCE) / (1 - STANCE);
        const x = -Sx / 2 + Sx * E.easeOutBack(E.easeInOutCubic(v), 0.9);        // vươn quá nhẹ rồi hạ đúng điểm chạm
        const lf = v < 0.55 ? E.easeOutCubic(v / 0.55) : 1 - E.easeInCubic((v - 0.55) / 0.45);
        return { x, y: -10 * lf, rot: (v < 0.5 ? 1 : -1) * 0.35 * Math.sin(Math.PI * v) , st: false };
      };
      const fA = foot(ph), fB = foot((ph + 0.5) % 1);
      this.pose = { spd, bY, bX, bR, sq, lean, skew, hY, hX, hR, aA, aB, tk, fA, fB, ang: T.ang, lift: T.lift, face, dir, sv, sgn, ph, Sx, fall: fallAng, atk, gd: gdv, flash };
    }

    // ---------- VẼ ----------
    // ctx: đã ở hệ toạ độ thế giới; (x,y) = điểm chạm đất giữa 2 chân. opts.px = px màn hình / 1 đơn vị (để thu nhỏ texture chuẩn)
    draw(ctx, x, y, opts) {
      const P = this.pose; if (!P) return;
      const u = this.pxu, px = (opts && opts.px) || u, g = this.g, c = this.c, Sx = P.Sx;
      const view = P.dir;
      let v = view;                                               // hướng sprite thực dùng (lăn trước/sau lật sang mặt kia)
      let flipY = 1;
      if (this.roll && !P.sv) { const cs = Math.cos(P.ang); if (cs < 0) { v = view === 0 ? 2 : 0; } flipY = Math.max(0.28, Math.abs(cs)) * (cs < 0 ? -1 : 1); if (Math.abs(cs) < 0.28) flipY = 0.28 * (cs < 0 ? -1 : 1); }
      const vn = ['truoc', 'ngang', 'sau'][v], fa = P.face;
      const sit = !!(opts && opts.sit);                          // ngồi trên thú cưỡi: không vẽ chân
      const body = this.cut['than_' + g + '_' + vn], head = this.cut['dau_' + g + '_' + vn];
      const bw = body[2] * c.sB, bh = body[3] * c.sB;
      ctx.save();
      ctx.translate(x, y); ctx.scale(u, u);
      ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
      if (P.fall) ctx.rotate(P.fall);                             // ngã: xoay quanh chân
      if (this.roll) {                                            // xoay quanh tâm khối + bật lên
        ctx.translate(0, -P.lift);
        if (P.sv) { ctx.translate(0, CM_Y); ctx.rotate(P.ang * fa); ctx.translate(0, -CM_Y); }
        else { ctx.translate(0, CM_Y); ctx.scale(1, flipY); ctx.translate(0, -CM_Y); }
      }
      const part = (name, s, ax, ay, o) => {
        const t = this.tex(name, o.dark, s * px, FL), ww = t.w * s, hh = t.h * s;
        ctx.save(); ctx.translate(o.x, o.y); if (o.rot) ctx.rotate(o.rot);
        if (o.sk) ctx.transform(1, 0, o.sk, 1, 0, 0);
        ctx.scale((o.sx || 1) * (o.flip || 1), o.sy || 1);
        ctx.drawImage(t.c, 0, 0, t.c.width, t.c.height, -ax * ww, -ay * hh, ww, hh);
        ctx.restore();
      };
      // --- thân: tâm đáy neo ở (bX, BODY_BOTTOM + bY); biến dạng nén/xiên/xoay quanh đáy => chân đứng yên
      const sqy = 1 - 0.17 * P.sq, sqx = 1 + 0.13 * P.sq;
      const bAx = P.bX, bAy = BODY_BOTTOM + P.bY, brot = P.bR + P.lean * 1.0;
      const bm = (lx, ly) => {                                    // điểm cục bộ (so với tâm đáy thân) -> toạ độ nhân vật, qua đúng ma trận của thân
        let ax = lx * sqx, ay = ly * sqy; ax += P.skew * ay;
        const cs = Math.cos(brot), sn = Math.sin(brot);
        return [bAx + ax * cs - ay * sn, bAy + ax * sn + ay * cs];
      };
      // điểm gắn (tỉ lệ theo sprite thân)
      // Nhìn ngang: vai nằm đúng LỖ TAY ÁO của sprite thân (đo từ ảnh: nữ lỗ ở x=0.286,y=0.248 của sprite => lệch -0.214 so với tâm; nam không có lỗ, đặt ở vai ~ -0.12)
      const SK1 = g === 'nu' ? { a: -0.214, b: -0.17, y: 0.25 } : { a: -0.12, b: -0.09, y: 0.23 };
      // GIÁP VAI: món nào có giáp vai thì khai báo trong trang-bi-chinh.json, khoá "_vai": {"<loai>_<nam|nu>_<truoc|ngang|sau>": {...}}:
      //   nhìn trước/sau: {x: độ rộng điểm gắn tay (mặc định 0.47), y: độ cao (0.15), behind: true = tay vẽ SAU giáp, giáp vai che đầu tay}
      //   nhìn ngang: {a: x tay gần, b: x tay xa, y: độ cao, behind}  (số âm = lùi về sau lưng, như SK1)
      const VAI = (this.eq.giap && this.eqTune._vai && this.eqTune._vai[this.eq.giap + '_' + g + '_' + vn]) || null;
      const SX = VAI && VAI.x != null ? VAI.x : (this.eq.giap ? 0.40 : 0.47), SY = VAI && VAI.y != null ? VAI.y : 0.15;
      if (VAI && v === 1) { if (VAI.a != null) SK1.a = VAI.a; if (VAI.b != null) SK1.b = VAI.b; if (VAI.y != null) SK1.y = VAI.y; }
      const SOCK = {
        0: { a: [-SX, SY], b: [SX, SY], neck: [0, 0.10] },
        2: { a: [-SX, SY], b: [SX, SY], neck: [0, 0.10] },
        1: { a: [SK1.a, SK1.y], b: [SK1.b, SK1.y], neck: [0, 0.10] },
      }[v];
      const sock = (k) => bm(SOCK[k][0] * bw * (v === 1 ? fa : 1), -bh + SOCK[k][1] * bh);
      const neck = bm(SOCK.neck[0] * bw * (v === 1 ? fa : 1), -bh + SOCK.neck[1] * bh);
      const sArm = c.sA, sFoot = c.sF, GD = P.gd, FL = Math.round(clamp(P.flash, 0, 1) * FLASH_LV);
      // --- tay: tay A = tay "gần/trái", B = tay "xa/phải"
      const armNode = (k, sw, near) => {
        let [ax, ay] = sock(k); const tkk = P.tk;
        const nm = 'tay_' + vn + '_' + (k === 'a' ? 'a' : 'b');
        if (v === 1) {                                            // nghiêng: xoay quanh vai, vung trước/sau; lúc lăn gập ôm thân
          const ang = (sw > 0 ? sw * 82 : sw * 64) * D2R;
          let rot = -ang * fa;
          rot = lerp(rot, -fa * 55 * D2R, tkk);
          const fore = clamp(sw, 0, 1); let sy = lerp(1 - 0.2 * fore, 0.72, tkk);
          if (GD > 0.002) { rot = lerp(rot, -fa * (near ? 72 : 64) * D2R, GD); sy = lerp(sy, near ? 0.9 : 0.82, GD); }   // ĐỠ: cả 2 tay giơ chếch lên trước mặt
          return { name: nm, x: ax, y: ay, rot: rot + P.bR * 0.3, sy, sx: 1, flip: fa, dark: !near, ax: 0.5, ay: 0.10 };
        }
        const d = sw * P.sgn;                 // chiều sâu giả: tay đưa ra trước (về phía camera nếu nhìn thẳng) to + thấp hơn
        const out = k === 'a' ? -1 : 1;
        let rot = out * (-4 * D2R - 8 * D2R * Math.max(0, d));
        rot = lerp(rot, -out * 28 * D2R, tkk);
        const pk = P.atk ? Math.max(0, d) : 0;                    // đòn đánh nhìn thẳng/sau: tay móc chéo vào thân, to và lao về phía trước
        rot += -out * 38 * D2R * pk; ax -= out * 7 * pk;
        let sy = lerp((1 - 0.16 * Math.abs(sw)) * (1 + 0.1 * d), 0.7, tkk), sx = 1 + 0.1 * d + 0.22 * pk, gy = 0;
        if (GD > 0.002) {                                         // ĐỠ: nhìn trước = 2 tay bắt chéo trước ngực; nhìn sau = khuỷu tay xòe nhẹ ra 2 bên (phần còn lại khuất sau thân)
          if (v === 0) { rot = lerp(rot, out * 98 * D2R, GD); sy = lerp(sy, 0.95, GD); sx = lerp(sx, 1.05, GD); gy = 17; }
          else { rot = lerp(rot, -out * 28 * D2R, GD); sy = lerp(sy, 0.78, GD); gy = -3; }
        }
        if (P.atk && GD < 0.002 && tkk < 0.05) {                  // ĐẤM nhìn trước/sau: tay duỗi vào chiều sâu (không móc chéo): nhìn trước = tay tiến về phía camera (ngắn lại, nắm đấm to lên, vào giữa ngực); nhìn sau = tay đi xa (nhỏ lại, hơi nâng, vào giữa lưng)
          const f = clamp(sw, -1, 1.3), fw = Math.max(0, f), bk = Math.max(0, -f);
          const fs = Math.max(0, fw - 0.25) / 1.05;                   // chỉ tay ra đòn (fw lớn) mới đấm hẳn; tay kia (fw nhỏ) chỉ hơi nhích
          if (P.sgn > 0) { rot = out * 14 * D2R * fs - out * 30 * D2R * bk; sy = 1 - 0.36 * fs - 0.28 * bk; sx = 1 + 0.55 * fs - 0.1 * bk; ax -= out * 5 * fs; ay += -5 * bk + 8 * fs; }
          else { rot = -out * 52 * D2R * fs - out * 20 * D2R * bk; sy = 1 - 0.1 * fs + 0.08 * bk; sx = 1 + 0.1 * fs + 0.14 * bk; ax += out * 1 * fs; ay += -2 * fs + 6 * bk; }   // nhìn sau: tay ra đòn giơ chếch ra ngoài ngang vai (thấy rõ nắm đấm bên hông), lấy đà thì hạ thấp/lùi về phía camera
          return { name: nm, x: ax, y: ay, rot, sy, sx, ax: 0.5, ay: 0.10 };
        }
        return { name: nm, x: ax, y: ay + 5.5 * d + 9 * pk - tkk * 6 + gy * GD, rot, sy, sx, ax: 0.5, ay: 0.10 };
      };
      // --- chân
      const restX = v === 1 ? 5 : 14, tkX = v === 1 ? 3 : 8;
      const footNode = (f, side, near) => {                       // side: -1 trái / +1 phải (trước/sau); near: chân gần (ngang)
        const w = this.cut[v === 1 ? 'chan_ngang' : ('chan_' + vn + '_' + (side < 0 ? 'a' : 'b'))];
        const spd = P.spd, tkk = P.tk;
        let ox, oy, rot = 0, sc = 1;
        if (v === 1) {
          ox = lerp((near ? 1 : -1) * (4 + 5 * GD), f.x, spd); oy = lerp(0, f.y, spd);
          ox = lerp(ox, (near ? 1 : -1) * tkX, tkk); oy = lerp(oy, -22, tkk);
          return { name: 'chan_ngang', x: ox * fa, y: -2 + oy, rot: rot, flip: fa, dark: !near, ax: 0.5, ay: 1, w: w, z: near ? 1 : 0, sc: 1 };
        }
        const D = clamp(f.x / (Sx / 2), -1, 1) * spd * P.sgn;     // chiều sâu: bước tới = lại gần camera (nhìn thẳng) hoặc đi xa (nhìn sau)
        ox = side * (restX + 5 * GD); oy = 6.5 * D + f.y * spd; sc = 1 + 0.13 * D;
        ox = lerp(ox, side * tkX, tkk); oy = lerp(oy, -22, tkk);
        return { name: 'chan_' + vn + '_' + (side < 0 ? 'a' : 'b'), x: ox, y: -2 + oy, rot: 0, sy: sc, sx: sc, dark: false, ax: 0.5, ay: 1, z: D };
      };
      let list = [];
      const ARM_A = armNode('a', P.aA, true), ARM_B = armNode('b', P.aB, v !== 1);
      const FOOT_A = footNode(P.fA, -1, true), FOOT_B = footNode(P.fB, 1, false);
      const drawN = (n, s) => part(n.name, s, n.ax, n.ay, n);
      if (v === 1) {
        const near = ARM_A, far = ARM_B; far.dark = true; near.dark = false;
        if (GD <= 0.45) drawN(far, sArm);
        if (!sit) { drawN(FOOT_B, sFoot); drawN(FOOT_A, sFoot); }
      } else {
        if (!sit) { const fs = [FOOT_A, FOOT_B].sort((a, b) => a.z - b.z); fs.forEach(f => drawN(f, sFoot)); }
      }
      // ĐỠ: nhìn trước/nghiêng thì tay vẽ SAU đầu (chắn trước mặt/ngực); nhìn sau thì tay vẽ TRƯỚC thân (khuất sau thân)
      const gOn = GD > 0.45, vaiBehind = !!(VAI && VAI.behind) && !gOn && !P.atk, armsBehind = (gOn && v === 2) || (vaiBehind && v !== 1), armsAfterHead = gOn && v !== 2;
      const drawArms = () => { if (v === 1) drawN(ARM_A, sArm); else { drawN(ARM_A, sArm); drawN(ARM_B, sArm); } };
      if (armsBehind) drawArms();
      // thân
      const fG = this.fitEq('giap', 'than_' + g + '_' + vn, c.sB, vn);          // giáp (nếu có) thay thân
      if (fG) part(fG.name, fG.s, 0.5, 1, { x: bAx + fG.dx, y: bAy + fG.dy, rot: brot, sk: P.skew, sx: sqx, sy: sqy, flip: v === 1 ? fa : 1 });
      else part('than_' + g + '_' + vn, c.sB, 0.5, 1, { x: bAx, y: bAy, rot: brot, sk: P.skew, sx: sqx, sy: sqy, flip: v === 1 ? fa : 1 });
      // tay đè lên thân (che hốc vai)
      if (!armsBehind && !armsAfterHead) drawArms();
      // đầu: gắn cổ, lệch về phía trước khi nghiêng 3/4, trễ + văng theo lò xo; đáy cằm phủ lên cổ áo
      const hs = c.sH, hh = head[3] * hs, hw = head[2] * hs;
      const shift = v === 1 ? HEAD_BACK * hw * fa : 0;     // nhìn ngang: đầu THỤT về phía sau (âm = lùi), mặt chỉ nhô khỏi ngực một chút
      const fM = this.fitEq('mu', 'dau_' + g + '_' + vn, hs, vn);                // mũ (nếu có) thay đầu
      const hopt = { x: neck[0] + P.hX + shift, y: neck[1] + P.hY + 3 + (P.tk * 8), rot: brot * 0.5 + P.hR + (v === 1 ? HEAD_TILT * fa : 0) + P.tk * (v === 1 ? 0.35 * fa : 0), sx: 1 + (sqx - 1) * 0.5, sy: 1 + (sqy - 1) * 0.6, flip: v === 1 ? fa : 1 };
      if (v === 1 && c.hSy) hopt.y += c.hSy;                                    // nhìn ngang: hạ đầu cho khít thân (chỉ nữ)
      if (fM) { hopt.x += fM.dx; hopt.y += fM.dy; part(fM.name, fM.s, 0.5, c.hAy, hopt); } else part('dau_' + g + '_' + vn, hs, 0.5, c.hAy, hopt);
      if (armsAfterHead) { if (v === 1) drawN(ARM_B, sArm); drawArms(); }
      ctx.restore();
    }
  }
  G.NV = { Rig, Spring, E, kf, CFG, STRIDE_PX };
})(window);
