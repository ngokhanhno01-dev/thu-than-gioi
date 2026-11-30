# CHECKLIST KIỂM THỬ ĐĂNG NHẬP + LƯU ĐÁM MÂY (BƯỚC 4)

Cần 2 thiết bị (A, B) hoặc 1 điện thoại + 1 máy tính (Chrome). Có mạng, cùng mở bản `demo-thu-moi`.
Xem dữ liệu đám mây: Firebase Console → Firestore → `saves` → (uid) → trường `moi` (có `t`, `dev`, `keys`).
Mỗi mục ghi ✅/❌ và chụp màn hình nếu lỗi.

## 1. Khởi động & đăng ký mới (máy A)
- [ ] Mở app: màn tải dữ liệu → màn chờ chạy đủ 100% → MỚI hiện khung Đăng nhập (không hiện sớm, không hiện ô trơ khung).
- [ ] Trong lúc chưa đăng nhập, chạm màn chờ KHÔNG vào được game.
- [ ] Đăng ký tài khoản mới (a-z, 0-9, _), đặt biệt danh → vào video giới thiệu (lần đầu) → chạm vào game.
- [ ] Qua màn chọn nhân vật + chọn thú đầu (lần đầu duy nhất).
- [ ] Chơi một chút (nhận thú, đổi tiền/đồ). Đợi ~1 phút hoặc ẩn app → trong Console thấy `saves/{uid}.moi` có `keys` (có `ttg_moi_starter_v1`).

## 2. Mở lại cùng máy (A)
- [ ] Vuốt tắt hẳn app rồi mở lại: PHẢI đăng nhập lại (tên tài khoản điền sẵn).
- [ ] Đăng nhập xong: KHÔNG hỏi lại nhân vật, biệt danh, chọn thú; KHÔNG xem lại video; tiến trình đúng như lần trước.
- [ ] Trang tự nạp lại tối đa 1 lần (không lặp vô hạn).

## 3. Đăng nhập thiết bị thứ 2 (B)
- [ ] Đăng nhập cùng tài khoản trên B: thấy ĐÚNG tiến trình của A, không qua màn chọn nhân vật/thú/video.
- [ ] Biệt danh và tên nhân vật khớp.

## 4. Hai thiết bị cùng chơi (xung đột)
- [ ] Cả A và B đang mở. Ở A đổi gì đó (vd. nhận thú), đợi ≥1 phút/ẩn app để lưu.
- [ ] B hiện bảng "Đã lưu ở nơi khác", B ngừng lưu. Bấm "Tải bản mới nhất" → B có thay đổi của A.
- [ ] Chơi tiếp ở B rồi A bị bảng tương tự (theo chiều ngược lại).

## 5. Mất mạng
- [ ] Đang chơi, tắt mạng: sau ~10 giây hiện màn đen "Mất kết nối mạng", không thao tác được.
- [ ] Bật mạng lại: màn tự biến mất, tiến trình đẩy lên (kiểm tra `t` trong Console đổi).
- [ ] Tắt mạng rồi MỞ APP: hiện "Cần có mạng để chơi" + Thử lại, KHÔNG vào được game.
- [ ] Chơi ở A khi mạng yếu rồi mất mạng đúng lúc đóng app: mở lại có mạng, tiến trình mất tối đa vài chục giây gần nhất (chấp nhận được).

## 6. Đám mây là bản chính (không hỏi chọn bản)
- [ ] Mở app → luôn lấy dữ liệu đám mây nếu khác bản trên máy, KHÔNG hiện bảng "Chọn bản lưu".
- [ ] Chấp nhận: thay đổi chưa kịp đẩy lên (tối đa ~15 giây trước khi đóng app đột ngột) có thể mất.

## 7. Đổi biệt danh / đăng xuất / xóa
- [ ] Icon người → Đổi biệt danh: bấm lần 1 ô tên thành ô nhập, lần 2 xác nhận. Tên trùng bị từ chối; đổi được tên mới; tên nhân vật đổi theo; đăng nhập lại vẫn đúng.
- [ ] Đăng xuất: về khung đăng nhập; đăng nhập TÀI KHOẢN KHÁC trên cùng máy → KHÔNG thấy dữ liệu tài khoản trước.
- [ ] Đăng nhập lại tài khoản cũ → tiến trình trở lại đủ.
- [ ] Xóa dữ liệu (2 lần xác nhận): đám mây và máy sạch, nạp lại → như người mới (qua chọn nhân vật/thú; video KHÔNG xem lại vì cờ đã xóa thì sẽ xem lại — ghi nhận hành vi thực tế).

## 8. Dữ liệu cũ
- [ ] Tài khoản của game cũ đăng nhập được, có biệt danh sẵn, tiến trình game cũ KHÔNG được chuyển (đúng thiết kế).
- [ ] Trường `raw` (game cũ) trong cùng tài liệu `saves/{uid}` vẫn còn nguyên sau khi game mới lưu.

## 9. Quota / kích thước (kiểm tra khi có dữ liệu lớn)
- [ ] Kích thước `moi` (ước ~ dưới 100 KB bình thường). Trên 700 KB là nguy hiểm, 900 KB game từ chối lưu và báo.
- [ ] Số lần ghi Firestore/ngày với 1 người chơi 1 giờ: mong đợi dưới ~100 (xem tab Usage).

Ghi chú: mọi mục trên CHƯA ĐƯỢC CHẠY THỬ bởi người viết code (không chạy được game trong môi trường làm việc).
