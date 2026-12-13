# Prompt vẽ 8 icon nút CHỨC NĂNG (13/12/2026)

8 icon nằm trong 8 ô vuông dưới thanh Máu / KN (HUD thanh dưới). Thứ tự từ trái sang phải:

| # | Chức năng | File lưu (`assets/ui/`) | Gợi ý phím |
|---|---|---|---|
| 1 | Nhân vật | `menu-nhan-vat.png` | C |
| 2 | Balo | `menu-balo.png` | I |
| 3 | Trang bị | `menu-trang-bi.png` | E |
| 4 | Thú cưng | `menu-thu-cung.png` | P |
| 5 | Thú cưỡi | `menu-thu-cuoi.png` | M |
| 6 | Hộp thư | `menu-hop-thu.png` | N |
| 7 | Cài đặt | `menu-cai-dat.png` | O |
| 8 | Tài khoản | `menu-tai-khoan.png` | không phím |

Sau khi vẽ: cắt về **128 x 128 PNG nền trong suốt** (tách nền hồng như icon Biến Về), lưu đúng tên ở bảng. Chưa có ảnh thì ô hiện chữ viết tắt (game sẽ tự nạp khi có ảnh, giống `nut-icon-ve.png`).

## Khác với icon nút Đánh / Lăn / Đỡ / Về
- Ô trong thanh dưới ĐÃ CÓ khung đá-gỗ-dây, nên icon KHÔNG vẽ huy hiệu tròn hay khung riêng (tránh khung chồng khung). Chỉ vẽ BIỂU TƯỢNG khảm cam-vàng, đặt thẳng vào ô.
- Ô hiển thị rất nhỏ (khoảng 28-34 px trên màn hình) nên: viền tối dày, 1 vật thể chính ở giữa, ít chi tiết, đọc được ngay từ xa, tối đa 3 màu chính.

## Khối phong cách chung (dán ĐẦU mọi prompt)

```
Game UI menu icon for a 2D top-down fantasy RPG. Hand-painted pixel-art style with thick crisp dark-brown outlines, soft warm colors (not harsh or glaring), designed to stay readable when shrunk to 32 px.

Style: a single bold emblem carved as an inlay, the same look as a rune badge: orange-gold inlay body (#E8902A) with light highlights (#FFD27A) and dark brown outline (#4A3A2C), a subtle inner glow. No stone medallion, no round badge, no frame, no border: ONLY the emblem itself, centered, symmetrical where possible, filling about 85% of the canvas. Very simple shapes, large clear silhouette, minimal tiny details.

Square 1:1, 1024x1024. Background: flat solid pure magenta (#FF00FF), no gradient, no shadow on the background, nothing outside the emblem. No text, no letters, no numbers, no extra UI frame, no watermark.
```

## 8 đoạn chủ đề (dán SAU khối chung, mỗi icon 1 lần chạy riêng)

**1. Nhân vật**
```
Subject: the head-and-shoulders silhouette of a hooded adventurer facing forward, hood up, a small five-point star floating above the head (meaning "character / level"). Clear bust shape, no face details except two tiny dark eye marks.
```

**2. Balo**
```
Subject: a sturdy leather adventurer backpack seen from the front, rounded flap with two buckled straps, a small side pocket, a rolled bedroll tied on top. Chunky simple shapes.
```

**3. Trang bị**
```
Subject: a round shield in front with a sword crossed behind it, the sword hilt at the lower left and the blade tip at the upper right, meaning "weapons and armor". The shield has a simple cross or star emblem.
```

**4. Thú cưng**
```
Subject: a big cute animal paw print (one large pad and four toe beans) with a small heart above it, meaning "pet". Friendly, rounded, soft.
```

**5. Thú cưỡi**
```
Subject: the head of a horse-like beast in side profile, with a bridle and a hanging rein, a small saddle shape visible at its neck, meaning "mount". Strong silhouette, flowing mane in a few chunky strokes.
```

**6. Hộp thư**
```
Subject: a sealed letter envelope seen from the front, a round wax seal on the flap, a tiny glowing sparkle in the top-right corner meaning "new mail". Simple triangular flap.
```

**7. Cài đặt**
```
Subject: a single chunky gear cog with eight teeth and a round hole in the middle, perfectly symmetrical, meaning "settings".
```

**8. Tài khoản**
```
Subject: a small carved ID tablet (rounded rectangle) with a simple user emblem on it (circle head above a shoulder arc), and a short key hanging from its upper corner, meaning "account". Keep the key big enough to read.
```

## Mẹo
- Vẽ 8 icon CÙNG 1 phiên chat để giữ màu / độ dày nét giống nhau. Nếu 1 icon lệch phong cách thì nhắc: "same style, same outline thickness and colors as the previous icons".
- Mỗi icon xong kiểm tra thu nhỏ còn 32 px mà vẫn nhận ra được vật thể. Nếu rối thì thêm vào cuối prompt: "even simpler, fewer details, thicker outline".
- Nếu muốn ra 1 ảnh chứa cả 8 icon rồi tự cắt: thay "Square 1:1" bằng "a 4 x 2 grid of 8 separate emblems with generous magenta spacing between them, wide 2:1 canvas 2048x1024" và nối 8 đoạn Subject theo thứ tự bảng. Cách này tiện nhưng độ nét từng icon thấp hơn.
- Ô trong thanh dưới hơi tối (đá-gỗ): nếu icon bị chìm, đổi màu thân khảm sang sáng hơn (#FFB347) trong khối phong cách.
