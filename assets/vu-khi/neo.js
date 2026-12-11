/* ĐIỂM NEO VŨ KHÍ THEO DÁNG (người dùng chấm tay 11/12/2026 trên ảnh lưới). Viết tay, KHÔNG sinh tự động.
   Đơn vị HẠT, gốc = điểm đứng (chân), hình quay mặt TRÁI (x âm = về phía mặt), y âm = lên cao.
   di[i] = [x, y] bàn tay cầm, i = chỉ số dáng trong NV_KHUNG.dang (0..5 là 6 dáng Đi). Không có = chưa chấm => ẩn vũ khí.
   goc = hướng cán (độ, âm = chếch về phía mặt), tạm dùng chung góc của dáng Đứng (người dùng chưa chấm riêng).
   diBo = dáng Đi người dùng gạch bỏ: khỏi chu kỳ đi (khung 14-15 giữ dáng 2, khung 16-17 sang dáng 4); ảnh sẽ xoá hẳn khi làm lại sprite sheet. */
window.VK_NEO = {
  goc: -65,   // người dùng nhờ chúi xuống (trước -50)
  di: { 0: [-9.2, -7.8], 1: [-5.7, -6.5], 2: [-3.2, -7.0], 4: [-4.2, -6.6], 5: [-5.9, -6.4] },
  diBo: [3],
  // ĐÁNH (người dùng chấm 11/12/2026). danhThuTu = thứ tự dáng Đánh mới (chỉ số NV_KHUNG.dang, mỗi dáng giữ số khung gốc, tổng 24):
  // 1=dáng 10 (khung gốc 11-15), 2=11 (16-19), 3=12 (20-23), 4=6 (1), 5=7 (2-5), 6=8 (6), 7=9 (7-10), 8=13 (24)
  danhThuTu: [10, 11, 12, 6, 7, 8, 9, 13],
  // danh[i] = [x, y] bàn tay; dáng không có (12, 6, 7, 13) = người dùng không chấm => ẩn kiếm
  danh: { 10: [-12.5, -10.3], 11: [-11.2, -12.2], 8: [-10.0, -5.4], 9: [-11.2, -7.6] },   // dáng 6 (thứ 4) người dùng nhờ ẩn thử (trước: [5.0, -13.9], góc 138)
  // danhGoc[i] = góc cán riêng (độ, như goc); không có thì dùng goc. Dáng 6 (thứ 4): kiếm chĩa xéo xuống ra sau lưng theo đường người dùng vẽ
  danhGoc: {}
};
