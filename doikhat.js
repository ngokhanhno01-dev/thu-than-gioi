// ===== ĐÓI + KHÁT (16/12/2026, người dùng chốt): 2 thanh 0..100 trên thanh thể lực.
// Cạn hết: đói 40 phút, khát 25 phút (khát ở Sa Mạc / Núi Lửa nhanh x1,5). Trong tường làng không giảm.
// Ăn: Balo -> chọn món -> Sử dụng. Uống: đứng cạnh sông / ao / giếng -> nút "Uống" (phím G).
// Dưới 30: cảnh báo + trại lửa không hồi thể lực. Bằng 0: mất dần Máu, dừng ở 10% (không chết vì đói khát). Hồi sinh thì đầy lại.
// Buff món ăn (monan.js) nhân vào tốc tụt đói / khát ở capNhat; Thịt sống gây Đau bụng ở an().
// game.js gọi: DOIKHAT.datGieng / capNhat / ve / coNuoc / uong / thieu / reset / thu.
(function () {
  const MAX = 100, NGUONG = 30, GIAY_DOI = 40 * 60, GIAY_KHAT = 25 * 60, NONG_X = 1.5;
  const MAT_MAU = 0.01, SAN_MAU = 0.1;                     // khi cạn: mất 1% máu tối đa mỗi giây, dừng ở 10%
  const UONG = 25, NGHI_UONG = 1, TAM_GIENG = 130, TAM_NUOC = 56;
  const AN = { 'Quả mọng': [10, 5], 'Quả đỏ': [10, 5], 'Quả tím': [10, 5], 'Quả lê gai': [10, 5], 'Quả tuyết': [10, 5], 'Thịt': [20, 0] };   // [đói, khát]
  const v = { doi: MAX, khat: MAX };
  let muc = { doi: 0, khat: 0 }, gieng = [], cho = 0, nuoc = false;   // muc: 0 ổn, 1 dưới ngưỡng, 2 cạn
  const G = () => window.GAME;
  const kep = x => Math.max(0, Math.min(MAX, x));
  const mucCua = x => x <= 0 ? 2 : x < NGUONG ? 1 : 0;

  function ganNuoc() {
    const p = G().pl;
    if (gieng.some(g => Math.hypot(g.x - p.x, (g.y - p.y) * 1.2) < TAM_GIENG)) return true;
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; if (G().inWater(p.x + Math.cos(a) * TAM_NUOC, p.y + Math.sin(a) * TAM_NUOC)) return true; }
    return false;
  }
  // env: { trong: trong tường làng, vung: 0..5 }
  function capNhat(dt, env) {
    const p = G().pl;
    cho -= dt;
    if (window.MONAN) MONAN.capNhat(dt);
    THUOC.capNhat(dt);
    if (p.act === 'death') { nuoc = false; return; }
    nuoc = ganNuoc();
    if (!env.trong) {
      const M = window.MONAN;                                  // buff / debuff món ăn (monan.js): A, H giảm tụt đói; B giảm tụt khát; Đau bụng tăng tụt khát; G2 bỏ x1,5 vùng nóng
      v.doi = kep(v.doi - MAX / GIAY_DOI * (M ? M.heDoi() : 1) * dt);
      v.khat = kep(v.khat - MAX / GIAY_KHAT * (env.vung === 3 || env.vung === 5 ? (M && M.chongNong() ? 1 : NONG_X) : 1) * (M ? M.heKhat() : 1) * dt);
      const san = p.hpMax * SAN_MAU;
      if ((v.doi <= 0 || v.khat <= 0) && p.hp > san) {
        const mat = Math.min(p.hp - san, p.hpMax * MAT_MAU * dt);
        p.hp -= mat; p.doiMat = (p.doiMat || 0) + mat;       // doiMat: để các màn hình / việc nhặt không tưởng là "bị đánh" mà tự đóng
      }
    }
    for (const [k, ten, mau] of [['doi', 'Đói', '#ffb347'], ['khat', 'Khát', '#7fd0ff']]) {
      const m = mucCua(v[k]);
      if (m > muc[k]) G().chuNoi(p.x, p.y - 140, m === 2 ? ten + ' lả!' : 'Đang ' + ten.toLowerCase(), mau, true);
      muc[k] = m;
    }
  }
  function an(ten) {                                          // trả: null = không ăn được; false = đang no; true = đã ăn
    if (THUOC.la(ten)) return THUOC.uong(ten);                  // thuốc: uống từ Balo
    if (window.MONAN && MONAN.mon(ten)) { const r = MONAN.an(ten); if (r && !MONAN.mon(ten).kk && window.NHIEMVU) NHIEMVU.bao('an', 'mon', 1); return r; }   // món đã nấu: luôn ăn được (kèm buff), kể cả khi đã no. Nhiệm vụ: ăn 1 món (không tính Món kinh khủng)
    const a = AN[ten]; if (!a) return null;
    if ((!a[0] || v.doi >= MAX) && (!a[1] || v.khat >= MAX)) return false;
    v.doi = kep(v.doi + a[0]); v.khat = kep(v.khat + a[1]);
    if (ten === 'Thịt' && window.MONAN) MONAN.datDauBung();       // Thịt SỐNG: no nhưng Đau bụng
    return true;
  }
  function uong() {
    if (!nuoc || cho > 0 || G().pl.act === 'death') return;
    const p = G().pl; cho = NGHI_UONG;
    if (window.NHIEMVU) NHIEMVU.bao('uong', 'nuoc', 1);          // nhiệm vụ: uống nước (tính cả khi Khát đầy, vì trong tường làng Khát không giảm)
    if (v.khat >= MAX) { G().chuNoi(p.x, p.y - 100, 'Không khát', '#cfeaff'); return; }
    v.khat = kep(v.khat + UONG); G().chuNoi(p.x, p.y - 100, '+' + UONG + ' Khát', '#7fd0ff');
  }
  // 2 thanh mảnh cạnh nhau trên thanh thể lực: x, y = góc trên trái, w = tổng bề rộng
  function ve(ctx, x, y, w) {
    ctx.save(); ctx.font = 'bold 8px Tiny5, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    const rong = (w - 4) / 2;
    [['Đói', v.doi, '#d98a3a'], ['Khát', v.khat, '#3f9fe0']].forEach(([ten, val, mau], i) => {
      const bx = x + i * (rong + 4);
      ctx.fillStyle = 'rgba(20,12,8,0.82)'; ctx.fillRect(bx, y, rong, 11);
      ctx.fillStyle = val < NGUONG ? '#e23b2e' : mau; ctx.fillRect(bx + 1, y + 1, (rong - 2) * val / MAX, 9);
      ctx.lineWidth = 1; ctx.strokeStyle = '#d9c796'; ctx.strokeRect(bx + 0.5, y + 0.5, rong - 1, 10);
      const tx = ten + ' ' + Math.ceil(val);
      ctx.lineWidth = 1.5; ctx.strokeStyle = '#140a06'; ctx.strokeText(tx, bx + rong / 2, y + 6.5); ctx.fillStyle = '#f3ead2'; ctx.fillText(tx, bx + rong / 2, y + 6.5);
    });
    ctx.restore();
  }
  addEventListener('keydown', e => { if (!e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey && e.key.toLowerCase() === 'g' && G()) uong(); });

  window.DOIKHAT = {
    v, capNhat, ve, an, uong, giaTri: ten => AN[ten] || null, cong: (d, k) => { v.doi = kep(v.doi + d); v.khat = kep(v.khat + k); }, coNuoc: () => nuoc,
    datGieng: ds => { gieng = ds; }, gieng: () => gieng,
    thieu: () => v.doi < NGUONG || v.khat < NGUONG,
    reset: () => { v.doi = v.khat = MAX; muc = { doi: 0, khat: 0 }; if (window.MONAN) MONAN.reset(); THUOC.reset(); },
  };
})();
