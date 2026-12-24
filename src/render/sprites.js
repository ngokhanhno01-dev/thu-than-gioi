// Hình vẽ placeholder bằng Canvas. Khi có sprite sheet thật, chỉ cần thay file này.
import { INK } from './ground.js';

function shape(g, fill, draw, width = 4) {
  g.beginPath(); draw();
  g.fillStyle = fill; g.fill();
  g.lineWidth = width; g.strokeStyle = INK; g.lineJoin = 'round'; g.stroke();
}
const ellipse = (g, fill, x, y, rx, ry, w) => shape(g, fill, () => g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2), w);
const rect = (g, fill, x, y, w, h, r = 3) => shape(g, fill, () => g.roundRect(x, y, w, h, r));

function shadow(g, rx) {
  g.fillStyle = 'rgba(10,6,2,.38)';
  g.beginPath(); g.ellipse(0, 2, rx, rx * 0.4, 0, 0, 7); g.fill();
}

/** Nhân vật 4 hướng. kind: 'player' | 'guard'. Gốc tọa độ ở bàn chân. */
export function drawCharacter(g, c, kind) {
  const guard = kind === 'guard';
  const side = c.facing === 'left' || c.facing === 'right';
  const back = c.facing === 'up';
  const swing = c.moving ? Math.sin(c.walk) : 0;
  const bob = c.moving ? Math.abs(Math.cos(c.walk)) * 3 : 0;

  g.save();
  g.translate(c.x, c.y);
  shadow(g, 22);
  if (c.facing === 'left') g.scale(-1, 1);

  const gap = side ? 3 : 9;
  rect(g, '#2e241c', -gap - 5 + swing * 7, -15 - Math.max(0, swing) * 4, 10, 16);
  rect(g, '#2e241c', gap - 5 - swing * 7, -15 - Math.max(0, -swing) * 4, 10, 16);
  g.translate(0, -bob);

  const spear = () => {                         // giáo của lính
    rect(g, '#7a5330', 18, -72, 6, 70);
    shape(g, '#cfd3d6', () => { g.moveTo(21, -94); g.lineTo(30, -70); g.lineTo(12, -70); g.closePath(); });
  };
  if (guard && back) spear();

  const coat = guard ? '#5c2d2a' : '#2f5d62';
  const shade = guard ? '#421e1c' : '#214347';
  shape(g, coat, () => { g.moveTo(-13, -46); g.lineTo(13, -46); g.lineTo(19, -11); g.lineTo(-19, -11); g.closePath(); });
  g.fillStyle = shade;                          // nửa thân tối → tương phản sáng/bóng
  g.beginPath(); g.moveTo(3, -44); g.lineTo(11, -44); g.lineTo(16, -13); g.lineTo(3, -13); g.fill();
  rect(g, '#2a1b10', -16, -26, 32, 6, 2);

  if (!back) rect(g, '#d9a877', side ? 4 : -21, -40 + swing * 3, 8, 14, 4);
  if (!side && !back) rect(g, '#d9a877', 13, -40 - swing * 3, 8, 14, 4);

  ellipse(g, '#e7bd8c', 0, -60, 18, 17);        // đầu
  if (back) ellipse(g, guard ? '#3b2b1d' : '#241710', 0, -60, 17, 16);
  else {
    const eyes = side ? [9] : [-7, 7];
    for (const x of eyes) { ellipse(g, '#fff8e6', x, -59, 4.5, 5.5, 2.5); ellipse(g, INK, x + (side ? 1.5 : 0), -58, 1.8, 2.4, 1); }
    g.beginPath(); g.moveTo(side ? 6 : -5, -49); g.lineTo(side ? 13 : 5, -49);
    g.lineWidth = 2.5; g.strokeStyle = INK; g.stroke();
  }
  if (guard) {                                  // mũ sắt
    shape(g, '#7b8288', () => { g.ellipse(0, -65, 20, 17, 0, Math.PI, 0); g.closePath(); });
    rect(g, '#555c63', -22, -68, 44, 7);
    rect(g, '#b23a2e', -3, -90, 6, 10, 3);
  } else {                                      // tóc bù xù
    shape(g, '#241710', () => {
      g.moveTo(-20, -62);
      for (const [x, y] of [[-23, -78], [-10, -73], [-4, -88], [5, -74], [17, -82], [15, -69], [21, -62], [0, -68]]) g.lineTo(x, y);
      g.closePath();
    });
  }
  if (guard && !back) spear();
  g.restore();
}

export function drawProp(g, p, time) {
  g.save();
  g.translate(p.x, p.y);
  if (p.type === 'stone') {
    shadow(g, 26);
    shape(g, '#7d7667', () => { g.moveTo(-18, 2); g.lineTo(-14, -56); g.lineTo(-3, -68); g.lineTo(14, -54); g.lineTo(18, 2); g.closePath(); }, 5);
    g.fillStyle = '#57524a'; g.beginPath(); g.moveTo(2, -60); g.lineTo(12, -52); g.lineTo(15, -1); g.lineTo(4, -1); g.fill();
    g.strokeStyle = `rgba(255,190,90,${0.55 + 0.35 * Math.sin(time * 2 + p.x)})`; g.lineWidth = 3.5;
    g.beginPath(); g.moveTo(-7, -46); g.lineTo(3, -36); g.lineTo(-7, -28); g.lineTo(3, -18); g.stroke();
  } else if (p.type === 'lantern') {
    shadow(g, 14);
    rect(g, '#4a3322', -5, -48, 10, 50);
    rect(g, '#2b2119', -13, -70, 26, 26, 5);
    ellipse(g, `hsl(38 100% ${62 + Math.sin(time * 9 + p.x) * 5}%)`, 0, -57, 7, 9, 3);
    shape(g, '#2b2119', () => { g.moveTo(-17, -68); g.lineTo(0, -82); g.lineTo(17, -68); g.closePath(); });
  } else if (p.type === 'sign') {
    shadow(g, 30);
    rect(g, '#5a3d26', -5, -30, 10, 32);
    rect(g, '#9a7044', -66, -62, 132, 34, 6);
    g.fillStyle = INK; g.font = 'bold 15px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(p.label, 0, -45, 122);
  }
  g.restore();
}

export function drawSpeech(g, c, text) {
  g.save();
  g.font = 'bold 15px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  const w = g.measureText(text).width + 22;
  rect(g, '#f3e7c9', c.x - w / 2, c.y - 134, w, 30, 9);
  g.fillStyle = INK; g.fillText(text, c.x, c.y - 119);
  g.restore();
}
