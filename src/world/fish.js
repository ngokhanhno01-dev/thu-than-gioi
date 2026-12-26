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

// Các bậc hiếm, từ thấp tới cao (chủ dự án duyệt 26/12). rate: tỉ lệ của CẢ BẬC, các loài cùng bậc chia đều;
// cá Thường nhận phần còn lại. rage: giãy lâu thêm mấy giây; price: hệ số giá bán. Cá mới chỉ cần ghi đúng tên bậc vào `rare`.
export const TIERS = {
  'Thường': { exp: 1, price: 1, rage: 0 },
  'Khá hiếm': { exp: 2, price: 2, rate: 0.2, rage: 0.15 },
  'Hiếm': { exp: 4, price: 4, rate: 0.08, rage: 0.3 },
  'Siêu hiếm': { exp: 8, price: 10, rate: 0.03, rage: 0.45 },
  'Sử thi': { exp: 15, price: 30, rate: 0.01, rage: 0.6 },
  'Huyền thoại': { exp: 30, price: 100, rate: 0.003, rage: 0.75 },
  'Truyền thuyết': { exp: 60, price: 300, rate: 0.001, rage: 0.9 },
  'Bí ẩn': { exp: 120, price: 1000, rate: 0.0003, rage: 1.05 },
  'Cổ đại': { exp: 250, price: 3000, rate: 0.0001, rage: 1.2 },
};

/**
 * Tỉ lệ ra từng loài trong bảng cá của một đảo (theo thứ tự list). luck 0.08 = +8%: nhân vào mọi bậc trên Thường.
 * Bậc nào đảo không có thì phần đó dồn về cá Thường (bảng nào cũng phải có cá Thường).
 */
export function fishOdds(luck = 0, list = FISH) {
  const count = {};
  for (const f of list) count[f.rare] = (count[f.rare] ?? 0) + 1;
  const rares = Object.keys(count).reduce((sum, t) => sum + (TIERS[t].rate ?? 0), 0);
  const boost = Math.min(1 + luck, 1 / rares);             // may mấy thì tổng cũng không quá 100%
  const common = (1 - (rares ? rares * boost : 0)) / count['Thường'];
  return list.map((f) => (TIERS[f.rare].rate ? (TIERS[f.rare].rate * boost) / count[f.rare] : common));
}

export function rollFish(luck = 0, rand = Math.random, list = FISH) {
  const odds = fishOdds(luck, list);
  let left = rand();
  return list.find((f, i) => (left -= odds[i]) < 0) ?? list.at(-1);
}

/** Số ký một con cá câu được (ký quyết định mọi thứ về cỡ): con nặng hiếm hơn con nhẹ. */
export function rollSize(fish, rand = Math.random) {
  const [lo, hi] = fish.kg;
  return { kg: Math.round((lo + (hi - lo) * rand() ** 3) * 100) / 100 };
}

/** Số trận của một con cụ thể: càng nặng máu càng dày, lực kéo càng mạnh, giãy càng lâu. */
export function fightStats(fish, kg) {
  const [lo, hi] = fish.kg, k = Math.cbrt(Math.min(1, Math.max(0, (kg - lo) / (hi - lo))));
  return { hp: Math.round(fish.hp * (0.9 + 0.25 * k)), pull: fish.pull * (0.9 + 0.2 * k), thrash: 0.9 + 0.5 * k + TIERS[fish.rare].rage };
}
