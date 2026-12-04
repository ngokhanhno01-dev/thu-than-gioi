# Quy tắc bắt buộc cho mọi Claude làm việc trong repo này (đọc trước khi sửa)

## 1. Thêm / sửa / xóa ẢNH, VIDEO, ÂM THANH, FONT → phải sinh lại danh sách tải trước

Khi mở app, game có màn "Đang tải dữ liệu game" tải trước toàn bộ tài nguyên vào bộ nhớ máy (file `game-moi/84-tai-truoc.js`),
đọc danh sách từ `game-moi/tai-truoc.json`.

Sau khi thêm, sửa hoặc xóa bất kỳ file ảnh / video / âm thanh / font nào (png, webp, jpg, gif, svg, mp4, webm, ogg, mp3, m4a, wav, woff2...), bạn PHẢI:

1. Chạy: `python3 tools/gen-tai-truoc.py`
2. Commit luôn file `game-moi/tai-truoc.json` cùng lần commit đó.

Nếu quên: tệp mới không được tải trước, game vẫn chạy nhưng sẽ tải tệp đó lúc cần như cũ (có thể giật); tệp đã sửa thì máy người chơi vẫn dùng bản cũ cho tới khi sinh lại danh sách.

## 2. Mỗi lần đẩy code

- Sửa `game-moi/118-thap-thi-luyen.js` thì tăng số `?v=` của nó trong `game-moi/81-nut-moi.js`.
- Luôn tăng tên cache trong `pwa-moi-sw.js` (`ttg-moi-vNN`). KHÔNG đổi tên kho dữ liệu `ttg-moi-data`.
- Kiểm tra cú pháp bằng `node --check` trước khi commit.
- LUÔN đẩy bằng token GitHub của người dùng (không đẩy khi không có token), mỗi bước một commit và đẩy ngay.

## 3. Luật Firebase Realtime Database: CHỈ CÓ 1 FILE `RTDB_RULES_V8.json` (luật hiện hành)

- File luật hiện hành là `RTDB_RULES_V8.json` ở gốc repo. Các bản V3, V4, V5, V6, V7 và `RTDB_CHAT_DANH_HIEU.txt` đã xóa (V8 gồm tất cả); cần xem bản cũ thì xem lịch sử git.
- Chú thích / tài liệu cũ còn nhắc `RTDB_RULES_V3..V7` (ví dụ `THIET_KE_TRAN_DOI_ONLINE.md`, đầu `118-thap-thi-luyen.js`, `86c-online-chat.js`) chỉ là lịch sử: hiểu là `RTDB_RULES_V8.json`.
- Khi cần thêm / sửa luật: SỬA THẲNG `RTDB_RULES_V8.json`, KHÔNG tạo file V9, V10... (tránh nhiều bản xung đột). Sau khi sửa phải báo người dùng dán lại toàn bộ file vào Firebase Console → Realtime Database → Rules → Publish.
- Luật đang chạy trên Firebase có thể chưa khớp file trong repo cho tới khi người dùng dán và Publish; code game phải chạy được (chỉ mất tính năng mới) khi luật mới chưa được dán.
