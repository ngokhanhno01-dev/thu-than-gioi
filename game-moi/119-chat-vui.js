/* 119-chat-vui.js (01/12/2026) - EMOJI HÀI cho chat chung + CHAT BÓNG BÓNG trong phòng Lập đội (Tháp Thí Luyện).
   1) CHAT CHUNG (86c-online-chat.js): thêm nút 😜 cạnh ô nhập, bấm mở bảng "sticker" emoji hài. Chọn 1 cái = gửi luôn tin dạng "🤡 Tui hề" (chữ thường, KHÔNG cần đổi luật RTDB).
      Tin nào đúng dạng sticker thì hiện to (emoji lớn + chú thích). Không sửa 86c: tự gắn vào #ol-chat khi nó xuất hiện. Vẫn chịu cooldown 10s của chat chung.
   2) CHAT TRONG ĐỘI (Tháp): khi bảng Lập đội đang mở (chủ nhóm hoặc khách), hiện thanh chat nhỏ ở đáy màn hình (ô nhập + 😜 + Gửi). Gửi xong,
      bóng chat nổi LÊN NGAY trên ô của người đó trong bảng đội (5 giây rồi tự tắt). Chủ nhóm làm "trạm chuyển": khách gửi cho chủ, chủ phát lại cho các thành viên khác.
      Đi qua hộp thư thapMsg/{uid} sẵn có (luật V5 chỉ đòi from + k, from = uid người gửi) nên KHÔNG cần đổi luật. 118 gặp k:'tc' thì bỏ qua (và xóa thư như mọi thư khác).
   Không đụng 118: lấy danh sách ô của chủ qua TTGTHAP.doi.slot(), khách biết chủ + danh sách ô nhờ nghe tin 'team' trong hộp thư của chính mình.
   CHƯA CHẠY THỬ (không chạy được game trong môi trường làm việc). */
(function (root) {
  'use strict';
  if (root.TTGCHATVUI) return;
  /* [emoji, chú thích]: tin gửi đi = emoji + ' ' + chú thích */
  var STK = [
    ['🤡', 'Tui hề'], ['🤣', 'Cười xỉu'], ['😭', 'Khóc ròng'], ['🥴', 'Say rồi'],
    ['💩', 'Đen thôi'], ['🐸', 'Ếch ngồi'], ['🙈', 'Hông thấy gì'], ['🥵', 'Nóng chảy'],
    ['🐔', 'Gà quá'], ['🔥', 'Cháy luôn'], ['😎', 'Dễ ẹc'], ['😴', 'Buồn ngủ'],
    ['🍜', 'Đói quá'], ['🦆', 'Quạc quạc'], ['🤌', 'Ơ kìa'], ['🗿', 'Đơ luôn'],
    ['(╯°□°)╯︵ ┻━┻', 'Lật bàn'], ['¯\\_(ツ)_/¯', 'Kệ đi'], ['( ͡° ͜ʖ ͡°)', 'Hehe'], ['(ง •̀_•́)ง', 'Chiến thôi']
  ];
  var STKMAP = {}, i0;
  for (i0 = 0; i0 < STK.length; i0++) STKMAP[STK[i0][0] + ' ' + STK[i0][1]] = STK[i0];
  var MAXLEN = 80, GIAN = 1200, TG = 5000;   /* độ dài tin trong đội / giãn cách gửi (ms) / thời gian bóng chat hiện (ms) */

  function $(id) { return document.getElementById(id); }
  function toast(t) { try { if (root.TTGTBAO && TTGTBAO.toast) TTGTBAO.toast(t, 1800); } catch (e) {} }
  function mk(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function laKao(e) { return e.length > 3; }   /* kaomoji dài hơn emoji: chữ nhỏ lại */

  /* ---------- CSS ---------- */
  function css() {
    if ($('cv-css')) return;
    var s = document.createElement('style'); s.id = 'cv-css';
    var u = 'var(--u,1px)';
    s.textContent =
      /* chat chung */
      '#ol-in{width:50.5%!important}' +
      '#cv-eb{position:absolute;left:61%;top:79%;width:9.4%;height:9.4%;margin:0;padding:0;background:transparent;border:0;cursor:pointer;pointer-events:auto;font-size:5.4cqw;line-height:1;-webkit-tap-highlight-color:transparent}#cv-eb:active{transform:scale(.88)}' +
      '#cv-ep{position:absolute;left:9.6%;top:30.5%;width:80.8%;height:44%;z-index:3;display:none;grid-template-columns:repeat(4,1fr);gap:1cqw;align-content:start;overflow-y:auto;padding:1.2cqw;box-sizing:border-box;background:rgba(5,12,16,.97);border:.5cqw solid #397858;border-radius:1.5cqw}#cv-ep.show{display:grid}' +
      '#cv-ep button,.cv-pn button{margin:0;padding:.6cqw .2cqw;min-width:0;border:.3cqw solid #25503c;border-radius:1.2cqw;background:#0b1c22;color:#f5edcf;font-family:"VT323",monospace;cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:center;line-height:1.05;-webkit-tap-highlight-color:transparent}#cv-ep button:active{background:#1a3a44}' +
      '.cv-e{font-family:system-ui,"Apple Color Emoji","Noto Color Emoji","Segoe UI Emoji",sans-serif;white-space:nowrap}' +
      '#cv-ep .cv-e{font-size:7cqw}#cv-ep .cv-e.k{font-size:3.4cqw}#cv-ep .cv-c{font-size:3.4cqw;color:#72e4b0}' +
      '#ol-msgs .cv-stk{display:inline-flex;align-items:center;gap:1.4cqw;vertical-align:middle}#ol-msgs .cv-stk .cv-e{font-size:7cqw}#ol-msgs .cv-stk .cv-e.k{font-size:4.4cqw}#ol-msgs .cv-stk .cv-c{font-size:4cqw;color:#9ff4ff}' +
      /* bóng chat trong ô đội */
      '.cv-bb{position:absolute;left:50%;top:calc(' + u + '*98);transform:translateX(-50%);z-index:5;max-width:92%;padding:calc(' + u + '*6) calc(' + u + '*12);background:#fffbe8;color:#2a1a05;border:calc(' + u + '*3) solid #6b4a12;border-radius:calc(' + u + '*14);font:700 calc(' + u + '*24)/1.2 "Noto Serif",Georgia,serif;text-align:center;word-break:break-word;pointer-events:none;box-shadow:0 calc(' + u + '*3) 0 rgba(0,0,0,.45)}' +
      '.cv-bb::after{content:"";position:absolute;left:50%;bottom:calc(' + u + '*-11);margin-left:calc(' + u + '*-8);border:calc(' + u + '*8) solid transparent;border-top-color:#6b4a12;border-bottom:0}' +
      '.cv-bb.in{animation:cv-pop .22s ease-out}@keyframes cv-pop{from{transform:translateX(-50%) scale(.4);opacity:0}to{transform:translateX(-50%) scale(1);opacity:1}}' +
      '.cv-bb .cv-e{display:block;font-size:calc(' + u + '*48);line-height:1.1}.cv-bb .cv-e.k{font-size:calc(' + u + '*26)}.cv-bb .cv-c{display:block;font-size:calc(' + u + '*20);color:#7a4a00}' +
      /* thanh chat đội (đáy màn hình) */
      '#cv-bar{position:fixed;left:50%;bottom:calc(6px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);z-index:95;display:none;align-items:center;gap:6px;width:min(92vw,480px);box-sizing:border-box;padding:5px 8px;background:rgba(14,10,6,.93);border:2px solid #8a6a28;border-radius:12px;font-family:"Noto Serif",Georgia,serif}#cv-bar.on{display:flex}' +
      '#cv-bar input{flex:1;min-width:0;height:34px;box-sizing:border-box;padding:0 10px;font-size:16px;color:#ffe9a8;background:#1a140a;border:2px solid #6b5220;border-radius:9px;outline:none}#cv-bar input::placeholder{color:#a98d52}' +
      '#cv-bar .cv-b{flex:none;height:34px;padding:0 12px;font-size:16px;font-weight:800;color:#ffe27a;background:#3a2a0a;border:2px solid #ffd24a;border-radius:9px;cursor:pointer;-webkit-tap-highlight-color:transparent}#cv-bar .cv-b.e{padding:0 8px;font-size:20px;background:#1a140a;border-color:#6b5220}' +
      '.cv-pn{position:absolute;left:0;right:0;bottom:calc(100% + 6px);display:none;grid-template-columns:repeat(4,1fr);gap:6px;max-height:42vh;overflow-y:auto;padding:8px;box-sizing:border-box;background:rgba(14,10,6,.97);border:2px solid #8a6a28;border-radius:12px}.cv-pn.show{display:grid}' +
      '.cv-pn button{padding:5px 2px;border:2px solid #6b5220;border-radius:9px;background:#1a140a;color:#ffe9a8}.cv-pn .cv-e{font-size:26px}.cv-pn .cv-e.k{font-size:13px}.cv-pn .cv-c{font-size:12px;color:#ffd24a}';
    document.head.appendChild(s);
  }

  /* ---------- bảng sticker (dùng cho cả chat chung và thanh chat đội) ---------- */
  function dungNut(box, onPick) {
    STK.forEach(function (s) {
      var b = mk('button'); b.type = 'button'; b.title = s[1];
      b.appendChild(mk('span', 'cv-e' + (laKao(s[0]) ? ' k' : ''), s[0])); b.appendChild(mk('span', 'cv-c', s[1]));
      b.addEventListener('click', function (ev) { ev.preventDefault(); ev.stopPropagation(); onPick(s[0] + ' ' + s[1]); });
      box.appendChild(b);
    });
  }
  function dungSticker(el, txt) {   /* đổ emoji to + chú thích vào phần tử (txt phải là đúng 1 sticker) */
    var s = STKMAP[txt]; if (!s) return false;
    el.textContent = ''; el.appendChild(mk('span', 'cv-e' + (laKao(s[0]) ? ' k' : ''), s[0])); el.appendChild(mk('span', 'cv-c', s[1])); return true;
  }

  /* ---------- 1) CHAT CHUNG: nút 😜 + bảng sticker + hiện sticker to ---------- */
  function ganChatChung() {
    var p = $('ol-chat'), f = $('ol-form'), inp = $('ol-in'), m = $('ol-msgs');
    if (!p || !f || !inp || !m) return false;
    if ($('cv-eb')) return true;
    css();
    var b = mk('button', null, '😜'); b.type = 'button'; b.id = 'cv-eb'; b.title = 'Emoji hài'; b.className = 'cv-e';
    f.appendChild(b);
    var pn = mk('div'); pn.id = 'cv-ep'; p.appendChild(pn);
    dungNut(pn, function (txt) {
      pn.classList.remove('show'); inp.value = txt;
      try { f.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true })); } catch (e) {}   /* chạy form.onsubmit của 86c -> send(); đang trong cooldown thì chữ vẫn nằm trong ô để bấm Gửi sau */
    });
    b.addEventListener('click', function (ev) { ev.preventDefault(); ev.stopPropagation(); pn.classList.toggle('show'); });
    var xong = function () {
      var xs = m.querySelectorAll('.tx:not([data-s])'), i, x;
      for (i = 0; i < xs.length; i++) { x = xs[i]; x.setAttribute('data-s', '1'); if (STKMAP[x.textContent]) { var t = x.textContent; x.classList.add('cv-stk'); dungSticker(x, t); } }
    };
    try { new MutationObserver(xong).observe(m, { childList: true, subtree: true }); } catch (e) {}
    xong();
    return true;
  }

  /* ---------- 2) CHAT TRONG ĐỘI ---------- */
  var ME = null, DB = null, MR = null, OFF = 0, G = null, BUB = {}, lastSend = 0, lastIn = {}, BAR = null;
  function isHost() { try { return !!(root.TTGTHAP && TTGTHAP.doi && TTGTHAP.doi.dangBat && TTGTHAP.doi.dangBat()); } catch (e) { return false; } }
  function slotsHost() { try { return (root.TTGTHAP && TTGTHAP.doi && TTGTHAP.doi.slot && TTGTHAP.doi.slot()) || []; } catch (e) { return []; } }
  function khoiFB() {
    try {
      if (!(root.firebase && firebase.apps && firebase.apps.length && firebase.auth && firebase.database)) return false;
      var u = firebase.auth().currentUser; if (!u || u.isAnonymous) return false;
      if (ME === u.uid && MR) return true;
      if (MR) { try { MR.off('child_added', onMsg); } catch (e) {} MR = null; }
      ME = u.uid; DB = firebase.database(); G = null; BUB = {};
      try { DB.ref('.info/serverTimeOffset').on('value', function (s) { OFF = +s.val() || 0; }); } catch (e) {}
      MR = DB.ref('thapMsg/' + ME);
      MR.on('child_added', onMsg, function (e) { console.warn('[chat-doi] không nghe được hộp thư:', e && e.message); });
      return true;
    } catch (e) { console.warn('[chat-doi]', e); return false; }
  }
  function chuanSl(sl) {   /* mảng hoặc object (RTDB) -> mảng {tid,truong} */
    var a = Array.isArray(sl) ? sl : Object.keys(sl || {}).sort(function (x, y) { return x - y; }).map(function (k) { return sl[k]; });
    return a.map(function (x) { x = x || {}; return { tid: x.tid || '', truong: !!x.truong }; });
  }
  function onMsg(sn) {
    try {
      var v = sn.val(); if (!v || !v.k) return;
      if (v.ts && Date.now() + OFF - v.ts > 20000) return;   /* thư cũ */
      if (v.k === 'team') { if (v.from && v.sl) G = { host: v.from, sl: chuanSl(v.sl) }; return; }
      if (v.k === 'kick' || v.k === 'disband') { if (G && G.host === v.from) G = null; return; }
      if (v.k === 'tc') nhanTc(v);
    } catch (e) { console.warn('[chat-doi]', e); }
  }
  function chiSo(uid) {   /* ô (0..4) của người có uid này trong bảng đội, -1 nếu không thấy */
    var i, s, x;
    if (isHost()) { s = slotsHost(); for (i = 0; i < s.length; i++) { x = s[i]; if (!x) continue; if (uid === ME && x.truong) return i; if (x.tid && x.tid === uid) return i; } return -1; }
    if (G) for (i = 0; i < G.sl.length; i++) { x = G.sl[i]; if (uid === G.host && x.truong) return i; if (x.tid && x.tid === uid) return i; }
    return -1;
  }
  function chuanTin(t) { return String(t == null ? '' : t).replace(/[\u0000-\u001f<>]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, MAXLEN); }
  function gioiHan(src) { var n = Date.now(); if (lastIn[src] && n - lastIn[src] < 700) return false; lastIn[src] = n; return true; }
  function push(to, o) {
    try {
      var m = Object.assign({ from: ME, to: to, ts: firebase.database.ServerValue.TIMESTAMP }, o);
      DB.ref('thapMsg/' + to).push(m).catch(function (e) { console.warn('[chat-doi] gửi lỗi:', e && e.message); });
    } catch (e) { console.warn('[chat-doi]', e); }
  }
  function nhanTc(v) {
    var text = chuanTin(v.text), src, i, s;
    if (!text || !v.from) return;
    if (isHost()) {   /* chủ: nhận từ thành viên, hiện, rồi phát lại cho những người còn lại */
      s = slotsHost(); var ok = false; for (i = 0; i < s.length; i++) if (s[i] && s[i].tid === v.from) ok = true;
      if (!ok) return; src = v.from; if (!gioiHan(src)) return;
      hien(src, text);
      for (i = 0; i < s.length; i++) if (s[i] && s[i].tid && s[i].tid !== src) push(s[i].tid, { k: 'tc', src: src, text: text });
    } else {   /* khách: chỉ nhận từ chủ nhóm của mình */
      if (!G || v.from !== G.host) return;
      src = v.src || G.host; if (src === ME) return;
      if (v.src) { var in_ = false; for (i = 0; i < G.sl.length; i++) if (G.sl[i].tid === v.src) in_ = true; if (!in_) return; }
      if (!gioiHan(src)) return;
      hien(src, text);
    }
  }
  function hien(uid, text) { BUB[uid] = { text: text, t0: Date.now(), until: Date.now() + TG }; ve(); }
  function ve() {   /* gắn / gỡ bóng chat lên các ô trong bảng đội đang mở (bảng bị vẽ lại thì gắn lại) */
    var pp = document.querySelector('.tp-pp.doi'); if (!pp) return;
    var cards = pp.querySelectorAll('.dt-g > .dc'), now = Date.now(), cur = {}, u, i, c, b, d;
    css();
    for (u in BUB) { if (BUB[u].until <= now) { delete BUB[u]; continue; } i = chiSo(u); if (i >= 0 && cards[i]) cur[i] = BUB[u]; }
    for (i = 0; i < cards.length; i++) {
      c = cards[i]; b = c.querySelector('.cv-bb'); d = cur[i];
      if (!d) { if (b) b.remove(); continue; }
      if (!b) { b = mk('div', 'cv-bb'); c.appendChild(b); if (now - d.t0 < 400) b.classList.add('in'); }
      if (b._t !== d.text) { b._t = d.text; if (!dungSticker(b, d.text)) b.textContent = d.text; }
    }
  }
  function guiChat(text) {
    text = chuanTin(text); if (!text) return false;
    var now = Date.now(), host = isHost(), ts = [], s, i;
    if (now - lastSend < GIAN) { toast('Từ từ thôi, nói nhanh quá!'); return false; }
    if (!khoiFB()) { toast('Chưa kết nối máy chủ chat'); return false; }
    if (host) { s = slotsHost(); for (i = 0; i < s.length; i++) if (s[i] && s[i].tid) ts.push(s[i].tid); }
    else if (G && G.host) ts.push(G.host);
    else { toast('Bạn chưa ở trong đội'); return false; }
    lastSend = now; hien(ME, text);
    ts.forEach(function (t) { push(t, { k: 'tc', text: text }); });
    return true;
  }
  function dungBar() {
    if (BAR) return BAR;
    css();
    var bar = mk('div'); bar.id = 'cv-bar';
    var pn = mk('div', 'cv-pn'), eb = mk('button', 'cv-b e cv-e', '😜'), inp = mk('input'), sb = mk('button', 'cv-b', 'Gửi');
    eb.type = 'button'; sb.type = 'button'; inp.type = 'text'; inp.maxLength = MAXLEN; inp.placeholder = 'Nói gì đó với đội...'; inp.setAttribute('autocomplete', 'off'); inp.setAttribute('enterkeyhint', 'send');
    dungNut(pn, function (txt) { pn.classList.remove('show'); guiChat(txt); });
    eb.addEventListener('click', function (ev) { ev.preventDefault(); pn.classList.toggle('show'); });
    function gui() { if (guiChat(inp.value)) inp.value = ''; }
    sb.addEventListener('click', function (ev) { ev.preventDefault(); gui(); });
    bar.addEventListener('keydown', function (ev) { ev.stopPropagation(); if (ev.key === 'Enter') { ev.preventDefault(); gui(); } });   /* gõ chữ không kích hoạt phím tắt của game */
    bar.addEventListener('keyup', function (ev) { ev.stopPropagation(); });
    bar.appendChild(pn); bar.appendChild(eb); bar.appendChild(inp); bar.appendChild(sb);
    document.body.appendChild(bar);
    function fit() {   /* né bàn phím: đưa thanh chat lên trên bàn phím */
      try {
        var vv = window.visualViewport, typing = document.activeElement === inp;
        if (!vv || !typing) { bar.style.bottom = ''; return; }
        bar.style.bottom = (Math.max(0, window.innerHeight - (vv.offsetTop + vv.height)) + 6) + 'px';
      } catch (e) {}
    }
    inp.addEventListener('focus', function () { fit(); setTimeout(fit, 250); setTimeout(fit, 600); });
    inp.addEventListener('blur', function () { setTimeout(fit, 50); });
    try { if (window.visualViewport) { visualViewport.addEventListener('resize', fit); visualViewport.addEventListener('scroll', fit); } } catch (e) {}
    BAR = bar; BAR._pn = pn;
    return bar;
  }
  function capNhatBar() {   /* hiện thanh chat khi bảng Lập đội đang mở và mình là chủ hoặc khách trong đội */
    var pp = document.querySelector('.tp-pp.doi'), co = !!(pp && (isHost() || G));
    if (co) { khoiFB(); dungBar().classList.add('on'); }
    else if (BAR) { BAR.classList.remove('on'); if (BAR._pn) BAR._pn.classList.remove('show'); }
  }

  /* ---------- khởi động ---------- */
  setInterval(function () { try { ganChatChung(); } catch (e) {} }, 700);
  setInterval(function () { try { ve(); } catch (e) {} }, 150);
  setInterval(function () { try { capNhatBar(); } catch (e) {} }, 300);
  setInterval(function () { try { khoiFB(); } catch (e) {} }, 1500);   /* nghe hộp thư sớm để khách kịp nhận tin 'team' của chủ */

  root.TTGCHATVUI = { stk: STK, gui: guiChat, hien: hien };
})(typeof window !== 'undefined' ? window : globalThis);
