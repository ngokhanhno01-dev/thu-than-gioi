# CÔNG THỨC CHẾ TẠO (người dùng tự thiết kế, bắt đầu 16/12/2026)

**Trạng thái:** ĐỦ TOÀN BỘ bảng bậc 1-10 (vũ khí 8 loại, khiên, Giáp, Quần, Mũ, Choàng, công cụ Rìu / Cuốc / Liềm + độ bền), người dùng chốt 16/12/2026. Chỉ ghi đúng những gì người dùng chốt. Đã code màn chế tạo (`ren.js`); `congthuc.js` chép từ bảng này, sửa thì sửa cả 2.

Phạm vi hiện tại: **vũ khí + khiên, bậc 1-10** (bậc 11 Hư không làm sau, chưa có nguyên liệu). Chế ở NPC Thợ rèn (chưa chốt chắc, xem `CHO-TIEU-NGUYEN-LIEU.md`). Giáp / mũ / quần / choàng làm bảng riêng. **NPC chế giáp (người dùng chốt 16/12/2026): bậc 1-2 (Lá, Da) ở Thợ may; bậc 3-10 ở Thợ rèn.**

**Luật chốt 16/12/2026: cùng bậc thì mọi loại vũ khí ngang nhau về TỔNG số nguyên liệu và Vỏ Sò (lấy Kiếm làm chuẩn); mỗi loại khác nhau ở LOẠI nguyên liệu theo hình dạng; mỗi bậc chỉ dùng nguyên liệu cùng chủ đề.**

**Ngoại lệ (người dùng chốt 16/12/2026): Cung và Nỏ bậc nào cũng có Dây thừng, kể cả bậc 4-10.** (Gỗ vẫn chỉ bậc 1-3.)

Đã chốt: phẩm món chế ra là NGẪU NHIÊN; không có sắt; Balo chỉ chứa nguyên liệu + thuốc.

## Cách điền
Mỗi ô "Nguyên liệu" ghi dạng `số Tên`, cách nhau dấu phẩy, tên đúng như bảng bên dưới. Ví dụ: `8 Thỏi đồng, 3 Gỗ, 4 Nanh vuốt, 1 Lõi Rừng`. Cột "Vỏ Sò" để trống nếu không tính phí.

## Nguyên liệu hiện có trong game (tên đúng như `ICON` trong `balo.js`)
- **Nhặt / chặt / đào:** Gỗ, Cành khô, Cành băng (tính chung là Gỗ), Đá, Đá cuội, Đá dung nham vụn, Cỏ sợi, Cỏ rừng, Cỏ đuôi mèo, Cỏ băng, Lá cây, Lá to, Lá thùa, Lá thông tuyết, Xương
- **Quặng và đá quý:** Quặng đồng, Quặng bạc, Quặng vàng, Kim cương, Lục bảo, Đá hắc diệm, Quặng dung nham
- **Từ thú:** Da thú, Lông len, Nanh vuốt, Thịt, Vảy cứng, Mảnh băng, Tim lửa, Gel slime, Túi độc
- **Lõi boss:** Lõi Rừng, Lõi Đầm, Lõi Sa Mạc, Lõi Tuyết, Lõi Lửa
- **Gia công (làm ở trạm ngoài map):** Dây thừng (3 Cỏ sợi), Vải (8 Cỏ sợi, TẠM), Da thuộc (2 Da thú), Than (2 Gỗ), Thỏi đồng / Thỏi bạc / Thỏi vàng (2 Quặng + 1 Than), Khối dung nham (2 Quặng dung nham + 1 Than), Kim cương mài / Lục bảo mài / Hắc diệm mài (2 viên đá = 1 bản)
- **Quả, nấm, hoa:** để dành cho thuốc / nấu ăn
- **Tiền:** Vỏ Sò, Amber (chưa có chỗ tiêu)

## Bậc
| Bậc | Tên |
|---|---|
| 1 | Gỗ |
| 2 | Đá |
| 3 | Xương |
| 4 | Đồng |
| 5 | Bạc |
| 6 | Vàng |
| 7 | Kim cương |
| 8 | Lục bảo |
| 9 | Hắc diệm |
| 10 | Dung nham |

## Kiếm
**Người dùng duyệt hướng 16/12/2026; số lượng và Vỏ Sò vẫn TẠM.** Luật: mỗi bậc chỉ dùng nguyên liệu cùng chủ đề (chất liệu của bậc + đồ rơi của vùng); Gỗ + Dây thừng chỉ bậc 1-3, từ bậc 4 dùng Than tôi luyện. Lõi boss chỉ ở bậc 4, 5, 6, 8, 10. Không dùng Da thuộc / Vải (để dành cho giáp). Mỗi loại vũ khí phải có công thức KHÁC nhau theo hình dạng (người dùng chốt).

| Bậc | Nguyên liệu | Vỏ Sò |
|---|---|---|
| 1 Gỗ | 8 Gỗ, 2 Dây thừng, 2 Gel slime | 50 |
| 2 Đá | 8 Đá, 3 Gỗ, 3 Dây thừng | 200 |
| 3 Xương | 8 Xương, 4 Nanh vuốt, 2 Gỗ, 2 Dây thừng | 450 |
| 4 Đồng | 8 Thỏi đồng, 4 Nanh vuốt, 2 Than, 1 Lõi Rừng | 800 |
| 5 Bạc | 8 Thỏi bạc, 6 Túi độc, 3 Gel slime, 2 Than, 1 Lõi Đầm | 1250 |
| 6 Vàng | 8 Thỏi vàng, 8 Vảy cứng, 4 Gel slime, 3 Than, 1 Lõi Sa Mạc | 1800 |
| 7 Kim cương | 8 Kim cương mài, 10 Mảnh băng, 4 Lông len, 3 Than | 2450 |
| 8 Lục bảo | 8 Lục bảo mài, 12 Mảnh băng, 4 Lông len, 3 Than, 1 Lõi Tuyết | 3200 |
| 9 Hắc diệm | 8 Hắc diệm mài, 14 Tim lửa, 4 Nanh vuốt, 5 Than | 4050 |
| 10 Dung nham | 8 Khối dung nham, 16 Tim lửa, 4 Nanh vuốt, 6 Than, 1 Lõi Lửa | 5000 |

## Đao
**Người dùng duyệt 16/12/2026.** Tổng số nguyên liệu + Vỏ Sò mỗi bậc BẰNG Kiếm; khác ở loại nguyên liệu (nhiều Than tôi lưỡi cong).

| Bậc | Nguyên liệu | Vỏ Sò |
|---|---|---|
| 1 Gỗ | 8 Gỗ, 2 Dây thừng, 2 Lông len | 50 |
| 2 Đá | 8 Đá, 2 Gỗ, 2 Dây thừng, 2 Lông len | 200 |
| 3 Xương | 8 Xương, 2 Gỗ, 2 Dây thừng, 4 Lông len | 450 |
| 4 Đồng | 8 Thỏi đồng, 4 Than, 2 Xương, 1 Lõi Rừng | 800 |
| 5 Bạc | 8 Thỏi bạc, 4 Than, 4 Túi độc, 3 Xương, 1 Lõi Đầm | 1250 |
| 6 Vàng | 8 Thỏi vàng, 5 Than, 10 Vảy cứng, 1 Lõi Sa Mạc | 1800 |
| 7 Kim cương | 8 Kim cương mài, 5 Than, 8 Mảnh băng, 4 Lông len | 2450 |
| 8 Lục bảo | 8 Lục bảo mài, 6 Than, 10 Mảnh băng, 3 Lông len, 1 Lõi Tuyết | 3200 |
| 9 Hắc diệm | 8 Hắc diệm mài, 6 Than, 15 Tim lửa, 2 Nanh vuốt | 4050 |
| 10 Dung nham | 8 Khối dung nham, 7 Than, 17 Tim lửa, 2 Nanh vuốt, 1 Lõi Lửa | 5000 |

## Rìu chiến
**Người dùng duyệt 16/12/2026.** Cán dài + đầu nặng (Gỗ, Đá ở bậc thấp; nhiều Than, Mảnh băng ở bậc cao). Núi Lửa chỉ có Tim lửa / Nanh vuốt / Than / Lõi Lửa nên bậc 9-10 các loại khá giống nhau; muốn khác cần thêm nguyên liệu Núi Lửa.

| Bậc | Nguyên liệu | Vỏ Sò |
|---|---|---|
| 1 Gỗ | 8 Gỗ, 2 Đá, 2 Dây thừng | 50 |
| 2 Đá | 8 Đá, 4 Gỗ, 2 Dây thừng | 200 |
| 3 Xương | 8 Xương, 4 Gỗ, 4 Dây thừng | 450 |
| 4 Đồng | 8 Thỏi đồng, 3 Than, 3 Nanh vuốt, 1 Lõi Rừng | 800 |
| 5 Bạc | 8 Thỏi bạc, 3 Than, 5 Túi độc, 3 Gel slime, 1 Lõi Đầm | 1250 |
| 6 Vàng | 8 Thỏi vàng, 4 Than, 6 Vảy cứng, 5 Gel slime, 1 Lõi Sa Mạc | 1800 |
| 7 Kim cương | 8 Kim cương mài, 4 Than, 13 Mảnh băng | 2450 |
| 8 Lục bảo | 8 Lục bảo mài, 5 Than, 14 Mảnh băng, 1 Lõi Tuyết | 3200 |
| 9 Hắc diệm | 8 Hắc diệm mài, 5 Than, 12 Tim lửa, 6 Nanh vuốt | 4050 |
| 10 Dung nham | 8 Khối dung nham, 6 Than, 14 Tim lửa, 6 Nanh vuốt, 1 Lõi Lửa | 5000 |

## Búa
**Người dùng chốt 16/12/2026.** Loại nặng nhất: nhiều Đá và Than, ít vật rơi từ thú.

| Bậc | Nguyên liệu | Vỏ Sò |
|---|---|---|
| 1 Gỗ | 8 Gỗ, 3 Đá, 1 Dây thừng | 50 |
| 2 Đá | 10 Đá, 3 Gỗ, 1 Dây thừng | 200 |
| 3 Xương | 8 Xương, 4 Đá, 3 Gỗ, 1 Dây thừng | 450 |
| 4 Đồng | 8 Thỏi đồng, 4 Than, 2 Nanh vuốt, 1 Lõi Rừng | 800 |
| 5 Bạc | 8 Thỏi bạc, 5 Than, 3 Túi độc, 3 Xương, 1 Lõi Đầm | 1250 |
| 6 Vàng | 8 Thỏi vàng, 6 Than, 5 Vảy cứng, 4 Gel slime, 1 Lõi Sa Mạc | 1800 |
| 7 Kim cương | 8 Kim cương mài, 6 Than, 6 Mảnh băng, 5 Lông len | 2450 |
| 8 Lục bảo | 8 Lục bảo mài, 7 Than, 7 Mảnh băng, 5 Lông len, 1 Lõi Tuyết | 3200 |
| 9 Hắc diệm | 8 Hắc diệm mài, 8 Than, 10 Tim lửa, 5 Nanh vuốt | 4050 |
| 10 Dung nham | 8 Khối dung nham, 9 Than, 12 Tim lửa, 5 Nanh vuốt, 1 Lõi Lửa | 5000 |

## Thương
**Người dùng chốt 16/12/2026.** Cán dài (nhiều Gỗ bậc thấp), thân nhẹ (ít Than, nhiều vật vùng làm mũi), Lông len làm túm cờ.

| Bậc | Nguyên liệu | Vỏ Sò |
|---|---|---|
| 1 Gỗ | 9 Gỗ, 2 Dây thừng, 1 Lông len | 50 |
| 2 Đá | 8 Đá, 5 Gỗ, 1 Lông len | 200 |
| 3 Xương | 8 Xương, 5 Gỗ, 2 Dây thừng, 1 Lông len | 450 |
| 4 Đồng | 8 Thỏi đồng, 2 Than, 4 Lông len, 1 Lõi Rừng | 800 |
| 5 Bạc | 8 Thỏi bạc, 3 Than, 6 Túi độc, 2 Gel slime, 1 Lõi Đầm | 1250 |
| 6 Vàng | 8 Thỏi vàng, 4 Than, 9 Vảy cứng, 2 Gel slime, 1 Lõi Sa Mạc | 1800 |
| 7 Kim cương | 8 Kim cương mài, 3 Than, 9 Mảnh băng, 5 Lông len | 2450 |
| 8 Lục bảo | 8 Lục bảo mài, 4 Than, 11 Mảnh băng, 4 Lông len, 1 Lõi Tuyết | 3200 |
| 9 Hắc diệm | 8 Hắc diệm mài, 5 Than, 16 Tim lửa, 2 Nanh vuốt | 4050 |
| 10 Dung nham | 8 Khối dung nham, 6 Than, 18 Tim lửa, 2 Nanh vuốt, 1 Lõi Lửa | 5000 |

## Cung
**Người dùng chốt 16/12/2026.** Bậc nào cũng có Dây thừng (dây cung), nhiều dây hơn Nỏ.

| Bậc | Nguyên liệu | Vỏ Sò |
|---|---|---|
| 1 Gỗ | 8 Gỗ, 4 Dây thừng | 50 |
| 2 Đá | 8 Đá, 2 Gỗ, 4 Dây thừng | 200 |
| 3 Xương | 8 Xương, 3 Gỗ, 5 Dây thừng | 450 |
| 4 Đồng | 8 Thỏi đồng, 4 Dây thừng, 1 Than, 1 Nanh vuốt, 1 Lõi Rừng | 800 |
| 5 Bạc | 8 Thỏi bạc, 5 Dây thừng, 2 Than, 4 Túi độc, 1 Lõi Đầm | 1250 |
| 6 Vàng | 8 Thỏi vàng, 6 Dây thừng, 2 Than, 4 Gel slime, 3 Vảy cứng, 1 Lõi Sa Mạc | 1800 |
| 7 Kim cương | 8 Kim cương mài, 7 Dây thừng, 2 Than, 5 Lông len, 3 Mảnh băng | 2450 |
| 8 Lục bảo | 8 Lục bảo mài, 8 Dây thừng, 2 Than, 5 Lông len, 4 Mảnh băng, 1 Lõi Tuyết | 3200 |
| 9 Hắc diệm | 8 Hắc diệm mài, 9 Dây thừng, 3 Than, 4 Nanh vuốt, 7 Tim lửa | 4050 |
| 10 Dung nham | 8 Khối dung nham, 10 Dây thừng, 3 Than, 5 Nanh vuốt, 8 Tim lửa, 1 Lõi Lửa | 5000 |

## Nỏ
**Người dùng chốt 16/12/2026.** Bậc nào cũng có Dây thừng; báng và lẫy cứng nên nhiều Than hơn Cung.

| Bậc | Nguyên liệu | Vỏ Sò |
|---|---|---|
| 1 Gỗ | 8 Gỗ, 3 Dây thừng, 1 Đá | 50 |
| 2 Đá | 8 Đá, 3 Gỗ, 2 Dây thừng, 1 Lông len | 200 |
| 3 Xương | 8 Xương, 4 Gỗ, 3 Dây thừng, 1 Nanh vuốt | 450 |
| 4 Đồng | 8 Thỏi đồng, 3 Than, 2 Dây thừng, 1 Nanh vuốt, 1 Lõi Rừng | 800 |
| 5 Bạc | 8 Thỏi bạc, 4 Than, 3 Dây thừng, 4 Túi độc, 1 Lõi Đầm | 1250 |
| 6 Vàng | 8 Thỏi vàng, 4 Than, 4 Dây thừng, 7 Vảy cứng, 1 Lõi Sa Mạc | 1800 |
| 7 Kim cương | 8 Kim cương mài, 4 Than, 4 Dây thừng, 9 Mảnh băng | 2450 |
| 8 Lục bảo | 8 Lục bảo mài, 5 Than, 5 Dây thừng, 9 Mảnh băng, 1 Lõi Tuyết | 3200 |
| 9 Hắc diệm | 8 Hắc diệm mài, 6 Than, 5 Dây thừng, 6 Nanh vuốt, 6 Tim lửa | 4050 |
| 10 Dung nham | 8 Khối dung nham, 7 Than, 6 Dây thừng, 6 Nanh vuốt, 7 Tim lửa, 1 Lõi Lửa | 5000 |

## Boomerang
**Người dùng chốt 16/12/2026.** Cánh cong nhẹ (ít Than), chủ yếu là thứ làm mép cánh sắc.

| Bậc | Nguyên liệu | Vỏ Sò |
|---|---|---|
| 1 Gỗ | 10 Gỗ, 1 Dây thừng, 1 Gel slime | 50 |
| 2 Đá | 8 Đá, 4 Gỗ, 1 Dây thừng, 1 Lông len | 200 |
| 3 Xương | 8 Xương, 3 Gỗ, 1 Dây thừng, 4 Nanh vuốt | 450 |
| 4 Đồng | 8 Thỏi đồng, 1 Than, 3 Nanh vuốt, 2 Lông len, 1 Lõi Rừng | 800 |
| 5 Bạc | 8 Thỏi bạc, 2 Than, 6 Xương, 3 Gel slime, 1 Lõi Đầm | 1250 |
| 6 Vàng | 8 Thỏi vàng, 2 Than, 13 Vảy cứng, 1 Lõi Sa Mạc | 1800 |
| 7 Kim cương | 8 Kim cương mài, 2 Than, 15 Mảnh băng | 2450 |
| 8 Lục bảo | 8 Lục bảo mài, 2 Than, 14 Mảnh băng, 3 Lông len, 1 Lõi Tuyết | 3200 |
| 9 Hắc diệm | 8 Hắc diệm mài, 3 Than, 14 Nanh vuốt, 6 Tim lửa | 4050 |
| 10 Dung nham | 8 Khối dung nham, 3 Than, 16 Nanh vuốt, 7 Tim lửa, 1 Lõi Lửa | 5000 |

## Khiên
**Người dùng chốt 16/12/2026.** Tấm chắn gia cố: nhiều chất liệu chính (10 thay vì 8) và vật cứng.

| Bậc | Nguyên liệu | Vỏ Sò |
|---|---|---|
| 1 Gỗ | 10 Gỗ, 2 Đá | 50 |
| 2 Đá | 10 Đá, 4 Gỗ | 200 |
| 3 Xương | 10 Xương, 4 Gỗ, 2 Dây thừng | 450 |
| 4 Đồng | 10 Thỏi đồng, 2 Than, 2 Xương, 1 Lõi Rừng | 800 |
| 5 Bạc | 10 Thỏi bạc, 3 Than, 4 Xương, 2 Túi độc, 1 Lõi Đầm | 1250 |
| 6 Vàng | 10 Thỏi vàng, 3 Than, 10 Vảy cứng, 1 Lõi Sa Mạc | 1800 |
| 7 Kim cương | 10 Kim cương mài, 3 Than, 12 Mảnh băng | 2450 |
| 8 Lục bảo | 10 Lục bảo mài, 4 Than, 10 Mảnh băng, 3 Lông len, 1 Lõi Tuyết | 3200 |
| 9 Hắc diệm | 10 Hắc diệm mài, 5 Than, 12 Tim lửa, 4 Nanh vuốt | 4050 |
| 10 Dung nham | 10 Khối dung nham, 6 Than, 14 Tim lửa, 4 Nanh vuốt, 1 Lõi Lửa | 5000 |

## Giáp
**Người dùng chốt 16/12/2026.** Tổng nguyên liệu + Vỏ Sò bằng Kiếm. Bậc 1-2 ở Thợ may, bậc 3-10 ở Thợ rèn. Quần khoảng 3/4 Giáp; Mũ và Choàng khoảng 1/2 (cả nguyên liệu lẫn Vỏ Sò).

| Bậc | Nguyên liệu | Vỏ Sò |
|---|---|---|
| 1 Lá | 6 Lá cây, 4 Vải, 2 Dây thừng | 50 |
| 2 Da | 8 Da thuộc, 2 Vải, 4 Dây thừng | 200 |
| 3 Xương | 8 Xương, 6 Da thuộc, 2 Vải | 450 |
| 4 Đồng | 6 Thỏi đồng, 4 Da thuộc, 2 Vải, 2 Nanh vuốt, 1 Lõi Rừng | 800 |
| 5 Bạc | 8 Thỏi bạc, 4 Da thuộc, 3 Vải, 4 Túi độc, 1 Lõi Đầm | 1250 |
| 6 Vàng | 8 Thỏi vàng, 4 Da thuộc, 5 Vải, 6 Vảy cứng, 1 Lõi Sa Mạc | 1800 |
| 7 Kim cương | 8 Kim cương mài, 6 Da thuộc, 5 Vải, 6 Lông len | 2450 |
| 8 Lục bảo | 8 Lục bảo mài, 6 Da thuộc, 6 Vải, 7 Lông len, 1 Lõi Tuyết | 3200 |
| 9 Hắc diệm | 8 Hắc diệm mài, 6 Da thuộc, 6 Vải, 11 Tim lửa | 4050 |
| 10 Dung nham | 8 Khối dung nham, 6 Da thuộc, 7 Vải, 13 Tim lửa, 1 Lõi Lửa | 5000 |

## Quần
**Người dùng chốt 16/12/2026.** Khoảng 3/4 Giáp, không cần Lõi boss.

| Bậc | Nguyên liệu | Vỏ Sò |
|---|---|---|
| 1 Lá | 5 Lá cây, 2 Vải, 2 Dây thừng | 40 |
| 2 Da | 6 Da thuộc, 2 Vải, 3 Dây thừng | 150 |
| 3 Xương | 6 Xương, 4 Da thuộc, 2 Vải | 340 |
| 4 Đồng | 5 Thỏi đồng, 3 Da thuộc, 2 Vải, 1 Nanh vuốt | 600 |
| 5 Bạc | 6 Thỏi bạc, 3 Da thuộc, 3 Vải, 3 Túi độc | 940 |
| 6 Vàng | 6 Thỏi vàng, 3 Da thuộc, 4 Vải, 5 Vảy cứng | 1350 |
| 7 Kim cương | 6 Kim cương mài, 4 Da thuộc, 4 Vải, 5 Lông len | 1840 |
| 8 Lục bảo | 6 Lục bảo mài, 5 Da thuộc, 5 Vải, 5 Lông len | 2400 |
| 9 Hắc diệm | 6 Hắc diệm mài, 4 Da thuộc, 5 Vải, 8 Tim lửa | 3040 |
| 10 Dung nham | 6 Khối dung nham, 5 Da thuộc, 5 Vải, 10 Tim lửa | 3750 |

## Mũ
**Người dùng chốt 16/12/2026.** Khoảng 1/2 Giáp, không cần Lõi boss.

| Bậc | Nguyên liệu | Vỏ Sò |
|---|---|---|
| 1 Lá | 3 Lá cây, 2 Vải, 1 Dây thừng | 25 |
| 2 Da | 4 Da thuộc, 1 Vải, 2 Dây thừng | 100 |
| 3 Xương | 4 Xương, 3 Da thuộc, 1 Vải | 225 |
| 4 Đồng | 4 Thỏi đồng, 2 Da thuộc, 1 Vải, 1 Nanh vuốt | 400 |
| 5 Bạc | 4 Thỏi bạc, 2 Da thuộc, 2 Vải, 2 Túi độc | 625 |
| 6 Vàng | 4 Thỏi vàng, 2 Da thuộc, 2 Vải, 4 Vảy cứng | 900 |
| 7 Kim cương | 4 Kim cương mài, 3 Da thuộc, 2 Vải, 4 Lông len | 1225 |
| 8 Lục bảo | 4 Lục bảo mài, 3 Da thuộc, 3 Vải, 4 Lông len | 1600 |
| 9 Hắc diệm | 4 Hắc diệm mài, 3 Da thuộc, 3 Vải, 6 Tim lửa | 2025 |
| 10 Dung nham | 4 Khối dung nham, 3 Da thuộc, 4 Vải, 7 Tim lửa | 2500 |

## Choàng
**Người dùng chốt 16/12/2026.** Khoảng 1/2 Giáp, nhiều Vải, ít chất liệu cứng, không cần Lõi boss.

| Bậc | Nguyên liệu | Vỏ Sò |
|---|---|---|
| 1 Lá | 2 Lá cây, 3 Vải, 1 Dây thừng | 25 |
| 2 Da | 2 Da thuộc, 3 Vải, 2 Dây thừng | 100 |
| 3 Xương | 2 Xương, 1 Da thuộc, 5 Vải | 225 |
| 4 Đồng | 2 Thỏi đồng, 4 Vải, 2 Lông len | 400 |
| 5 Bạc | 2 Thỏi bạc, 5 Vải, 3 Túi độc | 625 |
| 6 Vàng | 2 Thỏi vàng, 6 Vải, 4 Vảy cứng | 900 |
| 7 Kim cương | 2 Kim cương mài, 5 Vải, 6 Lông len | 1225 |
| 8 Lục bảo | 2 Lục bảo mài, 6 Vải, 6 Lông len | 1600 |
| 9 Hắc diệm | 2 Hắc diệm mài, 8 Vải, 6 Tim lửa | 2025 |
| 10 Dung nham | 2 Khối dung nham, 9 Vải, 7 Tim lửa | 2500 |


## Công cụ (Rìu đốn củi, Cuốc, Liềm)
**Người dùng chốt 16/12/2026: công cụ KHÔNG có cấp (level) và phẩm.** Công cụ có THANH ĐỘ BỀN. Số lần dùng (người dùng chốt 16/12/2026):

| Bậc | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 |
|---|---|---|---|---|---|---|---|---|---|---|
| Số lần dùng | 15 | 18 | 20 | 25 | 30 | 35 | 40 | 45 | 50 | 60 |

Cách chạy (người dùng chốt 16/12/2026): xong 1 lần chặt / đào / nhặt thì trừ 1; hết thì không dùng được (không mất); sửa ở Thợ rèn, tốn khoảng 1/4 công thức. Chỉ công cụ có độ bền.

### Rìu đốn củi
**Người dùng chốt 16/12/2026.**

| Bậc | Nguyên liệu | Vỏ Sò |
|---|---|---|
| 1 Gỗ | 4 Gỗ, 1 Đá, 1 Dây thừng | 25 |
| 2 Đá | 4 Đá, 2 Gỗ, 1 Dây thừng | 100 |
| 3 Xương | 4 Xương, 2 Gỗ, 2 Dây thừng | 225 |
| 4 Đồng | 5 Thỏi đồng, 3 Than | 400 |
| 5 Bạc | 6 Thỏi bạc, 4 Than | 625 |
| 6 Vàng | 7 Thỏi vàng, 5 Than | 900 |
| 7 Kim cương | 8 Kim cương mài, 5 Than | 1225 |
| 8 Lục bảo | 8 Lục bảo mài, 6 Than | 1600 |
| 9 Hắc diệm | 8 Hắc diệm mài, 5 Than, 3 Tim lửa | 2025 |
| 10 Dung nham | 8 Khối dung nham, 6 Than, 4 Tim lửa | 2500 |

### Cuốc
**Người dùng chốt 16/12/2026.**

| Bậc | Nguyên liệu | Vỏ Sò |
|---|---|---|
| 1 Gỗ | 3 Gỗ, 2 Đá, 1 Dây thừng | 25 |
| 2 Đá | 5 Đá, 1 Gỗ, 1 Dây thừng | 100 |
| 3 Xương | 4 Xương, 2 Đá, 1 Gỗ, 1 Dây thừng | 225 |
| 4 Đồng | 6 Thỏi đồng, 2 Than | 400 |
| 5 Bạc | 7 Thỏi bạc, 3 Than | 625 |
| 6 Vàng | 8 Thỏi vàng, 4 Than | 900 |
| 7 Kim cương | 9 Kim cương mài, 4 Than | 1225 |
| 8 Lục bảo | 9 Lục bảo mài, 5 Than | 1600 |
| 9 Hắc diệm | 9 Hắc diệm mài, 5 Than, 2 Tim lửa | 2025 |
| 10 Dung nham | 9 Khối dung nham, 6 Than, 3 Tim lửa | 2500 |

### Liềm
**Người dùng chốt 16/12/2026.**

| Bậc | Nguyên liệu | Vỏ Sò |
|---|---|---|
| 1 Gỗ | 3 Gỗ, 1 Đá, 2 Dây thừng | 25 |
| 2 Đá | 3 Đá, 2 Gỗ, 2 Dây thừng | 100 |
| 3 Xương | 4 Xương, 2 Gỗ, 2 Dây thừng | 225 |
| 4 Đồng | 4 Thỏi đồng, 4 Than | 400 |
| 5 Bạc | 5 Thỏi bạc, 5 Than | 625 |
| 6 Vàng | 6 Thỏi vàng, 6 Than | 900 |
| 7 Kim cương | 7 Kim cương mài, 6 Than | 1225 |
| 8 Lục bảo | 7 Lục bảo mài, 7 Than | 1600 |
| 9 Hắc diệm | 7 Hắc diệm mài, 7 Than, 2 Tim lửa | 2025 |
| 10 Dung nham | 7 Khối dung nham, 8 Than, 3 Tim lửa | 2500 |

