# PROMPT LÀM "SỰ KIỆN GIÁNG SINH" (Ông Già Noel 1 HP + Bông Tuyết + đổi quà) — CHIA TỪNG BƯỚC

> File này là **bản giao việc** cho mọi Claude làm sự kiện Giáng Sinh. Đọc hết mục A–D rồi làm ĐÚNG MỘT BƯỚC ở mục E (bước đầu tiên chưa đánh dấu ✅ ở mục F). Làm xong: kiểm tra, commit, **đẩy lên GitHub ngay**, đánh dấu ✅ ở bảng tiến độ (mục F) trong chính file này rồi dừng và báo người dùng.
> Repo: `ngokhanhno01-dev/thu-than-gioi`, nhánh `main`. Token GitHub do người dùng đưa trong cuộc trò chuyện (KHÔNG ghi token vào file/commit). Đẩy từng bước nhỏ.
> File này THAY THẾ các con số trong `game-moi/THIET_KE_SU_KIEN_GIANG_SINH.md` (bản kế hoạch ban đầu); phần lý do/phân tích ở file đó vẫn đúng.

---

## A. QUY TẮC BẮT BUỘC (rút từ `CLAUDE.md` — đọc lại file gốc nếu nghi ngờ)

1. Thêm/sửa/xóa ảnh, video, âm thanh, font ⇒ chạy `python3 tools/gen-tai-truoc.py` **SAU khi `git add`** ảnh mới (script dùng `git ls-files`), rồi commit `game-moi/tai-truoc.json` cùng lần commit.
2. Mỗi lần đẩy: tăng tên cache trong `pwa-moi-sw.js` (`ttg-moi-vNN`, xem số thật, hiện ~v158), KHÔNG đổi tên kho `ttg-moi-data`; `node --check` mọi file JS trước khi commit; file JS mới nạp qua `game-moi/81-nut-moi.js` (mẫu: các dòng nạp ở cuối file, có `?v=N`; sửa file nào thì tăng `?v=` của file đó).
3. Luật Firebase: bản đang dùng là **`RTDB_RULES_V9.json`** (V8 cũ hơn, `CLAUDE.md` chưa cập nhật). Sửa thẳng vào V9, KHÔNG tạo V10. Mỗi khi sửa luật phải báo người dùng "dán lại toàn bộ file vào Firebase Console → Realtime Database → Rules → Publish". Code phải chạy được (chỉ mất tính năng mới) khi luật mới chưa được dán, và `console.warn` rõ ràng.
4. Dữ liệu lưu cục bộ dùng khóa `ttg_moi_*` (tự đồng bộ đám mây qua `86b-luu-dam-may.js`). Khóa của sự kiện này: `ttg_moi_noel_v1`.
5. Đừng liệt kê cả thư mục `game-moi/` (hàng trăm ảnh). Chỉ đọc đúng file cần (mục C).
6. Công cụ GitHub (MCP) KHÔNG đẩy được file ảnh nhị phân. Ảnh đưa vào repo bằng token (`git push`) hoặc người dùng tự upload. Nếu không đẩy được ảnh thì làm phần code trước (dùng ảnh tạm), ghi rõ vào báo cáo.
7. Mỗi bước một commit, đẩy ngay. Không chạy game thật được: test bằng trang giả lập + Playwright headless nếu có (stub các module `TTG*`, chụp ảnh, **xóa file test trước khi commit**). Ghi rõ trong báo cáo cái gì đã test / chưa.
8. Văn phong trả lời người dùng: tiếng Việt, ngắn gọn, nói thật phần chưa chắc.

## B. THIẾT KẾ ĐÃ CHỐT (không tự đổi; đổi số thì sửa trong `CFG`)

**Tổng quan:** Boss "Ông Già Noel" (1 HP) xuất hiện nhiều lần mỗi ngày ở map **Tuyết Nguyên** (soVung 1, slug `tuyet-nguyen`). Hạ nó rớt **Bông Tuyết**. Nút **Giáng Sinh** ở sảnh mở bảng đổi quà.

**Lịch (giờ Việt Nam UTC+7), dùng lại cách của `103-boss-than-the-gioi.js`:**
- 12 lượt/ngày, dồn vào **07:00–23:00**, cách nhau ~80 phút; giờ chính xác trong từng khung lấy từ HẠT GIỐNG (ngày VN + số lượt) để mọi máy thấy cùng lịch, không cần server.
- Mỗi lượt boss có mặt **20 phút** (`CFG.phutCoMat`).
- Ngày bắt đầu / kết thúc: `CFG.batDau = '2026-12-07'`, `CFG.ketThuc = '2026-12-25'` (**ĐÃ CHỐT**: bắt đầu 07/12/2026, kết thúc hết ngày 25/12/2026 = 0h ngày 26/12; `ketThuc` tính TRỌN ngày). Ngoài khoảng đó boss ẩn; nút Giáng Sinh vẫn mở thêm `CFG.ngayDoiThem` (mặc định 3) ngày để đổi nốt. Làm trên nhánh `demo-thu-moi`, tới ngày người dùng tự merge vào `main`.
- Khi đến giờ: thông báo nổi (toast) cho người đang online "Ông Già Noel xuất hiện ở Tuyết Nguyên!".

**Boss 1 HP:**
- MỖI NGƯỜI tự đánh được **1 lần mỗi lượt** (không tranh nhau 1 con). Hạ boss = nhận Bông Tuyết. Không mất thú, không trừ gì của người chơi. Đánh trong trận thường của game (đánh 1 đòn là chết).
- Mỗi lượt đã hạ thì boss biến khỏi map của người đó cho tới lượt sau (lưu `luot` đã hạ trong `ttg_moi_noel_v1`).

**Nguồn Bông Tuyết (đã tính để người không online 24/24 vẫn đổi hết):**
- Hạ boss: **2 Bông Tuyết/lần** (`CFG.rotMoiLan`).
- **Điểm danh sự kiện mỗi ngày: 5 Bông Tuyết** (`CFG.diemDanh`), bấm nút trong bảng sự kiện, 1 lần/ngày VN, không cần canh boss.

**Bảng đổi quà (tổng 120 Bông Tuyết, mỗi món đổi 1 lần/tài khoản; `CFG.gia`):**
| Quà | Giá |
|---|---|
| Skin Giáng Sinh Nam (`giang-sinh-nam`) | 10 |
| Skin Giáng Sinh Nữ (`giang-sinh-nu`) | 10 |
| Khung UI chiến đấu Giáng Sinh | 15 |
| Danh hiệu "Giáng Sinh Vui Vẻ" | 20 |
| Sách kỹ năng "Giáng Sinh Vui Vẻ" | 25 |
| Thú Tuần Lộc (hệ Tuyết, độ hiếm EVENT) | 40 |
Ước tính mỗi ngày: ít chơi ~9, bình thường ~13, chăm ~29 Bông Tuyết ⇒ đủ 120 sau ~14 / ~10 / ~5 ngày. Sự kiện càng ngắn thì phải hạ giá hoặc tăng thưởng; mọi số nằm trong `CFG`.

**Chi tiết quà:**
- **Skin Nam/Nữ:** ĐÃ CÓ trong repo (`64b-chon-nhan-vat.js`, `nhan-vat/nam|nu/giang-sinh-*`). Chỉ gọi `TTGNHANVAT.moKhoa('nam'|'nu', id)`. Skin không phân giới (ai cũng mặc được).
- **Danh hiệu "Giáng Sinh Vui Vẻ":** thêm vào `LIST` của `76-admin-danh-hieu.js` (id gợi ý `noel`, ảnh `game-moi/danh-hieu/img-title-giang-sinh.webp`, chỉ số `cs` là SỐ MẪU). Hiện id bị chốt bằng `^(admin|vip[1-7]|top[1-3])$` ở nhiều chỗ (`86c-online-chat.js` `DH_OK`, `RTDB_RULES_V9.json`: chat/mapPres/mapChat/adminTitles/titleSel) ⇒ thêm `noel` vào TẤT CẢ rồi báo người dùng dán lại luật. Chưa dán thì chỉ người sở hữu thấy danh hiệu (chat vẫn gửi được nhờ cơ chế gửi lại không kèm `dh`).
- **Khung UI chiến đấu:** thêm 1 khung vào `79-khung-ui.js` (id `noel`). Ảnh mới là 1774x887 (tỉ lệ 2:1), còn canvas hệ thống là 1622x483 (~3.4:1) ⇒ phải cân lại và đo lại tọa độ `G` (vòng Rank `cx,cy,r`, `name`, `bac`, `sh`, `hp`, `sp`, `lv`, `he`, `hiem`, `light`). Hỏi người dùng nếu cần chọn cắt/giãn.
- **Thú Tuần Lộc:** hệ **Tuyết**, độ hiếm mới **EVENT** hiển thị chữ cầu vồng như SR "Đặc biệt" (xem chú thích màu neon độ hiếm trong `54-thu-than.js`, bảng độ hiếm trong `56b-loai.js` `DO_HIEM`). Ảnh gốc có 3 dạng (nhỏ/vừa/lớn) = 3 giai đoạn tiến hóa. Cách trao thú: theo đúng cơ chế trao thú/trứng hiện có (xem `104-trung-than.js`, `51-thu-moi.js`).
- **Sách kỹ năng "Giáng Sinh Vui Vẻ":** vật phẩm loại `sach` trong Balo (`53-balo.js`). Hiệu ứng: gây **200% sát thương**, kèm trạng thái **Lạnh** (giảm tốc độ đánh), **hồi máu** và **hút máu**. VFX: 6 khung cắt từ ảnh lưới 3x2. Kiểm tra `56c-buff.js`, `31-combat-fx.js`, `57-fx-ky-nang-boss.js`, `73-luat-trang-bi.js` xem đã có làm chậm tốc đánh / hút máu chưa; chưa có thì thêm tối thiểu.

## C. CODE ĐÃ CÓ — TÁI DÙNG, ĐỪNG VIẾT LẠI (đọc đúng phần cần)

- Lịch theo hạt giống + trạng thái boss: `103-boss-than-the-gioi.js` (đọc đầu file + `CFG`), nối map ở `89-tham-hiem-map.js`, cầu nối `82-tham-hiem-auto.js`, trận ở `index.html`.
- Quái vùng Tuyết Nguyên: `102-quai-vung.js` (mob-001..; `soVung:1`, `slug:'tuyet-nguyen'`; ảnh quái 128x128 RGBA trong `game-moi/quai/`).
- Balo + vật phẩm: `53-balo.js` (`CAT`, `LOAI`, `inv`). Cửa hàng/lưới ô để mượn kiểu: `85-cua-hang.js`. Tiền tệ: `66-tien-te.js`. Điểm danh để mượn cách tính ngày: `124-diem-danh.js`.
- Nút sảnh + nạp file: `81-nut-moi.js`, `52-nut-vuong.js`, `59-nut-tham-hiem.js`. Thông báo: `64-thong-bao.js` (`TTGTBAO.toast`), `106-thong-bao-roi.js`.
- Skin: `64b-chon-nhan-vat.js` (`TTGNHANVAT`). Danh hiệu: `76-admin-danh-hieu.js` (`TTGDH`). Khung UI: `79-khung-ui.js` (`TTGKHUNG`), HUD trận `68-hud-tran.js`. Thú: `54-thu-than.js`, `56b-loai.js`, `75-tien-hoa-thu.js`.
- Giờ máy chủ: `TTGNET.offset()` (`86c-online-chat.js`). Đồng bộ đám mây: `86b-luu-dam-may.js`.

## D. KIẾN TRÚC CHỌN SẴN

- 1 file mới `game-moi/131-su-kien-noel.js` (module `TTGNOEL`), nạp SAU các module phụ thuộc qua `81-nut-moi.js`. Toàn bộ số nằm trong `CFG`. Dữ liệu lưu: `ttg_moi_noel_v1 = { tuyet: số Bông Tuyết, luot: {mã lượt đã hạ}, dd: 'YYYY-MM-DD điểm danh gần nhất', da: {id quà đã đổi} }`.
- Ảnh gom vào `game-moi/su-kien-noel/` (boss, thú 3 dạng, sách, VFX 6 khung, nút, bông tuyết, khung bảng, bộ nút/thanh). Danh hiệu và khung UI theo thư mục của chúng (`danh-hieu/`, `khung/`).
- Không đụng lõi chiến đấu ngoài những chỗ bước 5 bắt buộc. Có công tắc tắt nhanh `?noel=0` để gỡ lỗi.

## E. CÁC BƯỚC (làm lần lượt, mỗi lần đúng một bước)

### Bước 0 — Xử lý ảnh + chốt thông số
- Ảnh người dùng vẽ có nền hồng/magenta (~#FF00FF), riêng VFX nền xanh lá (~#00FF00). Viết `tools/xu-ly-anh-noel.py` (Pillow) tách nền thành trong suốt (khoảng cách màu + làm mềm viền, tránh ăn vào màu đỏ/xanh của ảnh), cắt mảnh, đặt tên/cỡ theo bảng mục D. Ảnh gốc 1254–2172px ⇒ thu nhỏ hợp lý (boss/thú ≤ 1024px, icon ≤ 256px) để nhẹ.
- Cắt: thú 3 dạng (1672x941 → 3 ảnh), VFX lưới 3x2 → 6 ảnh, bộ khung nút (7 mảnh) → từng mảnh.
- Hỏi người dùng ngày bắt đầu/kết thúc nếu chưa có. Cập nhật `CFG`.
- Chạy `tools/gen-tai-truoc.py`, tăng cache SW, commit.

### Bước 1 — Lõi sự kiện: lịch + boss + rớt Bông Tuyết
- `131-su-kien-noel.js`: lịch hạt giống (12 lượt, 07:00–23:00), `dangCoMat()`, mã lượt, trạng thái "đã hạ" theo lượt.
- Vẽ Ông Già Noel ở map Tuyết Nguyên (nối `89`), bấm vào là vào trận 1 HP, thắng = +`rotMoiLan` Bông Tuyết, thua/bỏ chạy không mất gì. Toast khi đến giờ. Ngoài khoảng ngày sự kiện: ẩn.
- Item Bông Tuyết hiện trong Balo (icon `bong-tuyet`).

### Bước 2 — Nút Giáng Sinh + bảng sự kiện + điểm danh
- Nút ở sảnh (icon nút sự kiện), bảng dùng khung sự kiện + bộ nút/thanh. Hiện số Bông Tuyết, đếm ngược tới lượt boss kế, nút "Điểm danh" (+5/ngày).
- Lưới 6 ô quà với giá (chưa trao quà thật).

### Bước 3 — Quà dễ: 2 skin + danh hiệu + khung UI
- Đổi Bông Tuyết lấy 2 skin (`moKhoa`), danh hiệu (`76` + luật V9, báo người dùng dán), khung UI (`79`, cân tỉ lệ + đo tọa độ). Đổi 1 lần/tài khoản, trừ Bông Tuyết, đánh dấu "Đã đổi".

### Bước 4 — Thú Tuần Lộc (độ hiếm EVENT)
- Độ hiếm EVENT (cầu vồng), hệ Tuyết, 3 giai đoạn tiến hóa, cách trao thú vào kho.

### Bước 5 — Sách kỹ năng "Giáng Sinh Vui Vẻ"
- Vật phẩm sách trong Balo, cách học/lắp kỹ năng theo hệ thống hiện có; hiệu ứng 200% sát thương + Lạnh + hồi máu + hút máu; VFX 6 khung.

### Bước 6 — Hoàn thiện + kiểm thử
- Chỉnh số theo ngày sự kiện thật, thử tay từng quà, kiểm tra không đổi quá 1 lần, kiểm tra ngoài khoảng ngày, gỡ nút/chế độ test, cập nhật `GHI_CHU.md`.

## F. BẢNG TIẾN ĐỘ (Claude cập nhật sau mỗi bước)

| Bước | Nội dung | Trạng thái |
|---|---|---|
| 0 | Xử lý ảnh + chốt thông số | ✅ (ảnh đã tách nền, ngày đã chốt; số ngày ghi vào `CFG` ở bước 1) |
| 1 | Lõi sự kiện: lịch + boss + Bông Tuyết | ⬜ |
| 2 | Nút Giáng Sinh + bảng + điểm danh | ⬜ |
| 3 | 2 skin + danh hiệu + khung UI | ⬜ |
| 4 | Thú Tuần Lộc (EVENT) | ⬜ |
| 5 | Sách kỹ năng + VFX | ⬜ |
| 6 | Hoàn thiện + kiểm thử | ⬜ |

## G. VIỆC NGƯỜI DÙNG CẦN LÀM (nhắc đúng lúc)

- Chốt ngày bắt đầu / kết thúc sự kiện (trước bước 1).
- Gửi lại 10 ảnh gốc nếu phiên làm việc mới chưa có (boss, thú 3 dạng, sách, VFX, nút sự kiện, bông tuyết, khung bảng, bộ khung nút, danh hiệu, khung UI chiến đấu) và upload vào repo nếu Claude không đẩy được ảnh.
- Sau bước 3 (và mọi lần sửa luật): **dán lại toàn bộ `RTDB_RULES_V9.json` vào Firebase Console → Realtime Database → Rules → Publish**.
- Thử trong game thật và báo lỗi/cỡ ảnh lệch (Claude không chạy được game).

## H. GHI CHÚ SAU BƯỚC 0

- Script: `tools/xu-ly-anh-noel.py --nguon <thư mục ảnh gốc>` (cần pillow, numpy, scipy). Ảnh gốc KHÔNG commit.
- Ảnh kết quả ở `game-moi/su-kien-noel/`: `boss-noel`, `thu-tuan-loc-1..3` (3 giai đoạn), `sach-gsvv`, `icon-lanh` (icon debuff Lạnh), `bong-tuyet`, `nut-su-kien`, `vfx-1..6` (512x512), `khung-bang` (có nút X, ô tiêu đề), `bo-nut-1..8-*` (**8 mảnh**, không phải 7).
- Danh hiệu: `game-moi/danh-hieu/img-title-giang-sinh.webp` (720x238). Khung UI chiến đấu: `game-moi/khung/khung-chien-dau-noel.webp` (1400x614, đã cắt sát viền; bước 3 phải đo lại tọa độ `G`).
- Cache SW đã lên `ttg-moi-v159`.
