# PROMPT LÀM "BÍ CẢNH" (phó bản tổ đội, khám phá bản đồ) — CHIA TỪNG BƯỚC

> File này là **bản giao việc** cho mọi Claude làm Bí Cảnh. Đọc hết mục A–D rồi làm ĐÚNG MỘT BƯỚC ở mục E (bước đầu tiên chưa đánh dấu ✅). Làm xong: kiểm tra, commit, **đẩy lên GitHub ngay**, đánh dấu ✅ ở bảng tiến độ (mục F) trong chính file này rồi dừng.
> Repo: `ngokhanhno01-dev/thu-than-gioi`, nhánh `main`. Token GitHub do người dùng đưa trong cuộc trò chuyện (KHÔNG ghi token vào file/commit). Đẩy bằng token đó, đẩy từng bước nhỏ vì quota có thể hết bất cứ lúc nào.

---

## A. QUY TẮC BẮT BUỘC (rút từ `CLAUDE.md` — đọc lại file gốc nếu nghi ngờ)

1. Thêm/sửa/xóa ảnh, video, âm thanh, font ⇒ chạy `python3 tools/gen-tai-truoc.py` **SAU khi `git add`** ảnh mới (script dùng `git ls-files`, chưa add thì không tính), rồi commit `game-moi/tai-truoc.json`.
2. Mỗi lần đẩy: tăng tên cache trong `pwa-moi-sw.js` (`ttg-moi-vNN`, hiện ~v122, xem số thật), KHÔNG đổi tên kho `ttg-moi-data`; `node --check` mọi file JS trước khi commit; file JS mới nạp qua `game-moi/81-nut-moi.js` (mẫu: các dòng nạp 118…124 ở cuối file, có `?v=N`, sửa file nào thì tăng `?v=` của nó).
3. Luật Firebase: `CLAUDE.md` nói chỉ có `RTDB_RULES_V8.json`, nhưng repo hiện có cả **`RTDB_RULES_V9.json`** (commit "Thám hiểm: thấy thú đi theo…" bảo dán V9). ⇒ Bản **MỚI NHẤT (V9)** là bản đang dùng; sửa thẳng vào nó, KHÔNG tạo file V10. Mỗi khi sửa luật phải báo người dùng "dán lại toàn bộ file vào Firebase Console → Realtime Database → Rules → Publish". Code phải **chạy được (chỉ mất tính năng online) khi luật mới chưa được dán**, và `console.warn` rõ ràng (mẫu: `121-chat-doi-vung.js`).
4. Dữ liệu lưu cục bộ dùng khóa `ttg_moi_*` (tự đồng bộ đám mây qua `86b-luu-dam-may.js`). Khóa Bí Cảnh: `ttg_moi_bicanh_v1`.
5. Đừng liệt kê cả thư mục `game-moi/` (hàng trăm ảnh, tốn quota). Chỉ đọc đúng file cần (xem mục C).
6. Mỗi bước một commit, đẩy ngay. Không thể chạy game thật trong môi trường làm việc: test bằng **trang giả lập + Playwright headless** (đã chạy được Chromium; xem cách làm ở commit Điểm danh: tạo `_t.html` ở gốc repo, stub `TTGTIEN/TTGBALO/TTGBONG/TTGTBAO`, chụp ảnh, **xóa `_t.html` trước khi commit**). Phải ghi rõ trong báo cáo cái gì đã test được / chưa.
7. Văn phong trả lời người dùng: tiếng Việt, ngắn gọn, nói thật phần chưa chắc.

## B. THIẾT KẾ ĐÃ CHỐT (người dùng đã duyệt — KHÔNG tự đổi)

**Bí Cảnh = phó bản TỔ ĐỘI, khám phá bản đồ như Thám hiểm.** Ví dụ bí cảnh đầu tiên: **Tuyết Nguyên** (slug `tuyet-nguyen`, ảnh `game-moi/map-tham-hiem-tuyet-nguyen.webp`, đã có engine bản đồ đi bộ).

1. **Mục tiêu:** vào bản đồ, tiêu diệt quái, hạ boss, rồi **đi vào cổng phía sau boss** (Tuyết Nguyên có "Khu 4 – Cổng Hang Băng" ở phía trên cùng) = hoàn thành bản đồ, kết thúc sớm.
2. **Đội 1–5 người, KHÔNG có bot** (bot mời của Tháp chỉ để test, sắp bỏ; Bí Cảnh không dùng bot). Số người ít hay nhiều thì **số rương trên bản đồ vẫn cố định**.
3. **Cả đội vào map cùng lúc, mỗi người tự chạy đi đánh quái 1 vs 1** (người chơi tự chia việc để dọn map nhanh nhất). KHÔNG đồng bộ diễn biến trận cho người khác (khác hẳn Tháp) — chỉ đồng bộ trạng thái chung (mục D).
4. **Quái:** bị người chơi đánh bại ⇒ biến mất khỏi map của **mọi người**. Đang có người đánh ⇒ ngoài map hiện **icon hai thanh kiếm** (đã có `drawKiem` trong `89-tham-hiem-map.js`, dùng cho boss) và người khác không đánh trùng được.
5. **Rương báu:** đặt rải trên map, **mỗi rương có quái canh bên cạnh**. Rương mờ/khóa cho tới khi quái canh bị hạ, rồi chạm vào để nhặt. Rương chia **bậc 1 → 5 từ thấp lên cao** (bậc thấp ở khu đầu/quái yếu, bậc cao ở khu cuối/gần boss) — rương bậc cao ra đồ tốt hơn.
6. **Đồng hồ:** có giới hạn thời gian. Hết giờ (hoặc xong sớm qua cổng, hoặc cả đội chết hết) ⇒ **tổng kết**: số rương cả đội nhặt được = N, **mỗi người nhận đủ N rương** (không chia nhỏ), rồi **mở gacha**: mỗi người thấy các rương **rung lắc rồi ra item**; nếu làm hay hơn thì **vừa rung vừa văng item ra** (vui + hồi hộp). Tỉ lệ rơi = gacha theo bậc rương, **nguyên liệu của vùng**.
7. **Chết:** người bị quái hạ ⇒ tại chỗ hiện **ngôi mộ**, nhân vật thành **hồn ma**: chỉ **đi theo xem + chat**, không đánh được. Quái vừa hạ người đó **trở lại như mới** (không giữ máu). **Cả đội chết hết** ⇒ kết thúc, vẫn nhận số rương đã nhặt. (Hình mộ + hồn ma **người dùng tự vẽ**; trước khi có ảnh dùng hình tạm vẽ bằng canvas/emoji, để sẵn đường dẫn ảnh trong CFG để thay.)
8. **Rớt mạng:** kêu gọi **3 lần, mỗi lần cách 10 giây**; sau 3 lần vẫn không có mạng ⇒ **tính là chết và KHÔNG thành hồn ma**: đá ra khỏi map, **không có phần thưởng, mất vé**.
9. **Vé:** vào Bí Cảnh tốn 1 vé (trừ lúc bấm "Bắt đầu", thắng thua đều mất; bị đá do rớt mạng cũng mất). Vé miễn phí mỗi ngày + vé rơi: làm giống Tháp (`veNgay`, `addVe`) nhưng **khóa riêng** của Bí Cảnh.
10. **Chống hack:** người dùng sẽ nâng gói Firebase sau để chống hack tốt hơn. Hiện tại phần thưởng tính trên máy người chơi như phần còn lại của game; thiết kế phần thưởng thành MỘT hàm gọi duy nhất (`chotThuong(ketQua)`) để sau này chuyển sang máy chủ dễ.

**Thông số TẠM (đặt trong `CFG`, người dùng sẽ chỉnh sau — đừng hỏi, cứ đặt rồi ghi chú):** thời gian 10 phút · vé/ngày 3 · 18–24 quái chia 4 khu · 8–10 rương (bậc 1:3, 2:3, 3:2, 4:1, 5:1) · quái theo bảng độ hiếm của khu (`TTGMAP.VUNG['tuyet-nguyen'].khu[].ti`) · boss = boss của vùng (`findBoss`) · gacha: rương bậc k ra 1 món nguyên liệu vùng, bậc cao tỉ lệ món hiếm cao hơn.

## C. CODE ĐÃ CÓ — TÁI DÙNG, ĐỪNG VIẾT LẠI

| Cần | Dùng | Ghi chú |
|---|---|---|
| Bản đồ đi bộ, nhân vật, joystick/WASD, camera, mask đường đi, boss | `game-moi/89-tham-hiem-map.js` (`TTGMAP`, ~1500 dòng) | Hợp đồng `TTGMAP.open(host)` / `pause()` / `resume(kq)` / `close()`; `host={vung,onTouch(ev),onStop()}`; `VUNG['tuyet-nguyen']` có `khu[]`, `diem{}`, `boss`, `xuatPhat`, `maskData`. Hiện điểm rung là NGẪU NHIÊN hồi lại — Bí Cảnh cần quái **cố định, bị hạ là mất**, nên cần thêm **chế độ riêng** (đọc kỹ hàm `spawnSpots/tickSpots/update/fireTouch/resume/draw`). Ưu tiên thêm chế độ bằng tham số mới trong `open()` thay vì sửa hành vi cũ (Thám hiểm thường phải y nguyên). |
| Vào trận 1 vs 1, tung địch | `TTGTHAMHIEM.prep(npcId,opts)` / `.battle(pre)` / `createEncounter`; `TTGTX` (`82-tham-hiem-auto.js`) | Hết trận thắng gọi `TTGTX.next()`, thua gọi `TTGTX.stop()`; cổng `xong(kq)` trong `index.html`. Tháp ép địch bằng `opts.thap` → Bí Cảnh làm tương tự `opts.bicanh={id}` để biết trận nào là của Bí Cảnh (không rơi đồ thường, báo kết quả về Bí Cảnh). **Đọc cách Tháp móc vào `xong(kq)` rồi làm giống.** |
| Lập đội, bảng đội, phòng đội online (Firebase) | `game-moi/118-thap-thi-luyen.js` (`CFG.doi`, `hoSo/theSlot/lapDoi`, CSS `.dc-*`, `thapPres`, `thapMsg`) | Bí Cảnh dùng bảng lập đội KIỂU Tháp nhưng **1–5 người thật, không bot**. Cách tách để dùng chung: đọc `118` rồi quyết định tách hàm dùng chung hay viết bảng riêng (viết bảng riêng nếu tách rủi ro làm hỏng Tháp). |
| Thấy nhau trên bản đồ, chat vùng | `game-moi/121-chat-doi-vung.js` (`mapPres/{vung}/{uid}`, `mapChat`) | Có sẵn vị trí/dáng/biệt danh/bóng chat. Bí Cảnh cần **phòng riêng** (không lẫn người đang Thám hiểm cùng vùng): dùng nhánh mới `bicanh/{roomId}/…`. |
| Online/giờ máy chủ | `TTGNET` (`86c-online-chat.js`: `offset()`, `online()`), `TTGACC.uid/.nick` | Đồng hồ Bí Cảnh phải theo **giờ máy chủ** (`Date.now()+offset`), không theo giờ máy. |
| Phần thưởng | `TTGTIEN.add('tt',n)`, `TTGBALO.add(id,n)`, `TTGBONG.idBong(cap)`, `TTGBAO.info/toast` | Mẫu cấp quà + bảng thông báo: `124-diem-danh.js` và `109-nhiem-vu.js` (hàm `give/icTh/info`). Nguyên liệu vùng: tìm id vật phẩm `th-z*` / nguyên liệu Tiến Hóa trong `53-balo.js`, `75-tien-hoa-thu.js`, `104-trung-than.js` (đọc có chọn lọc, đừng đọc cả file). |
| Mở nút | `game-moi/81-nut-moi.js`: id `pho-ban` (tên "Bí Cảnh", đang "Sắp ra mắt") | Mẫu gắn: dòng `diem-danh` / `nhiem-vu`. |
| Icon 2 thanh kiếm | hàm `drawKiem(c,r,t)` trong `89-tham-hiem-map.js` | Vẽ bằng canvas, dùng lại. |
| Icon rương | **chưa có file riêng**; 4 rương nằm TRONG ảnh `game-moi/khung-nhiem-vu.webp` (1281x1164, vùng rương `BOX.ruong`: cx 394/626/864/1099, y≈925, rộng≈120, cao≈170 — xem `109-nhiem-vu.js` khối `BOX`) | Cắt tách nền thành file riêng ở bước 2 (lưu `game-moi/bi-canh/ruong-1..5.webp`; chỉ có 4 kiểu rương ⇒ rương 5 làm bằng cách đổi màu/viền sáng hoặc hỏi người dùng gửi thêm). Nhớ `gen-tai-truoc.py` sau `git add`. |
| Hộp/Rương Ngự Thú mẫu hiệu ứng mở | `86-hop-ruong.js` | Tham khảo cách mở + `TTGBAO.info`. |

## D. KIẾN TRÚC CHỌN SẴN

- **Mọi máy dựng CÙNG MỘT bản đồ từ một `seed`** do chủ đội tạo lúc "Bắt đầu" (vị trí quái, rương, quái canh nào–rương nào, độ hiếm… đều sinh từ seed bằng RNG có seed). Mạng chỉ gửi **trạng thái**, không gửi bản đồ.
- **Phòng Firebase** (nhánh mới, thêm vào `RTDB_RULES_V9.json`): `bicanh/{roomId}/`
  - `meta`: `{seed, bi (id bí cảnh), host, t0 (giờ máy chủ bắt đầu), dur (ms), state:'lobby'|'run'|'end'}`
  - `mem/{uid}`: `{nick, joined, alive:true|false, ghost:true|false, out:false, x,y,dir,walk, ping (ms)}` — tự xóa bằng `onDisconnect`.
  - `mob/{id}`: `{s:'free'|'fight'|'dead', by:uid, t}` — chuyển `free→fight` bằng **transaction** (ai thắng transaction thì được đánh; thua thì thấy 2 kiếm). Người đánh rớt mạng/hết 90 giây ⇒ thả về `free`. Thắng ⇒ `dead`. Thua ⇒ `free` + người đó thành mộ.
  - `chest/{id}`: `{by:uid|null}` (nhặt bằng transaction) — chỉ nhặt được khi quái canh `dead`.
  - `gate`: `{by:uid, t}` — ai đi vào cổng sau khi boss `dead` thì ghi, cả đội kết thúc.
- Luật Firebase: chỉ thành viên phòng (uid nằm trong `mem`) mới ghi `mob/chest/gate`; `meta` chỉ host ghi; giới hạn kích thước/kiểu dữ liệu như các nhánh sẵn có (đọc cách `mapPres`, `thapPres` trong V9 rồi làm giống).
- **Bí Cảnh chạy được 1 người không cần Firebase** (chế độ offline cùng code: trạng thái ở bộ nhớ) — nhờ vậy bước 2–4 làm và test được mà không đụng luật.

## E. CÁC BƯỚC (làm lần lượt, mỗi lần đúng một bước)

### Bước 0 — Khảo sát & chốt kế hoạch kỹ thuật (không viết tính năng)
- Đọc có chọn lọc: `89` (open/pause/resume/update/spawnSpots/fireTouch/draw), `82` (TTGTX), phần móc `xong(kq)` + `enemy.thap` trong `index.html` và `118` (`ketTran`, `lapDoi`), `121` (mapPres), `86-hop-ruong.js` (hiệu ứng mở).
- Ghi kết quả vào `game-moi/THIET_KE_BI_CANH.md`: (a) cách thêm chế độ "quái cố định" cho `TTGMAP` mà không đổi hành vi Thám hiểm; (b) cách trận 1 vs 1 báo kết quả về Bí Cảnh; (c) ước lượng các chỗ rủi ro; (d) danh sách file/hàm sẽ thêm. Không sửa code game ở bước này.
- Xong khi: file thiết kế có đủ 4 mục, đã đẩy.

### Bước 1 — Khung dữ liệu + nút Bí Cảnh + bảng vào cửa
- Tạo `game-moi/125-bi-canh.js` (module `TTGBICANH`): `CFG` (bảng thông số TẠM ở mục B, danh sách bí cảnh — hiện 1 phần tử Tuyết Nguyên, nơi đặt đường dẫn ảnh mộ/hồn ma/rương), lưu `ttg_moi_bicanh_v1` (vé + ngày làm mới), hàm sinh bản đồ từ seed (`dungBanDo(seed,bi)` trả danh sách quái/rương/quái canh/boss/cổng — thuần hàm, không vẽ).
- Gắn nút `pho-ban` → `TTGBICANH.open()`; bảng chọn bí cảnh (khung tạm DOM, kiểu `118`) có tên bí cảnh, số vé, nút "Lập đội" (tạm báo "sắp có").
- Xong khi: bấm nút Bí Cảnh mở bảng, vé trừ/làm mới đúng ngày, `dungBanDo` cùng seed ⇒ cùng kết quả (test bằng Playwright/Node).

### Bước 2 — Bản đồ Bí Cảnh 1 người (offline): quái, rương, boss, cổng, đồng hồ
- Thêm chế độ cho `TTGMAP.open` (tham số, mặc định vẫn như cũ) để: đặt quái cố định theo `dungBanDo`, quái bị hạ thì biến mất vĩnh viễn, quái đang đánh hiện 2 kiếm, rương mờ tới khi quái canh chết rồi nhặt được khi chạm (hiện số rương đã nhặt ở HUD), boss, **cổng sau boss mở khi boss chết**, đồng hồ đếm ngược trên HUD.
- Trận 1 vs 1 qua `opts.bicanh`; hết trận quay lại map (`resume`).
- Cắt icon rương từ `khung-nhiem-vu.webp` (tách nền) → `game-moi/bi-canh/ruong-*.webp` + `gen-tai-truoc.py`.
- Kết thúc (hết giờ / qua cổng) ⇒ gọi `TTGBICANH.ketThuc({rương, lý do})` (tạm chỉ báo số rương).
- Xong khi: 1 người chơi hết 1 vòng được (có thể test logic bằng Playwright với địch giả); Thám hiểm thường KHÔNG đổi hành vi.

### Bước 3 — Chết: mộ + hồn ma + cả đội chết
- Thua trận ⇒ ngôi mộ tại chỗ + nhân vật thành hồn ma (đi theo, chat, không chạm quái/rương). Quái vừa thắng trở lại `free` (như mới). Nếu không còn ai sống ⇒ kết thúc (lý do `chet-het`). Ảnh mộ/hồn ma lấy từ đường dẫn CFG, **thiếu ảnh dùng hình tạm** (canvas), người dùng sẽ gửi ảnh thật.
- Xong khi: thua → hiện mộ + hồn ma, người 1 mình chết = kết thúc; thắng ở lần khác vẫn bình thường.

### Bước 4 — Tổng kết + gacha mở rương (hiệu ứng) + thưởng + vé
- Hàm `chotThuong(ketQua)` (một cửa duy nhất): mỗi người nhận N rương (N = tổng rương cả đội), tung gacha từng rương theo bậc, cộng vào Balo/Tinh Thạch (`TTGBALO.add`, `TTGTIEN.add`).
- Màn mở rương: các rương hiện ra rung lắc → nổ ra item; bản đẹp: vừa rung vừa **văng item** ra (CSS/canvas animation), bấm để mở từng cái hoặc "Mở hết", cuối có bảng tổng. Hiện đúng tên + icon từng món (tái dùng `icTh/info` của Nhiệm vụ).
- Trừ vé lúc "Bắt đầu" (đã có ở bước 1/2).
- Xong khi: hết giờ / qua cổng → tổng kết → mở rương → cộng đồ đúng; test 28 vòng gacha thống kê tỉ lệ khớp CFG.

### Bước 5 — Lập đội + phòng chờ + bắt đầu cùng nhau (online, đợt 1)
- Bảng lập đội 1–5 người thật (KHÔNG bot), chủ đội mời/ghép như Tháp (xem cách `118` mời người), danh sách thành viên + nút "Bắt đầu" (chủ đội) kiểm tra ai đủ vé.
- Tạo phòng `bicanh/{roomId}` (meta + mem), chủ đội sinh `seed`, `t0` theo giờ máy chủ; tất cả vào map cùng lúc, dựng cùng bản đồ từ seed.
- Cập nhật `RTDB_RULES_V9.json` (nhánh `bicanh`) + báo người dùng dán lại.
- Xong khi: 2 tab trình duyệt (2 tài khoản giả lập hoặc stub Firebase) vào cùng một phòng, thấy cùng bản đồ, cùng đồng hồ.

### Bước 6 — Đồng bộ trạng thái chung: quái, rương, cổng, mộ, người
- `mob/chest/gate` qua transaction như mục D; quái người khác đánh ⇒ hiện 2 kiếm + không chạm được; quái chết ⇒ biến mất ở mọi máy; rương nhặt một lần; thấy vị trí/biệt danh người khác (tái dùng cơ chế `mapPres`, nhưng nhánh `bicanh/{roomId}/mem`), mộ/hồn ma hiện cho cả đội, chat đội trong map.
- Cả đội chết hết / xong sớm / hết giờ ⇒ cùng kết thúc (chủ đội hoặc người đầu tiên ghi `meta.state='end'`).
- Xong khi: 2 người cùng dọn map, không đánh trùng 1 quái, tổng kết đúng số rương chung.

### Bước 7 — Rớt mạng, thoát giữa chừng, chống gian lận nhẹ
- Phát hiện mất mạng của thành viên (`onDisconnect` + `ping`): kêu gọi **3 lần × 10 giây** (hiện thông báo cho đội: "X mất kết nối…"); hết 3 lần ⇒ tính chết **không hồn ma**, đá ra, không thưởng, mất vé. Người đó tự về cũng ghi nhận như vậy; người đang đánh bị rớt mạng thì quái thả `free`.
- Ràng buộc: thời gian theo máy chủ, giới hạn tốc độ chiếm quái, kiểm tra chủ trận hợp lệ (chạm quái phải gần quái; nhặt rương phải gần rương).
- Xong khi: giả lập ngắt mạng một thành viên thì chạy đúng chuỗi 30 giây rồi đá ra.

### Bước 8 — Hoàn thiện, cân bằng, mở rộng
- Hiệu ứng/âm thanh (kiểu `123-am-thanh-gan.js`), icon chuẩn, nhãn, hướng dẫn trong bảng, thông báo lỗi khi luật Firebase chưa dán.
- Bảng thông số cân bằng gom về một chỗ để người dùng chỉnh; thêm các bí cảnh khác (mỗi vùng một bí cảnh) bằng cách thêm phần tử vào danh sách + dữ liệu vị trí quái/rương/cổng.
- Cập nhật `game-moi/GHI_CHU.md` (mục Bí Cảnh) + sự kiện nhiệm vụ nếu cần.

### Bước 9 — Kiểm thử cuối
- Checklist: 1 người / 2 người / 5 người; hết giờ; qua cổng sớm; chết hết; rớt mạng; thiếu vé; luật Firebase chưa dán (chạy offline không lỗi); Thám hiểm thường và Tháp **không bị ảnh hưởng**; chạy `gen-tai-truoc.py`; số phiên bản cache/`?v=`.
- Báo người dùng rõ: cái gì đã test thật, cái gì chỉ test giả lập.

## F. BẢNG TIẾN ĐỘ (Claude cập nhật sau mỗi bước)

| Bước | Nội dung | Trạng thái | Commit |
|---|---|---|---|
| 0 | Khảo sát + thiết kế kỹ thuật | ⬜ | (bỏ qua: chưa có THIET_KE_BI_CANH.md; kiến trúc đã ghi trong mục D và chú thích đầu 89/125) |
| 1 | Khung dữ liệu + nút + bảng vào cửa | ✅ | 58ba…/5be761b (v1–v5) |
| 2 | Bản đồ 1 người: quái/rương/boss/cổng/đồng hồ | ✅ | (commit bước 2) — nút «Đơn đấu» chạy được offline; Quay lại giữa chừng = mất vé, không thưởng |
| 3 | Mộ + hồn ma + cả đội chết | ✅ | (commit bước 3) — mộ/hồn ma dùng ảnh người dùng; hiện cho đồng đội qua TTGMAP.bicanhMo/bicanhThanhVien (nối Firebase ở bước 6); chat hồn ma ở bước 6 |
| 4 | Tổng kết + gacha mở rương + thưởng | ✅ | (commit bước 4) — chotThuong(kq) một cửa; gacha CFG.gacha; màn mở rương rung + văng item; rời giữa chừng = không thưởng |
| 5 | Lập đội + phòng chờ online | ✅ | (commit bước 5) — game-moi/126-bi-canh-doi.js (TTGBCDOI); luật bicanh + bicanhMsg trong RTDB_RULES_V9.json (CẦN DÁN LẠI); sau khi vào map mỗi máy chơi độc lập, chỉ chung bản đồ + đồng hồ (đồng bộ là bước 6) |
| 6 | Đồng bộ quái/rương/cổng/mộ/người | ✅ | (commit bước 6) — game-moi/127-bi-canh-mang.js (TTGBCNET): mob/chest/gate bằng transaction, mộ+hồn ma qua mem/{uid}.al/gh/gx/gy, vị trí+chat đội dùng lại 121 với kênh 'bc-<seed>'; luật mob/chest/gate/mem trong RTDB_RULES_V9.json (CẦN DÁN LẠI); chưa dán thì tự chuyển chơi không đồng bộ. Test 2 máy bằng Firebase giả (Playwright), CHƯA thử Firebase thật. Còn lại cho bước 7: rớt mạng 3×10s, chủ đội mất mạng làm mất phòng |
| 7 | Rớt mạng 3×10s + chống gian lận nhẹ | ✅ | (commit bước 7) — 127: mem.dc + onDisconnect, báo 3 lần cách 10s rồi tự loại (125 net.rot → lyDo roi), đồng đội thấy "mất kết nối" rồi loại sau 30s + thả quái; luật V9: mem.dc, mob thả quái người rớt mạng, giới hạn thời gian t0..t0+dur+20s, chiếm quái cách ≥0,8s (CẦN DÁN LẠI). Chưa test với mạng thật. |
| 8 | Hoàn thiện + thêm bí cảnh | ⬜ | |
| 9 | Kiểm thử cuối | ⬜ | |

## G. VIỆC NGƯỜI DÙNG CẦN LÀM (nhắc đúng lúc)

- Vẽ và gửi: **ảnh ngôi mộ** + **ảnh hồn ma** (đường dẫn sẽ để trong `CFG`).
- Gửi thêm kiểu **rương bậc 5** nếu muốn khác 4 rương trong khung Nhiệm vụ.
- Mỗi khi sửa luật Firebase (bước 5 trở đi): **dán lại `RTDB_RULES_V9.json`** lên Firebase Console → Publish.
- Chỉnh thông số TẠM (thời gian, số quái/rương, tỉ lệ gacha, vé/ngày) sau khi xem bản chạy thử.
- Đổi (revoke) mọi token GitHub đã dán trong chat khi xong việc.
