# THU THẬP + CHẾ TẠO (nhánh `the-gioi-mo`), bản đề xuất 13/12/2026

**Trạng thái (13/12/2026):** NHẶT TAY đã làm ở 6 vùng (mục 0, chờ duyệt trong game). Balo / item / chế tạo / chặt cây / đào mỏ CHƯA làm. Số lượng công thức là số TẠM.

## 0. Nhặt tay (đã code, `nhat.js`)
- Người dùng chốt: làm vật tương tác trước, item sau. Lại gần (62 px) hiện nút "Nhặt" trên đầu vật (phím F) -> vòng đếm giây, vật rung -> biến mất -> 90 s mọc lại (không mọc khi người đang đứng ngay đó).
- Ngắt: đi, lăn, đánh, kỹ năng, khiên, trúng đòn, cưỡi, Biến về.
- Vật nhặt được + thời gian: bảng `DS` đầu `nhat.js` (bụi quả, bụi lá, cỏ, hoa, nấm, cành khô, xương, đá nhỏ). Vật nhặt được đi xuyên được.
- Để dành: cây (Rìu), đá to + pha lê (Cuốc). Núi Lửa chỉ có 1 loại nhặt tay (đá dung nham vụn).
- Test Playwright: nhặt đủ 6 vùng, đi thì ngắt, mọc lại, 0 lỗi. Chưa thử điện thoại thật.
- Sửa thủng màu (13/12/2026): vật có tím / hồng thật bị tách nền ăn mất. Vật mới có màu tím / hồng phải khai vào danh sách `tim(...)` cạnh `const sheets` trong `game.js` (hàm `giuMauTim`).

## 0b. Công cụ Rìu / Cúp / Liềm (15/12/2026, đã thêm vào game, chờ duyệt)
- 33 ảnh đã cắt sẵn: `assets/cong-cu/<riu|cuoc|liem>-<01..11>.png` (gốc `assets/cong-cu-goc/`, cắt bằng `tools/cc_cat_anh.py`). Cúp dùng file `cuoc-*`.
- `trangbi.js`: món `{ loai: 'riu'|'cup'|'liem', bac 1..11, cap 1..100, pham }` dựng bằng `TRANGBI.tao(loai, bac, cap, pham)` hoặc `TRANGBI.themCongCu(loai, bac, cap, pham)`; vào túi trang bị, mặc vào ô Rìu / Cúp / Liềm (có sẵn ở màn Trang bị). Tên: Rìu đốn củi / Cúp / Liềm + bậc + phẩm. Nút nhận đồ thử (`doThu`) giờ cũng ra 3 công cụ.
- **Cầm tay (người dùng chốt 15/12/2026):** công cụ bình thường ẨN, chỉ vũ khí hiện; lúc làm việc thì công cụ hiện THAY vũ khí: nhặt = Liềm, đào = Cúp, chặt = Rìu. Đã nối: nhặt tay (`nhat.js` gọi `GAME.congCu('liem')` khi đang đếm giây, ngắt / xong thì `GAME.congCu(null)`). Đào / chặt sau này chỉ cần gọi `GAME.congCu('cup')` / `GAME.congCu('riu')` lúc bắt đầu và `GAME.congCu(null)` lúc xong. Chưa mặc công cụ đó thì giữ nguyên vũ khí.
- **Điều kiện (15/12/2026):** phải MẶC Liềm mới nhặt tay được; chưa mặc thì bấm nút nhặt báo "Cần mặc Liềm để nhặt"; đang nhặt mà tháo Liềm thì ngắt. Chưa kiểm bậc Liềm (mọi bậc nhặt được như nhau).
- **Chặt cây (15/12/2026, chờ duyệt trong game; mới test logic bằng node, chưa test trình duyệt):** làm chung `nhat.js` (bảng `CAY` + `GIAY_CAY` / `MOC_CAY` / `TAM_CAY`). Phải MẶC Rìu; đứng gần cây (95 px) hiện nút "Chặt" (phím F) -> cầm Rìu, đếm 4 s, cây rung + văng mảnh gỗ -> cây biến mất, chân chặn bật cờ `off` (game.js `blocked` bỏ qua) nên đi xuyên được -> ra 3 Gỗ + 1 Lá (cây khô / trụi chỉ ra Gỗ) -> 180 s mọc lại (không mọc khi người đứng gần). Balo đầy thì báo, không chặt. Cây chặt được: Đồng Cỏ cay1-4; Rừng Rậm cay1-4 + cayCo; Đầm Lầy cay1-4; Sa Mạc cayKho1-2; Núi Tuyết thong1-3 + cayTrui1-2; Núi Lửa cayKho1-4. Số giây / số lượng / tên Lá là số TẠM. Chưa dùng bậc Rìu (mọi bậc chặt như nhau). Thêm 'Gỗ' vào `ICON` của `balo.js` (ảnh `assets/vat-pham/go.png`).
- **Sửa 15/12/2026 (chờ duyệt):** (1) Điểm cầm công cụ đo lại từ ảnh: tâm CÁN từng bậc (`CC_SO` trong nhanvat.js; cán Rìu / Liềm lệch phải ~74% ảnh, trước đặt nhầm ở giữa lưỡi), cao cầm như Rìu / Búa vũ khí, độ dài vật ~ Rìu / Búa. (2) Nhặt / chặt = vung công cụ LIÊN TỤC bằng hoạt ảnh đánh (`pl.cv` / `pl.cvAct`, `CV_T` 0,55 s / nhát trong game.js, `GAME.lamViec`): đánh GIẢ, không sát thương, không vệt chém, không kỹ năng; đứng yên; đẩy cần / bấm Đánh / Lăn / trúng đòn thì ngắt (bấm Đánh ngắt rồi đánh thật).
- Cách vẽ: `rig.cc` (nhanvat.js, `setCongCu`, `vkVe()`) chỉ đổi HÌNH vẽ, `rig.vk` giữ nguyên nên đòn đánh vẫn theo vũ khí. Số liệu khung + điểm cầm ở `CC_ANH` đầu mục VŨ KHÍ CẦM TAY (nhanvat.js): điểm cầm / độ dài là ước lượng, CHỜ duyệt trong game rồi chỉnh.
- **Vết nứt khi chặt cây (15/12/2026, chờ duyệt trong game; mới test vẽ bằng node-canvas, chưa test trình duyệt):** `nhat.js` giữ `nhat.nut` (0..1 = tiến độ chặt), hàm `NHAT.veNut(c, nh, seed, w, h)` vẽ 6 vết nứt dọc thân gần gốc, mỗi vết bắt đầu ở một mốc rồi dài ra; > 75% nứt to + mọc nhánh. `game.js` `veCayNut` vẽ cây lên canvas phụ rồi vẽ nứt bằng `source-atop` (chỉ dính vào điểm ảnh cây). Hình cố định theo vị trí cây. Ngắt / xong thì `nut = 0`. Chỉnh độ dày / số vết / vùng thân ở `veNut` (`tw`, `top`, `N`, `lineWidth`).
- **Mỏ quặng + đào bằng Cuốc (15/12/2026, chờ duyệt trong game; đã test Playwright: 100 mỏ lên map, đào nhận quặng vào balo, 0 lỗi):**
  - Ảnh mỏ: `assets/map/mo-quang/quang.png` (+ `.webp`), tấm số 17 trong `game.js` (`R17`: da, dong, bac, vang, kimCuong, lucBao, hacDiem, dungNham). Icon quặng trong balo: `assets/vat-pham/<da|quang-dong|quang-bac|quang-vang|kim-cuong|luc-bao|da-hac-diem|quang-dung-nham>.png` (cắt bằng `tools/cat_icon_vat_pham.py`), khai ở `ICON` của `balo.js`.
  - Rải mỏ (người dùng chốt 15/12/2026: dồn vào NHÀ QUÁI): hàm `moRai` (`game.js`, trước `scatter`), gọi ở CUỐI từng hàm vùng nên dùng đúng `ok` / `gFree` của vùng (không đè đường, tế đàn, nước, vật khác). Mỗi đàn thú (tâm đàn = nhà quái) có 3 - 5 mỏ quanh tâm (cách 130 - 460 px, né vị trí từng con thú >= 80 px), mỗi vùng chỉ rải LẺ TẺ 2 mỏ ngoài lãnh thổ đàn (`MO_QUANH`, `MO_LE`). Tâm đàn lấy từ `assets/map/mo-quang/tam-dan.js` (nạp trước `game.js`, TỰ SINH từ `dan.json` bằng `python3 tools/tinh_tam_dan.py`; ĐỔI `dan.json` thì chạy lại). Loại mỏ theo vùng: Đồng Cỏ = đá (9 đàn), Rừng Rậm = đồng (12), Đầm Lầy = bạc (15), Sa Mạc = vàng (18), Núi Tuyết = kim cương + lục bảo lẫn trong cụm (21), Núi Lửa = hắc diệm + dung nham lẫn trong cụm (24); tổng ~377 mỏ. Vài đàn sát tường / nước / đường nên ít mỏ hơn 3 (hoặc 0). Cỡ vẽ `MO_SC` 0,30; chặn đáy `fp(R17..., 0.74, 0.34)`.
  - Đào (`nhat.js`, bảng `MO`): phải MẶC Cuốc; Cuốc bậc N đào được mỏ bậc N+1, tức mỏ bậc `bac` cần Cuốc >= `bac - 1` (đá 1, đồng 3, bạc 4, vàng 5, kim cương 6, lục bảo 7, hắc diệm 8, dung nham 9); thiếu thì báo "Cần Cuốc bậc N trở lên". Nút "Đào" (phím F), cầm Cuốc (`GAME.congCu('cup')`), vung liên tục 5 s (`GIAY_MO`), nứt dần như cây (`veNut` có nhánh `k.mo`: nứt khắp thân đá, 9 vết), xong thì mỏ biến mất, đi xuyên được, ra 3 quặng (`SL_MO`) vào balo, KHÔNG mọc lại trong ngày (`MOC_MO = Infinity`, chỉ hiện lại khi xoay mỏ, xem dưới). Số 3 quặng là số TẠM.
  - **Lấp lánh trắng trên mỏ (15/12/2026, `game.js` hàm `veLapLanh`):** mỗi mỏ đang hiện có 3 điểm sáng (mỏ cần Cuốc bậc >= 6: 4 điểm, to hơn 25%), mỗi điểm chớp sao 4 cánh trắng + quầng nhẹ + viền xanh đen mảnh (để không lẫn vào tuyết) ở nửa sau chu kỳ 1,7 - 2,9 s; hình cố định theo vị trí mỏ; vẽ ngay sau mỏ nên nhân vật đứng trước vẫn che đúng; zoom xa thì sao to lên (`kz`). Mỏ ẩn / đang mọc dần không lấp lánh. Chỉnh cỡ / số điểm / nhịp trong `veLapLanh`.
  - **Xoay mỏ theo ngày (người dùng chốt 15/12/2026, chống farm, `nhat.js` hàm `xoayMo`):** ~377 điểm do `moRai` đặt chỉ là CHỖ CÓ THỂ có mỏ. Mỗi `MO_NGAY` ngày game (1 ngày = 24 phút thật, `GAME.ngay()` = `gio().ky`) chọn ngẫu nhiên `MO_SL[loại]` điểm mỗi loại để HIỆN (mọc dần), còn lại ẨN + đi xuyên được. Số mỏ hiện mỗi lần, TOÀN MAP (số TẠM, hiếm thì ít): đá 14, đồng 10, bạc 8, vàng 6, kim cương 4, lục bảo 4, hắc diệm 3, dung nham 3 (tổng 52). Chọn theo hạt giống (ngày, toạ độ) nên cùng ngày ai cũng thấy cùng bộ mỏ; sang ngày mới có thông báo "Các mỏ quặng đã đổi chỗ". Đang đào đúng mỏ biến mất thì ngắt. CHƯA có lưu trữ nên tải lại trang là mỏ đã đào hiện lại (lỗ hổng farm còn lại, cần lưu tiến trình mới chặn được). Test Playwright: ngày kế đổi chỗ ~70% mỏ, 325 điểm ẩn đều đi xuyên được, 0 lỗi.

  - Tên vật phẩm: Đá, Quặng đồng, Quặng bạc, Quặng vàng, Kim cương, Lục bảo, Đá hắc diệm, Quặng dung nham (đúng bảng bậc ở mục 2). Chưa có nung thỏi, chưa có chỉ số.
- CHƯA có chỉ số, CHƯA có tác dụng: chặt cây / đào đá / cắt cỏ làm ở bước sau. Đọc công cụ đang cầm: `TRANGBI.daMac().riu` (hoặc `cup`, `liem`) -> `.bac`. Công cụ không cộng vào `TRANGBI.tong()`.

## 1. Cách lấy nguyên liệu
| Cách | Công cụ | Ra gì |
|---|---|---|
| Nhặt tay | không cần | cành khô (Gỗ), đá cuội (Đá), lá |
| Chặt cây | Rìu đốn củi | Gỗ, Lá |
| Đào mỏ | Cuốc | Đá, quặng, đá quý |
| Cắt cỏ / bụi | Liềm | Cỏ sợi, Lá |
| Giết thú | vũ khí / tay | da, xương, lông, nanh... |
| Giết boss | vũ khí | Lõi boss |

- Mới vào game tay trắng: nhặt cành + đá cuội -> chế Rìu, Cuốc, Liềm bậc 1.
- Cuốc bậc N đào được mỏ tới bậc N+1.
- Nung quặng thành thỏi ở lửa trại: 2 quặng + 1 Gỗ = 1 thỏi. Xe dây: 3 Cỏ sợi = 1 Dây thừng.

## 2. Bậc đồ, vùng, nguyên liệu chính
| Bậc | Vũ khí / khiên / công cụ | Nguyên liệu | Giáp + mũ | Nguyên liệu | Vùng | Thêm |
|---|---|---|---|---|---|---|
| 1 | Gỗ | Gỗ | Lá | Lá | Đồng Cỏ | |
| 2 | Đá | Đá | Da | Da thú | Đồng Cỏ | |
| 3 | Xương | Xương | Xương | Xương | Rừng Rậm | |
| 4 | Đồng | Thỏi đồng | Đồng | Thỏi đồng | Rừng Rậm | Lõi Rừng |
| 5 | Bạc | Thỏi bạc | Bạc | Thỏi bạc | Đầm Lầy | Túi độc, Lõi Đầm |
| 6 | Vàng | Thỏi vàng | Vàng | Thỏi vàng | Sa Mạc | Vảy cứng, Lõi Sa Mạc |
| 7 | Kim cương | Kim cương | Kim cương | Kim cương | Núi Tuyết | Mảnh băng |
| 8 | Lục bảo | Lục bảo | Lục bảo | Lục bảo | Núi Tuyết | Mảnh băng, Lõi Tuyết |
| 9 | Hắc diệm | Đá hắc diệm | Hắc diệm | Đá hắc diệm | Núi Lửa | Tim lửa |
| 10 | Dung nham | Quặng dung nham | Dung nham | Quặng dung nham | Núi Lửa | Tim lửa, Lõi Lửa |
| 11 | Hư không | (làm sau, cùng Void) | chưa có ảnh giáp | | Void | |

Cột "Thêm": mỗi món cần 2 vật đặc trưng vùng; Lõi boss x1 chỉ cho vũ khí và giáp. Đồng Cỏ không có boss.

## 3. Công thức (M = nguyên liệu chính của bậc đó)
| Món | M | Gỗ | Da thú | Dây thừng |
|---|---|---|---|---|
| Kiếm | 8 | 2 | 1 | |
| Đao | 9 | 2 | 1 | |
| Rìu chiến | 10 | 4 | | |
| Búa | 14 | 4 | | |
| Thương | 6 | 6 | | 1 |
| Cung | 3 | 8 | | 3 |
| Nỏ | 6 | 8 | | 2 |
| Boomerang | 4 | 8 | | |
| Khiên | 10 | 4 | 2 | |
| Mũ | 6 | | 2 | 1 |
| Giáp | 12 | | 4 | 2 |
| Rìu đốn củi / Cuốc / Liềm | 5 | 3 | | |

Cấp vũ khí = cấp người chơi lúc chế (đã chốt ở `THEM-CHI-SO.md`).

## 4. Thú rơi gì
| Vùng | Thú | Rơi |
|---|---|---|
| Đồng Cỏ | Slime / Cừu / Nai | Gel slime / Lông len, Da thú, Thịt / Da thú, Thịt |
| Rừng Rậm | Heo, Sói, Raptor, Báo Đen | Da thú, Xương, Nanh vuốt, Thịt (Sói thêm Lông len) |
| Đầm Lầy | Slime Độc, Rùa, Cóc, Chuồn Chuồn, Cây Ăn Thịt | Túi độc (cả 5); Slime thêm Gel, Rùa thêm Xương |
| Sa Mạc | Slime Cát, Lạc Đà, Bọ Cạp, Thằn Lằn, Rắn, Đà Điểu | Vảy cứng (trừ Slime, Lạc Đà); Lạc Đà: Da thú, Thịt; Slime: Gel |
| Núi Tuyết | 7 loài | Mảnh băng; thú có lông thêm Lông len, Da thú |
| Núi Lửa | 8 loài | Tim lửa; thú lớn thêm Xương, Nanh vuốt |
| Boss | 4 boss mỗi vùng | Lõi boss của vùng |

Thịt chưa có công dụng (chưa có hệ đói), để dành cho phần nấu ăn.

## 5. Icon cần vẽ: 32 cái (4 tấm x 8)
Đồ (vũ khí, giáp, mũ, công cụ) đã có ảnh, không cần vẽ lại.
Lưu `assets/vat-pham/<tên>.png`, 128x128, nền trong suốt.

| Tấm | Nền | Tên file theo thứ tự trái -> phải, trên -> dưới |
|---|---|---|
| 1 | hồng | go, la, co-soi, da, day-thung, da-thu, xuong, long-len |
| 2 | hồng | quang-dong, quang-sat, quang-bac, quang-vang, thoi-dong, thoi-sat, thoi-bac, thoi-vang |
| 3 | hồng | kim-cuong, luc-bao, quang-dung-nham, manh-bang, tim-lua, vay-cung, nanh-vuot, thit |
| 4 | xanh lá | hac-diem, tui-doc, gel-slime, loi-rung, loi-dam, loi-sa-mac, loi-tuyet, loi-lua |

**Đã cắt 16/12/2026 (thực tế, thay cho tấm 3-4 ở trên cho 14 icon nguyên liệu/lõi):** tấm xanh = tim-lua, gel-slime, tui-doc, loi-rung, loi-dam, loi-sa-mac, loi-tuyet, loi-lua (hắc diệm đã có icon sẵn nên bỏ khỏi tấm); tấm hồng 3 cột x 2 hàng = da-thu, long-len, nanh-vuot (1 icon gồm nanh + vuốt), thit, vay-cung, manh-bang. Đã khai ở `ICON` của `balo.js` (tên hiển thị: Da thú, Lông len, Nanh vuốt, Thịt, Vảy cứng, Mảnh băng, Tim lửa, Gel slime, Túi độc, Lõi Rừng, Lõi Đầm, Lõi Sa Mạc, Lõi Tuyết, Lõi Lửa). Chưa có thú nào rơi chúng (bước 2; từ 16/12/2026 đã làm xong).

**Đã cắt thêm 16/12/2026: 3 icon thỏi** (`thoi-dong`, `thoi-bac`, `thoi-vang`, khai `ICON` của `balo.js`: Thỏi đồng / Thỏi bạc / Thỏi vàng). **KHÔNG CÓ SẮT trong game** (người dùng nhắc 16/12/2026; `BAC_TEN` trong `trangbi.js` không có sắt): giáp / mũ bậc 5 dùng Bạc như vũ khí, bỏ `thoi-sat`, `quang-sat`. Còn thiếu: chức năng nung thỏi.

**Icon thỏi xám (người dùng đặt tên 16/12/2026): "Đá đã mài"** (`da-da-mai`, khai `ICON` của `balo.js`; người dùng cho chọn giữa "Đá đã mài" và "Đá đã gia công", Claude chọn "Đá đã mài"). Là bản gia công của Đá (như thỏi là bản nung của quặng). CHƯA chốt: cách làm ra (mài ở Thợ rèn?) và có thay Đá trong công thức bậc 2 không.

(`da` = đá, `da-thu` = da thú.)

### Khối phong cách chung (dán đầu mọi prompt, tấm 4 đổi màu nền)
```
Game inventory item icons for a 2D top-down fantasy survival RPG. Hand-painted pixel-art style, thick crisp dark-brown outlines, soft warm colors (not harsh or glaring), readable when shrunk to 32 px.
Layout: a 4 x 2 grid of 8 separate items on a wide 2:1 canvas (2048x1024), evenly spaced, generous empty space between items, each item centered in its cell and drawn at the same scale.
Background: flat solid pure magenta (#FF00FF), no gradient, no shadows, no glow spilling onto the background.
No frames, no slots, no text, no letters, no numbers, no watermark.
```

### Tấm 1
```
Items in order, row 1: (1) a small bundle of two cut wooden logs, (2) a few broad green leaves, (3) a tied bunch of long straw-green plant fibers, (4) a chunk of grey stone.
Row 2: (5) a coil of tan rope, (6) a folded brown animal hide, (7) two crossed ivory bones, (8) a fluffy tuft of cream wool.
```

### Tấm 2
```
Items in order, row 1: raw ore rocks, same grey-brown rock shape with embedded metal nuggets: (1) copper orange with teal patina, (2) dull iron grey with rusty specks, (3) bright silver-white, (4) rich gold.
Row 2: smelted metal ingots, same trapezoid bar shape: (5) copper, (6) iron (darker grey), (7) silver (bright pale), (8) gold.
```

### Tấm 3
```
Items in order, row 1: (1) a cluster of pale cyan diamond crystals, (2) a cluster of deep green emerald crystals, (3) a black rock with glowing orange lava cracks, (4) a sharp shard of pale blue ice.
Row 2: (5) a glowing red-orange ember heart crystal, (6) two overlapping tough sand-brown scales, (7) a curved fang and a claw, (8) a raw red meat chunk with a bone.
```

### Tấm 4 (nền xanh lá)
```
Use a flat solid pure green (#00FF00) background instead of magenta. None of the items may contain bright green.
Items in order, row 1: (1) a glossy black-violet obsidian shard, (2) a purple venom sac dripping, (3) a soft blob of light blue jelly, (4) a boss core orb wrapped in brown tree roots, amber glow.
Row 2: boss core orbs, same size and round shape, each with its own setting: (5) murky violet with a fang clasp, (6) sandy gold with scarab-wing clasp, (7) icy blue with frost spikes, (8) fiery red with black horn clasp.
```

Tấm 5 (quả / nấm / hoa, nền xanh lá) ĐÃ CÓ trong `assets/vat-pham/`: qua-do, qua-tim, le-gai, qua-tuyet, nam-rung, nam-doc, hoa-oai-huong, hoa-sen. Cắt tấm mới bằng `tools/cat_icon_vat_pham.py`. Gộp: cành khô / cành băng -> go; đá cuội / đá dung nham vụn -> da; các loại lá -> la.

## 6. Còn thiếu ảnh ngoài icon
- Mỏ quặng / đá quý đặt trên map: ĐÃ CÓ 15/12/2026 (đá, đồng, bạc, vàng, kim cương, lục bảo, hắc diệm, dung nham; xem mục 0b).
- Cây / đá / bụi: dùng vật sẵn trên map.

## 7. Thứ tự làm đề xuất (mỗi bước duyệt rồi mới sang bước sau)
1. Balo + rơi đồ từ thú + nhặt.
2. Gắn Rìu, Cuốc, Liềm; chặt cây, đào đá ở Đồng Cỏ.
3. Bảng chế tạo bậc 1-2.
4. Mỏ quặng + nung thỏi + bậc 3 trở lên.
