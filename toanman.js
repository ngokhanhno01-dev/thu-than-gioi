// ===== TOÀN MÀN HÌNH + KHÓA NGANG (14/12/2026, Android Chrome) =====
// Chrome chỉ cho bật toàn màn hình / khóa hướng khi có cú chạm của người chơi: nghe pointerup / touchend (KHÔNG phải pointerdown, vì cảm ứng không tính).
// Chỉ chạy trên máy cảm ứng. Thoát toàn màn hình (nút Back...) thì chạm lần sau bật lại. Khóa hướng thất bại (iOS, trình duyệt không hỗ trợ) thì CSS cũ vẫn tự xoay canvas khi cầm dọc (style.css).
// Muốn toàn màn hình thật không cần chạm: thêm game vào màn hình chính (manifest.webmanifest: display fullscreen, orientation landscape).
(function () {
  if (!matchMedia('(pointer: coarse)').matches) return;
  const de = document.documentElement;
  const dangFs = () => !!(document.fullscreenElement || document.webkitFullscreenElement);
  const chayRieng = matchMedia('(display-mode: fullscreen)').matches || matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  function khoaNgang() {
    const o = screen.orientation;
    if (o && o.lock) o.lock('landscape').catch(() => {}).then(() => setTimeout(() => dispatchEvent(new Event('resize')), 350));
  }
  function bat() {
    if (!dangFs()) {
      const f = de.requestFullscreen || de.webkitRequestFullscreen;
      if (f) { try { const r = f.call(de, { navigationUI: 'hide' }); if (r && r.then) r.then(khoaNgang).catch(() => {}); else khoaNgang(); } catch (e) {} }
    } else khoaNgang();
  }
  const chạm = () => { if (!dangFs() || (screen.orientation && screen.orientation.type && screen.orientation.type.indexOf('landscape') < 0)) bat(); };
  addEventListener('pointerup', chạm, true);
  addEventListener('touchend', chạm, true);
  if (chayRieng) khoaNgang();
  document.addEventListener('fullscreenchange', () => setTimeout(() => dispatchEvent(new Event('resize')), 300));
})();
