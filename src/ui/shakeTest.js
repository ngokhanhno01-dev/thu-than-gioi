// TẠM: nút "Thử rung" để biết máy không rung là do máy hay do game. Xoá khi tìm ra lỗi.
import { createActionButton } from './actions.js';

export function shakeResult(vibrate) {
  if (!vibrate) return 'Trình duyệt này không biết rung';
  return vibrate([1000, 200, 1000]) ? 'Chrome đã nhận lệnh rung 2 hồi. Máy đứng im là do máy chặn' : 'Chrome từ chối lệnh rung';
}

export function setupShakeTest() {
  const button = document.getElementById('btn-shake'), note = document.getElementById('shake-note');
  createActionButton(button, 'shake', 'Thử rung');
  let timer = 0;
  button.addEventListener('click', () => {                     // gọi ngay trong cú chạm, chắc nhất
    button.blur();
    note.textContent = shakeResult(navigator.vibrate?.bind(navigator));
    note.hidden = false;
    clearTimeout(timer);
    timer = setTimeout(() => { note.hidden = true; }, 6000);
  });
}
