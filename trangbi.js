// ===== TRANG BỊ (14/12/2026): khung ngang, nửa trái = nhân vật trên bệ đá + 9 ô, nửa phải = món đang mặc + danh sách món cùng loại trong TÚI TRANG BỊ + so sánh chỉ số + nút Tháo / Mặc.
// TÚI TRANG BỊ nằm RIÊNG với Balo (Balo chỉ để nguyên liệu, thuốc...): mỗi món chiếm 1 chỗ, không gộp. Chạm ô -> nửa phải liệt kê món cùng loại, chạm món để so sánh, bấm Mặc để đổi (món cũ tự về túi).
// Vũ khí + Khiên CŨNG vào túi (14/12/2026, vì tinh anh rớt cả 9 loại vũ khí): món { loai: 'vukhi', vk, bac, cap } / { loai: 'khien', bac, cap }; mặc -> GAME.vuKhi / GAME.khien (rig.setVuKhi / setKhien, rig.vk.cap = cấp). Đồ lưu trong bộ nhớ (chưa có lưu game). Chưa có hệ rớt đồ: nút tạm "Nhận đồ thử" (TRANGBI.doThu) cho 1 món ngẫu nhiên.
// NỐI GAME (14/12/2026): mặc / tháo -> dongBo(): (1) mu / giap / quan / choang đổi hình nhân vật qua GAME.trangBi -> rig.equip(loai, món.bo); (2) chỉ số 'Máu' / 'Công' / 'Thủ' cộng thẳng vào pl.hpMax / pl.cong / pl.thu qua GAME.datChiSo (game.js datChiSoTheoCap). Món cần thêm trường bo (id bộ), vd { loai: 'giap', bo: 'dong', ... }.
// game.js gọi: TRANGBI.mo / dong / down / move / up / wheel / ve / dangMo.  Hệ rớt đồ gọi: TRANGBI.them({ loai: 'mu', ten, pham: 'vung'|'tho'|'chac'|'kheo'|'tinhxao'|'totruyen', anh?, cs: [['Thủ', 5], ['Máu', 20]] }) -> true / false (túi đầy).
// Loại ô (loai): mu, giap, quan, choang, riu, cup, liem (+ vukhi, khien sau này). TRANGBI.tong() = tổng chỉ số các món đang mặc { 'Thủ': 5, ... } cho hệ chỉ số dùng.
(function () {
  const FW = 1375, FH = 837, MAX = 100;         // cỡ ảnh khung (mọi toạ độ dưới đây theo px ảnh khung); MAX = số chỗ của túi trang bị
  const anh = {};
  const nap = (k, f) => { const im = new Image(); im.onload = () => { anh[k] = im; }; im.src = 'assets/ui/' + f + '.png'; };
  nap('khung', 'trang-bi-khung'); nap('be', 'trang-bi-be'); nap('o', 'trang-bi-o-thuong'); nap('chon', 'trang-bi-o-chon'); nap('cu', 'trang-bi-o-cu');
  nap('nut', 'balo-nut'); nap('nut-nhan', 'balo-nut-nhan');
  nap('khoa', 'nut-o-khoa');                    // ổ khóa CHUNG của cả game (xem CLAUDE.md)
  for (const n of ['mu', 'choang', 'giap', 'quan', 'vukhi', 'khien', 'riu', 'cup', 'liem']) nap('bong-' + n, 'trang-bi-bong-' + n);
  const VK = { kiem: 'Kiếm', dao: 'Đao', riu: 'Rìu', thuong: 'Thương', bua: 'Búa', cung: 'Cung', no: 'Nỏ', boomerang: 'Boomerang' };
  const cacheIc = {};                           // icon món đồ nạp lười theo đường dẫn (m.icon, vd assets/vu-khi/kiem-04.png); m.anh = Image có sẵn thì dùng luôn
  const cacheMac = {};                           // mũ / giáp / quần / choàng: cắt từ ảnh mặc trên người (assets/trang-bi/<loại>-<bộ>.webp)
  function anhMac(m) {
    const ten = (m.loai === 'giap' ? 'ao' : m.loai) + '-' + m.bo; let c = cacheMac[ten];
    if (c !== undefined) return c;
    cacheMac[ten] = null;
    const im = new Image();
    im.onload = () => {
      const w = m.loai === 'choang' ? im.width : im.width / 15, sx = m.loai === 'choang' ? 0 : 14 * w;   // dải 15 dáng: ô 14 = đứng
      const t = document.createElement('canvas'); t.width = Math.round(w); t.height = im.height;
      const g = t.getContext('2d', { willReadFrequently: true }); g.drawImage(im, sx, 0, w, im.height, 0, 0, t.width, t.height);
      const p = g.getImageData(0, 0, t.width, t.height).data; let x0 = t.width, y0 = t.height, x1 = -1, y1 = -1;
      for (let y = 0; y < t.height; y++) for (let x = 0; x < t.width; x++) if (p[(y * t.width + x) * 4 + 3] > 20) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      if (x1 < 0) return;
      const bw = x1 - x0 + 1, bh = y1 - y0 + 1, s = Math.max(bw, bh), o2 = document.createElement('canvas'); o2.width = o2.height = s;
      o2.getContext('2d').drawImage(t, x0, y0, bw, bh, (s - bw) / 2, (s - bh) / 2, bw, bh); cacheMac[ten] = o2;
    };
    im.src = 'assets/trang-bi/' + ten + '.webp';
    return null;
  }
  const anhCua = m => { if (!m) return null; if (m.anh) return m.anh; if (m.bo) return anhMac(m); if (!m.icon) return null; let im = cacheIc[m.icon]; if (!im) { im = cacheIc[m.icon] = new Image(); im.onload = () => { im.ok = true; }; im.src = m.icon; } return im.ok ? im : null; };
  const BAC_TEN = ['Gỗ', 'Đá', 'Xương', 'Đồng', 'Bạc', 'Vàng', 'Kim cương', 'Ngọc', 'Hắc diệm', 'Dung nham', 'Hư không'];   // 11 bậc rớt (thiết kế ngày đêm mục 4)
  const BO_BAC = ['la', 'da', 'xuong', 'dong', 'bac', 'vang', 'kimcuong', 'ngoc', 'hacdiem', 'dungnham', 'void'];            // id bộ giáp (BO_TB, nhanvat.js) theo bậc 1..11
  const b2 = b => String(b).padStart(2, '0');

  // ---- bố cục (px ảnh khung): vùng trái x 75..855, vùng phải x 905..1300, cùng y 135..765
  const S = 108, BUOC = 124;                    // cỡ ô + bước dọc
  const COT_T = 100, COT_P = 725;               // cột ô bên trái / bên phải nhân vật
  const SLOTS = [
    { id: 'mu', ten: 'Mũ', x: COT_T, y: 150, kieu: 'o' }, { id: 'giap', ten: 'Giáp', x: COT_T, y: 150 + BUOC, kieu: 'o' }, { id: 'quan', ten: 'Quần', x: COT_T, y: 150 + 2 * BUOC, kieu: 'o' },
    { id: 'choang', ten: 'Choàng', x: COT_P, y: 150, kieu: 'o' }, { id: 'vukhi', ten: 'Vũ khí', x: COT_P, y: 150 + BUOC, kieu: 'o' }, { id: 'khien', ten: 'Khiên', x: COT_P, y: 150 + 2 * BUOC, kieu: 'o' },
    { id: 'riu', ten: 'Rìu', x: 282, y: 644, kieu: 'cu' }, { id: 'cup', ten: 'Cúp', x: 412, y: 644, kieu: 'cu' }, { id: 'liem', ten: 'Liềm', x: 542, y: 644, kieu: 'cu' },
  ];
  const BE = { x: 231, y: 430, w: 470 };         // bệ đá; chân nhân vật đứng giữa mặt bệ
  const BE_CHAN = [0.5, 0.30];                   // vị trí mặt bệ trong ảnh bệ (tỉ lệ)
  const NV_CAO = 240;                            // chiều cao nhân vật trên khung (px ảnh khung)
  const ROW = 80;                                // cao 1 dòng trong danh sách
  const V = { tieuDe: { x: 520, y: 38, w: 335, h: 74 }, dong: { x: 1255, y: 40, w: 110, h: 110 },
    ten: { x: 920, y: 145, w: 370, h: 50 }, hinh: { x: 1017, y: 225, w: 170, h: 170 }, dong1: { x: 925, y: 420, w: 360, h: 40 },
    mac: { x: 925, y: 197, w: 90, h: 90 }, tenMac: { x: 1030, y: 205, w: 255, h: 36 }, csMac: { x: 1030, y: 247, w: 255, h: 34 },
    ds: { x: 920, y: 290, w: 370, h: 390 }, ss: { x: 230, y: 180, w: 470, h: 40 },
    thao: { x: 1015, y: 688, w: 180, h: 72 }, bamMac: { x: 1015, y: 688, w: 180, h: 72 } };
  const phamCua = m => VK_CHISO.pham(m && m.pham);                          // phẩm chất (tên, màu, hệ số): bảng ở assets/vu-khi/chiso.js
  const hangPham = m => VK_CHISO.PHAM.indexOf(phamCua(m));

  const o = {};                                  // đồ đang mặc: o[loai] = món
  const tui = [];                                // TÚI TRANG BỊ (riêng với Balo)
  let uid = 0, dangMo = false, chon = null, sel = null, cuon = 0, tay = null, K = 1, X = 0, Y = 0, nhan = null, nhanT = 0, bao = '', baoT = 0, hp0 = 0, truoc = 0;
  const P = r => ({ x: X + r.x * K, y: Y + r.y * K, w: r.w * K, h: r.h * K });
  const trong = (p, r, le = 0) => { const a = P(r); return p.x >= a.x - le && p.x <= a.x + a.w + le && p.y >= a.y - le && p.y <= a.y + a.h + le; };
  const oR = s => ({ x: s.x, y: s.y, w: S, h: S });
  const thongBao = t => { bao = t; baoT = 2; };
  const diem = m => (m.cs || []).reduce((a, [, g]) => a + g, 0);

  // ---- dữ liệu
  function them(m) {                             // thêm món vào túi trang bị
    if (!m || !m.loai || tui.length >= MAX) return false;
    tui.push(Object.assign({ pham: 'tho', cs: [] }, m, { uid: ++uid })); return true;
  }
  const BO_HINH = ['mu', 'giap', 'quan', 'choang'];   // 4 loại đổi HÌNH nhân vật (rig.equip, nhanvat.js); rìu / cúp / liềm chỉ cộng chỉ số
  let daVk = '', daKh = '';
  function dongBo(ep) {                            // đồng bộ với game: hình nhân vật (món.bo = id bộ trong BO_TB: la, da, xuong, dong, bac, vang, kimcuong, ngoc, hacdiem, dungnham, lansu, tuanloc, void) + cộng / trừ chỉ số
    const G = window.GAME; if (!G) return;
    if (G.trangBi) for (const l of BO_HINH) G.trangBi(l, (o[l] && o[l].bo) || null);
    const v = o.vukhi, k = o.khien, sv = v ? v.vk + ':' + v.bac + ':' + v.cap + ':' + v.pham : '', sk = k ? String(k.bac) : '';   // vũ khí / khiên: chỉ đặt lại khi đổi (đặt lại làm mất trạng thái giương cung...)
    if (G.vuKhi && (ep || sv !== daVk)) { G.vuKhi(v ? v.vk : null, v ? v.bac : 1, v ? v.cap : 1, v ? v.pham : 'tho'); daVk = sv; }
    if (G.khien && (ep || sk !== daKh)) { G.khien(k ? k.bac : 0); daKh = sk; }
    if (G.datChiSo) { G.datChiSo(); hp0 = G.pl.hp; }   // hp0: để việc hạ máu tối đa khi tháo đồ không bị tính là "bị đánh" (tự đóng màn hình)
  }
  function moVuKhi(vk, bac, cap, pham = 'tho') {          // món VŨ KHÍ { loai: 'vukhi', vk: 'kiem'..., bac 1..11, cap 1..100 }; công tính bằng VK_CHISO.cong (game cộng riêng vào pl.congVk, KHÔNG qua tong())
    if (!VK[vk]) return null; bac = Math.max(1, Math.min(11, bac | 0 || 1)); cap = Math.max(1, Math.min(100, cap | 0 || 1));
    return { loai: 'vukhi', vk, bac, cap, ten: VK[vk] + ' ' + BAC_TEN[bac - 1] + ' ' + phamCua({ pham }).ten, pham, icon: 'assets/vu-khi/' + vk + '-' + b2(bac) + '.png', cs: [['Công', window.VK_CHISO ? VK_CHISO.cong(vk, bac, cap, pham) : 0], ['Bậc', bac], ['Cấp', cap]] };
  }
  function moKhien(bac, cap, pham = 'tho') {              // món KHIÊN { loai: 'khien', bac 1..11 }; mức đỡ lấy từ VK_KHIEN.giam (game, khDo)
    bac = Math.max(1, Math.min(11, bac | 0 || 1)); cap = Math.max(1, Math.min(100, cap | 0 || 1));
    return { loai: 'khien', bac, cap, ten: 'Khiên ' + BAC_TEN[bac - 1] + ' ' + phamCua({ pham }).ten, pham, icon: 'assets/vu-khi/khien-' + b2(bac) + '.png', cs: [['Đỡ %', window.VK_KHIEN ? VK_KHIEN.giam[bac - 1] : 0], ['Bậc', bac], ['Cấp', cap]] };
  }
  function moGiap(loai, bac, cap, pham = 'tho') {         // món GIÁP (mu / giap / quan / choang): chỉ số = VK_CHISO.giap (assets/vu-khi/chiso.js)
    const ten = { mu: 'Mũ', giap: 'Giáp', quan: 'Quần', choang: 'Choàng' }[loai];
    if (!ten) return null; bac = Math.max(1, Math.min(11, bac | 0 || 1)); cap = Math.max(1, Math.min(100, cap | 0 || 1));
    return { loai, bo: BO_BAC[bac - 1], bac, cap, ten: ten + ' ' + BAC_TEN[bac - 1] + ' ' + phamCua({ pham }).ten, pham, cs: VK_CHISO.giap(loai, bac, cap, pham) };
  }
  function doThu(cap) {                           // NÚT TẠM: 1 món ngẫu nhiên vào túi (8 vũ khí, khiên, mũ, giáp, quần, choàng; bậc 1..11). Xóa khi có hệ rớt đồ
    const bac = 1 + Math.floor(Math.random() * 11), r = Math.floor(Math.random() * 13), pham = VK_CHISO.ngauNhienPham();
    const m = r < 8 ? moVuKhi(Object.keys(VK)[r], bac, cap, pham) : r === 8 ? moKhien(bac, cap, pham) : moGiap(['mu', 'giap', 'quan', 'choang'][r - 9], bac, cap, pham);
    return m && them(m) ? m : null;
  }
  const laHai = m => !!m && m.loai === 'vukhi' && (m.vk === 'cung' || m.vk === 'no');   // Cung / Nỏ cầm 2 tay: không dùng khiên
  const khoaKhien = () => laHai(o.vukhi);                                              // ô Khiên có ổ khóa khi đang trang bị Cung / Nỏ
  function catKhien() { if (!o.khien) return; tui.push(o.khien); delete o.khien; }     // khiên đang mặc văng về túi (người gọi đã kiểm túi còn chỗ)
  function dat(loai, m) { if (m && loai === 'khien' && khoaKhien()) return; if (m) o[loai] = Object.assign({ pham: 'tho', cs: [], loai }, m, { uid: ++uid }); else delete o[loai]; if (m && loai === 'vukhi' && laHai(m)) catKhien(); dongBo(); }   // đặt thẳng lên người (nạp lại game / thử)
  function thao(loai) {                          // tháo món đang mặc về túi; trả món đó, hoặc null nếu không tháo được
    const m = o[loai]; if (!m) return null;
    if (tui.length >= MAX) { thongBao('Túi trang bị đầy'); return null; }
    delete o[loai]; tui.push(m); dongBo(); return m;
  }
  function mac(uidM) {                           // mặc món trong túi; món đang mặc cùng loại về chỗ cũ
    const i = tui.findIndex(m => m.uid === uidM); if (i < 0) return false;
    const m = tui[i], cu = o[m.loai];
    if (m.loai === 'khien' && khoaKhien()) { thongBao('Cung / Nỏ dùng 2 tay: khiên bị khóa'); return false; }
    const cat = m.loai === 'vukhi' && laHai(m) && o.khien;                  // mặc Cung / Nỏ khi đang có khiên: khiên văng về túi
    if (cat && cu && tui.length >= MAX) { thongBao('Túi đầy, không cất được khiên'); return false; }   // đổi món (túi không đổi chỗ) rồi còn thêm khiên
    o[m.loai] = m; if (cu) tui[i] = cu; else tui.splice(i, 1);
    if (cat) { catKhien(); thongBao('Khiên đã về túi (Cung / Nỏ dùng 2 tay)'); }
    dongBo(); return true;
  }
  function tong() { const t = {}; for (const l in o) if (l !== 'vukhi' && l !== 'khien') for (const [nh, g] of o[l].cs || []) t[nh] = (t[nh] || 0) + g; return t; }
  const mon = id => o[id] || null;              // món trong ô = đồ đang mặc
  const dsCua = id => id ? tui.filter(m => m.loai === id).sort((a, b) => hangPham(b) - hangPham(a) || diem(b) - diem(a)) : [];
  function soSanh(moi, cu) {                     // [[nhãn, giá trị mới, chênh so với món đang mặc]]
    const cc = new Map((cu && cu.cs || []).map(([n, g]) => [n, g])), r = [];
    for (const [n, g] of moi.cs || []) { r.push([n, g, g - (cc.get(n) || 0)]); cc.delete(n); }
    for (const [n, g] of cc) r.push([n, 0, -g]);
    return r;
  }
  const pt = v => Math.round(v * 100) + '%', giay = v => +v.toFixed(1) + 's';
  function moTaNoiTai(vk, bac) {
    const n = window.VK_CHISO && VK_CHISO.noiTai(vk, bac); if (!n) return '';
    return { kiem: () => 'Sắc bén: chí mạng gây x' + n.critX.toFixed(2) + ' sát thương', dao: () => 'Liên Trảm: nhát thứ 3 liên tiếp cùng mục tiêu +' + pt(n.them),
      riu: () => 'Xuất huyết: ' + pt(n.xs) + ' gây chảy máu ' + giay(n.giay) + ', mỗi giây ' + Math.round(n.dps * 10) + '% công, cộng dồn 4 tầng', bua: () => 'Chấn Động: ' + pt(n.xs) + ' làm choáng ' + giay(n.giay),
      thuong: () => 'Kết Liễu: mục tiêu dưới ' + pt(n.nguong) + ' máu nhận thêm ' + pt(n.them), cung: () => 'Ghim Chân: ' + pt(n.xs) + ' làm chậm ' + pt(n.cham) + ' trong ' + giay(n.giay) + ', bạn chạy nhanh +' + pt(n.chay),
      no: () => 'Phá Giáp: mục tiêu nhận thêm ' + pt(n.them) + ' trong ' + giay(n.giay), boomerang: () => 'Đà Xoay: lượt về +' + pt(n.them) + ', dội sang mục tiêu khác ' + pt(n.doi) }[vk]();
  }
  function thongTin(m, cu) {                     // [[chữ, màu]] mọi thông tin của món; cu = món đang mặc để hiện chênh lệch
    const r = [[(SLOTS.find(s => s.id === m.loai) || {}).ten + ' · ' + phamCua(m).ten + (m.loai === 'khien' ? '' : ' (x' + String(phamCua(m).he).replace('.', ',') + ')'), phamCua(m).mau]];
    if (m.bac) r.push(['Bậc: ' + BAC_TEN[m.bac - 1] + ' (' + m.bac + '/11)']);
    if (m.cap) r.push(['Cấp: ' + m.cap + '/100']);
    const cc = new Map((cu && cu.cs || []));
    for (const [n, g] of m.cs || []) {
      if (n === 'Bậc' || n === 'Cấp') continue;
      const d = cu === undefined ? 0 : g - (cc.get(n) || 0); cc.delete(n);
      r.push([(n === 'Đỡ %' ? 'Đỡ: giảm ' + g + '% sát thương' : n + ': ' + g) + (d ? '  (' + dau(d) + ')' : ''), d ? mauD(d) : '#8dff9f']);
    }
    if (cu) for (const [n, g] of cc) if (n !== 'Bậc' && n !== 'Cấp' && g) r.push([n + ': 0  (' + dau(-g) + ')', mauD(-g)]);
    if (m.loai === 'vukhi' && window.VK_CHISO) {
      const L = VK_CHISO.LOAI[m.vk];
      r.push(['Chí mạng: ' + pt(VK_CHISO.crit(m.vk, m.bac))], ['Tốc độ đánh: ' + L.toc], ['Cầm: ' + (laHai(m) ? '2 tay (không dùng khiên)' : '1 tay')], ['Vai trò: ' + VK_CHISO.VAI_TRO[m.vk]], [moTaNoiTai(m.vk, m.bac), '#ffd98a']);
    }
    if (m.loai === 'khien' && window.VK_KHIEN) {
      r.push(['Hồi sau khi đỡ: ' + VK_KHIEN.hoi + 's']);
      const k = VK_KHIEN.kem[m.bac - 1];
      if (k) r.push([k.thuTang ? 'Đỡ xong: tăng thủ ' + k.thuTang + '% trong ' + k.giay + 's' : k.phan ? 'Đỡ xong: phản ' + k.phan + '% sát thương' : 'Đỡ xong: làm choáng ' + k.choang + 's', '#ffd98a']);
    }
    return r;
  }
  const dau = d => (d > 0 ? '+' : '') + d, mauD = d => d > 0 ? '#8dff9f' : d < 0 ? '#ff8a6a' : '#cdbfa0';

  // ---- điều khiển: bình thường = thông tin món đang mặc + nút Thay; bấm Thay = lưới ô đồ che nửa trái, chạm ô để xem, bấm Mặc
  const LUOI = { x: 90, y: 215, o: 118, buoc: 124, cot: 6, h: 540 }, KHUNG_LUOI = { x: 75, y: 135, w: 780, h: 630 }, DONG_LUOI = { x: 770, y: 145, w: 70, h: 62 };
  let doi = false, ttCao = 0, ttCuon = 0;
  const oLuoi = () => (mon(chon) ? ['thao'] : []).concat(dsCua(chon));   // ô đầu = tháo món đang mặc
  const cuonMax = () => Math.max(0, Math.ceil(oLuoi().length / LUOI.cot) * LUOI.buoc - LUOI.h);
  const datCuon = c => { cuon = Math.max(0, Math.min(cuonMax(), c)); };
  const datTt = c => { ttCuon = Math.max(0, Math.min(Math.max(0, ttCao - V.ds.h), c)); };
  function chonO(id) { chon = chon === id ? null : id; doi = false; sel = null; cuon = 0; ttCuon = 0; bao = ''; baoT = 0; tay = null; }
  function mo() { dangMo = true; chon = null; doi = false; sel = null; cuon = 0; ttCuon = 0; tay = null; bao = ''; baoT = 0; nhan = null; hp0 = window.GAME.pl.hp; }
  function dong() { dangMo = false; tay = null; }
  function bam(k) {
    nhan = k; nhanT = 0.15;
    if (!chon) { thongBao('Chọn một ô trước'); return; }
    if (k === 'thay') { if (!oLuoi().length) thongBao('Túi chưa có món nào'); else { doi = true; sel = null; cuon = 0; ttCuon = 0; } return; }
    const m = tui.find(x => x.uid === sel);
    if (!m) thongBao('Chạm một món trong lưới');
    else { const kh = !!o.khien; if (mac(m.uid)) { doi = false; sel = null; ttCuon = 0; if (!(kh && !o.khien)) thongBao('Đã mặc ' + m.ten); } }
  }
  function down(p, id) {                         // đang mở: nuốt mọi cú chạm
    if (!dangMo) return false;
    if (trong(p, V.dong, 6)) { dong(); return true; }
    if (doi) {
      if (trong(p, DONG_LUOI, 8)) { doi = false; sel = null; ttCuon = 0; return true; }
      if (trong(p, KHUNG_LUOI)) { tay = { id, y0: p.y, y: p.y, drag: false, p, vung: 'luoi' }; return true; }
    } else for (const s of SLOTS) if (trong(p, oR(s), 2)) { if (s.id === 'khien' && khoaKhien()) { chon = null; sel = null; thongBao('Ô Khiên bị khóa: đang cầm Cung / Nỏ (2 tay)'); } else chonO(s.id); return true; }
    if (chon && trong(p, V.ds)) { tay = { id, y0: p.y, y: p.y, drag: false, p, vung: 'tt' }; return true; }
    if (chon && trong(p, doi ? V.bamMac : V.thao, 2)) bam(doi ? 'mac' : 'thay');
    return true;
  }
  function move(p, id) {
    if (!dangMo) return false;
    if (tay && tay.id === id) {
      if (Math.abs(p.y - tay.y0) > 8) tay.drag = true;
      if (tay.drag) { const d = (tay.y - p.y) / K; if (tay.vung === 'luoi') datCuon(cuon + d); else datTt(ttCuon + d); tay.y = p.y; }
    }
    return true;
  }
  function up(id, huy) {
    if (!tay || tay.id !== id) return;
    if (tay.vung === 'luoi' && doi && !tay.drag && !huy) {                      // chạm 1 ô
      const lx = (tay.p.x - X) / K - LUOI.x, ly = (tay.p.y - Y) / K - LUOI.y, c = Math.floor(lx / LUOI.buoc), r = Math.floor((ly + cuon) / LUOI.buoc);
      const it = c >= 0 && c < LUOI.cot && ly >= 0 && ly < LUOI.h ? oLuoi()[r * LUOI.cot + c] : null;
      if (it === 'thao') { const t = thao(chon); if (t) { doi = false; ttCuon = 0; thongBao('Đã tháo ' + t.ten); } }
      else if (it) { sel = it.uid; ttCuon = 0; bao = ''; baoT = 0; }
    }
    tay = null;
  }
  const wheel = d => { if (!dangMo) return false; if (doi) datCuon(cuon + (d || 0) / K); else datTt(ttCuon + (d || 0) / K); return true; };

  // ---- vẽ
  function ve(ctx, W, H) {
    const now = performance.now() / 1000, dt = Math.min(0.1, now - truoc); truoc = now;
    if (!dangMo) return;
    const pl = window.GAME.pl;
    if (pl.hp < hp0 - 0.01 || pl.hp <= 0) { dong(); return; }   // bị đánh: tự đóng để còn thấy đường chạy
    hp0 = pl.hp; nhanT -= dt; baoT -= dt;
    const im = anh.khung, fw = im ? im.width : FW, fh = im ? im.height : FH;
    K = Math.min((W - 12) / fw, (H - 12) / fh); X = (W - fw * K) / 2; Y = (H - fh * K) / 2;
    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(0, 0, W, H);
    if (im) ctx.drawImage(im, X, Y, fw * K, fh * K); else { ctx.fillStyle = '#2a1c14'; ctx.fillRect(X, Y, fw * K, fh * K); }
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    const chu = (t, x, y, co, mau = '#f3ead2', rong, canh = 'center') => { ctx.textAlign = canh; ctx.font = 'bold ' + Math.max(8, Math.round(co * K)) + 'px sans-serif'; ctx.lineWidth = 3; ctx.strokeStyle = '#140a06'; ctx.strokeText(t, x, y, rong); ctx.fillStyle = mau; ctx.fillText(t, x, y, rong); ctx.textAlign = 'center'; };
    const giua = r => { const a = P(r); return [a.x + a.w / 2, a.y + a.h / 2, a]; };
    const hinh = (ic, a, ti) => { const c = a.w * ti; if (ic) ctx.drawImage(ic, a.x + (a.w - c) / 2, a.y + (a.h - c) / 2, c, c); };
    const quang = (a, m) => {                     // quầng sáng dịu sau icon, màu theo phẩm (mọi phẩm, phẩm càng cao càng sáng), thở nhẹ; vẽ TRƯỚC icon
      if (!m) return;
      const x = a.x + a.w / 2, y = a.y + a.h / 2, r = a.w * 0.46, mau = phamCua(m).mau, g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, mau); g.addColorStop(0.55, mau + 'aa'); g.addColorStop(1, mau + '00');
      ctx.save(); ctx.globalAlpha = [0.4, 0.42, 0.48, 0.52, 0.6, 0.65][hangPham(m)] + 0.15 * Math.sin(now * 2.5); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); ctx.restore();
    };
    const vienPham = (a, m) => { if (m && phamCua(m).id !== 'tho') { ctx.lineWidth = 2.5 * K + 0.5; ctx.strokeStyle = phamCua(m).mau; ctx.strokeRect(a.x + 4 * K, a.y + 4 * K, a.w - 8 * K, a.h - 8 * K); } };
    chu('Trang Bị', ...giua(V.tieuDe).slice(0, 2), 44, '#ffe9a8', P(V.tieuDe).w * 0.9);

    // bệ đá + nhân vật
    const be = anh.be;
    if (be) {
      const bw = BE.w * K, bh = bw * be.height / be.width, bx = X + BE.x * K, by = Y + BE.y * K;
      ctx.drawImage(be, bx, by, bw, bh);
      if (window.GAME.veNguoi) window.GAME.veNguoi(ctx, bx + bw * BE_CHAN[0], by + bh * BE_CHAN[1], NV_CAO * K);
    }

    // 9 ô
    for (const s of SLOTS) {
      const a = P(oR(s)), m = mon(s.id), sel1 = chon === s.id;
      const nen = sel1 ? anh.chon : (s.kieu === 'cu' ? anh.cu : anh.o);
      if (nen) ctx.drawImage(nen, a.x, a.y, a.w, a.h);
      const ic = m ? anhCua(m) : anh['bong-' + s.id];
      quang(a, m);
      if (ic) hinh(ic, a, m ? 0.66 : 0.58); else if (m) chu(m.ten, a.x + a.w / 2, a.y + a.h / 2, 18, '#f3e7b0', a.w * 0.8);
      vienPham(a, m);
      if (s.id === 'khien' && khoaKhien()) {      // ổ khóa: dùng CHUNG ảnh nut-o-khoa.png như Balo / Kho / Kỹ năng, cùng cách vẽ với ô khóa của Balo
        ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(a.x + 3, a.y + 3, a.w - 6, a.h - 6);
        const sk = a.h * 0.62; if (anh.khoa) ctx.drawImage(anh.khoa, a.x + (a.w - sk) / 2, a.y + (a.h - sk) / 2, sk, sk);
      }
    }

    // lưới ô đồ (che nửa trái khi bấm Thay)
    if (doi && chon) {
      const k = P(KHUNG_LUOI);
      ctx.fillStyle = '#2c1b12'; ctx.fillRect(k.x, k.y, k.w, k.h); ctx.lineWidth = 3 * K; ctx.strokeStyle = '#8a5a30'; ctx.strokeRect(k.x, k.y, k.w, k.h);
      chu('Chọn ' + SLOTS.find(s => s.id === chon).ten.toLowerCase(), k.x + k.w / 2, P({ x: 0, y: 178, w: 0, h: 0 }).y, 36, '#ffe9a8', k.w * 0.7);
      const dg = P(DONG_LUOI); chu('✕', dg.x + dg.w / 2, dg.y + dg.h / 2, 44, '#ffb347');
      const vung = P({ x: KHUNG_LUOI.x, y: LUOI.y, w: KHUNG_LUOI.w, h: LUOI.h });
      ctx.save(); ctx.beginPath(); ctx.rect(vung.x, vung.y, vung.w, vung.h); ctx.clip();
      oLuoi().forEach((it, i) => {
        const a = P({ x: LUOI.x + (i % LUOI.cot) * LUOI.buoc, y: LUOI.y + Math.floor(i / LUOI.cot) * LUOI.buoc - cuon, w: LUOI.o, h: LUOI.o });
        if (a.y + a.h < vung.y || a.y > vung.y + vung.h) return;
        const nen = it !== 'thao' && it.uid === sel ? anh.chon : anh.o; if (nen) ctx.drawImage(nen, a.x, a.y, a.w, a.h);
        if (it === 'thao') { chu('Tháo', a.x + a.w / 2, a.y + a.h / 2, 30, '#ff8a6a', a.w * 0.75); return; }
        quang(a, it);
        const ic = anhCua(it); if (ic) hinh(ic, a, 0.68); else chu(it.ten, a.x + a.w / 2, a.y + a.h / 2, 20, '#f3e7b0', a.w * 0.8);
        vienPham(a, it);
        chu('C' + it.cap, a.x + a.w - 26 * K, a.y + a.h - 20 * K, 22, '#f3ead2');
      });
      ctx.restore();
    }

    // nửa phải
    const sl = chon ? SLOTS.find(s => s.id === chon) : null, m = chon ? mon(chon) : null, [tx, ty, ta] = giua(V.ten);
    const mSel = doi ? dsCua(chon).find(x => x.uid === sel) || null : null, xem = mSel || m;
    if (sl) {
      chu(sl.ten, tx, ty, 38, '#ffe9a8', ta.w * 0.94);
      const hm = P(V.mac); if (anh.o) ctx.drawImage(anh.o, hm.x, hm.y, hm.w, hm.h);
      quang(hm, xem);
      if (xem) { if (anhCua(xem)) hinh(anhCua(xem), hm, 0.7); } else hinh(anh['bong-' + sl.id], hm, 0.58);
      vienPham(hm, xem);
      const tm = P(V.tenMac), cm = P(V.csMac);
      chu(xem ? xem.ten : (chon === 'vukhi' ? 'Tay không' : 'Chưa mặc'), tm.x, tm.y + tm.h / 2, 30, xem ? phamCua(xem).mau : '#cdbfa0', tm.w, 'left');
      chu(mSel ? 'Trong túi' : xem ? 'Đang mặc' : '', cm.x, cm.y + cm.h / 2, 24, '#cdbfa0', cm.w, 'left');
      const a = P(V.ds);
      ctx.save(); ctx.beginPath(); ctx.rect(a.x, a.y, a.w, a.h); ctx.clip();
      ctx.fillStyle = 'rgba(20,10,6,0.45)'; ctx.fillRect(a.x, a.y, a.w, a.h);
      if (!xem) { chu('Chưa có thông tin', a.x + a.w / 2, a.y + a.h / 2, 26, '#cdbfa0', a.w * 0.9); ttCao = 0; }
      else {
        const rong = a.w - 24 * K; ctx.font = 'bold ' + Math.max(8, Math.round(23 * K)) + 'px sans-serif';
        let y = 8;
        for (const [t, mau] of thongTin(xem, mSel ? m : undefined)) {
          let dong1 = '';                                                          // tự xuống dòng
          const ra = () => { chu(dong1, a.x + 12 * K, a.y + (y + 16 - ttCuon) * K, 23, mau || '#f3ead2', rong, 'left'); y += 31; };
          for (const tu of t.split(' ')) { ctx.font = 'bold ' + Math.max(8, Math.round(23 * K)) + 'px sans-serif'; if (dong1 && ctx.measureText(dong1 + ' ' + tu).width > rong) { ra(); dong1 = tu; } else dong1 = dong1 ? dong1 + ' ' + tu : tu; }
          ra();
        }
        ttCao = y + 8;
      }
      ctx.restore();
      if (ttCao > V.ds.h) { const th = a.h * V.ds.h / ttCao; ctx.fillStyle = '#e8a53a'; ctx.fillRect(a.x + a.w - 5 * K, a.y + (a.h - th) * ttCuon / (ttCao - V.ds.h), 4 * K, th); }
    } else {
      chu('Nhân vật', tx, ty, 38, '#ffe9a8', ta.w * 0.94);
      const d = P(V.dong1);
      [['Cấp', Math.max(1, Math.round(pl.lv || 1))], ['Công vũ khí', Math.round(pl.congVk || 0)], ['Túi trang bị', tui.length + '/' + MAX]].forEach(([nh, gt], i) => chu(nh + ': ' + gt, d.x + d.w / 2, d.y + d.h / 2 + i * 44 * K - 120 * K, 30, '#f3ead2', d.w * 0.95));
      chu('Chạm vào một ô để xem', d.x + d.w / 2, d.y + d.h / 2 + 90 * K, 26, '#cdbfa0', d.w * 0.95);
    }
    if (baoT > 0) { const b = P(V.ss); chu(bao, b.x + b.w / 2, b.y + b.h / 2, 28, '#ffb347', b.w * 0.97); }

    // 1 nút: Thay (bình thường) hoặc Mặc (đang chọn trong lưới)
    if (sl) {
      const k = doi ? 'bamMac' : 'thao', bat = !doi || !!mSel;
      ctx.globalAlpha = bat ? 1 : 0.45;
      const im2 = nhanT > 0 ? anh['nut-nhan'] : anh.nut, a = P(V[k]);
      if (im2) ctx.drawImage(im2, a.x, a.y, a.w, a.h);
      const [x, y, aa] = giua(V[k]); chu(doi ? 'Mặc' : 'Thay', x, y + 1, 32, '#f3ead2', aa.w * 0.7);
      ctx.globalAlpha = 1;
    }
    ctx.restore();
  }
  const tao = (loai, bac, cap, pham) => loai === 'khien' ? moKhien(bac, cap, pham) : VK[loai] ? moVuKhi(loai, bac, cap, pham) : moGiap(loai, bac, cap, pham);   // dựng món, chưa bỏ vào túi (rot.js)
  window.TRANGBI = { tao, anhCua, mo, dong, down, move, up, wheel, ve, them, themVuKhi: (vk, bac, cap, pham) => { const m = moVuKhi(vk, bac, cap, pham); return !!m && them(m); }, themKhien: (bac, cap, pham) => them(moKhien(bac, cap, pham)), themGiap: (loai, bac, cap, pham) => { const m = moGiap(loai, bac, cap, pham); return !!m && them(m); }, doThu, dat, thao, tong, dongBo, tui: () => tui.slice(), daMac: () => Object.assign({}, o), dangMo: () => dangMo };
})();
