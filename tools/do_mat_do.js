// Đo mật độ vật rải theo từng vòng (vật / 1000 ô) và độ đều theo 16 cung. Dùng: node tools/do_mat_do.js
const T = require('./kiem_thu_node.js'), N = T.COLS, mid = T.mid, R = [54, 89, 159, 229, 299, 369, 439];
const pts = T.D.map(d => [(d[2] - mid) / T.TILE, (d[3] - mid) / T.TILE]);
console.log('tổng vật', pts.length);
for (let k = 0; k < 6; k++) {
  const sec = Array(16).fill(0); let n = 0;
  for (const [x, y] of pts) { const d = Math.hypot(x, y); if (d >= R[k] && d < R[k + 1]) { n++; sec[Math.floor((Math.atan2(y, x) + Math.PI) / (Math.PI * 2) * 16) % 16]++; } }
  console.log('vòng', k, n, 'vật, mật độ', (n / (Math.PI * (R[k + 1] ** 2 - R[k] ** 2)) * 1000).toFixed(1), '| 16 cung', Math.min(...sec), '-', Math.max(...sec));
}
