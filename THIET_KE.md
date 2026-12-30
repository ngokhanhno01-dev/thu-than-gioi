# Kế hoạch game Spin of Crowns — bản tóm tắt
Cập nhật: 30/12/2026. Làm xong phần nào thì cập nhật file này.

## Ý tưởng (đã chốt)
- Online, phòng 8–10 người kiểu Đấu Trường Chân Lý. Mỗi người 100 máu, đấu luân phiên đến khi còn 1.
- Lối chơi như Slotbound: máy quay 3×3 ra lính. Góc nhìn ngang.
- Đồ họa pixel kiểu 9 Kings. Tự làm asset, không sao chép.
- Chơi trên điện thoại.

## Máy quay (đã chốt)
- Quay được lính của mọi tộc.
- Gom đủ 3 con giống nhau thì lên sao.
- 3 ô thẳng hàng cùng tộc: thưởng thêm vàng.
- Dùng vàng nâng cấp máy để tăng tỉ lệ lính bậc cao.

| Cấp | Giá | B1 | B2 | B3 | B4 | B5 |
|---|---|---|---|---|---|---|
| 1 | — | 80 | 20 | 0 | 0 | 0 |
| 2 | 10 | 60 | 30 | 10 | 0 | 0 |
| 3 | 20 | 45 | 33 | 20 | 2 | 0 |
| 4 | 36 | 30 | 35 | 27 | 7 | 1 |
| 5 | 56 | 20 | 28 | 32 | 16 | 4 |
| 6 | 80 | 15 | 20 | 30 | 27 | 8 |

Kinh tế (số tạm, chơi thử rồi cân): 10 vàng/vòng, thắng +2; quay 3 vàng, lượt đầu vòng miễn phí; lãi +1 mỗi 10 vàng, tối đa +5.

## Tộc và lính
| Bậc | Nhân | Thú | Tinh linh | Vong linh |
|---|---|---|---|---|
| 1 | Dân binh | Sói con | Đom đóm | Xương khô |
| 2 | Cung thủ | Chiến binh Lợn | Cung thủ lá | Xác sống |
| 3 | Lính khiên | Người Sói | Tư tế | Cung thủ xương |
| 4 | Kỵ sĩ | Gấu chiến | Vệ binh cây | Pháp sư tử linh |
| 5 | Đại tướng | Tù trưởng Voi | Nữ hoàng Rừng | Rồng xương |

## Buff tộc (mốc 2 / 3 / 5 loại lính khác nhau)
| Tộc | 2 | 3 | 5 |
|---|---|---|---|
| Nhân | +giáp cả đội | khoá 1 cột khi quay | toàn đội +sát thương, +giáp mạnh |
| Thú | +tốc đánh | hút máu | đồng đội chết thì cả bầy cuồng nộ |
| Tinh linh | hồi máu nhẹ | +tầm đánh | máy ra thêm ô Wild |
| Vong linh | 20% sống dậy | lính chết gọi xương khô | Rồng xương miễn phí mỗi trận |

## Trận đấu và kỹ thuật (đề xuất)
- Mỗi vòng khoảng 30 giây quay, sau đó đánh tự động. Lẻ người: đấu bản sao đội hình.
- Thua mất máu theo số vòng + số quân địch còn sống.
- Server giữ phòng, đồng hồ, kết quả quay, máu. Trận đánh gửi đội hình + seed, máy tự mô phỏng (tất định).

## Chưa chốt
- (Đã chốt tên: Spin of Crowns. Logo, icon app: assets/ui/)
- Công trình và phép trên máy quay.
- Số lính tối đa trên sân, hàng chờ, bán lính.
- Máu, sát thương từng lính.
- Công nghệ server.

## Đã làm
- Logo, icon; màn chờ % → đăng nhập/đăng ký (xác nhận mật khẩu, nút xem) → sảnh. Tài khoản tạm lưu trên máy.
- 3 chế độ: đấu thường, xếp hạng (chờ online), đấu máy (bản thử game.js, 7 máy, tối đa 9 lính trên sân, hình khối tạm).

## Thứ tự làm
1. [ ] Bản thử đấu bot: máy quay, lên sao, buff tộc, nâng máy (hình khối tạm)
2. [ ] Cân số liệu
3. [ ] Online 8–10 người
4. [ ] Asset pixel, hiệu ứng
