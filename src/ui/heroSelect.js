// Màn chọn nhân vật: vẽ xem trước bằng đúng hàm vẽ trong game; thẻ đang chọn thì chạy tại chỗ.
import { drawCharacter } from '../render/sprites.js';

export function showHeroSelect(done) {
  const root = document.getElementById('pick');
  const cards = [...root.querySelectorAll('.hero')];
  let chosen = 'nam', open = true;
  try { if (localStorage.getItem('hero') === 'nu') chosen = 'nu'; } catch { /* trình duyệt chặn lưu */ }
  const select = (hero) => {
    chosen = hero;
    for (const b of cards) b.setAttribute('aria-pressed', String(b.dataset.hero === hero));
  };
  for (const b of cards) b.addEventListener('click', () => select(b.dataset.hero));
  select(chosen);

  document.getElementById('pick-go').addEventListener('click', () => {
    open = false;
    root.hidden = true;
    try { localStorage.setItem('hero', chosen); } catch { /* không lưu được cũng không sao */ }
    done(chosen);
  });

  function preview(now) {
    if (!open) return;
    const time = now / 1000;
    for (const b of cards) {
      const g = b.querySelector('canvas').getContext('2d');
      g.setTransform(2, 0, 0, 2, 0, 0);
      g.clearRect(0, 0, 160, 200);
      const on = b.dataset.hero === chosen;
      drawCharacter(g, { x: 80, y: 180, hero: b.dataset.hero, facing: 'down', moving: on, walk: time * 6, id: 'p0' }, 'player', time);
    }
    requestAnimationFrame(preview);
  }
  requestAnimationFrame(preview);
}
