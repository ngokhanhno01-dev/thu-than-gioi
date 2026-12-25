// Nút đánh: đĩa gỗ buộc dây, nắm đấm quấn vải. Giữ nút thì đấm liên tục.
import { rng, line, blob, oval } from '../render/ink.js';
import { paintWorm } from '../render/items.js';

function paint(canvas, mode) {
  const g = canvas.getContext('2d'), r = rng(41);
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.clearRect(0, 0, canvas.width, canvas.height);
  g.setTransform(2, 0, 0, 2, 92, 92);
  blob(g, r, oval(0, 0, 43, 43, 20), '#6a4d2c', { width: 4.5, amp: 1.8, shade: 0.4 });
  blob(g, r, oval(0, 0, 35, 35, 20), '#3a1d16', { width: 3, amp: 1, shade: 0.3 });
  if (mode === 'hand') { paintHand(g, r); return; }
  if (mode === 'talk') { paintTalk(g, r); return; }
  if (mode === 'eat') { paintMouth(g, r); return; }
  if (mode === 'cast') { paintHook(g, r); return; }
  if (mode === 'reel' || mode === 'fight') { paintReel(g, r); return; }
  if (mode === 'strike') { paintStrike(g, r); return; }
  blob(g, r, [[-12, 14], [8, 16], [13, 30], [-10, 31]], '#8b7a5b', { width: 3, amp: 0.8 });       // cổ tay áo
  blob(g, r, [[-21, -10], [-14, -19], [13, -20], [22, -11], [20, 9], [9, 18], [-13, 17], [-22, 6]], '#e6e0cf', { width: 3.5, amp: 1 });
  for (const x of [-10, 1, 12]) line(g, [[x, -19], [x + 1, -5]], r, 2.4);                          // kẽ ngón
  blob(g, r, [[-22, 0], [-6, -3], [9, 1], [8, 9], [-8, 8], [-19, 10]], '#e6e0cf', { width: 3, amp: 0.8 });   // ngón cái
  for (const d of [0, 6, 12]) line(g, [[-11, 18 + d * 0.8], [11, 20 + d * 0.8]], r, 2, '#8e3a2f', 0.7);      // dây quấn
  for (let i = -1; i <= 1; i++) line(g, [[i * 4 - 4, -45], [i * 4 + 4, -34]], r, 2.2, '#bfa66e', 0.6);
}

/** Bàn tay xoè chộp xuống, có mũi tên chỉ xuống. */
function paintHand(g, r) {
  blob(g, r, [[-9, -27], [9, -27], [11, -14], [-11, -14]], '#8b7a5b', { width: 3, amp: 0.8 });    // cổ tay áo
  blob(g, r, [[-12, -16], [12, -16], [16, -4], [25, 6], [21, 10], [13, 4], [14, 18], [8, 19], [6, 6], [4, 22], [-2, 22], [-2, 6], [-6, 19], [-12, 18], [-9, 4], [-16, 12], [-20, 8], [-16, -4]], '#e6e0cf', { width: 3, amp: 0.7 });
  for (const x of [-6, 1, 8]) line(g, [[x, -8], [x + 1, -1]], r, 1.8);
  blob(g, r, [[-6, 24], [6, 24], [6, 28], [11, 28], [0, 38], [-11, 28], [-6, 28]], '#f0c76e', { width: 2.6, amp: 0.5, shade: 0 });
  for (let i = -1; i <= 1; i++) line(g, [[i * 4 - 4, -45], [i * 4 + 4, -34]], r, 2.2, '#bfa66e', 0.6);
}

/** Bong bóng thoại ba chấm: đứng cạnh người thì nút này để nói chuyện. */
function paintTalk(g, r) {
  blob(g, r, [[-24, -17], [-10, -23], [14, -22], [25, -13], [23, 7], [10, 13], [-2, 13], [-17, 25], [-13, 12], [-22, 8], [-27, -4]], '#e6e0cf', { width: 3.5, amp: 1.2 });
  for (const x of [-11, 0, 11]) blob(g, r, oval(x, -5, 3.4, 3.6, 8), '#1d130b', { width: 2, amp: 0.4, shade: 0 });
  for (let i = -1; i <= 1; i++) line(g, [[i * 4 - 4, -45], [i * 4 + 4, -34]], r, 2.2, '#bfa66e', 0.6);
}

/** Miệng há to chực cắn. */
function paintMouth(g, r) {
  blob(g, r, [[-27, -8], [-10, -20], [0, -15], [11, -21], [27, -9], [18, 14], [0, 24], [-18, 14]], '#3a0c0c', { width: 4.5, amp: 1.2, shade: 0 });
  for (const [x, y] of [[-17, -10], [-6, -14], [6, -14], [17, -10]]) blob(g, r, [[x - 5, y - 1], [x + 5, y - 1], [x, y + 11]], '#e6e0cf', { width: 2, amp: 0.4, shade: 0 });
  for (const [x, y] of [[-12, 14], [0, 18], [12, 14]]) blob(g, r, [[x - 4.5, y + 2], [x + 4.5, y + 2], [x, y - 8]], '#e6e0cf', { width: 2, amp: 0.4, shade: 0 });
  for (let i = -1; i <= 1; i++) line(g, [[i * 4 - 4, -45], [i * 4 + 4, -34]], r, 2.2, '#bfa66e', 0.6);
}

/** Lưỡi câu móc con giun. */
function paintHook(g, r) {
  const hook = [[2, -30], [2, 6], [0, 18], [-8, 23], [-17, 18], [-19, 7], [-12, 11]];
  line(g, [[2, -40], [2, -27]], r, 2, '#d8cfae', 0.6);
  line(g, hook, r, 9, '#140d08', 1.2);
  line(g, hook, r, 4.5, '#b9b3a4', 0.8);
  blob(g, r, oval(2, -29, 4.5, 4.5, 8), '#b9b3a4', { width: 2.6, amp: 0.4, shade: 0.3 });
  paintWorm(g, r, [[-10, -15], [3, -10], [12, -3], [4, 4], [-8, 6], [-4, 14], [9, 13], [21, 19]], 9.5);   // giun quấn quanh lưỡi
}

/** Ống cuốn dây có tay quay: thu cần. */
function paintReel(g, r) {
  blob(g, r, oval(-3, 2, 22, 22, 16), '#8b6a42', { width: 4, amp: 1.2, shade: 0.4 });
  blob(g, r, oval(-3, 2, 13, 13, 12), '#d8cfae', { width: 3, amp: 0.8, shade: 0.35 });
  for (const d of [4, 9]) line(g, oval(-3, 2, d, d, 10), r, 1.6, '#140d08', 0.8);
  line(g, [[-3, 2], [14, -13], [23, -13]], r, 6, '#140d08', 0.8);
  blob(g, r, oval(24, -13, 5, 6, 8), '#8e3a2f', { width: 2.6, amp: 0.4, shade: 0.3 });
}

/** Cá đớp: chòm gai đỏ sẫm và dấu than, giật ngay. */
function paintStrike(g, r) {
  const star = Array.from({ length: 18 }, (_, i) => { const a = (i / 18) * Math.PI * 2, d = i % 2 ? 26 : 40 + (i % 4); return [Math.cos(a) * d, Math.sin(a) * d]; });
  blob(g, r, star, '#8e3a2f', { width: 4, amp: 1.2, shade: 0.4 });
  blob(g, r, [[-8, -25], [8, -26], [4, 7], [-3, 8]], '#e6e0cf', { width: 3.2, amp: 0.8 });
  blob(g, r, oval(0, 19, 6.5, 6, 10), '#e6e0cf', { width: 3.2, amp: 0.6 });
}

export function createAttackButton(button, input) {
  const canvas = button.querySelector('canvas');
  let shown = 'fist';
  paint(canvas, shown);
  const hold = (on) => { input.holdAttack(on); button.classList.toggle('down', on); };
  button.addEventListener('pointerdown', (e) => { e.preventDefault(); button.setPointerCapture(e.pointerId); hold(true); });
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) button.addEventListener(type, () => hold(false));
  button.addEventListener('contextmenu', (e) => e.preventDefault());
  addEventListener('blur', () => hold(false));
  return (mode) => {                                  // 'fist' = đánh, 'hand' = nhặt, 'talk' = nói chuyện, 'eat' = ăn
    if (mode === shown) return;
    shown = mode;
    paint(canvas, mode);
    button.setAttribute('aria-label', { hand: 'Nhặt', talk: 'Nói chuyện', eat: 'Ăn', cast: 'Quăng cần', reel: 'Thu cần', strike: 'Giật cần', fight: 'Đè để kéo cá', fist: 'Đánh' }[mode]);
  };
}
