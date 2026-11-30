/* 86b-luu-dam-may.js - LƯU ĐÁM MÂY (Firestore saves/{uid}, trường `moi`) cho game-moi. BƯỚC 3 của PROMPT_DANG_NHAP_LUU_DAM_MAY.md.
   Thiết kế: game-moi/THIET_KE_LUU_DAM_MAY.md. Do 86-dang-nhap.js nạp SAU khi đăng nhập xong và TRƯỚC video giới thiệu: TTGLUU.vao(acc) trả Promise 'ok' | 'reload'.
   'reload' = đã ghi dữ liệu đám mây vào localStorage và gọi location.reload() (86 KHÔNG nạp video nữa; trang nạp lại sẽ vào thẳng game vì đã đăng nhập).
   KHÓA ĐỒNG BỘ (danh sách trắng): mọi khóa ttg_moi_* TRỪ khóa theo máy (LOCAL: bố cục nút, khung HD, tên nhân vật = biệt danh) + tiền tố ttg_map_boss_ (nằm ngoài tiền tố ttg_moi_).
     Dùng chung cho: đẩy lên, khôi phục, xuất/nhập file, xóa dữ liệu, đăng xuất.
   Tài liệu: saves/{uid}.moi = { v:1, t:<ms>, dev:<mã tab>, ver:<phiên bản>, keys:{khóa:chuỗi} }. Ghi bằng set(..., {mergeFields:['moi']}) => KHÔNG đụng trường `raw` của game cũ và thay hẳn `moi` (khóa đã xóa không sống lại).
   Khóa meta trên máy (KHÔNG mang tiền tố ttg_moi_ nên 51-thu-moi.js không xóa, và KHÔNG được đồng bộ): ttg_acc_owner (uid chủ dữ liệu trên máy), ttg_sync_<uid> = {h: hash lần đồng bộ cuối, t: t của đám mây lần đó}.
   Chống vòng lặp reload: sessionStorage.ttg_restored = t của bản vừa khôi phục; thấy cờ khớp thì KHÔNG khôi phục/reload lần nữa.
   CHƯA CHẠY THỬ (không chạy được game trong môi trường làm việc). */
(function () {
  'use strict';
  if (window.TTGLUU) return;
  var VER = 'moi-1', PUSH_MIN_MS = 60000, CHECK_MS = 15000, GET_TIMEOUT = 10000, MAX_BYTES = 900000, WARN_BYTES = 700000;
  var LOCAL = ['ttg_moi_layout_v1', 'ttg_moi_hd', 'ttg_moi_nhanvat_ten_v1']; /* theo máy, không đồng bộ */
  var KOWNER = 'ttg_acc_owner', KSYNC = 'ttg_sync_', KRESTORED = 'ttg_restored', KSTARTER = 'ttg_moi_starter_v1';
  var DEV = Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
  var db = null, uid = '', ref = null, unsub = null, timer = 0;
  var knownT = 0, lastHash = '', pushAt = 0, canPush = false, locked = false, restoring = false, pushing = false, warnOn = false, started = false, claimed = false, kicked = false;

  /* ---------- tiện ích ---------- */
  function $(id) { return document.getElementById(id); }
  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } }
  function lsDel(k) { try { localStorage.removeItem(k); } catch (e) {} }
  function num(x) { x = +x; return isFinite(x) ? x : 0; }
  function laKhoaDongBo(k) {
    if (!k) return false;
    if (k.indexOf('ttg_map_boss_') === 0) return true;
    return k.indexOf('ttg_moi_') === 0 && LOCAL.indexOf(k) < 0;
  }
  function docKhoa() { /* -> {khóa: chuỗi} của mọi khóa đồng bộ đang có trên máy */
    var o = {}, i, k;
    try { for (i = 0; i < localStorage.length; i++) { k = localStorage.key(i); if (laKhoaDongBo(k)) o[k] = localStorage.getItem(k); } } catch (e) {}
    return o;
  }
  function soKhoa(o) { var n = 0, k; for (k in o) if (Object.prototype.hasOwnProperty.call(o, k)) n++; return n; }
  function bam(o) { /* hash ổn định (FNV-1a 32 bit) + độ dài, đủ để phát hiện thay đổi */
    var ks = Object.keys(o).sort(), h = 0x811c9dc5, n = 0, i, j, s;
    for (i = 0; i < ks.length; i++) {
      s = ks[i] + '\u0001' + o[ks[i]] + '\u0002'; n += s.length;
      for (j = 0; j < s.length; j++) { h ^= s.charCodeAt(j); h = (h + ((h << 1) + (h << 4) + (h << 7) + (h << 8) + (h << 24))) >>> 0; }
    }
    return ks.length + ':' + n + ':' + h.toString(36);
  }
  function xoaMay() { /* xóa MỌI dữ liệu của tài khoản trên máy này (đồng bộ + vài khóa theo tài khoản) */
    var o = docKhoa(), k;
    for (k in o) lsDel(k);
    lsDel('ttg_moi_nhanvat_ten_v1'); lsDel('ttg_btg_v1'); lsDel('ttg_btg_uid');
  }
  function ghiMeta() { lsSet(KSYNC + uid, JSON.stringify({ h: lastHash, t: knownT })); }
  function docMeta() { try { return JSON.parse(lsGet(KSYNC + uid) || 'null'); } catch (e) { return null; } }

  /* ---------- cảnh báo nhẹ + bảng ---------- */
  function css() {
    if ($('ttg-luu-css')) return;
    var s = document.createElement('style'); s.id = 'ttg-luu-css';
    s.textContent =
      '#ttg-luu-warn{position:fixed;left:50%;transform:translateX(-50%);top:6px;z-index:2147483000;display:none;max-width:90vw;padding:4px 10px;font:18px "VT323",monospace;color:#f5edcf;background:#5a2a24;border:2px solid #ff8a7a;box-shadow:0 2px 0 #040a0e;text-align:center}' +
      '#ttg-luu-bar{position:fixed;left:0;top:0;z-index:2147482000;display:none;flex-direction:row-reverse;align-items:center;gap:3px;transform:translate(-100%,-50%);pointer-events:none}' +
      '#ttg-luu-bar .ib{pointer-events:auto;flex:none;width:var(--sz,36px);height:var(--sz,36px);padding:0;border:0;background:none;cursor:pointer;-webkit-tap-highlight-color:transparent}' +
      '#ttg-luu-bar .ib img{width:100%;height:100%;display:block;filter:drop-shadow(0 1px 2px rgba(0,0,0,.6));pointer-events:none}#ttg-luu-bar .ib:active{transform:scale(.92)}' +
      '#ttg-luu-off{position:fixed;inset:0;z-index:2147483640;display:flex;align-items:center;justify-content:center;background:rgba(4,10,14,.94);font-family:"VT323",monospace;color:#f5edcf;text-align:center}' +
      '#ttg-luu-off .t{font-size:30px;color:#ff8a7a}#ttg-luu-off .s{font-size:20px;color:#b7bda9;margin-top:8px}' +
      '#ttg-luu{position:fixed;inset:0;z-index:2147483500;display:none;align-items:center;justify-content:center;background:rgba(4,10,14,.88);padding:12px;box-sizing:border-box;font-family:"VT323",monospace}' +
      '#ttg-luu.show{display:flex}' +
      '#ttg-luu .bx{width:min(90vw,320px);max-height:92vh;overflow-y:auto;box-sizing:border-box;text-align:center;padding:12px 14px 14px;border:3px solid #f6c66a;background:#14272d;box-shadow:0 3px 0 0 #040a0e,0 0 0 2px #040a0e,inset 0 0 0 2px #78613a;color:#f5edcf}' +
      '#ttg-luu .t{font-size:28px;color:#f6c66a;text-shadow:1px 1px 0 #071116;line-height:1.1}' +
      '#ttg-luu .s{font-size:18px;color:#b7bda9;margin:4px 0 8px}' +
      '#ttg-luu .m{min-height:20px;font-size:18px;color:#72e4b0;margin:2px 0}' +
      '#ttg-luu button{font-family:inherit;font-size:20px;padding:7px 10px;margin:4px 0;width:100%;cursor:pointer;color:#14272d;background:#72e4b0;border:2px solid #040a0e;box-shadow:inset 0 -3px 0 #397858;border-radius:0}' +
      '#ttg-luu button.alt{background:#f6c66a;box-shadow:inset 0 -3px 0 #a07c28}' +
      '#ttg-luu button.dim{background:#3a4a50;color:#cfd6c4;box-shadow:inset 0 -3px 0 #232f33}' +
      '#ttg-luu button.bad{background:#ff8a7a;box-shadow:inset 0 -3px 0 #a04a40}' +
      '#ttg-luu button:disabled{opacity:.55;cursor:default}' +
      '#ttg-luu .fr{position:relative;width:min(94vw,calc(76vh*1.3333),560px);aspect-ratio:4/3;background:center/100% 100% no-repeat;container-type:inline-size;flex:none}' +
      '#ttg-luu .fr .nk{position:absolute;left:30%;width:40%;top:27.8%;height:8.4%;display:flex;align-items:center;justify-content:center;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;color:#ffe9a8;font:700 5.6cqw/1 system-ui,sans-serif;text-shadow:1px 1px 0 #040a0e}' +
      '#ttg-luu .fr .nk input{width:100%;height:100%;box-sizing:border-box;margin:0;padding:0 2%;border:0;outline:0;border-radius:0;background:#02224c;text-align:center;color:#ffe9a8;font:inherit}' +
      '#ttg-luu .fr button{position:absolute;left:23.5%;width:53%;height:9.6%;margin:0;padding:0;background:transparent;border:0;box-shadow:none;border-radius:16px}' +
      '#ttg-luu .fr button:active{background:rgba(255,255,255,.22)}' +
      '#ttg-luu .fr .k1{top:43.9%}#ttg-luu .fr .k2{top:55.4%}#ttg-luu .fr .k3{top:65.8%}#ttg-luu .fr .k4{top:76.3%}' +
      '#ttg-luu .fr .m{position:absolute;left:0;right:0;top:100%;min-height:0;margin:0;font-size:4.4cqw;text-shadow:1px 1px 0 #040a0e}';
    document.head.appendChild(s);
  }
  function canhBao(t) {
    css();
    var w = $('ttg-luu-warn');
    if (!w) { w = document.createElement('div'); w.id = 'ttg-luu-warn'; document.body.appendChild(w); }
    w.textContent = t || ''; w.style.display = t ? 'block' : 'none'; warnOn = !!t;
  }
  function bang(html, raw) {
    css();
    var o = $('ttg-luu');
    if (!o) { o = document.createElement('div'); o.id = 'ttg-luu'; document.body.appendChild(o); }
    o.innerHTML = raw ? html : '<div class="bx">' + html + '</div>'; o.classList.add('show'); return o;
  }
  function dongBang() { var o = $('ttg-luu'); if (o) o.classList.remove('show'); }
  function tb(t, ok) { var m = $('luu-m'); if (m) { m.textContent = t || ''; m.style.color = ok ? '#72e4b0' : '#ff8a7a'; } }
  function toast(t) { try { if (window.TTGTBAO && TTGTBAO.toast) { TTGTBAO.toast(t, 2200); return; } } catch (e) {} canhBao(t); setTimeout(function () { if (!locked) canhBao(''); }, 2200); }

  /* ---------- đẩy lên ---------- */
  function dong() { var ks = docKhoa(); return { keys: ks, h: bam(ks) }; }
  function push(ep) { /* ep = ép (bỏ qua giãn cách 60 giây). Trả Promise<bool> */
    if (!db || !ref || !canPush || locked || restoring || pushing) return Promise.resolve(false);
    var d = dong();
    if (d.h === lastHash) return Promise.resolve(true);
    if (!d.keys[KSTARTER]) return Promise.resolve(false); /* CHƯA chọn thú đầu: chưa có tiến trình thật, KHÔNG đẩy (tránh ghi đè bản đám mây bằng trạng thái trống) */
    var now = Date.now();
    if (!ep && now - pushAt < PUSH_MIN_MS) return Promise.resolve(false);
    var t = Math.max(now, knownT + 1), body = { v: 1, t: t, dev: DEV, ver: VER, keys: d.keys };
    var bytes = 0; try { bytes = JSON.stringify(body).length; } catch (e) {}
    if (bytes > MAX_BYTES) { canhBao('⚠️ Dữ liệu quá lớn để lưu đám mây (' + Math.round(bytes / 1024) + ' KB). Hãy dùng Xuất file.'); return Promise.resolve(false); }
    if (bytes > WARN_BYTES) console.warn('[luu] dữ liệu lớn', bytes);
    pushing = true; pushAt = now;
    return ref.set({ moi: body }, { mergeFields: ['moi'] }).then(function () {
      pushing = false; knownT = t; lastHash = d.h; ghiMeta();
      if (warnOn && !locked) canhBao('');
      return true;
    }).catch(function (e) {
      pushing = false; console.warn('[luu] đẩy lỗi', e);
      canhBao(e && e.code === 'resource-exhausted' ? '⚠️ Máy chủ hết lượt ghi trong ngày. Tiến trình vẫn lưu trên máy, sẽ thử lại.' : '⚠️ Chưa lưu được lên đám mây (mất mạng?). Tiến trình vẫn lưu trên máy, sẽ thử lại.');
      return false;
    });
  }
  function luuNgay() { return push(true); }

  /* ---------- khôi phục (ghi localStorage rồi reload ĐÚNG 1 lần) ---------- */
  function khoiPhuc(moi) {
    restoring = true;
    var cu = docKhoa(), k, ks = (moi && moi.keys) || {};
    for (k in cu) lsDel(k); /* khóa đã bị xóa ở đám mây thì cũng biến mất trên máy */
    for (k in ks) if (laKhoaDongBo(k) && typeof ks[k] === 'string') lsSet(k, ks[k]);
    lastHash = bam(docKhoa()); knownT = num(moi && moi.t); ghiMeta();
    lsSet(KOWNER, uid);
    try { sessionStorage.setItem(KRESTORED, String(knownT)); } catch (e) {}
    try { location.reload(); } catch (e) {}
  }
  function daKhoiPhucRoi(t) { try { return sessionStorage.getItem(KRESTORED) === String(t); } catch (e) { return false; } }

  /* ---------- theo dõi thiết bị khác (chống ghi đè) ---------- */
  function khoaTab(moi) {
    if (locked) return; locked = true; restoring = false;
    clearInterval(timer);
    bang('<div class="t">Đã lưu ở nơi khác</div><div class="s">Tài khoản này vừa được lưu từ thiết bị/tab khác nên tab này đã NGỪNG lưu để khỏi ghi đè.</div>' +
      '<button id="luu-r">Tải bản mới nhất</button>');
    $('luu-r').onclick = function () { if (moi && moi.keys) khoiPhuc(moi); else { try { location.reload(); } catch (e) {} } };
  }
  /* MỘT PHIÊN DUY NHẤT: đăng nhập xong ghi saves/{uid}.sess = {dev}. Máy khác đăng nhập sau sẽ ghi đè sess => máy cũ thấy dev khác (sau khi chính nó đã ghi xong) => bị đăng xuất về màn hình đăng nhập.
     Máy cũ KHÔNG đẩy dữ liệu lên nữa (tránh ghi đè bản của máy mới); dữ liệu trên máy cũ bị xóa như khi đăng xuất. Ghi bằng mergeFields ['sess'] nên không đụng `moi`. */
  function chiemPhien() { return ref.set({ sess: { dev: DEV, t: Date.now() } }, { mergeFields: ['sess'] }).then(function () { claimed = true; }); }
  function biDa() {
    if (kicked) return; kicked = true; locked = true; restoring = true; clearInterval(timer);
    try { if (unsub) unsub(); } catch (e) {}
    var lam = function () { if (lam.x) return; lam.x = 1; xoaMay(); lsDel(KOWNER); lsDel(KSYNC + uid); if (window.TTGACC) TTGACC.signOut(); else { try { location.reload(); } catch (e) {} } };
    bang('<div class="t">Bị đăng xuất</div><div class="s">Tài khoản này vừa đăng nhập ở thiết bị khác nên máy này đã bị thoát.</div><button class="alt" id="luu-k">Về màn hình đăng nhập</button>');
    $('luu-k').onclick = lam; setTimeout(lam, 3000);
  }
  function theoDoi() {
    if (unsub) { try { unsub(); } catch (e) {} }
    unsub = ref.onSnapshot(function (sn) {
      if (sn.metadata.hasPendingWrites) return;
      var ss = sn.exists && sn.data() && sn.data().sess;
      if (claimed && ss && ss.dev && ss.dev !== DEV) { biDa(); return; }
      if (!sn.exists) return;
      var m = sn.data() && sn.data().moi;
      if (m && m.dev !== DEV && num(m.t) > knownT) khoaTab(m);
    }, function (e) { console.warn('[luu] theo dõi lỗi', e); });
  }

  /* ---------- xóa / đăng xuất (đã bỏ Lưu ngay, Xuất file, Nhập file: game tự lưu) ---------- */
  function xoaDuLieu() {
    if (!confirm('XÓA toàn bộ tiến trình của tài khoản này (cả trên máy và trên đám mây)? Không thể hoàn tác.')) return;
    if (!confirm('Chắc chắn xóa? Đây là lần xác nhận cuối.')) return;
    locked = true; restoring = true; clearInterval(timer); tb('Đang xóa...', true);
    var xong = function () {
      xoaMay(); lsDel(KSYNC + uid); try { sessionStorage.removeItem(KRESTORED); } catch (e) {}
      lsSet(KOWNER, uid); try { location.reload(); } catch (e) {}
    };
    if (db && ref && !(window.TTGACC && TTGACC.offline)) {
      ref.set({ moi: firebase.firestore.FieldValue.delete() }, { mergeFields: ['moi'] }).then(xong, function (e) {
        console.warn('[luu] xóa đám mây lỗi', e); locked = false; restoring = false;
        tb('Không xóa được trên đám mây (mất mạng?). Chưa xóa gì.');
      });
    } else { tb('Cần kết nối mạng để xóa dữ liệu đám mây.'); locked = false; restoring = false; }
  }
  function dangXuat() {
    var lam = function () { xoaMay(); lsDel(KOWNER); lsDel(KSYNC + uid); if (window.TTGACC) TTGACC.signOut(); };
    if (canPush && !locked) { tb('Đang lưu trước khi đăng xuất...', true); push(true).then(function (ok) { if (!ok && !confirm('Chưa lưu được lên đám mây, đăng xuất sẽ MẤT thay đổi mới trên máy này. Vẫn đăng xuất?')) { tb(''); return; } lam(); }); }
    else if (!canPush || locked) { if (confirm('Dữ liệu trên máy này chưa được đồng bộ, đăng xuất sẽ xóa nó. Vẫn đăng xuất?')) lam(); }
  }

  /* ---------- nút Tài khoản ---------- */
  function esc(t) { return String(t || '').replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function moBang() { /* khung ảnh game-moi/tai-khoan/khung-tai-khoan.webp: chữ TÀI KHOẢN, ô tên, "Game tự động lưu" và 4 nút đã vẽ sẵn trong ảnh; ở đây chỉ đặt vùng bấm lên đúng vị trí */
    var a = window.TTGACC || {}, sua = false;
    bang('<div class="fr" style="background-image:url(game-moi/tai-khoan/khung-tai-khoan.webp?v=1)">' +
      '<div class="nk" id="luu-nk">' + esc(a.nick) + '</div>' +
      '<button class="k1" id="luu-n" aria-label="Đổi biệt danh"></button><button class="k2" id="luu-o" aria-label="Đăng xuất"></button>' +
      '<button class="k3" id="luu-d" aria-label="Xóa dữ liệu"></button><button class="k4" id="luu-z" aria-label="Đóng"></button>' +
      '<div class="m" id="luu-m"></div></div>', true);
    $('luu-o').onclick = dangXuat; $('luu-d').onclick = xoaDuLieu; $('luu-z').onclick = dongBang;
    $('luu-n').onclick = function () {
      var nk = $('luu-nk');
      if (!sua) {
        sua = true; nk.innerHTML = '<input id="luu-ni" type="text" maxlength="16" autocomplete="off" spellcheck="false">';
        var inp = $('luu-ni'); inp.value = (window.TTGACC && TTGACC.nick) || '';
        inp.onkeydown = function (e) { if (e.key === 'Enter') $('luu-n').click(); };
        tb('Nhập biệt danh mới rồi bấm "Đổi biệt danh" lần nữa.', true);
        setTimeout(function () { try { inp.focus(); inp.select(); } catch (e) {} }, 50); return;
      }
      var v = ($('luu-ni').value || '').trim().replace(/\s+/g, ' ');
      if (!window.TTGACC || !TTGACC.doiNick) { tb('Chưa đổi được biệt danh.'); return; }
      if (v === TTGACC.nick) { sua = false; nk.textContent = v; tb(''); return; }
      var er = TTGACC.loiNick(v); if (er) { tb(er); return; }
      tb('Đang đổi...', true);
      TTGACC.doiNick(v).then(function (n) { sua = false; nk.textContent = n; tb('Đã đổi biệt danh.', true); }).catch(function (e) {
        tb(e && e.message === 'taken' ? 'Biệt danh này đã có người dùng.' : e && e.code === 'permission-denied' ? 'Biệt danh vừa bị người khác lấy.' : (e && e.message) || 'Không đổi được, thử lại.');
      });
    };
  }
  /* Thanh nút nhỏ nằm ngay bên TRÁI vòng EXP (index.html drawExp xuất window.TTGEXPPOS = {x: mép trái họa tiết EXP, y: tâm vòng, s: tỉ lệ khung, k: px CSS/px logic, at}).
     Nút mới thêm sau này: append thêm .ib vào #ttg-luu-bar (row-reverse => nút mới nằm tiếp về bên trái). Không vẽ ở trận (drawExp không chạy -> TTGEXPPOS cũ -> ẩn). */
  function viTri() {
    var bar = $('ttg-luu-bar'); if (!bar) return;
    var p = window.TTGEXPPOS, cv = $('g');
    if (!p || !cv || performance.now() - p.at > 400) { if (bar.style.display !== 'none') bar.style.display = 'none'; return; }
    var r = cv.getBoundingClientRect(), sz = Math.max(26, Math.min(42, Math.round(p.s * 140 * p.k)));
    var x = Math.round(r.left + p.x * p.k - 4), y = Math.round(Math.max(r.top, 0) + sz / 2 + 2); /* sát viền trên */
    bar.style.setProperty('--sz', sz + 'px'); bar.style.left = x + 'px'; bar.style.top = y + 'px';
    /* chỉ hiện khi tại đó là sảnh (canvas / #sa): có khung/bảng/màn khác phủ lên (bản đồ, chọn nhân vật, đăng nhập...) thì ẩn */
    bar.style.display = 'none';
    var t = document.elementFromPoint(Math.max(0, x - sz / 2), y), sa = $('sa'),
      ok = !t || t === cv || t === document.body || t === document.documentElement || (sa && (t === sa));
    bar.style.display = ok ? 'flex' : 'none';
  }
  function ganNut() {
    css();
    if ($('ttg-luu-bar')) return;
    var bar = document.createElement('div'); bar.id = 'ttg-luu-bar';
    var b = document.createElement('button'); b.id = 'ttg-luu-btn'; b.className = 'ib'; b.type = 'button'; b.title = 'Tài khoản'; b.innerHTML = '<img alt="Tài khoản" src="game-moi/tai-khoan/icon.webp?v=1">';
    b.onclick = moBang; bar.appendChild(b); document.body.appendChild(bar);
    setInterval(viTri, 100); viTri();
  }

  /* ---------- giám sát mạng khi đang chơi: game online, mất mạng thì khóa màn hình tới khi có mạng lại ---------- */
  var PING = 'https://www.gstatic.com/firebasejs/10.12.5/firebase-app-compat.js', offOn = false, fails = 0, pinging = false;
  function manOff(bat) {
    var o = $('ttg-luu-off');
    if (bat) {
      if (o) return; css();
      o = document.createElement('div'); o.id = 'ttg-luu-off';
      o.innerHTML = '<div class="bx"><div class="t">Mất kết nối mạng</div><div class="s">Game cần có mạng để chơi.<br>Đang thử kết nối lại...</div></div>';
      document.body.appendChild(o);
    } else if (o) o.parentNode.removeChild(o);
  }
  function ping() {
    if (pinging) return; pinging = true;
    var ok = function () { pinging = false; fails = 0; if (offOn) { offOn = false; manOff(false); canhBao(''); push(false); } };
    var ko = function () { pinging = false; fails++; if (fails >= 2 && !offOn) { offOn = true; manOff(true); } };
    if (navigator.onLine === false) { ko(); return; }
    try { timeout(fetch(PING + '?p=' + Date.now(), { method: 'HEAD', mode: 'no-cors', cache: 'no-store' }), 6000).then(ok, ko); } catch (e) { ko(); }
  }
  function giamSat() {
    setInterval(function () { if (offOn || !document.hidden) ping(); }, 5000);
    window.addEventListener('offline', function () { fails = 2; ping(); });
    window.addEventListener('online', function () { ping(); });
  }

  /* ---------- chạy tự động sau khi vào game ---------- */
  function batDau() {
    if (started) return; started = true;
    timer = setInterval(function () { push(false); }, CHECK_MS);
    document.addEventListener('visibilitychange', function () { if (document.hidden) push(true); });
    window.addEventListener('pagehide', function () { push(true); });
    window.addEventListener('online', function () { push(false); });
    theoDoi(); ganNut(); giamSat();
    try { var pi = new Image(); pi.src = 'game-moi/tai-khoan/khung-tai-khoan.webp?v=1'; window.__luuKeep = pi; } catch (e) {}
  }

  /* ---------- điểm vào: 86-dang-nhap.js gọi sau khi đăng nhập ---------- */
  function timeout(p, ms) { return Promise.race([p, new Promise(function (_, rej) { setTimeout(function () { rej(new Error('timeout')); }, ms); })]); }
  function chanMang() {
    bang('<div class="t">Cần có mạng để chơi</div><div class="s">Không kết nối được máy chủ để tải tiến trình. Hãy kiểm tra mạng rồi thử lại.</div><button class="alt" id="luu-re">Thử lại</button>');
    $('luu-re').onclick = function () { try { location.reload(); } catch (e) {} };
  }
  function vao(acc) {
    uid = acc && acc.uid || '';
    var offline = !uid || (acc && acc.offline) || !(window.firebase && firebase.firestore);
    if (offline) { chanMang(); return Promise.resolve('block'); }
    try { db = firebase.firestore(); ref = db.collection('saves').doc(uid); } catch (e) { console.warn('[luu]', e); chanMang(); return Promise.resolve('block'); }

    /* 1) dữ liệu trên máy thuộc người khác (hoặc không rõ chủ)? -> xóa rồi nạp lại 1 lần */
    var owner = lsGet(KOWNER), local = docKhoa();
    if (owner !== uid) {
      lsSet(KOWNER, uid);
      if (soKhoa(local)) {
        var kt = false; try { kt = sessionStorage.getItem(KRESTORED) === 'owner'; } catch (e) {}
        if (!kt) {
          xoaMay(); try { sessionStorage.setItem(KRESTORED, 'owner'); } catch (e) {}
          try { location.reload(); } catch (e) {} return Promise.resolve('reload');
        }
      }
      local = docKhoa();
    }

    /* 2) so với đám mây */
    return timeout(chiemPhien(), GET_TIMEOUT).then(function () { return timeout(ref.get(), GET_TIMEOUT); }).then(function (sn) {
      var cloud = sn.exists && sn.data() ? sn.data().moi : null, meta = docMeta(), has = soKhoa(local) > 0;
      local = docKhoa();
      var hl = bam(local);
      if (!cloud || !cloud.keys || !soKhoa(cloud.keys)) {
        /* đám mây chưa có gì: máy có dữ liệu thì để push() đẩy lên (cần đã chọn thú đầu); không thì tài khoản mới */
        knownT = 0; lastHash = ''; canPush = true; batDau();
        if (has) push(true);
        return 'ok';
      }
      var ct = num(cloud.t);
      knownT = ct; /* mốc t đã biết của đám mây */
      if (daKhoiPhucRoi(ct)) { lastHash = hl; ghiMeta(); canPush = true; batDau(); return 'ok'; } /* vừa khôi phục xong ở lần nạp trước */
      var hc = bam(cloud.keys);
      if (!has) { khoiPhuc(cloud); return 'reload'; }
      if (hl === hc) { lastHash = hl; ghiMeta(); canPush = true; batDau(); return 'ok'; }
      /* GAME ONLINE: đám mây là bản chính. Khác bản trên máy -> luôn lấy bản đám mây (không hỏi). */
      khoiPhuc(cloud); return 'reload';
    }).catch(function (e) {
      console.warn('[luu] không tải được bản đám mây', e);
      chanMang(); return 'block'; /* game online: chưa đọc được đám mây thì KHÔNG vào (tránh ghi đè bản mới hơn) */
    });
  }

  window.TTGLUU = { vao: vao, chan: chanMang, luuNgay: luuNgay, moBang: moBang, khoa: laKhoaDongBo, ver: VER };
})();
