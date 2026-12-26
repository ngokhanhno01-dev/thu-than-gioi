// Cá và chỉ số. Chỉ dữ liệu, không dùng DOM. Đảo chính và 4 đảo tân thủ (level 5) dùng chung bảng này.
// hp, pull (“Lực Kéo”, ăn vào máu người khi kéo) là số của con cỡ giữa; con to hơn cùng loài thì cả hai nhỉnh hơn (fightStats).
export const FISH = [
  { id: 'trich', name: 'Cá Trích Mắt Trũng', rare: 'Thường', hp: 70, pull: 4, kg: [0.02, 0.3] },
  { id: 'mu', name: 'Cá Mú Môi Dày', rare: 'Thường', hp: 110, pull: 5, kg: [0.15, 6] },
  { id: 'ngat', name: 'Cá Ngát Râu Thắt', rare: 'Thường', hp: 100, pull: 5, kg: [0.1, 4] },
  { id: 'kim', name: 'Cá Kìm Mỏ Xương', rare: 'Thường', hp: 80, pull: 6, kg: [0.05, 1] },
  { id: 'noc', name: 'Cá Nóc Đinh Rỉ', rare: 'Khá hiếm', hp: 130, pull: 6, kg: [0.08, 2] },
  { id: 'chuon', name: 'Cá Chuồn Cánh Rách', rare: 'Khá hiếm', hp: 110, pull: 7, kg: [0.06, 1] },
  { id: 'duoi', name: 'Cá Đuối Khăn Liệm', rare: 'Hiếm', hp: 150, pull: 6, kg: [0.4, 10] },
  { id: 'den', name: 'Cá Đèn Lồng', rare: 'Hiếm', hp: 140, pull: 7, kg: [0.08, 1.5] },
];

// Tỉ lệ mỗi loài khá hiếm / hiếm khi chưa có may mắn (chủ dự án duyệt 26/12). Cá thường chia đều phần còn lại (18% mỗi loài).
export const RATE = { 'Khá hiếm': 0.1, 'Hiếm': 0.04 };

/** Tỉ lệ ra từng loài (theo thứ tự FISH). luck 0.08 = +8%: nhân vào loài khá hiếm và hiếm, cá thường bớt đi. */
export function fishOdds(luck = 0) {
  const rares = FISH.reduce((sum, f) => sum + (RATE[f.rare] ?? 0), 0);
  const boost = Math.min(1 + luck, 1 / rares);             // may mấy thì tổng cũng không quá 100%
  const common = (1 - rares * boost) / FISH.filter((f) => !RATE[f.rare]).length;
  return FISH.map((f) => (RATE[f.rare] ? RATE[f.rare] * boost : common));
}

export function rollFish(luck = 0, rand = Math.random) {
  const odds = fishOdds(luck);
  let left = rand();
  return FISH.find((f, i) => (left -= odds[i]) < 0) ?? FISH.at(-1);
}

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
