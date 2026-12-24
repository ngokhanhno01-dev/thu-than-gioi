# Đảo Khởi Nguyên – ghi chú cho Claude làm sau

Đọc file này trước khi thêm nhân vật, quái, đồ vật hay giao diện. Chủ dự án muốn mọi thứ **đồng bộ một kiểu**. Trả lời chủ dự án bằng tiếng Việt.

## Phong cách
- Vẽ tay bút mực kiểu Don't Starve: u ám, mộc, hơi quái; chibi đầu to, mắt to có quầng, tay chân que khẳng khiu.
- Viền mực `INK` dày mỏng không đều, nhọn hai đầu, có nét phác lệch chồng lên. Không dùng viền đều trơn, gradient bóng bẩy hay emoji làm hình.
- Đổ bóng bằng gạch chéo mảnh ở bên phải.
- Màu trầm, ngả đất: da `#e6e0cf`, tóc `#17110f`, áo nam `#8b7a5b`, váy nữ `#7a5560`, dây đỏ sẫm `#8e3a2f`, đèn `#ffc25a`.
- Nhân vật khởi đầu: đầu trần, chân đất, áo vải thô rách, không trang bị.
- Giao diện: bảng gỗ + giấy da viền mực (class `.panel`), font Patrick Hand, chữ tiếng Việt.

## Cách làm
- Không dùng file ảnh: mọi hình vẽ bằng canvas trong `src/render/`.
- Nhân vật (`wanderer.js`): gốc (0,0) ở chân; hướng `down`, `up`, `side` (quay phải, trái thì lật). Dùng lại `nib`, `sketch`, `shape`, `lock`, `stick`, `leg`, `arm`, `eye`; `rng(seed)` cố định để hình không rung.
- Hoạt ảnh chạy: chân co cao, tay vung rộng, người chúi, nảy bẹp-dãn, đầu và tóc trễ nhịp.
- Ảnh được lưu đệm trong `sprites.js`: thêm biến thể mới thì phải đưa vào khóa đệm.
- Mọi tư thế (kể cả cầm chèo, cầm đồ sau này) dùng lại `arm` của `wanderer.js`, không vẽ kiểu tay khác.
- Nữ và nam chung mặt, khung người (`c.hero`: `'nam'` | `'nu'`).

## Số liệu chủ dự án đã chọn (`src/config.js`)
- `viewHeight: 1150` (nhìn xa để dễ đánh quái), `player.speed: 350`. Đừng phóng to lại nếu không được yêu cầu.

## Kiến trúc
- `world/`, `entities/`, `systems.js` không dùng DOM; người chơi chỉ nhận "intent".
- HTML + Canvas + ES module thuần, không build. Kiểm tra: `node --test`.

## Kế hoạch bản đồ (đã thống nhất)
- Đảo chính an toàn ở giữa; càng xa càng nguy hiểm: vòng 1 đảo nhỏ dễ, vòng 2 đảo trung bình, vòng 3 đảo lớn có trùm.
- Đông: rừng. Tây: bãi đá. Nam: đồng cỏ, bãi biển. Bắc: đầm lầy. Làm trọn một đảo rồi mới sang đảo khác.
- Đi lại bằng thuyền chèo (`entities/boat.js`, `render/boat.js`). Tên người chơi trên thuyền: làm sau.

## Biển và sóng lớn
- Logic sóng ở `world/sea.js` (tính thẳng từ `world.time`, không lưu trạng thái); vẽ ở `render/sea.js`. Hai bên phải dùng chung `world.time`, đừng dùng giờ của trình duyệt, kẻo thuyền lắc lệch sóng.
- Cách bờ < 250 px biển lặng, > 1100 px sóng đủ sức (`WAVE.calm`, `WAVE.rough`). Trung bình 13 giây một con sóng lớn (dao động 7–19 giây).
- Sóng xô thuyền và người bơi, làm người đứng trên sàn trượt (`SURGE` trong `entities/boat.js`). Sóng **không trừ máu thuyền**.
- Vật nổi mới (đồ trôi, quái biển) lấy dáng nhấp nhô từ `floatPose`.
- Hiệu năng điện thoại: biển là ô vẽ sẵn lát lặp (một lớp đục + tối đa một lớp phủ). Đừng thêm lớp phủ toàn màn hình hay vẽ từng con sóng nhỏ mỗi khung.

## Bờ ↔ nước
- Đi bộ xuống biển được: phải đẩy thẳng ra mép khoảng 0,3 giây (`SHORE` trong `entities/shore.js`), men bờ thì không rơi. Bấm chuột ra biển thì nhảy ngay khi tới mép.
- Mặt nước bơi được = `isOpenWater` (ngoài mép bờ, ngoài chân vách `CLIFF` phía nam và ngoài sàn bến). Chạm bờ hay bến là tự leo lên.
- Cú nhảy xuống / leo lên chỉ là hiệu ứng ở `renderer.js`, nhận sự kiện `leap` từ `world.js`.
- Đảo mới phải giữ luật này: không được có đoạn bờ xuống được mà không lên lại được.
