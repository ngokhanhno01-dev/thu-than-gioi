/* THÚ VÙNG (nhánh the-gioi-mo) - xem THEM-THU.md.
   B0.1: khối hằng số + bảng loài.
   B0.2: danh sách thú sống, nạp ảnh lười theo loài, vẽ đứng yên (hàng chạy khung 1) đúng neo chân + bóng, xếp theo y qua `dyn` trong render(),
.
   B0.3: hành vi đi lại (đứng / lang thang quanh nhà / quay về phía người khi < 140 px / chạy về nhà khi bị xa nhà), không xuyên vật cản, hàng chạy theo quãng đường đi.
   B0.4: vùng đỏ báo hiệu (khóa vị trí) -> ra đòn (hàng đánh thường / hàng kỹ năng + hàng VFX cộng sáng) -> kiểm người còn trong vùng thì nháy đỏ + console.log('trúng'). KHÔNG trừ máu, KHÔNG đẩy lùi.
   B0.4b: tính cách dữ/hiền, đuổi theo + bỏ cuộc về nhà, tầm đánh theo từng đòn (cách 1), bị đánh thì chỉ con bị đánh đuổi (đã bỏ kéo đàn 10/12/2026).
          Đòn Đánh của người mới chỉ CHỌC GIẬN thú (chưa trừ máu: để B0.5).
   B0.4c: đòn có chuyển động (Slime nhảy đập tại chỗ người đứng, Nai lao theo dải, Cừu húc ngắn) + sprite theo pha chuẩn/ra/kết + co giãn/độ cao/VFX điểm đáp.
   B0.5: người đánh trúng thú (quạt HIT_R) -> trừ máu, nháy trắng, đẩy lùi nhẹ, số "-10" bay lên, thanh máu nhỏ trên đầu (tự ẩn sau vài giây).
         Thú đang về nhà (bỏ cuộc) thì KHÔNG nhận sát thương (hiện chữ "Miễn"), về tới nhà hồi đầy máu. Hết máu: chưa chết (B0.6), máu dừng ở 0.
   B0.6: hết máu -> nháy trắng, co + mờ dần + bụi, biến mất; sau THU_HOI_SINH_S hồi sinh ở chỗ cũ (chỗ gọi/đặt) đầy máu, hiện dần. Chết lúc đang báo hiệu thì hủy vùng đỏ.
         Hiệu năng: lưới không gian (ô LUOI px), chỉ cập nhật thú trong + quanh màn hình (NGU_M), thú xa "ngủ" (thú chết ở xa hồi sinh khi người quay lại gần),
         chỉ vẽ thú trong màn hình, ảnh loài nạp lười lúc con đầu tiên của loài đó lại gần màn hình (= vùng người đang ở + vùng kế bên), không cấp phát đối tượng mỗi khung.
   game.js chỉ có vài điểm móc: window.GAME (ctx, pl, cam, blocked...), THU.update(dt) trong loop, THU.dyn(...) trong render, nút `thu` + phím B. */
(function () {
  'use strict';

  // ---- HẰNG SỐ TEST CHUNG (chỉnh 1 chỗ, người dùng đã chốt 09/12/2026) ----
  const THU_HOI_SINH_S = 20;       // thú chết hồi sinh ở chỗ cũ sau 20 giây
  const BOSS_HOI_SINH_S = 900;     // boss hồi sinh ở tế đàn sau 15 phút (15/12/2026; trước đó 30 s chỉ để test)
  const BOSS_KICH_THEM = 640;      // 2b Rừng Rậm: khu vực tế đàn = bán kính sân + bấy nhiêu px (~10 ô); người vào khu thì boss hiện ra, ra khỏi khu thì boss thôi đuổi
  const BOSS_TRE_DUOI = 0.8;       // boss hiện ra rồi đứng im bấy nhiêu giây mới bắt đầu đuổi
  const BOSS_LUI = 110;            // boss đứng cách miệng hang bấy nhiêu px về phía Nam
  const BOSS_HIEN_S = 1.2;         // boss hiện dần (giây)
  const HIT_R = 70;                // bán kính vùng đánh hình quạt của người chơi (px thế giới)
  // Thời gian VÙNG ĐỎ báo hiệu trước đòn (giây): người chơi không bị gì trong lúc báo, chỉ kiểm vị trí lúc đòn ra
  const THU_BAO_HIEU_S = { danhThuong: 0.6, kyNang: 0.9, bossDanh: 1.0, bossKyNang: 1.4 };

  // ---- THAM SỐ B0.2 ----
  const BONG_RONG = 0.40;          // nửa bề rộng bóng dưới chân = cao thân * hệ số này (nhân thêm `bong` của loài)
  const BONG_ALPHA = 0.20;         // cùng độ đậm bóng với sinh vật đồng cỏ

  // ---- THAM SỐ B0.3 (hành vi đi lại; tốc độ + bước chân tính theo cỡ thú `cao` để thú nhỏ/lớn đều trông tự nhiên) ----
  const NHIN_VAO = 140;            // người lại gần hơn bấy nhiêu px: thú đứng yên, quay mặt về phía người
  const NHIN_RA = 175;             // người đi xa hơn bấy nhiêu px mới thôi nhìn (trễ để khỏi nhấp nháy)
  const R_LANG = 70;               // lang thang trong bán kính này quanh điểm nhà (px)
  const R_XA = 110;                // xa nhà hơn mức này (mà người không ở gần) thì chạy về nhà
  const NGHI_S = [1.5, 4.5];       // đứng nghỉ giữa 2 lần đi (giây, ngẫu nhiên trong khoảng)
  const V_DI = 0.40;               // tốc độ lang thang = cao * hệ số này (px/s)
  const V_CHAY = 1.00;             // tốc độ chạy về nhà = cao * hệ số này (px/s)
  const BUOC = 0.09;               // quãng đường mỗi khung hình hàng chạy = cao * hệ số này (px)
  const KHUNG_CHAY = 6;            // số khung hàng chạy
  const DUNG_FPS = 8;              // khi dừng giữa bước: chạy nốt về khung đứng (khung 1) với tốc độ này, khỏi bị đơ giữa bước

  // ---- THAM SỐ B0.4 (đòn + vùng đỏ báo hiệu) ----
  const NHIP_DANH = 3.4;           // ~3,4 giây một đòn thường (10/12/2026 tăng từ 2,0: thú dày quá, người yếu không có cửa ra đòn; chỉnh khi test) TÍNH CẢ báo hiệu + ra đòn (thời gian chờ = NHIP_DANH - báo hiệu - ra đòn), cộng ngẫu nhiên 0-0,4 s
  const DANH_GIAY = 0.5;           // thời gian chạy hết 6 khung hàng đánh thường (giây)
  const KN_GIAY = 0.7;             // thời gian chạy hết 6 khung hàng kỹ năng + VFX (giây)
  const PL_R = 8;                  // bán kính chân người chơi khi kiểm "đứng trong vùng" (px)
  const VUNG_FLASH_S = 0.25;       // vùng đỏ loé sáng rồi tắt khi đòn ra (giây)
  // ---- THAM SỐ B0.4c (đòn có chuyển động + sprite theo pha; số đề xuất, chỉnh khi test) ----
  const BAY_PHA = 0.6;             // kn.vfxBay: phần đầu của pha ra đòn dành cho đạn BAY dọc dải, phần còn lại là nổ ở đầu xa (tỉ lệ)
  const KET_PHA = 0.25;            // pha KẾT (khung hồi, thú "hở sườn" cho người phản công) sau khi ra đòn (giây)
  const NHAY_TY_LE = 0.7;          // nhảy: phần đầu của thời gian ra đòn là BAY; hết phần này thì chạm đất, đập, kiểm trúng
  const NGAM_TY_LE = 0.7;          // độn thổ (`dong: 'ngam'`): phần đầu của thời gian ra đòn là LƯỚT NGẦM tới tâm vòng đỏ (miễn sát thương); hết phần này thì trồi lên, nổ, kiểm trúng
  const NHAY_CAO = 1.1;            // đỉnh cung nhảy = cao thân x hệ số
  const VFX_DAP_S = 0.4;           // VFX tung tóe ở điểm đáp (giây)
  const THAN_LAO = 0.3;            // bán kính thân khi lao (x cao) để dò trúng theo đường lao
  // ---- CÂY CON BẮN (kỹ năng Gieo Mầm của Cây Ăn Thịt): mượn bong bóng độc trong sheet Slime Độc ----
  const VET_N = 6;                 // số cụm dung nham rải dọc vệt lướt (kn.vetNham)
  const CAY_CHO = 1.4;             // mọc xong mới bắn (giây)
  const CAY_NHIP = 0.9;            // cứ bấy nhiêu giây một cây con (lần lượt) bắn 1 bong bóng; dày hơn thì người bị khựng liên tục
  const CAY_BAY = 0.7;             // bong bóng bay (giây) = thời gian báo hiệu: vòng đỏ khóa chỗ người lúc bắn, đi ra là né
  const CAY_NO = 0.25;             // vũng nổ ở điểm rơi (giây)
  const CAY_TAM = 260;             // tầm bắn tính từ bụi cây con (px)
  const CAY_R = 18;                // bán kính vòng nổ (px)
  const CAY_DAU = [[42, 152], [78, 91], [161, 66], [190, 120], [260, 152]];   // đầu 5 cây con trong khung VFX cuối (px sheet hoaanthit)
  const BONG_DOC = [697, 979, 67, 62];                                        // 1 bong bóng trong sheet slimedoc (hàng VFX, khung 3)

  // ---- THAM SỐ B0.4b (đuổi theo; số đề xuất, chỉnh khi test) ----
  const V_DUOI = 0.87;             // tốc độ đuổi = tốc người đi bộ * hệ số này (người chạy thoát được)
  const R_DAN = 320;               // phạm vi đàn tính từ NHÀ của thú: người ra khỏi thì thú bỏ cuộc về nhà (px)
  const TAM_DU = 6;                // bắt đầu đòn khi người cách <= tầm đòn + bấy nhiêu px (phải < PL_R để đứng yên thì chắc chắn trúng)
  const KET_S = 2.0;               // đang đuổi mà kẹt vật cản lâu hơn mức này thì bỏ cuộc (giây)
  const DAU_S = 0.8;               // dấu "!" trên đầu khi thú bắt đầu đuổi (giây)
  const NGUOI_NUA_GOC = Math.PI / 3;  // nửa góc quạt đòn Đánh của người chơi

  // ---- THAM SỐ B0.5 (người đánh thú; số đề xuất, chỉnh khi test) ----
  const NHAY_TRANG_S = 0.14;       // nháy trắng khi trúng đòn (giây)
  const DAY_LUI = 16;              // đẩy lùi nhẹ (px), không đẩy khi thú đang lao/nhảy
  const DAY_LUI_S = 0.12;          // thời gian đẩy lùi (giây)
  const SO_BAY_S = 0.8;            // số "-10" bay lên rồi mờ (giây)
  const THANH_MAU_S = 3.0;         // thanh máu trên đầu hiện bấy nhiêu giây sau lần trúng cuối
  const SO_MAX = 24;               // số chữ bay tối đa cùng lúc (mảng tạo sẵn, không cấp phát mỗi khung)

  // ---- THAM SỐ B0.6 (chết, hồi sinh, hiệu năng) ----
  const CHET_S = 0.6;              // hoạt ảnh chết: co + mờ dần (giây)
  const HIEN_S = 0.5;              // hồi sinh: hiện dần (giây)
  const LUOI = 256;                // cạnh ô lưới không gian (px thế giới)
  const NGU_M = 500;               // thú cách mép màn hình quá bấy nhiêu px thì "ngủ" (không cập nhật)

  // ---- CHỈ SỐ (THEM-CHI-SO.md, 12/12/2026): cả 6 vùng + boss ----
  const CS_CAP = { 'dong-co': [1, 15], 'rung-ram': [16, 30], 'dam-lay': [31, 45], 'sa-mac': [46, 62], 'nui-tuyet': [63, 80], 'nui-lua': [81, 100] };
  const CS_CAP_LOAI = { slime: [1, 5], cuubong: [6, 10], naisungxanh: [11, 15],
    heorung: [16, 19], soixam: [20, 23], raptor: [24, 26], baoden: [27, 29],
    slimedoc: [31, 33], ruada: [34, 36], cockhonglo: [37, 39], chuongchuong: [40, 42], hoaanthit: [43, 44],
    slimecat: [46, 48], lacda: [49, 51], bocap: [52, 54], thanlan: [55, 57], ranhomang: [58, 59], dadieu: [60, 61],
    slimephale: [63, 65], voimamut: [66, 68], tinhlinhtuyet: [69, 71], tuanloc: [72, 73], cutuyet: [74, 75], caotuyet: [76, 77], soituyet: [78, 79],
    slimedungnham: [81, 83], tegiac: [84, 86], khunglongbasung: [87, 89], kynhong: [90, 91], doilua: [92, 93], chosan: [94, 95], chienma: [96, 97], thanglanbay: [98, 99] };   // Đồng Cỏ chia theo nhà (13/12/2026, người dùng duyệt): Slime yếu 1-5, Cừu thường 6-10, Nai mạnh 11-15; Đồng Cỏ KHÔNG có boss. Rừng Rậm (13/12/2026, duyệt): Heo 16-19, Sói 20-23, Raptor 24-26, Báo Đen 27-29; boss cấp 30. Đầm Lầy (13/12/2026, duyệt): Slime Độc 31-33, Rùa 34-36, Cóc 37-39, Chuồn Chuồn 40-42, Cây Ăn Thịt 43-44; boss cấp 45. Sa Mạc (13/12/2026, duyệt): Slime Cát 46-48, Lạc Đà 49-51, Bọ Cạp 52-54, Thằn Lằn 55-57, Rắn Hổ Mang 58-59, Đà Điểu 60-61; boss cấp 62. Núi Tuyết (13/12/2026, duyệt): Slime Pha Lê 63-65, Voi 66-68, Tinh Linh 69-71, Tuần Lộc 72-73, Cú 74-75, Cáo 76-77, Sói 78-79; boss cấp 80. Núi Lửa (13/12/2026, duyệt): Slime Dung Nham 81-83, Tê Giác 84-86, Ba Sừng 87-89, Kỳ Nhông 90-91, Dơi Lửa 92-93, Chó Săn 94-95, Chiến Mã 96-97, Đại Bàng 98-99; boss cấp 100. Loài không khai ở đây dùng khoảng cấp của vùng (CS_CAP)   // thú thường: cấp ngẫu nhiên; boss: cấp cao nhất vùng
  const CS_KIEU = {                                // hệ số theo kiểu: máu, công, thủ, tốc (tốc đi + tốc đánh)
    canBang: { mau: 1, cong: 1, thu: 1 }, trau: { mau: 1.4, cong: 0.8, thu: 1.3 }, satThu: { mau: 0.75, cong: 1.35, thu: 0.8 },
    tamXa: { mau: 0.8, cong: 1.15, thu: 0.8 }, hoTro: { mau: 0.9, cong: 0.85, thu: 1 }, tocDo: { mau: 1, cong: 1, thu: 1, toc: 1.3 },
    satThuToc: { mau: 0.75, cong: 1.35, thu: 0.8, toc: 1.3 },   // sát thủ nhanh (Báo Đen)
  };
  const CS_RIENG = {                               // loài có kiểu riêng; loài khác suy từ `loai` (xa -> tầm xa, hotro -> hỗ trợ, còn lại cân bằng)
    slime: 'satThu', cuubong: 'trau', naisungxanh: 'tocDo',     // Đồng Cỏ (người dùng chốt: công / thủ / tốc độ)
    heorung: 'trau', soixam: 'tocDo',                           // Rừng Rậm (13/12/2026, người dùng duyệt): Heo thủ, Sói tốc độ, Raptor công, Báo Đen công + tốc độ
    'boss-gaucodai': 'trau', 'boss-horankiem': 'satThu', 'boss-mangxa': 'tocDo', 'boss-tinhlinhcothu': 'hoTro',   // boss Rừng Rậm: Gấu thủ, Hổ công, Mãng Xà tốc độ, Tinh Linh hỗ trợ
    slimedoc: 'satThu', cockhonglo: 'tocDo', chuongchuong: 'tamXa', hoaanthit: 'hoTro',   // Đầm Lầy (13/12/2026, duyệt): Slime Độc công, Rùa thủ (ruada ở dưới), Cóc tốc độ, Chuồn Chuồn tầm xa, Cây Ăn Thịt hỗ trợ
    'boss-casau': 'satThu', 'boss-retdoc': 'tamXa', 'boss-vuanam': 'hoTro', 'boss-hydra': 'trau',   // boss Đầm Lầy: Cá Sấu công, Rết tầm xa, Vua Nấm hỗ trợ, Hydra thủ
    slimecat: 'satThu', bocap: 'tamXa', thanlan: 'satThuToc', ranhomang: 'satThu', dadieu: 'tocDo',   // Sa Mạc (13/12/2026, duyệt): Slime Cát công, Lạc Đà thủ (lacda ở dưới), Bọ Cạp tầm xa, Thằn Lằn công + tốc độ, Rắn công, Đà Điểu tốc độ
    'boss-giuncat': 'tamXa', 'boss-nhansu': 'trau', 'boss-bohung': 'satThu', 'boss-daibang': 'tocDo',   // boss Sa Mạc: Giun tầm xa, Nhân Sư thủ, Bọ Hung công, Chim Ưng tốc độ
    slimephale: 'satThu', voimamut: 'trau', tinhlinhtuyet: 'hoTro', tuanloc: 'tocDo', cutuyet: 'tamXa', caotuyet: 'satThu', soituyet: 'satThuToc',   // Núi Tuyết (13/12/2026, duyệt): Slime công, Voi thủ, Tinh Linh hỗ trợ, Tuần Lộc tốc độ, Cú tầm xa, Cáo công, Sói công + tốc độ
    'boss-rongbang': 'tamXa', 'boss-gautuyet': 'trau', 'boss-yeti': 'satThu', 'boss-phuonghoang': 'hoTro',   // boss Núi Tuyết: Rồng tầm xa, Gấu thủ, Yeti công, Phượng Hoàng hỗ trợ
    slimedungnham: 'satThu', khunglongbasung: 'satThu', kynhong: 'tamXa', doilua: 'tocDo', chosan: 'satThu', chienma: 'satThuToc', thanglanbay: 'tocDo',   // Núi Lửa (13/12/2026, duyệt): Slime công, Tê Giác thủ (tegiac ở dưới), Ba Sừng công, Kỳ Nhông tầm xa, Dơi tốc độ, Chó Săn công, Chiến Mã công + tốc độ, Đại Bàng tốc độ
    'boss-hoalong': 'tamXa', 'boss-golem': 'trau', 'boss-trex': 'satThu', 'boss-tinhlinhhoaphuong': 'hoTro',   // boss Núi Lửa: Hỏa Long tầm xa, Golem thủ, T-Rex công, Hỏa Phượng hỗ trợ
    raptor: 'satThu', baoden: 'satThuToc', ruada: 'trau', lacda: 'trau', tegiac: 'trau',
  };
  const CS_BOSS = { mau: 15, cong: 1.6, thu: 1.3 };   // boss nhân thêm
  const DON_CHUAN = 10;            // `dame` của vũ khí là hệ số: 10 = một đòn đánh bằng đúng công người chơi (GAME.pl.cong)
  const DAT_HE = 0.2;              // đất lửa / độc: mỗi giây đứng trong chịu 20% một đòn thường của con tạo ra nó
  const DUOI_TOC_MAX = 0.97;       // thú nhanh đuổi vẫn chậm hơn người đi bộ một chút
  // ---- THÚ TINH ANH, BƯỚC 4 (THIET_KE_NGAY_DEM.md mục 4): mở đủ 6 vùng. Hệ số so với thú thường cùng loài. ----
  const TA_HE = { mau: 4, cong: 1.5, thu: 1.3, toc: 1.1, to: 1.25 };
  const TA_TI_LE = 0.4;            // mỗi đàn 40% có 1 con tinh anh mỗi đêm
  const TA_VUNG = { 'dong-co': '#3fe6b4', 'rung-ram': '#6fe03a', 'dam-lay': '#b86bff', 'sa-mac': '#ffa526', 'nui-tuyet': '#8fe4ff', 'nui-lua': '#ff4a32' };   // màu hào quang theo vùng: xanh ngọc, lục, tím, vàng cam, xanh băng, đỏ
  const TA_TAN_S = 5, TA_CHO_S = 15;          // bình minh: tan thành khói trong 5 s; đang đánh dở thì chờ thêm tối đa 15 s
  // ---- BƯỚC 5 (THIET_KE_NGAY_DEM.md mục 4, "Kỹ năng"): số đề xuất, chỉnh 1 chỗ khi test ----
  const TA_CD_GIAM = 0.25;         // mọi tinh anh: CD kỹ năng giảm 25%
  const TA_BAO_THEM = 0.3;         // tầm gần: báo hiệu nhịp đầu của kỹ năng lâu thêm 0,3 s (dễ né)
  const TA_DAY_PX = 90, TA_DAY_S = 0.2;   // tầm gần: kỹ năng trúng người thì đẩy lùi bấy nhiêu px trong bấy nhiêu giây
  const TA_DOT_BAO = 0.55;         // tầm xa: đợt bắn thứ 2 báo hiệu ngắn hơn (liền mạch), vẫn khóa lại hướng người
  const TA_HOI_S = 10, TA_HOI_PCT = 0.10;   // hỗ trợ: mỗi 10 s (tính lúc đang giao tranh) hồi 10% máu tối đa cho cả đàn
  const TA_HU_CONG = 1.2, TA_HU_S = 20;     // hú gọi: bị đánh thì cả đàn thức + được +20% công trong 20 s (làm mới mỗi lần bị đánh)
  function knTA(L) {               // bản kỹ năng của tinh anh theo vai trò (tầm gần / tầm xa / hỗ trợ), không đụng bản gốc của loài
    if (!L.kn) return L.kn;
    const k = Object.assign({}, L.kn, { lienM: null });
    const cd = k.cdThat || k.cd; if (cd) { k.cdThat = Math.round(cd * (1 - TA_CD_GIAM) * 10) / 10; k.cd = k.cdThat; }
    if (L.loai === 'gan' && k.h) {           // đẩy lùi (taDay, áp ở danhTrung) + báo hiệu nhịp đầu lâu hơn 0,3 s
      const T0 = k.T || THU_BAO_HIEU_S.kyNang;
      if (k.lien) k.lien = k.lien.map((o, i) => i === 0 ? Object.assign({}, o, { T: Math.round(((o.T || T0) + TA_BAO_THEM) * 100) / 100 }) : o);
      else k.T = Math.round((T0 + TA_BAO_THEM) * 100) / 100;
      k.taDay = TA_DAY_PX;
    } else if (L.loai === 'xa' && k.h) {     // bắn 2 đợt: lặp lại cả chuỗi nhịp, đợt 2 khóa lại hướng người; mỗi đợt đủ sát thương của kỹ năng gốc
      const base = k.lien || [{}];
      k.lien = base.concat(base.map((o, i) => i === 0 ? Object.assign({}, o, { T: o.T || TA_DOT_BAO }) : o));
      if (!k.moiNhip) k.tiLe = (k.tiLe || 0) * 2;
    }
    return k;
  }
  const LOAI_TA = {};
  function loaiTA(id) {            // bản "thủ lĩnh" của loài: cùng ảnh, to 1,25x, hung dữ, tên vàng
    const L = LOAI[id];
    return LOAI_TA[id] || (LOAI_TA[id] = Object.assign({}, L, { cao: L.cao * TA_HE.to, ten: 'Tinh Anh · ' + L.ten, tinh: 'du', ta: true, mauTa: TA_VUNG[L.vung], mauTen: '#ffd54a', kn: knTA(L) }));
  }
  // ---- THỦ LĨNH (16/12/2026, THIET-KE-ITEM-ROI.md bước 3): bậc trên tinh anh, dưới boss. HIẾM, vài con mỗi vùng, có cả NGÀY lẫn ĐÊM, không ngủ, chết thì hồi sinh lâu. Số ĐỀ XUẤT, chỉnh 1 chỗ khi test. ----
  // Dùng lại toàn bộ hành vi tinh anh (b.ta = { h, tl: true }): hú gọi cả đàn, đẩy lùi, hồi máu đàn (hỗ trợ), hào quang, không vào quảng trường. Khác: chỉ số, CD, tên, KHÔNG tan lúc bình minh, hồi sinh theo giờ thật.
  const TL_HE = { mau: 8, cong: 2, thu: 1.6, toc: 1.15, to: 1.5 };
  const TL_CD_THEM = 0.2;          // CD kỹ năng giảm thêm 20% (tổng với tinh anh ~40%): chiêu ra dồn hơn, đau hơn. CHƯA có chiêu riêng (còn chờ thiết kế)
  const TL_SO_DAN = { 'dong-co': 1, 'rung-ram': 2, 'dam-lay': 2, 'sa-mac': 2, 'nui-tuyet': 2, 'nui-lua': 2 };   // số đàn có thủ lĩnh mỗi vùng (chọn cố định theo id đàn)
  const TL_HOI_MS = 12 * 60 * 1000;   // chết thì 12 phút (giờ thật) sau mới hồi sinh; lưu localStorage nên tải lại trang không sống lại
  const TL_MAU_TEN = '#ff5fd2';
  function knTL(L) {
    const k = knTA(L); if (!k) return k;
    const cd = k.cdThat || k.cd; if (cd) { k.cdThat = Math.round(cd * (1 - TL_CD_THEM) * 10) / 10; k.cd = k.cdThat; }
    return k;
  }
  const LOAI_TL = {};
  function loaiTL(id) {            // bản thủ lĩnh của loài: cùng ảnh, to 1,5x, tên hồng
    const L = LOAI[id];
    return LOAI_TL[id] || (LOAI_TL[id] = Object.assign({}, L, { cao: L.cao * TL_HE.to, ten: 'Thủ Lĩnh · ' + L.ten, tinh: 'du', ta: true, tl: true, mauTa: TA_VUNG[L.vung], mauTen: TL_MAU_TEN, kn: knTL(L) }));
  }
  function ganChiSo(b) {           // tung cấp + tính máu / công / thủ; gọi lúc spawn và mỗi lần hồi sinh
    const L = b.L, cap = CS_CAP_LOAI[b.id] || CS_CAP[L.vung], he = CS_KIEU[CS_RIENG[b.id] || (/xa$/i.test(L.loai) ? 'tamXa' : L.loai === 'hotro' ? 'hoTro' : 'canBang')];
    const k = L.boss ? CS_BOSS : CS_KIEU.canBang;
    b.lv = L.boss ? cap[1] : cap[0] + Math.floor((b.ta ? b.ta.h : Math.random()) * (cap[1] - cap[0] + 1));
    b.hp = b.hpMax = Math.round(1000 * Math.pow(1.08, b.lv - 1) * he.mau * k.mau);
    b.cong = Math.round(100 * Math.pow(1.07, b.lv - 1) * he.cong * k.cong);
    b.thu = Math.round(40 * Math.pow(1.07, b.lv - 1) * he.thu * k.thu);
    b.toc = he.toc || 1;
    if (b.ta) { const H = b.ta.tl ? TL_HE : TA_HE; b.hp = b.hpMax = b.hpMax * H.mau; b.cong = Math.round(b.cong * H.cong); b.thu = Math.round(b.thu * H.thu); b.toc *= H.toc; }
  }
  function satThuong(b, dame) {    // sát thương thú thực nhận = Công^2 / (Công + Thủ), giữ tỉ lệ giữa các đòn
    const c = (G().pl.cong + (G().pl.congVk || 0)) * (G().pl.tlK || 1) * (window.MONAN ? MONAN.heSatThuong() : 1); return Math.max(1, Math.round(dame / DON_CHUAN * c * c / (c + b.thu * (b.thuGiamHet > tNow ? 1 - 0.2 * heCN(b) : 1) * (1 - Math.min(0.6, (G().pl.cuoiXg || 0) + xgThem + (b.hpMax ? xgThuong(b) : 0)))) * (b.ktDauHet > tNow ? 1 + 0.15 * heCN(b) : 1) * (b.sanHet > tNow ? 1 + 0.2 * heCN(b) : 1) * (b.choangHet > tNow && G().buaNut ? 1 + (G().buaNut() - 1) * heCN(b) : 1) * heChenhCapDanh(b.lv - G().pl.lv)));   // xuyên giáp (buff thú cưỡi): bỏ qua x% Thủ của thú
  }
  // ---- PHẠT CHÊNH CẤP (12/12/2026): chênh = cấp thú - cấp người. Thú cao cấp hơn thì mình đánh yếu đi mạnh, thú đánh mình đau hơn; thú thấp cấp hơn thì ngược lại (có trần/sàn). ----
  function heChenhCapDanh(ch) { return ch > 0 ? Math.max(0.02, Math.pow(0.8, ch)) : Math.min(1.5, Math.pow(1.05, -ch)); }     // người gây: 0,8^chênh (sàn 2%); thú thấp cấp: +5% mỗi cấp (trần x1,5)
  function heChenhCapNhan(ch) { return ch > 0 ? Math.min(4, Math.pow(1.15, ch)) : Math.max(0.3, Math.pow(0.9, -ch)); }         // người nhận: 1,15^chênh (trần x4); thú thấp cấp: -10% mỗi cấp (sàn x0,3)
  function tiLeDon(b) {            // % công của đòn đang ra. Đòn nhiều nhịp (`lien`) chia đều, trừ kỹ năng ghi rõ sát thương mỗi nhịp (`moiNhip`)
    const L = b.L, kn = b.kind === 'kn';
    if (b.cur && b.cur.laXa) return b.cur.tiLe;
    const don = kn ? L.kn : donCua(L, b.kind), tl = kn ? (L.kn.tiLe || 0) : 1;
    return don && don.lien && !don.moiNhip ? tl / don.lien.length : tl;
  }
  function satThuongNguoi(b, tl) {      // sát thương người chơi thực nhận = Công^2 / (Công + Thủ người chơi) x tỉ lệ đòn, +-10%
    return tl > 0 ? Math.max(1, Math.round(b.cong * b.cong / (b.cong + G().pl.thu * (G().pl.tlK || 1) * (window.MONAN ? MONAN.heThu() : 1) * (G().pl.khThuT > 0 ? 1 + G().pl.khThuK : 1)) * tl * (b.huT > 0 ? TA_HU_CONG : 1) * (window.MONAN ? MONAN.heNhanST() : 1) * rnd(0.9, 1.1) * heChenhCapNhan(b.lv - G().pl.lv))) : 0;
  }
  function gon(n) {                // 950, 12,5K, 3,2M
    const f = (v, k) => String(Math.round(v * 10) / 10).replace('.', ',') + k;
    return n >= 1e6 ? f(n / 1e6, 'M') : n >= 1000 ? f(n / 1000, 'K') : String(n);
  }

  // ---- BẢNG LOÀI ----
  // Ảnh nhẹ do `python3 tools/xu_ly_thu.py` tạo ra (atlas WebP + JSON khung/neo chân), ảnh gốc ở assets/thu-vung/ KHÔNG nạp.
  // Các hàng trong JSON: chay / danh (đánh thường) / kynang (dùng kỹ năng) / vfx (VFX kỹ năng, vẽ ở vị trí thú).
  // cao: chiều cao thân lúc đứng (px thế giới, người chơi cao khoảng 60-70 px). bong: hệ số bề rộng bóng. CỠ LÀ SỐ TẠM để test, chỉnh 1 chỗ ở đây.
  // Hình vùng đỏ theo ĐỘNG TÁC trong ảnh (người dùng yêu cầu 10/12/2026, không làm giống nhau): quạt = hất/vung gần; dải thẳng = húc/lao/bắn; tròn = dẫm/đập/nổ quanh thân.
  // kn.vfxCuoi = true: hàng VFX vẽ ở ĐẦU XA của dải (bong bóng rơi/nổ tại điểm trúng) thay vì ở chỗ thú.
  // tinh: 'du' = thấy người là đuổi + đánh; 'hien' = chỉ đuổi khi bị đánh .
  // danh = đòn đánh thường: h 'quat' (hình quạt trước thú), r = bán kính (x cao), g = nửa góc (độ).
  // B0.4c: dong = 'lao' (thân chạy theo dải đỏ, cắt ngắn nếu đụng vật cản) | 'nhay' (bay theo cung, đập đúng tâm vòng đỏ khóa tại chỗ người đứng; `tam` x cao = tầm nhảy; vfxDap = các khung hàng VFX vẽ ở điểm đáp).
  //   pha = { chuan: [...], ra: [...], ket: [...] } chỉ số khung trong hàng đánh thường / kỹ năng: CHUẨN (lấy đà, đúng thời gian báo hiệu) -> RA (đòn, kèm chuyển động) -> KẾT (hồi). Không khai báo pha thì chạy tuần tự hết hàng như cũ.
  // kn = kỹ năng: h 'dai' (dải thẳng từ thú, len/w x cao) | 'tron' (vòng quanh thân, r x cao) | 'tronNguoi' (vòng tại điểm người đứng lúc BẮT ĐẦU báo, r x cao) | null (hỗ trợ: không có vùng đỏ, chỉ phát hình + VFX).
  //     cdThat = CD kỹ năng theo THIET_KE_THU.md.
  //     moTa / tiLe / hieu = kỹ năng theo THIET_KE_THU.md: tiLe = % sát thương, hieu = hiệu ứng phụ. CHỈ LÀ DỮ LIỆU, chưa áp (chưa có máu người chơi, chưa có giảm sát thương / giảm tốc đánh / đẩy người).
  // KỸ NĂNG LÀM LẠI 10/12/2026 (xem THEM-THU.md mục "LÀM LẠI KỸ NĂNG THÚ"): thú cưỡi đã tách khỏi thú, sau này thú là THÚ CƯNG đi theo người. Mỗi loài có `vai` (vai trò), `danhPhu` (đòn thường khi đánh phụ chủ),
  //   kn = kỹ năng ở chế độ HOANG (tác động lên chính nó hoặc đánh người; hình + vùng đỏ + pha như đang chạy), kn.cung = cùng kỹ năng ở chế độ CƯNG (muc: 'chu' = buff người chơi | 'dich' = đánh/debuff kẻ địch). Chỉ là DỮ LIỆU, chưa áp, cơ chế thú cưng chưa làm.
  // BẢNG BẬC 6 VÙNG (người dùng nhắc 10/12/2026: thấp -> cao, kỹ năng + CD phải tăng dần cho hợp lý). `bac` = số vùng (1 Đồng Cỏ ... 6 Núi Lửa). Khoảng đề xuất cho thú THƯỜNG (tiLe = % sát thương, buff/debuff = hieu, cdThat = CD thật giây):
  //   bậc 1 Đồng Cỏ : tiLe 0,5-0,8 | buff/debuff 10-20% (choáng tối đa 1s) | thời lượng 3-5s | cdThat 16-22
  //   bậc 2 Rừng Rậm : tiLe 0,6-0,9 | 15-25% (choáng 1,5s)                  | 4-6s           | cdThat 12-18
  //   bậc 3 Đầm Lầy  : tiLe 0,7-1,0 | 20-25% (choáng 1,5s)                  | 5-6s           | cdThat 11-17
  //   bậc 4 Sa Mạc   : tiLe 0,8-1,1 | 20-30% (choáng 2s)                    | 5-7s           | cdThat 10-16
  //   bậc 5 Núi Tuyết: tiLe 0,9-1,2 | 25-30% (choáng 2s, đóng băng 1,5s)    | 6-7s           | cdThat 9-15
  //   bậc 6 Núi Lửa  : tiLe 1,0-1,4 | 25-35% (choáng 2,5s)                  | 6-8s           | cdThat 8-14
  //   Trong khoảng của bậc: hỗ trợ/buff = CD dài nhất (buff chủ), sát thủ = CD ngắn nhất, khống chế = giữa. BOSS: tiLe ~1,5 x thú thường cùng bậc, CD 20-30s (giảm dần theo bậc), khống chế dài hơn 1 nấc. Kỹ năng cưng (cung) bằng hoặc yếu hơn hoang ~10% vì thú cưng tung thường xuyên.
  // BOSS (1b Rừng Rậm, 10/12/2026): boss: true; `danh` = đòn 1 (hàng ảnh danh), `danh2` = đòn 2/nặng (hàng danhnang), `kn` = kỹ năng (hàng kynang + vfx). Cỡ `cao` RẤT TO (người ~60-70, thú thường 74-100). Báo hiệu boss 1,0 s / kỹ năng 1,4 s (THU_BAO_HIEU_S). Boss không cưỡi, không làm thú cưng nên chỉ có kỹ năng HOANG (không có kn.cung). Chưa đặt ở tế đàn (việc của 2b).
  // loai: 'gan' = [CÔNG TẦM GẦN] | 'xa' = [CÔNG TẦM XA] | 'hotro' = [HỖ TRỢ] (boss: 'bossGan' | 'bossXa'). tenAnh = tên gốc tiếng Anh trong thiết kế.
  // ĐỒNG CỎ - KHAI BÁO CHÍNH THỨC (bước 1b, 10/12/2026): tên, phân loại, kỹ năng, CD đúng THIET_KE_THU.md; cỡ / tầm / pha giữ như đã chạy thử ở B0 (người dùng duyệt).
  const LOAI = {
    naisungxanh: { bac: 1, ten: 'Nai Sừng Xanh', tenAnh: 'Meadow Stag', loai: 'gan', tinh: 'hien', vung: 'dong-co', cao: 100, bong: 1.0, hat: 40, vai: 'Đột kích + làm chậm (DEBUFF)', danhPhu: 'Hất sừng kẻ địch gần chủ, đứng cạnh chủ đánh phụ (sát thương tính theo chỉ số thú, chưa làm)',
      anh: 'assets/thu-game/dong-co/naisungxanh.webp', meta: 'assets/thu-game/dong-co/naisungxanh.json',
      // 11/12/2026 nâng cấp: đòn thường = HẤT SỪNG 2 NHỊP (nhịp 2 vung ngược, báo ngắn 0,4s, quạt rộng hơn), lá xanh bay theo đường hất. Kỹ năng = LAO 3 LẦN liên tiếp (mỗi lần báo lại, khóa lại hướng người, để vệt lá rơi dọc đường) rồi dừng, sừng sáng, BẮN 3 TIA GIÓ LÁ xòe quạt.
      danh: { h: 'quat', r: 0.95, g: 55, pha: { chuan: [0, 1, 2], ra: [3, 4], ket: [5] }, hat: { kieu: 'la', n: 9, mode: 'quat' },
        lien: [{}, { T: 0.4, r: 1.05, g: 62, pha: { chuan: [2], ra: [3, 4], ket: [5] }, hat: { kieu: 'la', n: 11, mode: 'quat' } }] },
      kn: { ten: 'Húc Sừng Đồng Cỏ', moiNhip: true, h: 'dai', len: 2.0, w: 0.55, dong: 'lao', laLa: true, pha: { chuan: [0, 1], ra: [2, 3, 4], ket: [5] }, cdThat: 18,
        lien: [{}, { T: 0.5 }, { T: 0.5, len: 2.2 },
          { T: 0.65, len: 2.8, w: 0.4, tia: 3, goc: 32, dong: null, laLa: false, pha: { chuan: [0, 1], ra: [1], ket: [5] }, vfxBay: { s0: 2, k: 2, xoay: true }, vfxK: 0.55, vfxThuong: true, hat: { kieu: 'la', n: 21, mode: 'tia' } }],
        moTa: 'HOANG: lao húc người 3 lần liên tiếp (vệt lá) rồi bắn 3 tia gió lá xòe quạt; mỗi nhịp 80% sát thương + đẩy lùi nhẹ', tiLe: 0.8, hieu: { dayLui: true },
        cung: { muc: 'dich', moTa: 'CƯNG: lao húc kẻ địch gần chủ nhất, 80% sát thương + đẩy lùi nhẹ + DEBUFF làm chậm 20% tốc chạy kẻ địch 3s', tiLe: 0.8, hieu: { dayLui: true, lamCham: 0.2, giay: 3 } } } },
    cuubong:     { bac: 1, ten: 'Cừu Bông Khổng Lồ', tenAnh: 'Fluffy Giant Sheep', loai: 'hotro', tinh: 'hien', vung: 'dong-co', cao: 72,  bong: 1.0, hat: 40, vai: 'Hỗ trợ phòng thủ (BUFF)', danhPhu: 'Húc nhẹ kẻ địch đang tấn công chủ, đánh phụ yếu, ưu tiên đứng sát chủ',
      anh: 'assets/thu-game/dong-co/cuubong.webp',     meta: 'assets/thu-game/dong-co/cuubong.json',
      // 11/12/2026 nâng cấp: đòn thường = húc xong NẢY LÙI ra sau (bật nhẹ, hở sườn cho người phản công). Kỹ năng = 2 GIAI ĐOẠN: (1) BUFF lông phồng lên 5s (không vùng đỏ, vòm lông sáng) -> (2) XẢ BÔNG: vòng đỏ quanh thân báo 1s rồi bông nổ tung mọi hướng (kn.xa, người chơi phải lùi ra khỏi vòng).
      danh: { h: 'dai', len: 1.2, w: 0.85, dong: 'lao', nay: 0.75, ketGiay: 0.4, pha: { chuan: [0, 1], ra: [2, 3], ket: [4, 5] } }, kn: { ten: 'Bộ Lông Êm Ái', h: null, cdThat: 22,      // giai đoạn 1: hỗ trợ, không vùng đỏ, phát hình kỹ năng + VFX đệm quanh thân
        xa: { ten: 'Xả Bông Bùng Nổ', cho: 5, h: 'tron', r: 1.6, T: 1.0, laXa: true, tiLe: 0.4, vfxTam: true, vfxK: 3.0, vfxThuong: true, pha: { chuan: [0, 1], ra: [2, 3], ket: [4, 5] }, hat: { kieu: 'bong', n: 34, mode: 'tron' }, tiLe: 0.4 },   // giai đoạn 2: hết buff (cho giây) thì xả bông, tiLe = % sát thương (dữ liệu, chưa áp)
        moTa: 'HOANG: TỰ BUFF - lớp lông đệm quanh thân, chính nó giảm 15% sát thương nhận trong 5s; hết buff thì XẢ BÔNG nổ vòng quanh thân 40% sát thương', tiLe: 0, hieu: { giamST: 0.15, giay: 5, len: 'banThan' },
        cung: { muc: 'chu', moTa: 'CƯNG: BUFF NGƯỜI CHƠI - lớp đệm quanh chủ giảm 15% sát thương nhận trong 5s (và 8% cho chính nó); hết buff xả bông nổ lên kẻ địch quanh thú 40% sát thương', tiLe: 0, hieu: { giamST: 0.15, giay: 5, len: 'chu', giamSTThu: 0.08 } } } },
    slime:       { bac: 1, ten: 'Slime Lá Xanh', tenAnh: 'Leaf Slime', loai: 'gan', tinh: 'du', vung: 'dong-co', cao: 50,  bong: 1.0, vai: 'Gây suy yếu (DEBUFF tốc độ đánh)', danhPhu: 'Nhảy đập tung tóe kẻ địch gần chủ, đánh phụ tầm gần',
      anh: 'assets/thu-game/dong-co/slime.webp',       meta: 'assets/thu-game/dong-co/slime.json',
      danh: { h: 'tronNguoi', r: 1.1, tam: 2.6, dong: 'nhay', pha: { chuan: [0, 1], ra: [2, 3], ket: [4, 5] }, vfxDap: [2, 3, 4, 5] },
      kn: { ten: 'Bong Bóng Nhựa Cây', h: 'dai', len: 3.5, w: 0.5, tia: 3, goc: 28, vfxBay: { k: 2, roi: true }, pha: { chuan: [0, 1], ra: [2, 3], ket: [4, 5] }, cdThat: 16,
        moTa: 'HOANG: phun 3 bong bóng xòe hình quạt (3 dải), trúng dải nào cũng gây 50% sát thương + DEBUFF giảm 15% tốc độ đánh 5s', tiLe: 0.5, hieu: { giamTocDanh: 0.15, giay: 5 },
        cung: { muc: 'dich', moTa: 'CƯNG: phun bong bóng vào kẻ địch đang đánh chủ, 50% sát thương + DEBUFF giảm 15% tốc độ đánh 5s', tiLe: 0.5, hieu: { giamTocDanh: 0.15, giay: 5 } } } },
    // RỪNG RẬM - 1b lượt 1 (10/12/2026). Ảnh = bản CẮT LƯỚI (tools/cat_luoi.py + tools/tao_meta_luoi.py): hàng chạy chỉ 4 khung (nChay 4, buoc = BUOC x 6/4 để bước chân giữ nhịp),
    // khung = cả ô lưới (không trim), neo chân chung mọi khung. Cỡ `cao` là số TẠM chờ duyệt (hn = cao thân khung đứng: heorung 196 px, raptor 203 px).
    // Động tác (nhìn từng khung ảnh): HEO - đánh thường = cúi đầu lấy đà -> hất ngà (quạt, tia lửa chạm) -> hồi; kỹ năng Húc Ngà = đào đất cúi đầu -> lao thẳng theo dải (vạch tốc độ, bụi) -> phanh trượt bụi.
    //   RAPTOR - đánh thường = nhún lấy đà -> VỒ tới trước cào (lao ngắn, vệt cào) -> hồi; kỹ năng Bước Nhảy Săn Mồi = cuộn đuôi nhún -> bật bay -> lướt ngang theo dải (xuyên, vạch tốc độ) -> tiếp đất bụi.
    heorung: { bac: 2, ten: 'Heo Rừng Ngà Lớn', tenAnh: 'Tusked Wild Boar', loai: 'gan', tinh: 'hien', vung: 'rung-ram', cao: 74, bong: 1.1, nChay: 4, hat: 60, buoc: 0.135,
      vai: 'Khống chế + tiên phong (DEBUFF choáng)', danhPhu: 'Hất ngà kẻ địch đang áp sát chủ, chắn phía trước chủ',
      anh: 'assets/thu-game/rung-ram-luoi/heorung/heorung_sheet.webp', meta: 'assets/thu-game/rung-ram-luoi/heorung/heorung.json',
      danh: { h: 'quat', r: 0.95, g: 55, fx: 'heoHat', pha: { chuan: [0], ra: [1, 2], ket: [3] } },
      kn: { ten: 'Húc Ngà Xuyên Rừng', h: 'dai', len: 3.2, w: 0.6, dong: 'lao', fx: 'heoHuc', T: 1.1, laLa: true, pha: { chuan: [0, 1], ra: [2], ket: [3] }, cdThat: 16,
        moTa: 'HOANG: lao húc người gây 80% sát thương, hất văng sang 2 bên khi tông trúng', tiLe: 0.8, hieu: { hatVang: true },
        cung: { muc: 'dich', moTa: 'CƯNG: lao thẳng chắn trước chủ, hất văng kẻ địch sang 2 bên (KHỐNG CHẾ AOE) 80% sát thương + DEBUFF choáng 1,5s', tiLe: 0.8, hieu: { hatVang: true, choang: 1.5 } } } },
    raptor:  { bac: 2, ten: 'Raptor Lông Vũ Cổ Đại', tenAnh: 'Feathered Velociraptor', loai: 'gan', tinh: 'du', vung: 'rung-ram', cao: 86, bong: 1.0, nChay: 4, hat: 60, buoc: 0.135,
      vai: 'Sát thủ cơ động (BUFF tốc chạy)', danhPhu: 'Vồ cào kẻ địch ở rìa, đánh phụ nhanh, thích nhắm kẻ yếu máu',
      anh: 'assets/thu-game/rung-ram-luoi/raptor/raptor_sheet.webp', meta: 'assets/thu-game/rung-ram-luoi/raptor/raptor.json',
      danh: { h: 'dai', len: 1.4, w: 0.9, fx: 'rapVo', dong: 'lao', fx: 'rapLuot', lien: [{}, { T: 0.55, len: 2.6, fx: 'rapQuayDau' }], pha: { chuan: [0], ra: [1, 2], ket: [3] } },
      kn: { ten: 'Bước Nhảy Săn Mồi', h: 'dai', len: 3.4, w: 0.6, dong: 'lao', pha: { chuan: [0], ra: [1, 2], ket: [3] }, cdThat: 12,
        moTa: 'HOANG: lướt xuyên người gây 80% sát thương + TỰ BUFF +25% tốc chạy 4s', tiLe: 0.8, hieu: { xuyen: true, tangToc: 0.25, giay: 4, len: 'banThan' },
        cung: { muc: 'dich', moTa: 'CƯNG: lướt xuyên kẻ địch trên đường 80% sát thương + BUFF chủ +20% tốc chạy 4s', tiLe: 0.8, hieu: { xuyen: true, tangToc: 0.2, giay: 4, len: 'chu' } } } },
    // RỪNG RẬM - 1b lượt 2 (10/12/2026). Cỡ `cao` TẠM chờ duyệt (hn: soixam 224 px, baoden 205 px). Mỗi hàng ảnh 4 khung.
    // Động tác (nhìn từng khung ảnh): SÓI XÁM - đánh thường = hạ thấp gầm gừ -> VỒ CẮN tới trước (lao ngắn, vệt cào) -> hồi; kỹ năng Bản Năng Bầy Đàn = NGỬA ĐẦU HÚ -> xoáy cắn liên hoàn QUANH THÂN (vòng đỏ tròn, đứng tại chỗ, VFX lốc gió ở thân) -> thở dốc.
    //   BÁO ĐEN - đánh thường = rình thấp -> đứng hai chân VUNG VUỐT (quạt, vệt chém tím) -> hồi; kỹ năng Vuốt Xé Bóng Đêm = rình -> BẬT VỒ lao theo dải dài, vuốt xé (VFX vệt cào tím + máu ở ĐẦU XA dải) -> tiếp đất.
    soixam:  { bac: 2, ten: 'Sói Xám Rừng Sâu', tenAnh: 'Timber Wolf', loai: 'gan', tinh: 'du', vung: 'rung-ram', cao: 76, bong: 1.0, nChay: 4, hat: 60, buoc: 0.135,
      vai: 'Hỗ trợ tốc đánh (BUFF) + cắn xé', danhPhu: 'Vồ cắn kẻ địch cùng mục tiêu với chủ, cộng dồn nhẹ tốc đánh lên mục tiêu chung',
      anh: 'assets/thu-game/rung-ram-luoi/soixam/soixam_sheet.webp', meta: 'assets/thu-game/rung-ram-luoi/soixam/soixam.json',
      danh: { h: 'dai', len: 1.5, w: 0.8, fx: 'soiCan', dong: 'lao', pha: { chuan: [0], ra: [1, 2], ket: [3] } },
      kn: { ten: 'Bản Năng Bầy Đàn', h: 'tron', r: 1.1, lien: [{ r: 1.7, fx: 'soiHu', vfxA: 0.35, pha: { chuan: [0], ra: [1], ket: [3] } }, { T: 0.55, fx: 'soiXoay' }], pha: { chuan: [0], ra: [1, 2], ket: [3] }, cdThat: 16,
        moTa: 'HOANG: hú rồi xoáy cắn quanh thân 60% sát thương + TỰ BUFF +25% tốc độ đánh 6s', tiLe: 0.6, hieu: { tangTocDanh: 0.25, giay: 6, len: 'banThan' },
        cung: { muc: 'chu', moTa: 'CƯNG: tiếng hú BUFF NGƯỜI CHƠI +20% tốc độ đánh 6s, xoáy cắn kẻ địch quanh thân 60% sát thương', tiLe: 0.6, hieu: { tangTocDanh: 0.2, giay: 6, len: 'chu' } } } },
    baoden:  { bac: 2, ten: 'Báo Đen Bóng Tối', tenAnh: 'Shadow Panther', loai: 'gan', tinh: 'du', vung: 'rung-ram', cao: 70, bong: 1.0, nChay: 4, hat: 60, buoc: 0.135,
      vai: 'Sát thủ + gây suy yếu (DEBUFF chảy máu, giảm giáp)', danhPhu: 'Vung vuốt kẻ địch gần chủ, đánh phụ tầm gần, lảng vảng ở sườn kẻ địch',
      anh: 'assets/thu-game/rung-ram-luoi/baoden/baoden_sheet.webp', meta: 'assets/thu-game/rung-ram-luoi/baoden/baoden.json',
      danh: { h: 'quat', r: 1.0, g: 60, fx: 'baoVuot', pha: { chuan: [0], ra: [1, 2], ket: [3] } },
      kn: { ten: 'Vuốt Xé Bóng Đêm', h: 'dai', len: 2.8, w: 0.6, dong: 'lao', vfxCuoi: true, fx: 'baoVo', lien: [{ fx: 'baoAn' }, { T: 0.55, len: 2.4 }], pha: { chuan: [0], ra: [1, 2], ket: [3] }, cdThat: 14,
        moTa: 'HOANG: vồ người gây chảy máu 6s (tổng 80% sát thương)', tiLe: 0.8, hieu: { chayMau: true, giay: 6 },
        cung: { muc: 'dich', moTa: 'CƯNG: vồ kẻ địch gần chủ, chảy máu 6s (tổng 80%) + DEBUFF giảm 20% giáp 6s', tiLe: 0.8, hieu: { chayMau: true, giay: 6, giamGiap: 0.2 } } } },
    // ĐẦM LẦY - 1b lượt 1 (10/12/2026, người dùng duyệt đề xuất ở THEM-THU.md). Bậc 3. Cỡ `cao` TẠM (hn: cóc 166, rùa 231, slime 157 px). Mỗi hàng ảnh 4 khung.
    // Động tác (nhìn từng khung): CÓC - đánh thường = ngó -> QUẤT LƯỠI (dải hẹp, đứng tại chỗ) -> thu lưỡi; kỹ năng = rùn -> BẬT NHẢY đáp đúng chỗ người (bùn tung) -> phồng cổ.
    //   RÙA - đánh thường = hạ đầu -> ĐỚP (quạt ngắn) -> hồi; kỹ năng = RỤT VÀO MAI -> mai phát sáng, vòm đá bung quanh thân -> chui ra.
    //   SLIME ĐỘC - đánh thường = nén -> VƯƠN rồi ĐẬP TOÉ quanh thân; kỹ năng = nén -> PHUN, vũng độc hiện ở chỗ người đứng lúc báo.
    // vfxThuong: VFX là bùn / đá / vũng độc (vật đặc) nên vẽ đè bình thường, không cộng sáng. kn.vfxTam: hàng VFX vẽ ở TÂM vòng đỏ. kn.vfxK / vfxA: phóng to cho khớp vòng đỏ / độ đậm.
    cockhonglo: { bac: 3, ten: 'Cóc Khổng Lồ Đốm Tím', tenAnh: 'Giant Swamp Toad', loai: 'gan', tinh: 'hien', vung: 'dam-lay', cao: 80, bong: 1.2, nChay: 4, hat: 60, buoc: 0.135, vfxThuong: true,
      vai: 'Đột kích + làm chậm (DEBUFF)', danhPhu: 'Quất lưỡi kẻ địch gần chủ, đánh phụ tầm trung',
      anh: 'assets/thu-game/dam-lay-luoi/cockhonglo/cockhonglo_sheet.webp', meta: 'assets/thu-game/dam-lay-luoi/cockhonglo/cockhonglo.json',
      danh: { h: 'dai', len: 1.8, w: 0.35, fx: 'cocLuoi', pha: { chuan: [0], ra: [1, 2], ket: [3] } },
      kn: { ten: 'Cú Bật Đầm Lầy', h: 'tronNguoi', r: 1.0, tam: 3.0, dong: 'nhay', fx: 'cocNhay', lien: [{}, { T: 0.7 }], pha: { chuan: [0], ra: [1, 2], ket: [3] }, vfxDap: [0, 1, 2, 3], cdThat: 13,
        moTa: 'HOANG: nhảy đập chỗ người đứng, 80% sát thương + làm chậm 20% tốc chạy 5s', tiLe: 0.8, hieu: { lamCham: 0.2, giay: 5 },
        cung: { muc: 'dich', moTa: 'CƯNG: nhảy đập kẻ địch, 75% sát thương + làm chậm 20% tốc chạy 5s', tiLe: 0.75, hieu: { lamCham: 0.2, giay: 5 } } } },
    ruada: { bac: 3, ten: 'Rùa Đá Cổ Đại', tenAnh: 'Ancient Snapping Tortoise', loai: 'hotro', tinh: 'hien', vung: 'dam-lay', cao: 92, bong: 1.25, nChay: 4, hat: 60, buoc: 0.135, vfxThuong: true,
      vai: 'Hỗ trợ phòng thủ (khiên)', danhPhu: 'Đớp kẻ địch áp sát chủ, đứng chắn trước chủ',
      anh: 'assets/thu-game/dam-lay-luoi/ruada/ruada_sheet.webp', meta: 'assets/thu-game/dam-lay-luoi/ruada/ruada.json',
      danh: { h: 'quat', r: 0.85, g: 50, fx: 'ruaDop', pha: { chuan: [0], ra: [1, 2], ket: [3] } },
      kn: { ten: 'Mai Đá Hộ Mệnh', h: 'tron', r: 1.2, fx: 'ruaMai', vfxK: 1.7, vfxA: 0.8, pha: { chuan: [0], ra: [1, 2], ket: [3] }, cdThat: 17,
        moTa: 'HOANG: rụt vào mai, TỰ khiên 25% máu tối đa 5s + sóng đá quanh thân 70% sát thương', tiLe: 0.7, hieu: { khien: 0.25, giay: 5, len: 'banThan' },
        cung: { muc: 'chu', moTa: 'CƯNG: khiên cho NGƯỜI CHƠI bằng 20% máu tối đa của chủ 5s + sóng đá quanh thân 60%', tiLe: 0.6, hieu: { khien: 0.2, giay: 5, len: 'chu' } } } },
    slimedoc: { bac: 3, ten: 'Slime Độc Axit', tenAnh: 'Toxic Acid Slime', loai: 'gan', tinh: 'du', vung: 'dam-lay', cao: 62, bong: 1.1, nChay: 4, hat: 60, buoc: 0.135, vfxThuong: true,
      vai: 'Gây suy yếu (độc, giảm hồi máu)', danhPhu: 'Nhún đập toé kẻ địch gần chủ',
      anh: 'assets/thu-game/dam-lay-luoi/slimedoc/slimedoc_sheet.webp', meta: 'assets/thu-game/dam-lay-luoi/slimedoc/slimedoc.json',
      danh: { h: 'tron', r: 1.1, fx: 'docDap', pha: { chuan: [0], ra: [1, 2], ket: [3] } },
      kn: { ten: 'Vũng Bùn Ăn Mòn', h: 'tronNguoi', r: 1.1, tam: 3.2, fx: 'docVung', vfxTam: true, vfxK: 1.3, pha: { chuan: [0], ra: [1, 2], ket: [3] }, cdThat: 15,
        moTa: 'HOANG: phun vũng độc chỗ người đứng 6s, tổng 90% sát thương, giảm 20% hồi máu', tiLe: 0.9, hieu: { vungDoc: true, giay: 6, giamHoiMau: 0.2 },
        cung: { muc: 'dich', moTa: 'CƯNG: vũng độc dưới chân kẻ địch 6s, tổng 80% sát thương, giảm 20% hồi máu', tiLe: 0.8, hieu: { vungDoc: true, giay: 6, giamHoiMau: 0.2 } } } },
    // ĐẦM LẦY - 1b lượt 2 (10/12/2026). CHUỒN CHUỒN bay (`bay` = độ cao px, bóng nằm dưới đất, vỗ cánh cả khi đứng): đánh thường = LAO CHÉM theo dải; kỹ năng = lốc gió quanh thân.
    //   CÂY ĂN THỊT - đánh thường = NGOẠM (quạt); kỹ năng = ngửa đầu PHUN HẠT xuống chỗ người đứng, cây con mọc lên, ở lại `cayCon` giây và lần lượt bắn bong bóng độc (xem CÂY CON BẮN).
    chuongchuong: { bac: 3, ten: 'Chuồn Chuồn Khổng Lồ', tenAnh: 'Giant Dragonfly', loai: 'xa', tinh: 'du', vung: 'dam-lay', cao: 66, bong: 0.9, bay: 34, nChay: 4, hat: 60, buoc: 0.135,
      vai: 'Cơ động + gây suy yếu (DEBUFF tốc đánh)', danhPhu: 'Lao chém kẻ địch gần chủ, bay vòng quanh chủ',
      anh: 'assets/thu-game/dam-lay-luoi/chuongchuong/chuongchuong_sheet.webp', meta: 'assets/thu-game/dam-lay-luoi/chuongchuong/chuongchuong.json',
      danh: { h: 'dai', len: 2.0, w: 0.7, dong: 'lao', fx: 'chuonLao', pha: { chuan: [0], ra: [1, 2], ket: [3] } },
      kn: { ten: 'Lốc Cánh Độc Tố', h: 'tron', r: 1.4, fx: 'chuonLoc', vfxK: 1.6, vfxGiua: 85, pha: { chuan: [0], ra: [1, 2], ket: [3] }, cdThat: 14,
        moTa: 'HOANG: lốc gió độc quanh thân 80% sát thương + đẩy lùi + giảm 20% tốc độ đánh 5s', tiLe: 0.8, hieu: { dayLui: true, giamTocDanh: 0.2, giay: 5 },
        cung: { muc: 'dich', moTa: 'CƯNG: bay quanh chủ, lốc gió 70% sát thương + đẩy lùi quái', tiLe: 0.7, hieu: { dayLui: true, quanhChu: true } } } },
    hoaanthit: { bac: 3, ten: 'Cây Ăn Thịt Đầm Lầy', tenAnh: 'Venom Flytrap', loai: 'xa', tinh: 'du', vung: 'dam-lay', cao: 90, bong: 1.0, nChay: 4, hat: 60, buoc: 0.135, vfxThuong: true,
      vai: 'Gọi cây con hỗ trợ', danhPhu: 'Ngoạm kẻ địch áp sát chủ',
      anh: 'assets/thu-game/dam-lay-luoi/hoaanthit/hoaanthit_sheet.webp', meta: 'assets/thu-game/dam-lay-luoi/hoaanthit/hoaanthit.json',
      danh: { h: 'quat', r: 0.9, g: 55, fx: 'hoaNgoam', pha: { chuan: [0], ra: [1, 2], ket: [3] } },
      kn: { ten: 'Gieo Mầm Tử Thần', h: 'tronNguoi', r: 1.0, tam: 3.2, cayCon: 15, fx: 'hoaGieo', pha: { chuan: [0], ra: [1, 2], ket: [3] }, cdThat: 17,
        moTa: 'HOANG: phun hạt xuống chỗ người, mọc tối đa 5 cây con 15s, mỗi cây 6% sát thương/đòn', tiLe: 0.06, hieu: { cayCon: 5, giay: 15 },
        cung: { muc: 'dich', moTa: 'CƯNG: mọc cây con cạnh kẻ địch, mỗi cây 5% sát thương/đòn', tiLe: 0.05, hieu: { cayCon: 5, giay: 15 } } } },
    // RỪNG RẬM - 1b BOSS (10/12/2026). Ảnh cắt lưới 4 cột x 5 hàng: chay / danh / danhnang / kynang / vfx. Cỡ `cao` TẠM (hn: gấu 215, hổ 178, mãng xà 196, tinh linh 249 px), to hơn hẳn người + thú thường.
    // Bậc 2, theo BẢNG BẬC: boss ~1,5 x thú thường (tiLe 1,0-1,2), CD 22-28 s, khống chế dài hơn 1 nấc (choáng 2,5 s). Boss không cưỡi / không làm thú cưng nên chỉ có kỹ năng HOANG.
    // Động tác (nhìn từng khung): GẤU - đòn 1 vung vuốt quạt; đòn 2 = đứng 2 chân giơ tay -> ĐẬP ĐẤT (vòng tròn quanh thân, đá bay); kỹ năng Tiếng Gầm = ưỡn ngực GẦM, vòng xoáy bụi lan rộng (vòng đỏ lớn quanh thân, VFX hàng 5 ở thân).
    //   HỔ - đòn 1 vuốt quạt; đòn 2 = VỒ NHẢY lên cao rồi đáp đúng chỗ người đứng lúc báo (vòng tròn, dùng cơ chế nhảy của slime); kỹ năng Liên Hoàn Nanh Kiếm = rình -> LAO THẲNG theo dải dài, chém xoáy liên tục (VFX hàng 5 ở thân).
    //   MÃNG XÀ - đòn 1 quất đầu cắn quạt; đòn 2 = ngóc đầu rồi ĐỚP ĐẬP xuống phía trước (dải ngắn, bụi nổ); kỹ năng Siết Chặt = cuộn mình xoáy quanh thân (vòng đỏ quanh thân, VFX xoáy tim đỏ ở thân).
    //   TINH LINH CỔ THỤ - đòn 1 vung cành quạt; đòn 2 = giơ hai tay -> ĐẬP RỄ nổ quanh thân (vòng tròn); kỹ năng Nhựa Sống = HỖ TRỢ, không vùng đỏ, đứng dang tay hút nhựa, VFX vòng lá + ánh sáng ở thân.
    'boss-gaucodai': { ten: 'Gấu Cổ Đại Rêu Phong', tenAnh: 'Ancient Mossback Bear', loai: 'bossGan', boss: true, tinh: 'du', vung: 'rung-ram', bac: 2, vai: 'Boss khống chế diện rộng (choáng)', cao: 250, bong: 1.2, nChay: 4, hat: 100, buoc: 0.135,
      anh: 'assets/thu-game/rung-ram-luoi/boss-gaucodai/boss-gaucodai_sheet.webp', meta: 'assets/thu-game/rung-ram-luoi/boss-gaucodai/boss-gaucodai.json',
      danh: { h: 'quat', r: 0.85, g: 60, fx: 'gauVuot', pha: { chuan: [0], ra: [1, 2], ket: [3] } },
      danh2: { h: 'tron', r: 1.25, fx: 'gauDam', pha: { chuan: [0, 1], ra: [2], ket: [3] } },
      kn: { ten: 'Tiếng Gầm Sơn Lâm', h: 'tron', r: 1.7, fx: 'gauGam', pha: { chuan: [0, 1], ra: [2], ket: [3] }, cdThat: 22,
        moTa: 'Gầm vang làm choáng diện rộng 2,5s và gây 100% sát thương (AOE)', tiLe: 1.0, hieu: { choang: 2.5 } } },
    'boss-horankiem': { ten: 'Hổ Răng Kiếm Tiền Sử', tenAnh: 'Sabertooth Tiger', loai: 'bossGan', boss: true, tinh: 'du', vung: 'rung-ram', bac: 2, vai: 'Boss sát thủ (giảm giáp)', cao: 210, bong: 1.15, nChay: 4, hat: 100, buoc: 0.135,
      anh: 'assets/thu-game/rung-ram-luoi/boss-horankiem/boss-horankiem_sheet.webp', meta: 'assets/thu-game/rung-ram-luoi/boss-horankiem/boss-horankiem.json',
      danh: { h: 'quat', r: 0.9, g: 55, fx: 'hoVuot', pha: { chuan: [0], ra: [1, 2], ket: [3] } },
      danh2: { h: 'tronNguoi', r: 0.9, tam: 2.4, dong: 'nhay', fx: 'hoDap', pha: { chuan: [0, 1], ra: [2, 3], ket: [3] } },
      kn: { ten: 'Liên Hoàn Nanh Kiếm', h: 'dai', len: 3.6, w: 0.7, dong: 'lao', fx: 'hoLao', lien: [{}, { T: 0.6, len: 3.0 }, { T: 0.6, len: 3.4 }], pha: { chuan: [0], ra: [1, 2], ket: [3] }, cdThat: 24,
        moTa: 'Lao thẳng cắn xé mục tiêu 10 lần (mỗi lần 12% sát thương, tổng 120%) và giảm 20% giáp trong 10s', tiLe: 1.2, hieu: { soLan: 10, giamGiap: 0.2, giay: 10 } } },
    'boss-mangxa': { ten: 'Mãng Xà Rừng Sâu', tenAnh: 'Deepwood Python', loai: 'bossGan', boss: true, tinh: 'du', vung: 'rung-ram', bac: 2, vai: 'Boss khống chế (trói)', cao: 220, bong: 1.3, nChay: 4, hat: 100, buoc: 0.135,
      anh: 'assets/thu-game/rung-ram-luoi/boss-mangxa/boss-mangxa_sheet.webp', meta: 'assets/thu-game/rung-ram-luoi/boss-mangxa/boss-mangxa.json',
      danh: { h: 'quat', r: 0.9, g: 50, fx: 'xaCan', pha: { chuan: [0], ra: [1, 2], ket: [3] } },
      danh2: { h: 'dai', len: 1.9, w: 0.55, fx: 'xaQuat', pha: { chuan: [0], ra: [1, 2], ket: [3] } },
      kn: { ten: 'Siết Chặt Tử Thần', h: 'tron', r: 1.3, fx: 'xaSiet', T: 1.6, pha: { chuan: [0], ra: [1, 2], ket: [3] }, cdThat: 26,
        moTa: 'Quấn trói mục tiêu tại chỗ 4s và gây 120% sát thương chuẩn', tiLe: 1.2, hieu: { troi: 4, satThuongChuan: true } } },
    'boss-tinhlinhcothu': { ten: 'Tinh Linh Cổ Thụ', tenAnh: 'Ancient Treant Guardian', loai: 'bossXa', boss: true, tinh: 'du', vung: 'rung-ram', bac: 2, vai: 'Boss hỗ trợ (hồi máu đồng minh, xóa debuff)', cao: 260, bong: 1.2, nChay: 4, hat: 100, buoc: 0.135,
      anh: 'assets/thu-game/rung-ram-luoi/boss-tinhlinhcothu/boss-tinhlinhcothu_sheet.webp', meta: 'assets/thu-game/rung-ram-luoi/boss-tinhlinhcothu/boss-tinhlinhcothu.json',
      danh: { h: 'quat', r: 0.9, g: 65, fx: 'cayQuet', pha: { chuan: [0], ra: [1, 2], ket: [3] } },
      danh2: { h: 'nhieu', n: 7, r: 0.27, tam: 1.3, T: 1.25, fx: 'cayRe', pha: { chuan: [0, 1], ra: [2], ket: [3] } },
      kn: { ten: 'Nhựa Sống Đại Ngàn', h: null, fx: 'cayHoi', giay: 1.1, pha: { chuan: [0], ra: [1, 2], ket: [3] }, cdThat: 28,      // hỗ trợ: không vùng đỏ, chỉ phát hình + VFX vòng lá
        moTa: 'Hồi 25% máu tối đa cho đồng minh trong vòng tròn và xóa toàn bộ DEBUFF', tiLe: 0, hieu: { hoiMau: 0.25, xoaDebuff: true, len: 'dongMinh' } } },
    // ĐẦM LẦY - 1b BOSS (10/12/2026, người dùng duyệt đề xuất). Ảnh cắt lưới 4 cột x 5 hàng (chay / danh / danhnang / kynang / vfx). Cỡ `cao` TẠM (khung ngang của rết, vua nấm, hydra rộng ~2,5 x cao, nên cho cao nhỏ hơn cá sấu).
    // Bậc 3: boss ~1,5 x thú thường. Chỉ chế độ HOANG (boss không cưỡi / không làm thú cưng).
    // Động tác: CÁ SẤU - đòn 1 táp quạt (quất đuôi); đòn 2 LAO há miệng theo dải; kỹ năng Gầm Đầm Lầy = dựng đứng gầm, bùn bắn vòng quanh thân.
    //   RẾT - đòn 1 quất vuốt quạt; đòn 2 NGÓC ĐẦU ĐẬP dải ngắn (gai độc nổ); kỹ năng Mưa Gai = phun nón gai độc (dải rộng dài, VFX ở cuối dải).
    //   VUA NẤM - đòn 1 đấm quạt; đòn 2 ĐẬP ĐẤT vòng quanh thân; kỹ năng Bào Tử = tỏa sương vòng lớn quanh thân (tự buff khi hoang, gây mê người trong sương).
    //   HYDRA - đòn 1 một đầu cắn quạt; đòn 2 cả bộ đầu cắn quạt rộng; kỹ năng Ánh Nhìn Hóa Đá = tia sáng dải rộng + dài, nổ ở cuối.
    'boss-casau': { ten: 'Thủy Quái Cá Sấu Cổ Đại', tenAnh: 'Primeval Swamp Crocodile', loai: 'bossGan', boss: true, tinh: 'du', vung: 'dam-lay', bac: 3, vai: 'Boss sát thủ (chảy máu, làm chậm)', cao: 240, bong: 1.3, nChay: 4, hat: 100, buoc: 0.135, vfxThuong: true,
      anh: 'assets/thu-game/dam-lay-luoi/boss-casau/boss-casau_sheet.webp', meta: 'assets/thu-game/dam-lay-luoi/boss-casau/boss-casau.json',
      danh: { h: 'quat', r: 0.95, g: 60, fx: 'sauDuoi', pha: { chuan: [0], ra: [1, 2], ket: [3] } },
      danh2: { h: 'dai', len: 2.2, w: 0.8, dong: 'lao', fx: 'sauLao', pha: { chuan: [0], ra: [1, 2], ket: [3] } },
      kn: { ten: 'Gầm Đầm Lầy', h: 'tron', r: 1.6, fx: 'sauGam', vfxK: 1.4, pha: { chuan: [0, 1], ra: [2], ket: [3] }, cdThat: 22,
        moTa: 'Dựng đứng gầm, bùn bắn quanh thân: 120% sát thương, chảy máu 3s (20% sát thương gây ra) + làm chậm', tiLe: 1.2, hieu: { chayMau: 0.2, giay: 3, lamCham: 0.2 } } },
    'boss-retdoc': { ten: 'Rết Độc Khổng Lồ', tenAnh: 'Giant Venom Centipede', loai: 'bossXa', boss: true, tinh: 'du', vung: 'dam-lay', bac: 3, vai: 'Boss tầm xa (độc theo thời gian)', cao: 200, bong: 1.4, nChay: 4, hat: 100, buoc: 0.135,
      anh: 'assets/thu-game/dam-lay-luoi/boss-retdoc/boss-retdoc_sheet.webp', meta: 'assets/thu-game/dam-lay-luoi/boss-retdoc/boss-retdoc.json',
      danh: { h: 'quat', r: 0.9, g: 60, fx: 'retQuat', pha: { chuan: [0], ra: [1, 2], ket: [3] } },
      danh2: { h: 'dai', len: 1.6, w: 0.7, fx: 'retDap', pha: { chuan: [0], ra: [1, 2], ket: [3] } },
      kn: { ten: 'Mưa Gai Kịch Độc', h: 'dai', len: 4.2, w: 1.5, vfxCuoi: true, fx: 'retPhun', lien: [{}, { h: 'nhieu', n: 9, r: 0.3, tam: 1.5, T: 1.15, fx: 'retMua' }], pha: { chuan: [0], ra: [1, 2], ket: [3] }, cdThat: 25,
        moTa: 'Phun mưa gai hình nón: 110% sát thương + trúng độc 4% máu/giây trong 8s', tiLe: 1.1, hieu: { doc: 0.04, giay: 8 } } },
    'boss-vuanam': { ten: 'Vua Nấm Huyền Huyễn', tenAnh: 'Myconid Spore King', loai: 'bossGan', boss: true, tinh: 'du', vung: 'dam-lay', bac: 3, vai: 'Boss hỗ trợ (tự buff tốc đánh, gây mê)', cao: 220, bong: 1.2, nChay: 4, hat: 100, buoc: 0.135,
      anh: 'assets/thu-game/dam-lay-luoi/boss-vuanam/boss-vuanam_sheet.webp', meta: 'assets/thu-game/dam-lay-luoi/boss-vuanam/boss-vuanam.json',
      danh: { h: 'quat', r: 0.9, g: 60, fx: 'namDam', pha: { chuan: [0], ra: [1, 2], ket: [3] } },
      danh2: { h: 'tron', r: 1.0, fx: 'namMoc', pha: { chuan: [0, 1], ra: [2], ket: [3] } },
      kn: { ten: 'Bào Tử Hưng Phấn', h: 'tron', r: 1.8, fx: 'namSuong', vfxK: 1.7, pha: { chuan: [0, 1], ra: [2], ket: [3] }, cdThat: 22,
        moTa: 'HOANG: tỏa sương bào tử quanh thân, tự buff +35% tốc đánh và +20% né 8s; người trong sương bị gây mê 2s', tiLe: 0, hieu: { tangTocDanh: 0.35, tangNe: 0.2, giay: 8, len: 'banThan', gayMe: 2 } } },
    'boss-hydra': { ten: 'Mãng Xà Thủy Quái Hydra', tenAnh: 'Swamp Hydra', loai: 'bossXa', boss: true, tinh: 'du', vung: 'dam-lay', bac: 3, vai: 'Boss tầm xa (hóa đá, giảm giáp)', cao: 210, bong: 1.4, nChay: 4, hat: 100, buoc: 0.135,
      anh: 'assets/thu-game/dam-lay-luoi/boss-hydra/boss-hydra_sheet.webp', meta: 'assets/thu-game/dam-lay-luoi/boss-hydra/boss-hydra.json',
      danh: { h: 'quat', r: 0.9, g: 55, fx: 'hyCan', pha: { chuan: [0], ra: [1, 2], ket: [3] } },
      danh2: { h: 'quat', r: 1.1, g: 90, fx: 'hyBaDau', pha: { chuan: [0], ra: [1, 2], ket: [3] } },
      kn: { ten: 'Ánh Nhìn Hóa Đá', h: 'dai', len: 4.5, w: 1.3, vfxCuoi: true, fx: 'hyDa', lien: [{}, { T: 1.0 }], pha: { chuan: [0], ra: [1, 2], ket: [3] }, cdThat: 35,
        moTa: 'Bắn tia sáng hình quạt: 140% sát thương, hóa đá 3,5s, giảm 20% giáp 10s', tiLe: 1.4, hieu: { hoaDa: 3.5, giamGiap: 0.2, giay: 10 } } },
    // SA MẠC - 1b lượt 1 (10/12/2026, người dùng DUYỆT đề xuất ở THEM-THU.md). Bậc 4. Cỡ `cao` TẠM (hn: lạc đà 175, thằn lằn 187, đà điểu 168, bọ cạp 199 px). Mỗi hàng ảnh 4 khung.
    // Động tác (nhìn từng khung): LẠC ĐÀ - đánh thường = cúi đầu -> HÚC lao ngắn (vệt trắng) -> hồi; kỹ năng = hỗ trợ (không vùng đỏ): quầng nước bao thân -> PHUN nước ra trước, VFX vòng nước + dấu cộng ở thân.
    //   THẰN LẰN - đánh thường = cúi -> QUẬT ĐUÔI GAI quét quạt rộng -> hồi; kỹ năng Ẩn Mình = nằm sát đất -> VÙI CÁT mờ dần -> trồi lên (không vùng đỏ, VFX lốc cát ở thân).
    //   ĐÀ ĐIỂU - đánh thường = lấy đà -> ĐÁ THẲNG tới trước (lao ngắn, vệt sét) -> hồi; kỹ năng Cuồng Phong = nghiêng -> DANG CÁNH, lốc cát quanh thân (tự buff, không vùng đỏ).
    //   BỌ CẠP - đánh thường = giơ càng -> KẸP quạt gần (vệt trăng lưỡi liềm) -> hồi; kỹ năng = vẫy đuôi -> ĐỨNG BẮN gai độc theo dải dài (VFX mũi tên lửa ở ĐẦU XA dải, vfxCuoi).
    // vfxThuong: VFX là cát (vật đặc) nên vẽ đè bình thường, không cộng sáng. Lạc đà (nước) và bọ cạp (lửa) giữ cộng sáng.
    lacda: { bac: 4, ten: 'Lạc Đà Hai Bướu Sa Mạc', tenAnh: 'Desert Dromedary', loai: 'hotro', tinh: 'hien', vung: 'sa-mac', cao: 96, bong: 1.2, nChay: 4, hat: 60, buoc: 0.135,
      vai: 'Hỗ trợ hồi máu', danhPhu: 'Húc kẻ địch áp sát chủ, đứng sát chủ, ưu tiên hồi máu',
      anh: 'assets/thu-game/sa-mac-luoi/lacda/lacda_sheet.webp', meta: 'assets/thu-game/sa-mac-luoi/lacda/lacda.json',
      danh: { fx: 'ldHuc', h: 'dai', len: 1.3, w: 0.85, dong: 'lao', pha: { chuan: [0], ra: [1, 2], ket: [3] } },
      kn: { ten: 'Nguồn Nước Dự Trữ', h: null, fx: 'ldNuoc', cdThat: 14,
        moTa: 'HOANG: phun nước TỰ hồi 2% máu tối đa mỗi giây trong 6s (tổng 12%)', tiLe: 0, hieu: { hoiMauGiay: 0.02, giay: 6, len: 'banThan' },
        cung: { muc: 'chu', moTa: 'CƯNG: hồi 2% máu tối đa mỗi giây cho NGƯỜI CHƠI trong 6s', tiLe: 0, hieu: { hoiMauGiay: 0.02, giay: 6, len: 'chu' } } } },
    thanlan: { bac: 4, ten: 'Thằn Lằn Gai Khổng Lồ', tenAnh: 'Giant Thorny Lizard', loai: 'gan', tinh: 'du', vung: 'sa-mac', cao: 66, bong: 1.1, nChay: 4, hat: 60, buoc: 0.135, vfxThuong: true,
      vai: 'Sát thủ ẩn mình (BUFF tàng hình)', danhPhu: 'Quật đuôi gai kẻ địch gần chủ, ẩn mình rồi đánh bất ngờ',
      anh: 'assets/thu-game/sa-mac-luoi/thanlan/thanlan_sheet.webp', meta: 'assets/thu-game/sa-mac-luoi/thanlan/thanlan.json',
      danh: { fx: 'tlQuet', h: 'quat', r: 1.0, g: 90, pha: { chuan: [0], ra: [1, 2], ket: [3] } },
      kn: { ten: 'Ẩn Mình Trong Cát', h: null, fx: 'tlAn', cdThat: 15,
        moTa: 'HOANG: vùi cát, TỰ tàng hình 6s; đòn đầu tiên khi lộ diện +90% sát thương', tiLe: 0, hieu: { tangHinh: true, giay: 6, donDauThem: 0.9, len: 'banThan' },
        cung: { muc: 'chu', moTa: 'CƯNG: phủ cát lên chủ, NGƯỜI CHƠI ẩn nấp 5s; đòn đầu tiên khi lộ diện +30% sát thương', tiLe: 0, hieu: { tangHinh: true, giay: 5, donDauThem: 0.3, len: 'chu' } } } },
    dadieu: { bac: 4, ten: 'Đà Điểu Sa Mạc Cổ Đại', tenAnh: 'Ancient Desert Ostrich', loai: 'gan', tinh: 'du', vung: 'sa-mac', cao: 100, bong: 1.0, nChay: 4, hat: 60, buoc: 0.135, vfxThuong: true,
      vai: 'Sát thủ cơ động (BUFF tốc đánh + tốc chạy)', danhPhu: 'Đá thẳng kẻ địch gần chủ, chạy nhanh bám sát chủ',
      anh: 'assets/thu-game/sa-mac-luoi/dadieu/dadieu_sheet.webp', meta: 'assets/thu-game/sa-mac-luoi/dadieu/dadieu.json',
      danh: { fx: 'ddDa', h: 'dai', len: 1.5, w: 0.7, dong: 'lao', pha: { chuan: [0], ra: [1, 2], ket: [3] } },
      kn: { ten: 'Cuồng Phong Sa Mạc', h: null, fx: 'ddLoc', cdThat: 14,
        moTa: 'HOANG: dang cánh, lốc cát quanh thân, TỰ BUFF +30% tốc đánh và +25% tốc chạy trong 7s', tiLe: 0, hieu: { tangTocDanh: 0.3, tangToc: 0.25, giay: 7, len: 'banThan' },
        cung: { muc: 'chu', moTa: 'CƯNG: BUFF NGƯỜI CHƠI +25% tốc đánh và +20% tốc chạy trong 6s', tiLe: 0, hieu: { tangTocDanh: 0.25, tangToc: 0.2, giay: 6, len: 'chu' } } } },
    bocap: { bac: 4, ten: 'Bọ Cạp Đuôi Độc', tenAnh: 'Venomous Scorpion', loai: 'xa', tinh: 'du', vung: 'sa-mac', cao: 68, bong: 1.1, nChay: 4, hat: 60, buoc: 0.135,
      vai: 'Xạ thủ gây suy yếu (DEBUFF Nóng)', danhPhu: 'Kẹp kẻ địch áp sát chủ, bắn gai độc từ sau lưng chủ',
      anh: 'assets/thu-game/sa-mac-luoi/bocap/bocap_sheet.webp', meta: 'assets/thu-game/sa-mac-luoi/bocap/bocap.json',
      danh: { fx: 'bcKep', h: 'quat', r: 0.9, g: 60, pha: { chuan: [0], ra: [1, 2], ket: [3] } },
      kn: { ten: 'Đuôi Chích Nọc Nóng', h: 'dai', len: 3.6, w: 0.5, vfxBay: { k: 3, xoay: true }, fx: 'bcChich', lien: [{}, { T: 0.6 }], pha: { chuan: [0], ra: [1, 2], ket: [3] }, cdThat: 14,
        moTa: 'HOANG: bắn gai độc theo dải, 90% sát thương + DEBUFF Nóng (bỏng 3% máu mỗi giây) 6s', tiLe: 0.9, hieu: { nong: 0.03, giay: 6 },
        cung: { muc: 'dich', moTa: 'CƯNG: bắn gai độc kẻ địch gần chủ, 80% sát thương + DEBUFF Nóng (bỏng 3% máu mỗi giây) 6s', tiLe: 0.8, hieu: { nong: 0.03, giay: 6 } } } },
    // SA MẠC - 1b lượt 2 (10/12/2026, người dùng DUYỆT đề xuất ở THEM-THU.md). Cỡ `cao` TẠM (hn: slime cát 139, rắn 137 px).
    // Động tác (nhìn từng khung): SLIME CÁT - đánh thường = nén [0,1] -> ĐẬP BẸP, gai cát toé quanh thân [2] -> hồi [3] (vòng tròn quanh thân); kỹ năng Bão Cát = cuộn cát quanh thân [0] -> xoáy [1,2] -> hồi [3]; lốc cát (VFX hàng 4) vẽ ở TÂM vòng đỏ, vòng khóa tại chỗ người đứng lúc báo (tronNguoi).
    //   RẮN HỔ MANG - đánh thường = ngóc đầu [0] -> CẮN vung (vệt trắng) [1,2] -> hồi [3] (quạt); kỹ năng Nọc Độc = ngóc đầu, há miệng [0,1] -> PHUN nọc xanh-tím [2] -> hồi [3], đứng tại chỗ, dải dài, VFX nọc ở ĐẦU XA dải (vfxCuoi).
    slimecat: { bac: 4, ten: 'Slime Cát Lốc', tenAnh: 'Sandstorm Slime', loai: 'xa', tinh: 'du', vung: 'sa-mac', cao: 56, bong: 1.1, nChay: 4, hat: 60, buoc: 0.135, vfxThuong: true,
      vai: 'Gây suy yếu (DEBUFF làm mù)', danhPhu: 'Nhún đập toé cát kẻ địch gần chủ',
      anh: 'assets/thu-game/sa-mac-luoi/slimecat/slimecat_sheet.webp', meta: 'assets/thu-game/sa-mac-luoi/slimecat/slimecat.json',
      danh: { fx: 'scDap', h: 'tron', r: 1.1, pha: { chuan: [0, 1], ra: [2], ket: [3] } },
      kn: { ten: 'Bão Cát Tí Hon', h: 'tronNguoi', r: 1.3, tam: 3.0, fx: 'scBao', vfxTam: true, vfxK: 1.4, pha: { chuan: [0], ra: [1, 2], ket: [3] }, cdThat: 16,
        moTa: 'HOANG: lốc cát hút nhẹ chỗ người đứng, 80% sát thương + làm mù (giảm 25% chính xác) 5s', tiLe: 0.8, hieu: { hutNhe: true, lamMu: 0.25, giay: 5 },
        cung: { muc: 'dich', moTa: 'CƯNG: lốc cát dưới chân kẻ địch gần chủ, 70% sát thương + làm mù (giảm 25% chính xác) 5s', tiLe: 0.7, hieu: { hutNhe: true, lamMu: 0.25, giay: 5 } } } },
    ranhomang: { bac: 4, ten: 'Rắn Hổ Mang Cát', tenAnh: 'Dune Cobra', loai: 'gan', tinh: 'du', vung: 'sa-mac', cao: 64, bong: 1.1, nChay: 4, hat: 60, buoc: 0.135,
      vai: 'Sát thủ phun nọc (sát thương chuẩn)', danhPhu: 'Cắn kẻ địch gần chủ, phun nọc từ sườn chủ',
      anh: 'assets/thu-game/sa-mac-luoi/ranhomang/ranhomang_sheet.webp', meta: 'assets/thu-game/sa-mac-luoi/ranhomang/ranhomang.json',
      danh: { fx: 'rnCan', h: 'quat', r: 1.0, g: 60, pha: { chuan: [0], ra: [1, 2], ket: [3] } },
      kn: { ten: 'Nọc Độc Xuyên Tâm', h: 'dai', len: 3.0, w: 0.5, vfxBay: { k: 3, xoay: true }, fx: 'rnNoc', lien: [{}, { T: 0.55 }], pha: { chuan: [0, 1], ra: [2], ket: [3] }, cdThat: 16,
        moTa: 'HOANG: phun nọc độc theo dải, 85% sát thương chuẩn (bỏ qua giáp)', tiLe: 0.85, hieu: { chuan: true },
        cung: { muc: 'dich', moTa: 'CƯNG: phun nọc kẻ địch gần chủ, 80% sát thương chuẩn', tiLe: 0.8, hieu: { chuan: true } } } },
    // SA MẠC - 1b BOSS (10/12/2026, người dùng DUYỆT đề xuất ở THEM-THU.md). Ảnh cắt lưới 4 cột x 5 hàng (chay / danh / danhnang / kynang / vfx). Cỡ `cao` TẠM (hn: giun 146, nhân sư 183, bọ hung 167, chim ưng 179 px).
    // Bậc 4: boss ~1,5 x thú thường, CD 25-30. Chỉ chế độ HOANG (boss không cưỡi / không làm thú cưng).
    // Động tác (nhìn từng khung): GIUN - đòn 1 quật đầu quạt; đòn 2 ngóc đầu ĐẬP vòng quanh thân; kỹ năng Địa Chấn = CHUI XUỐNG [0] -> LƯỚT NGẦM tới chỗ người đứng lúc báo (`dong: 'ngam'`, miễn sát thương) [1] -> TRỒI LÊN nổ gai cát [2] -> hồi [3], VFX vòng nứt đất ở điểm trồi (`vfxDap`).
    //   NHÂN SƯ - đòn 1 vuốt quạt; đòn 2 đấm hai tay ĐẬP đất (gai đá trước mặt, dải ngắn); kỹ năng Hộ Thuẫn = HỖ TRỢ không vùng đỏ, dang tay, kim tự tháp ở thân.
    //   BỌ HUNG - đòn 1 kẹp sừng quạt; đòn 2 cúi sừng ỦI lao theo dải; kỹ năng Bão Đạn = gồng cát rồi BẮN đạn vàng theo dải dài, VFX đạn ở ĐẦU XA dải.
    //   CHIM ƯNG (BAY) - đòn 1 vỗ cánh cào quạt; đòn 2 chém gió cuốn cát quạt rộng; kỹ năng Lốc Xoáy = lốc cát quanh thân rồi nổ (VFX ở TÂM vòng, sát mặt đất).
    'boss-giuncat': { ten: 'Giun Cát Khổng Lồ Cổ Đại', tenAnh: 'Ancient Sandworm', loai: 'bossXa', boss: true, tinh: 'du', vung: 'sa-mac', bac: 4, vai: 'Boss tầm xa (độn thổ, làm chậm)', cao: 230, bong: 1.3, nChay: 4, hat: 100, buoc: 0.135, vfxThuong: true,
      anh: 'assets/thu-game/sa-mac-luoi/boss-giuncat/boss-giuncat_sheet.webp', meta: 'assets/thu-game/sa-mac-luoi/boss-giuncat/boss-giuncat.json',
      danh: { fx: 'gcQuat', h: 'quat', r: 1.0, g: 80, pha: { chuan: [0], ra: [1, 2], ket: [3] } },
      danh2: { h: 'tron', r: 0.9, fx: 'gcDap', pha: { chuan: [0, 1], ra: [2], ket: [3] } },
      kn: { ten: 'Địa Chấn Độn Thổ', h: 'tronNguoi', r: 1.8, tam: 2.6, dong: 'ngam', giay: 0.9, fx: 'gcNgam', vfxDap: [0, 1, 2, 3], vfxK: 1.5, pha: { chuan: [0], ra: [1, 2], ket: [3] }, cdThat: 30,
        moTa: 'Chui xuống, lướt ngầm tới chỗ người đứng rồi trồi lên: 130% sát thương, giảm 50% tốc chạy + 20% tốc đánh 8s', tiLe: 1.3, hieu: { giamTocChay: 0.5, giamTocDanh: 0.2, giay: 8 } } },
    'boss-nhansu': { ten: 'Nhân Sư Đá Sa Thạch', tenAnh: 'Sandstone Sphinx', loai: 'bossGan', boss: true, tinh: 'du', vung: 'sa-mac', bac: 4, vai: 'Boss hỗ trợ (khiên giảm sát thương)', cao: 240, bong: 1.2, nChay: 4, hat: 100, buoc: 0.135,
      anh: 'assets/thu-game/sa-mac-luoi/boss-nhansu/boss-nhansu_sheet.webp', meta: 'assets/thu-game/sa-mac-luoi/boss-nhansu/boss-nhansu.json',
      danh: { fx: 'nsVuot', h: 'quat', r: 1.0, g: 70, pha: { chuan: [0], ra: [1, 2], ket: [3] } },
      danh2: { h: 'dai', len: 1.6, w: 1.2, fx: 'nsCot', pha: { chuan: [0, 1], ra: [2], ket: [3] } },
      kn: { ten: 'Hộ Thuẫn Kim Tự Tháp', h: null, fx: 'nsKhien', pha: { chuan: [0], ra: [0, 1, 2], ket: [3] }, cdThat: 30,      // hỗ trợ: không vùng đỏ, chỉ phát hình + VFX kim tự tháp
        moTa: 'Dựng khiên cát: TỰ giảm 30% sát thương nhận trong 12s', tiLe: 0, hieu: { giamST: 0.3, giay: 12, len: 'banThan' } } },
    'boss-bohung': { ten: 'Bọ Hung Hoàng Kim Huyền Huyễn', tenAnh: 'Golden Scarab Monarch', loai: 'bossGan', boss: true, tinh: 'du', vung: 'sa-mac', bac: 4, vai: 'Boss xạ kích (bắn đạn cát, đẩy lùi)', cao: 210, bong: 1.3, nChay: 4, hat: 100, buoc: 0.135,
      anh: 'assets/thu-game/sa-mac-luoi/boss-bohung/boss-bohung_sheet.webp', meta: 'assets/thu-game/sa-mac-luoi/boss-bohung/boss-bohung.json',
      danh: { fx: 'bhKep', h: 'quat', r: 1.0, g: 70, pha: { chuan: [0], ra: [1, 2], ket: [3] } },
      danh2: { h: 'dai', len: 2.2, w: 0.9, dong: 'lao', fx: 'bhUi', pha: { chuan: [0, 1], ra: [2], ket: [3] } },
      kn: { ten: 'Bão Đạn Cát Vàng', h: 'dai', len: 4.0, w: 0.7, vfxBay: { k: 3, xoay: true }, fx: 'bhBan', lien: [{}, { h: 'nhieu', n: 8, r: 0.32, tam: 1.6, T: 1.2, fx: 'bhRoi' }], pha: { chuan: [0, 1], ra: [2], ket: [3] }, cdThat: 25,
        moTa: 'Bắn 15 viên đạn cát liên tục phía trước, mỗi viên 6% sát thương chuẩn (tổng 90%) + đẩy lùi nhẹ', tiLe: 0.9, hieu: { soVien: 15, moiVien: 0.06, chuan: true, dayLui: true } } },
    'boss-daibang': { ten: 'Chim Ưng Sa Mạc', tenAnh: 'Desert Sun Roc', loai: 'bossXa', boss: true, tinh: 'du', vung: 'sa-mac', bac: 4, vai: 'Boss tầm xa (lốc xoáy, Nóng)', cao: 220, bong: 1.2, bay: 36, nChay: 4, hat: 100, buoc: 0.135, vfxThuong: true,
      anh: 'assets/thu-game/sa-mac-luoi/boss-daibang/boss-daibang_sheet.webp', meta: 'assets/thu-game/sa-mac-luoi/boss-daibang/boss-daibang.json',
      danh: { fx: 'dbCao', h: 'quat', r: 1.0, g: 70, pha: { chuan: [0], ra: [1, 2], ket: [3] } },
      danh2: { h: 'quat', r: 1.3, g: 120, fx: 'dbGio', pha: { chuan: [0], ra: [1, 2], ket: [3] } },
      kn: { ten: 'Lốc Xoáy Hủy Diệt', h: 'tron', r: 2.0, fx: 'dbLoc', vfxTam: true, vfxK: 1.6, pha: { chuan: [0, 1], ra: [2], ket: [3] }, cdThat: 28,
        moTa: 'Lốc cát hút địch vào tâm rồi nổ đẩy văng: 150% sát thương chuẩn + DEBUFF Nóng (bỏng 3% máu mỗi giây) 6s', tiLe: 1.5, hieu: { hutVao: true, dayLui: true, chuan: true, nong: 0.03, giay: 6 } } },
    // NÚI TUYẾT - 1b lượt 1 (11/12/2026, người dùng DUYỆT đề xuất ở THEM-THU.md). Bậc 5. Cỡ `cao` TẠM (hn: sói 162, voi 190, tuần lộc 180, slime 160 px). Mỗi hàng ảnh 4 khung.
    // Động tác (nhìn từng khung): SÓI TUYẾT - đánh thường = gầm gừ [0] -> VỒ CẮN lao ngắn (vệt trăng băng) [1,2] -> hồi [3]; kỹ năng Tiếng Tru = ngồi ngửa đầu [0,1] -> HÚ, sóng băng quanh thân [2] -> hồi [3] (tự buff, không vùng đỏ).
    //   VOI MA MÚT - đánh thường = cúi đầu [0] -> HẤT NGÀ vung vòi (vệt trắng) [1,2] -> hồi [3] (quạt rộng); kỹ năng Kỷ Băng Hà = nhấc chân [0,1] -> DẪM đất nứt, gai băng trồi [2] -> hồi [3] (vòng quanh thân, VFX gai băng ở thân).
    //   TUẦN LỘC - đánh thường = cúi đầu [0] -> HÚC sừng lao ngắn, băng toé [1,2] -> hồi [3]; kỹ năng Đá Hậu = lấy đà [0] -> BẬT lên ĐÁ HẬU (vệt cung) [1,2] -> hạ xuống [3] (quạt hẹp dài, VFX gai pha lê ở thân).
    //   SLIME PHA LÊ - đánh thường = nén (báo !) [0,1] -> ĐẬP gai băng toé quanh thân [2] -> hồi [3] (vòng quanh thân); kỹ năng Mũi Tên Băng = nén [0,1] -> BẮN mũi tên băng [2] -> hồi [3] (đứng tại chỗ, dải dài, VFX mũi tên ở ĐẦU XA dải).
    // vfxThuong: nền Núi Tuyết trắng nên VFX cộng sáng (`lighter`) sẽ chìm mất, vẽ đè bình thường.
    soituyet: { bac: 5, ten: 'Sói Tuyết Bờm Băng', tenAnh: 'Frostmane Direwolf', loai: 'gan', tinh: 'du', vung: 'nui-tuyet', cao: 80, bong: 1.1, nChay: 4, hat: 60, buoc: 0.135, vfxThuong: true,
      vai: 'Sát thủ đầu đàn (BUFF tốc đánh + tốc chạy)', danhPhu: 'Vồ cắn kẻ địch gần chủ, hú buff cho chủ',
      anh: 'assets/thu-game/nui-tuyet-luoi/soituyet/soituyet_sheet.webp', meta: 'assets/thu-game/nui-tuyet-luoi/soituyet/soituyet.json',
      danh: { h: 'dai', len: 1.5, w: 0.8, dong: 'lao', fx: 'stVo', lien: [{}, { T: 0.45, len: 1.3 }], pha: { chuan: [0], ra: [1, 2], ket: [3] } },
      kn: { ten: 'Tiếng Tru Đầu Đàn', h: null, fx: 'stTru', cdThat: 15,
        moTa: 'HOANG: hú, sóng băng quanh thân, TỰ BUFF +25% sát thương, +25% tốc đánh, +25% tốc chạy trong 6s (đủ 2 con cùng đàn quanh: 30% trong 8s)', tiLe: 0, hieu: { tangST: 0.25, tangTocDanh: 0.25, tangToc: 0.25, giay: 6, len: 'banThan', dongDoi: { so: 2, tang: 0.3, giay: 8 } },
        cung: { muc: 'chu', moTa: 'CƯNG: hú BUFF NGƯỜI CHƠI +25% tốc đánh và +25% tốc chạy trong 6s', tiLe: 0, hieu: { tangTocDanh: 0.25, tangToc: 0.25, giay: 6, len: 'chu' } } } },
    voimamut: { bac: 5, ten: 'Voi Ma Mút Cổ Đại', tenAnh: 'Ancient Woolly Mammoth', loai: 'gan', tinh: 'hien', vung: 'nui-tuyet', cao: 128, bong: 1.3, nChay: 4, hat: 60, buoc: 0.135, vfxThuong: true,
      vai: 'Trụ cột đóng băng (AOE đóng băng)', danhPhu: 'Hất ngà kẻ địch áp sát chủ, dẫm đất đóng băng cả nhóm',
      anh: 'assets/thu-game/nui-tuyet-luoi/voimamut/voimamut_sheet.webp', meta: 'assets/thu-game/nui-tuyet-luoi/voimamut/voimamut.json',
      danh: { h: 'quat', r: 1.0, g: 90, fx: 'vmHat', pha: { chuan: [0], ra: [1, 2], ket: [3] } },
      kn: { ten: 'Kỷ Băng Hà', h: 'tron', r: 1.3, vfxK: 1.0, fx: 'vmDam', lien: [{}, { T: 0.75, r: 1.75 }], pha: { chuan: [0, 1], ra: [2], ket: [3] }, cdThat: 15,
        moTa: 'HOANG: dẫm đất 2 lần (vòng sau rộng hơn), gai băng trồi quanh thân: 110% sát thương + đóng băng 1,5s', tiLe: 1.1, hieu: { dongBang: 1.5 },
        cung: { muc: 'dich', moTa: 'CƯNG: dẫm dưới chân kẻ địch gần chủ, 100% sát thương + đóng băng 1s', tiLe: 1.0, hieu: { dongBang: 1 } } } },
    tuanloc: { bac: 5, ten: 'Tuần Lộc Sừng Pha Lê', tenAnh: 'Crystal Reindeer', loai: 'gan', tinh: 'hien', vung: 'nui-tuyet', cao: 104, bong: 1.1, nChay: 4, hat: 60, buoc: 0.135, vfxThuong: true,
      vai: 'Đột kích khống chế (hất văng, choáng)', danhPhu: 'Húc kẻ địch gần chủ, đá hậu hất văng kẻ áp sát',
      anh: 'assets/thu-game/nui-tuyet-luoi/tuanloc/tuanloc_sheet.webp', meta: 'assets/thu-game/nui-tuyet-luoi/tuanloc/tuanloc.json',
      danh: { h: 'dai', len: 1.4, w: 0.8, dong: 'lao', fx: 'tlcHuc', pha: { chuan: [0], ra: [1, 2], ket: [3] } },
      kn: { ten: 'Cú Đá Hậu Pha Lê', h: 'quat', r: 1.3, g: 70, vfxK: 1.1, fx: 'tlcDa', lien: [{}, { T: 0.5, r: 1.45, g: 60 }], pha: { chuan: [0], ra: [1, 2], ket: [3] }, cdThat: 13,
        moTa: 'HOANG: bật lên đá hậu hình quạt 2 lần: 120% sát thương + hất văng; va vật cản choáng 2s', tiLe: 1.2, hieu: { hatVang: true, choangVaCan: 2 },
        cung: { muc: 'dich', moTa: 'CƯNG: đá kẻ địch gần chủ, 110% sát thương + hất văng; va vật cản choáng 1s', tiLe: 1.1, hieu: { hatVang: true, choangVaCan: 1 } } } },
    slimephale: { bac: 5, ten: 'Slime Pha Lê Băng', tenAnh: 'Ice Crystal Slime', loai: 'xa', tinh: 'du', vung: 'nui-tuyet', cao: 56, bong: 1.1, nChay: 4, hat: 60, buoc: 0.135, vfxThuong: true,
      vai: 'Xạ thủ gây suy yếu (DEBUFF Lạnh)', danhPhu: 'Đập gai băng kẻ địch gần chủ, bắn mũi tên băng từ sau lưng chủ',
      anh: 'assets/thu-game/nui-tuyet-luoi/slimephale/slimephale_sheet.webp', meta: 'assets/thu-game/nui-tuyet-luoi/slimephale/slimephale.json',
      danh: { h: 'tron', r: 1.1, fx: 'spDap', pha: { chuan: [0, 1], ra: [2], ket: [3] } },
      kn: { ten: 'Mũi Tên Băng Giá', h: 'dai', len: 3.6, w: 0.5, vfxBay: { k: 3, xoay: true }, fx: 'spTen', lien: [{}, { T: 0.55, tia: 3, goc: 22 }], pha: { chuan: [0, 1], ra: [2], ket: [3] }, cdThat: 12,
        moTa: 'HOANG: bắn 1 mũi tên băng rồi loạt 3 mũi xòe quạt, 110% sát thương + DEBUFF Lạnh (giảm 25% tốc đánh + tốc chạy) 6s', tiLe: 1.1, hieu: { lanh: 0.25, giay: 6 },
        cung: { muc: 'dich', moTa: 'CƯNG: bắn kẻ địch gần chủ, 100% sát thương + DEBUFF Lạnh (giảm 25% tốc đánh + tốc chạy) 6s', tiLe: 1.0, hieu: { lanh: 0.25, giay: 6 } } } },
    // NÚI TUYẾT - 1b lượt 2 (11/12/2026, người dùng DUYỆT đề xuất ở THEM-THU.md). Bậc 5. Cỡ `cao` TẠM (hn: cú 174, cáo 182, tinh linh 173 px). Mỗi hàng ảnh 4 khung.
    // Động tác (nhìn từng khung): CÚ TUYẾT (BAY) - đánh thường = chuẩn [0] -> SÀ XUỐNG CÀO (vệt trăng băng) lao ngắn [1,2] -> hồi [3]; kỹ năng Băng Vũ = dang cánh [0,1] -> BẮN lông vũ băng ra trước [2] -> hồi [3] (đứng tại chỗ, dải dài, VFX lông vũ ở ĐẦU XA dải).
    //   CÁO TUYẾT - đánh thường = chuẩn [0] -> VUNG ĐUÔI, QUẬT (vệt trăng lớn) [1,2] -> hồi [3] (quạt); kỹ năng Hàn Băng Hồ Hỏa = ngồi tụ, lốc băng quanh thân [0,1] -> PHUN lửa lạnh [2] -> hồi [3] (đứng tại chỗ, dải dài, VFX xoáy băng ở ĐẦU XA dải).
    //   TINH LINH TUYẾT (BAY nhẹ) - đánh thường = chuẩn [0] -> BẮN bóng băng (ngôi sao tuyết) [1,2] -> hồi [3] (dải ngắn, bóng nằm sẵn trong khung); kỹ năng Vòng Xoáy Bão Tuyết = nằm [0] -> XOÁY bão tuyết quanh thân [1,2] -> hồi [3] (vòng quanh thân, VFX bão tuyết ở thân).
    cutuyet: { bac: 5, ten: 'Cú Tuyết Cổ Đại', tenAnh: 'Ancient Frost Owl', loai: 'xa', tinh: 'du', vung: 'nui-tuyet', cao: 78, bong: 0.9, bay: 30, nChay: 4, hat: 60, buoc: 0.135, vfxThuong: true,
      vai: 'Xạ thủ trên không (DEBUFF Lạnh)', danhPhu: 'Sà xuống cào kẻ địch gần chủ, bay quanh chủ bắn lông vũ băng',
      anh: 'assets/thu-game/nui-tuyet-luoi/cutuyet/cutuyet_sheet.webp', meta: 'assets/thu-game/nui-tuyet-luoi/cutuyet/cutuyet.json',
      danh: { h: 'dai', len: 1.5, w: 0.8, dong: 'lao', fx: 'ctSa', pha: { chuan: [0], ra: [1, 2], ket: [3] } },
      kn: { ten: 'Băng Vũ Liên Hoàn', h: 'dai', len: 3.6, w: 0.6, vfxBay: { k: 3, xoay: true }, vfxK: 0.7, tia: 3, goc: 16, fx: 'ctVu', lien: [{}, { T: 0.55, goc: 24 }], pha: { chuan: [0, 1], ra: [2], ket: [3] }, cdThat: 13,
        moTa: 'HOANG: 2 loạt lông vũ băng, mỗi loạt 3 dải xòe quạt, mỗi lông 22% (tổng 110%) + DEBUFF Lạnh (giảm 25% tốc đánh + tốc chạy) 6s', tiLe: 1.1, hieu: { soLong: 5, moiLong: 0.22, lanh: 0.25, giay: 6 },
        cung: { muc: 'dich', moTa: 'CƯNG: bay quanh chủ, bắn lông vũ vào kẻ địch gần chủ, 100% sát thương + DEBUFF Lạnh 6s', tiLe: 1.0, hieu: { lanh: 0.25, giay: 6, quanhChu: true } } } },
    caotuyet: { bac: 5, ten: 'Cáo Tuyết Chín Đuôi Nhỏ', tenAnh: 'Frost Kitsune', loai: 'xa', tinh: 'du', vung: 'nui-tuyet', cao: 72, bong: 1.1, nChay: 4, hat: 60, buoc: 0.135, vfxThuong: true,
      vai: 'Pháp sư băng (sát thương liên tục, đóng băng)', danhPhu: 'Quật đuôi kẻ địch áp sát chủ, phun lửa lạnh từ sau lưng chủ',
      anh: 'assets/thu-game/nui-tuyet-luoi/caotuyet/caotuyet_sheet.webp', meta: 'assets/thu-game/nui-tuyet-luoi/caotuyet/caotuyet.json',
      danh: { h: 'quat', r: 1.0, g: 90, fx: 'cyQuat', pha: { chuan: [0], ra: [1, 2], ket: [3] } },
      kn: { ten: 'Hàn Băng Hồ Hỏa', h: 'dai', len: 3.4, w: 0.7, vfxBay: { k: 3, xoay: true }, fx: 'cyPhun', lien: [{}, { T: 0.5 }], pha: { chuan: [0, 1], ra: [2], ket: [3] }, cdThat: 15,
        moTa: 'HOANG: phun lửa lạnh theo dải, 5 nhịp x 24% (tổng 120%), mỗi nhịp 10% đóng băng 1,5s', tiLe: 1.2, hieu: { soNhip: 5, moiNhip: 0.24, tiLeDongBang: 0.1, dongBang: 1.5 },
        cung: { muc: 'dich', moTa: 'CƯNG: phun kẻ địch gần chủ, 110% sát thương + 10% mỗi nhịp đóng băng 1,5s', tiLe: 1.1, hieu: { soNhip: 5, tiLeDongBang: 0.1, dongBang: 1.5 } } } },
    tinhlinhtuyet: { bac: 5, ten: 'Tinh Linh Tuyết Nhỏ', tenAnh: 'Snow Wisp', loai: 'hotro', tinh: 'hien', vung: 'nui-tuyet', cao: 56, bong: 0.9, bay: 20, nChay: 4, hat: 60, buoc: 0.135, vfxThuong: true,
      vai: 'Hỗ trợ gây suy yếu (DEBUFF giảm tốc chạy)', danhPhu: 'Bắn bóng băng kẻ địch gần chủ, bay sát chủ rải bão tuyết',
      anh: 'assets/thu-game/nui-tuyet-luoi/tinhlinhtuyet/tinhlinhtuyet_sheet.webp', meta: 'assets/thu-game/nui-tuyet-luoi/tinhlinhtuyet/tinhlinhtuyet.json',
      danh: { h: 'dai', len: 2.6, w: 0.5, fx: 'tltBan', pha: { chuan: [0], ra: [1, 2], ket: [3] } },
      kn: { ten: 'Vòng Xoáy Bão Tuyết', h: 'tron', r: 1.6, vfxK: 1.3, vfxGiua: 40, fx: 'tltBao', lien: [{}, { T: 0.7, r: 2.1 }], pha: { chuan: [0], ra: [1, 2], ket: [3] }, cdThat: 15,
        moTa: 'HOANG: xoáy bão tuyết quanh thân 7s, tổng 100% sát thương + giảm 30% tốc chạy địch trong vòng', tiLe: 1.0, hieu: { vungBao: true, giay: 7, giamTocChay: 0.3 },
        cung: { muc: 'dich', moTa: 'CƯNG: bão tuyết quanh CHỦ 7s, địch trong vòng chịu tổng 100% sát thương + giảm 30% tốc chạy', tiLe: 1.0, hieu: { vungBao: true, giay: 7, giamTocChay: 0.3, len: 'chu' } } } },
    // NÚI TUYẾT - 1b BOSS (11/12/2026, người dùng DUYỆT đề xuất ở THEM-THU.md). Ảnh cắt lưới 4 cột x 5 hàng (chay / danh / danhnang / kynang / vfx). Cỡ `cao` TẠM (hn: rồng 154, gấu 191, yeti 164, phượng 195 px).
    // Bậc 5: boss ~1,5 x thú thường, CD 28-30. Chỉ chế độ HOANG (boss không cưỡi / không làm thú cưng). vfxThuong: nền tuyết trắng, VFX vẽ đè bình thường.
    // Động tác (nhìn từng khung): RỒNG BĂNG (BAY) - đòn 1 cào cánh quạt; đòn 2 vẫy cánh gió xoáy quanh thân; kỹ năng Hơi Thở = tụ hơi [0,1] -> PHUN tia băng dài [2] -> hồi [3] (dải rộng, VFX gai pha lê ở ĐẦU XA dải).
    //   GẤU TUYẾT - đòn 1 vuốt quạt; đòn 2 đứng dậy ĐẬP đất toé (vòng quanh thân); kỹ năng Đại Địa Chấn = gầm giơ tay [0,1] -> gai băng trồi [2] -> hồi [3] (vòng lớn quanh thân, VFX gai băng ở thân).
    //   YETI - đòn 1 ĐẤM lao ngắn theo dải; đòn 2 ĐẬP hai tay toé đá (vòng quanh thân); kỹ năng Thiên Thạch Băng = ôm tảng băng, nâng cao [0,1] -> NÉM [2] -> hồi [3] (đứng tại chỗ, dải dài, VFX nổ băng ở ĐẦU XA dải).
    //   PHƯỢNG HOÀNG BĂNG (BAY) - đòn 1 cào cánh quạt; đòn 2 vỗ cánh băng quạt rộng; kỹ năng Tái Sinh Trong Băng = thu mình [0] -> bọc pha lê [1,2] -> nở [3] (hỗ trợ, vòng quanh thân, VFX pha lê ở thân).
    'boss-rongbang': { ten: 'Rồng Băng Cổ Đại', tenAnh: 'Ancient Frost Wyvern', loai: 'bossXa', boss: true, tinh: 'du', vung: 'nui-tuyet', bac: 5, vai: 'Boss tầm xa (hơi thở băng, đóng băng)', cao: 260, bong: 1.3, bay: 40, nChay: 4, hat: 100, buoc: 0.135, vfxThuong: true,
      anh: 'assets/thu-game/nui-tuyet-luoi/boss-rongbang/boss-rongbang_sheet.webp', meta: 'assets/thu-game/nui-tuyet-luoi/boss-rongbang/boss-rongbang.json',
      danh: { h: 'quat', r: 1.1, g: 80, fx: 'rbCao', pha: { chuan: [0], ra: [1, 2], ket: [3] } },
      danh2: { h: 'tron', r: 1.0, fx: 'rbGio', pha: { chuan: [0, 1], ra: [2], ket: [3] } },
      kn: { ten: 'Hơi Thở Băng Giá', h: 'dai', len: 3.6, w: 1.4, vfxCuoi: true, fx: 'rbTho', lien: [{}, { h: 'nhieu', n: 8, r: 0.3, tam: 1.6, T: 1.15, fx: 'rbMua' }], pha: { chuan: [0, 1], ra: [2], ket: [3] }, cdThat: 28,
        moTa: 'Phun băng theo dải rồi MƯA BĂNG 8 điểm quanh người: 120% sát thương + đóng băng 2s (nội tại: bay qua hồ nước)', tiLe: 1.2, hieu: { dongBang: 2, bayQuaNuoc: true } } },
    'boss-gautuyet': { ten: 'Gấu Tuyết Khổng Lồ Bọc Băng', tenAnh: 'Glacier Behemoth', loai: 'bossGan', boss: true, tinh: 'du', vung: 'nui-tuyet', bac: 5, vai: 'Boss cận chiến (địa chấn băng, Lạnh)', cao: 250, bong: 1.4, nChay: 4, hat: 100, buoc: 0.135, vfxThuong: true,
      anh: 'assets/thu-game/nui-tuyet-luoi/boss-gautuyet/boss-gautuyet_sheet.webp', meta: 'assets/thu-game/nui-tuyet-luoi/boss-gautuyet/boss-gautuyet.json',
      danh: { h: 'quat', r: 1.0, g: 90, fx: 'gtVuot', pha: { chuan: [0], ra: [1, 2], ket: [3] } },
      danh2: { h: 'tron', r: 1.0, fx: 'gtDap', pha: { chuan: [0, 1], ra: [2], ket: [3] } },
      kn: { ten: 'Đại Địa Chấn Băng', h: 'tron', r: 1.8, vfxK: 1.5, fx: 'gtChan', lien: [{ r: 1.0 }, { T: 0.55, r: 1.45 }, { T: 0.55, r: 1.9 }], pha: { chuan: [0, 1], ra: [2], ket: [3] }, cdThat: 28,
        moTa: 'Gai băng liên hoàn LAN RỘNG DẦN quanh thân: 3 nhịp x 40% (tổng 120%) + DEBUFF Lạnh (giảm 25% tốc đánh + tốc chạy) 8s', tiLe: 1.2, hieu: { soNhip: 3, moiNhip: 0.4, lanh: 0.25, giay: 8 } } },
    'boss-yeti': { ten: 'Người Tuyết Cổ Đại Yeti', tenAnh: 'Ancient Frost Yeti', loai: 'bossGan', boss: true, tinh: 'du', vung: 'nui-tuyet', bac: 5, vai: 'Boss cận chiến (ném thiên thạch băng, sân băng)', cao: 240, bong: 1.3, nChay: 4, hat: 100, buoc: 0.135, vfxThuong: true,
      anh: 'assets/thu-game/nui-tuyet-luoi/boss-yeti/boss-yeti_sheet.webp', meta: 'assets/thu-game/nui-tuyet-luoi/boss-yeti/boss-yeti.json',
      danh: { h: 'dai', len: 1.6, w: 0.9, dong: 'lao', fx: 'ytDam', pha: { chuan: [0], ra: [1, 2], ket: [3] } },
      danh2: { h: 'tron', r: 0.95, fx: 'ytDap', pha: { chuan: [0, 1], ra: [2], ket: [3] } },
      kn: { ten: 'Thiên Thạch Băng', h: 'dai', len: 3.8, w: 1.0, vfxKhong: true, fx: 'ytNem', lien: [{}, { h: 'nhieu', n: 7, r: 0.3, tam: 1.5, T: 1.0, fx: 'ytVo' }], pha: { chuan: [0, 1], ra: [2], ket: [3] }, cdThat: 30,
        moTa: 'Ném tảng băng khổng lồ BAY theo dải, nổ văng mảnh băng xuống 7 điểm quanh người, 150% sát thương, tạo sân băng giảm 50% tốc chạy địch trong 8s', tiLe: 1.5, hieu: { sanBang: true, giamTocChay: 0.5, giay: 8 } } },
    'boss-phuonghoang': { ten: 'Phượng Hoàng Băng Huyền Huyễn', tenAnh: 'Cryo Phoenix', loai: 'bossXa', boss: true, tinh: 'du', vung: 'nui-tuyet', bac: 5, vai: 'Boss hỗ trợ (vùng pha lê, tái sinh)', cao: 230, bong: 1.2, bay: 36, nChay: 4, hat: 100, buoc: 0.135, vfxThuong: true,
      anh: 'assets/thu-game/nui-tuyet-luoi/boss-phuonghoang/boss-phuonghoang_sheet.webp', meta: 'assets/thu-game/nui-tuyet-luoi/boss-phuonghoang/boss-phuonghoang.json',
      danh: { h: 'quat', r: 1.0, g: 70, fx: 'phCao', pha: { chuan: [0], ra: [1, 2], ket: [3] } },
      danh2: { h: 'quat', r: 1.3, g: 120, fx: 'phCanh', pha: { chuan: [0], ra: [1, 2], ket: [3] } },
      kn: { ten: 'Tái Sinh Trong Băng', h: 'tron', r: 1.6, vfxK: 1.4, vfxGiua: 40, fx: 'phTai', lien: [{}, { T: 0.85, r: 2.3, fx: 'phNo' }], pha: { chuan: [0], ra: [1, 2], ket: [3] }, cdThat: 30,
        moTa: 'Bọc mình trong pha lê rồi NỔ pha lê vòng rộng: vùng quanh thân 8s, 25%/s sát thương (~100% tổng) + giảm 30% tốc chạy; (ghi dữ liệu: hồi sinh chủ 1 lần 50% máu khi tử trận)', tiLe: 1.0, hieu: { vungPhaLe: true, giay: 8, moiGiay: 0.25, giamTocChay: 0.3, taiSinhChu: 0.5 } } },
    // NÚI LỬA - 1b lượt 1 (11/12/2026, người dùng DUYỆT đề xuất ở THEM-THU.md). Bậc 6. Cỡ `cao` TẠM. VFX cộng sáng (nền tối). kn.vetNham = số giây vệt dung nham còn lại dọc đường lướt (chỉ hình).
    chienma: { bac: 6, ten: 'Chiến Mã Hắc Diện Thạch', tenAnh: 'Obsidian Hellsteed', loai: 'gan', tinh: 'du', vung: 'nui-lua', cao: 96, bong: 1.1, nChay: 4, buoc: 0.135, hat: 40,
      vai: 'Đột kích để lại vệt dung nham (DEBUFF Bỏng)', danhPhu: 'Đá vó kẻ địch gần chủ, lướt qua để lại vệt dung nham',
      anh: 'assets/thu-game/nui-lua-luoi/chienma/chienma_sheet.webp', meta: 'assets/thu-game/nui-lua-luoi/chienma/chienma.json',
      danh: { h: 'quat', r: 1.0, g: 80, fx: 'cmDa', lien: [{}, { T: 0.45 }], pha: { chuan: [0], ra: [1, 2], ket: [3] } },
      kn: { ten: 'Bước Chân Địa Ngục', h: 'dai', len: 3.4, w: 0.7, dong: 'lao', fx: 'cmLuot', vfxKhong: true, lien: [{}, { T: 0.65, len: 2.8 }], pha: { chuan: [0], ra: [1, 2], ket: [3] }, cdThat: 14,
        moTa: 'HOANG: lướt thẳng, để lại vệt dung nham 5s: 120% sát thương + DEBUFF Bỏng', tiLe: 1.2, hieu: { vetNham: 5, bong: true },
        cung: { muc: 'dich', moTa: 'CƯNG: lướt vào kẻ địch gần chủ, vệt dung nham gây Bỏng', tiLe: 1.1, hieu: { vetNham: 5, bong: true } } } },
    khunglongbasung: { bac: 6, ten: 'Khủng Long Ba Sừng Lửa', tenAnh: 'Magma Triceratops', loai: 'gan', tinh: 'hien', vung: 'nui-lua', cao: 100, bong: 1.1, nChay: 4, buoc: 0.135, hat: 40,
      vai: 'Húc phá đội hình (hất tung, Bỏng)', danhPhu: 'Hất sừng kẻ địch áp sát chủ, lao húc kẻ địch',
      anh: 'assets/thu-game/nui-lua-luoi/khunglongbasung/khunglongbasung_sheet.webp', meta: 'assets/thu-game/nui-lua-luoi/khunglongbasung/khunglongbasung.json',
      danh: { h: 'quat', r: 1.0, g: 70, fx: 'bsHat', pha: { chuan: [0], ra: [1, 2], ket: [3] } },
      kn: { ten: 'Sừng Lửa Hất Tung', h: 'dai', len: 3.0, w: 0.9, dong: 'lao', fx: 'bsLao', vfxCuoi: true, pha: { chuan: [0, 1], ra: [2], ket: [3] }, cdThat: 12,
        moTa: 'HOANG: lao húc, hất tung + hồ dung nham 8s: 130% sát thương + DEBUFF Bỏng', tiLe: 1.3, hieu: { hatTung: true, hoNham: 8, bong: true },
        cung: { muc: 'dich', moTa: 'CƯNG: lao húc kẻ địch gần chủ, 120% sát thương + hất tung', tiLe: 1.2, hieu: { hatTung: true } } } },
    tegiac: { bac: 6, ten: 'Tê Giác Vỏ Nham Thạch', tenAnh: 'Lava Rhino', loai: 'gan', tinh: 'hien', vung: 'nui-lua', cao: 92, bong: 1.1, nChay: 4, buoc: 0.135, hat: 40,
      vai: 'Trụ cận chiến (nổ dung nham quanh thân)', danhPhu: 'Húc kẻ địch gần chủ, dậm nổ dung nham',
      anh: 'assets/thu-game/nui-lua-luoi/tegiac/tegiac_sheet.webp', meta: 'assets/thu-game/nui-lua-luoi/tegiac/tegiac.json',
      danh: { h: 'dai', len: 1.4, w: 0.8, dong: 'lao', fx: 'tgHuc', pha: { chuan: [0], ra: [1, 2], ket: [3] } },
      kn: { ten: 'Dung Nham Bùng Nổ', h: 'tron', r: 1.5, vfxK: 1.2, lien: [{ r: 1.1, fx: 'tgDam1' }, { T: 0.6, r: 1.9, fx: 'tgDam2' }], pha: { chuan: [0, 1], ra: [2], ket: [3] }, cdThat: 12,
        moTa: 'HOANG: dậm đất, dung nham phun quanh thân: 120% sát thương + DEBUFF Bỏng', tiLe: 1.2, hieu: { bong: true },
        cung: { muc: 'dich', moTa: 'CƯNG: dậm dưới chân kẻ địch gần chủ, 110% sát thương + Bỏng', tiLe: 1.1, hieu: { bong: true } } } },
    slimedungnham: { bac: 6, ten: 'Slime Dung Nham', tenAnh: 'Magma Lava Slime', loai: 'gan', tinh: 'du', vung: 'nui-lua', cao: 58, bong: 1.1, nChay: 4, buoc: 0.135, hat: 40,
      vai: 'Áp sát thiêu đốt', danhPhu: 'Nhảy đập kẻ địch gần chủ, bùng lửa quanh chủ',
      anh: 'assets/thu-game/nui-lua-luoi/slimedungnham/slimedungnham_sheet.webp', meta: 'assets/thu-game/nui-lua-luoi/slimedungnham/slimedungnham.json',
      danh: { h: 'tronNguoi', r: 0.9, tam: 2.6, dong: 'nhay', fx: 'slDap', pha: { chuan: [0, 1], ra: [2], ket: [3] } },
      kn: { ten: 'Thân Thể Nóng Chảy', h: 'tron', r: 1.4, vfxK: 1.2, fx: 'slNo', lien: [{ r: 0.9 }, { T: 0.45, r: 1.3 }, { T: 0.45, r: 1.8 }], pha: { chuan: [0, 1], ra: [2], ket: [3] }, cdThat: 9,
        moTa: 'HOANG: bùng cháy quanh thân: 3 nhịp x 40% + thiêu 15%/s 3s', tiLe: 1.2, hieu: { soNhip: 3, thieu: 0.15, giay: 3 },
        cung: { muc: 'dich', moTa: 'CƯNG: bùng lửa quanh CHỦ, 110% sát thương + thiêu 3s', tiLe: 1.1, hieu: { thieu: 0.15, giay: 3, len: 'chu' } } } },
    // NÚI LỬA - 1b lượt 2 (11/12/2026). kn.vfxHuong: VFX xoay theo hướng đòn, đặt ở tỉ lệ này của chiều dài vùng đỏ ('bay' = bay từ miệng tới cuối vùng).
    thanglanbay: { bac: 6, ten: 'Đại Bàng Hỏa Diệm', tenAnh: 'Blaze Eagle', loai: 'gan', tinh: 'du', vung: 'nui-lua', cao: 82, bong: 0.9, bay: 30, nChay: 4, buoc: 0.135, hat: 40,
      vai: 'Sát thủ trên không (quắp mục tiêu)', danhPhu: 'Sà cào kẻ địch gần chủ, quắp giữ',
      anh: 'assets/thu-game/nui-lua-luoi/thanglanbay/thanglanbay_sheet.webp', meta: 'assets/thu-game/nui-lua-luoi/thanglanbay/thanglanbay.json',
      danh: { h: 'quat', r: 1.0, g: 80, fx: 'dbCao', pha: { chuan: [0], ra: [1, 2], ket: [3] } },
      kn: { ten: 'Gắp Mồi Trên Không', h: 'dai', len: 3.2, w: 0.7, dong: 'lao', fx: 'dbSa', vfxCuoi: true, pha: { chuan: [0, 1], ra: [2], ket: [3] }, cdThat: 10,
        moTa: 'HOANG: sà lao quắp mồi: 120% sát thương + quắp 6s, mất 2% máu/s', tiLe: 1.2, hieu: { quap: 6, moiGiay: 0.02 },
        cung: { muc: 'dich', moTa: 'CƯNG: quắp kẻ địch gần chủ 3s + 110%', tiLe: 1.1, hieu: { quap: 3 } } } },
    kynhong: { bac: 6, ten: 'Kỳ Nhông Lửa', tenAnh: 'Fire Salamander', loai: 'xa', tinh: 'du', vung: 'nui-lua', cao: 74, bong: 1.1, nChay: 4, buoc: 0.135, hat: 40,
      vai: 'Xạ thủ cộng tầng Bỏng', danhPhu: 'Cắn kẻ áp sát chủ, khạc cầu nham',
      anh: 'assets/thu-game/nui-lua-luoi/kynhong/kynhong_sheet.webp', meta: 'assets/thu-game/nui-lua-luoi/kynhong/kynhong.json',
      danh: { h: 'quat', r: 1.0, g: 90, fx: 'knQuat', pha: { chuan: [0], ra: [1, 2], ket: [3] } },
      kn: { ten: 'Liên Hoàn Cầu Nham', h: 'dai', len: 3.6, w: 0.5, tia: 3, goc: 22, vfxBay: { k: 3, xoay: true }, fx: 'knKhac', pha: { chuan: [0, 1], ra: [2], ket: [3] }, cdThat: 10,
        moTa: 'HOANG: khạc cầu nham: 5 x 24% + mỗi cầu 1 tầng Bỏng 8s', tiLe: 1.2, hieu: { soCau: 5, bong: true, giay: 8 },
        cung: { muc: 'dich', moTa: 'CƯNG: khạc cầu vào địch gần chủ, 110% + Bỏng', tiLe: 1.1, hieu: { bong: true, giay: 8 } } } },
    chosan: { bac: 6, ten: 'Chó Săn Địa Ngục', tenAnh: 'Hellhound', loai: 'gan', tinh: 'du', vung: 'nui-lua', cao: 80, bong: 1.1, nChay: 4, buoc: 0.135, hat: 40,
      vai: 'Thợ săn phun lửa (Bỏng, thiêu)', danhPhu: 'Vồ cắn kẻ địch gần chủ, phun lửa',
      anh: 'assets/thu-game/nui-lua-luoi/chosan/chosan_sheet.webp', meta: 'assets/thu-game/nui-lua-luoi/chosan/chosan.json',
      danh: { h: 'dai', len: 1.5, w: 0.8, dong: 'lao', fx: 'csVo', lien: [{}, { T: 0.45 }], pha: { chuan: [0], ra: [1, 2], ket: [3] } },
      kn: { ten: 'Hơi Thở Địa Ngục', h: 'quat', r: 2.4, g: 60, vfxHuong: 0.6, vfxK: 1.2, fx: 'csPhun', pha: { chuan: [0, 1], ra: [2], ket: [3] }, cdThat: 12,
        moTa: 'HOANG: phun lửa hình quạt: 120% + thiêu 15%/s 4s + Bỏng', tiLe: 1.2, hieu: { thieu: 0.15, giay: 4, bong: true },
        cung: { muc: 'dich', moTa: 'CƯNG: phun lửa kẻ địch gần chủ 110%', tiLe: 1.1, hieu: { thieu: 0.15, giay: 4 } } } },
    doilua: { bac: 6, ten: 'Dơi Lửa Hang Động', tenAnh: 'Cave Fire Bat', loai: 'xa', tinh: 'du', vung: 'nui-lua', cao: 60, bong: 0.9, bay: 28, nChay: 4, buoc: 0.135, hat: 40,
      vai: 'Quấy rối (sóng âm đẩy lùi)', danhPhu: 'Lao cắn kẻ địch gần chủ, bắn sóng âm',
      anh: 'assets/thu-game/nui-lua-luoi/doilua/doilua_sheet.webp', meta: 'assets/thu-game/nui-lua-luoi/doilua/doilua.json',
      danh: { h: 'dai', len: 1.3, w: 0.7, dong: 'lao', fx: 'dlCan', pha: { chuan: [0], ra: [1, 2], ket: [3] } },
      kn: { ten: 'Sóng Âm Nhiệt Huyết', h: 'quat', r: 2.6, g: 55, vfxKhong: true, fx: 'dlSong', lien: [{}, { T: 0.5 }, { T: 0.5 }], pha: { chuan: [0, 1], ra: [2], ket: [3] }, cdThat: 13,
        moTa: 'HOANG: sóng âm hình quạt: 6 nhịp x 20% + đẩy lùi', tiLe: 1.2, hieu: { soNhip: 6, dayLui: true },
        cung: { muc: 'dich', moTa: 'CƯNG: bắn sóng âm kẻ địch gần chủ 110% + đẩy lùi', tiLe: 1.1, hieu: { dayLui: true } } } },
    // NÚI LỬA - 1b BOSS (11/12/2026, người dùng DUYỆT đề xuất). Bậc 6, chỉ chế độ HOANG. Cỡ `cao` TẠM. T-Rex dùng sóng gầm.
    'boss-hoalong': { ten: 'Hỏa Long Cổ Đại', tenAnh: 'Ancient Fire Dragon', loai: 'bossXa', boss: true, tinh: 'du', vung: 'nui-lua', bac: 6, vai: 'Boss tầm xa (thiên thạch)', cao: 270, bong: 1.3, bay: 40, nChay: 4, buoc: 0.135, hat: 80,
      anh: 'assets/thu-game/nui-lua-luoi/boss-hoalong/boss-hoalong_sheet.webp', meta: 'assets/thu-game/nui-lua-luoi/boss-hoalong/boss-hoalong.json',
      danh: { h: 'quat', r: 1.1, g: 80, fx: 'hlCao', pha: { chuan: [0], ra: [1, 2], ket: [3] } },
      danh2: { h: 'tron', r: 1.2, fx: 'hlDuoi', pha: { chuan: [0, 1], ra: [2], ket: [3] } },
      kn: { ten: 'Tận Thế Thiên Thạch', h: 'nhieu', n: 6, r: 0.24, tam: 1.1, vfxKhong: true, fx: 'hlRoi', lien: [{}, { T: 1.05 }], pha: { chuan: [0, 1], ra: [2, 3], ket: [3] }, cdThat: 30,
        moTa: 'Mưa 12 thiên thạch (2 đợt): 200% + vũng nham giữ chân + Bỏng', tiLe: 2.0, hieu: { soNhip: 5, giuChan: true, bong: true } } },
    'boss-golem': { ten: 'Quái Vật Dung Nham Golem', tenAnh: 'Lava Golem', loai: 'bossGan', boss: true, tinh: 'du', vung: 'nui-lua', bac: 6, vai: 'Boss cận chiến (nhốt, thiêu)', cao: 245, bong: 1.3, nChay: 4, buoc: 0.135, hat: 80,
      anh: 'assets/thu-game/nui-lua-luoi/boss-golem/boss-golem_sheet.webp', meta: 'assets/thu-game/nui-lua-luoi/boss-golem/boss-golem.json',
      danh: { h: 'dai', len: 1.6, w: 0.9, dong: 'lao', fx: 'glDam', pha: { chuan: [0], ra: [1, 2], ket: [3] } },
      danh2: { h: 'tron', r: 1.0, fx: 'glDap', pha: { chuan: [0, 1], ra: [2], ket: [3] } },
      kn: { ten: 'Ngục Tù Hắc Diện Thạch', h: 'nhieu', vong: 0.85, n: 11, r: 0.2, tam: 3.0, vfxKhong: true, lien: [{ fx: 'glNguc' }, { giu: true, r: 0.55, T: 1.1, fx: 'glPhun' }], pha: { chuan: [0, 1], ra: [2, 3], ket: [3] }, cdThat: 30,
        moTa: 'Gai nham nhốt mục tiêu: 120% + thiêu 15%/s 8s', tiLe: 1.2, hieu: { tuongNham: 8, thieu: 0.15, giay: 8 } } },
    'boss-trex': { ten: 'Khủng Long Bạo Chúa Lửa', tenAnh: 'Inferno T-Rex', loai: 'bossGan', boss: true, tinh: 'du', vung: 'nui-lua', bac: 6, vai: 'Boss cận chiến (gầm suy yếu)', cao: 240, bong: 1.3, nChay: 4, buoc: 0.135, hat: 80,
      anh: 'assets/thu-game/nui-lua-luoi/boss-trex/boss-trex_sheet.webp', meta: 'assets/thu-game/nui-lua-luoi/boss-trex/boss-trex.json',
      danh: { h: 'quat', r: 1.1, g: 70, fx: 'trCan', pha: { chuan: [0], ra: [1, 2], ket: [3] } },
      danh2: { h: 'quat', r: 1.2, g: 150, fx: 'trDuoi', pha: { chuan: [0], ra: [1, 2], ket: [3] } },
      kn: { ten: 'Tiếng Gầm Bá Chủ', h: 'tron', r: 2.0, vfxK: 1.8, fx: 'trGam', lien: [{ r: 1.0 }, { r: 1.5, T: 0.7 }, { r: 2.0, T: 0.7 }], vfxGiua: 40, pha: { chuan: [0, 1], ra: [2, 3], ket: [3] }, cdThat: 30,
        moTa: 'Sóng gầm: 100%, địch giảm 30% công/tốc đánh/giáp/tốc chạy 15s, boss +50% công', tiLe: 1.0, hieu: { giam: 0.3, tuTangCong: 0.5, giay: 15 } } },
    'boss-tinhlinhhoaphuong': { ten: 'Hỏa Phượng Hoàng', tenAnh: 'Fire Phoenix', loai: 'bossXa', boss: true, tinh: 'du', vung: 'nui-lua', bac: 6, vai: 'Boss hỗ trợ (niết bàn)', cao: 230, bong: 1.3, bay: 36, nChay: 4, buoc: 0.135, hat: 80,
      anh: 'assets/thu-game/nui-lua-luoi/boss-tinhlinhhoaphuong/boss-tinhlinhhoaphuong_sheet.webp', meta: 'assets/thu-game/nui-lua-luoi/boss-tinhlinhhoaphuong/boss-tinhlinhhoaphuong.json',
      danh: { h: 'quat', r: 1.0, g: 70, fx: 'phCao', pha: { chuan: [0], ra: [1, 2], ket: [3] } },
      danh2: { h: 'quat', r: 1.3, g: 120, fx: 'phVo', pha: { chuan: [0], ra: [1, 2], ket: [3] } },
      kn: { ten: 'Niết Bàn Bất Diệt', h: 'tron', r: 1.7, vfxK: 1.5, lien: [{ fx: 'phKen' }, { h: 'nhieu', n: 7, r: 0.22, tam: 1.5, T: 1.1, fx: 'phRoi' }], vfxGiua: 40, pha: { chuan: [0, 1], ra: [2, 3], ket: [3] }, cdThat: 30,
        moTa: 'Kén lửa bùng nổ: 120% + Bỏng; khiên 50% máu 12s, miễn nhiễm 5s', tiLe: 1.2, hieu: { khien: 0.5, giay: 12, mienNhiem: 5, bong: true } } },
  };

  // ---- LÕI: danh sách thú sống (mảng phẳng) ----
  const beasts = [];                 // mỗi con: { id, x, y, hx, hy (nhà), face (1 = nhìn phải, -1 = trái), hp, hpMax, st (trạng thái), t }
  const sheets = {};                 // id loài -> { st: 0 chưa / 1 đang nạp / 2 xong / -1 lỗi, img, meta }
  const G = () => window.GAME;

  // Nạp ảnh: giải mã sẵn (decode) rồi ImageBitmap như thú cưỡi. NẠP TRƯỚC theo vùng (11/12/2026): người đang ở vùng nào thì tải sẵn cả vùng đó (kèm boss), gần ranh thì tải thêm vùng kề; vùng xa >= 2 bậc thì giải phóng. Hàng đợi tối đa NAP_SONG ảnh cùng lúc để không nghẽn mạng.
  const NAP_SONG = 3, hangNap = []; let napDang = 0;
  function napXong() { napDang--; bomNap(); }
  function bomNap() { while (napDang < NAP_SONG && hangNap.length) { const id = hangNap.shift(); if (sheets[id] && sheets[id].st === 0) batDauNap(id); } }
  function batDauNap(id) {
    const s = sheets[id], L = LOAI[id]; s.st = 1; napDang++;
    const im = new Image();
    const pImg = new Promise((ok, no) => { im.onload = ok; im.onerror = () => no(new Error('ảnh ' + L.anh)); im.src = L.anh; });
    const pMeta = fetch(L.meta).then(r => { if (!r.ok) throw new Error('json ' + L.meta); return r.json(); });
    Promise.all([pMeta, pImg]).then(async ([meta]) => {
      if (im.decode) await im.decode().catch(() => {});       // giải mã ngoài luồng chính, vẽ lần đầu không giật
      s.meta = meta;
      const dpr = Math.min(window.devicePixelRatio || 1, 2), can = L.cao / meta.hn * dpr * 0.7;   // tỉ lệ ảnh -> màn hình ở zoom ~0,7
      const sc = (can >= 0.9) ? 1 : can >= 0.6 ? 0.75 : can >= 0.4 ? 0.5 : 0.25;                    // thu nhỏ sheet theo cỡ thật trên màn hình: ít bộ nhớ + nhẹ GPU hơn nhiều
      let bm = null;
      if (window.createImageBitmap) {
        if (sc < 1) { const rw = Math.round(meta.w * sc), rh = Math.round(meta.h * sc); try { bm = await createImageBitmap(im, { resizeWidth: rw, resizeHeight: rh, resizeQuality: 'high' }); } catch (e) { bm = null; } if (bm && Math.abs(bm.width - rw) > 1) { if (bm.close) bm.close(); bm = null; } }   // trình duyệt không hỗ trợ thu nhỏ thì dùng ảnh gốc
        if (!bm) bm = await createImageBitmap(im);
      }
      s.img = bm || im; s.sc = bm && im.naturalWidth && bm.width < im.naturalWidth ? bm.width / im.naturalWidth : 1;   // hệ số thu nhỏ thật; meta giữ nguyên toạ độ ảnh gốc, khi vẽ nhân toạ độ nguồn với s.sc
      s.st = 2;
    }).catch(e => { s.st = -1; console.warn('thu: lỗi nạp ' + id, e); }).then(napXong);
  }
  function nap(id) {                 // cần ngay: đưa lên đầu hàng rồi tải luôn (không đợi hàng đợi)
    let s = sheets[id]; if (s && s.st !== 0) return s;
    const L = LOAI[id]; if (!L) return null;
    if (!s) s = sheets[id] = { st: 0, img: null, meta: null };
    batDauNap(id);
    return s;
  }
  function napTruoc(id) {            // xếp hàng tải trước (lúc rảnh)
    const L = LOAI[id]; if (!L || sheets[id]) return;
    sheets[id] = { st: 0, img: null, meta: null }; hangNap.push(id); bomNap();
  }
  const VUNG_THU_TU = ['dong-co', 'rung-ram', 'dam-lay', 'sa-mac', 'nui-tuyet', 'nui-lua'], VUNG_NGOAI = [89, 159, 229, 299, 369, 439], NAP_GAN_RANH = 14;   // ô
  let napT = 0, napVung = '';
  function napTheoVung(dt) {         // mỗi ~0.5 s: tải trước vùng người đang đứng + vùng kề khi gần ranh; giải phóng vùng xa
    napT -= dt; if (napT > 0) return; napT = 0.5;
    const g = G(); if (!g || !g.pl) return;
    const r = Math.hypot((g.pl.x - g.mid) / g.TILE, (g.pl.y - g.mid) / g.TILE);
    let i = VUNG_NGOAI.findIndex(o => r <= o); if (i < 0) i = VUNG_NGOAI.length - 1;
    const can = new Set([i]);
    if (i + 1 < VUNG_NGOAI.length && r > VUNG_NGOAI[i] - NAP_GAN_RANH) can.add(i + 1);
    if (i > 0 && r < VUNG_NGOAI[i - 1] + NAP_GAN_RANH) can.add(i - 1);
    const khoa = [...can].sort().join();
    if (khoa !== napVung) {          // chỉ làm khi tập vùng đổi
      napVung = khoa;
      for (let q = hangNap.length - 1; q >= 0; q--) { const L = LOAI[hangNap[q]], k = L ? VUNG_THU_TU.indexOf(L.vung) : -1; if (!can.has(k)) { delete sheets[hangNap[q]]; hangNap.splice(q, 1); } }   // bỏ ảnh đang xếp hàng của vùng đã rời
      const xep = [];                // thứ tự tải: vùng đang đứng trước (thú thường rồi boss), vùng kề sau
      for (const id in LOAI) { const L = LOAI[id], k = VUNG_THU_TU.indexOf(L.vung); if (k >= 0 && can.has(k)) xep.push([k === i ? 0 : 2, L.boss ? 1 : 0, id]); }
      xep.sort((a, b) => (a[0] + a[1]) - (b[0] + b[1]));
      xep.forEach(a => napTruoc(a[2]));
      for (const id in sheets) {     // vùng không còn cần (không phải vùng đang đứng / vùng kề sát ranh): đóng ảnh (nạp lười lại khi cần)
        const L = LOAI[id], k = L ? VUNG_THU_TU.indexOf(L.vung) : -1, sh = sheets[id];
        if (k >= 0 && !can.has(k) && sh.st === 2 && !(cung && cung.id === id)) { delete sheets[id]; setTimeout(() => { if (sh.img && sh.img.close) sh.img.close(); }, 3000); }
      }
    }
  }

  function vungCua(x, y) {           // vùng theo bán kính từ tâm map (ô). Đồng Cỏ (r <= 89, tính cả quảng trường để gọi thử được) + Rừng Rậm (r 89-124); vùng khác thêm ở các bước vùng
    const g = G(); if (!g) return 'dong-co';
    const r = Math.hypot((x - g.mid) / g.TILE, (y - g.mid) / g.TILE);
    return r <= 89 ? 'dong-co' : r <= 159 ? 'rung-ram' : r <= 229 ? 'dam-lay' : r <= 299 ? 'sa-mac' : r <= 369 ? 'nui-tuyet' : r <= 439 ? 'nui-lua' : null;   // Rừng Rậm: r 89-124, Đầm Lầy: r 124-159 (1b: gọi thử bằng nút Gọi thú)
  }

  function rnd(a, b) { return a + Math.random() * (b - a); }

  // Chỗ đứng hợp lệ cho thú: tâm + 2 điểm hai bên chân đều không bị chặn (bán kính theo cỡ thú)
  function trong(L, x, y) {
    const g = G(), r = Math.max(6, (L.than || L.cao) * 0.18), bl = L.boss && g.blockedBoss ? g.blockedBoss : g.blocked;   // boss đi xuyên tế đàn (người chơi vẫn bị chặn)
    return !bl(x, y) && !bl(x - r, y) && !bl(x + r, y);
  }

  const MA_AL = 0.4;                // thú / boss đang bỏ cuộc chạy về nhà: mờ còn bấy nhiêu độ đậm và đi xuyên vật cản (không kẹt)
  const MA_S = 0.3;                 // thời gian mờ đi
  const VE_TT_R = 30;               // 2b: về tới trung tâm vòng nhà khi cách <= bấy nhiêu px (nhiều con cùng về thì không chen nhau tại 1 điểm)
  const RAO_K = 0.28;               // 2b: rào cản vô hình giữa thú: bán kính thân = cao * hệ số này; hai con chạm nhau thì bị đẩy ra
  const V_NUOC = 0.8;              // thú vùng lội ao hồ còn 80% tốc độ

  // Đi 1 bước tới (tx, ty) với tốc độ v (px/s). Gặp vật cản thì thử trượt theo từng trục. Trả về quãng đường thực đi được.
  function di(b, tx, ty, v, dt, xuyen) {   // xuyen = true: đi thẳng, bỏ qua vật cản (chế độ mờ khi chạy về)
    const L = b.L, g = G();
    const dx = tx - b.x, dy = ty - b.y, d = Math.hypot(dx, dy);
    if (d < 0.01) return 0;
    if (b.chamT > 0 && !xuyen) v *= 1 - (1 - (b.chamK || 0.5)) * heCN(b);                                     // đang bị làm chậm
    if (xuyen) { const st = Math.min(v * dt, d); b.x += dx / d * st; b.y += dy / d * st; if (Math.abs(dx) > st * 0.25) b.face = dx > 0 ? 1 : -1; return st; }
    const st = Math.min(v * (g.inWater && g.inWater(b.x, b.y) ? V_NUOC : 1) * dt, d), ux = dx / d, uy = dy / d;
    const thoat = !trong(L, b.x, b.y);                                   // đang kẹt sẵn trong vật cản (vd spawn sát): cho đi ra, chỉ cần tâm không bị chặn
    const ok = (x, y) => thoat ? !(L.boss && g.blockedBoss ? g.blockedBoss(x, y) : g.blocked(x, y)) : trong(L, x, y);
    let nx = b.x + ux * st, ny = b.y + uy * st;
    if (!ok(nx, ny)) {
      if (Math.abs(ux) > 0.2 && ok(b.x + ux * st, b.y)) { nx = b.x + ux * st; ny = b.y; }
      else if (Math.abs(uy) > 0.2 && ok(b.x, b.y + uy * st)) { nx = b.x; ny = b.y + uy * st; }
      else if (L.boss) {                                                  // boss to dễ kẹt trước cây / đá (Núi Lửa): thử lách chéo, nhớ phía đã lách (b.lach) để khỏi đổi qua đổi lại
        let xong = false; const s0 = b.lach || 1;
        for (const k of [s0, -s0]) { for (const a of [0.7, 1.2, 1.8]) { const c = Math.cos(a * k), sn = Math.sin(a * k), rx = ux * c - uy * sn, ry = ux * sn + uy * c; if (ok(b.x + rx * st, b.y + ry * st)) { nx = b.x + rx * st; ny = b.y + ry * st; b.lach = k; xong = true; break; } } if (xong) break; }
        if (!xong) return 0;
      }
      else return 0;
    }
    const m = Math.hypot(nx - b.x, ny - b.y);
    if (Math.abs(nx - b.x) > st * 0.25) b.face = nx > b.x ? 1 : -1;     // quay mặt theo hướng đi ngang
    b.x = nx; b.y = ny;
    return m;
  }

  function chonDich(b) {             // chọn điểm lang thang quanh nhà, đường thẳng tới đó không được vướng vật cản
    const L = b.L, D = b.dan;
    for (let k = 0; k < 6; k++) {
      const a = rnd(0, Math.PI * 2), r = D ? rnd(R_LANG, R_LANG * 3.5) : rnd(R_LANG * 0.25, R_LANG);
      const tx = (D ? b.x : b.hx) + Math.cos(a) * r, ty = (D ? b.y : b.hy) + Math.sin(a) * r * 0.7;   // ép dẹt theo trục dọc cho hợp nhìn 3/4; thú có đàn: đi tự do quanh chỗ đang đứng, trong vòng nhà
      let ok = trong(L, tx, ty) && (!D || Math.hypot(tx - D.cx, ty - D.cy) <= D.r * 0.95);
      const d = Math.hypot(tx - b.x, ty - b.y), n = Math.ceil(d / 8);
      for (let i = 1; ok && i < n; i++) ok = trong(L, b.x + (tx - b.x) * i / n, b.y + (ty - b.y) * i / n);
      if (ok) { b.tx = tx; b.ty = ty; return true; }
    }
    return false;
  }

  function spawn(id, x, y, face, dan, ta, cungL) {   // ta (tuỳ chọn): {h: 0..1} = con này là tinh anh   // dan (tuỳ chọn): {cx, cy, r} = vòng nhà chung của đàn (Đồng Cỏ 2b); không có thì thú dùng nhà riêng như B0
    if (!LOAI[id]) { console.warn('thu: không có loài', id); return null; }
    const L = cungL || (ta ? (ta.tl ? loaiTL(id) : loaiTA(id)) : LOAI[id]), g = G();
    if (x === undefined && g) { x = g.pl.x + g.pl.face * 110; y = g.pl.y; }
    if (face === undefined) face = g && x < g.pl.x ? 1 : -1;       // mặc định quay về phía người chơi
    // st: 'dung' (nghỉ) / 'di' (lang thang tới điểm tx,ty) / 'nhin' (đứng quay về phía người) / 've' (chạy về nhà); fr: khung hàng chạy (số thực); w: hẹn giờ nghỉ; stk: thời gian kẹt
    // B0.4: st thêm 'bao' (báo hiệu, vùng đỏ đậm dần) / 'ra' (ra đòn); kind 'danh'|'kn'; q = giờ trong pha; T = thời gian báo; D = thời gian ra đòn; cdD/cdK = hẹn giờ đòn thường / kỹ năng; z = vùng đỏ (tạo 1 lần, tái dùng)
    const b = { id, L, ta: ta || null, tanS: 0, hetT: 0, x, y, hx: x, hy: y, face, hp: 0, hpMax: 0, st: 'dung', t: 0, fr: 0, w: rnd(NGHI_S[0], NGHI_S[1]), tx: x, ty: y, stk: 0,
      kind: 'danh', q: 0, T: 0, D: 0, cdD: rnd(0.8, 1.6), cdK: rnd(1.5, 3.5), z: { on: false, h: '', x: 0, y: 0, a: 0, half: 0, R: 0, len: 0, w: 0, fl: 0, n: 1, sp: 0 },
      gian: false, boCuoc: false, tre: 0, dau: 0, dan: dan || null,
      fl: 0, kbT: 0, kbx: 0, kby: 0, hpT: 0,
      x0: x, y0: y, al: 1, hoiT: 0, gk: null,      // B0.6: x0,y0 = chỗ hồi sinh; al = độ đậm (chết mờ dần / hồi sinh hiện dần); hoiT = giờ hồi sinh; gk = ô lưới đang ở
      dv: null, dzv: null,                         // phần tử danh sách vẽ, tạo 1 lần (không cấp phát mỗi khung)      // B0.5: fl = giờ nháy trắng; kbT,kbx,kby = đẩy lùi; hpT = giờ còn hiện thanh máu
      mo: 1, vetD: 0, ngx: 0, ngy: 0, pb: 0, ci: 0, cur: null, z0: null, nChuoi: 1, xaT: 0, hat: L.hat ? Array.from({ length: L.hat }, () => ({ t: -1, kieu: 0, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, rot: 0, vr: 0, s: 5, life: 1 })) : null, hatN: 0, laT: 0, kx: 0, ky: 0,   // B0+ nâng cấp 11/12/2026: ci/cur/z0/nChuoi = đòn CHUỖI nhiều nhịp; xaT = giờ chờ xả bông (Cừu); hat = hạt lá/bông bay; kx,ky = chỗ bắt đầu pha kết (nảy lùi)
      dong: null, pha: null, vfxDap: null, ox: 0, oy: 0, ang: 0, dlen: 0, lx: 0, ly: 0, daTrung: false, landed: false, tl: -1, zH: 0, sx: 1, sy: 1 };   // B0.4c: dong/pha của đòn đang dùng; ox,oy = chỗ bắt đầu ra đòn; ang,dlen = hướng + độ dài lao; lx,ly = điểm đáp; tl = giờ từ lúc đáp (-1 = không); zH = độ cao khi nhảy; sx,sy = co giãn   // B0.4b: gian = đang đuổi người; boCuoc = đang về nhà sau khi bỏ cuộc; tre = trễ trước khi đuổi; dau = giờ hiện "!"
    ganChiSo(b);
    b.nd = rnd(0, NGU_DAN_S); b.ngu = false; b.nguA = 0; b.thucT = 0; b.lenT = -1;
    b.fve = () => ve(b); b.fz = () => veVung(b);     // tạo 1 lần để mỗi khung không phải tạo hàm mới
    b.cm = null; b.cmOn = false; b.cmA = 0;      // chảy máu (Rìu): mảng tầng tạo lười lúc trúng lần đầu
    b.cayT = 0; b.cayX = 0; b.cayY = 0; b.cv = { z: 0, f: () => veCay(b) };   // cây con (kn.cayCon)
    b.vetT = 0; b.vet = L.kn && L.kn.vetNham ? Array.from({ length: VET_N }, (_, i) => { const o = { x: 0, y: 0, z: 0, f: () => veVet(b, o, i) }; return o; }) : null;   // vệt dung nham (tạo 1 lần)
    b.bb = L.kn && L.kn.cayCon ? [0, 1, 2].map(() => ({ t: -1, x0: 0, y0: 0, x1: 0, y1: 0, no: false })) : null;   // bong bóng đang bay (tạo 1 lần)
    b.bbN = 0; b.bbW = 0; b.bbI = 0; b.bbv = b.bb ? { z: 1e9 - 3, f: () => veDanCay(b) } : null;
    b.dv = { z: 0, f: b.fve }; b.dzv = { z: 1e9 - 4, f: b.fz };   // vùng đỏ: trên sàn quảng trường + mọi vật tĩnh, dưới tàn lửa/hiệu ứng bay
    if (cungL) return b;
    beasts.push(b); luoiDat(b);
    return b;
  }


  // ---- B0.6: LƯỚI KHÔNG GIAN (mỗi ô = mảng thú, chỉ dời ô khi thú đi qua ranh ô) ----
  const luoi = new Map();
  const oKey = (cx, cy) => (cx + 1024) * 4096 + (cy + 1024);
  function luoiDat(b) {              // đặt / dời b vào đúng ô theo vị trí hiện tại
    const k = oKey(Math.floor(b.x / LUOI), Math.floor(b.y / LUOI));
    if (k === b.gk) return;
    if (b.gk !== null) { const a = luoi.get(b.gk); if (a) { const i = a.indexOf(b); if (i >= 0) { a[i] = a[a.length - 1]; a.pop(); } } }
    let a = luoi.get(k); if (!a) luoi.set(k, a = []);
    a.push(b); b.gk = k;
  }
  function luoiLay(l, t, r, bt, out) {   // đổ các thú trong ô giao với hình chữ nhật vào out (mảng tái dùng), trả về số con
    out.length = 0;
    const c0 = Math.floor(l / LUOI), c1 = Math.floor(r / LUOI), r0 = Math.floor(t / LUOI), r1 = Math.floor(bt / LUOI);
    for (let cx = c0; cx <= c1; cx++) for (let cy = r0; cy <= r1; cy++) {
      const a = luoi.get(oKey(cx, cy)); if (!a) continue;
      for (let i = 0; i < a.length; i++) out.push(a[i]);
    }
    return out.length;
  }
  const thuc = [], quanh = [], nhin = [];   // mảng tái dùng: thú thức (cập nhật) / thú quanh điểm đánh / thú trong màn hình (vẽ)
  let tNow = 0, vL = 0, vT = 0, vR = -1, vB = -1;   // đồng hồ chung; khung nhìn lần vẽ gần nhất (render() gọi dyn)
  const songDuoc = b => b.st !== 'chet' && b.st !== 'an' && !(b.tanS > 0);   // tanS > 0: tinh anh đang tan lúc bình minh (không đánh trúng, không nhắm)

  function chet(b, g) {                // (bỏ trạng thái ẩn bóng)
    if (b.cmOn && G().riuHa) G().riuHa();   // Khát Máu: hạ địch đang chảy máu
    b.mo = 1; xoaChay(b);
    if (b.ta) { if (b.ta.tl) ghiTlChet(b.dan.id); else ghiTaChet(b.dan.id); }
    if (window.NHIEMVU) { NHIEMVU.bao('giet', b.id, 1);       // nhiệm vụ: hạ thú (ten = id loài, vd 'slime')
      if (window.PET && window.PET.mang && b !== window.PET.mang) NHIEMVU.bao('giet', 'quai', 1); }   // D2: hạ quái bất kỳ KHI ĐANG MANG THÚ
    if (window.KHOACONG && b.L && b.L.boss) KHOACONG.bossHa(b.id, b.L.vung);   // khoacong.js: đếm 4 boss mỗi vùng để mở cổng
    if (window.NHIEMVU && b.L && b.L.boss && b.L.vung === 'rung-ram') NHIEMVU.bao('giet', 'bossrung', 1);   // NV12: hạ 1 boss Rừng Rậm bất kỳ
    if (window.nhanKinhNghiem) window.nhanKinhNghiem(b);   // thưởng kinh nghiệm cho người chơi
    if (window.TIEN) TIEN.roi(b);                          // vỏ sò / Amber (tien.js)
    if (window.ROT) ROT.roi(b, CS_CAP_LOAI[b.id]);       // rớt trang bị (rot.js)
    chet0(b, g);
  }
  function chet0(b, g) {                // hết máu: hủy đòn đang dùng (kể cả vùng đỏ đang báo), nháy trắng, co + mờ dần + bụi
    b.phanCho = 0; b.st = 'chet'; b.q = 0; b.z.on = false; b.gian = false; b.boCuoc = false; b.dau = 0; b.kbT = 0; b.tl = -1;
    b.zH = 0; b.sx = b.sy = 1; b.hpT = 0; b.fl = NHAY_TRANG_S; b.xaT = 0; xoaCay(b);
    if (g.puff) { const L = b.L, r = L.cao * 0.3; g.puff(b.x, b.y, L.cao * 0.5, 0.5, 0, -10); g.puff(b.x - r, b.y, L.cao * 0.4, 0.45, -28, -6); g.puff(b.x + r, b.y, L.cao * 0.4, 0.45, 28, -6); }
  }
  function hoiSinh(b, L, g) {          // về chỗ cũ, đầy máu, hiện dần
    xoaCay(b);
    b.x = b.hx = b.x0; b.y = b.hy = b.y0; ganChiSo(b); b.st = 'dung'; b.w = rnd(NGHI_S[0], NGHI_S[1]); b.fr = 0; b.q = 0;
    b.al = 0; b.fl = 0; b.cdD = rnd(0.8, 1.6); b.cdK = rnd(1.5, 3.5); b.stk = 0; b.ngu = false; b.nguA = 0; b.thucT = 0; b.hpT = 0;
    luoiDat(b);
    if (g.puff) g.puff(b.x, b.y, L.cao * 0.45, 0.4, 0, -8);
  }

  // ---- NGÀY ĐÊM BƯỚC 3b (THIET_KE_NGAY_DEM.md mục 3): mọi thú thường NGỦ trong đêm sâu, chỉ thức khi bị đánh. Boss không ngủ. ----
  const NGU_DAN_S = 20;            // vào / hết đêm sâu: cả bầy ngủ dần / thức dần trong bấy nhiêu giây (mỗi con lệch 1 nhịp ngẫu nhiên b.nd)
  const NGU_LAI_S = 10;            // bị đánh thức, hết giao tranh bấy nhiêu giây thì ngủ lại (nếu còn đêm sâu)
  const THUC_DAN_O = 12;           // đánh 1 con đang ngủ: cả đàn trong bán kính này (ô) thức theo
  const MAT_NGUOI_O = 25;          // đêm sâu: người cách con thú quá bấy nhiêu ô thì nó bỏ cuộc
  const LEN_THEM = 0.3;            // đánh lén: đòn đầu lên thú đang ngủ +30%
  function gioNgu(b, L, G0) {      // con này có đang trong giờ ngủ không (tính theo đồng hồ chung, đúng cả với thú ngoài màn hình vừa được cập nhật lại)
    if (!G0 || L.boss || L.tl) return false;     // boss và thủ lĩnh không ngủ
    const qua = (G0.phut - G0.p.a) * 60;
    return G0.doan === 'dem-sau' ? qua >= b.nd : G0.doan === 'dem-muon' && qua < b.nd;
  }
  function capNhatNgu(b, L, dt, G0) {
    if (!gioNgu(b, L, G0)) { b.ngu = false; b.thucT = 0; }
    else if (b.gian || b.boCuoc || b.st === 'bao' || b.st === 'ra' || b.st === 'ket' || b.st === 'duoi' || b.hpT > 0 || b.xaT > 0 || b.cmOn || b.cayT > 0 || b.bbN > 0) { b.ngu = false; b.thucT = NGU_LAI_S; }   // đang giao tranh: thức
    else if (b.thucT > 0) b.thucT -= dt;
    else if (!b.ngu && b.st !== 've' && !(b.kbT > 0) && !(b.dayT > 0)) { b.ngu = true; b.st = 'dung'; b.fr = 0; b.dau = 0; }
    b.nguA = Math.max(0, Math.min(1, b.nguA + (b.ngu ? dt : -dt * 3)));         // nằm xuống 1 s, bật dậy 0,33 s (chỉ hình)
  }
  function danhThuc(b) {           // đánh trúng con đang ngủ: nó + cả đàn trong bán kính THUC_DAN_O ô thức, đánh trả
    const R = THUC_DAN_O * G().TILE;
    const thuc1 = o => { o.ngu = false; o.thucT = NGU_LAI_S; o.lenT = tNow; };   // lenT: các con cùng trúng 1 đòn đánh lan đều được tính đánh lén
    thuc1(b);
    if (!b.dan) return;
    for (const o of beasts) if (o !== b && o.dan === b.dan && o.ngu && songDuoc(o) && Math.hypot(o.x - b.x, o.y - b.y) <= R) { thuc1(o); noiGian(o, 0); }
  }

  // ---- B0.4b: ĐUỔI THEO + KÉO ĐÀN ----
  function trongDan(b, g) {
    if (g.pl.act === 'death') return false;
    if (b.dan) return Math.hypot(g.pl.x - b.dan.cx, g.pl.y - b.dan.cy) <= b.dan.r;       // 2b: phạm vi = vòng nhà chung của đàn
    return Math.hypot(g.pl.x - b.hx, g.pl.y - b.hy) <= R_DAN;
  }

  function noiGian(b, tre) {           // thú bắt đầu đuổi người (không làm gì nếu đang đuổi, hoặc người ở ngoài phạm vi đàn)
    const g = G();
    if (b.gian || !trongDan(b, g)) return false;
    b.gian = true; b.boCuoc = false; b.tre = tre || 0; b.dau = DAU_S; b.stk = 0;
    if (b.st !== 'bao' && b.st !== 'ra' && b.st !== 'ket') b.st = 'duoi';
    b.cdD = Math.min(b.cdD, 0.3);
    return true;
  }

  function thoiGian(b) {               // bỏ cuộc: về nhà, trên đường về không tự kích lại
    if (b.laCung) { cungVe0(b, G()); return; }
    b.gian = false; b.boCuoc = true; b.st = 've'; b.stk = 0; b.z.on = false;
    if (b.dan) { b.hx = b.dan.cx; b.hy = b.dan.cy; }               // 2b: chạy một mạch về TRUNG TÂM vòng nhà (bất tử, hồi đầy máu khi tới)
  }

  function biDanh(b) {                 // người đánh trúng b: CHỈ b đuổi (bỏ kéo đàn 10/12/2026; sau này vũ khí đánh lan thì các con trúng đòn tự đuổi)
    noiGian(b, 0);
    if (b.ta) huGoi(b);                // tinh anh bị đánh = hú gọi cả đàn
  }
  function huGoi(b) {                  // BƯỚC 5: cả đàn thức dậy, lao vào, +20% công trong TA_HU_S giây (mỗi lần tinh anh bị đánh làm mới lại)
    if (!b.dan) return;
    let moi = 0;
    for (const o of beasts) {
      if (o === b || o.dan !== b.dan || o.ta || !songDuoc(o) || o.boCuoc) continue;
      if (!(o.huT > 0)) { moi++; baoNt(o, '+20% công', '#ff9a4a'); }
      o.huT = TA_HU_S;
      if (o.ngu) { o.ngu = false; o.thucT = NGU_LAI_S; o.lenT = 0; }
      noiGian(o, 0.3);
    }
    if (moi) baoNt(b, 'Hú gọi!', '#ffd54a');
  }
  // đẩy lùi người chơi (tinh anh tầm gần): game.js chưa có API đẩy người từ thú nên thu.js tự dịch pl theo `g.blocked`, ngắn (TA_DAY_S)
  const epN = { t: 0, vx: 0, vy: 0 };
  function dayNguoi(b, g) {
    const p = g.pl; if (p.act === 'death') return;
    const dx = p.x - b.x, dy = p.y - b.y, d = Math.hypot(dx, dy) || 1;
    epN.t = TA_DAY_S; epN.vx = dx / d * TA_DAY_PX / TA_DAY_S; epN.vy = dy / d * TA_DAY_PX / TA_DAY_S;
  }
  function capNhatDayNguoi(g, dt) {
    if (!(epN.t > 0)) return;
    const p = g.pl; if (p.act === 'death') { epN.t = 0; return; }
    const s = Math.min(epN.t, dt); epN.t -= s;
    const nx = p.x + epN.vx * s, ny = p.y + epN.vy * s;
    if (!g.blocked(nx, p.y)) p.x = nx;
    if (!g.blocked(p.x, ny)) p.y = ny;
  }

  // ---- B0.5: SỐ BAY (mảng tạo sẵn, tái dùng) ----
  const so = []; for (let i = 0; i < SO_MAX; i++) so.push({ t: -1, x: 0, y: 0, txt: '', mau: '' });
  let soIdx = 0;
  function bay(x, y, txt, mau) { const o = so[soIdx]; soIdx = (soIdx + 1) % SO_MAX; o.t = 0; o.x = x + rnd(-6, 6); o.y = y; o.txt = txt; o.mau = mau; }
  function veSo() {
    const ctx = G().ctx;
    ctx.save(); ctx.font = 'bold 26px Tiny5, sans-serif'; ctx.textAlign = 'center'; ctx.lineWidth = 5; ctx.strokeStyle = '#1a0a04';
    for (const o of so) {
      if (o.t < 0) continue;
      const p = o.t / SO_BAY_S, yy = o.y - 34 * (1 - (1 - p) * (1 - p));      // bay lên nhanh rồi chậm
      ctx.globalAlpha = p < 0.6 ? 1 : Math.max(0, 1 - (p - 0.6) / 0.4);
      ctx.strokeText(o.txt, o.x, yy); ctx.fillStyle = o.mau; ctx.fillText(o.txt, o.x, yy);
    }
    ctx.restore();
  }

  // ---- CHỮ BÁO NỘI TẠI trên đầu thú (mỗi loại chữ tối đa 1 lần / 1,2 s mỗi con) + PHẢN ĐÒN, CHOÁNG của khiên ----
  function baoNt(b, ten, mau) {
    const g = G(); if (!g.chuNoi) return;
    const m = b.ntBao || (b.ntBao = {}); if (tNow - (m[ten] ?? -9) < 1.2) return;
    m[ten] = tNow; g.chuNoi(b.x, b.y - b.L.cao - 64, ten, mau);
  }
  function phanDon(b, dm) { if (songDuoc(b) && !b.boCuoc) b.phanCho = (b.phanCho || 0) + Math.max(1, Math.round(dm)); }   // trừ máu ở khung sau (đang giữa đòn của chính nó, chết ngay sẽ bị đòn ghi đè trạng thái)
  // CUỒNG NỘ (17/12/2026): boss dưới 50% máu KHÁNG MỘT PHẦN: mọi hiệu ứng khống chế / suy yếu chỉ còn CN_HE hiệu lực (choáng ngắn lại, làm chậm, đẩy lùi, dấu / Thợ Săn, giảm Thủ, Phá Giáp, Giáp Nứt). Chảy máu của Rìu tính đủ.
  const CN_HE = 0.5;
  const cuongNo = b => !!(b && b.L && b.L.boss && b.hpMax > 0 && b.hp < b.hpMax * 0.5);
  const heCN = b => cuongNo(b) ? CN_HE : 1;
  function datChoang(b, giay) { giay *= heCN(b); b.tre = Math.max(b.tre || 0, giay); b.choangHet = Math.max(b.choangHet || 0, tNow + giay); }
  const SONG_R = 150;
  function diaChan(tam, giay, k) {      // Địa Chấn (Tuyệt kỹ Búa): choáng lan sang địch trong 150 px; con bị lan KHÔNG lan tiếp
    for (const e of beasts) if (e !== tam && songDuoc(e) && !e.boCuoc && Math.hypot(e.x - tam.x, e.y - tam.y) <= SONG_R + e.L.cao * 0.25) datChoang(e, giay);
    if (!k.daSong && G().buaSong) { k.daSong = true; G().buaSong(tam.x, tam.y, SONG_R); }   // mỗi đòn chỉ vẽ 1 vòng
  }
  function choangThu(b, giay) { if (!songDuoc(b) || b.boCuoc) return; datChoang(b, giay); baoNt(b, 'Choáng!', '#ffe066'); }
  function apPhan(b, L, g) {                  // trả true nếu thú chết
    const dm = b.phanCho; b.phanCho = 0;
    if (b.boCuoc) return false;
    b.hp = Math.max(0, b.hp - dm); b.hpT = THANH_MAU_S; bay(b.x, b.y - L.cao - 20, '-' + gon(dm), '#bfe8ff'); baoNt(b, 'Phản đòn', '#bfe8ff');
    if (b.hp <= 0) { chet(b, g); return true; }
    b.fl = NHAY_TRANG_S; return false;
  }
  // Bão cát (game.js): đòn của người có thể HỤT: không mất máu, không kèm chảy máu / đẩy / choáng
  function hutBui(b) { const g = G(); if (!g.hutDon || Math.random() >= g.hutDon()) return false; baoNt(b, 'Hụt', '#e8d2a0'); return true; }
  let nguonDon = '', xgThem = 0;             // Thông thạo Thương: nguồn đòn đang gây (k.nguon) + xuyên giáp riêng của đòn (k.xg)
  const xgThuong = b => { const c = G().thuongTT && G().thuongTT(); return c && b.hp < b.hpMax * (0.4 + 0.05 * c.noiTai / 5) ? 0.15 * c.r1 / 5 : 0; };   // Xuyên Tâm
  let ktBo = false;                          // đòn của Kiếm Thánh (Thông thạo): không tính vào chuỗi chí mạng
  function trungDon(b, L, x, y, dame, crit) {
    let nt1 = null, lh = 0, lan = 0;         // Thông thạo Dao: lh = sát thương lần Liên Trảm kích hoạt thêm (Liên Hoàn), lan = sát thương lan sang xung quanh (Vạn Dao)
    if (dame === undefined && crit === undefined) {     // đòn thường của người: chí mạng + NỘI TẠI vũ khí (assets/vu-khi/chiso.js, chỉ đòn thường)
      const P = G().pl, nt = P.vkNt, lo = nt && nt.loai;
      crit = Math.random() < (P.vkCrit || 0); dame = DON_CHUAN;
      if (crit) dame *= lo === 'kiem' ? nt.critX + (G().ktCritX ? G().ktCritX() : 0) : 1.5;         // Kiếm - Sắc Bén (+ nội tại Thông thạo)
      if (crit && lo === 'kiem') nt1 = ['Sắc Bén', '#ffd24a'];
      if (lo === 'kiem' && G().ktDonKe) { const m = G().ktDonKe(); if (m > 1) { dame *= m; if (!nt1) nt1 = ['Nhất Thiểm', '#9fe8ff']; } }   // Nhất Thiểm cấp 5: đòn thường kế +30%
      if (lo === 'dao') { if (!(tNow - (b.daoT || 0) < 2.5)) b.daoN = 0; b.daoT = tNow; if (++b.daoN >= 3) {   // Đao - Liên Trảm: nhát thứ 3 liên tiếp (+ nội tại Thông thạo: thêm tối đa +40%)
        b.daoN = 0; const tc = G().daoTT ? G().daoTT() : null;
        dame *= 1 + nt.them + (tc ? 0.4 * tc.noiTai / 5 : 0); nt1 = ['Liên Trảm', '#ff9a4a'];
        if (tc && tc.r1 > 0 && Math.random() < 0.25 * tc.r1 / 5) lh = dame;          // Liên Hoàn: 25% tự kích hoạt thêm 1 lần
        if (tc && tc.tuyetKy) lan = dame * 0.4 * (lh ? 2 : 1);                         // Vạn Dao: lan 40% sát thương (mỗi lần kích hoạt) sang địch xung quanh
      } }
      else if (lo === 'thuong') { const tc = G().thuongTT ? G().thuongTT() : null, k = tc ? tc.noiTai / 5 : 0;
        if (b.hp < b.hpMax * (nt.nguong + 0.05 * k)) { dame *= 1 + nt.them + 0.3 * k; nt1 = ['Kết Liễu', '#ff7ad0']; } }   // Thương - Kết Liễu
    }
    { const P = G().pl; if (P.cungAnT > 0) { dame = (dame || DON_CHUAN) * (1 + P.cungAnK); P.cungAnT = 0; baoNt(b, 'Phục kích', '#c9a8ff'); } }
    { const P = G().pl; if (P.cungSTT > 0) dame = (dame || DON_CHUAN) * (1 + P.cungSTK); }
    const len = b.ngu || b.lenT === tNow;                             // đánh lén thú đang ngủ
    let dm = Math.round(satThuong(b, (dame || DON_CHUAN) * (b.giapT > 0 ? 1 + (b.giapK - 1) * heCN(b) : 1) * rnd(0.9, 1.1)) * (len ? 1 + LEN_THEM : 1)), mauSo = crit ? '#ffd24a' : '#ffffff', chuSo = '-' + gon(dm) + (crit ? '!' : '');
    const dau = b.y - L.cao - 20;      // trên thanh máu
    if (b.boCuoc || (b.dong === 'ngam' && b.st === 'ra' && !b.landed)) { bay(b.x, dau, 'Miễn', '#d8e4ee'); return; }   // bỏ cuộc về nhà hoặc đang độn thổ lướt ngầm
    const tt = G().thuongTT ? G().thuongTT() : null, dm15 = !!(tt && tt.tuyetKy), cung = L.boss || b.ta;   // Đoạt Mệnh
    if (dm15 && cung && b.hp < b.hpMax * 0.15) { dm *= 3; chuSo = '-' + gon(dm) + '!'; }              // boss / tinh anh / thủ lĩnh: chịu 3 lần đòn
    if (!ktBo && G().kiemDon) G().kiemDon(!!crit);   // báo game.js (Thông thạo Kiếm): có đòn trúng, chí mạng hay không
    if (len) baoNt(b, 'Đánh lén', '#c9b8ff');
    else if (nt1) baoNt(b, nt1[0], nt1[1]);
    if (b.ngu) danhThuc(b);
    mtKhoa(b);                         // đang đánh con này: khóa mục tiêu, không tự nhảy sang con khác
    b.hp = Math.max(0, b.hp - dm);
    if (dm15 && !cung && b.hp > 0 && b.hp < b.hpMax * 0.15) { b.hp = 0; baoNt(b, 'Đoạt Mệnh', '#ff4a8a'); }   // thú thường: kết liễu ngay
    const lanRa = () => { if (lan > 0) nguoiGayVung({ t: 'tron', x: b.x, y: b.y, r: 90 }, lan, new Set([b]), 0, 1); };   // Vạn Dao: vòng r 90 px quanh con bị chém (không chí mạng, bỏ con đó)
    if (b.hp <= 0) { bay(b.x, dau, chuSo, mauSo); chet(b, G()); if (G().thuongHa) G().thuongHa(nguonDon); lanRa(); return; }
    b.fl = NHAY_TRANG_S; b.hpT = THANH_MAU_S;
    bay(b.x, dau, chuSo, mauSo);
    const moving = b.st === 'bao' || b.st === 'ra';                     // đang báo hiệu / ra đòn: không đẩy lùi (giữ đúng vùng đỏ đã khóa + đường lao/nhảy)
    if (!moving) { const dx = b.x - x, dy = b.y - y, d = Math.hypot(dx, dy) || 1; b.kbx = dx / d; b.kby = dy / d; b.kbT = DAY_LUI_S; }
    cungMuc = b; cungMucT = tNow;                                        // thú cưng đánh theo con chủ vừa đánh trúng
    biDanh(b);                                                           // thú hiền bị đánh thì đuổi theo (B0.4b)
    lanRa();
    if (lh > 0) { baoNt(b, 'Liên Hoàn', '#ff9a4a'); trungDon(b, L, x, y, lh, false); }   // lần Liên Trảm thứ hai (dame cho sẵn nên không đếm lại nhát thứ 3)
  }

  // ---- CHẢY MÁU (12/12/2026, Rìu): sát thương theo thời gian lên thú. Tối đa 4 tầng/con (mảng cố định, tạo 1 lần). Mỗi 1 s trừ tổng dps các tầng còn hạn, hiện số đỏ + thanh máu.
  // key: cùng key thì LÀM MỚI tầng cũ (không cộng dồn); xep = true: luôn thêm tầng mới (Toàn Phong Phủ, tối đa 4, đầy thì ghi đè tầng sắp hết hạn nhất). Thú về nhà / độn thổ / đã chết: miễn.
  function xoaChay(b) { if (b.cm) for (const q of b.cm) q.t = 0; b.cmOn = false; b.cmA = 0; }
  function chayMau(b, giay, dps, key, xep) {
    if (!(giay > 0) || !(dps > 0) || b.hp <= 0 || b.st === 'chet' || b.st === 'an' || b.boCuoc || (b.dong === 'ngam' && b.st === 'ra' && !b.landed)) return;
    const tc = G().riuTT ? G().riuTT() : null;   // Thông thạo Rìu (null = không cầm Rìu)
    let max = 4;
    if (tc) { dps *= 1 + 0.4 * tc.noiTai / 5; giay += 1.5 * tc.r1 / 5; max += Math.round(2 * tc.r1 / 5); }   // Xuất Huyết +40% | Vết Thương Sâu: 6 tầng, +1,5 s
    const cm = b.cm || (b.cm = []);
    while (cm.length < max) cm.push({ t: 0, d: 0, k: '' });
    const c = cm.slice(0, max);
    let o = null;
    if (!xep && key) for (const q of c) if (q.t > 0 && q.k === key) { o = q; break; }
    if (!o) for (const q of c) if (q.t <= 0) { o = q; break; }
    if (!o) { o = c[0]; for (const q of c) if (q.t < o.t) o = q; }
    if (!b.cmOn) { b.cmOn = true; b.cmA = 0; }
    o.t = giay; o.d = dps; o.k = xep ? '' : (key || '');
    if (tc && tc.tuyetKy && c.every(q => q.t > 0) && hangNo.indexOf(b) < 0) hangNo.push(b);   // Huyết Nộ: đủ tầng thì xếp hàng nổ (xử lý ở noMauXuLy, ngoài vòng lặp đang đánh)
  }
  const hangNo = [], NO_MAU_R = 90, NO_MAU_LAN = 0.5;
  function noMauXuLy() {       // Huyết Nộ: gây toàn bộ phần chảy máu CÒN LẠI (dps x giây còn) lên con đó, lan 50% ra xung quanh. Trả về chỗ vừa nổ để game.js vẽ.
    if (!hangNo.length) return null;
    const P = G().pl, cho = [];
    for (const b of hangNo.splice(0)) {
      if (!songDuoc(b) || b.boCuoc || !b.cm) continue;
      let tong = 0; for (const q of b.cm) if (q.t > 0) tong += q.d * q.t;
      if (!(tong > 0)) continue;
      const x = b.x, y = b.y;
      baoNt(b, 'Huyết Nộ', '#ff3b30');
      ktBo = true; trungDon(b, b.L, P.x, P.y, tong, false); ktBo = false;
      xoaChay(b);
      nguoiGayVung({ t: 'tron', x, y, r: NO_MAU_R, ktBo: true }, tong * NO_MAU_LAN, new Set([b]), 0, 1);
      cho.push({ x, y, r: NO_MAU_R });
    }
    return cho;
  }
  function lamCham(x, y, r, giay, he) {   // làm chậm thuần (không sát thương): Phi Thương cấp 5
    for (const b of beasts) if (songDuoc(b) && !b.boCuoc && Math.hypot(b.x - x, b.y - y) <= r + b.L.cao * 0.25) { b.chamK = b.chamT > 0 ? Math.min(b.chamK, he) : he; b.chamT = Math.max(b.chamT || 0, giay); }
  }
  function dauDs() {   // Thông thạo: quái đang mang dấu Thập Tự / Thợ Săn (game.js vẽ trên đầu)
    const r = [];
    for (const b of beasts) if (songDuoc(b) && !b.boCuoc && (b.ktDauHet > tNow || b.sanHet > tNow)) r.push({ x: b.x, y: b.y - b.L.cao - 34, dau: (b.ktDauHet || 0) - tNow, san: (b.sanHet || 0) - tNow });
    return r;
  }
  function coChayMau(x, y, r) { return beasts.some(b => songDuoc(b) && b.cmOn && Math.hypot(b.x - x, b.y - y) <= r + b.L.cao * 0.25); }   // Thiên Phủ cấp 5
  function capNhatChay(b, L, dt, g) {          // mỗi khung (thu.js update): đếm giờ các tầng, mỗi 1 s trừ máu
    if (b.st === 'an' || b.st === 'chet' || b.boCuoc || !b.cm) { xoaChay(b); return; }
    b.cmA += dt; const tick = b.cmA >= 1; if (tick) b.cmA -= 1;
    let tong = 0, on = false;
    for (const q of b.cm) if (q.t > 0) { on = true; if (tick) tong += q.d; q.t -= dt; }
    if (tick && tong > 0) {
      tong = satThuong(b, tong);
      b.hp = Math.max(0, b.hp - tong); b.hpT = THANH_MAU_S; bay(b.x, b.y - L.cao - 20, '-' + gon(tong), '#e8453a');
      if (b.hp <= 0) { chet(b, g); return; }
    }
    if (!on) b.cmOn = false;
  }
  function veGiotMau(b, ctx, L) {              // giọt máu đỏ rơi trên thú đang chảy máu (vẽ bằng code, không ảnh; nhiều tầng thì nhiều giọt hơn)
    let m = 0; for (const q of b.cm) if (q.t > 0) m++;
    if (!m) return;
    const n = 2 + m, top = b.y - (L.bay || 0) - L.cao * 0.9;
    ctx.save(); ctx.fillStyle = '#c2231b';
    for (let i = 0; i < n; i++) {
      const ph = (tNow * 1.15 + i / n) % 1, x = b.x + Math.sin(i * 2.7 + 0.8) * L.cao * 0.2, y = top + (i % 3) * L.cao * 0.08 + ph * L.cao * 0.6;
      ctx.globalAlpha = b.al * (1 - ph * ph) * 0.95; ctx.beginPath(); ctx.ellipse(x, y, 1.7, 2.8, 0, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  function dayLui(b, L, dt) {          // đẩy lùi nhẹ theo thời gian, không đẩy vào vật cản
    const st = Math.min(b.kbT, dt); b.kbT -= dt;
    const v = DAY_LUI / DAY_LUI_S * (b.kbT / DAY_LUI_S + 0.3) * heCN(b), nx = b.x + b.kbx * v * st, ny = b.y + b.kby * v * st;
    if (trong(L, nx, ny)) { b.x = nx; b.y = ny; }
  }

  // ---- HÌNH NỘM TẬP LUYỆN (13/12/2026): khu luyện tập quảng trường (game.js đặt window.QT_NOM = [{x, y}]). Trúng thì hiện số sát thương (thủ 0, không chết, không phản đòn) để người chơi test dame.
  const NOM_THAN = 34;
  const nomDs = () => window.QT_NOM || [];
  function nomTrung(n, dame, crit) {
    if (window.NHIEMVU) NHIEMVU.bao('nom', 'Đánh');             // nhiệm vụ hình nộm: mỗi lần trúng tính 1
    if (dame === undefined) { crit = Math.random() < (G().pl.vkCrit || 0); dame = DON_CHUAN * (crit ? 1.5 : 1); }
    const dm = satThuong({ thu: 0, lv: G().pl.lv }, dame * rnd(0.9, 1.1));
    bay(n.x, n.y - 118, '-' + gon(dm) + (crit ? '!' : ''), crit ? '#ffd24a' : '#ffffff');
  }
  function nguoiDanh(x, y, ax, ay, tam, nuaGoc, rong, chay) {   // rong (tuỳ chọn, Thương 12/12/2026): nửa bề rộng DẢI THẲNG dài `tam` phía trước thay cho quạt. game.js gọi 1 lần mỗi đòn Đánh (đúng khoảnh khắc đòn chạm): quạt HIT_R phía trước người, mỗi đòn trúng mỗi con 1 lần
    const a = Math.atan2(ay, ax), trung = [], R = tam || HIT_R, m = R + 80, g = G(), NG = nuaGoc || NGUOI_NUA_GOC;   // nuaGoc: nửa góc quạt theo vũ khí (Đao 75 độ = quạt 150), không truyền = quạt 120   // tam: tầm theo vũ khí (Kiếm 95), không truyền = HIT_R
    luoiLay(x - m, y - m, x + m, y + m, quanh);
    for (const b of quanh) {
      if (!songDuoc(b)) continue;
      const L = b.L, than = L.cao * 0.25, dx = b.x - x, dy = b.y - y, d = Math.hypot(dx, dy), RR = b === mt.b ? R * 1.12 : R;   // con đang khóa được du di 12% tầm (thú vừa lùi / người vừa lướt)
      if (d > RR + than) continue;
      let da = Math.atan2(dy, dx) - a; da = Math.atan2(Math.sin(da), Math.cos(da));
      let ok;
      if (rong) { const ux = Math.cos(a), uy = Math.sin(a), u = Math.max(0, Math.min(RR, dx * ux + dy * uy)); ok = d <= than + PL_R || Math.hypot(dx - ux * u, dy - uy * u) <= rong + than; }   // dải: khoảng cách từ thú tới đoạn thẳng [người, người + R]
      else ok = d <= than + PL_R || Math.abs(da) <= NG;
      if (ok && !(g.chanTia && g.chanTia(x, y, b.x, b.y))) trung.push(b);   // có vật cản giữa người và thú thì không trúng
    }
    for (const b of trung) { if (hutBui(b)) continue; trungDon(b, b.L, x, y); if (chay && Math.random() < chay.xs && songDuoc(b) && !b.boCuoc) { chayMau(b, chay.giay, chay.dps, chay.key, chay.xep); baoNt(b, 'Xuất Huyết', '#ff5a4a'); } }   // chay (Rìu): xác suất gây chảy máu mỗi đòn thường
    for (const n of nomDs()) {                                   // hình nộm: cùng hình học quạt / dải như thú
      const dx = n.x - x, dy = n.y - y, d = Math.hypot(dx, dy); if (d > R + NOM_THAN) continue;
      let da = Math.atan2(dy, dx) - a; da = Math.atan2(Math.sin(da), Math.cos(da));
      let ok;
      if (rong) { const ux = Math.cos(a), uy = Math.sin(a), u = Math.max(0, Math.min(R, dx * ux + dy * uy)); ok = d <= NOM_THAN + PL_R || Math.hypot(dx - ux * u, dy - uy * u) <= rong + NOM_THAN; }
      else ok = d <= NOM_THAN + PL_R || Math.abs(da) <= NG;
      if (ok) { nomTrung(n); trung.push(n); }
    }
    return trung.length;
  }

  // KỸ NĂNG VŨ KHÍ (12/12/2026, Kiếm + Đao): game.js gọi mỗi lần kỹ năng chạm. k = {t:'tron', x, y, r} (hình tròn) | {t:'doan', x1, y1, x2, y2, w} (đoạn thẳng, w = nửa bề rộng) | {t:'quat', x, y, ax, ay, r, g, lui?} (hình quạt: hướng (ax, ay), tầm r, nửa góc g rad; lui = nhân lực đẩy lùi).
  // daTrung (Set, tuỳ chọn): con nào đã trúng thì bỏ qua (đạn xuyên / đòn lướt chỉ trúng mỗi con 1 lần). tiLeCrit 0..1 + nhanCrit: mỗi con tự tung chí mạng. Trả về số con trúng.
  function nguoiGayVung(k, dame, daTrung, tiLeCrit, nhanCrit) {
    const quat = k.t === 'quat', tron = k.t === 'tron' || quat, m = 80;
    const l = tron ? k.x - k.r - m : Math.min(k.x1, k.x2) - k.w - m, r = tron ? k.x + k.r + m : Math.max(k.x1, k.x2) + k.w + m;
    const t = tron ? k.y - k.r - m : Math.min(k.y1, k.y2) - k.w - m, bt = tron ? k.y + k.r + m : Math.max(k.y1, k.y2) + k.w + m;
    luoiLay(l, t, r, bt, quanh);
    const trung = [];
    for (const b of quanh) {
      if (!songDuoc(b) || (daTrung && daTrung.has(b))) continue;
      const than = b.L.cao * 0.25;
      let d, sx, sy;                                                                   // (sx, sy): điểm gần thú nhất của đòn, để kiểm vật cản chắn giữa
      if (tron) {
        d = Math.hypot(b.x - k.x, b.y - k.y) - k.r; sx = k.x; sy = k.y;
        if (quat && d + k.r > than + PL_R) { let da = Math.atan2(b.y - k.y, b.x - k.x) - Math.atan2(k.ay, k.ax); da = Math.atan2(Math.sin(da), Math.cos(da)); if (Math.abs(da) > k.g) continue; }   // quạt: thú sát người thì luôn trúng, xa hơn phải nằm trong góc
      }
      else {
        const vx = k.x2 - k.x1, vy = k.y2 - k.y1, L2 = vx * vx + vy * vy || 1, u = Math.max(0, Math.min(1, ((b.x - k.x1) * vx + (b.y - k.y1) * vy) / L2));
        sx = k.x1 + vx * u; sy = k.y1 + vy * u; d = Math.hypot(b.x - sx, b.y - sy) - k.w;
      }
      if (d <= than && !(G().chanTia && G().chanTia(sx, sy, b.x, b.y))) trung.push(b);   // có vật cản chắn thì không trúng
    }
    const ox = tron ? k.x : k.x1, oy = tron ? k.y : k.y1;
    if (k.mot && trung.length > 1) { trung.sort((p, q) => Math.hypot(p.x - ox, p.y - oy) - Math.hypot(q.x - ox, q.y - oy)); trung.length = 1; }   // tên trúng 1 con: lấy con gần nhất
    if (k.thu) return trung.length;                                                  // chỉ dò va chạm (Tên Nổ)
    for (const b of trung) {
      if (daTrung) daTrung.add(b);
      if (hutBui(b)) continue;
      const tcg = G().cungTT ? G().cungTT() : null;                                   // Thông thạo Cung: Mắt Ưng + Thợ Săn Bóng Đêm
      const san = !!(tcg && tcg.tuyetKy && k.mui && b.chamT > 0 && !(b.sanHet > tNow));   // mũi tên đầu vào địch đang bị ghim
      const c = san || Math.random() < (tiLeCrit || 0) + (tcg && b.chamT > 0 ? 0.075 * tcg.r1 / 5 : 0);
      if (k.xetDay) { k.xetDay = false; k.dayMau = b.hp >= b.hpMax; }              // Nỏ - Xuyên Tâm Tiễn: con đầu tiên còn đầy máu
      ktBo = !!k.ktBo; nguonDon = k.nguon || ''; xgThem = k.xg || 0; trungDon(b, b.L, ox, oy, Math.round(dame * (c ? (nhanCrit || 1.5) + (G().ktCritX ? G().ktCritX() : 0) : 1)), c); ktBo = false; nguonDon = ''; xgThem = 0;
      if (san && b.hp > 0 && songDuoc(b)) { b.sanHet = tNow + 5; baoNt(b, 'Thợ Săn', '#c9a8ff'); }   // đánh dấu 5 s: nhận thêm 20%
      if (k.dauAn && b.hp > 0 && songDuoc(b)) { b.ktDauHet = tNow + k.dauAn; baoNt(b, 'Dấu Thập Tự', '#ff8a8a'); }   // Thập Tự Trảm cấp 5: chịu thêm 15% sát thương mọi nguồn
      if (k.lui && b.kbT > 0) b.kbT *= k.lui;                                        // đẩy lùi mạnh hơn (Liệt Phong)
      if (k.chay) chayMau(b, k.chay.giay, k.chay.dps, k.chay.key, k.chay.xep);       // chảy máu (Rìu): k.chay = {giay, dps, key, xep}
      if (k.giamThu && b.hp > 0 && songDuoc(b)) { b.thuGiamHet = tNow + k.giamThu; baoNt(b, 'Giảm Thủ', '#c9a0ff'); }   // Tên Nổ cấp 5: Thủ -20%
      if (k.phaGiap && songDuoc(b)) { if (!(b.giapT > 0)) baoNt(b, 'Phá Giáp', '#c9a0ff'); }
      if (k.phaGiap) { b.giapT = k.phaGiap.giay; b.giapK = k.phaGiap.he; }              // PHÁ GIÁP (Nỏ): đòn SAU trong 3 s mạnh hơn 20%
      if (k.day && b.st !== 'bao' && b.st !== 'ra' && b.st !== 'chet') { const dx = b.x - ox, dy = b.y - oy, d = Math.hypot(dx, dy) || 1; b.kbT = 0; b.dayT = 0.18; b.dayX = dx / d * k.day / 0.18; b.dayY = dy / d * k.day / 0.18; if (k.ds) k.ds.push({ b, x: b.x, y: b.y, dx: dx / d, dy: dy / d }); }   // đẩy lùi k.day px (đang ra đòn thì không bị đẩy)
      if (k.no) k.no.push({ w: 'no', i: 5, t: 0, x: b.x, y: b.y });                  // hình nổ trên từng con (đợt cuối Nỏ Thần)
      if (k.cham && (!k.chamXs || Math.random() < k.chamXs)) { b.chamK = b.chamT > 0 ? Math.min(b.chamK, k.cham.he) : k.cham.he; b.chamT = Math.max(b.chamT || 0, k.cham.giay); k.procN = (k.procN || 0) + 1; if (k.chamXs && songDuoc(b)) baoNt(b, 'Ghim Chân', '#8fe0ff'); }                    // LÀM CHẬM (Cung - Lộn Tiễn): thú đi chậm còn `he` x tốc độ trong `giay` giây
      if (k.choang && (!k.choangXs || Math.random() < k.choangXs)) { datChoang(b, k.choang); if (k.choangXs && songDuoc(b)) baoNt(b, 'Chấn Động', '#ffe066'); const tb = G().buaTT ? G().buaTT() : null; if (tb && tb.tuyetKy) diaChan(b, k.choang, k); }                          // choáng (giây): thú đứng khựng, không đuổi không đánh (dùng `tre` có sẵn; Địa Thứ của Thương)
    }
    if (!k.thu) for (const n of nomDs()) {                       // hình nộm: mỗi đòn kỹ năng trúng 1 lần (daTrung)
      if (daTrung && daTrung.has(n)) continue;
      let d;
      if (tron) {
        d = Math.hypot(n.x - k.x, n.y - k.y) - k.r;
        if (quat && d + k.r > NOM_THAN + PL_R) { let da = Math.atan2(n.y - k.y, n.x - k.x) - Math.atan2(k.ay, k.ax); da = Math.atan2(Math.sin(da), Math.cos(da)); if (Math.abs(da) > k.g) continue; }
      } else {
        const vx = k.x2 - k.x1, vy = k.y2 - k.y1, L2 = vx * vx + vy * vy || 1, u = Math.max(0, Math.min(1, ((n.x - k.x1) * vx + (n.y - k.y1) * vy) / L2));
        d = Math.hypot(n.x - (k.x1 + vx * u), n.y - (k.y1 + vy * u)) - k.w;
      }
      if (d > NOM_THAN) continue;
      if (daTrung) daTrung.add(n);
      const c = Math.random() < (tiLeCrit || 0);
      nomTrung(n, Math.round(dame * (c ? nhanCrit || 1.5 : 1)), c);
      trung.push(n);
    }
    return trung.length;
  }

  function donCua(L, kind) { return kind === 'kn' ? L.kn : kind === 'danh2' && L.danh2 ? L.danh2 : L.danh; }   // boss có thêm đòn nặng `danh2` (hàng ảnh danhnang)
  function tamDon(L, kind) {           // tầm THẬT của 1 đòn (px); kỹ năng hỗ trợ (không vùng đỏ) dùng tầm đòn thường
    const z = donCua(L, kind === 'kn' && !L.kn.h ? 'danh' : kind);
    return L.cao * (z.h === 'dai' ? z.len : z.h === 'tronNguoi' || z.h === 'nhieu' ? z.tam || 3 : z.r);
  }

  function duoi(b, L, dt, g) {         // 1 khung đuổi: vào tầm đòn thì đánh, ngoài tầm thì chạy tới. Trả về quãng đường đi được
    const dp = dp2(b, g);
    if (Math.abs(g.pl.x - b.x) > 4) b.face = g.pl.x > b.x ? 1 : -1;
    if (b.tre > 0) { b.tre -= dt; return 0; }
    const tam = k => dp <= tamDon(L, k) + TAM_DU;
    // ĐÒN ĐỊNH DÙNG (sửa lỗi người dùng báo 11/12/2026: thú/boss chỉ đứng ở tầm của đòn XA NHẤT nên không bao giờ dùng đòn tầm ngắn hơn;
    // vd Tinh Linh Tuyết không dùng bão tuyết, boss Mãng Xà / Cá Sấu / Hydra / Hỏa Long không dùng đòn thường, Rồng Băng không dùng đòn nặng, Nhân Sư không dùng kỹ năng).
    // Mỗi lần chọn trước 1 đòn (`b.muc`): kỹ năng sẵn sàng thì ưu tiên kỹ năng, không thì boss xen kẽ đòn thường / đòn nặng; áp sát tới đúng tầm đòn đó.
    // Áp sát quá 1,2s (`b.knT`) mà vẫn chưa tới tầm (người chạy lùi) thì đánh bằng đòn nào đang trong tầm.
    if (b.cdK <= 0) b.muc = 'kn'; else if (!b.muc || b.muc === 'kn') b.muc = L.danh2 && (b.xen = !b.xen) ? 'danh2' : 'danh';   // boss: đòn thường và đòn nặng xen kẽ
    const kn = b.cdK <= 0 && tam('kn'), d1 = tam('danh'), d2 = !!L.danh2 && tam('danh2');
    let chon = tam(b.muc) ? b.muc : null;
    if (!chon && (kn || d1 || d2) && (b.knT = (b.knT || 0) + dt) >= 1.2) chon = kn ? 'kn' : d1 && d2 ? (Math.random() < 0.5 ? 'danh' : 'danh2') : d2 ? 'danh2' : 'danh';
    if (chon) {
      b.stk = 0;
      if (b.cdD <= 0) { b.knT = 0; b.muc = null; batDau(b, chon, null, g); }
      return 0;
    }
    const m = di(b, g.pl.x, g.pl.y, g.speed * Math.min(DUOI_TOC_MAX, V_DUOI * (b.toc || 1)), dt);
    if (m <= 0) { b.stk += dt; if (b.stk > KET_S) thoiGian(b); } else b.stk = 0;
    return m;
  }

  // ---- B0.4: ĐÒN + VÙNG ĐỎ BÁO HIỆU ----
  function datVung(b, L, z, g) {       // tính vùng đỏ, KHÓA vị trí lúc bắt đầu báo hiệu (người chạy ra khỏi vùng thì né được, vùng không đuổi theo)
    const v = b.z, ang = Math.atan2(g.pl.y - b.y, g.pl.x - b.x);
    v.on = true; v.h = z.h; v.fl = 0; v.a = ang; v.x = b.x; v.y = b.y;
    v.n = z.h === 'dai' && z.tia ? z.tia : 1; v.sp = (z.goc || 0) * Math.PI / 180;      // z.tia = số dải thẳng xòe hình quạt (vd Slime 3 dải, cách nhau z.goc độ); mặc định 1 dải
    if (z.h === 'nhieu' && z.vong) {
      v.R = L.cao * z.r; v.x = b.ngx2 = g.pl.x; v.y = b.ngy2 = g.pl.y; v.pts = []; const khe = Math.floor(rnd(0, z.n));
      for (let i = 0; i < z.n; i++) if (i !== khe) { const a = i / z.n * 6.283; v.pts.push({ x: v.x + Math.cos(a) * L.cao * z.vong, y: v.y + Math.sin(a) * L.cao * z.vong }); }
    } else if (z.giu) { v.h = 'tron'; v.R = L.cao * z.r; v.x = b.ngx2; v.y = b.ngy2; }
    else if (z.h === 'nhieu') {                    // nhiều vòng nhỏ: 1 vòng ngay chỗ người, còn lại rải quanh (chừa khe để chạy)
      v.R = L.cao * z.r; v.x = g.pl.x; v.y = g.pl.y; v.pts = v.pts || []; v.pts.length = 0; v.pts.push({ x: g.pl.x, y: g.pl.y });
      for (let k = 0; k < 60 && v.pts.length < z.n; k++) { const a = rnd(0, 6.283), d = rnd(v.R * 1.8, L.cao * z.tam), x = g.pl.x + Math.cos(a) * d, y = g.pl.y + Math.sin(a) * d; if (v.pts.every(q => Math.hypot(q.x - x, q.y - y) > v.R * 2)) v.pts.push({ x, y }); }
    } else if (z.h === 'quat') { v.h = 'quat'; v.R = L.cao * z.r; v.half = z.g * Math.PI / 180; }
    else if (z.h === 'dai') { v.len = L.cao * z.len; v.w = L.cao * z.w; }
    else if (z.h === 'tron') { v.h = 'tron'; v.R = L.cao * z.r; }
    else if (z.h === 'tronNguoi') { v.h = 'tron'; v.R = L.cao * z.r; v.x = g.pl.x; v.y = g.pl.y; }
    if (z.dong === 'lao' && z.h === 'dai') {       // lao thật: dải đụng vật cản thì cắt ngắn (cả vùng đỏ), không lao xuyên
      const c = Math.cos(ang), s = Math.sin(ang); let ok = 0;
      const bc = b.laCung ? 2 : 8;                              // thú cưng nhỏ: dò bước mịn để dải lao không bị hụt
      for (let d = bc; d <= v.len; d += bc) { if (!trong(L, b.x + c * d, b.y + s * d)) break; ok = d; }
      v.len = ok;
    }
    if (z.dong === 'nhay' || z.dong === 'ngam') {   // điểm đáp = tâm vòng đỏ; nếu chỗ đó thú không đứng được thì lùi về phía thú
      let lx = v.x, ly = v.y; const dx = b.x - lx, dy = b.y - ly, d = Math.hypot(dx, dy) || 1;
      for (let k = 0; k < 40 && !trong(L, lx, ly); k++) { lx += dx / d * 4; ly += dy / d * 4; }
      b.lx = lx; b.ly = ly;
    }
  }

  // ĐÒN CHUỖI (người dùng yêu cầu 11/12/2026): z.lien = [ {ghi đè nhịp 1}, {ghi đè nhịp 2}, ... ] mỗi nhịp là 1 vùng đỏ riêng (báo `T` riêng, hình riêng, khóa lại hướng người lúc bắt đầu nhịp). Hết nhịp này vào thẳng báo nhịp kế, nhịp cuối mới có pha kết.
  function nhipCua(z0, ci) {           // nhịp thứ ci của đòn z0 (gộp các trường chung của z0 với phần ghi đè của nhịp), tạo 1 lần
    if (!z0.lien) return z0;
    if (!z0.lienM) z0.lienM = z0.lien.map(o => Object.assign({}, z0, o, { lien: null, lienM: null }));
    return z0.lienM[ci];
  }
  function batNhip(b, L, g, ci) {
    const z0 = b.z0, z = nhipCua(z0, ci), kind = b.kind;
    if (Math.abs(g.pl.x - b.x) > 4) b.face = g.pl.x > b.x ? 1 : -1;     // quay về phía người
    if (b.trungRoi) b.trungRoi.clear();
    b.ci = ci; b.cur = z; b.mo = 1; b.vetD = 0; b.pb = 0; b.fr = 0; b.q = 0; b.stk = 0;
    b.dong = z.dong || null; b.pha = z.pha || null; b.vfxDap = z.vfxDap || null; b.zH = 0; b.sx = b.sy = 1; b.landed = false; b.daTrung = false; b.tl = -1;
    if (z.h) {
      datVung(b, L, z, g);
      b.T = z.T || THU_BAO_HIEU_S[L.boss ? (kind === 'kn' ? 'bossKyNang' : 'bossDanh') : (kind === 'kn' ? 'kyNang' : 'danhThuong')]; b.st = 'bao';   // boss báo hiệu lâu hơn (mục 0)
    } else { b.z.on = false; b.T = 0; b.st = 'ra'; b.D = z.giay || (kind === 'kn' ? KN_GIAY : DANH_GIAY); b.ox = b.x; b.oy = b.y; b.vetD = 0; const H = HIEU[z.fx]; if (H && H.ra) H.ra(b, L); }      // hỗ trợ: không có vùng đỏ, vào thẳng ra đòn (chỉ hình + VFX)
  }
  function batDau(b, kind, beat, g0) {     // bắt đầu 1 đòn: báo hiệu (nếu có vùng đỏ) rồi ra đòn. beat = đòn riêng (vd Cừu xả bông) thay cho đòn khai báo của kind
    const g = g0 || G(), L = b.L;
    b.kind = kind; b.z0 = beat || donCua(L, kind); b.nChuoi = b.z0.lien ? b.z0.lien.length : 1;
    batNhip(b, L, g, 0);
  }

  function trongVung(z, px, py) {      // chân người (bán kính PL_R) có chạm vùng đỏ không
    const dx = px - z.x, dy = py - z.y;
    if (z.h === 'tron') return dx * dx + dy * dy <= (z.R + PL_R) * (z.R + PL_R);
    if (z.h === 'quat') {
      const d = Math.hypot(dx, dy);
      if (d > z.R + PL_R) return false;
      if (d <= PL_R) return true;
      let da = Math.atan2(dy, dx) - z.a; da = Math.atan2(Math.sin(da), Math.cos(da));
      return Math.abs(da) <= z.half + Math.asin(Math.min(1, PL_R / d));
    }
    if (z.h === 'nhieu') return z.pts.some(q => Math.hypot(px - q.x, py - q.y) <= z.R + PL_R);
    for (let i = 0; i < z.n; i++) {                   // 'dai' (có thể nhiều dải xòe quạt: trúng dải nào cũng tính)
      const a = z.a + (i - (z.n - 1) / 2) * z.sp, c = Math.cos(a), s = Math.sin(a), u = dx * c + dy * s, v = -dx * s + dy * c;
      if (u >= -PL_R && u <= z.len + PL_R && Math.abs(v) <= z.w / 2 + PL_R) return true;
    }
    return false;
  }

  function kiemTra(b, g) {             // KHOẢNH KHẮC đòn ra: chỉ lúc này mới kiểm vị trí người. Chưa trừ máu người chơi, chưa đẩy lùi
    b.z.fl = VUNG_FLASH_S;
    if (!b.z.on) return;
    if (b.laCung) { cungTrung(b, tiLeDon(b), e => trongVung(b.z, e.x, e.y)); return; }
    if (b.muT > 0 && Math.random() < b.muK) { baoNt(b, 'Đánh hụt', '#d8c9a0'); return; }
    if (trongVung(b.z, g.pl.x, g.pl.y)) danhTrung(g, satThuongNguoi(b, tiLeDon(b)), b);
  }
  function danhTrung(g, dm, ai) {          // trừ máu + nháy đỏ + số bay; lăn (bất tử) thì hurt() trả false, đỡ khiên trả phần lọt qua
    if (!dm || !g.hurt) return false;
    const P = g.pl;                                            // buff của thú cưng
    if (P.cungAnT > 0) return false;                           // đang ẩn nấp
    if (P.cungNeT > 0 && Math.random() < P.cungNeK) { bay(P.x, P.y - 70, 'Né', '#c9f0ff'); return false; }
    const ke = ai && ai.L && !(P.act === 'roll' || P.invuln) ? ai : null;
    if (P.cungGiamT > 0) dm = Math.max(1, Math.round(dm * (1 - P.cungGiamK)));
    if (P.cungKhien > 0) { const chan = Math.min(P.cungKhien, dm); P.cungKhien -= chan; dm -= chan; bay(P.x, P.y - 86, 'Khiên ' + gon(chan), '#ffd86a'); if (!dm) { if (ke) cungThu = ke; return true; } }
    const r = g.hurt(dm, ai);                                  // false = không trúng; số = sát thương còn lại sau khiên
    if (r === false) return false;
    if (ai && ai.L) cungThu = ai;                              // thú cưng đánh trả
    if (r > 0) bay(g.pl.x, g.pl.y - 70, '-' + gon(r), '#ff6a52');
    if (r > 0 && ai && ai.ta && ai.kind === 'kn' && ai.L.kn && ai.L.kn.taDay) dayNguoi(ai, g);   // tinh anh tầm gần: kỹ năng trúng thì đẩy lùi
    return true;
  }

  function ketThucDon(b, L, g) {       // hết đòn (hết pha kết): về trạng thái nhìn/đứng/đuổi, hẹn đòn kế
    b.st = b.gian ? 'duoi' : dp2(b, g) < NHIN_RA ? 'nhin' : 'dung'; b.w = rnd(0.3, 1.2); b.fr = 0; b.z.on = false; b.mo = 1;
    b.zH = 0; b.sx = b.sy = 1;
    b.cdD = Math.max(0.3, NHIP_DANH - THU_BAO_HIEU_S[L.boss ? 'bossDanh' : 'danhThuong'] - DANH_GIAY - KET_PHA) / (b.toc || 1) * (b.yeuT > 0 ? 1 + b.yeuK : 1) + rnd(0, 0.4);   // NHIP_DANH = cả chu kỳ báo hiệu + ra đòn + kết + chờ
    if (b.kind === 'kn') b.cdK = L.kn.cdThat || L.kn.cd;
    if (b.kind === 'kn' && L.kn.xa) b.xaT = b.cur && b.cur.laXa ? 0 : L.kn.xa.cho;   // Cừu: dùng xong buff thì hẹn giờ XẢ BÔNG; xả xong thì thôi
  }

  const laNhay = b => b.dong === 'nhay' || b.dong === 'ngam';   // cả hai kiểu đều đáp đúng tâm vòng đỏ (b.lx, b.ly) rồi kiểm trúng
  function dap(b, g) {                 // nhảy: chạm đất đúng tâm vòng đỏ, đập, kiểm trúng ngay lúc này
    b.landed = true; b.x = b.lx; b.y = b.ly; b.zH = 0; b.tl = 0;
    const H = b.cur && HIEU[b.cur.fx]; if (H && H.dap) H.dap(b, b.L);
    kiemTra(b, g);
  }

  function capNhatDon(b, L, dt, g) {
    b.q += dt; nguoiRa = b;
    if (b.st === 'bao') {                                // CHUẨN: lấy đà, đứng tại chỗ, nén xuống (code co giãn lên khung ảnh)
      if (b.dong) { const e = Math.min(1, b.q / b.T), e2 = e * e; b.sx = 1 + 0.10 * e2; b.sy = 1 - 0.16 * e2; }
      const H = HIEU[b.cur.fx];
      if (H && H.bao) { const p = Math.min(1, b.q / b.T); H.bao(b, L, p, b.pb); b.pb = p; }
      if (b.q >= b.T) {
        b.st = 'ra'; b.q = 0; b.D = b.cur.giay || (b.kind === 'kn' ? KN_GIAY : DANH_GIAY); b.ox = b.x; b.oy = b.y; b.laT = 0; if (b.cur.hat && b.hat) bungHat(b, L, b.cur.hat);   // `giay` riêng của đòn (vd độn thổ lướt xa cần lâu hơn)
        if (b.kind === 'kn' && L.kn.cayCon) { b.cayT = L.kn.cayCon; b.cayX = b.z.x; b.cayY = b.z.y; b.bbW = CAY_CHO; nap('slimedoc'); }
        if (b.kind === 'kn' && b.vet) {                     // rải vệt dọc dải (dải đã cắt ngắn nếu đụng vật cản)
          b.vetT = L.kn.vetNham;
          b.vet.forEach((o, i) => { const d = b.z.len * (i + 0.5) / VET_N; o.x = b.x + Math.cos(b.z.a) * d; o.y = b.y + Math.sin(b.z.a) * d; o.z = o.y - 4; });
        }
        if (b.dong === 'lao') { b.ang = b.z.a; b.dlen = b.z.len; b.z.fl = VUNG_FLASH_S; }   // lao: vùng đỏ mờ dần trong lúc thân chạy theo dải, kiểm trúng theo đường lao
        else if (laNhay(b)) b.z.fl = 0;                                              // nhảy: vùng đỏ giữ nguyên trong lúc bay, loé lúc đáp
        else kiemTra(b, g);
        b.vetD = 0; if (H && H.ra) H.ra(b, L);
      }
    } else if (b.st === 'ra') {                          // RA: thân di chuyển thật theo đòn
      b.z.fl -= dt;
      const p = Math.min(1, b.q / b.D);
      if (b.dong === 'lao') {
        const e = 1 - (1 - p) * (1 - p), d = b.dlen * e;      // ease-out: bứt nhanh lúc đầu rồi chậm dần ở cuối dải
        b.x = b.ox + Math.cos(b.ang) * d; b.y = b.oy + Math.sin(b.ang) * d; b.sx = 1.08; b.sy = 0.96;
        if (b.cur.laLa && b.hat && (b.laT -= dt) <= 0) { b.laT = 0.03; phatLa(b); }   // vệt lá rải dọc đường lao
        if (b.laCung) { if (b.dlen > 0) { const r = L.cao * THAN_LAO + PL_R; cungTrung(b, tiLeDon(b), e => { if (b.trungRoi.has(e) || (e.x - b.x) ** 2 + (e.y - b.y) ** 2 > r * r || !trongVung(b.z, e.x, e.y)) return false; b.trungRoi.add(e); return true; }); } }
        else if (!b.daTrung && b.dlen > 0) {
          const dx = g.pl.x - b.x, dy = g.pl.y - b.y, r = L.cao * THAN_LAO + PL_R;
          if (dx * dx + dy * dy <= r * r && trongVung(b.z, g.pl.x, g.pl.y)) { b.daTrung = true; danhTrung(g, satThuongNguoi(b, tiLeDon(b)), b); }   // mỗi đòn trúng 1 lần
        }
      } else if (b.dong === 'nhay') {
        if (p < NHAY_TY_LE) {
          const u = p / NHAY_TY_LE;
          b.x = b.ox + (b.lx - b.ox) * u; b.y = b.oy + (b.ly - b.oy) * u;
          b.zH = 4 * L.cao * NHAY_CAO * u * (1 - u); b.sx = 0.93; b.sy = 1.10;   // bay: kéo dài nhẹ
        } else if (!b.landed) dap(b, g);
        if (b.landed) { const f = Math.max(0, 1 - b.tl / 0.22); b.sx = 1 + 0.25 * f; b.sy = 1 - 0.22 * f; }   // đáp: ép bẹp rồi bật lại
      } else if (b.dong === 'ngam') {                     // ĐỘN THỔ: lướt ngầm thẳng tới tâm vòng (thân dẹt, không bay), tới nơi thì trồi lên nổ
        if (p < NGAM_TY_LE) { const u = p / NGAM_TY_LE, e = u * u * (3 - 2 * u); b.x = b.ox + (b.lx - b.ox) * e; b.y = b.oy + (b.ly - b.oy) * e; b.sx = 1.06; b.sy = 0.9; }
        else if (!b.landed) dap(b, g);
        if (b.landed) { const f = Math.max(0, 1 - b.tl / 0.22); b.sx = 1 + 0.18 * f; b.sy = 1 + 0.12 * f; }   // trồi lên: bật cao nhẹ rồi hạ
      }
      const H = HIEU[b.cur.fx];
      if (H && H.chay && b.dong === 'lao') H.chay(b, L);
      if (b.dong === 'ngam' && b.hat && !b.landed && Math.hypot(b.x - b.ngx, b.y - b.ngy) > 45) { b.ngx = b.x; b.ngy = b.y; if (b.id === 'boss-giuncat') { sp(b.id, b.x, b.y + 8, L.cao * 1.1, 0.6); toe(b, 'dat', 6, b.x, b.y, 110); } }
      if (b.q >= b.D) {
        if (H && H.het) H.het(b, L);
        if (laNhay(b) && !b.landed) dap(b, g);
        if (b.ci + 1 < b.nChuoi) { batNhip(b, L, g, b.ci + 1); return; }      // còn nhịp kế của đòn chuỗi: báo hiệu nhịp kế ngay (khóa lại hướng người)
        if (b.pha) { b.st = 'ket'; b.q = 0; b.kx = b.x; b.ky = b.y; } else ketThucDon(b, L, g);
      } else if (b.z.fl <= 0 && !laNhay(b)) b.z.on = false;
      else if (laNhay(b) && b.landed && b.z.fl <= 0) b.z.on = false;
    } else {                                             // KẾT: khung hồi, thú đứng "hở sườn" cho người phản công
      b.z.fl -= dt; if (b.z.fl <= 0) b.z.on = false;
      if (b.dong === 'nhay' && b.tl >= 0) { const f = Math.max(0, 1 - b.tl / 0.22); b.sx = 1 + 0.25 * f; b.sy = 1 - 0.22 * f; }
      else if (b.dong === 'ngam' && b.tl >= 0) { const f = Math.max(0, 1 - b.tl / 0.22); b.sx = 1 + 0.18 * f; b.sy = 1 + 0.12 * f; }
      else if (b.cur.nay) {                               // NẢY LÙI sau đòn (Cừu húc xong bật ra sau): tạo khoảng hở cho người phản công
        const u = Math.min(1, b.q / (b.cur.ketGiay || KET_PHA)), e = 1 - (1 - u) * (1 - u), d = L.cao * b.cur.nay * e, nx = b.kx - Math.cos(b.ang) * d, ny = b.ky - Math.sin(b.ang) * d, sn = Math.sin(Math.PI * u);
        if (trong(L, nx, ny)) { b.x = nx; b.y = ny; }
        b.zH = L.cao * 0.9 * u * (1 - u); b.sx = 1 - 0.07 * sn; b.sy = 1 + 0.10 * sn;
      }
      else { b.sx = b.sy = 1; }
      if (b.q >= (b.cur.ketGiay || KET_PHA)) ketThucDon(b, L, g);
    }
  }
  function xoaCay(b) { b.cayT = 0; b.vetT = 0; b.bbN = 0; if (b.bb) for (const o of b.bb) o.t = -1; }
  function capNhatCay(b, L, dt, g) {   // đếm giờ cây con, cho từng cây bắn lần lượt, bay + nổ bong bóng
    if (b.cayT > 0) b.cayT -= dt;
    if (b.cayT > 0 && (b.bbW -= dt) <= 0 && !b.boCuoc && g.pl.act !== 'death' && Math.hypot(g.pl.x - b.cayX, g.pl.y - b.cayY) <= CAY_TAM) {
      const o = b.bb.find(q => q.t < 0), s = sheets[b.id];
      if (o && s && s.st === 2) {
        const k = L.cao / s.meta.hn, v = s.meta.rows.vfx[3], h = CAY_DAU[b.bbI++ % CAY_DAU.length];
        o.t = 0; o.no = false; o.x0 = b.cayX + (h[0] + v[4]) * k; o.y0 = b.cayY + (h[1] + v[5]) * k; o.x1 = g.pl.x; o.y1 = g.pl.y;
        b.bbW = CAY_NHIP;
      }
    }
    let n = 0;
    for (const o of b.bb) {
      if (o.t < 0) continue;
      o.t += dt;
      if (!o.no && o.t >= CAY_BAY) { o.no = true; const d = Math.hypot(g.pl.x - o.x1, g.pl.y - o.y1); if (b.laCung) { const r = CAY_R * b.tl0 + PL_R; cungTrung(b, b.L.kn.tiLe, e => Math.hypot(e.x - o.x1, e.y - o.y1) <= r); } else if (d <= CAY_R + PL_R) danhTrung(g, satThuongNguoi(b, b.L.kn.tiLe), b); }
      if (o.t >= CAY_BAY + CAY_NO) o.t = -1; else n++;
    }
    b.bbN = n;
  }
  function veDanCay(b) {             // vòng đỏ ở điểm rơi + bong bóng bay theo cung, tới nơi thì nổ thành vũng nhỏ
    const s = sheets.slimedoc; if (!s || s.st !== 2) return;
    const ctx = G().ctx, v = s.meta.rows.vfx[0], k = LOAI.slimedoc.cao / s.meta.hn * (b.tl0 || 1);
    for (const o of b.bb) {
      if (o.t < 0) continue;
      const u = o.t / CAY_BAY;
      if (u < 1) {
        ctx.fillStyle = (b.laCung ? 'rgba(53,201,74,' : 'rgba(220,40,30,') + (0.2 + 0.3 * u) + ')'; ctx.beginPath(); ctx.ellipse(o.x1, o.y1, CAY_R * (b.tl0 || 1), CAY_R * (b.tl0 || 1) * 0.7, 0, 0, Math.PI * 2); ctx.fill();
        const x = o.x0 + (o.x1 - o.x0) * u, y = o.y0 + (o.y1 - 6 - o.y0) * u - 4 * 46 * u * (1 - u), r = 20;
        ctx.drawImage(s.img, BONG_DOC[0] * s.sc, BONG_DOC[1] * s.sc, BONG_DOC[2] * s.sc, BONG_DOC[3] * s.sc, x - r / 2, y - r / 2, r, r);
      } else {
        const m = 0.5; ctx.drawImage(s.img, v[0] * s.sc, v[1] * s.sc, v[2] * s.sc, v[3] * s.sc, o.x1 - 150 * k * m, o.y1 - 235 * k * m, v[2] * k * m, v[3] * k * m);
      }
    }
  }
  function dp2(b, g) { return Math.hypot(g.pl.x - b.x, g.pl.y - b.y); }

  // ---- HẠT LÁ / BÔNG BAY (người dùng yêu cầu 11/12/2026: VFX phải chi tiết như thật). Mỗi thú có `L.hat` ô hạt cố định, tái dùng, không cấp phát mỗi khung ----
  const HAT_G = { la: 70, bong: 35, dat: 420, da: 520, long: 60, mau: 380, nuoc: 380, bao: -14, sang: -45, khoi: -22, bun: 430, doc: 340, gaidoc: 620, tan: 230, tuyet: 240, bang: 560 };
  const HAT_MAU = { dat: '#7a5230', da: '#8d8a80', mau: '#c01f2c', nuoc: '#8fd8e8', bao: '#c8ff6a', sang: '#eaffb0', khoi: 'rgba(110,60,170,0.55)', bun: '#5e4a24', doc: '#9fe022', gaidoc: '#7a2fb0', tan: '#ffb02a', tuyet: '#f6fbff', bang: '#a8e2ff' };
  // Văng n hạt từ (x, y): góc a ± loe, tốc sp0..sp1, tốc lên vz0..vz1, cỡ s0..s1
  function vang(b, kieu, n, x, y, a, loe, sp0, sp1, vz0, vz1, s0, s1) {
    if (!b.hat) return;
    for (let i = 0; i < n; i++) {
      const p = hatMoi(b, kieu); if (!p) return;
      const g = a + rnd(-loe, loe), v = rnd(sp0, sp1);
      p.x = x + rnd(-5, 5); p.y = y + rnd(-4, 4); p.z = rnd(2, 12); p.vx = Math.cos(g) * v; p.vy = Math.sin(g) * v * 0.6; p.vz = rnd(vz0, vz1); p.s = rnd(s0, s1); p.life = rnd(0.7, 1.4);
    }
  }

  // ---- HIỆU ỨNG MẶT ĐẤT dùng chung mọi vùng: mảng cố định, không cấp phát mỗi khung.
  // k: 'nut' vết nứt | 'song' sóng xung kích | 'gai' gai đá trồi | 're' rễ trồi | 'vet' đất xới / vệt nước | 'xe' vệt cào | 'co' vòng đỏ co hẹp | 'bong' khói/bóng tan
  const FX_DUNG = { gai: 1, re: 1, nam: 1, dan: 1, sp: 1, vat: 1, nem: 1 };     // vật đứng: xếp theo y cùng thú; còn lại nằm trên đất
  const FXS = Array.from({ length: 260 }, () => { const o = { on: false, t: 0, life: 1, k: '', h: 'tron', x: 0, y: 0, a: 0, R: 0, n: 0, mau: '', seed: 0, z: 0, f: null }; o.f = () => veFx(o); return o; });
  const FX_DAT = { z: 1e9 - 3.95, f: veFxDat };
  let fxI = 0, rungT = 0, rungM = 0; const RUNG = { x: 0, y: 0 };
  function fx(k, x, y, R, life, cho, a, mau, n) {
    const o = FXS[fxI]; fxI = (fxI + 1) % FXS.length;
    o.on = true; o.k = k; o.x = x; o.y = y; o.R = R; o.life = life; o.t = -(cho || 0); o.a = a || 0; o.mau = mau || ''; o.n = n || 0; o.seed = Math.random() * 100; o.z = y;
    if (k === 'vung' && (mau === DOC || mau === NOC || mau === NHAM)) dauDat(x, y, R, life * 0.8, (cho || 0) + 0.4);
    return o;
  }
  // ---- ĐẤT GÂY SÁT THƯƠNG THEO GIÂY (lửa, dung nham, độc; mọi vùng). Đứng trong thì trúng mỗi DAT_NHIP giây, nhiều vũng chồng nhau KHÔNG cộng dồn. Mỗi vũng nhớ sát thương của con tạo ra nó.
  const DAT_NHIP = 1, DATS = Array.from({ length: 96 }, () => ({ t: 0, het: 0, x: 0, y: 0, R: 0, dm: 0, on: false }));
  let datI = 0, datCho = 0, nguoiRa = null;   // nguoiRa: con đang ra đòn (để đất nó tạo ra biết gây bao nhiêu)
  function dauDat(x, y, R, giay, cho) { const o = DATS[datI]; datI = (datI + 1) % DATS.length; o.on = true; o.x = x; o.y = y; o.R = R; o.t = -(cho || 0); o.het = giay; o.dm = nguoiRa ? satThuongNguoi(nguoiRa, DAT_HE) : 0; o.ai = nguoiRa; }
  function capNhatDat(dt, g) {
    let dm = 0, ai = null; datCho -= dt;
    for (let i = 0; i < DATS.length; i++) { const o = DATS[i]; if (!o.on) continue; if ((o.t += dt) >= o.het) { o.on = false; continue; } if (o.t < 0 || (o.ai && o.ai.laCung)) continue; const dx = g.pl.x - o.x, dy = (g.pl.y - o.y) / 0.72; if (dx * dx + dy * dy <= (o.R + PL_R * 0.5) * (o.R + PL_R * 0.5)) if (o.dm > dm) { dm = o.dm; ai = o.ai; } }
    if (dm && datCho <= 0 && danhTrung(g, dm, ai)) datCho = DAT_NHIP;
  }
  function rung(m, giay) { rungM = Math.max(rungT > 0 ? rungM : 0, m); rungT = Math.max(rungT, giay); }
  function capNhatFx(dt) {
    for (let i = 0; i < FXS.length; i++) { const o = FXS[i]; if (o.on && (o.t += dt) >= o.life) o.on = false; }
    if (rungT > 0) { rungT -= dt; const m = rungT > 0 ? rungM * Math.min(1, rungT / 0.2) : 0; RUNG.x = rnd(-m, m); RUNG.y = rnd(-m, m); } else { RUNG.x = RUNG.y = 0; }
  }
  const gia = (o, i) => { const v = Math.sin(o.seed + i * 12.9898) * 43758.5453; return v - Math.floor(v); };   // ngẫu nhiên cố định theo hiệu ứng
  function veFx(o) {
    if (!o.on || o.t < 0) return;
    const ctx = G().ctx, u = o.t / o.life, al = u < 0.65 ? 1 : (1 - u) / 0.35;
    if (o.k === 'sp' || o.k === 'vat' || o.k === 'nem') { veAnh(ctx, o, u, al); return; }
    ctx.save(); ctx.globalAlpha = Math.max(0, al); ctx.translate(o.x, o.y); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    if (o.k === 'gai') {                      // 3 mũi đá: trồi nhanh, giữ, rồi tụt xuống đất
      const h = o.R * Math.min(1, o.t / 0.09) * (u < 0.6 ? 1 : Math.max(0, 1 - (u - 0.6) / 0.4)), w = o.R * 0.42;
      ctx.fillStyle = 'rgba(60,40,22,0.55)'; ctx.beginPath(); ctx.ellipse(0, 1, w * 1.3, w * 0.45, 0, 0, 6.283); ctx.fill();
      for (let i = 0; i < 3; i++) {
        const x = (i - 1) * w * 0.7, hh = h * (i === 1 ? 1 : 0.6), ng = (i - 1) * w * 0.45 + (gia(o, i) - 0.5) * 6;
        ctx.beginPath(); ctx.moveTo(x - w * 0.45, 0); ctx.lineTo(x + ng, -hh); ctx.lineTo(x + w * 0.45, 0); ctx.closePath();
        ctx.fillStyle = o.mau || '#8b6a48'; ctx.fill(); ctx.strokeStyle = '#2c1c14'; ctx.lineWidth = 1.5; ctx.stroke();
        ctx.beginPath(); ctx.moveTo(x - w * 0.45, 0); ctx.lineTo(x + ng, -hh); ctx.lineTo(x - w * 0.05, 0); ctx.closePath(); ctx.fillStyle = o.mau ? 'rgba(255,255,255,0.35)' : '#c29c6e'; ctx.fill();
      }
    } else if (o.k === 're') {                // rễ cây xoắn trồi lên, đầu có lá
      const h = o.R * Math.min(1, o.t / 0.14) * (u < 0.65 ? 1 : Math.max(0, 1 - (u - 0.65) / 0.35));
      ctx.fillStyle = 'rgba(50,32,16,0.6)'; ctx.beginPath(); ctx.ellipse(0, 1, o.R * 0.45, o.R * 0.16, 0, 0, 6.283); ctx.fill();
      for (let i = 0; i < 3; i++) {
        const x = (i - 1) * o.R * 0.22, hh = h * (i === 1 ? 1 : 0.65), c = (gia(o, i) - 0.5) * o.R * 0.8;
        ctx.beginPath(); ctx.moveTo(x - 5, 0); ctx.quadraticCurveTo(x + c - 3, -hh * 0.6, x + c * 0.3, -hh); ctx.quadraticCurveTo(x + c + 4, -hh * 0.55, x + 5, 0); ctx.closePath();
        ctx.fillStyle = '#7b5428'; ctx.fill(); ctx.strokeStyle = '#35210c'; ctx.lineWidth = 1.5; ctx.stroke();
        ctx.beginPath(); ctx.ellipse(x + c * 0.3, -hh, 5, 2.6, c * 0.05, 0, 6.283); ctx.fillStyle = '#86dc4a'; ctx.fill();
      }
    } else if (o.k === 'nut') {               // vết nứt ngoằn ngoèo lan từ tâm
      const L = o.R * Math.min(1, o.t / 0.18), n = o.n || 8;
      for (let pass = 0; pass < 2; pass++) {
        ctx.strokeStyle = pass ? '#1e1208' : 'rgba(190,150,100,0.7)'; ctx.lineWidth = pass ? 2.5 : 5.5; ctx.beginPath();
        for (let i = 0; i < n; i++) { let a = i / n * 6.283 + gia(o, i); ctx.moveTo(0, 0); let x = 0, y = 0; for (let j = 1; j <= 4; j++) { const aa = a + (gia(o, i * 7 + j) - 0.5) * 0.9; x += Math.cos(aa) * L / 4; y += Math.sin(aa) * L / 4; ctx.lineTo(x, y); } }
        ctx.stroke();
      }
    } else if (o.k === 'song') {              // vòng sóng xung kích lan ra tới R
      const r = o.R * (0.15 + 0.85 * (1 - (1 - u) * (1 - u))); ctx.globalAlpha = (1 - u) * 0.95;
      ctx.strokeStyle = o.mau || '#fff3d0'; ctx.lineWidth = 3 + 9 * (1 - u); ctx.beginPath(); ctx.arc(0, 0, r, 0, 6.283); ctx.stroke();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(0, 0, r * 0.88, 0, 6.283); ctx.stroke();
    } else if (o.k === 'co') {                // vòng đỏ siết dần từ 2R về R
      const r = o.R * (2 - u); ctx.globalAlpha = 0.5 + 0.5 * u; ctx.strokeStyle = '#ff2a1c'; ctx.lineWidth = 4 + 5 * u;
      ctx.setLineDash([18, 9]); ctx.lineDashOffset = -o.t * 90; ctx.beginPath(); ctx.arc(0, 0, r, 0, 6.283); ctx.stroke();
    } else if (o.k === 'vet') {               // đất xới / vệt nước dọc đường lao
      ctx.rotate(o.a); ctx.fillStyle = o.mau || 'rgba(86,56,30,0.8)'; ctx.beginPath(); ctx.ellipse(0, 0, o.R, o.R * 0.42, 0, 0, 6.283); ctx.fill();
      if (!o.mau) for (let i = 0; i < 5; i++) { ctx.fillStyle = i % 2 ? '#b08a5c' : '#4a2f18'; ctx.beginPath(); ctx.arc((gia(o, i) - 0.5) * o.R * 2, (i % 2 ? 1 : -1) * o.R * (0.3 + 0.3 * gia(o, i + 9)), 2 + 2.5 * gia(o, i + 3), 0, 6.283); ctx.fill(); }
    } else if (o.k === 'xe') {                // n vệt cào song song, quét nhanh dọc hướng a
      ctx.rotate(o.a); const e = Math.min(1, o.t / 0.09), n = o.n || 3, R = o.R;
      for (let i = 0; i < n; i++) {
        const y = (i - (n - 1) / 2) * R * 0.22, x0 = -R / 2, x1 = x0 + R * e;
        ctx.beginPath(); ctx.moveTo(x0, y); ctx.quadraticCurveTo((x0 + x1) / 2, y - R * 0.14, x1, y); ctx.quadraticCurveTo((x0 + x1) / 2, y - R * 0.05, x0, y); ctx.closePath();
        ctx.strokeStyle = o.mau || '#fff'; ctx.lineWidth = 5; ctx.stroke(); ctx.fillStyle = '#fff'; ctx.fill();
      }
    } else if (o.k === 'vung') {              // vũng bùn / độc / nước loang ra, sủi bọt
      const r = o.R * Math.min(1, 0.35 + o.t / 0.25); ctx.globalAlpha = Math.max(0, al) * 0.72; ctx.fillStyle = o.mau || '#4d3c1c';
      ctx.beginPath(); ctx.ellipse(0, 0, r, r * 0.72, 0, 0, 6.283); for (let i = 0; i < 6; i++) { const a = i * 1.047 + gia(o, i); ctx.moveTo(Math.cos(a) * r * 0.9 + r * 0.28, Math.sin(a) * r * 0.65); ctx.arc(Math.cos(a) * r * 0.9, Math.sin(a) * r * 0.65, r * 0.28 * gia(o, i + 4), 0, 6.283); } ctx.fill();
      ctx.globalAlpha = Math.max(0, al); ctx.strokeStyle = 'rgba(255,255,220,0.75)'; ctx.lineWidth = 1.5;
      for (let i = 0; i < 7; i++) { const c = (o.t * (0.8 + gia(o, i)) + gia(o, i + 20)) % 1, a = gia(o, i + 7) * 6.283, d = Math.sqrt(gia(o, i + 13)) * r * 0.75; ctx.beginPath(); ctx.arc(Math.cos(a) * d, Math.sin(a) * d * 0.7 - c * 5, 1.5 + 4.5 * c, 0, 6.283); ctx.stroke(); }
    } else if (o.k === 'luoi') {              // lưỡi phóng ra rồi rút về
      const e = Math.sin(Math.min(1, u) * 3.1416), x = Math.cos(o.a) * o.R * e, y = Math.sin(o.a) * o.R * e; ctx.globalAlpha = 1;
      for (let i = 0; i < 2; i++) { ctx.strokeStyle = i ? '#ff7f9e' : '#6e1630'; ctx.lineWidth = i ? 6 : 10; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(x * 0.5, y * 0.5 + 14 * (1 - e), x, y); ctx.stroke(); }
      ctx.fillStyle = '#ff5f86'; ctx.beginPath(); ctx.arc(x, y, 9, 0, 6.283); ctx.fill();
    } else if (o.k === 'dan') {               // cục đạn bay cung tới (x2, y2), bóng chạy dưới đất
      const dx = (o.x2 - o.x) * u, dy = (o.y2 - o.y) * u, h = 4 * 90 * u * (1 - u) + 30 * (1 - u); ctx.globalAlpha = 1;
      ctx.fillStyle = 'rgba(20,15,5,0.3)'; ctx.beginPath(); ctx.ellipse(dx, dy, 11, 5, 0, 0, 6.283); ctx.fill();
      for (let i = 3; i >= 0; i--) { const v = Math.max(0, u - i * 0.05), hh = 4 * 90 * v * (1 - v) + 30 * (1 - v); ctx.fillStyle = o.mau; ctx.beginPath(); ctx.arc((o.x2 - o.x) * v, (o.y2 - o.y) * v - hh, 11 - i * 2.4, 0, 6.283); ctx.fill(); }
      ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.beginPath(); ctx.arc(dx - 3, dy - h - 3, 3, 0, 6.283); ctx.fill();
    } else if (o.k === 'nam') {               // nấm bật lên khỏi đất rồi xẹp
      const e = Math.min(1, o.t / 0.16), p = e * (1 + 0.35 * Math.sin(e * 3.1416)) * (u < 0.7 ? 1 : Math.max(0, 1 - (u - 0.7) / 0.3)), R = o.R;
      ctx.scale(p, p); ctx.fillStyle = '#e9dcc0'; ctx.strokeStyle = '#3a2438'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.rect(-R * 0.18, -R * 0.65, R * 0.36, R * 0.68); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(0, -R * 0.62, R * 0.6, R * 0.46, 0, 3.1416, 6.283); ctx.closePath(); ctx.fillStyle = o.mau || '#b0469e'; ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ffe9a8'; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc((i - 1) * R * 0.3, -R * (0.78 + (i === 1 ? 0.14 : 0)), R * 0.08, 0, 6.283); ctx.fill(); }
    } else if (o.k === 'bong') {              // đám bóng/khói tan dần
      ctx.globalAlpha = (1 - u) * 0.55; ctx.fillStyle = o.mau || '#4b2a78';
      for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.arc((gia(o, i) - 0.5) * o.R, (gia(o, i + 5) - 0.5) * o.R * 0.6 - u * 18, o.R * (0.18 + 0.2 * gia(o, i + 2)) * (1 + u * 0.7), 0, 6.283); ctx.fill(); }
    }
    ctx.restore();
  }
  // ---- TẬN DỤNG ẢNH CÓ SẴN (người dùng chốt 11/12/2026) ----
  // sp(id, x, y, rong, life, opt): chạy hàng vfx của BẤT KỲ con nào. opt {cho, a (xoay, vẽ theo tâm), sang (cộng sáng), khung, mau}
  // vat(vung, ten, x, y, rong, life, cho): vật của map trồi lên khỏi đất rồi lún xuống
  // mapfx(vung, hang, x, y, rong, life, cho, khung): hiệu ứng của map (lốc cát, bụi cát, bong bóng...)
  // nem(nguồn, x, y, x2, y2, rong, life, cho, cao): ảnh xoay bay cung từ (x,y) tới (x2,y2)
  const KH = [0, 1, 2, 3];
  function sp(id, x, y, rong, life, o2) {
    nap(id); o2 = o2 || KHONG;
    const o = fx('sp', x, y, rong, life, o2.cho, o2.a, '', 0); o.id = id; o.vx = o2.vx || 0; o.vy = o2.vy || 0; o.xoay = o2.a !== undefined; o.sang = !!o2.sang; o.khung = o2.khung || KH; o.z = o2.z || y + 2; return o;
  }
  const KHONG = {};
  function mapfx(vung, hang, x, y, rong, life, cho, khung) {
    const A = G().anh; if (!A || !A.vfx[vung]) return null; const [img, V] = A.vfx[vung];
    const o = fx('sp', x, y, rong, life, cho); o.id = ''; o.img = img; o.hang = V[hang]; o.khung = khung || null; o.xoay = false; o.sang = false; o.z = y + 3; return o;
  }
  function vat(vung, ten, x, y, rong, life, cho) {
    const A = G().anh; if (!A || !A.vat[vung]) return null; const [img, R] = A.vat[vung];
    const o = fx('vat', x, y, rong, life, cho); o.img = img; o.r = R[ten]; return o;
  }
  function nem(vung, ten, x, y, x2, y2, rong, life, cho, cao) {
    const A = G().anh; if (!A) return; const V = vung && A.vfx[vung], T = vung && A.vat[vung];
    const o = fx('nem', x, y, rong, life, cho); o.x2 = x2; o.y2 = y2; o.cao = cao === undefined ? 90 : cao; o.z = 1e9 - 3;
    if (V && V[1][ten]) { o.img = V[0]; o.r = V[1][ten][0]; } else if (T) { o.img = T[0]; o.r = T[1][ten]; }
  }
  function veAnh(ctx, o, u, al) {
    ctx.save(); ctx.globalAlpha = Math.max(0, al);
    if (o.k === 'sp') {
      if (o.id) {                              // ảnh VFX trong sheet thú (kể cả mượn của con khác)
        const s = sheets[o.id]; if (s && s.st === 2) {
          const row = s.meta.rows.vfx, f = row[o.khung[Math.min(o.khung.length - 1, Math.floor(u * o.khung.length))]] || row[0], k = o.R / f[2];
          ctx.translate(o.x + o.vx * o.t, o.y + o.vy * o.t); if (o.sang) ctx.globalCompositeOperation = 'lighter';
          if (o.xoay) { ctx.rotate(o.a); if (Math.cos(o.a) < 0) ctx.scale(1, -1); ctx.drawImage(s.img, f[0] * s.sc, f[1] * s.sc, f[2] * s.sc, f[3] * s.sc, -f[2] * k / 2, -f[3] * k / 2, f[2] * k, f[3] * k); }
          else ctx.drawImage(s.img, f[0] * s.sc, f[1] * s.sc, f[2] * s.sc, f[3] * s.sc, f[4] * k, f[5] * k, f[2] * k, f[3] * k);
        }
      } else if (o.hang) {                     // VFX của map
        const n = o.khung ? o.khung.length : o.hang.length, i = Math.min(n - 1, Math.floor(u * n)), f = o.hang[o.khung ? o.khung[i] : i];
        let m = 0; for (let j = 0; j < o.hang.length; j++) if (o.hang[j][2] > m) m = o.hang[j][2];
        const k = o.R / m; ctx.drawImage(o.img, f[0], f[1], f[2], f[3], o.x - f[2] * k / 2, o.y - f[3] * k, f[2] * k, f[3] * k);
      }
    } else if (o.r && o.k === 'vat') {         // trồi: chỉ lộ phần trên, dâng dần từ mặt đất; cuối đời lún xuống
      const e = Math.min(1, o.t / 0.16) * (u < 0.72 ? 1 : Math.max(0, 1 - (u - 0.72) / 0.28)), r = o.r, k = o.R / r[2];
      ctx.globalAlpha = 1; ctx.fillStyle = 'rgba(70,45,20,0.35)'; ctx.beginPath(); ctx.ellipse(o.x, o.y, o.R * 0.55, o.R * 0.16, 0, 0, 6.283); ctx.fill();
      if (e > 0.02) ctx.drawImage(o.img, r[0], r[1], r[2], r[3] * e, o.x - o.R / 2, o.y - r[3] * k * e, o.R, r[3] * k * e);
    } else if (o.r) {                          // ném: bay cung, xoay tròn
      const r = o.r, k = o.R / r[2], x = o.x + (o.x2 - o.x) * u, y = o.y + (o.y2 - o.y) * u, h = 4 * o.cao * u * (1 - u);
      ctx.globalAlpha = 1; ctx.fillStyle = 'rgba(40,25,10,0.25)'; ctx.beginPath(); ctx.ellipse(x, y, o.R * 0.35, o.R * 0.12, 0, 0, 6.283); ctx.fill();
      ctx.translate(x, y - h - 12); ctx.rotate(o.t * 11); ctx.drawImage(o.img, r[0], r[1], r[2], r[3], -o.R / 2, -r[3] * k / 2, o.R, r[3] * k);
    }
    ctx.restore();
  }
  function veFxDat() { for (let i = 0; i < FXS.length; i++) { const o = FXS[i]; if (o.on && !FX_DUNG[o.k]) veFx(o); } }

  // ---- KỊCH BẢN VFX TỪNG ĐÒN (khai báo `fx` trong đòn / nhịp). bao(b,L,p,p0): mỗi khung lúc báo | ra: lúc đòn ra | chay: mỗi khung lúc đang lao | het: hết pha ra | dap: lúc nhảy đáp
  const qua = (m, p0, p) => p0 < m && p >= m;
  function dauDai(b, d) { return { x: b.z.x + Math.cos(b.z.a) * d, y: b.z.y + Math.sin(b.z.a) * d }; }
  function vetCao(b, L, d, R, mau, n, nghieng) { const p = dauDai(b, d); fx('xe', p.x, p.y, R, 0.45, 0, b.z.a + (nghieng || 0), mau, n); return p; }
  function moiBuoc(b, buoc) { const d = Math.hypot(b.x - b.ox, b.y - b.oy); if (d - b.vetD < buoc) return false; b.vetD = d; return true; }
  const SM = 'sa-mac';
  // ---- NÚI TUYẾT: vật map (pha lê, đá, đống tuyết) + VFX map (sw lốc tuyết, fl bông tuyết, sp lấp lánh, mi sương băng) ----
  const NT = 'nui-tuyet', BANG = '#bfe8ff', BANGV = 'rgba(160,215,248,1)', PHALE = ['phaLe1', 'phaLe2', 'phaLe3', 'phaLeCum'];
  function phaLe(x, y, R, life, cho, i) { vat(NT, PHALE[i % 4], x, y, R, life, cho); }
  function vongPhaLe(x, y, r, n, R, life, cho0, buoc, lech) { for (let i = 0; i < n; i++) { const a = i / n * 6.283 + (lech || 0); phaLe(x + Math.cos(a) * r, y + Math.sin(a) * r, R * (0.85 + 0.3 * ((i * 7) % 3) / 2), life, cho0 + i * buoc, i); } }
  function cheo(x, y, a, R, mau, n) { fx('xe', x, y - R * 0.25, R, 0.42, 0, a + 1.1, mau, n); fx('xe', x, y, R, 0.42, 0.07, a - 1.1, mau, n); }
  function truoc(b, d) { const a = b.z ? b.z.a : 0; return { x: b.x + Math.cos(a) * d, y: b.y + Math.sin(a) * d }; }
  function vetSp(b, L, id, d, rong) { const p = dauDai(b, d); sp(id, p.x, p.y - L.cao * 0.25, rong, 0.45, { a: b.z.a }); }
  function xuong(b, L, x, y, R, n) { for (let i = 0; i < n; i++) { const a = i / n * 6.283 + 0.7; nem(SM, ['xuongDui', 'suonNho', 'soNho'][i % 3], x, y, x + Math.cos(a) * R * 1.2, y + Math.sin(a) * R * 0.8, L.cao * 0.18, 0.8, i * 0.03, 110); } }
  function banDan(x, y, x2, y2, giay, mau) { const o = fx('dan', x, y, 12, giay, 0, 0, mau); o.x2 = x2; o.y2 = y2; o.z = 1e9 - 3; }
  const BUN = 'rgba(88,66,28,1)', DOC = '#5c9a14', NUOC = 'rgba(55,135,130,1)', NOC = 'rgba(190,60,20,1)', NHAM = 'rgba(235,85,15,1)';
  // ---- NÚI LỬA ----
  const NL = 'nui-lua', CHAY_LAU = [0, 1, 2, 1, 2, 1, 2, 1, 2, 1, 2, 3];
  function luaDat(x, y, rong, giay, cho) { sp('chienma', x, y, rong, giay, { cho: cho, khung: CHAY_LAU, z: y - 4 }); dauDat(x, y, rong * 0.4, giay * 0.8, (cho || 0) + 0.3); }
  function vongNham(b, L, R, hoNham) { fx('nut', b.x, b.y, R, 2.2, 0, 0, '', 9); fx('song', b.x, b.y, R * 1.1, 0.45, 0, 0, '#ffb030'); for (let i = 0; i < 10; i++) { const a = i * 0.628, x = b.x + Math.cos(a) * R * 0.78, y = b.y + Math.sin(a) * R * 0.62; fx('gai', x, y, L.cao * 0.34, 0.9, 0.04, 0, '#4a2a30'); if (i % 2) { mapfx(NL, 'bb', x, y + 6, L.cao * 0.6, 0.9, 0.15); if (hoNham) fx('vung', x, y, L.cao * 0.22, 4, 0.5, 0, NHAM); } } toe(b, 'tan', 18, b.x, b.y, 240); toe(b, 'da', 8, b.x, b.y, 180); rung(4, 0.25); }
  function toe(b, kieu, n, x, y, sp) { vang(b, kieu, n, x, y, 0, 3.14, sp * 0.3, sp, 90, 260, 2.5, 5.5); }
  function gaiDai(b, L, n, mau, cao, tre) { for (let i = 1; i <= n; i++) { const p = dauDai(b, b.z.len * i / (n + 0.3)), l = (i % 2 ? 1 : -1) * b.z.w * 0.22; fx('gai', p.x - Math.sin(b.z.a) * l, p.y + Math.cos(b.z.a) * l, L.cao * cao, 0.9, i * tre, 0, mau); } }
  function haiHam(b, L, mau) { const p = dauDai(b, b.z.R * 0.65); fx('xe', p.x, p.y - L.cao * 0.28, L.cao * 0.6, 0.4, 0, b.z.a + 1.3, mau, 3); fx('xe', p.x, p.y, L.cao * 0.6, 0.4, 0.06, b.z.a - 1.3, mau, 3); return p; }
  function roi(id, q, rong, giay, khung) { const vx = -140 / giay, vy = 380 / giay; sp(id, q.x + 140, q.y - 380, rong, giay * 1.25, { vx: vx, vy: vy, khung: khung, z: 1e9 - 3 }); }
  // ĐÁ LỬA của thời tiết Phun trào (game.js): mượn thiên thạch + vụ nổ của boss Hỏa Long
  function napDaLua() { nap('boss-hoalong'); }
  function daLuaRoi(q, giay) { roi('boss-hoalong', q, 190, giay, [0]); }
  function daLuaNo(q, R) { sp('boss-hoalong', q.x, q.y, R * 2.4, 0.6, { khung: [1, 2, 3] }); fx('song', q.x, q.y, R * 1.1, 0.35, 0, 0, '#ff7a1a'); }
  const HIEU = {
    dbCao: { ra: (b, L) => { const p = dauDai(b, b.z.R * 0.65); cheo(p.x, p.y - L.cao * 0.2, b.z.a, L.cao * 0.75, '#ff8a1a', 3); toe(b, 'tan', 14, p.x, p.y, 170); } },
    dbSa: { chay: (b, L) => { if (moiBuoc(b, 30)) { fx('xe', b.x, b.y - L.cao * 0.5, L.cao * 0.8, 0.3, 0, b.z.a, '#ff9a20', 3); toe(b, 'tan', 5, b.x, b.y, 80); } },
      ra: (b, L) => { const e = dauDai(b, b.z.len); luaDat(e.x, e.y, L.cao * 1.4, 4, 0.35); fx('song', e.x, e.y, L.cao * 0.8, 0.45, 0.35, 0, '#ffb030'); } },
    knQuat: { ra: (b, L) => { for (let i = -2; i <= 2; i++) { const a = b.z.a + i * b.z.half * 0.45, x = b.x + Math.cos(a) * b.z.R * 0.75, y = b.y + Math.sin(a) * b.z.R * 0.75; sp('slimedungnham', x, y, L.cao * 0.7, 0.55, { cho: (i + 2) * 0.05, sang: true }); } toe(b, 'tan', 12, b.x, b.y, 200); rung(2.5, 0.12); } },
    knKhac: { ra: (b, L) => { const z = b.z; for (let i = 0; i < z.n; i++) { const a = z.a + (i - (z.n - 1) / 2) * z.sp, x = z.x + Math.cos(a) * z.len, y = z.y + Math.sin(a) * z.len; luaDat(x, y, L.cao * 1.3, 4, 0.45); fx('nut', x, y, L.cao * 0.4, 3, 0.4, 0, '', 7); } toe(b, 'tan', 10, b.x, b.y - 10, 120); rung(2.5, 0.2); } },
    csVo: { chay: (b, L) => { if (moiBuoc(b, 30)) toe(b, 'tan', 5, b.x, b.y, 90); }, het: (b, L) => { const p = truoc(b, L.cao * 0.4); cheo(p.x, p.y - L.cao * 0.2, b.z.a, L.cao * 0.7, '#ff5a1a', 3); rung(2, 0.1); } },
    csPhun: { ra: (b, L) => { const z = b.z; for (let v = 0; v < 3; v++) { const r = z.R * (0.4 + 0.27 * v); for (let i = 0; i <= v; i++) { const a = z.a + (v ? (i / v - 0.5) * z.half * 1.5 : 0); luaDat(z.x + Math.cos(a) * r, z.y + Math.sin(a) * r, L.cao * 1.2, 3.5, 0.15 + v * 0.18); } } toe(b, 'tan', 20, b.x, b.y - 10, 220); rung(3, 0.4); } },
    dlCan: { chay: (b, L) => { if (moiBuoc(b, 24)) toe(b, 'tan', 5, b.x, b.y, 60); } },
    dlSong: { ra: (b, L) => { const z = b.z, v = z.R / 0.6; for (let i = -1; i <= 1; i++) { const a = z.a + i * z.half * 0.6; sp('doilua', z.x, z.y - L.cao * 0.5, L.cao * 1.3, 0.75, { a: a, vx: Math.cos(a) * v, vy: Math.sin(a) * v }); } fx('song', b.x, b.y, L.cao * 0.7, 0.35, 0, 0, '#ff6a30'); rung(2, 0.12); } },
    hlCao: { ra: (b, L) => { const p = dauDai(b, b.z.R * 0.6); fx('xe', p.x, p.y - L.cao * 0.2, L.cao * 0.8, 0.5, 0, b.z.a + 1.2, '#ff6a10', 3); fx('nut', p.x, p.y, L.cao * 0.35, 2, 0, 0, '', 8); toe(b, 'tan', 22, p.x, p.y, 240); rung(4, 0.2); } },
    hlDuoi: { ra: (b, L) => { vongNham(b, L, b.z.R, false); rung(6, 0.35); } },
    hlRoi: { bao: (b, L, p, p0) => { if (qua(0.55, p0, p)) for (const q of b.z.pts) roi('boss-hoalong', q, L.cao * 0.9, b.T * 0.45, [0]); },
      ra: (b, L) => { for (const q of b.z.pts) { sp('boss-hoalong', q.x, q.y, b.z.R * 2.4, 0.8, { khung: [1, 2, 3] }); fx('vung', q.x, q.y, b.z.R * 0.7, 4, 0.2, 0, NHAM); fx('song', q.x, q.y, b.z.R * 1.1, 0.35, 0, 0, '#ffb030'); } toe(b, 'tan', 24, b.z.pts[0].x, b.z.pts[0].y, 240); rung(6, 0.3); } },
    glDam: { chay: (b, L) => { if (moiBuoc(b, 40)) { fx('nut', b.x, b.y, L.cao * 0.28, 1.8, 0, 0, '', 6); toe(b, 'da', 6, b.x, b.y, 130); } }, het: (b, L) => { fx('song', b.x, b.y, L.cao * 0.6, 0.4, 0, 0, '#ffb030'); rung(5, 0.25); } },
    glDap: { ra: (b, L) => { const R = b.z.R; fx('nut', b.x, b.y, R, 2.4, 0, 0, '', 10); fx('song', b.x, b.y, R * 1.1, 0.45, 0, 0, '#ffb030'); for (let i = 0; i < 8; i++) { const a = i * 0.785; nem(NL, 'cumDaChay', b.x, b.y, b.x + Math.cos(a) * R * 1.1, b.y + Math.sin(a) * R * 0.8, L.cao * 0.14, 0.8, 0, 120); } toe(b, 'tan', 20, b.x, b.y, 230); rung(6, 0.3); } },
    glNguc: { ra: (b, L) => { for (const q of b.z.pts) { vat(NL, 'phaLeLon', q.x, q.y, b.z.R * 1.3, 2.4, 0); toe(b, 'da', 3, q.x, q.y, 100); } rung(5, 0.35); } },
    glPhun: { ra: (b, L) => { const z = b.z; fx('vung', z.x, z.y, z.R * 0.8, 4, 0.2, 0, NHAM); sp('tegiac', z.x, z.y, z.R * 2.4, 0.9); fx('song', z.x, z.y, z.R * 1.2, 0.45, 0, 0, '#ff7a1a'); toe(b, 'tan', 30, z.x, z.y, 260); rung(7, 0.4); } },
    trCan: { ra: (b, L) => { const p = haiHam(b, L, '#ff7a1a'); toe(b, 'tan', 20, p.x, p.y, 220); rung(4, 0.2); } },
    trDuoi: { ra: (b, L) => { const z = b.z; for (let i = -3; i <= 3; i++) { const a = z.a + i * z.half / 3.4, x = z.x + Math.cos(a) * z.R * 0.7, y = z.y + Math.sin(a) * z.R * 0.7; nem(NL, 'cumDaChay', z.x, z.y, x, y, L.cao * 0.13, 0.6, (i + 3) * 0.03, 80); fx('nut', x, y, L.cao * 0.2, 1.8, (i + 3) * 0.03 + 0.5, 0, '', 6); } rung(5, 0.3); } },
    trGam: { ra: (b, L) => { const R = b.z.R; for (let i = 0; i < 3; i++) fx('song', b.x, b.y, R, 0.55, i * 0.1, 0, i % 2 ? '#fff0b0' : '#ff5a1a'); fx('nut', b.x, b.y, R * 0.8, 1.8, 0, 0, '', 11); toe(b, 'tan', 26, b.x, b.y, 340); rung(7, 0.4); } },
    phCao: { ra: (b, L) => { const p = dauDai(b, b.z.R * 0.65); cheo(p.x, p.y - L.cao * 0.2, b.z.a, L.cao * 0.65, '#ffb020', 4); toe(b, 'tan', 22, p.x, p.y, 220); } },
    phVo: { ra: (b, L) => { const z = b.z, v = z.R / 0.55; for (let i = -3; i <= 3; i++) { const a = z.a + i * z.half / 3.3; sp('kynhong', z.x, z.y - L.cao * 0.3, L.cao * 0.55, 0.75, { a: a, khung: [0, 1, 2], vx: Math.cos(a) * v, vy: Math.sin(a) * v }); } toe(b, 'tan', 18, b.x, b.y - 20, 240); rung(3, 0.2); } },
    phKen: { bao: (b, L, p, p0) => { if (qua(0.2, p0, p) || qua(0.5, p0, p) || qua(0.8, p0, p)) { fx('co', b.x, b.y, b.z.R * 0.35, 0.4); toe(b, 'tan', 14, b.x, b.y, 130); } },
      ra: (b, L) => { const R = b.z.R; sp('boss-tinhlinhhoaphuong', b.x, b.y + 10, R * 2.1, 1, { sang: true }); fx('song', b.x, b.y, R * 1.1, 0.5, 0, 0, '#ffb030'); for (let i = 0; i < 8; i++) { const a = i * 0.785; luaDat(b.x + Math.cos(a) * R * 0.7, b.y + Math.sin(a) * R * 0.55, L.cao * 0.4, 3.5, 0.2); } toe(b, 'tan', 30, b.x, b.y, 320); rung(7, 0.4); } },
    phRoi: { bao: (b, L, p, p0) => { if (qua(0.55, p0, p)) for (const q of b.z.pts) roi('boss-tinhlinhhoaphuong', q, L.cao * 0.3, b.T * 0.45, [0, 1]); },
      ra: (b, L) => { for (const q of b.z.pts) { luaDat(q.x, q.y, b.z.R * 2, 3.5, 0); fx('song', q.x, q.y, b.z.R * 1.1, 0.35, 0, 0, '#ffb030'); } rung(4, 0.25); } },
    cmDa: { ra: (b, L) => { const p = haiHam(b, L, '#ff7a1a'); fx('nut', p.x, p.y, L.cao * 0.45, 1.4, 0, 0, '', 7); toe(b, 'tan', 14, p.x, p.y, 180); rung(3, 0.15); } },
    cmLuot: { chay: (b, L) => { if (moiBuoc(b, 34)) { luaDat(b.x, b.y, L.cao * 0.95, 5); toe(b, 'tan', 3, b.x, b.y, 90); } } },
    bsHat: { ra: (b, L) => { const p = haiHam(b, L, '#ffb030'); for (let i = -1; i <= 1; i++) nem(NL, 'cumDaChay', p.x, p.y, p.x + Math.cos(b.z.a + i * 0.6) * L.cao, p.y + Math.sin(b.z.a + i * 0.6) * L.cao, L.cao * 0.2, 0.55, 0, 70); toe(b, 'tan', 10, p.x, p.y, 160); rung(3, 0.15); } },
    bsLao: { bao: (b, L, p, p0) => { if (qua(0.2, p0, p) || qua(0.5, p0, p) || qua(0.8, p0, p)) { mapfx(NL, 'sm', b.x, b.y + 4, L.cao * 0.6, 0.7); toe(b, 'da', 4, b.x, b.y, 80); } },
      ra: (b, L) => { const e = dauDai(b, b.z.len); fx('vung', e.x, e.y, L.cao * 0.65, 8, 0.35, 0, NHAM); mapfx(NL, 'bb', e.x, e.y + 10, L.cao * 1.2, 1, 0.35); mapfx(NL, 'bb', e.x - 20, e.y, L.cao * 0.7, 1, 2.2); },
      chay: (b, L) => { if (moiBuoc(b, 36)) { fx('nut', b.x, b.y, L.cao * 0.3, 1.6, 0, 0, '', 6); toe(b, 'tan', 4, b.x, b.y, 110); } } },
    tgHuc: { chay: (b, L) => { if (moiBuoc(b, 28)) { mapfx(NL, 'sm', b.x, b.y + 4, L.cao * 0.55, 0.8); fx('vet', b.x, b.y, L.cao * 0.16, 1.4, 0, b.z.a); } } },
    tgDam1: { ra: (b, L) => { vongNham(b, L, b.z.R); } },
    tgDam2: { ra: (b, L) => { vongNham(b, L, b.z.R, true); } },
    slDap: { dap: (b, L) => { fx('song', b.x, b.y, b.z.R * 1.1, 0.4, 0, 0, '#ffb030'); for (let i = 0; i < 5; i++) { const a = i * 1.256 + 0.4, x = b.x + Math.cos(a) * b.z.R * 0.75, y = b.y + Math.sin(a) * b.z.R * 0.55; fx('vung', x, y, L.cao * 0.22, 3, 0.2, 0, NHAM); } mapfx(NL, 'bb', b.x, b.y + 8, L.cao * 1.3, 0.7); toe(b, 'tan', 20, b.x, b.y, 220); rung(3, 0.2); } },
    slNo: { ra: (b, L) => { const R = b.z.R; fx('song', b.x, b.y, R, 0.5, 0, 0, '#ff7a1a'); for (let i = 0; i < 8; i++) { const a = i * 0.785 + R; sp('slimedungnham', b.x + Math.cos(a) * R * 0.8, b.y + Math.sin(a) * R * 0.6, L.cao * 0.8, 0.7, { cho: i * 0.02, sang: true }); } toe(b, 'tan', 12, b.x, b.y, 200); rung(2.5, 0.15); } },
    // ===== ĐẦM LẦY =====
    cocLuoi: { ra: (b, L) => { const o = fx('luoi', b.x + Math.cos(b.z.a) * 14, b.y + Math.sin(b.z.a) * 8 - L.cao * 0.35, b.z.len, 0.45, 0, b.z.a); o.z = 1e9 - 3; const e = dauDai(b, b.z.len); toe(b, 'bun', 10, e.x, e.y, 130); fx('vung', e.x, e.y, L.cao * 0.22, 1.6, 0.2, 0, BUN); } },
    cocNhay: { bao: (b, L, p, p0) => { if (qua(0.15, p0, p) || qua(0.55, p0, p)) { fx('vung', b.x, b.y, L.cao * 0.4, 1.2, 0, 0, BUN); toe(b, 'bun', 6, b.x, b.y, 80); } },
      dap: (b, L) => { fx('vung', b.x, b.y, b.z.R, 2.8, 0, 0, BUN); fx('song', b.x, b.y, b.z.R * 1.15, 0.4, 0, 0, '#c8a860'); for (let i = 0; i < 4; i++) mapfx('dam-lay', 'pb', b.x + Math.cos(i * 1.571 + 0.7) * b.z.R * 0.6, b.y + Math.sin(i * 1.571 + 0.7) * b.z.R * 0.4, L.cao * 0.8, 0.9, i * 0.12, [0, 1, 2, 3, 4, 5]); toe(b, 'bun', 34, b.x, b.y, 250); toe(b, 'doc', 8, b.x, b.y, 170); rung(4, 0.2); } },
    ruaDop: { ra: (b, L) => { const p = haiHam(b, L, '#c9c3ae'); toe(b, 'da', 9, p.x, p.y, 120); rung(2.5, 0.12); } },
    ruaMai: { bao: (b, L, p, p0) => { if (qua(0.35, p0, p) || qua(0.65, p0, p) || qua(0.88, p0, p)) { fx('song', b.x, b.y, L.cao * 0.6, 0.35, 0, 0, '#d8d2bc'); toe(b, 'da', 5, b.x, b.y, 60); rung(1.5, 0.12); } },
      ra: (b, L) => { const R = b.z.R; fx('nut', b.x, b.y, R, 2.4, 0, 0, '', 9); for (let v = 0; v < 2; v++) for (let i = 0, n = 9 + v * 5; i < n; i++) { const a = i / n * 6.283 + v * 0.3, r = R * (0.55 + 0.4 * v); fx('gai', b.x + Math.cos(a) * r, b.y + Math.sin(a) * r, L.cao * (0.36 - 0.08 * v), 1.0, v * 0.16, 0, '#8f9a90'); } fx('song', b.x, b.y, R * 1.1, 0.45, 0.05); toe(b, 'da', 26, b.x, b.y, 220); rung(5, 0.35); } },
    docDap: { ra: (b, L) => { fx('song', b.x, b.y, b.z.R, 0.35, 0, 0, '#b8ff3a'); for (let i = 0; i < 6; i++) { const a = i * 1.047 + 0.4; fx('vung', b.x + Math.cos(a) * b.z.R * 0.68, b.y + Math.sin(a) * b.z.R * 0.68, L.cao * 0.22, 1.8, 0.08, 0, DOC); } toe(b, 'doc', 24, b.x, b.y, 200); } },
    docVung: { bao: (b, L, p, p0) => { if (qua(0.45, p0, p)) banDan(b.x, b.y - L.cao * 0.5, b.z.x, b.z.y, b.T * 0.55, '#8fd01c'); },
      ra: (b, L) => { fx('vung', b.z.x, b.z.y, b.z.R, 4.5, 0, 0, DOC); for (let i = 0; i < 3; i++) mapfx('dam-lay', 'gas', b.z.x + (i - 1) * b.z.R * 0.5, b.z.y, b.z.R * 1.1, 1.6, i * 0.6); for (let i = 0; i < 4; i++) mapfx('dam-lay', 'gb', b.z.x + Math.cos(i * 1.6) * b.z.R * 0.6, b.z.y + Math.sin(i * 1.6) * b.z.R * 0.4, b.z.R * 0.7, 0.9, 0.5 + i * 0.5, [0, 1, 2, 3]); fx('song', b.z.x, b.z.y, b.z.R * 1.1, 0.4, 0, 0, '#d4ff6a'); toe(b, 'doc', 30, b.z.x, b.z.y, 210); } },
    chuonLao: { ra: (b, L) => { toe(b, 'nuoc', 8, b.x, b.y, 90); },
      chay: (b, L) => { if (moiBuoc(b, 24)) { fx('xe', b.x, b.y - L.cao * 0.55, L.cao * 0.7, 0.28, 0, b.z.a, '#6ff0d0', 3); fx('song', b.x, b.y, L.cao * 0.3, 0.35, 0, 0, '#bff5ee'); } } },
    chuonLoc: { bao: (b, L, p, p0) => { if (qua(0.2, p0, p) || qua(0.55, p0, p) || qua(0.85, p0, p)) { fx('song', b.x, b.y, b.z.R * 0.8, 0.45, 0, 0, '#bff5ee'); toe(b, 'la', 4, b.x, b.y, 90); } },
      ra: (b, L) => { const R = b.z.R; for (let i = 0; i < 12; i++) { const a = i * 0.85, r = R * (0.35 + 0.6 * i / 12); fx('xe', b.x + Math.cos(a) * r, b.y + Math.sin(a) * r - 14, L.cao * 0.7, 0.4, i * 0.045, a + 1.57, i % 2 ? '#7ff0c8' : '#b6e83a', 2); } for (let i = 0; i < 6; i++) { const a = i * 1.047; fx('bong', b.x + Math.cos(a) * R * 0.7, b.y + Math.sin(a) * R * 0.7 - 12, L.cao * 0.9, 1.6, 0.2 + i * 0.04, 0, '#7fb02a'); } toe(b, 'doc', 20, b.x, b.y, 230); toe(b, 'la', 16, b.x, b.y, 220); rung(2.5, 0.3); } },
    hoaNgoam: { ra: (b, L) => { const p = haiHam(b, L, '#ff4f6a'); toe(b, 'doc', 12, p.x, p.y, 130); } },
    hoaGieo: { bao: (b, L, p, p0) => { if (qua(0.35, p0, p)) { banDan(b.x, b.y - L.cao * 0.8, b.z.x, b.z.y, b.T * 0.65, '#b8862a'); } },
      ra: (b, L) => { for (let i = 0; i < 7; i++) { const a = i * 0.9, r = b.z.R * (i ? 0.7 : 0); fx('re', b.z.x + Math.cos(a) * r, b.z.y + Math.sin(a) * r, L.cao * (i ? 0.26 : 0.45), 1.3, i * 0.05); } fx('nut', b.z.x, b.z.y, b.z.R, 1.8, 0, 0, '', 7); fx('vung', b.z.x, b.z.y, b.z.R * 0.6, 2.2, 0.1, 0, DOC); toe(b, 'dat', 16, b.z.x, b.z.y, 160); toe(b, 'la', 12, b.z.x, b.z.y, 150); } },
    sauDuoi: { ra: (b, L) => { const R = b.z.R; for (let i = -2; i <= 2; i++) { const a = b.z.a + i * 0.42, x = b.x + Math.cos(a) * R * 0.7, y = b.y + Math.sin(a) * R * 0.7; fx('xe', x, y, L.cao * 0.45, 0.4, (i + 2) * 0.035, a + 1.57, '#6fd8c8', 3); fx('vung', x, y, L.cao * 0.12, 1.4, (i + 2) * 0.035, 0, NUOC); toe(b, 'nuoc', 6, x, y, 150); } rung(4, 0.2); } },
    sauLao: { ra: (b, L) => { fx('vung', b.x, b.y, L.cao * 0.35, 1.8, 0, 0, NUOC); toe(b, 'nuoc', 20, b.x, b.y, 170); },
      chay: (b, L) => { if (moiBuoc(b, 30)) { fx('vung', b.x, b.y, L.cao * 0.2, 1.7, 0, 0, NUOC); vang(b, 'nuoc', 7, b.x, b.y, b.z.a + 3.14, 1.4, 50, 160, 100, 240, 2, 4.5); } },
      het: (b, L) => { const x = b.x + Math.cos(b.z.a) * L.cao * 0.35, y = b.y + Math.sin(b.z.a) * L.cao * 0.25; fx('song', x, y, L.cao * 0.7, 0.4, 0, 0, '#a8f0e8'); toe(b, 'nuoc', 30, x, y, 220); toe(b, 'bun', 14, x, y, 180); rung(6, 0.25); } },
    sauGam: { bao: (b, L, p, p0) => { if (qua(0.3, p0, p) || qua(0.55, p0, p) || qua(0.8, p0, p)) { for (let i = 0; i < 5; i++) { const a = rnd(0, 6.283), r = rnd(0.35, 0.95) * b.z.R, x = b.x + Math.cos(a) * r, y = b.y + Math.sin(a) * r; fx('vung', x, y, L.cao * 0.09, 1.0, 0, 0, BUN); toe(b, 'bun', 2, x, y, 40); } rung(2, 0.2); } },
      ra: (b, L) => { const R = b.z.R; for (let v = 0; v < 3; v++) for (let i = 0, n = 7 + v * 4; i < n; i++) { const a = i / n * 6.283 + v * 0.5, r = R * (0.35 + 0.31 * v), x = b.x + Math.cos(a) * r, y = b.y + Math.sin(a) * r; fx('gai', x, y, L.cao * (0.24 - 0.04 * v), 0.7, v * 0.14, 0, '#6b5126'); fx('vung', x, y, L.cao * 0.1, 2.4, v * 0.14 + 0.2, 0, BUN); } for (let i = 0; i < 3; i++) fx('song', b.x, b.y, R * 1.05, 0.6, i * 0.14, 0, '#d4b870'); toe(b, 'bun', 60, b.x, b.y, 320); rung(8, 0.6); } },
    retQuat: { ra: (b, L) => { const p = vetCao(b, L, b.z.R * 0.65, L.cao * 0.75, '#b25cf0', 5, 1.1); toe(b, 'gaidoc', 8, p.x, p.y, 140); toe(b, 'doc', 8, p.x, p.y, 120); rung(3, 0.15); } },
    retDap: { ra: (b, L) => { gaiDai(b, L, 7, '#6a2c90', 0.24, 0.045); for (let i = 1; i <= 4; i++) { const p = dauDai(b, b.z.len * i / 4.4); fx('vung', p.x, p.y, L.cao * 0.14, 2.2, i * 0.05, 0, DOC); toe(b, 'gaidoc', 5, p.x, p.y, 130); } rung(5, 0.25); } },
    retPhun: { ra: (b, L) => { for (let i = 0; i < b.hat.length * 0.7; i++) vang(b, i % 3 ? 'gaidoc' : 'doc', 1, b.x, b.y, b.z.a, 0.22, 200, b.z.len * 2.3, 60, 220, 2.5, 5); for (let i = 3; i <= 6; i++) { const p = dauDai(b, b.z.len * i / 6.3); fx('bong', p.x, p.y - 16, L.cao * 0.55, 1.3, i * 0.06, 0, '#8a3ca8'); } rung(3, 0.25); } },
    retMua: { bao: (b, L, p, p0) => { if (qua(0.55, p0, p)) for (const q of b.z.pts) banDan(q.x + 30, q.y - 190, q.x, q.y, b.T * 0.45, '#9b45d0'); },
      ra: (b, L) => { b.z.pts.forEach((q, i) => { for (let j = 0; j < 3; j++) fx('gai', q.x + (j - 1) * b.z.R * 0.5, q.y + (j % 2) * 8, L.cao * 0.18, 1.0, i * 0.03 + j * 0.02, 0, '#6a2c90'); fx('vung', q.x, q.y, b.z.R, 2.0, i * 0.03, 0, DOC); toe(b, 'doc', 4, q.x, q.y, 110); }); rung(5, 0.35); } },
    namDam: { ra: (b, L) => { const p = vetCao(b, L, b.z.R * 0.65, L.cao * 0.6, '#ff8ad8', 3, 0.8); fx('bong', p.x, p.y - 12, L.cao * 0.6, 1.2, 0, 0, '#c765b0'); toe(b, 'bao', 14, p.x, p.y, 140); vat('dam-lay', 'namNau', p.x, p.y, L.cao * 0.3, 1.4, 0.1); rung(3, 0.15); } },
    namMoc: { bao: (b, L, p, p0) => { if (qua(0.45, p0, p) || qua(0.75, p0, p)) { toe(b, 'dat', 10, b.x, b.y, 90); toe(b, 'bao', 8, b.x, b.y, 120); rung(2, 0.15); } },
      ra: (b, L) => { const R = b.z.R; for (let v = 0; v < 3; v++) for (let i = 0, n = 5 + v * 4; i < n; i++) { const a = i / n * 6.283 + v * 0.7, r = R * (0.45 + 0.27 * v); vat('dam-lay', ['namNau', 'namTim', 'namXanh'][v], b.x + Math.cos(a) * r, b.y + Math.sin(a) * r, L.cao * (0.38 - 0.04 * v), 2.0, v * 0.13); } fx('nut', b.x, b.y, R, 2.2, 0, 0, '', 9); fx('song', b.x, b.y, R * 1.1, 0.5, 0, 0, '#ffb0e8'); toe(b, 'bao', 30, b.x, b.y, 240); toe(b, 'dat', 20, b.x, b.y, 200); rung(7, 0.4); } },
    namSuong: { ra: (b, L) => { const R = b.z.R; dauDat(b.x, b.y, R, 2.4, 0.5); for (let i = 0; i < 20; i++) { const a = i * 2.4, r = R * Math.sqrt((i + 1) / 21); mapfx('dam-lay', 'gas', b.x + Math.cos(a) * r, b.y + Math.sin(a) * r, L.cao * 0.55, 2.4, i * 0.07); } for (let i = 0; i < 4; i++) fx('song', b.x, b.y, R, 0.8, i * 0.2, 0, i % 2 ? '#ff9ae0' : '#c8ff6a'); toe(b, 'bao', 70, b.x, b.y, 340); rung(3, 0.4); } },
    hyCan: { ra: (b, L) => { const p = haiHam(b, L, '#4fd8c0'); toe(b, 'nuoc', 14, p.x, p.y, 160); rung(3, 0.15); } },
    hyBaDau: { ra: (b, L) => { for (let i = -1; i <= 1; i++) { const a = b.z.a + i * 0.9, x = b.x + Math.cos(a) * b.z.R * 0.68, y = b.y + Math.sin(a) * b.z.R * 0.68; fx('xe', x, y - L.cao * 0.2, L.cao * 0.55, 0.4, (i + 1) * 0.1, a + 1.3, '#4fd8c0', 3); fx('xe', x, y, L.cao * 0.55, 0.4, (i + 1) * 0.1 + 0.03, a - 1.3, '#4fd8c0', 3); fx('vung', x, y, L.cao * 0.18, 1.8, (i + 1) * 0.1, 0, NUOC); toe(b, 'nuoc', 14, x, y, 180); } rung(5, 0.3); } },
    hyDa: { bao: (b, L, p, p0) => { if (qua(0.3, p0, p) || qua(0.6, p0, p) || qua(0.85, p0, p)) { fx('song', b.x, b.y, L.cao * 0.6, 0.4, 0, 0, '#d8ffb0'); toe(b, 'sang', 8, b.x, b.y, 70); } },
      ra: (b, L) => { gaiDai(b, L, 12, '#9aa0a8', 0.3, 0.035); for (let i = 1; i <= 6; i++) { const p = dauDai(b, b.z.len * i / 6.3); fx('nut', p.x, p.y, L.cao * 0.22, 2.2, i * 0.05, 0, '', 6); toe(b, 'da', 6, p.x, p.y, 120); } rung(5, 0.4); } },
    // ===== SA MẠC (dùng ảnh VFX của thú + vật / VFX map sa mạc) =====
    ldHuc: { ra: (b, L) => { mapfx(SM, 'du', b.x, b.y + 4, L.cao * 1.1, 0.6); }, chay: (b, L) => { if (moiBuoc(b, 26)) mapfx(SM, 'du', b.x, b.y + 4, L.cao * 0.8, 0.55); },
      het: (b, L) => { vetSp(b, L, 'heorung', b.z.len + L.cao * 0.15, L.cao * 1.4); toe(b, 'dat', 12, b.x, b.y, 150); rung(3, 0.15); } },
    ldNuoc: { ra: (b, L) => { for (let i = 0; i < 3; i++) sp('lacda', b.x, b.y + 6, L.cao * (2.2 + i * 0.7), 0.7, { cho: i * 0.22 }); toe(b, 'nuoc', 36, b.x, b.y, 210); fx('vung', b.x, b.y, L.cao * 0.55, 3, 0.2, 0, 'rgba(50,170,200,1)'); } },
    tlQuet: { ra: (b, L) => { for (let i = -2; i <= 2; i++) { const a = b.z.a + i * 0.45, x = b.x + Math.cos(a) * b.z.R * 0.7, y = b.y + Math.sin(a) * b.z.R * 0.7; sp('thanlan', x, y + 8, L.cao * 1.3, 0.55, { cho: (i + 2) * 0.05 }); vat(SM, i % 2 ? 'daVien1' : 'daVien2', x, y, L.cao * 0.45, 0.9, (i + 2) * 0.05); } toe(b, 'dat', 18, b.x + Math.cos(b.z.a) * b.z.R * 0.6, b.y + Math.sin(b.z.a) * b.z.R * 0.6, 200); rung(3, 0.15); } },
    tlAn: { ra: (b, L) => { mapfx(SM, 'wh', b.x, b.y + 10, L.cao * 2.4, 1.2); for (let i = 0; i < 5; i++) { const a = i * 1.256; mapfx(SM, 'du', b.x + Math.cos(a) * L.cao, b.y + Math.sin(a) * L.cao * 0.6, L.cao, 0.8, i * 0.07); } toe(b, 'dat', 16, b.x, b.y, 140); },
      het: (b, L) => { sp('thanlan', b.x, b.y + 8, L.cao * 2.6, 0.7); } },
    ddDa: { ra: (b, L) => { mapfx(SM, 'du', b.x, b.y + 4, L.cao, 0.6); }, chay: (b, L) => { if (moiBuoc(b, 28)) mapfx(SM, 'du', b.x, b.y + 4, L.cao * 0.7, 0.5); },
      het: (b, L) => { vetSp(b, L, 'raptor', b.z.len + L.cao * 0.2, L.cao * 1.5); toe(b, 'long', 8, b.x, b.y, 140); toe(b, 'dat', 10, b.x, b.y, 150); rung(3, 0.15); } },
    ddLoc: { ra: (b, L) => { for (let i = 0; i < 5; i++) { const a = i * 1.256; mapfx(SM, 'wh', b.x + Math.cos(a) * L.cao * 1.1, b.y + Math.sin(a) * L.cao * 0.7, L.cao * 0.9, 1.4, i * 0.09); nem(SM, 'tw', b.x, b.y, b.x + Math.cos(a + 0.6) * L.cao * 2.4, b.y + Math.sin(a + 0.6) * L.cao * 1.6, L.cao * 0.4, 0.9, i * 0.09, 60); } sp('dadieu', b.x, b.y + 8, L.cao * 3, 0.9); toe(b, 'long', 14, b.x, b.y, 200); } },
    bcKep: { ra: (b, L) => { const p = dauDai(b, b.z.R * 0.65); sp('boss-horankiem', p.x, p.y - L.cao * 0.25, L.cao * 1.4, 0.35, { a: b.z.a + 0.9 }); sp('boss-horankiem', p.x, p.y, L.cao * 1.4, 0.35, { a: b.z.a - 0.9, cho: 0.08 }); toe(b, 'dat', 10, p.x, p.y, 140); } },
    bcChich: { ra: (b, L) => { const p = dauDai(b, b.z.len); sp('boss-hydra', p.x, p.y + 8, L.cao * 2.2, 0.55, { cho: 0.3 }); mapfx(SM, 'du', p.x, p.y + 6, L.cao, 0.6, 0.3); fx('vung', p.x, p.y, L.cao * 0.4, 2.4, 0.35, 0, 'rgba(190,60,20,1)'); } },
    scDap: { ra: (b, L) => { sp('boss-giuncat', b.x, b.y + 12, b.z.R * 2.6, 0.7); for (let i = 0; i < 6; i++) { const a = i * 1.047; mapfx(SM, 'du', b.x + Math.cos(a) * b.z.R * 0.8, b.y + Math.sin(a) * b.z.R * 0.8, L.cao * 0.9, 0.7, 0.05); } toe(b, 'dat', 18, b.x, b.y, 190); rung(2, 0.12); } },
    scBao: { bao: (b, L, p, p0) => { if (qua(0.3, p0, p)) mapfx(SM, 'wh', b.z.x, b.z.y + 6, L.cao * 1.2, b.T * 0.7, 0, [0, 1]); },
      ra: (b, L) => { const x = b.z.x, y = b.z.y, R = b.z.R; mapfx(SM, 'wh', x, y + 10, R * 1.7, 2.2, 0, [1, 2, 3, 4, 3, 2, 3, 4, 3, 2, 5]); for (let i = 0; i < 4; i++) { const a = i * 1.571 + 0.5; mapfx(SM, 'wh', x + Math.cos(a) * R * 0.7, y + Math.sin(a) * R * 0.7, R * 0.6, 1.4, 0.15 + i * 0.1); } sp('slimecat', x, y + 10, R * 2.6, 0.9); toe(b, 'dat', 24, x, y, 220); rung(3, 0.25); } },
    rnCan: { ra: (b, L) => { const p = haiHam(b, L, '#9be32a'); sp('ranhomang', p.x, p.y - L.cao * 0.2, L.cao * 1.5, 0.4, { a: b.z.a }); toe(b, 'doc', 10, p.x, p.y, 140); } },
    rnNoc: { ra: (b, L) => { const p = dauDai(b, b.z.len); sp('slimedoc', p.x, p.y + 14, L.cao * 2.2, 3, { cho: 0.35, khung: [0, 1, 2, 1, 2, 1, 2, 1, 2, 3], z: p.y - 20 }); toe(b, 'doc', 12, p.x, p.y, 150); } },
    gcQuat: { ra: (b, L) => { for (let i = -2; i <= 2; i++) { const a = b.z.a + i * 0.4, x = b.x + Math.cos(a) * b.z.R * 0.72, y = b.y + Math.sin(a) * b.z.R * 0.72; mapfx(SM, 'du', x, y + 6, L.cao * 0.7, 0.6, (i + 2) * 0.05); vat(SM, 'daNhon', x, y, L.cao * 0.2, 0.9, (i + 2) * 0.05); } toe(b, 'da', 14, b.x + Math.cos(b.z.a) * b.z.R * 0.6, b.y + Math.sin(b.z.a) * b.z.R * 0.6, 190); rung(4, 0.18); } },
    gcDap: { ra: (b, L) => { const R = b.z.R; sp('boss-giuncat', b.x, b.y + 20, R * 3, 1.1); for (let i = 0; i < 8; i++) { const a = i * 0.785 + 0.2; vat(SM, i % 2 ? 'daNhon' : 'daCum', b.x + Math.cos(a) * R * 0.85, b.y + Math.sin(a) * R * 0.85, L.cao * (i % 2 ? 0.22 : 0.34), 1.4, i * 0.025); } xuong(b, L, b.x, b.y, R, 4); fx('nut', b.x, b.y, R, 2.4, 0, 0, '', 10); toe(b, 'dat', 30, b.x, b.y, 250); rung(8, 0.45); } },
    gcNgam: { bao: (b, L, p, p0) => { if (qua(0.35, p0, p) || qua(0.7, p0, p)) { sp('boss-giuncat', b.x, b.y + 10, L.cao * 1.6, 0.6); rung(2.5, 0.2); } },
      ra: (b) => { b.mo = 0.15; b.ngx = b.x; b.ngy = b.y; },
      dap: (b, L) => { b.mo = 1; const R = b.z.R; sp('boss-giuncat', b.x, b.y + 25, R * 2.8, 1.2); mapfx(SM, 'wh', b.x, b.y + 14, R * 1.3, 1.3); for (let i = 0; i < 10; i++) { const a = i * 0.628; vat(SM, i % 2 ? 'daNhon' : 'daPhien2', b.x + Math.cos(a) * R * 0.9, b.y + Math.sin(a) * R * 0.9, L.cao * (i % 2 ? 0.24 : 0.42), 1.8, i * 0.03); } xuong(b, L, b.x, b.y, R * 1.2, 6); toe(b, 'dat', 40, b.x, b.y, 300); rung(10, 0.6); },
      ra2: 0 },
    nsVuot: { ra: (b, L) => { const p = dauDai(b, b.z.R * 0.65); sp('boss-horankiem', p.x, p.y - L.cao * 0.2, L.cao * 1.5, 0.4, { a: b.z.a, sang: true }); sp('boss-hydra', p.x, p.y + 6, L.cao * 1.2, 0.4, { cho: 0.05 }); toe(b, 'da', 8, p.x, p.y, 150); rung(3, 0.15); } },
    nsCot: { bao: (b, L, p, p0) => { if (qua(0.6, p0, p)) { rung(2, 0.2); toe(b, 'dat', 8, b.x, b.y, 100); } },
      ra: (b, L) => { const ten = ['cotThap', 'cotGay', 'cot1']; for (let i = 0; i < 3; i++) for (let j = -1; j <= 1; j += 2) { const d = b.z.len * (0.3 + 0.32 * i), x = b.x + Math.cos(b.z.a) * d - Math.sin(b.z.a) * j * b.z.w * 0.24, y = b.y + Math.sin(b.z.a) * d + Math.cos(b.z.a) * j * b.z.w * 0.24; vat(SM, ten[i], x, y, L.cao * 0.36, 1.7, i * 0.12); mapfx(SM, 'du', x, y + 6, L.cao * 0.6, 0.6, i * 0.12); } gaiDai(b, L, 7, '#c98a4a', 0.16, 0.05); toe(b, 'da', 20, b.x + Math.cos(b.z.a) * b.z.len * 0.6, b.y + Math.sin(b.z.a) * b.z.len * 0.6, 200); rung(7, 0.45); } },
    nsKhien: { ra: (b, L) => { for (let i = 0; i < 4; i++) { const a = 0.785 + i * 1.571, x = b.x + Math.cos(a) * L.cao * 1.1, y = b.y + Math.sin(a) * L.cao * 0.7; vat(SM, 'cot1', x, y, L.cao * 0.26, 3.2, i * 0.1); sp('boss-nhansu', x, y + 8, L.cao * 1.2, 1.2, { cho: 0.4 + i * 0.1, sang: true }); } sp('boss-nhansu', b.x, b.y + 14, L.cao * 3, 1.4, { cho: 0.2 }); fx('song', b.x, b.y, L.cao * 1.4, 0.7, 0, 0, '#ffe27a'); toe(b, 'sang', 30, b.x, b.y, 200); } },
    bhKep: { ra: (b, L) => { const p = dauDai(b, b.z.R * 0.65); sp('boss-horankiem', p.x, p.y - L.cao * 0.2, L.cao * 1.4, 0.35, { a: b.z.a + 1 }); sp('boss-horankiem', p.x, p.y, L.cao * 1.4, 0.35, { a: b.z.a - 1, cho: 0.07 }); mapfx(SM, 'du', p.x, p.y + 6, L.cao * 0.8, 0.5); rung(3, 0.15); } },
    bhUi: { ra: (b, L) => { mapfx(SM, 'du', b.x, b.y + 4, L.cao, 0.7); }, chay: (b, L) => { if (moiBuoc(b, 34)) { mapfx(SM, 'du', b.x, b.y + 6, L.cao * 0.9, 0.6); vat(SM, 'daVien1', b.x - Math.sin(b.z.a) * 26, b.y + Math.cos(b.z.a) * 26, L.cao * 0.2, 1.1); vat(SM, 'daVien2', b.x + Math.sin(b.z.a) * 26, b.y - Math.cos(b.z.a) * 26, L.cao * 0.2, 1.1); } },
      het: (b, L) => { sp('boss-casau', b.x + Math.cos(b.z.a) * L.cao * 0.35, b.y + Math.sin(b.z.a) * L.cao * 0.25, L.cao * 1.8, 0.6); toe(b, 'dat', 30, b.x, b.y, 240); rung(8, 0.3); } },
    bhBan: { ra: (b, L) => { const p = dauDai(b, b.z.len); sp('boss-hydra', p.x, p.y + 10, L.cao * 1.8, 0.6, { cho: 0.3 }); mapfx(SM, 'du', p.x, p.y + 6, L.cao * 0.9, 0.7, 0.35); rung(3, 0.2); } },
    bhRoi: { bao: (b, L, p, p0) => { if (qua(0.55, p0, p)) b.z.pts.forEach((q, i) => sp('boss-bohung', q.x, q.y - 130, L.cao * 0.9, b.T * 0.45, { a: 1.571, khung: [1, 2], z: 1e9 - 3 })); },
      ra: (b, L) => { b.z.pts.forEach((q, i) => { sp('boss-hydra', q.x, q.y + 10, b.z.R * 2.8, 0.6, { cho: i * 0.04 }); fx('nut', q.x, q.y, b.z.R, 1.8, i * 0.04, 0, '', 6); toe(b, 'da', 4, q.x, q.y, 130); }); rung(7, 0.45); } },
    dbCao: { ra: (b, L) => { const p = dauDai(b, b.z.R * 0.65); sp('raptor', p.x, p.y - L.cao * 0.2, L.cao * 1.5, 0.4, { a: b.z.a }); toe(b, 'long', 14, p.x, p.y, 170); rung(3, 0.15); } },
    dbGio: { ra: (b, L) => { for (let i = -2; i <= 2; i++) { const a = b.z.a + i * 0.8, x = b.x + Math.cos(a) * b.z.R * 0.4, y = b.y + Math.sin(a) * b.z.R * 0.4, x2 = b.x + Math.cos(a) * b.z.R, y2 = b.y + Math.sin(a) * b.z.R; sp('dadieu', x, y + 6, L.cao * 0.9, 0.5, { cho: Math.abs(i) * 0.06 }); mapfx(SM, 'du', x2, y2 + 6, L.cao * 0.8, 0.7, 0.2); nem(SM, 'tw', x, y, x2, y2, L.cao * 0.24, 0.6, 0.05 + Math.abs(i) * 0.05, 40); } toe(b, 'long', 20, b.x, b.y, 280); rung(4, 0.25); } },
    dbLoc: { bao: (b, L, p, p0) => { if (qua(0.25, p0, p) || qua(0.6, p0, p)) { mapfx(SM, 'wh', b.x, b.y + 10, L.cao * 1.2, 0.8, 0, [0, 1]); toe(b, 'long', 6, b.x, b.y, 100); rung(2, 0.2); } },
      ra: (b, L) => { const R = b.z.R; mapfx(SM, 'wh', b.x, b.y + 16, R * 1.1, 2.6, 0, [1, 2, 3, 4, 3, 2, 3, 4, 3, 2, 5]); for (let i = 0; i < 8; i++) { const a = i * 0.785; mapfx(SM, 'wh', b.x + Math.cos(a) * R * 0.75, b.y + Math.sin(a) * R * 0.75, R * 0.32, 1.7, 0.1 + i * 0.07); nem(SM, i % 3 ? 'tw' : 'soBo', b.x, b.y, b.x + Math.cos(a + 1) * R * 1.15, b.y + Math.sin(a + 1) * R * 0.9, L.cao * 0.25, 1.1, i * 0.08, 130); } sp('boss-daibang', b.x, b.y + 20, R * 2.4, 1.2); toe(b, 'long', 30, b.x, b.y, 320); toe(b, 'dat', 30, b.x, b.y, 300); rung(9, 0.8); } },
    // ===== NÚI TUYẾT (11/12/2026): pha lê băng trồi theo vòng sóng, sân băng, tuyết + mảnh băng văng, lốc tuyết / sương của map =====
    // SÓI: vồ 2 nhịp, chân hất tuyết + vệt trượt, cắn chéo băng; hú = 3 vòng sao băng + lấp lánh
    stVo: { ra: (b, L) => { mapfx(NT, 'mi', b.x, b.y + 4, L.cao * 0.9, 0.6); toe(b, 'tuyet', 8, b.x, b.y, 110); },
      chay: (b, L) => { if (moiBuoc(b, 22)) { toe(b, 'tuyet', 3, b.x, b.y, 80); fx('vet', b.x, b.y, L.cao * 0.16, 1.6, 0, b.z.a, 'rgba(225,240,255,0.9)'); } },
      het: (b, L) => { const p = truoc(b, L.cao * 0.4); cheo(p.x, p.y, b.z.a, L.cao * 0.7, BANG, 2); sp('soituyet', p.x, p.y + 6, L.cao * 1.1, 0.45, { khung: [2, 3] }); vang(b, 'bang', 10, p.x, p.y, b.z.a, 0.7, 80, 200, 90, 220, 2.5, 5); rung(2.5, 0.12); } },
    stTru: { ra: (b, L) => { for (let i = 0; i < 3; i++) { sp('soituyet', b.x, b.y + 8, L.cao * (1.6 + i * 0.7), 0.8, { cho: i * 0.2 }); fx('song', b.x, b.y, L.cao * (1.3 + i * 0.45), 0.5, i * 0.2, 0, BANG); }
      for (let i = 0; i < 6; i++) { const a = i * 1.047 + 0.3; mapfx(NT, 'sp', b.x + Math.cos(a) * L.cao, b.y + Math.sin(a) * L.cao * 0.6, L.cao * 0.45, 0.7, 0.1 + i * 0.08); }
      vang(b, 'tuyet', 24, b.x, b.y, 0, 3.14, 60, 180, 120, 260, 2.5, 5); rung(2, 0.3); } },
    // VOI MA MÚT: hất ngà văng đá + tuyết; Kỷ Băng Hà = dẫm 2 lần, 2 vòng pha lê trồi lần lượt, sân băng, nứt
    vmHat: { ra: (b, L) => { const p = dauDai(b, b.z.R * 0.6); cheo(p.x, p.y, b.z.a, L.cao * 0.9, '#f2f6ff', 2);
      for (let i = -1; i <= 1; i++) { const a = b.z.a + i * 0.5; nem(NT, i ? 'daNho' : 'dongTuyet2', p.x, p.y, b.x + Math.cos(a) * b.z.R * 1.1, b.y + Math.sin(a) * b.z.R * 1.1, L.cao * 0.18, 0.7, 0.04, 70); }
      vang(b, 'tuyet', 16, p.x, p.y, b.z.a, 0.8, 80, 220, 100, 240, 3, 6); rung(3, 0.15); } },
    vmDam: { bao: (b, L, p, p0) => { if (qua(0.4, p0, p)) { fx('song', b.x, b.y, L.cao * 0.6, 0.35, 0, 0, '#ffffff'); toe(b, 'tuyet', 6, b.x, b.y, 80); rung(1.5, 0.1); } },
      ra: (b, L) => { const R = b.z.R; sp('voimamut', b.x, b.y + 10, R * 1.6, 0.8); fx('nut', b.x, b.y, R, 2.2, 0, 0, '', 10); fx('vung', b.x, b.y, R * 0.8, 2.6, 0.05, 0, BANGV);
        for (let v = 0; v < 2; v++) vongPhaLe(b.x, b.y, R * (0.45 + 0.42 * v), 7 + v * 5, L.cao * (0.36 - 0.08 * v), 1.4, v * 0.14, 0.012, v * 0.4);
        fx('song', b.x, b.y, R * 1.1, 0.45, 0, 0, BANG); toe(b, 'tuyet', 24, b.x, b.y, 230); toe(b, 'bang', 14, b.x, b.y, 200); rung(6 + b.ci * 2, 0.4); } },
    // TUẦN LỘC: húc để vệt băng + lấp lánh; đá hậu 2 nhịp, quạt pha lê trồi theo 2 hàng
    tlcHuc: { ra: (b, L) => { toe(b, 'tuyet', 6, b.x, b.y, 90); },
      chay: (b, L) => { if (moiBuoc(b, 24)) { fx('vet', b.x, b.y, L.cao * 0.14, 1.8, 0, b.z.a, 'rgba(170,220,250,0.85)'); mapfx(NT, 'sp', b.x, b.y - L.cao * 0.2, L.cao * 0.35, 0.5); } },
      het: (b, L) => { const p = truoc(b, L.cao * 0.4); sp('tuanloc', p.x, p.y + 6, L.cao * 1.1, 0.5, { khung: [1, 2, 3] }); vang(b, 'bang', 12, p.x, p.y, b.z.a, 0.6, 90, 210, 90, 220, 2.5, 5); rung(3, 0.15); } },
    tlcDa: { bao: (b, L, p, p0) => { if (qua(0.5, p0, p)) toe(b, 'tuyet', 6, b.x, b.y, 80); },
      ra: (b, L) => { const R = b.z.R; for (let i = -2; i <= 2; i++) for (let j = 0; j < 2; j++) { const a = b.z.a + i * 0.26, d = R * (0.45 + 0.42 * j); phaLe(b.x + Math.cos(a) * d, b.y + Math.sin(a) * d, L.cao * (0.42 - 0.12 * j), 1.1, j * 0.1 + Math.abs(i) * 0.03, i + 2 + j); }
        const p = dauDai(b, R * 0.55); fx('xe', p.x, p.y - L.cao * 0.3, L.cao * 1.2, 0.4, 0, b.z.a + 1.57, BANG, 1); sp('tuanloc', p.x, p.y + 6, L.cao * 1.5, 0.6); fx('song', p.x, p.y, L.cao * 0.6, 0.35, 0, 0, BANG);
        vang(b, 'bang', 18, b.x, b.y, b.z.a, 0.6, 100, 260, 100, 260, 2.5, 5.5); rung(4, 0.2); } },
    // SLIME PHA LÊ: đập = vòng gai băng nhỏ; bắn = vệt sương băng dọc đường bay, cụm pha lê ở đích (nhịp 2: 3 mũi)
    spDap: { ra: (b, L) => { const R = b.z.R; for (let i = 0; i < 8; i++) { const a = i * 0.785 + 0.2; fx('gai', b.x + Math.cos(a) * R * 0.7, b.y + Math.sin(a) * R * 0.7, L.cao * 0.55, 0.8, i * 0.02, 0, BANG); }
      vongPhaLe(b.x, b.y, R * 0.35, 4, L.cao * 0.4, 0.9, 0.04, 0.02, 0.5); fx('song', b.x, b.y, R, 0.35, 0, 0, BANG); toe(b, 'bang', 16, b.x, b.y, 170); toe(b, 'tuyet', 8, b.x, b.y, 120); rung(2, 0.1); } },
    spTen: { ra: (b, L) => { for (let i = 1; i <= 5; i++) { const p = dauDai(b, b.z.len * i / 5.5); fx('vet', p.x, p.y, L.cao * 0.24, 2.0, i * 0.05, b.z.a, 'rgba(200,235,255,0.85)'); mapfx(NT, 'sp', p.x, p.y, L.cao * 0.4, 0.5, i * 0.05); }
      const e = dauDai(b, b.z.len); phaLe(e.x, e.y, L.cao * 0.6, 1.2, 0.35, 3); fx('vung', e.x, e.y, L.cao * 0.45, 2.2, 0.35, 0, BANGV); mapfx(NT, 'mi', e.x, e.y + 4, L.cao * 1.2, 0.8, 0.4); },
      het: (b, L) => { const e = dauDai(b, b.z.len); toe(b, 'bang', 12, e.x, e.y, 160); rung(2, 0.1); } },
    // CÚ TUYẾT: sà cào để lông + bông tuyết; Băng Vũ = 3 dải lông vũ bay thật, 2 loạt, đích nổ bông tuyết + sương
    ctSa: { chay: (b, L) => { if (moiBuoc(b, 26)) { vang(b, 'long', 2, b.x, b.y, b.z.a + 3.14, 0.6, 30, 80, 60, 140, 3, 5); mapfx(NT, 'fl', b.x, b.y, L.cao * 0.35, 0.6); } },
      het: (b, L) => { const p = truoc(b, L.cao * 0.4); fx('xe', p.x, p.y - L.cao * 0.3, L.cao * 0.8, 0.45, 0, b.z.a + 0.4, BANG, 3); vang(b, 'tuyet', 10, p.x, p.y, b.z.a, 0.8, 60, 160, 80, 200, 2.5, 5); rung(2, 0.1); } },
    ctVu: { bao: (b, L, p, p0) => { if (qua(0.5, p0, p)) vang(b, 'long', 6, b.x, b.y, 0, 3.14, 40, 100, 120, 220, 3, 5); },
      ra: (b, L) => { for (let i = -1; i <= 1; i++) { const a = b.z.a + i * (b.z0 && b.ci ? 0.42 : 0.28), x = b.x + Math.cos(a) * b.z.len, y = b.y + Math.sin(a) * b.z.len; mapfx(NT, 'fl', x, y + 4, L.cao * 0.55, 0.9, 0.38); mapfx(NT, 'mi', x, y + 6, L.cao * 1.0, 0.8, 0.42); fx('vung', x, y, L.cao * 0.3, 1.8, 0.42, 0, BANGV); } },
      het: (b, L) => { const e = dauDai(b, b.z.len); toe(b, 'tuyet', 14, e.x, e.y, 170); toe(b, 'long', 6, e.x, e.y, 120); } },
    // CÁO TUYẾT: quật đuôi = xoáy lửa lạnh cong + mảnh băng; phun = luồng xoáy bay thật, sương + sân băng dọc dải, cụm pha lê ở đích (2 nhịp)
    cyQuat: { ra: (b, L) => { const p = dauDai(b, b.z.R * 0.55); sp('caotuyet', p.x, p.y - L.cao * 0.2, L.cao * 1.6, 0.5, { a: b.z.a, khung: [1, 2, 3] }); fx('xe', p.x, p.y - L.cao * 0.3, L.cao, 0.4, 0, b.z.a + 1.4, BANG, 3);
      vang(b, 'bang', 10, p.x, p.y, b.z.a, 0.9, 80, 200, 90, 220, 2.5, 5); toe(b, 'tuyet', 8, p.x, p.y, 120); rung(2, 0.12); } },
    cyPhun: { bao: (b, L, p, p0) => { if (qua(0.3, p0, p) || qua(0.7, p0, p)) mapfx(NT, 'sw', b.x, b.y + 6, L.cao * 0.9, 0.5, 0, [0, 1, 2]); },
      ra: (b, L) => { for (let i = 1; i <= 5; i++) { const p = dauDai(b, b.z.len * i / 5.3); mapfx(NT, 'mi', p.x, p.y + 6, L.cao * (0.8 + i * 0.1), 1.4, i * 0.07); fx('vung', p.x, p.y, L.cao * 0.3, 3, i * 0.07, 0, BANGV); }
        const e = dauDai(b, b.z.len); phaLe(e.x, e.y, L.cao * 0.7, 1.4, 0.4, 3); rung(3, 0.25); },
      het: (b, L) => { const e = dauDai(b, b.z.len); toe(b, 'bang', 16, e.x, e.y, 180); toe(b, 'tuyet', 10, e.x, e.y, 140); } },
    // TINH LINH TUYẾT: bắn quả cầu tuyết bay cung, nổ bông tuyết; bão tuyết = lốc tuyết của map giữa + 6 lốc nhỏ + bông tuyết, nhịp 2 lan rộng
    tltBan: { ra: (b, L) => { const e = dauDai(b, b.z.len); banDan(b.x, b.y - (L.bay || 0) - L.cao * 0.3, e.x, e.y, 0.35, '#e6f7ff'); mapfx(NT, 'fl', e.x, e.y + 4, L.cao * 0.9, 0.8, 0.32); fx('vung', e.x, e.y, L.cao * 0.35, 1.6, 0.32, 0, BANGV); mapfx(NT, 'sp', e.x, e.y, L.cao * 0.6, 0.6, 0.35); },
      het: (b, L) => { const e = dauDai(b, b.z.len); toe(b, 'tuyet', 10, e.x, e.y, 140); } },
    tltBao: { bao: (b, L, p, p0) => { if (qua(0.3, p0, p) || qua(0.65, p0, p)) { mapfx(NT, 'sw', b.x, b.y + 6, L.cao * 1.4, 0.6, 0, [0, 1, 2]); toe(b, 'tuyet', 6, b.x, b.y, 90); } },
      ra: (b, L) => { const R = b.z.R; mapfx(NT, 'sw', b.x, b.y + 8, R * 1.4, 2.6, 0, [1, 2, 3, 4, 3, 2, 3, 4, 3, 2, 5]);
        for (let i = 0; i < 6; i++) { const a = i * 1.047 + b.ci; mapfx(NT, 'sw', b.x + Math.cos(a) * R * 0.75, b.y + Math.sin(a) * R * 0.75, R * 0.45, 1.6, 0.1 + i * 0.08); }
        for (let i = 0; i < 10; i++) { const a = i * 2.4, r = R * Math.sqrt((i + 1) / 11); mapfx(NT, 'fl', b.x + Math.cos(a) * r, b.y + Math.sin(a) * r, L.cao * 0.5, 1.2, i * 0.1); }
        fx('song', b.x, b.y, R, 0.5, 0, 0, BANG); fx('song', b.x, b.y, R, 0.5, 0.25, 0, '#ffffff'); fx('vung', b.x, b.y, R * 0.9, 3, 0, 0, BANGV); vang(b, 'tuyet', 30, b.x, b.y, 0, 3.14, 80, 260, 60, 200, 2.5, 5); rung(2, 0.3); } },
    // RỒNG BĂNG: cào cánh chéo; vỗ cánh = 8 lốc tuyết quanh thân; hơi thở = pha lê trồi 2 hàng + sương dọc dải, rồi MƯA BĂNG 8 điểm
    rbCao: { ra: (b, L) => { const p = dauDai(b, b.z.R * 0.6); cheo(p.x, p.y, b.z.a, L.cao * 0.6, BANG, 3); sp('boss-rongbang', p.x, p.y + 6, L.cao * 0.7, 0.5, { khung: [0, 1, 3] }); vang(b, 'bang', 14, p.x, p.y, b.z.a, 0.8, 90, 230, 90, 230, 3, 6); rung(4, 0.15); } },
    rbGio: { bao: (b, L, p, p0) => { if (qua(0.5, p0, p)) { mapfx(NT, 'sw', b.x, b.y + 8, L.cao * 0.6, 0.6, 0, [0, 1, 2]); rung(1.5, 0.15); } },
      ra: (b, L) => { const R = b.z.R; for (let i = 0; i < 8; i++) { const a = i * 0.785; mapfx(NT, 'sw', b.x + Math.cos(a) * R * 0.8, b.y + Math.sin(a) * R * 0.8, L.cao * 0.4, 1.2, i * 0.05); }
        mapfx(NT, 'mi', b.x, b.y + 10, R * 1.6, 1.4); fx('song', b.x, b.y, R * 1.1, 0.45, 0, 0, BANG); fx('song', b.x, b.y, R * 1.1, 0.45, 0.2, 0, '#ffffff'); vang(b, 'tuyet', 36, b.x, b.y, 0, 3.14, 160, 340, 60, 180, 3, 6); rung(5, 0.3); } },
    rbTho: { bao: (b, L, p, p0) => { if (qua(0.3, p0, p) || qua(0.6, p0, p) || qua(0.85, p0, p)) { const m = truoc(b, L.cao * 0.3); mapfx(NT, 'sp', m.x, m.y - L.cao * 0.2, L.cao * 0.4, 0.4); } },
      ra: (b, L) => { for (let i = 1; i <= 8; i++) { const p = dauDai(b, b.z.len * i / 8.3), l = (i % 2 ? 1 : -1) * b.z.w * 0.25; phaLe(p.x - Math.sin(b.z.a) * l, p.y + Math.cos(b.z.a) * l, L.cao * 0.22, 1.8, i * 0.05, i); mapfx(NT, 'mi', p.x, p.y + 6, L.cao * 0.55, 1.2, i * 0.04); if (i % 2) fx('vung', p.x, p.y, b.z.w * 0.45, 3.5, i * 0.05, 0, BANGV); }
        gaiDai(b, L, 10, BANG, 0.14, 0.04); vang(b, 'bang', 30, b.x, b.y, b.z.a, 0.25, 200, b.z.len * 2.2, 60, 200, 3, 6); rung(6, 0.4); } },
    rbMua: { bao: (b, L, p, p0) => { if (qua(0.55, p0, p)) for (const q of b.z.pts) banDan(q.x + 30, q.y - 190, q.x, q.y, b.T * 0.45, '#cfeeff'); },
      ra: (b, L) => { b.z.pts.forEach((q, i) => { phaLe(q.x, q.y, L.cao * 0.26, 1.6, i * 0.03, i); fx('nut', q.x, q.y, b.z.R, 1.8, i * 0.03, 0, '', 6); fx('vung', q.x, q.y, b.z.R * 0.9, 2.2, i * 0.03, 0, BANGV); toe(b, 'bang', 4, q.x, q.y, 130); }); rung(6, 0.4); } },
    // GẤU TUYẾT: vuốt 4 vệt + vụn băng; đập đất = nứt + đá/đống tuyết trồi vòng; địa chấn = 3 nhịp vòng pha lê lan rộng dần
    gtVuot: { ra: (b, L) => { const p = dauDai(b, b.z.R * 0.6); fx('xe', p.x, p.y - L.cao * 0.2, L.cao * 0.7, 0.45, 0, b.z.a + 1.3, BANG, 4); sp('boss-gautuyet', p.x, p.y + 6, L.cao * 0.6, 0.5, { khung: [0, 1] }); toe(b, 'tuyet', 14, p.x, p.y, 150); toe(b, 'bang', 6, p.x, p.y, 130); rung(4, 0.15); } },
    gtDap: { bao: (b, L, p, p0) => { if (qua(0.6, p0, p)) toe(b, 'tuyet', 6, b.x, b.y, 80); },
      ra: (b, L) => { const R = b.z.R; sp('boss-gautuyet', b.x, b.y + 12, R * 2.2, 0.9); fx('nut', b.x, b.y, R, 2.4, 0, 0, '', 10);
        for (let i = 0; i < 8; i++) { const a = i * 0.785 + 0.3; vat(NT, i % 2 ? 'daNho' : 'dongTuyet2', b.x + Math.cos(a) * R * 0.85, b.y + Math.sin(a) * R * 0.85, L.cao * 0.2, 1.3, i * 0.02); }
        fx('song', b.x, b.y, R * 1.15, 0.45, 0, 0, BANG); toe(b, 'tuyet', 30, b.x, b.y, 240); toe(b, 'da', 10, b.x, b.y, 200); rung(8, 0.4); } },
    gtChan: { bao: (b, L, p, p0) => { if (qua(0.5, p0, p)) { toe(b, 'tuyet', 6, b.x, b.y, 90); rung(1.5, 0.12); } },
      ra: (b, L) => { const R = b.z.R; sp('boss-gautuyet', b.x, b.y + 12, R * 1.5, 0.8); fx('nut', b.x, b.y, R, 2.2, 0, 0, '', 8 + b.ci * 2);
        vongPhaLe(b.x, b.y, R * 0.86, 8 + b.ci * 4, L.cao * (0.2 - 0.02 * b.ci), 1.3, 0, 0.012, b.ci * 0.3); if (b.ci) vongPhaLe(b.x, b.y, R * 0.5, 6, L.cao * 0.16, 1.1, 0.08, 0.015, 0.2);
        fx('song', b.x, b.y, R * 1.1, 0.45, 0, 0, BANG); fx('vung', b.x, b.y, R * 0.7, 2.4, 0, 0, BANGV); toe(b, 'bang', 18, b.x, b.y, 220); toe(b, 'tuyet', 14, b.x, b.y, 200); rung(6 + b.ci * 2, 0.35); } },
    // YETI: đấm lao để vệt tuyết, nổ tuyết ở cuối; đập 2 tay ném đá/tuyết tung ra; thiên thạch = tảng pha lê BAY cung tới đích, nổ, sân băng 8s, rồi mảnh băng văng xuống 7 điểm
    ytDam: { chay: (b, L) => { if (moiBuoc(b, 28)) { toe(b, 'tuyet', 4, b.x, b.y, 90); fx('vet', b.x, b.y, L.cao * 0.12, 1.6, 0, b.z.a, 'rgba(230,242,255,0.9)'); } },
      het: (b, L) => { const p = truoc(b, L.cao * 0.3); sp('boss-yeti', p.x, p.y + 8, L.cao * 0.7, 0.5, { khung: [0, 1, 3] }); fx('song', p.x, p.y, L.cao * 0.4, 0.35, 0, 0, BANG); toe(b, 'bang', 12, p.x, p.y, 180); toe(b, 'tuyet', 10, p.x, p.y, 150); rung(5, 0.18); } },
    ytDap: { bao: (b, L, p, p0) => { if (qua(0.6, p0, p)) toe(b, 'tuyet', 6, b.x, b.y, 80); },
      ra: (b, L) => { const R = b.z.R; fx('nut', b.x, b.y, R, 2.4, 0, 0, '', 10); for (let j = -1; j <= 1; j += 2) sp('boss-yeti', b.x + j * R * 0.35, b.y + 10, R * 1.3, 0.7, { cho: (j + 1) * 0.04 });
        for (let i = 0; i < 6; i++) { const a = i * 1.047 + 0.4; nem(NT, ['daNho', 'dongTuyet2', 'daVua'][i % 3], b.x, b.y, b.x + Math.cos(a) * R * 1.2, b.y + Math.sin(a) * R * 1.0, L.cao * 0.13, 0.75, i * 0.03, 100); }
        fx('song', b.x, b.y, R * 1.15, 0.45, 0, 0, BANG); toe(b, 'tuyet', 34, b.x, b.y, 260); toe(b, 'da', 10, b.x, b.y, 220); rung(9, 0.45); } },
    ytNem: { bao: (b, L, p, p0) => { if (qua(0.4, p0, p)) toe(b, 'tuyet', 8, b.x, b.y, 90); },
      ra: (b, L) => { const e = dauDai(b, b.z.len), t = 0.5; b.ex = e.x; b.ey = e.y; nem(NT, 'phaLeLon', b.x, b.y - L.cao * 0.2, e.x, e.y, L.cao * 0.3, t, 0, 130);
        sp('boss-yeti', e.x, e.y + 12, L.cao * 1.5, 0.9, { cho: t - 0.02 }); fx('vung', e.x, e.y, L.cao * 0.85, 8, t, 0, BANGV); fx('nut', e.x, e.y, L.cao * 0.8, 2.6, t, 0, '', 10);
        vongPhaLe(e.x, e.y, L.cao * 0.55, 8, L.cao * 0.2, 1.6, t, 0.015, 0.2); fx('song', e.x, e.y, L.cao * 0.95, 0.5, t, 0, BANG); mapfx(NT, 'mi', e.x, e.y + 8, L.cao * 1.4, 1.2, t); },
      het: (b, L) => { toe(b, 'bang', 36, b.ex, b.ey, 280); toe(b, 'tuyet', 20, b.ex, b.ey, 220); rung(9, 0.45); } },
    ytVo: { bao: (b, L, p, p0) => { if (qua(0.35, p0, p)) b.z.pts.forEach((q, i) => nem(NT, PHALE[i % 4], b.ex || b.x, b.ey || b.y, q.x, q.y, L.cao * 0.12, b.T * 0.6, i * 0.02, 140)); },
      ra: (b, L) => { b.z.pts.forEach((q, i) => { phaLe(q.x, q.y, L.cao * 0.22, 1.4, i * 0.03, i); fx('nut', q.x, q.y, b.z.R, 1.6, i * 0.03, 0, '', 6); toe(b, 'bang', 5, q.x, q.y, 140); }); rung(6, 0.35); } },
    // PHƯỢNG HOÀNG BĂNG: cào bằng lông vũ băng; vỗ cánh = 7 lông bay xòe quạt, đích bông tuyết + pha lê; tái sinh = kén pha lê + vòng 12 pha lê, rồi NỔ vòng rộng
    phCao: { ra: (b, L) => { const p = dauDai(b, b.z.R * 0.6); sp('cutuyet', p.x, p.y - L.cao * 0.15, L.cao * 0.8, 0.5, { a: b.z.a, khung: [1, 2, 3] }); fx('xe', p.x, p.y - L.cao * 0.2, L.cao * 0.6, 0.42, 0, b.z.a + 1.2, BANG, 3); toe(b, 'tuyet', 10, p.x, p.y, 140); toe(b, 'long', 6, p.x, p.y, 120); rung(3, 0.12); } },
    phCanh: { ra: (b, L) => { const R = b.z.R; for (let i = -3; i <= 3; i++) { const a = b.z.a + i * 0.32, x = b.x + Math.cos(a) * R, y = b.y + Math.sin(a) * R, t = 0.32 + Math.abs(i) * 0.03;
        banDan(b.x, b.y - (L.bay || 0) - 20, x, y, t, '#dff5ff'); mapfx(NT, 'fl', x, y + 4, L.cao * 0.28, 0.8, t); phaLe(x, y, L.cao * 0.14, 1.0, t + 0.02, i + 3); }
        vang(b, 'tuyet', 26, b.x, b.y, b.z.a, 1.0, 120, 300, 60, 180, 2.5, 5); rung(4, 0.25); } },
    phTai: { bao: (b, L, p, p0) => { if (qua(0.3, p0, p) || qua(0.6, p0, p) || qua(0.85, p0, p)) for (let i = 0; i < 4; i++) { const a = i * 1.571 + p * 3; mapfx(NT, 'sp', b.x + Math.cos(a) * L.cao * 0.6, b.y + Math.sin(a) * L.cao * 0.4, L.cao * 0.3, 0.4); } },
      ra: (b, L) => { const R = b.z.R; sp('boss-phuonghoang', b.x, b.y + 10, R * 2.2, 1.2); vongPhaLe(b.x, b.y, R * 0.92, 12, L.cao * 0.2, 4, 0, 0.04, 0);
        for (let i = 0; i < 5; i++) { const a = i * 1.256; mapfx(NT, 'mi', b.x + Math.cos(a) * R * 0.5, b.y + Math.sin(a) * R * 0.5, R * 0.8, 2.4, i * 0.15); }
        for (let i = 0; i < 8; i++) { const a = i * 2.4, r = R * Math.sqrt((i + 1) / 9); mapfx(NT, 'sp', b.x + Math.cos(a) * r, b.y + Math.sin(a) * r, L.cao * 0.3, 0.8, 0.2 + i * 0.25); }
        fx('vung', b.x, b.y, R * 0.95, 6, 0, 0, BANGV); for (let i = 0; i < 3; i++) fx('song', b.x, b.y, R, 0.5, i * 0.25, 0, i % 2 ? '#ffffff' : BANG); toe(b, 'bang', 24, b.x, b.y, 200); toe(b, 'tuyet', 16, b.x, b.y, 160); rung(5, 0.4); } },
    phNo: { bao: (b, L, p, p0) => { if (qua(0.5, p0, p)) { fx('song', b.x, b.y, L.cao * 0.7, 0.4, 0, 0, BANG); rung(2, 0.2); } },
      ra: (b, L) => { const R = b.z.R; sp('boss-phuonghoang', b.x, b.y + 12, R * 2.6, 1.0); vongPhaLe(b.x, b.y, R * 0.95, 16, L.cao * 0.22, 1.6, 0, 0.008, 0.2); vongPhaLe(b.x, b.y, R * 0.6, 10, L.cao * 0.18, 1.4, 0.06, 0.01, 0);
        for (let i = 0; i < 8; i++) { const a = i * 0.785; mapfx(NT, 'fl', b.x + Math.cos(a) * R * 0.8, b.y + Math.sin(a) * R * 0.8, L.cao * 0.25, 1.0, 0.1 + i * 0.03); }
        for (let i = 0; i < 3; i++) fx('song', b.x, b.y, R * 1.1, 0.5, i * 0.12, 0, i % 2 ? '#ffffff' : BANG); vang(b, 'bang', 40, b.x, b.y, 0, 3.14, 200, 420, 80, 240, 3, 6); rung(8, 0.5); } },
    // ===== RỪNG RẬM =====
    // HEO RỪNG: cào đất 2 lần -> lao để lại rãnh đất xới -> cuối dải hất tung đất + lá
    heoHat: { ra: (b, L) => { const p = vetCao(b, L, L.cao * 0.6, L.cao * 0.6, '#c89a5a', 2, -0.5); vang(b, 'dat', 14, p.x, p.y, b.z.a, 0.9, 40, 170, 90, 200, 2.5, 5.5); fx('nut', p.x, p.y, L.cao * 0.35, 0.9, 0, 0, '', 5); } },
    heoHuc: {
      bao: (b, L, p, p0) => { if (qua(0.2, p0, p) || qua(0.55, p0, p) || qua(0.85, p0, p)) { vang(b, 'dat', 12, b.x + b.face * L.cao * 0.4, b.y, b.z.a + 3.14, 0.7, 60, 190, 80, 180, 2.5, 6); fx('vet', b.x + b.face * L.cao * 0.4, b.y + 2, L.cao * 0.2, 2, 0, b.z.a); rung(1.5, 0.12); } },
      chay: (b, L) => { if (moiBuoc(b, 20)) { fx('vet', b.x, b.y + 2, L.cao * 0.24, 1.8, 0, b.z.a); vang(b, 'dat', 3, b.x, b.y, b.z.a + 3.14, 1.2, 30, 110, 60, 170, 2, 5); } },
      het: (b, L) => { vang(b, 'dat', 22, b.x, b.y, b.z.a, 1.4, 60, 220, 120, 260, 3, 7); vang(b, 'la', 14, b.x, b.y, 0, 3.14, 50, 170, 60, 150, 4, 7); fx('nut', b.x, b.y, L.cao * 0.7, 1.4); fx('song', b.x, b.y, L.cao * 0.8, 0.35, 0, 0, '#d9b57a'); rung(3.5, 0.2); } },
    // RAPTOR: lướt rơi lông vũ -> quay đầu vồ lại
    rapVo: { ra: (b, L) => { const p = vetCao(b, L, b.z.len * 0.7, L.cao * 0.7, '#ff9a2a', 3, 0.35); vang(b, 'long', 8, p.x, p.y, b.z.a, 1.5, 30, 130, 30, 100, 4, 6.5); } },
    rapLuot: { ra: (b, L) => { vang(b, 'long', 8, b.x, b.y, b.z.a + 3.14, 0.9, 50, 160, 40, 120, 4, 7); vang(b, 'dat', 6, b.x, b.y, b.z.a + 3.14, 0.7, 40, 130, 60, 140, 2, 4); },
      chay: (b, L) => { if (moiBuoc(b, 16)) { vang(b, 'long', 2, b.x, b.y, b.z.a + 3.14, 1.0, 20, 80, 30, 90, 4, 7); fx('vet', b.x, b.y - L.cao * 0.35, L.cao * 0.28, 0.25, 0, b.z.a, 'rgba(80,230,220,0.5)'); } } },
    rapQuayDau: { bao: (b, L, p, p0) => { if (qua(0.05, p0, p)) { fx('song', b.x, b.y, L.cao * 0.5, 0.3, 0, 0, '#7ff0e0'); vang(b, 'dat', 10, b.x, b.y, 0, 3.14, 40, 120, 40, 120, 2, 4); } },
      chay: (b, L) => HIEU.rapLuot.chay(b, L),
      het: (b, L) => { fx('xe', b.x, b.y - L.cao * 0.25, L.cao * 1.1, 0.5, 0, b.z.a + 0.6, '#ff9a2a', 3); vang(b, 'long', 16, b.x, b.y, 0, 3.14, 50, 190, 50, 150, 4, 7); } },
    // SÓI XÁM: hú sóng âm + lá cuốn -> xoáy cắn quanh thân
    soiCan: { ra: (b, L) => { const p = dauDai(b, b.z.len * 0.75); fx('xe', p.x, p.y - 20, L.cao * 0.55, 0.35, 0, b.z.a + 1.2, '#dfe8ff', 2); fx('xe', p.x, p.y - 8, L.cao * 0.55, 0.35, 0.05, b.z.a - 1.2, '#dfe8ff', 2); vang(b, 'dat', 6, p.x, p.y, b.z.a, 1, 30, 110, 50, 120, 2, 4); } },
    soiHu: { ra: (b, L) => { for (let i = 0; i < 3; i++) fx('song', b.x, b.y, b.z.R, 0.55, i * 0.14, 0, '#cfe0ff'); vang(b, 'la', 24, b.x, b.y, 0, 3.14, 80, 230, 60, 160, 4, 7); rung(2, 0.25); } },
    soiXoay: { ra: (b, L) => { for (let i = 0; i < 8; i++) { const a = i * 0.785 + 0.3; fx('xe', b.x + Math.cos(a) * b.z.R * 0.72, b.y + Math.sin(a) * b.z.R * 0.72, L.cao * 0.55, 0.35, i * 0.04, a + 1.57, '#9fc0ff', 3); } vang(b, 'dat', 18, b.x, b.y, 0, 3.14, 90, 220, 50, 130, 2, 5); fx('song', b.x, b.y, b.z.R, 0.35); } },
    // BÁO ĐEN: ẩn bóng -> vồ 2 nhịp, vệt X tím + máu + bóng tan
    baoVuot: { ra: (b, L) => { const p = vetCao(b, L, b.z.R * 0.65, L.cao * 0.75, '#b04bff', 3, 1.0); vang(b, 'mau', 7, p.x, p.y, b.z.a, 0.9, 30, 110, 60, 140, 2, 3.5); } },
    baoAn: { bao: (b, L, p, p0) => { b.mo = 1 - 0.82 * Math.min(1, p * 1.6); if (qua(0.1, p0, p) || qua(0.45, p0, p)) { fx('bong', b.x, b.y - L.cao * 0.35, L.cao * 1.1, 0.9); vang(b, 'khoi', 8, b.x, b.y, 0, 3.14, 10, 60, 10, 50, 5, 9); } },
      ra: (b) => { b.mo = 0.55; }, chay: (b, L) => HIEU.baoVo.chay(b, L), het: (b, L) => HIEU.baoVo.het(b, L) },
    baoVo: { bao: (b, L, p) => { b.mo = 0.3; },
      ra: (b) => { b.mo = 0.8; },
      chay: (b, L) => { if (moiBuoc(b, 24)) fx('bong', b.x, b.y - L.cao * 0.35, L.cao * 0.75, 0.5); },
      het: (b, L) => { b.mo = 1; const y = b.y - L.cao * 0.3; fx('xe', b.x, y, L.cao * 1.4, 0.55, 0, 0.78, '#a63cff', 2); fx('xe', b.x, y, L.cao * 1.4, 0.55, 0.07, 2.36, '#a63cff', 2); vang(b, 'mau', 14, b.x, b.y, b.z.a, 1.3, 40, 170, 60, 180, 2, 4); fx('vet', b.x, b.y + 4, L.cao * 0.22, 2.2, 0, 0, 'rgba(120,16,26,0.6)'); } },
    // GẤU RÊU PHONG: vuốt rêu | dậm gai trồi từng vòng | gầm sóng âm + bào tử
    gauVuot: { ra: (b, L) => { const p = vetCao(b, L, b.z.R * 0.65, L.cao * 0.7, '#8fdc4a', 4, 0.9); vang(b, 'da', 8, p.x, p.y, b.z.a, 0.8, 50, 170, 100, 220, 3, 5); vang(b, 'la', 8, p.x, p.y, b.z.a, 1, 40, 140, 40, 120, 4, 7); rung(3, 0.15); } },
    gauDam: { bao: (b, L, p, p0) => { if (qua(0.5, p0, p) || qua(0.8, p0, p)) { vang(b, 'dat', 10, b.x, b.y, 0, 3.14, 30, 90, 80, 170, 2, 4); rung(2, 0.15); } },
      ra: (b, L) => { const R = b.z.R; fx('nut', b.x, b.y, R, 2.6, 0, 0, '', 11);
        for (let v = 0; v < 3; v++) { const r = R * (0.38 + 0.31 * v), n = 7 + v * 4; for (let i = 0; i < n; i++) { const a = i / n * 6.283 + v * 0.4; fx('gai', b.x + Math.cos(a) * r, b.y + Math.sin(a) * r, L.cao * (0.2 - 0.025 * v), 0.85, v * 0.13, a); } }
        fx('song', b.x, b.y, R * 1.05, 0.45, 0, 0, '#d9c08a'); vang(b, 'da', 30, b.x, b.y, 0, 3.14, 90, 260, 140, 320, 3, 7); vang(b, 'dat', 24, b.x, b.y, 0, 3.14, 60, 200, 100, 240, 2.5, 5); rung(9, 0.5); } },
    gauGam: { bao: (b, L, p, p0) => { if (qua(0.4, p0, p) || qua(0.75, p0, p)) rung(2, 0.2); },
      ra: (b, L) => { for (let i = 0; i < 4; i++) fx('song', b.x, b.y, b.z.R, 0.65, i * 0.13, 0, i % 2 ? '#b6f07a' : '#f4e6b8'); vang(b, 'bao', 30, b.x, b.y, 0, 3.14, 90, 300, 10, 70, 2.5, 5); vang(b, 'la', 40, b.x, b.y, 0, 3.14, 90, 300, 80, 220, 4.5, 8); rung(7, 0.7); } },
    // HỔ RĂNG KIẾM: 3 lần lao vệt xé trắng | nhảy đập 4 vệt cào tỏa ra
    hoVuot: { ra: (b, L) => { const p = vetCao(b, L, b.z.R * 0.65, L.cao * 0.85, '#ffd27a', 3, -0.9); vang(b, 'dat', 12, p.x, p.y, b.z.a, 0.9, 50, 170, 60, 160, 2.5, 5); rung(3, 0.15); } },
    hoDap: { dap: (b, L) => { const R = b.z.R; for (let i = 0; i < 4; i++) { const a = 0.785 + i * 1.571; fx('xe', b.x + Math.cos(a) * R * 0.55, b.y + Math.sin(a) * R * 0.55, R * 0.9, 0.7, 0, a, '#ffb24a', 3); }
        fx('nut', b.x, b.y, R * 0.8, 2); fx('song', b.x, b.y, R * 1.1, 0.4); vang(b, 'dat', 40, b.x, b.y, 0, 3.14, 90, 280, 90, 240, 3, 7); rung(7, 0.35); } },
    hoLao: { ra: (b, L) => { vang(b, 'dat', 14, b.x, b.y, b.z.a + 3.14, 0.7, 60, 200, 60, 160, 2.5, 5); rung(2, 0.12); },
      chay: (b, L) => { if (moiBuoc(b, 42)) { fx('xe', b.x, b.y - L.cao * 0.3, L.cao * 0.65, 0.35, 0, b.z.a, '#e8f4ff', 3); fx('vet', b.x, b.y + 3, L.cao * 0.14, 1.2, 0, b.z.a); vang(b, 'dat', 4, b.x, b.y, b.z.a + 3.14, 1.2, 40, 120, 60, 150, 2, 5); } },
      het: (b, L) => { fx('xe', b.x, b.y - L.cao * 0.25, L.cao * 1.1, 0.4, 0, b.z.a + 1.2, '#fff0c0', 4); vang(b, 'dat', 12, b.x, b.y, b.z.a, 1, 60, 180, 60, 160, 3, 6); rung(4, 0.15); } },
    // MÃNG XÀ: cắn | quật vệt nước + lá | siết: vòng co hẹp, lá hút vào rồi nổ
    xaCan: { ra: (b, L) => { const p = dauDai(b, b.z.R * 0.65); fx('xe', p.x, p.y - 30, L.cao * 0.5, 0.4, 0, b.z.a + 1.25, '#7ee04a', 2); fx('xe', p.x, p.y, L.cao * 0.5, 0.4, 0.05, b.z.a - 1.25, '#7ee04a', 2); vang(b, 'nuoc', 12, p.x, p.y, b.z.a, 1, 40, 150, 70, 170, 2, 4); rung(3, 0.12); } },
    xaQuat: { ra: (b, L) => { for (let i = 1; i <= 6; i++) { const p = dauDai(b, b.z.len * i / 6.4); fx('vet', p.x, p.y, L.cao * 0.17, 1.8, i * 0.03, b.z.a, 'rgba(70,170,190,0.55)'); vang(b, 'nuoc', 6, p.x, p.y, b.z.a, 1.7, 30, 120, 80, 200, 2, 4.5); } const e = dauDai(b, b.z.len * 0.9); vang(b, 'la', 18, e.x, e.y, 0, 3.14, 50, 170, 60, 160, 4, 7); fx('song', e.x, e.y, L.cao * 0.55, 0.4, 0, 0, '#9fe8f0'); rung(5, 0.2); } },
    xaSiet: { bao: (b, L, p, p0) => { if (p0 === 0) fx('co', b.x, b.y, b.z.R, b.T);
        if (qua(0.1, p0, p) || qua(0.35, p0, p) || qua(0.6, p0, p)) for (let i = 0; i < 14; i++) { const q = hatMoi(b, 'la'); if (!q) break; const a = i / 14 * 6.283 + p * 3, r = b.z.R * 1.35; q.x = b.x + Math.cos(a) * r; q.y = b.y + Math.sin(a) * r; q.z = rnd(8, 40); q.vx = -Math.cos(a) * r * 2.2; q.vy = -Math.sin(a) * r * 2.2; q.vz = rnd(0, 40); q.s = rnd(5, 8); q.life = 0.75; } },
      ra: (b, L) => { fx('song', b.x, b.y, b.z.R * 1.1, 0.4, 0, 0, '#ff8aa0'); fx('song', b.x, b.y, b.z.R, 0.5, 0.1, 0, '#9fe87a'); fx('nut', b.x, b.y, b.z.R * 0.9, 1.8); vang(b, 'la', 30, b.x, b.y, 0, 3.14, 100, 280, 80, 220, 4, 8); vang(b, 'dat', 20, b.x, b.y, 0, 3.14, 80, 220, 90, 200, 2.5, 5); rung(7, 0.4); } },
    // TINH LINH CỔ THỤ: quét cành | nhiều vòng rễ trồi | hồi: vòng lá lan + hạt sáng bay lên
    cayQuet: { ra: (b, L) => { for (let i = -2; i <= 2; i++) { const a = b.z.a + i * b.z.half / 2.3, r = b.z.R * 0.72; fx('re', b.x + Math.cos(a) * r, b.y + Math.sin(a) * r, L.cao * 0.2, 0.9, (i + 2) * 0.04); } vang(b, 'la', 28, b.x, b.y, b.z.a, b.z.half, 90, 250, 60, 160, 4, 7); rung(3, 0.2); } },
    cayRe: { bao: (b, L, p, p0) => { if (qua(0.45, p0, p) || qua(0.75, p0, p)) { for (const q of b.z.pts) vang(b, 'dat', 2, q.x, q.y, 0, 3.14, 10, 40, 50, 120, 2, 4); rung(1.5, 0.15); } },
      ra: (b, L) => { b.z.pts.forEach((q, i) => { fx('re', q.x, q.y, L.cao * 0.36, 1.1, i * 0.04); fx('nut', q.x, q.y, b.z.R * 1.1, 1.7, i * 0.04, 0, '', 6); vang(b, 'dat', 7, q.x, q.y, 0, 3.14, 30, 110, 100, 220, 2.5, 5); vang(b, 'la', 3, q.x, q.y, 0, 3.14, 30, 90, 80, 160, 4, 6); }); rung(5, 0.35); } },
    cayHoi: { ra: (b, L) => { for (let i = 0; i < 3; i++) fx('song', b.x, b.y, L.cao * 1.5, 0.9, i * 0.25, 0, '#9dff7a'); vang(b, 'sang', 40, b.x, b.y, 0, 3.14, 20, 200, 20, 70, 2.5, 5); vang(b, 'la', 24, b.x, b.y, 0, 3.14, 60, 180, 90, 200, 4, 7); } },
  };
  function hatMoi(b, kieu) { const a = b.hat; for (let i = 0; i < a.length; i++) if (a[i].t < 0) { const p = a[i]; b.hatN++; p.t = 0; p.kieu = kieu; p.rot = rnd(0, 6.28); p.vr = rnd(-5, 5); return p; } return null; }
  function phatLa(b) {                 // 1 chiếc lá rơi lại sau lưng khi đang lao
    const p = hatMoi(b, 'la'); if (!p) return;
    p.x = b.x + rnd(-6, 6); p.y = b.y + rnd(-3, 3); p.z = rnd(2, 10); p.vx = rnd(-14, 14); p.vy = rnd(-8, 8); p.vz = rnd(10, 40); p.s = rnd(4, 6.5); p.life = rnd(1.1, 1.7);
  }
  function bungHat(b, L, h) {          // 1 loạt hạt tại lúc ra đòn: mode 'quat' (trong hình quạt) | 'tia' (dọc các dải) | 'tron' (mọi hướng quanh thân)
    const z = b.z, kieu = h.kieu || 'la';
    for (let i = 0; i < h.n; i++) {
      const p = hatMoi(b, kieu); if (!p) break;
      let a, sp = rnd(90, 230), r0 = L.cao * 0.25;
      if (h.mode === 'quat') a = z.a + rnd(-1, 1) * z.half;
      else if (h.mode === 'tia') { a = z.a + ((i % z.n) - (z.n - 1) / 2) * z.sp + rnd(-0.06, 0.06); sp = rnd(160, 340); }
      else { a = rnd(0, 6.283); sp = rnd(60, 190); }
      p.x = b.x + Math.cos(a) * r0; p.y = b.y + Math.sin(a) * r0 * 0.6; p.z = L.cao * rnd(0.15, 0.45);
      p.vx = Math.cos(a) * sp; p.vy = Math.sin(a) * sp * 0.6; p.vz = rnd(20, 100);
      p.s = kieu === 'bong' ? rnd(8, 15) : rnd(4.5, 7.5); p.life = kieu === 'bong' ? rnd(1.0, 1.6) : rnd(0.7, 1.3);
    }
  }
  function capNhatHat(b, dt) {
    let n = 0; const a = b.hat;
    for (let i = 0; i < a.length; i++) {
      const p = a[i]; if (p.t < 0) continue;
      p.t += dt; if (p.t >= p.life) { p.t = -1; continue; } n++;
      const dr = Math.max(0, 1 - 2.2 * dt); p.vx *= dr; p.vy *= dr;      // cản gió
      p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      if (p.z > 0 || p.vz > 0) { p.z += p.vz * dt; p.vz -= HAT_G[p.kieu] * dt; if (p.z <= 0) { p.z = 0; p.vz = 0; p.vr = 0; } }
    }
    b.hatN = n;
  }
  function veHat(b, ctx) {             // lá xanh có gân / bông trắng; mờ dần ở 40% cuối đời; nằm trên đất thì dẹt xuống
    const a = b.hat;
    for (let i = 0; i < a.length; i++) {
      const p = a[i]; if (p.t < 0) continue;
      const u = p.t / p.life, al = u < 0.6 ? 1 : 1 - (u - 0.6) / 0.4, dep = p.z <= 0 ? 0.55 : 1;
      ctx.globalAlpha = al * b.al; ctx.save(); ctx.translate(p.x, p.y - p.z); ctx.rotate(p.rot); ctx.scale(1, dep);
      ctx.beginPath();
      const hm = HAT_MAU[p.kieu];
      if (hm) {
        if (p.kieu === 'dat' || p.kieu === 'da') { ctx.moveTo(-p.s, -p.s * 0.3); ctx.lineTo(-p.s * 0.2, -p.s); ctx.lineTo(p.s, -p.s * 0.2); ctx.lineTo(p.s * 0.4, p.s * 0.8); ctx.lineTo(-p.s * 0.6, p.s * 0.6); ctx.closePath(); ctx.fillStyle = hm; ctx.fill(); ctx.lineWidth = 1; ctx.strokeStyle = '#33230f'; ctx.stroke(); }
        else if (p.kieu === 'bang') { ctx.moveTo(0, -p.s * 1.5); ctx.lineTo(p.s * 0.5, 0); ctx.lineTo(0, p.s * 1.5); ctx.lineTo(-p.s * 0.5, 0); ctx.closePath(); ctx.fillStyle = hm; ctx.fill(); ctx.lineWidth = 1; ctx.strokeStyle = '#2f6f9e'; ctx.stroke(); }
        else if (p.kieu === 'tuyet') { ctx.arc(0, 0, p.s, 0, 6.283); ctx.fillStyle = hm; ctx.fill(); ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(120,170,215,0.8)'; ctx.stroke(); }
        else { ctx.arc(0, 0, p.s, 0, 6.283); ctx.fillStyle = hm; ctx.fill(); if (p.kieu === 'sang' || p.kieu === 'bao') { ctx.globalAlpha *= 0.35; ctx.beginPath(); ctx.arc(0, 0, p.s * 2.2, 0, 6.283); ctx.fill(); } }
      } else if (p.kieu === 'long') { ctx.ellipse(0, 0, p.s * 1.7, p.s * 0.4, 0, 0, 6.283); ctx.fillStyle = p.vr > 0 ? '#28c8c0' : '#ff9a2a'; ctx.fill(); ctx.beginPath(); ctx.moveTo(-p.s * 2.1, 0); ctx.lineTo(p.s * 1.5, 0); ctx.lineWidth = 1; ctx.strokeStyle = '#143c3a'; ctx.stroke(); }
      else if (p.kieu === 'bong') { ctx.arc(0, 0, p.s, 0, 6.283); ctx.fillStyle = '#fffaf0'; ctx.fill(); ctx.lineWidth = 1.2; ctx.strokeStyle = 'rgba(205,180,140,0.9)'; ctx.stroke(); }
      else {
        ctx.ellipse(0, 0, p.s, p.s * 0.45, 0, 0, 6.283); ctx.fillStyle = '#86dc4a'; ctx.fill(); ctx.lineWidth = 1; ctx.strokeStyle = '#2c7a22'; ctx.stroke();
        ctx.beginPath(); ctx.moveTo(-p.s * 0.8, 0); ctx.lineTo(p.s * 0.8, 0); ctx.strokeStyle = 'rgba(30,100,30,0.7)'; ctx.stroke();
      }
      ctx.restore();
    }
    ctx.globalAlpha = 1;
  }

  function veVung(b) {                 // vẽ vùng đỏ trên mặt đất (ctx đã có phép biến đổi camera). Vẽ trực tiếp, không tạo đối tượng mới
    const z = b.z; if (!z.on) return;
    const ctx = G().ctx, bao = b.st === 'bao';
    const bay = b.st === 'ra' && laNhay(b) && !b.landed;      // nhảy đang bay: vùng đỏ giữ đậm tới lúc đáp
    const a = bao ? 0.10 + 0.40 * Math.min(1, b.q / b.T) : bay ? 0.5 : 0.65 * Math.max(0, z.fl / VUNG_FLASH_S);
    ctx.save();
    ctx.beginPath();
    if (z.h === 'quat') { ctx.moveTo(z.x, z.y); ctx.arc(z.x, z.y, z.R, z.a - z.half, z.a + z.half); ctx.closePath(); }
    else if (z.h === 'tron') ctx.arc(z.x, z.y, z.R, 0, Math.PI * 2);
    else if (z.h === 'nhieu') { for (const q of z.pts) { ctx.moveTo(q.x + z.R, q.y); ctx.arc(q.x, q.y, z.R, 0, Math.PI * 2); } }
    else if (z.n > 1) { for (let i = 0; i < z.n; i++) { const a = z.a + (i - (z.n - 1) / 2) * z.sp, c = Math.cos(a), s = Math.sin(a), hw = z.w / 2;   // nhiều dải xòe quạt: mỗi dải là 1 hình chữ nhật xoay quanh miệng thú
        ctx.moveTo(z.x - s * hw, z.y + c * hw); ctx.lineTo(z.x + c * z.len - s * hw, z.y + s * z.len + c * hw); ctx.lineTo(z.x + c * z.len + s * hw, z.y + s * z.len - c * hw); ctx.lineTo(z.x + s * hw, z.y - c * hw); ctx.closePath(); } }
    else { ctx.translate(z.x, z.y); ctx.rotate(z.a); ctx.rect(0, -z.w / 2, z.len, z.w); }
    const xanh = b.xanh;             // vùng đòn của thú cưng: xanh lá
    ctx.globalAlpha = a; ctx.fillStyle = bao || bay ? (xanh ? '#35c94a' : '#ff2a1c') : (xanh ? '#dcffd2' : '#ffd9c9'); ctx.fill();
    ctx.globalAlpha = Math.min(1, a + 0.35); ctx.strokeStyle = xanh ? '#4fd45c' : '#ff4a30'; ctx.lineWidth = 2; ctx.stroke();
    ctx.restore();
  }

  // ---- 2b: RÀO CẢN VÔ HÌNH GIỮA THÚ (chỉ xét thú đang thức; hai con chồng nhau thì mỗi con bị đẩy ra nửa phần chồng) ----
  function daySang(b, dx, dy) {        // dời b theo (dx,dy) nếu chỗ mới không bị chặn; không được thì thử từng trục
    const L = b.L;
    if (trong(L, b.x + dx, b.y + dy)) { b.x += dx; b.y += dy; }
    else if (trong(L, b.x + dx, b.y)) b.x += dx;
    else if (trong(L, b.x, b.y + dy)) b.y += dy;
  }
  function tachNhau(g) {
    for (let i = 0; i < thuc.length; i++) {
      const a = thuc[i]; if (a.st === 'an' || a.st === 'chet') continue;
      const ra = a.L.cao * RAO_K, fa = a.st === 'ra' && a.dong;       // đang lao/nhảy: đòn tự điều khiển chuyển động, không bị đẩy
      for (let j = i + 1; j < thuc.length; j++) {
        const c = thuc[j]; if (c.st === 'an' || c.st === 'chet') continue;
        let dx = c.x - a.x, dy = c.y - a.y; const rr = ra + c.L.cao * RAO_K;
        if (Math.abs(dx) >= rr || Math.abs(dy) >= rr) continue;
        let d = Math.hypot(dx, dy); if (d >= rr) continue;
        if (d < 0.01) { const t = Math.random() * 6.283; dx = Math.cos(t); dy = Math.sin(t); d = 1; }
        const fc = c.st === 'ra' && c.dong; if (fa && fc) continue;
        const o = rr - d, ux = dx / d, uy = dy / d;
        if (fa) daySang(c, ux * o, uy * o); else if (fc) daySang(a, -ux * o, -uy * o);
        else { daySang(a, -ux * o * 0.5, -uy * o * 0.5); daySang(c, ux * o * 0.5, uy * o * 0.5); }
      }
    }
  }

  // ---- 2b: NẠP ĐÀN TỪ JSON (tool `node tools/tinh_dan_thu.js` -> assets/thu-game/<vùng>/dan.json) ----
  const DAN = [];
  function napDan(data) {
    if (!data || !data.dan) return 0;
    let n = 0;
    for (const d of data.dan) {
      if (!LOAI[d.loai]) { console.warn('thu: đàn', d.id, 'không có loài', d.loai); continue; }
      const dan = { id: d.id, loai: d.loai, cx: d.x, cy: d.y, r: d.r_px }; DAN.push(dan);
      for (const c of d.con) { spawn(d.loai, c.x, c.y, Math.random() < 0.5 ? 1 : -1, dan); n++; }
    }
    return n;
  }

  // ---- 2b RỪNG RẬM: BOSS Ở TẾ ĐÀN (người dùng chốt 10/12/2026) ----
  // Boss bình thường ẨN (st 'an', cờ cho = chờ), không vẽ, không cập nhật, không bị đánh. Người vào khu vực tế đàn (sân + BOSS_KICH_THEM) thì boss hiện ra (hiện dần + bụi) rồi đuổi theo luật thú dữ.
  // Khu vực = vòng nhà chung của boss (b.dan): đuổi tới ranh thì chạy một mạch về tâm (bất tử, hồi đầy máu) rồi ẩn. Chết thì ẩn, sau BOSS_HOI_SINH_S giây lại chờ người lại gần.
  const BOSS_THEO_TEDAN = ['boss-gaucodai', 'boss-horankiem', 'boss-mangxa', 'boss-tinhlinhcothu'];   // theo thứ tự id tế đàn 1-4 (đề xuất, đổi được)
  // Đầm Lầy 2b (người dùng giao 10/12/2026): 4 boss ở 4 tế đàn TEDAN2 (id 5-8), cùng luật ẩn / hiện / đuổi / về như Rừng Rậm. Boss đứng trước bậc thềm vạc độc, lùi ra Nam BOSS_LUI.
  const BOSS_THEO_TEDAN2 = ['boss-casau', 'boss-retdoc', 'boss-vuanam', 'boss-hydra'];               // theo thứ tự id tế đàn 5-8 (đề xuất, đổi được)
  // Sa Mạc 2b (người dùng giao 11/12/2026): 4 boss ở 4 tế đàn TEDAN3 (id 9-12), cùng luật ẩn / hiện / đuổi / về. spawn = nửa trên vòng ma pháp (ước lượng), boss lùi ra Nam BOSS_LUI.
  const BOSS_THEO_TEDAN3 = ['boss-giuncat', 'boss-nhansu', 'boss-bohung', 'boss-daibang'];             // theo thứ tự id tế đàn 9-12 (đề xuất, đổi được)
  // Núi Tuyết 2b (người dùng giao 11/12/2026): 4 boss ở 4 tế đàn TEDAN4 (id 13-16), cùng luật ẩn / hiện / đuổi / về. spawn = giữa sàn bông tuyết (ước lượng), boss lùi ra Nam BOSS_LUI.
  const BOSS_THEO_TEDAN4 = ['boss-rongbang', 'boss-gautuyet', 'boss-yeti', 'boss-phuonghoang'];      // theo thứ tự id tế đàn 13-16 (đề xuất, đổi được)
  const BOSSES = [];
  const BOSS_LUI5 = 260;            // Núi Lửa: lối ra phía Nam tế đàn chỉ rộng ~120 px, boss to (chân ~100 px) kẹt nếu đứng sát hang (test 11/12/2026) -> đứng lùi xa hơn tới chỗ thoáng
  const BOSS_THEO_TEDAN5 = ['boss-hoalong', 'boss-golem', 'boss-trex', 'boss-tinhlinhhoaphuong'];   // theo thứ tự id tế đàn 17-20 (đề xuất, đổi được)
  function choBoss(L, sx, sy) {        // điểm đứng tự do gần chỗ spawn của tế đàn nhất (spawn nằm trong mặt nạ tế đàn nên bị chặn), dò xoắn ốc
    for (let r = 0; r <= 480; r += 8) {
      const n = r === 0 ? 1 : Math.round(r * 6.2832 / 16);
      for (let i = 0; i < n; i++) { const a = i / n * 6.2832, x = sx + Math.cos(a) * r, y = sy + Math.sin(a) * r; if (trong(L, x, y)) return { x: Math.round(x), y: Math.round(y) }; }
    }
    return { x: sx, y: sy };
  }
  function datBoss(t, id, lui) {
    const L = LOAI[id]; if (!L || !t.arena) return null;
    const sp = t.spawn || t, p = choBoss(L, sp.x, sp.y + (lui || BOSS_LUI));   // lùi ra phía Nam miệng hang (đứng trong khe hang thì bị tường tế đàn kẹp, không đuổi được)
    const b = spawn(id, p.x, p.y, 1, { cx: p.x, cy: p.y, r: t.arena.r + BOSS_KICH_THEM });
    b.cho = true; b.st = 'an'; b.al = 0; b.hoiT = 0; b.ted = t.id;
    BOSSES.push(b); return b;
  }
  function napBoss() {
    const g = G(); if (!g || !g.TEDAN) return 0;
    BOSSES.length = 0; let n = 0;
    g.TEDAN.forEach((t, i) => { if (BOSS_THEO_TEDAN[i] && datBoss(t, BOSS_THEO_TEDAN[i])) n++; });
    if (g.TEDAN2) g.TEDAN2.forEach((t, i) => { if (BOSS_THEO_TEDAN2[i] && datBoss(t, BOSS_THEO_TEDAN2[i])) n++; });   // Đầm Lầy 2b
    if (g.TEDAN3) g.TEDAN3.forEach((t, i) => { if (BOSS_THEO_TEDAN3[i] && datBoss(t, BOSS_THEO_TEDAN3[i])) n++; });   // Sa Mạc 2b
    if (g.TEDAN4) g.TEDAN4.forEach((t, i) => { if (BOSS_THEO_TEDAN4[i] && datBoss(t, BOSS_THEO_TEDAN4[i])) n++; });   // Núi Tuyết 2b
    if (g.TEDAN5) g.TEDAN5.forEach((t, i) => { if (BOSS_THEO_TEDAN5[i] && datBoss(t, BOSS_THEO_TEDAN5[i], BOSS_LUI5)) n++; });   // Núi Lửa 2b
    return n;
  }
  function datLaiBoss(b) { b.mo = 1; b.x = b.hx = b.x0; b.y = b.hy = b.y0; b.hp = b.hpMax; b.fr = 0; b.q = 0; b.fl = 0; b.stk = 0; b.gian = false; b.boCuoc = false; b.z.on = false; b.dau = 0; b.kbT = 0; b.tl = -1; b.zH = 0; b.sx = b.sy = 1; b.hpT = 0; luoiDat(b); }
  function xuatHien(b, L, g) {
    datLaiBoss(b); b.cho = false; b.st = 'dung'; b.al = 0; b.w = rnd(0.3, 0.8); b.cdD = rnd(1.2, 2.0); b.cdK = rnd(3, 6);
    if (g.puff) { const r = L.cao * 0.35; g.puff(b.x, b.y, L.cao * 0.7, 0.9, 0, -14); g.puff(b.x - r, b.y, L.cao * 0.5, 0.7, -34, -8); g.puff(b.x + r, b.y, L.cao * 0.5, 0.7, 34, -8); g.puff(b.x, b.y + r * 0.4, L.cao * 0.5, 0.7, 0, 10); }
    noiGian(b, BOSS_TRE_DUOI);
  }
  function giauBoss(b, g) {            // về tế đàn xong (hoặc người đi quá xa): ẩn đi, chờ người lại gần
    const L = b.L;
    if (g.puff && b.st !== 'an') g.puff(b.x, b.y, L.cao * 0.5, 0.5, 0, -10);
    datLaiBoss(b); b.cho = true; b.st = 'an'; b.al = 0;
  }
  function capNhatBoss(g) {            // chạy mỗi khung cho cả 4 boss, kể cả khi boss ở xa màn hình (không nằm trong danh sách thú đang thức)
    for (let i = 0; i < BOSSES.length; i++) {
      const b = BOSSES[i], L = b.L;
      if (b.st === 'an') {
        if (!b.cho && tNow >= b.hoiT) { datLaiBoss(b); b.cho = true; }                 // hồi sinh xong: lại ẩn chờ người
        if (b.cho && trongDan(b, g)) xuatHien(b, L, g);
      } else if (b.st !== 'chet' && !trongDan(b, g) && Math.hypot(g.pl.x - b.x, g.pl.y - b.y) > 1600) giauBoss(b, g);   // người đã đi xa, boss ngoài tầm cập nhật: hồi đầy máu và ẩn luôn
    }
  }

  // ---- TINH ANH: xuất hiện lúc hoàng hôn, mỗi đàn tối đa 1 con / đêm, chết thì tới đêm sau mới có lại, bình minh thì tan ----
  const TA = [], TA_KHOA = 'thu_tinh_anh';
  let taChet = { ky: null, ds: [] };
  try { const o = JSON.parse(localStorage.getItem(TA_KHOA)); if (o && Array.isArray(o.ds)) taChet = o; } catch (e) {}   // tải lại trang giữa đêm: con đã hạ không sống lại
  function ghiTaChet(id) { if (taChet.ds.includes(id)) return; taChet.ds.push(id); try { localStorage.setItem(TA_KHOA, JSON.stringify(taChet)); } catch (e) {} }
  function hatGiong(ky, chu) {     // số 0..1 cố định theo (đêm thứ mấy, đàn): sau này online ai cũng thấy tinh anh giống nhau
    let h = 2166136261 ^ ky;
    for (let i = 0; i < chu.length; i++) h = Math.imul(h ^ chu.charCodeAt(i), 16777619);
    h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function khoiTa(b, g) { if (g.puff && Math.hypot(b.x - g.pl.x, b.y - g.pl.y) < 1600) { const c = b.L.cao; g.puff(b.x, b.y, c * 0.6, 0.7, 0, -16); g.puff(b.x - c * 0.25, b.y, c * 0.4, 0.6, -26, -10); g.puff(b.x + c * 0.25, b.y, c * 0.4, 0.6, 26, -10); } }
  function goTa(i) {               // gỡ hẳn khỏi game (chết xong hoặc tan xong)
    const b = TA[i]; TA.splice(i, 1);
    const k = beasts.indexOf(b); if (k >= 0) beasts.splice(k, 1);
    const o = luoi.get(b.gk); if (o) { const j = o.indexOf(b); if (j >= 0) o.splice(j, 1); }
    b.st = 'an'; if (mt.b === b) { mt.b = null; mt.khoa = 0; }
  }
  // ---- THỦ LĨNH: quản lý sinh / hồi sinh (xem hằng ở trên) ----
  const TLS = [], TL_KHOA = 'thu_thu_linh';
  let tlChet = {}, tlDan = null, tlDanN = -1;   // tlChet: id đàn -> giờ thật (ms) được hồi sinh
  try { const o = JSON.parse(localStorage.getItem(TL_KHOA)); if (o && typeof o === 'object') tlChet = o; } catch (e) {}
  function ghiTlChet(id) { tlChet[id] = Date.now() + TL_HOI_MS; try { localStorage.setItem(TL_KHOA, JSON.stringify(tlChet)); } catch (e) {} }
  function chonDanTl() {           // mỗi vùng chọn cố định vài đàn (xếp theo băm id đàn), loài boss / vùng lạ bị loại
    const set = new Set();
    for (const v in TL_SO_DAN) {
      const ds = DAN.filter(d => LOAI[d.loai] && !LOAI[d.loai].boss && LOAI[d.loai].vung === v).sort((a, b) => hatGiong(0, a.id + '#tl') - hatGiong(0, b.id + '#tl'));
      for (const d of ds.slice(0, TL_SO_DAN[v])) set.add(d.id);
    }
    return set;
  }
  const coTl = d => !!tlDan && tlDan.has(d.id);
  function goTl(i) {
    const b = TLS[i]; TLS.splice(i, 1);
    const k = beasts.indexOf(b); if (k >= 0) beasts.splice(k, 1);
    const o = luoi.get(b.gk); if (o) { const j = o.indexOf(b); if (j >= 0) o.splice(j, 1); }
    b.st = 'an'; if (mt.b === b) { mt.b = null; mt.khoa = 0; }
  }
  function capNhatThuLinh(g) {
    if (!DAN.length) return;
    if (!tlDan || tlDanN !== DAN.length) { tlDan = chonDanTl(); tlDanN = DAN.length; }
    for (let i = TLS.length - 1; i >= 0; i--) if (TLS[i].st === 'an') goTl(i);   // đã chết xong (mờ hết): gỡ khỏi game
    const now = Date.now();
    for (const d of DAN) {
      if (!tlDan.has(d.id) || (tlChet[d.id] || 0) > now || TLS.some(b => b.dan === d)) continue;
      const p = choBoss(LOAI[d.loai], d.cx, d.cy), b = spawn(d.loai, p.x, p.y, 1, d, { h: hatGiong(1, d.id + '#cap'), tl: true });   // đứng giữa tâm đàn
      if (!b) continue; b.al = 0; TLS.push(b);
    }
  }
  function capNhatTinhAnh(g, G0, dt) {
    if (!G0) return;
    const mo = G0.pha === 'hoang-hon' || G0.pha === 'dem';
    if (mo) {
      if (taChet.ky !== G0.ky) taChet = { ky: G0.ky, ds: [] };
      for (let i = TA.length - 1; i >= 0; i--) if (TA[i].taDem !== G0.ky) goTa(i);   // đêm mới: gỡ ngay con còn sót của đêm trước
      for (const d of DAN) {                              // đàn nạp trễ (dan.json) cũng được xét
        if (d.taKy === G0.ky) continue;
        const L = LOAI[d.loai]; if (!TA_VUNG[L.vung]) continue;
        d.taKy = G0.ky;
        if (taChet.ds.includes(d.id) || TA.some(b => b.dan === d) || coTl(d) || hatGiong(G0.ky, d.id) >= TA_TI_LE) continue;   // đàn có thủ lĩnh thì không thêm tinh anh
        const p = choBoss(L, d.cx, d.cy), b = spawn(d.loai, p.x, p.y, 1, d, { h: hatGiong(G0.ky, d.id + '#cap') });   // đứng giữa tâm đàn
        b.al = 0; b.taDem = G0.ky; TA.push(b);
      }
    }
    for (let i = TA.length - 1; i >= 0; i--) {
      const b = TA[i];
      if (b.st === 'an') { goTa(i); continue; }
      if (b.st === 'chet') continue;
      if (b.tanS > 0) { b.tanS += dt; b.al = Math.min(b.al, 1 - b.tanS / TA_TAN_S); if (b.tanS >= TA_TAN_S) { khoiTa(b, g); goTa(i); } continue; }
      if (b.L.loai === 'hotro' && b.dan) {                 // BƯỚC 5: tinh anh hỗ trợ hồi 10% máu cả đàn mỗi 10 s giao tranh (chết nó trước là hết hồi)
        if (b.taHoi === undefined || !chienDau(b)) b.taHoi = TA_HOI_S;
        else if ((b.taHoi -= dt) <= 0) { b.taHoi = TA_HOI_S; hoiDan(b); }
      }
      if (mo) { b.hetT = 0; continue; }
      b.hetT += dt;
      if (chienDau(b) && b.hetT <= TA_CHO_S) continue;    // đang đánh nhau dở
      b.tanS = 0.001; b.gian = false; b.boCuoc = false; b.st = 'dung'; b.fr = 0; b.dau = 0; b.hpT = 0; b.kbT = 0; b.dayT = 0; b.tl = -1; b.zH = 0; b.sx = b.sy = 1; b.z.on = false; b.dong = null; b.pha = null; b.ngu = false; b.nguA = 0; b.hatN = 0;
      if (b.hat) for (const p of b.hat) p.t = -1;
      xoaChay(b); xoaCay(b); khoiTa(b, g);
    }
  }
  function hoiDan(b) {
    let n = 0;
    for (const o of beasts) {
      if (o.dan !== b.dan || !songDuoc(o) || o.boCuoc || !(o.hp > 0) || o.hp >= o.hpMax) continue;
      const h = Math.min(o.hpMax - o.hp, Math.round(o.hpMax * TA_HOI_PCT));
      o.hp += h; o.hpT = THANH_MAU_S; n++;
      bay(o.x, o.y - o.L.cao - 20, '+' + gon(h), '#6dff8a');
    }
    if (n) baoNt(b, 'Hồi phục', '#6dff8a');
  }
  const taSpr = {};
  function veHaoQuang(b, ctx) {    // quầng sáng dưới chân + hào quang mờ quanh thân, cộng sáng, thở nhẹ
    const L = b.L, al = b.al * (0.85 + 0.15 * Math.sin(tNow * 3 + b.x0));
    let s = taSpr[L.mauTa];
    if (!s) { s = taSpr[L.mauTa] = document.createElement('canvas'); s.width = s.height = 128; const c2 = s.getContext('2d'), gr = c2.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, L.mauTa + 'ff'); gr.addColorStop(0.55, L.mauTa + '88'); gr.addColorStop(1, L.mauTa + '00'); c2.fillStyle = gr; c2.fillRect(0, 0, 128, 128); }
    const cao = L.than || L.cao, r = cao * 0.75, ga = ctx.globalAlpha;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = ga * al * 0.75; ctx.drawImage(s, b.x - r, b.y - r * 0.38, r * 2, r * 0.76);      // dưới chân
    ctx.globalAlpha = ga * al * 0.28; ctx.drawImage(s, b.x - r * 0.9, b.y - cao * 1.05, r * 1.8, cao * 1.2);   // quanh thân
    ctx.restore();
    ctx.save(); ctx.globalAlpha = ga * al * 0.8; ctx.strokeStyle = L.mauTa; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(b.x, b.y - 1, r * 0.66, r * 0.23, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
  }

  function update(dt) {              // B0.3: đứng / lang thang quanh nhà / quay về phía người / chạy về nhà (chưa có đòn)
    napTheoVung(dt);
    const g = G(); if (!g) return;
    if (dt > 0.1) dt = 0.1;
    for (const o of so) if (o.t >= 0) { o.t += dt; if (o.t > SO_BAY_S) o.t = -1; }
    tNow += dt;
    capNhatDayNguoi(g, dt);
    capNhatMt(dt, g);
    capNhatFx(dt); capNhatDat(dt, G());
    capNhatBoss(g);
    const G0 = g.gio ? g.gio() : null;
    capNhatTinhAnh(g, G0, dt);
    capNhatThuLinh(g);
    const sau = !!(G0 && G0.sau), anTa = !!(g.anToan && g.anToan()), anToan = sau && anTa;   // đêm sâu; người đang ở quảng trường / vòng sáng trại lửa
    if (vR < vL) { vL = g.pl.x - 700; vR = g.pl.x + 700; vT = g.pl.y - 500; vB = g.pl.y + 500; }   // chưa vẽ lần nào: lấy quanh người
    luoiLay(vL - NGU_M, vT - NGU_M, vR + NGU_M, vB + NGU_M, thuc);    // chỉ thú trong + quanh màn hình; thú xa "ngủ"
    for (let i = 0; i < thuc.length; i++) {
      const b = thuc[i];
      b.t += dt;
      const L = b.L;
      if (b.hatN > 0) capNhatHat(b, dt);
      if (b.fl > 0) b.fl -= dt; if (b.hpT > 0) b.hpT -= dt; if (b.vetT > 0) b.vetT -= dt; if (b.cayT > 0 || b.bbN > 0) capNhatCay(b, L, dt, g);
      if (b.phanCho > 0 && b.st !== 'chet' && apPhan(b, L, g)) continue;             // phản đòn của khiên
      if (b.cmOn) capNhatChay(b, L, dt, g);                                           // chảy máu (Rìu): trừ máu theo thời gian
      if (b.tanS > 0) continue;                                                      // tinh anh đang tan: đứng im
      if (b.st === 'an') { if (!L.boss && !b.ta && tNow >= b.hoiT) hoiSinh(b, L, g); continue; }       // boss: do capNhatBoss lo (ẩn chờ người lại gần)                // đã chết, đang chờ hồi sinh
      if (b.st === 'chet') {                                                             // co + mờ dần rồi biến mất
        b.q += dt; const e = Math.min(1, b.q / CHET_S);
        b.al = 1 - e * e; b.sx = b.sy = 1 - 0.55 * e;
        if (e >= 1) { b.st = 'an'; b.al = 0; b.sx = b.sy = 1; b.hoiT = tNow + (L.boss ? BOSS_HOI_SINH_S : THU_HOI_SINH_S); b.cho = false; }
        continue;
      }
      if (b.boCuoc) b.mo = 1;
      if (b.boCuoc) b.al = Math.max(MA_AL, b.al - dt / MA_S);                          // đang chạy về: mờ đi
      else if (b.al < 1) b.al = Math.min(1, b.al + dt / (L.boss ? BOSS_HIEN_S : HIEN_S));
      if (L.boss) {                                                                   // CUỒNG NỘ: dưới 50% máu
        const cn = cuongNo(b);
        if (cn && !b.cuongNo) { if (b.choangHet > tNow) { b.choangHet = tNow + (b.choangHet - tNow) * CN_HE; if (b.tre > 0) b.tre *= CN_HE; } baoNt(b, 'CUỒNG NỘ!', '#ff3b30'); }
        b.cuongNo = cn;
      }
      if (b.kbT > 0) { if (b.st === 'ra' && b.dong) b.kbT = 0; else dayLui(b, L, dt); }
      b.cdD -= dt; b.cdK -= dt; if (b.dau > 0) b.dau -= dt; if (b.chamT > 0) b.chamT -= dt; if (b.giapT > 0) b.giapT -= dt; if (b.yeuT > 0) b.yeuT -= dt; if (b.muT > 0) b.muT -= dt; if (b.huT > 0) b.huT -= dt;
      if (b.dayT > 0) { const s = Math.min(b.dayT, dt), nx = b.x + b.dayX * s * heCN(b), ny = b.y + b.dayY * s * heCN(b); b.dayT -= s; if (trong(L, nx, ny)) { b.x = nx; b.y = ny; } else b.dayT = 0; }   // đẩy lùi mạnh của Nỏ
      if (b.xaT > 0 && (b.xaT -= dt) <= 0) {                                              // Cừu: hết buff -> XẢ BÔNG (vòng đỏ báo rồi nổ)
        if (b.st === 'bao' || b.st === 'ra' || b.st === 'ket') b.xaT = 0.3;                  // đang bận đòn khác: chờ chút
        else if (b.st !== 've' && !b.boCuoc && g.pl.act !== 'death' && Math.hypot(g.pl.x - b.x, g.pl.y - b.y) < 700) batDau(b, 'kn', L.kn.xa);
        else b.xaT = 0;
      }
      if (b.tl >= 0) { b.tl += dt; if (b.tl > VFX_DAP_S) b.tl = -1; }
      capNhatNgu(b, L, dt, G0); if (b.ngu) continue;                                   // đang ngủ: không nhìn, không đuổi, không đi
      if (b.st === 'bao' || b.st === 'ra' || b.st === 'ket') { capNhatDon(b, L, dt, g); continue; }       // đang chuẩn / ra đòn / kết: không đi lại tự do (đòn tự điều khiển chuyển động)
      const dp = Math.hypot(g.pl.x - b.x, g.pl.y - b.y), dn = Math.hypot(b.hx - b.x, b.hy - b.y);
      // 1) chọn trạng thái
      if (b.gian && (!trongDan(b, g) || (b.dan && Math.hypot(b.x - b.dan.cx, b.y - b.dan.cy) > b.dan.r - 12))) thoiGian(b);   // người rời phạm vi đàn (hoặc chết) / thú đuổi tới RANH vòng nhà: thôi đuổi, về trung tâm
      else if (b.gian && b.ta && (dp > MAT_NGUOI_O * g.TILE || anTa)) thoiGian(b);   // BƯỚC 5, lối thoát: tinh anh không đuổi vào quảng trường / vòng sáng trại lửa (mọi pha), người ra xa quá 25 ô thì bỏ cuộc về tâm đàn (hồi đầy máu)
      else if (b.gian && sau && !L.boss && (dp > MAT_NGUOI_O * g.TILE || (anToan && !(b.hpT > 0)))) thoiGian(b);   // đêm sâu: mất người chơi (quá xa / vào chỗ sáng) thì về tâm đàn rồi ngủ lại
      else if (!b.gian && !b.boCuoc && L.tinh === 'du' && dp < NHIN_VAO && !((b.ta ? anTa : anToan) && !L.boss)) noiGian(b, 0);   // thú dữ thấy người là đuổi
      if (b.gian || b.boCuoc) { /* đang đuổi / đang về: không xét nhìn, lang thang */ }
      else if (b.st === 'nhin') { if (dp > NHIN_RA) { b.st = 'dung'; b.w = rnd(0.3, 1.2); } }
      else if (dp < NHIN_VAO) { b.st = 'nhin'; }                                       // người lại gần: dừng mọi việc, quay mặt
      else if (b.dan) { if (b.st !== 've' && Math.hypot(b.x - b.dan.cx, b.y - b.dan.cy) > b.dan.r) { b.hx = b.dan.cx; b.hy = b.dan.cy; b.st = 've'; b.stk = 0; } }   // 2b: lọt ra ngoài vòng nhà (bị đẩy...): về trung tâm
      else if (b.st !== 've' && dn > R_XA) { b.st = 've'; b.stk = 0; }                // bị đẩy/đi quá xa nhà: chạy về
      // 2) làm theo trạng thái
      let m = 0;                                                                       // quãng đường đi được khung này
      if (b.st === 'duoi') {
        m = duoi(b, L, dt, g);
        if (b.st === 'bao' || b.st === 'ra' || b.st === 'ket') continue;
      } else if (b.st === 'nhin') {
        if (Math.abs(g.pl.x - b.x) > 4) b.face = g.pl.x > b.x ? 1 : -1;
      } else if (b.st === 've') {
        const dn = Math.hypot(b.hx - b.x, b.hy - b.y);          // tính lại: thoiGian/lọt ngoài vòng vừa đổi nhà (về trung tâm) trong khung này
        if (dn < (b.dan && b.boCuoc ? VE_TT_R : 5)) { b.st = 'dung'; b.w = rnd(NGHI_S[0], NGHI_S[1]); b.stk = 0; if (b.boCuoc) { b.boCuoc = false; b.hp = b.hpMax; if (L.boss) giauBoss(b, g); } }       // boss về tới tế đàn: hồi đầy máu rồi ẩn đi
        else {
          m = di(b, b.hx, b.hy, b.boCuoc ? g.speed * V_DUOI * 0.7 : L.cao * V_CHAY * (b.toc || 1), dt, b.boCuoc);   // bỏ cuộc: mờ + xuyên vật cản
          if (m <= 0) {
            b.stk += dt;
            if (b.stk > 1.5) {
              if (L.boss && b.boCuoc) { b.hp = b.hpMax; giauBoss(b, g); continue; }   // boss đang bỏ cuộc mà kẹt (hồ / vũng độc / mép tế đàn chắn đường về, hay gặp khi về từ phía Nam): hồi đầy máu rồi ẩn thẳng về tế đàn, không đứng kẹt ngoài
              b.hx = b.x; b.hy = b.y; b.st = 'dung'; b.w = 1; b.stk = 0; b.boCuoc = false;   // thú thường kẹt hoài: coi chỗ này là nhà mới
            }
          }
          else b.stk = 0;
        }
      } else if (b.st === 'di') {
        if (Math.hypot(b.tx - b.x, b.ty - b.y) < 4) { b.st = 'dung'; b.w = rnd(NGHI_S[0], NGHI_S[1]); }
        else {
          m = di(b, b.tx, b.ty, L.cao * V_DI * (b.toc || 1), dt);
          if (m <= 0) { b.stk += dt; if (b.stk > 0.4) { b.st = 'dung'; b.w = rnd(0.5, 1.5); b.stk = 0; } }                // vướng vật cản: nghỉ rồi chọn hướng khác
          else b.stk = 0;
        }
      } else {                                                                         // 'dung'
        b.w -= dt;
        if (b.w <= 0) { if (chonDich(b)) { b.st = 'di'; b.stk = 0; } else b.w = rnd(0.5, 1.5); }
      }
      // 3) khung hình hàng chạy theo quãng đường đi (như `step` thú cưỡi); dừng thì chạy nốt về khung đứng
      const nc = L.nChay || KHUNG_CHAY;                                                // Rừng Rậm: hàng chạy 4 khung (ảnh cắt lưới), Đồng Cỏ 6 khung
      if (m > 0) b.fr = (b.fr + m / (L.cao * (L.buoc || BUOC))) % nc;
      else {
        const f0 = b.fr % nc;
        if (f0 > 0) { b.fr += dt * DUNG_FPS; const f1 = b.fr % nc; if (f1 < f0) b.fr = 0; }   // qua khung cuối thì về hẳn khung 1
      }
    }
    tachNhau(g);
    capNhatCung(dt, g);
    for (let i = 0; i < thuc.length; i++) luoiDat(thuc[i]);       // dời ô lưới cho thú vừa đi qua ranh ô
  }

  function khung(s, b) {             // đang đi: khung hàng chạy theo b.fr. Đứng yên (b.fr = 0): dáng đứng = khung 1 hàng 2 (hàng đánh thường), người dùng chốt 09/12/2026
    const rows = s.meta.rows, r = rows.chay;
    if (b.pha && (b.st === 'bao' || b.st === 'ra' || b.st === 'ket')) {   // B0.4c: khung theo PHA (chuẩn / ra / kết) khai báo trong bảng loài
      const row = (b.kind === 'kn' ? rows.kynang : b.kind === 'danh2' ? rows.danhnang : rows.danh) || r;
      let ds, p;
      if (b.st === 'bao') { ds = b.pha.chuan; p = b.q / b.T; }
      else if (b.st === 'ra') {
        ds = b.pha.ra; p = b.q / b.D;
        if (laNhay(b)) return row[p < (b.dong === 'ngam' ? NGAM_TY_LE : NHAY_TY_LE) ? ds[0] : ds[ds.length - 1]] || row[0];   // bay -> đập xuống, đổi khung đúng lúc chạm đất
      } else { ds = b.pha.ket; p = b.q / (b.cur && b.cur.ketGiay || KET_PHA); }
      return row[ds[Math.max(0, Math.min(ds.length - 1, Math.floor(p * ds.length)))]] || row[0];
    }
    if (b.st === 'ra') {               // ra đòn không khai báo pha: chạy hết hàng đánh thường / hàng kỹ năng theo thời gian
      const row = (b.kind === 'kn' ? rows.kynang : b.kind === 'danh2' ? rows.danhnang : rows.danh) || r;
      return row[Math.min(row.length - 1, Math.floor(b.q / b.D * row.length))] || row[0];
    }
    if (b.L.bay && !(b.nguA > 0.5)) return r[Math.floor(tNow * 10) % r.length];
    if (b.fr === 0 && rows.danh && rows.danh[0]) return rows.danh[0];
    const i = Math.floor(b.fr) % r.length;
    return r[i] || r.find(f => f) || null;
  }

  function ve(b) {                   // vẽ 1 con ở toạ độ thế giới (ctx đã có phép biến đổi của camera), chân chạm (x, y)
    const g = G(), ctx = g.ctx, L = b.L, s = (sheets[b.id] && sheets[b.id].st !== 0) ? sheets[b.id] : nap(b.id);   // đang xếp hàng mà cần vẽ thì tải ngay; nạp lười: con đầu tiên của loài lại gần màn hình mới tải ảnh
    if (b.ta) veHaoQuang(b, ctx);
    ctx.fillStyle = 'rgba(25,22,12,' + BONG_ALPHA * b.al + ')';
    const hh = b.zH > 0 ? Math.min(1, b.zH / (L.cao * NHAY_CAO)) : 0;          // nhảy: bóng nhỏ + nhạt dần theo độ cao
    const rx = (L.than || L.cao) * BONG_RONG * L.bong * (1 - 0.35 * hh);
    const cao = L.bay ? (L.bay + Math.sin(tNow * 5 + b.x0) * 4) * (1 - b.nguA) : 0;          // thú bay: thân cách mặt đất, bóng ở lại (ngủ thì đậu xuống)
    if (hh > 0) ctx.fillStyle = 'rgba(25,22,12,' + (BONG_ALPHA * b.al * (1 - 0.4 * hh)) + ')';
    ctx.beginPath(); ctx.ellipse(b.x, b.y - 1, rx, rx * 0.22, 0, 0, Math.PI * 2); ctx.fill();
    if (!s || s.st !== 2) return;     // ảnh chưa nạp xong: tạm chỉ có bóng
    const f = khung(s, b); if (!f) return;
    const k = L.cao / s.meta.hn;      // tỉ lệ atlas -> thế giới (đòn / hiệu ứng)
    const kt = (L.than || L.cao) / s.meta.hn;   // tỉ lệ vẽ thân (thú cưng: thân nhỏ hơn vùng đòn)
    const K = (b.kind === 'kn' && b.cur) || L.kn || {}, vt = K.vfxThuong !== undefined ? K.vfxThuong : L.vfxThuong, vfxModeD = vt ? 'source-over' : 'lighter';
    const veDap = () => {              // VFX tung tóe ở ĐIỂM ĐÁP (không ở chân thú); độn thổ vẽ TRƯỚC thân để thân trồi lên đè trên vết nứt
      if (!(b.vfxDap && b.tl >= 0 && s.meta.rows.vfx)) return;
      const vr = s.meta.rows.vfx, v = vr[b.vfxDap[Math.min(b.vfxDap.length - 1, Math.floor(b.tl / VFX_DAP_S * b.vfxDap.length))]];
      if (v) { ctx.save(); ctx.translate(b.lx, b.ly); const mk = (b.kind === 'kn' && K.vfxK) || 1; ctx.scale(mk, mk); ctx.globalCompositeOperation = vfxModeD; ctx.drawImage(s.img, v[0] * s.sc, v[1] * s.sc, v[2] * s.sc, v[3] * s.sc, v[4] * k, v[5] * k, v[2] * k, v[3] * k); ctx.restore(); }
    };
    if (b.dong === 'ngam') veDap();
    if (b.hatN > 0) veHat(b, ctx);                                   // lá / bông bay: vẽ dưới thân thú
    const phong = b.xaT > 0 && b.st !== 'bao' && b.st !== 'ra' && b.st !== 'ket' ? 1.09 + 0.02 * Math.sin(tNow * 6) : 1;   // Cừu đang buff: lông phồng lên
    ctx.save(); ctx.translate(b.x, b.y - b.zH - cao);             // zH: độ cao khi nhảy (bóng ở lại mặt đất)
    if (b.al * b.mo < 1) ctx.globalAlpha = b.al * b.mo;                          // B0.6: chết mờ dần / hồi sinh hiện dần
    const nx = 1 + 0.04 * b.nguA, ny = 1 - b.nguA * (0.12 - 0.025 * Math.sin(tNow * 1.8 + b.x0));   // ngủ: cúi thấp + thở chậm
    ctx.scale((b.face < 0 ? -b.sx : b.sx) * phong * nx, b.sy * phong * ny);                   // ảnh gốc nhìn sang phải; sx,sy: nén/kéo theo pha (chân làm gốc)
    ctx.drawImage(s.img, f[0] * s.sc, f[1] * s.sc, f[2] * s.sc, f[3] * s.sc, f[4] * kt, f[5] * kt, f[2] * kt, f[3] * kt);   // (ox, oy) = góc trên-trái so với điểm neo chân
    if (b.fl > 0) {                   // B0.5 nháy trắng: vẽ chồng cộng sáng 2 lần (không dùng ctx.filter cho chắc chạy trên Safari điện thoại)
      ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = b.al * Math.min(1, b.fl / NHAY_TRANG_S + 0.2);
      ctx.drawImage(s.img, f[0] * s.sc, f[1] * s.sc, f[2] * s.sc, f[3] * s.sc, f[4] * kt, f[5] * kt, f[2] * kt, f[3] * kt);
      ctx.drawImage(s.img, f[0] * s.sc, f[1] * s.sc, f[2] * s.sc, f[3] * s.sc, f[4] * kt, f[5] * kt, f[2] * kt, f[3] * kt);
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = b.al;
    }
    const vfxCuoi = K.vfxCuoi, vfxMode = vt ? 'source-over' : 'lighter';
    if (b.st === 'ra' && b.kind === 'kn' && s.meta.rows.vfx && !vfxCuoi && !b.vfxDap && !K.vfxTam && !K.cayCon && !K.vetNham && !K.vfxHuong && !K.vfxBay && !K.vfxKhong) {     // VFX kỹ năng (hàng 4): cùng khung, vẽ cộng sáng tại vị trí thú
      const row = s.meta.rows.vfx, v = row[Math.min(row.length - 1, Math.floor(b.q / b.D * row.length))];
      if (v) { ctx.globalCompositeOperation = vfxMode; if (K.vfxA) ctx.globalAlpha = K.vfxA * b.al; const m = K.vfxK || 1, gy = (K.vfxGiua || 0) * k; ctx.translate(0, -gy); ctx.scale(m, m); ctx.translate(0, gy); ctx.drawImage(s.img, v[0] * s.sc, v[1] * s.sc, v[2] * s.sc, v[3] * s.sc, v[4] * k, v[5] * k, v[2] * k, v[3] * k); }
    }
    if (phong > 1 && s.meta.rows.vfx) {                           // Cừu đang buff: vòm lông sáng mờ quanh thân (khung 2 hàng VFX)
      const v = s.meta.rows.vfx[2]; if (v) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = (0.45 + 0.1 * Math.sin(tNow * 5)) * b.al; ctx.drawImage(s.img, v[0] * s.sc, v[1] * s.sc, v[2] * s.sc, v[3] * s.sc, v[4] * kt * 0.8, v[5] * kt * 0.8, v[2] * kt * 0.8, v[3] * kt * 0.8); }
    }
    ctx.restore();
    if (b.cmOn && b.cm) veGiotMau(b, ctx, L);                            // giọt máu chảy (Rìu)
    if (b.dong !== 'ngam') veDap();
    if ((b.st === 'ra' || b.st === 'ket') && b.kind === 'kn' && K.vfxTam && s.meta.rows.vfx) {   // VFX ở TÂM vòng đỏ (vũng độc)
      const row = s.meta.rows.vfx, p = (b.st === 'ra' ? b.q : b.D + b.q) / (b.D + KET_PHA), v = row[Math.min(row.length - 1, Math.floor(p * row.length))];
      if (v) { ctx.save(); ctx.translate(b.z.x, b.z.y); ctx.scale(K.vfxK || 1, K.vfxK || 1); ctx.globalCompositeOperation = vfxMode; ctx.drawImage(s.img, v[0] * s.sc, v[1] * s.sc, v[2] * s.sc, v[3] * s.sc, v[4] * k, v[5] * k + v[3] * k * 0.3, v[2] * k, v[3] * k); ctx.restore(); }
    }
    if (b.st === 'ra' && b.kind === 'kn' && K.vfxHuong && s.meta.rows.vfx) {   // VFX xoay theo hướng đòn (lửa, cầu nham, sóng âm)
      const row = s.meta.rows.vfx, p = Math.min(1, b.q / b.D), v = row[Math.min(row.length - 1, Math.floor(p * row.length))];
      const d = (b.z.h === 'dai' ? b.z.len : b.z.R) * (K.vfxHuong === 'bay' ? 0.15 + 0.85 * p : K.vfxHuong), m = K.vfxK || 1;
      ctx.save(); ctx.translate(b.z.x + Math.cos(b.z.a) * d, b.z.y + Math.sin(b.z.a) * d - L.cao * 0.4 - (L.bay || 0)); ctx.rotate(b.z.a);
      if (Math.cos(b.z.a) < 0) ctx.scale(1, -1);
      ctx.globalCompositeOperation = vfxMode; ctx.drawImage(s.img, v[0] * s.sc, v[1] * s.sc, v[2] * s.sc, v[3] * s.sc, -v[2] * k * m / 2, -v[3] * k * m / 2, v[2] * k * m, v[3] * k * m); ctx.restore();
    }
    if (b.st === 'ra' && b.kind === 'kn' && K.vfxBay && s.meta.rows.vfx && b.z.h === 'dai') {   // VFX BAY THẬT dọc dải (người dùng yêu cầu 11/12/2026): đạn bay từ miệng tới cuối dải rồi mới nổ ở đầu xa (không còn chỉ hiện ở chỗ thú + điểm cuối)
      const B = K.vfxBay, row = s.meta.rows.vfx, p = Math.min(1, b.q / b.D), nF = B.k, s0 = B.s0 || 0, nE = row.length - s0 - nF, m = K.vfxK || 1;   // s0 = khung bắt đầu của đoạn BAY (bỏ qua khung đầu nếu không hợp)
      const bay = p < BAY_PHA, t = bay ? p / BAY_PHA : (p - BAY_PHA) / (1 - BAY_PHA);       // đang bay (t: 0 -> 1 dọc dải) / đang nổ ở đầu xa (t: 0 -> 1 theo các khung nổ)
      const v = bay ? row[s0 + Math.min(nF - 1, Math.floor(t * nF))] : row[s0 + nF + Math.min(nE - 1, Math.floor(t * nE))];
      const cao0 = L.cao * 0.4 + (L.bay || 0), dd = bay ? b.z.len * (0.12 + 0.88 * t) : b.z.len;
      const hh = B.xoay ? cao0 : bay && B.roi ? cao0 * (1 - t * t) : 0;                       // xoay: đạn bay ngang tầm miệng; roi: bong bóng bay cung rồi rơi xuống đất
      if (v) for (let i = 0; i < b.z.n; i++) {
        const a = b.z.a + (i - (b.z.n - 1) / 2) * b.z.sp;
        ctx.save(); ctx.translate(b.z.x + Math.cos(a) * dd, b.z.y + Math.sin(a) * dd - hh); ctx.globalCompositeOperation = B.roi ? 'source-over' : vfxMode; ctx.globalAlpha = b.al;   // bong bóng đang bay là vật đặc: vẽ đè bình thường (cộng sáng làm nó nhạt trên nền sáng)
        if (B.xoay) { ctx.rotate(a); if (Math.cos(a) < 0) ctx.scale(1, -1); }
        if (bay || B.xoay) ctx.drawImage(s.img, v[0] * s.sc, v[1] * s.sc, v[2] * s.sc, v[3] * s.sc, -v[2] * k * m / 2, -v[3] * k * m / 2, v[2] * k * m, v[3] * k * m);
        else ctx.drawImage(s.img, v[0] * s.sc, v[1] * s.sc, v[2] * s.sc, v[3] * s.sc, v[4] * k, v[5] * k, v[2] * k, v[3] * k);
        ctx.restore();
      }
    }
    if (b.dau > 0) veDau(b, ctx, L);
    if (b.laCung) veTenCung(b, ctx, L);
    else if (b.st !== 'chet') { veTen(b, ctx, L); if (chienDau(b)) veMau(b, ctx, L); if (b.nguA > 0) veZzz(b, ctx, L); }   // tên luôn hiện; thanh máu (trên tên) chỉ hiện khi chiến đấu
    if (b.st === 'ra' && b.kind === 'kn' && s.meta.rows.vfx && vfxCuoi && b.z.h === 'dai') {   // VFX ở đầu xa của dải (điểm bong bóng rơi/nổ), không lật theo hướng thú
      const row = s.meta.rows.vfx, v = row[Math.min(row.length - 1, Math.floor(b.q / b.D * row.length))];
      if (v) {
        ctx.save(); ctx.translate(b.z.x + Math.cos(b.z.a) * b.z.len, b.z.y + Math.sin(b.z.a) * b.z.len);
        ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(s.img, v[0] * s.sc, v[1] * s.sc, v[2] * s.sc, v[3] * s.sc, v[4] * k, v[5] * k, v[2] * k, v[3] * k);
        ctx.restore();
      }
    }
  }

  function veCay(b) {                // cây con của Cây Ăn Thịt: lớn dần theo 4 khung hàng VFX, ở lại rồi mờ đi (chỉ hình)
    const s = sheets[b.id]; if (!s || s.st !== 2 || b.cayT <= 0) return;
    const L = b.L, ctx = G().ctx, k = L.cao / s.meta.hn, row = s.meta.rows.vfx;
    const v = row[Math.min(row.length - 1, Math.floor((L.kn.cayCon - b.cayT) / 0.35))];
    ctx.save(); ctx.globalAlpha = Math.min(1, b.cayT / 0.8); ctx.drawImage(s.img, v[0] * s.sc, v[1] * s.sc, v[2] * s.sc, v[3] * s.sc, b.cayX + v[4] * k, b.cayY + v[5] * k, v[2] * k, v[3] * k); ctx.restore();
  }

  function veVet(b, o, i) {          // 1 cụm dung nham của vệt: hiện lần lượt theo chân lướt, cháy lập loè, mờ dần ở giây cuối
    const s = sheets[b.id]; if (!s || s.st !== 2 || b.vetT <= 0) return;
    const L = b.L, tuoi = L.kn.vetNham - b.vetT; if (tuoi < KN_GIAY * 0.6 * i / VET_N) return;
    const ctx = G().ctx, k = L.cao / s.meta.hn * 0.75, row = s.meta.rows.vfx, v = row[(Math.floor(tuoi * 6) + i) % 3];
    ctx.save(); ctx.globalAlpha = Math.min(1, b.vetT / 0.8); ctx.drawImage(s.img, v[0] * s.sc, v[1] * s.sc, v[2] * s.sc, v[3] * s.sc, o.x + v[4] * k, o.y + v[5] * k, v[2] * k, v[3] * k); ctx.restore();
  }

  // ---- TÊN + THANH MÁU TRÊN ĐẦU (người dùng yêu cầu 10/12/2026) ----
  const TEN_PX = 13;                // cỡ chữ tên trên MÀN HÌNH (px); trong thế giới chia cho zoom để zoom nào cũng đọc được
  const TEN_MAU = { hien: '#bff5b0', du: '#ffc2b0' };   // thú hiền xanh nhạt, thú dữ đỏ nhạt
  function cuTen(b, L) {            // cỡ chữ (thế giới) + y đường nền của tên: ngay trên đầu thú
    const z = (G().cam && G().cam.zoom) || 1, fs = TEN_PX / z;
    return { fs, y: b.y - b.zH - (L.bay || 0) * (1 - b.nguA) - L.cao - 4 / z };
  }
  let zAnh = null;                  // chữ 'z' vẽ sẵn 1 lần (như tên, khỏi strokeText mỗi khung)
  function veZzz(b, ctx, L) {      // 3 chữ z nhỏ bay lên chéo từ trên tên, to dần rồi mờ
    if (!zAnh) { zAnh = document.createElement('canvas'); zAnh.width = zAnh.height = 40; const c2 = zAnh.getContext('2d'); c2.font = 'bold 30px Tiny5, sans-serif'; c2.textAlign = 'center'; c2.textBaseline = 'middle'; c2.lineJoin = 'round'; c2.lineWidth = 6; c2.strokeStyle = 'rgba(20,16,50,0.85)'; c2.fillStyle = '#ffffff'; c2.strokeText('z', 20, 20); c2.fillText('z', 20, 20); }
    const c = cuTen(b, L), z = (G().cam && G().cam.zoom) || 1, ga = ctx.globalAlpha;
    for (let i = 0; i < 3; i++) {
      const p = (tNow * 0.4 + i / 3 + b.nd) % 1, s = (18 + 12 * p) / z;
      ctx.globalAlpha = ga * b.al * b.nguA * Math.min(1, p * 4) * (1 - p * p);
      ctx.drawImage(zAnh, b.x + (6 + 20 * p) / z - s / 2, c.y - c.fs - (4 + 28 * p) / z - s / 2, s, s);
    }
    ctx.globalAlpha = ga;
  }
  function chienDau(b) {            // đang chiến đấu: vừa bị đánh, đang đuổi, hoặc đang báo hiệu / ra đòn / hồi đòn. Đang bỏ cuộc chạy về thì không tính
    if (b.hpT > 0) return true;
    if (b.boCuoc) return false;
    return b.gian || b.st === 'bao' || b.st === 'ra' || b.st === 'ket' || b.st === 'duoi';
  }
  function chanDung(ctx, b, x, y, w, h) {   // vẽ khung hình hiện tại của thú vừa khít ô (x, y, w, h): ảnh chân dung ở khung mục tiêu
    const s = sheets[b.id]; if (!s || s.st !== 2) return;
    const f = khung(s, b); if (!f) return;
    const sw = f[2] * s.sc, sh = f[3] * s.sc, k = Math.min(w / sw, h / sh);
    ctx.drawImage(s.img, f[0] * s.sc, f[1] * s.sc, sw, sh, x + (w - sw * k) / 2, y + (h - sh * k) / 2, sw * k, sh * k);
  }
  const tenAnh = {};                // tên vẽ SẴN thành ảnh (1 lần / loài): strokeText + fillText mỗi khung cho mỗi con rất nặng trên điện thoại
  function anhTen(L, lv) {
    const ten = lv ? 'Lv.' + lv + ' ' + L.ten : L.ten;
    const dpr = Math.min(window.devicePixelRatio || 1, 2), key = ten + '|' + L.tinh + '|' + dpr;
    let a = tenAnh[key]; if (a) return a;
    const fs = Math.round(TEN_PX * dpr), pad = Math.ceil(fs * 0.3), cv = document.createElement('canvas'), c2 = cv.getContext('2d');
    c2.font = 'bold ' + fs + 'px Tiny5, sans-serif'; const w = Math.ceil(c2.measureText(ten).width);
    cv.width = w + pad * 2; cv.height = Math.ceil(fs * 1.4) + pad * 2; const base = pad + Math.round(fs * 1.05);
    c2.font = 'bold ' + fs + 'px Tiny5, sans-serif'; c2.textAlign = 'center'; c2.textBaseline = 'alphabetic';
    c2.lineJoin = 'round'; c2.lineWidth = fs * 0.28; c2.strokeStyle = 'rgba(20,10,6,0.85)'; c2.fillStyle = L.mauTen || TEN_MAU[L.tinh] || '#fff';
    c2.strokeText(ten, cv.width / 2, base); c2.fillText(ten, cv.width / 2, base);
    return tenAnh[key] = { cv, base, dpr };
  }
  function veTen(b, ctx, L) {
    const c = cuTen(b, L), a = anhTen(L, b.lv), z = (G().cam && G().cam.zoom) || 1, k = 1 / (a.dpr * z);
    const ga = ctx.globalAlpha; ctx.globalAlpha = ga * b.al;
    ctx.drawImage(a.cv, b.x - a.cv.width * k / 2, c.y - a.base * k, a.cv.width * k, a.cv.height * k);
    ctx.globalAlpha = ga;
  }
  function veMau(b, ctx, L) {          // thanh máu nằm TRÊN tên; đang bị đánh thì mờ dần trong 0,5 s cuối, còn đang đánh nhau thì giữ rõ
    const c = cuTen(b, L), k = c.fs / TEN_PX, w = Math.max(34, L.cao * 0.6), h = 5 * k, x = b.x - w / 2, y = c.y - c.fs - 5 * k - h, p = Math.max(0, b.hp / b.hpMax);   // k = đổi px màn hình -> px thế giới
    ctx.save(); ctx.globalAlpha = b.al * (b.hpT > 0 ? Math.min(1, b.hpT / 0.5) : 1);
    ctx.fillStyle = 'rgba(20,10,6,0.75)'; ctx.fillRect(x - 1.5 * k, y - 1.5 * k, w + 3 * k, h + 3 * k);
    ctx.fillStyle = p > 0.5 ? '#5fd35a' : p > 0.25 ? '#f2c443' : '#e8493a'; ctx.fillRect(x, y, w * p, h);
    ctx.restore();
  }

  function veDau(b, ctx, L) {          // dấu "!" báo thú vừa chuyển sang đuổi (nằm trên cả tên + thanh máu)
    const c = cuTen(b, L), k = c.fs / TEN_PX, y = c.y - c.fs - 10 * k - 4 * k;
    ctx.save(); ctx.font = 'bold 40px Tiny5, sans-serif'; ctx.textAlign = 'center'; ctx.lineWidth = 7;
    ctx.strokeStyle = '#2a0d05'; ctx.fillStyle = '#ffd23a';
    ctx.strokeText('!', b.x, y); ctx.fillText('!', b.x, y); ctx.restore();
  }

  // ===== CHỌN MỤC TIÊU (mũi tên đỏ trên đầu thú, 12/12/2026) =====
  // Tự chọn thông minh: ưu tiên con GẦN và ÍT MÁU THEO % (không so máu tuyệt đối, nên boss 100% máu không bị bỏ qua vì thú nhỏ ít máu hơn).
  // Điểm càng THẤP càng được chọn: MT_W_XA * (khoảng cách / MT_TAM) + MT_W_MAU * (% máu còn lại).
  // Đang đánh con nào (đòn đã trúng) thì KHÓA con đó: không nhảy sang con khác (vd đang đánh boss thì không quay qua thú thường) tới khi nó chết, chạy quá xa, hoặc thôi đánh MT_KHOA_S giây.
  const MT_TAM = 300;              // chỉ chọn thú trong bán kính này quanh người (px thế giới)
  const MT_KHOA_TAM = 460;         // đang khóa thì giữ tới khi con đó xa quá mức này
  const MT_KHOA_S = 3;             // thôi đánh quá bấy nhiêu giây thì mở khóa, chọn lại tự động
  const MT_DOI = 0.18;             // con mới phải tốt hơn con cũ ít nhất bấy nhiêu điểm mới đổi (chống nhấp nháy)
  const MT_W_XA = 0.55, MT_W_MAU = 0.45;
  const MT_NHIP = 0.15;            // chọn lại mỗi bấy nhiêu giây
  const MT_NGAM = b => b.boCuoc || (b.dong === 'ngam' && b.st === 'ra' && !b.landed);   // đang bỏ cuộc về nhà / độn thổ: miễn sát thương, không chọn
  const MT_DUDOAN_MAX = 90;        // đoán trước vị trí thú: dịch tối đa bấy nhiêu px (chống đoán lố khi thú giật / bị đẩy)
  const MT_TAM_DUNG = 1.25;        // mục tiêu đang khóa vẫn được nhắm tới bán kính nhắm x hệ số này (người / thú xê dịch lúc vung)
  const mt = { b: null, khoa: 0, t: 0, fr: 0, vat: null, vatT: 0 }, mtBuf = [];
  // MỤC TIÊU KHÔNG PHẢI THÚ (14/12/2026): hình nộm (mũi tên đỏ, đánh được, tự nhắm) và NPC (mũi tên vàng ở drawNpcTags, game.js). mt.vat = { kieu: 'nom' | 'npc', o }.
  const NOM_CHON = 220, NPC_CHON = 100, MT_TAY_S = 8;   // tầm tự chọn hình nộm / NPC; bấm nút Đổi thì giữ lựa chọn bấy nhiêu giây
  const npcDs = () => window.QT_NPC || [];
  const xa = (o, p) => Math.hypot(o.x - p.x, o.y - p.y);
  function ungVien(p) {                // mọi thứ chọn được quanh người, gần trước: thú, hình nộm, NPC
    const m = MT_TAM + 80, ds = []; luoiLay(p.x - m, p.y - m, p.x + m, p.y + m, mtBuf);
    for (const b of mtBuf) if (songDuoc(b) && !MT_NGAM(b) && xa(b, p) <= MT_TAM) ds.push({ kieu: 'thu', o: b });
    for (const o of nomDs()) if (xa(o, p) <= MT_TAM) ds.push({ kieu: 'nom', o });
    for (const o of npcDs()) if (xa(o, p) <= MT_TAM) ds.push({ kieu: 'npc', o });
    return ds.sort((a, b) => xa(a.o, p) - xa(b.o, p));
  }
  function doiMucTieu() {              // nút Đổi / phím Tab: sang mục tiêu kế tiếp (xa dần rồi quay lại gần nhất)
    const p = G().pl, ds = ungVien(p); if (!ds.length) return false;
    const cu = mt.b || (mt.vat && mt.vat.o), c = ds[(ds.findIndex(u => u.o === cu) + 1) % ds.length];
    if (c.kieu === 'thu') { mt.vat = null; mtKhoa(c.o); mt.khoa = MT_TAY_S; } else { mt.b = null; mt.khoa = 0; mt.vat = c; mt.vatT = MT_TAY_S; }
    return true;
  }
  function tuChonVat(p) {              // không có thú quanh đây: tự chọn hình nộm gần nhất, không có thì NPC đứng sát
    let c = null, d0 = 1e9;
    for (const o of nomDs()) { const d = xa(o, p); if (d <= NOM_CHON && d < d0) { d0 = d; c = { kieu: 'nom', o }; } }
    if (!c) for (const o of npcDs()) { const d = xa(o, p); if (d <= NPC_CHON && d < d0) { d0 = d; c = { kieu: 'npc', o }; } }
    return c;
  }
  const nomChon = () => mt.vat && mt.vat.kieu === 'nom' ? mt.vat.o : null;
  function mtKhoa(b) { mt.b = b; mt.khoa = MT_KHOA_S; mt.t = 0; }
  function mtDiem(b, p) { return MT_W_XA * Math.min(1.5, Math.hypot(b.x - p.x, b.y - p.y) / MT_TAM) + MT_W_MAU * Math.max(0, b.hp / b.hpMax); }
  function capNhatMt(dt, g) {
    const p = g.pl;
    if (p.act === 'death') { mt.b = null; mt.khoa = 0; mt.vat = null; return; }
    mt.fr++;
    if (mt.vat) {
      mt.vatT -= dt;
      if (xa(mt.vat.o, p) > MT_TAM * 1.25) mt.vat = null;
      else if (mt.vatT > 0) { mt.b = null; return; }              // người chơi vừa tự chọn: giữ
    }
    const cb = mt.b;                                              // đo vận tốc của con đang khóa (làm mượt) để đòn đánh ĐOÁN TRƯỚC chỗ nó sẽ đứng
    if (cb && dt > 0) {
      if (cb._fr === mt.fr - 1 && Math.hypot(cb.x - cb._px, cb.y - cb._py) < 40) { const k = Math.min(1, dt * 12); cb._vx = (cb._vx || 0) + ((cb.x - cb._px) / dt - (cb._vx || 0)) * k; cb._vy = (cb._vy || 0) + ((cb.y - cb._py) / dt - (cb._vy || 0)) * k; }
      else { cb._vx = 0; cb._vy = 0; }
      cb._px = cb.x; cb._py = cb.y; cb._fr = mt.fr;
    }
    if (mt.khoa > 0) mt.khoa -= dt;
    let cur = mt.b;
    if (cur) {
      const d = Math.hypot(cur.x - p.x, cur.y - p.y);
      if (!songDuoc(cur) || MT_NGAM(cur) || d > (mt.khoa > 0 ? MT_KHOA_TAM : MT_TAM * 1.25)) { cur = mt.b = null; mt.khoa = 0; }
    }
    if (cur && mt.khoa > 0) return;                               // đang khóa: giữ nguyên
    mt.t -= dt; if (cur && mt.t > 0) return;
    mt.t = MT_NHIP;
    const m = MT_TAM + 80;
    luoiLay(p.x - m, p.y - m, p.x + m, p.y + m, mtBuf);
    let best = null, bs = 1e9;
    for (const b of mtBuf) {
      if (!songDuoc(b) || MT_NGAM(b) || Math.hypot(b.x - p.x, b.y - p.y) > MT_TAM) continue;
      const s = mtDiem(b, p); if (s < bs) { bs = s; best = b; }
    }
    if (best && (!cur || bs + MT_DOI < mtDiem(cur, p))) mt.b = best;
    mt.vat = mt.b ? null : tuChonVat(p);
  }
  function coThuTrongTam(x, y, R) {    // vòng tầm đánh (game.js): có thú còn đánh được nằm trong bán kính R không (cùng luật trúng đòn: cộng bề người thú, vật cản chắn thì không tính)
    const m = R + 80, g = G(); luoiLay(x - m, y - m, x + m, y + m, quanh);
    for (const b of quanh) if (songDuoc(b) && Math.hypot(b.x - x, b.y - y) <= R + b.L.cao * 0.25 && !(g.chanTia && g.chanTia(x, y, b.x, b.y))) return true;
    return false;
  }
  // BOOMERANG (12/12/2026). timThu: thú gần (x, y) nhất trong R px, bỏ con đã trúng (Set) và con bị vật cản chắn; có (ax, ay) thì ưu tiên con nằm gần hướng ngắm (bỏ con lệch > 60 độ).
  function timThu(x, y, R, boQua, ax, ay) {
    const m = R + 80, g = G(); luoiLay(x - m, y - m, x + m, y + m, quanh);
    let best = null, bs = 1e9;
    for (const b of quanh) {
      if (!songDuoc(b) || (boQua && boQua.has(b))) continue;
      const d = Math.hypot(b.x - x, b.y - y); if (d > R || (g.chanTia && g.chanTia(x, y, b.x, b.y))) continue;
      let lech = 0;
      if (ax || ay) { lech = Math.atan2(b.y - y, b.x - x) - Math.atan2(ay, ax); lech = Math.abs(Math.atan2(Math.sin(lech), Math.cos(lech))); if (lech > 1.05) continue; }
      const s = d + lech * 200; if (s < bs) { bs = s; best = b; }
    }
    return best;
  }
  function danhMot(b, dame, ox, oy, tiLeCrit, nhanCrit) {                      // đánh đúng 1 con (Liên Hoàn)
    if (!songDuoc(b) || hutBui(b)) return; const c = Math.random() < (tiLeCrit || 0);
    trungDon(b, b.L, ox, oy, Math.round(dame * (c ? nhanCrit || 1.5 : 1)), c);
  }
  function hutVao(x, y, R, buoc) {                                             // Lốc Xoáy: kéo thú (trừ boss, con đang ra đòn) về tâm thêm `buoc` px
    luoiLay(x - R - 80, y - R - 80, x + R + 80, y + R + 80, quanh);
    for (const b of quanh) {
      if (!songDuoc(b) || BOSSES.includes(b) || b.st === 'ra' || b.st === 'chet') continue;
      const dx = x - b.x, dy = y - b.y, d = Math.hypot(dx, dy); if (d > R || d < 6) continue;
      const st = Math.min(buoc, d - 6), nx = b.x + dx / d * st, ny = b.y + dy / d * st;
      if (trong(b.L, nx, ny)) { b.x = nx; b.y = ny; }
    }
  }
  function dayRa(x, y, R, xa) {                                                // đẩy văng thú (trừ boss) ra xa `xa` px, không gây sát thương
    luoiLay(x - R - 80, y - R - 80, x + R + 80, y + R + 80, quanh);
    for (const b of quanh) {
      if (!songDuoc(b) || BOSSES.includes(b) || b.st === 'bao' || b.st === 'ra' || b.st === 'chet') continue;
      const dx = b.x - x, dy = b.y - y, d = Math.hypot(dx, dy) || 1; if (d > R) continue;
      b.kbT = 0; b.dayT = 0.18; b.dayX = dx / d * xa / 0.18; b.dayY = dy / d * xa / 0.18;
    }
  }
  function huongNom(x, y, R) {         // hướng tới hình nộm đang chọn (đứng yên nên không cần đoán trước)
    const n = nomChon(); if (!n) return null;
    const dx = n.x - x, dy = n.y - y, d = Math.hypot(dx, dy);
    return d > R ? null : d < 1 ? { ax: 1, ay: 0, b: n, d: 0 } : { ax: dx / d, ay: dy / d, b: n, d };
  }
  function huongDen(x, y, R) {         // game.js gọi lúc bấm Đánh: hướng (vector đơn vị) từ người tới mục tiêu nếu nó trong R px, không thì null
    const b = mt.b; if (!b || !songDuoc(b) || MT_NGAM(b)) return huongNom(x, y, R);
    const dx = b.x - x, dy = b.y - y, d = Math.hypot(dx, dy);
    return d > R ? null : d < 1 ? { ax: 1, ay: 0, b } : { ax: dx / d, ay: dy / d, b };
  }
  // NHẮM LẠI (13/12/2026): trước kia hướng đòn bị khóa lúc BẤM nút, mà đòn chỉ chạm sau 0,25-0,66 s (Búa chậm nhất) nên thú / người xê dịch là đánh hụt.
  // Giờ game.js gọi nhamLai MỖI KHUNG lúc vung (chỉnh hướng theo mục tiêu) và 1 lần nữa đúng khoảnh khắc chạm. tCho = giây còn lại tới lúc chạm, v = tốc độ đạn (0 = cận chiến): đoán trước vị trí thú theo vận tốc.
  function nhamLai(x, y, R, tCho, v) {
    const b = mt.b; if (!b || !songDuoc(b) || MT_NGAM(b)) return huongNom(x, y, R * MT_TAM_DUNG);
    let dx = b.x - x, dy = b.y - y, d = Math.hypot(dx, dy);
    if (d > R * MT_TAM_DUNG) return null;
    const lead = Math.max(0, tCho || 0) + (v ? d / v : 0);
    let px = (b._vx || 0) * lead, py = (b._vy || 0) * lead; const pd = Math.hypot(px, py);
    if (pd > MT_DUDOAN_MAX) { px *= MT_DUDOAN_MAX / pd; py *= MT_DUDOAN_MAX / pd; }
    dx += px; dy += py; d = Math.hypot(dx, dy);
    return d < 1 ? { ax: 1, ay: 0, b, d: 0 } : { ax: dx / d, ay: dy / d, b, d };
  }
  function khoaMucTieu(x, y, R) {      // game.js gọi lúc BẤM Đánh: chọn lại ngay (không chờ nhịp 0,15 s) rồi KHÓA con đó suốt đòn vung
    if (mt.vat && mt.vat.kieu === 'npc') mt.vatT = 0;       // bấm Đánh khi đang chọn NPC: ưu tiên lại thú
    mt.t = 0; capNhatMt(0, G());
    if (nomChon()) return !!huongNom(x, y, R * MT_TAM_DUNG);
    const b = mt.b; if (b && songDuoc(b) && !MT_NGAM(b) && Math.hypot(b.x - x, b.y - y) <= R * MT_TAM_DUNG) { mtKhoa(b); return true; }
    return false;
  }
  function veMuiTen() {                // mũi tên ĐỎ chỉ xuống, nằm trên tên + thanh máu (thú) / trên đầu hình nộm, nhún nhẹ
    const n = nomChon(), b = n ? { x: n.x, al: 1 } : mt.b; if (!b || (!n && (!songDuoc(b) || MT_NGAM(b) || b.al <= 0))) return;
    const g = G(), ctx = g.ctx, z = (g.cam && g.cam.zoom) || 1, s = 1 / z;
    const c = n ? null : cuTen(b, b.L);
    const tip = (n ? n.y - 128 - 6 * s : c.y - c.fs - 14 * (c.fs / TEN_PX) - 6 * s) + Math.sin(tNow * 6) * 4 * s;   // mũi nhọn của mũi tên
    const hw = 11 * s, sh = 7 * s, hh = 14 * s, th = 12 * s;                                 // nửa rộng đầu, nửa rộng thân, cao đầu, cao thân
    ctx.save(); ctx.globalAlpha *= b.al; ctx.translate(b.x, tip);
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(hw, -hh); ctx.lineTo(sh, -hh); ctx.lineTo(sh, -hh - th); ctx.lineTo(-sh, -hh - th); ctx.lineTo(-sh, -hh); ctx.lineTo(-hw, -hh); ctx.closePath();
    ctx.lineJoin = 'round'; ctx.lineWidth = 3.5 * s; ctx.strokeStyle = '#2a0d05'; ctx.stroke();
    ctx.fillStyle = '#e8362a'; ctx.fill();
    ctx.beginPath(); ctx.moveTo(-sh + 2 * s, -hh - th + 2 * s); ctx.lineTo(-sh + 2 * s, -hh); ctx.lineTo(-hw + 4 * s, -hh); ctx.lineTo(-2 * s, -3 * s); ctx.lineWidth = 2 * s; ctx.strokeStyle = 'rgba(255,200,190,0.55)'; ctx.stroke();   // viền sáng bên trái cho nổi khối
    ctx.restore();
  }
  const MT_DYN = { z: 1e9 - 1.5, f: veMuiTen };

  const SO_DYN = { z: 1e9 - 1, f: veSo };
  // Vùng đỏ vẽ trên mọi vật (để thấy được cả trên sàn tế đàn/quảng trường), nên sau nó VẼ LẠI thú + người chơi đang đứng trong vùng, để vùng đỏ không phủ lên họ (người dùng yêu cầu 11/12/2026)
  const VUNG_LAI = { z: 1e9 - 3.9, f: veLai }, lai = [], vungOn = [];
  let laiNguoi = null, laiPl = null;
  function trongBat(z, x, y, cao) {    // thân sprite (chân, giữa thân, đỉnh đầu) có chạm vùng đỏ không
    return trongVung(z, x, y) || trongVung(z, x, y - cao * 0.5) || trongVung(z, x, y - cao);
  }
  function veLai() {
    lai.length = 0;
    for (let i = 0; i < nhin.length; i++) {
      const b = nhin[i]; if (b.st === 'an' || b.x < vL - 160 || b.x > vR + 160) continue;
      for (let k = 0; k < vungOn.length; k++) if (trongBat(vungOn[k], b.x, b.y, b.L.cao)) { lai.push(b.dv); break; }
    }
    if (laiNguoi) for (let k = 0; k < vungOn.length; k++) if (trongBat(vungOn[k], laiPl.x, laiPl.y, 44)) { lai.push(laiNguoi); break; }
    lai.sort((a, c) => a.z - c.z);
    for (let i = 0; i < lai.length; i++) lai[i].f();
  }
  const NGUOI_LAI = { z: 0, f: null };
  function veHoiBoss(b, x, y) {
    const c = G().ctx, z = 1 / G().cam.zoom, s = Math.ceil(b.hoiT - tNow), t = Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
    c.save(); c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = 3.5 * z; c.strokeStyle = '#140a06';
    const dy = Math.sin(tNow * 2) * 2 * z;
    for (const [chu, oy, co, m] of [[b.L.ten, -34, 12, '#f3ead2'], ['Hồi sinh sau ' + t, -16, 14, '#ffc24a']]) {
      c.font = 'bold ' + co * z + 'px Tiny5, sans-serif'; c.strokeText(chu, x, y + oy * z + dy); c.fillStyle = m; c.fillText(chu, x, y + oy * z + dy);
    }
    c.restore();
  }
  function dyn(list, left, top, right, bottom, veNguoi, pl) {   // render() gọi: thêm thú trong màn hình vào danh sách vật động xếp theo y
    const m = 160;
    vL = left; vT = top; vR = right; vB = bottom;                  // nhớ khung nhìn cho update() (thú ngoài khung nhìn + NGU_M thì ngủ)
    luoiLay(left - m, top - m * 0.5, right + m, bottom + m, nhin);
    vungOn.length = 0;
    for (let i = 0; i < nhin.length; i++) {
      const b = nhin[i];
      if (b.st === 'an' || b.x < left - m || b.x > right + m || b.y < top - m * 0.5 || b.y > bottom + m) continue;
      if (b.z.on) { list.push(b.dzv); vungOn.push(b.z); }  // vùng đỏ (z = -1e9 bị các lát sàn ngang z = y đè kín, nên để 1e9 - 4)
      b.dv.z = b.L.bay ? b.y + 40 : b.y; list.push(b.dv);   // thú bay vẽ trên vật thấp
      if (b.cayT > 0) { b.cv.z = b.cayY; list.push(b.cv); }
      if (b.bbN > 0) list.push(b.bbv);
      if (b.vetT > 0) for (const o of b.vet) list.push(o);
    }
    for (const b of BOSSES) {                                      // chữ nổi đếm ngược hồi sinh ngay chỗ boss đứng (hang), hiện khi boss đã chết
      if (b.st !== 'an' || b.cho || b.hoiT <= tNow) continue;
      const x = b.dan.cx, y = b.dan.cy; if (x < left - 120 || x > right + 120 || y < top - 80 || y > bottom + 160) continue;
      list.push({ z: 1e9 - 3, f: () => veHoiBoss(b, x, y) });
    }
    if (cung) {                                                    // thú cưng: cùng cách xếp lớp như thú hoang
      const c = cung; if (c.z.on) list.push(c.dzv);
      c.dv.z = c.L.bay ? c.y + 40 : c.y; list.push(c.dv);
      if (c.cayT > 0) { c.cv.z = c.cayY; list.push(c.cv); }
      if (c.bbN > 0) list.push(c.bbv);
      if (c.vetT > 0) for (const o of c.vet) list.push(o);
    }
    if (pl) { BUFF_CHU.z = pl.y - 1; list.push(BUFF_CHU); }
    let coDat = false;
    for (let i = 0; i < FXS.length; i++) {
      const o = FXS[i]; if (!o.on || o.t < 0 || o.x < left - 400 || o.x > right + 400 || o.y < top - 400 || o.y > bottom + 400) continue;
      if (FX_DUNG[o.k]) list.push(o); else { coDat = true; vungOn.push(o); }   // hiệu ứng nằm đất cũng được vẽ lại thú + người lên trên
    }
    if (coDat) list.push(FX_DAT);
    if (vungOn.length) {                         // có vùng đỏ trong màn hình: vẽ lại thú + người đứng trong vùng, nằm trên vùng đỏ
      if (veNguoi && pl) { NGUOI_LAI.f = veNguoi; NGUOI_LAI.z = pl.y; laiNguoi = NGUOI_LAI; laiPl = pl; } else laiNguoi = null;
      list.push(VUNG_LAI);
    }
    if (mt.b || nomChon()) list.push(MT_DYN);                      // mũi tên mục tiêu
    for (const o of so) if (o.t >= 0) { list.push(SO_DYN); break; }   // số bay: vẽ trên cùng
  }

  // ---- THÚ CƯNG (làm lại 15/12/2026, người dùng chốt "giống 100% thú hoang") ----
  // Con đang mang (PET.mang) là 1 đối tượng thú đầy đủ (spawn, không vào đàn / lưới) chạy đúng máy đòn của thú hoang: duoi -> batDau -> capNhatDon, vẽ bằng ve / veVung.
  // Khác thú hoang: cỡ cố định (thân: thường 40, tinh anh 50, boss 60; vùng đòn tính theo 60 / 70 / 90), chạy nhanh hơn 15%, vùng xanh lá, đòn trúng mọi thú trong vùng,
  // kỹ năng hỗ trợ dùng lên chủ. KHÔNG có máu, không chết. Chỉ số theo LOÀI + cấp thú cưng + phẩm, KHÔNG theo Công người chơi.
  const CUNG_CAO = { thuong: 40, ta: 50, boss: 60 };    // cỡ THÂN (L.than)
  const CUNG_VUNG = { thuong: 60, ta: 70, boss: 90 };   // cỡ VÙNG ĐÒN + hiệu ứng (L.cao)
  const CUNG_NHANH = 1.15;         // tốc đuổi so với thú gốc
  const CUNG_LAC = 650;            // cách chủ quá mức này (qua cổng, cưỡi thú phóng xa) thì hiện lại cạnh chủ
  const CUNG_BO = 1100;            // mục tiêu cách chủ quá mức này thì thôi, quay về
  const CUNG_TA_HE = 1.2;          // pet nở từ trứng tinh anh: Máu / Công / Thủ +20% (người dùng duyệt 15/12; phẩm như thường)
  const CUNG_TL_HE = 1.4;          // pet nở từ trứng thủ lĩnh: Máu / Công / Thủ +40% (ĐỀ XUẤT 16/12/2026, người dùng chỉ nói 'x chỉ số lên'; tinh anh +20%)
  const PHAM_CUNG = ['F', 'E', 'D', 'C', 'B', 'A', 'S', 'SS', 'SSS', 'EX'];   // F = 80% chỉ số gốc, mỗi bậc +10%, EX = 170%
  let cung = null, cungMuc = null, cungMucT = -9, cungThu = null;   // cungMuc: con chủ đang đánh; cungThu: con vừa gây sát thương cho chủ
  const CUNG_THEO = 90;            // đứng cạnh chủ cách bấy nhiêu px (không đè lên người)
  const CUNG_UU_TIEN_S = 3;        // chủ đánh trong bấy nhiêu giây = "đang đánh", thú ưu tiên con đó
  function chiSoCung(t) {
    const L = LOAI[t.id], he = CS_KIEU[CS_RIENG[t.id] || (/xa$/i.test(L.loai) ? 'tamXa' : L.loai === 'hotro' ? 'hoTro' : 'canBang')];
    const k = L.boss ? CS_BOSS : CS_KIEU.canBang, p = (0.8 + 0.1 * Math.max(0, PHAM_CUNG.indexOf(t.pham))) * (t.tl ? CUNG_TL_HE : t.ta ? CUNG_TA_HE : 1);
    return { mau: Math.round(1000 * Math.pow(1.08, t.lv - 1) * he.mau * (L.boss ? k.cong : 1) * p), cong: Math.round(100 * Math.pow(1.07, t.lv - 1) * he.cong * k.cong * p),
      thu: Math.round(40 * Math.pow(1.07, t.lv - 1) * he.thu * k.thu * p), toc: he.toc || 1 };
  }
  // ---- kỹ năng: dùng đúng kn của loài khi hoang (tinh anh: bản knTA). Phần hỗ trợ (len banThan / dongMinh) chuyển sang cho chủ.
  const loaiCung = t => t.tl ? loaiTL(t.id) : t.ta ? loaiTA(t.id) : LOAI[t.id];
  const hoTroCua = kn => { const h = (kn && kn.hieu) || {}; return h.len === 'banThan' || h.len === 'dongMinh' ? h : null; };
  function knThu(id, ta) {         // { ten, cd, moTa } cho bảng Thông tin
    const L = ta ? loaiTA(id) : LOAI[id], k = L.kn || {}, h = hoTroCua(k), y = [], pt = x => Math.round(x * 100) + '%';
    if (k.h && k.tiLe) y.push('đòn đánh theo vùng ' + pt(k.tiLe) + ' sát thương');
    if (h) {
      if (h.hoiMau) y.push('hồi cho chủ ' + pt(h.hoiMau) + ' máu');
      if (h.hoiMauGiay) y.push('hồi cho chủ ' + pt(h.hoiMauGiay) + ' máu mỗi giây');
      if (h.giamST) y.push('chủ giảm ' + pt(h.giamST) + ' sát thương nhận');
      if (h.khien) y.push('khiên cho chủ bằng ' + pt(h.khien) + ' máu tối đa');
      if (h.tangST) y.push('chủ +' + pt(h.tangST) + ' sát thương');
      if (h.tangTocDanh) y.push('chủ +' + pt(h.tangTocDanh) + ' tốc đánh');
      if (h.tangToc) y.push('chủ +' + pt(h.tangToc) + ' tốc chạy');
      if (h.tangNe) y.push('chủ +' + pt(h.tangNe) + ' né đòn');
      if (h.tangHinh) y.push('chủ ẩn nấp, đòn đầu +' + pt(h.donDauThem || 0));
      if (h.giay) y.push('kéo dài ' + h.giay + ' giây');
    }
    return { ten: k.ten, cd: k.cdThat || k.cd || 15, moTa: y.join(', ') };
  }
  function xoaBuffCung(p) { p.cungToc = p.cungDanh = 0; p.cungTocT = p.cungDanhT = p.cungGiamT = p.cungKhienT = p.cungKhien = p.cungHoiT = p.cungAnT = p.cungSTT = p.cungNeT = 0; }
  function buffChu(h, p) {
    const s = h.giay || 5;
    if (h.tangToc) { p.cungToc = h.tangToc; p.cungTocT = s; }
    if (h.tangTocDanh) { p.cungDanh = h.tangTocDanh; p.cungDanhT = s; }
    if (h.tangST) { p.cungSTK = h.tangST; p.cungSTT = s; }
    if (h.tangNe) { p.cungNeK = h.tangNe; p.cungNeT = s; }
    if (h.giamST) { p.cungGiamK = h.giamST; p.cungGiamT = s; }
    if (h.khien) { p.cungKhien = Math.round(p.hpMax * h.khien); p.cungKhienT = s; }
    if (h.hoiMau) p.hp = Math.min(p.hpMax, p.hp + p.hpMax * h.hoiMau);
    if (h.hoiMauGiay) { p.cungHoiK = h.hoiMauGiay; p.cungHoiT = s; }
    if (h.tangHinh) { p.cungAnK = h.donDauThem || 0; p.cungAnT = s; }
  }
  function capNhatBuffCung(dt, g) {              // mỗi khung: đếm giờ buff (chạy cả khi đã cất thú)
    const p = g.pl;
    if (p.act === 'death') { xoaBuffCung(p); return; }
    for (const k of ['cungTocT', 'cungDanhT', 'cungGiamT', 'cungKhienT', 'cungHoiT', 'cungAnT', 'cungSTT', 'cungNeT']) p[k] = Math.max(0, (p[k] || 0) - dt);
    if (!p.cungTocT) p.cungToc = 0; if (!p.cungDanhT) p.cungDanh = 0; if (!p.cungKhienT) p.cungKhien = 0;
    if (p.cungHoiT > 0) p.hp = Math.min(p.hpMax, p.hp + p.hpMax * p.cungHoiK * dt);
  }
  function veBuffChu() {                         // vòng sáng dưới chân chủ khi đang có buff của thú
    const g = G(), p = g.pl, ctx = g.ctx;
    const mau = p.cungAnT > 0 ? '#c9a8ff' : p.cungKhien > 0 || p.cungGiamT > 0 ? '#ffd86a' : p.cungHoiT > 0 ? '#8dff9f' : p.cungDanhT > 0 || p.cungTocT > 0 || p.cungSTT > 0 ? '#6fe8ff' : null;
    if (!mau) return;
    ctx.save(); ctx.strokeStyle = mau; ctx.lineWidth = 2.5; ctx.globalAlpha = 0.6 + 0.3 * Math.sin(tNow * 8); ctx.beginPath(); ctx.ellipse(p.x, p.y, 22, 9, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
  }
  const BUFF_CHU = { z: 0, f: veBuffChu };

  // ---- đòn của thú cưng trúng thú hoang (mọi con trong vùng, kể cả đang hiền: bị trúng thì quay sang đuổi chủ như khi chủ đánh)
  const cungDs = [];
  function cungTrung(c, tl, loc) {
    const cs = chiSoCung(c.pt); let n = 0;
    luoiLay(c.x - 600, c.y - 600, c.x + 600, c.y + 600, cungDs);
    for (const e of cungDs.slice()) {
      if (!songDuoc(e) || e.boCuoc || (e.dong === 'ngam' && e.st === 'ra' && !e.landed) || !loc(e)) continue;
      const dm = Math.max(1, Math.round(cs.cong * cs.cong / (cs.cong + e.thu) * heChenhCapDanh(e.lv - c.pt.lv) * tl * rnd(0.9, 1.1)));
      n++; if (e.ngu) danhThuc(e);
      e.hp = Math.max(0, e.hp - dm); bay(e.x + 10, e.y - e.L.cao - 6, '-' + gon(dm), '#9fe07a');
      if (e.hp <= 0) { chet(e, G()); continue; }
      e.fl = NHAY_TRANG_S; e.hpT = THANH_MAU_S;
      if (c.kind === 'kn' && c.L.kn.taDay && e.st !== 'bao' && e.st !== 'ra') { const dx = e.x - c.x, dy = e.y - c.y, d = Math.hypot(dx, dy) || 1; e.dayX = dx / d * 420; e.dayY = dy / d * 420; e.dayT = 0.18; }
      biDanh(e);
    }
    return n;
  }
  let datCungCho = 0;
  function capNhatDatCung(dt, c) {               // đất lửa / độc / dung nham do thú cưng tạo ra: thú đứng trong chịu sát thương mỗi DAT_NHIP giây
    datCungCho -= dt; if (datCungCho > 0) return;
    const ds = DATS.filter(o => o.on && o.t >= 0 && o.ai === c);
    if (ds.length && cungTrung(c, DAT_HE, e => ds.some(o => { const dx = e.x - o.x, dy = (e.y - o.y) / 0.72; return dx * dx + dy * dy <= (o.R + PL_R * 0.5) * (o.R + PL_R * 0.5); }))) datCungCho = DAT_NHIP;
  }

  // ---- tạo / đi theo / đánh
  const cungDich = { x: 0, y: 0, act: '', face: 1 };      // "người" mà máy đòn của thú cưng nhắm tới = con thú hoang đang đánh
  let cungG = null;
  function cungVe0(c, g) {             // hiện lại cạnh chủ
    let x = g.pl.x - g.pl.face * CUNG_THEO, y = g.pl.y + 10;
    if (!trong(c.L, x, y)) { x = g.pl.x; y = g.pl.y; }
    c.x = x; c.y = y; c.st = 'dung'; c.kind = 'danh'; c.z.on = false; c.zH = 0; c.sx = c.sy = 1; c.dong = c.pha = null; c.tl = -1; c.stk = 0; c.al = 0;
  }
  function cungTao(t, g) {
    const goc = loaiCung(t), bac = goc.boss ? 'boss' : t.ta ? 'ta' : 'thuong', than = CUNG_CAO[bac], cao = CUNG_VUNG[bac], tl = cao / goc.cao;
    const L = Object.assign({}, goc, { cao, than, bay: goc.bay ? goc.bay * than / goc.cao : goc.bay });
    const c = spawn(t.id, g.pl.x, g.pl.y, g.pl.face, null, null, L), cs = chiSoCung(t);
    c.laCung = c.xanh = c.gian = true; c.pt = t; c.tl0 = tl; c.lv = t.lv; c.cong = cs.cong; c.thu = cs.thu; c.toc = cs.toc; c.hp = c.hpMax = cs.mau;
    c.ta = t.ta ? { h: 0, tl: !!t.tl } : null; c.trungRoi = new Set(); c.daBuff = false; c.hoiTa = TA_HOI_S;
    return c;
  }
  function veTenCung(c, ctx, L) {
    const bayCao = L.bay || 0, ten = 'Cấp ' + c.pt.lv + ' ' + c.pt.ten, ty = c.y - c.zH - L.than - bayCao - 3;
    ctx.save(); ctx.globalAlpha = c.al; ctx.textAlign = 'center'; ctx.textBaseline = 'bottom'; ctx.lineJoin = 'round'; ctx.font = 'bold 9px Tiny5, sans-serif'; ctx.lineWidth = 2.5; ctx.strokeStyle = '#14200c'; ctx.fillStyle = c.pt.tl ? TL_MAU_TEN : c.pt.ta ? '#ffd54a' : '#b8f09a';
    ctx.strokeText(ten, c.x, ty); ctx.fillText(ten, c.x, ty); ctx.restore();
  }
  const dangDon = c => c.st === 'bao' || c.st === 'ra' || c.st === 'ket';
  function capNhatCung(dt, g) {
    capNhatBuffCung(dt, g);
    const t = window.PET && window.PET.mang, p = g.pl;
    if (!t || !LOAI[t.id]) { cung = null; cungMuc = cungThu = null; return; }
    if (!cung || cung.pt !== t || cung.lv !== t.lv) { cung = cungTao(t, g); cungMuc = cungThu = null; cungVe0(cung, g); }
    const c = cung, L = c.L;
    if (!cungG) cungG = Object.create(g, { pl: { value: cungDich }, speed: { get: () => G().speed * CUNG_NHANH } });
    c.t += dt;
    if (c.al < 1) c.al = Math.min(1, c.al + dt / HIEN_S);
    if (c.hatN > 0) capNhatHat(c, dt);
    if (c.vetT > 0) c.vetT -= dt;
    c.cdD -= dt; c.cdK -= dt; if (c.tre > 0) c.tre -= dt; if (c.chamT > 0) c.chamT -= dt;
    if (c.tl >= 0) { c.tl += dt; if (c.tl > VFX_DAP_S) c.tl = -1; }
    if (Math.hypot(c.x - p.x, c.y - p.y) > CUNG_LAC) cungVe0(c, g);

    const hop = e => e && songDuoc(e) && !e.boCuoc && p.act !== 'death' && Math.hypot(e.x - p.x, e.y - p.y) <= CUNG_BO;
    if (!hop(cungMuc)) cungMuc = null;
    if (!hop(cungThu) || !cungThu.gian) cungThu = null;
    const b = cungMuc && tNow - cungMucT < CUNG_UU_TIEN_S ? cungMuc : cungThu || cungMuc;   // con chủ đang đánh > con đang đánh chủ > con chủ đánh trước đó
    if (b) { cungDich.x = b.x; cungDich.y = b.y; }
    if (c.cayT > 0 || c.bbN > 0) { if (c.cayT > 0) c.cayT -= dt; capNhatCay(c, L, dt, cungG); }
    capNhatDatCung(dt, c);

    // hỗ trợ: hồi máu chỉ dùng khi chủ tụt máu, tụt là dùng ngay (theo hồi chiêu); xả bông của Cừu
    const h = hoTroCua(L.kn), hoi = !!(h && (h.hoiMau || h.hoiMauGiay));
    if (hoi) {
      if (p.hp >= p.hpMax - 0.5) c.cdK = Math.max(c.cdK, 0.05);
      else if (c.cdK <= 0 && p.act !== 'death' && !(dangDon(c) && c.kind === 'kn')) batDau(c, 'kn', null, g);
    }
    if (c.xaT > 0 && (c.xaT -= dt) <= 0) { if (dangDon(c)) c.xaT = 0.3; else if (b) batDau(c, 'kn', L.kn.xa, cungG); else c.xaT = 0; }
    if (c.ta && L.loai === 'hotro' && (b || p.hp < p.hpMax) && (c.hoiTa -= dt) <= 0 && p.act !== 'death') {   // tinh anh hỗ trợ: mỗi 10 s hồi 10% máu (cho chủ)
      c.hoiTa = TA_HOI_S; const n = Math.min(p.hpMax - p.hp, Math.round(p.hpMax * TA_HOI_PCT)); if (n > 0) { p.hp += n; bay(p.x, p.y - 80, '+' + gon(n), '#6dff8a'); }
    }

    let m = 0;
    if (dangDon(c)) capNhatDon(c, L, dt, cungG);
    else if (b) { c.boCuoc = false; c.st = 'duoi'; m = duoi(c, L, dt, cungG); }
    else {
      const ben = c.x < p.x ? -1 : 1;            // giữ nguyên phía đang đứng, chủ quay mặt không chạy xuyên qua người
      let tx = p.x + ben * CUNG_THEO, ty = p.y + 10;
      if (!trong(L, tx, ty)) { tx = p.x - ben * CUNG_THEO; if (!trong(L, tx, ty)) { tx = p.x; ty = p.y + 10; } }
      const d = Math.hypot(c.x - tx, c.y - ty);
      if (d > 24) c.di = true; else if (d < 8) c.di = false;
      c.st = 'dung';
      if (c.di) {
        m = di(c, tx, ty, g.speed * (Math.hypot(c.x - p.x, c.y - p.y) > 120 ? 1.35 : 1.05), dt);
        if (m <= 0) { c.stk += dt; if (c.stk > 0.8) cungVe0(c, g); } else c.stk = 0;   // kẹt vật cản: hiện lại cạnh chủ
      }
    }
    if (c.kind === 'kn' && (c.st === 'ra' || c.st === 'ket')) { if (!c.daBuff && h && !(c.cur && c.cur.laXa)) { c.daBuff = true; buffChu(h, p); } }
    else if (c.st !== 'bao') c.daBuff = false;
    const nc = L.nChay || KHUNG_CHAY;
    c.fr = m > 0 ? (c.fr + m / (L.than * (L.buoc || BUOC))) % nc : 0;
  }

  // Thú cưng nở ra: cấp CỨNG, ngẫu nhiên trong khoảng cấp của loài ngoài map (boss = đúng cấp boss)
  function capNo(id) { const L = LOAI[id], cap = CS_CAP_LOAI[id] || CS_CAP[L.vung]; return L.boss ? cap[1] : cap[0] + Math.floor(Math.random() * (cap[1] - cap[0] + 1)); }

  window.THU = {
    capNo, knThu, chiSoCung, get cung() { return cung; }, get thuLinh() { return TLS; },
    CAP_LOAI: CS_CAP_LOAI,   // cấp từng loài thường (aptrung.js xếp yếu / thường / mạnh)
    tedanConBoss: vung => BOSSES.filter(b => b.L && b.L.vung === vung && !(b.st === 'an' && !b.cho && b.hoiT > tNow)).map(b => b.ted),   // id các tế đàn của vùng mà boss KHÔNG đang chờ hồi sinh (mũi tên nhiệm vụ)
    boDuoi() { for (const b of beasts.concat(BOSSES)) { try { if (b && b.gian) thoiGian(b); } catch (e) {} } },   // qua cổng dịch chuyển: thú đang đuổi bỏ cuộc (không theo qua)
    rung: RUNG, LOAI, beasts, spawn, update, dyn, nguoiDanh, nguoiGayVung, noMauXuLy, coChayMau, dauDs, lamCham, phanDon, choangThu, timThu, danhMot, hutVao, dayRa, huongDen, nhamLai, khoaMucTieu, doiMucTieu, get vatChon() { return mt.vat; }, coThuTrongTam, get mucTieu() { return mt.b; }, chanDung, napDaLua, daLuaRoi, daLuaNo, napDan, dan: DAN, napBoss, bosses: BOSSES, tinhAnh: TA,
  };
  // Đồng Cỏ 2b: tự nạp đàn khi chạy trong trình duyệt
  if (typeof fetch === 'function' && typeof location !== 'undefined') {
    fetch('assets/thu-game/dong-co/dan.json').then(r => r.json()).then(napDan).catch(e => console.warn('thu: không nạp được dan.json', e));
    fetch('assets/thu-game/rung-ram-luoi/dan.json').then(r => r.json()).then(napDan).catch(e => console.warn('thu: không nạp được dan.json (Rừng Rậm)', e));   // Rừng Rậm 2b: 12 đàn
    fetch('assets/thu-game/dam-lay-luoi/dan.json').then(r => r.json()).then(napDan).catch(e => console.warn('thu: không nạp được dan.json (Đầm Lầy)', e));    // Đầm Lầy 2b: 15 đàn
    fetch('assets/thu-game/sa-mac-luoi/dan.json').then(r => r.json()).then(napDan).catch(e => console.warn('thu: không nạp được dan.json (Sa Mạc)', e));         // Sa Mạc 2
    fetch('assets/thu-game/nui-tuyet-luoi/dan.json').then(r => r.json()).then(napDan).catch(e => console.warn('thu: không nạp được dan.json (Núi Tuyết)', e));   // Núi Tuyết 2b: 21 đàn
    fetch('assets/thu-game/nui-lua-luoi/dan.json').then(r => r.json()).then(napDan).catch(e => console.warn('thu: không nạp được dan.json (Núi Lửa)', e));   // Núi Lửa 2b: 24 đàn
    napBoss();      // Rừng Rậm + Đầm Lầy 2b: 8 boss ẩn ở 8 tế đàn
  }   // phím B = nút Gọi thú
})();
