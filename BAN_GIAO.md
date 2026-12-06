# BÀN GIAO (cập nhật 06/12/2026: ĐÃ XÓA NHÂN VẬT CŨ, làm lại từ đầu)

> **Làm map: đọc thêm `THIET_KE_MAP.md`** (hiện trạng map, cách dựng, ý tưởng ranh giới bằng nước, kế hoạch các vùng, **mục 4a: quy hoạch vùng vòng tròn đồng tâm đã chốt**).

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


## 🚧 LỖI HAY GẶP: NHÂN VẬT ĐI XUYÊN TẾ ĐÀN (người dùng báo 06/12/2026, các Claude trước lặp lại nhiều lần)
**Lỗi:** làm tế đàn mới (rừng, đầm lầy, sa mạc, núi tuyết, núi lửa) mà chỉ đặt vài "chân chặn" nhỏ ở chân vật (kiểu `ALT2`) thì nhân vật đi xuyên được thân/nền/cột của tế đàn. Rừng rậm đã sửa (khối B1 + T, `THIET_KE_MAP.md` mục 2e), đầm lầy bị lại.
**CÁCH LÀM ĐÚNG (người dùng chỉ: làm giống cái bục ở quảng trường):** KHÔNG gom các chân chặn nhỏ rời rạc. Dùng MẶT NẠ theo toạ độ ảnh như `platBlocked()` (đầu mục va chạm trong `game.js`): đặt 1 hay vài elip/chữ nhật phủ KÍN toàn bộ phần "cứng" của tế đàn (nền tròn + vạc + cột + nấm + đá), chỉ chừa lối vào cố ý (nếu có). Sau khi làm PHẢI kiểm: đi vòng quanh tế đàn từ mọi phía (trước, hai bên, sau, chéo) và đi thẳng vào giữa bằng `window.__g.blocked` / Playwright, không được lọt vào đâu ngoài lối chừa. Đừng chỉ tin số đo chân.
**Làm cho MỖI VÙNG MỚI (sa mạc, núi tuyết, núi lửa...):** sau khi đặt tế đàn, dùng cùng cơ chế mặt nạ này + test BFS/dò điểm trước khi báo xong.
**TRẠNG THÁI SỬA ĐẦM LẦY (cập nhật mỗi lần đẩy):** [06/12/2026] CHƯA LÀM GÌ, mới ghi chú. Kế hoạch: viết hàm `altar2Blocked(x, y)` (mặt nạ elip nền tròn + khối cột tô-tem) cho 4 `TEDAN2`, gọi trong `blocked()` cạnh `platBlocked`, bỏ/giảm `ALT2`; đẩy lên; rồi test.

## 🗺️ QUY HOẠCH VÙNG: VÒNG TRÒN ĐỒNG TÂM (người dùng ĐÃ CHỐT 06/12/2026; MAP 540 + ĐỒNG CỎ VÒNG 54-89 ĐÃ LÀM, CHỜ DUYỆT TRONG GAME; ĐỌC TRƯỚC KHI LÀM RỪNG RẬM)
- Các vùng xếp **vòng tròn đồng tâm quanh quảng trường**, từ trong ra ngoài: quảng trường, đồng cỏ, rừng rậm, đầm lầy, sa mạc, núi tuyết, núi lửa. 4 con đường từ 4 cổng chạy xuyên qua mọi vòng. Người dùng dặn các vòng phải **cân đo bằng nhau** (đã chọn bề dày bằng nhau, 35 ô mỗi vòng). Quảng trường giữ nguyên cỡ hiện tại (người dùng bảo ổn).
- Từ rừng rậm trở ra, **mỗi vùng có 4 chỗ spawn boss** (20 chỗ), đặt ở 4 hướng chéo. Ảnh boss người dùng sẽ đẩy lên sau.
- Bán kính từng vùng (đơn vị ô, từ tâm map), toạ độ boss, kích thước map và kết quả test nằm ở **`THIET_KE_MAP.md` mục 4a**.
- **ĐÃ LÀM (06/12/2026, người dùng bảo "nâng lên 540 và sửa đồng cỏ trước"):** `COLS` = 540. Đồng cỏ gói vào vòng r 54 -> 89 ô: bờ nước ngoài ở ~87 ô (`R_MEADOW`, `shoreR` trong `game.js`, uốn 85..89; người dùng bảo "nâng lên 47" nên đi từ tường ra bờ 47-51 ô, commit `e22db41`), ngoài bờ tạm là BIỂN và `blocked` chặn đi (vì rừng rậm chưa làm). 6 ao (`PONDS`) đặt lại nằm trong vòng. `meadow()` rải trong ±90 ô và trong bờ, bỏ dải rừng dày viền map cũ. Đã đẩy trước (commit `6e6e545`) rồi mới test Playwright: không lỗi console; dựng ~1,5 s và 60 FPS (bằng bản cũ); số vật 2.763 (cũ 5.476); BFS: mọi ô đi được đều nối liền; chụp bờ 4 hướng + 4 ao ổn. CHƯA test: chạy lâu, điện thoại thật, độ dài đường đi, mật độ thú trong vòng nhỏ hơn. Đồng cỏ giờ NHỎ hơn bản 200 cũ (đi từ tường ra bờ 47-51 ô), nếu người dùng thấy chật thì chỉnh `R_MEADOW`/bề dày vòng (phải sửa cả bảng ở mục 4a).
- Việc tiếp theo khi làm rừng rậm: xem "Bước tiếp theo khi làm rừng rậm" trong mục 4a (thay biển bằng nền rừng, dải nước ranh giới + bến cạn ở 4 đường, chỗ boss ±75).
- Người dùng có vẽ sơ đồ tạm (hình tròn đồng tâm + 2 trục vàng) để minh hoạ cơ chế, không đúng tỉ lệ. Các số bán kính là đề xuất của Claude, người dùng đồng ý hướng chung (vòng tròn, bề dày bằng nhau, nâng map sẵn), chưa duyệt từng con số, nên người dùng đổi số thì sửa mục 4a.

## 🐊 ĐẦM LẦY (vùng 3, r 124 -> 159) - ĐÃ LÀM XONG PHẦN MAP + VFX (06/12/2026), CHỜ NGƯỜI DÙNG DUYỆT TRONG GAME (chi tiết `THIET_KE_MAP.md` mục 2f)
- **TRẠNG THÁI (cập nhật mỗi lần đẩy):** LẦN 3 (đã đẩy trước, rồi test Playwright Chromium: không lỗi console, ~60 FPS, đã chụp tế đàn ĐB / bến cạn / đường / vũng độc / bến gỗ, ổn). Sandbox lần này CÓ Chromium (`/opt/pw-browsers`): `python3 -m http.server 8767` + Playwright chạy được (KHÔNG dùng `pkill -f` trong cùng lệnh, nó giết luôn shell): đã thêm VFX đầm lầy trong `game.js` (khối `SV` ngay trước `FF_S`): bong bóng tím/xanh + khí độc ở 26 vũng độc và vạc 4 tế đàn (fx `'swp'` trong `drawFx`, `a.caul` = mặt vạc), chuồn chuồn (`updateSwamp`/`drawSfx`, chỉ khi người chơi r > 125 ô, tối đa 5 con, hover/lao). Khung ảnh `SV` đo bằng tách vùng. Chưa chỉnh: cỡ bong bóng `SV_BUB`, khí `SV_GAS`, chuồn chuồn `DF_S`, độ đậm khí. Chưa làm: bào tử/ánh sáng cộng quanh vạc, boss ở tế đàn (cần ảnh), chụp thử 3 tế đàn còn lại + điện thoại thật. Việc kế tiếp gợi ý: sa mạc (vùng 4, r 159 -> 194, tế đàn ±124) theo cùng khuôn (thay biển ngoài `shoreR3` bằng dải sông + bến cạn).
- LẦN 2 (đã đẩy + test Node): hàm `swamp()` trong `game.js` (ngay sau `jungle()`): 4 tế đàn `R7.tedan` (tỉ lệ `TED2_SC`, tây lật ngang) + 9 chân chặn theo số đo `ALT2`; ảnh vũng độc phủ lên `POOLS`; bến gỗ `DOCKS` (10, nhô ra mép hồ, mặt bến đi được, đã kéo dài tới đất); vòng đá/nấm/hoa quanh sân tế đàn; cây to (1.100), sậy dọc bờ hồ + quanh vũng, tầng thấp, vật cản, nấm nâu, sen nổi trên hồ. Vật dẹt dùng `FLATZ` (z = đỉnh vật). **Test Node:** không lỗi; D 8.044 vật, SOL 3.189; BFS bước 32 px: 4 tế đàn tới được (cửa sân + bậc thềm `spawn`), 10/10 bến gỗ nối với đất, 97,6% ô đi được ở vành đầm lầy nối liền. **CHƯA test:** trình duyệt (xem ảnh thật), hướng lật bến gỗ, cỡ vũng độc, vị trí `spawn` tế đàn, mật độ cây.
- (Lần 1, đã đẩy trước đó: NỀN + SÔNG RANH GIỚI + HỒ/VŨNG ĐỘC + VA CHẠM + NẠP ẢNH, đã test Node: map dựng không lỗi.)
- Quy trình người dùng dặn: ĐẨY LÊN TRƯỚC, TEST SAU; mỗi lần đẩy cập nhật mục này (đã làm gì / chưa làm gì / chưa test gì) để Claude sau làm tiếp nếu hết quota.
- **Công cụ test không cần trình duyệt: `node tools/kiem_thu_node.js`** (chạy game.js trong Node với môi trường giả, lấy `blocked`, `SOL`, `TEDAN2`...; `--map out.ppm` xuất ảnh bản đồ loại nền + ô chặn). Sandbox của Claude có thể KHÔNG có Playwright/Chromium, dùng cái này.
- Đã làm trong `game.js`: loại nền `SMUD 8, SWATER 9, SPURP 10, SGREEN 11` (ảnh `assets/map/dam-lay/nen.png`: hàng 0 bùn, hàng 1 nước đục, hàng 2 độc tím/xanh); `R_SWAMP`, `shoreR3` (bờ ngoài ~156); dải sông 5 ô ở bờ rừng (`shoreR2`) có bến cạn ở 4 đường; hồ `swWet` (nhiễu `lakeN` > `LAKE_T`, chừa đường/lối mòn/sân tế đàn); vũng độc `POOLS` (26 cái); `trailDist2` lối mòn tới tế đàn (cung r 138 -> 141,4); `TEDAN2` (±100, ±100) (id 5..8); `blocked` chặn hồ + vũng + biển ngoài; `onDock` (bến gỗ đi được, `DOCKS` còn rỗng). Khoá cache ô nền đổi sang có dấu phẩy (id nền 2 chữ số).
- Đã đo khung ảnh: `R6` (vật, sheet 6) và `R7.tedan` (sheet 7) khai báo xong trong `game.js`, chân vật `fp(R6...)` xong.
- **Còn phải làm (theo thứ tự):** (1) ĐÃ VIẾT (lần 2, chưa test) hàm `swamp()`; (2) VFX: ĐÃ VIẾT lần 3 (chưa test trình duyệt); (3) test Node (BFS đường đi, 4 tế đàn tới được, tế đàn không đi xuyên) + cập nhật `THIET_KE_MAP.md` (mục 2f, 4, 4a); (4) test trình duyệt khi có Playwright.
- Chân chặn tế đàn đầm lầy (phân số so với bề ngang tw / chiều cao th của ảnh sau khi nhân `TED2_SC` 0,46; [lệch x so với giữa, đáy cao, nửa rộng, sâu]): vạc [-0.0015,0.30,0.1295,0.34], tô-tem giữa [0,0.62,0.07,0.36], tô-tem trái [-0.277,0.54,0.05,0.43], phải [0.2815,0.50,0.05,0.45], nấm [-0.176,0.60,0.035,0.20] [0.135,0.64,0.03,0.20] [0.394,0.35,0.03,0.30], đá [-0.1385,0.12,0.054,0.16] [0.367,0.26,0.042,0.14]. Lật dấu lệch x nếu tế đàn bên tây (ảnh lật). Đã vẽ thử chồng lên ảnh, khớp.

## 🌲 RỪNG RẬM + 4 TẾ ĐÀN (06/12/2026, CHỜ NGƯỜI DÙNG DUYỆT TRONG GAME)
- **Quy trình người dùng dặn: ĐẨY LÊN GITHUB TRƯỚC, TEST SAU.** Đợt này làm đúng vậy (commit `06d9900` đẩy trước, rồi test Playwright, rồi chỉnh + đẩy lần 2).
- **Tế đàn = bục để spawn boss, mỗi vùng 4 boss = 4 tế đàn** (người dùng giải thích). Rừng rậm: 4 gốc cây khổng lồ có hang ở (±75, ±75) ô. `TEDAN[i]` có `x, y, spawn, arena` để code boss dùng. Ảnh boss người dùng sẽ đẩy sau. Các vùng sau (đầm lầy, sa mạc, núi tuyết, núi lửa) đã có sẵn `assets/map/<vung>/tedan.png`, làm tương tự (toạ độ ở `THIET_KE_MAP.md` mục 4a).
- Làm xong: vòng rừng r 89 -> 124 (nền 4 loại mới, vật `R4` 32 loại, VFX đom đóm/lá rụng/bào tử xanh/bụi mắt đỏ), dải sông ranh giới 5 ô + bến cạn ở 4 đường, lối mòn tới tế đàn, `blocked` dùng lưới không gian. **Chi tiết, chỗ chỉnh số, kết quả test: `THIET_KE_MAP.md` mục 2e.**
- Test: không lỗi console, ~57-60 FPS, BFS toàn bộ ô đi được nối liền, 4 tế đàn tới được, sông chặn đúng. CHƯA test: điện thoại thật, chạy lâu, cảm giác đi bộ ~78 ô từ đường tới tế đàn.
- Việc kế tiếp gợi ý: người dùng duyệt rừng trong game; rồi thú lao thẳng + boss ở tế đàn (cần ảnh), hoặc đầm lầy (vùng 3, r 124 -> 159) theo cùng khuôn: thay biển r ~121 bằng dải sông + bến cạn, nền mới, `tedan` (±100, ±100).

## ✅ Sửa lửa quảng trường (06/12/2026, CHỜ NGƯỜI DÙNG DUYỆT TRONG GAME)
- Lỗi người dùng báo: lửa đống củi trong vòng đá nằm lệch ra ngoài vòng; lò chưa thấy lửa. Nguyên nhân: lửa vẽ trước vật chứa nên bị che. Đã sửa z, đặt lửa giữa lòng vòng đá (riêng cho `RING_LUA_SC`), lửa đúng đáy hốc lò, thêm khói đuốc. Chi tiết ở `THIET_KE_MAP.md` mục 2c ("Sửa lỗi"). Đã chụp thử bằng Playwright (vòng đá, lò, đuốc), không lỗi console; chưa xem trên điện thoại.

## 🐦 Sửa nhịp đập cánh chim sẻ (06/12/2026, CHỜ NGƯỜI DÙNG DUYỆT TRONG GAME)
- Lỗi: chim bay chỉ giơ cánh lên chứ không đập xuống vì `vfx.png` hàng 1 không có khung cánh hạ (khung 0, 4, 5 đều cánh lên; 1, 3 chim đứng; 2 mổ đất). Cách sửa không cần ảnh mới: hàm `birdWing` trong `game.js` dùng khung cánh xếp (3) làm nhịp "cánh hạ", chu kỳ [4, 5, 3, 5] ở 12 khung/giây, kèm thân nâng lên + co dọc (0,90) lúc cánh hạ. Chỉ sửa chim, không đụng thỏ/bướm/gió/lửa. Chi tiết ở `THIET_KE_MAP.md` mục 2d.
- Đã đẩy lên trước (commit `34a6e54`) rồi mới test bằng Playwright (`index.html?dbg`, `window.__g.fauna`): chim bay, đứng vỗ cánh, bay ngắn đều chạy đúng chu kỳ [4,5,3,5], thân nâng 0-3,5 px và `sy` 1,04 -> 0,90 theo nhịp, không lỗi console. Chỉ mới xem ảnh tĩnh từng khung, CHƯA xem chuyển động thật trong game; khung 3 là chim đứng cánh xếp nên cánh không thật sự quét xuống dưới thân.
- Nếu người dùng thấy vẫn chưa giống đập cánh: làm thêm 2-3 khung chim CÁNH HẠ (cùng kiểu pixel, nền hồng) thêm vào `vfx.png` rồi đo lại khung `MDB.bird`, đưa khung mới vào chu kỳ trong `birdWing`.

## ✅ VFX đồng cỏ: chim sẻ, bướm, thỏ, gió (06/12/2026, CHỜ NGƯỜI DÙNG DUYỆT TRONG GAME)
- Dùng `assets/map/dong-co/vfx.png`. Code ở `game.js` mục "VFX đồng cỏ" (`MDB`, `updateMeadow`, `updateFauna`, `drawFauna`, `drawGust`); chi tiết hành vi và chỗ chỉnh số ở `THIET_KE_MAP.md` mục 2d. Chỉ chạy khi người chơi ở ngoài tường quảng trường.
- Chim sẻ mổ đất/nhảy rồi bay đi khi người chơi lại gần; thỏ ngồi/nhảy, thấy người thì chạy; bướm bay lượn; gió quét ngang màn hình mỗi 14-28 giây.
- Quy trình đợt này: đẩy lên trước (commit `8cb0ead`), rồi mới test bằng Playwright (`index.html?dbg`): không lỗi console; ra đồng cỏ sinh đủ bướm/chim/thỏ, chim mổ đất/nhảy, thỏ ngồi/nhảy, người chơi lại gần thì chim bay và thỏ chạy, gió quét ngang màn hình, vào lại quảng trường thì xoá hết; chụp cận cảnh không có viền hồng. CHƯA test: chạy lâu (vài phút), máy yếu/điện thoại thật, cỡ từng loài so với ý người dùng (chỉnh `BIRD_S`, `FLY_S`, `RAB_S`, `WIND_S`, `MD_N`).

## ✅ Vật đồng cỏ mới + VFX quảng trường (06/12/2026, CHỜ NGƯỜI DÙNG DUYỆT TRONG GAME, CHƯA TEST KỸ)
- **Gom assets** vào thư mục (`assets/map/quang-truong|dong-co`, `npc`, `hieu-ung`, `nhan-vat/dau.png`, `vu-khi`); xem sơ đồ ở `THIET_KE_MAP.md` mục 2b. Người dùng tự đẩy ảnh map vào `assets/map/...`.
- **Vật đồng cỏ mới:** `assets/map/dong-co/vat.png` thay cũ (44 vật). Đã đo lại khung `R3` (đổi tên vật: `cay1-4, bui1-2, buiQua, hoaDo/Tim/Trang/Vang/Hong, co1-2, huong, huongNho, hoaLy, quaXanh, quaDo, daRem1-2, da2-4, rao1-2, congVom, bienChi, rom1-2, gieng, chuong, xeHong, xeRom, thung, goc, namDo, bo1-2, boQua, boTim, boVang, boDo, boTrang`), chân vật `FP`, viết lại `meadow()` (chọn có trọng số `wp`). Bỏ cây khô, lau sậy, khúc gỗ, cành, xương, tàn tích vì ảnh mới không có.
- **VFX quảng trường:** `assets/map/quang-truong/vfx.png`. Lửa + khói + hào quang spawn + bồ câu, chi tiết ở `THIET_KE_MAP.md` mục 2c. Vật động giờ xếp theo y bằng `dyn` trong `render()`.
- **`assets/map/dong-co/vfx.png`** (chim sẻ, bướm, thỏ, gió): đã làm ở mục ngay trên (VFX đồng cỏ).
- **Chưa test trong trình duyệt sau khi thêm bồ câu/hào quang** (hết quota): đã chạy 1 lần, không lỗi console, thấy hào quang, lửa đuốc/chậu lửa, khói lò + đống lửa, bồ câu bay vào/đậu/bay đi đúng pha. Chưa xem kỹ: lửa trong miệng lò, bồ câu đậu ở khu khác, cảnh đồng cỏ có điểm nhấn dân dã (giếng/trại xe/cổng vòm). Người dùng duyệt trong game rồi chỉnh số.

## ✅ Đồng cỏ quanh làng + nâng map (06/12/2026, CHỜ NGƯỜI DÙNG DUYỆT TRONG GAME)
- **(Đã lỗi thời: map nay là 540x540 và đồng cỏ gói vào vòng r 54-89, xem mục "Quy hoạch vùng" ở đầu file; các con số dưới đây là của bản 200 cũ.)** **Map nâng 104 -> 200x200 ô** (`COLS`; 12.800 px). Quảng trường 80 ô vẫn ở tâm, đồng cỏ rộng ~60 ô mỗi phía. Người dùng bảo chỉ nâng vừa đủ làm đồng cỏ, khi nào làm thêm vùng mới nâng tiếp. Zoom tối thiểu/mở đầu 0.55.
- **Nền:** cỏ + nước lấy từ `assets/map/dong-co/nen.png` (hàng 0 cỏ, hàng 2 nước, cắt 60% trên để không dính bờ cát), đất + đá lát vẫn từ `assets/map/quang-truong/nen.png`. Loại nền thêm `WATER = 3`. Ô nền giờ dựng LAZY (`buildCells` trả hàm `(r, c)`), không dựng sẵn cả map.
- **Đường ra 4 cổng uốn lượn** khi đi xa tường (`roadOff`, `roadDist`), gần cổng vẫn thẳng. **6 cái ao** (`PONDS`, toạ độ ô so với tâm: tâm x, tâm y, bán kính x, y) có bờ đất; mặt ao chặn nhân vật (`pondQ < 0.78` trong `blocked`). Có mảng đất trống rải trong đồng cỏ.
- **Vật đồng cỏ:** `R3` = khung 32 vật trong `assets/map/dong-co/vat.png` (tấm số 3; cây to/nhỏ/khô, bụi, bụi quả, hoa 5 màu, nấm, đá, đá rêu, lau sậy, khúc gỗ, gốc cây, cành, xương, sọ, tàn tích). Hàm `meadow()` rải theo mật độ nhiễu: rừng dày ở nơi `forest()` cao + dải rừng viền map; bụi nhiều ở rìa rừng; đồng hoa mỗi đám 1 màu; nấm/khúc gỗ/cành dưới tán rừng; cụm đá (to ở giữa, nhỏ + đá rêu quanh); lau sậy quanh ao; vài tàn tích đá + xương xa làng. Dùng lưới không gian (`gFree`) để vật không đè nhau. Cây/đá/gốc/khúc gỗ chặn đường (chân vật `FP`), bụi/hoa/nấm đi xuyên được.
- Rải vật cũ của quảng trường (`scatter`) giờ chỉ nằm TRONG tường.
- Việc tiếp theo: chờ duyệt; sau đó đặt thú hiền ở đồng cỏ (chưa làm). Nếu cần thêm loại nền (đầm lầy, núi...) thì thêm số loại nền + hàng ảnh nền tương ứng.

## ✅ Quảng trường làm lại vật + va chạm + bục trung tâm (06/12/2026, CHỜ NGƯỜI DÙNG DUYỆT TRONG GAME)
- **Không còn xuyên vật:** mỗi vật có "chân" riêng (bảng `FP` trong `game.js`: bề ngang, độ sâu, hình elip/chữ nhật/vòm 2 chân). `put/add` tự đẩy vào `SOL`, `blocked()` kiểm tra `SOL` (trước đây chỉ có vòng tròn nhỏ quanh vài vật). Vật rải ngẫu nhiên loại đá/gốc cây/thùng cũng chặn; bụi cây, xương thì đi xuyên được. Vòm đá chỉ chặn 2 chân, đi lọt giữa. Vẫn dùng chân vật nên đi SAU vật thì vật che người, đi TRƯỚC thì không che.
- **Bục trung tâm (điểm nhấn):** phóng to `CENTER_W` 12 -> 20 ô. Người chơi KHÔNG đi vào vành đá/cột/sừng/xương, chỉ đi được: cầu thang phía Nam (lên/xuống) + bãi cát giữa bục. Mặt nạ `platBlocked()` tính theo toạ độ ảnh gốc 1536x1024 (elip chân bục (768,615,665,372); bãi cát elip (768,462,316,134); lối thang x 652-883 mở rộng dần tới 627-915 ở chân thang). `keyOut` giờ gắn `ox/oy` (điểm cắt) vào canvas để đổi toạ độ. **Chỉnh bục/thang: sửa các số trong `platBlocked`.**
- **Vẽ bục theo dải ngang 12 px**, mỗi dải tự xếp theo y => nhân vật trong bãi cát đứng trước vành/cột phía sau, sau vành phía trước, lên thang thì đúng chiều sâu.
- **Spawn:** giữa bãi cát (ảnh (768,472)), camera đặt sẵn ở đó. Đã kiểm: từ spawn đi tới được 4 cổng, 4 khu, cạnh 4 NPC; đi sang trái/lên thì bị vành chặn; giữ phím xuống thì đi hết cầu thang ra ngoài.
- **Bố cục vật viết lại cho bớt trùng lặp:** hàm `add(khung, x, y, tỉ lệ, {f: lật ngang, sh: bóng, nb: không chặn})` + `goods(x, y, n, seed)` (nhóm thùng/bình/hộp/cỏ khô/quặng khác nhau mỗi nơi). Mỗi khu dùng nhiều loại công trình khác nhau (chợ: sạp + lán vũ khí + giá da + giá treo + xe + đống lửa; lò rèn: lò 1/lò 2/lán rèn/đe/quặng/giá vũ khí/bia; dân cư: nhà/lều/hang + lửa chung + rào + giá phơi; công cộng: giếng + bảng tin + vòm đá + đài bia + hố lửa). Vật nhỏ rải theo CỤM (`scatter`, ~230 vật, mỗi khu một bộ vật riêng), không rải đều nữa. Nhiều vật lật ngang (`flip`) cho đỡ giống nhau.
- NPC đứng đúng chỗ cũ (trước bảng tin/đe/sạp/giếng), có vòng chặn riêng (`BLOCK`).
- Kiểm thử: mở `index.html?dbg` thì có `window.__g = {pl, cam, blocked, SOL, objs, keys}` để dịch chuyển nhân vật và dò va chạm bằng Playwright.
- **Còn lại / chờ người dùng góp ý:** các khu vẫn còn khá thưa so với diện tích 76x76 ô (kho ảnh vật chỉ ~60 loại); nếu muốn đông hơn cần ảnh vật mới (sạp khác kiểu, nhà khác kiểu, cây). Sạp chợ (`quan`) chỉ có 1 kiểu, đang trộn với lán `ren1`, giá da, giá treo để đỡ lặp.

## ✅ Sửa trang bị 06/12/2026 (đợt 2): giáp dung nham mới + 3 lỗi người dùng báo
- **Thay 2 ảnh giáp dung nham** (`assets/giap-nam/giap-dungnham-nam.png`, `assets/giap-nu/giap-dungnham-nu.png`; ảnh PNG kiểu ngang, KHÔNG có lỗ tay; thứ tự trước, ngang, sau). Tool `nv_trang_bi.py` giờ nhận cả `.jpg` lẫn `.png`.
- **Mũ lục bảo bị trong suốt (nhất là mặt sau):** do tool xoá mọi pixel gần màu nền kể cả mảnh ngọc xanh nằm TRONG mũ. Giờ `key()` chỉ xoá phần nền NỐI VỚI MÉP ảnh (hoặc mảng nền > 6000 px); mảnh xanh bên trong giữ nguyên.
- **Bộ vàng nữ (và sắt nam) mặt sau lỗi:** ảnh gốc có logo ngôi sao Gemini màu vàng nằm dưới/bên cạnh giáp, bị tính vào khung làm khung phình to nên giáp bị co lại/lệch. Giờ `trim()` bỏ các mảnh rời nhỏ (< 15% cụm lớn nhất).
- **Giáp vai gắn tay đúng:** khoá `_vai` trong `assets/trang-bi/trang-bi-chinh.json`, dạng `"<loai>_<nam|nu>_<truoc|ngang|sau>"`. Nhìn trước/sau: `{x, y, behind}` (x = độ rộng điểm gắn tay, mặc định 0.47; y mặc định 0.15; `behind: true` = tay vẽ SAU giáp nên giáp vai che đầu tay). Nhìn ngang: `{a, b, y}` (điểm vai tay gần/xa, hạ thấp xuống dưới vai). Đã khai báo: dungnham nam/nữ, lucbao nam/nữ (trước, sau), kimcuong nam, vang nam; dung nham ngang hạ tay xuống dưới giáp vai. Code ở `nhanvat.js` (biến `VAI` trong `draw`). Bộ nào có giáp vai mới thì thêm vào JSON, không sửa code. CHƯA khai báo: osidan, la nam, da/xuong/dong/sat (chưa thấy lệch). Chờ người dùng duyệt trong game.
- `trang-bi-chinh.json` không còn là `{}` nữa.
- **Đấm nhìn trước/sau làm lại (06/12/2026, người dùng thấy 'dị'):** trước đây tay móc chéo vào thân. Giờ trong `armNode` (nhánh `P.atk`, v != 1): lấy đà = tay hất ra ngoài + hơi nhỏ; ra đòn = tay ngắn lại, nắm đấm to lên, vào gần giữa ngực (nhìn trước, tiến về camera) hoặc nhỏ lại + nâng lên (nhìn sau, đi xa). Tay ra đòn (swing lớn) mới đấm hẳn, tay kia chỉ nhích. Khi đánh, tay giáp vai không vẽ sau giáp (`!P.atk` ở `vaiBehind`). Nhìn ngang giữ nguyên. Chờ duyệt trong game.
- **Đấm nhìn SAU làm lại (06/12/2026, người dùng chỉ thấy mình lắc, không thấy 2 tay):** nhìn sau tay ra đòn giờ giơ chếch ra ngoài ngang vai (`rot = -out*52°`), thấy rõ nắm đấm bên hông; lấy đà thì hạ thấp về phía camera. Lò xo tay CHỈ khi nhìn sau cứng hơn lúc đánh (k 1100, c 44 thay 380/19) để tay không trễ sau nhịp đòn. Nhìn trước KHÔNG đổi (người dùng đã duyệt). Chờ duyệt.
- **Tay hở khỏi thân (người dùng báo 06/12/2026, bộ lá):** điểm gắn tay mặc định 0.47 bề ngang chỉ hợp thân trần; mọi giáp đo được rộng ~0.40 (nhìn trước/sau). Giờ khi đang mặc giáp mà không khai báo `_vai` thì dùng 0.40 (`SX` trong `draw`). Đã chụp kiểm cả 10 bộ x nam/nữ x 3 hướng: tay sát thân.

## ✅ KHUÔN TRANG BỊ (giáp + mũ): ĐÃ LÀM 06/12/2026, CHỜ NGƯỜI DÙNG DUYỆT TRONG GAME
**Ý người dùng:** giáp = "thân", mũ = "đầu". Làm khuôn sẵn để sau này người chơi mặc đồ là THAY NGAY, không sửa code vẽ.
- **Cơ chế (`nhanvat.js`, class `Rig`):** giáp THAY sprite thân, mũ THAY sprite đầu (ảnh mũ đã gồm cả mặt). Tay/chân/vai/cổ giữ nguyên. API: `rig.setTrangBi(img, cat, chinh)` (game.js gọi lúc tải), `rig.equip('giap'|'mu', 'da'|null)`, `rig.equipList(slot)`, `rig.equipNext(slot)` (đổi tuần tự để thử). Đổi giới (nam/nữ) thì đồ tự đổi theo vì tên khung có giới.
- **Tự vừa khít:** ảnh trang bị được co/giãn cho vừa khung đầu/thân gốc (cùng giới, cùng góc nhìn) rồi vẽ qua đúng ma trận nén/xoay/nhún của thân/đầu, nên chạy/lăn/đỡ/thương/chết đều ăn theo. Hàm `fitEq`.
- **Chỉnh tay từng món (không đụng code):** `assets/trang-bi/trang-bi-chinh.json`, khoá `"giap_da_nam_truoc": {"sc":1.0, "dx":0, "dy":0}` (sc = nhân tỉ lệ; dx/dy tính theo bề ngang/cao khung gốc). Hiện là `{}` vì chưa thấy món nào lệch rõ.
- **Đóng gói:** `python3 tools/nv_trang_bi.py` (chạy ở gốc repo) đọc `assets/giap-nam|giap-nu/giap-<loai>-<nam|nu>.jpg` + `assets/mu/mu-<loai>.png`, tách nền xanh, thu 50%, ghi `assets/trang-bi/trang-bi.png` + `trang-bi-cat.json` (120 khung = 10 loại x 2 giới x 3 góc x 2 slot). **Thêm loại mới = bỏ ảnh đúng tên + chạy lại tool**; tool báo `!! CẦN XEM LẠI` nếu ảnh không tách đủ 3 góc. Mũ: hàng trên = nam, hàng dưới = nữ; cột = trước, sau, ngang. Giáp: trước, ngang, sau. Hướng nhìn ngang của ảnh trang bị trùng ảnh gốc nên không cần lật.
- **Sửa 06/12/2026 (người dùng báo bộ lá bị trong suốt):** tool cũ dùng `nv_key.key` xoá MỌI màu xanh nên lá (và lục bảo) bị xoá/tẩy xám. `tools/nv_trang_bi.py` giờ có hàm `key` riêng: tách theo MÀU NỀN THẬT lấy từ 4 góc ảnh (khoảng cách màu < 70) + xử lý viền, nên màu xanh của lá/lục bảo giữ nguyên. Tool cũ `nv_key.py` vẫn dùng cho thân/đầu/tay/chân (đừng sửa). Cũng gộp lỗi đánh máy tên file `giap-osidian-nam.jpg` về id `osidan` bằng `ALIAS` trong tool (không đổi tên file).
- **Nút thử trong game:** 5 nút thử (Thương, Chết, Nam/Nữ, Giáp, Mũ) xếp **1 hàng ngang trên cùng, canh phải** (người dùng yêu cầu 06/12/2026; Đánh/Lăn/Đỡ giữ nguyên chỗ cũ). `Giáp`/`Mũ` bấm để đổi tuần tự 10 loại rồi về trần; phím `U` = giáp, `I` = mũ (KHÔNG dùng `H`, đã là phím Thương). Số trên nút = thứ tự.
- **Đã thử (Playwright):** da, lá và lục bảo, nam + nữ, 3 hướng đứng yên: vừa, không lỗi console. CHƯA thử kỹ: chạy, lăn, đỡ, chết, nháy đỏ khi mặc đồ; 7 loại còn lại; giáp vai rộng (vai tay vẫn gắn theo thân gốc `SK1`/`SOCK`, có thể lệch lỗ tay áo nhìn ngang).
- **Việc tiếp theo:** người dùng duyệt trong game; chỉnh `trang-bi-chinh.json` món nào lệch; nếu vai giáp lệch thì thêm điểm gắn vai theo món; sau đó mới nối với hệ thống đồ/kho thật (người chơi mặc đồ -> gọi `rig.equip`).
- 2 file rác 1 byte `assets/giap-nu/Huhu` và `assets/mu/Hiha` (người dùng tạo để có thư mục): xoá khi tiện.
- Ảnh gốc 20 giáp + 10 mũ vẫn nằm trong `assets/giap-*`, `assets/mu` (~16MB, game KHÔNG tải, chỉ tool dùng). Cân nhắc dời ra ngoài khi đẩy bản chạy thật.


- **Nữ giống nam (06/12/2026, người dùng yêu cầu sau khi thấy giáp + mũ):** nữ nhìn béo, đầu lún xuống thân. Đã đổi `CFG.nu`: `hAy` 0.91 -> 1.00, `sB` 0.31 -> 0.30. Nam/nữ giờ cùng tỉ lệ. Ghi chú cũ "nữ giữ 0.91" ở dưới không còn đúng. Chờ duyệt. **Khe hở nhìn ngang (người dùng báo 06/12/2026):** nữ nhìn ngang có khe giữa cằm và thân, đã thêm `CFG.nu.hSy = 4.5` (hạ đầu CHỈ khi nhìn ngang, đơn vị, dương = xuống; nam không có). Nếu mặc mũ/giáp thấy vẫn hở/chồng thì chỉnh số này hoặc `dy` trong `trang-bi-chinh.json`.

## ⭐ TRẠNG THÁI NHÂN VẬT (06/12/2026): LÀM LẠI THEO HƯỚNG MODULAR (người dùng yêu cầu rõ trong chat)
Người dùng gửi bộ phận tách sẵn trên nền xanh #00FF00 (Đầu nam/nữ, Thân nam/nữ không tay, Tay trần, Chân trần), yêu cầu ghép bằng code và diễn hoạt bằng lò xo/easing (không cứng như cắt giấy). Lần này hướng ghép modular là THEO Ý NGƯỜI DÙNG (khác ghi chú cũ "bỏ hướng ghép").
- **Atlas:** `assets/nhan-vat/nhan-vat.png` + `nhan-vat-cat.json` (tên bộ phận -> [x,y,w,h]), đã tách nền xanh, khử viền xanh, xoá logo ngôi sao Gemini. Tạo bằng `tools/nv_key.py`, `nv_cat.py`, `nv_dong_goi.py` (cần ảnh gốc người dùng gửi). Tay/chân dùng hàng 1 của ảnh (hàng 2 giống hệt). Chưa dùng cột 4 (góc 3/4) của tay/chân.
- **`nhanvat.js`:** module `NV` (Spring, Easing, kf, Rig). 3 hướng (0 trước, 1 ngang, 2 sau; ngang lật bằng `face`). Chạy nước rút + Lăn + **Đỡ** + **nháy đỏ khi Thương** đã làm (07/12/2026). Đầu đã nâng lên (`hAy` trong `CFG`, 0.94; trước là 0.80 làm cằm đè hết ngực).
- **Thay đầu mới (07/12/2026):** BỎ đầu nghiêng 3/4 cũ, thay bằng bộ đầu mới (nam/nữ x trước, sau, ngang thật) người dùng gửi. Ảnh gốc lưu ở `assets/nhan-vat/dau.png` (nền xanh #00FF00; `dau.png` cũ là bảng biểu cảm không dùng, đã được thay). Atlas `nhan-vat.png`/`nhan-vat-cat.json` đã đóng gói lại bằng `python3 tools/nv_thay_dau.py assets/nhan-vat/dau.png` (chạy ở gốc repo, chỉ thay 6 phần `dau_*`, giữ nguyên thân/tay/chân). Đầu mới to hơn ~20% nên `sH` trong `CFG` giảm (nam 0.36 -> 0.292, nữ 0.30 -> 0.250) để cỡ đầu trên màn hình không đổi. Đã chụp thử 4 hướng nam/nữ trong game: đầu ngang khớp thân, không lỗi console. Người dùng muốn đầu hơi TIẾN TỚI và hơi CHÚI XUỐNG một chút (đừng hiểu nhầm là sửa lỗi ngược lại): đã chỉnh `HEAD_BACK` -0.08 -> -0.03, `hAy` 0.94 -> 0.91, thêm `HEAD_TILT` 0.07 rad (chỉ nhìn ngang). Chờ người dùng duyệt trong game, xem lại khi chạy/lăn/đỡ.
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
- Ảnh `assets/npc/dan-lang.png` (1024x1536), lấy cột trái, mỗi người 1 khung. Khai báo ở mảng `NPCS` trong `game.js` (mục "NPC đứng yên"): tên, vai trò, khung cắt, toạ độ ô (chân), tỉ lệ `sc = 0.36`, vị trí bụng `belly`, pha thở `ph`, màu dấu "!".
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
- `assets/hieu-ung/bui-chay.png` (4 khung), mục "Bụi chân" trong `game.js`: `puff()` tạo đám bụi. Chạy: mỗi lần chạm đất (2 lần/vòng chạy); lăn: 3 cụm lúc đạp đất, vệt mỗi 0,07s, 1 cụm lúc bật dậy. Đứng, đỡ hoặc bị vật chặn thì không có bụi. Khi đổi nhịp chạy ở C2 thì chỉnh lại thời điểm bụi theo khung chạm đất mới.

## Chuyển động đã chốt (giữ khi làm lại nhân vật, chỉ đổi khung ảnh)
- **Đánh:** 2 đòn nối (atk1 -> atk2 nếu bấm lại trong 0,3s sau đòn 1), mỗi đòn ~0,31s, lao tới theo hướng cần (hoặc hướng đang quay). Bấm lúc đang đánh/lăn thì lệnh được nhớ 0,4s.
- **Lăn:** 0,34s, ~250 px, nhanh rồi chậm dần, miễn sát thương 0,2s giữa lúc lăn (`pl.invuln`, nhân vật mờ nhẹ), hồi 1,5s (vòng tối trên nút), lăn theo hướng cần, không đẩy cần thì **lăn lùi** (giữ mặt, quay ngược). Bấm sớm khi sắp hết hồi (<=0,4s) thì được nhớ lệnh. Lăn cắt được đòn đánh/đỡ. Khi nhân vật nhỏ lại (chibi) thì giảm quãng lăn theo tỉ lệ (~2,5 thân người).
- **Đỡ:** giữ nút, đi chậm còn 45% (`GUARD_SLOW`). Chưa có sát thương nên chưa có hiệu ứng chặn thật.
- **Nhịp thở:** từ bụng xuống chân nằm im, từ bụng lên co giãn nhẹ quanh điểm bụng (không cắt sprite). Với thân chibi nhỏ thì có thể thay bằng nảy nhẹ cả thân; quyết ở C2.
