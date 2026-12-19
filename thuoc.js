// ===== THUỐC (17/12/2026, THIET-KE-THUOC.md): 12 loại thuốc của Dược sư + màn Vạc Thuốc (bảng công thức, làm như Lò Nung). Chế không tốn Vỏ Sò, không tốn Than.
// Uống nhiều bình cùng loại: CỘNG THỜI GIAN, sức mạnh giữ nguyên. Số liệu TẠM, chỉnh ở bảng DS. doikhat.js gọi la / uong / capNhat / reset; chetao.js gọi mo / dong / down / ve / dangMo; game / thu / rot / tien hỏi he / co.
(function () {
  const G = () => window.GAME;
  // [tên, icon, {nguyên liệu}, giây chế, mã, giây tác dụng (0 = ngay), mô tả]
  const DS = [
    ['Thuốc hồi máu nhỏ', 'mau-nho', { 'Quả đỏ': 3, 'Nấm đỏ': 2, 'Gel slime': 2 }, 10, 'mauNho', 120, 'Hồi 0,5% máu tối đa mỗi giây'],
    ['Thuốc hồi máu lớn', 'mau-lon', { 'Hoa đỏ': 3, 'Nấm lớn': 2, 'Thịt': 3, 'Gel slime': 3 }, 20, 'mauLon', 120, 'Hồi 1% máu tối đa mỗi giây'],
    ['Thuốc thể lực', 'the-luc', { 'Quả tím': 3, 'Hoa oải hương': 2, 'Thịt': 2 }, 10, 'theLuc', 0, 'Hồi ngay 100 thể lực'],
    ['Thuốc giải độc', 'giai-doc', { 'Túi độc': 3, 'Hoa đầm lầy': 3, 'Nấm độc': 2 }, 20, 'doc', 300, 'Hết Trúng độc; sương độc trừ máu giảm 75%'],
    ['Thuốc chống lạnh', 'chong-lanh', { 'Vảy cứng': 3, 'Nấm đỏ': 4, 'Lông len': 3 }, 25, 'lanh', 300, 'Xóa tầng lạnh; lạnh tăng chậm gấp đôi'],
    ['Thuốc chống nóng', 'chong-nong', { 'Mảnh băng': 4, 'Quả lê gai': 3, 'Lá thùa': 3 }, 25, 'nong', 300, 'Khát không tụt nhanh, hồi máu không giảm, đá lửa còn 5%'],
    ['Thuốc sáng mắt', 'sang-mat', { 'Lan rừng': 2, 'Hoa sen': 3, 'Nanh vuốt': 2 }, 20, 'bui', 300, 'Bão cát không làm đánh hụt'],
    ['Thuốc kinh nghiệm', 'kinh-nghiem', { 'Lan rừng': 3, 'Nấm tím': 3, 'Nanh vuốt': 4, 'Xương': 4 }, 30, 'kn', 300, 'Kinh nghiệm nhận được +30%'],
    ['Thuốc vỏ sò', 'vo-so', { 'Hoa sa mạc': 3, 'Hoa sen': 3, 'Vảy cứng': 4, 'Gel slime': 4 }, 30, 'so', 300, 'Vỏ Sò thú rơi +30%'],
    ['Thuốc khô ráo', 'kho-rao', { 'Lá to': 3, 'Lông len': 2, 'Da thú': 2 }, 20, 'uot', 300, 'Mưa không làm Ướt'],
    ['Thuốc dẻo dai', 'deo-dai', { 'Quả tuyết': 3, 'Hoa oải hương': 2, 'Thịt': 3 }, 20, 'ben', 300, 'Thể lực tụt chậm một nửa'],
    ['Thuốc may mắn', 'may-man', { 'Lan rừng': 2, 'Hoa đầm lầy': 3, 'Tim lửa': 2, 'Nanh vuốt': 3 }, 30, 'may', 300, 'Tỉ lệ rớt trang bị +30%'],
  ].map(([ten, icon, nl, giay, ma, keo, mo]) => ({ ten, icon: 'thuoc-' + icon, nl, giay, ma, keo, mo }));
  const HOI = { mauNho: 0.005, mauLon: 0.01 }, THE_LUC = 100;
  const theoTen = {}; for (const d of DS) theoTen[d.ten] = d;

  // ---- tác dụng
  const chay = {};                                             // mã -> { t: còn lại, tot: tổng, d }
  const co = ma => !!chay[ma];
  const he = (ma, khiCo, khong = 1) => chay[ma] ? khiCo : khong;
  const reset = () => { for (const k in chay) delete chay[k]; };
  function uong(ten) {
    const d = theoTen[ten]; if (!d) return null;
    const p = G().pl;
    if (d.ma === 'theLuc') p.tl = Math.min(G().tlMax, p.tl + THE_LUC);
    else {
      const c = chay[d.ma] || (chay[d.ma] = { t: 0, tot: 0, d });
      c.t += d.keo; c.tot = c.t;
      if (d.ma === 'doc') window.MONAN.giaiDoc();
      if (d.ma === 'lanh') G().xoaLanh();
      if (d.ma === 'uot') G().xoaUot();
    }
    G().chuNoi(p.x, p.y - 100, ten, '#9fe07a');
    if (window.NHIEMVU) NHIEMVU.bao('dung', 'thuoc', 1);          // nhiệm vụ: dùng 1 bình thuốc
    return true;
  }
  function capNhat(dt) {
    const p = G().pl;
    if (p.act === 'death') { reset(); return; }
    for (const k in chay) {
      if (HOI[k] && p.hp < p.hpMax) p.hp = Math.min(p.hpMax, p.hp + p.hpMax * HOI[k] * dt);
      if ((chay[k].t -= dt) <= 0) delete chay[k];
    }
  }
  const buffDs = () => Object.values(chay).map(c => ({ img: window.BALO && BALO.anhVat(c.d.ten), t: c.t, tot: c.tot }));
  const moTa = ten => { const d = theoTen[ten]; return d ? [d.mo + (d.keo ? ' trong ' + d.keo / 60 + ' phút. Uống thêm thì cộng thời gian.' : '.') + ' (nút Sử dụng)'] : null; };

  // ---- màn Vạc Thuốc
  const TEN_TRAM = 'Dược sư', MOI_TRANG = 4;
  let mo_ = false, tram = null, slots = [null, null, null, null], trang = 0, bao = '', baoT = 0, hp0 = 0, K = 1, X = 0, Y = 0, khung = null;
  { const im = new Image(); im.onload = () => { khung = im; }; im.src = 'assets/ui/thuoc-khung.webp'; }
  const tb = t => { bao = t; baoT = 2; };
  const O = () => window.CHETAO.o[TEN_TRAM];
  const R = (x1, y1, x2, y2) => ({ x: x1 - 24, y: y1 - 18, w: x2 - x1, h: y2 - y1 });   // toạ độ ảnh gốc trừ viền đã cắt
  const DONG = R(1497, 58, 1641, 200), PREV = R(143, 746, 252, 836), NEXT = R(809, 746, 919, 836);
  const HANG = i => R(130, 205 + i * 134, 934, 334 + i * 134);
  const SLOT = i => R(i % 2 ? 1312 : 1156, i < 2 ? 335 : 457, i % 2 ? 1447 : 1292, i < 2 ? 449 : 566);
  const PHU = R(1083, 653, 1198, 752), XOA = R(1247, 662, 1507, 744), CHE = R(1027, 761, 1543, 852);
  const P = r => ({ x: X + r.x * K, y: Y + r.y * K, w: r.w * K, h: r.h * K });
  const trong = (p, r, le = 0) => { const a = P(r); return p.x >= a.x - le && p.x <= a.x + a.w + le && p.y >= a.y - le && p.y <= a.y + a.h + le; };
  const daBo = t => slots.reduce((s, o) => s + (o ? o.n * (theoTen[o.ten].nl[t] || 0) : 0), 0);
  const con = t => CHETAO.dem(t) - daBo(t);
  const xoaHet = () => { slots = [null, null, null, null]; };
  function them(d) {                                          // chạm 1 dòng: thêm 1 bình
    let j = slots.findIndex(o => o && o.ten === d.ten);
    if (j < 0) j = slots.indexOf(null);
    if (j < 0) return tb('Một mẻ tối đa 4 loại');
    const thieu = Object.entries(d.nl).find(([t, n]) => con(t) < n);
    if (thieu) return tb('Không đủ ' + thieu[0]);
    if (slots[j]) slots[j].n++; else slots[j] = { ten: d.ten, n: 1 };
  }
  function cheNgay() {
    const i = tram.i, o = O(), sl = slots.filter(Boolean);
    if (o[i]) return tb('Vạc đang bận');
    if (!sl.length) return tb('Chưa chọn thuốc');
    const tong_ = {};
    for (const s of sl) for (const [t, n] of Object.entries(theoTen[s.ten].nl)) tong_[t] = (tong_[t] || 0) + n * s.n;
    for (const [t, n] of Object.entries(tong_)) if (CHETAO.dem(t) < n) return tb('Thiếu ' + t);
    const ds = sl.map(s => ({ ra: s.ten, n: s.n, giay: theoTen[s.ten].giay, nl: theoTen[s.ten].nl })), nl = {};
    for (const [t, n] of Object.entries(tong_)) CHETAO.tru(t, n, nl);
    const tong = ds.reduce((a, d) => a + d.n * d.giay * 1000, 0);
    o[i] = { ra: ds[0].ra, n: ds[0].n, ds, nl, tong, xong: Date.now() + tong };
    CHETAO.chay(); xoaHet();
  }
  const mau = () => G().pl.hp + (G().pl.doiMat || 0);
  function mo(t) { mo_ = true; tram = t; xoaHet(); bao = ''; baoT = 0; hp0 = mau(); }
  const dong = () => { mo_ = false; tram = null; xoaHet(); };
  const soTrang = Math.ceil(DS.length / MOI_TRANG);
  function down(p) {
    if (!mo_) return false;
    if (trong(p, DONG, 4)) { dong(); return true; }
    const v = O()[tram.i];
    if (v) { if (Date.now() < v.xong && trong(p, XOA, 4)) CHETAO.nhan(TEN_TRAM, tram.i); else if (trong(p, CHE, 4)) { if (Date.now() >= v.xong) CHETAO.lay(TEN_TRAM, tram.i); else CHETAO.huy(TEN_TRAM, tram.i); } return true; }
    if (trong(p, PREV, 4)) trang = (trang + soTrang - 1) % soTrang;
    else if (trong(p, NEXT, 4)) trang = (trang + 1) % soTrang;
    else if (trong(p, XOA, 4)) xoaHet();
    else if (trong(p, CHE, 4)) cheNgay();
    else {
      for (let i = 0; i < 4; i++) if (trong(p, SLOT(i), 3)) { const s = slots[i]; if (s && --s.n <= 0) slots[i] = null; return true; }
      DS.slice(trang * MOI_TRANG, (trang + 1) * MOI_TRANG).forEach((d, i) => { if (trong(p, HANG(i))) them(d); });
    }
    return true;
  }
  function ve(ctx, W, H, dt = 1 / 60) {
    if (!mo_) return;
    if (mau() < hp0 - 0.01 || G().pl.hp <= 0) { dong(); return; }
    hp0 = mau(); baoT -= dt; CHETAO.chay();
    const fw = 1624, fh = 902;
    K = Math.min((W - 12) / fw, (H - 12) / fh); X = (W - fw * K) / 2; Y = (H - fh * K) / 2;
    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(0, 0, W, H);
    if (khung) ctx.drawImage(khung, X, Y, fw * K, fh * K); else { ctx.fillStyle = '#2a1c14'; ctx.fillRect(X, Y, fw * K, fh * K); }
    ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    const chu = (t, x, y, co_, m = '#f3ead2', rong = 300, canh = 'center') => {
      ctx.textAlign = canh; ctx.font = 'bold ' + Math.max(8, Math.round(co_ * K)) + 'px Tiny5, sans-serif'; ctx.lineWidth = 3; ctx.strokeStyle = '#140a06';
      ctx.strokeText(t, X + x * K, Y + y * K, rong * K); ctx.fillStyle = m; ctx.fillText(t, X + x * K, Y + y * K, rong * K);
    };
    const T = (t, x, y, co_, m, rong) => chu(t, x - 24, y - 18, co_, m, rong);   // chữ theo toạ độ ảnh gốc
    const hop = (r, nen) => { const a = P(r); ctx.beginPath(); ctx.roundRect(a.x, a.y, a.w, a.h, 14 * K); ctx.fillStyle = nen; ctx.fill(); };
    const hinh = (ten, x, y, c) => { const a = BALO.anhVat(ten); if (a) ctx.drawImage(a, X + (x - c / 2) * K, Y + (y - c / 2) * K, c * K, c * K); };
    const oDo = (r, ten, so, c) => { hinh(ten, r.x + r.w / 2, r.y + r.h / 2, c); if (so) chu(so, r.x + r.w - 10, r.y + r.h - 20, 26, '#ffe9a8', r.w - 16, 'right'); };
    const nutDa = (r, t, bat) => { ctx.globalAlpha = bat ? 1 : 0.45; chu(t, r.x + r.w / 2, r.y + r.h / 2 + 2, 34, '#fff1c4', r.w - 90); ctx.globalAlpha = 1; };

    T('Vạc Thuốc ' + (tram.i + 1), 836, 95, 46, '#ffe9a8', 440);
    const v = O()[tram.i];
    if (v) {                                                  // ---- đang chế / đã xong
      const cn = Math.max(0, v.xong - Date.now()), xong = cn <= 0;
      hop(R(120, 195, 940, 838), 'rgba(52,30,16,0.97)');
      T(xong ? 'Xong rồi!' : 'Đang chế lần lượt', 531, 250, 40, xong ? '#9fe07a' : '#ffe9a8', 700);
      const xc = CHETAO.xongCua(v), san = CHETAO.san(v);
      if (!xong) nutDa(XOA, san ? 'Nhận (' + san + ')' : 'Nhận', san > 0);
      let qua = v.tong - cn;
      v.ds.forEach((d, k) => {
        const r = R(170, 295 + k * 92, 892, 379 + k * 92), t = d.n * d.giay * 1000, da = xong || qua >= t, dang = !da && qua >= 0, roi = (d.lay || 0) >= d.n;
        hop(r, dang ? 'rgba(255,170,70,0.2)' : 'rgba(243,234,210,0.09)');
        hinh(d.ra, r.x + 55, r.y + 42, 72); chu(d.ra + ' x' + d.n, r.x + 110, r.y + 43, 28, '#f3ead2', 370, 'left');
        chu(roi ? 'Đã nhận' : da ? 'Xong' : dang ? (xc[k] ? 'xong ' + xc[k] + '/' + d.n + ' · ' : '') + CHETAO.gio(t - qua) : 'Chờ', r.x + r.w - 24, r.y + 43, 28, roi ? '#8d7f66' : da ? '#9fe07a' : dang ? '#ffb347' : '#8d7f66', 230, 'right');
        qua -= t;
        oDo(SLOT(k), d.ra, 'x' + d.n, 90);
      });
      if (!xong) T('Tổng còn ' + CHETAO.gio(cn), 531, 700, 30, '#ffb347', 600);
      hop(R(281, 730, 781, 750), '#140a06'); hop(R(284, 733, 284 + Math.max(2, 494 * (xong ? 1 : 1 - cn / v.tong)), 747), xong ? '#9fe07a' : '#d99a3d');
      T('x' + v.ds.reduce((a, d) => a + d.n, 0), 1140, 704, 40, '#ffe9a8', 95);
      if (!xong) T('Hủy: nhận cái đã xong, trả nguyên liệu phần còn lại', 531, 792, 23, '#c3b190', 760);
      nutDa(CHE, xong ? 'Lấy đồ' : CHETAO.dangChac(tram.i) ? 'Chắc chứ?' : 'Hủy', true);
    } else {                                                  // ---- vạc trống: bảng công thức
      DS.slice(trang * MOI_TRANG, (trang + 1) * MOI_TRANG).forEach((d, i) => {
        const r = HANG(i), nl = Object.entries(d.nl), du = nl.every(([t, n]) => con(t) >= n);
        hop(r, du ? 'rgba(52,30,16,0.97)' : 'rgba(34,20,12,0.97)');
        ctx.globalAlpha = du ? 1 : 0.6;
        hinh(d.ten, r.x + 62, r.y + 64, 104);
        chu(d.ten.replace('Thuốc ', '').replace(/^./, c => c.toUpperCase()), r.x + 126, r.y + 46, 30, '#ffe9a8', 200, 'left'); chu(d.giay + ' giây / bình', r.x + 126, r.y + 86, 22, '#c3b190', 200, 'left');
        nl.forEach(([t, n], j) => {
          const x = r.x + 380 + j * 112, c = Math.max(0, con(t));
          hinh(t, x, r.y + 46, 60); chu(t, x, r.y + 87, 19, '#e0cfa8', 108); chu(c + '/' + n, x, r.y + 112, 25, c >= n ? '#9fe07a' : '#ff8a6a', 108);
        });
        ctx.globalAlpha = 1;
      });
      slots.forEach((s, i) => { if (s) oDo(SLOT(i), s.ten, 'x' + s.n, 90); });
      T('Trang ' + (trang + 1) + '/' + soTrang, 531, 792, 30, '#e0cfa8', 230);
      const sl = slots.reduce((a, o) => a + (o ? o.n : 0), 0);   // ô nhỏ: tổng số bình sẽ chế
      T('x' + sl, 1140, 704, 40, sl ? '#ffe9a8' : '#8d7f66', 95);
      nutDa(XOA, 'Bỏ ra hết', slots.some(Boolean)); nutDa(CHE, 'Chế thuốc', slots.some(Boolean));
    }
    // ---- hướng dẫn từng bước (nhiệm vụ chế thuốc): vòng sáng nhấp nháy chỉ đúng dòng / nút + dòng chữ phía trên bảng
    const hd = window.NHIEMVU && NHIEMVU.goiYThuoc && NHIEMVU.goiYThuoc(), d0 = hd && theoTen[hd.ten];
    if (d0) {
      const v2 = O()[tram.i], ngan = d0.ten.replace('Thuốc ', ''), idx = DS.indexOf(d0), pg = Math.floor(idx / MOI_TRANG);
      let r = null, buoc = '';
      if (v2) { if (Date.now() >= v2.xong) { r = CHE; buoc = 'Bước 3/3: bấm Lấy đồ'; } else buoc = 'Đang chế, chờ một chút rồi bấm Lấy đồ'; }
      else if (slots.some(Boolean)) { r = CHE; buoc = 'Bước 2/3: bấm Chế thuốc'; }
      else if (pg !== trang) { r = NEXT; buoc = 'Bước 1/3: bấm mũi tên sang trang để tìm ' + ngan; }
      else { r = HANG(idx - pg * MOI_TRANG); buoc = 'Bước 1/3: chạm dòng ' + ngan; }
      const bn = P({ x: 130, y: 128, w: 804, h: 56 });
      ctx.fillStyle = 'rgba(20,10,4,0.78)'; ctx.fillRect(bn.x, bn.y, bn.w, bn.h);
      chu(buoc, 531 - 24, 156 - 18, 30, '#ffe27a', 780);
      if (r) {
        const a = P(r), xung = 0.5 + 0.5 * Math.sin(Date.now() / 1000 * 5);
        ctx.save(); ctx.lineWidth = (3 + 2 * xung) * K + 1; ctx.strokeStyle = 'rgba(255,214,74,' + (0.65 + 0.35 * xung) + ')'; ctx.shadowColor = '#ffd24a'; ctx.shadowBlur = 14 * K;
        ctx.strokeRect(a.x - 3 * K, a.y - 3 * K, a.w + 6 * K, a.h + 6 * K); ctx.restore();
      }
    }
    if (baoT > 0) chu(bao, 531 - 24, 182 - 18, 30, '#ffe9a8', 760);
    ctx.restore();
  }
  window.THUOC = { DS, la: ten => !!theoTen[ten], ten: DS.map(d => d.ten), icon: ten => theoTen[ten].icon, uong, capNhat, reset, co, he, buffDs, moTa, mo, dong, down, ve, dangMo: () => mo_, o: chay };
})();
