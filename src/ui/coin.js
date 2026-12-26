// Icon đồng cổ: đồng xu đồng xanh rỉ, lỗ vuông, viền mực. Thay cho chữ “đồng cổ” ở mọi chỗ hiện tiền.
import { INK, rng, line, blob, oval } from '../render/ink.js';
import { MONEY } from '../world/trade.js';
import { picture } from './bag.js';

export function paintCoin(g) {
  const r = rng(61);
  blob(g, r, oval(2, 3, 27, 27, 16), '#7d5f28', { width: 3.5, amp: 1.2, shade: 0.3 });             // bề dày đồng xu
  blob(g, r, oval(-1, -1, 27, 27, 16), '#d9b35a', { width: 4, amp: 1.4, shade: 0.3, gap: 5 });
  line(g, [...oval(-1, -1, 19, 19, 16), [18, -1]], r, 2, INK, 0.8);                              // gờ trong
  blob(g, r, [[-10, -10], [8, -9], [7, 8], [-9, 7]], '#1c130c', { width: 3, amp: 0.8, shade: 0 });   // lỗ vuông
  for (const [x, y] of [[-1, -16], [14, -1], [-2, 13], [-16, -2]]) line(g, [[x - 3, y], [x + 1, y - 2], [x + 3, y + 2]], r, 2.2, INK, 0.6);   // chữ mòn
  blob(g, r, [[10, 12], [18, 9], [19, 15], [12, 19]], '#59643a', { width: 1.2, amp: 1, shade: 0.2 });   // vết gỉ xanh
  line(g, [[-23, -9], [-17, -6], [-18, -2]], r, 1.6, INK, 0.8);                                  // vết nứt
}

/** Đá quý: viên đá tím xỉn mài góc, viền mực. */
export function paintGem(g) {
  const r = rng(67), o = { width: 3.5, amp: 1, shade: 0.3, gap: 5 };
  blob(g, r, [[-26, -8], [-13, -23], [14, -24], [27, -7], [1, 27]], '#8a6a9e', { ...o, width: 4.5 });
  blob(g, r, [[-13, -23], [14, -24], [9, -8], [-10, -7]], '#b99cc4', { ...o, width: 2.4, shade: 0.15 });
  for (const pts of [[[-26, -8], [-10, -7], [9, -8], [27, -7]], [[-10, -7], [1, 27], [9, -8]]]) line(g, pts, r, 2.2, INK, 0.6);
}

let gemUrl;
export function gemIcon() {
  gemUrl ??= picture(paintGem);
  const el = Object.assign(document.createElement('i'), { className: 'coin', title: 'đá quý' });
  el.setAttribute('role', 'img');
  el.setAttribute('aria-label', 'đá quý');
  el.style.backgroundImage = gemUrl;
  return el;
}

let url;
const icon = () => {
  url ??= picture(paintCoin);
  const el = Object.assign(document.createElement('i'), { className: 'coin', title: MONEY });
  el.setAttribute('role', 'img');
  el.setAttribute('aria-label', MONEY);
  el.style.backgroundImage = url;
  return el;
};

/** Ghi chữ vào phần tử, chỗ nào có “đồng cổ” thì thay bằng icon đồng xu. */
export function showMoney(el, text) {
  el.replaceChildren(...text.split(MONEY).flatMap((part, i) => (i ? [icon(), part] : [part])));
}
