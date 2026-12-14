// ===== TRANG BỊ (14/12/2026): khung ngang, nửa trái = nhân vật trên bệ đá + 9 ô, nửa phải = món đang mặc + danh sách món cùng loại trong TÚI TRANG BỊ + so sánh chỉ số + nút Tháo / Mặc.
// TÚI TRANG BỊ nằm RIÊNG với Balo (Balo chỉ để nguyên liệu, thuốc...): mỗi món chiếm 1 chỗ, không gộp. Chạm ô -> nửa phải liệt kê món cùng loại, chạm món để so sánh, bấm Mặc để đổi (món cũ tự về túi).
// Vũ khí + Khiên CŨNG vào túi (14/12/2026, vì tinh anh rớt cả 9 loại vũ khí): món { loai: 'vukhi', vk, bac, cap } / { loai: 'khien', bac, cap }; mặc -> GAME.vuKhi / GAME.khien (rig.setVuKhi / setKhien, rig.vk.cap = cấp). Đồ lưu trong bộ nhớ (chưa có lưu game). Chưa có hệ rớt đồ: nút tạm "Nhận đồ thử" (TRANGBI.doThu) cho 1 món ngẫu nhiên.
// NỐI GAME (14/12/2026): mặc / tháo -> dongBo(): (1) mu / giap / quan / choang đổi hình nhân vật qua GAME.trangBi -> rig.equip(loai, món.bo); (2) chỉ số 'Máu' / 'Công' / 'Thủ' cộng thẳng vào pl.hpMax / pl.cong / pl.thu qua GAME.datChiSo (game.js datChiSoTheoCap). Món cần thêm trường bo (id bộ), vd { loai: 'giap', bo: 'dong', ... }.
// game.js gọi: TRANGBI.mo / dong / down / move / up / wheel / ve / dangMo.  Hệ rớt đồ gọi: TRANGBI.them({ loai: 'mu', ten, pham: 'thuong' | 'hiem', anh?, cs: [['Thủ', 5], ['Máu', 20]] }) -> true / false (túi đầy).
// Loại ô (loai): mu, giap, quan, choang, riu, cup, liem (+ vukhi, khien sau này). TRANGBI.tong() = tổng chỉ số các món đang mặc { 'Thủ': 5, ... } cho hệ chỉ số dùng.
(function () {
  const FW = 1375, FH = 837, MAX = 100;         // cỡ ảnh khung (mọi toạ độ dưới đây theo px ảnh khung); MAX = số chỗ của túi trang bị
  const anh = {};
  const nap = (k, f) => { const im = new Image(); im.onload = () => { anh[k] = im; }; im.src = 'assets/ui/' + f + '.png'; };
  nap('khung', 'trang-bi-khung'); nap('be', 'trang-bi-be'); nap('o', 'trang-bi-o-thuong'); nap('chon', 'trang-bi-o-chon'); nap('cu', 'trang-bi-o-cu');
  nap('nut', 'balo-nut'); nap('nut-nhan', 'balo-nut-nhan');
  for (const n of ['mu', 'choang', 'giap', 'quan', 'vukhi', 'khien', 'riu', 'cup', 'liem']) nap('bong-' + n, 'trang-bi-bong-' + n);
  const VK = { kiem: 'Kiếm', dao: 'Đao', riu: 'Rìu', thuong: 'Thương', bua: 'Búa', cung: 'Cung', no: 'Nỏ', boomerang: 'Boomerang' };
  const cacheIc = {};                           // icon món đồ nạp lười theo đường dẫn (m.icon, vd assets/vu-khi/kiem-04.png); m.anh = Image có sẵn thì dùng luôn
  const anhCua = m => { if (!m) return null; if (m.anh) return m.anh; if (!m.icon) return null; let im = cacheIc[m.icon]; if (!im) { im = cacheIc[m.icon] = new Image(); im.onload = () => { im.ok = true; }; im.src = m.icon; } return im.ok ? im : null; };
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
    ds: { x: 920, y: 300, w: 370, h: 240 }, ss: { x: 925, y: 546, w: 360, h: 96 },
    thao: { x: 920, y: 655, w: 180, h: 80 }, bamMac: { x: 1110, y: 655, w: 180, h: 80 } };
  const PHAM = { thuong: '#cdbfa0', hiem: '#7fd1ff' };   // màu viền / tên theo phẩm (hiếm: xanh dịu)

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
    tui.push(Object.assign({ pham: 'thuong', cs: [] }, m, { uid: ++uid })); return true;
  }
  const BO_HINH = ['mu', 'giap', 'quan', 'choang'];   // 4 loại đổi HÌNH nhân vật (rig.equip, nhanvat.js); rìu / cúp / liềm chỉ cộng chỉ số
  let daVk = '', daKh = '';
  function dongBo(ep) {                            // đồng bộ với game: hình nhân vật (món.bo = id bộ trong BO_TB: la, da, xuong, dong, bac, vang, kimcuong, ngoc, hacdiem, dungnham, lansu, tuanloc, void) + cộng / trừ chỉ số
    const G = window.GAME; if (!G) return;
    if (G.trangBi) for (const l of BO_HINH) G.trangBi(l, (o[l] && o[l].bo) || null);
    const v = o.vukhi, k = o.khien, sv = v ? v.vk + ':' + v.bac + ':' + v.cap : '', sk = k ? String(k.bac) : '';   // vũ khí / khiên: chỉ đặt lại khi đổi (đặt lại làm mất trạng thái giương cung...)
    if (G.vuKhi && (ep || sv !== daVk)) { G.vuKhi(v ? v.vk : null, v ? v.bac : 1, v ? v.cap : 1); daVk = sv; }
    if (G.khien && (ep || sk !== daKh)) { G.khien(k ? k.bac : 0); daKh = sk; }
    if (G.datChiSo) { G.datChiSo(); hp0 = G.pl.hp; }   // hp0: để việc hạ máu tối đa khi tháo đồ không bị tính là "bị đánh" (tự đóng màn hình)
  }
  function moVuKhi(vk, bac, cap, pham) {          // món VŨ KHÍ { loai: 'vukhi', vk: 'kiem'..., bac 1..11, cap 1..100 }; công tính bằng VK_CHISO.cong (game cộng riêng vào pl.congVk, KHÔNG qua tong())
    if (!VK[vk]) return null; bac = Math.max(1, Math.min(11, bac | 0 || 1)); cap = Math.max(1, Math.min(100, cap | 0 || 1));
    return { loai: 'vukhi', vk, bac, cap, ten: VK[vk] + ' ' + BAC_TEN[bac - 1], pham: pham || 'thuong', icon: 'assets/vu-khi/' + vk + '-' + b2(bac) + '.png', cs: [['Công', window.VK_CHISO ? VK_CHISO.cong(vk, bac, cap) : 0], ['Bậc', bac], ['Cấp', cap]] };
  }
  function moKhien(bac, cap, pham) {              // món KHIÊN { loai: 'khien', bac 1..11 }; mức đỡ lấy từ VK_KHIEN.giam (game, khDo)
    bac = Math.max(1, Math.min(11, bac | 0 || 1)); cap = Math.max(1, Math.min(100, cap | 0 || 1));
    return { loai: 'khien', bac, cap, ten: 'Khiên ' + BAC_TEN[bac - 1], pham: pham || 'thuong', icon: 'assets/vu-khi/khien-' + b2(bac) + '.png', cs: [['Đỡ %', window.VK_KHIEN ? VK_KHIEN.giam[bac - 1] : 0], ['Bậc', bac], ['Cấp', cap]] };
  }
  function moGiap(loai, bac, cap, pham) {         // món GIÁP thử (mu / giap / quan / choang): số tạm theo bậc, cân bằng thật làm ở bước rớt đồ
    const T = { mu: [['Thủ', 5], ['Máu', 30]], giap: [['Thủ', 10], ['Máu', 60]], quan: [['Thủ', 6], ['Máu', 40]], choang: [['Thủ', 4], ['Công', 2]] }[loai], ten = { mu: 'Mũ', giap: 'Giáp', quan: 'Quần', choang: 'Choàng' }[loai];
    if (!T) return null; bac = Math.max(1, Math.min(11, bac | 0 || 1)); cap = Math.max(1, Math.min(100, cap | 0 || 1));
    return { loai, bo: BO_BAC[bac - 1], bac, cap, ten: ten + ' ' + BAC_TEN[bac - 1], pham: pham || 'thuong', cs: T.map(([n, g]) => [n, Math.round(g * bac * Math.pow(1.04, cap - 1))]) };
  }
  function doThu(cap) {                           // NÚT TẠM: 1 món ngẫu nhiên vào túi (8 vũ khí, khiên, mũ, giáp, quần, choàng; bậc 1..11). Xóa khi có hệ rớt đồ
    const bac = 1 + Math.floor(Math.random() * 11), r = Math.floor(Math.random() * 13), pham = Math.random() < 0.25 ? 'hiem' : 'thuong';
    const m = r < 8 ? moVuKhi(Object.keys(VK)[r], bac, cap, pham) : r === 8 ? moKhien(bac, cap, pham) : moGiap(['mu', 'giap', 'quan', 'choang'][r - 9], bac, cap, pham);
    return m && them(m) ? m : null;
  }
  const laHai = m => !!m && m.loai === 'vukhi' && (m.vk === 'cung' || m.vk === 'no');   // Cung / Nỏ cầm 2 tay: không dùng khiên
  const khoaKhien = () => laHai(o.vukhi);                                              // ô Khiên có ổ khóa khi đang trang bị Cung / Nỏ
  function catKhien() { if (!o.khien) return; tui.push(o.khien); delete o.khien; }     // khiên đang mặc văng về túi (người gọi đã kiểm túi còn chỗ)
  function dat(loai, m) { if (m && loai === 'khien' && khoaKhien()) return; if (m) o[loai] = Object.assign({ pham: 'thuong', cs: [], loai }, m, { uid: ++uid }); else delete o[loai]; if (m && loai === 'vukhi' && laHai(m)) catKhien(); dongBo(); }   // đặt thẳng lên người (nạp lại game / thử)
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
  const dsCua = id => id ? tui.filter(m => m.loai === id).sort((a, b) => (b.pham === 'hiem') - (a.pham === 'hiem') || diem(b) - diem(a)) : [];
  function soSanh(moi, cu) {                     // [[nhãn, giá trị mới, chênh so với món đang mặc]]
    const cc = new Map((cu && cu.cs || []).map(([n, g]) => [n, g])), r = [];
    for (const [n, g] of moi.cs || []) { r.push([n, g, g - (cc.get(n) || 0)]); cc.delete(n); }
    for (const [n, g] of cc) r.push([n, 0, -g]);
    return r;
  }
  const dau = d => (d > 0 ? '+' : '') + d, mauD = d => d > 0 ? '#8dff9f' : d < 0 ? '#ff8a6a' : '#cdbfa0';

  // ---- điều khiển
  const cuonMax = () => Math.max(0, dsCua(chon).length * ROW - V.ds.h);
  const datCuon = c => { cuon = Math.max(0, Math.min(cuonMax(), c)); };
  function chonO(id) { chon = chon === id ? null : id; sel = null; cuon = 0; bao = ''; baoT = 0; tay = null; }
  function mo() { dangMo = true; chon = null; sel = null; cuon = 0; tay = null; bao = ''; baoT = 0; nhan = null; hp0 = window.GAME.pl.hp; }
  function dong() { dangMo = false; tay = null; }
  function bam(k) {
    nhan = k; nhanT = 0.15;
    if (!chon) { thongBao('Chọn một ô trước'); return; }
    if (k === 'thao') {
      const m = mon(chon);
      if (!m) thongBao('Ô này đang trống');
      else { const t = thao(chon); if (t) { sel = t.uid; thongBao('Đã tháo ' + t.ten); } }
    } else {
      const m = tui.find(x => x.uid === sel);
      if (!m) thongBao('Chọn một món trong danh sách');
      else { const kh = !!o.khien; if (mac(m.uid)) { sel = null; if (!(kh && !o.khien)) thongBao('Đã mặc ' + m.ten); } }
    }
  }
  function down(p, id) {                         // đang mở: nuốt mọi cú chạm
    if (!dangMo) return false;
    if (trong(p, V.dong, 6)) { dong(); return true; }
    for (const s of SLOTS) if (trong(p, oR(s), 2)) { if (s.id === 'khien' && khoaKhien()) { chon = null; sel = null; thongBao('Ô Khiên bị khóa: đang cầm Cung / Nỏ (2 tay)'); } else chonO(s.id); return true; }
    if (chon && trong(p, V.ds)) { tay = { id, y0: p.y, y: p.y, drag: false, p }; return true; }
    for (const k of ['thao', 'bamMac']) if (trong(p, V[k], 2)) { bam(k === 'thao' ? 'thao' : 'mac'); return true; }
    return true;
  }
  function move(p, id) {
    if (!dangMo) return false;
    if (tay && tay.id === id) {
      if (Math.abs(p.y - tay.y0) > 8) tay.drag = true;
      if (tay.drag) { datCuon(cuon + (tay.y - p.y) / K); tay.y = p.y; }
    }
    return true;
  }
  function up(id, huy) {
    if (!tay || tay.id !== id) return;
    if (!tay.drag && !huy) {                      // chạm 1 dòng
      const a = P(V.ds), i = Math.floor(((tay.p.y - a.y) / K + cuon) / ROW), ds = dsCua(chon);
      if (i >= 0 && i < ds.length) { sel = sel === ds[i].uid ? null : ds[i].uid; bao = ''; baoT = 0; }
    }
    tay = null;
  }
  const wheel = d => { if (!dangMo) return false; if (chon) datCuon(cuon + (d || 0) / K); return true; };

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
    const vienPham = (a, m) => { if (m && m.pham === 'hiem') { ctx.lineWidth = 2.5 * K + 0.5; ctx.strokeStyle = PHAM.hiem; ctx.strokeRect(a.x + 4 * K, a.y + 4 * K, a.w - 8 * K, a.h - 8 * K); } };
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
      if (ic) hinh(ic, a, m ? 0.66 : 0.58); else if (m) chu(m.ten, a.x + a.w / 2, a.y + a.h / 2, 18, '#f3e7b0', a.w * 0.8);
      vienPham(a, m);
      if (s.id === 'khien' && khoaKhien()) {      // ổ khóa: ô tối đi + khóa vàng
        ctx.fillStyle = 'rgba(12,7,4,0.62)'; ctx.fillRect(a.x + 4 * K, a.y + 4 * K, a.w - 8 * K, a.h - 8 * K);
        const cx = a.x + a.w / 2, cy = a.y + a.h * 0.56, w = a.w * 0.34, h = a.w * 0.27;
        ctx.lineWidth = Math.max(2, a.w * 0.07); ctx.strokeStyle = '#d9b45a'; ctx.beginPath(); ctx.arc(cx, cy - h * 0.5, w * 0.32, Math.PI, 0); ctx.stroke();
        ctx.fillStyle = '#c9983a'; ctx.fillRect(cx - w / 2, cy - h * 0.5, w, h); ctx.lineWidth = Math.max(1.5, a.w * 0.025); ctx.strokeStyle = '#2a1a10'; ctx.strokeRect(cx - w / 2, cy - h * 0.5, w, h);
        ctx.fillStyle = '#2a1a10'; ctx.beginPath(); ctx.arc(cx, cy - h * 0.12, w * 0.09, 0, Math.PI * 2); ctx.fill(); ctx.fillRect(cx - w * 0.035, cy - h * 0.12, w * 0.07, h * 0.3);
      }
    }

    // nửa phải
    const sl = chon ? SLOTS.find(s => s.id === chon) : null, m = chon ? mon(chon) : null, [tx, ty, ta] = giua(V.ten);
    const ds = dsCua(chon), mSel = ds.find(x => x.uid === sel) || null;
    if (!mSel && sel) sel = null;
    if (sl) {
      chu(sl.ten, tx, ty, 38, '#ffe9a8', ta.w * 0.94);
      // món đang mặc
      const hm = P(V.mac); if (anh.o) ctx.drawImage(anh.o, hm.x, hm.y, hm.w, hm.h);
      if (m) { hinh(anhCua(m), hm, 0.7); if (!anhCua(m)) chu(m.ten.slice(0, 1), hm.x + hm.w / 2, hm.y + hm.h / 2, 40, PHAM[m.pham] || '#f3e7b0'); } else hinh(anh['bong-' + sl.id], hm, 0.58);
      vienPham(hm, m);
      const tm = P(V.tenMac), cm = P(V.csMac);
      chu(m ? m.ten : (chon === 'vukhi' ? 'Tay không' : 'Chưa mặc'), tm.x, tm.y + tm.h / 2, 30, m ? (PHAM[m.pham] || '#ffe9a8') : '#cdbfa0', tm.w, 'left');
      chu(m && m.cs && m.cs.length ? m.cs.slice(0, 2).map(([n, g]) => n + ' ' + g).join('   ') : '', cm.x, cm.y + cm.h / 2, 24, '#cdbfa0', cm.w, 'left');
      // danh sách món cùng loại trong túi
      const a = P(V.ds);
      ctx.save(); ctx.beginPath(); ctx.rect(a.x, a.y, a.w, a.h); ctx.clip();
      ctx.fillStyle = 'rgba(20,10,6,0.45)'; ctx.fillRect(a.x, a.y, a.w, a.h);
      if (!ds.length) chu('Túi chưa có ' + sl.ten.toLowerCase() + ' nào', a.x + a.w / 2, a.y + a.h / 2, 26, '#cdbfa0', a.w * 0.9);
      ds.forEach((it, i) => {
        const y = a.y + (i * ROW - cuon) * K, h = ROW * K; if (y + h < a.y || y > a.y + a.h) return;
        const dl = soSanh(it, m), d0 = dl[0];
        ctx.fillStyle = it.uid === sel ? 'rgba(255,208,74,0.18)' : 'rgba(0,0,0,0.25)'; ctx.fillRect(a.x + 4 * K, y + 4 * K, a.w - 8 * K, h - 8 * K);
        if (it.uid === sel) { ctx.lineWidth = 2.5; ctx.strokeStyle = '#ffd04a'; ctx.strokeRect(a.x + 4 * K, y + 4 * K, a.w - 8 * K, h - 8 * K); }
        const ic = { x: a.x + 10 * K, y: y + 8 * K, w: h - 16 * K, h: h - 16 * K };
        hinh(anhCua(it), ic, 0.9); if (!anhCua(it)) chu(it.ten.slice(0, 1), ic.x + ic.w / 2, ic.y + ic.h / 2, 30, PHAM[it.pham]);
        vienPham(ic, it);
        chu(it.ten, a.x + (h + 6 * K) , y + h * 0.34, 27, PHAM[it.pham] || '#f3ead2', a.w - h - 14 * K, 'left');
        if (d0) chu(d0[0] + ' ' + d0[1] + ' (' + dau(d0[2]) + ')', a.x + (h + 6 * K), y + h * 0.69, 24, mauD(d0[2]), a.w - h - 14 * K, 'left');
      });
      ctx.restore();
      if (cuonMax() > 0) { const th = a.h * a.h / (ds.length * ROW * K); ctx.fillStyle = '#e8a53a'; ctx.fillRect(a.x + a.w - 5 * K, a.y + (a.h - th) * cuon / cuonMax(), 4 * K, th); }
      // so sánh món đang chọn với món đang mặc
      const s2 = P(V.ss);
      if (baoT > 0) { /* thông báo thế chỗ phần so sánh */ }
      else if (mSel) soSanh(mSel, m).slice(0, 3).forEach(([n, g, d], i) => chu(n + ': ' + g + '  (' + dau(d) + ')', s2.x + s2.w / 2, s2.y + (i + 0.5) * 32 * K, 28, mauD(d), s2.w * 0.95));
      else if (ds.length) chu('Chạm một món để so sánh', s2.x + s2.w / 2, s2.y + 16 * K, 24, '#cdbfa0', s2.w * 0.95);
    } else {
      chu('Nhân vật', tx, ty, 38, '#ffe9a8', ta.w * 0.94);
      const d = P(V.dong1);
      [['Cấp', Math.max(1, Math.round(pl.lv || 1))], ['Công vũ khí', Math.round(pl.congVk || 0)], ['Túi trang bị', tui.length + '/' + MAX]].forEach(([nh, gt], i) => chu(nh + ': ' + gt, d.x + d.w / 2, d.y + d.h / 2 + i * 44 * K - 120 * K, 30, '#f3ead2', d.w * 0.95));
      chu('Chạm vào một ô để xem', d.x + d.w / 2, d.y + d.h / 2 + 90 * K, 26, '#cdbfa0', d.w * 0.95);
    }
    if (baoT > 0) { const b = P(V.ss); chu(bao, b.x + b.w / 2, b.y + b.h / 2, 28, '#ffb347', b.w * 0.97); }

    // nút Tháo / Mặc
    const coThao = !!m, coMac = !!mSel;
    for (const [k, t, bat] of [['thao', 'Tháo', coThao], ['bamMac', 'Mặc', coMac]]) {
      ctx.globalAlpha = bat ? 1 : 0.45;
      const im2 = nhanT > 0 && nhan === (k === 'thao' ? 'thao' : 'mac') ? anh['nut-nhan'] : anh.nut, a = P(V[k]);
      if (im2) ctx.drawImage(im2, a.x, a.y, a.w, a.h);
      const [x, y, aa] = giua(V[k]); chu(t, x, y + 1, 32, '#f3ead2', aa.w * 0.7);
    }
    ctx.restore();
  }
  window.TRANGBI = { mo, dong, down, move, up, wheel, ve, them, themVuKhi: (vk, bac, cap, pham) => { const m = moVuKhi(vk, bac, cap, pham); return !!m && them(m); }, themKhien: (bac, cap, pham) => them(moKhien(bac, cap, pham)), themGiap: (loai, bac, cap, pham) => { const m = moGiap(loai, bac, cap, pham); return !!m && them(m); }, doThu, dat, thao, tong, dongBo, tui: () => tui.slice(), daMac: () => Object.assign({}, o), dangMo: () => dangMo };
})();
