# Thiết kế THÚ CƯNG (người dùng chốt 15/12/2026)

1. **Rơi trứng:** giết con nào rơi trứng con đó. Thú thường 10%, tinh anh 5%, boss 1%.
2. **Ấp:** thời gian theo VÙNG (càng cao càng lâu) và theo LOẠI (yếu / thường / mạnh, của thú thường và tinh anh; boss lâu nhất). Trứng boss cần thêm vật phẩm đặc biệt của vùng đó mới ấp được.
3. **Mang theo:** icon chân thú ở thanh dưới.
4. **Chiến đấu:** thú thu nhỏ còn 50% so với gốc, đi theo, đánh như bình thường vào mục tiêu người chơi đang tấn công. Người chơi bỏ chạy thì thú cưng vẫn đánh tới khi con kia bỏ cuộc chạy về nhà.
5. **Sức mạnh:** KHÔNG tính theo % Công của người. Dùng đặc tính + chỉ số riêng của loài, có cấp và lên cấp như nhân vật. Cấp khi nở theo vùng: Đồng Cỏ 1, Rừng Rậm 16, Đầm Lầy 31, Sa Mạc 46, Núi Tuyết 63, Núi Lửa 81.
6. **Phẩm chất:** F, E, D, C, B, A, S, SS, SSS, EX. Nở ra mới biết.
7. **Ảnh trứng:** 2 kiểu (thường, boss). Đồng Cỏ chỉ trứng thường; 5 vùng sau mỗi vùng 2 quả. Giữa trứng là vỏ trơn để trống (không khung tròn), ráp ảnh thật của thú (thu nhỏ) vào. Không vẽ ổ / bệ dưới trứng. Trứng tinh anh = trứng thường + viền sáng. Prompt: (prompt cũ đã xóa).
8. **Thứ tự:** làm TRỨNG trước (người dùng đang vẽ ảnh).

## Trạng thái
- **15/12/2026, TRỨNG RƠI + NHẶT (XONG, chờ duyệt trong game):** `rot.js` `roiTrung` (tỉ lệ ở `TRUNG_TL`), nhặt vào Balo (mỗi loài gộp 1 ô; tinh anh là vật riêng "(Tinh Anh)"). Ảnh `assets/trung/<id>[-ta].webp` ghép phần ĐẦU thú (người dùng duyệt), sinh bằng `python3 tools/ghep_trung.py` từ `tools/trung-goc.png`. Balo chưa lưu game nên tải lại là mất.
- **15/12/2026, ẤP TRỨNG (XONG, chờ duyệt trong game):** `aptrung.js`, 16/12 đổi: 3 ổ ấp RIÊNG ngoài map, lại gần ổ nào (mũi tên) thì mở màn của ổ đó; NPC Người nuôi thú cưng không còn mở ấp (tạm chào). Phút ấp `PHUT` theo vùng [yếu, thường, mạnh, boss] (người dùng duyệt), tinh anh x2; yếu/thường/mạnh = chia 3 theo cấp loài trong vùng. Nở ra thú vào `PET.ds` (chưa có màn xem). **Tỉ lệ phẩm TẠM** (F 30, E 22, D 16, C 12, B 9, A 5,5, S 3, SS 1,6, SSS 0,7, EX 0,2), chờ người dùng chốt. Vật phẩm ấp trứng boss: người dùng dặn làm sau.
- **15/12/2026, MÀN THÚ CƯNG (XONG, chờ duyệt):** `thucung.js`; con đang mang = `PET.mang` (chưa đi theo). Nút "Nhận thú thử" là TẠM.
- **Bước kế:** thú đi theo đánh.

**Chưa chốt:** thời gian ấp cụ thể, vật phẩm ấp trứng boss của từng vùng, hệ số chỉ số theo phẩm và tỉ lệ ra phẩm.
