// Nhãn trong game kiểu nét mực: tên, NPC, lời nói, thông tin thuyền.
// Cỡ tính theo pixel màn hình nên luôn đọc được dù camera xa. Mỗi nhãn vẽ một lần rồi lưu đệm.
import { INK, rng, blob } from './ink.js';

const RES = 2;                                   // vẽ gấp đôi cho nét chữ sắc
const PAD = 6;                                   // chừa mép cho viền mực
const cache = new Map();
export const clearLabelCache = () => cache.clear();
const font = (size) => `${size}px "Patrick Hand", cursive`;
let ruler = null;

/** rows: [chữ, cỡ, màu]. Chữ nổi viền mực, không nền không khung; (x,y) là giữa đáy trên màn hình. */
function stamp(g, x, y, rows) {
  const key = rows.join('|');
  let c = cache.get(key);
  if (!c) {
    ruler ??= document.createElement('canvas').getContext('2d');
    const w = Math.ceil(Math.max(...rows.map(([text, size]) => { ruler.font = font(size); return ruler.measureText(text).width; })));
    const h = rows.reduce((sum, [, size]) => sum + size + 3, 0) + 2;
    const img = Object.assign(document.createElement('canvas'), { width: (w + PAD * 2) * RES, height: (h + PAD * 2) * RES });
    const t = img.getContext('2d');
    t.scale(RES, RES);
    t.translate(PAD, PAD);
    t.textAlign = 'center'; t.textBaseline = 'middle'; t.lineJoin = 'round';
    let top = 1;
    for (const [text, size, color] of rows) {
      const cx = w / 2, cy = top + size / 2 + 1;
      t.font = font(size);
      t.strokeStyle = INK; t.lineWidth = 3.6;
      t.strokeText(text, cx + 0.8, cy + 1.4);                  // nét phác lệch làm bóng
      t.strokeText(text, cx, cy);
      t.fillStyle = color; t.fillText(text, cx, cy);
      top += size + 3;
    }
    cache.set(key, (c = { img, w, h }));
  }
  g.drawImage(c.img, Math.round(x - c.w / 2 - PAD), Math.round(y - c.h - PAD), c.w + PAD * 2, c.h + PAD * 2);
}

/** Tên người chơi. */
export function drawNameTag(g, x, y, name) {
  stamp(g, x, y, [[name, 15, '#eadfbd']]);
}

/** Mũi tên nhấp nhô, mũi nhọn chỉ xuống quanh điểm (x,y). */
function arrow(g, x, y, time) {
  const b = Math.sin(time * 5) * 4;
  blob(g, rng(9), [[x - 5, y - 19 + b], [x + 5, y - 19 + b], [x + 4, y - 9 + b], [x + 12, y - 10 + b], [x, y + 5 + b], [x - 11, y - 9 + b], [x - 4, y - 9 + b]],
    '#c9923f', { width: 2.8, amp: 0.8, shade: 0.4, gap: 3 });
}

/** Tên NPC, có mũi tên chỉ xuống đầu. NPC mới cũng dùng hàm này. */
export function drawNpcTag(g, x, y, name, time) {
  stamp(g, x, y - 22, [[name, 17, '#f0c76e']]);
  arrow(g, x, y, time);
}

/** Lời nói nổi trên đầu người nói. */
export function drawSpeech(g, x, y, text) {
  stamp(g, x, y - 6, [[text, 16, '#ffffff']]);
}

/** Tên thuyền (của ai). Có detail thì thêm dòng chỉ số và mũi tên: thuyền mình đang lên được. */
export function drawBoatTag(g, x, y, title, detail, time) {
  const rows = [[title, detail ? 17 : 14, '#f0d9a0']];
  if (detail) rows.push([detail, 14, '#c9bd98']);
  stamp(g, x, detail ? y - 22 : y, rows);
  if (detail) arrow(g, x, y, time);
}
