# THIẾT KẾ MAP (nhánh `the-gioi-mo`) - cập nhật 06/12/2026 (quy hoạch vòng tròn đồng tâm mục 4a; ĐÃ LÀM RỪNG RẬM + 4 TẾ ĐÀN, mục 2e; ĐẦM LẦY + 4 TẾ ĐÀN + VFX, mục 2f)

File riêng về làm map. Thiết kế chung của game ở `THIET_KE.md`, trạng thái công việc ở `VIEC_TIEP.md`.

## 1. Hiện trạng (đã xong, chờ người dùng duyệt)
- **Map 540x540 ô** (`COLS` trong `game.js`, nâng từ 200 ngày 06/12/2026), mỗi ô 64 px => 34.560 x 34.560 px. Các vùng xếp vòng tròn đồng tâm quanh quảng trường (mục 4a). Hiện mới có quảng trường + đồng cỏ; phần ngoài bờ đồng cỏ (r > ~85 ô) tạm là biển, chặn đi.
- **Quảng trường** 76x76 ô trong tường bao (tâm map), 4 cổng Bắc/Nam/Đông/Tây, bục trung tâm có bãi cát + cầu thang Nam (spawn giữa bãi cát), 4 khu (chợ ĐB, lò rèn TB, dân cư TN, công cộng ĐN), 4 NPC đứng yên.
- **Đồng cỏ (vùng 1)** là vòng tròn bao quanh tường, r 54 -> 89 ô từ tâm; bờ nước ngoài ở ~87 ô (uốn 85..89, `shoreR`), nên đi từ tường ra bờ 47-51 ô (người dùng bảo "nâng lên 47", 06/12/2026; trước đó bờ ở 81..87, chỉ 43-49 ô): đường đất uốn lượn từ 4 cổng chạy ra tới bờ, 6 cái ao (`PONDS`, đều nằm trong vòng), rừng nhỏ, bụi, đồng hoa, nấm, cụm đá, cỏ cao quanh ao, vài điểm nhấn dân dã. (Bản cũ 200x200 rộng ~60 ô mỗi phía, có dải rừng viền map: đã bỏ.)
- **Bộ vật đồng cỏ mới (06/12/2026):** ảnh `assets/map/dong-co/vat.png` đã thay bộ cũ (44 vật: 4 cây, 3 bụi, hoa 5 màu + oải hương + hoa huệ, bụi quả, bụi hoa, đá/đá rêu, cỏ, rào, cổng vòm đèn lồng, biển chỉ đường, rơm, giếng, chuồng, 2 xe, thùng, gốc cây có nấm, nấm). Không còn: cây khô, lau sậy, khúc gỗ, cành, xương, tàn tích (đã bỏ khỏi code). Quanh ao giờ là cỏ cao + oải hương + hoa huệ. Điểm nhấn hiếm xa làng là 3 kiểu dân dã: giếng làng, trại xe rơm, cổng vòm + biển chỉ đường.
- **VFX quảng trường (06/12/2026):** lửa + quầng sáng trên đuốc (đường chính + quanh bục) và 4 chậu lửa trên bục, đống lửa (kèm khói), miệng lò rèn (lửa nhỏ) + khói ống khói, khói trên đỉnh lều; hào quang khi nhân vật xuất hiện; bồ câu thỉnh thoảng bay xuống. Chi tiết ở mục 3 bên dưới.
- **Rừng rậm (vùng 2) + 4 tế đàn (06/12/2026, chờ duyệt trong game):** vòng r 89 -> 124, ngăn với đồng cỏ bằng dải sông 5 ô có bến cạn ở 4 con đường. Chi tiết mục 2e.
- Chưa có: thú, vùng 3 trở đi (đầm lầy, sa mạc, núi tuyết, núi lửa), nước nông làm chậm.

## 2. Cách map được dựng (để làm vùng mới không phải đoán)
| Lớp | Cách làm | Chỗ trong code |
|---|---|---|
| Nền | Bảng loại nền ở ĐỈNH lưới (`map`, V = COLS+1). Mỗi ô vẽ pha trộn từ 4 đỉnh nên mép giữa các loại mềm, không bậc thang. Ô dựng khi cần (lazy). | `buildMap`, `buildCells`, `groundTex` |
| Loại nền | `GRASS 0, DIRT 1, STONE 2, WATER 3`. Số lớn "lấn" sang số nhỏ. Thêm loại mới = thêm số + 1 hàng ảnh nền + 1 phần tử trong mảng `texData` lúc nạp. | đầu `game.js` |
| Đường | Trục 4 cổng, ngoài tường uốn bằng `roadOff` (gần cổng thẳng). `roadDist` cho biết cách đường bao xa (để không rải vật đè đường). | `roadOff`, `roadDist` |
| Ao | Danh sách `PONDS` (tâm x, tâm y, bán kính x, y; đơn vị ô so với tâm). Nền nước + bờ đất; mặt nước LỘI ĐƯỢC, đi chậm (`inWater`, đổi 10/12/2026; áp dụng cả ốc đảo + hồ đầm lầy, các chỗ ghi "chặn" cho 3 loại này bên dưới đã cũ). Đặt trong vòng đồng cỏ: tâm cách tâm map ~65-70 ô, cách trục đường >= 17 ô, mép bờ đất còn cách bờ biển >= 1,5 ô. | `PONDS`, `blocked` |
| Bờ đồng cỏ / biển | `R_MEADOW` = 89, `shoreR(tx, ty)` = bán kính bờ (85..89 ô, uốn bằng nhiễu). Ngoài bờ nền là `WATER` (đỉnh xa hơn 100 ô khỏi tâm gán thẳng `WATER` cho nhanh), trong bờ 2,4 ô là dải đất. `blocked` chặn khi `hypot > shoreR - 0.7`. Vùng sau (rừng rậm) sẽ thay biển bằng nền rừng và bỏ chặn này, dải nước ranh giới đặt quanh r 89 (bờ đồng cỏ đã sát 89 nên dải nước sẽ lấn sang vòng rừng). | `R_MEADOW`, `shoreR`, `buildMap`, `blocked` |
| Vật | Khung cắt từng vật trong tấm ảnh (`R1`, `R2`, `R3`), đặt bằng `add(...)`/`drop(...)`, xếp theo y (vật phía nam che vật phía bắc), có thể lật ngang. | mục "Bố cục thế giới", `meadow()` |
| Va chạm | Mỗi vật có "chân" (`FP`: bề ngang, độ sâu, hình elip/chữ nhật/vòm). `blocked(x, y)` kiểm tra tường, bục, chân vật, mặt ao. Đi từng đoạn 10 px nên lăn nhanh không xuyên. | `FP`, `SOL`, `blocked`, `tryMove` |
| Rải vật tự động | Theo mật độ nhiễu (rừng, đồng hoa, cụm đá), cố định theo hạt giống, dùng lưới không gian để vật không đè nhau. Chọn vật có trọng số bằng `wp(list, u)`, mỗi phần tử `[khung, tỉ lệ, bán kính chiếm chỗ, trọng số, không bóng?]`. Chỉ thử vị trí trong ô vuông ±90 quanh tâm (`lim`), `ok()` loại chỗ ngoài bờ (`shoreR - 1.5`); số lần thử nhân `SC` = `lim²/98²` (0,843) để mật độ giữ như bản map 200. | `meadow()` |
| VFX | Ảnh `vfx.png` (nền hồng, 4 hàng x 6 khung). Lửa/khói gắn vào vật qua bảng `EMIT`; hào quang + bồ câu là vật động xếp theo y cùng nhân vật (`dyn` trong `render`). | mục "VFX quảng trường" trong `game.js` |

Quy ước: toạ độ vật tính bằng Ô so với tâm map (x sang phải, y xuống), y = chân vật. Tone dịu, không chói (xem `THIET_KE.md`).

## 2b. Cách xếp thư mục `assets/` (gom 06/12/2026)
```
assets/
  map/
    quang-truong/  nen.png, vat.png, vat-2.png, diem-nhan.png, vfx.png
    dong-co/       nen.png, vat.png, vfx.png (chim sẻ, bướm, thỏ, gió: đã dùng, xem mục 2d)
  npc/             dan-lang.png
  hieu-ung/        bui-chay.png
  nhan-vat/        nhan-vat.png, nhan-vat-cat.json, dau.png (ảnh gốc đầu)
  trang-bi/        trang-bi.png, trang-bi-cat.json, trang-bi-chinh.json
  giap-nam/ giap-nu/ mu/   ảnh gốc cho tools/nv_trang_bi.py (game không tải)
  vu-khi/          vu-khi.png (chưa dùng)
```
Vùng mới = thêm thư mục `assets/map/<ten-vung>/` với `nen.png`, `vat.png`..., rồi nạp bằng `loadImg('map/<ten-vung>/nen.png')` trong `game.js`.

## 2c. VFX quảng trường (06/12/2026, chờ người dùng duyệt trong game)
Ảnh `assets/map/quang-truong/vfx.png` (1536x1024, nền hồng): hàng 1 = lửa (6 khung), hàng 2 = khói (6), hàng 3 = hào quang spawn (6), hàng 4 = bồ câu (6: 0 đứng, 1 cúi mổ/đáp, 2 vỗ cánh giữa, 3 cánh giương cao, 4 cánh hạ, 5 lượn). Khung cắt khai báo ở `FXB` trong `game.js`, neo = giữa đáy khung. Lửa/khói/bồ câu tách nền hồng bằng `keyOut`; hào quang là ÁNH SÁNG nên lấy độ sáng từ kênh xanh lục rồi tô vàng, vẽ chế độ cộng (`lighter`) (hàm `buildFx`).

| Hiệu ứng | Cách làm | Chỗ chỉnh |
|---|---|---|
| Lửa đuốc, đống lửa, miệng lò | Bảng `EMIT`: mỗi vật (khung R1/R2) có danh sách chỗ phát `{k:'fire'\|'smoke', ox, oy, r}`; `ox, oy` = vị trí trên khung vật (0..1 từ góc trên trái), `r` = cỡ so với tỉ lệ vật. Tự lật theo vật lật ngang. Thêm lửa lên vật mới = thêm 1 dòng vào `EMIT` (vật phải được `add(...)`), không sửa chỗ khác. Lửa chạy 6 khung ~8 khung/giây, lệch pha từng cái, kèm quầng sáng cam (cộng) nhấp nháy. | `EMIT`, `addEmitters`, `addFire` |
| 4 chậu lửa trên bục | Đặt theo toạ độ ảnh gốc `diem-nhan.png` (327/1212,292 và 468/1068,572), xếp z để vành chậu phía trước che chân lửa. | trong `.then` (tìm "4 chậu lửa") |
| Khói | 3 cụm lệch pha mỗi chỗ phát, mỗi cụm đi khung 1 -> 6 (đặc -> tan), bốc lên, trôi nhẹ sang phải, to dần, mờ hai đầu. Không giữ trạng thái (tính theo thời gian) nên không tốn bộ nhớ. Có ở: đống lửa, ống khói 2 loại lò, đỉnh lều. Vẽ trên mọi vật (`SMOKE_Z`). | `drawFx`, `EMIT` (`rise`, `life`) |
| Hào quang spawn | `spawnAura(x, y, cỡ)`: 1,8 giây, 6 khung, cộng sáng, mờ dần. Gọi lúc vào game; **sau này người chơi khác vào online thì gọi lại hàm này ở chỗ họ xuất hiện**. Vẽ dưới nhân vật (cùng y). | `spawnAura`, `drawAura`, `AURA_T`, `AURA_S` |
| Bồ câu | Chỉ trong quảng trường, mỗi 18-36 giây (lần đầu 8 giây). Chọn chỗ đáp trong màn hình, không vướng vật cản, không trên bục, cách người chơi >110 px. Bay vào 1,6s (có bóng dưới đất) -> đáp, nhảy 4-5 bước + mổ đất ~4s -> bay đi 1,7s: tổng ~7-8 giây. Người chơi lại gần < 80 px thì bay đi sớm. Lúc bay vẽ trên mọi vật, lúc đứng xếp theo y. Nhìn sang phải mặc định, tự lật. | `updateDove`, `drawDove`, `DOVE_*` |

**Sửa lỗi (06/12/2026, sau khi người dùng xem trong game):** (1) lửa của vật phải vẽ SAU vật chứa nó (z = chân vật + 3), trước đây z nhỏ hơn nên bị thân lò/vòng đá che mất. (2) Đống củi trong vòng đá (`RING_LUA_SC` = 0.24, vị trí 17.5, -21.4) có lửa riêng ở giữa lòng vòng (cao hơn chân củi 19 px, z trên vòng đá), không dùng `EMIT` của `R1.lua`. (3) Lò 1/2: lửa đặt đúng đáy hốc lò (oy 0.77), cỡ 0.23. (4) Đuốc có thêm khói mảnh bốc ra từ ngọn lửa (`EMIT` của `R1.duoc1/2`, dòng `smoke`).
Vật động (nhân vật, hào quang, bồ câu) giờ xếp theo y cùng vật tĩnh bằng danh sách `dyn` trong `render()` (trước đây chỉ có nhân vật). Muốn thêm vật động khác (thú, người chơi khác) thì thêm 1 phần tử `{z, f}` vào `dyn`.
Kiểm thử: mở `index.html?dbg`, `window.__g.startDove()` gọi bồ câu ngay, `window.__g.spawnAura(x, y)` gọi hào quang.
**Chưa test kỹ trong game** (hết quota): vị trí lửa trong miệng lò, cỡ bồ câu (`DOVE_S` 0.25), độ đậm của khói. Chỉnh bằng các số ở trên.

## 2d. VFX đồng cỏ: chim sẻ, bướm, thỏ, gió (06/12/2026, chờ người dùng duyệt trong game)
Ảnh `assets/map/dong-co/vfx.png` (1536x1024, nền hồng): hàng 1 = chim sẻ (0 vỗ cánh thấp, 1 đứng, 2 mổ đất, 3 đứng, 4 cánh giương, 5 cánh giữa), hàng 2 = bướm (6 khung vỗ cánh), hàng 3 = thỏ (0 ngồi, 1 thu người, 2 bật lên, 3 phóng, 4 đáp bới đất, 5 ngồi), hàng 4 = gió xoáy kèm lá (6 khung). Khung cắt khai báo ở `MDB` trong `game.js`, neo = giữa đáy khung, ảnh gốc nhìn sang phải (tự lật). Chim/bướm/thỏ tách nền hồng bằng `keyOut`; gió là trắng trong suốt nên `buildMd` tự tính độ trong từ kênh xanh lục (lá xanh tách riêng).

Chỉ chạy khi người chơi ở NGOÀI tường quảng trường (vào quảng trường thì xoá hết). Số lượng giữ quanh màn hình bằng `MD_N` (bướm 4, chim 3, thỏ 2), sinh ngẫu nhiên trong vùng nhìn thấy (xa người chơi), hiện/tan dần, ra xa màn hình thì tự xoá.

| Loài | Hành vi | Chỗ chỉnh |
|---|---|---|
| Chim sẻ | Đứng, mổ đất, nhảy ngắn 10-18 px (có vỗ cánh khi nhảy), đứng vỗ cánh phành phạch, thỉnh thoảng bay ngắn 100-170 px sang chỗ khác rồi đáp (`glide`). Người chơi lại gần < `BIRD_FLEE` (95 px) hoặc sống quá `life` (9-18 s) thì bay đi (vỗ cánh, lên cao, ra xa người chơi). **Nhịp đập cánh (06/12/2026):** ảnh không có khung cánh HẠ, nên hàm `birdWing` dùng chu kỳ khung [4 giương, 5 giữa, 3 cánh xếp = cánh hạ, 5 giữa] ở `WING_FPS` = 12 khung/giây (bay, bay ngắn, đứng vỗ cánh; nhảy ngắn dùng [4, 5, 3]); thân nâng lên `e.wb` (3,5 px khi bay, 2,5 px khi đứng vỗ) và co dọc `e.sy` 1,04 -> 0,90 lúc cánh hạ (vẽ trong `drawFauna`, neo ở chân). Nếu vẫn chưa ra dáng đập cánh thì cần thêm 2-3 khung chim CÁNH HẠ vào `vfx.png` hàng 1 rồi đo lại `MDB.bird`. | `updateFauna`, `birdWing`, `WING_FPS`, `BIRD_S`, `BIRD_FLEE` |
| Bướm | Bay lượn tự do (đổi hướng mượt, nhấp nhô), tránh quảng trường, quay về nếu ra xa màn hình. Luôn vẽ trên mọi vật, có bóng nhỏ dưới đất. | `updateFauna` (nhánh `fly`), `FLY_S` |
| Thỏ | Ngồi, lâu lâu nhảy 1 bước ngắn (frame 1-2-3-4). Người chơi lại gần < `RAB_FLEE` (150 px) thì chạy từng bước nhảy dài ra xa, ngừng khi xa > 320 px rồi ngồi lại. Chỉ nhảy vào chỗ đi được (`blocked`), không vào quảng trường. | `hopTo`, `updateFauna`, `RAB_S`, `RAB_FLEE` |
| Gió | Mỗi 14-28 giây một đợt: 3 dải gió xoáy kèm lá quét ngang màn hình trong 3,4 giây, mờ hai đầu. Chỉ là hiệu ứng trên màn hình, chưa làm cỏ/cây lay. | `startGust`, `drawGust`, `WIND_S` |

Chim/thỏ đứng dưới đất xếp theo y cùng vật tĩnh (qua `dyn` trong `render()`); đang bay thì vẽ trên mọi vật. Kiểm thử: mở `index.html?dbg`, `window.__g.spawnFauna('bird'|'rab'|'fly')`, `window.__g.startGust()`, `window.__g.fauna` xem danh sách.
**Chưa duyệt trong game**: cỡ từng loài (`*_S`), mật độ (`MD_N`), tốc độ chạy của thỏ, độ đậm của gió. Chưa làm: thú to hơn, sinh vật gần ao (cá, ếch), gió làm lay cỏ.

## 2e. RỪNG RẬM + TẾ ĐÀN (06/12/2026, đã đẩy trước rồi test, chờ người dùng duyệt trong game)
**Tế đàn là gì (người dùng giải thích):** bục để SPAWN BOSS. Mỗi vùng (từ rừng rậm trở ra) có 4 boss = 4 tế đàn. Ảnh `assets/map/<vung>/tedan.png`. Rừng rậm: gốc cây khổng lồ có hang, boss sẽ bước ra từ miệng hang.

**Ảnh dùng:** `assets/map/rung-ram/` `nen.png` (lưới 4x3: hàng 0 cỏ rừng, hàng 1 đất mục có rễ, hàng 2 đá lát rêu + bùn), `vat.png` (32 vật, bảng `R4`), `tedan.png` (1 vật khổng lồ, `R5.tedan`), `vfx.png` (hàng 1 đom đóm, 2 lá rụng, 3 bào tử xanh, 4 bụi mắt đỏ).

| Phần | Cách làm | Chỗ chỉnh trong `game.js` |
|---|---|---|
| Nền | 4 loại mới: `FGRASS 4` cỏ rừng, `FDIRT 5` đất mục, `FMOSS 6` đá lát rêu (sân tế đàn + bến cạn), `FMUD 7` bùn. Màu hạ mạnh hơn đồng cỏ (`MUTE.rung*`). `groundTex` có thêm tham số cột (bùn = hàng 2 cột 2). | `buildMap` (nhánh `dd > sr + RIVER_W`), `groundTex`, `MUTE` |
| Sông ranh giới | Dải nước rộng `RIVER_W` = 5 ô chạy theo bờ đồng cỏ (`shoreR`, 85-89). BẾN CẠN = nền đá rêu ở chỗ 4 con đường cắt qua (đỉnh nền `rd <= 2.6`); va chạm cho qua khi `roadDist <= FORD_HALF` (2,2). Ngoài bến cạn là nước sâu, chặn. CHƯA có nước nông chậm/vòng gợn (mục 3). | `RIVER_W`, `FORD_HALF`, `blocked` |
| Bờ ngoài | Rừng kết thúc ở `shoreR2` (~121 ô, `R_FOREST` 124), ngoài là biển, chặn đi. Khi làm đầm lầy thì đổi thành dải sông + bến cạn như trên. | `shoreR2`, `blocked` |
| 4 tế đàn | `TEDAN` = (±75, ±75) ô so với tâm (r ~106, giữa vòng, không đè đường). Vẽ `R5.tedan` tỉ lệ `TEDAN_SC` 0,48 (~11,5 x 7,7 ô), tây thì lật ngang. Sân tế đàn = nền đá rêu bán kính `ARENA_R` 7,5 ô quanh (tx, ty-1), có vòng đá/nấm/hoa tím + 3 bụi mắt đỏ quanh sân. Mỗi tế đàn có `x, y` (chân), `spawn` (miệng hang: chỗ boss xuất hiện), `arena` (tâm + bán kính px) để code boss dùng sau. **Va chạm (làm lại 06/12/2026 theo khuôn `platBlocked`, thay các chân chặn B1/T/3 mảng cũ vì vẫn còn lọt): MẶT NẠ `altar1Blocked(x, y)`** đổi toạ độ thế giới sang toạ độ ảnh gốc 1536x1024 của `map/rung-ram/tedan.png` (lật theo `tx < 0`) rồi chặn kín (1) elip F thân cây + tán phía sau (chỉ phần iy < `CAVE_Y`), (2) elip G dải rễ/đá phía trước, (3) 2 elip rìa trái/phải (`ALT1_SIDE`); nới viền `ALT1_M` 21 px ảnh. CHỪA hành lang vào hang (ảnh x `CAVE_X0` 703 .. `CAVE_X1` 931, từ iy >= `CAVE_Y` 860): bước vào ~66 px rồi dừng như cũ. Chỉnh: sửa các số `ALT1_*`, `CAVE_*`. Test (06/12/2026, đẩy trước rồi test): vẽ chồng ảnh khớp cả 4 tế đàn (cả bản lật); BFS toàn map bước 16 px: 4 tế đàn tới được `spawn`, cửa hang, sân trước, sau lưng; thân cây, rễ trái/phải, trong hang sâu KHÔNG tới được; 0 ô rò rỉ; Playwright: đi thẳng vào hang dừng ở 67 px, đâm vào rễ dừng sát chân, đi ngang qua thân bị chặn, lăn liên tục (K) vào thân không xuyên, 60 FPS, không lỗi console. Bào tử xanh xoáy ở miệng hang. | `TEDAN`, `jungle()` mục 1, `window.__g.TEDAN` |
| Lối mòn tới tế đàn | Từ 2 con đường gần nhất đi theo vòng cung r 102 -> 106 (gợn ±9 ô) tới mỗi tế đàn (8 lối). Nền đất hẹp (~2,4 ô), vật rải chừa ~2,2-3,2 ô. Vì tế đàn nằm chéo cách đường 75 ô nên có lối này để người chơi tới sân boss. | `trailDist`, `ROAD_ANG`, `axesOf` |
| Vật rải | `jungle()` rải theo vành 90-122 ô: cây to (`TREES`, chặn ở rễ), tầng thấp dương xỉ/lá/hoa (đi xuyên), vật cản (đá, thân gỗ đổ, gốc rỗng, bụi gai), điểm nhấn (nấm, xương, ao nhỏ phủ rêu), bụi mắt đỏ. Độ rậm theo nhiễu `dense`. Chưa dùng ảnh `day` (dây leo treo, khung `R4.day`). | `jungle()`, `R4`, `FP` |
| VFX | Đom đóm bay lượn + lá rụng (chỉ khi người chơi trong rừng, vẽ trên mọi vật); bào tử xanh xoáy ở 4 cửa hang; bụi mắt đỏ lóe mắt mỗi ~7 giây (`EYE_SEQ`). Trong rừng, chim sẻ/thỏ/bướm của đồng cỏ tan dần. Quầng sáng đom đóm + bào tử lấy độ sáng từ kênh xanh lục, vẽ chế độ cộng (như hào quang spawn). | `buildRj`, `updateJungle`, `drawJfx`, `drawFx` (`mote`, `eyes`), `RJ` |
| Va chạm nhanh | `blocked` giờ tra LƯỚI không gian 128 px (`solGrid`, dựng lười lần đầu gọi) thay vì quét hết `SOL` (rừng có ~2.500 chân vật). Nếu sau này thêm `SOL` lúc chạy thì gọi lại `buildSolGrid()`. | `buildSolGrid`, `blocked` |

**Kết quả test (Playwright, `index.html?dbg`, đẩy trước rồi test):** không lỗi console; ~5.700 vật (1.236 cây to, 1.148 cây thấp, 57 vật cản, 20 bụi mắt đỏ rải + bụi quanh sân), `SOL` ~2.500; ~57-60 FPS giữa rừng dày (headless, chỉ để so sánh); BFS bước 96 px từ cổng Đông: toàn bộ ô đi được trong rừng nối liền (6.853/6.853), toàn bộ đồng cỏ nối liền, cả 4 tế đàn tới được (cả sân phía trước lẫn miệng hang); sông chặn ở mọi hướng thử (20°, 50°, 75°, 110°, 200°, 290°), chỉ qua ở bến cạn; bờ ngoài chặn; chân rễ tế đàn chặn, bước vào miệng hang được, chui sâu thì chặn. Đã chụp bến cạn Đông, rừng, sân tế đàn ĐN và sân tế đàn TB.
**Chưa kiểm:** điện thoại thật, chạy lâu vài phút, độ dài đường đi từ đường tới tế đàn (~78 ô quanh vòng cung) so với tốc độ chạy, nền đất mục lặp họa tiết rễ hơi lộ ở mảng lớn, khung `R4.cayCo`/`R4.cay4` chồng nhau 16 px (có thể sót vài pixel lá cây bên cạnh), mật độ cây (chỉnh `TREES` + số lần thử + `okJ`).
**Chưa làm:** boss/thú ở tế đàn (người dùng sẽ đẩy ảnh boss), nước nông chậm ở bến cạn, dây leo `day`, nhịp ngày đêm cho đom đóm.

## 2f. ĐẦM LẦY (vùng 3, r 124 -> 159) + 4 TẾ ĐÀN (06/12/2026, đã đẩy trước rồi test; chờ người dùng duyệt trong game)
Ảnh `assets/map/dam-lay/`: `nen.png` (hàng 0 bùn, hàng 1 nước đục, hàng 2 vũng độc tím/xanh), `vat.png` (bảng `R6`), `tedan.png` (`R7.tedan`: nền tròn có vạc độc, 3 cột tô-tem, xương, nấm khổng lồ), `vfx.png` (bảng `SV`).
| Phần | Cách làm | Chỗ chỉnh trong `game.js` |
|---|---|---|
| Nền, ranh giới | Loại nền `SMUD 8, SWATER 9, SPURP 10, SGREEN 11`; dải sông 5 ô ở bờ rừng (`shoreR2`) có bến cạn ở 4 đường; bờ ngoài `shoreR3` (~156 ô) là biển, chặn. | `buildMap`, `shoreR3`, `blocked` |
| Hồ nước đục + vũng độc | Hồ `swWet` (nhiễu `lakeN` > `LAKE_T`) CHẶN đi; 21 vũng độc `POOLS` (tím/xanh) chặn đi. Bến gỗ `DOCKS` (mặt bến chữ nhật) đi được dù là nước. Vũng + sen + bến là vật dẹt: `FLATZ` đặt z = đỉnh vật để nhân vật không bị che. Nước đục nhìn giống bãi rêu xanh (có sen để người chơi nhận ra là hồ). | `swWet`, `POOLS`, `swBlocked`, `DOCKS`, `onDock`, `FLATZ` |
| 4 tế đàn | `TEDAN2` (±100, ±100) (id 5..8), vẽ `R7.tedan` tỉ lệ `TED2_SC` 0,46 (~10,8 x 7,1 ô), tây lật ngang. Mỗi tế đàn có `x, y, spawn` (bậc thềm trước vạc, ƯỚC LƯỢNG, chưa chỉnh), `arena` (sân bán kính `ARENA2_R` 8,8 ô; LƯU Ý tâm sân `a.y - 3,2 ô` nằm TRÙM lên thân tế đàn, khi làm boss thì đặt vùng đánh nhau ở phía trước), `caul` (mặt vạc). **Va chạm (sửa lỗi đi xuyên tế đàn 06/12/2026): MẶT NẠ `altar2Blocked(x, y)` làm theo cách `platBlocked` của bục quảng trường** (các chân chặn nhỏ `ALT2` cũ đã bỏ): đổi toạ độ thế giới sang toạ độ ảnh gốc 1536x1024 (có lật cho tế đàn tây) rồi chặn (1) elip vành đá + vạc, (2) dải phía sau (elip nền, chỉ phần iy < 509: 3 cột tô-tem, nấm to), (3) 8 elip nhỏ (3 thân nấm, 2 tảng đá, sọ, xương sườn); nới viền `ALT2_M` 22 px ảnh. Phần đất phía trước + bậc thềm đi được. Chỉnh: sửa số trong `ALT2_BACK`, `ALT2_E`. | `swamp()` mục 1, `altar2Blocked`, `ALT2_E`, `TEDAN2` |
| Vật rải | `swamp()` (sau `jungle()`), cùng khuôn: cây to (tối đa 1.100, thực tế ~565), sậy dọc bờ hồ + quanh vũng, tầng thấp (lá, dương xỉ, hoa tím, nấm phát sáng), vật cản (đá, thân gỗ rỗng), nấm nâu, sen nổi trên hồ (220), 10 bến gỗ, vòng đá/nấm quanh sân tế đàn. | `swamp()`, `okS`, `R6` |
| VFX | Bong bóng tím/xanh + khí độc ở vũng và vạc (fx `'swp'` trong `drawFx`); chuồn chuồn bay lượn khi người chơi r > 125 ô (`updateSwamp`, `drawSfx`, tối đa 5 con). | `SV`, `SV_BUB`, `SV_GAS`, `DF_S`, `buildSv` |
**Kết quả test (đẩy trước rồi test):** Node (`tools/kiem_thu_node.js`): không lỗi; BFS bước 32 px: 4 tế đàn tới được (cửa sân + `spawn`), 10/10 bến gỗ nối với đất, 97,6% ô đi được ở vành đầm lầy nối liền. Playwright Chromium headless (`index.html?dbg`): không lỗi console, ~60 FPS; chụp sân tế đàn ĐB, bến cạn Đông vào đầm lầy, đường trong đầm lầy, vũng độc tím, bến gỗ + hồ sen: hiển thị ổn, khí độc bốc lên từ vạc.
**Test mặt nạ tế đàn (06/12/2026, đẩy trước rồi test):** vẽ mặt nạ chồng lên ảnh (bản đông + bản tây lật): khớp; BFS toàn map bước 16 px bằng `blocked()` thật: 4 tế đàn tới được `spawn`, trước bậc thềm, sau lưng; vạc, cột giữa, vành đá trái/phải KHÔNG tới được; 0 ô rò rỉ vào vùng đã chặn; Playwright: đi thẳng vào từ phía trước thì dừng ở vành đá, đi ngang từ trái sang thì bị chặn, không lỗi console, 60 FPS.
**Chưa kiểm:** điện thoại thật, chạy lâu, hướng lật bến gỗ, cỡ bong bóng/khí/chuồn chuồn, vị trí `spawn` boss, 3 tế đàn còn lại chưa chụp (chỉ chụp ĐB), mật độ cây còn thưa hơn rừng (cố ý). **Chưa làm:** boss (cần ảnh), nước nông chậm ở bến cạn, ánh sáng cộng quanh vạc.

## 2g. Tế đàn vẽ theo DẢI NGANG (07/12/2026, chống "lún chân")
Tế đàn rừng + đầm lầy không còn vẽ thành 1 khối theo đáy ảnh (nhân vật đứng bên hông/trong hang bị cả cây trùm lên). Giống bục quảng trường (`fc94155`): ảnh cắt thành dải ngang 12 px (chồng 1 px xuống dải dưới cho khỏi hở), mỗi dải xếp độ sâu `z = đỉnh dải - 8` nên dải chứa chân người vẫn vẽ trước người; bóng đổ là 1 vật riêng chỉ-vẽ-bóng vẽ trước mọi dải. Code: nhánh `r === R5.tedan || r === R7.tedan` trong vòng lặp `D`. Vùng mới thêm khung tế đàn vào cùng nhánh. Kết hợp với mặt nạ va chạm (mục 2e, 2f) là bộ đôi "hoàn hảo như bục": mặt nạ chặn đúng chỗ, dải lo hiển thị đúng chiều sâu.

## 2h. NÚI TUYẾT (vùng 6, r 194 -> 229) + 4 TẾ ĐÀN (07/12/2026, đã đẩy trước rồi test; chờ người dùng duyệt trong game)
Ảnh `assets/map/nui-tuyet/`: `nen.png` (tuyết / đá lộ / băng), `vat-gon.png` (28 vật, bảng `R10`; ảnh gốc `vat.png` có khung dính nhau nên đã đóng gói lại), `tedan.png` (`R11.tedan`: sàn tròn bông tuyết phát sáng, 9 bia đá, khối pha lê băng khổng lồ, bậc thang phía Nam), `vfx.png` (bảng `SN`). Cách làm giống sa mạc (mục 2f/2g): nền (`NSNOW/NROCK/NICE`, sông ranh giới có bến cạn băng, bờ ngoài `shoreR5`), vật rải bằng `snow()` (thông, cây trụi, pha lê, đá, bụi, điểm nhấn), 4 tế đàn `TEDAN4` (±149) với mặt nạ `altar4Blocked` (chừa bậc thang + sàn bông tuyết cho boss) và vẽ dải ngang 12 px, VFX chỉ chạy trong vòng núi tuyết (`inSnowZone`) + quầng sáng `'icirc'` ở 4 sàn bông tuyết. Số liệu test: nhật ký cũ đã xóa (`git show 695cecf:BAN_GIAO.md`).

## 2i. NÚI LỬA (vùng 7, r 229 -> 264) + 4 TẾ ĐÀN (07/12/2026, XONG cả 4 bước + đã test, chờ người dùng duyệt trong game)
Ảnh `assets/map/nui-lua/`: `nen.png` (hàng 0 đất nứt đỏ nâu, hàng 1 đá đen lát, hàng 2 dung nham), `vat-gon.png` (34 vật, đóng gói lại từ `vat.png`, bảng `R12`), `tedan.png` (`R13.tedan`: sàn tròn vòng ma pháp, 3 bia khổng lồ có sừng + xích, 2 chậu lửa, bậc thang phía Nam), `vfx.png` (bảng `LV`). Làm theo khuôn núi tuyết (mục 2h): nền (`LDIRT/LROCK/LLAVA`, sông ranh giới có bến cạn đá đen, bờ ngoài `shoreR6`), hồ dung nham `lavaWet`/`lavaBlocked` (chặn đi, chừa đường/lối mòn/sân tế đàn), `TEDAN5` (±174, id 17..20), lối mòn `trailDist5`. Tiến độ + kết quả test: nhật ký cũ đã xóa (`git show 695cecf:BAN_GIAO.md`).

## 2j. BỆ DỊCH CHUYỂN + MÂY CHE VÙNG (11/12/2026, đang làm từng bước; cổng vòm đã đổi thành BỆ kiểu tế đàn đi từ mọi hướng, xem `MAP-890-VA-BE.md`)
Thay bến cạn bằng cổng: sông 6 ô chặn kín, 4 đường cắt sông mỗi bên bờ có 1 cổng (8 cổng vùng giữa), vào xoáy thì sang cổng đối diện; mây vùng ngoài phủ kín khi chưa qua cổng. Hình cổng = vùng NGOÀI của con sông, dùng cả 2 chiều. Chi tiết yêu cầu + tiến độ B1/B2/B3 ở `MAP-890-VA-BE.md`.
- **B1 (xong, chờ duyệt):** `assets/map/cong/cong-<vung>.png` (6 cổng, nền trong) + `assets/map/may/may-<vung>.png` (6 ô mây 502x502 lặp liền mạch), sinh bằng `tools/cat_cong_may.py`. - **B2 (xong, chờ duyệt):** sông 6 ô chặn kín (hết bến cạn), 40 cổng `GATES` (hình theo vùng ngoài sông), mặt nạ `gateBlocked` + dải ngang 12 px, dịch chuyển có chuyển cảnh, thú bỏ đuổi. Chi tiết số liệu + cách chỉnh ở `MAP-890-VA-BE.md`. LƯU Ý: mục 3 + 2e..2i nói "bến cạn" nay đã LỖI THỜI (không còn bến cạn). - **B3 (xong 11/12/2026, chờ duyệt):** mây che vùng ngoài kế bên (canvas phụ độ phân giải thấp + 2 lớp mẫu lặp + lỗ theo bờ sông có mép mềm) và hạt lấp lánh ở 40 bệ. Chi tiết + chỗ chỉnh số ở `MAP-890-VA-BE.md`.

## 3. Ranh giới giữa các vùng bằng NƯỚC (ý của người dùng, 06/12/2026)
Ý: mỗi vùng được bao quanh bởi một dải nước (như hào/sông), người chơi vẫn đi qua được.

**Nhận xét của Claude:** hợp với thiết kế ("ranh giới là sông / vách đá / hẻm") và hợp với kỹ thuật (đã có loại nền `WATER`, pha trộn bờ mềm, ao). Nhìn rõ ràng, người chơi biết mình sang vùng mới mà không cần chữ.

**Chỗ cần chốt trước khi làm** (nếu nước đi xuyên được hoàn toàn thì nó chỉ là trang trí, không còn là ranh giới):
1. **Cách qua nước.** Gợi ý của Claude: dải nước có 2 lớp. Mép ngoài là **nước nông** (đi được, chậm còn ~60%, có vòng gợn và tiếng nước) ; giữa dải là **nước sâu** (chặn). Chỉ có vài **bến cạn** (4 hướng chính, nối với đường đất) mới nông suốt để qua. Như vậy vẫn "đi qua được" nhưng phải đi đúng chỗ, và sau này dễ khoá bằng cầu/thuyền/vật phẩm.
2. **Qua nước có nguy hiểm không?** (thú dưới nước, bị chậm khi đánh, không lăn được trong nước...). Gợi ý: chỉ chậm + không lăn được; chưa thêm thú dưới nước.
3. **Bề rộng dải nước.** Gợi ý: 6-8 ô (đủ nhìn rõ trên màn hình zoom 0.55, bến cạn dài ~10 ô).
4. **Hình dáng.** Gợi ý: không thẳng tắp, uốn bằng nhiễu như đường đất (`roadOff`), bờ đất 1-2 ô hai bên. **Cập nhật 06/12/2026:** các vùng xếp vòng tròn đồng tâm (mục 4a), nên dải nước chạy theo vòng tròn bán kính 89, 124, 159, 194, 229 (cộng nhiễu), bến cạn ở 4 con đường. Bề rộng dải nước nằm TRONG bề dày 35 ô của vòng.

**Việc kỹ thuật cần làm khi chốt:**
- Thêm loại nền `SHALLOW` (nước nông) bên cạnh `WATER` (nước sâu); nền nước nông dùng cùng ảnh nước nhưng sáng hơn / có bờ cát (ảnh `assets/map/dong-co/nen.png` hàng 2 có sẵn bờ cát ở nửa dưới ô, hiện đang cắt bỏ).
- Hàm vẽ dải nước quanh vùng (vành uốn theo nhiễu) + đục bến cạn ở 4 hướng; hàm `blocked` biết nước sâu chặn, nước nông cho đi nhưng báo "đang lội" để `updatePlayer` giảm tốc và tắt lăn.
- Vẽ vòng gợn khi đi trong nước nông (tái dùng cơ chế bụi chân `puff`, đổi ảnh).

## 4. Kế hoạch các vùng (theo `THIET_KE.md`)
| Vùng | Bán kính từ tâm (ô) | Nền / vật cần | Trạng thái |
|---|---|---|---|
| 1. Đồng cỏ (thú hiền) | 54 -> 89 | cỏ, nước, cây, hoa... | xong theo vòng r 54 -> 89 (06/12/2026), chờ duyệt trong game |
| 2. Rừng rậm (thú lao thẳng) | 89 -> 124 | nền cỏ rừng tối, đất mục; cây to, rễ, dây leo, nấm lớn | XONG (06/12/2026) kèm sông ranh giới + 4 tế đàn, xem mục 2e; chờ duyệt trong game |
| 3. Đầm lầy / bờ nước (vùng độc) | 124 -> 159 | bùn, nước đục, lau sậy, cây chết | XONG (06/12/2026) kèm sông ranh giới + 4 tế đàn (±100) + VFX, xem mục 2f; chờ duyệt trong game |
| 4. Sa mạc / vách đá (đòn vòng tròn lớn) | 159 -> 194 | cát, đá đỏ, xương | XONG (07/12/2026): 4 bước NỀN, VẬT, TẾ ĐÀN (4 tế đàn ±124, mặt nạ + dải ngang), VFX (cỏ lăn, lốc cát, bụi cát bay, bọ cạp, quầng sáng vòng ma pháp) đều đã đẩy + đã test (60 FPS, không lỗi); chờ duyệt trong game; chi tiết: `git show 695cecf:BAN_GIAO.md` |
| 5. Núi tuyết (đòn nối đòn, mặt băng) | 194 -> 229 | tuyết, băng | XONG (07/12/2026): 4 bước NỀN, VẬT (28 vật `R10`, `snow()`), TẾ ĐÀN (4 tế đàn ±149, mặt nạ `altar4Blocked` + dải ngang), VFX (bông tuyết, lốc tuyết, lấp lánh pha lê, sương băng + quầng sáng bông tuyết 4 tế đàn) đều đã đẩy + đã test (60 FPS, không lỗi); chờ duyệt trong game; chi tiết: `git show 695cecf:BAN_GIAO.md` |
| 6. Núi lửa / tàn tích (boss) | 229 -> 264 | đá đen, dung nham đỏ nâu sẫm (không lẫn vòng cảnh báo đỏ) | XONG (07/12/2026): 4 bước NỀN, VẬT (34 vật `R12`, `lava()`), TẾ ĐÀN (4 tế đàn ±174, mặt nạ `altar5Blocked` + dải ngang), VFX (bong bóng dung nham, tàn lửa, khói, vết nứt sáng, quầng sáng vòng ma pháp + chậu lửa) đều đã đẩy + đã test (61 FPS, không lỗi); chờ duyệt trong game; chi tiết: `git show 695cecf:BAN_GIAO.md` |

> **CẬP NHẬT 11/12/2026: bề dày mỗi vòng từ rừng rậm tới núi lửa là 70 ô, map 890 ô; các con số 35 ô, 124/159/194/229/264, ±75..±174, COLS 540 ở dưới là BẢN CŨ. Số mới ở `MAP-890-VA-BE.md` mục "MỞ RỘNG VÙNG".**

## 4a. QUY HOẠCH VÙNG THEO VÒNG TRÒN ĐỒNG TÂM (người dùng ĐÃ CHỐT 06/12/2026; map 540 + đồng cỏ vòng 54-89 ĐÃ LÀM, các vùng sau CHƯA)
**Quyết định của người dùng:** các vùng xếp thành **vòng tròn đồng tâm quanh quảng trường** (không phải hình vuông, không chia theo hướng). Người dùng vẽ sơ đồ tạm để minh hoạ cơ chế (không đúng tỉ lệ): vòng giữa = quảng trường, vòng 2 = đồng cỏ, từ vòng 3 trở ra = rừng rậm, đầm lầy, sa mạc, núi tuyết, núi lửa; 2 trục vàng = 4 con đường từ 4 cổng chạy xuyên qua mọi vòng. Người dùng dặn: **các vòng phải cân đo cho bằng nhau**. Kích thước quảng trường hiện tại (tường vuông 76x76 ô, nửa cạnh 38) **giữ nguyên**.

**Cách tính (Claude đề xuất, người dùng đồng ý nâng map sẵn):**
- Tâm = tâm map (`mid`, `WORLD / 2`). Vùng của một điểm = `d = hypot(x - mid, y - mid)` tính bằng Ô. Bờ giữa hai vùng nên uốn nhẹ bằng nhiễu (như `roadOff`); độ lệch bờ **chưa chốt** (gợi ý vài ô).
- **Bề dày mỗi vòng = 35 ô (~2.240 px), bằng nhau.** Không chia theo diện tích bằng nhau vì vòng ngoài sẽ chỉ còn ~11 ô, quá hẹp để đặt sân boss.
- Vòng tròn r = 54 ôm trọn tường vuông quảng trường (đỉnh chéo 38 x 1,414 = 53,7). Vì tường vuông nằm trong vòng tròn nên đi dọc đường từ tường ra hết đồng cỏ là 51 ô (38 -> 89), còn ở góc chéo chỉ 35 ô. Nếu thấy đồng cỏ dài quá thì thu lại.

| Vùng | r trong -> ngoài (ô) | r đặt boss (giữa vòng) | Toạ độ 4 boss so với tâm (ô, `±a, ±a`) |
|---|---|---|---|
| Quảng trường | tường vuông, vòng ôm r = 54 | không có | không có |
| Đồng cỏ | 54 -> 89 | không có | không có |
| Rừng rậm | 89 -> 124 | 106 | ±75 |
| Đầm lầy | 124 -> 159 | 141 | ±100 |
| Sa mạc | 159 -> 194 | 176 | ±124 |
| Núi tuyết | 194 -> 229 | 211 | ±149 |
| Núi lửa | 229 -> 264 | 246 | ±174 |

- **Boss:** từ rừng rậm trở ra, MỖI vùng có **4 chỗ spawn boss** (tổng 5 vùng x 4 = 20 chỗ). Đặt ở 4 hướng chéo (Đông Bắc, Tây Bắc, Đông Nam, Tây Nam) giữa bề dày vòng, để không đè lên 4 con đường (đường ở trục Bắc/Nam/Đông/Tây). Ảnh boss: người dùng nói sẽ đẩy lên sau (tin nhắn ghi "ảnh tedan", chưa rõ đúng là gì, hỏi lại khi cần).
- **Thứ tự vùng từ trong ra ngoài:** như bảng trên (dễ -> khó, theo `THIET_KE.md`), người dùng đã đồng ý.
- **Map nâng lên 540x540 ô: ĐÃ LÀM (06/12/2026, commit `6e6e545`)** (`COLS` = 540, 34.560 x 34.560 px, tâm ở ô 270). Vòng ngoài cùng sẽ kết thúc ở r = 264, còn dư 6 ô mỗi phía dọc trục; 4 góc map ngoài r = 264 là chỗ thừa. Hiện phần ngoài bờ đồng cỏ (r > ~85) là biển và đã chặn đi (`blocked`), nên 4 góc xa chưa ai tới được; khi làm các vùng ngoài thì thêm điều kiện chặn `d > 264` (vách núi) lúc bỏ chặn biển.
- **Đã làm khi nâng map đợt này:** (1) nền: mọi đỉnh xa hơn 100 ô khỏi tâm gán `WATER`; trong bờ đồng cỏ giữ cỏ/đất/đá như cũ; (2) `PONDS` đặt lại 6 ao nằm gọn trong vòng; (3) `meadow()` chỉ rải trong ±90 ô và trong bờ, bỏ dải rừng dày viền map (thay bằng dải cây vừa p = 0,6 sát bờ nước), điểm nhấn dân dã (giếng, trại xe, cổng vòm) tăng xác suất 0,03 -> 0,05 và cho gần tường hơn (`HALF + 14`) vì vòng nhỏ hơn; (4) `blocked` chặn ngoài bờ.
- **Kết quả test (Playwright, `index.html?dbg`, so với bản 200 cũ `7ebdf32`, cùng cách đo):** không lỗi console; dựng xong ~1,5 s (bằng bản cũ); 60 FPS ở giữa vòng và ở bờ (bằng bản cũ; chạy headless nên chỉ để so sánh); số vật 2.763 (cũ 5.476), số chân chặn `SOL` 1.086 (cũ 2.058); BFS bước 48 px từ giữa quảng trường: 35.863/35.863 ô đi được nối liền, không có chỗ kẹt (cả quảng trường, 6 ao, 4 bờ); đi xa nhất dọc đường Đông/Tây/Bắc/Nam = 81,75 / 85,5 / 81,75 / 81,75 ô; chụp bờ 4 hướng và cả 4 ao thử: đường đất chạy ra bờ rồi dừng sát biển, ao nằm gọn, không viền hồng.
- **Nâng bờ lên 47-51 ô (06/12/2026, commit `e22db41`)**: test lại cùng cách: không lỗi console, ~1,45 s, 60 FPS, số vật 3.070, `SOL` 1.163, BFS 38.618/38.618 ô nối liền; đi xa nhất dọc đường Đông/Tây/Bắc/Nam = 85,5 / 87 / 85,5 / 85,5 ô (tức 47,5-49 ô từ tường); chụp 4 bờ và 4 ao ổn.
- **Chưa kiểm:** chạy lâu vài phút, điện thoại thật, cảm giác độ dài đường đi so với tốc độ nhân vật, thú (`MD_N`) mật độ trong vòng nhỏ hơn.
- **Bước tiếp theo khi làm rừng rậm:** thay biển ở r 89 -> 124 bằng nền rừng (loại nền mới), bỏ điều kiện chặn bờ (`blocked`, `ok()`, `buildMap`) hoặc chuyển thành dải nước ranh giới có bến cạn ở 4 con đường, kéo đường đất ra tiếp, rải vật rừng theo vòng 89 -> 124 (cùng cách `lim`/`SC`/`ok` ở `meadow()`), đặt 4 chỗ boss ở (±75, ±75).
- **Ranh giới giữa các vòng** vẫn theo ý ở mục 3 (dải nước uốn, bến cạn ở chỗ 4 con đường cắt qua), nay hình dáng là vòng tròn uốn nhiễu.
- **Chưa chốt:** độ uốn của bờ vòng; cách vẽ vách núi ở 4 góc; chi tiết nước nông/sâu (mục 3); cỡ sân boss; có nâng `COLS` ngay trong bước làm rừng rậm hay nâng khi cần.

## 5. Quy trình thêm 1 vùng mới
1. Lấy bán kính vùng ở mục 4a (vòng tròn đồng tâm, vùng nào nằm ở r nào). `COLS` đã là 540 (đủ cho cả 6 vùng, không cần nâng nữa); quảng trường neo ở `WORLD / 2` nên `mid`/toạ độ tính ô so với tâm map.
2. Thêm ảnh nền + ảnh vật + ảnh VFX vào `assets/map/<ten-vung>/` (`nen.png`, `vat.png`, `vfx.png`), đo khung vật (tách vùng liền nhau bằng Python như đã làm cho `R3`), khai báo bảng `R4`... và `SHEET`/`FP`; VFX thì khai báo `FXB` + `EMIT` như mục 2c.
3. Mở rộng `buildMap` (loại nền, ranh giới nước), viết `meadow()` tương tự cho vùng mới (mật độ nhiễu + `drop`).
4. Kiểm tra bằng Playwright (mở `index.html?dbg`): lỗi console, chụp từng khu, dò đường đi (BFS bằng `window.__g.blocked`).
5. Cập nhật bảng trạng thái, đẩy bằng git (xem `BAN_GIAO_TOM_TAT.md` mục 1), chờ người dùng duyệt trong game rồi mới sang bước sau.
