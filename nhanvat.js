/* NHÂN VẬT MỚI (07/12/2026): chibi trọc, MỘT kiểu hình duy nhất (không trước/sau/ngang), thay hẳn rig modular cũ.
   Ảnh: assets/nhan-vat/nv-moi.png + nv-moi.json (cắt từ ảnh gốc bằng tools/nv_moi_cat.py): đầu, thân, 2 tay, 2 chân.
   Chuyển động làm bằng code (xoắn thân, dang tay, nhún, đá), tham khảo video game mẫu:
     - Chạy: thân xoay giữa "bè ra trước" (hai tay dang rộng) và "hẹp lại" (tay khép, chân sải), nhún lên mỗi bước, đầu nghiêng theo hướng chạy.
     - Đánh: ĐÁ (ngả người ra sau, đá chân về phía trước, giống động tác đào đất của game mẫu).
   Giữ nguyên cách game.js gọi:  new NV.Rig(img, json);  rig.update(dt, inp);  rig.draw(ctx, x, y, {px, sit});  rig.startRoll(dur);
   rig.roll, rig.events, rig.pose.lift, rig.pxu, rig.dir, rig.face, rig.bodyBottom.  Các hàm giới tính / trang bị để RỖNG (chưa dùng). */
(function (G) {
  'use strict';
  const PI = Math.PI, TAU = PI * 2, D2R = PI / 180;
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), lerp = (a, b, t) => a + (b - a) * t;
  const eo = t => 1 - Math.pow(1 - clamp(t, 0, 1), 3), ei = t => { t = clamp(t, 0, 1); return t * t; }, eio = t => { t = clamp(t, 0, 1); return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; };
  const K = 173 / 853;                      // đơn vị rig / px ảnh gốc: người cao ~173 đơn vị (như rig cũ, RIG_PXU 0,30 => ~52 px thế giới)
  const STRIDE_PX = 44;                     // quãng đường thế giới cho 1 vòng chạy (2 bước)
  const HIP_L = [445, 1003], HIP_R = [715, 1003], SH_L = [390, 765], SH_R = [772, 768], NECK = [575, 702], WAIST = [585, 990];
  const CW = 240, CHH = 240, FY = 200;      // bản vẽ tạm: rộng/cao (đơn vị), đất cách đỉnh FY

  class Rig {
    constructor(img, cut) {
      this.img = img; this.cut = cut; this.c = cut._chung;
      this.g = 'nam'; this.eq = { giap: null, mu: null };
      this.pxu = 0.30; this.dir = 1; this.face = 1; this.roll = null; this.events = [];
      this.pose = { lift: 0 };
      this.bodyBottom = (this.c.yFoot - 1005) * K;                 // đáy thân cao hơn đất (đơn vị), game dùng khi ngồi lên thú
      this.ph = 0; this.mv = 0; this.t = 0; this.lean = 0; this.hx = 0; this.lastStep = 0;
      this.off = document.createElement('canvas'); this.og = this.off.getContext('2d');
    }
    setGender() {} equipNext() {} equip() {} setTrangBi() {} equipList() { return []; }
    startRoll(dur) { this.roll = { t: 0, dur }; }
    update(dt, inp) {
      this.t += dt; this.face = inp.face || 1; this.inp = inp;
      this.mv += ((inp.moving ? 1 : 0) - this.mv) * Math.min(1, dt * 16);
      if (inp.moving) {
        const before = this.ph; this.ph += inp.dist / STRIDE_PX;
        if (Math.floor(this.ph * 2) !== Math.floor(before * 2)) this.events.push('step');
      } else this.ph += (Math.round(this.ph * 2) / 2 - this.ph) * Math.min(1, dt * 10);        // dừng: chân về khung chạm đất gần nhất
      this.lean += ((inp.moving ? this.face : 0) - this.lean) * Math.min(1, dt * 12);
      if (this.roll) { this.roll.t += dt; if (this.roll.t >= this.roll.dur) this.roll = null; }
    }
    // --- vẽ 1 bộ phận: pivot theo toạ độ ảnh gốc, tx/ty dịch (đơn vị), rot (rad), sx/sy co giãn quanh pivot ---
    part(g, name, pv, tx, ty, rot, sx, sy) {
      const m = this.cut[name], c = this.c;
      g.save();
      g.translate((pv[0] - c.xc) * K + tx, (pv[1] - c.yFoot) * K + ty);
      if (rot) g.rotate(rot); if (sx !== 1 || sy !== 1) g.scale(sx, sy);
      g.drawImage(this.img, m.ax, m.ay, m.aw, m.ah, (m.sx - pv[0]) * K, (m.sy - pv[1]) * K, m.sw * K, m.sh * K);
      g.restore();
    }
    draw(ctx, x, y, opts) {
      const o = opts || {}, px = o.px || this.pxu * 2, sit = !!o.sit, inp = this.inp || {}, act = inp.act, f = this.face;
      const cw = Math.ceil(CW * px), ch = Math.ceil(CHH * px);
      if (this.off.width !== cw || this.off.height !== ch) { this.off.width = cw; this.off.height = ch; }
      const g = this.og; g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, cw, ch);   // xoá TRƯỚC khi đặt phép biến đổi (lỗi cũ: để lại bóng mờ)
      g.setTransform(px, 0, 0, px, CW / 2 * px, FY * px); g.imageSmoothingEnabled = true;
      // ----- tư thế (đơn vị / rad) -----
      let hop = 0, bodyRot = 0, bsx = 1, bsy = 1, dx = 0, lift = 0;
      let aL = 12 * D2R, aR = -12 * D2R, aLy = 0, aRy = 0;       // góc tay (dương = tay trái dang ra; tay phải ngược dấu)
      let lLy = 0, lRy = 0, lLx = 0, lRx = 0, lLr = 0, lRr = 0;
      let headX = 0, headY = 0, headR = 0, flash = 0, rotAll = 0, rotCy = -70, fall = 0;
      const mv = this.mv, p = this.ph * TAU, s = Math.sin(p), c2 = Math.cos(p);
      const br = 0.5 + 0.5 * Math.sin(this.t * 2.6);              // thở
      // đứng thở
      headY = -0.8 * br; bsy = 1 + 0.012 * br; aL += 3 * D2R * br; aR -= 3 * D2R * br;
      if (mv > 0.01 && !sit && act !== 'roll' && act !== 'death') {  // chạy: xoắn thân + dang tay + nhún
        const tw = 0.5 + 0.5 * Math.cos(2 * p);                   // 1 = bè ra trước (tay dang), 0 = hẹp lại (tay khép, chân sải)
        hop = Math.abs(s) * 5.5 * mv;
        bsx = lerp(1, 0.80 + 0.20 * tw, mv);
        aL = lerp(aL, (16 + 40 * tw * (0.62 + 0.38 * s)) * D2R, mv);
        aR = lerp(aR, -(16 + 40 * tw * (0.62 - 0.38 * s)) * D2R, mv);
        lLy = -Math.max(0, s) * 7 * mv; lRy = -Math.max(0, -s) * 7 * mv;
        lLx = (-2 + 3.5 * s) * mv; lRx = (2 + 3.5 * s) * mv; lLr = -0.22 * s * mv; lRr = -0.22 * s * mv;
        bodyRot = this.lean * 0.07 * mv; headX = this.lean * 3.5 * mv; headR = this.lean * 0.10 * mv; headY += -hop * 0.35 + Math.sin(2 * p) * 0.8 * mv;
      } else if (mv > 0.01 && sit) { hop = 0; }
      const at = inp.at || 0, atkT = inp.atkT || 0.31, hurtT = inp.hurtT || 0.3;
      if (act === 'atk1' || act === 'atk2') {                      // ĐÁ: ngả ra sau -> đá chân phía trước -> thu về
        const q = clamp(at / atkT, 0, 1);
        const wind = eo(q / 0.32), strike = q < 0.32 ? 0 : eo((q - 0.32) / 0.2), back = q < 0.55 ? 0 : eio((q - 0.55) / 0.45);
        const kick = strike * (1 - back), prep = wind * (1 - strike);
        const hi = act === 'atk2' ? 1.18 : 1;
        bodyRot = -f * (0.16 * prep - 0.10 * kick) * 1.0; dx = f * (-3 * prep + 7 * kick); hop = 3 * kick;
        headX = -f * 2 * prep + f * 3 * kick; headR = f * (-0.10 * prep + 0.08 * kick);
        aL = (30 + 28 * kick) * D2R; aR = -(30 + 28 * kick) * D2R; aLy = aRy = -3 * kick;
        const swing = f * -1 * (1.15 * kick + 0.35 * prep) * hi, sw = swing, upL = -6 * kick * hi;   // chân đá quay về phía trước (góc âm = hướng +x)
        if (f > 0) { lRr = sw; lRy = upL - 2 * prep; lRx = 4 * kick; lLy = 0; } else { lLr = sw; lLy = upL - 2 * prep; lLx = -4 * kick; lRy = 0; }
        if (act === 'atk2') { bodyRot *= 1.2; }
      } else if (act === 'hurt') {
        const q = clamp(at / hurtT, 0, 1), k = Math.sin(q * PI);
        bodyRot = -f * 0.30 * k; dx = -f * 5 * k; headR = -f * 0.18 * k; headX = -f * 3 * k; bsy = 1 - 0.07 * k; bsx = 1 + 0.06 * k;
        aL = (50 * k + 12) * D2R; aR = -(50 * k + 12) * D2R; flash = 0.75 * (1 - q * 0.85) * (q < 0.9 ? 1 : 0);
      } else if (act === 'guard') {
        bsy = 0.92; bsx = 1.04; aL = -34 * D2R; aR = 34 * D2R; aLy = aRy = -9; headY += 2; lLx = -3; lRx = 3;
      } else if (act === 'death') {
        const q = clamp(at / 0.55, 0, 1); fall = eo(q) * (PI / 2) * -f;
        const bounce = q >= 1 ? Math.max(0, Math.sin((at - 0.55) * 14)) * Math.exp(-(at - 0.55) * 5) * 0.06 : 0;
        fall += bounce * -f; aL = aR = 0; aL = 70 * D2R * eo(q); aR = -70 * D2R * eo(q); rotCy = 0;
      }
      if (this.roll) {                                             // LĂN: cúi gập, quay tròn 360 độ trên không, tiếp đất
        const q = clamp(this.roll.t / this.roll.dur, 0, 1);
        rotAll = f * TAU * eio(clamp((q - 0.1) / 0.75, 0, 1)); lift = Math.sin(q * PI) * 16; bsy = 0.82; bsx = 1.05;
        aL = 40 * D2R; aR = -40 * D2R; lLy = lRy = -4; hop = lift * 0.6;
      }
      this.pose.lift = lift;
      // ----- ghép -----
      g.save();
      if (fall) { g.rotate(fall); }
      if (rotAll) { g.translate(0, rotCy); g.rotate(rotAll); g.translate(0, -rotCy); }
      g.translate(dx, -hop);
      if (!sit) {
        this.part(g, 'chanT', HIP_L, lLx, lLy, lLr, 1, 1);
        this.part(g, 'chanP', HIP_R, lRx, lRy, lRr, 1, 1);
      }
      // thân (xoay quanh eo, co giãn ngang để "xoắn")
      g.save();
      g.translate((WAIST[0] - this.c.xc) * K, (WAIST[1] - this.c.yFoot) * K); if (bodyRot) g.rotate(bodyRot); g.scale(bsx, bsy); g.translate(-(WAIST[0] - this.c.xc) * K, -(WAIST[1] - this.c.yFoot) * K);
      this.part(g, 'than', WAIST, 0, 0, 0, 1, 1);
      this.part(g, 'tayT', SH_L, 0, aLy, aL, 1, 1);
      this.part(g, 'tayP', SH_R, 0, aRy, aR, 1, 1);
      this.part(g, 'dau', NECK, headX, headY, headR, 1, 1);
      g.restore();
      g.restore();
      if (flash > 0.01) { g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(255,40,40,' + flash + ')'; g.fillRect(0, 0, cw, ch); g.globalCompositeOperation = 'source-over'; }
      const wpx = this.pxu;                                        // vẽ vào thế giới: 1 đơn vị = pxu px thế giới
      ctx.drawImage(this.off, 0, 0, cw, ch, x - CW / 2 * wpx, y - FY * wpx, CW * wpx, CHH * wpx);
    }
  }
  G.NV = { Rig, STRIDE_PX };
})(window);
