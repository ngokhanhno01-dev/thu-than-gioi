/* 122-am-thanh.js - ÂM THANH (SFX) Thú Thần Giới: lõi Web Audio + thư viện tiếng + API TTGSFX.
   Toàn bộ tiếng TẠO BẰNG CODE (Web Audio) -> không file âm thanh, không bản quyền. Âm lượng chung do thanh "Âm thanh" trong Cài đặt (91-cai-dat.js) chỉnh qua gain tổng.
   Lõi (TTGAudio): TTGAudio.define(tên, fn(c,out,t,o), meta) | sequence(id,{cues}) | play(tên,{vol,rate,pan,delay}) | playSeq(id) | mute(bool) | setVolume('sfx'|'master'|'music', 0..1).
   Thư viện tiếng ở khối dưới (TTGSFX.play('hit') ...). Chỗ GẮN tiếng vào game nằm ở 123-am-thanh-gan.js. Nghe thử mọi tiếng: tools/nghe-thu-am-thanh.html.
   Muốn đổi tiếng nào: sửa def('tên', ...) tương ứng; muốn thêm tiếng: def mới rồi gọi TTGSFX.play('tên').
   [02/12/2026 nâng cấp] Tiếng đòn / kỹ năng làm lại cho "đã tai", hết kiểu tít tít: (1) VANG reverb tạo bằng code (meta `wet`); (2) CHẤT LIỆU dựng sẵn lách tách lửa / sỏi đá / bọt nước /
   thủy tinh vỡ / tĩnh điện (H.tex); (3) bao âm lượng kiểu nổ `tau` + méo mềm `drv` + lọc quét cho dao động (lp/lp2); (4) bộ dựng nặng H.boom (nổ nhiều lớp) và H.clang (kim loại);
   (5) mỗi HỆ kỹ năng một kiểu va chạm riêng (nổ lửa, sét + sấm, băng vỡ, nước bắn, đá nứt, gió cắt, hố đen, kiếm kim loại, trọng lực, ánh sáng).
   Cân to / nhỏ từng tiếng: bảng LEVEL (dB) ở CUỐI file. Giữ nguyên tên mọi tiếng nên 123-am-thanh-gan.js không đổi. */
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
 /* bao âm lượng: lên nhanh trong a giây tới pk, rồi tắt dần tới hết dur.
    Không có tau: tắt theo hàm mũ trọn dur (kiểu cũ).
    Có tau (giây): tắt theo hằng số thời gian tau -> thân tiếng giữ lâu hơn rồi mới nhỏ dần (kiểu tiếng nổ / chuông / va chạm);
    tự khống chế để cuối dur còn <= -60 dB (không bị cắt "tách"). */
 function env(c, out, t, pk, a, dur, tau) {
  const g = c.createGain();
  a = Math.min(a, dur * .6);
  g.gain.setValueAtTime(.0001, t);
  g.gain.linearRampToValueAtTime(Math.max(pk, .0002), t + a);
  if (tau) g.gain.setTargetAtTime(.0001, t + a, Math.max(.004, Math.min(tau, (dur - a) / 7)));
  else g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  g.connect(out);
  return g;
 }
 /* bão hòa mềm (tanh): làm tiếng "dày", gắt như đòn đánh / nổ. k lớn = méo nhiều. Đặt SAU bao âm lượng nên chỗ to méo hơn chỗ nhỏ */
 const dcv = {};
 function drive(c, out, k) {
  const w = c.createWaveShaper();
  if (!dcv[k]) { const a = new Float32Array(1025), tk = Math.tanh(k); for (let i = 0; i < 1025; i++) a[i] = Math.tanh(k * (i / 512 - 1)) / tk; dcv[k] = a; }
  w.curve = dcv[k]; w.connect(out);
  return w;
 }
 /* âm điệu: p = {f, f2 (quét tới), ft (thời gian quét), dur, type, vol, a, tau, det, drv (méo), lp/lp2 (lọc thấp, quét), lpq} */
 function tone(c, out, t, p) {
  const o = c.createOscillator(), g = env(c, p.drv ? drive(c, out, p.drv) : out, t, p.vol == null ? .3 : p.vol, p.a == null ? .005 : p.a, p.dur, p.tau);
  o.type = p.type || 'sine';
  o.frequency.setValueAtTime(p.f, t);
  if (p.f2) o.frequency.exponentialRampToValueAtTime(p.f2, t + (p.ft || p.dur));
  if (p.det) o.detune.value = p.det;
  if (p.lp) {
   const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.setValueAtTime(p.lp, t);
   if (p.lp2) f.frequency.exponentialRampToValueAtTime(p.lp2, t + (p.ft || p.dur));
   f.Q.value = p.lpq || .8; o.connect(f); f.connect(g);
  } else o.connect(g);
  o.start(t); o.stop(t + p.dur + .05);
 }
 /* tiếng ồn qua bộ lọc: p = {dur, type, f, f2, ft (thời gian quét lọc), Q, vol, a, tau, drv, off}. Mỗi lần phát lấy đoạn nhiễu ngẫu nhiên khác nhau -> không bị "lặp y hệt" */
 function noise(c, out, t, p) {
  const s = c.createBufferSource(), f = c.createBiquadFilter(), g = env(c, p.drv ? drive(c, out, p.drv) : out, t, p.vol == null ? .3 : p.vol, p.a == null ? .005 : p.a, p.dur, p.tau);
  s.buffer = noiseBuf(c); s.loop = true;
  f.type = p.type || 'bandpass';
  f.frequency.setValueAtTime(p.f || 1000, t);
  if (p.f2) f.frequency.exponentialRampToValueAtTime(p.f2, t + (p.ft || p.dur));
  f.Q.value = p.Q || 1;
  s.connect(f); f.connect(g); s.start(t, p.off == null ? Math.random() * 1.6 : p.off); s.stop(t + p.dur + .05);
 }
 /* ===== CHẤT LIỆU dựng sẵn (1.8s, tạo 1 lần/ngữ cảnh): lách tách lửa, sỏi đá, bọt nước, thủy tinh vỡ, tĩnh điện.
    Phát lại qua bộ lọc + bao âm lượng = 3 nút thay vì hàng chục nút -> nhẹ máy mà tiếng "thật" hơn. ===== */
 const tbuf = new WeakMap(), TWO_PI = 6.2831853;
 const GEN = {
  crackle(d, n, sr, r) {   /* lách tách dày lúc đầu, thưa dần: lửa cháy, băng nứt, gỗ gãy */
   let tt = 0;
   while (tt < 1.7) {
    tt += -Math.log(1 - r()) / (30 + 230 * Math.exp(-tt / .8));
    const i0 = Math.round(tt * sr); if (i0 >= n - 400) break;
    const a = (.2 + .8 * r() * r()) * (.3 + .7 * Math.exp(-tt / 1.1)), L = Math.round((.001 + r() * .005) * sr);
    for (let j = 0; j < L && i0 + j < n; j++) d[i0 + j] += (r() * 2 - 1) * a * Math.exp(-4 * j / L);
    if (r() < .12) { const L2 = Math.round(.009 * sr), f = 180 + r() * 320; for (let j = 0; j < L2 && i0 + j < n; j++) d[i0 + j] += Math.sin(TWO_PI * f * j / sr) * a * 1.1 * Math.exp(-5 * j / L2); }
   }
  },
  gravel(d, n, sr, r) {   /* đá sỏi lăn, vụn đất đá rơi */
   let tt = 0;
   while (tt < 1.7) {
    tt += -Math.log(1 - r()) / (14 + 90 * Math.exp(-tt / .7));
    const i0 = Math.round(tt * sr); if (i0 >= n - 2000) break;
    const a = (.25 + .75 * r()) * (.35 + .65 * Math.exp(-tt / .9)), L = Math.round((.004 + r() * .012) * sr);
    let lp = 0;
    for (let j = 0; j < L && i0 + j < n; j++) { lp += ((r() * 2 - 1) - lp) * .45; d[i0 + j] += lp * a * Math.exp(-3.5 * j / L); }
    if (r() < .3) { const L2 = Math.round(.03 * sr), f = 55 + r() * 90; for (let j = 0; j < L2 && i0 + j < n; j++) d[i0 + j] += Math.sin(TWO_PI * f * j / sr) * a * .9 * Math.exp(-4 * j / L2); }
   }
  },
  bubbles(d, n, sr, r) {   /* bọt nước nổ lục bục */
   for (let q = 0; q < 46; q++) {
    const t0 = Math.pow(r(), 1.25) * 1.55, f0 = 230 + r() * 720, L = Math.round((.025 + r() * .06) * sr), rise = 1.5 + r() * 1.1, a = (.3 + .7 * r()) * (1 - t0 / 2.5), i0 = Math.round(t0 * sr);
    let ph = 0;
    for (let j = 0; j < L && i0 + j < n; j++) { const u = j / L; ph += TWO_PI * f0 * (1 + (rise - 1) * Math.pow(u, .7)) / sr; d[i0 + j] += Math.sin(ph) * a * (1 - Math.exp(-u * 14)) * Math.exp(-3.2 * u); }
   }
  },
  glass(d, n, sr, r) {   /* mảnh thủy tinh / băng vỡ leng keng, cao, tập trung lúc đầu */
   for (let q = 0; q < 70; q++) {
    const t0 = Math.pow(r(), 1.8) * 1.5, f = 2200 + r() * 7300, tau = (.03 + r() * .2) * sr, a = (.2 + .8 * r()) * (1 - t0 / 2.2), i0 = Math.round(t0 * sr), L = Math.min(Math.round(tau * 5), n - i0);
    for (let j = 0; j < L; j++) d[i0 + j] += Math.sin(TWO_PI * f * j / sr) * a * Math.exp(-j / tau);
    if (i0 + 1 < n) d[i0] += (r() * 2 - 1) * a * .6;
   }
  },
  static(d, n, sr, r) {   /* tĩnh điện xèo xèo của sét */
   let i = 0, prev = 0;
   while (i < n) {
    const L = Math.round((.003 + r() * .02) * sr), a = .3 + .7 * r();
    for (let j = 0; j < L && i + j < n; j++) { const v = r() * 2 - 1; d[i + j] = (v - prev) * a; prev = v; }
    i += L + Math.round((.002 + r() * .03) * sr);
   }
  }
 };
 function texBuf(c, kind) {
  let m = tbuf.get(c); if (!m) { m = {}; tbuf.set(c, m); }
  if (m[kind]) return m[kind];
  const sr = c.sampleRate, n = Math.round(sr * 1.8), b = c.createBuffer(1, n, sr), d = b.getChannelData(0);
  GEN[kind](d, n, sr, rng(kind.length * 7919 + kind.charCodeAt(0) * 131));
  let pk = 0; for (let i = 0; i < n; i++) { const v = Math.abs(d[i]); if (v > pk) pk = v; }
  const k = .9 / (pk || 1); for (let i = 0; i < n; i++) d[i] *= k;
  return (m[kind] = b);
 }
 /* phát chất liệu: p = {kind: crackle|gravel|bubbles|glass|static, dur, vol, a, tau, rate, off, type, f, f2, ft, Q, drv} */
 function tex(c, out, t, p) {
  const s = c.createBufferSource(), g = env(c, p.drv ? drive(c, out, p.drv) : out, t, p.vol == null ? .3 : p.vol, p.a == null ? .003 : p.a, p.dur, p.tau);
  s.buffer = texBuf(c, p.kind); s.playbackRate.value = p.rate || 1;
  if (p.type) {
   const f = c.createBiquadFilter(); f.type = p.type; f.frequency.setValueAtTime(p.f || 1000, t);
   if (p.f2) f.frequency.exponentialRampToValueAtTime(p.f2, t + (p.ft || p.dur));
   f.Q.value = p.Q || .7; s.connect(f); f.connect(g);
  } else s.connect(g);
  s.start(t, p.off == null ? Math.random() * .25 : p.off); s.stop(t + p.dur + .05);
 }
 /* chuông: danh sách hài ba [[tỉ lệ, âm lượng, thời lượng]...] */
 function bell(c, out, t, f, parts, dur, vol) {
  parts.forEach((q, i) => tone(c, out, t, { f: f * q[0], vol: (vol || .22) * q[1], dur: dur * q[2], tau: dur * q[2] / 5, a: .003, det: i % 2 ? 4 : -3 }));
 }
 const H = { env, tone, noise, bell, rng, tex, drive };

 /* đáp ứng xung của "hang đá nhỏ": nhiễu tắt dần, càng về sau càng tối (hấp thụ treble); hai kênh khác nhau cho tiếng rộng */
 function makeIR(c, dur, decay, seed) {
  const sr = c.sampleRate, n = Math.round(sr * dur), b = c.createBuffer(2, n, sr);
  for (let ch = 0; ch < 2; ch++) {
   const d = b.getChannelData(ch), r = rng(seed + ch * 101);
   let lp = 0;
   for (let i = 0; i < n; i++) {
    const u = i / n;
    lp += ((r() * 2 - 1) - lp) * Math.max(.12, .75 - .62 * u);
    d[i] = lp * Math.exp(-decay * u) * Math.min(1, i / (sr * .008));
   }
  }
  return b;
 }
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
  /* VANG (reverb): tiếng nào có meta `wet` sẽ gửi một phần vào đây (xem runSound). Đầu ra quay lại bus sfx nên vẫn theo thanh "Âm thanh" trong Cài đặt */
  try {
   const rv = c.createConvolver(), rin = c.createGain(), rout = c.createGain();
   rv.buffer = makeIR(c, 1.2, 5.2, 4242); rout.gain.value = .85;
   rin.connect(rv); rv.connect(rout); rout.connect(sfx);
   c.__ttgRev = rin;
  } catch (e) {}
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
  setTimeout(() => { try { Object.keys(GEN).forEach(k => texBuf(ctx, k)); } catch (e) {} }, 500);   /* dựng sẵn chất liệu lúc rảnh để lần đầu phát không khựng */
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
  g.gain.value = (o.vol == null ? 1 : o.vol) * (d.gain || 1);
  if (o.pan && c.createStereoPanner) {
   const p = c.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, o.pan)); g.connect(p); p.connect(out);
  } else g.connect(out);
  if (d.wet && c.__ttgRev) { const w = c.createGain(); w.gain.value = d.wet; g.connect(w); w.connect(c.__ttgRev); }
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
  const oc = new OC(2, Math.ceil(SR * ((q ? q.dur : d.dur) + 1.6)), SR), ch = chain(oc);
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
   defs[name] = { fn, id: m.id || name, group: m.group || 'Khác', label: m.label || name, dur: m.dur || 1.5, cd: m.cd, pri: m.pri, vary: m.vary, wet: m.wet };
  },
  sequence(id, q) { seqs[id] = { id: q.id || id, group: q.group || 'Khác', label: q.label || id, dur: q.dur, cues: q.cues }; },
  unlock, play, playSeq, stop, render, toWav, concat,
  setGain(name, g) { if (defs[name]) defs[name].gain = g; },   /* hệ số cân âm lượng từng tiếng (bảng LEVEL ở cuối file) */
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
 const TX = H.tex;
 /* ===== BỘ DỰNG TIẾNG NẶNG dùng chung (cả tiếng trận lẫn kỹ năng) =====
    boom: nổ / va chạm nhiều lớp = sub rơi tần + thân nhiễu quét xuống + "bốp" giữa + click sáng + đuôi ầm.
      p = {s: cỡ 0..1, v: âm lượng, f: tần số sub (Hz), br: độ sáng 0..1, tail: hệ số đuôi, d: trễ (giây)} */
 H.boom = (c, o, t, x, p) => {
  const s = p.s, v = p.v == null ? 1 : p.v, f = (p.f || 70) * x.rate, tl = p.tail || 1, br = p.br == null ? .6 : p.br;
  t += p.d || 0;
  T(c, o, t, { f: f * 2.4, f2: f * .55, ft: .16 + .22 * s, dur: .45 + 1.2 * s * tl, tau: .08 + .2 * s * tl, type: 'sine', vol: .5 * v, a: .0015, drv: 1.8 });
  N(c, o, t, { dur: .3 + 1.1 * s * tl, type: 'lowpass', f: 1500 + 3500 * br, f2: 100, ft: .25 + .5 * s, Q: .7, vol: .5 * v, a: .0015, tau: .05 + .2 * s * tl, drv: 2.5 });
  N(c, o, t, { dur: .16, type: 'bandpass', f: 1300 * x.rate, f2: 450, Q: 1, vol: .38 * v, a: .0008, tau: .035, drv: 2 });
  N(c, o, t, { dur: .05, type: 'highpass', f: 3200, vol: (.1 + .3 * br) * v, a: .0004, tau: .012 });
  if (s > .25) N(c, o, t + .03, { dur: .5 + 1.5 * s * tl, type: 'lowpass', f: 230, f2: 42, Q: .5, vol: .38 * v * s, a: .05, tau: .22 + .5 * s * tl });
 };
 /* clang: kim loại va nhau = các hài KHÔNG nguyên (kiểu chuông / tấm kim loại) + click + thịch. p = {f, v, dur} */
 H.clang = (c, o, t, x, p) => {
  const v = p.v == null ? 1 : p.v, d = p.dur || .8;
  [[1, 1, 1], [2.32, .85, .8], [3.71, .7, .62], [5.18, .55, .5], [7.45, .38, .36], [10.1, .25, .26]].forEach((q, i) =>
   T(c, o, t, { f: p.f * q[0] * x.rate, vol: .15 * v * q[1], dur: d * q[2], tau: d * q[2] / 5.5, a: .0008, det: i % 2 ? 5 : -4 }));
  N(c, o, t, { dur: .06, type: 'bandpass', f: 3200, Q: .8, vol: .4 * v, a: .0004, tau: .014, drv: 1.5 });
  T(c, o, t, { f: 150 * x.rate, f2: 70 * x.rate, ft: .08, dur: .22, tau: .05, vol: .3 * v, a: .001, drv: 1.5 });
 };
 const boom = H.boom, clang = H.clang;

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
 def('atk-swing', (c, o, t, x) => { const R = x.rate;   /* vung đòn: xé gió */
  N(c, o, t, { dur: .3, type: 'bandpass', f: 260 * R, f2: 2000 * R, Q: 1.4, vol: .4, a: .08, tau: .07 });
  N(c, o, t + .03, { dur: .22, type: 'highpass', f: 2200, f2: 5500, vol: .04, a: .06, tau: .05 });
  T(c, o, t, { f: 170 * R, f2: 85 * R, ft: .2, dur: .24, type: 'sawtooth', vol: .06, a: .04, tau: .06, lp: 500 });
 }, { group: G.bt, label: 'Ra đòn (cận chiến)', dur: .4, cd: .3 });
 def('atk-cast', (c, o, t, x) => { const R = x.rate;   /* tung phép / đánh xa: dồn khí rồi phóng */
  T(c, o, t, { f: 320 * R, f2: 1500 * R, ft: .3, dur: .36, type: 'triangle', vol: .12, a: .05, tau: .1 });
  N(c, o, t, { dur: .5, type: 'bandpass', f: 500 * R, f2: 5200 * R, ft: .35, Q: 2, vol: .2, a: .14, tau: .14, drv: 1.5 });
  TX(c, o, t + .05, { kind: 'glass', dur: .45, type: 'highpass', f: 4000, vol: .07, a: .12, tau: .12 });
  B(c, o, t + .26, 1568 * R, [[1, 1, 1], [2.76, .4, .5]], .5, .09);
 }, { group: G.bt, label: 'Ra đòn (đánh xa / phép)', dur: .85, cd: .3, wet: .2 });
 def('hit', (c, o, t, x) => { const R = x.rate, k = x.r();   /* trúng đòn: thịch trầm + bốp giữa + tách sáng + đuôi; mỗi lần hơi khác */
  T(c, o, t, { f: (150 + 40 * k) * R, f2: 48 * R, ft: .09, dur: .34, tau: .07, type: 'sine', vol: .5, a: .001, drv: 2 });
  N(c, o, t, { dur: .14, type: 'bandpass', f: (1500 + 700 * k) * R, f2: 420, Q: .9, vol: .5, a: .0008, tau: .03, drv: 2 });
  N(c, o, t, { dur: .05, type: 'highpass', f: 3800, vol: .22, a: .0004, tau: .01 });
  N(c, o, t + .02, { dur: .3, type: 'lowpass', f: 700, f2: 120, vol: .2, a: .005, tau: .08 });
  if (k > .55) T(c, o, t, { f: 90 * R, f2: 40 * R, ft: .12, dur: .22, tau: .05, type: 'triangle', vol: .22, a: .001 });
 }, { group: G.bt, label: 'Trúng đòn', dur: .5, cd: .06, wet: .2 });
 def('crit', (c, o, t, x) => { const R = x.rate;   /* chí mạng: nổ nặng + chuông ngân + mảnh vỡ sáng */
  boom(c, o, t, x, { s: .6, v: .9, f: 80, br: .85 });
  B(c, o, t + .01, 1568 * R, [[1, 1, 1], [2.76, .5, .6], [5.4, .3, .4]], .8, .1);
  TX(c, o, t, { kind: 'glass', dur: .55, type: 'highpass', f: 3500, vol: .16, tau: .13 });
  T(c, o, t, { f: 220 * R, f2: 60 * R, ft: .2, dur: .4, type: 'sawtooth', vol: .1, tau: .1, lp: 900, drv: 2 });
 }, { group: G.bt, label: 'Chí mạng', dur: 1.5, cd: .12, pri: 2, wet: .3 });
 def('dodge', (c, o, t, x) => { const R = x.rate;   /* né: vèo lướt qua */
  N(c, o, t, { dur: .24, type: 'bandpass', f: 1200 * R, f2: 6000 * R, Q: 1.6, vol: .3, a: .05, tau: .06 });
  N(c, o, t + .02, { dur: .16, type: 'highpass', f: 3000, f2: 8000, vol: .07, a: .03, tau: .04 });
 }, { group: G.bt, label: 'Né', dur: .3, cd: .15 });
 def('stun', (c, o, t, x) => { const R = x.rate;   /* choáng: bịch + chuông ù + sao quay */
  T(c, o, t, { f: 170 * R, f2: 55 * R, ft: .1, dur: .36, tau: .08, type: 'sine', vol: .5, a: .001, drv: 2 });
  N(c, o, t, { dur: .12, type: 'bandpass', f: 1100, f2: 400, Q: 1, vol: .3, a: .0008, tau: .03 });
  B(c, o, t + .03, 880 * R, [[1, 1, 1], [2.76, .6, .6], [5.4, .3, .4]], .8, .12);
  [1800, 2300, 2900].forEach((f, i) => T(c, o, t + .12 + i * .08, { f: f * R, dur: .16, type: 'sine', vol: .06, a: .003, tau: .04 }));
 }, { group: G.bt, label: 'Choáng', dur: .9, cd: .2, wet: .2 });
 def('block', (c, o, t, x) => { clang(c, o, t, x, { f: 560, v: .9, dur: .8 }); },   /* khiên đỡ: keng kim loại */
  { group: G.bt, label: 'Khiên đỡ', dur: 1.1, cd: .15, wet: .25 });
 def('heal', (c, o, t, x) => { [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => B(c, o, t + i * .07, f * x.rate, [[1, 1, 1], [2, .25, .6]], .45, .08)); }, { group: G.bt, label: 'Hồi máu', dur: .85, cd: .2 });
 def('burn', (c, o, t, x) => {   /* thiêu đốt: lửa lách tách + hơi nóng */
  TX(c, o, t, { kind: 'crackle', dur: .75, type: 'highpass', f: 1500, f2: 4500, vol: .5, a: .01, tau: .22 });
  N(c, o, t, { dur: .6, type: 'lowpass', f: 300, f2: 800, vol: .14, a: .1, tau: .2 });
 }, { group: G.bt, label: 'Thiêu đốt', dur: .8, cd: .3, wet: .1 });
 def('counter', (c, o, t, x) => { const R = x.rate;   /* phản đòn: keng + roi quất */
  clang(c, o, t + .03, x, { f: 760, v: .8, dur: .6 });
  N(c, o, t, { dur: .14, type: 'bandpass', f: 3500 * R, f2: 900 * R, Q: 1.2, vol: .3, a: .01, tau: .04 });
 }, { group: G.bt, label: 'Phản đòn', dur: .9, cd: .2, wet: .25 });
 def('buff', (c, o, t, x) => { T(c, o, t, { f: 520 * x.rate, f2: 1040 * x.rate, ft: .25, dur: .3, type: 'triangle', vol: .12, a: .05 }); B(c, o, t + .18, 1760 * x.rate, [[1, 1, 1], [2, .3, .6]], .4, .08); }, { group: G.bt, label: 'Tăng chỉ số', dur: .6, cd: .25 });
 def('debuff', (c, o, t, x) => { T(c, o, t, { f: 520 * x.rate, f2: 180 * x.rate, ft: .3, dur: .35, type: 'sawtooth', vol: .07, a: .02 }); N(c, o, t, { dur: .3, type: 'lowpass', f: 1200, f2: 200, vol: .08, a: .02 }); }, { group: G.bt, label: 'Giảm chỉ số', dur: .5, cd: .25 });
 def('immune', (c, o, t, x) => { B(c, o, t, 1175 * x.rate, [[1, 1, 1], [2.01, .4, .6]], .5, .16); T(c, o, t, { f: 600 * x.rate, f2: 1500 * x.rate, ft: .2, dur: .2, type: 'sine', vol: .08 }); }, { group: G.bt, label: 'Miễn nhiễm', dur: .6, cd: .25 });
 def('ko', (c, o, t, x) => { const R = x.rate;   /* gục: đổ sập nặng + rên trầm tắt dần + đất đá */
  boom(c, o, t, x, { s: .65, v: .8, f: 58, br: .3, tail: .9 });
  T(c, o, t + .02, { f: 260 * R, f2: 48 * R, ft: .7, dur: .95, type: 'sawtooth', vol: .12, a: .01, tau: .25, lp: 700, lp2: 120, drv: 2 });
  TX(c, o, t + .04, { kind: 'gravel', dur: .8, type: 'lowpass', f: 2500, f2: 600, vol: .3, tau: .22 });
 }, { group: G.bt, label: 'Gục', dur: 1.7, cd: .4, pri: 2, wet: .3 });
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
 def('bat-roi', (c, o, t, x) => { const R = x.rate;   /* châu đóng và rơi bịch xuống đất */
  boom(c, o, t, x, { s: .15, v: .7, f: 110, br: .4, tail: .5 });
  T(c, o, t + .02, { f: 1800 * R, f2: 1300 * R, ft: .1, dur: .16, type: 'sine', vol: .05, a: .002, tau: .04 });
 }, { group: G.bat, label: 'Châu đóng và rơi', dur: .7, cd: .3, wet: .15 });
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
 def('boss-warn', (c, o, t, x) => { const R = x.rate;   /* boss xuất hiện: kèn trầm + rền */
  T(c, o, t, { f: 110 * R, f2: 98 * R, ft: .9, dur: 1.45, type: 'sawtooth', vol: .2, a: .14, tau: .5, lp: 500, lp2: 1100, drv: 2 });
  T(c, o, t, { f: 111.5 * R, f2: 99 * R, ft: .9, dur: 1.45, type: 'sawtooth', vol: .14, a: .14, tau: .5, lp: 500, lp2: 1100, det: 9 });
  T(c, o, t, { f: 55 * R, dur: 1.45, type: 'sine', vol: .28, a: .1, tau: .5 });
  boom(c, o, t + .02, x, { s: .4, v: .5, f: 60, br: .3 });
 }, { group: G.th2, label: 'Boss xuất hiện', dur: 1.7, cd: .8, pri: 2, wet: .3 });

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
 const TX = H.tex, boom = H.boom, clang = H.clang;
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
 /* rên gầm: 2 răng cưa lệch nhẹ + điều biên nhanh (~30Hz) qua lọc thấp + méo = tiếng thú gầm / ngân khàn. p = {f, f2, dur, vol, lp, am} */
 function growl(c, o, t, x, p) {
  [1, 1.012].forEach(m => {
   const osc = c.createOscillator(), am = c.createGain(), lf = c.createOscillator(), lg = c.createGain(), lp = c.createBiquadFilter();
   osc.type = 'sawtooth';
   osc.frequency.setValueAtTime(p.f * x.rate * m, t); osc.frequency.exponentialRampToValueAtTime(p.f2 * x.rate * m, t + p.dur);
   am.gain.value = .55; lf.frequency.value = p.am || 34; lg.gain.value = .45; lf.connect(lg); lg.connect(am.gain);
   lp.type = 'lowpass'; lp.Q.value = 3; lp.frequency.setValueAtTime(p.lp || 900, t); lp.frequency.exponentialRampToValueAtTime((p.lp || 900) * .45, t + p.dur);
   osc.connect(lp); lp.connect(am);
   am.connect(H.env(c, H.drive(c, o, 2.5), t, p.vol * .5, .08, p.dur, p.dur * .3));
   osc.start(t); lf.start(t); osc.stop(t + p.dur + .05); lf.stop(t + p.dur + .05);
  });
 }

 /* ---------- DỒN LỰC (~.75s, chạy lúc bắt đầu chiêu): nền chung theo bảng FAM + chất liệu riêng từng hệ ---------- */
 const CH = {
  fire(c, o, t, x) { TX(c, o, t, { kind: 'crackle', dur: .8, type: 'highpass', f: 1200, vol: .3, a: .45, tau: .3 }); N(c, o, t, { dur: .8, type: 'lowpass', f: 250, f2: 700, vol: .22, a: .5, tau: .2 }); T(c, o, t, { f: 50, f2: 85, ft: .75, dur: .8, vol: .18, a: .5, tau: .2 }); },
  ice(c, o, t, x) { TX(c, o, t, { kind: 'glass', dur: .8, type: 'highpass', f: 3500, vol: .18, a: .5, tau: .2 }); N(c, o, t, { dur: .8, type: 'highpass', f: 5000, f2: 9000, vol: .08, a: .5, tau: .2 }); },
  mist(c, o, t, x) { N(c, o, t, { dur: .8, type: 'lowpass', f: 400, f2: 1500, vol: .2, a: .5, tau: .2 }); T(c, o, t, { f: 220 * x.rate, f2: 330 * x.rate, ft: .75, dur: .8, vol: .06, a: .5, tau: .2 }); },
  moon(c, o, t, x) { T(c, o, t, { f: 880 * x.rate, f2: 1760 * x.rate, ft: .75, dur: .8, vol: .06, a: .5, tau: .2 }); T(c, o, t, { f: 1320 * x.rate, f2: 2640 * x.rate, ft: .75, dur: .8, vol: .04, a: .5, tau: .2 }); TX(c, o, t, { kind: 'glass', dur: .8, type: 'highpass', f: 4500, vol: .12, a: .5, tau: .2 }); },
  nature(c, o, t, x) { TX(c, o, t, { kind: 'crackle', dur: .8, type: 'bandpass', f: 1500, Q: 2, vol: .18, a: .5, tau: .2 }); N(c, o, t, { dur: .8, type: 'bandpass', f: 4500, Q: .7, vol: .14, a: .5, tau: .2 }); },
  water(c, o, t, x) { TX(c, o, t, { kind: 'bubbles', dur: .8, type: 'bandpass', f: 900, Q: .8, vol: .35, a: .35, tau: .3 }); N(c, o, t, { dur: .8, type: 'lowpass', f: 250, f2: 900, vol: .2, a: .5, tau: .2 }); },
  wind(c, o, t, x) { N(c, o, t, { dur: .8, type: 'bandpass', f: 4500, f2: 700, Q: 2, vol: .2, a: .5, tau: .2 }); },
  thunder(c, o, t, x) { TX(c, o, t, { kind: 'static', dur: .8, type: 'highpass', f: 2500, vol: .35, a: .5, tau: .3 }); T(c, o, t, { f: 55, f2: 110, ft: .75, dur: .8, type: 'sawtooth', vol: .12, a: .5, tau: .2, lp: 300, drv: 2 }); },
  dark(c, o, t, x) { growl(c, o, t, x, { f: 55, f2: 85, dur: .78, vol: .3, lp: 300, am: 22 }); N(c, o, t, { dur: .8, type: 'bandpass', f: 2200, Q: 6, vol: .06, a: .5, tau: .2 }); },
  earth(c, o, t, x) { TX(c, o, t, { kind: 'gravel', dur: .8, type: 'lowpass', f: 900, vol: .5, a: .45, tau: .3 }); T(c, o, t, { f: 40, f2: 75, ft: .75, dur: .8, vol: .32, a: .5, tau: .3 }); N(c, o, t, { dur: .8, type: 'lowpass', f: 150, vol: .28, a: .5, tau: .3 }); },
  poison(c, o, t, x) { TX(c, o, t, { kind: 'bubbles', dur: .8, type: 'bandpass', f: 800, Q: .7, vol: .45, a: .3, tau: .3 }); N(c, o, t, { dur: .8, type: 'bandpass', f: 3500, Q: 3, vol: .1, a: .5, tau: .2 }); },
  metal(c, o, t, x) { N(c, o, t, { dur: .8, type: 'bandpass', f: 700, f2: 6500, Q: 4, vol: .14, a: .5, tau: .2 }); T(c, o, t, { f: 1200, f2: 2400, ft: .75, dur: .8, vol: .05, a: .5, tau: .2 }); T(c, o, t, { f: 1800, f2: 3600, ft: .75, dur: .8, vol: .04, a: .5, tau: .2 }); },
  space(c, o, t, x) { T(c, o, t, { f: 100, f2: 900, ft: .75, dur: .8, vol: .1, a: .5, tau: .2 }); TX(c, o, t, { kind: 'glass', dur: .8, type: 'highpass', f: 4000, vol: .1, a: .5, tau: .2 }); },
  holy(c, o, t, x) { [392, 494, 587].forEach(f => T(c, o, t, { f: f * x.rate, dur: .8, type: 'triangle', vol: .06, a: .5, tau: .2 })); TX(c, o, t, { kind: 'glass', dur: .8, type: 'highpass', f: 4500, vol: .15, a: .5, tau: .2 }); N(c, o, t, { dur: .8, type: 'highpass', f: 5000, vol: .08, a: .5, tau: .2 }); }
 };

 /* ---------- VA CHẠM + DƯ ÂM theo HỆ (chạy lúc TRÚNG): mỗi hệ một kiểu tiếng riêng ---------- */
 const IMPACT = {
  fire(c, o, t, x) { const R = x.rate;   /* nổ lửa: bùng + lách tách */
   boom(c, o, t, x, { s: .85, v: 1, f: 60, br: .9, tail: 1.1 });
   N(c, o, t, { dur: .5, type: 'bandpass', f: 250 * R, f2: 2600 * R, ft: .22, Q: .9, vol: .45, a: .015, tau: .12, drv: 2 });
   TX(c, o, t + .04, { kind: 'crackle', dur: 1.4, type: 'highpass', f: 1600, f2: 5200, ft: 1.3, vol: .55, tau: .45 });
   T(c, o, t, { f: 520 * R, f2: 90 * R, ft: .25, dur: .45, type: 'sawtooth', vol: .09, tau: .1, lp: 1800, drv: 2 });
  },
  ice(c, o, t, x) { const R = x.rate;   /* băng vỡ: thịch nhẹ + mảnh thủy tinh rơi leng keng */
   boom(c, o, t, x, { s: .45, v: .75, f: 100, br: 1, tail: .7 });
   TX(c, o, t, { kind: 'glass', dur: 1.5, type: 'highpass', f: 2200, vol: .6, tau: .5 });
   TX(c, o, t, { kind: 'crackle', dur: .5, type: 'bandpass', f: 3200, Q: 3, vol: .4, tau: .1 });
   [2349, 3136, 3951, 5274].forEach((f, i) => B(c, o, t + .01 + i * .03, f * R, [[1, 1, 1], [2.7, .35, .5]], 1.0, .08));
   N(c, o, t, { dur: .5, type: 'highpass', f: 5000, f2: 9000, vol: .2, a: .002, tau: .12 });
  },
  mist(c, o, t, x) { const R = x.rate;   /* sương: phụt êm + hơi thở + chuông xa */
   T(c, o, t, { f: 120 * R, f2: 45 * R, ft: .25, dur: .8, tau: .2, vol: .5, a: .003, drv: 1.5 });
   N(c, o, t, { dur: 1.2, type: 'lowpass', f: 2400 * R, f2: 180, ft: .9, Q: .6, vol: .5, a: .03, tau: .3, drv: 1.5 });
   N(c, o, t + .05, { dur: .9, type: 'bandpass', f: 900, Q: .8, vol: .18, a: .18, tau: .25 });
   B(c, o, t + .06, 659 * R, [[1, 1, 1], [2.4, .35, .5]], 1.2, .06); B(c, o, t + .14, 988 * R, bellp, 1.1, .045);
  },
  moon(c, o, t, x) { const R = x.rate;   /* nguyệt / tinh: thịch trầm + chuông ngân dài + lấp lánh */
   T(c, o, t, { f: 150 * R, f2: 55 * R, ft: .3, dur: 1.0, tau: .25, vol: .55, a: .003, drv: 1.5 });
   N(c, o, t, { dur: .3, type: 'lowpass', f: 2500, f2: 200, vol: .4, a: .002, tau: .06, drv: 2 });
   [1175, 1568, 1976, 2349].forEach((f, i) => B(c, o, t + .02 + i * .06, f * R, [[1, 1, 1], [2.76, .45, .6], [5.4, .25, .4]], 1.6, .07));
   TX(c, o, t + .05, { kind: 'glass', dur: 1.4, type: 'highpass', f: 4500, vol: .3, tau: .55 });
  },
  nature(c, o, t, x) { const R = x.rate;   /* mộc: gỗ gãy rắc + lá xào xạc */
   T(c, o, t, { f: 170 * R, f2: 55 * R, ft: .1, dur: .4, tau: .08, vol: .55, a: .001, drv: 2 });
   TX(c, o, t, { kind: 'crackle', dur: .45, type: 'bandpass', f: 1800 * R, Q: 2, vol: .8, tau: .09 });
   T(c, o, t, { f: 340 * R, f2: 150 * R, ft: .07, dur: .3, tau: .06, type: 'triangle', vol: .28, a: .001 });
   N(c, o, t + .03, { dur: .9, type: 'bandpass', f: 5200, Q: .7, vol: .24, a: .06, tau: .24 });
   N(c, o, t, { dur: .2, type: 'lowpass', f: 1800, f2: 300, vol: .38, a: .001, tau: .05, drv: 2 });
   [523, 659, 784].forEach((f, i) => B(c, o, t + .05 + i * .06, f * R, bellp, 1.0, .04));
  },
  water(c, o, t, x) { const R = x.rate;   /* thủy: nước bắn tung tóe + bọt */
   T(c, o, t, { f: 130 * R, f2: 48 * R, ft: .15, dur: .6, tau: .13, vol: .55, a: .002, drv: 1.8 });
   N(c, o, t, { dur: 1.0, type: 'bandpass', f: 3800 * R, f2: 450, ft: .6, Q: .9, vol: .6, a: .004, tau: .2, drv: 2 });
   TX(c, o, t + .05, { kind: 'bubbles', dur: 1.2, type: 'bandpass', f: 1200, Q: .8, vol: .55, tau: .4 });
   N(c, o, t, { dur: .3, type: 'highpass', f: 5000, vol: .2, a: .002, tau: .07 });
  },
  wind(c, o, t, x) { const R = x.rate;   /* phong: gió cắt xé ngang */
   N(c, o, t, { dur: .95, type: 'bandpass', f: 500 * R, f2: 4800 * R, ft: .5, Q: 2.2, vol: .55, a: .1, tau: .22, drv: 1.5 });
   N(c, o, t + .05, { dur: .85, type: 'bandpass', f: 4600 * R, f2: 600 * R, ft: .6, Q: 2, vol: .38, a: .12, tau: .2 });
   T(c, o, t, { f: 90 * R, f2: 45 * R, ft: .12, dur: .4, tau: .08, vol: .38, a: .002, drv: 1.5 });
   N(c, o, t, { dur: .05, type: 'highpass', f: 3500, vol: .28, a: .0005, tau: .012 });
   T(c, o, t, { f: 1500 * R, f2: 3000 * R, ft: .4, dur: .5, tau: .12, vol: .04, a: .08 });
  },
  thunder(c, o, t, x) { const R = x.rate;   /* lôi: tách sét chói + xèo điện + sấm rền xa */
   N(c, o, t, { dur: .12, type: 'highpass', f: 1000, vol: .9, a: .0003, tau: .025, drv: 3 });
   TX(c, o, t, { kind: 'static', dur: .6, type: 'highpass', f: 2200, vol: .6, tau: .14 });
   T(c, o, t, { f: 3000 * R, f2: 90 * R, ft: .2, dur: .35, tau: .08, type: 'sawtooth', vol: .28, a: .0006, drv: 4 });
   boom(c, o, t, x, { s: .85, v: .8, f: 48, br: .5, tail: 1.3, d: .06 });
   N(c, o, t + .1, { dur: 1.9, type: 'lowpass', f: 320, f2: 40, ft: 1.8, Q: .5, vol: .45, a: .2, tau: .6 });
  },
  dark(c, o, t, x) { const R = x.rate;   /* ám: hố đen sụp, trầm méo + chuông nghịch tai */
   T(c, o, t, { f: 70 * R, f2: 28 * R, ft: .5, dur: 1.5, tau: .35, vol: .7, a: .003, drv: 2 });
   T(c, o, t, { f: 130 * R, f2: 55 * R, ft: .4, dur: 1.2, tau: .3, type: 'sawtooth', vol: .2, a: .004, lp: 400, drv: 3 });
   N(c, o, t, { dur: 1.2, type: 'lowpass', f: 600, f2: 60, ft: .9, vol: .55, a: .003, tau: .25, drv: 3 });
   N(c, o, t, { dur: .06, type: 'highpass', f: 2500, vol: .25, a: .0005, tau: .015 });
   [233, 277].forEach(f => B(c, o, t + .03, f * R, [[1, 1, 1], [2.01, .4, .6]], 1.5, .1));
   N(c, o, t + .1, { dur: 1.2, type: 'bandpass', f: 2000, Q: 6, vol: .07, a: .4, tau: .3 });
  },
  earth(c, o, t, x) { const R = x.rate;   /* thổ: đá nứt, đất rung, sỏi rơi */
   boom(c, o, t, x, { s: 1, v: 1, f: 42, br: .35, tail: 1.2 });
   TX(c, o, t + .03, { kind: 'gravel', dur: 1.4, type: 'lowpass', f: 3500, f2: 700, ft: 1.1, vol: .8, tau: .45 });
   N(c, o, t, { dur: .5, type: 'bandpass', f: 700 * R, Q: 1.5, vol: .5, a: .001, tau: .1, drv: 2 });
   T(c, o, t, { f: 55 * R, f2: 30 * R, ft: .5, dur: 1.2, type: 'triangle', vol: .3, tau: .3 });
  },
  poison(c, o, t, x) { const R = x.rate;   /* độc: bẹp nhớt + sủi bọt + xèo */
   N(c, o, t, { dur: .35, type: 'bandpass', f: 900 * R, f2: 300, Q: 1.2, vol: .5, a: .001, tau: .08, drv: 2 });
   T(c, o, t, { f: 100 * R, f2: 50 * R, ft: .12, dur: .5, tau: .1, vol: .45, a: .001, drv: 1.8 });
   TX(c, o, t + .03, { kind: 'bubbles', dur: 1.4, type: 'bandpass', f: 800, Q: .7, vol: .7, tau: .6 });
   N(c, o, t + .05, { dur: .9, type: 'bandpass', f: 3500, Q: 3, vol: .2, a: .02, tau: .3 });
   T(c, o, t, { f: 400 * R, f2: 150 * R, ft: .25, dur: .4, type: 'triangle', vol: .18, tau: .1 });
  },
  metal(c, o, t, x) { const R = x.rate;   /* kim: keng chém + tiếng "xoẹt" kiếm */
   clang(c, o, t, x, { f: 420, v: 1, dur: 1.5 });
   N(c, o, t, { dur: .35, type: 'highpass', f: 2500, f2: 9000, ft: .12, vol: .45, a: .01, tau: .08 });
   T(c, o, t, { f: 110 * R, f2: 60 * R, ft: .12, dur: .35, tau: .08, vol: .45, a: .001, drv: 1.8 });
   TX(c, o, t, { kind: 'glass', dur: .8, type: 'highpass', f: 5000, vol: .12, tau: .25 });
  },
  space(c, o, t, x) { const R = x.rate;   /* không gian: nén trọng lực + vặn xoắn */
   T(c, o, t, { f: 55 * R, f2: 35 * R, ft: .6, dur: 1.6, tau: .4, vol: .65, a: .003, drv: 1.5 });
   T(c, o, t, { f: 1600 * R, f2: 180 * R, ft: .35, dur: .6, tau: .15, vol: .2, a: .004 });
   N(c, o, t, { dur: .7, type: 'bandpass', f: 6000, f2: 200, ft: .6, Q: 3, vol: .28, a: .005, tau: .15 });
   [440, 466].forEach(f => B(c, o, t + .03, f * R, [[1, 1, 1], [2.76, .4, .5]], 1.4, .09));
   TX(c, o, t + .05, { kind: 'glass', dur: 1.2, type: 'highpass', f: 4000, vol: .15, tau: .5 });
  },
  holy(c, o, t, x) { const R = x.rate;   /* thánh: tỏa sáng, chuông hợp âm + gió lấp lánh */
   T(c, o, t, { f: 100 * R, f2: 60 * R, ft: .2, dur: .6, tau: .15, vol: .45, a: .003, drv: 1.5 });
   [523, 659, 784, 1047, 1319].forEach((f, i) => B(c, o, t + .02 + i * .05, f * R, [[1, 1, 1], [2.76, .35, .6]], 1.5, .1));
   [392, 494, 587].forEach(f => T(c, o, t, { f: f * R, dur: 1.5, type: 'triangle', vol: .09, a: .15, tau: .5 }));
   TX(c, o, t + .02, { kind: 'glass', dur: 1.4, type: 'highpass', f: 4500, vol: .3, tau: .7 });
   N(c, o, t, { dur: .8, type: 'highpass', f: 5000, vol: .12, a: .1, tau: .25 });
  }
 };

 Object.keys(FAM).forEach(k => {
  const P = FAM[k];
  def('skw-' + k, (c, o, t, x) => {
   const R = x.rate, n = P.n, q = P.t;
   N(c, o, t, { dur: .78, type: n[0], f: n[1] * R, f2: n[2] * R, Q: n[3], vol: n[4] * 1.6, a: .45, tau: .2, drv: 1.4 });
   T(c, o, t, { f: q[1] * R, f2: q[2] * R, ft: .75, dur: .8, type: q[0], vol: q[3] * 1.4, a: .45, tau: .2 });
   if (P.t2) T(c, o, t, { f: P.t2[1] * R, f2: P.t2[2] * R, ft: .75, dur: .8, type: P.t2[0], vol: P.t2[3], a: .45, tau: .2 });
   for (let i = 0; i < (P.drops || 0); i++) { const f = (500 + x.r() * 900) * R; T(c, o, t + x.r() * .6, { f, f2: f * 1.8, ft: .07, dur: .09, type: 'sine', vol: .06, a: .003 }); }
   for (let i = 0; i < (P.zap || 0); i++) N(c, o, t + .15 + x.r() * .55, { dur: .04, type: 'highpass', f: 3000 + x.r() * 5000, vol: .05 + i * .01, a: .001 });
   CH[k](c, o, t, x);
  }, { group: GK, label: 'Dồn lực — ' + k, dur: .9, cd: .3, pri: 2, vary: .04, wet: .15 });
  def('skh-' + k, (c, o, t, x) => IMPACT[k](c, o, t, x),
   { group: GK, label: 'Va chạm — ' + k, dur: 2.0, cd: .3, pri: 2, vary: .04, wet: .38 });
 });

 def('sk-intro', (c, o, t, x) => { const R = x.rate;   /* hiện tên chiêu (dừng trận ~0.9s): dồn khí rồi chiêng vang */
  T(c, o, t, { f: 70 * R, f2: 200 * R, ft: .85, dur: .95, type: 'sawtooth', vol: .12, a: .5, tau: .2, lp: 300, lp2: 1400, drv: 1.5 });
  N(c, o, t, { dur: .9, type: 'bandpass', f: 300, f2: 4000, Q: 1.2, vol: .18, a: .55, tau: .2 });
  TX(c, o, t + .2, { kind: 'glass', dur: .8, type: 'highpass', f: 4000, vol: .12, a: .4, tau: .2 });
  clang(c, o, t + .52, x, { f: 330, v: .6, dur: 1.4 });
  T(c, o, t + .52, { f: 55 * R, f2: 40 * R, ft: .4, dur: .9, vol: .32, tau: .25 });
 }, { group: GK, label: 'Hiện tên chiêu', dur: 2.0, cd: .5, pri: 2, vary: .03, wet: .35 });
 def('sk-self', (c, o, t, x) => { const R = x.rate;   /* chiêu tự hồi / tự buff: ánh sáng dâng + chuông + lấp lánh */
  T(c, o, t, { f: 300 * R, f2: 900 * R, ft: .6, dur: .7, type: 'triangle', vol: .1, a: .25, tau: .1 });
  [392, 494, 587].forEach(f => T(c, o, t + .3, { f: f * R, dur: 1.2, type: 'triangle', vol: .05, a: .2, tau: .4 }));
  [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => B(c, o, t + .5 + i * .08, f * R, [[1, 1, 1], [2, .25, .6]], .9, .07));
  TX(c, o, t + .4, { kind: 'glass', dur: 1.2, type: 'highpass', f: 4500, vol: .2, a: .1, tau: .4 });
 }, { group: GK, label: 'Chiêu tự hồi / buff', dur: 2.0, cd: .4, pri: 2, wet: .3 });
 def('sk-heavy', (c, o, t, x) => {   /* lớp nặng thêm cho chiêu đè (Băng Sơn Áp Đỉnh): nện xuống + đá vụn */
  boom(c, o, t, x, { s: 1, v: .95, f: 40, br: .35, tail: 1.3 });
  TX(c, o, t + .05, { kind: 'gravel', dur: 1.4, type: 'lowpass', f: 3000, f2: 600, ft: 1.2, vol: .6, tau: .5 });
 }, { group: GK, label: 'Lớp nặng (đè / nện)', dur: 2.0, cd: .4, pri: 2, wet: .35 });
 def('sk-roar', (c, o, t, x) => {   /* tiếng rồng gầm (Viêm Long): gầm khàn + hơi thở lửa */
  growl(c, o, t, x, { f: 120, f2: 62, dur: 1.0, vol: .7, lp: 1100, am: 32 });
  N(c, o, t, { dur: 1.0, type: 'bandpass', f: 700, f2: 300, Q: 1.4, vol: .3, a: .08, tau: .3, drv: 2 });
  TX(c, o, t + .1, { kind: 'crackle', dur: .8, type: 'highpass', f: 1500, vol: .25, a: .1, tau: .3 });
 }, { group: GK, label: 'Rồng gầm', dur: 1.5, cd: .5, pri: 2, wet: .3 });

 /* ---------- 3 cảnh dài ---------- */
 def('sk-taicuc', (c, o, t, x) => { const R = x.rate;   /* Thái Cực Đồ: chiêng sâu + xoáy âm dương, ~2.3s, trúng ở 1.5s */
  clang(c, o, t, x, { f: 130, v: .8, dur: 2.2 });
  T(c, o, t, { f: 98, f2: 90, ft: 2, dur: 2.2, vol: .2, a: .05, tau: .8 });
  N(c, o, t, { dur: 1.4, type: 'bandpass', f: 600, f2: 3000, ft: 1.3, Q: 2, vol: .15, a: .7, tau: .3 });
  TX(c, o, t + .2, { kind: 'glass', dur: 1.2, type: 'highpass', f: 5000, vol: .14, a: .6, tau: .3 });
  boom(c, o, t, x, { s: .6, v: .8, f: 70, br: .5, d: 1.5 });
  B(c, o, t + 1.5, 523.25 * R, bellp, 1.2, .1); B(c, o, t + 1.59, 392 * R, bellp, 1.2, .1);
 }, { group: GK, label: 'Thái Cực Đồ (boss Thần)', dur: 3.2, cd: 1, pri: 2, vary: .01, wet: .4 });
 def('sk-thoigian', (c, o, t, x) => { const R = x.rate;   /* Thời Gian Tỉnh Lặng: tua ngược + tích tắc dồn dập + nện, trúng ở 1.5s */
  N(c, o, t, { dur: 1.3, type: 'bandpass', f: 4000, f2: 300, Q: 2, vol: .14, a: .1, tau: .3 });
  T(c, o, t, { f: 1800, f2: 200, ft: 1.3, dur: 1.4, vol: .08, a: .1, tau: .4 });
  for (let i = 0; i < 10; i++) T(c, o, t + .1 + i * (.13 - i * .006), { f: 1400 + (i % 2) * 300, dur: .03, type: 'square', vol: .06 + i * .006, a: .001 });
  boom(c, o, t, x, { s: .85, v: .9, f: 52, br: .45, tail: 1.2, d: 1.5 });
  B(c, o, t + 1.5, 392 * R, [[1, 1, 1], [1.5, .7, .8], [2.01, .4, .5]], 1.4, .12);
 }, { group: GK, label: 'Thời Gian Tỉnh Lặng (boss Thần)', dur: 3.4, cd: 1, pri: 2, vary: .01, wet: .4 });
 def('sk-tinhha', (c, o, t, x) => { const R = x.rate;   /* Tinh Hà Vẫn Lạc: cảnh ~11.8s, mưa sao băng nặng dần, trúng ở 9.9s */
  T(c, o, t, { f: 55, f2: 110, ft: 9.5, dur: 9.9, vol: .2, a: 2.5, tau: 2 });
  T(c, o, t, { f: 110, f2: 220, ft: 9.5, dur: 9.9, type: 'sawtooth', vol: .035, a: 3, tau: 2 });
  N(c, o, t, { dur: 9.7, type: 'bandpass', f: 200, f2: 3000, ft: 9.5, Q: 1, vol: .06, a: 3, tau: 2 });
  TX(c, o, t + 1, { kind: 'glass', dur: 8, type: 'highpass', f: 4000, vol: .1, a: 3, tau: 3, off: .1 });
  [2.2, 3.6, 4.8, 5.9, 6.8, 7.6, 8.3, 8.9, 9.3, 9.6].forEach((d, i) => {
   N(c, o, t + d, { dur: .55, type: 'bandpass', f: 3500, f2: 400, Q: 1.2, vol: .08 + i * .012, a: .1, tau: .15 });
   boom(c, o, t, x, { s: .1 + i * .02, v: .25 + i * .03, f: 90 - i * 3, br: .5, tail: .6, d: d + .4 });
  });
  const h = 9.9;
  boom(c, o, t, x, { s: 1, v: 1, f: 36, br: .6, tail: 1.6, d: h });
  TX(c, o, t + h, { kind: 'crackle', dur: 1.6, type: 'highpass', f: 1500, vol: .4, tau: .5 });
  TX(c, o, t + h + .05, { kind: 'glass', dur: 1.8, type: 'highpass', f: 3500, vol: .35, tau: .7 });
  [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => B(c, o, t + h + .05 + i * .06, f * R, bellp, 1.8, .09));
 }, { group: GK, label: 'Tinh Hà Vẫn Lạc (boss Thần, 11.8s)', dur: 12.4, cd: 3, pri: 2, vary: .01, wet: .4 });

 /* ---------- BẢNG CÂN ÂM LƯỢNG (dB) ----------
    Đo bằng cách render từng tiếng rồi so mức trung bình (RMS) với mức mục tiêu: va chạm kỹ năng ~ -16.5..-18.5 dB, dồn lực ~ -20.5 dB, đòn thường ~ -20 dB.
    Muốn tiếng nào to / nhỏ hơn: sửa số dB ở đây (+3 dB ~ to gấp 1.4 lần). Không cần đụng code tiếng. */
 const LEVEL = {
  'hit': -1.0,
  'crit': -0.9,
  'ko': -1.0,
  'stun': -0.6,
  'block': 4.8,
  'counter': 2.0,
  'atk-swing': 5.2,
  'atk-cast': 1.9,
  'boss-warn': -2.3,
  'sk-heavy': -3.1,
  'sk-taicuc': -0.8,
  'sk-thoigian': -1.2,
  'sk-tinhha': -1.0,
  'skh-fire': -2.5,
  'skh-ice': 1.0,
  'skh-mist': -0.7,
  'skh-moon': -2.0,
  'skh-water': -0.3,
  'skh-wind': 3.3,
  'skh-thunder': -3.2,
  'skh-dark': -6.3,
  'skh-earth': -3.4,
  'skh-poison': 1.0,
  'skh-metal': 3.4,
  'skh-space': -5.3,
  'skw-fire': -1.1,
  'skw-ice': -3.7,
  'skw-mist': 2.7,
  'skw-nature': 3.1,
  'skw-water': 0.9,
  'skw-wind': 2.7,
  'skw-thunder': -1.5,
  'skw-dark': -1.9,
  'skw-earth': -8.8,
  'skw-poison': 4.0,
  'skw-metal': -3.8,
  'skw-space': -0.7,
  'skw-holy': -0.7
 };
 Object.keys(LEVEL).forEach(n => A.setGain(n, Math.pow(10, LEVEL[n] / 20)));
})();
