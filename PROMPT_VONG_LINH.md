# Prompt bàn giao: làm tiếp tộc Vong linh

Bạn làm tiếp game trong repo này, nhánh `thiet-ke-moi`. Đọc `CLAUDE.md`, `LUAT_TOC.md`, `THIET_KE.md`, `VONG_LINH.md` trước.
Người dùng làm trên điện thoại: trả lời tiếng Việt, ngắn gọn. Không ghi token vào repo.

## Đã xong
- `VONG_LINH.md`: 8 tộc nhỏ, Cổng âm (thay hũ linh hồn), xương khô từ cổng, 6 kỹ năng cổng. Mới là tài liệu, CHƯA có code, hình.

## Người dùng đã chốt
- Cổng âm giống ụ pháo Công binh (`uno.js`) nhưng chiếm 1 ô hàng chờ. Giết địch được hồn, đủ mốc lên 1★–4★.
- Mỗi vòng cổng cho 1 tướng ngẫu nhiên: 1★ Thường, 2★ Hiếm, 3★ Sử thi, 4★ Huyền thoại hoặc Truyền thuyết.
- Cổng thả xương khô vào sân. 4★ có Vua Xương (Skeleton King).
- Kỹ năng cổng vừa cho lợi về tướng vừa buff xương khô, giữ nhẹ tay.

## Còn chờ người dùng duyệt (hỏi một lần rồi làm)
- Bảng tộc nhỏ; mốc hồn 0/8/20/50; tỉ lệ 4★ 80/20; bảng kỹ năng; chỉ số xương khô.
- Claude tự hiểu: 4★ là 2 xương khô + 1 Vua Xương (không phải thêm vào 3 xương khô).

## Việc tiếp, theo thứ tự
1. Danh sách 20 lính (5 Thường, 5 Hiếm, 5 Sử thi, 3 Huyền thoại, 2 Truyền thuyết) theo `LUAT_TOC.md`, người hoặc dạng người; kỹ năng thường và ★★★. Chờ duyệt.
2. Prompt vẽ sheet 4x4 cho 20 lính, xương khô, cung thủ xương, Vua Xương; prompt cổng 1★–4★ (kiểu `PROMPT_U_NO.md`).
3. Người dùng gửi ảnh -> cắt (`tools/cat_sheet4.py`) -> code -> giả lập (`node tools/giala_doi.js`, cân với Nhân 45–55%) -> người dùng chơi thử.
4. Chú ý cân bằng: cổng 4★ vừa cho tướng vừa có xương khô và Vua Xương, dễ quá mạnh.
