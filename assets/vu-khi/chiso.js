/* CHỈ SỐ VŨ KHÍ (người dùng chốt 13/12/2026). Đặc tính mỗi loại CỐ ĐỊNH: tốc độ đánh + tầm (nằm ở game.js, không tăng theo bậc / cấp).
   Công vũ khí = 100 x 1,08^(cấp vũ khí - 1) x hệ số bậc x hệ số công của loại, CỘNG vào công nhân vật.
   Chí mạng = chí mạng gốc của loại + 1% mỗi bậc (chỉ tăng theo bậc, không theo cấp). Sát thương chí mạng x1,5 (KS_CRIT_X).
   Bậc 12, 13 (sự kiện) tính như bậc 11. */
window.VK_CHISO = (function () {
  const LOAI = {   // toc / cong / crit = mô tả đặc tính; hsCong = hệ số công; crit0 = chí mạng gốc ở bậc 1
    kiem:      { toc: 'nhanh',    cong: 'trung',    crit: 'cao',      hsCong: 1.0,  crit0: 0.30 },
    dao:       { toc: 'nhanh',    cong: 'cao',      crit: 'thấp',     hsCong: 1.25, crit0: 0.10 },
    riu:       { toc: 'chậm vừa', cong: 'rất cao',  crit: 'thấp',     hsCong: 1.5,  crit0: 0.10 },
    bua:       { toc: 'chậm nhất',cong: 'cao nhất', crit: 'thấp',     hsCong: 1.9,  crit0: 0.10 },
    thuong:    { toc: 'trung',    cong: 'trung',    crit: 'trung',    hsCong: 1.2,  crit0: 0.20 },
    cung:      { toc: 'nhanh',    cong: 'thấp-trung', crit: 'trung-cao', hsCong: 0.75, crit0: 0.25 },
    no:        { toc: 'chậm',     cong: 'cao',      crit: 'trung',    hsCong: 1.9,  crit0: 0.20 },
    boomerang: { toc: 'trung',    cong: 'trung',    crit: 'trung',    hsCong: 1.0,  crit0: 0.20 }
  };
  const BAC_MAX = 11, CAP_MAX = 100;
  const bacK = b => Math.max(1, Math.min(BAC_MAX, Math.round(b) || 1));
  const hsBac = b => 0.25 * Math.pow(1.2, bacK(b) - 1);                       // 0,25 (Gỗ) -> 1,55 (Hư không)
  // PHẨM CHẤT (người dùng chốt 14/12/2026): nhân vào Công vũ khí và chỉ số giáp; khiên chỉ đổi màu tên. ty = tỷ lệ % (để dành cho rèn; nút đồ thử dùng tạm).
  const PHAM = [
    { id: 'vung', ten: 'Vụng', mau: '#a9a49b', he: 0.85, ty: 20 }, { id: 'tho', ten: 'Thô', mau: '#efe6cf', he: 1.0, ty: 45 },
    { id: 'chac', ten: 'Chắc', mau: '#93cf7a', he: 1.1, ty: 22 }, { id: 'kheo', ten: 'Khéo', mau: '#7fbdf0', he: 1.2, ty: 9 },
    { id: 'tinhxao', ten: 'Tinh Xảo', mau: '#c39be8', he: 1.35, ty: 3.5 }, { id: 'totruyen', ten: 'Tổ Truyền', mau: '#f0ad4e', he: 1.5, ty: 0.5 }
  ];
  const pham = id => PHAM.find(p => p.id === id) || PHAM[1];
  function ngauNhienPham() { let r = Math.random() * 100; for (const p of PHAM) if ((r -= p.ty) < 0) return p.id; return 'tho'; }
  function cong(loai, bac, cap, pc) {
    const L = LOAI[loai]; if (!L) return 0;
    const c = Math.max(1, Math.min(CAP_MAX, cap || 1));
    return Math.round(100 * Math.pow(1.08, c - 1) * hsBac(bac) * L.hsCong * pham(pc).he);
  }
  function crit(loai, bac) { const L = LOAI[loai]; return L ? L.crit0 + 0.01 * (bacK(bac) - 1) : 0; }
  // NỘI TẠI (người dùng chốt 13/12/2026): chỉ áp cho ĐÒN THƯỜNG, không liên quan kỹ năng; theo BẬC (nội suy đều bậc 1 -> 11). Mỗi loại một vai riêng.
  const lerp = (a, b, bac) => a + (b - a) * (bacK(bac) - 1) / (BAC_MAX - 1);
  const VAI_TRO = { kiem: 'Bùng nổ chí mạng', dao: 'Liên hoàn', riu: 'Cấu rỉa', bua: 'Khống chế', thuong: 'Kết liễu', cung: 'Hỗ trợ', no: 'Xuyên phá', boomerang: 'Lan nhiều mục tiêu' };
  function noiTai(loai, bac) {
    const o = { loai };
    switch (loai) {
      case 'kiem': o.critX = lerp(1.9, 2.4, bac); break;                                            // Sắc bén: nhân sát thương chí mạng
      case 'dao': o.them = lerp(0.30, 0.90, bac); break;                                            // Liên Trảm: nhát thứ 3 liên tiếp cùng 1 con gây thêm
      case 'riu': o.xs = lerp(0.25, 0.40, bac); o.dps = lerp(1.3, 2.5, bac); o.giay = 3; break;     // Xuất huyết: xác suất, dps = hệ số dame/s (10 = 100% công), cộng dồn tối đa 4 tầng
      case 'bua': o.xs = lerp(0.12, 0.30, bac); o.giay = lerp(0.6, 1.4, bac); break;                // Chấn Động: xác suất choáng + thời gian
      case 'thuong': o.them = lerp(0.25, 0.75, bac); o.nguong = 0.4; break;                         // Kết Liễu: mục tiêu dưới 40% máu nhận thêm
      case 'cung': o.xs = lerp(0.25, 0.45, bac); o.cham = lerp(0.20, 0.40, bac); o.giay = 2; o.chay = lerp(0.15, 0.35, bac); break;   // Ghim Chân: làm chậm địch (cham = % giảm tốc) + người chạy nhanh `chay` trong `giay` s
      case 'no': o.them = lerp(0.10, 0.30, bac); o.giay = 3; break;                                 // Phá Giáp: mục tiêu nhận thêm trong 3 s
      case 'boomerang': o.them = lerp(0.15, 0.40, bac); o.doi = lerp(0.25, 0.50, bac); o.tam = 300; break;   // Đà Xoay: lượt về mạnh hơn + dội sang 1 con trong 300 px
      default: return null;
    }
    return o;
  }
  // CHỈ SỐ GIÁP (người dùng chốt 14/12/2026: theo công thức vũ khí) = gốc x tăng theo cấp x hệ số BẬC x hệ số MÓN.
  // Gốc = chỉ số nhân vật cấp 1 (Máu 1000, Thủ 40, Công 100); tăng theo cấp cũng khớp nhân vật (Máu, Thủ +7%; Công +8%). Đủ 4 món: Máu / Thủ cộng thêm 25% (Gỗ) -> 155% (Hư không).
  const GIAP = { mu: { 'Thủ': 0.2, 'Máu': 0.25 }, giap: { 'Thủ': 0.35, 'Máu': 0.45 }, quan: { 'Thủ': 0.25, 'Máu': 0.3 }, choang: { 'Thủ': 0.2, 'Công': 0.2 } };
  const GOC = { 'Máu': [1000, 1.07], 'Thủ': [40, 1.07], 'Công': [100, 1.08] };
  function giap(mon, bac, cap, pc) {             // -> [['Thủ', n], ['Máu', n]]
    const c = Math.max(1, Math.min(CAP_MAX, cap || 1));
    return Object.entries(GIAP[mon] || {}).map(([ten, he]) => [ten, Math.round(GOC[ten][0] * Math.pow(GOC[ten][1], c - 1) * hsBac(bac) * he * pham(pc).he)]);
  }
  return { PHAM, pham, ngauNhienPham, LOAI, VAI_TRO, GIAP, hsBac, cong, giap, crit, noiTai };
})();
