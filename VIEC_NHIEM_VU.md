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
- [x] A1. `nhiemvu.js`: dữ liệu + trạng thái + API `NV.bao(sk, ten, so)`, `NV.gioiThieu(ten)`, `NV.chuaGap()`. Nạp trước `game.js`. ĐÃ CÓ nhiệm vụ 0 "Làm quen làng Booga" (14 NPC, xem Ghi chú). Nhiệm vụ 1 (hình nộm) CHƯA thêm dữ liệu, làm ở B1.
- [x] A2. Khung nhỏ ghi việc đang làm (`NV.ve` trong `nhiemvu.js`, gọi ở `game.js` ngay trước `TB.ve`): bảng tối bo góc, tên nhiệm vụ + tiến độ + thanh xanh, góc trái, ngay trên khung thông báo nhặt (y = 33% chiều cao - 52). Chưa chơi thử, vị trí có thể đè thanh khác: chỉnh `x, y` trong `ve`.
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
- Gacha vòng thường = 30 Amber (`thucuoi.js` `VONG`). Nút thử "+1000 Amber" ở màn gacha: đã xóa 17/12.
- 17/12 A1 + nhiệm vụ 0 "Làm quen làng Booga": nhiệm vụ đầu chuỗi, giới thiệu đủ 14 NPC quảng trường (Trưởng làng, Ly Ly, Thương nhân, Thợ rèn, Thợ may, Thợ khai thác, Đầu bếp, Dược sư, Thợ săn, Thu thập, Ngư phủ, Chủ trại thú cưỡi, Người nuôi thú cưng, Kho). Cách chạy: LẦN ĐẦU bấm mỗi NPC chỉ hiện 1 câu giới thiệu + "n/14" (chưa mở màn chức năng); bấm lần sau mới mở như cũ. Trưởng làng lần đầu vẫn tặng bộ công cụ. Móc ở `game.js` `tuongTac` (khối `NV.gioiThieu`). Câu giới thiệu của Dược sư, Thu thập, Ngư phủ, Thương nhân là nháp (chưa rõ chức năng chính), cần người dùng sửa. Quà: 30 Vỏ Sò (`thuong.voso`, tự trao khi xong). Đã sửa câu Dược sư / Ngư phủ / Thương nhân theo người dùng; Thợ khai thác = nâng khả năng thu thập của Rìu, Cuốc, Liềm (đã có). Thu thập = CHƯA CÓ chức năng, sau này ép Totem / Rune cho vũ khí, giáp, thú cưỡi, thú cưng (người dùng chốt 17/12). Đã chạy `node --check` + thử logic bằng node, chưa chơi trong game.
