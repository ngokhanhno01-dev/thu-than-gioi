# HƯỚNG DẪN THÊM THÚ CƯỠI MỚI (kiểu mới 4x4, mẫu là báo đốm tiền sử) - viết lại 09/12/2026

Dành cho Claude sau. Người dùng gửi sprite sheet mới thì làm đúng các bước dưới đây (khoảng 10-15 phút, gần như không cần viết code).
Quy ước chung (tiếng Việt, ngắn gọn, đẩy bằng `git` + token trong chat, ĐẨY TRƯỚC TEST SAU, cập nhật `THEM-THU.md`) xem `CLAUDE.md`, `BAN_GIAO.md`, `THEM-THU.md`.

**Hiện trong game có 10 thú cưỡi kiểu mới: ngựa, báo, hổ răng kiếm, sói, heo rừng, gấu khổng lồ, tê giác (rhino), trike, lạc đà, hươu sừng tấm (thêm hàng loạt 09/12/2026 bằng script tự đo, thông số là ước lượng chờ người dùng chỉnh). Các thú cũ (báo đốm tiền sử, hổ/voi/sói tuyết cũ) đã gỡ, còn trong git.** Người dùng chọn kiểu mới (09/12/2026) và đã xoá 8 con kiểu cũ (hổ, voi, sói tuyết, tê giác, gấu, ankylo, bronto, trike; ảnh + code + khai báo; còn trong lịch sử git trước commit "Xoá 8 thú kiểu cũ"). Người dùng sẽ gửi lại từng thú theo kiểu mới. Đừng thêm lại thú kiểu cũ.


> ## ⚡ QUY TRÌNH MỚI (09/12/2026): ẢNH THÚ CƯỠI ĐƯỢC XỬ LÝ SẴN (BAKE) - hết đơ khi bấm Cưỡi / đổi thú
> Trước đây game nạp ảnh gốc rồi quét từng điểm ảnh (tách nền, viền, xoá chấm yên) trên luồng chính => đơ 0,3-1 giây mỗi lần đổi thú (điện thoại còn lâu hơn). Giờ:
> - **Ảnh gốc** (sheet nền trắng + chấm xanh, kể cả bản đã `chia_khung`) để ở **`assets/thu-cuoi-goc/<id>.png|jpg`**. Game KHÔNG nạp thư mục này.
> - Chạy **`python3 tools/bake_thu_cuoi.py --q=90 <id> [<id>...]`** (bỏ `<id>` = làm cả 25 thú; mỗi lô tối đa ~12 thú vì lệnh bash chỉ sống 300 giây). Tool chạy ĐÚNG pipeline của game (`gridSheet`) trong Chromium rồi ghi **`assets/thu-cuoi/<id>.webp`** (nền trong suốt, lossy q90, ~0,3-0,5 MB) + **`<id>.json`** (meta: hn, bw, rows, seat). Game chỉ nạp 2 file này. Bỏ `--q` = lossless (~1 MB/thú, giống hệt từng điểm).
> - **PHẢI chạy lại bake** khi: thêm thú mới, đổi ảnh gốc, đổi khai báo `MOUNTS` (`grid`, `soloEdge`, `haloMin`, `puffMax`, `domMin`) hoặc đổi hằng `MOUNT_OUTLINE_*` / `MOUNT_HALO_*` / `MOUNT_RIM_*` / `WHITE_*` / `RING_*` trong `game.js`. Quên bake thì game báo lỗi console "Thiếu <id>.json".
> - `file:` trong `MOUNTS` giờ trỏ tới `thu-cuoi/<id>.webp` (bản đã bake). Các bước 1-5 bên dưới vẫn đúng, chỉ đổi: ảnh người dùng gửi chép vào `assets/thu-cuoi-goc/` (không phải `assets/thu-cuoi/`), `do_thu_cuoi.py` / `chia_khung*.py` chạy trên ảnh ở `thu-cuoi-goc/`, rồi **thêm bước bake** trước khi test.
> - Bộ nhớ: game giữ tối đa 3 sheet (`MOUNT_CACHE_MAX`), nạp trước thú kế tiếp (phím M) và thú đầu tiên lúc rảnh.

## 1. Ảnh đầu vào (kiểu mới)
Sprite sheet nền trắng, vuông ~1254x1254 (PNG), **4 cột x 4 hàng**, thú quay mặt sang phải:
1. Hàng 1 `dung`: đứng/idle (4 khung; có thể có hiệu ứng nhỏ như dấu `!`, vạch rung).
2. Hàng 2 `chay`: chạy (4 khung; có thể có khói thở ở mũi).
3. Hàng 3 `bui`: bụi chạy, 4 khung, nằm trọn trong khung (to cỡ thân thú).
4. Hàng 4 `dau`: MỘT dấu chân/móng ở mỗi khung, 4 mức từ nguyên vẹn tới vỡ dần (game đổi khung theo tuổi dấu).
**Chấm tròn xanh lá** (vòng rỗng) trên yên ở mỗi khung hàng 1 và 2 = điểm ngồi (game tự đọc, `findSeatAnchors`); thiếu/lệch chấm thì người nhảy: nhờ người dùng vẽ lại.
Lưu `assets/thu-cuoi/<id>.png` (id kiểu `ngua-thuong`). Ảnh người dùng gửi ở `/mnt/user-data/uploads/`, chép nguyên file, KHÔNG nén lại. Game nạp thẳng, tự xoá nền trắng trên canvas (`keyWhite`), không qua `tools/xu_ly_thu.py`.
Ảnh kiểu mới nặng (ngựa 1,27 MB PNG): nếu làm cả bộ nên đổi sang WebP/JPG chất lượng cao (cần sửa nạp ảnh + test lại), hỏi người dùng.
Nếu người dùng gửi ảnh KHÁC bố cục (vd 3 hàng x 5 cột kiểu cũ, hàng bụi chung dấu chân): hỏi lại / báo là kiểu cũ đã bỏ. Code cũ vẫn còn (nhánh `split`/`dau` số khi sheet không có hàng `dau`) nhưng không còn thú nào dùng, chưa kiểm lại.
Sheet có vạch kẻ xám giữa các khung: tô trắng đúng dòng vạch trước khi chép vào repo (bài học từ ankylo; dò theo CHIỀU DÀI vạch, đừng dò theo độ tối vì thân thú cũng tối: từng xoá nhầm cả thân).

## 2. Các bước
1. Clone nhánh `the-gioi-mo` bằng git + token. Chép ảnh vào `assets/thu-cuoi/`.
2. Đo: `python3 tools/do_thu_cuoi.py assets/thu-cuoi/<id>.png` -> in `h` gợi ý (giữ cùng bề ngang thế giới với ngựa), khung thiếu chấm xanh, và cảnh báo **hình tràn qua biên cột** (khói, đuôi...) để đặt `edges`.
3. Thêm 1 dòng vào mảng `MOUNTS` (`game.js`, tìm `const MOUNTS`) theo dòng ngựa, và 1 mục trong `assets/thu-cuoi/thu-cuoi-chinh.json` (`sc` 0.822, `offsetX` 0.02 theo ngựa). Cập nhật chú thích đầu khối `// ===== THÚ CƯỠI: ... =====`.
4. `node --check game.js`, ghi `THEM-THU.md` (mục 3 + 1 dòng ghi chú có ngày), commit 1 lần, đẩy.
5. Test: `python3 tools/test_thu_cuoi.py <id>` (tự bật máy chủ, chụp ảnh vào `/tmp`; xem bằng `view`) + xuất hàng đứng/chạy SAU xử lý lên nền màu tối để soi viền, khói (xem mục 4). Người ngồi đúng yên, viền đen liền nét không còn vòng sáng, khói/bụi/dấu hợp lý, phím M quay đủ vòng, 0 lỗi console.
6. Báo người dùng (ngắn): đã làm gì, bảng thông số, cái cần xem trong game (cỡ, tốc độ, ngồi, bụi, dấu móng), chưa thử điện thoại thật; nhắc họ thu hồi token.

## 3. Dòng khai báo trong `MOUNTS` (ý nghĩa từng khoá), mẫu là ngựa cũ (đã gỡ, số liệu vẫn đúng làm ví dụ); thú hiện tại xem `MOUNTS`
```
{ id: 'ngua-thuong', ten: 'Ngựa thường', toc: 0.50, file: 'thu-cuoi/ngua-thuong.png', h: 109.6,
  grid: { cot: 4, hang: ['dung', 'chay', 'bui', 'dau'], edges: { chay: [0, 314, 627, 960, 1254] } },
  step: 38, soloEdge: true, puffMax: 6000, split: 1, buiK: 0.55, buiX: -0.30, dauK: 0.45 },
```
| Khoá | Ý nghĩa | Cách chọn |
|---|---|---|
| `toc` | cộng thêm vào tốc độ chạy (0.50 = +50%) | theo ngựa, người dùng chưa chốt |
| `h` | chiều cao thân thú lúc đứng, px thế giới | chạy `do_thu_cuoi.py` (giữ cùng bề ngang thế giới ~139 px); ngựa mới 109.6 |
| `grid.cot/hang` | số cột, thứ tự hàng | kiểu mới: `cot: 4`, `['dung','chay','bui','dau']` |
| `grid.edges` | (tuỳ chọn) dời biên cột của một hàng khi hình tràn sang ô bên cạnh, vd `chay: [0,314,627,960,1254]`; tâm ô danh nghĩa giữ nguyên nên thân thú không xê dịch | đặt biên vào khe trống giữa 2 hình (tool cảnh báo) |
| `step` | px thế giới đi được mỗi khung chạy (mặc định 28; **càng lớn chạy khung càng chậm**) | ngựa 38 (28 bị người dùng báo quá nhanh) |
| `soloEdge` | `keyWhite` chỉ xoá nền NỐI VỚI MÉP ảnh | **bật** khi có phần trắng bị bao kín cần giữ (khói thở, lông trắng) |
| `puffMax` | cụm rời nhỏ hơn số px này (khói) KHÔNG bị gọt vòng sáng | 6000 cho ngựa; dùng cùng `soloEdge` |
| `haloMin` | (tuỳ chọn) gọt vòng sáng chế độ nhẹ, chỉ bỏ điểm gần trắng | chỉ khi thân thú trắng/xanh nhạt. **Đừng bật cho thú thường**: vòng sáng xám nhạt còn lại, viền đen chồng lên viền sáng (lỗi đã gặp ở ngựa mới) |
| `domMin` | xoá đốm rời nhỏ hơn số px này trước khi viền | thêm (30) khi sót mẩu râu rời; ngựa không cần |
| `split` | bề rộng phần bụi được vẽ (0..1 theo khung) | kiểu mới: 1 (cả khung) |
| `buiK` / `buiX` | thu nhỏ bụi quanh chân (ngựa 0.55) / lùi bụi ra sau theo bề ngang ô (ngựa -0.30) | ước lượng, chỉnh theo mắt trong game |
| `dauK` | thu nhỏ dấu móng (ngựa 0.45) | chỉnh theo mắt |
| `dauRot` | xoay thêm dấu móng (radian, mặc định `Math.PI / 2`) | dấu bị ngược/ngang thì thử `-1.5708` hoặc `0` |
`sc` (cỡ người ngồi) và `offsetX` (nhích người dọc thân thú, + = về phía đầu) nằm trong `thu-cuoi-chinh.json`.

## 4. BÀI HỌC ĐÃ TRẢ GIÁ (đừng lặp lại)
- **Viền đen chồng lên viền sáng/trắng:** ảnh gốc có vòng sáng loang quanh mép; `outlineCell` mặc định gọt vòng đó (`MOUNT_HALO_*`) rồi mới vẽ viền đen. Đừng bật `haloMin` cho thú màu sẫm. Khói/đốm rời cần giữ thì dùng `puffMax`, không tắt gọt vòng sáng cả khung.
- **Khói thở (trắng, bao kín) bị mất:** `keyWhite` coi mảng trắng bị bao kín ≥ 60 px là lỗ nền. Bật `soloEdge: true`.
- **Hình tràn qua biên cột** (khói của khung này nằm sang ô khung bên cạnh): bị cắt + mẩu thừa sang khung sau. Dùng `grid.edges`.
- **Chạy quá nhanh:** chỉnh `step` riêng từng thú, không sửa `MOUNT_STEP_PX` chung.
- **Kiểm viền/khói chính xác:** trong Playwright, lấy `window.__g.mountSheet(id).img` (canvas sau xử lý), vẽ lên nền màu tối rồi lưu PNG và xem phóng 2x. Ảnh chụp game ở zoom nhỏ không thấy rõ. `window.__g.prints` cho biết đã in dấu chưa (dấu chỉ sống 1,6 giây).
- **`hn` (cao thân) đo từ cả hàng đứng**, gồm cả hiệu ứng nhỏ (dấu `!`) nên có thể lệch vài %; chỉnh `h` theo mắt.
- **Thú lông trắng/xanh nhạt:** dùng `haloMin: 235` + `soloEdge: true`, kiểm không thủng mõm/ngực.
- **Máy chủ `http.server` chạy nền bị tắt giữa các lệnh bash:** `tools/test_thu_cuoi.py` tự bật/tắt máy chủ, dùng script đó. Chụp thử cần `python3 -m playwright install chromium` nếu chưa có.
- **Không ghi token vào file/commit.** Clone/đẩy bằng URL chứa token xong thì đặt lại `git remote set-url origin https://github.com/ngokhanhno01-dev/thu-than-gioi.git`.
- Thêm thú xong, phím `M` / nút Cưỡi tự xoay theo thứ tự trong `MOUNTS`, không cần sửa gì thêm. Console `?dbg`: `window.__g.mount('<id>')`, `mount(null)`.

- **Hình tràn qua ô mà không có khe trống để cắt** (khói thở khung 3 trùng cột đuôi khung 4, gặp ở hổ/voi/sói/trike): chạy `python3 tools/chia_khung.py assets/thu-cuoi/<id>.png 60` (gán mỗi hình rời về đúng khung, ô rộng thêm 60 px mỗi bên), rồi chạy lại `do_thu_cuoi.py`; không cần `edges`. Ảnh gốc luôn còn ở `/mnt/user-data/uploads/`. Chỉ cần khi `do_thu_cuoi.py` báo ⚠ TRÀN mà `edges` không cắt được.

- **THÚ MÀU XANH LÁ/CHANH/NGỌC (đã sửa 09/12/2026):** `findSeatAnchors` giờ nhận vòng yên theo ĐÚNG MÀU VÒNG (khoảng cách màu <= 42 tới RGB (135,244,117); mọi vòng trong các sheet đo được đều ~ (133-137, 243-245, 115-120)), rồi chỉ xoá viền mờ trong 3 px quanh điểm màu vòng; cụm xanh nhỏ khác của thân thú được giữ. Trước đó nhận theo "mọi màu xanh lá" nên thân trike và vằn chanh của megalania bị xoá. Nếu sheet mới có vòng khác màu: đo lại màu vòng và sửa `RING_RGB`.

- **Thêm hàng loạt:** công thức tự đo dùng cho 10 thú (cùng thân rộng thế giới 158 px x hệ số, ngựa/báo = 1): `h = cao_thân * 158 * hs / rộng_thân`, `buiK = 0.5 * hs * rộng_thân / rộng_bụi`, `buiX = -0.45 * hs * rộng_thân / rộng_ô`, `dauK = 0.43 * hs * rộng_thân / rộng_cụm_dấu` (hs: gấu 1.2, hổ răng kiếm/tê giác/trike 1.1, heo 1.05, còn lại 1). Ảnh nào có hình tràn biên cột thì tự chạy `tools/chia_khung.py` (lạc đà). Sói dùng `haloMin: 235` vì lông xám/trắng. Ảnh kiểu mới nặng ~1.3-1.5 MB mỗi con (cân nhắc đổi WebP).

- **Nhóm VIP (09/12/2026):** thêm 8 thú: sư tử dung nham, báo tuyết băng giá, kỳ lân sấm sét, hổ bão tố, sói lửa địa ngục, magmasaur, megalania độc, manticore (id đuôi `-vip`), tự đo như thêm hàng loạt, hệ số cỡ 1.1 (magmasaur 1.15); `haloMin` 235 cho báo tuyết và hổ bão tố (thân trắng/xanh nhạt). Ảnh `.jpg` giữ nguyên nếu không tràn ô; nếu tràn thì đổi sang `.png` rồi `chia_khung` (không ghi đè JPEG vì nén lại).

- **Hiệu ứng tràn cả sang HÀNG dưới / vầng sáng nối các khung (nhóm SIÊU VIP 09/12/2026):** `chia_khung.py <png> PAD THR DIL VPAD` (mặc định 60 25 3 0). Hạ `DIL` (1) và nâng `THR` (60) khi vầng sáng mờ nối khung này sang khung kia (griffin dính cả hàng thành 1 cụm); đặt `VPAD` > 0 (80) để gán hình theo cả hàng, nếu không vòng xoáy hàng trên bị cắt dính vào đầu hàng dưới (thấy vòng tím lạc phía trên thú trong game). Ảnh gốc jpg phải đổi sang png trước.
- **Mảnh vỡ vòng xoáy bị gán nhầm sang hàng/khung khác:** thêm tham số cuối `BIG` cho `chia_khung.py` (2500): hình rời nhỏ đi theo hình lớn gần nhất. Lệnh đầy đủ cho sheet hiệu ứng nhiều: `python3 tools/chia_khung.py <png> 60 60 1 80 2500`. Sau khi chạy luôn xuất hàng chạy ra xem (crop hàng 2) để chắc không còn cung tím phía trên.

- **Sheet hiệu ứng tràn cả cột lẫn hàng (nhóm SỰ KIỆN 09/12/2026): dùng `tools/chia_khung_hang.py` thay `chia_khung.py`.** Lệnh: `python3 tools/chia_khung_hang.py /mnt/user-data/uploads/<id>.png assets/thu-cuoi/<id>.png` (ghi ra file khác, ảnh gốc giữ nguyên). Tool tìm các khe trống ngang thật giữa 4 hàng (hàng 1 của lân sư kéo xuống y=338, quá mốc 1/4 ảnh), mỗi hàng chỉ lấy dải dòng của nó nên không bao giờ dính hiệu ứng hàng khác (lỗi gặp với `chia_khung.py` + VPAD: vệt lửa/băng hàng chạy bị gán sang hàng bụi, tàn bụi sang hàng dấu chân, mảnh băng hàng đứng lơ lửng trên đầu thú khi chạy). Cột: có khe trống dọc thì cắt giữa khe, không có thì theo lõi gần nhất. Hình học ô giống `chia_khung.py` (PAD 60, VPAD 80) nên khai báo `MOUNTS` như cũ, không cần `edges`. Luôn xuất cả 4 hàng lên nền tối (nền #28283a) kèm đường biên ô để soi trước khi đẩy.
- Số `h`/`buiK`/`buiX`/`dauK` đo lại trên ảnh đã cắt (ink > 40, bỏ chấm xanh, khung danh nghĩa 313,5 px): công thức ở mục "Thêm hàng loạt" khớp ngựa/báo/hổ/trike/heo trong repo (hệ số 158).
- `chia_khung_hang.py`: hàng không có khe trống dọc thì cắt tại thung lũng mực (tham số 9 `valley`, mặc định; `lab` = cách cũ theo lõi, hay gán nhầm mảnh nhỏ lấn qua biên). Tool chép nguyên điểm ảnh, đừng lọc theo độ đậm: khói tuyết/bóng mờ có ruột gần trắng. Khi soi nhớ nền đủ sáng/xám xanh (không dùng ngưỡng mực), tốt nhất xuất `window.__g.mountSheet(id).img` của game.
- `chia_khung_hang.py` cắt kiểu valley theo từng DẢI NGANG (tham số 10 `SLABS`, mặc định 4): hiệu ứng khung bên cạnh lấn vào ở độ cao khác với thân thú, một đường cắt đứng sẽ để lọt mảnh (lỗi lân sư hàng chạy khung 1 dính đuôi lửa khung 2). Kiểm bằng cách xuất `mountSheet` của game, soi từng khung hàng đứng + chạy.
- **Cảnh báo `chia_khung.py` + `BIG` + VPAD (nhóm siêu VIP cũ):** mảnh nhỏ (dấu chân, tàn bụi) bị gán theo hình lớn gần nhất nên dấu chân của hàng 4 bị dời lên hàng bụi. Với sheet 4 hàng thật, LUÔN dùng `tools/chia_khung_hang.py` (không dùng `BIG`). Sau khi cắt kiểm tra số liệu: mỗi ô hàng bụi/dấu chân không được chạm mép trên/dưới ô (cờ T/B), và soi đủ 4 hàng trên nền xám xanh.
