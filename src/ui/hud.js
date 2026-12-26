// HUD bằng DOM: dễ chỉnh CSS, sau này thêm túi đồ, chợ, chat.
import { contextAction, canRepair } from '../entities/boat.js';
import { dayNightAt, periodAt } from '../world/daynight.js';
import { createGauge, createDarkEye } from './gauges.js';
import { createAttackButton } from './attack.js';
import { createActionButton } from './actions.js';
import { createMinimap } from './minimap.js';
import { mainAction } from '../world/use.js';

export function createHud(root, input) {
  const $ = (id) => root.querySelector(`#${id}`);
  const els = { phase: $('phase'), oxy: $('oxy') };
  const hpGauge = createGauge($('hp'), 'hp', 'Máu');
  const hungerGauge = createGauge($('hunger'), 'hunger', 'Đói');
  const thirstGauge = createGauge($('thirst'), 'thirst', 'Khát');
  const oxyGauge = createGauge(els.oxy, 'oxy', 'Oxy');
  const darkEye = createDarkEye($('dark-eye'));
  const minimap = createMinimap($('minimap'));
  for (const [id, action] of [['btn-recall', 'recall'], ['btn-act', 'act'], ['btn-helm', 'helm'], ['btn-cut', 'cut'], ['btn-repair', 'repair']]) {
    $(id).addEventListener('click', (e) => { input.press(action); e.currentTarget.blur(); });
  }
  const attackMode = createAttackButton($('btn-attack'), input);
  const actButton = createActionButton($('btn-act'), 'board', 'Lên thuyền');
  const helmButton = createActionButton($('btn-helm'), 'helm', 'Lái');
  createActionButton($('btn-recall'), 'recall', 'Biến về');
  createActionButton($('btn-cut'), 'cut', 'Buông cần');
  createActionButton($('btn-repair'), 'repair', 'Sửa thuyền');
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
      hpGauge(me.hp, me.maxHp);
      hungerGauge(me.hunger, me.maxHunger);
      thirstGauge(me.thirst, me.maxThirst);
      darkEye(me.light, !!me.stalk?.active);
      els.phase.textContent = periodAt(world.time);
      const action = contextAction(world.map, me);
      const boarding = action === 'board' || action === 'leave';           // nói chuyện có nút riêng trên đầu NPC
      $('btn-act').hidden = !boarding;
      if (boarding) actButton(action, action === 'board' ? 'Lên thuyền' : 'Lên bờ');
      $('btn-helm').hidden = !me.boat?.aboard;
      if (me.boat?.aboard) helmButton('helm', me.boat.helm ? 'Bỏ lái' : 'Lái');
      // đang kéo cá: nút lớn để đè kéo, nút Buông cần thế chỗ Biến về
      const fighting = me.fishing?.phase === 'fight';
      $('btn-cut').hidden = !fighting;
      $('btn-recall').hidden = fighting;
      if (fighting) $('btn-act').hidden = $('btn-helm').hidden = true;
      $('btn-repair').hidden = fighting || !canRepair(me);
      els.oxy.hidden = me.oxygen >= 100;
      oxyGauge(me.oxygen, 100);
      minimap(world, me);
      attackMode(mainAction(world, me));
      $('btn-bag').hidden = me.dead;
      // trên thuyền nút lớn để dành cho cần câu, chỉ hiện khi đang cầm đồ ăn
      $('btn-attack').hidden = me.dead || me.swimming || (!!me.boat?.aboard && !['eat', 'cast', 'reel', 'strike', 'fight'].includes(mainAction(world, me)));
    },
  };
}
