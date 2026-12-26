// Điểm khởi động: tạo thế giới, nối input → mô phỏng → vẽ.
import './core/bufferFix.js';   // phải đứng đầu
import { CONFIG } from './config.js';
import { portraitPhone } from './core/screen.js';
import { createWorld, addPlayer, updateWorld } from './world/world.js';
import { createRenderer } from './render/renderer.js';
import { createInput } from './core/input.js';
import { paintJoystick } from './ui/joystick.js';
import { createHud } from './ui/hud.js';
import { createDeathScreen } from './ui/death.js';
import { createBoatShop } from './ui/boatShop.js';
import { createBag } from './ui/bag.js';
import { createCraft } from './ui/craft.js';
import { createBaitShop } from './ui/baitShop.js';
import { createSellShop } from './ui/sellShop.js';
import { createRodShop } from './ui/rodShop.js';
import { createStatus } from './ui/status.js';
import { mainAction } from './world/use.js';
import { contextAction, nearNpc } from './entities/boat.js';
import { showCreator } from './ui/creator.js';
import { createAccounts, snapshot, restore } from './entities/save.js';
import { createRumble } from './ui/rumble.js';
import { createBiteSound } from './ui/biteSound.js';
import { setupAppMode } from './ui/appMode.js';
import { fishReady } from './render/fish.js';

await fishReady;                  // icon cá trong balo vẽ một lần nên phải có ảnh trước

const canvas = document.getElementById('game');
const world = createWorld();
const me = addPlayer(world, 'local');
const renderer = createRenderer(canvas);
paintJoystick(document.getElementById('joystick'));
const input = createInput(canvas, document.getElementById('joystick'), renderer.screenToWorld, renderer.zoomBy);
const hud = createHud(document.getElementById('hud'), input);

const shop = createBoatShop(me, input);
const death = createDeathScreen(input);
const bag = createBag(me);
const craft = createCraft(me);
const baits = createBaitShop(me);
const sells = createSellShop(me);
const rods = createRodShop(me);
const status = createStatus(me);
const rumble = createRumble();
const biteSound = createBiteSound();

// Tạo nhân vật xong mới cho thế giới chạy.
let playing = false;
let storage = null;
try { storage = window.localStorage; } catch { /* trình duyệt chặn lưu */ }
const accounts = createAccounts(storage);
let who = null;
const save = () => { if (who) accounts.save(who, snapshot(me)); };
setInterval(save, 2000);
addEventListener('pagehide', save);
document.addEventListener('visibilitychange', () => { if (document.hidden) save(); });
showCreator(accounts, (character, record) => {
  Object.assign(me, character);                       // name: tên hiển thị; user: tên đăng nhập
  restore(me, record?.data);
  who = character;
  playing = true;
});

// Vòng lặp bước cố định: mô phỏng đều 60Hz dù màn hình 30/120Hz.
let last = performance.now(), acc = 0, attackWas = false;
function frame(now) {
  if (portraitPhone.matches) {          // đang cầm dọc: tạm dừng hẳn, đỡ nóng máy
    last = now;
    requestAnimationFrame(frame);
    return;
  }
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  acc += dt;
  while (acc >= CONFIG.step) {
    const intent = input.read();            // vẫn đọc để không dồn lệnh bấm lúc đang chọn
    if (playing && !shop.isOpen && !baits.isOpen && !sells.isOpen && !rods.isOpen) {
      const near = nearNpc(world.map, me), t = intent.tap;
      const tapped = near && t && Math.abs(t.x - near.x) < 60 && t.y > near.y - 180 && t.y < near.y + 30;
      const talkPress = intent.attack && !attackWas && mainAction(world, me) === 'talk';
      if (!me.boat?.aboard && me.fishing?.phase !== 'fight' && (tapped || talkPress || intent.talk || (intent.act && contextAction(world.map, me) === 'talk'))) {
        intent.moveTo = null; intent.attack = false; me.target = null; (near?.type === 'baitman' ? baits : near?.type === 'buyer' ? sells : near?.type === 'rodman' ? rods : shop).open();
      }
    }
    attackWas = intent.attack || (shop.isOpen && attackWas);
    if (playing && !shop.isOpen && !baits.isOpen && !sells.isOpen && !rods.isOpen) updateWorld(world, new Map([[me.id, intent]]), CONFIG.step);
    acc -= CONFIG.step;
  }
  if (playing) {                        // màn tạo nhân vật che kín, khỏi vẽ thế giới cho đỡ nóng máy
    renderer.draw(world, me.id, now / 1000, dt);
    hud.update(world, me);
  }
  death.update(me);
  bag();
  status();
  craft();
  rumble(me.fishing);
  biteSound(me.fishing);
  world.events.length = 0;
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Cửa sổ gỡ lỗi: gõ __game trong console để xem/chỉnh trạng thái.
window.__game = { world, me };
setupAppMode();
