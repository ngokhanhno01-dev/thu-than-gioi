// ===== NHIỆM VỤ CỐT TRUYỆN (bước A1, 17/12/2026): dữ liệu + trạng thái + API báo sự kiện. CHƯA vẽ khung / mũi tên (A2-A4).
// Nhiệm vụ là DỮ LIỆU: { id, npc, ten, muc: [{ sk, ten, can, co, nhan, loi }], thuong }.
//   sk = loại sự kiện game báo qua NV.bao(sk, ten, so). 'npc' = bấm nói chuyện NPC (ten = tên NPC), so mặc định 1.
// Chưa có lưu game: tải lại là làm lại từ đầu (như mọi thứ khác).
(function () {
  // NV0: giới thiệu hết NPC quảng trường (người dùng yêu cầu 17/12). Lần ĐẦU bấm mỗi NPC chỉ nghe giới thiệu; bấm lần sau mới dùng chức năng.
  const NPC_LOI = [
    ['Trưởng làng', 'Ta là Trưởng làng. Việc lớn của làng đều qua ta.'],
    ['Ly Ly', 'Mình là Ly Ly. Mỗi ngày mình có việc nhỏ cho bạn làm.'],
    ['Thương nhân', 'Ta buôn bán đủ thứ. Sạp chợ sắp mở, con ghé mua bán nhé.'],
    ['Thợ rèn', 'Mang nguyên liệu tới, ta chế vũ khí và trang bị cho con.'],
    ['Thợ may', 'Ta xe dây thừng và may áo từ vải, lá.'],
    ['Thợ khai thác', 'Ta nâng khả năng thu thập của Rìu, Cuốc, Liềm cho con.'],
    ['Đầu bếp', 'Ta giữ sổ công thức. Nấu món thì ra bếp nhé.'],
    ['Dược sư', 'Ta chế thuốc từ thảo dược. Có thuốc mới sống sót qua đêm.'],
    ['Thợ săn', 'Đánh nhiều một loại vũ khí, ta dạy con thông thạo nó.'],
    ['Thu thập', 'Ta sẽ ép Totem, Rune cho vũ khí, giáp và thú. Chưa mở, chờ nhé.'],
    ['Ngư phủ', 'Nghề câu cá sắp mở. Khi có cần câu, cứ tới tìm ta.'],
    ['Chủ trại thú cưỡi', 'Quay máy gacha ra thú cưỡi, chạy nhanh lại đánh giỏi.'],
    ['Người nuôi thú cưng', 'Ấp trứng, nuôi thú cưng, nó theo con đi săn.'],
    ['Kho', 'Đồ nhiều quá thì gửi Kho, khỏi lo đầy túi.']
  ];
  const DS = [
    {
      id: 'lamquen', npc: 'Trưởng làng', ten: 'Làm quen làng Booga',
      mota: 'Đi chào hết mọi người ở quảng trường.',
      muc: NPC_LOI.map(a => ({ sk: 'npc', ten: a[0], can: 1, co: 0, nhan: a[0], loi: a[1] })),
      thuong: { voso: 30 }   // đề xuất: 30 Vỏ Sò (nhỏ, vì NV4 sẽ tặng 50 Sò mua đồ chế Kiếm gỗ)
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

  // ===== A2: khung nhỏ ghi việc đang làm (trái màn hình, ngay trên khung thông báo nhặt). Không dùng ảnh: bảng tối bo góc + thanh tiến độ.
  function bo(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  function veKhung(ctx, W, H) {
    const nv = hienTai(); if (!nv) return;
    const t = tienDo(nv), moi = nv.muc.every(m => m.can === 1);
    const m = nv.muc.find(q => q.co < q.can);
    const dong2 = moi ? 'Tiến độ ' + t.xong + '/' + t.tong : (m.nhan || m.ten) + ' ' + m.co + '/' + m.can;
    const w = Math.round(Math.max(150, Math.min(210, W * 0.2))), h = 46, x = 4, y = Math.max(8, Math.round(H * 0.33) - h - 6);
    const phan = moi ? t.xong / t.tong : m.co / m.can;
    ctx.save(); ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    ctx.globalAlpha = 0.88; ctx.fillStyle = 'rgba(20,12,8,0.88)'; bo(ctx, x, y, w, h, 8); ctx.fill();
    ctx.globalAlpha = 1; ctx.lineWidth = 1.5; ctx.strokeStyle = '#e3b73c'; bo(ctx, x, y, w, h, 8); ctx.stroke();
    let cc = 13; ctx.font = 'bold ' + cc + 'px sans-serif';
    while (cc > 9 && ctx.measureText(nv.ten).width > w - 16) ctx.font = 'bold ' + --cc + 'px sans-serif';
    ctx.fillStyle = '#ffd24a'; ctx.fillText(nv.ten, x + 8, y + 12, w - 16);
    ctx.font = '12px sans-serif'; ctx.fillStyle = '#f3e7b0'; ctx.fillText(dong2, x + 8, y + 27, w - 16);
    ctx.fillStyle = 'rgba(255,255,255,0.15)'; bo(ctx, x + 8, y + 36, w - 16, 5, 2.5); ctx.fill();
    if (phan > 0) { ctx.fillStyle = '#7dff8a'; bo(ctx, x + 8, y + 36, Math.max(5, (w - 16) * phan), 5, 2.5); ctx.fill(); }
    ctx.restore();
  }

  // ===== A3: khung thoại NPC (Trưởng làng): mỗi trang tối đa 2 câu, chạm vào khung để qua trang, hết trang thì đóng.
  let thoai = null, hopT = null;                    // thoai = { ten, cau: [trang...], i }; hopT = hộp chạm của khung (toạ độ canvas)
  const noi = (ten, cau, ghi) => { thoai = { ten, cau: [].concat(cau), i: 0, ghi: ghi || '' }; };   // ghi = dòng nhỏ góc trái dưới (vd tiến độ nhiệm vụ)
  const them = (ten, cau) => { if (thoai && thoai.ten === ten) thoai.cau.push(...[].concat(cau)); else noi(ten, cau); };   // nối thêm trang nếu khung đang mở
  const dangThoai = () => !!thoai;
  const down = p => {                               // trả true nếu cú chạm trúng khung (game bỏ qua cú chạm đó)
    if (!thoai || !hopT) return false;
    if (p.x < hopT.x || p.x > hopT.x + hopT.w || p.y < hopT.y || p.y > hopT.y + hopT.h) return false;
    if (++thoai.i >= thoai.cau.length) thoai = null;
    return true;
  };
  function xuongDong(ctx, txt, rong) {
    const out = []; let dong = '';
    for (const tu of String(txt).split(' ')) {
      const thu = dong ? dong + ' ' + tu : tu;
      if (dong && ctx.measureText(thu).width > rong) { out.push(dong); dong = tu; } else dong = thu;
    }
    if (dong) out.push(dong); return out;
  }
  function veThoai(ctx, W, H) {
    if (!thoai) { hopT = null; return; }
    const w = Math.round(Math.min(560, W * 0.7)), x = Math.round((W - w) / 2), y = Math.round(H * 0.1);
    ctx.save(); ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    ctx.font = '15px sans-serif';
    const dong = xuongDong(ctx, thoai.cau[thoai.i], w - 28), h = 40 + dong.length * 20 + 26;   // khung cao theo số dòng, không cắt chữ
    hopT = { x, y, w, h };
    ctx.fillStyle = 'rgba(20,12,8,0.92)'; bo(ctx, x, y, w, h, 10); ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = '#e3b73c'; bo(ctx, x, y, w, h, 10); ctx.stroke();
    ctx.font = 'bold 15px sans-serif'; ctx.fillStyle = '#ffd24a'; ctx.fillText(thoai.ten, x + 14, y + 16, w - 28);
    ctx.font = '15px sans-serif'; ctx.fillStyle = '#f3e7b0';
    dong.forEach((d, k) => ctx.fillText(d, x + 14, y + 42 + k * 20, w - 28));
    if (thoai.ghi && thoai.i + 1 >= thoai.cau.length) { ctx.textAlign = 'left'; ctx.font = '12px sans-serif'; ctx.fillStyle = '#9fd8ff'; ctx.fillText(thoai.ghi, x + 14, y + h - 12, w * 0.55); }   // ghi chú hiện ở trang cuối
    ctx.textAlign = 'right'; ctx.font = '12px sans-serif'; ctx.fillStyle = 'rgba(243,231,176,0.7)';
    ctx.fillText((thoai.i + 1 < thoai.cau.length ? 'Chạm để tiếp' : 'Chạm để đóng') + ' ▼', x + w - 12, y + h - 12);
    ctx.restore();
  }

  // ===== A4: mũi tên chỉ đường. Mục tiêu = NPC của mục chưa xong (mục có `den` thì tới `den`, mục kiểu 'npc' thì tới chính NPC đó).
  const dichDs = () => { const nv = hienTai(); return nv ? nv.muc.filter(m => m.co < m.can).map(m => m.den || (m.sk === 'npc' ? m.ten : null)).filter(Boolean) : []; };
  function tam(ctx, x, y, goc, r, mau) {            // tam giác vàng viền tối, mũi hướng theo `goc`
    ctx.save(); ctx.translate(x, y); ctx.rotate(goc); ctx.lineJoin = 'round'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(r, 0); ctx.lineTo(-r * 0.7, -r * 0.75); ctx.lineTo(-r * 0.3, 0); ctx.lineTo(-r * 0.7, r * 0.75); ctx.closePath();
    ctx.strokeStyle = 'rgba(20,10,4,0.9)'; ctx.stroke(); ctx.fillStyle = mau; ctx.fill(); ctx.restore();
  }
  // px, py = người chơi trên màn hình; sx, sy = đầu NPC đích trên màn hình; ten = tên NPC; gan = đã đứng sát NPC thì khỏi chỉ
  function muiTen(ctx, W, H, px, py, sx, sy, ten, gan) {
    if (gan) return;
    const nhay = Math.sin(Date.now() / 220) * 5;
    ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    if (sx > 24 && sx < W - 24 && sy > 40 && sy < H - 24) {          // NPC đang trong màn hình: mũi tên nhún xuống đầu NPC
      tam(ctx, sx, sy - 22 + nhay, Math.PI / 2, 13, '#ffd24a');
      ctx.font = 'bold 13px sans-serif'; ctx.lineWidth = 3.5; ctx.strokeStyle = 'rgba(20,10,4,0.9)'; ctx.fillStyle = '#ffe9a8';
      ctx.strokeText(ten, sx, sy - 48 + nhay); ctx.fillText(ten, sx, sy - 48 + nhay);
    } else {                                                          // ngoài màn hình: mũi tên quanh người chơi chỉ hướng
      const goc = Math.atan2(sy - py, sx - px), r = 78 + nhay;
      tam(ctx, px + Math.cos(goc) * r, py + Math.sin(goc) * r, goc, 12, '#ffd24a');
    }
    ctx.restore();
  }

  nghe.push((kieu, nv) => {                        // trao thưởng khi xong nhiệm vụ
    if (kieu !== 'xong' || !nv.thuong) return;
    if (nv.thuong.voso && window.TIEN) { window.TIEN.them('voso', nv.thuong.voso); if (window.TB) window.TB.bao('Thưởng ' + nv.thuong.voso + ' Vỏ Sò'); }
  });

  const ve = (ctx, W, H) => { veKhung(ctx, W, H); veThoai(ctx, W, H); };
  window.NHIEMVU = { muiTen, dichDs, noi, them, dangThoai, down, ve, ds: DS, hienTai, tienDo, bao, gioiThieu, chuaGap, nghe: f => nghe.push(f), xong: () => !hienTai() };
})();
