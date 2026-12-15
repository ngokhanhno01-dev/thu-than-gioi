// ===== NHẶT BẰNG TAY (13/12/2026): vật nhỏ sẵn có trên map của 6 vùng. Lại gần -> tên vật + mũi tên trên đầu vật, hiện nút bàn tay cạnh Lăn -> vòng tiến độ đếm giây, vật rung lắc -> biến mất -> mọc lại.
// Nhặt xong thì vào balo (balo.js). Phím F = bấm nút bàn tay. game.js gọi: NHAT.dung / co / batDau / tienDo / capNhat / ve / huy.
(function () {
  const TAM = 62;        // px thế giới: đứng cách gốc vật bấy nhiêu thì hiện nút
  const MOC_LAI = 90;    // giây: sau khi nhặt bao lâu thì mọc lại
  const HIEN = 0.6;      // giây: mọc lại to dần
  const SG = 128;

  // vùng -> [khung trong bảng vật, tên, giây nhặt, tỉ lệ tối đa (chỉ lấy vật cỡ nhỏ)]
  const DS = {
    R3: [['buiQua', 'Quả mọng', 2], ['quaXanh', 'Quả tím', 2], ['quaDo', 'Quả đỏ', 2], ['bui1', 'Lá cây', 1.5], ['bui2', 'Lá cây', 1.5], ['co1', 'Cỏ sợi', 1.5], ['co2', 'Cỏ sợi', 1.5], ['huong', 'Hoa oải hương', 1.5], ['huongNho', 'Hoa oải hương', 1.5], ['namDo', 'Nấm đỏ', 2], ['da4', 'Đá cuội', 2]],
    R4: [['namNho', 'Nấm rừng', 2], ['namTo', 'Nấm lớn', 2.5], ['hoaDoLa', 'Hoa đỏ', 2], ['hoaTim', 'Lan rừng', 2], ['laTo', 'Lá to', 1.5], ['co1', 'Cỏ rừng', 1.5]],
    R6: [['namNau', 'Nấm nâu', 2], ['namTim', 'Nấm tím', 2.5], ['namXanh', 'Nấm độc', 2.5], ['coDuoi', 'Cỏ đuôi mèo', 1.5], ['duoi1', 'Cỏ đuôi mèo', 1.5], ['duoi2', 'Cỏ đuôi mèo', 1.5], ['hoaTim', 'Hoa đầm lầy', 2], ['senNho', 'Hoa sen', 2]],
    R8: [['lePhai', 'Quả lê gai', 2.5], ['thua1', 'Lá thùa', 2], ['thua2', 'Lá thùa', 2], ['buiKho1', 'Cành khô', 2], ['buiKho2', 'Cành khô', 2], ['hoaVang', 'Hoa sa mạc', 2], ['xuongDui', 'Xương', 2], ['xuongBe', 'Xương', 1.5]],
    R10: [['buiQua', 'Quả tuyết', 2], ['coBang1', 'Cỏ băng', 2], ['coBang2', 'Cỏ băng', 2], ['canhTrui', 'Cành băng', 2], ['buiTuyet1', 'Lá thông tuyết', 2], ['buiTuyet2', 'Lá thông tuyết', 2]],
    R12: [['dongDa2', 'Đá dung nham vụn', 2.5, 0.4], ['dongDa5', 'Đá dung nham vụn', 2.5, 0.4]],
  };

  const G = () => window.GAME;
  const coLiem = () => !!(window.TRANGBI && TRANGBI.daMac().liem);   // 15/12/2026: phải MẶC Liềm (ô Liềm, màn Trang bị) mới nhặt tay được
  const luoi = new Map(), an = [];   // an: vật đã nhặt, đang chờ mọc lại
  let gan = null, lam = null, gio = 0, veHuyFn = null;
  const khoa = (x, y) => Math.floor(x / SG) * 100003 + Math.floor(y / SG);

  // objs: vật đã dựng để vẽ; bang: {R3, R4...}; SOL: chân vật cản. Trả về số vật nhặt được.
  function dung(objs, bang, anhVat, SOL, huyBienVe) {
    veHuyFn = huyBienVe;
    const tra = new Map();   // ảnh -> "sx,sy" -> loại
    for (const v in DS) for (const [ten, nhan, giay, scMax] of DS[v]) {
      const r = bang[v][ten], img = anhVat[v];
      let m = tra.get(img); if (!m) tra.set(img, m = new Map());
      m.set((r[0] - 1) + ',' + (r[1] - 1), { nhan, giay, scMax });
    }
    const chan = new Set(); let n = 0;
    for (const o of objs) {
      const m = o.img && tra.get(o.img), k = m && m.get(o.sx + ',' + o.sy);
      if (!k || (k.scMax && o.w / o.sw > k.scMax)) continue;
      o.nhat = { k, y: o.y - o.w / o.sw, an: false, hien: 1, den: null };   // y = gốc vật (bỏ 1 px đệm)
      let a = luoi.get(khoa(o.x, o.y)); if (!a) luoi.set(khoa(o.x, o.y), a = []); a.push(o); n++;
      chan.add(Math.round(o.x) + ',' + Math.round(o.nhat.y));
    }
    // vật nhặt được thì đi xuyên được (đá nhỏ có chân chặn): gỡ chân, khỏi còn "đá vô hình" sau khi nhặt
    for (let i = SOL.length - 1; i >= 0; i--) if (chan.has(Math.round(SOL[i].x) + ',' + Math.round(SOL[i].y))) SOL.splice(i, 1);
    return n;
  }

  function toiDuoc(o) {                       // vật nằm giữa sông / vách: không đứng tới được thì không hiện nút
    const t = o.nhat;
    if (t.den === null) t.den = [[0, 0], [40, 0], [-40, 0], [0, 40], [0, -40]].some(([a, b]) => !G().blocked(o.x + a, t.y + b));
    return t.den;
  }
  const ban = () => { const p = G().pl; return p.act || p.sk || p.hp <= 0; };   // 13/12/2026: cưỡi thú vẫn nhặt được

  function timGan() {
    const p = G().pl; let tot = null, d0 = TAM;
    const cx = Math.floor(p.x / SG), cy = Math.floor(p.y / SG);
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) {
      const a = luoi.get((cx + i) * 100003 + cy + j); if (!a) continue;
      for (const o of a) {
        if (o.nhat.an) continue;
        const d = Math.hypot(o.x - p.x, (o.nhat.y - p.y) * 1.2);
        if (d < d0 && toiDuoc(o)) { d0 = d; tot = o; }
      }
    }
    return tot;
  }

  function batDau() {
    if (ban() || (G().ganNpc && G().ganNpc())) return;                  // gần NPC thì nút là TƯƠNG TÁC, không nhặt
    if (ROT.co()) { huy(); ROT.nhat(); return; }                        // trang bị rớt (rot.js) được ưu tiên hơn vật nhặt tay
    if (lam || !gan) return;
    if (!coLiem()) { TB.bao('Cần mặc Liềm để nhặt'); return; }
    const p = G().pl;
    if (!BALO.conCho(gan.nhat.k.nhan)) { TB.bao('Balo đầy'); return; }
    if (veHuyFn) veHuyFn();
    lam = { o: gan, t: 0, x0: p.x, y0: p.y, hp: p.hp };
    if (Math.abs(gan.x - p.x) > 12) { p.face = gan.x > p.x ? 1 : -1; p.dir = 1; }
  }
  function huy() { if (lam) { lam.o.nhat.rung = 0; lam = null; } if (G().congCu) G().congCu(null); }   // nhặt = cầm LIỀM thay vũ khí (người dùng chốt 15/12/2026); ngắt thì cất liềm

  function capNhat(dt, ngat) {                 // ngat = đang giơ khiên / niệm biến về / chuyển cổng
    gio += dt;
    for (let i = an.length - 1; i >= 0; i--) {
      const t = an[i].nhat, p = G().pl;
      if (t.an) { if (gio >= t.moc && Math.hypot(an[i].x - p.x, t.y - p.y) > TAM) { t.an = false; t.hien = 0; } }
      else if ((t.hien += dt / HIEN) >= 1) { t.hien = 1; an.splice(i, 1); }
    }
    if (lam) {
      const p = G().pl, o = lam.o;
      if (ngat || ban() || !coLiem() || p.hp < lam.hp - 0.01 || Math.hypot(p.x - lam.x0, p.y - lam.y0) > 3) huy();
      else {
        lam.hp = p.hp; lam.t += dt; o.nhat.rung = Math.sin(lam.t * 34) * 0.09;
        if (lam.t >= o.nhat.k.giay) {
          o.nhat.rung = 0; o.nhat.an = true; o.nhat.moc = gio + MOC_LAI; an.push(o); lam = null;
          BALO.them(o.nhat.k.nhan);
          TB.vat(o.nhat.k.nhan);
          for (let i = -1; i <= 1; i++) G().puff(o.x + i * 12, o.nhat.y, 16, 0.45, i * 18, -6);
        }
      }
    }
    gan = lam ? lam.o : ban() ? null : timGan();
    if (G().congCu) G().congCu(lam ? 'liem' : null);   // chưa mặc Liềm thì giữ nguyên vũ khí
  }

  // Trên đầu vật: TÊN VẬT + mũi tên chỉ xuống (báo là tương tác được). Nút bấm là nút BÀN TAY cạnh Lăn (game.js).
  function ve(ctx, W, H) {
    const o = gan; if (!o || ROT.co()) return;
    const c = G().cam, x = W / 2 + (o.x - c.x) * c.zoom;
    const y = Math.max(40, H / 2 + (o.nhat.y - o.h - c.y) * c.zoom - 6) + Math.sin(gio * 5) * 2.5;   // y = mũi nhọn, nhấp nhô nhẹ
    ctx.save(); ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 8, y - 10); ctx.lineTo(x + 8, y - 10); ctx.closePath();
    ctx.lineWidth = 3; ctx.strokeStyle = '#140a06'; ctx.stroke(); ctx.fillStyle = '#ffc24a'; ctx.fill();
    ctx.font = 'bold 12px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.strokeText(o.nhat.k.nhan, x, y - 19); ctx.fillStyle = '#f3ead2'; ctx.fillText(o.nhat.k.nhan, x, y - 19);
    ctx.restore();
  }
  const co = () => !!gan;                      // có vật trong tầm -> hiện nút bàn tay
  const tienDo = () => lam ? { u: Math.min(1, lam.t / lam.o.nhat.k.giay), con: Math.max(0, lam.o.nhat.k.giay - lam.t) } : null;
  addEventListener('keydown', e => { if (!e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey && e.key.toLowerCase() === 'f') batDau(); });

  window.NHAT = { dung, capNhat, ve, co, tienDo, batDau, huy };
})();
