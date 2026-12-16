# THIẾT KẾ ITEM RƠI CHO THÚ VÀ BOSS (đề xuất 16/12/2026, CHƯA CODE)

Trạng thái: khung thiết kế, chờ người dùng duyệt. Các con số là đề xuất, chỉnh khi test.

## 1. Ba tầng rơi
- **Thường:** thú nào cũng rơi, 1-3 cái, là nguyên liệu cơ bản của vùng (da, lông len, thịt, gel slime, vảy cứng, mảnh băng...).
- **Hiếm:** tỉ lệ thấp (khoảng 5-15%), chỉ thú dữ hoặc THỦ LĨNH rơi (nanh/vuốt, túi độc, tim dung nham...).
- **Lõi boss:** boss rơi chắc chắn 1 lõi của vùng, kèm nguyên liệu số lượng lớn.

## 2. Dữ / hiền
Dùng sẵn `tinh` trong `thu.js`. Thú hiền (Nai, Cừu): rơi nhiều thịt, da, lông, không có đồ hiếm. Thú dữ (Slime, Sói, Raptor...): rơi ít hơn nhưng có đồ hiếm. Người chơi cân nhắc giữa an toàn và phần thưởng.

## 3. THỦ LĨNH (thay cho "tinh anh", người dùng chốt 16/12/2026)
- Thỉnh thoảng một con trong đàn là thủ lĩnh: to hơn, viền sáng, rơi gấp đôi, tỉ lệ đồ hiếm cao hơn.
- LƯU Ý: khái niệm thủ lĩnh sẽ dính tới thú cưng và nhiều đường chức năng khác sau này. Vì vậy ở bước item rơi CHỈ làm một cờ `thuLinh` trên con thú được sinh ra (+ hệ số rơi), KHÔNG gắn thêm cơ chế nào khác. Chỉ số, tỉ lệ xuất hiện, hình dạng chốt sau cùng với phần thú cưng.

## 4. Thưởng "hạ gọn"
Giết mà không bị trúng đòn nào thì tăng nhẹ tỉ lệ đồ hiếm. Hợp với tinh thần né vùng đỏ.

## 5. Thịt và nấu ăn
Thịt hiện chưa có công dụng. Đề xuất bếp ở làng: mỗi loại thịt nấu ra một buff ngắn (vd Sói tăng tốc đánh, Lạc Đà tăng tốc chạy, Nai hồi máu). Chưa chốt, làm sau khung rơi.

## 6. Nối với chế tạo vũ khí / giáp
Bậc cao cần: 1 nguyên liệu thường của vùng + 1 đồ hiếm + 1 lõi boss. Cách ghép bậc với vùng sẽ chốt cùng bảng chỉ số vũ khí.

## 7. Cảm giác nhặt đồ
- Đồ bắn ra theo cung parabol (dùng lại độ cao `z` + bóng đất).
- Viền sáng dưới đồ theo độ hiếm (trắng, xanh, tím, vàng); lõi boss có cột sáng nhỏ.
- Tự hút về người trong khoảng 60 px; nằm đất khoảng 60 giây rồi nhấp nháy trước khi biến mất.

## 8. Ảnh icon đã có
- Nền hồng (6): da, lông len, nanh trắng + vuốt đen, thịt, vảy cứng, mảnh băng.
- Nền xanh (8): gel slime, túi độc, tim dung nham, 5 lõi theo vùng (cần người dùng xác nhận cách đọc).
- Mỗi loại 1 icon dùng chung mọi vùng, phân biệt bằng tên + viền phẩm; chỉ vẽ thêm khi muốn món độc quyền.

## 9. Việc tiếp theo
1. Người dùng duyệt khung này.
2. Gán từng loài và từng boss (bảng loài -> nguyên liệu thường / hiếm / lõi).
3. Code rơi + nhặt, đẩy trước test sau.
