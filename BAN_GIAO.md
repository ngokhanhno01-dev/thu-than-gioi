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

## Sở thích của người dùng (nhớ để khỏi hỏi lại)
- Trả lời **tiếng Việt, ngắn gọn**. Mỗi bước phải được duyệt trong game rồi mới sang bước sau.
- **ChatGPT chặn ảnh có chữ "naked"/thân trần**: nhân vật vẽ sẵn đồ da thô sơ (đã chốt). Nền ảnh AI là xanh lá hoặc hồng, tool đều tách được.
- Nhân vật **giữ dáng 3/4**, 2 thân **nam và nữ** (nút tạm Thân/Cỡ). Hoạt hình thân làm bằng **co giãn nhẹ đoạn chân/tay** ("vừa đủ thấy nhúc nhích"), **không** cắt rời xoay (đã thử, bị cứng và hở), **không** nhờ AI vẽ từng khung. Tay làm sao cũng được.

## Quy ước làm việc
- Làm trên nhánh `the-gioi-mo`. Chỉ lấy code/luật/chỉ số cũ từ `main` khi thật cần.
- Sửa cái mới thì **bỏ cái cũ**, không giữ file cũ cho rối.
- **Mỗi bước phải được người dùng duyệt (xem trong game) rồi mới sang bước sau.** Không làm gộp nhiều bước.
- Nhân vật **chỉ có hướng ngang** (lật gương cho trái/phải), không có trước/sau. Muốn thêm hướng thì hỏi người dùng.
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

## ẢNH MỚI (người dùng chốt đổi 05/12/2026, chờ làm tiếp)
**Người dùng chuyển sang GÓC NHÌN CAO HƠN (top-down xiên, giống game tham khảo): nhân vật nhỏ, đầu to, chỉ thấy đỉnh đầu + mắt + tai.** Ảnh mới đã thay ảnh cũ trong `assets/nhan-vat/` (ảnh gốc nền xanh lá, có logo Gemini góc dưới phải, cần xoá khi cắt):
- `goc-than.png` = **thân trần mới** (THAY thân C1 cũ): 2 hàng (trên NAM, dưới NỮ) x 4 hướng (trước, nghiêng phải, sau, chéo 3/4 trước).
- `goc-toc.png` = bảng tóc (M1-M4 nam, F4-F6 nữ; **F7 sọ thú và F8 mặt nạ là MŨ**, tách sang lớp mũ). Mỗi kiểu 4 hướng; đầu để trống, cỡ đầu nhỏ hơn đầu thân mới nên phải thu cho khớp. Nhãn bị lặp (M2/M3/M4/F6) nên đặt lại tên khi cắt.
- `goc-giap-1.png`, `goc-giap-2.png` = bảng giáp (M1-M8, F1-F12 có trùng nhãn). **Vẽ ở góc thấp hơn thân mới, kèm da tay chân**, sẽ lệch: nên nhờ AI vẽ lại giáp TRỰC TIẾP trên thân mới, chỉ vẽ phần đồ.
- **`tools/cat_than.py` và `tools/rig_chay.py` còn viết cho thân CŨ** (2 hình nam/nữ nằm ngang, toạ độ vùng chân/tay). Phải viết lại cho thân mới. Sheet `than-nam.png`, `than-nu.png`, `goc-run-*` trong repo vẫn là của thân CŨ (game vẫn chạy bằng chúng cho tới khi làm lại).
- Chưa quyết: cỡ nhân vật 44 hay 52 px thế giới; dùng 4 hướng hay chỉ nghiêng + lật gương. Map/nhà/NPC hiện vẽ ở góc thấp, nếu đổi góc cả game thì phải vẽ lại.

## TIẾN ĐỘ BƯỚC C2 (05/12/2026)
**VIỆC TIẾP THEO (cho Claude sau):** (1) hỏi người dùng đã duyệt dáng chạy chưa (biên độ ở `LEG_SQ, STRIDE, BOB, ARM_SQ` trong `tools/rig_chay.py`, có thể tăng/giảm). (2) Làm tiếp các hành động còn lại cùng kiểu co giãn nhẹ, mỗi hành động 1 lượt rồi người dùng duyệt: idle (thân nhún 2 khung) -> atk (3 khung, thân nhún/nghiêng tới) -> guard (2) -> hurt (2, nghiêng ra sau) -> death (3) -> roll (4). Viết thêm hàm tương tự `build()` trong `rig_chay.py` (hoặc tool mới) xuất `goc-<hành động>-<nam|nu>.png` (+ `.cao`), chạy `tools/cat_than.py`, thêm tên hành động vào `REAL.nam/nu` trong `game.js`. (3) Sau khi xong C2: C3 đo điểm khớp (`khop.json`), v.v. theo danh sách bước ở trên. Lúc đẩy file nhớ **dùng token trong chat với git** (mục ĐỌC ĐẦU TIÊN).

- **Giữ dáng 3/4** (người dùng chốt), không vẽ lại nhìn ngang.
- **Đã xong hạ tầng:** `tools/cat_than.py` ghép các nhóm khung thành sheet `than-nam.png`, `than-nu.png` (lưới 8 cột x 7 hàng, ô 96x140, neo giữa thân x=48, đáy chân y=138, người đứng cao 128). Thứ tự hàng: idle 2, run 8, atk 3, guard 2, hurt 2, death 3, roll 4 khung. Sinh luôn khuôn `assets/nhan-vat/mau-luoi.png` (ô đánh số, đường chân, đỉnh đầu) cho mọi lớp đồ sau.
- **Cách thêm 1 nhóm:** người dùng gửi ảnh nhóm (các khung xếp 1 hàng ngang, nền xanh lá/hồng, cùng đường chân) -> lưu `assets/nhan-vat/goc-<hành động>-<nam|nu>.png` -> chạy `python3 tools/cat_than.py` (thêm `--cao roll=px` nếu nhóm không có khung đứng thẳng để đo tỉ lệ) -> thêm tên hành động vào `REAL.nam` / `REAL.nu` trong `game.js` -> xem thử, đẩy, người dùng duyệt. Nhóm chưa có thì sheet dùng khung đứng C1 và game dùng hiệu ứng tạm (nảy, xoay lăn, nằm chết).
- `game.js`: `ANIM` (hàng, số khung, khung/giây, lặp), `REAL`, `plAnim()`. Khung chạm đất để tung bụi: `FOOT_FRAMES = 4` (mặc định, chỉnh theo khung chạm đất thật khi có nhóm run). Ngoài ra atk1 và atk2 dùng chung hàng atk; vệt chém tạm sẽ thay bằng vũ khí ở C6.
- **Hướng làm mới (người dùng chốt 05/12/2026): KHÔNG nhờ AI vẽ từng khung, KHÔNG cắt rời xoay tay chân (đã thử, thấy cứng và để hở). Dùng CO GIÃN NHẸ đoạn chân/tay, đỉnh đoạn giữ nguyên (không có mối nối), "vừa đủ thấy nhúc nhích".** Tay làm sao cũng được.
- `tools/rig_chay.py` tạo `goc-run-nam.png`, `goc-run-nu.png` (+ `.cao`); `cat_than.py` cắt vào sheet. Chạy: `cd tools && python3 rig_chay.py && cd .. && python3 tools/cat_than.py`. Biên độ ở hằng `LEG_SQ, STRIDE, BOB, ARM_AMP` (đã TĂNG 05/12/2026: chân nhấc co 32%, đáy chân lệch 22 px ảnh gốc, thân nhún 12 px, tay đưa lên/xuống 16 px). **Sửa vết cắt (05/12/2026):** chân chồng lên thân `OV`=8 px và nhoè dần mép; đỉnh chân đi theo thân khi nhún (bàn chân bám đất); **tay không cắt rời nữa mà biến dạng mềm (`warp_arms`, cv2.remap)** nên không còn khe ở vai/gấu váy khi phóng to. CFG: vùng chân/tay đo trên `goc-than.png` (toạ độ crop). **REAL.nam/nu = ['run'] (xong, chờ duyệt).** Vệt mảnh ở gấu váy nam đã hết.
- Còn lại làm theo cùng kiểu co giãn nhẹ (hoặc vẽ nếu cần): idle, atk, guard, hurt, death, roll. Thứ tự đề xuất: idle (thân nhún) -> atk -> guard -> hurt -> death -> roll.
- Giáp: vì không cắt rời nên giáp vẫn cần khớp từng khung; có thể áp CÙNG phép co giãn lên lớp giáp (cùng vùng chân/tay) nên chỉ vẽ 1 ảnh giáp đứng rồi game/tool tự co giãn theo khung. Chưa thử; quyết ở C5.
- Xong C2 khi: đi/chạy/lăn/đánh/đỡ mượt, chân đứng im khi đứng, không nhích.

## KẾT QUẢ BƯỚC C1 (05/12/2026)
- Người dùng nhờ ChatGPT vẽ; ảnh "thân trần" bị chặn nên chọn **thân mặc đồ da thô sơ + quấn chân** (đầu trọc, mắt to, pixel art, nền **xanh lá** chứ không hồng). Ảnh gốc `assets/nhan-vat/goc-than.png` có 2 hình: trái = **NAM** (áo da vắt 1 vai), phải = **NỮ** (áo yếm). **Người dùng chốt: 2 thân (nam, nữ)** thay vì 1 thân chung.
- Tool C1 (`tach_than_c1.py`) đã bỏ, thay bằng `cat_than.py`; khung đứng C1 vẫn lấy từ `goc-than.png` làm khung tạm.
- Thân **đã mặc sẵn đồ da**, không xoá được bằng code: đồ/giáp sau này phải **che kín** bộ này (xem C5/C7).
- Hình đang quay **hơi chéo 3/4 sang phải**, chưa nhìn ngang hẳn; lật gương cho hướng trái. Nếu khi chạy thấy lạ thì nhờ AI vẽ lại nhìn ngang ở C2.
- Trong `game.js`: hằng `SIZES = [0.4, 0.5, 0.6]` (mặc định 0,5 => cao ~64 px thế giới, `sizeI = 1`), `SPR` (neo), `muteImg` hạ màu theo `MUTE.vat`. **Nút tạm Thân (phím U) và Cỡ (phím I)** ở góc phải trên để người dùng chọn nam/nữ và cỡ, nhớ bằng localStorage. Nút tạm này bỏ/đổi khi có màn tạo nhân vật (C8). Hoạt hình tạm: đứng nhún nhẹ, chạy nảy, lăn xoay cả thân, chết nằm ngang, đánh có vệt chém. Chờ C2 làm khung thật.
- Cỡ NPC: ~130 px thế giới (cao gấp đôi nhân vật). Nếu người dùng muốn nhân vật cao hơn thì tăng `sizeI`/`SIZES`.

## CÁC BƯỚC LÀM LẠI NHÂN VẬT (làm tuần tự, mỗi bước người dùng duyệt)
**Bước C0. Dọn nhân vật cũ. ✅ XONG 05/12/2026 (chờ duyệt).** Xoá hệ nhân vật cũ (xem "Việc dọn" cuối file). Game vẫn chạy bản xem map, nhân vật tạm là hình tròn đơn giản để test đi lại và va chạm. *Xong khi:* game mở được, không lỗi, không còn file nhân vật cũ.

**Bước C1. Chốt thân trần chibi (1 khung đứng). ✅ LÀM XONG 05/12/2026 (chờ duyệt cỡ).** Người dùng nhờ AI vẽ 1 hình thân trần chibi: đầu to, thân đơn giản, nhìn ngang quay mặt phải, nền hồng #FF00FF, nét viền đen dày, màu dịu. Mình đặt thử vào game ở zoom 0,5 và 1,0, so với NPC (NPC cao ~120-130 px, nhân vật phải nhỏ hơn NPC; dự kiến cao ~64 px thế giới, chốt ở bước này). *Xong khi:* người dùng ưng cỡ, tỉ lệ, nét.

**Bước C2. Bộ hoạt hình thân (lưới khung chung).** Chốt số khung tối thiểu: idle 2, run 8, atk 3-4 (thân nhún), guard 2, hurt 2, death 3, roll 4. Người dùng nhờ AI vẽ theo từng nhóm nhỏ, không gộp một ảnh lớn. Viết `tools/cat_than.py` cắt thành `assets/nhan-vat/than.png` (ô đều, neo hông ở giữa, neo đáy chân cố định), tạo luôn **bảng mẫu lưới trống** `assets/nhan-vat/mau-luoi.png` có đánh số ô để làm khuôn cho mọi lớp đồ sau này. *Xong khi:* đi/chạy/lăn/đánh/đỡ trong game mượt, chân đứng im khi đứng, không nhích.

**Bước C3. Đo điểm khớp một lần.** Tạo `khop.json` cho từng khung (tâm đầu, bàn tay, bụng). Viết tool vẽ điểm lên ảnh để kiểm tra bằng mắt. *Xong khi:* người dùng thấy điểm khớp đúng trên mọi khung.

**Bước C4. Đầu + tóc.** Dùng lại `assets/dau.png` và `assets/toc.png` (đầu to hợp chibi) nếu cỡ vừa; nếu không thì vẽ đầu/tóc mới theo thân chibi. Đầu và tóc đọc `khop.json`. Giữ nút Tóc (T), Đầu (Y) để test. Tóc dài tách phần sau lưng và phần trước vai (nếu cần). *Xong khi:* đổi tóc/đầu không lệch ở mọi khung.

**Bước C5. Hệ lớp đồ + 1 bộ thử.** Game vẽ nhiều lớp theo thứ tự ở trên, cùng lưới, mỗi lớp 1 sheet. Thử 1 áo, 1 quần/váy, 1 giày làm trên `mau-luoi.png`. Đổi màu bằng tint. *Xong khi:* 3 món ráp đúng ở mọi khung và thêm món thứ 4 không phải sửa code.

**Bước C6. Vũ khí.** Vũ khí là sprite riêng, vẽ 1 lần ở tư thế thẳng, gắn vào điểm tay trong `khop.json`, vung bằng xoay theo thời gian đòn đánh (atk1/atk2, ~0,31 s mỗi đòn). Thử với 1 kiếm. *Xong khi:* vũ khí luôn nằm trong tay, vung đúng nhịp, thêm vũ khí mới không phải đo lại.

**Bước C7. Bộ giáp đầy đủ.** Mũ, vai, ngực, váy, giày, găng. Người dùng nhờ AI vẽ từng nhóm trên `mau-luoi.png`. *Xong khi:* có vài bộ hoàn chỉnh, đổi bộ được trong game.

**Bước C8. Màn tạo nhân vật** (chọn đầu, tóc, đồ, màu; lưu localStorage hoặc tài khoản).

**Bước C9. Chức năng thật:** va chạm và bấm NPC để nói chuyện/nhận nhiệm vụ, nút Kỹ năng, kẻ địch + hit-box + sát thương (khung ra đòn lấy từ khung đánh), hiệu ứng đỡ thật.

## Thứ tự làm tổng
1. **Quảng trường trung tâm** ← xong.
2. **Thêm vật vào quảng trường** ← xong, đã làm lại lớn hơn. Tường bao liền khối (05/12/2026).
3. **Thêm NPC đứng yên** ← xong (05/12/2026), có nhịp thở, chưa có chức năng thật.
4. **Làm lại nhân vật theo hướng chibi** ← **C0, C1 xong. Đang ở Bước C2 (người dùng chốt GIỮ dáng 3/4, 05/12/2026): hạ tầng đã xong, đang chờ người dùng gửi từng nhóm khung vẽ.** Toàn bộ nhân vật cũ (thân chi tiết, thân nữ, nút Tóc/Đầu/Thân) đã xoá.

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
- Giữ lại, chưa xoá: `assets/dau.png`, `assets/toc.png`, `mat.png`, `giap.png`, `non.png`, `vu-khi.png` (đợi C4/C5).
- Danh sách xoá gốc (tham khảo):
- **Xoá nhân vật cũ:** `assets/nhan-vat/` (than.png, than-nu.png, dau-*.png, toc-*.png, dau-neo.json, troc-sheet.png, goc.png), `tools/cat_nhan_vat.py`, `tools/cat_dau.py`, `tools/cat_toc.py`, `tools/tao_than_nu.py`, các ảnh gốc `troc.png`/`troc-chay.jpg`/`troc-lan.png` nếu còn. Trong `game.js` bỏ `ANIM`, `HAIRS`/`HEADS`/`BODIES`, `setHair`/`setHead`/`setBody`, nút Tóc/Đầu/Thân, `POSES`, `PL_BELLY`... (giữ cơ chế di chuyển, va chạm, đánh/lăn/đỡ, bụi).
- **Chưa dùng được, đợi quyết định:** `assets/dau.png`, `assets/toc.png` (đầu 4 kiểu, tóc 36 kiểu: có thể dùng lại ở C4 nếu đầu to hợp chibi, nên giữ lại), `mat.png`, `giap.png`, `non.png`, `vu-khi.png` (ảnh AI cũ, không khớp, xoá khi có đồ mới).
- `assets/parts/nho/parts.js`, `tools/cat_atlas.py`, `tools/tach_lop.py`, `tools/xu_ly_parts.py` là của hệ ráp nhân vật cũ (game không còn dùng): xoá.
- `assets/nen-dong-co.png`, `assets/vat-dong-co.png` chưa dùng (để dành cho vùng đồng cỏ).
