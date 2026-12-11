# THÊM VŨ KHÍ VÀO GAME (nhánh `the-gioi-mo`) - kế hoạch từng bước, lập 11/12/2026

File này chia việc thêm vũ khí thành các bước nhỏ để người dùng duyệt trong game từng bước một.
Cùng kiểu với `THEM-THU.md`. Quy ước chung xem `CLAUDE.md`, `BAN_GIAO.md` (đọc kỹ mục "CÁCH ĐẨY FILE" và "Sở thích của người dùng"). Nhân vật: `nhanvat.js`.

## 📌 LUẬT LÀM VIỆC (người dùng chốt 11/12/2026)
1. **Mỗi bước một phiên.** Làm đúng MỘT bước, đẩy lên, báo, DỪNG chờ người dùng duyệt trong game rồi mới sang bước kế. Không làm gộp, không tự đổi hướng.
2. **ĐẨY LÊN TRƯỚC, TEST SAU** (git trong bash, 1 commit, token người dùng gửi trong chat, không ghi token vào file/commit). Mỗi lần đẩy cập nhật bảng trạng thái ở cuối file.
3. **Vệt chém + kỹ năng + nội tại: người dùng tự vẽ rồi gửi khi tới bước đó.** Claude KHÔNG tự bịa hình; tới bước thì xin ảnh. Chưa có ảnh thì chỉ làm phần khung (placeholder) và ghi rõ "chờ ảnh".
4. **Mỗi vũ khí khác nhau hoàn toàn** về: vệt chém, phạm vi, sát thương/chỉ số, tốc độ, kỹ năng, nội tại. Không copy một khuôn cho nhiều loại.
5. Tone dịu, không chói (xem `THIET_KE.md`). Không phá FPS điện thoại (mảng cố định, không tạo đối tượng mỗi khung, không `ctx.filter`).
6. **Làm thẳng vào game, KHÔNG làm trang test HTML.** Áp dụng cho mọi bước.

## 🖼️ KHO ẢNH ĐÃ CÓ (người dùng gửi 11/12/2026)
9 tấm, mỗi tấm 1536x1024, nền trắng, **11 bậc** xếp 2 hàng (hàng 1: 6 bậc, hàng 2: 5 bậc). Cùng thứ tự bậc ở cả 9 tấm:

| Bậc | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Chất liệu (người dùng CHỐT 11/12/2026, khớp bộ giáp) | Gỗ | Đá | Xương | Đồng | Bạc | Vàng | Kim cương | Lục bảo | Hắc diệm (obsidian) | Dung nham | Hư không (void) |

Tên file (đã nằm trong `uploads` của phiên đầu, **cần chép vào repo `assets/vu-khi-goc/`** ở bước 0): `khien.png, kiem.png, dao.png, riu.png, bua.png, thuong.png, cung.png, no.png, boomerang.png`.
Ghi chú hình: kiếm / đao / rìu / búa / thương đứng thẳng (đầu vũ khí hướng lên); khiên là mặt khiên nhìn thẳng; cung / nỏ / boomerang nằm dọc (cung: cánh cung dọc, dây ở bên trái). Ảnh đã có sẵn `assets/vu-khi/vu-khi.png` (bản cũ 1536x1024, chưa dùng trong code): hỏi người dùng còn dùng không, không thì bỏ (quy ước "sửa cái mới thì bỏ cái cũ").
Mỗi bậc nên có chỉ số tăng dần theo bậc (xem mục "CHỈ SỐ" cuối file, người dùng sẽ nói khi tới bước).

## 🧍 ĐIỀU CẦN BIẾT VỀ NHÂN VẬT TRƯỚC KHI GẮN (đọc từ `nhanvat.js`, `BAN_GIAO.md`)
- Dáng **Đi (6 khung) + Đánh (24 khung, `atkT` giây cho cả chuỗi)** là hình NGUYÊN cắt từ ảnh mẫu (`assets/nhan-vat/khung.js`, tool `tools/nv_cat_khung.py`), KHÔNG xoay / co bộ phận. Dáng **Đứng, Lăn, Đỡ, Thương, Chết, ngồi thú** ghép 7 mảnh (`bo-phan.js`).
- => Vũ khí **không thể cắm một điểm cố định** như dáng ghép mảnh: dáng cắt nguyên thì bàn tay đổi chỗ mỗi khung. **Phải có bảng điểm neo theo từng khung** (vị trí bàn tay + góc cán). Dáng ghép mảnh dùng `KHOP.tayCamT` có sẵn.
- Hình gốc nhân vật quay mặt sang TRÁI; nhìn phải thì lật ngang. Vũ khí phải lật theo.
- Nhân vật có mặc giáp / mũ / áo choàng (13 bộ): vũ khí vẽ SAU giáp (lên trên tay), trừ khi tay che vũ khí thì thứ tự lớp theo khung (có thể cần cờ "vũ khí nằm sau thân" cho vài khung).
- Nhịp đánh riêng cho từng vũ khí đã có chỗ sẵn: `inp.atkT` (game.js `ATK_T`, dòng ~1751 và ~3036). Tay không giữ `danhGiay = 0.6`.

---

# CÁC BƯỚC

## BƯỚC 0 - Chuẩn bị ảnh (chưa đụng game)
- [x] (xong) Chép 9 tấm ảnh gốc vào `assets/vu-khi-goc/`.
- [x] (xong) Viết tool `tools/vk_cat_anh.py`: tách từng bậc ra file riêng (nền trắng -> trong suốt, cắt sát), cùng một cỡ khung chuẩn cho mỗi loại vũ khí để gắn tay không bị lệch cỡ giữa các bậc. Xuất `assets/vu-khi/<loai>-<bac>.png` (99 file) + `vu-khi.js` (bảng kích thước, điểm cầm mặc định của từng loại).
- [x] (xong) Ghép thử 1 tấm xem (9 loại x 11 bậc) gửi người dùng xác nhận **thứ tự cắt** (tên 11 bậc đã chốt) trước khi sang bước 1.
- Duyệt xong mới sang bước 1.

## BƯỚC 1 - Điểm neo gắn vũ khí vào tay (làm chung cho mọi loại, chưa làm riêng loại nào)
- [ ] Mỗi loại vũ khí có **điểm cầm** (pixel trên ảnh vũ khí: chỗ bàn tay nắm) và **hướng cán** (góc). Khai báo trong `vu-khi.js`.
- [ ] Bảng **điểm neo bàn tay theo khung** cho: 6 khung Đi, 24 khung Đánh (hai đòn `atk1`, `atk2`), dáng Đứng và các dáng ghép mảnh (Lăn, Đỡ, Thương, Chết, ngồi thú). Dùng tool đo vị trí bàn tay từ `khung.js` (như `tools/nv_cat_khung.py`) rồi in bảng ra, không đo tay từng khung.
- [ ] Quy ước lớp: vũ khí vẽ trước / sau thân theo khung (cờ trong bảng neo). Lật ngang khi nhìn phải.
- **Làm thẳng vào game, KHÔNG làm trang test HTML** (không tạo `test-vu-khi.html`): người dùng xem và duyệt ngay trong game.
- [ ] Thử với 1 loại mẫu (Kiếm bậc 1) để duyệt điểm neo; duyệt xong mới làm các loại còn lại ở bước riêng.
- Cách trang bị (nút, ô đồ, đổi vũ khí) làm ở bước riêng sau khi neo xong, hỏi người dùng trước.

## CÁC BƯỚC CHO TỪNG LOẠI VŨ KHÍ (mỗi loại = 1 bước = 1 phiên)
Mỗi bước gồm **5 mục**, làm theo thứ tự, người dùng duyệt cả bước mới sang loại sau:
- **(a) Gắn vũ khí vào tay:** áp bảng neo bước 1 cho loại này; 11 bậc đều khớp; kiểm Đi / Đứng / Lăn / Thương / Chết.
- **(b) Tư thế đánh:** khung nhân vật khi đánh (lấy đà, vung / đâm / bắn, hồi), số đòn trong chuỗi (`atk1`, `atk2`...), nhịp `atkT` riêng. Nếu 24 khung Đánh có sẵn không hợp loại này thì xin người dùng ảnh mẫu dáng mới (không tự xoay bộ phận).
- **(c) Vệt chém:** hình vệt riêng của loại. **Chờ người dùng vẽ + gửi**. Vệt gắn vào đầu vũ khí, chạy theo cung vung, mờ dần.
- **(d) Phạm vi + tốc độ ra đòn:** hình vùng trúng (quạt / dải / tròn / tầm xa), tầm, góc, thời gian lấy đà - ra đòn - hở, khả năng đánh liên tục. Phải khác các loại trước.
- **(e) Kỹ năng:** nút Kỹ năng của loại này. **Chờ người dùng vẽ + gửi**, nói luật. Hồi chiêu, tiêu hao, VFX.
- **(f) Nội tại + chỉ số:** người dùng nói khi tới bước (sát thương, tốc độ, nội tại mỗi bậc...).
Nhớ: người dùng đã dặn **mỗi vũ khí có vệt chém / phạm vi / sát thương / tốc độ / kỹ năng / nội tại KHÁC NHAU**.

### BƯỚC 2 - Khiên (0)
Phạm vi + nhịp (bảng 🎯, ĐÃ DUYỆT): che quạt 120° phía trước, chặn trọn 1 đòn, hồi 5 s.
Khác các loại còn lại: là **đồ tay phụ để đỡ**, không phải để chém.
- (a) Gắn vào tay phụ (tay còn lại với vũ khí chính); lớp vẽ trước / sau thân theo dáng; mặt khiên nhìn thẳng nên cần góc nghiêng theo tay (xin người dùng nếu cần ảnh nghiêng).
- (b) Tư thế: giữ khiên (nút Đỡ có sẵn trong game: nối với dáng Đỡ), đập khiên (nếu có).
- (c) Vệt: vệt đập khiên / sóng chặn (chờ ảnh người dùng).
- (d) Phạm vi + tốc độ: góc che phía trước, thời gian giơ khiên, thời gian đỡ hoàn hảo (parry), giảm sát thương, đẩy lùi.
- (e) Kỹ năng (chờ ảnh), (f) nội tại + chỉ số.
- **NGƯỜI DÙNG ĐÃ CHỐT 11/12/2026:** khiên chỉ đi kèm **Kiếm, Đao, Búa, Rìu** (cầm một tay). **Thương là hai tay, Cung / Nỏ tầm xa: KHÔNG cầm khiên.** (Boomerang: chưa nói, hỏi lại khi tới bước Boomerang.)
- **Tay khiên = tay NGƯỢC với tay cầm vũ khí** (tay người dùng đã chấm ở bước 1 là tay cầm vũ khí). Cần chấm thêm điểm neo tay khiên + góc nghiêng cho từng dáng, như bước 1: Claude xuất ảnh lưới (chấm đỏ = tay vũ khí), người dùng chấm tay còn lại.
- Hướng khiên (người dùng chưa trả lời): tạm dùng ảnh nhìn thẳng, chỉ xoay theo góc tay, không bóp méo. Muốn ảnh nghiêng thì người dùng nói.

### BƯỚC 3 - Kiếm (1)
Phạm vi + nhịp (bảng 🎯, ĐÃ DUYỆT): quạt 120°, tầm 95 px, atkT 0.50 s, chạm 40%.
Cân bằng: tầm vừa, nhanh vừa. (a) cầm một tay (kèm khiên được), (b) chém ngang / chém chéo chuỗi 2-3 đòn, (c) vệt chém cong (chờ ảnh), (d) quạt vừa, (e) kỹ năng (chờ ảnh), (f) nội tại + chỉ số.

### BƯỚC 4 - Đao (2)
Phạm vi + nhịp (bảng 🎯, ĐÃ DUYỆT): quạt rộng 150°, tầm 90 px, atkT 0.55 s, chạm 45%.
Cầm một tay, lưỡi cong. (a)-(f) như khuôn trên; phải khác Kiếm rõ về vệt (chém kéo / bổ chéo) và nhịp.

### BƯỚC 5 - Rìu (3)
Phạm vi + nhịp (bảng 🎯, ĐÃ DUYỆT): quạt hẹp 80°, tầm 100 px, atkT 0.80 s, chạm 55%.
Nặng hơn Kiếm. (a)-(f) như khuôn trên: nhấn mạnh bổ xuống, ra đòn chậm hơn, sát thương lớn.

### BƯỚC 6 - Búa (4)
Phạm vi + nhịp (bảng 🎯, ĐÃ DUYỆT): vòng tròn đập tâm cách người 60 px, bán kính 55 px, atkT 1.10 s, chạm 60%.
Nặng nhất cận chiến, đòn đập vùng tròn / choáng. (a)-(f) như khuôn trên, liên hệ hệ thống vùng đập và rung đất sẵn có ở `thu.js` khi cần.

### BƯỚC 7 - Thương (5)
Phạm vi + nhịp (bảng 🎯, ĐÃ DUYỆT): dải thẳng dài 160 px rộng 36 px, atkT 0.80 s, chạm 50%.
Tầm xa nhất cận chiến, đòn đâm thẳng dạng dải. (a)-(f) như khuôn trên (vệt đâm, phạm vi dải dài hẹp). Nhân vật có dáng "Thương" tên trùng với trạng thái bị thương: đừng nhầm `hurt` với đòn thương.

### BƯỚC 8 - Cung (6)
Phạm vi + nhịp (bảng 🎯, ĐÃ DUYỆT): tầm 380 px, tên bay 650 px/s, trúng 1 con, atkT 0.45 s, thả dây 50%.
Tầm xa. Không có vệt chém: thay bằng **quỹ đạo mũi tên** (`vfxBay`-kiểu đạn bay thật). (a) cầm cung tay phụ, tay chính kéo dây (tư thế riêng, xin ảnh mẫu), (b) giương - thả, (c) vệt mũi tên + vệt nổ chạm (chờ ảnh), (d) tầm bắn, tốc độ bay, nhịp giương, (e) kỹ năng (chờ ảnh), (f) nội tại + chỉ số. Nhớ: cần mũi tên (hỏi có tiêu hao không).

### BƯỚC 9 - Nỏ (7)
Phạm vi + nhịp (bảng 🎯, ĐÃ DUYỆT): tầm 450 px, bay 1000 px/s, trúng 1 con, atkT 1.30 s, bắn 30%.
Tầm xa, bắn thẳng mạnh, nạp chậm. Khác Cung: nạp đạn, tia bắn thẳng, không giương tay. (a)-(f) như khuôn trên.

### BƯỚC 10 - Boomerang (8)
Phạm vi + nhịp (bảng 🎯, ĐÃ DUYỆT): tầm 300 px, đi 0.45 s + về 0.45 s, rộng 40 px, trúng đi và về, atkT 0.80 s (chưa về chưa ném).
Ném ra và **bay quay lại**: đòn trúng 2 lần (đi và về). (a) cầm một tay, (b) tư thế ném + đón, (c) vệt xoay (chờ ảnh), (d) tầm ném, đường bay cong, thời gian về; chưa đón lại được thì không ném tiếp, (e) kỹ năng (chờ ảnh), (f) nội tại + chỉ số.

---

## 🎯 PHẠM VI + NHỊP ĐÁNH (người dùng DUYỆT 11/12/2026; chỉ số thật làm sau)
Mốc đo trong code hiện tại: người cao ~55-60 px thế giới; tay không = `danhGiay 0.6` s (nhanvat.js) + quạt `HIT_R 70` px, nửa góc `NGUOI_NUA_GOC` 60° (= quạt 120°) ở thu.js; đòn chạm lúc 40% thời gian đòn (game.js). Lăn đi 250 px.
`atkT` = thời gian 1 đòn (cả chuỗi 24 khung) = hồi đòn. "Chạm" = lúc trừ máu (tỉ lệ trong atkT). Tầm xa: đạn bay thật, có tốc bay.

| Loại | Người dùng chốt | Hình vùng trúng | Tầm | atkT (hồi) | Chạm |
|---|---|---|---|---|---|
| Tay không | (có sẵn) | quạt 120° | 70 px | 0.60 s | 40% |
| Kiếm | gần, nhanh | quạt 120° | 95 px | 0.50 s | 40% |
| Đao | gần, nhanh | quạt RỘNG 150° (chém kéo) | 90 px | 0.55 s | 45% |
| Rìu | gần, trung | quạt HẸP 80° (bổ xuống) | 100 px | 0.80 s | 55% |
| Búa | gần, chậm | vòng tròn đập: tâm cách người 60 px, bán kính 55 px | ~115 px | 1.10 s | 60% |
| Thương | trung, trung | dải thẳng hẹp, rộng 36 px | 160 px | 0.80 s | 50% |
| Cung | xa, nhanh | mũi tên, trúng 1 con | 380 px, bay 650 px/s | 0.45 s | 50% (thả dây) |
| Nỏ | xa, chậm | tên nỏ bay thẳng, trúng 1 con | 450 px, bay 1000 px/s | 1.30 s | 30% (nạp sau khi bắn) |
| Boomerang | xa, trung | bay đi rồi về, rộng 40 px, mỗi chiều trúng mỗi con 1 lần | 300 px, đi 0.45 s + về 0.45 s | 0.80 s, nhưng chưa về thì chưa ném lại (thực tế ~1 s) | 40% |
| Khiên | đỡ 1 đòn | che quạt 120° phía trước khi giơ | - | chặn trọn 1 đòn rồi hồi 5 s (trong lúc hồi vẫn giơ được nhưng chỉ giảm sát thương như Đỡ hiện có) | - |

So nhịp (đòn/giây): Cung 2.2 > Kiếm 2.0 > Đao 1.8 > Tay không 1.7 > Rìu = Thương 1.25 > Boomerang ~1 > Búa 0.9 > Nỏ 0.77.
Gợi ý thêm cho khác biệt (chưa chốt): vũ khí nặng (Rìu, Búa) lướt khi đánh chậm hơn (`ATK_MOVE` 0.8 -> 0.5), Nỏ/Cung đứng yên lúc bắn.

## 📊 CHỈ SỐ (người dùng sẽ nói khi tới bước, chỗ này để điền)
Mỗi loại x mỗi bậc cần: sát thương, tốc độ đánh (`atkT`), tầm, kỹ năng (tên, hồi chiêu, hiệu ứng), nội tại. Đặt thành bảng dữ liệu một chỗ (`vu-khi.js`), không rải trong code.

## ❓ CÂU HỎI CHỜ NGƯỜI DÙNG (hỏi dần tới bước cần, không hỏi dồn)
- Bước 0: ~~xác nhận tên 11 bậc~~ (đã chốt 11/12/2026); bỏ `assets/vu-khi/vu-khi.png` cũ?
- Bước 1: cách trang bị / đổi vũ khí (nút nào, ô đồ nào); vũ khí hai tay hay một tay; có cầm khiên cùng không.
- Từng loại: ảnh vệt chém, ảnh kỹ năng, nội tại, chỉ số.

## 📍 BẢNG TRẠNG THÁI
| Bước | Nội dung | Trạng thái |
|---|---|---|
| 0 | Cắt ảnh 9 loại x 11 bậc | **ĐÃ LÀM 11/12/2026, chờ duyệt trong repo**: gốc `assets/vu-khi-goc/`, 99 ảnh `assets/vu-khi/<loai>-<01..11>.png` (nền trong, cùng cỡ khung mỗi loại, giữa ngang sát đáy), `assets/vu-khi/vu-khi.js`; chạy lại bằng `python3 tools/vk_cat_anh.py [thư mục xem]` |
| 1 | Điểm neo gắn vũ khí vào tay | **XONG, người dùng duyệt 11/12/2026**. Người dùng bỏ trang test, làm thẳng vào game. Xong dáng Đứng: người dùng chấm neo `KHOP.vkCam = [-7, -6.2]` + hướng `KHOP.vkGoc = -65` (~25° chếch lên về phía mặt, đã chúi xuống từ -50 theo người dùng, 2 hướng chung, phải = lật) trong `nhanvat.js`; `veVuKhi` vẽ SAU thân (tay che chuôi), đi theo ma trận tay (Đỡ/Thương/Lăn/Chết theo luôn). Điểm cầm loại: `cam` trong `tools/vk_cat_anh.py` -> `vu-khi.js` (mới có kiếm `[0.5, 0.817]`, cao 22 hạt). `game.js` tạm `rig.setVuKhi('kiem', 1)` để duyệt. **Đi: ĐÃ LÀM 11/12/2026 (chưa test trình duyệt, chờ duyệt)**: người dùng chấm neo tay trên ảnh lưới cho 5/6 dáng Đi, gạch bỏ dáng DI-4 (khung 14-17). Bảng neo viết tay ở `assets/vu-khi/neo.js` (`VK_NEO.di[chỉ số dáng] = [x, y]` hạt, gốc = điểm đứng, hình quay trái; `goc` = -65 dùng chung vì người dùng chưa chấm hướng cán riêng; `diBo = [3]`). `nhanvat.js`: `veDang` vẽ vũ khí DƯỚI ảnh dáng (tay che chuôi) bằng `veVuKhiTai`; `tuTheDi` bỏ DI-4 khỏi chu kỳ (khung 14-15 giữ dáng 3, khung 16-17 sang dáng 5). Ảnh DI-4 CHƯA xoá khỏi `khung.png/khung.js` (xoá khi làm lại sprite sheet, vì ảnh trang bị `assets/trang-bi/*` đánh số theo chỉ số dáng, phải chạy lại `tools/nv_trang_bi_khung.py`). **Đánh: ĐÃ LÀM 11/12/2026 (chưa test trình duyệt, chờ duyệt)**: người dùng xếp lại thứ tự 8 dáng Đánh + chấm neo. `VK_NEO.danhThuTu = [10,11,12,6,7,8,9,13]` (mỗi dáng giữ số khung gốc, tổng 24), `tuTheDanh` đọc theo thứ tự này (`DANH_SEQ`). Neo `VK_NEO.danh` cho dáng 10, 11, 6, 8, 9; dáng 12, 7, 13 không chấm = ẩn kiếm (KHÔNG xoá ảnh). `VK_NEO.danhGoc[6] = 138` (kiếm chĩa xéo xuống ra sau theo đường người dùng vẽ), các dáng khác dùng `goc`. **CHƯA: lúc cưỡi thú (ẩn).** Chưa test trình duyệt (Playwright bị chặn trong phiên). |
| 2 | Khiên | **ĐANG LÀM 11/12/2026**: đã chốt loại đi kèm + tay phụ (xem mục BƯỚC 2). Đã xuất ảnh lưới Đi (dáng 0,1,2,4,5) + Đánh (dáng 6-13) để người dùng chấm tay khiên. **CHỜ người dùng chấm neo** rồi mới gắn vào game. Chưa sửa code. |
| 3 | Kiếm | chưa làm |
| 4 | Đao | chưa làm |
| 5 | Rìu | chưa làm |
| 6 | Búa | chưa làm |
| 7 | Thương | chưa làm |
| 8 | Cung | chưa làm |
| 9 | Nỏ | chưa làm |
| 10 | Boomerang | chưa làm |
