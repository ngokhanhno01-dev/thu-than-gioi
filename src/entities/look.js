// Diện mạo nhân vật: chỉ là số, để lưu và sau này gửi qua mạng.
export const HAIR_STYLES = {
  nam: ['Bù xù', 'Cắt ngắn', 'Búi tó', 'Dựng đứng'],
  nu: ['Xoã dài', 'Hai bím', 'Đuôi ngựa', 'Ngang vai'],
};
export const FACES = ['Trợn tròn', 'Lờ đờ', 'Sắc lạnh', 'Tàn nhang'];
export const HAIR_COLORS = [                      // tên, màu chính, màu bóng, màu sợi sáng
  ['Đen mực', '#17110f', '#3a2d27', '#7a675a'],
  ['Nâu đất', '#4c2f1c', '#2c1a0f', '#a07a52'],
  ['Đỏ gỉ', '#7c3020', '#4e1b12', '#c97a55'],
  ['Bạc tro', '#aaa59a', '#716c63', '#e8e3d6'],
];

const pick = (v, n) => (Number.isInteger(v) && v >= 0 && v < n ? v : 0);
export const normalizeLook = (look) => ({
  hair: pick(look?.hair, 4), face: pick(look?.face, FACES.length), color: pick(look?.color, HAIR_COLORS.length),
});
