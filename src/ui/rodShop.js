// Bảng của người bán cần.
import { paintItem } from '../render/items.js';
import { ITEMS, countOf } from '../world/items.js';
import { showMoney } from './coin.js';
import { MONEY, ROD_GOODS, buyRod } from '../world/trade.js';
import { picture } from './bag.js';

export function createRodShop(me) {
  const panel = document.getElementById('rodshop'), list = panel.querySelector('.craft-list');
  const purse = panel.querySelector('.purse');
  const make = (tag, text = '', className = '') => Object.assign(document.createElement(tag), { textContent: text, className });
  const rows = ROD_GOODS.map(({ type, price }) => {
    const item = ITEMS[type], row = make('div', '', 'recipe'), icon = make('i'), info = make('div', '', 'recipe-info');
    const note = make('small'), buy = make('button', 'Mua');
    icon.style.backgroundImage = picture((g) => paintItem(g, type));
    info.append(make('b', item.name), note);
    buy.type = 'button';
    buy.dataset.type = type;
    row.append(icon, info, buy);
    list.append(row);
    return { type, price, note, buy, stats: item.stats.map((s) => s.join(' ')).join(', ') };
  });

  function refresh(full = null) {
    showMoney(purse, `${me.coins} ${MONEY}`);
    for (const { type, price, note, buy, stats } of rows) {
      const owned = countOf(me.bag, type) > 0;
      showMoney(note, `${stats} · ${full === type ? 'Balo đầy!' : owned ? 'Đã có' : `${price} ${MONEY}`}`);
      buy.disabled = owned || me.coins < price;
    }
  }

  // Cú chạm mở bảng còn sinh thêm một 'click' rơi vào bảng vừa hiện: chỉ nhận click có nhấn xuống ngay trên bảng.
  let pressed = null;
  panel.addEventListener('pointerdown', (e) => { pressed = e.target; });
  panel.addEventListener('click', (e) => {
    if (!pressed) return;
    pressed = null;
    const buy = e.target.closest('button[data-type]');
    if (buy) refresh(buyRod(me, buy.dataset.type) === 'full' ? buy.dataset.type : null);
    else if (e.target === panel || e.target.closest('.craft-close')) panel.hidden = true;
  });
  return {
    get isOpen() { return !panel.hidden; },
    open() { pressed = null; panel.hidden = false; refresh(); list.scrollTop = 0; },
  };
}
