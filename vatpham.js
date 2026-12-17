// ===== THÔNG TIN VẬT PHẨM (16/12/2026): Balo / Kho chọn 1 vật thì hiện loại, nguồn, công dụng. Chỉ đọc dữ liệu có sẵn, không đổi cách chơi.
// Công dụng tự lấy từ: DOIKHAT (ăn được), CONGTHUC (chế vũ khí / giáp / công cụ), CHETAO (làm ở Lò Nung / Khung Dệt / Bàn Mài). Nguồn + loại ghi tay bên dưới; vật mới thì thêm vào NGUON / LOAI.
// balo.js gọi: VATPHAM.dong(ten) -> [chuỗi, ...] (mỗi chuỗi là 1 dòng, balo.js tự xuống dòng nếu dài).
(function () {
  const DONG_CO = 'Nhặt tay ở ', CHAT = 'Chặt cây bằng Rìu', DAO = 'Đào mỏ bằng Cuốc';
  const NGUON = {};
  const them = (loai, noi, ...ten) => { for (const t of ten) NGUON[t] = { loai, noi }; };
  them('Thực vật', DONG_CO + 'Đồng Cỏ', 'Quả mọng', 'Quả tím', 'Quả đỏ', 'Cỏ sợi', 'Hoa oải hương', 'Nấm đỏ');
  them('Thực vật', DONG_CO + 'Đồng Cỏ; chặt cây', 'Lá cây');
  them('Thực vật', DONG_CO + 'Rừng Rậm', 'Nấm rừng', 'Nấm lớn', 'Hoa đỏ', 'Lan rừng', 'Cỏ rừng');
  them('Thực vật', DONG_CO + 'Rừng Rậm; chặt cây', 'Lá to');
  them('Thực vật', DONG_CO + 'Đầm Lầy', 'Nấm nâu', 'Nấm tím', 'Nấm độc', 'Cỏ đuôi mèo', 'Hoa đầm lầy', 'Hoa sen');
  them('Thực vật', DONG_CO + 'Sa Mạc', 'Quả lê gai', 'Lá thùa', 'Hoa sa mạc');
  them('Thực vật', DONG_CO + 'Tuyết', 'Quả tuyết', 'Cỏ băng', 'Cành băng');
  them('Thực vật', DONG_CO + 'Tuyết; chặt cây', 'Lá thông tuyết');
  them('Thực vật', DONG_CO + 'Đồng Cỏ, Sa Mạc', 'Cành khô');
  them('Khoáng sản', DONG_CO + 'Đồng Cỏ', 'Đá cuội');
  them('Khoáng sản', DONG_CO + 'Núi Lửa', 'Đá dung nham vụn');
  them('Thực vật', CHAT, 'Gỗ');
  them('Khoáng sản', DAO, 'Đá', 'Quặng đồng', 'Quặng bạc', 'Quặng vàng', 'Kim cương', 'Lục bảo', 'Đá hắc diệm', 'Quặng dung nham');
  them('Vật từ thú', 'Thú rơi, nhiều vùng', 'Da thú', 'Xương', 'Nanh vuốt', 'Thịt');
  them('Vật từ thú', 'Thú vùng Tuyết rơi', 'Mảnh băng', 'Lông len');
  them('Vật từ thú', 'Thú vùng Núi Lửa rơi', 'Tim lửa');
  them('Vật từ thú', 'Thú vùng Sa Mạc rơi', 'Vảy cứng');
  them('Vật từ thú', 'Thú vùng Đầm Lầy rơi', 'Túi độc');
  them('Vật từ thú', 'Thú vùng Đồng Cỏ, Đầm Lầy, Sa Mạc rơi', 'Gel slime');
  them('Lõi', 'Boss cuối vùng rơi chắc chắn 1 cái', 'Lõi Rừng', 'Lõi Đầm', 'Lõi Sa Mạc', 'Lõi Tuyết', 'Lõi Lửa');
  them('Thuốc', 'Chế ở Vạc Thuốc (khu Dược sư)', ...THUOC.ten);
  them('Món ăn', 'Nấu ở Bếp (khu Đầu bếp)', ...MONAN.dsTen());
  const TEN_MON = { kiem: 'Kiếm', dao: 'Dao', riuChien: 'Rìu chiến', bua: 'Búa', thuong: 'Thương', cung: 'Cung', no: 'Nỏ', boomerang: 'Boomerang', khien: 'Khiên', giap: 'Giáp', quan: 'Quần', mu: 'Mũ', choang: 'Choàng', riu: 'Rìu', cup: 'Cuốc', liem: 'Liềm' };

  const NHOM = [['vũ khí', ['kiem', 'dao', 'riuChien', 'bua', 'thuong', 'cung', 'no', 'boomerang']], ['khiên và giáp', ['khien', 'giap', 'quan', 'mu', 'choang']], ['công cụ', ['riu', 'cup', 'liem']]];
  const monCan = ten => {                       // món chế (CONGTHUC) có dùng vật này ở bậc nào đó; đủ cả nhóm thì ghi tên nhóm cho ngắn
    const co = k => (window.CONGTHUC || {})[k] && CONGTHUC[k].some(b => b[0] && b[0][ten] !== undefined), ds = [];
    for (const [nhan, ks] of NHOM) {
      const c = ks.filter(co);
      if (c.length === ks.length) ds.push(nhan); else for (const k of c) ds.push(TEN_MON[k] || k);
    }
    return ds;
  };
  function chiTiet(ten) {                       // giá trị gộp: Gỗ tính chung Cành khô / Cành băng, Đá tính chung Đá cuội
    if (ten === 'Cành khô' || ten === 'Cành băng') return 'Gỗ';
    if (ten === 'Đá cuội') return 'Đá';
    return ten;
  }
  function dong(ten) {
    const out = [], ng = NGUON[ten];
    let loai = ng ? ng.loai : null;
    if (/^Trứng /.test(ten)) { loai = 'Trứng thú'; out.push('Cho vào Ổ ấp trứng để nở ra thú cưng.'); }
    else {
      const ct = window.CHETAO && CHETAO.ct, tdu = (CHETAO && CHETAO.tieuDe) || {};
      let ra = null;                            // vật làm ra được ở trạm
      if (ct) for (const st in ct) for (const c of ct[st]) if (c[0] === ten) ra = { st, c };
      if (ra) { loai = loai || 'Vật đã chế'; out.push('Làm ở ' + (tdu[ra.st] || ra.st) + ': ' + Object.entries(ra.c[1]).map(([t, n]) => n + ' ' + t).join(' + ') + '.'); }
      else if (ng) out.push('Nguồn: ' + ng.noi + '.');
      const mt = window.MONAN && MONAN.moTa(ten), laMon = !!(window.MONAN && MONAN.mon(ten));
      if (laMon) { loai = 'Món ăn'; out.push(...mt); }
      if (THUOC.la(ten)) { loai = 'Thuốc'; out.push(...THUOC.moTa(ten)); }
      const an = !laMon && window.DOIKHAT && DOIKHAT.giaTri(ten);
      if (an) { loai = 'Thức ăn'; if (mt) out.push(...mt); out.push('Ăn: ' + [an[0] ? '+' + an[0] + ' Đói' : '', an[1] ? '+' + an[1] + ' Khát' : ''].filter(Boolean).join(', ') + ' (nút Sử dụng).'); }
      const g = chiTiet(ten), lam = [];
      if (ct) for (const st in ct) for (const c of ct[st]) if (c[1][g] !== undefined && c[0] !== ten) lam.push(c[0]);
      const mon = monCan(g);
      const dung = [...new Set([...lam, ...mon])];
      if (dung.length) out.push('Dùng để làm: ' + dung.join(', ') + '.');
      else if (!an && !ra && !laMon && !THUOC.la(ten)) out.push('Chưa có công dụng.');
    }
    return { loai: loai || 'Vật phẩm', dong: out };
  }
  window.VATPHAM = { dong };
})();
