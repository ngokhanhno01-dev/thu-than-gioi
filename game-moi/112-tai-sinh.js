/* ===== 112-tai-sinh.js (TTGTAISINH): 3 NGUYÊN LIỆU TÁI SINH + MÀN TÁI SINH (29/11/2026) =====
   Icon (81-nut-moi.js), khung, 3 item, đường rơi và tái sinh thật (luật: THIET_KE_TAI_SINH.md).
   RƠI: giết boss THÚ HOANG (source 'demo', boss, không phải boss Thần) đúng vùng, CFG.tiLe %, nhân may mắn như các đồ rơi khác (tối đa x3). Bắt thú không rơi.
   Khung: game-moi/khung-tai-sinh.webp (1672x941, nền trong suốt; nút X và nút Tái Sinh vẽ sẵn, code chỉ đặt vùng bấm trong suốt). 3 ô dấu +, khung giữa, lưới balo cuộn: xem phần MÀN TÁI SINH. Nút Tái Sinh: kiểm tra điều kiện -> bảng xác nhận -> thucHien() -> HIỆU ỨNG (113-hieu-ung-tai-sinh.js, tự nạp ở cuối file này) -> kết quả.
   Bảng giữa (29/11/2026): table-layout cố định 3 cột (tên | Trước | Sau), hiện đủ 5 chỉ số trước và sau tái sinh, không bị cắt chữ.
   Hiệu ứng (29/11/2026): kết quả tính trước bằng thucHien rồi mới trình chiếu; có hiệu ứng thì chữ kết quả nằm trong hiệu ứng, không hiện thêm bảng; không nạp được 113 thì quay về bảng kết quả cũ.
   API: TTGTAISINH.roiDo(enemy, mm[, rng]) -> [{id,q}] đã cộng Balo | .open() | .close() | .isOpen() | .CFG */
(function (root) {
  'use strict';
  var CFG = {
    tiLe: 10,   /* % rơi gốc */
    toiDa: 5,
    /* THẤT BẠI (chốt 29/11/2026): GIỮ THÚ, chỉ mất nguyên liệu + Tinh Thạch. YÊU CẦU cho lần tái sinh thứ 1..5: nl = số lượng MỖI loại trong 3 nguyên liệu; tt = Tinh Thạch; tl = % thành công (bảng nhẹ, chốt 29/11/2026) */
    can: [
      { nl: 2, tt: 5000, tl: 80 }, { nl: 3, tt: 10000, tl: 65 }, { nl: 4, tt: 20000, tl: 50 },
      { nl: 6, tt: 30000, tl: 35 }, { nl: 8, tt: 50000, tl: 20 }
    ],
    roi: [      /* {vung: z trong code, id vật phẩm} */
      { vung: 8, id: 'ts-hat-giong' },     /* Thanh Lâm */
      { vung: 6, id: 'ts-suoi-bat-tu' },   /* Thủy Nguyệt Cảnh */
      { vung: 7, id: 'ts-niet-ban' }       /* Xích Hỏa Địa */
    ]
  };
  var ITEM = {
    'ts-hat-giong': { ten: 'Hạt Giống Sinh Mệnh', mo: 'Nguyên liệu Tái Sinh. Rơi khi hạ boss thú hoang ở Thanh Lâm.' },
    'ts-suoi-bat-tu': { ten: 'Suối Bất Tử', mo: 'Nguyên liệu Tái Sinh. Rơi khi hạ boss thú hoang ở Thủy Nguyệt Cảnh.' },
    'ts-niet-ban': { ten: 'Niết Bàn Chi Hỏa', mo: 'Nguyên liệu Tái Sinh. Rơi khi hạ boss thú hoang ở Xích Hỏa Địa.' }
  };
  if (root.TTGBALO && root.TTGBALO.reg) {
    var o = {};
    Object.keys(ITEM).forEach(function (id) { o[id] = { loai: 'nl', ten: ITEM[id].ten, img: 'game-moi/icon-ts/' + id + '.png', mo: ITEM[id].mo }; });
    root.TTGBALO.reg(o);
  }

  function roiDo(enemy, mm, rng) {
    var out = [];
    if (!enemy || enemy.source !== 'demo' || !enemy.boss || enemy.than || !root.TTGBALO) return out;
    var p = Math.min(100, CFG.tiLe * Math.min(3, 1 + Math.max(0, +mm || 0) / 100));
    CFG.roi.forEach(function (d) {
      if (d.vung === enemy.vung && (rng || Math.random)() * 100 < p) { root.TTGBALO.add(d.id, 1); out.push({ id: d.id, q: 1 }); }
    });
    return out;
  }

  /* ----- DỮ LIỆU HIỂN THỊ ----- */
  var CHI_SO = [['hp', 'Máu'], ['tc', 'Tấn công'], ['pt', 'Phòng thủ'], ['td', 'Tốc độ'], ['mm', 'May mắn']];
  /* xemTruoc(thú): {nay, sau, lan, can}. nay = chỉ số hiện tại (đúng V/cấp đang có); sau = V1 cấp 1 SAU khi tái sinh (taiSinh + 1, TTGCS.tinh tự nhân dồn). Chưa tính trang bị */
  function xemTruoc(t) {
    var G = root.TTGCS, lan = Math.max(0, t.taiSinh | 0);
    function tinh(o) { return G.tinh(Object.assign({}, t, o)); }
    var nay = tinh({}), sau = tinh({ lv: 1, tien: 1, taiSinh: lan + 1 });
    return { nay: nay, sau: sau, lan: lan, can: lan < CFG.toiDa ? CFG.can[lan] : null };
  }
  /* thieu(thú): danh sách điều kiện còn thiếu ([] = đủ) */
  function thieu(t) {
    var lan = Math.max(0, t.taiSinh | 0), c = CFG.can[lan], r = [];
    if (lan >= CFG.toiDa || !c) return ['Đã tái sinh tối đa'];
    if ((t.tien | 0) < 3) r.push('thú phải đạt V3');
    if (t.chiso && Object.keys(t.chiso).some(function (k) { return t.chiso[k] > 0; })) r.push('thú mẫu không tái sinh được');
    CFG.roi.forEach(function (d) { var h = root.TTGBALO.count(d.id); if (h < c.nl) r.push(ITEM[d.id].ten + ' ' + h + '/' + c.nl); });
    var tt = root.TTGTIEN ? root.TTGTIEN.get('tt') : 0;
    if (tt < c.tt) r.push('Tinh Thạch');
    return r;
  }

  /* thucHien(uid[, rng]): tái sinh thật cho thú ĐANG RA TRẬN (phải đúng uid đã xác nhận). Trừ nguyên liệu + Tinh Thạch dù thành hay bại.
     Trả {ok:true,lan} | {that:true,tl} (giữ nguyên thú) | {err} (không trừ gì) */
  function thucHien(uid, rng) {
    var t = root.TTGTHU && root.TTGTHU.getRaTran ? root.TTGTHU.getRaTran() : null;
    if (!t || t.uid !== uid) return { err: 'Thú ra trận đã thay đổi' };
    if (!root.TTGTIEN || !root.TTGTHU.taiSinh) return { err: 'Game chưa tải xong, hãy mở lại' };
    var r = thieu(t);
    if (r.length) return { err: 'Chưa đủ: ' + r.join(', ') };
    var c = CFG.can[Math.max(0, t.taiSinh | 0)];
    var thanh = (rng || Math.random)() * 100 < c.tl, lan = null;
    if (thanh) { lan = root.TTGTHU.taiSinh(uid); if (lan == null) return { err: 'Không tìm thấy thú' }; }
    CFG.roi.forEach(function (d) { root.TTGBALO.add(d.id, -c.nl); });
    root.TTGTIEN.add('tt', -c.tt);
    return thanh ? { ok: true, lan: lan } : { that: true, tl: c.tl };
  }

  /* ----- MÀN TÁI SINH ----- */
  var D = root.document, ov = null, IW = 1672, IH = 941, EL = {}, hen = 0;
  function dat(el, x, y, w, h) { el.style.left = x / IW * 100 + '%'; el.style.top = y / IH * 100 + '%'; el.style.width = w / IW * 100 + '%'; el.style.height = h / IH * 100 + '%'; }
  function coChu() { EL.fr.style.fontSize = (EL.fr.clientWidth / IW * 27) + 'px'; }   /* chữ tự co theo khung: 1em = 27 px ảnh */
  function bao(s) { if (root.TTGTBAO && root.TTGTBAO.toast) root.TTGTBAO.toast(s, 2600); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function so(n) { return root.TTGTIEN && root.TTGTIEN.fmt ? root.TTGTIEN.fmt(n) : String(n); }
  function thuRaTran() { return root.TTGTHU && root.TTGTHU.getRaTran ? root.TTGTHU.getRaTran() : null; }
  function bamTaiSinh(e) {
    e.stopPropagation();
    var t = thuRaTran(); if (!t) { bao('Chưa có thú ra trận'); return; }
    var r = thieu(t);
    if (r.length) { bao('Chưa đủ: ' + r.join(', ')); return; }
    var c = CFG.can[Math.max(0, t.taiSinh | 0)];
    hoi('<b>Xác nhận Tái Sinh?</b><p>Thành công <b>' + c.tl + '%</b>: thú về <b>V1, cấp 1</b> với chỉ số gốc mới.</p>' +
      '<p>Thất bại: giữ nguyên thú.</p><p>Dù thành hay bại đều mất <b>' + c.nl + '</b> mỗi loại nguyên liệu và <b>' + so(c.tt) + '</b> Tinh Thạch.</p>',
      [['Huỷ'], ['Tái Sinh', function () {
        /* lấy ảnh/tên TRƯỚC khi tái sinh (sau đó thú đã về V1) */
        var H = root.TTGTHU, tenT = H.ten ? H.ten(t) : (t.ten || t.id), tu = Math.min(3, Math.max(1, t.tien | 0 || 1));
        if (typeof tenT !== 'string') tenT = t.ten || t.id || '';
        var anhTruoc = H.anh ? H.anh(t) : '', anhSau = H.anh ? H.anh(Object.assign({}, t, { tien: 1 })) : '';
        var lanThu = Math.min(CFG.toiDa, Math.max(0, t.taiSinh | 0) + 1);
        var k = thucHien(t.uid);
        veLai();
        if (k.err) { hoi('<p>' + esc(k.err) + '</p>', [['Đóng']]); return; }
        var ketQua = function () {
          if (k.ok) hoi('<b style="color:#7dffa8">Tái sinh thành công!</b><p>Lần ' + k.lan + '/' + CFG.toiDa + '. Thú đã về V1, cấp 1.</p>', [['Đóng']]);
          else hoi('<b style="color:#ff8a8a">Tái sinh thất bại</b><p>Thú vẫn giữ nguyên. Nguyên liệu và Tinh Thạch đã mất.</p>', [['Đóng']]);
        };
        if (root.TTGTSFX && root.TTGTSFX.play) root.TTGTSFX.play({ thu: t, mau: lanThu, egg: (root.TTGTSFX.eggUrl ? root.TTGTSFX.eggUrl(t) : ''), before: anhTruoc, after: anhSau, ok: !!k.ok, ten: tenT, from: tu, lan: k.lan || 0, toiDa: CFG.toiDa }, veLai);
        else ketQua();
      }]]);
  }
  /* bảng hỏi / báo kết quả phủ lên khung. nut = [[chữ, hàm?]]. Bấm nút nào cũng đóng bảng trước (chống bấm 2 lần) */
  function dongHoi() { if (EL.hoi && EL.hoi.parentNode) EL.hoi.parentNode.removeChild(EL.hoi); EL.hoi = null; }
  function hoi(html, nut) {
    dongHoi();
    var n = D.createElement('div'); n.className = 'ts-hoi';
    var h = D.createElement('div'); h.innerHTML = html; n.appendChild(h);
    var hang = D.createElement('div'); hang.className = 'ts-hang'; h.appendChild(hang);
    nut.forEach(function (x) {
      var b = D.createElement('button'); b.type = 'button'; b.textContent = x[0];
      b.addEventListener('click', function (e) { e.stopPropagation(); if (EL.hoi !== n) return; dongHoi(); if (x[1]) x[1](); });
      hang.appendChild(b);
    });
    EL.hoi = n; EL.fr.appendChild(n);
  }
  /* thú trên bệ: cắt sát viền rồi phóng vừa ô, chân chạm đáy. Ảnh chưa nạp xong thì thử lại */
  function vePet(t, lan) {
    var g = EL.pet.getContext('2d'); g.clearRect(0, 0, 192, 192);
    if (root.TTGBT && !t) root.TTGBT.phu(EL.pet, null);
    if (!t || !root.THU_MOI) return;
    var c = D.createElement('canvas'); c.width = c.height = 192; var k = c.getContext('2d');
    root.THU_MOI.setFrame(192);
    if (root.TTGBT) root.TTGBT.phu(EL.pet, t);
    if (!root.THU_MOI.draw(k, t.id, t.tien || 1, 96, 192, 192, false, root.TTGBT ? root.TTGBT.chiMau(t) : null)) { if ((lan | 0) < 40) hen = setTimeout(function () { vePet(t, (lan | 0) + 1); }, 200); return; }
    var d = k.getImageData(0, 0, 192, 192).data, x0 = 192, y0 = 192, x1 = -1, y1 = -1, x, y;
    for (y = 0; y < 192; y++) for (x = 0; x < 192; x++) if (d[(y * 192 + x) * 4 + 3] > 24) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    if (x1 < 0) return;
    var w = x1 - x0 + 1, h = y1 - y0 + 1, s = Math.min(184 / w, 184 / h);
    g.imageSmoothingEnabled = true; g.drawImage(c, x0, y0, w, h, 96 - w * s / 2, 190 - h * s, w * s, h * s);
  }
  /* BẢNG GIỮA: 3 cột cố định (tên | Trước | Sau), đủ 5 chỉ số trước và sau tái sinh */
  function veThongTin(t) {
    if (!t) { EL.tt.innerHTML = '<div></div><div>Chưa có thú ra trận.<br>Hãy đưa 1 thú ra trận ở <b>Linh Thú</b>.</div><div></div>'; return; }
    var v = xemTruoc(t), ten = root.TTGTHU.ten ? root.TTGTHU.ten(t) : (t.ten || t.id), c = v.can;
    if (typeof ten !== 'string') ten = t.ten || t.id;
    var h = '<div><b>' + esc(ten) + '</b><br>Rank ' + esc(t.bac || '') + ' · Tái sinh ' + v.lan + '/' + CFG.toiDa + '</div>';
    h += '<table><colgroup><col style="width:31%"><col style="width:34.5%"><col style="width:34.5%"></colgroup>' +
      '<tr class="dau"><td></td><td>Trước<br>V' + (t.tien || 1) + ' cấp ' + (t.lv || 1) + '</td><td class="moi">' + (c ? 'Sau<br>V1 cấp 1' : '') + '</td></tr>';
    CHI_SO.forEach(function (s) { h += '<tr><td>' + s[1] + '</td><td>' + so(v.nay[s[0]]) + '</td><td class="moi">' + (c ? so(v.sau[s[0]]) : '-') + '</td></tr>'; });
    h += '</table><div style="font-size:.78em;color:#9fb2e8">Chưa tính trang bị.</div>';
    if (c) {
      var tt = root.TTGTIEN ? root.TTGTIEN.get('tt') : 0;
      h += '<div>Tinh Thạch<br><b style="color:' + (tt >= c.tt ? '#7dffa8' : '#ff8a8a') + '">' + so(tt) + ' / ' + so(c.tt) + '</b></div>' +
        '<div>Thành công: <b>' + c.tl + '%</b><br><span style="color:#ff8a8a;font-size:.85em">Thất bại: mất nguyên liệu + Tinh Thạch, giữ thú</span></div>';
    } else h += '<div><b>Đã tái sinh tối đa</b></div>';
    EL.tt.innerHTML = h;
  }
  function veNguyenLieu(t) {
    var c = CFG.can[t ? Math.max(0, t.taiSinh | 0) : 0];
    CFG.roi.forEach(function (d, i) {
      var b = EL.o[i], h = root.TTGBALO.count(d.id);
      if (!c) { b.innerHTML = ''; return; }
      b.className = 'ts-o' + (h < c.nl ? ' thieu' : '');
      b.innerHTML = '<img src="game-moi/icon-ts/' + d.id + '.png" alt=""><span>' + h + '/' + c.nl + '</span>';
    });
  }
  /* lưới balo cuộn dọc: mọi món trong lưới Túi Trữ Vật; tối thiểu 20 ô, thêm theo hàng 4 */
  function veBalo() {
    var ds = root.TTGBALO.list ? root.TTGBALO.list() : [], n = Math.max(20, Math.ceil(ds.length / 4) * 4), i;
    EL.luoi.innerHTML = '';
    for (i = 0; i < n; i++) (function (m) {
      var b = D.createElement('button'); b.type = 'button';
      if (m) {
        b.setAttribute('aria-label', m.ten);
        b.innerHTML = (m.img ? '<img src="' + esc(m.img) + '" alt="" draggable="false">' : '<b>' + esc(m.ic || '?') + '</b>') + '<span>' + so(m.n) + '</span>';
        b.addEventListener('click', function (e) { e.stopPropagation(); bao(m.ten + ' x' + m.n); });
      }
      EL.luoi.appendChild(b);
    })(ds[i]);
  }
  function veLai() { clearTimeout(hen); var t = thuRaTran(); vePet(t); veThongTin(t); veNguyenLieu(t); veBalo(); }
  function vung(cls, x, y, w, h, nhan) {   /* vùng bấm trong suốt, tọa độ theo pixel ảnh khung */
    var b = D.createElement('button'); b.type = 'button'; b.className = cls; b.setAttribute('aria-label', nhan);
    b.style.cssText = 'left:' + x / IW * 100 + '%;top:' + y / IH * 100 + '%;width:' + w / IW * 100 + '%;height:' + h / IH * 100 + '%';
    return b;
  }
  function build() {
    var s = D.createElement('style');
    s.textContent = '#ts-ov{position:fixed;inset:0;z-index:60;display:none;align-items:center;justify-content:center;background:rgba(2,4,18,.78);-webkit-tap-highlight-color:transparent;touch-action:none;user-select:none;-webkit-user-select:none}' +
      '#ts-ov .ts-fr{position:relative;width:min(98vw,calc(98vh*' + IW + '/' + IH + '));aspect-ratio:' + IW + '/' + IH + ';background:url(game-moi/khung-tai-sinh.webp) 0 0/100% 100% no-repeat}' +
      '#ts-ov button{position:absolute;padding:0;margin:0;border:0;background:transparent;cursor:pointer}' +
      '#ts-ov .ts-pet{position:absolute;pointer-events:none;animation:ts-bay 2.4s ease-in-out infinite}@keyframes ts-bay{50%{transform:translateY(-3%)}}' +
      '#ts-ov button.ts-o{background:radial-gradient(circle,#241a0e 48%,rgba(36,26,14,0) 70%)}' +
      '#ts-ov .ts-o img{position:absolute;left:13%;top:10%;width:74%;height:68%;object-fit:contain}' +
      '#ts-ov .ts-o span{position:absolute;left:0;right:0;bottom:7%;text-align:center;font:bold 1em/1 sans-serif;color:#7dffa8;text-shadow:0 0 3px #000,0 0 3px #000}' +
      '#ts-ov .ts-o.thieu img{filter:grayscale(.8) brightness(.65)}#ts-ov .ts-o.thieu span{color:#ff8a8a}' +
      '#ts-ov .ts-tt{position:absolute;overflow:hidden;box-sizing:border-box;padding:.3em .35em;color:#e8ecff;font:1em/1.35 "Noto Serif",Georgia,serif;text-align:center;display:flex;flex-direction:column;justify-content:space-between}' +
      '#ts-ov .ts-tt b{color:#ffe9a8}' +
      '#ts-ov .ts-tt table{width:100%;table-layout:fixed;border-collapse:collapse;font-size:.8em}' +
      '#ts-ov .ts-tt td{padding:.14em 0;text-align:right;white-space:nowrap;overflow:hidden}' +
      '#ts-ov .ts-tt td:first-child{text-align:left;color:#9fb2e8}' +
      '#ts-ov .ts-tt .moi{color:#7dffa8;font-weight:bold}' +
      '#ts-ov .ts-tt .dau td{text-align:center;font-size:.92em;line-height:1.25;padding-bottom:.3em;border-bottom:1px solid rgba(159,178,232,.35);color:#cfd8ff;font-weight:normal}#ts-ov .ts-tt .dau td.moi{color:#7dffa8;font-weight:bold}' +
      '#ts-ov .ts-bl{position:absolute;background:#1b2d4b;overflow-y:auto;overflow-x:hidden;touch-action:pan-y;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;scrollbar-width:none}#ts-ov .ts-bl::-webkit-scrollbar{display:none}' +
      '#ts-ov .ts-hoi{position:absolute;inset:0;z-index:5;display:flex;align-items:center;justify-content:center;background:rgba(2,4,18,.6);color:#e8ecff;font-family:"Noto Serif",Georgia,serif;text-align:center}' +
      '#ts-ov .ts-hoi>div{width:52%;padding:.9em 1em;background:#0e1e68;border:2px solid #ffd76a;border-radius:.7em;font-size:1.2em;line-height:1.35}#ts-ov .ts-hoi b{color:#ffe9a8}#ts-ov .ts-hoi p{margin:.45em 0}' +
      '#ts-ov .ts-hang{display:flex;justify-content:center;gap:1em;margin-top:.7em}#ts-ov .ts-hoi button{position:static;min-width:6.5em;padding:.5em 1em;border:1px solid #ffd76a;border-radius:.5em;background:#8a2a18;color:#fff;font:bold 1em "Noto Serif",Georgia,serif}#ts-ov .ts-hoi button:first-child{background:#23306e}' +
      '#ts-ov .ts-luoi{display:grid;grid-template-columns:repeat(4,1fr);gap:.36em .32em}' +
      '#ts-ov .ts-bl button{position:relative;touch-action:pan-y;aspect-ratio:109/111;background:url(game-moi/icon-ts/ts-o.png) 0 0/100% 100% no-repeat}' +
      '#ts-ov .ts-bl img{position:absolute;left:14%;top:14%;width:72%;height:72%;object-fit:contain;pointer-events:none}' +
      '#ts-ov .ts-bl b{position:absolute;left:0;right:0;top:28%;text-align:center;font-size:1.4em;color:#fff;pointer-events:none}' +
      '#ts-ov .ts-bl span{position:absolute;right:9%;bottom:7%;font:bold .85em/1 sans-serif;color:#fff;text-shadow:0 0 3px #000,0 0 3px #000;pointer-events:none}';
    D.head.appendChild(s);
    ov = D.createElement('div'); ov.id = 'ts-ov';
    var fr = D.createElement('div'); fr.className = 'ts-fr'; ov.appendChild(fr);
    var x = vung('ts-x', 1520, 66, 94, 94, 'Đóng');
    var nut = vung('ts-nut', 150, 692, 420, 125, 'Tái Sinh');
    x.addEventListener('click', function (e) { e.stopPropagation(); close(); });
    nut.addEventListener('click', bamTaiSinh);
    fr.appendChild(x); fr.appendChild(nut);
    EL.fr = fr;
    EL.pet = D.createElement('canvas'); EL.pet.className = 'ts-pet'; EL.pet.width = EL.pet.height = 192; dat(EL.pet, 200, 188, 310, 310); fr.appendChild(EL.pet);
    EL.o = [151, 297, 443].map(function (ox, i) {
      var b = vung('ts-o', ox, 560, 118, 116, ITEM[CFG.roi[i].id].ten);
      b.addEventListener('click', function (e) { e.stopPropagation(); var id = CFG.roi[i].id; bao(ITEM[id].ten + ': ' + ITEM[id].mo); });
      fr.appendChild(b); return b;
    });
    EL.tt = D.createElement('div'); EL.tt.className = 'ts-tt'; dat(EL.tt, 634, 196, 352, 604); fr.appendChild(EL.tt);
    EL.bl = D.createElement('div'); EL.bl.className = 'ts-bl'; dat(EL.bl, 1030, 208, 466, 592); fr.appendChild(EL.bl);
    EL.luoi = D.createElement('div'); EL.luoi.className = 'ts-luoi'; EL.bl.appendChild(EL.luoi);
    root.addEventListener('resize', function () { if (isOpen()) coChu(); });
    ov.addEventListener('click', function (e) { e.stopPropagation(); if (e.target === ov) close(); });
    D.addEventListener('keydown', function (e) { if (isOpen() && e.key === 'Escape') close(); });
    D.body.appendChild(ov);
  }
  function isOpen() { return !!ov && ov.style.display === 'flex'; }
  function open() { if (!ov) build(); ov.style.display = 'flex'; coChu(); veLai(); EL.bl.scrollTop = 0; }
  function close() { dongHoi(); if (ov) ov.style.display = 'none'; clearTimeout(hen); }

  /* NÚT TEST ẨN (menu ẩn chữ "Danh Vọng"): mỗi lần bấm tặng đủ nguyên liệu + Tinh Thạch cho cả 5 lần tái sinh. Xóa khi ra bản thật. */
  if (root.TTGNV && root.TTGNV.add) {
    root.TTGNV.add({ id: 'ts-test', dev: true, ten: 'NL Tái Sinh +25', onTap: function () {
      if (!root.TTGBALO || !root.TTGTIEN) return;
      ['ts-hat-giong', 'ts-suoi-bat-tu', 'ts-niet-ban'].forEach(function (id) { root.TTGBALO.add(id, 25); });
      root.TTGTIEN.add('tt', 120000);
      var b = root.TTGBAO || root.TTGTBAO;
      if (b && b.toast) b.toast('TEST: +25 mỗi nguyên liệu Tái Sinh, +120.000 Tinh Thạch', 2200);
    } });
    /* 2 nút xem thử hiệu ứng với thú đang ra trận (không đổi dữ liệu, không trừ gì). Xóa khi ra bản thật. */
    root.TTGNV.add({ id: 'ts-fx-ok', dev: true, ten: 'Xem FX Tái Sinh: thành công', onTap: function () { if (root.TTGTSFX) root.TTGTSFX.test(true); else bao('Hiệu ứng chưa tải xong'); } });
    root.TTGNV.add({ id: 'ts-fx-bad', dev: true, ten: 'Xem FX Tái Sinh: thất bại', onTap: function () { if (root.TTGTSFX) root.TTGTSFX.test(false); else bao('Hiệu ứng chưa tải xong'); } });
  }
  root.TTGTAISINH = { CFG: CFG, xemTruoc: xemTruoc, thieu: thieu, thucHien: thucHien, roiDo: roiDo, open: open, close: close, isOpen: isOpen };

  /* nạp hiệu ứng (113-hieu-ung-tai-sinh.js) nếu index.html chưa nạp; không có thì dùng bảng kết quả cũ */
  if (D && !root.TTGTSFX && D.head) { var sc = D.createElement('script'); sc.src = 'game-moi/113-hieu-ung-tai-sinh.js?v=10'; D.head.appendChild(sc); }
})(typeof window !== 'undefined' ? window : globalThis);
