// Bảng nói chuyện với lái đò: nhận / mua / chọn thuyền.
import { BOATS } from '../entities/boat.js';
import { showMoney } from './coin.js';
import { MONEY, pay } from '../world/trade.js';
import { drawBoat, drawFerryman } from '../render/boat.js';
import { INK, rng, blob, line, oval } from '../render/ink.js';
import { paintBoard, woodImage } from './creatorScene.js';

const TOP_SPEED = Math.max(...Object.values(BOATS).map((b) => b.speed));
const TOP_HP = Math.max(...Object.values(BOATS).map((b) => b.hp));

/** Thanh chỉ số: rãnh gỗ đen, tô "mực màu", khắc vạch. */
function paintBar(canvas, ratio, color) {
  const g = canvas.getContext('2d'), r = rng(19), box = (w) => [[4, 5], [w, 4], [w - 1, 19], [5, 20]];
  blob(g, r, box(196), '#1a130c', { width: 3, amp: 0.8, shade: 0 });
  blob(g, r, box(Math.max(14, 196 * ratio)), color, { width: 2.4, amp: 0.8, shade: 0.25 });
  for (let x = 36; x < 190; x += 32) line(g, [[x, 6], [x - 3, 18]], r, 2, INK, 0.6);
}

/** Thuyền lớn chưa mở bán: khung sườn đóng dở trên giá. */
function paintSoon(canvas) {
  const g = canvas.getContext('2d'), r = rng(23);
  g.setTransform(2, 0, 0, 2, 260, 150);
  for (let x = -66; x <= 66; x += 22) {                               // sườn thuyền
    const h = 58 - Math.abs(x) * 0.25;
    line(g, [[x, 30], [x - 9, 6], [x - 6, 30 - h]], r, 8);
    line(g, [[x, 30], [x - 9, 6], [x - 6, 30 - h]], r, 4, '#8d6238');
  }
  blob(g, r, [[-96, -4], [-74, 24], [74, 24], [100, -18], [80, 36], [-78, 38]], '#5a3b22', { width: 3.5 });
  for (const x of [-50, 46]) blob(g, r, [[x - 8, 36], [x + 8, 36], [x + 14, 58], [x - 14, 58]], '#6a4d2c', { width: 3 });
  blob(g, r, oval(6, -34, 15, 15, 14), '#c3bd94', { width: 3, shade: 0.3 });
  g.fillStyle = INK; g.font = '26px "Patrick Hand", cursive'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText('?', 6, -33);
}

/** Hình thuyền và thanh chỉ số, lấy đúng số liệu trong BOATS. */
function showInfo(root) {
  for (const canvas of root.querySelectorAll('[data-view]')) {
    const g = canvas.getContext('2d');
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, canvas.width, canvas.height);
    g.setTransform(2.3, 0, 0, 2.3, 0, 0);
    drawBoat(g, { boat: { x: 108, y: 72, angle: 0, type: canvas.dataset.view, aboard: false, rowing: false } }, 0);
  }
  for (const list of root.querySelectorAll('[data-info]')) {
    const { hp, speed } = BOATS[list.dataset.info];
    const stats = [['Máu', hp, TOP_HP, '#b3271c'], ['Tốc độ', speed, TOP_SPEED, '#c0822c']];
    list.innerHTML = stats.map(([label, v]) => `<dt>${label}</dt><dd><canvas width="200" height="24" aria-hidden="true"></canvas></dd><dd>${v}</dd>`).join('');
    list.querySelectorAll('canvas').forEach((c, i) => paintBar(c, stats[i][1] / stats[i][2], stats[i][3]));
  }
  paintSoon(root.querySelector('#shop-soon'));
  const g = root.querySelector('#shop-ferryman').getContext('2d');
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.clearRect(0, 0, 128, 128);
  blob(g, rng(61), oval(64, 64, 58, 58, 18), '#2b3a3a', { width: 6, amp: 2, shade: 0.35, gap: 8 });
  g.save();
  g.beginPath(); g.arc(64, 64, 54, 0, 7); g.clip();                   // chỉ lấy nón và mặt
  g.setTransform(1.15, 0, 0, 1.15, 64, 198);
  drawFerryman(g, { x: 0, y: 0 }, 0);
  g.restore();
}

/** Bảng ván treo dây phía sau, đúng khung của .shop-sheet (cùng kiểu màn tạo nhân vật). */
function paintBack(root) {
  const canvas = root.querySelector('#shop-board'), dpr = Math.min(devicePixelRatio || 1, 2);
  const w = root.clientWidth, h = root.clientHeight;
  if (!w || !h) return;
  canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
  const g = canvas.getContext('2d');
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  paintBoard(g, root.querySelector('.shop-sheet').getBoundingClientRect());
}

export function createBoatShop(me, input) {
  const root = document.getElementById('shop');
  const buttons = [...root.querySelectorAll('[data-boat]')];
  let owned = [];
  try {
    if (localStorage.getItem('boat') === '1') owned = ['wood'];          // người chơi cũ giữ thuyền gỗ đã nhận
    const saved = JSON.parse(localStorage.getItem('boats'));
    if (saved) { owned = saved.owned.filter((t) => t in BOATS); me.boatType = owned.includes(saved.use) ? saved.use : owned[0] ?? 'raft'; }
    else if (owned.length) me.boatType = 'wood';
  } catch { /* trình duyệt chặn lưu hoặc dữ liệu hỏng */ }
  me.hasBoat = owned.length > 0;
  root.style.setProperty('--wood', woodImage('#6a4d2c', '#2a1c0e'));
  root.style.setProperty('--blood', woodImage('#7c2a1c', '#35100a', 9));
  root.style.setProperty('--card', woodImage('#21170d', '#0d0803', 12));
  addEventListener('resize', () => { if (!root.hidden) paintBack(root); });

  const summon = root.querySelector('#shop-summon');
  summon.addEventListener('click', () => { input.press('summon'); root.hidden = true; });
  const purse = root.querySelector('.purse');
  showMoney(root.querySelector('.boat-price'), `Giá: ${BOATS.wood.price} ${MONEY}`);
  const refresh = () => {
    showMoney(purse, `${me.coins} ${MONEY}`);
    summon.disabled = !me.hasBoat;                                       // chưa nhận thuyền thì chưa gọi được
    for (const b of buttons) {
      const type = b.dataset.boat, has = owned.includes(type), using = has && me.boatType === type;
      b.disabled = using || (!has && me.coins < (BOATS[type].price ?? 0));      // chưa đủ tiền thì mờ
      b.closest('.boat').classList.toggle('using', using);
      b.textContent = using ? 'Đang dùng' : has ? 'Chọn' : BOATS[type].price === null ? 'Nhận thuyền' : 'Mua';
    }
  };
  for (const b of buttons) b.addEventListener('click', () => {
    const type = b.dataset.boat;
    if (!owned.includes(type)) {
      if (!pay(me, BOATS[type].price ?? 0)) return;
      owned.push(type);
    }
    me.boatType = type;
    me.hasBoat = true;
    if (me.boat && !me.boat.aboard) me.boat = null;                      // đổi thuyền thì gọi lại
    try { localStorage.setItem('boats', JSON.stringify({ owned, use: type })); } catch { /* không lưu được cũng không sao */ }
    refresh();
  });
  root.querySelector('#shop-close').addEventListener('click', () => { root.hidden = true; });
  return {
    get isOpen() { return !root.hidden; },
    open() { refresh(); root.hidden = false; showInfo(root); paintBack(root); },
  };
}
