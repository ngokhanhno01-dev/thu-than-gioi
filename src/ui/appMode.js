// Chế độ "như app": toàn màn hình, khóa ngang, cài ra màn hình chính.
export function setupAppMode() {
  const fullBtn = document.getElementById('btn-full');
  const installBtn = document.getElementById('btn-install');
  const rotate = document.getElementById('rotate');
  const root = document.documentElement;
  const enter = root.requestFullscreen || root.webkitRequestFullscreen;
  const installed = () => matchMedia('(display-mode: fullscreen), (display-mode: standalone)').matches || navigator.standalone === true;
  const isFull = () => !!(document.fullscreenElement || document.webkitFullscreenElement);

  async function goFull() {
    try {
      if (enter && !isFull()) await enter.call(root, { navigationUI: 'hide' });
      await screen.orientation?.lock?.('landscape');   // Android hỗ trợ; iPhone thì không
    } catch { /* trình duyệt từ chối: người chơi vẫn xoay tay được */ }
  }

  const refresh = () => { fullBtn.hidden = !enter || isFull() || installed(); };
  fullBtn.addEventListener('click', () => { fullBtn.blur(); goFull(); });
  rotate.addEventListener('click', goFull);
  document.addEventListener('fullscreenchange', refresh);
  document.addEventListener('webkitfullscreenchange', refresh);
  refresh();

  // Chrome/Edge báo khi có thể cài; iPhone không có sự kiện này nên hiện hướng dẫn.
  let prompt = null;
  const ios = /iPad|iPhone|iPod/.test(navigator.userAgent);
  installBtn.hidden = !ios || installed();
  addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); prompt = e; installBtn.hidden = false; });
  addEventListener('appinstalled', () => { installBtn.hidden = true; });
  installBtn.addEventListener('click', async () => {
    installBtn.blur();
    if (!prompt) { alert('Trên iPhone: bấm nút Chia sẻ của Safari, rồi chọn "Thêm vào MH chính".'); return; }
    prompt.prompt();
    await prompt.userChoice;
    prompt = null;
    installBtn.hidden = true;
  });
}
