// Bảng nói chuyện với lái đò: nhận / mua / chọn thuyền.
import { BOATS } from '../entities/boat.js';
import { drawBoat } from '../render/boat.js';

const TOP_SPEED = Math.max(...Object.values(BOATS).map((b) => b.speed));
const TOP_HP = Math.max(...Object.values(BOATS).map((b) => b.hp));

/** Hình thuyền và thanh chỉ số, lấy đúng số liệu trong BOATS. */
function showInfo(root) {
  for (const canvas of root.querySelectorAll('[data-view]')) {
    const g = canvas.getContext('2d');
    g.setTransform(2, 0, 0, 2, 0, 0);
    g.clearRect(0, 0, 260, 180);
    drawBoat(g, { boat: { x: 122, y: 96, angle: 0, type: canvas.dataset.view, aboard: false, rowing: false } }, 0);
  }
  for (const list of root.querySelectorAll('[data-info]')) {
    const { hp, speed } = BOATS[list.dataset.info];
    list.innerHTML = [['Máu', hp, TOP_HP, 'hp'], ['Tốc độ', speed, TOP_SPEED, 'hunger']]
      .map(([label, v, max, kind]) => `<dt>${label}</dt><dd class="bar"><i class="${kind}" style="width:${(v / max) * 100}%"></i></dd><dd>${v}</dd>`).join('');
  }
}

export function createBoatShop(me) {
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

  const refresh = () => {
    for (const b of buttons) {
      const type = b.dataset.boat, has = owned.includes(type), using = has && me.boatType === type;
      b.disabled = using;
      b.textContent = using ? 'Đang dùng' : has ? 'Chọn' : BOATS[type].price === null ? 'Nhận thuyền' : 'Mua';
    }
  };
  for (const b of buttons) b.addEventListener('click', () => {
    const type = b.dataset.boat;
    if (!owned.includes(type)) owned.push(type);                         // giá 0: chưa cần trừ tiền
    me.boatType = type;
    me.hasBoat = true;
    if (me.boat && !me.boat.aboard) me.boat = null;                      // đổi thuyền thì gọi lại
    try { localStorage.setItem('boats', JSON.stringify({ owned, use: type })); } catch { /* không lưu được cũng không sao */ }
    refresh();
  });
  root.querySelector('#shop-close').addEventListener('click', () => { root.hidden = true; });
  return {
    get isOpen() { return !root.hidden; },
    open() { showInfo(root); refresh(); root.hidden = false; },
  };
}
