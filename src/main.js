// Điểm khởi động: tạo thế giới, nối input → mô phỏng → vẽ.
import './core/bufferFix.js';   // phải đứng đầu
import { CONFIG } from './config.js';
import { portraitPhone } from './core/screen.js';
import { createWorld, addPlayer, updateWorld } from './world/world.js';
import { createRenderer } from './render/renderer.js';
import { createInput } from './core/input.js';
import { createHud } from './ui/hud.js';
import { setupAppMode } from './ui/appMode.js';

const canvas = document.getElementById('game');
const world = createWorld();
const me = addPlayer(world, 'local');
const renderer = createRenderer(canvas);
const input = createInput(canvas, document.getElementById('joystick'), renderer.screenToWorld);
const hud = createHud(document.getElementById('hud'), input);

// Vòng lặp bước cố định: mô phỏng đều 60Hz dù màn hình 30/120Hz.
let last = performance.now(), acc = 0;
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
    updateWorld(world, new Map([[me.id, input.read()]]), CONFIG.step);
    acc -= CONFIG.step;
  }
  renderer.draw(world, me.id, now / 1000, dt);
  hud.update(world, me);
  world.events.length = 0;
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Cửa sổ gỡ lỗi: gõ __game trong console để xem/chỉnh trạng thái.
window.__game = { world, me };
setupAppMode();
