# PROMPT VẼ LẠI THÚ 5 VÙNG (Rừng Rậm -> Núi Lửa) - lập 10/12/2026

Chốt với người dùng 10/12/2026: vẽ lại để CẮT ẢNH KHÔNG BỊ PHẠM QUA KHUNG KHÁC.
- **Mỗi hàng 4 khung** (không còn 6). Thú thường **4 hàng**, boss **5 hàng**.
- **Mỗi khung là một ô riêng**: nền một màu đặc, viền ô đen rõ. Mọi thứ của khung nào (thân, đuôi, cánh, hiệu ứng) nằm TRỌN trong ô đó.
- Thú vùng thường: 30 con. Boss: 20 con. Tổng 50 ảnh.
- Thú ở Đồng Cỏ giữ nguyên ảnh cũ (6 cột), không vẽ lại.

## CÁCH DÙNG

1. Mở một cuộc trò chuyện mới với công cụ vẽ ảnh. Dán **KHỐI CHUNG THÚ THƯỜNG** (hoặc **KHỐI CHUNG BOSS**) một lần, kèm câu "ghi nhớ quy cách này cho cả phiên".
2. Mỗi con: dán **khối riêng** của con đó. Công cụ nào không nhớ được quy cách thì dán khối chung + khối riêng cùng lúc.
3. Mỗi con ra **một ảnh sheet**, đặt tên theo id (ví dụ `heorung.png`, `boss-gaucodai.png`).
4. Soi ảnh trước khi gửi: không có chi tiết nào chạm viền ô, 16 ô (boss 20 ô) đều đủ, màu ô không dính lên thân thú.
5. Gửi từng vùng cho Claude. Claude cắt, xử lý và đẩy lên GitHub theo THEM-THU.md.

**Tỷ lệ ảnh:** thú thường 1:1 (đề xuất 1536 x 1536, mỗi ô 384 x 384). Boss 4:5 (đề xuất 1536 x 1920, mỗi ô 384 x 384). Công cụ không ra đúng tỷ lệ thì chọn tỷ lệ gần nhất, miễn các ô vẫn vuông và bằng nhau.

**Màu ô đề xuất theo vùng** (chọn màu không có trên thân thú; điền vào chỗ `{MÀU_Ô}` trong khối chung):
| Vùng | Màu ô |
|---|---|
| Rừng Rậm | hồng tím rực `#FF00FF` |
| Đầm Lầy | xanh lơ rực `#00FFFF` |
| Sa Mạc | hồng tím rực `#FF00FF` |
| Núi Tuyết | hồng tím rực `#FF00FF` |
| Núi Lửa | xanh lơ rực `#00FFFF` |

---

## KHỐI CHUNG THÚ THƯỜNG (4 cột x 4 hàng)

```
Vẽ MỘT sprite sheet pixel art chibi cho game 2D, tỷ lệ ảnh 1:1, lưới đúng 4 cột x 4 hàng = 16 ô vuông bằng nhau.

QUY CÁCH Ô (quan trọng nhất):
- Mỗi ô là một khung riêng: nền MỘT màu phẳng duy nhất {MÀU_Ô} (không chuyển màu, không hoa văn, không bóng nền), viền ô đen dày rõ nét, có khe hở nhỏ giữa các ô.
- Toàn bộ thú, đuôi, tai, sừng, cánh, vòi và hiệu ứng của khung nào PHẢI nằm trọn trong ô đó, cách viền ô ít nhất 8% bề rộng ô. TUYỆT ĐỐI không có chi tiết nào chạm hoặc tràn qua viền ô sang ô bên cạnh hoặc ô bên dưới. Thú có đuôi/cánh dài thì thu nhỏ cả thú cho vừa, không được cắt cụt.
- Màu nền ô KHÔNG được xuất hiện trên thân thú hay hiệu ứng.
- Không chữ, không số, không logo, không watermark, không đánh số khung, không vẽ bóng dưới đất (game tự vẽ bóng).

THÚ: nghiêng 3/4 nhìn từ trên xuống (khoảng 60 độ), mặt hướng sang PHẢI. Cùng một kích thước ở mọi ô (cao khoảng 70% ô). Chân/đáy thân luôn đặt trên cùng một đường nền (cách đáy ô khoảng 12%) và thân canh giữa theo chiều ngang ô ở mọi khung: thú KHÔNG tự trượt, tự bay ra khỏi tâm ô, vì game sẽ tự dịch chuyển thân thú (lao, nhảy). Ảnh chỉ vẽ TƯ THẾ. Cùng một nhân vật, cùng bảng màu, cùng nét vẽ ở mọi khung. Pixel art viền tối, đổ màu khối đơn giản, màu rực rõ.

NỘI DUNG 4 HÀNG (mỗi hàng 4 khung, thứ tự trái sang phải):
- Hàng 1 CHẠY: 4 khung chu kỳ chạy lặp mượt (chân đổi nhịp, thân nhún lên xuống).
- Hàng 2 ĐÁNH THƯỜNG: khung 1 lấy đà (co người, trùng xuống); khung 2 bắt đầu ra đòn; khung 3 đỉnh điểm đòn (điểm chạm); khung 4 thu thế hồi lại.
- Hàng 3 DÙNG KỸ NĂNG: cùng 4 nhịp (lấy đà/tụ lực, tung chiêu, đỉnh điểm, hồi thế) nhưng theo động tác kỹ năng riêng ghi ở phần "khối riêng".
- Hàng 4 HIỆU ỨNG KỸ NĂNG: KHÔNG có thú, chỉ có hiệu ứng, đặt giữa ô. 4 khung diễn tiến: xuất hiện nhỏ, lớn dần, to nhất, tan mờ. Hiệu ứng vẽ pixel nét đặc, viền rõ, KHÔNG phát sáng mờ loang vào nền ô, KHÔNG hạt nhỏ li ti rải sát viền ô.

Khối riêng của con cần vẽ nằm ngay dưới đây.
```

---

## KHỐI CHUNG BOSS (4 cột x 5 hàng)

```
Vẽ MỘT sprite sheet pixel art chibi cho game 2D, tỷ lệ ảnh 4:5, lưới đúng 4 cột x 5 hàng = 20 ô vuông bằng nhau.

QUY CÁCH Ô (quan trọng nhất):
- Mỗi ô là một khung riêng: nền MỘT màu phẳng duy nhất {MÀU_Ô} (không chuyển màu, không hoa văn, không bóng nền), viền ô đen dày rõ nét, có khe hở nhỏ giữa các ô.
- Toàn bộ boss, đuôi, cánh, sừng, đầu, thân dài và hiệu ứng của khung nào PHẢI nằm trọn trong ô đó, cách viền ô ít nhất 6% bề rộng ô. TUYỆT ĐỐI không có chi tiết nào chạm hoặc tràn qua viền ô sang ô bên cạnh hoặc ô bên dưới. Boss to, nên thu nhỏ cả boss cho vừa ô, không được cắt cụt.
- Màu nền ô KHÔNG được xuất hiện trên thân boss hay hiệu ứng.
- Không chữ, không số, không logo, không watermark, không đánh số khung, không vẽ bóng dưới đất (game tự vẽ bóng).

BOSS: nghiêng 3/4 nhìn từ trên xuống (khoảng 60 độ), mặt hướng sang PHẢI. Cùng một kích thước ở mọi ô (cao khoảng 80% ô, to hơn thú thường). Chân/đáy thân luôn đặt trên cùng một đường nền (cách đáy ô khoảng 10%) và thân canh giữa theo chiều ngang ô ở mọi khung: boss KHÔNG tự trượt, tự bay ra khỏi tâm ô, vì game sẽ tự dịch chuyển thân boss. Ảnh chỉ vẽ TƯ THẾ. Cùng một nhân vật, cùng bảng màu, cùng nét vẽ ở mọi khung. Pixel art viền tối, đổ màu khối đơn giản, màu rực rõ, dáng uy nghi và nặng nề.

NỘI DUNG 5 HÀNG (mỗi hàng 4 khung, thứ tự trái sang phải):
- Hàng 1 CHẠY: 4 khung chu kỳ chạy nặng nề lặp mượt.
- Hàng 2 ĐÁNH THƯỜNG NHẸ: khung 1 lấy đà; khung 2 bắt đầu ra đòn; khung 3 đỉnh điểm đòn; khung 4 thu thế hồi. Đòn nhanh, gọn.
- Hàng 3 ĐÁNH THƯỜNG NẶNG: cùng 4 nhịp nhưng đòn lớn, nặng lực hơn hàng 2: lấy đà lâu hơn, vung rộng hơn, đỉnh điểm mạnh hơn.
- Hàng 4 DÙNG KỸ NĂNG: động tác gầm/tụ lực tung chiêu theo "khối riêng": khung 1 bắt đầu tụ lực; khung 2 tụ lực mạnh; khung 3 tung chiêu; khung 4 hồi thế.
- Hàng 5 HIỆU ỨNG KỸ NĂNG: KHÔNG có boss, chỉ có hiệu ứng, đặt giữa ô. 4 khung diễn tiến: xuất hiện nhỏ, lớn dần, to nhất, tan mờ. Hiệu ứng vẽ pixel nét đặc, viền rõ, KHÔNG phát sáng mờ loang vào nền ô, KHÔNG hạt nhỏ li ti rải sát viền ô.

Khối riêng của boss cần vẽ nằm ngay dưới đây.
```

---

# VÙNG 2 - RỪNG RẬM (màu ô đề xuất: hồng tím `#FF00FF`)

## Thú thường (4 con, ảnh 4x4)

**1. Heo Rừng Ngà Lớn - `heorung`**
```
THÚ: Heo Rừng Ngà Lớn (Tusked Wild Boar).
Ngoại hình: heo rừng chibi mập chắc, lông nâu sẫm, bờm gai dựng dọc sống lưng, hai ngà trắng cong to, mắt đỏ hung.
Hàng 1: chạy nước kiệu nặng nề.
Hàng 2 (đánh thường - húc đầu): lấy đà cúi đầu, hất ngà lên, vung đầu hết cỡ, thu về.
Hàng 3 (kỹ năng Húc Ngà Xuyên Rừng - lao thẳng): khung 1 cào móng xuống đất, thân nén thấp; khung 2 bật người, đầu cúi, hai ngà chĩa thẳng về phía trước; khung 3 lao hết tốc, thân duỗi dài; khung 4 phanh lại, trượt dừng, hất đầu.
Hàng 4 (VFX): vệt gió ngang kéo dài sang phải, đá vụn và lá vụn bắn tung hai bên, bụi bốc từ dưới lên; mở rộng dần rồi tan.
```

**2. Raptor Lông Vũ Cổ Đại - `raptor`**
```
THÚ: Raptor Lông Vũ Cổ Đại (Feathered Velociraptor).
Ngoại hình: khủng long raptor nhỏ nhanh nhẹn, phủ lông vũ xanh lục pha cam, mào lông trên đầu, đuôi lông dài cân bằng, vuốt cong lớn ở chân sau.
Hàng 1: chạy hai chân sải dài, đuôi giữ thăng bằng.
Hàng 2 (đánh thường): lấy đà ngả người ra sau, đá vuốt chân vào trước, mổ cắn, thu thế.
Hàng 3 (kỹ năng Bước Nhảy Săn Mồi - lướt xuyên): khung 1 ngồi thấp, đuôi dựng; khung 2 bật lên, người duỗi ngang song song mặt đất, vuốt trước duỗi thẳng; khung 3 lướt đỉnh điểm, thân thẳng như mũi tên; khung 4 tiếp đất, cúi người hồi thế.
Hàng 4 (VFX): vệt lướt xanh dài, vài chiếc lông vũ bay rơi, ảnh mờ kéo đuôi phía sau; lớn dần rồi tan.
```

**3. Báo Đen Bóng Tối - `baoden`**
```
THÚ: Báo Đen Bóng Tối (Shadow Panther).
Ngoại hình: báo đen bóng mượt, đôi mắt vàng sáng, móng vuốt dài, thân thon dẻo, viền tím sẫm để thấy rõ hình khối.
Hàng 1: chạy nước rút sải dài, thân uốn.
Hàng 2 (đánh thường): nhấc chân trước, vả vuốt chéo, thu về.
Hàng 3 (kỹ năng Vuốt Xé Bóng Đêm - vồ cắn gây chảy máu): khung 1 áp thấp người sát đất; khung 2 vồ lên, hai chân trước giơ; khung 3 xé vuốt chéo xuống, há miệng cắn; khung 4 hạ xuống, hồi thế.
Hàng 4 (VFX): ba vết vuốt xé chéo tím đen, vài giọt đỏ bắn ra, khói bóng đen tỏa; vết vuốt hiện dần rồi tan.
```

**4. Sói Xám Rừng Sâu - `soixam`**
```
THÚ: Sói Xám Rừng Sâu (Timber Wolf).
Ngoại hình: sói xám bạc, bờm cổ dày, mõm dài, mắt vàng, thân vạm vỡ.
Hàng 1: chạy sải dài, đuôi vắt phía sau.
Hàng 2 (đánh thường): vồ tới, cắn, giật đầu, lùi.
Hàng 3 (kỹ năng Bản Năng Bầy Đàn - cắn liên hoàn): khung 1 ngửa cổ tru ngắn; khung 2 cắn nhanh lần một; khung 3 cắn nhanh lần hai, đầu vẩy mạnh; khung 4 hồi thế thở hổn hển.
Hàng 4 (VFX): các vết răng cắn trắng xanh chồng nhiều lớp, vòng sáng nhỏ xếp tầng (cộng dồn); lớn dần rồi tan.
```

## Boss (4 con, ảnh 4x5)

**5. Gấu Cổ Đại Rêu Phong - `boss-gaucodai`**
```
BOSS: Gấu Cổ Đại Rêu Phong (Ancient Mossback Bear).
Ngoại hình: gấu khổng lồ lông nâu sẫm, lưng phủ rêu xanh, nấm và vài cây non mọc trên lưng, nanh to, mắt vàng.
Hàng 1: chạy nặng, bốn chân dậm.
Hàng 2 (nhẹ): giơ chân trước vả ngang.
Hàng 3 (nặng): đứng thẳng hai chân, giơ hai tay lên cao rồi đập mạnh xuống.
Hàng 4 (kỹ năng Tiếng Gầm Sơn Lâm): đứng hai chân, ngực nở, ngửa đầu há miệng gầm; khung sau gầm mạnh nhất.
Hàng 5 (VFX): sóng âm vòng tròn lan rộng quanh tâm, lá cây bay tung, đá nứt; lớn dần rồi tan.
```

**6. Hổ Răng Kiếm Tiền Sử - `boss-horankiem`**
```
BOSS: Hổ Răng Kiếm Tiền Sử (Sabertooth Tiger).
Ngoại hình: hổ vằn cam đen to lớn, hai nanh kiếm dài trắng nhô khỏi hàm, cơ bắp cuồn cuộn.
Hàng 1: chạy sải nặng.
Hàng 2 (nhẹ): vả vuốt nhanh.
Hàng 3 (nặng): vồ lên, há miệng cắn nanh kiếm xuống.
Hàng 4 (kỹ năng Liên Hoàn Nanh Kiếm): cúi thấp, nanh lộ rõ, gầm gừ, dồn lực lao; khung 3 vọt tới cắn xé, khung 4 hồi thế.
Hàng 5 (VFX): các vệt nanh trắng chớp liên tiếp, càng khung sau càng nhiều vệt, tia lửa trắng nhỏ.
```

**7. Mãng Xà Rừng Sâu - `boss-mangxa`**
```
BOSS: Mãng Xà Rừng Sâu (Deepwood Python).
Ngoại hình: mãng xà khổng lồ vảy xanh lục sẫm vân vàng, thân cuộn vài vòng, đầu ngóc cao, lưỡi chẻ. Các vòng cuộn để KHE HỞ rõ ràng, không bịt kín thành lỗ bao kín bằng màu thân (để nền ô lộ ra liền mạch).
Hàng 1: trườn lượn sóng.
Hàng 2 (nhẹ): quất đầu cắn nhanh.
Hàng 3 (nặng): ngóc đầu thật cao rồi phóng xuống cắn mạnh.
Hàng 4 (kỹ năng Siết Chặt Tử Thần): thân cuộn lại như vòng siết, đầu ngóc nhìn xuống; khung sau thân siết chặt hơn.
Hàng 5 (VFX): vòng dây xoắn xanh siết dần lại, ánh đỏ ở tâm; lớn dần rồi tan.
```

**8. Tinh Linh Cổ Thụ - `boss-tinhlinhcothu`**
```
BOSS: Tinh Linh Cổ Thụ (Ancient Treant Guardian).
Ngoại hình: người cây khổng lồ, thân gỗ sần, cành rễ làm tay chân, mặt hiền dữ có hai mắt sáng xanh, tán lá nhỏ trên đầu.
Hàng 1: bước nặng nề, rễ lê.
Hàng 2 (nhẹ): vung cành tay quét ngang.
Hàng 3 (nặng): giơ hai tay đập rễ xuống đất.
Hàng 4 (kỹ năng Nhựa Sống Đại Ngàn): dang hai tay, thân phát sáng xanh, ánh sáng dồn lên.
Hàng 5 (VFX): vòng tròn xanh lá trên mặt đất, hạt sáng xanh bay lên (hồi máu), vài chiếc lá xoáy; lớn dần rồi tan.
```

---

# VÙNG 3 - ĐẦM LẦY (màu ô đề xuất: xanh lơ `#00FFFF`)

## Thú thường (5 con, ảnh 4x4)

**9. Cóc Khổng Lồ Đốm Tím - `cockhonglo`**
```
THÚ: Cóc Khổng Lồ Đốm Tím (Giant Swamp Toad).
Ngoại hình: cóc to mập, da xanh olive đốm tím, mắt lồi vàng, cổ họng phồng, bướu độc trên lưng.
Hàng 1: chạy bằng những cú nhảy ngắn nối nhau.
Hàng 2 (đánh thường): đớp lưỡi dài ra phía trước, thu lưỡi.
Hàng 3 (kỹ năng Cú Bật Đầm Lầy - nhảy đáp): khung 1 ngồi xổm ép thân thấp; khung 2 bật cao, chân duỗi; khung 3 rơi xuống, thân bẹp lại lúc chạm đất; khung 4 phồng cổ họng hồi thế.
Hàng 4 (VFX): vòng bùn bắn tung tóe và gợn nước tím lan tròn tại chỗ chạm đất; lớn dần rồi tan.
```

**10. Rùa Đá Cổ Đại - `ruada`**
```
THÚ: Rùa Đá Cổ Đại (Ancient Snapping Tortoise).
Ngoại hình: rùa khổng lồ mai đá xám phủ rêu và tinh thể xanh, chân to, cổ dài nhăn, mỏ khoằm.
Hàng 1: bước chậm chắc.
Hàng 2 (đánh thường): thò cổ đớp, thu cổ.
Hàng 3 (kỹ năng Mai Đá Hộ Mệnh - hỗ trợ): khung 1 rụt đầu và chân vào mai; khung 2 mai phát sáng; khung 3 mai sáng nhất; khung 4 thò đầu ra hồi thế.
Hàng 4 (VFX): lớp khiên đá hình bán cầu sáng dần bao quanh tâm, vài mảnh đá lơ lửng; lớn dần rồi tan.
```

**11. Slime Độc Axit - `slimedoc`**
```
THÚ: Slime Độc Axit (Toxic Acid Slime).
Ngoại hình: khối slime tím xanh trong, nhỏ giọt axit, bong bóng độc nổi bên trong, mắt tròn, miệng cười.
Hàng 1: nảy tiến lên.
Hàng 2 (đánh thường): phình to rồi đập xuống bắn tung.
Hàng 3 (kỹ năng Vũng Bùn Ăn Mòn): khung 1 co thân; khung 2 ưỡn lên phun axit; khung 3 nhỏ giọt xuống đất; khung 4 xẹp lại hồi thế.
Hàng 4 (VFX): vũng độc tròn loang rộng trên mặt đất, bong bóng nổi bốc khói xanh; lớn dần rồi tan.
```

**12. Chuồn Chuồn Khổng Lồ - `chuongchuong`**
```
THÚ: Chuồn Chuồn Khổng Lồ (Giant Dragonfly).
Ngoại hình: chuồn chuồn to, thân xanh ngọc, bốn cánh mỏng trong, mắt kép lớn, đuôi dài có đốm độc. Bay lơ lửng, đáy thân đặt trên đường nền chung (game tự vẽ bóng cách thân).
Hàng 1: bay tiến lên, vỗ cánh nhanh.
Hàng 2 (đánh thường): lao nhẹ cắn, hoặc quất đuôi chích.
Hàng 3 (kỹ năng Lốc Cánh Độc Tố): khung 1 vỗ cánh mạnh; khung 2 xoay người; khung 3 xoay nhanh nhất cánh mờ; khung 4 hồi thế bay lơ lửng.
Hàng 4 (VFX): luồng gió xoáy xanh độc kèm bột phấn độc bay tản; lớn dần rồi tan.
```

**13. Cây Ăn Thịt Đầm Lầy - `hoaanthit`**
```
THÚ: Cây Ăn Thịt Đầm Lầy (Venom Flytrap).
Ngoại hình: bông hoa ăn thịt lớn, miệng bẹ đỏ tía có răng gai, thân xanh, rễ làm chân bước đi lắc lư.
Hàng 1: di chuyển bằng rễ, thân lắc nhịp.
Hàng 2 (đánh thường): ngoạm miệng bẹ vào trước, nhả ra.
Hàng 3 (kỹ năng Gieo Mầm Tử Thần): khung 1 phồng miệng; khung 2 ngửa lên; khung 3 phun hạt ra; khung 4 thu lại hồi thế.
Hàng 4 (VFX): hạt bay ra và mọc dần những cây con nhỏ phun độc, càng khung sau càng nhiều cây con (tối đa 5); lớn dần rồi tan.
```

## Boss (4 con, ảnh 4x5)

**14. Cá Sấu Cổ Đại - `boss-casau`**
```
BOSS: Thủy Quái Cá Sấu Cổ Đại (Primeval Swamp Crocodile).
Ngoại hình: cá sấu khổng lồ vảy xanh rêu, gai sống lưng, miệng đầy răng, mắt vàng dọc.
Hàng 1: bò nặng nề, đuôi quẫy.
Hàng 2 (nhẹ): quẫy đuôi quét ngang.
Hàng 3 (nặng): há miệng thật rộng, táp mạnh về trước.
Hàng 4 (kỹ năng Cú Táp Đầm Lầy): ngóc đầu, hàm mở rộng, tụ lực; khung 3 táp hình quạt, khung 4 hồi thế.
Hàng 5 (VFX): vệt hàm răng trắng hình quạt, bùn nước bắn tung; lớn dần rồi tan.
```

**15. Rết Độc Khổng Lồ - `boss-retdoc`**
```
BOSS: Rết Độc Khổng Lồ (Giant Venom Centipede).
Ngoại hình: rết khổng lồ nhiều đốt, vỏ cam đỏ, chân gai xanh độc, hai càng lớn. Thân uốn chữ S gọn trong ô, không vượt viền.
Hàng 1: bò lượn sóng, chân nhịp nhàng.
Hàng 2 (nhẹ): kẹp càng cắn.
Hàng 3 (nặng): ngóc đầu, đâm chích mạnh xuống.
Hàng 4 (kỹ năng Mưa Gai Kịch Độc): ngóc cao nửa thân, đầu hướng về phía trước, tụ gai độc; khung 3 phun, khung 4 hồi thế.
Hàng 5 (VFX): mưa gai nhọn xanh độc hình nón bắn tỏa về phía phải; lớn dần rồi tan.
```

**16. Vua Nấm Huyền Huyễn - `boss-vuanam`**
```
BOSS: Vua Nấm Huyền Huyễn (Myconid Spore King).
Ngoại hình: người nấm khổng lồ, mũ nấm đỏ chấm trắng như vương miện, thân trắng ngà, cánh tay nấm to, mắt sáng xanh lục.
Hàng 1: bước nặng.
Hàng 2 (nhẹ): vung tay nấm đập ngang.
Hàng 3 (nặng): giơ hai tay đập mạnh xuống đất.
Hàng 4 (kỹ năng Bào Tử Hưng Phấn): lắc mũ nấm, bào tử tỏa ra từ mũ; khung sau lắc mạnh nhất.
Hàng 5 (VFX): sương mù bào tử vàng xanh lan rộng, hạt sáng nổi lơ lửng; lớn dần rồi tan.
```

**17. Mãng Xà Thủy Quái Hydra - `boss-hydra`**
```
BOSS: Mãng Xà Thủy Quái Hydra (Swamp Hydra).
Ngoại hình: hydra thân rắn lớn vảy xanh đen, ba đến năm đầu rắn trên các cổ dài, mắt vàng. Tất cả đầu và cổ nằm trọn trong ô.
Hàng 1: trườn nặng nề.
Hàng 2 (nhẹ): một đầu cắn nhanh.
Hàng 3 (nặng): nhiều đầu cùng phóng cắn mạnh.
Hàng 4 (kỹ năng Ánh Nhìn Hóa Đá): các đầu ngóc lên, mắt sáng dần; khung 3 mắt chói nhất, khung 4 hồi thế.
Hàng 5 (VFX): tia sáng vàng xám hình quạt tỏa ra, vảy đá và mảnh đá bay; lớn dần rồi tan.
```

---

# VÙNG 4 - SA MẠC (màu ô đề xuất: hồng tím `#FF00FF`)

## Thú thường (6 con, ảnh 4x4)

**18. Lạc Đà Hai Bướu Sa Mạc - `lacda`**
```
THÚ: Lạc Đà Hai Bướu Sa Mạc (Desert Dromedary).
Ngoại hình: lạc đà hai bướu lông nâu cát, yên vải đỏ, cổ cong dài, mắt hiền.
Hàng 1: bước chân dài thong thả.
Hàng 2 (đánh thường): quay đầu húc, hoặc nhổ nước bọt.
Hàng 3 (kỹ năng Nguồn Nước Dự Trữ - hỗ trợ): khung 1 ưỡn bướu; khung 2 bướu phát sáng xanh; khung 3 phun nước từ miệng; khung 4 hồi thế.
Hàng 4 (VFX): giọt nước xanh trong bay lên, vòng hồi máu tròn xanh, vài tia sáng; lớn dần rồi tan.
```

**19. Thằn Lằn Gai Khổng Lồ - `thanlan`**
```
THÚ: Thằn Lằn Gai Khổng Lồ (Giant Thorny Lizard).
Ngoại hình: thằn lằn to màu cát vàng, gai nhọn trên lưng và đầu, đuôi gai, mắt đỏ cam.
Hàng 1: bò nhanh, đuôi quét.
Hàng 2 (đánh thường): quất đuôi gai hoặc cắn.
Hàng 3 (kỹ năng Ẩn Mình Trong Cát - tàng hình): khung 1 hạ thấp; khung 2 lún dần vào cát; khung 3 gần như chìm hẳn; khung 4 trồi lên, lộ diện. Phần mờ vẽ bằng pixel dither (chấm lưới thưa), KHÔNG dùng độ trong suốt.
Hàng 4 (VFX): cát xoáy bốc lên che thân, hạt cát bay; lớn dần rồi tan.
```

**20. Đà Điểu Sa Mạc Cổ Đại - `dadieu`**
```
THÚ: Đà Điểu Sa Mạc Cổ Đại (Ancient Desert Ostrich).
Ngoại hình: đà điểu chân dài, lông đen nâu cánh trắng, cổ dài, mỏ vàng, mắt tròn dữ.
Hàng 1: chạy sải chân dài, cánh dang nhẹ.
Hàng 2 (đánh thường): đá chân mạnh về trước hoặc mổ.
Hàng 3 (kỹ năng Cuồng Phong Sa Mạc - tăng tốc): khung 1 gập người; khung 2 dang cánh; khung 3 vỗ cánh rung mạnh; khung 4 hồi thế.
Hàng 4 (VFX): luồng gió cát vàng xoáy, vệt tốc độ nằm ngang, vài sợi lông bay; lớn dần rồi tan.
```

**21. Bọ Cạp Đuôi Độc - `bocap`**
```
THÚ: Bọ Cạp Đuôi Độc (Venomous Scorpion).
Ngoại hình: bọ cạp nâu đỏ, hai càng lớn, đuôi cong có ngòi xanh tím nhỏ giọt độc.
Hàng 1: bò nhanh bằng tám chân.
Hàng 2 (đánh thường): kẹp càng về trước.
Hàng 3 (kỹ năng Đuôi Chích Nọc Nóng): khung 1 cong đuôi ra sau; khung 2 giương ngòi nhắm về phía trước; khung 3 bắn gai; khung 4 hạ đuôi hồi thế.
Hàng 4 (VFX): các gai độc bay thẳng sang phải kèm gợn nhiệt đỏ cam; lớn dần rồi tan.
```

**22. Slime Cát Lốc - `slimecat`**
```
THÚ: Slime Cát Lốc (Sandstorm Slime).
Ngoại hình: khối slime vàng cát, trong có hạt cát li ti xoáy, mắt tròn nhỏ.
Hàng 1: nảy tiến lên.
Hàng 2 (đánh thường): phình ra rồi đập bẹp xuống.
Hàng 3 (kỹ năng Bão Cát Tí Hon): khung 1 co thân; khung 2 xoay người; khung 3 xoay nhanh thành khối xoáy; khung 4 hồi thế.
Hàng 4 (VFX): lốc cát xoáy tròn nhỏ, hạt cát vàng bay vòng; lớn dần rồi tan.
```

**23. Rắn Hổ Mang Cát - `ranhomang`**
```
THÚ: Rắn Hổ Mang Cát (Dune Cobra).
Ngoại hình: rắn hổ mang vàng nâu, cổ bành rộng có hoa văn mắt, lưỡi chẻ, thân cuộn.
Hàng 1: trườn lượn sóng nhanh.
Hàng 2 (đánh thường): phóng đầu cắn nhanh rồi thu về.
Hàng 3 (kỹ năng Nọc Độc Xuyên Tâm): khung 1 ngóc đầu; khung 2 bành cổ; khung 3 há miệng phun; khung 4 hồi thế.
Hàng 4 (VFX): tia và giọt nọc xanh tím bay thẳng sang phải; lớn dần rồi tan.
```

## Boss (4 con, ảnh 4x5)

**24. Giun Cát Khổng Lồ Cổ Đại - `boss-giuncat`**
```
BOSS: Giun Cát Khổng Lồ Cổ Đại (Ancient Sandworm).
Ngoại hình: giun cát khổng lồ thân có đốt nâu vàng, miệng tròn nhiều vòng răng, nửa thân dưới chìm trong cát. Thân nằm trọn trong ô.
Hàng 1: trườn lượn, thân nhấp nhô.
Hàng 2 (nhẹ): quất thân ngang.
Hàng 3 (nặng): ngóc đầu cao rồi đập xuống.
Hàng 4 (kỹ năng Địa Chấn Độn Thổ): khung 1 chui xuống cát; khung 2 thân chìm gần hết; khung 3 trồi lên mạnh; khung 4 hồi thế.
Hàng 5 (VFX): vòng sóng đất nứt lan tròn, cột cát tung lên; lớn dần rồi tan.
```

**25. Nhân Sư Đá Sa Thạch - `boss-nhansu`**
```
BOSS: Nhân Sư Đá Sa Thạch (Sandstone Sphinx).
Ngoại hình: nhân sư đá sa thạch vàng, thân sư tử, mặt người đội khăn pharaoh, mắt sáng xanh ngọc, vết nứt rêu cát.
Hàng 1: bước chân nặng.
Hàng 2 (nhẹ): vả chân trước.
Hàng 3 (nặng): giơ hai chân đập xuống.
Hàng 4 (kỹ năng Hộ Thuẫn Kim Tự Tháp): đứng thẳng, mắt phát sáng, giơ tay lên; khung sau sáng mạnh nhất.
Hàng 5 (VFX): khiên cát hình kim tự tháp vàng quay quanh tâm, mảnh đá nổi; lớn dần rồi tan.
```

**26. Bọ Hung Hoàng Kim Huyền Huyễn - `boss-bohung`**
```
BOSS: Bọ Hung Hoàng Kim Huyền Huyễn (Golden Scarab Monarch).
Ngoại hình: bọ hung khổng lồ vỏ vàng kim óng ánh, sừng to, sáu chân gai, cánh cứng.
Hàng 1: bò nặng, sáu chân đổi nhịp.
Hàng 2 (nhẹ): cắn bằng càng.
Hàng 3 (nặng): hất sừng mạnh.
Hàng 4 (kỹ năng Bão Đạn Cát Vàng): chân trước đẩy viên cát vàng; khung 3 búng bắn về phía trước; khung 4 hồi thế.
Hàng 5 (VFX): hàng viên đạn cát vàng bắn thẳng sang phải, tia lửa vàng nhỏ; lớn dần rồi tan.
```

**27. Chim Ưng Sa Mạc - `boss-daibang`**
```
BOSS: Chim Ưng Sa Mạc (Desert Sun Roc).
Ngoại hình: đại bàng khổng lồ cánh vàng cam, đầu trắng, mỏ khoằm to, vuốt lớn, bay lơ lửng. Cánh dang trọn trong ô.
Hàng 1: bay vỗ cánh nặng.
Hàng 2 (nhẹ): mổ hoặc quắp vuốt.
Hàng 3 (nặng): vỗ cánh mạnh quét về trước.
Hàng 4 (kỹ năng Lốc Xoáy Hủy Diệt): cánh dang rộng, vỗ xoáy; khung 3 vỗ mạnh nhất, khung 4 hồi thế.
Hàng 5 (VFX): lốc cát hút vào tâm, sau đó bùng nổ đẩy ra; lớn dần rồi tan.
```

---

# VÙNG 5 - NÚI TUYẾT (màu ô đề xuất: hồng tím `#FF00FF`)

## Thú thường (7 con, ảnh 4x4)

**28. Sói Tuyết Bờm Băng - `soituyet`**
```
THÚ: Sói Tuyết Bờm Băng (Frostmane Direwolf).
Ngoại hình: sói trắng bạc, bờm băng xanh nhạt nhọn như tinh thể, mắt xanh lam, móng sắc.
Hàng 1: chạy sải dài.
Hàng 2 (đánh thường): vồ cắn.
Hàng 3 (kỹ năng Tiếng Tru Đầu Đàn - buff): khung 1 ngả đầu ra sau; khung 2 ngửa cổ há miệng; khung 3 tru dài nhất; khung 4 hạ đầu hồi thế.
Hàng 4 (VFX): sóng âm xanh trắng lan tròn, mảnh băng nhỏ lấp lánh; lớn dần rồi tan.
```

**29. Voi Ma Mút Cổ Đại - `voimamut`**
```
THÚ: Voi Ma Mút Cổ Đại (Ancient Woolly Mammoth).
Ngoại hình: voi ma mút lông nâu đỏ dài, ngà cong lớn phủ băng, vòi, thân to chắc.
Hàng 1: bước nặng nề.
Hàng 2 (đánh thường): quật vòi ngang hoặc húc ngà.
Hàng 3 (kỹ năng Kỷ Băng Hà): khung 1 nhấc hai chân trước; khung 2 giương cao; khung 3 dậm mạnh xuống đất; khung 4 hồi thế.
Hàng 4 (VFX): gai băng trồi lên từ mặt đất, nứt đất lan, mảnh băng văng; lớn dần rồi tan.
```

**30. Tuần Lộc Sừng Pha Lê - `tuanloc`**
```
THÚ: Tuần Lộc Sừng Pha Lê (Crystal Reindeer).
Ngoại hình: tuần lộc lông trắng xanh, sừng pha lê trong suốt phát sáng nhẹ, chân thon khỏe.
Hàng 1: chạy sải kiểu hươu.
Hàng 2 (đánh thường): cúi đầu húc sừng.
Hàng 3 (kỹ năng Cú Đá Hậu Pha Lê): khung 1 chúi đầu xuống; khung 2 hất hai chân sau lên; khung 3 đá tung cao nhất; khung 4 đáp xuống hồi thế.
Hàng 4 (VFX): sóng xung kích pha lê nở tròn, mảnh pha lê văng; lớn dần rồi tan.
```

**31. Slime Pha Lê Băng - `slimephale`**
```
THÚ: Slime Pha Lê Băng (Ice Crystal Slime).
Ngoại hình: khối slime xanh băng trong suốt, tinh thể băng nhọn bên trong, mắt tròn.
Hàng 1: nảy tiến lên.
Hàng 2 (đánh thường): phình ra rồi đập xuống.
Hàng 3 (kỹ năng Mũi Tên Băng Giá): khung 1 co thân; khung 2 phình lớn; khung 3 bắn ra mảnh băng; khung 4 hồi thế.
Hàng 4 (VFX): mảnh băng nhọn bay thẳng sang phải, vệt sương lạnh phía sau; lớn dần rồi tan.
```

**32. Cú Tuyết Cổ Đại - `cutuyet`**
```
THÚ: Cú Tuyết Cổ Đại (Ancient Frost Owl).
Ngoại hình: cú trắng bạc to, vân xanh trên cánh, mắt vàng, mỏ khoằm. Bay lơ lửng, đáy thân trên đường nền chung. Cánh dang trọn trong ô.
Hàng 1: bay vỗ cánh đều.
Hàng 2 (đánh thường): mổ hoặc quắp vuốt.
Hàng 3 (kỹ năng Băng Vũ Liên Hoàn): khung 1 bay cao, cánh dang; khung 2 vỗ cánh; khung 3 phóng lông băng; khung 4 hồi thế.
Hàng 4 (VFX): năm lông vũ băng bay tỏa, vài hạt tuyết; lớn dần rồi tan.
```

**33. Cáo Tuyết Chín Đuôi Nhỏ - `caotuyet`**
```
THÚ: Cáo Tuyết Chín Đuôi Nhỏ (Frost Kitsune).
Ngoại hình: cáo trắng, chín đuôi xanh băng, ngọn lửa lạnh nhỏ ở đầu đuôi, mắt xanh lam.
Hàng 1: chạy nhanh nhẹ.
Hàng 2 (đánh thường): cào vuốt hoặc quất đuôi.
Hàng 3 (kỹ năng Hàn Băng Hồ Hỏa): khung 1 xòe chín đuôi; khung 2 lửa lạnh tụ ở đuôi; khung 3 phun lửa lạnh về trước; khung 4 hồi thế.
Hàng 4 (VFX): luồng lửa lạnh xanh băng phun liên tục thành dải, tia băng bay; lớn dần rồi tan.
```

**34. Tinh Linh Tuyết Nhỏ - `tinhlinhtuyet`**
```
THÚ: Tinh Linh Tuyết Nhỏ (Snow Wisp).
Ngoại hình: tinh linh bông tuyết nhỏ lơ lửng, thân tròn trắng xanh phát sáng nhẹ, mắt tròn, cánh tuyết nhỏ, đuôi bông tuyết xoáy.
Hàng 1: bay lơ lửng tiến lên.
Hàng 2 (đánh thường): phóng một đốm băng về trước.
Hàng 3 (kỹ năng Vòng Xoáy Bão Tuyết): khung 1 co lại; khung 2 xoay người; khung 3 xoay nhanh nhất tuyết tỏa; khung 4 hồi thế.
Hàng 4 (VFX): bão tuyết xoáy tròn, hạt tuyết bay vòng; lớn dần rồi tan.
```

## Boss (4 con, ảnh 4x5)

**35. Rồng Băng Cổ Đại - `boss-rongbang`**
```
BOSS: Rồng Băng Cổ Đại (Ancient Frost Wyvern).
Ngoại hình: rồng băng xanh trắng, cánh dơi phủ tinh thể băng, sừng băng, mắt xanh lam, đuôi gai băng. Cánh trọn trong ô, bay lơ lửng.
Hàng 1: bay vỗ cánh nặng.
Hàng 2 (nhẹ): vuốt hoặc cắn nhanh.
Hàng 3 (nặng): vỗ cánh hoặc quật đuôi mạnh.
Hàng 4 (kỹ năng Hơi Thở Băng Giá): ngửa đầu hít sâu, ngực sáng xanh; khung 3 phun, khung 4 hồi thế.
Hàng 5 (VFX): luồng băng hình quạt phun sang phải, tinh thể băng bay; lớn dần rồi tan.
```

**36. Gấu Tuyết Khổng Lồ Bọc Băng - `boss-gautuyet`**
```
BOSS: Gấu Tuyết Khổng Lồ Bọc Băng (Glacier Behemoth).
Ngoại hình: gấu trắng khổng lồ, giáp băng xanh phủ vai và lưng, gai băng, mắt xanh lam.
Hàng 1: chạy nặng, bốn chân dậm.
Hàng 2 (nhẹ): vả chân trước.
Hàng 3 (nặng): nhấc cả hai chân đập xuống.
Hàng 4 (kỹ năng Đại Địa Chấn Băng): đứng hai chân giơ cao hai tay; khung 3 đập đất, khung 4 hồi thế.
Hàng 5 (VFX): gai băng trồi liên hoàn từ mặt đất, nứt đất lan; lớn dần rồi tan.
```

**37. Người Tuyết Cổ Đại Yeti - `boss-yeti`**
```
BOSS: Người Tuyết Cổ Đại Yeti (Ancient Frost Yeti).
Ngoại hình: yeti lông trắng xám dài, mặt xanh nhạt, nanh to, cánh tay dài, mắt xanh băng.
Hàng 1: chạy chồm tay xuống đất.
Hàng 2 (nhẹ): đấm thẳng.
Hàng 3 (nặng): hai tay đập từ trên xuống.
Hàng 4 (kỹ năng Thiên Thạch Băng): nâng một tảng băng khổng lồ qua đầu; khung 3 ném đi, khung 4 hồi thế.
Hàng 5 (VFX): tảng băng nổ tung, mảnh băng văng, sân băng loang tròn; lớn dần rồi tan.
```

**38. Phượng Hoàng Băng Huyền Huyễn - `boss-phuonghoang`**
```
BOSS: Phượng Hoàng Băng Huyền Huyễn (Cryo Phoenix).
Ngoại hình: phượng hoàng băng xanh trắng, đuôi dài tinh thể, mào băng, cánh dang rộng phát sáng. Cánh và đuôi trọn trong ô, bay lơ lửng.
Hàng 1: bay vỗ cánh uyển chuyển nặng.
Hàng 2 (nhẹ): mổ hoặc cào vuốt.
Hàng 3 (nặng): vỗ cánh mạnh, quét về trước.
Hàng 4 (kỹ năng Tái Sinh Trong Băng): cánh khép bao lấy thân, thân bọc kén băng; khung sau băng sáng chói.
Hàng 5 (VFX): vùng pha lê băng nở tròn từ tâm, mảnh vỡ băng bay; lớn dần rồi tan.
```

---

# VÙNG 6 - NÚI LỬA (màu ô đề xuất: xanh lơ `#00FFFF`)

## Thú thường (8 con, ảnh 4x4)

**39. Chiến Mã Hắc Diện Thạch - `chienma`**
```
THÚ: Chiến Mã Hắc Diện Thạch (Obsidian Hellsteed).
Ngoại hình: ngựa chiến thân đá đen núi lửa, vết nứt dung nham cam sáng, bờm và đuôi bằng lửa, móng đỏ rực.
Hàng 1: phi nước đại.
Hàng 2 (đánh thường): nhấc vó trước đạp, hoặc cắn.
Hàng 3 (kỹ năng Bước Chân Địa Ngục): khung 1 giậm vó; khung 2 móng chạm đất bốc lửa; khung 3 giậm mạnh nhất; khung 4 hồi thế.
Hàng 4 (VFX): vệt dung nham dưới móng, dấu chân lửa nối tiếp, tia lửa bắn; lớn dần rồi tan.
```

**40. Khủng Long Ba Sừng Lửa - `khunglongbasung`**
```
THÚ: Khủng Long Ba Sừng Lửa (Magma Triceratops).
Ngoại hình: khủng long ba sừng da đỏ cam, mai đầu có vết nứt dung nham, ba sừng đen đầu cháy.
Hàng 1: chạy nặng, dậm chân.
Hàng 2 (đánh thường): húc sừng về trước.
Hàng 3 (kỹ năng Sừng Lửa Hất Tung): khung 1 cúi đầu, sừng chĩa; khung 2 lao tới; khung 3 hất đầu lên mạnh; khung 4 hồi thế.
Hàng 4 (VFX): hồ dung nham tròn trên mặt đất, tia lửa bắn lên; lớn dần rồi tan.
```

**41. Tê Giác Vỏ Nham Thạch - `tegiac`**
```
THÚ: Tê Giác Vỏ Nham Thạch (Lava Rhino).
Ngoại hình: tê giác da giáp đá nham thạch đen đỏ, sừng to cháy hồng, vết nứt dung nham trên thân.
Hàng 1: chạy nặng.
Hàng 2 (đánh thường): húc sừng.
Hàng 3 (kỹ năng Dung Nham Bùng Nổ): khung 1 nhấc hai chân trước; khung 2 giương cao; khung 3 dậm mạnh xuống; khung 4 hồi thế.
Hàng 4 (VFX): dung nham phun trào thành vòng tròn quanh tâm, đá nóng bắn lên; lớn dần rồi tan.
```

**42. Thằn Lằn Bay Cổ Đại - `thanglanbay`**
```
THÚ: Thằn Lằn Bay Cổ Đại (Volcanic Pterodactyl).
Ngoại hình: thằn lằn bay cánh da đỏ sẫm, mỏ dài nhọn, mào cháy, móng quắp lớn. Cánh trọn trong ô, bay lơ lửng.
Hàng 1: bay vỗ cánh.
Hàng 2 (đánh thường): mổ hoặc quắp vuốt.
Hàng 3 (kỹ năng Gắp Mồi Trên Không): khung 1 bay cao; khung 2 chúi xuống; khung 3 quắp chặt vuốt; khung 4 hồi thế.
Hàng 4 (VFX): xích lửa cháy quấn thành vòng, tia lửa; lớn dần rồi tan.
```

**43. Slime Dung Nham - `slimedungnham`**
```
THÚ: Slime Dung Nham (Magma Lava Slime).
Ngoại hình: khối slime dung nham đỏ cam sáng, lớp vỏ đen nứt, giọt nham nhỏ, mắt tròn.
Hàng 1: nảy tiến lên.
Hàng 2 (đánh thường): phình ra đập xuống, bắn tung nham.
Hàng 3 (kỹ năng Thân Thể Nóng Chảy): khung 1 co thân; khung 2 thân đỏ rực; khung 3 bốc cháy mạnh nhất; khung 4 hồi thế.
Hàng 4 (VFX): lửa thiêu cháy cuộn lên, giọt dung nham nhỏ bắn ra; lớn dần rồi tan.
```

**44. Kỳ Nhông Lửa - `kynhong`**
```
THÚ: Kỳ Nhông Lửa (Fire Salamander).
Ngoại hình: kỳ nhông thân đen đốm cam sáng, da nóng đỏ rực, đuôi dài.
Hàng 1: bò nhanh uốn thân.
Hàng 2 (đánh thường): cắn hoặc quật đuôi.
Hàng 3 (kỹ năng Liên Hoàn Cầu Nham): khung 1 há miệng ngậm nham; khung 2 ưỡn cổ; khung 3 khạc cầu nham; khung 4 hồi thế.
Hàng 4 (VFX): năm cầu dung nham bay liên tiếp sang phải, vệt lửa phía sau; lớn dần rồi tan.
```

**45. Chó Săn Địa Ngục - `chosan`**
```
THÚ: Chó Săn Địa Ngục (Hellhound).
Ngoại hình: chó săn đen, lông cháy đỏ, mắt đỏ rực, nanh dài, hơi thở lửa.
Hàng 1: chạy nước rút.
Hàng 2 (đánh thường): vồ cắn.
Hàng 3 (kỹ năng Hơi Thở Địa Ngục): khung 1 hít sâu; khung 2 ngực sáng lửa; khung 3 phun lửa; khung 4 hồi thế.
Hàng 4 (VFX): luồng lửa phun hình quạt sang phải, đốm lửa bắn; lớn dần rồi tan.
```

**46. Dơi Lửa Hang Động - `doilua`**
```
THÚ: Dơi Lửa Hang Động (Ember Bat).
Ngoại hình: dơi to cánh da đỏ sẫm viền lửa cam, tai to, nanh nhỏ, mắt vàng. Cánh trọn trong ô, bay lơ lửng.
Hàng 1: bay vỗ cánh nhanh.
Hàng 2 (đánh thường): cắn hoặc cào cánh.
Hàng 3 (kỹ năng Sóng Âm Nhiệt Huyết): khung 1 dang cánh; khung 2 há miệng; khung 3 phát sóng âm mạnh nhất; khung 4 hồi thế.
Hàng 4 (VFX): sóng âm đỏ cam hình quạt gợn lan sang phải; lớn dần rồi tan.
```

## Boss (4 con, ảnh 4x5)

**47. Hỏa Long Cổ Đại - `boss-hoalong`**
```
BOSS: Hỏa Long Cổ Đại (Primordial Volcano Dragon).
Ngoại hình: rồng lửa khổng lồ vảy đen đỏ, vết nứt dung nham sáng, sừng cong, cánh dơi lớn, mắt cam. Cánh trọn trong ô, bay lơ lửng.
Hàng 1: bay vỗ cánh nặng.
Hàng 2 (nhẹ): vuốt hoặc cắn.
Hàng 3 (nặng): quật đuôi hoặc đạp mạnh.
Hàng 4 (kỹ năng Tận Thế Thiên Thạch): ngửa đầu gầm, cánh dang rộng, triệu hồi; khung sau gầm mạnh nhất.
Hàng 5 (VFX): thiên thạch lửa rơi xuống, vũng dung nham loang; lớn dần rồi tan.
```

**48. Quái Vật Dung Nham Golem - `boss-golem`**
```
BOSS: Quái Vật Dung Nham Golem (Molten Obsidian Golem).
Ngoại hình: golem đá hắc diện thạch đen bóng, vết nứt dung nham cam sáng khắp thân, nắm đấm to, mắt sáng cam.
Hàng 1: bước nặng nề.
Hàng 2 (nhẹ): đấm thẳng.
Hàng 3 (nặng): hai tay đập từ trên xuống.
Hàng 4 (kỹ năng Ngục Tù Hắc Diện Thạch): giơ hai tay, dậm xuống đất; khung 3 dậm mạnh nhất, khung 4 hồi thế.
Hàng 5 (VFX): tường nham thạch trồi lên thành vòng tròn, lửa cháy dọc tường; lớn dần rồi tan.
```

**49. Khủng Long Bạo Chúa Lửa - `boss-trex`**
```
BOSS: Khủng Long Bạo Chúa Lửa (Magma T-Rex).
Ngoại hình: khủng long bạo chúa da đỏ đen, vết nứt dung nham sáng, hàm răng lớn, đuôi dài to, hai tay nhỏ.
Hàng 1: chạy nặng, dậm chân.
Hàng 2 (nhẹ): cắn.
Hàng 3 (nặng): quật đuôi hoặc húc đầu mạnh.
Hàng 4 (kỹ năng Tiếng Gầm Bá Chủ): ngửa đầu há miệng gầm, lửa bốc ra từ miệng; khung sau gầm mạnh nhất.
Hàng 5 (VFX): sóng âm lửa đỏ vàng lan tròn, tia lửa bay ra; lớn dần rồi tan.
```

**50. Tinh Linh Hỏa Phượng Hoàng - `boss-tinhlinhhoaphuong`**
```
BOSS: Tinh Linh Hỏa Phượng Hoàng (Ignis Arch-Phoenix).
Ngoại hình: phượng hoàng lửa đỏ vàng, đuôi dài lửa, mào lửa, cánh dang rộng cháy sáng. Cánh và đuôi trọn trong ô, bay lơ lửng.
Hàng 1: bay vỗ cánh uyển chuyển nặng.
Hàng 2 (nhẹ): mổ hoặc cào vuốt.
Hàng 3 (nặng): vỗ cánh mạnh quét về trước.
Hàng 4 (kỹ năng Niết Bàn Bất Diệt): cánh khép bao lấy thân, thân bọc khiên lửa; khung sau khiên rực nhất.
Hàng 5 (VFX): khiên lửa hình bán cầu bao quanh tâm, hạt tro sáng bay lên; lớn dần rồi tan.
```

---

## GHI CHÚ CHO CLAUDE PHIÊN SAU (khi nhận ảnh mới)

- Ảnh mới là **4 cột**, không phải 6. `tools/xu_ly_thu.py` đang chia lưới 6 cột: khi làm bước 1a cho vùng nào thì thêm cấu hình 4 cột cho vùng đó (ảnh Đồng Cỏ vẫn 6 cột, không đụng).
- Mỗi ô có **viền đen + nền một màu đặc**: cắt theo lưới ô (bỏ viền), xoá màu ô bằng flood fill từ mép (như mục 2 trong THEM-THU.md), cắt sát vật + neo chân giữa đáy ô.
- **Ánh xạ pha khung (4 khung/hàng)** thay cho ánh xạ 6 khung cũ: CHUẨN = khung 1, RA = khung 2 và 3, KẾT = khung 4. Cập nhật `pha` trong bảng loài của `thu.js` ở bước 1b, không dùng ánh xạ 6 khung của Đồng Cỏ.
- Hàng VFX: thú thường hàng 4, boss hàng 5; vẽ chế độ cộng sáng (`lighter`), neo tại đích đòn.
- Boss: hàng 2 `danh`, hàng 3 `danhnang`, hàng 4 `kynang`, hàng 5 `vfx`, hàng 1 `chay` (như đã chốt ở bảng mục 6).
- `boss-mangxa`: lưu ý khe hở giữa các vòng thân rắn (đã từng cần `HOLES`); `thanlan` hàng 3 là dither, không phải độ trong suốt.
- Token đẩy file do người dùng gửi trong chat, hết phiên thu hồi; không ghi vào repo.
