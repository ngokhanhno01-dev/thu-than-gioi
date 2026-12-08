# HƯỚNG DẪN THÊM THÚ CƯỠI MỚI (làm nhanh theo mẫu ngựa/hổ/voi/sói) - viết 09/12/2026

Dành cho Claude sau. Người dùng gửi sprite sheet mới thì làm đúng các bước dưới đây, khoảng 10-15 phút, không cần viết code mới.
Quy ước chung (tiếng Việt, ngắn gọn, đẩy bằng `git` + token trong chat, ĐẨY TRƯỚC TEST SAU, cập nhật `THEM-THU.md`) xem `CLAUDE.md`, `BAN_GIAO.md`, `THEM-THU.md`.

## ✅ Dấu chân (đã sửa 09/12/2026)
Hình gốc dấu chân hổ/voi/sói/tê giác/gấu có ngón quay sang phải (đúng chiều chạy) nên KHÔNG lật; chỉ dấu móng ngựa cần lật (`dauLat: true` trong `MOUNTS`). Thú mới: nhìn hàng 3, ngón quay sang phải thì không thêm `dauLat`; ngược lại thì thêm. Dò bằng `window.__g.prints` (`?dbg`).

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
