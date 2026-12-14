// ===== RỚT TRANG BỊ (14/12/2026): thú chết có tỉ lệ rớt 1 món xuống đất (quầng sáng màu phẩm), đi tới là tự nhặt vào TÚI TRANG BỊ.
// thu.js gọi ROT.roi(thú, khoảng cấp loài) lúc chết; game.js gọi ROT.capNhat(dt) và ROT.dyn(list, ...) (vẽ xếp theo y). Đồ dưới đất chưa lưu game.
(function () {
  const TL = { thuong: 0.01, tinhanh: 0.10, boss: 0.20 };   // tỉ lệ rớt 1 món / 1 con
  const BAC_VUNG = { 'dong-co': [1, 2], 'rung-ram': [3, 4], 'dam-lay': [5, 6], 'sa-mac': [7, 8], 'nui-tuyet': [9, 10], 'nui-lua': [11, 11] };   // THIET_KE_NGAY_DEM.md mục 4: 70% bậc thấp / 30% bậc cao
  const VU_KHI = ['kiem', 'dao', 'riu', 'bua', 'thuong', 'cung', 'no', 'boomerang', 'khien'], GIAP = ['mu', 'giap', 'quan', 'choang'];
  const TAM = 34;          // px thế giới: đứng gần bấy nhiêu thì nhặt
  const CHO = 0.7;         // giây: rớt ra chừng này mới nhặt được (để còn kịp thấy)
  const TON = 180;         // giây: không nhặt thì mất
  const TOI_DA = 40;
  const ds = [];
  let bao = 0;             // chờ giữa 2 lần báo "túi đầy"
  const G = () => window.GAME;
  const trong = a => a[Math.floor(Math.random() * a.length)];

  function phamRot(boss) {                      // Tổ Truyền chỉ boss mới rớt; thú khác bốc trúng thì xuống Tinh Xảo
    const id = VK_CHISO.ngauNhienPham();
    return id === 'totruyen' && !boss ? 'tinhxao' : id;
  }
  function roi(b, khoang) {
    const L = b.L, bv = L && BAC_VUNG[L.vung]; if (!bv) return;
    const boss = !!L.boss;
    if (Math.random() >= (boss ? TL.boss : b.ta ? TL.tinhanh : TL.thuong)) return;
    const loai = Math.random() < 0.5 ? trong(VU_KHI) : trong(GIAP);
    const bac = Math.random() < 0.7 ? bv[0] : bv[1];
    const cap = boss || !khoang ? b.lv : khoang[0] + Math.floor(Math.random() * (khoang[1] - khoang[0] + 1));
    const mon = TRANGBI.tao(loai, bac, cap, phamRot(boss));
    if (!mon) return;
    if (ds.length >= TOI_DA) ds.shift();
    ds.push({ x: b.x, y: b.y, mon, t: 0 });
    G().chuNoi(b.x, b.y - 46, 'Rớt ' + mon.ten, VK_CHISO.pham(mon.pham).mau);
  }
  function capNhat(dt) {
    bao -= dt;
    const p = G().pl;
    for (let i = ds.length - 1; i >= 0; i--) {
      const d = ds[i]; d.t += dt;
      if (d.t > TON) { ds.splice(i, 1); continue; }
      if (d.t < CHO || p.hp <= 0 || p.act === 'death' || Math.hypot(d.x - p.x, d.y - p.y) > TAM) continue;
      if (TRANGBI.them(d.mon)) { ds.splice(i, 1); G().chuNoi(p.x, p.y - 70, 'Nhặt ' + d.mon.ten, VK_CHISO.pham(d.mon.pham).mau, true); }
      else if (bao <= 0) { bao = 3; G().chuNoi(p.x, p.y - 70, 'Túi trang bị đầy', '#ffb347', true); }
    }
  }
  function veMon(ctx, d) {
    const mau = VK_CHISO.pham(d.mon.pham).mau, nay = d.t < 0.45 ? Math.sin(d.t / 0.45 * Math.PI) * 26 : 0;   // nảy lên lúc rớt
    const y = d.y - 16 - nay + Math.sin(d.t * 2.5) * 2;
    ctx.save();
    if (d.t > TON - 15) ctx.globalAlpha = 0.5 + 0.5 * Math.abs(Math.sin(d.t * 5));   // sắp mất: nhấp nháy
    ctx.fillStyle = 'rgba(25,22,12,0.3)'; ctx.beginPath(); ctx.ellipse(d.x, d.y, 11, 4, 0, 0, Math.PI * 2); ctx.fill();
    const g = ctx.createRadialGradient(d.x, y, 0, d.x, y, 28);
    g.addColorStop(0, mau); g.addColorStop(0.5, mau + '88'); g.addColorStop(1, mau + '00');
    ctx.fillStyle = g; ctx.fillRect(d.x - 28, y - 28, 56, 56);
    const im = TRANGBI.anhCua(d.mon);
    if (im) ctx.drawImage(im, d.x - 17, y - 17, 34, 34);
    else { ctx.fillStyle = mau; ctx.fillRect(d.x - 5, y - 5, 10, 10); }
    ctx.restore();
  }
  function dyn(list, ctx, left, top, right, bottom) {
    for (const d of ds) if (d.x > left - 40 && d.x < right + 40 && d.y > top - 40 && d.y < bottom + 60) list.push({ z: d.y, f: () => veMon(ctx, d) });
  }
  window.ROT = { TL, roi, capNhat, dyn, ds };
})();
