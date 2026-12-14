# Booga's Tribe Adventure (tên cũ: Thú Thần Giới; nhánh `the-gioi-mo`)

Trước khi làm gì, đọc `BAN_GIAO_TOM_TAT.md` (ngắn: cách đẩy file, sở thích, lỗi hay gặp, bản đồ file). KHÔNG đọc nguyên `BAN_GIAO.md` (111 KB, nhật ký cũ). `THIET_KE.md` chỉ đọc khi cần.
Trả lời người dùng bằng tiếng Việt, ngắn gọn.

**TIẾT KIỆM QUOTA (người dùng hết quota rất nhanh vì chuyện này):**
- KHÔNG đọc nguyên các file lớn: `game.js` (321 KB), `thu.js` (244 KB), `THEM-THU.md` (190 KB), `BAN_GIAO.md` (111 KB). Dùng `grep -n` rồi `sed -n 'A,Bp'` hoặc `view` với `view_range`, mỗi lần tối đa ~150 dòng.
- Clone nhẹ (`--depth 1 --filter=blob:none --sparse`, bỏ `assets/`, luôn `-q`); repo ~716 MB, đừng để tiến trình clone in ra. Cách làm chính xác ở `BAN_GIAO_TOM_TAT.md`.
- Chỉ đọc file kế hoạch của việc đang làm (vũ khí: mục bước hiện tại + bảng trạng thái). Không xem ảnh khi không cần.
- Bảng trạng thái giữ mỗi ô vài dòng; nhật ký chi tiết đẩy sang file riêng (vd `NHAT-KY-VU-KHI.md`).

**Đẩy file lên GitHub: dùng `git` trong bash với token người dùng gửi trong chat (clone, sửa, commit 1 lần, push). KHÔNG dùng công cụ GitHub MCP đẩy từng file (chậm, hết quota). Không ghi token vào file/commit.** Chưa có token thì xin người dùng.

**Lỗi hay gặp: nhân vật đi xuyên tế đàn.** Làm tế đàn mới phải dùng MẶT NẠ phủ kín như `platBlocked` (bục quảng trường), không chỉ vài chân chặn nhỏ; test đi vòng + đi thẳng vào trước khi báo xong. Xem `BAN_GIAO.md` mục "LỖI HAY GẶP: NHÂN VẬT ĐI XUYÊN TẾ ĐÀN". Quy trình: ĐẨY LÊN TRƯỚC, TEST SAU, mỗi lần đẩy cập nhật mục trạng thái.
**Tế đàn phải vẽ theo dải ngang 12 px (như bục quảng trường) để nhân vật không bị lún chân** + có mặt nạ va chạm. Xem `BAN_GIAO.md` mục "TẾ ĐÀN: VẼ THEO DẢI NGANG" và `THIET_KE_MAP.md` mục 2g.

**Thêm thú cưỡi mới: đọc `HUONG-DAN-THEM-THU-CUOI.md` (kiểu mới 4x4 theo mẫu ngựa thường, có tool đo + test). Chỉ còn Ngựa thường; 8 thú kiểu cũ đã xoá.**

**Thêm vũ khí mới (9 loại: khiên, kiếm, đao, rìu, búa, thương, cung, nỏ, boomerang): đọc `THEM-VU-KHI.md` (kế hoạch từng bước + bảng trạng thái ở cuối). Mỗi bước một phiên, người dùng duyệt mới sang bước sau.**

**Ảnh map / npc / trang bị: đổi PNG xong phải chạy `python3 tools/nen_webp.py` (game nạp .webp).**

**Ổ khóa: MỌI thứ liên quan khóa (ô Balo / Kho chưa mở, kỹ năng chưa mở, ô Khiên khi cầm Cung / Nỏ, ô / tính năng khóa mới sau này) đều dùng ĐÚNG ảnh `assets/ui/nut-o-khoa.png`, KHÔNG tự vẽ ổ khóa bằng code hay xin vẽ ảnh mới.** Cách vẽ ô khóa: tối đi `rgba(0,0,0,0.45)` + ổ khóa ở giữa cỡ 0,62 x cạnh ô (mẫu: `balo.js` dòng "ô khóa", `trangbi.js` ô Khiên, `game.js` kỹ năng chưa mở).
