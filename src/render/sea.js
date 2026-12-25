// Biển: ô sóng vẽ sẵn rồi lát lặp (rất nhẹ cho điện thoại), sóng lớn, bọt vỗ bờ, gió và bóng tối ngoài khơi.
import { INK, rng, rough, trace, line } from './ink.js';
import { coastPoint, landsOf } from '../world/hubIsland.js';
import { wavesAt, offshore, floatPose } from '../world/sea.js';

const TILE_W = 600, TILE_H = 480;            // ô sóng nhỏ (đơn vị thế giới)
const CREST_W = 640, SLICE = 320;            // đoạn sống sóng lớn: lặp mỗi 640, ghép từng lát 320
const BACK = 190, FRONT = 270;               // phần sau lưng và phần bóng phía trước sống sóng

function sheet(w, h, res, paint) {
  const c = document.createElement('canvas');
  c.width = Math.ceil(w * res); c.height = Math.ceil(h * res);
  const g = c.getContext('2d');
  g.scale(res, res);
  g.lineCap = g.lineJoin = 'round';
  paint(g);
  return c;
}

/** Nét vẽ trong ô lặp: chép sang cả các mép để ghép không lộ đường nối. */
function wrapped(g, x, y, draw) {
  for (const ox of [-TILE_W, 0, TILE_W]) {
    for (const oy of [-TILE_H, 0, TILE_H]) {
      g.save(); g.translate(x + ox, y + oy); draw(); g.restore();
    }
  }
}

function stroke(g, color, width, path) {
  g.strokeStyle = color; g.lineWidth = width;
  g.beginPath(); path(); g.stroke();
}

/** Gợn thường: bụng tối + sống sáng mảnh. */
const ripples = (res) => sheet(TILE_W, TILE_H, res, (g) => {
  g.fillStyle = '#10252f';
  g.fillRect(0, 0, TILE_W, TILE_H);
  const r = rng(11);
  for (let row = 0; row < 6; row++) {
    for (let col = 0; col < 4; col++) {
      const x = col * 150 + (row % 2) * 75 + r() * 60, y = row * 80 + r() * 36, k = 0.8 + r() * 0.6;
      wrapped(g, x, y, () => {
        const wave = (dy) => () => {
          g.moveTo(0, dy);
          g.quadraticCurveTo(18 * k, -15 * k + dy, 34 * k, dy - 2);
          g.quadraticCurveTo(48 * k, 9 * k + dy, 68 * k, dy - 3);
        };
        stroke(g, 'rgba(2,8,13,.7)', 6, wave(5));
        stroke(g, 'rgba(132,176,168,.34)', 2.4, wave(0));
      });
    }
  }
});

/** Sóng nhọn bạc đầu: chỉ hiện rõ khi ra xa bờ. */
const whitecaps = (res) => sheet(TILE_W, TILE_H, res, (g) => {
  const r = rng(29);
  for (let i = 0; i < 11; i++) {
    const x = (i % 3) * 200 + r() * 150, y = (i / 11) * TILE_H + r() * 40, k = 0.8 + r() * 0.7;
    wrapped(g, x, y, () => {
      g.fillStyle = 'rgba(1,6,11,.55)';
      g.beginPath();
      g.moveTo(-50 * k, 12 * k); g.quadraticCurveTo(-8 * k, 4 * k, 4 * k, -28 * k);
      g.quadraticCurveTo(16 * k, 0, 56 * k, 14 * k); g.quadraticCurveTo(0, 28 * k, -50 * k, 12 * k);
      g.fill();
      stroke(g, 'rgba(184,214,202,.6)', 3.2, () => {
        g.moveTo(-24 * k, 2 * k); g.quadraticCurveTo(-4 * k, -6 * k, 4 * k, -28 * k);
        g.quadraticCurveTo(12 * k, -14 * k, 22 * k, -10 * k);
        g.quadraticCurveTo(14 * k, -12 * k, 13 * k, -4 * k);
      });
      for (let j = 0; j < 4; j++) {
        g.fillStyle = 'rgba(200,222,212,.55)';
        g.beginPath(); g.arc((8 + r() * 26) * k, (-26 + r() * 14) * k, 1.4 + r() * 1.6, 0, 7); g.fill();
      }
    });
  }
});

/** Một đoạn sóng lớn nhìn từ trên: lưng sóng sáng dần → đầu bạc cuộn → vách tối → bóng trũng phía trước. */
const crest = (res) => sheet(CREST_W, BACK + FRONT, res, (g) => {
  const r = rng(77), w = (x) => Math.sin((x / CREST_W) * Math.PI * 2) * 22 + Math.sin((x / CREST_W) * Math.PI * 8) * 9;
  const edge = (dy) => Array.from({ length: CREST_W / 20 + 1 }, (_, i) => [i * 20, BACK + w(i * 20) + dy]);
  const band = (top, bottom, stops) => {
    const grad = g.createLinearGradient(0, BACK + top, 0, BACK + bottom);
    for (const [at, color] of stops) grad.addColorStop(at, color);
    g.fillStyle = grad;
    trace(g, [...edge(top), ...edge(bottom).reverse()]); g.fill();
  };
  band(-160, 0, [[0, 'rgba(58,110,112,0)'], [0.65, 'rgba(58,110,112,.55)'], [1, 'rgba(116,164,152,.85)']]);
  band(0, 95, [[0, 'rgba(8,34,42,.97)'], [0.5, 'rgba(2,13,20,.95)'], [1, 'rgba(1,7,12,.75)']]);
  band(95, 235, [[0, 'rgba(1,7,12,.75)'], [1, 'rgba(1,7,12,0)']]);
  // nét chải trên lưng sóng và gạch mực trên vách
  for (let i = 0; i < 70; i++) {
    const x = r() * CREST_W, back = i < 34, y = BACK + w(x) + (back ? -20 - r() * 100 : 16 + r() * 62);
    const len = 20 + r() * 40;
    for (const ox of [-CREST_W, 0, CREST_W]) {
      stroke(g, back ? 'rgba(150,190,180,.3)' : 'rgba(96,140,138,.34)', back ? 2.2 : 1.8, () => {
        g.moveTo(x + ox, y);
        g.quadraticCurveTo(x + ox + len * 0.5, y + (back ? -9 : 7), x + ox + len, y + (back ? 2 : 14));
      });
    }
  }
  // đầu sóng: từng cụm bọt dày mỏng khác nhau, đứt quãng, có móc cuộn to nhỏ không đều
  for (const [from, to, thick] of [[8, 205, 1.5], [232, 318, 0.6], [350, 520, 1.15], [548, 628, 0.45]]) {
    const n = Math.round((to - from) / 17);
    const side = (dy) => Array.from({ length: n + 1 }, (_, i) => {
      const x = from + ((to - from) * i) / n, taper = Math.sin((i / n) * Math.PI);   // hai đầu cụm vuốt nhọn
      return [x, BACK + w(x) + dy(taper, i)];
    });
    const foam = side((k) => -4 - (10 + r() * 22) * k * thick);
    const lip = side((k, i) => 6 + (i % 2 ? r() * 24 : r() * 6) * k * thick);
    g.fillStyle = '#b9d0c5';
    trace(g, [...foam, ...lip.slice().reverse()]); g.fill();
    stroke(g, INK, 4.5, () => lip.forEach(([x, y], i) => (i ? g.lineTo(x, y + 2) : g.moveTo(x, y + 2))));
    stroke(g, '#e6f0e6', 2.6, () => foam.forEach(([x, y], i) => (i ? g.lineTo(x, y + 4) : g.moveTo(x, y + 4))));
    for (let x = from + 30 + r() * 30; x < to - 16; x += 40 + r() * 75) {
      const y = BACK + w(x) + 8, k = (0.5 + r() * 1.1) * thick;
      const hook = () => {
        g.moveTo(x - 24 * k, y - 14 * k);
        g.quadraticCurveTo(x + 10 * k, y - 8, x + 3 * k, y + 26 * k);
        g.quadraticCurveTo(x - 7 * k, y + 36 * k, x - 12 * k, y + 21 * k);
      };
      stroke(g, INK, 10 * k + 2, hook);
      stroke(g, '#dbe8dc', 6 * k, hook);
    }
  }
  for (let i = 0; i < 150; i++) {                                     // bụi nước
    const x = 8 + r() * (CREST_W - 16), y = BACK + w(x) - 52 + r() * 110;
    g.fillStyle = `rgba(214,232,220,${0.25 + r() * 0.5})`;
    g.beginPath(); g.arc(x, y, 1 + r() * 2.6, 0, 7); g.fill();
  }
});

/** Viền tối quanh màn hình khi ra khơi (vẽ sẵn một lần, kéo giãn). */
const gloom = () => sheet(256, 256, 1, (g) => {
  const grad = g.createRadialGradient(128, 128, 40, 128, 128, 182);
  grad.addColorStop(0, 'rgba(2,6,14,0)');
  grad.addColorStop(0.6, 'rgba(2,6,14,.4)');
  grad.addColorStop(1, 'rgba(2,6,14,.92)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 256, 256);
});

export function createSea(res) {
  let art = null, surf = null;
  const build = () => ({ ripples: ripples(res), caps: whitecaps(res), crest: crest(res), gloom: gloom() });

  /** Lát một ô lặp phủ khung nhìn, trôi theo (ox, oy). */
  function tile(g, img, area, ox, oy, alpha = 1) {
    g.globalAlpha = alpha;
    const x0 = Math.floor((area.x0 - ox) / TILE_W) * TILE_W + ox, y0 = Math.floor((area.y0 - oy) / TILE_H) * TILE_H + oy;
    for (let y = y0; y < area.y1; y += TILE_H) {
      for (let x = x0; x < area.x1; x += TILE_W) g.drawImage(img, x, y, TILE_W + 1, TILE_H + 1);
    }
    g.globalAlpha = 1;
  }

  /** Nền biển: một lớp đục + sóng bạc đầu khi ra xa. area = khung nhìn theo toạ độ thế giới. */
  function drawWater(g, area, time, off) {
    art ??= build();
    const sway = Math.sin(time * 0.9);
    tile(g, art.ripples, area, time * 26 + sway * 20, time * 17);
    if (off > 0.02) tile(g, art.caps, area, time * 74, time * 50 + sway * 26, off);
  }

  /** Sóng lớn lướt qua khung nhìn. */
  function drawBigWaves(g, map, area, time) {
    art ??= build();
    const cx = map.center.x, cy = map.center.y;
    const corners = [[area.x0, area.y0], [area.x1, area.y0], [area.x0, area.y1], [area.x1, area.y1]];
    for (const w of wavesAt(time)) {
      // hệ trục của sóng: t chạy dọc sống sóng, u theo hướng sóng đi
      const us = corners.map(([x, y]) => (x - cx) * w.dx + (y - cy) * w.dy - w.front);
      if (Math.max(...us) < -BACK * 1.4 || Math.min(...us) > FRONT * 1.4) continue;
      const ts = corners.map(([x, y]) => -(x - cx) * w.dy + (y - cy) * w.dx);
      const wide = 0.7 + w.height * 0.45;                    // sóng cao thì dày
      for (let i = Math.floor(Math.min(...ts) / SLICE); i <= Math.floor(Math.max(...ts) / SLICE); i++) {
        const t = (i + 0.5) * SLICE;
        const px = cx + w.dx * w.front - w.dy * t, py = cy + w.dy * w.front + w.dx * t;
        const alpha = offshore(map, px, py) * Math.min(1, w.height);
        if (alpha < 0.03) continue;
        const half = ((i % 2) + 2) % 2;
        g.save();
        g.globalAlpha = alpha;
        g.translate(px, py);
        g.rotate(Math.atan2(w.dy, w.dx) - Math.PI / 2);      // trục y của ô = hướng sóng đi
        g.scale(-1, wide);
        g.drawImage(art.crest, half * SLICE * res, 0, SLICE * res, (BACK + FRONT) * res,
          -SLICE / 2, -BACK, SLICE + 1.5, BACK + FRONT);
        g.restore();
      }
    }
  }

  /** Vành bọt quanh bờ: ba lớp thay nhau dâng vào rồi tan. */
  function drawSurf(g, map, time) {
    surf ??= landsOf(map).map((land) => ({ land, path: rough(Array.from({ length: 150 }, (_, j) => {
      const p = coastPoint((j / 150) * Math.PI * 2, 1, land === map ? undefined : land);
      return [p.x, p.y];
    }), rng(7), 5) }));
    for (const { land, path } of surf) for (let i = 0; i < 3; i++) {
      const { x, y } = land.center;
      const k = (time * 0.22 + i / 3) % 1;                   // 0 = ngoài xa, 1 = đập vào bờ
      const scale = 1.2 - k * 0.145;
      g.save();
      g.translate(x, y + 26);
      g.scale(scale, scale);
      g.translate(-x, -y);
      g.setLineDash(i % 2 ? [90, 34, 24, 34] : [150, 50, 40, 26]);
      g.lineDashOffset = i * 97 + time * 9;
      trace(g, path);
      g.strokeStyle = `rgba(3,12,18,${0.45 * k})`; g.lineWidth = 17; g.stroke();
      g.strokeStyle = `rgba(184,214,202,${Math.sin(k * Math.PI) * 0.5 + k * 0.2})`; g.lineWidth = 2 + k * 6; g.stroke();
      g.restore();
    }
    g.setLineDash([]);
  }

  /** Nước bắn quanh vật nổi khi sóng đập vào. */
  function drawSpray(g, map, x, y, time) {
    const s = floatPose(map, x, y, time);
    if (s.h < 0.25) return;
    const r = rng(17), power = Math.min(1, (s.h - 0.25) * 1.6);
    g.save();
    g.lineCap = 'round';
    for (let i = 0; i < 26; i++) {
      const a = r() * Math.PI * 2, k = (time * 1.5 + r()) % 1;
      const px = x + Math.cos(a) * (70 + k * 60), py = y + Math.sin(a) * (34 + k * 30) - Math.sin(k * Math.PI) * (26 + r() * 40);
      g.fillStyle = `rgba(214,232,220,${power * (1 - k)})`;
      g.beginPath(); g.arc(px, py - s.lift * 0.4, 2 + r() * 4, 0, 7); g.fill();
    }
    for (const side of [-1, 1]) {                                        // vệt bọt ôm hai mạn
      line(g, [[x + side * 98, y + 6 - s.lift], [x + side * 62, y + 40 - s.lift], [x + side * 10, y + 52 - s.lift]],
        rng(23), 7 * power, `rgba(208,228,216,${power * 0.8})`, 4);
    }
    g.restore();
  }

  /** Lớp phủ theo màn hình: tối viền + gió tạt khi ở ngoài khơi. */
  function drawMood(g, w, h, time, off) {
    if (off < 0.02) return;
    art ??= build();
    g.globalAlpha = off * (0.8 + 0.08 * Math.sin(time * 0.6));
    g.drawImage(art.gloom, 0, 0, w, h);
    g.globalAlpha = 1;
    const r = rng(91);
    g.lineCap = 'round'; g.lineWidth = 1.5;
    g.strokeStyle = `rgba(190,212,206,${off * 0.22})`;
    g.beginPath();
    for (let i = 0; i < 18; i++) {
      const speed = 420 + r() * 380, len = 30 + r() * 60;
      const x = ((r() * w + time * speed) % (w + 200)) - 100, y = ((r() * h + time * speed * 0.45) % (h + 100)) - 50;
      g.moveTo(x, y); g.lineTo(x + len, y + len * 0.45);
    }
    g.stroke();
  }

  return { drawWater, drawBigWaves, drawSurf, drawSpray, drawMood, reset: () => { art = null; } };
}

/** Rung camera khi sóng đập trúng người chơi. */
export const waveShake = (map, x, y, time) => {
  const h = Math.max(0, floatPose(map, x, y, time).h - 0.45);
  return { x: Math.sin(time * 31) * h * 7, y: Math.sin(time * 27 + 1) * h * 5 };
};
