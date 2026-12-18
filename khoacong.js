// ===== KHÓA CỔNG GIỮA CÁC VÙNG (18/12/2026, người dùng chốt) =====
// Cổng = bệ dịch chuyển trên 5 con sông (game.js `GATES`, g.j = 0..4; g.side 0 = bờ trong, 1 = bờ ngoài). CHỈ khóa chiều ĐI RA (bờ trong -> bờ ngoài); đi về luôn được.
//   j = 0  Đồng Cỏ -> Rừng Rậm : phải xong nhiệm vụ NV11 'khaithac' (hết chương 3), tức là từ NV12 trở đi người chơi sang Rừng Rậm làm nhiệm vụ (người dùng chốt 18/12).
//   j >= 1 vùng trước -> vùng sau: phải hạ đủ 4 BOSS KHÁC NHAU của vùng trước (mỗi vùng có đúng 4 boss: thu.js `boss-*`, `L.vung`).
// Đếm boss ở bộ nhớ (chưa lưu game như mọi thứ khác); boss hồi sinh hạ lại không đếm thêm. game.js: `updateGates` hỏi `khoa(j)`, tia 'tele' vẽ ổ khóa; thu.js `chet` gọi `bossHa`.
(function () {
  const VUNG = ['dong-co', 'rung-ram', 'dam-lay', 'sa-mac', 'nui-tuyet', 'nui-lua'];
  const TEN = { 'dong-co': 'Đồng Cỏ', 'rung-ram': 'Rừng Rậm', 'dam-lay': 'Đầm Lầy', 'sa-mac': 'Sa Mạc', 'nui-tuyet': 'Núi Tuyết', 'nui-lua': 'Núi Lửa' };
  const CAN = 4, NV_MO_CONG0 = 'khaithac';   // nhiệm vụ cuối ở Đồng Cỏ: xong là mở cổng Rừng Rậm
  const ha = {};                       // vung -> { idBoss: true }
  let moHet = false;                   // chỉ để thử: KHOACONG.moHet(true) mở mọi cổng
  const dem = vung => Object.keys(ha[vung] || {}).length;
  function bossHa(id, vung) {          // thu.js `chet` gọi khi boss chết
    if (!vung || !TEN[vung]) return;
    const h = ha[vung] || (ha[vung] = {}); if (h[id]) return;
    h[id] = true; const n = dem(vung), tiep = VUNG[VUNG.indexOf(vung) + 1];
    if (!window.TB) return;
    window.TB.bao('Boss ' + TEN[vung] + ': ' + Math.min(n, CAN) + '/' + CAN);
    if (n === CAN && tiep) window.TB.bao('Cổng sang ' + TEN[tiep] + ' đã mở!');
  }
  function khoa(j) {                   // '' = cổng mở; còn lại = lý do (hiện trên đầu người chơi)
    if (moHet) return '';
    const dich = TEN[VUNG[j + 1]];
    if (j === 0) return window.NHIEMVU && !window.NHIEMVU.daXong(NV_MO_CONG0) ? 'Cổng ' + dich + ' đóng: làm xong các nhiệm vụ ở Đồng Cỏ' : '';
    const vung = VUNG[j], n = dem(vung);
    return n >= CAN ? '' : 'Cổng ' + dich + ' đóng: hạ 4 boss ' + TEN[vung] + ' (' + n + '/' + CAN + ')';
  }
  if (window.NHIEMVU) window.NHIEMVU.nghe((kieu, nv) => { if (kieu === 'xong' && nv.id === NV_MO_CONG0 && window.TB) window.TB.bao('Cổng sang ' + TEN['rung-ram'] + ' đã mở!'); });
  window.KHOACONG = { khoa, bossHa, dem, moHet: v => { moHet = !!v; }, CAN };
})();
