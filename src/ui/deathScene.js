// Cảnh màn chết: một gương mặt trắng ló ra sau bia gỗ, bàn tay khẳng khiu bò vào từ rìa, mắt mở dần trong tối.
// Chết đuối thì tay trắng trồi từ dưới nước; chết vì bóng tối thì tay đen và mắt đỏ. Tất cả vẽ bằng nét mực.
import { INK, rng, line, blob, oval, hatch, trace } from '../render/ink.js';

const ease = (v) => { const k = Math.max(0, Math.min(1, v)); return k * k * (3 - 2 * k); };

/** Vẽ sẵn một lần vào canvas riêng cho nhẹ máy. Gốc (0,0) đặt tại (ox, oy). */
function sprite(w, h, ox, oy, paint) {
  const c = Object.assign(document.createElement('canvas'), { width: w * 2, height: h * 2 });
  const g = c.getContext('2d');
  g.setTransform(2, 0, 0, 2, ox * 2, oy * 2);
  paint(g);
  return { c, w, h, ox, oy };
}
const put = (g, s) => g.drawImage(s.c, -s.ox, -s.oy, s.w, s.h);

/** Bàn tay dài ngoằng: gốc ở cổ tay ngoài rìa, ngón vươn sang phải. */
const hand = (skin, edge, seed) => sprite(280, 160, 10, 80, (g) => {
  const r = rng(seed);
  const bone = (pts, w) => {
    line(g, pts, r, w + 5, edge, 1.6);
    line(g, pts, r, w, skin, 1.2);
    for (const [x, y] of pts.slice(1, -1)) blob(g, r, oval(x, y, w * 0.6, w * 0.55, 8), skin, { width: 2, shade: 0.5, gap: 3 });
  };
  bone([[-8, 6], [50, -2], [104, 4]], 22);
  [[[104, 0], [150, -40], [196, -46], [238, -24]], [[106, 2], [166, -14], [218, -12], [264, 12]],
    [[106, 6], [160, 18], [208, 26], [244, 52]], [[100, 10], [134, 38], [166, 52], [190, 72]]].forEach((f) => {
    bone(f, 8);
    const [x, y] = f[f.length - 1], [px, py] = f[f.length - 2], a = Math.atan2(y - py, x - px);
    line(g, [[x, y], [x + Math.cos(a + 0.35) * 15, y + Math.sin(a + 0.35) * 15]], r, 3, edge, 0.5);   // móng cong
  });
});

/** Gương mặt trắng má hóp, hốc mắt sâu, miệng há dài. */
const face = () => sprite(220, 300, 110, 140, (g) => {
  const r = rng(13);
  const skull = [[-62, -108], [-10, -128], [52, -112], [80, -58], [66, 4], [40, 42], [34, 104], [2, 138], [-30, 110], [-40, 48], [-70, 6], [-82, -54]];
  blob(g, r, skull, '#b9b49c', { width: 5, amp: 2.4, shade: 0.5, gap: 5 });
  for (const d of [-1, 1]) {
    blob(g, r, [[d * 10, -40], [d * 30, -62], [d * 58, -46], [d * 52, -14], [d * 26, -8]], '#0a0605', { width: 4, amp: 2.2, shade: 0 });
    for (let i = 0; i < 6; i++) line(g, [[d * (20 + i * 7), 2 + i * 2], [d * (30 + i * 6), 30 + i * 3]], r, 1.4, 'rgba(20,10,6,.7)');   // má hóp
    line(g, [[d * 34, -10], [d * 38, 16], [d * 32, 44]], r, 2.2, '#3a1410', 1.2);                  // vệt chảy
  }
  blob(g, r, [[-7, -2], [0, -18], [7, -2], [0, 4]], '#1a0f0b', { width: 2, shade: 0 });
  blob(g, r, [[-22, 30], [-4, 22], [20, 32], [14, 82], [2, 112], [-14, 86]], '#0a0605', { width: 4, amp: 2.6, shade: 0 });
  for (const x of [-13, -2, 10]) line(g, [[x, 27], [x + 2, 39]], r, 3, '#8d8670', 0.6);
  line(g, [[-14, -124], [-2, -96], [-16, -80], [-6, -66]], r, 1.8, INK, 1.5);                      // vết nứt
  for (let i = 0; i < 34; i++) {                                                                  // tóc bết
    const x = -80 + r() * 160, side = x < 0 ? -1 : 1;
    if (Math.abs(x) < 34) continue;
    line(g, [[x * 0.75, -108 + r() * 20], [x + side * 8, -30 + r() * 30], [x + side * (4 + r() * 22), 40 + r() * 100]], r, 1.5 + r() * 2.5, '#0d0807', 2);
  }
});

/** Bia gỗ cắm nghiêng, khắc tên người vừa chết, cạnh đó là chiếc đèn đã tắt. */
const grave = (name) => sprite(240, 190, 120, 170, (g) => {
  const r = rng(29);
  blob(g, r, [[-106, 4], [-60, -14], [4, -20], [66, -12], [108, 6]], '#1d1610', { width: 4, amp: 3, shade: 0 });
  g.save(); g.rotate(-0.07);
  blob(g, r, [[-62, -4], [-66, -106], [-38, -140], [-4, -150], [40, -136], [62, -104], [56, -6]], '#4a3823', { width: 5, amp: 2, shade: 0.35 });
  for (let i = 0; i < 12; i++) { const x = -52 + r() * 100, y = -130 + r() * 115; line(g, [[x, y], [x + 2, y + 10 + r() * 20]], r, 1.2, 'rgba(12,6,2,.7)'); }
  g.textAlign = 'center'; g.lineJoin = 'round'; g.strokeStyle = INK; g.lineWidth = 4;
  for (const [text, y, size] of [['Nơi đây', -102, 19], [name || 'Kẻ vô danh', -72, 26], ['✝', -34, 30]]) {
    g.font = `${size}px "Patrick Hand", cursive`;
    g.strokeText(text, -2, y, 108); g.fillStyle = '#d8cba0'; g.fillText(text, -2, y, 108);
  }
  g.restore();
  g.translate(84, 2); g.rotate(0.5);
  blob(g, r, [[-14, 0], [-17, -30], [0, -40], [17, -30], [14, 0]], '#241d16', { width: 4, shade: 0.4 });
  for (const x of [-6, 6]) line(g, [[x, -34], [x, -2]], r, 2.5);
  line(g, [[-8, -40], [0, -54], [8, -40]], r, 3, '#6b5a30');
});

export function createDeathScene(canvas) {
  const g = canvas.getContext('2d');
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let art = null, key = '';

  function build(name, drowned) {
    const r = rng(drowned ? 8 : 5);
    const eyes = Array.from({ length: 11 }, (_, i) => {          // rải hai bên, chừa giữa cho gương mặt
      const x = i % 2 ? 0.04 + r() * 0.27 : 0.69 + r() * 0.27;
      return { x, y: 0.08 + r() * 0.7, s: 0.6 + r() * 0.8, at: 0.6 + i * 0.55, beat: 2.3 + r() * 3 };
    });
    const hands = [[0, 0.3, 0.25], [1, 0.24, -0.2], [0, 0.78, -0.35], [1, 0.72, 0.3], [2, 0.2, -1.35], [2, 0.82, -1.8]]
      .map(([side, at, angle], i) => ({ side, at, angle, delay: i * 0.45 }));
    return {
      eyes, hands, face: face(), grave: grave(name),
      hand: drowned ? hand('#9aa89c', INK, 3) : hand('#0b0706', '#3d2a22', 3),
    };
  }

  /** Vẽ một khung. t = số giây đã chết. */
  return function draw(t, name, drowned) {
    const w = canvas.clientWidth, h = canvas.clientHeight, dpr = Math.min(devicePixelRatio || 1, 1.5);
    if (!w || !h) return;
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    }
    if (key !== `${name}|${drowned}`) { key = `${name}|${drowned}`; art = build(name, drowned); }
    const move = calm ? 0 : t, k = h / 360;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.fillStyle = drowned ? '#081312' : '#0d0706'; g.fillRect(0, 0, w, h);
    const r = rng(17);
    hatch(g, r, 0, 0, w, h, { gap: 9, color: drowned ? 'rgba(80,120,108,.13)' : 'rgba(120,40,28,.13)', cross: true });

    // Gương mặt hiện từ từ, thỉnh thoảng giật một cái.
    const near = ease((t - 0.8) / 7), twitch = !calm && t % 4.7 > 4.55 ? Math.sin(t * 90) * 3 : 0;
    g.save();
    g.globalAlpha = ease((t - 0.8) / 3) * 0.92;
    g.translate(w / 2 + twitch, h * 0.46 + Math.sin(move * 0.9) * 4);
    g.rotate(Math.sin(move * 0.5) * 0.05 + 0.04);
    g.scale(k * (0.72 + near * 0.14), k * (0.72 + near * 0.14));
    put(g, art.face);
    if (t > 3.5) {                                             // đốm sáng trong hốc mắt
      g.fillStyle = drowned ? '#cfe8dc' : '#ff3b22';
      for (const d of [-33, 33]) { g.beginPath(); g.arc(d + Math.sin(move * 0.7) * 5, -34, 3.2 * ease(t - 3.5), 0, 7); g.fill(); }
    }
    g.restore();

    for (const e of art.eyes) {
      const open = ease((t - e.at) / 0.5) * (!calm && (t + e.at) % e.beat < 0.14 ? 0.1 : 1);
      if (open <= 0.05) continue;
      const x = w * e.x, y = h * e.y, s = e.s * k;
      for (const d of [-1, 1]) {
        const eye = [[x + d * 3 * s, y + s], [x + d * 11 * s, y - 5 * s * open], [x + d * 19 * s, y - 4 * s * open], [x + d * 11 * s, y + 3 * s * open]];
        trace(g, eye); g.fillStyle = drowned ? '#9fb9a8' : '#d92c1b'; g.fill();
        g.strokeStyle = INK; g.lineWidth = 1.5; g.stroke();
        g.fillStyle = INK; g.fillRect(x + d * 11 * s - s, y - 3 * s * open, 2 * s, 5 * s * open);
      }
    }

    if (drowned) {                                             // gợn nước và bọt khí
      const wr = rng(3);
      for (let i = 0; i < 14; i++) {
        const y = h * (i / 14) + Math.sin(move + i) * 5, x = ((wr() + move * 0.02) % 1.2 - 0.1) * w;
        line(g, [[x, y], [x + 30, y - 4], [x + 62, y + 1]], rng(i), 1.6, 'rgba(160,200,185,.3)');
      }
      g.strokeStyle = 'rgba(190,220,208,.5)'; g.lineWidth = 1.5;
      for (let i = 0; i < 18; i++) {
        const x = wr() * w, y = h - ((move * (18 + wr() * 30) + wr() * h) % h);
        g.beginPath(); g.arc(x + Math.sin(move * 2 + i) * 4, y, 2 + wr() * 4, 0, 7); g.stroke();
      }
    }

    for (const p of art.hands) {                               // tay bò vào, ngón co giật nhẹ
      const reach = ease((t - p.delay) / 5), wave = Math.sin(move * 1.4 + p.delay * 4);
      g.save();
      if (p.side === 2) g.translate(w * p.at, h + 30 * k); else g.translate(p.side ? w : 0, h * p.at);
      if (p.side === 1) g.scale(-1, 1);
      g.rotate(p.angle + wave * 0.05);
      g.translate((-230 + reach * 200 + wave * 6) * k, 0);
      g.scale(k * 0.8, k * (0.8 + wave * 0.04));
      put(g, art.hand);
      g.restore();
    }

    // bia vẽ sau cùng để tay không che tên
    g.save();
    g.translate(w * 0.24, h * 0.93);
    g.scale(k * 0.85, k * 0.85);
    put(g, art.grave);
    g.restore();
  };
}
