// Nhân vật, lính canh, vật trang trí kiểu vẽ mực. Mỗi tư thế được vẽ một lần rồi lưu đệm.
// Khi có sprite sheet do hoạ sĩ vẽ, chỉ cần thay file này.
import { INK, rng, oval, line, blob } from './ink.js';
import { rune } from './ground.js';

let res = 2.5;                   // độ phân giải ảnh đệm, renderer chỉnh theo màn hình để đỡ tốn bộ nhớ
const SCALE = 1.2;               // cỡ nhân vật trên bản đồ
const WALK_FRAMES = 12;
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

/** Người mới dạt đảo: đầu trần, tóc bù, cổ gầy, áo vải bao thô, chân đất. Chưa có trang bị nào. */
function paintWanderer(g, facing, t) {
  const r = rng(11);
  const side = facing === 'side', back = facing === 'up';
  const skin = '#cfc0a0', hair = '#1c1410';
  const limb = (pts, w) => { line(g, pts, r, w + 4); line(g, pts, r, w, skin, 0.6); };
  for (const [x, s] of side ? [[-2, -t], [3, t]] : [[-6, t], [6, -t]]) {   // chân gầy đi đất
    const fx = x + (side ? s * 14 : s * 2), fy = -Math.max(0, side ? s : -s) * 8;
    limb([[x, -26], [(x + fx) / 2 + (side ? 4 : x / 3), -14], [fx, fy - 3]], 3);
    blob(g, r, oval(fx + (side ? 4 : x / 4), fy - 2, side ? 8 : 6, 3.5, 9), skin, { width: 2.4, shade: 0.4 });
  }
  const arm = (s) => {                                   // tay khẳng khiu, bàn tay xương
    const sx = side ? 0 : s * 10, hx = side ? t * 13 : s * 18 + s * Math.abs(t) * 2, hy = -29 + (side ? 0 : s * t * 3);
    limb([[sx, -54], [(sx + hx) / 2 + (side ? -3 : s * 3), -42], [hx, hy]], 3);
    for (const d of [-4, 0, 4]) line(g, [[hx, hy], [hx + d, hy + 8 - Math.abs(d) / 2]], r, 2.2);
  };
  if (!side) { arm(-1); arm(1); }
  limb([[0, -68], [side ? 2 : 0, -56]], 5);              // cổ gầy
  blob(g, r, [[-10, -58], [10, -58], [13, -42], [16, -23], [10, -27], [6, -20], [1, -26], [-5, -19], [-9, -26], [-16, -22], [-13, -42]], '#8a7a58', { width: 3.6, amp: 1.8, shade: 0.5 });
  blob(g, r, [[-11, -28], [11, -28], [10, -21], [1, -24], [-9, -21]], '#3b3027', { width: 2.4 });   // quần cộc
  if (!back) line(g, side ? [[4, -58], [7, -50]] : [[-5, -58], [0, -49], [5, -58]], r, 2);          // cổ áo rách
  line(g, [[-11, -38], [0, -36], [12, -39]], r, 2, '#2b1f12');                                       // dây rút
  if (side) arm(1);
  // đầu dài, tóc bù xù lởm chởm
  const cx = side ? 4 : 0;
  blob(g, r, [[-21, -88], [-30, -92], [-20, -98], [-27, -108], [-14, -106], [-13, -119], [-4, -110], [5, -121], [9, -109], [21, -115], [18, -104], [30, -101], [21, -94], [26, -84], [17, -80], [-18, -78], [-27, -80]], hair, { width: 3, amp: 2, shade: 0 });
  if (!back) {
    blob(g, r, [[cx - 16, -94], [cx - 6, -101], [cx + 9, -100], [cx + 17, -91], [cx + 14, -76], [cx + 6, -66], [cx - 4, -65], [cx - 13, -74]], skin, { width: 3.2, shade: 0.22, gap: 6.5 });
    blob(g, r, [[cx - 18, -90], [cx - 14, -102], [cx + 2, -106], [cx + 18, -97], [cx + 17, -89], [cx + 9, -97], [cx + 5, -90], [cx - 1, -99], [cx - 8, -91], [cx - 11, -97]], hair, { width: 2, shade: 0 });   // mái xé
    for (const x of side ? [cx + 9] : [-7, 7]) {          // hốc mắt trũng, mí sụp
      g.fillStyle = 'rgba(40,22,30,.5)'; g.beginPath(); g.ellipse(x, -83, 6, 6.5, 0, 0, 7); g.fill();
      g.fillStyle = '#ece3c8'; g.beginPath(); g.ellipse(x, -82, 4.2, 3.2, 0, 0, 7); g.fill();
      g.fillStyle = INK; g.beginPath(); g.arc(x + (side ? 1.5 : 0), -81.5, 1.6, 0, 7); g.fill();
      line(g, [[x - 6, x < 0 ? -88 : -85], [x + 6, x < 0 ? -85 : -88]], r, 3);
      line(g, [[x - 3, -76], [x + 3, -77]], r, 1.2);
    }
    line(g, [[cx + (side ? 14 : 1), -79], [cx + (side ? 18 : -2), -73], [cx + (side ? 13 : 1), -73]], r, 1.8);   // mũi
    line(g, side ? [[cx + 7, -69], [cx + 14, -70]] : [[-6, -69], [-1, -70], [3, -68], [7, -71]], r, 2);           // miệng
  } else {                                              // gáy phủ tóc
    blob(g, r, [[-20, -90], [20, -90], [17, -74], [10, -68], [6, -74], [0, -64], [-6, -73], [-12, -67], [-18, -76]], hair, { width: 3, shade: 0 });
    for (const x of [-12, -3, 7, 15]) line(g, [[x, -104], [x - 3, -90], [x + 1, -78]], r, 1.6, '#4a3a2c');
  }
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

/** Vẽ người chơi / lính với hoạt ảnh bước, thở và vung giáo. */
export function drawCharacter(g, c, kind, time) {
  const guard = kind === 'guard';
  const facing = c.facing === 'left' || c.facing === 'right' ? 'side' : c.facing;
  const frame = c.moving ? Math.floor((c.walk / (Math.PI * 2)) * WALK_FRAMES) % WALK_FRAMES : -1;
  const t = frame < 0 ? 0 : Math.sin((frame / WALK_FRAMES) * Math.PI * 2);
  // lính đứng nghỉ hoặc chào thì nhấc giáo (chỉ là hoạt ảnh, không ảnh hưởng logic)
  const flourish = guard && !c.moving ? Math.max(0, Math.sin(time * 2.4 + c.id.charCodeAt(1))) : 0;
  const lift = Math.round(flourish * 6) / 6;
  const sprite = cached(`${kind}|${facing}|${frame}|${lift}`, 160, 190, 170,
    (ctx) => (guard ? paintGuard(ctx, facing, t, lift) : paintWanderer(ctx, facing, t)));
  const bob = c.moving ? Math.abs(Math.cos(c.walk)) * 3.5 : 0;
  const breath = c.moving ? 0 : Math.sin(time * 2.2 + c.x) * 0.018;

  g.save();
  g.translate(c.x, c.y);
  shadow(g, guard ? 30 : 24);
  g.translate(0, -bob);
  g.scale((c.facing === 'left' ? -1 : 1) * SCALE * (1 - breath * 0.5), SCALE * (1 + breath));
  blit(g, sprite);
  g.restore();
}

function paintProp(g, p, seed) {
  const r = rng(seed);
  if (p.type === 'stone') {                             // trụ đá rune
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
  } else if (p.type === 'sign') {                       // bảng gỗ
    for (const x of [-52, 52]) blob(g, r, [[x - 6, 3], [x - 5, -62], [x + 4, -68], [x + 7, 3]], '#4c321f', { width: 3.5 });
    blob(g, r, [[-84, -66], [-40, -70], [30, -67], [86, -71], [80, -52], [87, -32], [20, -28], [-45, -31], [-86, -27], [-81, -48]], '#8d6a43', { width: 4.5, amp: 2, shade: 0.2 });
    for (let i = 0; i < 6; i++) line(g, [[-72 + r() * 120, -62 + r() * 30], [-40 + r() * 110, -62 + r() * 30]], r, 1.1, 'rgba(30,18,8,.55)');
    g.fillStyle = INK; g.font = '21px "Patrick Hand", cursive'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(p.label, 0, -49, 150);
  }
}

export function drawProp(g, p, time) {
  const seed = Math.round(p.x * 7 + p.y);
  g.save();
  g.translate(p.x, p.y);
  shadow(g, p.type === 'sign' ? 66 : p.type === 'stone' ? 34 : 20);
  blit(g, cached(`${p.type}|${seed}`, 190, 160, 140, (ctx) => paintProp(ctx, p, seed)));
  if (p.type === 'lantern') {                           // ngọn lửa động
    const f = Math.sin(time * 11 + p.x) * 1.6;
    g.fillStyle = '#fff0b8';
    g.beginPath(); g.ellipse(f * 0.4, -49, 3.5, 7 + f, 0, 0, 7); g.fill();
  }
  g.restore();
}

export function drawSpeech(g, c, text) {
  const r = rng(5);
  g.save();
  g.font = '21px "Patrick Hand", cursive'; g.textAlign = 'center'; g.textBaseline = 'middle';
  const w = g.measureText(text).width / 2 + 16, x = c.x, y = c.y - 192;
  blob(g, r, [[x - w, y - 18], [x + w, y - 18], [x + w, y + 17], [x + 9, y + 17], [x, y + 30], [x - 7, y + 17], [x - w, y + 17]], '#e6d3a4', { width: 3, shade: 0 });
  g.fillStyle = INK; g.fillText(text, x, y);
  g.restore();
}
