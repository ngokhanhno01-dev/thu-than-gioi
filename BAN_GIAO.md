# BÀN GIAO (cập nhật 05/12/2026, sau bước 3)

## Quy ước làm việc
- Làm lại từ đầu trên nhánh `the-gioi-mo`. Chỉ lấy code/luật/chỉ số cũ từ `main` khi thật cần.
- Sửa cái mới thì **bỏ cái cũ**, không giữ file cũ cho rối.
- Nhân vật: dùng `assets/nhan-vat/troc.png` (bản trọc) để làm; `goc.png` chỉ để tham khảo.
- Nhân vật **không còn trước/sau**: chỉ còn hướng ngang (lật gương cho trái/phải).
- Nút điều khiển: cần trái; phải gồm **Đánh, Lăn, Đỡ** (+ Kỹ năng theo THIET_KE.md).
- Ảnh trong `assets/` là bảng cần cắt, không dùng nguyên tấm.
- Tone dịu, không chói (xem THIET_KE.md). Màu được hạ khi nạp ảnh, chỉnh ở hằng `MUTE` trong `game.js`.

## Lỗi hay gặp ở nhân vật (phải tránh)
1. Vũ khí không nằm trong tay.
2. Sai tư thế.
3. Bị lem (viền hồng sót, viền răng cưa).
4. Phần nhấp nhô khi thở bị vết cắt.
5. Đứng yên mà nhân vật nhích qua trái/phải.

## Nhịp thở (nhân vật)
Từ bụng xuống chân nằm im; từ bụng lên nhấp nhô nhẹ (co giãn cả phần trên quanh điểm bụng, không cắt sprite).

## Thứ tự làm
1. **Quảng trường trung tâm** ← xong.
2. **Thêm vật vào quảng trường** ← xong, đã làm lại lớn hơn (xem dưới). Tường bao đã sửa lại liền khối (05/12/2026).
3. **Thêm NPC đứng yên** ← xong (05/12/2026), có nhịp thở, chưa có chức năng thật (xem mục NPC).
4. Thêm nhân vật + chức năng (Đánh/Lăn/Đỡ) để test. ← **đang làm**: xong nhân vật TRỌC đi được (đứng + chạy, chưa trang bị, chưa nút Đánh/Lăn/Đỡ).

## Trạng thái bước 1-2 (làm lại lần 2, 05/12/2026)
- `index.html`, `style.css`, `game.js`: bản xem map. Kéo 1 ngón để đi, 2 ngón hoặc cuộn chuột để zoom (0,5–1,5), WASD/mũi tên để đi.
- **Map 104x104 ô (64 px) = 6656 px.** Quảng trường nằm trong **tường bao vuông 76x76 ô** (HALF = 38 ô tính từ tâm), ngoài tường là đồng cỏ.
- **Tường + 4 lối ra:** cổng gỗ ở Bắc/Nam, cửa trống giữa 2 tháp ở Đông/Tây, mỗi cửa rộng ~5 ô (`GATE`). Tháp canh 2 bên mỗi cửa + 4 góc. Ngoài cổng có cờ, đầu sừng, biển chỉ đường. 2 trục đường: đá lát trong tường, đường đất ngoài tường chạy ra mép map.
- **Nền (buildMap):** lõi đá lát ở giữa (`CORE`), 3 sân đá phụ (`YARDS`) ở Đông Bắc / Tây Bắc / Đông Nam, phần còn lại đất, có mảng cỏ lốm đốm, dải đất sát chân tường.
- **Bố cục vật (game.js, mục "Bố cục thế giới"):** toạ độ tính bằng ô so với tâm map. Hàm `put` (có chiếm chỗ) / `putNoBlock` (tường, cổng). 4 khu: chợ (Đông Bắc), lò rèn (Tây Bắc), dân cư có nhà/lều/hang + lửa trại (Tây Nam), công cộng có giếng/giá treo/bảng tin/bia (Đông Nam). Trung tâm có đuốc, cờ, đầu sừng, bục đá. Đuốc dọc 4 đường chính. Còn `scatter()` rải ~500 vật nhỏ (bụi, đá, gốc cây, xương, bình, cỏ khô) cố định theo hạt giống, tránh đường và tránh đè vật khác.
- Khung cắt từng vật ở `R1`/`R2` (px ảnh gốc), nay có thêm nhà, lều, hang, tháp, cổng, tường, lò, rèn, giá treo... Vẽ xếp theo y, bóng mờ dưới chân (tường/cổng không bóng).
- **Tường bao liền khối (sửa 05/12/2026):** không đặt mảnh rời nữa. `buildWalls()` ghép các nhịp tường (từ tâm cột gỗ tới tâm cột kế) thành MỘT dải liên tục. Bắc/Nam: nhìn chính diện, có cờ. Đông/Tây: xoay dải 90° (`rotateRun`), đỉnh tường hướng ra ngoài, bỏ lá cờ (vá bằng mảng đá), vẽ như lớp mặt đất (`z: -1e9`) dưới tháp. Đầu dải tường Đông/Tây nay khuất sau thân tháp cửa (trước đó thò 1,3 ô vào khoảng cửa, lộ ra 1 mẩu tường cạnh tháp; sửa 05/12/2026). Tháp cửa sát mép cổng (`TOWER_OFF = GATE + 1.45`), tường chui dưới chân tháp cửa và tháp góc nên không hở. Cửa Đông/Tây nay để trống giữa 2 tháp (bỏ vòm đá nhìn chính diện vì sai trục đi). Thân tường tỉ lệ `WALL_SC = 0.75`. `objs` sắp theo `z` nếu có, không thì theo `y`.
- Chưa có lớp va chạm 32 px (làm cùng bước nhân vật). Gợi ý: tường nằm ở hàng `±HALF` ô, 4 cửa ở `|x|<=GATE` hoặc `|y|<=GATE`.
- Muốn quảng trường to hơn nữa: tăng `COLS` và `HALF` ở đầu `game.js`, rồi nới toạ độ các khu trong mục bố cục.

## NPC (bước 3, xong 05/12/2026)
- Ảnh `assets/npc-dan-lang.png` (1024x1536), lấy cột trái, mỗi người 1 khung. Khai báo ở mảng `NPCS` trong `game.js` (mục "NPC đứng yên"): tên, vai trò, khung cắt, toạ độ ô (chân), tỉ lệ `sc = 0.36`, vị trí bụng `belly`, pha thở `ph`, màu dấu "!".
- **Đứng đúng chỗ, hợp vật:**
  - Trưởng làng (ô 11.8, 22.6): đứng trước **bảng tin** khu công cộng. Dấu "!" vàng + nhãn "Nhiệm vụ chính".
  - Thợ rèn (-15.0, -20.4): đứng trước **đe + mái lò rèn** khu lò rèn (Tây Bắc).
  - Thương nhân (26.0, -21.3): đứng trước **sạp hàng** khu chợ (Đông Bắc).
  - Ly Ly (13.6, 14.2): đứng cạnh **giếng** khu công cộng. Dấu "!" xanh + nhãn "Nhiệm vụ hằng ngày".
  - Mỗi NPC có chỗ giữ trong `place` nên vật nhỏ rải ngẫu nhiên không đè lên.
- **Nhịp thở (`drawNpc`):** từ bụng xuống chân vẽ nguyên, nằm im; từ bụng lên co giãn ~3% quanh điểm bụng, chu kỳ 3,4 giây, mỗi người lệch pha. Không cắt sprite, không nhích ngang. Đã đo bằng playwright: chân đứng im, thân trên chuyển động.
- Tên/vai trò/dấu "!" vẽ cỡ cố định theo màn hình (`drawNpcTags`), không phình theo zoom.
- Chưa có: va chạm với NPC, bấm vào NPC để nói chuyện/nhận nhiệm vụ (làm cùng bước 4 khi có nhân vật).

## Nhân vật trọc (bước 4a, 05/12/2026)
- Đứng: 4 khung cắt từ `assets/nhan-vat/troc.png` (`PL_IDLE` trong `game.js`, kèm điểm neo x). **Đi: KHÔNG dùng bảng "Chạy (6 frame)" của ảnh gốc** vì cả 6 khung đều là tư thế dang chân, không có bước luân phiên (ra hình sải chân). Chu kỳ đi 8 khung được dựng bằng code (`buildWalk`) từ khung Đứng số 1: tách 2 chân ở khe giữa, mỗi chân đưa tới/lui + nhấc lên lần lượt lệch nửa chu kỳ, thân nhún 2 px. Gốc quay mặt sang phải, quay trái = lật gương (chỉ đổi hướng khi thật sự đi ngang).
- Chống nhích ngang: Đứng neo theo giữa bàn chân, Chạy neo theo giữa thân; chân luôn chạm đất (neo đáy khung). Đã kiểm tra: đứng yên thì x không đổi.
- Điều khiển: cần trái (chạm nửa trái màn hình, cần nổi theo ngón), WASD/mũi tên; 2 ngón hoặc cuộn chuột để zoom. Không còn kéo camera bằng 1 ngón. Camera đuổi theo nhân vật.
- Va chạm tạm: **bục trung tâm** (elip nền ~320x175 px quanh tâm map, đi vòng chứ không đi xuyên); tường bao (trừ 4 cửa), và các vật lớn + NPC (vòng tròn lấy từ `place`, mảng `PLACED` -> `BLOCK`, nhân 0,75). Vật nhỏ rải ngẫu nhiên không chặn. Có thể có vật trang trí nền (vòng đá, bậc đá) chặn quá rộng, thấy thì chỉnh.
- Chưa có: nút Đánh/Lăn/Đỡ, trang bị, tương tác với NPC.

## Trang bị (để ráp vào nhân vật, bước 4)
`toc.png`, `mat.png`, `giap.png`, `non.png`, `vu-khi.png` là các bảng lớp trang bị để ráp lên nhân vật trọc. Chưa dùng ở bước 1-2.

## Việc dọn còn lại (đợi bước 4)
- `assets/parts/nho/parts.js`, `tools/cat_atlas.py`, `tools/tach_lop.py`, `tools/xu_ly_parts.py` là của hệ ráp nhân vật cũ; xem lại khi làm nhân vật rồi giữ hoặc bỏ.
- `assets/bui-chay.png`, `assets/nen-dong-co.png`, `assets/vat-dong-co.png` chưa dùng (để dành cho vùng đồng cỏ).
