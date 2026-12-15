# BÀN GIAO - BẢN TÓM TẮT (đọc cái này TRƯỚC, thay cho đọc cả `BAN_GIAO.md`)

**ĐANG LÀM THÚ CƯNG: đọc `VIEC_TIEP.md` (thứ tự việc + điều chưa chốt) và `THIET_KE_THU_CUNG.md`. File mới: `hoso.js`, `aptrung.js`.**


`BAN_GIAO.md` (111 KB) là NHẬT KÝ cũ, KHÔNG đọc nguyên file. Cần chi tiết mục nào thì `grep -n '^## ' BAN_GIAO.md` rồi `sed -n 'A,Bp' BAN_GIAO.md`.

## 1. Đẩy file lên GitHub (người dùng rất bực nếu làm sai)
- Dùng `git` trong bash với token người dùng gửi trong chat. KHÔNG đẩy từng file bằng công cụ GitHub MCP. Chưa có token thì xin.
- Không ghi token vào file, commit hay cấu hình git. Che khỏi đầu ra bằng `sed "s/${TOKEN}/<token>/g"`.
- Clone NHẸ (repo ~716 MB, phần lớn là `assets/`), luôn `-q`, không để tiến trình in ra:
```
git clone -q --depth 1 --single-branch -b the-gioi-mo --filter=blob:none --sparse https://github.com/ngokhanhno01-dev/thu-than-gioi.git r 2>&1 | tail -2
cd r && git sparse-checkout set --no-cone '/*' '!/assets/*' 2>&1 | tail -2   # bỏ ảnh; thêm lại thư mục assets cần dùng
node --check game.js
git add -A && git -c user.name=Claude -c user.email=noreply@anthropic.com commit -q -m "mô tả ngắn"
git push -q "https://x-access-token:${TOKEN}@github.com/ngokhanhno01-dev/thu-than-gioi.git" the-gioi-mo 2>&1 | sed "s/${TOKEN}/<token>/g"
```
- Cần ảnh nào thì `git sparse-checkout add assets/<thư mục>`. Một commit cho cả bước. Mỗi lần đẩy cập nhật bảng trạng thái của kế hoạch đang làm.
- `git rm` file cuối thư mục sẽ xoá luôn thư mục. Đừng commit `__pycache__`.
- Test game: `python3 -m http.server 8767` + Playwright (nếu phiên không chặn).

## 2. Sở thích của người dùng
- Trả lời tiếng Việt, ngắn gọn. Dịu, không chói (`THIET_KE.md`).
- Làm đúng yêu cầu, không tự đổi hướng, không gộp bước. Mỗi bước = một phiên, người dùng duyệt trong game rồi mới sang bước sau.
- Sửa cái mới thì bỏ cái cũ. Làm trên nhánh `the-gioi-mo`.
- Nút: cần trái; phải gồm Đánh, Lăn, Đỡ (+ Kỹ năng).
- Ảnh AI nhờ vẽ nhân vật mặc đồ da thô sơ (ChatGPT chặn ảnh thân trần).

## 2b. Ổ khóa
Mọi thứ liên quan ổ khóa (ô Balo / Kho, kỹ năng chưa mở, ô Khiên, về sau mọi ô / tính năng khóa) dùng ĐÚNG ảnh `assets/ui/nut-o-khoa.png`; không tự vẽ bằng code, không xin vẽ ảnh mới. Cách vẽ: tối đi 0,45 + ổ khóa giữa ô cỡ 0,62 x cạnh ô.

## 2c. Toàn màn hình + khóa ngang (14/12/2026, Android Chrome)
CHỈ dùng cách CÀI VÀO MÀN HÌNH CHÍNH: `manifest.webmanifest` (display fullscreen, orientation landscape) + `icons/booga-192.png`, `booga-512.png`, `booga-maskable-512.png` (logo người dùng vẽ). Mở từ biểu tượng đó thì toàn màn hình thật, luôn ngang, KHÔNG có thông báo Chrome. Trong tab Chrome thường vẫn dùng CSS cũ (`style.css`: cầm dọc thì tự xoay canvas).
**ĐÃ THỬ VÀ BỎ (người dùng chê): tự `requestFullscreen` + `screen.orientation.lock` khi chạm lần đầu (`toanman.js`)**: Chrome hiện thông báo "đang xem toàn màn hình" mỗi lần bật, rất phiền, và Chrome chỉ cho khóa hướng khi đang toàn màn hình nên không có cách khóa ngang trong tab thường mà không có thông báo. Đừng làm lại. **Lỗi "Không thể cài đặt ứng dụng này" (ảnh người dùng gửi 14/12):** do Chrome không tải được manifest ở bản preview Vercel (có đăng nhập) -> thêm `crossorigin="use-credentials"` ở link manifest + `sw.js` tối thiểu (không cache) để đủ điều kiện cài. Nếu vẫn không cài được: thử bằng địa chỉ production công khai (không phải link preview). Nếu cần: thêm công tắc "Toàn màn hình" trong Cài đặt để người chơi tự bật. iOS Safari không hỗ trợ, chỉ có cách thêm vào màn hình chính.

## 2d. Tên game + màn hình chờ (14/12/2026)
Tên: **Booga's Tribe Adventure** (dưới icon: Booga's Tribe). Màn hình chờ: `#cho` trong `index.html` + `cho.js` + cuối `style.css`; thanh tải đếm ảnh nạp qua `loadImg`, tải xong hiện nút Vào Game, bấm mới chạy vòng lặp (`?bake` thì bỏ qua). Ảnh `assets/ui/cho-*` cắt bằng `tools/cat_man_cho.py`.

## 2e. Tải nhanh (14/12/2026)
- Ảnh `assets/map`, `assets/npc`, `trang-bi.png`: game nạp bản **.webp**. **Đổi / thêm PNG ở đó thì chạy `python3 tools/nen_webp.py`** rồi commit cả .webp.
- Lúc đầu chỉ nạp Quảng Trường + Đồng Cỏ; 5 vùng ngoài nạp khi camera cách mép vùng 35 ô (`VUNG_XA` / `napVungGan` trong `game.js`). Ảnh vùng mới phải khai trong `VUNG_XA`, không thêm vào `Promise.all` đầu.
- Việc còn có thể làm: tách nền hồng + hạ màu sẵn (bake) để bớt thời gian xử lý lúc vào game.

## 2f. Trang bị + FPS (14/12/2026)
- Trang bị: nửa phải = đủ thông tin món (đang mặc / đang chọn) + 1 nút **Thay** (mở lưới ô đồ che nửa trái, có ô "Tháo"; chạm món -> nút **Mặc**). Ảnh mũ / giáp / quần / choàng cắt từ `assets/trang-bi/<loại>-<bộ>.webp`.
- Người dùng báo giật (chưa tái hiện được trên máy giả lập): đã hạ dpr tối đa 2 -> 1.5, ảnh vẽ trực tiếp (NPC, cổng, mây) trở lại PNG.

- Giật khi di chuyển đã sửa (14/12, người dùng xác nhận ~47 fps): nền ghép tấm 4x4 ô (`layKhoi` trong `game.js`). Công tắc và số fps tạm đã xóa.
- Bục dịch chuyển: tự sáng theo `GATE_COL` khi trời tối (trong `veToi`), tên vùng theo màu bục (`veTenCong`).

## 2g. Thứ tự 4 việc đang dở (người dùng đồng ý 14/12/2026)
1. Chỉ số giáp (XONG, chờ duyệt, `THEM-CHI-SO.md`); thêm 6 phẩm chất đồ (XONG, chờ duyệt, cuối `THEM-CHI-SO.md`). 2. Item: thú rớt đồ, nhặt vào túi (gồm bước 7 của `THIET_KE_NGAY_DEM.md`). 3. Lưu game. 4. Cân 5 vùng + boss. 5. Huyết Thực, rồi các nút chức năng còn lại.

**Bước 2, rớt trang bị (14/12/2026, chờ duyệt):** `rot.js`. Thường 1% / tinh anh 10% / boss 20%; phẩm theo `VK_CHISO.PHAM`, Tổ Truyền chỉ boss. Cột sáng theo màu phẩm; nhặt bằng nút bàn tay / F. Riêng chủ 30 s (boss 60 s) -> ai cũng nhặt được 60 s -> biến mất (10 s cuối chớp). Chơi chung chưa có nên phần "người khác" mới để sẵn (`chu`, `duoc()`). **Tự bay (14/12/2026, chờ duyệt):** đồ CỦA MÌNH (trong giờ riêng) nằm đất 5 s thì tự bay vào người nếu chủ đứng trong 3 ô (192 px); xa hơn thì nằm chờ, lại gần trong 3 ô mới bay. Túi đầy thì nằm lại đất + báo. Đồ chưa thuộc mình thì chờ giờ chung rồi bấm nút nhặt (`rot.js`: `TU_BAY`, `TAM_BAY`). CHƯA làm: nguyên liệu (da, xương...) rớt từ thú. Nút "Nhận đồ thử" giữ tới khi người dùng duyệt rồi xóa.

## 2h. Khung chiến đấu (14/12/2026, chờ duyệt)
Nút Đánh + 4 kỹ năng + tên vũ khí + cấp / % thông thạo gộp trong `assets/ui/khung-chien-dau.png` (người dùng vẽ); toạ độ ô ở `KCD` trong `game.js`. Tay không: 4 ô trống + ổ khóa, thanh ghi "Tay". Lăn / Cưỡi bên trái khung; Biến về + Đỡ (bên phải) cùng hàng trên khung; Đổi (3 mũi tên xoay, nhỏ) ở góc trên-phải khung (người dùng chỉ chỗ).

## 3. Lỗi hay gặp (đã lặp nhiều lần)
- **Đi xuyên tế đàn:** tế đàn mới phải có MẶT NẠ phủ kín như `platBlocked` (`altarNBlocked`, `game.js`), không dùng vài chân chặn nhỏ. Test đi vòng và đi thẳng vào (`window.__g.blocked` / BFS) trước khi báo xong. Chi tiết: `BAN_GIAO.md` mục "LỖI HAY GẶP: NHÂN VẬT ĐI XUYÊN TẾ ĐÀN".
- **Lún chân:** tế đàn vẽ theo dải ngang 12 px, `z = đỉnh dải - 8` (vòng lặp `D` trong `game.js`). Độ chìm xuống nền chỉnh ở `ALT_SINK`. Chi tiết: mục "TẾ ĐÀN: VẼ THEO DẢI NGANG".
- Vùng tế đàn mới: dùng `a.y + ALT_SINK` trong mặt nạ và `iw`.

## 4. Bản đồ file
| File | Nội dung | Cỡ |
|---|---|---|
| `game.js` | map, va chạm, vẽ, vòng lặp chính, `ATK_T` | 321 KB |
| `thu.js` | thú, đàn, vùng đập | 244 KB |
| `nhanvat.js` | nhân vật, trang bị, `veVuKhi` | 35 KB |
| `thongbao.js` | khung thông báo bên trái (KN, đồ rớt / nhặt, đầy túi): `TB.kn / trangBi / vat / bao`; tối đa 3 khung, 3 s, dư thì xếp hàng chờ (người dùng chốt). Chờ duyệt. VIỆC KẾ (người dùng chốt 14/12, chưa làm): đồ có hình rớt ra, của mình (người kết liễu) thì ~5 s tự bay vào người, đứng xa hơn ~3 ô thì không bay; không phải của mình thì chờ hết giờ riêng rồi bấm nút nhặt | nhỏ |
| `rot.js` | rớt trang bị khi thú chết: tỉ lệ `TL`, bậc theo vùng, vẽ dưới đất, tự nhặt | nhỏ |
| `nhat.js` | nhặt tay: danh sách vật, nút, vòng đếm giây, mọc lại (`CHE-TAO.md` mục 0) | nhỏ |
| `assets/vu-khi/vu-khi.js`, `neo.js` | bảng vũ khí, điểm neo tay | nhỏ |
| `THIET_KE.md`, `THIET_KE_MAP.md`, `THIET_KE_THU.md` | thiết kế (chỉ đọc khi đụng đúng phần) | |
| `THEM-THU.md` (190 KB), `HUONG-DAN-*.md`, `PROMPT_VE_LAI_THU_5_VUNG.md` | thêm thú / cắt ảnh: chỉ đọc khi làm đúng việc đó | |

## 5. Tìm trong file lớn (BẮT BUỘC)
Không `cat` / `view` nguyên `game.js`, `thu.js`, `THEM-THU.md`, `BAN_GIAO.md`. Dùng `grep -n '<từ khoá>' file | head`, rồi `sed -n 'A,Bp' file` hoặc `view` với `view_range` (tối đa ~150 dòng mỗi lần).

## 6. Việc đang làm
**Chỉ số (12/12/2026): XONG cơ bản Đồng Cỏ + nhân vật cấp 1.** Chi tiết + việc còn lại: `THEM-CHI-SO.md`. Nút Biến Về đã làm 13/12/2026 (mục cuối `THEM-CHI-SO.md`), chờ duyệt + icon (`PROMPT_ICON_BIEN_VE.md`).
**Thu thập + chế tạo:** `CHE-TAO.md` (13/12/2026: mới có danh sách + prompt icon, chờ duyệt, chưa code).
Thêm vũ khí: xem `THEM-VU-KHI.md` (bảng trạng thái cuối file; nhật ký chi tiết ở `NHAT-KY-VU-KHI.md`). Thêm thú: `THEM-THU.md`. Cổng dịch chuyển + mây che vùng: `BAN_GIAO.md` mục "CỔNG DỊCH CHUYỂN" (dòng ~32).

**Quảng trường (13/12/2026):** quy hoạch lại theo đường lưới + trạm NPC, khu luyện tập có hình nộm test dame, nút tương tác NPC: `QUANG-TRUONG-BO-CUC.md` (chờ duyệt trong game).

## 7. Chọn mục tiêu + nút đổi vũ khí (12/12/2026, chờ người dùng duyệt trong game, chưa test trình duyệt)
- Mũi tên đỏ chỉ xuống trên đầu thú đang là mục tiêu: `thu.js`, khối "CHỌN MỤC TIÊU" (`capNhatMt`, `veMuiTen`, `huongDen`, hằng `MT_*`). Điểm = 0,55 x khoảng cách + 0,45 x % máu (thấp = ưu tiên). Đánh trúng con nào thì KHÓA con đó (không nhảy sang con khác) tới khi chết / xa > 460 px / thôi đánh 3 s.
- Bấm Đánh: mục tiêu trong 200 px (`ATK_NHAM_R`, `game.js`) thì đòn quay về phía nó, kể cả khi đang đẩy cần.
- (CŨ, đã bỏ 14/12/2026) Nút `Tay/Kiếm` / `Đổi vũ khí`: giờ đổi vũ khí qua màn hình Trang bị (mục 13).


**Mục tiêu NPC / hình nộm + nút Đổi (14/12/2026, chờ duyệt):** `thu.js` `mt.vat`, `doiMucTieu` (nút `doi` / phím Tab, vòng qua thú, hình nộm, NPC trong 300 px, giữ 8 s). Hình nộm: mũi tên đỏ + tự nhắm. NPC: mũi tên vàng (`drawNpcTags`).

## 8. Đã bỏ đồ test (12/12/2026)
Không còn nút thử, phím tắt thử, `?dbg` / `window.__g`, `test-nhan-vat.html`, `tools/test_thu_cuoi.py`. Các dòng cũ nhắc tới chúng (kể cả nút `Tay/Kiếm`, `window.__g.blocked`) không còn đúng. Cần test thì chèn hook tạm trong bản sao cục bộ, KHÔNG commit. `?bake` chỉ dành cho `tools/bake_thu_cuoi.py`.

## 9. Nút bàn tay + nút yên ngựa (13/12/2026, chờ người dùng duyệt)
- Bàn tay (`nhat`, chỉ hiện khi gần vật, phím F) ở chỗ người dùng chấm; trên đầu vật chỉ còn tên + mũi tên (`nhat.js`). Chặt / đào sau này dùng chung nút.
- Yên ngựa (`cuoi`, phím M, W-236) bên TRÁI Lăn (W-178); thanh dưới né theo nút yên.
- `pl.thuCuoi` = thú đang trang bị. TẠM gắn `'ngua-thuong'`; làm màn hình trang bị thì đổi thành `null` mặc định.

## 10. Balo (13/12/2026, chờ duyệt)
`balo.js`: mở bằng icon balo ở thanh dưới / phím I. 100 ô (5 cột, vuốt / thanh cuộn), cùng loại gộp 1 ô; đồ nhặt vào balo (chỉ lưu trong bộ nhớ). Vứt bỏ bấm 2 lần. Sử dụng CHƯA có công dụng. Ảnh `assets/ui/balo-*.png` cắt bằng `tools/cat_balo.py`. Đủ icon cho 30 vật nhặt (+ go, day-thung để sẵn cho chế tạo).

## 11. Ô khóa + NPC Kho (13/12/2026, chờ duyệt)
Balo mở 50/100 ô, Kho mở 10/100 (`TUI.mo`, `KHO.mo` trong `balo.js`; hệ thống tiền tệ sau này tăng 2 số này). NPC Kho (`game.js` NPCS `kho: true`, `assets/npc/kho.png`): lại gần -> nút bàn tay / F -> Mở Kho (Lấy Đồ Ra) / Cất Đồ Vào Kho / Thôi. Đồ trong kho cũng chỉ lưu trong bộ nhớ.

## 12. Ngày đêm (14/12/2026)
Thiết kế + bảng bước: `THIET_KE_NGAY_DEM.md`. Bước 1 (đồng hồ `gio()`, lớp tối `veToi`, khung bản đồ mới có vòng giờ) đã đẩy, chờ duyệt. Khung bản đồ cũ `khung-ban-do.png` đã xoá. Bước 3b (thú ngủ lúc đêm sâu, `thu.js` `capNhatNgu` / `danhThuc` / `veZzz`) đã đẩy, chờ duyệt. Bước 4 (tinh anh, `capNhatTinhAnh`) + mở đủ 6 vùng đã đẩy, chờ duyệt. Bước 5 (kỹ năng tinh anh: `knTA`, `huGoi`, `hoiDan`, `dayNguoi`, lối thoát vòng sáng ở mọi pha) đã đẩy, chờ duyệt; số chỉnh ở các hằng `TA_*` trong `thu.js`. Chưa làm: phần thưởng KN + rớt vật phẩm (người dùng dặn làm sau khi duyệt vùng). Trong `thu.js` lấy loài của 1 con bằng `b.L`, KHÔNG dùng `LOAI[b.id]`.

## 13. Màn hình Trang bị (14/12/2026, chờ duyệt trong game)
`trangbi.js` (cùng kiểu `balo.js`): mở bằng icon "Trang bị" (ô 3 thanh dưới) / phím T; Esc, nút X hoặc bị đánh thì đóng. Khung `assets/ui/trang-bi-khung.png`: nửa trái = nhân vật trên bệ đá + 9 ô (cột trái Mũ / Giáp / Quần, cột phải Choàng / Vũ khí / Khiên, hàng dưới Rìu / Cúp / Liềm; đã bỏ ô Găng tay). Toạ độ theo px ảnh khung (hằng `SLOTS`, `BE`, `V` đầu file).
- **TÚI TRANG BỊ RIÊNG, KHÔNG nằm trong Balo** (người dùng chốt: Balo chỉ để nguyên liệu, thuốc; để trang bị chung thì khó tìm). Mỗi món 1 chỗ, không gộp, tối đa `MAX` = 100.
- Cách dùng (người dùng chọn "cách 2"): chạm ô -> nửa phải hiện món đang mặc + danh sách món CÙNG LOẠI trong túi (hiếm trước, rồi tổng chỉ số), kéo / lăn để cuộn; chạm 1 món -> so sánh chỉ số với món đang mặc (xanh tốt hơn, đỏ kém hơn); Mặc = đổi, món cũ tự về túi; Tháo = về túi.
- Món đồ: `{ loai: 'mu'|'giap'|'quan'|'choang'|'riu'|'cup'|'liem', ten, pham: 'thuong'|'hiem', anh?, cs: [['Thủ', 5], ['Máu', 20]] }`. Hệ rớt đồ gọi `TRANGBI.them(món)`; `TRANGBI.tong()` = tổng chỉ số đang mặc cho hệ chỉ số; `TRANGBI.tui()`, `TRANGBI.daMac()`, `TRANGBI.dat(loai, món)`, `TRANGBI.thao(loai)`.
- Ô Vũ khí / Khiên (`RIENG`) CHƯA vào túi: chạy theo hệ vũ khí + nút Khiên riêng của game. Ô Vũ khí chỉ hiện vũ khí đang cầm (`GAME.vkLoai`, `GAME.vkBac`, ảnh `assets/vu-khi/<loại>-<bậc>.png`). **ĐÃ NỐI (14/12/2026, chờ duyệt trong game, mới test logic bằng node + `node --check`, chưa test trình duyệt):** mặc / tháo gọi `TRANGBI.dongBo()` -> (1) `GAME.trangBi(loai, món.bo)` = `rig.equip` cho mũ / giáp (áo) / quần / choàng; **Quần giờ là ô riêng** (`rig.eq.quan`, `nhanvat.js`: quần vẽ theo `eq.quan`, lót màu áo / quần theo từng món); (2) `GAME.datChiSo()` cộng chỉ số 'Máu' / 'Công' / 'Thủ' (số cộng thẳng) vào `pl.hpMax` / `pl.cong` / `pl.thu` (`datChiSoTheoCap`, `game.js`), tháo thì hạ máu về mức tối đa mới. Món đồ phải có trường `bo` = id bộ trong `BO_TB` (la, da, xuong, dong, bac, vang, kimcuong, ngoc, hacdiem, dungnham, lansu, tuanloc, void), vd `{ loai: 'giap', bo: 'dong', ten, pham, cs: [['Thủ', 30], ['Máu', 200]] }`. Rìu / cúp / liềm chỉ cộng chỉ số (chưa đổi hình, chưa có công dụng chặt / đào / gặt). **Vũ khí + Khiên CŨNG VÀO TÚI (14/12/2026, người dùng chốt hướng 1 vì tinh anh rớt cả 9 loại, xem `THIET_KE_NGAY_DEM.md` mục 4):** món `{ loai: 'vukhi', vk: 'kiem'..., bac 1..11, cap 1..100 }` và `{ loai: 'khien', bac, cap }` (dựng bằng `TRANGBI.themVuKhi(vk, bac, cap, pham)` / `themKhien(bac, cap, pham)`, icon `assets/vu-khi/<loại>-<bậc 2 chữ số>.png`, `khien-NN.png`). Mặc -> `GAME.vuKhi` / `GAME.khien` (`rig.setVuKhi`, `rig.setKhien`, `rig.vk.cap` = cấp; công vẫn do `vkCapNhatChiSo` tính bằng `VK_CHISO.cong`, KHÔNG đi qua `TRANGBI.tong()`). Tháo = tay không / bỏ khiên. **Cung / Nỏ (2 tay) và khiên (người dùng chốt 14/12/2026):** mặc Cung / Nỏ khi đang mặc khiên -> khiên VĂNG VỀ TÚI (túi đầy mà phải đổi món thì không cho mặc); mặc Cung / Nỏ trước -> ô Khiên có Ổ KHÓA (tối + ảnh chung `assets/ui/nut-o-khoa.png`, chạm chỉ báo "bị khóa", không chọn / không mặc được). Đổi sang vũ khí 1 tay thì mở khóa, khiên không tự mặc lại. Code: `khoaKhien`, `catKhien`, `mac` trong `trangbi.js`. Giáp thử: `TRANGBI.themGiap(loai, bac, cap)` (số TẠM, cân bằng ở bước rớt đồ). **2 nút thử cũ (Đổi vũ khí, Khiên) đã BỎ**, thay bằng nút tạm "Nhận đồ thử" (góc trên trái, `nhanDoThu` / `TRANGBI.doThu`): mỗi lần bấm nhận 1 món ngẫu nhiên vào túi; XÓA khi làm xong bước 7 (rớt trang bị). Mới test logic bằng node (stub), chưa test trình duyệt. Chưa có lưu game.
- Chưa có hệ rớt đồ nên trong game túi đang RỖNG (chưa thấy danh sách được). Đã test bằng trang thử có đồ mẫu (chọn ô, so sánh, Mặc, Tháo, cuộn, cỡ 1280x720 và 844x390).
- Nhân vật trên bệ vẽ bằng `GAME.veNguoi(ctx, x, y, cao)` (`game.js`, gọi `rig.draw`, cao = px màn hình). Chỉnh ở `NV_CAO` (nhân vật thật cao ~52 px thế giới) và `BE_CHAN`.

**Túi trang bị + nút quản lý (15/12/2026, chờ duyệt trong game; test logic bằng node, chưa test trình duyệt):** `trangbi.js`. Nút **Túi** (màn chính, và cạnh nút Thay khi đã chọn ô) mở lưới TẤT CẢ món trong túi (xếp vũ khí, khiên, mũ, giáp, quần, choàng, rìu, cúp, liềm; phẩm cao trước). Nửa phải: thông tin + so sánh với món đang mặc, 5 nút: **Mặc**, **Chọn** (bật chọn nhiều, chạm ô để tick), **Chọn tất cả / Bỏ hết**, **Khóa / Mở khóa** (`m.khoa`, ổ khóa nhỏ góc ô dùng `nut-o-khoa.png`), **Vứt** (bấm 2 lần trong 3 s; mất luôn, KHÔNG rớt ra đất; món khóa được giữ lại). Khóa / Vứt tác động lên món đang chọn (hoặc các món tick). Chưa có lưu game nên cờ khóa cũng chỉ trong bộ nhớ.

## Màn hình Nhân Vật (14/12/2026, chờ duyệt trong game)
`hoso.js` (`HOSO`): mở bằng icon "Nhân vật" (ô 1 thanh dưới, cạnh Balo) / phím C; Esc, nút X hoặc bị đánh thì đóng. Dùng lại khung `trang-bi-khung.png`. Người dùng chốt bố cục: ngăn TRÁI (rộng) = bảng chỉ số mỗi dòng một ô (Máu / Công / Thủ ghi gốc + đồ + vũ khí, Chí mạng, ST chí mạng), cuối là vũ khí + nội tại + thông thạo; ngăn PHẢI = nhân vật + cấp + thanh KN. Chỉ đọc số.
