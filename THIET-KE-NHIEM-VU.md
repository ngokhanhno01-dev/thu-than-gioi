# NHIỆM VỤ CỐT TRUYỆN - TRƯỞNG LÀNG

Trạng thái: **bản nháp ý tưởng, chưa code, chờ người dùng duyệt** (17/12/2026).
Mục tiêu (người dùng chốt): việc quan trọng nhất; dẫn người chơi mới từ không biết gì đến hiểu game.

## 1. Cốt truyện (đề xuất)
Người chơi là kẻ lạc đến làng Booga. Đêm xuống thú ngày càng hung dữ. Trưởng làng dạy cách sống sót, rồi lần ra nguồn cơn: một vết nứt ở phía xa (sau này là The Void).

## 2. Nguyên tắc
- Mỗi nhiệm vụ dạy ĐÚNG 1 điều, thoại tối đa 2 câu, bỏ qua được bằng chạm.
- Game tự nhận khi làm xong; thưởng đủ dùng cho bước kế.
- Mũi tên chỉ đường tới NPC / mục tiêu; khung nhỏ ghi việc đang làm (vd Slime 2/5).
- Không bắt buộc may rủi (không yêu cầu rơi trứng, rơi đồ, gacha).

## 3. Chuỗi nhiệm vụ theo NPC (người dùng chốt hướng 17/12/2026, chi tiết chờ duyệt)
Mỗi nhiệm vụ: tới 1 NPC -> nghe NPC làm gì -> được tặng vốn -> BẮT BUỘC làm thử đúng việc đó mới sang nhiệm vụ kế.

### Chương 1 - Vũ khí đầu tiên
| # | NPC | Việc phải làm | Được tặng |
|---|---|---|---|
| 1 | Trưởng làng | đánh hình nộm 5 lần (Đánh, Lăn, Đỡ) | Rìu, Cuốc, Liềm gỗ |
| 2 | Thợ may | cắt 6 Cỏ sợi, xe 2 Dây thừng | KN |
| 3 | Thợ rèn | chặt 8 Gỗ, hạ 5 Slime | đủ 2 Gel slime (bù nếu không rơi) |
| 4 | Thợ rèn | chế Kiếm gỗ rồi mặc vào | 50 Vỏ Sò (tặng trước khi chế) |

### Chương 2 - Sống sót
| # | NPC | Việc phải làm | Được tặng |
|---|---|---|---|
| 5 | Thợ may | may và mặc áo Lá | nguyên liệu |
| 6 | Đầu bếp | nấu 1 món, ăn, uống nước | nguyên liệu |
| 7 | Dược sư | chế 1 bình thuốc và dùng | nguyên liệu |
| 8 | Kho | cất 1 món vào Kho | Vỏ Sò |

### Chương 3 - Bạn đồng hành
| # | NPC | Việc phải làm | Được tặng |
|---|---|---|---|
| 9 | Người nuôi thú cưng | ấp trứng, mang thú đi săn | 1 trứng Slime |
| 10 | Chủ trại thú cưỡi | quay gacha vòng thường 1 lần, cưỡi thử | 30 Amber (đúng giá 1 lượt) |
| 11 | Thợ khai thác | nâng 1 nhánh | đủ vốn nâng 1 lần |

### Chương 4 - Ra khỏi Đồng Cỏ
| # | NPC | Việc phải làm | Được tặng |
|---|---|---|---|
| 12 | Trưởng làng | hạ 1 tinh anh, hạ boss, qua cổng Rừng Rậm | trang bị tốt |

Để sau: Thợ săn (Thông thạo cần cấp vũ khí 21); Thương nhân, Ly Ly (chưa có chức năng).

## 4. Kỹ thuật (đề xuất)
- File mới `nhiemvu.js`: danh sách nhiệm vụ là dữ liệu; game.js báo sự kiện (nhặt, chế, hạ thú...).
- Chưa có lưu game: tải lại là làm lại từ nhiệm vụ 1.
- Phải kiểm khi code: công thức / Vỏ Sò bậc 1 (`CONG-THUC.md`), cấp đạt được ở từng chương, thịt / nước / nguyên liệu thuốc kiếm được ở Đồng Cỏ.

## 5. Thứ tự làm
Xem `VIEC_NHIEM_VU.md`.
