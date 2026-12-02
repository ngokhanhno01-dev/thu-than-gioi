/* 123-am-thanh-gan.js - GẮN ÂM THANH (SFX) VÀO GAME. Tiếng nằm ở 122-am-thanh.js; file này chỉ quyết định KHI NÀO phát.
   Mọi hàm bọc đều có try/catch: lỗi âm thanh không bao giờ làm hỏng game. Nạp động từ 81-nut-moi.js (sau 122).
   1) Bấm nút: mọi <button>/.nv bấm vào -> 'ui-tap' (nút mờ/disabled -> 'ui-deny'). Thêm data-nosfx lên phần tử hoặc cha để tắt tiếng bấm.
   2) Mở/đóng bảng: bảng là phần tử con trực tiếp của <body> đổi class 'on' / 'show' -> 'ui-open' / 'ui-close' (bỏ qua khung thông báo .tbo).
   3) Thông báo: TTGTBAO.toast -> 'ui-toast' (câu có chữ hết/không/chưa/lỗi/thiếu/sắp ra mắt -> 'ui-deny'), TTGTBAO.confirm -> 'ui-confirm'.
   4) Trận: TTGSFX.fx(st.fx,ts) do index.html gọi mỗi khung -> đọc chữ nổi (Chí mạng!, Né!, Choáng!, -sát thương, +hồi máu, Khiên, Thiêu đốt, buff...) để phát tiếng đúng lúc;
      TTGSFX.msg(st.msg,st) -> THẮNG/THUA/HÒA; bọc TTGCombatFX.drawAttack -> tiếng ra đòn (cận chiến / đánh xa); TTGDEM.start -> đếm ngược 3·2·1·CHIẾN.
   4b) Kỹ năng: TTGSFX.sk(st) do index.html gọi mỗi khung -> st.skIn (hiện tên chiêu) = 'sk-intro'; st.skFx (ra chiêu) = dồn lực + va chạm theo HỆ (skw-/skh-<họ>) hoặc tiếng riêng từng chiêu boss;
      chiêu có sẵn trong text đòn (Dung Nham, Lôi Phạt, Phong Nhận, Nguyệt Ảnh, Xích Diệm) phát trong bọc drawAttack.
   5) Bắt thú: 62-bat-thu.js gọi TTGSFX.ev('bat:<giai đoạn>') mỗi khi đổi giai đoạn (ném, trúng, bật, mở, hút, rơi, lắc, được/hụt).
   6) Thưởng/Boss: TTGDROP.show -> 'loot', TTGTRUNG.mo -> 'egg-open', TTGBAOBTG.show -> 'boss-warn'.
   Tiến hóa / tái sinh: 110/113 gọi 'evo-charge' / 'evo-ok' / 'evo-bad' trực tiếp. Muốn tắt một nhóm: xóa khối tương ứng ở đây. */
(function () {
  'use strict';
  if (window.TTG_BLOCK || window.__ttgSfxGan || !window.TTGSFX || !document.getElementById('tb-scene')) return;
  window.__ttgSfxGan = 1;
  var S = window.TTGSFX;
  function play(n, o) { try { return S.play(n, o); } catch (e) { return false; } }
  function seq(n, o) { try { return S.seq(n, o); } catch (e) { return false; } }

  /* bọc obj[fn]: chạy cb(...args) trước hàm gốc; chờ module nạp muộn (thử lại tối đa ~40s) */
  function wrap(name, fn, cb) {
    var tries = 0;
    (function t() {
      var o = window[name];
      if (o && typeof o[fn] === 'function') {
        if (o[fn].__sfx) return;
        var og = o[fn], w = function () { try { cb.apply(this, arguments); } catch (e) {} return og.apply(this, arguments); };
        w.__sfx = 1;
        try { o[fn] = w; } catch (e) {}
        return;
      }
      if (++tries < 80) setTimeout(t, 500);
    })();
  }

  /* 1) bấm nút */
  document.addEventListener('click', function (e) {
    var t = e.target && e.target.closest ? e.target.closest('button,[role=button],.nv,[data-sfx]') : null;
    if (!t || t.closest('[data-nosfx]')) return;
    var cn = typeof t.className === 'string' ? t.className : '';
    if (t.disabled || /(^|\s)dis(\s|$)/.test(cn)) play('ui-deny'); else play('ui-tap');
  }, true);

  /* 2) mở / đóng bảng */
  try {
    var ON = /(^|\s)(on|show)(\s|$)/;
    new MutationObserver(function (ms) {
      ms.forEach(function (m) {
        var el = m.target;
        if (!el || el.parentNode !== document.body) return;
        var n = typeof el.className === 'string' ? el.className : '';
        if (!n || /(^|\s)tbo/.test(n)) return;
        var a = ON.test(m.oldValue || ''), b = ON.test(n);
        if (!a && b) play('ui-open'); else if (a && !b) play('ui-close');
      });
    }).observe(document.body, { attributes: true, attributeFilter: ['class'], attributeOldValue: true, subtree: true });
  } catch (e) {}

  /* 3) thông báo */
  wrap('TTGTBAO', 'toast', function (m) { play(/hết|không|chưa|lỗi|thiếu|sắp ra mắt|thất bại/i.test(String(m || '')) ? 'ui-deny' : 'ui-toast'); });
  wrap('TTGTBAO', 'confirm', function () { play('ui-confirm'); });

  /* 4) trận đấu */
  var CLS = [
    ['crit', /Chí mạng/i], ['dodge', /^\s*Né/i], ['stun', /Choáng|Ngưng Đọng/i], ['immune', /Miễn nhiễm/i], ['block', /Khiên|Chắn/i],
    ['ko', /Gục/i], ['counter', /Phản đòn|Phản Chấn|phản kích/i], ['burn', /Thiêu đốt|Bỏng|Cháy/i],
    ['debuff', /Giảm|[-−]\s*\d+\s*%/], ['buff', /\+\s*\d+\s*%|Tấn công \+|Tăng|Giáp \+/i], ['heal', /^\s*\+\s*\d|Hồi sinh|Hồi máu/i], ['hit', /[-−]\s*\d+/]
  ];
  function cls(s) { for (var i = 0; i < CLS.length; i++) if (CLS[i][1].test(s)) return CLS[i][0]; return null; }
  S.fx = function (arr, ts) {
    if (!arr || !arr.length) return;
    var got = {}, any = false;
    for (var i = 0; i < arr.length; i++) {
      var f = arr[i];
      if (!f || f.__sfx || typeof f.s !== 'string' || f.t > ts) continue;
      f.__sfx = 1;
      var k = cls(f.s);
      if (!k || got[k] !== undefined) continue;
      got[k] = Math.max(-.55, Math.min(.55, ((+f.x || 180) - 180) / 180 * .45)); any = true;
    }
    if (!any) return;
    if (got.crit !== undefined || got.dodge !== undefined || got.block !== undefined || got.immune !== undefined) delete got.hit;
    for (var n in got) play(n, { pan: got[n] });
  };
  var lastSt = null, lastMsg = null;
  S.msg = function (m, st) {
    if (st !== lastSt) { lastSt = st; lastMsg = null; }
    if (!m || m === lastMsg) return;
    lastMsg = m;
    if (m === 'Thắng!') seq('win'); else if (m === 'Thua') seq('lose'); else if (m === 'Hòa') seq('draw');
  };

  /* 4b) kỹ năng: hệ -> họ tiếng; chiêu boss có cấu hình riêng */
  var HE = { tuyet: 'ice', bang: 'ice', suong: 'mist', van: 'mist', nguyet: 'moon', tinh: 'moon', huyen: 'moon', ngoc: 'moon', thien: 'moon', lam: 'nature', moc: 'nature', hoavien: 'nature', thuy: 'water', phong: 'wind', loi: 'thunder', am: 'dark', vocuc: 'dark', hoa: 'fire', tho: 'earth', doc: 'poison', kim: 'metal', khonggian: 'space', thoigian: 'space', duong: 'holy', thandien: 'holy' };
  var SPEC = {
    'bang-son-ap-dinh': { w: 'ice', h: 'ice', x: 'sk-heavy' }, 'con-bang-trien-si': { w: 'ice', h: 'ice' },
    'nguyet-thuc-nuot': { w: 'dark', h: 'moon' }, 'suong-nuot': { w: 'mist', h: 'mist' }, 'thien-loi-giang': { w: 'thunder', h: 'thunder' },
    'vu-xa-trien': { w: 'mist', h: 'water' }, 'thuy-long-pha-nguyet': { w: 'water', h: 'water', x: 'skh-moon' },
    'viem-long-pha-nhat': { w: 'fire', h: 'fire', x: 'sk-roar' }, 'van-moc-hoi-xuan': { self: 1, w: 'nature', h: 'nature' }
  };
  var LONG = { 'tinh-ha-van-lac': 'sk-tinhha', 'thoi-gian-tinh-lang': 'sk-thoigian', 'thai-cuc-do': 'sk-taicuc' };
  var lastHe = null;
  S.sk = function (st) {
    if (!st) return;
    var i = st.skIn;
    if (i && !i.__sfx) { i.__sfx = 1; lastHe = i.he; play('sk-intro', { pan: i.by === 'me' ? -.3 : .3 }); }
    var f = st.skFx;
    if (!f || f.__sfx) return;
    f.__sfx = 1;
    var pan = f.by === 'me' ? -.3 : .3, sp = SPEC[f.id] || {};
    if (LONG[f.id]) { play(LONG[f.id]); return; }
    if (f.self || sp.self) { play('sk-self', { pan: pan }); return; }
    var fam = HE[lastHe] || 'moon', hit = (f.tm && f.tm.hit ? f.tm.hit : 765) / 1000;
    play('skw-' + (sp.w || fam), { pan: pan });
    play('skh-' + (sp.h || fam), { delay: hit, pan: -pan });
    if (sp.x) play(sp.x, { delay: sp.x === 'sk-roar' ? 0 : hit, pan: -pan });
  };
  wrap('TTGDEM', 'start', function () { seq('dem-nguoc'); });
  (function bocDon() {   /* bọc drawAttack NGOÀI CÙNG (sau 57-fx-ky-nang-boss.js): vẽ mỗi khung nên chỉ phát ở đầu đòn + có hồi */
    var tries = 0, last = 0;
    (function t() {
      var A = window.TTGCombatFX;
      if (A && A.drawAttack && (A.__procfix || tries > 40)) {
        if (A.drawAttack.__sfx) return;
        var og = A.drawAttack, w = function (g, T, St) {
          try {
            if (St && !St.kyNang && St.u != null && St.u < .3) {   /* kyNang: đòn của kỹ năng -> tiếng do S.sk lo */
              var now = performance.now();
              if (now - last > 350 && !/Thiêu đốt -/.test(St.text || '')) {
                last = now;
                var tx = St.text || '', ev = null;
                if (/Dung Nham Phun Trào|Xích Diệm vùng/.test(tx)) ev = 'skh-fire';
                else if (/Lôi Phạt giáng|Lôi Kích\s*-/.test(tx)) ev = 'skh-thunder';
                else if (/Phong Nhận/.test(tx)) ev = 'skh-wind';
                else if (/Nguyệt Ảnh/.test(tx)) ev = 'skh-moon';
                if (ev) play(ev);
                else { var z = A.getZone ? A.getZone(St.s) : null; play(z && z.mode === 'ranged' ? 'atk-cast' : 'atk-swing'); }
              }
            }
          } catch (e) {}
          return og.apply(this, arguments);
        };
        w.__sfx = 1; A.drawAttack = w; return;
      }
      if (++tries < 80) setTimeout(t, 500);
    })();
  })();

  /* 6) thưởng / boss */
  wrap('TTGDROP', 'show', function () { play('loot'); });
  wrap('TTGTRUNG', 'mo', function () { play('egg-open'); });
  wrap('TTGBAOBTG', 'show', function () { play('boss-warn'); });
})();
