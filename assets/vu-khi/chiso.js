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
  function cong(loai, bac, cap) {
    const L = LOAI[loai]; if (!L) return 0;
    const c = Math.max(1, Math.min(CAP_MAX, cap || 1));
    return Math.round(100 * Math.pow(1.08, c - 1) * hsBac(bac) * L.hsCong);
  }
  function crit(loai, bac) { const L = LOAI[loai]; return L ? L.crit0 + 0.01 * (bacK(bac) - 1) : 0; }
  return { LOAI, hsBac, cong, crit };
})();
