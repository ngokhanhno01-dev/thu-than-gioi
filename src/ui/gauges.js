// Đồng hồ máu / đói / oxy: vòng gỗ, hình bên trong đầy "mực màu" theo chỉ số. Chạm vào để xem số.
import { INK, rng, line, blob, oval, trace } from '../render/ink.js';

const SHAPES = {   // [các mảng tô, màu mực, nét thêm]
  hp: [[[[0, -9], [7, -18], [18, -16], [21, -5], [13, 7], [1, 19], [-12, 8], [-21, -4], [-18, -16], [-7, -18]]], '#b3271c',
    [[[-2, -8], [2, -1], [-3, 4], [1, 11]]]],
  hunger: [[[[-7, -20], [0, -20], [0, -11], [8, -15], [17, -10], [20, 0], [16, 11], [6, 17], [-6, 18], [-13, 14], [-20, 17], [-21, 9], [-13, 6], [-6, 8], [2, 6], [3, 0], [-7, -8]]], '#c0822c',
    [[[9, -8], [14, -2], [12, 6], [5, 11]], [[-3, -13], [-2, -8]]]],
  thirst: [[[[0, -23], [6, -12], [14, -1], [16, 8], [11, 17], [0, 21], [-11, 17], [-16, 8], [-14, -1], [-6, -12]]], '#3f7fa6',
    [[[-9, 5], [-7, 12], [-2, 15]]]],
  oxy: [[[[-4, -8], [-13, -12], [-19, 0], [-21, 14], [-13, 18], [-4, 12]], [[4, -8], [13, -12], [19, 0], [21, 14], [13, 18], [4, 12]]], '#4d93a8',
    [[[0, -20], [0, -6]], [[0, -6], [-10, 3]], [[0, -6], [10, 3]]]],
};

/** Cắt góc hai lần cho hình tròn trịa, khỏi gãy cục. */
function soft(points, times = 2) {
  for (; times > 0; times--) points = points.flatMap(([x, y], i) => {
    const [nx, ny] = points[(i + 1) % points.length];
    return [[x * 0.75 + nx * 0.25, y * 0.75 + ny * 0.25], [x * 0.25 + nx * 0.75, y * 0.25 + ny * 0.75]];
  });
  return points;
}

function paint(canvas, kind, ratio) {
  const g = canvas.getContext('2d'), r = rng(31);
  const [parts, color, marks] = SHAPES[kind];
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.clearRect(0, 0, canvas.width, canvas.height);
  g.setTransform(2, 0, 0, 2, canvas.width / 2, canvas.height / 2);
  blob(g, r, oval(0, 0, 29, 29, 16), '#6a4d2c', { width: 4.5, amp: 1.6, shade: 0.4 });
  blob(g, r, oval(0, 0, 23.5, 23.5, 16), '#1a130c', { width: 2.6, amp: 0.8, shade: 0 });
  for (const raw of parts) {
    const part = soft(raw);
    g.save();
    trace(g, part); g.clip();
    g.fillStyle = '#4a4034'; g.fillRect(-30, -30, 60, 60);                // phần đã cạn
    const ys = part.map((p) => p[1]), top = Math.min(...ys), bottom = Math.max(...ys);
    const level = bottom - (bottom - top) * (ratio > 0 ? 0.15 + ratio * 0.85 : 0);   // còn chút xíu vẫn thấy màu
    g.fillStyle = color;
    g.beginPath(); g.moveTo(-30, 30);
    for (let x = -30; x <= 30; x += 6) g.lineTo(x, level + (ratio > 0 && ratio < 1 ? Math.sin(x * 0.4) * 1.6 : 0));   // mặt mực gợn
    g.lineTo(30, 30); g.fill();
    g.restore();
    line(g, [...part, part[0]], r, 2.8, INK, 0.7);
  }
  for (const m of marks) line(g, m, r, 2.2, INK, 0.8);
  for (let i = -1; i <= 1; i++) line(g, [[i * 3 - 3, -31], [i * 3 + 3, -23]], r, 1.8, '#bfa66e', 0.5);   // dây buộc
}

/** Trả về hàm cập nhật; chỉ vẽ lại khi số đổi để đỡ tốn máy. */
export function createGauge(button, kind, label) {
  const canvas = button.querySelector('canvas'), text = button.querySelector('b');
  canvas.width = canvas.height = 136;
  let shown = null;
  return (value, max) => {
    const now = Math.ceil(value);
    if (now === shown) return;
    shown = now;
    const ratio = Math.max(0, Math.min(1, value / max));
    paint(canvas, kind, ratio);
    text.textContent = now;
    button.classList.toggle('low', ratio < 0.25);
    button.setAttribute('aria-label', `${label} ${now}`);
  };
}

/** Con mắt báo tối: sáng thì ẩn, chạng vạng hé mắt, tối hẳn mở to; đang mất máu thì chớp đỏ. */
export function createDarkEye(canvas) {
  let shown = null;
  return (light, hurting) => {
    canvas.classList.toggle('hurting', hurting);
    if (light === shown) return;
    shown = light;
    canvas.hidden = light === 'light';
    if (canvas.hidden) return;
    const open = light === 'dark' ? 17 : 7, g = canvas.getContext('2d'), r = rng(53);
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, 112, 112);
    g.setTransform(2, 0, 0, 2, 56, 56);
    // hốc thịt đen rách tua tủa quanh mắt
    const socket = [[-28, 1], [-19, -9], [-22, -21], [-9, -17], [-3, -27], [5, -18], [18, -23], [17, -11], [28, -3], [18, 7], [23, 19], [9, 16], [2, 27], [-6, 17], [-20, 21], [-17, 9]];
    blob(g, r, socket, '#120a08', { width: 3, amp: 1.8, shade: 0 });
    const lids = [[-23, 1], [-13, -open * 0.7], [-2, -open], [10, -open * 0.6], [23, -2], [11, open * 0.8], [-3, open], [-14, open * 0.6]];
    blob(g, r, lids, '#cfc39a', { width: 3, amp: 1.4, shade: 0.35 });
    g.save(); trace(g, lids); g.clip();
    for (const v of [[[-24, -3], [-16, 1], [-12, -3], [-7, -1]], [[-20, 9], [-13, 5], [-8, 7]], [[24, -6], [16, -1], [12, -5], [7, -2]], [[20, 10], [13, 5], [8, 8]], [[-4, -18], [-1, -10]], [[2, 18], [0, 10]]]) line(g, v, r, 1.4, '#9c1c12', 0.7);
    blob(g, r, oval(0, 0, 10, 11, 12), '#a3160c', { width: 3, amp: 0.8, shade: 0 });
    g.fillStyle = '#0c0302'; g.beginPath(); g.ellipse(0, 0, 2.2, 9.5, 0, 0, 7); g.fill();
    g.fillStyle = '#ffd9c0'; g.beginPath(); g.arc(-4, -4, 1.3, 0, 7); g.fill();
    g.restore();
    line(g, [[-24, 1], [-13, -open * 0.7], [-2, -open], [10, -open * 0.6], [24, -2]], r, 4.5, INK, 0.9);
    for (const x of [-13, 3, 14]) line(g, [[x, open * 0.5], [x + 1, open + 7]], r, 2.2, '#6e0f0a', 0.5);   // máu rỉ
    canvas.setAttribute('aria-label', light === 'dark' ? 'Bóng tối' : 'Chạng vạng');
  };
}
