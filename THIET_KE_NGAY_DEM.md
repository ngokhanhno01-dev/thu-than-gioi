# THIẾT KẾ: NGÀY ĐÊM + THÚ TINH ANH (bản đề xuất 14/12/2026, CHỜ NGƯỜI DÙNG DUYỆT)

> Mọi số là ĐỀ XUẤT, chỉnh khi duyệt. Chưa viết code. Làm theo bước (mục 6), mỗi bước một phiên, người dùng duyệt trong game rồi mới sang bước sau.

## 1. Chu kỳ ngày đêm
- 1 ngày game = **24 phút thật**, tính theo đồng hồ chung `gio = (Date.now()/1000 % 1440) / 1440` (0 → 1) để sau này online ai cũng thấy cùng giờ, không lưu theo người chơi.
- Chia pha (có chuyển dần, không nhảy): **Ngày** 11 phút → **Hoàng hôn** 2 → **Đêm** 9 → **Bình minh** 2.
- Cửa sổ thú tinh anh = pha **Đêm** (+ hoàng hôn / bình minh là lúc chúng hiện dần / tan dần).
- Có hàm `window.GAME.gio()` trả `{ pha, t, toi }` (`toi` = 0..1 độ tối) cho `game.js`, `thu.js`, UI dùng chung.
- Nút TẠM "Đổi giờ" (cạnh nút Thời tiết / Thể lực -50) để test, xoá khi duyệt.

## 2. Hình ảnh ban đêm (dịu, không chói / không đen kịt)
- Một lớp tối phủ màu xanh tím nhạt, độ tối tối đa ~55% (vẫn nhìn rõ đường), vẽ ở độ phân giải 1/4 rồi phóng to cho mềm và nhẹ máy.
- **Đục sáng** quanh nguồn lửa bằng ánh sáng cộng (có sẵn `glowSpr`): đuốc đường, chậu lửa quảng trường, 4 chậu lửa bục, lửa trại, lò rèn / bếp của NPC, vòng ma pháp bục + người chơi (vòng sáng nhỏ).
- Quảng trường: ban đêm sáng hơn hẳn bên ngoài (đuốc + lửa bật hết) = cảm giác "làng an toàn".
- Màu theo vùng (cùng mức tối, khác sắc): Đồng Cỏ xanh dương, Rừng Rậm lục thẫm, Đầm Lầy lam xanh + đom đóm, Sa Mạc tím lạnh, Núi Tuyết xanh băng (ít tối nhất vì tuyết phản sáng), Núi Lửa gần như không tối (dung nham tự sáng, chỉ ám đỏ).
- Bồ câu / chim ban đêm: bồ câu quảng trường ngủ (đứng im), có thêm dơi / đom đóm ở các vùng ngoài (ghi chú còn nợ ở `THIET_KE_MAP.md`).

## 3. Ảnh hưởng tới gameplay (nhẹ, khớp hệ thể lực + thời tiết đang có)
| Vùng | Đêm |
|---|---|
| Quảng trường | An toàn, không đổi. |
| Mọi vùng ngoài | Thể lực mất nhanh hơn x1,25 (cộng dồn với thời tiết như hiện tại). Vòng sáng trại lửa hồi thể lực như cũ + **thú tinh anh không vào vòng sáng** (xem mục 4). |
| Sa Mạc | Đêm lạnh: dùng lại debuff Lạnh có sẵn (`db.lanh`), đứng lửa trại thì sạch. |
| Núi Lửa | Không đổi thể lực (nóng quanh năm), chỉ tăng tinh anh. |
- Thú thường ban đêm: nhóm hiền (Cừu, Nai…) **ngủ** (đứng im, tầm phát hiện giảm một nửa); nhóm hung giữ nguyên. Không đổi chỉ số thú thường.
- Boss tế đàn: ban đêm +15% công, rớt thêm 1 ô vật phẩm (tuỳ chọn, mục 7).

## 4. Thú Tinh Anh
**Là gì:** bản "thủ lĩnh" của thú thường, **chỉ xuất hiện ban đêm**, mỗi loài thú thường có một bản tinh anh cùng hình dáng (phóng 1,25x) + quầng sáng nhận biết.

**Xuất hiện:**
- Lúc hoàng hôn, mỗi ĐÀN có **40% khả năng** sinh 1 con tinh anh (tối đa 1 / đàn), đứng giữa tâm đàn, các con thường đứng quanh (đúng quy tắc đàn 4-5 con đã chốt).
- Giữa đêm không hồi sinh ngay: tinh anh chết thì đàn đó **không có tinh anh nữa tới đêm sau** (chống cày).
- Bình minh: con còn sống tan thành khói trong 5 giây (không đuổi nữa); đang đánh nhau dở thì được thêm tối đa 15 giây.
- Quảng trường và sân tế đàn không có tinh anh. Đồng Cỏ có (vùng làm thử, xem bước 4).

**Chỉ số (so với thú thường cùng loài):** HP x4, công x1,5, thủ x1,3, tốc chạy x1,1, to x1,25. Thú vùng cao bậc thì cùng hệ số, số gốc đã tăng theo bậc nên tự mạnh hơn.

**Kỹ năng:** giữ kỹ năng gốc của loài nhưng **CD giảm 25%** + thêm 1 tính chất "tinh anh" theo vai trò:
- Công tầm gần: kỹ năng có thêm đẩy lùi + báo hiệu to hơn 0,3 giây (dễ né, người chơi học được).
- Công tầm xa: bắn 2 đợt thay vì 1.
- Hỗ trợ: mỗi 10 giây hồi 10% HP cả đàn, nhưng **chết con hỗ trợ trước là phế hết** (thành mục tiêu ưu tiên).
- Mọi tinh anh: khi bị đánh, thú thường trong đàn được +20% công (thủ lĩnh hú gọi) — đánh tinh anh tức là đánh cả đàn.

**Nhận biết:** quầng sáng dưới chân + hào quang màu theo vùng (Đồng Cỏ xanh ngọc, Rừng Rậm lục, Đầm Lầy tím, Sa Mạc vàng cam, Núi Tuyết xanh băng, Núi Lửa đỏ), tên vàng "Tinh Anh · <tên loài>", hiện trên mini-map bằng chấm sáng nhấp nháy.

**Lối thoát (để không bực):** tinh anh **không đuổi vào vòng sáng trại lửa và quảng trường**; ra khỏi vùng đàn quá 25 ô thì bỏ cuộc và về tâm đàn (hồi đầy máu).

**Phần thưởng:**
- KN x5 so với thú thường cùng loài.
- **Tinh Hoa** (vật liệu mới, 1 - 2 viên / con, chắc chắn rớt): dùng chế tạo / nâng cấp ở Thợ rèn, Thợ may (nối vào `CHE-TAO.md`, chi tiết công thức để bước sau).
- **Trứng Tinh Anh**: 8% / con (trứng thường vẫn rớt như cũ). Nở ra thú cưng **phẩm cao**: chỉ số +10% (số hiển thị riêng, tên có chữ "Tinh Anh"). Đề xuất đây là điểm hấp dẫn chính của cả cơ chế.
- Chết bởi tinh anh: phạt KN như hiện tại, không thêm phạt.

## 5. Hiệu năng / kỹ thuật (ghi để làm đúng chỗ)
- Lớp tối: canvas phụ 1/4 độ phân giải, vẽ 1 lần / khung, `destination-out` + gradient tròn cho từng nguồn sáng; chỉ tính nguồn sáng trong khung nhìn.
- `thu.js`: thêm cờ `tinhAnh` trên con của đàn, hệ số nhân chỉ số trong bảng CHỈ SỐ (`THEM-CHI-SO.md`), spawn / despawn gắn với `gio().pha`; dùng hạt giống theo (ngày game, đàn) để mọi người cùng thấy tinh anh giống nhau khi lên online.
- Không đụng mặt nạ va chạm, không đổi bản đồ.

## 6. Kế hoạch từng bước (mỗi bước một phiên, duyệt rồi mới làm tiếp)
| Bước | Việc | Trạng thái |
|---|---|---|
| 1 | Đồng hồ ngày đêm + lớp tối chung + nút tạm "Đổi giờ" | chưa |
| 2 | Ánh sáng: đuốc, chậu lửa, lửa trại, bục, vòng sáng người chơi | chưa |
| 3 | Màu theo vùng + thể lực đêm x1,25 + Lạnh ở Sa Mạc + thú hiền ngủ | chưa |
| 4 | Thú tinh anh LÀM THỬ ở Đồng Cỏ (spawn, chỉ số, quầng sáng, tan lúc bình minh) | chưa |
| 5 | Kỹ năng tinh anh + hú gọi đàn + lối thoát vòng sáng | chưa |
| 6 | Mở ra 5 vùng còn lại + phần thưởng (Tinh Hoa, Trứng Tinh Anh) | chưa |
| 7 | Cân chỉ số, boss ban đêm, đom đóm / dơi | chưa |

## 7. Chờ người dùng chốt (mặc định đã ghi sẵn ở trên)
1. 24 phút / ngày (đêm 9 phút) có hợp không, hay muốn đêm dài hơn?
2. "Thú tinh anh" = bản thủ lĩnh chỉ ban đêm như trên, hay bạn nghĩ tới thứ khác (ví dụ thú hiếm xuất hiện cả ngày)?
3. Trứng Tinh Anh cho thú cưng phẩm cao +10% có ổn không (ảnh hưởng cân bằng lâu dài)?
4. Boss ban đêm mạnh hơn: làm hay bỏ?
