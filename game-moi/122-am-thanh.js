/* 122-am-thanh.js - ÂM THANH (SFX) Thú Thần Giới: lõi Web Audio + thư viện tiếng + API TTGSFX.
   Toàn bộ tiếng TẠO BẰNG CODE (Web Audio) -> không file âm thanh, không bản quyền. Âm lượng chung do thanh "Âm thanh" trong Cài đặt (91-cai-dat.js) chỉnh qua gain tổng.
   Lõi (TTGAudio): TTGAudio.define(tên, fn(c,out,t,o), meta) | sequence(id,{cues}) | play(tên,{vol,rate,pan,delay}) | playSeq(id) | mute(bool) | setVolume('sfx'|'master'|'music', 0..1).
   Thư viện tiếng ở khối dưới (TTGSFX.play('hit') ...). Chỗ GẮN tiếng vào game nằm ở 123-am-thanh-gan.js. Nghe thử mọi tiếng: tools/nghe-thu-am-thanh.html.
   Muốn đổi tiếng nào: sửa def('tên', ...) tương ứng; muốn thêm tiếng: def mới rồi gọi TTGSFX.play('tên'). */
(() => {
 'use strict';
 if (window.TTGAudio) return;
 const KEY = 'ttg-audio', SR = 44100, MAXV = 14;
 const defs = Object.create(null), seqs = Object.create(null), last = Object.create(null), voices = new Set();
 const S = { master: .8, sfx: .9, music: .5, mute: false };
 try { Object.assign(S, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) {}
 const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
 let ctx = null, main = null;

 /* số ngẫu nhiên có seed (mulberry32) */
 function rng(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
 }

 /* ===== bộ dụng cụ tổng hợp dùng chung (H) ===== */
 const nbuf = new WeakMap();
 function noiseBuf(c) {
  let b = nbuf.get(c);
  if (!b) {
   const n = Math.round(c.sampleRate * 2), r = rng(12345);
   b = c.createBuffer(1, n, c.sampleRate);
   const d = b.getChannelData(0);
   for (let i = 0; i < n; i++) d[i] = r() * 2 - 1;
   nbuf.set(c, b);
  }
  return b;
 }
 /* bao âm lượng: lên nhanh trong a giây tới pk, rồi tắt dần (mũ) tới hết dur */
 function env(c, out, t, pk, a, dur) {
  const g = c.createGain();
  a = Math.min(a, dur * .6);
  g.gain.setValueAtTime(.0001, t);
  g.gain.linearRampToValueAtTime(Math.max(pk, .0002), t + a);
  g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  g.connect(out);
  return g;
 }
 /* âm điệu: p = {f, f2 (quét tới), ft (thời gian quét), dur, type, vol, a, det} */
 function tone(c, out, t, p) {
  const o = c.createOscillator(), g = env(c, out, t, p.vol == null ? .3 : p.vol, p.a == null ? .005 : p.a, p.dur);
  o.type = p.type || 'sine';
  o.frequency.setValueAtTime(p.f, t);
  if (p.f2) o.frequency.exponentialRampToValueAtTime(p.f2, t + (p.ft || p.dur));
  if (p.det) o.detune.value = p.det;
  o.connect(g); o.start(t); o.stop(t + p.dur + .05);
 }
 /* tiếng ồn qua bộ lọc: p = {dur, type, f, f2, Q, vol, a, off} */
 function noise(c, out, t, p) {
  const s = c.createBufferSource(), f = c.createBiquadFilter(), g = env(c, out, t, p.vol == null ? .3 : p.vol, p.a == null ? .005 : p.a, p.dur);
  s.buffer = noiseBuf(c); s.loop = true;
  f.type = p.type || 'bandpass';
  f.frequency.setValueAtTime(p.f || 1000, t);
  if (p.f2) f.frequency.exponentialRampToValueAtTime(p.f2, t + p.dur);
  f.Q.value = p.Q || 1;
  s.connect(f); f.connect(g); s.start(t, p.off || 0); s.stop(t + p.dur + .05);
 }
 /* chuông: danh sách hài ba [[tỉ lệ, âm lượng, thời lượng]...] */
 function bell(c, out, t, f, parts, dur, vol) {
  parts.forEach((q, i) => tone(c, out, t, { f: f * q[0], vol: (vol || .22) * q[1], dur: dur * q[2], a: .003, det: i % 2 ? 4 : -3 }));
 }
 const H = { env, tone, noise, bell, rng };

 /* ===== chuỗi xử lý: sfx/music -> master -> nén -> loa ===== */
 function chain(c) {
  const comp = c.createDynamicsCompressor();
  comp.threshold.value = -14; comp.knee.value = 12; comp.ratio.value = 4; comp.attack.value = .003; comp.release.value = .2;
  const master = c.createGain(), sfx = c.createGain(), music = c.createGain();
  /* chặn mềm cuối chuỗi (tanh): đỉnh gắt bị bo tròn thay vì vỡ tiếng */
  const sat = c.createWaveShaper(), cv = new Float32Array(2049), k = 1.3;
  for (let i = 0; i < 2049; i++) cv[i] = k * Math.tanh((i / 1024 - 1) / k);   /* độ dốc 1 ở gần 0 (không đổi âm lượng nhỏ), trần ~0.84 */
  sat.curve = cv; sat.oversample = '2x';
  sfx.connect(master); music.connect(master); master.connect(comp); comp.connect(sat); sat.connect(c.destination);
  return { master, sfx, music };
 }
 function applyVol() {
  if (!main) return;
  const t = ctx.currentTime;
  main.master.gain.setTargetAtTime(S.mute ? 0 : S.master, t, .02);
  main.sfx.gain.setTargetAtTime(S.sfx, t, .02);
  main.music.gain.setTargetAtTime(S.music, t, .02);
 }
 function ensure() {
  if (ctx) return ctx;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  try { ctx = new AC({ latencyHint: 'interactive' }); } catch (e) { try { ctx = new AC(); } catch (e2) { return null; } }
  main = chain(ctx); applyVol();
  return ctx;
 }
 /* mở khóa âm thanh: gọi trong cú chạm của người chơi. Trả về Promise<boolean> */
 function unlock() {
  try {
   if (!ensure()) return Promise.resolve(false);
   if (ctx.state === 'running') return Promise.resolve(true);
   return ctx.resume().then(() => true, () => false);
  } catch (e) { return Promise.resolve(false); }
 }
 const EV = ['pointerdown', 'touchend', 'mousedown', 'keydown'];
 function onGesture() { unlock().then(ok => { if (ok) EV.forEach(e => removeEventListener(e, onGesture, true)); }); }
 EV.forEach(e => addEventListener(e, onGesture, true));
 document.addEventListener('visibilitychange', () => {
  if (!ctx) return;
  try { if (document.hidden) ctx.suspend(); else ctx.resume(); } catch (e) {}
 });

 /* ===== phát / dựng một tiếng, một chuỗi ===== */
 function runSound(c, out, t, name, o) {
  const d = defs[name];
  if (!d) return null;
  const g = c.createGain();
  g.gain.value = o.vol == null ? 1 : o.vol;
  if (o.pan && c.createStereoPanner) {
   const p = c.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, o.pan)); g.connect(p); p.connect(out);
  } else g.connect(out);
  d.fn(c, g, t, { rate: o.rate || 1, r: rng(o.seed == null ? (Math.random() * 4294967296) >>> 0 : o.seed) });
  return g;
 }
 function runSeq(c, out, t, id, o) {
  const q = seqs[id];
  if (!q) return;
  q.cues.forEach((k, i) => runSound(c, out, t + k.t, k.snd, {
   vol: (k.vol == null ? 1 : k.vol) * (o.vol == null ? 1 : o.vol),
   rate: (k.rate || 1) * (o.rate || 1), pan: k.pan, seed: o.seed == null ? null : o.seed + i * 977 }));
 }
 function hold(g, dur) {
  voices.add(g);
  setTimeout(() => { voices.delete(g); try { g.disconnect(); } catch (e) {} }, (dur + .5) * 1000);
 }
 function play(name, o) {
  o = o || {};
  if (S.mute || !ctx || ctx.state !== 'running') return false;
  const d = defs[name];
  if (!d) return false;
  const now = ctx.currentTime;
  if (now - (last[name] || -9) < (d.cd == null ? .04 : d.cd)) return false;
  if (voices.size >= MAXV && (d.pri || 1) < 2) return false;
  last[name] = now;
  const vary = d.vary == null ? .08 : d.vary;
  const g = runSound(ctx, main.sfx, now + (o.delay || 0) + .005, name, {
   vol: (o.vol == null ? 1 : o.vol) * (1 - Math.random() * .1), rate: (o.rate || 1) * (1 + (Math.random() - .5) * vary), pan: o.pan });
  if (g) hold(g, d.dur + (o.delay || 0));
  return !!g;
 }
 function playSeq(id, o) {
  o = o || {};
  const q = seqs[id];
  if (S.mute || !q || !ctx || ctx.state !== 'running') return false;
  const g = ctx.createGain();
  g.connect(main.sfx);
  runSeq(ctx, g, ctx.currentTime + .01, id, o);
  hold(g, q.dur);
  return true;
 }
 function stop() { voices.forEach(g => { try { g.disconnect(); } catch (e) {} }); voices.clear(); }

 /* ===== render ra AudioBuffer / WAV (cho nút "Tải WAV") ===== */
 function render(name, o) {
  o = o || {};
  const q = seqs[name], d = defs[name];
  if (!q && !d) return Promise.reject(new Error('Không có tiếng: ' + name));
  const OC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
  const oc = new OC(2, Math.ceil(SR * ((q ? q.dur : d.dur) + .5)), SR), ch = chain(oc);
  const opt = { vol: o.vol, rate: o.rate, seed: o.seed == null ? 1 : o.seed };
  if (q) runSeq(oc, ch.sfx, .02, name, opt); else runSound(oc, ch.sfx, .02, name, opt);
  return oc.startRendering();
 }
 function concat(bufs, gap) {
  const g = Math.round(SR * (gap == null ? .4 : gap)), n = bufs.reduce((a, b) => a + b.length + g, 0);
  const L = new Float32Array(n), R = new Float32Array(n);
  let p = 0;
  bufs.forEach(b => {
   const l = b.getChannelData(0), r = b.numberOfChannels > 1 ? b.getChannelData(1) : l;
   L.set(l, p); R.set(r, p); p += b.length + g;
  });
  return { length: n, numberOfChannels: 2, sampleRate: SR, getChannelData: i => i ? R : L };
 }
 function toWav(buf) {
  const n = buf.length, ch = Math.min(2, buf.numberOfChannels), sr = buf.sampleRate, len = 44 + n * ch * 2;
  const ab = new ArrayBuffer(len), dv = new DataView(ab);
  const w = (o, s) => { for (let i = 0; i < s.length; i++) dv.setUint8(o + i, s.charCodeAt(i)); };
  w(0, 'RIFF'); dv.setUint32(4, len - 8, true); w(8, 'WAVE'); w(12, 'fmt ');
  dv.setUint32(16, 16, true); dv.setUint16(20, 1, true); dv.setUint16(22, ch, true);
  dv.setUint32(24, sr, true); dv.setUint32(28, sr * ch * 2, true); dv.setUint16(32, ch * 2, true); dv.setUint16(34, 16, true);
  w(36, 'data'); dv.setUint32(40, n * ch * 2, true);
  const d = []; for (let c = 0; c < ch; c++) d.push(buf.getChannelData(c));
  let p = 44;
  for (let i = 0; i < n; i++) for (let c = 0; c < ch; c++) { const s = Math.max(-1, Math.min(1, d[c][i])); dv.setInt16(p, s < 0 ? s * 32768 : s * 32767, true); p += 2; }
  return new Blob([ab], { type: 'audio/wav' });
 }

 window.TTGAudio = {
  version: 1, H,
  define(name, fn, m) {
   m = m || {};
   defs[name] = { fn, id: m.id || name, group: m.group || 'Khác', label: m.label || name, dur: m.dur || 1.5, cd: m.cd, pri: m.pri, vary: m.vary };
  },
  sequence(id, q) { seqs[id] = { id: q.id || id, group: q.group || 'Khác', label: q.label || id, dur: q.dur, cues: q.cues }; },
  unlock, play, playSeq, stop, render, toWav, concat,
  setVolume(k, v) { if (k === 'master' || k === 'sfx' || k === 'music') { S[k] = Math.max(0, Math.min(1, +v || 0)); save(); applyVol(); } },
  mute(on) { S.mute = !!on; save(); applyVol(); },
  settings() { return Object.assign({}, S); },
  list() {
   return {
    sounds: Object.keys(defs).map(k => ({ name: k, id: defs[k].id, group: defs[k].group, label: defs[k].label, dur: defs[k].dur })),
    seqs: Object.keys(seqs).map(k => ({ name: k, id: seqs[k].id, group: seqs[k].group, label: seqs[k].label, dur: seqs[k].dur, cues: seqs[k].cues }))
   };
  },
  get ready() { return !!ctx && ctx.state === 'running'; }
 };
})();

/* ===================== THƯ VIỆN TIẾNG (tạo bằng code, không file) + TTGSFX ===================== */
(() => {
 'use strict';
 const A = window.TTGAudio;
 if (!A || window.TTGSFX) return;
 const H = A.H, T = H.tone, N = H.noise, B = H.bell;
 const def = (n, fn, m) => A.define(n, fn, m);
 const G = { ui: 'Giao diện', bt: 'Trận đấu', bat: 'Bắt thú', th: 'Thú', th2: 'Thưởng & Boss' };

 /* ---------- GIAO DIỆN ---------- */
 def('ui-tap', (c, o, t, x) => { T(c, o, t, { f: 1250 * x.rate, f2: 820 * x.rate, ft: .05, dur: .07, type: 'triangle', vol: .16, a: .002 }); N(c, o, t, { dur: .025, type: 'highpass', f: 4500, vol: .05, a: .001 }); }, { group: G.ui, label: 'Bấm nút', dur: .12, cd: .05, vary: .1 });
 def('ui-tick', (c, o, t, x) => { T(c, o, t, { f: 1800 * x.rate, f2: 1500 * x.rate, ft: .03, dur: .04, type: 'sine', vol: .1, a: .001 }); }, { group: G.ui, label: 'Tick thanh trượt', dur: .08, cd: .09, vary: .05 });
 def('ui-open', (c, o, t, x) => { N(c, o, t, { dur: .22, type: 'bandpass', f: 500 * x.rate, f2: 2600 * x.rate, Q: 1.2, vol: .12, a: .05 }); B(c, o, t + .05, 880 * x.rate, [[1, 1, 1], [2.01, .4, .6], [3, .2, .4]], .35, .1); }, { group: G.ui, label: 'Mở bảng', dur: .5, cd: .15 });
 def('ui-close', (c, o, t, x) => { N(c, o, t, { dur: .16, type: 'bandpass', f: 2200 * x.rate, f2: 450 * x.rate, Q: 1.1, vol: .1, a: .02 }); T(c, o, t, { f: 700 * x.rate, f2: 420 * x.rate, ft: .14, dur: .14, type: 'triangle', vol: .1 }); }, { group: G.ui, label: 'Đóng bảng', dur: .3, cd: .15 });
 def('ui-toast', (c, o, t, x) => { B(c, o, t, 1318 * x.rate, [[1, 1, 1], [2.7, .35, .5]], .4, .11); B(c, o, t + .09, 1760 * x.rate, [[1, 1, 1], [2.7, .3, .5]], .45, .09); }, { group: G.ui, label: 'Thông báo', dur: .7, cd: .25 });
 def('ui-confirm', (c, o, t, x) => { T(c, o, t, { f: 784 * x.rate, dur: .16, type: 'triangle', vol: .14 }); T(c, o, t + .1, { f: 988 * x.rate, dur: .24, type: 'triangle', vol: .14 }); }, { group: G.ui, label: 'Hỏi xác nhận', dur: .45, cd: .3 });
 def('ui-deny', (c, o, t, x) => { T(c, o, t, { f: 200 * x.rate, f2: 150 * x.rate, ft: .09, dur: .09, type: 'square', vol: .1 }); T(c, o, t + .11, { f: 180 * x.rate, f2: 130 * x.rate, ft: .1, dur: .1, type: 'square', vol: .1 }); }, { group: G.ui, label: 'Không được / lỗi', dur: .3, cd: .2 });
 def('ui-coin', (c, o, t, x) => { B(c, o, t, 1568 * x.rate, [[1, 1, 1], [2, .3, .5]], .3, .12); B(c, o, t + .07, 2093 * x.rate, [[1, 1, 1], [2, .3, .5]], .4, .12); }, { group: G.ui, label: 'Xu / mua', dur: .55, cd: .1 });

 /* ---------- TRẬN ĐẤU ---------- */
 def('atk-swing', (c, o, t, x) => { N(c, o, t, { dur: .2, type: 'bandpass', f: 500 * x.rate, f2: 2600 * x.rate, Q: .8, vol: .2, a: .03 }); T(c, o, t, { f: 240 * x.rate, f2: 120 * x.rate, dur: .12, type: 'sawtooth', vol: .05 }); }, { group: G.bt, label: 'Ra đòn (cận chiến)', dur: .28, cd: .3 });
 def('atk-cast', (c, o, t, x) => { T(c, o, t, { f: 380 * x.rate, f2: 1300 * x.rate, ft: .28, dur: .3, type: 'sine', vol: .14, a: .04 }); N(c, o, t, { dur: .25, type: 'highpass', f: 3000, f2: 7000, vol: .05, a: .05 }); B(c, o, t + .2, 1568 * x.rate, [[1, 1, 1], [2, .3, .5]], .3, .05); }, { group: G.bt, label: 'Ra đòn (đánh xa / phép)', dur: .55, cd: .3 });
 def('hit', (c, o, t, x) => { T(c, o, t, { f: 170 * x.rate, f2: 55 * x.rate, ft: .1, dur: .16, type: 'sine', vol: .45, a: .001 }); N(c, o, t, { dur: .09, type: 'lowpass', f: 2200, f2: 400, vol: .3, a: .001 }); N(c, o, t, { dur: .03, type: 'highpass', f: 3500, vol: .12, a: .001 }); }, { group: G.bt, label: 'Trúng đòn', dur: .25, cd: .06 });
 def('crit', (c, o, t, x) => { T(c, o, t, { f: 200 * x.rate, f2: 45 * x.rate, ft: .14, dur: .3, type: 'sine', vol: .55, a: .001 }); N(c, o, t, { dur: .12, type: 'lowpass', f: 3000, f2: 300, vol: .35, a: .001 }); B(c, o, t, 1760 * x.rate, [[1, 1, 1], [1.5, .5, .7], [2.76, .35, .5]], .7, .18); N(c, o, t, { dur: .3, type: 'highpass', f: 1500, f2: 8000, vol: .12, a: .01 }); }, { group: G.bt, label: 'Chí mạng', dur: .85, cd: .12, pri: 2 });
 def('dodge', (c, o, t, x) => { N(c, o, t, { dur: .14, type: 'highpass', f: 2500 * x.rate, f2: 7000 * x.rate, vol: .12, a: .02 }); T(c, o, t, { f: 1400 * x.rate, f2: 2400 * x.rate, ft: .1, dur: .1, type: 'triangle', vol: .08 }); }, { group: G.bt, label: 'Né', dur: .25, cd: .15 });
 def('stun', (c, o, t, x) => { [900, 760, 640].forEach((f, i) => T(c, o, t + i * .07, { f: f * x.rate, dur: .09, type: 'triangle', vol: .14 })); T(c, o, t, { f: 220 * x.rate, f2: 110 * x.rate, ft: .15, dur: .16, type: 'sine', vol: .3 }); }, { group: G.bt, label: 'Choáng', dur: .4, cd: .2 });
 def('block', (c, o, t, x) => { B(c, o, t, 640 * x.rate, [[1, 1, 1], [2.4, .8, .5], [4.1, .5, .3], [5.6, .3, .2]], .5, .2); N(c, o, t, { dur: .05, type: 'highpass', f: 3000, vol: .15, a: .001 }); }, { group: G.bt, label: 'Khiên đỡ', dur: .6, cd: .15 });
 def('heal', (c, o, t, x) => { [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => B(c, o, t + i * .07, f * x.rate, [[1, 1, 1], [2, .25, .6]], .45, .08)); }, { group: G.bt, label: 'Hồi máu', dur: .85, cd: .2 });
 def('burn', (c, o, t, x) => { for (let i = 0; i < 6; i++) N(c, o, t + x.r() * .35, { dur: .05 + x.r() * .04, type: 'highpass', f: 2500 + x.r() * 3000, vol: .12, a: .002 }); N(c, o, t, { dur: .4, type: 'lowpass', f: 300, vol: .08, a: .05 }); }, { group: G.bt, label: 'Thiêu đốt', dur: .55, cd: .3 });
 def('counter', (c, o, t, x) => { N(c, o, t, { dur: .12, type: 'bandpass', f: 3000 * x.rate, f2: 700 * x.rate, Q: 1, vol: .15, a: .01 }); B(c, o, t + .05, 900 * x.rate, [[1, 1, 1], [2.4, .6, .5], [4.1, .3, .3]], .5, .15); }, { group: G.bt, label: 'Phản đòn', dur: .6, cd: .2 });
 def('buff', (c, o, t, x) => { T(c, o, t, { f: 520 * x.rate, f2: 1040 * x.rate, ft: .25, dur: .3, type: 'triangle', vol: .12, a: .05 }); B(c, o, t + .18, 1760 * x.rate, [[1, 1, 1], [2, .3, .6]], .4, .08); }, { group: G.bt, label: 'Tăng chỉ số', dur: .6, cd: .25 });
 def('debuff', (c, o, t, x) => { T(c, o, t, { f: 520 * x.rate, f2: 180 * x.rate, ft: .3, dur: .35, type: 'sawtooth', vol: .07, a: .02 }); N(c, o, t, { dur: .3, type: 'lowpass', f: 1200, f2: 200, vol: .08, a: .02 }); }, { group: G.bt, label: 'Giảm chỉ số', dur: .5, cd: .25 });
 def('immune', (c, o, t, x) => { B(c, o, t, 1175 * x.rate, [[1, 1, 1], [2.01, .4, .6]], .5, .16); T(c, o, t, { f: 600 * x.rate, f2: 1500 * x.rate, ft: .2, dur: .2, type: 'sine', vol: .08 }); }, { group: G.bt, label: 'Miễn nhiễm', dur: .6, cd: .25 });
 def('ko', (c, o, t, x) => { T(c, o, t, { f: 330 * x.rate, f2: 55 * x.rate, ft: .55, dur: .6, type: 'sawtooth', vol: .12, a: .01 }); N(c, o, t, { dur: .5, type: 'lowpass', f: 900, f2: 100, vol: .15, a: .01 }); }, { group: G.bt, label: 'Gục', dur: .8, cd: .4, pri: 2 });
 def('note-bright', (c, o, t, x) => { T(c, o, t, { f: 523.25 * x.rate, dur: .5, type: 'triangle', vol: .2, a: .006 }); T(c, o, t, { f: 1046.5 * x.rate, dur: .4, type: 'sine', vol: .08, a: .006 }); }, { group: G.bt, label: 'Nốt sáng (dùng cho nhạc hiệu)', dur: .6 });
 def('note-dark', (c, o, t, x) => { T(c, o, t, { f: 440 * x.rate, dur: .6, type: 'triangle', vol: .18, a: .01 }); T(c, o, t, { f: 220 * x.rate, dur: .6, type: 'sine', vol: .1, a: .01 }); }, { group: G.bt, label: 'Nốt trầm (dùng cho nhạc hiệu)', dur: .7 });
 def('sparkle', (c, o, t, x) => { for (let i = 0; i < 5; i++) T(c, o, t + i * .05, { f: (2200 + x.r() * 2600) * x.rate, dur: .18, type: 'sine', vol: .05, a: .003 }); }, { group: G.bt, label: 'Lấp lánh', dur: .5 });
 A.sequence('win', { group: G.bt, label: 'THẮNG', dur: 1.4, cues: [{ t: 0, snd: 'note-bright', rate: 1 }, { t: .11, snd: 'note-bright', rate: 1.26 }, { t: .22, snd: 'note-bright', rate: 1.498 }, { t: .36, snd: 'note-bright', rate: 2, vol: 1.1 }, { t: .36, snd: 'sparkle' }] });
 A.sequence('lose', { group: G.bt, label: 'THUA', dur: 1.7, cues: [{ t: 0, snd: 'note-dark', rate: 1 }, { t: .2, snd: 'note-dark', rate: .794 }, { t: .4, snd: 'note-dark', rate: .667 }, { t: .65, snd: 'note-dark', rate: .5, vol: 1.1 }] });
 A.sequence('draw', { group: G.bt, label: 'HÒA', dur: 1, cues: [{ t: 0, snd: 'note-bright', rate: .89, vol: .8 }, { t: .18, snd: 'note-bright', rate: .89, vol: .8 }] });
 def('cd-beep', (c, o, t, x) => { T(c, o, t, { f: 660 * x.rate, dur: .16, type: 'square', vol: .12, a: .003 }); T(c, o, t, { f: 1320 * x.rate, dur: .1, type: 'sine', vol: .06, a: .003 }); }, { group: G.bt, label: 'Đếm ngược 3·2·1', dur: .25 });
 def('cd-go', (c, o, t, x) => { [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => T(c, o, t, { f: f * x.rate, dur: .6, type: i % 2 ? 'triangle' : 'sawtooth', vol: .08, a: .004 })); N(c, o, t, { dur: .35, type: 'bandpass', f: 600, f2: 5000, Q: .9, vol: .15, a: .02 }); T(c, o, t, { f: 90, f2: 50, ft: .3, dur: .4, type: 'sine', vol: .4, a: .002 }); }, { group: G.bt, label: 'CHIẾN!', dur: .9, pri: 2 });
 A.sequence('dem-nguoc', { group: G.bt, label: 'Đếm ngược 3·2·1·CHIẾN', dur: 3.5, cues: [{ t: 0, snd: 'cd-beep', rate: 1 }, { t: .85, snd: 'cd-beep', rate: 1.12 }, { t: 1.7, snd: 'cd-beep', rate: 1.26 }, { t: 2.55, snd: 'cd-go' }] });

 /* ---------- BẮT THÚ (khớp mốc thời gian 62-bat-thu.js: bay 750, trúng 150, bật 450, mở 400, hút 1400, rơi 350, rung 2900) ---------- */
 def('bat-fly', (c, o, t, x) => { N(c, o, t, { dur: .6, type: 'bandpass', f: 400 * x.rate, f2: 2400 * x.rate, Q: .9, vol: .12, a: .12 }); T(c, o, t, { f: 300 * x.rate, f2: 900 * x.rate, ft: .6, dur: .6, type: 'triangle', vol: .08, a: .1 }); }, { group: G.bat, label: 'Ném châu', dur: .8, cd: .3 });
 def('bat-trung', (c, o, t, x) => { T(c, o, t, { f: 500 * x.rate, f2: 250 * x.rate, ft: .1, dur: .1, type: 'triangle', vol: .25, a: .001 }); N(c, o, t, { dur: .04, type: 'highpass', f: 3000, vol: .12, a: .001 }); }, { group: G.bat, label: 'Châu trúng thú', dur: .2, cd: .2 });
 def('bat-bat', (c, o, t, x) => { T(c, o, t, { f: 300 * x.rate, f2: 760 * x.rate, ft: .22, dur: .3, type: 'sine', vol: .18, a: .01 }); }, { group: G.bat, label: 'Châu bật ngược', dur: .4, cd: .2 });
 def('bat-mo', (c, o, t, x) => { N(c, o, t, { dur: .35, type: 'bandpass', f: 800 * x.rate, f2: 4000 * x.rate, Q: 1, vol: .1, a: .05 }); B(c, o, t + .1, 1318 * x.rate, [[1, 1, 1], [2, .3, .6]], .4, .1); }, { group: G.bat, label: 'Châu mở', dur: .6, cd: .2 });
 def('bat-hut', (c, o, t, x) => { T(c, o, t, { f: 200 * x.rate, f2: 1600 * x.rate, ft: 1.3, dur: 1.35, type: 'triangle', vol: .12, a: .15 }); N(c, o, t, { dur: 1.3, type: 'bandpass', f: 400 * x.rate, f2: 3500 * x.rate, Q: 2, vol: .1, a: .2 }); T(c, o, t, { f: 100 * x.rate, f2: 400 * x.rate, ft: 1.3, dur: 1.35, type: 'sine', vol: .1, a: .2 }); }, { group: G.bat, label: 'Hút thú vào châu', dur: 1.5, cd: .5 });
 def('bat-roi', (c, o, t, x) => { T(c, o, t, { f: 140 * x.rate, f2: 70 * x.rate, ft: .15, dur: .2, type: 'sine', vol: .4, a: .001 }); N(c, o, t, { dur: .1, type: 'lowpass', f: 1500, f2: 300, vol: .2, a: .001 }); T(c, o, t + .02, { f: 1800 * x.rate, dur: .03, type: 'sine', vol: .08, a: .001 }); }, { group: G.bat, label: 'Châu đóng và rơi', dur: .4, cd: .3 });
 def('bat-rung-nhip', (c, o, t, x) => { T(c, o, t, { f: 260 * x.rate, f2: 180 * x.rate, ft: .22, dur: .22, type: 'triangle', vol: .15, a: .004 }); T(c, o, t, { f: 1100 * x.rate, f2: 700 * x.rate, ft: .08, dur: .08, type: 'sine', vol: .06, a: .002 }); }, { group: G.bat, label: 'Châu lắc (1 nhịp)', dur: .3 });
 A.sequence('bat-rung', { group: G.bat, label: 'Châu lắc 3 nhịp', dur: 2.5, cues: [{ t: 0, snd: 'bat-rung-nhip', rate: 1 }, { t: .9, snd: 'bat-rung-nhip', rate: 1.06 }, { t: 1.8, snd: 'bat-rung-nhip', rate: 1.12, vol: 1.2 }] });
 A.sequence('bat-ok', { group: G.bat, label: 'BẮT ĐƯỢC', dur: 1.4, cues: [{ t: 0, snd: 'note-bright', rate: 1.26 }, { t: .1, snd: 'note-bright', rate: 1.5 }, { t: .2, snd: 'note-bright', rate: 1.89 }, { t: .32, snd: 'note-bright', rate: 2.52 }, { t: .3, snd: 'sparkle' }] });
 def('bat-fail', (c, o, t, x) => { N(c, o, t, { dur: .2, type: 'bandpass', f: 1500, f2: 600, Q: 1, vol: .2, a: .002 }); T(c, o, t, { f: 700 * x.rate, f2: 200 * x.rate, ft: .4, dur: .45, type: 'triangle', vol: .15, a: .003 }); }, { group: G.bat, label: 'Thú thoát ra', dur: .6, cd: .3 });

 /* ---------- THÚ & THƯỞNG ---------- */
 def('evo-charge', (c, o, t, x) => { T(c, o, t, { f: 200 * x.rate, f2: 1600 * x.rate, ft: 2.8, dur: 2.9, type: 'sine', vol: .13, a: .5 }); T(c, o, t, { f: 300 * x.rate, f2: 2400 * x.rate, ft: 2.8, dur: 2.9, type: 'triangle', vol: .06, a: .5, det: 7 }); N(c, o, t, { dur: 2.9, type: 'bandpass', f: 500 * x.rate, f2: 6000 * x.rate, Q: 1.5, vol: .07, a: .8 }); }, { group: G.th, label: 'Dồn năng lượng (tiến hóa / tái sinh)', dur: 3, cd: 1, pri: 2, vary: .02 });
 def('evo-ok', (c, o, t, x) => { N(c, o, t, { dur: .5, type: 'bandpass', f: 600, f2: 7000, Q: .8, vol: .16, a: .02 }); [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => B(c, o, t + i * .08, f * x.rate, [[1, 1, 1], [2, .3, .6]], .9, .11)); T(c, o, t, { f: 80, f2: 50, ft: .4, dur: .5, type: 'sine', vol: .45, a: .002 }); for (let i = 0; i < 6; i++) T(c, o, t + .3 + i * .06, { f: (2200 + x.r() * 2600) * x.rate, dur: .2, type: 'sine', vol: .05, a: .003 }); }, { group: G.th, label: 'Tiến hóa / tái sinh THÀNH CÔNG', dur: 1.7, cd: .5, pri: 2, vary: .02 });
 def('evo-bad', (c, o, t, x) => { N(c, o, t, { dur: .6, type: 'lowpass', f: 1200, f2: 100, vol: .22, a: .005 }); T(c, o, t, { f: 200 * x.rate, f2: 45 * x.rate, ft: .8, dur: .9, type: 'sawtooth', vol: .1, a: .005 }); T(c, o, t + .05, { f: 150 * x.rate, f2: 40 * x.rate, ft: .8, dur: .9, type: 'square', vol: .05, a: .005 }); }, { group: G.th, label: 'Tiến hóa / tái sinh THẤT BẠI', dur: 1.1, cd: .5, pri: 2, vary: .02 });
 def('egg-open', (c, o, t, x) => { [0, .09, .19].forEach(d => N(c, o, t + d, { dur: .04, type: 'highpass', f: 2000, vol: .2, a: .001 })); T(c, o, t, { f: 300 * x.rate, f2: 900 * x.rate, ft: .3, dur: .3, type: 'triangle', vol: .1, a: .02 }); B(c, o, t + .28, 1568 * x.rate, [[1, 1, 1], [2, .3, .6]], .6, .12); }, { group: G.th, label: 'Mở / nở trứng', dur: .95, cd: .3 });
 def('loot', (c, o, t, x) => { [1568, 2093, 2637].forEach((f, i) => B(c, o, t + i * .06, f * x.rate, [[1, 1, 1], [2, .25, .5]], .5, .09)); }, { group: G.th2, label: 'Nhận vật phẩm rơi', dur: .75, cd: .2 });
 def('boss-warn', (c, o, t, x) => { T(c, o, t, { f: 110 * x.rate, f2: 98 * x.rate, ft: .9, dur: .9, type: 'triangle', vol: .2, a: .05 }); T(c, o, t, { f: 111 * x.rate, f2: 99 * x.rate, ft: .9, dur: .9, type: 'sawtooth', vol: .06, a: .05, det: 8 }); [0, .25, .5].forEach(d => T(c, o, t + d, { f: 220 * x.rate, dur: .12, type: 'square', vol: .06, a: .005 })); }, { group: G.th2, label: 'Boss xuất hiện', dur: 1.1, cd: .8, pri: 2 });

 /* ---------- API ngắn cho các file khác ---------- */
 const ROUTE = {
  'bat:fly': () => A.play('bat-fly'), 'bat:trung': () => A.play('bat-trung'), 'bat:bat': () => A.play('bat-bat'), 'bat:mo': () => A.play('bat-mo'),
  'bat:hut': () => A.play('bat-hut'), 'bat:roi': () => A.play('bat-roi'), 'bat:rung': () => A.playSeq('bat-rung'),
  'bat:ok': () => A.playSeq('bat-ok'), 'bat:fail': () => A.play('bat-fail')
 };
 window.TTGSFX = {
  play(n, o) { try { return A.play(n, o); } catch (e) { return false; } },
  seq(n, o) { try { return A.playSeq(n, o); } catch (e) { return false; } },
  ev(n) { try { const f = ROUTE[n]; if (f) f(); } catch (e) {} }
 };
})();

/* ===================== TIẾNG KỸ NĂNG (theo HỆ + riêng từng chiêu boss) ===================== */
(() => {
 'use strict';
 const A = window.TTGAudio;
 if (!A || !window.TTGSFX || window.TTGSFX.__sk) return;
 window.TTGSFX.__sk = 1;
 const H = A.H, T = H.tone, N = H.noise, B = H.bell;
 const def = (n, fn, m) => A.define(n, fn, m);
 const GK = 'Kỹ năng';
 const bellp = [[1, 1, 1], [2.4, .4, .5]];
 /* Mỗi họ tiếng có 2 phần: skw-<họ> = dồn lực (~.75s, chạy lúc bắt đầu chiêu), skh-<họ> = va chạm + dư âm (chạy lúc TRÚNG, ~.77s sau). */
 const FAM = {
  ice:   { n: ['highpass', 1500, 6000, 1, .1], t: ['sine', 500, 2400, .1], k: 100, kv: .5, b: ['highpass', 2500, 9000, .35, .3], bells: [2093, 2794, 3520], cr: [6, .45, 'highpass', 4000, 9000, .1], tl: ['highpass', 6000, 2500, 1, .07] },
  mist:  { n: ['bandpass', 300, 1800, .7, .13], t: ['triangle', 220, 660, .06], k: 70, kv: .3, b: ['lowpass', 1800, 300, .6, .2], bells: [659, 988], tl: ['bandpass', 900, 300, 1.2, .08] },
  moon:  { n: ['bandpass', 800, 5000, 1, .06], t: ['sine', 440, 1760, .1], k: 80, kv: .25, bells: [1175, 1568, 1976, 2349], bd: 1.2, bv: .1, tl: ['highpass', 5000, 3000, 1, .03] },
  nature:{ n: ['bandpass', 400, 1400, 2, .1], t: ['triangle', 180, 520, .08], k: 220, kv: .35, b: ['bandpass', 1200, 500, .3, .2], bells: [523, 659, 784], bv: .07, cr: [8, .5, 'bandpass', 1500, 4000, .06], tl: ['bandpass', 1000, 500, 1, .05] },
  water: { n: ['lowpass', 300, 2500, 1, .12], t: ['sine', 300, 900, .08], drops: 7, k: 90, kv: .4, b: ['lowpass', 2500, 200, .6, .3], bells: [1047, 1568], bv: .06, tl: ['lowpass', 1500, 200, 1.1, .1] },
  wind:  { n: ['bandpass', 300, 3500, .9, .18], t: ['sine', 200, 700, .04], k: 60, kv: .2, b: ['bandpass', 3500, 600, .5, .25], tl: ['bandpass', 1200, 400, 1.2, .1] },
  thunder:{ n: ['highpass', 2000, 6000, 1, .05], t: ['sawtooth', 100, 400, .05], zap: 10, k: 60, kv: .6, b: ['highpass', 800, 6000, .25, .4], rumble: .35, cr: [8, .5, 'highpass', 3000, 9000, .12], tl: ['lowpass', 500, 60, 1.2, .2] },
  dark:  { n: ['lowpass', 500, 150, 1, .14], t: ['sawtooth', 90, 60, .1], t2: ['triangle', 300, 120, .05], k: 50, kv: .55, b: ['lowpass', 900, 80, .9, .3], bells: [233, 277], bd: 1.4, bv: .08, tl: ['lowpass', 400, 60, 1.3, .15] },
  fire:  { n: ['bandpass', 200, 900, 1, .15], t: ['sawtooth', 90, 260, .05], zap: 8, k: 70, kv: .6, b: ['lowpass', 2500, 200, .8, .4], cr: [10, .8, 'highpass', 2500, 6500, .12], tl: ['lowpass', 700, 200, 1.2, .12] },
  earth: { n: ['lowpass', 400, 400, 1, .15], t: ['sine', 60, 90, .2], k: 55, kv: .7, b: ['lowpass', 1200, 100, .5, .45], cr: [6, .5, 'bandpass', 800, 2000, .18], tl: ['lowpass', 300, 60, 1.2, .15] },
  poison:{ n: ['bandpass', 600, 1500, 1.5, .1], t: ['triangle', 150, 400, .05], drops: 8, k: 90, kv: .3, b: ['bandpass', 2000, 800, .7, .2], tl: ['highpass', 3000, 1500, 1, .07] },
  metal: { n: ['highpass', 3000, 8000, 1, .12], t: ['sawtooth', 800, 3000, .06], k: 130, kv: .35, b: ['highpass', 3000, 3000, .1, .3], bells: [880, 1210, 2150], bd: .9, bv: .15, tl: ['highpass', 5000, 3000, .8, .05] },
  space: { n: ['bandpass', 400, 4000, 1.5, .08], t: ['sine', 200, 1800, .1], t2: ['sine', 400, 3600, .05], k: 70, kv: .4, b: ['bandpass', 4000, 200, 1, .3], bells: [440, 466], bd: 1.2, bv: .1, tl: ['bandpass', 800, 300, 1, .06] },
  holy:  { n: ['highpass', 2500, 6000, 1, .05], t: ['triangle', 392, 1568, .1], k: 80, kv: .35, bells: [523, 659, 784, 1047], bd: 1.3, bv: .1, tl: ['highpass', 5000, 3000, 1, .03] }
 };
 Object.keys(FAM).forEach(k => {
  const P = FAM[k];
  def('skw-' + k, (c, o, t, x) => {
   const n = P.n; N(c, o, t, { dur: .75, type: n[0], f: n[1] * x.rate, f2: n[2] * x.rate, Q: n[3], vol: n[4], a: .3 });
   const q = P.t; T(c, o, t, { f: q[1] * x.rate, f2: q[2] * x.rate, ft: .75, dur: .78, type: q[0], vol: q[3], a: .3 });
   if (P.t2) T(c, o, t, { f: P.t2[1] * x.rate, f2: P.t2[2] * x.rate, ft: .75, dur: .78, type: P.t2[0], vol: P.t2[3], a: .3 });
   for (let i = 0; i < (P.drops || 0); i++) { const f = (500 + x.r() * 900) * x.rate; T(c, o, t + x.r() * .6, { f, f2: f * 1.8, ft: .07, dur: .09, type: 'sine', vol: .06, a: .003 }); }
   for (let i = 0; i < (P.zap || 0); i++) N(c, o, t + .15 + x.r() * .55, { dur: .04, type: 'highpass', f: 3000 + x.r() * 5000, vol: .05 + i * .01, a: .001 });
  }, { group: GK, label: 'Dồn lực — ' + k, dur: .85, cd: .3, pri: 2, vary: .04 });
  def('skh-' + k, (c, o, t, x) => {
   T(c, o, t, { f: P.k * x.rate, f2: P.k * .4 * x.rate, ft: .25, dur: .4, type: 'sine', vol: P.kv, a: .002 });
   if (P.b) N(c, o, t, { dur: P.b[3], type: P.b[0], f: P.b[1], f2: P.b[2], vol: P.b[4], a: .002 });
   (P.bells || []).forEach((f, i) => B(c, o, t + .02 + i * .05, f * x.rate, bellp, P.bd || .8, P.bv || .09));
   if (P.cr) for (let i = 0; i < P.cr[0]; i++) N(c, o, t + x.r() * P.cr[1], { dur: .03 + x.r() * .03, type: P.cr[2], f: P.cr[3] + x.r() * (P.cr[4] - P.cr[3]), vol: P.cr[5], a: .001 });
   if (P.rumble) N(c, o, t, { dur: 1.2, type: 'lowpass', f: 400, f2: 60, vol: P.rumble, a: .01 });
   const l = P.tl; N(c, o, t + .05, { dur: l[3], type: l[0], f: l[1], f2: l[2], vol: l[4], a: .05 });
  }, { group: GK, label: 'Va chạm — ' + k, dur: 1.6, cd: .3, pri: 2, vary: .04 });
 });

 def('sk-intro', (c, o, t, x) => {   /* hiện tên chiêu (dừng trận ~0.9s) */
  T(c, o, t, { f: 110 * x.rate, f2: 220 * x.rate, ft: .8, dur: .9, type: 'sine', vol: .2, a: .3 });
  N(c, o, t, { dur: .8, type: 'bandpass', f: 400, f2: 3000, Q: 1, vol: .08, a: .4 });
  B(c, o, t + .5, 660 * x.rate, [[1, 1, 1], [2.76, .5, .6], [5.4, .25, .4]], 1.1, .18);
 }, { group: GK, label: 'Hiện tên chiêu', dur: 1.7, cd: .5, pri: 2, vary: .03 });
 def('sk-self', (c, o, t, x) => {   /* chiêu tự hồi / tự buff */
  T(c, o, t, { f: 300 * x.rate, f2: 900 * x.rate, ft: .6, dur: .7, type: 'triangle', vol: .1, a: .25 });
  [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => B(c, o, t + .5 + i * .08, f * x.rate, [[1, 1, 1], [2, .25, .6]], .7, .08));
 }, { group: GK, label: 'Chiêu tự hồi / buff', dur: 1.8, cd: .4, pri: 2 });
 def('sk-heavy', (c, o, t, x) => {   /* lớp nặng thêm cho chiêu đè (Băng Sơn Áp Đỉnh) */
  T(c, o, t, { f: 55 * x.rate, f2: 28 * x.rate, ft: .5, dur: .8, type: 'sine', vol: .6, a: .003 });
  N(c, o, t, { dur: 1.1, type: 'lowpass', f: 600, f2: 50, vol: .35, a: .005 });
  for (let i = 0; i < 5; i++) N(c, o, t + .05 + x.r() * .4, { dur: .05, type: 'bandpass', f: 600 + x.r() * 1400, vol: .2, a: .001 });
 }, { group: GK, label: 'Lớp nặng (đè / nện)', dur: 1.2, cd: .4, pri: 2 });
 def('sk-roar', (c, o, t, x) => {   /* tiếng rồng gầm (Viêm Long) */
  T(c, o, t, { f: 130 * x.rate, f2: 70 * x.rate, ft: .8, dur: .9, type: 'sawtooth', vol: .16, a: .06 });
  T(c, o, t, { f: 131 * x.rate, f2: 72 * x.rate, ft: .8, dur: .9, type: 'square', vol: .05, a: .06, det: 12 });
  N(c, o, t, { dur: .9, type: 'bandpass', f: 500, f2: 250, Q: 1.2, vol: .18, a: .06 });
 }, { group: GK, label: 'Rồng gầm', dur: 1, cd: .5, pri: 2 });

 /* ---------- 3 cảnh dài ---------- */
 def('sk-taicuc', (c, o, t, x) => {   /* Thái Cực Đồ: chiêng sâu + chuông âm dương, ~2.3s, trúng ở 1.5s */
  B(c, o, t, 196 * x.rate, [[1, 1, 1], [2.02, .6, .8], [3.01, .4, .6], [4.7, .25, .4]], 2.2, .22);
  T(c, o, t, { f: 98, f2: 90, ft: 2, dur: 2.2, type: 'sine', vol: .2, a: .05 });
  [1.5].forEach(d => { B(c, o, t + d, 523.25 * x.rate, bellp, 1, .12); B(c, o, t + d + .09, 392 * x.rate, bellp, 1, .12); });
 }, { group: GK, label: 'Thái Cực Đồ (boss Thần)', dur: 2.4, cd: 1, pri: 2, vary: .01 });
 def('sk-thoigian', (c, o, t, x) => {   /* Thời Gian Tỉnh Lặng: tua ngược + tích tắc dồn dập + thịch, trúng ở 1.5s */
  N(c, o, t, { dur: 1.3, type: 'bandpass', f: 4000, f2: 300, Q: 2, vol: .12, a: .1 });
  T(c, o, t, { f: 1800, f2: 200, ft: 1.3, dur: 1.4, type: 'sine', vol: .08, a: .1 });
  for (let i = 0; i < 10; i++) T(c, o, t + .1 + i * (.13 - i * .006), { f: 1400 + (i % 2) * 300, dur: .03, type: 'square', vol: .06 + i * .006, a: .001 });
  T(c, o, t + 1.5, { f: 70, f2: 35, ft: .5, dur: .8, type: 'sine', vol: .55, a: .003 });
  B(c, o, t + 1.5, 392 * x.rate, [[1, 1, 1], [1.5, .7, .8], [2.01, .4, .5]], 1.2, .14);
 }, { group: GK, label: 'Thời Gian Tỉnh Lặng (boss Thần)', dur: 2.5, cd: 1, pri: 2, vary: .01 });
 def('sk-tinhha', (c, o, t, x) => {   /* Tinh Hà Vẫn Lạc: cảnh ~11.8s, trúng ở 9.9s */
  T(c, o, t, { f: 55, f2: 110, ft: 9.5, dur: 9.9, type: 'sine', vol: .2, a: 2.5 });
  T(c, o, t, { f: 110, f2: 220, ft: 9.5, dur: 9.9, type: 'sawtooth', vol: .035, a: 3 });
  N(c, o, t, { dur: 9.7, type: 'bandpass', f: 200, f2: 3000, Q: 1, vol: .06, a: 3 });
  for (let i = 0; i < 24; i++) T(c, o, t + 1 + i * .36 + x.r() * .2, { f: 1800 + x.r() * 3200, dur: .3, type: 'sine', vol: .03 + i * .002, a: .005 });
  [2.2, 3.6, 4.8, 5.9, 6.8, 7.6, 8.3, 8.9, 9.3, 9.6].forEach((d, i) => { N(c, o, t + d, { dur: .55, type: 'bandpass', f: 3500, f2: 400, Q: 1.2, vol: .08 + i * .012, a: .1 }); T(c, o, t + d + .4, { f: 90, f2: 50, ft: .2, dur: .3, type: 'sine', vol: .1 + i * .02, a: .002 }); });
  const h = 9.9;
  T(c, o, t + h, { f: 45, f2: 24, ft: .8, dur: 1.5, type: 'sine', vol: .7, a: .003 });
  N(c, o, t + h, { dur: 1.9, type: 'lowpass', f: 2500, f2: 60, vol: .4, a: .005 });
  [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => B(c, o, t + h + .05 + i * .06, f * x.rate, bellp, 1.6, .1));
 }, { group: GK, label: 'Tinh Hà Vẫn Lạc (boss Thần, 11.8s)', dur: 12, cd: 3, pri: 2, vary: .01 });
})();
