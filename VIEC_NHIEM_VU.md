# VIỆC ĐANG LÀM: NHIỆM VỤ TRƯỞNG LÀNG (chia bước nhỏ)

Cốt truyện + 12 nhiệm vụ theo NPC: `THIET-KE-NHIEM-VU.md` (40 dòng). File này là thứ tự làm.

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
- [ ] A0. Người dùng duyệt chương 1 (xem "Cần chốt").
- [ ] A1. `nhiemvu.js`: dữ liệu nhiệm vụ 1 + trạng thái (đang làm / tiến độ / xong), API `NV.bao(sự kiện, tên, số)`. Nạp vào `index.html`. Chưa vẽ gì.
- [ ] A2. Khung nhỏ ghi việc đang làm trên màn hình (vd "Hình nộm 2/5").
- [ ] A3. Khung thoại Trưởng làng: tối đa 2 câu, chạm để qua.
- [ ] A4. Mũi tên chỉ đường tới NPC / mục tiêu.

### Đợt B - chương 1, mỗi nhiệm vụ 1 bước
- [ ] B1. NV1 Trưởng làng (chuyển quà công cụ vào đây, hình nộm).
- [ ] B2. NV2 Thợ may: Dây thừng.
- [ ] B3. NV3 Thợ rèn: Gỗ + Slime, bù Gel slime.
- [ ] B4. NV4 Thợ rèn: tặng 50 Sò, chế + mặc Kiếm gỗ.
- [ ] B5. Chơi lại từ đầu NV1 đến NV4, sửa chỗ khó hiểu.

### Đợt C, D, E - chương 2, 3, 4
Chia bước nhỏ khi chương trước được duyệt.

## Cần chốt
1. Thứ tự NPC và quà trong `THIET-KE-NHIEM-VU.md` mục 3.
2. Game chưa có lưu: tải lại là về NV1. Tạm chấp nhận, hay làm lưu trước?

## Ghi chú
- Công thức Kiếm gỗ (`congthuc.js`): 8 Gỗ, 2 Dây thừng, 2 Gel slime, 50 Vỏ Sò. Dây thừng = 3 Cỏ sợi (Thợ may).
- Gacha vòng thường = 30 Amber (`thucuoi.js` `VONG`). Màn gacha còn nút tạm "+1000 Amber" (`NUT_THU`): xóa trước khi cho người mới chơi.
