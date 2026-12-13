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

## Bục trung tâm (14/12/2026)
Ảnh `assets/map/quang-truong/diem-nhan.png` = bục có vòng ma pháp, sừng + xương, 4 chậu đá (lửa đặt tại ảnh (548,168), (990,168), (540,592), (1010,592)). Spawn ở tâm vòng ma pháp (ảnh 768,445).
**Mặt nạ đi được do người dùng tô xanh trên ảnh** (hình chữ thập: sàn đá, cầu thang Nam, lối Bắc, 2 cánh Đông / Tây). Game đọc lưới 4 px (384x256 ô) trong `PLAT_MASK` (game.js): 0 = ngoài bục, 1 = chặn, 2 = đi được trên bục. Muốn chỉnh: tô lại ảnh, sinh lại chuỗi (ô xanh trong hình bục = 2, phần còn lại của hình bục = 1).

## Bố cục v3: dàn đều 4 góc
- Đường lớn: x = 0, y = 0 (rộng 5 ô). Đường nhỏ rộng 3 ô: dọc x = +-22, ngang y = -24, -13 (Bắc), 16, 27 (Nam).
- 4 cột trạm x = -30 / -12,5 / 12,5 / 30; 6 hàng y = -29,5 / -18 / -7,5 / 11 / 22 / 33.
- Bắc: Tây Bắc (Thợ rèn, Thợ khai thác, Đầu bếp, Dược sư, Thợ may, Kho), Đông Bắc (Ngư phủ, Người nuôi thú cưng, Thương nhân, Chủ trại thú cưỡi, Thợ săn, Thu thập).
- Nam: Trưởng làng (nhà to nhất) + Ly Ly dưới bục bên Đông; khu luyện tập Tây Nam (cột trong, y 17,2 -> 25); đống lửa chung + ghế, vườn, bia đá, vòm đá lấp các góc; Đông Nam hàng 2-3 chừa làm khu giải trí.
- Nhà phóng 1,5x, vật nghề 1,25x (hàm `tram()`); cột ngoài hẹp nên bỏ vật phụ ở xa.

## Bục bản trầm màu (14/12/2026)
`diem-nhan.png` thay bằng bản mới, đã hạ bão hoà (x0,70), hạ tương phản (x0,86) và pha nhẹ tông đất gạch quảng trường; vùng phát sáng (vòng ma pháp, rune) chỉ giảm nhẹ để còn nổi. Mặt nạ đi được giữ nguyên vùng người dùng tô, chỉ cắt lại theo hình dáng bục mới (cầu thang Bắc thấp hơn bản cũ).

## Chỉnh bục + gom trạm NPC (14/12/2026)
- Bục dời lên Bắc `PLAT_DY = 26` px (~0,4 ô) trong game.js: chân 2 cầu thang Đông / Tây nằm giữa đường lớn ngang (y = 0). Spawn, mặt nạ đi được, 4 chậu lửa đều tính theo `PLAT` nên tự dời theo. Muốn nhích thêm: tăng `PLAT_DY` (64 px = 1 ô).
- NPC đứng sát cửa nhà: `NPC_DY = -0.3` (trước là +2,6): NPC cách đáy nhà ~1,1 ô.
- Vật nghề xếp SÁT NPC: hàm `tram()` xếp mỗi bên lần lượt từ NPC ra ngoài (vật gần nhất = |dx| nhỏ nhất), cách nhau 0,25 ô, dùng bề rộng thật của từng vật; hàng sau đứng ngang đáy nhà, hàng trước (dy >= 2) ngang NPC. Các trạm đều nằm trong khung cột (đã kiểm: không đè đường nhỏ x = +-22, không vượt mép 36,5).
- Chưa chơi thử bằng tay: cần xem trong game xem vật nào đè nhau / cầu thang đã khớp đường chưa.

## Nới vật + lửa đuốc (14/12/2026, lần 2)
- Khoảng cách: `GAP_NPC = 1,35` (NPC -> vật gần nhất), `GAP_VAT = 0,8` (giữa các vật). Cột ngoài tự bỏ vật nào sẽ đè đường nhỏ x = +-22 hoặc vượt mép 36,3.
- Chậu lửa `R15.chauLua` (Trưởng làng, Ly Ly) trước đây là ảnh có ngọn lửa vẽ sẵn: đã XOÁ lửa trong `luyen-tap.png` (vùng xoá y < ~98 trong khung chậu) và gắn lửa động qua `EMIT` (ox 0,526 / oy 0,32). Chậu lửa núi lửa (`R12.chauLua1-3`) và 2 chậu trên tế đàn vẫn là ảnh vẽ sẵn + quầng sáng, chưa đổi.
- Lửa chung (`drawFx` k = 'fire'): đổi khung 11 khung/giây, nhịp to nhỏ + quầng sáng nhấp nháy. Đuốc `duoc1/2` lửa to hơn (r 0,78).
- 4 chậu lửa bục: 3 ngọn lệch pha chồng nhau (0,62 / 0,62 / 0,84) cho lấp đầy lòng chậu.
