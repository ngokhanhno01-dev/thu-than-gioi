// ===== NHẶT BẰNG TAY (13/12/2026): vật nhỏ sẵn có trên map của 6 vùng. Lại gần -> tên vật + mũi tên trên đầu vật, hiện nút bàn tay cạnh Lăn -> vòng tiến độ đếm giây, vật rung lắc -> biến mất -> mọc lại.
// CHẶT CÂY (15/12/2026, cùng module): cây của 6 vùng chặt được bằng RÌU (bảng CAY): đứng gần -> nút "Chặt" -> đếm giây -> cây biến mất, đi xuyên được (chân chặn SOL bật cờ off) -> ra Gỗ + Lá -> mọc lại sau MOC_CAY giây.
// Nhặt xong thì vào balo (balo.js). Phím F = bấm nút bàn tay. game.js gọi: NHAT.dung / co / batDau / tienDo / capNhat / ve / huy.
(function () {
  const TAM = 62;        // px thế giới: đứng cách gốc vật bấy nhiêu thì hiện nút
  const SL_NHAT = 3;       // nhặt bằng Liềm: mỗi chỗ 3 cái, mỗi nhịp (giây trong DS) nhận 1 cái (người dùng chốt 16/12/2026)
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

  // CÂY chặt được: vùng -> [tên khung cây], rồi ra gì. Số giây / số lượng là số TẠM (chờ người dùng duyệt).
  const GIAY_CAY = 4, MOC_CAY = 180, TAM_CAY = 95;   // giây chặt, giây mọc lại, tầm đứng (cây to nên xa hơn vật nhặt)
  const CAY = {
    R3: { ten: ['cay1', 'cay2', 'cay3', 'cay4'], la: 'Lá cây' },
    R4: { ten: ['cay1', 'cay2', 'cay3', 'cay4', 'cayCo'], la: 'Lá to' },
    R6: { ten: ['cay1', 'cay2', 'cay3', 'cay4'], la: 'Lá cây' },
    R8: { ten: ['cayKho1', 'cayKho2'] },                     // cây khô: chỉ ra Gỗ
    R10: { ten: ['thong1', 'thong2', 'thong3'], la: 'Lá thông tuyết' },
    R10b: { v: 'R10', ten: ['cayTrui1', 'cayTrui2'] },       // cây trụi: chỉ ra Gỗ
    R12: { ten: ['cayKho1', 'cayKho2', 'cayKho3', 'cayKho4'] },
  };
  // MỎ QUẶNG (15/12/2026): đào bằng CUỐC. Ảnh assets/map/mo-quang/quang.png = tấm 17 trong game.js (R17). bac = bậc nguyên liệu (CHE-TAO.md mục 2); Cúp bậc N đào được mỏ tới bậc N+1 => cần Cúp bậc (bac - 1).
  const GIAY_MO = 5, MOC_MO = Infinity, SL_MO = 3;   // giây đào; MOC_MO = Infinity: mỏ đào xong KHÔNG mọc lại trong ngày, chỉ hiện lại khi xoay mỏ (xoayMo); số quặng mỗi mỏ (số TẠM, chờ người dùng chốt)
  // XOAY MỎ THEO NGÀY (15/12/2026, người dùng chốt, chống farm): ~377 điểm đặt mỏ trên map (game.js moRai) chỉ là CHỖ CÓ THỂ có mỏ. Mỗi MO_NGAY ngày game (GAME.ngay(), 1 ngày = 24 phút thật) chọn ngẫu nhiên MO_SL[loại] điểm cho mỗi loại để HIỆN, các điểm còn lại ẨN (đi xuyên được). Hiếm thì ít mỏ.
  // Chọn theo hạt giống (ngày, toạ độ) nên cùng 1 ngày thì ai cũng thấy cùng 1 bộ mỏ. Chưa có lưu trữ: tải lại trang thì mỏ đã đào hiện lại.
  const MO_NGAY = 1;
  const MO_SL = { 'Mỏ đá': 14, 'Mỏ đồng': 10, 'Mỏ bạc': 8, 'Mỏ vàng': 6, 'Mỏ kim cương': 4, 'Mỏ lục bảo': 4, 'Mỏ hắc diệm': 3, 'Mỏ dung nham': 3 };   // số mỏ hiện mỗi lần xoay, TOÀN MAP (số TẠM)
  let moKy = null;
  const MO = { R17: {
    da: { nhan: 'Mỏ đá', bac: 2, ra: 'Đá' }, dong: { nhan: 'Mỏ đồng', bac: 4, ra: 'Quặng đồng' }, bac: { nhan: 'Mỏ bạc', bac: 5, ra: 'Quặng bạc' }, vang: { nhan: 'Mỏ vàng', bac: 6, ra: 'Quặng vàng' },
    kimCuong: { nhan: 'Mỏ kim cương', bac: 7, ra: 'Kim cương' }, lucBao: { nhan: 'Mỏ lục bảo', bac: 8, ra: 'Lục bảo' }, hacDiem: { nhan: 'Mỏ hắc diệm', bac: 9, ra: 'Đá hắc diệm' }, dungNham: { nhan: 'Mỏ dung nham', bac: 10, ra: 'Quặng dung nham' } } };
  const CONG = { liem: { nhan: 'Nhặt', thieu: 'Cần mặc Liềm để nhặt' }, riu: { nhan: 'Chặt', thieu: 'Cần mặc Rìu để chặt cây' }, cup: { nhan: 'Đào', thieu: 'Cần mặc Cúp để đào' } };   // công cụ cần mặc cho từng việc
  const coCong = c => !!(window.TRANGBI && TRANGBI.daMac()[c]);
  const G = () => window.GAME;
  // NHẶT TAY KHÔNG CẦN LIỀM (16/12/2026, người dùng chốt), CHỈ ở Đồng Cỏ: tay không = 1 cái / chỗ; đang mặc Liềm còn độ bền = 3 cái, trừ độ bền.
  const TAY = new Set(['Cành khô', 'Đá cuội', 'Cỏ sợi']);
  const coLiem = () => coCong('liem') && TRANGBI.daMac().liem.ben !== 0;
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
      m.set((r[0] - 1) + ',' + (r[1] - 1), { nhan, giay, scMax, tay: v === 'R3' && TAY.has(nhan) });
    }
    for (const kv in CAY) {                                           // cây: cùng bảng tra, k.cong = 'riu'
      const c = CAY[kv], v = c.v || kv;
      for (const ten of c.ten) {
        const r = bang[v][ten], img = anhVat[v]; if (!r) continue;
        let m = tra.get(img); if (!m) tra.set(img, m = new Map());
        m.set((r[0] - 1) + ',' + (r[1] - 1), { nhan: 'Cây', giay: GIAY_CAY, cong: 'riu', cay: true, tam: TAM_CAY, moc: MOC_CAY, ra: [['Gỗ', 3]].concat(c.la ? [[c.la, 1]] : []) });
      }
    }
    for (const kv in MO) for (const ten in MO[kv]) {                  // mỏ quặng: giống cây (chân chặn bật / tắt, mọc lại), k.cong = 'cup'
      const c = MO[kv][ten], r = bang[kv] && bang[kv][ten], img = anhVat[kv]; if (!r || !img) continue;
      let m = tra.get(img); if (!m) tra.set(img, m = new Map());
      m.set((r[0] - 1) + ',' + (r[1] - 1), { nhan: c.nhan, giay: GIAY_MO, cong: 'cup', cay: true, mo: true, bacCan: Math.max(1, c.bac - 1), tam: TAM_CAY, moc: MOC_MO, ra: [[c.ra, SL_MO]] });
    }
    raiCanhKho(objs, bang.R3, anhVat.R3, tra);
    const chan = new Set(), chanCay = new Map(); let n = 0;
    for (const o of objs) {
      const m = o.img && tra.get(o.img), k = m && m.get(o.sx + ',' + o.sy);
      if (!k || (k.scMax && o.w / o.sw > k.scMax)) continue;
      o.nhat = { k, y: o.y - o.w / o.sw, an: false, hien: 1, den: null };   // y = gốc vật (bỏ 1 px đệm)
      let a = luoi.get(khoa(o.x, o.y)); if (!a) luoi.set(khoa(o.x, o.y), a = []); a.push(o); n++;
      if (k.cay) { const kk = Math.round(o.x) + ',' + Math.round(o.nhat.y); let a = chanCay.get(kk); if (!a) chanCay.set(kk, a = []); a.push(o); } else chan.add(Math.round(o.x) + ',' + Math.round(o.nhat.y));
    }
    for (const s of SOL) { const a = chanCay.get(Math.round(s.x) + ',' + Math.round(s.y)); if (a) for (const o of a) (o.nhat.sol || (o.nhat.sol = [])).push(s); }   // cây giữ chân chặn của nó để bật / tắt khi chặt / mọc lại
    // vật nhặt được thì đi xuyên được (đá nhỏ có chân chặn): gỡ chân, khỏi còn "đá vô hình" sau khi nhặt
    for (let i = SOL.length - 1; i >= 0; i--) if (chan.has(Math.round(SOL[i].x) + ',' + Math.round(SOL[i].y))) SOL.splice(i, 1);
    xoayMo(false);                                            // mỏ quặng: chọn bộ mỏ của ngày hiện tại ngay từ đầu (khỏi nháy cả trăm mỏ 1 khung)
    return n;
  }

  // CÀNH KHÔ ở Đồng Cỏ: bộ vật đồng cỏ không có, nên dùng ảnh vật phẩm đặt cạnh khoảng 1/5 số bụi cỏ / đá cuội (chỗ cố định theo toạ độ, tải lại vẫn y nguyên).
  function raiCanhKho(objs, R3, img3, tra) {
    const goc = new Set([R3.co1, R3.co2, R3.da4].map(r => (r[0] - 1) + ',' + (r[1] - 1)));
    const img = new Image(); img.src = 'assets/vat-pham/canh-kho.png';
    tra.set(img, new Map([['0,0', { nhan: 'Cành khô', giay: 1.5, tay: true }]]));
    const them = [];
    for (const o of objs) {
      if (o.img !== img3 || !goc.has(o.sx + ',' + o.sy)) continue;
      const h = (Math.imul(Math.round(o.x), 73856093) ^ Math.imul(Math.round(o.y), 19349663)) >>> 0;
      if (h % 5) continue;
      const x = o.x + (h & 32 ? 46 : -46), y = o.y + 16;
      if (G().blocked(x, y)) continue;
      them.push({ img, sx: 0, sy: 0, sw: 128, sh: 128, x, y: y + 6, w: 44, h: 44, flip: !!(h & 64), shadow: 0, z: y - 20 });
    }
    objs.push(...them);
    const z = o => o.z !== undefined ? o.z : o.y;
    objs.sort((a, b) => z(a) - z(b));
  }

  // Đồ ra TỪNG CÁI: nhặt = SL_NHAT cái, mỗi cái k.giay giây; cây / mỏ = đủ số trong k.ra, chia đều tổng k.giay. o.nhat.da = số đã nhận (ngắt thì giữ).
  const dsRa = o => { const k = o.nhat.k; return k.ra ? [].concat(...k.ra.map(([t, n]) => Array(n || 1).fill(t))) : Array(k.tay ? o.nhat.sl || 1 : SL_NHAT).fill(k.nhan); };
  const nghe = k => k.mo ? 'dao' : k.cay ? 'chat' : 'nhat';   // nghề khai thác (khaithac.js)
  const nhip = o => o.nhat.tuc ? 1 / dsRa(o).length : (o.nhat.k.ra ? o.nhat.k.giay / dsRa(o).length : o.nhat.k.giay) * KHAITHAC.heGiay(nghe(o.nhat.k));
  const phan = o => (o.nhat.da || 0) / dsRa(o).length;   // phần đã lấy (0..1)
  const ds = () => [].concat(...luoi.values());
  function xoayMo(bao) {
    if (!G() || !G().ngay) return;
    const ky = Math.floor(G().ngay() / MO_NGAY);
    if (ky === moKy) return;
    const dau = moKy === null; moKy = ky;
    const nhom = {};
    for (const o of ds()) if (o.nhat.k.mo) (nhom[o.nhat.k.nhan] || (nhom[o.nhat.k.nhan] = [])).push(o);
    const bam = o => { let h = Math.imul(ky + 1, 73856093) ^ Math.imul(Math.round(o.x), 19349663) ^ Math.imul(Math.round(o.nhat.y), 83492791); h = Math.imul(h ^ (h >>> 13), 1274126177); return (h ^ (h >>> 16)) >>> 0; };
    for (const ten in nhom) {
      const n = MO_SL[ten] === undefined ? 3 : MO_SL[ten];
      nhom[ten].map(o => [bam(o), o]).sort((a, b) => a[0] - b[0]).forEach(([, o], i) => {
        const t = o.nhat;
        if (i < n) {                                                  // được chọn: hiện (đang ẩn thì mọc dần)
          if (t.an) { t.an = false; t.da = 0; t.nut = 0; t.hien = dau ? 1 : 0; if (t.sol) for (const s of t.sol) s.off = false; if (!an.includes(o)) an.push(o); }
        } else {                                                      // không được chọn: ẩn tới lần xoay sau, đi xuyên được
          t.moc = Infinity;
          if (!t.an) { t.an = true; t.rung = 0; t.nut = 0; t.da = 0; if (t.sol) for (const s of t.sol) s.off = true; if (!an.includes(o)) an.push(o); }
        }
      });
    }
    if (lam && lam.o.nhat.an) huy();                                  // đang đào đúng mỏ vừa biến mất
    if (!dau && bao && window.TB) TB.bao('Các mỏ quặng đã đổi chỗ');
  }
  function toiDuoc(o) {                       // vật nằm giữa sông / vách: không đứng tới được thì không hiện nút
    const t = o.nhat;
    if (t.den === null) t.den = [[0, 0], [40, 0], [-40, 0], [0, 40], [0, -40]].some(([a, b]) => !G().blocked(o.x + a, t.y + b));
    return t.den;
  }
  const ban = () => { const p = G().pl; return (p.act && !(p.cvAct && (p.act === 'atk1' || p.act === 'atk2'))) || p.sk || p.hp <= 0; };   // p.cvAct: đang vung công cụ (đánh giả của chính việc nhặt / chặt) không tính là bận   // 13/12/2026: cưỡi thú vẫn nhặt được

  function timGan() {
    const p = G().pl; let tot = null, d0 = TAM_CAY;
    const cx = Math.floor(p.x / SG), cy = Math.floor(p.y / SG);
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) {
      const a = luoi.get((cx + i) * 100003 + cy + j); if (!a) continue;
      for (const o of a) {
        if (o.nhat.an) continue;
        const d = Math.hypot(o.x - p.x, (o.nhat.y - p.y) * 1.2);
        if (d < d0 && d < (o.nhat.k.tam || TAM) && toiDuoc(o)) { d0 = d; tot = o; }
      }
    }
    return tot;
  }

  function batDau() {
    if (ban() || (G().ganNpc && G().ganNpc())) return;                  // gần NPC thì nút là TƯƠNG TÁC, không nhặt
    if (ROT.co()) { huy(); ROT.nhat(); return; }                        // trang bị rớt (rot.js) được ưu tiên hơn vật nhặt tay
    if (lam || !gan) return;
    const k = gan.nhat.k;
    const cc = k.tay && !coLiem() ? null : k.cong || 'liem';          // cc = công cụ dùng cho lượt này; null = nhặt tay không
    if (cc && !coCong(cc)) { TB.bao(CONG[cc].thieu); return; }
    if (cc && !gan.nhat.da && TRANGBI.daMac()[cc].ben === 0) { TB.bao('Công cụ đã hỏng, sửa ở Thợ rèn'); return; }   // chỗ đang làm dở thì đã trừ độ bền rồi
    if (k.tay) gan.nhat.sl = cc ? SL_NHAT : (gan.nhat.da || 0) + 1;
    if (k.bacCan && TRANGBI.daMac().cup.bac < k.bacCan) { TB.bao('Cần Cúp bậc ' + k.bacCan + ' trở lên'); return; }   // Cúp bậc N đào được mỏ tới bậc N+1
    const p = G().pl;
    if (!BALO.conCho(dsRa(gan)[gan.nhat.da || 0])) { TB.bao('Balo đầy'); return; }
    if (veHuyFn) veHuyFn();
    if (gan.nhat.tuc === undefined) gan.nhat.tuc = KHAITHAC.tucThi(nghe(k));   // quay 1 lần cho mỗi chỗ, ngắt rồi làm lại không quay lại
    lam = { o: gan, cc, t: 0, x0: p.x, y0: p.y, hp: p.hp + (p.doiMat || 0) };
    if (G().lamViec) G().lamViec(!!cc);                                   // tay không thì không vung; có công cụ: vung công cụ liên tục tới khi xong
    if (Math.abs(gan.x - p.x) > 12) { p.face = gan.x > p.x ? 1 : -1; p.dir = 1; }
  }
  function huy() { if (lam) { lam.o.nhat.rung = 0; lam.o.nhat.nut = lam.o.nhat.k.cay ? phan(lam.o) : 0; lam = null; } if (G().lamViec) G().lamViec(false); if (G().congCu) G().congCu(null); }   // nhặt = cầm LIỀM, chặt = cầm RÌU thay vũ khí (người dùng chốt 15/12/2026); ngắt thì cất công cụ

  function capNhat(dt, ngat) {                 // ngat = đang giơ khiên / niệm biến về / chuyển cổng
    gio += dt;
    KHAITHAC.dongBo();
    xoayMo(true);                               // sang ngày mới thì xoay mỏ quặng
    for (let i = an.length - 1; i >= 0; i--) {
      const t = an[i].nhat, p = G().pl;
      if (t.an) { if (gio >= t.moc && Math.hypot(an[i].x - p.x, t.y - p.y) > (t.k.tam || TAM)) { t.an = false; t.hien = 0; t.da = 0; if (t.sol) for (const s of t.sol) s.off = false; } }   // cây mọc lại: chân chặn bật lại
      else if ((t.hien += dt / HIEN) >= 1) { t.hien = 1; an.splice(i, 1); }
    }
    if (lam) {
      const p = G().pl, o = lam.o;
      if (ngat || ban() || (lam.cc && !coCong(lam.cc)) || p.hp + (p.doiMat || 0) < lam.hp - 0.01 || Math.hypot(p.x - lam.x0, p.y - lam.y0) > 3) huy();
      else {
        const kc = o.nhat.k.cay;
        lam.hp = p.hp + (p.doiMat || 0); lam.t += dt; o.nhat.rung = Math.sin(lam.t * 34) * (kc ? 0.025 : 0.09);
        const k = o.nhat.k, ra = dsRa(o), moi = nhip(o);
        if (kc) o.nhat.nut = Math.min(1, phan(o) + lam.t / (moi * ra.length));   // vết nứt thân cây tăng dần theo tiến độ chặt (game.js vẽ qua NHAT.veNut)
        if (kc && Math.floor(lam.t / 0.6) !== Math.floor((lam.t - dt) / 0.6)) for (let i = -1; i <= 1; i += 2) G().puff(o.x + i * 14, o.nhat.y, 10, 0.35, i * 22, -8);   // mảnh gỗ văng mỗi nhát
        if (lam.t >= moi) {                                            // xong 1 nhịp: nhận 1 cái
          lam.t -= moi;
          if (!o.nhat.da && lam.cc && !KHAITHAC.giuBen(nghe(k))) { const cc = TRANGBI.daMac()[lam.cc]; if (cc.ben > 0 && !--cc.ben) TB.bao(cc.ten + ' đã hỏng, sửa ở Thợ rèn'); }   // mỗi chỗ trừ 1 độ bền
          const ten = ra[o.nhat.da || 0]; BALO.them(ten, 1); TB.vat(ten, 1); if (window.NHIEMVU) NHIEMVU.bao('nhat', ten, 1); o.nhat.da = (o.nhat.da || 0) + 1;
          { const ex = window.MONAN ? MONAN.chanThem(k.mo ? 'dao' : kc ? 'chat' : 'nhat') : 0; if (ex > 0 && Math.random() < ex && BALO.conCho(ten)) { BALO.them(ten, 1); TB.vat(ten, 1); } }   // buff món ăn: thêm 1 cái (không tính vào số cái của vật)
          const ng = nghe(k), themMon = (t, sl) => { let n = 0; while (n < sl && BALO.conCho(t)) { BALO.them(t, 1); n++; } if (n) { TB.vat(t, n); if (window.NHIEMVU) NHIEMVU.bao('nhat', t, n); } };
          if (KHAITHAC.them(ng)) themMon(ten, 1);                        // Sản lượng
          KHAITHAC.cong(ng, ng === 'dao' ? 6 + 2 * k.bacCan : ng === 'chat' ? 5 : 4);   // KN theo từng món
          if (o.nhat.da >= ra.length) {
            if (KHAITHAC.x2(ng)) { TB.bao('Nổ đôi!'); for (const t of new Set(ra)) themMon(t, ra.filter(q => q === t).length); }
            themMon(ra[0], KHAITHAC.themDao(ng));                      // Tuyệt kỹ Mạch quặng
            o.nhat.tuc = undefined;                                // hết đồ: vật biến mất
            o.nhat.rung = 0; o.nhat.nut = 0; o.nhat.da = 0; o.nhat.an = true; o.nhat.moc = gio + (k.moc || MOC_LAI) * KHAITHAC.heMoc(ng); an.push(o); lam = null;
            if (o.nhat.sol) for (const s of o.nhat.sol) s.off = true;   // cây đổ: đi xuyên được
            for (let i = -1; i <= 1; i++) G().puff(o.x + i * 12, o.nhat.y, kc ? 22 : 16, 0.45, i * 18, -6);
          } else if (!BALO.conCho(ra[o.nhat.da])) { TB.bao('Balo đầy'); huy(); }
        }
      }
    }
    gan = lam ? lam.o : ban() ? null : timGan();
    if (G().lamViec) G().lamViec(!!(lam && lam.cc));
    if (G().congCu) G().congCu(lam ? lam.cc : null);   // chưa mặc công cụ thì giữ nguyên vũ khí
  }

  // Trên đầu vật: TÊN VẬT + mũi tên chỉ xuống (báo là tương tác được). Nút bấm là nút BÀN TAY cạnh Lăn (game.js).
  function ve(ctx, W, H) {
    const o = gan; if (!o || ROT.co()) return;
    const c = G().cam, x = W / 2 + (o.x - c.x) * c.zoom;
    const y = Math.max(40, H / 2 + (o.nhat.y - (o.nhat.k.cay ? Math.min(o.h, 150) : o.h) - c.y) * c.zoom - 6) + Math.sin(gio * 5) * 2.5;   // y = mũi nhọn, nhấp nhô nhẹ
    ctx.save(); ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 8, y - 10); ctx.lineTo(x + 8, y - 10); ctx.closePath();
    ctx.lineWidth = 3; ctx.strokeStyle = '#140a06'; ctx.stroke(); ctx.fillStyle = '#ffc24a'; ctx.fill();
    ctx.font = 'bold 12px Tiny5, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.strokeText(o.nhat.k.nhan, x, y - 19); ctx.fillStyle = '#f3ead2'; ctx.fillText(o.nhat.k.nhan, x, y - 19);
    ctx.restore();
  }

  // VẾT NỨT khi chặt cây (15/12/2026): c = ctx đã dời gốc về GIỮA ĐÁY cây (px game, y lên = âm); nh.nut = 0..1 tiến độ chặt.
  // Nhiều vết nứt dọc thân gần gốc, mỗi vết bắt đầu ở một mốc tiến độ rồi dài ra; gần đổ (> 0,75) nứt to + thêm nhánh. Hình cố định theo vị trí cây (hạt giống), không nhấp nháy.
  function veNut(c, nh, seed, w, h) {
    const u = nh.nut; if (!(u > 0.02)) return;
    let a = (seed | 0) + 0x6d2b79f5; const rnd = () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    const mo = !!(nh.k && nh.k.mo);   // mỏ quặng: nứt khắp thân đá, không chỉ gốc cây
    const top = mo ? h * 0.8 : Math.min(h * 0.4, 80), yLo = mo ? h * 0.1 : 8, tw = mo ? w * 0.26 : Math.max(5, Math.min(16, w * 0.09)), N = mo ? 9 : 6;
    const dam = u > 0.75 ? 1.4 : 1;
    c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
    for (let i = 0; i < N; i++) {
      const bd = 0.04 + i * 0.13, vis = Math.max(0, Math.min(1, (u - bd) / 0.28));   // mốc bắt đầu + độ dài hiện ra
      const x0 = (rnd() - 0.5) * 2 * tw, y0 = -(yLo + 2 + rnd() * (top - yLo - 16)), len = (20 + rnd() * 26) * (mo ? 1.3 : 1), dx = (rnd() - 0.5) * 0.7;
      const pts = [[x0, y0]]; let x = x0, y = y0;
      const sg = i % 2 ? 1 : -1;                                                     // vết đi lên hoặc xuống thân
      for (let d = 0; d < len; d += 5) { x += dx * 5 + (rnd() - 0.5) * 4; y += sg * 5 * (0.7 + rnd() * 0.5); if (y < -top || y > -yLo) break; pts.push([Math.max(-tw * 1.6, Math.min(tw * 1.6, x)), y]); }   // chạm mép vùng thân thì dừng
      if (vis <= 0 || pts.length < 2) continue;
      const n = Math.max(1, Math.round((pts.length - 1) * vis));
      const trace = (ox) => { c.beginPath(); c.moveTo(pts[0][0] + ox, pts[0][1]); for (let k = 1; k <= n; k++) c.lineTo(pts[k][0] + ox, pts[k][1]); c.stroke(); };
      c.strokeStyle = '#1b0d05'; c.lineWidth = 3.2 * dam; trace(0);                 // rãnh tối
      c.strokeStyle = 'rgba(232,196,138,0.85)'; c.lineWidth = 1.2 * dam; trace(1.3);   // mép gỗ sáng bên cạnh
      if (u > 0.75 && n >= 3) {                                                      // gần đổ: mọc nhánh nhỏ
        const k = Math.max(1, n >> 1), bx = pts[k][0], by = pts[k][1], sgn = i % 2 ? 1 : -1;
        c.strokeStyle = '#1b0d05'; c.lineWidth = 2.6; c.beginPath(); c.moveTo(bx, by); c.lineTo(bx + sgn * 8, by - 4); c.lineTo(bx + sgn * 12, by - 1); c.stroke();
      }
    }
    c.restore();
  }
  const nhan = () => gan ? CONG[gan.nhat.k.cong || 'liem'].nhan : 'Nhặt';   // chữ trên nút (game.js)
  const co = () => !!gan;                      // có vật trong tầm -> hiện nút bàn tay
  const tienDo = () => {   // vòng + số giây của CẢ chỗ đang nhặt (không phải từng nhịp)
    if (!lam) return null;
    const o = lam.o, n = dsRa(o).length, moi = nhip(o), da = (o.nhat.da || 0) * moi + lam.t;
    return { u: Math.min(1, da / (n * moi)), con: Math.max(0, n * moi - da) };
  };
  addEventListener('keydown', e => { if (!e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey && e.key.toLowerCase() === 'f') batDau(); });

  window.NHAT = { dung, capNhat, ve, veNut, co, nhan, tienDo, batDau, huy, ds };   // ds: danh sách vật nhặt / cây / mỏ (để kiểm thử)
})();
