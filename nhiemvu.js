// ===== NHIỆM VỤ CỐT TRUYỆN (bước A1, 17/12/2026): dữ liệu + trạng thái + API báo sự kiện. CHƯA vẽ khung / mũi tên (A2-A4).
// Nhiệm vụ là DỮ LIỆU: { id, npc, ten, muc: [{ sk, ten, can, co, nhan, loi }], thuong }.
//   sk = loại sự kiện game báo qua NV.bao(sk, ten, so). 'npc' = bấm nói chuyện NPC (ten = tên NPC), so mặc định 1.
// Chưa có lưu game: tải lại là làm lại từ đầu (như mọi thứ khác).
(function () {
  // NV0: giới thiệu hết NPC quảng trường (người dùng yêu cầu 17/12). Lần ĐẦU bấm mỗi NPC chỉ nghe giới thiệu; bấm lần sau mới dùng chức năng.
  const NPC_LOI = [
    ['Trưởng làng', 'Ta là Trưởng làng. Việc lớn của làng đều qua ta.'],
    ['Ly Ly', 'Mình là Ly Ly. Mỗi ngày mình có việc nhỏ cho bạn làm.'],
    ['Thương nhân', 'Ta buôn bán đủ thứ. Sạp chợ sắp mở, con ghé mua bán nhé.'],
    ['Thợ rèn', 'Mang nguyên liệu tới, ta chế vũ khí và trang bị cho con.'],
    ['Thợ may', 'Ta xe dây thừng và may áo từ vải, lá.'],
    ['Thợ khai thác', 'Ta nâng khả năng thu thập của Rìu, Cúp, Liềm cho con.'],
    ['Đầu bếp', 'Ta giữ sổ công thức. Nấu món thì ra bếp nhé.'],
    ['Dược sư', 'Ta chế thuốc từ thảo dược. Có thuốc mới sống sót qua đêm.'],
    ['Thợ săn', 'Đánh nhiều một loại vũ khí, ta dạy con thông thạo nó.'],
    ['Thu thập', 'Ta sẽ ép Totem, Rune cho vũ khí, giáp và thú. Chưa mở, chờ nhé.'],
    ['Ngư phủ', 'Nghề câu cá sắp mở. Khi có cần câu, cứ tới tìm ta.'],
    ['Chủ trại thú cưỡi', 'Quay máy gacha ra thú cưỡi, chạy nhanh lại đánh giỏi.'],
    ['Người nuôi thú cưng', 'Ấp trứng, nuôi thú cưng, nó theo con đi săn.'],
    ['Kho', 'Đồ nhiều quá thì gửi Kho, khỏi lo đầy túi.']
  ];
  const DS = [
    {
      id: 'lamquen', npc: 'Trưởng làng', ten: 'Làm quen làng Booga',
      mota: 'Đi chào hết mọi người ở quảng trường.',
      muc: NPC_LOI.map(a => ({ sk: 'npc', ten: a[0], can: 1, co: 0, nhan: a[0], loi: a[1] })),
      thuong: { voso: 30 }   // đề xuất: 30 Vỏ Sò (nhỏ, vì NV4 sẽ tặng 50 Sò để chế vũ khí)
    },
    {                                                // B1 (17/12): NV1 Trưởng làng. Hình nộm đứng yên nên Lăn và Đỡ chỉ cần làm 1 lần (không cần trúng nộm).
      id: 'hinhnom', npc: 'Trưởng làng', ten: 'Luyện tay với hình nộm',
      mota: 'Ra bãi hình nộm, tập Đánh, Lăn, Đỡ.',
      muc: [
        { sk: 'nom', ten: 'Đánh', can: 5, co: 0, nhan: 'Đánh hình nộm', den: 'Hình nộm' },
        { sk: 'nom', ten: 'Lăn', can: 1, co: 0, nhan: 'Bấm nút Lăn' },
        { sk: 'nom', ten: 'Đỡ', can: 1, co: 0, nhan: 'Giữ nút Đỡ' }
      ],
      thuong: { congCu: true }                      // tặng Rìu, Cúp, Liềm gỗ + trang hướng dẫn (chuyển từ quà khi gặp Trưởng làng)
    },
    {                                                // B2 (17/12): NV2 Thợ may. Dây thừng làm ở Khung Dệt (chetao.js), lấy đồ xong mới tính.
      id: 'daythung', npc: 'Thợ may', ten: 'Xe dây thừng',
      mota: 'Học xe Dây thừng ở Thợ may.',
      muc: [
        { sk: 'gap', ten: 'Thợ may', can: 1, co: 0, nhan: 'Gặp Thợ may', den: 'Thợ may',
          loi: ['Dây thừng xe từ Cỏ sợi, 3 sợi ra 1 dây. Con ra đồng cắt 6 Cỏ sợi bằng Liềm, tay không cũng được.', 'Mang cỏ tới Khung Dệt của ta, chọn Dây thừng, đợi xong rồi bấm Lấy đồ. Xe đủ 2 dây nhé.'] },
        { sk: 'nhat', ten: 'Cỏ sợi', can: 6, co: 0, nhan: 'Cắt Cỏ sợi', den: 'vat:Cỏ sợi' },
        { sk: 'che', ten: 'Dây thừng', can: 2, co: 0, nhan: 'Xe Dây thừng (Khung Dệt)', den: 'Khung Dệt' }
      ],
      thuong: { kn: 0.3 },                           // 30% KN cần để lên cấp hiện tại
      loiXong: 'Giờ sang gặp Thợ rèn, người chế vũ khí cho con nhé.'
    },
    {                                                // B3 (17/12): NV3 Thợ rèn. Gel slime rơi từ Slime (1-3 / con, phải nhặt); xong thì bù cho đủ 2 để chế vũ khí ở NV4.
      id: 'gosime', npc: 'Thợ rèn', ten: 'Nguyên liệu chế vũ khí',
      mota: 'Chặt Gỗ, hạ Slime lấy Gel slime.',
      muc: [
        { sk: 'gap', ten: 'Thợ rèn', can: 1, co: 0, nhan: 'Gặp Thợ rèn', den: 'Thợ rèn',
          loi: ['Muốn có vũ khí, con cần Gỗ và Gel slime. Dùng Rìu chặt cây lấy 8 Gỗ, mỗi cây ra 3 Gỗ.', 'Rồi hạ 5 con Slime ngoài đồng, chúng rơi Gel slime. Nhớ nhặt Gel slime dưới xác chúng.'] },
        { sk: 'nhat', ten: 'Gỗ', can: 8, co: 0, nhan: 'Chặt Gỗ (cần mặc Rìu)', den: 'vat:Gỗ' },
        { sk: 'giet', ten: 'slime', can: 5, co: 0, nhan: 'Hạ Slime', den: 'thu:slime' }
      ],
      thuong: { bu: { 'Gel slime': 2 } },            // đủ 2 Gel slime (Kiếm, Boomerang cần Gel slime)
      loiXong: 'Đủ Gỗ và Gel slime rồi. Quay lại gặp ta, ta giúp con chế vũ khí.'
    },
    {                                                // B4 (17/12): NV4 Thợ rèn. Người chơi TỰ CHỌN 1 vũ khí bậc Gỗ (kiếm, đao, rìu chiến, búa, thương, cung, nỏ, boomerang; người dùng chốt 17/12).
                                                     // Tặng 50 Vỏ Sò + bù nguyên liệu bằng mức CAO NHẤT mỗi thứ qua 8 công thức bậc 1 (congthuc.js), nên chọn món nào cũng đủ, không kẹt.
      id: 'vukhi', npc: 'Thợ rèn', ten: 'Vũ khí đầu tiên',
      mota: 'Tự chọn chế 1 vũ khí ở Thợ rèn rồi mặc vào.',
      muc: [
        { sk: 'gap', ten: 'Thợ rèn', can: 1, co: 0, nhan: 'Gặp Thợ rèn', den: 'Thợ rèn',
          qua: { voso: 50, bu: { 'Gỗ': 10, 'Dây thừng': 4, 'Đá': 3, 'Gel slime': 2, 'Lông len': 2 } },
          loi: ['Ta tặng con 50 Vỏ Sò và đủ nguyên liệu. Con tự chọn một vũ khí bậc Gỗ hợp tay mình: kiếm, đao, búa, cung...', 'Bấm vào ta, chọn loại vũ khí rồi bấm nút Rèn. Chế xong, icon Trang bị ở thanh dưới sẽ sáng lên, con bấm vào đó để mặc.'] },
        { sk: 'chebi', ten: 'vukhi', can: 1, co: 0, nhan: 'Chế 1 vũ khí (bấm Thợ rèn)', den: 'Thợ rèn' },
        { sk: 'mac', ten: 'vukhi', can: 1, co: 0, nhan: 'Mặc vũ khí (màn Trang bị)' }
      ],
      thuong: { kn: 0.3 },
      loiXong: ['Vũ khí vừa tay rồi đấy. Mang nó ra đồng đánh thú cho quen.', 'Có vũ khí rồi thì cần thêm áo giáp. Con sang gặp Thợ may nhé.']
    },
    {                                                // C1 (17/12): NV5 Thợ may (chương 2 'Sống sót'). Áo Lá = Giáp bậc 1: 6 Lá cây, 4 Vải, 2 Dây thừng, 50 Vỏ Sò. Vải = 8 Cỏ sợi nên TẶNG sẵn cả bộ, khỏi kẹt.
      id: 'aola', npc: 'Thợ may', ten: 'Áo Lá đầu tiên',
      mota: 'May áo Lá ở Thợ may rồi mặc vào.',
      muc: [
        { sk: 'gap', ten: 'Thợ may', can: 1, co: 0, nhan: 'Gặp Thợ may', den: 'Thợ may',
          qua: { voso: 50, bu: { 'Lá cây': 6, 'Vải': 4, 'Dây thừng': 2 } },
          loi: ['Có vũ khí rồi, con cần thêm áo giáp. Ta tặng con 50 Vỏ Sò và đủ nguyên liệu để may áo Lá.', 'Bấm vào ta, chọn Giáp rồi bấm nút May. May xong, icon Trang bị ở thanh dưới sẽ sáng lên, con bấm vào đó để mặc.'] },
        { sk: 'chebi', ten: 'giap', can: 1, co: 0, nhan: 'May áo Lá (bấm Thợ may)', den: 'Thợ may' },
        { sk: 'mac', ten: 'giap', can: 1, co: 0, nhan: 'Mặc áo Lá (màn Trang bị)' }
      ],
      thuong: { kn: 0.3 },
      loiXong: ['Áo Lá vừa người đấy. Có áo rồi thì ra đồng đỡ đau hơn nhiều.', 'Giờ con sang gặp Đầu bếp, học cách nấu ăn nhé.']
    },
    {                                                // C2 (17/12): NV6 Đầu bếp. Người dùng chốt: Đầu bếp CHỈ DẠY công thức Thịt nướng (ngoại lệ cho món đầu tiên; các món khác vẫn ẩn). Tặng 1 Thịt + 1 Than.
      id: 'nauan', npc: 'Đầu bếp', ten: 'Bữa ăn đầu tiên',
      mota: 'Nấu Thịt nướng, ăn, rồi uống nước.',
      muc: [
        { sk: 'gap', ten: 'Đầu bếp', can: 1, co: 0, nhan: 'Gặp Đầu bếp', den: 'Đầu bếp',
          qua: { bu: { 'Thịt': 1, 'Than': 1 } },
          loi: ['Ta dạy con món dễ nhất: Thịt nướng. Bỏ 1 Thịt vào ô nguyên liệu, thêm 1 Than vào ô Than rồi bấm Nấu.',
                'Ta tặng con 1 Thịt và 1 Than. Bếp ở ngay cạnh ta, lại gần chạm vào bếp để nấu, xong nhớ bấm Lấy đồ.',
                'Ăn thì mở Balo, chạm món rồi bấm Sử dụng. Khát thì ra giếng, bấm nút Uống (phím G), khát đầy uống thử cũng được tính.'] },
        { sk: 'nau', ten: 'mon', can: 1, co: 0, nhan: 'Nấu 1 món ở bếp', den: 'Bếp', bep: true },
        { sk: 'an', ten: 'mon', can: 1, co: 0, nhan: 'Ăn món vừa nấu (Balo)', vat: 'Thịt nướng' },
        { sk: 'uong', ten: 'nuoc', can: 1, co: 0, nhan: 'Uống nước ở giếng (nút Uống)', den: 'Giếng' }
      ],
      thuong: { kn: 0.3 },
      loiXong: ['Biết nấu ăn thì ra đồng không lo đói. Nhớ ăn uống đều nhé.', 'Giờ con sang gặp Dược sư, học chế thuốc nhé.']
    },
    {                                                // C3 (17/12): NV7 Dược sư. Thuốc hồi máu nhỏ = 3 Quả đỏ + 2 Nấm đỏ + 2 Gel slime, 10 giây, không tốn Sò / Than (thuoc.js DS). Tặng sẵn cả bộ.
      id: 'thuoc', npc: 'Dược sư', ten: 'Chế thuốc đầu tiên',
      mota: 'Chế 1 bình thuốc hồi máu rồi dùng.',
      muc: [
        { sk: 'gap', ten: 'Dược sư', can: 1, co: 0, nhan: 'Gặp Dược sư', den: 'Dược sư',
          qua: { bu: { 'Quả đỏ': 3, 'Nấm đỏ': 2, 'Gel slime': 2 } },
          loi: ['Ta dạy con chế thuốc hồi máu nhỏ. Ta tặng con 3 Quả đỏ, 2 Nấm đỏ và 2 Gel slime, vừa đủ cho 1 bình.',
                'Chạm vào Vạc Thuốc ở cạnh ta, chạm dòng Hồi máu nhỏ trong bảng, rồi bấm Chế thuốc. Chờ 10 giây rồi bấm Lấy đồ.',
                'Dùng thuốc thì mở Balo, chạm bình thuốc rồi bấm Sử dụng. Thuốc hồi máu dần trong 2 phút.'] },
        { sk: 'che', ten: 'Thuốc hồi máu nhỏ', can: 1, co: 0, nhan: 'Chế thuốc (Vạc Thuốc)', den: 'Vạc Thuốc', thuoc: 'Thuốc hồi máu nhỏ' },
        { sk: 'dung', ten: 'thuoc', can: 1, co: 0, nhan: 'Dùng thuốc (Balo)', vat: 'Thuốc hồi máu nhỏ' }
      ],
      thuong: { kn: 0.3 },
      loiXong: ['Có thuốc trong túi thì ra đồng yên tâm hơn nhiều.', 'Giờ con sang gặp Kho, học cách cất đồ nhé.']
    },
    {                                                // C4 (18/12): NV8 Kho. Cất 1 món vào Kho (balo.js `chuyen` báo 'cat'). Tặng sẵn 1 Quả đỏ để có đồ mà cất. Thưởng 50 Vỏ Sò (người dùng chốt 17/12).
      id: 'kho', npc: 'Kho', ten: 'Gửi đồ vào Kho',
      mota: 'Cất 1 món đồ vào Kho.',
      muc: [
        { sk: 'gap', ten: 'Kho', can: 1, co: 0, nhan: 'Gặp Kho', den: 'Kho',
          qua: { bu: { 'Quả đỏ': 1 } },
          loi: ['Túi con có hạn, đồ thừa cứ gửi ở chỗ ta. Ta tặng con 1 Quả đỏ để tập cất thử.',
                'Chạm vào ta, chọn Cất Đồ Vào Kho, chạm món đồ rồi bấm nút Cất Vào Kho.',
                'Cần lấy lại thì chọn Mở Kho, chạm món rồi bấm Lấy Đồ Ra. Đồ trong Kho không mất đâu.'] },
        { sk: 'cat', ten: 'do', can: 1, co: 0, nhan: 'Cất 1 món vào Kho (chạm NPC Kho)', den: 'Kho', vat: 'Quả đỏ', che: 'cat' }
      ],
      thuong: { kn: 0.3, voso: 50 },
      loiXong: 'Cất đồ gọn gàng thì ra đồng nhặt được nhiều hơn. Chương hai coi như xong rồi!'
    },
    {                                                // D1 (18/12): NV9a Người nuôi thú cưng. KHÔNG tặng trứng: hạ 5 Slime kể từ lúc nhận nhiệm vụ (`tuan`), con thứ 5 tự rơi 1 Trứng Slime (`roi`, rơi chắc, Balo đầy thì ghi nợ). Ấp LẦN ĐẦU 10 giây (`ap`, aptrung.js hỏi `apNhanh`).
      id: 'nuoithu', npc: 'Người nuôi thú cưng', ten: 'Thú cưng đầu tiên',
      mota: 'Hạ 5 Slime lấy trứng, ấp và nở ra thú cưng.',
      muc: [
        { sk: 'gap', ten: 'Người nuôi thú cưng', can: 1, co: 0, nhan: 'Gặp Người nuôi thú cưng', den: 'Người nuôi thú cưng',
          loi: ['Thú cưng nở ra từ trứng. Con hạ 5 con Slime ngoài đồng, con thứ 5 sẽ rơi cho con 1 Trứng Slime.',
                'Có trứng thì lại gần Ổ ấp cạnh ta, chạm vào ổ rồi chạm trứng để đặt vào. Trứng đầu tiên ta cho ấp nhanh, chỉ 10 giây.'] },
        { sk: 'giet', ten: 'slime', can: 5, co: 0, nhan: 'Hạ 5 Slime lấy trứng', den: 'thu:slime', tuan: true, roi: 'Slime' },
        { sk: 'dat', ten: 'slime', can: 1, co: 0, nhan: 'Đặt Trứng Slime vào Ổ ấp', den: 'Ổ ấp', tuan: true, ap: true },
        { sk: 'no', ten: 'slime', can: 1, co: 0, nhan: 'Chờ 10 giây rồi bấm Nở', den: 'Ổ ấp', tuan: true, ap: true }
      ],
      loiXong: ['Chúc mừng, con có thú cưng đầu tiên rồi! Xem nó ở màn Thú cưng nhé.', 'Xong rồi thì tới gặp lại ta, ta chỉ con cách cho thú đi săn cùng.']
    },
    {                                                // D2 (18/12): NV9b Mang thú đi săn. Mang thú theo (thucung.js nút Mang theo báo 'mang'), rồi hạ 3 quái KHI ĐANG MANG THÚ (thu.js `chet` kiểm PET.mang, báo 'giet' 'quai'). Hai mục sau là `tuan`: chỉ tính sau khi đã gặp NPC.
      id: 'thumang', npc: 'Người nuôi thú cưng', ten: 'Cùng thú cưng đi săn',
      mota: 'Mang thú cưng theo rồi hạ 3 quái.',
      muc: [
        { sk: 'gap', ten: 'Người nuôi thú cưng', can: 1, co: 0, nhan: 'Gặp Người nuôi thú cưng', den: 'Người nuôi thú cưng',
          loi: ['Cho thú cưng đi cùng thì nó mới giúp con đánh quái. Bấm icon Thú cưng ở thanh dưới, chạm thú rồi bấm Mang theo.',
                'Con mang thú theo, ra đồng hạ 3 con quái bất kỳ. Nếu cất thú về thì quái hạ lúc đó không tính nhé.'] },
        { sk: 'mang', ten: 'thu', can: 1, co: 0, nhan: 'Mang thú theo (icon Thú cưng)', tuan: true, mang: true },
        { sk: 'giet', ten: 'quai', can: 3, co: 0, nhan: 'Hạ 3 quái khi đang mang thú', den: 'thu:slime', tuan: true }
      ],
      thuong: { kn: 0.3 },
      loiXong: ['Thú cưng đi cùng thì đi săn nhàn hơn nhiều. Nhớ cho nó theo mỗi lần ra đồng.', 'Giờ con sang gặp Chủ trại thú cưỡi, học cách cưỡi thú nhé.']
    },
    {                                                // D3 (18/12): NV10 Chủ trại thú cưỡi. Tặng đủ 30 Amber (`qua.amber`, bù nếu thiếu) -> quay máy gacha THƯỜNG 1 lần (thucuoi.js `quayMay` báo 'quay'; vòng thường 97% Thường / 3% VIP nên lượt nào cũng ra thú) -> Chọn cưỡi (nút trong màn Trại, báo 'chon') -> Cưỡi thử (game.js `pressCuoi`, báo 'cuoi').
      id: 'thucuoi', npc: 'Chủ trại thú cưỡi', ten: 'Thú cưỡi đầu tiên',
      mota: 'Quay máy Thường lấy thú cưỡi, Trang Bị rồi Cưỡi.',
      muc: [
        { sk: 'gap', ten: 'Chủ trại thú cưỡi', can: 1, co: 0, nhan: 'Gặp Chủ trại thú cưỡi', den: 'Chủ trại thú cưỡi',
          qua: { amber: 30 },
          loi: ['Thú cưỡi chạy nhanh hơn, lại cộng thêm chỉ số cho con. Ta cho con đủ 30 Amber để quay thử một lần.',
                'Máy Thường ở gần ta, mũi tên sẽ chỉ đường. Lại gần bấm nút Quay, bấm lại lần nữa để xác nhận, rồi chạm để đóng màn khoe thú.',
                'Có thú rồi thì chạm vào ta, chạm thú đó rồi bấm Trang Bị. Sau cùng bấm nút Cưỡi (hoặc phím M) để lên thú, bấm lần nữa để Xuống.'] },
        { sk: 'quay', ten: 'thuong', can: 1, co: 0, nhan: 'Quay máy Thường (30 Amber)', den: 'Máy gacha', tuan: true },
        { sk: 'chon', ten: 'thu', can: 1, co: 0, nhan: 'Trang Bị thú cưỡi (chạm Chủ trại)', den: 'Chủ trại thú cưỡi', tuan: true, chon: true },
        { sk: 'cuoi', ten: 'thu', can: 1, co: 0, nhan: 'Cưỡi (nút Cưỡi)', tuan: true, cuoi: true }
      ],
      thuong: { kn: 0.3 },
      loiXong: ['Cưỡi thú chạy nhanh hơn hẳn, lại có thêm chỉ số. Muốn thú mạnh hơn thì cứ quay thêm Amber nhé.', 'Giờ con sang gặp Thợ khai thác, học nâng cấp công cụ nhé.']
    },
    {                                                // D4 (18/12): NV11 Thợ khai thác. Người dùng chốt: chỉ tính nhánh của nghề CHẶT (đã có sẵn 1 điểm nhờ chặt Gỗ ở NV3; thiếu thì `qua.diem` bù KN nghề). Nâng 1 nhánh: khaithac.js `nang` báo 'nang' 'chat'.
      id: 'khaithac', npc: 'Thợ khai thác', ten: 'Nâng cấp công cụ',
      mota: 'Dùng 1 điểm để nâng 1 nhánh nghề Chặt.',
      muc: [
        { sk: 'gap', ten: 'Thợ khai thác', can: 1, co: 0, nhan: 'Gặp Thợ khai thác', den: 'Thợ khai thác',
          qua: { diem: { chat: 1 } },
          loi: ['Làm nghề nào quen tay thì nghề đó lên cấp, mỗi cấp được 1 điểm. Con chặt Gỗ nhiều rồi nên nghề Chặt có điểm để dùng.',
                'Chạm vào ta, chạm nghề Chặt, chạm một nhánh rồi bấm Nâng. Nhánh nào cũng được, dùng nhầm thì bấm Tẩy lấy lại điểm.'] },
        { sk: 'nang', ten: 'chat', can: 1, co: 0, nhan: 'Nâng 1 nhánh nghề Chặt', den: 'Thợ khai thác', tuan: true, khai: true }
      ],
      thuong: { kn: 0.3 },
      loiXong: ['Công cụ khéo thì thu hoạch nhiều hơn. Chương ba coi như xong rồi!', 'Trưởng làng có việc mới cho con, tới gặp ông ấy nhé.']
    },
    {                                                // E1 (18/12): NV12 Trưởng làng, chương 4 'Rừng Rậm'. Cổng Rừng Rậm đã mở sẵn từ khi xong NV11 (khoacong.js). Người dùng chốt: CHỈ hạ 1 boss Rừng Rậm (bất kỳ), KHÔNG tặng đồ (người chơi tự thu thập và chế), thưởng 400 Vỏ Sò (đủ chế 1 vũ khí + 1 giáp bậc 2) + 30% KN. Dặn chung, không ghi số cấp.
      id: 'rungram', npc: 'Trưởng làng', ten: 'Boss đầu tiên',
      mota: 'Sang Rừng Rậm, hạ 1 boss ở tế đàn.',
      muc: [
        { sk: 'gap', ten: 'Trưởng làng', can: 1, co: 0, nhan: 'Gặp Trưởng làng', den: 'Trưởng làng',
          loi: ['Cổng sang Rừng Rậm đã mở cho con. Ngoài đó thú mạnh hơn Đồng Cỏ rất nhiều.',
                'Trong rừng có 4 tế đàn, mỗi nơi một con boss rất mạnh. Con lên cấp, chế đồ tốt, mang đủ thuốc và thức ăn rồi hãy đánh.',
                'Hạ được 1 con boss, ta sẽ thưởng con. Phần còn lại của vùng đất này con tự khám phá.'] },
        { sk: 'giet', ten: 'bossrung', can: 1, co: 0, nhan: 'Hạ 1 boss Rừng Rậm (ở tế đàn)', den: 'Tế đàn Rừng Rậm', tuan: true }
      ],
      thuong: { voso: 400, kn: 0.3 },
      loiXong: ['Con hạ được boss rồi, giỏi lắm! Dùng Vỏ Sò này chế đồ bậc hai nhé.', 'Hạ đủ 4 boss Rừng Rậm thì cổng sang Đầm Lầy sẽ mở. Từ đây con tự đi tiếp.']
    }
  ];

  let cur = 0;                    // chỉ số nhiệm vụ đang làm; = DS.length là đã xong hết
  const nghe = [];                // hàm gọi khi có thay đổi: fn(kieu, nv, muc)  kieu = 'tien' | 'xong'

  const hienTai = () => DS[cur] || null;
  const tienDo = nv => { nv = nv || hienTai(); if (!nv) return null; let xong = 0; for (const m of nv.muc) if (m.co >= m.can) xong++; return { xong, tong: nv.muc.length }; };
  const luot = (nv, q) => !q.tuan || nv.muc.slice(0, nv.muc.indexOf(q)).every(p => p.co >= p.can);   // mục `tuan`: chỉ tính khi các mục trước đã xong (vd hạ Slime chỉ tính từ lúc nhận nhiệm vụ)
  function roiTrung(nv, m) {                      // mục `roi`: xong mục thì tự rơi 1 Trứng của loài `roi` vào Balo; Balo đầy thì ghi nợ, gặp lại NPC để nhận
    if (!window.BALO || !window.THU || !window.THU.LOAI[m.roi.toLowerCase()]) return;
    const id = m.roi.toLowerCase(), ten = 'Trứng ' + window.THU.LOAI[id].ten;
    window.BALO.themAnh(ten, 'assets/trung/' + id + '.webp');
    if (!giaoVat(ten, 1)) { no.push({ npc: nv.npc, thu: () => giaoVat(ten, 1) }); if (window.TB) window.TB.bao('Balo đầy, tới gặp ' + nv.npc + ' nhận trứng'); }
  }
  const apNhanh = id => {                          // aptrung.js hỏi: trứng này có ấp nhanh 10 giây không (lần đầu của nhiệm vụ)
    const nv = hienTai(); const m = nv && nv.muc.find(q => q.ap && q.sk === 'dat' && q.co < q.can && luot(nv, q));
    return !!m && m.ten === id;
  };
  const goiYAp = () => { const nv = hienTai(), m = nv && nv.muc.find(q => q.ap && q.co < q.can && luot(nv, q)); return m ? { pha: m.sk, id: m.ten } : null; };   // mục `ap`: màn Ổ ấp chỉ từng bước (aptrung.js `ve`)
  const bao = (sk, ten, so) => {                 // game gọi khi có sự kiện; trả mục vừa tiến (hoặc null)
    const nv = hienTai(); if (!nv) return null;
    const m = nv.muc.find(q => q.sk === sk && q.ten === ten && q.co < q.can && luot(nv, q));
    if (!m) return null;
    m.co = Math.min(m.can, m.co + (so || 1));
    if (m.roi && m.co >= m.can) roiTrung(nv, m);
    const t = tienDo(nv), xong = t.xong === t.tong;
    for (const f of nghe) f('tien', nv, m);
    if (xong) { cur++; for (const f of nghe) f('xong', nv, m); }
    return m;
  };
  // Lần đầu bấm NPC trong nhiệm vụ làm quen: đánh dấu đã gặp, trả { loi, xong, tong, hoanTat } để game hiện chữ; gặp rồi thì trả null.
  const gioiThieu = ten => {
    const nv = hienTai(); if (!nv) return null;
    const m = nv.muc.find(q => q.sk === 'npc' && q.ten === ten && q.co < q.can);
    if (!m) return null;
    bao('npc', ten);
    const t = tienDo(nv);
    return { loi: m.loi, xong: t.xong, tong: t.tong, ten: nv.ten, hoanTat: !hienTai() || hienTai() !== nv };
  };
  // B2: bấm NPC đang chờ trong nhiệm vụ ('gap'): đánh dấu xong mục, trả { loi: [trang...] } để game hiện khung thoại; không có thì null.
  const gap = ten => {
    const nv = hienTai(); if (!nv) return null;
    const m = nv.muc.find(q => q.sk === 'gap' && q.ten === ten && q.co < q.can);
    if (!m) return null;
    bao('gap', ten);
    if (window.PET && window.PET.mang) bao('mang', 'thu');   // D2: đã mang thú sẵn từ trước thì tính luôn mục 'mang'
    if (m.qua) phat(m.qua, ten);                    // quà khi gặp (vd Thợ rèn tặng Vỏ Sò), xếp sau lời NPC
    return { loi: m.loi };
  };
  const daXong = id => { const i = DS.findIndex(n => n.id === id); return i >= 0 && cur > i; };   // đã làm xong nhiệm vụ id (kể cả bỏ qua)
  const chuaGap = () => { const nv = hienTai(); return nv ? nv.muc.filter(m => m.co < m.can).map(m => m.ten) : []; };   // cho mũi tên chỉ đường (A4)

  // ===== A2: khung nhỏ ghi việc đang làm (trái màn hình, ngay trên khung thông báo nhặt). Không dùng ảnh: bảng tối bo góc + thanh tiến độ.
  function bo(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  function veKhung(ctx, W, H) {
    const nv = hienTai(); if (!nv) return;
    const t = tienDo(nv), moi = nv.muc.every(m => m.can === 1);
    const m = nv.muc.find(q => q.co < q.can);
    const dong2 = moi ? 'Tiến độ ' + t.xong + '/' + t.tong : (m.nhan || m.ten) + ' ' + m.co + '/' + m.can;
    const w = Math.round(Math.max(150, Math.min(210, W * 0.2))), h = 46, x = 4, y = Math.max(8, Math.round(H * 0.33) - h - 6);
    const phan = moi ? t.xong / t.tong : m.co / m.can;
    ctx.save(); ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    ctx.globalAlpha = 0.88; ctx.fillStyle = 'rgba(20,12,8,0.88)'; bo(ctx, x, y, w, h, 8); ctx.fill();
    ctx.globalAlpha = 1; ctx.lineWidth = 1.5; ctx.strokeStyle = '#e3b73c'; bo(ctx, x, y, w, h, 8); ctx.stroke();
    let cc = 13; ctx.font = 'bold ' + cc + 'px Tiny5, sans-serif';
    while (cc > 9 && ctx.measureText(nv.ten).width > w - 16) ctx.font = 'bold ' + --cc + 'px Tiny5, sans-serif';
    ctx.fillStyle = '#ffd24a'; ctx.fillText(nv.ten, x + 8, y + 12, w - 16);
    ctx.font = '12px Tiny5, sans-serif'; ctx.fillStyle = '#f3e7b0'; ctx.fillText(dong2, x + 8, y + 27, w - 16);
    ctx.fillStyle = 'rgba(255,255,255,0.15)'; bo(ctx, x + 8, y + 36, w - 16, 5, 2.5); ctx.fill();
    if (phan > 0) { ctx.fillStyle = '#7dff8a'; bo(ctx, x + 8, y + 36, Math.max(5, (w - 16) * phan), 5, 2.5); ctx.fill(); }
    // Nút BỎ QUA nhiệm vụ (TẠM để thử nhanh vì chưa có lưu; xóa khi game có online + lưu, 17/12 người dùng yêu cầu). Chạm 2 lần mới bỏ qua.
    hopBo = { x, y: y + h + 4, w: 112, h: 22 };
    ctx.globalAlpha = 0.85; ctx.fillStyle = Date.now() < xacNhanBo ? 'rgba(150,40,30,0.92)' : 'rgba(20,12,8,0.8)'; bo(ctx, hopBo.x, hopBo.y, hopBo.w, hopBo.h, 6); ctx.fill();
    ctx.globalAlpha = 1; ctx.lineWidth = 1; ctx.strokeStyle = '#a58a3a'; bo(ctx, hopBo.x, hopBo.y, hopBo.w, hopBo.h, 6); ctx.stroke();
    ctx.font = '11px Tiny5, sans-serif'; ctx.fillStyle = '#f3e7b0'; ctx.textAlign = 'center'; ctx.fillText(Date.now() < xacNhanBo ? 'Chạm lại để bỏ qua' : 'Bỏ qua nhiệm vụ ▶▶', hopBo.x + hopBo.w / 2, hopBo.y + hopBo.h / 2 + 1, hopBo.w - 8);
    ctx.restore();
  }
  let hopBo = null, xacNhanBo = 0, im = false;      // hopBo: ô chạm nút bỏ qua; im = đang bỏ qua nên KHÔNG hiện khung thoại
  function boQua() {                                // hoàn thành nhiệm vụ hiện tại ngay: mục coi như xong, vẫn nhận thưởng nhiệm vụ (công cụ, KN, Vỏ Sò...) nhưng không có quà khi gặp NPC (`qua`)
    const nv = hienTai(); if (!nv) return;
    im = true; thoai = null;
    for (const m of nv.muc) m.co = m.can;
    cur++; for (const f of nghe) f('xong', nv, null);
    im = false; thoai = null;
  }
  function downBoQua(p) {                           // game gọi SAU các màn (màn mở thì nhận hết cú chạm): true nếu chạm trúng nút
    if (!hopBo || !hienTai() || p.x < hopBo.x || p.x > hopBo.x + hopBo.w || p.y < hopBo.y || p.y > hopBo.y + hopBo.h) return false;
    if (Date.now() < xacNhanBo) { xacNhanBo = 0; boQua(); } else xacNhanBo = Date.now() + 2500;
    return true;
  }

  // ===== A3: khung thoại NPC (Trưởng làng): mỗi trang tối đa 2 câu, chạm vào khung để qua trang, hết trang thì đóng.
  let thoai = null, hopT = null;                    // thoai = { ten, cau: [trang...], i }; hopT = hộp chạm của khung (toạ độ canvas)
  const noi = (ten, cau, ghi, giuSau) => {            // giuSau = true: giữ các trang đã xếp hàng (xepTrang) từ nhiệm vụ vừa xong, nói sau lời NPC
    const sau = giuSau && thoai ? thoai.cau.slice(thoai.i).filter(x => x && x.sau) : [];
    thoai = { ten, cau: [].concat(cau).concat(sau), i: 0, ghi: ghi || '' };
  };
  const xepTrang = cau => {                         // xếp thêm trang
    if (im) return;                                 // đang bỏ qua nhiệm vụ: không hiện thoại { ten, t } (người nói riêng); khung đang đóng thì mở luôn
    const p = [].concat(cau).map(x => ({ ten: x.ten || 'Trưởng làng', t: x.t || x, sau: true }));
    if (thoai) thoai.cau.push(...p); else thoai = { ten: p[0].ten, cau: p, i: 0, ghi: '' };
  };   // ghi = dòng nhỏ góc trái dưới (vd tiến độ nhiệm vụ)
  const them = (ten, cau) => { if (thoai && thoai.ten === ten) thoai.cau.push(...[].concat(cau)); else noi(ten, cau); };   // nối thêm trang nếu khung đang mở
  const dangThoai = () => !!thoai;
  const down = p => {                               // trả true nếu cú chạm trúng khung (game bỏ qua cú chạm đó)
    if (!thoai || !hopT) return false;
    if (p.x < hopT.x || p.x > hopT.x + hopT.w || p.y < hopT.y || p.y > hopT.y + hopT.h) return false;
    if (++thoai.i >= thoai.cau.length) thoai = null;
    return true;
  };
  function xuongDong(ctx, txt, rong) {
    const out = []; let dong = '';
    for (const tu of String(txt).split(' ')) {
      const thu = dong ? dong + ' ' + tu : tu;
      if (dong && ctx.measureText(thu).width > rong) { out.push(dong); dong = tu; } else dong = thu;
    }
    if (dong) out.push(dong); return out;
  }
  function veThoai(ctx, W, H) {
    if (!thoai) { hopT = null; return; }
    const w = Math.round(Math.min(560, W * 0.7)), x = Math.round((W - w) / 2), y = Math.round(H * 0.1);
    ctx.save(); ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    ctx.font = '15px Tiny5, sans-serif';
    const trang = thoai.cau[thoai.i], nguoi = typeof trang === 'string' ? thoai.ten : trang.ten, chu = typeof trang === 'string' ? trang : trang.t;
    const dong = xuongDong(ctx, chu, w - 28), h = 40 + dong.length * 20 + 26;   // khung cao theo số dòng, không cắt chữ
    hopT = { x, y, w, h };
    ctx.fillStyle = 'rgba(20,12,8,0.92)'; bo(ctx, x, y, w, h, 10); ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = '#e3b73c'; bo(ctx, x, y, w, h, 10); ctx.stroke();
    ctx.font = 'bold 15px Tiny5, sans-serif'; ctx.fillStyle = '#ffd24a'; ctx.fillText(nguoi, x + 14, y + 16, w - 28);
    ctx.font = '15px Tiny5, sans-serif'; ctx.fillStyle = '#f3e7b0';
    dong.forEach((d, k) => ctx.fillText(d, x + 14, y + 42 + k * 20, w - 28));
    if (thoai.ghi && thoai.i + 1 >= thoai.cau.length) { ctx.textAlign = 'left'; ctx.font = '12px Tiny5, sans-serif'; ctx.fillStyle = '#9fd8ff'; ctx.fillText(thoai.ghi, x + 14, y + h - 12, w * 0.55); }   // ghi chú hiện ở trang cuối
    ctx.textAlign = 'right'; ctx.font = '12px Tiny5, sans-serif'; ctx.fillStyle = 'rgba(243,231,176,0.7)';
    ctx.fillText((thoai.i + 1 < thoai.cau.length ? 'Chạm để tiếp' : 'Chạm để đóng') + ' ▼', x + w - 12, y + h - 12);
    ctx.restore();
  }

  // ===== A4: mũi tên chỉ đường. Mục tiêu = NPC của mục chưa xong (mục có `den` thì tới `den`, mục kiểu 'npc' thì tới chính NPC đó).
  // Trả danh sách đích: mục kiểu 'npc' (làm quen) = mọi NPC chưa gặp; còn lại chỉ mục CHƯA XONG ĐẦU TIÊN, nếu mục đó có `den` (làm lần lượt, khỏi nhiều mũi tên).
  // `den`: tên NPC | 'Hình nộm' | 'Khung Dệt' | 'Bếp' | 'Giếng' | 'vat:<tên>' (vật nhặt / cây / mỏ cho ra vật đó, vd 'vat:Cỏ sợi', 'vat:Gỗ'). game.js đổi ra toạ độ.
  const dichDs = () => {
    const nv = hienTai(); if (!nv) return [];
    const ch = nv.muc.filter(m => m.co < m.can), out = ch.filter(m => m.sk === 'npc').map(m => m.ten), dau = ch.find(m => m.sk !== 'npc');
    if (dau && dau.den) out.push(dau.den);                // làm lần lượt: chỉ xét mục chưa xong ĐẦU TIÊN; mục đó không có `den` (vd Ăn trong Balo) thì không chỉ đâu cả
    return out;
  };
  function tam(ctx, x, y, goc, r, mau) {            // tam giác vàng viền tối, mũi hướng theo `goc`
    ctx.save(); ctx.translate(x, y); ctx.rotate(goc); ctx.lineJoin = 'round'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(r, 0); ctx.lineTo(-r * 0.7, -r * 0.75); ctx.lineTo(-r * 0.3, 0); ctx.lineTo(-r * 0.7, r * 0.75); ctx.closePath();
    ctx.strokeStyle = 'rgba(20,10,4,0.9)'; ctx.stroke(); ctx.fillStyle = mau; ctx.fill(); ctx.restore();
  }
  // px, py = người chơi trên màn hình; sx, sy = đầu NPC đích trên màn hình; ten = tên NPC; gan = đã đứng sát NPC thì khỏi chỉ
  function muiTen(ctx, W, H, px, py, sx, sy, ten, gan) {
    if (gan) return;
    const nhay = Math.sin(Date.now() / 220) * 5;
    ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    if (sx > 24 && sx < W - 24 && sy > 40 && sy < H - 24) {          // NPC đang trong màn hình: mũi tên nhún xuống đầu NPC
      tam(ctx, sx, sy - 22 + nhay, Math.PI / 2, 13, '#ffd24a');
      ctx.font = 'bold 13px Tiny5, sans-serif'; ctx.lineWidth = 3.5; ctx.strokeStyle = 'rgba(20,10,4,0.9)'; ctx.fillStyle = '#ffe9a8';
      ctx.strokeText(ten, sx, sy - 48 + nhay); ctx.fillText(ten, sx, sy - 48 + nhay);
    } else {                                                          // ngoài màn hình: mũi tên quanh người chơi chỉ hướng
      const goc = Math.atan2(sy - py, sx - px), r = 78 + nhay;
      tam(ctx, px + Math.cos(goc) * r, py + Math.sin(goc) * r, goc, 12, '#ffd24a');
    }
    ctx.restore();
  }

  const CONG_CU_TRANG = [                           // quà + hướng dẫn trang bị và công dụng (người dùng chốt 17/12)
    'Giỏi lắm! Tặng con bộ công cụ gỗ: Rìu, Cúp và Liềm.',
    'Công cụ phải MẶC mới dùng được. Con bấm vào icon Trang bị đang sáng ở thanh dưới màn hình, rồi làm theo chỉ dẫn từng bước.',
    'Rìu chặt cây lấy Gỗ, Cúp đào mỏ lấy quặng, Liềm nhặt cỏ, lá, quả và hoa. Mặc xong, lại gần cây, mỏ, cỏ sẽ hiện nút Chặt, Đào, Nhặt.',
    'Mặc xong thì đi gặp Thợ may, người sẽ dạy con xe dây thừng.'];
  // Quà chưa giao được (túi đầy) ghi nợ: { npc, thu() -> true nếu giao được }. Bấm lại NPC đó khi có chỗ thì nhận nốt (game gọi traNo).
  const no = [];
  const giaoCongCu = loai => { if (!window.TRANGBI.themCongCu(loai, 1)) return false; if (window.TB) window.TB.trangBi(window.TRANGBI.tui().pop(), 'Nhận '); return true; };
  const giaoVat = (ten, n) => { if (!window.BALO || !window.BALO.them(ten, n)) return false; if (window.TB) window.TB.vat(ten, n); return true; };
  const coVat = ten => { if (window.CHETAO && window.CHETAO.dem) return window.CHETAO.dem(ten); let n = 0; if (window.BALO) for (const v of window.BALO.tui.o) if (v && v.ten === ten) n += v.n; return n; };   // CHETAO.dem tính Cành khô / Cành băng là Gỗ
  const traNo = npc => {
    const mine = no.filter(x => x.npc === npc); if (!mine.length) return null;
    let het = true;
    for (const x of mine) if (x.thu()) no.splice(no.indexOf(x), 1); else het = false;
    return { loi: het ? 'Đây, phần còn thiếu của con. Nhận lấy nhé!' : 'Túi vẫn đầy. Dọn bớt chỗ rồi quay lại nhé.' };
  };
  // ===== Hướng dẫn TRANG BỊ: icon Trang bị ở thanh dưới sáng lên + màn Trang bị chỉ từng bước (trangbi.js `ve`). Hiện khi:
  // (a) vừa nhận công cụ mà Rìu / Cúp / Liềm trong túi chưa mặc; (b) nhiệm vụ 'vukhi' đã chế vũ khí mà chưa mặc. Trả { slots: [id ô cần mặc], nhan } hoặc null.
  let daNhanCC = false;
  const CHO_MAC = { vukhi: ['vukhi', 'Mặc vũ khí'], aola: ['giap', 'Mặc áo giáp'] };   // nhiệm vụ id -> [ô cần mặc, chữ nhắc]
  const macNV = () => {                             // việc mặc đồ CỦA NHIỆM VỤ HIỆN TẠI (ưu tiên cao nhất)
    const nv = hienTai(); if (!nv || !CHO_MAC[nv.id] || !window.TRANGBI) return null;
    const [o, chu] = CHO_MAC[nv.id], mc = nv.muc.find(m => m.sk === 'chebi'), mm = nv.muc.find(m => m.sk === 'mac');
    return mc && mm && mc.co >= mc.can && mm.co < mm.can && window.TRANGBI.tui().some(m => m.loai === o) ? { slots: [o], nhan: chu } : null;
  };
  const macCC = () => {                             // công cụ vừa nhận mà chưa mặc (ưu tiên thấp, nhắc dần)
    if (!daNhanCC || !window.TRANGBI) return null;
    const d = window.TRANGBI.daMac(), tui = window.TRANGBI.tui(), ds = ['riu', 'cup', 'liem'].filter(l => !d[l] && tui.some(m => m.loai === l));
    return ds.length ? { slots: ds, nhan: 'Mặc công cụ' } : null;
  };
  const goiYTrangBi = () => macNV() || macCC();
  const goiYBep = () => { const nv = hienTai(), m = nv && nv.muc.find(q => q.bep && q.co < q.can); return m ? { ten: 'Thịt nướng' } : null; };   // mục có `bep`: màn Bếp chỉ từng bước (bep.js `ve`)
  const goiYThuoc = () => { const nv = hienTai(), m = nv && nv.muc.find(q => q.thuoc && q.co < q.can); return m ? { ten: m.thuoc } : null; };   // mục có `thuoc`: màn Vạc Thuốc chỉ từng bước (thuoc.js `ve`)

  // Hướng dẫn BALO: mục có `vat` (tên đồ) chưa xong mà người chơi đang giữ đồ đó -> icon Balo sáng + màn Balo chỉ ô đồ rồi nút (balo.js `ve`). `che`: 'balo' (Sử dụng) | 'cat' (Cất Vào Kho, mở từ NPC Kho nên không sáng icon).
  const goiYBalo = () => {
    const nv = hienTai(); if (!nv || !window.CHETAO) return null;
    const m = nv.muc.find(q => q.vat && q.co < q.can && window.CHETAO.dem(q.vat) > 0);
    return m ? { ten: m.vat, che: m.che || 'balo', nhan: m.nhan } : null;
  };
  const goiYMang = () => { const nv = hienTai(), m = nv && nv.muc.find(q => q.mang && q.co < q.can && luot(nv, q)); return m ? { nhan: m.nhan } : null; };   // mục `mang`: icon Thú cưng sáng + màn Thú cưng chỉ từng bước (thucung.js `ve`)
  const goiYChon = () => { const nv = hienTai(), m = nv && nv.muc.find(q => q.chon && q.co < q.can && luot(nv, q)); return m ? { nhan: m.nhan } : null; };   // mục `chon`: màn Trại Thú Cưỡi chỉ nút Chọn cưỡi (thucuoi.js `ve`)
  const goiYKhai = () => { const nv = hienTai(), m = nv && nv.muc.find(q => q.khai && q.co < q.can && luot(nv, q)); return m ? { nhan: m.nhan } : null; };   // mục `khai`: màn Khai Thác chỉ 3 bước (khaithac.js `ve`)
  const goiYCuoi = () => { const nv = hienTai(), m = nv && nv.muc.find(q => q.cuoi && q.co < q.can && luot(nv, q)); return m ? { nhan: m.nhan } : null; };   // mục `cuoi`: nút Cưỡi ngoài màn hình sáng lên (game.js `drawButtons`)
  const goiYIcon = () => {                          // icon thanh dưới cần sáng: Trang bị trước, rồi Balo
    const q = macNV(); if (q) return { icon: 'trang-bi', nhan: 'Trang bị: ' + q.nhan };
    const b = goiYBalo(); if (b && b.che === 'balo') return { icon: 'balo', nhan: 'Balo: ' + b.nhan };
    if (goiYMang()) return { icon: 'thu-cung', nhan: 'Thú cưng: mang thú theo' };
    const c = macCC(); return c ? { icon: 'trang-bi', nhan: 'Trang bị: ' + c.nhan } : null;
  };
  function chiIcon(ctx, x, y, w, h, nhan) {          // vòng sáng nhấp nháy + mũi tên nhún chỉ xuống icon (toạ độ màn hình)
    const t = Date.now() / 1000, xung = 0.5 + 0.5 * Math.sin(t * 5), nhay = Math.sin(t * 4.4) * 5;
    ctx.save(); ctx.lineJoin = 'round'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.lineWidth = 3 + 2 * xung; ctx.strokeStyle = 'rgba(255,214,74,' + (0.65 + 0.35 * xung) + ')'; ctx.shadowColor = '#ffd24a'; ctx.shadowBlur = 14;
    bo(ctx, x - 4, y - 4, w + 8, h + 8, 10); ctx.stroke(); ctx.shadowBlur = 0;
    tam(ctx, x + w / 2, y - 24 + nhay, Math.PI / 2, 12, '#ffd24a');
    ctx.font = 'bold 13px Tiny5, sans-serif'; ctx.lineWidth = 3.5; ctx.strokeStyle = 'rgba(20,10,4,0.9)'; ctx.fillStyle = '#ffe9a8';
    const tx = Math.max(70, Math.min(ctx.canvas.clientWidth ? ctx.canvas.clientWidth - 70 : x + w / 2, x + w / 2));
    ctx.strokeText(nhan, tx, y - 50 + nhay); ctx.fillText(nhan, tx, y - 50 + nhay);
    ctx.restore();
  }

  function chiNut(ctx, x, y, r, nhan) {              // vòng sáng nhấp nháy quanh NÚT TRÒN (vd nút Cưỡi) + mũi tên nhún + chữ phía trên
    const t = Date.now() / 1000, xung = 0.5 + 0.5 * Math.sin(t * 5), nhay = Math.sin(t * 4.4) * 5;
    ctx.save(); ctx.globalAlpha = 1; ctx.lineJoin = 'round'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.lineWidth = 3 + 2 * xung; ctx.strokeStyle = 'rgba(255,214,74,' + (0.65 + 0.35 * xung) + ')'; ctx.shadowColor = '#ffd24a'; ctx.shadowBlur = 14;
    ctx.beginPath(); ctx.arc(x, y, r + 5, 0, Math.PI * 2); ctx.stroke(); ctx.shadowBlur = 0;
    tam(ctx, x, y - r - 22 + nhay, Math.PI / 2, 12, '#ffd24a');
    ctx.font = 'bold 13px Tiny5, sans-serif'; ctx.lineWidth = 3.5; ctx.strokeStyle = 'rgba(20,10,4,0.9)'; ctx.fillStyle = '#ffe9a8';
    const tx = Math.max(80, Math.min((ctx.canvas.clientWidth || x + 80) - 80, x));
    ctx.strokeText(nhan, tx, y - r - 48 + nhay); ctx.fillText(nhan, tx, y - r - 48 + nhay);
    ctx.restore();
  }

  nghe.push((kieu, nv) => {                        // chuyển nhiệm vụ: Trưởng làng dặn việc kế (xếp hàng, nói sau lời NPC vừa giới thiệu)
    if (kieu !== 'xong' || nv.id !== 'lamquen') return;
    xepTrang(['Con quen hết mọi người rồi. Giờ ra bãi hình nộm tập Đánh, Lăn, Đỡ cho quen tay.', 'Các nút Đánh, Lăn, Đỡ ở bên phải màn hình. Đánh hình nộm 5 lần, lăn 1 lần, đỡ 1 lần.']);
  });
  function phat(th, npc) {                          // trao thưởng: voso | kn | bu {tên: số cần có} | congCu. Dùng cho thưởng xong nhiệm vụ và quà khi gặp NPC (mục có `qua`).
    if (th.congCu && window.TRANGBI) {
      const dau = no.length; daNhanCC = true;
      for (const loai of ['riu', 'cup', 'liem']) if (!giaoCongCu(loai)) no.push({ npc: 'Trưởng làng', thu: () => giaoCongCu(loai) });
      xepTrang(no.length > dau ? ['Túi trang bị đầy nên con chưa nhận đủ công cụ. Dọn chỗ rồi tới gặp ta nhận nốt.'].concat(CONG_CU_TRANG) : CONG_CU_TRANG);
    }
    if (th.kn && window.nhanKNNhiemVu) { window.nhanKNNhiemVu(th.kn); xepTrang([{ ten: npc, t: 'Con làm khéo lắm! Nhận chút kinh nghiệm này nhé.' }]); }
    if (th.amber && window.TIEN && window.TIEN.vi) { const thieu = th.amber - (window.TIEN.vi.amber || 0); if (thieu > 0) { window.TIEN.them('amber', thieu); if (window.TB) window.TB.bao('Nhận ' + thieu + ' Amber'); } }   // amber: bù cho đủ số này (đã đủ thì thôi)
    if (th.diem && window.KHAITHAC) for (const n in th.diem) if (window.KHAITHAC.buDiem(n, th.diem[n])) xepTrang([{ ten: npc, t: 'Con chưa có điểm nghề Chặt, ta bù kinh nghiệm cho đủ 1 điểm.' }]);   // diem: bù KN nghề cho đủ số điểm chưa dùng
    if (th.voso && window.TIEN) { window.TIEN.them('voso', th.voso); if (window.TB) window.TB.bao('Nhận ' + th.voso + ' Vỏ Sò'); }
    if (th.bu) for (const ten in th.bu) {            // bù cho đủ số lượng cần cho việc sau (rớt may rủi thì thiếu)
      const thieu = th.bu[ten] - coVat(ten);
      if (thieu > 0 && !giaoVat(ten, thieu)) { no.push({ npc, thu: () => giaoVat(ten, thieu) }); xepTrang([{ ten: npc, t: 'Balo đầy nên con chưa nhận được ' + thieu + ' ' + ten + '. Dọn chỗ rồi tới gặp ta nhận nốt.' }]); }
      else if (thieu > 0) xepTrang([{ ten: npc, t: 'Con thiếu ' + ten + ', ta bù ' + thieu + ' cái cho đủ.' }]);
    }
  }
  nghe.push((kieu, nv) => {                        // trao thưởng khi xong nhiệm vụ
    if (kieu !== 'xong') return;
    if (nv.thuong) phat(nv.thuong, nv.npc);
    if (nv.loiXong) xepTrang([].concat(nv.loiXong).map(t => ({ ten: nv.npc, t })));
  });

  const ve = veKhung;                               // khung việc (vẽ dưới các màn); khung thoại vẽ riêng bằng veThoai, game.js gọi SAU CÙNG
  window.NHIEMVU = { apNhanh, goiYAp, goiYMang, goiYChon, goiYCuoi, goiYKhai, chiNut, goiYBep, goiYThuoc, goiYBalo, goiYIcon, downBoQua, veThoai, goiYTrangBi, chiIcon, muiTen, dichDs, noi, them, xepTrang, dangThoai, down, ve, ds: DS, hienTai, tienDo, bao, gioiThieu, gap, traNo, chuaGap, daXong, nghe: f => nghe.push(f), xong: () => !hienTai() };
})();
