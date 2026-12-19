// ===== ẤP TRỨNG (15/12/2026, THIET_KE_THU_CUNG.md; 16/12 đổi): 3 ổ ấp RIÊNG ngoài map. Lại gần ổ nào (có mũi tên) bấm thì mở màn CỦA Ổ ĐÓ: ổ (bên trái) + trứng trong Balo (bên phải). Chạm trứng = đặt vào ổ này; đủ giờ bấm Nở mới biết PHẨM.
// Giờ ấp đếm theo đồng hồ thật (Date.now), đóng màn hình vẫn chạy. Chưa có lưu game. Thú nở ra nằm trong PET.ds, xem ở màn Thú cưng (thucung.js).
// game.js gọi: APTRUNG.mo / dong / down / move / up / wheel / ve / dangMo.  Vật phẩm ấp trứng boss: CHƯA làm (người dùng dặn để sau) nên trứng boss ấp như thường.
(function () {
  const FW = 1375, FH = 837, SO_O = 3, anh = {};
  const nap = (k, f) => { const im = new Image(); im.onload = () => { anh[k] = im; }; im.src = 'assets/' + f; };
  nap('khung', 'ui/trang-bi-khung.png'); nap('nut', 'ui/balo-nut.png'); nap('o', 'npc/o-trung.png');
  // PHÚT ấp [yếu, thường, mạnh, boss] theo vùng (người dùng duyệt 15/12). Trứng tinh anh = gấp đôi trứng thường cùng loài.
  const PHUT = { 'dong-co': [2, 3, 5, 0], 'rung-ram': [5, 8, 10, 60], 'dam-lay': [10, 15, 20, 120], 'sa-mac': [20, 30, 40, 180], 'nui-tuyet': [40, 50, 60, 240], 'nui-lua': [60, 75, 90, 360] };
  // PHẨM thú cưng (nở mới biết). Tỉ lệ % TẠM, chờ người dùng chốt.
  const PHAM = [['F', 30, '#a9a49b'], ['E', 22, '#efe6cf'], ['D', 16, '#c9d8a0'], ['C', 12, '#93cf7a'], ['B', 9, '#7fbdf0'], ['A', 5.5, '#8f9bff'], ['S', 3, '#c39be8'], ['SS', 1.6, '#f08ac0'], ['SSS', 0.7, '#f0ad4e'], ['EX', 0.2, '#ff6a5a']];
  const bocPham = () => { let r = Math.random() * 100; for (const p of PHAM) if ((r -= p[1]) < 0) return p[0]; return 'F'; };
  const mauPham = id => (PHAM.find(p => p[0] === id) || PHAM[0])[2];

  const pet = [];                                             // thú đã nở: { id, ten, vung, boss, ta, pham, lv, anh }
  const o = new Array(SO_O).fill(null);                       // ổ ấp: { tr, xong: mốc ms, tong: ms }
  let cur = 0, dangMo = false, K = 1, X = 0, Y = 0, hp0 = 0, cuon = 0, tay = null, ketQua = null, bao = '', baoT = 0, chacO = -1, chacT = 0, truoc = 0;

  let bang = null;                                            // tên vật trong Balo -> thông tin trứng
  function thongTin(ten) {
    if (!bang) {
      bang = {};
      const theoVung = {};
      for (const id in THU.CAP_LOAI) (theoVung[THU.LOAI[id].vung] = theoVung[THU.LOAI[id].vung] || []).push(id);
      for (const id in THU.LOAI) {
        const L = THU.LOAI[id], boss = !!L.boss, ds = theoVung[L.vung] || [];
        if (!PHUT[L.vung]) continue;
        const hang = boss ? 3 : Math.max(0, Math.floor(ds.sort((a, b) => THU.CAP_LOAI[a][0] - THU.CAP_LOAI[b][0]).indexOf(id) * 3 / ds.length));
        const goc = { id, ten: L.ten, vung: L.vung, boss, phut: PHUT[L.vung][hang] };
        bang['Trứng ' + L.ten] = Object.assign({ ta: false, vat: 'Trứng ' + L.ten, file: 'assets/trung/' + id + '.webp' }, goc);
        if (!boss) bang['Trứng ' + L.ten + ' (Tinh Anh)'] = Object.assign({}, goc, { ta: true, phut: goc.phut * 2, vat: 'Trứng ' + L.ten + ' (Tinh Anh)', file: 'assets/trung/' + id + '-ta.webp' });
        if (!boss) bang['Trứng ' + L.ten + ' (Thủ Lĩnh)'] = Object.assign({}, goc, { ta: true, tl: true, phut: goc.phut * 2, vat: 'Trứng ' + L.ten + ' (Thủ Lĩnh)', file: 'assets/trung/' + id + '-ta.webp' });   // như trứng tinh anh (cùng ảnh + giờ ấp), chỉ chỉ số thú cưng cao hơn
      }
    }
    return bang[ten] || null;
  }
  const hinh = tr => BALO.themAnh(tr.vat, tr.file);
  const trungTrongBalo = () => BALO.tui.o.map(v => { const tr = v && thongTin(v.ten); return tr && { tr, n: v.n }; }).filter(Boolean);
  function layKhoiBalo(ten) { const i = BALO.tui.o.findIndex(v => v && v.ten === ten); if (i < 0) return false; if (--BALO.tui.o[i].n <= 0) BALO.tui.o[i] = null; return true; }
  const thongBao = t => { bao = t; baoT = 2; };

  function datTrung(tr) {
    const i = cur;
    if (o[i]) { thongBao('Ổ này đang có trứng'); return false; }
    if (!layKhoiBalo(tr.vat)) return false;
    const nhanh = window.NHIEMVU && NHIEMVU.apNhanh && !tr.ta && NHIEMVU.apNhanh(tr.id);   // nhiệm vụ Người nuôi thú cưng: trứng đầu tiên ấp 10 giây
    const tong = nhanh ? 10000 : tr.phut * 60000; o[i] = { tr, tong, xong: Date.now() + tong };
    if (window.NHIEMVU && !tr.ta) NHIEMVU.bao('dat', tr.id);
    return true;
  }
  function no(i) {
    const s = o[i]; if (!s || Date.now() < s.xong) return null;
    const t = taoThu(s.tr); o[i] = null; ketQua = t;
    if (window.NHIEMVU && !s.tr.ta) NHIEMVU.bao('no', s.tr.id);
    return t;
  }
  function taoThu(tr) {
    const t = { id: tr.id, ten: tr.ten, vung: tr.vung, boss: tr.boss, ta: tr.ta, tl: tr.tl, pham: bocPham(), lv: THU.capNo(tr.id), anh: hinh(tr) };
    napCon(t); pet.push(t); return t;
  }
  function thuThu() {                                         // TẠM để test màn Thú cưng: nhận 1 con ngẫu nhiên, khỏi ấp
    const ids = Object.keys(THU.LOAI).filter(id => PHUT[THU.LOAI[id].vung]);
    return taoThu(thongTin('Trứng ' + THU.LOAI[ids[Math.floor(Math.random() * ids.length)]].ten));
  }
  function napCon(t) {                                        // ảnh con thú (khung đứng đầu tiên) để khoe lúc nở
    const L = THU.LOAI[t.id], im = new Image(); im.src = L.anh;
    fetch(L.meta).then(r => r.json()).then(j => { const f = j.rows.chay[0]; t.con = { im, x: f[0], y: f[1], w: f[2], h: f[3] }; }).catch(() => {});   // lỗi nạp thì vẫn khoe ảnh trứng
  }
  function layRa(i) {                                         // lấy trứng đang ấp ra (mất thời gian đã ấp): bấm 2 lần
    const s = o[i]; if (!s) return;
    if (chacO !== i || chacT <= 0) { chacO = i; chacT = 3; return; }
    if (!BALO.them(s.tr.vat)) { thongBao('Balo đầy'); return; }
    o[i] = null; chacO = -1;
  }

  // ---- bố cục (px ảnh khung)
  const DONG = { x: 1255, y: 40, w: 110, h: 110 };
  const OR = () => ({ x: 347, y: 190, w: 240, h: 540 });       // 1 ổ, giữa nửa trái
  const NUT = () => ({ x: 357, y: 640, w: 220, h: 80 });
  const DS = { x: 915, y: 200, w: 376, h: 555 }, HANG = 111;
  const P = r => ({ x: X + r.x * K, y: Y + r.y * K, w: r.w * K, h: r.h * K });
  const trong = (p, r, le = 0) => { const a = P(r); return p.x >= a.x - le && p.x <= a.x + a.w + le && p.y >= a.y - le && p.y <= a.y + a.h + le; };
  const cuonMax = () => Math.max(0, trungTrongBalo().length * HANG - DS.h);
  const datCuon = c => { cuon = Math.max(0, Math.min(cuonMax(), c)); };

  function mo(i) { cur = i || 0; dangMo = true; cuon = 0; tay = null; ketQua = null; bao = ''; baoT = 0; chacO = -1; hp0 = window.GAME.pl.hp + (window.GAME.pl.doiMat || 0); }
  function dong() { dangMo = false; tay = null; }
  function down(p, id) {
    if (!dangMo) return false;
    if (trong(p, DONG, 4)) { dong(); return true; }
    if (ketQua) { ketQua = null; return true; }              // đang khoe thú mới nở: chạm để tắt
    if (trong(p, DS)) { tay = { id, y: p.y, goc: cuon, keo: false }; return true; }
    if (o[cur] && trong(p, NUT(), 3)) { if (Date.now() >= o[cur].xong) no(cur); else layRa(cur); return true; }
    return true;
  }
  function move(p, id) {
    if (!dangMo || !tay || tay.id !== id) return dangMo;
    if (Math.abs(p.y - tay.y) > 8) tay.keo = true;
    if (tay.keo) datCuon(tay.goc - (p.y - tay.y) / K);
    return true;
  }
  function up(id, huy) {
    if (!tay || tay.id !== id) return;
    if (!huy && !tay.keo && !ketQua) { const i = Math.floor(((tay.y - Y) / K - DS.y + cuon) / HANG), m = trungTrongBalo()[i]; if (m) datTrung(m.tr); datCuon(cuon); }
    tay = null;
  }
  function wheel(d) { if (!dangMo) return false; datCuon(cuon + d / K); return true; }

  const gio = ms => { const s = Math.ceil(ms / 1000), h = Math.floor(s / 3600), p = Math.floor(s / 60) % 60; return (h ? h + ':' + String(p).padStart(2, '0') : p) + ':' + String(s % 60).padStart(2, '0'); };
  const phutChu = p => p >= 60 ? (p % 60 ? Math.floor(p / 60) + ' giờ ' + (p % 60) + ' phút' : p / 60 + ' giờ') : p + ' phút';

  function ve(ctx, W, H) {
    const now = performance.now() / 1000, dt = Math.min(0.1, now - truoc); truoc = now;
    if (!dangMo) return;
    const pl = window.GAME.pl;
    if (pl.hp + (pl.doiMat || 0) < hp0 - 0.01 || pl.hp <= 0) { dong(); return; }
    hp0 = pl.hp + (pl.doiMat || 0); baoT -= dt; chacT -= dt;
    const im = anh.khung, fw = im ? im.width : FW, fh = im ? im.height : FH;
    K = Math.min((W - 12) / fw, (H - 12) / fh); X = (W - fw * K) / 2; Y = (H - fh * K) / 2;
    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(0, 0, W, H);
    if (im) ctx.drawImage(im, X, Y, fw * K, fh * K); else { ctx.fillStyle = '#2a1c14'; ctx.fillRect(X, Y, fw * K, fh * K); }
    ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    const chu = (t, x, y, co, mau = '#f3ead2', rong = 330, canh = 'center') => {
      ctx.textAlign = canh; ctx.font = 'bold ' + Math.max(8, Math.round(co * K)) + 'px Tiny5, sans-serif'; ctx.lineWidth = 3; ctx.strokeStyle = '#140a06';
      ctx.strokeText(t, X + x * K, Y + y * K, rong * K); ctx.fillStyle = mau; ctx.fillText(t, X + x * K, Y + y * K, rong * K);
    };
    const hop = (r, nen) => { const a = P(r); ctx.beginPath(); ctx.roundRect(a.x, a.y, a.w, a.h, 14 * K); ctx.fillStyle = nen; ctx.fill(); };
    const ve1 = (img, x, y, c) => { if (img && img.complete && img.naturalWidth) ctx.drawImage(img, X + (x - c / 2) * K, Y + (y - c / 2) * K, c * K, c * K); };
    const nut = (r, t, mau) => { const a = P(r); if (anh.nut) ctx.drawImage(anh.nut, a.x, a.y, a.w, a.h); else hop(r, '#5a4130'); chu(t, r.x + r.w / 2, r.y + r.h / 2 + 1, 32, mau, r.w * 0.75); };
    chu('Ổ Ấp Trứng ' + (cur + 1), 687, 75, 40, '#ffe9a8', 360);

    // Trứng trong ổ: CẮT BỎ phần ổ / bệ có sẵn trong ảnh trứng (người dùng dặn 15/12), đáy bo tròn; vẽ lại mép trước của ổ đè lên để trứng nằm lọt trong ổ.
    const veTrungTrongO = (img, cx, lac) => {
      if (!img || !img.complete || !img.naturalWidth) return;
      const c = 250, x0 = cx + lac - c / 2, y0 = 397 - c / 2, px = u => X + (x0 + u * c) * K, py = v => Y + (y0 + v * c) * K;
      ctx.save(); ctx.beginPath(); ctx.moveTo(px(0), py(0)); ctx.lineTo(px(1), py(0)); ctx.lineTo(px(1), py(0.6)); ctx.lineTo(px(0.775), py(0.6));
      ctx.ellipse(px(0.5), py(0.6), 0.275 * c * K, 0.19 * c * K, 0, 0, Math.PI);
      ctx.lineTo(px(0), py(0.6)); ctx.closePath(); ctx.clip(); ve1(img, cx + lac, 397, c); ctx.restore();
      if (!anh.o) return;
      const w = 210, h = w * anh.o.height / anh.o.width, ox = cx - w / 2, oy = 520 - h, qx = u => X + (ox + u * w) * K, qy = v => Y + (oy + v * h) * K;
      ctx.save(); ctx.beginPath(); ctx.moveTo(qx(0), qy(0.45));
      ctx.lineTo(qx(0.22), qy(0.45)); ctx.ellipse(qx(0.5), qy(0.45), 0.28 * w * K, 0.2 * h * K, 0, Math.PI, 0, true);
      ctx.lineTo(qx(1), qy(0.45)); ctx.lineTo(qx(1), qy(1)); ctx.lineTo(qx(0), qy(1)); ctx.closePath(); ctx.clip();
      ctx.drawImage(anh.o, X + ox * K, Y + oy * K, w * K, h * K); ctx.restore();
    };

    for (const i of [cur]) {                                    // chỉ ổ này
      const r = OR(), s = o[i], cx = r.x + r.w / 2;
      hop(r, 'rgba(243,234,210,0.08)');
      if (anh.o) { const w = 210, h = w * anh.o.height / anh.o.width; ctx.drawImage(anh.o, X + (cx - w / 2) * K, Y + (520 - h) * K, w * K, h * K); }
      if (!s) { chu('Ổ trống', cx, 280, 30, '#c3b190', 220); chu('Chạm trứng bên phải', cx, 580, 24, '#c3b190', 220); continue; }
      const con = s.xong - Date.now(), xong = con <= 0, lac = xong ? Math.sin(now * 14) * 4 : 0;
      veTrungTrongO(hinh(s.tr), cx, lac);
      chu(s.tr.ten + (s.tr.tl ? ' (TL)' : s.tr.ta ? ' (TA)' : ''), cx, 545, 26, s.tr.boss ? '#ff8a5a' : s.tr.tl ? '#ff7ad9' : s.tr.ta ? '#ffd65a' : '#f3ead2', 225);
      if (xong) { chu('Sắp nở!', cx, 595, 30, '#9fe07a', 220); nut(NUT(), 'Nở', '#ffe9a8'); }
      else {
        chu(gio(con), cx, 585, 32, '#9fd0ff', 220);
        chu('Lấy ra: mất thời gian đã ấp', cx, 668 + 80, 22, '#c3b190', 300);
        hop({ x: r.x + 20, y: 610, w: r.w - 40, h: 16 }, '#140a06'); hop({ x: r.x + 22, y: 612, w: Math.max(2, (r.w - 44) * (1 - con / s.tong)), h: 12 }, '#d99a3d');
        nut(NUT(), chacO === i && chacT > 0 ? 'Chắc chứ?' : 'Lấy ra', chacO === i && chacT > 0 ? '#ff8a6a' : '#f3ead2');
      }
    }

    // trứng trong Balo
    chu('Trứng trong Balo', 1103, 170, 30, '#ffe9a8', 370);
    const ds = trungTrongBalo(), a = P(DS);
    ctx.save(); ctx.beginPath(); ctx.rect(a.x, a.y, a.w, a.h); ctx.clip();
    ds.forEach((m, i) => {
      const y = DS.y + i * HANG - cuon; if (y > DS.y + DS.h || y + HANG < DS.y) return;
      hop({ x: DS.x, y, w: DS.w, h: HANG - 8 }, 'rgba(243,234,210,0.09)');
      ve1(hinh(m.tr), DS.x + 55, y + 52, 110);
      chu(m.tr.ten.replace(' Khổng Lồ', ''), DS.x + 110, y + 34, 26, m.tr.boss ? '#ff8a5a' : m.tr.tl ? '#ff7ad9' : m.tr.ta ? '#ffd65a' : '#f3ead2', 255, 'left');
      chu('x' + m.n + '  ·  ' + phutChu(m.tr.phut), DS.x + 110, y + 72, 24, '#c3b190', 255, 'left');
    });
    ctx.restore();
    if (!ds.length) { chu('Chưa có trứng', 1103, 420, 30, '#c3b190', 360); chu('Hạ thú để nhặt trứng', 1103, 470, 24, '#c3b190', 360); }

    if (ketQua) {                                             // thú mới nở
      hop({ x: 90, y: 135, w: 755, h: 625 }, 'rgba(20,12,8,0.95)');
      chu('Trứng đã nở!', 467, 195, 44, '#ffe9a8', 600);
      const c = ketQua.con;
      if (c && c.im.complete && c.im.naturalWidth) { const s = Math.min(420 / c.w, 300 / c.h); ctx.drawImage(c.im, c.x, c.y, c.w, c.h, X + (467 - c.w * s / 2) * K, Y + (385 - c.h * s / 2) * K, c.w * s * K, c.h * s * K); }
      else ve1(ketQua.anh, 467, 390, 320);
      chu(ketQua.ten, 467, 575, 38, '#ffffff', 700);
      chu('Phẩm ' + ketQua.pham, 467, 640, 60, mauPham(ketQua.pham), 600);
      chu('Cấp ' + ketQua.lv + (ketQua.tl ? '  ·  Thủ Lĩnh' : ketQua.ta ? '  ·  Tinh Anh' : ketQua.boss ? '  ·  Boss' : ''), 467, 695, 30, '#c3b190', 700);
      chu('Chạm để đóng', 467, 738, 22, '#8d7d65', 600);
    }
    // ---- hướng dẫn từng bước (nhiệm vụ Người nuôi thú cưng): vòng sáng nhấp nháy chỉ đúng trứng / nút + dòng chữ phía trên
    const hd = window.NHIEMVU && NHIEMVU.goiYAp && NHIEMVU.goiYAp();
    if (hd && !ketQua) {
      let r = null, buoc = '';
      const s = o[cur], khac = o.findIndex((q, j) => j !== cur && q && q.tr.id === hd.id);
      if (s && s.tr.id === hd.id) {
        if (Date.now() >= s.xong) { r = NUT(); buoc = 'Bước 3/3: bấm Nở'; }
        else buoc = 'Bước 2/3: chờ ' + Math.ceil((s.xong - Date.now()) / 1000) + ' giây rồi bấm Nở';
      } else if (s) buoc = 'Ổ này đang có trứng khác, hãy chọn ổ trống';
      else if (khac >= 0) buoc = 'Trứng đang ấp ở Ổ ' + (khac + 1) + ': ra mở ổ đó';
      else {
        const i = ds.findIndex(m => m.tr.id === hd.id && !m.tr.ta);
        if (i < 0) buoc = 'Chưa có Trứng Slime: hạ đủ 5 Slime để nhận';
        else { r = { x: DS.x, y: DS.y + i * HANG - cuon, w: DS.w, h: HANG - 8 }; buoc = 'Bước 1/3: chạm Trứng Slime để đặt vào ổ'; }
      }
      const bn = P({ x: 290, y: 108, w: 800, h: 60 });
      ctx.fillStyle = 'rgba(20,10,4,0.78)'; ctx.fillRect(bn.x, bn.y, bn.w, bn.h);
      chu(buoc, 690, 138, 28, '#ffe27a', 780);
      if (r) {
        const a = P(r), xung = 0.5 + 0.5 * Math.sin(Date.now() / 1000 * 5);
        ctx.save(); ctx.lineWidth = (3 + 2 * xung) * K + 1; ctx.strokeStyle = 'rgba(255,214,74,' + (0.65 + 0.35 * xung) + ')'; ctx.shadowColor = '#ffd24a'; ctx.shadowBlur = 14 * K;
        ctx.strokeRect(a.x - 3 * K, a.y - 3 * K, a.w + 6 * K, a.h + 6 * K); ctx.restore();
      }
    }
    if (baoT > 0) chu(bao, 687, 790, 30, '#ff8a6a', 700);
    ctx.restore();
  }
  window.PET = { ds: pet, mang: null, PHAM, mauPham, thuThu };
  // Trứng nằm trong ổ NGOÀI MAP. Chỉ đọc ổ của máy này (o) nên chỉ người ấp thấy; sau này làm online KHÔNG đồng bộ phần vẽ này. (cx, day) = đáy giữa ổ, rong = bề rộng ổ.
  function veNgoai(ctx, i, cx, day, rong) {
    const s = o[i]; if (!s || !anh.o) return;
    const img = hinh(s.tr); if (!img || !img.complete || !img.naturalWidth) return;
    const k = rong / 210, c = 250 * k, lac = Date.now() >= s.xong ? Math.sin(performance.now() / 1000 * 14) * 4 * k : 0;
    const x0 = cx + lac - c / 2, y0 = day - 123 * k - c / 2, px = u => x0 + u * c, py = v => y0 + v * c;
    ctx.save(); ctx.beginPath(); ctx.moveTo(px(0), py(0)); ctx.lineTo(px(1), py(0)); ctx.lineTo(px(1), py(0.6)); ctx.lineTo(px(0.775), py(0.6));
    ctx.ellipse(px(0.5), py(0.6), 0.275 * c, 0.19 * c, 0, 0, Math.PI);
    ctx.lineTo(px(0), py(0.6)); ctx.closePath(); ctx.clip(); ctx.drawImage(img, x0, y0, c, c); ctx.restore();
    const h = rong * anh.o.height / anh.o.width, ox = cx - rong / 2, oy = day - h, qx = u => ox + u * rong, qy = v => oy + v * h;   // vẽ lại mép trước ổ đè lên trứng
    ctx.save(); ctx.beginPath(); ctx.moveTo(qx(0), qy(0.45));
    ctx.lineTo(qx(0.22), qy(0.45)); ctx.ellipse(qx(0.5), qy(0.45), 0.28 * rong, 0.2 * h, 0, Math.PI, 0, true);
    ctx.lineTo(qx(1), qy(0.45)); ctx.lineTo(qx(1), qy(1)); ctx.lineTo(qx(0), qy(1)); ctx.closePath(); ctx.clip();
    ctx.drawImage(anh.o, ox, oy, rong, h); ctx.restore();
  }
  window.APTRUNG = { veNgoai, mo, dong, down, move, up, wheel, ve, dangMo: () => dangMo, o, datTrung, no, thongTin };
})();
