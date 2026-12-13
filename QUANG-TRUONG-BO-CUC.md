# BỐ CỤC QUẢNG TRƯỜNG (13/12/2026, chờ người dùng duyệt trong game)

Đã xoá hết vật cũ trong tường (chợ / lò rèn / dân cư / công cộng + vật rải ngẫu nhiên) và xếp lại theo đường lưới + trạm NPC. Test headless (Chromium + Playwright): 0 lỗi, cả 14 NPC đều đi tới được (BFS trên `GAME.blocked`).

## Đường lưới (đá lát, rộng 3 ô) — `game.js` `QT_H`, `QT_V`, `qtDuong`, `qtSan`
- Ngang (y): -23,7 | -13,7 | trục chính | 14,3 | 24,3 | 34,3. Dọc (x): -24,5 | -13,75 | trục chính | 13,75 | 24,5.
- Mỗi trạm có sân đá 3 ô nối từ chỗ NPC ra đường phía Nam. Lõi đá quanh bục co từ 19 xuống 12,5 ô (`CORE`). Bỏ `YARDS` (sân đá ngẫu nhiên).
- Vật luôn ở PHÍA BẮC NPC (góc nhìn 3/4), nên mỗi hàng trạm quay mặt ra đường ở phía Nam.

## Trạm NPC — bảng `QT_TRAM` [tên, x, y đáy vật nghề]
| Khu | NPC (vật đi kèm) |
|---|---|
| Đông Bắc (chợ) | Thương nhân (quầy sạp), Thợ săn (giá da + cung + bia), Ngư phủ (giá phơi cá + lưới), Chủ trại thú cưỡi (yên + rơm + cờ ngựa), Người nuôi thú cưng (chuồng + rơm + 3 ổ trứng) |
| Tây Bắc (lò rèn) | Thợ rèn (nhà rèn phía sau, lò nung + đe phía trước), Thợ khai thác (xe quặng + cuốc) |
| Tây Bắc (dưới) | KHU LUYỆN TẬP: giá vũ khí / giáp / khiên / bia / cung / thuốc, 5 hình nộm, hàng rào có cửa |
| Tây Nam (dân cư) | Kho (rương), Thu thập (giỏ), Đầu bếp (nhà + vạc có lửa), Dược sư (nhà + bàn thuốc), Thợ may (nhà + khung dệt); đống lửa chung + ghế |
| Đông Nam (công cộng) | Trưởng làng (bảng tin), Ly Ly (giếng); đài tưởng niệm, đống lửa + ghế, bia đá (chỗ để làm khu giải trí sau) |

Ảnh mới: `assets/map/quang-truong/vat-npc.png` (R14, 9 vật nghề), `luyen-tap.png` (R15), `hinh-nom.png` (R16), icon `assets/ui/nut-icon-tuongtac.png`. Khung cắt đo bằng tách vùng liền nhau. Ảnh nền hồng, game tách lúc nạp (`keyOut`).
Toạ độ NPC lấy từ trạm (`NPC_POS`); ổ trứng đặt cạnh NPC nuôi thú cưng. Hàm xếp vật: `quyHoach()` trong `game.js`.

## Hình nộm test sát thương
`window.QT_NOM` (game.js) -> `thu.js` `nomTrung` / `nomDs`: đòn thường và kỹ năng trúng thì hiện số (trắng, chí mạng vàng có "!"), thủ 0, không chết, không phản đòn. Chưa có hiệu ứng rung / bảng DPS.

## Nút tương tác (icon tin nhắn)
Lại gần NPC bất kỳ (`NPC_TAM` = 100 px): nút bàn tay đổi thành icon tin nhắn, nhãn "Nói chuyện" (NPC Kho: "Kho"). Đè lên nút Nhặt: gần NPC thì chỉ tương tác, không nhặt. Phím F tương tác theo cùng luật. Kho mở Kho; NPC khác tạm hiện "Tên: Chào bạn!" (hội thoại / nhiệm vụ làm sau). Cưỡi thú vẫn tương tác + nhặt được (`nhat.js` `ban()` bỏ `p.mount`; nút không còn mờ khi cưỡi). Code: `ganNpcO`, `tuongTac` trong `game.js`.

## Việc kế
Khu giải trí (xích đu, bàn cờ, ghế dài, đài nước) cho Đông Nam; hội thoại NPC; chưa chơi thử bằng tay trên điện thoại.
