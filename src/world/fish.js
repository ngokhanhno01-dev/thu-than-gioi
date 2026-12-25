// Cá và chỉ số. Chỉ dữ liệu, không dùng DOM. Đảo chính và 4 đảo tân thủ (level 5) dùng chung bảng này.
// atk = máu người chơi mất mỗi giây khi kéo. Giữ hp * atk < 1000 để cần sức mạnh 10 còn thắng được (100 máu).
export const FISH = [
  { id: 'trich', name: 'Cá Trích Mắt Trũng', rare: 'Thường', hp: 70, atk: 4 },
  { id: 'mu', name: 'Cá Mú Môi Dày', rare: 'Thường', hp: 110, atk: 5 },
  { id: 'ngat', name: 'Cá Ngát Râu Thắt', rare: 'Thường', hp: 100, atk: 5 },
  { id: 'kim', name: 'Cá Kìm Mỏ Xương', rare: 'Thường', hp: 80, atk: 6 },
  { id: 'noc', name: 'Cá Nóc Đinh Rỉ', rare: 'Khá hiếm', hp: 130, atk: 6 },
  { id: 'chuon', name: 'Cá Chuồn Cánh Rách', rare: 'Khá hiếm', hp: 110, atk: 7 },
  { id: 'duoi', name: 'Cá Đuối Khăn Liệm', rare: 'Hiếm', hp: 150, atk: 6 },
  { id: 'den', name: 'Cá Đèn Lồng', rare: 'Hiếm', hp: 140, atk: 7 },
];
