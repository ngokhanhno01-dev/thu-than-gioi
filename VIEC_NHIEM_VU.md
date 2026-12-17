# VIỆC ĐANG LÀM: NHIỆM VỤ TRƯỞNG LÀNG (chia bước nhỏ)

Cốt truyện + 18 nhiệm vụ: `THIET-KE-NHIEM-VU.md` (40 dòng). File này là thứ tự làm.

## Cách làm để đỡ tốn quota
- Mỗi phiên làm ĐÚNG 1 bước, người dùng thử trong game rồi mới sang bước sau.
- Đầu phiên chỉ đọc file này. Tìm chỗ sửa bằng `grep -n` theo tên ở cột "Móc vào", đọc tối đa ~80 dòng quanh đó.
- Xong bước: đánh dấu [x], ghi 1-2 dòng vào "Ghi chú", `node --check`, 1 commit, push.

## Điểm móc đã dò (17/12/2026, khỏi dò lại)
| Việc | Chỗ |
|---|---|
| Nạp script | `index.html`; thêm `nhiemvu.js` trước `game.js` |
| Bấm NPC, quà khởi đầu | `game.js`: `tuongTac`, `tangDoKhoiDau`, `daTangDo` |
| NPC (Trưởng làng) | `game.js`: `{ name: 'Trưởng làng'`, `window.QT_NPC` |
| Chữ nổi | `game.js`: `chuNoi` |
| Hình nộm | `game.js`: `NOM`; `thu.js`: `nomDs()` (2 chỗ trúng đòn) |
| Nhận KN | `game.js`: `nhanKinhNghiem` |
| Nhặt / chặt | `nhat.js`: chỗ gọi `TB.vat` |
| Chế đồ | `ren.js`: chỗ gọi `TB.trangBi(m, 'Chế ')` |

## Các bước
### Đợt A - khung (chưa có nội dung dài)
- [ ] A0. Người dùng duyệt 6 nhiệm vụ chương 1 (xem "Cần chốt").
- [ ] A1. `nhiemvu.js`: dữ liệu nhiệm vụ 1 + trạng thái (đang làm / tiến độ / xong), API `NV.bao(sự kiện, tên, số)`. Nạp vào `index.html`. Chưa vẽ gì.
- [ ] A2. Khung nhỏ ghi việc đang làm trên màn hình (vd "Hình nộm 2/5").
- [ ] A3. Khung thoại Trưởng làng: tối đa 2 câu, chạm để qua.
- [ ] A4. Mũi tên chỉ đường tới NPC / mục tiêu.

### Đợt B - chương 1, mỗi nhiệm vụ 1 bước
- [ ] B1. NV1 Gặp Trưởng làng (chuyển quà Rìu, Cuốc, Liềm vào đây).
- [ ] B2. NV2 Đánh hình nộm 5 lần + giới thiệu Đánh, Lăn, Đỡ.
- [ ] B3. NV3 Nhặt Cỏ sợi, chặt Gỗ.
- [ ] B4. NV4 Chế vũ khí gỗ (trước khi code: xem công thức bậc 1 có kiếm đủ không).
- [ ] B5. NV5 Mặc vũ khí vừa chế.
- [ ] B6. NV6 Hạ 5 Slime.
- [ ] B7. Chơi lại từ đầu NV1 đến NV6, sửa chỗ khó hiểu.

### Đợt C, D, E - chương 2, 3, 4
Chia bước nhỏ khi chương trước được duyệt.

## Cần chốt
1. Cốt truyện và 6 nhiệm vụ chương 1 trong bản nháp đã ổn chưa, sửa gì?
2. Game chưa có lưu: tải lại là về NV1. Tạm chấp nhận, hay làm lưu tiến độ trước?

## Ghi chú
(trống)
