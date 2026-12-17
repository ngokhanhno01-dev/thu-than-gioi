# Prompt vẽ NỀN TẢNG màn Thông thạo (NPC Thợ săn) - 17/12/2026

Màn Thông thạo dùng lại `assets/ui/trang-bi-khung.png` (khung to có 2 ngăn trái/phải), ô vuông `trang-bi-o-thuong.png` / `trang-bi-o-chon.png`, icon khóa `nut-o-khoa.png`, icon kỹ năng `kn-<loai>-<1..4>.png` và icon vũ khí `nut-atk-<loai>.png` (đã có). Chỉ cần vẽ thêm các phần dưới đây.

## Thứ tự làm
1. Khung (F1, F2) + Icon chung (C) = 3 lần chạy, đủ để mình code màn hình.
2. 8 tờ icon vũ khí (mỗi loại 1 tờ 2x2 = 4 icon). Chưa có thì ô hiện chữ tạm.

## Khối phong cách chung cho ICON (dán ĐẦU mọi prompt icon)
```
Game skill-upgrade icon for a 2D top-down fantasy RPG with a prehistoric tribal theme. Hand-painted pixel-art style with thick crisp dark-brown outlines (#2B1A10), same look as existing skill icons: carved grey-brown stone and bone bodies with glowing orange-gold inlay (#E8902A body, #FFD27A highlights). One bold emblem per icon, centered, filling about 85% of its cell, readable when shrunk to 64 px, at most 3 main colors. No frame, no round badge, no text, no letters, no numbers, no watermark.
```

## Khối bố cục TỜ 2x2 (dán SAU khối phong cách, trước đoạn chủ đề)
```
Layout: one square image 1024x1024 divided into a 2x2 grid of FOUR separate icons, each in its own 512x512 cell with at least 60 px of empty margin around it. No grid lines, no dividers, icons never touch each other or the image edge. Order: top-left = icon 1, top-right = icon 2, bottom-left = icon 3, bottom-right = icon 4. Background: flat solid pure magenta (#FF00FF), no gradient, no shadow on the background.
```
Icon 4 (Tuyệt kỹ) vẽ cầu kỳ hơn 3 icon kia một chút, có thêm vòng sừng / tia sáng quanh.

## F1. Khung ô (tờ 2x2, lưu `assets/ui/tt-khung-src.png`)
```
Game UI node frames for a 2D fantasy RPG skill tree, hand-painted pixel-art style, thick crisp dark-brown outlines, prehistoric tribal look: carved grey-brown stones tied with golden rope, bone pieces, small orange gems. Same style as a stone square slot frame with an empty dark-brown center (#3A2418). Each frame has a perfectly EMPTY flat dark-brown center with nothing inside, so an icon can be placed later.

Layout: one square image 1024x1024, 2x2 grid of four separate frames, each in a 512x512 cell with 40 px margin, no dividers. Background flat solid pure magenta (#FF00FF).
1 (top-left): square slot frame, regular size, fully MAXED state: the stone replaced by bright polished gold, orange gems on all four corners, soft golden glow.
2 (top-right): larger ULTIMATE slot frame, diamond-like square rotated feel with two curved bone horns on top and a gem at the bottom, LOCKED state: dull grey stone, wrapped in rope, no glow.
3 (bottom-left): the same ultimate frame, UNLOCKED state: warm stone with glowing orange rim and bright gems, subtle fire glow.
4 (bottom-right): the same ultimate frame, MAXED/LEARNED state: gold-plated with strong golden glow and sparkles.
No text, no icon inside, no watermark.
```
Cắt: ô thường max -> `tt-o-max.png` 256x256; 3 khung Tuyệt kỹ -> `tt-tk-khoa.png`, `tt-tk-mo.png`, `tt-tk-max.png` (256x256).

## F2. Viên cấp (lưu `assets/ui/tt-vien.png`)
```
Two tiny game UI gem sockets for showing upgrade levels, hand-painted pixel-art, thick dark-brown outlines. Left: an EMPTY carved stone socket (dark hollow). Right: the same socket FILLED with a glowing orange-gold gem with a white highlight. Each about 25% of the image height, centered in its half, side by side with a wide gap. Image 1024x512, background flat solid pure magenta (#FF00FF). No text.
```
Cắt: `tt-vien-rong.png`, `tt-vien-day.png` 48x48.

## C. Icon chung (tờ 2x2, lưu `assets/ui/tt-chung-src.png`) - dán khối phong cách + khối 2x2 + đoạn này
```
Icon 1: a sword and an axe crossed, with a small bold upward arrow (meaning "weapon attack power").
Icon 2: a starburst with a crosshair and a lightning-shaped crack in the center (meaning "critical hit chance").
Icon 3: an hourglass made of stone and bone wrapped by a circular arrow (meaning "skill cooldown").
Icon 4: a radiant faceted orange crystal with three small sparkle stars (meaning "mastery point").
```
Cắt -> `tt-cong.png`, `tt-chimang.png`, `tt-hoichieu.png`, `tt-diem.png` (128x128).

## 8 tờ icon vũ khí (dán khối phong cách + khối 2x2 + đoạn dưới). Mỗi tờ: icon 1 = Nội tại, 2 = Hướng riêng 1, 3 = Hướng riêng 2, 4 = Tuyệt kỹ
File lưu: `assets/ui/tt-<loai>-src.png` (loai = kiem, dao, riu, bua, thuong, cung, no, boomerang). Cắt -> `tt-<loai>-noitai.png`, `tt-<loai>-r1.png`, `tt-<loai>-r2.png`, `tt-<loai>-tk.png` (128x128).

**Kiếm**
```
Icon 1 (Sharp Edge): a sword blade with a razor-bright edge and a gleaming star flash at the tip.
Icon 2 (Sword Intent): a sword with three small orange spirit-flame orbs stacked above the blade.
Icon 3 (Sword Return): a sword encircled by a curved arrow loop.
Icon 4 (Sword Saint, ultimate): a large glowing sword with a wide crescent sword-wave slashing outward, bone horns behind it.
```
**Dao**
```
Icon 1 (Chain Slash): a curved knife with three diagonal slash marks, the third one larger and brighter.
Icon 2 (Chain Echo): two crossed curved knives with a looping double arrow around them.
Icon 3 (Blade Step): a curved knife with a small winged boot and speed lines.
Icon 4 (Ten Thousand Blades, ultimate): a ring of many small curved knives radiating like a burst, bone horns on top.
```
**Rìu**
```
Icon 1 (Bleed): an axe head with dripping blood drops.
Icon 2 (Deep Wound): three deep parallel claw wounds with blood drops, layered.
Icon 3 (Bloodthirst): an axe with a fang and a heart-shaped blood drop (meaning "heal on kill").
Icon 4 (Blood Rage, ultimate): a bursting explosion of blood and orange flame from a large axe head, bone horns.
```
**Búa**
```
Icon 1 (Concussion): a stone hammer with a dizzy swirl of stars above it.
Icon 2 (Cracked Armor): a stone armor plate splitting in two by a big crack.
Icon 3 (Bulwark): a hammer standing in front of a thick stone wall.
Icon 4 (Earthquake, ultimate): a huge hammer smashing the ground with concentric shockwave rings and cracks, bone horns.
```
**Thương**
```
Icon 1 (Finisher): a spear piercing a small heart-shaped health bar that is almost empty.
Icon 2 (Pierce Heart): a spear tip piercing a cracked round shield.
Icon 3 (Pursuit): a spear with a skull and dash speed lines (meaning "chain kills").
Icon 4 (Reaper's Thrust, ultimate): a long glowing spear with a skull and ghostly orange flame, bone horns.
```
**Cung**
```
Icon 1 (Pin Down): an arrow pinning a footprint to the ground.
Icon 2 (Hawk Eye): an eagle eye with a crosshair in the pupil.
Icon 3 (Piercing Arrow): one arrow passing through two stone rings.
Icon 4 (Night Hunter, ultimate): a bow with a crescent moon and a glowing eye, a marked target ring, bone horns.
```
**Nỏ**
```
Icon 1 (Armor Break): a crossbow bolt shattering a chest armor plate.
Icon 2 (Gather Power): a crossbow with glowing orange energy coiling into it.
Icon 3 (Armor Pierce): a bolt passing through three stacked armor plates.
Icon 4 (Heart-Piercing Bolt, ultimate): a giant glowing bolt with a long piercing line through a row of small targets, bone horns.
```
**Boomerang**
```
Icon 1 (Spin Momentum): a boomerang with two curved spin arrows.
Icon 2 (Chain Rebound): a boomerang whose zigzag path bounces between three small dots.
Icon 3 (Whirlwind): a boomerang inside a swirling wind spiral.
Icon 4 (Death Circle, ultimate): a boomerang circling a full ring with sharp blades, bone horns.
```

## Gửi lại
Gửi ảnh gốc (chưa cắt) cho Claude kèm tên tờ (vd "kiếm", "khung F1"). Claude sẽ cắt bằng `tools/cat_luoi.py` hoặc PIL, tách nền hồng, đặt đúng tên vào `assets/ui/`.

## KHUNG RIÊNG màn Thông thạo (17/12/2026, người dùng yêu cầu)
Lý do: khung Thú cưng / Trang bị có cột đá dày giữa màn nên tab vũ khí và cây điểm bị cắt ngang. Lưu ảnh gốc là `tt-khung-src.png`, gửi lại mình cắt về `assets/ui/tt-khung.png` (1375 x 837). Code tự dùng khung này nếu có, chưa có thì dùng khung cũ.

```
Game UI window frame for a 2D fantasy RPG skill-tree screen, hand-painted pixel-art style, thick crisp dark-brown outlines (#2B1A10), prehistoric tribal look: carved grey-brown stone border tied with golden rope, bone pieces on the corners, small orange gems. Same style as an existing stone window frame with a title plaque at the top center (two curved bone horns and an orange gem on each side of the plaque, plaque EMPTY, no text) and a round stone CLOSE button with an orange X at the top right corner.

Layout: landscape 1375x837. The inside is ONE big perfectly EMPTY flat dark-brown area (#3A2418) from x 90 to x 1310 and y 110 to y 770, nothing inside. NO thick center pillar, NO big divider in the middle. Only a thin carved stone groove, about 16 px wide, running vertically at x 865 from y 110 to y 770, splitting the inside into a wide left panel and a narrower right panel.

Background: flat solid pure magenta (#FF00FF) outside the frame. No text, no letters, no numbers, no icons, no watermark.
```
