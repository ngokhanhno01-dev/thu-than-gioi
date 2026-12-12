/* ĐIỂM NEO VŨ KHÍ THEO DÁNG (người dùng chấm tay 11/12/2026 trên ảnh lưới). Viết tay, KHÔNG sinh tự động.
   Đơn vị HẠT, gốc = điểm đứng (chân), hình quay mặt TRÁI (x âm = về phía mặt), y âm = lên cao.
   di[i] = [x, y] bàn tay cầm, i = chỉ số dáng trong NV_KHUNG.dang (0..5 là 6 dáng Đi). Không có = chưa chấm => ẩn vũ khí.
   goc = hướng cán (độ, âm = chếch về phía mặt), tạm dùng chung góc của dáng Đứng (người dùng chưa chấm riêng).
   diBo = dáng Đi bị gạch bỏ khỏi chu kỳ (hiện RỖNG: DI-4 đã khôi phục 12/12/2026). */
window.VK_NEO = {
  goc: -65,   // người dùng nhờ chúi xuống (trước -50)
  di: { 0: [-9.2, -7.8], 1: [-5.7, -6.5], 2: [-3.2, -7.0], 3: [-10.5, -7.2], 4: [-4.2, -6.6], 5: [-5.9, -6.4] },   // dáng 3 (DI-4) KHÔI PHỤC 12/12/2026, neo kiếm = chấm đỏ người dùng chấm
  diBo: [],                                                                                  // trước là [3]; người dùng bỏ gạch DI-4 nên không còn dáng nào bị bỏ khỏi chu kỳ đi
  // KHIÊN lúc Đi / Đánh (người dùng chấm chấm XANH LÁ 12/12/2026 trên ảnh lưới, đo bằng tool từ ảnh, 30.4 px/hạt): [x, y] TÂM MẶT KHIÊN, cùng hệ toạ độ với di / danh.
  // Khiên vẽ TRÊN dáng (đè lên tay + giáp, khác kiếm vẽ dưới). DI-6 (chỉ số 5) khiên nằm ngay trên bàn tay.
  khienDi: { 0: [7.7, -10.5], 1: [-2.4, -6.6], 2: [1.4, -7.3], 3: [8.4, -11.4], 4: [5.3, -9.1], 5: [-5.6, -6.8] },
  // đủ 8 dáng Đánh (kể cả 12, 7, 13 không có kiếm)
  khienDanh: { 6: [-12.5, -14.5], 7: [-7.9, -5.9], 8: [5.5, -15.3], 9: [5.4, -12.0], 10: [3.0, -9.0], 11: [-1.3, -5.9], 12: [-11.4, -11.5], 13: [-9.1, -7.5] },
  // ĐÁNH (người dùng chấm 11/12/2026). danhThuTu = thứ tự dáng Đánh mới (chỉ số NV_KHUNG.dang, mỗi dáng giữ số khung gốc, tổng 24):
  // 1=dáng 10 (khung gốc 11-15), 2=11 (16-19), 3=12 (20-23), 4=6 (1), 5=7 (2-5), 6=8 (6), 7=9 (7-10), 8=13 (24)
  danhThuTu: [10, 11, 12, 6, 7, 8, 9, 13],
  // danh[i] = [x, y] bàn tay; dáng không có (12, 7, 13) = người dùng không chấm => ẩn kiếm
  danh: { 10: [-12.5, -10.3], 11: [-11.2, -12.2], 6: [5.0, -13.9], 8: [-10.0, -5.4], 9: [-11.2, -7.6] },
  // danhGoc[i] = góc cán riêng (độ, như goc); không có thì dùng goc. Dáng 6 (thứ 4): kiếm chĩa xéo xuống ra sau lưng theo đường người dùng vẽ
  danhGoc: { 6: 138 }
};

/* GÓC CÁN RIÊNG THEO LOẠI (Thương 12/12/2026; loại không có ở đây dùng goc / danhGoc / KHOP.vkGoc như Kiếm). Cùng quy ước `goc` (độ, 0 = cán dựng thẳng, âm = chếch về phía mặt).
   dung = dáng ghép mảnh (Đứng, Lăn, Đỡ, ...), di = dáng Đi, danh = dáng Đánh (mọi dáng): Thương chĩa mũi gần NGANG ra trước để đòn "đâm" nhìn đúng dù thân vẫn chạy dáng vung. Chỉnh số này nếu thấy lệch. */
/* VK_LAT[loai] = true: vẽ vũ khí CẦM NGƯỢC: lật hướng cán theo chiều dọc (góc -> 180 - góc) ở mọi dáng Đứng / Đi / Đánh / Đỡ / Thương / Chết / Lăn / cưỡi. Rìu: lưỡi chỉa XUỐNG đất (người dùng chốt 12/12/2026). Muốn cầm lại hướng lên thì xoá `riu`. */
window.VK_LAT = {};   // 12/12/2026: Rìu KHÔNG còn lật cán (xoá riu), cầm cùng hướng cán với Kiếm / Đao, xem VK_GUONG
/* VK_GUONG[loai] = true: soi gương ảnh vũ khí theo chiều ngang quanh cán (không đổi hướng cán, không đổi điểm cầm). Rìu (12/12/2026): tay nắm cuối cán, đầu rìu ra phía trước như mũi kiếm, LƯỠI rìu chúc xuống đất (ảnh gốc lưỡi quay phải => soi gương cho lưỡi nằm phía dưới khi cán chếch lên về phía mặt). Muốn lưỡi chỉa lên thì xoá `riu` ở đây. */
window.VK_GUONG = { riu: true };
window.VK_GOC_LOAI = { thuong: { dung: -30, di: -72, danh: -82 }, cung: { dung: -49, di: -49, danh: -49 }, no: { dung: -122, di: -122, danh: -112 } };   // Nỏ: cúi xéo xuống theo cánh tay (người dùng yêu cầu 12/12)   // Cung: nghiêng -49 độ theo đường người dùng gạch trên ảnh chụp 12/12/2026 (đầu trên chếch về phía mặt), mọi dáng; vẽ SAU thân và tay (người dùng chốt)

/* CHỈ SỐ KHIÊN (người dùng chốt 12/12/2026). hoi = giây hồi sau khi đỡ 1 đòn (không giơ được lúc hồi, cả 11 bậc như nhau).
   giam[bac-1] = % giảm sát thương của đòn bị đỡ; kem[bac-1] = hiệu ứng kèm (bậc 9 tăng thủ 30% trong 3 s sau khi đỡ, bậc 10 phản 30% sát thương GỐC, bậc 11 choáng kẻ ra đòn 2 s).
   Đòn tầm xa / đòn vùng đều đỡ được; phản + choáng đánh vào NGƯỜI RA ĐÒN. CHƯA áp trong code (chưa có máu người chơi, THU_DAME_TEST = 0): hiện đỡ = chặn trọn đòn. */
window.VK_KHIEN = {
  hoi: 5,
  giam: [10, 20, 30, 40, 50, 60, 70, 80, 90, 100, 100],
  kem: [null, null, null, null, null, null, null, null, { thuTang: 30, giay: 3 }, { phan: 30 }, { choang: 2 }]
};

/* DÂY CUNG / NỎ (12/12/2026): 2 điểm buộc dây (pixel ảnh vũ khí) cho 11 bậc, đo bằng tools/vk_do_day.py. Dây vẽ bằng code (nhanvat.js veDay). */
window.VK_DAY = {"cung": [[[149, 28], [130, 483]], [[144, 26], [128, 483]], [[148, 23], [145, 483]], [[153, 23], [151, 483]], [[148, 9], [145, 483]], [[147, 12], [146, 483]], [[155, 22], [156, 483]], [[154, 27], [154, 483]], [[160, 21], [161, 483]], [[158, 24], [153, 483]], [[143, 13], [150, 483]]], "no": [[[30, 173], [217, 172]], [[29, 171], [216, 171]], [[27, 164], [220, 165]], [[33, 167], [212, 167]], [[29, 164], [218, 164]], [[31, 168], [215, 167]], [[29, 158], [217, 158]], [[30, 158], [217, 158]], [[29, 158], [217, 158]], [[31, 156], [216, 156]], [[31, 169], [221, 154]]]};
