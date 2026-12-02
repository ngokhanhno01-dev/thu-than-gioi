/* 121-chat-doi-vung.js (01/12/2026) - CHAT KIỂU SẢNH cho ĐỘI (Lập đội Tháp) và VÙNG (Thám hiểm) + NGƯỜI CHƠI THẤY NHAU khi thám hiểm.
   1) Thay thanh chat dài ở đáy màn hình (che mất nút) của 119 (đội) và 120 (thám hiểm) bằng đúng khung chat như ở sảnh (game-moi/chat/icon.webp + khung.webp):
      chỉ có 1 icon nhỏ ở mép màn hình, bấm mới mở khung, có ô nhập + 😜 sticker + Gửi, số đỏ = tin chưa đọc, số xanh = số người.
      - Khung ĐỘI: hiện khi bảng Lập đội đang mở (chủ nhóm hoặc khách). Chỗ "online" đổi thành "N trong đội" (số ô có người trong bảng đội). Tin đi qua hộp thư thapMsg sẵn có của 119 (TTGCHATVUI.gui), file này chỉ
        NGHE thêm hộp thư của mình để ghi lịch sử chat (kèm tên người nói). Bóng chat nổi trên ô nhân vật của 119 vẫn chạy như cũ.
      - Khung VÙNG: hiện khi đang đi trên bản đồ thám hiểm (TTGMAP.active()). Chỗ "online" đổi thành "N trong vùng" (số người đang thám hiểm cùng vùng, tính cả mình). Chat vùng đi qua mapChat/{vung}/{uid} (mỗi người chỉ giữ tin mới nhất,
        giống chat chung), KHÔNG còn đẩy vào chat chung. Bóng chat nổi trên đầu người nói (mình: dùng TTGCHATTX.hien của 120; người khác: vẽ trên canvas bản đồ).
      - Thanh chat cũ của 119 (#cv-bar) và nút 💬 + thanh chat của 120 (.tx2-fab, .tx2-bar) bị ẨN bằng CSS (không sửa 119/120).
   2) THẤY NHAU KHI THÁM HIỂM: mỗi người tự ghi vị trí + dáng (nam/nữ, skin, hướng, đang đi) vào mapPres/{vung}/{uid} (khoảng 3 lần/giây khi di chuyển, 8 giây/lần khi đứng yên, tự xóa khi thoát bản đồ / vào trận / mất mạng nhờ onDisconnect).
      Mọi người cùng vùng nghe mapPres/{vung}, vẽ nhân vật người khác (dải khung đi bộ giống nhân vật mình) + biệt danh + danh hiệu + bóng chat ngay trên canvas bản đồ, trượt mượt giữa các lần cập nhật.
      Không sửa 89: lấy canvas + vị trí nhân vật mình bằng cách bọc TTGDHDAU.draw (89 gọi mỗi khung ngay sau khi vẽ nhân vật mình), lấy vùng bằng cách bọc TTGMAP.open.
   BẮT BUỘC: cập nhật luật RTDB bằng RTDB_RULES_V8.json (thêm mapPres + mapChat). Chưa cập nhật thì chat đội vẫn chạy bình thường, còn chat vùng + thấy nhau im lặng không hoạt động (console có cảnh báo).
   CHƯA CHẠY THỬ trên máy thật (không chạy được game trong môi trường làm việc). */
(function (root) {
  'use strict';
  if (root.TTGCHATDV) return;
  var MAXLEN = 80, CD_VUNG = 3000, TG = 5000, STALE = 30000, HB = 8000, PUB_GAP = 280, MAX_OTH = 40, DELAY = 480;   /* 02/12: gửi ~3-4 lần/giây (vòng 100ms, luật Firebase cần cách >=150ms) + người khác được vẽ TRỄ DELAY ms theo dòng thời gian máy chủ, nội suy tuyến tính giữa 2 mẫu vị trí => mượt, không giật */
  var DH_OK = /^(admin|vip[1-7]|top[1-3])$/;

  function $(id) { return document.getElementById(id); }
  function mk(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function toast(t) { try { if (root.TTGTBAO && TTGTBAO.toast) TTGTBAO.toast(t, 1800); } catch (e) {} }
  function stkList() { return (root.TTGCHATVUI && TTGCHATVUI.stk) || []; }
  function stkFind(txt) { var L = stkList(), i; for (i = 0; i < L.length; i++) if (L[i][0] + ' ' + L[i][1] === txt) return L[i]; return null; }
  function laKao(e) { return e.length > 3; }
  function chuanTin(t) { return String(t == null ? '' : t).replace(/[\u0000-\u001f<>]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, MAXLEN); }
  function bcTran() { try { return !!(root.TTGMAP && TTGMAP.bicanhDangTran && TTGMAP.bicanhDangTran()); } catch (e) { return false; } }
  function expOn() { try { return !!(root.TTGMAP && TTGMAP.active && TTGMAP.active()); } catch (e) { return false; } }
  function myName() { try { return String((root.TTGACC && TTGACC.nick) || (root.TTGNHANVAT && TTGNHANVAT.ten && TTGNHANVAT.ten()) || 'Người chơi').slice(0, 20); } catch (e) { return 'Người chơi'; } }
  function dhMac() { try { var tb = root.TTGTB, a = tb && tb.dangMac ? tb.dangMac() : [], i; for (i = 0; i < a.length; i++) if (a[i] && a[i].dh && DH_OK.test(a[i].dh)) return a[i].dh; } catch (e) {} return ''; }
  function SVR() { return firebase.database.ServerValue.TIMESTAMP; }
  function permErr(e) { return !!(e && String(e.code || e.message).toLowerCase().indexOf('permission') >= 0); }

  /* ---------- trạng thái chung ---------- */
  var ME = null, DB = null, OFF = 0, MR = null;
  var MODE = null, OPEN = false, UNREAD = 0;
  var LOG = { doi: [], vung: [] }, LOGSLUG = null;
  var FAB = null, PAN = null, lastSendV = 0;

  function khoiFB() {
    try {
      if (!(root.firebase && firebase.apps && firebase.apps.length && firebase.auth && firebase.database)) return false;
      var u = firebase.auth().currentUser; if (!u || u.isAnonymous) return false;
      if (ME === u.uid && DB) return true;
      if (MR) { try { MR.off('child_added', onMsg); } catch (e) {} MR = null; }
      ME = u.uid; DB = firebase.database(); G = null;
      try { DB.ref('.info/serverTimeOffset').on('value', function (s) { OFF = +s.val() || 0; }); } catch (e) {}
      MR = DB.ref('thapMsg/' + ME);
      MR.on('child_added', onMsg, function (e) { console.warn('[chat-doi-vung] không nghe được hộp thư:', e && e.message); });
      return true;
    } catch (e) { console.warn('[chat-doi-vung]', e); return false; }
  }

  /* ---------- CSS ---------- */
  function css() {
    if ($('cdv-css')) return;
    var s = document.createElement('style'); s.id = 'cdv-css';
    s.textContent =
      /* ẩn thanh chat cũ che nút: 119 (đội) và 120 (thám hiểm) */
      '#cv-bar,.tx2-fab,.tx2-bar{display:none!important}' +
      '#cdv-fab{position:fixed;z-index:95;display:none;width:50px;height:50px;box-sizing:border-box;margin:0;padding:0;background:url(game-moi/chat/icon.webp?v=1) center/contain no-repeat;border:0;border-radius:50%;filter:drop-shadow(0 2px 0 rgba(4,10,14,.9));cursor:pointer;touch-action:manipulation;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent}' +
      '#cdv-fab.on{display:block}#cdv-fab:active{transform:scale(.92)}' +
      '#cdv-fab.doi{right:max(12px,env(safe-area-inset-right));top:46%}' +
      '#cdv-fab.vung{left:max(10px,env(safe-area-inset-left));top:max(8px,env(safe-area-inset-top))}' +
      '#cdv-fab #cdv-n{position:absolute;right:-4px;bottom:-4px;min-width:16px;padding:0 3px;font:normal 15px/16px "VT323",monospace;font-style:normal;text-align:center;color:#72e4b0;background:#071116;border:1px solid #397858;border-radius:8px}' +
      '#cdv-fab b{display:none;position:absolute;top:-4px;right:-4px;min-width:18px;padding:0 4px;font:normal 16px/18px "VT323",monospace;text-align:center;color:#fff;background:#e34e48;border:2px solid #040a0e;border-radius:9px}#cdv-fab.has b{display:block}' +
      '#cdv-chat{position:fixed;right:6px;bottom:calc(60px + env(safe-area-inset-bottom,0px));z-index:96;width:min(96vw,calc(62vh*1.3333),540px);aspect-ratio:1448/1086;display:none;box-sizing:border-box;container-type:inline-size;background:url(game-moi/chat/khung.webp?v=1) center/100% 100% no-repeat;color:#f5edcf;font-family:"VT323",monospace}' +
      '#cdv-chat.show{display:block}#cdv-chat>*{position:absolute;box-sizing:border-box;margin:0}' +
      '#cdv-hc{left:52%;top:15.5%;width:32%;height:9.5%;display:flex;align-items:center;font-size:4.4cqw;line-height:1;color:#46e85a;text-shadow:0 .4cqw 0 #04210a,.3cqw 0 0 #04210a,-.3cqw 0 0 #04210a;white-space:nowrap}' +
      '#cdv-x{left:83.4%;top:14.4%;width:8.2%;height:10.4%;padding:0;background:transparent;border:0;border-radius:0;cursor:pointer;-webkit-tap-highlight-color:transparent}' +
      '#cdv-msgs{left:9.6%;top:30.5%;width:80.8%;height:44%;overflow-y:auto;overscroll-behavior:contain;padding:1cqw 1.5cqw;font-size:4.4cqw;line-height:1.1;word-break:break-word;scrollbar-width:thin;scrollbar-color:#c99a3a transparent}' +
      '#cdv-msgs div{margin:0 0 .6cqw}#cdv-msgs .t{color:#d9d9e0;font-size:4.3cqw;margin-right:1.6cqw}#cdv-msgs .n{color:#ffd23a}#cdv-msgs .me .n{color:#72e4b0}#cdv-msgs .sys{color:#b7c6dc;text-align:center}#cdv-msgs .tx{color:#fff}' +
      '#cdv-form{left:0;top:0;width:100%;height:100%;pointer-events:none}' +
      '#cdv-in{position:absolute;left:9.6%;top:79%;width:50.5%;height:9%;margin:0;padding:0 1.5cqw;font:inherit;font-size:4.6cqw;color:#9ff4ff;background:transparent;border:0;outline:none;border-radius:0;pointer-events:auto}#cdv-in::placeholder{color:#35c9e8;opacity:.85;font-style:italic}' +
      '#cdv-eb{position:absolute;left:61%;top:79%;width:9.4%;height:9.4%;margin:0;padding:0;background:transparent;border:0;cursor:pointer;pointer-events:auto;font-size:5.4cqw;line-height:1;-webkit-tap-highlight-color:transparent}#cdv-eb:active{transform:scale(.88)}' +
      '#cdv-send{position:absolute;left:74.4%;top:79%;width:17.6%;height:10%;margin:0;padding:0;background:transparent;border:0;border-radius:0;cursor:pointer;pointer-events:auto;-webkit-tap-highlight-color:transparent;color:transparent;font-size:0}' +
      '#cdv-ep{left:9.6%;top:30.5%;width:80.8%;height:44%;z-index:3;display:none;grid-template-columns:repeat(4,1fr);gap:1cqw;align-content:start;overflow-y:auto;padding:1.2cqw;background:rgba(5,12,16,.97);border:.5cqw solid #397858;border-radius:1.5cqw}#cdv-ep.show{display:grid}' +
      '#cdv-ep button{margin:0;padding:.6cqw .2cqw;min-width:0;border:.3cqw solid #25503c;border-radius:1.2cqw;background:#0b1c22;color:#f5edcf;font-family:"VT323",monospace;cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:center;line-height:1.05;-webkit-tap-highlight-color:transparent}#cdv-ep button:active{background:#1a3a44}' +
      '.cdv-e{font-family:system-ui,"Apple Color Emoji","Noto Color Emoji","Segoe UI Emoji",sans-serif;white-space:nowrap}' +
      '#cdv-ep .cdv-e{font-size:7cqw}#cdv-ep .cdv-e.k{font-size:3.4cqw}#cdv-ep .cdv-c{font-size:3.4cqw;color:#72e4b0}' +
      '#cdv-msgs .cdv-stk{display:inline-flex;align-items:center;gap:1.4cqw;vertical-align:middle}#cdv-msgs .cdv-stk .cdv-e{font-size:7cqw}#cdv-msgs .cdv-stk .cdv-e.k{font-size:4.4cqw}#cdv-msgs .cdv-stk .cdv-c{font-size:4cqw;color:#9ff4ff}';
    document.head.appendChild(s);
  }

  /* ---------- giao diện: icon + khung chat ---------- */
  function dungUI() {
    if (FAB) return;
    css();
    FAB = mk('button'); FAB.type = 'button'; FAB.id = 'cdv-fab'; FAB.title = 'Chat';
    FAB.innerHTML = '<i id="cdv-n">0</i><b>0</b>';
    FAB.addEventListener('click', function (ev) { ev.preventDefault(); toggle(); });
    document.body.appendChild(FAB);
    var p = mk('div'); p.id = 'cdv-chat'; PAN = p;
    p.innerHTML = '<div id="cdv-hc"></div><button type="button" id="cdv-x" aria-label="Đóng"></button><div id="cdv-msgs"></div>' +
      '<form id="cdv-form" autocomplete="off"><input id="cdv-in" type="text" maxlength="' + MAXLEN + '" placeholder="Nhập tin nhắn..." autocomplete="off" enterkeyhint="send">' +
      '<button type="button" id="cdv-eb" class="cdv-e" title="Emoji hài">😜</button><button type="submit" id="cdv-send" aria-label="Gửi">Gửi</button></form><div id="cdv-ep"></div>';
    document.body.appendChild(p);
    var ep = $('cdv-ep'), inp = $('cdv-in');
    stkList().forEach(function (s) {
      var b = mk('button'); b.type = 'button'; b.title = s[1];
      b.appendChild(mk('span', 'cdv-e' + (laKao(s[0]) ? ' k' : ''), s[0])); b.appendChild(mk('span', 'cdv-c', s[1]));
      b.addEventListener('click', function (ev) { ev.preventDefault(); ev.stopPropagation(); ep.classList.remove('show'); guiChat(s[0] + ' ' + s[1]); });
      ep.appendChild(b);
    });
    $('cdv-eb').addEventListener('click', function (ev) { ev.preventDefault(); ev.stopPropagation(); ep.classList.toggle('show'); });
    $('cdv-x').onclick = function () { toggle(false); };
    $('cdv-form').onsubmit = function (e) { e.preventDefault(); if (guiChat(inp.value)) inp.value = ''; };
    p.addEventListener('keydown', function (e) { e.stopPropagation(); if (e.key === 'Escape') toggle(false); });   /* gõ chữ không làm nhân vật đi / không kích hoạt phím tắt */
    p.addEventListener('keyup', function (e) { e.stopPropagation(); });
    inp.addEventListener('focus', function () { fitKb(); setTimeout(fitKb, 250); setTimeout(fitKb, 600); });
    inp.addEventListener('blur', function () { setTimeout(fitKb, 50); });
    try { if (window.visualViewport) { visualViewport.addEventListener('resize', fitKb); visualViewport.addEventListener('scroll', fitKb); } } catch (e) {}
    try { ['game-moi/chat/icon.webp?v=1', 'game-moi/chat/khung.webp?v=1'].forEach(function (u) { new Image().src = u; }); } catch (e) {}
  }
  function fitKb() {   /* né bàn phím: đưa khung lên ngay trên bàn phím và thu nhỏ vừa phần còn trống */
    if (!PAN) return;
    try {
      var vv = window.visualViewport, a = document.activeElement, typing = OPEN && a && a.id === 'cdv-in';
      if (!typing || !vv) { PAN.style.bottom = ''; PAN.style.transform = ''; PAN.style.transformOrigin = ''; return; }
      var gap = Math.max(0, window.innerHeight - (vv.offsetTop + vv.height)), h = PAN.offsetHeight || 1, k = Math.max(0.5, Math.min(1, (vv.height - 10) / h));
      PAN.style.bottom = (gap + 4) + 'px'; PAN.style.transformOrigin = 'right bottom'; PAN.style.transform = k < 1 ? 'scale(' + k.toFixed(3) + ')' : '';
    } catch (e) {}
  }
  function toggle(v) {
    if (!PAN) return;
    OPEN = v === undefined ? !OPEN : !!v;
    if (OPEN && !MODE) OPEN = false;
    PAN.classList.toggle('show', OPEN);
    if (OPEN) { UNREAD = 0; badge(); render(true); }
    else { var ep = $('cdv-ep'); if (ep) ep.classList.remove('show'); try { $('cdv-in').blur(); } catch (e) {} }
    fitKb();
  }
  function badge() { if (!FAB) return; FAB.classList.toggle('has', UNREAD > 0); FAB.querySelector('b').textContent = UNREAD > 99 ? '99+' : String(UNREAD); }
  function fmtT(ms) { var d = new Date(ms); return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); }
  function render(stick) {
    var m = $('cdv-msgs'); if (!m || !MODE) return;
    var near = m.scrollHeight - m.scrollTop - m.clientHeight < 60, a = LOG[MODE];
    m.textContent = '';
    if (!a.length) { m.appendChild(mk('div', 'sys', MODE === 'doi' ? 'Chưa có tin nhắn. Nói gì đó với đội nào!' : 'Chưa có tin nhắn. Chào mọi người trong vùng nhé!')); return; }
    a.forEach(function (x) {
      var row = mk('div', x.me ? 'me' : ''), t = mk('span', 't', fmtT(x.at)), n = mk('span', 'n', x.n + ':'), tx = mk('span', 'tx'), s = stkFind(x.t);
      if (s) { tx.className = 'tx cdv-stk'; tx.appendChild(mk('span', 'cdv-e' + (laKao(s[0]) ? ' k' : ''), s[0])); tx.appendChild(mk('span', 'cdv-c', s[1])); } else tx.textContent = x.t;
      row.appendChild(t); row.appendChild(n); row.appendChild(document.createTextNode(' ')); row.appendChild(tx); m.appendChild(row);
    });
    if (near || stick) m.scrollTop = m.scrollHeight;
  }
  function addLog(mode, name, text, me) {
    var a = LOG[mode]; a.push({ n: name, t: text, at: Date.now(), me: !!me }); if (a.length > 50) a.shift();
    if (MODE === mode) { if (OPEN) render(false); else if (!me) { UNREAD++; badge(); } }
  }
  function setMode(m) {
    if (m === MODE) return;
    MODE = m; UNREAD = 0; OPEN = false;
    if (PAN) { PAN.classList.remove('show'); var ep = $('cdv-ep'); if (ep) ep.classList.remove('show'); fitKb(); }
    if (FAB) { FAB.classList.remove('doi', 'vung'); if (m) FAB.classList.add(m); FAB.classList.toggle('on', !!m); badge(); }
    var inp = $('cdv-in'); if (inp) inp.placeholder = m === 'vung' ? 'Nói gì đó với vùng...' : 'Nói gì đó với đội...';
  }
  function dem() {   /* số người: đội = số ô có người; vùng = mình + người thấy được */
    var n = MODE === 'doi' ? memberCount() : (MODE === 'vung' ? 1 + vungNguoi() : 0), h = $('cdv-hc'), c = $('cdv-n');
    if (c) c.textContent = String(n);
    if (h) h.textContent = n + (MODE === 'doi' ? ' trong đội' : ' trong vùng');
  }
  function guiChat(text) { return MODE === 'doi' ? guiDoi(text) : (MODE === 'vung' ? guiVung(text) : false); }

  /* ================= ĐỘI ================= */
  var G = null;   /* khách: {host, sl:[{tid,truong,loai,ten}]} nhờ tin 'team' của chủ */
  function isHost() { try { return !!(root.TTGTHAP && TTGTHAP.doi && TTGTHAP.doi.dangBat && TTGTHAP.doi.dangBat()); } catch (e) { return false; } }
  function slotsHost() { try { return (root.TTGTHAP && TTGTHAP.doi && TTGTHAP.doi.slot && TTGTHAP.doi.slot()) || []; } catch (e) { return []; } }
  function normSl(sl) {
    var a = Array.isArray(sl) ? sl : Object.keys(sl || {}).sort(function (x, y) { return x - y; }).map(function (k) { return sl[k]; });
    return a.map(function (x) { x = x || {}; return { tid: x.tid || '', truong: !!x.truong, loai: x.loai || 'trong', ten: String(x.ten || '').slice(0, 24) }; });
  }
  function teamSlots() { if (isHost()) return slotsHost(); if (G) return G.sl; return null; }
  function memberCount() { var s = teamSlots() || [], n = 0, i; for (i = 0; i < s.length; i++) if (s[i] && s[i].loai !== 'trong') n++; return n; }
  function nameOf(uid) {
    var s = teamSlots() || [], i, x;
    for (i = 0; i < s.length; i++) { x = s[i]; if (x && uid && x.tid === uid) return x.ten || 'Người chơi'; }
    if (!isHost() && G && uid === G.host) for (i = 0; i < G.sl.length; i++) if (G.sl[i].truong) return G.sl[i].ten || 'Chủ nhóm';
    return 'Người chơi';
  }
  function onMsg(sn) {
    try {
      var v = sn.val(); if (!v || !v.k) return;
      if (v.ts && Date.now() + OFF - v.ts > 20000) return;   /* thư cũ */
      if (v.k === 'team') { if (v.from && v.sl) G = { host: v.from, sl: normSl(v.sl) }; return; }
      if (v.k === 'kick' || v.k === 'disband') { if (G && G.host === v.from) { G = null; LOG.doi = []; } return; }
      if (v.k === 'tc') nhanTc(v);
    } catch (e) { console.warn('[chat-doi-vung]', e); }
  }
  function nhanTc(v) {
    var text = chuanTin(v.text), src, s, i, ok;
    if (!text || !v.from) return;
    if (isHost()) {   /* chủ: chỉ nhận từ thành viên trong bảng */
      s = slotsHost(); ok = false; for (i = 0; i < s.length; i++) if (s[i] && s[i].tid === v.from) ok = true;
      if (!ok) return; src = v.from;
    } else {          /* khách: chỉ nhận từ chủ nhóm của mình (chủ phát lại tin của người khác kèm src) */
      if (!G || v.from !== G.host) return;
      src = v.src || G.host; if (src === ME) return;
      if (v.src) { ok = false; for (i = 0; i < G.sl.length; i++) if (G.sl[i].tid === v.src) ok = true; if (!ok) return; }
    }
    addLog('doi', nameOf(src), text, false);
  }
  function guiDoi(text) {
    text = chuanTin(text); if (!text) return false;
    if (!(root.TTGCHATVUI && TTGCHATVUI.gui)) { toast('Chưa tải xong chat đội'); return false; }
    if (!TTGCHATVUI.gui(text)) return false;   /* 119 lo giãn cách, chuyển tin cho chủ/khách và bóng chat trên ô */
    addLog('doi', myName(), text, true);
    return true;
  }
  function trongDoi() { return !!(document.querySelector('.tp-pp.doi') && (isHost() || G)); }

  /* ================= VÙNG ================= */
  var SLUG = null, R = { on: false, slug: null, pubT: 0, last: null, pref: null, cq: null, seen: {}, bad: false, left: 0 };
  var OTH = {}, ST = null, lastDraw = 0;
  var IMG = {};
  function hookMap() {
    var M = root.TTGMAP; if (!M) return false; if (M.__cdv) return true;
    var o = M.open;
    M.open = function (h) { SLUG = (h && h.bicanh && h.bicanh.kenh) || (h && h.vung) || 'tuyet-nguyen'; return o.apply(this, arguments); };   /* Bí Cảnh (127): kênh riêng của phòng đội 'bc-<seed>' => chỉ thấy / chat với đồng đội, không lẫn người Thám hiểm cùng vùng */
    M.__cdv = 1; return true;
  }
  function vungNguoi() { var n = 0, u, now = Date.now() + OFF; for (u in OTH) if (now - OTH[u].t <= STALE) n++; return n; }
  function skinOk(s) {
    s = String(s || ''); if (!/^[a-z0-9-]{1,40}$/.test(s)) return 'mac-dinh';
    try { var S = root.TTGNHANVAT && TTGNHANVAT.SKINS, k, i; if (S) { for (k in S) for (i = 0; i < S[k].length; i++) if (S[k][i].id === s) return s; return 'mac-dinh'; } } catch (e) {}
    return s;
  }
  function anhDi(g, s, d) {
    var th = g; try { th = TTGNHANVAT.thuMuc(g, s); } catch (e) {}
    return 'game-moi/nhan-vat/' + th + '/' + s + '-di-' + d + '.png?v=1';
  }
  function anhMap(g, s) { var th = g; try { th = TTGNHANVAT.thuMuc(g, s); } catch (e) {} return 'game-moi/nhan-vat/' + th + '/' + s + '-map.png?v=1'; }
  function img(src) {
    var e = IMG[src]; if (!e) { e = IMG[src] = { i: new Image(), ok: false, bad: false }; e.i.onload = function () { e.ok = true; }; e.i.onerror = function () { e.bad = true; }; e.i.src = src; }
    return e.ok ? e.i : null;
  }
  function imgBad(src) { return !!(IMG[src] && IMG[src].bad); }

  /* thú đi theo: p = 'id|tien|bt|bm|bac|taiSinh' (chuỗi ngắn, luật RTDB_RULES_V9.json cho phép trường p) */
  function petStr() {
    try {
      var t = root.TTGTHU && TTGTHU.getRaTran && TTGTHU.getRaTran(); if (!t || !t.id || /[|]/.test(String(t.id))) return '';
      return [t.id, (t.tien | 0) || 1, t.bt || '', t.bm >>> 0, t.bac || 'C', t.taiSinh | 0].join('|').slice(0, 90);
    } catch (e) { return ''; }
  }
  function parsePet(str) {
    if (typeof str !== 'string' || !str || str.length > 90) return null;
    var a = str.split('|'); if (a.length < 6 || !/^[a-z0-9_-]{1,40}$/i.test(a[0])) return null;
    var tb = a[2] === 'shiny' || a[2] === 'prismatic' || a[2] === 'both' ? a[2] : '', bac = /^[A-Z]{1,3}$/.test(a[4]) ? a[4] : 'C';
    var r = { id: a[0], uid: 'p_' + a[0], tien: Math.max(1, Math.min(3, +a[1] || 1)), bt: tb, bm: Math.max(0, Math.min(4294967295, +a[3] || 0)), bac: bac, taiSinh: Math.max(0, Math.min(9, +a[5] || 0)) };
    try { if (root.TTGBT && TTGBT.chuanBi) TTGBT.chuanBi(r); } catch (e) {}
    return r;
  }
  function upsert(s) {
    var v = s.val(), u = s.key, x, y, o;
    if (u === ME || !v || typeof v !== 'object') return;
    x = +v.x; y = +v.y; if (!isFinite(x) || !isFinite(y) || Math.abs(x) > 30000 || Math.abs(y) > 30000) return;
    o = OTH[u]; if (!o) o = OTH[u] = { x: x, y: y, walk: 0, bub: null, buf: [] }; o.u = u;
    o.tx = x; o.ty = y;
    (function () { var tt = +v.t, B = o.buf || (o.buf = []), l = B[B.length - 1]; if (!isFinite(tt) || tt <= 0) tt = Date.now() + OFF; if (l && tt <= l.t) return; B.push({ t: tt, x: x, y: y, f: v.f === -1 ? -1 : 1, d: (v.d === 'truoc' || v.d === 'sau') ? v.d : 'phai', m: v.m ? 1 : 0 }); if (B.length > 8) B.shift(); })(); o.n = String(v.n || 'Người chơi').slice(0, 20); o.f = v.f === -1 ? -1 : 1;
    o.d = (v.d === 'truoc' || v.d === 'sau') ? v.d : 'phai'; o.m = v.m ? 1 : 0; o.g = v.g === 'nam' ? 'nam' : 'nu'; o.s = skinOk(v.s);
    o.h = DH_OK.test(String(v.h || '')) ? v.h : ''; o.t = +v.t || (Date.now() + OFF);
    o.pr = parsePet(v.p);   /* thú đang ra trận của người đó (25/12: trước đây chỉ thấy người, không thấy thú) */
  }
  function vungVao() {
    var slug = SLUG; R.on = true; R.slug = slug; R.pubT = 0; R.last = null; R.seen = {}; R.bad = false; OTH = {};
    if (LOGSLUG !== slug || Date.now() - R.left > 60000) { LOG.vung = []; LOGSLUG = slug; }   /* đổi vùng hoặc rời bản đồ > 1 phút thì xóa lịch sử chat vùng (vào trận rồi quay lại thì giữ) */
    var joinAt = Date.now() + OFF;
    R.pref = DB.ref('mapPres/' + slug);
    function err(e) { if (!R.bad) { R.bad = true; console.warn('[chat-doi-vung] vùng: không đọc được mapPres (chưa cập nhật RTDB_RULES_V8.json?)', e && e.message); } }
    R.pref.on('child_added', upsert, err); R.pref.on('child_changed', upsert, function () {});
    R.pref.on('child_removed', function (s) { delete OTH[s.key]; }, function () {});
    try { R.pref.child(ME).onDisconnect().remove(); } catch (e) {}
    R.cq = DB.ref('mapChat/' + slug).orderByChild('t').startAt(joinAt).limitToLast(30);
    function chatPut(s) {
      var v = s.val(), u = s.key, text, o;
      if (!v || u === ME) return;
      if (R.seen[u] === v.t) return; R.seen[u] = v.t;
      text = String(v.text == null ? '' : v.text).replace(/[\u0000-\u001f<>]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 200); if (!text) return;
      addLog('vung', String(v.name || 'Người chơi').slice(0, 20), text, false);
      o = OTH[u]; if (o) o.bub = { text: text.slice(0, MAXLEN), until: Date.now() + TG };
    }
    R.cq.on('child_added', chatPut, err); R.cq.on('child_changed', chatPut, function () {});
  }
  function vungRoi() {
    R.on = false; R.left = Date.now();
    try { if (R.pref) { R.pref.off(); try { R.pref.child(ME).onDisconnect().cancel(); } catch (e) {} R.pref.child(ME).remove().catch(function () {}); } } catch (e) {}
    try { if (R.cq) R.cq.off(); } catch (e) {}
    R.pref = null; R.cq = null; OTH = {}; ST = null;
  }
  function vungPub() {   /* ghi vị trí của mình: ~3 lần/giây khi di chuyển, 8 giây/lần khi đứng yên */
    if (!ST || performance.now() - ST.t > 700 || !R.pref || R.bad) return;
    var now = Date.now(), L = R.last, moved = !L || Math.abs(ST.x - L.x) > 3 || Math.abs(ST.y - L.y) > 3 || ST.moving !== L.m || ST.dir !== L.d || ST.face !== L.f || petStr() !== (L.p || '');
    if (!((moved && now - R.pubT >= PUB_GAP) || now - R.pubT >= HB)) return;
    var g = 'nu', s = 'mac-dinh', h = dhMac(), d;
    try { var nv = TTGNHANVAT.get(); if (nv) { g = nv.gioi === 'nam' ? 'nam' : 'nu'; s = (nv.skin && TTGNHANVAT.daMo(g, nv.skin)) ? nv.skin : 'mac-dinh'; } } catch (e) {}
    d = { n: myName(), x: Math.round(ST.x), y: Math.round(ST.y), f: ST.face, d: ST.dir, m: ST.moving ? 1 : 0, g: g, s: s, t: SVR() };
    if (h) d.h = h;
    var ps = petStr(); if (ps && !(R.noPet && Date.now() < R.noPet)) d.p = ps;
    R.pubT = now; R.last = { x: ST.x, y: ST.y, m: ST.moving, d: ST.dir, f: ST.face, p: ps };
    R.pref.child(ME).set(d).then(function () { R.okP = d.p || ''; }).catch(function (e) {
      if (d.p && permErr(e) && d.p === R.okP) return;   /* chuỗi thú này đã từng được nhận => lỗi chỉ do ghi dồn <150ms, đừng bỏ thú */
      if ((h || d.p) && permErr(e)) {   /* luật cũ chưa có 'both' / bm dài / p / h, hoặc ghi dồn <150ms: thử lần lượt (bm=0) -> (both thành prismatic) -> bỏ p tạm 60 giây (không bỏ vĩnh viễn) */
        var cand = [], pa, bb, i0 = 0;
        if (d.p) { pa = d.p.split('|'); if (pa[3] !== '0') { bb = pa.slice(); bb[3] = '0'; cand.push(bb.join('|')); } if (pa[2] === 'both') { bb = pa.slice(); bb[2] = 'prismatic'; bb[3] = '0'; cand.push(bb.join('|')); } }
        (function thu() {
          if (i0 < cand.length) { d.p = cand[i0++]; R.pref.child(ME).set(d).catch(thu); return; }
          if (d.p) R.noPet = Date.now() + 60000; delete d.p; delete d.h; R.pref.child(ME).set(d).catch(function () {});
        })();
        return; }
      if (!R.bad) { R.bad = true; console.warn('[chat-doi-vung] vùng: không ghi được mapPres (chưa cập nhật RTDB_RULES_V8.json?)', e && e.message); }
    });
  }
  function guiVung(text) {
    text = chuanTin(text); if (!text) return false;
    if (!R.on || !khoiFB()) { toast('Chưa kết nối chat vùng'); return false; }
    try { if (root.TTGNET && TTGNET.blocked && TTGNET.blocked()) { toast('Server đang đầy'); return false; } } catch (e) {}
    var now = Date.now(), wait = CD_VUNG - (now - lastSendV);
    if (wait > 0) { toast('Chờ ' + Math.ceil(wait / 1000) + ' giây nữa mới gửi được nhé...'); return false; }
    lastSendV = now;
    var h = dhMac(), msg = { name: myName(), text: text, t: SVR() }, ref = DB.ref('mapChat/' + R.slug + '/' + ME);
    if (h) msg.h = h;
    function ok() { addLog('vung', myName(), text, true); try { if (root.TTGCHATTX && TTGCHATTX.hien) TTGCHATTX.hien(text); } catch (e) {} }
    function loi(e) { lastSendV = 0; console.warn('[chat-doi-vung] gửi chat vùng lỗi', e); toast(permErr(e) ? 'Không gửi được (gửi quá nhanh hoặc chưa mở luật chat vùng)' : 'Gửi lỗi, thử lại'); }
    ref.set(msg).then(ok).catch(function (e) { if (h && permErr(e)) { delete msg.h; ref.set(msg).then(ok).catch(loi); } else loi(e); });
    return true;
  }

  /* ---------- vẽ người chơi khác lên canvas bản đồ ---------- */
  function rrect(c, x, y, w, h, r) { c.beginPath(); if (c.roundRect) c.roundRect(x, y, w, h, r); else { c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); } }
  function nameTag(c, cx, headY, fs, txt) {   /* giống TTGDHDAU.ten: bảng tối viền vàng + chữ sáng; trả chiều cao đã dùng */
    var gap = 2, tw, px = fs * .55, py = fs * .3, w, h, x, y, maxW = fs * 11;
    c.save(); c.font = 'bold ' + fs + 'px "Noto Serif",Georgia,serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    tw = c.measureText(txt).width;
    if (tw > maxW) { while (txt.length > 2 && c.measureText(txt + '…').width > maxW) txt = txt.slice(0, -1); txt += '…'; tw = c.measureText(txt).width; }
    w = tw + px * 2; h = fs + py * 2; x = cx - w / 2; y = headY - gap - h;
    rrect(c, x, y, w, h, h * .4); c.fillStyle = 'rgba(8,12,34,.66)'; c.fill(); c.lineWidth = Math.max(1, fs * .09); c.strokeStyle = 'rgba(255,214,120,.85)'; c.stroke();
    c.lineJoin = 'round'; c.lineWidth = Math.max(2, fs * .22); c.strokeStyle = 'rgba(6,8,24,.9)'; c.fillStyle = '#fff3d4';
    c.strokeText(txt, cx, y + h / 2 + fs * .04); c.fillText(txt, cx, y + h / 2 + fs * .04);
    c.restore(); return gap + h;
  }
  function wrap(c, txt, maxW) {
    var words = txt.split(' '), lines = [], cur = '', i, t;
    for (i = 0; i < words.length; i++) {
      t = cur ? cur + ' ' + words[i] : words[i];
      if (c.measureText(t).width > maxW && cur) { lines.push(cur); cur = words[i]; } else cur = t;
      while (c.measureText(cur).width > maxW && cur.length > 1) { var j = cur.length - 1; while (j > 1 && c.measureText(cur.slice(0, j)).width > maxW) j--; lines.push(cur.slice(0, j)); cur = cur.slice(j); }
    }
    if (cur) lines.push(cur); return lines.slice(0, 3);
  }
  function balloon(c, cx, bottomY, txt, k) {   /* bóng chat kiểu 120: nền xanh nhạt, viền xanh, chữ xanh đậm, có đuôi */
    var s = stkFind(txt), fs = k * .2, lines, w, h, x, y, i, lh = fs * 1.25, pad = fs * .55;
    c.save(); c.textAlign = 'center'; c.textBaseline = 'middle';
    if (s) {
      var ef = laKao(s[0]) ? fs * 1.3 : fs * 2.4, cf = fs * .8;
      c.font = ef + 'px system-ui,"Apple Color Emoji","Noto Color Emoji","Segoe UI Emoji",sans-serif'; var ew = c.measureText(s[0]).width;
      c.font = 'bold ' + cf + 'px "Segoe UI",Roboto,Arial,sans-serif'; var cw = c.measureText(s[1]).width;
      w = Math.max(ew, cw) + pad * 2; h = ef * 1.1 + cf * 1.3 + pad * 1.2; x = cx - w / 2; y = bottomY - 7 - h;
      rrect(c, x, y, w, h, fs * .6); c.fillStyle = 'rgba(240,250,255,.97)'; c.fill(); c.lineWidth = Math.max(1.5, fs * .12); c.strokeStyle = '#5aa6d8'; c.stroke();
      c.font = ef + 'px system-ui,"Apple Color Emoji","Noto Color Emoji","Segoe UI Emoji",sans-serif'; c.fillStyle = '#17304a'; c.fillText(s[0], cx, y + pad * .6 + ef * .55);
      c.font = 'bold ' + cf + 'px "Segoe UI",Roboto,Arial,sans-serif'; c.fillStyle = '#2f6f9f'; c.fillText(s[1], cx, y + h - pad * .6 - cf * .55);
    } else {
      c.font = 'bold ' + fs + 'px "Segoe UI",Roboto,Arial,sans-serif'; lines = wrap(c, txt, k * 2.6);
      w = 0; for (i = 0; i < lines.length; i++) w = Math.max(w, c.measureText(lines[i]).width);
      w += pad * 2; h = lines.length * lh + pad * .9; x = cx - w / 2; y = bottomY - 7 - h;
      rrect(c, x, y, w, h, fs * .6); c.fillStyle = 'rgba(240,250,255,.97)'; c.fill(); c.lineWidth = Math.max(1.5, fs * .12); c.strokeStyle = '#5aa6d8'; c.stroke();
      c.fillStyle = '#17304a'; for (i = 0; i < lines.length; i++) c.fillText(lines[i], cx, y + pad * .45 + lh * (i + .5));
    }
    c.beginPath(); c.moveTo(cx - fs * .4, bottomY - 7.5); c.lineTo(cx + fs * .4, bottomY - 7.5); c.lineTo(cx, bottomY - 1); c.closePath(); c.fillStyle = 'rgba(240,250,255,.97)'; c.fill();
    c.restore();
  }
  function vePetKhac(c, o, k, dt, mv) {   /* thú đi lẽo đẽo sau người chơi khác (đơn giản hơn thú của mình ở 89: không rune/aura nếu thiếu) */
    var rt = o.pr; if (!rt) { o.pet = null; return; }
    var pk = 64, url = '', im, pt = o.pet, tx, ty, d, a;
    try { pk = TTGMAP.CFG.thuTheo.kich || 64; } catch (e) {}
    if (!pt) pt = o.pet = { x: o.x - o.f * 30, y: o.y, z: 0, ph: 0, face: o.f };
    tx = o.x - o.f * 34; ty = o.y + 2; d = Math.hypot(tx - pt.x, ty - pt.y);
    a = Math.min(1, dt * (d > 70 ? 9 : 5)); pt.x += (tx - pt.x) * a; pt.y += (ty - pt.y) * a;
    if (d > 4) { pt.ph += dt * 14; pt.z = Math.abs(Math.sin(pt.ph)) * 8; pt.face = (tx - pt.x) < -0.5 ? -1 : ((tx - pt.x) > 0.5 ? 1 : pt.face); } else { pt.z *= 0.8; }
    try { url = (root.TTGTHU && TTGTHU.anh) ? TTGTHU.anh(rt) : ''; } catch (e) { url = ''; }
    if (!url) return; im = img(url);
    var sc = pk / 128, t = performance.now(), rk = rt.bac || 'C', tl = Math.max(1, Math.min(3, (rt.tien | 0) || 1)), ax = 1.3;
    try { if (!(root.TTGBAO && TTGBAO.RKC && TTGBAO.RKC[rk])) rk = 'C'; } catch (e) { rk = 'C'; }
    c.save(); c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(pt.x, pt.y, pk * .28 * (1 - pt.z * .02), pk * .08, 0, 0, 6.2832); c.fill(); c.restore();
    /* AURA giống thú của mình (drawPet ở 89): vòng rune bậc + sen Tái Sinh (lớp sau), ảnh thú + lấp lánh Prismatic + huy hiệu biến thể, rồi lớp trước */
    try {
      if (root.TTGRUNE) { c.save(); c.translate(pt.x, pt.y); c.scale(sc, sc); TTGRUNE.ring(c, rk, 0, 0, t, 'sau'); c.restore(); }
      if (root.TTGSEN) TTGSEN.draw(c, rt.taiSinh | 0, pt.x, pt.y - pt.z * .7, t, pk * ax, 'sau');
    } catch (e1) { try { c.restore(); } catch (e2) {} }
    if (im) {
      c.save(); c.translate(pt.x, pt.y - pt.z); c.scale(-pt.face, 1); c.drawImage(im, -pk / 2, -pk + 4, pk, pk); c.restore();   /* huongGoc = -1 như thú của mình */
      try { if (root.TTGBT && TTGBT.la(rt, 'prismatic') && TTGBT.lapLanh) TTGBT.lapLanh(c, pt.x, pt.y - pt.z + 4, pk, rt.id, tl); } catch (e) {}
      try { if (root.TTGBT && rt.bt && TTGBT.veHuyHieuDau) TTGBT.veHuyHieuDau(c, rt, pt.x, pt.y - pt.z + 4, pk, rt.id, tl); } catch (e) {}
    }
    try {
      if (root.TTGRUNE) { c.save(); c.translate(pt.x, pt.y); c.scale(sc, sc); TTGRUNE.ring(c, rk, 0, 0, t, 'truoc'); c.restore(); }
      if (root.TTGSEN) TTGSEN.draw(c, rt.taiSinh | 0, pt.x, pt.y - pt.z * .7, t, pk * ax, 'truoc');
    } catch (e3) { try { c.restore(); } catch (e4) {} }
  }
  /* nội suy vị trí người khác: vẽ ở vị trí họ đã đứng cách đây DELAY ms (theo giờ máy chủ), tuyến tính giữa 2 mẫu kề nhau; quá mẫu cuối thì đoán tiếp tối đa 300ms theo vận tốc nếu mẫu cuối đang đi; rồi làm mượt nhẹ */
  function noiSuy(o, dt) {
    var B = o.buf, n = B ? B.length : 0, rt, a, b, i, kk, tx, ty, l, pv, dd, ex, s, px = o.x, py = o.y;
    if (!n) { s = Math.min(1, dt * 10); o.x += (o.tx - o.x) * s; o.y += (o.ty - o.y) * s; o.mv = Math.abs(o.tx - o.x) + Math.abs(o.ty - o.y) > 2; return; }
    rt = Date.now() + OFF - DELAY;
    if (rt <= B[0].t) { a = B[0]; tx = a.x; ty = a.y; }
    else if (rt >= B[n - 1].t) {
      l = B[n - 1]; a = l; tx = l.x; ty = l.y;
      if (n > 1 && l.m) { pv = B[n - 2]; dd = l.t - pv.t; if (dd > 20 && dd < 1500) { ex = Math.min(rt - l.t, 300); tx += (l.x - pv.x) / dd * ex; ty += (l.y - pv.y) / dd * ex; } }
    } else {
      for (i = n - 1; i > 0; i--) if (B[i - 1].t <= rt) break;
      a = B[i - 1]; b = B[i]; kk = (rt - a.t) / Math.max(1, b.t - a.t);
      if (Math.abs(b.x - a.x) + Math.abs(b.y - a.y) > 450) { tx = kk < .5 ? a.x : b.x; ty = kk < .5 ? a.y : b.y; }   /* dịch chuyển xa (vào trận / hồi sinh): không trượt qua cả bản đồ */
      else { tx = a.x + (b.x - a.x) * kk; ty = a.y + (b.y - a.y) * kk; }
    }
    if (Math.abs(tx - o.x) + Math.abs(ty - o.y) > 450) { o.x = tx; o.y = ty; }
    else { s = Math.min(1, dt * 22); o.x += (tx - o.x) * s; o.y += (ty - o.y) * s; }
    if (a) { o.f = a.f; o.d = a.d; }
    o.mv = Math.hypot(o.x - px, o.y - py) > dt * 6;
  }
  function veMot(c, o, k, now, dt) {
    var mv, st, fi, hf, hy, used, dhImg = null, dh, top, di;
    noiSuy(o, dt);
    mv = !!o.mv;
    if (mv) o.walk = (o.walk || 0) + dt * 12; else o.walk = 0;
    var hon = false; try { hon = !!(root.TTGMAP && TTGMAP.bicanhLaHon && TTGMAP.bicanhLaHon(o.u)); } catch (e) {}   /* Bí Cảnh: đồng đội đã gục = hồn ma (không vẽ người + thú) */
    var src = anhDi(o.g, o.s, o.d);
    if (hon) { st = null; try { TTGMAP.bicanhVeHon(c, o.x, o.y, o.d, o.f); } catch (e) { try { c.restore(); } catch (e2) {} } }
    else {
    try { vePetKhac(c, o, k, dt, mv); } catch (e) { try { c.restore(); } catch (e2) {} }
    st = img(src);
    c.save(); c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(o.x, o.y, k * .3, k * .1, 0, 0, 6.2832); c.fill(); c.restore();
    c.save(); c.translate(o.x, o.y); c.scale((o.d === 'truoc' || o.d === 'sau') ? 1 : o.f, 1);
    if (st) { fi = mv ? Math.floor(o.walk / 1.5) % 4 : 1; c.drawImage(st, fi * 512, 0, 512, 512, -k / 2, -k, k, k); }
    else if (imgBad(src)) { var fb = img(anhMap(o.g, o.s)); if (fb) c.drawImage(fb, -k / 2, -k, k, k); }
    c.restore();
    }
    hf = st ? (o.d === 'truoc' ? .051 : (o.d === 'sau' ? .115 : .133)) : .051; hy = o.y - k + hf * k;
    used = nameTag(c, o.x, hy, k * .15, o.n); top = hy - used;
    if (o.h) {
      try { dh = root.TTGDH && TTGDH.by(o.h); di = dh && dh.img ? img(dh.img) : null; } catch (e) { di = null; }
      if (di) { var tw = k * 1.35, th = tw * di.naturalHeight / di.naturalWidth; c.save(); c.imageSmoothingEnabled = true; c.drawImage(di, o.x - tw / 2, top - 1 - th, tw, th); c.restore(); top -= th + 1; }
    }
    if (o.bub) { if (o.bub.until > Date.now()) balloon(c, o.x, top, o.bub.text, k); else o.bub = null; }
  }
  function veNguoiKhac(c, k) {
    var now = performance.now(), dt = lastDraw ? Math.min(0.1, (now - lastDraw) / 1000) : 0.016, u, arr = [], t = Date.now() + OFF, i;
    lastDraw = now;
    for (u in OTH) { if (t - OTH[u].t > STALE) { delete OTH[u]; continue; } arr.push(OTH[u]); }
    if (arr.length > MAX_OTH && ST) { arr.sort(function (a, b) { return Math.hypot(a.x - ST.x, a.y - ST.y) - Math.hypot(b.x - ST.x, b.y - ST.y); }); arr.length = MAX_OTH; }
    arr.sort(function (a, b) { return a.y - b.y; });
    for (i = 0; i < arr.length; i++) { try { veMot(c, arr[i], k, now, dt); } catch (e) { try { c.restore(); } catch (e2) {} } }
  }

  /* ---------- móc vào vòng vẽ bản đồ: TTGDHDAU.draw (89 gọi ngay sau khi vẽ nhân vật mình) ---------- */
  var ANC = null;
  function mapDraw(c, cx, headY, w) {
    var k = 64, now = performance.now(), y0, dx, dy, ndir;
    try { k = TTGMAP.CFG.nhanVat.kich || 64; } catch (e) {}
    y0 = headY + k * (1 - .133);   /* y chân ước lượng (sai tối đa vài px do độ cao đầu theo hướng, đủ cho vị trí người khác thấy) */
    if (!ST) { ST = { x: cx, y: y0, face: 1, dir: 'phai', moving: false, t: now }; ANC = { x: cx, y: y0 }; }
    else {
      dx = cx - ST.x; dy = y0 - ST.y;
      ST.moving = Math.abs(dx) > .01 || Math.abs(dy) > .01;
      if (Math.abs(dx) > .05) ST.face = dx < 0 ? -1 : 1;
      if (ANC) { var ax = cx - ANC.x, ay = y0 - ANC.y; if (Math.hypot(ax, ay) >= 6) { ndir = (Math.abs(ay) > Math.abs(ax) * 1.2) ? (ay > 0 ? 'truoc' : 'sau') : 'phai'; ST.dir = ndir; ANC = { x: cx, y: y0 }; } }
      ST.x = cx; ST.y = y0; ST.t = now;
    }
    ST.t = now;
    if (R.on) veNguoiKhac(c, k);
  }
  function hookDraw() {
    var H = root.TTGDHDAU; if (!H || typeof H.draw !== 'function') return false;
    if (H.draw.__cdv) return true;
    var o = H.draw;
    H.draw = function (c) {
      var r = o.apply(this, arguments);
      try { if (c && c.canvas && c.canvas.id !== 'g' && expOn()) mapDraw(c, arguments[1], arguments[2], arguments[3]); } catch (e) {}
      return r;
    };
    H.draw.__cdv = 1; return true;
  }

  /* ---------- vòng cập nhật ---------- */
  function tick() {
    var m = null, vungOk = false;
    if (expOn()) m = 'vung'; else if (trongDoi()) m = 'doi';
    if (m) dungUI();
    setMode(m);
    if (!m && !MODE && !R.on) return;
    if (m && FAB) dem();
    vungOk = (expOn() || bcTran()) && !!SLUG && khoiFB();   /* Bí Cảnh: đang vào trận 1v1 thì GIỮ chỗ đứng cho đồng đội thấy (trước đây biến mất ngay rồi hiện lại) */
    if (R.on && (!vungOk || R.slug !== SLUG)) vungRoi();
    if (!R.on && vungOk) vungVao();
  }
  setInterval(function () { try { hookMap(); hookDraw(); } catch (e) {} }, 700);
  setInterval(function () { try { khoiFB(); } catch (e) {} }, 1500);   /* nghe hộp thư sớm để khách kịp nhận tin 'team' của chủ (lấy tên người nói) */
  setInterval(function () { try { tick(); } catch (e) { console.warn('[chat-doi-vung]', e); } }, 250);
  setInterval(function () { try { if (R.on) vungPub(); } catch (e) {} }, 100);   /* vòng gửi vị trí riêng (trước đây chung vòng 250ms nên thực tế chỉ ~2 lần/giây => giật) */
  css();

  root.TTGCHATDV = { mode: function () { return MODE; }, mo: toggle, gui: guiChat, nguoiVung: function () { return vungNguoi(); } };
})(typeof window !== 'undefined' ? window : globalThis);
