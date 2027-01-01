# Luật làm tộc mới (người dùng chốt 31/12)

## Mục tiêu
- Thua mà không nản: người chơi nghĩ "mình chưa khai thác hết tộc này" và muốn chơi tiếp.
- Giữ chân bằng chiều sâu lối chơi, KHÔNG bằng quà (không thưởng chuỗi thua, không quà dỗ).
- Không tộc nào quá mạnh hay quá yếu; thắng thua do người chơi.

## Khung chung (lấy Nhân tộc làm chuẩn)
- 20 lính: 5 Thường, 5 Hiếm, 5 Sử thi, 3 Huyền thoại, 2 Truyền thuyết (người dùng chốt 01/01/2027).
- Mỗi vai (cận, xa, sát, đỡ, hỗ) phải có ít nhất 1 con Huyền thoại HOẶC Truyền thuyết. Áp dụng cho cả tộc làm sau.
- Vai x độ hiếm: mỗi tộc TỰ XẾP, không theo khuôn Nhân tộc (người dùng chốt 31/12). Truyền thuyết, Huyền thoại cận hay xa đều được. Đủ 5 vai (cận, xa, sát, đỡ, hỗ), vai nào cũng phải có con Thường (máy quay dựa vào đây).
- Chỉ số, mana: con nào trùng vai và độ hiếm với một con Nhân thì lấy theo con đó (`STATS` trong nhan.js); không trùng thì đặt riêng và cân bằng giả lập. 9 bị động, 9 chủ động.
- Ngoại lệ (người dùng duyệt 31/12): Thú nhân được +20% máu, công (`THU_K` trong tocnho.js).
- Tộc nhỏ: mốc riêng từng tộc; mỗi lính 1–2 tộc nhỏ; 1 tộc nhỏ độc nhất cho Truyền thuyết.

## Chất riêng và cân bằng
- Mỗi tộc một lối đánh, buff nhìn thấy được trên sân, không chỉ cộng chỉ số. Không chép tên/hiệu ứng tộc khác.
- Lính phải là người hoặc dạng người (đứng hai chân, giáp, vũ khí), nhìn khác hẳn quái trong vòng đánh quái.
- Mỗi buff có cách khắc chế bằng xếp đội hình hoặc đồ.
- Ngẫu nhiên không quyết định trận; mục tiêu chọn theo luật đoán được. Không lấy mất đồ/công sức đối thủ, không khống chế lâu.
- Mỗi tộc ít nhất 3–4 lối chơi; mỗi con hợp ít nhất 2 lối. Cách xếp quan trọng như chọn quân.
- Tổng kết trận chỉ ghi sự việc, không mách đáp án.
- **Người dùng chốt 31/12:** tộc mới chỉ cần cân với Nhân tộc (thước chuẩn) đạt khoảng 50/50 (45–55%), đo bằng `node tools/giala_doi.js` (đội hình mạnh). Không cần cân từng cặp tộc. Mỗi tộc có nút chung kiểu `THU_K`, `TL_K`. Lối chơi nào quá mạnh hoặc không bao giờ thắng thì sửa.

## Quy trình
Đề xuất tộc nhỏ -> người dùng duyệt -> kỹ năng -> prompt vẽ -> cắt ảnh -> code -> giả lập -> người dùng chơi thử.

## Chuẩn sheet lính (người dùng chốt 31/12) — thay chuẩn 4x2 tí hon
- Ảnh vuông 4x4: hàng 1 idle, 2 đánh thường, 3 kỹ năng, 4 VFX kỹ năng (không có nhân vật). KHÔNG vẽ hàng đi bộ: di chuyển = idle nhún bằng code.
- Chibi 2.5 đầu, vẽ như 48x48, 16 màu, nền #FF00FF. Mẫu: `assets/units/goc4/thu/sutu.png`.
- Mỗi con phải nổi bật, ngầu; lính từ Hiếm trở lên càng rõ. Prompt soạn đầy đủ từng con.
- Vẽ lại cả Nhân tộc lẫn Thú nhân (`PROMPT_NHAN.md`, `PROMPT_THU.md`).

## 6 con bổ sung cho 3 tộc hiện có (đã duyệt 01/01/2027, CHƯA làm kỹ năng, hình, code)
| Tộc | Sát thủ | Hỗ trợ |
|---|---|---|
| Nhân | Bóng vương (Truyền thuyết) | Thánh nữ (Huyền thoại) |
| Thú | Hắc hổ vương (Huyền thoại) | Đại vu hồ ly (Truyền thuyết) |
| Tinh linh | Vũ nữ bóng trăng (Huyền thoại) | Mẫu thần cây đời (Truyền thuyết) |

Khi code: thêm Truyền thuyết mới thì thêm hệ số `TT3` và đo lại tỉ lệ 50/70/90 (xem THIET_KE.md).

Kỹ năng đã duyệt (thường | ★★★). Prompt vẽ: `PROMPT_6_TUONG.md`.
- Bóng vương: cướp bóng địch công cao nhất (bóng đánh 100% sức, chủ bị câm, giảm nửa công; hết giờ bóng nổ) | cướp bóng toàn bộ địch, nổ dây chuyền.
- Thánh nữ: chia đều máu cả đội rồi hồi thêm, lượng hồi giáng thành cột sáng đánh địch | cả đội đầy máu, cột sáng khắp sân.
- Hắc hổ vương: đấu tay đôi với tướng mạnh nhất, hút máu, đánh nhanh gấp đôi; thắng thì tăng công trong trận, kéo con tiếp theo | xử lần lượt từng con, mỗi mạng hồi đầy máu.
- Đại vu hồ ly: hoá gà 2 địch mạnh nhất (nhận gấp đôi sát thương) + cầu lửa | cả sân hoá gà, 9 đuôi lửa quét.
- Vũ nữ bóng trăng: mê hoặc lính xa mạnh nhất bắn đồng đội (tốc đánh gấp đôi), chém hàng sau | cả hàng sau đánh lẫn nhau.
- Mẫu thần cây đời: đưa máu đội về mức 4 giây trước, rễ đâm gây sát thương bằng lượng vừa hồi | cả đội đầy máu, đầy mana, rễ đâm mọi địch.
