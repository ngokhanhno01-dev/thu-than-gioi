/* 91-cai-dat.js - CÀI ĐẶT (icon ở thanh nút + bảng). Làm 02/12/2026.
   Ảnh: game-moi/icon/cai-dat.webp (icon), game-moi/cai-dat/khung-cai-dat.webp (1536x1024; thanh trượt/ngôn ngữ/đồ họa đã XÓA khỏi ảnh, vẽ bằng DOM ở đây).
   Chức năng (lưu ngay khi chỉnh, nút Xác nhận chỉ đóng bảng):
   - Nhạc nền: kéo thanh -> TTGNhac.setVol (87-nhac-nen.js), về 0 thì tắt tiếng.
   - Âm thanh: thanh -> âm lượng hiệu ứng (khóa ttg_moi_sfx_vol). Mọi âm WebAudio của game (tiến hóa, tái sinh...) đi qua 1 gain tổng do file này chèn vào AudioNode.connect.
   - Ngôn ngữ: mũi tên đổi (khóa ttg_moi_lang: vi|en). Hiện CHỈ có tiếng Việt; English lưu lựa chọn nhưng chữ game chưa dịch.
   - Đồ họa: Cao = chế độ HD (như nút test "Khung HD"), Thấp = tắt HD (nhẹ máy). Gọi window.TTGSET_HD trong index.html.
   API: TTGSET.open() | close() | sfxVol() | lang() | hd()
   Vị trí nút: thanh nhỏ #ttg-luu-bar cạnh vòng EXP (cạnh nút Tài khoản, 86b-luu-dam-may.js); cỡ = NUT_TL. CHƯA CHẠY THỬ trong game (chỉ kiểm cú pháp). */
(function () {
  'use strict';
  if (window.TTGSET) return;
  var SW = 1536, SH = 1024, D = 'game-moi/', FR = D + 'cai-dat/khung-cai-dat.webp?v=1';
  var KS = 'ttg_moi_sfx_vol', KL = 'ttg_moi_lang';
  function rd(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function wr(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }

  /* ---------- Âm thanh hiệu ứng: gain tổng ---------- */
  var sfx = parseFloat(rd(KS)); if (!(sfx >= 0 && sfx <= 1)) sfx = 1;
  var masters = [];
  try {
    var AN = window.AudioNode && AudioNode.prototype, orig = AN && AN.connect;
    if (orig && window.AudioDestinationNode) {
      AN.connect = function (dest) {
        try {
          if (dest instanceof AudioDestinationNode && !this.__ttgMaster) {
            var c = dest.context, m = c.__ttgM;
            if (!m) {
              m = c.__ttgM = c.createGain(); m.__ttgMaster = true; m.gain.value = sfx;
              orig.call(m, dest); masters.push(m);
            }
            return orig.call(this, m);
          }
        } catch (e) {}
        return orig.apply(this, arguments);
      };
    }
  } catch (e) {}
  function applySfx() { masters.forEach(function (m) { try { m.gain.value = sfx; } catch (e) {} }); }

  /* ---------- trạng thái ---------- */
  var LANGS = [{ id: 'vi', ten: 'Tiếng Việt' }, { id: 'en', ten: 'English' }];
  var lang = rd(KL) === 'en' ? 'en' : 'vi';
  function nhacVol() { return window.TTGNhac ? TTGNhac.getVol() : 0.5; }
  function hd() { return window.TTGSET_HDGET ? !!TTGSET_HDGET() : rd('ttg_moi_hd') !== '0'; }

  /* ---------- giao diện ---------- */
  var css = [
    '.cd{position:fixed;inset:0;z-index:70;display:none;align-items:center;justify-content:center;background:rgba(3,4,18,.74);font-family:"Noto Serif","Palatino Linotype",Georgia,serif;-webkit-tap-highlight-color:transparent;user-select:none;-webkit-user-select:none;touch-action:none}',
    '.cd.on{display:flex}',
    '.cd-fr{position:relative;width:min(98vw,calc(96vh*' + SW + '/' + SH + '));aspect-ratio:' + SW + '/' + SH + ';background:url(' + FR + ') 0 0/100% 100% no-repeat;--u:1px;animation:cd-in .18s ease-out}',
    '@keyframes cd-in{from{opacity:0;transform:scale(.95)}to{opacity:1;transform:none}}',
    '.cd-fr>*{position:absolute;box-sizing:border-box}',
    /* thanh trượt */
    '.cd-sl{height:calc(var(--u)*56);border-radius:calc(var(--u)*28);background:linear-gradient(#06142c,#0b2142);border:calc(var(--u)*5) solid #e8b52a;box-shadow:0 0 calc(var(--u)*10) rgba(90,200,255,.45),inset 0 calc(var(--u)*3) calc(var(--u)*6) rgba(0,0,0,.6);cursor:pointer;touch-action:none}',
    '.cd-fl{position:absolute;left:0;top:0;bottom:0;border-radius:calc(var(--u)*24);background:linear-gradient(#7df3ff,#12b4e6 55%,#0a86c4);box-shadow:0 0 calc(var(--u)*12) rgba(80,230,255,.9)}',
    '.cd-kn{position:absolute;top:50%;width:calc(var(--u)*58);height:calc(var(--u)*58);transform:translate(-50%,-50%) rotate(45deg);background:radial-gradient(circle,#bff6ff 0 30%,#35b6ee 31% 62%,#f2c23a 63%);border:calc(var(--u)*5) solid #f2c23a;box-shadow:0 0 calc(var(--u)*14) rgba(120,230,255,.95);border-radius:calc(var(--u)*6);pointer-events:none}',
    '.cd-pc{position:absolute;right:calc(var(--u)*-122);top:50%;transform:translateY(-50%);width:calc(var(--u)*100);text-align:left;color:#fff3c0;font-weight:800;font-size:calc(var(--u)*34);text-shadow:0 0 calc(var(--u)*6) #02061c,calc(var(--u)*2) calc(var(--u)*2) 0 #02061c;pointer-events:none}',
    /* ngôn ngữ */
    '.cd-ar{border:calc(var(--u)*5) solid #e8b52a;border-radius:calc(var(--u)*18);background:linear-gradient(#ffe27a,#e0a31c);cursor:pointer;padding:0;display:flex;align-items:center;justify-content:center}',
    '.cd-ar:active{filter:brightness(1.25)}',
    '.cd-ar i{display:block;width:0;height:0;border-top:calc(var(--u)*17) solid transparent;border-bottom:calc(var(--u)*17) solid transparent}',
    '.cd-ar.l i{border-right:calc(var(--u)*26) solid #7a4a00;margin-right:calc(var(--u)*5)}',
    '.cd-ar.r i{border-left:calc(var(--u)*26) solid #7a4a00;margin-left:calc(var(--u)*5)}',
    '.cd-pl{display:flex;align-items:center;justify-content:center;border:calc(var(--u)*5) solid #e8b52a;border-radius:calc(var(--u)*22);background:linear-gradient(#2fa89b,#17695f);color:#eafffb;font-weight:800;font-size:calc(var(--u)*42);text-shadow:0 0 calc(var(--u)*5) #02302c,calc(var(--u)*2) calc(var(--u)*2) 0 #02302c;box-shadow:inset 0 0 calc(var(--u)*12) rgba(0,0,0,.4)}',
    '.cd-note{color:#ffe9a0;font-size:calc(var(--u)*24);font-weight:700;text-align:center;text-shadow:0 0 calc(var(--u)*4) #02061c;pointer-events:none;opacity:0;transition:opacity .2s}',
    '.cd-note.on{opacity:1}',
    /* đồ họa */
    '.cd-tg{display:flex;align-items:center;border:calc(var(--u)*5) solid #e8b52a;border-radius:calc(var(--u)*45);background:linear-gradient(#a8742f,#6b4219);cursor:pointer;padding:0 calc(var(--u)*12);justify-content:flex-start;gap:calc(var(--u)*14);touch-action:manipulation}',
    '.cd-tg b{flex:1;text-align:center;color:#fff3c0;font-size:calc(var(--u)*46);text-shadow:calc(var(--u)*2) calc(var(--u)*2) 0 #3a1a00}',
    '.cd-tg u{display:block;width:calc(var(--u)*64);height:calc(var(--u)*64);border-radius:50%;border:calc(var(--u)*5) solid #f2c23a;background:radial-gradient(circle,#d8fbff,#38b9ee 60%,#1a78b8);box-shadow:0 0 calc(var(--u)*14) rgba(110,225,255,.95);transition:filter .15s}',
    '.cd-tg.lo{background:linear-gradient(#59595f,#37373d)}.cd-tg.lo u{filter:grayscale(1) brightness(.8);box-shadow:none}.cd-tg.lo{flex-direction:row-reverse}',
    '.cd-ok,.cd-ig{background:transparent;border:0;cursor:pointer;border-radius:calc(var(--u)*30)}',
    '.cd-ok:active{box-shadow:0 0 calc(var(--u)*24) rgba(255,224,102,.85),inset 0 0 calc(var(--u)*24) rgba(255,224,102,.35)}'
  ].join('\n');
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  var root = document.createElement('div'); root.className = 'cd';
  root.innerHTML =
    '<div class="cd-fr">' +
    '<div class="cd-sl" data-k="nhac"><div class="cd-fl"></div><div class="cd-kn"></div><div class="cd-pc"></div></div>' +
    '<div class="cd-sl" data-k="sfx"><div class="cd-fl"></div><div class="cd-kn"></div><div class="cd-pc"></div></div>' +
    '<button class="cd-ar l" type="button" aria-label="Ngôn ngữ trước"><i></i></button>' +
    '<div class="cd-pl"></div>' +
    '<button class="cd-ar r" type="button" aria-label="Ngôn ngữ sau"><i></i></button>' +
    '<div class="cd-note"></div>' +
    '<div class="cd-tg"><u></u><b></b></div>' +
    '<button class="cd-ok" type="button" aria-label="Xác nhận"></button>' +
    '</div>';
  document.body.appendChild(root);
  var fr = root.querySelector('.cd-fr'), sl = root.querySelectorAll('.cd-sl'), pl = root.querySelector('.cd-pl'),
      note = root.querySelector('.cd-note'), tg = root.querySelector('.cd-tg'), ok = root.querySelector('.cd-ok'),
      ars = root.querySelectorAll('.cd-ar');
  function pos(el, x, y, w, h) { var s = el.style; s.left = (x / SW * 100) + '%'; s.top = (y / SH * 100) + '%'; s.width = (w / SW * 100) + '%'; s.height = (h / SH * 100) + '%'; }
  pos(sl[0], 640, 355, 595, 56); pos(sl[1], 640, 462, 595, 56);
  pos(ars[0], 760, 560, 72, 85); pos(pl, 845, 560, 325, 85); pos(ars[1], 1185, 560, 72, 85);
  pos(note, 760, 650, 500, 30); pos(tg, 838, 668, 342, 89); pos(ok, 540, 790, 460, 110);
  sl[0].querySelector('.cd-pc').style.display = sl[1].querySelector('.cd-pc').style.display = 'none'; /* % nằm ngoài khung ảnh, ẩn cho gọn */

  function setSl(el, v) {
    v = Math.max(0, Math.min(1, v));
    el.querySelector('.cd-fl').style.width = (v * 100) + '%';
    el.querySelector('.cd-kn').style.left = (v * 100) + '%';
  }
  function render() {
    setSl(sl[0], nhacVol()); setSl(sl[1], sfx);
    pl.textContent = LANGS.filter(function (l) { return l.id === lang; })[0].ten;
    note.className = 'cd-note' + (lang === 'en' ? ' on' : ''); note.textContent = lang === 'en' ? 'Bản dịch đang phát triển – game vẫn hiển thị tiếng Việt' : '';
    var h = hd(); tg.className = 'cd-tg' + (h ? '' : ' lo'); tg.querySelector('b').textContent = h ? 'Cao' : 'Thấp';
  }
  function fit() { fr.style.setProperty('--u', (fr.clientWidth / SW) + 'px'); }
  function toast(t) { var T = window.TTGTBAO && TTGTBAO.toast; if (T) T(t, 1800); }

  /* kéo thanh trượt */
  sl.forEach(function (el) {
    var dr = false;
    function mv(e) { var r = el.getBoundingClientRect(), v = (e.clientX - r.left) / r.width; v = Math.max(0, Math.min(1, v)); apply(el.getAttribute('data-k'), v); }
    el.addEventListener('pointerdown', function (e) { dr = true; try { el.setPointerCapture(e.pointerId); } catch (x) {} mv(e); e.preventDefault(); });
    el.addEventListener('pointermove', function (e) { if (dr) mv(e); });
    var up = function () { dr = false; }; el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
  });
  function apply(k, v) {
    v = Math.round(v * 100) / 100;
    if (k === 'nhac') { if (window.TTGNhac) { TTGNhac.setVol(v); TTGNhac.setMute(v === 0); } setSl(sl[0], v); }
    else { sfx = v; wr(KS, String(v)); applySfx(); setSl(sl[1], v); if (window.TTGSFX) TTGSFX.play('ui-tick'); }
  }
  function doiLang(d) {
    var i = 0; LANGS.forEach(function (l, j) { if (l.id === lang) i = j; });
    lang = LANGS[(i + d + LANGS.length) % LANGS.length].id; wr(KL, lang);
    try { window.dispatchEvent(new CustomEvent('ttg-set-lang', { detail: { lang: lang } })); } catch (e) {}
    render();
  }
  ars[0].addEventListener('click', function () { doiLang(-1); });
  ars[1].addEventListener('click', function () { doiLang(1); });
  tg.addEventListener('click', function () {
    var n = !hd();
    if (window.TTGSET_HD) TTGSET_HD(n); else wr('ttg_moi_hd', n ? '1' : '0');
    render(); toast(n ? 'Đồ họa: Cao' : 'Đồ họa: Thấp (nhẹ máy)');
  });

  var isOpen = false;
  function open() { if (isOpen) return; isOpen = true; root.className = 'cd on'; fit(); render(); }
  function close() { if (!isOpen) return; isOpen = false; root.className = 'cd'; }
  ok.addEventListener('click', close);
  root.addEventListener('pointerdown', function (e) { if (e.target === root) close(); });
  window.addEventListener('keydown', function (e) { if (isOpen && e.key === 'Escape') close(); });
  window.addEventListener('resize', function () { if (isOpen) fit(); });

  window.TTGSET = { open: open, close: close, sfxVol: function () { return sfx; }, lang: function () { return lang; }, hd: hd };

  /* ---------- icon Cài đặt: nằm trong #ttg-luu-bar (86b-luu-dam-may.js), ngay BÊN TRÁI nút Tài khoản cạnh vòng EXP; nhỏ hơn nút Tài khoản ---------- */
  var NUT_TL = 0.78;   /* cỡ nút so với nút Tài khoản (var(--sz)); muốn nhỏ/to hơn thì sửa số này */
  function ganNut() {
    var bar = document.getElementById('ttg-luu-bar');
    if (!bar) return false;
    if (document.getElementById('ttg-cd-btn')) return true;
    if (!document.getElementById('ttg-cd-css')) {
      var st = document.createElement('style'); st.id = 'ttg-cd-css';
      st.textContent = '#ttg-luu-bar #ttg-cd-btn{width:calc(var(--sz,36px)*' + NUT_TL + ');height:calc(var(--sz,36px)*' + NUT_TL + ')}';
      document.head.appendChild(st);
    }
    var b = document.createElement('button'); b.id = 'ttg-cd-btn'; b.className = 'ib'; b.type = 'button'; b.title = 'Cài đặt'; b.setAttribute('aria-label', 'Cài đặt');
    b.innerHTML = '<img alt="Cài đặt" src="' + D + 'icon/cai-dat.webp?v=1">';
    b.onclick = open; bar.appendChild(b);   /* row-reverse: nút thêm sau nằm tiếp về bên trái nút Tài khoản */
    return true;
  }
  try { var tries = 0, iv = setInterval(function () { if (ganNut() || ++tries > 600) clearInterval(iv); }, 500); ganNut(); } catch (e) {}
})();
