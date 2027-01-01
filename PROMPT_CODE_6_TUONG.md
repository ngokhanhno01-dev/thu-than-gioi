# Prompt cho Claude làm tiếp: code 6 tướng mới

Làm trên repo `ngokhanhno01-dev/thu-than-gioi`, nhánh `thiet-ke-moi` (không đụng `main`). Mình sẽ gửi token riêng, không ghi token vào repo.
Trả lời tiếng Việt, ngắn gọn, mình dùng điện thoại.

Đọc trước: `CLAUDE.md`, `THIET_KE.md`, `LUAT_TOC.md` (bảng 6 tướng và kỹ năng ở cuối file), `PROMPT_6_TUONG.md`.

## Việc cần làm
Đưa 6 tướng vào game: Bóng vương (TT), Thánh nữ (HT), Hắc hổ vương (HT), Đại vu hồ ly (TT), Vũ nữ bóng trăng (HT), Mẫu thần cây đời (TT).
Kỹ năng thường và ★★★ làm đúng theo `LUAT_TOC.md`. Ảnh mình vẽ sẽ nằm ở `assets/units/goc4/<tộc>/`; con nào chưa có ảnh thì hỏi mình.

## BẮT BUỘC: tộc nhỏ
- Mỗi con thuộc 1–2 tộc nhỏ:
  - Bóng vương: Lính đánh thuê
  - Thánh nữ: Thánh điện
  - Hắc hổ vương: Giẫm đạp
  - Đại vu hồ ly: Bắt chước
  - Vũ nữ bóng trăng: Sương mù
  - Mẫu thần cây đời: Nở hoa
- **Mỗi Truyền thuyết phải có thêm 1 tộc nhỏ ĐỘC QUYỀN** (chỉ mình nó có, mốc 1), giống Đại tướng = Thống soái, Vua Sư tử = Chúa đàn, Nữ hoàng Rừng = Cổ thụ.
  - Cần làm cho: **Bóng vương, Đại vu hồ ly, Mẫu thần cây đời**.
  - Đề xuất tên và hiệu ứng cho mình DUYỆT trước khi code. Không trùng hiệu ứng tộc nhỏ hay chiêu đã có, buff phải nhìn thấy được trên sân.
- Thêm con vào tộc nhỏ thì xem lại các mốc có còn hợp lý không, cần đổi thì hỏi mình. Làm icon tộc nhỏ mới (`tools/ve_toc.py`).

## Cân bằng
- Truyền thuyết ★★★: với nhau 50/50, thắng Huyền thoại ★★★ 70/30, thắng ụ pháo 4 sao 90/10. Chỉnh bằng `TT3` trong `nhan.js`, giả lập rồi báo số thật.
- Đại vu hồ ly, Vũ nữ: khống chế bản thường phải ngắn.
- Không làm tộc nào lệch: đo thêm bằng `node tools/giala_doi.js` (45–55% so với Nhân).
- Đo lại tỉ lệ ra tướng ở máy quay khi số tướng bậc cao tăng.

## Xong thì
Chạy thử không lỗi, cập nhật `THIET_KE.md`, commit và push `thiet-ke-moi`.
