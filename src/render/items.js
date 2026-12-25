// Hình đồ nhặt được, vẽ bằng nét mực. Dùng chung cho mặt đất và balo.
import { INK, rng, line, blob, oval } from './ink.js';

export function paintItem(g, type, seed = 3, bare = false) {
  const r = rng(seed);
  if (type === 'berry') {                                   // chùm quả đỏ sẫm với hai lá
    line(g, [[0, -18], [-2, -8], [-10, 1]], r, 3.5); line(g, [[-2, -8], [9, -1]], r, 3); line(g, [[-2, -8], [1, 7]], r, 3);
    blob(g, r, [[-2, -13], [-18, -19], [-25, -10], [-12, -7]], '#59643a', { width: 3, amp: 1.5, shade: 0.4 });
    blob(g, r, [[1, -14], [15, -22], [25, -15], [12, -8]], '#4c5732', { width: 3, amp: 1.5, shade: 0.4 });
    for (const [x, y] of [[-11, 6], [10, 3], [1, 13]]) berry(g, r, x, y, 8.5);
  } else if (type === 'branch') {                                  // khúc cây khô: vỏ xù, đầu gãy toác, gạch bóng như đá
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
    } else if (type === 'rod') {                                     // cần gỗ uốn cong, quấn dây, lưỡi câu rỉ
    const pole = [[-24, 24], [-12, 10], [0, -5], [11, -17], [23, -23]];
    line(g, pole, r, 6.5, INK, 2);
    line(g, pole, r, 3, '#a8926c', 1.2);
    if (!bare) {                                                                                     // trong balo: dây buông và lưỡi câu
      line(g, [[23, -23], [24, -6], [22, 8], [23, 14]], r, 1.6, INK, 1);
      line(g, [[23, 14], [22, 21], [17, 22], [15, 17], [18, 16]], r, 3, INK, 1);
    }
    blob(g, r, oval(-9, 13, 6, 6, 9), '#77726a', { width: 2.6, amp: 0.8, shade: 0.45 });             // cuộn dây
    for (const [x, y] of [[-21, 20], [-17, 16]]) line(g, [[x - 4, y - 3], [x + 3, y + 3]], r, 3.5, '#8e3a2f', 1);  // dây buộc tay cầm
  } else if (type === 'bait') {                                    // nhúm đất và hai con giun
    blob(g, r, [[-25, 14], [-17, 2], [-4, -2], [13, 1], [25, 13], [12, 19], [-12, 20]], '#4a3826', { width: 3.5, amp: 2.5, shade: 0.45 });
    for (const pts of [[[-17, 7], [-12, -9], [-3, -13], [1, -3], [8, 2], [13, -7]], [[-6, 13], [4, 8], [12, 14], [20, 7]]]) {
      line(g, pts, r, 8, INK, 1);
      line(g, pts, r, 4, '#a0665a', 0.8);
    }
    g.fillStyle = INK; g.beginPath(); g.arc(13, -8, 1.8, 0, 7); g.fill();
  } else {
    blob(g, r, [[-24, 9], [-19, -6], [-7, -10], [2, 2], [-3, 12]], '#77726a', { width: 3.5, amp: 1.5, shade: 0.45 });
    blob(g, r, [[-2, 10], [2, -12], [15, -17], [25, -3], [21, 11]], '#98928a', { width: 3.5, amp: 1.5, shade: 0.45 });
    blob(g, r, [[-9, 15], [-4, 5], [8, 6], [11, 15]], '#6c675f', { width: 3, amp: 1, shade: 0.3 });
  }
}

function berry(g, r, x, y, size) {
  blob(g, r, oval(x, y, size, size, 9), '#8e1f1a', { width: size * 0.34, amp: size * 0.1, shade: 0.45, gap: 3 });
  g.fillStyle = '#e8b9a4'; g.beginPath(); g.arc(x - size * 0.35, y - size * 0.35, size * 0.18, 0, 7); g.fill();
}

/** Bụi quả dại mọc trên đất; hái rồi thì còn bụi trơ, chờ ra quả lại. */
export function paintBush(g, ripe, seed = 3) {
  const r = rng(seed);
  for (const [x, y] of [[-24, -18], [-10, -34], [8, -31], [25, -16], [2, -20]]) line(g, [[0, 6], [x * 0.5, y * 0.4], [x, y]], r, 3.5);
  blob(g, r, [[-30, 2], [-33, -15], [-21, -20], [-18, -33], [-4, -29], [6, -40], [15, -27], [29, -27], [27, -13], [35, -3], [21, 8], [-12, 9]],
    '#414a2b', { width: 4, amp: 4, shade: 0.5 });
  for (let i = 0; i < 9; i++) line(g, [[-22 + r() * 44, -28 + r() * 30], [-18 + r() * 44, -33 + r() * 30]], r, 1.6);
  if (ripe) for (const [x, y] of [[-20, -9], [-6, -23], [12, -19], [21, -5], [-2, -5]]) berry(g, r, x, y, 5.5);
}
