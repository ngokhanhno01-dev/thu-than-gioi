// Cá và chỉ số. Chỉ dữ liệu, không dùng DOM. Đảo chính và 4 đảo tân thủ (level 5) dùng chung bảng này.
// hp, pull (“Lực Kéo”, ăn vào máu người khi kéo) là số của con cỡ giữa; con to hơn cùng loài thì cả hai nhỉnh hơn (fightStats).
export const FISH = [
  { id: 'trich', name: 'Cá Trích Mắt Trũng', rare: 'Thường', hp: 70, pull: 4, kg: [0.02, 0.12] },
  { id: 'mu', name: 'Cá Mú Môi Dày', rare: 'Thường', hp: 110, pull: 5, kg: [0.15, 1.2] },
  { id: 'ngat', name: 'Cá Ngát Râu Thắt', rare: 'Thường', hp: 100, pull: 5, kg: [0.1, 0.9] },
  { id: 'kim', name: 'Cá Kìm Mỏ Xương', rare: 'Thường', hp: 80, pull: 6, kg: [0.05, 0.4] },
  { id: 'noc', name: 'Cá Nóc Đinh Rỉ', rare: 'Khá hiếm', hp: 130, pull: 6, kg: [0.08, 0.8] },
  { id: 'chuon', name: 'Cá Chuồn Cánh Rách', rare: 'Khá hiếm', hp: 110, pull: 7, kg: [0.06, 0.4] },
  { id: 'duoi', name: 'Cá Đuối Khăn Liệm', rare: 'Hiếm', hp: 150, pull: 6, kg: [0.4, 2.5] },
  { id: 'den', name: 'Cá Đèn Lồng', rare: 'Hiếm', hp: 140, pull: 7, kg: [0.08, 0.7] },
];

/** Số ký một con cá câu được (ký quyết định mọi thứ về cỡ): con nặng hiếm hơn con nhẹ. */
export function rollSize(fish, rand = Math.random) {
  const [lo, hi] = fish.kg;
  return { kg: Math.round((lo + (hi - lo) * rand() ** 3) * 100) / 100 };
}

const RAGE = { 'Thường': 0, 'Khá hiếm': 0.15, 'Hiếm': 0.3 };

/** Số trận của một con cụ thể: càng nặng máu càng dày, lực kéo càng mạnh, giãy càng lâu. */
export function fightStats(fish, kg) {
  const [lo, hi] = fish.kg, k = Math.cbrt(Math.min(1, Math.max(0, (kg - lo) / (hi - lo))));
  return { hp: Math.round(fish.hp * (0.9 + 0.25 * k)), pull: fish.pull * (0.9 + 0.2 * k), thrash: 0.9 + 0.5 * k + RAGE[fish.rare] };
}
