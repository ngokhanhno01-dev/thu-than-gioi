// Màn tạo nhân vật: dáng người → tóc và mặt → tên. Xem trước vẽ bằng đúng nét trong game.
import { paintWanderer } from '../render/wanderer.js';
import { HAIR_STYLES, FACES, HAIR_COLORS, normalizeLook } from '../entities/look.js';
import { checkName, suggestName } from '../entities/name.js';
import { drawNight, drawFog } from './creatorScene.js';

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

/** Ô nhỏ chụp riêng cái đầu (vẫn vẽ cả người để tóc dài hiện đủ). */
function paintHead(canvas, hero, look) {
  const g = canvas.getContext('2d');
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.clearRect(0, 0, canvas.width, canvas.height);
  g.setTransform(1.7, 0, 0, 1.7, 96, 254);          // khung rộng hơn để tóc cao không bị cắt
  paintWanderer(g, 'down', { female: hero === 'nu', look, noArms: true });
}

export function showCreator(done) {
  const root = document.getElementById('creator');
  const $ = (id) => root.querySelector(`#${id}`);
  const stage = $('cr-stage'), input = $('cr-name'), error = $('cr-error'), next = $('cr-next'), back = $('cr-back');
  const state = load();
  let step = 0, open = true, tab = 'hair';

  /** Một hàng lựa chọn; trả về hàm vẽ lại trạng thái. */
  function row(id, labels, current, choose, paint) {
    const buttons = labels.map((label, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'cr-pick';
      b.setAttribute('aria-label', label);
      b.addEventListener('click', () => { choose(i); refresh(); });
      if (paint) b.append(Object.assign(document.createElement('canvas'), { width: 192, height: 208 }));
      $(id).append(b);
      return b;
    });
    return () => buttons.forEach((b, i) => {
      b.setAttribute('aria-pressed', String(i === current()));
      if (paint && !$(id).hidden) paint(b, i);                 // thẻ đang ẩn thì khỏi vẽ
    });
  }

  const look = state.look;
  const rows = [
    row('cr-hero', ['Nam', 'Nữ'], () => (state.hero === 'nu' ? 1 : 0), (i) => { state.hero = i ? 'nu' : 'nam'; },
      (b, i) => { paintHead(b.firstElementChild, i ? 'nu' : 'nam', look); b.dataset.label = i ? 'Nữ' : 'Nam'; }),
    row('cr-hair', HAIR_STYLES.nam, () => look.hair, (i) => { look.hair = i; },
      (b, i) => { paintHead(b.firstElementChild, state.hero, { ...look, hair: i }); b.setAttribute('aria-label', HAIR_STYLES[state.hero][i]); }),
    row('cr-face', FACES, () => look.face, (i) => { look.face = i; },
      (b, i) => paintHead(b.firstElementChild, state.hero, { ...look, face: i })),
    row('cr-color', HAIR_COLORS.map((c) => c[0]), () => look.color, (i) => { look.color = i; },
      null),
  ];
  [...$('cr-color').children].forEach((b, i) => b.style.setProperty('--hair', HAIR_COLORS[i][1]));

  function refresh() {
    $('cr-choice').textContent = { hair: HAIR_STYLES[state.hero][look.hair], face: FACES[look.face], color: HAIR_COLORS[look.color][0] }[tab];
    for (const b of root.querySelectorAll('[data-tab]')) {
      b.setAttribute('aria-pressed', String(b.dataset.tab === tab));
      $(`cr-${b.dataset.tab}`).hidden = b.dataset.tab !== tab;
    }
    rows.forEach((draw) => draw());
  }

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

  for (const b of root.querySelectorAll('[data-tab]')) b.addEventListener('click', () => { tab = b.dataset.tab; refresh(); });
  next.addEventListener('click', submit);
  back.addEventListener('click', () => go(step - 1));
  input.addEventListener('input', () => validate(false));
  input.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.isComposing) submit(); });
  input.addEventListener('focus', () => setTimeout(() => input.scrollIntoView({ block: 'center' }), 300));   // chờ bàn phím mở
  $('cr-suggest').addEventListener('click', () => { input.value = suggestName(state.hero); validate(false); });

  input.value = state.name;
  const reuse = $('cr-reuse'), saved = checkName(state.name);
  if (saved.ok) {                                            // đã có nhân vật: vào thẳng
    reuse.hidden = false;
    reuse.textContent = `Vào đảo luôn với ${saved.name}`;
    reuse.addEventListener('click', () => finish({ hero: state.hero, look: { ...look }, name: saved.name }));
  }

  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /** Sân khấu: trăng bệnh, rừng chết, mắt rình trong tối, sương và ngọn đèn sắp tắt. */
  function frame(now) {
    if (!open) return;
    const t = now / 1000, w = stage.clientWidth, h = stage.clientHeight, dpr = Math.min(devicePixelRatio || 1, 2);
    if (w && h) {
      if (stage.width !== Math.round(w * dpr) || stage.height !== Math.round(h * dpr)) {
        stage.width = Math.round(w * dpr); stage.height = Math.round(h * dpr);
      }
      const g = stage.getContext('2d');
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.clearRect(0, 0, w, h);
      const k = Math.min(h / 165, w / 120), foot = h * 0.5 + 62 * k;
      const gasp = !calm && t % 6.3 > 6 ? 0.55 + Math.sin(t * 60) * 0.2 : 1;   // đèn thỉnh thoảng chực tắt
      drawNight(g, w, h, foot, calm ? 0 : t);
      const glow = g.createRadialGradient(w / 2, foot - 45 * k, 0, w / 2, foot - 45 * k, 90 * k);
      glow.addColorStop(0, `rgba(255,170,80,${0.34 * gasp})`);
      glow.addColorStop(1, 'rgba(120,40,20,0)');
      g.fillStyle = glow; g.fillRect(0, 0, w, h);
      g.fillStyle = 'rgba(0,0,0,.6)';
      g.beginPath(); g.ellipse(w / 2, foot + 3 * k, 30 * k, 8 * k, 0, 0, 7); g.fill();
      const breath = Math.sin(t * 2.2) * 0.02;
      g.save();
      g.translate(w / 2, foot);
      g.scale(k * (1 - breath * 0.5), k * (1 + breath));
      paintWanderer(g, 'down', { female: state.hero === 'nu', look, blink: t % 3.1 < 0.14, glance: t % 7 > 5.6 ? 2.6 : 0 });
      g.restore();
      drawFog(g, w, foot, calm ? 0 : t);
    }
    requestAnimationFrame(frame);
  }

  refresh();
  go(0);
  requestAnimationFrame(frame);
  document.fonts?.ready.then(refresh);
}
