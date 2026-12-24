// Màn chết: cảnh kinh dị (deathScene.js), chữ rỉ máu, đếm ngược rồi mới cho hồi sinh.
import { CONFIG } from '../config.js';
import { createDeathScene } from './deathScene.js';
import { woodImage } from './creatorScene.js';

export function createDeathScreen(input) {
  const root = document.getElementById('death');
  const button = root.querySelector('button');
  const cause = root.querySelector('p');
  const draw = createDeathScene(root.querySelector('canvas'));
  root.style.setProperty('--wood', woodImage('#2c2219', '#0d0806'));
  root.style.setProperty('--blood', woodImage('#6e2017', '#2a0a06', 9));
  button.addEventListener('click', () => input.press('respawn'));
  return {
    update(me) {
      root.hidden = !me.dead;
      if (!me.dead) return;
      const left = Math.max(0, Math.ceil(CONFIG.respawnSeconds - me.deadTime));
      const label = left ? `Hồi sinh sau ${left}` : 'Trở về dương gian';
      button.disabled = left > 0;
      if (button.textContent !== label) button.textContent = label;
      const words = me.drowned ? 'Biển đã nuốt chửng ngươi…' : 'Bóng tối đã đến đón ngươi…';
      if (cause.textContent !== words) cause.textContent = words;
      draw(me.deadTime, me.name, me.drowned);
    },
  };
}
