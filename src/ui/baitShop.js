// Bảng của người bán mồi.
import { paintItem } from '../render/items.js';
import { countOf } from '../world/items.js';
import { showMoney } from './coin.js';
import { MONEY, BAIT_PACK, BAIT_PRICE, freeBait, buyBait } from '../world/trade.js';
import { picture } from './bag.js';

export function createBaitShop(me) {
  const panel = document.getElementById('baitshop'), buy = panel.querySelector('.recipe button'), have = panel.querySelector('.have');
  const price = panel.querySelector('.price'), purse = panel.querySelector('.purse');
  panel.querySelector('.recipe > i').style.backgroundImage = picture((g) => paintItem(g, 'bait'));
  const refresh = (full = false) => {
    const free = freeBait(me), cost = BAIT_PACK * BAIT_PRICE;
    showMoney(purse, `${me.coins} ${MONEY}`);
    showMoney(price, free ? 'Cho không lần này' : `Giá: ${cost} ${MONEY}`);
    have.textContent = full ? 'Balo đầy!' : `Đang có: ${countOf(me.bag, 'bait')}`;
    buy.textContent = `${free ? 'Nhận' : 'Mua'} ${BAIT_PACK}`;
    buy.disabled = !free && me.coins < cost;
  };
  buy.addEventListener('click', () => {
    if (!pressed) return;
    refresh(buyBait(me) < BAIT_PACK);
    buy.blur();
  });
  // Cú chạm mở bảng còn sinh thêm một 'click' rơi vào bảng vừa hiện: chỉ nhận click có nhấn xuống ngay trên bảng.
  let pressed = null;
  panel.addEventListener('pointerdown', (e) => { pressed = e.target; });
  panel.addEventListener('click', (e) => {
    if (pressed && (e.target === panel || e.target.closest('.craft-close'))) panel.hidden = true;
    pressed = null;
  });
  return {
    get isOpen() { return !panel.hidden; },
    open() { pressed = null; panel.hidden = false; refresh(); },
  };
}
