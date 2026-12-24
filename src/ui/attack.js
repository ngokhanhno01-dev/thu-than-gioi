// Nút đánh: đĩa gỗ buộc dây, nắm đấm quấn vải. Giữ nút thì đấm liên tục.
import { rng, line, blob, oval } from '../render/ink.js';

function paint(canvas) {
  const g = canvas.getContext('2d'), r = rng(41);
  g.setTransform(2, 0, 0, 2, 92, 92);
  blob(g, r, oval(0, 0, 43, 43, 20), '#6a4d2c', { width: 4.5, amp: 1.8, shade: 0.4 });
  blob(g, r, oval(0, 0, 35, 35, 20), '#3a1d16', { width: 3, amp: 1, shade: 0.3 });
  blob(g, r, [[-12, 14], [8, 16], [13, 30], [-10, 31]], '#8b7a5b', { width: 3, amp: 0.8 });       // cổ tay áo
  blob(g, r, [[-21, -10], [-14, -19], [13, -20], [22, -11], [20, 9], [9, 18], [-13, 17], [-22, 6]], '#e6e0cf', { width: 3.5, amp: 1 });
  for (const x of [-10, 1, 12]) line(g, [[x, -19], [x + 1, -5]], r, 2.4);                          // kẽ ngón
  blob(g, r, [[-22, 0], [-6, -3], [9, 1], [8, 9], [-8, 8], [-19, 10]], '#e6e0cf', { width: 3, amp: 0.8 });   // ngón cái
  for (const d of [0, 6, 12]) line(g, [[-11, 18 + d * 0.8], [11, 20 + d * 0.8]], r, 2, '#8e3a2f', 0.7);      // dây quấn
  for (let i = -1; i <= 1; i++) line(g, [[i * 4 - 4, -45], [i * 4 + 4, -34]], r, 2.2, '#bfa66e', 0.6);
}

export function createAttackButton(button, input) {
  paint(button.querySelector('canvas'));
  const hold = (on) => { input.holdAttack(on); button.classList.toggle('down', on); };
  button.addEventListener('pointerdown', (e) => { e.preventDefault(); button.setPointerCapture(e.pointerId); hold(true); });
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) button.addEventListener(type, () => hold(false));
  button.addEventListener('contextmenu', (e) => e.preventDefault());
  addEventListener('blur', () => hold(false));
}
