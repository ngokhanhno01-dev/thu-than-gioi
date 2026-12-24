// Màn chết: chữ lớn rùng rợn, đếm ngược rồi mới cho hồi sinh.
import { CONFIG } from '../config.js';

export function createDeathScreen(input) {
  const root = document.getElementById('death');
  const button = root.querySelector('button');
  const cause = root.querySelector('p');
  button.addEventListener('click', () => input.press('respawn'));
  return {
    update(me) {
      root.hidden = !me.dead;
      if (!me.dead) return;
      const left = Math.max(0, Math.ceil(CONFIG.respawnSeconds - me.deadTime));
      button.disabled = left > 0;
      button.textContent = left ? `Hồi sinh sau ${left}s` : 'Hồi sinh';
      cause.textContent = me.drowned ? 'Biển đã nuốt chửng ngươi…' : 'Bóng tối đã đến đón ngươi…';
    },
  };
}
