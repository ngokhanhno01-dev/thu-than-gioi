// MÀN HÌNH CHỜ (14/12/2026): nền + thanh tải theo số ảnh đã nạp + nút Vào Game. game.js gọi CHO.them / CHO.xong khi nạp ảnh, CHO.san(fn) khi sẵn sàng.
window.CHO = (() => {
  const el = document.getElementById('cho');
  let tong = 0, da = 0, pct = 0;
  const bo = location.search.includes('bake');           // tools/bake_thu_cuoi.py: vào thẳng game
  if (bo) el.remove();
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
