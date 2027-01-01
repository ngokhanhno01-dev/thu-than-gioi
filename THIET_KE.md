# Kế hoạch game Spin of Crowns — bản tóm tắt
Cập nhật: 30/12/2026. Làm xong phần nào thì cập nhật file này.

## Ý tưởng (đã chốt)
- Online, phòng 8–10 người kiểu Đấu Trường Chân Lý. Mỗi người 100 máu, đấu luân phiên đến khi còn 1.
- Lối chơi như Slotbound: máy quay 3×3 ra lính. Góc nhìn ngang.
- Đồ họa pixel kiểu 9 Kings. Tự làm asset, không sao chép.
- Chơi trên điện thoại.

## Máy quay (đã chốt)
- Quay được lính của mọi tộc.
- Gom đủ 3 con giống nhau thì lên sao.
- 3 ô thẳng hàng cùng tộc: thưởng thêm vàng.
- Dùng vàng nâng cấp máy để tăng tỉ lệ lính bậc cao.

| Cấp | Giá | B1 | B2 | B3 | B4 | B5 |
|---|---|---|---|---|---|---|
| 1 | — | 80 | 20 | 0 | 0 | 0 |
| 2 | 10 | 60 | 30 | 10 | 0 | 0 |
| 3 | 20 | 45 | 33 | 20 | 2 | 0 |
| 4 | 36 | 30 | 35 | 27 | 7 | 1 |
| 5 | 56 | 20 | 28 | 32 | 16 | 4 |
| 6 | 80 | 15 | 20 | 30 | 27 | 8 |

Kinh tế (số tạm, chơi thử rồi cân): 10 vàng/vòng, thắng +2; quay 3 vàng, lượt đầu vòng miễn phí; lãi +1 mỗi 10 vàng, tối đa +5.

## Tộc và lính
| Bậc | Nhân | Thú | Tinh linh | Vong linh |
|---|---|---|---|---|
| 1 | Dân binh | Sói con | Đom đóm | Xương khô |
| 2 | Cung thủ | Chiến binh Lợn | Cung thủ lá | Xác sống |
| 3 | Lính khiên | Người Sói | Tư tế | Cung thủ xương |
| 4 | Kỵ sĩ | Gấu chiến | Vệ binh cây | Pháp sư tử linh |
| 5 | Đại tướng | Tù trưởng Voi | Nữ hoàng Rừng | Rồng xương |

## Buff tộc (mốc 2 / 3 / 5 loại lính khác nhau)
| Tộc | 2 | 3 | 5 |
|---|---|---|---|
| Nhân | +giáp cả đội | khoá 1 cột khi quay | toàn đội +sát thương, +giáp mạnh |
| Thú | +tốc đánh | hút máu | đồng đội chết thì cả bầy cuồng nộ |
| Tinh linh | hồi máu nhẹ | +tầm đánh | máy ra thêm ô Wild |
| Vong linh | 20% sống dậy | lính chết gọi xương khô | Rồng xương miễn phí mỗi trận |

## Trận đấu và kỹ thuật (đề xuất)
- Mỗi vòng khoảng 30 giây quay, sau đó đánh tự động. Lẻ người: đấu bản sao đội hình.
- Thua mất máu kiểu Đấu Trường Chân Lý: sát thương giai đoạn + số quân địch còn sống.
- Server giữ phòng, đồng hồ, kết quả quay, máu. Trận đánh gửi đội hình + seed, máy tự mô phỏng (tất định).

## Chưa chốt
- (Đã chốt tên: Spin of Crowns. Logo, icon app: assets/ui/)
- Công trình và phép trên máy quay.
- Số lính tối đa trên sân, hàng chờ, bán lính.
- Công nghệ server.

## Đã làm
- Logo, icon; màn chờ % → đăng nhập/đăng ký (xác nhận mật khẩu, nút xem) → sảnh. Tài khoản tạm lưu trên máy.
- 3 chế độ: đấu thường, xếp hạng (chờ online), đấu máy (bản thử game.js, 7 máy, tối đa 9 lính trên sân, hình khối tạm).

## Thứ tự làm
1. [ ] Bản thử đấu bot: máy quay, lên sao, buff tộc, nâng máy (hình khối tạm)
2. [ ] Cân số liệu
3. [ ] Online 8–10 người
4. [ ] Asset pixel, hiệu ứng

## Quy chuẩn vẽ lính (đã chốt 30/12: kiểu 16-bit)
Gửi prompt cho GPT/Gemini, đổi phần Character cho từng con; đính kèm sheet `nhan_3` làm mẫu phong cách.
```
Pixel art sprite sheet for a side-view auto battler. Character: medieval human shield soldier, blue tabard, steel helmet, round shield, short sword. Chibi proportions, facing right.
Low-resolution retro 16-bit pixel art, each character drawn as if 48x48 pixels then upscaled, large visible square pixels, limited palette of 16 colors, thick dark outline, flat cel shading, no anti-aliasing, no gradients, minimal details.
Strict grid: 4 columns x 2 rows, all cells equal size, landscape image.
Row 1: walk cycle with clearly different leg positions (left leg forward, passing, right leg forward, passing), slight body bobbing.
Row 2: attack, 4 frames (ready, wind up, strike, recover).
Same character, size and colors in every frame, feet on the same baseline, centered in each cell, generous empty space.
Solid flat #FF00FF background, no grid lines, no shadows, no text.
```
- Gửi file gốc, không gửi ảnh chụp màn hình.
- Tên file: `assets/units/<tộc>_<bậc>.png` (nhan, thu, linh, vong; bậc 1–5).
- Cắt bằng `tools/cat_sprite.py`, rồi thêm vào danh sách `SPR` trong `game.js`.
- Đã có: nhan_3 (Lính khiên). Còn 19 con.

## Lưu ý cho phiên Claude sau
- Người dùng làm trên điện thoại; trả lời tiếng Việt, ngắn gọn.
- Làm xong việc gì thì cập nhật file này. Không ghi token vào repo.
- Chạy: `index.html` (màn chờ, đăng nhập, sảnh) + `game.js` (đấu máy). Ảnh giao diện ở `assets/ui/`.

## Màn Đấu máy (làm 30/12)
- Bố cục (người dùng chốt, kiểu chia khu): cột trái máy quay + buff + quân; thanh trên; sân đóng khung; cột phải bảng máu. Các khu không đè lên nhau.
- Máy quay: 4 biểu tượng tộc + xu (mỗi loại 20%), 8 đường; đường xu +10 vàng; mỗi đường ra 1 lính tộc đó (bậc theo cấp máy) +1 vàng. Bấm cần gạc để quay (lượt đầu vòng miễn phí, sau 3 vàng).
- Đẩy: 1 lần/vòng, cột trượt xuống 1 ô, ô dưới vòng lên trên; chỉ trả đường mới tạo.
- Có hoạt ảnh: cần gạc, cuộn dừng lần lượt, đường thắng, lính rơi xuống sân, đạn, lính chết.
- Ảnh giao diện cắt bằng `tools/cat_ui.py`.
- Chuẩn bị 30s, thanh đếm ngược trên khung sân, hết giờ tự vào trận (không có nút Vào trận). Sau giây 25 khoá quay và đẩy.
- 5 độ hiếm ứng với bậc 1–5: Thường, Hiếm, Sử thi, Huyền thoại, Truyền thuyết. Cột trái hiện tỉ lệ cấp máy hiện tại và sau khi nâng.
- Tỉ lệ trúng kiểu gacha (ODDS trong game.js): trượt 35, 1 đường lính 45, 2 đường lính 8, đường xu 12; trượt 2 lượt thì lượt sau chắc trúng.
- Hàng chờ 8 ô kiểu TFT: kéo lên sân / cất / đổi chỗ; kéo sang cột máy quay để bán (bậc x 1/3/9 theo sao). Đầy thì khoá quay; con dư tự bán.
- Ghép: TỰ ghép khi đủ 3 con giống hệt (người dùng chốt, vì chỉ có 30s). Đầy hàng chờ mà con mới ghép được thì vẫn ghép, không bán.
- Tối đa 3 sao (★★★ = 27 con gốc): chỉ số x5,8, sức mạnh x11, giá bán hệ số x27. Chỉ lên 3 sao mới rung màn.
- Số lính ra sân: 5 ở máy cấp 1, +1 mỗi cấp, tối đa 9. Hết giờ sân còn chỗ thì tự đưa con mạnh nhất lên.
- Lúc chuẩn bị không hiện đối thủ tiếp theo (tên, tô đỏ trên bảng máu); vào trận mới hiện.
- Icon kiếm trên bảng máu (lúc chuẩn bị): những đối thủ có thể gặp vòng này (trừ 3 người gặp gần nhất), như TFT.
- Chờ người dùng test: tỉ lệ ra lính (ngẫu nhiên đều, tỉ lệ trúng, thao tác kéo trên điện thoại), nhịp trận, cỡ lính.

## Prompt vẽ giao diện trận (30/12, đã có đủ 4 ảnh)
Đính kèm `assets/ui/khung_bang.png` và `nut_chinh.png` làm mẫu phong cách. Nút, bảng, thanh tên dùng lại ảnh đã có.
Thứ tự: nền sân -> khung máy quay -> 4 biểu tượng tộc (theo đề xuất 4 tộc, chưa duyệt) -> biểu tượng nhỏ.

1. `assets/ui/bg_tran.jpg`
```
Pixel art battlefield background for a side-view auto battler mobile game, ultra-wide 20:9 landscape. Retro 16-bit style matching the attached UI frames. Flat open dirt and grass ground filling the lower 55% of the image, completely clear of objects so units can stand and fight there. Upper part: distant castle, mountains, a few war banners, calm sunset sky. Muted, low-contrast colors so small characters stand out. No characters, no UI, no text.
```
2. `assets/ui/khung_may.png`
```
Pixel art slot machine frame for a medieval fantasy mobile game, same wood and bronze style as the attached frames. Front view, perfectly straight, square image. A 3x3 grid of 9 equal square windows, each window a plain empty dark brown, separated by thin bronze bars. Small crown ornament on top. No symbols, no lever, no buttons, no text. Retro 16-bit, thick dark outline, flat shading. Solid flat #FF00FF background around the machine, no shadows.
```
3. `assets/ui/bieu_tuong_toc.png`
```
Pixel art icon sheet, 4 slot machine symbols in a strict 2x2 grid, all cells equal size, square image. Top left: Human, steel knight helmet with blue plume on a blue shield. Top right: Beast, orange wolf head. Bottom left: Elf spirit, green glowing leaf with a small light orb. Bottom right: Undead, white skull with purple glowing eyes. Each icon bold and readable at very small size, thick dark outline, flat cel shading, retro 16-bit, limited palette, same size, centered with generous empty space. Solid flat #FF00FF background, no grid lines, no shadows, no text.
```
4. `assets/ui/bieu_tuong_nho.png`
```
Pixel art UI icon sheet, strict 4 columns x 1 row, all cells equal, wide image. In order: gold coin with a crown stamp, red heart, bronze arrow button pointing down, hammer with an upward arrow (upgrade). Retro 16-bit, thick dark outline, flat shading, same size, centered. Solid flat #FF00FF background, no shadows, no text.
```

## Prompt lính bậc 1 (gửi người dùng 30/12, chờ sheet)
Dùng khung prompt ở "Quy chuẩn vẽ lính", đổi Character và Row 2: nhan_1 Dân binh (chĩa), thu_1 Sói con (cắn), linh_1 Đom đóm (bay, phóng đốm sáng), vong_1 Xương khô (kiếm gỉ, mắt xanh nhạt).
Lưu ý: tools/cat_sprite.py khử viền tím, lính có màu tím phải xử lý riêng hoặc vẽ trên nền xanh lá.

## VIỆC TIẾP (người dùng chốt 30/12)
1. Lên danh sách lính trước: mỗi tộc bao nhiêu Thường / Hiếm / Sử thi / Huyền thoại / Truyền thuyết. Người dùng duyệt xong mới vẽ (prompt bậc 1 ở trên tạm chờ).
2. Sau đó soạn prompt vẽ theo danh sách, cắt sheet, thêm vào SPR; rồi cân số liệu, làm online.
- Game đang hỗ trợ 1 lính mỗi tộc mỗi độ hiếm (NAME, RATE trong game.js); muốn nhiều hơn phải sửa dữ liệu lính.

## Danh sách lính — BẢN NHÁP, CHỜ DUYỆT (30/12)
Mỗi tộc 8 con: 2 Thường, 2 Hiếm, 2 Sử thi, 1 Huyền thoại, 1 Truyền thuyết (tổng 32). (*) = con mới. G = gần, X = xa.

| Bậc | Nhân | Thú | Tinh linh | Vong linh |
|---|---|---|---|---|
| Thường | Dân binh (G): đông người +công | Sói con (G): đánh nhanh | Đom đóm (X): né 20% | Xương khô (G): sống lại 1 lần, 30% máu |
| Thường | Lính ném đá* (X): 15% choáng | Khỉ ném đá* (X): ưu tiên địch yếu máu | Nấm con* (G): chết nhả độc | Đầu lâu lửa* (X): đốt cháy |
| Hiếm | Cung thủ (X): phát thứ 3 x2 | Lợn chiến (G): húc choáng đầu trận | Cung lá (X): làm chậm | Xác sống (G): đòn đánh gây độc |
| Hiếm | Lính giáo* (G): đâm xuyên 2 địch | Nhím gai* (X): bị đánh thì phản đòn | Vũ công kiếm* (G): né rồi phản công | Hồn ma* (X): giảm công địch |
| Sử thi | Lính khiên (G): chắn đòn cho hàng sau | Người Sói (G): hút máu | Tư tế (X): hồi máu đồng đội yếu nhất | Cung thủ xương (X): tên xuyên giáp |
| Sử thi | Mục sư* (X): tạo khiên cho đồng đội | Đại bàng* (X): bổ nhào hàng sau | Kỳ lân* (G): giải độc, choáng | Kỵ sĩ không đầu* (G): giết địch thì +công |
| Huyền thoại | Kỵ sĩ (G): xung phong đầu trận | Gấu chiến (G): dưới nửa máu thì cuồng nộ | Vệ binh cây (G): trói địch xung quanh | Pháp sư tử linh (X): gọi 2 xương khô |
| Truyền thuyết | Đại tướng (G): cả đội +công, +tốc đánh | Voi trưởng (G): giậm đất, choáng diện rộng | Nữ hoàng Rừng (X): hồi máu cả đội | Rồng xương (G): phun lửa lan 3 địch |

Code: game.js đang 1 lính mỗi tộc mỗi bậc, duyệt xong phải sửa NAME, RANGED, SPR (tên file cho con thứ hai cùng bậc) và thêm kỹ năng.

## Chốt 30/12: mỗi người 1 tộc (thay cho "máy quay được lính mọi tộc")
- Đầu trận mỗi người chọn 1 tộc, cả trận chỉ chơi tộc đó. Đấu hạng có cấm chọn.
- Về sau máy quay thêm biểu tượng: vũ khí, trang bị, may mắn lượt quay sau, thẻ hỗ trợ...
- Phần cũ cần làm lại (người dùng ĐÃ DUYỆT 30/12):
  - Biểu tượng máy quay: bỏ 4 biểu tượng tộc; đợt đầu dùng lính gần, lính xa, xu.
  - Buff tộc: mốc 2/3/5 -> 3/5/7 loại lính khác nhau.
  - Cấm chọn (đấu hạng): mỗi người bỏ phiếu, tộc nhiều phiếu nhất bị cấm; bằng phiếu thì quay ngẫu nhiên trong các tộc đang hoà. Nhiều người được chọn trùng tộc.
- Khi làm chỉ số: mỗi tộc có thế mạnh, thế yếu riêng và phải cân bằng.
- Làm Nhân tộc trước (30/12).

## Nhân tộc (30/12)
Buff (số loại lính khác nhau trên sân): 3 = +giáp cả đội; 5 = khoá 1 cột khi quay; 7 = cả đội +sát thương, +giáp mạnh.
Có 8 loại; đạt 7 cần máy cấp 3 (sân 7 ô).
File: nhan_1 Dân binh, nhan_1b Lính ném đá, nhan_2 Cung thủ, nhan_2b Lính giáo, nhan_3 Lính khiên (đã có), nhan_3b Mục sư, nhan_4 Kỵ sĩ, nhan_5 Đại tướng.
Prompt: đính kèm sheet nhan_3, gửi prompt đầy đủ (Quy chuẩn vẽ lính) cho Dân binh, các con sau gửi tiếp trong cùng cuộc chat: "Same style, grid, size and #FF00FF background as before. New character: ... Row 2: ..."
- nhan_1: peasant militia, straw hat, brown tunic with blue scarf, wooden pitchfork. Row 2: pitchfork thrust.
- nhan_1b: young stone slinger, blue hood, leather vest, sling and stone pouch. Row 2: swings sling and releases.
- nhan_2: archer, blue hooded tunic, wooden longbow, quiver. Row 2: draw and shoot, no flying arrow.
- nhan_2b: spearman, blue tabard, kettle helmet, long spear, no shield. Row 2: long two-handed spear thrust.
- nhan_3b: battle cleric, white and blue robe, golden staff. Row 2: raises staff, small golden glow.
- nhan_4: knight on armored horse, blue plume, blue caparison, lance. Row 1: horse gallop. Row 2: lance charge.
- nhan_5: grand general, gold trimmed plate armor, long blue cape, large greatsword, no helmet, grey beard, slightly bigger. Row 2: heavy overhead slash.

## Buff theo vai (người dùng yêu cầu 30/12) — thay buff 3/5/7; CHỜ DUYỆT chi tiết
Vai: tầm xa, cận chiến, sát thủ, đỡ đòn, hỗ trợ; thêm buff riêng của Truyền thuyết.
Đề xuất: 10 lính mỗi tộc (3 Thường, 3 Hiếm, 2 Sử thi, 1 HT, 1 TT), mỗi vai 2 con, đủ 2 con khác nhau thì kích hoạt.
- Cận chiến (+sát thương): Dân binh (Thường), Đại tướng (TT)
- Tầm xa (+tốc đánh): Lính ném đá (Thường), Cung thủ (Hiếm)
- Sát thủ (đầu trận nhảy ra hàng sau, đòn đầu x2): Trinh sát dao găm (Thường), Thích khách (Sử thi)
- Đỡ đòn (+máu, giáp): Lính khiên (Hiếm), Kỵ sĩ (HT)
- Hỗ trợ (cả đội hồi máu dần): Thầy thuốc (Hiếm), Mục sư (Sử thi)
- Truyền thuyết Đại tướng: có trên sân thì cả đội +công, +tốc đánh.
Bỏ Lính giáo. Prompt Nhân tộc ở trên chỉ còn đúng cho Dân binh, Ném đá, Cung thủ cho tới khi duyệt.

## Nhân tộc 18 con — ĐÃ DUYỆT 30/12 (thay mọi bản Nhân cũ). Làm xong Nhân để test trước
Buff vai: mốc 2 và 4 con khác nhau (sát thủ, hỗ trợ chỉ 3 con: mốc 2 và 3). (+) = đợt vẽ sau.
| Vai | Thường | Hiếm | Sử thi | Huyền thoại | Truyền thuyết |
|---|---|---|---|---|---|
| Cận chiến | Dân binh | Lính giáo | Kiếm sĩ | | Đại tướng |
| Tầm xa | Lính ném đá | Cung thủ | Lính nỏ (+) | Pháo thủ (+) | |
| Sát thủ | Trinh sát | Đạo tặc (+) | Thích khách | | |
| Đỡ đòn | Gác cổng (+) | Lính khiên | Vệ binh búa (+) | Kỵ sĩ | |
| Hỗ trợ | Lính cờ (+) | Thầy thuốc | Mục sư | | |

### Prompt đợt 1 (11 con; Lính khiên = assets/units/nhan_3.png đã có)
Đính kèm sheet nhan_3; prompt đầu đầy đủ theo "Quy chuẩn vẽ lính", sau đó "Same style, grid, size and #FF00FF background. New character: ... Row 2: ..."
File assets/units/: nhan_danbinh, nhan_nemda, nhan_trinhsat, nhan_giao, nhan_cung, nhan_thaythuoc, nhan_kiemsi, nhan_thichkhach, nhan_mucsu, nhan_kysi, nhan_daituong (.png).
- danbinh: straw hat, brown tunic, blue scarf, pitchfork; thrust
- nemda: blue hood, leather vest, sling; sling release
- trinhsat: light leather, blue bandana, two short daggers; quick double stab
- giao: blue tabard, kettle helmet, long spear; spear thrust
- cung: blue hooded tunic, longbow, quiver; draw and shoot
- thaythuoc: white apron, blue dress, satchel, herb bottle; raise bottle, green glow
- kiemsi: steel armor, blue sash, two-handed sword; wide slash
- thichkhach: dark navy cloak, hood, face mask, curved blade; leaping strike
- mucsu: white and blue robe, golden staff; raise staff, golden glow
- kysi: armored horse, blue plume, lance; gallop + lance charge
- daituong: gold trimmed armor, blue cape, greatsword, grey beard, bigger; overhead slash

## Đổi kiểu lính: TÍ HON (người dùng chốt 30/12)
Thay "48x48, Chibi" bằng: "tiny chibi unit, very big head, tiny body, about 2 heads tall, drawn as if 24x24 pixels then upscaled, limited palette of 10 colors, very few details". Prompt ngắn cho các con sau giữ nguyên. nhan_3 (kiểu cũ) cần vẽ lại theo Dân binh mới; không đính kèm nhan_3 làm mẫu nữa.

## Sheet Nhân tộc (30/12)
- Đủ 18 sheet tí hon (file gốc, 4x2, nền tím hồng) ở assets/units/nhan_toc/: danbinh, linhnemda, trinhsat, linhgiao, cungthu, linhkhien, thaythuoc, kiemsi, thichkhach, mucsu, kysi, daituong, linhno, phaothu, daotac, gaccong, vebinhbua, linhco.
- Việc tiếp: cắt sheet (tools/cat_sprite.py), sửa game.js (1 tộc, 18 lính, buff vai), test.

## Bản test Nhân tộc (30/12) — ĐÃ LÀM, chờ người dùng test
- Cắt 18 sheet bằng `tools/cat_nhan.py` -> assets/units/nhan/ (thay cat_sprite.py cho lính mới).
- game.js: 1 tộc, 18 lính (mảng U), cả máy cũng chơi Nhân. Buff vai 2/4 (sát thủ, hỗ trợ 2/3), kỹ năng từng con, hiệu ứng đánh vẽ bằng code.
- Vòng chân theo độ hiếm: trắng, xanh lam, tím, cam, đỏ.
- Máy quay: lính gần (cận/sát/đỡ), lính xa (xa/hỗ trợ), xu. Đường lính xa không có Truyền thuyết (ra bậc Huyền thoại).
- Khoá cột (người dùng chốt): mở khi có 2 con Hỗ trợ khác nhau trên sân. Nếu mở quá sớm thì nâng lên 3.
- Chỉ số, % buff là số tạm.

## Biểu tượng máy quay (30/12)
- 7 biểu tượng: 5 vai + xu + may mắn. Ảnh `assets/ui/icon_*.png`, cắt bằng `tools/cat_icon.py`.
- Đường vai: ra 1 lính đúng vai đó. Đường may mắn (8%): lượt sau chắc trúng, bậc lính theo máy cấp kế tiếp (số tạm). Hiệu ứng: chớp, rung, cỏ 4 lá rơi đến khi quay xong lượt may mắn.
- Đã vẽ, chưa gắn: icon_vukhi, icon_trangbi, icon_the (thẻ hỗ trợ) — chờ chốt công dụng.

## Sửa sau khi test (30/12, thay các ghi chú khoá máy cũ)
- Không còn khoá máy 5s cuối; quay/đẩy được cả lúc giao tranh. Lúc giao tranh không ghép, hết trận mới ghép.
- Đẩy: mọi đường ngang/chéo sau khi đẩy đều được trả.
- Sát thủ nhảy ra sau lưng địch. Đòn đánh có vệt nối, số sát thương; nhịp đánh chậm hơn 30%.

## Hiệu ứng nhỏ (30/12)
- Loé sáng khi lên sao (3 sao rung màn), viền nhấp nháy khi có 2 con giống nhau, âm thanh trận, quân thắng bay về bảng máu, màn "Bạn VS", xu bay về ví, bảng tổng kết cuối ván. Không làm tạm dừng (người dùng chốt).

## Vòng quái, đồ, máu (30/12) — chờ người dùng test
- Vòng quái: 1-3 slime, 8 người đá, 13 đàn sói, 18 chim (bổ xuống hàng sau), 23 gấu + 2 lợn rừng, rồng ở 28, 33, 38... Còn lại đấu người/máy. Chỉ số trong `MOB`, lịch trong `pve()`.
- Đồ: kiếm +25% sát thương, cung +20% tốc đánh, giáp +4 giáp, ngọc +30% máu. Kéo từ kho (góc trên trái sân) vào tướng, tối đa 3 món. Bán tướng thì trả đồ; ghép sao giữ tối đa 3, dư về kho.
- Quái chết thì rơi đồ (loại ngẫu nhiên). Máy được 1 món ngẫu nhiên sau mỗi vòng quái.
- Máu mất khi thua (người hoặc quái): sát thương giai đoạn (0/2/6/7/10/12/17/150) + 1 mỗi quân còn sống. Giai đoạn 1 = vòng 1-3, sau đó 5 vòng/giai đoạn (kết thúc bằng vòng quái); giai đoạn 8 từ vòng 34.
- Sprite: ảnh gốc `assets/units/quai_goc/`, cắt bằng `tools/cat_quai.py` -> `assets/units/quai/`, `assets/items/`.
- Mũi tên đẩy vẫn 1 lần/vòng.

## Chỉ số Nhân tộc, mana, kỹ năng (31/12) — chờ người dùng test
Thay các số tạm và nội tại cũ của bản test 30/12.
- Số liệu ở `nhan.js`: STATS (máu, công, đòn/giây, giáp, kháng phép, tầm, mana đầu/đầy), SKILL (18 chiêu), BUFF. Lên sao: máu, công, lượng hồi/khiên x1 / 1,8 / 3,2 / 5,8.
- Giáp/kháng phép: sát thương x 100/(100+giáp). Đòn của Mục sư, Thầy thuốc là phép.
- Mana: +10 mỗi đòn đánh, bị đánh cũng hồi; đầy thì tung chiêu, khoá mana 1 giây.
- Buff vai mốc 2 / 4 (sát thủ, hỗ trợ 2 / 3): Máu lửa (hút máu), Mưa tên (tốc đánh cộng dồn), Ám sát (chí mạng), Thành đồng (máu, giáp), Tiếp tế (mana mỗi giây cho cả đội).
- Ý riêng của game: THẾ TRẬN — 3 lính cùng vai thẳng hàng trên sân 3x3 (như máy quay) được +30 mana đầu trận; hiện nét đứt lúc xếp.
- TỬ CHIẾN (đổi 31/12, người dùng duyệt, học ý Overtime của ĐTCL): từ giây 25 đến hết trận (giây 40), mỗi giây cộng +10% sát thương và tốc đánh, -10% hồi máu và khiên (tối đa -70%). Thanh thời gian đỏ, hiện mức cộng dồn.
- Cột phải có 2 tab: Máu / Dame. Dame xếp hạng lính của mình theo Gây ra (cam vật lý, xanh phép), Chịu đòn, Hồi+khiên. Tổng kết cuối ván cộng dồn cả ván.
- Chạm lính (hàng chờ, sân, cả lúc đánh) để xem chỉ số và chiêu; chạm ô buff để xem mốc và lính.
- Giáp (đồ) thành +40 giáp, kháng phép. Quái và rồng chỉnh theo thang số mới.
- Mô phỏng 4000 trận 6 lính ngẫu nhiên 0 sao: đa số lính thắng 40-60%, Đại tướng khoảng 74% (Truyền thuyết, cần chơi thử xem có quá mạnh không).
- Chưa làm: lính 1-2-3 sao trong mô phỏng, đồ và buff mốc 4 chưa cân riêng.

## TỘC NHỎ (người dùng DUYỆT 31/12) — thay toàn bộ buff vai và thế trận theo vai ở trên. ĐÃ LÀM, chờ test
Vai (cận, xa, sát, đỡ, hỗ) chỉ còn dùng cho biểu tượng máy quay và cách đánh, không có buff.

### Luật chung, mọi tộc làm sau đều theo
- Mỗi tộc lớn có MỘT lối đánh riêng (Nhân: đội hình, phối hợp; Thú: bầy đàn, càng đánh càng hăng; Tinh linh: thiên nhiên, hồi phục, né; Vong linh: chết vẫn có ích).
- Mỗi tộc lớn chia thành nhiều tộc nhỏ; MỖI TỘC NHỎ CÓ MỐC RIÊNG (không dùng chung 2/4).
- Mỗi lính thuộc 1 hoặc 2 tộc nhỏ; có 1 tộc nhỏ độc nhất cho Truyền thuyết.
- Không dùng lại tên hay hiệu ứng buff của tộc khác. Học ý của Đấu Trường Chân Lý, không chép.

### Nhân tộc
| Tộc nhỏ | Mốc | Buff | Lính |
|---|---|---|---|
| Dân làng | 3/5 | Đông tay: (3) mỗi quân trên sân cho Dân làng thêm máu; (5) thêm cả công | danbinh, linhnemda, gaccong, thaythuoc, linhco, daotac |
| Triều đình | 2/4/6 | Quân lệnh: (2) hàng đầu thêm giáp; (4) khoá cột máy quay (thay luật 2 Hỗ trợ); (6) 3 quân Triều đình thẳng hàng được thêm mana (thay thế trận theo vai) | linhgiao, cungthu, linhkhien, linhco, trinhsat, daituong |
| Thánh điện | 2/4 | Lời thề: (2) dưới nửa máu được khiên; (4) khiên vỡ nổ ánh sáng | kiemsi, kysi, mucsu, thaythuoc |
| Công binh | 2/3 | Thuốc súng: (2) đòn đánh nổ lan; (3) đầu trận dựng ụ nỏ | linhno, phaothu, vebinhbua, gaccong |
| Lính đánh thuê | 3 | Treo thưởng: địch bị đánh trúng nhận thêm 20% sát thương từ cả đội; hạ được 35% rơi 1 vàng (tối đa 2/trận) | trinhsat, daotac, thichkhach |
| Thống soái | 1 | Cả đội thêm công và tốc đánh | daituong |

- Tên "Bóng đêm" đổi thành "Lính đánh thuê" (người dùng): để dành bóng đêm cho tộc sau. Đặt tên tộc nhỏ phải tránh đụng chủ đề của tộc lớn khác.

### Số đang dùng (xem TRAITS trong nhan.js, mk() trong game.js)
- Dân làng 3: +4% máu mỗi quân trên sân; 5: +6% máu, +3% công. Triều đình 2: hàng đầu +25 giáp/kháng; 6: +30 mana. Thánh điện: khiên 25% / 35% máu, nổ 150 phép (nhân theo sao).
- Công binh: nổ lan 30%; ụ nỏ 500 máu, 42 công (không tính vào máu mất). Thống soái +10% công, tốc đánh.
- Giả lập: buff nào cũng tăng tỉ lệ thắng; Công binh 3 và Thống soái mạnh nhất, theo dõi khi chơi thử.

### Icon tộc nhỏ (31/12) — người dùng DUYỆT, đã gắn vào game
- Phải ĐÚNG PIXEL ART của game, dạng ký hiệu để không trùng icon khác, Nhân tộc màu xanh lam.
- Ký hiệu: danlang (bông lúa), trieudinh (hoa bách hợp), thanhdien (chén thánh), congbinh (bánh răng), danhthue (túi tiền), thongsoai (nguyệt quế).
- Huy hiệu cờ đuôi nheo, ruột màu tộc lớn, viền xám / đồng / bạc / vàng.
- Vẽ bằng `tools/ve_toc.py` -> `assets/ui/toc/` và ụ nỏ `assets/units/quai/unno.png`. Tộc làm sau: cùng kiểu, đổi màu ruột.

## Bố cục màn đấu (31/12, người dùng sắp xếp) — thay bố cục cũ
- Huy hiệu tộc nhỏ: cột dọc nhỏ ở góc trên trái sân.
- Xếp hạng sát thương: góc trên phải sân, gọn (top 6), gồm quân mình (xanh) và đối thủ đang đánh (đỏ), tính theo từng trận; bấm tên để đổi Gây ra / Chịu đòn / Hồi+khiên, bấm mũi tên để thu gọn. Cột phải chỉ còn bảng máu.
- Nút nâng máy: ô vuông góc trên phải khu máy, trên cần gạc (▲ cấp mới + giá).
- Tỉ lệ: chỉ còn số %, màu theo độ hiếm, ngay dưới máy (bỏ tên và tỉ lệ cấp kế).
- Kho đồ: 18 ô cố định (6x3), KHÔNG cuộn (người dùng chốt). Quá 18 món thì ô cuối ghi +N. Kéo đồ vào lính, hoặc chạm đồ rồi chạm lính.

## Việc 1: pixel hoá phần vẽ bằng code (31/12) — ĐÃ LÀM, chờ người dùng duyệt
- `px.js`: hàm vẽ bám lưới ô (sân 2, máy quay 10, sao 1,5), chữ pixel giữ dấu tiếng Việt (VS, THẮNG/THUA). Hiệu ứng mới nên dùng các hàm này.
- `tools/ve_pixel.py` -> `assets/ui/px/`: khung thẻ, nút nâng máy, bảng sát thương, icon kiếm, thanh thời gian.
- Icon tộc giữ nguyên. Chữ sát thương/tên lính chưa đổi.

## Việc 2: ghép và tháo trang bị (31/12) — người dùng DUYỆT bảng, ĐÃ LÀM, chờ test
- Công thức và số: `ITEM`, `RECIPE` trong game.js. 4 gốc -> 4 món nhỏ (2 gốc giống nhau) -> 6 món lớn (2 nhỏ khác nhau). Không ghép 2 món nhỏ giống nhau.
- Ghép và mặc CHỈ BẰNG KÉO (người dùng chốt 31/12, chạm dễ nhầm): kéo lên đồ trong kho, hoặc lên lính. Chạm món đồ chỉ mở thẻ thông tin + công thức có icon (trong kho và trong thẻ lính).
- Tháo (người dùng chốt 31/12): thẻ lính gọn, có 3 ô đồ; chạm món > "Tháo" (lúc chuẩn bị, miễn phí, không tách lại). Thẻ hiện phía đối diện con lính.
- Đồ rơi gấp đôi (30 món đến vòng 28). Máy được 2 món mỗi vòng quái và biết ghép.
- Giả lập (6 lính, 1 bên thêm đồ, 600 trận): không đồ 53%, gốc ~70%, nhỏ ~85%, lớn 89-98%. Số còn cần cân khi chơi thử.
- Ảnh 10 món mới: người dùng đã vẽ (31/12), ảnh gốc `assets/items/goc/`, cắt bằng `tools/cat_do.py`.
- 6 món nhỏ lai (31/12, người dùng yêu cầu): 2 gốc KHÁC nhau -> Kiếm phong, Kiếm khiên, Nanh máu, Cung thiết, Cung linh, Khiên ngọc (số 20-25, số đề xuất, chưa cân). Lai + món nhỏ cũ -> 6 món lớn MỚI (số 26-31, người dùng chỉnh: không trỏ về món lớn cũ): công thức trong `RECIPE`. Hệ quả: 2 gốc khác nhau mặc chung 1 lính giờ tự ghép. Icon 12 món (6 nhỏ lai + 6 lớn): người dùng đã vẽ (31/12), ảnh gốc `assets/items/goc/lai.png`, `lailon.png`, cắt bằng `tools/cat_do.py`.

## Giá quay tăng dần (31/12, người dùng yêu cầu)
- Mỗi vòng: lượt đầu miễn phí, rồi 3, 4, 5... vàng (`SPIN_BASE`, `SPIN_STEP` trong game.js, mức tăng +1 là số tạm). Qua vòng mới tính lại từ đầu. Thay cho giá cố định 3 vàng.

## Khung máy quay theo cấp (31/12) — ĐÃ LÀM, chờ người dùng duyệt
- Ảnh gốc `assets/ui/goc/may_2..6.png`, cắt bằng `tools/cat_may.py` -> `khung_may_N.png` (đủ khung 1254, vẽ tại 0,0), `can_gat_N.png`, `de_gat_N.png`.
- Ô cửa khớp CX/CY nhờ nắn từng đoạn; cấp 6 bị kéo dọc/nén ngang nhiều nhất.
- Lên cấp: loé sáng + tia vàng (`G.upAt`).

## Thẻ hỗ trợ — NHÁP 2, CHỜ DUYỆT (chưa code)
Người dùng giải thích (31/12): thẻ hỗ trợ trên máy quay là hỗ trợ NHỎ, phụ thêm, cho người chơi thêm lựa chọn chiến thuật. Chọn theo đợt kiểu ĐTCL là "lõi", một thứ khác, chưa làm.
Đề xuất: đường 3 biểu tượng thẻ -> chọn 1 trong 2 thẻ; giữ tối đa 3; dùng 1 lần, kéo vào lính lúc chuẩn bị.
- Thường: Bánh mì (1 lính +15% máu trận này); Đá mài (1 lính +15% công trận này); Khiên gỗ (1 lính có khiên 20% máu đầu trận).
- Hiếm: Nước tăng lực (1 lính đầy mana đầu trận); Đổi quân (đổi 1 lính lấy lính khác cùng bậc); Lệnh đột kích (1 lính cận chiến nhảy ra hàng sau địch).
- Sử thi: Cờ mượn (1 lính thêm 1 tộc nhỏ tự chọn trong trận này); Quân lương (1 hàng +15% máu và công trận này).
- Huyền thoại: Bản sao (thêm 1 bản sao 1 sao của lính bậc 1–3 đang có).
- Truyền thuyết: Hịch xuất trận (cả đội đầy mana đầu trận).

### Thẻ thêm (người dùng yêu cầu nhiều lựa chọn hơn) — CHỜ DUYỆT
(T Thường, H Hiếm, S Sử thi, HT Huyền thoại, TT Truyền thuyết)
- Kinh tế: Túi xu T (+4 vàng); Heo đất H (sau 2 vòng nhận 12 vàng); Chiến lợi phẩm H (thắng trận kế +6 vàng); Bảo hiểm H (thua trận kế +8 vàng); Lãi đậm S (lãi vòng này x2, tối đa 10).
- Máy quay / tiến độ: Vé quay T (1 lượt miễn phí); Đẩy thêm T (thêm 1 lần đẩy vòng này); Phiếu thợ H (lần nâng máy kế -8 vàng); Cỏ bốn lá H (lượt kế chắc trúng); Hạ giá S (giá quay không tăng trong vòng này); Vận đỏ HT (lượt kế ra bậc như máy cấp kế tiếp).
- Sức mạnh: Giày nhẹ T (1 lính +15% tốc đánh); Giáp vá T (1 lính +20 giáp, kháng phép); Răng sói H (1 lính hút máu 15%); Tên lửa H (1 lính đòn đầu x2); Trống trận S (cả đội +10% tốc đánh); Thần hộ mệnh HT (1 lính chết lần đầu còn 30% máu).
- Đội hình / đồ / máu: Lính dự bị T (nhận 1 lính Thường); Chiêu mộ S (nhận 1 lính Sử thi); Đồ nhặt H (1 đồ gốc); Búa rèn S (biến 1 đồ gốc thành đồ gốc khác tuỳ chọn); Băng cứu thương H (+5 máu người chơi); Khiên vương HT (thua trận kế không mất máu).

## Thẻ hỗ trợ — NGƯỜI DÙNG DUYỆT, ĐÃ LÀM (chờ test). Thay các ghi chú "nháp" ở trên
- Code ở `the.js` (33 thẻ). Đường thẻ (icon_the) trên máy quay, 3 chọn 1; mỗi đường trúng thêm +1 lựa chọn (tối đa 5). Bậc theo tỉ lệ cấp máy (`RATE`).
- Giữ tối đa 3 (thẻ mới đẩy thẻ cũ nhất). Kéo vào lính / hàng / đồ; thẻ không cần đích thì chạm là dùng. Chỉ dùng lúc chuẩn bị.
- Tỉ lệ trúng đường thẻ khoảng 8% mỗi lượt, trượt giảm còn 24% (số tạm). Máy (bot) CHƯA dùng thẻ.
- Nút nâng máy: to hơn, chữ NÂNG MÁY, nhấp nháy vàng khi đủ tiền.

## Thẻ hỗ trợ sửa theo người dùng (31/12) — thay phần "giữ tối đa 3" ở trên
- Chọn là DÙNG NGAY, không giữ (kiểu giữ để dành cho LÕI). Thẻ cần mục tiêu: chọn xong chạm mục tiêu; hết giờ tự dùng lên con mạnh nhất. Quay trúng lúc giao tranh thì chọn ở lượt chuẩn bị sau.
- Thẻ vẽ pixel bằng canvas (`cardArt` trong the.js), font VT323 có dấu ở `assets/fonts/`, tranh mượn icon sẵn có.

## THẺ HỖ TRỢ = THẺ BUFF (31/12, người dùng chốt) — ĐÃ LÀM, chờ test. THAY MỌI ghi chú thẻ và khoá máy ở trên
- Không kéo, không chọn mục tiêu, không giữ hay tích thẻ. Trúng đường thẻ: bảng mở ngay, chạm 1 thẻ là áp dụng.
- Chuẩn bị 35s (`PREP`) = 30s quay + 5s cuối khoá (`LOCK`). Vào trận khoá quay và đẩy. Đang có bảng thẻ thì chọn xong mới quay tiếp.
- Hết giờ chưa chọn: áp dụng thẻ đầu tiên dùng được; không có thì +2 vàng.
- Số lựa chọn = 2 + số đường trúng (mọi loại đường), tối đa 5.
- Thẻ chiến đấu có tác dụng 1 trận (trận ngay sau đó), chỉ cho lính trên sân. Vàng, lính, đồ, máu, lượt quay nhận ngay.
- 33 thẻ, số tạm (xem `CARDS` và `cardStats` trong the.js).
  - Đổi quân (Hiếm): lính lẻ, 0 sao, bậc 1–2 ở hàng chờ (con yếu nhất) đổi thành lính ngẫu nhiên cao hơn 1 bậc.
  - Cờ mượn (Sử thi): 1 trận, tộc nhỏ đang thiếu đúng 1 để lên mốc được +1 (nhiều tộc thì tộc đông nhất).
  - Búa rèn (Sử thi): món gốc đầu tiên trong kho thành món nhỏ cùng loại.
  - Cả đội: Bánh mì +8% máu; Đá mài +8% công; Nước tăng lực +30 mana; Trống trận +10% tốc đánh; Hịch đầy mana.
  - Hàng đầu: Khiên gỗ (khiên 20% máu); Giáp vá (+20 giáp, kháng).
  - Lính xa: Giày nhẹ (+12% tốc đánh); Tên lửa (đòn đầu x2). Lính gần: Răng sói (hút máu 12%).
  - Tự chọn mục tiêu: Đột kích (lính gần mạnh nhất, trừ sát thủ); Hộ mệnh (lính mạnh nhất); Quân lương (hàng đông nhất); Bản sao (ngẫu nhiên 1 lính bậc 1–3).
- Không đưa ra thẻ vô dụng hoặc buff đã có. Hàng chờ đầy: thẻ cho lính bị mờ, không tự bán.
- Sửa lỗi có sẵn ở `roll`: kết quả 2 đường hiếm hay ra sai (tới 37%), nay thử tối đa 100000 lần.
- Thẻ đã lấy (chọn tay hoặc tự chọn khi hết giờ) gộp thành 1 chồng bài ở góc dưới phải sân: tranh thẻ mới nhất + số lượng. Giữ đến hết vòng. Được +2 vàng thay thẻ thì không tính.
- Chạm chồng bài: hiện tất cả thẻ của vòng (nhiều quá thì vuốt). Chạm lần nữa hoặc chạm chỗ khác để đóng. Chỉ để xem.
- Lính nhảy ra sau địch có thể bị chồng bài che một phần. Code và CSS nằm trong the.js.
- Không có nút bỏ thẻ. Bảng mà không thẻ nào dùng được thì tự đóng, cộng 2 vàng.
- Máy (bot) chưa dùng thẻ.

### Khi làm online
- Server quyết: kết quả quay, danh sách thẻ, thẻ được chọn, lính/đồ ngẫu nhiên, vàng, máu, đồng hồ.
- Trận đánh còn dùng `Math.random` và bước thời gian theo khung hình: phải đổi sang seed và bước cố định thì mới tất định.

## HIỆU ỨNG (31/12) — pixelfx (MIT) https://github.com/patch-gg/pixelfx
- Xuất thành dải ảnh trong `assets/fx` (kèm giấy phép), không chạy code thư viện lúc chơi. Vẽ bằng `anh()` trong game.js.
- Nổ lửa/vàng: small-explosion. Lính chết, sát thủ nhảy: poof. Lên sao: level-up (bỏ chữ). Chọn thẻ: collect-burst ở chồng bài. Thắng trận: confetti.
- Kỹ năng: vòng mana khi tung chiêu; chém, đâm, xiên, dậm đất dùng ảnh pixelfx (`CHIEU_FX`).
- Giao diện (CSS trong index.html): thẻ bật lên lần lượt, thẻ Huyền thoại trở lên phát sáng, nút lún khi bấm, bảng kết quả bung ra. Tắt khi máy bật giảm chuyển động.

## Kỹ năng chủ động / bị động (31/12, người dùng đề xuất) — ĐÃ LÀM, chờ test. Thay phần kỹ năng của 9 con dưới đây
- 9 bị động (không có thanh mana): danbinh, linhgiao, cungthu, trinhsat, daotac, gaccong, kiemsi, linhno, mucsu. 9 con còn lại giữ chủ động.
- Mô tả và số: `SKILL` (cờ `passive`) trong `nhan.js`; hiệu lực trong `mk()` và `attack()` trong `game.js`. `STATS` mana đầy = 0 là bị động.
- Thẻ Nước tăng lực, Hịch xuất trận chỉ hiện khi có lính chủ động trên sân. Cộng mana từ đồ, thế trận không tác dụng lên lính bị động.
- Giả lập 6000 trận (6 lính, 0 sao, không đồ, không thẻ): các con thắng 38–64%, riêng Đại tướng khoảng 73% (như trước khi sửa).
- Lính mới sau này: tộc nhỏ nên có cả chủ động lẫn bị động.
- Hiệu ứng: xem `CLAUDE.md`.

## Hiệu ứng bậc hiếm, thanh mana, buff mạnh theo sao (31/12, người dùng yêu cầu) — ĐÃ LÀM, chờ test
- Sửa lỗi: thanh mana bị thanh máu vẽ đè nên không thấy.
- Huyền thoại, Truyền thuyết tung chiêu: rung sân, tên chiêu in hoa theo màu bậc, hiệu ứng pixelfx lớn (`assets/fx`): Đại tướng holy-pillar (`cot`) + smite (`set`) + ground-slam (`dia`); Pháo thủ big-explosion (`bung`); Kỵ sĩ ground-slam + sunburst (`sang`).
- Ụ nỏ: máu, công x (1 + 0,4 mỗi sao của Công binh trên sân), tối đa x5,8; hiện sao.
- Thống soái theo sao Đại tướng 0/1/2/3: công, tốc đánh +25/35/50/70% (cũ +10%), khiên đầu trận 10/15/20/30% máu. Giả lập 0 sao: Đại tướng thắng khoảng 78% (trước 73%).

## Cột máu kiểu ĐTCL (31/12, người dùng yêu cầu) — ĐÃ LÀM, chờ test
- Mỗi hàng: tên, số máu, thanh máu (xanh > 60, vàng > 30, đỏ). Chưa dùng chân dung: để khi làm thông tin tài khoản, ảnh đại diện (người dùng chốt). Xếp theo máu, đổi hạng thì trượt; hàng mình viền vàng, đối thủ viền đỏ, có icon kiếm khi có thể gặp, bị loại thì xám.
- Mất máu: số `-N` hiện ngay trên hàng đó (sửa lỗi số cũ vẽ trên sân bị cột máu che). Code `side()` trong `game.js`, CSS `#hps` trong `index.html`.

## Qua nhà người khác (31/12, người dùng yêu cầu) — ĐÃ LÀM, chờ test
- Chạm một hàng ở cột máu: xem sân người đó (lính, sao, đồ, huy hiệu tộc; chạm lính để xem chỉ số). Chạm lại hàng đó, hàng "Bạn" hoặc nút "Về nhà" để về. Vào trận thì tự về.
- Chỉ xem. Hàng chờ cũng đổi sang của họ (lính dư ngoài sân, tối đa 8 con mạnh nhất). Máy quay của mình vẫn quay được; muốn xếp quân thì về nhà.
- Hiện máy chưa có trận riêng nên lúc nào cũng thấy đội hình đứng yên. Khi làm online: xem được trận đang đánh của người khác.
- (31/12, người dùng yêu cầu) Nút "Về nhà" nằm giữa phía trên sân. Đang đánh mà xem đúng đối thủ: thấy trận từ phía nhà họ như ĐTCL (lật gương, quân mình ở bên phải); đang ở nhà họ lúc vào trận thì không bị kéo về. Người khác không phải đối thủ: vẫn đứng yên vì máy chưa đấu trận thật với nhau.

## Máy đấu thật với nhau, sân nhà / sân khách (31/12, người dùng duyệt) — ĐÃ LÀM, chờ test. Thay ghi chú "lật gương" và "máy chưa đấu thật" ở trên
- Vòng đấu người: các máy ghép cặp (lẻ thì đấu bản sao, bản sao thua không mất máu) và đánh bằng cùng bộ máy trận (`pairBots`, `runBattle`, `inBattle` trong game.js). Máu trừ khi trận đó xong. Máy không dùng thẻ.
- Mỗi cặp một sân: chủ nhà bên trái, khách bên phải. Mình ngẫu nhiên 50/50 sân nhà hoặc sân khách; đầu trận phe khách chạy sang.
- Chạm ai ở cột máu thì xem đúng trận của người đó (phe người đó thanh máu xanh). Đang xem trận chưa xong thì game đợi xong mới qua vòng.
- Vòng quái: máy không đánh quái thật, qua xem thấy đội hình đứng yên.

## Khung viền 16-bit (31/12)
- Mọi khung chứa chữ (ô vàng/máu, vòng, Thoát, bảng máu, tỉ lệ, buff, ô đồ, hàng chờ, thẻ, VS, bảng kết quả) dùng sprite 9 mảnh trong `assets/ui/px`, vẽ bằng `tools/ve_pixel.py` (`khung16`, `khung_nho`); trên canvas dùng `khung9` trong `px.js`. Khung thẻ hỗ trợ vẽ trong `cardArt` (the.js). Khung mới phải dùng kiểu này, không dùng `border` CSS trơn.

## Bỏ sân khách ngẫu nhiên (31/12, người dùng báo lỗi) — thay phần 50/50 ở trên
- Ở nhà mình thì quân mình luôn bên trái, địch chạy sang. Chỉ lật gương khi tự qua xem nhà đối thủ đang đánh.

## Sheet 4x4 Nhân tộc (31/12) — ĐÃ ĐƯA VÀO GAME, chờ người dùng duyệt
- 18 sheet gốc ở `assets/units/goc4/nhan/`, đều đạt, không phải vẽ lại.
- Cắt: `python3 tools/cat_sheet4.py <nhan|thu> [tên...]` -> `assets/units/sheet4/` (12 khung 224x176 + `_vfx` 4 khung 192) và `sheet4.js`. Tự tìm khe giữa các ô, cùng một tỉ lệ cho mọi sheet, giữ đường chân.
- Con có trong `SHEET4` dùng hình mới, chưa có thì giữ hình cũ.
- Di chuyển = idle nhún bằng code; hàng 2 đánh thường; hàng 3 kỹ năng; hàng 4 VFX (thay hiệu ứng pixelfx của chiêu, giữ đạn bay, khiên, dấu buff, rung sân).
- 9 con bị động diễn hàng 3 + VFX khi nội tại phát huy (xem `khoe` trong `game.js`); không đổi lối chơi, không đổi số.

## Sheet 4x4 Thú nhân (31/12) — ĐÃ CẮT, chờ người dùng duyệt hình
- 18 sheet gốc ở `assets/units/goc4/thu/`, đều dùng được. Cắt: `python3 tools/cat_sheet4.py thu`.
- Tool: VFX mọc từ đất của Thú thêm vào `DAT`; đầu vũ khí/vệt chém tràn mép trái ô được trả về khung trước (đại bàng).
- Lỗi vẽ nhỏ, chưa sửa: linhcau khung kỹ năng 4 có đốm hồng ở vai.
- CHƯA code Thú nhân (màn chọn tộc, 18 con, tộc nhỏ), chưa giả lập.

## Cỡ quân (31/12, người dùng chốt) — ĐÃ LÀM, chờ test
- Lính còn khoảng 80%: hệ số `co(u)` trong game.js = 0,74 + 0,05 mỗi sao (cũ 0,92 + 0,1), Huyền thoại +0,04, Truyền thuyết +0,08; hàng chờ 0,68.
- Tiến hoá Thú nhân (người dùng duyệt, chưa code): mỗi mốc thịt chọn Nanh (công, hút máu) hoặc Gai (máu, phản đòn); đổi hình tạm bằng to lên.

## Thú nhân chơi được, đợt 1 (31/12) — ĐÃ LÀM, chờ test
- Nút "Đấu máy" -> bảng Chọn tộc. Máy mỗi con ngẫu nhiên 1 tộc. Vòng quay, thẻ tặng/đổi lính chỉ ra lính đúng tộc.
- 18 lính + kỹ năng nháp ở `thu.js`; chỉ số lấy theo con Nhân mẫu. Nội tại xử lý trong `attack`/`damage`/`step` của game.js.
- CHƯA làm: 7 tộc nhỏ, thịt tiến hoá (Nanh/Gai).
- Đấu thử 600 trận (7 quân, 0 sao, cùng vai/bậc): Thú thắng ~4%; tắt buff tộc hai bên thì ~39%. Cân bằng sau khi có tộc nhỏ.

## Thú nhân đợt 2: tộc nhỏ + thịt tiến hoá (31/12) — ĐÃ LÀM, chờ người dùng test và duyệt
- Code ở `tocnho.js`. Số trong đó là Claude đặt, chỉnh được.
- Cân bằng: `THU_K` = +20% máu, công cho Thú. Người dùng duyệt giữ (31/12), đã ghi ngoại lệ vào LUAT_TOC.
- Cõng: con được cõng không bị nhắm (đòn lan vẫn trúng) — người dùng duyệt giữ (31/12). Rắn con tạm dùng hình Xà nhân thu nhỏ.
- Giả lập 2000 trận: Thú thắng 49% (không đồ, không thẻ, thịt ngẫu nhiên 0–30). Tỉ lệ thắng khi có tộc nhỏ: 43–54%.
- Thẻ thông tin lính chưa cộng phần thịt/tiến hoá.

## Huy hiệu tộc nhỏ Thú nhân (31/12, người dùng yêu cầu) — ĐÃ LÀM, người dùng duyệt (31/12)
- Cờ da thú màu cam, mép dưới 3 răng nanh, hai góc trên có sừng: `huy_thu_{xam,dong,bac,vang}.png`, vẽ bằng `huythu` trong `tools/ve_toc.py`. Nhân tộc giữ cờ xanh đuôi nheo.
- Tộc Thú có cờ `thu:1` trong `tocnho.js`; `badge` (game.js) chọn khung theo đó. Biểu tượng giữ nguyên, CSS hạ xuống 2px để lộ mép trên.
- Bậc xám thì ruột cũng xám. Chưa tộc Thú nào có 3 mốc nên khung bạc chưa dùng tới.

## Chọn tộc trong trận (31/12, người dùng yêu cầu) — ĐÃ LÀM, người dùng duyệt (31/12)
- "Đấu máy" vào thẳng trận; màn chọn 4 icon (`assets/ui/toc_0..3.png`), đếm 30 giây (`CHON`), hết giờ chọn ngẫu nhiên Nhân hoặc Thú. Giai đoạn `G.phase='chon'`, hàm `chonToc` trong game.js.
- Tộc lá và đầu lâu chưa có quân: khoá, ghi "Sắp ra mắt".
- Hàng 8 người dưới màn chọn: khung tròn ảnh đại diện (`assets/ui/px/avatar.png`, chưa có ảnh thật) + tên, chọn xong thì hiện icon tộc ở góc. Đủ 8 người mới vào trận, ai chọn rồi không đổi được. Máy giả vờ chọn sau 2–12 giây; hết 30 giây ai chưa chọn thì ngẫu nhiên. Khi làm online: server quyết.

## Nút "Về sảnh", thẻ buff Ăn thịt (31/12, người dùng yêu cầu) — ĐÃ LÀM, người dùng duyệt (31/12)
- Bảng kết quả: "Chơi lại" đổi thành "Về sảnh".
- Thẻ buff Ăn thịt ghi số thịt, % máu/công đang có, tiến hoá Nanh/Gai của cả bầy, mốc kế (`thitInfo` trong tocnho.js; đổi số ở `thuRaTran` thì đổi cả đây).

## Tinh linh — đợt 1 (31/12, chờ duyệt)
- 18 lính chơi được: ảnh `assets/units/goc4/tinhlinh/`, kỹ năng và số (NHÁP) trong `tinhlinh.js`; chọn được ở màn Chọn tộc.
- Cơ chế nền tạm để kỹ năng chạy trước khi có tộc nhỏ: mầm (3 mầm thì nở, hồi đồng đội yếu nhất), đợt nở mỗi 6 giây cho lính Nở hoa, "đứng cạnh" tính như nối dây. Đợt 2 đưa vào mốc tộc nhỏ.
- `cat_sheet4.py`: tự đổi nền trắng (`nemqua`), khử quầng hồng (`thaolang`, `nuhoang`), thay khung kỹ năng cuối của `xagai`.
- Chưa cân bằng: giả lập 600 trận mỗi cặp, Tinh linh thắng Nhân 24%, thắng Thú 9%.

## Tinh linh — đợt 2: 7 tộc nhỏ (31/12, người dùng duyệt)
- Code và số (NHÁP) ở đầu `tinhlinh.js`; thẻ buff ghi đang được gì, bao nhiêu (`tlInfo`).
- Claude tự chốt chỗ bảng chưa nói rõ, người dùng duyệt lại:
  - Đợt nở vẫn chạy khi chưa đủ mốc (cho kỹ năng Kiếm sĩ lá); chỉ đủ mốc mới hồi máu, tăng công.
  - Dây leo mốc 2 nối 1 cặp, mốc 3 mỗi lính Dây leo 1 cặp; xét theo thứ tự ô.
  - Sương mù phủ hàng đông quân mình nhất; mốc 3 phủ 2 hàng.
  - Điềm lành: ô hoang chỉ ở lượt quay miễn phí đầu mỗi vòng.
  - Cổ thụ: sau 5 giây, chắn hàng đông địch nhất, đứng 8 giây, 1500 máu (nhân theo sao).
- Icon, huy hiệu khiên lá xanh, ô hoang (`assets/ui/icon_hoang.png`): `tools/ve_toc.py`.
- Ảnh Cổ thụ người dùng vẽ: `assets/units/goc/cothu.png`, cắt bằng `tools/cat_cay.py`. Người dùng DUYỆT đợt 2 (31/12).
- Sửa lỗi đợt 1: Lính canh gỗ tăng giáp cả khi đang đi; đòn bị né không còn gây sát thương lan.
- Thử nhanh 300 trận mỗi cặp (đội ngẫu nhiên 9 quân, không đồ, Thú 0 thịt): TL thắng Nhân ~45–52%, Thú ~55–61%. CHƯA cân bằng (đợt 3).

## Tinh linh — đợt 3: cân bằng (31/12, DỞ DANG, chưa duyệt)
- Người dùng chốt: **Thú và Nhân đã ổn, KHÔNG chỉnh.** Chỉ chỉnh Tinh linh. `THU_K` giữ 1,2.
- Đã chỉnh số Tinh linh trong `tinhlinh.js` (`TL_SO`, `RE_*`, `NO_*`, `MAM_HOI`). Các số này đo lúc thử `THU_K`=1,08: TL thắng Nhân 53%, Thú 50% (2000 trận); lối chơi 43–64%.
- Với `THU_K`=1,2 (số thật hiện tại) CHƯA đo lại: TL thắng Thú chắc chắn thấp hơn, phải chỉnh tiếp.
- Công cụ: `node tools/giala.js [trận] [hạt] [js thử] [cặp 20,21,10,loi2]`. Theo công cụ này Thú thắng Nhân ~75% (có từ trước Tinh linh, khác cách đo cũ 49%): chỉ báo người dùng, không tự sửa. Vì vậy TL khó đạt 45–55% với cả hai cùng lúc, cần người dùng chọn mục tiêu.
- Ảnh Cổ thụ đã gắn, CHƯA chụp thử trong trận.

### Đo theo đội hình mạnh (31/12, người dùng đồng ý)
- `node tools/giala_doi.js [số đội thử] [hạt] [js thử]`: tự tìm 5 đội mạnh mỗi tộc rồi đấu chéo (0 sao, không đồ, cùng ngân sách bậc).
- Lần đo đầu (150 đội, hạt 1): TL thắng Nhân 8%, TL thắng Thú 25%, Thú thắng Nhân 52% (từng đội 35–75%). Tinh linh yếu thật; CHƯA chỉnh số.
- **Đã cân (31/12, chờ người dùng chơi thử):** `TL_K` = +8% máu, công (tinhlinh.js). Đội mạnh TL thắng Nhân 42% / 56% (hạt 1 / 2, 60 đội thử). Người dùng chốt: tộc mới chỉ cần cân với Nhân ~50%. Đã chụp Cổ thụ trong trận (844x390).
- Chưa làm: kiểm từng lối chơi, đo có sao/đồ. Hệ số rất nhạy (1,0 → 8%, 1,2 → 80%).

## Lên sao theo bậc (31/12, người dùng duyệt) — ĐÃ LÀM, chờ test
- `SAO_BAC` (nhan.js), máu/công/kỹ năng theo ★, ★★, ★★★: Thường→Sử thi 1,8/3,2/5,8; Huyền thoại 1,8/4,8/15; Truyền thuyết 2/6,5/30.
- Hiệu ứng: Huyền thoại, Truyền thuyết từ ★★ có hào quang; ★★★ hào quang lớn, tên chiêu to, nổ sáng khi tung chiêu.
- CHƯA làm: chiêu riêng ở ★★★ (liệt kê cho người dùng duyệt trước).

## Chiêu riêng ★★★ (31/12, người dùng bảo làm; không cần cân bằng) — ĐÃ LÀM, chờ test
- Code ở `sao3.js` (`CHIEU3`, đòn nhiều nhịp dùng `hen()`). Đã chạy thử 9 chiêu bằng Playwright, không lỗi. Chưa đo cân bằng (theo ý người dùng).
- Đại tướng: cả đội bất tử 3 giây, mưa tên khắp sân.
- Vua Sư tử: đàn thú giẫm cả 3 hàng, địch bị hất tung.
- Nữ hoàng Rừng: mỗi hàng địch mọc 1 Cổ thụ, đồng đội ngã được hồi sinh 1 lần.
- Pháo thủ: nã 3 quả liên tiếp, để lại biển lửa.
- Kỵ sĩ: xung phong xuyên cả hàng, hất văng địch.
- Chiến thần đại bàng: lốc xoáy quét cả sân.
- Tù trưởng Voi: dậm đất choáng toàn bộ địch 2 giây.
- Kiếm thánh trăng: trăng rơi, chém cả sân 3 nhát.
- Trưởng lão thân cây: rễ trói toàn bộ địch, hút máu chia cho đội.
- Truyền thuyết ★★★ (người dùng thấy chưa đủ wow): thêm màn ra chiêu `veCanh` (đứng hình 1,3 giây, tướng hiện to) + hiệu ứng khắp sân; Vua Sư tử có bầy thú khổng lồ chạy ngang. Chờ người dùng test.

## Đồ mới và ngọc sao chép (31/12) — đã làm, chờ test; số là đề xuất, CHƯA cân bằng
- 4 món lớn ghép từ 2 món nhỏ GIỐNG nhau (thay luật "không ghép 2 món nhỏ giống nhau"): Đao đồ long (Kiếm lớn x2), Cung thần phong (Cung gió x2), Thành giáp (Giáp sắt x2), Tim cổ thụ (Pha lê x2).
- Ngọc sao chép nhỏ (tướng Sử thi trở xuống), lớn (Truyền thuyết trở xuống): kéo từ kho vào tướng, nhận bản 1 sao vào hàng chờ; hàng đầy mà không ghép được thì giữ ngọc. Ghép 2 ngọc nhỏ = 1 ngọc lớn.
- Rơi: thắng vòng 13, 23 được ngọc nhỏ; vòng rồng (28+) được ngọc lớn. Máy được chép con mạnh nhất hợp bậc.
- Thẻ hỗ trợ có thêm 2 thẻ ngọc: nhỏ (bậc Huyền thoại), lớn (bậc Truyền thuyết).
- Vàng quái rơi khi hạ (ngoài +2 khi thắng): slime 2/3/4, người đá 6, sói 10, chim 10, gấu-lợn 12, rồng 15 (số tạm).
- Icon 6 món mới: người dùng đã vẽ bằng GPT (31/12), ảnh gốc `assets/items/goc/them.png`, cắt bằng `tools/cat_do.py`. Đã thay icon tạm.

## Máy quay 10 cấp (người dùng chốt: thêm 4 cấp)
- Giá nâng: 10, 20, 36, 56, 80, 108, 140, 176, 216.
- Tỉ lệ (Thường/Hiếm/Sử thi/Huyền thoại/Truyền thuyết) cấp 7: 12/17/28/31/12; 8: 9/14/26/34/17; 9: 6/11/23/36/24; 10: 3/8/19/38/32.
- Số lính ra sân vẫn tối đa 9. Bot cũng lên tới cấp 10 (cấp = vòng/2).
- Ảnh cấp 7–10: prompt ở `PROMPT_MAY_10.md`; chưa có ảnh thì dùng ảnh cấp 6.
- Khung cấp 5, 6 bị lệch ô (ô giữa to hơn): đã nắn lại bằng `tools/nan_o.py` (chỉ chạy 1 lần), khớp lưới cấp 2. Ảnh cấp 7–10 gửi về cũng phải đo và nắn theo lưới này.
- Đã có ảnh khung + cần gạt cấp 7–10 (cắt bằng `tools/cat_may.py <cấp> <ảnh>`). Đã sửa mép phải khung cấp 5, 6 bị cắt lẹm khi tách cần gạt (lật nửa trái sang).

## Lợi tức và chuỗi thắng/thua (01/01/2027) — ĐÃ LÀM, chờ test
- Lãi: mỗi 10 vàng +1, tối đa +5 (có sẵn); nay hiện `+n` cạnh vàng.
- Chuỗi (chỉ trận đấu người/máy, không tính quái): 3-4 trận +1, 5 trận +2, 6+ trận +3 vàng mỗi vòng.
- Bảng máu: icon lửa nhỏ phập phồng (đỏ = thắng, xanh = thua, từ 3 trận) kèm số trận (người dùng chọn kiểu 2).

- 01/01/2027: tỉ lệ máy cấp 8/9/10 (tăng lần 2): [5,8,20,40,27] [2,5,15,40,38] [0,2,8,42,48].

- 01/01/2027 (người dùng chọn): Huyền thoại, Truyền thuyết gom 2 con lên sao (★★★ = 8 con); giá bán theo số con đã gom.

## Kỳ ngộ (01/01/2027, người dùng duyệt 8 cái đầu) — ĐÃ LÀM, chờ test
- `kyngo.js`: mỗi ván bốc 1, áp cho cả người lẫn máy; chạm nút ✦ trên sân để xem lại.
- 8 cái duyệt: Mưa vàng, Máy quay thần tốc, Vận may, Song sinh, Khởi đầu quý tộc, Kho báu, Đại hội thẻ, Sinh tử chiến.
- Thêm theo yêu cầu (vàng, sao chép, trang bị trong máy quay): Lãi khủng, Xu vàng gấp đôi, Máy sao chép, Kho đồ nghề.
- Thử 1 kỳ ngộ: đặt `window.KN_THU='khodo'` trước khi bắt đầu ván.

- Khung giới thiệu kỳ ngộ: thẻ bật lên trên vòng phù văn vàng (pixelfx `arcane/rune-circle`, `assets/fx/vongphu.png`, CSS trong index.html).

## Đánh số sao từ 1, tối đa 3 sao (01/01/2027, người dùng yêu cầu) — ĐÃ LÀM, chờ test
- Quân mới là ★; gom 3 con cùng sao lên 1 sao, tối đa ★★★ (9 con). Mọi bậc gom 3, kể cả Huyền thoại, Truyền thuyết (thay luật gom 2 con).
- Trong code `u.s` là 0..2 (số lần lên sao), hiển thị `u.s+1` (`soSao`).
- Bỏ cấp sao thứ 4 cũ. Huyền thoại, Truyền thuyết ★★★ lấy chỉ số của cấp đó (x15, x30), buff Đại tướng ★★★ cũng vậy (+70%, khiên 30%); Thường đến Sử thi ★★★ giữ x3,2. Chiêu riêng mở ở ★★★; hào quang Huyền thoại, Truyền thuyết từ ★★, to hơn ở ★★★.
- Các mục ở trên ghi số sao, hệ số theo cách cũ: mục này thay thế.
- ★★ Huyền thoại, Truyền thuyết nổi bật hơn (người dùng muốn giống Đấu Trường Chân Lý, số tự đề xuất): x3, x4 (trước x1,8, x2); buff Đại tướng ★★ +50%, khiên 20%; thân to hơn, tên chiêu to, nổ sáng khi tung chiêu, rung màn khi lên sao.

## Hệ số sao kiểu Đấu Trường Chân Lý (01/01/2027, người dùng yêu cầu) — ĐÃ LÀM, chờ test
- Thay mọi hệ số sao ở trên. Máu x1/1,8/3,24, công x1/1,5/2,25 cho MỌI bậc (`SAO_MAU`, `SAO_CONG`).
- Chiêu (`SAO_CHIEU`): Thường→Sử thi theo công; Huyền thoại x1/2,25/11; Truyền thuyết x1/3/18 (số chiêu tự đề xuất, CHƯA cân bằng).

## Đề xuất trang bị, xem món trong công thức (01/01/2027, người dùng yêu cầu) — ĐÃ LÀM, chờ test
- Thẻ tướng: dưới 3 ô đồ có chữ "Đề xuất" và 3 món kèm tên lối đánh (`LOI_DO` trong game.js, chọn tay theo cận/xa, lối đánh và cách tính đòn, CHƯA đo giả lập). Thêm tướng mới thì thêm tên vào một lối.
- Chạm món đề xuất: thông tin + công thức. Chạm hình (hoặc tên kết quả) trong công thức: chỉ thông tin món đó. Có nút "‹ Quay lại".

## Lõi (01/01/2027, người dùng duyệt bảng) — ĐÃ LÀM, chờ test. Phần này do một phiên Claude làm riêng
- `loi.js` (luật, giao diện), icon `assets/ui/loi/` cắt bằng `tools/cat_loi.py` từ `assets/ui/goc/loi_{bac,vang,kc}.png`.
- Chọn ở vòng 4, 10, 15 (2-1, 3-2, 4-2). Cả 8 người cùng bậc: Bạc/Vàng/Kim cương 60/35/5, 30/55/15, 20/50/30. 3 chọn 1, mỗi ô đổi 1 lần, thêm 15 giây, hết giờ lấy ô đầu. Đang chọn thì khoá quay.
- 24 lõi, mỗi bậc 8, tác dụng cả trận; tên và số trong `LOI`. Lõi KHÁC thẻ hỗ trợ (thẻ: may rủi, ngắn hạn), giữ cả hai.
- Máy cũng chọn (ngẫu nhiên 1/3); lõi kinh tế của máy đổi thành lượt quay thêm (`MAY_QUAY`), đồ thì đeo thẳng.
- Hiển thị (người dùng đổi 01/01): 1 chồng icon (không khung ngoài) ở góc dưới trái sân, trên đề chữ "Lõi"; chạm để xem tất cả, chạm lần nữa đóng; xem nhà đối thủ thì thấy lõi của họ.
- Ghép với phần mới: Máy thần +3 vàng khi máy cấp 10; Lãi kép cứ 8 vàng +1, trần +3 (cộng được với kỳ ngộ Lãi khủng); thẻ Hộ mệnh vẫn ra và CỘNG DỒN với Đôi cánh (người dùng chốt): thêm 1 lính mạnh nhất chưa có cánh; MỖI CON CHỈ SỐNG LẠI 1 LẦN, nên dưới 4 lính thì thẻ không thêm gì (và không được đưa ra nếu chỉ có tối đa 3 lính).
- Số tạm, CHƯA cân bằng.

## Mở màn kỳ ngộ cháy rụi (01/01/2027, người dùng yêu cầu) — ĐÃ LÀM, chờ test
- Đầu ván: cả màn hình cháy rụi (pixelfx `transitions/burn-away`, 400x180 vẽ 2x) rồi cháy mở ra thẻ kỳ ngộ trên quầng sáng; bù 3 giây chuẩn bị. Chạm để bỏ qua. Nút ✦ xem lại thì không cháy.
- Dải ảnh `assets/fx/chayrui.png`: 61 khung, lưới 8 cột, 20 hình/giây.
- Khung rồng vàng và 12 icon (người dùng vẽ, ảnh gốc `assets/ui/goc/kn_*.png`, cắt bằng `tools/cat_kyngo.py` -> `assets/ui/kyngo/`). Icon cũng hiện ở nút xem lại trên sân.

## Đi chợ súc sắc (01/01/2027, người dùng chốt) — ĐÃ LÀM, chờ test
- Vòng 7, 12, 17, 22, 27 (2-4, 3-4, 4-4, 5-4, 6-4; không trùng vòng quái, vòng lõi).
- 12 ô mỗi ô 1 món, 1 súc sắc 12 mặt: ra số nào lấy ô đó, ô đã bị lấy thì mất lượt. Không tung lại, không thưởng đôi.
- Mỗi người còn sống tung 2 lượt (cả bàn tung hết lượt 1 rồi tới lượt 2), ít máu tung trước. Máy tự tung; người chơi chạm súc sắc, quá 5 giây tự tung. đồng hồ chuẩn bị đứng yên, không quay máy được. Chạm ô để xem công dụng.
- Món: đồ gốc / nhỏ / lớn, ngọc sao chép, vàng, lính (cùng tộc người nhận); chợ sau xịn hơn (`CHO_HANG`). Chợ vòng 7 có 2 lính trắng, 2 lam, 1 tím, 2 đồ gốc, 2 đồ nhỏ, 10 và 20 vàng, 1 ngọc. Từ chợ thứ 2, 20% ra chợ đặc biệt: toàn đồ lớn, toàn ngọc, hoặc toàn Huyền thoại (từ chợ thứ 3) (`CHO_DB`).
- Máy: đồ đeo thẳng, ngọc chép tướng mạnh nhất, 8 vàng = 1 lượt quay.
- Giao diện: nền chợ đêm, 12 bệ quà xếp vòng tròn (bệ theo độ hiếm, đã lấy thì xám), thương nhân ở giữa (4 động tác: chờ, mời, mừng, tiếc; chạm để nói), súc sắc hoạt hình, 8 bệ đứng màu 2 bên; mọi người đứng yên tại chỗ, đến lượt thì sáng lên (người dùng chê bay nhảy rối mắt). Nhịp mỗi lượt (người dùng muốn chậm): thương nhân gọi tên (1,6 giây) → súc sắc hiện ra → lăn → ô trúng sáng nhấp nháy, thương nhân báo "X trúng ô N: món" (2,4 giây) → gọi người kế. Lượt của mình thêm thẻ to (hình, tên, công dụng; 3,5 giây, chạm để qua). Tan chợ hiện tổng kết quà của mình (6 giây hoặc chạm). Cả chợ gần 2 phút. NHÂN VẬT người chơi vẫn là hình tròn + tên tạm (người dùng để làm sau vì liên quan nhiều thứ).
- Hình người dùng vẽ bằng GPT (`PROMPT_CHO.md`), gốc `assets/ui/goc/cho_*.png`, cắt bằng `tools/cat_cho.py` -> `assets/ui/cho/`.
- `cho.js`. Nổ dùng `assets/fx/bung.png`. Số tạm, CHƯA cân bằng.
- Quà lính hiện bằng bóng người có dấu "?" + quầng sáng theo độ hiếm (`assets/ui/cho/linh0..4.png`, gốc `assets/ui/goc/cho_linh.png`, cắt ở cuối `tools/cat_cho.py`, độ trong tách theo màu quầng từng ô). Ô bị lấy thì ẩn hình. Đã chạy thử trên trình duyệt giả lập. Chạy lại `cat_cho.py` có thể ghi đè nhẹ hình cũ, không đổi hình gốc thì `git checkout` lại.
- Nút nâng máy hiện `cấp hiện tại ▲ cấp kế` (cấp kế màu xanh lá). Bảng tỉ lệ: ô được tăng nhờ lượt may mắn hoặc lõi Máy thần chuyển xanh lá, ghi số tỉ lệ mới (không ghi phần cộng thêm); hết buff thì về màu thường.

## Hình tướng trong thẻ, nguồn vàng (01/01/2027, người dùng yêu cầu) — ĐÃ LÀM, chờ test
- Thẻ tướng: góc trái có hình tướng đứng trên vòng độ hiếm, đội sao (`veChan`); bỏ sao dạng chữ cạnh tên.
- Chạm ô vàng: ngoài lãi và chuỗi, hiện "Nguồn khác" (Mưa vàng, Heo đất, lõi vàng), tổng nhận đầu vòng sau, và vàng thắng/thua trận này. Dòng báo đầu vòng cũng liệt kê đủ.
- Thêm nguồn vàng đầu vòng mới thì thêm vào `nguonVang` (game.js); lõi vàng thêm vào `loiVangVong` (loi.js).

## Hiện rõ sát thương phép (01/01/2027, người dùng yêu cầu) — ĐÃ LÀM, chờ test
- Thẻ tướng: dòng "Đánh thường: Vật lý / Phép" và nguồn phép khác (`chuLoai`); ô "Kháng" đổi thành "K.phép".
- Bảng sát thương mục "Gây ra": phần phép là vạch tím.
- Thêm tướng hay chiêu gây phép thì sửa `danhPhep` / `NGUON_PHEP` (game.js).

## Thẻ tướng đủ chỉ số (01/01/2027, người dùng yêu cầu) — ĐÃ LÀM, chờ test
- Thêm chí mạng, ST chí mạng (`ST_CHI` = 150%), hút máu, hồi máu mỗi giây, phản đòn, khiên đầu trận (hiện cả khi 0%); thanh mana ghi mana mỗi đòn.

## Hiển thị khiên (01/01/2027, người dùng yêu cầu) — ĐÃ LÀM, chờ test
- Lỗi cũ: vạch khiên 2px trên thanh máu bị sao đè nên không thấy.
- Bong bóng khiên (pixelfx `holy/divine-shield`, đổi màu xanh), nứt 4 mức theo phần khiên còn lại, hết thì vỡ thành mảnh. Xuất bằng `tools/khien_fx.mjs` -> `assets/fx/khien.png`, `vokhien.png`.
- Thanh khiên trắng xanh riêng trên thanh máu, chỉ hiện khi có khiên. `kDinh` = lượng khiên lúc vừa nhận (nhận thêm thì lành lại).

## Dễ phân biệt địch ta (01/01/2027, người dùng yêu cầu) — ĐÃ LÀM, chờ test
- Trong trận vòng dưới chân tô theo phe (ta xanh dương, địch đỏ), ngoài trận vẫn theo độ hiếm. Hào quang ★★/★★★ đổi sang vàng.
- Màu sao trên đầu lính theo độ hiếm (trắng, xanh, tím, cam, đỏ), cả trong và ngoài trận.
- Lưới 3x3 thưa hơn: hàng cách 38 (cũ 34), cột cách 60 (cũ 55).
- Ô ẩn kiểu Đấu Trường Chân Lý (người dùng chốt, thay va chạm vòng và đi xuyên): sân 9 cột x 5 hàng, ô 56x19, mỗi ô một lính; cận chiến đánh ô kề; hết chỗ thì đứng đợi (`datO`, `diToiO`, `chonO` trong `game.js`). Lưới 3x3 cách 56 cho trùng ô; tầm đánh lan ngang nới 45→60.
- Cận chiến: chạm ô địch là đánh ngay; khi chọn chỗ đứng thì ưu tiên đối mặt (cùng hàng) > chéo > trên/dưới.

## Ụ nỏ thiết kế lại (01/01/2027, người dùng yêu cầu) — ĐÃ LÀM, chờ test
- 4 cấp theo vòng: 1-8, 9-13, 14-18, 19+. Máu 900/1400/2100/3000, công 65/95/135/190, cộng thêm 0/2/3,5/5% máu tối đa mục tiêu mỗi phát. Vẫn nhân theo tổng sao Công binh (tối đa x5,8).
- Trong trận bắn nhanh dần: mỗi phát +5% tốc đánh, tối đa +100%.
- Hình cấp 2-4: `assets/units/quai/unno2.png`..`unno4.png` (1792x176, 4 khung đứng + 4 khung bắn, cùng kiểu `unno.png`), chưa có thì dùng hình cấp 1.

## Ụ súng 4 sao + bánh răng (01/01/2027, người dùng chốt) — thay "Ụ nỏ thiết kế lại", chờ chơi thử
- Code ở `uno.js` (số liệu đầu file). Bỏ cấp theo vòng, hệ số sao Công binh, bắn nhanh dần, % máu tối đa.
- Công binh 3: lính Công binh hạ 1 địch = 1 bánh răng (quân gọi thêm không tính), giữ cả ván. Mốc 0/8/20/40.
- Máu/công/đòn mỗi giây: 900/70/0,7 · 1600/120/0,85 · 2600/200/1 · 3300/290/1,1.
- Sao 4 có sẵn: bắn 3 hàng, nổ lan 60%, phát thứ 5 là đại pháo 300% choáng 1 giây.
- Chọn 1/3 kỹ năng mỗi lần lên sao (bảng hiện lúc chuẩn bị; hết giờ lấy ô đầu; máy chọn ngẫu nhiên).
- Hình: prompt trong `PROMPT_U_NO.md`, cắt bằng `tools/cat_unno.py`.
- Đã gắn hình GPT vẽ (ụ 4 cấp, đạn bay + nổ, đại pháo); gốc ở `assets/units/goc4/nhan/phao*.png, dan*.png`. Đổi tên: Đạn xuyên, Đạn độc, Mưa pháo.
- Ụ pháo ghim tại chỗ (`unoGhim`): không trượt vào tâm ô, không bị chiêu hất/kéo (01/01/2027, người dùng yêu cầu).
- Icon 9 kỹ năng `assets/ui/unokn/`, hiệu ứng `assets/fx/unofx.png` (độc, giáp, mưa pháo, kho nổ). Chữ Bánh răng/Thịt trên sân đổi thành nút icon + số, chạm xem thông tin.
- Mốc 4 sao đổi từ 40 lên 80 bánh răng (01/01/2027, người dùng yêu cầu); mốc 2, 3 sao giữ 8, 20.
- Ụ pháo 4 sao giảm còn 2900 máu, 250 công, 1,1 phát/giây (cũ 5000/450/1,4), để thua nhẹ lính Huyền thoại 3 sao. Giả lập 1 chọi 1, không đồ/thẻ/buff, 27 bộ kỹ năng: tướng thắng trung bình khoảng 59% (Pháo thủ, Đại bàng vẫn thua ụ nhiều).
- Giảm 3 kỹ năng ụ pháo: Lên dây nhanh +30% (cũ 35%), Đại pháo nổ mỗi 4 phát (cũ 3), Kho thuốc súng nổ 300% công, dựng lại 20% máu (cũ 400%, 50%). Giả lập 1 chọi 1: còn 4/27 bộ thắng Huyền thoại 3 sao quá nửa số trận.
- Người dùng muốn ụ 4 sao ngang ngửa Huyền thoại 3 sao (khoảng 50/50): chỉ số 3300/290/1,1. Giả lập 1 chọi 1, trung bình 27 bộ: tướng thắng 50% (13 bộ ụ thắng, 5 hoà, 9 thua).
- Cân bằng Truyền thuyết ★★★ (người dùng yêu cầu: với nhau 50/50, thắng Huyền thoại ★★★ 70%, thắng ụ pháo 4 sao 90%). `TT3` trong nhan.js = [hệ số máu, hệ số đòn đánh thường], chiêu giữ nguyên. Giả lập 1 chọi 1, máu/công dao động ±15% (với Truyền thuyết / Huyền thoại / ụ): Đại tướng 57/76/83, Vua Sư tử 47/89/90, Nữ hoàng Rừng 46/77/74.
- Bảng sát thương: ụ pháo (cả hai phe) luôn có dòng riêng dù ngoài top 6, ảnh theo cấp. Icon bánh răng/thịt của địch chỉ hiện khi trận đã bắt đầu (`demDich`); icon của mình như cũ.
- Mốc 4 sao giảm từ 80 còn 50 bánh răng (người dùng yêu cầu); mốc 2, 3 sao giữ 8, 20.
- Giảm máu mất khi thua (người dùng yêu cầu): nền theo giai đoạn 0/1/4/5/7/8/12/150 (cũ 0/2/6/7/10/12/17/150) + nửa số lính địch còn sống, làm tròn lên (cũ mỗi lính 1 máu).

## 6 tướng mới (01/01/2027) — ĐÃ CODE, chờ chơi thử
- Bóng vương (Nhân TT, sát), Thánh nữ (Nhân HT, hỗ), Hắc hổ vương (Thú HT, sát), Đại vu hồ ly (Thú TT, hỗ), Vũ nữ bóng trăng (TL HT, sát), Mẫu thần cây đời (TL TT, hỗ).
- Chỉ số, kỹ năng thường và ★★★, số chỉnh được (`S6`): `tuong6.js`. Hình: `assets/units/sheet4/`.
- Claude tự hiểu, chờ duyệt: Thánh nữ chia máu đều theo %; Hắc hổ vương bản thường thắng thì kéo tiếp, không hồi đầy. Ụ pháo: không cướp bóng được (bóng nổ thẳng, ụ giảm nửa công), không hoá gà.
- Tộc độc quyền (người dùng nghĩ, đã code): Đứa con tử thần (Bóng vương, hồi 100% máu), Mê hoặc (Đại vu), Vạn Mộc Hồi Xuân (Mẫu thần).
- `TT3` cân lại sau tộc độc quyền. `node tools/giala_tt.js 200` (với TT / HT / ụ): Đại tướng 51/77/87, Vua Sư tử 48/100/88, Nữ hoàng Rừng 48/76/80, Bóng vương 56/100/90, Đại vu 50/95/82, Mẫu thần 47/88/96. Thắng HT còn cao hơn mục tiêu 70.
- Tỉ lệ máy quay thật (Thường/Hiếm/Sử thi/HT/TT), 3 tộc như nhau: máy 7 12/17/40/26/5; 8 5/8/36/40/11; 9 2/5/31/47/15; 10 0/2/25/54/19.
- CHƯA xong: cân 3 tộc lớn (`giala_doi.js` đo nhanh 20 đội: Thú yếu rõ so với Nhân, số dao động mạnh, cần đo đủ 150 đội); kiểm từng chiêu.

- Hoa sen (Vạn Mộc Hồi Xuân) dùng sheet GPT vẽ: `assets/units/goc4/tinhlinh/hoasen.png` → `python3 tools/cat_hoasen.py` → `assets/fx/hoasen.png`. `veSen` (tuong6.js): nở 1 lần, thở lặp, tỏa sáng mỗi 2 giây, lính chết thì sen tàn.
- Đứa con tử thần (`veTuThan`, tuong6.js): đen thui, mắt đỏ kéo vệt, khói tối uốn lượn khi đi. Bóng bị cướp dùng `spriteToi` (không dùng `ctx.filter`); vòng chân theo đội Bóng vương.
