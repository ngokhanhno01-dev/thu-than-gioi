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
