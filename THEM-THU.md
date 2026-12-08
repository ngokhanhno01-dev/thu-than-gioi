# THÊM THÚ VÀO GAME (nhánh `the-gioi-mo`) - kế hoạch từng bước, lập 07/12/2026

File này chia việc thêm thú thành các bước nhỏ để người dùng duyệt trong game từng bước một.
Thiết kế thú (chỉ số, kỹ năng, quy tắc rải đàn) ở **`THIET_KE_THU.md`**. Map ở `THIET_KE_MAP.md`. Trạng thái chung ở `BAN_GIAO.md`.

## ⚠️ ĐỌC TRƯỚC KHI LÀM
1. Đọc `CLAUDE.md` + `BAN_GIAO.md` (mục "CÁCH ĐẨY FILE LÊN GITHUB": dùng `git` trong bash với token người dùng gửi trong chat, KHÔNG đẩy từng file bằng công cụ GitHub MCP). Chưa có token thì xin người dùng.
2. **Quy trình mỗi bước:** ĐẨY LÊN TRƯỚC, TEST SAU (Playwright `index.html?dbg` + `node tools/kiem_thu_node.js`), rồi CẬP NHẬT bảng trạng thái ở cuối file này (đã làm / chưa test / chưa làm), rồi mới báo người dùng. **Người dùng duyệt trong game xong mới sang bước kế.** Không gộp nhiều bước.
3. Người dùng làm trên điện thoại, hay hết quota: trả lời tiếng Việt, ngắn gọn, làm đúng yêu cầu, không tự đổi hướng.
4. Ảnh gốc (`assets/thu-cuoi/`, `assets/thu-vung/<vùng>/`) GIỮ NGUYÊN, game không tải thẳng (nặng ~2-3 MB mỗi ảnh). Dùng tool xử lý ra ảnh nhẹ (mục 2).

## 0. HẰNG SỐ TEST CHUNG (đặt ở đầu file code thú, chỉnh 1 chỗ)
Người dùng muốn **toàn bộ thú đều 50 HP và 0 sát thương** để test VFX và test giết thú.
| Hằng số | Giá trị | Ý nghĩa |
|---|---|---|
| `THU_HP_TEST` | 50 | máu mọi thú thường + boss |
| `THU_DAME_TEST` | 0 | thú đánh/tung skill chỉ phát animation + VFX, KHÔNG trừ máu người chơi |
| `NGUOI_DAME_TEST` | 10 (đề xuất) | mỗi đòn của người chơi trừ 10 máu thú => 5 đòn giết 1 con; chỉnh nếu muốn nhanh/chậm |
| `THU_HOI_SINH_S` | 20 (đề xuất) | thú chết sau 20 giây hồi sinh ở chỗ cũ để test lặp lại |
| `BOSS_HOI_SINH_S` | 30 (đề xuất) | boss hồi sinh ở tế đàn |
Các số "đề xuất" chưa được người dùng chốt, hỏi lại nếu cần.
**Kỹ năng thật (làm chậm, đẩy lùi, đóng băng, hồi máu, khiên...) CHƯA làm.** Thú chỉ phát hàng "Dùng kỹ năng" + hàng VFX kỹ năng cho đúng hình ảnh.

## 1. KHO ẢNH (đã đẩy lên `the-gioi-mo`)
Cấu trúc sheet: nghiêng 3/4, mặt sang phải, 6 cột, nền xám `#808080` (hơi loang). Chi tiết ở `THIET_KE_THU.md` mục "QUY ƯỚC CẤU TRÚC SPRITE SHEET".
- Thú cưỡi thường (`_2x6`): hàng 1 đứng/thở, hàng 2 chạy.
- Thú cưỡi VIP (`_3x6`): hàng 1 đứng + gầm thị uy, hàng 2 chạy, hàng 3 VFX dấu chân.
- Thú vùng thường (`_4x6`): hàng 1 chạy, hàng 2 đánh thường, hàng 3 dùng kỹ năng, hàng 4 VFX kỹ năng.
- Boss (`_5x6`): hàng 1 chạy, hàng 2 đánh 1, hàng 3 đánh 2, hàng 4 dùng kỹ năng, hàng 5 VFX kỹ năng.

**Thú cưỡi** (`assets/thu-cuoi/`; tên file người dùng đặt, tốc độ theo thiết kế):
| Thường | File | Tốc chạy | VIP (+100%, có dấu chân) | File |
|---|---|---|---|---|
| Parasaur | `parasaur.png` | +20% | Magmasaur | `magmasaur.png` |
| Styracosaurus | `styraco.png` | +28% | Shadowmane | `shadowmane.png` |
| Ankylosaurus | `ankylo.png` | +36% | Rock Drake | `rockdrake.png` |
| Pachycephalosaurus | `pachy.png` | +45% | Fenrir | `fenrir.png` |
| Chim khủng bố | `terror.webp` | +54% | Maewing (hình vịt mỏ dẹt có cánh, khác mô tả "Sư Tử Có Cánh") | `maewing.png` |
| Smilodon | `smilodon.webp` | +63% | Andrewsarchus | `andrewsarchus.png` |
| Velociraptor | `velociraptor.webp` | +72% | | |
| T-Rex | `t-rex.png` | +81% | | |
| Brontosaurus | `bronto.webp` | +90% | | |

**Thú vùng** (`assets/thu-vung/<vùng>/`, theo thứ tự trong `THIET_KE_THU.md`):
| Vùng | Thú thường | Boss (theo thứ tự id tế đàn nhỏ -> lớn) |
|---|---|---|
| `dong-co` (3) | `naisungxanh`, `cuubong`, `slime` | không có |
| `rung-ram` (4+4) | `heorung`, `raptor`, `baoden`, `soixam` | `boss-gaucodai`, `boss-horankiem`, `boss-mangxa`, `boss-tinhlinhcothu` |
| `dam-lay` (5+4) | `cockhonglo`, `ruada`, `slimedoc`, `chuongchuong`, `hoaanthit` | `boss-casau`, `boss-retdoc`, `boss-vuanam`, `boss-hydra` |
| `sa-mac` (6+4) | `lacda`, `thanlan`, `dadieu`, `bocap`, `slimecat`, `ranhomang` | `boss-giuncat`, `boss-nhansu`, `boss-bohung`, `boss-daibang` |
| `nui-tuyet` (7+4) | `soituyet`, `voimamut`, `tuanloc`, `slimephale`, `cutuyet`, `caotuyet`, `tinhlinhtuyet` | `boss-rongbang`, `boss-gautuyet`, `boss-yeti`, `boss-phuonghoang` |
| `nui-lua` (8+4) | `chienma`, `khunglongbasung`, `tegiac`, `thanglanbay`, `slimedungnham`, `kynhong`, `chosan`, `doilua` | `boss-hoalong`, `boss-golem`, `boss-trex`, `boss-tinhlinhhoaphuong` |
Boss gán cho tế đàn theo thứ tự id (rừng 1-4, đầm lầy 5-8, sa mạc 9-12, núi tuyết 13-16, núi lửa 17-20). Thứ tự này là đề xuất, người dùng đổi được.

## 2. XỬ LÝ ẢNH (tool dùng chung cho mọi bước)
Tạo `tools/xu_ly_thu.py` (chạy ở gốc repo): đọc ảnh gốc, ghi ảnh nhẹ vào thư mục riêng (đề xuất `assets/thu-game/<nhóm>/`, giữ ảnh gốc nguyên) + 1 file JSON khung cho mỗi thú. Việc cần làm:
- Chia lưới theo số hàng x 6 cột. Với khổ không chia tròn thì cắt làm tròn (xem "ảnh có khổ riêng" bên dưới).
- **Tách nền xám:** lấy màu nền thật từ 4 góc ảnh, chỉ xoá phần nền NỐI VỚI MÉP khung (flood fill từ mép) rồi xử lý viền, giống `tools/nv_trang_bi.py` (bài học: xoá mọi pixel gần màu nền sẽ ăn mất thân thú màu xám như rùa đá, nhân sư, golem, sói xám).
- Cắt sát vật (bbox từng khung), lưu **neo chân** (giữa đáy khung gốc) để các khung không bị nhảy.
- Hàng VFX (quầng sáng, bóng bán trong suốt): nếu tách nền làm đục/mất thì tính độ trong từ độ lệch so với nền và vẽ chế độ cộng sáng (`lighter`) như hào quang spawn quảng trường.
- Xuất WebP có alpha, mục tiêu **≤ ~400 KB mỗi thú**; tổng 15 thú cưỡi + 53 thú vùng không được làm game nạp chậm: **chỉ nạp thú của vùng người chơi đang ở + vùng kế bên** (nạp lười), không nạp hết lúc vào game.
**Ảnh có khổ riêng / lỗi đã biết (xử lý khi gặp):**
- Boss 5 hàng khổ 1536x1024: mỗi hàng cao 204,8 px (không tròn), cắt làm tròn; `boss-retdoc.png` là 1374x1145 (khung vuông 229).
- `dadieu.png` là 1774x887 (khung ~295,7 x 221,8).
- `thanlan.png` hàng 3 (Ẩn Mình Trong Cát) có khung thằn lằn mờ trong suốt: giữ độ mờ, đừng tách sạch.
- `boss-mangxa.png` có vệt hồng nhạt phía trên khung 1 và 3 hàng 1: làm sạch.
- Thú cưỡi 2x6 (khung 256x512) và 3x6 (khung ~256x341): thú nằm ở nửa trên khung, cắt theo bbox.
- 5 ảnh thú cưỡi là `.webp`, còn lại `.png` (đọc được cả hai).

## 3. PHẦN A - THÚ CƯỠI (làm TRƯỚC, người dùng tự test, CHƯA có NPC bán ở quảng trường)
Cách test: **nút thử trong game** (hàng nút thử trên cùng, canh phải, cạnh Thương/Chết/Nam-Nữ/Giáp/Mũ), thêm nút **Cưỡi**: bấm đổi tuần tự 15 thú (9 thường -> 6 VIP) rồi về không cưỡi; phím `M`. Sau này NPC bán sẽ gọi cùng hàm cưỡi. Kiểm thử bằng Playwright: `window.__g.mount(id)`, `window.__g.mounts`.

### A1. Xử lý ảnh + khai báo 15 thú cưỡi
- Làm `tools/xu_ly_thu.py` (mục 2) cho nhóm thú cưỡi. Khai báo bảng 15 thú: id, tên, loại (thường/VIP), tốc chạy %, file, cỡ vẽ.
- Nạp ảnh, chưa cần cưỡi: vẽ thử 1 con đứng cạnh người chơi bằng `window.__g.mount`.
- Xong khi: thấy từng con trong game đúng hình, không viền xám, đứng/chạy đủ 6 khung.

### A2. Cưỡi lên / xuống + vẽ người ngồi trên thú
- Nút Cưỡi + phím `M`. Thú vẽ dưới, nhân vật ngồi trên yên. Thú chỉ có hướng mặt sang phải: nhìn trái thì lật ngang, đi lên/xuống giữ hướng ngang gần nhất.
- Nhân vật khi ngồi: dùng rig hiện có, ẩn chân, hạ thân xuống yên, tay giữ nguyên. Điểm yên mỗi thú khai báo trong `assets/thu-cuoi/thu-cuoi-chinh.json` (dạng `"parasaur": {"sx": 0.45, "sy": 0.20, "sc": 1.0}`, như `trang-bi-chinh.json`) để chỉnh từng con không sửa code.
- Xếp độ sâu theo y đúng (đi sau cây thì cây che, đi trước thì không che), có bóng dưới thú.
- Khi cưỡi: **tạm khoá Đánh, Lăn, Đỡ** (chưa thiết kế cưỡi + chiến đấu), nút vẫn hiện nhưng mờ. Hỏi người dùng nếu muốn khác.

### A3. Di chuyển khi cưỡi
- Tốc độ = tốc độ gốc x (1 + % của thú). Đứng yên thì phát hàng đứng (thở), đi thì hàng chạy, nhịp chạy tỉ lệ với tốc độ.
- Bụi chân theo nhịp chạm đất (dùng `puff()` sẵn có), thú không đi xuyên vật cản (dùng `blocked()` như người, chân chặn đủ rộng cho thú to như Brontosaurus).
- Kiểm tra: đi qua cổng quảng trường, bến cạn, giữa cây ở rừng không bị kẹt vì thú to hơn người.

### A4. Thú VIP: gầm + dấu chân
- Lúc lên VIP phát khung gầm thị uy (hàng 1 khung 3-4) 1 lần.
- Khi chạy để lại **dấu chân** (hàng 3, 6 khung, mỗi sải một dấu) vẽ DƯỚI mọi vật, mờ dần ~1 giây rồi biến mất, giới hạn số dấu cùng lúc (~12) để nhẹ máy.
- Mỗi VIP một màu dấu chân đúng như ảnh (dung nham, xanh tím, lục lam, băng...). Chế độ vẽ cộng sáng nếu dấu bị đục.

### A5. Hoàn thiện thú cưỡi
- Chỉnh cỡ từng thú cho cân với người (thường thú cưỡi cao hơn người ~0,8-1,2 lần), chỉnh điểm yên thú nào ngồi lệch.
- Kiểm tra cả 15 con: lên, chạy, xuống, đổi nam/nữ, mặc giáp/mũ khi cưỡi, không lỗi console, 60 FPS (thử cả khu rừng dày).
- Cập nhật `THIET_KE_THU.md`/`BAN_GIAO.md` nếu có thay đổi so với thiết kế.

## 4. PHẦN B - THÚ VÙNG
**Thứ tự vùng:** Đồng Cỏ -> Rừng Rậm -> Đầm Lầy -> Sa Mạc -> Núi Tuyết -> Núi Lửa. Mỗi vùng đúng 2 bước (bước 1 thêm thú vào, bước 2 rải thú theo đàn), người dùng duyệt xong bước này mới sang bước kế.

### B0. NỀN MÓNG DÙNG CHUNG (làm 1 lần, ngay trước Đồng Cỏ, người dùng đã chia vùng nên mình tách riêng để khỏi phình bước 1 của Đồng Cỏ; nếu muốn gộp thì bảo)
- **Lõi thú** (`game.js` hoặc file mới `thu.js` nạp trước game): danh sách thú đang sống, mỗi con có `id loài, x, y, hướng, hp, trạng thái`. Trạng thái: đứng / đi lang thang quanh tâm đàn / đánh thường / dùng kỹ năng / chết / chờ hồi sinh.
- **Hành vi (chỉ để test VFX, không có sát thương):** thú lang thang chậm quanh điểm đàn (không đi vào chỗ `blocked`). Người chơi lại gần < ~140 px thì quay về phía người, **chạy hàng đánh thường** theo nhịp ~2 giây một đòn, và **tung kỹ năng** (hàng kỹ năng + hàng VFX) theo thời gian hồi (CD) trong `THIET_KE_THU.md` (rút gọn nếu quá lâu để test cho nhanh). Mọi đòn gây `THU_DAME_TEST` = 0, không đẩy lùi người chơi. Thú không đuổi theo xa (chỉ quay về chỗ cũ khi người đi xa).
- **Người chơi đánh thú:** đòn **Đánh** hiện có tính vùng đánh hình quạt phía trước (bán kính `HIT_R` đề xuất ~70 px thế giới, chỉnh được), trúng thì trừ `NGUOI_DAME_TEST`. Mỗi đòn chỉ trúng một thú một lần.
- **Phản hồi trúng đòn:** nháy trắng, đẩy lùi nhẹ, số sát thương bay lên (`-10`), thanh máu nhỏ trên đầu hiện khi bị đánh và tự ẩn sau vài giây. VFX chạm (dùng hiệu ứng đòn đánh sẵn có nếu có).
- **Chết:** hết máu thì nháy trắng, co lại + mờ dần + bụi, biến mất; sau `THU_HOI_SINH_S` hồi sinh ở chỗ cũ đầy máu. **Rớt trứng/rớt đồ CHƯA làm.**
- **Vẽ:** xếp theo y cùng vật tĩnh và nhân vật (`dyn` trong `render()`), có bóng dưới chân. Cỡ mỗi loài khai báo trong bảng (nhỏ ~0,6 người, vừa ~1, lớn ~1,5, boss ~2-3 lần người; chỉnh sau khi nhìn). Hàng VFX vẽ ở đúng vị trí thú (quầng sáng thì chế độ cộng sáng).
- **Hiệu năng:** có ~430 thú trên map nên chỉ **cập nhật + vẽ thú trong và quanh màn hình** (lưới không gian, thú xa "ngủ"), nạp ảnh lười theo vùng (mục 2). Không cấp phát đối tượng mỗi khung.
- **Công cụ test:** nút thử **Gọi thú** (hàng nút thử trên cùng): bấm gọi con kế tiếp trong vùng đang làm đứng trước mặt người chơi; `window.__g.spawnBeast(id, x, y)`, `window.__g.beasts`, `window.__g.killAll()`. Tool Node `tools/kiem_thu_node.js` thêm xuất `BEASTS` để dò.
- Xong khi (chưa cần thú nào cụ thể): gọi 1 con mẫu thấy đứng/đi/đánh/skill, đánh 5 lần thì chết, hồi sinh, không lỗi console.
- B0 làm xong cùng LÚC thêm thú Đồng Cỏ để có con để thử (xem Đồng Cỏ bước 1), nhưng ghi mục trạng thái riêng.

### KHUÔN CHUNG CỦA MỖI VÙNG
**Bước 1 - THÊM THÚ VÀO:**
- Chạy `tools/xu_ly_thu.py` cho ảnh của vùng, khai báo từng loài trong bảng thú (id, tên, loại tầm gần/tầm xa/hỗ trợ, cỡ, file, hàng ảnh, tên kỹ năng, CD).
- Mỗi loài phát được: chạy/đi, đánh thường, tung kỹ năng + VFX (đúng hàng ảnh), trúng đòn, chết, hồi sinh (nhờ B0).
- Boss (từ Rừng Rậm): khai báo thêm 2 đòn đánh (hàng 2, 3), cỡ lớn, `THU_HP_TEST` vẫn 50. **Chưa đặt boss ở tế đàn (để bước 2).**
- Test: nút **Gọi thú** của vùng, gọi từng loài (+ từng boss), đánh chết, xem VFX kỹ năng, không viền xám/hồng, không lỗi console, FPS. Người dùng duyệt từng con: cỡ, hướng, VFX, tốc độ hành vi.
**Bước 2 - RẢI THÚ THEO ĐÀN:**
- Theo quy tắc `THIET_KE_THU.md` ("QUY TẮC RẢI THÚ THEO ĐÀN"): mỗi đàn 4-5 con cùng loài; Đồng Cỏ 2 đàn/loài, vùng khác 3 đàn/loài; ~1 đàn/2.000 ô; chia đều 4 góc, các loài trộn đều.
- Khoảng cách (đề xuất, chỉnh khi test): tâm 2 đàn >= 35 ô, 2 đàn cùng loài >= 60 ô, cách đường đất >= 8 ô, cách sân tế đàn >= 20 ô, không rải trên nước/vật cản/bến cạn/dung nham. Vị trí cố định theo hạt giống (mỗi lần vào game như nhau), kiểm bằng `blocked()`.
- Mỗi thú trong đàn có điểm "nhà" riêng quanh tâm đàn (bán kính ~6-10 ô) và lang thang quanh đó.
- **Đặt 4 boss ở 4 tế đàn của vùng** (đứng ở `TEDAN*[i].spawn`, hồi sinh sau `BOSS_HOI_SINH_S`). Đồng Cỏ không có boss.
- Test: tổng số đàn/con đúng bảng, BFS/dò không có thú trong chỗ bị chặn, chụp vài khu thấy mật độ vừa phải (không khít, không thưa), 60 FPS khi đứng giữa vùng đông thú, xa thì thú không chạy ("ngủ"), boss ở đúng tế đàn và đánh được.

### VÙNG 1 - ĐỒNG CỎ (`dong-co`, r 54-89, 3 loài, 0 boss) - rải 6 đàn = 24-30 con
- Lưu ý bước 1: Cừu Bông là [HỖ TRỢ], skill chỉ phát VFX đệm quanh nó (chưa giảm sát thương thật). Slime Lá Xanh bắn bong bóng (VFX hàng 4). Gọi thú thử cả 3 để duyệt B0 cùng lúc.
- Lưu ý bước 2: thú ở đây "thú hiền", tránh 6 cái ao (`PONDS`), cách đường đất và tường quảng trường. Chim/thỏ/bướm của VFX đồng cỏ vẫn chạy, không trùng chức năng.

### VÙNG 2 - RỪNG RẬM (`rung-ram`, r 89-124, 4 loài + 4 boss) - rải 12 đàn = 48-60 con
- Lưu ý bước 1: Raptor lướt xuyên (VFX, không xuyên thật), Sói Xám có bị động cộng dồn tốc đánh (chỉ ghi nhận, chưa có hiệu ứng). `boss-mangxa.png` làm sạch vệt hồng.
- Lưu ý bước 2: tránh sông ranh giới, lối mòn tới tế đàn (8 lối, nền đất hẹp), vật cản dày; boss ở `TEDAN` (±75), bước ra từ miệng hang.

### VÙNG 3 - ĐẦM LẦY (`dam-lay`, r 124-159, 5 loài + 4 boss) - rải 15 đàn = 60-75 con
- Lưu ý bước 1: `boss-retdoc.png` khổ riêng 1374x1145. Chuồn chuồn bay (bóng cách thân, vẽ trên vật thấp), Cây Ăn Thịt gieo cây con (VFX hàng 4 là các cây con, chỉ hình).
- Lưu ý bước 2: tránh hồ nước đục, vũng độc `POOLS`, bến gỗ `DOCKS`; boss ở `TEDAN2` (±100), `spawn` là bậc thềm trước vạc (ước lượng, chỉnh nếu lệch).

### VÙNG 4 - SA MẠC (`sa-mac`, r 159-194, 6 loài + 4 boss) - rải 18 đàn = 72-90 con
- Lưu ý bước 1: `thanlan.png` hàng 3 khung mờ (tàng hình), `dadieu.png` khổ 1774x887, bọ cạp trong game có sẵn VFX bọ cạp sa mạc (cũ) cần phân biệt để không trùng.
- Lưu ý bước 2: tránh 9 ốc đảo (`OASES`), tàn tích; boss ở `TEDAN3` (±124), `spawn` ở vòng ma pháp.

### VÙNG 5 - NÚI TUYẾT (`nui-tuyet`, r 194-229, 7 loài + 4 boss) - rải 21 đàn = 84-105 con
- Lưu ý bước 1: toàn thú trắng/xanh nhạt, kiểm tra tách nền không ăn thân; Tinh Linh Tuyết là [HỖ TRỢ] nhưng skill là bão tuyết (VFX).
- Lưu ý bước 2: tránh mảng băng/sông, pha lê lớn; boss ở `TEDAN4` (±149), `spawn` giữa bông tuyết.

### VÙNG 6 - NÚI LỬA (`nui-lua`, r 229-264, 8 loài + 4 boss) - rải 24 đàn = 96-120 con
- Lưu ý bước 1: nhiều hiệu ứng lửa/quầng sáng trong ảnh (kiểm cộng sáng); Thằn Lằn Bay có xích lửa (VFX).
- Lưu ý bước 2: tránh hồ dung nham `lavaBlocked`; boss ở `TEDAN5` (±174). Sau bước này là CẢ 6 vùng có thú.

## 5. CHƯA LÀM (để sau, đừng tự làm)
- Thú rớt trứng, bắt thú, hệ chỉ số/cấp thú thật; sát thương thật của thú và của người chơi.
- Hiệu ứng thật của kỹ năng (làm chậm, đẩy lùi, đóng băng, khiên, hồi máu, bỏng/lạnh/độc vùng).
- Thú đuổi theo/săn người, né vật cản thông minh, các đàn **đánh nhau** (cơ chế "lâu lâu thú trong vùng đánh nhau", người dùng bảo làm sau).
- NPC bán thú cưỡi ở Quảng Trường; lưu thú cưỡi sở hữu theo tài khoản; đánh/lăn/đỡ khi cưỡi; boss hồi sinh theo luật thật; thông báo boss xuất hiện.
- File rác `assets/thu-cuoi/Hh` và `assets/thu-vung/*/` file giữ chỗ nếu có: xoá khi tiện.

## 6. BẢNG TRẠNG THÁI (cập nhật mỗi lần đẩy: đã làm / chưa test / chưa làm)
| Bước | Trạng thái |
|---|---|
| A1. Xử lý ảnh + khai báo thú cưỡi | **ĐÃ LÀM + ĐÃ ĐẨY + ĐÃ TEST bằng Playwright (07/12/2026), CHỜ NGƯỜI DÙNG DUYỆT TRONG GAME** (xem ghi chú A1 dưới bảng) |
| A2. Cưỡi lên/xuống + người ngồi trên thú | **ĐÃ SỬA LẠI TƯ THẾ NGỒI (08/12/2026), ĐÃ ĐẨY, CHƯA TEST LẠI** (xem ghi chú sửa A2 cuối file) |
| A3. Di chuyển khi cưỡi | **ĐÃ LÀM + ĐÃ ĐẨY (commit `684a940`), CHƯA TEST** (xem ghi chú A3 dưới bảng) |
| A4. Thú VIP: gầm + dấu chân | CHƯA LÀM |
| A5. Hoàn thiện thú cưỡi | CHƯA LÀM |
| B0. Nền móng thú vùng (lõi thú, đánh/chết/hồi sinh, nút Gọi thú) | CHƯA LÀM |
| Đồng Cỏ - bước 1 thêm thú | CHƯA LÀM |
| Đồng Cỏ - bước 2 rải đàn | CHƯA LÀM |
| Rừng Rậm - bước 1 thêm thú + boss | CHƯA LÀM |
| Rừng Rậm - bước 2 rải đàn + đặt 4 boss | CHƯA LÀM |
| Đầm Lầy - bước 1 | CHƯA LÀM |
| Đầm Lầy - bước 2 | CHƯA LÀM |
| Sa Mạc - bước 1 | CHƯA LÀM |
| Sa Mạc - bước 2 | CHƯA LÀM |
| Núi Tuyết - bước 1 | CHƯA LÀM |
| Núi Tuyết - bước 2 | CHƯA LÀM |
| Núi Lửa - bước 1 | CHƯA LÀM |
| Núi Lửa - bước 2 | CHƯA LÀM |

### Ghi chú A1 (cập nhật 07/12/2026, Claude phiên 1)
**ĐÃ LÀM (đẩy trước, rồi test; commit đầu `2947681`, commit cập nhật kết quả test ngay sau):**
- `tools/xu_ly_thu.py` (dùng chung mọi nhóm thú; hiện có nhóm `cuoi`). Chạy: `python3 tools/xu_ly_thu.py cuoi` (hoặc thêm id 1 con). Đọc `assets/thu-cuoi/` (giữ nguyên) -> ghi `assets/thu-game/cuoi/<id>.webp` + `<id>.json`. Mỗi con 97-258 KB, tổng 15 con ~2,4 MB.
  - Tách nền xám theo màu 4 góc, chỉ xoá nền nối với mép; viền mờ nhẹ + gỡ ám xám; xoá bóng xám AI vẽ sẵn dưới chân (T-Rex, Fenrir...) để game tự vẽ bóng; xoá đốm nhiễu ở xa thân; hàng VFX dấu chân (VIP hàng 3) tính độ trong theo độ lệch so với nền.
  - JSON: `rows.dung/chay/dauchan` = danh sách 6 khung `[x,y,w,h,ox,oy]`; `ox,oy` = góc trên-trái khung so với điểm neo hàng (neo = giữa thân + mặt đất, trung vị các khung => chân không nhảy); `hn` = cao thân lúc đứng.
  - Đã nhìn bằng mắt cả 15 atlas trên nền hồng/xanh/vàng: sạch viền xám. Chưa soi từng khung ở độ phóng đại cao.
- `game.js`: bảng `MOUNTS` (15 con: id, tên, loai thuong/vip, toc, file, h = cao thân trong thế giới, đang là số ước lượng), nạp lười `mountSheet(id)`, vẽ thử `drawTestMount` xếp theo y, bóng dưới chân, lật ngang khi nhìn trái.
- **Nút thử mới "Thú"** (hàng nút thử trên cùng, bên trái nút Mũ): mỗi lần bấm hiện con kế tiếp cạnh người chơi (Thú 1..15) rồi tắt; con thử tự đổi 3 giây đứng / 3 giây chạy tại chỗ; HUD góc trái hiện tên + tốc độ. Mình thêm nút này để người dùng xem được trên điện thoại (kế hoạch chỉ ghi `window.__g.mount`). A2 sẽ biến nó thành nút Cưỡi.
- Console (`?dbg`): `window.__g.mount('parasaur')`, `mount('parasaur','chay')`, `mount(null)`, `window.__g.mounts`. Node: `tools/kiem_thu_node.js` xuất thêm `MOUNTS`.
**ĐÃ TEST (Playwright headless, `index.html?dbg`, DPR 1,5, zoom 1,4):**
- Gọi `window.__g.mount(id,'dung'|'chay')` cho cả 15 con: ảnh + JSON nạp được (0 lỗi HTTP, 0 lỗi/cảnh báo console), chụp 30 ảnh (đứng + chạy mỗi con) cạnh người chơi: đúng hình, chân chạm đúng mặt đất, không viền xám, không nhảy giữa các khung. Chạm nút "Thú" như người chơi: Thú 1 -> 2 -> ... -> tắt sau 15 lần, HUD hiện đúng tên + tốc độ. Nạp lười: chỉ nạp con được gọi. Khi mở game ~60 FPS (đo 2 giây). `node tools/kiem_thu_node.js` vẫn chạy, `MOUNTS.length = 15` (6 VIP).
**CHƯA TEST / CÒN TỒN ĐỌNG (Claude sau đọc kỹ):**
- Chưa thử trên điện thoại thật; người dùng sẽ duyệt: cỡ vẽ `h` từng con (số ước lượng, thấy thú đang hơi bằng/nhỉnh hơn người, Bronto + T-Rex + Chim khủng bố cao nhất), hướng, tốc độ nhịp đứng (6 khung/giây) và chạy (11 khung/giây).
- Còn sót vài điểm xấu nhỏ ở ảnh (chưa sửa): T-Rex còn mảng bóng xám nhỏ dưới bụng/chân trái ở vài khung (bóng AI vẽ sẵn nằm lọt giữa chân, tool chưa bắt được); Ankylo có 1 đốm đen nhỏ sát khung "đứng"; các hàng chạy của Magmasaur/Fenrir/T-Rex/Shadowmane có bụi vẽ sẵn dính chân, sẽ trùng với bụi chân của game ở A3, cân nhắc khi duyệt.
- Hàng `dung` của thú VIP có khung 3-4 là GẦM thị uy: nút thử đang quay vòng cả 6 khung nên thấy thú gầm liên tục. Đúng ý thiết kế là chỉ gầm 1 lần lúc lên (A4).
- Chưa có yên/cưỡi/di chuyển (A2-A5). Dấu chân VIP (hàng `dauchan`) mới xử lý ảnh (đã nhìn thấy đẹp trên nền màu), chưa vẽ trong game (A4).
- Chưa soi từng khung ở độ phóng đại cao cho cả 15 con (mới soi T-Rex, Fenrir, Ankylo, Shadowmane).
**Việc kế tiếp:** người dùng duyệt A1 trong game (cỡ + hình từng con) rồi mới làm A2 (Cưỡi lên/xuống + người ngồi trên thú). Không gộp bước.

### Ghi chú A2 (cập nhật 07/12/2026, Claude phiên 1; người dùng bảo "Làm tiếp A2" sau khi A1 xong)
**ĐÃ LÀM (đẩy trước, rồi test; commit `60c1616`):**
- Nút "Thú" của A1 đổi thành **nút Cưỡi** (cạnh nút Mũ) + phím `M`: bấm cưỡi thú kế (1..15, 9 thường -> 6 VIP), bấm sau con 15 thì xuống. Bỏ code thú đứng thử của A1. Console: `window.__g.mount('parasaur')`, `mount(null)`; trạng thái `pl.mount`.
- Người ngồi: `nhanvat.js` thêm tuỳ chọn `draw(..., {sit: true})` = không vẽ chân; `game.js` `drawMounted()` vẽ thú (bóng + khung) rồi người đè lên, đáy thân hạ xuống điểm yên. Người ngồi luôn nhìn ngang (dir=1), thú lật ngang khi nhìn trái.
- Điểm yên: `assets/thu-cuoi/thu-cuoi-chinh.json` (`sx`, `sy` theo cao thân `hn`, `sc` cỡ người). Giá trị là mình ước bằng mắt trên lưới 10x10 của khung đứng số 1, CHƯA chỉnh thật => nhiều con có thể ngồi lệch, sửa thẳng file JSON.
- Khoá Đánh/Lăn/Đỡ khi cưỡi (nút mờ). Lên thú thì huỷ đòn đang làm.
- Có làm sớm 1 chút của A3 để hình không vỡ: đứng yên phát hàng `dung`, đang đi phát hàng `chay` (11 khung/giây cố định). Tốc độ theo thú, nhịp theo tốc độ, bụi chân, va chạm thú to VẪN CHƯA LÀM (A3). Thú VIP bỏ khung gầm (3-4) khỏi vòng thở.
**ĐÃ TEST (Playwright headless, DPR 1,5, zoom 1,6):** cưỡi cả 15 con: người ngồi trên lưng, không có chân, thú đúng hình; nhìn trái thì thú + người lật đúng; đi (phím D) thì thú chuyển sang hàng chạy; phím M và bấm nút Cưỡi đều đổi thú kế, 15 lần thì xuống; bấm J (đánh), K (lăn) khi cưỡi không có tác dụng; nút Đánh/Lăn/Đỡ mờ; chết (X) khi cưỡi không lỗi; 0 lỗi/cảnh báo console. Chưa thử điện thoại thật, chưa đo FPS khi cưỡi.
**CÒN TỒN ĐỌNG (Claude sau đọc kỹ):**
- Cỡ người so với thú: người đang to so với thú nhỏ (Parasaur, Ankylo, Styracosaurus, Pachycephalosaurus trông như người khổng lồ cưỡi thú con) => cần chỉnh `h` ở bảng `MOUNTS` và/hoặc `sc` ở JSON (A5). Điểm yên mới ước, vài con ngồi hơi cao/lệch (cần người dùng nói con nào lệch).
- Đáy thân người bị cắt phẳng trên lưng thú (không có đùi/chân đặt hai bên); nếu thấy xấu có thể vẽ thêm.
- Người ngồi vẫn tung bụi chân của người khi đi (puff cũ), sẽ thay bằng bụi thú ở A3. Người ngồi không đổi dáng theo tốc độ.
- Người ngồi luôn nhìn ngang (kể cả khi đi lên/xuống), đúng như thiết kế A2.
**Việc kế tiếp:** người dùng duyệt A2 rồi mới làm A3 (tốc độ theo thú, nhịp chạy, bụi chân, va chạm thú to). Không gộp bước.

### Ghi chú A2 sửa + A3 (cập nhật 07/12/2026, Claude phiên 2; người dùng chọn "sửa A2 trước rồi làm A3")
**ĐÃ LÀM + ĐÃ ĐẨY (commit `684a940`) - TRẠNG THÁI: CHƯA TEST (đang test, xem mục kết quả bên dưới nếu có):**
- Sửa A2: người ngồi nhỏ lại (`sc` trong `assets/thu-cuoi/thu-cuoi-chinh.json`: 0,72; thú to như T-Rex/Bronto/Chim khủng bố/VIP lớn 0,8) và thú to lên (`h` trong bảng `MOUNTS` tăng ~30%, Bronto 98). Điểm yên `sx, sy` giữ nguyên (đo theo cao thân nên không đổi khi đổi `h`).
- A3 trong `game.js`: tốc độ khi cưỡi = `PL_SPEED * (1 + toc)`; khung chạy tính theo quãng đường `pl.dist / MOUNT_STEP_PX` (28 px/khung) nên nhanh hơn thì nhịp nhanh hơn, không lướt; bụi chân thú 2 lần mỗi vòng 6 khung (kích cỡ theo `h`), bỏ bụi người khi cưỡi; va chạm: hàm `mountBlocked` kiểm thêm 4 điểm quanh chân với nửa rộng thêm `pl.mountE = max(0, 0,2*h - PL_R)`; nếu đang kẹt sẵn lúc lên thú thì dùng chặn thường để thoát ra.

### NHÂN VẬT MỚI thay hẳn rig cũ (07/12/2026, Claude phiên 2) - commit `cd4fd0c`, sửa lỗi `e665b22`
Người dùng đưa ảnh gốc (chibi trọc, 1 kiểu duy nhất, không trước/sau/ngang) + 2 video game mẫu và chọn THAY HẲN rig modular cũ.
- File: `nhanvat.js` viết lại hoàn toàn (cùng API cho game.js: `NV.Rig`, update/draw/startRoll, roll, events, pose.lift, bodyBottom). Hàm giới tính/trang bị để RỖNG (nút Nam/Giáp/Mũ trong HUD thử còn nhưng không có tác dụng). Ảnh: `assets/nhan-vat/nv-moi-goc.png` (gốc, giữ), `nv-moi.png` + `nv-moi.json` (tạo bằng `python3 tools/nv_moi_cat.py`: đầu, thân, 2 tay, 2 chân). Rig cũ còn trong lịch sử git (trước commit `cd4fd0c`).
- Chuyển động theo video mẫu: CHẠY = thân xoắn giữa "bè ra trước, hai tay dang" và "hẹp lại, tay khép, chân sải", nhún mỗi bước, đầu nghiêng theo hướng chạy (STRIDE_PX=44). ĐÁNH = ĐÁ (ngả ra sau, đá chân về phía trước; video mẫu cho thấy động tác đào đất cũng là đá xuống nền). Còn có lăn, đỡ, thương (nháy đỏ), chết (ngã).
- `game.js`: đổi tên file nạp ảnh; khi ngồi lên thú dùng `rig.bodyBottom` thay hằng 16.
**ĐÃ TEST (headless Chromium, ảnh chụp):** đứng thở đúng; chạy: đầu nghiêng, tay dang, chân đổi bước, hết lỗi bóng mờ; thương: nháy đỏ + giật lùi; đỡ: hai tay nâng lên. Lăn: chụp 1 khung nhân vật đã bay ra khỏi khung chụp (chưa đánh giá được).
**CHƯA TEST:** đòn ĐÁ (atk1/atk2), chết, cưỡi thú với người mới (cỡ người `sc` trong thu-cuoi-chinh.json chỉnh cho người CŨ, có thể phải chỉnh lại), vệt chém tạm cũ vẫn còn khi đánh (nên bỏ), cỡ so với cây/thú, điện thoại thật. Video mẫu chưa cho thấy đòn đánh quái thật nên đòn đá là suy ra, chưa chắc đúng ý.

### Ghi chú chỉnh Mount System (08/12/2026, Claude phiên 3; người dùng yêu cầu 4 điểm kỹ thuật) - CHƯA TEST TRONG GAME
`game.js` hàm `drawMounted()` + khối cấu hình ngay trên nó: `mountBobOffsets` (nhún theo khung thú, mặc định [0,2,-2,0,2,-2], riêng từng thú bằng `"bob"` trong `thu-cuoi-chinh.json`), `MOUNT_AUTO_BOB` (false; true = bám mặt lưng thật như A2 cũ), `saddleAnchor` {x,y} mặc định + `"saddleAnchor"`/`"offsetX"` từng thú trong JSON (vẫn đọc `sx`,`sy` cũ; offsetX tự đảo dấu khi lật), `"front": {x0,y0,x1,y1}` = vùng cổ/bờm/cánh vẽ lại ĐÈ lên người (3 lớp), `MOUNT_SADDLE_SHADE` (bóng đùi áp sườn thú). Khoá dáng ngồi: `rig.mv=false`, `rig.mt=0`, `rig.roll=null` mỗi khung. Mới `node --check`, CHƯA chạy Playwright/điện thoại.


### Ghi chú sửa tư thế A2 (08/12/2026) - ĐÃ ĐẨY, CHƯA TEST TRONG GAME
- `nhanvat.js`: thêm tư thế ngồi riêng trong `Rig.draw(..., {sit:true}): hạ trọng tâm, thu thân nhẹ, nghiêng thân nhẹ, đưa hai tay vào tư thế giữ thăng bằng thay vì giữ nguyên tay đứng.
- Chỉnh chân gần camera gập nhẹ và áp về phía sườn thú; chân xa vẫn được thân thú che theo góc nhìn 3/4.
- Sửa nhánh mặc giáp không ghi đè tư thế tay khi đang ngồi, tránh mặc giáp là tay trở về dáng đứng.
- Không thay đổi `game.js`, `thu-cuoi-chinh.json`, ảnh gốc, di chuyển, va chạm hoặc các nhánh khác. Chưa chạy Playwright/điện thoại; cần người dùng kiểm tra hình ảnh thực tế trước khi chỉnh tiếp điểm yên/cỡ từng thú.


### Ghi chú căn lại Parasaur (08/12/2026) - ĐÃ ĐẨY, CHƯA TEST TRONG GAME
- `assets/thu-cuoi/thu-cuoi-chinh.json`: nâng điểm ngồi Parasaur bằng cách đổi `sy` từ `0.46` lên `0.68`; giữ nguyên `sx: 0.05` và `sc: 0.5`. Mục tiêu đưa đáy người ngồi lên sát đường sống lưng thay vì lọt sâu vào thân thú.
- Chỉ chỉnh Parasaur theo ảnh người dùng gửi; không đổi điểm yên các thú khác, không sửa `game.js` hay rig nhân vật.
- Cần người dùng tải lại game và kiểm tra Parasaur ở cả hướng trái/phải, đứng/chạy. Đây là lần căn chỉnh theo ảnh chụp, chưa có kiểm thử trực tiếp trong trình duyệt/điện thoại.


### Ghi chú chỉnh idle thú cưỡi + điểm ngồi Parasaur (08/12/2026) - ĐÃ ĐẨY, CHƯA TEST TRONG GAME
- `game.js`: khi thú đứng yên, giữ khung đầu tiên trong 7 giây; sau đó phát các khung idle còn lại chậm, mỗi khung 0,6 giây, rồi quay về đứng yên. Khi người chơi di chuyển, vẫn dùng hàng `chay` theo quãng đường như trước.
- `assets/thu-cuoi/thu-cuoi-chinh.json`: Parasaur `sy` hạ từ `0.68` xuống `0.55` (giữ `sx: 0.05`, `sc: 0.5`) để hạ người cưỡi xuống mức trung gian.
- Không thay đổi rig chân/tư thế ngồi ở lượt này để tách riêng ảnh hưởng của nhịp idle và điểm ngồi. Chưa chạy Playwright hoặc kiểm thử điện thoại; cần xem ảnh sau khi tải lại game.


### Căn tư thế cưỡi theo ảnh mẫu (08/12/2026) - ĐÃ ĐẨY, CHƯA TEST TRONG GAME
- Parasaur: `assets/thu-cuoi/thu-cuoi-chinh.json` đặt `sy: 0.60` (giữ `sx: 0.05`, `sc: 0.5`).
- `nhanvat.js`: tư thế ngồi hiện vẽ cả hai chân, dùng chân xa `CHAN_T` và chân gần `CHAN`, đưa điểm đặt sát khớp hông (`x: -1/1`, `y: 1`) và gập nhẹ ngược chiều (`12/-12` độ). Mục tiêu bám sát hai bên thân thú như ảnh mẫu, thay cho một chân bị đẩy lệch ra ngoài.
- Chỉ chỉnh tư thế ngồi chung của rig và điểm yên Parasaur; không đổi chuyển động chạy, va chạm hay điểm yên các thú khác. Cần kiểm tra thực tế trong game để tinh chỉnh tiếp theo kích thước hiển thị.


### Ghi chú thêm ngựa thường `ngua-thuong` (08/12/2026) - ĐÃ TEST bằng Playwright, CHỜ NGƯỜI DÙNG DUYỆT TRONG GAME
- Ảnh `assets/thu-cuoi/ngua-thuong.jpg` (3 hàng x 5 cột, nền trắng: đứng / chạy / bụi + dấu chân). Game nạp thẳng, tự xoá nền trên canvas (`keyWhite`, `gridSheet` trong `game.js`), không qua `tools/xu_ly_thu.py`.
- Ở vị trí đầu bảng `MOUNTS`, thế chỗ Parasaur để test (tốc +20%, `h: 80`). Ảnh và cấu hình Parasaur còn nguyên; muốn trả lại thì thêm dòng `parasaur` vào `MOUNTS`.
- Điểm yên theo ô khung: `seatX 0.45`, `seatY 0.52`, `bob [0,-3,-6,-3,0]` (chỉ khi chạy), `sc 0.5` trong `thu-cuoi-chinh.json`. Pivot = giữa cạnh dưới (đáy hình thấp nhất của mỗi hàng).
- Ngựa dùng bụi trong ảnh nên không tung thêm bụi `puff()` khi chạy. Đứng yên giữ nhịp idle cũ (nghỉ 7 giây rồi mới cử động). Đánh/Lăn/Đỡ khi cưỡi vẫn khoá như cũ.
- Đã test: đứng + chạy hai hướng, bấm J/K khi cưỡi không ra đòn, phím M quay hết vòng, 0 lỗi console. Chưa thử điện thoại thật.
- `node tools/kiem_thu_node.js` đang lỗi sẵn (`NV` giả trong tool thiếu `CFG`), chưa sửa.


### Ghi chú ngựa thường: bắt điểm ngồi bằng chấm xanh + dùng nhân vật gốc (08/12/2026) - ĐÃ ĐẨY, ĐÃ TEST bằng Playwright, CHỜ NGƯỜI DÙNG DUYỆT
- Ảnh `assets/thu-cuoi/ngua-thuong.jpg` thay bằng bản có chấm tròn xanh lá trên yên (hàng 1 + hàng 2). Lưới 3x5, hàng 3 bụi/dấu chân.
- `game.js` `findSeatAnchors()` (gọi trong `gridSheet`): quét từng khung hàng đứng + hàng chạy, lấy tâm cụm xanh lớn nhất (G>=170, G hơn R và B >=50) làm Seat Anchor từng khung -> `meta.seat.dung/chay[khung] = [x, y]` (toạ độ ảnh). Sau đó xoá (alpha 0) mọi pixel xanh, viền JPG và lõi trắng trong chấm, cả đốm xanh lạc ở góc ảnh. Nền trắng vẫn tự xoá bằng `keyWhite`.
- `drawMounted()`: bỏ hẳn tư thế ngồi tạm (`sit`, bóng đùi, nhún tay `bob` cho ngựa). Gọi thẳng `rig.draw()` của nhân vật gốc ở trạng thái idle (giữ mũ/giáp/giới tính), giữa-đáy chân trùng Seat Anchor của khung hiện tại, vẽ đè lên ngựa, cỡ `sc: 0.78` (`thu-cuoi-chinh.json`, mục `ngua-thuong`). Người nhún theo bước chạy vì điểm neo mỗi khung khác nhau. Ngựa quay trái thì lật ngang cả ngựa, điểm ngồi và hướng mặt người.
- Các thú khác (chưa có chấm xanh) vẫn dùng điểm yên `sx, sy` trong JSON nhưng giờ cũng vẽ nhân vật gốc idle, không còn tư thế `sit` (`sit` trong `nhanvat.js` còn đó, chưa ai gọi).
- Chưa thử điện thoại thật. Chỉnh cỡ người: `sc`; nhích ngang: `offsetX` (theo cao thân ngựa).



### Ghi chú chỉnh ngồi ngựa thường (08/12/2026) - ĐÃ ĐẨY, CHƯA TEST TRONG GAME
- `game.js`: thêm hằng `MOUNT_SEAT_SINK = 8` (px thế giới ở `sc` 0.78, tự nhân theo `sc`): người ngồi hạ xuống so với chấm xanh để hông + chân lún vào lòng yên. Chỉnh 6-10 nếu cần.
- Khi cưỡi: `rig.draw(..., { bong: false })` + `nhanvat.js` cho `ve.bong = o.bong` => ẩn bóng đen dưới chân người; chỉ còn bóng dưới chân thú (vẽ trong `drawMounted`).


### Ghi chú chỉnh ngựa thường lần 2 (08/12/2026) - ĐÃ ĐẨY, ĐÃ CHỤP THỬ bằng Playwright, CHỜ NGƯỜI DÙNG DUYỆT
- Ẩn 1 chân người ngồi: `MOUNT_HIDE_LEG = 'P'` trong `game.js` (chân phía đầu ngựa; `'T'` = chân phía đuôi, `null` = hiện cả hai). `nhanvat.js` thêm tuỳ chọn `anChan` cho `draw`.
- Cỡ người ngồi `sc` của `ngua-thuong` giảm 0.78 -> 0.66 (`thu-cuoi-chinh.json`). Độ lún yên tự co theo `sc`.
- Người ngồi không còn nhấp nhô thở khi ngựa đứng yên (`draw` thêm `dung: true`); khi chạy vẫn nhún theo bước ngựa (điểm neo mỗi khung).
- (08/12/2026, lần 3) Đổi chân ẩn sang `MOUNT_HIDE_LEG = 'T'` (người dùng báo ẩn nhầm chân); `MOUNT_SEAT_SINK` 8 -> 14 (thực tế ~ +5px ở sc 0.66). Chưa test trong game.
- (08/12/2026, lần 4) Người ngồi lùi về phía đuôi: `offsetX` ngựa thường 0 -> -0.05 (~4px, tự đảo khi ngựa quay trái). Chưa test.
- (08/12/2026, lần 5) `sc` ngựa thường 0.66 -> 0.60 (người nhỏ lại). Độ lún yên cũng co theo sc (~10.8px). Chưa test.
- (08/12/2026, lần 6) Mặc giáp khi cưỡi vẫn thấy 2 chân (ảnh quần là lớp riêng): `nhanvat.js` cắt ảnh quần/áo bên chân bị ẩn (`anChan`) từ đáy thân trở xuống. Áp dụng cho mọi thú cưỡi. Chờ người dùng duyệt trong game.
- (08/12/2026, lần 7) Cỡ người ngồi không đổi theo zoom nữa: trước đây hệ số phóng bị làm tròn số nguyên nên zoom 0.55 người nhỏ xíu. Giờ khi cưỡi phóng mượt cùng thú (`draw` thêm `muot`), cỡ = như ở zoom 0.70 (`MOUNT_RIDER_SCALE` trong `game.js`). Chờ người dùng duyệt.
- (08/12/2026, lần 8) Phóng cả cụm ngựa thường + người ngồi 1.45 lần: `h` 80 -> 116 (`MOUNTS`), `sc` 0.60 -> 0.87 (`thu-cuoi-chinh.json`). Camera xa nhất / lúc vào game 0.60 -> 0.55. Chờ người dùng duyệt trong game.
- Đã test lần 8 (Playwright, zoom 0.55, DPR 2 và 1.5): 0 lỗi console. Người đi bộ bị làm tròn cỡ pixel theo máy (`Rig.draw`, khi không có `muot`) nên ở DPR 2 người cưỡi to hơn người đi bộ ~14%, DPR 1.5 nhỏ hơn ~15%. Chưa sửa, chờ người dùng quyết. Chưa thử điện thoại thật, chưa thử va chạm với ngựa to.
- (08/12/2026, lần 9) Người dùng chỉnh mức phóng cụm ngựa thường 1.45 -> 1.37 so với ban đầu: `h` 109.6, `sc` 0.822. Chờ duyệt trong game.
- (08/12/2026) VFX dấu chân ngựa thường: dấu in xuống đất mỗi 56 px, nằm dưới mọi vật, mờ dần trong 1.6 giây, tối đa 12 (`PRINT_*` trong `game.js`); bụi vẫn theo chân ngựa. Chờ duyệt trong game.
