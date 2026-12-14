// ===== TRANG BỊ (14/12/2026): khung ngang, nửa trái = nhân vật trên bệ đá + 9 ô, nửa phải = món đang mặc + danh sách món cùng loại trong TÚI TRANG BỊ + so sánh chỉ số + nút Tháo / Mặc.
// TÚI TRANG BỊ nằm RIÊNG với Balo (Balo chỉ để nguyên liệu, thuốc...): mỗi món chiếm 1 chỗ, không gộp. Chạm ô -> nửa phải liệt kê món cùng loại, chạm món để so sánh, bấm Mặc để đổi (món cũ tự về túi).
// Ô Vũ khí / Khiên (RIENG) chạy theo hệ vũ khí + khiên riêng của game nên chưa vào túi: Vũ khí chỉ hiện vũ khí đang cầm. Đồ lưu trong bộ nhớ (chưa có lưu game). Chưa có hệ rớt đồ nên trong game túi đang rỗng.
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
  const cacheVk = {};                           // ảnh vũ khí đang cầm: assets/vu-khi/<loại>-<bậc 01..13>.png, nạp lúc cần
  const anhVk = (l, bac) => { const k = l + '-' + String(bac).padStart(2, '0'); if (!cacheVk[k]) { const im = new Image(); im.onload = () => { im.ok = true; }; im.src = 'assets/vu-khi/' + k + '.png'; cacheVk[k] = im; } return cacheVk[k].ok ? cacheVk[k] : null; };

  // ---- bố cục (px ảnh khung): vùng trái x 75..855, vùng phải x 905..1300, cùng y 135..765
  const S = 108, BUOC = 124;                    // cỡ ô + bước dọc
  const COT_T = 100, COT_P = 725;               // cột ô bên trái / bên phải nhân vật
  const SLOTS = [
    { id: 'mu', ten: 'Mũ', x: COT_T, y: 150, kieu: 'o' }, { id: 'giap', ten: 'Giáp', x: COT_T, y: 150 + BUOC, kieu: 'o' }, { id: 'quan', ten: 'Quần', x: COT_T, y: 150 + 2 * BUOC, kieu: 'o' },
    { id: 'choang', ten: 'Choàng', x: COT_P, y: 150, kieu: 'o' }, { id: 'vukhi', ten: 'Vũ khí', x: COT_P, y: 150 + BUOC, kieu: 'o' }, { id: 'khien', ten: 'Khiên', x: COT_P, y: 150 + 2 * BUOC, kieu: 'o' },
    { id: 'riu', ten: 'Rìu', x: 282, y: 644, kieu: 'cu' }, { id: 'cup', ten: 'Cúp', x: 412, y: 644, kieu: 'cu' }, { id: 'liem', ten: 'Liềm', x: 542, y: 644, kieu: 'cu' },
  ];
  const RIENG = { vukhi: 1, khien: 1 };         // ô chạy theo hệ vũ khí / khiên riêng của game, chưa nhận món từ túi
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
  function dongBo() {                            // đồng bộ với game: hình nhân vật (món.bo = id bộ trong BO_TB: la, da, xuong, dong, bac, vang, kimcuong, ngoc, hacdiem, dungnham, lansu, tuanloc, void) + cộng / trừ chỉ số
    const G = window.GAME; if (!G) return;
    if (G.trangBi) for (const l of BO_HINH) G.trangBi(l, (o[l] && o[l].bo) || null);
    if (G.datChiSo) { G.datChiSo(); hp0 = G.pl.hp; }   // hp0: để việc hạ máu tối đa khi tháo đồ không bị tính là "bị đánh" (tự đóng màn hình)
  }
  function dat(loai, m) { if (m) o[loai] = Object.assign({ pham: 'thuong', cs: [], loai }, m, { uid: ++uid }); else delete o[loai]; dongBo(); }   // đặt thẳng lên người (nạp lại game / thử)
  function thao(loai) {                          // tháo món đang mặc về túi; trả món đó, hoặc null nếu không tháo được
    const m = o[loai]; if (!m) return null;
    if (tui.length >= MAX) { thongBao('Túi trang bị đầy'); return null; }
    delete o[loai]; tui.push(m); dongBo(); return m;
  }
  function mac(uidM) {                           // mặc món trong túi; món đang mặc cùng loại về chỗ cũ
    const i = tui.findIndex(m => m.uid === uidM); if (i < 0) return false;
    const m = tui[i], cu = o[m.loai];
    o[m.loai] = m; if (cu) tui[i] = cu; else tui.splice(i, 1);
    dongBo(); return true;
  }
  function tong() { const t = {}; for (const l in o) for (const [nh, g] of o[l].cs || []) t[nh] = (t[nh] || 0) + g; return t; }
  function mon(id) {                             // món trong ô: đồ đã mặc, riêng Vũ khí lấy vũ khí đang cầm
    if (o[id]) return o[id];
    if (id === 'vukhi' && window.GAME.vkLoai) { const l = window.GAME.vkLoai(); if (l && VK[l]) { const bac = window.GAME.vkBac ? window.GAME.vkBac() : 1; return { ten: VK[l], anh: anhVk(l, bac), cs: [['Bậc', bac]], cung: true }; } }
    return null;
  }
  const dsCua = id => id && !RIENG[id] ? tui.filter(m => m.loai === id).sort((a, b) => (b.pham === 'hiem') - (a.pham === 'hiem') || diem(b) - diem(a)) : [];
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
      else if (m.cung || RIENG[chon]) thongBao('Vũ khí đổi bằng nút Đổi vũ khí');
      else { const t = thao(chon); if (t) { sel = t.uid; thongBao('Đã tháo ' + t.ten); } }
    } else {
      if (RIENG[chon]) { thongBao('Vũ khí đổi bằng nút Đổi vũ khí'); return; }
      const m = tui.find(x => x.uid === sel);
      if (!m) thongBao('Chọn một món trong danh sách');
      else if (mac(m.uid)) { sel = null; thongBao('Đã mặc ' + m.ten); }
    }
  }
  function down(p, id) {                         // đang mở: nuốt mọi cú chạm
    if (!dangMo) return false;
    if (trong(p, V.dong, 6)) { dong(); return true; }
    for (const s of SLOTS) if (trong(p, oR(s), 2)) { chonO(s.id); return true; }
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
      const ic = m ? (m.anh || null) : anh['bong-' + s.id];
      if (ic) hinh(ic, a, m ? 0.66 : 0.58); else if (m) chu(m.ten, a.x + a.w / 2, a.y + a.h / 2, 18, '#f3e7b0', a.w * 0.8);
      vienPham(a, m);
    }

    // nửa phải
    const sl = chon ? SLOTS.find(s => s.id === chon) : null, m = chon ? mon(chon) : null, [tx, ty, ta] = giua(V.ten);
    const ds = dsCua(chon), mSel = ds.find(x => x.uid === sel) || null;
    if (!mSel && sel) sel = null;
    if (sl) {
      chu(sl.ten, tx, ty, 38, '#ffe9a8', ta.w * 0.94);
      // món đang mặc
      const hm = P(V.mac); if (anh.o) ctx.drawImage(anh.o, hm.x, hm.y, hm.w, hm.h);
      if (m) { hinh(m.anh || null, hm, 0.7); if (!m.anh) chu(m.ten.slice(0, 1), hm.x + hm.w / 2, hm.y + hm.h / 2, 40, PHAM[m.pham] || '#f3e7b0'); } else hinh(anh['bong-' + sl.id], hm, 0.58);
      vienPham(hm, m);
      const tm = P(V.tenMac), cm = P(V.csMac);
      chu(m ? m.ten : (chon === 'vukhi' ? 'Tay không' : 'Chưa mặc'), tm.x, tm.y + tm.h / 2, 30, m ? (PHAM[m.pham] || '#ffe9a8') : '#cdbfa0', tm.w, 'left');
      chu(m && m.cs && m.cs.length ? m.cs.slice(0, 2).map(([n, g]) => n + ' ' + g).join('   ') : (RIENG[chon] ? 'Đổi bằng nút Đổi vũ khí' : ''), cm.x, cm.y + cm.h / 2, 24, '#cdbfa0', cm.w, 'left');
      // danh sách món cùng loại trong túi
      const a = P(V.ds);
      ctx.save(); ctx.beginPath(); ctx.rect(a.x, a.y, a.w, a.h); ctx.clip();
      ctx.fillStyle = 'rgba(20,10,6,0.45)'; ctx.fillRect(a.x, a.y, a.w, a.h);
      if (!ds.length) chu(RIENG[chon] ? 'Vũ khí và khiên chưa vào túi' : 'Túi chưa có ' + sl.ten.toLowerCase() + ' nào', a.x + a.w / 2, a.y + a.h / 2, 26, '#cdbfa0', a.w * 0.9);
      ds.forEach((it, i) => {
        const y = a.y + (i * ROW - cuon) * K, h = ROW * K; if (y + h < a.y || y > a.y + a.h) return;
        const dl = soSanh(it, m), d0 = dl[0];
        ctx.fillStyle = it.uid === sel ? 'rgba(255,208,74,0.18)' : 'rgba(0,0,0,0.25)'; ctx.fillRect(a.x + 4 * K, y + 4 * K, a.w - 8 * K, h - 8 * K);
        if (it.uid === sel) { ctx.lineWidth = 2.5; ctx.strokeStyle = '#ffd04a'; ctx.strokeRect(a.x + 4 * K, y + 4 * K, a.w - 8 * K, h - 8 * K); }
        const ic = { x: a.x + 10 * K, y: y + 8 * K, w: h - 16 * K, h: h - 16 * K };
        hinh(it.anh || null, ic, 0.9); if (!it.anh) chu(it.ten.slice(0, 1), ic.x + ic.w / 2, ic.y + ic.h / 2, 30, PHAM[it.pham]);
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
    const coThao = !!(m && !m.cung && !RIENG[chon]), coMac = !!mSel;
    for (const [k, t, bat] of [['thao', 'Tháo', coThao], ['bamMac', 'Mặc', coMac]]) {
      ctx.globalAlpha = bat ? 1 : 0.45;
      const im2 = nhanT > 0 && nhan === (k === 'thao' ? 'thao' : 'mac') ? anh['nut-nhan'] : anh.nut, a = P(V[k]);
      if (im2) ctx.drawImage(im2, a.x, a.y, a.w, a.h);
      const [x, y, aa] = giua(V[k]); chu(t, x, y + 1, 32, '#f3ead2', aa.w * 0.7);
    }
    ctx.restore();
  }
  window.TRANGBI = { mo, dong, down, move, up, wheel, ve, them, dat, thao, tong, dongBo, tui: () => tui.slice(), daMac: () => Object.assign({}, o), dangMo: () => dangMo };
})();
