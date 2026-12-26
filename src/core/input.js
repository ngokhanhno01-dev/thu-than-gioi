import { portraitPhone } from './screen.js';

// Gom bàn phím, chuột, cảm ứng thành một "intent" duy nhất mỗi bước mô phỏng.
const JOY_RADIUS = 60;
const KEYS = {
  KeyW: [0, -1], ArrowUp: [0, -1], KeyS: [0, 1], ArrowDown: [0, 1],
  KeyA: [-1, 0], ArrowLeft: [-1, 0], KeyD: [1, 0], ArrowRight: [1, 0],
};

export function createInput(canvas, joyEl, screenToWorld, zoomBy) {
  const down = new Set();
  const once = { recall: false, skipPhase: false };
  let joy = null;        // { id, x, y, dx, dy }
  let attackHeld = false, spaceHeld = false;
  let mouseHeld = false, mouse = null, click = null;

  addEventListener('keydown', (e) => {
    if (e.target instanceof HTMLInputElement) return;   // đang gõ tên: để phím cho ô chữ
    if (KEYS[e.code]) { down.add(e.code); e.preventDefault(); }
    if (e.repeat) return;
    if (e.code === 'KeyB' || e.code === 'KeyR') once.recall = true;
    if (e.code === 'KeyT') once.skipPhase = true;
    if (e.code === 'KeyE') once.act = true;
    if (e.code === 'KeyF') once.helm = true;
    if (e.code === 'Space') { once.attack = spaceHeld = true; e.preventDefault(); }
  });
  addEventListener('keyup', (e) => { down.delete(e.code); if (e.code === 'Space') spaceHeld = false; });
  const touches = new Map();                          // ngón đang chạm màn chơi
  let pinch = null;                                   // đang chụm: khoảng cách hai ngón lần trước
  const spread = () => { const [a, b] = [...touches.values()]; return Math.hypot(a.x - b.x, a.y - b.y); };
  const release = () => { touches.clear(); pinch = null; down.clear(); attackHeld = spaceHeld = false; joy = null; mouseHeld = false; joyEl.hidden = true; };
  addEventListener('blur', release);
  portraitPhone.addEventListener('change', release);   // xoay máy thì nhả joystick
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());

  let press = null, tap = null;                       // chạm nhanh tại chỗ = bấm vào vật
  canvas.addEventListener('pointerdown', (e) => {
    press = { x: e.clientX, y: e.clientY, t: e.timeStamp };
    canvas.setPointerCapture(e.pointerId);
    if (e.pointerType === 'mouse') { mouseHeld = true; mouse = click = { x: e.clientX, y: e.clientY }; return; }
    touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
    // Ngón thứ hai đặt xuống khi chưa đẩy joystick = chụm để thu phóng. Đang chạy thì kệ, khỏi khựng lại.
    if (touches.size === 2 && !joy?.dx && !joy?.dy) { pinch = spread(); joy = press = null; joyEl.hidden = true; return; }
    if (joy || touches.size > 1) return;     // joystick "nổi": hiện ngay chỗ ngón tay chạm
    joy = { id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, dy: 0 };
    joyEl.hidden = false;
    joyEl.style.left = `${joy.x}px`;
    joyEl.style.top = `${joy.y}px`;
    joyEl.firstElementChild.style.transform = 'translate(-50%, -50%)';
    joyEl.firstElementChild.firstElementChild.style.transform = '';   // con mắt nhìn thẳng
  });
  canvas.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'mouse') { mouse = { x: e.clientX, y: e.clientY }; return; }
    if (touches.has(e.pointerId)) touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pinch !== null) {
      if (touches.size < 2) return;
      const d = spread();
      if (pinch > 0 && d > 0) zoomBy(d / pinch);
      pinch = d;
      return;
    }
    if (!joy || e.pointerId !== joy.id) return;
    let dx = e.clientX - joy.x, dy = e.clientY - joy.y;
    const d = Math.hypot(dx, dy);
    if (d > JOY_RADIUS) { dx *= JOY_RADIUS / d; dy *= JOY_RADIUS / d; }
    joy.dx = d < 8 ? 0 : dx / JOY_RADIUS;
    joy.dy = d < 8 ? 0 : dy / JOY_RADIUS;
    joyEl.firstElementChild.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`;
    joyEl.firstElementChild.firstElementChild.style.transform = `translate(${(dx / JOY_RADIUS) * 10}px, ${(dy / JOY_RADIUS) * 7}px)`;
  });
  const up = (e) => {
    touches.delete(e.pointerId);
    if (pinch !== null) {                             // nhấc hết tay mới chơi tiếp, ngón còn lại không thành joystick
      if (!touches.size) pinch = null;
      return;
    }
    if (e.type === 'pointerup' && press && e.timeStamp - press.t < 300 && Math.hypot(e.clientX - press.x, e.clientY - press.y) < 12) tap = press;
    if (e.pointerType === 'mouse') mouseHeld = false;
    else if (joy && e.pointerId === joy.id) { joy = null; joyEl.hidden = true; }
  };
  canvas.addEventListener('pointerup', up);
  canvas.addEventListener('pointercancel', up);

  return {
    press(action) { once[action] = true; },
    holdAttack(on) { attackHeld = on; if (on) once.attack = true; },
    read() {
      let mx = 0, my = 0;
      for (const code of down) { mx += KEYS[code][0]; my += KEYS[code][1]; }
      if (joy) { mx += joy.dx; my += joy.dy; }
      // Bấm 1 lần = đi tới điểm đó; giữ chuột = đi theo con trỏ.
      const point = mouseHeld ? mouse : click;
      const intent = { mx, my, moveTo: point ? screenToWorld(point.x, point.y) : null, ...once, attack: attackHeld || spaceHeld || !!once.attack, tap: tap ? screenToWorld(tap.x, tap.y) : null };
      click = tap = null;
      once.recall = once.skipPhase = once.act = once.talk = once.summon = once.helm = once.respawn = once.cut = once.attack = once.repair = false;
      return intent;
    },
  };
}
