/* 87-nhac-nen.js - NHẠC NỀN game-moi (lặp vô hạn).
   File nhạc: game-moi/nhac/nhac-nen.mp3 (thay file cùng tên rồi chạy tools/gen-tai-truoc.py là đổi nhạc).
   Trình duyệt di động chặn tự phát -> nhạc bắt đầu ở lần chạm đầu tiên; nếu đang chiếu video giới thiệu thì chờ video xong mới phát.
   Tạm dừng khi ẩn tab / thoát app, quay lại thì phát tiếp.
   API cho icon cài đặt sau này: TTGNhac.setVol(0..1) | TTGNhac.getVol() | TTGNhac.setMute(true/false) | TTGNhac.isMute()
   Lưu máy: ttg_moi_nhac_vol (0..1), ttg_moi_nhac_mute ('1' = tắt). */
(function () {
  if (window.TTG_BLOCK || window.TTGNhac || !document.getElementById('tb-scene')) return;
  var FILE = 'game-moi/nhac/nhac-nen.mp3', KV = 'ttg_moi_nhac_vol', KM = 'ttg_moi_nhac_mute', VOL_MAC_DINH = 0.5;
  function rd(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function wr(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  var vol = parseFloat(rd(KV)); if (!(vol >= 0 && vol <= 1)) vol = VOL_MAC_DINH;
  var mute = rd(KM) === '1', started = false, a = null;
  function ap() { if (a) { a.volume = vol; a.muted = mute; } }
  function dangChieuVideo() { var v = document.getElementById('ttg-intro'); return !!(v && !/\bout\b/.test(v.className)); }
  function phat() {
    if (!a) { a = new Audio(FILE); a.loop = true; a.preload = 'auto'; ap(); }
    var p = a.play(); if (p && p.catch) p.catch(function () { started = false; });
  }
  function thu() {
    if (started) return; started = true;
    (function cho() { if (dangChieuVideo()) { setTimeout(cho, 400); return; } phat(); })();
  }
  ['pointerdown', 'touchend', 'keydown'].forEach(function (e) { window.addEventListener(e, thu, { once: false, passive: true }); });
  document.addEventListener('visibilitychange', function () {
    if (!a) return;
    if (document.hidden) a.pause(); else if (started && !dangChieuVideo()) { var p = a.play(); if (p && p.catch) p.catch(function () {}); }
  });
  window.TTGNhac = {
    setVol: function (v) { vol = Math.max(0, Math.min(1, +v || 0)); wr(KV, String(vol)); ap(); },
    getVol: function () { return vol; },
    setMute: function (m) { mute = !!m; wr(KM, mute ? '1' : '0'); ap(); },
    isMute: function () { return mute; }
  };
})();
