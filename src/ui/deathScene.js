// Cảnh màn chết: Tử Thần cầm lưỡi hái đứng giữa, mắt chớp chớp, bàn tay khẳng khiu bò vào từ rìa, mắt mở dần trong tối.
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

/** Tử Thần trùm mũ, mặt đầu lâu, tay xương nắm lưỡi hái. Gốc (0,0) ở giữa mặt; mắt vẽ riêng để chớp được. */
const reaper = (drowned) => sprite(360, 340, 180, 140, (g) => {
  const r = rng(13);
  const robe = drowned ? '#173330' : '#2a1c21', fold = drowned ? 'rgba(150,200,185,.45)' : 'rgba(170,90,80,.45)';
  const bone = '#c9c3a6';
  // áo choàng rách và mũ trùm
  blob(g, r, [[-52, 40], [52, 40], [92, 96], [120, 200], [86, 176], [62, 204], [34, 172], [4, 208], [-26, 174], [-58, 202], [-84, 172], [-120, 198], [-92, 92]], robe, { width: 5, amp: 3, shade: 0.5, gap: 5 });
  const hood = [[-6, -112], [34, -96], [62, -52], [66, 8], [52, 52], [0, 72], [-52, 52], [-68, 6], [-58, -54], [-32, -94]];
  blob(g, r, hood, robe, { width: 5, amp: 2.4, shade: 0.45, gap: 5 });
  line(g, [[-60, 2], [-52, -52], [-28, -88], [-5, -103], [30, -90], [54, -52], [58, 6]], r, 2.5, fold, 2);
  for (const d of [-1, 1]) line(g, [[d * 30, 70], [d * 46, 120], [d * 40, 170]], r, 2.5, fold, 2.5);
  blob(g, r, [[0, -74], [34, -56], [44, -12], [36, 36], [0, 56], [-36, 36], [-44, -12], [-34, -56]], '#060303', { width: 4, shade: 0 });
  // đầu lâu
  blob(g, r, [[0, -52], [24, -42], [32, -14], [24, 8], [14, 14], [12, 38], [0, 43], [-12, 38], [-14, 14], [-24, 8], [-32, -14], [-24, -42]], bone, { width: 3.5, shade: 0.45, gap: 4 });
  for (const d of [-1, 1]) blob(g, r, oval(d * 14, -16, 11, 10, 10), '#070303', { width: 3, shade: 0 });
  blob(g, r, [[-5, 8], [0, -3], [5, 8], [0, 6]], '#140a08', { width: 1.5, shade: 0 });
  line(g, [[-12, 23], [0, 26], [12, 23]], r, 2);
  for (const x of [-8, -3, 3, 8]) line(g, [[x, 17], [x, 32]], r, 1.6);
  line(g, [[6, -50], [2, -36], [10, -28]], r, 1.4);
  // lưỡi hái
  const shaft = [[112, 196], [98, 100], [101, 30], [90, -40], [94, -108]];
  line(g, shaft, r, 13, INK, 1.2); line(g, shaft, r, 7, '#6a4c2c', 1.2);
  blob(g, r, [[102, -112], [64, -130], [10, -134], [-44, -120], [-84, -90], [-108, -48], [-72, -82], [-34, -100], [12, -108], [56, -102], [92, -88]], drowned ? '#8fa8a0' : '#a9aaa4', { width: 4, amp: 1.2, shade: 0.35 });
  line(g, [[-104, -52], [-72, -84], [-34, -102], [12, -110], [58, -104], [90, -90]], r, 2, '#eeeade', 0.6);   // mép sắc
  for (const y of [-104, -96]) line(g, [[86, y], [104, y - 4]], r, 3, '#8e3a2f');
  // tay áo và bàn tay xương nắm cán
  blob(g, r, [[34, 56], [66, 60], [100, 56], [108, 92], [92, 122], [76, 100], [60, 112], [42, 88]], robe, { width: 4, amp: 2.5, shade: 0.4 });
  blob(g, r, [[72, 52], [94, 46], [100, 66], [96, 88], [78, 84]], bone, { width: 3, shade: 0.35, gap: 3 });   // lòng bàn tay
  for (let i = 0; i < 4; i++) {                                 // bốn ngón quặp qua cán
    const y = 52 + i * 10, f = [[88, y + 2], [103, y - 3], [113, y + 4], [108, y + 10]];
    line(g, f, r, 8, INK, 0.5);
    line(g, f, r, 4.5, bone, 0.5);
    blob(g, r, oval(103, y - 3, 3.6, 3.4, 7), bone, { width: 1.4, shade: 0 });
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
    const eyes = Array.from({ length: 11 }, (_, i) => {          // rải hai bên, chừa giữa cho Tử Thần
      const x = i % 2 ? 0.04 + r() * 0.27 : 0.69 + r() * 0.27;
      return { x, y: 0.08 + r() * 0.7, s: 0.6 + r() * 0.8, at: 0.6 + i * 0.55, beat: 2.3 + r() * 3 };
    });
    const hands = [[0, 0.3, 0.25], [1, 0.24, -0.2], [0, 0.78, -0.35], [1, 0.72, 0.3], [2, 0.2, -1.35], [2, 0.82, -1.8]]
      .map(([side, at, angle], i) => ({ side, at, angle, delay: i * 0.45 }));
    return {
      eyes, hands, reaper: reaper(drowned), grave: grave(name),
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

    // Tử Thần hiện từ từ, lơ lửng và tiến lại gần.
    const near = ease((t - 0.8) / 7);
    g.save();
    g.globalAlpha = ease((t - 0.8) / 3);
    g.translate(w / 2, h * 0.52 + Math.sin(move * 0.9) * 4);
    g.rotate(Math.sin(move * 0.5) * 0.025);
    g.scale(k * (0.74 + near * 0.1), k * (0.74 + near * 0.1));
    put(g, art.reaper);
    if (t > 1.8) {                                             // mắt chớp chớp: cứ 2,4 giây chớp đôi
      const c = t % 2.4, shut = !calm && (c < 0.13 || (c > 0.27 && c < 0.4));
      for (const x of [-14, 14]) {
        if (shut) { line(g, [[x - 9, -16], [x, -14], [x + 9, -16]], rng(4), 2.5, '#6d6654', 0.3); continue; }
        g.fillStyle = drowned ? 'rgba(207,232,220,.28)' : 'rgba(255,59,34,.3)';
        g.beginPath(); g.arc(x, -16, 9, 0, 7); g.fill();
        g.fillStyle = drowned ? '#dff5ea' : '#ff3b22';
        g.beginPath(); g.arc(x, -16, 4.5, 0, 7); g.fill();
      }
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
