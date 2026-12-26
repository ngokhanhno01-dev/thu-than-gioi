// Thanh ô đồ ở giữa đáy (balo nằm cuối thanh) và bảng balo 200 ô. Thanh ô là 6 ô đầu của balo.
import { showMoney } from './coin.js';
import { MONEY } from '../world/trade.js';
import { rng, line, blob, oval } from '../render/ink.js';
import { paintItem } from '../render/items.js';
import { ITEMS, BAG, moveSlot, stackOf, countOf } from '../world/items.js';
import { woodImage } from './creatorScene.js';

function paintBag(canvas) {
  const g = canvas.getContext('2d'), r = rng(61);
  g.setTransform(2, 0, 0, 2, 64, 64);
  blob(g, r, oval(0, 0, 30, 30, 18), '#6a4d2c', { width: 4, amp: 1.5, shade: 0.4 });
  blob(g, r, [[-16, -6], [-9, -15], [9, -15], [16, -6], [19, 14], [12, 19], [-12, 19], [-19, 14]], '#8b6a42', { width: 3.5, amp: 1.2, shade: 0.35 });
  blob(g, r, [[-16, -7], [-8, -15], [8, -15], [16, -7], [10, 2], [-10, 2]], '#a5814e', { width: 3, amp: 1 });   // nắp
  line(g, [[-7, -15], [-5, -22], [5, -22], [7, -15]], r, 3.5);                                                    // quai
  blob(g, r, [[-3, -1], [3, -1], [3, 6], [-3, 6]], '#c9a24a', { width: 2, amp: 0.4, shade: 0 });                 // khoá
}

/** Ảnh nhỏ (data URL) để dùng lại cho hàng trăm ô. */
export function picture(paint) {
  const c = Object.assign(document.createElement('canvas'), { width: 144, height: 144 });
  const g = c.getContext('2d');
  g.setTransform(2, 0, 0, 2, 72, 72);
  paint(g);
  return `url(${c.toDataURL()})`;
}

function paintLock(g) {
  const r = rng(17);
  line(g, [[-8, -2], [-8, -14], [0, -19], [8, -14], [8, -2]], r, 5);
  blob(g, r, [[-14, -3], [14, -3], [13, 18], [-13, 18]], '#8a7a58', { width: 4, amp: 1, shade: 0.4 });
  blob(g, r, oval(0, 6, 3, 4, 8), '#140d08', { width: 2, shade: 0 });
}

export function createBag(me) {
  const button = document.getElementById('btn-bag'), panel = document.getElementById('bag');
  const list = panel.querySelector('.bag-list'), count = panel.querySelector('.bag-count'), purse = panel.querySelector('.purse');
  const hot = document.getElementById('hotbar');
  paintBag(button.querySelector('canvas'));
  const root = document.documentElement.style;
  root.setProperty('--slot', woodImage('#2a1e13', '#0c0805', 9));
  root.setProperty('--lock', picture(paintLock));
  const icons = Object.fromEntries(Object.keys(ITEMS).map((type) => [type, picture((g) => paintItem(g, type))]));

  const make = (parent, tag) => {
    const el = document.createElement(tag);
    el.className = 'slot';
    el.innerHTML = '<i></i><b></b>';
    parent.append(el);
    return el;
  };
  const cells = Array.from({ length: BAG.slots }, (_, i) => {
    const el = make(list, 'div');
    el.classList.toggle('locked', i >= BAG.open);
    el.classList.toggle('hot', i < BAG.hot);                 // hàng này chính là thanh ô đồ
    if (i < BAG.open) el.dataset.i = i;
    return el;
  });
  const quick = Array.from({ length: BAG.hot }, (_, i) => {
    const el = make(hot, 'button');
    el.dataset.i = i;
    return el;
  });

  const show = (el, stack) => {
    el.firstChild.style.backgroundImage = stack ? icons[stack.type] : '';
    el.lastChild.textContent = stack && stackOf(stack.type) > 1 ? stack.count : '';
    el.title = stack ? ITEMS[stack.type].name : '';
    el.classList.toggle('full', !!stack);                  // ô có đồ: vuốt là kéo, không cuộn
  };
  root.setProperty('--hook', picture((g) => {
    const r = rng(5), hook = [[6, -24], [6, 6], [0, 16], [-12, 14], [-14, 2], [-7, 6]];
    line(g, hook, r, 11, '#140d08', 1);
    line(g, hook, r, 5.5, '#f0c76e', 0.6);
  }));
  let drawn = null, picked = null;                    // picked: số ô đang xem thông tin
  // khung nổi: hình, tên × số lượng, loại, và các dòng chỉ số nếu món đó có
  const pop = document.querySelector('.item-pop');
  const [icon, title, kind, stats] = ['i', 'b', 'p', 'dl'].map((q) => pop.querySelector(q));
  const describe = () => {
    cells.forEach((el, i) => el.classList.toggle('picked', i === picked));
    const locked = picked !== null && picked >= BAG.open, stack = picked === null ? null : me.bag[picked];
    pop.hidden = !locked && !stack;
    equip.hidden = !(stack && ITEMS[stack.type].bait);
    if (pop.hidden) return;
    equip.textContent = stack && me.bait === stack.type ? 'Gỡ mồi' : 'Trang bị';
    const item = stack && ITEMS[stack.type];
    icon.style.backgroundImage = locked ? 'var(--lock)' : icons[stack.type];
    title.textContent = locked ? 'Ô bị khoá' : stackOf(stack.type) > 1 ? `${item.name} ×${stack.count}` : item.name;
    kind.textContent = locked ? 'Chưa mở được' : item.kind;
    const size = stack?.kg ? [['Nặng', `${stack.kg.toLocaleString('vi-VN')} kg`]] : [];
    const rows = [...size, ...(item?.stats ?? []), ...(item?.food ? [['No', `+${item.food.hunger}`], ['Khát', `+${item.food.thirst}`]] : [])];
    stats.replaceChildren(...rows.flatMap(([label, value]) =>
      [['dt', label], ['dd', value]].map(([tag, t]) => Object.assign(document.createElement(tag), { textContent: t }))));
  };
  const equip = pop.querySelector('.pop-equip');
  equip.addEventListener('click', () => {
    const type = me.bag[picked]?.type;
    if (ITEMS[type]?.bait) me.bait = me.bait === type ? null : type;
    picked = null;
    drawn = null;                                      // vẽ lại dấu lưỡi câu
    describe();
  });
  pop.addEventListener('click', (e) => { if (e.target === pop || e.target.closest('.pop-close')) { picked = null; describe(); } });
  cells.forEach((el, i) => el.addEventListener('click', () => { if (!dragged) { picked = i; describe(); } }));
  const refresh = () => {
    if (me.bait && !countOf(me.bag, me.bait)) me.bait = null;   // hết mồi thì gỡ
    const key = JSON.stringify([me.bag, me.bait, me.coins]);
    if (key === drawn) return;                        // chỉ vẽ lại khi đồ thay đổi
    drawn = key;
    quick.forEach((el, i) => show(el, me.bag[i]));
    cells.forEach((el, i) => show(el, me.bag[i]));
    cells.forEach((el, i) => el.classList.toggle('equipped', !!me.bait && me.bag[i]?.type === me.bait));
    showMoney(purse, `${me.coins} ${MONEY}`);
    count.textContent = `${me.bag.filter(Boolean).length}/${BAG.open} ô · khoá ${BAG.slots - BAG.open}`;
    describe();
  };
  // Kéo thả: giữ món đồ, kéo sang ô khác. Chạm không kéo thì vẫn là bấm.
  let drag = null, dragged = false;
  const end = (drop) => {
    if (!drag) return;
    const { from, ghost, el } = drag;
    drag = null;
    el.classList.remove('lifted');
    if (!ghost) return;
    ghost.remove();
    dragged = true;
    setTimeout(() => { dragged = false; }, 0);                // nuốt cú click theo sau lần kéo
    if (!drop) return;
    const to = Number(document.elementFromPoint(drop.clientX, drop.clientY)?.closest('.slot[data-i]')?.dataset.i ?? NaN);
    moveSlot(me.bag, from, to);
  };
  for (const el of [...quick, ...cells]) {
    el.addEventListener('pointerdown', (e) => {
      const from = Number(el.dataset.i ?? NaN);
      if (drag || !me.bag[from]) return;
      drag = { from, el, id: e.pointerId, x: e.clientX, y: e.clientY, ghost: null };
      el.setPointerCapture(e.pointerId);
    });
    el.addEventListener('pointermove', (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      if (!drag.ghost) {
        if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 8) return;
        drag.ghost = document.body.appendChild(Object.assign(document.createElement('div'), { id: 'drag-ghost' }));
        drag.ghost.style.backgroundImage = icons[me.bag[drag.from].type];
        el.classList.add('lifted');
      }
      drag.ghost.style.left = `${e.clientX}px`;
      drag.ghost.style.top = `${e.clientY}px`;
    });
    el.addEventListener('pointerup', (e) => { if (drag && e.pointerId === drag.id) end(e); });
    el.addEventListener('pointercancel', () => end(null));
    el.addEventListener('contextmenu', (e) => e.preventDefault());
  }

  const toggle = (e) => { if (dragged) return; end(null); panel.hidden = !panel.hidden; picked = null; describe(); e.currentTarget.blur(); };
  button.addEventListener('click', toggle);
  // chạm ô trên thanh: cầm món đó lên tay, chạm lại (hoặc chạm ô trống) thì cất
  quick.forEach((el, i) => {
    el.type = 'button';
    el.addEventListener('click', () => {
      el.blur();
      if (dragged) return;
      me.held = me.held === i || !me.bag[i] ? null : i;
      me.eating = 0;
    });
  });
  panel.addEventListener('click', (e) => { if (e.target === panel || e.target.closest('.bag-close')) panel.hidden = true; });

  return () => {
    if (me.dead) { end(null); panel.hidden = true; picked = null; pop.hidden = true; }
    hot.hidden = me.dead;
    if (me.held !== null && (me.dead || !me.bag[me.held])) me.held = null;   // hết món thì tay không
    quick.forEach((el, i) => { el.classList.toggle('held', i === me.held); el.setAttribute('aria-pressed', String(i === me.held)); });
    refresh();
  };
}
