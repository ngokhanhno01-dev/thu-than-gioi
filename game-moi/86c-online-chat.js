/* 86c-online-chat.js - ONLINE (số người đang chơi) + CHAT CHUNG + lastSeen cho game-moi (Firebase REALTIME DATABASE). BƯỚC 5 của PROMPT_DANG_NHAP_LUU_DAM_MAY.md.
   Chuyển từ 20-online.js của bản cũ (main). Do 86-dang-nhap.js nạp cùng lúc với video giới thiệu (sau khi đăng nhập + đồng bộ đám mây xong). BẮT BUỘC đăng nhập nên KHÔNG có khách.
   - presence/{uid} = {name,t}: tự xóa khi đóng game/mất mạng (onDisconnect). Số online = số mục presence. lastSeen/{uid}: lần cuối hoạt động.
   - Giới hạn MAX_ONLINE người cùng lúc (gói Spark: 100 kết nối RTDB cùng lúc): người vào sau thấy "Server đang đầy", NGẮT kết nối trong lúc chờ (để không chiếm kết nối) và tự thử lại.
   - chat/{uid} = {name,text,t}: chỉ giữ tin mới nhất của mỗi người; cách nhau tối thiểu COOLDOWN_MS (luật máy chủ cũng chặn). Chỉ hiện tin từ lúc vào game.
   - Tên hiển thị = biệt danh tài khoản (TTGACC.nick), đổi biệt danh thì cập nhật ngay (sự kiện 'ttg-acc-nick').
   - Nút 💬 nổi, mặc định ở góc phải-dưới khung sảnh (index.html xuất window.TTGKHUNG), KÉO được (vị trí nhớ trong localStorage 'ttg_ol_pos', theo máy); chỉ hiện ở sảnh, vào trận/màn khác thì ẩn. Số xanh = số người online, số đỏ = tin chưa đọc.
   - Presence của Tháp (thapPres trong 118-thap-thi-luyen.js) giữ RIÊNG, nhưng dùng chung uid + biệt danh đăng nhập.
   Luật RTDB: presence/chat/lastSeen đã có (RTDB_RULES_V3.json ở nhánh main, V4 trên Firebase), KHÔNG đổi.
   API: window.TTGNET = { blocked(), offset(), online(), setName(n), toggle(v) }.
   CHƯA CHẠY THỬ (không chạy được game trong môi trường làm việc). */
(function () {
  'use strict';
  if (window.TTGNET) return;
  var MAX_ONLINE = 80;       /* tối đa người cùng lúc (Spark = 100 kết nối; chừa chỗ cho quản trị/tab phụ) */
  var RETRY_MS = 20000;      /* server đầy: tự thử vào lại mỗi 20 giây */
  var CHAT_LIMIT = 50, MAX_LEN = 200, COOLDOWN_MS = 10000;
  var DB_JS = 'https://www.gstatic.com/firebasejs/10.12.5/firebase-database-compat.js';

  var rdb = null, me = null, joinAt = Date.now(), offset = 0, joined = false, full = false, joining = false, retryT = 0, rT = 0;
  var presRef = null, lastRef = null, unsubChat = null, lastSend = 0, open = false, unread = 0, firstSnap = true, online = null, list = [];
  var ONL = {}, onlN = 0;

  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function SVR() { return firebase.database.ServerValue.TIMESTAMP; }
  function permErr(e) { return !!(e && String(e.code || e.message).toLowerCase().indexOf('permission') >= 0); }

  /* ---------- CSS ---------- */
  function css() {
    if ($('ol-css')) return;
    var s = document.createElement('style'); s.id = 'ol-css';
    s.textContent =
      'body.ttg-tran #ol-chat{display:none!important}' +
      '#ol-fab{position:fixed;left:0;top:0;z-index:6;display:none;width:var(--sz,40px);height:var(--sz,40px);box-sizing:border-box;margin:0;padding:0;font-size:calc(var(--sz,40px)*.58);line-height:1;color:#f5edcf;background:rgba(20,39,45,.9);border:2px solid #f6c66a;border-radius:50%;box-shadow:0 2px 0 #040a0e;align-items:center;justify-content:center;cursor:grab;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent}' +
      '#ol-fab.drag{cursor:grabbing;opacity:.85}' +
      '#ol-chat.off{display:none!important}' +
      '#ol-fab #ol-n{position:absolute;right:-5px;bottom:-5px;min-width:16px;padding:0 3px;font:normal 15px/16px "VT323",monospace;text-align:center;color:#72e4b0;background:#071116;border:1px solid #397858;border-radius:8px}' +
      '#ol-fab b{display:none;position:absolute;top:-7px;right:-6px;min-width:18px;padding:0 4px;font:normal 16px/18px "VT323",monospace;text-align:center;color:#fff;background:#e34e48;border:2px solid #040a0e;border-radius:9px}' +
      '#ol-fab.has b{display:block}' +
      '#ol-chat{position:fixed;right:8px;bottom:calc(70px + env(safe-area-inset-bottom,0px));z-index:90;width:min(94vw,340px);height:min(56vh,380px);display:none;flex-direction:column;box-sizing:border-box;border:3px solid #f6c66a;background-color:#14272d;background-image:repeating-conic-gradient(#1a3335 0 25%,#12262e 0 50%);background-size:4px 4px;box-shadow:0 3px 0 0 #040a0e,0 0 0 2px #040a0e,inset 0 0 0 2px #78613a;color:#f5edcf;font-family:"VT323",monospace}' +
      '#ol-chat.show{display:flex}' +
      '#ol-chat .h{display:flex;justify-content:space-between;align-items:center;padding:4px 8px;border-bottom:2px solid #78613a;font-size:22px;color:#f6c66a;text-shadow:1px 1px 0 #071116}' +
      '#ol-chat .h span{font-size:17px;color:#72e4b0;margin-left:6px;text-shadow:none}' +
      '#ol-chat .h button{margin:0;padding:0 8px;font:inherit;font-size:20px;line-height:1.1;cursor:pointer;color:#f5edcf;background:#3b4a4f;border:2px solid #040a0e;box-shadow:inset 0 -2px 0 #232e32;border-radius:0}' +
      '#ol-msgs{flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain;padding:5px 8px;font-size:19px;line-height:1.15;word-break:break-word}' +
      '#ol-msgs div{margin:0 0 3px}#ol-msgs .t{color:#78864f;font-size:15px;margin-right:4px}#ol-msgs .n{color:#f6c66a}#ol-msgs .me .n{color:#72e4b0}#ol-msgs .sys{color:#b7bda9;text-align:center}#ol-msgs .tx{color:#f5edcf}' +
      '#ol-form{display:flex;gap:4px;padding:5px;border-top:2px solid #78613a;margin:0}' +
      '#ol-in{flex:1;min-width:0;margin:0;padding:4px 7px;font:inherit;font-size:19px;color:#f5edcf;background:#0b1a20;border:2px solid #78613a;outline:none;border-radius:0}#ol-in:focus{border-color:#72e4b0}#ol-in:disabled{opacity:.6}' +
      '#ol-send{margin:0;padding:2px 10px;font:inherit;font-size:20px;cursor:pointer;color:#14272d;background:#72e4b0;border:2px solid #040a0e;box-shadow:inset 0 -3px 0 #397858;border-radius:0}#ol-send:disabled{opacity:.5}' +
      '#ol-full{position:fixed;inset:0;z-index:2147483400;display:none;align-items:center;justify-content:center;background:rgba(5,12,16,.95);font-family:"VT323",monospace}' +
      '#ol-full .bx{width:min(88vw,340px);padding:16px;text-align:center;border:3px solid #f6c66a;background:#14272d;box-shadow:0 3px 0 0 #040a0e}' +
      '#ol-full .t{font-size:26px;color:#f6c66a;margin-bottom:8px}#ol-full .s{font-size:19px;color:#f5edcf;line-height:1.25;margin-bottom:12px}' +
      '#ol-full button{margin:0;padding:3px 14px;font:inherit;font-size:20px;cursor:pointer;color:#14272d;background:#72e4b0;border:2px solid #040a0e;box-shadow:inset 0 -3px 0 #397858;border-radius:0}';
    document.head.appendChild(s);
  }

  /* ---------- số người online ---------- */
  function setCount(n) {
    online = n;
    var c = $('ol-n'); if (c) c.textContent = n == null ? '?' : String(n);
    var h = $('ol-hc'); if (h) h.textContent = (n == null ? '?' : n) + ' online';
  }
  function watchPresence() {
    var r = rdb.ref('presence');
    r.on('child_added', function (s) { if (!ONL[s.key]) { ONL[s.key] = 1; onlN++; } setCount(onlN); }, function (e) { console.warn('[online] watch', e); setCount(null); });
    r.on('child_removed', function (s) { if (ONL[s.key]) { delete ONL[s.key]; onlN--; } setCount(onlN); });
  }

  /* ---------- chiếm chỗ (presence) + tự nhả khi đóng game / mất mạng ---------- */
  function claim() {
    presRef = rdb.ref('presence/' + me.uid); lastRef = rdb.ref('lastSeen/' + me.uid);
    return Promise.all([presRef.onDisconnect().remove(), lastRef.onDisconnect().set(SVR())])
      .then(function () { return presRef.set({ name: me.name, t: SVR() }); })
      .then(function () { joined = true; return true; })
      .catch(function (e) { console.warn('[online] claim (luật RTDB?)', e); return false; });
  }
  function joinCheck() {
    if (joining || !rdb || !me) return; joining = true;
    rdb.ref('presence').once('value').then(function (sn) {
      if (!sn.hasChild(me.uid) && sn.numChildren() >= MAX_ONLINE) { setFull(true, sn.numChildren()); return; }
      setFull(false); return claim();
    }).catch(function (e) { console.warn('[online] join', e); setFull(false); }).then(function () { joining = false; });
  }
  function retry() { clearTimeout(retryT); try { rdb.goOnline(); } catch (e) {} joinCheck(); }
  function setFull(v, n) {
    full = v; var o = $('ol-full');
    if (v) {
      if (!o) {
        o = document.createElement('div'); o.id = 'ol-full';
        o.innerHTML = '<div class="bx"><div class="t">🚫 Server đang đầy</div><div class="s" id="ol-full-s"></div><button type="button" id="ol-full-b">Thử lại ngay</button></div>';
        document.body.appendChild(o); $('ol-full-b').onclick = retry;
      }
      $('ol-full-s').textContent = 'Đã có ' + n + '/' + MAX_ONLINE + ' người chơi. Game tự thử lại mỗi ' + (RETRY_MS / 1000) + ' giây, bạn cứ để màn hình này mở. Tiến trình của bạn vẫn an toàn trên đám mây.';
      o.style.display = 'flex'; clearTimeout(retryT);
      try { rdb.goOffline(); } catch (e) {}      /* đang chờ thì nhả kết nối để người khác còn chỗ (Spark giới hạn 100 kết nối) */
      retryT = setTimeout(retry, RETRY_MS);
    } else { if (o) o.style.display = 'none'; clearTimeout(retryT); }
  }

  /* ---------- giao diện chat ---------- */
  var POSK = 'ttg_ol_pos', posUser = null, drag = null, szF = 40;
  try { posUser = JSON.parse(localStorage.getItem(POSK) || 'null'); } catch (e) { posUser = null; }
  function kep(x, y) { return [Math.max(0, Math.min(window.innerWidth - szF, x)), Math.max(0, Math.min(window.innerHeight - szF, y))]; }
  function dat(f, x, y) { var c = kep(x, y); f.style.left = Math.round(c[0]) + 'px'; f.style.top = Math.round(c[1]) + 'px'; return c; }
  function gan() { /* nút 💬 nổi: mặc định ở góc phải-dưới khung sảnh, KÉO được, vị trí nhớ theo máy */
    if ($('ol-fab')) return;
    var f = document.createElement('button'); f.type = 'button'; f.id = 'ol-fab'; f.title = 'Chat chung (kéo để di chuyển)';
    f.innerHTML = '💬<i id="ol-n">' + (online == null ? '…' : online) + '</i><b>0</b>';
    f.addEventListener('pointerdown', function (e) {
      try { f.setPointerCapture(e.pointerId); } catch (x) {}
      var r = f.getBoundingClientRect(); drag = { id: e.pointerId, sx: e.clientX, sy: e.clientY, ox: r.left, oy: r.top, moved: false };
    });
    f.addEventListener('pointermove', function (e) {
      if (!drag || e.pointerId !== drag.id) return;
      var dx = e.clientX - drag.sx, dy = e.clientY - drag.sy;
      if (!drag.moved && Math.abs(dx) + Math.abs(dy) < 8) return;
      drag.moved = true; f.classList.add('drag'); dat(f, drag.ox + dx, drag.oy + dy); e.preventDefault();
    });
    function xong(e, huy) {
      if (!drag || e.pointerId !== drag.id) return;
      var d = drag; drag = null; f.classList.remove('drag');
      if (d.moved) { var r = f.getBoundingClientRect(); posUser = { x: r.left / window.innerWidth, y: r.top / window.innerHeight }; try { localStorage.setItem(POSK, JSON.stringify(posUser)); } catch (x) {} }
      else if (!huy) toggle();
    }
    f.addEventListener('pointerup', function (e) { xong(e, false); });
    f.addEventListener('pointercancel', function (e) { xong(e, true); });
    document.body.appendChild(f);
  }
  function viTri() { /* chỉ hiện ở sảnh (drawExp đang chạy, giống thanh nút tài khoản); vào trận/màn khác thì ẩn nút + khung chat */
    var f = $('ol-fab'), c = $('ol-chat'); if (!f) return;
    var p = window.TTGEXPPOS, cv = $('g'), K = window.TTGKHUNG, now = performance.now();
    var lobby = !!(p && cv && now - p.at < 400 && !document.body.classList.contains('ttg-tran'));
    if (!lobby) { if (f.style.display !== 'none') f.style.display = 'none'; if (c) c.classList.add('off'); return; }
    if (c) c.classList.remove('off');
    szF = Math.max(36, Math.min(46, Math.round(p.s * 140 * p.k)));
    f.style.setProperty('--sz', szF + 'px'); if (f.style.display !== 'flex') f.style.display = 'flex';
    if (drag) return;
    var x, y;
    if (posUser) { x = posUser.x * window.innerWidth; y = posUser.y * window.innerHeight; }
    else if (K && now - K.at < 400) { var r = cv.getBoundingClientRect(); x = r.left + K.r * K.k - szF - 8; y = Math.max(r.top, 0) + K.b * K.k - szF - 8; }
    else { x = window.innerWidth - szF - 8; y = window.innerHeight * 0.5; }
    dat(f, x, y);
  }
  function buildChat() {
    if ($('ol-chat')) return;
    var p = document.createElement('div'); p.id = 'ol-chat';
    p.innerHTML = '<div class="h"><div>💬 Chat chung<span id="ol-hc"></span></div><button type="button" id="ol-x" title="Đóng">✕</button></div>' +
      '<div id="ol-msgs"><div class="sys">Đang tải tin nhắn...</div></div>' +
      '<form id="ol-form" autocomplete="off"><input id="ol-in" type="text" maxlength="' + MAX_LEN + '" placeholder="Nhập tin nhắn..." autocomplete="off" enterkeyhint="send"><button type="submit" id="ol-send">Gửi</button></form>';
    document.body.appendChild(p);
    $('ol-x').onclick = function () { toggle(false); };
    $('ol-form').onsubmit = function (e) { e.preventDefault(); send(); };
    p.addEventListener('keydown', function (e) { e.stopPropagation(); if (e.key === 'Escape') toggle(false); }); /* gõ chữ không kích hoạt phím tắt của game */
    p.addEventListener('keyup', function (e) { e.stopPropagation(); });
    if (online != null) setCount(online);
  }
  function toggle(v) {
    open = v === undefined ? !open : !!v;
    var p = $('ol-chat'); if (!p) return;
    p.classList.toggle('show', open);
    if (open) { unread = 0; badge(); var m = $('ol-msgs'); m.scrollTop = m.scrollHeight; setTimeout(function () { try { $('ol-in').focus(); } catch (e) {} }, 50); }
  }
  function badge() { var f = $('ol-fab'); if (!f) return; f.classList.toggle('has', unread > 0); f.querySelector('b').textContent = unread > 99 ? '99+' : String(unread); }
  function fmtT(ms) { var d = new Date(ms); return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); }
  function tOf(x) { return (+x.t) || (Date.now() + offset); }
  function render(items) {
    var m = $('ol-msgs'); if (!m) return;
    var near = m.scrollHeight - m.scrollTop - m.clientHeight < 60;
    m.innerHTML = '';
    if (!items.length) { m.innerHTML = '<div class="sys">Chưa có tin nhắn mới. Hãy nói lời chào!</div>'; return; }
    items.forEach(function (it) {
      var x = it.x, row = document.createElement('div'); if (me && x.uid === me.uid) row.className = 'me';
      row.innerHTML = '<span class="t">' + fmtT(tOf(x) - offset) + '</span><span class="n">' + esc(x.name || 'Ẩn danh') + ':</span> <span class="tx">' + esc(x.text || '') + '</span>';
      m.appendChild(row);
    });
    if (near || (open && firstSnap)) m.scrollTop = m.scrollHeight;
  }
  function schedRender() {
    if (rT) return;
    rT = setTimeout(function () { rT = 0; list.sort(function (a, b) { return tOf(a.x) - tOf(b.x); }); if (list.length > CHAT_LIMIT) list = list.slice(-CHAT_LIMIT); render(list); }, 40);
  }
  function listenChat() {
    if (unsubChat) unsubChat(); firstSnap = true; list = [];
    /* chat/{uid} = tin MỚI NHẤT của người đó (ghi đè tin cũ); máy này tự giữ danh sách tin nhận được. Chỉ lấy tin từ lúc vào game (giờ máy chủ). */
    var q = rdb.ref('chat').orderByChild('t').startAt(joinAt + offset).limitToLast(CHAT_LIMIT);
    function put(s) {
      var v = s.val() || {}, x = { uid: s.key, name: v.name, text: v.text, t: v.t };
      list = list.filter(function (i) { return !(i.x.uid === x.uid && Math.abs(tOf(i.x) - tOf(x)) < 3000); }); /* cùng người, cách <3 giây = cùng 1 tin (giờ ước tính -> giờ máy chủ) */
      list.push({ x: x }); schedRender(); return x;
    }
    function onNew(s) { var x = put(s); if (!firstSnap && !open && x.uid !== me.uid) { unread++; badge(); } }
    function onErr(e) {
      console.warn('[chat]', e);
      var m = $('ol-msgs'); if (m) m.innerHTML = '<div class="sys">' + (permErr(e) ? 'Chưa mở quyền chat trên máy chủ.' : 'Không tải được chat (mất mạng?).') + '</div>';
    }
    q.on('child_added', onNew, onErr);
    q.on('child_changed', onNew, function () {});
    q.once('value', function () { firstSnap = false; schedRender(); }, function () {});
    unsubChat = function () { try { q.off(); } catch (e) {} };
  }
  function flash(t) {
    var m = $('ol-msgs'); if (!m) return;
    var d = document.createElement('div'); d.className = 'sys'; d.textContent = t; m.appendChild(d); m.scrollTop = m.scrollHeight; setTimeout(function () { d.remove(); }, 2500);
  }
  function send() {
    if (!me || !rdb || full) return;
    var i = $('ol-in'), text = i.value.replace(/\s+/g, ' ').trim().slice(0, MAX_LEN); if (!text) return;
    var now = Date.now(), wait = COOLDOWN_MS - (now - lastSend);
    if (wait > 0) { flash('Chờ ' + Math.ceil(wait / 1000) + ' giây nữa mới gửi được nhé...'); return; }
    lastSend = now; i.value = '';
    rdb.ref('chat/' + me.uid).set({ name: me.name, text: text, t: SVR() }).catch(function (e) {
      console.warn('[chat] send', e); i.value = text; lastSend = 0;
      flash(permErr(e) ? 'Không gửi được (gửi quá nhanh hoặc chưa mở luật chat).' : 'Gửi lỗi, thử lại.');
    });
  }

  /* ---------- khởi động ---------- */
  function setName(n) {
    n = String(n || '').slice(0, 20); if (!me || !n) return;
    me.name = n; if (joined && presRef) presRef.set({ name: n, t: SVR() }).catch(function () {});
  }
  function start(acc) {
    me = { uid: acc.uid, name: String(acc.nick || (window.TTGACC && TTGACC.nick) || 'Người chơi').slice(0, 20) }; joinAt = Date.now();
    try { rdb = firebase.database(); } catch (e) { console.warn('[online] thiếu firebase-database hoặc databaseURL', e); return; }
    css(); buildChat();
    gan(); setInterval(viTri, 300); viTri();
    watchPresence();
    rdb.ref('.info/serverTimeOffset').once('value').then(function (s) { offset = +s.val() || 0; }).catch(function () {}).then(listenChat);
    rdb.ref('.info/connected').on('value', function (s) { if (s.val() === true) joinCheck(); }); /* kết nối (lại) -> vào chỗ */
    window.addEventListener('pagehide', function () { try { rdb.goOffline(); } catch (e) {} });  /* đóng trang -> nhả chỗ ngay */
    window.addEventListener('pageshow', function () { if (!full) { try { rdb.goOnline(); } catch (e) {} } });
    window.addEventListener('ttg-acc-nick', function (e) { setName(e && e.detail && e.detail.nick); });
  }
  function napDb(cb) {
    var n = 0;
    if (!(window.firebase && firebase.database) && !document.querySelector('script[src="' + DB_JS + '"]')) {
      var s = document.createElement('script'); s.src = DB_JS; s.onerror = function () { console.warn('[online] không nạp được firebase-database'); }; document.head.appendChild(s);
    }
    (function chk() {
      if (window.firebase && firebase.database) return cb(true);
      if (++n > 60) return cb(false);
      setTimeout(chk, 500);
    })();
  }

  window.TTGNET = {
    blocked: function () { return full; },
    offset: function () { return offset; },
    online: function () { return online; },
    setName: setName,
    toggle: toggle
  };
  try {
    var A = window.TTGACC;
    if (A && A.ready) A.ready.then(function (a) {
      if (!a || !a.uid || A.offline) return;
      napDb(function (ok) { if (ok) start(a); });
    });
  } catch (e) { console.warn('[online]', e); }
})();
