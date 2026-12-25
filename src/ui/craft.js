// Nút chế tạo (đối xứng với balo ở bên trái thanh ô) và bảng công thức.
import { rng, line, blob } from '../render/ink.js';
import { paintItem } from '../render/items.js';
import { ITEMS, RECIPES, countOf, crafted, craft } from '../world/items.js';
import { woodImage } from './creatorScene.js';
import { picture } from './bag.js';

/** Búa đá bắt chéo với khúc gỗ. */
function paintHammer(canvas) {
  const g = canvas.getContext('2d'), r = rng(73);
  g.setTransform(2, 0, 0, 2, 64, 64);
  const handle = (pts, fill) => blob(g, r, pts, fill, { width: 3.5, amp: 1.2, shade: 0.35 });
  handle([[-24, -13], [-18, -20], [23, 17], [17, 24]], '#6a4d2c');          // khúc gỗ nằm dưới
  handle([[-22, 18], [3, -12], [10, -6], [-15, 24]], '#a5814e');            // cán búa
  handle([[-6, -19], [5, -27], [26, -8], [18, 4], [9, -2], [3, -10]], '#8d877d');  // đầu búa đá
  for (const [a, b] of [[[1, -7], [12, -12]], [[-1, -3], [11, -6]]]) line(g, [a, b], r, 2.5, '#8e3a2f', 1);  // dây buộc
}

export function createCraft(me) {
  const button = document.getElementById('btn-craft'), panel = document.getElementById('craft');
  const list = panel.querySelector('.craft-list');
  paintHammer(button.querySelector('canvas'));
  const root = document.documentElement.style;
  root.setProperty('--plank', woodImage('#2a1e13', '#0c0805', 21));
  root.setProperty('--plank-go', woodImage('#6e2b22', '#2c0f0b', 33));
  root.setProperty('--plank-off', woodImage('#3a332b', '#1c1915', 33));
  const icon = (type) => {
    const el = document.createElement('i');
    el.style.backgroundImage = picture((g) => paintItem(g, type));
    return el;
  };
  const el = (tag, text = '', cls = '') => Object.assign(document.createElement(tag), { textContent: text, className: cls });

  const rows = RECIPES.map((recipe) => {
    const item = ITEMS[recipe.out], row = el('div', '', 'recipe'), info = el('div', '', 'recipe-info'), needs = el('div', '', 'needs');
    const have = Object.entries(recipe.need).map(([type, n]) => {
      const chip = el('span'), num = el('b');
      chip.title = ITEMS[type].name;
      chip.append(icon(type), el('em', ITEMS[type].name), num);
      needs.append(chip);
      return { type, n, chip, num };
    });
    const stats = (item.stats ?? []).map(([label, value]) => `${label} ${value}`).join(', ');
    info.append(el('b', item.name), el('small', stats), needs);
    const make = el('button', 'Chế');
    make.type = 'button';
    make.addEventListener('click', () => {
      if (!craft(me, recipe)) return;
      make.blur();
      row.firstChild.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.35) rotate(-8deg)' }, { transform: 'scale(1)' }], 350);
    });
    row.append(icon(recipe.out), info, make);
    list.append(row);
    return { recipe, have, make };
  });

  let drawn = null;
  const refresh = () => {
    const key = JSON.stringify(me.bag);
    if (key === drawn) return;
    drawn = key;
    for (const { recipe, have, make } of rows) {
      for (const { type, n, chip, num } of have) {
        const count = countOf(me.bag, type);
        num.textContent = `${count}/${n}`;
        chip.classList.toggle('short', count < n);
      }
      const enough = have.every(({ type, n }) => countOf(me.bag, type) >= n);
      make.disabled = !crafted(me.bag, recipe);
      make.textContent = enough && make.disabled ? 'Balo đầy' : 'Chế';
    }
  };
  button.addEventListener('click', () => { panel.hidden = !panel.hidden; button.blur(); });
  panel.addEventListener('click', (e) => { if (e.target === panel || e.target.closest('.craft-close')) panel.hidden = true; });

  return () => {
    button.hidden = me.dead;
    if (me.dead) panel.hidden = true;
    if (!panel.hidden) refresh();
  };
}
