// ===== KHAI THÁC (17/12/2026): màn ở NPC Thợ khai thác. 3 nghề Nhặt / Chặt / Đào, mỗi nghề 1 thanh KN + cây nâng riêng. Lên 1 cấp = 1 điểm (cấp 1 -> 31, tối đa 30 điểm / nghề).
// 6 nhánh x 5 cấp (1 điểm / cấp) + 1 Tuyệt kỹ (3 điểm, cần đã dùng 15 điểm). Chưa lưu game (như Thông thạo). Mọi số là số TẠM.
// nhat.js gọi: KHAITHAC.cong / heGiay / them / x2 / giuBen / heMoc / tucThi / themDao / dongBo. game.js gọi: mo / dong / down / move / up / wheel / ve / dangMo.
(function () {
  const FW = 1375, FH = 837, anh = {};
  const nap = f => { if (anh[f]) return anh[f]; const im = new Image(); im.src = f; anh[f] = im; return im; };
  const ui = f => nap('assets/ui/' + f + '.png');
  ['tt-khung', 'balo-nut', 'nut-o-khoa', 'trang-bi-o-thuong', 'trang-bi-o-chon', 'tt-o-max', 'tt-tk-khoa', 'tt-tk-mo', 'tt-tk-max', 'tt-vien-rong', 'tt-vien-day', 'tt-hoichieu', 'tt-diem'].forEach(ui);
  const sanSang = im => im && im.complete && im.naturalWidth;

  const NGHE = ['nhat', 'chat', 'dao'];
  const TEN = { nhat: 'Nhặt', chat: 'Chặt', dao: 'Đào' };
  const CC = { nhat: ['liem', 'assets/cong-cu/liem-01.png'], chat: ['riu', 'assets/cong-cu/riu-01.png'], dao: ['cup', 'assets/cong-cu/cuoc-01.png'] };
  const CAP_MAX = 31, TOI_DA = 5, GIA_TK = 3, TK_CAN = 15, GIA_TAY = 1;
  const NUT = [   // id, tên, chữ trong ô (rỗng = dùng ảnh), hiệu quả ở cấp c
    { id: 'nhanh', ten: 'Nhanh tay', chu: '', moTa: c => '-' + 8 * c + '% thời gian' },
    { id: 'sl', ten: 'Sản lượng', chu: '+1', moTa: c => 10 * c + '% mỗi món được thêm 1 cái' },
    { id: 'x2', ten: 'Nổ đôi', chu: 'x2', moTa: c => 6 * c + '% xong một chỗ được nhân đôi cả chỗ' },
    { id: 'giu', ten: 'Giữ dao cụ', chu: '', moTa: c => 10 * c + '% không tốn độ bền' },
    { id: 'ben', ten: 'Bền chắc', chu: '', moTa: c => '+' + 10 * c + '% độ bền tối đa (đầy sau khi sửa)' },
    { id: 'kn', ten: 'Học hỏi', chu: 'KN', moTa: c => '+' + 10 * c + '% kinh nghiệm' }
  ];
  const TK = {
    nhat: ['Đất lành', 'Chỗ đã nhặt mọc lại nhanh gấp đôi.'],
    chat: ['Một nhát đổ', '15% số cây chặt xong chỉ trong 1 giây.'],
    dao: ['Mạch quặng', '10% mỏ cho thêm 3 quặng.']
  };

  const st = {}; NGHE.forEach(n => { st[n] = { cap: 1, kn: 0, nut: {}, tay: 0 }; });
  const knCan = c => 40 + 20 * (c - 1);
  const cap = (n, id) => st[n].nut[id] || 0;
  const dungCay = n => NUT.reduce((s, x) => s + cap(n, x.id), 0);
  const dung = n => dungCay(n) + cap(n, 'tk') * GIA_TK;
  const diemCon = n => st[n].cap - 1 - dung(n);

  // ---- phần nhat.js dùng
  function cong(n, goc) {                                              // nhận `goc` KN cơ bản
    const s = st[n]; if (s.cap >= CAP_MAX) return;
    s.kn += goc * (1 + 0.1 * cap(n, 'kn'));
    let len = false;
    while (s.cap < CAP_MAX && s.kn >= knCan(s.cap)) { s.kn -= knCan(s.cap); s.cap++; len = true; }
    if (s.cap >= CAP_MAX) s.kn = 0;
    if (len && window.TB) TB.bao(TEN[n] + ' lên cấp ' + s.cap + ' (+1 điểm)');
  }
  function buDiem(n, so) {                                             // nhiệm vụ D4: bù KN nghề `n` cho đủ `so` điểm CHƯA DÙNG; true nếu có bù
    const s = st[n]; let bu = false;
    while (diemCon(n) < so && s.cap < CAP_MAX) { s.kn = knCan(s.cap); cong(n, 0); bu = true; }
    return bu;
  }
  const may = p => p > 0 && Math.random() < p;
  const heGiay = n => 1 - 0.08 * cap(n, 'nhanh');
  const them = n => may(0.1 * cap(n, 'sl'));
  const x2 = n => may(0.06 * cap(n, 'x2'));
  const giuBen = n => may(0.1 * cap(n, 'giu'));
  const heMoc = n => n === 'nhat' && cap(n, 'tk') ? 0.5 : 1;
  const tucThi = n => n === 'chat' && may(0.15 * cap(n, 'tk'));
  const themDao = n => n === 'dao' && may(0.1 * cap(n, 'tk')) ? 3 : 0;
  function dongBo() {                                                  // áp Bền chắc lên công cụ đang mặc (benGoc = độ bền gốc theo bậc)
    if (!window.TRANGBI) return;
    const mac = TRANGBI.daMac();
    for (const n of NGHE) {
      const m = mac[CC[n][0]]; if (!m || !m.benMax) continue;
      if (!m.benGoc) m.benGoc = m.benMax;
      const muon = Math.round(m.benGoc * (1 + 0.1 * cap(n, 'ben')));
      if (m.benMax !== muon) { m.benMax = muon; m.ben = Math.min(m.ben, muon); }
    }
  }

  // ---- nâng / tẩy
  function chan(n, id) {
    if (cap(n, id) >= (id === 'tk' ? 1 : TOI_DA)) return 'Đã tối đa';
    if (id === 'tk' && dungCay(n) < TK_CAN) return 'Cần đã dùng ' + TK_CAN + ' điểm (đang ' + dungCay(n) + ')';
    const g = id === 'tk' ? GIA_TK : 1;
    return diemCon(n) < g ? 'Thiếu điểm (cần ' + g + ')' : '';
  }
  function nang(n, id) { if (chan(n, id)) return false; st[n].nut[id] = cap(n, id) + 1; if (n === 'chat' && id !== 'tk' && window.NHIEMVU) NHIEMVU.bao('nang', 'chat'); return true; }   // nhiệm vụ D4: nâng 1 nhánh nghề Chặt
  const giaTay = n => st[n].tay === 0 ? 0 : GIA_TAY * dung(n);
  function tay(n) { const g = giaTay(n); if (!dung(n) || !TIEN.tru('amber', g)) return false; st[n].nut = {}; st[n].tay++; return true; }

  // ---- màn hình (cùng khung với Thông thạo)
  let huongNhanh = false, dangMo = false, K = 1, X = 0, Y = 0, hp0 = 0, nghe = 'nhat', chonId = 'nhanh', chacT = 0, ghiChu = '', ghiT = 0;
  const DONG = { x: 1255, y: 40, w: 110, h: 110 };
  const COT = [285, 475, 665];                                         // 3 cột thẳng: tab nghề ở trên, nhánh ở dưới
  const TAB = COT.map(x => ({ x: x - 42, y: 138, w: 84, h: 84 }));
  const viTri = i => i < 6 ? { x: COT[i % 3] - 40, y: 322 + Math.floor(i / 3) * 140, w: 80, h: 80 } : { x: COT[1] - 45, y: 602, w: 90, h: 90 };
  const IDS = NUT.map(x => x.id).concat('tk');
  const NUT_NANG = { x: 908, y: 668, w: 190, h: 88 }, NUT_TAY = { x: 1108, y: 668, w: 190, h: 88 };
  const trong = (p, r, le = 0) => p.x >= X + r.x * K - le && p.x <= X + (r.x + r.w) * K + le && p.y >= Y + r.y * K - le && p.y <= Y + (r.y + r.h) * K + le;
  const hpNay = () => window.GAME.pl.hp + (window.GAME.pl.doiMat || 0);

  function mo() { dangMo = true; chacT = 0; ghiT = 0; huongNhanh = false; hp0 = hpNay(); }
  function dong() { dangMo = false; }
  function bao(t) { ghiChu = t; ghiT = performance.now() + 2500; }
  function down(p) {
    if (!dangMo) return false;
    if (trong(p, DONG, 4)) { dong(); return true; }
    TAB.forEach((r, i) => { if (trong(p, r, 14)) { nghe = NGHE[i]; chacT = 0; huongNhanh = false; } });
    for (let i = 0; i < IDS.length; i++) if (trong(p, viTri(i), 6)) { chonId = IDS[i]; chacT = 0; huongNhanh = IDS[i] !== 'tk'; return true; }
    if (trong(p, NUT_NANG)) { const ly = chan(nghe, chonId); if (ly) bao(ly); else nang(nghe, chonId); return true; }
    if (trong(p, NUT_TAY)) {
      if (!dung(nghe)) { bao('Chưa dùng điểm nào'); return true; }
      if (performance.now() > chacT) { chacT = performance.now() + 3000; return true; }   // bấm 2 lần mới tẩy
      if (!tay(nghe)) bao('Không đủ Amber'); chacT = 0;
    }
    return true;
  }
  const move = () => dangMo, up = () => {}, wheel = () => dangMo;

  function ve(ctx, W, H) {
    if (!dangMo) return;
    if (hpNay() < hp0 - 0.01 || window.GAME.pl.hp <= 0) { dong(); return; }
    hp0 = hpNay();
    const im = ui('tt-khung'), fw = sanSang(im) ? im.width : FW, fh = sanSang(im) ? im.height : FH;
    K = Math.min((W - 12) / fw, (H - 12) / fh); X = (W - fw * K) / 2; Y = (H - fh * K) / 2;
    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(0, 0, W, H);
    if (sanSang(im)) ctx.drawImage(im, X, Y, fw * K, fh * K); else { ctx.fillStyle = '#2a1c14'; ctx.fillRect(X, Y, fw * K, fh * K); }
    ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    const co = c => Math.max(8, Math.round(c * K));
    const chu = (t, x, y, c, mau = '#f3ead2', rong = 330, canh = 'center') => {
      ctx.textAlign = canh; ctx.font = 'bold ' + co(c) + 'px Tiny5, sans-serif'; ctx.lineWidth = 3; ctx.strokeStyle = '#140a06';
      ctx.strokeText(t, X + x * K, Y + y * K, rong * K); ctx.fillStyle = mau; ctx.fillText(t, X + x * K, Y + y * K, rong * K);
    };
    const hinh = (img, x, y, w, h, a = 1) => { if (!sanSang(img)) return; ctx.globalAlpha = a; ctx.drawImage(img, X + x * K, Y + y * K, w * K, h * K); ctx.globalAlpha = 1; };
    const o = (x, y, w, h, mau) => { ctx.fillStyle = mau; ctx.fillRect(X + x * K, Y + y * K, w * K, h * K); };
    const doan = (t, x, y, c, mau, rong, dd) => {
      ctx.font = 'bold ' + co(c) + 'px Tiny5, sans-serif'; let d = '';
      for (const tu of t.split(' ')) {
        if (d && ctx.measureText(d + ' ' + tu).width > rong * K) { chu(d, x, y, c, mau, rong + 10, 'left'); y += dd; ctx.font = 'bold ' + co(c) + 'px Tiny5, sans-serif'; d = tu; }
        else d = d ? d + ' ' + tu : tu;
      }
      chu(d, x, y, c, mau, rong + 10, 'left'); return y + dd;
    };

    chu('Khai Thác', 687, 75, 44, '#ffe9a8', 360);
    NGHE.forEach((n, i) => {                                           // 3 ô chọn nghề, mỗi ô 1 thanh kinh nghiệm
      const r = TAB[i], s = st[n], sel = n === nghe, max = s.cap >= CAP_MAX;
      hinh(ui(sel ? 'trang-bi-o-chon' : 'trang-bi-o-thuong'), r.x, r.y, r.w, r.h);
      hinh(nap(CC[n][1]), r.x + 12, r.y + 12, r.w - 24, r.h - 24, sel ? 1 : 0.6);
      chu(TEN[n] + ' · cấp ' + s.cap, COT[i], 242, 23, sel ? '#ffe9a8' : '#c3b190', 170);
      o(COT[i] - 70, 258, 140, 12, '#140a06'); o(COT[i] - 68, 260, 136 * (max ? 1 : s.kn / knCan(s.cap)), 8, '#9fe07a');
      chu(max ? 'Tối đa' : Math.floor(s.kn) + ' / ' + knCan(s.cap) + ' KN', COT[i], 284, 17, '#c3b190', 150);
      if (diemCon(n) > 0) { hinh(ui('tt-diem'), r.x + r.w - 20, r.y - 10, 32, 32); chu(String(diemCon(n)), r.x + r.w - 4, r.y + 6, 19, '#ffffff', 36); }
    });
    const anhNut = id => id === 'nhanh' ? ui('tt-hoichieu') : nap(CC[nghe][1]);
    IDS.forEach((id, i) => {
      const r = viTri(i), tk = id === 'tk', x = tk ? null : NUT[i], c = cap(nghe, id), mx = tk ? 1 : TOI_DA, khoa = tk && !c && dungCay(nghe) < TK_CAN;
      hinh(ui(tk ? (c ? 'tt-tk-max' : khoa ? 'tt-tk-khoa' : 'tt-tk-mo') : c >= mx ? 'tt-o-max' : id === chonId ? 'trang-bi-o-chon' : 'trang-bi-o-thuong'), r.x, r.y, r.w, r.h);
      if (x && x.chu) chu(x.chu, r.x + r.w / 2, r.y + r.h / 2, 34, c ? '#ffe9a8' : '#c3b190', 60);
      else hinh(anhNut(id), r.x + r.w * 0.17, r.y + r.h * 0.17, r.w * 0.66, r.h * 0.66, c ? 1 : 0.55);
      if (id === 'ben') chu('+', r.x + r.w - 17, r.y + 20, 30, '#9fe07a', 30);
      if (khoa) hinh(ui('nut-o-khoa'), r.x + r.w * 0.19, r.y + r.h * 0.19, r.w * 0.62, r.h * 0.62);
      if (id === chonId) { ctx.strokeStyle = '#ffe9a8'; ctx.lineWidth = 4 * K; ctx.strokeRect(X + (r.x - 3) * K, Y + (r.y - 3) * K, (r.w + 6) * K, (r.h + 6) * K); }
      const cx = r.x + r.w / 2, py = r.y + r.h + 4;
      for (let k = 0; k < mx; k++) hinh(ui(k < c ? 'tt-vien-day' : 'tt-vien-rong'), cx - mx * 9.5 + k * 19, py, 18, 18);
      chu(tk ? TK[nghe][0] : x.ten, cx, py + 30, 21, c ? '#ffe9a8' : '#c3b190', 180);
    });
    const tc = st[nghe].cap - 1;
    chu('Điểm còn', 148, 622, 22, '#c3b190', 130); chu(diemCon(nghe) + ' / ' + tc, 148, 660, 34, diemCon(nghe) > 0 ? '#9fe07a' : '#c3b190', 130);
    chu('Amber ' + TIEN.vi.amber, 790, 715, 22, '#f3ead2', 130);
    // ngăn phải: hình lớn + chi tiết nhánh đang chọn
    const tk = chonId === 'tk', nu = tk ? null : NUT[IDS.indexOf(chonId)], c = cap(nghe, chonId), mx = tk ? 1 : TOI_DA, ly = chan(nghe, chonId);
    if (nu && nu.chu) chu(nu.chu, 1103, 255, 72, '#ffc24a', 160); else hinh(anhNut(chonId), 1053, 205, 100, 100);
    chu(tk ? TK[nghe][0] : nu.ten, 1103, 340, 34, '#ffffff', 360);
    chu(tk ? (c ? 'Đã học' : 'Tuyệt kỹ · ' + GIA_TK + ' điểm') : 'Cấp ' + c + ' / ' + mx, 1103, 378, 28, '#ffe9a8', 360);
    let y = 430;
    if (tk) y = doan(TK[nghe][1] + ' Cần đã dùng ' + TK_CAN + ' điểm trong cây (đang ' + dungCay(nghe) + ').', 922, y, 22, '#f3ead2', 372, 28);
    else {
      y = doan(c ? 'Hiện: ' + nu.moTa(c) : 'Hiện: chưa có gì.', 922, y, 22, c ? '#9fe07a' : '#8d7d65', 372, 28);
      if (c < mx) doan('Cấp ' + (c + 1) + ' (1 điểm): ' + nu.moTa(c + 1), 922, y + 10, 22, '#ffc24a', 372, 28);
    }
    const nut = (r, t, mau) => { hinh(ui('balo-nut'), r.x, r.y, r.w, r.h); chu(t, r.x + r.w / 2, r.y + r.h / 2 + 1, 32, mau, r.w * 0.72); };
    nut(NUT_NANG, c >= mx ? 'Tối đa' : 'Nâng', ly ? '#8d7d65' : '#ffe9a8');
    const cho = performance.now() < chacT, gt = giaTay(nghe);
    nut(NUT_TAY, cho ? 'Chắc chứ?' : gt ? 'Tẩy ' + gt + ' Amber' : 'Tẩy miễn phí', cho ? '#ff8a6a' : dung(nghe) ? '#f3ead2' : '#8d7d65');
    if (performance.now() < ghiT) doan(ghiChu, 922, 170, 21, '#ff8a6a', 372, 25);
    // ---- hướng dẫn 3 bước (nhiệm vụ D4 Nâng công cụ): dòng chữ giữa tiêu đề và hàng nghề + vòng sáng nhấp nháy
    const hd = window.NHIEMVU && NHIEMVU.goiYKhai && NHIEMVU.goiYKhai();
    if (hd) {
      let r, buoc;
      if (diemCon('chat') < 1) { r = NUT_TAY; buoc = 'Nghề Chặt hết điểm: bấm Tẩy để lấy lại điểm'; }
      else if (nghe !== 'chat') { r = TAB[1]; buoc = 'Bước 1/3: chạm nghề Chặt'; }
      else if (!huongNhanh) { r = viTri(0); buoc = 'Bước 2/3: chạm một nhánh (vd Nhanh tay)'; }
      else { r = NUT_NANG; buoc = 'Bước 3/3: bấm Nâng'; }
      ctx.fillStyle = 'rgba(20,10,4,0.78)'; ctx.fillRect(X + 100 * K, Y + 100 * K, 728 * K, 34 * K);
      chu(buoc, 464, 117, 24, '#ffe27a', 700);
      const xung = 0.5 + 0.5 * Math.sin(Date.now() / 1000 * 5);
      ctx.save(); ctx.lineWidth = (3 + 2 * xung) * K + 1; ctx.strokeStyle = 'rgba(255,214,74,' + (0.65 + 0.35 * xung) + ')'; ctx.shadowColor = '#ffd24a'; ctx.shadowBlur = 14 * K;
      ctx.strokeRect(X + (r.x - 3) * K, Y + (r.y - 3) * K, (r.w + 6) * K, (r.h + 6) * K); ctx.restore();
    }
    ctx.restore();
  }

  window.KHAITHAC = { mo, dong, down, move, up, wheel, ve, dangMo: () => dangMo, cong, heGiay, them, x2, giuBen, heMoc, tucThi, themDao, dongBo, st, cap, diemCon, buDiem };
})();
