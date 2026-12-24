// Mắt đỏ rình trong tối: vẽ sau lớp bóng tối để tự phát sáng. Càng gần lúc cắn càng áp sát.
const SPOTS = [[-150, -60], [135, -110], [170, 35], [-115, 75], [20, -205]];   // quanh nhân vật, đơn vị thế giới

export function drawStalkers(g, x, y, zoom, st, warn, time) {
  const k = Math.min(1, st.t / warn);
  g.save();
  SPOTS.forEach(([dx, dy], i) => {
    const show = Math.min(1, (k * 8 - i) / 1.5);      // hiện từng đôi một
    if (show <= 0) return;
    const near = 1 - 0.4 * k * k;
    const ex = x + dx * near * zoom + Math.sin(time * 31 + i) * k * 2;
    const ey = y - 50 * zoom + (dy + 50) * near * zoom;
    const s = Math.max(0.8, zoom * 1.6) * (1 + 0.5 * k);
    g.globalAlpha = show;
    for (const d of [-1, 1]) {
      const cx = ex + d * 9 * s;
      const glow = g.createRadialGradient(cx, ey, 0, cx, ey, 16 * s);
      glow.addColorStop(0, 'rgba(255,20,0,.55)'); glow.addColorStop(1, 'rgba(255,0,0,0)');
      g.fillStyle = glow; g.fillRect(cx - 16 * s, ey - 16 * s, 32 * s, 32 * s);
      g.fillStyle = '#ff2a14';                           // mắt xếch dữ tợn
      g.beginPath();
      g.moveTo(cx - 7 * s * d, ey + 1 * s);
      g.lineTo(cx + 7 * s * d, ey - 5 * s);
      g.quadraticCurveTo(cx + 3 * s * d, ey + 5 * s, cx - 7 * s * d, ey + 1 * s);
      g.fill();
      g.fillStyle = '#1a0000'; g.fillRect(cx - 0.7 * s, ey - 2 * s, 1.4 * s, 5 * s);
    }
  });
  g.restore();
}
