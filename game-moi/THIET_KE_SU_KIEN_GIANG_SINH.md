# THIẾT KẾ SỰ KIỆN GIÁNG SINH (04/12/2026)

Trạng thái: MỚI LÊN KẾ HOẠCH, chưa viết code. Mục có chữ [CHỜ CHỐT] là số/ý mặc định mình đề xuất, người dùng chưa xác nhận.

## 1. Tóm tắt
- Boss Ông Già Noel (1 HP) xuất hiện 12 lần/ngày ở map Tuyết Nguyên. Hạ nó rớt 1 item Bông Tuyết.
- Nút Giáng Sinh ở sảnh mở bảng đổi quà bằng Bông Tuyết.
- 6 phần quà: Thú Tuần Lộc (độ hiếm EVENT), Sách kỹ năng "Giáng Sinh Vui Vẻ", Skin Giáng Sinh Nam, Skin Giáng Sinh Nữ, Danh hiệu "Giáng Sinh Vui Vẻ", Khung UI chiến đấu Giáng Sinh.

## 2. Lịch xuất hiện (dùng lại cách của 103-boss-than-the-gioi.js)
- Giờ Việt Nam (UTC+7), tính từ HẠT GIỐNG (ngày VN + số lượt) nên mọi máy thấy cùng một lịch, không cần server.
- 12 lượt/ngày = mỗi 2 tiếng một lượt; giờ chính xác trong khung 2 tiếng lấy ngẫu nhiên từ hạt giống. [CHỜ CHỐT]
- Mỗi lượt Ông Già Noel có mặt 10 phút. [CHỜ CHỐT]
- Chỉ xuất hiện ở Tuyết Nguyên (soVung 1, slug tuyet-nguyen). Khi đến giờ, thông báo nổi cho người đang online ("Ông Già Noel xuất hiện ở Tuyết Nguyên!").
- Ngày bắt đầu / kết thúc sự kiện: [CHỜ CHỐT]. Ngoài khoảng đó, boss và nút sự kiện ẩn (nút đổi quà vẫn mở thêm vài ngày để đổi nốt).

## 3. Boss 1 HP
- Mỗi người chơi tự đánh được 1 lần mỗi lượt, hạ là nhận 1 Bông Tuyết (không tranh nhau 1 con). [CHỜ CHỐT]
  Lý do: nhóm ~10-16 người, nếu chỉ 1 người nhận mỗi lượt thì phần lớn không bao giờ đủ đổi quà.
- Thưởng thêm cho 3 người đầu (nếu làm kiểu chung có server): xem mục 8.
- Hạ boss trong trận thường của game (đánh 1 đòn là chết), không mất thú, không trừ gì của người chơi.

## 4. Vật phẩm và bảng đổi quà (giá là SỐ MẪU, [CHỜ CHỐT])
Tối đa nhận được: 12 lượt x số ngày sự kiện. Với 12 ngày = 144 Bông Tuyết nên giá cần để người chơi phải chọn món, không đổi hết được trong vài ngày.
| Quà | Giá mẫu |
|---|---|
| Skin Giáng Sinh Nam (`giang-sinh-nam`) | 15 |
| Skin Giáng Sinh Nữ (`giang-sinh-nu`) | 15 |
| Khung UI chiến đấu Giáng Sinh | 20 |
| Danh hiệu "Giáng Sinh Vui Vẻ" | 25 |
| Sách kỹ năng "Giáng Sinh Vui Vẻ" | 40 |
| Thú Tuần Lộc (hệ Tuyết, độ hiếm EVENT) | 60 |
Mỗi món đổi 1 lần / tài khoản (trừ Sách và Thú: theo luật hiện hành của game).

## 5. Bảng ảnh đã có (người dùng gửi 04/12/2026) và nơi dùng
Nền ảnh gốc: magenta #FF00FF (riêng VFX nền xanh lá #00FF00) -> PHẢI tách nền thành trong suốt trước khi đưa vào repo.
| Ảnh gốc | Kích thước | Dùng cho | Tên file đề xuất (trong game-moi/) |
|---|---|---|---|
| Ông Già Noel | 1312x1199 | Boss (sprite quái, thu nhỏ theo chuẩn quái 128x128 / ảnh trận) | `su-kien-noel/boss-noel.png` |
| Thú Tuần Lộc 3 dạng | 1672x941 | Thú event, 3 giai đoạn tiến hóa (cắt 3 ảnh) | `su-kien-noel/loc-1.png`, `loc-2.png`, `loc-3.png` |
| Sách kỹ năng | 1254x1254 | Icon sách trong Balo | `su-kien-noel/sach-gsvv.png` |
| VFX 6 khung (lưới 3x2) | 1536x1024 | Hiệu ứng kỹ năng Giáng Sinh Vui Vẻ (cắt 6 khung) | `su-kien-noel/fx-gsvv-1..6.png` |
| Icon nút sự kiện | 1254x1254 | Nút Giáng Sinh ở sảnh | `su-kien-noel/nut-su-kien.webp` |
| Icon Bông Tuyết | 1254x1254 | Icon item | `su-kien-noel/bong-tuyet.png` |
| Khung bảng sự kiện (có nút X) | 1536x1024 | Khung bảng đổi quà | `su-kien-noel/khung-su-kien.webp` |
| Bộ khung nút/thanh (7 mảnh) | 1536x1024 | Nút Đổi, thanh giá, ô quà (cắt từng mảnh) | `su-kien-noel/ui-*.webp` |
| Danh hiệu | 2172x724 | Ảnh danh hiệu (chuẩn cũ 640x240, tỉ lệ khác nhẹ) | `danh-hieu/img-title-giang-sinh.webp` |
| Khung UI chiến đấu | 1774x887 | Khung thông tin thú trong trận (79-khung-ui.js) | `khung/khung-giang-sinh.webp` + `icon-giang-sinh.webp` |

LƯU Ý khung UI chiến đấu: hệ thống hiện tại (79-khung-ui.js) dùng canvas 1622x483 (tỉ lệ ~3.4:1), còn ảnh mới là 1774x887 (2:1). Cần cắt/cân lại tỉ lệ và đo lại tọa độ các ô (vòng Rank, tên, khiên, máu, tốc độ, Lv, hệ, độ hiếm) cho khung này. Đây là bước tốn công nhất của phần ảnh.

Skin Giáng Sinh Nam/Nữ: ĐÃ CÓ trong repo (`64b-chon-nhan-vat.js`, `nhan-vat/nam|nu/giang-sinh-*`), chỉ cần mở khóa bằng `TTGNHANVAT.moKhoa`.

## 6. Quy tắc bắt buộc của repo khi thêm ảnh
- Mỗi lần thêm/sửa ảnh: chạy `python3 tools/gen-tai-truoc.py` và commit `game-moi/tai-truoc.json` cùng lúc.
- Tăng tên cache trong `pwa-moi-sw.js` (`ttg-moi-vNN`).
- `node --check` trước khi commit.
- Claude không đẩy được file ảnh nhị phân qua công cụ GitHub: người dùng tải ảnh lên repo (hoặc Claude đưa file đã xử lý để tải về rồi người dùng upload), sau đó Claude làm phần code + `tai-truoc.json`.

## 7. Các bước làm (mỗi bước một commit, đẩy ngay)
- B0. Xử lý ảnh: tách nền, cắt mảnh, đổi tên/cỡ theo mục 5, đưa file để người dùng upload vào repo.
- B1. Lõi sự kiện: lịch theo hạt giống, boss xuất hiện ở map Tuyết Nguyên (89-tham-hiem-map.js), đánh 1 HP, rớt Bông Tuyết, thông báo nổi, đếm Bông Tuyết.
- B2. Nút Giáng Sinh ở sảnh + bảng đổi quà (khung sự kiện, ô quà, giá).
- B3. Quà dễ: 2 skin (`moKhoa`), danh hiệu (thêm vào LIST của 76-admin-danh-hieu.js, cs là SỐ MẪU), khung UI chiến đấu (79-khung-ui.js).
- B4. Thú Tuần Lộc: độ hiếm EVENT mới (chữ cầu vồng như SR "Đặc biệt", xem chú thích trong 54-thu-than.js), 3 dạng tiến hóa, hệ Tuyết, cách trao thú.
- B5. Sách kỹ năng "Giáng Sinh Vui Vẻ": sát thương 200%, gây hiệu ứng Lạnh (giảm tốc đánh), hồi máu + hút máu; VFX 6 khung; nối với hệ buff (56c-buff.js) và hiệu ứng trận. Cần kiểm tra hệ thống đã hỗ trợ hút máu/làm chậm tốc đánh chưa.
- B6. Thử nghiệm, chỉnh số, dọn.

## 8. Luật Firebase và danh hiệu
- Danh hiệu hiện bị chốt bằng `^(admin|vip[1-7]|top[1-3])$` trong nhiều chỗ của `RTDB_RULES_V8.json` (chat, mapPres, mapChat, adminTitles, titleSel). Thêm danh hiệu mới = sửa các chỗ đó rồi người dùng dán lại luật vào Firebase Console. Chưa dán thì danh hiệu mới chỉ thấy ở máy của chính người chơi (game vẫn chạy bình thường).
- Nếu sau này muốn boss chung "ai nhanh thì được": cần nhánh Firebase mới + giao dịch (transaction) + dán luật; hiện chọn phương án mỗi người tự đánh nên KHÔNG cần.
- Vật phẩm/skin lưu ở máy (localStorage) nên người rành kỹ thuật có thể gian lận; chấp nhận với nhóm bạn quen.

## 9. Việc người dùng cần chốt
1. Ngày bắt đầu và kết thúc sự kiện.
2. Mỗi người đều đánh được (mặc định) hay chung 1 con "ai nhanh nhất".
3. Giá đổi quà (mục 4) và thời gian boss có mặt mỗi lượt.
