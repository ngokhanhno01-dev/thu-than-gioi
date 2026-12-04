/* 00-loi-am-thanh.js — LÕI ÂM THANH Thú Thần Giới (BẢN CHỜ DUYỆT: chưa nạp vào game, chỉ dùng cho trang tools/nghe-thu-am-thanh.html).
   Khi được duyệt sẽ chuyển sang game-moi/ (ví dụ 122-am-thanh.js) và nạp trong index.html.
   Toàn bộ tiếng tạo bằng Web Audio API: KHÔNG dùng file âm thanh nào của bên thứ ba -> không bản quyền.

   Khai báo một tiếng:  TTGAudio.define(tên, function(c,out,t,o){...}, {id,group,label,dur,cd,pri,vary})
     c   = AudioContext hoặc OfflineAudioContext (CHỈ dùng c này, không dùng AudioContext toàn cục -> để render ra WAV được)
     out = nút đích để nối vào, t = thời điểm bắt đầu (giây, theo c.currentTime)
     o.rate = hệ số nhân cao độ (1 = gốc), o.r() = số ngẫu nhiên 0..1 (có seed nên render lặp lại được)
     dur = thời lượng ước tính (giây) — dùng để dọn node và độ dài khi render WAV
   Khai báo chuỗi có mốc thời gian:  TTGAudio.sequence(id, {label,group,dur,cues:[{t,snd,vol,rate,pan}]})
   Phát:  TTGAudio.play(tên,{vol,rate,pan,delay})   TTGAudio.playSeq(id)   TTGAudio.stop()
   Âm lượng: TTGAudio.setVolume('master'|'sfx'|'music',0..1), TTGAudio.mute(true|false) — lưu ở localStorage 'ttg-audio' (riêng, không đụng ttg-moi-data). */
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
