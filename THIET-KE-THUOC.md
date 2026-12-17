# THUỐC của Dược sư (17/12/2026, ĐÃ CODE, chờ duyệt trong game)
Code: `thuoc.js` (bảng 12 thuốc ở `DS`, tác dụng, màn Vạc Thuốc). Số liệu là TẠM.

**Người dùng chốt:** BẢNG công thức (như lò nung); không tốn Vỏ Sò, không Than; nguyên liệu khó (có đồ thú rơi + đồ nấu ăn); uống nhiều bình cùng loại thì CỘNG THỜI GIAN; hồi máu theo giây 2 phút (nhỏ 0,5%/s, lớn 1%/s); thể lực +100 ngay; có thuốc tăng KN và Vỏ Sò, không có Amber; bỏ hồi chiêu.
**Claude đặt (chưa duyệt rõ):** thuốc còn lại 5 phút / bình; giây chế; công thức; mức +30%; chống lạnh / nóng / khô ráo / dẻo dai / may mắn.
- Trạm: 3 vạc ở khu Dược sư (ảnh `map/quang-truong/vac-thuoc.webp`, bỏ vật trang trí cũ của Dược sư), dùng hàng chờ chung `chetao.js` (Nhận / Hủy / Lấy đồ).
- Buff thuốc không tính vào 4 ô buff món ăn. Chết thì mất.
- Ảnh: `assets/ui/thuoc-khung.webp`, `assets/vat-pham/thuoc-*.png` (tool `tools/cat_icon_thuoc.py`).
- TẠM: nút "Nhận đồ thử" trong màn Vạc Thuốc (hàm `thu`), xóa khi duyệt.
