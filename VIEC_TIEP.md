# VIỆC TIẾP (bàn giao 15/12/2026). Đọc sau BAN_GIAO_TOM_TAT.md.

## Vừa xong (đã đẩy, chơi thử bằng Playwright không lỗi)
- Màn Nhân Vật `hoso.js` (chỉ số bên trái, nhân vật + cấp + KN bên phải).
- Trứng rơi theo loài: thường 10%, tinh anh 5%, boss 1% (`rot.js` roiTrung), vào Balo. Ảnh `assets/trung/` sinh bằng `tools/ghep_trung.py` (ghép ĐẦU thú).
- Ấp trứng `aptrung.js` ở NPC Người nuôi thú cưng: 3 ổ, phút ấp ở `PHUT`, trứng cắt bỏ đế nằm trong ổ (người dùng khen ổn). Thú nở vào `PET.ds`, CHƯA có màn xem.

- 15/12: bước 1 màn Thú cưng `thucung.js` (icon chân thú / phím P): lưới thú, Mang theo / Cất về (`PET.mang`), nút TẠM "Nhận thú thử" (`PET.thuThu`, xóa khi duyệt), nút "Thông tin" (vai trò + kỹ năng cưng). XONG, CHỜ DUYỆT.

- 15/12: thú cưng có thanh KN + lên cấp (người dùng yêu cầu thêm sớm): `PET.nhanKN` / `PET.xpCan` trong `aptrung.js`. Mốc lên cấp giống hệt người chơi theo cấp thú: 100 x 1,15^(cấp-1) (người dùng yêu cầu đồng bộ, bỏ mốc 30); con đang mang nhận ĐÚNG số KN người chơi nhận (người dùng chốt); trứng đang ấp hiện ở ổ ngoài map, chỉ chủ thấy (`APTRUNG.veNgoai`). CHỜ DUYỆT. Bước 4 còn lại: chỉ số tăng theo cấp.

- 15/12: người dùng duyệt giữ tỉ lệ phẩm, F 80% mỗi bậc +10%, thú cưng không chết. Bước 2 thú đi theo đánh: khối "THÚ CƯNG ĐI THEO" trong `thu.js`. XONG, CHỜ DUYỆT. Tạm: boss cưng công/thủ x boss;

- 15/12: bước 3 kỹ năng thú cưng cho 33 loài thường (`thu.js` khối "KỸ NĂNG THÚ CƯNG"). XONG, CHỜ DUYỆT. Boss: đã làm theo vai trò (người dùng duyệt 15/12), `knThu` / `cungBoss`. Tạm: Bỏng % máu có trần; giảm hồi máu chưa tác dụng.

- 15/12: pet tinh anh Máu/Công/Thủ +20%, hồi kỹ năng nhanh 25%, phẩm như thường (người dùng duyệt).

## VIỆC KẾ TIẾP (người dùng chốt 15/12, đọc trước)
**THÚ CƯNG LÀM LẠI (15/12, người dùng chốt, CHỜ DUYỆT trong game):** giống 100% thú hoang (máy đòn `duoi` / `capNhatDon` / `ve`, khối "THÚ CƯNG" trong `thu.js`); thân thường 40 / tinh anh 50 / boss 60, vùng đòn 60 / 70 / 90 (`CUNG_CAO` / `CUNG_VUNG`); chạy +15%; vùng xanh, trúng mọi thú trong vùng, thú hoang né được; kỹ năng = `kn` hoang, phần hỗ trợ dùng lên chủ; hồi máu dùng ngay khi chủ tụt máu. `kn.cung` trong bảng loài KHÔNG còn dùng (ghi đè mục "0. SỬA THÚ CƯNG" bên dưới).

0. SỬA THÚ CƯNG (XONG 15/12, CHỜ DUYỆT trong game):
   - Thú đứng quá gần, người đứng yên thì thú đè lên người -> đứng xa ra (`capNhatCung` trong `thu.js`, điểm theo chủ `pl.x - face*45`).
   - Đòn của thú cưng phải có VÙNG PHẠM VI như thú hoang nhưng màu XANH LÁ (vùng đỏ của thú hoang: `datVung` / `veVung`).
   - Thú không chết: nút Thông tin BỎ Máu và Thủ (giáp), chỉ hiện Công + kỹ năng (`thucung.js`).
   - Tự đánh con nào gây sát thương cho chủ; ƯU TIÊN con chủ đang đánh (A đánh người, người đánh B -> thú đánh B). Hiện `cungMuc` chỉ đặt khi chủ đánh trúng (`trungDon`); thêm nguồn từ `danhTrung`.
   - Kỹ năng HỒI MÁU cho chủ: thấy chủ tụt máu là tung ngay (không cần đang đánh; vẫn theo hồi chiêu). Loài có `hoiMauGiay` (lạc đà, boss hỗ trợ), xem `capNhatKnCung` trong `thu.js`.

1. TIỀN TỆ + THƯỞNG (XONG 15/12, CHỜ DUYỆT): `tien.js` (ảnh `assets/ui/tien-*.png`, `khung-tien.png`). Vỏ Sò theo cấp thú (~2 + 0,2 x cấp; tinh anh x8, boss x25). Amber: thường không rớt; tinh anh tỉ lệ 10-35% theo vùng, số viên theo loài (slime 1, cừu 1-2, nai 2-3 ... `THU_TU` trong `tien.js`); boss = số cao nhất của tinh anh vùng đó. KN (`nhanKinhNghiem`, `game.js`): con cùng cấp = xpCan / (5 + 0,6 x (cấp-1)); tinh anh x8, boss x15. BỎ "Tinh Hoa". Boss hồi sinh 15 phút (`BOSS_HOI_SINH_S`, `thu.js`), chữ đếm ngược nổi ở chỗ boss đứng (`veHoiBoss`). CHƯA có chỗ tiêu tiền (hỏi người dùng; `TIEN.tru`), chưa lưu game.

## Thứ tự việc (mỗi bước một lượt, người dùng duyệt mới qua bước sau)
1. Màn Thú cưng (icon chân thú ở thanh dưới, ô 4 `thu-cung`): xem `PET.ds`, chọn 1 con mang theo. Có nút tạm "Nhận thú thử" để test nhanh.
2. Thú đi theo: nhỏ còn 50% so với gốc, đánh mục tiêu người chơi đang đánh; người chơi chạy thì thú vẫn đánh tới khi con kia bỏ cuộc về nhà. Sức mạnh theo đặc tính + chỉ số RIÊNG của loài (KHÔNG theo % Công người), cấp khi nở: Đồng Cỏ 1, Rừng 16, Đầm 31, Sa Mạc 46, Tuyết 63, Lửa 81.
3. Kỹ năng thú cưng (dữ liệu `kn.cung` đã khai báo trong `thu.js`; boss chưa có kỹ năng cưng -> phải đề xuất).
4. Thú cưng lên cấp như nhân vật.
5. Vật phẩm ấp trứng boss (người dùng dặn: để sau, hiện chưa có nhiều).
6. Xong bước 6 ngày đêm: KN x8 + Tinh Hoa cho tinh anh.
7. Cân boss (người dùng thấy đánh quá lâu).
8. Cường hóa trang bị.
9. Kỹ năng nhân vật: từ thông thạo cấp 20, mỗi cấp sau được 1 điểm; điểm nâng kỹ năng, tối đa x2 (200%) khi cấp 100.
10. NPC phù phép: mỗi vũ khí / giáp tối đa 3 lần, tăng chỉ số hiện tại (không tính nội tại).
11. NPC khảm Rune: công, thủ, chí mạng, xuyên giáp, tốc chạy, choáng, hồi máu...
12. Huyết Thực + các nút chức năng còn lại.
13. LƯU GAME: CUỐI CÙNG (người dùng muốn tải lại là reset để test).

## Chưa chốt (hỏi người dùng)
- Tỉ lệ phẩm thú (đang tạm trong `aptrung.js`): F30 E22 D16 C12 B9 A5,5 S3 SS1,6 SSS0,7 EX0,2.
- Hệ số chỉ số theo phẩm (đề xuất: F 80% chỉ số gốc, mỗi bậc +10%, EX 170%).
- Thú cưng có chết không (Claude đề xuất không chết, người dùng chưa trả lời).
- Solo 1 boss nên mất bao lâu (đề xuất 1-2 phút); xin người dùng số Công trên màn Nhân Vật.

## Cấp thú cưng (15/12, người dùng chốt, thay mọi mục KN thú cưng ở trên)
Cấp CỨNG: nở ra ngẫu nhiên trong khoảng cấp của loài (`THU.capNo`), KHÔNG có KN. Nâng cấp thú cưng bằng Amber: XONG 17/12, CHỜ DUYỆT. NPC Người nuôi thú cưng mở màn nâng cấp (`thucung.js` `mo(true)`); giá = ceil(cấp/5) Amber, thành công 100%, không vượt cấp nhân vật (người dùng chốt).

## Thú cưỡi (17/12)
Tốc chạy riêng từng con trong `MOUNTS` (người dùng chốt): thường +40..60%, VIP +80..100%, siêu VIP +115..130%, sự kiện +90%. Gacha XONG, CHỜ DUYỆT: `thucuoi.js`, NPC Chủ trại thú cưỡi. Vòng Thường 30 (3% ra VIP), VIP 150 (2% ra Siêu VIP), Siêu VIP 500; trùng hoàn 1/3; Ngựa thường có sẵn; thú sự kiện không quay; chưa lưu game.
