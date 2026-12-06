# THIẾT KẾ MAP (nhánh `the-gioi-mo`) - cập nhật 06/12/2026

File riêng về làm map. Thiết kế chung của game ở `THIET_KE.md`, trạng thái công việc ở `BAN_GIAO.md`.

## 1. Hiện trạng (đã xong, chờ người dùng duyệt)
- **Map 200x200 ô** (`COLS` trong `game.js`), mỗi ô 64 px => 12.800 x 12.800 px. Chỉ nâng vừa đủ làm đồng cỏ; khi làm vùng mới thì nâng tiếp.
- **Quảng trường** 76x76 ô trong tường bao (tâm map), 4 cổng Bắc/Nam/Đông/Tây, bục trung tâm có bãi cát + cầu thang Nam (spawn giữa bãi cát), 4 khu (chợ ĐB, lò rèn TB, dân cư TN, công cộng ĐN), 4 NPC đứng yên.
- **Đồng cỏ (vùng 1)** bao quanh tường, rộng ~60 ô mỗi phía: đường đất uốn lượn từ 4 cổng, 6 cái ao (`PONDS`), rừng nhỏ, bụi, đồng hoa, nấm, cụm đá, lau sậy, vài tàn tích xa làng.
- Chưa có: thú, ranh giới giữa các vùng, vùng 2 trở đi.

## 2. Cách map được dựng (để làm vùng mới không phải đoán)
| Lớp | Cách làm | Chỗ trong code |
|---|---|---|
| Nền | Bảng loại nền ở ĐỈNH lưới (`map`, V = COLS+1). Mỗi ô vẽ pha trộn từ 4 đỉnh nên mép giữa các loại mềm, không bậc thang. Ô dựng khi cần (lazy). | `buildMap`, `buildCells`, `groundTex` |
| Loại nền | `GRASS 0, DIRT 1, STONE 2, WATER 3`. Số lớn "lấn" sang số nhỏ. Thêm loại mới = thêm số + 1 hàng ảnh nền + 1 phần tử trong mảng `texData` lúc nạp. | đầu `game.js` |
| Đường | Trục 4 cổng, ngoài tường uốn bằng `roadOff` (gần cổng thẳng). `roadDist` cho biết cách đường bao xa (để không rải vật đè đường). | `roadOff`, `roadDist` |
| Ao | Danh sách `PONDS` (tâm x, tâm y, bán kính x, y; đơn vị ô so với tâm). Nền nước + bờ đất; mặt nước chặn đường (`pondQ`). | `PONDS`, `blocked` |
| Vật | Khung cắt từng vật trong tấm ảnh (`R1`, `R2`, `R3`), đặt bằng `add(...)`/`drop(...)`, xếp theo y (vật phía nam che vật phía bắc), có thể lật ngang. | mục "Bố cục thế giới", `meadow()` |
| Va chạm | Mỗi vật có "chân" (`FP`: bề ngang, độ sâu, hình elip/chữ nhật/vòm). `blocked(x, y)` kiểm tra tường, bục, chân vật, mặt ao. Đi từng đoạn 10 px nên lăn nhanh không xuyên. | `FP`, `SOL`, `blocked`, `tryMove` |
| Rải vật tự động | Theo mật độ nhiễu (rừng, đồng hoa, cụm đá), cố định theo hạt giống, dùng lưới không gian để vật không đè nhau. | `meadow()` |

Quy ước: toạ độ vật tính bằng Ô so với tâm map (x sang phải, y xuống), y = chân vật. Tone dịu, không chói (xem `THIET_KE.md`).

## 2b. Cách xếp thư mục `assets/` (gom 06/12/2026)
```
assets/
  map/
    quang-truong/  nen.png, vat.png, vat-2.png, diem-nhan.png
    dong-co/       nen.png, vat.png
  npc/             dan-lang.png
  hieu-ung/        bui-chay.png
  nhan-vat/        nhan-vat.png, nhan-vat-cat.json, dau.png (ảnh gốc đầu)
  trang-bi/        trang-bi.png, trang-bi-cat.json, trang-bi-chinh.json
  giap-nam/ giap-nu/ mu/   ảnh gốc cho tools/nv_trang_bi.py (game không tải)
  vu-khi/          vu-khi.png (chưa dùng)
```
Vùng mới = thêm thư mục `assets/map/<ten-vung>/` với `nen.png`, `vat.png`..., rồi nạp bằng `loadImg('map/<ten-vung>/nen.png')` trong `game.js`.

## 3. Ranh giới giữa các vùng bằng NƯỚC (ý của người dùng, 06/12/2026)
Ý: mỗi vùng được bao quanh bởi một dải nước (như hào/sông), người chơi vẫn đi qua được.

**Nhận xét của Claude:** hợp với thiết kế ("ranh giới là sông / vách đá / hẻm") và hợp với kỹ thuật (đã có loại nền `WATER`, pha trộn bờ mềm, ao). Nhìn rõ ràng, người chơi biết mình sang vùng mới mà không cần chữ.

**Chỗ cần chốt trước khi làm** (nếu nước đi xuyên được hoàn toàn thì nó chỉ là trang trí, không còn là ranh giới):
1. **Cách qua nước.** Gợi ý của Claude: dải nước có 2 lớp. Mép ngoài là **nước nông** (đi được, chậm còn ~60%, có vòng gợn và tiếng nước) ; giữa dải là **nước sâu** (chặn). Chỉ có vài **bến cạn** (4 hướng chính, nối với đường đất) mới nông suốt để qua. Như vậy vẫn "đi qua được" nhưng phải đi đúng chỗ, và sau này dễ khoá bằng cầu/thuyền/vật phẩm.
2. **Qua nước có nguy hiểm không?** (thú dưới nước, bị chậm khi đánh, không lăn được trong nước...). Gợi ý: chỉ chậm + không lăn được; chưa thêm thú dưới nước.
3. **Bề rộng dải nước.** Gợi ý: 6-8 ô (đủ nhìn rõ trên màn hình zoom 0.55, bến cạn dài ~10 ô).
4. **Hình dáng.** Gợi ý: không thẳng tắp, uốn bằng nhiễu như đường đất (`roadOff`), bờ đất 1-2 ô hai bên.

**Việc kỹ thuật cần làm khi chốt:**
- Thêm loại nền `SHALLOW` (nước nông) bên cạnh `WATER` (nước sâu); nền nước nông dùng cùng ảnh nước nhưng sáng hơn / có bờ cát (ảnh `assets/map/dong-co/nen.png` hàng 2 có sẵn bờ cát ở nửa dưới ô, hiện đang cắt bỏ).
- Hàm vẽ dải nước quanh vùng (vành uốn theo nhiễu) + đục bến cạn ở 4 hướng; hàm `blocked` biết nước sâu chặn, nước nông cho đi nhưng báo "đang lội" để `updatePlayer` giảm tốc và tắt lăn.
- Vẽ vòng gợn khi đi trong nước nông (tái dùng cơ chế bụi chân `puff`, đổi ảnh).

## 4. Kế hoạch các vùng (theo `THIET_KE.md`)
| Vùng | Nền / vật cần | Trạng thái |
|---|---|---|
| 1. Đồng cỏ (thú hiền) | cỏ, nước, cây, hoa... | xong, chờ duyệt |
| 2. Rừng rậm (thú lao thẳng) | nền cỏ rừng tối, đất mục; cây to, rễ, dây leo, nấm lớn | chưa có ảnh, chờ người dùng gửi |
| 3. Đầm lầy / bờ nước (vùng độc) | bùn, nước đục, lau sậy, cây chết | chưa |
| 4. Sa mạc / vách đá (đòn vòng tròn lớn) | cát, đá đỏ, xương | chưa |
| 5. Núi tuyết (đòn nối đòn, mặt băng) | tuyết, băng | chưa |
| 6. Núi lửa / tàn tích (boss) | đá đen, dung nham đỏ nâu sẫm (không lẫn vòng cảnh báo đỏ) | chưa |

Vị trí các vùng so với làng, và thứ tự làm: **chưa chốt** (đã hỏi người dùng 06/12/2026).

## 5. Quy trình thêm 1 vùng mới
1. Chốt hướng + kích thước vùng, nâng `COLS` vừa đủ (làm cho `mid`/toạ độ vẫn quanh tâm map; quảng trường đã neo ở `WORLD / 2`).
2. Thêm ảnh nền + ảnh vật vào `assets/map/<ten-vung>/` (`nen.png`, `vat.png`, ...), đo khung vật (tách vùng liền nhau bằng Python như đã làm cho `R3`), khai báo bảng `R4`... và `SHEET`/`FP`.
3. Mở rộng `buildMap` (loại nền, ranh giới nước), viết `meadow()` tương tự cho vùng mới (mật độ nhiễu + `drop`).
4. Kiểm tra bằng Playwright (mở `index.html?dbg`): lỗi console, chụp từng khu, dò đường đi (BFS bằng `window.__g.blocked`).
5. Cập nhật `BAN_GIAO.md`, đẩy bằng git (xem mục đầu `BAN_GIAO.md`), chờ người dùng duyệt trong game rồi mới sang bước sau.
