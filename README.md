# Đảo Khởi Nguyên – Sinh tồn × MMORPG (bản chơi thử 1)

Nhánh trống, độc lập với game cũ ở `main`. HTML + Canvas + ES module thuần, không cần build.

## Chạy
- Máy tính: `python3 -m http.server 8000` rồi mở `http://localhost:8000`
- Kiểm tra logic: `node --test`

## Điều khiển
| Việc | Máy tính | Điện thoại (xoay ngang) |
|---|---|---|
| Di chuyển | WASD / mũi tên, bấm hoặc giữ chuột | Chạm và kéo bất kỳ đâu (joystick nổi) |
| Xuống biển bơi | Đi thẳng ra mép và giữ, hoặc bấm vào biển | Đẩy joystick thẳng ra biển và giữ |
| Biến về trận pháp | `B` hoặc `R` | Nút **Biến về** |
| Đổi giờ (thử nghiệm) | `T` | Nút **Đổi giờ** |

## Chơi như app
- **Android (Chrome):** bấm **Cài app** trong game, hoặc menu ⋮ → "Thêm vào màn hình chính". Mở từ biểu tượng: toàn màn hình, tự xoay ngang.
- **iPhone (Safari):** nút Chia sẻ → "Thêm vào MH chính". iOS không cho web khóa xoay, cần xoay máy bằng tay.
- Game chỉ chơi màn ngang. Trên điện thoại, chạm lần đầu là tự toàn màn hình và khóa ngang (Android).
- Nút **Toàn màn hình**: dùng khi chơi trong trình duyệt.

## Cấu trúc
```
src/config.js          số liệu cân bằng
src/world/             dữ liệu đảo, ngày-đêm, sóng biển, trạng thái thế giới   (không dùng DOM)
src/entities/          người chơi, lính canh                        (không dùng DOM)
src/systems.js         HP, đói, ánh sáng                            (không dùng DOM)
src/core/input.js      bàn phím / chuột / cảm ứng → "intent"
src/render/            camera, nét mực (ink.js), nền đảo, hình vẽ, ánh sáng
fonts/                 font viết tay Patrick Hand (giấy phép OFL)
src/ui/creator.js      tạo nhân vật (dáng, tóc, mặt, tên)
src/ui/hud.js          thanh chỉ số, đồng hồ, nút
```

## Mở rộng
- **Đảo / vùng PvP mới:** tạo file dữ liệu như `hubIsland.js`, đặt `rules`, truyền vào `createWorld(map)`. Hình học bờ biển hiện còn nằm trong `hubIsland.js`, nên tách ra khi có đảo thứ hai. Cổng sang đảo dùng `docks[].destination`.
- **NPC / chợ:** đặt vào các vùng trong `plots`.
- **Multiplayer:** server chạy `updateWorld(world, intents, dt)`; client chỉ gửi `intent` và vẽ. Khi làm cần thêm đồng bộ trạng thái, và không tin `moveTo`/`skipPhase` từ client.
