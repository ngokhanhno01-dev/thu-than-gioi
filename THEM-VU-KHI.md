# THÊM VŨ KHÍ VÀO GAME (nhánh `the-gioi-mo`) - kế hoạch từng bước, lập 11/12/2026

**ĐỌC NHANH:** chỉ đọc mục "CÁC BƯỚC" của bước đang làm + "BẢNG TRẠNG THÁI" cuối file (`grep -n "^##" THEM-VU-KHI.md`, rồi `sed -n`). Không cần đọc hết.

File này chia việc thêm vũ khí thành các bước nhỏ để người dùng duyệt trong game từng bước một.
Cùng kiểu với `THEM-THU.md`. Quy ước chung xem `CLAUDE.md`, `BAN_GIAO.md` (đọc kỹ mục "CÁCH ĐẨY FILE" và "Sở thích của người dùng"). Nhân vật: `nhanvat.js`.

## 📌 LUẬT LÀM VIỆC (người dùng chốt 11/12/2026)
1. **Mỗi bước một phiên.** Làm đúng MỘT bước, đẩy lên, báo, DỪNG chờ người dùng duyệt trong game rồi mới sang bước kế. Không làm gộp, không tự đổi hướng.
2. **ĐẨY LÊN TRƯỚC, TEST SAU** (git trong bash, 1 commit, token người dùng gửi trong chat, không ghi token vào file/commit). Mỗi lần đẩy cập nhật bảng trạng thái ở cuối file.
3. **Vệt chém + kỹ năng + nội tại: người dùng tự vẽ rồi gửi khi tới bước đó.** Claude KHÔNG tự bịa hình; tới bước thì xin ảnh. Chưa có ảnh thì chỉ làm phần khung (placeholder) và ghi rõ "chờ ảnh".
4. **Mỗi vũ khí khác nhau hoàn toàn** về: vệt chém, phạm vi, sát thương/chỉ số, tốc độ, kỹ năng, nội tại. Không copy một khuôn cho nhiều loại.
5. Tone dịu, không chói (xem `THIET_KE.md`). Không phá FPS điện thoại (mảng cố định, không tạo đối tượng mỗi khung, không `ctx.filter`).
6. **Làm thẳng vào game, KHÔNG làm trang test HTML.** Áp dụng cho mọi bước.

## 🖼️ KHO ẢNH ĐÃ CÓ (người dùng gửi 11/12/2026)
9 tấm, mỗi tấm 1536x1024, nền trắng, **11 bậc** xếp 2 hàng (hàng 1: 6 bậc, hàng 2: 5 bậc). Cùng thứ tự bậc ở cả 9 tấm:

| Bậc | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Chất liệu (người dùng CHỐT 11/12/2026, khớp bộ giáp) | Gỗ | Đá | Xương | Đồng | Bạc | Vàng | Kim cương | Lục bảo | Hắc diệm (obsidian) | Dung nham | Hư không (void) |

Tên file (đã nằm trong `uploads` của phiên đầu, **cần chép vào repo `assets/vu-khi-goc/`** ở bước 0): `khien.png, kiem.png, dao.png, riu.png, bua.png, thuong.png, cung.png, no.png, boomerang.png`.
Ghi chú hình: kiếm / đao / rìu / búa / thương đứng thẳng (đầu vũ khí hướng lên); khiên là mặt khiên nhìn thẳng; cung / nỏ / boomerang nằm dọc (cung: cánh cung dọc, dây ở bên trái). Ảnh đã có sẵn `assets/vu-khi/vu-khi.png` (bản cũ 1536x1024, chưa dùng trong code): hỏi người dùng còn dùng không, không thì bỏ (quy ước "sửa cái mới thì bỏ cái cũ").
Mỗi bậc nên có chỉ số tăng dần theo bậc (xem mục "CHỈ SỐ" cuối file, người dùng sẽ nói khi tới bước).

## 🧍 ĐIỀU CẦN BIẾT VỀ NHÂN VẬT TRƯỚC KHI GẮN (đọc từ `nhanvat.js`, `BAN_GIAO.md`)
- Dáng **Đi (6 khung) + Đánh (24 khung, `atkT` giây cho cả chuỗi)** là hình NGUYÊN cắt từ ảnh mẫu (`assets/nhan-vat/khung.js`, tool `tools/nv_cat_khung.py`), KHÔNG xoay / co bộ phận. Dáng **Đứng, Lăn, Đỡ, Thương, Chết, ngồi thú** ghép 7 mảnh (`bo-phan.js`).
- => Vũ khí **không thể cắm một điểm cố định** như dáng ghép mảnh: dáng cắt nguyên thì bàn tay đổi chỗ mỗi khung. **Phải có bảng điểm neo theo từng khung** (vị trí bàn tay + góc cán). Dáng ghép mảnh dùng `KHOP.tayCamT` có sẵn.
- Hình gốc nhân vật quay mặt sang TRÁI; nhìn phải thì lật ngang. Vũ khí phải lật theo.
- Nhân vật có mặc giáp / mũ / áo choàng (13 bộ): vũ khí vẽ SAU giáp (lên trên tay), trừ khi tay che vũ khí thì thứ tự lớp theo khung (có thể cần cờ "vũ khí nằm sau thân" cho vài khung).
- Nhịp đánh riêng cho từng vũ khí đã có chỗ sẵn: `inp.atkT` (game.js `ATK_T`, dòng ~1751 và ~3036). Tay không giữ `danhGiay = 0.6`.

---

# CÁC BƯỚC

## BƯỚC 0 - Chuẩn bị ảnh (chưa đụng game)
- [x] (xong) Chép 9 tấm ảnh gốc vào `assets/vu-khi-goc/`.
- [x] (xong) Viết tool `tools/vk_cat_anh.py`: tách từng bậc ra file riêng (nền trắng -> trong suốt, cắt sát), cùng một cỡ khung chuẩn cho mỗi loại vũ khí để gắn tay không bị lệch cỡ giữa các bậc. Xuất `assets/vu-khi/<loai>-<bac>.png` (99 file) + `vu-khi.js` (bảng kích thước, điểm cầm mặc định của từng loại).
- [x] (xong) Ghép thử 1 tấm xem (9 loại x 11 bậc) gửi người dùng xác nhận **thứ tự cắt** (tên 11 bậc đã chốt) trước khi sang bước 1.
- Duyệt xong mới sang bước 1.

## BƯỚC 1 - Điểm neo gắn vũ khí vào tay (làm chung cho mọi loại, chưa làm riêng loại nào)
- [ ] Mỗi loại vũ khí có **điểm cầm** (pixel trên ảnh vũ khí: chỗ bàn tay nắm) và **hướng cán** (góc). Khai báo trong `vu-khi.js`.
- [ ] Bảng **điểm neo bàn tay theo khung** cho: 6 khung Đi, 24 khung Đánh (hai đòn `atk1`, `atk2`), dáng Đứng và các dáng ghép mảnh (Lăn, Đỡ, Thương, Chết, ngồi thú). Dùng tool đo vị trí bàn tay từ `khung.js` (như `tools/nv_cat_khung.py`) rồi in bảng ra, không đo tay từng khung.
- [ ] Quy ước lớp: vũ khí vẽ trước / sau thân theo khung (cờ trong bảng neo). Lật ngang khi nhìn phải.
- **Làm thẳng vào game, KHÔNG làm trang test HTML** (không tạo `test-vu-khi.html`): người dùng xem và duyệt ngay trong game.
- [ ] Thử với 1 loại mẫu (Kiếm bậc 1) để duyệt điểm neo; duyệt xong mới làm các loại còn lại ở bước riêng.
- Cách trang bị (nút, ô đồ, đổi vũ khí) làm ở bước riêng sau khi neo xong, hỏi người dùng trước.

## CÁC BƯỚC CHO TỪNG LOẠI VŨ KHÍ (mỗi loại = 1 bước = 1 phiên)
Mỗi bước gồm **5 mục**, làm theo thứ tự, người dùng duyệt cả bước mới sang loại sau:
- **(a) Gắn vũ khí vào tay:** áp bảng neo bước 1 cho loại này; 11 bậc đều khớp; kiểm Đi / Đứng / Lăn / Thương / Chết.
- **(b) Tư thế đánh:** khung nhân vật khi đánh (lấy đà, vung / đâm / bắn, hồi), số đòn trong chuỗi (`atk1`, `atk2`...), nhịp `atkT` riêng. Nếu 24 khung Đánh có sẵn không hợp loại này thì xin người dùng ảnh mẫu dáng mới (không tự xoay bộ phận).
- **(c) Vệt chém:** hình vệt riêng của loại. **Chờ người dùng vẽ + gửi**. Vệt gắn vào đầu vũ khí, chạy theo cung vung, mờ dần.
- **(d) Phạm vi + tốc độ ra đòn:** hình vùng trúng (quạt / dải / tròn / tầm xa), tầm, góc, thời gian lấy đà - ra đòn - hở, khả năng đánh liên tục. Phải khác các loại trước.
- **(e) Kỹ năng:** nút Kỹ năng của loại này. **Chờ người dùng vẽ + gửi**, nói luật. Hồi chiêu, tiêu hao, VFX.
- **(f) Nội tại + chỉ số:** người dùng nói khi tới bước (sát thương, tốc độ, nội tại mỗi bậc...).
Nhớ: người dùng đã dặn **mỗi vũ khí có vệt chém / phạm vi / sát thương / tốc độ / kỹ năng / nội tại KHÁC NHAU**.

### BƯỚC 2 - Khiên (0)  ✅ XONG 12/12/2026 (người dùng duyệt). Khiên CHỈ ĐỠ: không có kỹ năng, không làm vệt (c). Còn lại duy nhất: nội tại + chỉ số (khiên CÓ nội tại nhưng người dùng chưa đưa chỉ số nên chưa làm; xem bảng CHỈ SỐ KHIÊN cuối file).
**LUẬT ĐỠ MỚI (người dùng chốt 12/12/2026, thay luật quạt 120° cũ):** giơ khiên là đỡ MỌI HƯỚNG (không cần quay mặt); đỡ 1 đòn xong hồi 5 s, trong lúc hồi KHÔNG giơ được khiên. Mức giảm sát thương + hiệu ứng theo bậc: xem bảng "CHỈ SỐ KHIÊN" ở mục 📊 CHỈ SỐ cuối file. (d) **ĐÃ LÀM 12/12/2026, chờ duyệt trong game** (đỡ mọi hướng, hồi 5 s, icon + vỡ; chi tiết `NHAT-KY-VU-KHI.md`).
**NGƯỜI DÙNG ĐỔI Ý 11/12/2026 (thay mọi ghi chú khiên cũ):**
1. Khiên dùng được với **TẤT CẢ vũ khí**, chỉ là phụ trợ (không còn luật "chỉ Kiếm/Đao/Búa/Rìu").
2. Khiên **bình thường ẨN**; chỉ hiện khi **Đỡ**, và lúc Đỡ **ẨN vũ khí, chỉ hiện khiên**. => không cần neo tay phụ ở dáng Đi / Đánh, không cần người dùng chấm ảnh lưới.
- (a) ĐÃ LÀM, chờ duyệt: `rig.setKhien(bac)` + `veKhien` trong `nhanvat.js`. Tâm mặt khiên đặt ở bàn tay cầm vũ khí (`KHOP.vkCam`), đứng thẳng, vẽ SAU thân, ảnh nhìn thẳng (không bóp méo). Điểm cầm `cam [0.5, 0.5]`, cao 20 hạt (`vu-khi.js`, sửa ở `CAM` trong `tools/vk_cat_anh.py`), mỗi bậc đúng cỡ thật. Chỉnh lệch: `KHOP.khienDx / khienDy`; chỉnh to nhỏ: `dai`. `game.js` tạm `rig.setKhien(1)` để duyệt. Có giáp (tay rời): khiên vẽ sau cùng nên che luôn tay.
- (a') **THÊM 11/12/2026 (người dùng chốt): lúc ĐỨNG cũng hiện khiên** (chỉ dáng Đứng ghép mảnh; Đi / Đánh vẫn ẩn; vũ khí vẫn hiện, khác lúc Đỡ). Neo = chấm vàng người dùng chấm trên ảnh lưới: `KHOP.khienDung = [7, -6.5]` (bàn tay phải, hạt, hình quay trái, lật theo hướng nhìn) trong `nhanvat.js`; tâm mặt khiên đặt ở đó, vẽ TRÊN tay + thân (`KHOP.khienDungTruoc = true`, người dùng chốt 12/12/2026 vì vẽ sau thì bị che hết); muốn vẽ sau thân thì đặt `false`. Hàm `veKhienTai` dùng chung với Đỡ. Chưa test trình duyệt, chờ duyệt.
- (a'') **THÊM 12/12/2026 (người dùng chốt): khiên hiện cả lúc ĐI và lúc ĐÁNH** (kèm vũ khí). Neo = chấm XANH LÁ người dùng chấm trên 2 ảnh lưới (Đi 6 dáng, Đánh 8 dáng), đã đo bằng tool và ghi vào `assets/vu-khi/neo.js`: `VK_NEO.khienDi` (theo chỉ số dáng Đi 0..5) và `VK_NEO.khienDanh` (theo chỉ số dáng 6..13, đủ 8 dáng kể cả 12, 7, 13 không có kiếm). Tâm mặt khiên đặt tại chấm, vẽ TRÊN dáng + giáp (đè lên tay; riêng DI-6 khiên nằm ngay trên bàn tay, khác kiếm vẽ dưới). `veDang` nhận `o.kh`. Chưa test trình duyệt, chờ duyệt.
- (b) Tư thế: dùng nguyên dáng Đỡ có sẵn (`aL -75, aR 75`); nếu khiên nhìn lệch tay thì báo để chỉnh.
- (c) Vệt: BỎ (khiên chỉ đỡ, người dùng chốt 12/12/2026).
- (d) ĐÃ LÀM 12/12/2026: giơ khiên hiện icon `assets/vu-khi/icon-do-khien.png` trên đầu; đòn thú trúng lúc đó = đỡ (mọi hướng), icon vỡ thành mảnh văng ra, hồi 5 s không giơ lại được (nút Đỡ có vòng hồi). Giảm sát thương / phản / choáng theo bậc đã ghi vào `VK_KHIEN` (`neo.js`) nhưng CHƯA áp (chưa có máu người chơi): hiện chặn trọn đòn.
- (e) Kỹ năng: KHÔNG CÓ (người dùng chốt 12/12/2026). (f) nội tại + chỉ số: có nhưng chưa có chỉ số nên CHƯA LÀM; khi có chỉ số thì áp `VK_KHIEN` (`neo.js`) vào code.
- Còn hỏi người dùng: cách trang bị / đổi khiên (nút nào) làm ở bước sau.

### BƯỚC 3 - Kiếm (1)
Phạm vi + nhịp (bảng 🎯, ĐÃ DUYỆT): quạt 120°, tầm 95 px, atkT 0.50 s, chạm 40%.
Cân bằng: tầm vừa, nhanh vừa. (a) cầm một tay (kèm khiên được), (b) chém ngang / chém chéo chuỗi 2-3 đòn, (c) vệt chém cong (chờ ảnh), (d) quạt vừa, (e) kỹ năng (chờ ảnh), (f) nội tại + chỉ số.
**VẼ LẠI VFX KIẾM (người dùng yêu cầu 12/12/2026):** prompt gửi GPT ở `PROMPT_HIEU_UNG_KIEM.md` (1 tấm 5 hàng, số khung giữ nguyên như `KS` trong game.js: vệt 4, Nhất Thiểm 6, Kiếm Khí 3+3, Phong Vũ 6, Thập Tự Trảm 6). Ảnh mới về thì thay `assets/hieu-ung/kiem-*.png`, kích thước khung có thể đổi nên cập nhật `fw/fh` trong `KS`.
**HOÀNH TRÁNG THEO BẬC (người dùng chốt 12/12/2026, áp Kiếm + Đao):** kỹ năng bậc cao nhìn to và rực hơn bậc thấp (hình to dần tới x1,4 ở bậc 11 + vầng sáng cộng màu từ bậc 5). Chỉ là HÌNH, vùng trúng giữ nguyên. Hàm `kVe(..., bs)` + `kBoost()` trong `game.js`.
**Ý TƯỞNG ĐÃ CHỐT 12/12/2026 (người dùng):** Kiếm = tốc đánh nhanh, sát thương trung, chí mạng cao. (c) 1 vệt chém, MÀU ĐỔI THEO BẬC (vẽ trắng bạc, code nhuộm theo 11 bậc; bảng màu đề xuất: Gỗ nâu, Đá xám, Xương kem, Đồng cam đồng, Bạc trắng xanh, Vàng vàng, Kim cương xanh ngọc, Lục bảo lục, Hắc diệm xanh tím, Dung nham cam đỏ, Hư không tím hồng). (e) 4 KỸ NĂNG, mỗi kỹ năng MỘT NÚT RIÊNG kiểu Liên Quân Mobile (vòng cung quanh nút Đánh, vòng tối hồi chiêu như nút Lăn):
1. Nhất Thiểm: lướt chém thẳng một đoạn ngắn, chém mọi thứ trên đường, lúc lướt không bị trúng; hồi ngắn nhất.
2. Kiếm Khí: bắn lưỡi trăng dựng đứng bay xa, xuyên nhiều thú (đòn xa duy nhất của Kiếm).
3. Phong Vũ: xoay 360 độ chém 4-5 nhát quanh người, mỗi nhát tính chí mạng riêng.
4. Thập Tự Trảm (tuyệt chiêu): chém chữ X xuống vùng trước mặt, chắc chắn chí mạng, hồi lâu nhất.
**CÁCH NGẮM (người dùng chốt 12/12/2026): KÉO NÚT để ngắm, kiểu Liên Quân.** Giữ nút kỹ năng + kéo ngón: hướng ngắm = hướng kéo từ tâm nút, hiện vạch báo trước trên sân; thả ngón = tung. Thả mà gần như không kéo (vùng chết nhỏ) = tung theo hướng nhân vật đang quay. Kéo ngược về tâm nút rồi thả = huỷ (không tốn hồi chiêu). Vạch báo theo kỹ năng: Nhất Thiểm = vạch thẳng dài bằng đoạn lướt; Kiếm Khí = dải thẳng mảnh dài bằng tầm bay; Phong Vũ = vòng tròn quanh người (không cần hướng, bấm là tung); Thập Tự Trảm = vòng đánh dấu, độ dài kéo = khoảng cách (giới hạn tầm tối đa). Cần theo dõi pointerId từng nút (như `btnHeld`) để vừa kéo ngắm vừa giữ cần trái; bàn phím: phím tung theo hướng đang quay (kéo chuột thay kéo ngón nếu cần). Làm lúc gắn kỹ năng.
Tấm vẽ GPT (nền xanh lá, trắng bạc, 4-6 khung): vệt chém thường (4 khung ngang) + 4 kỹ năng (lưới 3x2). Ảnh chưa về. Số liệu (sát thương, hồi, tầm) chờ người dùng đưa cùng bảng chỉ số. Bố trí nút: nút Đánh ở (W-98, H-98, r 52), Lăn bên trái, Đỡ phía trên; cung nút kỹ năng nằm góc trên-trái của nút Đánh, có thể phải thu nhỏ Lăn / Đỡ cho vừa (làm lúc gắn).

### BƯỚC 4 - Đao (2)  (ĐÃ LÀM 12/12/2026, CHỜ DUYỆT TRONG GAME; chưa test trình duyệt, xem `NHAT-KY-VU-KHI.md`)
Phạm vi + nhịp (bảng 🎯, ĐÃ DUYỆT): quạt rộng 150°, tầm 90 px, atkT 0.55 s, chạm 45%.
**4 KỸ NĂNG ĐAO (người dùng chốt 12/12/2026, nút kéo ngắm như Kiếm, ảnh 1 tấm 5 hàng: vệt + 4 kỹ năng):** 1 Cuồng Đao (3 nhát nhanh quạt 150°, lao nhẹ) | 2 Liệt Phong (quét nửa vòng 180°, đẩy lùi mạnh) | 3 Nguyệt Đao (vầng trăng bay, trúng con đầu thì NỔ, không xuyên) | 4 Trảm Sơn (tuyệt chiêu: bổ cực lớn xuống điểm ngắm). Đao đi CHUNG với khiên. Kỹ năng hiệu ứng HOÀNH TRÁNG THEO BẬC (xem dưới, áp cho cả Kiếm).
Cầm một tay, lưỡi cong. (a)-(f) như khuôn trên; phải khác Kiếm rõ về vệt (chém kéo / bổ chéo) và nhịp.
**BẢN SẮC ĐÃ CHỐT 12/12/2026 (người dùng):** Kiếm = nhanh, công TRUNG, chí mạng CAO. Đao = nhanh, công CAO, chí mạng TRUNG. Kỹ năng Đao chưa chốt (Claude chỉ đề xuất, chờ người dùng duyệt); không dùng ý "nặng tay / chậm" cho Đao.

### BƯỚC 5 - Rìu (3)  (ĐÃ LÀM 12/12/2026, CHỜ DUYỆT TRONG GAME; chưa test trình duyệt thật, chỉ chạy thử logic bằng Node, xem `NHAT-KY-VU-KHI.md`)
Phạm vi + nhịp (bảng 🎯, ĐÃ DUYỆT): quạt hẹp 80°, tầm 100 px, atkT 0.80 s, chạm 55%.
Nặng hơn Kiếm. (a)-(f) như khuôn trên: nhấn mạnh bổ xuống, ra đòn chậm hơn, sát thương lớn.
**BẢN SẮC (Claude ĐỀ XUẤT 12/12/2026, chờ người dùng duyệt):** Rìu = tốc đánh CHẬM VỪA, công RẤT CAO, chí mạng THẤP, tầm TRUNG. **Rìu KHÔNG CÓ CHOÁNG (người dùng chốt 12/12/2026: choáng là của Búa). Rìu gây VẾT THƯƠNG SÂU CHẢY MÁU (sát thương theo thời gian, cộng dồn).** Ý thiết kế: Rìu = "chẻ / bổ" (nặng, đập xuống, xẻ sâu, mảnh vỡ), khác Kiếm (nhanh, thanh), Đao (chém kéo, quét cung), Thương (đường thẳng). Không quay vòng đứng yên (Phong Vũ), không bổ vùng tròn lớn kiểu Trảm Sơn / Búa.
(c) Vệt chém: 1 vệt cung ngắn, DÀY, hình nêm (to giữa, thon hai đầu), mép sần, kèm mảnh vỡ / bụi; 4 khung ngang, vẽ trắng bạc, code nhuộm theo 11 bậc (như Kiếm / Đao / Thương), xoay theo hướng đánh.
(e) 4 KỸ NĂNG, nút kéo ngắm như Kiếm / Đao / Thương. Số liệu dưới đây là ĐỀ XUẤT TẠM, chờ người dùng đưa chỉ số thật:
1. Phách Lạc: bổ dọc một nhát cực nặng, dải 150 x 70 trước mặt, nứt đất thẳng chạy theo hướng ngắm, gây chảy máu 3 s (4 sát thương/s); hồi 4 s, 28 sát thương. Ngắm = vạch thẳng.
2. Toàn Phong Phủ: vừa xoay vừa lướt tới 160 px theo hướng ngắm, vòng 3 lưỡi rìu quét r 70 quanh người, 4 nhát (khác Phong Vũ: di chuyển), mỗi nhát cộng dồn 1 tầng chảy máu (tối đa 4 tầng, 2 s, 2 sát thương/s mỗi tầng); hồi 7 s, 10 sát thương x4. Ngắm = vạch thẳng.
3. Phi Phủ: ném rìu xoay bay thẳng 300 px, trúng con đầu thì CẮM xuống, bắn mảnh vỡ hình quạt 90° phía trước, mảnh nào trúng cũng gây chảy máu 3 s (3 sát thương/s) (khác Nguyệt Đao nổ tròn, khác Phi Thương xuyên); hồi 9 s, 25 sát thương + 15 mảnh vỡ. Ngắm = vạch thẳng.
4. Thiên Phủ (tuyệt chiêu): rìu ánh sáng khổng lồ giáng xuống điểm ngắm, vùng tròn r 80, đất nứt tỏa tia, gây VẾT THƯƠNG SÂU: chảy máu 6 s (8 sát thương/s); hồi 20 s, 70 sát thương. Ngắm = vòng đánh dấu, độ dài kéo = khoảng cách (tầm tối đa 240 px).
Hình chảy máu (giọt máu đỏ nhỏ rơi trên con thú trúng) vẽ bằng code, không cần ảnh; đòn thường của Rìu cũng có xác suất gây chảy máu (số liệu chờ người dùng). Hiệu ứng HOÀNH TRÁNG THEO BẬC áp như Kiếm / Đao / Thương (`kBoost`). Ảnh: nhờ GPT vẽ theo `PROMPT_HIEU_UNG_RIU.md` (1 tấm 5 hàng: vệt 4 khung, Phách Lạc 6, Toàn Phong Phủ 6, Phi Phủ 3 bay + 3 cắm nổ, Thiên Phủ 6). Ảnh ĐÃ VỀ 12/12/2026: lưu `assets/vu-khi-goc/riu-hieu-ung-goc.png`, CHƯA cắt / CHƯA gắn code.
**SỬA GẮN TAY 12/12/2026 (lần 4, chờ duyệt):** rìu nắm CUỐI cán (`cam [0.49, 0.85]`) và dùng góc cán của Kiếm / Đao, soi gương ảnh (`VK_GUONG`) để lưỡi chúc xuống đất; bỏ `VK_LAT`. Chi tiết `NHAT-KY-VU-KHI.md`.
**TƯ THẾ (đề xuất, chờ duyệt):** rìu cầm MỘT TAY, đi chung với khiên, dùng lại dáng Đi / Đánh có sẵn, góc cán riêng trong `VK_GOC_LOAI` (`neo.js`) như Thương.

### BƯỚC 6 - Búa (4)  (ĐÃ LÀM 12/12/2026, CHỜ DUYỆT TRONG GAME; đã chạy thử Playwright: đòn thường + 4 kỹ năng trúng / choáng đúng, 0 lỗi console; chưa test điện thoại thật, xem `NHAT-KY-VU-KHI.md`)
Phạm vi + nhịp (bảng 🎯, ĐÃ DUYỆT): vòng tròn đập tâm cách người 60 px, bán kính 55 px, atkT 1.10 s, chạm 60%.
Nặng nhất cận chiến, đòn đập vùng tròn / choáng. (a)-(f) như khuôn trên, liên hệ hệ thống vùng đập và rung đất sẵn có ở `thu.js` khi cần.
**ĐỀ XUẤT 12/12/2026 (Claude, CHỜ NGƯỜI DÙNG DUYỆT):** Búa = tốc đánh CHẬM NHẤT cận chiến, công CAO NHẤT, chí mạng THẤP, tầm TRUNG, có CHOÁNG (của Búa, Rìu không có). Đập vùng TRÒN, không quét cung / quay vòng / nứt thẳng. (c) vệt: nhát đập từ trên xuống + sóng xung kích tròn lúc chạm, 6 khung, trắng bạc, code nhuộm theo 11 bậc. (e) 4 kỹ năng, nút kéo ngắm, số liệu TẠM chờ chỉ số thật: 1 Chấn Địa (dậm đập tại chỗ, 2 vòng sóng tròn r 100, choáng 1,5 s, hồi 6 s, 25 sát thương, ngắm theo hướng) | 2 Liên Chấn (3 cú đập tiến lên theo hướng ngắm, mỗi cú vòng r 55 cách nhau 70 px, 14 sát thương x3, đẩy lùi, hồi 8 s) | 3 Thiên Cân (nhảy bổ xuống điểm ngắm tối đa 200 px, vùng r 80, 38 sát thương, choáng 2 s, lúc nhảy miễn sát thương, hồi 12 s) | 4 Sơn Băng (tuyệt chiêu: búa ánh sáng khổng lồ giáng xuống điểm ngắm tối đa 220 px, vùng r 110, 80 sát thương, choáng 3 s, hồi 22 s). Ảnh: nhờ GPT vẽ theo `PROMPT_HIEU_UNG_BUA.md` (1 tấm 5 hàng: vệt 6 khung, Chấn Địa 6, Liên Chấn 6, Thiên Cân 6, Sơn Băng 6). **ĐÃ LÀM 12/12/2026 (ảnh GPT đã về, lưu `assets/vu-khi-goc/bua-hieu-ung-goc.png`, tách bằng `tools/bua_cat_hieu_ung.py`): gắn tay (điểm cầm `[0.49, 0.83]`, dài 24 hạt, không soi gương / không lật, góc cán như Kiếm), vòng đập tâm cách người 60 px r 55, nhịp 1,10 s, chạm 60%, vệt đập 6 khung nhuộm theo bậc (khung chạm đất rơi đúng lúc đòn chạm), 4 kỹ năng nút kéo ngắm. Số liệu TẠM (BUA_DAME 18, KB_DEF, KB_CRIT 0,1). Chưa làm: (b) chuỗi đập riêng, (f) nội tại + chỉ số thật, icon nút kỹ năng Búa (đang dùng icon tạm), rung màn hình, hình nhảy lên của Thiên Cân (hiện chỉ trượt tới điểm đáp, miễn sát thương).**

### BƯỚC 7 - Thương (5)  (ĐÃ LÀM 12/12/2026, CHỜ DUYỆT TRONG GAME; chưa test trình duyệt, xem `NHAT-KY-VU-KHI.md`)
Phạm vi + nhịp (bảng 🎯, ĐÃ DUYỆT): dải thẳng dài 160 px rộng 36 px, atkT 0.80 s, chạm 50%.
Tầm xa nhất cận chiến, đòn đâm thẳng dạng dải. (a)-(f) như khuôn trên (vệt đâm, phạm vi dải dài hẹp). Nhân vật có dáng "Thương" tên trùng với trạng thái bị thương: đừng nhầm `hurt` với đòn thương.
**BẢN SẮC ĐÃ CHỐT 12/12/2026 (người dùng):** Thương = tốc đánh TRUNG, sát thương TRUNG, chí mạng TRUNG, tầm TRUNG. Ý thiết kế (Claude đề xuất, chờ người dùng duyệt): Thương = "đường thẳng" (đâm, xuyên, dải), KHÔNG quay vòng / quét cung (Kiếm có Phong Vũ, Đao có Liệt Phong rồi).
(c) Vệt đâm: 1 vệt thẳng mảnh như mũi thương bằng ánh sáng, 4 khung ngang, vẽ trắng bạc, code nhuộm theo 11 bậc (như Kiếm / Đao), xoay theo hướng đánh.
(e) 4 KỸ NĂNG, nút kéo ngắm như Kiếm / Đao; cả 4 đều ngắm theo HƯỚNG (vạch thẳng, không chọn khoảng cách). Số liệu dưới đây là ĐỀ XUẤT TẠM, chờ người dùng đưa chỉ số thật:
1. Liên Thích: 5 mũi đâm liên hoàn thẳng trước mặt (mỗi mũi dải 160 x 36), lao nhẹ tới; hồi 5 s, 12 sát thương x5.
2. Phi Thương: ném thương bay thẳng xa 320 px, xuyên mọi thú, cắm xuống cuối đường rồi nổ xung kích nhỏ r 50; hồi 8 s, 30 sát thương (xuyên) + 20 nổ.
3. Địa Thứ: gai đá trồi lần lượt thành dải thẳng dài 220 rộng 50 theo hướng ngắm, hất choáng 1 s; hồi 10 s, 32 sát thương.
4. Long Xuyên (tuyệt chiêu): lao tới 140 px khoan xoáy hình đầu rồng, dải 260 x 70 xuyên mọi thứ, cuối đường nổ r 70; hồi 18 s, 60 sát thương.
Hiệu ứng HOÀNH TRÁNG THEO BẬC áp như Kiếm / Đao (`kBoost`). Ảnh: nhờ GPT vẽ theo `PROMPT_HIEU_UNG_THUONG.md` (1 tấm 5 hàng: vệt 4 khung, Liên Thích 6, Phi Thương 3 bay + 3 cắm nổ, Địa Thứ 6, Long Xuyên 6). Ảnh ĐÃ VỀ 12/12/2026 (gốc `assets/vu-khi-goc/thuong-hieu-ung-goc.png`, tool `tools/thuong_cat_hieu_ung.py`).
**TƯ THẾ (người dùng chốt 12/12/2026):** thương cầm MỘT TAY, đi chung với khiên, dùng lại dáng Đi / Đánh có sẵn (không vẽ dáng mới). Mũi chĩa ngang ra trước nhờ bảng góc riêng `VK_GOC_LOAI` (`neo.js`). Cung / Nỏ cần dáng riêng, tính sau (nếu làm thì chung 1 bộ ảnh "giơ nhắm bắn").

### BƯỚC 8 - Cung (6)  (ĐÃ LÀM 12/12/2026, CHỜ DUYỆT TRONG GAME; chưa test điện thoại thật, xem `NHAT-KY-VU-KHI.md`)
**NGƯỜI DÙNG CHỐT 12/12/2026:** thiết kế Cung bên dưới ĐÃ DUYỆT ("Ổn"); ảnh hiệu ứng GPT đã về (`assets/vu-khi-goc/cung-hieu-ung-goc.png`, tách bằng `tools/cung_cat_hieu_ung.py`); tư thế đánh CỨ DÙNG dáng đánh hiện tại (nếu không ổn người dùng tính tiếp, chưa xin ảnh dáng giương cung); **Cung và Nỏ là vũ khí HAI TAY: không khiên, không nút Đỡ** (`rig.hai()` trong `nhanvat.js`: đổi sang Cung thì khiên tự cất + nút Đỡ ẩn, đổi lại vũ khí một tay thì khiên hiện lại).
**ĐỀ XUẤT 12/12/2026 (Claude, CHỜ NGƯỜI DÙNG DUYỆT, chưa làm gì trong code):** Cung = tốc đánh NHANH, công THẤP-TRUNG, chí mạng TRUNG-CAO, tầm XA NHẤT, nội tại LÀM CHẬM. Ý thiết kế: Cung = "đạn bay thật" (mũi tên), khác Thương (đường thẳng cận chiến, xuyên) và mọi vũ khí cận chiến.
(c) 1 mũi tên bay (3 khung lặp) + 3 khung chạm, trắng bạc, code nhuộm theo 11 bậc. (e) 4 KỸ NĂNG, nút kéo ngắm, số liệu TẠM:
1. Liên Xạ: bắn 3 mũi cùng lúc quạt hẹp ±12 độ, mỗi mũi trúng 1 con, 8 sát thương mỗi mũi, hồi 5 s, tầm 380. Ngắm = hướng.
2. Lộn Tiễn: lộn ngược lùi 120 px (miễn sát thương) rồi bắn 1 mũi 16 sát thương + LÀM CHẬM 50% trong 2 s, hồi 8 s (kỹ năng cơ động duy nhất). Ngắm = hướng bắn (người lùi ngược lại).
3. Vũ Tiễn: mưa tên rơi xuống điểm ngắm (tối đa 300 px), vòng r 90, 6 đợt trong 1,2 s, 7 sát thương mỗi đợt, hồi 12 s. Ngắm = vòng đánh dấu.
4. Lưu Tinh Tiễn (tuyệt chiêu): mũi tên ánh sáng khổng lồ bay 420 px xuyên mọi thú (40 sát thương), cuối đường nổ r 100 (35 sát thương), chắc chắn chí mạng, hồi 20 s. Ngắm = hướng.
Đòn thường: mũi tên bay 650 px/s, tầm 380, nhịp 0,45 s, thả dây ở 50%, trúng con đầu thì dừng, chặn bởi vật cản (`diemDung`). Cần mũi tên? ĐỀ XUẤT: KHÔNG tiêu hao (người dùng quyết). Ảnh: nhờ GPT vẽ theo `PROMPT_HIEU_UNG_CUNG.md` (1 tấm 5 hàng: mũi tên 3 bay + 3 chạm, Liên Xạ 6, Lộn Tiễn 6, Vũ Tiễn 6, Lưu Tinh Tiễn 6). **Cần thêm: ảnh mẫu dáng nhân vật giương cung (Cung cầm tay phụ, tay chính kéo dây), không xoay bộ phận được.**
Phạm vi + nhịp (bảng 🎯, ĐÃ DUYỆT): tầm 380 px, tên bay 650 px/s, trúng 1 con, atkT 0.45 s, thả dây 50%.
Tầm xa. Không có vệt chém: thay bằng **quỹ đạo mũi tên** (`vfxBay`-kiểu đạn bay thật). (a) cầm cung tay phụ, tay chính kéo dây (tư thế riêng, xin ảnh mẫu), (b) giương - thả, (c) vệt mũi tên + vệt nổ chạm (chờ ảnh), (d) tầm bắn, tốc độ bay, nhịp giương, (e) kỹ năng (chờ ảnh), (f) nội tại + chỉ số. Nhớ: cần mũi tên (hỏi có tiêu hao không).

### BƯỚC 9 - Nỏ (7)
**THIẾT KẾ NGƯỜI DÙNG DUYỆT 12/12/2026 14:33 (kể cả Nỏ Thần bắn loạt), tầm Nỏ = 350. ĐÃ GẮN VÀO GAME 12/12/2026** (ảnh gốc `assets/vu-khi-goc/no-hieu-ung-goc.png`). Người dùng thêm: Nỏ Thần tự xoay hướng vào địch; nỏ cầm cúi xéo theo cánh tay. Nỏ = bắn CHẬM, công CAO, chí mạng TRUNG, hai tay (không khiên / Đỡ); nội tại PHÁ GIÁP (thú trúng tên nhận thêm 20% sát thương trong 3 s). Đòn thường: tên ngắn 1000 px/s, trúng 1 con, 1,30 s, 24 sát thương. **Kỹ năng NGƯỜI DÙNG CHỐT 12/12/2026** (số TẠM): 1 Tên Nổ (nổ r 70, 30 sát thương, hồi 6 s) | 2 Tên Đẩy Lùi (20 sát thương, đẩy lùi 120 px, hồi 8 s) | 3 Tụ Lực Xuyên Giáp (giữ nút tối đa 1,2 s, 30 -> 55 sát thương, xuyên mọi mục tiêu, bỏ qua phòng thủ, tầm 350, hồi 11 s) | 4 Nỏ Thần (bản bắn loạt, thay trụ tự bắn: nỏ khổng lồ sau lưng, bắn 3 đợt, mỗi đợt một quạt 120 độ hàng chục tên, tầm 350; mỗi thú trúng tối đa 1 lần mỗi đợt, 30 sát thương x3, đợt cuối đẩy lùi + nổ; đang bắn thì miễn đẩy lùi; hồi 22 s). Ảnh: `PROMPT_HIEU_UNG_NO.md`.
Phạm vi + nhịp (bảng 🎯, ĐÃ DUYỆT): tầm 350 px (chốt 12/12), bay 1000 px/s, trúng 1 con, atkT 1.30 s, bắn 30%.
Tầm xa, bắn thẳng mạnh, nạp chậm. Khác Cung: nạp đạn, tia bắn thẳng, không giương tay. (a)-(f) như khuôn trên.

### BƯỚC 10 - Boomerang (8)
Phạm vi + nhịp (bảng 🎯, ĐÃ DUYỆT): tầm 300 px, đi 0.45 s + về 0.45 s, rộng 40 px, trúng đi và về, atkT 0.80 s (chưa về chưa ném).
Ném ra và **bay quay lại**: đòn trúng 2 lần (đi và về). (a) cầm một tay, (b) tư thế ném + đón, (c) vệt xoay (chờ ảnh), (d) tầm ném, đường bay cong, thời gian về; chưa đón lại được thì không ném tiếp, (e) kỹ năng (chờ ảnh), (f) nội tại + chỉ số.

---
**THIẾT KẾ (người dùng cho gắn vào game 12/12/2026; số TẠM):** Boomerang = tốc đánh TRUNG, công TRUNG, chí mạng TRUNG, tầm TRUNG-XA 300; cầm một tay (khiên được). Nội tại ĐÀ XOAY: đòn lượt VỀ mạnh hơn 30%. Đòn thường: bay đường cong, đi 0.45 s + về 0.45 s, 10 sát thương mỗi lượt, chưa về chưa ném. Kỹ năng (nút kéo ngắm): 1 Song Nguyệt (2 lưỡi cong hai bên, gặp nhau ở cuối rồi về; 14 mỗi lần trúng; chỗ giao nhau thêm 20; hồi 6 s) | 2 Lốc Xoáy (bay tới điểm ngắm, xoay tại chỗ 1.5 s, r 70, hút thú vào tâm, 6 x 6 sát thương, hồi 10 s) | 3 Liên Hoàn (nảy qua tối đa 5 thú cách nhau <= 150 px rồi về; 22 sát thương; hồi 9 s) | 4 Nhật Nguyệt Luân (tuyệt chiêu: boomerang khổng lồ xoáy 2 vòng quanh người, bán kính mở từ 60 tới 180, mỗi vòng trúng 1 lần 35 sát thương, kết thúc nổ đẩy lùi; hồi 22 s). Ảnh: `PROMPT_HIEU_UNG_BOOMERANG.md`.

## 🎯 PHẠM VI + NHỊP ĐÁNH (người dùng DUYỆT 11/12/2026; chỉ số thật làm sau)
Mốc đo trong code hiện tại: người cao ~55-60 px thế giới; tay không = `danhGiay 0.6` s (nhanvat.js) + quạt `HIT_R 70` px, nửa góc `NGUOI_NUA_GOC` 60° (= quạt 120°) ở thu.js; đòn chạm lúc 40% thời gian đòn (game.js). Lăn đi 250 px.
`atkT` = thời gian 1 đòn (cả chuỗi 24 khung) = hồi đòn. "Chạm" = lúc trừ máu (tỉ lệ trong atkT). Tầm xa: đạn bay thật, có tốc bay.

| Loại | Người dùng chốt | Hình vùng trúng | Tầm | atkT (hồi) | Chạm |
|---|---|---|---|---|---|
| Tay không | (có sẵn) | quạt 120° | 70 px | 0.60 s | 40% |
| Kiếm | gần, nhanh | quạt 120° | 95 px | 0.50 s | 40% |
| Đao | gần, nhanh | quạt RỘNG 150° (chém kéo) | 90 px | 0.55 s | 45% |
| Rìu | gần, trung | quạt HẸP 80° (bổ xuống) | 100 px | 0.80 s | 55% |
| Búa | gần, chậm | vòng tròn đập: tâm cách người 60 px, bán kính 55 px | ~115 px | 1.10 s | 60% |
| Thương | trung, trung | dải thẳng hẹp, rộng 36 px | 160 px | 0.80 s | 50% |
| Cung | xa, nhanh | mũi tên, trúng 1 con | 300 px (người dùng chốt 12/12), bay 650 px/s | 0.45 s | 50% (thả dây) |
| Nỏ | xa, chậm | tên nỏ bay thẳng, trúng 1 con | 350 px (chốt 12/12), bay 1000 px/s | 1.30 s | 30% (nạp sau khi bắn) |
| Boomerang | xa, trung | bay đi rồi về, rộng 40 px, mỗi chiều trúng mỗi con 1 lần | 300 px, đi 0.45 s + về 0.45 s | 0.80 s, nhưng chưa về thì chưa ném lại (thực tế ~1 s) | 40% |
| Khiên | đỡ 1 đòn | che quạt 120° phía trước khi giơ | - | chặn trọn 1 đòn rồi hồi 5 s (trong lúc hồi vẫn giơ được nhưng chỉ giảm sát thương như Đỡ hiện có) | - |

So nhịp (đòn/giây): Cung 2.2 > Kiếm 2.0 > Đao 1.8 > Tay không 1.7 > Rìu = Thương 1.25 > Boomerang ~1 > Búa 0.9 > Nỏ 0.77.
Gợi ý thêm cho khác biệt (chưa chốt): vũ khí nặng (Rìu, Búa) lướt khi đánh chậm hơn (`ATK_MOVE` 0.8 -> 0.5), Nỏ/Cung đứng yên lúc bắn.

## 📊 CHỈ SỐ KHIÊN (người dùng chốt 12/12/2026, chưa làm trong code; đặt vào bảng dữ liệu `vu-khi.js`)
Giảm sát thương của đòn bị đỡ (đỡ 1 đòn rồi hồi 5 s, không giơ được lúc hồi):
| Bậc | 1 Gỗ | 2 Đá | 3 Xương | 4 Đồng | 5 Bạc | 6 Vàng | 7 Kim cương | 8 Lục bảo | 9 Hắc diệm | 10 Dung nham | 11 Hư không |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Giảm | -10% | -20% | -30% | -40% | -50% | -60% | -70% | -80% | -90% | -100% | -100% |
| Kèm | - | - | - | - | - | - | - | - | tăng thủ 30% trong 3 s sau khi đỡ xong | phản 30% sát thương | choáng mục tiêu 2 s |
**ĐÃ CHỐT 12/12/2026:** (1) phản 30% tính trên sát thương GỐC của đòn bị đỡ; (2) choáng = choáng kẻ vừa đánh; (3) đòn tầm xa / đòn vùng đều tính là đỡ được, phản + choáng đánh vào NGƯỜI RA ĐÒN; (4) hồi 5 s giống nhau cả 11 bậc.

## 📊 CHỈ SỐ (ĐÃ LÀM 13/12/2026: công + chí mạng theo đặc tính, xem mục "Chỉ số VŨ KHÍ" trong `THEM-CHI-SO.md`; còn nội tại từng bậc)
Mỗi loại x mỗi bậc cần: sát thương, tốc độ đánh (`atkT`), tầm, kỹ năng (tên, hồi chiêu, hiệu ứng), nội tại. Đặt thành bảng dữ liệu một chỗ (`vu-khi.js`), không rải trong code.

## ❓ CÂU HỎI CHỜ NGƯỜI DÙNG (hỏi dần tới bước cần, không hỏi dồn)
- Bước 0: ~~xác nhận tên 11 bậc~~ (đã chốt 11/12/2026); bỏ `assets/vu-khi/vu-khi.png` cũ?
- Bước 1: cách trang bị / đổi vũ khí (nút nào, ô đồ nào); vũ khí hai tay hay một tay; có cầm khiên cùng không.
- Từng loại: ảnh vệt chém, ảnh kỹ năng, nội tại, chỉ số.

**✅ VŨ KHÍ ĐÃ LÀM XONG, gồm cả 2 bộ sự kiện Giáng Sinh + Tết (người dùng xác nhận 12/12/2026).** Các mục "chưa làm" (nội tại, chỉ số thật, icon nút riêng, dáng đánh riêng) để khi người dùng yêu cầu.

## 📍 BẢNG TRẠNG THÁI
| Bước | Nội dung | Trạng thái |
|---|---|---|
| 0 | Cắt ảnh 9 loại x 11 bậc | **XONG (người dùng xác nhận 12/12/2026).** Ghi chú cũ: **ĐÃ LÀM 11/12/2026, đã xong**: gốc `assets/vu-khi-goc/`, 99 ảnh `assets/vu-khi/<loai>-<01..11>.png` (nền trong, cùng cỡ khung mỗi loại, giữa ngang sát đáy), `assets/vu-khi/vu-khi.js`; chạy lại bằng `python3 tools/vk_cat_anh.py [thư mục xem]` |
| 1 | Điểm neo gắn vũ khí vào tay | **XONG (người dùng xác nhận 12/12/2026).** Ghi chú cũ: **XONG, người dùng duyệt 11/12/2026** (Đứng, Đi, Đánh đã neo; chưa làm: lúc cưỡi thú). Chi tiết (neo, góc, bảng `vu-khi/neo.js`, thứ tự dáng): `NHAT-KY-VU-KHI.md` |
| 2 | Khiên | **XONG (người dùng xác nhận 12/12/2026).** Ghi chú cũ: **XONG, người dùng duyệt 12/12/2026.** Gắn tay (Đứng / Đi / Đánh / Đỡ / cưỡi), đỡ mọi hướng, hồi 5 s, icon khi giơ + vỡ khi đỡ. Khiên chỉ đỡ, KHÔNG kỹ năng. Nội tại + chỉ số: chờ người dùng đưa chỉ số (dữ liệu nháp `VK_KHIEN` trong `neo.js`, chưa áp). Chi tiết: mục BƯỚC 2 + `NHAT-KY-VU-KHI.md`. |
| (tay không) | Vệt đánh tay không | **XONG (người dùng xác nhận 12/12/2026).** Ghi chú cũ: **ĐÃ LÀM 12/12/2026, đã xong** (ảnh người dùng gửi `assets/hieu-ung/vet-tay-khong.png`, 4 khung; chỉ hiện khi không cầm vũ khí). Chi tiết `NHAT-KY-VU-KHI.md`. |
| 3 | Kiếm | **XONG (người dùng xác nhận 12/12/2026).** Ghi chú cũ: **ẢNH VFX THAY MỚI 12/12/2026 (vệt 6 khung, xem `NHAT-KY-VU-KHI.md`).** **(c) vệt chém đổi màu theo bậc + (e) 4 kỹ năng nút kéo ngắm: ĐÃ LÀM 12/12/2026, đã xong** (số liệu kỹ năng là TẠM). **(d) phạm vi + nhịp ĐÃ LÀM 12/12/2026** (quạt 120°, tầm 95 px, nhịp 0,5 s; hồi + tầm 4 kỹ năng đã chốt; đòn không xuyên vật). Bố trí nút theo hình người dùng vẽ. Chưa làm: (b) chuỗi chém 2-3 đòn riêng, (f) nội tại + chỉ số + sát thương / chí mạng thật. Chi tiết `NHAT-KY-VU-KHI.md`. |
| 4 | Đao | **XONG (người dùng xác nhận 12/12/2026).** Ghi chú cũ: **ĐÃ LÀM 12/12/2026, đã xong** (chưa test trình duyệt): gắn tay (điểm cầm `[0.52, 0.8]`, 24 hạt), quạt 150° tầm 90 nhịp 0,55 s chạm 45%, vệt chém riêng nhuộm theo bậc, 4 kỹ năng nút kéo ngắm, dùng chung khiên. Số liệu sát thương / hồi / tầm là TẠM. Chưa làm: (b) chuỗi chém riêng, (f) nội tại + chỉ số thật, icon nút kỹ năng Đao (đang dùng icon tạm của Kiếm). Chi tiết `NHAT-KY-VU-KHI.md`. |
| 5 | Rìu | **XONG (người dùng xác nhận 12/12/2026).** Ghi chú cũ: **ĐÃ LÀM 12/12/2026, đã xong** (chưa test trình duyệt thật): gắn tay (điểm cầm `[0.5, 0.62]`, dài 22 hạt, SỬA 12/12/2026: nắm cuối cán `[0.49, 0.75]` (người dùng chọn 12/12/2026, đã xong), soi gương `VK_GUONG` cho lưỡi chúc xuống, dùng góc cán như Kiếm), quạt 80° tầm 100 nhịp 0,8 s chạm 55%, vệt chém 6 khung nhuộm theo bậc, 4 kỹ năng nút kéo ngắm (Phách Lạc, Toàn Phong Phủ, Phi Phủ, Thiên Phủ), HỆ THỐNG CHẢY MÁU (sát thương theo thời gian, tối đa 4 tầng, giọt máu vẽ bằng code, `thu.js`), dùng chung khiên, KHÔNG choáng. Số liệu sát thương / hồi / tầm / xác suất chảy máu đòn thường là TẠM. Chưa làm: (b) chuỗi chém riêng, (f) nội tại + chỉ số thật, icon nút kỹ năng Rìu (đang dùng icon tạm). Chi tiết `NHAT-KY-VU-KHI.md`. |
| 6 | Búa | **XONG (người dùng xác nhận 12/12/2026).** Ghi chú cũ: **ĐÃ LÀM 12/12/2026, đã xong** (đã chạy thử Playwright, chưa test điện thoại thật): gắn tay (điểm cầm `[0.49, 0.83]`, dài 24 hạt), vòng đập tâm cách 60 px r 55 nhịp 1,1 s chạm 60%, vệt đập nhuộm theo bậc, 4 kỹ năng nút kéo ngắm (Chấn Địa r 100 choáng 1,5 s; Liên Chấn 3 cú tiến 70 px đẩy lùi; Thiên Cân nhảy tới điểm ngắm tối đa 200 px, miễn sát thương, r 80 choáng 2 s; Sơn Băng r 110 choáng 3 s, tầm 220 px), dùng chung khiên. Số liệu sát thương / hồi / tầm là TẠM. Chưa làm: (b) chuỗi đập riêng, (f) nội tại + chỉ số thật, icon nút kỹ năng Búa. Chi tiết `NHAT-KY-VU-KHI.md`. |
| 7 | Thương | **XONG (người dùng xác nhận 12/12/2026).** Ghi chú cũ: **ĐÃ LÀM 12/12/2026, đã xong** (chưa test trình duyệt): cầm một tay (điểm cầm `[0.5, 0.62]`, dài 38 hạt, góc cán riêng `VK_GOC_LOAI`), dải đâm 160 x 36 nhịp 0,8 s chạm 50%, vệt đâm nhuộm theo bậc, 4 kỹ năng nút kéo ngắm (Liên Thích, Phi Thương, Địa Thứ, Long Xuyên), dùng chung khiên. Số liệu sát thương / hồi / tầm là TẠM. Chưa làm: (b) chuỗi đâm riêng, (f) nội tại + chỉ số thật, icon nút kỹ năng Thương (đang dùng icon tạm của Kiếm). Chi tiết `NHAT-KY-VU-KHI.md`. |
| 8 | Cung | **XONG (người dùng xác nhận 12/12/2026).** Ghi chú cũ: **ĐÃ LÀM 12/12/2026, đã xong** (chưa test điện thoại thật): gắn tay (điểm cầm `[0.52, 0.48]`, dài 21 hạt, nghiêng `VK_GOC_LOAI.cung` = -49), dùng dáng đánh hiện tại, đòn thường = mũi tên bay thật (650 px/s, tầm 300 (người dùng chốt), nhịp 0,45 s, thả dây 50%, trúng con đầu thì dừng, chặn bởi vật cản), 4 kỹ năng nút kéo ngắm (Liên Xạ, Lộn Tiễn kèm LÀM CHẬM 50% 2 s, Vũ Tiễn, Lưu Tinh Tiễn), KHÔNG khiên / KHÔNG nút Đỡ. Số liệu sát thương / hồi / tầm là TẠM. Chưa làm: (b) dáng giương cung riêng, (f) nội tại làm chậm + chỉ số thật, icon nút kỹ năng Cung (đang dùng icon tạm của Kiếm), bảng chỉ số. Chi tiết `NHAT-KY-VU-KHI.md`. **Sửa chiều 12/12:** cung nghiêng -49 độ, dài 21, vẽ sau thân và tay; vòng tầm vẽ trên mọi vật, nét rõ hơn (xem `NHAT-KY-VU-KHI.md`). |
| 9 | Nỏ | **XONG (người dùng xác nhận 12/12/2026).** Ghi chú cũ: **ĐÃ LÀM 12/12/2026, đã xong** (chạy thử Playwright, chưa test điện thoại thật): gắn tay (điểm cầm `[0.5, 0.66]`, dài 21 hạt, cúi xéo theo tay `VK_GOC_LOAI.no`), hai tay (không khiên / Đỡ), tên bay 1000 px/s tầm 350 nhịp 1,3 s 24 sát thương, PHÁ GIÁP +20% 3 s, 4 kỹ năng (Tên Nổ, Tên Đẩy Lùi, Tụ Lực giữ tối đa 1,2 s, Nỏ Thần tự xoay về địch). Ảnh cắt bằng `tools/no_cat_hieu_ung.py`. Số liệu là TẠM. Chưa làm: dáng bắn riêng (3 dáng Đánh chưa chấm neo thì nỏ vẫn ẩn như vũ khí khác), icon nút riêng (đang dùng icon tạm), "bỏ qua phòng thủ" (thú chưa có chỉ số thủ). Đang ra đòn thì thú không bị đẩy lùi. |
| 10 | Boomerang | **XONG (người dùng xác nhận 12/12/2026).** Ghi chú cũ: **ĐÃ LÀM 12/12/2026, đã xong**: cầm một tay (khiên được), ném đi 0,45 s + về 0,45 s, chưa về chưa ném, lượt về +30%, vệt sáng kéo dài màu theo bậc (người dùng yêu cầu), 4 kỹ năng nút kéo ngắm (Song Nguyệt, Lốc Xoáy, Liên Hoàn, Nhật Nguyệt Luân). Số liệu là TẠM. Chưa làm: dáng ném / đón riêng, chí mạng + chỉ số thật, icon nút riêng. Chi tiết `NHAT-KY-VU-KHI.md`. |
| SK | Vũ khí sự kiện: Giáng Sinh (bậc 12: Kiếm, Búa, Cung, Khiên) + Tết (bậc 13: Búa, Thương, Cung, Khiên) + hiệu ứng | **XONG (người dùng xác nhận 12/12/2026).** Xem mục SỰ KIỆN. |

## 🎄 SỰ KIỆN (12/12/2026)
- Ảnh gốc `assets/vu-khi-goc/su-kien-noel.png`, `su-kien-tet.png`; cắt bằng `python3 tools/vk_su_kien.py` (điểm cầm, cỡ, đầu dây cung khai trong tool) => `assets/vu-khi/<loai>-12|13.png` + `su-kien.js`.
- Bậc 12 = Giáng Sinh, 13 = Tết. Thử: nút "Vũ khí" đổi loại, nút "Bậc" / "Khiên" chạy tới 12, 13.
- Hiệu ứng `sukien.js` (40 hạt cố định): Noel = bông tuyết, tinh thể băng, hộp quà; Tết = mai vàng, pháo, lì xì, tia pháo. Bám theo vệt / đạn / kỹ năng, nổ khi khiên đỡ, lấp lánh nhẹ quanh người.
- Vệt nhuộm: Noel xanh băng, Tết vàng cam. Chỉ số / độ to kỹ năng tính như bậc 11.
- Cỡ vẽ (đã chỉnh theo người dùng): vũ khí x1,3, khiên x1,15, riêng khiên sự kiện nhỏ lại 20%. Cung giữ vẽ sau thân (người dùng chốt: tay cầm là tay sau).
- Chưa làm: cách nhận đồ sự kiện, chỉ số riêng, icon nút riêng.

## VÒNG TẦM ĐÁNH (người dùng yêu cầu 12/12/2026, áp MỌI vũ khí kể cả tay không)
Vòng tròn nét đứt mờ quanh chân nhân vật, bán kính = tầm đòn thường (`tamDanhVk()` trong `game.js`: tay không 70, Kiếm 95, Đao 90, Rìu 100, Búa 115 = tâm 60 + r 55, Thương 160, Cung 300, Nỏ 350, Boomerang 300), màu theo bậc vũ khí. Nút `Tầm` (hàng nút thử trên cùng, bên trái nút Khiên) bật / tắt; mặc định BẬT. Ẩn khi cưỡi thú / chết. Chờ duyệt: nếu vòng Cung (r 380) quá to thì cho đổi.

## 🛠️ CÔNG CỤ (12/12/2026)
- Người dùng chốt: công cụ tách khỏi vũ khí, 11 bậc như vũ khí.
- Cúp (`cuoc`): ĐÃ GẮN VÀO TAY, chờ duyệt. Gốc `assets/vu-khi-goc/cuoc.png`, cắt bằng `tools/vk_cat_anh.py`. Thử bằng nút Vũ khí + Bậc. Đánh tạm như tay không; CHƯA có khai thác (chưa có mỏ đá / quặng), không có kỹ năng.
- Chưa có ảnh: Liềm, Rìu đốn củi.

## 🛠️ CÔNG CỤ (12/12/2026)
Cuốc (`cuoc`), Liềm (`liem`), Rìu đốn củi (`riu`), 11 bậc như vũ khí. Ảnh đã cắt ở `assets/cong-cu/` (gốc `assets/cong-cu-goc/`, tool `tools/cc_cat_anh.py`). **CHƯA gắn vào game** (người dùng: chưa làm tới).
