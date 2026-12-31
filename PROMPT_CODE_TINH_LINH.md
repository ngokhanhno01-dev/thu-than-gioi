# Prompt giao việc: đưa Tinh linh vào game (dán cho Claude)

Token GitHub gửi riêng trong chat, không ghi vào file này.

```
Repo https://github.com/ngokhanhno01-dev/thu-than-gioi, nhánh thiet-ke-moi.
Game pixel art chơi trên điện thoại (xoay ngang). Trả lời tiếng Việt, ngắn gọn. Không ghi token vào repo.
Đọc CLAUDE.md, LUAT_TOC.md, TINH_LINH_TOC.md và THIET_KE.md trước khi làm.

VIỆC: đưa tộc Tinh linh (đã duyệt: 7 tộc nhỏ, 18 lính) vào game.
ẢNH: mình đã vẽ xong 18 sheet 4x4, để ở assets/units/goc4/tinhlinh/<tên>.png
(tên theo TINH_LINH_TOC.md). Nếu chưa thấy trong repo thì báo mình gửi, đừng tự vẽ thay.

Làm 3 đợt, xong đợt nào chụp Playwright (844x390) gửi mình duyệt rồi mới push.

Đợt 1: cắt ảnh + chơi được
- tools/cat_sheet4.py tinhlinh (thêm con có VFX mọc từ đất vào DAT). Kiểm tra không mất con cũ trong sheet4.js. Gửi ảnh xem thử.
- Thêm 18 lính + kỹ năng (file tinhlinh.js, kiểu thu.js).
- Mở nút lá ở màn Chọn tộc.

Đợt 2: 7 tộc nhỏ
- Theo bảng trong TINH_LINH_TOC.md. Vẽ icon bằng tools/ve_toc.py, huy hiệu có hình và màu riêng
  (xanh lá, khác cờ Nhân và cờ da thú), gửi mình duyệt hình.
- Thẻ buff ghi rõ hiện đang được gì, bao nhiêu (như thẻ Ăn thịt).
- Điềm lành cần ô hoang trên máy quay; Cổ thụ cần ảnh cây khổng lồ (soạn prompt cho mình vẽ).

Đợt 3: cân bằng
- Giả lập hàng nghìn trận, tộc đấu tộc thắng 45–55% (đấu cả Nhân lẫn Thú). Báo số thật.

CHỖ CODE DỄ SAI (đang coi như chỉ có 2 tộc):
- game.js: GROUP=[0,1] -> thêm 2; R(2) chọn tộc ngẫu nhiên -> R(3); tocVe (chữ alt);
  Tinh linh KHÔNG chép t, v, rg từ con Nhân như vòng lặp THU (Nữ hoàng Rừng xa TT, Kiếm thánh trăng cận HT).
- Chỗ kiểm tra toc kiểu đúng/sai phải đổi thành toc===1, nếu không Tinh linh bị tính như Thú:
  U[..].toc trong thuRaTran (+20% THU_K) và attack; p.toc trong thuHoi; q?.toc (chữ "Thịt").
- index.html: nút lá đang disabled.
- ve_toc.py chạy sẽ ghi lại file cũ; chỉ commit file thật sự đổi.
- Số của nuhoang, trang đặt riêng (không có con Nhân cùng vai, bậc).
```
