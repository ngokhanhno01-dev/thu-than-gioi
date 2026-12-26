# Đảo Khởi Nguyên – ghi chú cho Claude làm sau

Đọc file này trước khi thêm nhân vật, quái, đồ vật hay giao diện. Chủ dự án muốn mọi thứ **đồng bộ một kiểu**. Trả lời chủ dự án bằng tiếng Việt.

## LỘ TRÌNH ĐÃ CHỐT (25/12/2026) – đọc trước tiên
Game: **câu cá lớn + sinh tồn + cày cuốc**, giữ phong cách nét mực gothic. Thuyền là phần quan trọng. Làm từng bước, chủ dự án test xong mới sang bước sau.

1. **Đảo tân thủ** (4 đảo quanh đảo chính): farm nguyên liệu (cành, đá, nước hồ…), chế dụng cụ, **cần câu và mồi**; quả dại ăn để hồi no và khát.
2. **Câu cá**: trước hết ở đảo chính và 4 đảo tân thủ.
3. **Sinh tồn**: đứng trên thuyền câu, sóng đập làm **thuyền mất máu** (bước này thay luật “sóng không trừ máu thuyền”); khát; nguyên liệu; nấu ăn từ cá câu được và quả dại; cá vào balo người chơi.
4. **Đi xa**.
5. **Đảo cá nhân**.
6. **Boss và sự kiện**: mưa, sấm, sương mù… ra cá biến thể hoặc boss biến thể.
7. **Online**.

Ý tưởng để dành cho các bước sau (chưa chốt chi tiết): thầy lang thang bán cần và kỹ năng xịn, xuất hiện ngẫu nhiên ở các đảo; hầm ngục / phó bản lấy trang bị; hồ thả cá ở đảo cá nhân để khoe và kiếm vàng khi vắng mặt; đấu giá; giải câu cá khủng toàn server; cập nhật giữ chân bằng cá, cần, mồi, kỹ năng mới. Đấu giá, giải đấu, vàng ngoại tuyến cần máy chủ.

## Cấp đảo và cần câu (chủ dự án chốt 25/12/2026)
- Vòng 1: 4 đảo tân thủ đều **level 5**. Vòng 2: bốn đảo **10, 15, 20, 25**. Vòng 3: **30, 35, 40, 45**, cứ thế tiếp.
- Mỗi đảo có 3 NPC bán cần, bán mồi, thu mua cá, hợp với level đảo.
- Không chặn đường sang đảo cao. **Cần không hiện level, chỉ hiện “Sức mạnh”** = máu cá bị trừ mỗi giây khi kéo.
- **Cần chế luôn nhỉnh hơn cần mua** cùng bậc một chút.
- Cần level 5 câu ở đảo level 10 được nhưng khó; ở đảo 15, 20… thì không câu nổi (luật chung: hơn một bậc thì khó, hơn hai bậc thì không được).
- **Kéo cá là trận đấu, không tính giờ** (chủ dự án chốt 26/12): người chơi **đè nút to** để kéo cá và trừ máu cá; thả tay thì cá không mất máu và lôi dây ra; **thanh lực** vơi hết là đứt dây. Cá to, cá hiếm: máu dày hơn, **“Lực Kéo”** (tên chủ dự án đặt, thay cho “tấn công”) mạnh hơn, giãy lâu hơn. Lực Kéo trừ máu người chơi.
- Số đề xuất (chưa duyệt), người chơi 100 máu, cá thường tấn công 5 mỗi giây ở mọi bậc (cá hiếm, boss có thể khác):

| Bậc | Cần mua | Cần chế | Máu cá |
|---|---|---|---|
| 5 | 10 | 11 | 100 |
| 10 | 18 | 20 | 180 |
| 15 | 32 | 35 | 320 |
| 20 | 58 | 64 | 580 |
| 25 | 105 | 116 | 1050 |
- Có nút **Buông cần**: mất cá, giữ mạng. **Bị cá kéo hết máu thì cá thoát, người chơi không chết**, còn 1 máu, hồi máu như cũ (ở trận pháp). Sau này làm thức ăn hồi máu tự chế.
- **Kỹ năng câu** (**làm sau**, nhiều loại và nhiều hoạt ảnh) giúp lật kèo (mua, hạ boss, đổi từ thầy lang thang). Đề xuất chưa duyệt, mang tối đa 2, có hồi chiêu: Giật mạnh (trừ máu cá = 5 × sức mạnh), Ghì cần (4 giây cá không gây sát thương), Ru cá (cá đứng yên 3 giây, chỉ mình kéo), Liều mạng (8 giây sức mạnh ×1,5 nhưng nhận sát thương ×2). Kỹ năng được giúp thắng kèo sát nút, không được phá luật “hơn hai bậc thì không câu nổi”.

## Tiền và mua bán (chủ dự án duyệt 26/12)
- Tiền: **đồng cổ** (`p.coins`, logic ở `world/trade.js`). Số tiền hiện trong balo và các bảng mua bán. Đang test nên tải lại là mất (thuyền đã mua thì còn, lưu `localStorage`).
- Giá cá = `(2 + 5 × ký) × hệ số bậc` (`price` trong `TIERS`: 1, 2, 4, 10, 30, 100, 300, 1000, 3000). Đảo mới cũng cần người thu mua.
- **Người thu mua** (`buyer` ở Đảo Rừng Chết, `ui/sellShop.js`): sạp “Thu Mua” cạnh sạp mồi; bán từng con hoặc Bán hết.
- Mồi giun 5 con / 5 đồng. Không đủ tiền, không còn mồi, không còn cá → người bán mồi cho không 5 con.
- Thuyền gỗ **300 đồng** (Claude đặt theo lời chủ dự án bảo ra giá, chỉnh được ở `BOATS`); bè tre miễn phí.

- **Cần câu** (chủ dự án chốt 26/12, giảm sức mạnh vì câu quá dễ): Cơ Bản 6 (tự chế, cần chế **duy nhất**), Gỗ Tinh Chế 8, Tre Già 10, Xương Cá 12 (VIP); cần cơ bản đảo level 10 sau này 14 (cần VIP đảo này phải thua cần cùi nhất đảo sau). Thay bảng “Số đề xuất” và luật “cần chế nhỉnh hơn cần mua”. Người chơi mất máu = Lực Kéo × 0,42 mỗi giây.
- **Người bán cần** (`rodman`, `ui/rodShop.js`, hàng ở `ROD_GOODS`): sạp “Bán Cần” cạnh sạp Thu Mua; giá 80 / 150 / 600 đồng (Claude đặt, chờ duyệt). May mắn 3 / 4 / 5 / 8%. Hình ở `paintShopRod` (`render/items.js`); Gỗ Tinh Chế có lá ở cuộn dây.

- **Icon đồng cổ** (`ui/coin.js`, chủ dự án yêu cầu 26/12): mọi chỗ hiện tiền dùng `showMoney(el, text)`, chữ “đồng cổ” tự đổi thành icon. Đừng gán chữ tiền thẳng vào `textContent`.

- **Tiền trên màn hình và thanh EXP** (`ui/status.js`, chủ dự án chốt 26/12): EXP nằm trên thanh ô; đồng cổ và đá quý (`p.gems`) ở trên thanh EXP bên trái; bên phải (`#buffs`) **để dành cho buff / debuff**. Đá quý **chưa chốt**.
- **EXP và cấp** (`world/level.js`, chủ dự án duyệt 26/12): câu được cá mới có EXP = (5 + số ký) × hệ số bậc (`TIERS.exp`) × (cấp đảo ÷ 5); lên cấp cần 20 + 10 × cấp; tối đa **2000**; mỗi cấp **chỉ +5 máu**. **Không khoá cá theo cấp** (câu cá phải tự nhiên). Cá Cổ đại lúc làm phải đặt máu / lực kéo sao cho chỉ máu gần cấp tối đa và cần xịn nhất mới kéo nổi. Cấp chưa lưu khi tải lại trang. Đảo level 10 trở lên cần truyền cấp đảo vào `fishExp`.

- **Mất máu** (`flashRed` trong `render/sprites.js`, chủ dự án yêu cầu 26/12 bỏ nhuộm đỏ đặc): người ửng đỏ xỉn nhẹ 300 ms rồi tan, vẫn thấy mặt và nét mực; dây câu không nhuộm.

## Nút tròn lớn
- Một nút cho ba việc (`world/use.js`): đứng cạnh người → **nói chuyện**, cạnh đồ → **nhặt**, còn lại → **đánh**. Cả hai cùng gần thì lấy cái gần hơn. Không còn nút nói chuyện nổi trên đầu NPC.
- **Không gộp Lên thuyền / Lên bờ / Lái vào nút này** (chủ dự án chốt): đứng trên thuyền nút lớn dành để quăng cần câu (hiện khi cầm cần có mồi hoặc cầm đồ ăn).

## Tiến độ bước 1
- Đã làm (chờ duyệt): **đảo đông “Rừng Chết”** (`world/islands.js`, `buildIsland` trong `render/ground.js`): cách đảo chính khoảng 2800px biển để câu cá, có bến, lái đò, đèn. Các đảo khác cũng phải đặt xa như vậy. Thêm đảo: khai dữ liệu rồi đưa vào `islands` trong `world/hubIsland.js`.
- Đã làm (chờ duyệt): **nhặt cành, đá + balo** (`world/items.js`, `render/items.js`, `ui/bag.js`): lại gần thì nút đánh thành bàn tay, mũi tên chỉ xuống món đồ; thanh 6 ô + balo ở cuối, giữa đáy; balo 200 ô, mở 50, khoá 150 (chưa có cách mở khoá), mỗi ô chồng 99; kéo thả đổi chỗ / dồn chồng (`moveSlot`); balo là mảng 50 ô, đếm đồ bằng `countOf`; chạm món trong balo hiện **khung nổi** (chỉ trong balo) (tên × số lượng, `kind`, thêm `stats` cho cần/mồi/cá); chủ dự án muốn chữ ngắn gọn, không viết đoạn mô tả; đồ mọc lại sau 120 giây.
- Đã làm (chờ duyệt): **quả dại + khát**: bụi quả trên đảo rừng (hái xong còn bụi trơ), đồng hồ giọt nước, khát ~9 phút thì cạn và mất máu như đói (đảo an toàn giữ sàn 25 máu); quả hồi no +8, khát +12.
- **Cầm đồ và ăn** (chủ dự án muốn vậy, không dùng nút Ăn trong khung): chạm ô trên thanh để cầm lên tay (`p.held`), nút lớn thành hình miệng, bấm thì cắn một miếng rồi nhai nhồm nhoàm phồng hai má, 1,7 giây (`updateEating`). Đứng cạnh người / đồ thì nói chuyện / nhặt được ưu tiên. Trên thuyền vẫn ăn được.
- Quả dại + ăn: chủ dự án xác nhận đã xong (25/12).
- Đã làm (chờ duyệt): **chế tạo** (`ui/craft.js`, `RECIPES` trong `world/items.js`): nút búa bên trái thanh ô, đối xứng balo (chủ dự án chốt), chế ở đâu cũng được, không có bàn chế tạo. Công thức: **Cần Câu Cơ Bản** (id `rod`; sau này còn một cần gỗ riêng) = 8 cành khô + 3 đá vụn, Sức mạnh 11, không chồng (`stack: 1`). Cần cầm trên tay vẽ to riêng (`ROD` trong `render/sprites.js`).
- **Mồi** (chủ dự án chốt 25/12): NPC ở các đảo bán. Chế mồi để sau, cho sự kiện / câu boss khủng.
- Đã làm (chờ duyệt): **NPC bán mồi** (`baitman` trong `world/islands.js`, `ui/baitShop.js`, `drawBaitman`): ở Đảo Rừng Chết, mỗi lần mua 5 (giá xem “Tiền và mua bán”). Đảo mới cũng cần người bán mồi. **NPC bán hàng phải có sạp sau lưng kèm biển ghi nghề, và khoảng đất trống quanh chỗ đứng** (chủ dự án chốt; `inMarket`), đảo chật thì được nới rộng đảo.
- **Mồi nào cũng có % may mắn** (chủ dự án chốt, như game Vạn Cân): ghi trong `stats` của mồi và ở bảng bán. Mồi giun +5% (đã duyệt 26/12, xem “Tỉ lệ ra cá”).
- **Luật mồi** (chủ dự án chốt): mồi không lên thanh ô (`fits` trong `world/items.js`); vào balo, chạm mồi → **Trang bị** (`p.bait`), ô có dấu lưỡi câu. Cần thì kéo vào thanh ô, chạm để cầm.
- Đã làm (chờ duyệt): **quăng cần** (`world/fishing.js`, `render/fishing.js`): cầm cần + có mồi + gần nước (bờ, bến, thuyền) → nút lớn thành lưỡi câu móc giun; bấm quăng, bấm lại thu; đi chỗ khác tự thu. **Đang lái thì không cầm cần, không quăng được; bỏ lái mới cầm** (chủ dự án chốt, `atHelm`). Hoạt ảnh quăng (chủ dự án muốn sinh động): ngả ra sau rồi nhào tới (`castSwing`), phao bay, **nước tóe lên khi lưỡi câu chạm mặt nước**. **Chưa có cá cắn, chưa trừ mồi** (bước sau).
- Đã làm lại (chờ duyệt): **hình cần và mồi giun**. Cần cơ bản là cành cây đơn sơ (`paintRod`), ngọn và chỗ nắm khớp `TIP`, `GRIP` trong `sprites.js`. Giun vẽ bằng `paintWorm` (`render/items.js`, thân thuôn, chia đốt), dùng chung cho balo, nút quăng và sạp mồi: đừng vẽ giun bằng nét dày đều nữa.
- Đã làm (chờ duyệt, chủ dự án giao 26/12): **ba đảo tân thủ còn lại** “Đầm Lầy” (tây), “Đá Xám” (nam), “Gốc Cụt” (bắc), tên tạm; mỗi đảo đủ 3 sạp, lái đò, đèn, cành / đá / quả. Khác nhau ở màu đất và tỉ lệ cây đá (`world/islands.js`). Hình riêng từng đảo ở `render/skins.js` (`p.skin`): đước / sậy / đá rêu, trụ đá / đá chồng, thân gãy / gốc cắm rìu. Vũng nước ở đầm lầy **chỉ là hình**, chưa uống được.
- Còn lại: dụng cụ khác (chưa chốt món nào).

## Phong cách
- **Tên gọi: vẽ tay nét mực phong cách gothic** (*hand-drawn gothic ink style*). Hình mới nào (nhân vật, quái, đồ vật, hiệu ứng, giao diện) cũng tự vẽ theo kiểu này, không đợi chủ dự án nhắc: nét mực run tay (`render/ink.js`), gạch bóng đan chéo, màu trầm xỉn như giấy cũ, hơi quái dị. Không dùng hình trơn hay gradient phát sáng mềm.
- Khuôn mặt, kể cả loại dễ thương: **phải có hốc mắt trũng** (`socket`), mảng màu nào (miệng, lưỡi, giọt nước) cũng qua `inked` để có viền mực. Không dùng elip má hồng phẳng hay mắt long lanh kiểu manga (chủ dự án đã bắt lỗi).
- Chủ dự án không rành lập trình và nói “giống Don't Starve” chỉ để tả phong cách này, không có ý chép game đó.
- Vẽ tay bút mực kiểu Don't Starve: u ám, mộc, hơi quái; chibi đầu to, mắt to có quầng, tay chân que khẳng khiu.
- Viền mực `INK` dày mỏng không đều, nhọn hai đầu, có nét phác lệch chồng lên. Không dùng viền đều trơn, gradient bóng bẩy hay emoji làm hình.
- Đổ bóng bằng gạch chéo mảnh ở bên phải.
- Màu trầm, ngả đất: da `#e6e0cf`, tóc `#17110f`, áo nam `#8b7a5b`, váy nữ `#7a5560`, dây đỏ sẫm `#8e3a2f`, đèn `#ffc25a`.
- Nhân vật khởi đầu: đầu trần, chân đất, áo vải thô rách, không trang bị.
- Giao diện: font Patrick Hand, chữ tiếng Việt. Bộ bảng gỗ cũ đã bỏ; đang làm lại từng phần (xem mục Giao diện).

- Chủ dự án muốn **đậm chất Don't Starve** hơn (nét cào chồng, gạch bóng đan chéo, màu xỉn giấy cũ, mặt méo má hóp, mắt trũng, khung gỗ đen). Vẽ nhân vật và hình của riêng mình, không chép của game khác.

## Cách làm
- Không dùng file ảnh: mọi hình vẽ bằng canvas trong `src/render/`. **Ngoại lệ duy nhất: cá** (chủ dự án cho dùng thẳng ảnh, 26/12): `assets/fish/<id>.webp` do chủ dự án tạo bằng GPT, nền trong, đầu quay trái; `render/fish.js` vẽ dài 186 đơn vị. Thay hay thêm cá thì thay file, đo lại `TAIL`, `BELLY` trong `carry.js`. Đừng tự chuyển thứ khác sang ảnh.
- Nhân vật (`wanderer.js`): gốc (0,0) ở chân; hướng `down`, `up`, `side` (quay phải, trái thì lật). Dùng lại `nib`, `sketch`, `shape`, `lock`, `stick`, `leg`, `arm`, `eye`; `rng(seed)` cố định để hình không rung.
- Hoạt ảnh chạy: chân co cao, tay vung rộng, người chúi, nảy bẹp-dãn, đầu và tóc trễ nhịp.
- Ảnh được lưu đệm trong `sprites.js`: thêm biến thể mới thì phải đưa vào khóa đệm.
- Mọi tư thế (kể cả cầm chèo, cầm đồ sau này) dùng lại `arm` của `wanderer.js`, không vẽ kiểu tay khác.
- Nữ và nam chung mặt, khung người (`c.hero`: `'nam'` | `'nu'`).

## Số liệu chủ dự án đã chọn (`src/config.js`)
- `viewHeight: 1150` (nhìn xa để dễ đánh quái), `player.speed: 350`. Đừng phóng to lại nếu không được yêu cầu.
- **Chụm hai ngón để thu phóng** (chủ dự án yêu cầu 26/12): `zoomBy` trong `renderer.js`, giới hạn `CONFIG.zoom` 0,7–1,8 (số tạm, chờ duyệt). Đang đẩy joystick thì ngón thứ hai không chụm.

## Kiến trúc
- `world/`, `entities/`, `systems.js` không dùng DOM; người chơi chỉ nhận "intent".
- HTML + Canvas + ES module thuần, không build. Kiểm tra: `node --test`.

## Kế hoạch bản đồ (đã thống nhất; thứ tự làm theo LỘ TRÌNH ở đầu file)
- Đảo chính an toàn ở giữa; càng xa càng nguy hiểm: vòng 1 đảo nhỏ dễ, vòng 2 đảo trung bình, vòng 3 đảo lớn có trùm.
- Đông: rừng. Tây: bãi đá. Nam: đồng cỏ, bãi biển. Bắc: đầm lầy. Làm trọn một đảo rồi mới sang đảo khác.
- Đi lại bằng thuyền chèo (`entities/boat.js`, `render/boat.js`). Tên chủ thuyền ghi trên bảng tên thuyền (`render/labels.js`).

## Biển và sóng lớn
- Logic sóng ở `world/sea.js` (tính thẳng từ `world.time`, không lưu trạng thái); vẽ ở `render/sea.js`. Hai bên phải dùng chung `world.time`, đừng dùng giờ của trình duyệt, kẻo thuyền lắc lệch sóng.
- Cách bờ < 250 px biển lặng, > 1100 px sóng đủ sức (`WAVE.calm`, `WAVE.rough`). Trung bình 13 giây một con sóng lớn (dao động 7–19 giây).
- Sóng xô thuyền và người bơi, làm người đứng trên sàn trượt (`SURGE` trong `entities/boat.js`). Sóng lớn **trừ máu thuyền** (xem “Máu thuyền”).
- Vật nổi mới (đồ trôi, quái biển) lấy dáng nhấp nhô từ `floatPose`.
- Hiệu năng điện thoại: biển là ô vẽ sẵn lát lặp (một lớp đục + tối đa một lớp phủ). Đừng thêm lớp phủ toàn màn hình hay vẽ từng con sóng nhỏ mỗi khung.

## Máu thuyền (chủ dự án duyệt 26/12)
- Bè tre 100 máu / tốc độ 160; thuyền gỗ 130 / 190 (chỉ xịn hơn bè một chút). Khung cho thuyền sau: bậc 3: 170 / 220, bậc 4: 220 / 250, bậc 5: 285 / 280, trần tốc độ 320 (chậm hơn sóng 330).
- `HULL` trong `entities/boat.js`: mỗi con sóng lớn ngoài khơi (`offshore` từ 0,5) trừ 5, kể cả thuyền trôi không người; 1 cành khô sửa 10 (nút “Sửa thuyền”); hết máu thì chìm, lần gọi sau còn nửa máu. Máu nhớ theo loại thuyền (`p.boatHp`, có lưu), gọi lại không hồi máu.
- Thanh máu thuyền **bình thường ẩn**, trúng sát thương (hoặc vừa sửa) mới hiện 4 giây (chủ dự án yêu cầu 26/12).
- Chủ dự án muốn **sửa thuyền bằng đồng cổ**, giá theo máu mất và giá trị thuyền (thay cành khô): **giá chờ duyệt**, chưa code.
- **Cá giãy trừ máu thuyền** (chủ dự án chốt 26/12 “tính theo dame cá”): đứng trên thuyền câu, mỗi đợt giãy trừ một lần bằng Lực Kéo của con đó (làm tròn), đè hay thả đều trừ.

## Bờ ↔ nước
- Đi bộ xuống biển được: phải đẩy thẳng ra mép khoảng 0,3 giây (`SHORE` trong `entities/shore.js`), men bờ thì không rơi. Bấm chuột ra biển thì nhảy ngay khi tới mép.
- Mặt nước bơi được = `isOpenWater` (ngoài mép bờ, ngoài chân vách `CLIFF` phía nam và ngoài sàn bến). Chạm bờ hay bến là tự leo lên.
- Cú nhảy xuống / leo lên chỉ là hiệu ứng ở `renderer.js`, nhận sự kiện `leap` từ `world.js`.
- Đảo mới phải giữ luật này: không được có đoạn bờ xuống được mà không lên lại được.

## Mắt đỏ trong tối
- `updateStalker` (`systems.js`), số liệu `CONFIG.stalker`, vẽ ở `render/stalker.js` bằng `ink.js`: **chỉ có cặp mắt chớp chớp**, không thân không răng (chủ dự án chọn, thấy rợn và bí ẩn hơn); chuyển động phải mượt, không rung giật. Đứng trong tối 5 giây (sau đó 9–16 giây một đợt) thì mắt đỏ hiện quanh người, 2 giây sau cắn mất 20% máu tối đa; chạy vào sáng là thoát.
- Chủ dự án muốn có cả trên đảo chính an toàn, và có thể chết vì bị cắn.

## Giao diện (đang làm lại từng phần, chủ dự án duyệt xong mới sang phần sau)
- Đã làm: **tạo nhân vật** (`ui/creator.js`, `ui/creatorScene.js`, `ui/creator.css`): dáng người → lật tóc, mặt, màu tóc bằng mũi tên (20 tóc mỗi giới, 30 mặt, 10 màu; nút Bốc đại) → tên. Cả màn là **một cảnh liền** (rừng đêm, đất, bảng ván treo dây); bảng và nút vẽ bằng `ink.js` cho cùng nét với nhân vật. Chủ dự án chê kiểu chia đôi hai mảng và ô phẳng.
- Đã làm lại (đã duyệt): bảng tạo nhân vật có khung gỗ đen (`paintBoard`, bảng lái đò dùng chung), Nam/Nữ là hai thẻ có hình cả người, nút “Cài app” riêng trên màn này.
- **Thông báo toàn màn hình của Chrome**: web không tắt được, chỉ bản cài ra màn hình chính mới không hiện; vì vậy bản đã cài (`installed()`) không được gọi `requestFullscreen`.
- Đã làm: **joystick** (`ui/joystick.js`, `ui/joystick.css`): vòng cành gỗ buộc dây, núm con mắt liếc theo hướng kéo; vẫn là joystick nổi.
- Đã làm: **máu / đói / oxy** (`ui/gauges.js`, `ui/gauges.css`): đồng hồ tròn gỗ, hình tim / dạ dày / phổi vơi dần; số luôn hiện dưới mỗi đồng hồ, dưới 25% thì rung đỏ. Ánh sáng không dùng chữ: con mắt cạnh đồng hồ (ẩn khi sáng, hé khi chạng vạng, mở to khi tối, chớp đỏ khi mất máu).
- Một ngày đêm = **15 phút** (chủ dự án chốt 25/12): ngày 7,5 phút, hoàng hôn 2,5, đêm 5 (`CONFIG.dayNight`).
- Đã làm (đã duyệt): **mini map + ngày đêm** (`ui/minimap.js`, `ui/minimap.css`): bản đồ tròn cả đảo, chấm người chơi, vòng ngoài chia ngày / hoàng hôn / đêm có kim chỉ giờ, mặt trời / trăng ở dưới; chữ dưới bản đồ là tên buổi (`periodAt`: Bình minh, Sáng, Trưa, Chiều, Hoàng hôn, Tối, Đêm khuya, Rạng sáng), không hiện “Ngày 1”.
- Đã làm (đã duyệt): **nút đánh** (`ui/attack.js`, `ui/attack.css`, phím Space): đĩa gỗ hình nắm đấm, giữ để đấm liên tục; nhân vật vung tay, có vệt gió (`sprites.js`). Chưa có quái nên chưa tính sát thương.
- Đã làm (đã duyệt): **nút hành động** (`ui/actions.js`, `ui/actions.css`): đĩa gỗ nhỏ có hình nét mực và mảnh ván ghi chữ, trước xếp vòng quanh nút đánh, nay dời (xem dưới). Đã bỏ nút “Đổi giờ”. Nút phụ 56px (chủ dự án chê 68px to), nút đánh 92px giữ nguyên; **Nói chuyện nổi trên đầu NPC** khi lại gần (NPC mới cũng làm vậy). Không có nút Gọi thuyền trên màn chơi: gọi thuyền là một nút trong bảng lái đò.
- Đã làm (đã duyệt): **bảng lái đò** (`ui/boatShop.js`, `ui/boatShop.css`): bảng ván treo dây dùng lại `paintBoard`, `woodImage` của `creatorScene.js`; mặt ông lái đò cạnh lời nói; mỗi thuyền một tấm gỗ sậm, thanh chỉ số khắc vạch; thuyền đang dùng có nút đỏ; Thuyền lớn là khung đóng dở. Phải vừa màn ngang 640×320 mà không cần cuộn.
- Đã làm (đã duyệt): **khóa ngang** (`ui/lock.css`, `ui/appMode.js`), thay cho màn xoay ngang cũ (chủ dự án bảo bỏ, game chỉ chơi màn ngang). Điện thoại chạm lần đầu là toàn màn hình và khóa ngang; cầm dọc thì che kín và tạm dừng.
- Đã làm (đã duyệt): **màn chết** (`ui/death.js`, `ui/deathScene.js`, `ui/death.css`), chủ dự án muốn rùng rợn, kinh dị ma mị: Tử Thần bí ẩn (mặt chìm trong bóng mũ, chỉ có hai khe mắt hẹp xếch màu đỏ neon kéo vệt sáng máu (chủ dự án chọn, được phép phát sáng ở đây), chớp chậm dưới vành mũ rách; chủ dự án chê mắt tròn có con ngươi là hài, không vẽ đầu lâu vì chủ dự án chê xấu), áo rách tua mực, lưỡi hái lớn, trăng úa sau lưng; bia gỗ khắc tên; nút ghi “Hồi sinh”, tay khẳng khiu bò vào từ rìa, mắt mở dần trong tối; chết đuối thì tông xanh nước, tay trắng, bọt khí.
- **Chỗ để dành (đừng đặt nút vào)**: góc phải dưới 240×240px quanh nút đánh cho chiêu thức (skill); hàng dưới đáy cho thanh ô đồ (item), làm sau. Biến về nằm sát bên trái mini map; Lên thuyền / Lên bờ và Lái xếp tiếp bên trái, chỉ hiện khi dùng được. Nút Toàn màn hình / Cài app nằm dưới đồng hồ máu.
- **Vị trí các phần khác đang đặt tạm**: chỉ sắp xếp lại khi chủ dự án bảo “sắp xếp”.
- Đã làm (đã duyệt): **nhãn trong game** (`render/labels.js`): **chỉ chữ nổi viền mực, không nền, không khung** (chủ dự án chê bảng gỗ bất tiện). Chữ đặt từng con, xê và nghiêng nhẹ như viết tay; tên người chơi bám theo đầu khi chạy, nhảy, nổi trên sóng (`headFollow`, `nameSpot`), không làm tròn toạ độ kẻo giật. Mũi tên chỉ hiện khi lại gần và chỉ đúng thứ sẽ tương tác (NPC, món đồ, thuyền lên được); ở xa không hiện (chủ dự án chốt). Lời nói và tên thuyền tự né tên; sát NPC thì ẩn tên mình.
- **Dáng bơi** (`drawSwimmer`, đã duyệt): bơi sải, thân chìm mờ, tay luân phiên; đứng yên thì đạp nước.
- **Nước quanh thuyền** (`render/wake.js`, đã duyệt): vệt rẽ chữ V sau đuôi, nước hắt ở mũi, chèo khuấy, sóng lớn đập mạn tóe nước. Chỉ là hiệu ứng nhìn, giới hạn số hạt.
- Còn bản trơn (phần "TẠM" trong `style.css`): nút Toàn màn hình / Cài app.
- Mỗi phần làm xong thì có file CSS riêng trong `src/ui/`, xoá luôn CSS tạm của phần đó. Game phải luôn chơi được.

## Nhân vật và tên
- **Tài khoản và lưu tiến trình** (`entities/save.js`, chủ dự án giao 26/12): **tên đăng nhập** (4–20 chữ không dấu / số) tách khỏi **tên nhân vật** để hiển thị (chủ dự án chốt 26/12), bước Tài khoản **đứng đầu**, trước khi tạo nhân vật; tài khoản nằm **trên máy** (localStorage `dkn-accounts`), tự lưu mỗi 2 giây và khi rời trang; có mật khẩu (6–32 ký tự, chỉ lưu muối + băm PBKDF2), chưa có máy chủ. `createAccounts` là khuôn async `register / login / save / remove / has / list`; lên online viết bản gọi máy chủ cùng các hàm này (máy chủ phải tự băm, tự kiểm tên và giữ số liệu). Lưu cấp, EXP, máu, đói, khát, tiền, balo, mồi, thuyền; không lưu vị trí. Thêm chỉ số mới phải thêm vào `snapshot` / `restore`. Các dòng cũ nói “tải lại là mất” không còn đúng.
- Tên **không có dấu cách** (chủ dự án chốt 26/12).

## Tầm nhìn đã chốt (26/12)
- Sinh tồn trên đảo hoang + chinh phục các loại cá; khắc nghiệt. Vòng lặp: farm → chế tạo → xây → câu cá làm kinh tế → nâng base → chiến tranh.
- Cá: bán ngay, chế thuốc, hoặc nuôi trong hồ ở đảo riêng sinh lời mỗi giây. Hồ cần nguyên liệu để xây / nâng cấp, muốn nuôi nhiều phải đi khám phá.
- Sau nữa: giáp, vũ khí, hầm ngục, lính thuê bằng đồng cổ, nhà và phòng thủ, PvP cướp nhà (**cướp cả lúc offline**, giờ PvP báo trước; cần máy chủ).
- Thứ tự gần: máu thuyền (đã làm, chờ test) → đảo riêng → hồ cá.

- Diện mạo là 3 số `look {hair, face, color}` (`entities/look.js`). Kiểu vẽ mới phải đủ ba hướng `down`, `up`, `side`, và nhớ đưa vào khóa đệm trong `sprites.js`.
- Luật tên ở `entities/name.js` (có test). Căn cứ Luật An ninh mạng 2025 (116/2025/QH15, Điều 7) và làm thận trọng theo Nghị định 147/2024/NĐ-CP. Thêm từ cấm thì thêm test tên Việt dễ bị chặn nhầm (Đăng, Đặng, Lon, Các…).
- Khi có server: kiểm tra tên lại ở server, chống trùng, có báo cáo tên xấu. Phát hành chính thức còn cần giấy phép game và xác thực tài khoản người chơi theo Nghị định 147 (hỏi người làm pháp lý).

## Cách làm việc với chủ dự án (đọc khi nhận bàn giao)
- Trả lời bằng **tiếng Việt**, ngắn gọn, dễ hiểu. Chủ dự án test trên điện thoại Android, xoay ngang, hay gửi ảnh chụp màn hình để góp ý.
- Làm **từng việc nhỏ**, xong thì chờ chủ dự án test và duyệt. Ý chưa rõ thì hỏi một câu. Chỉ sắp xếp lại vị trí giao diện khi được bảo “sắp xếp”.
- Sửa hình xong phải **tự chụp bằng Playwright ở cỡ khoảng 780×360 và xem lại** trước khi đẩy. Lỗi hay bị bắt nhất là hình **lệch phong cách**: mảng màu phẳng, elip hồng, hình dán chồng lên mặt, ô phẳng kiểu app.
- `node --test` qua hết mới commit và đẩy; ghi điều mới vào file này. `git pull` trước khi sửa vì có thể phiên khác đã làm tiếp.
- Token GitHub do chủ dự án cấp trong chat: **không ghi vào repo**, không in lại ra câu trả lời.
- Việc đang chờ: chủ dự án test **hình cần và mồi mới, sạp bán mồi, bảng mồi, mũi tên, hoạt ảnh quăng cần, % may mắn**; tiếp theo có thể là cá cắn và kéo cá (bước 2), và ba đảo tân thủ tây / nam / bắc (đầm lầy có hồ nước), rồi tới bước 2 câu cá.
- **Cá (25/12/2026):** làm cá trước ba đảo còn lại. **8 loài đã duyệt** (tên, hình). Đảo chính và 4 đảo tân thủ **dùng chung** bảng cá (chủ dự án chốt). Dữ liệu ở `world/fish.js` (`hp`, `pull` = Lực Kéo; số tạm, chờ duyệt), hình ở `assets/fish/` (vẽ qua `render/fish.js`), cá là món `fish_<id>` trong `ITEMS`. Đã câu được (kéo cá xong thì vào balo); tỉ lệ ra cá xem mục “Tỉ lệ ra cá”.
- **Cỡ cá = SỐ KÝ** (chủ dự án chốt 26/12: bỏ hẳn cm, cá to hay nhỏ do ký quyết định; đừng thêm lại chiều dài): khoảng `kg` mỗi loài ở `world/fish.js` (tầm tân thủ; ký nặng nhất đã duyệt 26/12: Trích 0,3, Kìm 1, Chuồn 1, Đèn Lồng 1,5, Nóc 2, Ngát 4, Mú 6, Đuối 10). Lúc câu gọi `rollSize` rồi `addItem(bag, 'fish_<id>', size)`; mỗi con một ô (`stack: 1`), khung balo hiện Nặng. Ký ảnh hưởng máu, Lực Kéo, độ giãy (`fightStats`), bóng cá / rung (`sizeTier`: **trên 2 kg** là cá khủng, từ 0,3 kg là vừa) và hình lúc mang (`carry.js`, `dragLength`: **theo đời thực**, 10 kg dài bằng nửa người, lớn theo căn bậc ba của ký; chủ dự án chốt 26/12 **hình tối đa 5 lần người**, số ký thì không giới hạn).
- Đã làm (chờ duyệt): **cá cắn + giật cần** (chủ dự án đồng ý: người chơi tự bấm giật đúng lúc). Logic ở `world/fishing.js` (`BITE`, `updateFishing`, `strike`): chờ 3–10 giây → rỉa 1–3 nhịp → cắn thật (**trừ 1 mồi lúc này**, giật trúng hay hụt đều mất) → có 1 giây để giật. Bấm lúc chờ = thu dây; lúc rỉa = “giật sớm”, cá chạy, còn mồi. Vẽ ở `render/fishing.js` (bóng cá, phao giật / chìm, dấu than, `drawTension` viền cào mực), cần oằn và run (`rodBend` trong `sprites.js`, `paintRod`), nút lớn đổi hình `strike`. Giật trúng thì vào trận kéo (dòng “kéo cá” bên dưới). Hồi hộp (chờ duyệt): bóng cá 3 cỡ (`sizeTier`: >2 kg là khổng lồ), cá định sẵn lúc quăng; cá khổng lồ có pha `circle` 4,5 giây vờn quanh mồi, phao dìm sâu, gợn to. Rung điện thoại ở `ui/rumble.js`; cá khổng lồ có viền tối đập như tim (`drawDread`). Đang câu thì nút lớn không nhặt đồ (`world.js`); dấu than đè người câu thì dạt sang bên (`alarmSpot`). Loài chọn lúc quăng theo tỉ lệ bên dưới.
- **Tỉ lệ ra cá** (chủ dự án duyệt 26/12, `fishOdds` trong `world/fish.js`): 9 bậc trong `TIERS`; tỉ lệ tính **cho cả bậc**, loài cùng bậc chia đều: Khá hiếm 20%, Hiếm 8%, Siêu hiếm 3%, Sử thi 1%, Huyền thoại 0,3%, Truyền thuyết 0,1%, Bí ẩn 0,03%, Cổ đại 0,01%, Thường lấy phần còn lại (bậc đảo không có cũng dồn về đây). Đảo mới có bảng cá riêng thì truyền `list` vào `rollFish`; cá mới chỉ cần ghi đúng tên bậc, `hp` / `pull` đặt theo cấp đảo. Hiện mỗi loài thường 18%, khá hiếm 10%, hiếm 4%. **May mắn của cần + của mồi cộng lại** (`luck` trong `ITEMS`: Cần Cơ Bản +3%, Mồi giun +5%), nhân vào loài khá hiếm và hiếm; cá thường bớt đi. Không tác động số ký. Cần / mồi mới phải có `luck` và dòng “May mắn” trong `stats`.

- **Rung khi cá cắn (25/12, đã rõ)**: không rung là do điện thoại của chủ dự án bị hư, không phải lỗi game. Cá cỡ nào rỉa / cắn cũng đã gọi rung (`ui/rumble.js`). Đã gỡ nút tạm “Thử rung”. Chưa thử rung thật trên máy nào khác.
- Đã làm (chờ duyệt): **báo cá cắn không cần rung** (máy chủ dự án hư rung): lúc cắn thật (mọi cỡ, rỉa thì không) kêu **“tõm”** tổng hợp bằng Web Audio, không dùng file (`ui/biteSound.js`, tiếng đầu tiên của game, mở khoá ở lần chạm) và **màn hình giật** (`biteShake` trong `render/fishing.js`, chỉ giật camera, giao diện đứng yên). Rung vẫn giữ nguyên.
- Đã làm (chờ duyệt): **kéo cá** (`fight`, `cutLine`, số trong `FIGHT` ở `world/fishing.js`; `fightStats` ở `world/fish.js`): đè nút lớn (hoặc Space) = kéo; cá lặng → báo trước 0,5 giây → giãy, đè lúc giãy thì thanh lực tụt rất nhanh (chủ dự án đồng ý thêm cá giãy). Phao ra xa theo thanh lực vơi. Đang kéo thì đứng yên; nút **Buông cần** thế chỗ Biến về. Thanh máu cá (**không hiện tên cá** để giữ bí ẩn, chủ dự án chốt 26/12; **số còn lại / tối đa** đè giữa thanh, `drawCount`), thanh lực (chữ “Thanh lực” đè giữa thanh) và lời nhắc giữa mép trên (`drawFightBars`). Được cá thì pha `landed`, vào balo kèm `kg`; balo đầy thì mất cá; cất cần hay rơi xuống nước cũng mất cá. Số trận là số tạm, chờ duyệt (test giữ: có Cần Xương Cá thì con nào cũng câu được với 100 máu, Cần Cơ Bản không nổi Đuối to, đè mãi thì con to đứt dây). Kỹ năng câu chưa làm. **Ý thao tác khi câu là của chủ dự án, không chép game khác.**

- Đã làm (chờ duyệt): **số sát thương nổi** (chủ dự án yêu cầu 26/12): đang đè kéo thì cứ 0,5 giây nảy một số `-N` ở chỗ cá (`hits` trong `fight`, vẽ bằng `drawDamage` ở `render/labels.js`).
- Đã làm (chờ duyệt), **mang cá** (chủ dự án chốt 26/12 “ghép 2 kiểu”, `render/carry.js`): chọn cá trên thanh ô thì cá **dưới 50 kg** (`DRAG_KG`, chủ dự án chốt 26/12) một tay xách đuôi giơ lên trước, hơi lệch bên cho khỏi che mặt; **từ 50 kg** cột dây vào đuôi, kéo lê dưới đất sau / bên trái người. Cỡ hình tăng theo ký, tối đa 5 lần người. Tên giữ nguyên trên đầu. Thêm loài cá thì thêm chỗ buộc đuôi vào `TAIL` (có test). Đang bơi hay chèo thì không hiện. Các dáng đã bị chê, **đừng làm lại**: giơ hai tay đội cá (chữ V hay cong), ôm trước bụng, vác vai. Cá khổng lồ kéo lê còn vẽ đè lên cây, đá (chưa xử lý). Chủ dự án đã khen phần kéo cá “ổn” (26/12).
