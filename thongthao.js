// ===== THÔNG THẠO (17/12/2026): màn ở NPC Thợ săn. Điểm RIÊNG từng loại vũ khí: từ cấp thông thạo 21 đến 100, mỗi cấp 1 điểm (tối đa 80 / loại).
// Mỗi loại: 4 nút Kỹ năng + 1 Nội tại + 3 Chỉ số chung (Công, Chí mạng, Hồi chiêu) + 2 Hướng riêng + 1 Tuyệt kỹ. Nút có 5 cấp, tốn 1,2,2,3,3 điểm. Tuyệt kỹ 1 cấp, tốn 6 điểm,
// cần đã dùng >= 40 điểm trong cây và Nội tại cấp 5. Tốc đánh / tầm đánh KHÔNG có trong cây. Chưa lưu game (như thông thạo hiện nay).
// BƯỚC 1+2 (điểm + màn hình). BƯỚC 3a (17/12/2026): game.js đã đọc THONGTHAO.chiSo(loai) để áp Công / Chí mạng chung + sát thương / hồi chiêu kỹ năng cấp 1-4 (xem `ttApBang`, `vkCrit`, `vkCapNhatChiSo`). THONGTHAO.ver() tăng mỗi khi nâng / tẩy để game áp lại. CHƯA áp: Nội tại, Hướng riêng, Tuyệt kỹ, hiệu ứng cấp 5 (bước 3b, từng vũ khí).
// game.js gọi: THONGTHAO.mo / dong / down / move / up / wheel / ve / dangMo. Esc, nút X hoặc bị đánh thì đóng.
(function () {
  const FW = 1375, FH = 837, anh = {};
  const nap = f => { if (anh[f]) return anh[f]; const im = new Image(); im.src = 'assets/ui/' + f + '.png'; anh[f] = im; return im; };
  ['tt-khung', 'trang-bi-khung', 'trang-bi-o-thuong', 'trang-bi-o-chon', 'balo-nut', 'nut-o-khoa', 'tt-o-max', 'tt-tk-khoa', 'tt-tk-mo', 'tt-tk-max', 'tt-vien-rong', 'tt-vien-day', 'tt-cong', 'tt-chimang', 'tt-hoichieu', 'tt-diem'].forEach(nap);
  const sanSang = im => im && im.complete && im.naturalWidth;

  const LOAI = [['kiem', 'Kiếm'], ['dao', 'Dao'], ['riu', 'Rìu'], ['bua', 'Búa'], ['thuong', 'Thương'], ['cung', 'Cung'], ['no', 'Nỏ'], ['boomerang', 'Boomerang']];
  const TEN = {}; LOAI.forEach(([k, t]) => { TEN[k] = t; });
  const KN = {                                                         // tên 4 kỹ năng (trùng *_DEF trong game.js)
    kiem: ['Nhất Thiểm', 'Kiếm Khí', 'Phong Vũ', 'Thập Tự Trảm'], dao: ['Cuồng Đao', 'Liệt Phong', 'Nguyệt Đao', 'Trảm Sơn'],
    riu: ['Phách Lạc', 'Toàn Phong Phủ', 'Phi Phủ', 'Thiên Phủ'], bua: ['Chấn Địa', 'Liên Chấn', 'Thiên Cân', 'Sơn Băng'],
    thuong: ['Liên Thích', 'Phi Thương', 'Địa Thứ', 'Long Xuyên'], cung: ['Liên Xạ', 'Lộn Tiễn', 'Vũ Tiễn', 'Lưu Tinh Tiễn'],
    no: ['Tên Nổ', 'Tên Đẩy Lùi', 'Tụ Lực Xuyên Giáp', 'Nỏ Thần'], boomerang: ['Song Nguyệt', 'Lốc Xoáy', 'Liên Hoàn', 'Nhật Nguyệt Luân']
  };
  // Nội tại / Hướng riêng 1 / Hướng riêng 2 / Tuyệt kỹ (người dùng đã duyệt bảng). Mô tả = hiệu quả khi đạt ĐỦ cấp 5.
  const DL = {
    kiem: { nt: ['Sắc Bén', 'Sát thương chí mạng +0,2x.'], r1: ['Kiếm Ý', 'Mỗi lần chí mạng, đòn kế +3% tỉ lệ chí mạng (cộng dồn 3 tầng, 3 giây).'], r2: ['Hồi Kiếm', 'Chí mạng giảm hồi chiêu kỹ năng 0,3 giây mỗi lần.'], tk: ['Kiếm Thánh', 'Chí mạng liên tiếp lần thứ 3 chém ra kiếm khí 150% Công.'] },
    dao: { nt: ['Liên Trảm', 'Nhát thứ 3 gây thêm +40% sát thương.'], r1: ['Liên Hoàn', 'Nhát thứ 3 có 25% tự kích hoạt thêm một lần nữa.'], r2: ['Bước Dao', 'Mỗi nhát trúng +2% tốc chạy (cộng dồn 3 tầng, 2 giây).'], tk: ['Vạn Dao', 'Liên Trảm lan 40% sát thương sang địch xung quanh.'] },
    riu: { nt: ['Xuất Huyết', 'Xác suất gây chảy máu +15%, sát thương chảy máu +40%.'], r1: ['Vết Thương Sâu', 'Chảy máu tối đa 4 lên 6 tầng, thời gian chảy +1,5 giây.'], r2: ['Khát Máu', 'Hạ địch đang chảy máu hồi 10% máu tối đa.'], tk: ['Huyết Nộ', 'Địch đủ tầng sẽ nổ máu, gây toàn bộ phần chảy máu còn lại và lan sang xung quanh.'] },
    bua: { nt: ['Chấn Động', 'Xác suất choáng +10%, thời gian choáng +0,75 giây.'], r1: ['Giáp Nứt', 'Địch đang choáng chịu thêm +20% sát thương.'], r2: ['Tường Thành', 'Đòn búa trúng giúp giảm 10% sát thương nhận trong 3 giây.'], tk: ['Địa Chấn', 'Choáng lan thành sóng bán kính 150 px.'] },
    thuong: { nt: ['Kết Liễu', 'Sát thương thêm +30% lên địch dưới ngưỡng máu; ngưỡng máu từ 40% lên 45%.'], r1: ['Xuyên Tâm', 'Địch dưới ngưỡng máu bị bỏ qua 15% Thủ.'], r2: ['Truy Kích', 'Hạ gục địch giảm 1 giây hồi chiêu mọi kỹ năng và +tốc chạy 2 giây.'], tk: ['Đoạt Mệnh', 'Thú thường dưới 15% máu bị kết liễu ngay (boss chịu 3x đòn thay vào đó).'] },
    cung: { nt: ['Ghim Chân', 'Đòn thường làm chậm +15%, bản thân chạy nhanh +10%.'], r1: ['Mắt Ưng', '+7,5% chí mạng với địch đang bị làm chậm.'], r2: ['Tiễn Xuyên', '30% mũi tên thường xuyên qua mục tiêu thứ hai.'], tk: ['Thợ Săn Bóng Đêm', 'Mũi đầu vào địch bị ghim chắc chắn chí mạng và đánh dấu +20% sát thương nhận.'] },
    no: { nt: ['Phá Giáp', 'Sát thương thêm +20%, thời gian +1,5 giây.'], r1: ['Tụ Lực', 'Đứng yên 1 giây thì mũi kế +40% sát thương.'], r2: ['Xuyên Giáp', '+15% xuyên giáp.'], tk: ['Xuyên Tâm Tiễn', 'Mũi đầu vào địch đầy máu xuyên cả hàng.'] },
    boomerang: { nt: ['Đà Xoay', 'Lượt về +20%, dội +15%, tầm dội +100 px.'], r1: ['Dội Liên Hoàn', 'Boomerang dội sang nhiều con hơn (từ 1 lên 3 con).'], r2: ['Gió Xoáy', 'Boomerang đang bay tạo vùng làm chậm 25%.'], tk: ['Vòng Tử Thần', 'Mỗi 5 giây, lượt về quét một vòng tròn quanh mình.'] }
  };
  // Hiệu ứng CẤP 5 của 4 kỹ năng (chỉ vũ khí đã code ở bước 3b; chưa có thì hiện 'đang soạn'). Nội tại / Hướng riêng của loại đã code: cấp thấp tăng đều theo cấp.
  const KN5 = { kiem: ['Lướt xong chạy nhanh +20% trong 2 giây, đòn thường kế +30% sát thương.', 'Bắn thêm lưỡi thứ hai bay theo, 60% sát thương.', 'Vòng xoáy rộng thêm 30% và hút nhẹ địch vào tâm.', 'Địch trúng chịu thêm 15% sát thương từ mọi nguồn trong 4 giây.'] };
  KN5.dao = ['Sau 0,3 giây chém thêm một nhát nữa, 50% sát thương.', 'Địch bị đẩy lùi còn choáng 0,8 giây.', 'Dao bay về tay và trúng thêm lần nữa, 60% sát thương.', 'Để lại vết nứt đất 2 giây, gây 40% sát thương mỗi 0,5 giây.'];
  KN5.riu = ['Vết chảy máu kéo dài thêm 1 giây, địch trúng luôn dính thêm 1 tầng mới.', 'Xếp tầng chảy máu nhanh gấp đôi.', 'Rìu bay về tay, trúng lần về gây 60% sát thương và chảy máu.', 'Để lại vùng 6 giây, mỗi giây hồi 2% máu tối đa nếu có địch đang chảy máu trong vùng.'];
  KN5.bua = ['Choáng thêm 0,5 giây, sóng lan xa thêm 30%.', 'Thêm một đợt chấn nữa ở cuối, đẩy lùi mạnh.', 'Đập trúng thì giảm 20% sát thương nhận trong 3 giây.', 'Sau đòn rơi thêm đá nhỏ, mỗi viên 20% sát thương trong vùng.'];
  KN5.thuong = ['Nhát thứ 3 đâm xuyên, bỏ qua 20% Thủ.', 'Thương cắm lại 2 giây, địch đi qua bị làm chậm 30%.', 'Gai đất đâm thêm một đợt nữa, 60% sát thương.', 'Hạ gục bằng kỹ năng này trả lại hồi chiêu (tối đa 50%, tổng giảm không quá 35%).'];
  KN5.cung = ['Thêm 2 mũi tên, mỗi mũi 50% sát thương.', 'Sau cú lộn bắn thêm một mũi chí mạng chắc chắn.', 'Vùng mưa tên rộng thêm 30%, địch trong vùng bị làm chậm 20%.', 'Mũi tên nổ thêm lần hai, 50% sát thương diện rộng.'];
  KN5.no = ['Vùng nổ rộng thêm 30%, giảm 20% Thủ địch 3 giây.', 'Địch bị đẩy đập vào con khác, con bị va chịu thêm 40% sát thương.', 'Thời gian tụ lực giảm từ 1,2 còn 0,9 giây.', 'Thêm một loạt cuối, 70% sát thương.'];
  KN5.boomerang = ['Hai boomerang về tới tay giao nhau lần nữa thì nổ, 60% sát thương.', 'Lốc kéo dài thêm 1 giây, hút mạnh hơn 25%.', 'Dội thêm 2 lần, mỗi lần 80% lần trước.', 'Thêm vòng thứ 3, đẩy địch ra ngoài.'];
  const DA_CODE = { kiem: true, dao: true, riu: true, bua: true, thuong: true, cung: true, no: true, boomerang: true };
  const GIA = [1, 2, 2, 3, 3], GIA_TK = 6, TK_CAN = 40, TOI_DA = 80, BAT_DAU = 21;
  const GIA_TAY = 1;                                                   // Amber cho mỗi điểm đã dùng, từ lần tẩy thứ 2 (lần đầu từng loại miễn phí; số tạm, chỉnh ở đây)
  const ROW = { A: 240, B: 372, C: 506 }, CX = [191, 373, 555, 737], NO = 80;

  let ver = 0;                                                         // tăng khi nâng / tẩy: game.js so số này để áp lại chỉ số
  const dsLoai = {};                                                   // { kiem: { nut: { id: cấp }, tay: số lần đã tẩy } }
  const st = l => dsLoai[l] || (dsLoai[l] = { nut: {}, tay: 0 });
  const cap = (l, id) => st(l).nut[id] || 0;
  const toiDa = id => id === 'tk' ? 1 : 5;
  const tongNut = (l, id) => { let n = 0; for (let i = 0; i < cap(l, id); i++) n += id === 'tk' ? GIA_TK : GIA[i]; return n; };
  const dung = l => Object.keys(st(l).nut).reduce((s, id) => s + tongNut(l, id), 0);
  const dungCay = l => dung(l) - tongNut(l, 'tk');                      // điểm đã dùng trong cây, không tính Tuyệt kỹ
  const capThongThao = l => window.GAME.ttCap(l);
  const tong = l => Math.max(0, Math.min(TOI_DA, capThongThao(l) - BAT_DAU + 1));   // cấp 21 -> 1 điểm ... cấp 100 -> 80 điểm
  const diemCon = l => tong(l) - dung(l);
  const giaTiep = (l, id) => id === 'tk' ? GIA_TK : GIA[cap(l, id)];
  function chan(l, id) {                                               // '' = nâng được; không thì lý do
    if (cap(l, id) >= toiDa(id)) return 'Đã tối đa';
    if (id === 'tk') {
      if (cap(l, 'nt') < 5) return 'Cần Nội tại cấp 5';
      if (dungCay(l) < TK_CAN) return 'Cần đã dùng ' + TK_CAN + ' điểm (đang ' + dungCay(l) + ')';
    }
    if (diemCon(l) < giaTiep(l, id)) return 'Thiếu điểm (cần ' + giaTiep(l, id) + ')';
    return '';
  }
  const khoaTk = l => cap(l, 'tk') === 0 && (cap(l, 'nt') < 5 || dungCay(l) < TK_CAN);
  function nang(l, id) { if (chan(l, id)) return false; st(l).nut[id] = cap(l, id) + 1; ver++; return true; }
  const giaTay = l => st(l).tay === 0 ? 0 : GIA_TAY * dung(l);
  function tay(l) { const g = giaTay(l); if (!dung(l) || !TIEN.tru('amber', g)) return false; st(l).nut = {}; st(l).tay++; ver++; return true; }

  // Cộng dồn các chỉ số chung + kỹ năng (cho bước 3 đọc): cong / crit (% cộng), hoiChieu (% giảm), kn[i] = { dame %, hoi % }
  const bo = {};                                                       // nhớ kết quả chiSo theo loại + ver (vkCrit gọi mỗi đòn, khỏi tạo mảng lại)
  function chiSo(l) { const m = bo[l]; if (m && m.v === ver) return m.r; const r = tinhChiSo(l); bo[l] = { v: ver, r }; return r; }
  function tinhChiSo(l) {
    const kn = [1, 2, 3, 4].map(i => { const c = cap(l, 's' + i); return { cap: c, dame: 10 * ((c >= 1) + (c >= 3)), hoi: 8 * ((c >= 2) + (c >= 4)), dacBiet: c >= 5 }; });
    return { cong: 3 * cap(l, 'cong'), crit: 1.5 * cap(l, 'cm'), hoiChieu: 3 * cap(l, 'hc'), kn, noiTai: cap(l, 'nt'), r1: cap(l, 'r1'), r2: cap(l, 'r2'), tuyetKy: cap(l, 'tk') > 0 };
  }

  function dsNut(l) {
    const kn = i => ({ id: 's' + i, ten: KN[l][i - 1], ico: 'kn-' + l + '-' + i, x: CX[i - 1], y: ROW.A, kieu: 'kn' }), d = DL[l];
    return [kn(1), kn(2), kn(3), kn(4),
      { id: 'nt', ten: 'Nội tại: ' + d.nt[0], ten2: d.nt[0], ico: 'tt-' + l + '-noitai', x: CX[0], y: ROW.B, kieu: 'nt' },
      { id: 'cong', ten: 'Công', ico: 'tt-cong', x: CX[1], y: ROW.B, kieu: 'cs' },
      { id: 'cm', ten: 'Chí mạng', ico: 'tt-chimang', x: CX[2], y: ROW.B, kieu: 'cs' },
      { id: 'hc', ten: 'Hồi chiêu', ico: 'tt-hoichieu', x: CX[3], y: ROW.B, kieu: 'cs' },
      { id: 'r1', ten: d.r1[0], ico: 'tt-' + l + '-r1', x: CX[0], y: ROW.C, kieu: 'r' },
      { id: 'r2', ten: d.r2[0], ico: 'tt-' + l + '-r2', x: CX[1], y: ROW.C, kieu: 'r' },
      { id: 'tk', ten: d.tk[0], ico: 'tt-' + l + '-tk', x: 646, y: ROW.C, kieu: 'tk' }];
  }
  const kichCo = n => n.kieu === 'tk' ? 104 : NO;
  const tenHien = n => n.ten2 || n.ten;
  const F = v => String(Math.round(v * 100) / 100).replace('.', ',');
  // Hiệu quả THẬT đang cộng ở cấp c (k = c / 5; số lấy đúng công thức trong game.js / thu.js). Cộng thêm vào hiệu ứng gốc của vũ khí.
  const HQ = {
    kiem: { nt: k => 'Sát thương chí mạng +' + F(0.2 * k) + 'x', r1: k => 'Sau mỗi lần chí mạng, +' + F(3 * k) + '% chí mạng (tối đa 3 tầng, 3 giây)', r2: k => 'Mỗi lần chí mạng giảm hồi chiêu mọi kỹ năng ' + F(0.3 * k) + ' giây' },
    dao: { nt: k => 'Nhát thứ 3 gây thêm +' + F(40 * k) + '% sát thương', r1: k => F(25 * k) + '% nhát thứ 3 tự kích hoạt thêm 1 lần', r2: k => 'Mỗi nhát trúng +' + F(2 * k) + '% tốc chạy (tối đa 3 tầng, 2 giây)' },
    riu: { nt: k => 'Chảy máu: xác suất +' + F(15 * k) + '%, sát thương +' + F(40 * k) + '%', r1: k => 'Chảy máu tối đa ' + (4 + Math.round(2 * k)) + ' tầng, lâu thêm ' + F(1.5 * k) + ' giây', r2: k => 'Hạ địch đang chảy máu: hồi ' + F(10 * k) + '% máu tối đa' },
    bua: { nt: k => 'Xác suất choáng +' + F(10 * k) + '%, choáng lâu thêm ' + F(0.75 * k) + ' giây', r1: k => 'Địch đang choáng chịu thêm +' + F(20 * k) + '% sát thương', r2: k => 'Đòn búa trúng: giảm ' + F(10 * k) + '% sát thương nhận trong 3 giây' },
    thuong: { nt: k => 'Địch dưới ' + F(40 + 5 * k) + '% máu chịu thêm +' + F(30 * k) + '% sát thương', r1: k => 'Địch dưới ' + F(40 + 5 * (cap('thuong', 'nt') / 5)) + '% máu bị bỏ qua ' + F(15 * k) + '% Thủ', r2: k => 'Hạ gục địch: giảm ' + F(k) + ' giây hồi chiêu mọi kỹ năng, chạy +' + F(15 * k) + '% trong 2 giây' },
    cung: { nt: k => 'Đòn thường làm chậm thêm ' + F(15 * k) + '%, bản thân chạy nhanh thêm ' + F(10 * k) + '%', r1: k => '+' + F(7.5 * k) + '% chí mạng với địch đang bị làm chậm', r2: k => F(30 * k) + '% mũi tên thường xuyên qua mục tiêu thứ hai' },
    no: { nt: k => 'Phá Giáp: sát thương thêm +' + F(20 * k) + '%, kéo dài thêm ' + F(1.5 * k) + ' giây', r1: k => 'Đứng yên 1 giây: mũi kế +' + F(40 * k) + '% sát thương', r2: k => '+' + F(15 * k) + '% xuyên giáp' },
    boomerang: { nt: k => 'Lượt về +' + F(20 * k) + '%, dội +' + F(15 * k) + '%, tầm dội +' + F(100 * k) + ' px', r1: k => 'Dội sang trung bình ' + F(1 + 2 * k) + ' con (tối đa 3)', r2: k => 'Quanh boomerang đang bay làm chậm ' + F(25 * k) + '%' }
  };
  const CS = { cong: c => '+' + F(3 * c) + '% Công vũ khí', cm: c => '+' + F(1.5 * c) + '% tỉ lệ chí mạng', hc: c => '-' + F(3 * c) + '% hồi chiêu mọi kỹ năng' };
  const KN_BUOC = ['+10% sát thương', '-8% hồi chiêu', '+10% sát thương', '-8% hồi chiêu'];
  const hqTong = (l, n, c) => {                                        // tổng hiệu quả khi nút ở cấp c ('' nếu c = 0)
    if (c <= 0) return '';
    if (n.kieu === 'kn') { const d = 10 * ((c >= 1) + (c >= 3)), h = 8 * ((c >= 2) + (c >= 4)); return '+' + d + '% sát thương' + (h ? ', -' + h + '% hồi chiêu' : '') + (c >= 5 && KN5[l] ? '. Cấp 5: ' + KN5[l][+n.id[1] - 1] : ''); }
    if (n.kieu === 'cs') return CS[n.id](c);
    if (n.kieu === 'tk') return DL[l].tk[1];
    return HQ[l][n.id](c / 5);
  };
  const hqThem = (l, n, c) => n.kieu === 'kn' ? (c >= 5 ? (KN5[l] ? KN5[l][+n.id[1] - 1] : 'hiệu ứng riêng (đang soạn)') : KN_BUOC[c - 1]) : hqTong(l, n, c);   // phần vừa được cộng khi lên cấp c
  function moTa(l, n) {                                                // mo = giải thích, nay = đang cộng gì, ke = nâng tiếp được gì
    const c = cap(l, n.id), mx = toiDa(n.id), T = TEN[l];
    const mo = {
      kn: 'Cấp 1, 3: +10% sát thương. Cấp 2, 4: -8% hồi chiêu. Cấp 5: hiệu ứng riêng của kỹ năng.',
      nt: 'Hiệu ứng riêng của ' + T + ', luôn bật khi đang cầm ' + T + '. Mỗi cấp mạnh thêm 1/5.',
      cs: 'Áp cho mọi đòn của ' + T + '.',
      r: 'Nhánh bổ trợ của ' + T + ', luôn bật khi đang cầm ' + T + '. Mỗi cấp mạnh thêm 1/5.',
      tk: 'Học 1 lần, tốn ' + GIA_TK + ' điểm. Cần Nội tại cấp 5 (đang ' + cap(l, 'nt') + '/5) và đã dùng ' + TK_CAN + ' điểm trong cây (đang ' + dungCay(l) + '/' + TK_CAN + ').'
    }[n.kieu];
    const vitri = { kn: 'Kỹ năng ' + n.id[1] + ' · hàng trên', nt: 'Nội tại · hàng giữa, ô đầu tiên', cs: 'Chỉ số chung · hàng giữa', r: 'Hướng riêng · hàng dưới', tk: 'Tuyệt kỹ · ô lớn, hàng dưới' }[n.kieu];
    const nay = c ? (n.kieu === 'tk' ? 'Đã học, đang bật: ' + DL[l].tk[1] : 'Hiện (cấp ' + c + '): ' + hqTong(l, n, c)) : n.kieu === 'tk' ? '' : 'Hiện: chưa có gì.';
    const ke = c >= mx ? '' : n.kieu === 'tk' ? 'Học xong sẽ có: ' + DL[l].tk[1] : 'Cấp ' + (c + 1) + ' (' + giaTiep(l, n.id) + ' điểm): ' + (n.kieu === 'kn' ? hqThem(l, n, c + 1) : hqTong(l, n, c + 1));
    return { mo, nay, ke, vitri };
  }

  let dangMo = false, K = 1, X = 0, Y = 0, hp0 = 0, loai = 'kiem', chonId = 'nt', chacT = 0, ghiChu = '', ghiT = 0, ghiMau = '#ff8a6a';
  const DONG = { x: 1255, y: 40, w: 110, h: 110 };
  const TAB = LOAI.map((_, i) => ({ x: 100 + i * 91 + 10, y: 128, w: 72, h: 72 }));   // 8 tab nằm gọn trong ngăn trái
  const NUT_THU1 = { x: 100, y: 668, w: 96, h: 88 }, NUT_THU2 = { x: 200, y: 668, w: 96, h: 88 }, NUT_THU3 = { x: 300, y: 668, w: 96, h: 88 }, NUT_THU4 = { x: 400, y: 668, w: 96, h: 88 };   // TẠM: nút thử, xóa khi duyệt
  const NUT_NANG = { x: 908, y: 668, w: 190, h: 88 }, NUT_TAY = { x: 1108, y: 668, w: 190, h: 88 };
  const P = r => ({ x: X + r.x * K, y: Y + r.y * K, w: r.w * K, h: r.h * K });
  const trong = (p, r, le = 0) => { const a = P(r); return p.x >= a.x - le && p.x <= a.x + a.w + le && p.y >= a.y - le && p.y <= a.y + a.h + le; };
  const toaDo = n => { const s = kichCo(n); return { x: n.x - s / 2, y: n.y + (n.kieu === 'tk' ? 0 : 0), w: s, h: s }; };

  function mo() { dangMo = true; chacT = 0; ghiChu = ''; const v = window.GAME.vkLoai && window.GAME.vkLoai(); if (v && TEN[v]) loai = v; chonId = 'nt'; hp0 = window.GAME.pl.hp + (window.GAME.pl.doiMat || 0); }
  function dong() { dangMo = false; }
  function bao(t, mau) { ghiChu = t; ghiMau = mau || '#ff8a6a'; ghiT = performance.now() + (mau ? 4200 : 2200); }
  function down(p) {
    if (!dangMo) return false;
    if (trong(p, DONG, 4)) { dong(); return true; }
    TAB.forEach((r, i) => { if (trong(p, r, 8)) { loai = LOAI[i][0]; chonId = 'nt'; chacT = 0; } });
    for (const n of dsNut(loai)) if (trong(p, toaDo(n), 6)) { chonId = n.id; chacT = 0; return true; }
    if (trong(p, NUT_THU1)) { window.GAME.ttThu(loai, 10); return true; }
    if (trong(p, NUT_THU2)) { TIEN.them('amber', 20); return true; }
    if (trong(p, NUT_THU3)) {                                                          // TẠM: nhận + mặc luôn vũ khí của tab đang chọn (Bạc, bậc 5)
      const T = window.TRANGBI, dang = T.daMac().vukhi;
      if (dang && dang.vk === loai) bao('Đang cầm ' + TEN[loai] + ' rồi');
      else if (!T.themVuKhi(loai, 5, 1, 'tho')) bao('Túi trang bị đầy');
      else { const ds = T.tui(); T.mac(ds[ds.length - 1].uid); bao('Đã cầm ' + TEN[loai]); }
      return true;
    }
    if (trong(p, NUT_THU4)) {                                                          // TẠM: thêm điểm rồi nâng theo thứ tự Nội tại, 4 Kỹ năng, Tuyệt kỹ, 2 Hướng riêng để thấy hết hiệu ứng
      window.GAME.ttThu(loai, 99);
      for (const id of ['nt', 's1', 's2', 's3', 's4', 'tk', 'r1', 'r2', 'cong', 'cm', 'hc']) while (nang(loai, id));
      bao('Đã nâng ' + dung(loai) + ' / ' + tong(loai) + ' điểm cho ' + TEN[loai], '#9fe07a'); return true;
    }
    if (trong(p, NUT_NANG)) { const ly = chan(loai, chonId); if (ly) bao(ly); else { nang(loai, chonId); const nn = dsNut(loai).find(x => x.id === chonId), cc = cap(loai, chonId); bao(nn.kieu === 'tk' ? 'Đã học Tuyệt kỹ ' + tenHien(nn) + ': ' + hqThem(loai, nn, cc) : 'Đã nâng ' + tenHien(nn).replace(/^Nội tại: /, '') + ' lên cấp ' + cc + ': ' + hqThem(loai, nn, cc), '#9fe07a'); } return true; }
    if (trong(p, NUT_TAY)) {
      if (!dung(loai)) { bao('Chưa dùng điểm nào'); return true; }
      if (performance.now() > chacT) { chacT = performance.now() + 3000; return true; }       // bấm 2 lần mới tẩy
      if (!tay(loai)) bao('Không đủ Amber'); chacT = 0; return true;
    }
    return true;
  }
  const move = () => dangMo, up = () => {}, wheel = () => dangMo;

  function ve(ctx, W, H) {
    if (!dangMo) return;
    const pl = window.GAME.pl;
    if (pl.hp + (pl.doiMat || 0) < hp0 - 0.01 || pl.hp <= 0) { dong(); return; }
    hp0 = pl.hp + (pl.doiMat || 0);
    const im = sanSang(anh['tt-khung']) ? anh['tt-khung'] : anh['trang-bi-khung'], fw = sanSang(im) ? im.width : FW, fh = sanSang(im) ? im.height : FH;
    K = Math.min((W - 12) / fw, (H - 12) / fh); X = (W - fw * K) / 2; Y = (H - fh * K) / 2;
    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(0, 0, W, H);
    if (sanSang(im)) ctx.drawImage(im, X, Y, fw * K, fh * K); else { ctx.fillStyle = '#2a1c14'; ctx.fillRect(X, Y, fw * K, fh * K); }
    ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    const co = c => Math.max(8, Math.round(c * K));
    const chu = (t, x, y, c, mau = '#f3ead2', rong = 330, canh = 'center') => {
      ctx.textAlign = canh; ctx.font = 'bold ' + co(c) + 'px sans-serif'; ctx.lineWidth = 3; ctx.strokeStyle = '#140a06';
      ctx.strokeText(t, X + x * K, Y + y * K, rong * K); ctx.fillStyle = mau; ctx.fillText(t, X + x * K, Y + y * K, rong * K);
    };
    const hinh = (img, x, y, w, h, a = 1) => { if (!sanSang(img)) return; ctx.globalAlpha = a; ctx.drawImage(img, X + x * K, Y + y * K, w * K, h * K); ctx.globalAlpha = 1; };
    const nut = (r, t, mau) => { hinh(anh['balo-nut'], r.x, r.y, r.w, r.h); chu(t, r.x + r.w / 2, r.y + r.h / 2 + 1, 32, mau, r.w * 0.72); };
    const doan = (t, x, y, c, mau, rong, dd) => {                          // chữ dài tự xuống dòng; trả về y tiếp theo
      ctx.font = 'bold ' + co(c) + 'px sans-serif'; let d = '';
      for (const tu of t.split(' ')) {
        if (d && ctx.measureText(d + ' ' + tu).width > rong * K) { chu(d, x, y, c, mau, rong + 10, 'left'); y += dd; ctx.font = 'bold ' + co(c) + 'px sans-serif'; d = tu; }
        else d = d ? d + ' ' + tu : tu;
      }
      chu(d, x, y, c, mau, rong + 10, 'left'); return y + dd;
    };

    chu('Thông Thạo', 687, 75, 44, '#ffe9a8', 360);
    // hàng tab 8 loại vũ khí
    LOAI.forEach(([k, ten], i) => {
      const r = TAB[i], sel = k === loai, tc = capThongThao(k), con = diemCon(k);
      hinh(anh[sel ? 'trang-bi-o-chon' : 'trang-bi-o-thuong'], r.x, r.y, r.w, r.h);
      hinh(nap('nut-atk-' + k), r.x + 8, r.y + 8, r.w - 16, r.h - 16, tc >= BAT_DAU ? 1 : 0.55);
      chu(k === 'boomerang' ? 'Boom ' + tc : ten + ' ' + tc, r.x + r.w / 2, r.y + r.h + 16, 20, sel ? '#ffe9a8' : '#c3b190', 88);
      if (con > 0) { hinh(anh['tt-diem'], r.x + r.w - 22, r.y - 10, 30, 30); chu(String(con), r.x + r.w - 7, r.y + 5, 18, '#ffffff', 36); }
    });
    // cây điểm
    const ds = dsNut(loai), chonN = ds.find(n => n.id === chonId) || ds[4];
    ds.forEach(n => {
      const s = kichCo(n), c = cap(loai, n.id), max = c >= toiDa(n.id), x = n.x - s / 2, y = n.y, dim = c === 0 ? 0.55 : 1;
      if (n.kieu === 'tk') {
        const khoa = khoaTk(loai);
        hinh(anh[max ? 'tt-tk-max' : khoa ? 'tt-tk-khoa' : 'tt-tk-mo'], x, y, s, s);
        hinh(nap(n.ico), x + s * 0.2, y + s * 0.2, s * 0.6, s * 0.6, khoa ? 0.35 : dim);
        if (khoa) hinh(anh['nut-o-khoa'], x + s * 0.19, y + s * 0.19, s * 0.62, s * 0.62);
      } else {
        hinh(anh[max ? 'tt-o-max' : n.id === chonId ? 'trang-bi-o-chon' : 'trang-bi-o-thuong'], x, y, s, s);
        hinh(nap(n.ico), x + 12, y + 12, s - 24, s - 24, dim);
      }
      if (n.id === chonId && (max || n.kieu === 'tk')) { ctx.strokeStyle = '#ffe9a8'; ctx.lineWidth = 4 * K; ctx.strokeRect(X + (x - 3) * K, Y + (y - 3) * K, (s + 6) * K, (s + 6) * K); }   // đang chọn (ô max / Tuyệt kỹ giữ khung riêng)
      const py = y + s + 4, mx = toiDa(n.id);
      for (let i = 0; i < mx; i++) hinh(anh[i < c ? 'tt-vien-day' : 'tt-vien-rong'], n.x - mx * 9.5 + i * 19, py, 18, 18);
      chu(tenHien(n), n.x, py + 32, 21, c ? '#ffe9a8' : '#c3b190', 170);
    });
    // tổng điểm (ngăn trái dưới)
    const tc = capThongThao(loai);
    nut(NUT_THU1, '+10 cấp', '#ff9ad9'); nut(NUT_THU2, '+20 Amber', '#ff9ad9'); nut(NUT_THU3, 'Vũ khí', '#ff9ad9'); nut(NUT_THU4, 'Max', '#ff9ad9');
    chu(TEN[loai] + ' · cấp ' + tc + '  ·  Amber ' + TIEN.vi.amber, 660, 690, 24, '#f3ead2', 320);
    chu(tc < BAT_DAU ? 'Cần cấp ' + BAT_DAU + ' để có điểm' : 'Điểm còn: ' + diemCon(loai) + ' / ' + tong(loai) + '  (dùng ' + dung(loai) + ')', 660, 735, 28, diemCon(loai) > 0 ? '#9fe07a' : '#c3b190', 320);
    // ngăn phải: chi tiết nút đang chọn
    const c = cap(loai, chonN.id), mx = toiDa(chonN.id), t = moTa(loai, chonN), ly = chan(loai, chonN.id);
    hinh(nap(chonN.ico), 1053, 236, 100, 100);
    chu(tenHien(chonN).replace(/^Nội tại: /, ''), 1103, 350, 32, '#ffffff', 360);
    chu(chonN.kieu === 'tk' ? (c ? 'Đã học' : 'Chưa học') : 'Cấp ' + c + ' / ' + mx, 1103, 384, 28, '#ffe9a8', 360);
    chu(t.vitri, 1103, 412, 20, '#c3b190', 372);
    let y = 438; y = doan(t.mo, 922, y, 20, '#f3ead2', 372, 25);
    if (t.nay) { y += 6; y = doan(t.nay, 922, y, 21, c ? '#9fe07a' : '#8d7d65', 372, 26); }
    if (t.ke) { y += 4; y = doan(t.ke, 922, y, 21, '#ffc24a', 372, 26); }
    nut(NUT_NANG, c >= mx ? 'Tối đa' : 'Nâng', ly ? '#8d7d65' : '#ffe9a8');
    const cho = performance.now() < chacT, gt = giaTay(loai);
    nut(NUT_TAY, cho ? 'Chắc chứ?' : gt ? 'Tẩy ' + gt + ' Amber' : 'Tẩy miễn phí', cho ? '#ff8a6a' : dung(loai) ? '#f3ead2' : '#8d7d65');
    if (performance.now() < ghiT) doan(ghiChu, 922, 168, 20, ghiMau, 372, 23);                    // thông báo nằm ở khoảng trống phía trên ngăn phải
    else if (ly && c < mx) doan(ly, 922, 168, 20, '#ff8a6a', 372, 23);
    ctx.restore();
  }

  window.THONGTHAO = { mo, dong, down, move, up, wheel, ve, dangMo: () => dangMo, cap, diemCon, tong, dung, chiSo, ver: () => ver };
})();
