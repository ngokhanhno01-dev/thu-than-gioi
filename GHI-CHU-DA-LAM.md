# GHI CHÚ CÁC PHẦN ĐÃ LÀM (tách từ `BAN_GIAO_TOM_TAT.md` 15/12/2026)

Chỉ đọc khi sửa đúng phần đó (toàn màn hình, tải nhanh, trang bị + FPS, khung chiến đấu, chọn mục tiêu, balo, kho, ngày đêm, màn Trang bị, màn Nhân Vật).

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

## Thông tin vật phẩm trong Balo (16/12/2026, CHỜ DUYỆT)
Chọn 1 vật ở Balo / Kho: hiện tên, loại, số lượng + 4 dòng nguồn / công dụng. Dữ liệu ở `vatpham.js` (nguồn + loại ghi tay; ăn được lấy từ `DOIKHAT.giaTri`, làm ở trạm từ `CHETAO.ct`, chế đồ từ `CONGTHUC`). Vật mới: thêm vào `them(...)` trong `vatpham.js`.
