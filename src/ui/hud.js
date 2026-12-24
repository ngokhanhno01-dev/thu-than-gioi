// HUD bằng DOM: dễ chỉnh CSS, sau này thêm túi đồ, chợ, chat.
import { contextAction, nearSea } from '../entities/boat.js';
import { dayNightAt, periodAt } from '../world/daynight.js';
import { createGauge, createDarkEye } from './gauges.js';
import { createAttackButton } from './attack.js';
import { createActionButton } from './actions.js';
import { createMinimap } from './minimap.js';

export function createHud(root, input) {
  const $ = (id) => root.querySelector(`#${id}`);
  const els = { phase: $('phase'), oxy: $('oxy') };
  const hpGauge = createGauge($('hp'), 'hp', 'Máu');
  const hungerGauge = createGauge($('hunger'), 'hunger', 'Đói');
  const oxyGauge = createGauge(els.oxy, 'oxy', 'Oxy');
  const darkEye = createDarkEye($('dark-eye'));
  const minimap = createMinimap($('minimap'));
  for (const [id, action] of [['btn-recall', 'recall'], ['btn-act', 'act'], ['btn-summon', 'summon'], ['btn-helm', 'helm']]) {
    $(id).addEventListener('click', (e) => { input.press(action); e.currentTarget.blur(); });
  }
  createAttackButton($('btn-attack'), input);
  const actButton = createActionButton($('btn-act'), 'talk', 'Nói chuyện');
  const helmButton = createActionButton($('btn-helm'), 'helm', 'Lái');
  createActionButton($('btn-summon'), 'boat', 'Gọi thuyền');
  createActionButton($('btn-recall'), 'recall', 'Biến về');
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
      darkEye(me.light, !!me.stalk?.active);
      els.phase.textContent = periodAt(world.time);
      const action = contextAction(world.map, me);
      $('btn-act').hidden = !action;
      if (action) actButton(action, { talk: 'Nói chuyện', board: 'Lên thuyền', leave: 'Lên bờ' }[action]);
      $('btn-summon').hidden = !me.hasBoat || !!me.boat?.aboard || !nearSea(world.map, me);
      $('btn-helm').hidden = !me.boat?.aboard;
      if (me.boat?.aboard) helmButton('helm', me.boat.helm ? 'Bỏ lái' : 'Lái');
      els.oxy.hidden = me.oxygen >= 100;
      oxyGauge(me.oxygen, 100);
      minimap(world, me);
      $('btn-attack').hidden = me.dead || me.swimming || !!me.boat?.aboard;
    },
  };
}
