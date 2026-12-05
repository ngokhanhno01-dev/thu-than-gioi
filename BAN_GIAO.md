# Bàn giao cho phiên Claude sau (cập nhật 05/12/2026, sáng)

## Việc tiếp theo ngay
Người dùng đã đổi cách làm (05/12): **vẽ sẵn từng khung**, nhìn ngang, đi trái thì lật lại. Bỏ ghép mảnh / ráp khớp / pixel vẽ bằng code (bị chê cứng và xấu). Toàn bộ ảnh cũ trên nhánh đã xóa (còn trong lịch sử, commit `10d066b`).

Ảnh mới (1536x1024, nền hồng, cùng bố cục, lệch nhau tối đa 3px):
- `assets/nhan-vat/goc.png`: nhân vật đủ tóc, mặt, khố. Hàng khung: đứng 4, chạy 6, nhảy 6, đấm 4, đấm mạnh 4, bắn cung 6, ná 4, giáo 4, kiếm 4, rìu 4, đỡ 4, bị thương 4, chết (cắt ra được 5).
- `assets/nhan-vat/troc.png`: y hệt nhưng đầu trọc, mặt trơn, quần đùi xám.

`tools/tach_lop.py` đã thử tách tóc, mặt, khố = ảnh gốc trừ thân trọc, ráp lại và đổi màu được (mới thử chạy và đấm mạnh).

Còn phải làm (người dùng chưa trả lời có làm ngay không):
1. Tách đủ mọi tư thế; dọn nét mặt mờ còn sót trên thân trọc, viền hồng, lỗ chỗ ở lớp khố.
2. Trang chơi thử: cần điều khiển, nút đánh, kiếm đá cầm tay, nút đổi tóc/màu.
3. Đánh dấu điểm neo (đầu, hông, hai tay) từng khung để gắn đồ.

## Cách làm đã thống nhất
- Chibi đầu to, pixel art; ảnh do GPT làm, code lo cắt, tách lớp, chuyển động.
- Đồ thay được: nón, vũ khí (khác biệt rõ), quần/giáp hông ngắn; giáp vai, bao tay nhỏ ít chi tiết, gắn theo điểm neo.
- Kiểu tóc/nón mới: chỉ cần một hình nhìn ngang, đặt lên đầu từng khung. Quần kiểu khác cần ảnh riêng.
- Khung vũ khí trong ảnh đang tay không, vũ khí gắn bằng code.
- Nhờ GPT thì ghi rõ "sửa trực tiếp trên ảnh này, không tạo ảnh mới".

## Hiện trạng code
`index.html`, `game.js`, `thu-ghep.html`, `thu-pixel.html` là bản cũ; **index.html/game.js đang thiếu ảnh** vì ảnh đã xóa, cần chuyển sang bộ ảnh mới.

## Điều phải giữ trong game chính
- Luôn hiển thị màn hình ngang (CSS xoay canvas khi cầm dọc), không bù thêm góc xoay cho nhân vật.
- Vị trí nút ĐÁNH, LĂN và cần điều khiển.
- Hitbox trúng đòn bán kính 12px ở bàn chân (`playerHitbox()`).
- Lăn 0,3s, hồi chiêu 2s.
- Màu dịu, trầm (xem `THIET_KE.md`).

## Phản hồi của người dùng đã có
- Bản ghép mảnh đầu tiên (tay chân lơ lửng, người to) không "thật" bằng sheet theo khung. Bản ghép mới cần chụp cho họ duyệt trước.
- Không thích cắt đôi sprite khi thở (lộ đường kẻ cổ).
- Đấm phải đi tới trước, không quơ ngang.
- Muốn một chuẩn làm một lần, thêm đồ sau này không phải thử đi thử lại.
- Thích phong cách nhân vật của game Treasure Hunter, nhưng phải khác biệt (nhiều kiểu tóc). Chỉ làm hình của riêng mình.
- Bộ Free Swordsman của CraftPix được tham khảo rồi, người dùng chọn không dùng. Không đưa ảnh bộ đó vào repo hay cho GPT vẽ theo.

## Việc để sau
Quái có vòng cảnh báo đỏ và nhịp hở, số sát thương, thú nuôi (thứ tự trong `THIET_KE.md`).

## Lưu ý khi làm
Làm trên nhánh `the-gioi-mo`. Quyền GitHub của phiên đủ để push, người dùng không cần dán token.
