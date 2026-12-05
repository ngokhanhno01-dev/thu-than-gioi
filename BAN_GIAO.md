# BÀN GIAO (cập nhật 05/12/2026)

## Quy ước làm việc
- Làm lại từ đầu trên nhánh `the-gioi-mo`. Chỉ lấy code/luật/chỉ số cũ từ `main` khi thật cần.
- Sửa cái mới thì **bỏ cái cũ**, không giữ file cũ cho rối.
- Nhân vật: dùng `assets/nhan-vat/troc.png` (bản trọc) để làm; `goc.png` chỉ để tham khảo.
- Nhân vật **không còn trước/sau**: chỉ còn hướng ngang (lật gương cho trái/phải).
- Nút điều khiển: cần trái; phải gồm **Đánh, Lăn, Đỡ** (+ Kỹ năng theo THIET_KE.md).
- Ảnh trong `assets/` là bảng cần cắt, không dùng nguyên tấm.
- Tone dịu, không chói (xem THIET_KE.md). Màu được hạ khi nạp ảnh, chỉnh ở hằng `MUTE` trong `game.js`.

## Lỗi hay gặp ở nhân vật (phải tránh)
1. Vũ khí không nằm trong tay.
2. Sai tư thế.
3. Bị lem (viền hồng sót, viền răng cưa).
4. Phần nhấp nhô khi thở bị vết cắt.
5. Đứng yên mà nhân vật nhích qua trái/phải.

## Nhịp thở (nhân vật)
Từ bụng xuống chân nằm im; từ bụng lên nhấp nhô nhẹ (co giãn cả phần trên quanh điểm bụng, không cắt sprite).

## Thứ tự làm
1. **Quảng trường trung tâm** ← xong.
2. **Thêm vật vào quảng trường** ← xong (`vat-quang-truong*.png`).
3. Thêm NPC đứng yên (`npc-dan-lang.png`, không chức năng).
4. Thêm nhân vật + chức năng (Đánh/Lăn/Đỡ) để test.

## Trạng thái bước 1-2
- `index.html`, `style.css`, `game.js`: bản xem map. Kéo 1 ngón để đi, 2 ngón hoặc cuộn chuột để zoom (0,7–1,5), WASD/mũi tên để đi.
- Map 48x48 ô (64 px). Nền lưu theo đỉnh lưới, pha trộn mép bằng nhiễu trong code. Ảnh gốc `nen-quan-truong.png` (hàng 0 đá, 1 đất, 2 cỏ; chỉ dùng ô đầu mỗi hàng) và `diem-nhan-quang-truong.png` được cắt, làm liền mạch, hạ màu, xóa nền hồng ngay khi nạp (`groundTex`, `keyOut`), không cần file sinh sẵn.
- Đường đá xuống phía nam (cầu thang quay về phía nam), đường đất đông/tây.
- Bước 2: vật rời nằm trong bảng `OBJ_DEF` (game.js): cổng đuốc/cờ/biển ở đường nam, góc lửa trại + ghế, chợ bên trái, bảng tin + giếng + xe cỏ bên phải, đá/bụi ngoài rìa. Khung cắt từng vật ở `R1`/`R2` (px ảnh gốc, đo bằng tách vùng liền nhau). Vẽ xếp theo y, có bóng mờ dưới chân. Còn nhiều vật chưa dùng trong tấm 2 (nhà, tháp canh, tường, cổng đá, lò, rèn, ...) để dành cho các vùng sau.
- Chưa có lớp va chạm 32 px (làm cùng bước nhân vật).

## Trang bị (để ráp vào nhân vật, bước 4)
`toc.png`, `mat.png`, `giap.png`, `non.png`, `vu-khi.png` là các bảng lớp trang bị để ráp lên nhân vật trọc. Chưa dùng ở bước 1-2.

## Việc dọn còn lại (đợi bước 4)
- `assets/parts/nho/parts.js`, `tools/cat_atlas.py`, `tools/tach_lop.py`, `tools/xu_ly_parts.py` là của hệ ráp nhân vật cũ; xem lại khi làm nhân vật rồi giữ hoặc bỏ.
- `assets/bui-chay.png`, `assets/nen-dong-co.png`, `assets/vat-dong-co.png` chưa dùng (để dành cho vùng đồng cỏ).
