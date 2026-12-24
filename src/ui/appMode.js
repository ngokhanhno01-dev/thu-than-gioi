import { portraitPhone } from '../core/screen.js';

// Chế độ "như app": toàn màn hình, khóa ngang, cài ra màn hình chính.
export function setupAppMode() {
  const fullBtn = document.getElementById('btn-full');
  const installBtn = document.getElementById('btn-install');
  const creatorBtn = document.getElementById('cr-install');     // màn tạo nhân vật che mất nút trên HUD
  const showInstall = (on) => { installBtn.hidden = creatorBtn.hidden = !on; };
  const cover = document.getElementById('lock');
  const root = document.documentElement;
  const enter = root.requestFullscreen || root.webkitRequestFullscreen;
  const installed = () => matchMedia('(display-mode: fullscreen), (display-mode: standalone)').matches || navigator.standalone === true;
  const isFull = () => !!(document.fullscreenElement || document.webkitFullscreenElement);

  async function goFull() {
    try {
      // Bản đã cài vốn kín màn hình: xin toàn màn hình nữa chỉ làm Chrome hiện thông báo.
      if (enter && !isFull() && !installed()) await enter.call(root, { navigationUI: 'hide' });
      await screen.orientation?.lock?.('landscape');   // Android hỗ trợ; iPhone thì không
    } catch {   // iPhone hoặc trình duyệt từ chối: đành nhờ người chơi xoay tay
      cover.textContent = 'Máy này không tự xoay được. Hãy xoay ngang điện thoại.';
    }
  }

  const refresh = () => { fullBtn.hidden = !enter || isFull() || installed(); };
  fullBtn.addEventListener('click', () => { fullBtn.blur(); goFull(); });
  // Điện thoại: lần chạm nào mà chưa toàn màn hình (hoặc đang dọc) thì khóa ngang lại.
  document.addEventListener('pointerup', (e) => {
    if (e.pointerType === 'mouse' || e.target === fullBtn || e.target === installBtn || e.target === creatorBtn) return;
    if ((!isFull() && !installed()) || portraitPhone.matches) goFull();
  }, true);
  document.addEventListener('fullscreenchange', refresh);
  document.addEventListener('webkitfullscreenchange', refresh);
  refresh();

  // Chrome/Edge báo khi có thể cài; iPhone không có sự kiện này nên hiện hướng dẫn.
  let prompt = null;
  const ios = /iPad|iPhone|iPod/.test(navigator.userAgent);
  showInstall(ios && !installed());
  addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); prompt = e; showInstall(true); });
  addEventListener('appinstalled', () => showInstall(false));
  async function install() {
    if (!prompt) { alert('Trên iPhone: bấm nút Chia sẻ của Safari, rồi chọn "Thêm vào MH chính".'); return; }
    prompt.prompt();
    await prompt.userChoice;
    prompt = null;
    showInstall(false);
  }
  for (const b of [installBtn, creatorBtn]) b.addEventListener('click', () => { b.blur(); install(); });
}
