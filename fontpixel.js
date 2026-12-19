// ===== CĂN NÉT FONT PIXEL Tiny5 (19/12/2026) =====
// Tiny5 vẽ chữ trên lưới 8 ô / chiều cao em. Chữ chỉ NÉT khi mỗi ô lưới rơi đúng SỐ NGUYÊN pixel màn hình; còn lẻ thì các ô to nhỏ không đều, chữ nhòe (nhất là chữ nhỏ có viền).
// File này chặn lúc game gán `ctx.font = '... Npx Tiny5 ...'` rồi làm tròn cỡ chữ (lệch lên 0,25 ô để chữ nhỏ không bị co) để mỗi ô lưới đúng n pixel màn hình (n >= 2), tính theo màn hình thật của từng máy:
//   pixel màn hình cho 1 đơn vị cỡ chữ = (ma trận biến đổi của canvas) x devicePixelRatio x (rộng CSS / rộng canvas).
// Bỏ qua canvas không nằm trong trang (canvas ẩn dựng sẵn hình: chưa biết bị phóng bao nhiêu). Muốn tắt: FONTPIXEL.bat = false.
(function () {
  const d = Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype, 'font');
  if (!d || !d.set) return;
  const ADJ = 1;                                     // = size-adjust trong style.css (100% thì là 1)
  const api = { bat: true, ADJ };
  Object.defineProperty(CanvasRenderingContext2D.prototype, 'font', {
    configurable: true, enumerable: d.enumerable,
    get() { return d.get.call(this); },
    set(v) {
      if (api.bat && typeof v === 'string' && v.indexOf('Tiny5') >= 0) {
        try {
          const c = this.canvas;
          if (c && c.clientWidth > 0 && c.width > 0) {
            const m = /(\d+(?:\.\d+)?)px/.exec(v);
            if (m) {
              const dev = this.getTransform().a * (window.devicePixelRatio || 1) * c.clientWidth / c.width;   // pixel màn hình cho mỗi 1 đơn vị cỡ chữ
              if (dev > 0) { const n = Math.max(2, Math.round(parseFloat(m[1]) * ADJ * dev / 8 + 0.25)); v = v.replace(m[0], (Math.round(n * 8 / (ADJ * dev) * 100) / 100) + 'px'); }
            }
          }
        } catch (e) { /* lỗi gì cũng giữ nguyên chuỗi font gốc */ }
      }
      d.set.call(this, v);
    }
  });
  window.FONTPIXEL = api;
})();
