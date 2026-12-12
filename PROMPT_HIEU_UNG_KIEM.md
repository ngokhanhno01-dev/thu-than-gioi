# PROMPT VẼ LẠI HIỆU ỨNG KIẾM (gửi GPT, 1 ảnh 1536x1024, 5 hàng)

Số khung giữ ĐÚNG như code hiện tại (`KS` trong game.js): vệt 4, Nhất Thiểm 6, Kiếm Khí 3 bay + 3 nổ, Phong Vũ 6, Thập Tự Trảm 6. Dán nguyên khối dưới đây vào ChatGPT (tạo ảnh). Ảnh trả về gửi lại Claude; Claude tách nền + cắt + thay `assets/hieu-ung/kiem-*.png`.

```
Create ONE game-effect sprite sheet, landscape 1536x1024, on a perfectly flat solid bright green background (#00FF00), no gradient, no shadow on the background. The sheet has exactly 5 horizontal rows, each row about 200 px tall, evenly spaced, with clear empty green space between rows. Inside a row, animation frames are laid out left to right in equal-width cells with clear empty green gaps so that no two frames touch or overlap. No text, no labels, no numbers, no grid lines, no borders, no characters, no hands.

Style: stylized 2D top-down action game sword effects, WHITE and SILVER only (pure white core, pale silver-grey edges). The game recolors them later, so do NOT use any color: no green, no teal, no blue glow, no yellow, no red. Glow must be soft white or light grey, gentle and not glaring. The look is SHARP, FAST and ELEGANT: thin tapered blade-shaped streaks, clean curved lines, fine speed lines, tiny sparkle stars. It must feel clearly different from a thick chunky axe chop or a straight spear thrust.

IMPORTANT DIRECTION: every effect points / travels / strikes to the RIGHT, centered vertically in its cell. The leading edge is on the right, the fading tail on the left.

ROW 1 - normal sword slash trail, 4 frames: a single graceful curved crescent slash (thin at both ends, slightly thicker in the middle, convex edge facing RIGHT, taller than wide). Frame 1: only a bright thin leading edge flash on the right. Frame 2: the full crescent with a bright white core and 2-3 fine speed lines on the left. Frame 3: the crescent thinner and fading from the left. Frame 4: a few faint sparkles.

ROW 2 - skill "Nhat Thiem" (dash slash), 6 frames, each cell wide and short (about 3:1): a long straight horizontal streak of light like a sword lunging through the air. Frame 1: a bright thin tip flash on the right with a short streak. Frame 2-3: the streak stretches to full length, razor thin, with a sharp bright line in the middle and fine speed lines above and below. Frame 4: a brief bright cut line left behind along the whole path. Frame 5: the cut line thinning, small sparkles along it. Frame 6: faint sparkles only.

ROW 3 - skill "Kiem Khi" (flying sword wave), 6 frames in two groups with a slightly larger gap between the groups: frames 1-3 = a tall vertical crescent moon blade of white light flying to the RIGHT (horn tips pointing up and down, convex edge on the right), a soft wind tail on the left that grows longer each frame; frames 4-6 = the same crescent hitting and bursting: frame 4 impact flash with the crescent breaking, frame 5 a radiating burst of thin spikes and a thin ring, frame 6 fading sparkles.

ROW 4 - skill "Phong Vu" (spinning slash), 6 frames: seen from above, a circle of 4-5 thin curved sword slashes arranged around a center point, as if the swordsman spins 360 degrees. Frame 1: one slash arc only. Frames 2-5: more arcs appear around the circle, each frame adds one, with thin spiral wind lines and sparkles, the full circle fills the row height at frame 5. Frame 6: the whole ring fades into drifting sparkles. Leave the very center empty (no character).

ROW 5 - skill "Thap Tu Tram" (ultimate cross slash), 6 frames, bigger and grander than the other rows (fill the whole row height): a giant X-shaped cross slash made of two long crossing blade-shaped streaks of white light. Frame 1: gathering sparkles and a faint glowing cross outline. Frame 2: the first diagonal slash cuts across (one streak). Frame 3: the second diagonal slash cuts across, forming the full X with a very bright core at the crossing point. Frame 4: maximum size, X at full brightness with a ring-shaped shockwave and radiating thin spikes at the center. Frame 5: the X starting to break into thin shards. Frame 6: dissolving into drifting sparkles.

Keep every effect fully inside its own cell, never cropped at the cell edges. Keep the soft, gentle look: bright but not blinding.
```

Ghi chú cho người dùng:
- Nếu GPT vẽ lẫn màu xanh vào hiệu ứng: nhắc "no green tint at all, glow must be neutral white".
- Nếu hàng nào sai số khung: nhờ vẽ lại riêng hàng đó (ghi rõ số khung), Claude ghép lại.
- Nếu vệt trông dày như rìu: nhắc "much thinner and sharper, like a sword blade, not a thick axe".
