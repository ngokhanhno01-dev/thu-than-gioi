# HƯỚNG DẪN LÀM VFX / KỸ NĂNG / HÀNH VI THÚ (trích nguyên văn từ `THEM-THU.md` cũ, đã xóa 15/12/2026)

Cả 6 vùng thú đã xong. File này chỉ giữ luật còn áp dụng khi nâng cấp VFX hoặc kỹ năng một thú. Bảng trạng thái cũ, đề xuất từng vùng, nhật ký ngựa: xem lịch sử git (`git show 695cecf:THEM-THU.md`).

### ♻️ LUẬT TẬN DỤNG ẢNH CÓ SẴN (người dùng chốt 11/12/2026, ĐỌC TRƯỚC KHI LÀM VFX)
**Ưu tiên ảnh có sẵn, chỉ vẽ bằng code khi trong kho không có.** Thứ tự tìm:
1. Hàng `vfx` (và khung đòn) trong sheet của CHÍNH con đó.
2. Hàng `vfx` của con KHÁC, ưu tiên cùng vùng; hợp màu, hợp chất thì mượn của vùng khác cũng được.
3. Vật thể, hiệu ứng của MAP vùng đó trong `assets/` (nấm, đá, gai, cây, xương, vũng, khói, lửa...), kể cả ảnh VFX dùng lúc dựng map.
4. Cuối cùng mới vẽ code (vùng đỏ, vòng sóng, vết nứt, hạt nhỏ).
Trước khi làm một vùng: ghép các ảnh trên thành một tấm để xem, rồi mới thiết kế. Mượn ảnh vẫn phải giữ mỗi con một phong cách riêng.

### 🎯 CHUẨN CHẤT LƯỢNG ĐÒN + VFX - ÁP DỤNG CHO MỌI THÚ VÀ BOSS Ở MỌI VÙNG (người dùng chốt 11/12/2026, ĐỌC KỸ TRƯỚC KHI LÀM)
**Vì sao có mục này:** người dùng nhận xét thú và boss ở các vùng sau (Rừng Rậm -> Núi Lửa) hầu hết đều RẤT ĐƠN GIẢN và giống nhau: đòn nào cũng là một vùng đỏ, một cái hình hiện ra, hết. Ví dụ đòn dậm chân chỉ thấy bụi bình thường; kỹ năng bắn thì chỉ thấy hình ở chỗ thú và ở điểm cuối, không thấy đạn bay. Người dùng muốn **mọi đòn đánh và kỹ năng phải CHI TIẾT, TỈ MỈ, NHƯ THẬT**, mỗi loài một cảm giác riêng, người chơi thấy mình phải thao tác tay (né, chạy, phản công). Quy tắc này áp dụng cho TẤT CẢ loại đòn (đánh thường, đòn nặng của boss, kỹ năng; dậm, đập, húc, lao, cắn, vồ, bắn, phun, quét, nổ, triệu hồi, buff...), không riêng loại nào.

**QUY TRÌNH MỖI VÙNG (làm từng vùng theo thứ tự, mỗi phiên một thú hoặc một nhóm nhỏ, người dùng duyệt mới sang tiếp):**
1. **Rà soát cả vùng:** lập bảng từng thú (đòn thường, đòn nặng nếu có, kỹ năng): nó đang làm gì, hình vùng đỏ gì, VFX gì. Chấm theo CHECKLIST dưới. Đánh dấu con nào đơn điệu, nhàm, giống con khác.
2. **Đề xuất thiết kế** cho từng con bị đánh dấu (ngắn gọn, tiếng Việt, dùng các khung ảnh có sẵn + VFX vẽ bằng code), gửi người dùng duyệt/sửa. Bảng gợi ý theo động tác nhìn từng khung ảnh (xem comment "Động tác" trong `thu.js`) và hàng VFX của sheet ảnh (cắt hàng 4/5 ra xem bằng PIL).
3. **Code + test + đẩy** (ĐẨY TRƯỚC, TEST SAU như mọi bước), cập nhật bảng, báo người dùng, dừng chờ duyệt.

**CHECKLIST (mỗi đòn nên đạt nhiều mục; đòn quan trọng/boss đạt gần hết):**
- **A. Báo hiệu rõ + hợp động tác:** hình vùng đỏ ĐÚNG với động tác (vung = quạt, húc/lao/bắn = dải, dậm/đập/nổ = vòng tròn, bắn nhiều tia = nhiều dải xòe quạt, mưa/nhiều điểm rơi = nhiều vòng nhỏ). Thời gian báo giữ theo `THU_BAO_HIEU_S` (người dùng cần thời gian kéo joystick).
- **B. Chuyển động thú có trọng lượng:** lấy đà (nén, lùi, ngửa, giơ), ra đòn có chuyển động thật (lao, nhảy, xoay, bật), hồi/hở sườn cho người phản công (có thể nảy lùi `nay`). Không đứng yên rồi chớp hình.
- **C. Đạn/đòn đi qua không gian, không dịch chuyển tức thời:** đạn BAY thật từ miệng/tay tới đích (`vfxBay`), đòn tầm xa có đường đi, nổ ở đích.
- **D. Tác động lên MÔI TRƯỜNG (phần người dùng nhấn mạnh):** đòn dậm/đập phải làm đất phản ứng, vd gai/đá/băng/nham THỒI LÊN từng vòng sóng theo từng khoảng cách, vết nứt lan ra từ chân, mảnh vỡ văng lên rồi rơi, bụi/cát/tuyết/bùn bắn theo môi trường của vùng, sóng xung kích hình vòng, đất còn dấu vết một lúc rồi mờ. Đòn lao để lại vệt (lá, bụi, nước, nham, băng) trên đường đi. Phun/bắn để lại vũng, vết cháy, vệt độc.
- **E. Dư âm + hạt:** sau đòn còn hạt bay/rơi (lá, bông, tia lửa, mảnh băng, cát, bào tử), tắt dần tự nhiên, không biến mất đột ngột. Dùng hệ hạt `hat` có sẵn.
- **F. Mỗi loài MỘT phong cách riêng:** cùng loại đòn (vd dậm) ở 2 con khác nhau phải khác nhau về hình, màu, hạt, nhịp. Không copy nguyên một khuôn cho nhiều con.
- **G. Có chiều sâu thao tác:** ưu tiên đòn chuỗi nhiều nhịp (`lien`), nhiều vùng đỏ (`tia`, sau này nhiều vòng nhỏ), đòn đổi hướng/khóa lại hướng giữa chừng, đòn 2 giai đoạn (buff rồi nổ)... để người chơi phải liên tục di chuyển. Mức khó tăng dần theo bậc vùng (Đồng Cỏ nhẹ, Núi Lửa dày); vùng đỏ phải luôn chừa khe để chạy.
- **H. Màu sắc + chế độ vẽ đúng:** vật đặc (bông, lá, bùn, đá, bong bóng) vẽ `source-over`; ánh sáng/lửa/ma pháp vẽ `lighter`. LƯU Ý: `lighter` trên nền cát/đất sáng làm hình bị NHẠT/ngả vàng (bong bóng xanh thành vàng): vật đặc phải `vfxThuong: true` (hoặc `B.roi`).
- **I. Không phá FPS điện thoại:** mảng cố định tái dùng, không tạo đối tượng mỗi khung, vẽ trực tiếp canvas, không `ctx.filter`, hạt giới hạn `hat` (~40/thú), thú ngoài màn hình không vẽ. Test 30 con vẫn mượt.
- **J. Không đổi luật cũ:** `THU_DAME_TEST = 0` (chỉ nháy đỏ + log `trúng`), vùng đỏ KHÓA vị trí lúc bắt đầu báo, lúc báo người không bị gì, chỉ lúc đòn ra mới kiểm trúng; vùng đỏ vẽ ĐÈ lên đất nhưng thú + người được vẽ lại lên trên (`veLai`).

**CÔNG CỤ ĐÃ CÓ TRONG `thu.js` (dùng lại, đừng viết lại; xem comment đầu bảng `LOAI`):**
| Khai báo | Việc làm được |
|---|---|
| `h`: `quat` / `dai` / `tron` / `tronNguoi` / `null` | hình vùng đỏ; `null` = hỗ trợ không vùng đỏ |
| `dong`: `lao` / `nhay` / `ngam` | thân chuyển động thật theo đòn; `giay` = thời lượng ra đòn riêng |
| `pha: {chuan, ra, ket}` | khung ảnh theo pha; `ketGiay` = thời lượng pha kết |
| `lien: [{}, {...}, ...]` | **ĐÒN CHUỖI**: nhiều nhịp, mỗi nhịp ghi đè một phần (`T` báo riêng, hình riêng, `pha` riêng), khóa lại hướng người mỗi nhịp, chỉ nhịp cuối có pha kết |
| `tia` + `goc` (chỉ `h:'dai'`) | **NHIỀU DẢI XÒE QUẠT** (vùng đỏ + kiểm trúng + VFX cho mọi dải) |
| `vfxBay: {k, s0?, xoay?, roi?}` | **ĐẠN BAY** dọc dải rồi nổ ở đầu xa; `xoay` = xoay theo hướng + ngang tầm miệng (mũi tên, cầu lửa); `roi` = bong bóng bay cung rồi rơi, vẽ đặc; `s0` = khung bắt đầu |
| `vfxCuoi` / `vfxTam` / `vfxHuong` / `vfxDap` | VFX ở đầu xa / ở tâm vòng / xoay theo hướng / ở điểm đáp; `vfxK` phóng to, `vfxA` độ đậm, `vfxThuong` vẽ đặc |
| `L.hat` (số ô hạt) + `hat: {kieu:'la'/'bong', n, mode:'quat'/'tia'/'tron'}` trong đòn | **HẠT** lá / bông bay có trọng lực + cản gió, rơi xuống đất nằm dẹt rồi mờ; `laLa: true` = rải lá dọc đường lao |
| `nay` | nảy lùi sau đòn (hở sườn) |
| `kn.xa: {cho, ...}` | đòn 2 giai đoạn: sau `cho` giây tự xả một đòn thứ hai (Cừu xả bông); `xaT` là giờ hẹn |
| `vetNham`, `cayCon` | vệt dung nham dọc đường lướt / cây con bắn bong bóng (đặc thù Núi Lửa, Đầm Lầy) |
**Chưa có, làm khi cần (vd đòn dậm chân):** `vfxGai`/`vfxNut` kiểu GAI/ĐÁ TRỒI LÊN theo vòng sóng + vết nứt lan + mảnh vỡ văng; sóng xung kích hình vòng; NHIỀU VÒNG ĐỎ NHỎ ngẫu nhiên rơi liên tục (thiên thạch rồng Núi Lửa); vết cháy/vũng còn lại trên đất; rung màn hình nhẹ. Khi thêm cơ chế mới: viết tổng quát (khai báo bằng dữ liệu trong `LOAI`), ghi vào bảng công cụ này, để thú khác dùng lại.

**CÁCH TEST (đã dùng 11/12/2026, chạy được):** `cd` vào repo, `python3 -m http.server 8123 &` (PHẢI bật lại trong CÙNG lệnh với lúc chạy test, máy chủ nền bị tắt sau mỗi lệnh); Playwright Python: mở `http://localhost:8123/index.html?dbg&khongdan`, chờ `window.__g && window.THU`, `g.killAll()`, `g.spawnBeast(id, g.pl.x+170, g.pl.y, -1)`, `THU.tuDanh=false`, `THU.tanCong(b, 'kn'|'danh'|'danh2'|'xa')`, chụp màn hình mỗi 150-300 ms và ghép ảnh để xem từng khung; kiểm `pageerror` rỗng. Hạt: `b.hatN` phải > 0 lúc có hạt.

**Mẫu đã làm (xem code làm gương):** Slime (3 dải xòe + bong bóng bay), Nai (`danh.lien` 2 nhịp, `kn.lien` 4 nhịp + vệt lá + 3 tia gió lá), Cừu (`nay`, `kn.xa` xả bông), Bọ Cạp Đuôi Độc / Rắn Hổ Mang / Boss Bọ Hung / Slime Pha Lê (`vfxBay xoay`).

**BẢNG RÀ SOÁN GỢI Ý (hình vùng đỏ hiện tại của đòn thường `danh` / đòn nặng `danh2` / kỹ năng `kn`, lập 11/12/2026; Claude phiên vùng nào thì rà lại thực tế bằng cách chạy từng đòn):**
- **Rừng Rậm:** heorung quat/dai · raptor dai/dai · soixam dai/tron · baoden quat/dai · boss-gaucodai quat,tron/tron(gầm) · boss-horankiem quat,tronNguoi/dai · boss-mangxa quat,dai/tron(siết) · boss-tinhlinhcothu quat,tron/hỗ trợ
- **Đầm Lầy:** cockhonglo dai/tronNguoi(nhảy) · ruada quat/tron · slimedoc tron/tronNguoi · chuongchuong dai/tron · hoaanthit quat/tronNguoi · boss-casau quat,dai/tron · boss-retdoc quat,dai/dai(mưa gai) · boss-vuanam quat,tron/tron · boss-hydra quat,quat/dai
- **Sa Mạc:** lacda dai/hỗ trợ · thanlan quat/hỗ trợ · dadieu dai/hỗ trợ · bocap quat/dai · slimecat tron/tronNguoi · ranhomang quat/dai · boss-giuncat quat,tron/tronNguoi(độn thổ) · boss-nhansu quat,dai/hỗ trợ · boss-bohung quat,dai/dai · boss-daibang quat,quat/tron
- **Núi Tuyết:** soituyet dai/hỗ trợ · voimamut quat/tron · tuanloc dai/quat · slimephale tron/dai · cutuyet dai/dai · caotuyet quat/dai · tinhlinhtuyet dai/tron · boss-rongbang quat,tron/dai · boss-gautuyet quat,tron/tron · boss-yeti dai,tron/dai · boss-phuonghoang quat,quat/tron
- **Núi Lửa:** chienma quat/dai · khunglongbasung quat/dai · tegiac dai/tron · slimedungnham tronNguoi/tron · thanglanbay quat/dai · kynhong quat/dai · chosan dai/quat · doilua dai/quat · boss-hoalong quat,tron/tronNguoi (thiên thạch: xem mục riêng ở dưới) · boss-golem dai,tron/tronNguoi · boss-trex quat,quat/tron · boss-tinhlinhhoaphuong quat,quat/tron
Đa số là 1 vùng đỏ + 1 hình VFX: đều cần được rà theo CHECKLIST, đặc biệt các đòn `tron` / `tronNguoi` (dậm, đập, nổ), nơi người dùng thấy thiếu chi tiết nhất.

## 🔁 LÀM LẠI KỸ NĂNG THÚ CHO ĐÚNG VAI TRÒ (người dùng chốt 10/12/2026) - ĐỌC TRƯỚC KHI LÀM BẤT KỲ 1b NÀO
**Lý do:** kỹ năng ghi trong `THIET_KE_THU.md` (và các `kn` đã khai báo trong `thu.js`) là làm đại, vì lúc đó định thú cưỡi và thú là MỘT. Giờ đã TÁCH: thú cưỡi riêng (xong, kiểu mới 4x4), thú vùng riêng. Sau này người dùng sẽ làm **cơ chế THÚ CƯNG: thú đi theo và hỗ trợ người chơi**. Vì vậy kỹ năng phải thiết kế lại cho hợp vai trò đó.
**Quy tắc cho mọi thú (làm ở bước 1b của từng vùng, và quay lại sửa cả thú đã khai báo):**
1. Mỗi loài có BỘ KỸ NĂNG gồm: đánh thường (khi theo người thì là **đánh thường phụ người chơi**), kỹ năng chủ động, và tùy loài có **BUFF** (tăng chỉ số) và/hoặc **DEBUFF** (gây hiệu ứng xấu lên kẻ địch).
2. **Kỹ năng có HAI CHẾ ĐỘ:** (a) thú hoang / chưa có chủ: dùng cho CHÍNH NÓ (vd tự buff bản thân) hoặc đánh người; (b) thú cưng đang theo người chơi: cùng kỹ năng đó nhưng tác động lên NGƯỜI CHƠI (buff người) hoặc lên kẻ địch (debuff), và nó đánh phụ theo người.
3. Ví dụ người dùng nêu: **Cừu Bông ở Đồng Cỏ** - khi hoang, kỹ năng là tự buff cho nó (lớp lông đệm giảm sát thương cho chính nó); khi theo người chơi, kỹ năng buff cho người chơi, và nó đi theo đánh phụ.
4. Khi làm 1b mỗi loài: nghĩ trước (a) vai trò (đánh phụ / buff / debuff / hỗ trợ), (b) kỹ năng ở chế độ hoang, (c) kỹ năng ở chế độ cưng, (d) động tác + hình vùng đỏ (theo B0+). Đề xuất cho người dùng DUYỆT trước, rồi mới khai báo. Không lấy nguyên kỹ năng cũ trong `THIET_KE_THU.md`.
5. Dữ liệu `hieu`/`moTa`/`tiLe` trong bảng loài phải phản ánh bộ kỹ năng mới (ghi rõ chế độ hoang / cưng). Hiệu ứng thật vẫn CHƯA áp (mục 5), cơ chế thú cưng cũng CHƯA làm: chỉ khai báo dữ liệu + phát hình + VFX.
6. **Thú đã khai báo cần làm lại kỹ năng:** Đồng Cỏ (nai, cừu, slime) và Rừng Rậm lượt 1-2 (heorung, raptor, soixam, baoden). Làm lại khi người dùng giao, không tự sửa trong phiên khác. Sau khi sửa, cập nhật `THIET_KE_THU.md` cho khớp.

## ⚠️ ĐỌC TRƯỚC KHI LÀM
1. Đọc `CLAUDE.md` + `BAN_GIAO_TOM_TAT.md` (mục 1 "Đẩy file lên GitHub": dùng `git` trong bash với token người dùng gửi trong chat, KHÔNG đẩy từng file bằng công cụ GitHub MCP). Chưa có token thì xin người dùng.
2. **Quy trình mỗi bước:** ĐẨY LÊN TRƯỚC, TEST SAU (Playwright `index.html?dbg` + `node tools/kiem_thu_node.js`), rồi CẬP NHẬT bảng trạng thái ở cuối file này (đã làm / chưa test / chưa làm), rồi mới báo người dùng. **Người dùng duyệt trong game xong mới sang bước kế.** Không gộp nhiều bước.
3. Người dùng làm trên điện thoại, hay hết quota: trả lời tiếng Việt, ngắn gọn, làm đúng yêu cầu, không tự đổi hướng.
4. Ảnh gốc (`assets/thu-vung/<vùng>/`) GIỮ NGUYÊN, game không tải thẳng (nặng ~2-3 MB mỗi ảnh). Dùng tool xử lý ra ảnh nhẹ (mục 2).
5. **Đọc mục "B0+. LUẬT HÀNH VI + ĐÒN CÓ CHUYỂN ĐỘNG" (người dùng chốt 10/12/2026)**: áp dụng cho MỌI thú sau này, nhất là phần tối ưu sprite sheet (thú sinh động, không gập khuôn, người chơi thấy mình thao tác tay).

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
