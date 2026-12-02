/* 84-tai-truoc.js - MÀN HÌNH TẢI DỮ LIỆU: mở app là tải TRƯỚC toàn bộ ảnh/video/âm thanh của game (danh sách game-moi/tai-truoc.json) vào bộ nhớ máy,
   xong mới cho chạy video giới thiệu -> màn chờ -> vào game (không còn giật vì vừa xem video vừa tải).
   - Lần đầu tải hết (~400MB, nên dùng Wi-Fi). Các lần sau chỉ tải file MỚI/ĐÃ ĐỔI (so mã `hash` trong danh sách); không có gì mới thì KHÔNG hiện màn tải.
   - Lưu vào Cache Storage 'ttg-moi-data'; service worker (pwa-moi-sw.js) ưu tiên lấy từ đây nên mở game gần như tức thì, video phát được từ bộ nhớ (hỗ trợ Range).
   - Bị ngắt giữa chừng: lần mở sau tải tiếp phần còn thiếu. Lỗi mạng: thử lại 3 lần/tệp, rồi hiện nút "Thử lại" / "Bỏ qua".
   - Xong (hoặc bỏ qua) thì nạp 85-video-gioi-thieu.js. File này do 51-thu-moi.js nạp. Cập nhật danh sách: python3 tools/gen-tai-truoc.py. */
(function () {
  if (window.TTGDATA || window.TTG_BLOCK || !document.getElementById('tb-scene')) return;
  var CFG = { manifest: 'game-moi/tai-truoc.json', cache: 'ttg-moi-data', idx: '__ttg_index__', song: 12, thu: 3 };
  var API = window.TTGDATA = { cfg: CFG, done: false };
  var introLoaded = false;
  function intro() {
    if (introLoaded) return; introLoaded = true; API.done = true;
    try { var l = document.createElement('script'); l.src = 'game-moi/92-loc-tu.js?v=1'; document.head.appendChild(l); } catch (e) {} /* [LỌC TỪ] nạp trước 86 để biệt danh/chat được lọc; lỗi nạp cũng không ảnh hưởng game */
    try { var n = document.createElement('script'); n.src = 'game-moi/93-nhan-16.js?v=1'; document.head.appendChild(n); } catch (e) {} /* [NHÃN 16+] nhãn cảnh báo giờ chơi ở sảnh, kéo di chuyển được; lỗi nạp cũng không ảnh hưởng game */
    try { var s = document.createElement('script'); s.src = 'game-moi/86-dang-nhap.js?v=15'; s.onerror = function () { try { var v = document.createElement('script'); v.src = 'game-moi/85-video-gioi-thieu.js'; document.head.appendChild(v); } catch (e2) {} }; document.head.appendChild(s); } catch (e) {} /* [ĐĂNG NHẬP] 86 tự nạp 85 (video) sau khi đăng nhập; lỗi nạp 86 thì nạp thẳng 85 để game không kẹt */
  }
  if (!window.caches || !window.fetch || location.protocol === 'file:') { intro(); return; }

  var U = function (p) { return new URL(p, document.baseURI).href; };
  var t0 = Date.now(), cache = null, idx = {}, todo = [], total = 0, got = 0, nTotal = 0, nDone = 0, failed = [], stopped = false, ui = null, running = 0, started = false;
  function fmt(b) { return b >= 1048576 ? (b / 1048576).toFixed(b >= 1.05e8 ? 0 : 1) + ' MB' : Math.ceil(b / 1024) + ' KB'; }

  function saveIdx() {
    try { return cache.put(U(CFG.idx), new Response(JSON.stringify(idx), { headers: { 'Content-Type': 'application/json' } })); } catch (e) { return Promise.resolve(); }
  }
  function build() {
    var css = document.createElement('style');
    css.textContent =
      '#ttg-data{position:fixed;inset:0;z-index:2147483300;display:flex;align-items:center;justify-content:center;background:#0b1020 url(img-boot-ngang.webp) 50% 50%/cover no-repeat;color:#e8fff4;font-family:"VT323",monospace;text-align:center;transition:opacity .5s ease}' +
      '#ttg-data.out{opacity:0;pointer-events:none}#ttg-data:before{content:"";position:absolute;inset:0;background:rgba(4,10,20,.72)}' +
      '#ttg-data .bx{position:relative;width:min(86vw,520px)}#ttg-data .t{font-size:clamp(24px,6vh,34px);color:#ffe9a0;text-shadow:0 0 10px rgba(255,210,74,.6),0 1px 0 #000;margin-bottom:6px}' +
      '#ttg-data .s{font-size:clamp(15px,3.6vh,20px);opacity:.9;margin:4px 0}#ttg-data .bar{height:clamp(14px,3.4vh,20px);border:2px solid #75613b;background:#0b1a20;border-radius:4px;overflow:hidden;margin:10px 0 4px}' +
      '#ttg-data .bar i{display:block;height:100%;width:0;background:linear-gradient(90deg,#3fd7a6,#ffe27a);transition:width .25s ease}' +
      '#ttg-data .pc{font-size:clamp(18px,4.4vh,26px);color:#72e4b0}#ttg-data .err{color:#ffb3a8;font-size:clamp(15px,3.6vh,20px);margin:6px 0;display:none}' +
      '#ttg-data .bt{display:none;margin:8px 5px 0;padding:4px 16px;font:inherit;font-size:clamp(16px,4vh,22px);color:#14272d;background:#72e4b0;border:2px solid #040a0e;border-radius:4px;cursor:pointer}#ttg-data .bt.sec{background:#3b4a4f;color:#f5edcf}';
    document.head.appendChild(css);
    var el = document.createElement('div'); el.id = 'ttg-data';
    el.innerHTML = '<div class="bx"><div class="t">Đang tải dữ liệu game</div><div class="s" id="td-s">Đang chuẩn bị…</div><div class="bar"><i id="td-f"></i></div><div class="pc" id="td-p">0%</div>' +
      '<div class="s">Lần đầu tải hơi lâu, nên dùng Wi-Fi. Các lần sau mở game không cần tải lại.</div><div class="err" id="td-e"></div>' +
      '<button type="button" class="bt" id="td-r">Thử lại</button><button type="button" class="bt sec" id="td-k">Bỏ qua</button></div>';
    document.body.appendChild(el);
    ui = { el: el, f: el.querySelector('#td-f'), p: el.querySelector('#td-p'), s: el.querySelector('#td-s'), e: el.querySelector('#td-e'), r: el.querySelector('#td-r'), k: el.querySelector('#td-k'), css: css };
    ui.r.onclick = function () { ui.e.style.display = 'none'; ui.r.style.display = ui.k.style.display = 'none'; todo = failed; failed = []; run(); };
    ui.k.onclick = function () { stopped = true; saveIdx().then(finish, finish); };
    paint();
  }
  function paint() {
    if (!ui) return; var p = total ? Math.min(100, got / total * 100) : 0;
    var sec = Math.max(1, (Date.now() - t0) / 1000), sp = got / sec, left = sp > 1 ? Math.ceil((total - got) / sp) : 0;
    ui.f.style.width = p + '%'; ui.p.textContent = Math.floor(p) + '%'; ui.s.textContent = fmt(got) + ' / ' + fmt(total) + ' · ' + nDone + '/' + nTotal + ' tệp' + (got > 2e6 ? ' · ' + fmt(sp) + '/s · còn ~' + (left >= 60 ? Math.ceil(left / 60) + ' phút' : left + ' giây') : '');
  }
  function finish() {
    if (ui) { var u = ui; ui = null; u.el.className = 'out'; setTimeout(function () { if (u.el.parentNode) u.el.parentNode.removeChild(u.el); if (u.css.parentNode) u.css.parentNode.removeChild(u.css); }, 600); }
    intro();
  }
  function one(it, att) {   /* it = [path,size,hash] */
    var url = U(it[0]), mine = 0;
    return fetch(url, { cache: 'reload', headers: { 'X-TTG-Preload': '1' } }).then(function (res) {
      if (!res.ok) throw new Error('HTTP ' + res.status);
      var ct = res.headers.get('Content-Type') || '', rd = res.body && res.body.getReader ? res.body.getReader() : null;
      if (!rd) return res.blob().then(function (b) { got += b.size; mine += b.size; paint(); return [b, ct]; });
      var ch = [];
      return (function pump() { return rd.read().then(function (x) { if (x.done) return [new Blob(ch), ct]; ch.push(x.value); got += x.value.length; mine += x.value.length; paint(); return pump(); }); })();
    }).then(function (r) {
      return cache.put(url, new Response(r[0], { status: 200, headers: { 'Content-Type': r[1] } }));
    }).then(function () { idx[it[0]] = it[2]; nDone++; paint(); }, function (e) {
      got -= mine; paint();
      if (att < CFG.thu && !stopped) return new Promise(function (ok) { setTimeout(ok, 600 * (att + 1)); }).then(function () { return one(it, att + 1); });
      failed.push(it);
    });
  }
  function run() {
    var saved = 0;
    function next() {
      if (stopped) return Promise.resolve();
      var it = todo.shift(); if (!it) return Promise.resolve();
      return one(it, 0).then(function () { if (++saved % 40 === 0) saveIdx(); return next(); });
    }
    var w = [], i; running = CFG.song;
    for (i = 0; i < CFG.song; i++) w.push(next());
    Promise.all(w).then(function () {
      if (stopped) return;
      return saveIdx().then(function () {
        if (failed.length && ui) {
          ui.e.textContent = 'Tải lỗi ' + failed.length + ' tệp (mạng yếu?). Bấm Thử lại, hoặc Bỏ qua để vào game.'; ui.e.style.display = 'block'; ui.r.style.display = ui.k.style.display = 'inline-block';
        } else finish();
      });
    });
  }
  function begin(man) {
    var files = man.f || [], inCache = {}, want = {}, i;
    if (API.done) return Promise.resolve();
    return cache.keys().then(function (ks) {
      ks.forEach(function (k) { inCache[k.url] = 1; });
      files.forEach(function (f) { want[U(f[0])] = 1; if (!(idx[f[0]] === f[2] && inCache[U(f[0])])) todo.push(f); });
      var del = []; ks.forEach(function (k) { if (!want[k.url] && k.url !== U(CFG.idx)) del.push(cache.delete(k)); });   /* file đã bị xóa khỏi game: dọn khỏi máy */
      return Promise.all(del);
    }).then(function () {
      nTotal = todo.length; todo.forEach(function (f) { total += f[1]; });
      todo.sort(function (a, b) { return b[1] - a[1]; });   /* tệp to tải trước, tránh video lớn chạy một mình ở cuối */
      if (!nTotal) { finish(); return; }
      build(); started = true;
      var est = navigator.storage && navigator.storage.estimate ? navigator.storage.estimate() : Promise.resolve(null);
      try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (e) {}
      return est.then(function (q) {
        if (q && q.quota && q.quota - (q.usage || 0) < total * 1.1) {
          ui.e.textContent = 'Bộ nhớ trống của máy có thể không đủ (cần khoảng ' + fmt(total) + '). Hãy giải phóng bộ nhớ, hoặc bấm Bỏ qua để vào game (tải khi cần).';
          ui.e.style.display = 'block'; ui.k.style.display = 'inline-block';
        }
        run();
      });
    });
  }
  /* chạy: lỗi gì cũng không được chặn game -> bỏ qua và nạp video giới thiệu như cũ */
  try {
    caches.open(CFG.cache).then(function (c) {
      cache = c;
      return Promise.all([
        c.match(U(CFG.idx)).then(function (r) { return r ? r.json() : {}; }).catch(function () { return {}; }),
        fetch(CFG.manifest, { cache: 'no-store' }).then(function (r) { if (!r.ok) throw new Error('manifest'); return r.json(); })
      ]);
    }).then(function (a) { idx = a[0] || {}; return begin(a[1]); }).catch(function (e) { console.warn('[tai-truoc]', e); if (!started) finish(); });
  } catch (e) { intro(); }
  setTimeout(function () { if (!started && !API.done) finish(); }, 20000);   /* chưa lấy được danh sách sau 20 giây (mạng yếu) -> không chờ nữa */
})();
