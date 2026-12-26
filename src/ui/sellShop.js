// Bảng của người thu mua cá: từng con kèm giá, bán từng con hoặc bán hết.
import { fishUrl } from '../render/fish.js';
import { showMoney } from './coin.js';
import { MONEY, fishInBag, sellFish, sellAll } from '../world/trade.js';

export function createSellShop(me) {
  const panel = document.getElementById('sellshop'), list = panel.querySelector('.craft-list');
  const purse = panel.querySelector('.purse'), all = panel.querySelector('.sell-all');
  const make = (tag, text, className = '') => Object.assign(document.createElement(tag), { textContent: text, className });

  function refresh() {
    const fish = fishInBag(me), total = fish.reduce((sum, f) => sum + f.price, 0);
    showMoney(purse, `${me.coins} ${MONEY}`);
    all.disabled = !fish.length;
    showMoney(all, fish.length ? `Bán hết · ${total} ${MONEY}` : 'Bán hết');
    list.replaceChildren(...fish.map(({ i, fish: f, kg, price }) => {
      const row = make('div', '', 'recipe'), icon = make('i', ''), info = make('div', '', 'recipe-info'), sell = make('button', 'Bán');
      const note = make('small', '');
      showMoney(note, `${kg.toLocaleString('vi-VN')} kg · ${price} ${MONEY}`);
      icon.style.backgroundImage = `url("${fishUrl(f.id)}")`;
      info.append(make('b', f.name), note);
      sell.type = 'button';
      sell.dataset.i = i;
      row.append(icon, info, sell);
      return row;
    }));
    if (!fish.length) list.append(make('p', '“Chưa có con nào thì ra câu đi.”', 'sell-empty'));
  }

  // Cú chạm mở bảng còn sinh thêm một 'click' rơi vào bảng vừa hiện: chỉ nhận click có nhấn xuống ngay trên bảng.
  let pressed = null;
  panel.addEventListener('pointerdown', (e) => { pressed = e.target; });
  panel.addEventListener('click', (e) => {
    if (!pressed) return;
    pressed = null;
    const sell = e.target.closest('button[data-i]');
    if (sell) sellFish(me, Number(sell.dataset.i));
    else if (e.target.closest('.sell-all')) sellAll(me);
    else {
      if (e.target === panel || e.target.closest('.craft-close')) panel.hidden = true;
      return;
    }
    refresh();
  });
  return {
    get isOpen() { return !panel.hidden; },
    open() { pressed = null; panel.hidden = false; refresh(); list.scrollTop = 0; },
  };
}
