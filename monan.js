// ===== MÓN ĂN (17/12/2026, THIET-KE-MON-AN.md): bảng 10 món + Món kinh khủng, hệ BUFF CỘNG DỒN, Đau bụng (Thịt sống), Trúng độc, so khớp công thức, sổ công thức.
// Số liệu đều là số TẠM (theo thiết kế), chỉnh ở bảng MON / BUFF / TRAN bên dưới khi test. Chưa có lưu game (tải lại là mất, như mọi dữ liệu khác).
// Công thức ẨN: game không cho sẵn. Nấu ĐÚNG lần đầu (lúc Lấy đồ ở bếp) thì món vào Sổ công thức; Món kinh khủng không vào sổ.
// doikhat.js gọi: MONAN.mon / an / capNhat / heDoi / heKhat / chongNong / datDauBung / reset.  game.js + thu.js gọi: heSatThuong / heNhanST / heToc / heHoiSuc / heDoc / heLanh / buffDs / debuffDs.
// Món ăn buff: đánh / thủ / chạy / thêm đồ khi farm (người dùng chốt 17/12/2026); kháng độc / lạnh / nóng để Dược sư chế thuốc.
// bep.js + chetao.js gọi: nau / khop / daLay / so / MON / ghiNL.
(function () {
  const G = () => window.GAME;
  const QUA = ['Quả mọng', 'Quả đỏ', 'Quả tím', 'Quả lê gai', 'Quả tuyết'], NAM = ['Nấm đỏ', 'Nấm rừng', 'Nấm lớn', 'Nấm nâu', 'Nấm tím'];   // "Quả" / "Nấm" chung (Nấm độc KHÔNG tính)
  const NHOM = { '@Quả': QUA, '@Nấm': NAM };
  const chuan = t => t === 'Cá' ? 'Thịt' : t;                 // Cá (sau này) tính như Thịt: mọi món dùng Thịt dùng được Cá

  // nl: [[tên | @nhóm, số lượng]]. Mọi món cần thêm 1 Than (ô riêng). giay = thời gian BUFF; nau = giây nấu.
  const MON = [
    { ten: 'Thịt nướng',   icon: 'thit-nuong',    nl: [['Thịt', 1]],                                         doi: 35, khat: 0,  buff: 'A',  giay: 300, nau: 6 },
    { ten: 'Mứt quả',      icon: 'mut-qua',       nl: [['Quả mọng', 2], ['Quả đỏ', 1]],                      doi: 10, khat: 15, buff: 'L',  giay: 180, nau: 8 },
    { ten: 'Canh nấm',     icon: 'canh-nam',      nl: [['Thịt', 1], ['Nấm đỏ', 2]],                          doi: 25, khat: 20, buff: 'C',  giay: 60,  nau: 8 },
    { ten: 'Nấm xào',      icon: 'nam-xao',       nl: [['Nấm rừng', 1], ['Nấm lớn', 1]],                     doi: 25, khat: 0,  buff: 'E',  giay: 180, nau: 6 },
    { ten: 'Thịt hầm hoa', icon: 'thit-ham-hoa',  nl: [['Thịt', 1], ['Hoa oải hương', 1]],                   doi: 40, khat: 10, buff: 'F',  giay: 300, nau: 12 },
    { ten: 'Trà hoa sen',  icon: 'tra-hoa-sen',   nl: [['Hoa sen', 1], ['Hoa oải hương', 1]],                doi: 0,  khat: 35, buff: 'B',  giay: 300, nau: 8 },
    { ten: 'Cháo đầm lầy', icon: 'chao-dam-lay',  nl: [['Thịt', 1], ['Nấm nâu', 1], ['Cỏ đuôi mèo', 1]],     doi: 40, khat: 15, buff: 'N',  giay: 300, nau: 10 },
    { ten: 'Súp lê gai',   icon: 'sup-le-gai',    nl: [['Quả lê gai', 2], ['Thịt', 1]],                      doi: 25, khat: 30, buff: 'T',  giay: 300, nau: 10 },
    { ten: 'Chè quả tuyết', icon: 'che-qua-tuyet', nl: [['Quả tuyết', 2]],                                   doi: 10, khat: 30, buff: 'K',  giay: 300, nau: 8 },
    { ten: 'Tiệc thịt',    icon: 'tiec-thit',     nl: [['Thịt', 3], ['@Quả', 1], ['@Nấm', 1]],               doi: 60, khat: 20, buff: 'H',  giay: 600, nau: 20 },
  ];
  const KK_TEN = ['Cục đen cháy khét', 'Cháo xanh sền sệt', 'Súp bầy nhầy', 'Khối nhão bốc mùi', 'Món bí ẩn sủi bọt', 'Bã đen vón cục'];   // Món kinh khủng: tên ngẫu nhiên, chung icon mon-la
  const KK = { doi: 5, khat: -10, doc: 20, nau: 5 };
  const TRAN = { st: 0.15, thu: 0.15, toc: 0.12, them: 0.5, tieu: 0.25, toiDa: 4 };   // trần cộng dồn: sát thương +15%, tốc chạy +12%, đói / khát tụt tối thiểu x0,25; tối đa 4 món cùng lúc
  const DAU_BUNG = { giay: 180, khat: 2.5 };                    // Thịt sống: khát tụt x2,5 trong 3 phút
  const DOC = { mat: 0.01, san: 0.1 };                          // Trúng độc: mất 1% máu tối đa mỗi giây, dừng ở 10%

  const BUFF = {   // doi / khat: nhân tốc tụt; st: +sát thương; nhan: giảm sát thương nhận; toc: +tốc chạy; hoiSuc: +hồi thể lực; hoi: hồi máu (tỉ lệ máu tối đa / giây)
    A:  { ten: 'No lâu',        mau: '#ffb347', doi: 0.5,  mo: 'Đói tụt chậm một nửa' },
    B:  { ten: 'Đỡ khát',       mau: '#7fd0ff', khat: 0.5, mo: 'Khát tụt chậm một nửa' },
    C:  { ten: 'Hồi máu',       mau: '#ff8a8a', hoi: 0.003, mo: 'Hồi 0,3% máu tối đa mỗi giây' },
    E:  { ten: 'Nhanh chân',    mau: '#ffe9a8', toc: 0.08, mo: 'Tốc chạy +8%' },
    F:  { ten: 'Mạnh mẽ',       mau: '#ff9a4a', st: 0.06, mo: 'Sát thương +6%' },
    T:  { ten: 'Vững chắc',     mau: '#c9b27a', thu: 0.08, mo: 'Thủ +8%' },
    L:  { ten: 'Chặt thêm',     mau: '#c98a4a', chat: 0.3, mo: 'Chặt cây: 30% ra thêm 1 Gỗ mỗi lần' },
    N:  { ten: 'Nhặt thêm',     mau: '#9fe07a', nhat: 0.3, mo: 'Hái, nhặt: 30% ra thêm 1 mỗi lần' },
    K:  { ten: 'Đào thêm',      mau: '#9fd7ff', dao: 0.3, mo: 'Đào mỏ: 30% ra thêm 1 mỗi lần' },
    H:  { ten: 'Bữa tiệc',      mau: '#ffd86a', st: 0.08, nhan: 0.08, doi: 0.5, mo: 'Sát thương +8%, nhận sát thương -8%, đói tụt chậm một nửa' },
  };
  const ICON_UI = { A: 'buff-no-lau', B: 'buff-do-khat' };      // A, B dùng icon trạng thái; còn lại dùng icon của chính món
  const anhUI = {};
  for (const n of ['buff-no-lau', 'buff-do-khat', 'buff-trung-doc', 'buff-dau-bung']) { const im = new Image(); im.onload = () => { anhUI[n] = im; }; im.src = 'assets/ui/' + n + '.png'; }

  const theoTen = {}; for (const m of MON) theoTen[m.ten] = m;
  const kkMon = { ten: '', icon: 'mon-la', kk: true, doi: KK.doi, khat: KK.khat, buff: null, giay: 0, nau: KK.nau };
  const mon = ten => theoTen[ten] || (KK_TEN.includes(ten) ? Object.assign({}, kkMon, { ten }) : null);

  // ---- trạng thái
  let ds = [];                                                 // buff đang chạy: { m: món, t: còn lại (s), tot }
  let dauBung = 0, doc = 0;                                    // giây còn lại
  const so = new Set();                                        // Sổ công thức: tên các món đã nấu ĐÚNG
  const co = k => ds.some(b => BUFF[b.m.buff][k]);
  const tong = k => ds.reduce((s, b) => s + (BUFF[b.m.buff][k] || 0), 0);
  const nhan = k => ds.reduce((p, b) => p * (BUFF[b.m.buff][k] || 1), 1);

  function an(ten) {                                           // ăn 1 món đã nấu (Balo -> Sử dụng); trả true
    const m = mon(ten); if (!m) return null;
    window.DOIKHAT.cong(m.doi, m.khat);
    if (m.kk) { doc = KK.doc; G().chuNoi(G().pl.x, G().pl.y - 100, 'Trúng độc!', '#b7e08a'); return true; }
    const c = ds.find(b => b.m === m);
    if (c) c.t = c.tot = m.giay;                               // ăn lại cùng món: làm mới giờ, KHÔNG tăng sức
    else {
      if (ds.length >= TRAN.toiDa) ds.splice(ds.indexOf(ds.reduce((a, b) => b.t < a.t ? b : a)), 1);   // đủ 4 món: thay món sắp hết giờ nhất
      ds.push({ m, t: m.giay, tot: m.giay });
    }
    G().chuNoi(G().pl.x, G().pl.y - 100, BUFF[m.buff].ten, BUFF[m.buff].mau);
    return true;
  }
  const datDauBung = () => { if (dauBung <= 0) G().chuNoi(G().pl.x, G().pl.y - 100, 'Đau bụng!', '#c7d98a'); dauBung = DAU_BUNG.giay; };
  function capNhat(dt) {
    const p = G().pl;
    if (p.act === 'death') { reset(); return; }
    for (const b of ds) b.t -= dt;
    ds = ds.filter(b => b.t > 0);
    if (dauBung > 0) dauBung -= dt;
    const hoi = tong('hoi'); if (hoi && p.hp < p.hpMax) p.hp = Math.min(p.hpMax, p.hp + p.hpMax * hoi * dt);
    if (doc > 0) {
      doc -= dt; const san = p.hpMax * DOC.san;
      if (p.hp > san) { const mat = Math.min(p.hp - san, p.hpMax * DOC.mat * dt); p.hp -= mat; p.doiMat = (p.doiMat || 0) + mat; }   // như đói khát: không coi là "bị đánh"
    }
  }
  const reset = () => { ds = []; dauBung = 0; doc = 0; };

  // ---- hệ số cho game (đã áp trần)
  const heDoi = () => Math.max(TRAN.tieu, nhan('doi'));
  const heKhat = () => Math.max(TRAN.tieu, nhan('khat')) * (dauBung > 0 ? DAU_BUNG.khat : 1);
  const heSatThuong = () => 1 + Math.min(TRAN.st, tong('st'));
  const heToc = () => 1 + Math.min(TRAN.toc, tong('toc'));
  const heThu = () => 1 + Math.min(TRAN.thu, tong('thu'));
  const chanThem = loai => Math.min(TRAN.them, tong(loai));   // loai: 'chat' (chặt cây) | 'nhat' (hái, nhặt) | 'dao' (đào mỏ): xác suất ra thêm 1 mỗi lần
  const heNhanST = () => 1 - tong('nhan');
  const heHoiSuc = () => 1 + tong('hoiSuc');
  // heDoc / heLanh / chongNong / heHoiSuc: móc sẵn cho THUỐC của Dược sư (kháng độc, lạnh, nóng) sau này; món ăn không còn dùng (người dùng chốt 17/12/2026)
  const heDoc = () => window.THUOC.he('doc', 0.25);
  const heLanh = () => window.THUOC.he('lanh', 2);
  const chongNong = () => window.THUOC.co('nong');
  const giaiDoc = () => { doc = 0; };

  // ---- HUD: icon vào hàng buff / debuff của game.js
  const tot = im => im && im.complete && im.naturalWidth ? im : null;
  const buffDs = () => ds.map(b => ({ img: ICON_UI[b.m.buff] ? tot(anhUI[ICON_UI[b.m.buff]]) : tot(window.BALO && BALO.anhVat(b.m.ten)), t: b.t, tot: b.tot }));
  const debuffDs = () => {
    const a = [];
    if (doc > 0) a.push({ k: 'trungdoc', img: tot(anhUI['buff-trung-doc']), t: doc, tot: KK.doc });
    if (dauBung > 0) a.push({ k: 'daubung', img: tot(anhUI['buff-dau-bung']), t: dauBung, tot: DAU_BUNG.giay });
    return a;
  };

  // ---- so khớp công thức: slots = [{ ten, n }] (Than ở ô riêng). Thứ tự không quan trọng, số lượng PHẢI đúng, thừa / thiếu đều sai.
  function gop(slots) {                                        // gộp cùng tên (Cá -> Thịt)
    const o = {}; for (const s of slots) if (s && s.n > 0) { const t = chuan(s.ten); o[t] = (o[t] || 0) + s.n; }
    return Object.entries(o).map(([ten, n]) => ({ ten, n }));
  }
  const hop = (q, s) => q[1] === s.n && (NHOM[q[0]] ? NHOM[q[0]].includes(s.ten) : q[0] === s.ten);
  function khopMon(m, ds2) {                                   // ghép từng yêu cầu với đúng 1 ô (thử mọi cách, tối đa 4 ô)
    if (m.nl.length !== ds2.length) return false;
    const dung = new Array(ds2.length).fill(false);
    const th = i => { if (i === m.nl.length) return true; for (let j = 0; j < ds2.length; j++) if (!dung[j] && hop(m.nl[i], ds2[j])) { dung[j] = true; if (th(i + 1)) return true; dung[j] = false; } return false; };
    return th(0);
  }
  const khop = slots => { const g = gop(slots); return g.length ? MON.find(m => khopMon(m, g)) || null : null; };
  // nấu: trả { ra: tên vật làm ra, kk: có phải Món kinh khủng, nau: giây nấu }
  function nau(slots) {
    const m = khop(slots);
    if (m) return { ra: m.ten, kk: false, nau: m.nau };
    return { ra: KK_TEN[Math.floor(Math.random() * KK_TEN.length)], kk: true, nau: KK.nau };
  }
  function daLay(s) {                                          // lấy món vừa nấu xong ở bếp
    const p = G().pl;
    if (s.kk) { G().chuNoi(p.x, p.y - 140, 'Hỏng rồi! ' + s.ra, '#b7e08a'); return; }
    if (window.NHIEMVU) NHIEMVU.bao('nau', 'mon', 1);            // nhiệm vụ: nấu ĐÚNG 1 món (Món kinh khủng không tính)
    if (!so.has(s.ra)) { so.add(s.ra); G().chuNoi(p.x, p.y - 140, 'Công thức mới: ' + s.ra, '#ffe9a8'); }
  }
  const ghiNL = m => m.nl.map(([t, n]) => (NHOM[t] ? t.slice(1) + ' bất kỳ' : t) + (n > 1 ? ' x' + n : '')).join(' + ') + ' + Than';
  const ghiAn = m => [m.doi ? (m.doi > 0 ? '+' : '') + m.doi + ' Đói' : '', m.khat ? (m.khat > 0 ? '+' : '') + m.khat + ' Khát' : ''].filter(Boolean).join(', ');
  const phut = g => g >= 120 ? Math.round(g / 60) + ' phút' : g + ' giây';
  function moTa(ten) {                                         // dòng thông tin trong Balo / Kho (vatpham.js)
    if (ten === 'Thịt') return ['Ăn sống bị Đau bụng: khát tụt x2,5 trong 3 phút. Nấu chín thì không.'];
    const m = mon(ten); if (!m) return null;
    if (m.kk) return ['Ăn: ' + ghiAn(m) + ', Trúng độc ' + KK.doc + ' giây (mất 1% máu mỗi giây, dừng ở 10%).', 'Nấu sai công thức thì ra món này.'];
    const b = BUFF[m.buff];
    return ['Ăn: ' + ghiAn(m) + '.', b.ten + ' (' + phut(m.giay) + '): ' + b.mo + '.'];
  }

  window.MONAN = {
    MON, BUFF, KK, mon, an, capNhat, reset, nau, khop, daLay, moTa, ghiNL, ghiAn, phut, datDauBung,
    so, dsTen: () => MON.map(m => m.ten).concat(KK_TEN), tenKK: KK_TEN,
    heDoi, heKhat, heSatThuong, heThu, chanThem, heToc, heNhanST, heHoiSuc, heDoc, heLanh, chongNong, giaiDoc, buffDs, debuffDs,
    ttDebuff: k => k === 'trungdoc' ? ['Trúng độc', '#b7e08a', ['Mất 1% máu tối đa mỗi giây, dừng ở 10% máu']] : k === 'daubung' ? ['Đau bụng', '#c7d98a', ['Khát tụt nhanh x2,5', 'Đứng lửa trại không hết, chỉ hết theo thời gian']] : null,
  };
})();
