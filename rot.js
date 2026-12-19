// ===== RỚT TRANG BỊ (14/12/2026): thú chết có tỉ lệ rớt 1 món xuống đất (cột sáng màu phẩm), lại gần bấm nút BÀN TAY / phím F để nhặt vào TÚI TRANG BỊ.
// Thời gian: RIÊNG (chỉ người hạ thú nhặt được) -> CHUNG (ai cũng nhặt được) -> hết thì biến mất; CHOP giây cuối chớp chớp. Game chưa có chơi chung nên mọi món đều là của người chơi này (TOI).
// 14/12/2026: đồ CỦA MÌNH nằm đất 5 giây thì tự bay vào người nếu chủ đứng trong 3 ô (xa hơn thì nằm chờ, vào 3 ô thì bay); đồ chưa thuộc mình thì chờ giờ chung rồi bấm nút nhặt.
// 16/12/2026 (THIET-KE-ITEM-ROI.md bước 2): thú chết còn rớt NGUYÊN LIỆU (bảng CHE-TAO.md mục 4) + boss rớt LÕI BOSS; nằm đất không cột sáng (lõi thì có), tự bay vào BALO sau 1 giây nếu chủ đứng trong 3 ô.
// thu.js gọi ROT.roi(thú, khoảng cấp loài) lúc chết; game.js gọi ROT.capNhat(dt) và ROT.dyn(list, ...) (vẽ xếp theo y). Đồ dưới đất chưa lưu game.
(function () {
  const TL = { thuong: 0.01, tinhanh: 0.10, thulinh: 0.15, boss: 0.20 };   // tỉ lệ rớt 1 món / 1 con
  const BAC_VUNG = { 'dong-co': [1, 2], 'rung-ram': [3, 4], 'dam-lay': [5, 6], 'sa-mac': [7, 8], 'nui-tuyet': [9, 10], 'nui-lua': [11, 11] };   // THIET_KE_NGAY_DEM.md mục 4: 70% bậc thấp / 30% bậc cao
  const VU_KHI = ['kiem', 'dao', 'riu', 'bua', 'thuong', 'cung', 'no', 'boomerang', 'khien'], GIAP = ['mu', 'giap', 'quan', 'choang'];
  const TAM = 62;          // px thế giới: đứng gần bấy nhiêu thì hiện nút bàn tay (bằng vật nhặt tay, nhat.js)
  const RIENG = 30, RIENG_BOSS = 60;   // giây: chỉ chủ (người hạ thú) nhặt được
  const CHUNG = 60;        // giây: sau đó ai cũng nhặt được
  const CHOP = 10;         // giây cuối: chớp chớp rồi biến mất
  const TU_BAY = 5;        // giây: đồ CỦA MÌNH (đang trong giờ riêng) nằm đất tới đây thì tự bay vào người, nếu chủ đứng trong tầm
  const TAM_BAY = 3 * 64;  // px thế giới = 3 ô: chủ đứng xa hơn thì đồ không bay, cứ nằm dưới đất chờ (ai nhặt thì bấm nút bàn tay)
  const TOI = 'toi';       // mã người chơi của máy này (có chơi chung thì thay bằng mã thật)
  const TOI_DA = 40;
  const ds = [];
  const G = () => window.GAME;
  const trong = a => a[Math.floor(Math.random() * a.length)];

  function phamRot(boss) {                      // Tổ Truyền chỉ boss mới rớt; thú khác bốc trúng thì xuống Tinh Xảo
    const id = VK_CHISO.ngauNhienPham();
    return id === 'totruyen' && !boss ? 'tinhxao' : id;
  }
  // TRỨNG THÚ CƯNG (15/12/2026, THIET_KE_THU_CUNG.md): giết con nào rơi trứng con đó, rơi độc lập với trang bị; nhặt vào BALO. Ảnh assets/trung/ (tools/ghep_trung.py).
  const TRUNG_TL = { thuong: 0.10, tinhanh: 0.05, thulinh: 0.03, boss: 0.01 };   // thủ lĩnh 3% (người dùng chốt 16/12/2026): hiếm hơn tinh anh; cùng ảnh + giờ ấp, thú cưng nở ra chỉ số cao hơn
  function roiTrung(b) {
    const L = b.L; if (!L) return;
    const boss = !!L.boss, ta = !boss && !!b.ta, tl = ta && !!b.ta.tl;
    if (Math.random() >= (boss ? TRUNG_TL.boss : tl ? TRUNG_TL.thulinh : ta ? TRUNG_TL.tinhanh : TRUNG_TL.thuong)) return;
    const tenGoc = (window.THU && window.THU.LOAI[b.id] ? window.THU.LOAI[b.id] : L).ten;   // tên loài GỐC (L của tinh anh / thủ lĩnh có tiền tố 'Tinh Anh · ' làm tên trứng không khớp bảng của aptrung.js)
    const ten = 'Trứng ' + tenGoc + (tl ? ' (Thủ Lĩnh)' : ta ? ' (Tinh Anh)' : '');
    const mon = { trung: b.id, ta, boss, ten, anh: BALO.themAnh(ten, 'assets/trung/' + b.id + (ta ? '-ta' : '') + '.webp'), mau: boss ? '#ff8a5a' : ta ? '#ffd65a' : '#efe6cf' };
    if (ds.length >= TOI_DA) ds.shift();
    ds.push({ x: b.x + 30, y: b.y + 4, mon, t: 0, chu: TOI, rieng: boss ? RIENG_BOSS : RIENG });   // lệch sang bên để không đè lên món trang bị rớt cùng
    TB.trangBi(mon, 'Rớt ');
  }
  // NGUYÊN LIỆU THÚ RƠI (CHE-TAO.md mục 4; tên khớp ICON của balo.js). Khoá = id loài trong thu.js. Rơi CHẮC CHẮN mọi loại trong danh sách.
  const NL_SL = [1, 3], HE_TINH_ANH = 2, HE_THU_LINH = 3;     // số lượng mỗi loại / 1 thú thường (TẠM, chỉnh khi test); tinh anh x2. Huyết Thực x2 thêm sau khi làm xong bước 8-9 THIET_KE_NGAY_DEM
  const DA_XUONG_NANH = ['Da thú', 'Xương', 'Nanh vuốt', 'Thịt'], LONG_DA = ['Mảnh băng', 'Lông len', 'Da thú'], THU_LON_LUA = ['Tim lửa', 'Xương', 'Nanh vuốt'];
  const NL = {
    slime: ['Gel slime'], cuubong: ['Lông len', 'Da thú', 'Thịt'], naisungxanh: ['Da thú', 'Thịt'],                                    // Đồng Cỏ
    heorung: DA_XUONG_NANH, raptor: DA_XUONG_NANH, soixam: DA_XUONG_NANH.concat('Lông len'), baoden: DA_XUONG_NANH,                    // Rừng Rậm
    cockhonglo: ['Túi độc'], ruada: ['Túi độc', 'Xương'], slimedoc: ['Túi độc', 'Gel slime'], chuongchuong: ['Túi độc'], hoaanthit: ['Túi độc'],   // Đầm Lầy
    lacda: ['Da thú', 'Thịt'], thanlan: ['Vảy cứng'], dadieu: ['Vảy cứng'], bocap: ['Vảy cứng'], ranhomang: ['Vảy cứng'], slimecat: ['Gel slime'],   // Sa Mạc
    soituyet: LONG_DA, voimamut: LONG_DA, tuanloc: LONG_DA, caotuyet: LONG_DA,                                                         // Núi Tuyết: thú có lông (GIẢ ĐỊNH 4 loài này) thêm Lông len + Da thú
    slimephale: ['Mảnh băng'], cutuyet: ['Mảnh băng'], tinhlinhtuyet: ['Mảnh băng'],
    chienma: THU_LON_LUA, khunglongbasung: THU_LON_LUA, tegiac: THU_LON_LUA, chosan: THU_LON_LUA,                                      // Núi Lửa: thú lớn (GIẢ ĐỊNH 4 loài này) thêm Xương + Nanh vuốt
    slimedungnham: ['Tim lửa'], thanglanbay: ['Tim lửa'], kynhong: ['Tim lửa'], doilua: ['Tim lửa']
  };
  const LOI = { 'rung-ram': 'Lõi Rừng', 'dam-lay': 'Lõi Đầm', 'sa-mac': 'Lõi Sa Mạc', 'nui-tuyet': 'Lõi Tuyết', 'nui-lua': 'Lõi Lửa' };   // boss rơi chắc chắn 1 lõi của vùng (Đồng Cỏ không có boss)
  function themDs(d) {                          // đầy chỗ thì bỏ nguyên liệu cũ nhất trước (không đụng trang bị / trứng / lõi)
    if (ds.length >= TOI_DA) { const i = ds.findIndex(q => q.mon.nl && !q.mon.loi); ds.splice(i >= 0 ? i : 0, 1); }
    ds.push(d);
  }
  function roiNguyenLieu(b) {
    const L = b.L; if (!L) return;
    const ra = [];                              // [tên, số lượng, là lõi?]
    if (L.boss) { if (LOI[L.vung]) ra.push([LOI[L.vung], 1, true]); }
    else for (const ten of NL[b.id] || []) ra.push([ten, (NL_SL[0] + Math.floor(Math.random() * (NL_SL[1] - NL_SL[0] + 1))) * (b.ta ? (b.ta.tl ? HE_THU_LINH : HE_TINH_ANH) : 1), false]);
    ra.forEach(([ten, n, loi], i) => {
      const mon = { nl: true, loi, ten, n, anh: BALO.anhVat(ten), mau: loi ? '#ffb347' : '#efe6cf' };
      themDs({ x: b.x + (i - (ra.length - 1) / 2) * 28, y: b.y + 20, mon, t: 0, chu: TOI, rieng: L.boss ? RIENG_BOSS : RIENG });   // xếp hàng ngang dưới xác thú
    });
  }
  const baoNhat = (mon, dau) => mon.nl ? TB.vat(mon.ten, mon.n) : TB.trangBi(mon, dau);   // nguyên liệu: khung "Da thú x3" cộng dồn
  const vaoTui = mon => mon.nl ? BALO.them(mon.ten, mon.n) : mon.trung ? BALO.them(mon.ten) : TRANGBI.them(mon);   // nguyên liệu + trứng vào Balo, trang bị vào túi trang bị
  const dayTui = mon => TB.bao(mon.trung || mon.nl ? 'Balo đầy' : 'Túi trang bị đầy');
  function roi(b, khoang) {
    roiTrung(b);
    roiNguyenLieu(b);
    const L = b.L, bv = L && BAC_VUNG[L.vung]; if (!bv) return;
    const boss = !!L.boss;
    if (Math.random() >= (boss ? TL.boss : b.ta ? (b.ta.tl ? TL.thulinh : TL.tinhanh) : TL.thuong) * THUOC.he('may', 1.3)) return;
    const loai = Math.random() < 0.5 ? trong(VU_KHI) : trong(GIAP);
    const bac = Math.random() < 0.7 ? bv[0] : bv[1];
    const cap = boss || !khoang ? b.lv : khoang[0] + Math.floor(Math.random() * (khoang[1] - khoang[0] + 1));
    const mon = TRANGBI.tao(loai, bac, cap, phamRot(boss));
    if (!mon) return;
    if (ds.length >= TOI_DA) ds.shift();
    ds.push({ x: b.x, y: b.y, mon, t: 0, chu: TOI, rieng: boss ? RIENG_BOSS : RIENG });
    TB.trangBi(mon, 'Rớt ');
  }
  const het = d => d.rieng + CHUNG;                          // tuổi thọ của món
  const duoc = (d, ai) => d.t >= d.rieng || d.chu === ai;    // người `ai` nhặt được món này chưa
  function timGan() {
    const p = G().pl; if (p.hp <= 0 || p.act === 'death') return null;
    let tot = null, d0 = TAM;
    for (const d of ds) { if (d.bay) continue; const k = Math.hypot(d.x - p.x, (d.y - p.y) * 1.2); if (k < d0 && duoc(d, TOI)) { d0 = k; tot = d; } }
    return tot;
  }
  function nhat() {                                          // bấm nút bàn tay: nhặt món gần nhất; trả false nếu không có món nào trong tầm
    const d = timGan(); if (!d) return false;
    if (vaoTui(d.mon)) { ds.splice(ds.indexOf(d), 1); baoNhat(d.mon, 'Nhặt '); }
    else dayTui(d.mon);
    return true;
  }
  function capNhat(dt) {
    const p = G().pl, song = p.hp > 0 && p.act !== 'death';
    for (let i = ds.length - 1; i >= 0; i--) {
      const d = ds[i];
      if (!d.bay) { if ((d.t += dt) >= het(d)) { ds.splice(i, 1); continue; } }
      else d.t += dt;
      // đồ của mình, còn trong giờ riêng, nằm đất đủ TU_BAY giây, chủ đứng trong 3 ô -> tự bay vào người (không thì nằm chờ, chủ lại gần cũng bay)
      if (!d.bay && !d.day && song && d.chu === TOI && d.t >= (d.mon.nl ? 1 : TU_BAY) && d.t < d.rieng && Math.hypot(d.x - p.x, d.y - p.y) <= TAM_BAY) { d.bay = true; d.v = 0; d.tb = 0; }
      if (d.bay) {
        d.tb += dt; d.v = Math.min(900, d.v + 1500 * dt);
        const dx = p.x - d.x, dy = (p.y - 6) - d.y, k = Math.hypot(dx, dy);
        if (k <= Math.max(10, d.v * dt) || d.tb > 1.5) {                    // tới người (hoặc bay quá lâu): vào túi
          if (vaoTui(d.mon)) { ds.splice(i, 1); baoNhat(d.mon, 'Nhặt '); }
          else { d.bay = false; d.day = true; dayTui(d.mon); }  // túi đầy: nằm lại đất, khỏi tự bay nữa
        } else { d.x += dx / k * d.v * dt; d.y += dy / k * d.v * dt; }
      }
    }
  }
  function veMon(ctx, d) {
    const P = VK_CHISO.pham(d.mon.pham), mau = d.mon.mau || P.mau, nay = d.t < 0.45 ? Math.sin(d.t / 0.45 * Math.PI) * 26 : 0;   // nảy lên lúc rớt
    const y = d.y - 16 - nay + (d.bay ? 0 : Math.sin(d.t * 2.5) * 2), cao = 150 + VK_CHISO.PHAM.indexOf(P) * 20;   // phẩm cao thì cột cao hơn
    ctx.save();
    if (d.t > het(d) - CHOP && Math.sin(d.t * 14) < 0) ctx.globalAlpha = 0.15;   // sắp mất: chớp chớp
    const tho = 0.85 + 0.15 * Math.sin(d.t * 3);
    if (!d.bay && (!d.mon.nl || d.mon.loi)) for (const [rong, dam] of [[30, '88'], [14, 'ee'], [5, 'ff']]) {      // cột sáng: lớp ngoài mờ rộng + lõi hẹp, tan dần lên trên
      const g = ctx.createLinearGradient(0, d.y, 0, d.y - cao);
      g.addColorStop(0, mau + dam); g.addColorStop(0.55, mau + '77'); g.addColorStop(1, mau + '00');
      ctx.fillStyle = g; ctx.fillRect(d.x - rong * tho / 2, d.y - cao, rong * tho, cao);
    }
    const g = ctx.createRadialGradient(d.x, y, 0, d.x, y, 28);
    g.addColorStop(0, mau); g.addColorStop(0.5, mau + '88'); g.addColorStop(1, mau + '00');
    ctx.fillStyle = g; ctx.fillRect(d.x - 28, y - 28, 56, 56);
    if (!d.bay) { ctx.fillStyle = 'rgba(25,22,12,0.3)'; ctx.beginPath(); ctx.ellipse(d.x, d.y, 11, 4, 0, 0, Math.PI * 2); ctx.fill(); }
    const im = TRANGBI.anhCua(d.mon);
    const c = d.mon.trung ? 54 : d.mon.loi ? 40 : d.mon.nl ? 28 : 34;                        // ảnh trứng có viền trống quanh nên vẽ to hơn
    if (im) ctx.drawImage(im, d.x - c / 2, y - c / 2, c, c);
    else { ctx.fillStyle = mau; ctx.fillRect(d.x - 5, y - 5, 10, 10); }
    ctx.restore();
  }
  function veNhan(ctx, d) {                                    // tên + thời gian còn lại của món sẽ nhặt khi bấm (vẽ trên mọi vật, cỡ chữ cố định trên màn hình)
    const z = 1 / G().cam.zoom, con = Math.ceil(d.t < d.rieng ? d.rieng - d.t : het(d) - d.t), y = d.y - 16;
    ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.lineWidth = 3.5 * z; ctx.strokeStyle = '#140a06';
    const mui = y - 18 + Math.sin(d.t * 5) * 2.5 * z;          // mũi tên chỉ xuống, nhấp nhô: cùng kiểu vật nhặt tay (nhat.js)
    ctx.beginPath(); ctx.moveTo(d.x, mui); ctx.lineTo(d.x - 8 * z, mui - 10 * z); ctx.lineTo(d.x + 8 * z, mui - 10 * z); ctx.closePath();
    ctx.stroke(); ctx.fillStyle = '#ffc24a'; ctx.fill();
    for (const [chu, dy, co, m] of [[d.mon.n > 1 ? d.mon.ten + ' x' + d.mon.n : d.mon.ten, -35, 13, d.mon.mau || VK_CHISO.pham(d.mon.pham).mau], [(d.t < d.rieng ? 'Của bạn ' : 'Ai cũng nhặt được ') + con + 's', -19, 11, '#f3ead2']]) {
      ctx.font = 'bold ' + co * z + 'px Tiny5, sans-serif'; ctx.strokeText(chu, d.x, mui + dy * z); ctx.fillStyle = m; ctx.fillText(chu, d.x, mui + dy * z);
    }
    ctx.restore();
  }
  function dyn(list, ctx, left, top, right, bottom) {
    const gan = timGan();
    for (const d of ds) if (d.x > left - 40 && d.x < right + 40 && d.y > top - 40 && d.y < bottom + 200) list.push({ z: d.y, f: () => veMon(ctx, d) });
    if (gan) list.push({ z: 1e9 - 2.8, f: () => veNhan(ctx, gan) });
  }
  window.ROT = { TL, NL, LOI, roi, capNhat, dyn, ds, nhat, co: () => !!timGan() };
})();
