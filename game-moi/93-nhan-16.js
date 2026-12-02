/* 93-nhan-16.js - NHÃN "16+ / Chơi quá 180 phút một ngày sẽ ảnh hưởng xấu đến sức khỏe" ở sảnh, cạnh ô Danh Vọng.
   - Nhỏ vừa đủ đọc chữ (rộng 20% bề ngang màn hình, trong khoảng RONG.min..RONG.max px). Chỉ hiện ở sảnh (cùng điều kiện nút chat 86c-online-chat.js), vào trận/màn khác thì ẩn.
   - Người chơi KÉO được; vị trí nhớ theo máy ở localStorage 'ttg_nhan16_pos' (tỉ lệ theo màn hình). Mặc định: ngay dưới ô Danh Vọng (tọa độ lấy giống 80-danh-vong.js).
   - Ảnh nhúng thẳng trong file (data URI, PNG 380x82) nên KHÔNG cần thêm vào game-moi/tai-truoc.json. Muốn đổi ảnh: thay chuỗi IMG và số IW/IH.
   - API: window.TTGNHAN16 = { reset() } đưa nhãn về vị trí mặc định.
   CHƯA CHẠY THỬ TRÊN GAME THẬT. */
(function () {
  'use strict';
  if (window.TTGNHAN16) return;
  var IMG = 'data:image/png;base64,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';
  var IW = 380, IH = 82, RONG = { min: 150, max: 240, tile: 0.2 };
  var POSK = 'ttg_nhan16_pos', TOPH = 816, BLEED = { l: 10, t: 6 }, HOTX = 118, DUOI = 310; /* mặc định: x trái của vùng chữ Danh Vọng, y ngay dưới ô sao (px ảnh khung-sanh.webp) */
  var el = null, posUser = null, drag = null, W = 170, H = 37;
  try { posUser = JSON.parse(localStorage.getItem(POSK) || 'null'); } catch (e) { posUser = null; }

  function tao() {
    if (el) return;
    var s = document.createElement('style');
    s.textContent = '#ttg-n16{position:fixed;left:0;top:0;z-index:5;display:none;margin:0;padding:0;cursor:grab;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent;filter:drop-shadow(0 2px 0 rgba(4,10,14,.85))}' +
      '#ttg-n16.drag{cursor:grabbing;opacity:.85}#ttg-n16 img{display:block;width:100%;height:auto;pointer-events:none;-webkit-user-drag:none}';
    document.head.appendChild(s);
    el = document.createElement('div'); el.id = 'ttg-n16'; el.title = 'Kéo để di chuyển';
    el.innerHTML = '<img alt="16+ Chơi quá 180 phút một ngày sẽ ảnh hưởng xấu đến sức khỏe" draggable="false" src="' + IMG + '">';
    el.addEventListener('pointerdown', function (e) {
      try { el.setPointerCapture(e.pointerId); } catch (x) {}
      var r = el.getBoundingClientRect(); drag = { id: e.pointerId, dx: e.clientX - r.left, dy: e.clientY - r.top, moved: false };
      el.classList.add('drag'); e.preventDefault();
    });
    el.addEventListener('pointermove', function (e) {
      if (!drag || e.pointerId !== drag.id) return;
      drag.moved = true; dat(e.clientX - drag.dx, e.clientY - drag.dy); e.preventDefault();
    });
    function xong(e) {
      if (!drag || e.pointerId !== drag.id) return;
      var d = drag; drag = null; el.classList.remove('drag');
      if (d.moved) {
        var r = el.getBoundingClientRect(); posUser = { x: r.left / window.innerWidth, y: r.top / window.innerHeight };
        try { localStorage.setItem(POSK, JSON.stringify(posUser)); } catch (x) {}
      }
    }
    el.addEventListener('pointerup', xong); el.addEventListener('pointercancel', xong);
    document.body.appendChild(el);
  }
  function kep(x, y) { return [Math.max(0, Math.min(window.innerWidth - W, x)), Math.max(0, Math.min(window.innerHeight - H, y))]; }
  function dat(x, y) { var c = kep(x, y); el.style.left = Math.round(c[0]) + 'px'; el.style.top = Math.round(c[1]) + 'px'; }
  function macDinh() { /* ngay dưới ô Danh Vọng; thiếu số đo khung thì góc trái-trên */
    try {
      var m = window.TTGNV && TTGNV.m && TTGNV.m();
      if (m) {
        var f = m.K / m.DPR, s = m.th / (TOPH - BLEED.t);
        return [(m.I.l - BLEED.l * s + HOTX * s) * f, (-BLEED.t * s + DUOI * s) * f];
      }
    } catch (e) {}
    return [8, 84];
  }
  function viTri() { /* gọi định kỳ: chỉ hiện ở sảnh */
    if (!el) return;
    var p = window.TTGEXPPOS, cv = document.getElementById('g'), now = performance.now();
    var sanh = !!(p && cv && now - p.at < 400 && !document.body.classList.contains('ttg-tran'));
    if (!sanh) { if (el.style.display !== 'none') el.style.display = 'none'; return; }
    W = Math.max(RONG.min, Math.min(RONG.max, Math.round(window.innerWidth * RONG.tile))); H = Math.round(W * IH / IW);
    el.style.width = W + 'px'; if (el.style.display !== 'block') el.style.display = 'block';
    if (drag) return;
    var xy = posUser ? [posUser.x * window.innerWidth, posUser.y * window.innerHeight] : macDinh();
    dat(xy[0], xy[1]);
  }
  function reset() { posUser = null; try { localStorage.removeItem(POSK); } catch (e) {} viTri(); }

  window.TTGNHAN16 = { reset: reset };
  function start() { tao(); setInterval(viTri, 300); viTri(); }
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
})();
