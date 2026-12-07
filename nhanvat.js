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
  const STRIDE_PX = 150;                     // quãng đường thế giới cho 1 vòng chạy (2 bước)
  const HIP_L = [445, 1003], HIP_R = [715, 1003], SH_L = [390, 765], SH_R = [772, 768], NECK = [575, 702], WAIST = [585, 990];
  // 8 khung chạy (lấy từ video quay chậm; chạy sang phải thì ph tăng; aL>0 = tay trái dang ra, aR<0 = tay phải dang ra)
  // A: bè ra trước, 1 tay giơ cao 1 tay thấp | B: nhún lên, chân nhấc | C: thân HẸP có nét chấm, chân SẢI rộng | D: hẹp, chân sải vừa. 4 khung sau = đối xứng (đổi tay/chân)
  const RUN = [
    { hop: 0, bsx: 1.00, seam: false, aL: 58, aR: -100, aLy: 0, aRy: -3, lLx: -6, lRx: 6, lLy: 0, lRy: -2, lLr: 0, lRr: 0, lean: 0.05 * 57, hx: 3, hr: 6, hy: 0 },
    { hop: 4, bsx: 0.96, seam: false, aL: 34, aR: -62, aLy: 0, aRy: 0, lLx: -3, lRx: 4, lLy: -6, lRy: 0, lLr: 0, lRr: 0, lean: 0.04 * 57, hx: 3, hr: 6, hy: -1 },
    { hop: 0, bsx: 0.72, seam: true, aL: 8, aR: -8, aLy: 0, aRy: 0, lLx: -10, lRx: 10, lLy: 0, lRy: 0, lLr: 22, lRr: -22, lean: 0.10 * 57, hx: 6, hr: 9, hy: 1 },
    { hop: 2, bsx: 0.78, seam: true, aL: 10, aR: -10, aLy: 0, aRy: 0, lLx: -5, lRx: 5, lLy: -2, lRy: 0, lLr: 12, lRr: -12, lean: 0.08 * 57, hx: 5, hr: 8, hy: 0 },
    { hop: 0, bsx: 1.00, seam: false, aL: 100, aR: -58, aLy: -3, aRy: 0, lLx: -6, lRx: 6, lLy: -2, lRy: 0, lLr: 0, lRr: 0, lean: 0.05 * 57, hx: 3, hr: 6, hy: 0 },
    { hop: 4, bsx: 0.96, seam: false, aL: 62, aR: -34, aLy: 0, aRy: 0, lLx: -4, lRx: 3, lLy: 0, lRy: -6, lLr: 0, lRr: 0, lean: 0.04 * 57, hx: 3, hr: 6, hy: -1 },
    { hop: 0, bsx: 0.72, seam: true, aL: 8, aR: -8, aLy: 0, aRy: 0, lLx: -10, lRx: 10, lLy: 0, lRy: 0, lLr: 22, lRr: -22, lean: 0.10 * 57, hx: 6, hr: 9, hy: 1 },
    { hop: 2, bsx: 0.78, seam: true, aL: 10, aR: -10, aLy: 0, aRy: 0, lLx: -5, lRx: 5, lLy: 0, lRy: -2, lLr: 12, lRr: -12, lean: 0.08 * 57, hx: 5, hr: 8, hy: 0 },
  ];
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
      let headX = 0, headY = 0, headR = 0, flash = 0, rotAll = 0, rotCy = -70, fall = 0, seam = false, legK = 1;
      const mv = this.mv, p = this.ph * TAU, s = Math.sin(p), c2 = Math.cos(p);
      const br = 0.5 + 0.5 * Math.sin(this.t * 2.6);              // thở
      // đứng thở
      headY = -0.8 * br; bsy = 1 + 0.012 * br; aL += 3 * D2R * br; aR -= 3 * D2R * br;
      if (mv > 0.3 && !sit && act !== 'roll' && act !== 'death') {  // CHẠY: 8 khung rời (giữ nguyên từng khung, không làm mượt) đọc từ video mẫu quay chậm
        const P = RUN[Math.floor(this.ph * 8) % 8], L = this.lean;
        hop = P.hop; bsx = P.bsx; seam = P.seam; aL = P.aL * D2R; aR = P.aR * D2R; aLy = P.aLy; aRy = P.aRy;
        lLx = P.lLx; lRx = P.lRx; lLy = P.lLy; lRy = P.lRy; lLr = P.lLr * D2R; lRr = P.lRr * D2R;
        bodyRot = L * P.lean * D2R; headX = L * P.hx; headR = L * P.hr * D2R; headY += P.hy;
      } else if (mv > 0.01 && sit) { hop = 0; }
      const at = inp.at || 0, atkT = inp.atkT || 0.31, hurtT = inp.hurtT || 0.3;
      if (act === 'atk1' || act === 'atk2') {                      // ĐÁ (như đạp đất ở game mẫu): 3 khung rời theo thời gian đòn
        const q = clamp(at / atkT, 0, 1), hi = act === 'atk2' ? 1.15 : 1;
        if (q < 0.30) {                                            // lấy đà: thân hẹp, ngả ra sau, chân sau co lên
          bsx = 0.78; seam = true; bodyRot = -f * 0.20; headX = -f * 3; headR = -f * 0.12; dx = -f * 3; aL = 12 * D2R; aR = -12 * D2R;
          if (f > 0) { lRr = 28 * D2R; lRy = -4; lRx = -3; } else { lLr = -28 * D2R; lLy = -4; lLx = 3; }
        } else if (q < 0.66) {                                     // đá: chân duỗi hẳn ra trước, người ngả lùi, hai tay dang rộng
          bsx = 1; bodyRot = -f * 0.17; headX = -f * 1; headR = -f * 0.10; dx = f * 5; hop = 2; aL = 62 * D2R; aR = -62 * D2R; aLy = aRy = -3;
          legK = 1.35 * hi;
          if (f > 0) { lRr = -f * 80 * D2R * hi; lRy = -7 * hi; lRx = 5; } else { lLr = -f * 80 * D2R * hi; lLy = -7 * hi; lLx = -5; }
        } else {                                                   // thu về: đứng thẳng, hai tay buông ngắn
          bsx = 0.97; bodyRot = 0; aL = 18 * D2R; aR = -18 * D2R; dx = f * 1;
        }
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
        this.part(g, 'chanT', HIP_L, lLx, lLy, lLr, 1, Math.abs(lLr) > 0.9 ? legK : 1);
        this.part(g, 'chanP', HIP_R, lRx, lRy, lRr, 1, Math.abs(lRr) > 0.9 ? legK : 1);
      }
      // thân (xoay quanh eo, co giãn ngang để "xoắn")
      g.save();
      g.translate((WAIST[0] - this.c.xc) * K, (WAIST[1] - this.c.yFoot) * K); if (bodyRot) g.rotate(bodyRot); g.scale(bsx, bsy); g.translate(-(WAIST[0] - this.c.xc) * K, -(WAIST[1] - this.c.yFoot) * K);
      this.part(g, 'than', WAIST, 0, 0, 0, 1, 1);
      if (seam) { g.fillStyle = '#0d0905'; for (let k = 0; k < 4; k++) g.fillRect((560 - this.c.xc) * K - 1.2, (775 + k * 55 - this.c.yFoot) * K, 2.4, 3.2); }   // nét chấm dọc thân khi xoay hẹp (như video)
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
