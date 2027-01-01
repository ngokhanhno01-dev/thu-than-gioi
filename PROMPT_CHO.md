# Prompt vẽ phần Đi chợ (gửi GPT)
Đính kèm 2 ảnh ở tin đầu: `Di cho.png` (bố cục) và `bg_tran.jpg` (phong cách). Gửi LẦN LƯỢT từng prompt trong CÙNG một cuộc chat. Gửi lại file ảnh gốc, không chụp màn hình.

## 1. Nền chợ
```
Pixel art background for a "merchant carousel" event in a medieval fantasy mobile auto battler. Attached image 1 shows the screen LAYOUT only (ignore its text, icons and UI). Attached image 2 is the STYLE reference.
Wide landscape image, 1536x1024. Everything important must fit inside the central 1536x772 band; the top and bottom strips will be cropped.
Scene: a grand night market festival in a royal castle courtyard, seen from a high three-quarter top-down view. A huge empty circular stone plaza fills the middle, with an ornate golden magic compass inlaid in the floor. Around the edges only: striped merchant tents, hanging lanterns, colorful pennant banners, crates, barrels, treasure sacks, torches with warm fire, a cheering crowd in silhouette at the far back, fireworks and a starry purple sky at the top.
Composition rules: the whole middle plaza must be calm, darker and uncluttered because game objects are placed on top of it. The left and right sides (about 18% of the width each) need open floor where 4 characters can stand in a curved line.
No pedestals, no items, no dice, no main characters, no text, no UI.
Retro 16-bit, crisp square pixels, hard-edged cel shading, limited warm palette, no blur, no smooth gradients.
```

## 2. Chỗ đứng (8 người)
```
Same style. New image: sprite sheet of 8 floor platforms where players stand, strict grid 4 columns x 2 rows, all cells equal, landscape 3:2.
Each platform is a low round carved stone disc seen from a high three-quarter view (a flat ellipse about twice as wide as tall), with a metal rim, a glowing rune ring and two tiny banners at the back. All 8 are identical in shape and position, only the glow and banner color changes.
Row 1: bright green #3f9a3a; coral red #ff8a75; sky blue #4aa8ff; violet #c77dff.
Row 2: orange #ffa03a; teal #5ad1b0; pink #e86fb0; olive yellow #b0c24a.
Solid flat #FF00FF background, wide empty space between cells, no grid lines, no shadows outside the disc, no text, no characters.
```

## 3. Bệ quà (12 ô)
```
Same style. New image: sprite sheet of merchant prize pedestals, strict grid 4 columns x 2 rows, all cells equal, landscape 3:2.
Each pedestal is a short, wide ornate display stand with a velvet cushion on top (empty, the prize is added later) and a small blank round plaque on the front (a number is added later). Front three-quarter view, identical size and position in every cell, bold and readable at 56 pixels.
Row 1, rarity versions: (1) plain stone and wood, beige trim; (2) silver with sapphire blue cushion and blue glow; (3) dark iron with amethyst purple cushion and purple glow; (4) gold with orange gems and a strong golden glow.
Row 2: (5) crimson and gold dragon-claw stand with red flames, the most epic; (6) the same stand as (1) but empty, dim, grey and cracked, showing it was already taken; (7) the gold stand with a bright burst of light and sparkles, just won; (8) a floating golden selection ring only, no pedestal.
Solid flat #FF00FF background, wide empty space between cells, no grid lines, no shadows, no text, no numbers.
```

## 4. Ông thương nhân
```
Same style. New image: character sprite sheet of ONE merchant, strict grid 4 columns x 4 rows, all 16 cells equal, square image.
Character: a jolly old travelling merchant, chubby, long white curled mustache and beard, big purple turban-hat with a feather and gem, rich red and gold robe, wide belt with coin pouches, a huge backpack overflowing with scrolls, lanterns and goods. Chibi proportions (about 2.5 heads tall), facing the viewer.
IMPORTANT: same character, same size, same colors in all 16 cells; feet on the same baseline and centered in every cell; only pose and face change. Each row is one smooth 4-frame animation.
Row 1 idle: breathing, mustache bobbing, blinking.
Row 2 inviting: sweeps his arm forward to invite a player to roll, ends with open palm.
Row 3 celebrating: laughs, raises both arms, gold coins popping up.
Row 4 sorry: shrugs, shakes his head with empty hands, a small sweat drop.
Solid flat #FF00FF background, no grid lines, no ground, no shadow, no text.
```

## 5. Nhân vật người chơi (8 người)
```
Same style. New image: sprite sheet of 8 player avatars, strict grid 4 columns x 2 rows, all cells equal, landscape 3:2.
Small chibi adventurers (2.5 heads tall), full body, standing, facing the viewer, same size, feet on the same baseline, centered. Each has a very different silhouette and one dominant outfit color, in this order:
Row 1: green young hero with a short sword; coral red female fire mage; sky blue knight with a plumed helmet; violet hooded rogue.
Row 2: orange dwarf with a hammer; teal elf archer; pink princess with a wand; olive yellow ranger with a pet owl.
No platform under them. Solid flat #FF00FF background, wide empty space between cells, no grid lines, no shadows, no text.
```

## 6. Súc sắc 12 mặt
```
Same style. New image: sprite sheet of a magical 12-sided die (dodecahedron), crimson crystal with thick golden edges, strict grid 4 columns x 2 rows, all cells equal, landscape 3:2, same size and centered in every cell.
Cells 1-6: six tumbling rotation frames with small motion sparks. Cell 7: resting, one flat BLANK pentagon face pointing straight at the viewer (a number is added later). Cell 8: same resting pose with a golden burst of light behind it.
All faces blank. Solid flat #FF00FF background, no grid lines, no shadows, no text, no numbers.
```

## 7. Lính bí ẩn (thay ngôi sao ★)
Đính kèm `assets/ui/goc/cho_be.png` (phong cách + màu độ hiếm). Nên gửi trong cuộc chat đã vẽ đi chợ.
```
Same pixel art style as the attached pedestal sheet. New image: sprite sheet of a "mystery unit" prize icon, landscape 1536x1024, exactly 5 equal cells in ONE horizontal row, vertically centered.
Subject: a dark silhouette of a fantasy hero, head and shoulders bust (hood and broad shoulder pads), solid very dark navy #1a1426 with a thin 2-3 pixel outline in the rarity color, no face, no inner details. A very big chunky question mark, cream white with a dark outline, fills the middle of the chest.
IMPORTANT: the silhouette and the question mark are IDENTICAL in all 5 cells: same shape, same size, same position, same baseline. Only the outline color and the aura behind the figure change.
Auras, left to right, each rarer one clearly more spectacular:
1. white #ffffff: a faint, thin, soft halo.
2. blue #4aa8ff: a brighter, wider halo with a few small sparkles.
3. purple #c77dff (bluish violet, never pink or magenta): a strong halo with rising wisps of arcane energy and orbiting sparks.
4. orange #ffa03a: a blazing halo with radiant light rays and flame tongues.
5. red #ff5555 (true red, never pink): the most epic, roaring fire aura, sharp long rays, embers and small lightning bolts.
Keep every aura compact, fully inside its own cell with a clear gap to the neighbours, so the figure stays large. Bold simple shapes, must read clearly when scaled down to 36 pixels.
Solid flat #FF00FF background, no grid lines, no frames, no pedestal, no ground, no shadow, no text or letters other than the question mark.
Retro 16-bit, crisp square pixels, hard-edged cel shading.
```
