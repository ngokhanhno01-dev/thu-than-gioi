// Bảng nói chuyện với lái đò: nhận / mua / chọn thuyền.
import { BOATS } from '../entities/boat.js';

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
    open() { refresh(); root.hidden = false; },
  };
}
