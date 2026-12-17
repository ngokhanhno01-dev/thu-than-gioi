# BÀN GIAO - BẢN TÓM TẮT (đọc cái này TRƯỚC)

**ĐANG LÀM THÚ CƯNG: đọc `VIEC_TIEP.md` (thứ tự việc + điều chưa chốt) và `THIET_KE_THU_CUNG.md`. File mới: `hoso.js`, `aptrung.js`.**


Ghi chú các phần ĐÃ LÀM (toàn màn hình, tải nhanh, trang bị, balo, kho, ngày đêm, màn Trang bị, màn Nhân Vật...) ở `GHI-CHU-DA-LAM.md`: chỉ đọc khi sửa đúng phần đó. Nhật ký cũ `BAN_GIAO.md` và `THEM-THU.md` đã xóa 15/12/2026; cần thì `git show 695cecf:<tên file>`.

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

## 2c. Icon giáp
Người dùng chốt 16/12/2026: Mũ / Giáp / Quần / Choàng GIỮ icon cắt từ ảnh mặc trên người (`anhMac`), KHÔNG vẽ icon riêng (icon khác hình mặc thì người chơi chê). Đừng đề xuất lại.

## 3. Lỗi hay gặp (đã lặp nhiều lần)
- **Đi xuyên tế đàn:** tế đàn mới phải có MẶT NẠ phủ kín như `platBlocked` (`altarNBlocked`, `game.js`), không dùng vài chân chặn nhỏ. Test đi vòng và đi thẳng vào (`window.__g.blocked` / BFS) trước khi báo xong. Chi tiết: `LOI-TE-DAN.md`.
- **Lún chân:** tế đàn vẽ theo dải ngang 12 px, `z = đỉnh dải - 8` (vòng lặp `D` trong `game.js`). Độ chìm xuống nền chỉnh ở `ALT_SINK`. Chi tiết: cũng ở `LOI-TE-DAN.md`.
- Vùng tế đàn mới: dùng `a.y + ALT_SINK` trong mặt nạ và `iw`.

## 4. Bản đồ file
| File | Nội dung | Cỡ |
|---|---|---|
| `game.js` | map, va chạm, vẽ, vòng lặp chính, `ATK_T` | 321 KB |
| `thu.js` | thú, đàn, vùng đập | 244 KB |
| `nhanvat.js` | nhân vật, trang bị, `veVuKhi` | 35 KB |
| `thongbao.js` | khung thông báo bên trái (KN, đồ rớt / nhặt, đầy túi): `TB.kn / trangBi / vat / bao`; tối đa 3 khung, 3 s, dư thì xếp hàng chờ (người dùng chốt). Chờ duyệt. VIỆC KẾ (người dùng chốt 14/12, chưa làm): đồ có hình rớt ra, của mình (người kết liễu) thì ~5 s tự bay vào người, đứng xa hơn ~3 ô thì không bay; không phải của mình thì chờ hết giờ riêng rồi bấm nút nhặt | nhỏ |
| `rot.js` | rớt trang bị khi thú chết: tỉ lệ `TL`, bậc theo vùng, vẽ dưới đất, tự nhặt | nhỏ |
| `chetao.js` | màn riêng từng khung dệt / lò / bàn mài ngoài map, lại gần có mũi tên (`CHO-TIEU-NGUYEN-LIEU.md` mục 0b) | nhỏ |
| `CONG-THUC.md` | bảng công thức vũ khí + khiên bậc 1-10, người dùng tự điền (đang TRỐNG, không tự điền số) | |
| `nhat.js` | nhặt tay: danh sách vật, nút, vòng đếm giây, mọc lại (`CHE-TAO.md` mục 0) | nhỏ |
| `assets/vu-khi/vu-khi.js`, `neo.js` | bảng vũ khí, điểm neo tay | nhỏ |
| `THIET_KE.md`, `THIET_KE_MAP.md`, `THIET_KE_THU.md` | thiết kế (chỉ đọc khi đụng đúng phần) | |
| `HUONG-DAN-*.md`, `LOI-TE-DAN.md`, `MAP-890-VA-BE.md` | VFX / kỹ năng thú, thú cưỡi, cắt ảnh, tế đàn, bệ + mây: chỉ đọc khi làm đúng việc đó | |

## 5. Tìm trong file lớn (BẮT BUỘC)
Không `cat` / `view` nguyên `game.js`, `thu.js`. Dùng `grep -n '<từ khoá>' file | head`, rồi `sed -n 'A,Bp' file` hoặc `view` với `view_range` (tối đa ~150 dòng mỗi lần).

## 6. Việc đang làm
**Thuốc Dược sư (17/12/2026): ĐÃ CODE, chờ duyệt trong game** (`THIET-KE-THUOC.md`, `thuoc.js`). Đã bỏ HẾT nút thử trong game (17/12, người dùng yêu cầu). Sửa kèm: icon buff đếm giờ bị tối cả ô (`veHangBuff`).
**Món ăn (16/12/2026, đã thiết kế, chưa code, chờ duyệt):** `THIET-KE-MON-AN.md`. Người dùng chốt: buff CỘNG DỒN, Món lạ có hại nhẹ, Thịt sống đau bụng làm mau khát. Game đã có độc (Ô nhiễm) + lạnh nên buff chống được. Chốt thêm: công thức ẨN "???"; người chơi TỰ BỎ nguyên liệu vào BẾP để nấu (đúng ra món, sai ra Món kinh khủng); NPC Đầu bếp chỉ lưu sổ công thức món đã nấu thành công, không nấu hộ. Còn mở: mục 6 của file. **Icon món ăn (16/12/2026): ĐÃ CẮT + ĐẨY đủ 15 ảnh** (11 món vào `assets/vat-pham/`: 10 món đúng + `mon-la.png` dùng chung cho Món kinh khủng; 4 icon trạng thái 64x64 `buff-no-lau`, `buff-do-khat`, `buff-trung-doc`, `buff-dau-bung` vào `assets/ui/`). Tool: `tools/cat_icon_mon_an.py`. **Code món ăn (17/12/2026): ĐÃ CODE** `monan.js` + `bep.js` + nối vào doikhat / chetao / game / thu / balo / vatpham (chi tiết `THIET-KE-MON-AN.md` mục 9). Chờ người dùng test.
**Đồ khởi đầu (16/12/2026, ĐÃ CODE, chờ duyệt trong game):** ở Đồng Cỏ, Cành khô / Đá cuội / Cỏ sợi nhặt tay không cần Liềm (tay không 1 cái, mặc Liềm 3 cái); Đá cuội tính là Đá. Nói chuyện với Trưởng làng được tặng 1 lần Rìu + Cuốc + Liềm Gỗ. Code: `nhat.js` (`TAY`, `raiCanhKho`), `game.js` (`tangDoKhoiDau`).
**Công thức chế tạo (16/12/2026): XONG toàn bộ bảng trong `CONG-THUC.md`.** **Màn chế tạo ở Thợ rèn / Thợ may ĐÃ CODE (16/12/2026, chờ duyệt trong game):** `ren.js` + `congthuc.js`, kèm độ bền công cụ + sửa đồ. Nút "Nhận nguyên liệu thử" TẠM. Số lượng / giây của Vải, mài, Khối dung nham vẫn TẠM.
**Chỉ số (12/12/2026): XONG cơ bản Đồng Cỏ + nhân vật cấp 1.** Chi tiết + việc còn lại: `THEM-CHI-SO.md`. Nút Biến Về đã làm 13/12/2026 (mục cuối `THEM-CHI-SO.md`), chờ duyệt.
**Thu thập + chế tạo:** `CHE-TAO.md` (13/12/2026: mới có danh sách + prompt icon, chờ duyệt, chưa code).
Vũ khí: xong đủ 9 loại (ghi chú cũ đã xóa 15/12/2026, xem lịch sử git). Thú vùng: xong 6 vùng, luật VFX / kỹ năng ở `HUONG-DAN-THEM-THU.md`. Bệ dịch chuyển + mây che vùng: `MAP-890-VA-BE.md`.

**Quảng trường (13/12/2026):** quy hoạch lại theo đường lưới + trạm NPC, khu luyện tập có hình nộm test dame, nút tương tác NPC: (ghi chú cũ đã xóa, xem `QT_V` / `QT_H` / `QT_TRAM` trong `game.js`) (chờ duyệt trong game).

**Máy gacha thú cưỡi (17/12/2026): ĐÃ CODE, chờ duyệt trong game.** 3 máy (Thường / VIP / Siêu VIP) đặt quanh NPC Chủ trại thú cưỡi (`game.js` khối "3 máy quay thú cưỡi", ảnh `assets/map/quang-truong/gacha/`). Lại gần bấm Quay, bấm 2 lần: cầu đảo trong lồng, rơi ra máng, nảy, rung, nứt, vỡ, thú hiện (`veMay` trong `thucuoi.js`). Màn NPC chỉ còn xem thú + Chọn cưỡi (đã bỏ 3 nút quay). Chưa chơi thử trong trình duyệt (phiên không có Playwright), chỉ chạy thử logic bằng canvas giả.
17/12 (sửa theo người dùng): thú ra từ máy gacha hiện ở màn phóng to như nở trứng (`veNo` trong `thucuoi.js`, chạm để đóng); icon đầu ngựa ở thanh dưới mở Trại Thú Cưỡi (`moThuCuoi`); nút tương tác ở trạm (lò, bàn mài, bếp, vạc, khung dệt, ổ trứng, máy gacha) + nút uống nước vẽ HÌNH THẬT của vật (`ICON_TRAM` trong `game.js`), icon tin nhắn chỉ để nói chuyện NPC.
17/12 buff phụ thú cưỡi (người dùng chốt bảng 25 con): bảng `BUFF` trong `thucuoi.js`; cộng khi Chọn cưỡi (`datChiSoTheoCap` trong `game.js` -> `pl.cuoiMau/Cong/Thu/Crit/Ne/Xg`). Né tránh (tối đa 50%, ở `GAME.hurt`), Xuyên giáp (tối đa 60%, `satThuong` trong `thu.js`), chí mạng cộng vào `vkCrit`. Hiện ở màn Trại Thú Cưỡi, màn khoe thú, màn Nhân Vật (thêm 2 dòng Né tránh / Xuyên giáp). CHỜ DUYỆT. Né tránh chưa áp cho thú cưng, chỉ người chơi.
17/12 sửa icon nút tương tác (làm ẩu lần trước: vật bé, dính viền hồng, máy gacha thành cục đen): `taoIconTram` trong `game.js` cắt khít vật theo vùng alpha, xóa viền hồng của ảnh tách nền, đặt lên nền đá sáng rồi vẽ vào nút. Bếp chỉ lấy nồi + giàn treo, khung dệt bỏ hình nộm. CHỜ DUYỆT trong game (chưa chạy thử trình duyệt, chỉ dựng thử hình bằng PIL).
17/12 màn THÔNG THẠO (NPC Thợ săn): đã DUYỆT THIẾT KẾ (điểm riêng từng loại vũ khí, cấp 21-100 = 80 điểm; mỗi loại: 4 kỹ năng + nội tại + 3 chỉ số chung + 2 hướng riêng + Tuyệt kỹ; chi phí cấp 1-5 = 1,2,2,3,3 điểm; tốc đánh/tầm KHÔNG đưa vào cây). Prompt vẽ: `PROMPT_THONG_THAO.md`. ĐÃ CÓ ẢNH (cắt bằng `tools/cat_thong_thao.py`, trong `assets/ui/`): `tt-cong/chimang/hoichieu/diem.png` (128), `tt-o-max.png`, `tt-tk-khoa/mo/max.png` (256, khung Tuyệt kỹ), `tt-vien-rong/day.png` (96, viên cấp). CHƯA CÓ: 8 tờ icon vũ khí `tt-<loai>-noitai/r1/r2/tk.png`. CHƯA CODE (đang chờ ảnh + bảng 32 kỹ năng cấp 5).
17/12 ĐÃ CÓ ĐỦ 32 icon vũ khí màn Thông thạo: `assets/ui/tt-<loai>-noitai/r1/r2/tk.png` (128x128, loại = kiem dao riu bua thuong cung no boomerang), cắt bằng `tools/cat_thong_thao_vukhi.py`. Ảnh nền tảng + icon đã đủ; việc còn lại là CODE (hệ điểm, màn Thông thạo ở NPC Thợ săn, bảng 32 kỹ năng cấp 5).

17/12 màn THÔNG THẠO ĐÃ CODE bước 1+2 (chờ duyệt trong game): `thongthao.js` (hệ điểm + màn ở NPC Thợ săn, nối trong `game.js`: `tuongTac`, pointer, `GAME.ttCap`). Điểm riêng từng loại, cấp 21-100 = 80 điểm; 10 nút + Tuyệt kỹ (cần Nội tại cấp 5 + đã dùng 40 điểm); nút Tẩy: lần đầu mỗi loại miễn phí, sau đó tốn Amber, `GIA_TAY` = 1 Amber / điểm đã dùng (số tạm, người dùng chốt dùng Amber 17/12). CHƯA áp hiệu ứng vào trận (bước 3): đọc `THONGTHAO.cap(loai, id)` / `THONGTHAO.chiSo(loai)`. Chưa có bảng 32 hiệu ứng cấp 5 của kỹ năng (nút kỹ năng đang ghi 'đang soạn'). Chưa lưu game.
17/12 màn Thông thạo có 2 nút TẠM (hồng) '+10 cấp' và '+20 Amber' để thử (`NUT_THU1/2` trong `thongthao.js`, `GAME.ttThu` trong `game.js`): XÓA khi người dùng duyệt.
17/12 màn Thông thạo sửa theo ảnh chụp: ô đang chọn không còn che icon (khung chọn vẽ dưới icon), 8 tab nằm gọn ngăn trái. Người dùng muốn KHUNG RIÊNG: prompt ở cuối `PROMPT_THONG_THAO.md`, chờ ảnh `tt-khung-src.png` (cắt về `assets/ui/tt-khung.png`, code tự dùng khi có; ngăn trái x 90-850, ngăn phải x 880-1310).
17/12 màn Thông thạo ĐÃ CÓ khung riêng `assets/ui/tt-khung.png` (người dùng duyệt hình): tạo từ khung Trang bị, bỏ cột đá giữa, thêm rãnh mảnh, tool `tools/tao_tt_khung.py`. Không cần vẽ ảnh khung nữa (bỏ qua prompt khung riêng cuối `PROMPT_THONG_THAO.md`).
17/12 THÔNG THẠO BƯỚC 3a ĐÃ CODE (chờ duyệt trong game): áp vào trận Công + Chí mạng chung (nút Công +3% / cấp vào `pl.congVk`; nút Chí mạng +1,5% / cấp vào `vkCrit`, trần 100%) và kỹ năng cấp 1-4 của CẢ 8 vũ khí (cấp 1, 3: +10% sát thương; cấp 2, 4: -8% hồi chiêu; cộng nút Hồi chiêu chung -3% / cấp; TRẦN giảm hồi chiêu 35%). Cách làm: `ttApBang` trong `game.js` (sau `KN_DEF`) tính lại `D.dame / dameMax / giao / dameNo / hoi` của các bảng `*_DEF` từ giá trị gốc `D._g` mỗi khi `THONGTHAO.ver()` đổi (nâng / tẩy), nên HUD hồi chiêu và `skCast` tự theo. CHƯA áp: Nội tại, Hướng riêng, Tuyệt kỹ, hiệu ứng cấp 5 của 32 kỹ năng (bước 3b, làm từng vũ khí, mặc định bắt đầu Kiếm; Hồi Kiếm phải tính vào trần 35%). Chưa chạy thử trong trình duyệt (phiên không có Playwright), chỉ kiểm `node --check` và chạy thử logic `ttApBang` bằng dữ liệu giả. Hai nút thử hồng vẫn còn.
17/12 THÔNG THẠO BƯỚC 3b - KIẾM ĐÃ CODE (chờ duyệt trong game; 7 vũ khí còn lại CHƯA, làm lần lượt Dao, Rìu, Búa, Thương, Cung, Nỏ, Boomerang): khối 'THÔNG THẠO bước 3b - KIẾM' trong `game.js` (sau `const gay`; hàm `kt*`, trạng thái `ktS`) + móc trong `thu.js` (`trungDon`, `nguoiGayVung`, `satThuong`). Đòn trúng báo qua `GAME.kiemDon(crit)`, gom theo khung. Nội tại Sắc Bén: +0,2x sát thương chí mạng (đòn thường + kỹ năng), cấp / 5. Kiếm Ý: sau mỗi chí mạng +3% chí mạng, tối đa 3 tầng, 3 s (cấp / 5). Hồi Kiếm: mỗi chí mạng giảm 0,3 s hồi chiêu mọi kỹ năng (cấp / 5), có quỹ `ktS.ngan` để TỔNG giảm (% + Hồi Kiếm) không vượt trần 35%. Kiếm Thánh: chí mạng LIÊN TIẾP lần thứ 3 chém đạn Kiếm Khí 150% Công (`dm` 15, không chí mạng, `ktBo` để đạn này không tính vào chuỗi); đòn thường không chí mạng thì chuỗi về 0. Cấp 5 kỹ năng: Nhất Thiểm (chạy +20% 2 s qua `ktToc()`, đòn thường kế +30% qua `ktDonKe()`, hết sau 5 s), Kiếm Khí (lưỡi phụ `mul` 0,6 bay sau lưng), Phong Vũ (vòng x1,3 qua `ktPhongR()` + `THU.hutVao` 60 px/s), Thập Tự Trảm (`dauAn`: địch +15% sát thương nhận 4 s, `b.ktDauHet` trong `satThuong`). Số 'cấp / 5' cho cấp thấp và 'gom theo khung' là mình tự chọn, người dùng chỉnh được. Chưa chạy thử trình duyệt, chỉ `node --check` + test logic bằng dữ liệu giả.
17/12 THÔNG THẠO BƯỚC 3b - ĐAO ĐÃ CODE (chờ duyệt trong game; còn Rìu, Búa, Thương, Cung, Nỏ, Boomerang): Nội tại Liên Trảm +40% thêm (cấp / 5), Liên Hoàn (25% x cấp / 5: nhát thứ 3 kích hoạt thêm 1 lần), Vạn Dao (nhát thứ 3 lan 40% sát thương vòng r 90 px quanh con bị chém) làm trong `thu.js` `trungDon` (biến `lh`, `lan`, `lanRa`), đọc `GAME.daoTT()`. Bước Dao (+2% tốc chạy / tầng x cấp / 5, 3 tầng, 2 s; mỗi nhát trúng, gom theo khung) ở khối `daoC` / `ktCapNhat` / `ktToc` trong `game.js`. `GAME.kiemDon` giờ báo đòn trúng cho cả Kiếm và Đao. Cấp 5: Cuồng Đao chém thêm nhát 50% ở 0,42 s (bảng ghi 'sau 0,3 giây' nhưng skill chỉ dài 0,5 s và nhát 3 ở 0,32 s nên mình đặt 0,42 s), Liệt Phong thêm `choang` 0,8 s, Nguyệt Đao bay về tay trúng thêm 60% (`daoVeMoi` / `daoVe`, đạn `ve: true`), Trảm Sơn để lại vết nứt 2 s mỗi 0,5 s 40% (`ktS.vet`, vẽ bằng `ktVeVet`, hình tạm bằng canvas, chưa có ảnh riêng). Chưa chạy thử trình duyệt, chỉ `node --check` + test logic bằng dữ liệu giả.
17/12 THÔNG THẠO BƯỚC 3b - RÌU ĐÃ CODE (chờ duyệt trong game; còn Búa, Thương, Cung, Nỏ, Boomerang): `thu.js`: `chayMau` đọc `GAME.riuTT()` (Xuất Huyết +40% sát thương chảy máu; Vết Thương Sâu tối đa 4 lên 6 tầng, +1,5 s; cấp / 5, số tầng làm tròn), `noMauXuLy` (Huyết Nộ: đủ tầng thì gây dps x giây còn lại, lan 50% vòng r 90), `coChayMau`; `chet` gọi `GAME.riuHa` (Khát Máu). `game.js`: khối '3b - RÌU' (`riuC`, `riuLv5`, +15% xác suất đòn thường trong `riuChay`, `riuChayKn`, `riuVe`, `ktS.vung`). Tự chọn: Phách Lạc cấp 5 = chảy máu lâu thêm 1 s + thêm tầng mới thay vì làm mới (vốn đã luôn gây 1 tầng); Phi Phủ lần về 60% sát thương; Thiên Phủ vùng 6 s. Vòng vùng / vòng nổ là hình TẠM bằng canvas. Hình nộm không chảy máu. Chưa chạy thử trình duyệt, chỉ `node --check` + test logic bằng dữ liệu giả.
17/12 THÔNG THẠO BƯỚC 3b - BÚA ĐÃ CODE (chờ duyệt trong game; còn Thương, Cung, Nỏ, Boomerang): `thu.js`: `datChoang` ghi `b.choangHet` (đang choáng; `tre` còn dùng cho độ trễ phản ứng), Giáp Nứt trong `satThuong` (`GAME.buaNut`), Địa Chấn `diaChan` (r 150, cùng thời gian choáng, không lan tiếp, không sát thương). `game.js`: khối '3b - BÚA' (`buaC`, `buaLv5`, `buaChoang` cho đòn thường, `buaGiam` trong `GAME.hurt`, `ktS.da/thanhT/canT`). Tự chọn: Tường Thành và Thiên Cân nhân nhau; đợt chấn thứ 4 rộng x1,3, đẩy lùi x2; Sơn Băng 5 đá r 45. Đá + vòng sóng là hình TẠM bằng canvas. Chưa chạy thử trình duyệt, chỉ `node --check` + test logic bằng dữ liệu giả.
17/12 THÔNG THẠO BƯỚC 3b - THƯƠNG ĐÃ CODE (chờ duyệt trong game; còn Cung, Nỏ, Boomerang): `thu.js`: Kết Liễu + nội tại TT trong `trungDon`, Xuyên Tâm + `k.xg` trong `satThuong` (trần xuyên giáp 60%), Đoạt Mệnh trong `trungDon`, `GAME.thuongHa(k.nguon)` khi đòn người hạ thú, `lamCham`. `game.js`: khối '3b - THƯƠNG' (`thuongC`, `thuongLv5`, `thuongHa`, `ktS.truyT/cam/gai/lxDa`). Truy Kích + Long Xuyên đi qua quỹ `ktS.ngan` (trần 35%, nên đã giảm đủ 35% thì không hoàn thêm). Tự chọn: Truy Kích chạy +15%; tinh anh / thủ lĩnh tính như boss (x3, không bị kết liễu); Địa Thứ đợt 2 đâm lại cùng dải, không choáng; Long Xuyên hoàn 1 lần mỗi lượt. Thương cắm là hình TẠM bằng canvas. Chưa chạy thử trình duyệt, chỉ `node --check` + test logic bằng dữ liệu giả.
17/12 THÔNG THẠO BƯỚC 3b - CUNG ĐÃ CODE (chờ duyệt trong game; còn Nỏ, Boomerang): `thu.js` `nguoiGayVung`: Mắt Ưng (địch `chamT > 0`), Thợ Săn Bóng Đêm (`k.mui`, `b.sanHet` 5 s, +20% trong `satThuong`); làm chậm giờ giữ mức MẠNH nhất, không bị đòn yếu hơn ghi đè. `game.js`: khối '3b - CUNG' (`cungC`, `cungLv5`, `cungGhim`, `q.xuyen/he/chac`, `ktS.no2`). Tự chọn: 'làm chậm +15%' = cộng vào độ chậm; dấu Thợ Săn 5 s rồi mới kích lại, tính cả mũi kỹ năng; mũi thêm của Lộn Tiễn = mũi Lộn Tiễn (16); nổ lần hai sau 0,3 s. Chưa chạy thử trình duyệt, chỉ `node --check` + test logic bằng dữ liệu giả.
17/12 THÔNG THẠO BƯỚC 3b - NỎ ĐÃ CODE (chờ duyệt trong game; còn Boomerang): `game.js` khối '3b - NỎ' (`noC`, `noLv5`, `noMui`, `noXg`, `noCapNhat`, `ktS.yenT/va`) + sửa `noDan` / `noFx`; `thu.js`: `k.xetDay`, `k.giamThu` (`b.thuGiamHet`), `k.ds`. Tự chọn: Tụ Lực tính cả mũi đòn thường và 3 kỹ năng bắn (không tính Nỏ Thần), bắn xong đếm lại 1 s; Xuyên Tâm Tiễn chỉ cho đòn thường + Tên Đẩy Lùi (Tên Nổ vẫn nổ, Tụ Lực vốn xuyên); Xuyên Giáp cho mọi đòn Nỏ; 'con va phải' = con BỊ đụng, quét theo đường đẩy sau 0,12 s; loạt cuối Nỏ Thần ở 1,45 s, không đẩy lùi. Chưa chơi thử tính năng trong trình duyệt: `node --check`, test logic Node dữ liệu giả, mở game không lỗi console.
