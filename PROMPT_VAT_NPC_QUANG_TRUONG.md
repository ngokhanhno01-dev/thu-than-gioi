# Prompt vẽ VẬT RIÊNG cho NPC quảng trường (13/12/2026)

## Kết quả kiểm tra (đối chiếu `NPCS` trong `game.js` với vật đặt quanh NPC)

| NPC | Ô (x, y) | Vật riêng hiện có | Trạng thái |
|---|---|---|---|
| Trưởng làng | 11.8, 22.6 | bảng tin (`R1.bang`) | CÓ |
| Thương nhân | 26.0, -21.3 | quầy sạp (`R1.quan`) | CÓ |
| Ly Ly | 13.6, 14.2 | giếng (`R2.gieng`) | CÓ |
| Thợ rèn | -15.0, -20.4 | lán rèn + đe (`R2.ren2`) | CÓ |
| Người nuôi thú cưng | 14.0, -19.8 | 3 ổ trứng (`o-trung.png`) | CÓ |
| Thợ khai thác | -24.5, -12.2 | chỉ có xe gỗ / đá đồng dùng chung | CHƯA |
| Thợ may | -24.0, 20.5 | chỉ có giá da / hàng rào dùng chung | CHƯA |
| Đầu bếp | -17.6, 24.8 | chỉ có đống lửa + ghế dùng chung | CHƯA |
| Dược sư | -15.5, 17.8 | chỉ có hàng rào / hũ lẻ | CHƯA |
| Thợ săn | 15.5, 23.5 | không có | CHƯA |
| Thu thập | 18.5, 15.5 | chỉ có vòng đá / hộp lẻ | CHƯA |
| Ngư phủ | 8.8, 13.6 | không có (giếng cách 3,4 ô, không phải đồ nghề cá) | CHƯA |
| Chủ trại thú cưỡi | 21.0, -24.5 | chỉ có biển chỉ đường chung | CHƯA |
| Kho | -10.5, 5.5 | không có | CHƯA |

=> 9 NPC chưa có vật riêng. Vẽ 1 tấm gồm 9 vật (cùng một lần chạy cho đồng bộ phong cách).
Lưu thành `assets/map/quang-truong/vat-npc.png`. Game sẽ tách nền hồng + cắt khung như `vat-2.png`.

## Khối phong cách chung (dán ĐẦU prompt)

```
A sprite sheet of 9 separate prop objects for a 2D top-down fantasy tribal RPG village plaza. Hand-painted pixel-art style, thick crisp dark-brown outlines, soft warm earthy colors (not harsh or glaring), viewed from a slightly elevated 3/4 top-down angle, EXACTLY the same art style, palette, outline weight and level of detail as a prehistoric tribal village set: weathered wood tied with rope, grey stone with moss, straw thatch, bone and horn decorations, small red banners with a white horned-skull emblem.

Layout: 9 props arranged in a 3x3 grid on one canvas, each prop fully separate from the others with a wide empty margin (at least 60 px) so no two props touch or overlap. Each prop sits on its own small ground base (a few stones or packed dirt at its feet), no cast shadow on the background. Every prop roughly 300-420 px wide inside its cell. No characters, no animals, no people, no hands. No text, no letters, no numbers, no labels, no watermark.

Canvas 1536x1024 (3:2). Background: flat solid pure magenta (#FF00FF), no gradient, no texture, no shadow on the background, nothing outside the props. Do not use magenta or pink inside any prop.
```

## 9 vật (dán SAU khối chung, theo thứ tự trái -> phải, trên -> dưới)

```
Row 1, left - MINER: a sturdy wooden mine cart heaped with raw ore chunks (grey rock with copper-orange and blue-green crystal veins), a heavy iron pickaxe leaning against it, a small pile of loose ore rocks at its foot.
Row 1, center - TAILOR: a tall wooden weaving loom frame with a half-woven colorful cloth (muted red, ochre and teal stripes), a basket of thread spools and wool skeins on the ground beside it, a rough wooden clothes-dummy stand wearing a small tunic.
Row 1, right - COOK: a stone cooking pit ring with a large black iron cauldron hanging from a wooden tripod, a wooden ladle in it, a spit rack with a roast joint beside it, a small table with bowls and a chopping block. NO flames and NO smoke drawn (fire is added by the game), only dark ash and charcoal under the cauldron.
Row 2, left - APOTHECARY: a wooden table with a stone mortar and pestle, rows of small glass vials with glowing green, purple and red potions, and a drying rack above it with hanging bundles of herbs, a clay jar and a leafy plant pot at the side.
Row 2, center - HUNTER: a wooden frame stretching a large animal hide (tan fur) with rope, two spears and a bow leaning on it, a hanging trophy skull with horns, a small round straw archery target on a post.
Row 2, right - GATHERER: three large woven wicker baskets overflowing with red berries, green herbs, orange mushrooms and wild flowers, a small wooden crate of roots, a bundle of tied plants leaning on them.
Row 3, left - FISHERMAN: a wooden fish-drying rack with several silver fish hanging on strings, a fishing net draped over a post, a wooden bucket full of fish, a rolled rope and a bamboo fishing rod leaning on the rack.
Row 3, center - MOUNT RANCHER: a wooden hay feeding trough full of straw, a hitching post with a coiled rope, a leather saddle with stirrups laid on a wooden saddle rack, a small hay bale, a tiny red banner with a stylized horse-head emblem.
Row 3, right - STOREKEEPER: a large iron-banded wooden treasure chest (closed, heavy lock), flanked by stacked wooden crates and two barrels, set on a small raised stone plinth, a hanging iron key ring on the chest.
```

## Sau khi có ảnh
Gửi ảnh cho Claude. Claude sẽ: tách nền hồng, đo khung cắt từng vật, thêm vào `R2`/mảng vật, đặt cạnh từng NPC (gợi ý: lệch 1,5-2 ô sang bên, không che mặt NPC), thêm vòng chặn va chạm, rồi đẩy lên nhánh `the-gioi-mo`.
