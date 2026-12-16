# THIẾT KẾ MÓN ĂN (16/12/2026; ĐÃ CODE 17/12/2026, xem mục 9)

Trạng thái: **đã code theo bản đề xuất lần 3, chờ người dùng test**. (Phần dưới là thiết kế gốc.) Số liệu đều là số TẠM, chỉnh khi test.
Ký hiệu: **[CÓ SẴN]** đã có trong repo. **[NGƯỜI DÙNG]** người dùng đã chốt. **[ĐỀ XUẤT]** Claude đề xuất, chưa duyệt. **[MỞ]** câu hỏi chưa chốt.

**Người dùng chốt 16/12/2026:** (1) buff món ăn CỘNG DỒN; (2) công thức: để Claude đề xuất, người dùng xem thử trong game (mục 4); (3) Món kinh khủng có hại nhẹ; thịt SỐNG ăn no nhưng ĐAU BỤNG làm mau khát; (4) người dùng không rõ game có độc / lạnh chưa -> Claude đã kiểm tra code, kết quả ở mục 0b.

**Người dùng chốt thêm 16/12/2026 (lần 3):** (5) công thức ẨN "???"; (6) người chơi TỰ BỎ nguyên liệu vào bếp để nấu: đúng công thức thì ra món, sai thì ra món KINH KHỦNG; (7) muốn nấu phải TƯƠNG TÁC VỚI BẾP; NPC Đầu bếp chỉ LƯU LẠI công thức các món đã nấu thành công (không nấu hộ).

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
- Ăn **Thịt sống** (nút Sử dụng trong Balo như hiện nay): vẫn +20 đói, nhưng dính debuff **Đau bụng**: khát tụt nhanh **x2,5 trong 3 phút** (khoảng mất thêm 18 khát nếu đứng vùng thường). Ăn thêm Thịt sống khi còn Đau bụng thì chỉ làm mới giờ.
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
| 11 | Món kinh khủng (???) | công thức sai | | +5 | -10 | X: 20 s | 5 s |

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

## 3. Bếp: chỗ DUY NHẤT để nấu [NGƯỜI DÙNG chốt ý, chi tiết là ĐỀ XUẤT]
- **[NGƯỜI DÙNG]** Muốn nấu phải đứng lại gần **bếp** và tương tác (chạm vào bếp). NPC Đầu bếp KHÔNG nấu, không có nút nấu.
- **3 bếp** ở khu Đầu bếp, làm y như lò Thợ rèn / ổ ấp: mỗi bếp riêng; lại gần có mũi tên; trống thì mở màn nấu; đang nấu thì hiện icon món trong vòng đếm giờ, bếp có lửa + khói; xong thì "Lấy đồ"; chạm 2 lần để hủy (trả đủ nguyên liệu).
- Bếp chỉ có lửa + khói khi đang nấu (dùng `GAME.loRen` làm mẫu).
- Ảnh bếp CHƯA có (`PROMPT_VAT_NPC_QUANG_TRUONG.md` ghi Đầu bếp chưa có vật riêng). Làm trước bằng ảnh lò sẵn như khung dệt, người dùng gửi ảnh bếp sau.

## 4. Cách nấu: tự bỏ nguyên liệu, công thức ẨN [NGƯỜI DÙNG chốt ý, chi tiết là ĐỀ XUẤT]
**Màn nấu ở bếp (không có danh sách công thức, không có gợi ý xanh / đỏ):**
- Có **4 ô nguyên liệu** + **1 ô Than** (nhiên liệu). Người chơi tự chọn từ Balo bỏ vào ô; bấm nút **Nấu**.
- Thứ tự bỏ không quan trọng. Số lượng QUAN TRỌNG (Tiệc thịt cần Thịt x3, không phải x2). Thêm thừa 1 thứ hay thiếu 1 thứ đều tính là SAI.
- Chưa bỏ Than thì nút Nấu xám (không có lửa thì không nấu).
- **Đúng công thức** (khớp đúng 1 dòng của bảng mục 2, nhóm Thịt / Cá tính như nhau, mục 5): ra món đúng, đủ buff, theo giờ nấu của món.
- **Sai công thức**: ra **Món kinh khủng**, MẤT hết nguyên liệu + Than đã bỏ, giờ nấu 5 s. Không có cách nào "hoàn lại" (hủy giữa chừng thì trả đủ, như mục 3).

**Món kinh khủng** (thay cho "Món lạ" cũ; icon vẫn dùng tên file `mon-la` trong `PROMPT_ICON_MON_AN.md`):
- Đặt tên ngẫu nhiên cho vui, 1 icon chung: ví dụ "Cục đen cháy khét", "Cháo xanh sền sệt", "Súp bầy nhầy". Chỉ khác tên, không cần vẽ thêm icon. [ĐỀ XUẤT]
- Ăn được: đói +5, khát -10, dính **Trúng độc** (mất 1% máu tối đa mỗi giây trong 20 s, dừng ở 10% máu nên không chết). Không có buff tốt. Số là TẠM; nếu người dùng muốn "kinh khủng" nặng hơn (ví dụ thêm Đau bụng 3 phút) thì chỉnh sau. [MỞ]
- Có thể vứt bỏ khỏi Balo như đồ thường.

**Công thức ẨN + sổ của NPC Đầu bếp:**
- Game KHÔNG cho sẵn công thức nào. Người chơi tự mò, hỏi nhau, hoặc đoán theo vùng.
- **[NGƯỜI DÙNG]** Lần đầu nấu **ĐÚNG** một món (thành công) thì công thức món đó được **LƯU** ở NPC Đầu bếp + hiện thông báo "Công thức mới: <tên món>". Nấu sai thì không lưu gì.
- Nói chuyện với Đầu bếp mở **Sổ công thức**: danh sách 10 món, món đã nấu thành công hiện đủ **tên + nguyên liệu + đói / khát + buff**; món chưa nấu được hiện **"???"** (không hiện tên, nguyên liệu, vùng). Sổ chỉ để TRA LẠI, không nấu từ sổ.
- Sổ lưu theo người chơi (như các dữ liệu tiến trình khác trong game). Món kinh khủng KHÔNG vào sổ.
- Gợi ý nên có sau này (chưa làm, chỉ ghi): nút "Nấu lại" ở bếp tự điền sẵn nguyên liệu cho món ĐÃ có trong sổ, để khỏi bỏ tay mỗi lần. [MỞ]

## 5. Chừa chỗ cho Cá
- Trong công thức, "Thịt" viết thành nhóm **Thịt / Cá** (giống cách `GOP` gộp Gỗ = Cành khô + Cành băng): cho Cá vào thì mọi món dùng Thịt dùng Cá được, không sửa bảng.
- Món riêng từ Cá (Cá nướng, Súp cá...) thêm sau khi có câu cá.

## 6. Đã chốt + còn mở
**Đã chốt (16/12/2026):** buff cộng dồn; Thịt sống đau bụng làm mau khát; game ĐÃ CÓ độc + lạnh (Claude kiểm tra code); công thức ẨN "???"; tự bỏ nguyên liệu để nấu, đúng ra món, sai ra Món kinh khủng; phải tương tác với bếp; NPC Đầu bếp chỉ lưu công thức món đã nấu thành công.
**Còn mở, chờ người dùng xem thử trong game:**
1. Con số trần cộng dồn (+15% sát thương, +12% tốc chạy, đói / khát x0,25) và tối đa 4 món cùng lúc có hợp lý không.
2. Số Đau bụng (x2,5, 3 phút) nặng hay nhẹ.
3. Món kinh khủng nhẹ (đói +5, khát -10, độc 20 s) hay phải nặng hơn.
4. Có thêm nút "Nấu lại" ở bếp cho món đã có trong sổ không (mục 4).
5. Thịt Sói / Nai / Lạc Đà có buff riêng hay giữ chung 1 loại "Thịt" (hiện kho chỉ có 1 loại Thịt, giữ chung cho đơn giản).
6. Món cho Núi Lửa (Nóng) và Sa Mạc (Bụi): làm sau.

## 7. Thứ tự làm sau khi duyệt [ĐỀ XUẤT]
1. Cắt icon 11 món + 4 icon trạng thái (No lâu, Đỡ khát, Trúng độc, Đau bụng), khai `ICON` ở `balo.js` / `assets/ui/`.
2. Bảng công thức món ăn (`congthuc.js`) + nút Sử dụng món ăn trong Balo + hệ buff cộng dồn (hàng buff / debuff) + Đau bụng của Thịt sống. Buff làm trước: A, B, C, G1, G2, G3, X, Đ (nằm sẵn trong `doikhat.js` / `game.js`).
3. Bếp + màn nấu tự bỏ nguyên liệu (4 ô + ô Than, so khớp công thức, ra món đúng / Món kinh khủng) ở khu Đầu bếp (`chetao.js`).
4. Sổ công thức của NPC Đầu bếp (lưu món nấu thành công, món chưa nấu hiện "???") + thông báo "Công thức mới".
5. Buff D, E, F, H (cần thêm chỗ cộng % sát thương / tốc chạy / tốc hồi thể lực, xem 0b).
Mỗi bước: đẩy trước, test sau, cập nhật file này, người dùng duyệt mới sang bước kế.

## 8. Prompt thêm icon Đau bụng (`assets/ui/buff-dau-bung.png`)
Dán khối phong cách chung của `PROMPT_ICON_MON_AN.md` mục "3 icon trạng thái", rồi thêm dòng:
```
A simple round belly shape with a small green swirl of nausea and two tiny sweat drops, pale green and warm beige tones. Tiny icon, extremely simple.
```

## 9. ĐÃ CODE (17/12/2026) - chờ test
**File mới:** `monan.js` (bảng 10 món + Món kinh khủng, buff cộng dồn, Đau bụng, Trúng độc, so khớp công thức, Sổ công thức), `bep.js` (màn nấu ở bếp + màn Sổ). Số tạm nằm ở đầu `monan.js` (`MON`, `BUFF`, `TRAN`, `DAU_BUNG`, `KK`).
**Đã nối:** `doikhat.js` (hệ số tụt đói / khát, Đau bụng khi ăn Thịt sống), `chetao.js` (3 bếp là trạm 'Đầu bếp', lấy đồ thì lưu công thức), `game.js` (3 bếp dùng ảnh bếp `R14.bep` (lửa chỉ cháy khi đang nấu); NPC Đầu bếp mở Sổ; hàng buff / debuff; Chống ô nhiễm, Chịu lạnh, tốc chạy, hồi thể lực), `thu.js` (sát thương gây ra / nhận vào), `balo.js` (icon 11 món), `vatpham.js` (thông tin món; KHÔNG lộ nguyên liệu).
**Đủ 10 buff:** A, B, C, D, E, F, G1, G2, G3, H + debuff Trúng độc, Đau bụng. Trần: sát thương +15%, tốc chạy +12%, đói / khát tụt tối thiểu x0,25, tối đa 4 món.
**Cách hiểu của Claude (chưa duyệt):** (a) "Quả" và "Nấm" của Tiệc thịt là QUẢ / NẤM BẤT KỲ ăn được (Nấm độc không tính). (b) Công thức lưu lúc LẤY ĐỒ (không phải lúc bắt đầu nấu). (c) Trong lúc nấu bếp hiện "?" nên không lộ đúng / sai. (d) Ô Than nhận đúng 1 Than. (e) Nấu thì trừ nguyên liệu khỏi Balo ngay; hủy giữa chừng trả đủ. (f) Ăn món đã nấu luôn được, kể cả khi đã no (để lấy buff).
**Chưa làm:** nút "Nấu lại"; món Núi Lửa / Sa Mạc (Bụi); lưu game (sổ công thức mất khi tải lại, như mọi dữ liệu khác).

## 10. ĐỔI BUFF (17/12/2026, người dùng chốt)
Món ăn chỉ buff: **sát thương, thủ, tốc chạy, thêm đồ khi farm (nhặt / chặt / đào)** (+ vài buff ăn uống có sẵn). **Kháng độc / lạnh / nóng KHÔNG làm bằng món ăn: để Dược sư chế THUỐC.**
Đã bỏ 3 buff G1 / G2 / G3 và buff D (Mau hồi sức). Món đổi buff: Mứt quả -> **Chặt thêm** (30% ra thêm 1 Gỗ), Cháo đầm lầy -> **Nhặt thêm** (30% ra thêm 1 khi hái / nhặt), Súp lê gai -> **Vững chắc** (Thủ +8%), Chè quả tuyết -> **Đào thêm** (30% ra thêm 1 khi đào mỏ). Trần: thủ +15%, thêm đồ tối đa 50%.
Hook chống độc / lạnh / nóng (`heDoc`, `heLanh`, `chongNong` trong `monan.js`, đã nối ở `game.js`, `doikhat.js`) giữ lại cho thuốc của Dược sư dùng sau. Buff thêm đồ hook ở `nhat.js` (1 chỗ, chung nhặt / chặt / đào).
**Còn chờ người dùng chốt:** giữ hay bỏ No lâu / Đỡ khát / Hồi máu (hiện vẫn còn); số 30% thêm đồ.
