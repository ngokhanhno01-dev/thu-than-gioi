// ===== NHIỆM VỤ CỐT TRUYỆN (bước A1, 17/12/2026): dữ liệu + trạng thái + API báo sự kiện. CHƯA vẽ khung / mũi tên (A2-A4).
// Nhiệm vụ là DỮ LIỆU: { id, npc, ten, muc: [{ sk, ten, can, co, nhan, loi }], thuong }.
//   sk = loại sự kiện game báo qua NV.bao(sk, ten, so). 'npc' = bấm nói chuyện NPC (ten = tên NPC), so mặc định 1.
// Chưa có lưu game: tải lại là làm lại từ đầu (như mọi thứ khác).
(function () {
  // NV0: giới thiệu hết NPC quảng trường (người dùng yêu cầu 17/12). Lần ĐẦU bấm mỗi NPC chỉ nghe giới thiệu; bấm lần sau mới dùng chức năng.
  const NPC_LOI = [
    ['Trưởng làng', 'Ta là Trưởng làng. Việc lớn của làng đều qua ta.'],
    ['Ly Ly', 'Mình là Ly Ly. Mỗi ngày mình có việc nhỏ cho bạn làm.'],
    ['Thương nhân', 'Thương nhân đây. Sạp chợ sẽ sớm có hàng.'],
    ['Thợ rèn', 'Mang nguyên liệu tới, ta chế vũ khí và trang bị cho con.'],
    ['Thợ may', 'Ta xe dây thừng và may áo từ vải, lá.'],
    ['Thợ khai thác', 'Nhặt, chặt, đào càng nhiều, nghề càng lên cấp.'],
    ['Đầu bếp', 'Ta giữ sổ công thức. Nấu món thì ra bếp nhé.'],
    ['Dược sư', 'Ta lo thuốc men. Có thuốc mới sống sót qua đêm.'],
    ['Thợ săn', 'Đánh nhiều một loại vũ khí, ta dạy con thông thạo nó.'],
    ['Thu thập', 'Ta lo đồ nhặt ngoài đồng. Cái gì lạ cứ mang tới.'],
    ['Ngư phủ', 'Ta lo chuyện câu cá. Cá nấu lên rất bổ.'],
    ['Chủ trại thú cưỡi', 'Quay máy gacha ra thú cưỡi, chạy nhanh lại đánh giỏi.'],
    ['Người nuôi thú cưng', 'Ấp trứng, nuôi thú cưng, nó theo con đi săn.'],
    ['Kho', 'Đồ nhiều quá thì gửi Kho, khỏi lo đầy túi.']
  ];
  const DS = [
    {
      id: 'lamquen', npc: 'Trưởng làng', ten: 'Làm quen làng Booga',
      mota: 'Đi chào hết mọi người ở quảng trường.',
      muc: NPC_LOI.map(a => ({ sk: 'npc', ten: a[0], can: 1, co: 0, nhan: a[0], loi: a[1] })),
      thuong: null   // chưa chốt quà
    }
  ];

  let cur = 0;                    // chỉ số nhiệm vụ đang làm; = DS.length là đã xong hết
  const nghe = [];                // hàm gọi khi có thay đổi: fn(kieu, nv, muc)  kieu = 'tien' | 'xong'

  const hienTai = () => DS[cur] || null;
  const tienDo = nv => { nv = nv || hienTai(); if (!nv) return null; let xong = 0; for (const m of nv.muc) if (m.co >= m.can) xong++; return { xong, tong: nv.muc.length }; };
  const bao = (sk, ten, so) => {                 // game gọi khi có sự kiện; trả mục vừa tiến (hoặc null)
    const nv = hienTai(); if (!nv) return null;
    const m = nv.muc.find(q => q.sk === sk && q.ten === ten && q.co < q.can);
    if (!m) return null;
    m.co = Math.min(m.can, m.co + (so || 1));
    const t = tienDo(nv), xong = t.xong === t.tong;
    for (const f of nghe) f('tien', nv, m);
    if (xong) { cur++; for (const f of nghe) f('xong', nv, m); }
    return m;
  };
  // Lần đầu bấm NPC trong nhiệm vụ làm quen: đánh dấu đã gặp, trả { loi, xong, tong, hoanTat } để game hiện chữ; gặp rồi thì trả null.
  const gioiThieu = ten => {
    const nv = hienTai(); if (!nv) return null;
    const m = nv.muc.find(q => q.sk === 'npc' && q.ten === ten && q.co < q.can);
    if (!m) return null;
    bao('npc', ten);
    const t = tienDo(nv);
    return { loi: m.loi, xong: t.xong, tong: t.tong, ten: nv.ten, hoanTat: !hienTai() || hienTai() !== nv };
  };
  const chuaGap = () => { const nv = hienTai(); return nv ? nv.muc.filter(m => m.co < m.can).map(m => m.ten) : []; };   // cho mũi tên chỉ đường (A4)

  window.NV = { ds: DS, hienTai, tienDo, bao, gioiThieu, chuaGap, nghe: f => nghe.push(f), xong: () => !hienTai() };
})();
