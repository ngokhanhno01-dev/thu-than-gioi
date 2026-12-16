# THÊM CHỈ SỐ (nhánh `the-gioi-mo`), chốt 12/12/2026

**Trạng thái (12/12/2026): XONG chỉ số cơ bản ĐỒNG CỎ + NHÂN VẬT cấp 1** (người dùng xác nhận).

| Phần | Trạng thái |
|---|---|
| Thú Đồng Cỏ (cấp 1-15, máu / công / thủ / tốc) | Xong. Slime thiên công, Cừu thiên thủ, Nai thiên tốc độ |
| Nhân vật cấp 1 (máu, công, thủ, chết, hồi sinh, bục hồi máu) | Xong |
| Rừng Rậm (thú thường + 4 boss) | Xong (13/12/2026, người dùng chốt): chỉ số tính lên từ Đồng Cỏ theo công thức, chia cấp theo nhà, chia đặc tính thú + boss. Chưa chơi thử thực tế; boss giữ cấp 30 |
| Đầm Lầy (thú thường + 4 boss) | Xong (13/12/2026, người dùng chốt): chia cấp theo nhà + đặc tính. Chưa chơi thử thực tế; boss cấp 45 |
| Sa Mạc (thú thường + 4 boss) | Xong (13/12/2026, người dùng chốt): chia cấp theo nhà + đặc tính. Chưa chơi thử thực tế; boss cấp 62 |
| Núi Tuyết (thú thường + 4 boss) | Xong (13/12/2026, người dùng chốt): chia cấp theo nhà + đặc tính. Chưa chơi thử thực tế; boss cấp 80 |
| Núi Lửa (thú thường + 4 boss) | Xong (13/12/2026, người dùng chốt): chia cấp theo nhà + đặc tính. Chưa chơi thử thực tế; boss cấp 100 | Đã áp công thức trong code, CHƯA duyệt / cân bằng |

Nhân vật mới vào game không có gì (không vũ khí, khiên, giáp, thú cưỡi). Trong game không còn đồ test.

## Phạm vi
- 6 vùng: Đồng Cỏ (thấp) -> Núi Lửa (cao). Cấp tối đa tạm thời 100. Void tính riêng, làm sau.
- Người dùng muốn con số LỚN cho "đã mắt".

## Cấp theo vùng
Thú thường: cấp ngẫu nhiên trong khoảng của vùng. Boss: cấp cao nhất vùng.

| Vùng | Cấp | Máu thú | Công thú | Máu boss |
|---|---|---|---|---|
| Đồng Cỏ | 1-15 | 1K -> 2,9K | 100 -> 260 | không có boss |
| Rừng Rậm | 16-30 | 3,2K -> 9,3K | 280 -> 710 | 140K |
| Đầm Lầy | 31-45 | 10K -> 30K | 760 -> 2K | 450K |
| Sa Mạc | 46-62 | 32K -> 109K | 2,1K -> 6,2K | 1,6M |
| Núi Tuyết | 63-80 | 118K -> 437K | 6,6K -> 21K | 6,6M |
| Núi Lửa | 81-100 | 472K -> 2,04M | 22K -> 81K | 30M |

## Đồng Cỏ chia cấp theo nhà (13/12/2026, người dùng DUYỆT, chưa test trình duyệt; mới kiểm cú pháp bằng `node --check`)
- Đồng Cỏ KHÔNG có boss.
- Thú xếp theo độ khó chơi (không theo chỉ số): Slime yếu nhất (đòn dễ đoán, dễ combo), Cừu thường (nhịp đơn giản, trâu, đánh lâu để bù), Nai mạnh nhất (lối đánh khó nắm bắt; người chơi quen nhịp thì dễ hơn).
- Cấp spawn ngẫu nhiên theo nhà, không chồng nhau: Nhà Slime 1-5, Nhà Cừu 6-10, Nhà Nai 11-15.
- Code: `thu.js` hằng `CS_CAP_LOAI` (cạnh `CS_CAP`), `ganChiSo` dùng `CS_CAP_LOAI[b.id] || CS_CAP[L.vung]`. Loài không khai trong `CS_CAP_LOAI` vẫn dùng khoảng cấp của vùng, nên 5 vùng còn lại chưa bị đổi.
- Giữ nguyên hệ chỉ số: Slime thiên công, Cừu thiên thủ (trâu), Nai thiên tốc độ. Không thêm hệ số KN cho Cừu.
- Chưa làm: chia nhà tương tự cho 4 vùng sau Rừng Rậm (cần chốt vùng nào có boss).

## Rừng Rậm chia cấp theo nhà (13/12/2026, người dùng DUYỆT, chưa test trình duyệt; mới kiểm cú pháp bằng `node --check`)
- 4 loài thường xếp theo độ khó chơi, từ yếu đến mạnh: Heo Rừng (lao thẳng, dễ thấy trước) < Sói Xám (vòng đỏ + buff tốc đánh) < Raptor (combo 2 nhịp, lướt xuyên, buff tốc chạy) < Báo Đen (lao 2 nhịp dải dài + chảy máu 6 s).
- Cấp spawn: Heo 16-19, Sói 20-23, Raptor 24-26, Báo Đen 27-29. Cấp 30 chừa cho boss (4 boss tế đàn: Gấu, Hổ Răng Kiếm, Mãng Xà, Tinh Linh Cổ Thụ), boss vẫn cấp 30 theo `CS_CAP`.
- Code: `thu.js` `CS_CAP_LOAI` (thêm `heorung`, `soixam`, `raptor`, `baoden`). Hệ chỉ số giữ nguyên: Raptor + Báo Đen sát thủ, Heo + Sói cân bằng.
- Chưa làm: chia nhà cho Đầm Lầy, Sa Mạc, Núi Tuyết, Núi Lửa.

## Rừng Rậm: đặc tính thú + boss (13/12/2026, người dùng DUYỆT, chưa test trình duyệt; mới kiểm cú pháp bằng `node --check`)
- Thú thường: Heo Rừng = thủ (trâu 1,4 / 0,8 / 1,3); Sói Xám = tốc độ (hệ số 1, tốc x1,3); Raptor = công (sát thủ 0,75 / 1,35 / 0,8); Báo Đen = công + tốc độ (kiểu mới `satThuToc`: 0,75 / 1,35 / 0,8, tốc x1,3).
- Boss (nhân thêm máu x15, công x1,6, thủ x1,3): Gấu Cổ Đại = thủ (trâu); Hổ Răng Kiếm = công (sát thủ); Mãng Xà = tốc độ; Tinh Linh Cổ Thụ = hỗ trợ (0,9 / 0,85 / 1; trước đó tự rơi vào tầm xa vì tên loại `bossXa`).
- Code: `thu.js` `CS_RIENG` (thêm `heorung`, `soixam`, `boss-gaucodai`, `boss-horankiem`, `boss-mangxa`, `boss-tinhlinhcothu`; `baoden` đổi sang `satThuToc`) và `CS_KIEU.satThuToc`.
- Chỉ số mới (máu / công / thủ): Heo cấp 16 = 4.441 / 221 / 143, cấp 19 = 5.594 / 270 / 176. Sói 20-23 = 4.316 -> 5.437 / 362 -> 443 / 145 -> 177. Raptor 24-26 = 4.404 -> 5.136 / 640 -> 733 / 152 -> 174. Báo Đen 27-29 = 5.547 -> 6.470 / 784 -> 898 / 186 -> 213.
- Boss cấp 30: Gấu 195.663 / 911 / 481; Hổ 104.819 / 1.537 / 296; Mãng Xà 139.759 / 1.138 / 370; Tinh Linh 125.783 / 968 / 370. Cả 4 boss vẫn cấp 30.
- Cần chơi thử: Báo Đen (công + tốc độ) có quá đau với người chơi cấp 27 không.

## Đầm Lầy: chia cấp theo nhà + đặc tính (13/12/2026, người dùng DUYỆT, chưa test trình duyệt; mới kiểm cú pháp bằng `node --check`)
- 5 loài thường xếp theo độ khó chơi, từ yếu đến mạnh, kèm cấp và đặc tính: Slime Độc 31-33 (công) < Rùa Đá 34-36 (thủ, trâu) < Cóc Khổng Lồ 37-39 (tốc độ) < Chuồn Chuồn 40-42 (tầm xa) < Cây Ăn Thịt 43-44 (hỗ trợ; mạnh nhờ 5 cây con bắn độc). Cấp 45 chừa cho boss.
- Boss cấp 45, đặc tính: Cá Sấu = công (sát thủ); Rết Độc = tầm xa; Vua Nấm = hỗ trợ; Hydra = thủ (trâu).
- Chỉ số (máu / công / thủ): Slime Độc 7.547 / 1.028 / 244 -> 8.803 / 1.177 / 279. Rùa 17.746 / 746 / 485 -> 20.699 / 854 / 555. Cóc 15.968 / 1.142 / 457 -> 18.625 / 1.308 / 523. Chuồn Chuồn 16.092 / 1.609 / 448 -> 18.770 / 1.843 / 513. Cây Ăn Thịt 22.806 / 1.457 / 686 -> 24.630 / 1.559 / 734.
- Boss cấp 45: Cá Sấu 332.505 / 4.240 / 817; Rết 354.672 / 3.612 / 817; Vua Nấm 399.006 / 2.669 / 1.021; Hydra 620.675 / 2.512 / 1.327.
- Code: `thu.js` `CS_CAP_LOAI` (thêm 5 loài) và `CS_RIENG` (thêm `slimedoc`, `cockhonglo`, `chuongchuong`, `hoaanthit`, 4 boss; `ruada` đã là trâu từ trước).
- Cần chơi thử: máu Slime Độc (7,5K) so với Rùa (17,7K) nhảy gấp đôi giữa hai nhà liền kề; Hydra 620K máu là trận boss dài nhất vùng.
- Chưa làm: Sa Mạc, Núi Tuyết, Núi Lửa.

## Sa Mạc: chia cấp theo nhà + đặc tính (13/12/2026, người dùng DUYỆT, chưa test trình duyệt; mới kiểm cú pháp bằng `node --check`)
- 6 loài thường xếp theo độ khó chơi, từ yếu đến mạnh, kèm cấp và đặc tính: Slime Cát 46-48 (công) < Lạc Đà 49-51 (thủ, trâu) < Bọ Cạp 52-54 (tầm xa) < Thằn Lằn 55-57 (công + tốc độ) < Rắn Hổ Mang 58-59 (công) < Đà Điểu 60-61 (tốc độ). Cấp 62 chừa cho boss.
- Boss cấp 62, đặc tính: Giun Cát = tầm xa; Nhân Sư Đá = thủ (trâu); Bọ Hung = công; Chim Ưng = tốc độ.
- Chỉ số (máu / công / thủ): Slime Cát 23.940 / 2.835 / 672 -> 27.924 / 3.246 / 769. Lạc Đà 56.295 / 2.058 / 1.338 -> 65.662 / 2.357 / 1.532. Bọ Cạp 40.523 / 3.625 / 1.009 -> 47.266 / 4.150 / 1.155. Thằn Lằn 47.857 / 5.213 / 1.236 -> 55.820 / 5.968 / 1.415. Rắn 60.286 / 6.386 / 1.514 -> 65.109 / 6.833 / 1.620. Đà Điểu 93.757 / 5.416 / 2.166 -> 101.257 / 5.795 / 2.318.
- Boss cấp 62: Giun 1.312.292 / 11.408 / 2.579; Nhân Sư 2.296.510 / 7.936 / 4.191; Bọ Hung 1.230.273 / 13.393 / 2.579; Chim Ưng 1.640.364 / 9.920 / 3.224.
- Code: `thu.js` `CS_CAP_LOAI` (thêm 6 loài) và `CS_RIENG` (thêm `slimecat`, `bocap`, `thanlan`, `ranhomang`, `dadieu`, 4 boss; `lacda` đã là trâu từ trước).
- Cần chơi thử: thứ tự Thằn Lằn / Rắn / Đà Điểu (đoán theo mô tả đòn); Lạc Đà 56K máu + tự hồi có quá lâu không.
- Chưa làm: Núi Tuyết, Núi Lửa.

## Núi Tuyết: chia cấp theo nhà + đặc tính (13/12/2026, người dùng DUYỆT, chưa test trình duyệt; mới kiểm cú pháp bằng `node --check`)
- 7 loài thường xếp theo độ khó chơi, từ yếu đến mạnh, kèm cấp và đặc tính: Slime Pha Lê 63-65 (công) < Voi Ma Mút 66-68 (thủ, trâu) < Tinh Linh Tuyết 69-71 (hỗ trợ) < Tuần Lộc 72-73 (tốc độ) < Cú Tuyết 74-75 (tầm xa) < Cáo Tuyết 76-77 (công) < Sói Tuyết 78-79 (công + tốc độ). Cấp 80 chừa cho boss.
- Boss cấp 80, đặc tính: Rồng Băng = tầm xa; Gấu Tuyết = thủ (trâu); Yeti = công; Phượng Hoàng Băng = hỗ trợ.
- Chỉ số (máu / công / thủ): Slime Pha Lê 88.580 / 8.956 / 2.123 -> 103.319 / 10.254 / 2.431. Voi 208.292 / 6.502 / 4.226 -> 242.952 / 7.444 / 4.839. Tinh Linh 168.678 / 8.463 / 3.983 -> 196.746 / 9.689 / 4.560. Tuần Lộc 236.095 / 12.197 / 4.879 -> 254.983 / 13.051 / 5.220. Cú 220.305 / 16.059 / 4.469 -> 237.929 / 17.183 / 4.781. Cáo 240.903 / 21.583 / 5.116 -> 260.176 / 23.094 / 5.474. Sói 280.990 / 24.711 / 5.857 -> 303.469 / 26.440 / 6.267.
- Boss cấp 80: Rồng 5.243.943 / 38.560 / 8.718; Gấu 9.176.900 / 26.824 / 14.167; Yeti 4.916.196 / 45.266 / 8.718; Phượng Hoàng 5.899.435 / 28.501 / 10.897.
- Code: `thu.js` `CS_CAP_LOAI` (thêm 7 loài) và `CS_RIENG` (thêm 7 loài + 4 boss).
- Cần chơi thử: máu Slime Pha Lê (88K) nhảy gấp hơn đôi lên Voi (208K); Gấu Tuyết 9,2 triệu máu là trận boss dài nhất; thứ tự Cú / Cáo / Sói đoán theo mô tả đòn.
- Chưa làm: Núi Lửa.

## Núi Lửa: chia cấp theo nhà + đặc tính (13/12/2026, người dùng DUYỆT, chưa test trình duyệt; mới kiểm cú pháp bằng `node --check`)
- 8 loài thường xếp theo độ khó chơi, từ yếu đến mạnh, kèm cấp và đặc tính: Slime Dung Nham 81-83 (công) < Tê Giác 84-86 (thủ, trâu) < Khủng Long Ba Sừng 87-89 (công) < Kỳ Nhông Lửa 90-91 (tầm xa) < Dơi Lửa 92-93 (tốc độ) < Chó Săn Địa Ngục 94-95 (công) < Chiến Mã Hắc Diện 96-97 (công + tốc độ) < Đại Bàng Hỏa Diệm 98-99 (tốc độ; quắp mồi 6 s). Cấp 100 chừa cho boss.
- Boss cấp 100, đặc tính: Hỏa Long = tầm xa; Golem Dung Nham = thủ (trâu); T-Rex Lửa = công; Hỏa Phượng Hoàng = hỗ trợ.
- Chỉ số (máu / công / thủ): Slime 353.966 / 30.272 / 7.176 -> 412.866 / 34.658 / 8.215. Tê Giác 832.338 / 21.976 / 14.284 -> 970.839 / 25.160 / 16.354. Ba Sừng 561.700 / 45.430 / 10.768 -> 655.167 / 52.012 / 12.329. Kỳ Nhông 754.752 / 47.408 / 13.192 -> 815.132 / 50.727 / 14.115. Dơi 1.100.428 / 47.198 / 18.879 -> 1.188.463 / 50.502 / 20.201. Chó Săn 962.655 / 72.950 / 17.292 -> 1.039.667 / 78.056 / 18.502. Chiến Mã 1.122.840 / 83.520 / 19.797 -> 1.212.668 / 89.367 / 21.183. Đại Bàng 1.746.241 / 70.831 / 28.333 -> 1.885.941 / 75.790 / 30.316.
- Boss cấp 100: Hỏa Long 24.441.792 / 149.215 / 33.736; Golem 42.773.136 / 103.802 / 54.820; T-Rex 22.914.180 / 175.165 / 33.736; Hỏa Phượng 27.497.016 / 110.289 / 42.169.
- Code: `thu.js` `CS_CAP_LOAI` (thêm 8 loài) và `CS_RIENG` (thêm 7 loài + 4 boss; `tegiac` đã là trâu từ trước).
- Cần chơi thử: Đại Bàng có máu cao nhất (1,75 triệu) nhưng công thấp hơn Chiến Mã / Chó Săn; Golem 42,8 triệu máu là trận boss dài nhất game.
- Còn lại: Void tính riêng, làm sau.

## Chỉ số VŨ KHÍ (13/12/2026, người dùng DUYỆT bảng, chưa test trình duyệt thật; mới kiểm cú pháp `node --check` + nạp game bằng Playwright, 0 lỗi)
- 8 loại vũ khí x 11 bậc (12, 13 sự kiện tính như bậc 11), cấp vũ khí 1-100 (chế theo cấp người chơi; chưa có hệ chế tạo nên tạm lấy cấp người chơi, sau này ghi `rig.vk.cap`).
- Đặc tính mỗi loại CỐ ĐỊNH như thú: tốc độ đánh + tầm KHÔNG tăng theo bậc / cấp (số liệu nằm trong `nhanvat.js`; bảng cũ ở `THEM-VU-KHI.md` đã xóa, xem lịch sử git). Chỉ CÔNG tăng theo cấp + bậc, CHÍ MẠNG chỉ tăng theo bậc.
- Công vũ khí = 100 x 1,08^(cấp - 1) x hệ số bậc x hệ số công loại, CỘNG vào công nhân vật (`pl.congVk`, `thu.js` `satThuong`). Hệ số bậc = 0,25 x 1,2^(bậc - 1): 0,25 (Gỗ) -> 1,55 (Hư không).
- Chí mạng = gốc của loại + 1% mỗi bậc; sát thương chí mạng x1,5. Đòn thường giờ cũng tung chí mạng (trước đây chỉ kỹ năng).

| Loại | Tốc đánh | Công (hệ số) | Chí mạng gốc (bậc 1 -> 11) |
|---|---|---|---|
| Kiếm | nhanh | trung (x1,0) | cao 30% -> 40% |
| Đao | nhanh | cao (x1,25) | thấp 10% -> 20% |
| Rìu | chậm vừa | rất cao (x1,5) | thấp 10% -> 20% |
| Búa | chậm nhất | cao nhất (x1,9) | thấp 10% -> 20% |
| Thương | trung | trung (x1,2) | trung 20% -> 30% |
| Cung | nhanh | thấp-trung (x0,75) | trung-cao 25% -> 35% |
| Nỏ | chậm | cao (x1,9) | trung 20% -> 30% |
| Boomerang | trung | trung (x1,0) | trung 20% -> 30% |

- Công vũ khí bậc 11 cấp 100: Kiếm 315.286, Đao 394.107, Rìu 472.929, Búa / Nỏ 599.043, Thương 378.343, Cung 236.464, Boomerang 315.286 (công người cấp 100 = 203.682).
- Code: `assets/vu-khi/chiso.js` (`VK_CHISO`), `game.js` (`vkCrit`, `vkCapNhatChiSo`, gọi đầu `updatePlayer`; bỏ các hằng `K?_CRIT` cũ), `thu.js` (`satThuong`, `trungDon`). Đòn thường Búa / Cung / Nỏ hạ `dame` về 10 (chuẩn); chênh lệch loại nay nằm ở hệ số công. `dame` của kỹ năng giữ nguyên (số tạm), nay nhân theo công tổng gồm cả công vũ khí.
- Cần chơi thử: cấp ảnh hưởng nhiều hơn bậc (Gỗ cấp 100 mạnh hơn Hư không cấp 50); kỹ năng Búa / Nỏ có thể hơi mạnh vì cộng hệ số loại; chưa có bảng chỉ số khiên.
- Chưa làm: nội tại từng bậc, hệ chế tạo (cấp vũ khí), lưu game.

## Nội tại VŨ KHÍ (13/12/2026, người dùng CHỐT; chưa test trình duyệt thật: đã chạy thử logic bằng Playwright gọi thẳng `THU.nguoiDanh` / `nguoiGayVung`, 0 lỗi)
- Mỗi loại có VAI TRÒ riêng (đặc tính) và 1 nội tại. Nội tại CHỈ áp cho ĐÒN THƯỜNG, KHÔNG liên quan kỹ năng (kỹ năng giữ hiệu ứng riêng). Tăng theo BẬC (nội suy đều bậc 1 -> 11; bậc 12, 13 như 11), không theo cấp. Dữ liệu: `VK_CHISO.noiTai(loai, bac)` trong `assets/vu-khi/chiso.js`.

| Loại | Vai trò | Nội tại (đòn thường) | Bậc 1 | Bậc 11 |
|---|---|---|---|---|
| Kiếm | Bùng nổ chí mạng | Sắc Bén: nhân sát thương chí mạng | x1,9 | x2,4 |
| Đao | Liên hoàn | Liên Trảm: nhát thứ 3 liên tiếp (trong 2,5 s) trúng cùng 1 con gây thêm | +30% | +90% |
| Rìu | Cấu rỉa | Xuất Huyết: xác suất chảy máu 3 s, dps theo % công, cộng dồn tối đa 4 tầng | 25%, 13% công/s | 40%, 25% công/s |
| Búa | Khống chế | Chấn Động: xác suất choáng mục tiêu | 12%, 0,6 s | 30%, 1,4 s |
| Thương | Kết liễu | Kết Liễu: mục tiêu dưới 40% máu nhận thêm | +25% | +75% |
| Cung | Hỗ trợ | Ghim Chân: xác suất làm chậm địch 2 s; làm chậm được thì người chạy nhanh hơn 2 s | 25%, chậm 20%, chạy +15% | 45%, chậm 40%, chạy +35% |
| Nỏ | Xuyên phá | Phá Giáp: mục tiêu nhận thêm sát thương 3 s | +10% | +30% |
| Boomerang | Lan nhiều mục tiêu | Đà Xoay: lượt về mạnh hơn + dội sang 1 con trong 300 px bằng một phần sát thương lượt về | +15%, dội 25% | +40%, dội 50% |

- Code: `game.js` (`ntVk`, `pl.vkNt` cập nhật trong `vkCapNhatChiSo`; `riuChay`, `phaGiapNt`; Búa `choang` + `choangXs`; Cung `cham` + `chamXs`, `pl.nhanhT / nhanhK` nhân tốc chạy; Boomerang lượt về), `thu.js` (`trungDon` nhánh đòn thường: Kiếm / Đao / Thương; `nguoiGayVung` xác suất choáng / làm chậm, đếm `k.procN`).
- Thay đổi kèm theo: Liên Hoàn (Boomerang) bán kính nảy 150 -> 300 px (khoảng cách thú gần nhau trung bình ~430 px nên 150 px gần như không bao giờ nảy). Phá Giáp (Nỏ) và Đà Xoay (Boomerang) bỏ khỏi kỹ năng (Tên Nổ, Nỏ Thần, Song Nguyệt) cho đúng luật "nội tại không liên quan kỹ năng".
- Chữ báo nội tại + nội tại khiên: ĐÃ LÀM (mục cuối file). Chưa làm: icon báo nội tại, boss kháng choáng + làm chậm (người dùng: làm vũ khí xong rồi tính boss).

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

## Chỉ số GIÁP (14/12/2026, người dùng chốt theo công thức vũ khí)
- `gốc x tăng theo cấp x hệ số bậc (0,25 x 1,2^(bậc-1)) x hệ số món`. Code: `VK_CHISO.giap` trong `assets/vu-khi/chiso.js`.
- Gốc: Máu 1000 (+7%/cấp), Thủ 40 (+7%), Công 100 (+8%).
- Hệ số món (Thủ / Máu / Công): Mũ 0,2 / 0,25 / -, Giáp 0,35 / 0,45 / -, Quần 0,25 / 0,3 / -, Choàng 0,2 / - / 0,2.
- Khiên giữ % đỡ như cũ. Phẩm Hiếm chưa cộng thêm chỉ số. Rìu / Cúp / Liềm chưa có số.

## Chưa làm / còn lại
- Nút BIẾN VỀ: ĐÃ LÀM 13/12/2026 (xem mục dưới), chờ người dùng duyệt + vẽ icon.
- Chỉ số đặc biệt + hiệu ứng kỹ năng thú (choáng, chậm, độc, khiên...), chí mạng.
- Duyệt / cân bằng 5 vùng còn lại và boss (cần lên cấp nhân vật trước: công 200 không đánh nổi vùng cao).

## Nhân vật (chốt 12/12/2026, đã code trong `game.js`, khối "CHỈ SỐ NHÂN VẬT")
- Cấp 1 tay trắng: Máu 1000, Công 100, Thủ 40 (hạ từ 1500/200/40 ngày 12/12 vì quá mạnh). Mỗi cấp: Máu +7%, Công +8%, Thủ +7% (đã code lên cấp, xem mục Kinh nghiệm bên dưới).
- Thú đánh trừ máu: Công thú^2 / (Công thú + Thủ) x % đòn, +-10%. Đòn nhiều nhịp chia đều (riêng kỹ năng Nai: 80% mỗi nhịp). Đất lửa / độc: 20% đòn thường mỗi giây.
- Hết máu: 3 s sau hồi sinh ở bục quảng trường còn 1 máu. Đứng trên bục hồi 5% máu tối đa mỗi giây. Nơi khác không tự hồi.

## HUD khung đá-gỗ-dây (12/12/2026, chờ người dùng duyệt trong game, chưa test trình duyệt)
- Ảnh khung cắt từ ảnh người dùng gửi: `assets/ui/khung-muc-tieu.png`, `thanh-duoi.png`, `khung-ban-do.png` (tròn, CHƯA dùng). Khung chat: bỏ.
- Khung mục tiêu (giữa trên, hiện khi có thú bị khóa): ảnh thú (`THU.chanDung`), máu, "Lv + tên". Thanh dưới (giữa dưới): ô Cấp, thanh Máu, thanh Kinh nghiệm (chưa có `pl.xp`, đang 0%), 8 ô trống.
- Code: `game.js` khối "HUD KIỂU KHUNG ĐÁ-GỖ-DÂY" (`veMauNguoi`, toạ độ ô ở `UI_MT`, `UI_DUOI`). Thanh máu cũ góc trên trái đã bỏ.
- Việc kế: khung bản đồ tròn; sau đó lên cấp nhân vật (kinh nghiệm) rồi cân bằng Rừng Rậm.
- Sửa lần 2 (12/12/2026): khung mục tiêu nhỏ lại (<= 280 px) + sửa lỗi ảnh thú bị khung che (vẽ khung trước, ảnh thú sau); thanh dưới nhỏ lại (<= 300 px), nằm giữa cần trái và nút Lăn; THÊM hiệu ứng hồi máu ở bục (vòng xanh dưới chân, dấu + bay lên, số +X mỗi giây): `game.js` khối "HIỆU ỨNG HỒI MÁU Ở BỤC" (`hoiFx`, `veHoiVong`, `veHoiHat`).

## Chỉnh chỉ số nhân vật + phạt chênh cấp (12/12/2026, chờ người dùng duyệt trong game)
- Lý do: cấp 1 tay không hạ được thú cấp 15 (22 đòn), kỹ năng vũ khí gần one hit. Công thức Công^2/(Công+Thủ) gần như bỏ qua chênh cấp.
- Cấp 1 mới: Máu 1000, Công 100, Thủ 40.
- Chênh = cấp thú - cấp người (`thu.js`, `heChenhCapDanh` / `heChenhCapNhan`): người gây sát thương x0,8^chênh (sàn 2%); thú thấp cấp hơn thì +5%/cấp (trần x1,5). Người nhận sát thương x1,15^chênh (trần x4); thú thấp cấp hơn thì -10%/cấp (sàn x0,3).
- Hệ số vũ khí (`dame`) giữ nguyên; chỉ giảm sức mạnh gốc + phạt chênh cấp. Cần lên cấp nhân vật để vượt phạt.

## Kinh nghiệm + lên cấp nhân vật (12/12/2026, chờ người dùng duyệt trong game)
- Code: `game.js` khối "CHỈ SỐ NHÂN VẬT" (`nhanKinhNghiem`, `datChiSoTheoCap`, `knFx`), gọi từ `thu.js` hàm `chet()` khi người chơi hạ thú.
- KN cần lên từ cấp L: 100 x 1,15^(L-1). Cấp tối đa 100.
- KN mỗi thú: 20 x 1,1^(cấp thú - 1), boss x15. Chênh cấp: thú cao cấp hơn +10%/cấp chênh (trần x2); thú thấp cấp hơn -15%/cấp chênh (sàn 10%).
- Mỗi cấp: Máu +7%, Công +8%, Thủ +7% so với cấp trước (tính từ cấp 1: 1000 / 100 / 40). Lên cấp thì đầy máu.
- Hiệu ứng: số "+X KN" xanh bay lên mỗi lần hạ thú; lên cấp có vòng vàng lan ra + chữ "LÊN CẤP N!". Thanh Kinh nghiệm ở thanh dưới chạy theo `pl.xp / pl.xpMax`.
- Người dùng báo (12/12): đây chỉ là bản TẠM; hệ kinh nghiệm thật sẽ làm sau. Đừng đầu tư thêm vào phần này.
- CHƯA có lưu game: vào lại là về cấp 1. Việc kế: khung bản đồ tròn; cân bằng Rừng Rậm và 5 vùng còn lại.

## Bản đồ nhỏ tròn (12/12/2026, chờ người dùng duyệt trong game, chưa test trình duyệt)
- Góc phải trên, dùng `assets/ui/khung-ban-do.png`. Code: `game.js` khối "BẢN ĐỒ NHỎ" (`dungMini`, `veBanDo`, `tenVung`). Ảnh 1 px/ô dựng 1 lần từ mảng nền `map` (màu theo loại nền ở `MINI_MAU`), hiện bán kính `MINI_R` = 75 ô quanh người.
- Người chơi = mũi tên trắng chỉ hướng (đang đi: theo cần; đứng yên: theo hướng đang quay). Nhãn dưới: tên vùng + toạ độ ô so với tâm map.
- Chấm: thú đỏ, boss tím to, tế đàn hình thoi vàng, cổng vòng tròn theo màu vùng (`veDauBanDo`).
- Nút +/- bên trái khung: 4 mức bán kính 40 / 75 / 130 / 220 ô (`MINI_ZOOM`). Chạm vào bản đồ tròn: mở bản đồ lớn (cả thế giới, có vòng + tên vùng); chạm bất kỳ đâu để đóng (`hudDown`, `veBanDoLon`). Game vẫn chạy khi bản đồ lớn mở.
- Sửa (13/12/2026): bản đồ tròn phủ kín lỗ khung (`UI_BD.r` 115, khung vẽ đè lên phần thừa); khung dính sát góc phải trên (ảnh có lề trong suốt 10 px, đã trừ trong `miniGeo`).

## Bố cục nút Đánh / kỹ năng / Lăn / Đỡ (13/12/2026, chờ người dùng duyệt)
- Người dùng muốn GIỮ bố cục cũ (cung 4 kỹ năng quanh Đánh, Lăn bên trái cung, Đỡ trên cột) và chỉ tối ưu: siết lề dưới/phải, khe giữa các nút 4 px. Cụm rộng 209 x cao 217 (cũ 233 x 241).
- Toạ độ (so với góc dưới phải W,H): Đánh (W-46, H-52) r38; Lăn (W-182, H-33) r27; Đỡ (W-42, H-190) r27; KN1..4 so với tâm Đánh (giữ nguyên như cũ): (-82,24) (-76,-24) (-46,-66) (4,-82), r 22/22/22/25. Code: `btnLayout` + `skBtns`. Cách chạm `btnDown`: lấy nút GẦN NHẤT trong vùng chạm.
- Lưu ý: đỉnh nút Đỡ ở y = H-217; bản đồ nhỏ kết thúc ở y ~163 (màn 712 x 393). Màn thấp hơn ~380 px sẽ chạm.

## Thông thạo vũ khí (13/12/2026, chờ người dùng duyệt trong game, chưa test trình duyệt)
- Khung `assets/ui/thanh-thong-thao.png` (cắt từ `thanh-duoi.png`: ô Cấp + 1 thanh), rộng 100 px, dưới nút Đánh. Đánh, cung kỹ năng, Đỡ nâng 8 px (`NUT_NANG`); Lăn giữ nguyên.
- Code `game.js`: `thongThao`, `nhanThongThao`, `veThongThao`. Mỗi loại vũ khí cấp/KN riêng; KN nhận = KN nhân vật, cần `xpCan(cấp)` (số tạm). Tay không: không tính.
- Mở khóa KN1..4 ở cấp thông thạo 1 / 5 / 10 / 20 (`MO_KN`, `daMoKn`). Chưa mở: ổ khóa + số cấp. Chưa lưu game.
- Khung nút: `assets/ui/nut-*.png`, `veKhungNut`.
- NÚT TẠM "Đổi vũ khí" góc trái trên (`doiVkThu`, `veNutThu`): XÓA khi có cách nhận vũ khí thật.
- Biểu tượng rune 4 kỹ năng Kiếm (13/12/2026): `assets/ui/kn-kiem-1..4.png`. Đủ 8 vũ khí đã có rune (`kn-<loại>-1..4.png`, 13/12).
- Rune đổi màu theo bậc vũ khí (13/12/2026, người dùng duyệt màu 13 bậc): `game.js` `runeBac` chỉ nhuộm phần khảm cam theo `TIER_COL`. Nút tạm "Đổi vũ khí" đang cho bậc 1 (màu Gỗ). Rune mới (Đao...) vẽ cùng kiểu khảm cam là dùng được.
- Tên kỹ năng (13/12/2026, người dùng yêu cầu): chữ 8 px viền đậm, nằm HẲN dưới khung nút, không đè. Nút kỹ năng r 19/19/19/22, nút 3 cao thêm 6 px (`skBtns`, `skTenVe`).
- Rune tự thu cho lọt vòng khung nút (13/12/2026, `runeBac`: điểm xa tâm nhất <= 1,08 nửa cạnh).
- Nút Lăn dùng icon `assets/ui/nut-icon-lan.png` thay chữ (13/12/2026).
- Nút Đánh: icon theo vũ khí `assets/ui/nut-atk-<loại>.png` (+ `nut-atk-tay`), đổi màu theo bậc; nút Đỡ: `nut-icon-do.png` (13/12/2026). `runeBac` nhuộm cả khảm vàng sáng.

## Nút BIẾN VỀ (13/12/2026, chờ người dùng duyệt trong game; đã test Playwright: huỷ khi đi, về bục sau 8 s, không lỗi)
- Nút `ve` (chữ "Về", phím B) cùng hàng với Đỡ, bên trái: (W-100, H-190-NUT_NANG) r27, khe 4 px với Đỡ. Cung / Nỏ không có Đỡ vẫn giữ chỗ cũ. Cưỡi thú vẫn dùng được (các nút Đánh/Lăn/Đỡ mới bị mờ).
- Kiểu LoL: bấm -> đứng yên niệm `VE_S` = 8 s; thanh niệm "Biến về 6.4s" nằm ngay trên thanh dưới + vòng xanh tiến độ quanh nút. Xong thì về bục quảng trường (`NHA`), thú đang đuổi bỏ cuộc (`THU.boDuoi`). Bục tự hồi 5% máu/giây.
- Ngắt: đi (> 3 px), lăn, đánh, kỹ năng, giơ khiên, trúng đòn (`matMau`), chết, qua cổng dịch chuyển. Bấm nút lần nữa = huỷ. Không có thời gian hồi.
- Hiệu ứng = hào quang spawn (`spawnAura`): lặp dưới chân lúc niệm (to dần), nổ ở chỗ đi, hiện ở bục. Code: `game.js` khối "BIẾN VỀ" (`ve`, `veBatDau`, `veHuy`, `pressVe`, `veCapNhat`, `veThanhVe`), nút trong `btnLayout` / `btnDown` / `drawButtons`.
- Icon: `assets/ui/nut-icon-ve.png` (13/12/2026, người dùng vẽ, đã tách nền hồng, 128x128).
- Chữ dưới khung (13/12/2026): Lăn, Đỡ, Biến về có tên 8 px như kỹ năng (`skTenVe` giờ duyệt cả `btnLayout`, bỏ Đánh). Để chừa chỗ chữ: Lăn nhích lên 10 px (y = H-43), Đỡ + Về nhích lên 6 px (y = H-196-NUT_NANG).
- (Bản cũ, đã đổi) Khung thanh niệm (13/12/2026): `assets/ui/khung-niem.png` (295x50, cắt từ thanh nhỏ đá-dây trong ảnh khung người dùng gửi, bỏ nền xanh lá). Code `UI_NIEM` + `veThanhVe`: rộng tối đa 230 px, nằm ngay trên thanh dưới, chữ "Biến về 4.9s" nằm trong ô thanh (dùng `uiThanh`). Chưa có ảnh thì vẽ hộp tối như cũ.

## Thanh niệm dẹp + buff tăng tốc quảng trường + hàng buff / debuff (13/12/2026, chờ người dùng duyệt trong game; test Playwright: 400 px/s trong quảng trường, 200 px/s sau khi hết buff)
- Thanh niệm Biến Về: DẸP (rộng 130 px, cao ~22 px), nằm DƯỚI CHÂN nhân vật (`veThanhVe`, toạ độ màn hình từ `cam`), chữ "Biến về 6.4s" trong ô. Chừa trống khoảng trên thanh Máu / KN cho icon buff / debuff.
- Hàng icon (`veHangBuff`, `veBuffHud`, `duoiGeo`): BUFF nằm trên thanh Máu, DEBUFF nằm trên thanh KN (hiện chưa có debuff: `debuffDs()` trả mảng rỗng). Icon 20 px (`BUFF_S`), nền tối + viền; đang đếm ngược thì có vòng tối quét + số giây ở góc. Thêm buff mới: thêm 1 dòng vào `buffDs()` + ảnh `assets/ui/<tên>.png` (nhớ thêm tên vào danh sách `UI`).
- Buff tăng tốc quảng trường: `BUFF_TOC_X` = 2 (+100% tốc chạy, nhân vào `step` ở `updatePlayer`, cả khi cưỡi), `BUFF_TOC_S` = 5 s (16/12/2026, trước là 10 s). Đứng TRONG quảng trường (trong tường bao, |x|,|y| < HALF x TILE quanh `mid`): có buff và giữ đầy 10 s. Ra khỏi quảng trường mới đếm ngược. Chết thì mất buff (hồi sinh ở bục là có lại). Đổi `TOC_CHI_BUC` = true nếu chỉ muốn tính khi đứng trên bục. Code: `game.js` khối "BUFF TĂNG TỐC QUẢNG TRƯỜNG" (`toc`, `tocCapNhat`, `tocNhan`, `trongQuangTruong`).
- Ảnh: `assets/ui/buff-toc.png` (64x64, từ ảnh người dùng gửi, bỏ nền xanh lá), `assets/ui/khung-niem.png`.
- CHỐT (13/12/2026): buff tăng tốc chỉ tính khi đứng TRÊN BỤC (`TOC_CHI_BUC = true`); ra khỏi bục mới đếm 5 s. Các dòng trên nói "cả quảng trường" là bản cũ.

## Ngắm mục tiêu làm lại: hết đánh hụt vũ khí chậm (13/12/2026, chờ người dùng duyệt trong game, chưa test trình duyệt; mới kiểm cú pháp bằng `node --check`)
- Lỗi cũ: hướng đòn khóa cứng lúc BẤM Đánh, nhưng đòn chỉ chạm sau 0,25-0,66 s (Búa 1,10 s x 0,60; Rìu 0,44 s; Thương 0,40 s; Đao 0,25 s). Lúc đó thú / người đã xê dịch (còn lướt theo cần) nên đánh vào chỗ trống. Mục tiêu cũng chỉ chọn lại mỗi 0,15 s và chỉ khóa SAU khi đòn đầu trúng.
- Cách sửa:
  1. Bấm Đánh: chọn lại + KHÓA con gần nhất NGAY (`THU.khoaMucTieu`).
  2. Lúc vung (chưa chạm): hướng đòn bám mục tiêu MỖI KHUNG (`quayVeMucTieu` trong `updatePlayer`; đổi mặt / dáng chỉ ở 25% đầu cho khỏi giật).
  3. Đúng khoảnh khắc chạm: chốt hướng lần cuối, ĐOÁN TRƯỚC chỗ thú sẽ đứng theo vận tốc (làm mượt, dịch tối đa `MT_DUDOAN_MAX` = 90 px). Cung / Nỏ cộng thêm thời gian đạn bay (`vanToc`).
  4. Búa: tâm vòng đập đặt ngay chỗ thú (tối đa `BUA_TAM` + 25) thay vì cố định 60 px phía trước.
  5. Con đang khóa được du di 12% tầm đòn (`RR` trong `nguoiDanh`) và vẫn được nhắm tới 1,25 x bán kính nhắm (`MT_TAM_DUNG`).
- Code: `thu.js` (`nhamLai`, `khoaMucTieu`, đo vận tốc trong `capNhatMt`), `game.js` (`chamP`, `vanToc`, `quayVeMucTieu`, `startAct`, `updatePlayer`).
- Kỹ năng (13/12/2026, cùng đợt): 4 kỹ năng của cả 8 vũ khí cũng tự nhắm khi tung KHÔNG kéo (bấm nhanh / phím 1-4 / Nỏ thả phím 3). `skHuong` khóa con gần nhất ngay + đoán trước vị trí, trả thêm khoảng cách; `skCast` gắn cờ `S.tu`; `skNhamLai` (gọi đầu `skTick`) mỗi khung chỉnh `S.ax / S.ay` và `S.dist` theo mục tiêu nên cả kỹ năng ngắm HƯỚNG lẫn ngắm ĐIỂM (Búa, Rìu Thiên Phủ, Vũ Tiễn, Trảm Sơn, Lốc Xoáy...) đặt đúng chỗ thú. Tầm nhắm kỹ năng `skNhamR` = max(tầm đòn, 260). Sát mục tiêu (< 25 px) giữ hướng cũ cho khỏi đảo chiều khi lao.
- KÉO TAY ngắm = người chơi tự quyết, hệ thống không can thiệp. Chưa test trình duyệt.

## Kỹ năng lao tới gây sát thương LIÊN TỤC (13/12/2026, chờ người dùng duyệt trong game, chưa test trình duyệt)
- Đổi 2 kỹ năng lao nhiều nhất, từ vài nhát rời sang nhiều nhịp dày (mỗi nhịp nhẹ hơn, tổng khoảng +20-30%):
  - Thương - Long Xuyên: trước 1 nhát cả dải (0,04 s); nay `LX_NHIP` = 8 nhịp cách `LX_GAP` = 0,045 s, mỗi nhịp `LX_K` = 16% sát thương gốc, quét lại mọi con trong dải khoan. Vụ nổ cuối dải giữ nguyên.
  - Rìu - Toàn Phong Phủ: trước 4 nhát cách 0,12 s; nay `TP_NHIP` = 8 nhịp cách `TP_GAP` = 0,055 s, mỗi nhịp `TP_K` = 55%, vòng xoáy bám theo người suốt lúc lướt. Chảy máu ở nhịp chẵn nên vẫn 4 tầng như cũ.
  - Lực đẩy lùi mỗi nhịp nhân `LX_LUI` / `TP_LUI` = 0,3 (nếu không thú bị văng khỏi vùng đòn sau 1-2 nhịp, mất cảm giác liên tục).
- Không đổi: Kiếm - Nhất Thiểm (lướt xuyên 0,18 s, miễn sát thương, chém 1 nhát mỗi con theo thiết kế), Thương - Liên Thích (5 mũi) và Đao - Cuồng Đao (3 nhát) vì đã nhiều nhịp.
- Mỗi nhịp hiện 1 số sát thương nên màn hình sẽ nhiều số hơn trước.

## Hình phạt khi chết: mất 10% KN (13/12/2026, chờ người dùng duyệt trong game, chưa test trình duyệt)
- Chết (hết máu) thì mất `KN_PHAT_CHET` = 10% của `xpMax` (KN cần để lên cấp kế), trừ vào thanh KN hiện tại. Sàn 0: KHÔNG tụt cấp, thanh KN không âm. Phạt đúng 1 lần mỗi lần chết (`phatChet`, gọi từ `matMau` lúc chuyển sang trạng thái chết).
- Hiện: số đỏ "-X KN" bay trên người + dòng đỏ "Mất X KN" dưới chữ "Hồi sinh sau N" (biến `phatKn`).
- Không đụng: thông thạo vũ khí (`thongThao`), cấp / chỉ số, đồ. Max cấp (`LV_MAX`) thì không phạt. Thanh KN rỗng thì không mất gì (cấp 1 mới vào game chết cũng không mất).
- Mở rộng sau này nếu muốn nặng hơn: nhân phạt theo vùng (vùng cao đắt hơn), hoặc chết do boss phạt gấp đôi. Cần quyết định trước khi làm lưu game.

## 8 nút chức năng dưới thanh Máu / KN (13/12/2026, ĐANG LÀM: bước 1 = prompt vẽ icon)
- Chức năng (trái sang phải): Nhân vật, Balo, Trang bị, Thú cưng, Thú cưỡi, Hộp thư, Cài đặt, Tài khoản.
- Prompt vẽ 8 icon: `PROMPT_ICON_CHUC_NANG.md` (biểu tượng khảm cam-vàng, KHÔNG có huy hiệu / khung riêng vì ô thanh dưới đã có khung). Ảnh lưu `assets/ui/menu-<tên>.png` (128x128, nền trong suốt).
- Việc kế: người dùng vẽ icon; sau đó code nút vào 8 ô (`UI_DUOI`, `veThanhDuoi` trong `game.js`), chạm ô mở bảng tương ứng (bảng nội dung làm dần, chưa có thì hiện khung rỗng / "Sắp có").
- (13/12/2026) Bước 2 XONG: icon đã gắn vào 8 ô, CHỈ HIỂN THỊ, CHƯA bấm được. Người dùng gửi 1 ảnh 4x2, đã tách nền hồng + cắt thành `assets/ui/menu-<tên>.png` (128x128, nền trong suốt): nhan-vat, balo, trang-bi, thu-cung, thu-cuoi, hop-thu, cai-dat, tai-khoan. Code: `game.js` `UI_DUOI.o` (toạ độ 8 ô, đo từ vùng tối của thanh-duoi.png), `UI_DUOI.oIcon` = 74 (cỡ icon), `MENU_DS`, `veOMenu` (gọi trong HUD thanh dưới). Ảnh nạp qua danh sách `UI`.
- Việc kế: làm chạm ô để mở bảng (chặn chạm xuyên xuống game), làm nội dung từng bảng.

## Nội tại KHIÊN + chữ nổi (13/12/2026, chờ người dùng duyệt trong game; test Playwright: khiên bậc 1 / 5 / 9 / 10 / 11 + 8 nội tại vũ khí, 0 lỗi)
- Khiên áp đúng bảng `VK_KHIEN` (`neo.js`): giảm 10% -> 100% đòn bị đỡ; bậc 9 Thủ +30% trong 3 s; bậc 10 phản 30% sát thương gốc; bậc 11 choáng 2 s. Hiệu ứng kèm KHÔNG cộng dồn qua bậc (bậc 11 chỉ choáng). Hồi 5 s giữ nguyên.
- Phản đòn trừ thẳng máu (không qua Thủ của thú), trừ ở khung sau. Choáng dùng `tre`: thú đánh nốt đòn đang ra rồi mới đứng khựng. Boss chưa kháng choáng.
- Code: `game.js` `khDo`, `chuNoi` / `veChuNoi`; `thu.js` `danhTrung(g, dm, ai)`, `phanDon`, `choangThu`, `baoNt` (mỗi loại chữ tối đa 1 lần / 1,2 s mỗi con). Tên kỹ năng nổi trên đầu người khi tung (`skCast`).
- NÚT TẠM "Khiên" cạnh "Đổi vũ khí" (tắt -> bậc 1..11): XÓA cùng nút đổi vũ khí khi có cách nhận đồ thật.

## Thể lực + trại lửa + mưa (13/12/2026, người dùng chốt; chờ duyệt trong game; test Playwright: hồi / mất đúng số, cấm lăn khi kiệt, 24 trại đi vào được, 0 lỗi)
- Thể lực 200. Ngoài tường quảng trường mất mỗi giây: Đồng Cỏ 0,2 | Rừng 0,3 | Đầm Lầy 0,4 | Sa Mạc 0,5 | Tuyết 0,65 | Lửa 0,8. Mưa x2 (trừ khi ở trại lửa / quảng trường).
- Trại lửa (trong vòng sáng, elip 260 x 210): +10 thể lực, +2% máu mỗi giây. Quảng trường (trong tường): +20 thể lực, +4% máu (thay mức 5% trên bục cũ).
- Mốc (người dùng chốt ý, số ngưỡng do Claude đề xuất): <= 100: công / thủ / tốc đánh (thời gian đòn + hồi kỹ năng +25%) / tốc chạy -25%; <= 50: thêm cấm lăn + cấm cưỡi; 0: -50% (thời gian +50%), viền đỏ gân máu. Đỡ khiên dùng được ở mọi mốc.
- Mưa: tạnh 6-8 phút, mưa 2-3 phút (mọi vùng, kể cả Sa Mạc / Núi Tuyết; chưa làm bão cát / bão tuyết).
- Trại lửa (13/12/2026, xếp lại): Đồng Cỏ 4 | Rừng 4 | Đầm 6 | Sa Mạc 8 | Tuyết 10 | Lửa 12 = 44, chia đều quanh vòng (`SO_TRAI` trong tool), cách vòng nhà thú >= 300 px; đổi nhà thú / bản đồ thì chạy `node tools/tinh_lua_trai.js` rồi dán vào `LUA_TRAI`. Đồ trại lấy từ quảng trường; cây đá trong bán kính 290 px bị dọn. Chấm cam trên bản đồ.
- Code `game.js`: khối "TRẠI LỬA" (`LUA_TRAI`, `dungTrai`), "THỂ LỰC + MƯA" (`theLucCapNhat`, `pl.tl`, `pl.tlK`, `veQuangLua`, `veMua`, `veKietSuc`); `thu.js` nhân `pl.tlK` vào công / thủ.
- (Mưa toàn bản đồ đã thay bằng mục "Thời tiết theo vùng" bên dưới.) NÚT TẠM "Thể lực -50": XÓA khi duyệt xong.


## Thời tiết theo vùng + debuff (13/12/2026, người dùng chốt; chờ duyệt trong game; test Playwright: 5 loại + lửa trại + vòng bốc, 0 lỗi)
- MỘT vòng chung cả bản đồ: yên 30 phút -> bốc ngẫu nhiên 1 loại -> kéo dài 5 phút. Không lặp cho tới khi đủ 5 loại (mỗi loại 20%). Báo trước 30 s; dòng chữ góc trái đếm giờ.
- Mọi thời tiết: mất thể lực x2 (quảng trường + lửa trại vẫn hồi). Lửa trại 3 s thì sạch debuff, rời lửa khi thời tiết còn thì bị lại ngay.

| Loại | Vùng | Debuff |
|---|---|---|
| Mưa | Đồng Cỏ (cả quảng trường) + Rừng | Ướt: hồi lăn +50%, còn 20 s sau tạnh / ra khỏi vùng |
| Sương mù | Đầm Lầy | Ô nhiễm: -0,2% máu tối đa / s (chết được) |
| Bão cát | Sa Mạc | Bụi: 20% đánh hụt (đòn thường + kỹ năng, `BUI_HUT`) |
| Bão tuyết | Núi Tuyết | Lạnh: 8 s 1 tầng, chậm 5% / tầng, tầng 5 đóng băng 1,5 s rồi về 0 |
| Phun trào | Núi Lửa | Nóng: hồi máu giảm nửa; đá lửa ~2 s / viên, vòng đỏ báo 1 s, -10% máu tối đa, khiên đỡ được |

- Code `game.js`: khối "THỂ LỰC + THỜI TIẾT" (`TT`, `ttCapNhat`, `debuffCapNhat`, `hutDon`, `daLuaCapNhat`), `veThoiTiet` / `HINH` (chỉnh độ mờ ở đây; ảnh mây `cloudImgs`). Đá lửa: `thu.js` `daLuaRoi` / `daLuaNo` (ảnh boss Hỏa Long).
- NÚT TẠM "Thời tiết": bấm lần lượt Mưa -> Sương -> Cát -> Tuyết -> Lửa -> tắt. XÓA khi duyệt xong.

- (13/12/2026) Góc trái trên: thời tiết / "Bạn đang bị" / chỉ hướng + số ô tới lửa trại gần nhất (`veTinTT`, `chiLuaTrai`). Đè giữ icon debuff hiện bảng thông tin (`TT_DB`, `veTinDebuff`; đổi số debuff thì sửa chữ ở đây).
- (14/12/2026) PHẨM CHẤT (chờ duyệt): Vụng x0,85 / Thô x1 / Chắc x1,1 / Khéo x1,2 / Tinh Xảo x1,35 / Tổ Truyền x1,5, thay "Thường / Hiếm". Nhân vào Công vũ khí + chỉ số giáp, khiên chỉ đổi màu tên. Mọi phẩm có quầng sáng sau icon, phẩm cao sáng hơn (`quang`, `trangbi.js`). Bảng + tỷ lệ (20 / 45 / 22 / 9 / 3,5 / 0,5%) ở `VK_CHISO.PHAM` (`assets/vu-khi/chiso.js`). Để sau (rèn chế tạo): nguyên liệu quý tăng tỷ lệ; đồ thú rớt chỉ tới Tinh Xảo, Tổ Truyền chỉ rèn ra (cần chốt lại với người dùng).
- SỬA LỖI: nút Đỡ cảm ứng không giơ khiên từ commit c04795a (mất dòng `btnHeld.set`); đã thêm lại trong `btnDown`.
