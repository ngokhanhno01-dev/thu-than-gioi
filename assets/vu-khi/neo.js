/* ĐIỂM NEO VŨ KHÍ THEO DÁNG (người dùng chấm tay 11/12/2026 trên ảnh lưới). Viết tay, KHÔNG sinh tự động.
   Đơn vị HẠT, gốc = điểm đứng (chân), hình quay mặt TRÁI (x âm = về phía mặt), y âm = lên cao.
   di[i] = [x, y] bàn tay cầm, i = chỉ số dáng trong NV_KHUNG.dang (0..5 là 6 dáng Đi). Không có = chưa chấm => ẩn vũ khí.
   goc = hướng cán (độ, âm = chếch về phía mặt), tạm dùng chung góc của dáng Đứng (người dùng chưa chấm riêng).
   diBo = dáng Đi người dùng gạch bỏ: khỏi chu kỳ đi (khung 14-15 giữ dáng 2, khung 16-17 sang dáng 4); ảnh sẽ xoá hẳn khi làm lại sprite sheet. */
window.VK_NEO = {
  goc: -65,   // người dùng nhờ chúi xuống (trước -50)
  di: { 0: [-9.2, -7.8], 1: [-5.7, -6.5], 2: [-3.2, -7.0], 4: [-4.2, -6.6], 5: [-5.9, -6.4] },
  diBo: [3]
};
