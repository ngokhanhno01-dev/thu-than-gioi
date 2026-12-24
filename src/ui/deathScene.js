// Cảnh màn chết: Tử Thần trùm mũ cầm lưỡi hái đứng trước trăng úa, mắt hẹp chớp chậm, bàn tay khẳng khiu bò vào từ rìa, mắt mở dần trong tối.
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

/** Vầng trăng úa sau lưng, để cái bóng đen của Tử Thần nổi lên. */
const moon = (drowned) => sprite(320, 320, 160, 160, (g) => {
  const r = rng(41);
  blob(g, r, oval(0, 0, 138, 136, 34), drowned ? '#3f5a52' : '#77684a', { width: 3, amp: 3, shade: 0 });
  g.save(); trace(g, oval(0, 0, 134, 132, 34)); g.clip();
  hatch(g, r, -140, -140, 280, 280, { gap: 8, color: 'rgba(20,12,6,.3)' });
  hatch(g, r, -20, -140, 170, 290, { gap: 6, color: 'rgba(20,12,6,.45)', slope: -1 });
  g.restore();
  for (const [x, y, s] of [[-78, -52, 17], [-96, 26, 9], [82, -72, 11]]) line(g, [...oval(x, y, s, s * 0.8, 9), [x + s, y]], r, 1.6, 'rgba(20,12,6,.55)', 1.4);
});

/** Tử Thần: bóng áo choàng cao gầy, mũ chóp cong, trong mũ chỉ có bóng tối. Gốc (0,0) ở giữa mặt; mắt vẽ riêng để chớp được. */
const reaper = (drowned) => sprite(420, 400, 210, 180, (g) => {
  const r = rng(13);
  const robe = drowned ? '#0f2422' : '#17100f', scratch = drowned ? 'rgba(150,196,180,.34)' : 'rgba(190,170,130,.3)';
  const bone = drowned ? '#a9bfb2' : '#bdb397';
  const blade = drowned ? '#7f988f' : '#8f8d82';

  // cán gỗ cong queo và lưỡi hái thật to, vòng qua đầu
  const shaft = [[104, 206], [88, 132], [102, 62], [92, -8], [112, -76], [98, -138]];
  line(g, shaft, r, 12, INK, 2); line(g, shaft, r, 6, '#5d442b', 2);
  for (const [x, y] of [[96, 100], [99, 10], [106, -60]]) blob(g, r, oval(x, y, 6, 4.5, 8), '#5d442b', { width: 2.5, shade: 0 });
  blob(g, r, [[108, -142], [62, -168], [0, -170], [-60, -148], [-108, -104], [-132, -44], [-96, -88], [-52, -118], [2, -134], [52, -132], [94, -116]], blade, { width: 4.5, amp: 1.6, shade: 0.4, gap: 4 });
  line(g, [[-124, -58], [-96, -92], [-52, -123], [2, -139], [52, -137], [92, -122]], r, 1.8, '#d8d2bc', 0.8);
  for (const x of [-60, -18, 34]) line(g, [[x, -152], [x + 7, -143], [x + 4, -136]], r, 1.5);   // vết mẻ
  for (const y of [-130, -122, -114]) line(g, [[90, y + 4], [112, y - 4]], r, 3, '#6e2a20');
  line(g, [[96, -114], [86, -88], [90, -70], [80, -54]], r, 2, '#6e2a20', 1.5);

  // áo choàng: gầy, gù, gấu rách thành từng dải nhọn
  const cloak = [[-34, 34], [34, 34], [60, 70], [70, 122], [96, 196], [64, 164], [60, 214], [36, 172], [20, 206], [6, 168], [-14, 218], [-28, 170], [-56, 204], [-54, 158], [-100, 190], [-70, 120], [-62, 68]];
  blob(g, r, cloak, robe, { width: 5, amp: 3, shade: 0.5, gap: 4 });
  // mũ trùm chóp dài gập sang một bên
  const hood = [[-46, -66], [-18, -100], [14, -106], [2, -122], [-30, -126], [-58, -108], [-34, -134], [6, -140], [36, -118], [54, -76], [64, -20], [58, 34], [84, 58], [34, 54], [0, 66], [-36, 52], [-82, 62], [-58, 30], [-66, -24]];
  blob(g, r, hood, robe, { width: 5, amp: 2.2, shade: 0.4, gap: 4 });
  // khoảng tối trong mũ
  blob(g, r, [[-2, -74], [28, -58], [40, -20], [30, 24], [6, 46], [-24, 28], [-42, -16], [-30, -56]], '#020101', { width: 6, amp: 3, shade: 0 });
  // nét cào rối trên mũ và áo, tua mực dựng quanh viền
  for (let i = 0; i < 70; i++) {
    const x = -62 + r() * 124, y = 56 + r() * 108;
    line(g, [[x, y], [x + (x / 14) + r() * 5 - 2, y + 9 + r() * 20]], r, 0.6 + r(), scratch, 0.8);
  }
  for (const pts of [[[-54, 26], [-60, -26], [-42, -66], [-16, -92]], [[52, 28], [57, -22], [46, -72], [28, -104]]]) line(g, pts, r, 1.8, scratch, 2.4);
  for (const edge of [hood, cloak]) edge.forEach(([x, y], i) => {
    const [bx, by] = edge[(i + 1) % edge.length];
    for (let t = 0.2; t < 1; t += 0.3) {
      const px = x + (bx - x) * t, py = y + (by - y) * t, d = Math.hypot(px, py - 20) || 1, l = 3 + r() * 9;
      line(g, [[px, py], [px + (px / d) * l, py + ((py - 20) / d) * l]], r, 1.5, INK, 0.6);
    }
  });

  // tay áo rộng và những ngón xương dài quặp quanh cán
  blob(g, r, [[30, 56], [62, 58], [94, 40], [104, 56], [96, 86], [84, 120], [76, 84], [54, 96], [36, 84]], robe, { width: 4, amp: 2.6, shade: 0.35 });
  const finger = (pts) => {
    line(g, pts, r, 7, INK, 0.5); line(g, pts, r, 3.4, bone, 0.5);
    for (const [x, y] of pts.slice(1, -1)) blob(g, r, oval(x, y, 3.2, 3, 7), bone, { width: 1.3, shade: 0 });
  };
  for (let i = 0; i < 4; i++) { const y = 46 + i * 9; finger([[90, y + 6], [106, y - 2], [118, y + 7], [110, y + 17]]); }
  // tay kia vươn về phía người chơi
  blob(g, r, [[-40, 62], [-66, 74], [-100, 66], [-104, 92], [-88, 86], [-84, 112], [-66, 98], [-38, 102]], robe, { width: 4, amp: 2.8, shade: 0.3 });
  for (const f of [[[-98, 72], [-122, 62], [-142, 66], [-154, 82]], [[-98, 76], [-124, 78], [-142, 92], [-146, 110]], [[-96, 80], [-116, 94], [-126, 112], [-122, 128]], [[-94, 82], [-100, 102], [-100, 116], [-92, 126]]]) finger(f);
});

/** Hai khe mắt đỏ neon, kéo theo vệt sáng máu bay lên. open: 1 mở, 0 nhắm; t để vệt uốn lượn. */
function eyes(g, open, t) {
  if (open <= 0.04) return;
  for (const d of [-1, 1]) {
    g.save();
    g.translate(d * 14, -14);
    g.rotate(-d * 0.3);
    g.scale(d, 1);
    // vệt sáng máu: thuôn nhọn từ đuôi mắt, hai lớp đậm nhạt
    const sway = Math.sin(t * 2.2 + d) * 3;
    g.globalAlpha *= open;
    g.shadowColor = '#ff1408'; g.shadowBlur = 14;
    for (const [len, wide, color] of [[46, 4, 'rgba(190,12,8,.65)'], [30, 2, '#ff3a24']]) {
      g.fillStyle = color;
      g.beginPath();
      g.moveTo(6, -wide / 2 - 1);
      g.quadraticCurveTo(6 + len * 0.55, -7 + sway, 6 + len, -15 - sway);
      g.quadraticCurveTo(6 + len * 0.5, -1 + sway, 6, wide / 2);
      g.fill();
    }
    g.scale(1, open);
    g.shadowBlur = 24; g.fillStyle = '#ff2012';
    g.beginPath();
    g.moveTo(-9, 1); g.quadraticCurveTo(1, -5, 13, -2); g.quadraticCurveTo(2, 4.5, -9, 1);
    g.fill(); g.fill();                                        // tô chồng cho quầng đỏ đậm
    g.shadowBlur = 4; g.strokeStyle = '#ffb09a'; g.lineWidth = 1.2; g.lineCap = 'round';
    g.beginPath(); g.moveTo(-4, 0.5); g.quadraticCurveTo(2, -1.5, 9, -1.5); g.stroke();   // lõi sáng
    g.restore();
  }
}

/** Bóng mũ đổ xuống nửa trên khoảng tối, mép rách lởm chởm, che hờ đôi mắt. */
function brim(g) {
  blob(g, rng(19), [[-40, -34], [-30, -62], [0, -78], [28, -62], [39, -32], [28, -27], [21, -33], [13, -22], [5, -28], [-3, -19], [-11, -27], [-20, -21], [-28, -30]], '#080405', { width: 2, amp: 1.2, shade: 0 });
}

/** Khói mực cuộn lên quanh gấu áo, uốn chậm. */
function smoke(g, t, drowned) {
  for (let i = 0; i < 9; i++) {
    const x = -96 + i * 24, sway = Math.sin(t * 0.8 + i * 1.7);
    line(g, [[x, 222], [x + sway * 12, 196], [x - sway * 9, 172 - (i % 3) * 12], [x + sway * 6, 154 - (i % 3) * 16]], rng(60 + i), i % 2 ? 7 : 3.5, drowned ? 'rgba(6,20,19,.8)' : 'rgba(6,3,3,.8)', 1.4);
  }
}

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
      eyes, hands, moon: moon(drowned), reaper: reaper(drowned), grave: grave(name),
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
    g.translate(w / 2, h * 0.56 + Math.sin(move * 0.9) * 4);
    g.rotate(Math.sin(move * 0.5) * 0.025);
    g.scale(k * (0.7 + near * 0.08), k * (0.7 + near * 0.08));
    put(g, art.moon);
    put(g, art.reaper);
    smoke(g, move, drowned);
    const beat = t % 4.6;                                      // lâu lâu mới nhắm chậm một lần
    const open = ease((t - 2.2) / 1.6) * (!calm && beat < 0.7 ? Math.abs(beat - 0.35) / 0.35 : 1);
    brim(g);
    eyes(g, open, move);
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
