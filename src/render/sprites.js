// Nhân vật, lính canh, vật trang trí kiểu vẽ mực. Mỗi tư thế được vẽ một lần rồi lưu đệm.
// Khi có sprite sheet do hoạ sĩ vẽ, chỉ cần thay file này.
import { SKINS } from './skins.js';
import { CONFIG } from '../config.js';
import { INK, rng, oval, line, blob } from './ink.js';
import { rune } from './ground.js';
import { paintWanderer } from './wanderer.js';
import { carryPose, paintHeldFish, paintDraggedFish } from './carry.js';
import { paintItem, paintWorm } from './items.js';
import { EAT_SECONDS, ITEMS, heldStack } from '../world/items.js';
import { atHelm } from '../world/fishing.js';

let res = 2.5;                   // độ phân giải ảnh đệm, renderer chỉnh theo màn hình để đỡ tốn bộ nhớ
export const SCALE = 1.2;               // cỡ nhân vật trên bản đồ
const WALK_FRAMES = 12;
const PACE = 1.35, HOP = 11, LEAN = 0.22;    // người chơi chạy: nhịp chân, độ nảy, độ chúi
const cache = new Map();
export const clearSpriteCache = () => cache.clear();
export function setSpriteResolution(pixelsPerUnit) {
  const next = Math.min(2.5, Math.max(1.25, Math.ceil(pixelsPerUnit * SCALE * 4) / 4));
  if (next !== res) { res = next; cache.clear(); }
}

/** Vẽ vào ảnh đệm có gốc (0,0) ở chân vật thể. */
function cached(key, w, h, foot, paint) {
  let c = cache.get(key);
  if (!c) {
    c = document.createElement('canvas');
    c.width = w * res; c.height = h * res;
    const g = c.getContext('2d');
    g.scale(res, res);
    g.translate(w / 2, foot);
    paint(g);
    cache.set(key, c);
  }
  return { img: c, x: -w / 2, y: -foot, w, h };
}
const blit = (g, s) => g.drawImage(s.img, s.x, s.y, s.w, s.h);

function shadow(g, rx) {
  for (const [k, a] of [[1.25, 0.2], [0.9, 0.34]]) {
    g.fillStyle = `rgba(6,4,2,${a})`;
    g.beginPath(); g.ellipse(0, 2, rx * k, rx * 0.38 * k, 0, 0, 7); g.fill();
  }
}

function eyes(g, r, xs, y, rx, ry, look) {
  for (const x of xs) {
    blob(g, r, oval(x, y, rx, ry, 12), '#efe6cc', { width: 2.6, amp: 0.5, shade: 0 });
    g.fillStyle = INK; g.beginPath(); g.arc(x + look, y + 1, 2.3, 0, 7); g.fill();
    line(g, [[x - rx, y - ry - 3], [x + rx, y - ry - 1 + (x < 0 ? 2 : -2)]], r, 2.4);   // mày cau
  }
}

/** Chân khẳng khiu có ủng; t = pha bước (-1..1). */
function legs(g, r, side, t, color) {
  const gap = side ? 2 : 8;
  [[-gap, t], [gap, -t]].forEach(([x, s]) => {
    const fx = x + (side ? s * 15 : s * 2), fy = -Math.max(0, side ? -s : s) * 8;
    line(g, [[x, -30], [(x + fx) / 2 + (side ? 3 : 0), -16], [fx, fy - 5]], r, 7);
    line(g, [[x, -30], [(x + fx) / 2 + (side ? 3 : 0), -16], [fx, fy - 5]], r, 2.5, color, 0.5);
    blob(g, r, oval(fx + (side ? 4 : 0), fy - 3, 8, 5, 10), '#241a12', { width: 2.6, shade: 0.3 });
  });
}

/** Giáo dài, mũi lá liễu có ngạnh. */
function spear(g, r) {
  line(g, [[0, 36], [0, -82]], r, 7);
  line(g, [[0, 34], [0, -80]], r, 2.8, '#6e4a2b', 0.6);
  blob(g, r, [[0, -122], [8, -100], [4, -88], [15, -82], [4, -81], [-4, -81], [-15, -82], [-4, -88], [-8, -100]], '#9aa0a2', { width: 3, shade: 0.5 });
  line(g, [[0, -114], [0, -90]], r, 1.6);
  blob(g, r, [[-3, -81], [-11, -64], [-3, -70], [0, -62], [2, -78]], '#7e2e26', { width: 2, shade: 0 });
}

/** Lính canh gothic: mũ trụ khe nhìn, giáp vai nhọn, áo choàng rách, đèn hông. */
function paintGuard(g, facing, t, lift) {
  const r = rng(29);
  const side = facing === 'side', back = facing === 'up';
  const drawSpear = () => {
    g.save();
    g.translate(side ? 14 : 29, -46 - lift * 16 - Math.abs(t) * 3);
    g.rotate((side ? 0.14 : 0.03) + lift * (side ? 0.6 : 0.22) + t * 0.05);
    spear(g, r);
    g.restore();
  };
  const cape = () => blob(g, r, [[-17, -76], [17, -76], [27, -26], [18, -34], [13, -16], [5, -30], [-4, -15], [-10, -31], [-20, -20], [-27 - Math.abs(t) * 6, -30]], '#46221f', { width: 3.6 });
  if (back) drawSpear(); else cape();
  legs(g, r, side, t, '#565a5e');
  blob(g, r, [[-17, -76], [17, -76], [14, -36], [20, -26], [0, -30], [-20, -26], [-14, -36]], '#4d5257', { width: 4 });   // giáp thân
  if (back) cape();
  else {
    blob(g, r, [[-8, -74], [8, -74], [10, -24], [0, -18], [-10, -24]], '#5e2a24', { width: 2.8 });
    rune(g, r, side ? 3 : 0, -54, 8, '#d0a455', 2.4);
  }
  blob(g, r, [[-16, -44], [16, -44], [16, -37], [-16, -37]], '#2f2015', { width: 2.6 });
  for (const s of side ? [1] : [-1, 1]) {               // giáp vai + tay
    const hx = side ? 14 : s * 27, hy = -46 - (s > 0 ? lift * 16 : 0);
    line(g, [[s * (side ? 2 : 17), -70], [s * (side ? 6 : 26), -58], [hx, hy]], r, 9);
    line(g, [[s * (side ? 2 : 17), -70], [s * (side ? 6 : 26), -58], [hx, hy]], r, 3.5, '#565a5e', 0.5);
    blob(g, r, [[s * 8, -80], [s * 22, -84], [s * 31, -92], [s * 29, -72], [s * 18, -64], [s * 10, -68]], '#666c70', { width: 3.4 });
  }
  if (!back) drawSpear();
  blob(g, r, oval(side ? 15 : 28, -46 - lift * 16, 6, 6.5, 9), '#3b3f43', { width: 2.6 });         // găng
  // mũ trụ
  blob(g, r, [[-19, -78], [-20, -104], [-12, -119], [0, -124], [12, -119], [20, -104], [19, -78], [0, -72]], '#767c80', { width: 4 });
  blob(g, r, [[-5, -122], [-11, -142], [3, -134], [13, -146], [9, -128], [5, -121]], '#7e2e26', { width: 3 });
  if (!back) {
    const cx = side ? 8 : 0;
    blob(g, r, [[cx - 14, -102], [cx + 14, -103], [cx + 12, -95], [cx - 12, -94]], '#100a07', { width: 2.6, shade: 0 });
    g.fillStyle = '#ffc65c';
    for (const x of side ? [cx + 6] : [-6, 6]) { g.beginPath(); g.ellipse(x, -98.5, 3.2, 2.2, 0, 0, 7); g.fill(); }
    line(g, [[cx, -95], [cx, -80]], r, 2.6);
    for (const x of [-7, 7]) for (const y of [-88, -83]) line(g, [[cx + x - 1, y], [cx + x + 1, y + 1]], r, 2.4);
  } else line(g, [[0, -122], [0, -76]], r, 2.4);
  line(g, [[-19, -106], [0, -110], [19, -106]], r, 3);
  // đèn lồng đeo hông
  blob(g, r, [[-25, -40], [-14, -40], [-13, -27], [-26, -27]], '#f6b84e', { width: 3, shade: 0 });
  line(g, [[-20, -48], [-20, -40]], r, 2);
}

/** Đầu người chơi đang lệch bao xa so với lúc đứng yên, để bảng tên bám theo (nảy trễ nửa nhịp như tóc). */
export function headFollow(c) {
  if (!c.moving) return { dx: 0, dy: 0, tilt: 0 };
  const beat = c.walk * PACE - 0.6;
  const dir = c.facing === 'left' ? -1 : c.facing === 'right' ? 1 : 0;
  return { dx: dir * Math.sin(LEAN) * 110 * SCALE, dy: -Math.abs(Math.sin(beat)) * HOP * 0.8, tilt: Math.sin(beat) * 0.05 };
}

/** Vẽ người chơi / lính với hoạt ảnh bước, thở và vung giáo. */
export function drawCharacter(g, c, kind, time) {
  const guard = kind === 'guard';
  const facing = c.facing === 'left' || c.facing === 'right' ? 'side' : c.facing;
  // người chơi chạy: guồng chân nhanh hơn nhịp bước gốc (chỉ đổi hình, tốc độ di chuyển giữ nguyên)
  const pace = c.walk * (guard ? 1 : PACE);
  const frame = c.moving ? Math.floor((pace / (Math.PI * 2)) * WALK_FRAMES) % WALK_FRAMES : -1;
  const phase = frame < 0 ? 0 : (frame / WALK_FRAMES) * Math.PI * 2;
  const t = Math.sin(phase);
  // lính đứng nghỉ hoặc chào thì nhấc giáo (chỉ là hoạt ảnh, không ảnh hưởng logic)
  const flourish = guard && !c.moving ? Math.max(0, Math.sin(time * 2.4 + c.id.charCodeAt(1))) : 0;
  const lift = Math.round(flourish * 6) / 6;
  // người chơi đứng yên: thỉnh thoảng chớp mắt, liếc ngang
  const blink = !guard && !c.moving && time % 3.1 < 0.14;
  const glance = !guard && !c.moving && !blink && time % 7 > 5.6 ? 2.6 : 0;
  const female = c.hero === 'nu', noArms = !!c.rowing;
  const swing = !guard && c.attack ? c.attack / CONFIG.attack.seconds : 0;
  const punch = !swing ? null : Math.round(reach(swing) * 8) / 8;
  const cast = !guard && c.fishing ? castSwing(c.fishing.t) : null;
  const k = cast ?? (punch === null ? 0 : reach(swing));        // bản mượt, dùng cho thân người
  const look = c.look ? `${c.look.hair}.${c.look.face}.${c.look.color}` : '';
  // đang cầm đồ: vị trí bàn tay; đang ăn thì đưa tay lên miệng, nhai nhấp nhô
  const got = !guard && !noArms ? heldStack(c)?.type : null;
  const inHand = ITEMS[got]?.rod && atHelm(c) ? null : got;            // đang lái: cần cất, bỏ lái mới cầm
  const carry = inHand?.startsWith('fish_') ? carryPose(heldStack(c).kg ?? 0.1, facing, !!c.attack) : null;   // đang mang cá
  const fishId = carry && inHand.slice(5);
  const holding = facing !== 'up' || ITEMS[inHand]?.rod ? inHand : null;   // cần dài, quay lưng vẫn thấy
  const bite = !guard && c.eating ? c.eating / EAT_SECONDS : 0;
  // đưa lên miệng cắn một miếng, rồi hạ tay xuống ngang ngực mà nhai nhồm nhoàm
  const lift01 = bite < 0.18 ? bite / 0.18 : bite < 0.36 ? 1 : bite < 0.48 ? 1 - ((bite - 0.36) / 0.12) * 0.7 : 0.3 * Math.min(1, (1 - bite) * 8);
  const raise = bite ? Math.round(Math.max(0, lift01) * 8) / 8 : 0;
  const chewing = bite > 0.3;
  const [rest, mouth] = facing === 'side' ? [[9, -24], [22, -47]] : [[18, -23], [7, -45]];
  const chew = bite && raise === 1 ? Math.sin(c.eating * 26) * 2 : 0;
  const hand = [rest[0] + (mouth[0] - rest[0]) * raise, rest[1] + (mouth[1] - rest[1]) * raise];
  const rodAt = ITEMS[holding]?.rod ? rodHand(c, facing) : null;        // quăng cần: tay đưa ra sau rồi vung tới
  const reachTo = bite && facing !== 'up' ? [hand, [facing === 'side' ? 10 : 24, -30 - raise * 4]]
    : rodAt && cast ? [rodAt, [facing === 'side' ? 6 : -rodAt[0], rodAt[1] + 8]] : null;
  // 3 khung nhai: phồng trái, đều, phồng phải
  const bulge = bite > 0.3 ? [[1.15, 0.45], [0.8, 0.8], [0.45, 1.15], [0.8, 0.8]][Math.floor(c.eating * 9) % 4] : null;
  const sprite = cached(`${kind}|${female}|${look}|${noArms}|${facing}|${frame}|${lift}|${blink}|${glance}|${punch}|${reachTo ? (bite ? raise : reachTo.join()) : ''}|${carry ? `${carry.s},${carry.hand}` : ''}|${bulge ?? ''}`, 160, 190, 170,
    (ctx) => (guard ? paintGuard(ctx, facing, t, lift)
      : paintWanderer(ctx, facing, { run: frame < 0 ? null : phase, blink, glance, female, noArms, punch, reachTo, carry, chew: bulge, look: c.look })));
  // 0 = chạm đất, 1 = bay người (lính: đỉnh bước)
  const air = c.moving ? Math.abs(guard ? Math.cos(c.walk) : Math.sin(pace)) : 0;
  const hop = air * (guard ? 3.5 : HOP);
  const breath = c.moving ? 0 : Math.sin(time * 2.2 + c.x) * (guard ? 0.018 : 0.028);
  // người chơi: bẹp khi đạp đất, vươn dài khi bay, chúi người về trước
  const squash = guard || !c.moving ? 0 : (1 - air) ** 2 * 0.1 - air * 0.06;
  const sway = guard || !c.moving || facing === 'side' ? 0 : Math.sin(pace) * 0.06;
  const lean = !guard && c.moving && facing === 'side' ? LEAN : 0;

  g.save();
  g.translate(c.x, c.y);
  shadow(g, guard ? 30 : 24 - air * 4);
  const wiggle = carry ? Math.sin(time * 3 + c.x * 0.1) * 0.04 : 0;        // cá còn quẫy nhè nhẹ
  if (carry?.rope) {                                                     // cá nằm đất: không nảy theo người
    g.save();
    g.scale(c.facing === 'left' ? -SCALE : SCALE, SCALE);
    paintDraggedFish(g, fishId, carry, hop / SCALE, c.moving ? air * 3 : 0, wiggle);
    g.restore();
  }
  g.translate(0, -hop);
  // thân: co người lấy đà thì lùn bè ra, vung thì chồm tới và dãn dài
  const dir = c.facing === 'left' || c.facing === 'up' ? -1 : 1;
  if (facing === 'side') { g.translate(dir * k * 15, 0); g.rotate(dir * k * 0.24); }
  else { g.translate(0, dir * k * 13); g.rotate(k * -0.1); }
  g.scale(c.facing === 'left' ? -1 : 1, 1);
  g.rotate(sway + lean);
  const crouch = Math.max(0, -k) * 0.16 - Math.max(0, k) * 0.07;
  g.scale(SCALE * (1 - breath * 0.5 + squash + crouch), SCALE * (1 + breath - squash - crouch));
  if (carry && !carry.rope && facing === 'up') paintHeldFish(g, fishId, carry, wiggle);   // quay lưng: cá ở trước người
  blit(g, sprite);
  if (carry) {
    if (!carry.rope && facing !== 'up') paintHeldFish(g, fishId, carry, wiggle);
  } else if (ITEMS[holding]?.rod) {                                        // nắm ở cán, ngọn chĩa lên trước
    g.save();
    g.translate(rodAt[0], rodAt[1]);
    g.rotate(rodAngle(c) + rodShake(c));
    g.scale(ROD, ROD);
    g.translate(-GRIP[0], -GRIP[1]);
    paintItem(g, holding, 3, true, rodBend(c));
    g.restore();
  } else if (holding && ITEMS[holding]) {
    const eaten = chewing ? 2 : 0;                                       // cắn rồi thì món nhỏ đi
    g.save();
    g.translate(hand[0], hand[1] + 2 + chew);
    g.scale(0.55 - eaten * 0.1, 0.55 - eaten * 0.1);
    paintItem(g, holding);
    g.restore();
    if (chewing) for (let i = 0; i < 4; i++) {                        // vụn rơi
      const t = (c.eating * 2.3 + i / 4) % 1;
      g.fillStyle = i % 2 ? '#8e1f1a' : '#3c130f';
      g.beginPath(); g.arc(mouth[0] + (i - 1.5) * 5 * (0.5 + t), mouth[1] + 6 + t * t * 34, 2.6 * (1 - t * 0.6), 0, 7); g.fill();
    }
  }
  g.restore();
  if (swing > 0.32 && swing < 0.7) {
    swoosh(g, c, facing, (swing - 0.32) / 0.38);
    dust(g, c, (swing - 0.32) / 0.38);
  }
}

const ROD = 1.5, GRIP = [-19, 18], TIP = [23, -23];    // cỡ cần trên tay, chỗ nắm và ngọn cần trong hình vẽ

/** Quăng cần theo thời gian: -1 = ngả hết ra sau, 1 = nhào tới; null = hết hoạt ảnh. */
export function castSwing(t) {
  const ease = (v) => v * v * (3 - 2 * v), mix = (a, b, v) => a + (b - a) * ease(Math.max(0, Math.min(1, v)));
  if (t >= 0.9) return null;
  if (t < 0.34) return mix(0, -1, t / 0.3);
  if (t < 0.46) return mix(-1, 1, (t - 0.34) / 0.12);
  if (t < 0.64) return 1;
  return mix(1, 0, (t - 0.64) / 0.26);
}
const step = (c) => Math.round((c.fishing ? castSwing(c.fishing.t) ?? 0 : 0) * 8) / 8;    // chia nấc để lưu đệm ảnh
// cá cắn thì cần oằn xuống và run lên; giật trúng thì quẫy mạnh hơn
const PULL = { nibble: 0, bite: 13, fight: 17 };
const rodBend = (c) => PULL[c.fishing?.phase] ?? 0;
const rodShake = (c) => (rodBend(c) ? Math.sin(c.fishing.t * 38) * (c.fishing.mood === 'thrash' ? 0.16 : c.fishing.phase === 'fight' ? 0.07 : 0.045) : 0);
const rodAngle = (c) => { const k = step(c); return k < 0 ? k * 1.35 : k * 0.6; };
function rodHand(c, facing) {
  const k = step(c), [x, y] = facing === 'side' ? [9, -24] : [18, -23];
  const [tx, ty] = k < 0 ? [facing === 'side' ? -6 : 16, -54] : [facing === 'side' ? 24 : 20, -36];
  const m = Math.abs(k);
  return [x + (tx - x) * m, y + (ty - y) * m];
}

/** Toạ độ ngọn cần của người chơi (theo cả dáng ngả / nhào), để vẽ dây câu từ đó. */
export function rodTip(c) {
  const facing = c.facing === 'left' || c.facing === 'right' ? 'side' : c.facing;
  const [hx, hy] = rodHand(c, facing), a = rodAngle(c) + rodShake(c), bent = rodBend(c) * 0.7;
  const dx = (TIP[0] + bent - GRIP[0]) * ROD, dy = (TIP[1] + bent - GRIP[1]) * ROD;
  let x = (hx + dx * Math.cos(a) - dy * Math.sin(a)) * SCALE, y = (hy + dx * Math.sin(a) + dy * Math.cos(a)) * SCALE;
  if (c.facing === 'left') x = -x;
  const k = (c.fishing && castSwing(c.fishing.t)) || 0, dir = c.facing === 'left' || c.facing === 'up' ? -1 : 1;
  const turn = facing === 'side' ? dir * k * 0.24 : k * -0.1;
  const [ox, oy] = facing === 'side' ? [dir * k * 15, 0] : [0, dir * k * 13];
  return { x: c.x + ox + x * Math.cos(turn) - y * Math.sin(turn), y: c.y + oy + x * Math.sin(turn) + y * Math.cos(turn) };
}

/** Tầm vươn của tay theo tiến độ cú đấm: lấy đà chậm, vung chớp nhoáng, khựng lại, rồi thu về. */
function reach(t) {
  const ease = (v) => v * v * (3 - 2 * v), mix = (a, b, v) => a + (b - a) * ease(Math.max(0, Math.min(1, v)));
  if (t < 0.3) return mix(0, -1, t / 0.3);
  if (t < 0.4) return mix(-1, 1, (t - 0.3) / 0.1);
  if (t < 0.65) return mix(1, 0.85, (t - 0.4) / 0.25);
  return mix(0.85, 0, (t - 0.65) / 0.35);
}

/** Bụi bật lên dưới chân lúc đạp người tới. */
function dust(g, c, k) {
  const r = rng(29);
  g.save();
  g.globalAlpha = 1 - k;
  for (const d of [-1, 1]) {
    const x = c.x + d * (18 + k * 26), y = c.y - k * 8;
    blob(g, r, oval(x, y, 6 + k * 5, 4 + k * 3, 8), '#b59a70', { width: 2, amp: 1.2, shade: 0 });
  }
  g.restore();
}

/** Vệt gió của cú đấm: ba nét mực cong loé lên rồi tắt. */
function swoosh(g, c, facing, k) {
  const r = rng(17);
  g.save();
  g.translate(c.x, c.y - 45);
  g.rotate(facing === 'up' ? -Math.PI / 2 : facing === 'down' ? Math.PI / 2 : c.facing === 'left' ? Math.PI : 0);
  g.globalAlpha = 1 - k;
  for (const [y, far] of [[-20, 58], [0, 70], [20, 58]].map(([a, b]) => [a, b + (facing === 'up' ? 75 : 24)])) {
    const pts = [[far - 16 + k * 12, y - 9], [far + k * 14, y], [far - 16 + k * 12, y + 9]];
    line(g, pts, r, 7, INK, 0.6);
    line(g, pts, r, 3, '#efe6c8', 0.6);
  }
  g.restore();
}

function paintProp(g, p, seed) {
  const r = rng(seed);
  if (p.skin) {
    SKINS[p.skin](g, r, seed);
  } else if (p.type === 'deadtree') {                   // cây khô cong queo, có hốc mắt đen
    const h = 120 + r() * 60, lean = (r() - 0.5) * 30;
    blob(g, r, [[-24, 4], [-11, -16], [-10 + lean * 0.5, -h * 0.55], [-7 + lean, -h], [7 + lean, -h - 6], [11 + lean * 0.5, -h * 0.5], [13, -18], [27, 4], [8, -3], [-3, 6]], '#3d3027', { width: 5, amp: 3, shade: 0.45 });
    const branch = (x, y, a, len, w) => {
      if (w < 1.6) return;
      const mx = x + Math.cos(a) * len * 0.55 + (r() - 0.5) * 14, my = y + Math.sin(a) * len * 0.55 + (r() - 0.5) * 10;
      const ex = x + Math.cos(a) * len, ey = y + Math.sin(a) * len;
      line(g, [[x, y], [mx, my], [ex, ey]], r, w, INK, 2);
      if (w > 5) line(g, [[x, y], [mx, my], [ex, ey]], r, w * 0.34, '#54432f', 1.5);
      for (const d of [-0.75, 0.65]) branch(ex, ey, a + d + (r() - 0.5) * 0.4, len * 0.66, w * 0.55);
    };
    branch(lean, -h, -1.95, 48 + r() * 18, 11);
    branch(lean, -h + 4, -0.9, 44 + r() * 18, 10);
    branch(lean * 0.5, -h * 0.55, r() < 0.5 ? -2.8 : -0.3, 34 + r() * 16, 7);
    for (let i = 0; i < 4; i++) line(g, [[-6 + i * 4, -12 - r() * 20], [-8 + i * 4 + lean * 0.4, -h * 0.5 - r() * 30]], r, 1.6, INK, 3);
    if (seed % 3 === 0) blob(g, r, oval(lean * 0.4, -h * 0.45, 5, 8, 8), '#0b0705', { width: 2.4, amp: 1, shade: 0 });
  } else if (p.type === 'stump') {
    blob(g, r, [[-34, 6], [-22, -8], [-21, -38], [-8, -30], [2, -46], [10, -32], [22, -40], [23, -8], [36, 6], [10, 2], [-6, 9]], '#4a3727', { width: 4.5, amp: 2, shade: 0.45 });
    blob(g, r, oval(1, -30, 19, 7, 10), '#8a6e48', { width: 3, amp: 1.5, shade: 0 });
    line(g, oval(1, -30, 10, 3.5, 9), r, 1.4, INK, 0.8);
  } else if (p.type === 'rock') {
    blob(g, r, [[-34, 4], [-28, -20], [-8, -38], [14, -32], [33, -14], [30, 5]], '#67625a', { width: 4.5, amp: 3, shade: 0.5 });
    line(g, [[-6, -34], [-1, -20], [-12, -8]], r, 2);
  } else if (p.type === 'stone') {                             // trụ đá rune
    const h = 76 + r() * 22;
    blob(g, r, [[-27, 3], [-22, -20], [-20, -h + 10], [-6, -h - 8], [6, -h + 2], [19, -h - 2], [23, -30], [28, 3]], '#777061', { width: 4.5, amp: 2.6, shade: 0.46 });
    line(g, [[-19, -h + 22], [-7, -h + 30], [-10, -h + 40]], r, 2);
    for (let i = 0; i < 3; i++) {
      const y = -h + 24 + i * 21, seed = r() * 1e6;
      rune(g, rng(seed), -3, y, 7.5, INK, 6.5);
      rune(g, rng(seed), -3, y, 7.5, '#d89a4e', 2.6);
    }
    for (let i = 0; i < 14; i++) line(g, [[-24 + r() * 48, 2], [-24 + r() * 48, -8 - r() * 10]], r, 2.2, '#2f3818');
  } else if (p.type === 'lantern') {                    // đèn lồng treo cọc cong
    line(g, [[2, 2], [-3, -30], [1, -60], [-2, -86], [12, -94], [22, -84]], r, 10);
    line(g, [[2, 0], [-3, -30], [1, -60], [-2, -84], [12, -91]], r, 3.5, '#5e4029');
    line(g, [[22, -84], [3, -72]], r, 2);
    blob(g, r, [[-13, -66], [13, -66], [10, -38], [-10, -38]], '#ffc25a', { width: 3.5, shade: 0.2 });
    line(g, [[0, -66], [0, -38]], r, 2.4);
    blob(g, r, [[-18, -65], [-3, -78], [3, -78], [18, -65]], '#2c2019', { width: 3 });
    blob(g, r, [[-12, -39], [12, -39], [7, -31], [-7, -31]], '#2c2019', { width: 3 });
    for (let i = -1; i <= 1; i++) blob(g, r, oval(i * 12, 2, 9, 5, 7), '#645e52', { width: 2.4 });
  } else if (p.type === 'baitstall') {                   // sạp mồi: hai cọc, mái vải rách, biển gỗ, quầy bày hũ giun
    g.scale(1.15, 1.15);
    for (const x of [-68, 68]) {
      blob(g, r, [[x - 7, 4], [x - 6, -150], [x + 4, -156], [x + 8, 4]], '#4c321f', { width: 4, amp: 1.6, shade: 0.4 });
      line(g, [[x - 2, -20], [x + 1, -60], [x - 1, -96]], r, 1.6);
    }
    blob(g, r, [[-62, -112], [62, -115], [61, -34], [-61, -32]], '#2a1d12', { width: 3.5, amp: 1.5, shade: 0.5 });   // vách sau tối
    const fishy = p.goods === 'fish', rods = p.goods === 'rod';
    for (const x of [-42, -20, 40]) {                                        // dây treo mồi khô hay cá khô
      line(g, [[x, -112], [x + 2, -92]], r, 2);
      if (rods) {                                                            // cuộn dây thừng treo
        for (const d of [0, 4]) line(g, [[x + 2, -92], [x - 8 + d, -82], [x + 2, -72 + d], [x + 12 - d, -82], [x + 2, -92]], r, 2.4, '#8b7a5b', 1);
        continue;
      }
      if (fishy) {                                                           // cá treo ngược, mắt trũng
        blob(g, r, [[x + 2, -92], [x - 5, -86], [x + 2, -83], [x + 10, -68], [x + 6, -54], [x - 2, -50], [x - 7, -62], [x - 2, -83], [x + 9, -86]], '#6d6a5c', { width: 3, amp: 1, shade: 0.45 });
        blob(g, r, oval(x + 1, -61, 3.2, 3.2, 7), '#140d08', { width: 1.6, shade: 0 });
        continue;
      }
      paintWorm(g, r, [[x + 2, -92], [x - 4, -84], [x + 4, -76], [x, -68]], 6.5, '#7d5348');
    }
    blob(g, r, [[-88, -138], [-66, -174], [0, -182], [68, -176], [90, -140], [70, -130], [54, -142], [36, -126], [18, -140], [0, -124], [-20, -139], [-38, -127], [-55, -141], [-72, -128]], '#6d3a2e', { width: 4.5, amp: 2.2, shade: 0.45 });
    for (const x of [-52, -18, 18, 52]) line(g, [[x * 0.8, -176], [x, -144]], r, 2);
    for (const x of [-50, 50]) line(g, [[x, -176], [x, -196]], r, 4);         // cọc đỡ biển
    blob(g, r, [[-92, -250], [-30, -256], [92, -251], [86, -222], [94, -193], [0, -189], [-93, -192], [-87, -220]], '#8d6a43', { width: 5, amp: 2, shade: 0.25 });
    for (let k = 0; k < 6; k++) line(g, [[-80 + r() * 130, -244 + r() * 44], [-50 + r() * 130, -244 + r() * 44]], r, 1.1, 'rgba(30,18,8,.55)');
    g.font = '48px "Patrick Hand", cursive'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    g.strokeStyle = INK; g.lineWidth = 8; g.strokeText(p.label, 0, -221, 168);      // chữ to để điện thoại đọc được
    g.fillStyle = '#f0c76e'; g.fillText(p.label, 0, -221, 168);
    blob(g, r, [[-80, -46], [80, -49], [77, -34], [-78, -32]], '#7a5a36', { width: 4, amp: 1.4, shade: 0.3 });      // mặt quầy
    blob(g, r, [[-72, -33], [72, -35], [68, 3], [-69, 5]], '#553b24', { width: 4, amp: 1.6, shade: 0.45 });
    for (const x of [-36, 0, 36]) line(g, [[x, -30], [x + 2, 2]], r, 2.4);
    if (fishy) {                                                             // cân đòn và đống đồng xu
      line(g, [[-50, -46], [-50, -80]], r, 4);
      line(g, [[-72, -76], [-28, -84]], r, 3.5);
      for (const [x, y] of [[-72, -76], [-28, -84]]) {
        line(g, [[x - 9, y + 16], [x, y], [x + 9, y + 16]], r, 1.6);
        blob(g, r, [[x - 12, y + 16], [x + 12, y + 16], [x + 7, y + 22], [x - 7, y + 22]], '#8a8270', { width: 2.4, shade: 0.4 });
      }
      for (const [x, y] of [[40, -50], [52, -50], [64, -50], [46, -56], [58, -57], [52, -63]]) blob(g, r, oval(x, y, 7, 4.5, 9), '#a8894a', { width: 2.4, amp: 0.6, shade: 0.4 });
    } else if (rods) {                                                       // cần dựng nghiêng hai đầu quầy
      for (const [x, lean, color] of [[-62, -14, '#8a6a42'], [-48, -5, '#8c8447'], [50, 6, '#c9bd9c'], [64, 15, '#6b4a2b']]) {
        line(g, [[x, 2], [x + lean, -112]], r, 6.5, INK, 0.8);
        line(g, [[x, 2], [x + lean, -112]], r, 3, color, 0.6);
        line(g, [[x + lean, -112], [x + lean + 4, -88]], r, 1.4);
      }
    } else for (const [x, h] of [[-52, 20], [50, 16]]) {                     // hũ giun
      blob(g, r, [[x - 12, -46], [x - 14, -46 - h], [x + 14, -46 - h], [x + 11, -46]], '#6a5a42', { width: 3, amp: 1, shade: 0.45 });
      paintWorm(g, r, [[x - 4, -46 - h], [x - 10, -55 - h], [x - 3, -58 - h], [x + 4, -52 - h]], 6);
    }
  } else if (p.type === 'sign') {                       // bảng gỗ
    for (const x of [-52, 52]) blob(g, r, [[x - 6, 3], [x - 5, -62], [x + 4, -68], [x + 7, 3]], '#4c321f', { width: 3.5 });
    blob(g, r, [[-84, -66], [-40, -70], [30, -67], [86, -71], [80, -52], [87, -32], [20, -28], [-45, -31], [-86, -27], [-81, -48]], '#8d6a43', { width: 4.5, amp: 2, shade: 0.2 });
    for (let i = 0; i < 6; i++) line(g, [[-72 + r() * 120, -62 + r() * 30], [-40 + r() * 110, -62 + r() * 30]], r, 1.1, 'rgba(30,18,8,.55)');
    for (const x of [-74, 74]) blob(g, r, oval(x, -50, 3.5, 3.5, 7), '#8a8270', { width: 2, shade: 0 });
    g.font = '28px "Patrick Hand", cursive'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    g.strokeStyle = INK; g.lineWidth = 5; g.strokeText(p.label, 0, -49, 132);     // chữ khắc sáng viền mực, nhìn xa vẫn rõ
    g.fillStyle = '#e9d9ab'; g.fillText(p.label, 0, -49, 132);
  }
}

export function drawProp(g, p, time) {
  if (p.type === 'post') return;                       // vật chặn vô hình (chân sạp)
  const seed = Math.round(p.x * 7 + p.y);
  g.save();
  g.translate(p.x, p.y);
  shadow(g, p.type === 'baitstall' ? 84 : p.type === 'sign' ? 66 : p.type === 'stone' || p.type === 'rock' || p.type === 'stump' ? 34 : p.type === 'deadtree' ? 44 : 20);
  const tall = p.type === 'deadtree';
  const [w, h, foot] = tall ? [280, 330, 305] : p.type === 'baitstall' ? [260, 340, 320] : [190, 160, 140];
  blit(g, cached(`${p.skin ?? p.type}|${seed}`, w, h, foot, (ctx) => paintProp(ctx, p, seed)));
  if (p.type === 'lantern') {                           // ngọn lửa động
    const f = Math.sin(time * 11 + p.x) * 1.6;
    g.fillStyle = '#fff0b8';
    g.beginPath(); g.ellipse(f * 0.4, -49, 3.5, 7 + f, 0, 0, 7); g.fill();
  }
  g.restore();
}

let flashBuffer;
/** Vẽ nhân vật; vừa mất máu thì ửng đỏ xỉn một nhịp ngắn rồi tan, vẫn thấy mặt và nét mực (không nhuộm nền). */
export function flashRed(g, c, draw) {
  draw(g);
  const left = (c.hurtUntil ?? 0) - performance.now() - 300;   // chỉ ửng trong nửa đầu của nhịp 600 ms
  if (left <= 0) return;
  flashBuffer ??= Object.assign(document.createElement('canvas'), { width: 720, height: 720 });
  const t = flashBuffer.getContext('2d'), x = c.x - 180, y = c.y - 240;
  t.setTransform(1, 0, 0, 1, 0, 0);
  t.clearRect(0, 0, 720, 720);
  t.setTransform(2, 0, 0, 2, -2 * x, -2 * y);
  draw(t);
  t.globalCompositeOperation = 'source-atop';
  t.fillStyle = '#9c2a1e';
  t.fillRect(x, y, 360, 360);
  t.globalCompositeOperation = 'source-over';
  g.save();
  g.globalAlpha = 0.45 * Math.min(1, left / 300);
  g.drawImage(flashBuffer, x, y, 360, 360);
  g.restore();
}
