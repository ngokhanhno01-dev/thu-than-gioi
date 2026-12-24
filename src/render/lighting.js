// Ánh sáng: bóng tối xanh đen, lỗ sáng mềm, nhuộm ấm bằng 'soft-light' để nét mực không bị bạc màu.
const SCALE = 0.5;       // lớp bóng tối vẽ nửa độ phân giải cho nhẹ GPU

function radial(ctx, x, y, r, stops) {
  const grad = ctx.createRadialGradient(x, y, 0, x, y, r);
  for (const [at, color] of stops) grad.addColorStop(at, color);
  ctx.fillStyle = grad;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
}

export function createLighting() {
  const dark = document.createElement('canvas');
  const dg = dark.getContext('2d');
  let view = { w: 1, h: 1 };

  function resize(w, h) {
    view = { w, h };
    dark.width = Math.max(1, Math.round(w * SCALE));
    dark.height = Math.max(1, Math.round(h * SCALE));
  }

  /** lights: toạ độ màn hình {x, y, r}. duskness 0..1 = độ ám cam lúc hoàng hôn. */
  function draw(g, lights, darkness, duskness) {
    const { w, h } = view;
    g.save();
    if (duskness > 0.01) {
      g.globalCompositeOperation = 'multiply';
      g.fillStyle = `rgba(190,96,82,${duskness * 0.55})`;
      g.fillRect(0, 0, w, h);
    }
    if (darkness > 0.01) {
      dg.globalCompositeOperation = 'source-over';
      dg.clearRect(0, 0, dark.width, dark.height);
      dg.fillStyle = `rgba(5,9,28,${Math.min(0.95, darkness * 1.04)})`;
      dg.fillRect(0, 0, dark.width, dark.height);
      dg.globalCompositeOperation = 'destination-out';
      for (const l of lights) {
        radial(dg, l.x * SCALE, l.y * SCALE, l.r * 1.12 * SCALE, [
          [0, 'rgba(0,0,0,1)'], [0.45, 'rgba(0,0,0,.96)'], [0.66, 'rgba(0,0,0,.7)'],
          [0.82, 'rgba(0,0,0,.3)'], [1, 'rgba(0,0,0,0)'],
        ]);
      }
      g.globalCompositeOperation = 'source-over';
      g.drawImage(dark, 0, 0, w, h);
    }
    g.globalCompositeOperation = 'soft-light';
    const warm = 0.15 + darkness * 0.5;
    for (const l of lights) radial(g, l.x, l.y, l.r, [[0, `rgba(255,158,46,${warm})`], [0.6, `rgba(255,112,24,${warm * 0.6})`], [1, 'rgba(255,90,10,0)']]);
    g.globalCompositeOperation = 'source-over';
    g.restore();
  }

  return { resize, draw };
}
