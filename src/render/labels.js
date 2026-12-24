// Nhãn trong game kiểu nét mực: tên, NPC, lời nói, thông tin thuyền.
// Cỡ tính theo pixel màn hình nên luôn đọc được dù camera xa. Mỗi nhãn vẽ một lần rồi lưu đệm.
import { INK, rng, line, blob, oval } from './ink.js';

const RES = 2;                                   // vẽ gấp đôi cho nét chữ sắc
const PAD = 14;                                  // chừa mép cho nét run, dây buộc, đuôi bong bóng
const cache = new Map();
export const clearLabelCache = () => cache.clear();
const font = (size) => `${size}px "Patrick Hand", cursive`;
let ruler = null;

/** rows: [chữ, cỡ, màu]. paint vẽ nền trong khung (0,0)–(w,h); (x,y) là giữa đáy khung trên màn hình. */
function stamp(g, x, y, key, rows, side, paint) {
  let c = cache.get(key);
  if (!c) {
    ruler ??= document.createElement('canvas').getContext('2d');
    const w = Math.ceil(Math.max(...rows.map(([text, size]) => { ruler.font = font(size); return ruler.measureText(text).width; }))) + side * 2;
    const h = rows.reduce((sum, [, size]) => sum + size + 3, 0) + 6;
    const img = Object.assign(document.createElement('canvas'), { width: (w + PAD * 2) * RES, height: (h + PAD * 2) * RES });
    const t = img.getContext('2d');
    t.scale(RES, RES);
    t.translate(PAD, PAD);
    paint(t, w, h);
    t.textAlign = 'center'; t.textBaseline = 'middle';
    let top = 3;
    for (const [text, size, color] of rows) {
      t.font = font(size); t.fillStyle = color;
      t.fillText(text, w / 2, top + size / 2 + 2);
      top += size + 3;
    }
    cache.set(key, (c = { img, w, h }));
  }
  g.drawImage(c.img, Math.round(x - c.w / 2 - PAD), Math.round(y - c.h - PAD), c.w + PAD * 2, c.h + PAD * 2);
}

/** Mảnh ván cưa tay: hai đầu mẻ, có thớ gỗ. */
function plank(g, r, w, h, fill) {
  blob(g, r, [[0, 1], [w * 0.5, -1], [w, 0], [w - 4, h * 0.5], [w + 1, h], [w * 0.45, h + 1], [-1, h - 1], [4, h * 0.45]], fill, { width: 2.8, amp: 1, shade: 0.18, gap: 4 });
  for (const [kx, ky] of [[0.1, 0.18], [0.55, 0.86]]) line(g, [[w * kx, h * ky], [w * kx + Math.min(26, w * 0.3), h * ky]], r, 1, 'rgba(10,6,2,.7)');
}

/** Tên người chơi: thẻ gỗ sậm nhỏ buộc dây đỏ. */
export function drawNameTag(g, x, y, name) {
  stamp(g, x, y, `ten|${name}`, [[name, 15, '#eadfbd']], 12, (t, w, h) => {
    const r = rng(12);
    plank(t, r, w, h, '#2e2015');
    for (const [px, d] of [[4, -1], [w - 4, 1]]) {
      line(t, [[px, 0], [px + d, h]], r, 2.4, '#8e3a2f');
      line(t, [[px, h * 0.5], [px + d * 7, h + 4]], r, 1.6, '#8e3a2f');
    }
  });
}

/** Mũi tên nhấp nhô, mũi nhọn chỉ xuống quanh điểm (x,y). */
function arrow(g, x, y, time) {
  const b = Math.sin(time * 5) * 4;
  blob(g, rng(9), [[x - 5, y - 19 + b], [x + 5, y - 19 + b], [x + 4, y - 9 + b], [x + 12, y - 10 + b], [x, y + 5 + b], [x - 11, y - 9 + b], [x - 4, y - 9 + b]],
    '#c9923f', { width: 2.8, amp: 0.8, shade: 0.4, gap: 3 });
}

/** Tên NPC: bảng ván đóng hai đinh, có mũi tên chỉ xuống đầu. NPC mới cũng dùng hàm này. */
export function drawNpcTag(g, x, y, name, time) {
  stamp(g, x, y - 24, `npc|${name}`, [[name, 17, '#f0d9a0']], 15, (t, w, h) => {
    const r = rng(23);
    plank(t, r, w, h, '#543a22');
    for (const px of [7, w - 7]) blob(t, r, oval(px, h / 2, 2.4, 2.4, 7), '#8a8270', { width: 1.6, shade: 0 });
  });
  arrow(g, x, y, time);
}

/** Lời nói: mảnh giấy cũ xé mép, đuôi nhọn chỉ xuống người nói. */
export function drawSpeech(g, x, y, text) {
  stamp(g, x, y - 10, `noi|${text}`, [[text, 16, INK]], 14, (t, w, h) => {
    const r = rng(5), m = w / 2;
    blob(t, r, [[0, 2], [w * 0.3, -2], [w * 0.62, 1], [w, -1], [w - 3, h * 0.55], [w + 2, h], [m + 10, h - 1], [m - 3, h + 11], [m - 6, h], [w * 0.2, h + 2], [-2, h - 1], [2, h * 0.4]],
      '#d6c595', { width: 2.8, amp: 1.3, shade: 0.12, gap: 3.5 });
    for (const [px, py] of [[5, 6], [w - 17, h - 5]]) line(t, [[px, py], [px + 11, py - 3]], r, 0.9, 'rgba(40,24,10,.6)');
  });
}

/** Bảng tên thuyền (của ai). Có detail thì thêm dòng chỉ số và mũi tên: thuyền mình đang lên được. */
export function drawBoatTag(g, x, y, title, detail, time) {
  const rows = [[title, detail ? 17 : 14, '#f0d9a0']];
  if (detail) rows.push([detail, 14, '#c9bd98']);
  stamp(g, x, detail ? y - 24 : y, `thuyen|${title}|${detail ?? ''}`, rows, detail ? 16 : 12, (t, w, h) => {
    const r = rng(34);
    plank(t, r, w, h, '#34261a');
    for (const px of [6, w - 6]) blob(t, r, oval(px, 7, 2.2, 2.2, 7), '#8a8270', { width: 1.5, shade: 0 });
  });
  if (detail) arrow(g, x, y, time);
}
