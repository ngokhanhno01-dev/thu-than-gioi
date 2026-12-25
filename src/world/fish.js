// Cá và chỉ số. Chỉ dữ liệu, không dùng DOM. Đảo chính và 4 đảo tân thủ (level 5) dùng chung bảng này.
// hp, pull (“Lực Kéo”, ăn vào máu người khi kéo) là số của con cỡ giữa; con to hơn cùng loài thì cả hai nhỉnh hơn (fightStats).
export const FISH = [
  { id: 'trich', name: 'Cá Trích Mắt Trũng', rare: 'Thường', hp: 70, pull: 4, cm: [10, 22], kg: [0.02, 0.12] },
  { id: 'mu', name: 'Cá Mú Môi Dày', rare: 'Thường', hp: 110, pull: 5, cm: [18, 40], kg: [0.15, 1.2] },
  { id: 'ngat', name: 'Cá Ngát Râu Thắt', rare: 'Thường', hp: 100, pull: 5, cm: [20, 45], kg: [0.1, 0.9] },
  { id: 'kim', name: 'Cá Kìm Mỏ Xương', rare: 'Thường', hp: 80, pull: 6, cm: [20, 50], kg: [0.05, 0.4] },
  { id: 'noc', name: 'Cá Nóc Đinh Rỉ', rare: 'Khá hiếm', hp: 130, pull: 6, cm: [12, 30], kg: [0.08, 0.8] },
  { id: 'chuon', name: 'Cá Chuồn Cánh Rách', rare: 'Khá hiếm', hp: 110, pull: 7, cm: [15, 32], kg: [0.06, 0.4] },
  { id: 'duoi', name: 'Cá Đuối Khăn Liệm', rare: 'Hiếm', hp: 150, pull: 6, cm: [25, 55], kg: [0.4, 2.5] },
  { id: 'den', name: 'Cá Đèn Lồng', rare: 'Hiếm', hp: 140, pull: 7, cm: [12, 28], kg: [0.08, 0.7] },
];

/** Cỡ một con cá câu được: con to hiếm hơn con nhỏ, ký tăng theo khối (dài^3), lệch nhẹ cho mỗi con mỗi khác. */
export function rollSize(fish, rand = Math.random) {
  const [a, b] = fish.cm, [lo, hi] = fish.kg;
  const cm = Math.round(a + (b - a) * rand() ** 2);
  const kg = (lo + (hi - lo) * (cm ** 3 - a ** 3) / (b ** 3 - a ** 3)) * (0.92 + rand() * 0.16);
  return { cm, kg: Math.round(Math.min(hi, Math.max(lo, kg)) * 100) / 100 };
}

const RAGE = { 'Thường': 0, 'Khá hiếm': 0.15, 'Hiếm': 0.3 };

/** Số trận của một con cụ thể: càng to máu càng dày, lực kéo càng mạnh, giãy càng lâu. */
export function fightStats(fish, cm) {
  const [a, b] = fish.cm, k = Math.min(1, Math.max(0, (cm - a) / (b - a)));
  return { hp: Math.round(fish.hp * (0.9 + 0.25 * k)), pull: fish.pull * (0.9 + 0.2 * k), thrash: 0.9 + 0.5 * k + RAGE[fish.rare] };
}
