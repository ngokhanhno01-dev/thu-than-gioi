# Prompt vẽ khung TRANG BỊ (14/12/2026)

Vẽ RỜI từng bộ phận để code tự ráp (đổi chỗ / đổi cỡ dễ). Khớp phong cách khung Balo (`assets/ui/balo-khung.png`): đá nứt, xương, dây thừng vàng, sừng, ngọc cam, nền nâu tối.

## TRẠNG THÁI (14/12/2026): CẢ 4 ẢNH ĐÃ VẼ + ĐÃ CẮT, vào `assets/ui/`; BỐ CỤC ĐÃ RÁP trong `trangbi.js` (xem `BAN_GIAO_TOM_TAT.md` mục 13)
- `trang-bi-khung.png` (1375x837): khung trống, tên khung ở trên, nút X góc phải, cột gỗ chia ở ~64% từ trái (trái = nhân vật + ô, phải = chỉ số).
- `trang-bi-o-thuong.png`, `trang-bi-o-chon.png`, `trang-bi-o-cu.png` (256x256): ô thường (đá), ô đang chọn (viền cam sáng), ô dụng cụ (gỗ + dây).
- `trang-bi-bong-<mu|choang|giap|quan|tay|vukhi|khien|riu|cup|liem>.png` (128x128): hình mờ gợi ý ô trống.
- `trang-bi-be.png` (1373x593): bệ đá. GPT vẽ thêm lửa và tia sáng bay lên dù prompt dặn không có; đã lọc bỏ, chỉ giữ thân bệ. Vòng ma pháp phát sáng trên mặt bệ vẫn còn (đẹp, giữ).

## Bố cục dự kiến (code ráp)
```
+--------------------------------------------------+
|                 [ TRANG BỊ ]                  [X]|
|  [Mũ]                   |  Tên + cấp món đồ      |
|  [Giáp]   ( nhân vật )  |  Chỉ số                |
|  [Quần]   (   trên bệ ) |  ...                   |
|           [Choàng]      |  [ Tháo ]  [ Mặc ]     |
|           [Vũ khí]      |                        |
|           [Khiên]       |                        |
|     [Rìu] [Cúp] [Liềm]  |                        |
+--------------------------------------------------+
```
Nút Tháo / Mặc dùng lại `balo-nut.png` + `balo-nut-nhan.png`, nút X nằm sẵn trong khung. Chữ + số + icon đồ do code vẽ lên, nên ảnh phải TRỐNG.

## Việc cần vẽ: 4 ảnh (mỗi ảnh 1 lần chạy riêng)
| # | Ảnh | File lưu (`assets/ui/`) |
|---|---|---|
| 1 | Khung chính trống | `trang-bi-khung.png` |
| 2 | 3 kiểu ô (thường / đang chọn / dụng cụ) | `trang-bi-o.png` (cắt thành 3) |
| 3 | 10 hình mờ gợi ý cho ô trống | `trang-bi-bong.png` (cắt thành 10) |
| 4 | Bệ đá đặt nhân vật | `trang-bi-be.png` |

Sau khi vẽ: tách nền hồng (như ảnh Balo), gửi lại, mình cắt bằng tool như `tools/cat_balo.py`.

## Khối phong cách chung (dán ĐẦU mọi prompt)
```
Game UI parts for a 2D top-down fantasy survival RPG. Hand-painted pixel-art style with thick crisp dark-brown outlines (#2A1A10), soft warm colors (not harsh or glaring). Material language: chunky cracked tan stone, orange-brown wood planks, twisted golden rope lashings, small ivory bones, curved ivory horns, and faceted orange-gold gems (#E8902A with #FFD27A highlights). Interior panels are very dark warm brown (#2B1D16 to #3A2A20), flat and matte. Match the look of a stone-and-bone inventory window.
Background: flat solid pure magenta (#FF00FF), no gradient, no shadow on the background, nothing outside the object. Do not use magenta or pink anywhere inside the object.
No text, no letters, no numbers, no icons, no items, no characters, no watermark.
```

## 1. Khung chính trống (`trang-bi-khung.png`)
Canvas ngang, tỉ lệ 5:3 (vd 1500x900).
```
Subject: ONE empty window frame, landscape 5:3. Outer border of cracked stone blocks with ivory bones and rope wrapped around the corners. Top center: an empty horizontal title plaque (stone rim, blank dark interior) flanked by two small ivory horns and two orange gems. Top-right corner: a round stone button with an orange-gold "X" close mark. Inside the border: one large flat dark-brown panel, split vertically at about 60% from the left by a thin wooden post wrapped with rope and three orange gems. The left area (wider) is dark brown, the right area (narrower) is a slightly lighter dark brown. The inside must be completely EMPTY and flat: absolutely no slots, boxes, grids, sockets, bars, buttons, pedestals or decorations inside the two panels, so UI can be placed on top.
```

## 2. Ba kiểu ô (`trang-bi-o.png`)
Canvas 1536x1024, 3 ô trên 1 hàng, cách đều, mỗi ô khoảng 380x380.
```
Layout: three separate square item-slot frames in one row, evenly spaced with large gaps, all exactly the same size, centered vertically.
Slot 1 (normal): rounded-square frame with a cracked tan stone rim and thin dark outline, very dark brown flat empty interior.
Slot 2 (selected): identical shape and size, but the stone rim glows warm orange-gold (#FFB84A) with a soft inner glow along the inside edge and small bright studs at the four corners; interior still empty and dark.
Slot 3 (tool slot): identical size and shape, but the rim is made of orange-brown wooden planks tied at the four corners with golden rope instead of stone; interior empty and dark.
All three interiors must be perfectly plain and empty, no icon inside.
```

## 3. Mười hình mờ gợi ý ô trống (`trang-bi-bong.png`)
Canvas ngang 2:1 (2048x1024), lưới 5 x 2.
```
Layout: a 5 x 2 grid of 10 separate small engraved silhouettes on a wide 2:1 canvas (2048x1024), evenly spaced, each centered in its cell, same visual weight, each filling about 70% of its cell.
IMPORTANT style override for this sheet (ignore the orange-gold gem look): every silhouette is a faint "empty slot hint": a single flat color carved shape in muted warm grey-brown (#7A6552) with a darker brown outline (#2E2218), low contrast, no orange, no highlights, no gradients, chunky simple shapes, readable at 32 px. Do not draw any frame or slot around them.
Row 1 (armor): (1) a round-top adventurer helmet with a small crest, (2) a hanging cloak with a clasp at the neck seen from the front, (3) a chest armor breastplate with two shoulder pads, (4) a pair of trousers with knee guards, (5) a single armored glove.
Row 2 (weapons and tools): (6) a straight sword pointing up, (7) a round shield with a center boss, (8) a woodcutter's axe with a vertical handle, (9) a miner's pickaxe, (10) a curved harvesting sickle.
```

## 4. Bệ đá đặt nhân vật (`trang-bi-be.png`)
Canvas vuông 1024x1024.
```
Subject: ONE empty circular stone display pedestal (dais) for showing a character, seen from a slight top-down three-quarter angle, a wide ellipse about 900 px wide and 450 px tall, centered. Two stacked tiers of cracked tan stone with a shallow dark recessed top surface, a ring of small orange-gold gems or rune inlays set along the front rim, a few small ivory bones and a rope band around the lower tier. Nothing standing on it, nothing above it.
```

## Ghi chú
- 3 dụng cụ: Rìu (chặt cây), Cúp (cuốc chim, đào đá), Liềm (gặt). Ô dụng cụ dùng kiểu ô số 3 (khung gỗ) để phân biệt với ô đồ mặc.
- Thiết kế rớt đồ có 5 mảnh giáp: áo, quần, mũ, choàng, TAY (găng). Hình thứ 5 hàng 1 là găng tay; bỏ qua nếu không có ô găng.
- Ngoài ra phẩm màu (hiếm / thường) sẽ do code tô viền, không cần vẽ thêm ô.
