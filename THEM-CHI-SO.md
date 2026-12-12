# THÊM CHỈ SỐ (nhánh `the-gioi-mo`), chốt 12/12/2026

**Trạng thái (12/12/2026): đã code cho CẢ 6 VÙNG + boss** (`thu.js`, khối "CHỈ SỐ"), chờ người dùng duyệt trong game. Đã bỏ số liệu test (50 máu, đòn 10), CD rút ngắn, nút thử, phím tắt thử, `?dbg`, `test-nhan-vat.html`. Công người chơi cố định 200 (`dame` vũ khí / 10 là hệ số). Công thú chưa trừ máu (chưa có máu người chơi). Nhân vật mới vào game KHÔNG có gì (không vũ khí, khiên, giáp, thú cưỡi). Người dùng chốt: làm THÚ trước, nhân vật làm sau.

## Phạm vi
- 6 vùng: Đồng Cỏ (thấp) -> Núi Lửa (cao). Cấp tối đa tạm thời 100. Void tính riêng, làm sau.
- Người dùng muốn con số LỚN cho "đã mắt".

## Cấp theo vùng
Thú thường: cấp ngẫu nhiên trong khoảng của vùng. Boss: cấp cao nhất vùng.

| Vùng | Cấp | Máu thú | Công thú | Máu boss |
|---|---|---|---|---|
| Đồng Cỏ | 1-15 | 1K -> 2,9K | 100 -> 260 | 44K |
| Rừng Rậm | 16-30 | 3,2K -> 9,3K | 280 -> 710 | 140K |
| Đầm Lầy | 31-45 | 10K -> 30K | 760 -> 2K | 450K |
| Sa Mạc | 46-62 | 32K -> 109K | 2,1K -> 6,2K | 1,6M |
| Núi Tuyết | 63-80 | 118K -> 437K | 6,6K -> 21K | 6,6M |
| Núi Lửa | 81-100 | 472K -> 2,04M | 22K -> 81K | 30M |

## Công thức
- Máu = 1000 x 1,08^(cấp - 1)
- Công = 100 x 1,07^(cấp - 1)
- Thủ = 40 x 1,07^(cấp - 1)
- Sát thương thực nhận = Công^2 / (Công + Thủ đối phương)
- % sát thương kỹ năng thú đã khai trong `thu.js` tính theo Công.

## Hệ số loại thú
| Loại | Máu | Công | Thủ |
|---|---|---|---|
| Cân bằng | 1 | 1 | 1 |
| Trâu (rùa, tê giác, lạc đà) | 1,4 | 0,8 | 1,3 |
| Sát thủ (raptor, báo) | 0,75 | 1,35 | 0,8 |
| Tầm xa | 0,8 | 1,15 | 0,8 |
| Hỗ trợ | 0,9 | 0,85 | 1 |
| Boss (nhân thêm) | 15 | 1,6 | 1,3 |

## Số sát thương bay lên
- Viết gọn: 12,5K, 3,2M.
- Chí mạng: chữ to x1,5, màu vàng cam, nảy lên.
- Mỗi đòn dao động +-10%.

## Chưa làm / còn lại
- Chỉ số NGƯỜI CHƠI (phải tăng cùng nhịp; gợi ý chưa chốt: cấp 1 đánh ~200, cấp 100 vài trăm nghìn, tính cả vũ khí 11 bậc).
- Xếp từng loài thú vào loại.
- Cân bằng lại sau khi có chỉ số người chơi (nhất là máu boss x15).

## Nhân vật (chốt 12/12/2026, đã code trong `game.js`, khối "CHỈ SỐ NHÂN VẬT")
- Cấp 1 tay trắng: Máu 1500, Công 200, Thủ 40. Đề xuất tăng mỗi cấp (CHƯA code lên cấp): Máu +7%, Công +8%, Thủ +7%.
- Thú đánh trừ máu: Công thú^2 / (Công thú + Thủ) x % đòn, +-10%. Đòn nhiều nhịp chia đều (riêng kỹ năng Nai: 80% mỗi nhịp). Đất lửa / độc: 20% đòn thường mỗi giây.
- Hết máu: 3 s sau hồi sinh ở bục quảng trường còn 1 máu. Đứng trên bục hồi 5% máu tối đa mỗi giây. Nơi khác không tự hồi.
- Làm sau: nút BIẾN VỀ (kiểu Liên Minh Huyền Thoại), lên cấp, hiệu ứng kỹ năng thú (choáng, chậm, độc, khiên...).
