# THÊM THÚ VÀO GAME (nhánh `the-gioi-mo`) - kế hoạch từng bước, lập 07/12/2026

File này chia việc thêm thú thành các bước nhỏ để người dùng duyệt trong game từng bước một.
Thiết kế thú (chỉ số, kỹ năng, quy tắc rải đàn) ở **`THIET_KE_THU.md`**. Map ở `THIET_KE_MAP.md`. Trạng thái chung ở `BAN_GIAO.md`.

## 🧭 THỨ TỰ LÀM (chốt 10/12/2026, làm ĐÚNG thứ tự, mỗi bước một phiên, người dùng duyệt xong mới sang bước kế)
**Trạng thái 10/12/2026: B0.1 -> B0.6 và Đồng Cỏ 1a, 1b ĐÃ XONG. Đang đến Đồng Cỏ 2a.** (B0.4b đã bỏ kéo đàn.) Các ý thiết kế mới trong ngày (khu nhà chung, rào cản vô hình, về nhà bất tử) CHƯA CODE, dồn hết vào bước 7.
1. **Duyệt B0.4b** trong game (người dùng chơi thử, báo chỗ cần chỉnh). ✅ XONG
2. **B0.4c** - đòn có chuyển động (Slime nhảy đập, Nai lao theo dải) + sprite theo pha. **ĐÃ LÀM 10/12/2026.** ✅ XONG
3. **B0.5** - người đánh thú, trừ máu (thêm: thú đang về nhà thì không nhận sát thương). **ĐÃ LÀM 10/12/2026.** ✅ XONG
4. **B0.6** - chết, hồi sinh, hiệu năng. **Hết B0 mới sang Đồng Cỏ.** **ĐÃ LÀM 10/12/2026.** ✅ XONG
5. **Đồng Cỏ bước 1** - khai báo thú, người dùng duyệt. ✅ XONG
6. **Đồng Cỏ bước 2a** - tool tính vị trí vòng nhà từng đàn ra JSON, kiểm bằng Node (chưa đụng game). ✅ XONG
7. **Đồng Cỏ bước 2b** - nạp đàn vào game: vòng nhà chung hình tròn, đuổi tới ranh thì chạy một mạch về tâm (bất tử, hồi đầy máu), rào cản vô hình giữa thú, test FPS. ⬅️ TIẾP THEO
8. Rừng Rậm -> Đầm Lầy -> Sa Mạc -> Núi Tuyết -> Núi Lửa, mỗi vùng 2 bước như Đồng Cỏ (kèm 4 boss từ Rừng Rậm).
Chi tiết từng bước nằm ở các mục bên dưới; trạng thái hiện tại ở bảng mục 6 cuối file.

## 📣 CÁCH GIAO VIỆC CHO PHIÊN SAU (người dùng chốt 10/12/2026)
Người dùng chỉ cần nói: **vùng nào + bước nào** (kèm ảnh nếu có), ví dụ "Rừng Rậm, bước 1" hoặc "Núi Tuyết, bước 2a". Claude phiên đó tự biết làm gì theo file này, KHÔNG cần người dùng giải thích lại.
**Claude phiên đó PHẢI:**
1. Kết nối repo, nhánh `the-gioi-mo`, đọc file này (mục THỨ TỰ LÀM, ĐỌC TRƯỚC KHI LÀM, B0+, KHUÔN CHUNG CỦA MỖI VÙNG, phần vùng được giao, bảng mục 6).
2. **Kiểm điều kiện:** B0.1 -> B0.6 trong bảng mục 6 phải xong (và vùng trước đã xong, theo thứ tự vùng). Chưa xong thì báo người dùng, không tự nhảy bước.
3. **Hiểu "bước" theo khuôn chung:** mỗi vùng có 4 bước nhỏ, đúng thứ tự **1a (ảnh) -> 1b (khai báo thú + duyệt) -> 2a (tính vị trí đàn ra JSON) -> 2b (nạp đàn vào game + boss)**. Người dùng nói "bước 1" nghĩa là bắt đầu từ 1a; nói "bước 2" nghĩa là bắt đầu từ 2a. Vùng đông loài thì 1b chia 2 lượt (mỗi lượt <= 4 loài).
4. **Chỉ làm đúng MỘT bước nhỏ rồi dừng** (đẩy GitHub trước, test sau, cập nhật bảng mục 6). Không gộp, không làm trước bước kế.
5. **Ảnh:** ảnh gốc của vùng nằm sẵn ở `assets/thu-vung/<vùng>/` (Rừng Rậm: 4 loài + 4 boss; bỏ qua file rác `Hh` nếu có). Người dùng gửi ảnh mới trong chat thì lưu vào đúng thư mục đó. Khai báo nhóm trong `GROUPS` của `tools/xu_ly_thu.py` rồi chạy tool như Đồng Cỏ.
6. **Cuối câu trả lời PHẢI có 1 dòng "BƯỚC TIẾP THEO"** nói rõ bước nhỏ kế là gì và người dùng cần nói gì để làm tiếp. Mẫu: `BƯỚC TIẾP THEO: 1b - khai báo + test 4 loài Rừng Rậm (lượt 1: 2 loài đầu). Bạn duyệt 1a rồi nói "Rừng Rậm, bước 1b".` Làm xong cả vùng (2b) thì ghi `BƯỚC TIẾP THEO: vùng <tên vùng kế>, bước 1a (cần ảnh ở assets/thu-vung/<vùng>/)`.
7. Mọi thú mới phải theo mục B0+ (tính cách dữ/hiền, đòn có chuyển động, sprite theo pha, tối ưu sprite sheet); các ý đã chốt (khu nhà chung hình tròn, rào cản vô hình, về nhà bất tử, không kéo đàn) làm ở 2b, không hỏi lại.
8. Token đẩy file do người dùng gửi trong chat của phiên đó, hết phiên người dùng thu hồi. Không ghi token vào repo.

## ⚠️ ĐỌC TRƯỚC KHI LÀM
1. Đọc `CLAUDE.md` + `BAN_GIAO.md` (mục "CÁCH ĐẨY FILE LÊN GITHUB": dùng `git` trong bash với token người dùng gửi trong chat, KHÔNG đẩy từng file bằng công cụ GitHub MCP). Chưa có token thì xin người dùng.
2. **Quy trình mỗi bước:** ĐẨY LÊN TRƯỚC, TEST SAU (Playwright `index.html?dbg` + `node tools/kiem_thu_node.js`), rồi CẬP NHẬT bảng trạng thái ở cuối file này (đã làm / chưa test / chưa làm), rồi mới báo người dùng. **Người dùng duyệt trong game xong mới sang bước kế.** Không gộp nhiều bước.
3. Người dùng làm trên điện thoại, hay hết quota: trả lời tiếng Việt, ngắn gọn, làm đúng yêu cầu, không tự đổi hướng.
4. Ảnh gốc (`assets/thu-vung/<vùng>/`) GIỮ NGUYÊN, game không tải thẳng (nặng ~2-3 MB mỗi ảnh). Dùng tool xử lý ra ảnh nhẹ (mục 2).
5. **Đọc mục "B0+. LUẬT HÀNH VI + ĐÒN CÓ CHUYỂN ĐỘNG" (người dùng chốt 10/12/2026)**: áp dụng cho MỌI thú sau này, nhất là phần tối ưu sprite sheet (thú sinh động, không gập khuôn, người chơi thấy mình thao tác tay).

## 0. HẰNG SỐ TEST CHUNG (đặt ở đầu file code thú, chỉnh 1 chỗ)
Người dùng muốn **toàn bộ thú đều 50 HP và 0 sát thương** để test VFX và test giết thú.
| Hằng số | Giá trị | Ý nghĩa |
|---|---|---|
| `THU_HP_TEST` | 50 | máu mọi thú thường + boss |
| `THU_DAME_TEST` | 0 | thú đánh/tung skill chỉ phát animation + VFX, KHÔNG trừ máu người chơi |
| `NGUOI_DAME_TEST` | 10 | mỗi đòn của người chơi trừ 10 máu thú => 5 đòn giết 1 con |
| `THU_HOI_SINH_S` | 20 | thú chết sau 20 giây hồi sinh ở chỗ cũ để test lặp lại |
| `BOSS_HOI_SINH_S` | 30 | boss hồi sinh ở tế đàn |
| `HIT_R` | 70 | bán kính vùng đánh hình quạt của người chơi (px thế giới) |
| `THU_BAO_HIEU_S` | thường 0,6 / kỹ năng 0,9 / boss đánh 1,0 / boss kỹ năng 1,4 | thời gian vùng đỏ cảnh báo trước đòn (giây). Người dùng đồng ý 09/12/2026, chơi trên điện thoại cần thời gian kéo joystick ra khỏi vùng |
Các số trên NGƯỜI DÙNG ĐÃ CHỐT (09/12/2026), không hỏi lại. Gom hết vào 1 khối hằng số ở đầu `thu.js` để chỉnh 1 chỗ.

**Cơ chế VÙNG ĐỎ CẢNH BÁO (như Soul Knight, người dùng đã duyệt):** trước MỖI đòn (đánh thường lẫn kỹ năng, quái thường lẫn boss) thú vào trạng thái "báo hiệu": đứng khựng, quay về phía người, vẽ vùng đỏ trên mặt đất, đậm dần suốt thời gian báo hiệu, hết giờ mới ra đòn.
- Hình vùng đỏ: đánh thường tầm gần = hình quạt phía trước thú; kỹ năng quanh thân = vòng tròn quanh thú; kỹ năng tầm xa = dải thẳng hoặc vòng tròn tại điểm người đứng lúc BẮT ĐẦU báo; boss = vùng lớn hơn.
- **Vùng đỏ KHÓA vị trí lúc bắt đầu báo hiệu** (người chạy ra khỏi vùng thì né được, không đuổi theo người).
- **Thứ tự:** (1) Lúc BÁO HIỆU: vùng đỏ hiện và đậm dần, người chơi KHÔNG bị gì dù đứng trong hay ngoài vùng. (2) Chỉ đến khoảnh khắc thú RA ĐÒN mới kiểm tra vị trí người: đã chạy ra khỏi vùng thì né được, không có gì xảy ra; còn đứng trong vùng thì mới nháy đỏ nhẹ + `console.log('trúng')`.
- Chưa trừ máu (`THU_DAME_TEST = 0`): nháy đỏ + log chỉ để kiểm vùng đánh có chính xác không. Sau này bật sát thương thật chỉ cần đổi `THU_DAME_TEST`.
- Vẽ nhẹ: chỉ vẽ vùng đỏ của thú đang trong màn hình, vẽ trực tiếp bằng canvas (không tạo đối tượng mới mỗi khung).

## CÁCH LÀM ĐỂ KHÔNG HẾT QUOTA GIỮA CHỪNG
Các phiên trước chỉ làm được bước 0 rồi hết quota (và chưa đẩy được gì lên repo). Quy tắc mới:
1. **Mỗi phiên chỉ làm ĐÚNG 1 bước nhỏ** trong bảng ở mục 6 (B0.1 -> B0.6 rồi mới tới vùng). Làm xong bước nào là ĐẨY LÊN + cập nhật bảng ngay, rồi dừng để người dùng duyệt.
2. Không đọc lại cả `game.js` (3500+ dòng) mỗi phiên: dùng Grep tìm đúng chỗ cần (`render()`, `blocked()`, `dyn`, đòn Đánh, `pl`). Không đọc lại các ghi chú thú cưỡi.
3. Thấy quota sắp hết: dừng làm dở, commit phần đã chạy được, ghi vào bảng mục 6 chính xác "làm tới đâu, còn gì" để phiên sau tiếp.
4. Mỗi bước nhỏ phải tự chạy được và không phá game (không có thú thì game chạy như cũ).
**Kỹ năng thật (làm chậm, đẩy lùi, đóng băng, hồi máu, khiên...) CHƯA làm.** Thú chỉ phát hàng "Dùng kỹ năng" + hàng VFX kỹ năng cho đúng hình ảnh.

## 1. KHO ẢNH (đã đẩy lên `the-gioi-mo`)
Cấu trúc sheet: nghiêng 3/4, mặt sang phải, 6 cột, nền xám `#808080` (hơi loang). Chi tiết ở `THIET_KE_THU.md` mục "QUY ƯỚC CẤU TRÚC SPRITE SHEET".
- Thú vùng thường (`_4x6`): hàng 1 chạy, hàng 2 đánh thường, hàng 3 dùng kỹ năng, hàng 4 VFX kỹ năng.
- Boss (`_5x6`): hàng 1 chạy, hàng 2 đánh 1, hàng 3 đánh 2, hàng 4 dùng kỹ năng, hàng 5 VFX kỹ năng.

**Thú cưỡi:** Ngựa thường kiểu mới (mục 3).

**Thú vùng** (`assets/thu-vung/<vùng>/`, theo thứ tự trong `THIET_KE_THU.md`):
| Vùng | Thú thường | Boss (theo thứ tự id tế đàn nhỏ -> lớn) |
|---|---|---|
| `dong-co` (3) | `naisungxanh`, `cuubong`, `slime` | không có |
| `rung-ram` (4+4) | `heorung`, `raptor`, `baoden`, `soixam` | `boss-gaucodai`, `boss-horankiem`, `boss-mangxa`, `boss-tinhlinhcothu` |
| `dam-lay` (5+4) | `cockhonglo`, `ruada`, `slimedoc`, `chuongchuong`, `hoaanthit` | `boss-casau`, `boss-retdoc`, `boss-vuanam`, `boss-hydra` |
| `sa-mac` (6+4) | `lacda`, `thanlan`, `dadieu`, `bocap`, `slimecat`, `ranhomang` | `boss-giuncat`, `boss-nhansu`, `boss-bohung`, `boss-daibang` |
| `nui-tuyet` (7+4) | `soituyet`, `voimamut`, `tuanloc`, `slimephale`, `cutuyet`, `caotuyet`, `tinhlinhtuyet` | `boss-rongbang`, `boss-gautuyet`, `boss-yeti`, `boss-phuonghoang` |
| `nui-lua` (8+4) | `chienma`, `khunglongbasung`, `tegiac`, `thanglanbay`, `slimedungnham`, `kynhong`, `chosan`, `doilua` | `boss-hoalong`, `boss-golem`, `boss-trex`, `boss-tinhlinhhoaphuong` |
Boss gán cho tế đàn theo thứ tự id (rừng 1-4, đầm lầy 5-8, sa mạc 9-12, núi tuyết 13-16, núi lửa 17-20). Thứ tự này là đề xuất, người dùng đổi được.

## 2. XỬ LÝ ẢNH (tool dùng chung cho mọi bước)
Tạo `tools/xu_ly_thu.py` (chạy ở gốc repo): đọc ảnh gốc, ghi ảnh nhẹ vào thư mục riêng (đề xuất `assets/thu-game/<nhóm>/`, giữ ảnh gốc nguyên) + 1 file JSON khung cho mỗi thú. Việc cần làm:
- Chia lưới theo số hàng x 6 cột. Với khổ không chia tròn thì cắt làm tròn (xem "ảnh có khổ riêng" bên dưới).
- **Tách nền xám:** lấy màu nền thật từ 4 góc ảnh, chỉ xoá phần nền NỐI VỚI MÉP khung (flood fill từ mép) rồi xử lý viền, giống `tools/nv_trang_bi.py` (bài học: xoá mọi pixel gần màu nền sẽ ăn mất thân thú màu xám như rùa đá, nhân sư, golem, sói xám).
- Cắt sát vật (bbox từng khung), lưu **neo chân** (giữa đáy khung gốc) để các khung không bị nhảy.
- Hàng VFX (quầng sáng, bóng bán trong suốt): nếu tách nền làm đục/mất thì tính độ trong từ độ lệch so với nền và vẽ chế độ cộng sáng (`lighter`) như hào quang spawn quảng trường.
- Xuất WebP có alpha, mục tiêu **≤ ~400 KB mỗi thú**; 53 thú vùng không được làm game nạp chậm: **chỉ nạp thú của vùng người chơi đang ở + vùng kế bên** (nạp lười), không nạp hết lúc vào game.
**Ảnh có khổ riêng / lỗi đã biết (xử lý khi gặp):**
- Boss 5 hàng khổ 1536x1024: mỗi hàng cao 204,8 px (không tròn), cắt làm tròn; `boss-retdoc.png` là 1374x1145 (khung vuông 229).
- `dadieu.png` là 1774x887 (khung ~295,7 x 221,8).
- `thanlan.png` hàng 3 (Ẩn Mình Trong Cát) có khung thằn lằn mờ trong suốt: giữ độ mờ, đừng tách sạch.
- `boss-mangxa.png` có vệt hồng nhạt phía trên khung 1 và 3 hàng 1: làm sạch.

## 3. PHẦN A - THÚ CƯỠI (CÁCH THÊM: xem `HUONG-DAN-THEM-THU-CUOI.md`, kiểu mới 4x4). Hiện có ~25 thú cưỡi kiểu mới trong `MOUNTS` (`game.js`); thú cưỡi kiểu cũ đã xoá. Các ghi chú dài ở cuối file là lịch sử, KHÔNG cần đọc khi làm thú vùng
Người dùng yêu cầu 08/12/2026 xoá hết thú cưỡi khác (ảnh, ảnh game, khai báo, code riêng). Đừng thêm lại nếu người dùng không bảo.
- Ảnh `assets/thu-cuoi/ngua-thuong.jpg` (3 hàng x 5 cột: đứng / chạy / bụi + dấu chân), chấm xanh trên yên = điểm ngồi. Chỉnh cỡ người: `assets/thu-cuoi/thu-cuoi-chinh.json`.
- Nút Cưỡi / phím `M` lên, xuống. Console `?dbg`: `window.__g.mount('ngua-thuong')`, `mount(null)`.

## 4. PHẦN B - THÚ VÙNG
**Thứ tự vùng:** Đồng Cỏ -> Rừng Rậm -> Đầm Lầy -> Sa Mạc -> Núi Tuyết -> Núi Lửa. Mỗi vùng đúng 2 bước (bước 1 thêm thú vào, bước 2 rải thú theo đàn), người dùng duyệt xong bước này mới sang bước kế.

### B0. NỀN MÓNG DÙNG CHUNG - chia 6 bước nhỏ (làm 1 lần, trước Đồng Cỏ; mỗi bước = 1 phiên, người dùng duyệt xong mới sang bước kế)
Dùng 3 thú Đồng Cỏ (Nai Sừng Xanh, Cừu Bông, Slime Lá Xanh) làm con thử. Code thú viết ở file mới `thu.js` nạp sau `game.js` (không phình `game.js`); `game.js` chỉ thêm vài điểm móc (vẽ, cập nhật, đòn Đánh, nút thử).

**B0.1 - Ảnh + hằng số (CHƯA có code game).**
- Tạo `thu.js` chỉ chứa khối hằng số mục 0 + bảng loài rỗng (nạp được, không làm gì).
- Khai báo nhóm `dong-co` trong `GROUPS` của `tools/xu_ly_thu.py`, chạy ra `assets/thu-game/dong-co/<id>.webp` + `.json` cho 3 thú. Mỗi file <= ~400 KB (lần thử trước ra 180-230 KB là đạt).
- Soi ảnh sau xử lý (xuất ảnh ghép lên nền cỏ + nền tối): không viền xám, thân không bị ăn, hàng VFX (hàng 4) còn quầng sáng. Xoá file rác `assets/thu-vung/dong-co/Hh`.
- Xong khi: 3 webp + 3 json đã đẩy, game chạy y như cũ. Gửi người dùng ảnh ghép để duyệt hình.

**B0.2 - Gọi được 1 con thú đứng yên lên màn hình.**
- Danh sách thú sống (mảng phẳng, mỗi con `id, x, y, hướng, hp, trạng thái`), nạp ảnh lười theo loài (ImageBitmap như thú cưỡi), vẽ chiều đứng/chạy hàng 1 đúng neo chân, có bóng dưới chân, xếp theo y qua `dyn` trong `render()`. Cỡ theo bảng loài.
- Nút thử **Gọi thú** (hàng nút thử trên cùng): gọi con kế tiếp của vùng, đứng trước mặt người. `window.__g.spawnBeast(id, x, y)`, `__g.beasts`, `__g.killAll()`.
- Xong khi: gọi được cả 3 loài, đứng đúng chỗ, xếp trước/sau người đúng khi đi vòng, 0 lỗi console.

**B0.3 - Hành vi đi lại (chưa có đòn).**
- Trạng thái: đứng / lang thang chậm quanh điểm nhà (không vào chỗ `blocked`) / quay về phía người khi lại gần < ~140 px / chạy về nhà khi người đi xa. Thú không đuổi theo xa. Chạy hàng 1 theo quãng đường đi (như `step` thú cưỡi).
- Xong khi: gọi 1 con thấy nó đi lang thang, quay về phía người, không đi xuyên vật cản, không đứng giật.

**B0.4 - Báo hiệu vùng đỏ + đòn đánh thường + kỹ năng (VFX).**
- Nhịp ~2 giây một đòn thường; kỹ năng theo CD trong `THIET_KE_THU.md` (rút ngắn để test). Mỗi đòn: báo hiệu (vùng đỏ khóa vị trí, mục 0) -> ra đòn chạy hàng đánh thường / hàng kỹ năng + hàng VFX ở đúng vị trí thú (quầng sáng vẽ chế độ cộng sáng `lighter`).
- Chỉ lúc đòn RA (hết thời gian báo hiệu) mới kiểm: người còn đứng trong vùng thì nháy đỏ + `console.log('trúng')`, KHÔNG trừ máu, KHÔNG đẩy lùi. Trong lúc báo hiệu người không bị gì.
- Xong khi: 3 loài báo hiệu đúng hình vùng, chạy ra khỏi vùng thì không "trúng", đứng yên thì "trúng", VFX hiện đúng hàng.

**B0.5 - Người chơi đánh thú.**
- Đòn **Đánh** hiện có tính vùng quạt phía trước (`HIT_R`), trúng thì trừ `NGUOI_DAME_TEST`, mỗi đòn chỉ trúng một thú một lần.
- Phản hồi: nháy trắng, đẩy lùi nhẹ, số `-10` bay lên, thanh máu nhỏ trên đầu hiện khi bị đánh và tự ẩn sau vài giây.
- Xong khi: đánh trúng/trượt đúng theo hướng, thanh máu giảm 50 -> 0 sau 5 đòn (chưa cần chết).

**B0.6 - Chết, hồi sinh, hiệu năng.**
- Hết máu: nháy trắng, co + mờ dần + bụi, biến mất; sau `THU_HOI_SINH_S` hồi sinh ở chỗ cũ đầy máu (đang báo hiệu mà chết thì hủy vùng đỏ). Rớt trứng/đồ CHƯA làm.
- Hiệu năng (~430 thú sau này): lưới không gian, chỉ cập nhật + vẽ thú trong và quanh màn hình, thú xa "ngủ", nạp ảnh theo vùng người chơi đang ở + vùng kế bên, không cấp phát đối tượng mỗi khung.
- `tools/kiem_thu_node.js` xuất thêm `BEASTS` để dò.
- Xong khi: đánh 5 lần chết, 20 giây hồi sinh, gọi 30 con vẫn mượt, 0 lỗi console. **Hết B0 mới sang Đồng Cỏ.**

### B0+. LUẬT HÀNH VI + ĐÒN CÓ CHUYỂN ĐỘNG - ÁP DỤNG CHO MỌI THÚ SAU NÀY (người dùng chốt ý 10/12/2026; phần C (Slime nhảy, Nai lao) + D (pha, co giãn, VFX ở đích) ĐÃ CODE ở B0.4c; phần E chỉ làm một phần)
Mọi thú thêm sau (Rừng Rậm -> Núi Lửa, kể cả boss) đều phải theo mục này, KHÔNG dùng khuôn chung "đứng yên rồi đánh". Mục tiêu người dùng nêu: thú sinh động, mới lạ, mỗi loài một cách đánh riêng, không bị gập khuôn; người chơi có cảm giác thao tác tay (né, chạy, phản công) chứ không đứng chịu đòn. Phần TỐI ƯU SPRITE SHEET (mục D) là phần người dùng nhấn mạnh nhất.

**A. Tầm đánh (người dùng chọn cách 1, 10/12/2026):** thú chỉ BẮT ĐẦU báo hiệu khi người nằm trong tầm THẬT của đòn sắp dùng (+ ~15 px dư). Tầm tính theo TỪNG đòn: quạt = bán kính quạt; lao = chiều dài dải; nhảy = tầm nhảy. Thú vẫn quay nhìn người từ ~140 px (`nhin`) nhưng chưa đánh. Không để thú đánh hụt chỉ vì người đứng ngoài tầm.

**B. Tính cách + đuổi theo (người dùng chốt ý, 10/12/2026):** mỗi loài khai báo `tinh`: `du` (ăn thịt) hoặc `hien` (ăn cỏ).
- `du`: người vào phạm vi của nó thì thú ĐUỔI + ĐÁNH.
- `hien`: không chủ động tấn công; bị người đánh thì ĐUỔI + đánh (cần B0.5 làm xong mới làm được).
- Người rời khỏi phạm vi đàn của chúng thì thú quay về và thôi đuổi. **(Cập nhật 10/12/2026: "phạm vi đàn" = vòng tròn nhà chung của đàn, thú đuổi tới ranh vòng thì thôi, về trung tâm hồi máu; xem "KHU NHÀ CHUNG" ở Bước 2. CHƯA CODE, B0.4b hiện vẫn dùng nhà riêng + `R_DAN` 320.)**
- ĐỀ XUẤT, CHƯA CHỐT (chỉnh khi test): phạm vi đàn tính từ "nhà" của thú (không tính từ người); thú đuổi chậm hơn người ~85-90% để người chạy thoát được; trên đường về nhà không bị kích lại, về tới nhà thì hồi đầy máu; kẹt vật cản quá lâu thì bỏ cuộc về nhà (chưa cần tìm đường thông minh).
- **ĐÃ CHỐT 10/12/2026:** (1) Đồng Cỏ: Nai, Cừu `hien`; Slime `du`. (2) **BỎ KÉO ĐÀN (người dùng chốt 10/12/2026, vì làm phức tạp):** chỉ con BỊ ĐÁNH mới đuổi người, con đứng sát hay cùng đàn không bị kéo. Sau này khi có vũ khí đánh lan (trúng nhiều con cùng lúc) thì các con trúng đòn tự đuổi, không cần cơ chế kéo riêng. Đã bỏ `R_KEO`, `TRE_KEO` khỏi `thu.js`.
- Lúc đuổi vẫn theo khung "báo hiệu -> ra đòn" ở mục 0: thú vào tầm thì khựng, báo hiệu, vùng đỏ khóa vị trí (người né được).

**C. Đòn CÓ CHUYỂN ĐỘNG (người dùng yêu cầu 10/12/2026):** thân thú di chuyển thật trong lúc ra đòn, không đứng yên.
- **Slime đánh thường:** vùng đỏ tròn khóa ở CHỖ NGƯỜI ĐỨNG lúc bắt đầu báo (không còn khoanh dưới chân slime); slime bay lên theo đường cong, rơi xuống đập đúng tâm vòng đỏ, VFX tung tóe ở đó, có bóng dưới đất chạy theo để thấy độ cao.
- **Nai kỹ năng húc:** thân nai LAO theo đúng dải vùng đỏ (từ chỗ đứng tới cuối dải) rồi dừng ở cuối dải; dải đụng vật cản (`blocked`) thì cắt ngắn, không lao xuyên.
- Kiểm trúng: lao thì dò theo đường lao (mỗi đòn trúng 1 lần), nhảy thì lúc chạm đất. Vẫn đúng luật mục 0: lúc báo hiệu không trúng, chạy ra khỏi vùng thì né.
- Quy ước hình vùng + chuyển động: quạt = vung gần (đứng hoặc nhích); dải = lao/húc/bắn (lao thì thân chạy theo dải, bắn thì đứng); tròn tại chỗ người đứng = nhảy đập/giáng từ trên; tròn quanh thân = dẫm/nổ.

**D. TỐI ƯU SPRITE SHEET TRIỆT ĐỂ (người dùng nhấn mạnh 10/12/2026):** ảnh chỉ là TƯ THẾ; vị trí, độ cao, co giãn, nghiêng do CODE điều khiển. Nhờ vậy một sheet ít khung vẫn ra nhiều động tác, thú sinh động, không gập khuôn.
1. Mỗi đòn chia 3 pha, mỗi pha có khung riêng: CHUẨN (lấy đà, trùng xuống, đứng tại chỗ, trùng thời gian báo hiệu) -> RA (khung giữa + thân thú di chuyển) -> KẾT (khung cuối + hồi). Khai báo ánh xạ khung cho từng pha trong bảng loài, vd `pha: {chuan:[0,1], ra:[2,3], ket:[4,5]}`; KHÔNG phát tuần tự 6 khung tại chỗ.
2. Chuyển động bằng code đặt lên trên khung ảnh: dịch vị trí theo đường (lao thẳng, cung parabol khi nhảy), easing (chậm lúc lấy đà, nhanh lúc ra đòn), độ cao `z` + bóng đất co theo độ cao, co giãn (nén lúc lấy đà/đáp, kéo dài lúc lao), nghiêng theo hướng đi. Thiếu khung "đang bay" thì tạo cảm giác bay bằng độ cao + kéo giãn + bóng, không bắt buộc vẽ thêm ảnh.
3. VFX (hàng cuối của sheet) neo vào ĐÍCH của đòn (điểm chạm, cuối dải, tâm vòng đỏ), không neo vào chân thú. Quầng sáng vẽ chế độ `lighter`.
4. Tái dùng khung để đỡ phải vẽ thêm: lật ngang cho hướng trái/phải, đảo thứ tự khung cho động tác hồi, dùng chung 1 khung cho nhiều trạng thái.
5. Khi chuẩn bị ảnh cho thú MỚI (vùng sau): xin sheet có khung tư thế RÕ cho từng pha (lấy đà / đang lao-bay / va chạm hoặc đáp / hồi); mỗi loài MỘT kiểu đòn riêng. Ở bước 1b của mỗi vùng, phải nghĩ "động tác" của từng loài TRƯỚC khi code, rồi mới khai báo, không áp khuôn chung.
6. Bảng loài khai báo thêm cho từng loài: `tinh`, kiểu từng đòn `kieuDon` (quạt / lao / nhảy / bắn / vòng ...), tầm đòn, kiểu chuyển động, ánh xạ khung các pha.

**E. Cảm giác thao tác tay (ĐỀ XUẤT, chỉnh khi test):**
- Chạy ra khỏi vùng đỏ là né được (vùng khóa, không đuổi theo người); đòn lao/nhảy có đường đi nhìn thấy trước.
- Sau đòn trượt, thú "hở sườn" ngắn (khoảng 0,5-0,8 s) để người phản công; nhịp và độ hở khác nhau theo loài.
- Phản hồi có trọng lượng: bụi khi đáp/dừng, rung nhẹ màn hình khi đòn lớn, nháy khi trúng, khựng ngắn (hit-stop) khi người đánh trúng thú (B0.5).
- Thêm ngẫu nhiên nhẹ vào thời gian chờ và hướng lao để thú không đánh y hệt mỗi lần.

**Thứ tự làm (đề xuất):** B0.4b (thú dữ đuổi + về nhà + tầm đánh cách 1) -> B0.4c (Nai lao, Slime nhảy, sprite theo pha) -> B0.5 (người đánh thú, rồi thú hiền bị đánh mới đuổi) -> B0.6. Mỗi bước 1 phiên, đẩy trước test sau, cập nhật bảng mục 6.

### KHUÔN CHUNG CỦA MỖI VÙNG
**Mỗi vùng chia nhỏ: 1a (ảnh) -> 1b (khai báo + duyệt) -> 2a (tính vị trí) -> 2b (đặt vào game + boss). Mỗi mục = 1 phiên, đẩy + cập nhật bảng rồi dừng.**
**Bước 1 - THÊM THÚ VÀO** (1a: chạy `tools/xu_ly_thu.py` cho vùng + soi ảnh, 1b: khai báo loài + test từng con; vùng đông loài thì chia 1b làm 2 lượt, mỗi lượt <= 4 loài):
- Chạy `tools/xu_ly_thu.py` cho ảnh của vùng, khai báo từng loài trong bảng thú (id, tên, loại tầm gần/tầm xa/hỗ trợ, cỡ, file, hàng ảnh, tên kỹ năng, CD).
- Mỗi loài phát được: chạy/đi, đánh thường, tung kỹ năng + VFX (đúng hàng ảnh), trúng đòn, chết, hồi sinh (nhờ B0).
- **Mỗi loài PHẢI theo mục "B0+. LUẬT HÀNH VI + ĐÒN CÓ CHUYỂN ĐỘNG"** (tính cách dữ/hiền + đuổi theo, đòn có chuyển động, sprite theo pha, VFX neo ở đích đòn). Nghĩ động tác riêng của từng loài trước khi code, không dùng khuôn chung "đứng yên đánh".
- Boss (từ Rừng Rậm): khai báo thêm 2 đòn đánh (hàng 2, 3), cỡ lớn, `THU_HP_TEST` vẫn 50. **Chưa đặt boss ở tế đàn (để bước 2).**
- Test: nút **Gọi thú** của vùng, gọi từng loài (+ từng boss), đánh chết, xem VFX kỹ năng, không viền xám/hồng, không lỗi console, FPS. Người dùng duyệt từng con: cỡ, hướng, VFX, tốc độ hành vi.
**Bước 2 - RẢI THÚ THEO ĐÀN** (2a: viết tool tính vị trí đàn ra file JSON cố định + kiểm bằng Node, chưa đụng game; 2b: nạp JSON vào game, đặt boss, test FPS):
- Theo quy tắc `THIET_KE_THU.md` ("QUY TẮC RẢI THÚ THEO ĐÀN"): mỗi đàn 4-5 con cùng loài; mọi vùng 3 đàn/loài; ~1 đàn/2.000 ô; chia đều 4 góc, các loài trộn đều.
- Khoảng cách (đề xuất, chỉnh khi test): tâm 2 đàn >= 35 ô, 2 đàn cùng loài >= 60 ô, cách đường đất >= 8 ô, cách sân tế đàn >= 20 ô, không rải trên nước/vật cản/bến cạn/dung nham. Vị trí cố định theo hạt giống (mỗi lần vào game như nhau), kiểm bằng `blocked()`.
- **KHU NHÀ CHUNG CỦA ĐÀN (người dùng chốt 10/12/2026, thay cho "nhà riêng từng con"):** mỗi đàn có MỘT vòng tròn nhà (tâm = tâm đàn). Bán kính: người dùng chốt đặt RỘNG (Đồng Cỏ nai 800, cừu 750, slime 700 px), được phủ lên ao hồ. Các con rải trong vòng và đi lại TỰ DO trong vòng. Vật cản trong vòng <= 5% (ao hồ không tính), các vòng không chồng nhau.
  - **Đuổi tới ranh thì thôi:** thú đuổi người chỉ đuổi tới RANH vòng tròn (không ra ngoài). Chạm ranh thì thôi đuổi, chạy về TRUNG TÂM vòng, tới nơi thì hồi đầy máu rồi lại đi lại tự do. Trên đường về (người dùng chốt thêm 10/12/2026): thú chạy MỘT MẠCH về trung tâm, KHÔNG nhận sát thương (bất tử), không bị chọc giận lại, không đánh; tới trung tâm là hồi đầy máu và trở lại bình thường (đi tự do, lại bị chọc được). Cờ `boCuoc` hiện có dùng làm trạng thái này; phần bất tử làm cùng B0.5 khi có trừ máu.
  - **Không có kéo đàn:** chỉ con bị đánh đuổi; con khác trong đàn vẫn đi lại bình thường (xem mục B0+).
  - **Rào cản vô hình giữa thú:** mỗi thú có vòng chặn nhỏ xíu; hai con chạm nhau thì bị chặn lại, không chồng lên nhau (kể cả lúc nhiều con cùng đuổi người).
- **Đặt 4 boss ở 4 tế đàn của vùng** (đứng ở `TEDAN*[i].spawn`, hồi sinh sau `BOSS_HOI_SINH_S`). Đồng Cỏ không có boss.
- Test: tổng số đàn/con đúng bảng, BFS/dò không có thú trong chỗ bị chặn, chụp vài khu thấy mật độ vừa phải (không khít, không thưa), 60 FPS khi đứng giữa vùng đông thú, xa thì thú không chạy ("ngủ"), boss ở đúng tế đàn và đánh được.

### VÙNG 1 - ĐỒNG CỎ (`dong-co`, r 54-89, 3 loài, 0 boss) - rải 9 đàn = 36-45 con
- B0 xong rồi thì bước 1 Đồng Cỏ chỉ còn: khai báo thông số chính thức 3 loài (đã dùng thử ở B0) + duyệt cỡ/hướng/VFX từng con.
- Lưu ý bước 1: Cừu Bông là [HỖ TRỢ], skill chỉ phát VFX đệm quanh nó (chưa giảm sát thương thật). Slime Lá Xanh bắn bong bóng (VFX hàng 4). Gọi thú thử cả 3 để duyệt B0 cùng lúc.
- Lưu ý bước 2: thú ở đây "thú hiền", vòng nhà được phủ ao (`PONDS`), cách đường đất và tường quảng trường. Chim/thỏ/bướm của VFX đồng cỏ vẫn chạy, không trùng chức năng.

### VÙNG 2 - RỪNG RẬM (`rung-ram`, r 89-124, 4 loài + 4 boss) - rải 12 đàn = 48-60 con
- Lưu ý bước 1: Raptor lướt xuyên (VFX, không xuyên thật), Sói Xám có bị động cộng dồn tốc đánh (chỉ ghi nhận, chưa có hiệu ứng). `boss-mangxa.png` làm sạch vệt hồng.
- Lưu ý bước 2: tránh sông ranh giới, lối mòn tới tế đàn (8 lối, nền đất hẹp), vật cản dày; boss ở `TEDAN` (±75), bước ra từ miệng hang.

### VÙNG 3 - ĐẦM LẦY (`dam-lay`, r 124-159, 5 loài + 4 boss) - rải 15 đàn = 60-75 con
- Lưu ý bước 1: `boss-retdoc.png` khổ riêng 1374x1145. Chuồn chuồn bay (bóng cách thân, vẽ trên vật thấp), Cây Ăn Thịt gieo cây con (VFX hàng 4 là các cây con, chỉ hình).
- Lưu ý bước 2: tránh hồ nước đục, vũng độc `POOLS`, bến gỗ `DOCKS`; boss ở `TEDAN2` (±100), `spawn` là bậc thềm trước vạc (ước lượng, chỉnh nếu lệch).

### VÙNG 4 - SA MẠC (`sa-mac`, r 159-194, 6 loài + 4 boss) - rải 18 đàn = 72-90 con
- Lưu ý bước 1: `thanlan.png` hàng 3 khung mờ (tàng hình), `dadieu.png` khổ 1774x887, bọ cạp trong game có sẵn VFX bọ cạp sa mạc (cũ) cần phân biệt để không trùng.
- Lưu ý bước 2: tránh 9 ốc đảo (`OASES`), tàn tích; boss ở `TEDAN3` (±124), `spawn` ở vòng ma pháp.

### VÙNG 5 - NÚI TUYẾT (`nui-tuyet`, r 194-229, 7 loài + 4 boss) - rải 21 đàn = 84-105 con
- Lưu ý bước 1: toàn thú trắng/xanh nhạt, kiểm tra tách nền không ăn thân; Tinh Linh Tuyết là [HỖ TRỢ] nhưng skill là bão tuyết (VFX).
- Lưu ý bước 2: tránh mảng băng/sông, pha lê lớn; boss ở `TEDAN4` (±149), `spawn` giữa bông tuyết.

### VÙNG 6 - NÚI LỬA (`nui-lua`, r 229-264, 8 loài + 4 boss) - rải 24 đàn = 96-120 con
- Lưu ý bước 1: nhiều hiệu ứng lửa/quầng sáng trong ảnh (kiểm cộng sáng); Thằn Lằn Bay có xích lửa (VFX).
- Lưu ý bước 2: tránh hồ dung nham `lavaBlocked`; boss ở `TEDAN5` (±174). Sau bước này là CẢ 6 vùng có thú.

## 5. CHƯA LÀM (để sau, đừng tự làm)
- Thú rớt trứng, bắt thú, hệ chỉ số/cấp thú thật; sát thương thật của thú và của người chơi.
- Hiệu ứng thật của kỹ năng (làm chậm, đẩy lùi, đóng băng, khiên, hồi máu, bỏng/lạnh/độc vùng).
- (Thú đuổi theo người ĐÃ đưa vào kế hoạch 10/12/2026, xem mục B0+, không còn là "để sau".) Né vật cản thông minh, các đàn **đánh nhau** (cơ chế "lâu lâu thú trong vùng đánh nhau", người dùng bảo làm sau).
- NPC bán thú cưỡi ở Quảng Trường; lưu thú cưỡi sở hữu theo tài khoản; đánh/lăn/đỡ khi cưỡi; boss hồi sinh theo luật thật; thông báo boss xuất hiện.
- File rác `assets/thu-cuoi/Hh` và `assets/thu-vung/*/` file giữ chỗ nếu có: xoá khi tiện.

## 6. BẢNG TRẠNG THÁI (cập nhật mỗi lần đẩy: đã làm / chưa test / chưa làm)
| Bước | Trạng thái |
|---|---|
| A. Thú cưỡi (Ngựa thường) | ĐÃ LÀM, CHỜ NGƯỜI DÙNG DUYỆT TRONG GAME |
| B0.1 Ảnh 3 thú Đồng Cỏ + hằng số (`thu.js`) | **ĐÃ XONG (người dùng xác nhận 10/12/2026).** Ghi chú lúc làm: ĐÃ LÀM 09/12/2026. `assets/thu-game/dong-co/` (naisungxanh 228 KB, cuubong 183 KB, slime 176 KB, tổng 587 KB), `GROUPS` trong `tools/xu_ly_thu.py` (hàng: chay/danh/kynang/vfx), `thu.js` (hằng số + bảng loài, nạp sau `game.js`, chưa logic). Đã xoá file rác `Hh`. Lỗi nhỏ còn lại: vài vạch dọc mảnh ở mép khung hàng VFX (slime, cừu) và VFX kỹ năng nai khung 3 bị cắt phẳng ở mép phải (do hiệu ứng dính sang khung bên) |
| B0.2 Gọi 1 con thú đứng yên + nút Gọi thú | **ĐÃ XONG (người dùng xác nhận 10/12/2026).** Ghi chú lúc làm: ĐÃ LÀM 09/12/2026, CHƯA TEST (đang test Playwright). `thu.js`: danh sách thú `THU.beasts`, nạp ảnh lười theo loài (ImageBitmap), vẽ hàng chạy khung 1 theo neo chân + bóng, xếp theo y qua `THU.dyn` trong `render()`; `THU.goi()` gọi con kế tiếp của vùng trước mặt người (thử chỗ khác nếu bị chặn). `game.js` chỉ thêm điểm móc: `window.GAME`, `THU.update` trong `loop`, `THU.dyn` trong `render`, nút `thu` ('Gọi thú', hàng nút thử trên cùng, bên trái nút Cưỡi) + phím B, và `__g.spawnBeast/beasts/killAll` (khi `?dbg`). Cỡ thú là số TẠM: `cao` trong `LOAI` (`thu.js`): nai 100, cừu 72, slime 50 (người chơi ~60-70 px) |
| B0.3 Hành vi đi lại | **ĐÃ XONG (người dùng xác nhận 10/12/2026).** Ghi chú lúc làm: ĐÃ LÀM + ĐÃ TEST Playwright 09/12/2026. Test: gọi 3 loài, người gần thì cả 3 `nhin` đúng hướng; người xa thì `dung` <-> `di` luân phiên, xa nhà tối đa ~54 px, đủ 6 khung chạy; dịch thú 170 px xa nhà thì `ve` về tới nhà trong ~2 s rồi `dung`; người quay lại gần khi thú đang xa nhà thì đứng nhìn, không chạy; 8 thú đặt sát vật cản chạy 30 s: 0 lần vào vùng `blocked`; 0 lỗi JS. `node tools/kiem_thu_node.js` vẫn lỗi sẵn (`NV.CFG` thiếu), không do B0.3. Chưa thử điện thoại thật. Chỉ sửa `thu.js`. **Dáng đứng yên = khung 1 hàng 2 (`danh[0]`)** theo yêu cầu người dùng 09/12/2026 (hàng chạy chỉ dùng khi đang đi). Trạng thái `st`: `dung` (nghỉ 1,5-4,5 s) / `di` (lang thang tới điểm cách nhà <= 70 px, đường thẳng không vướng `blocked`) / `nhin` (người < 140 px: đứng yên quay mặt về phía người, thôi nhìn khi người > 175 px) / `ve` (xa nhà > 110 px mà người không ở gần: chạy về nhà). Hàng chạy theo quãng đường (bước = cao x 0,09 px/khung), dừng thì chạy nốt về khung đứng. Tốc độ theo cỡ thú: đi = cao x 0,40 px/s, chạy về = cao x 1,0 px/s. Chặn vật cản bằng 3 điểm chân (giữa + 2 bên), gặp vật cản thì trượt theo trục, kẹt > 0,4 s thì nghỉ rồi chọn hướng khác. Tham số ở đầu `thu.js` (mục "THAM SỐ B0.3"). Lưu ý: "chạy về nhà" chỉ xảy ra khi thú bị đưa xa nhà (B0.5 đẩy lùi, hoặc đặt `b.x/b.y` bằng tay khi test); gọi thú xong nhà = chỗ gọi |
| B0.4 Vùng đỏ báo hiệu + đòn thường + kỹ năng VFX | **ĐÃ XONG (người dùng xác nhận 10/12/2026).** Ghi chú lúc làm: ĐÃ LÀM + ĐÃ TEST Playwright 10/12/2026. Đã sửa 2 lỗi tìm thấy khi test: (1) vùng đỏ không hiện ở quảng trường vì `THU.dyn` để `z: -1e9` bị các lát sàn ngang (`z = y`) đè kín -> đổi thành `z: 1e9 - 4` (trên mọi vật tĩnh, dưới tàn lửa/hiệu ứng bay; cái giá: vùng đỏ phủ nhẹ lên người và thú). (2) bị "trúng" thì người chơi bị đẩy lùi ~20 px (trái spec) vì `hurtPlayer` dùng hoạt ảnh thương có sẵn -> thêm cờ `pl.noKnock` trong `game.js`, chỉ `GAME.hurt` (thú đánh) bật cờ nên chỉ nháy đỏ; phím H / nút Thương vẫn đẩy lùi như cũ. Kết quả test sau sửa: vùng đỏ hiện đúng ở quảng trường; cả 3 loài (nai, cừu, slime) đứng yên trong vùng thì "trúng" + `console.log('trúng')` 1 lần, đi ra xa thì né, không log; dx khi trúng = 0 (không đẩy lùi); 0 lỗi JS. `tools/kiem_thu_node.js` vẫn lỗi sẵn (`NV.CFG` thiếu). Chưa thử điện thoại thật. CÒN 2 ĐIỂM CẦN NGƯỜI DÙNG QUYẾT: (a) nhịp đòn thực tế ~3,2-3,8 s/đòn (spec ~2 s) vì hẹn giờ chỉ bắt đầu sau khi đòn trước xong -> rút `NHIP_DANH` hoặc trừ thời gian báo hiệu; (b) thú bắt đầu đánh khi người < 140 px nhưng tầm quạt chỉ 95 px (nai) / 68 px (cừu) / 60 px (slime) -> người đứng 105-140 px thì thú đánh hụt, cần quyết giữ vậy hay cho thú tiến lại gần **10/12/2026 (lần 2): ĐỔI HÌNH VÙNG ĐỎ THEO ĐỘNG TÁC từng loài (người dùng yêu cầu, không làm giống nhau; chưa test):** Nai: đánh thường = quạt (hất sừng), kỹ năng = dải lao thẳng. Cừu: đánh thường = dải ngắn rộng (húc đầu, `len 1.2 w 0.85`), kỹ năng hỗ trợ vẫn không có vùng đỏ. Slime: đánh thường = vòng tròn quanh thân (đập tung tóe, `r 1.1`), kỹ năng = dải thẳng dài (bắn bong bóng, `len 3.5 w 0.7`) + VFX hàng 4 vẽ ở ĐẦU XA dải (`vfxCuoi`). Quy ước: quạt = vung gần, dải = húc/lao/bắn, tròn = dẫm/đập/nổ. **Lưu ý ảnh:** thú thường 4 hàng (chạy / đánh thường / kỹ năng / VFX); hàng "đánh nặng" chỉ BOSS có (boss 5 hàng), vùng Đồng Cỏ không có boss. (a) NHỊP ĐÒN ĐÃ SỬA theo cách A (người dùng chọn 10/12/2026): `NHIP_DANH` tính cả báo hiệu + ra đòn, nên ~2-2,4 s/đòn (chưa test); (b) tầm đánh: NGƯỜI DÙNG CHỌN CÁCH 1 (10/12/2026, chưa code, xem mục B0+) |
| B0.4b Thú dữ đuổi theo + về nhà + tầm đánh cách 1 + kéo đàn | **ĐÃ XONG (người dùng xác nhận 10/12/2026).** Ghi chú lúc làm: ĐÃ LÀM + ĐÃ TEST Playwright 10/12/2026 (thú hiền đứng gần không đánh; slime đuổi, đánh trúng khi đứng yên, ra khỏi phạm vi thì về; đánh nai thì con cách 70 px đuổi theo, con cách 220 px đứng yên; 0 lỗi JS). Chưa thử điện thoại. **ĐÃ BỎ KÉO ĐÀN 10/12/2026 (người dùng yêu cầu): `biDanh` chỉ cho con bị đánh đuổi; xoá `R_KEO`/`TRE_KEO`. **CHỈNH NHỊP 10/12/2026 (người dùng yêu cầu, vì thú đánh dày, người yếu không có cửa ra đòn):** `NHIP_DANH` 2,0 -> 3,4 (đo Playwright: thú đánh cách nhau ~3,5-4,3 s, báo hiệu 0,6 s, ra đòn ~0,5 s); đòn đánh tay không của người `danhGiay` (`nhanvat.js`) 1,0 -> 0,6 s (người dùng: tay không dame bé, dùng đầu game; sau này mỗi vũ khí có nhịp đánh riêng qua `inp.atkT`). Chưa chơi thử trong game, chỉnh tiếp nếu còn dày/thưa. **LƯỚT KHI ĐÁNH 10/12/2026 (người dùng yêu cầu, để combo đã tay):** trong lúc đánh, giữ cần/phím thì người LƯỚT theo cần với tốc độ `ATK_MOVE` = 0,8 x tốc độ chạy (`game.js`; thay cú lao cố định `ATK_LUNGE`, hằng số còn nhưng không dùng), hướng đòn vẫn khoá lúc bắt đầu, không giữ cần thì đứng đánh như cũ; tay vẫn chỉ phát khung đánh (không chạy chân). Test Playwright: giữ cần 0,4 s trong đòn đi ~70 px, thả cần 0 px, combo 4 đòn đi tiếp được, 0 lỗi JS. Chưa chơi thử bằng tay. **ĐÈ NÚT ĐÁNH = TỰ ĐÁNH + CẦN KIỂU MOBA 10/12/2026 (người dùng yêu cầu):** (1) đè nút Đánh (hoặc giữ phím J / Space) thì tự nối đòn liên tục, thả ra thì dừng; (2) cần trái có GỐC CỐ ĐỊNH ở góc trái dưới (`STICK_BX` 105, `STICK_BY` 85 tính từ đáy), chỉ chạm trong vùng 2,2 x bán kính quanh gốc mới nhận, núm bị chặn ở mép vòng và gốc KHÔNG chạy theo ngón (trước đây gốc nhảy theo chỗ chạm). Chạm ngoài vùng cần không còn bật cần (2 ngón vẫn zoom). Test Playwright (màn 844x390): đè 2,4 s ra 4 đòn, thả thì dừng; chạm xa gốc không đi; kéo xa rồi đảo sang trái thì đi sang trái ngay; 0 lỗi JS. Chưa thử điện thoại thật. Chưa làm: nhiều thú cùng đuổi còn đứng chồng lên nhau. `thu.js` mục "THAM SỐ B0.4b": đuổi = 87% tốc người, `R_DAN` 320, `R_KEO` 90, `TAM_DU` 6 (không dùng ~15 vì lớn hơn `PL_R` thì đứng yên vẫn đánh hụt). Đòn Đánh của người chỉ chọc giận thú (`THU.nguoiDanh`, `game.js`), CHƯA trừ máu. Thú hiền bị đánh là đuổi (làm sớm để test được) |
| B0.4c Đòn có chuyển động (Slime nhảy đập, Nai lao theo dải) + sprite theo pha | **ĐÃ XONG (người dùng xác nhận 10/12/2026).** Ghi chú lúc làm: ĐÃ LÀM + ĐÃ TEST Playwright 10/12/2026 (chưa chơi bằng tay, chưa thử điện thoại thật). `thu.js` mục "THAM SỐ B0.4c". **Pha:** mỗi đòn có 3 pha: CHUẨN (đúng thời gian báo hiệu, đứng tại chỗ, nén xuống) -> RA (thân di chuyển) -> KẾT (`KET_PHA` 0,25 s, khung hồi, thú "hở sườn"); khai báo `pha: {chuan, ra, ket}` (chỉ số khung) + `dong` ('lao'|'nhay') ngay trong `danh`/`kn` của bảng loài; không khai báo pha thì chạy hết hàng như cũ (vd kỹ năng hỗ trợ của Cừu). Chu kỳ đòn giờ gồm cả pha kết (`NHIP_DANH` 3,4 s vẫn tính cả chuẩn + ra + kết + chờ). **Ánh xạ khung (đã soi ảnh):** Slime đánh = chuẩn [0,1], ra [2 bay, 3 đập], kết [4,5]; Slime kỹ năng bong bóng = [0,1] / [2,3] / [4,5]; Nai đánh (hất sừng) = [0,1,2] / [3,4] / [5]; Nai kỹ năng (húc) = [0,1] / [2,3,4] / [5]; Cừu đánh (húc) = [0,1] / [2,3] / [4,5]. **Slime NHẢY ĐẬP:** vùng đỏ tròn (bán kính 1,1 x cao) khóa tại CHỖ NGƯỜI ĐỨNG lúc bắt đầu báo, tầm nhảy 2,6 x cao; slime bay theo cung (đỉnh 1,1 x cao, bóng nhỏ + nhạt dần theo độ cao, thân kéo dài), 70% thời gian ra đòn là bay, chạm đất đúng tâm vòng đỏ thì ép bẹp rồi bật lại, kiểm trúng LÚC CHẠM ĐẤT, VFX tung tóe (hàng VFX khung 2-5) vẽ ở điểm đáp. **Nai LAO:** thân chạy theo đúng dải đỏ (ease-out), dừng ở cuối dải; dải đụng vật cản thì cắt ngắn cả vùng đỏ lẫn đường lao; kiểm trúng theo đường lao (thân cách người <= 0,3 x cao + PL_R và người trong dải), mỗi đòn trúng 1 lần. **Cừu húc** cũng lao ngắn theo dải 1,2 x cao (mình tự thêm cho đúng quy ước "dải = lao/húc"; muốn bỏ thì xoá `dong: 'lao'` ở `danh` của cừu). Test Playwright: nhảy đứng yên -> trúng, chạy ra khỏi vòng -> né; lao đứng trên dải -> trúng, bước ngang ra -> né; tường chặn (dải 200 -> 40 px, nai dừng trước tường, không xuyên); cừu húc đi 80/86 px; 0 lỗi JS; ảnh chụp giữa lúc bay/đập/lao đúng. Chưa làm: nghiêng thân theo hướng lao, rung màn hình, bụi khi dừng (mục B0+ E) |
| B0.5 Người chơi đánh thú | **ĐÃ XONG (người dùng xác nhận 10/12/2026).** Ghi chú lúc làm: ĐÃ LÀM + ĐÃ TEST Playwright 10/12/2026 (chưa thử điện thoại thật). `thu.js` mục "THAM SỐ B0.5": `nguoiDanh` (game.js gọi đúng khoảnh khắc đòn chạm, quạt `HIT_R` + nửa góc 60°, mỗi đòn trúng mỗi con 1 lần) -> `trungDon`: trừ `NGUOI_DAME_TEST`, nháy trắng 0,14 s (vẽ chồng `lighter`, không dùng `ctx.filter` vì Safari), đẩy lùi nhẹ 16 px (không đẩy khi thú đang báo hiệu hoặc ra đòn để đòn đúng vùng đỏ đã khóa, sửa 10/12/2026; không đẩy vào vật cản), số "-10" bay lên 0,8 s (mảng 24 chữ tạo sẵn), thanh máu trên đầu hiện 3 s rồi mờ; thú hiền bị đánh thì đuổi (`biDanh`). **Thú đang về nhà (`boCuoc`) miễn sát thương**, hiện chữ "Miễn", về tới nhà hồi đầy máu. Hết máu chưa chết (để B0.6), máu dừng ở 0. Test: đánh hướng ngược = trượt (50); đánh đúng hướng 50->40->30->20->10->0->0; cừu đang về nhà bị đánh vẫn 50; 0 lỗi JS. Lưu ý khi chơi: tầm đòn thường của Nai (~95 px) xấp xỉ tầm đánh của người, phải áp sát mới trúng. Chưa làm hit-stop (mục E, đề xuất). |
| B0.6 Chết, hồi sinh, hiệu năng | **ĐÃ XONG (người dùng xác nhận 10/12/2026).** Ghi chú lúc làm: ĐÃ LÀM + ĐÃ TEST Playwright 10/12/2026 (chưa thử điện thoại thật). `thu.js` mục "THAM SỐ B0.6". **Chết:** hết máu -> hủy đòn đang dùng (kể cả vùng đỏ đang báo), nháy trắng, co + mờ dần `CHET_S` 0,6 s + 3 đám bụi (`puff` của game.js, đã thêm vào `window.GAME`), rồi ẩn (`st` 'an'); đòn Đánh không trúng thú đã chết. **Hồi sinh:** sau `THU_HOI_SINH_S` (20 s) về đúng chỗ gọi/đặt (`x0,y0`), đầy máu, hiện dần `HIEN_S` 0,5 s + bụi. **Hiệu năng:** lưới không gian ô `LUOI` 256 px (chỉ dời ô khi thú qua ranh ô); `update` chỉ chạy thú trong khung nhìn + `NGU_M` 500 px, thú xa ngủ (thú chết ở xa hồi sinh khi người quay lại gần); `dyn` chỉ lấy thú trong màn hình từ lưới; phần tử danh sách vẽ tạo 1 lần/thú, mảng truy vấn tái dùng; ảnh loài nạp lười lúc con đầu tiên của loài lại gần màn hình (thay cho nạp lúc spawn). `tools/kiem_thu_node.js`: sửa lỗi cũ `NV.CFG` thiếu, chạy thêm `thu.js`, xuất `BEASTS` + `THU`. Test: 5 đòn 50->0 thì chết, đánh tiếp không trúng; 20 s sau hồi sinh đúng chỗ cũ 50 máu; slime chết giữa lúc báo hiệu thì vùng đỏ tắt; 30 con quanh người + 400 con ở xa: 60 fps, khung tệ nhất 17 ms, chỉ 30 con được cập nhật; 0 lỗi JS. **Hết B0.** |
| Ao hồ lội được | **ĐÃ LÀM + ĐÃ TEST Playwright 10/12/2026, CHỜ NGƯỜI DÙNG DUYỆT.** `inWater()` trong `game.js` (ao đồng cỏ, ốc đảo, hồ đầm lầy; sông, biển, vũng độc, dung nham vẫn chặn). Người 50% tốc (cả lăn, lướt khi đánh); cưỡi = 50% + % thú cưỡi; thú vùng 80% (`V_NUOC`, `thu.js`; đòn lao/nhảy không giảm). Lội thì không tung bụi/dấu chân người + dấu chân thú. Test ở ao đồng cỏ: người 201 -> 101 px/s, cưỡi ngựa 300 -> 199, nai 100 -> 80; ốc đảo + hồ đầm lầy cũng đạt: bộ 100, cưỡi ngựa ~200 px/s. Chưa có hiệu ứng ngập chân/gợn nước |
| Đồng Cỏ - bước 1 (1a ảnh đã xong ở B0.1; 1b khai báo + duyệt) | **ĐÃ XONG (người dùng xác nhận 10/12/2026).** 1b: commit `610eaab` |
| Đồng Cỏ - bước 2 rải đàn (2a tính vị trí, 2b đặt vào game) | **2a ĐÃ XONG, người dùng duyệt 10/12/2026.** `node tools/tinh_dan_thu.js` (`--kiem` chỉ kiểm) -> `assets/thu-game/dong-co/dan.json`: 9 đàn (3 đàn/loài), 42 con; góc BĐ 3, NĐ 2, BT 2, NT 2. **Người dùng chốt: nhà thú RỘNG để tạo áp lực, được phủ lên ao hồ** (sau này người chơi đi được dưới nước): bán kính nai 800, cừu 750, slime 700 px (thay đề xuất cao x4-6). Mép vòng cách đường >= 3 ô (trước 8), vòng được lấn vào trong r 54 (từ r 40), không chạm biển/tường. Vật cản lẻ trong vòng <= 5% (không tính ao); chỗ đứng ban đầu ở trên cạn, đi tới được, cách nhau >= 3 thân. 2b chưa làm (ao hồ đã lội được, thú đi trong vòng dò `blocked` như cũ) |
| Rừng Rậm - bước 1 thêm thú + boss | CHƯA LÀM |
| Rừng Rậm - bước 2 rải đàn + đặt 4 boss | CHƯA LÀM |
| Đầm Lầy - bước 1 | CHƯA LÀM |
| Đầm Lầy - bước 2 | CHƯA LÀM |
| Sa Mạc - bước 1 | CHƯA LÀM |
| Sa Mạc - bước 2 | CHƯA LÀM |
| Núi Tuyết - bước 1 | CHƯA LÀM |
| Núi Tuyết - bước 2 | CHƯA LÀM |
| Núi Lửa - bước 1 | CHƯA LÀM |
| Núi Lửa - bước 2 | CHƯA LÀM |

### NHÂN VẬT MỚI thay hẳn rig cũ (07/12/2026, Claude phiên 2) - commit `cd4fd0c`, sửa lỗi `e665b22`
Người dùng đưa ảnh gốc (chibi trọc, 1 kiểu duy nhất, không trước/sau/ngang) + 2 video game mẫu và chọn THAY HẲN rig modular cũ.
- File: `nhanvat.js` viết lại hoàn toàn (cùng API cho game.js: `NV.Rig`, update/draw/startRoll, roll, events, pose.lift, bodyBottom). Hàm giới tính/trang bị để RỖNG (nút Nam/Giáp/Mũ trong HUD thử còn nhưng không có tác dụng). Ảnh: `assets/nhan-vat/nv-moi-goc.png` (gốc, giữ), `nv-moi.png` + `nv-moi.json` (tạo bằng `python3 tools/nv_moi_cat.py`: đầu, thân, 2 tay, 2 chân). Rig cũ còn trong lịch sử git (trước commit `cd4fd0c`).
- Chuyển động theo video mẫu: CHẠY = thân xoắn giữa "bè ra trước, hai tay dang" và "hẹp lại, tay khép, chân sải", nhún mỗi bước, đầu nghiêng theo hướng chạy (STRIDE_PX=44). ĐÁNH = ĐÁ (ngả ra sau, đá chân về phía trước; video mẫu cho thấy động tác đào đất cũng là đá xuống nền). Còn có lăn, đỡ, thương (nháy đỏ), chết (ngã).
- `game.js`: đổi tên file nạp ảnh; khi ngồi lên thú dùng `rig.bodyBottom` thay hằng 16.
**ĐÃ TEST (headless Chromium, ảnh chụp):** đứng thở đúng; chạy: đầu nghiêng, tay dang, chân đổi bước, hết lỗi bóng mờ; thương: nháy đỏ + giật lùi; đỡ: hai tay nâng lên. Lăn: chụp 1 khung nhân vật đã bay ra khỏi khung chụp (chưa đánh giá được).
**CHƯA TEST:** đòn ĐÁ (atk1/atk2), chết, cưỡi thú với người mới (cỡ người `sc` trong thu-cuoi-chinh.json chỉnh cho người CŨ, có thể phải chỉnh lại), vệt chém tạm cũ vẫn còn khi đánh (nên bỏ), cỡ so với cây/thú, điện thoại thật. Video mẫu chưa cho thấy đòn đánh quái thật nên đòn đá là suy ra, chưa chắc đúng ý.

### Ghi chú thêm ngựa thường `ngua-thuong` (08/12/2026) - ĐÃ TEST bằng Playwright, CHỜ NGƯỜI DÙNG DUYỆT TRONG GAME
- Ảnh `assets/thu-cuoi/ngua-thuong.jpg` (3 hàng x 5 cột, nền trắng: đứng / chạy / bụi + dấu chân). Game nạp thẳng, tự xoá nền trên canvas (`keyWhite`, `gridSheet` trong `game.js`), không qua `tools/xu_ly_thu.py`.
- Tốc +20%.
- Điểm yên theo ô khung: `seatX 0.45`, `seatY 0.52`, `bob [0,-3,-6,-3,0]` (chỉ khi chạy), `sc 0.5` trong `thu-cuoi-chinh.json`. Pivot = giữa cạnh dưới (đáy hình thấp nhất của mỗi hàng).
- Ngựa dùng bụi trong ảnh nên không tung thêm bụi `puff()` khi chạy. Đứng yên giữ nhịp idle cũ (nghỉ 7 giây rồi mới cử động). Đánh/Lăn/Đỡ khi cưỡi vẫn khoá như cũ.
- Đã test: đứng + chạy hai hướng, bấm J/K khi cưỡi không ra đòn, phím M quay hết vòng, 0 lỗi console. Chưa thử điện thoại thật.
- `node tools/kiem_thu_node.js` đang lỗi sẵn (`NV` giả trong tool thiếu `CFG`), chưa sửa.


### Ghi chú ngựa thường: bắt điểm ngồi bằng chấm xanh + dùng nhân vật gốc (08/12/2026) - ĐÃ ĐẨY, ĐÃ TEST bằng Playwright, CHỜ NGƯỜI DÙNG DUYỆT
- Ảnh `assets/thu-cuoi/ngua-thuong.jpg` thay bằng bản có chấm tròn xanh lá trên yên (hàng 1 + hàng 2). Lưới 3x5, hàng 3 bụi/dấu chân.
- `game.js` `findSeatAnchors()` (gọi trong `gridSheet`): quét từng khung hàng đứng + hàng chạy, lấy tâm cụm xanh lớn nhất (G>=170, G hơn R và B >=50) làm Seat Anchor từng khung -> `meta.seat.dung/chay[khung] = [x, y]` (toạ độ ảnh). Sau đó xoá (alpha 0) mọi pixel xanh, viền JPG và lõi trắng trong chấm, cả đốm xanh lạc ở góc ảnh. Nền trắng vẫn tự xoá bằng `keyWhite`.
- `drawMounted()`: bỏ hẳn tư thế ngồi tạm (`sit`, bóng đùi, nhún tay `bob` cho ngựa). Gọi thẳng `rig.draw()` của nhân vật gốc ở trạng thái idle (giữ mũ/giáp/giới tính), giữa-đáy chân trùng Seat Anchor của khung hiện tại, vẽ đè lên ngựa, cỡ `sc: 0.78` (`thu-cuoi-chinh.json`, mục `ngua-thuong`). Người nhún theo bước chạy vì điểm neo mỗi khung khác nhau. Ngựa quay trái thì lật ngang cả ngựa, điểm ngồi và hướng mặt người.
- Chưa thử điện thoại thật. Chỉnh cỡ người: `sc`; nhích ngang: `offsetX` (theo cao thân ngựa).



### Ghi chú chỉnh ngồi ngựa thường (08/12/2026) - ĐÃ ĐẨY, CHƯA TEST TRONG GAME
- `game.js`: thêm hằng `MOUNT_SEAT_SINK = 8` (px thế giới ở `sc` 0.78, tự nhân theo `sc`): người ngồi hạ xuống so với chấm xanh để hông + chân lún vào lòng yên. Chỉnh 6-10 nếu cần.
- Khi cưỡi: `rig.draw(..., { bong: false })` + `nhanvat.js` cho `ve.bong = o.bong` => ẩn bóng đen dưới chân người; chỉ còn bóng dưới chân thú (vẽ trong `drawMounted`).


### Ghi chú chỉnh ngựa thường lần 2 (08/12/2026) - ĐÃ ĐẨY, ĐÃ CHỤP THỬ bằng Playwright, CHỜ NGƯỜI DÙNG DUYỆT
- Ẩn 1 chân người ngồi: `MOUNT_HIDE_LEG = 'P'` trong `game.js` (chân phía đầu ngựa; `'T'` = chân phía đuôi, `null` = hiện cả hai). `nhanvat.js` thêm tuỳ chọn `anChan` cho `draw`.
- Cỡ người ngồi `sc` của `ngua-thuong` giảm 0.78 -> 0.66 (`thu-cuoi-chinh.json`). Độ lún yên tự co theo `sc`.
- Người ngồi không còn nhấp nhô thở khi ngựa đứng yên (`draw` thêm `dung: true`); khi chạy vẫn nhún theo bước ngựa (điểm neo mỗi khung).
- (08/12/2026, lần 3) Đổi chân ẩn sang `MOUNT_HIDE_LEG = 'T'` (người dùng báo ẩn nhầm chân); `MOUNT_SEAT_SINK` 8 -> 14 (thực tế ~ +5px ở sc 0.66). Chưa test trong game.
- (08/12/2026, lần 4) Người ngồi lùi về phía đuôi: `offsetX` ngựa thường 0 -> -0.05 (~4px, tự đảo khi ngựa quay trái). Chưa test.
- (08/12/2026, lần 5) `sc` ngựa thường 0.66 -> 0.60 (người nhỏ lại). Độ lún yên cũng co theo sc (~10.8px). Chưa test.
- (08/12/2026, lần 6) Mặc giáp khi cưỡi vẫn thấy 2 chân (ảnh quần là lớp riêng): `nhanvat.js` cắt ảnh quần/áo bên chân bị ẩn (`anChan`) từ đáy thân trở xuống. Áp dụng cho mọi thú cưỡi. Chờ người dùng duyệt trong game.
- (08/12/2026, lần 7) Cỡ người ngồi không đổi theo zoom nữa: trước đây hệ số phóng bị làm tròn số nguyên nên zoom 0.55 người nhỏ xíu. Giờ khi cưỡi phóng mượt cùng thú (`draw` thêm `muot`), cỡ = như ở zoom 0.70 (`MOUNT_RIDER_SCALE` trong `game.js`). Chờ người dùng duyệt.
- (08/12/2026, lần 8) Phóng cả cụm ngựa thường + người ngồi 1.45 lần: `h` 80 -> 116 (`MOUNTS`), `sc` 0.60 -> 0.87 (`thu-cuoi-chinh.json`). Camera xa nhất / lúc vào game 0.60 -> 0.55. Chờ người dùng duyệt trong game.
- Đã test lần 8 (Playwright, zoom 0.55, DPR 2 và 1.5): 0 lỗi console. Người đi bộ bị làm tròn cỡ pixel theo máy (`Rig.draw`, khi không có `muot`) nên ở DPR 2 người cưỡi to hơn người đi bộ ~14%, DPR 1.5 nhỏ hơn ~15%. Chưa sửa, chờ người dùng quyết. Chưa thử điện thoại thật, chưa thử va chạm với ngựa to.
- (08/12/2026, lần 9) Người dùng chỉnh mức phóng cụm ngựa thường 1.45 -> 1.37 so với ban đầu: `h` 109.6, `sc` 0.822. Chờ duyệt trong game.
- (08/12/2026) VFX dấu chân ngựa thường: dấu in xuống đất mỗi 56 px, nằm dưới mọi vật, mờ dần trong 1.6 giây, tối đa 12 (`PRINT_*` trong `game.js`); bụi vẫn theo chân ngựa. Chờ duyệt trong game.
- (08/12/2026) Xoá hết thú cưỡi ngoài ngựa thường. Dấu chân lật lại theo chiều chạy (người dùng báo bị ngược). Chờ duyệt trong game.
- (08/12/2026) Viền đen quanh ngựa thường: hàm `outlineCell` + `MOUNT_OUTLINE_PX = 3`, `MOUNT_OUTLINE_RGB = [26,26,26]` (#1a1a1a) trong `game.js`, gọi trong `gridSheet` cho hàng đứng + chạy (KHÔNG viền hàng bụi/dấu chân), chạy trước khi đo thân nên chân vẫn chạm đất đúng. Chỉ vẽ phần ngoài hình, nằm trong ô khung. ĐÃ ĐẨY (commit e4d5375), ĐÃ TEST Playwright (đứng + chạy, 0 lỗi console, bụi vẫn trắng không viền). Chưa thử điện thoại thật. Muốn viền mỏng/dày hơn: chỉnh `MOUNT_OUTLINE_PX` (2 = mỏng, 4 = dày). Chờ người dùng duyệt trong game.
- (09/12/2026) Tốc độ ngựa thường tăng +20% -> +50% (`toc: 0.50` trong `MOUNTS`, `game.js`). Đã kiểm cú pháp, chưa test trong game, chờ người dùng duyệt.
- (09/12/2026) Sửa viền ngựa bị 'viền đôi' (người dùng chụp trên điện thoại, zoom 1.5): ảnh gốc có vòng sáng/xám nhạt loang từ nền JPG sát mép nên viền đen nằm ngoài vòng sáng. Thêm bước gọt vòng sáng trong `outlineCell` trước khi vẽ viền (`MOUNT_HALO_PASS` = 4 lượt, `MOUNT_HALO_MIN` = 150; điểm mép sáng hoặc xám nhạt ít màu thì bỏ). Đã kiểm ảnh sau xử lý (khung đứng + chạy): viền liền một nét. Chưa test điện thoại thật, chờ người dùng duyệt.
- (09/12/2026) Thêm Hổ thường `ho-thuong` theo mẫu ngựa (người dùng gửi ảnh): `h` 96 (cùng tỉ lệ pixel với ngựa), `toc` 0.50 (lấy theo ngựa, người dùng chưa chốt), `sc` 0.822, `offsetX` -0.05, `split` 0.41, `dau` 3 (khung lấy dấu chân), `domMin` 30 (xoá mẩu râu rời). Râu trắng mảnh bị mất do gọt viền. Phím M / nút Cưỡi: ngựa -> hổ -> xuống. Đã test Playwright (đứng, chạy 2 hướng, 0 lỗi console), chưa thử điện thoại, CHỜ NGƯỜI DÙNG DUYỆT.
- (09/12/2026) Thêm Voi thường `voi-thuong` và Sói tuyết thường `soi-tuyet-thuong` theo mẫu ngựa/hổ (người dùng gửi ảnh `voi-thuong.jpg`, `soi-tuyet-thuong.jpg`, khổ 1279x768, lưới 3x5, chấm xanh yên). Cùng tỉ lệ pixel với ngựa/hổ (~0,726): voi `h` 107.4, sói `h` 117.6; `toc` 0.50, `sc` 0.822, `offsetX` -0.05 (lấy theo ngựa, người dùng chưa chốt), `domMin` 30, `dau` 0. Ranh bụi/dấu chân `split`: voi 0.477, sói 0.36 (đo từ khoảng trống cột trong hàng 3). Phím M / nút Cưỡi: ngựa -> hổ -> voi -> sói -> xuống. Console: `__g.mount('voi-thuong')`, `__g.mount('soi-tuyet-thuong')`. ĐÃ ĐẨY.
- (09/12/2026) Sói tuyết thường (lông trắng/xanh nhạt) bị lỗi: gọt vòng sáng + `keyWhite` ăn mất lông trắng ở mõm, ngực. Thêm 2 tuỳ chọn riêng cho từng thú trong `MOUNTS` (thú khác không đổi): `haloMin: 235` (gọt vòng sáng chế độ nhẹ, chỉ bỏ điểm mép gần trắng, không gọt xám nhạt) và `soloEdge: true` (`keyWhite` chỉ xoá nền nối với mép ảnh, không xoá mảng trắng bị bao kín). Sói dùng cả hai. Đã test Playwright (đứng, chạy 2 hướng, phím M quay đủ vòng ngựa -> hổ -> voi -> sói -> xuống, 0 lỗi console): voi + sói viền liền, người ngồi đúng yên. Chưa thử điện thoại thật, CHỜ NGƯỜI DÙNG DUYỆT trong game (cỡ `h`, `toc`, `sc`, `offsetX` đang lấy theo ngựa).
- (09/12/2026) Thay sprite sheet Voi thường + Sói tuyết thường bằng bản vẽ lại (hàng 2 bản cũ lỗi): ảnh mới khổ 1344x756 (khung ~269x252), ghi đè `assets/thu-cuoi/voi-thuong.jpg`, `soi-tuyet-thuong.jpg`. Đo lại theo cùng tỉ lệ pixel với ngựa (~0,726): voi `h` 111.1, sói `h` 107.3. Hàng bụi đổi bố cục: voi `split` 0.44, `dau` 0; sói `split` 0.50, `dau` 1 (bụi nằm giữa khung, dấu chân bên phải). Giữ `haloMin` 235 + `soloEdge` cho sói. Đã test Playwright (đứng, chạy 2 hướng, phím M quay đủ vòng, 0 lỗi console). Chưa thử điện thoại thật, CHỜ NGƯỜI DÙNG DUYỆT.
- (09/12/2026) Thêm `HUONG-DAN-THEM-THU-CUOI.md` (cách thêm thú cưỡi từng bước, bảng thông số, bài học) + `tools/do_thu_cuoi.py` (đo `h`, `split` gợi ý, ảnh vạch) + `tools/test_thu_cuoi.py` (Playwright, tự bật máy chủ). **LỖI CHƯA SỬA: dấu chân của Hổ thường, Voi thường, Sói tuyết thường bị NGƯỢC** (người dùng báo, ngựa thường đúng). Nghi do `ctx.scale(-1, 1)` cố định trong `drawPrints` chỉ hợp ngựa; xem mục đầu của hướng dẫn. Người dùng sẽ nhờ Claude phiên sau sửa.
- (09/12/2026) **Đã sửa dấu chân ngược của Hổ/Voi/Sói.** Nguyên nhân: `drawPrints` lật ngang `ctx.scale(-1, 1)` cố định cho mọi thú, nhưng chỉ hình dấu móng ngựa trong ảnh gốc vẽ ngược chiều; dấu chân hổ/voi/sói/tê giác/gấu ngón đã quay sang phải (đúng chiều chạy). Sửa: cờ `dauLat` trong `MOUNTS` (chỉ ngựa `true`), `drawPrints` chỉ lật khi `p.lat`. Thú mới: ngón dấu chân quay sang phải thì KHÔNG cần `dauLat`. `window.__g.prints` mở thêm để dò khi `?dbg`.
- (09/12/2026) Thêm Tê giác thường `te-giac-thuong` (ảnh 1279x768, `h` 98.2, `split` 0.46, `dau` 1) và Gấu thường `gau-thuong` (ảnh khổ riêng 1248x832, `h` 107.0, `split` 0.41, `dau` 0; bụi và dấu chân chồng nhau nên đuôi bụi bị cắt nhẹ), cả hai `toc` 0.50, `sc` 0.822, `offsetX` -0.05, `domMin` 30. Phím M: ngựa -> hổ -> voi -> sói -> tê giác -> gấu -> xuống. Playwright: 0 lỗi console, người ngồi đúng yên. Người dùng đã duyệt trong game (09/12/2026).
- (09/12/2026) Thêm Ankylo thường `ankylo-thuong` (`h` 100.0, `split` 0.47, `dau` 3; ảnh gốc có vạch xám giữa các khung nên đã tô trắng các dòng y=254-257, 510-513), Bronto thường `bronto-thuong` (ảnh 1344x756, `h` 121.0 vì cổ cao, `split` 0.505, `dau` 4), Trike thường `trike-thuong` (`h` 104.0, `split` 0.47, `dau` 3). Cả ba `toc` 0.50, `sc` 0.822, `offsetX` -0.05, dấu chân ngón quay phải nên không `dauLat`. ĐÃ ĐẨY, CHƯA TEST, CHỜ NGƯỜI DÙNG TEST trong game. Phím M: ... -> gấu -> ankylo -> bronto -> trike -> xuống.
- (09/12/2026) THAY sprite sheet ngựa thường bằng bản thử mới `assets/thu-cuoi/ngua-thuong.png` (1254x1254, **4 cột x 4 hàng**: đứng / chạy / bụi cả khung / dấu móng 4 mức mờ dần; ảnh `.jpg` cũ đã xoá, còn trong git). Code hỗ trợ thêm: hàng `dau` riêng (`stampPrint`/`drawPrints` chọn khung theo tuổi dấu, in nguyên khung, xoay theo hướng chạy + `dauRot`), `buiK` (thu nhỏ bụi) + `buiX` (lùi bụi ra sau) trong `MOUNTS`. Ngựa: `h` 109.6 (đo giữ cùng bề ngang), `buiK` 0.55, `buiX` -0.30, `dauK` 0.45 (các số này ước lượng, CHƯA TEST, chờ người dùng chỉnh). Khung đứng có dấu `!` và vạch rung ở khung 2, 4 (đúng ảnh gốc). Thú khác không đổi.
- (09/12/2026) Chỉnh ngựa sheet mới theo người dùng: (1) khói thở khung chạy 3 tràn sang ô 4 nên bị cắt: thêm `grid.edges` (dời biên cột theo hàng, tâm ô danh nghĩa giữ nguyên) = `chay: [0,314,627,960,1254]`; (2) chạy quá nhanh: thêm `step` riêng cho từng thú (px đi được mỗi khung, mặc định `MOUNT_STEP_PX` 28), ngựa `step: 38`; (3) người ngồi tiến về phía đầu: `offsetX` ngựa -0.05 -> 0.02. ĐÃ ĐẨY, chờ người dùng duyệt.
- (09/12/2026) Sửa khói thở ở mũi ngựa (hàng chạy khung 3, 4) bị mất: khói trắng bị `keyWhite` coi là lỗ nền bao kín. Ngựa bật `soloEdge: true` + `haloMin: 235` (như sói). Đã xuất hàng chạy sau xử lý để kiểm: khung 3 khói đủ; khung 4 khói rất nhạt chỉ còn viền vòng (khá mờ, chấp nhận). Khung `grid.edges` vẫn giữ. ĐÃ ĐẨY, chờ người dùng duyệt.
- (09/12/2026) Người dùng chọn GIỮ KIỂU MỚI cho thú cưỡi và bảo xoá 8 con kiểu cũ: đã xoá hổ, voi, sói tuyết, tê giác, gấu, ankylo, bronto, trike (khai báo `MOUNTS`, mục `thu-cuoi-chinh.json`, ảnh `.jpg`). Các ghi chú cũ về chúng ở trên chỉ còn giá trị lịch sử. Sửa viền ngựa: bỏ `haloMin: 235` (làm sót vòng sáng, viền đen chồng lên viền sáng), thêm `puffMax: 6000` (bảo vệ khói thở rời khỏi bước gọt vòng sáng). Đã soi ảnh sau xử lý: viền liền, khói khung 3 còn trắng; khung 4 chỉ còn vòng viền mờ. Viết lại `HUONG-DAN-THEM-THU-CUOI.md` cho kiểu mới, viết lại `tools/do_thu_cuoi.py` cho bố cục 4x4 (báo hình tràn biên cột). ĐÃ ĐẨY, chờ người dùng duyệt trong game.
- (09/12/2026) Thêm lại 4 thú cưỡi theo KIỂU MỚI 4x4 (người dùng gửi sheet mới): Hổ thường `ho-thuong` (`h` 90), Voi thường `voi-thuong` (`h` 103), Sói tuyết thường `soi-tuyet-thuong` (`h` 86, `haloMin` 235 vì lông trắng), Trike thường `trike-thuong` (`h` 88). Cả bốn `toc` 0.50, `step` 38, `soloEdge`, `puffMax` 6000, `buiK` 0.55, `buiX` -0.21, `dauK` theo cỡ dấu (hổ 0.40, voi 0.37, sói 0.52, trike 0.49), `sc` 0.822, `offsetX` 0.02 (theo ngựa; các số `h`, `dauK` là ước lượng). Khói thở khung chạy 3 trùng cột với đuôi khung 4 nên không cắt thẳng được: viết `tools/chia_khung.py` (gán mỗi hình rời về đúng khung, ô rộng thêm 60 px mỗi bên) và đã chạy cho 4 ảnh, ảnh trong repo là bản đã tách (hổ/voi 1734x1254, sói/trike 2016x1024; không cần `edges`). ĐÃ ĐẨY, chờ người dùng test trong game.
- (09/12/2026) Người dùng bảo THAY con ngựa bằng Báo đốm tiền sử `bao-dom-tien-su-thuong` (ảnh 1536x1024, không tràn ô nên không cần `chia_khung`/`edges`; `h` 88 theo bề ngang, `buiK` 0.80 vì bụi nhỏ hơn, `buiX` -0.30, `dauK` 0.72 vì mỗi khung 4 dấu chân, `step` 38, `soloEdge`, `puffMax` 6000, `sc` 0.822, `offsetX` 0.02). Đã xoá ngựa (khai báo, mục json, ảnh). Mẫu tham khảo còn lại: hổ. Phím M: báo đốm -> hổ -> voi -> sói -> trike -> xuống. ĐÃ ĐẨY, chờ người dùng test.
- (09/12/2026) Theo người dùng: báo đốm to lên (`h` 88 -> 100) và XOÁ hổ, voi, sói tuyết, trike (khai báo, mục json, ảnh). Chỉ còn Báo đốm tiền sử. Trước khi xoá phát hiện lỗi trike: thân xanh lá bị `findSeatAnchors` xoá nhầm (xem cạm bẫy cuối `HUONG-DAN-THEM-THU-CUOI.md`). ĐÃ ĐẨY, chờ người dùng test.
- (09/12/2026) Báo đốm: bụi chạy lùi ra xa chân thêm chút theo yêu cầu: `buiX` -0.30 -> -0.40 (khoảng 18 px thế giới). Chờ người dùng test.
- (09/12/2026) THÊM HÀNG LOẠT 10 thú cưỡi kiểu mới 4x4: ngựa (`ngua-thuong`, bản mới), báo (`bao-thuong`, THAY báo đốm tiền sử cũ: đã xoá khai báo/json/ảnh), hổ răng kiếm, sói, heo rừng, gấu khổng lồ, tê giác (`rhino-thuong`), trike (bản xanh dương), lạc đà (đã `chia_khung` vì khói tràn ô), hươu sừng tấm. Tất cả `toc` 0.50, `step` 38, `soloEdge`, `puffMax` 6000, `sc` 0.822, `offsetX` 0.02; `h`, `buiK`, `buiX`, `dauK` tự đo theo công thức trong hướng dẫn (ƯỚC LƯỢNG, chưa nhìn trong game). Sói `haloMin` 235. ĐÃ ĐẨY, chờ người dùng test.
- (09/12/2026) Người ngồi lùi về sau khoảng 3,5 px thế giới cho cả 10 thú: `offsetX` mỗi thú giảm `3.5 / h` (offsetX tính theo `h`, nên mỗi con giảm một số khác nhau, từ 0.02 xuống quanh -0.005). Chờ người dùng test.
- (09/12/2026) Người ngồi lùi thêm 3,5 px nữa (tổng 7 px so với ban đầu): `offsetX` mỗi thú giảm thêm `3.5 / h`. Chờ người dùng test.
- (09/12/2026) THÊM NHÓM VIP 8 con (xem hướng dẫn). Sửa `findSeatAnchors` để nhận vòng yên theo màu vòng (thú xanh lá/chanh/ngọc như megalania, hổ bão tố không bị xoá). Thông số `h`, `buiK`, `buiX`, `dauK` tự đo, chưa nhìn trong game; `offsetX` -0.03, `sc` 0.822 như nhóm thường. 4 con tràn ô đã `chia_khung` (báo tuyết, sói lửa, magmasaur, megalania; magmasaur và megalania đổi từ jpg sang png). ĐÃ ĐẨY, chờ người dùng test.
- (09/12/2026) Nhóm VIP: manticore bị cục trắng ở đuôi (đuôi cuộn ôm nền trắng, `soloEdge` giữ lại). Tắt `soloEdge` cho 6 con có khói không trắng (sư tử dung nham, kỳ lân, sói lửa, magmasaur, megalania, manticore); chỉ báo tuyết và hổ bão tố giữ `soloEdge` (khói/thân trắng). Còn một mảng trắng rất nhỏ ở chân sư tử dung nham khung đứng, chưa xử lý. Chờ người dùng test.
- (09/12/2026) THAY ảnh Hổ bão tố VIP `ho-bao-to-vip` bằng sheet mới (jpg gốc 1254x1254 tràn biên cột ở khung 2, 4 nên đổi sang `.png` + `chia_khung` PAD 60 -> 1734x1254; tên file/id giữ nguyên). Số mới tự đo: `h` 148 -> 138, `buiX` -0.47 -> -0.34, `dauK` 0.64 -> 0.55, `buiK` 0.58; giữ `soloEdge` + `haloMin` 235. `sc`/`offsetX` không đổi. Playwright: chấm yên đủ 8 khung, 0 lỗi console, người ngồi đúng yên. Chờ người dùng test trong game.
- (09/12/2026) SỬA VIỀN SÁNG cho TẤT CẢ thú cưỡi (`outlineCell`, hằng `MOUNT_RIM_PX/MIN/SAT`): ảnh gốc còn 1 vòng điểm xám/trắng nhạt (kênh thấp nhất 115-165) sát mép thân, nằm giữa viền đen vẽ thêm và viền đen của ảnh, thành vệt sáng chấm chấm. Cách sửa: trong dải 2 px sát mép (không đụng cụm khói `puffMax`), điểm ít màu (kênh thấp nhất >= 115, chênh kênh <= 45) tô thành màu viền #1a1a1a thay vì xoá (xoá sẽ ăn vào lông trắng). Đã soi hổ bão tố, báo tuyết, ngựa, sói trên nền tối: viền đen liền. Nếu thấy thú nào bị tối mép quá: tăng `MOUNT_RIM_MIN` hoặc giảm `MOUNT_RIM_PX`. Chờ người dùng test.
- (09/12/2026) THÊM 5 THÚ CƯỠI SIÊU VIP (hư không, id đuôi `-sieuvip`, tím đen): `void-cosmic-dragon` (rồng), `void-abyssal-griffin`, `void-devourer-wyrm-beast`, `void-ocular-behemoth`, `void-rift-wolf-beast`; hiển thị "... SIÊU VIP". Cả 5 đều tràn ô (vòng xoáy/tia sét tím tràn sang khung bên VÀ hàng dưới) nên đổi jpg -> png rồi `chia_khung` bản mới: `python3 tools/chia_khung.py <png> 60 60 1 80` (tham số mới: ngưỡng mực 60, nối lỏng 1 lượt, VPAD 80 = gán hình theo cả HÀNG, ô cao thêm 80 px mỗi phía; ngưỡng/dilation mặc định cũ 25/3 làm griffin dính hết khung vào nhau vì vầng sáng nối). Không `soloEdge`/`haloMin` (thú tối, khói tím). Thông số tự đo, hệ số cỡ 1.1: `h` dragon 181, griffin 156, wyrm 126, behemoth 160, wolf 136; `toc` 0.50, `step` 38, `sc` 0.822, `offsetX` -0.03. Playwright: 0 lỗi console, người ngồi đúng yên, hết vòng xoáy lạc phía trên. CHỜ người dùng test cỡ/tốc độ/bụi/dấu trong game.
- (09/12/2026) SỬA 5 thú siêu VIP bị dính hiệu ứng khung hàng đứng vào hàng chạy: các mảnh vỡ nhỏ của vòng xoáy (hàng 1) bị tách khỏi vòng chính nên tâm rơi sang hàng 2 và bị gán nhầm (thấy vòng cung tím lơ lửng phía trên thú khi chạy). `tools/chia_khung.py` thêm tham số thứ 6 `BIG`: hình rời nhỏ hơn BIG px đi theo khung của hình LỚN gần nhất (trong 220 px). Lệnh dùng cho 5 con: `python3 tools/chia_khung.py <png> 60 60 1 80 2500` (làm lại từ ảnh gốc trong uploads). Đo lại `h`: dragon 181, griffin 154, wyrm 124, behemoth 161, wolf 139. Đã soi hàng chạy cả 5 con: sạch. Chờ người dùng test.
- (09/12/2026) Theo người dùng: hàng chạy của 5 thú siêu VIP (void-*-sieuvip) đổi khung chậm lại: `step` 38 -> 56 (khung đổi theo quãng đường đi; tốc độ di chuyển không đổi, chỉ chân/hiệu ứng nhấp nhô chậm hơn, ~0.68 lần). Chưa áp cho 18 thú cũ. Chờ người dùng test, nếu vẫn nhanh thì tăng tiếp (60-70).
- (09/12/2026) Theo người dùng: ĐỔI `step` của TẤT CẢ thú cưỡi (23 con) về 46 (cũ 38, siêu VIP tạm 56 bị cho là chậm quá): khung chạy đổi chậm lại ~0.83 lần, tốc độ di chuyển không đổi. Chờ người dùng test; nếu cần chỉnh riêng một con thì sửa `step` con đó trong `MOUNTS`.
- (09/12/2026) THÊM 2 THÚ CƯỠI SỰ KIỆN kiểu mới 4x4: Lân sư Tết `lan-su-tet-event` (đỏ vàng, lửa + bao lì xì) và Tuần lộc Giáng sinh `tuan-loc-giangsinh-event` (băng + quà). Cả hai sheet 1254x1254 có hiệu ứng tràn qua ô cột VÀ qua hàng, nên cắt bằng tool mới `tools/chia_khung_hang.py <gốc> <ra> ` (cắt theo KHE TRỐNG NGANG thật của từng hàng; hàng trên tràn xuống không bị gán sang hàng dưới, hàng bụi/dấu chân không dính vệt hiệu ứng hàng chạy). Cột không có khe trống thì cắt tại THUNG LŨNG MỰC theo TỪNG DẢI NGANG (mỗi hàng chia 4 dải, mỗi dải tự chọn khe trống gần biên nhất; đuôi lửa lân sư khung chạy 2 lấn sang khung 1 ở phía dưới còn đầu khung 1 chạm biên ở phía trên nên một đường cắt đứng không đủ), không gán theo lõi gần nhất (cách đó từng gán nhầm vệt băng bên trái khung chạy 2 sang khung 1). Tool chép NGUYÊN điểm ảnh (từng lọc điểm gần trắng làm mất ~78% khói tuyết hàng bụi của tuần lộc, đã sửa). Đã soi sheet sau xử lý của game (`__g.mountSheet`) cả 16 khung mỗi con: sạch. Ảnh trong repo là bản đã cắt (1734x1894). Thông số tự đo theo công thức trong hướng dẫn: lân sư `h` 167 (hs 1.1), `buiK` 0.58, `buiX` -0.49, `dauK` 0.63, `soloEdge`; tuần lộc `h` 155 (hs 1.0), `buiK` 0.56, `buiX` -0.42, `dauK` 0.56, `soloEdge` + `haloMin` 235 (lông trắng, băng nhạt). `toc` 0.50, `step` 46, `sc` 0.822, `offsetX` -0.03. Thêm tham số thứ 7 `LOW` cho `tools/chia_khung.py` (điểm mờ theo lõi gần nhất). CHỜ người dùng test cỡ/tốc độ/bụi/dấu/ngồi trong game.
- (09/12/2026) SỬA 5 thú SIÊU VIP (void-*-sieuvip): hàng bụi/dấu chân bị lỗi từ lần cắt cũ. Quy tắc `BIG` của `chia_khung.py` cho mảnh nhỏ đi theo hình lớn gần nhất đã gán 4 dấu chân (mảnh nhỏ) theo đám bụi nên bị DỜI LÊN 160 px, nằm lấn qua ranh ô: bụi cụt đáy, dấu chân cụt đỉnh/dính vào ô bụi (và mảnh hiệu ứng hàng trên dính khung chạy). Cách sửa: ghép ngược lại sheet gốc từ ảnh đã tách (mô phỏng ngược quy tắc BIG, vì ảnh gốc không còn), rồi cắt lại bằng `tools/chia_khung_hang.py` (cắt theo 4 hàng thật). Kích thước ảnh và hình học ô GIỮ NGUYÊN nên `MOUNTS`/`h`/`buiK`/`buiX`/`dauK`/chấm xanh không đổi. Đã soi sheet sau xử lý của game đủ 16 khung cả 5 con: sạch. Còn: trái cầu khung chạy 4 của wyrm bị cụt mép phải ảnh (do ảnh gốc), vài vạch nhỏ dưới sói khung chạy 2, 4 (từ ảnh gốc). Chờ người dùng test.
- (09/12/2026) SỬA wyrm siêu VIP `void-devourer-wyrm-beast-sieuvip` bị LEM hiệu ứng hàng trên khi chạy: vòng xoáy hàng ĐỨNG khung 4 tràn xuống 16 px qua biên hàng, để lại các đốm tím ở đỉnh ô hàng CHẠY khung 4 (y 0-8 trong ô, nằm trên đầu thú; đo bằng sheet sau xử lý của game: ô (1,3) chạm mép trên). Cách sửa: tô trắng vùng đỉnh ô hàng chạy khung 4 (x 1512-2016, y 416-516 của ảnh 2016x1664; thân khung chạy chỉ bắt đầu y_local >= 179 nên không ảnh hưởng). Hình học ô giữ nguyên nên `MOUNTS`/`h`/chấm yên không đổi. Đã đo lại cả 16 ô: không còn ô nào chạm mép trên. Còn (từ ảnh gốc, không phải lem): vòng xoáy khung đứng 4 và chạy 3 bị cụt phẳng ở đáy ô, trái cầu tím khung chạy 4 cụt mép phải. Chờ người dùng test.
- (09/12/2026) **ẢNH THÚ CƯỠI -> WEBP + XỬ LÝ SẴN, SỬA ĐƠ khi bấm Cưỡi / đổi thú.** Nguyên nhân đo được: `gridSheet` quét điểm ảnh sheet ~2000x1700 trên luồng chính, mỗi lần nạp thú đơ 320-1100 ms (máy chủ nhanh; điện thoại chậm hơn nhiều). Cách sửa: ảnh gốc 25 thú chuyển sang `assets/thu-cuoi-goc/` (không nạp), tool mới `tools/bake_thu_cuoi.py --q=90` chạy đúng pipeline của game rồi ghi `assets/thu-cuoi/<id>.webp` (nền trong suốt) + `<id>.json` (meta). Dung lượng game nạp 33,3 MB -> 7,2 MB. `game.js`: `mountSheet` chỉ nạp webp + json (ImageBitmap, giải mã ngoài luồng chính), giữ tối đa 3 sheet (`MOUNT_CACHE_MAX`, trước đây giữ vĩnh viễn ~13 MB/thú => ~330 MB nếu đổi hết 25 thú), nạp trước thú kế tiếp + thú đầu tiên lúc rảnh, `printCenters*` đổi sang `WeakMap`, thêm `window.__g.bakeMount` (chỉ cho tool bake). Đo Playwright quay vòng 25 thú: longtask từ 320-1100 ms xuống phần lớn 0 ms, tối đa ~50-90 ms ở sheet lớn (giải mã + tải GPU), thỉnh thoảng một cú ~200 ms (chưa rõ nguyên nhân, nghi GC); 0 lỗi console. Hình so với trước: kênh trong suốt giống hệt, màu lệch nhẹ do lossy q90 (soi viền wyrm: vẫn liền). Ảnh trong `assets/thu-vung/` (121 MB, game chưa dùng) CHƯA đổi, hỏi người dùng khi làm thú vùng. Chưa thử điện thoại thật, chờ người dùng test.

- (09/12/2026) NHÁY ĐỎ KHI BỊ THƯƠNG LÚC CƯỠI THÚ: khi `pl.act === 'hurt'` đang cưỡi, thú + người ngồi cùng nháy đỏ (cùng công thức/độ dài `HURT_T` 0,3 s của người đi bộ). `game.js`: `drawFlashed(level, fn)` vẽ vào lớp phụ rồi tô đỏ đúng hình bằng `source-atop` (nên giáp/mũ/thú đều đỏ, bụi + dấu chân không đỏ), `mountHurtFlash(q)`, `MOUNT_FLASH_RGB`. Thử bằng nút/phím H khi đang cưỡi. ĐÃ ĐẨY, CHỜ TEST + NGƯỜI DÙNG DUYỆT.
