# BÀN GIAO (cập nhật 05/12/2026, nhân vật dùng lại ảnh AI)

## Quy ước làm việc
- Làm lại từ đầu trên nhánh `the-gioi-mo`. Chỉ lấy code/luật/chỉ số cũ từ `main` khi thật cần.
- Sửa cái mới thì **bỏ cái cũ**, không giữ file cũ cho rối.
- Nhân vật: **cắt từ ảnh AI của người dùng** (`troc.png` + `troc-chay.jpg` + `troc-lan.png`) bằng `tools/cat_nhan_vat.py` -> `assets/nhan-vat/troc-sheet.png`. Bản vẽ bằng code (`tao_nhan_vat.py`, `troc-pixel*.png`) đã xoá.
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
4. Thêm nhân vật + chức năng (Đánh/Lăn/Đỡ) để test. ← **xong 4a-4b** (05/12/2026): nhân vật pixel làm lại + nút Đánh/Lăn/Đỡ. **4c tóc: 36 kiểu (05/12/2026, xem mục Nhân vật nhiều lớp)**. Còn: mắt/giáp/nón/vũ khí, tương tác NPC, nút Kỹ năng.

## Trạng thái bước 1-2 (làm lại lần 2, 05/12/2026)
- `index.html`, `style.css`, `game.js`: bản xem map. Kéo 1 ngón để đi, 2 ngón hoặc cuộn chuột để zoom (0,5–1,5), WASD/mũi tên để đi. **Vào game mặc định zoom 0,5** (góc nhìn người dùng đã chọn 05/12/2026, giữ nguyên).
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

## Nhân vật trọc + Đánh/Lăn/Đỡ (bước 4)
- **Sprite:** `python3 tools/cat_nhan_vat.py` -> `assets/nhan-vat/troc-sheet.png` (ô 176x144, quay mặt PHẢI, trái = lật gương; neo hông x=88, đáy chân y=136). Tool tách nền hồng, khử viền, dịu màu.
- **Hàng:** 0 idle (1 khung, thở bằng code), 1 run (6), 2 atk1 (4), 3 atk2 (4), 4 guard (3), 5 hurt (4), 6 death (5), 7 roll (6). Khai báo ở `ANIM` trong `game.js`, `PL_SC = 0.74` (cao ~83 px thế giới; người dùng muốn nhân vật **nhỏ hơn NPC**, NPC cao ~120-130).
- **Chạy:** hàng chạy trong `troc.png` hỏng (chân xoạc), thay bằng `troc-chay.jpg`. Đầu lấy từ khung đứng nên không giật. Thứ tự: khung ảnh 4 (chân gần vươn) -> 1 (chạm đất) -> khung ghép lướt chân -> 2 (chân xa chạm đất) -> 5 (đạp) -> khung ghép lướt chân. Khung 3 trùng 1, khung 6 tô sai màu chân nên bỏ. 2 khung lướt chân do tool ghép (1 chân trụ + 1 chân co + quần vẽ lại); nếu người dùng gửi khung vẽ thật thì thay.
- **Thở:** dưới bụng (`PL_BELLY`) đứng im, trên bụng co giãn như NPC.
- **Khung lăn** (`troc-lan.png`, người dùng ưng): thứ tự khung ảnh 1 -> 2 -> 4 -> 3 -> 5 -> 6; lăn lùi chạy ngược.
- **Đánh:** 2 đòn nối (atk1 -> atk2 nếu bấm lại trong 0,3s sau đòn 1), mỗi đòn ~0,31s, lao tới theo hướng cần (hoặc hướng đang quay). Bấm lúc đang đánh/lăn thì lệnh được nhớ 0,4s.
- **Lăn:** 0,34s, ~250 px (~2,5 thân người), nhanh rồi chậm dần, miễn sát thương 0,2s giữa lúc lăn (`pl.invuln`, nhân vật mờ nhẹ), hồi 1,5s (vòng tối trên nút), lăn theo hướng cần, không đẩy cần thì **lăn lùi** (giữ mặt, quay ngược). Bấm sớm khi sắp hết hồi (<=0,4s) thì được nhớ lệnh. Lăn cắt được đòn đánh/đỡ.
- **Đỡ:** giữ nút, đi chậm còn 45% (`GUARD_SLOW`). Chưa có sát thương nên chưa có hiệu ứng chặn thật.
- **Va chạm:** như trước (bục trung tâm, tường trừ 4 cửa, vật lớn + NPC). `tryMove` đi từng đoạn 10 px nên lăn nhanh không xuyên tường.
- **Chưa có:** trang bị (xem dưới), tương tác với NPC, nút Kỹ năng, kẻ địch (nên chưa có hit-box/sát thương thật; khung ra đòn là khung 4 của atk1, khung 3 của atk2).

## Nhân vật nhiều LỚP: thân + đầu + tóc (làm 05/12/2026, để người chơi tự chọn lúc tạo nhân vật)
- Game vẽ 3 lớp cùng lưới ô 176x160 (neo chân y=152): `assets/nhan-vat/than.png` (thân KHÔNG đầu) -> `dau-<id>.png` (chỉ đầu) -> `toc-<id>.png` (chỉ tóc). Cả 3 dùng chung nhịp thở và vị trí nên không lệch nhau. Không còn ảnh ghép sẵn đầu+thân.
- `python3 tools/cat_dau.py`: cắt thân không đầu từ `troc-sheet.png`, tạo mỗi đầu 1 sheet từ `assets/dau.png`. Danh sách `HEADS` trong tool: nâu, xám, xanh dương, xanh lá. **Mọi đầu được đưa về cùng cỡ `HEAD_W x HEAD_H` = 142x162** (đầu gốc rộng hẹp 142-157 px) nên 1 lớp tóc vừa mọi đầu. Cỡ đầu `HEAD_SC = .37`. Ra thêm `dau-neo.json` (vị trí tai/cỡ đầu từng khung) để căn tóc.
- Đầu cắt theo HÌNH (thành phần liên thông, `head_cells`), không theo lưới đều. Tai ở vị trí cố định `EAR_FRAC`.
- **Tóc (làm lại 05/12/2026 từ `assets/toc.png` mới, 4 hàng x 9 = 36 kiểu, id `01`..`36` theo thứ tự trong ảnh).** `python3 tools/cat_toc.py` (chạy SAU cat_dau.py) ra `toc-<id>.png`. Mỗi dòng `STYLES`: tâm tai vẽ sẵn trong tóc, hệ số cỡ so với đầu (~1,22), độ lệch tinh chỉnh (px ảnh đầu). Tai vẽ sẵn trong tóc được xoá (tóc hồng/vàng nhạt dùng hình bầu dục: `PINK_HAIR`, `TIGHT`). Viền hồng tím được khử, tóc tím vẫn giữ màu. "Trọc" = không vẽ lớp tóc.
- Thay `toc.png` khác bố cục thì phải đo lại cả bảng `STYLES`.
- Trong game (`game.js`): nút **Tóc** (phím T) và nút **Đầu** (phím Y) đổi thử, nhớ bằng localStorage (`toc`, `dau`). Danh sách `HAIRS` và `HEADS` ở mục nhân vật. `pl.img` = thân, `pl.head`, `pl.hair`. Thêm đầu mới = thêm 1 dòng `HEADS` trong tool + 1 dòng `HEADS` trong game, vẽ đầu theo đúng khung như `dau.png` (đầu 3/4 sang phải).
- **Cỡ đầu cố định mọi động tác** (`HEAD_K`, 05/12/2026): trước đây đo theo từng khung nên đánh/đỡ bị to đầu. Nắm đấm bị cắt theo đầu cũ được kẻ lại viền.
- **Lăn + Chết đã có đầu + tóc:** 3 khung lăn giữa, khung bật dậy sớm và khung nằm: đầu/tóc XOAY theo `POSES` (cat_toc.py: tâm đầu, góc), thân vẽ trước đầu; phần thân giữ lại khai bằng đa giác `BODY_KEEP` (cat_dau.py). Đổi ảnh lăn/chết thì phải đo lại 2 bảng này. Khung nằm chết (`PRONE`) là NẰM SẤP ÚP MẶT: đầu lật gương, không mắt mũi (`faceless`), tóc phủ kín mặt (`cover_face`).
- **Chưa làm:** Biểu cảm theo hành động (hung lúc đánh, nhăn lúc bị thương) chưa gắn, nhưng `dau.png` có sẵn biểu cảm: chỉ cần thêm sheet đầu theo biểu cảm. Màn tạo nhân vật thật chưa có (hiện chỉ có nút test). Tóc dài hiện vẽ đè trước vai (chưa tách phần sau lưng), tóc không bay theo động tác.

## Thân NỮ (làm 05/12/2026)
- `python3 tools/tao_than_nu.py` đọc `assets/nhan-vat/than.png` (thân nam) -> ghi `than-nu.png` (cùng lưới ô 176x160, cùng neo chân, nên dùng chung đầu/tóc/`dau-neo.json`). **Sửa `than.png` thì phải chạy lại tool này.**
- Mỗi khung: (1) xoá vải quấn tay (vải trắng/xám/vàng + vạch tối giữa các vòng vải -> da làm mượt, rồi khử đốm); (2) thu mảnh: ép ngang từng hàng, vai ~.9, ngực ~.85, eo ~.72, hông ~.82, chân ~.88, cổ giữ chỗ và chân neo ở x=88 nên đầu/tóc không lệch; (3) áo ngực (dải thân hình thang, khía V, chỉ vàng mép trên) màu `VAI`; (4) váy: quần đổi màu, kéo gấu xuống ~5 px, loe 2 bên, chỉ vàng ở cạp và gấu.
- Khung xoay/nằm (`SKIP_SQUEEZE`: hàng 7 cột 1-4, hàng 6 cột 3-4) chỉ đổi màu váy + xoá vải, không ép dáng, không áo ngực (phần thân bị đầu/tóc che gần hết).
- Game: nút **Thân** (phím U) đổi nam/nữ, nhớ bằng localStorage `than`. `BODIES` và `setBody` trong `game.js`, cạnh `HAIRS`/`HEADS`.
- Hạn chế đã biết: thân vẫn là hình cơ bắp của bản nam đã ép lại, tay còn hơi dày và hơi lốm đốm; áo ngực nhiều khung bị cằm/tóc che một phần. Muốn đẹp hơn thì thay bằng ảnh AI vẽ thân nữ rồi cắt như thân nam (xem tools/cat_nhan_vat.py).
- Chưa có: màu áo/váy chọn được (hiện hằng `VAI`, `VANG` trong tool), bộ đầu/tóc riêng cho nữ.

## Bụi chân (05/12/2026)
- `assets/bui-chay.png` (4 khung), mục "Bụi chân" trong `game.js`: `puff()` tạo đám bụi. Chạy: mỗi lần chạm đất (2 lần/vòng chạy); lăn: 3 cụm lúc đạp đất, vệt mỗi 0,07s, 1 cụm lúc bật dậy. Đứng, đỡ hoặc bị vật chặn thì không có bụi. Chỉnh cỡ ở tham số `size` của từng lời gọi.

## Trang bị (để ráp vào nhân vật, bước 4)
`mat.png`, `giap.png`, `non.png`, `vu-khi.png` là bảng ảnh AI cũ, **không khớp** sprite pixel mới. Cách làm tiếp: chưa chốt cách làm với sprite cắt từ ảnh (hỏi người dùng trước).

## Việc dọn còn lại (đợi bước 4)
- `assets/parts/nho/parts.js`, `tools/cat_atlas.py`, `tools/tach_lop.py`, `tools/xu_ly_parts.py` là của hệ ráp nhân vật cũ (game không còn dùng); nên xoá khi chốt hướng trang bị mới. `assets/nhan-vat/goc.png` chỉ còn để tham khảo.
- `assets/nen-dong-co.png`, `assets/vat-dong-co.png` chưa dùng (để dành cho vùng đồng cỏ).
