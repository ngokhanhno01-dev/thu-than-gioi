# BỐ CỤC QUẢNG TRƯỜNG v2 (13/12/2026) — làm theo sơ đồ người dùng vẽ

## Sơ đồ -> game
- Đường hồng = ĐƯỜNG LỚN: trục Bắc-Nam (x=0) và Đông-Tây (y=0), rộng 5 ô, bục xuất hiện ở giao điểm.
- Đường xanh = ĐƯỜNG NHỎ rộng 3 ô: dọc x = -20, +20; ngang y = -24, -13 (Bắc) và y = 12, 22 (Nam). Hằng số `QT_V`, `QT_H` trong `game.js`.
- Chấm xanh lam = NPC: lưới 4 cột (x = -29,5 / -10,5 / 10,5 / 29,5) x 3 hàng (y = -29,5 / -18,5 / -7,5) phía Bắc trục ngang = 12 trạm. Bảng `QT_TRAM`.
- 2 trạm còn lại (Trưởng làng, Ly Ly) ở phía Nam trục ngang, ngay cạnh bục.

## Mỗi trạm
Nhà ở phía sau (chọn trong vat-2.png: nhà tranh to `nha`, lều `leu`, nhà hang đá `hang`), NPC đứng trước nhà, vật nghề đặt 2 bên NPC. Hàm `tram()` trong `quyHoach()`.
| Khu | NPC: nhà + vật đi kèm |
|---|---|
| Tây Bắc | Thợ rèn: nhà tranh + lò nung (có lửa, khói) + đe + kệ vũ khí + kệ giáp. Thợ khai thác: hang + xe quặng. Đầu bếp: hang + bếp vạc lửa. Dược sư: lều + bàn thuốc. Thợ may: nhà + khung dệt. Kho: nhà + rương |
| Đông Bắc (chợ) | Ngư phủ: lều + giá phơi cá. Người nuôi thú cưng: hang + chuồng + rơm + 3 ổ trứng. Thương nhân: nhà + quầy sạp. Chủ trại thú cưỡi: lều + yên ngựa. Thợ săn: lều + giá da + kệ cung + bia. Thu thập: hang + giỏ |
| Nam, cạnh bục | Trưởng làng: NHÀ TO NHẤT (cột 1 hàng 1 của vat-2) + bảng tin. Ly Ly: lều + giếng |

## Khu luyện tập (Tây Nam, y 13,8 -> 20,2)
Kệ vũ khí / giáp / khiên / bia / cung phía sau, 5 hình nộm hàng giữa, hàng rào có cửa ra đường phía Nam.

## Trang trí đường
- Đường lớn: đuốc đối xứng 2 bên, né các ngã tư.
- Đường nhỏ: đuốc ở mọi ngã tư, cờ đôi 2 bên đường dọc ở giữa mỗi hàng trạm, bụi cây hai bên đường ngang, cổng vòm đá ở 4 lối đường nhỏ nối ra đường lớn ngang.
- Giữa: 2 đống lửa chung + ghế (y=17,5). Phía Nam (y > 23) chừa trống làm khu giải trí, mới đặt 2 tô-tem + cờ.

## Chưa làm
Hội thoại / nhiệm vụ NPC, khu giải trí, bảng DPS cho hình nộm. Mình chưa chơi thử bằng tay; cần xem trong game xem có vật nào đè nhau.

## Bục trung tâm mới (14/12/2026)
Thay `assets/map/quang-truong/diem-nhan.png` bằng bục có vòng ma pháp vàng, sừng + sọ thú, 4 chậu đá, cầu thang Nam (ảnh 1536x1024 như cũ nên vẽ + chia dải ngang không đổi).
Làm theo cách các tế đàn dịch chuyển: mặt nạ theo toạ độ ảnh gốc trong `platWalk()` / `platBlocked()` (game.js). Đi được: sàn đá (elip 768,445,425,205) trừ 4 chậu lửa, và cầu thang Nam (x 655-887, rộng dần xuống chân). Vành, tường, sừng, 2 cầu thang bên và cầu thang Bắc chỉ để trang trí.
Spawn ở tâm vòng ma pháp (ảnh 768,445). 4 chậu lửa đặt lửa tại (548,168), (990,168), (540,592), (1010,592).
