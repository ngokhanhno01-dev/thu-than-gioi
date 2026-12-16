# THIẾT KẾ MÓN ĂN (16/12/2026, CHƯA CODE)

Trạng thái: **bản đề xuất để duyệt**, chưa có dòng code nào. Số liệu đều là số TẠM, chỉnh khi test.
Ký hiệu: **[CÓ SẴN]** đã có trong repo. **[ĐỀ XUẤT]** Claude đề xuất, chưa duyệt. **[MỞ]** câu hỏi chưa chốt.

## 0. Đã có (không làm lại)
- **[CÓ SẴN]** Hệ Đói + Khát (`doikhat.js`): 2 thanh 0..100; cạn hết đói 40 phút, khát 25 phút (Sa Mạc / Núi Lửa khát nhanh x1,5). Ăn sống: Thịt +20 đói; mỗi loại Quả +10 đói, +5 khát. Dưới 30 thì cảnh báo; bằng 0 thì mất dần máu, dừng ở 10%.
- **[CÓ SẴN]** NPC Đầu bếp (-17.6, 24.8) đã đặt trên quảng trường, chưa có vật riêng (bếp).
- **[CÓ SẴN]** Danh sách 11 món + nguyên liệu + prompt icon: `PROMPT_ICON_MON_AN.md`. Tên file icon: `assets/vat-pham/<tên>.png`. File này dùng lại đúng 11 món đó, chỉ thêm số liệu.
- **[CÓ SẴN]** Than (2 Gỗ = 1 Than) đã có icon + lò Thợ rèn. Khung chế tạo + trạm có đếm giờ: `chetao.js`, `ren.js`, `congthuc.js`.
- **[NGƯỜI DÙNG]** Sau này có Cá (Ngư phủ): công thức viết sao cho thêm Cá không phải làm lại.

## 1. Quy tắc chung [ĐỀ XUẤT]
- **Nấu luôn lợi hơn ăn sống**: cùng 1 Thịt, ăn sống chỉ +20 đói; nấu (Thịt + 1 Than) ra +35 đói kèm buff.
- Mỗi món có: **Đói +**, **Khát +**, **buff** (có thời gian). Dùng bằng nút Sử dụng trong Balo như món sống.
- **Mỗi lúc 1 buff món ăn**: ăn món khác thì thay buff cũ; ăn lại cùng món thì làm mới giờ. Không cộng dồn (dễ cân bằng). [MỞ]
- Chết / hồi sinh thì mất buff.
- Hiện buff cạnh thanh Đói / Khát: icon NHỎ của chính món đó + đếm ngược giây. Nhờ vậy không cần vẽ thêm icon cho từng loại buff. 3 icon trạng thái trong `PROMPT_ICON_MON_AN.md` (No lâu, Đỡ khát, Trúng độc) dùng cho hiệu ứng tương ứng.
- Mỗi lần nấu ra 1 món, tốn 1 Than.

## 2. Bảng 11 món
Vùng = nơi tìm đủ nguyên liệu. Buff theo mã ở mục 2b.

| # | Món | Nguyên liệu | Vùng | Đói | Khát | Buff | Giờ nấu |
|---|---|---|---|---|---|---|---|
| 1 | Thịt nướng | Thịt + Than | Đồng Cỏ | +35 | 0 | A: 5 phút | 6 s |
| 2 | Mứt quả | Quả mọng x2 + Quả đỏ + Than | Đồng Cỏ | +10 | +15 | D: 3 phút | 8 s |
| 3 | Canh nấm | Thịt + Nấm đỏ x2 + Than | Rừng Rậm | +25 | +20 | C: 60 s | 8 s |
| 4 | Nấm xào | Nấm rừng + Nấm lớn + Than | Rừng Rậm | +25 | 0 | E: 3 phút | 6 s |
| 5 | Thịt hầm hoa | Thịt + Hoa oải hương + Than | Rừng Rậm | +40 | +10 | F: 5 phút | 12 s |
| 6 | Trà hoa sen | Hoa sen + Hoa oải hương + Than | Đầm Lầy | 0 | +35 | B: 5 phút | 8 s |
| 7 | Cháo đầm lầy | Thịt + Nấm nâu + Cỏ đuôi mèo + Than | Đầm Lầy | +40 | +15 | G1: 5 phút | 10 s |
| 8 | Súp lê gai | Quả lê gai x2 + Thịt + Than | Sa Mạc | +25 | +30 | G2: 5 phút | 10 s |
| 9 | Chè quả tuyết | Quả tuyết x2 + Than | Núi Tuyết | +10 | +30 | G3: 5 phút | 8 s |
| 10 | Tiệc thịt | Thịt x3 + Quả + Nấm + Than | Rừng Rậm trở lên | +60 | +20 | H: 10 phút | 20 s |
| 11 | Món lạ (???) | công thức sai | | +5 | -10 | X: 20 s | 5 s |

### 2b. Mã buff
| Mã | Tên | Tác dụng | Ghi chú |
|---|---|---|---|
| A | No lâu | Đói tụt chậm một nửa | dùng icon `buff-no-lau` |
| B | Đỡ khát | Khát tụt chậm một nửa | dùng icon `buff-do-khat` |
| C | Hồi máu | +0,3% máu tối đa mỗi giây, 60 s (~18% máu) | |
| D | Mau hồi sức | Thể lực hồi nhanh hơn 25% | |
| E | Nhanh chân | Tốc độ chạy +8% | |
| F | Mạnh mẽ | Sát thương +6% | |
| G1 | Chống độc | Giảm sát thương / hiệu ứng độc | **cần kiểm tra** game đã có độc chưa |
| G2 | Chịu nóng | Ở Sa Mạc / Núi Lửa khát tụt như vùng thường (bỏ x1,5) | làm được ngay nhờ `NONG_X` |
| G3 | Chịu lạnh | Giảm hiệu ứng lạnh Núi Tuyết | **cần kiểm tra** game đã có lạnh chưa |
| H | Bữa tiệc | Sát thương +8%, sát thương nhận -8%, đói tụt chậm một nửa | món mạnh nhất, chỉ nấu bằng Thịt x3 |
| X | Trúng độc | Mất 1% máu tối đa mỗi giây trong 20 s, dừng ở 10% máu | dùng icon `buff-trung-doc` |

Nếu G1 / G3 chưa có hiệu ứng thật để chống thì tạm đổi thành buff C hoặc D, hoặc làm sau khi có hiệu ứng.

## 3. Chỗ nấu [ĐỀ XUẤT]
- **3 bếp** ở Đầu bếp, làm y như lò Thợ rèn / ổ ấp: mỗi bếp riêng; lại gần có mũi tên; trống thì chọn công thức; đang nấu thì hiện icon món trong vòng đếm giờ, bếp có lửa + khói; xong thì "Lấy đồ"; chạm 2 lần để hủy (trả đủ nguyên liệu).
- Bếp chỉ có lửa + khói khi đang nấu (dùng `GAME.loRen` làm mẫu).
- Màn công thức dùng khung chung sẵn có: nguyên liệu đủ xanh, thiếu đỏ; nút Nấu 1 / Nấu tất cả.
- Ảnh bếp CHƯA có (`PROMPT_VAT_NPC_QUANG_TRUONG.md` ghi Đầu bếp chưa có vật riêng). Làm trước bằng ảnh lò sẵn như khung dệt, người dùng gửi ảnh bếp sau.

## 4. Món lạ (công thức sai) [ĐỀ XUẤT, MỞ]
`PROMPT_ICON_MON_AN.md` đã có Món lạ, nghĩa là có chỗ để nấu sai. Đề xuất:
- Trong màn bếp, ngoài danh sách công thức có thêm ô **"Nấu thử"**: chọn tối đa 4 nguyên liệu bất kỳ + Than (không cần đúng thứ tự). Khớp công thức thì ra món đúng; sai thì ra Món lạ, mất nguyên liệu.
- Danh sách công thức luôn hiện sẵn (người chơi không phải đoán). Nấu thử chỉ để thử / vui.
- Món lạ: ăn được, nhưng Trúng độc 20 s (nhẹ, dừng ở 10% máu nên không chết).

## 5. Chừa chỗ cho Cá
- Trong công thức, "Thịt" viết thành nhóm **Thịt / Cá** (giống cách `GOP` gộp Gỗ = Cành khô + Cành băng): cho Cá vào thì mọi món dùng Thịt dùng Cá được, không sửa bảng.
- Món riêng từ Cá (Cá nướng, Súp cá...) thêm sau khi có câu cá.

## 6. Câu hỏi mở (cần người dùng chọn)
1. Buff: mỗi lúc **1 buff** (đề xuất) hay cho cộng dồn nhiều món?
2. Công thức **hiện sẵn** (đề xuất) hay phải tự thử mới mở khóa?
3. Món lạ **có hại nhẹ** (Trúng độc 20 s) hay chỉ vô dụng?
4. Game đã có hiệu ứng độc / lạnh để buff G1, G3 chống lại chưa?
5. Thịt Sói / Nai / Lạc Đà có buff riêng (đã nói lúc thảo luận) hay giữ chung 1 loại "Thịt"? Hiện kho chỉ có 1 loại Thịt, giữ chung cho đơn giản.

## 7. Thứ tự làm sau khi duyệt [ĐỀ XUẤT]
1. Cắt icon 11 món + 3 icon buff (theo `PROMPT_ICON_MON_AN.md`), khai `ICON` ở `balo.js`.
2. Bảng công thức món ăn (thêm vào `congthuc.js`) + nút Sử dụng món ăn trong Balo, ăn được + buff A / B / C / D / E / F / H / X (không cần hệ mới).
3. Bếp + màn nấu ở Đầu bếp (`chetao.js`).
4. Nấu thử + Món lạ.
5. Buff G1 / G2 / G3 khi đã có hiệu ứng.
Mỗi bước: đẩy trước, test sau, cập nhật file này, người dùng duyệt mới sang bước kế.
