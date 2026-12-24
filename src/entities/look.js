// Diện mạo nhân vật: chỉ là số, để lưu và sau này gửi qua mạng.
export const HAIR_STYLES = {
  nam: ['Bù xù', 'Cắt ngắn', 'Búi tó', 'Dựng đứng', 'Rễ tre', 'Mào quạ', 'Che một mắt', 'Rũ rượi', 'Trọc vá', 'Sừng quỷ', 'Chôm chôm', 'Mái ngố', 'Chẻ ngôi', 'Đuôi sam', 'Lưỡi liềm', 'Nửa trọc', 'Khói đen', 'Úp tô', 'Cắm dao', 'Râu quỷ'],
  nu: ['Xoã dài', 'Hai bím', 'Đuôi ngựa', 'Ngang vai', 'Che mặt', 'Hai búi', 'Búi trâm', 'Tổ quạ', 'Cắt lởm', 'Lê đất', 'Búi cao', 'Bím đơn', 'Ba chỏm', 'Mái ngố', 'Đuôi hai bên', 'Búi sừng', 'Rễ tre', 'Cắm trâm', 'Nửa trọc', 'Rắn cuộn'],
};
export const FACES = ['Trợn tròn', 'Lờ đờ', 'Sắc lạnh', 'Tàn nhang', 'Mắt khâu', 'Hốc rỗng', 'Miệng khâu', 'Cười toác', 'Lệ mực', 'Mặt sứ nứt', 'Độc nhãn', 'Ba mắt', 'Máu mũi', 'Bịt mắt', 'Mắt xoáy', 'Mất miệng', 'Mặt sọ', 'Lè lưỡi', 'Vết cào', 'Cười ngủ', 'Ngây thơ', 'Cười tít', 'Má hồng', 'Nháy mắt', 'Khờ khạo', 'Ngơ ngác', 'Răng thỏ', 'Cười đểu', 'Lêu lêu', 'Mếu máo'];
export const HAIR_COLORS = [                      // tên, màu chính, màu bóng, màu sợi sáng
  ['Đen mực', '#17110f', '#3a2d27', '#7a675a'],
  ['Nâu đất', '#4c2f1c', '#2c1a0f', '#a07a52'],
  ['Đỏ gỉ', '#7c3020', '#4e1b12', '#c97a55'],
  ['Bạc tro', '#aaa59a', '#716c63', '#e8e3d6'],
  ['Trắng xác', '#e4e2da', '#a9a9a2', '#ffffff'],
  ['Máu khô', '#4a0f12', '#27070a', '#a03a38'],
  ['Rêu đầm', '#2f4030', '#19261b', '#7f9a6c'],
  ['Tím bầm', '#3d2340', '#221225', '#8e6a96'],
  ['Chàm đêm', '#1d2a45', '#0f1728', '#6a82ad'],
  ['Vàng úa', '#a98a3c', '#6e5723', '#e3cc85'],
];

const pick = (v, n) => (Number.isInteger(v) && v >= 0 && v < n ? v : 0);
export const normalizeLook = (look) => ({
  hair: pick(look?.hair, HAIR_STYLES.nam.length), face: pick(look?.face, FACES.length), color: pick(look?.color, HAIR_COLORS.length),
});
