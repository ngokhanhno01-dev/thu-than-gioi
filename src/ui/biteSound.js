// Tiếng "tõm" lúc cá đớp mồi, tự tổng hợp bằng Web Audio (không dùng file). Báo thay cho rung.

/** Một cú "tõm": tiếng trầm tụt giọng, kèm chút nước vỗ. */
export function playPlunk(ctx) {
  const t = ctx.currentTime;
  const osc = ctx.createOscillator(), vol = ctx.createGain();
  osc.frequency.setValueAtTime(520, t);
  osc.frequency.exponentialRampToValueAtTime(110, t + 0.16);
  osc.frequency.exponentialRampToValueAtTime(260, t + 0.3);          // bọt nước ngoi lên
  vol.gain.setValueAtTime(0.001, t);
  vol.gain.exponentialRampToValueAtTime(0.7, t + 0.012);
  vol.gain.exponentialRampToValueAtTime(0.001, t + 0.34);
  osc.connect(vol).connect(ctx.destination);
  osc.start(t);
  osc.stop(t + 0.35);

  const noise = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.25), ctx.sampleRate), data = noise.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length) ** 3;
  const splash = ctx.createBufferSource(), band = ctx.createBiquadFilter(), loud = ctx.createGain();
  splash.buffer = noise;
  band.type = 'bandpass';
  band.frequency.value = 1400;
  loud.gain.value = 0.45;
  splash.connect(band).connect(loud).connect(ctx.destination);
  splash.start(t);
}

/** Trả về hàm gọi mỗi khung hình: chỉ kêu một lần đúng lúc chuyển sang cắn câu. */
export function createBiteSound(play) {
  if (!play) {
    const Audio = globalThis.AudioContext || globalThis.webkitAudioContext;
    let ctx = null;
    const unlock = () => {                                           // trình duyệt chỉ cho phát tiếng sau khi người chơi chạm
      if (!Audio) return;
      ctx ??= new Audio();
      if (ctx.state !== 'running') ctx.resume();
    };
    addEventListener('pointerdown', unlock, true);
    addEventListener('keydown', unlock, true);
    play = () => { if (ctx?.state === 'running') playPlunk(ctx); };
  }
  let was = false;
  return (fishing) => {
    const biting = fishing?.phase === 'bite';
    if (biting && !was) play();
    was = biting;
  };
}
