# Trang chơi thử nhân vật (viết lại 05/12/2026)

File: `choi-thu.html` (đứng một mình, không đụng `index.html`/`game.js` cũ). Phải mở qua http/https (link nhánh `the-gioi-mo`), không mở file trực tiếp vì cần đọc điểm ảnh của `assets/nhan-vat/goc.png`.

## Đã sửa so với bản cũ
- Bản cũ tự dò và cắt khung trong trình duyệt bằng thuật toán dễ lệch (khung sai, nhân vật nhảy vị trí, điểm cầm sai). Bản mới: `tools/cat_atlas.py` tính **sẵn** toạ độ cắt 58 khung, dán vào `META` trong trang; trang chỉ cắt đúng toạ độ đó, bỏ nền hồng, căn chân thẳng hàng một mặt đất.
- Hoạt ảnh: idle 4, run 6, jump 6, attack 4, power 4, bow 6, sling 4, spear 4, sword 4, axe 4, guard 3, hurt 4, die 5 (khung cuối nằm ngang).
- Điểm cầm vũ khí dò lại (dưới cằm, không còn dính vào má); giáo và kiếm có bù độ cao `WDY` vì tay trước bị đầu che.
- Đánh có tiến tới trước; lăn đúng 0,3s, 150px, hồi 2s, miễn sát thương 0,05-0,25s, bấm sớm được nhớ lệnh; bù nhìn đưa gần giữa màn hình (không bị nút che).
- Đã chạy thử bằng trình duyệt headless: đi, đánh tay không / mạnh / cung trúng bù nhìn, lăn, đỡ, xem hết 13 hoạt ảnh, đổi tóc/khố, màn dọc; không có lỗi console.

## Điều khiển
Cần trái; nút ĐÁNH / MẠNH (tay không) / LĂN / ĐỠ (giữ); thanh trên: VŨ KHÍ, TÓC, KHỐ, XEM HOẠT ẢNH. Phím: WASD, J đánh, K mạnh, Space lăn, L đỡ, Q vũ khí, E tóc, R khố, T xem hoạt ảnh.

## Còn lại / chỉ chỉnh tay được
- Tóc/khố đổi màu theo mặt nạ màu nâu theo vùng (tóc: 43% trên thân, khố: 58-86%), có thể lem vài điểm nhỏ. Chưa dùng `troc.png`.
- Vũ khí (kiếm, rìu, giáo, cung, ná) vẽ bằng code, góc xoay trong bảng `WPOSE`, độ cao điểm cầm trong `WDY`: nếu lệch ở khung nào thì chỉnh hai bảng này.
- Chưa làm: kiểu tóc/nón khác, quần khác, nút bị thương/chết thử đòn (xem được trong XEM HOẠT ẢNH), quái đánh lại.
- Muốn đổi ảnh `goc.png` thì chạy lại `python3 tools/cat_atlas.py assets/nhan-vat/goc.png` rồi dán `atlas.json` vào `META`.
