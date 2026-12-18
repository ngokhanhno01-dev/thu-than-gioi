# VIỆC ĐANG LÀM: NHIỆM VỤ TRƯỞNG LÀNG (chia bước nhỏ)

Cốt truyện + 12 nhiệm vụ theo NPC: `THIET-KE-NHIEM-VU.md` (40 dòng). File này là thứ tự làm.

## Cách làm để đỡ tốn quota
- Mỗi phiên làm ĐÚNG 1 bước, người dùng thử trong game rồi mới sang bước sau.
- Đầu phiên chỉ đọc file này. Tìm chỗ sửa bằng `grep -n` theo tên ở cột "Móc vào", đọc tối đa ~80 dòng quanh đó.
- Xong bước: đánh dấu [x], ghi 1-2 dòng vào "Ghi chú", `node --check`, 1 commit, push.

## Điểm móc đã dò (17/12/2026, khỏi dò lại)
| Việc | Chỗ |
|---|---|
| Nạp script | `index.html`; thêm `nhiemvu.js` trước `game.js` |
| Bấm NPC, quà khởi đầu | `game.js`: `tuongTac`, `tangDoKhoiDau`, `daTangDo` |
| NPC (Trưởng làng) | `game.js`: `{ name: 'Trưởng làng'`, `window.QT_NPC` |
| Chữ nổi | `game.js`: `chuNoi` |
| Hình nộm | `game.js`: `NOM`; `thu.js`: `nomDs()` (2 chỗ trúng đòn) |
| Nhận KN | `game.js`: `nhanKinhNghiem` |
| Nhặt / chặt | `nhat.js`: chỗ gọi `TB.vat` |
| Chế đồ | `ren.js`: chỗ gọi `TB.trangBi(m, 'Chế ')` |

## Các bước
### Đợt A - khung (chưa có nội dung dài)
- [x] A0. Người dùng duyệt chương 1 (xem "Cần chốt").
- [x] A1. `nhiemvu.js`: dữ liệu + trạng thái + API `NHIEMVU.bao(sk, ten, so)`, `NHIEMVU.gioiThieu(ten)`, `NHIEMVU.chuaGap()`. Nạp trước `game.js`. ĐÃ CÓ nhiệm vụ 0 "Làm quen làng Booga" (14 NPC, xem Ghi chú). Nhiệm vụ 1 (hình nộm) CHƯA thêm dữ liệu, làm ở B1.
- [x] A2. Khung nhỏ ghi việc đang làm (`NHIEMVU.ve` trong `nhiemvu.js`, gọi ở `game.js` ngay trước `TB.ve`): bảng tối bo góc, tên nhiệm vụ + tiến độ + thanh xanh, góc trái, ngay trên khung thông báo nhặt (y = 33% chiều cao - 52). Chưa chơi thử, vị trí có thể đè thanh khác: chỉnh `x, y` trong `ve`.
- [x] A3. Khung thoại Trưởng làng: tối đa 2 câu, chạm để qua. (xem Ghi chú, chưa chơi thử)
- [x] A4. Mũi tên chỉ đường tới NPC / mục tiêu. (xem Ghi chú, chưa chơi thử)

### Đợt B - chương 1, mỗi nhiệm vụ 1 bước
- [x] B1. NV1 Trưởng làng (chuyển quà công cụ vào đây, hình nộm). (xem Ghi chú, chưa chơi thử)
- [x] B2. NV2 Thợ may: Dây thừng. (xem Ghi chú, chưa chơi thử)
- [x] B3. NV3 Thợ rèn: Gỗ + Slime, bù Gel slime. (xem Ghi chú, chưa chơi thử)
- [x] B4. NV4 Thợ rèn: tặng 50 Sò, chế + mặc 1 vũ khí TỰ CHỌN (không ép Kiếm gỗ). (xem Ghi chú, chưa chơi thử)
- [x] B5. Chơi lại từ đầu NV1 đến NV4, sửa chỗ khó hiểu. (người dùng duyệt 17/12)

### Đợt C - chương 2 "Sống sót" (chia bước 17/12, mỗi nhiệm vụ 1 bước, làm đủ mũi tên + thưởng + trường hợp túi đầy rồi mới đánh dấu xong)
- [ ] C0. Dò trước, ghi vào Ghi chú: công thức áo Lá (Thợ may), món nấu được ở Đồng Cỏ (Đầu bếp), nước uống, thuốc bậc đầu (Dược sư), nguyên liệu kiếm được ở Đồng Cỏ; cấp người chơi lúc tới đây.
- [ ] C1. NV5 Thợ may: may và mặc áo Lá (hook may: `ren.js`; mặc: `trangbi.js`; tặng nguyên liệu bù như NV4).
- [ ] C2. NV6 Đầu bếp: nấu 1 món, ăn, uống nước (cần hook nấu, ăn, uống).
- [ ] C3. NV7 Dược sư: chế 1 bình thuốc và dùng (hook chế thuốc, dùng thuốc).
- [ ] C4. NV8 Kho: cất 1 món vào Kho, tặng Vỏ Sò (hook cất Kho).
- [ ] C5. Người dùng chơi thử NV5 đến NV8 rồi duyệt chương 2.
### Đợt D - chương 3 "Bạn đồng hành" (NV9 ấp trứng + thú đi săn, NV10 gacha thường + cưỡi thử, NV11 nâng 1 nhánh). Chia bước khi chương 2 được duyệt.
### Đợt E - chương 4 "Ra khỏi Đồng Cỏ" (NV12 Trưởng làng: tinh anh, boss, qua cổng Rừng Rậm). Chia bước khi chương 3 được duyệt.

## Cần chốt
1. Thứ tự NPC và quà trong `THIET-KE-NHIEM-VU.md` mục 3.
2. Game chưa có lưu: tải lại là về NV1. Tạm chấp nhận, hay làm lưu trước?

## Ghi chú
- Công thức Kiếm gỗ (`congthuc.js`): 8 Gỗ, 2 Dây thừng, 2 Gel slime, 50 Vỏ Sò. Dây thừng = 3 Cỏ sợi (Thợ may).
- Gacha vòng thường = 30 Amber (`thucuoi.js` `VONG`). Nút thử "+1000 Amber" ở màn gacha: đã xóa 17/12.
- 17/12 A1 + nhiệm vụ 0 "Làm quen làng Booga": nhiệm vụ đầu chuỗi, giới thiệu đủ 14 NPC quảng trường (Trưởng làng, Ly Ly, Thương nhân, Thợ rèn, Thợ may, Thợ khai thác, Đầu bếp, Dược sư, Thợ săn, Thu thập, Ngư phủ, Chủ trại thú cưỡi, Người nuôi thú cưng, Kho). Cách chạy: LẦN ĐẦU bấm mỗi NPC chỉ hiện 1 câu giới thiệu + "n/14" (chưa mở màn chức năng); bấm lần sau mới mở như cũ. Trưởng làng lần đầu vẫn tặng bộ công cụ. Móc ở `game.js` `tuongTac` (khối `NV.gioiThieu`). Câu giới thiệu của Dược sư, Thu thập, Ngư phủ, Thương nhân là nháp (chưa rõ chức năng chính), cần người dùng sửa. Quà: 30 Vỏ Sò (`thuong.voso`, tự trao khi xong). Đã sửa câu Dược sư / Ngư phủ / Thương nhân theo người dùng; Thợ khai thác = nâng khả năng thu thập của Rìu, Cúp, Liềm (đã có). Thu thập = CHƯA CÓ chức năng, sau này ép Totem / Rune cho vũ khí, giáp, thú cưỡi, thú cưng (người dùng chốt 17/12). Đã chạy `node --check` + thử logic bằng node, chưa chơi trong game.
- 17/12 A3: khung thoại trong `nhiemvu.js` (`NHIEMVU.noi(ten, cau)` mở khung, `NHIEMVU.them(ten, cau)` nối thêm trang, `NHIEMVU.down(p)` nhận cú chạm; vẽ ở `ve`, đầu màn hình y = 10% chiều cao, giữa, rộng tối đa 560). Mỗi trang tối đa 2 dòng chữ; chạm trong khung để qua trang, hết trang thì đóng. Móc ở `game.js`: `tuongTac` (Trưởng làng), `tangDoKhoiDau` (trang 2 'Tặng con bộ công cụ gỗ!'), đầu `pointerdown`. Câu 'Chào con! Cần gì cứ tới tìm ta.' (Trưởng làng gặp lại) là NHÁP, cần người dùng sửa. NPC khác vẫn dùng chữ nổi cũ. SỬA LỖI: `nhiemvu.js` trước đó ghi đè `window.NV` của `nhanvat.js` (Rig, CFG) làm hỏng nhân vật; đã đổi tên module nhiệm vụ thành `window.NHIEMVU` (A1/A2 ở trên đọc `NV.` nay là `NHIEMVU.`).
- 17/12 A4: mũi tên chỉ đường. `nhiemvu.js`: `NHIEMVU.dichDs()` (tên NPC đích của các mục chưa xong; mục có trường `den` thì tới `den`, mục kiểu 'npc' thì tới chính NPC; nhiệm vụ B sau này đặt `den` cho mục) và `NHIEMVU.muiTen(...)` (vẽ). `game.js`: `veMuiTenNV()` (ngay trước `hud`) chọn NPC đích GẦN NHẤT rồi gọi vẽ. NPC trong màn hình: mũi tên vàng nhún trên đầu + tên NPC; ngoài màn hình: mũi tên vàng quanh người chơi (bán kính 78 px) chỉ hướng; đứng sát (< `NPC_TAM`) thì ẩn. Ẩn khi mở bản đồ lớn / chết. Mục tiêu không phải NPC (hạ 5 Slime, chặt Gỗ...) CHƯA có mũi tên, vì chưa có dữ liệu vị trí: làm ở đợt B nếu cần.
- 17/12 SỬA A3 theo người dùng: (1) MỌI NPC nói qua khung thoại (`NHIEMVU.noi(ten, cau, ghi)`, `ghi` = dòng nhỏ xanh ở trang cuối, dùng cho tiến độ 'Làm quen n/14'); chữ nổi cũ bỏ ở `tuongTac`. Khung cao theo số dòng (không cắt chữ). (2) Quà Trưởng làng thành 3 trang hướng dẫn: tặng Rìu/Cúp/Liềm; công cụ phải MẶC (màn Trang bị > chạm ô > Mặc); công dụng (Rìu chặt cây lấy Gỗ, Cúp đào mỏ lấy quặng, Liềm nhặt cỏ, lá, quả, hoa; nút Chặt/Đào/Nhặt hiện khi lại gần). LƯU Ý: ô công cụ trong màn Trang bị đang ghi 'Cúp' (trangbi.js) còn thông báo ở nhat.js ghi 'Cúp'; lời thoại dùng 'Cúp', nên thống nhất một tên (chưa đổi).
- 17/12 ĐỔI TÊN: người dùng chốt gọi công cụ đào là 'Cúp' (không dùng 'Cuốc'). Đã đổi ở game.js, nhat.js, nhiemvu.js, ren.js, vatpham.js và các tài liệu .md (id nội bộ vẫn là `cup`). Ghi chú cũ ở trên có chữ 'Cuốc' nay đọc là 'Cúp'.
- 17/12 B1: NV1 'hinhnom' (Luyện tay với hình nộm) trong `nhiemvu.js`: 3 mục sk 'nom': Đánh 5 (mỗi lần trúng hình nộm, kể cả kỹ năng; báo từ `thu.js` `nomTrung`), Lăn 1 (`game.js` `startAct('roll')`), Đỡ 1 (lúc vào `pl.act = 'guard'`). Hình nộm đứng yên nên Lăn / Đỡ chỉ cần bấm 1 lần, không cần trúng nộm. Mục Đánh có `den: 'Hình nộm'` nên mũi tên chỉ hình nộm gần nhất (ẩn khi < 150 px). Xong NV0: Trưởng làng dặn việc (2 trang) xếp hàng sau lời NPC cuối (`NHIEMVU.xepTrang`, `noi(..., true)` giữ trang đã xếp). Xong NV1: thưởng = tặng Rìu/Cúp/Liềm gỗ (`thuong.congCu`) + 3 trang hướng dẫn trang bị. ĐÃ XÓA quà cũ khi gặp Trưởng làng (`tangDoKhoiDau`, `daTangDo`), nên người chơi KHÔNG có công cụ cho tới khi xong NV1. Thưởng 30 Vỏ Sò vẫn ở NV0. Chưa có thưởng KN cho NV1.
- 17/12 B2: NV2 'daythung' (Xe dây thừng) trong `nhiemvu.js`: 3 mục: Gặp Thợ may (sk 'gap', có `loi` 2 trang; API mới `NHIEMVU.gap(ten)`, gọi ở `game.js` `tuongTac` trước khi mở màn NPC), Cắt 6 Cỏ sợi (sk 'nhat', báo từ `nhat.js` 2 chỗ nhặt; kể cả nhặt tay), Xe 2 Dây thừng (sk 'che', báo từ `chetao.js` `nhan` / `lay` lúc LẤY ĐỒ ở Khung Dệt, vì Dây thừng làm ở trạm Khung Dệt chứ không ở NPC). Thưởng: `thuong.kn = 0.3` = 30% KN cần lên cấp hiện tại, qua hàm mới `window.nhanKNNhiemVu(tiLe)` ở `game.js` (không cộng Thông thạo). NV1 xong thêm trang 4 Trưởng làng dặn tới gặp Thợ may. Cỏ sợi nhặt TRƯỚC khi gặp Thợ may vẫn được tính. Mũi tên chỉ tới Thợ may ở mục 1; mục 2 và 3 CHƯA có mũi tên tới đồng cỏ / Khung Dệt. Làm xong NV2 thì chưa có NV3 (làm ở B3), khung nhiệm vụ tự ẩn.
- 17/12 B2 HOÀN THIỆN: (1) Mũi tên đủ mọi bước NV2. `den` mới: 'Khung Dệt' (trạm Thợ may trong `TRAM_CHE`) và 'vat:<tên>' (vật nhặt / cây / mỏ cho ra vật đó, tra qua `NHAT.ds()`, bỏ vật đã ẩn; dùng lại được cho Gỗ, Slime...). `NHIEMVU.dichDs()` giờ chỉ trả mục chưa xong ĐẦU TIÊN có `den` (làm lần lượt) + mọi NPC của mục 'npc'. `veMuiTenNV` ở `game.js` đổi `den` ra toạ độ. (2) Túi trang bị đầy lúc nhận Rìu/Cúp/Liềm: công cụ chưa nhận được ghi nợ, Trưởng làng báo trong khung thoại, bấm lại Trưởng làng khi có chỗ thì nhận nốt (`NHIEMVU.traCongCu`).
- 17/12 B3: NV3 'gosime' (Nguyên liệu kiếm gỗ) trong `nhiemvu.js`: Gặp Thợ rèn (2 trang dặn) -> Chặt 8 Gỗ (sk 'nhat' ten 'Gỗ', cây ra 3 Gỗ / cây, cần mặc Rìu; Cành khô KHÔNG tính) -> Hạ 5 Slime (sk 'giet' ten 'slime' = id loài; báo từ `thu.js` `chet`, kể cả tinh anh Slime). Mũi tên: Thợ rèn, rồi cây gần nhất ('vat:Gỗ'), rồi Slime gần nhất còn sống (`den: 'thu:<id>'`, tra qua `THU.beasts`, `game.js` `veMuiTenNV`). Thưởng `thuong.bu = { 'Gel slime': 2 }`: xong thì đếm Gel slime trong Balo, thiếu bao nhiêu bù bấy nhiêu (Slime vốn rơi 1-3 Gel slime / con nhưng phải nhặt). NV2 xong có thêm lời dặn sang Thợ rèn (`loiXong`, dùng chung cho mọi nhiệm vụ). Quà chưa giao được vì túi đầy gom chung thành 'nợ' (`NHIEMVU.traNo(tênNPC)`, `game.js` `tuongTac` gọi cho mọi NPC), thay cho `traCongCu` cũ. Xong NV3 thì chưa có NV4 (B4), khung nhiệm vụ tự ẩn. Chưa kiểm: cây Đồng Cỏ có `Gỗ` đủ gần quảng trường chưa (chỉ dò bằng code, chưa chơi).
- 17/12 B4: NV4 'kiemgo' (Kiếm gỗ đầu tiên) trong `nhiemvu.js`: Gặp Thợ rèn (mục có `qua`: tặng 50 Vỏ Sò + BÙ cho đủ 8 Gỗ, 2 Dây thừng, 2 Gel slime nếu người chơi thiếu hoặc đã dùng, khỏi kẹt; 2 trang dặn cách chế và mặc) -> Chế Kiếm gỗ (sk 'chebi' ten 'kiem1' = vũ khí + bậc, báo từ `ren.js` `che`) -> Mặc Kiếm gỗ (sk 'mac' ten 'kiem1', báo từ `trangbi.js` `mac`). Mũi tên: Thợ rèn ở mục 1 và 2; mục 3 là thao tác trong màn Trang bị nên không có mũi tên, chỉ có chữ trên khung việc. Thưởng 30% KN + lời Thợ rèn. Gỡ rối: logic thưởng gom vào hàm `phat(th, npc)` (dùng cho thưởng xong nhiệm vụ lẫn `qua` khi gặp); `coVat` đếm qua `CHETAO.dem` nên Cành khô / Cành băng tính là Gỗ. Làm xong NV4 là hết chương 1 (khung việc ẩn). Còn lại: A0 (người dùng duyệt chương 1) và B5 (người dùng chơi từ đầu NV1 tới NV4, báo chỗ khó hiểu).
- 17/12 SỬA B4 theo người dùng: KHÔNG ép Kiếm gỗ, người chơi tự chọn 1 trong 8 vũ khí bậc Gỗ (kiếm, đao, rìu chiến, búa, thương, cung, nỏ, boomerang). NV4 đổi tên 'Vũ khí đầu tiên' (id 'vukhi'): mục 2 sk 'chebi' ten 'vukhi' (`ren.js` báo khi chế bất kỳ vũ khí), mục 3 sk 'mac' ten 'vukhi' (`trangbi.js` báo khi mặc bất kỳ vũ khí). Vì mỗi vũ khí cần nguyên liệu khác nhau (Kiếm: Gel slime; Đao: Lông len; Búa: Đá...), lúc gặp Thợ rèn game BÙ cho đủ mức CAO NHẤT mỗi thứ qua 8 công thức bậc 1: Gỗ 10, Dây thừng 4, Đá 3, Gel slime 2, Lông len 2 (+ 50 Vỏ Sò, mọi vũ khí bậc Gỗ đều 50); đã thử bằng `congthuc.js`: cả 8 món đều chế được. Lời thoại và tên NV3 cũng đổi từ 'kiếm gỗ' sang 'vũ khí'. Chưa mô tả đặc điểm từng vũ khí trong lời thoại (để người chơi tự xem ở màn Rèn).
- 17/12 SỬA theo người dùng (2 việc): (1) BỎ NGỰA lúc vào game: `game.js` `pl.thuCuoi: null` (trước là 'ngua-thuong') và `thucuoi.js` `co = []` (trước có sẵn Ngựa thường). Ngựa thường vẫn nằm trong vòng quay gacha. Màn Trại Thú Cưỡi khi chưa có thú hiện 'Chưa có thú cưỡi nào', nút Chọn cưỡi không làm gì; nút Cưỡi ngoài màn hình báo 'Chưa có Thú Cưỡi được trang bị' (có sẵn). (2) HƯỚNG DẪN TRANG BỊ chỉ rõ: thao tác thật là chạm ô -> bấm Thay -> chạm món trong lưới -> bấm Mặc (lời thoại cũ ghi sai là 'chạm ô rồi bấm Mặc', đã sửa). `NHIEMVU.goiYTrangBi()` trả { slots, nhan } khi (a) vừa nhận công cụ mà Rìu / Cúp / Liềm trong túi chưa mặc, (b) NV4 'vukhi' đã chế mà chưa mặc vũ khí. Khi đó: ngoài màn hình, icon Trang bị ở thanh dưới có vòng sáng nhấp nháy + mũi tên + chữ (`NHIEMVU.chiIcon`, `game.js` `veChiIconTB`); trong màn Trang bị (`trangbi.js` `ve`, cuối hàm) có dòng 'Bước n/4' ở giữa phía trên và vòng sáng chỉ đúng ô / nút / món: B1 chạm ô, B2 Thay, B3 chạm món, B4 Mặc; chọn nhầm ô thì chỉ nút ✕ để quay lại. Lời thoại Trưởng làng và Thợ rèn đổi thành 'bấm icon Trang bị đang sáng ở thanh dưới, làm theo chỉ dẫn'. Hướng dẫn tự tắt khi đã mặc xong.
- 17/12 SỬA LỖI người dùng báo (màn NPC đè lên khung thoại): nguyên nhân là lúc làm B1 mình lỡ xóa `return` sau lời giới thiệu NPC trong `game.js` `tuongTac`, nên bấm NPC LẦN ĐẦU thì màn chức năng (Rèn, Kho, Thú cưng...) mở ngay sau lời giới thiệu. Đã thêm lại `return`. Thêm nữa: khung thoại (`NHIEMVU.veThoai`) vẽ CUỐI CÙNG trong `hud` (sau `REN.ve`), nên bấm NPC lần 2 khi khung còn mở thì màn chức năng cũng không che khung thoại (cú chạm vẫn ưu tiên khung thoại ở đầu `pointerdown`). Khung việc nhỏ (`NHIEMVU.ve`) vẫn vẽ DƯỚI các màn và bị màn che khi màn mở.
