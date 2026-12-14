// ===== KHUNG THÔNG BÁO NHẶT (14/12/2026): bên trái màn hình (chỗ người dùng khoanh đỏ). KN, đồ rớt, đồ nhặt, túi / balo đầy đều hiện ở đây.
// Khung: assets/ui/khung-thong-bao.png (người dùng vẽ, 600x118): ô vuông hiện hình + bảng chữ. game.js gọi TB.capNhat(dt), TB.ve(ctx, W, H).
(function () {
  const SONG = 3, MO = 0.4, VAO = 0.15, TOI_DA = 3;       // giây sống / mờ dần / trượt vào; số khung cùng lúc
  const Y_TI_LE = 0.33;                                   // mép trên khung đầu = 33% chiều cao màn hình
  const O = [41, 16, 87, 85], BANG = [151, 26, 403, 68];  // ô hình + bảng chữ, px theo ảnh khung
  const khung = new Image(); khung.src = 'assets/ui/khung-thong-bao.png';
  const ds = [];

  // khoa: trùng khoá thì cộng dồn số lượng vào khung đang hiện, không đẻ khung mới
  function dua(o) {
    const cu = o.khoa && ds.find(q => q.khoa === o.khoa);
    if (cu) { cu.n += o.n || 0; cu.t = Math.min(cu.t, VAO); return; }
    if (ds.length >= TOI_DA) ds.shift();
    ds.push(Object.assign({ n: 0, t: 0 }, o));
  }
  const kn = xp => dua({ khoa: xp < 0 ? 'kn-mat' : 'kn', n: xp, hinh: 'KN', mau: xp < 0 ? '#ff6a5a' : '#9fd0ff', chu: n => (n > 0 ? '+' : '') + n + ' KN' });
  const trangBi = (mon, dau = '') => dua({ mon, mau: VK_CHISO.pham(mon.pham).mau, chu: () => dau + mon.ten });
  const vat = (ten, sl = 1) => dua({ khoa: 'vat:' + ten, n: sl, ten, mau: '#f3e7b0', chu: n => ten + ' x' + n });
  const bao = txt => dua({ khoa: 'bao:' + txt, hinh: '!', mau: '#ffb347', chu: () => txt });

  function capNhat(dt) { for (let i = ds.length - 1; i >= 0; i--) if ((ds[i].t += dt) >= SONG) ds.splice(i, 1); }

  function ve(ctx, W, H) {
    if (!ds.length || !khung.complete || !khung.naturalWidth) return;
    const w = Math.round(Math.max(170, Math.min(230, W * 0.22))), k = w / khung.naturalWidth, h = khung.naturalHeight * k;
    ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    ds.forEach((q, i) => {
      const x = 4 - (1 - Math.min(1, q.t / VAO)) * 30, y = Math.round(H * Y_TI_LE + i * (h + 3));
      ctx.globalAlpha = Math.max(0, Math.min(1, (SONG - q.t) / MO, 0.2 + q.t / VAO));
      ctx.drawImage(khung, x, y, w, h);
      const ox = x + (O[0] + O[2] / 2) * k, oy = y + (O[1] + O[3] / 2) * k, co = O[2] * k * 0.92;
      const im = q.mon ? TRANGBI.anhCua(q.mon) : q.ten ? BALO.anhVat(q.ten) : null;
      if (im) {
        const iw = im.naturalWidth || im.width, ih = im.naturalHeight || im.height, s = co / Math.max(iw, ih);
        ctx.drawImage(im, ox - iw * s / 2, oy - ih * s / 2, iw * s, ih * s);
      } else if (q.hinh) { ctx.font = 'bold ' + Math.round(co * 0.55) + 'px sans-serif'; ctx.fillStyle = q.mau; ctx.fillText(q.hinh, ox, oy + 1); }
      const chu = q.chu(q.n), bx = x + (BANG[0] + BANG[2] / 2) * k, by = y + (BANG[1] + BANG[3] / 2) * k, rong = BANG[2] * k - 8;
      let cc = 13; ctx.font = 'bold ' + cc + 'px sans-serif';
      while (cc > 9 && ctx.measureText(chu).width > rong) ctx.font = 'bold ' + --cc + 'px sans-serif';
      ctx.lineWidth = 2.5; ctx.strokeStyle = '#140a06'; ctx.strokeText(chu, bx, by, rong); ctx.fillStyle = q.mau; ctx.fillText(chu, bx, by, rong);
    });
    ctx.restore();
  }
  window.TB = { kn, trangBi, vat, bao, capNhat, ve, ds };
})();
