// MÀN HÌNH CHỜ (14/12/2026): nền + thanh tải theo số ảnh đã nạp + nút Vào Game. game.js gọi CHO.them / CHO.xong khi nạp ảnh, CHO.san(fn) khi sẵn sàng.
addEventListener('error', e => {                       // lỗi lúc chạy: hiện lên màn hình để chụp gửi được (điện thoại không có console)
  if (!e.message || document.getElementById('loi')) return;
  const p = document.createElement('p'); p.id = 'loi';
  p.textContent = 'Lỗi: ' + e.message + ' (' + (e.filename || '').split('/').pop() + ':' + e.lineno + ')';
  p.style.cssText = 'position:fixed;top:8px;left:8px;right:8px;z-index:20;margin:0;padding:6px 8px;background:#1e221e;color:#ffd9c2;font:13px sans-serif';
  document.body.appendChild(p);
});

window.CHO = (() => {
  const el = document.getElementById('cho');
  let tong = 0, da = 0, pct = 0;
  const bo = location.search.includes('bake');           // tools/bake_thu_cuoi.py: vào thẳng game
  if (bo) el.remove();
  if (!bo) {                                           // TẠM: số đo màn hình, để tìm nguyên nhân thanh trắng phía trên
    const kieu = ['fullscreen', 'standalone', 'browser'].find(m => matchMedia('(display-mode: ' + m + ')').matches);
    el.querySelector('#cho-do').textContent = innerWidth + 'x' + innerHeight + ' / ' + screen.width + 'x' + screen.height + ' ' + kieu;
  }
  const ve = v => { pct = Math.max(pct, v);              // không cho thanh tụt lùi
    el.style.setProperty('--p', pct); el.querySelector('#cho-chu').textContent = 'Đang tải… ' + Math.round(pct) + '%'; };
  return {
    them() { tong++; },
    xong() { da++; if (tong) ve(99 * da / tong); },
    san(batDau) {
      if (bo) return batDau();
      ve(100);
      const nut = el.querySelector('#cho-nut');
      nut.onclick = () => { el.remove(); batDau(); };
      setTimeout(() => el.classList.add('san'), 250);
    },
  };
})();
