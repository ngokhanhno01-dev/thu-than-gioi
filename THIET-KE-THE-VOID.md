# THE VOID - khu PvP (đảo riêng)

Trạng thái: **Ý TƯỞNG, chưa code, chờ người dùng duyệt** (tạo 17/12/2026).

## 1. Đã chốt (người dùng)
- Khu PvP tên The Void, là đảo riêng.
- 1 NPC đứng ở quảng trường, cổng The Void kế bên; đạt cấp yêu cầu mới được vào.
- Cần vẽ: nguyên liệu, thú, boss, điểm nấp.
- Điểm nấp: chui vào thì tàng hình (như bụi cỏ Liên Minh Huyền Thoại).

## 2. Đã có sẵn trong repo
- `assets/map/cong/be-void.webp`, `tia-void.webp` (bệ + tia dịch chuyển).
- Giáp bộ `void`, bậc 11 Hư không (hiện chỉ rơi ở Núi Lửa, chưa có nguyên liệu chế).
- 5 thú cưỡi Siêu VIP chủ đề hư không: thú vùng Void nên khác dáng để khỏi lẫn.

## 3. CẦN LÀM RÕ TRƯỚC: PvP phải có online
Nhánh này chưa có máy chủ / đăng nhập / đồng bộ. Lộ trình đề xuất:
1. Đảo Void chơi một mình (map, bụi nấp, thú, boss, nguyên liệu).
2. Thử online: 2-10 người thấy nhau, chat.
3. PvP: máu / sát thương / tàng hình đồng bộ.
4. Lưu game + chống gian lận (bắt buộc trước khi cho rơi đồ).

## 4. Đề xuất (CHƯA CHỐT)
- Cấp vào: **60** (cấp tối đa đang là 100).
- Cân bằng trong Void: quy cấp người + vũ khí về chung một mức, chỉ giữ chênh nhẹ từ bậc đồ (chỉ số tăng theo cấp số nhân nên cấp 100 sẽ đè cấp 60).
- Chết: không mất đồ đang mặc; rơi 50% nguyên liệu Void đang mang. Về cổng mới "cất" được.
- Sảnh cổng là vùng an toàn; vào ra ở nhiều điểm để khỏi bị canh cổng.

### Điểm nấp: "Màn Sương Hư Không"
- Đứng trong bụi: người ngoài không thấy; chung bụi thì thấy nhau.
- Đánh / dùng kỹ năng: lộ 1 giây. Trúng đòn: lộ.
- Thú và boss mất dấu khi người chơi nấp (trừ khi vừa đánh chúng).
- Người nấp tự thấy mình mờ 50%. Thú cưng nấp theo, thú cưỡi phải xuống.

### Nguyên liệu (6)
| Tên | Lấy từ | Dùng |
|---|---|---|
| Mảnh Hư Không | thú thường, đá nứt | nguyên liệu chính |
| Tinh Thể Vực Thẳm | đào (Cuốc) | chế bậc 11 |
| Gỗ Linh Hồn | chặt cây chết (Rìu) | cán vũ khí bậc 11 |
| Cỏ Tinh Vân | cắt (Liềm) | thuốc tàng hình |
| Lõi Vực | tinh anh | chế bậc 11 |
| Tim Hư Không | boss | món hiếm nhất |

Nếu cho chế bậc 11 thì Núi Lửa không còn là nguồn duy nhất: cần chốt.

### Thú thường (5)
| Tên | Dáng | Lối đánh |
|---|---|---|
| Đom Đóm Hư Không | đốm sáng bay, đi đàn | làm chậm |
| Nhện Vực | nhện pha lê | giăng tơ trói |
| Bọ Giáp Tinh Thể | bọ to | trâu, phản đòn |
| Mèo Bóng Đêm | báo gầy | tàng hình, vồ lén |
| Sứa Tinh Vân | sứa lơ lửng | nổ độc khi chết |

### Boss (3)
| Tên | Chỗ | Chiêu |
|---|---|---|
| Kẻ Canh Cổng | golem đá lơ lửng, rìa đảo | đập đất, đẩy lùi |
| Mẫu Nhện Vực Thẳm | hang tây | đẻ nhện con, phun tơ |
| Cự Nhãn Hư Vô | giữa đảo, hồi lâu, có báo trước | tia quét; phá tàng hình cả vùng |

## 5. Việc cần vẽ (theo thứ tự)
1. Nền đảo + vật (đá nổi, cây chết, pha lê, mép vực).
2. Bụi nấp: 2-3 kiểu, mỗi kiểu đứng + rung.
3. NPC Người Gác Cổng + cổng The Void.
4. 6 icon nguyên liệu + 4 vật khai thác ngoài map.
5. 5 thú (`_4x6`: chạy, đánh, kỹ năng, hiệu ứng).
6. 3 boss (`_5x6`: chạy, đánh 1, đánh 2, kỹ năng, hiệu ứng).

Chuẩn ảnh thú theo `THIET_KE_THU.md`: nền #808080, 6 cột. Cắt theo `HUONG-DAN-CAT-ANH.md`.

## 6. Chờ chốt
Cấp vào · mất gì khi chết · có cân chỉ số không · bậc 11 chế được không · tên thú / boss / nguyên liệu.
