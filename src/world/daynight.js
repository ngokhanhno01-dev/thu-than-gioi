// Chu kỳ Ngày → Hoàng hôn → Đêm. Hàm thuần: nhận thời gian, trả trạng thái.
import { CONFIG } from '../config.js';

const { day, dusk, night, fade, duskDark, nightDark } = CONFIG.dayNight;
export const CYCLE = day + dusk + night;
export const PHASES = [
  { id: 'day',   name: 'Ngày',      start: 0 },
  { id: 'dusk',  name: 'Hoàng hôn', start: day },
  { id: 'night', name: 'Đêm',       start: day + dusk },
];

const lerp = (a, b, t) => a + (b - a) * Math.max(0, Math.min(1, t));

export function dayNightAt(time) {
  const t = ((time % CYCLE) + CYCLE) % CYCLE;
  let phase = PHASES[0], darkness = 0;
  if (t >= day + dusk) {
    phase = PHASES[2];
    const n = t - day - dusk;
    darkness = n > night - fade
      ? lerp(nightDark, 0, (n - (night - fade)) / fade)   // bình minh
      : lerp(duskDark, nightDark, n / fade);
  } else if (t >= day) {
    phase = PHASES[1];
    darkness = duskDark;
  } else if (t > day - fade) {
    darkness = lerp(0, duskDark, (t - (day - fade)) / fade);
  }
  return { phase, darkness, dayNumber: Math.floor(time / CYCLE) + 1, progress: t / CYCLE };
}

/** Thời điểm bắt đầu pha kế tiếp (dùng cho nút thử nghiệm "Đổi giờ"). */
export function nextPhaseTime(time) {
  const base = Math.floor(time / CYCLE) * CYCLE;
  const next = PHASES.find((p) => base + p.start > time + 0.001);
  return next ? base + next.start : base + CYCLE;
}

// Tên buổi hiện dưới mini map: [giây bắt đầu trong chu kỳ, tên].
const PERIODS = [
  [0, 'Bình minh'], [75, 'Sáng'], [175, 'Trưa'], [275, 'Chiều'], [day, 'Hoàng hôn'],
  [day + dusk, 'Tối'], [day + dusk + 100, 'Đêm khuya'], [CYCLE - fade, 'Rạng sáng'],
];

export function periodAt(time) {
  const t = ((time % CYCLE) + CYCLE) % CYCLE;
  return PERIODS.findLast(([start]) => t >= start)[1];
}
