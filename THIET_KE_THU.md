==================================================
TỔNG HỢP PHÂN BỔ THÚ VÙNG & BOSS TRÊN BẢN ĐỒ (540x540 Ô) - BẢN SỬA 07/12/2026
==================================================

QUY TẮC CHUNG (đã sửa)
- Thú vùng (thú thường + boss) KHÔNG còn cưỡi được. Chỉ có tấn công / hỗ trợ.
- Thú vùng rớt trứng (thú thường). Boss ở 4 tế đàn của mỗi vùng (trừ Đồng Cỏ).
- Thú CƯỠI hiện chỉ có Ngựa thường (xem cuối file).
- Phân loại thú vùng: [CÔNG TẦM GẦN], [CÔNG TẦM XA], [HỖ TRỢ]. Boss: [BOSS TẦM GẦN], [BOSS TẦM XA].
- Mọi dòng "Nội tại: tăng tốc chạy khi cưỡi / miễn nhiễm debuff vùng" của thú vùng cũ đã bỏ vì gắn với việc cưỡi.
- Kỹ năng ghi "(đã chỉnh)" = bản cũ gắn với cưỡi/di chuyển nên đã đổi sang kiểu chiến đấu; số liệu mới là TẠM, cần cân lại.

==================================================
QUY TẮC RẢI THÚ THEO ĐÀN (thay cho số lượng theo góc cũ)
==================================================
- Mỗi loài thú thường xuất hiện theo ĐÀN, mỗi đàn 4 - 5 con cùng loài, đứng/đi quanh tâm đàn.
- Số đàn mỗi loài: mọi vùng 3 đàn/loài (Đồng Cỏ tăng từ 2 lên 3, người dùng chốt 10/12/2026).
- Rải vừa phải, không khít quá, không thưa quá: khoảng 1 đàn / 2.000 ô (khoảng 2 - 2,5 con mỗi 1.000 ô).
- Đề xuất khoảng cách (chỉnh được khi test): tâm 2 đàn bất kỳ cách nhau >= 35 ô; 2 đàn cùng loài cách nhau >= 60 ô; đàn cách đường đất >= 8 ô và cách sân tế đàn >= 20 ô; không rải trên nước, vật cản, bến cạn.
- Chia đều 4 góc (Đông Bắc, Tây Bắc, Đông Nam, Tây Nam) mỗi góc ~1/4 số đàn của vùng, các loài trộn đều, không dồn 1 loài vào 1 góc.
- Quảng Trường: không có thú chiến đấu, không boss (khu an toàn tuyệt đối). Sinh vật cảnh: bồ câu trắng, chim sẻ, bướm vàng.

--- QUẢNG TRƯỜNG TRUNG TÂM (Diện tích: ~1.500 - 2.000 ô) ---
* Số lượng trên map: 0 thú chiến đấu | 0 Boss.

--- BẢNG BẬC KỸ NĂNG THEO 6 VÙNG (người dùng chốt 10/12/2026: từ thấp lên cao, kỹ năng và CD phải tăng dần cho hợp lý; số là ĐỀ XUẤT, chỉnh khi duyệt) ---
| Bậc / vùng | % sát thương | Buff / debuff | Thời lượng | CD thật (giây) |
|---|---|---|---|---|
| 1 Đồng Cỏ | 50-80% | 10-20% (choáng tối đa 1s) | 3-5s | 16-22 |
| 2 Rừng Rậm | 60-90% | 15-25% (choáng 1,5s) | 4-6s | 12-18 |
| 3 Đầm Lầy | 70-100% | 20-25% (choáng 1,5s) | 5-6s | 11-17 |
| 4 Sa Mạc | 80-110% | 20-30% (choáng 2s) | 5-7s | 10-16 |
| 5 Núi Tuyết | 90-120% | 25-30% (choáng 2s, đóng băng 1,5s) | 6-7s | 9-15 |
| 6 Núi Lửa | 100-140% | 25-35% (choáng 2,5s) | 6-8s | 8-14 |
Trong khoảng của bậc: hỗ trợ/buff = CD dài nhất (buff chủ), sát thủ = CD ngắn nhất, khống chế = giữa. Boss: sát thương ~1,5 lần thú thường cùng bậc, CD 20-30s (giảm dần theo bậc), khống chế dài hơn 1 nấc. Kỹ năng cưng bằng hoặc yếu hơn hoang ~10% vì thú cưng tung thường xuyên. Thú mới ở 1b mỗi vùng PHẢI nằm trong khoảng của bậc vùng đó (trường `bac` trong `thu.js`).

--- VÙNG 1: ĐỒNG CỎ (Diện tích: ~12.000 ô) ---
* Số lượng trên map: 9 đàn (3 đàn x 3 loài) = 36 - 45 con thú thường | 0 Boss.
* Danh sách 3 loài thú gốc (Rớt trứng):
1. [CÔNG TẦM GẦN] Nai Sừng Xanh (Meadow Stag) [3 đàn]
   - Kỹ năng ĐƠN - Húc Sừng Đồng Cỏ (LÀM LẠI 10/12/2026). Vai trò: đột kích + làm chậm. HOANG: lao húc người 80% sát thương + đẩy lùi nhẹ. CƯNG: lao húc kẻ địch gần chủ nhất, 80% + đẩy lùi + DEBUFF làm chậm 20% tốc chạy kẻ địch 3s. CD: 18s. [Bậc 1]
2. [HỖ TRỢ] Cừu Bông Khổng Lồ (Fluffy Giant Sheep) [3 đàn]
   - Kỹ năng HỖ TRỢ - Bộ Lông Êm Ái (LÀM LẠI 10/12/2026). Vai trò: hỗ trợ phòng thủ. HOANG: TỰ BUFF, chính nó giảm 15% sát thương nhận 5s. CƯNG: BUFF NGƯỜI CHƠI giảm 15% sát thương nhận 5s (thú tự nhận 8%). CD: 22s. [Bậc 1]
3. [CÔNG TẦM GẦN] Slime Lá Xanh (Leaf Slime) [3 đàn]
   - Kỹ năng ĐƠN - Bong Bóng Nhựa Cây (LÀM LẠI 10/12/2026). Vai trò: gây suy yếu. HOANG: phun bong bóng vào người 50% + DEBUFF giảm 15% tốc độ đánh 5s. CƯNG: phun vào kẻ địch đang đánh chủ, 50% + DEBUFF giảm 15% tốc độ đánh 5s. CD: 16s. [Bậc 1]

--- VÙNG 2: RỪNG RẬM (Diện tích: ~24.000 ô) ---
* Số lượng trên map: 12 đàn (3 đàn x 4 loài) = 48 - 60 con thú thường | 4 Boss (1 Boss/tế đàn).
* Danh sách 4 loài thú gốc (Rớt trứng):
1. [CÔNG TẦM GẦN] Heo Rừng Ngà Lớn (Tusked Wild Boar) [3 đàn]
   - Kỹ năng KHỐNG CHẾ AOE - Húc Ngà Xuyên Rừng (LÀM LẠI 10/12/2026). Vai trò: khống chế + tiên phong. HOANG: lao húc người 80%, hất văng sang 2 bên. CƯNG: lao chắn trước chủ, hất văng kẻ địch 2 bên 80% + DEBUFF choáng 1,5s. CD: 16s. [Bậc 2]
2. [CÔNG TẦM GẦN] Raptor Lông Vũ Cổ Đại (Feathered Velociraptor) [3 đàn]
   - Kỹ năng ĐƠN - Bước Nhảy Săn Mồi (LÀM LẠI 10/12/2026). Vai trò: sát thủ cơ động. HOANG: lướt xuyên người 80% + TỰ BUFF +25% tốc chạy 4s. CƯNG: lướt xuyên kẻ địch 80% + BUFF chủ +20% tốc chạy 4s. CD: 12s. [Bậc 2]
3. [CÔNG TẦM GẦN] Báo Đen Bóng Tối (Shadow Panther) [3 đàn]
   - Kỹ năng ĐƠN - Vuốt Xé Bóng Đêm (LÀM LẠI 10/12/2026). Vai trò: sát thủ + gây suy yếu. HOANG: vồ người gây chảy máu 6s (tổng 80%). CƯNG: vồ kẻ địch gần chủ, chảy máu 6s (tổng 80%) + DEBUFF giảm 20% giáp 6s. CD: 14s. [Bậc 2]
4. [CÔNG TẦM GẦN] Sói Xám Rừng Sâu (Timber Wolf) [3 đàn]
   - Kỹ năng BUFF + AOE - Bản Năng Bầy Đàn (LÀM LẠI 10/12/2026, không còn là bị động). Vai trò: hỗ trợ tốc đánh. HOANG: hú rồi xoáy cắn quanh thân 60% + TỰ BUFF +25% tốc độ đánh 6s. CƯNG: tiếng hú BUFF NGƯỜI CHƠI +20% tốc độ đánh 6s, xoáy cắn kẻ địch quanh thân 60%. CD: 16s. [Bậc 2]

* Danh sách 4 Boss Rừng Rậm (1 con/tế đàn, không cưỡi):
1. [BOSS TẦM GẦN] Gấu Cổ Đại Rêu Phong (Ancient Mossback Bear)
   - Kỹ năng AOE - Tiếng Gầm Sơn Lâm: Gầm vang làm choáng diện rộng 2.5s và gây 70% sát thương. CD: 20s.
2. [BOSS TẦM GẦN] Hổ Răng Kiếm Tiền Sử (Sabertooth Tiger)
   - Kỹ năng ĐƠN - Liên Hoàn Nanh Kiếm: Lao thẳng cắn xé mục tiêu 10 lần (mỗi lần 8% sát thương) và giảm 15% giáp địch trong 10s. CD: 25s.
3. [BOSS TẦM GẦN] Mãng Xà Rừng Sâu (Deepwood Python)
   - Kỹ năng ĐƠN - Siết Chặt Tử Thần: Quấn trói mục tiêu tại chỗ 4s và gây 80% sát thương chuẩn. CD: 22s.
4. [BOSS TẦM XA] Tinh Linh Cổ Thụ (Ancient Treant Guardian)
   - Kỹ năng SUPPORT - Nhựa Sống Đại Ngàn: Hồi 20% máu tối đa cho đồng minh trong vòng tròn và xóa toàn bộ DEBUFF. CD: 25s.

--- VÙNG 3: ĐẦM LẦY (Diện tích: ~31.000 ô) ---
* DEBUFF Vùng: Khí Độc (mất 0.1% máu/giây, cộng dồn tối đa 10 tầng).
* Số lượng trên map: 15 đàn (3 đàn x 5 loài) = 60 - 75 con thú thường | 4 Boss.
* Danh sách 5 loài thú gốc (Rớt trứng):
1. [CÔNG TẦM GẦN] Cóc Khổng Lồ Đốm Tím (Giant Swamp Toad) [3 đàn]
   - Kỹ năng AOE - Cú Bật Đầm Lầy (đã chỉnh): Nhảy vọt tới mục tiêu, đáp xuống gây 70% sát thương diện nhỏ và giảm 15% tốc chạy địch trong 3s. CD: 12s.
2. [HỖ TRỢ] Rùa Đá Cổ Đại (Ancient Snapping Tortoise) [3 đàn]
   - Kỹ năng HỖ TRỢ - Mai Đá Hộ Mệnh: Tạo khiên bằng 30% máu tối đa của chủ trong 5s. CD: 25s.
3. [CÔNG TẦM GẦN] Slime Độc Axit (Toxic Acid Slime) [3 đàn]
   - Kỹ năng AOE - Vũng Bùn Ăn Mòn: Tạo vũng độc trong 8s gây 8% sát thương/giây và giảm 15% hồi máu của địch. CD: 22s.
4. [CÔNG TẦM XA] Chuồn Chuồn Khổng Lồ (Giant Dragonfly) [3 đàn]
   - Kỹ năng AOE - Lốc Cánh Độc Tố: Bay quanh chủ 6s tạo luồng gió độc gây 10% sát thương/giây và đẩy lùi quái. CD: 25s.
5. [CÔNG TẦM XA] Cây Ăn Thịt Đầm Lầy (Venom Flytrap) [3 đàn]
   - Kỹ năng HỖ TRỢ - Gieo Mầm Tử Thần: Phun hạt tạo tối đa 5 cây con hỗ trợ bắn độc (mỗi cây 6% sát thương/đòn), tồn tại 15s. CD: 30s.

* Danh sách 4 Boss Đầm Lầy (1 con/tế đàn, không cưỡi):
1. [BOSS TẦM GẦN] Thủy Quái Cá Sấu Cổ Đại (Primeval Swamp Crocodile)
   - Nội tại: Bơi được dưới nước.
   - Kỹ năng AOE - Cú Táp Đầm Lầy: Lao tới táp hình quạt gây 120% sát thương chí mạng và chảy máu bằng 20% sát thương gây ra trong 3s. CD: 22s.
2. [BOSS TẦM XA] Rết Độc Khổng Lồ (Giant Venom Centipede)
   - Kỹ năng AOE - Mưa Gai Kịch Độc: Phun mưa gai hình nón gây 110% sát thương và khiến địch trúng độc mất 4% máu/giây trong 8s. CD: 25s.
3. [BOSS TẦM GẦN] Vua Nấm Huyền Huyễn (Myconid Spore King)
   - Kỹ năng BUFF - Bào Tử Hưng Phấn: Tỏa sương mù giúp chủ tăng 35% tốc đánh và 20% né tránh trong 8s; địch chạm phải bị gây mê 2s. CD: 22s.
4. [BOSS TẦM XA] Mãng Xà Thủy Quái Hydra (Swamp Hydra)
   - Kỹ năng AOE - Ánh Nhìn Hóa Đá: Bắn tia sáng hình quạt gây 140% sát thương, hóa đá bất động địch trong 3.5s và giảm 20% giáp, hồi máu, tốc đánh trong 10s. CD: 35s.

--- VÙNG 4: SA MẠC (Diện tích: ~39.000 ô) ---
* DEBUFF Vùng: Nóng (giảm 20% tấn công và 20% máu tối đa).
* Số lượng trên map: 18 đàn (3 đàn x 6 loài) = 72 - 90 con thú thường | 4 Boss.
* Danh sách 6 loài thú gốc (Rớt trứng):
1. [HỖ TRỢ] Lạc Đà Hai Bướu Sa Mạc (Desert Dromedary) [3 đàn]
   - Kỹ năng HỖ TRỢ - Nguồn Nước Dự Trữ (đã chỉnh): Hồi 1% máu tối đa mỗi giây cho chủ trong 6s. CD: 20s.
2. [CÔNG TẦM GẦN] Thằn Lằn Gai Khổng Lồ (Giant Thorny Lizard) [3 đàn]
   - Kỹ năng ĐƠN - Ẩn Mình Trong Cát (đã chỉnh): Thú tàng hình 6s; đòn đánh đầu tiên khi lộ diện gây thêm 80% sát thương. CD: 25s.
3. [CÔNG TẦM GẦN] Đà Điểu Sa Mạc Cổ Đại (Ancient Desert Ostrich) [3 đàn]
   - Kỹ năng BUFF - Cuồng Phong Sa Mạc (đã chỉnh): Tăng 40% tốc đánh và 20% tốc chạy cho bản thân trong 8s. CD: 20s.
4. [CÔNG TẦM XA] Bọ Cạp Đuôi Độc (Venomous Scorpion) [3 đàn]
   - Kỹ năng ĐƠN - Đuôi Chích Nọc Nóng: Phóng gai độc gây 75% sát thương và áp đặt DEBUFF Nóng lên địch trong 6s. CD: 18s.
5. [CÔNG TẦM XA] Slime Cát Lốc (Sandstorm Slime) [3 đàn]
   - Kỹ năng AOE - Bão Cát Tí Hon: Xoáy cát hút nhẹ kẻ địch, gây 80% sát thương và làm mù (-25% chính xác) trong 5s. CD: 16s. (nâng lên cho khớp bảng bậc 4, người dùng duyệt 10/12/2026)
6. [CÔNG TẦM GẦN] Rắn Hổ Mang Cát (Dune Cobra) [3 đàn]
   - Kỹ năng ĐƠN - Nọc Độc Xuyên Tâm: Phun nọc độc tầm trung gây 85% sát thương chuẩn. CD: 16s.

* Danh sách 4 Boss Sa Mạc (1 con/tế đàn, không cưỡi):
1. [BOSS TẦM XA] Giun Cát Khổng Lồ Cổ Đại (Ancient Sandworm)
   - Kỹ năng AOE - Địa Chấn Độn Thổ: Chui xuống cát trồi lên hất tung địch vòng tròn lớn, gây 130% sát thương và giảm 50% tốc chạy, 20% tốc đánh trong 8s. CD: 30s.
2. [BOSS TẦM GẦN] Nhân Sư Đá Sa Thạch (Sandstone Sphinx)
   - Kỹ năng BUFF - Hộ Thuẫn Kim Tự Tháp: Tạo khiên cát giảm 30% sát thương nhận vào trong 12s. CD: 30s.
3. [BOSS TẦM GẦN] Bọ Hung Hoàng Kim Huyền Huyễn (Golden Scarab Monarch)
   - Kỹ năng ĐƠN - Bão Đạn Cát Vàng: Bắn cát 15 lần liên tục phía trước, mỗi lần 6% sát thương chuẩn kèm đẩy lùi nhẹ. CD: 25s.
4. [BOSS TẦM XA] Chim Ưng Sa Mạc (Desert Sun Roc)
   - Kỹ năng AOE - Lốc Xoáy Hủy Diệt: Tạo lốc cát hút địch vào tâm rồi nổ đẩy văng ra, gây 150% sát thương chuẩn và dính DEBUFF Nóng. CD: 28s.

--- VÙNG 5: NÚI TUYẾT (Diện tích: ~46.500 ô) ---
* DEBUFF Vùng: Lạnh (giảm 30% tốc đánh, 30% tốc chạy và trượt chân trên băng).
* Số lượng trên map: 21 đàn (3 đàn x 7 loài) = 84 - 105 con thú thường | 4 Boss.
* Danh sách 7 loài thú gốc (Rớt trứng):
1. [CÔNG TẦM GẦN] Sói Tuyết Bờm Băng (Frostmane Direwolf) [3 đàn]
   - Kỹ năng BUFF - Tiếng Tru Đầu Đàn (bậc 5, đã duyệt 11/12/2026): HOANG tự +25% sát thương, tốc đánh, tốc chạy 6s (đủ 2 con cùng đàn quanh: 30% 8s); CƯNG buff chủ +25% tốc đánh + tốc chạy 6s. CD: 15s.
2. [CÔNG TẦM GẦN] Voi Ma Mút Cổ Đại (Ancient Woolly Mammoth) [3 đàn]
   - Kỹ năng AOE - Kỷ Băng Hà (bậc 5, đã duyệt 11/12/2026): HOANG dẫm đất, gai băng quanh thân, 110% + đóng băng 1,5s; CƯNG dẫm dưới chân địch gần chủ 100% + đóng băng 1s. CD: 15s.
3. [CÔNG TẦM GẦN] Tuần Lộc Sừng Pha Lê (Crystal Reindeer) [3 đàn]
   - Kỹ năng ĐƠN - Cú Đá Hậu Pha Lê (bậc 5, đã duyệt 11/12/2026): HOANG đá hậu hình quạt 120% + hất văng, va vật cản choáng 2s; CƯNG đá địch gần chủ 110%, choáng 1s. CD: 13s.
4. [CÔNG TẦM XA] Slime Pha Lê Băng (Ice Crystal Slime) [3 đàn]
   - Kỹ năng ĐƠN - Mũi Tên Băng Giá (bậc 5, đã duyệt 11/12/2026): HOANG bắn dải 110% + Lạnh 6s (giảm 25% tốc đánh + tốc chạy); CƯNG bắn địch gần chủ 100% + Lạnh. CD: 12s.
5. [CÔNG TẦM XA] Cú Tuyết Cổ Đại (Ancient Frost Owl) [3 đàn]
   - Kỹ năng ĐƠN - Băng Vũ Liên Hoàn (bậc 5, đã duyệt 11/12/2026): HOANG bắn 5 lông vũ băng theo dải (mỗi lông 22%, tổng 110%) + Lạnh 6s; CƯNG bay quanh chủ bắn địch gần chủ 100% + Lạnh. CD: 13s.
6. [CÔNG TẦM XA] Cáo Tuyết Chín Đuôi Nhỏ (Frost Kitsune) [3 đàn]
   - Kỹ năng ĐƠN - Hàn Băng Hồ Hỏa (bậc 5, đã duyệt 11/12/2026): HOANG phun lửa lạnh theo dải, 5 nhịp x 24% (tổng 120%), mỗi nhịp 10% đóng băng 1,5s; CƯNG phun địch gần chủ 110%. CD: 15s.
7. [HỖ TRỢ] Tinh Linh Tuyết Nhỏ (Snow Wisp) [3 đàn]
   - Kỹ năng DEBUFF - Vòng Xoáy Bão Tuyết (bậc 5, đã duyệt 11/12/2026): HOANG bão tuyết quanh thân 7s, tổng 100% + giảm 30% tốc chạy địch; CƯNG bão tuyết quanh CHỦ. CD: 15s.

* Danh sách 4 Boss Núi Tuyết (1 con/tế đàn, không cưỡi):
1. [BOSS TẦM XA] Rồng Băng Cổ Đại (Ancient Frost Wyvern)
   - Nội tại: Bay qua được hồ nước.
   - Kỹ năng AOE - Hơi Thở Băng Giá (bậc 5, đã duyệt 11/12/2026): phun băng theo dải rộng, 120% sát thương + đóng băng 2s. CD: 28s.
2. [BOSS TẦM GẦN] Gấu Tuyết Khổng Lồ Bọc Băng (Glacier Behemoth)
   - Kỹ năng AOE - Đại Địa Chấn Băng (bậc 5, đã duyệt 11/12/2026): gai băng liên hoàn quanh thân, 5 nhịp x 24% (tổng 120%) + Lạnh 8s. CD: 28s.
3. [BOSS TẦM GẦN] Người Tuyết Cổ Đại Yeti (Ancient Frost Yeti)
   - Kỹ năng AOE - Thiên Thạch Băng (bậc 5, đã duyệt 11/12/2026): ném tảng băng theo dải dài, nổ 150% sát thương, sân băng giảm 50% tốc chạy 8s (sân băng chỉ ghi dữ liệu). CD: 30s.
4. [BOSS TẦM XA] Phượng Hoàng Băng Huyền Huyễn (Cryo Phoenix)
   - Kỹ năng - Tái Sinh Trong Băng (bậc 5, đã duyệt 11/12/2026): bọc pha lê, vùng quanh thân 8s, 25%/s (~100% tổng) + giảm 30% tốc chạy; hồi sinh chủ 1 lần 50% máu chỉ ghi dữ liệu. CD: 30s.

--- VÙNG 6: NÚI LỬA (Diện tích: ~54.000 ô) ---
* DEBUFF Vùng: Bỏng (giảm 30% giáp, 30% hồi máu, 30% tốc chạy và mất 0.5% máu/giây; cộng dồn 1 tầng/phút, tối đa 10 tầng).
* Số lượng trên map: 24 đàn (3 đàn x 8 loài) = 96 - 120 con thú thường | 4 Boss.
* Danh sách 8 loài thú gốc (Rớt trứng):
1. [CÔNG TẦM GẦN] Chiến Mã Hắc Diện Thạch (Obsidian Hellsteed) [3 đàn]
   - Kỹ năng - Bước Chân Địa Ngục (người dùng đổi 11/12/2026): LƯỚT tới theo đường thẳng, để lại vệt dung nham dọc đường lướt tồn tại ~5s; địch giẫm vào bị dính Bỏng. (Bản cũ: bị động, di chuyển để lại vệt dung nham 3s.)
2. [CÔNG TẦM GẦN] Khủng Long Ba Sừng Lửa (Magma Triceratops) [3 đàn]
   - Kỹ năng AOE - Sừng Lửa Hất Tung: Lao tới hất tung địch hình quạt và tạo hồ dung nham tồn tại 8s khiến địch rơi xuống dính 5 tầng Bỏng trong 5s. CD: 35s.
3. [CÔNG TẦM GẦN] Tê Giác Vỏ Nham Thạch (Lava Rhino) [3 đàn]
   - Kỹ năng AOE - Dung Nham Bùng Nổ: Dậm mạnh 2 chân trước làm dung nham phun trào xung quanh trong 8s, gây 5 tầng Bỏng trong 5s cho địch trong vùng. CD: 35s.
4. [CÔNG TẦM GẦN] Đại Bàng Hỏa Diệm (Blaze Eagle; trước là Thằn Lằn Bay Cổ Đại, người dùng đổi 11/12/2026 vì vẽ đại bàng; id ảnh `thanglanbay`) [3 đàn]
   - Kỹ năng ĐƠN - Gắp Mồi Trên Không (đã chỉnh): Lao tới quắp chặt 1 mục tiêu trong 6s (địch không thể đánh trả, mất 2% máu/giây; chủ vẫn tấn công được). CD: 35s.
5. [CÔNG TẦM GẦN] Slime Dung Nham (Magma Lava Slime) [3 đàn]
   - Kỹ năng BỊ ĐỘNG - Thân Thể Nóng Chảy: Đòn đánh thường thiêu đốt kẻ địch gây thêm 15% sát thương chuẩn mỗi giây trong 3s.
6. [CÔNG TẦM XA] Kỳ Nhông Lửa (Fire Salamander) [3 đàn]
   - Kỹ năng ĐƠN - Liên Hoàn Cầu Nham: Khạc dung nham 5 lần vào địch, mỗi lần trúng cộng thêm 1 tầng Bỏng trong 8s. CD: 25s.
7. [CÔNG TẦM GẦN] Chó Săn Địa Ngục (Hellhound) [3 đàn]
   - Kỹ năng AOE - Hơi Thở Địa Ngục: Phun lửa hình quạt trong 5s, thiêu đốt kẻ địch gây 15% sát thương chuẩn mỗi giây trong 4s. CD: 25s.
8. [CÔNG TẦM XA] Dơi Lửa Hang Động (Ember Bat) [3 đàn]
   - Kỹ năng AOE - Sóng Âm Nhiệt Huyết: Bắn sóng âm hình quạt trong 6s đẩy lùi địch và gây 20% sát thương mỗi giây. CD: 25s.

* Danh sách 4 Boss Núi Lửa (1 con/tế đàn, không cưỡi):
1. [BOSS TẦM XA] Hỏa Long Cổ Đại (Primordial Volcano Dragon)
   - Nội tại: Bay lướt qua mọi hồ.
   - Kỹ năng AOE - Tận Thế Thiên Thạch: Triệu hồi mưa thiên thạch trong 8s gây 200% sát thương kèm vũng dung nham giữ chân địch và cộng 1 tầng Bỏng/giây (tối đa 10 tầng). CD: 45s.
2. [BOSS TẦM GẦN] Quái Vật Dung Nham Golem (Molten Obsidian Golem)
   - Kỹ năng AOE - Ngục Tù Hắc Diện Thạch: Dựng tường nham thạch nhốt địch bên trong suốt 8s (chặn đòn từ trong bắn ra, chủ nhân ở ngoài bắn vào được) kèm thiêu đốt 15% sát thương chuẩn/giây. CD: 40s.
3. [BOSS TẦM GẦN] Khủng Long Bạo Chúa Lửa (Magma T-Rex)
   - Kỹ năng BUFF & DEBUFF - Tiếng Gầm Bá Chủ: Chủ nhân cuồng nộ tăng 50% công, tốc đánh, chí mạng, tốc chạy trong 15s; địch xung quanh khiếp sợ giảm 30% công, tốc đánh, giáp, tốc chạy trong 15s. CD: 45s.
4. [BOSS TẦM XA] Tinh Linh Hỏa Phượng Hoàng (Ignis Arch-Phoenix)
   - Kỹ năng BỊ ĐỘNG - Niết Bàn Bất Diệt: Khi máu chủ dưới 20%, tạo khiên lửa bằng 50% máu tối đa trong 12s; nếu khiên trụ vững sẽ hồi 100% máu và miễn nhiễm mọi sát thương + DEBUFF trong 5s (nếu khiên vỡ chủ còn 1 máu). CD: 90s.

==================================================
TỔNG CỘNG TOÀN BẢN ĐỒ (đã tính lại):
- Thú thường: 99 đàn (Đồng Cỏ 9, Rừng Rậm 12, Đầm Lầy 15, Sa Mạc 18, Núi Tuyết 21, Núi Lửa 24), mỗi đàn 4 - 5 con => khoảng 396 - 495 con (trung bình ~445), thuộc 33 loài.
- Boss: 20 cá thể (20 loài riêng biệt, 4 con/vùng từ Vùng 2 - 6, đặt ở 4 tế đàn mỗi vùng).
==================================================

==================================================
CƠ CHẾ SẼ LÀM SAU (chưa làm, chỉ ghi chú)
- Thú vùng tự nhiên lâu lâu đánh nhau với nhau (giữa các đàn / các loài trong cùng vùng). Cần chốt sau: đàn nào đánh đàn nào, tần suất, có chết/rớt đồ không, người chơi có tham gia được không.
==================================================

==================================================
QUY ƯỚC CẤU TRÚC SPRITE SHEET (2D CHIBI PIXEL ART)
- Góc nhìn: Nghiêng 3/4 Top-Down (60 - 65 độ), hướng mặt sang Phải (Front-Right).
- Nền tách ảnh (Chroma Key): Màu xám trung tính (#808080).
- Số cột mặc định: 6 cột (6 frames mượt cho mỗi hành động).
==================================================

1. CẤU TRÚC ẢNH NGỰA THƯỜNG (3 Hàng x 5 Cột, nền trắng)
   * Hàng 1: Đứng. Hàng 2: Chạy. Hàng 3: Bụi + Dấu Chân.

2. CẤU TRÚC ẢNH THÚ VÙNG - thú thường (Đuôi file: _4x6.png - 4 Hàng x 6 Cột)
   * Hàng 1: Sprite Chạy (Run Cycle).
   * Hàng 2: Sprite Đánh Thường (Basic Attack 1 - đòn đánh đơn giản).
   * Hàng 3: Sprite Dùng Kỹ Năng (Skill Cast - động tác thi triển chiêu).
   * Hàng 4: Sprite Hiệu Ứng Kỹ Năng (Standalone Skill VFX - tách rời không dính thú).
   (Thú vùng không còn cưỡi nên không cần yên cương.)

3. CẤU TRÚC ẢNH BOSS VÙNG (Đuôi file: _5x6.png - 5 Hàng x 6 Cột)
   * Hàng 1: Sprite Chạy (Heavy Run Cycle).
   * Hàng 2: Sprite Đánh Thường 1 (Basic Attack 1 - đòn đánh đơn giản).
   * Hàng 3: Sprite Đánh Thường 2 (Basic Attack 2 - đòn đánh nặng có lực).
   * Hàng 4: Sprite Dùng Kỹ Năng (Skill Cast - động tác gầm/tụ lực tung chiêu).
   * Hàng 5: Sprite Hiệu Ứng Kỹ Năng (Standalone Skill VFX - tách rời không dính Boss).

==================================================
THÚ CƯỠI
==================================================
1. Ngựa thường (ngua-thuong) - Tăng 20% tốc độ chạy. Không tham gia chiến đấu.
==================================================
