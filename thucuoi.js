// ===== GACHA THÚ CƯỠI (17/12/2026, người dùng chốt): mở ở NPC Chủ trại thú cưỡi. 3 vòng quay riêng, trúng con đã có thì hoàn 1/3 giá vòng đó.
// Trái: thú đã có + 3 nút quay (bấm 2 lần). Phải: con đang xem + nút Chọn cưỡi. Chưa lưu game. Thú sự kiện không nằm trong vòng quay.
(function () {
  const FW = 1375, FH = 837, anh = {};
  const nap = (k, f) => { const im = new Image(); im.onload = () => { anh[k] = im; }; im.src = 'assets/ui/' + f + '.png'; };
  nap('khung', 'trang-bi-khung'); nap('be', 'trang-bi-be'); nap('o', 'trang-bi-o-thuong'); nap('chon', 'trang-bi-o-chon'); nap('nut', 'balo-nut'); nap('chan', 'menu-thu-cuoi');
  const BAC = { thuong: ['Thường', '#efe6cf'], vip: ['VIP', '#7fbdf0'], sieuvip: ['Siêu VIP', '#ff7ad9'], event: ['Sự kiện', '#9fe07a'] };
  const bacCua = id => id.slice(id.lastIndexOf('-') + 1);
  const VONG = [{ bac: 'thuong', gia: 30, len: 'vip', tl: 0.03 }, { bac: 'vip', gia: 150, len: 'sieuvip', tl: 0.02 }, { bac: 'sieuvip', gia: 500, tl: 0 }];
  const co = ['ngua-thuong'];                                 // thú đã có (Ngựa thường là thú ban đầu)
  const ds = () => window.THUCUOI_DS, thu = id => ds().find(m => m.id === id);
  const DONG = { x: 1255, y: 40, w: 110, h: 110 };
  const DS = { x: 100, y: 145, w: 728, h: 444 }, COT = 5, O = 136, BUOC = 148;
  const NUT_QUAY = [0, 1, 2].map(i => ({ x: 100 + i * 248, y: 668, w: 232, h: 92 })), NUT_DUNG = { x: 908, y: 668, w: 390, h: 88 };
  let dangMo = false, K = 1, X = 0, Y = 0, hp0 = 0, cuon = 0, tay = null, chon = null, ketQua = null, chac = -1, chacT = 0, bao = '', baoT = 0;

  const hinhThu = {};                                         // ảnh đứng của từng con, chỉ nạp khi cần hiện
  function anhThu(id) {
    if (hinhThu[id]) return hinhThu[id];
    const a = hinhThu[id] = { im: new Image(), f: null }; a.im.src = 'assets/thu-cuoi/' + id + '.webp';
    fetch('assets/thu-cuoi/' + id + '.json').then(r => r.json()).then(j => { a.f = j.rows.dung[0]; }).catch(() => { delete hinhThu[id]; });
    return a;
  }
  function quay(v) {
    if (!TIEN.tru('amber', v.gia)) return null;
    const bac = v.len && Math.random() < v.tl ? v.len : v.bac, nhom = ds().filter(m => bacCua(m.id) === bac);
    const id = nhom[Math.floor(Math.random() * nhom.length)].id, trung = co.includes(id), hoan = trung ? Math.floor(v.gia / 3) : 0;
    if (trung) TIEN.them('amber', hoan); else co.push(id);
    chon = id; return { id, trung, hoan };
  }
  const trong = (p, r, le = 0) => { const x = X + r.x * K, y = Y + r.y * K; return p.x >= x - le && p.x <= x + r.w * K + le && p.y >= y - le && p.y <= y + r.h * K + le; };
  const cuonMax = () => Math.max(0, Math.ceil(co.length / COT) * BUOC - DS.h);
  const datCuon = c => { cuon = Math.max(0, Math.min(cuonMax(), c)); };
  function mo() { dangMo = true; cuon = 0; tay = null; ketQua = null; chac = -1; bao = ''; chon = window.GAME.pl.thuCuoi || co[0]; hp0 = window.GAME.pl.hp + (window.GAME.pl.doiMat || 0); }
  function dong() { dangMo = false; tay = null; }
  function down(p, id) {
    if (!dangMo) return false;
    if (trong(p, DONG, 4)) { dong(); return true; }
    if (ketQua) { if (performance.now() - ketQua.luc > 600) ketQua = null; return true; }   // chờ chút để khỏi tắt nhầm
    const i = NUT_QUAY.findIndex(r => trong(p, r));
    if (i >= 0) {
      const v = VONG[i];
      if (TIEN.vi.amber < v.gia) { bao = 'Không đủ Amber'; baoT = performance.now() + 2000; chac = -1; }
      else if (chac !== i || performance.now() > chacT) { chac = i; chacT = performance.now() + 3000; }   // bấm 2 lần mới quay
      else { chac = -1; const kq = quay(v); if (kq) ketQua = Object.assign(kq, { luc: performance.now() }); }
    } else if (trong(p, NUT_DUNG)) window.doiThuCuoi(chon);
    else if (trong(p, DS)) tay = { id, x: p.x, y: p.y, goc: cuon, keo: false };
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
    if (!huy && !tay.keo) {
      const c = Math.floor(((tay.x - X) / K - DS.x) / BUOC), h = Math.floor(((tay.y - Y) / K - DS.y + cuon) / BUOC);
      if (c >= 0 && c < COT && co[h * COT + c]) chon = co[h * COT + c];
    }
    tay = null;
  }
  function wheel(d) { if (!dangMo) return false; datCuon(cuon + d / K); return true; }

  function ve(ctx, W, H) {
    if (!dangMo) return;
    const pl = window.GAME.pl;
    if (pl.hp + (pl.doiMat || 0) < hp0 - 0.01 || pl.hp <= 0) { dong(); return; }
    hp0 = pl.hp + (pl.doiMat || 0);
    const im = anh.khung, fw = im ? im.width : FW, fh = im ? im.height : FH;
    K = Math.min((W - 12) / fw, (H - 12) / fh); X = (W - fw * K) / 2; Y = (H - fh * K) / 2;
    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(0, 0, W, H);
    if (im) ctx.drawImage(im, X, Y, fw * K, fh * K); else { ctx.fillStyle = '#2a1c14'; ctx.fillRect(X, Y, fw * K, fh * K); }
    ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    const chu = (t, x, y, coChu, mau = '#f3ead2', rong = 330, canh = 'center') => {
      ctx.textAlign = canh; ctx.font = 'bold ' + Math.max(8, Math.round(coChu * K)) + 'px sans-serif'; ctx.lineWidth = 3; ctx.strokeStyle = '#140a06';
      ctx.strokeText(t, X + x * K, Y + y * K, rong * K); ctx.fillStyle = mau; ctx.fillText(t, X + x * K, Y + y * K, rong * K);
    };
    const hinh = (img, x, y, w, h) => { if (img) ctx.drawImage(img, X + x * K, Y + y * K, w * K, h * K); };
    const veThu = (id, cx, day, rong, cao) => {
      const a = anhThu(id), f = a.f; if (!f || !a.im.complete || !a.im.naturalWidth) return;
      const s = Math.min(rong / f[2], cao / f[3]);
      ctx.drawImage(a.im, f[0], f[1], f[2], f[3], X + (cx - f[2] * s / 2) * K, Y + (day - f[3] * s) * K, f[2] * s * K, f[3] * s * K);
    };
    chu('Trại Thú Cưỡi', 687, 75, 44, '#ffe9a8', 360);
    ctx.save(); ctx.beginPath(); ctx.rect(X + DS.x * K, Y + DS.y * K, DS.w * K, DS.h * K); ctx.clip();
    co.forEach((id, i) => {
      const x = DS.x + (i % COT) * BUOC, y = DS.y + Math.floor(i / COT) * BUOC - cuon;
      if (y > DS.y + DS.h || y + O < DS.y) return;
      hinh(id === chon ? anh.chon : anh.o, x, y, O, O);
      veThu(id, x + O / 2, y + O - 12, O - 16, O - 30);
      chu(BAC[bacCua(id)][0], x + O / 2, y + O - 20, 24, BAC[bacCua(id)][1], O - 16);
      if (id === pl.thuCuoi) hinh(anh.chan, x + O - 52, y + 6, 46, 46);
    });
    ctx.restore();
    const conBao = performance.now() < baoT;
    chu(conBao ? bao : 'Amber đang có: ' + TIEN.vi.amber, 464, 628, 30, conBao ? '#ff8a6a' : '#ffc24a', 700);
    NUT_QUAY.forEach((r, i) => {
      const v = VONG[i], cho = chac === i && performance.now() < chacT, du = TIEN.vi.amber >= v.gia;
      hinh(anh.nut, r.x, r.y, r.w, r.h);
      chu(cho ? 'Chắc chứ?' : 'Quay ' + BAC[v.bac][0], r.x + r.w / 2, r.y + 34, 27, cho ? '#ff8a6a' : du ? BAC[v.bac][1] : '#8d7d65', r.w * 0.72);
      chu(v.gia + ' Amber', r.x + r.w / 2, r.y + 65, 23, du ? '#ffc24a' : '#8d7d65', r.w * 0.72);
    });
    if (anh.be) { const w = 360; hinh(anh.be, 923, 330, w, w * anh.be.height / anh.be.width); }
    const m = thu(chon);
    if (m) {
      veThu(chon, 1103, 415, 340, 260);
      chu(m.ten, 1103, 500, 30, '#ffffff', 370);
      chu(BAC[bacCua(chon)][0], 1103, 548, 38, BAC[bacCua(chon)][1], 360);
      chu('Tốc chạy +' + Math.round(m.toc * 100) + '%', 1103, 598, 32, '#9fe07a', 360);
      hinh(anh.nut, NUT_DUNG.x, NUT_DUNG.y, NUT_DUNG.w, NUT_DUNG.h);
      chu(chon === pl.thuCuoi ? 'Đang dùng' : 'Chọn cưỡi', 1103, NUT_DUNG.y + 45, 32, chon === pl.thuCuoi ? '#9fe07a' : '#ffe9a8', 280);
    }
    if (ketQua) {
      const k = thu(ketQua.id), b = BAC[bacCua(ketQua.id)];
      ctx.fillStyle = 'rgba(20,12,8,0.96)'; ctx.fillRect(X + 90 * K, Y + 135 * K, 755 * K, 625 * K);
      chu(ketQua.trung ? 'Bạn đã có con này' : 'Thú cưỡi mới!', 467, 190, 44, '#ffe9a8', 600);
      veThu(ketQua.id, 467, 540, 460, 300);
      chu(k.ten, 467, 578, 36, '#ffffff', 700);
      chu(b[0] + '  ·  Tốc chạy +' + Math.round(k.toc * 100) + '%', 467, 630, 34, b[1], 700);
      if (ketQua.trung) chu('Hoàn lại ' + ketQua.hoan + ' Amber', 467, 682, 32, '#ffc24a', 600);
      chu('Chạm để đóng', 467, 732, 22, '#8d7d65', 600);
    }
    ctx.restore();
  }
  window.THUCUOI = { mo, dong, down, move, up, wheel, ve, dangMo: () => dangMo, co, quay, VONG };
})();
