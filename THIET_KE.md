# THẾ GIỚI MỞ - Bản thiết kế (ghi lúc thảo luận 04/12/2026)

## Ý tưởng chung
Sinh tồn + RPG + săn thú + nuôi thú trong thế giới mở, nhìn 3/4 từ trên xuống.
Khoảnh khắc vui nhất: **đánh thú bằng tay, né vòng cảnh báo rồi phản công** (kiểu Soul Knight).
Làm lại từ đầu trên nhánh trống này. Code/luật/chỉ số cũ lấy từ nhánh `main` khi cần.

## Chiến đấu (làm trước)
- Thú ra đòn có 4 nhịp: **cảnh báo (vòng đỏ đầy dần) -> ra đòn -> HỞ -> nghỉ rồi chọn đòn mới**.
- Cảnh báo 0,7-1,5 giây (điện thoại nên không quá nhanh). Đòn càng mạnh thì cảnh báo và hở càng lâu.
- Dạng vùng: tròn, quạt, đường thẳng, nhiều vòng nhỏ.
- Thú cấp cao khó hơn bằng cách nối đòn, không tăng sát thương.
- Người chơi **tự bấm nút đánh** trong lúc thú hở. Ngoài lúc hở, thú chịu ít sát thương hơn.
- Nút điều khiển: cần trái; phải gồm nút Đánh (to nhất), nút Lăn (lộn), nút Kỹ năng.
- **Nút lăn:** quãng 2-3 thân người, ~0,3s, miễn sát thương ~0,2s giữa lúc lăn, hồi chiêu ~1s (hoặc 2 lần lăn rồi hồi), lăn theo hướng cần, không đẩy cần thì lăn lùi. Bấm sớm lúc còn hồi chiêu vẫn được nhớ lệnh.
- Để sau: lăn xuyên qua đòn đúng lúc thì được thưởng.
- Đòn ném bóng/đút trái cây thu phục dễ thành công hơn khi thú đang hở.

## Thú nuôi
Thú đi theo tự đánh theo ưu tiên: chủ đánh ai thì đánh người đó; chủ không đánh thì đánh kẻ gây sát thương cho chủ; có nút gọi về, nút chọn thái độ (Tấn công / Chỉ bảo vệ). Thú cũng ăn đòn nếu đứng trong vòng đỏ.

## Cứ điểm hàng tuần (giai đoạn sau)
Mỗi tuần 1 ngày, cứ điểm "op" xuất hiện ở tàn tích cổ, map riêng, tranh nhau farm nguyên liệu rồi xây nhà; nhà có ranh giới riêng, đồ vào kho chung của đội. Khung giờ 20h-22h, 21h30 bật PvP. Cần máy chủ riêng (Firebase không đủ), nên làm sau cùng, chỉ làm khi săn/nuôi thú đã cuốn.

## Thứ tự làm
1. Bãi thử: nhân vật + nền cỏ + cần điều khiển + nút lăn + nút đánh + camera đi theo.
2. Một con thú có vòng cảnh báo và nhịp hở.
3. Mở rộng map, thêm vùng, thêm thú.
4. Thu phục/nuôi thú, tiến hóa.
5. Cứ điểm và PvP.

## Map
- Cách làm: **tilemap (ô nền nhỏ) + vật trang trí rời + vài ảnh vẽ tay cho điểm nhấn**. Không dùng ảnh liền khổng lồ (nặng RAM, lag như bản cũ).
- Nền ~64x64 px, map là bảng số; mép giữa các loại nền pha trộn bằng mặt nạ mềm trong code (không vẽ ô chuyển tiếp).
- Lớp va chạm là lưới thưa 32 px, tách khỏi ảnh; làm công cụ tô bằng ngón tay.
- Chỉ vẽ những gì đang lọt vào màn hình; khóa zoom hẹp (~0,7-1,5).
- Hình dạng: một đảo lớn, làng an toàn ở giữa, 6 vùng xếp vòng ngoài, ranh giới là sông/vách đá/hẻm:
  1. Đồng cỏ quanh làng (thú hiền)
  2. Rừng rậm (thú lao thẳng)
  3. Đầm lầy / bờ nước (vùng độc)
  4. Sa mạc / vách đá (đòn vòng tròn lớn)
  5. Núi tuyết (đòn nối đòn, mặt băng)
  6. Núi lửa / tàn tích (boss)

## Phong cách hình ảnh
- **Dịu, trầm, không chói** (bản cũ bị người test trên FB chê chói). Bão hòa thấp, độ sáng vừa, không trắng tinh/đen tuyền.
- Chỉ 3 thứ được nổi bật: vòng cảnh báo đỏ, nhân vật, vật nhặt/tương tác.
- Núi lửa: dung nham đỏ nâu sẫm để không lẫn với vòng cảnh báo.
- Vòng cảnh báo có viền sáng để nổi trên mọi nền.
- Có thể hạ độ bão hòa/sáng của nền bằng code khi chạy.

## Nhân vật
- Chibi nét mềm kiểu Soul Knight, nhân vật sinh tồn sơ khai: **để trần, quần da, dây quấn tay, chân đất, TAY KHÔNG** (vũ khí là ảnh riêng gắn vào tay bằng code).
- Bảng tư thế gồm 4 cột x 5 hàng: đứng yên (2), chạy (4), lăn (4), đánh tay không (3), bị trúng đòn (1). Nền magenta #FF00FF để tách.
- Hướng: ngang (đã có) / trước (đã có) / sau (**còn thiếu**). Hướng trái = lật ngang bản phải.
- Hiệu ứng (vệt chém, tia sáng) vẽ bằng code, không vẽ trong sprite.
- Ảnh gốc: nhân vật ngang + trước + bảng ô đất vùng đồng cỏ (do bạn đã nhờ GPT vẽ), cần tải lên repo, thư mục `assets/`.

## Việc còn lại / cần làm tiếp
- [ ] Vẽ hướng SAU cho nhân vật (câu lệnh: như hướng trước, đổi thành "viewed from BEHIND, back toward the camera, face not visible", chạy "away from the camera").
- [ ] Tải ảnh nhân vật (ngang, trước, sau) và bảng ô đất lên `assets/`.
- [ ] Cắt ô đất, kiểm tra đường nối; làm mờ mép hoặc vẽ lại ô nào lộ nối.
- [ ] Căn lại các khung sprite theo đường chân.
- [ ] Dựng bãi thử (mục 1 ở trên).
- [ ] Vẽ bảng vật trang trí (cây, bụi, đá, hoa) cùng phong cách.
- [ ] Cân nhắc hạ độ bão hòa cỏ hàng đầu (hơi tươi).
- [ ] Bỏ vật to cố định (đá to, cụm hoa trắng, lá cam) khỏi ô nền để tránh lặp.
