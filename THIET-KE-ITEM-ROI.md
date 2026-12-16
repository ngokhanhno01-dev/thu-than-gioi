# THIẾT KẾ ITEM RƠI + THỦ LĨNH (viết lại 16/12/2026, thay bản đầu cùng ngày; CHƯA CODE)

Đọc kèm: `CHE-TAO.md` (mục 1, 2, 4, 5: bảng thú rơi gì, icon), `THIET_KE_NGAY_DEM.md` (mục 4 tinh anh, 7b Huyết Thực), `THIET_KE_THU_CUNG.md`, `VIEC_TIEP.md`, `rot.js`.

## Đã có sẵn (KHÔNG làm lại)
- Rơi trang bị + trứng: `rot.js` (trang bị: thường 1%, tinh anh 10%, boss 20%; trứng 10 / 5 / 1%). Cách nhặt: cột sáng, nảy, giờ riêng rồi giờ chung, tự bay vào người.
- Vỏ Sò + Amber: `tien.js`. KN theo loại thú: `nhanKinhNghiem` (`game.js`).
- Tinh anh (chỉ ban đêm, bản "thủ lĩnh" của đàn): đã làm bước 4-7 của THIET_KE_NGAY_DEM.

## CHỐT 16/12/2026: GIỮ CẢ TINH ANH VÀ THỦ LĨNH
Thứ bậc: **thú thường < tinh anh < THỦ LĨNH < boss.** Tinh anh giữ nguyên mọi thứ đã làm. Thủ lĩnh là loại mới, mạnh hơn tinh anh.
- **Xuất hiện (người dùng chốt hướng này):** HIẾM, mỗi vùng chỉ vài con cùng lúc, có cả NGÀY lẫn ĐÊM, đứng giữa tâm đàn, chết thì hồi sinh lâu (đề xuất 10-15 phút, gần giống boss `BOSS_HOI_SINH_S`). Khác tinh anh ở chỗ không phụ thuộc đêm.
- **Chỉ số (đề xuất, chỉnh khi test):** HP x8, công x2, thủ x1,6, to x1,5 so với thú thường cùng loài (tinh anh hiện: HP x4, công x1,5, thủ x1,3, to x1,25). Kỹ năng nhiều nhịp hơn + 1 chiêu riêng. Ưu tiên làm nó ĐAU (công cao, chiêu khó né) hơn là chỉ trâu máu, vì người dùng thấy boss đánh quá lâu; đo thời gian giết khi test.
- **Phần thưởng (đề xuất):**

| | Tinh anh | Thủ lĩnh | Boss |
|---|---|---|---|
| KN | x8 | ~x11 | x15 |
| Trứng | 5% | ~3% | 1% |
| Trang bị | 10% | ~15% | 20% |
| Nguyên liệu thường | x2 | x3, chắc chắn có đồ hiếm của vùng | số lượng lớn |
| Lõi boss | không | không | chắc chắn 1 |

- **CHƯA CHỐT (dính thú cưng và các hệ khác, người dùng đã nhắc):** trứng thủ lĩnh có không + thú cưng nở ra có cộng chỉ số như tinh anh (+20%) không; Amber; hành vi trong Huyết Thực; chấm trên mini-map. Làm phần rơi trước, để trống các mục này.

## Phần còn thiếu: NGUYÊN LIỆU + LÕI BOSS
Bảng "thú nào rơi gì" đã có ở `CHE-TAO.md` mục 4, giữ nguyên. Hai tờ icon người dùng gửi 16/12/2026 (ĐÃ cắt vào repo + khai `balo.js` ngày 16/12/2026, bước 1 xong):
- Nền hồng (6): da thú, lông len, nanh + vuốt, thịt, vảy cứng, mảnh băng.
- Nền xanh (8): tim lửa, gel slime, túi độc, lõi rừng, lõi đầm, lõi sa mạc, lõi tuyết, lõi lửa. (Kế hoạch cũ ở `CHE-TAO.md` mục 5 có hắc diệm trong tấm này; thực tế thay bằng tim lửa, hắc diệm đã có icon quặng.)
- Lưu `assets/vat-pham/<tên>.png` (tên theo `CHE-TAO.md` mục 5: da-thu, long-len, nanh-vuot, thit, vay-cung, manh-bang, tim-lua, gel-slime, tui-doc, loi-rung, loi-dam, loi-sa-mac, loi-tuyet, loi-lua), khai ở `ICON` của `balo.js`, cắt bằng `tools/cat_icon_vat_pham.py`.
- Rơi vào BALO (không vào túi trang bị), dùng chung cơ chế nhặt của `rot.js`.
- Thú thường: số lượng 1-3 theo bảng mục 4 (số TẠM). Boss: lõi của vùng chắc chắn 1.
- Tinh anh x2, thủ lĩnh x3 số lượng. Huyết Thực: nhân đôi thêm (đề xuất, khớp "thưởng gấp đôi" ở mục 7b).

## Ý chưa chốt, người dùng chưa trả lời
- Thú dữ rơi đồ hiếm tốt hơn thú hiền (theo `tinh` dữ / hiền).
- Thưởng "hạ gọn" (giết không bị trúng đòn thì tăng nhẹ tỉ lệ đồ hiếm).
- Nấu thịt thành buff (`CHE-TAO.md` mục 4: thịt chưa có công dụng).

## Thứ tự làm
1. ~~Cắt 14 icon + khai `balo.js`.~~ XONG 16/12/2026 (`tools/cat_icon_vat_pham.py` thêm biến COT=3 cho tấm 3 cột).
2. ~~`rot.js`: rơi nguyên liệu theo bảng mục 4 + lõi boss, hệ số tinh anh / Huyết Thực.~~ XONG 16/12/2026 (commit a56c75f), CHƯA test trong game thật. Mỗi loại trong bảng rơi CHẮC CHẮN 1-3 cái (`NL_SL`, TẠM), tinh anh x2 (`HE_TINH_ANH`), boss chỉ rơi 1 Lõi của vùng. Nguyên liệu nằm đất không cột sáng, tự bay vào Balo sau 1 giây nếu chủ đứng trong 3 ô; lõi có cột sáng. Đầy chỗ trên đất (40) thì bỏ nguyên liệu cũ nhất trước. GIẢ ĐỊNH cần người dùng xác nhận: 'thú có lông' ở Núi Tuyết = Sói Tuyết, Voi Ma Mút, Tuần Lộc, Cáo Tuyết; 'thú lớn' ở Núi Lửa = Chiến Mã, Khủng Long Ba Sừng, Tê Giác, Chó Săn Địa Ngục. Huyết Thực x2 chưa gắn (đợi bước 8-9 của THIET_KE_NGAY_DEM).
3. ~~Thủ lĩnh: cờ spawn + chỉ số + kỹ năng + hồi sinh + phần thưởng.~~ LÀM 16/12/2026, CHƯA test trong game thật (người dùng bảo làm dù phần thú cưng / Amber chưa chốt). Chi tiết (số đề xuất, chỉnh ở hằng `TL_*` trong `thu.js`, `HE_THU_LINH` / `TL.thulinh` trong `rot.js`):
   - Là `b.ta = { h, tl: true }`: tái dùng toàn bộ hành vi tinh anh (hú gọi, đẩy lùi, hồi máu đàn nếu hỗ trợ, hào quang, không vào quảng trường). Tên 'Thủ Lĩnh · <loài>' màu hồng; to 1,5x.
   - Chỉ số: HP x8, công x2, thủ x1,6, tốc x1,15. Kỹ năng: bản tinh anh + CD giảm thêm 20%. CHƯA có chiêu riêng, CHƯA có nhịp nhiều hơn.
   - Xuất hiện: mỗi vùng chọn cố định vài đàn (Đồng Cỏ 1, các vùng còn lại 2; `TL_SO_DAN`), thủ lĩnh đứng tâm đàn, có cả ngày lẫn đêm, KHÔNG ngủ, KHÔNG tan lúc bình minh. Đàn có thủ lĩnh thì không sinh thêm tinh anh ban đêm.
   - Chết: hồi sinh sau 12 phút giờ thật (`TL_HOI_MS`), lưu localStorage `thu_thu_linh` nên tải lại trang không sống lại.
   - Thưởng: KN x11 (`game.js`), trang bị 15%, nguyên liệu x3, trứng 3% (người dùng chốt 16/12/2026). Vỏ Sò x14 (tinh anh x8, boss x25). Amber (`tien.js`, ĐỀ XUẤT, người dùng giao Claude đề xuất 16/12/2026): tỉ lệ rớt gấp đôi tinh anh cùng vùng (Đồng Cỏ 20% ... Núi Lửa 70%), số viên luôn bằng mức tối đa của loài (không vượt boss cùng vùng).
   - Trứng thủ lĩnh = như trứng tinh anh (cùng ảnh `-ta.webp`, cùng giờ ấp x2, rơi 3% so với 5% của tinh anh), tên 'Trứng <loài> (Thủ Lĩnh)'. Thú cưng nở ra: Máu / Công / Thủ +40% (`CUNG_TL_HE` trong `thu.js`, ĐỀ XUẤT; tinh anh +20%), dùng bản kỹ năng thủ lĩnh (CD giảm thêm), hiện nhãn 'Thủ Lĩnh' màu hồng ở màn Thú cưng / ấp trứng. Chưa có ảnh trứng riêng.
   - Sửa lỗi cũ trong `rot.js`: tên trứng tinh anh dùng `L.ten` đã có tiền tố 'Tinh Anh · ' nên không khớp bảng của `aptrung.js` (trứng tinh anh rơi ra sẽ không ấp được); nay dùng tên loài gốc.
   - Mini-map (`game.js`): chấm thủ lĩnh màu đỏ đậm (#8e0b0b), nhấp nháy như tinh anh.
   - Chưa làm: tự toả sáng ban đêm như tinh anh (không được yêu cầu), Huyết Thực (người dùng: làm khó, để sau).
Mỗi bước: đẩy trước, test sau, cập nhật file này, người dùng duyệt mới sang bước kế.
