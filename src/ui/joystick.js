// Hình joystick: vòng cành gỗ buộc dây, núm là con mắt liếc theo hướng kéo. Vẽ một lần bằng nét mực.
import { INK, rng, line, blob, oval } from '../render/ink.js';

function picture(size, paint) {
  const c = Object.assign(document.createElement('canvas'), { width: size * 2, height: size * 2 });
  const g = c.getContext('2d');
  g.scale(2, 2);
  g.translate(size / 2, size / 2);
  paint(g, rng(13));
  return `url(${c.toDataURL()})`;
}

function ring(g, r) {
  g.fillStyle = 'rgba(12,8,4,.34)';
  g.beginPath(); g.arc(0, 0, 62, 0, 7); g.fill();
  const circle = () => { const p = oval(0, 0, 63, 63, 18).map(([x, y]) => [x + (r() - 0.5) * 6, y + (r() - 0.5) * 6]); return [...p, p[0]]; };
  const wood = circle();
  line(g, wood, r, 13, INK, 1.2);
  line(g, wood, r, 7, '#6a4d2c', 1);
  line(g, circle(), r, 1.4, INK, 2);
  line(g, wood, r, 1.2, '#a5814e', 2);
  for (let i = 0; i < 4; i++) {                        // bốn chỗ buộc dây và mũi tên khắc
    g.save(); g.rotate((i * Math.PI) / 2);
    for (const d of [-5, 0, 5]) line(g, [[d - 3, -72], [d + 3, -55]], r, 2.6, '#bfa66e', 0.8);
    blob(g, r, [[0, -52], [9, -40], [0, -44], [-9, -40]], '#d8c9a0', { width: 2.4, amp: 0.8, shade: 0 });
    g.restore();
  }
}

function eyeball(g, r) {
  blob(g, r, oval(0, 0, 31, 31, 16), '#6a4d2c', { width: 5, amp: 1.6, shade: 0.4 });
  blob(g, r, [[-25, 1], [-12, -15], [5, -18], [25, -2], [12, 14], [-6, 18]], '#e4dbbd', { width: 4.5, amp: 1, shade: 0.25 });
  for (const [a, b] of [[[-23, 1], [-12, 4]], [[23, -1], [13, -5]], [[-15, 10], [-9, 6]]]) line(g, [a, b], r, 1.2, '#8c2a1e');
}

function pupil(g, r) {
  blob(g, r, oval(0, 0, 9.5, 10, 12), '#140d08', { width: 2.5, amp: 0.7, shade: 0 });
  g.fillStyle = '#f4efdd'; g.beginPath(); g.arc(-3, -3.5, 2.4, 0, 7); g.fill();
}

export function paintJoystick(el) {
  el.style.setProperty('--ring', picture(152, ring));
  el.style.setProperty('--knob', picture(72, eyeball));
  el.style.setProperty('--pupil', picture(24, pupil));
}
