# Prompt vẽ icon MÓN ĂN + buff nấu ăn (16/12/2026)

Icon vật phẩm (món ăn) giống kiểu `assets/vat-pham/thit.png`: pixel-art vẽ tay, viền nâu tối dày, màu dịu. Sau khi vẽ: tách nền hồng, cắt về **128 x 128 PNG nền trong suốt**, lưu vào `assets/vat-pham/<tên file>.png` (3 icon buff cuối lưu `assets/ui/`). Chưa có ảnh thì ô hiện tên món bằng chữ (game tự xử lý).

## Khối phong cách chung (dán ĐẦU mọi prompt)

```
Game item icon for a 2D top-down fantasy survival RPG (food / dish). Hand-painted pixel-art style with thick crisp dark-brown outlines, soft warm colors (not harsh or glaring), a small soft highlight on the top-left, same look as a classic inventory icon (like a raw meat chunk with a bone: simple shapes, clear silhouette). ONE single object centered, filling about 80% of the canvas, slight 3/4 top-down view. No text, no hands, no table, no plate shadow, no frame, no border, no background scenery. Plain flat pink (#FF00FF) background so it can be removed. Readable when shrunk to 48 px: very few tiny details, at most 4 main colors.
```

## 11 món ăn (`assets/vat-pham/`)

| # | File | Món | Nguyên liệu (dự kiến) |
|---|---|---|---|
| 1 | `thit-nuong.png` | Thịt nướng | Thịt + Than |
| 2 | `mut-qua.png` | Mứt quả | Quả mọng x2 + Quả đỏ + Than |
| 3 | `canh-nam.png` | Canh nấm | Thịt + Nấm đỏ x2 + Than |
| 4 | `nam-xao.png` | Nấm xào | Nấm rừng + Nấm lớn + Than |
| 5 | `thit-ham-hoa.png` | Thịt hầm hoa | Thịt + Hoa oải hương + Than |
| 6 | `tra-hoa-sen.png` | Trà hoa sen | Hoa sen + Hoa oải hương + Than |
| 7 | `chao-dam-lay.png` | Cháo đầm lầy | Thịt + Nấm nâu + Cỏ đuôi mèo + Than |
| 8 | `sup-le-gai.png` | Súp lê gai | Quả lê gai x2 + Thịt + Than |
| 9 | `che-qua-tuyet.png` | Chè quả tuyết | Quả tuyết x2 + Than |
| 10 | `tiec-thit.png` | Tiệc thịt | Thịt x3 + Quả + Nấm + Than |
| 11 | `mon-la.png` | Món lạ (???) | Công thức sai |

Mỗi prompt = khối phong cách chung + dòng riêng dưới đây:

**1. Thịt nướng** (`thit-nuong.png`)
```
A big chunk of grilled meat on a bone, golden-brown with dark char grill marks and a little steam.
```

**2. Mứt quả** (`mut-qua.png`)
```
A small round clay jar of thick berry jam, deep red jam visible at the open top, a wooden spoon resting inside, a few red berries beside it.
```

**3. Canh nấm** (`canh-nam.png`)
```
A small wooden bowl of mushroom soup, light brown broth, two red-capped mushroom slices and a piece of meat floating, thin steam.
```

**4. Nấm xào** (`nam-xao.png`)
```
A small flat wooden dish of stir-fried mushrooms, golden-brown slices of tan and white mushrooms with a glossy sheen.
```

**5. Thịt hầm hoa** (`thit-ham-hoa.png`)
```
A small clay stew pot with a lid slightly open, brown meat stew inside, a purple lavender flower laid on top, light steam.
```

**6. Trà hoa sen** (`tra-hoa-sen.png`)
```
A small round tea cup with a pale pink lotus petal and a tiny purple flower floating in light-green tea, a wisp of steam.
```

**7. Cháo đầm lầy** (`chao-dam-lay.png`)
```
A wooden bowl of thick greenish-brown swamp porridge, a brown mushroom cap and a short green reed leaf on top.
```

**8. Súp lê gai** (`sup-le-gai.png`)
```
A sandy-colored stone bowl of orange-pink soup, half a prickly-pear fruit on the rim, a small spiky green pad piece beside it.
```

**9. Chè quả tuyết** (`che-qua-tuyet.png`)
```
A small icy-blue bowl of sweet fruit dessert, pale blue-white snow berries inside, a few frost sparkles on top.
```

**10. Tiệc thịt** (`tiec-thit.png`)
```
A large rich platter-like wooden board piled with roast meat on bones, one berry and one mushroom as garnish, golden steam. The most luxurious-looking dish of the set.
```

**11. Món lạ (???)** (`mon-la.png`)
```
A suspicious small black iron pot with dark purple-green bubbling goo overflowing, a sickly green bubble rising, and a small question mark floating above it.
```

## 3 icon trạng thái nhỏ (`assets/ui/`, hiện cạnh thanh Đói / Khát)

Dán khối phong cách chung, nhưng đổi câu đầu thành: *Tiny status-effect icon for a game HUD*, bỏ chữ "food / dish", vẫn nền hồng, vẽ đơn giản hơn nữa (1 hình, 2-3 màu).

**1. Buff No lâu** (`buff-no-lau.png`)
```
A simple round-bellied belly/stomach shape or loaf of bread with a small clock hint, warm orange tones. Tiny icon, extremely simple.
```

**2. Buff Đỡ khát** (`buff-do-khat.png`)
```
A single blue water droplet with a small clock hint, cool blue tones. Tiny icon, extremely simple.
```

**3. Trúng độc** (`buff-trung-doc.png`)
```
A single green-purple poison droplet with a tiny skull mark, sickly green tones. Tiny icon, extremely simple.
```
