# Thiết kế game làm thần (tên chưa đặt) — bản tóm tắt

Quy tắc: thiết kế xong toàn bộ mới bắt tay vào code.

## Đã chốt (ý tưởng gốc)
- Game chiến thuật online; người chơi là thần nuôi dưỡng tín đồ.
- Dân tự sống (auto); người chơi dùng điểm tín ngưỡng để ban phước, mở bản vẽ (chế đồ, phép, tu luyện), trị dịch bệnh, bồi dưỡng dân.
- Mở đầu chọn 1 giống loài.
- Đấu người chơi khác, trụ cuối cùng thì thắng.
- Thưởng tiền mua skin / buff bị động.
- Đấu thường với bot, đấu hạng online.
- Kiểu WorldBox: dân tự sinh tự diệt, tự làm mọi việc (kể cả xây đền, mở rộng); người chơi không xây dựng hay điều khiển, chỉ hỗ trợ từ trên cao (riêng thần phạt được đánh sang làng địch).

## Giống loài (đã chốt danh sách)
Cơ bản (chơi ngay):
| Loài | Mạnh | Yếu | Nguồn tín ngưỡng (đề xuất) |
|---|---|---|---|
| Nhân tộc | Học nhanh, thích nghi | Dễ chia rẽ, tà giáo | Đền thờ, lễ hội |
| Thú nhân | Đánh mạnh, sinh nhanh | Ăn nhiều, nổi loạn | Chiến thắng, săn bắt |
| Tinh linh | Phép mạnh, sống lâu | Sinh rất chậm | Rừng, thiên nhiên |
| Người lùn | Giáp, vũ khí, phòng thủ | Mở rộng chậm, phụ thuộc mỏ | Công trình, rèn đúc |
| Yêu tộc | Tu luyện, đột phá | Ít dân, yếu đầu trận | Đột phá cảnh giới |

Khóa, mở bằng điểm chiến thắng (làm sau): Vong linh, Thiên sứ, Long tộc, Ma tộc.
Đề xuất: tộc khóa khác lối chơi, không mạnh hơn tộc cơ bản.

## Đặc tính loài (đã chốt, số tạm, Nhân tộc làm chuẩn)
| Loài | Mạnh | Yếu |
|---|---|---|
| Nhân tộc | Mỗi lượt 4 thẻ thay vì 3 | Lòng tin tụt nhanh hơn 20% |
| Thú nhân | Sức đánh +25%, sinh +25% | Ăn nhiều hơn 30% |
| Tinh linh | Tuổi thọ gấp đôi, phép +30% | Sinh chậm 50% |
| Người lùn | Phòng thủ +30% | Tách làng cần 130 dân |
| Yêu tộc | Dân tu luyện được, mạnh dần theo tuổi | Khởi đầu 30 dân |

## Nhịp trận và Thánh Chiến (đã chốt)
- 10 người/map, còn 1 người cuối cùng thắng.
- Dân tự phát triển; sự kiện, lựa chọn xuất hiện bất ngờ, không đếm giờ ép chọn.
- Thỉnh thoảng mở Thánh Chiến, ép chia cặp giao chiến (báo trước khoảng 30 giây).
- Mỗi thần có Thần Lực 100 (kiểu Đấu Trường Chân Lý). Thua mất Thần Lực, địch còn sống càng nhiều mất càng nặng, càng về sau càng đau. Về 0 bị loại, được thoát ngay.
- Thần Lực thấp nhất được chọn đối thủ trước.
- Lẻ người: đánh với bản sao quân của người khác.
- Thắng cướp tín đồ; thua được thêm ít tín ngưỡng.
- Còn 2 người là trận cuối.
- Số tạm, cần chơi thử: đợt đầu ~phút 8, sau đó ngẫu nhiên 4–6 phút/đợt; trận ~35–45 phút.

## Tín ngưỡng
Đã chốt:
- Mọi loài khởi đầu như nhau với 1 đền (tín ngưỡng ít); muốn nhiều phải mở rộng lãnh thổ, xây thêm đền.
- Thu theo đầu người và lòng tin.
- Lòng tin về 0 thì tín đồ phản bội.
- Mỗi đền là một làng có lòng tin riêng; làng nào về 0 thì làng đó phản bội, theo thần gần nhất.
- Làng cuối cùng về 0: ngừng sinh tín ngưỡng, đếm ngược 2 phút; kéo lòng tin lên ít nhất 20% thì thoát, không kịp thì bị loại (2 phút và 20% là số tạm).
- Mỗi đền phủ 100 dân, chỉ dân được phủ mới sinh tín ngưỡng: số dân được phủ × lòng tin% × 0,1 mỗi phút (số tạm).
- Tiêu theo 4 hướng: bản vẽ (mở chế đồ, phép, tu luyện), phước lành (buff tạm, tăng lòng tin), cứu nạn (trị dịch, thiên tai; bỏ mặc thì làng tụt lòng tin), thần phạt (đánh phá, làm lung lay làng địch). Giá tính sau; cần tính cách chống hội đồng bằng thần phạt.
- Buff dạng thẻ: mỗi giai đoạn phát ngẫu nhiên vài thẻ, người chơi chọn 1; thẻ dùng 1 lần, tốn tín ngưỡng. Thần phạt cũng là một loại thẻ. Cứu nạn cũng là thẻ ngẫu nhiên. Không có thẻ khẩn cấp khi đếm ngược hạn cứu.
- Phát thẻ: mỗi 2 phút một lượt 3 thẻ, chọn 1; lượt chưa chọn bị thay khi có lượt mới. Thẻ đã chọn giữ trong tay (tối đa 3, đầy thì bỏ bớt), dùng lúc nào cũng được, dùng xong mất (số tạm).
- Bản vẽ (chế đồ, phép, tu luyện) nằm chung bộ thẻ; chọn là dân học được vĩnh viễn.

## Đời sống dân
Đã chốt:
- Ăn: mỗi làng một kho lương chạy ngầm; dân tự làm ruộng, săn bắt. Thiếu ăn thì tụt lòng tin, đói kéo dài thì chết. Người chơi chỉ hỗ trợ bằng thẻ.
- Tách làng: đủ khoảng 100 dân và còn đất trống thì 20 người tự đi lập làng mới, xây đền; lòng tin bằng làng gốc lúc tách. Hết đất thì người dư vẫn sống, vẫn ăn nhưng không sinh tín ngưỡng (20 là số tạm).
- Sinh, chết: kho dư lương thì sinh, đói thì ngừng (làng 50 dân ăn đủ tăng khoảng 5 người/phút). Chết do già, đói, dịch, thiên tai, chiến tranh; tuổi thọ trung bình khoảng 10 phút thật. Khởi đầu 40 dân. Mỗi loài chỉnh các số này (tất cả là số tạm, cần chạy mô phỏng).
- Nghề (dân tự chia theo nhu cầu làng): nông dân/thợ săn (lương), thợ (xây, chế đồ), chiến binh (Thánh Chiến, giữ làng), tư tế (giữ lòng tin, chữa bệnh nhẹ). Bản vẽ có thể mở thêm nghề.

## Đề xuất chưa duyệt
- Người chơi phải chọn khó qua sự kiện.
- Tiền thưởng chỉ mua skin, không buff trong đấu hạng.
- Làm đấu bot trước, online sau.

## Còn phải thiết kế
- [x] Nhịp trận và Thánh Chiến
- [x] Đặc tính chi tiết từng loài
- [x] Tín ngưỡng (thu, tiêu; giá tính sau)
- [x] Đời sống dân (ăn, sinh, chết, nghề)
- [ ] Bản vẽ / cây mở khóa
- [ ] Phước lành, sự kiện, thiên tai
- [ ] Giao tranh và điều kiện thắng
- [ ] Bản đồ
- [ ] Phần thưởng, xếp hạng
- [ ] Giao diện, đồ họa, công nghệ
