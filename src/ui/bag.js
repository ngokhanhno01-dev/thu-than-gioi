// Thanh ô đồ ở giữa đáy (balo nằm cuối thanh) và bảng balo 200 ô. Thanh ô là 6 ô đầu của balo.
import { rng, line, blob, oval } from '../render/ink.js';
import { paintItem } from '../render/items.js';
import { ITEMS, BAG, slotsOf } from '../world/items.js';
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

/** Ảnh nhỏ (data URL) để dùng lại cho hàng trăm ô. */
function picture(paint) {
  const c = Object.assign(document.createElement('canvas'), { width: 144, height: 144 });
  const g = c.getContext('2d');
  g.setTransform(2, 0, 0, 2, 72, 72);
  paint(g);
  return `url(${c.toDataURL()})`;
}

function paintLock(g) {
  const r = rng(17);
  line(g, [[-8, -2], [-8, -14], [0, -19], [8, -14], [8, -2]], r, 5);
  blob(g, r, [[-14, -3], [14, -3], [13, 18], [-13, 18]], '#8a7a58', { width: 4, amp: 1, shade: 0.4 });
  blob(g, r, oval(0, 6, 3, 4, 8), '#140d08', { width: 2, shade: 0 });
}

export function createBag(me) {
  const button = document.getElementById('btn-bag'), panel = document.getElementById('bag');
  const list = panel.querySelector('.bag-list'), count = panel.querySelector('.bag-count');
  const hot = document.getElementById('hotbar');
  paintBag(button.querySelector('canvas'));
  const root = document.documentElement.style;
  root.setProperty('--slot', woodImage('#2a1e13', '#0c0805', 9));
  root.setProperty('--lock', picture(paintLock));
  const icons = Object.fromEntries(Object.keys(ITEMS).map((type) => [type, picture((g) => paintItem(g, type))]));

  const make = (parent, tag) => {
    const el = document.createElement(tag);
    el.className = 'slot';
    el.innerHTML = '<i></i><b></b>';
    parent.append(el);
    return el;
  };
  const cells = Array.from({ length: BAG.slots }, (_, i) => {
    const el = make(list, 'div');
    el.classList.toggle('locked', i >= BAG.open);
    return el;
  });
  const quick = Array.from({ length: BAG.hot }, () => make(hot, 'button'));

  const show = (el, stack) => {
    el.firstChild.style.backgroundImage = stack ? icons[stack.type] : '';
    el.lastChild.textContent = stack ? stack.count : '';
    el.title = stack ? ITEMS[stack.type].name : '';
  };
  let drawn = null;
  const refresh = () => {
    const key = JSON.stringify(me.bag);
    if (key === drawn) return;                        // chỉ vẽ lại khi đồ thay đổi
    drawn = key;
    const stacks = slotsOf(me.bag);
    quick.forEach((el, i) => show(el, stacks[i]));
    cells.forEach((el, i) => show(el, stacks[i]));
    count.textContent = `${stacks.length}/${BAG.open} ô · khoá ${BAG.slots - BAG.open}`;
  };
  const toggle = (e) => { panel.hidden = !panel.hidden; e.currentTarget.blur(); };
  button.addEventListener('click', toggle);
  for (const el of quick) { el.type = 'button'; el.addEventListener('click', toggle); }
  panel.addEventListener('click', (e) => { if (e.target === panel || e.target.closest('.bag-close')) panel.hidden = true; });

  return () => {
    if (me.dead) panel.hidden = true;
    hot.hidden = me.dead;
    refresh();
  };
}
