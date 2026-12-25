// Bảng của người bán mồi. Chưa có tiền nên mồi tạm giá 0.
import { paintItem } from '../render/items.js';
import { addItem, countOf } from '../world/items.js';
import { picture } from './bag.js';

export function createBaitShop(me) {
  const panel = document.getElementById('baitshop'), buy = panel.querySelector('.recipe button'), have = panel.querySelector('.have');
  panel.querySelector('.recipe > i').style.backgroundImage = picture((g) => paintItem(g, 'bait'));
  const refresh = (full = false) => {
    have.textContent = full ? 'Balo đầy!' : `Đang có: ${countOf(me.bag, 'bait')}`;
  };
  buy.addEventListener('click', () => {
    if (!pressed) return;
    let got = 0;
    while (got < 5 && addItem(me.bag, 'bait')) got++;
    refresh(got < 5);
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
