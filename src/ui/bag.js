// Balo ở giữa đáy màn hình (sau này thanh ô đồ nằm kế bên). Bấm để xem đang có gì.
import { rng, line, blob, oval } from '../render/ink.js';
import { paintItem } from '../render/items.js';
import { ITEMS } from '../world/items.js';
import { woodImage } from './creatorScene.js';

function paintBag(canvas) {
  const g = canvas.getContext('2d'), r = rng(61);
  g.setTransform(2, 0, 0, 2, 64, 64);
  blob(g, r, oval(0, 0, 30, 30, 18), '#6a4d2c', { width: 4, amp: 1.5, shade: 0.4 });
  blob(g, r, [[-16, -6], [-9, -15], [9, -15], [16, -6], [19, 14], [12, 19], [-12, 19], [-19, 14]], '#8b6a42', { width: 3.5, amp: 1.2, shade: 0.35 });
  blob(g, r, [[-16, -7], [-8, -15], [8, -15], [16, -7], [10, 2], [-10, 2]], '#a5814e', { width: 3, amp: 1 });   // nắp
  line(g, [[-7, -15], [-5, -22], [5, -22], [7, -15]], r, 3.5);                                                    // quai
  blob(g, r, [[-3, -1], [3, -1], [3, 6], [-3, 6]], '#c9a24a', { width: 2, amp: 0.4, shade: 0 });                 // khoá
}

export function createBag(me) {
  const button = document.getElementById('btn-bag'), panel = document.getElementById('bag');
  const list = panel.querySelector('.bag-list');
  paintBag(button.querySelector('canvas'));
  panel.style.setProperty('--wood', woodImage('#3b2c1d', '#140d08'));
  panel.style.setProperty('--card', woodImage('#261b11', '#0c0805', 9));
  const counts = {};
  for (const [type, item] of Object.entries(ITEMS)) {
    const slot = document.createElement('div');
    slot.className = 'bag-slot';
    slot.innerHTML = `<canvas width="140" height="100"></canvas><span>${item.name}</span><b></b>`;
    const g = slot.querySelector('canvas').getContext('2d');
    g.setTransform(2, 0, 0, 2, 70, 50);
    paintItem(g, type);
    counts[type] = slot;
    list.append(slot);
  }
  const refresh = () => {
    for (const [type, slot] of Object.entries(counts)) {
      const n = me.bag[type] ?? 0;
      slot.querySelector('b').textContent = `× ${n}`;
      slot.classList.toggle('none', !n);
    }
  };
  button.addEventListener('click', () => { panel.hidden = !panel.hidden; refresh(); button.blur(); });
  panel.addEventListener('click', (e) => { if (e.target === panel || e.target.closest('.bag-close')) panel.hidden = true; });
  return () => { if (me.dead) panel.hidden = true; else if (!panel.hidden) refresh(); };
}
