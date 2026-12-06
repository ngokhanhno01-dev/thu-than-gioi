# BÀN GIAO (cập nhật 06/12/2026: ĐÃ XÓA NHÂN VẬT CŨ, làm lại từ đầu)

## ⚠️ ĐỌC ĐẦU TIÊN: CÁCH ĐẨY FILE LÊN GITHUB (người dùng rất bức xúc vì chuyện này)
**Các Claude trước nhiều lần không nghe lời, đẩy file bằng công cụ GitHub MCP (`create_or_update_file`, `delete_file`, `push_files`) từng file một, rất chậm, tốn quota nên hết quota giữa chừng. TUYỆT ĐỐI KHÔNG làm vậy.**
1. Người dùng sẽ **gửi token GitHub (`github_pat_...`) trong tin nhắn chat**. **Dùng token đó với `git` trong bash.** Nếu chưa thấy token trong chat thì **hỏi người dùng xin token trước**, đừng tự đẩy bằng MCP.
2. **Không bao giờ ghi token vào file, commit hay cấu hình git** (repo công khai, token lộ sẽ bị thu hồi). Chỉ truyền tạm trong lệnh, và che khỏi đầu ra bằng `sed`.
3. Quy trình chuẩn (nhanh, 1 commit cho cả nhiều file/xoá hàng loạt):
```
git clone -q --branch the-gioi-mo https://github.com/ngokhanhno01-dev/thu-than-gioi.git && cd thu-than-gioi
# ... sửa file, git rm file cũ, python3 tools/... ...
node --check game.js                                  # kiểm tra cú pháp trước khi đẩy
git add -A && git -c user.name="Claude" -c user.email="noreply@anthropic.com" commit -q -m "mô tả ngắn"
TOKEN='<token người dùng gửi>'
git push -q "https://x-access-token:${TOKEN}@github.com/ngokhanhno01-dev/thu-than-gioi.git" the-gioi-mo 2>&1 | sed "s/${TOKEN}/<token>/g"
git fetch -q origin the-gioi-mo && git log --oneline origin/the-gioi-mo -1     # xác nhận đã lên
```
4. Chỉ đọc file lẻ bằng MCP (`get_file_contents`) khi chưa clone; còn lại clone về làm bằng bash cho nhanh.
5. Mẹo đã gặp: `git rm` file cuối cùng của thư mục sẽ xoá luôn thư mục (cần `mkdir -p` lại); đừng commit `__pycache__` (đã có `.gitignore`); `pkill -f` trong bash có thể trả mã -1 (không sao). Test game: `python3 -m http.server 8767` trong thư mục repo + Playwright (đã cài sẵn) chụp màn hình, kiểm tra lỗi console.
6. Khuyên người dùng thu hồi (revoke) token cũ và tạo token mới sau mỗi đợt làm, vì token đã nằm trong chat.


## 🔜 VIỆC TIẾP THEO (ghi 06/12/2026, Claude trước hết quota nên Claude này soạn lại): GIÁP + MŨ + KHUÔN GẮN VÀO
**Người dùng đã tự đẩy ảnh lên repo (commit `8a43455`, `67858a4`, nhánh `the-gioi-mo`). KHÔNG cần xin lại ảnh.** Việc của Claude sau là làm khuôn để gắn giáp và mũ vào nhân vật.

### 1. Ảnh đã có trong repo (nền xanh lá #00FF00, cần tách nền như `tools/nv_key.py`)
- `assets/giap-nam/giap-<loại>-nam.jpg` (10 ảnh, **đuôi .jpg**) và `assets/giap-nu/giap-<loại>-nu.jpg` (10 ảnh). Mỗi ảnh là **1 hàng 3 góc: nhìn trước, nhìn ngang, nhìn sau**.
- `assets/mu/mu-<loại>.png` (10 ảnh, 1536x1024). Mỗi ảnh là **lưới 2 hàng x 3 cột**: cột 1 nhìn trước, cột 2 nhìn sau, cột 3 nhìn ngang chếch (hàng trên và dưới có vẻ là nam/nữ: **mở ảnh ra xem kỹ rồi hãy chốt**, đừng đoán).
- 10 loại (hậu tố tên file): `da` (da), `dong` (đồng), `sat` (sắt), `vang` (vàng), `xuong` (xương), `la` (lá), `lucbao` (lục bảo), `kimcuong` (kim cương), `osidan` (obsidian), `dungnham` (dung nham). Thứ tự đồ từ thô sơ đến xịn cần hỏi người dùng nếu cần.
- **Kích thước không đồng đều:** hầu hết giáp 1264x843, nhưng `giap-la-nam.jpg` là 896x1200, còn `giap-dong-nu`, `giap-dungnham-nu`, `giap-kimcuong-nu`, `giap-osidan-nu` chỉ cao ~340-380 (đã cắt sát). Vị trí và cỡ giáp trong từng ảnh cũng khác nhau, nên **phải dò khung từng ảnh bằng code (tìm vùng không phải xanh) rồi tách 3 góc**, không hard-code toạ độ chung.
- Có thể còn logo ngôi sao Gemini ở góc phải dưới một số ảnh (như lần làm atlas nhân vật): xoá đi.
- 2 file rác 1 byte `assets/giap-nu/Huhu` và `assets/mu/Hiha` (người dùng tạo để có thư mục): xoá khi commit tới, kèm commit của việc này.

### 2. Cảnh báo quan trọng của người dùng
- **Ảnh giáp và mũ có kích cỡ hơi lệch so với đầu và thân hiện tại** (đầu/thân trong `nhan-vat.png`). Khi gắn vào sẽ thấy lệch tí, nên **phải chỉnh lại cho vừa** (tỉ lệ, vị trí neo vào cổ/vai/đầu theo từng góc nhìn, từng loại nếu cần).
- Người dùng nói cụ thể: **làm sẵn "khuôn" (khung gắn) để chỉ cần ráp ảnh vào, đừng sửa code lại nhiều lần mỗi khi có giáp hoặc mũ mới.** Tức là:
  - Dữ liệu theo từng món (JSON hoặc bảng trong `nhanvat.js`): tên, khung cắt 3 góc, điểm neo, tỉ lệ riêng, độ lệch nhỏ (`dx`, `dy`, `sc`). Thêm món mới = thêm 1 dòng dữ liệu, không đụng logic vẽ.
  - Một hàm vẽ chung trong `NV.Rig`: giáp vẽ đè lên thân (không phải tay/chân), mũ vẽ đè lên đầu, theo cùng hướng 0/1/2 và cùng `face`, cùng nhún/nén/ngả như thân và đầu thật.
  - Thân giáp cần che đúng thân và để lộ tay/chân; mũ che đầu (mũ trùm có thể che cả mặt/tóc, xem ảnh).
  - Công cụ đóng gói atlas riêng (kiểu `tools/nv_dong_goi.py`): chạy 1 lệnh tạo atlas giáp/mũ + JSON khung, tái dùng được khi người dùng gửi thêm ảnh.
- Giữ quy ước cũ: **mỗi bước người dùng duyệt trong game rồi mới sang bước sau**, không làm gộp. Gợi ý chia: (a) dựng khuôn + gắn 1 giáp + 1 mũ (ví dụ `da`) cho nam rồi nữ, chụp cho người dùng duyệt; (b) nhập hết 10 loại; (c) nút/menu đổi giáp, mũ trong `index.html` để thử.
- Chưa duyệt: đầu mới, thân nhỏ, chân ngắn bước (xem các mục dưới). Nếu người dùng nói chân vẫn lệch thì chỉnh `STRIDE_PX`, `restX`, `tkX`.

### 3. Mốc code hiện tại
- Commit chân ngắn mới nhất: `f4c5429` (`STRIDE_PX` 46 -> 30, cho cả nam và nữ; đã đẩy). Người dùng nhận xét "hoàn hảo" nên coi như đã duyệt bước chân. Chưa kiểm tra chạy hướng sau, lăn, đỡ ở mức mới.
- Phần chân dùng chung 2 giới nên không cần sửa riêng cho nữ.


## ⭐ TRẠNG THÁI NHÂN VẬT (06/12/2026): LÀM LẠI THEO HƯỚNG MODULAR (người dùng yêu cầu rõ trong chat)
Người dùng gửi bộ phận tách sẵn trên nền xanh #00FF00 (Đầu nam/nữ, Thân nam/nữ không tay, Tay trần, Chân trần), yêu cầu ghép bằng code và diễn hoạt bằng lò xo/easing (không cứng như cắt giấy). Lần này hướng ghép modular là THEO Ý NGƯỜI DÙNG (khác ghi chú cũ "bỏ hướng ghép").
- **Atlas:** `assets/nhan-vat/nhan-vat.png` + `nhan-vat-cat.json` (tên bộ phận -> [x,y,w,h]), đã tách nền xanh, khử viền xanh, xoá logo ngôi sao Gemini. Tạo bằng `tools/nv_key.py`, `nv_cat.py`, `nv_dong_goi.py` (cần ảnh gốc người dùng gửi). Tay/chân dùng hàng 1 của ảnh (hàng 2 giống hệt). Chưa dùng cột 4 (góc 3/4) của tay/chân.
- **`nhanvat.js`:** module `NV` (Spring, Easing, kf, Rig). 3 hướng (0 trước, 1 ngang, 2 sau; ngang lật bằng `face`). Chạy nước rút + Lăn + **Đỡ** + **nháy đỏ khi Thương** đã làm (07/12/2026). Đầu đã nâng lên (`hAy` trong `CFG`, 0.94; trước là 0.80 làm cằm đè hết ngực).
- **Thay đầu mới (07/12/2026):** BỎ đầu nghiêng 3/4 cũ, thay bằng bộ đầu mới (nam/nữ x trước, sau, ngang thật) người dùng gửi. Ảnh gốc lưu ở `assets/dau.png` (nền xanh #00FF00; `assets/dau.png` cũ là bảng biểu cảm không dùng, đã được thay). Atlas `nhan-vat.png`/`nhan-vat-cat.json` đã đóng gói lại bằng `python3 tools/nv_thay_dau.py assets/dau.png` (chạy ở gốc repo, chỉ thay 6 phần `dau_*`, giữ nguyên thân/tay/chân). Đầu mới to hơn ~20% nên `sH` trong `CFG` giảm (nam 0.36 -> 0.292, nữ 0.30 -> 0.250) để cỡ đầu trên màn hình không đổi. Đã chụp thử 4 hướng nam/nữ trong game: đầu ngang khớp thân, không lỗi console. Người dùng muốn đầu hơi TIẾN TỚI và hơi CHÚI XUỐNG một chút (đừng hiểu nhầm là sửa lỗi ngược lại): đã chỉnh `HEAD_BACK` -0.08 -> -0.03, `hAy` 0.94 -> 0.91, thêm `HEAD_TILT` 0.07 rad (chỉ nhìn ngang). Chờ người dùng duyệt trong game, xem lại khi chạy/lăn/đỡ.
- **Tỉ lệ mẫu người dùng gửi (07/12/2026, ảnh 8 góc đầu trọc + thân, nền xanh):** đã đo so với game: chỗ cằm gặp vai (~52% chiều cao), bề ngang đầu (~60% chiều cao) và vị trí đầu so với thân khi nhìn ngang đã khớp mẫu. Chỉ chỉnh thêm: vai nhìn trước/sau dang rộng hơn (`SOCK` ±0.40 -> ±0.47) và tay nhỏ lại (`sA` 0.30 -> 0.27) cho giống dáng tay dang của mẫu. Muốn so lại: dựng trang thử tạm dùng `NV.Rig` vẽ lên canvas nền xanh rồi ghép cạnh ảnh mẫu (đừng commit trang thử).
- **Thân nhỏ lại (07/12/2026):** người dùng thấy thân bự quá so với mẫu. `CFG`: sB nam 0.353 -> 0.25, nữ 0.439 -> 0.31; sA 0.27 -> 0.20; sF 0.30 -> 0.22 (đầu `sH` giữ nguyên; đã thu 2 lần vì lần 1 người dùng vẫn thấy bự). Chờ duyệt trong game.
- **Đầu nam nâng lên (07/12/2026):** sau khi thu thân nhỏ, đầu nam đè lên thân nên `CFG.nam.hAy` 0.91 -> 1.00 (từng thử 1.04, người dùng bảo hạ nhẹ) (nữ giữ 0.91, người dùng chưa phàn nàn). Chờ duyệt.
- **Sửa chân khi chạy (07/12/2026):** sau khi thu thân nhỏ, chân vẫn bước dài như cũ nên 'chân một nơi, thân một ngả'. Đã co theo tỉ lệ thân (~0.72): `STRIDE_PX` 64 -> 46 -> 30 (lần 2 người dùng bảo chân vẫn ra khỏi thân; nhịp bước dày hơn, chân vẫn bám đất không trượt), nhấc chân -13 -> -10, `restX` 19/7 -> 14/5, `tkX` 11/4 -> 8/3, độ sâu chân 8.5 -> 6.5. Chỉ sửa chân. Chờ duyệt trong game. Nếu đổi `sB` lần nữa thì co các số này theo.
- **Sửa 07/12/2026 (theo ảnh người dùng chụp ở zoom 1.50):** (1) thân nhìn ngang giờ LẬT theo `face` (trước chỉ lật đầu/tay); (2) vai nhìn ngang gắn đúng lỗ tay áo của sprite (`SK1` trong `draw`, nữ -0.214 / nam -0.12 so với tâm thân; đo từ ảnh, nữ có lỗ đen ở x=0.286,y=0.248); vai nhìn trước/sau ±0.40; (3) đầu nhìn ngang thụt về sau (`HEAD_BACK` = -0.08, đầu to hơn thân nên hay chìa mặt ra trước ngực). Test: Playwright `device_scale_factor=3`, cuộn chuột lên để zoom 1.5, cắt quanh tâm màn hình (camera bám nhân vật).
- **Chạy nước rút chỉnh lại (07/12/2026):** trước đây mỗi bước thân nén quá mạnh (`T.sq` 0.55, `T.by` 3.2+4.2) nên người lùn, đầu to chìa ra trước và gục xuống nắm tay. Giờ nén/nhún nhẹ (sq 0.3, by 1.4+2.6), ngả thân 8°, đầu kéo ngược lại (`T.hx` -6, `T.hrot` -5°) để nằm trên thân.
- **Đã gắn vào `game.js`** (hàm `updateRig`/`drawPlayer`, phím G đổi nam/nữ, lăn = K/Shift, `RIG_PXU` = cỡ nhân vật). Đã có Đánh (2 đòn), Thương, Chết (rung lắc tắt dần, khụy gối, ngã sập, nảy) và nút Nam/Nữ. **Đỡ**: giữ nút Đỡ/phím L -> tay bắt chéo trước ngực (nhìn trước), giơ ngang trước mặt (nhìn ngang), khuỷu xòe 2 bên khuất sau thân (nhìn sau), hạ thấp người, chân dạng rộng; thả ra thì tay rơi xuống nảy nhẹ (lò xo `gd`). Đã bỏ vệt chắn tạm. **Nháy đỏ**: `fT`/`FLASH_T` trong `nhanvat.js`, 2 nhịp sáng rồi tan dần (0,42s), tô đỏ bằng texture cache theo 5 bậc (`FLASH_LV`); bị đánh lại lúc đang thương thì nháy lại. Chưa có chặn đòn thật (đang chờ có kẻ địch: bị đánh lúc đỡ sẽ có phản ứng lùi riêng).
- **Thử nhân vật ngay trong `index.html`** (có map sẵn, nút Đánh/Lăn/Đỡ/Thương/Chết/Nam-Nữ). Trang thử riêng `thu-nhan-vat.html` đã XÓA (07/12/2026) theo yêu cầu người dùng, đừng tạo lại.
- **Việc tiếp theo:** chờ người dùng duyệt độ mềm của Sprint/Lăn trong trang thử, chỉnh theo ý, rồi mới gắn vào `game.js` (thay `drawPlayer`, đồng bộ `ROLL_T`, bụi chân theo `rig.events`), sau đó chờ người dùng duyệt Đỡ + nháy đỏ + đầu mới trong game.
- Chỉnh tỉ lệ đầu/thân/tay/chân ở `CFG` đầu `nhanvat.js`; nhịp bước `STRIDE_PX`; điểm gắn vai/cổ trong hàm `draw` (`SOCK`).

## Sở thích của người dùng (nhớ để khỏi hỏi lại)
- Trả lời **tiếng Việt, ngắn gọn**. Mỗi bước phải được duyệt trong game rồi mới sang bước sau.
- **ChatGPT chặn ảnh có chữ "naked"/thân trần**: nhờ AI vẽ nhân vật đã mặc đồ da thô sơ. Nền ảnh AI là xanh lá hoặc hồng, tool tách được.
- Người dùng rất bực khi Claude không làm theo ý: **làm đúng yêu cầu, không tự đổi hướng, không làm gộp nhiều bước**.

## Quy ước làm việc
- Làm trên nhánh `the-gioi-mo`. Chỉ lấy code/luật/chỉ số cũ từ `main` khi thật cần.
- Sửa cái mới thì **bỏ cái cũ**, không giữ file cũ cho rối.
- **Mỗi bước phải được người dùng duyệt (xem trong game) rồi mới sang bước sau.**
- Nút điều khiển: cần trái; phải gồm **Đánh, Lăn, Đỡ** (+ Kỹ năng theo THIET_KE.md).
- Tone dịu, không chói (xem THIET_KE.md).

## Thứ tự làm tổng
1. **Quảng trường trung tâm** ← xong.
2. **Thêm vật vào quảng trường** ← xong, đã làm lại lớn hơn. Tường bao liền khối (05/12/2026).
3. **Thêm NPC đứng yên** ← xong (05/12/2026), có nhịp thở, chưa có chức năng thật.
4. **Làm lại nhân vật** ← **ĐÃ XÓA nhân vật cũ (06/12/2026), chờ người dùng gửi ảnh mới** (nhân vật tạm là hình tròn).

## Trạng thái bước 1-2 (làm lại lần 2, 05/12/2026)
- `index.html`, `style.css`, `game.js`: bản xem map. Kéo 1 ngón để đi, 2 ngón hoặc cuộn chuột để zoom (0,5–1,5), WASD/mũi tên để đi. **Vào game mặc định zoom 0,5** (góc nhìn người dùng đã chọn 05/12/2026, giữ nguyên).
- **Map 104x104 ô (64 px) = 6656 px.** Quảng trường nằm trong **tường bao vuông 76x76 ô** (HALF = 38 ô tính từ tâm), ngoài tường là đồng cỏ.
- **Tường + 4 lối ra:** cổng gỗ ở Bắc/Nam, cửa trống giữa 2 tháp ở Đông/Tây, mỗi cửa rộng ~5 ô (`GATE`). Tháp canh 2 bên mỗi cửa + 4 góc. Ngoài cổng có cờ, đầu sừng, biển chỉ đường. 2 trục đường: đá lát trong tường, đường đất ngoài tường chạy ra mép map.
- **Nền (buildMap):** lõi đá lát ở giữa (`CORE`), 3 sân đá phụ (`YARDS`) ở Đông Bắc / Tây Bắc / Đông Nam, phần còn lại đất, có mảng cỏ lốm đốm, dải đất sát chân tường.
- **Bố cục vật (game.js, mục "Bố cục thế giới"):** toạ độ tính bằng ô so với tâm map. Hàm `put` (có chiếm chỗ) / `putNoBlock` (tường, cổng). 4 khu: chợ (Đông Bắc), lò rèn (Tây Bắc), dân cư có nhà/lều/hang + lửa trại (Tây Nam), công cộng có giếng/giá treo/bảng tin/bia (Đông Nam). Trung tâm có đuốc, cờ, đầu sừng, bục đá. Đuốc dọc 4 đường chính. Còn `scatter()` rải ~500 vật nhỏ (bụi, đá, gốc cây, xương, bình, cỏ khô) cố định theo hạt giống, tránh đường và tránh đè vật khác.
- Khung cắt từng vật ở `R1`/`R2` (px ảnh gốc), có thêm nhà, lều, hang, tháp, cổng, tường, lò, rèn, giá treo... Vẽ xếp theo y, bóng mờ dưới chân (tường/cổng không bóng).
- **Tường bao liền khối:** `buildWalls()` ghép các nhịp tường (từ tâm cột gỗ tới tâm cột kế) thành MỘT dải liên tục. Bắc/Nam: nhìn chính diện, có cờ. Đông/Tây: xoay dải 90° (`rotateRun`), đỉnh tường hướng ra ngoài, bỏ lá cờ (vá bằng mảng đá), vẽ như lớp mặt đất (`z: -1e9`) dưới tháp. Đầu dải tường Đông/Tây khuất sau thân tháp cửa. Tháp cửa sát mép cổng (`TOWER_OFF = GATE + 1.45`), tường chui dưới chân tháp cửa và tháp góc nên không hở. Cửa Đông/Tây để trống giữa 2 tháp. Thân tường tỉ lệ `WALL_SC = 0.75`. `objs` sắp theo `z` nếu có, không thì theo `y`.
- Va chạm: bục trung tâm, tường trừ 4 cửa, vật lớn + NPC (hàng tường ở `±HALF` ô, 4 cửa ở `|x|<=GATE` hoặc `|y|<=GATE`). `tryMove` đi từng đoạn 10 px nên chạy/lăn nhanh không xuyên tường (cơ chế này giữ khi làm lại nhân vật).
- Muốn quảng trường to hơn nữa: tăng `COLS` và `HALF` ở đầu `game.js`, rồi nới toạ độ các khu trong mục bố cục.

## NPC (bước 3, xong 05/12/2026)
- Ảnh `assets/npc-dan-lang.png` (1024x1536), lấy cột trái, mỗi người 1 khung. Khai báo ở mảng `NPCS` trong `game.js` (mục "NPC đứng yên"): tên, vai trò, khung cắt, toạ độ ô (chân), tỉ lệ `sc = 0.36`, vị trí bụng `belly`, pha thở `ph`, màu dấu "!".
- **Đứng đúng chỗ, hợp vật:**
  - Trưởng làng (ô 11.8, 22.6): đứng trước **bảng tin** khu công cộng. Dấu "!" vàng + nhãn "Nhiệm vụ chính".
  - Thợ rèn (-15.0, -20.4): đứng trước **đe + mái lò rèn** khu lò rèn (Tây Bắc).
  - Thương nhân (26.0, -21.3): đứng trước **sạp hàng** khu chợ (Đông Bắc).
  - Ly Ly (13.6, 14.2): đứng cạnh **giếng** khu công cộng. Dấu "!" xanh + nhãn "Nhiệm vụ hằng ngày".
  - Mỗi NPC có chỗ giữ trong `place` nên vật nhỏ rải ngẫu nhiên không đè lên.
- **Nhịp thở (`drawNpc`):** từ bụng xuống chân vẽ nguyên, nằm im; từ bụng lên co giãn ~3% quanh điểm bụng, chu kỳ 3,4 giây, mỗi người lệch pha. Không cắt sprite, không nhích ngang. Tên/vai trò/dấu "!" vẽ cỡ cố định theo màn hình (`drawNpcTags`).
- **Lưu ý:** NPC đang là ảnh AI chi tiết (cao ~120-130 px), khác phong cách chibi sắp làm. Hỏi người dùng có làm lại NPC theo chibi không (chưa quyết, để sau bước C2).
- Chưa có: bấm vào NPC để nói chuyện/nhận nhiệm vụ (làm ở bước C9).

## Bụi chân (05/12/2026, giữ lại)
- `assets/bui-chay.png` (4 khung), mục "Bụi chân" trong `game.js`: `puff()` tạo đám bụi. Chạy: mỗi lần chạm đất (2 lần/vòng chạy); lăn: 3 cụm lúc đạp đất, vệt mỗi 0,07s, 1 cụm lúc bật dậy. Đứng, đỡ hoặc bị vật chặn thì không có bụi. Khi đổi nhịp chạy ở C2 thì chỉnh lại thời điểm bụi theo khung chạm đất mới.

## Chuyển động đã chốt (giữ khi làm lại nhân vật, chỉ đổi khung ảnh)
- **Đánh:** 2 đòn nối (atk1 -> atk2 nếu bấm lại trong 0,3s sau đòn 1), mỗi đòn ~0,31s, lao tới theo hướng cần (hoặc hướng đang quay). Bấm lúc đang đánh/lăn thì lệnh được nhớ 0,4s.
- **Lăn:** 0,34s, ~250 px, nhanh rồi chậm dần, miễn sát thương 0,2s giữa lúc lăn (`pl.invuln`, nhân vật mờ nhẹ), hồi 1,5s (vòng tối trên nút), lăn theo hướng cần, không đẩy cần thì **lăn lùi** (giữ mặt, quay ngược). Bấm sớm khi sắp hết hồi (<=0,4s) thì được nhớ lệnh. Lăn cắt được đòn đánh/đỡ. Khi nhân vật nhỏ lại (chibi) thì giảm quãng lăn theo tỉ lệ (~2,5 thân người).
- **Đỡ:** giữ nút, đi chậm còn 45% (`GUARD_SLOW`). Chưa có sát thương nên chưa có hiệu ứng chặn thật.
- **Nhịp thở:** từ bụng xuống chân nằm im, từ bụng lên co giãn nhẹ quanh điểm bụng (không cắt sprite). Với thân chibi nhỏ thì có thể thay bằng nảy nhẹ cả thân; quyết ở C2.
