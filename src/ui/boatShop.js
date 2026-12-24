// Bảng nói chuyện với lái đò: chọn / nhận thuyền.
export function createBoatShop(me) {
  const root = document.getElementById('shop');
  const take = root.querySelector('#shop-take');
  try { me.hasBoat = localStorage.getItem('boat') === '1'; } catch { /* trình duyệt chặn lưu */ }
  const refresh = () => {
    take.disabled = !!me.hasBoat;
    take.textContent = me.hasBoat ? 'Đã có' : 'Nhận thuyền';
  };
  take.addEventListener('click', () => {
    me.hasBoat = true;
    try { localStorage.setItem('boat', '1'); } catch { /* không lưu được cũng không sao */ }
    refresh();
  });
  root.querySelector('#shop-close').addEventListener('click', () => { root.hidden = true; });
  return {
    get isOpen() { return !root.hidden; },
    open() { refresh(); root.hidden = false; },
  };
}
