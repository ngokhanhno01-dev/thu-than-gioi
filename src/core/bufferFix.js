// Sửa lỗi sập trên điện thoại: ảnh đệm (đảo, nhân vật, vật trang trí) phải vẽ bằng CPU.
// Vẽ bằng GPU làm một số máy giật, văng game và khoá màn hình.
// Màn chơi chính (#game) và máy tính không bị ảnh hưởng. Phải import ĐẦU TIÊN trong main.js.
if (matchMedia('(pointer: coarse)').matches) {
  const original = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = function (type, options) {
    const buffer = type === '2d' && this.id !== 'game';
    return original.call(this, type, buffer ? { ...options, willReadFrequently: true } : options);
  };
}
