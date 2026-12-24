// HUD bằng DOM: dễ chỉnh CSS, sau này thêm túi đồ, chợ, chat.
import { contextAction, nearSea } from '../entities/boat.js';
import { dayNightAt } from '../world/daynight.js';

const LIGHT = { light: '☀ Ánh sáng', dim: '◐ Chạng vạng', dark: '● Bóng tối' };

export function createHud(root, input) {
  const $ = (id) => root.querySelector(`#${id}`);
  const els = {
    hp: $('hp-fill'), hpText: $('hp-text'), hunger: $('hunger-fill'), hungerText: $('hunger-text'),
    light: $('light'), phase: $('phase'), dial: $('dial'),
  };
  for (const [id, action] of [['btn-recall', 'recall'], ['btn-skip', 'skipPhase'], ['btn-act', 'act'], ['btn-summon', 'summon'], ['btn-helm', 'helm']]) {
    $(id).addEventListener('click', (e) => { input.press(action); e.currentTarget.blur(); });
  }
  const bar = (fill, text, value, max) => {
    fill.style.width = `${(value / max) * 100}%`;
    text.textContent = Math.ceil(value);
  };
  const hurt = document.getElementById('hurt');
  let lastHp = null, lastFlash = 0;
  return {
    update(world, me) {
      // mất máu từ từ (đuối nước, đói) thì chớp theo nhịp, không nháy liên tục từng khung
      const now = performance.now();
      if (lastHp !== null && me.hp < lastHp && now - lastFlash > 700) {
        lastFlash = now;
        me.hurtUntil = now + 600;             // nhân vật nháy đỏ cùng lúc
        hurt.animate([{ opacity: 0 }, { opacity: 1, offset: 0.15 }, { opacity: 0 }], 600);
      }
      lastHp = me.hp;
      const sky = dayNightAt(world.time);
      bar(els.hp, els.hpText, me.hp, me.maxHp);
      bar(els.hunger, els.hungerText, me.hunger, me.maxHunger);
      const shielded = me.light === 'dark' && world.map.rules.safeZone;
      els.light.textContent = LIGHT[me.light] + (shielded ? ' (được bảo hộ)' : '');
      els.light.dataset.state = me.light;
      els.phase.textContent = `Ngày ${sky.dayNumber} · ${sky.phase.name}`;
      const action = contextAction(world.map, me);
      $('btn-act').hidden = !action;
      if (action) $('btn-act').textContent = { talk: 'Nói chuyện', board: 'Lên thuyền', leave: 'Lên bờ' }[action];
      $('btn-summon').hidden = !me.hasBoat || !!me.boat?.aboard || !nearSea(world.map, me);
      $('btn-helm').hidden = !me.boat?.aboard;
      if (me.boat?.aboard) $('btn-helm').textContent = me.boat.helm ? 'Bỏ lái' : 'Lái';
      $('oxy').hidden = me.oxygen >= 100;
      bar($('oxy-fill'), $('oxy-text'), me.oxygen, 100);
      els.dial.style.transform = `rotate(${sky.progress * 360}deg)`;
    },
  };
}
