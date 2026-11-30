/* 86-dang-nhap.js - ĐĂNG NHẬP (Firebase Auth) + BIỆT DANH (Firestore) cho game-moi. BƯỚC 2 của PROMPT_DANG_NHAP_LUU_DAM_MAY.md.
   File này do 84-tai-truoc.js nạp (sau màn tải dữ liệu); đăng nhập xong nạp 86b-luu-dam-may.js (BƯỚC 3, đồng bộ đám mây) rồi mới nạp 85-video-gioi-thieu.js (trừ khi 86b đã khôi phục dữ liệu và nạp lại trang).
   Luồng: nạp Firebase -> nếu đã có phiên đăng nhập thật thì vào thẳng, không thì hiện bảng Đăng nhập / Đăng ký -> (chưa có biệt danh) bảng Đặt biệt danh -> TTGACC sẵn sàng -> video/màn chờ.
   BẮT BUỘC đăng nhập (KHÔNG có chơi khách). Phiên ẩn danh (do bản cũ của 118 từng tạo) KHÔNG tính là đã đăng nhập.
   Tương thích tài khoản của game cũ: email giả = SHA-256('ttg:' + tên viết thường) + '@thuthangioi.app'; biệt danh giữ chỗ ở nicks/{nickKey}, hồ sơ ở profiles/{uid} (luật Firestore: FIRESTORE_RULES_MOI.txt ở nhánh main, KHÔNG đổi).
   API: window.TTGACC = { uid, nick, ready: Promise<{uid,nick}> (không bao giờ reject), signOut(), doiNick(nick), loiNick(nick), offline }.
     Sự kiện window: 'ttg-acc-ready' {uid,nick} khi vào game; 'ttg-acc-nick' {nick} khi đổi biệt danh.
   Tên nhân vật = biệt danh: ghi vào ttg_moi_nhanvat_ten_v1 (qua TTGNHANVAT.datTen nếu có). Nút Đổi biệt danh / Đăng xuất trong game sẽ làm ở BƯỚC 3 cùng nút Tài khoản (hiện mới có API).
   Game online: KHÔNG có chế độ ngoại tuyến. Mất mạng/không nạp được máy chủ thì hiện bảng "Cần có mạng để chơi" (nút Thử lại).
   CHƯA CHẠY THỬ (không chạy được game trong môi trường làm việc). */
(function () {
  'use strict';
  if (window.TTGACC) return;
  var FB_CONFIG = {
    apiKey: 'AIzaSyB_LfMna798-9lpK8m205F3sKtUQwTlyQo',
    authDomain: 'thu-than-gioi.firebaseapp.com',
    projectId: 'thu-than-gioi',
    databaseURL: 'https://thu-than-gioi-default-rtdb.asia-southeast1.firebasedatabase.app',
    appId: '1:422450444342:web:95516a9cdf2f50c0f28097'
  };
  var FB_VER = '10.12.5', FB_BASE = 'https://www.gstatic.com/firebasejs/' + FB_VER + '/';
  var KLAST = 'ttg_acc_last', KNAME = 'ttg_acc_name', KLIVE = 'ttg_acc_live', KNICK = 'ttg_acc_nick_'; /* KHÔNG mang tiền tố ttg_moi_ nên 51-thu-moi.js không xóa */
  var ACC_MIN = 4, ACC_MAX = 16, PW_MIN = 6, PW_MAX = 32, NICK_MIN = 3, NICK_MAX = 16;
  var NICK_BAD = /admin|qtv|gamemaster|hethong|system|moderator|thuthangioi/;
  var auth = null, db = null, resolveReady, entered = false, busy = false;
  var API = window.TTGACC = { uid: '', nick: '', offline: false, ready: null, signOut: signOut, doiNick: doiNick, loiNick: loiNick };
  API.ready = new Promise(function (r) { resolveReady = r; });

  /* ---------- tiện ích ---------- */
  function $(id) { return document.getElementById(id); }
  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function lsDel(k) { try { localStorage.removeItem(k); } catch (e) {} }
  function normName(n) { return String(n || '').trim().replace(/\s+/g, ' '); }
  function keyOf(n) { return normName(n).toLowerCase(); }
  function nameOk(n) { return /^[\p{L}\p{N}_ ]{3,20}$/u.test(normName(n)); } /* chỉ cho ĐĂNG NHẬP: giữ tương thích tài khoản cũ */
  function accErr(n) {
    n = String(n || '').trim();
    if (!/^[A-Za-z0-9_]*$/.test(n)) return 'Tài khoản chỉ dùng a-z, 0-9 và _ (không dấu, không dấu cách).';
    if (n.length < ACC_MIN || n.length > ACC_MAX) return 'Tài khoản dài ' + ACC_MIN + '–' + ACC_MAX + ' ký tự.';
    return '';
  }
  function nickNorm(n) { return String(n || '').trim().replace(/\s+/g, ' '); }
  function nickKey(n) { return nickNorm(n).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/[^a-z0-9]/g, ''); }
  function loiNick(n) {
    n = nickNorm(n);
    if (n.length < NICK_MIN || n.length > NICK_MAX) return 'Biệt danh dài ' + NICK_MIN + '–' + NICK_MAX + ' ký tự.';
    if (!/^[\p{Script=Latin}0-9 ]+$/u.test(n)) return 'Biệt danh chỉ dùng chữ cái, số và dấu cách (không ký tự đặc biệt/emoji).';
    var k = nickKey(n);
    if (k.length < NICK_MIN) return 'Biệt danh cần ít nhất ' + NICK_MIN + ' chữ hoặc số.';
    if (NICK_BAD.test(k)) return 'Biệt danh này không được dùng.';
    return '';
  }
  function authErr(e) {
    var m = {
      'auth/invalid-credential': 'Sai tên hoặc mật khẩu.', 'auth/wrong-password': 'Sai tên hoặc mật khẩu.', 'auth/user-not-found': 'Sai tên hoặc mật khẩu.',
      'auth/invalid-login-credentials': 'Sai tên hoặc mật khẩu.',
      'auth/email-already-in-use': 'Tên này đã có người dùng.', 'auth/weak-password': 'Mật khẩu cần ít nhất 6 ký tự.',
      'auth/network-request-failed': 'Không kết nối được mạng.', 'auth/too-many-requests': 'Thử quá nhiều lần, hãy đợi một lát.',
      'auth/operation-not-allowed': 'Chưa bật đăng nhập Email/Mật khẩu trong Firebase.',
      'permission-denied': 'Chưa mở quyền hồ sơ/biệt danh trên máy chủ (xem FIRESTORE_RULES_MOI.txt).',
      'unavailable': 'Không kết nối được máy chủ, thử lại.',
      'resource-exhausted': 'Máy chủ đã hết lượt dùng trong ngày, hãy thử lại sau.'
    };
    return (e && m[e.code]) || 'Có lỗi, thử lại.';
  }
  function emailOf(n) { /* tên có dấu/khoảng trắng -> email giả hợp lệ (không gửi mail nào cả) */
    if (!(window.crypto && crypto.subtle)) return Promise.reject(new Error('nosubtle'));
    return crypto.subtle.digest('SHA-256', new TextEncoder().encode('ttg:' + keyOf(n))).then(function (b) {
      return 'u' + Array.from(new Uint8Array(b)).map(function (x) { return x.toString(16).padStart(2, '0'); }).join('').slice(0, 30) + '@thuthangioi.app';
    });
  }

  /* ---------- nạp Firebase (app + auth + firestore, bản compat) ---------- */
  function dang(src) { return !!document.querySelector('script[src*="' + src + '"]'); }
  function cho(cond, ms) { /* đợi điều kiện đúng (script khác đang nạp) tối đa ms */
    return new Promise(function (res) {
      var t0 = Date.now();
      (function p() { if (cond()) return res(true); if (Date.now() - t0 > ms) return res(false); setTimeout(p, 120); })();
    });
  }
  function napScript(file) {
    return new Promise(function (res) {
      var x = document.createElement('script');
      x.src = FB_BASE + file; x.onload = function () { res(true); }; x.onerror = function () { res(false); };
      document.head.appendChild(x);
    });
  }
  function napMot(file, cond) { /* nạp 1 file nếu chưa có; nếu file khác (118) đang nạp thì đợi nó */
    if (cond()) return Promise.resolve(true);
    if (dang(file)) return cho(cond, 15000);
    return napScript(file).then(function (ok) { return ok ? cho(cond, 3000) : false; });
  }
  function napFirebase() {
    return napMot('firebase-app-compat.js', function () { return !!window.firebase; }).then(function (ok) {
      if (!ok) return false;
      return napMot('firebase-auth-compat.js', function () { return !!(window.firebase && firebase.auth); });
    }).then(function (ok) {
      if (!ok) return false;
      return napMot('firebase-firestore-compat.js', function () { return !!(window.firebase && firebase.firestore); });
    }).then(function (ok) {
      if (!ok) return false;
      try {
        if (!(firebase.apps && firebase.apps.length)) firebase.initializeApp(FB_CONFIG);
        auth = firebase.auth(); db = firebase.firestore();
        try { return auth.setPersistence(firebase.auth.Auth.Persistence.LOCAL).then(function () { return true; }, function (e) { console.warn('[acc] setPersistence', e); return true; }); } catch (e2) {}
        return true;
      } catch (e) { console.warn('[acc] khởi tạo Firebase lỗi', e); return false; }
    });
  }

  /* ---------- CSS + bảng ---------- */
  function css() {
    if ($('ttg-acc-css')) return;
    var s = document.createElement('style'); s.id = 'ttg-acc-css';
    s.textContent =
      '#ttg-acc{position:fixed;inset:0;z-index:2147483600;display:none;align-items:center;justify-content:center;background:rgba(4,10,14,.9);padding:12px;box-sizing:border-box;font-family:"VT323",monospace;-webkit-tap-highlight-color:transparent}' +
      '#ttg-acc.show{display:flex}' +
      '#ttg-acc .bx{width:min(90vw,340px);max-height:92vh;overflow-y:auto;box-sizing:border-box;text-align:center;padding:12px 14px 14px;border:3px solid #f6c66a;background:#14272d;box-shadow:0 3px 0 0 #040a0e,0 0 0 2px #040a0e,inset 0 0 0 2px #78613a;color:#f5edcf}' +
      '#ttg-acc .t{font-size:30px;color:#f6c66a;text-shadow:1px 1px 0 #071116;line-height:1.1}' +
      '#ttg-acc .s{font-size:18px;color:#b7bda9;margin:2px 0 8px}' +
      '#ttg-acc input{display:block;width:100%;box-sizing:border-box;margin:6px 0;padding:7px 9px;font:inherit;font-size:20px;color:#f5edcf;background:#0b1a20;border:2px solid #78613a;outline:none;border-radius:0}' +
      '#ttg-acc input:focus{border-color:#72e4b0}' +
      '#ttg-acc button{font-family:inherit;font-size:20px;padding:7px 10px;margin:4px 0;width:100%;cursor:pointer;color:#14272d;background:#72e4b0;border:2px solid #040a0e;box-shadow:inset 0 -3px 0 #397858;border-radius:0}' +
      '#ttg-acc button.alt{background:#f6c66a;box-shadow:inset 0 -3px 0 #a07c28}' +
      '#ttg-acc button.dim{background:#3a4a50;color:#cfd6c4;box-shadow:inset 0 -3px 0 #232f33}' +
      '#ttg-acc button:disabled{opacity:.55;cursor:default}' +
      '#ttg-acc .row{display:flex;gap:8px}#ttg-acc .row button{flex:1}' +
      '#ttg-acc .m{min-height:22px;font-size:18px;color:#ff8a7a;margin:2px 0}' +
      '#ttg-acc .m.ok{color:#72e4b0}' +
      '#ttg-acc .n{font-size:16px;color:#97a091;line-height:1.15;margin-top:6px}' +
      '#ttg-acc .fr{position:relative;width:min(94vw,calc(76vh*1.3333),560px);aspect-ratio:4/3;background:center/100% 100% no-repeat;container-type:inline-size;flex:none}' +
      '#ttg-acc .fr input{position:absolute;box-sizing:border-box;left:33%;width:47%;height:9%;margin:0;padding:0 2%;border:0;outline:0;border-radius:0;background:#02224c;color:#9ff0ff;font:600 4.6cqw/1 system-ui,sans-serif}' +
      '#ttg-acc .fr input:placeholder-shown{background:transparent}#ttg-acc .fr input::placeholder{color:transparent}' +
      '#ttg-acc .fr input:-webkit-autofill{-webkit-box-shadow:0 0 0 100px #02224c inset;-webkit-text-fill-color:#9ff0ff}' +
      '#ttg-acc .fr .f1{top:35.8%}#ttg-acc .fr .f2{top:49.4%}' +
      '#ttg-acc .fr button{position:absolute;margin:0;padding:0;width:auto;background:transparent;border:0;box-shadow:none;border-radius:16px;top:61.8%;height:13.2%}' +
      '#ttg-acc .fr button:active{background:rgba(255,255,255,.22)}' +
      '#ttg-acc .fr .b1{left:18.3%;width:30.6%}#ttg-acc .fr .b2{left:51.2%;width:30.6%}' +
      '#ttg-acc .fr .m{position:absolute;left:0;right:0;top:100%;min-height:0;margin:0;font-size:4.4cqw;text-shadow:1px 1px 0 #040a0e}' +
      '#ttg-acc .fr .n{position:absolute;left:4%;right:4%;top:calc(100% + 6.4cqw);margin:0;font-size:3.3cqw;line-height:1.2}';
    document.head.appendChild(s);
  }
  function panel(html, raw) {
    css();
    var o = $('ttg-acc');
    if (!o) { o = document.createElement('div'); o.id = 'ttg-acc'; document.body.appendChild(o); }
    o.innerHTML = raw ? html : '<div class="bx">' + html + '</div>';
    o.classList.add('show');
    return o;
  }
  function dong() { var o = $('ttg-acc'); if (o) o.classList.remove('show'); }
  function msg(t, ok) { var m = $('acc-m'); if (m) { m.textContent = t || ''; m.className = 'm' + (ok ? ' ok' : ''); m.style.color = ''; } }

  function choBoot() { /* đợi màn chờ (#ttg-boot) tải xong (hiện "Chạm vào màn hình để vào") rồi mới hiện bảng đăng nhập; tối đa 60 giây */
    return new Promise(function (res) {
      var t0 = Date.now();
      (function p() { var b = $('ttg-boot'); if (!b || /\bready\b/.test(b.className) || /\bout\b/.test(b.className) || Date.now() - t0 > 60000) return res(); setTimeout(p, 100); })();
    });
  }
  function anhTruoc(urls, cb) { /* tải sẵn ảnh khung rồi mới vẽ bảng (không hiện bảng trơ khung); quá 8 giây vẫn vẽ */
    var n = urls.length, done = false, fin = function () { if (!done) { done = true; cb(); } };
    urls.forEach(function (u) { var im = new Image(); im.onload = im.onerror = function () { if (--n <= 0) fin(); }; im.src = u; });
    setTimeout(fin, 8000);
  }
  function khien(bat) { /* lớp trong suốt chặn chạm vào màn chờ trong lúc chưa đăng nhập */
    var k = $('ttg-acc-shield');
    if (bat && !k) { k = document.createElement('div'); k.id = 'ttg-acc-shield'; k.style.cssText = 'position:fixed;inset:0;z-index:2147483590;background:transparent'; document.body.appendChild(k); }
    else if (!bat && k) k.parentNode.removeChild(k);
  }
  function showLogin(thongBao) { anhTruoc(['game-moi/tai-khoan/khung-dang-nhap.webp?v=1'], function () { veLogin(thongBao); }); }
  function veLogin(thongBao) {
    panel('<div class="fr" style="background-image:url(game-moi/tai-khoan/khung-dang-nhap.webp?v=1)">' +
      '<input type="text" class="f1" id="acc-n" placeholder=" " maxlength="20" autocomplete="username" autocapitalize="off" spellcheck="false" aria-label="Tài khoản">' +
      '<input type="password" class="f2" id="acc-p" placeholder=" " autocomplete="current-password" aria-label="Mật khẩu">' +
      '<button class="b1" id="acc-reg" aria-label="Đăng ký"></button><button class="b2" id="acc-in" aria-label="Đăng nhập"></button>' +
      '<div class="m" id="acc-m"></div>' +
      '</div>', true);
    var mh = $('acc-m'); if (mh) { mh.textContent = 'Đăng ký mới: tài khoản ' + ACC_MIN + '–' + ACC_MAX + ' ký tự a-z, 0-9, _'; mh.style.color = '#b7bda9'; }
    function go(fn) {
      return function () {
        if (busy) return; busy = true;
        var b = [$('acc-in'), $('acc-reg')]; b.forEach(function (x) { x.disabled = true; });
        fn().catch(function (e) {
          msg(e && e.message === 'nosubtle' ? 'Trình duyệt cần https để kiểm tra mật khẩu.' : authErr(e));
        }).then(function () { busy = false; b.forEach(function (x) { if (x) x.disabled = false; }); });
      };
    }
    $('acc-in').onclick = go(doLogin); $('acc-reg').onclick = go(doRegister);
    [$('acc-n'), $('acc-p')].forEach(function (i) { i.addEventListener('keydown', function (e) { if (e.key === 'Enter') $('acc-in').click(); }); });
    try { var ln = lsGet(KNAME); if (ln && $('acc-n')) $('acc-n').value = ln; } catch (e) {}
    if (thongBao) msg(thongBao);
    setTimeout(function () { try { $('acc-n').focus(); } catch (e) {} }, 100);
  }

  function askNick(uid) { /* bắt buộc đặt biệt danh (tài khoản mới, hoặc tài khoản cũ chưa có) */
    return new Promise(function (res) {
      panel('<div class="t">Đặt biệt danh</div><div class="s">Tên hiển thị của nhân vật, chat & xếp hạng</div>' +
        '<input type="text" id="acc-k" placeholder="Biệt danh" maxlength="' + NICK_MAX + '" autocomplete="off" autocapitalize="words" spellcheck="false">' +
        '<div class="n" id="acc-c"></div><div class="m" id="acc-m"></div>' +
        '<button class="alt" id="acc-ok">Xác nhận</button><button class="dim" id="acc-out">Đăng xuất</button>' +
        '<div class="n">' + NICK_MIN + '–' + NICK_MAX + ' ký tự: chữ (có dấu được), số, dấu cách. Không được trùng người khác.</div>');
      var inp = $('acc-k'), ok = $('acc-ok');
      function cnt() { $('acc-c').textContent = nickNorm(inp.value).length + '/' + NICK_MAX; }
      cnt(); inp.oninput = function () { msg(''); cnt(); };
      inp.onkeydown = function (e) { if (e.key === 'Enter') ok.click(); };
      ok.onclick = function () {
        var n = nickNorm(inp.value), er = loiNick(n);
        if (er) { msg(er); return; }
        ok.disabled = true; msg('Đang kiểm tra...', true);
        claimNick(uid, n).then(function () { res(n); }).catch(function (e) {
          msg(e && e.message === 'taken' ? 'Biệt danh này đã có người dùng, chọn tên khác.'
            : e && e.code === 'permission-denied' ? 'Biệt danh vừa bị người khác lấy, hoặc chưa mở quyền trên máy chủ.'
            : 'Không kết nối được, thử lại.');
          ok.disabled = false;
        });
      };
      $('acc-out').onclick = function () { signOut(); };
      setTimeout(function () { try { inp.focus(); } catch (e) {} }, 100);
    });
  }

  /* ---------- biệt danh (Firestore) ---------- */
  function loadNick(uid) {
    return db.collection('profiles').doc(uid).get().then(function (sn) { return sn.exists && sn.data().nick ? String(sn.data().nick) : ''; });
  }
  function claimNick(uid, nick) {
    var key = nickKey(nick), nref = db.collection('nicks').doc(key);
    return nref.get().then(function (ex) {
      if (ex.exists && ex.data().uid !== uid) throw new Error('taken');
      var b = db.batch();
      if (!ex.exists) b.set(nref, { uid: uid, nick: nick });
      b.set(db.collection('profiles').doc(uid), { nick: nick, nickKey: key, t: firebase.firestore.FieldValue.serverTimestamp() });
      return b.commit();
    }).then(function () { try { return auth.currentUser.updateProfile({ displayName: nick }); } catch (e) {} });
  }
  function doiNick(nick) { /* đổi biệt danh: giữ chỗ tên mới rồi nhả tên cũ. MIỄN PHÍ (game cũ có thu xu, chưa chốt cho game mới) */
    nick = nickNorm(nick);
    var er = loiNick(nick);
    if (er) return Promise.reject(new Error(er));
    if (!db || !API.uid || API.offline) return Promise.reject(new Error('Cần kết nối máy chủ để đổi biệt danh.'));
    var uid = API.uid, oldKey = '';
    return db.collection('profiles').doc(uid).get().then(function (ps) {
      oldKey = ps.exists ? String(ps.data().nickKey || '') : '';
      return claimNick(uid, nick);
    }).then(function () {
      var nk = nickKey(nick);
      if (oldKey && oldKey !== nk) { try { db.collection('nicks').doc(oldKey).delete().catch(function (e) { console.warn('[acc] không nhả được tên cũ', e); }); } catch (e) {} }
      API.nick = nick; lsSet(KNICK + uid, nick); lsSet(KLAST, JSON.stringify({ uid: uid, nick: nick }));
      dongBoTen(nick);
      try { window.dispatchEvent(new CustomEvent('ttg-acc-nick', { detail: { nick: nick } })); } catch (e) {}
      return nick;
    });
  }
  function dongBoTen(nick) { /* tên nhân vật = biệt danh */
    if (!nick) return; /* chưa đặt biệt danh: không ghi tên rỗng */
    try {
      if (window.TTGNHANVAT && TTGNHANVAT.datTen) { if (!TTGNHANVAT.datTen(nick)) lsSet('ttg_moi_nhanvat_ten_v1', JSON.stringify(nick)); }
      else lsSet('ttg_moi_nhanvat_ten_v1', JSON.stringify(nick));
    } catch (e) {}
  }

  /* ---------- đăng nhập / đăng ký / đăng xuất ---------- */
  function doLogin() {
    var n = $('acc-n').value, pw = $('acc-p').value; msg('');
    if (!nameOk(n)) { msg('Tên 3–20 ký tự (chữ, số, gạch dưới, dấu cách).'); return Promise.resolve(); }
    if (!pw) { msg('Nhập mật khẩu.'); return Promise.resolve(); }
    return emailOf(n).then(function (em) { return auth.signInWithEmailAndPassword(em, pw); }).then(function (cr) { return vao(cr.user); });
  }
  function doRegister() {
    var n = $('acc-n').value, pw = $('acc-p').value; msg('');
    var ae = accErr(n); if (ae) { msg(ae); return Promise.resolve(); }
    if (pw.length < PW_MIN || pw.length > PW_MAX) { msg('Mật khẩu dài ' + PW_MIN + '–' + PW_MAX + ' ký tự.'); return Promise.resolve(); }
    if (pw.toLowerCase() === n.trim().toLowerCase()) { msg('Mật khẩu không được trùng tên tài khoản.'); return Promise.resolve(); }
    return emailOf(n).then(function (em) { return auth.createUserWithEmailAndPassword(em, pw); }).then(function (cr) { return vao(cr.user); });
  }
  function signOut() {
    lsDel(KLAST);
    var done = function () { try { location.reload(); } catch (e) {} };
    try { if (auth) { auth.signOut().then(done, done); return; } } catch (e) {}
    done();
  }

  /* ---------- vào game ---------- */
  function napVideo() { /* nạp video giới thiệu (và màn chờ) như luồng cũ */
    try { var s = document.createElement('script'); s.src = 'game-moi/85-video-gioi-thieu.js'; document.head.appendChild(s); } catch (e) {}
    try { var o = document.createElement('script'); o.src = 'game-moi/86c-online-chat.js?v=4'; document.head.appendChild(o); } catch (e) {} /* BƯỚC 5: online + chat chung (RTDB), lỗi cũng không ảnh hưởng game */
  }
  function tiep() { /* BƯỚC 3: đồng bộ đám mây (86b) TRƯỚC video. 'reload' = đã khôi phục dữ liệu và nạp lại trang -> không nạp video. Lỗi/thiếu 86b thì vào thẳng video để game không kẹt. */
    if (entered) return; entered = true;
    var xong3 = false, vd = function () { if (xong3) return; xong3 = true; napVideo(); };
    try {
      var s = document.createElement('script'); s.src = 'game-moi/86b-luu-dam-may.js?v=10';
      s.onload = function () {
        try {
          if (!window.TTGLUU) { vd(); return; }
          var tm = setTimeout(function () { try { TTGLUU.chan(); } catch (e) { vd(); } }, 20000); /* đồng bộ treo quá 20 giây: coi như mất mạng, KHÔNG vào game */
          TTGLUU.vao({ uid: API.uid, nick: API.nick, offline: API.offline }).then(function (r) { clearTimeout(tm); if (r !== 'reload' && r !== 'block') vd(); }, function () { clearTimeout(tm); vd(); });
        } catch (e) { vd(); }
      };
      s.onerror = vd; document.head.appendChild(s);
    } catch (e) { vd(); }
  }
  function xong(uid, nick, offline) {
    API.uid = uid; API.nick = nick; API.offline = !!offline;
    try { sessionStorage.setItem(KLIVE, '1'); } catch (e) {}
    dongBoTen(nick);
    dong(); khien(false);
    resolveReady({ uid: uid, nick: nick });
    try { window.dispatchEvent(new CustomEvent('ttg-acc-ready', { detail: { uid: uid, nick: nick } })); } catch (e) {}
    tiep();
  }
  function vao(u) { /* u = người dùng Firebase đã đăng nhập thật */
    try { var nn = $('acc-n'); if (nn && nn.value) lsSet(KNAME, nn.value.trim()); } catch (e) {}
    msg('Đang tải hồ sơ...', true);
    return loadNick(u.uid).then(function (nick) {
      /* KHÔNG hỏi biệt danh ở đây nữa: tài khoản mới (nick rỗng) sẽ đặt biệt danh ở màn Chọn nhân vật (64b-chon-nhan-vat.js -> TTGACC.doiNick) */
      nick = nick || '';
      if (nick) { lsSet(KNICK + u.uid, nick); lsSet(KLAST, JSON.stringify({ uid: u.uid, nick: nick })); } else { lsSet(KLAST, JSON.stringify({ uid: u.uid, nick: '' })); }
      xong(u.uid, nick, false);
    });
  }
  function vaoNgoaiTuyen(lyDo) { /* game online: KHÔNG cho vào khi mất mạng/không nạp được máy chủ */
    console.warn('[acc] cần mạng:', lyDo);
    panel('<div class="t">Thú Thần Giới</div><div class="s">Cần có mạng để chơi</div>' +
      '<div class="n">Không kết nối được máy chủ. Hãy kiểm tra mạng rồi thử lại.</div>' +
      '<button class="alt" id="acc-re">Thử lại</button>');
    $('acc-re').onclick = function () { try { location.reload(); } catch (e) {} };
  }

  function chay() {
    khien(true);
    napFirebase().then(function (ok) { return choBoot().then(function () { return ok; }); }).then(function (ok) {
      if (!ok) { vaoNgoaiTuyen('không nạp được Firebase'); return; }
      var timer = setTimeout(function () { if (!entered && !busy) showLogin(); }, 8000);
      /* MỖI LẦN MỞ APP phải đăng nhập lại: sessionStorage chỉ sống trong 1 lần mở app (qua các lần nạp lại trang do khôi phục dữ liệu vẫn còn). Chưa có cờ = vừa mở app -> đăng xuất phiên cũ rồi hiện bảng đăng nhập. */
      var moi = true; try { moi = sessionStorage.getItem(KLIVE) !== '1'; } catch (e) {}
      (moi ? auth.signOut().catch(function () {}) : Promise.resolve()).then(function () { lang(); });
      function lang() {
      auth.onAuthStateChanged(function (u) {
        clearTimeout(timer);
        if (u && !u.isAnonymous) {
          if (entered || busy) return; /* đang đăng nhập bằng nút: để luồng nút lo */
          busy = true;
          vao(u).catch(function (e) {
            busy = false; console.warn('[acc] vào game lỗi', e);
            showLogin(authErr(e));
          });
          return;
        }
        if (u && u.isAnonymous) { try { auth.signOut(); } catch (e) {} return; } /* bỏ phiên ẩn danh cũ; lần gọi kế (u = null) sẽ hiện bảng đăng nhập */
        if (!entered && !busy) showLogin();
      });
      }
    }).catch(function (e) { console.warn('[acc]', e); vaoNgoaiTuyen('lỗi ' + (e && e.message)); });
  }
  /* Thanh trạng thái trắng đè màn hình: bàn phím hiện lúc nhập tên/mật khẩu làm app thoát chế độ toàn màn hình (Android). Khi phát hiện khung nhìn thấp hơn màn hình (chỉ ở bản đã cài, đang ngang)
     thì xin lại toàn màn hình ở lần chạm kế tiếp (cần cử chỉ người dùng). Tối đa 1 lần / 3 giây. */
  var fsAt = 0;
  function fsFix() {
    try {
      if (document.fullscreenElement || window.innerWidth < window.innerHeight) return;
      var app = matchMedia('(display-mode: fullscreen)').matches || matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
      if (!app || window.innerHeight >= Math.min(screen.width, screen.height) - 16) return;
      if (Date.now() - fsAt < 3000) return; fsAt = Date.now();
      var el = document.documentElement, f = el.requestFullscreen || el.webkitRequestFullscreen;
      if (f) { var r = f.call(el, { navigationUI: 'hide' }); if (r && r.catch) r.catch(function () {}); }
    } catch (e) {}
  }
  ['touchend', 'click'].forEach(function (ev) { document.addEventListener(ev, function () { setTimeout(fsFix, 80); }, true); });
  document.addEventListener('focusout', function () { setTimeout(fsFix, 400); }, true);
  try { chay(); } catch (e) { console.warn('[acc]', e); vaoNgoaiTuyen('lỗi khởi động'); }
})();
