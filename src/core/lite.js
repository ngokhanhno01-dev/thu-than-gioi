// BẢN THỬ: chế độ nhẹ cho điện thoại. Phải được import ĐẦU TIÊN trong main.js.

// Hiện lỗi ngay trên màn hình (điện thoại không có console).
const show = (msg) => {
  const el = document.createElement('pre');
  el.textContent = 'LỖI: ' + msg;
  el.style.cssText = 'position:fixed;left:0;bottom:0;max-width:100%;white-space:pre-wrap;background:#600;color:#fff;font:12px monospace;padding:6px;z-index:99';
  document.body.appendChild(el);
};
addEventListener('error', (e) => show(`${e.message} @ ${e.filename}:${e.lineno}`));
addEventListener('unhandledrejection', (e) => show(String(e.reason)));

if (matchMedia('(pointer: coarse)').matches) {
  // Công tắc dò lỗi: ?bat=loc | mau | net | gpu  → bật lại đúng hiệu ứng đó.
  const on = (new URLSearchParams(location.search).get('bat') || '').split(',');
  const tag = document.createElement('div');
  tag.textContent = 'Đang bật lại: ' + (on.join(', ') || 'không có');
  tag.style.cssText = 'position:fixed;left:8px;bottom:8px;background:#000a;color:#fff;font:14px sans-serif;padding:4px 8px;pointer-events:none;z-index:98';
  document.body.appendChild(tag);
  // 1) Vẽ ở độ phân giải 1x.
  if (!on.includes('net')) Object.defineProperty(window, 'devicePixelRatio', { configurable: true, get: () => 1 });

  // 2) Ảnh đệm (đảo, nhân vật) vẽ bằng CPU để GPU không bị quá tải lúc dựng đảo.
  const original = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = function (type, options) {
    if (type !== '2d') return original.call(this, type, options);
    if (this.id !== 'game' && !on.includes('gpu')) return original.call(this, type, { ...options, willReadFrequently: true });
    const g = original.call(this, type, options);
    if (this.id !== 'game' || on.includes('mau')) return g;
    // 3) Bỏ hoà màu 'soft-light' trên màn chính (nặng với điện thoại).
    const prop = Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype, 'globalCompositeOperation');
    Object.defineProperty(g, 'globalCompositeOperation', {
      configurable: true,
      get: () => prop.get.call(g),
      set: (v) => prop.set.call(g, v === 'soft-light' ? 'source-over' : v),
    });
    return g;
  };

  // 4) Bỏ bộ lọc SVG làm méo khung gỗ và lớp viền tối.
  const style = document.createElement('style');
  style.textContent = '.panel::before,.panel::after{filter:none!important}#vignette{display:none}';
  if (!on.includes('loc')) document.head.appendChild(style);
}
