# HƯỚNG DẪN THÊM THÚ CƯỠI MỚI (làm nhanh theo mẫu ngựa/hổ/voi/sói) - viết 09/12/2026

Dành cho Claude sau. Người dùng gửi sprite sheet mới thì làm đúng các bước dưới đây, khoảng 10-15 phút, không cần viết code mới.
Quy ước chung (tiếng Việt, ngắn gọn, đẩy bằng `git` + token trong chat, ĐẨY TRƯỚC TEST SAU, cập nhật `THEM-THU.md`) xem `CLAUDE.md`, `BAN_GIAO.md`, `THEM-THU.md`.

## ⚠️ LỖI CHƯA SỬA: DẤU CHÂN CỦA HỔ, VOI, SÓI BỊ NGƯỢC (người dùng báo 09/12/2026)
- Ngựa thường đã được người dùng duyệt là ĐÚNG. **Hổ thường, Voi thường, Sói tuyết thường đều bị ngược dấu chân.** Người dùng sẽ nhờ Claude phiên sau sửa. Nếu bạn là Claude đó: sửa lỗi này TRƯỚC khi thêm thú cưỡi khác, và khi thêm thú mới nhớ kiểm tra dấu chân ngay từ đầu.
- Code dấu chân nằm trong `game.js`, hàm `stampPrint` + `drawPrints` + `printCenter` (tìm `PRINT_SPLIT`). `drawPrints` xoay theo hướng chạy (`ctx.rotate(p.a)`), rồi `if (Math.cos(p.a) < 0) ctx.scale(1, -1)`, rồi **`ctx.scale(-1, 1)` cố định cho mọi thú** ("lật cho hết ngược", thêm ở commit `8ecc660` khi chỉnh cho riêng ngựa). Rất có thể phép lật cố định này chỉ hợp với hình dấu chân của ngựa; dấu chân hổ/voi/sói vẽ khác (chiều ngón, vị trí dấu trước/sau, chỗ bụi so với dấu) nên bị ngược. ĐÂY LÀ SUY ĐOÁN, CHƯA KIỂM CHỨNG.
- Cách kiểm: chạy `python3 tools/test_thu_cuoi.py ngua-thuong ho-thuong voi-thuong soi-tuyet-thuong`, nhưng dấu chân chỉ sống 1,6 giây nên chụp ngay lúc đang chạy rồi PHÓNG TO vùng dưới chân (script đã chụp `-zoom.png`). So từng thú với ngựa theo CẢ 4 hướng (trái, phải, lên, xuống), vì lật theo `cos(a)` có thể đúng ở trái/phải mà sai ở lên/xuống.
- Hướng sửa đề xuất: thêm cờ riêng cho từng thú trong `MOUNTS` (vd `dauLat: true/false`), đọc ở `drawPrints` thay cho `ctx.scale(-1, 1)` cứng; chỉnh từng thú tới khi giống ngựa; ghi vào `THEM-THU.md`. Không đổi hành vi ngựa (đã duyệt). Nhớ cache `printCenters` đang khoá theo ảnh (mỗi thú một ảnh nên ổn).

## 1. Ảnh đầu vào (người dùng gửi)
Sprite sheet nền trắng, **3 hàng x 5 cột**: hàng 1 đứng (thở/idle), hàng 2 chạy, hàng 3 bụi + dấu chân. Thú quay mặt sang phải. Có **chấm tròn xanh lá trên yên** ở mỗi khung hàng 1 và 2 = điểm ngồi (game tự đọc, xem `findSeatAnchors`). Khổ cũ 1279x768, bản vẽ lại có thể khổ khác (vd 1344x756): luôn đo lại, đừng copy số của thú trước.
Lưu `assets/thu-cuoi/<id>.jpg` (id kiểu `voi-thuong`, `soi-tuyet-thuong`). Ảnh người dùng gửi ở `/mnt/user-data/uploads/`, chép nguyên file, KHÔNG nén lại. Game nạp thẳng, tự xoá nền trắng trên canvas (`keyWhite`), không qua `tools/xu_ly_thu.py`.

## 2. Các bước
1. Clone nhánh `the-gioi-mo` bằng git + token (xem `BAN_GIAO.md`). Chép ảnh vào `assets/thu-cuoi/`.
2. Đo: `python3 tools/do_thu_cuoi.py assets/thu-cuoi/<id>.jpg` -> in `h` gợi ý + khoảng cột hàng bụi và lưu `/tmp/<id>-bui.png` (hàng 3 có vạch split thử). **Mở ảnh đó xem bằng mắt** để chọn `split`: bụi nằm bên trái vạch, dấu chân bên phải vạch. Bụi và dấu chân hay chồng nhau theo chiều ngang nên số đo không đủ.
3. Thêm 1 dòng vào mảng `MOUNTS` (`game.js`, tìm `const MOUNTS`) và 1 mục trong `assets/thu-cuoi/thu-cuoi-chinh.json` (mục "ngua-thuong" làm mẫu: `sc` 0.822, `offsetX` -0.05). Cập nhật chú thích đầu khối `// ===== THÚ CƯỠI: ... =====`.
4. `node --check game.js`, ghi `THEM-THU.md` (mục 3 + 1 dòng ghi chú có ngày), commit 1 lần, đẩy.
5. Test: `python3 tools/test_thu_cuoi.py <id> ...` (tự bật máy chủ, chụp ảnh vào `/tmp`). Xem ảnh bằng `view`: người ngồi đúng yên, viền đen liền nét, không lỗ trong thân, bụi/dấu chân hợp lý, phím M quay đủ vòng, 0 lỗi console. Sai thì chỉnh, đẩy lại.
6. Báo người dùng (ngắn): đã làm gì, bảng thông số, cái gì họ cần xem trong game (cỡ, tốc độ, vị trí ngồi, dấu chân), chưa thử điện thoại thật; nhắc họ thu hồi token.

## 3. Dòng khai báo trong `MOUNTS` (ý nghĩa từng khoá)
```
{ id: 'voi-thuong', ten: 'Voi thường', toc: 0.50, file: 'thu-cuoi/voi-thuong.jpg', h: 111.1,
  grid: { cot: 5, hang: ['dung', 'chay', 'bui'] }, split: 0.44, dau: 0, domMin: 30 },
```
| Khoá | Ý nghĩa | Cách chọn |
|---|---|---|
| `toc` | cộng thêm vào tốc độ chạy (0.50 = +50%) | lấy theo ngựa, người dùng chưa chốt |
| `h` | chiều cao thân thú lúc đứng, px thế giới | **cùng tỉ lệ pixel với ngựa/hổ: ~0,726 x chiều cao thân trong ảnh** (ngựa 109.6, hổ 96, voi 111.1, sói 107.3). Đuôi dựng cao làm số đo lệch, chỉnh theo mắt |
| `grid.hang` | thứ tự hàng ảnh | luôn `['dung','chay','bui']` |
| `split` | ranh bụi / dấu chân theo bề ngang khung (0..1). Mặc định `PRINT_SPLIT` 0.445 | xem ảnh vạch: ngựa 0.445, hổ 0.41, voi 0.44, sói 0.50 |
| `dau` | khung (cột) của hàng bụi dùng làm dấu chân in xuống đất | chọn khung dấu chân sạch, ít mẩu bụi lẫn (voi 0, sói 1, hổ 3) |
| `domMin` | xoá đốm rời nhỏ hơn số px này trước khi viền (mẩu râu còn sót) | 30 |
| `haloMin` | (tuỳ chọn) chế độ gọt vòng sáng nhẹ: chỉ bỏ điểm mép gần trắng, không gọt xám nhạt | **thú lông trắng/xanh nhạt: 235** (sói) |
| `soloEdge` | (tuỳ chọn) `keyWhite` chỉ xoá nền NỐI VỚI MÉP ảnh, không xoá mảng trắng bị bao kín | **thú lông trắng: `true`** (sói) |
`sc` (cỡ người ngồi) và `offsetX` (nhích người dọc thân thú) nằm trong `thu-cuoi-chinh.json`, không nằm trong `MOUNTS`.

## 4. BÀI HỌC ĐÃ TRẢ GIÁ (đừng lặp lại)
- **Thú lông trắng bị thủng mõm/ngực/tai:** mặc định, bước gọt vòng sáng (`MOUNT_HALO_*`) và `keyWhite` (xoá mảng trắng bị bao kín từ `WHITE_HOLE` = 60 px) coi lông trắng là nền. Dùng `haloMin: 235` + `soloEdge: true`. Thú màu sẫm (ngựa nâu, voi nâu, hổ) không cần.
- **Ảnh bản vẽ lại khổ khác:** `split`/`dau` cũ sai. Đo lại, nhìn ảnh vạch.
- **Bụi trải giữa khung (sói):** bụi và dấu chân chồng nhau theo x, đuôi bụi bị cắt mất một chút ở `split`: chấp nhận được, chỉ cần chọn `dau` là khung ít mẩu bụi lẫn.
- **Máy chủ `http.server` chạy nền bị tắt giữa các lệnh bash:** `tools/test_thu_cuoi.py` tự bật/tắt máy chủ, dùng script đó.
- **Chụp thử cần Chromium của Playwright:** `python3 -m playwright install chromium` nếu chưa có (đã có sẵn trong phiên trước).
- **Không ghi token vào file/commit.** Clone bằng URL chứa token thì sau đó đặt lại `git remote set-url origin https://github.com/ngokhanhno01-dev/thu-than-gioi.git`.
- Điểm ngồi lấy từ chấm xanh: nếu chấm xanh lệch/thiếu ở vài khung thì người ngồi nhảy; yêu cầu người dùng vẽ lại ảnh thay vì chỉnh code.
- Thêm thú xong, phím `M` / nút Cưỡi tự xoay theo thứ tự trong `MOUNTS`, không cần sửa gì thêm. Console `?dbg`: `window.__g.mount('<id>')`, `mount(null)`.
