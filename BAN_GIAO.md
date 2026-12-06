# BÀN GIAO (viết lại 05/12/2026: nhân vật chuyển sang hướng chibi đơn giản, làm lại từng bước)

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

## ⭐ VIỆC TIẾP THEO (chốt 06/12/2026, đọc mục này trước, thay cho các "việc tiếp theo" cũ bên dưới)
**Người dùng đã gửi bộ tóc, mũ, giáp mới và rất ưng.** Mới đưa ảnh vào repo, CHƯA cắt, CHƯA ráp vào game.

**Đổi hướng nhìn:** bỏ hướng NGANG, dùng **trước, sau, chéo 3/4** (3/4 quay phải, lật gương cho trái; đi lên dùng hình sau).

**Ảnh trong `assets/nhan-vat/` (PNG nền trong suốt, đã gỡ logo Gemini):**
- `goc-toc.png`, `goc-mu-{da,dong,sat,vang,kim-cuong,luc-bao,osidan,dung-nham,la,xuong}.png`: 1264x843, hàng trên NAM, hàng dưới NỮ, 3 cột **trước, sau, 3/4**. Mỗi hình là **NGUYÊN CÁI ĐẦU** (đã gồm mặt + mắt + tóc/mũ).
- `goc-giap.png`: 1382x768, 5 hàng x 2 nửa, mỗi bộ 4 hình. Nửa trái từ trên: lá, xương, da, đồng, sắt. Nửa phải: vàng, kim cương, lục bảo, osidan, dung nham. Cột 1 và 2 gần giống nhau (xem là mặt trước, chọn 1 và kiểm tra lại), cột 3 = sau, cột 4 = 3/4. Chỉ có phần thân áo; dùng chung nam/nữ, chỉnh cỡ.
- `goc-dau.png`: 6 đầu trọc gốc trên nền xanh, dùng làm ảnh đầu vào khi nhờ AI vẽ thêm tóc/mũ.
- `goc-than.png`: thân gốc (có cả hướng chéo 3/4 ở cột 4).

**Thứ tự làm (mỗi bước người dùng duyệt):**
1. ✅ Làm xong 06/12/2026, CHỜ DUYỆT: đổi hướng ngang sang 3/4. `SRC=[0,3,2]`, tay dùng nhãn 6,7 / 13,14 trong `khoanh-tay.png`, 2 chân 3/4 khai ở `FEET34`. `setDir` trong `game.js`: đi ngang và chéo xuống = 3/4, gần thẳng xuống = trước, đi lên (cả chéo lên) = sau. **Sửa 06/12/2026 (lần 2):** nét khoanh tay NỮ 3/4 (nhãn 13, 14 trong `khoanh-tay.png`) trước đó bị trống nên tay nữ không tách ra, không có chạy/đánh/đỡ cho tay; đã vẽ bổ sung (13 = tay gần, 14 = tay xa, quanh vùng da tay), chạy lại `tao_than.py` nên `than-nu.png` đã có tay chuyển động như nam. **Sửa 06/12/2026 (lần 3):** (a) bỏ vệt dọc mảnh giữa 2 chân khi chạy/đánh: hàm `Fig.clean_streaks` xoá đoạn ngang hẹp <21 px ở phần thấp thân, và đánh khung 2 hướng 3/4 chân gần không bước nữa (hết 'chân thừa'); (b) đỡ hướng 3/4: tay xa (tay phải) ở lại sát chỗ cũ để che chỗ khoét thay vì tô vá. Còn hạn chế: chỗ vá sườn áo sau tay gần hơi lộ vệt thắc lưng ở khung đánh/đỡ/lăn. Các mô tả "hướng ngang" ở mục tiến độ C2 bên dưới là cũ.
**Sửa 06/12/2026 (lần 4, sau khi người dùng soát ở độ phóng lớn):** (a) CHẠY 3/4: tay không còn bị kéo giãn như slime; `Fig.arm_render` nhận spec 4 phần tử `(tx, ty, s, góc°)` để XOAY CỨNG quanh vai (vai = giữa mép trên lớp tay), tay gần vung `-ARM_ROT*cos`, tay xa ngược lại (`AMP['ARM_ROT']` = 32°). (b) `Fig.drop_specks` xoá mảnh/vệt rác tách rời (< 90 px) trong mọi khung (hết chấm lạc ở rìa trái khung nam). Còn hạn chế đã thấy: vết cắt ở vai khi tay đánh/đỡ dời xa (đường viền lớp tay lộ trên thân vá), khung đánh khung 2 của nữ có viền tối giữa tay và thân; cách sạch nhất vẫn là nhờ AI vẽ thân KHÔNG tay + tay riêng.
**PHÂN LOẠI VÙNG (người dùng yêu cầu 06/12/2026):** thân được phân loại thành ĐẦU / TAY / THÂN / CHÂN để thay đồ khớp 100%. `Fig.part_labels()` trong `tools/tao_than.py` cho nhãn từng điểm ảnh của hình nguồn (1 đầu: từ cằm trở lên; 2 tay: nét khoanh, gồm cả tay áo; 3 thân; 4 chân: dưới hàng bàn chân, trong cửa sổ từng chân); `assets/nhan-vat/phan-loai.png` là bản xem (đầu xanh dương, tay đỏ, thân vàng, chân tím; hàng trên nam, dưới nữ; cột trước, 3/4, sau), tạo lại mỗi lần chạy tool. **Nguyên tắc: lớp đồ (tóc, mũ, giáp, găng, giày) thay đúng vùng của mình TRONG KHÔNG GIAN NGUỒN, rồi cả hình mới qua MỘT phép biến dạng**, nên khớp mọi khung (không cắt rời bộ phận, không khe hở). Tóc đã làm theo cách này (vùng đầu). Chờ người dùng duyệt vùng cắt rồi mới làm giáp (vùng thân), găng (tay), giày (chân).
2. ✅ Làm xong 06/12/2026, CHỜ DUYỆT: **TÓC MẶC ĐỊNH** (đầu có tóc trong `goc-toc.png`: nam tóc nâu ngắn, nữ tóc cam có kẹp xương và bím). `tools/tao_than.py` (hàm `load_hair`, `head_metrics`, `Fig.put_hair`) xoá đầu trọc từ cằm trở lên rồi dán đầu tóc thu theo bề rộng đầu gốc, đáy khớp cằm (hạ `HEAD_DROP` = 12 px cho chồng lên vai); hướng sau khớp đỉnh đầu, dùng chung tỉ lệ với hướng trước. Dán vào thân TRƯỚC khi biến dạng nên tóc chạy/đánh/đỡ/ngã/lăn cùng thân. Sheet vẫn 8x21 ô nên `game.js` không đổi. Chưa làm: mũ (10 bảng `goc-mu-*.png`), đổi tóc trong game. (Ghi chú cũ của bước này:) Tool cắt đầu từ các bảng tóc/mũ; **thay cả lớp đầu** (không cần khoét mặt hay canh mắt). Neo theo cằm + tâm đầu, thu theo bề rộng đầu gốc. Da mặt ảnh mới hơi khác tông thân: kiểm tra, chỉnh nhẹ nếu lộ.
3. ✅ Làm xong 06/12/2026, CHỜ DUYỆT: **GIÁP THÂN (giáp da)**, mặc lên thân, tự khớp.
   - **Thêm giáp mới = chỉ cần 2 ảnh, KHÔNG sửa code, không đo tay:** đặt `assets/nhan-vat/goc-giap-<ten>-nam.png|jpg` và `goc-giap-<ten>-nu.png|jpg` (1 hàng 3 mảnh theo thứ tự TRƯỚC, 3/4, SAU; nền xanh lá hoặc trong suốt; chỉ phần thân áo/giáp, không tay, không đầu), chạy `python3 tools/tao_than.py` => ra `than-nam-<ten>.png`, `than-nu-<ten>.png` (cùng lưới 8x21 như `than-nam.png`). Trong `game.js` chỉ thêm tên vào `ARMORS` và `ARMOR_NAMES` (nút Giáp / phím O đổi giáp để xem thử); mục nạp ảnh tự nạp theo `ARMORS`.
   - **Cách khớp (`Fig.put_armor`, `Fig.torso_metrics` trong `tools/tao_than.py`):** tool tự đo vùng thân gốc từng hướng (đáy vải `hem`, tâm gấu `cx`, bề rộng lớn nhất `maxw`). Tỉ lệ giáp = `maxw` thân hướng TRƯỚC / bề rộng mảnh TRƯỚC, cả 3 hướng dùng CHUNG tỉ lệ (nét viền, thắc lưng đồng đều); mỗi hướng đặt tâm mảnh ở `cx`, đáy giáp thấp hơn đáy vải gốc `ARMOR_HEM` = 9 px (gấu giáp trùm lên đầu chân, hở thì chỉnh số này; lớn quá thì thắc lưng xuống thấp, chân ngắn lại). Giáp thay đúng vùng THÂN + tay áo trong không gian nguồn (áo cũ và tay áo bị xoá, chỉ giữ bàn tay + bàn chân), dán TRƯỚC khi dán tóc (tóc buông phủ lên giáp), rồi cả hình qua MỘT phép biến dạng nên khớp mọi khung (idle, run, atk, guard, hurt, death, roll), không cắt rời, không khe hở.
   - Đã làm bộ **giáp da** (ảnh gốc `goc-giap-da-nam.png`, `goc-giap-da-nu.jpg`). Hạn chế đã thấy: đầu to che phần ngực của giáp nên khi đứng chỉ thấy từ thắc lưng xuống (đầu có tóc đè xuống cổ ~18 px, giống áo gốc); bàn tay (chỉ còn da, không tay áo) hơi mảnh, tay xa hướng 3/4 chỉ lộ một vệt da mảnh thì bỏ (`skin.sum() < 120`).
   - Việc tiếp theo cho giáp: người dùng duyệt trong game (nút Giáp), rồi mới làm mũ, găng, giày (cùng cách: thay đúng vùng của mình trong không gian nguồn).
4. Áp cùng chuyển động của thân cho đầu và giáp (idle, run, atk, guard, hurt, death, roll).
5. Thêm nút đổi tóc, mũ, giáp trong game để xem thử.

**Đã thử và bỏ:** đè bảng mũ cũ (chỉ có mũ) lên đầu rồi khoét khe mặt: mắt không khớp, phải dời/phóng mũ. Vẽ mũ/tóc trực tiếp lên đầu gốc (cách hiện tại) đẹp hơn nhiều.

## Sở thích của người dùng (nhớ để khỏi hỏi lại)
- Trả lời **tiếng Việt, ngắn gọn**. Mỗi bước phải được duyệt trong game rồi mới sang bước sau.
- **ChatGPT chặn ảnh có chữ "naked"/thân trần**: nhân vật vẽ sẵn đồ da thô sơ (đã chốt). Nền ảnh AI là xanh lá hoặc hồng, tool đều tách được.
- Nhân vật **giữ dáng 3/4**, 2 thân **nam và nữ** (nút tạm Thân/Cỡ). Hoạt hình thân làm bằng **co giãn nhẹ đoạn chân/tay** ("vừa đủ thấy nhúc nhích"), **không** nhờ AI vẽ từng khung. Riêng **tay** thì tách riêng theo nét khoanh của người dùng (xem mục TAY TÁCH RIÊNG); thân/chân vẫn là biến dạng mềm, không cắt rời.

## Quy ước làm việc
- Làm trên nhánh `the-gioi-mo`. Chỉ lấy code/luật/chỉ số cũ từ `main` khi thật cần.
- Sửa cái mới thì **bỏ cái cũ**, không giữ file cũ cho rối.
- **Mỗi bước phải được người dùng duyệt (xem trong game) rồi mới sang bước sau.** Không làm gộp nhiều bước.
- Hướng nhân vật: **trước, sau, chéo 3/4** (xem mục VIỆC TIẾP THEO). Muốn thêm hướng thì hỏi người dùng.
- Nút điều khiển: cần trái; phải gồm **Đánh, Lăn, Đỡ** (+ Kỹ năng theo THIET_KE.md).
- Ảnh trong `assets/` là bảng cần cắt, không dùng nguyên tấm.
- Tone dịu, không chói (xem THIET_KE.md). Màu được hạ khi nạp ảnh, chỉnh ở hằng `MUTE` trong `game.js`.
- Không vẽ/ép dáng nhân vật bằng code. Ảnh nhân vật và đồ do người dùng nhờ AI vẽ, mình chỉ cắt, ráp, đo điểm.

## HƯỚNG MỚI CHO NHÂN VẬT (người dùng chốt 05/12/2026)
**Bỏ thân chi tiết cơ bắp cắt từ ảnh AI, chuyển sang thân chibi đơn giản.** Lý do: thân cũ có 33 khung chi tiết, mỗi bộ giáp phải vẽ/đo lại cho cả 33 khung, không làm được "một lần". Nhân vật chỉ cao ~83 px nên chi tiết cũng bị mất. Đã thử biến thân nam thành nữ bằng code (ép dáng + tô áo váy): màu lạc tông, áo váy bóng, khung chạy bị lệch. **Bài học: không ép dáng/tô màu bằng code; màu lấy từ bảng màu game, không bão hoà, không đường sáng.**

### Game tham khảo (người dùng gửi 2 video quay màn hình)
- Nhân vật chibi: đầu to, mắt hai chấm, thân trần như hình nộm, tay chân ngắn, cao ~60 px trên màn hình điện thoại. **Mọi người chơi dùng chung 1 thân trần**; tóc và đồ mặc đè lên.
- Chạy: vòng ~8 khung, thân nảy nhẹ lên xuống, tay chân là nét ngắn đơn giản.
- Đồ (áo, quần, giày): lớp riêng phủ đúng thân từng khung. Mình đoán mỗi món có bộ khung khớp với thân chung (không đo lại khi thêm đồ).
- Tấn công: **vũ khí là hình riêng gắn vào tay và xoay thành vòng cung khi vung**, thân chỉ nhún. Vũ khí mới không cần vẽ động tác đánh riêng.

### Nguyên tắc kiến trúc (để thêm đồ KHÔNG phải căn chỉnh lại)
1. **Một thân trần chung** cho mọi nhân vật. Nam/nữ khác nhau bằng tóc và đồ (chưa chốt có cần 2 thân không; mặc định 1 thân).
2. **Một lưới khung chung**: mọi lớp (thân, đồ, đầu, tóc, mũ) cùng cỡ ô, cùng neo chân, cùng thứ tự khung. Lớp nào cũng vẽ theo một bảng mẫu có sẵn lưới.
3. **Thứ tự lớp** (dưới lên trên): thân -> quần/váy -> giày -> áo/giáp ngực -> găng/tay -> đầu -> tóc -> mũ. Vũ khí vẽ riêng (trước hoặc sau thân tuỳ khung).
4. **File điểm khớp `assets/nhan-vat/khop.json`**: đo MỘT lần cho từng khung: tâm đầu, bàn tay cầm vũ khí (x, y), cổ, bụng (cho nhịp thở), có thể thêm tay phụ. Đầu, tóc, mũ, vũ khí đều đọc file này nên không lệch.
5. **Đổi màu bằng code (tint)**: đồ vẽ 1 sheet màu xám/trung tính, game nhuộm màu theo lựa chọn, để 1 kiểu đồ có nhiều màu.
6. Thêm đồ mới = thêm 1 sheet ảnh + 1 dòng khai báo, **không sửa code, không đo lại**.

### Lỗi hay gặp ở nhân vật (phải tránh)
1. Vũ khí không nằm trong tay.
2. Sai tư thế / các lớp lệch nhau giữa các khung.
3. Bị lem (viền hồng sót, viền răng cưa).
4. Nhịp thở bị vết cắt.
5. Đứng yên mà nhân vật nhích qua trái/phải.
6. Đồ vẽ bóng, màu lạc tông so với thân và map.

## HƯỚNG MỚI (người dùng chốt 05/12/2026): GÓC NHÌN CAO, THÂN MỚI
**Nhân vật chuyển sang góc nhìn cao hơn (top-down xiên, giống game tham khảo): nhỏ, đầu to, thấy đỉnh đầu + mắt + tai.** Thân C1 cũ (dáng 3/4 thấp) đã BỎ, `than-nam.png`/`than-nu.png` đã làm lại, tool cũ (`cat_than.py`, `rig_chay.py`) và `goc-run-*` đã xoá. Ảnh gốc trong `assets/nhan-vat/` (nền xanh lá, có logo Gemini góc dưới phải, cần xoá khi cắt):
- `goc-than.png` = **thân trần mới**: 2 hàng (trên NAM, dưới NỮ) x 4 hướng (trước, nghiêng phải, sau, chéo 3/4 trước; chéo 3/4 chưa dùng).
- Bảng tóc/giáp cũ đã thay bằng bộ mới (xem mục VIỆC TIẾP THEO).
- Map/nhà/NPC hiện vẫn vẽ ở góc thấp (nhân vật mới nhỏ hơn NPC nhiều). Nếu người dùng muốn đổi góc cả game thì phải vẽ lại vật thể + NPC; chưa quyết.

## TIẾN ĐỘ BƯỚC C2 (05/12/2026, thân mới)
**Việc còn chờ duyệt từ trước:** (1) hỏi người dùng đã duyệt chạy nước rút, đánh, lăn, đỡ chưa (cho xem trong game; chưa có vũ khí/khiên nên đánh và đỡ mới là dáng người + vệt tạm). (2) hurt/death đã xong, chờ duyệt.
- **`tools/tao_than.py`** (thay cat_than.py + rig_chay.py): tách 8 hình từ `goc-than.png`, tạo `than-nam.png`, `than-nu.png`, `mau-luoi.png`. Chạy: `python3 tools/tao_than.py` (thêm `--xem` để ghi /tmp/xem_*.png xem khung chạy).
- **Lưới:** 8 cột x **21 hàng**, ô **128x144**, neo giữa thân x=64, đáy chân y=140, người đứng cao 104 px (vẽ ở tỉ lệ 0,5 => **cao 52 px thế giới**; SIZES 0.4/0.5/0.6). 21 hàng = **3 hướng** (0 xuống/mặt trước, 1 ngang quay PHẢI, 2 lên/lưng) x 7 hành động (idle 2, run 8, atk 3, guard 2, hurt 2, death 3, roll 4). Hướng trái = lật gương hướng ngang (chỉ lật khi nhìn ngang). Hàng trong game: `(pl.dir * DIR_ROWS + ANIM[name][0])`.
- **Kỹ thuật chuyển động: MỘT phép biến dạng mềm (cv2.remap) trên cả hình, KHÔNG cắt rời bộ phận** (cắt rời thì tay/chân bị khe hở khi phóng to, đã thử): nhún thân, nhấc chân, bước dài (hướng ngang nhân đôi bàn chân để có 2 chân bước), chúi người, đưa tay. Biên độ ở bảng `AMP` trong `tao_than.py` (px ảnh gốc ~300 cao). Có thể áp CÙNG phép biến dạng lên lớp giáp/tóc sau này (chưa thử).
### TAY TÁCH RIÊNG (người dùng yêu cầu 06/12/2026, thay cho "tay làm sao cũng được")
- Người dùng khoanh đỏ vùng tay trên `goc-than.png` (hàng nam, 3 hướng). Nét khoanh lưu ở **`assets/nhan-vat/khoanh-tay.png`** (ảnh nhãn: 1-7 = nam từ trái sang phải trước-T, trước-P, ngang, sau-T, sau-P, chéo-T, chéo-P; 8-14 = nữ, mình vẽ tương tự vì người dùng chưa khoanh nữ). Muốn đổi vùng tay thì sửa file này rồi chạy lại `python3 tools/tao_than.py`.
- **Không cắt ngay vai:** chỉ tách phần da tay/bàn tay trong vòng khoanh (+nét viền); vải áo ở lại với thân. Lớp tay được **kéo giãn** (trọng số 0 ở trên -> 1 ở bàn tay) nên không hở, thân chỗ tay bị khoét được vá bằng màu vải (hàm `Fig.build_arms`).
- Chuyển động tay (`Fig.pose`, `arm_render`): **chạy** = 2 tay quơ lên xuống ngược nhau (ngang: tay gần vung trước-sau, tay xa vẽ sau thân); **đánh** (3 khung) = giơ tay lên -> đấm thụt ra (xuống: phóng to về phía camera, lên: thu nhỏ ra xa, ngang: duỗi ra trước) -> thụt vô; tay đấm là tay phải nhân vật; **đỡ** (2 khung) = 2 tay giơ lên che trước người (ngang có thêm tay xa); **lăn** = tay co sát người. Biên độ ở `AMP` (`ARM_Y`, `ARM_X`, `ARM_UP`) và trong `pose`.
- **Sửa 06/12/2026:** lớp tay tách CẢ tay áo (da + vải trong 12 px quanh da; gấu áo/váy ở lại thân), chỗ thân bị khoét vá bằng màu vải kín; đỡ hướng ngang: tay giơ ngắn hơn, ít giãn, bỏ tay xa (khi chạy ngang và đỡ ngang cũng bỏ tay xa vì lòi ra như cái đuôi); nút Thương/Chết dời sang cột cạnh nút Cỡ (x = W-112) để không đè nút Đỡ/Lăn.
- **Sửa lần 2 (06/12/2026):** hướng ngang, chạy = tay XOAY CỨNG quanh vai (giơ lên - hạ xuống, không giãn); đánh = tay giơ cao (170°) -> bổ xuống (15°) -> thu về, tay nằm dọc không duỗi ngang cho dẹp (spec tay có thêm góc: `(tx, ty, s, góc)` trong `arm_render`). Đứng yên bấm đánh KHÔNG còn trượt (`pl.lunge` chỉ bật khi đang đẩy cần); hướng đánh khi không đẩy cần theo hướng đang nhìn (xuống/lên/ngang).
- **Chết (06/12/2026, bạn chốt): NGÃ VỀ TRƯỚC, ÚP MẶT, NẰM SẤP.** Hướng ngang: xoay 30°/72°/90° thuận chiều kim đồng hồ quanh bàn chân (đầu chạm đất phía trước), khung cuối hơi bẹp; hướng xuống: khung 1 dẹp lại gần camera, khung 2-3 lấy hình lưng/đầu (hướng lên) lật dọc rồi dẹp (`prone_front`); hướng lên: dẹp dần ra xa. Chỉnh ở nhánh `death` trong `Fig.frame()`.
- **Vá chỗ khoét tay (06/12/2026, sửa lỗi mất thắc lưng + lem):** màu vải nền phẳng lấy trung vị vải sạch sát vùng khoét, thắc lưng được chép mặt cắt (cả nét viền tối) kéo dài theo đường thẳng khớp đoạn còn thấy. Vẫn là vá bằng code, hơi phẳng; cách sạch nhất là nhờ AI vẽ thân KHÔNG tay (hoặc thân + tay riêng) rồi thay `goc-than.png`.
- Bố cục sheet không đổi (8 cột x 21 hàng, ô 128x144) nên `game.js` không phải sửa. hurt/death đã làm xong cùng kiểu.
- **CHẠY NƯỚC RÚT, KHÔNG LƯỚT:** khung chạy tính theo QUÃNG ĐƯỜNG đã đi chứ không theo thời gian: `RUN_STEP_PX = 7` trong `game.js` (mỗi khung = 7 px thế giới, 8 khung = 56 px/vòng, mỗi bước 28 px ~ nửa thân, ở tốc độ 200 px/s là ~29 khung/giây). Bụi tung ở khung 1 và 5 (`FOOT_FRAMES = 4`). Muốn bước ngắn/nhanh hơn thì giảm `RUN_STEP_PX`. Người dùng yêu cầu: nhịp phải nhanh như chạy nước rút để không thấy nhân vật lướt.
- **Hướng nhìn:** `setDir()` chọn xuống/ngang/lên theo cần điều khiển, có trễ 1,3 lần để đi chéo không giật; đánh và lăn cũng đặt hướng theo cần.
- Đã vẽ thật **idle, run, atk, guard, roll** (`REAL` trong `game.js`, `REAL_ACTS` trong `tao_than.py`). **atk** (3 khung): gồng lùi -> lao tới -> thu về; hướng xuống phóng to (lao về camera), hướng lên thu nhỏ (lao ra xa). **guard** (2 khung: hạ người, giữ khung 2 tới khi nhả; `ANIM.guard` không lặp): hạ thấp, tay co vào trước ngực, vệt chắn vẽ theo hướng nhìn. **roll** (4 khung): hướng ngang cuộn tròn xoay 4 góc, hướng xuống/lên lộn nhào (lật dọc); lăn lùi (`pl.rback`) phát khung ngược. **hurt** (2 khung: giật ra sau, tay vung lên) và **death** (3 khung: ngả ra sau rồi nằm ngang, xoay quanh giữa thân) đã vẽ thật từ 06/12/2026; game có nút thử Thương/Chết/Sống. Vệt chém tạm sẽ thay bằng vũ khí ở C6.
- Xong C2 khi: đi/chạy/lăn/đánh/đỡ mượt, chân đứng im khi đứng, không nhích.


## CÁC BƯỚC LÀM LẠI NHÂN VẬT (làm tuần tự, mỗi bước người dùng duyệt)
**Bước C0. Dọn nhân vật cũ. ✅ XONG 05/12/2026 (chờ duyệt).** Xoá hệ nhân vật cũ (xem "Việc dọn" cuối file). Game vẫn chạy bản xem map, nhân vật tạm là hình tròn đơn giản để test đi lại và va chạm. *Xong khi:* game mở được, không lỗi, không còn file nhân vật cũ.

**Bước C1. Chốt thân trần chibi (1 khung đứng). ✅ LÀM XONG 05/12/2026 (chờ duyệt cỡ).** Người dùng nhờ AI vẽ 1 hình thân trần chibi: đầu to, thân đơn giản, nhìn ngang quay mặt phải, nền hồng #FF00FF, nét viền đen dày, màu dịu. Mình đặt thử vào game ở zoom 0,5 và 1,0, so với NPC (NPC cao ~120-130 px, nhân vật phải nhỏ hơn NPC; dự kiến cao ~64 px thế giới, chốt ở bước này). *Xong khi:* người dùng ưng cỡ, tỉ lệ, nét.

**Bước C2. Bộ hoạt hình thân (lưới khung chung).** Chốt số khung tối thiểu: idle 2, run 8, atk 3-4 (thân nhún), guard 2, hurt 2, death 3, roll 4. Người dùng nhờ AI vẽ theo từng nhóm nhỏ, không gộp một ảnh lớn. Viết `tools/cat_than.py` cắt thành `assets/nhan-vat/than.png` (ô đều, neo hông ở giữa, neo đáy chân cố định), tạo luôn **bảng mẫu lưới trống** `assets/nhan-vat/mau-luoi.png` có đánh số ô để làm khuôn cho mọi lớp đồ sau này. *Xong khi:* đi/chạy/lăn/đánh/đỡ trong game mượt, chân đứng im khi đứng, không nhích.

**Bước C3. Đo điểm khớp một lần.** Tạo `khop.json` cho từng khung (tâm đầu, bàn tay, bụng). Viết tool vẽ điểm lên ảnh để kiểm tra bằng mắt. *Xong khi:* người dùng thấy điểm khớp đúng trên mọi khung.

**Bước C4. Đầu + tóc.** Dùng bộ tóc/mũ mới trong `assets/nhan-vat/` (xem mục VIỆC TIẾP THEO). Đầu và tóc đọc `khop.json`. Giữ nút Tóc (T), Đầu (Y) để test. Tóc dài tách phần sau lưng và phần trước vai (nếu cần). *Xong khi:* đổi tóc/đầu không lệch ở mọi khung.

**Bước C5. Hệ lớp đồ + 1 bộ thử.** Game vẽ nhiều lớp theo thứ tự ở trên, cùng lưới, mỗi lớp 1 sheet. Thử 1 áo, 1 quần/váy, 1 giày làm trên `mau-luoi.png`. Đổi màu bằng tint. *Xong khi:* 3 món ráp đúng ở mọi khung và thêm món thứ 4 không phải sửa code.

**Bước C6. Vũ khí.** Vũ khí là sprite riêng, vẽ 1 lần ở tư thế thẳng, gắn vào điểm tay trong `khop.json`, vung bằng xoay theo thời gian đòn đánh (atk1/atk2, ~0,31 s mỗi đòn). Thử với 1 kiếm. *Xong khi:* vũ khí luôn nằm trong tay, vung đúng nhịp, thêm vũ khí mới không phải đo lại.

**Bước C7. Bộ giáp đầy đủ.** Mũ, vai, ngực, váy, giày, găng. Người dùng nhờ AI vẽ từng nhóm trên `mau-luoi.png`. *Xong khi:* có vài bộ hoàn chỉnh, đổi bộ được trong game.

**Bước C8. Màn tạo nhân vật** (chọn đầu, tóc, đồ, màu; lưu localStorage hoặc tài khoản).

**Bước C9. Chức năng thật:** va chạm và bấm NPC để nói chuyện/nhận nhiệm vụ, nút Kỹ năng, kẻ địch + hit-box + sát thương (khung ra đòn lấy từ khung đánh), hiệu ứng đỡ thật.

## Thứ tự làm tổng
1. **Quảng trường trung tâm** ← xong.
2. **Thêm vật vào quảng trường** ← xong, đã làm lại lớn hơn. Tường bao liền khối (05/12/2026).
3. **Thêm NPC đứng yên** ← xong (05/12/2026), có nhịp thở, chưa có chức năng thật.
4. **Làm lại nhân vật theo hướng chibi** ← **C0, C1 xong. Đang ở Bước C2 với THÂN MỚI GÓC CAO (05/12/2026): đã có sheet thân nam/nữ 3 hướng với idle + chạy nước rút; còn atk, guard, hurt, death, roll.** Tóc và giáp mới đã có ảnh gốc, chưa ghép.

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

## Việc dọn (Bước C0, ĐÃ LÀM 05/12/2026)
- Đã xoá: toàn bộ `assets/nhan-vat/`, `assets/parts/`, 7 tool cũ trong `tools/` (thư mục `tools/` hiện trống). `game.js` đã bỏ ANIM/HAIRS/HEADS/BODIES/set*/nút Tóc-Đầu-Thân/POSES/PL_BELLY; nhân vật tạm là **hình tròn** (hàm `drawPlayer`), giữ nguyên di chuyển, va chạm, đánh/lăn/đỡ, bụi. Hằng mới: `ATK_T` (0,31s), `HURT_T`, `RUN_FPS`/`FOOT_FRAMES` (nhịp bụi chân, chỉnh lại ở C2), `PL_BODY_R`.
- Giữ lại, chưa xoá: `assets/dau.png`, `vu-khi.png`. (`assets/toc.png`, `giap.png`, `non.png` cũ đã xoá 06/12/2026.)
- Danh sách xoá gốc (tham khảo):
- **Xoá nhân vật cũ:** `assets/nhan-vat/` (than.png, than-nu.png, dau-*.png, toc-*.png, dau-neo.json, troc-sheet.png, goc.png), `tools/cat_nhan_vat.py`, `tools/cat_dau.py`, `tools/cat_toc.py`, `tools/tao_than_nu.py`, các ảnh gốc `troc.png`/`troc-chay.jpg`/`troc-lan.png` nếu còn. Trong `game.js` bỏ `ANIM`, `HAIRS`/`HEADS`/`BODIES`, `setHair`/`setHead`/`setBody`, nút Tóc/Đầu/Thân, `POSES`, `PL_BELLY`... (giữ cơ chế di chuyển, va chạm, đánh/lăn/đỡ, bụi).
- **Chưa dùng được, đợi quyết định:** `assets/dau.png`, `vu-khi.png` (ảnh AI cũ).
- `assets/parts/nho/parts.js`, `tools/cat_atlas.py`, `tools/tach_lop.py`, `tools/xu_ly_parts.py` là của hệ ráp nhân vật cũ (game không còn dùng): xoá.
- `assets/nen-dong-co.png`, `assets/vat-dong-co.png` chưa dùng (để dành cho vùng đồng cỏ).
