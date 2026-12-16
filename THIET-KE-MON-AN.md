# THIẾT KẾ MÓN ĂN (16/12/2026, CHƯA CODE)

Trạng thái: **bản đề xuất để duyệt (cập nhật lần 2)**, chưa có dòng code nào. Số liệu đều là số TẠM, chỉnh khi test.
Ký hiệu: **[CÓ SẴN]** đã có trong repo. **[NGƯỜI DÙNG]** người dùng đã chốt. **[ĐỀ XUẤT]** Claude đề xuất, chưa duyệt. **[MỞ]** câu hỏi chưa chốt.

**Người dùng chốt 16/12/2026:** (1) buff món ăn CỘNG DỒN; (2) công thức: để Claude đề xuất, người dùng xem thử trong game (mục 4); (3) Món lạ có hại nhẹ; thịt SỐNG ăn no nhưng ĐAU BỤNG làm mau khát; (4) người dùng không rõ game có độc / lạnh chưa -> Claude đã kiểm tra code, kết quả ở mục 0b.

## 0. Đã có (không làm lại)
- **[CÓ SẴN]** Hệ Đói + Khát (`doikhat.js`): 2 thanh 0..100; cạn hết đói 40 phút, khát 25 phút (Sa Mạc / Núi Lửa khát nhanh x1,5). Ăn sống: Thịt +20 đói; mỗi loại Quả +10 đói, +5 khát. Dưới 30 thì cảnh báo; bằng 0 thì mất dần máu, dừng ở 10%.
- **[CÓ SẴN]** NPC Đầu bếp (-17.6, 24.8) đã đặt trên quảng trường, chưa có vật riêng (bếp).
- **[CÓ SẴN]** Danh sách 11 món + nguyên liệu + prompt icon: `PROMPT_ICON_MON_AN.md`. Tên file icon: `assets/vat-pham/<tên>.png`. File này dùng lại đúng 11 món đó, chỉ thêm số liệu.
- **[CÓ SẴN]** Than (2 Gỗ = 1 Than) đã có icon + lò Thợ rèn. Khung chế tạo + trạm có đếm giờ: `chetao.js`, `ren.js`, `congthuc.js`.
- **[NGƯỜI DÙNG]** Sau này có Cá (Ngư phủ): công thức viết sao cho thêm Cá không phải làm lại.

## 0b. Game đã có gì để buff bám vào (Claude đọc `game.js` 16/12/2026)
- **[CÓ SẴN] 5 debuff thời tiết lên người chơi** (`debuffCapNhat`, `TT`): Mưa -> **Ướt** (lăn hồi lâu hơn x1,5); Sương mù Đầm Lầy -> **Ô nhiễm** = trúng độc, mất 0,2% máu tối đa mỗi giây (`DOC_TI`); Bão cát -> **Bụi** (đánh hụt 20%, `BUI_HUT`); Bão tuyết Núi Tuyết (và ĐÊM ở Sa Mạc) -> **Lạnh** (8 s thêm 1 tầng, chậm 5% mỗi tầng, tầng 5 đóng băng 1,5 s, `LANH_S`); Phun trào Núi Lửa -> **Nóng** (đá lửa rơi, trúng mất 10% máu tối đa, `DA_ST`). Đứng lửa trại 3 s thì sạch.
- Vậy **độc và lạnh ĐÃ CÓ THẬT** (trả lời câu hỏi 4). Buff Chống ô nhiễm + Chịu lạnh chỉ cần nhân nhỏ các hằng số trên khi đang có buff.
- **[CÓ SẴN] hàng icon buff** trên thanh Máu (`buffDs`, `veHangBuff`): icon nhỏ + vòng tối quét + số giây còn lại; có sẵn buff Tốc (`toc`). **Hàng debuff** trên thanh KN (`debuffDs`). Món ăn chỉ cần đẩy thêm phần tử vào 2 hàm này.
- **[KIỂM TRA khi code]** chưa thấy chỗ cộng thẳng % sát thương / % tốc chạy / tốc hồi thể lực cho người chơi từ nguồn ngoài (ngoài trang bị `TRANGBI.tong()`). Buff F, E, D, H cần thêm 1 hệ số nhỏ ở đúng chỗ tính; buff A, B, C, G1, G2, G3, X thì dễ (nằm sẵn trong `doikhat.js` / `game.js`).

## 1. Quy tắc chung [ĐỀ XUẤT]
- **Nấu luôn lợi hơn ăn sống**: cùng 1 Thịt, ăn sống chỉ +20 đói; nấu (Thịt + 1 Than) ra +35 đói kèm buff.
- Mỗi món có: **Đói +**, **Khát +**, **buff** (có thời gian). Dùng bằng nút Sử dụng trong Balo như món sống.
- **[NGƯỜI DÙNG] Buff CỘNG DỒN.** Cách áp (đề xuất):
  - Mỗi món chiếm 1 ô buff riêng, nhiều món khác nhau cùng chạy một lúc.
  - Ăn lại CÙNG món khi còn giờ: làm mới giờ, KHÔNG tăng sức (không ăn 5 Thịt hầm hoa để +30%).
  - Hai món khác nhau cùng loại tác dụng thì cộng, nhưng có **trần** để không vỡ cân bằng: Sát thương cộng thêm tối đa +15%; Tốc chạy tối đa +12%; Đói / Khát tụt chậm tối đa còn x0,25 (giảm 75%).
  - Tối đa **4 món cùng lúc** (hàng buff chỉ đủ chỗ vài icon); ăn món thứ 5 thì thay món sắp hết giờ nhất. [MỞ, chỉnh khi test]
- Chết / hồi sinh thì mất hết buff món ăn.
- Hiện buff: icon NHỎ của chính món đó + đếm ngược giây, vào hàng buff sẵn có (xem 0b). Không cần vẽ icon riêng cho từng loại buff. 3 icon trạng thái trong `PROMPT_ICON_MON_AN.md` (No lâu, Đỡ khát, Trúng độc) dùng cho A / B / X; thêm 1 icon Đau bụng (mục 1b).
- Mỗi lần nấu ra 1 món, tốn 1 Than.

## 1b. Thịt sống bị ĐAU BỤNG [NGƯỜI DÙNG chốt ý, số là ĐỀ XUẤT]
- Ăn **Thịt sống** (nút Sử dụng trong Balo như hiện nay): vẫn +20 đói, nhưng ddính debuff **Đau bụng**: khát tụt nhanh **x2,5 trong 3 phút** (khoảng mất thêm 18 khát nếu đứng vùng thường). Ăn thêm Thịt sống khi còn Đau bụng thì chỉ làm mới giờ.
- Hiện ở hàng DEBUFF (trên thanh KN), đè giữ icon xem thông tin như các debuff thời tiết. Đứng lửa trại KHÔNG xóa (là bệnh bụng, không phải thời tiết). Uống nước vẫn bình thường.
- Quả sống thì KHÔNG đau bụng. Mọi món đã nấu KHÔNG đau bụng. Nhờ đó nấu chín thật sự đáng làm.
- Buff B (Đỡ khát) + Đau bụng nhân với nhau (x0,5 x 2,5 = x1,25). Đau bụng nhân với hệ số vùng nóng (Sa Mạc / Núi Lửa x1,5).
- Code: thêm cờ vào bảng `AN` của `doikhat.js` (Thịt có `dauBung`), thêm 1 biến giờ Đau bụng ở `doikhat.js`, khai vào `debuffDs()` (`game.js`). Cần 1 icon `assets/ui/buff-dau-bung.png` (prompt ở mục 8).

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
| G1 | Chống ô nhiễm | Sương mù Đầm Lầy: mất máu giảm 75% (0,2% -> 0,05% mỗi giây) | độc ĐÃ CÓ (`DOC_TI`); icon dùng icon món |
| G2 | Chịu nóng | Ở Sa Mạc / Núi Lửa khát tụt như vùng thường (bỏ x1,5) | làm được ngay nhờ `NONG_X` |
| G3 | Chịu lạnh | Lạnh lên tầng chậm gấp đôi (8 s -> 16 s mỗi tầng); áp cả đêm Sa Mạc | lạnh ĐÃ CÓ (`LANH_S`) |
| H | Bữa tiệc | Sát thương +8%, sát thương nhận -8%, đói tụt chậm một nửa | món mạnh nhất, chỉ nấu bằng Thịt x3 |
| X | Trúng độc (debuff) | Mất 1% máu tối đa mỗi giây trong 20 s, dừng ở 10% máu | dùng icon `buff-trung-doc`; hàng debuff |
| Đ | Đau bụng (debuff) | Khát tụt x2,5 trong 3 phút (mục 1b) | từ Thịt sống; icon `buff-dau-bung` MỚI |

**Chưa có món cho Núi Lửa** (debuff Nóng: đá lửa trúng mất 10% máu) và Bụi (Sa Mạc, đánh hụt 20%): để dành khi có nguyên liệu vùng đó, không đưa vào bản này. [MỞ]

## 3. Chỗ nấu [ĐỀ XUẤT]
- **3 bếp** ở Đầu bếp, làm y như lò Thợ rèn / ổ ấp: mỗi bếp riêng; lại gần có mũi tên; trống thì chọn công thức; đang nấu thì hiện icon món trong vòng đếm giờ, bếp có lửa + khói; xong thì "Lấy đồ"; chạm 2 lần để hủy (trả đủ nguyên liệu).
- Bếp chỉ có lửa + khói khi đang nấu (dùng `GAME.loRen` làm mẫu).
- Màn công thức dùng khung chung sẵn có: nguyên liệu đủ xanh, thiếu đỏ; nút Nấu 1 / Nấu tất cả.
- Ảnh bếp CHƯA có (`PROMPT_VAT_NPC_QUANG_TRUONG.md` ghi Đầu bếp chưa có vật riêng). Làm trước bằng ảnh lò sẵn như khung dệt, người dùng gửi ảnh bếp sau.

## 4. Công thức + Món lạ
**[NGƯỜI DÙNG]** Món lạ có hại nhẹ. **[NGƯỜI DÙNG]** mục "công thức hiện sẵn hay tự mở khóa": để Claude đề xuất, người dùng xem thử trong game rồi chốt.

**Đề xuất để xem thử (làm theo kiểu "hiện sẵn + thưởng khám phá"):**
- Màn bếp có 2 tab: **Công thức** (danh sách 10 món, nguyên liệu đủ xanh / thiếu đỏ, hiện sẵn hết) và **Nấu thử**.
- **Nấu thử**: chọn tối đa 4 nguyên liệu bất kỳ + Than, thứ tự không quan trọng. Khớp công thức thì ra món đúng; sai thì ra **Món lạ**, mất nguyên liệu.
- Lần đầu nấu ra một món nào đó (bằng cách nào cũng tính) hiện thông báo "Món mới: <tên>" + đánh dấu sao trong danh sách. Chỉ để vui, không khóa gì.
- Nếu người dùng thấy công thức hiện sẵn làm mất vui khám phá thì đổi sang phương án B: danh sách ẩn tên món và nguyên liệu thành "???" cho đến khi nấu đúng lần đầu (chỉ đổi cách hiển thị, không đổi bảng công thức).
- **Món lạ**: ăn được, đói +5, khát -10, dính **Trúng độc** (mất 1% máu tối đa mỗi giây trong 20 s, dừng ở 10% máu nên không chết). Không có buff tốt.

## 5. Chừa chỗ cho Cá
- Trong công thức, "Thịt" viết thành nhóm **Thịt / Cá** (giống cách `GOP` gộp Gỗ = Cành khô + Cành băng): cho Cá vào thì mọi món dùng Thịt dùng Cá được, không sửa bảng.
- Món riêng từ Cá (Cá nướng, Súp cá...) thêm sau khi có câu cá.

## 6. Đã chốt + còn mở
**Đã chốt (16/12/2026):** buff cộng dồn; Món lạ có hại nhẹ; Thịt sống đau bụng làm mau khát; game ĐÃ CÓ độc + lạnh (Claude kiểm tra code).
**Còn mở, chờ người dùng xem thử trong game:**
1. Công thức hiện sẵn (đề xuất) hay ẩn "???" (phương án B ở mục 4).
2. Con số trần cộng dồn (+15% sát thương, +12% tốc chạy, đói / khát x0,25) và tối đa 4 món cùng lúc có hợp lý không.
3. Số Đau bụng (x2,5, 3 phút) nặng hay nhẹ.
4. Thịt Sói / Nai / Lạc Đà có buff riêng hay giữ chung 1 loại "Thịt" (hiện kho chỉ có 1 loại Thịt, giữ chung cho đơn giản).
5. Món cho Núi Lửa (Nóng) và Sa Mạc (Bụi): làm sau.

## 7. Thứ tự làm sau khi duyệt [ĐỀ XUẤT]
1. Cắt icon 11 món + 4 icon trạng thái (No lâu, Đỡ khát, Trúng độc, Đau bụng), khai `ICON` ở `balo.js` / `assets/ui/`.
2. Bảng công thức món ăn (`congthuc.js`) + nút Sử dụng món ăn trong Balo + hệ buff cộng dồn (hàng buff / debuff) + Đau bụng của Thịt sống. Buff làm trước: A, B, C, G1, G2, G3, X, Đ (nằm sẵn trong `doikhat.js` / `game.js`).
3. Bếp + màn nấu ở Đầu bếp (`chetao.js`), tab Công thức.
4. Tab Nấu thử + Món lạ.
5. Buff D, E, F, H (cần thêm chỗ cộng % sát thương / tốc chạy / tốc hồi thể lực, xem 0b).
Mỗi bước: đẩy trước, test sau, cập nhật file này, người dùng duyệt mới sang bước kế.

## 8. Prompt thêm icon Đau bụng (`assets/ui/buff-dau-bung.png`)
Dán khối phong cách chung của `PROMPT_ICON_MON_AN.md` mục "3 icon trạng thái", rồi thêm dòng:
```
A simple round belly shape with a small green swirl of nausea and two tiny sweat drops, pale green and warm beige tones. Tiny icon, extremely simple.
```
