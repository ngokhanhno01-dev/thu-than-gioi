# Câu lệnh nhờ GPT vẽ (mẫu dùng lại)

GPT vẽ chi tiết cho đẹp, code lo ghép và chuyển động. **Mỗi ảnh chỉ một món.**
Cỡ, vị trí và lưới pixel sẽ chỉnh bằng code, GPT không cần canh chính xác.

## Bước 1: Ảnh mẫu (chốt xong mới làm tiếp)

Lưu tên: `mau-nhan-vat.png`

```
Original top-down RPG chibi character in detailed pixel art style.
Show the same character 3 times in a row: front view, side view facing right, back view.
Big head (about half of total height), small body. Messy brown hair, expressive eyes,
bare chest, ragged leather shorts with rope belt, cloth hand wraps, barefoot, no weapon.
Large clear pixel blocks, thick dark outline, 3-tone shading, muted colors.
Solid flat #FF00FF background, no shadow, no text.
```

## Bước 2: Từng món (lần nào cũng đính kèm ảnh mẫu)

### 1. Đầu + tóc, nhìn trước

Lưu tên: `dau-truoc.png`

```
Using the attached character as exact reference (same pixel size, outline, colors),
draw ONLY: the head with hair, front view, no neck.
One single object, large, centered, not cropped.
Solid flat #FF00FF background, no shadow, no text, nothing else.
```

### 2. Đầu + tóc, nhìn ngang

Lưu tên: `dau-ngang.png`

```
Using the attached character as exact reference (same pixel size, outline, colors),
draw ONLY: the head with hair, side view facing right, no neck.
One single object, large, centered, not cropped.
Solid flat #FF00FF background, no shadow, no text, nothing else.
```

### 3. Đầu + tóc, nhìn sau

Lưu tên: `dau-sau.png`

```
Using the attached character as exact reference (same pixel size, outline, colors),
draw ONLY: the head with hair, back view, no neck.
One single object, large, centered, not cropped.
Solid flat #FF00FF background, no shadow, no text, nothing else.
```

### 4. Thân, nhìn trước

Lưu tên: `than-truoc.png`

```
Using the attached character as exact reference (same pixel size, outline, colors),
draw ONLY: torso with leather shorts, front view, no head, no arms, no legs.
One single object, large, centered, not cropped.
Solid flat #FF00FF background, no shadow, no text, nothing else.
```

### 5. Thân, nhìn ngang

Lưu tên: `than-ngang.png`

```
Using the attached character as exact reference (same pixel size, outline, colors),
draw ONLY: torso with leather shorts, side view facing right, no head, no arms, no legs.
One single object, large, centered, not cropped.
Solid flat #FF00FF background, no shadow, no text, nothing else.
```

### 6. Thân, nhìn sau

Lưu tên: `than-sau.png`

```
Using the attached character as exact reference (same pixel size, outline, colors),
draw ONLY: torso with leather shorts, back view, no head, no arms, no legs.
One single object, large, centered, not cropped.
Solid flat #FF00FF background, no shadow, no text, nothing else.
```

### 7. Nắm tay

Lưu tên: `nam-tay.png`

```
Using the attached character as exact reference (same pixel size, outline, colors),
draw ONLY: one closed fist with cloth wrap.
One single object, large, centered, not cropped.
Solid flat #FF00FF background, no shadow, no text, nothing else.
```

### 8. Bàn chân

Lưu tên: `ban-chan.png`

```
Using the attached character as exact reference (same pixel size, outline, colors),
draw ONLY: one bare foot, side view, toes pointing right.
One single object, large, centered, not cropped.
Solid flat #FF00FF background, no shadow, no text, nothing else.
```

### 9. Kiếm đá

Lưu tên: `kiem-da.png`

```
Using the attached character as exact reference (same pixel size, outline, colors),
draw ONLY: a primitive stone sword, horizontal, blade pointing right.
One single object, large, centered, not cropped.
Solid flat #FF00FF background, no shadow, no text, nothing else.
```

## Thêm đồ sau này

Dùng khung dưới, thay `[MÓN]`:

```
Using the attached character as exact reference (same pixel size, outline, colors),
draw ONLY: [MÓN].
One single object, large, centered, not cropped.
Solid flat #FF00FF background, no shadow, no text, nothing else.
```

| Muốn thêm | Số ảnh | `[MÓN]` ví dụ | Tên file ví dụ |
|---|---|---|---|
| Kiểu tóc | 3 (trước, ngang, sau) | `the head with a long ponytail, front view, no neck` | `dau-duoi-ngua-truoc.png` |
| Mũ | 3 (trước, ngang, sau) | `a fur hat with animal ears, front view, hat only` | `mu-da-thu-truoc.png` |
| Áo | 3 (trước, ngang, sau) | `torso with a leather vest and shorts, front view, no head, no arms, no legs` | `than-ao-da-truoc.png` |
| Quyền trượng | 1 | `a wooden staff with a green stone, horizontal, stone pointing right` | `truong-go.png` |
| Cung | 1 | `a wooden bow, vertical, string on the left side, no arrow` | `cung-go.png` |
| Mũi tên | 1 | `a single arrow, horizontal, pointing right` | `mui-ten.png` |

## Khi GPT vẽ sai

- Mỗi lần chỉ sửa một lỗi, ví dụ: `Keep everything the same, only make the hair shorter.`
- Sửa 2-3 lần vẫn lệch thì mở cuộc trò chuyện mới, gửi lại ảnh mẫu.
- Chỉ đính kèm ảnh mẫu của mình, không đưa ảnh lấy từ game hay bộ asset của người khác để vẽ theo.

## Kiểm tra trước khi gửi

- [ ] Đúng một món trong ảnh, không bị cắt mép.
- [ ] Nền hồng `#FF00FF` phẳng, không bóng, không chữ.
- [ ] Nét viền và màu giống ảnh mẫu.
- [ ] Ảnh ngang thì quay sang phải.
