# Prompt giao việc: CÂU CÁ (NPC Ngư phủ)
Dán nguyên khối dưới đây cho Claude ở phiên mới.

```
Làm tiếp game Booga's Tribe Adventure: repo https://github.com/ngokhanhno01-dev/thu-than-gioi, nhánh the-gioi-mo.
Đọc CLAUDE.md, BAN_GIAO_TOM_TAT.md và PROMPT_CAU_CA.md trước. Trả lời mình bằng tiếng Việt, ngắn gọn.

VIỆC: chức năng CÂU CÁ ở NPC Ngư phủ (hiện NPC mới đứng ở quảng trường, chưa có gì). NPC này quan trọng.

MÌNH ĐÃ CHỐT:
- Kéo cá kiểu B: giữ / nhả nút để giữ thanh lực trong vùng xanh, cá hiếm thì khó hơn.
- Cá dùng để NẤU ĂN và CHẾ THUỐC.
- Sau này có ĐẢO RIÊNG: người chơi thả cá vô hồ để sinh lời Vỏ Sò (chưa làm bây giờ, nhưng dữ liệu cá phải thiết kế để thêm được, không phải làm lại).

VIỆC CỦA PHIÊN NÀY, theo thứ tự, mỗi bước mình duyệt rồi mới sang bước sau:
1. Đề xuất bảng cho mình duyệt: cần câu (mấy bậc), mồi (mấy loại), cá theo từng vùng (cá thường / hiếm), cá nào nấu món gì, chế thuốc gì.
2. SOẠN PROMPT để mình đem đi vẽ: cần câu, mồi, sprite sheet cá, hiệu ứng cần thiết (phao, gợn nước). Chưa code trước khi mình đưa ảnh, trừ khi mình bảo dùng ảnh tạm.
3. Code câu cá cơ bản (đứng sát nước thì có nút Câu, thả, chờ cắn, kéo kiểu B, cá vào balo).
4. Cá theo vùng + món ăn + thuốc.
5. Thanh kinh nghiệm + cây nâng ở Ngư phủ, bố cục GIỐNG màn Khai Thác (khaithac.js): ô chọn ở hàng trên, nhánh xếp thẳng hàng, gọn, dễ hiểu.

LƯU Ý:
- Bám phong cách prompt trong PROMPT_THONG_THAO.md (pixel art vẽ tay, bộ lạc tiền sử, viền nâu đậm, nền magenta #FF00FF); sprite sheet ghi rõ số khung, cỡ ô, hướng cá.
- Đọc trước: nhat.js (cách nhặt / công cụ / độ bền), thuoc.js + THIET-KE-THUOC.md, THIET-KE-MON-AN.md, CHO-TIEU-NGUYEN-LIEU.md.
- Phần nào mình chưa chốt thì hỏi, đừng tự quyết.
```
