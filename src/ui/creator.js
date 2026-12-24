// Màn tạo nhân vật: dáng người → tóc và mặt → tên. Xem trước vẽ bằng đúng nét trong game.
import { paintWanderer } from '../render/wanderer.js';
import { HAIR_STYLES, FACES, HAIR_COLORS, normalizeLook } from '../entities/look.js';
import { checkName, suggestName } from '../entities/name.js';
import { paintBackdrop, paintBoard, woodImage, drawEyes, drawFog } from './creatorScene.js';

const KEY = 'character';
const REMEMBER = false;   // đang test: mỗi lần mở game tạo nhân vật lại. Bật true để nhớ nhân vật cũ.

function load() {
  if (!REMEMBER) return { hero: 'nam', look: normalizeLook(), name: '' };
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    if (saved) return { hero: saved.hero === 'nu' ? 'nu' : 'nam', look: normalizeLook(saved.look), name: String(saved.name ?? '') };
    return { hero: localStorage.getItem('hero') === 'nu' ? 'nu' : 'nam', look: normalizeLook(), name: '' };   // bản cũ
  } catch { return { hero: 'nam', look: normalizeLook(), name: '' }; }   // trình duyệt chặn lưu
}

export function showCreator(done) {
  const root = document.getElementById('creator');
  const $ = (id) => root.querySelector(`#${id}`);
  const stage = $('cr-stage'), input = $('cr-name'), error = $('cr-error'), next = $('cr-next'), back = $('cr-back');
  const state = load(), look = state.look;
  let step = 0, open = true;

  const lists = {
    hair: () => HAIR_STYLES[state.hero],
    face: () => FACES,
    color: () => HAIR_COLORS.map((c) => c[0]),
  };

  function refresh() {
    for (const [key, list] of Object.entries(lists)) {
      $(`cr-${key}-name`).textContent = list()[look[key]];
      $(`cr-${key}-count`).textContent = `${look[key] + 1}/${list().length}`;
    }
    portraits();
    $('cr-color-name').style.setProperty('--hair', HAIR_COLORS[look.color][1]);
    for (const b of root.querySelectorAll('[data-hero]')) b.setAttribute('aria-pressed', String(b.dataset.hero === state.hero));
  }

  /** Chân dung trên hai tấm thẻ chọn dáng. */
  function portraits() {
    for (const b of root.querySelectorAll('[data-hero]')) {
      const c = b.querySelector('canvas'), g = c.getContext('2d');
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.clearRect(0, 0, c.width, c.height);
      g.setTransform(1.4, 0, 0, 1.4, c.width / 2, c.height - 4);
      paintWanderer(g, 'down', { female: b.dataset.hero === 'nu', look });
    }
  }

  for (const b of root.querySelectorAll('[data-hero]')) b.addEventListener('click', () => { state.hero = b.dataset.hero; refresh(); });
  for (const b of root.querySelectorAll('[data-pick]')) b.addEventListener('click', () => {
    const key = b.dataset.pick, n = lists[key]().length;
    look[key] = (look[key] + Number(b.dataset.dir) + n) % n;               // lật vòng tròn
    refresh();
  });
  $('cr-random').addEventListener('click', () => {
    for (const [key, list] of Object.entries(lists)) look[key] = Math.floor(Math.random() * list().length);
    refresh();
  });

  /** Báo lỗi ngay khi gõ, nhưng không sửa chữ trong ô (kẻo hỏng bộ gõ tiếng Việt). */
  function validate(show) {
    const result = checkName(input.value);
    error.textContent = !result.ok && (show || input.value) ? result.error : '';
    next.disabled = step === 2 && !result.ok;
    return result;
  }

  function go(to) {
    step = to;
    for (const s of root.querySelectorAll('[data-step]')) s.hidden = Number(s.dataset.step) !== step;
    root.querySelectorAll('.cr-steps li').forEach((li, i) => li.toggleAttribute('aria-current', i === step));
    back.style.visibility = step ? 'visible' : 'hidden';
    next.textContent = step === 2 ? 'Vào đảo' : 'Tiếp';
    next.disabled = false;
    if (step === 2) validate(false);
  }

  function finish(character) {
    open = false;
    root.hidden = true;
    try { localStorage.setItem(KEY, JSON.stringify(character)); } catch { /* không lưu được cũng không sao */ }
    done(character);
  }

  function submit() {
    if (step < 2) { go(step + 1); return; }
    const result = validate(true);
    if (result.ok) finish({ hero: state.hero, look: { ...look }, name: result.name });
  }

  next.addEventListener('click', submit);
  back.addEventListener('click', () => go(step - 1));
  input.addEventListener('input', () => validate(false));
  input.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.isComposing) submit(); });
  input.addEventListener('focus', () => setTimeout(() => input.scrollIntoView({ block: 'center' }), 300));   // chờ bàn phím mở
  $('cr-suggest').addEventListener('click', () => { input.value = suggestName(state.hero); validate(false); });

  input.value = state.name;
  const saved = checkName(state.name);
  if (saved.ok) {                                            // đã có nhân vật: vào thẳng
    const reuse = $('cr-reuse');
    reuse.hidden = false;
    reuse.textContent = `Vào đảo luôn với ${saved.name}`;
    reuse.addEventListener('click', () => finish({ hero: state.hero, look: { ...look }, name: saved.name }));
  }

  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  root.style.setProperty('--wood', woodImage('#6a4d2c', '#2a1c0e'));
  root.style.setProperty('--blood', woodImage('#7c2a1c', '#35100a', 9));
  const backdrop = document.createElement('canvas'), sheet = root.querySelector('.cr-sheet');
  let drawn = '';

  /** Cả màn là một cảnh: nhân vật đứng bên trái, bảng gỗ treo bên phải. Nền chỉ vẽ lại khi đổi cỡ. */
  function frame(now) {
    if (!open) return;
    const t = now / 1000, w = stage.clientWidth, h = stage.clientHeight, dpr = Math.min(devicePixelRatio || 1, 2);
    if (w && h) {
      const box = sheet.getBoundingClientRect(), beside = box.left > w * 0.2;
      const cx = beside ? box.left / 2 : w / 2, foot = h * 0.82;
      const size = `${w}x${h}x${Math.round(box.left)}x${dpr}`;
      if (size !== drawn) {
        drawn = size;
        stage.width = backdrop.width = Math.round(w * dpr); stage.height = backdrop.height = Math.round(h * dpr);
        const bg = backdrop.getContext('2d');
        bg.setTransform(dpr, 0, 0, dpr, 0, 0);
        paintBackdrop(bg, w, h, foot, cx);
        paintBoard(bg, box);
      }
      const g = stage.getContext('2d');
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.drawImage(backdrop, 0, 0);
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      drawEyes(g, w, h, calm ? 0 : t);
      if (beside) {
        const k = Math.min(h / 175, box.left / 130);
        const gasp = !calm && t % 6.3 > 6 ? 0.55 + Math.sin(t * 60) * 0.2 : 1;   // đèn thỉnh thoảng chực tắt
        const glow = g.createRadialGradient(cx, foot - 45 * k, 0, cx, foot - 45 * k, 95 * k);
        glow.addColorStop(0, `rgba(255,170,80,${0.3 * gasp})`);
        glow.addColorStop(1, 'rgba(120,60,20,0)');
        g.fillStyle = glow; g.fillRect(0, 0, box.left, h);
        g.fillStyle = 'rgba(0,0,0,.55)';
        g.beginPath(); g.ellipse(cx, foot + 3 * k, 30 * k, 7 * k, 0, 0, 7); g.fill();
        const breath = Math.sin(t * 2.2) * 0.02;
        g.save();
        g.translate(cx, foot);
        g.scale(k * (1 - breath * 0.5), k * (1 + breath));
        paintWanderer(g, 'down', { female: state.hero === 'nu', look, blink: t % 3.1 < 0.14, glance: t % 7 > 5.6 ? 2.6 : 0 });
        g.restore();
        drawFog(g, box.left, foot, calm ? 0 : t);
      }
    }
    requestAnimationFrame(frame);
  }

  refresh();
  go(0);
  requestAnimationFrame(frame);
  document.fonts?.ready.then(refresh);
}
