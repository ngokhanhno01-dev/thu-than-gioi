# Ashborn: Idle Deity — bản tóm tắt thiết kế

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
| Orc | Máu trâu, cướp được nhiều | Làm ruộng, xây dựng kém | Chiến đấu |

Khóa, mở bằng điểm chiến thắng (làm sau): Vong linh, Thiên sứ, Long tộc, Ma tộc.
Đề xuất: tộc khóa khác lối chơi, không mạnh hơn tộc cơ bản.

## Đặc tính loài (đã chốt, số tạm, Nhân tộc làm chuẩn)
| Loài | Mạnh | Yếu |
|---|---|---|
| Nhân tộc | Mỗi lượt 4 thẻ thay vì 3 | Lòng tin tụt nhanh hơn 20% |
| Thú nhân | Sức đánh +25%, sinh +25% | Ăn nhiều hơn 30% |
| Tinh linh | Tuổi thọ gấp đôi, phép +30% | Sinh chậm 50% |
| Người lùn | Phòng thủ +30% | Tách làng cần 130 dân |
| Orc | Máu +25%, cướp lương +30% khi thắng (số tạm) | Làm ruộng và xây chậm 25% (số tạm) |

- Tộc chọn sau khi vào trận (kiểu chọn tướng), không chọn trước ở sảnh. Nút "Tộc" ở sảnh chỉ xem tộc đang sở hữu.

## Nhịp trận và Thánh Chiến (đã chốt)
- Bản thử: 5 người/map; khi ổn thêm 3 tộc và lên 8 người. Còn 1 người cuối cùng thắng.
- Mỗi tộc chỉ 1 người chọn trong một trận, lượt chọn ngẫu nhiên.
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

## Thế hệ dân, thời đại và bản vẽ (đã chốt)
- Đầu trận dân F1: nghề giống nhau giữa các người chơi (tộc trưởng, nông dân, thợ săn, thợ rèn...), cùng tuổi, đồ đơn sơ; chỉ số bốc theo đặc tính loài.
- F2 trở đi: đủ 1 tuổi thì nhận chỉ số ngẫu nhiên và nghề ngẫu nhiên.
- Thời đại: dân tự tìm và khai thác được quặng nào thì cả tộc lên thời đại đó (vd đồng). Đồ thường (gỗ, đá, xương, đồng, sắt...) ai cũng có thể đạt, không cần thẻ.
- Thẻ bản vẽ (vd Tường): dùng thì tộc biết cách làm, tự farm tài nguyên rồi xây.
- Thẻ quặng hiếm (vd hắc diện thạch, dung nham): người chơi rải vào lãnh thổ mình; dân học chế và trang bị đồ từ quặng đó đến khi hết quặng.

Chỉnh thêm (Claude đề xuất, người chơi cho phép):
- Nghề F2 ngẫu nhiên nhưng nghiêng về nghề làng đang thiếu, tránh cả làng cùng một nghề.
- Lên thời đại theo thứ tự: phải có đồng rồi mới khai thác được sắt.
- Hết quặng hiếm thì đồ đã chế vẫn dùng, người mang chết hoặc đồ hỏng thì mất.

## Tính cách dân (đã chốt ý tưởng)
- Đầu trận cân bằng; từ F2 dân có tính cách (siêng năng, khéo léo, lười biếng, tham ăn, ham chơi, khỏe mạnh...) để tạo khác biệt và chiến thuật.
- Chốt 24 tính cách (lợi / hại; số tính sau), mỗi dân mang 1–2, con có thể giống cha mẹ (2 ý cuối là đề xuất):
  - Làm việc: Siêng năng (làm nhanh/ăn nhiều), Khéo léo (chế nhanh/đánh yếu), Cẩn thận (ít hỏng đồ/làm chậm), Sáng tạo (học bản vẽ nhanh/hỏng nguyên liệu), Lười biếng (ăn ít/làm chậm), Ham chơi (làng vui/làm ít).
  - Chiến đấu: Khỏe mạnh (đánh mạnh/ăn nhiều), Dũng cảm (không chạy/dễ chết), Nhát gan (khó chết/đánh yếu), Hiếu chiến (công mạnh/gây gổ), Lì đòn (nhiều máu/đi chậm), Nhanh nhẹn (nhanh/ít máu).
  - Sinh tồn: Tham ăn (nhiều máu/tốn lương), Tiết kiệm (ăn ít/ít máu), Dẻo dai (ít bệnh/học chậm), Trường thọ (sống lâu/sinh ít), Mắn đẻ (sinh nhiều/thọ ngắn), Phiêu lưu (tìm quặng giỏi/dễ gặp nạn).
  - Tinh thần: Sùng đạo (thêm tín ngưỡng/học chậm), Đa nghi (khó lung lay/ít tín ngưỡng), Trung thành (lòng tin tụt chậm/tăng chậm), Thông minh (học nhanh/dễ hoài nghi), Hòa đồng (tăng lòng tin/bệnh dễ lây), Thủ lĩnh (người quanh làm tốt/chết thì tụt lòng tin).
## Thiên tai và sự kiện (đã chốt, số tạm)
- Ngẫu nhiên khoảng 3–5 phút một lần, báo trước 30 giây.
- Xấu: dịch bệnh, hạn hán, lũ, cháy rừng, động đất, thú dữ. Tốt: được mùa, lộ mỏ quặng.
- Đánh vào một vùng bản đồ, không nhắm riêng ai.
- Cứu bằng thẻ cứu nạn đang giữ; không có thì dân tự chống chọi (tính cách có tác dụng).
## Giao tranh trong Thánh Chiến (đã chốt, số tạm)
- Chiến binh cả tộc tự ra trận, dân thường ở nhà; đánh tự động.
- Sức mạnh: số lính, chỉ số, tính cách, đồ theo thời đại và quặng hiếm.
- Người chơi dùng tối đa 2 thẻ đang giữ trong mỗi trận.
- Kết thúc khi một bên chết hết hoặc bỏ chạy, tối đa 60 giây; hết giờ thì bên còn đông hơn thắng.
- Lính chết là mất thật; lính sống sót được tăng chỉ số.
## Bản đồ (đã chốt)
- Một đảo lớn (bản thử 5 người, sau lên 8), điểm xuất phát ven biển cách đều.
- Địa hình: đồng bằng (ruộng), rừng (gỗ, thú), núi (đá, quặng), sông (nước, dễ lũ).
- Quặng tốt tập trung giữa đảo.
- Tạo ngẫu nhiên mỗi trận, điểm xuất phát nào cũng đủ tài nguyên cơ bản.
- Sương mù: chỉ thấy vùng dân mình đã đi qua.
## Phần thưởng, xếp hạng (đã chốt)
- Xếp hạng theo thứ tự bị loại: top 1–4 cộng điểm, top 5–10 trừ điểm, hạng cuối trừ nhiều nhất.
- Bậc (9): Sắt, Đồng, Bạc, Vàng, Kim Cương, Lục Bảo, Cao Thủ, Đại Cao Thủ, Sáng Thế Thần. Người mới: chưa có hạng, khung thường.
- Hình: app/art/ (huyhieu-0..9, khung-1..9; 1 = Sắt ... 9 = Sáng Thế Thần; huyhieu-0 là chưa có hạng, người chưa có hạng dùng khung thường), ảnh gốc ở art-goc/.
- Trận nào cũng có xu, hạng cao được nhiều hơn; xu mua skin đền, skin dân, hiệu ứng phép.
- Buff bị động là thẻ gacha, trang bị tối đa 5 thẻ, dùng được cả trong đấu hạng.
- Gacha chỉ bằng xu thưởng sau trận. Bậc thẻ: Thường, Hiếm, Sử thi, Huyền thoại, Truyền thuyết (tỷ lệ và chỉ số tính sau).
- 4 tộc khóa mở bằng điểm chiến thắng, không cần nạp.
## Giao diện, đồ họa, công nghệ
- Nền tảng (đã chốt): PWA, cài được như app, ưu tiên điện thoại.
- Đồ họa (đã chốt): pixel 2D nhìn từ trên xuống, kiểu WorldBox.

## Đề xuất chưa duyệt
- Người chơi phải chọn khó qua sự kiện.
- Làm đấu bot trước, online sau.

## Còn phải thiết kế
- [x] Nhịp trận và Thánh Chiến
- [x] Đặc tính chi tiết từng loài
- [x] Tín ngưỡng (thu, tiêu; giá tính sau)
- [x] Đời sống dân (ăn, sinh, chết, nghề)
- [x] Bản vẽ / mở khóa (không dùng cây bậc; theo thời đại quặng và thẻ)
- [x] Phước lành, sự kiện, thiên tai
- [x] Giao tranh và điều kiện thắng
- [x] Bản đồ
- [x] Phần thưởng, xếp hạng
- [ ] Giao diện, đồ họa, công nghệ

## Bản đồ (đã chốt)
- Một đảo 1024×1024 ô, ngẫu nhiên mỗi trận (app/map.js).
- Điểm xuất phát ven đảo, cách đều; tộc nào ở góc nào là ngẫu nhiên.
- Quanh mỗi điểm có cùng diện tích đất, số ô rừng và ô đá.
- Có cây, bụi quả, hoa, đá, núi và thú hoang (hươu, lợn rừng, sói, thỏ, cừu) đi lại.

## Dân tự sống (bản đầu, app/life.js)
- Làm ruộng, săn, chặt gỗ, đào đá; dựng nhà; sinh, già, đói, chết. Tối đa 130 dân/làng (tách làng làm sau).
- Chưa làm: đền thờ, cạn tài nguyên, bệnh dịch, lưu trận.
