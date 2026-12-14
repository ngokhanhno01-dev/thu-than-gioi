# THIẾT KẾ: NGÀY ĐÊM + THÚ TINH ANH + HUYẾT THỰC (bản đề xuất 14/12/2026, CHỜ NGƯỜI DÙNG DUYỆT)

> **ĐÃ CHỐT 14/12/2026 (người dùng duyệt lượt 2):** Huyết Thực sau 20 lần thời tiết (4 vòng); boss tế đàn CŨNG x2 (nguy hiểm hơn, thưởng cao); Núi Lửa rớt bậc 11 (bậc 11 chưa có nguyên liệu chế nên là đồ xịn nhất game); tỉ lệ rớt trang bị 10%; cấp trang bị rớt ngẫu nhiên theo cấp của loài thú (nhà thú, bảng `CS_CAP_LOAI` trong `thu.js`). Các số còn lại vẫn là ĐỀ XUẤT, chỉnh khi duyệt. Chưa viết code. Làm theo bước (mục 6), mỗi bước một phiên, người dùng duyệt trong game rồi mới sang bước sau.

## 1. Chu kỳ ngày đêm
- 1 ngày game = **24 phút thật**, tính theo đồng hồ chung `gio = (Date.now()/1000 % 1440) / 1440` (0 → 1) để sau này online ai cũng thấy cùng giờ, không lưu theo người chơi.
- Chia pha (có chuyển dần, không nhảy): **Ngày** 11 phút → **Hoàng hôn** 2 → **Đêm** 9 → **Bình minh** 2.
- Cửa sổ thú tinh anh = pha **Đêm** (+ hoàng hôn / bình minh là lúc chúng hiện dần / tan dần).
- **Pha Đêm (9 phút) chia 3 đoạn (CHỐT 14/12/2026: thú chỉ ngủ ở giờ cao điểm):** **Đêm đầu 2 phút** (tối dần, thú còn THỨC) -> **Đêm sâu / giờ cao điểm 5 phút** (thú NGỦ) -> **Đêm muộn 2 phút** (thú thức dậy dần, trời sáng dần). `gio()` trả thêm cờ `sau` (true khi đang đêm sâu) để `thu.js` dùng.
- Có hàm `window.GAME.gio()` trả `{ pha, t, toi }` (`toi` = 0..1 độ tối) cho `game.js`, `thu.js`, UI dùng chung.
- Nút TẠM "Đổi giờ" (cạnh nút Thời tiết / Thể lực -50) để test, xoá khi duyệt.

## 2. Hình ảnh ban đêm (dịu, không chói / không đen kịt)
- Một lớp tối phủ màu xanh tím nhạt, độ tối tối đa ~55% (vẫn nhìn rõ đường), vẽ ở độ phân giải 1/4 rồi phóng to cho mềm và nhẹ máy.
- **Đục sáng** quanh nguồn lửa bằng ánh sáng cộng (có sẵn `glowSpr`): đuốc đường, chậu lửa quảng trường, 4 chậu lửa bục, lửa trại, lò rèn / bếp của NPC, vòng ma pháp bục + người chơi (vòng sáng nhỏ).
- Quảng trường: ban đêm sáng hơn hẳn bên ngoài (đuốc + lửa bật hết) = cảm giác "làng an toàn".
- Màu theo vùng (cùng mức tối, khác sắc): Đồng Cỏ xanh dương, Rừng Rậm lục thẫm, Đầm Lầy lam xanh + đom đóm, Sa Mạc tím lạnh, Núi Tuyết xanh băng (ít tối nhất vì tuyết phản sáng), Núi Lửa gần như không tối (dung nham tự sáng, chỉ ám đỏ).
- Bồ câu / chim ban đêm: bồ câu quảng trường ngủ (đứng im), có thêm dơi / đom đóm ở các vùng ngoài (ghi chú còn nợ ở `THIET_KE_MAP.md`).

## 3. Ảnh hưởng tới gameplay (nhẹ, khớp hệ thể lực + thời tiết đang có)
| Vùng | Đêm |
|---|---|
| Quảng trường | An toàn, không đổi. |
| Mọi vùng ngoài | Thể lực mất nhanh hơn x1,25 (cộng dồn với thời tiết như hiện tại). Vòng sáng trại lửa hồi thể lực như cũ + **thú tinh anh không vào vòng sáng** (xem mục 4). |
| Sa Mạc | Đêm lạnh: dùng lại debuff Lạnh có sẵn (`db.lanh`), đứng lửa trại thì sạch. |
| Núi Lửa | Không đổi thể lực (nóng quanh năm), chỉ tăng tinh anh. |
- **THÚ NGỦ Ở GIỜ CAO ĐIỂM BAN ĐÊM (CHỐT 14/12/2026, thay bản cũ chỉ cho thú hiền ngủ):** chỉ trong **đêm sâu** (5 phút giữa đêm, xem mục 1) MỌI thú thường (hiền lẫn hung) và cả thú tinh anh **ngủ**, KHÔNG phát hiện, KHÔNG rượt người chơi; chỉ thức khi **bị đánh**. Ngoài đoạn này (ban ngày, hoàng hôn, đêm đầu, đêm muộn, bình minh) thú hoạt động như thường (tinh anh có từ hoàng hôn nên đêm đầu và đêm muộn chúng THỨC và rượt như thú hung bình thường).
  - "Bị đánh" gồm đòn thường, kỹ năng, đạn / vùng nổ trúng, và đòn của thú cưng người chơi.
  - Con bị đánh thức dậy, **cả đàn trong bán kính 12 ô thức theo** (tinh anh còn hú gọi như mục 4) rồi đánh trả bình thường. Thú ở đàn khác vẫn ngủ.
  - Thú thức mà mất người chơi (xa > 25 ô hoặc người chạy vào vòng sáng trại lửa / quảng trường) thì về tâm đàn, **10 giây sau ngủ lại** nếu còn đêm.
  - Vào đêm sâu: thú ngủ dần trong khoảng 20 giây (con đang đánh nhau thì thức tới khi hết giao tranh). Hết đêm sâu: thức dần trong 20 giây rồi hành vi như thường.
  - Hình: nằm / cúi đầu (khung đứng yên của loài), thở chậm, biểu tượng "Zzz" nhỏ bay lên; tinh anh ngủ vẫn có quầng sáng nên người chơi **chủ động tìm săn** được.
  - Đánh lén: đòn ĐẦU TIÊN lên thú đang ngủ gây thêm **+30% sát thương** (đề xuất, chỉnh khi duyệt).
  - Ngoại lệ: **boss tế đàn không ngủ** (vẫn xuất hiện khi người vào khu tế đàn, ban đêm +15% công). **Huyết Thực huỷ ngủ**: thú dậy hết và hung hãn như mục 7b, kể cả ban đêm.
- Cân bằng: đêm sâu là khoảng an toàn đi lại và là lúc săn tinh anh có chủ đích (rủi ro: kéo cả đàn); đêm đầu / đêm muộn tối mà thú còn thức nên nguy hiểm hơn ban ngày vì có tinh anh. Thể lực cả đêm mất nhanh hơn x1,25.
- Boss tế đàn: ban đêm +15% công, rớt thêm 1 ô vật phẩm (tuỳ chọn, mục 7).

## 4. Thú Tinh Anh
**Là gì:** bản "thủ lĩnh" của thú thường, **chỉ xuất hiện ban đêm**, mỗi loài thú thường có một bản tinh anh cùng hình dáng (phóng 1,25x) + quầng sáng nhận biết.

**Xuất hiện:**
- Lúc hoàng hôn, mỗi ĐÀN có **40% khả năng** sinh 1 con tinh anh (tối đa 1 / đàn), đứng giữa tâm đàn, các con thường đứng quanh (đúng quy tắc đàn 4-5 con đã chốt).
- Giữa đêm không hồi sinh ngay: tinh anh chết thì đàn đó **không có tinh anh nữa tới đêm sau** (chống cày).
- Bình minh: con còn sống tan thành khói trong 5 giây (không đuổi nữa); đang đánh nhau dở thì được thêm tối đa 15 giây.
- Quảng trường và sân tế đàn không có tinh anh. Đồng Cỏ có (vùng làm thử, xem bước 4).

**Chỉ số (so với thú thường cùng loài):** HP x4, công x1,5, thủ x1,3, tốc chạy x1,1, to x1,25. Thú vùng cao bậc thì cùng hệ số, số gốc đã tăng theo bậc nên tự mạnh hơn.

**Kỹ năng:** giữ kỹ năng gốc của loài nhưng **CD giảm 25%** + thêm 1 tính chất "tinh anh" theo vai trò:
- Công tầm gần: kỹ năng có thêm đẩy lùi + báo hiệu to hơn 0,3 giây (dễ né, người chơi học được).
- Công tầm xa: bắn 2 đợt thay vì 1.
- Hỗ trợ: mỗi 10 giây hồi 10% HP cả đàn, nhưng **chết con hỗ trợ trước là phế hết** (thành mục tiêu ưu tiên).
- Mọi tinh anh: khi bị đánh, thú thường trong đàn được +20% công (thủ lĩnh hú gọi) — đánh tinh anh tức là đánh cả đàn.

**Nhận biết:** quầng sáng dưới chân + hào quang màu theo vùng (Đồng Cỏ xanh ngọc, Rừng Rậm lục, Đầm Lầy tím, Sa Mạc vàng cam, Núi Tuyết xanh băng, Núi Lửa đỏ), tên vàng "Tinh Anh · <tên loài>", hiện trên mini-map bằng chấm sáng nhấp nháy.

**Lối thoát (để không bực):** tinh anh (khi đã bị đánh thức) **không đuổi vào vòng sáng trại lửa và quảng trường**; ra khỏi vùng đàn quá 25 ô thì bỏ cuộc, về tâm đàn (hồi đầy máu) rồi ngủ lại như mục 3. Tinh anh ban đêm đang NGỦ, chỉ thức khi bị đánh.

**Phần thưởng (bản 2, 14/12/2026 — người dùng yêu cầu thêm KN + trang bị):**
- **KN x8** so với thú thường cùng loài (bản 1 là x5).
- **Tinh Hoa** (vật liệu mới, 1 - 2 viên / con, chắc chắn rớt) + **Trứng Tinh Anh** 8% (thú cưng phẩm cao +10%), như bản 1.
- **Trang bị ngẫu nhiên (CHỐT): 10% / con rớt 1 món** vũ khí hoặc giáp, **icon dùng đúng ảnh thật có sẵn trong repo** (không vẽ lại):
  - Vũ khí (50%): 9 loại đều nhau (kiếm, đao, rìu, búa, thương, cung, nỏ, boomerang, khiên) -> ảnh `assets/vu-khi/<loại>-<bậc 2 chữ số>.png` (vd `kiem-04.png`). Cuốc là dụng cụ, không rớt. Bậc 12, 13 (Giáng Sinh, Tết) là đồ sự kiện, KHÔNG rớt từ tinh anh.
  - Giáp (50%): 5 mảnh đều nhau (áo, quần, mũ, choàng, tay) -> ảnh `assets/trang-bi/<mảnh>-<bộ>.webp` (vd `ao-vang.webp`). Bộ giáp theo bậc: Lá, Đá, Xương, Đồng, Bạc, Vàng, Kim cương, Ngọc (lục bảo), Hắc diệm, Dung nham, Hư không (bỏ `lansu`, `tuanloc` vì là bộ sự kiện).
  - **Chia 11 bậc cho 6 vùng:**
| Vùng | Bậc rớt | Tên bậc |
|---|---|---|
| 1 Đồng Cỏ | 1 - 2 | Gỗ/Lá, Đá |
| 2 Rừng Rậm | 3 - 4 | Xương, Đồng |
| 3 Đầm Lầy | 5 - 6 | Bạc, Vàng |
| 4 Sa Mạc | 7 - 8 | Kim cương, Lục bảo |
| 5 Núi Tuyết | 9 - 10 | Hắc diệm, Dung nham |
| 6 Núi Lửa | 11 | Hư không (chỉ vùng này rớt) |
  - Trong 1 vùng có 2 bậc: **70% bậc thấp / 30% bậc cao**. **CHỐT:** Núi Lửa rớt 100% bậc 11 (Hư không). Bậc 11 hiện chưa có nguyên liệu chế tạo nên đây là nguồn DUY NHẤT, món xịn nhất game; hiếm nhờ tỉ lệ 10% + tinh anh chỉ ban đêm / Huyết Thực.
  - **Cấp trang bị khi rớt (CHỐT): ngẫu nhiên trong khoảng cấp của loài thú đã giết** (bảng `CS_CAP_LOAI` ở `thu.js`, vd Slime 1 - 5, Heo rừng 16 - 19, Thằn lằn bay 98 - 99; cấp tối đa 100). Vũ khí tính công bằng `VK_CHISO.cong(loại, bậc, cấp)`; giáp cùng quy tắc cấp.
- Chết bởi tinh anh: phạt KN như hiện tại, không thêm phạt.

## 5. Hiệu năng / kỹ thuật (ghi để làm đúng chỗ)
- Lớp tối: canvas phụ 1/4 độ phân giải, vẽ 1 lần / khung, `destination-out` + gradient tròn cho từng nguồn sáng; chỉ tính nguồn sáng trong khung nhìn.
- `thu.js`: thêm cờ `tinhAnh` trên con của đàn, hệ số nhân chỉ số trong bảng CHỈ SỐ (`THEM-CHI-SO.md`), spawn / despawn gắn với `gio().pha`; dùng hạt giống theo (ngày game, đàn) để mọi người cùng thấy tinh anh giống nhau khi lên online.
- Không đụng mặt nạ va chạm, không đổi bản đồ.

## 6. Kế hoạch từng bước (mỗi bước một phiên, duyệt rồi mới làm tiếp)
| Bước | Việc | Trạng thái |
|---|---|---|
| 1 | Đồng hồ ngày đêm + lớp tối chung + nút tạm "Đổi giờ" + khung bản đồ mới (mục 8) | ĐÃ ĐẨY 14/12/2026, chờ duyệt trong game. Đã chạy thử Playwright 780x360: không lỗi, ngày/đêm hiện đúng. CHƯA test: máy thật, hiệu năng, độ dễ đọc vòng giờ ở màn nhỏ |
| 2 | Ánh sáng: đuốc, chậu lửa, lửa trại, bục, vòng sáng người chơi | ĐÃ ĐẨY 14/12/2026, chờ duyệt. `veToi` đục sáng (destination-out) quanh mọi lửa trong `fxObjs` (đuốc, chậu lửa quảng trường + bục, lửa trại, lò, bếp), vòng ma pháp tế đàn, chậu lửa tế đàn núi lửa, và vòng nhỏ quanh người; lửa nhấp nháy; kèm vầng cam cộng nhẹ. Chạy thử Playwright: không lỗi, đêm sâu ngoài quảng trường tối + vòng sáng quanh người. CHƯA test: máy thật, hiệu năng khi nhiều lửa, trại lửa ở vùng khác, đèn NPC khác |
| 3 | Màu theo vùng + thể lực đêm x1,25 + Lạnh ở Sa Mạc | ĐÃ ĐẨY 14/12/2026, chờ duyệt. `ZONE_TOI` (màu + hệ số tối từng vùng, đổi mượt ~2 giây), `TL_DEM_X = 1.25` (mọi vùng trừ Núi Lửa, nhân với thời tiết), `debuffCapNhat`: đêm ở Sa Mạc = debuff Lạnh (thời tiết có sẵn thì thời tiết thắng; lửa trại 3 giây thì sạch). Chạy thử Playwright 4 vùng: không lỗi. CHƯA test: máy thật, số thể lực thực tế, Lạnh 5 tầng ở Sa Mạc có quá khó chịu không (40 giây là đóng băng) |
| 3b | Thú NGỦ ở ĐÊM SÂU (5 phút giữa đêm; mọi thú, chỉ thức khi bị đánh, thức cả đàn, ngủ lại, Zzz, đánh lén +30%) | ĐÃ ĐẨY 14/12/2026, chờ duyệt. `thu.js`: khối "NGÀY ĐÊM BƯỚC 3b" (`capNhatNgu`, `danhThuc`, `veZzz`); `GAME.anToan()` (quảng trường / trại lửa). Boss không ngủ. Chạy thử Playwright (Đồng Cỏ): ngủ dần, đánh thức đàn, ngủ lại, thức lúc đêm muộn, không lỗi. CHƯA test: máy thật, trại lửa / quảng trường cắt đuổi, thú bay ngủ, độ rõ của dáng ngủ |
| 4 | Thú tinh anh (spawn, chỉ số, quầng sáng, tan lúc bình minh), đã mở đủ 6 vùng | ĐÃ ĐẨY 14/12/2026, chờ duyệt. `thu.js`: khối "THÚ TINH ANH" (`TA_HE`, `TA_VUNG`, `capNhatTinhAnh`, `veHaoQuang`), `b.L` = loài của từng con; `gio().ky` = đêm thứ mấy. KN và phần thưởng còn như thú thường (bước 6), chưa có kỹ năng riêng (bước 5) |
| 5 | Kỹ năng tinh anh + hú gọi đàn + lối thoát vòng sáng | ĐÃ ĐẨY 14/12/2026, chờ duyệt. `thu.js`: `knTA` (bản kỹ năng tinh anh theo vai trò, không đụng bản gốc của loài): mọi tinh anh CD -25%; TẦM GẦN báo nhịp đầu +0,3 s và kỹ năng trúng người thì đẩy lùi 90 px / 0,2 s (`dayNguoi`, tự dịch `pl` theo `g.blocked`); TẦM XA lặp cả chuỗi nhịp = 2 đợt (đợt 2 báo 0,55 s, khóa lại hướng người), mỗi đợt đủ sát thương gốc nên tổng x2. `huGoi` (tinh anh bị đánh: cả đàn thức + lao vào + công x1,2 trong 20 s, làm mới mỗi lần bị đánh). `hoiDan` (tinh anh HỖ TRỢ: mỗi 10 s giao tranh hồi 10% máu tối đa cả đàn, số xanh `+N`; chết nó trước là hết hồi). LỐI THOÁT: tinh anh không đuổi vào quảng trường / vòng sáng trại lửa ở MỌI pha (bản 3b chỉ áp ở đêm sâu), người cách > 25 ô thì bỏ cuộc về tâm đàn, hồi đầy máu. Hằng `TA_*` chỉnh 1 chỗ. Chạy thử node: dựng kỹ năng đủ 33 loài không lỗi, CD đều giảm. CHƯA test: trong game thật, độ khó tinh anh tầm xa (tổng sát thương x2 + CD -25% + công x1,5), đẩy lùi sát vật cản. Loài có kỹ năng KHÔNG vùng đỏ (tự buff) nên chưa có báo lâu hơn / đẩy lùi: Thằn Lằn Gai, Đà Điểu, Sói Tuyết (tầm gần), cùng Cừu Bông, Lạc Đà (hỗ trợ không đánh) |
| 6 | Mở ra 5 vùng còn lại + phần thưởng (KN x8, Tinh Hoa, Trứng Tinh Anh) | Phần MỞ VÙNG đã đẩy 14/12/2026, chờ duyệt (Playwright: đủ 33 loài sinh + ra đòn được, bình minh tan hết). PHẦN THƯỞNG: đã có rớt trang bị (`rot.js`); KN x8, Tinh Hoa, Trứng chưa làm |
| 7 | Rớt trang bị ngẫu nhiên (bảng bậc theo vùng, icon ảnh thật, vào túi trang bị) | XONG 14/12, chờ duyệt (`rot.js`) |
| 8 | Huyết Thực: bộ đếm vòng thời tiết + trời đỏ + mưa máu + thể lực x2 | chưa |
| 9 | Huyết Thực: thú hung hãn + chỉ số x2 + mắt đỏ + vệt sáng đỏ + tinh anh tăng | chưa |
| 10 | Cân chỉ số, boss ban đêm, đom đóm / dơi | chưa |

## 7b. HUYẾT THỰC (sự kiện đặc biệt, thêm 14/12/2026)

**Điều kiện xảy ra (CHỐT: 20 lần = 4 vòng).** Hệ thời tiết hiện có (`game.js`: `TT`, `boc()`) chạy theo "vòng": mỗi vòng bốc đủ 5 loại (Mưa, Sương mù, Bão cát, Bão tuyết, Phun trào), mỗi loại 1 lần. Người dùng chốt **20 lần thời tiết = 4 vòng liên tiếp** (mỗi vòng đủ 5 loại). Thêm bộ đếm `tt.vong` (lưu lại để tải lại trang không mất); hết vòng thứ 4 thì **cảnh báo 60 giây** ("Trăng máu sắp nuốt trọn bầu trời") rồi Huyết Thực bắt đầu, xong thì đếm lại từ 0.
- **Lưu ý thời gian thật:** hiện mỗi lần thời tiết = nghỉ 30 phút + kéo dài 5 phút (`TT_NGHI = 1800`, `TT_KEO = 300`) => 20 lần ~ **11 giờ 40 phút** mới có 1 Huyết Thực (hằng `HT_SO_VONG = 4`, chỉnh 1 chỗ; muốn dễ gặp hơn thì giảm `TT_NGHI`).
- Hiện thời tiết bốc ngẫu nhiên trên máy từng người; để Huyết Thực đồng bộ khi online thì cần bốc theo hạt giống chung hoặc máy chủ (ghi nợ, chưa làm).

**Thời lượng:** 10 phút (gấp đôi thời tiết thường). Trong lúc diễn ra, thời tiết thường tạm dừng. Đêm / ngày vẫn chạy nhưng lớp tối bị lớp đỏ ghi đè.

**Hình ảnh.**
- Trời đỏ: lớp phủ đỏ máu (nhân màu #8a1010, ~35 - 45% mờ) + viền tối đỏ ở mép màn hình, mây đỏ sẫm. Màu đỏ đậm dần trong 5 giây lúc bắt đầu, nhạt dần 5 giây lúc kết thúc.
- Mưa máu: hạt mưa đỏ thẫm rơi chéo, đốm máu loang trên nền rồi mờ đi; dùng lại hệ hạt mưa của thời tiết Mưa (đổi màu + dày hơn).
- Quảng trường: vẫn phủ đỏ + mưa máu cho đủ không khí, nhưng **vẫn là khu an toàn tuyệt đối** (không mất thể lực, không thú).

**Thể lực:** mất **x2** mức bình thường của vùng đang đứng (bảng `TL_MAT`); không cộng thêm với đêm hay thời tiết (thời tiết đã dừng). Vòng sáng trại lửa + quảng trường vẫn hồi như cũ.

**Thú (mọi con ngoài quảng trường, kể cả thú hiền như Cừu, Nai):**
- Chuyển sang HUNG HÃN: không ngủ, thấy người từ xa hơn (tầm phát hiện x1,5), đuổi xa hơn (x1,5), cùng đàn cùng lao vào. **Boss tế đàn CŨNG chịu (CHỐT):** máu, công, thủ x2, tốc chạy x1,2, thưởng KN x2 + rớt vật phẩm boss x2 (nguy hiểm hơn, thưởng cao hơn). Cần cân lại khi test vì boss vốn đã rất trâu.
- Chỉ số **x2**: máu, công, thủ x2. Tốc chạy chỉ x1,2 (x2 thì không thể thoát, quá khó chịu). Tốc đánh giữ nguyên.
- **Mắt đỏ phát sáng**: 2 chấm đỏ sáng (ánh sáng cộng) đặt ở vị trí mắt, tỉ lệ theo khung ảnh từng loài, lật theo hướng nhìn. Mỗi loài 1 dòng toạ độ mắt, đo bằng tool từ ảnh (làm ở bước 9). Loài chưa có toạ độ thì dùng điểm phía đầu làm tạm.
- **Vệt sáng đỏ dài khi chạy**: nhớ ~10 vị trí mắt trong 0,5 giây gần nhất, vẽ dải đỏ thon dần (ánh sáng cộng) khi tốc độ vượt ngưỡng. Nhẹ, không cần ảnh.
- Phần thưởng cũng lớn hơn: **KN x2** và tỉ lệ rớt trứng x2 cho thú thường (nguy hiểm gấp đôi, thưởng gấp đôi).

**Thú tinh anh trong Huyết Thực:** **mọi đàn đều có 1 tinh anh** (thay vì 40%), xuất hiện cả ban ngày, cộng dồn chỉ số (máu x8, công x3, thủ x2,6 so với thú thường): cực kỳ nguy hiểm, dành cho người chơi đã đủ bậc đồ của vùng đó. Thưởng: KN **x16** (x8 x2), tỉ lệ rớt trang bị 10% -> **20%**, phần chia bậc cao 30% -> **50%**. Hết sự kiện thì tinh anh còn sống tan khói như lúc bình minh.

**Kết thúc:** báo "Trăng máu tàn", màu trời trở lại trong 5 giây, thú về chỉ số cũ (con đang đánh dở thêm tối đa 15 giây rồi mới đổi), `tt.vong` về 0.

## 7. Đã chốt
TOÀN BỘ ĐÃ CHỐT (14/12/2026): Huyết Thực 20 lần thời tiết (4 vòng) | boss cũng x2 trong Huyết Thực | Núi Lửa rớt bậc 11 | trang bị 10% (20% lúc Huyết Thực) | cấp trang bị theo cấp loài thú | ngày 24 phút (đêm 9 phút) | tinh anh là bản thủ lĩnh chỉ ban đêm | Trứng Tinh Anh +10% | boss ban đêm +15% công | **mọi thú chỉ ngủ ở đêm sâu (5 phút giữa đêm), chỉ thức khi bị đánh**.
Đề xuất mình tự đặt, chỉnh khi test: đòn đầu lên thú ngủ +30%; thức cả đàn bán kính 12 ô; ngủ lại sau 10 giây.
Bước tiếp theo: bước 1 (đồng hồ ngày đêm + lớp tối + nút tạm "Đổi giờ"), chờ người dùng ra lệnh làm.

## 8. Khung bản đồ mới (14/12/2026, làm cùng bước 1)
- Ảnh `assets/ui/khung-ban-do-ngay-dem.png` (640x323, người dùng vẽ, đã tách nền xanh) thay `khung-ban-do.png` (đã xoá). Mặt trời / mặt trăng: `assets/ui/mat-troi.png`, `mat-trang.png` (160x160).
- Code: `game.js`, hằng `UI_BD` (số đo lỗ từ ảnh), `miniGeo`, `veBanDo`, `veVongGio`. Lỗ tròn lớn = bản đồ; **viền đen nhỏ quanh bản đồ là vòng giờ**: 6 đoạn màu (`GIO_PHA`: ngày vàng, hoàng hôn cam, đêm đầu tím, đêm sâu xanh đậm, đêm muộn xanh nhạt, bình minh hồng), mũi tên đá ở đỉnh = bây giờ, vòng quay ngược kim đồng hồ nên đoạn kế tiếp đi từ bên phải lên đỉnh. Vạch trắng = mốc đổi pha, sao lớn = giờ cao điểm (giữa đêm sâu), sao nhỏ = trưa.
- Lỗ tròn nhỏ: Mặt Trời ban ngày, Mặt Trăng ban đêm (mờ dần lúc hoàng hôn / bình minh). Khung dài bên trái: tên vùng + toạ độ (nền tối mờ phía sau vì lỗ khung trong suốt). Nút +/- thu phóng nằm dưới khung dài.
- `window.GAME.gio()` đã có cho `thu.js` dùng ở bước 3b (`sau` = đêm sâu). Nút tạm "Đổi giờ" (hàng nút thử thứ 3) nhảy tới đầu đoạn kế: XÓA khi duyệt xong.
