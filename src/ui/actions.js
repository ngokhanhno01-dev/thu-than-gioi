// Nút hành động: đĩa gỗ nhỏ cùng kiểu nút đánh, hình vẽ bằng nét mực, chữ trên mảnh ván bên dưới.
import { rng, line, blob, oval } from '../render/ink.js';

const BONE = '#e6e0cf', WOOD = '#6a4d2c', RED = '#8e3a2f';

const ICONS = {
  recall(g, r) {                                                  // vòng xoáy về trận pháp
    const spiral = [];
    for (let i = 0; i <= 28; i++) {
      const a = i * 0.45, d = 2 + i * 0.75;
      spiral.push([Math.cos(a) * d, Math.sin(a) * d - 2]);
    }
    line(g, spiral, r, 3.4, BONE, 0.7);
    for (const [x, y] of [[-20, -18], [21, -13], [-19, 16]]) line(g, [[x - 3, y], [x + 3, y]], r, 2, '#bfa66e', 0.5);
  },
  helm(g, r) {                                                    // bánh lái
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4;
      line(g, [[0, -2], [Math.cos(a) * 24, Math.sin(a) * 24 - 2]], r, 3, BONE, 0.6);
    }
    blob(g, r, oval(0, -2, 16, 16, 16), WOOD, { width: 3, amp: 0.8 });
    blob(g, r, oval(0, -2, 5, 5, 10), BONE, { width: 2.4, amp: 0.4 });
  },
  cut(g, r) {                                                     // dây câu đứt làm đôi
    line(g, [[-22, -20], [-14, -10], [-6, -6], [-4, 1]], r, 3, BONE, 0.8);
    line(g, [[5, 2], [7, 9], [14, 12], [22, 20]], r, 3, BONE, 0.8);
    for (const [a, b] of [[[-12, 3], [-19, 7]], [[-6, 9], [-9, 17]], [[8, -5], [13, -13]], [[13, 0], [22, -3]]]) line(g, [a, b], r, 3.4, RED, 0.6);
  },
  repair(g, r) {                                                  // búa gỗ trên tấm ván nứt
    blob(g, r, [[-22, 6], [22, 4], [21, 19], [-21, 21]], WOOD, { width: 2.8, amp: 0.8, shade: 0.3 });
    line(g, [[-4, 6], [0, 11], [-3, 15], [2, 20]], r, 2.2, '#17110f', 0.8);
    line(g, [[-12, 2], [8, -14]], r, 7, '#17110f', 0.6);
    line(g, [[-12, 2], [8, -14]], r, 3.6, '#bfa66e', 0.6);
    blob(g, r, [[-1, -22], [10, -25], [20, -12], [13, -5]], BONE, { width: 2.8, amp: 0.7, shade: 0.25 });
  },
  talk(g, r) {                                                    // bong bóng lời nói
    blob(g, r, [[-20, -17], [18, -19], [23, -3], [16, 10], [-2, 11], [-15, 21], [-12, 10], [-22, 3]], BONE, { width: 3, amp: 1 });
    for (const x of [-9, 1, 11]) blob(g, r, oval(x, -4, 2.6, 2.6, 8), '#17110f', { width: 1, amp: 0.3 });
  },
  board(g, r) { ICONS.step(g, r, 1); },                           // mũi tên xuống thuyền
  leave(g, r) { ICONS.step(g, r, -1); },                          // mũi tên lên bờ
  step(g, r, dir) {
    blob(g, r, [[-5, -16], [5, -16], [5, -2], [13, -2], [0, 11], [-13, -2], [-5, -2]].map(([x, y]) => [x, (y + 3) * dir - 4]), BONE, { width: 2.8, amp: 0.7 });
    blob(g, r, [[-21, 12], [21, 12], [14, 21], [-14, 21]], RED, { width: 2.8, amp: 0.8 });
  },
};

function paint(canvas, icon) {
  const g = canvas.getContext('2d'), r = rng(57);
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.clearRect(0, 0, canvas.width, canvas.height);
  g.setTransform(2, 0, 0, 2, 68, 68);
  blob(g, r, oval(0, 0, 31, 31, 18), WOOD, { width: 3.8, amp: 1.4, shade: 0.4 });
  blob(g, r, oval(0, 0, 26, 26, 18), '#3a1d16', { width: 2.4, amp: 0.8, shade: 0.3 });
  g.translate(0, -4);                                             // chừa chỗ cho mảnh ván ghi chữ
  g.scale(0.82, 0.82);
  ICONS[icon](g, r);
}

/** Gắn hình vẽ và chữ vào nút; trả về hàm đổi hình/chữ, chỉ vẽ lại khi có thay đổi. */
export function createActionButton(button, icon, text) {
  const canvas = document.createElement('canvas'), label = document.createElement('span');
  canvas.width = canvas.height = 136;
  button.replaceChildren(canvas, label);
  button.addEventListener('contextmenu', (e) => e.preventDefault());
  let shown = '';
  const set = (nextIcon, nextText) => {
    if (shown === nextIcon + nextText) return;
    shown = nextIcon + nextText;
    paint(canvas, nextIcon);
    label.textContent = nextText;
  };
  set(icon, text);
  return set;
}
