/* 120-chat-tham-hiem.js (01/12/2026) - CHAT BÓNG BÓNG TRÊN ĐẦU NHÂN VẬT khi đang THÁM HIỂM (màn bản đồ TTGMAP, 89-tham-hiem-map.js).
   Khi đang đi trên bản đồ: có nút 💬 ở góc trên-trái. Bấm mở thanh chat ở đáy màn hình (ô nhập + 😜 sticker hài + Gửi). Gửi xong, bong bóng nổi NGAY trên đầu nhân vật
   (kiểu bong bóng của nhân vật ở sảnh: nền xanh nhạt, viền xanh, chữ xanh đậm, có đuôi), đi theo nhân vật, vài giây rồi tự tắt. Tin cũng được gửi vào CHAT CHUNG (nếu đang cooldown 10s của chat chung thì chỉ hiện bóng).
   Vị trí đầu nhân vật: KHÔNG sửa 89. Bọc TTGDHDAU.ten (78-danh-hieu-tren-dau.js), hàm mà drawPlayer của 89 gọi mỗi khung để vẽ biệt danh sát đỉnh đầu; lấy toạ độ + ma trận canvas lúc đó
   đổi ra toạ độ màn hình. Chỉ ghi nhận khi TTGMAP.active() và canvas không phải canvas sảnh (#g). Không có toạ độ (chưa gọi được) thì bóng hiện gần giữa màn hình (camera luôn bám nhân vật).
   Gõ chữ không làm nhân vật đi (WASD) và Esc chỉ đóng thanh chat (không thoát bản đồ): chặn nổi bọt phím ở thanh chat.
   Dùng bảng sticker của 119-chat-vui.js (TTGCHATVUI.stk). CHƯA CHẠY THỬ (không chạy được game trong môi trường làm việc). */
(function (root) {
  'use strict';
  if (root.TTGCHATTX) return;
  var FB_STK = [['🤡', 'Tui hề'], ['🤣', 'Cười xỉu'], ['😭', 'Khóc ròng'], ['😎', 'Dễ ẹc']];
  var MAXLEN = 80, GIAN = 1200;
  var A = null, BUB = null, BTN = null, BAR = null, lastSend = 0, raf = 0;

  function $(id) { return document.getElementById(id); }
  function mk(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function toast(t) { try { if (root.TTGTBAO && TTGTBAO.toast) TTGTBAO.toast(t, 1800); } catch (e) {} }
  function clamp(x, a, b) { return x < a ? a : (x > b ? b : x); }
  function stk() { return (root.TTGCHATVUI && TTGCHATVUI.stk) || FB_STK; }
  function laKao(e) { return e.length > 3; }
  function expOn() { try { return !!(root.TTGMAP && TTGMAP.active && TTGMAP.active()); } catch (e) { return false; } }
  function coDanhHieu() { try { var tb = root.TTGTB, a = tb && tb.dangMac ? tb.dangMac() : null, i; if (a) for (i = 0; i < a.length; i++) if (a[i] && a[i].dh && a[i].img) return true; } catch (e) {} return false; }
  function chuanTin(t) { return String(t == null ? '' : t).replace(/[\u0000-\u001f<>]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, MAXLEN); }

  function css() {
    if ($('tx2-css')) return;
    var s = document.createElement('style'); s.id = 'tx2-css';
    s.textContent =
      '.tx2-e{font-family:system-ui,"Apple Color Emoji","Noto Color Emoji","Segoe UI Emoji",sans-serif;white-space:nowrap}' +
      '.tx2-fab{position:fixed;left:max(10px,env(safe-area-inset-left));top:max(8px,env(safe-area-inset-top));z-index:60;display:none;width:46px;height:46px;padding:0;border:2px solid #e2b75a;border-radius:50%;background:linear-gradient(180deg,rgba(58,34,8,.94),rgba(22,12,4,.94));font-size:22px;line-height:1;cursor:pointer;touch-action:manipulation;box-shadow:0 3px 8px rgba(0,0,0,.55);-webkit-tap-highlight-color:transparent}.tx2-fab.on{display:block}.tx2-fab:active{transform:scale(.92)}' +
      '.tx2-bb{position:fixed;left:0;top:0;z-index:61;max-width:min(62vw,250px);pointer-events:none;will-change:transform}' +
      '.tx2-bi{position:relative;padding:5px 10px;background:rgba(240,250,255,.97);color:#17304a;border:2px solid #5aa6d8;border-radius:10px;font:700 14px/1.25 "Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif;text-align:center;word-break:break-word;box-shadow:0 2px 6px rgba(0,0,0,.4);transform-origin:50% 100%;animation:tx2-pop .26s ease-out}' +
      '.tx2-bi:after{content:"";position:absolute;left:50%;bottom:-9px;margin-left:-7px;border:7px solid transparent;border-top-color:#5aa6d8;border-bottom:0}' +
      '.tx2-bi:before{content:"";position:absolute;left:50%;bottom:-6px;margin-left:-5px;border:5px solid transparent;border-top-color:rgba(240,250,255,.97);border-bottom:0;z-index:2}' +
      '@keyframes tx2-pop{0%{transform:scale(.3);opacity:0}60%{transform:scale(1.12);opacity:1}100%{transform:scale(1)}}' +
      '.tx2-bi .tx2-e{display:block;font-size:40px;line-height:1.1}.tx2-bi .tx2-e.k{font-size:22px}.tx2-bi .tx2-c{display:block;font-size:12px;color:#2f6f9f}' +
      '.tx2-bar{position:fixed;left:50%;bottom:calc(6px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);z-index:62;display:none;align-items:center;gap:6px;width:min(92vw,480px);box-sizing:border-box;padding:5px 8px;background:rgba(14,10,6,.93);border:2px solid #8a6a28;border-radius:12px;font-family:"Noto Serif",Georgia,serif}.tx2-bar.on{display:flex}' +
      '.tx2-bar input{flex:1;min-width:0;height:34px;box-sizing:border-box;padding:0 10px;font-size:16px;color:#ffe9a8;background:#1a140a;border:2px solid #6b5220;border-radius:9px;outline:none}.tx2-bar input::placeholder{color:#a98d52}' +
      '.tx2-b{flex:none;height:34px;padding:0 12px;font-size:16px;font-weight:800;color:#ffe27a;background:#3a2a0a;border:2px solid #ffd24a;border-radius:9px;cursor:pointer;-webkit-tap-highlight-color:transparent}.tx2-b.e{padding:0 8px;font-size:20px;background:#1a140a;border-color:#6b5220}' +
      '.tx2-pn{position:absolute;left:0;right:0;bottom:calc(100% + 6px);display:none;grid-template-columns:repeat(4,1fr);gap:6px;max-height:42vh;overflow-y:auto;padding:8px;box-sizing:border-box;background:rgba(14,10,6,.97);border:2px solid #8a6a28;border-radius:12px}.tx2-pn.show{display:grid}' +
      '.tx2-pn button{display:flex;flex-direction:column;align-items:center;justify-content:center;min-width:0;margin:0;padding:5px 2px;border:2px solid #6b5220;border-radius:9px;background:#1a140a;color:#ffe9a8;line-height:1.05;cursor:pointer;-webkit-tap-highlight-color:transparent}.tx2-pn .tx2-e{font-size:26px}.tx2-pn .tx2-e.k{font-size:13px}.tx2-pn .tx2-c{font-size:12px;color:#ffd24a}';
    document.head.appendChild(s);
  }

  /* ---------- lấy vị trí đầu nhân vật từ lệnh vẽ biệt danh của 89 ---------- */
  function hook() {
    var H = root.TTGDHDAU; if (!H || typeof H.ten !== 'function') return false;
    if (H.ten.__tx2) return true;
    var o = H.ten;
    H.ten = function (c) {
      var r = o.apply(this, arguments);
      try {
        if (BUB && c && c.canvas && c.canvas.id !== 'g' && expOn()) {
          var m = c.getTransform();
          A = { x: arguments[1], y: arguments[2], used: +r || 0, a: m.a, d: m.d, e: m.e, f: m.f, cv: c.canvas, t: performance.now() };
        }
      } catch (e) {}
      return r;
    };
    H.ten.__tx2 = 1; return true;
  }
  function viTri() {   /* toạ độ màn hình (px) ngay trên đầu nhân vật: trên biệt danh + danh hiệu */
    var w = window.innerWidth, h = window.innerHeight, sx = w / 2, sy = h / 2 - 40;
    if (A && A.cv && A.cv.isConnected && performance.now() - A.t < 500) {
      var r = A.cv.getBoundingClientRect(), kx = r.width / A.cv.width, ky = r.height / A.cv.height;
      var top = A.y - (A.used + 3 + (coDanhHieu() ? 26 : 0));
      sx = r.left + (A.a * A.x + A.e) * kx;
      sy = r.top + (A.d * top + A.f) * ky - 6;
    }
    return { x: sx, y: sy };
  }

  /* ---------- bong bóng ---------- */
  function sticker(el, txt) {
    var L = stk(), i, s;
    for (i = 0; i < L.length; i++) if (L[i][0] + ' ' + L[i][1] === txt) { s = L[i]; break; }
    if (!s) return false;
    el.textContent = ''; el.appendChild(mk('span', 'tx2-e' + (laKao(s[0]) ? ' k' : ''), s[0])); el.appendChild(mk('span', 'tx2-c', s[1])); return true;
  }
  function anBong() { if (BUB) { try { BUB.el.remove(); } catch (e) {} BUB = null; } A = null; }
  function tick() {
    raf = 0; if (!BUB) return;
    var now = performance.now(), age = now - BUB.t0, w = window.innerWidth, p, fade;
    if (!expOn() || age > BUB.dur) { anBong(); return; }
    p = viTri();
    BUB.el.style.transform = 'translate(' + Math.round(clamp(p.x, 90, w - 90)) + 'px,' + Math.round(Math.max(64, p.y)) + 'px) translate(-50%,-100%)';
    fade = BUB.dur - age; BUB.el.style.opacity = fade < 300 ? String(Math.max(0, fade / 300)) : '1';
    raf = requestAnimationFrame(tick);
  }
  function hienBong(text) {
    css(); anBong();
    var b = mk('div', 'tx2-bb'), i = mk('div', 'tx2-bi');
    if (!sticker(i, text)) i.textContent = text;
    b.appendChild(i); document.body.appendChild(b);
    BUB = { el: b, t0: performance.now(), dur: Math.min(6500, 2600 + text.length * 60) };
    if (!raf) raf = requestAnimationFrame(tick);
  }

  /* ---------- gửi: bóng trên đầu + chat chung (nếu được) ---------- */
  function guiChung(text) {
    try {
      if (!(root.firebase && firebase.apps && firebase.apps.length && firebase.auth && firebase.database)) return;
      var u = firebase.auth().currentUser; if (!u || u.isAnonymous) return;
      if (root.TTGNET && TTGNET.blocked && TTGNET.blocked()) return;
      var m = { name: String((root.TTGACC && TTGACC.nick) || 'Người chơi').slice(0, 20), text: text.slice(0, 200), t: firebase.database.ServerValue.TIMESTAMP }, dh = '', a, i;
      try { a = root.TTGTB && TTGTB.dangMac ? TTGTB.dangMac() : []; for (i = 0; i < a.length; i++) if (a[i] && a[i].dh && /^(admin|vip[1-7]|top[1-3])$/.test(a[i].dh)) { dh = a[i].dh; break; } } catch (e) {}
      var ref = firebase.database().ref('chat/' + u.uid);
      if (dh) m.dh = dh;
      ref.set(m).catch(function () { if (dh) { delete m.dh; ref.set(m).catch(function () {}); } });   /* đang cooldown 10s của chat chung hoặc luật chưa cho: bỏ qua, bóng vẫn hiện */
    } catch (e) {}
  }
  function gui(text) {
    text = chuanTin(text); if (!text) return false;
    var now = Date.now();
    if (!expOn()) return false;
    if (now - lastSend < GIAN) { toast('Từ từ thôi, nói nhanh quá!'); return false; }
    lastSend = now; hienBong(text); guiChung(text); return true;
  }

  /* ---------- nút 💬 + thanh chat ---------- */
  function dungBar() {
    if (BAR) return BAR;
    css();
    var bar = mk('div', 'tx2-bar'), pn = mk('div', 'tx2-pn'), eb = mk('button', 'tx2-b e tx2-e', '😜'), inp = mk('input'), sb = mk('button', 'tx2-b', 'Gửi');
    eb.type = 'button'; sb.type = 'button'; inp.type = 'text'; inp.maxLength = MAXLEN; inp.placeholder = 'Nói gì đó...'; inp.setAttribute('autocomplete', 'off'); inp.setAttribute('enterkeyhint', 'send');
    function dong() { bar.classList.remove('on'); pn.classList.remove('show'); inp.blur(); }
    function xong() { if (gui(inp.value)) { inp.value = ''; dong(); } }
    stk().forEach(function (s) {
      var b = mk('button'); b.type = 'button'; b.title = s[1];
      b.appendChild(mk('span', 'tx2-e' + (laKao(s[0]) ? ' k' : ''), s[0])); b.appendChild(mk('span', 'tx2-c', s[1]));
      b.addEventListener('click', function (ev) { ev.preventDefault(); if (gui(s[0] + ' ' + s[1])) dong(); });
      pn.appendChild(b);
    });
    eb.addEventListener('click', function (ev) { ev.preventDefault(); pn.classList.toggle('show'); });
    sb.addEventListener('click', function (ev) { ev.preventDefault(); xong(); });
    bar.addEventListener('keydown', function (ev) { ev.stopPropagation(); if (ev.key === 'Enter') { ev.preventDefault(); xong(); } else if (ev.key === 'Escape') { ev.preventDefault(); dong(); } });   /* WASD không làm nhân vật đi, Esc chỉ đóng thanh chat */
    bar.addEventListener('keyup', function (ev) { ev.stopPropagation(); });
    bar.appendChild(pn); bar.appendChild(eb); bar.appendChild(inp); bar.appendChild(sb);
    document.body.appendChild(bar);
    function fit() {   /* né bàn phím */
      try { var vv = window.visualViewport; if (!vv || document.activeElement !== inp) { bar.style.bottom = ''; return; } bar.style.bottom = (Math.max(0, window.innerHeight - (vv.offsetTop + vv.height)) + 6) + 'px'; } catch (e) {}
    }
    inp.addEventListener('focus', function () { fit(); setTimeout(fit, 250); setTimeout(fit, 600); });
    inp.addEventListener('blur', function () { setTimeout(fit, 50); });
    try { if (window.visualViewport) { visualViewport.addEventListener('resize', fit); visualViewport.addEventListener('scroll', fit); } } catch (e) {}
    bar._in = inp; bar._dong = dong; BAR = bar;
    return bar;
  }
  function capNhat() {   /* chỉ hiện nút/thanh chat khi đang đi trên bản đồ thám hiểm (vào trận / thoát bản đồ thì ẩn hết) */
    var on = expOn();
    if (on) {
      css();
      if (!BTN) {
        BTN = mk('button', 'tx2-fab tx2-e', '💬'); BTN.type = 'button'; BTN.title = 'Chat';
        BTN.addEventListener('click', function (ev) {
          ev.preventDefault(); var b = dungBar(), mo = !b.classList.contains('on');
          if (mo) { b.classList.add('on'); try { b._in.focus(); } catch (e) {} } else b._dong();
        });
        document.body.appendChild(BTN);
      }
      BTN.classList.add('on');
    } else {
      if (BTN) BTN.classList.remove('on');
      if (BAR) BAR._dong();
      if (BUB) anBong();
    }
  }

  setInterval(function () { try { hook(); } catch (e) {} }, 1000);
  setInterval(function () { try { capNhat(); } catch (e) {} }, 300);
  root.TTGCHATTX = { gui: gui, hien: hienBong };
})(typeof window !== 'undefined' ? window : globalThis);
