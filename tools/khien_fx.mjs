// Xuất hiệu ứng khiên từ pixelfx (MIT): node tools/khien_fx.mjs <thư mục pixelfx>
// assets/fx/khien.png: 4 hàng (lành, nứt nhẹ, nứt nhiều, sắp vỡ) x 12 khung xoay; ô 88x84, tâm chân (44,68)
// assets/fx/vokhien.png: 13 khung khiên vỡ; ô 112x104, tâm chân (56,76)
import { writeFileSync } from "node:fs";
import { resolve, join } from "node:path";
import { pathToFileURL } from "node:url";

const goc = resolve(process.argv[2]), nap = (f) => import(pathToFileURL(join(goc, f)).href);
const { renderFrames } = await nap("tools/lib/fxlib.mjs");
const { encodePNG } = await nap("tools/lib/png.mjs");
const { Rng, sparkle, fit, WHITE, TAU } = await nap("src/core/index.js");
const { fractures, drawFractures } = await nap("src/fx/ice/_lib.js");
const khien = await nap("src/fx/holy/divine-shield.js");

const XANH = ["#0d1b3d", "#173a6e", "#2166a8", "#35a0dc", "#6fd0f5", "#b8efff", "#e6fbff", "#ffffff"];
const R0 = 24, CY = -22, C = fit(XANH, 8); // C: bảng màu đã đổi sang dạng số mà pixelfx vẽ được
// vết nứt: mỗi mức thêm điểm va và dài hơn
const trong = (x, y) => Math.hypot(x, y - CY) < R0 - 1;
const diem = [[-9, -31], [10, -17], [-3, -9]];
const nut = diem.map(([x, y], i) => fractures(new Rng(11 + i), trong, x, y, 4, { len: 12, fork: 0.08 }));
function veNut(p, muc) {
  for (let i = 0; i < muc; i++) {
    const tam = [7, 10, 14][muc - 1];
    // nền tối lệch 1px để vết nứt trắng nổi trên nền sáng
    drawFractures(p, nut[i], tam, [C[1], C[1], C[1]], { oy: 1, hot: false });
    drawFractures(p, nut[i], tam, [WHITE, WHITE, WHITE], { hot: false });
  }
}

function ve(meta, draw) {
  return renderFrames({ meta, mod: { meta, draw } }, { bg: "none", actor: false });
}
function ghep(hang) {
  const { w, h } = hang[0], cot = hang[0].frames.length, out = new Uint8ClampedArray(w * cot * h * hang.length * 4);
  hang.forEach((r, j) => r.frames.forEach((f, i) => {
    for (let y = 0; y < h; y++) out.set(f.clear.subarray(y * w * 4, (y + 1) * w * 4), ((j * h + y) * w * cot + i * w) * 4);
  }));
  return encodePNG(w * cot, h * hang.length, out);
}

const hang = [0, 1, 2, 3].map((muc) =>
  ve({ size: [88, 84], origin: [44, 68], duration: 2.4, fps: 5, loop: true, options: { ...khien.meta.options, palette: XANH, radius: R0 } },
    (p, t, o) => { khien.draw(p, t, o); veNut(p, muc); }));
writeFileSync("assets/fx/khien.png", ghep(hang));

// vỡ: loé trắng rồi mảnh văng ra, rơi và nhỏ dần
const R = new Rng(5), manh = [];
for (const [r0, r1, n] of [[0, 13, 6], [13, R0, 12]])
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU, b = ((i + 1) / n) * TAU, q = [[r0, a], [r1, a], [r1, b], [r0, b]].map(([r, g]) => [Math.cos(g) * r, CY + Math.sin(g) * r]);
    const cx = q.reduce((s, v) => s + v[0], 0) / 4, cy = q.reduce((s, v) => s + v[1], 0) / 4, toc = R.range(40, 85);
    manh.push({ q, cx, cy, vx: (cx / R0) * toc, vy: ((cy - CY) / R0) * toc - R.range(15, 45), c: C[R.int(3, 6)] });
  }
const vo = ve({ size: [112, 104], origin: [56, 76], duration: 0.6, fps: 20, loop: false, options: {} }, (p, t) => {
  if (t < 0.08) {
    p.poly(Array.from({ length: 24 }, (_, i) => [Math.cos((i / 24) * TAU) * R0, CY + Math.sin((i / 24) * TAU) * R0]), t < 0.04 ? WHITE : C[6]);
    if (t >= 0.04) veNut(p, 3);
    return;
  }
  const u = (t - 0.08) / 0.52, s = Math.max(0, 1 - u);
  for (const m of manh) {
    const x = m.cx + m.vx * u * 0.52, y = m.cy + m.vy * u * 0.52 + 70 * (u * 0.52) ** 2;
    const pts = m.q.map(([px, py]) => [x + (px - m.cx) * s * 0.8, y + (py - m.cy) * s * 0.8]);
    if (s > 0.05) p.poly(pts, m.c);
    if (s > 0.3) p.line(pts[1][0], pts[1][1], pts[2][0], pts[2][1], WHITE);
    if (u > 0.3 && u < 0.8 && m.cx > 0) sparkle(p, x, y, 2, WHITE, C[5], 0.4);
  }
});
writeFileSync("assets/fx/vokhien.png", ghep([vo]));
console.log(hang[0].n, vo.n, hang[0].w, hang[0].h, vo.w, vo.h);
