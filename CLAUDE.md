# Booga's Tribe Adventure (tên cũ: Thú Thần Giới; nhánh `the-gioi-mo`)

Trả lời người dùng bằng tiếng Việt, ngắn gọn. Trước khi làm gì, đọc `BAN_GIAO_TOM_TAT.md` (ngắn: cách đẩy file, sở thích, lỗi hay gặp, bản đồ file, việc đang làm). Đang làm thú cưng thì đọc thêm `VIEC_TIEP.md`.

**TIẾT KIỆM QUOTA (người dùng hết quota rất nhanh):**
- KHÔNG đọc nguyên `game.js` (~320 KB), `thu.js` (~245 KB). Dùng `grep -n` rồi `sed -n 'A,Bp'` hoặc `view_range`, tối đa ~150 dòng mỗi lần.
- Clone nhẹ (`--depth 1 --filter=blob:none --sparse`, bỏ `assets/`, luôn `-q`); repo ~716 MB. Lệnh chính xác: `BAN_GIAO_TOM_TAT.md` mục 1.
- Chỉ đọc file của việc đang làm; không xem ảnh khi không cần. Bảng trạng thái giữ mỗi ô vài dòng.

**Đẩy file:** `git` trong bash với token người dùng gửi trong chat (clone, sửa, 1 commit, push). KHÔNG dùng GitHub MCP đẩy từng file. Không ghi token vào file / commit. Chưa có token thì xin.

**Quy tắc cứng:**
- Tế đàn: mặt nạ va chạm phủ kín như `platBlocked` + vẽ dải ngang 12 px; test đi vòng và đi thẳng vào trước khi báo xong. Chi tiết `LOI-TE-DAN.md`.
- Ổ khóa: luôn dùng `assets/ui/nut-o-khoa.png` (tối `rgba(0,0,0,0.45)` + ổ khóa giữa ô cỡ 0,62 x cạnh ô; mẫu ở `balo.js`, `trangbi.js`, `game.js`). Không tự vẽ, không xin ảnh mới.
- Đổi PNG map / npc / trang bị xong chạy `python3 tools/nen_webp.py` (game nạp .webp).
- Thú cưỡi mới: `HUONG-DAN-THEM-THU-CUOI.md`. VFX / kỹ năng thú vùng: `HUONG-DAN-THEM-THU.md`. Cắt ảnh thú: `HUONG-DAN-CAT-ANH.md`.
