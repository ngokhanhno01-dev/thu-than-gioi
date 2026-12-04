/* thu-loi.js — GÓI CHỜ DUYỆT #1: tiếng thử để nghe phong cách "hồng hoang thượng cổ" và kiểm tra lõi + trang nghe thử.
   Mã: TEST-01..TEST-05. Chưa nạp vào game. */
(() => {
 const A = window.TTGAudio, H = A.H, G = 'Thử lõi — nghe phong cách';

 /* TEST-01 chuông đồng cổ: hài ba không nguyên (hum, prime, tierce, quint, nominal...) + tiếng gõ */
 A.define('test-bell', (c, out, t, o) => {
  H.bell(c, out, t, 220 * o.rate, [[.5, .5, 1], [1, 1, .9], [1.19, .8, .6], [1.5, .6, .5], [2, .55, .4], [2.74, .35, .3], [3.9, .2, .2]], 2.8, .24);
  H.noise(c, out, t, { dur: .05, type: 'bandpass', f: 3200, Q: .8, vol: .25, a: .001, off: o.r() });
 }, { id: 'TEST-01', group: G, label: 'Chuông đồng cổ', dur: 3 });

 /* TEST-02 trống da lớn: thân trống hạ tần + tiếng da vỗ */
 A.define('test-drum', (c, out, t, o) => {
  const k = o.rate;
  H.tone(c, out, t, { f: 150 * k, f2: 52 * k, ft: .16, dur: .75, vol: .6, a: .002 });
  H.tone(c, out, t, { f: 92 * k, f2: 46 * k, ft: .3, dur: 1, vol: .34, a: .004 });
  H.noise(c, out, t, { dur: .07, type: 'lowpass', f: 900, vol: .36, a: .001, off: o.r() });
  H.noise(c, out, t + .01, { dur: .35, type: 'bandpass', f: 180, Q: .7, vol: .2, off: o.r() });
 }, { id: 'TEST-02', group: G, label: 'Trống da lớn', dur: 1.1 });

 /* TEST-03 đàn cổ cầm gảy: nốt cơ bản + hài ba tắt nhanh + tiếng móng gảy */
 A.define('test-pluck', (c, out, t, o) => {
  const f = 196 * o.rate;
  [[1, 1, 1.6], [2, .5, 1], [3, .32, .7], [4, .2, .5], [5.02, .12, .35]].forEach(q => H.tone(c, out, t, { f: f * q[0], vol: .3 * q[1], dur: q[2], a: .002 }));
  H.tone(c, out, t, { f: f * .5, vol: .12, dur: 1.2, a: .003, type: 'triangle' });
  H.noise(c, out, t, { dur: .03, type: 'bandpass', f: 2200, Q: 1.2, vol: .3, a: .001, off: o.r() });
 }, { id: 'TEST-03', group: G, label: 'Đàn cổ cầm gảy', dur: 1.8 });

 /* TEST-04 vút gió: tiếng ồn băng thông quét lên */
 A.define('test-whoosh', (c, out, t, o) => {
  const k = o.rate;
  H.noise(c, out, t, { dur: .5, type: 'bandpass', f: 350 * k, f2: 2600 * k, Q: 1.4, vol: .9, a: .2, off: o.r() });
  H.noise(c, out, t + .05, { dur: .4, type: 'highpass', f: 1800 * k, vol: .22, a: .18, off: o.r() });
 }, { id: 'TEST-04', group: G, label: 'Vút gió', dur: .6 });

 /* TEST-05 chuỗi mẫu có mốc thời gian: vút -> trống (trúng) -> chuông */
 A.sequence('test-chuoi', {
  id: 'TEST-05', group: G, label: 'Chuỗi mẫu: vút → trống trúng → chuông (kiểm tra mốc thời gian)', dur: 3.2,
  cues: [{ t: 0, snd: 'test-whoosh' }, { t: .42, snd: 'test-drum' }, { t: .45, snd: 'test-bell', vol: .6, rate: 1.2 }]
 });
})();
