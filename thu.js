/* THÚ VÙNG (nhánh the-gioi-mo) - xem THEM-THU.md.
   B0.1: mới chỉ có khối hằng số + bảng loài (chưa có logic, game chạy y như cũ).
   Các bước sau (B0.2 trở đi) thêm lõi thú, hành vi, vùng đỏ báo hiệu, đánh thú, chết/hồi sinh vào file này. */
(function () {
  'use strict';

  // ---- HẰNG SỐ TEST CHUNG (chỉnh 1 chỗ, người dùng đã chốt 09/12/2026) ----
  const THU_HP_TEST = 50;          // máu mọi thú thường + boss
  const THU_DAME_TEST = 0;         // thú đánh/tung skill chỉ phát animation + VFX, KHÔNG trừ máu người chơi
  const NGUOI_DAME_TEST = 10;      // mỗi đòn của người chơi trừ 10 máu thú => 5 đòn giết 1 con
  const THU_HOI_SINH_S = 20;       // thú chết hồi sinh ở chỗ cũ sau 20 giây
  const BOSS_HOI_SINH_S = 30;      // boss hồi sinh ở tế đàn sau 30 giây
  const HIT_R = 70;                // bán kính vùng đánh hình quạt của người chơi (px thế giới)
  // Thời gian VÙNG ĐỎ báo hiệu trước đòn (giây): người chơi không bị gì trong lúc báo, chỉ kiểm vị trí lúc đòn ra
  const THU_BAO_HIEU_S = { danhThuong: 0.6, kyNang: 0.9, bossDanh: 1.0, bossKyNang: 1.4 };

  // ---- BẢNG LOÀI (B0.1: chỉ khai báo ảnh; thông số cỡ/CD/loại điền ở B0.2 và Đồng Cỏ bước 1b) ----
  // Ảnh nhẹ do `python3 tools/xu_ly_thu.py` tạo ra (atlas WebP + JSON khung/neo chân), ảnh gốc ở assets/thu-vung/ KHÔNG nạp.
  // Các hàng trong JSON: chay / danh (đánh thường) / kynang (dùng kỹ năng) / vfx (VFX kỹ năng, vẽ ở vị trí thú).
  const LOAI = {
    naisungxanh: { ten: 'Nai Sừng Xanh', vung: 'dong-co', anh: 'assets/thu-game/dong-co/naisungxanh.webp', meta: 'assets/thu-game/dong-co/naisungxanh.json' },
    cuubong:     { ten: 'Cừu Bông',      vung: 'dong-co', anh: 'assets/thu-game/dong-co/cuubong.webp',     meta: 'assets/thu-game/dong-co/cuubong.json' },
    slime:       { ten: 'Slime Lá Xanh', vung: 'dong-co', anh: 'assets/thu-game/dong-co/slime.webp',       meta: 'assets/thu-game/dong-co/slime.json' },
  };

  window.THU = {
    CFG: { THU_HP_TEST, THU_DAME_TEST, NGUOI_DAME_TEST, THU_HOI_SINH_S, BOSS_HOI_SINH_S, HIT_R, THU_BAO_HIEU_S },
    LOAI,
  };
})();
