# Bàn giao cho phiên Claude sau (cập nhật 05/12/2026)

## Việc tiếp theo ngay
Ảnh GPT đã nhận đủ (ảnh mẫu + 9 món), lưu ở `assets/parts/` (`dau-sao.png` đổi tên thành `dau-sau.png`).
Đã ghép thử trên `thu-ghep.html`. **Đang chờ người dùng xem và duyệt**; chưa đưa vào `game.js`.

- Sau khi chỉnh ảnh hoặc thêm món: thêm vào `PARTS` trong `tools/xu_ly_parts.py` rồi chạy script (sinh `assets/parts/nho/`).
- Tay trên và ống chân do code vẽ; bàn chân nhìn trước/sau đang tạm cắt từ ảnh mẫu (nên có ảnh GPT riêng).
- Mức nét đang mặc định 96 px chiều cao nhân vật (trang có nút 64/80/96 để người dùng chọn).
- Khi đưa vào game: chuyển bộ vẽ trong `thu-ghep.html` sang `game.js`, giữ các điều ở mục dưới.

## Cách làm đã thống nhất
GPT vẽ chi tiết cho đẹp và rõ, mỗi ảnh một món. Code lo xóa nền, thu về cùng lưới pixel, đồng bộ viền, canh chỗ nối và chuyển động.

- Nhân vật chibi đầu to người nhỏ, pixel art, nhìn từ trên xuống.
- 4 hướng: trước, ngang (lật cho trái), sau.
- Tay (nắm tay) và chân là mảnh rời, code tạo bước chân.
- Vũ khí là ảnh rời gắn vào tay: kiếm trước, sau đó trượng, cung.
- Thêm tóc, mũ, áo bằng ảnh mới theo cùng khung, không vẽ lại cả nhân vật.
- Động tác: đứng thở, chạy, lăn, đánh.

## Hiện trạng code
| File | Nội dung |
|---|---|
| `index.html`, `game.js`, `style.css` | Game chính: dùng 3 sheet `assets/nhan-vat-nam-{truoc,ngang,sau}.png` (lưới 4x5) |
| `thu-pixel.html` | Trang thử nhân vật pixel vẽ bằng code: ô 40x40, chân y=36, tâm x=20, tay cầm (26,29); 6 kiểu tóc, mũ, kiếm/trượng/cung, lợn rừng. Mới có 1 hướng nhìn chéo |
| `thu-ghep.html`, `tools/xu_ly_parts.py` | Trang ghép thử nhân vật từ ảnh GPT: 4 hướng, thở, chạy, đánh, lăn, kiếm đá |
| `assets/nhan_vat_nam_parts.png` | Ảnh mảnh rời bản cũ, game không dùng nữa. Code ghép mảnh có ở commit `a17820b` |

Trang thử đã đăng riêng tư: https://claude.ai/artifact/VPtC6ksxP4m2ED2LpFRUjj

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
