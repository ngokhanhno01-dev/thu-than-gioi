// Thuyền gỗ, mái chèo và ông lái đò, cùng kiểu nét mực với phần còn lại.
import { INK, rng, blob, line, oval } from './ink.js';
import { drawCharacter, flashRed, SCALE } from './sprites.js';
import { paintReachingArm, paintWanderer } from './wanderer.js';

const HULL = [[98, 0], [68, -34], [18, -48], [-52, -42], [-82, -24], [-82, 24], [-52, 42], [18, 48], [68, 34]];
const WOOD = '#8d6238', WOOD_DK = '#5a3b22', WOOD_LT = '#b98a52', INSIDE = '#3b2616';

/** Bè tre: các ống tre ghép sát, có đốt, buộc dây thừng. */
function drawRaft(g, r, at) {
  const poles = [-40, -27, -13, 0, 13, 27, 40].map((o, i) => ({ o, end: 84 - (i % 3) * 7 }));
  poles.sort((a, b) => at(0, a.o)[1] - at(0, b.o)[1]).forEach(({ o, end }) => {
    const pole = [at(-end, o, 8), at(0, o, 9), at(end, o, 8)];
    line(g, pole, r, 17);
    line(g, pole, r, 11, '#a39552');
    line(g, pole.map(([x, y]) => [x, y - 3]), r, 2.4, '#d3c57e');
    for (const l of [-52, -14, 30, 62]) line(g, [at(l, o - 7, 9), at(l, o + 7, 9)], r, 2.6);   // đốt tre
  });
  for (const l of [-60, 56]) {                                             // thanh ngang + dây buộc
    line(g, [at(l, -50, 16), at(l, 50, 16)], r, 12);
    line(g, [at(l, -50, 16), at(l, 50, 16)], r, 7, '#7d6a38');
    for (const { o } of poles) line(g, [at(l - 6, o - 3, 13), at(l + 6, o + 3, 19)], r, 3, '#c9a86a');
  }
}

export function drawBoat(g, p, time) {
  const b = p.boat, r = rng(41), c = Math.cos(b.angle), s = Math.sin(b.angle);
  const y0 = b.y;
  const at = (l, o, lift = 0) => [b.x + l * c - o * s, y0 + (l * s + o * c) * 0.65 - lift];
  const ring = (k, lift) => HULL.map(([l, o]) => at(l * k, o * k, lift));

  g.strokeStyle = 'rgba(170,204,192,.35)'; g.lineWidth = 3;                 // gợn nước quanh thân
  g.beginPath(); g.ellipse(b.x, y0 + 4, 76 + 34 * Math.abs(c), 46 + 24 * Math.abs(s), 0, 0, 7); g.stroke();

  const raft = b.type === 'raft';
  if (raft) drawRaft(g, r, at);
  else {
  const low = ring(0.82, 0), top = ring(1, 28);
  blob(g, r, low, WOOD_DK, { width: 4, shade: 0.4 });
  // vách ván: vẽ từ xa đến gần
  HULL.map((_, i) => [i, (i + 1) % HULL.length]).sort(([a, d], [e, f]) => top[a][1] + top[d][1] - top[e][1] - top[f][1])
    .forEach(([i, j]) => {
      blob(g, r, [low[i], low[j], top[j], top[i]], WOOD, { width: 3, amp: 0.6, shade: 0.2 });
      for (const k of [0.36, 0.68]) {
        const mix = (n) => [low[n][0] + (top[n][0] - low[n][0]) * k, low[n][1] + (top[n][1] - low[n][1]) * k];
        line(g, [mix(i), mix(j)], r, 2, INK);
      }
    });
  blob(g, r, top, WOOD_LT, { width: 4.5, shade: 0.15 });                    // mép thuyền
  blob(g, r, ring(0.82, 28), INSIDE, { width: 3, shade: 0.3 });             // lòng thuyền
  for (const o of [-22, 0, 22]) line(g, [at(-62, o, 14), at(62, o * 0.7, 14)], r, 2.4, '#6d4a2b');
  for (const l of [-52, -6]) {                                             // ván ngồi
    blob(g, r, [at(l - 9, -37, 24), at(l + 9, -38, 24), at(l + 9, 38, 24), at(l - 9, 37, 24)], WOOD, { width: 3, shade: 0.25 });
  }
  line(g, [at(94, 0, 22), at(104, 0, 48)], r, 10);                          // sống mũi
  line(g, [at(94, 0, 22), at(104, 0, 48)], r, 5, WOOD_LT);
  }

  const phase = b.rowing ? b.row : 0, sweep = b.rowing ? Math.sin(phase) * 30 : 4;
  const oars = [-1, 1].map((side) => {
    const hand = at(-6 - sweep * 0.45, side * 17, 46);
    const lock = at(-6, side * 46, 36);
    const tip = at(-6 + sweep, side * 118, b.rowing ? Math.max(0, -Math.cos(phase)) * 22 : 2);
    return { side, hand, lock, tip, y: at(0, side * 46)[1] };
  }).sort((a, d) => a.y - d.y);
  const oar = ({ hand, lock, tip }) => {
    const dx = tip[0] - lock[0], dy = tip[1] - lock[1], d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d;
    const pt = (back, w) => [tip[0] - ux * back - uy * w, tip[1] - uy * back + ux * w];
    for (const [width, color] of [[10, INK], [5.5, WOOD_LT]]) line(g, [hand, lock, pt(26, 0)], r, width, color);
    blob(g, r, [pt(32, -4), pt(22, -11), pt(-6, -10), pt(-10, 0), pt(-6, 10), pt(22, 11), pt(32, 4)], WOOD, { width: 3.5, shade: 0.3 });
    line(g, [pt(28, 0), pt(-6, 0)], r, 2);                                  // thớ gỗ
    blob(g, r, oval(lock[0], lock[1], 6, 6, 8), '#4a4540', { width: 2.6, shade: 0 });   // cọc chèo sắt
  };
  // tay: từ vai tới chuôi chèo, nắm tay ôm quanh cán
  const origin = raft ? y0 - 8 : y0 + 2,           // bè phẳng: đứng chèo, thấy cả chân
     side = p.facing === 'left' || p.facing === 'right';
  const arm = ({ side: k, hand }) => {
    const sh = [side ? k * 2 : (-s * k >= 0 ? 8 : -8), -40];
    const to = [(hand[0] - b.x) / SCALE, (hand[1] - origin) / SCALE];
    g.save(); g.translate(b.x, origin); g.scale(SCALE, SCALE);
    paintReachingArm(g, r, sh, to, to[0] >= sh[0] ? 1 : -1, p.hero === 'nu');
    g.restore();
  };

  if (!b.aboard || !b.helm) return oars.forEach(oar);
  const rower = () => {
    g.save();
    if (!raft) { g.beginPath(); g.rect(b.x - 130, y0 - 260, 260, 242); g.clip(); }
    const sitting = { ...p, x: b.x, y: origin, moving: false, rowing: true };
    flashRed(g, sitting, (t) => drawCharacter(t, sitting, 'player', time));
    g.restore();
  };
  oar(oars[0]);
  if (p.facing === 'up') { arm(oars[0]); arm(oars[1]); rower(); oar(oars[1]); }
  else { rower(); arm(oars[0]); oar(oars[1]); arm(oars[1]); }
}

/** Bơi sải: thân chìm mờ dưới nước, hai tay thay nhau vung lên khỏi mặt nước, chân đạp tung bọt.
    Đứng yên thì đạp nước: người thẳng, tay khoả ngang, đầu nhấp nhô. */
export function drawSwimmer(g, p, time) {
  const r = rng(63), a = p.swimAngle ?? Math.PI / 2, c = Math.cos(a), s = Math.sin(a);
  const go = p.moving, beat = time * (go ? 6.5 : 3);
  const y0 = p.y + Math.sin(go ? beat * 2 : beat) * (go ? 1.5 : 3);
  const at = (l, o) => [p.x + l * c - o * s, y0 + (l * s + o * c) * 0.65];
  const female = p.hero === 'nu', cloth = female ? '#7a5560' : '#8b7a5b';
  const facing = Math.abs(c) > Math.abs(s) ? 'side' : s > 0 ? 'down' : 'up';
  const arm = (from, to) => {
    const local = ([x, y]) => [(x - p.x) / SCALE, (y - y0) / SCALE];
    g.save(); g.translate(p.x, y0); g.scale(SCALE, SCALE);
    paintReachingArm(g, r, local(from), local(to), to[0] >= from[0] ? 1 : -1, female);
    g.restore();
  };
  const foam = (x, y, size, alpha) => {
    g.fillStyle = `rgba(214,232,220,${alpha})`;
    g.beginPath(); g.arc(x, y, size, 0, 7); g.fill();
  };
  // mỗi tay: k < 0.5 vung trên không từ sau ra trước, còn lại quạt dưới nước từ trước ra sau
  const strokes = [-1, 1].map((side) => {
    const k = (beat / (Math.PI * 2) + (side > 0 ? 0.5 : 0)) % 1, over = k < 0.5, t = (k % 0.5) * 2;
    const reach = over ? -30 + t * 88 : 58 - t * 88, lift = over ? Math.sin(t * Math.PI) * 38 : 0;
    const [hx, hy] = at(reach, side * (32 + (over ? Math.sin(t * Math.PI) * 24 : 0)));
    return { side, over, t, sh: at(10, side * 14), hand: [hx, hy - lift] };
  });

  g.strokeStyle = 'rgba(170,204,192,.55)'; g.lineWidth = 2.5;   // gợn nước lan ra
  for (const k of [0, 0.5]) {
    const t = (time * 0.8 + k) % 1;
    g.globalAlpha = 1 - t;
    g.beginPath(); g.ellipse(p.x, y0, 30 + t * 50, 16 + t * 26, 0, 0, 7); g.stroke();
  }

  g.globalAlpha = 0.38;                                        // phần chìm dưới nước
  if (go) {
    for (const k of [-1, 1]) {
      const kick = Math.sin(beat * 2 + (k > 0 ? Math.PI : 0)) * 8;
      line(g, [at(-34, k * 9), at(-58, k * 11 + kick * 0.5), at(-84, k * 10 + kick)], r, 8);
    }
    blob(g, r, [at(18, -15), at(-12, -14), at(-38, -10), at(-38, 10), at(-12, 14), at(18, 15)], cloth, { width: 3, shade: 0.3 });
    for (const q of strokes) if (!q.over) arm(q.sh, q.hand);
  } else {
    for (const k of [-1, 1]) {
      const kick = Math.sin(beat + k * 1.6) * 9;
      line(g, [[p.x + k * 8, y0 + 24], [p.x + k * (18 + kick), y0 + 38], [p.x + k * 10 + kick, y0 + 56]], r, 7);
    }
    blob(g, r, [[p.x - 17, y0 - 2], [p.x + 17, y0 - 2], [p.x + 12, y0 + 30], [p.x - 12, y0 + 30]], cloth, { width: 3, shade: 0.3 });
    for (const k of [-1, 1]) arm([p.x + k * 14, y0 + 2], [p.x + k * (42 + Math.sin(beat) * 12), y0 + 10 + Math.cos(beat) * 5]);
  }
  g.globalAlpha = 1;

  if (go) {                                                    // bọt chân đạp và vệt sau lưng
    for (let i = 0; i < 16; i++) {
      const t = (time * 1.8 + i / 16) % 1, [x, y] = at(-78 - t * 52, Math.sin(i * 2.4) * (8 + t * 22));
      foam(x, y - Math.sin(t * Math.PI) * (i % 3) * 7, 1.5 + (1 - t) * 3.5, (1 - t) * 0.8);
    }
    for (const q of strokes) if (q.over && facing !== 'down') arm(q.sh, q.hand);
  }

  const [nx, ny] = go ? at(24, 0) : [p.x, y0];
  g.save();
  g.beginPath(); g.rect(nx - 90, ny - 190, 180, 192); g.clip();   // cằm ngập tới mặt nước
  g.translate(nx, ny + 3); g.scale((c < 0 && facing === 'side' ? -1 : 1) * 0.95, 0.95);
  g.rotate(go ? Math.sin(beat) * 0.09 + (facing === 'side' ? 0.16 : 0) : Math.sin(beat * 0.5) * 0.04);
  g.translate(0, 46);                                          // cổ nhân vật ở y = -46
  paintWanderer(g, facing, { female, headOnly: true, look: p.look });
  g.restore();

  line(g, [[nx - 27, ny], [nx - 9, ny + 6], [nx + 10, ny + 4], [nx + 28, ny - 1]], rng(8), 3, 'rgba(214,232,220,.85)');   // bọt quanh cổ
  if (go) {
    for (const q of strokes) {
      if (!q.over) continue;
      if (facing === 'down') arm(q.sh, q.hand);
      if (q.t < 0.2 || q.t > 0.8) {                            // tay rời nước / cắm xuống: toé nước
        const [x, y] = at(q.t < 0.5 ? -30 : 58, q.side * 32);
        for (let i = 0; i < 7; i++) foam(x + Math.cos(i * 2.4) * (5 + i * 2), y - Math.abs(Math.sin(i * 1.7)) * 18, 1.5 + (i % 3), 0.85);
      }
    }
  }
}

export function drawFerryman(g, n, time) {
  const r = rng(52);
  drawCharacter(g, { x: n.x, y: n.y, facing: 'down', moving: false, walk: 0, hero: 'nam', id: 'f1' }, 'player', time);
  const { x, y } = n;
  blob(g, r, [[x - 44, y - 108], [x - 4, y - 158], [x + 4, y - 158], [x + 44, y - 108], [x, y - 98]], '#c8ab6c', { width: 4, shade: 0.35 });
  for (const dx of [-24, 0, 24]) line(g, [[x, y - 154], [x + dx, y - 104]], r, 1.4);
}

/** Người thu mua cá: mũ da sụp, tạp dề vá, sọt cá cạnh chân. */
export function drawBuyer(g, n, time) {
  const r = rng(67), { x, y } = n;
  drawCharacter(g, { x, y, facing: 'down', moving: false, walk: 0, hero: 'nam', id: 'm1', look: { hair: 11, face: 17, color: 2 } }, 'player', time);
  blob(g, r, [[x - 42, y - 116], [x - 22, y - 124], [x - 18, y - 148], [x + 6, y - 154], [x + 24, y - 142], [x + 26, y - 124], [x + 46, y - 112], [x + 18, y - 116], [x, y - 112], [x - 20, y - 117]], '#4c321f', { width: 4, amp: 2, shade: 0.4 });
  blob(g, r, [[x - 16, y - 44], [x + 15, y - 45], [x + 21, y - 8], [x + 6, y - 13], [x - 5, y - 6], [x - 21, y - 11]], '#6d6450', { width: 3.5, amp: 1.6, shade: 0.4 });
  blob(g, r, [[x - 66, y - 26], [x - 28, y - 26], [x - 33, y + 8], [x - 61, y + 8]], '#8d6a43', { width: 4, amp: 1.4, shade: 0.45 });
  for (const dy of [-15, -3]) line(g, [[x - 62, y + dy], [x - 32, y + dy]], r, 2.4);
  for (const dx of [-56, -42]) blob(g, r, [[x + dx, y - 25], [x + dx - 8, y - 46], [x + dx + 2, y - 40], [x + dx + 10, y - 48], [x + dx + 8, y - 25]], '#6d6a5c', { width: 3, amp: 1, shade: 0.35 });
}

/** Người bán cần: nón rơm sờn, tựa một bó cần. */
export function drawRodman(g, n, time) {
  const r = rng(83), { x, y } = n;
  drawCharacter(g, { x, y, facing: 'down', moving: false, walk: 0, hero: 'nam', id: 'r1', look: { hair: 2, face: 5, color: 1 } }, 'player', time);
  blob(g, r, [[x - 50, y - 108], [x - 24, y - 122], [x, y - 156], [x + 25, y - 121], [x + 52, y - 106], [x + 20, y - 113], [x, y - 109], [x - 22, y - 113]], '#8a7a4a', { width: 4, amp: 2.2, shade: 0.45 });
  for (const [dx, top] of [[34, -118], [44, -134], [56, -106]]) {
    line(g, [[x + 42, y + 6], [x + dx, y + top]], r, 6, INK, 0.8);
    line(g, [[x + 42, y + 6], [x + dx, y + top]], r, 2.8, '#8a6a42', 0.6);
  }
  blob(g, r, [[x + 30, y - 22], [x + 56, y - 24], [x + 54, y - 10], [x + 32, y - 9]], '#6d6450', { width: 3, amp: 1, shade: 0.4 });
}

/** Người bán mồi: trùm khăn rách, cạnh chân là xô gỗ đầy giun. */
export function drawBaitman(g, n, time) {
  const r = rng(58), { x, y } = n;
  drawCharacter(g, { x, y, facing: 'down', moving: false, walk: 0, hero: 'nu', id: 'b1', look: { hair: 5, face: 9, color: 4 } }, 'player', time);
  blob(g, r, [[x - 38, y - 103], [x - 26, y - 134], [x, y - 145], [x + 27, y - 133], [x + 39, y - 102], [x + 24, y - 112], [x, y - 117], [x - 25, y - 111]], '#59643a', { width: 4, amp: 2, shade: 0.4 });
  blob(g, r, [[x + 24, y - 24], [x + 58, y - 24], [x + 53, y + 8], [x + 29, y + 8]], '#6a4d2c', { width: 4, amp: 1.2, shade: 0.45 });
  line(g, [[x + 26, y - 8], [x + 55, y - 8]], r, 3);
  blob(g, r, oval(x + 41, y - 24, 17, 6, 12), '#3a2a1b', { width: 3, amp: 0.8, shade: 0 });
  for (const pts of [[[x + 32, y - 24], [x + 36, y - 33], [x + 42, y - 27]], [[x + 42, y - 23], [x + 49, y - 31], [x + 52, y - 25]]]) {
    line(g, pts, r, 6, INK, 0.8);
    line(g, pts, r, 3, '#a0665a', 0.6);
  }
}
