# Giao việc cho phiên Claude sau (soạn 31/12)

Đọc `THIET_KE.md` trước. Làm trên nhánh `thiet-ke-moi` (gạch ngang), `git fetch` trước khi sửa.
Người dùng làm trên điện thoại: trả lời tiếng Việt, ngắn gọn. Không ghi token vào repo.
Nếu push bị chặn 403 thì dùng công cụ `add_repo` với quyền push.
Người dùng đã test bản hiện tại: OK (tộc nhỏ, chỉ số, mana, bố cục, Tử chiến).

## Việc 1: sửa các chỗ vẽ bằng code quá trơn thành pixel art
Người dùng: icon tộc nhỏ ỔN RỒI, giữ nguyên (tham khảo cách vẽ ở `tools/ve_toc.py`).
Chỗ còn trơn (chụp màn hình rà lại trước khi sửa):
- `game.js`: `drawFx` (chém, đâm, đạn, nổ, khiên, khói, hồi máu), `ring` (vòng chân), vòng tung chiêu, choáng ✦, sao ★, tam giác đánh dấu, thanh máu/mana, chùm sáng bay về bảng máu, đường thắng và khung sáng trên máy quay, khung "Bạn VS", chữ THẮNG/THUA.
- `index.html`: icon `SWORDS` (SVG trong game.js), thanh thời gian, nút nâng máy, thẻ thông tin, bảng sát thương.
Cách gợi ý: vẽ sẵn sprite pixel (script PIL trong `tools/`) hoặc vẽ ở độ phân giải thấp rồi phóng với `imageSmoothingEnabled=false`. Gửi ảnh trước/sau cho người dùng duyệt.

## Việc 2: ghép và tháo trang bị
Yêu cầu người dùng: ghép ra món NHỎ trước, rồi món nhỏ ghép thành món LỚN.
Đã nói rõ: Kiếm+Kiếm = Kiếm lớn (công, chí mạng); Ngọc+Ngọc = Pha lê Sinh lực (máu, hồi máu mỗi giây);
Kiếm lớn + Pha lê = Huyết kiếm (công, chí mạng, hút máu). Ví dụ khác: giáp hồi máu (giáp, máu, hồi mỗi giây).

### Bảng NHÁP (phần người dùng chưa nói là đề xuất, PHẢI cho duyệt trước khi làm)
| Món nhỏ | Công thức | Chỉ số |
|---|---|---|
| Kiếm lớn | Kiếm+Kiếm | công, chí mạng |
| Cung gió | Cung+Cung | tốc đánh, mana mỗi đòn |
| Giáp sắt | Giáp+Giáp | giáp, kháng phép |
| Pha lê Sinh lực | Ngọc+Ngọc | máu, hồi máu mỗi giây |

| Món lớn | Công thức | Hiệu ứng |
|---|---|---|
| Huyết kiếm | Kiếm lớn+Pha lê | công, chí mạng, hút máu |
| Giáp hồi sinh | Giáp sắt+Pha lê | giáp, máu, hồi máu mạnh |
| Song kiếm bão | Kiếm lớn+Cung gió | đánh càng lâu càng nhanh |
| Kiếm hộ vệ | Kiếm lớn+Giáp sắt | công, giáp, khiên đầu trận |
| Cung sinh mệnh | Cung gió+Pha lê | tốc đánh, máu, hồi mana |
| Giáp gai | Cung gió+Giáp sắt | giáp, phản đòn |

### Cần hỏi người dùng cùng lúc với bảng
- Ghép ở đâu: kéo đồ lên đồ trong kho, và/hoặc kéo lên lính đang giữ món cùng công thức?
- Tháo đồ: đề xuất chạm lính > nút "Tháo đồ" lúc chuẩn bị, miễn phí. Hay tốn vàng / cần búa tháo?
- Số đồ rơi: 1 món lớn = 4 món gốc, mà hiện cả ván đến vòng 28 chỉ rơi khoảng 12 món. Nên tăng đồ rơi (`MOB` loot, `pve()`).

### Vẽ ảnh: người dùng tự vẽ bằng GPT/Gemini, Claude soạn prompt
10 món mới (4 nhỏ + 6 lớn). Pixel art cùng kiểu `assets/items/*.png` (bảo đính kèm làm mẫu), nền #FF00FF, lưới ô đều,
không chữ, không bóng; món lớn cầu kỳ hơn món nhỏ. Màu tím dễ bị khử viền làm hỏng (xem `tools/cat_quai.py` để cắt).

### Chỗ cần sửa trong code
- `ITEM`, `ITIMG`, `mk()` (chỉ số theo số thứ tự đồ), `move()` (đeo đồ), `renderInv()` (kho 18 ô cố định, không cuộn).
- `fuse()` (ghép sao: giữ 3 món, dư về kho), bán lính trả đồ, quái rơi `R(4)`, máy nhận đồ sau vòng quái (nên cho máy biết ghép).
- Chí mạng đã bỏ khỏi engine khi bỏ buff vai, phải làm lại; hồi máu cần nhân `cut()` (Tử chiến).

## Kiểm tra
Script giả lập cũ không nằm trong repo: viết lại (chạy `nhan.js`+`game.js` trong node với DOM giả), đấu nhiều trận để cân đồ,
rồi mở bằng Playwright, chụp màn hình, thử kéo thả. Xong thì cập nhật `THIET_KE.md`.
