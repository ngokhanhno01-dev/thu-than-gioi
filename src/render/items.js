// Hình đồ nhặt được, vẽ bằng nét mực. Dùng chung cho mặt đất và balo.
import { INK, rng, line, blob } from './ink.js';

export function paintItem(g, type, seed = 3) {
  const r = rng(seed);
  if (type === 'branch') {                                  // khúc cây khô: vỏ xù, đầu gãy toác, gạch bóng như đá
    const twig = (pts, w) => {
      line(g, pts, r, w, INK, 2.2);
      line(g, pts, r, w * 0.5, '#a8926c', 1.4);
    };
    twig([[-13, 2], [-17, -10], [-12, -15], [-16, -23]], 6.5);
    twig([[-15, -11], [-23, -16]], 4);
    twig([[9, -2], [15, -13], [23, -16]], 5.5);
    twig([[3, 4], [9, 13], [8, 18]], 4.5);
    blob(g, r, [[-31, 7], [-27, 3], [-32, 0], [-17, -1], [-5, -6], [6, -3], [17, -9], [31, -13], [27, -8], [33, -5], [19, -2], [8, 6], [-4, 3], [-15, 9], [-28, 13], [-25, 9]],
      '#a58d66', { width: 3.6, amp: 2.2, shade: 0.35, gap: 3.5 });
    for (const [x, y] of [[-21, 5], [-8, 0], [12, -3]]) line(g, [[x, y], [x + 6, y - 2], [x + 11, y - 1]], r, 1.3, INK, 1.2);   // thớ nứt
    blob(g, r, [[-3, -1], [1, -3], [3, 0], [0, 2]], '#140d08', { width: 1.5, amp: 0.6, shade: 0 });                               // mắt gỗ
    } else {
    blob(g, r, [[-24, 9], [-19, -6], [-7, -10], [2, 2], [-3, 12]], '#77726a', { width: 3.5, amp: 1.5, shade: 0.45 });
    blob(g, r, [[-2, 10], [2, -12], [15, -17], [25, -3], [21, 11]], '#98928a', { width: 3.5, amp: 1.5, shade: 0.45 });
    blob(g, r, [[-9, 15], [-4, 5], [8, 6], [11, 15]], '#6c675f', { width: 3, amp: 1, shade: 0.3 });
  }
}
