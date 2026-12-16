# Prompt vẽ ICON GIÁP: Mũ, Giáp, Quần (16/12/2026)

**Người dùng chốt 16/12/2026:** Áo choàng GIỮ NGUYÊN, dùng hình thật làm icon. Cần vẽ icon riêng cho **Mũ, Giáp, Quần**, mỗi loại 13 bộ (11 bậc + 2 event) = **39 icon**. Lý do: icon hiện cắt từ ảnh mặc trên nhân vật (`anhMac` trong `trangbi.js`), nhìn xấu, nhất là Quần chỉ là 2 chân cắt ra.

## Cách làm
- Mỗi bộ vẽ MỘT tấm: 3 món nằm ngang (Mũ | Giáp | Quần), nền hồng phẳng. 13 tấm, mỗi tấm 1 prompt (khối phong cách chung + dòng riêng của bộ).
- Gửi kèm ảnh tham chiếu: ảnh mặc trên người của chính bộ đó (hoặc tấm tổng hợp) để màu / chất liệu khớp với nhân vật.
- **Làm thử bộ 1 (Lá) trước**, duyệt style rồi mới vẽ 12 bộ còn lại.
- Sau khi vẽ: tách nền hồng, cắt 3 món, mỗi icon 256 x 256 PNG nền trong, lưu `assets/giap-icon/<mu|giap|quan>-<id bộ>.png` (vd `mu-la.png`). Cắt bằng script `tools/` kiểu `cc_cat_anh.py` (chưa viết, viết khi có ảnh). Game chưa đọc thư mục này: có ảnh mới nối vào `anhCua` (`trangbi.js`); thiếu file thì vẫn dùng ảnh cắt cũ.

## Bảng bộ (id = tên file, theo `BO_BAC` + 2 event trong `trangbi.js`)
| # | id | Bậc / event | Nhìn từ ảnh mặc trên người |
|---|---|---|---|
| 1 | `la` | Bậc 1 (Gỗ) | vòng lá xanh, áo đan lá xanh, quần xanh lá |
| 2 | `da` | Bậc 2 (Đá) | mũ da nâu có đinh tán, áo da nâu thắt lưng vàng, quần da nâu |
| 3 | `xuong` | Bậc 3 (Xương) | mũ sọ thú có sừng trắng ngà, áo xương sườn, quần da be |
| 4 | `dong` | Bậc 4 (Đồng) | mũ đồng nâu cam, áo giáp ngực đồng, quần đồng |
| 5 | `bac` | Bậc 5 (Bạc) | mũ trụ bạc, áo giáp bạc đai lưng, quần xám xanh |
| 6 | `vang` | Bậc 6 (Vàng) | mũ vàng có cánh + ngọc xanh, giáp vàng, quần vàng viền xanh |
| 7 | `kimcuong` | Bậc 7 | vương miện pha lê xanh băng, giáp xanh kim cương, quần xanh |
| 8 | `ngoc` | Bậc 8 (Lục bảo) | mũ ngọc lục bảo viền vàng, giáp xanh lục viền vàng, quần xanh lục |
| 9 | `hacdiem` | Bậc 9 | mũ gai đá đen tím, giáp đá đen vân tím, quần tím đen |
| 10 | `dungnham` | Bậc 10 | mũ sừng đá dung nham nứt lửa, giáp vân nham thạch cam, quần nâu cam |
| 11 | `void` | Bậc 11 (Hư không) | vòng gai pha lê tím, giáp đen vân sét tím, quần tím đen |
| 12 | `lansu` | EVENT Tết | mũ múa lân đỏ trắng mắt to, áo đỏ chuỗi chuông vàng, quần đỏ vàng |
| 13 | `tuanloc` | EVENT Giáng sinh | mũ sừng tuần lộc viền lông trắng, áo đỏ Noel nơ + chuông vàng, quần nâu đỏ trắng |

(Muốn khớp màu chính xác thì xem `assets/trang-bi/<mu|ao|quan>-<id>.webp`, khung thứ 15 của dải 15 khung là dáng đứng.)

## Khối phong cách chung (dán ĐẦU mọi prompt)
```
Game inventory item icons for a 2D fantasy RPG, same art style as the attached reference: hand-painted pixel-art look with thick crisp dark outline, chunky readable shapes, soft warm colors (not harsh), designed to stay readable at 64 px.

Draw THREE separate armor pieces of one matching set, laid out in one row with clear gaps between them, each as an isolated item icon (NOT worn by a character, no body, no mannequin, no hands):
1) HELMET / HAT, front view.
2) CHEST ARMOR / BODY ARMOR (torso piece with short sleeves or shoulder pads), front view, laid flat.
3) PANTS / LEG ARMOR as a pair of trousers, front view, laid flat, both legs visible and clearly shaped like pants (waistband, two legs).
All three pieces share the same material, palette and ornament so they read as one set; each fills about 85% of the height of its own square cell, centered. Soft small drop shadow under each piece is allowed, nothing else.

Canvas: 3:1 landscape, 3072x1024, three equal square cells 1024x1024. Background: flat solid pure magenta (#FF00FF), no gradient, no floor, nothing outside the items. No text, no letters, no numbers, no watermark, no frame.
```

## Dòng riêng từng bộ (dán SAU khối chung)
1. `Set: LEAF. A wreath-like leaf hat, a woven green leaf tunic, green leaf-wrap trousers. Fresh greens with a few brown vine ties.`
2. `Set: LEATHER. A brown leather cap with rivets, a brown leather jerkin with a gold buckle belt, brown leather trousers. Warm browns with gold accents.`
3. `Set: BONE. A beast-skull helmet with curved ivory horns, a chest piece made of ribcage bones over leather, beige leather trousers with bone details. Ivory and dull brown.`
4. `Set: COPPER. A copper-brown helmet with a small round rivet, a copper breastplate with shoulder plates, copper-plated trousers. Orange-brown metal.`
5. `Set: SILVER. A silver knight helmet with visor, a silver plate cuirass with shoulder plates and belt, silver-grey blue trousers.`
6. `Set: GOLD. A golden winged helmet with a blue gem, a golden cuirass with blue cloth sleeves, golden trousers with blue trim.`
7. `Set: DIAMOND. A crown-like helmet of light blue ice crystals, a cyan-blue diamond cuirass with crystal facets, blue trousers. Icy blues, white highlights.`
8. `Set: EMERALD. A green emerald crown helmet with gold trim, a green emerald cuirass with gold edges, green trousers with gold trim.`
9. `Set: OBSIDIAN. A spiked black-stone helmet with purple glow, a dark obsidian cuirass with purple veins, dark purple-black trousers.`
10. `Set: MAGMA. A horned helmet of cracked volcanic rock with glowing orange lava fire, a dark rock cuirass with glowing lava cracks, brown-orange trousers.`
11. `Set: VOID. A ring of floating purple crystal thorns as a helmet, a black cuirass with glowing purple lightning veins, dark purple trousers.`
12. `Set: LUNAR NEW YEAR LION DANCE (event). A red and white lion-dance head hat with big eyes and gold ornaments, a red jacket with gold coin chain and bells, red trousers with gold trim.`
13. `Set: CHRISTMAS REINDEER (event). A reindeer-antler hat with white fur trim and holly, a red Christmas jacket with a red bow, gold bell and gold belt, brown-red trousers with white fur cuffs.`

## Việc sau khi có ảnh
Viết `tools/giap_cat_icon.py` (tách hồng + cắt 3 ô + chuẩn 256x256), thêm đường dẫn icon vào `anhCua` (`trangbi.js`) cho mũ / giáp / quần (choàng giữ `anhMac`), cập nhật ghi chú ở `GHI-CHU-DA-LAM.md`.
