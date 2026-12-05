# BÀN GIAO (cập nhật 05/12/2026, sau bước 4)

## Quy ước làm việc
- Làm lại từ đầu trên nhánh `the-gioi-mo`. Chỉ lấy code/luật/chỉ số cũ từ `main` khi thật cần.
- Sửa cái mới thì **bỏ cái cũ**, không giữ file cũ cho rối.
- Nhân vật: **vẽ lại bằng pixel art kiểu Tiny RPG** (05/12/2026), do `tools/tao_nhan_vat.py` sinh ra `assets/nhan-vat/troc-pixel.png`. `troc.png`/`goc.png` (ảnh AI cũ) không còn dùng trong game, chỉ để tham khảo thiết kế.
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
4. Thêm nhân vật + chức năng (Đánh/Lăn/Đỡ) để test. ← **xong 4a-4b** (05/12/2026): nhân vật pixel làm lại + nút Đánh/Lăn/Đỡ. Còn: trang bị (4c), tương tác NPC, nút Kỹ năng.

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

## Nhân vật trọc pixel + Đánh/Lăn/Đỡ (bước 4, làm lại 05/12/2026)
- **Vì sao làm lại:** bản cũ ghép từ ảnh AI nên lem viền, bảng "Chạy" không có bước luân phiên (phải dựng bằng code `buildWalk`). Đã **bỏ hẳn** `buildWalk`, `PL_IDLE`, `WALK_*` khỏi `game.js`.
- **Tỉ lệ theo ảnh mẫu của người dùng (05/12/2026, lần chỉnh 2):** đầu to dạng elip (~60% chiều cao), mặt nhỏ nằm thấp bên phải (1 mắt, 1 nét miệng, tai tối bên trái), thân hẹp, quần đùi xám, cẳng tay quấn băng có sọc, chân ngắn và **thẳng khi đứng** (`ll=2.1`; khi chạy/đánh `ll` dài hơn để bước). Không cắt ảnh mẫu trực tiếp vì ảnh AI mờ, dính viền hồng, không ghép được vào các hoạt ảnh; đã vẽ lại pixel đúng tỉ lệ đó.
- **Sprite:** `python3 tools/tao_nhan_vat.py` vẽ nhân vật bằng code (khung xương + IK, viền, 3 tông sáng/tối) -> `assets/nhan-vat/troc-pixel.png` (384x512, ô 64x64, quay mặt PHẢI, trái = lật gương) và `troc-pixel-xem.png` (ảnh xem trước, không dùng trong game). Muốn sửa dáng/màu/khung: sửa các hàm `idle/run/atk1/atk2/roll/guard/hurt/death` hoặc bảng màu trong tool rồi chạy lại.
- **Hàng trong sheet:** 0 idle (4), 1 run (6), 2 atk1 đấm thẳng (5), 3 atk2 đấm chéo tay sau (5), 4 roll (6), 5 guard (3), 6 hurt (3), 7 death (6). Khai báo ở `ANIM` trong `game.js` ([hàng, số khung, khung/giây, lặp]). Neo trong ô: giữa chân x=32, đáy chân y=57 (`PX`). Đã đo: đứng yên thì chân không nhích; đáy chân luôn y=57.
- **Vẽ pixel sắc:** `imageSmoothingEnabled=false` chỉ khi vẽ nhân vật (`drawPlayer`); sprite đã dịu sẵn nên không qua `keyOut`/`MUTE`. Tỉ lệ `PL_SC = 3.6` (cao ~120 px thế giới), `PL_SPEED = 200`, chạy 14 khung/giây để bước chân khớp tốc độ đi.
- **Điều khiển:** cần trái/WASD đi. Nút phải: **Đánh** (to), **Lăn**, **Đỡ** (giữ). Phím: J/Space đánh, K/Shift lăn, L giữ đỡ. Phím thử: H bị thương, X chết, R hồi (chưa có kẻ địch).
- **Đánh:** 2 đòn nối (atk1 -> atk2 nếu bấm lại trong 0,3s sau đòn 1), mỗi đòn ~0,31s, lao tới theo hướng cần (hoặc hướng đang quay). Bấm lúc đang đánh/lăn thì lệnh được nhớ 0,4s.
- **Lăn:** 0,34s, ~250 px (~2,5 thân người), nhanh rồi chậm dần, miễn sát thương 0,2s giữa lúc lăn (`pl.invuln`, nhân vật mờ nhẹ), hồi 1,5s (vòng tối trên nút), lăn theo hướng cần, không đẩy cần thì **lăn lùi** (giữ mặt, quay ngược). Bấm sớm khi sắp hết hồi (<=0,4s) thì được nhớ lệnh. Lăn cắt được đòn đánh/đỡ.
- **Đỡ:** giữ nút, đi chậm còn 45% (`GUARD_SLOW`). Chưa có sát thương nên chưa có hiệu ứng chặn thật.
- **Va chạm:** như trước (bục trung tâm, tường trừ 4 cửa, vật lớn + NPC). `tryMove` đi từng đoạn 10 px nên lăn nhanh không xuyên tường.
- **Chưa có:** trang bị (xem dưới), tương tác với NPC, nút Kỹ năng, kẻ địch (nên chưa có hit-box/sát thương thật; khung ra đòn là khung 3 của atk1/atk2).

## Trang bị (để ráp vào nhân vật, bước 4)
`toc.png`, `mat.png`, `giap.png`, `non.png`, `vu-khi.png` là bảng ảnh AI cũ, **không khớp** sprite pixel mới. Cách làm tiếp: vẽ trang bị thành lớp trong `tools/tao_nhan_vat.py` (dùng cùng khớp xương: đầu, thân, tay, chân) để mọi hành động tự ăn khớp, thay vì ráp ảnh rời.

## Việc dọn còn lại (đợi bước 4)
- `assets/parts/nho/parts.js`, `tools/cat_atlas.py`, `tools/tach_lop.py`, `tools/xu_ly_parts.py` là của hệ ráp nhân vật cũ (game không còn dùng); nên xoá khi chốt hướng trang bị mới. `assets/nhan-vat/troc.png`, `goc.png` cũng chỉ còn để tham khảo.
- `assets/bui-chay.png`, `assets/nen-dong-co.png`, `assets/vat-dong-co.png` chưa dùng (để dành cho vùng đồng cỏ).
