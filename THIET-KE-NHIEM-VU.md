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

## 3. Chuỗi nhiệm vụ (đề xuất)
### Chương 1 - Đứng vững (trong làng + Đồng Cỏ)
| # | Nhiệm vụ | Dạy | Thưởng |
|---|---|---|---|
| 1 | Gặp Trưởng làng | cần điều khiển, nút tương tác | Rìu, Cuốc, Liềm gỗ (quà đang có) |
| 2 | Đánh hình nộm 5 lần | Đánh, Lăn, Đỡ | Vỏ Sò |
| 3 | Nhặt Cỏ sợi, chặt Gỗ | nhặt, chặt, Balo | Vỏ Sò |
| 4 | Gặp Thợ rèn, chế vũ khí gỗ | chế tạo | KN |
| 5 | Mặc vũ khí vừa chế | màn Trang bị | KN |
| 6 | Hạ 5 Slime | chiến đấu, né vùng đỏ | Lá + Vỏ Sò để may áo |

### Chương 2 - Sống sót
| # | Nhiệm vụ | Dạy | Thưởng |
|---|---|---|---|
| 7 | May áo Lá ở Thợ may | giáp, chỉ số | KN |
| 8 | Uống nước | khát | Thịt |
| 9 | Nấu 1 món ở bếp | đói, tự thử công thức | công thức gợi ý |
| 10 | Chế 1 bình thuốc | thuốc, buff | thuốc |
| 11 | Cất đồ vào Kho | Kho | Vỏ Sò |

### Chương 3 - Bạn đồng hành
| # | Nhiệm vụ | Dạy | Thưởng |
|---|---|---|---|
| 12 | Ấp trứng ở Người nuôi thú cưng | ấp trứng | **tặng 1 trứng Slime** |
| 13 | Mang thú cưng đi săn | thú cưng | Amber |
| 14 | Cưỡi ngựa ra ngoài | thú cưỡi (Ngựa có sẵn) | KN |
| 15 | Nâng 1 nhánh Khai thác | cây nghề | nguyên liệu |

### Chương 4 - Ra khỏi Đồng Cỏ
| # | Nhiệm vụ | Dạy | Thưởng |
|---|---|---|---|
| 16 | Hạ 1 tinh anh | thú mạnh, Amber | đá quý / Amber |
| 17 | Hạ boss Đồng Cỏ | boss, Cuồng Nộ | trang bị tốt |
| 18 | Qua cổng sang Rừng Rậm | cổng, mây che | mở chuỗi vùng 2 |

Sau đó: Thợ săn (Thông thạo, cần cấp vũ khí 21) và mỗi vùng 1 chương ngắn.

## 4. Kỹ thuật (đề xuất)
- File mới `nhiemvu.js`: danh sách nhiệm vụ là dữ liệu; game.js báo sự kiện (nhặt, chế, hạ thú...).
- Chưa có lưu game: tải lại là làm lại từ nhiệm vụ 1.
- Phải kiểm khi code: công thức / Vỏ Sò bậc 1 (`CONG-THUC.md`), cấp đạt được ở từng chương, thịt / nước / nguyên liệu thuốc kiếm được ở Đồng Cỏ.

## 5. Thứ tự làm
B1 khung + thoại + mũi tên + nhiệm vụ 1-6 → B2 chương 2 → B3 chương 3 → B4 chương 4.
