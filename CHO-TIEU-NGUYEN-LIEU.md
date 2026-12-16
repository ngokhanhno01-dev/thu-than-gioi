# CHỖ TIÊU NGUYÊN LIỆU: ghi chú (16/12/2026, CHƯA CODE)

Trạng thái: **ghi chú để duyệt**, chưa có dòng code nào. Nguyên liệu đã rơi được từ thú và boss (xem `THIET-KE-ITEM-ROI.md`), việc tiếp theo là cho người chơi tiêu chúng.

Ký hiệu: **[NGƯỜI DÙNG]** = người dùng đã nói / chốt. **[CÓ SẴN]** = đã có trong repo hoặc tài liệu. **[ĐỀ XUẤT]** = Claude đề xuất, chưa duyệt, số liệu là TẠM. **[MỞ]** = câu hỏi chưa chốt.

## 0. Bốn chỗ tiêu (người dùng chốt 16/12/2026)
1. Rèn trang bị, giáp, dụng cụ.
2. Nấu ăn. Sau này có cá: làm chức năng câu cá ở NPC.
3. Chế thuốc.
4. Ấp trứng boss.

NPC đã đặt sẵn trên map quảng trường (`NPCS` trong `game.js`, ảnh `assets/npc/nghe.png`): **Thợ rèn** (-15.0, -20.4), **Thợ may** (-24.0, 20.5), **Đầu bếp** (-17.6, 24.8), **Dược sư** (-15.5, 17.8), **Ngư phủ** (8.8, 13.6), **Người nuôi thú cưng** (14.0, -19.8, đang là chỗ ấp trứng, `aptrung.js`). Theo `PROMPT_VAT_NPC_QUANG_TRUONG.md`, Đầu bếp / Dược sư / Thợ may / Ngư phủ CHƯA có vật riêng (bếp, bàn thuốc, giá may, đồ nghề cá), Thợ rèn và Người nuôi thú cưng đã có.

## 0b. Gia công nguyên liệu (16/12/2026)
- **[NGƯỜI DÙNG]** Thợ may gia công: cỏ sợi -> dây thừng, làm thêm vải và da.
- **[NGƯỜI DÙNG]** Farm gỗ -> nung thành Than -> dùng Than nung quặng. Nung ở LÒ CỦA THỢ RÈN. Thay công thức cũ "2 quặng + 1 Gỗ" ở `CHE-TAO.md`.
- **[NGƯỜI DÙNG]** Lò không có lửa + khói khi để không, chỉ khi đang nung. ĐÃ CODE 16/12/2026: `GAME.loRen(true/false)` trong `game.js`, chưa có gì gọi tới.
- **[NGƯỜI DÙNG chốt 16/12]** 3 Cỏ sợi = 1 Dây thừng; 2 Da thú = 1 Da thuộc; 2 Gỗ = 1 Than; 2 quặng + 1 Than = 1 thỏi. Vải phải tốn nhiều cỏ hơn dây -> **[ĐỀ XUẤT, TẠM]** 8 Cỏ sợi = 1 Vải.
- Icon Vải, Da thuộc, Than: ĐÃ CẮT + khai `balo.js`.
- **[NGƯỜI DÙNG 16/12]** 3 lò ở Thợ rèn, 3 trạm ở Thợ may; làm có thời gian như ấp trứng; trên trạm hiện icon vật trong vòng tròn đếm giờ (lò thì cháy); xong thì tương tác trạm để lấy. Ổ ấp trứng làm giống vậy.
- **ĐÃ CODE 16/12/2026, chờ duyệt trong game** (`chetao.js`): 3 lò (`R2.lo1`) + 3 khung dệt (`R14.det`, tạm dùng ảnh sẵn) đặt trong `game.js` (`TRAM_CHE`). NPC mở màn công thức; mỗi trạm 1 mẻ, thời gian = số cái x giây/cái. Dây 5 s, Vải 10 s, Da thuộc 8 s, Than 5 s, thỏi 8 s (TẠM). Xong thì lại gần trạm bấm "Lấy đồ" (hoặc chạm ô trạm ở đáy màn NPC). Ổ ấp: vòng đếm giờ + nút "Nở" tại ổ. "Gỗ" tính gộp Cành khô + Cành băng (`GOP`). Nút "Nhận nguyên liệu thử" TẠM (`THU_NL`). **Hủy mẻ** [NGƯỜI DÙNG 16/12]: chạm ô trạm đang làm ở đáy màn NPC 2 lần; trả đủ nguyên liệu, mất thời gian đã chờ. Chưa lưu game.
- **SỬA 16/12/2026 (người dùng test điện thoại), chờ duyệt:** mỗi lò / bàn mài / khung dệt / ổ ấp là RIÊNG. Lại gần cái nào có mũi tên chỉ xuống đúng cái đó (`veMuiTenTram` trong `game.js`, nằm trên vòng đếm giờ khi đang làm). Bấm tương tác chỉ mở màn CỦA TRẠM ĐÓ: trống = chọn công thức (Nung / Mài / Làm 1, Tất cả); đang làm = icon + đếm giờ + Hủy (chạm 2 lần, trả đủ nguyên liệu); xong = Lấy đồ (bấm ngoài map cũng lấy thẳng). Đã bỏ 3 ô trạm ở đáy, nút Qua Bàn mài / Qua Lò nung. Ổ ấp: màn riêng từng ổ (ổ bên trái, trứng Balo bên phải; xong thì mở + nở luôn). NPC Thợ rèn / Thợ may / Người nuôi thú cưng chỉ chào như cũ (Thợ rèn / Thợ may sẽ lo CHẾ TẠO đồ, chưa làm).
- **[NGƯỜI DÙNG 16/12]** Kim cương, lục bảo, hắc diệm, dung nham cũng gia công, có bàn mài riêng. ĐÃ CODE, chờ duyệt: 3 bàn mài cột phải Thợ rèn (`map/quang-truong/ban-mai.webp`), 3 lò dời sang cột trái, đe ra trước. Mài (không lửa, có tia lửa nhỏ): 2 Kim cương / 2 Lục bảo / 2 Đá hắc diệm = 1 bản mài (10/10/12 s). Lò: 2 Quặng dung nham + 1 Than = 1 Khối dung nham (12 s). Số TẠM. Icon cắt từ tấm thỏi người dùng gửi (lục bảo cắt với `VIEN=1`). Tên "Khối dung nham" do Claude đặt, chờ người dùng.
- **[ĐỀ XUẤT]** Rèn bậc 7-10 dùng bản đã mài / Khối dung nham thay đá thô (bảng `CHE-TAO.md` mục 2), chốt khi làm màn rèn.
- **[MỞ]** Cỏ rừng / Cỏ đuôi mèo / Cỏ băng có tính là Cỏ sợi không (hiện KHÔNG).
- Chưa làm: màn rèn đồ, nút Dùng trong Balo.

## 1. Việc dùng chung cho cả 4 (làm trước)
- **Khung chế tạo chung** [ĐỀ XUẤT]: mở bằng nút bàn tay / F ở NPC, danh sách công thức, hiện nguyên liệu cần / đang có (đủ xanh, thiếu đỏ), nút Chế. Dùng cho rèn, nấu, thuốc; ấp trứng boss dùng thêm kiểm tra nguyên liệu trong `aptrung.js`.
- **Bảng công thức tập trung một file** [ĐỀ XUẤT] (vd `congthuc.js`), tên nguyên liệu khớp `ICON` của `balo.js`.
- **Dùng vật phẩm** [CÓ SẴN là còn thiếu]: `balo.js` ghi "Sử dụng: CHƯA có công dụng". Thuốc và món ăn cần có nút Dùng trong Balo, nên có thêm ô dùng nhanh khi đang đánh [MỞ].
- **Balo chỉ chứa nguyên liệu và thuốc, trang bị ở túi trang bị riêng** [NGƯỜI DÙNG chốt 13-14/12]. Món ăn, thuốc vào Balo.
- **Tiền tệ**: Vỏ Sò / Amber hiện chưa có chỗ tiêu (`tien.js`). Có thể tính phí chế bằng Vỏ Sò [MỞ].

## 2. Rèn trang bị / giáp / dụng cụ
**[CÓ SẴN]** `CHE-TAO.md` mục 1-3 đã có: bậc 1-11 theo vùng, nguyên liệu chính từng bậc, công thức (M = nguyên liệu chính của bậc, kèm Gỗ / Da thú / Dây thừng), mỗi món bậc 4 trở lên cần 2 vật đặc trưng vùng, Lõi boss x1 chỉ cho vũ khí và giáp, cấp vũ khí = cấp người chơi lúc chế. Nung quặng thành thỏi ở lửa trại (2 quặng + 1 Gỗ = 1 thỏi), xe dây (3 Cỏ sợi = 1 Dây thừng). Mới vào game thì nhặt cành + đá cuội rồi chế Rìu / Cuốc / Liềm bậc 1. Món dựng bằng `TRANGBI.tao(loai, bac, cap, pham)`.

**Chưa có, sẽ chặn việc rèn bậc cao** (đối chiếu `assets/vat-pham/` và `CHE-TAO.md` mục 6):
- Icon **thỏi** (đồng / bạc / vàng) ĐÃ CÓ từ 16/12/2026 (`assets/vat-pham/thoi-*.png`, đã khai `balo.js`). Vẫn chưa có chức năng nung thỏi. Game KHÔNG có sắt (người dùng nhắc 16/12/2026): bậc 5 giáp / mũ cũng dùng Bạc.
- Bậc 11 (Hư không) chưa có nguyên liệu chế, chỉ rơi từ Núi Lửa (`THIET_KE_NGAY_DEM.md` mục 4).

**[NGƯỜI DÙNG 16/12/2026]** Trưởng làng sẽ tặng 1 bộ khởi đầu (làm sau), nên KHÔNG tặng riêng Liềm lúc vào game. Hiện nhặt tay bắt buộc mặc Liềm (`CHE-TAO.md` mục 0b); lúc test cần tự thêm công cụ bằng `TRANGBI.themCongCu(loai, bac, cap, pham)`.

**[MỞ]**
- Ai làm món nào: Thợ rèn làm hết, hay Thợ rèn = vũ khí / khiên / dụng cụ, Thợ may = giáp / mũ / choàng (chất liệu da, lông, lá)?
- Nung thỏi ở lửa trại ngoài map hay ở lò Thợ rèn?
- Phẩm của món chế ra (hiện đồ rơi bốc phẩm ngẫu nhiên): chế ra phẩm cố định hay ngẫu nhiên, có cách nâng phẩm bằng Lõi boss không?
- Bậc 1-3 (Gỗ / Đá / Xương, Lá / Da / Xương) không cần thỏi, có thể làm trước.

## 3. Nấu ăn
**[CÓ SẴN]** `CHE-TAO.md` mục 4: Thịt (rơi từ Cừu, Nai, 4 loài Rừng Rậm, Lạc Đà) "chưa có công dụng, để dành cho phần nấu ăn", game chưa có hệ đói. NPC Đầu bếp đã đặt, chưa có vật riêng.

**[NGƯỜI DÙNG]** Sau này thêm cá, làm chức năng câu cá ở NPC (Ngư phủ). Cá sẽ là nguyên liệu nấu thêm.

**[ĐỀ XUẤT]**
- ĐÃ CÓ hệ Đói + Khát (người dùng chốt 16/12/2026, code `doikhat.js`): Cạn 40 / 25 phút, ăn quả + thịt sống ở Balo, uống ở sông / ao / giếng. Món nấu chín làm sau. Món ăn = buff tạm có thời gian. Ví dụ: thịt Sói tăng tốc đánh, thịt Lạc Đà tăng tốc chạy / thể lực, thịt Nai hồi máu (đã nêu trong lúc thảo luận, chưa duyệt).
- Món cần Thịt + 1 thứ nhặt tay (quả, nấm, hoa) cho vị, chế ở Đầu bếp.
- Câu cá để sau, công thức nấu viết sao cho thêm Cá sau không phải đập đi làm lại.

**[MỞ]** Thời lượng buff, có ăn sống được không (hồi ít), cộng dồn nhiều món hay mỗi lúc một món.

## 4. Chế thuốc
**[CÓ SẴN]** NPC Dược sư đã đặt, chưa có vật riêng. Nguyên liệu thảo mộc nhặt tay đã có icon trong `assets/vat-pham/`: quả (đỏ, tím, mọng, lê gai, tuyết), nấm (đỏ, lớn, nâu, tím, rừng, độc), hoa (đỏ, đầm lầy, sa mạc, oải hương, sen), lan rừng, lá. Từ thú: Gel slime, Túi độc, Mảnh băng, Tim lửa.

**[ĐỀ XUẤT]** (cần kiểm tra trạng thái nào đang áp lên được người chơi trước khi chốt)
- Thuốc hồi máu (theo % máu tối đa), hồi thể lực.
- Thuốc giải trạng thái xấu (độc, bỏng, lạnh...) và chống chịu vùng (Núi Lửa nóng, Núi Tuyết lạnh).
- Nguyên liệu: thảo mộc nhặt tay làm gốc, nguyên liệu thú làm phần "mạnh" (Túi độc cho giải độc, Mảnh băng cho chống nóng, Tim lửa cho chống lạnh...).
- Thuốc vào Balo, dùng bằng ô dùng nhanh, có hồi chiêu để không uống liên tục.

**[MỞ]** Thuốc có phân bậc theo vùng (nhỏ / vừa / lớn) hay một loại cho mọi vùng.

## 5. Ấp trứng boss
**[CÓ SẴN]** `aptrung.js` (NPC Người nuôi thú cưng): 3 ổ, giờ ấp theo vùng `PHUT` (boss lâu nhất), tinh anh x2. Trứng boss rơi 1% khi giết boss (`rot.js`). `THIET_KE_THU_CUNG.md` mục 2 đã ghi: **trứng boss cần thêm vật phẩm đặc biệt của vùng đó mới ấp được**, và mục "chưa chốt" ghi rõ chưa chốt vật phẩm cho từng vùng. Đồng Cỏ không có boss.

**[ĐỀ XUẤT]** vật phẩm ấp theo vùng (số lượng là TẠM, chỉnh khi test):

| Vùng | Lõi boss | Nguyên liệu vùng |
|---|---|---|
| Rừng Rậm | Lõi Rừng | Nanh vuốt |
| Đầm Lầy | Lõi Đầm | Túi độc |
| Sa Mạc | Lõi Sa Mạc | Vảy cứng |
| Núi Tuyết | Lõi Tuyết | Mảnh băng |
| Núi Lửa | Lõi Lửa | Tim lửa |

- Đặt trứng vào ổ thì trừ nguyên liệu, thiếu thì báo thiếu gì. Lấy trứng ra giữa chừng (bấm 2 lần) có trả lại nguyên liệu hay không [MỞ].
- Lưu ý: Lõi boss cũng là nguyên liệu rèn vũ khí / giáp bậc 4 trở lên (`CHE-TAO.md`), và mỗi lần giết boss chỉ rơi 1 Lõi. Nếu mỗi trứng cần cả Lõi thì phải cân nhắc để hai nhu cầu không tranh nhau [MỞ].

## 6. Thứ tự làm [ĐỀ XUẤT]
1. Khung chế tạo chung + dùng vật phẩm trong Balo (mục 1).
2. Rèn bậc 1-3 (không cần thỏi), rồi nung thỏi + icon thỏi + mỏ sắt, rồi bậc 4 trở lên.
3. Ấp trứng boss (nhỏ, tận dụng `aptrung.js`).
4. Chế thuốc.
5. Nấu ăn, sau cùng là câu cá.

Mỗi bước: đẩy trước, test sau, cập nhật file này, người dùng duyệt mới sang bước kế.
