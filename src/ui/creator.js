// Màn tạo nhân vật: dáng người → tóc và mặt → tên. Xem trước vẽ bằng đúng nét trong game.
import { paintWanderer } from '../render/wanderer.js';
import { HAIR_STYLES, FACES, HAIR_COLORS, normalizeLook } from '../entities/look.js';
import { checkName, suggestName } from '../entities/name.js';
import { checkPassword, checkUser } from '../entities/save.js';
import { paintBackdrop, paintBoard, woodImage, drawEyes, drawFog } from './creatorScene.js';

export function showCreator(accounts, done) {
  const root = document.getElementById('creator');
  const $ = (id) => root.querySelector(`#${id}`);
  const stage = $('cr-stage'), input = $('cr-name'), error = $('cr-error'), next = $('cr-next'), back = $('cr-back');
  const state = { hero: 'nam', look: normalizeLook() }, look = state.look;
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

  const user = $('cr-user'), userError = $('cr-user-error'), pass = $('cr-pass'), again = $('cr-pass2'), who = $('cr-login-name'), key = $('cr-login-pass');
  const loginError = $('cr-login-error'), drop = $('cr-drop');
  const ACCOUNT = 3, LOGIN = 4;
  const ORDER = [ACCOUNT, 0, 1, 2];                             // tài khoản trước, rồi mới tạo nhân vật (chủ dự án chốt)
  let busy = false;

  /** Báo lỗi ngay khi gõ, nhưng không sửa chữ trong ô (kẻo hỏng bộ gõ tiếng Việt). */
  function validate(show) {
    const result = checkName(input.value);
    error.textContent = !result.ok && (show || input.value) ? result.error : '';
    if (step === 2) next.disabled = !result.ok;
    return result;
  }

  /** Bước tài khoản: tên đăng nhập và mật khẩu, tách khỏi tên nhân vật. */
  function validateAccount(show) {
    const name = user.value.trim();
    const badUser = checkUser(name) || (accounts.has(name) ? 'Máy này đã có tài khoản đó.' : '');
    const bad = checkPassword(pass.value) || (pass.value !== again.value ? 'Hai ô mật khẩu chưa giống nhau.' : '');
    userError.textContent = badUser && (show || name) ? badUser : bad && (show || again.value) ? bad : '';
    if (step === ACCOUNT) next.disabled = !!(badUser || bad);
    return !(badUser || bad);
  }

  function go(to) {
    step = to;
    for (const s of root.querySelectorAll('[data-step]')) s.hidden = Number(s.dataset.step) !== step;
    root.querySelectorAll('.cr-steps li').forEach((li, i) => li.toggleAttribute('aria-current', ORDER[i] === step));
    root.querySelector('.cr-steps').style.visibility = step === LOGIN ? 'hidden' : '';
    back.style.visibility = step !== ACCOUNT || accounts.list().length ? 'visible' : 'hidden';
    back.textContent = step === LOGIN ? 'Tạo mới' : step === ACCOUNT ? 'Đăng nhập' : 'Quay lại';
    next.textContent = step === LOGIN ? 'Đăng nhập' : step === 2 ? 'Vào đảo' : 'Tiếp';
    next.disabled = false;
    loginError.textContent = '';
    drop.textContent = 'Xoá tài khoản';
    if (step === 2) validate(false);
    if (step === ACCOUNT) validateAccount(false);
    if (step === LOGIN) showAccounts();
  }

  function finish(character, record = null) {
    open = false;
    root.hidden = true;
    pass.value = again.value = key.value = user.value = '';
    done(character, record);
  }

  /** Tên các tài khoản trên máy: chạm để điền vào ô tên. */
  function showAccounts() {
    const list = accounts.list();
    $('cr-accounts').replaceChildren(...list.map((record) => {
      const chip = Object.assign(document.createElement('button'), {
        type: 'button', className: 'cr-wood', textContent: `${record.user ?? record.name} · cấp ${record.data?.level ?? 1}`,
      });
      chip.addEventListener('click', () => { who.value = record.user ?? record.name; loginError.textContent = ''; drop.textContent = 'Xoá tài khoản'; key.focus(); });
      return chip;
    }));
    if (!who.value && list.length) who.value = list[0].user ?? list[0].name;
  }

  /** Chạy một việc tài khoản (đăng nhập, đăng ký, xoá), chặn bấm đúp trong lúc chờ. */
  async function run(task) {
    if (busy) return;
    busy = next.disabled = true;
    try { await task(); } finally { busy = false; if (open) next.disabled = false; }
  }

  async function signIn() {
    const result = await accounts.login(who.value.trim(), key.value);
    if (!result.ok) { loginError.textContent = result.error; return; }
    const { record } = result;
    finish({ hero: record.hero, look: normalizeLook(record.look), name: record.name, user: record.user }, record);
  }

  async function signUp(name) {
    const character = { user: user.value.trim(), hero: state.hero, look: { ...look }, name };
    const result = await accounts.register(character, pass.value);
    if (result.ok) finish(character); else userError.textContent = result.error;
  }

  function submit() {
    if (step === LOGIN) { run(signIn); return; }
    if (step === ACCOUNT && !validateAccount(true)) return;
    if (step !== 2) { go(ORDER[ORDER.indexOf(step) + 1]); return; }
    const result = validate(true);
    if (result.ok) run(() => signUp(result.name));
  }

  drop.addEventListener('click', () => run(async () => {
    if (drop.textContent === 'Xoá tài khoản') { drop.textContent = 'Xoá thật?'; return; }
    const result = await accounts.remove(who.value.trim(), key.value);
    drop.textContent = 'Xoá tài khoản';
    if (!result.ok) { loginError.textContent = result.error; return; }
    who.value = key.value = '';
    go(accounts.list().length ? LOGIN : ACCOUNT);
  }));
  next.addEventListener('click', submit);
  back.addEventListener('click', () => go(step === LOGIN ? ACCOUNT : step === ACCOUNT ? LOGIN : ORDER[ORDER.indexOf(step) - 1]));
  input.addEventListener('input', () => validate(false));
  for (const el of [user, pass, again]) el.addEventListener('input', () => validateAccount(false));
  for (const el of [input, user, pass, again, who, key]) {
    el.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.isComposing) submit(); });
    el.addEventListener('focus', () => setTimeout(() => el.scrollIntoView({ block: 'center' }), 300));   // chờ bàn phím mở
  }
  $('cr-suggest').addEventListener('click', () => { input.value = suggestName(state.hero); validate(false); });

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
  go(accounts.list().length ? LOGIN : ACCOUNT);            // đã có tài khoản thì mở ô đăng nhập trước
  requestAnimationFrame(frame);
  document.fonts?.ready.then(refresh);
}
