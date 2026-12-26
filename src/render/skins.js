// Hình riêng cho cây / gốc / đá của từng đảo (p.skin). Va chạm và bóng vẫn theo p.type. Gốc toạ độ ở chân.
import { INK, rng, blob, line, oval } from './ink.js';

export const SKINS = {
  // Đầm Lầy: cây đước rễ chùm, bụi sậy, đá rêu
  mangrove(g, r) {
    const h = 96 + r() * 40, lean = (r() - 0.5) * 34;
    for (const x of [-34, -18, 4, 20, 36]) {
      const root = [[x, 4 + r() * 4], [x * 0.75, -24 - r() * 10], [x * 0.15, -40]];
      line(g, root, r, 7.5, INK, 1.5); line(g, root, r, 3, '#4a3f30', 1.2);
    }
    blob(g, r, [[-12, -34], [-9 + lean * 0.6, -h], [9 + lean * 0.6, -h - 4], [13, -34]], '#3f3a2a', { width: 5, amp: 3, shade: 0.45 });
    for (const [dx, dy, w] of [[-34, -20, 34], [30, -30, 30], [0, -46, 38]]) {
      const cx = lean * 0.6 + dx, cy = -h + dy;
      line(g, [[lean * 0.6, -h + 4], [cx, cy + 8]], r, 6, INK, 2);
      blob(g, r, oval(cx, cy, w, w * 0.45, 11), '#47523a', { width: 4, amp: 6, shade: 0.45, gap: 5 });
      for (let i = 0; i < 4; i++) {                                        // dây leo rủ
        const x = cx - w * 0.7 + r() * w * 1.4;
        line(g, [[x, cy + 8], [x + (r() - 0.5) * 8, cy + 24 + r() * 22]], r, 2, '#2c3524', 2);
      }
    }
  },
  reed(g, r) {
    for (let i = 0; i < 11; i++) {
      const x = -30 + i * 6 + r() * 5, top = -30 - r() * 42, bend = (r() - 0.5) * 22;
      const stem = [[x, 3], [x + bend * 0.4, top * 0.6], [x + bend, top]];
      line(g, stem, r, 4.2, INK, 1); line(g, stem, r, 1.6, '#8a8a4e', 0.8);
      if (i % 3 === 0) blob(g, r, oval(x + bend, top + 2, 4, 11, 8), '#5a3a22', { width: 2.4, amp: 0.8, shade: 0.4 });
    }
  },
  mossrock(g, r) {
    blob(g, r, [[-30, 3], [-26, -18], [-8, -30], [16, -26], [31, -8], [27, 4]], '#55594c', { width: 5, amp: 3, shade: 0.45 });
    blob(g, r, [[-25, -17], [-8, -30], [15, -26], [8, -18], [1, -21], [-9, -13]], '#59643a', { width: 2.5, amp: 3, shade: 0.3 });
    line(g, [[6, -16], [2, -6], [9, 2]], r, 2.2, INK, 1.5);
  },
  // Đá Xám: trụ đá dựng, tảng đá chồng có hốc mắt
  spire(g, r, seed) {
    const h = 100 + r() * 60, lean = (r() - 0.5) * 22;
    blob(g, r, [[18, 3], [20, -h * 0.4], [32, -h * 0.55], [40, 2]], '#57565a', { width: 4, amp: 2.5, shade: 0.45 });
    blob(g, r, [[-26, 4], [-20, -h * 0.55], [-9 + lean, -h], [6 + lean, -h + 12], [18, -h * 0.5], [23, 4]], '#77746c', { width: 5.5, amp: 3, shade: 0.45 });
    for (const [a, b] of [[0.75, 0.5], [0.45, 0.2]]) line(g, [[lean * a - 4, -h * a], [lean * a + 5, -h * (a + b) / 2], [lean * b - 2, -h * b]], r, 2.4, INK, 2);
    if (seed % 2) blob(g, r, oval(lean * 0.6, -h * 0.62, 5, 8, 8), '#0b0705', { width: 2.4, amp: 1, shade: 0 });
  },
  boulder(g, r) {
    blob(g, r, [[-32, 3], [-28, -20], [-4, -28], [28, -20], [32, 2]], '#6b6862', { width: 5, amp: 3, shade: 0.45 });
    blob(g, r, [[-18, -24], [-12, -46], [10, -50], [20, -32], [8, -23]], '#837f74', { width: 4.5, amp: 2.5, shade: 0.45 });
    for (const x of [-7, 8]) blob(g, r, oval(x, -36, 4, 6, 8), '#0b0705', { width: 2, amp: 0.8, shade: 0 });
  },
  // Gốc Cụt: thân cây gãy, gốc to còn cắm rìu
  snag(g, r) {
    const h = 80 + r() * 55;
    blob(g, r, [[-30, 5], [-15, -14], [-16, -h], [-8, -h + 18], [-2, -h - 16], [5, -h + 8], [13, -h - 6], [17, -h + 22], [16, -16], [32, 5], [6, -3]], '#5a3f2a', { width: 5.5, amp: 2.5, shade: 0.45 });
    for (const x of [-9, 0, 9]) line(g, [[x, -8], [x + (r() - 0.5) * 6, -h * 0.55 - r() * 20]], r, 2, INK, 2.5);
    line(g, [[14, -h * 0.55], [34, -h * 0.68], [40, -h * 0.82]], r, 7, INK, 2);
    blob(g, r, oval(-1, -h * 0.5, 6, 9, 9), '#0b0705', { width: 2.6, amp: 1, shade: 0 });
  },
  axestump(g, r, seed) {
    blob(g, r, [[-34, 5], [-25, -8], [-24, -30], [24, -30], [26, -9], [36, 5], [4, 0]], '#4d3624', { width: 5, amp: 2, shade: 0.45 });
    blob(g, r, oval(0, -30, 24, 10, 14), '#a8834f', { width: 4, amp: 1.5, shade: 0.25 });
    for (const s of [0.65, 0.35]) line(g, [...oval(0, -30, 24 * s, 10 * s, 12), [24 * s, -30]], r, 1.6, '#4d3624', 1);
    if (seed % 2 === 0) return;
    line(g, [[4, -32], [30, -62]], r, 9, INK, 0.8); line(g, [[4, -32], [30, -62]], r, 4, '#8a6a42', 0.6);
    blob(g, r, [[-6, -40], [6, -46], [13, -32], [2, -28]], '#77746c', { width: 3.5, amp: 1, shade: 0.4 });
  },
};

/** Vũng nước đầm (chỉ là hình trên nền, đi qua được). */
export function drawPool(g, x, y, rx) {
  const r = rng(Math.abs(Math.round(x + y)) || 1);
  blob(g, r, oval(x, y, rx + 12, rx * 0.55 + 9, 16), '#1f241a', { width: 3.5, amp: 7, shade: 0 });
  blob(g, r, oval(x, y, rx, rx * 0.55, 16), '#2f4a45', { width: 3, amp: 6, shade: 0.35, gap: 7 });
  for (const [dx, dy] of [[-rx * 0.35, -4], [rx * 0.2, 9]]) line(g, [[x + dx - 16, y + dy], [x + dx, y + dy - 4], [x + dx + 16, y + dy]], r, 2, '#7d9a8c', 1);
  blob(g, r, oval(x + rx * 0.45, y - rx * 0.16, 11, 5, 9), '#59643a', { width: 2.4, amp: 1.5, shade: 0.2 });
}
