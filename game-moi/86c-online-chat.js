/* 86c-online-chat.js - ONLINE (số người đang chơi) + CHAT CHUNG + lastSeen cho game-moi (Firebase REALTIME DATABASE). BƯỚC 5 của PROMPT_DANG_NHAP_LUU_DAM_MAY.md.
   Chuyển từ 20-online.js của bản cũ (main). Do 86-dang-nhap.js nạp cùng lúc với video giới thiệu (sau khi đăng nhập + đồng bộ đám mây xong). BẮT BUỘC đăng nhập nên KHÔNG có khách.
   - presence/{uid} = {name,t}: tự xóa khi đóng game/mất mạng (onDisconnect). Số online = số mục presence CÒN SỐNG (t trong vòng STALE_MS; máy ghi lại t mỗi BEAT_MS). Mục "ma" (máy tắt đột ngột, onDisconnect không chạy) không được đếm. lastSeen/{uid}: lần cuối hoạt động.
   - Giới hạn MAX_ONLINE người cùng lúc (gói Spark: 100 kết nối RTDB cùng lúc): người vào sau thấy "Server đang đầy", NGẮT kết nối trong lúc chờ (để không chiếm kết nối) và tự thử lại.
   - chat/{uid} = {name,text,t}: chỉ giữ tin mới nhất của mỗi người; cách nhau tối thiểu COOLDOWN_MS (luật máy chủ cũng chặn). Chỉ hiện tin từ lúc vào game.
   - Tên hiển thị = biệt danh tài khoản (TTGACC.nick), đổi biệt danh thì cập nhật ngay (sự kiện 'ttg-acc-nick').
   - Nút chat nổi (icon game-moi/chat/icon.webp; khung game-moi/chat/khung.webp đã xóa số online + tin mẫu, chữ thật đặt đè lên), mặc định ở góc phải-dưới khung sảnh (index.html xuất window.TTGKHUNGPOS), KÉO được (vị trí nhớ trong localStorage 'ttg_ol_pos', theo máy); chỉ hiện ở sảnh, vào trận/màn khác thì ẩn. Số xanh = số người online, số đỏ = tin chưa đọc.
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
  var BEAT_MS = 30000, STALE_MS = 150000; /* nhịp sống 30s ghi lại presence.t; mục có t cũ hơn 150s coi là "ma" (máy tắt đột ngột, onDisconnect không chạy) -> KHÔNG đếm */
  var DB_JS = 'https://www.gstatic.com/firebasejs/10.12.5/firebase-database-compat.js';

  var rdb = null, me = null, joinAt = Date.now(), offset = 0, joined = false, full = false, joining = false, retryT = 0, rT = 0;
  var presRef = null, lastRef = null, unsubChat = null, lastSend = 0, open = false, unread = 0, firstSnap = true, online = null, list = [];
  var ONL = {}, beatT = 0;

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
      '#ol-fab{position:fixed;left:0;top:0;z-index:6;display:none;width:var(--sz,48px);height:var(--sz,48px);box-sizing:border-box;margin:0;padding:0;background:url(game-moi/chat/icon.webp?v=1) center/contain no-repeat;border:0;border-radius:50%;filter:drop-shadow(0 2px 0 rgba(4,10,14,.9));cursor:grab;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent}' +
      '#ol-fab.drag{cursor:grabbing;opacity:.85}' +
      '#ol-chat.off{display:none!important}' +
      '#ol-fab #ol-n{position:absolute;right:-4px;bottom:-4px;min-width:16px;padding:0 3px;font:normal 15px/16px "VT323",monospace;text-align:center;color:#72e4b0;background:#071116;border:1px solid #397858;border-radius:8px}' +
      '#ol-fab b{display:none;position:absolute;top:-4px;right:-4px;min-width:18px;padding:0 4px;font:normal 16px/18px "VT323",monospace;text-align:center;color:#fff;background:#e34e48;border:2px solid #040a0e;border-radius:9px}' +
      '#ol-fab.has b{display:block}' +
      '#ol-chat{position:fixed;right:6px;bottom:calc(60px + env(safe-area-inset-bottom,0px));z-index:90;width:min(96vw,calc(62vh*1.3333),540px);aspect-ratio:1448/1086;display:none;box-sizing:border-box;container-type:inline-size;background:url(game-moi/chat/khung.webp?v=1) center/100% 100% no-repeat;color:#f5edcf;font-family:"VT323",monospace}' +
      '#ol-chat.show{display:block}' +
      '#ol-chat>*{position:absolute;box-sizing:border-box;margin:0}' +
      '#ol-hc{left:56.5%;top:15.5%;width:18%;height:9.5%;display:flex;align-items:center;font-size:4.6cqw;line-height:1;color:#46e85a;text-shadow:0 .4cqw 0 #04210a,.3cqw 0 0 #04210a,-.3cqw 0 0 #04210a;white-space:nowrap}' +
      '#ol-x{left:83.4%;top:14.4%;width:8.2%;height:10.4%;padding:0;background:transparent;border:0;border-radius:0;cursor:pointer;-webkit-tap-highlight-color:transparent}' +
      '#ol-msgs{left:9.6%;top:30.5%;width:80.8%;height:44%;overflow-y:auto;overscroll-behavior:contain;padding:1cqw 1.5cqw;font-size:4.4cqw;line-height:1.1;word-break:break-word;scrollbar-width:thin;scrollbar-color:#c99a3a transparent}' +
      '#ol-msgs div{margin:0 0 .6cqw}#ol-msgs .t{color:#d9d9e0;font-size:4.3cqw;margin-right:1.6cqw}#ol-msgs .n{color:#ffd23a}#ol-msgs .me .n{color:#72e4b0}#ol-msgs .sys{color:#b7c6dc;text-align:center}#ol-msgs .tx{color:#fff}#ol-msgs .dh{display:inline-block;height:6.2cqw;vertical-align:middle;margin:-1cqw 1.2cqw 0 0}#ol-msgs .dh img{height:100%;width:auto;display:block}' +
      '#ol-form{left:0;top:0;width:100%;height:100%;pointer-events:none}' +
      '#ol-in{position:absolute;left:9.6%;top:79%;width:61.5%;height:9%;margin:0;padding:0 1.5cqw;font:inherit;font-size:4.6cqw;color:#9ff4ff;background:transparent;border:0;outline:none;border-radius:0;pointer-events:auto}#ol-in::placeholder{color:#35c9e8;opacity:.85;font-style:italic}#ol-in:disabled{opacity:.6}' +
      '#ol-send{position:absolute;left:74.4%;top:79%;width:17.6%;height:10%;margin:0;padding:0;background:transparent;border:0;border-radius:0;cursor:pointer;pointer-events:auto;-webkit-tap-highlight-color:transparent;color:transparent;font-size:0}#ol-send:disabled{opacity:.5}' +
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
  function fresh(t) { return !t || (Date.now() + offset) - (+t) < STALE_MS; } /* t trống (đang chờ giờ máy chủ) = mới ghi = còn sống */
  function recount() { var n = 0, k; for (k in ONL) if (fresh(ONL[k])) n++; setCount(n); return n; }
  function watchPresence() {
    var r = rdb.ref('presence');
    function up(s) { var v = s.val() || {}; ONL[s.key] = +v.t || 0; recount(); }
    r.on('child_added', up, function (e) { console.warn('[online] watch', e); setCount(null); });
    r.on('child_changed', up, function () {});
    r.on('child_removed', function (s) { delete ONL[s.key]; recount(); });
    setInterval(recount, 30000); /* mục không còn nhịp sống tự rơi khỏi số đếm dù không có sự kiện */
  }
  function beat() { /* nhịp sống: làm mới presence.t để máy khác biết mình còn online */
    clearInterval(beatT);
    beatT = setInterval(function () { if (joined && presRef && !full && me) presRef.set({ name: me.name, t: SVR() }).catch(function () {}); }, BEAT_MS);
  }

  /* ---------- chiếm chỗ (presence) + tự nhả khi đóng game / mất mạng ---------- */
  function claim() {
    presRef = rdb.ref('presence/' + me.uid); lastRef = rdb.ref('lastSeen/' + me.uid);
    return Promise.all([presRef.onDisconnect().remove(), lastRef.onDisconnect().set(SVR())])
      .then(function () { return presRef.set({ name: me.name, t: SVR() }); })
      .then(function () { joined = true; beat(); return true; })
      .catch(function (e) { console.warn('[online] claim (luật RTDB?)', e); return false; });
  }
  function joinCheck() {
    if (joining || !rdb || !me) return; joining = true;
    rdb.ref('presence').once('value').then(function (sn) {
      var n = 0; sn.forEach(function (c) { if (c.key !== me.uid && fresh((c.val() || {}).t)) n++; }); /* chỉ đếm người thật, bỏ mục ma */
      if (!sn.hasChild(me.uid) && n >= MAX_ONLINE) { setFull(true, n); return; }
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
  var POSK = 'ttg_ol_pos', posUser = null, drag = null, szF = 48;
  try { posUser = JSON.parse(localStorage.getItem(POSK) || 'null'); } catch (e) { posUser = null; }
  function kep(x, y) { return [Math.max(0, Math.min(window.innerWidth - szF, x)), Math.max(0, Math.min(window.innerHeight - szF, y))]; }
  function dat(f, x, y) { var c = kep(x, y); f.style.left = Math.round(c[0]) + 'px'; f.style.top = Math.round(c[1]) + 'px'; return c; }
  function gan() { /* nút 💬 nổi: mặc định ở góc phải-dưới khung sảnh, KÉO được, vị trí nhớ theo máy */
    if ($('ol-fab')) return;
    var f = document.createElement('button'); f.type = 'button'; f.id = 'ol-fab'; f.title = 'Chat chung (kéo để di chuyển)';
    f.innerHTML = '<i id="ol-n">' + (online == null ? '…' : online) + '</i><b>0</b>';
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
    var p = window.TTGEXPPOS, cv = $('g'), K = window.TTGKHUNGPOS, now = performance.now();
    var lobby = !!(p && cv && now - p.at < 400 && !document.body.classList.contains('ttg-tran'));
    if (!lobby) { if (f.style.display !== 'none') f.style.display = 'none'; if (c) c.classList.add('off'); return; }
    if (c) c.classList.remove('off');
    szF = Math.max(44, Math.min(58, Math.round(p.s * 170 * p.k)));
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
    p.innerHTML = '<div id="ol-hc"></div><button type="button" id="ol-x" aria-label="Đóng"></button>' +
      '<div id="ol-msgs"><div class="sys">Đang tải tin nhắn...</div></div>' +
      '<form id="ol-form" autocomplete="off"><input id="ol-in" type="text" maxlength="' + MAX_LEN + '" placeholder="Nhập tin nhắn..." autocomplete="off" enterkeyhint="send"><button type="submit" id="ol-send" aria-label="Gửi">Gửi</button></form>';
    document.body.appendChild(p);
    $('ol-x').onclick = function () { toggle(false); };
    $('ol-form').onsubmit = function (e) { e.preventDefault(); send(); };
    p.addEventListener('keydown', function (e) { e.stopPropagation(); if (e.key === 'Escape') toggle(false); }); /* gõ chữ không kích hoạt phím tắt của game */
    p.addEventListener('keyup', function (e) { e.stopPropagation(); });
    var inp = $('ol-in'); inp.addEventListener('focus', function () { fitKb(); setTimeout(fitKb, 250); setTimeout(fitKb, 600); }); inp.addEventListener('blur', function () { setTimeout(fitKb, 50); });
    try { if (window.visualViewport) { visualViewport.addEventListener('resize', fitKb); visualViewport.addEventListener('scroll', fitKb); } } catch (e) {}
    if (online != null) setCount(online);
  }
  function toggle(v) {
    open = v === undefined ? !open : !!v;
    var p = $('ol-chat'); if (!p) return;
    p.classList.toggle('show', open);
    if (open) { unread = 0; badge(); var m = $('ol-msgs'); m.scrollTop = m.scrollHeight; }
    fitKb();
  }
  /* NÉ BÀN PHÍM: khi gõ chữ, đưa khung chat lên ngay trên bàn phím (theo visualViewport) và thu nhỏ vừa phần còn trống; tắt bàn phím thì trả về như cũ */
  function fitKb() {
    var p = $('ol-chat'); if (!p) return;
    try {
      var vv = window.visualViewport, a = document.activeElement, typing = open && a && a.id === 'ol-in';
      if (!typing || !vv) { p.style.bottom = ''; p.style.transform = ''; p.style.transformOrigin = ''; return; }
      var gap = Math.max(0, window.innerHeight - (vv.offsetTop + vv.height)); /* phần bàn phím đè lên trang (0 nếu trình duyệt tự co trang) */
      var h = p.offsetHeight || 1, k = Math.max(0.5, Math.min(1, (vv.height - 10) / h));
      p.style.bottom = (gap + 4) + 'px'; p.style.transformOrigin = 'right bottom'; p.style.transform = k < 1 ? 'scale(' + k.toFixed(3) + ')' : '';
    } catch (e) {}
  }
  function badge() { var f = $('ol-fab'); if (!f) return; f.classList.toggle('has', unread > 0); f.querySelector('b').textContent = unread > 99 ? '99+' : String(unread); }
  /* danh hiệu đang MẶC (76-admin-danh-hieu.js + 55-trang-bi.js): lấy id để gửi kèm tin; vẽ ảnh trước tên */
  var DH_OK = /^(admin|vip[1-7]|top[1-3])$/;
  function dhMac() { try { var tb = window.TTGTB, a = tb && tb.dangMac ? tb.dangMac() : [], i; for (i = 0; i < a.length; i++) if (a[i] && a[i].dh && DH_OK.test(a[i].dh)) return a[i].dh; } catch (e) {} return ''; }
  function dhHtml(id) {
    if (!id || !DH_OK.test(id)) return '';
    var d = null; try { d = window.TTGDH && TTGDH.by(id); } catch (e) {}
    if (!d) return '';
    if (d.img) return '<span class="dh" title="' + esc(d.ten) + '"><img src="' + esc(d.img) + '" alt="" draggable="false" onerror="this.parentNode.remove()"></span>';
    return '<span class="dh" style="color:' + d.col + '">' + esc(d.ic || '') + '</span>';
  }
  function fmtT(ms) { var d = new Date(ms); return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); }
  function tOf(x) { return (+x.t) || (Date.now() + offset); }
  function render(items) {
    var m = $('ol-msgs'); if (!m) return;
    var near = m.scrollHeight - m.scrollTop - m.clientHeight < 60;
    m.innerHTML = '';
    if (!items.length) { m.innerHTML = '<div class="sys">Chưa có tin nhắn mới. Hãy nói lời chào!</div>'; return; }
    items.forEach(function (it) {
      var x = it.x, row = document.createElement('div'); if (me && x.uid === me.uid) row.className = 'me';
      row.innerHTML = '<span class="t">' + fmtT(tOf(x) - offset) + '</span><span class="n">' + dhHtml(x.dh) + esc(x.name || 'Ẩn danh') + ':</span> <span class="tx">' + esc(x.text || '') + '</span>';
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
      var v = s.val() || {}, x = { uid: s.key, name: v.name, text: v.text, t: v.t, dh: v.dh };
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
    var dh = dhMac(), msg = { name: me.name, text: text, t: SVR() }, ref = rdb.ref('chat/' + me.uid);
    if (dh) msg.dh = dh;
    function loi(e) {
      console.warn('[chat] send', e); i.value = text; lastSend = 0;
      flash(permErr(e) ? 'Không gửi được (gửi quá nhanh hoặc chưa mở luật chat).' : 'Gửi lỗi, thử lại.');
    }
    ref.set(msg).catch(function (e) {
      /* luật RTDB chưa cho trường dh (chưa cập nhật): gửi lại không kèm danh hiệu để tin vẫn đi được */
      if (dh && permErr(e)) { delete msg.dh; ref.set(msg).catch(loi); } else loi(e);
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
    try { ['game-moi/chat/icon.webp?v=1', 'game-moi/chat/khung.webp?v=1'].forEach(function (u) { new Image().src = u; }); } catch (e) {}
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
