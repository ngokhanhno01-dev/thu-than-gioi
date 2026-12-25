// Hình đồ nhặt được, vẽ bằng nét mực. Dùng chung cho mặt đất và balo.
import { INK, rng, line, blob } from './ink.js';

export function paintItem(g, type, seed = 3) {
  const r = rng(seed);
  if (type === 'branch') {
    for (const [pts, w] of [[[[-28, 8], [-8, 0], [8, -3], [29, -12]], 11], [[[-6, 0], [-12, -14], [-9, -22]], 7], [[[9, -3], [20, 7], [27, 9]], 6]]) {
      line(g, pts, r, w, INK, 1.2);
      line(g, pts, r, w * 0.42, '#9a7248', 1);
    }
  } else {
    blob(g, r, [[-24, 9], [-19, -6], [-7, -10], [2, 2], [-3, 12]], '#77726a', { width: 3.5, amp: 1.5, shade: 0.45 });
    blob(g, r, [[-2, 10], [2, -12], [15, -17], [25, -3], [21, 11]], '#98928a', { width: 3.5, amp: 1.5, shade: 0.45 });
    blob(g, r, [[-9, 15], [-4, 5], [8, 6], [11, 15]], '#6c675f', { width: 3, amp: 1, shade: 0.3 });
  }
}
