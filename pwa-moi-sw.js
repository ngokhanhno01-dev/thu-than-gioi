/* Service worker của bản cài đặt (PWA) Thú Thần Giới.
   - ẢNH / VIDEO / ÂM THANH / FONT: lấy từ kho dữ liệu đã TẢI TRƯỚC ('ttg-moi-data', do game-moi/84-tai-truoc.js nạp) nên mở game gần như tức thì; video phát được từ kho (hỗ trợ Range).
     Chưa có trong kho thì lấy từ mạng như cũ.
   - Còn lại (mã game, cấu hình): ưu tiên MẠNG (luôn bản mới nhất khi có mạng), mất mạng thì dùng bản đã lưu lần trước.
   Chỉ xử lý file cùng trang web, phản hồi 200; không đụng tới Firebase hay các yêu cầu khác (POST...). */
var CACHE = 'ttg-moi-v109', DATA = 'ttg-moi-data';
var ASSET = /\.(png|webp|jpe?g|gif|svg|mp4|webm|ogg|mp3|m4a|wav|woff2?|ttf)$/i;
self.addEventListener('install', function (e) { self.skipWaiting(); });
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k !== CACHE && k !== DATA; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
function rangeResp(hit, r) {   /* cắt đoạn byte yêu cầu từ file đã lưu (video phát/tua từ bộ nhớ) */
  var m = /bytes=(\d*)-(\d*)/.exec(r.headers.get('range') || '');
  return hit.blob().then(function (b) {
    var size = b.size, s = 0, e = size - 1;
    if (m) {
      if (m[1] !== '') { s = +m[1]; if (m[2] !== '') e = +m[2]; }
      else if (m[2] !== '') { s = Math.max(0, size - +m[2]); }
    }
    e = Math.min(e, size - 1);
    if (s > e || s >= size) return new Response(null, { status: 416, headers: { 'Content-Range': 'bytes */' + size } });
    return new Response(b.slice(s, e + 1), { status: 206, statusText: 'Partial Content', headers: {
      'Content-Type': hit.headers.get('Content-Type') || 'video/mp4', 'Content-Length': String(e - s + 1),
      'Content-Range': 'bytes ' + s + '-' + e + '/' + size, 'Accept-Ranges': 'bytes' } });
  });
}
self.addEventListener('fetch', function (e) {
  var r = e.request;
  if (r.method !== 'GET') return;
  if (r.headers.has('x-ttg-preload')) return;   /* yêu cầu của màn tải trước: đi thẳng ra mạng, khỏi tra kho (nhanh hơn) */
  var u = new URL(r.url);
  if (u.origin !== self.location.origin) return;
  var isAsset = ASSET.test(u.pathname), isRange = r.headers.has('range');
  if (isRange && !isAsset) return;
  e.respondWith((isAsset ? caches.match(r, { cacheName: DATA, ignoreSearch: true }).catch(function () { return null; }) : Promise.resolve(null)).then(function (hit) {
    if (hit) return isRange ? rangeResp(hit, r) : hit;
    if (isRange) return fetch(r);
    return fetch(r).then(function (res) {
      if (res && res.status === 200 && res.type === 'basic') {
        var copy = res.clone();
        caches.open(CACHE).then(function (c) { c.put(r, copy); }).catch(function () {});
      }
      return res;
    }).catch(function () {
      return caches.match(r).then(function (m) { return m || Response.error(); });
    });
  }));
});
