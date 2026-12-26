// Dây câu và phao, vẽ bằng nét mực.
import { INK, rng, line, blob, oval } from './ink.js';
import { rodTip } from './sprites.js';
import { paintFish } from './fish.js';
import { drawGain, drawCount } from './labels.js';
import { BITE, sizeTier } from '../world/fishing.js';

const SWING = 0.42, FLY = 0.45, SPLASH = 0.7;       // giây: vung cần xong mới buông phao, phao bay, nước tóe

/** Nước tóe khi lưỡi câu chạm mặt: vòng nước dựng lên và giọt văng viền mực. */
function splash(g, f, t) {
  const r = rng(47), k = t / SPLASH;
  g.save();
  g.globalAlpha = Math.min(1, (1 - k) * 2);
  for (let i = -3; i <= 3; i++) {                    // tia nước dựng quanh chỗ rơi
    const h = (38 - Math.abs(i) * 6) * Math.sin(Math.min(1, k * 1.8) * Math.PI), x = f.x + i * (7 + k * 9);
    if (h < 4) continue;
    const pts = [[x, f.y + 3], [x + i * 2, f.y - h * 0.6], [x + i * 5, f.y - h]];
    line(g, pts, r, 7, INK, 0.8);
    line(g, pts, r, 3.2, '#d6e8dc', 0.6);
  }
  for (let i = 0; i < 9; i++) {
    const a = (i - 4) / 4, x = f.x + a * (22 + k * 34), y = f.y - Math.sin(k * Math.PI) * (58 - Math.abs(a) * 24 + (i % 3) * 8);
    blob(g, r, oval(x, y, 3.6, 5, 7), '#9fc4c4', { width: 2.4, amp: 0.5, shade: 0 });
  }
  g.restore();
}

/** Bóng cá đen dưới nước, đầu quay theo hướng a. */
function shadow(g, x, y, a, size, wag, alpha) {
  const r = rng(63), s = Math.sin(wag) * 7;
  g.save();
  g.globalAlpha = alpha;
  g.translate(x, y);
  g.scale(1, 0.6);                                   // nhìn xiên xuống mặt nước
  g.rotate(a);
  g.scale(size, size);
  line(g, [[34, 0], [20, -15], [-2, -18], [-30, -9]], r, 2, '#7fa6a0', 1.4);
  line(g, [[34, 0], [20, 15], [-2, 18], [-30, 9]], r, 2, '#7fa6a0', 1.4);
  blob(g, r, [[30, 0], [20, -10], [2, -13], [-18, -6], [-30, s * 0.4 - 2], [-46, s - 13], [-40, s], [-46, s + 13], [-30, s * 0.4 + 2], [-18, 6], [2, 13], [20, 10]], '#0d1512', { width: 2.6, amp: 1.1, shade: 0.5, gap: 4 });
  for (const d of [-1, 1]) blob(g, r, [[6, d * 11], [-8, d * 23], [-6, d * 11]], '#0d1512', { width: 2, amp: 1, shade: 0 });
  for (const d of [-1, 1]) blob(g, r, oval(20, d * 4.5, 2.4, 2.4, 7), '#b9a77c', { width: 1.2, amp: 0.3, shade: 0 });   // hai mắt đục
  g.restore();
}

/** Cỡ bóng theo chiều dài cá thật. */
const bulk = (f) => [1.2, 2.2, 3.8][sizeTier(f.kg)];

/** Vòng gợn mực: nét đứt, run. */
function ring(g, r, x, y, rx, alpha) {
  g.save();
  g.globalAlpha = Math.max(0, alpha);
  const pts = oval(x, y, rx, rx * 0.36, 16);
  line(g, pts.concat([pts[0]]), r, 2.4, '#d6e8dc', 1.4);
  g.restore();
}

/** Dấu than mực đỏ trên phao khi cá đớp. */
function alarm(g, x, y, t) {
  const r = rng(17), k = 1.7 + Math.max(0, 0.18 - t) * 4, j = Math.sin(t * 45) * 2.5;
  g.save();
  g.translate(x + j, y);
  g.scale(k, k);
  blob(g, r, [[-13, -62], [14, -66], [6, -20], [-4, -19]], '#a8352a', { width: 4.5, amp: 1.4, shade: 0.45 });
  blob(g, r, oval(1, -3, 9, 9, 11), '#a8352a', { width: 4.5, amp: 1, shade: 0.45 });
  for (const d of [-1, 1]) for (const h of [-52, -34]) line(g, [[d * 24, h], [d * 36, h - 6]], r, 4, INK, 1);
  g.restore();
}

/** Chỗ đặt dấu than: trên phao, nhưng đè lên người câu thì dạt sang bên. */
export function alarmSpot(c, f) {
  const y = f.y - 80, covers = Math.abs(f.x - c.x) < 105 && y + 10 > c.y - 150 && y - 112 < c.y;
  return { x: covers ? c.x + (f.x < c.x ? -115 : 115) : f.x, y };
}

export function drawFishing(g, c) {
  let f = c.fishing;
  if (f?.phase === 'fight') {                                 // thanh lực càng vơi, cá càng lôi phao ra xa
    const far = 0.8 + (1 - f.line) * 0.9;
    f = { ...f, x: c.x + (f.x - c.x) * far, y: c.y + (f.y - c.y) * far };
  }
  if (!f) return;
  const tip = rodTip(c), k = Math.max(0, Math.min(1, (f.t - SWING) / FLY)), down = f.t - SWING - FLY;
  const from = k ? tip : { x: tip.x, y: tip.y + 30 };          // chưa buông: phao còn lủng lẳng ở ngọn cần
  const { phase, pt } = f, under = phase === 'bite' || phase === 'fight';
  if (phase === 'landed') { landed(g, c, f); return; }
  // rỉa mồi: mỗi nhịp phao giật xuống một cái rồi nổi lại; cắn thật: chìm hẳn và bị lôi qua lại
  const dip = phase === 'nibble' ? Math.max(0, Math.sin(((pt % BITE.nibble) / 0.35) * Math.PI)) * ((pt % BITE.nibble) < 0.35 ? [6, 10, 18][sizeTier(f.kg)] : 0) : 0;
  const drag = under ? Math.sin(f.t * (f.mood === 'thrash' ? 17 : 8)) * (f.mood === 'thrash' ? 52 : phase === 'fight' ? 20 : 7) : 0;
  const x = from.x + (f.x - from.x) * k + drag;
  const y = from.y + (f.y - from.y) * k - Math.sin(k * Math.PI) * 90 + (k === 1 ? Math.sin(down * 3) * 2.5 + dip : 0);
  const taut = under || dip > 0, sag = taut ? 0 : k === 1 ? 18 : k ? -14 : 0;
  const shake = under ? Math.sin(f.t * 52) * 3 : 0;
  // bóng cá đến từ phía xa người câu, to nhỏ theo cỡ: lượn lại gần → (khổng lồ: vờn, bỏ đi, quay lại) → rỉa → giằng co / chạy mất
  const size = bulk(f), dir = f.x >= c.x ? 1 : -1, home = dir > 0 ? Math.PI : 0;
  if (phase === 'wait' && down > 0 && f.wait - pt < 2.6) {
    const near = 1 - Math.max(0, f.wait - pt) / 2.6, a = f.t * 1.5, d = 170 - near * 75;
    shadow(g, f.x + Math.cos(a) * d, f.y + 14 + Math.sin(a) * d * 0.45, a + Math.PI / 2, size, f.t * 8, 0.3 + near * 0.45);
  } else if (phase === 'circle') {
    // một vòng rưỡi chậm rãi, giữa chừng dạt ra xa như chê mồi rồi mới lượn vào
    const u = pt / BITE.circle, d = 95 + Math.sin(u * Math.PI) ** 2 * 190 - u * 25, a = f.t * 1.5 + u * Math.PI;
    shadow(g, f.x + Math.cos(a) * d * 1.3, f.y + 30 + Math.sin(a) * d * 0.5, a + Math.PI / 2, size, f.t * 4, 0.75);
  } else if (phase === 'nibble') {
    const lunge = Math.sin((Math.min(0.5, pt % BITE.nibble) / 0.5) * Math.PI);
    shadow(g, f.x + dir * (40 * size - lunge * 34), f.y + 16, home, size, f.t * (size > 3 ? 4 : 9), 0.82);
  } else if (phase === 'bite') shadow(g, x + dir * 6 * size, f.y + 12, home + Math.sin(f.t * 14) * 0.35, size, f.t * 24, 0.92);
  else if (phase === 'gone' && f.kg) shadow(g, f.x + dir * pt * 260, f.y + 16 + pt * 40, home + Math.PI + dir * 0.15, size, f.t * 26, Math.max(0, 0.7 * (1 - pt / BITE.gone)));
  g.save();
  g.lineCap = 'round';
  for (const [color, width] of [[INK, 3.5], ['#d8cfae', 1.3]]) {
    g.strokeStyle = color; g.lineWidth = width;
    g.beginPath(); g.moveTo(tip.x, tip.y); g.quadraticCurveTo((tip.x + x) / 2 + shake, (tip.y + y) / 2 + sag + shake, x, under ? y + 4 : y - 9); g.stroke();
  }
  const r = rng(91);
  if (k === 1) {                                     // vòng gợn lan ra
    for (let i = 0; i < 2; i++) {
      const t = (down * 0.6 + i / 2) % 1;
      g.globalAlpha = (1 - t) * 0.8;
      line(g, oval(f.x, f.y + 4, 14 + t * 34, 5 + t * 12, 14).concat([[f.x + 14 + t * 34, f.y + 4]]), r, 2.4, '#d6e8dc', 1);
    }
    g.globalAlpha = 1;
  }
  if (!under) {
    blob(g, r, [[x - 8, y], [x - 6, y - 8], [x, y - 11], [x + 6, y - 8], [x + 8, y]], '#8e3a2f', { width: 2.6, amp: 0.7, shade: 0.4 });
    blob(g, r, [[x - 8, y], [x + 8, y], [x + 4, y + 6], [x - 4, y + 6]], '#e6e0cf', { width: 2.4, amp: 0.6, shade: 0.3 });
    line(g, [[x, y - 11], [x + 1, y - 18]], r, 2.4, INK, 0.5);
  }
  if (dip > 0) ring(g, r, f.x, y + 4, (20 + (pt % BITE.nibble) * 80) * (0.7 + sizeTier(f.kg) * 0.45), 1 - (pt % BITE.nibble) / 0.4);
  if (under) {
    for (let i = 0; i < 2; i++) { const t = (pt * 1.8 + i / 2) % 1; ring(g, r, x, f.y + 6, 16 + t * 55, 1 - t); }
    splash(g, { x, y: f.y }, phase === 'bite' ? Math.min(SPLASH * 0.9, pt % 0.75) : pt % 0.45);
  }
  if (phase === 'bite') { const at = alarmSpot(c, f); alarm(g, at.x, at.y, pt); }
  if (phase === 'fight') {                                    // cá quẫy: lộ cả bóng to nhỏ trên mặt nước
    const jump = f.mood === 'thrash' ? Math.abs(Math.sin(pt * 9)) * 44 : 0;
    shadow(g, x, f.y + 6 - jump, Math.sin(pt * 11) * 1.2, bulk(f) * 1.1, f.t * 30, 0.95);
  }
  if (k === 1 && down < SPLASH) splash(g, f, down);
  g.restore();
}

/** Được cá: nó bay khỏi mặt nước, vẽ một vòng cung lên trên đầu người câu rồi giãy. */
function landed(g, c, f) {
  const k = Math.min(1, f.pt / 0.5), size = [0.55, 0.75, 1.05][sizeTier(f.kg)];
  const x = f.x + (c.x - f.x) * k, y = f.y + (c.y - 250 - f.y) * k - Math.sin(k * Math.PI) * 110;
  g.save();
  g.translate(x, y);
  g.rotate(k < 1 ? (1 - k) * 2.4 : Math.sin(f.pt * 22) * 0.14 * Math.max(0, 1.4 - f.pt));
  g.scale(size, size);
  paintFish(g, f.fish);
  g.restore();
  if (f.pt < SPLASH) splash(g, f, f.pt);
}

/** Một thanh mực: mảnh ván đen, mực màu vơi dần, gạch bóng. */
function bar(g, x, y, k, color, h = 8) {
  const r = rng(29), w = 210, left = x - w / 2, fill = Math.max(0, Math.min(1, k)) * (w - 8);
  blob(g, r, [[left, y - h], [x, y - h - 2], [left + w, y - h + 1], [left + w - 2, y + h], [x, y + h - 1], [left + 2, y + h + 1]], '#2b1d18', { width: 3, amp: 1, shade: 0.3 });
  if (fill > 2) blob(g, rng(31), [[left + 4, y - h + 4], [left + 4 + fill, y - h + 4], [left + 3 + fill, y + h - 4], [left + 4, y + h - 4]], color, { width: 1.6, amp: 0.7, shade: 0.45, gap: 3.5 });
}

/** Máu thuyền nổi dưới thân lúc đang ở trên thuyền (toạ độ màn hình). */
export function drawHullBar(g, x, y, hp, max) {
  bar(g, x, y, hp / max, '#7d6a38', 9);
  drawCount(g, x, y + 11, `${hp} / ${max}`);
}

const HINT = { calm: 'Đè nút để kéo', warn: 'Cá sắp giãy!', thrash: 'THẢ TAY RA!' };

/** Tên cá, máu còn lại / tối đa, thanh lực và lời nhắc lúc kéo (toạ độ màn hình, giữa mép trên). */
export function drawFightBars(g, x, f) {
  const low = f.line < 0.3 && Math.sin(f.t * 18) > 0;          // sắp đứt thì chớp
  bar(g, x, 43, f.hp / f.maxHp, '#8e3a2f', 11);     // dày hơn để lọt số
  drawCount(g, x, 54, `${Math.ceil(f.hp)} / ${f.maxHp}`);    // làm tròn lên: cá còn sống thì không hiện 0
  bar(g, x, 70, f.line, low ? '#c4532c' : '#b59a52', 11);
  drawGain(g, x, 81, 'Thanh lực');                        // chữ đè giữa thanh như số máu
  const shake = f.mood === 'calm' ? 0 : Math.sin(f.t * 40) * 3;
  drawGain(g, x + shake, 103, HINT[f.mood]);
}

/** Cá đớp: viền màn hình tối sầm bằng những nét cào mực đâm vào giữa, giật theo nhịp tim. */
/** Màn hình giật lúc cá đớp: cú giật mạnh đầu tiên rồi rung nhẹ tới hết lúc còn giật kịp. Đơn vị thế giới. */
export function biteShake(f) {
  if (f?.phase !== 'bite') return { x: 0, y: 0 };
  const amp = 12 + 40 * Math.exp(-f.pt * 6);
  return { x: Math.sin(f.pt * 67 + 1) * amp, y: Math.sin(f.pt * 53 + 2) * amp * 0.7 };
}

export function drawTension(g, w, h, t) {
  const r = rng(5), beat = 1 + Math.max(0, Math.sin(t * 16)) * 0.3, rim = 2 * (w + h);
  g.save();
  g.fillStyle = 'rgba(12,5,3,.8)';
  for (let d = 0; d < rim; d += 9) {                 // nét cào nhọn đầu, dài ngắn lệch nhau
    const [x, y, nx, ny] = d < w ? [d, 0, 0, 1] : d < w + h ? [w, d - w, -1, 0] : d < 2 * w + h ? [d - w - h, h, 0, -1] : [0, d - 2 * w - h, 1, 0];
    const len = (10 + r() ** 2 * 40) * beat, lean = (r() - 0.5) * 30, half = 3 + r() * 5;
    g.beginPath();
    g.moveTo(x - ny * half, y - nx * half);
    g.lineTo(x + nx * len + ny * lean, y + ny * len + nx * lean);
    g.lineTo(x + ny * half, y + nx * half);
    g.fill();
  }
  g.restore();
}

/** Cá khổng lồ đang vờn mồi: viền tối dần, đập chậm như nhịp tim (hai cú liền rồi nghỉ). */
export function drawDread(g, w, h, f) {
  if (sizeTier(f.kg ?? 0) !== 2 || (f.phase !== 'circle' && f.phase !== 'nibble')) return;
  const rise = f.phase === 'circle' ? Math.min(1, f.pt / BITE.circle) * 0.7 : 0.7 + Math.min(1, f.pt / 2) * 0.3;
  const u = f.t % 1.25, thump = (at) => Math.max(0, 1 - Math.abs(u - at) / 0.12);
  const beat = Math.max(thump(0.12), thump(0.42) * 0.7);
  const dark = g.createRadialGradient(w / 2, h / 2, h * 0.35, w / 2, h / 2, Math.hypot(w, h) / 2);
  dark.addColorStop(0, 'rgba(8,4,3,0)');
  dark.addColorStop(1, `rgba(8,4,3,${rise * (0.55 + beat * 0.35)})`);
  g.fillStyle = dark;
  g.fillRect(0, 0, w, h);
  g.save();
  g.globalAlpha = rise * beat;
  drawTension(g, w, h, 0);                    // nét cào mực ló ra theo mỗi nhịp
  g.restore();
}
