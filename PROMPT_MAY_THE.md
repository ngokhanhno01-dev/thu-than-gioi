# Giao việc cho phiên Claude sau (soạn 31/12): máy quay theo cấp + thẻ hỗ trợ

Đọc `THIET_KE.md` trước. Làm trên nhánh `thiet-ke-moi`, `git fetch` trước khi sửa.
Người dùng làm trên điện thoại: trả lời tiếng Việt, ngắn gọn. Không ghi token vào repo.
Nếu push bị chặn 403 thì dùng `add_repo` với quyền push. Làm xong thì cập nhật `THIET_KE.md`.
Đã xong, không làm lại: pixel hoá (`px.js`), ghép/tháo đồ (ghép và mặc CHỈ bằng kéo), giá quay tăng dần.

## Việc 1: đổi khung máy quay theo cấp máy (người dùng tự vẽ, Claude chỉ thay vào)
- Máy có 6 cấp (`p.lv` 0..5). Cấp 1 dùng `assets/ui/khung_may.png`; người dùng gửi thêm ảnh cấp 2..6 -> `assets/ui/khung_may_2.png` .. `_6.png`.
- Cần gạc cũng đổi theo cấp: người dùng gửi tấm 2 ô (trái: tay gạc, phải: đế) nền #FF00FF mỗi cấp 2..6 -> `can_gat_2.png`.., `de_gat_2.png`.. Khử nền, cắt sát, đưa về cùng cỡ ảnh cấp 1 (tay 155x310, đế 190x295) để hoạt ảnh trong `drawMachine` (`ART.can`, `ART.de`) giữ nguyên vị trí.
- Khung máy:
 nền #FF00FF. Cắt đúng vùng (40,25)-(1005,1150) như `tools/cat_ui.py` (khử nền bằng hàm `key`), ra 965x1125.
- 9 ô cửa phải khớp toạ độ `CX`, `CY`, `CW`, `CH` trong game.js. Ảnh lệch thì co/dời cho khớp ô, không sửa toạ độ. Gửi ảnh chụp từng cấp cho người dùng duyệt.
- Code: `drawMachine` vẽ `ART.may` -> chọn ảnh theo `G.me.lv`; thiếu ảnh cấp nào thì dùng cấp gần nhất bên dưới. Thêm hiệu ứng nhỏ khi vừa lên cấp.

## Việc 2: thẻ hỗ trợ (PHẢI đưa danh sách thẻ cho người dùng duyệt trước khi code)
### Người dùng yêu cầu
- Thẻ hỗ trợ có trên máy quay.
- Ví dụ: tăng đặc tính của quân hoặc tộc; giảm giá quay; các buff kiểu lõi nâng cấp của Đấu Trường Chân Lý (chọn thẻ theo đợt, có số tối đa).
- 5 bậc: Thường, Hiếm, Sử thi, Huyền thoại, Truyền thuyết (màu theo `RARE`).

### Tham khảo ĐTCL
Mỗi trận tối đa 3 lõi, chọn 1 trong 3, ở giai đoạn 2-1, 3-2, 4-2 (ứng với vòng 4, 10, 15 của game này). Học ý, không chép tên hay hiệu ứng.

### Đề xuất (chưa duyệt, hỏi người dùng)
- 3 đợt chọn thẻ cố định: vòng 4, 10, 15; hiện 3 thẻ, chọn 1; được đổi lại 1 lần.
- Đường 3 biểu tượng thẻ trên máy quay (`assets/ui/icon_the.png` đã cắt, chưa gắn): cho thêm 1 lần chọn, hiếm.
- Giữ tối đa bao nhiêu thẻ tính cả đường trên máy (đề xuất 5).
- Bậc thẻ càng về sau càng dễ cao.
- Ý thẻ (soạn khoảng 5 thẻ mỗi bậc): +% chỉ số cho một tộc nhỏ; +1 số đếm tộc nhỏ; tăng chỉ số theo vai; giảm giá quay / giá tăng chậm hơn; thêm lượt quay miễn phí; giảm giá nâng máy; tăng lãi; tăng tỉ lệ lính bậc cao; tặng đồ; tặng lính.
- Máy (bot) cũng phải nhận thẻ cho công bằng.
- Cần chỗ xem lại thẻ đang có (chạm xem thông tin, không chiếm sân). Thẻ chọn lúc chuẩn bị 30s: hết giờ tự chọn.
- Khung thẻ 5 màu vẽ bằng `tools/ve_pixel.py`; nếu cần ảnh minh hoạ thì soạn prompt để người dùng vẽ.

## Kiểm tra
Mở bằng Playwright, chụp màn hình, giả lập nhiều trận để thẻ không quá mạnh (đồ hiện đã khá mạnh: món lớn làm đội 6 lính thắng ~90%).
