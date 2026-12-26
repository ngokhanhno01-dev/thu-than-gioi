// Nhãn trong game kiểu nét mực: tên, NPC, lời nói, thông tin thuyền.
// Cỡ tính theo pixel màn hình nên luôn đọc được dù camera xa. Mỗi nhãn vẽ một lần rồi lưu đệm.
import { INK, rng, blob } from './ink.js';

const RES = 2;                                   // vẽ gấp đôi cho nét chữ sắc
const PAD = 6;                                   // chừa mép cho viền mực
const TRACK = 0.6;                               // thưa chữ một chút cho viền khỏi dính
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
    // Đặt từng chữ, mỗi chữ xê và nghiêng một chút như viết tay bằng bút mực.
    const lines = rows.map(([text, size, color]) => {
      ruler.font = font(size);
      const letters = [...text.normalize('NFC')].map((ch) => [ch, ruler.measureText(ch).width]);
      return { size, color, letters, width: letters.reduce((sum, [, w]) => sum + w + TRACK, 0) };
    });
    const w = Math.ceil(Math.max(...lines.map((l) => l.width)));
    const h = rows.reduce((sum, [, size]) => sum + size + 3, 0) + 2;
    const img = Object.assign(document.createElement('canvas'), { width: (w + PAD * 2) * RES, height: (h + PAD * 2) * RES });
    const t = img.getContext('2d');
    t.scale(RES, RES);
    t.translate(PAD, PAD);
    t.textAlign = 'center'; t.textBaseline = 'middle'; t.lineJoin = t.lineCap = 'round';
    const r = rng(41);
    let top = 1;
    for (const { size, color, letters, width } of lines) {
      let x = (w - width) / 2;
      const placed = letters.map(([ch, cw]) => {
        const at = [ch, x + cw / 2, top + size / 2 + 1 + (r() - 0.5) * 1.6, (r() - 0.5) * 0.14];
        x += cw + TRACK;
        return at;
      });
      t.font = font(size);
      const each = (paint) => {
        for (const [ch, cx, cy, turn] of placed) { t.save(); t.translate(cx, cy); t.rotate(turn); paint(ch); t.restore(); }
      };
      // viền mực vẽ hết trước rồi mới tô chữ, để viền chữ sau không lấn chữ trước
      each((ch) => {
        t.strokeStyle = INK;
        t.lineWidth = 3.8; t.strokeText(ch, 0, 0);
        t.lineWidth = 2.2; t.strokeText(ch, 1, 1.8);             // nét phác lệch: viền dày mỏng không đều
      });
      each((ch) => { t.fillStyle = color; t.fillText(ch, 0, 0); });
      top += size + 3;
    }
    cache.set(key, (c = { img, w, h }));
  }
  // không làm tròn toạ độ: nhân vật trôi mượt, làm tròn thì chữ giật so với người
  g.drawImage(c.img, x - c.w / 2 - PAD, y - c.h - PAD, c.w + PAD * 2, c.h + PAD * 2);
}

/** Tên người chơi; tilt: nghiêng nhẹ theo nhịp chạy. */
export function drawNameTag(g, x, y, name, tilt = 0) {
  g.save();
  g.translate(x, y);
  g.rotate(tilt);
  stamp(g, 0, 0, [[name, 15, '#e6e0cf']]);
  g.restore();
}

/** Mũi tên nhấp nhô, mũi nhọn chỉ xuống quanh điểm (x,y). */
function arrow(g, x, y, time) {
  const b = Math.sin(time * 5) * 4;
  blob(g, rng(9), [[x - 5, y - 19 + b], [x + 5, y - 19 + b], [x + 4, y - 9 + b], [x + 12, y - 10 + b], [x, y + 5 + b], [x - 11, y - 9 + b], [x - 4, y - 9 + b]],
    '#c9923f', { width: 2.8, amp: 0.8, shade: 0.4, gap: 3 });
}

/** Tên NPC; mũi tên chỉ hiện khi NPC này là thứ sẽ tương tác (pointed). NPC mới cũng dùng hàm này. */
export function drawNpcTag(g, x, y, name, time, pointed) {
  if (name) stamp(g, x, y - 22, [[name, 17, '#f0c76e']]);
  if (pointed) arrow(g, x, y, time);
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

/** Mũi tên chỉ xuống món đồ nhặt được. */
export const drawPickArrow = (g, x, y, time) => arrow(g, x, y, time);

/** Số đổi liên tục (máu cá): đệm từng ký tự, không đệm cả chuỗi kẻo đầy bộ nhớ điện thoại. (x,y) là giữa đáy. */
export function drawCount(g, x, y, text) {
  ruler ??= document.createElement('canvas').getContext('2d');
  ruler.font = font(18);
  const letters = [...text].map((ch) => [ch, ruler.measureText(ch).width + 1.5]);
  let left = x - letters.reduce((sum, [, w]) => sum + w, 0) / 2;
  for (const [ch, w] of letters) {
    if (ch !== ' ') stamp(g, left + w / 2, y, [[ch, 18, '#f0e6c8']]);
    left += w;
  }
}

/** Số sát thương nảy lên từ chỗ cá. age: giây từ lúc trúng; phóng to rồi thu lại, bay lên và mờ dần. */
export function drawDamage(g, x, y, value, age) {
  const k = age / DAMAGE_LIFE, pop = 1 + Math.max(0, 1 - age / 0.18) * 0.6;
  g.save();
  g.globalAlpha = Math.min(1, (1 - k) * 2.5);
  g.translate(x, y - k * 40);
  g.scale(pop, pop);
  stamp(g, 0, 0, [[`-${value}`, 24, '#f07a55']]);
  g.restore();
}
export const DAMAGE_LIFE = 0.9;

/** Chữ “+1 …” bay lên khi nhặt. */
export function drawGain(g, x, y, text) {
  stamp(g, x, y, [[text, 17, '#f0d9a0']]);
}
