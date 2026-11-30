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
  var knownT = 0, lastHash = '', pushAt = 0, canPush = false, locked = false, restoring = false, pushing = false, warnOn = false, started = false;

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
      '#ttg-luu-btn{position:fixed;right:6px;top:6px;z-index:2147482000;width:30px;height:30px;padding:0;font:18px/26px "VT323",monospace;text-align:center;cursor:pointer;color:#f6c66a;background:#14272d;border:2px solid #f6c66a;box-shadow:0 2px 0 #040a0e;border-radius:0;opacity:.8;-webkit-tap-highlight-color:transparent}' +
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
      '#ttg-luu button:disabled{opacity:.55;cursor:default}';
    document.head.appendChild(s);
  }
  function canhBao(t) {
    css();
    var w = $('ttg-luu-warn');
    if (!w) { w = document.createElement('div'); w.id = 'ttg-luu-warn'; document.body.appendChild(w); }
    w.textContent = t || ''; w.style.display = t ? 'block' : 'none'; warnOn = !!t;
  }
  function bang(html) {
    css();
    var o = $('ttg-luu');
    if (!o) { o = document.createElement('div'); o.id = 'ttg-luu'; document.body.appendChild(o); }
    o.innerHTML = '<div class="bx">' + html + '</div>'; o.classList.add('show'); return o;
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
  function luuNgay() { return push(true).then(function (ok) { if (ok) toast('Đã lưu lên đám mây'); return ok; }); }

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

  /* ---------- 2 bên cùng đổi: hỏi người chơi ---------- */
  function hoiChon(moi) {
    return new Promise(function (res) {
      bang('<div class="t">Chọn bản lưu</div><div class="s">Dữ liệu trên máy này và trên đám mây đều đã thay đổi từ lần đồng bộ trước.<br>Đám mây: ' +
        new Date(num(moi.t)).toLocaleString('vi-VN') + '</div>' +
        '<button id="luu-c">Dùng bản đám mây</button><button class="alt" id="luu-m2">Dùng bản trên máy này</button>' +
        '<div class="s">Bản không chọn sẽ bị ghi đè.</div>');
      $('luu-c').onclick = function () { res('cloud'); };
      $('luu-m2').onclick = function () { res('may'); };
    });
  }

  /* ---------- theo dõi thiết bị khác (chống ghi đè) ---------- */
  function khoaTab(moi) {
    if (locked) return; locked = true; restoring = false;
    clearInterval(timer);
    bang('<div class="t">Đã lưu ở nơi khác</div><div class="s">Tài khoản này vừa được lưu từ thiết bị/tab khác nên tab này đã NGỪNG lưu để khỏi ghi đè.</div>' +
      '<button id="luu-r">Tải bản mới nhất</button>');
    $('luu-r').onclick = function () { if (moi && moi.keys) khoiPhuc(moi); else { try { location.reload(); } catch (e) {} } };
  }
  function theoDoi() {
    if (unsub) { try { unsub(); } catch (e) {} }
    unsub = ref.onSnapshot(function (sn) {
      if (!sn.exists || sn.metadata.hasPendingWrites) return;
      var m = sn.data() && sn.data().moi;
      if (m && m.dev !== DEV && num(m.t) > knownT) khoaTab(m);
    }, function (e) { console.warn('[luu] theo dõi lỗi', e); });
  }

  /* ---------- xuất / nhập / xóa / đăng xuất ---------- */
  function xuatFile() {
    try {
      var o = { game: 'ttg-moi', v: 1, t: Date.now(), ver: VER, keys: docKhoa() };
      var blob = new Blob([JSON.stringify(o)], { type: 'application/json' }), a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      var n = (window.TTGACC && TTGACC.nick || 'luu').replace(/[^\w\-]+/g, '_');
      a.download = 'ttg-moi-' + n + '-' + new Date().toISOString().slice(0, 10) + '.json';
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { try { URL.revokeObjectURL(a.href); } catch (e) {} }, 4000);
      tb('Đã xuất file.', true);
    } catch (e) { tb('Không xuất được file.'); }
  }
  function nhapFile() {
    var inp = document.createElement('input'); inp.type = 'file'; inp.accept = '.json,application/json';
    inp.onchange = function () {
      var f = inp.files && inp.files[0]; if (!f) return;
      var r = new FileReader();
      r.onload = function () {
        var o = null; try { o = JSON.parse(String(r.result)); } catch (e) {}
        if (!o || o.game !== 'ttg-moi' || !o.keys || typeof o.keys !== 'object' || !soKhoa(o.keys)) { tb('File không đúng định dạng.'); return; }
        if (!confirm('Nhập file sẽ THAY THẾ toàn bộ tiến trình hiện tại bằng bản trong file (' + new Date(num(o.t)).toLocaleString('vi-VN') + '). Tiếp tục?')) return;
        restoring = true;
        var cu = docKhoa(), k; for (k in cu) lsDel(k);
        for (k in o.keys) if (laKhoaDongBo(k) && typeof o.keys[k] === 'string') lsSet(k, o.keys[k]);
        lsSet(KOWNER, uid);
        /* bản vừa nhập là "đổi trên máy": giữ meta cũ (h khác) để lần mở sau/đẩy kế tiếp lên đám mây; ép đẩy ngay trước khi nạp lại */
        restoring = false; lastHash = lastHash || '';
        push(true).then(function () { try { location.reload(); } catch (e) {} });
      };
      r.readAsText(f);
    };
    inp.click();
  }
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
  function moBang() {
    var a = window.TTGACC || {}, off = !canPush;
    bang('<div class="t">Tài khoản</div><div class="s">' + (a.nick || '') + (off ? '<br>(chưa đồng bộ đám mây)' : '') + '</div><div class="m" id="luu-m"></div>' +
      '<button id="luu-s">Lưu ngay</button><button class="alt" id="luu-x">Xuất file</button><button class="alt" id="luu-i">Nhập file</button>' +
      '<button class="dim" id="luu-o">Đăng xuất</button><button class="bad" id="luu-d">Xóa dữ liệu</button><button class="dim" id="luu-z">Đóng</button>');
    $('luu-s').onclick = function () { tb('Đang lưu...', true); luuNgay().then(function (ok) { tb(ok ? 'Đã lưu lên đám mây.' : (canPush ? 'Chưa lưu được, sẽ thử lại.' : 'Chưa đăng nhập đám mây.'), ok); }); };
    $('luu-x').onclick = xuatFile; $('luu-i').onclick = nhapFile; $('luu-o').onclick = dangXuat; $('luu-d').onclick = xoaDuLieu;
    $('luu-z').onclick = dongBang;
  }
  function ganNut() {
    css();
    if ($('ttg-luu-btn')) return;
    var b = document.createElement('button'); b.id = 'ttg-luu-btn'; b.type = 'button'; b.title = 'Tài khoản'; b.textContent = '☁';
    b.onclick = moBang; document.body.appendChild(b);
  }

  /* ---------- chạy tự động sau khi vào game ---------- */
  function batDau() {
    if (started) return; started = true;
    timer = setInterval(function () { push(false); }, CHECK_MS);
    document.addEventListener('visibilitychange', function () { if (document.hidden) push(true); });
    window.addEventListener('pagehide', function () { push(true); });
    window.addEventListener('online', function () { push(false); });
    theoDoi(); ganNut();
  }

  /* ---------- điểm vào: 86-dang-nhap.js gọi sau khi đăng nhập ---------- */
  function timeout(p, ms) { return Promise.race([p, new Promise(function (_, rej) { setTimeout(function () { rej(new Error('timeout')); }, ms); })]); }
  function vao(acc) {
    uid = acc && acc.uid || '';
    var offline = !uid || (acc && acc.offline) || !(window.firebase && firebase.firestore);
    if (offline) { /* chỉ lưu máy; vẫn đánh dấu chủ dữ liệu nếu đã biết */
      console.warn('[luu] không đồng bộ (ngoại tuyến)'); ganNut(); return Promise.resolve('ok');
    }
    try { db = firebase.firestore(); ref = db.collection('saves').doc(uid); } catch (e) { console.warn('[luu]', e); return Promise.resolve('ok'); }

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
    return timeout(ref.get(), GET_TIMEOUT).then(function (sn) {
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
      var localDoi = !meta || meta.h !== hl, cloudDoi = !meta || num(meta.t) !== ct;
      if (!localDoi && cloudDoi) { khoiPhuc(cloud); return 'reload'; }
      if (localDoi && !cloudDoi) { lastHash = (meta && meta.h) || ''; canPush = true; batDau(); push(true); return 'ok'; }
      /* cả hai cùng đổi (hoặc chưa từng đồng bộ mà khác nhau): để người chơi chọn */
      return hoiChon(cloud).then(function (c) {
        if (c === 'cloud') { khoiPhuc(cloud); return 'reload'; }
        lastHash = ''; knownT = ct; canPush = true; dongBang(); batDau();
        return push(true).then(function () { return 'ok'; });
      });
    }).catch(function (e) {
      console.warn('[luu] không tải được bản đám mây, chạy bằng bản trên máy', e);
      canPush = false; /* KHÔNG đẩy khi chưa đọc được đám mây (tránh ghi đè bản mới hơn) */
      ganNut();
      canhBao('⚠️ Chưa kết nối được đám mây. Đang chơi bằng dữ liệu trên máy, chưa lưu lên đám mây.');
      var thu = setInterval(function () { /* thử lại: thành công thì nạp lại để chạy luồng đồng bộ đúng */
        if (locked) { clearInterval(thu); return; }
        timeout(ref.get(), GET_TIMEOUT).then(function () { clearInterval(thu); canhBao('Đã kết nối lại, đang đồng bộ...'); setTimeout(function () { try { location.reload(); } catch (x) {} }, 800); }).catch(function () {});
      }, 45000);
      return 'ok';
    });
  }

  window.TTGLUU = { vao: vao, luuNgay: luuNgay, moBang: moBang, xuatFile: xuatFile, nhapFile: nhapFile, khoa: laKhoaDongBo, ver: VER };
})();
