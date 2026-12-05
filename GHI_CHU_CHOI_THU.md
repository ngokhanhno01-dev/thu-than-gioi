# Trang chơi thử nhân vật (05/12/2026)

File: `choi-thu.html` (đứng một mình, không đụng `index.html`/`game.js` cũ). Mở bằng link nhánh `the-gioi-mo` (cần chạy qua http/https, không mở file trực tiếp).

- Tự cắt khung từ `assets/nhan-vat/goc.png` ngay khi tải (13 hoạt ảnh: idle 4, run 6, jump 6, attack 4, power 4, bow 6, sling 4, spear 4, sword 4, axe 4, guard 3, hurt 4, die 5). Bản Python tương đương: `tools/cat_khung.py` (chỉ để tham khảo, trang không dùng).
- Điều khiển: cần trái, nút ĐÁNH / MẠNH (tay không) / NHẢY / ĐỠ (giữ), thanh trên: VŨ KHÍ, TÓC, KHỐ, XEM HOẠT ẢNH (bấm lần lượt qua từng hoạt ảnh). Phím: WASD, J đánh, K mạnh, Space nhảy, L đỡ, Q vũ khí, E tóc, R khố, T xem hoạt ảnh.
- Tóc/khố đổi màu bằng mặt nạ màu nâu theo vùng (tóc: 43% trên khung, khố: 58-84%). Có thể lem vài điểm nhỏ. Chưa dùng `troc.png`.
- Vũ khí (kiếm, rìu, giáo, cung, ná) vẽ bằng code, gắn theo điểm neo tay tự dò (điểm da phải cùng nhất); góc xoay theo bảng `WPOSE` trong file, chỉnh tay nếu lệch.
- Có bù nhìn để thử đòn (số sát thương, rung, đạn cung/ná).
- Chưa làm: kiểu tóc/nón khác, quần khác, đồ gắn đầu, lăn (dùng tạm hoạt ảnh nhảy), đánh dấu neo thủ công.
