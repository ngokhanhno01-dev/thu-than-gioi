/* 92-loc-tu.js - LỌC TỪ NGỮ cho biệt danh + chat chung (đơn giản, 1 chỗ dùng chung).
   API: window.TTGLOC = { kiem(text) -> true nếu có từ cấm, loc(text) -> chuỗi đã thay phần vi phạm bằng ***, loiNick(nick) -> '' hoặc câu báo lỗi }
   - Biệt danh: tự gắn vào TTGACC.loiNick / TTGACC.doiNick (86-dang-nhap.js) -> biệt danh vi phạm bị TỪ CHỐI.
   - Chat chung: bắt sự kiện gửi của form #ol-form (86c-online-chat.js) -> phần vi phạm đổi thành *** TRƯỚC khi gửi.
   - Cách so khớp: (1) từ DÀI: bỏ dấu, bỏ khoảng trắng/dấu chấm, đổi 0->o 1->i 3->e 4->a rồi tìm chuỗi con (bắt d.i.t m e, l0n...);
     (2) từ NGẮN: so nguyên từ, GIỮ dấu (để "dù", "các" không bị chặn nhầm); (3) link, tên miền, số điện thoại (chống rao bán / liên lạc ngoài game).
   - Đây là danh sách KHỞI ĐẦU, sửa thẳng trong mảng DAI / NGAN bên dưới. Lọc ở máy khách chỉ ngăn người chơi thường, không thay cho nút báo cáo / khoá tài khoản.
   CHƯA CHẠY THỬ TRÊN GAME THẬT (đã thử riêng hàm lọc bằng Node). */
(function () {
  'use strict';
  if (window.TTGLOC) return;

  /* (1) TỪ DÀI: viết KHÔNG DẤU, LIỀN, chữ thường */
  var DAI = [
    /* tục tĩu */ 'ditme', 'ditmay', 'ditcon', 'dume', 'concac', 'concak', 'vailon', 'lonmay', 'lonme',
    /* tình dục */ 'phimsex', 'chatsex', 'camsex', 'khieudam', 'hiepdam', 'cuongdam',
    /* cờ bạc */ 'casino', 'nhacai', 'xocdia', 'taixiu', 'lodeonline', 'danhde', 'soicau', 'nohu', '88bet', '789bet',
    /* ma tuý */ 'matuy', 'heroin', 'cocain', 'ketamin', 'thuoclac', 'cansa',
    /* mua bán / nạp tiền / gian lận */ 'banacc', 'muaacc', 'bantaikhoan', 'muataikhoan', 'bantk', 'muatk', 'banvatpham', 'muavatpham',
    'traodoiacc', 'giaodichacc', 'napre', 'napthe', 'hackacc', 'hackgame',
    /* chính trị nhạy cảm */ 'viettan', 'danlambao', 'datdao'
  ];
  /* (2) TỪ NGẮN: so NGUYÊN TỪ, giữ dấu, không phân biệt hoa thường */
  var NGAN = [
    'địt', 'đụ', 'đéo', 'lồn', 'cặc', 'buồi', 'đĩ', 'đm', 'đmm', 'đcm', 'đkm', 'đcmm', 'dm', 'dmm', 'dcm', 'dkm', 'dcmm',
    'vcl', 'vkl', 'vl', 'clm', 'clgt', 'cmm', 'dit', 'djt', 'lon', 'buoi', 'chịch', 'chich',
    'fuck', 'fucking', 'fck', 'shit', 'bitch', 'cunt', 'dick', 'pussy', 'asshole', 'nigga', 'nigger', 'porn', 'sex',
    'zalo', 'telegram', 'whatsapp', 'viber'
  ];

  var LEET = { '0': 'o', '1': 'i', '3': 'e', '4': 'a' };
  function bo(c) { return c.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd'); }
  function esc(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
  var RE_NGAN = new RegExp('(^|[^\\p{L}\\p{N}])(' + NGAN.slice().sort(function (a, b) { return b.length - a.length; }).map(esc).join('|') + ')(?=$|[^\\p{L}\\p{N}])', 'giu');
  var RE_DM = /(^|[^\p{L}\p{N}])([dđ][\s.\-_*,]{1,2}(?:cmm|cm|km|mm|m))(?=$|[^\p{L}\p{N}])/giu;
  var RE_URL = /(?:https?:\/\/|www\.)\S+|[a-z0-9][a-z0-9-]*\.(?:com|net|org|vn|me|gg|io|xyz|info|club|vip|app|tv|link|site|online|shop)(?![a-z0-9])\S*/giu;
  var RE_TEL = /(?:\+?84|0)(?:[\s.\-]?\d){9,10}/g;

  function quet(text) {
    var t = String(text == null ? '' : text).normalize('NFC'), n = t.length, m = [], hit = false, i, k, c, b, r;
    for (i = 0; i < n; i++) m.push(false);
    function danh(a, z) { for (var j = a; j <= z && j < n; j++) m[j] = true; hit = true; }
    function re(R, grp) { /* grp = có nhóm 1 là ký tự đứng trước (không tính vào phần vi phạm) */
      var x; R.lastIndex = 0;
      while ((x = R.exec(t))) {
        var pre = grp ? x[1].length : 0, body = grp ? x[2] : x[0];
        danh(x.index + pre, x.index + pre + body.length - 1);
        if (!x[0].length) R.lastIndex++;
      }
    }
    var s = '', ix = [];
    for (i = 0; i < n; i++) {
      c = t.charAt(i); b = bo(c);
      if (b.length === 1 && b >= 'a' && b <= 'z') { s += b; ix.push(i); }
      else if (LEET[c]) { s += LEET[c]; ix.push(i); }
    }
    for (k = 0; k < DAI.length; k++) {
      r = s.indexOf(DAI[k]);
      while (r >= 0) { danh(ix[r], ix[r + DAI[k].length - 1]); r = s.indexOf(DAI[k], r + 1); }
    }
    re(RE_NGAN, true); re(RE_DM, true); re(RE_URL, false); re(RE_TEL, false);
    return { t: t, m: m, hit: hit };
  }
  function kiem(text) { return quet(text).hit; }
  function loc(text) {
    var q = quet(text); if (!q.hit) return String(text == null ? '' : text);
    var o = '', i; for (i = 0; i < q.t.length; i++) o += q.m[i] ? '*' : q.t.charAt(i);
    return o;
  }
  function loiNick(n) { return kiem(n) ? 'Biệt danh chứa từ không được phép, hãy chọn tên khác.' : ''; }
  window.TTGLOC = { kiem: kiem, loc: loc, loiNick: loiNick };

  /* chat chung: đổi phần vi phạm thành *** trước khi 86c-online-chat.js đọc ô nhập (bắt ở pha capture nên chạy trước trình xử lý của form) */
  document.addEventListener('submit', function (e) {
    try {
      var f = e.target; if (!f || f.id !== 'ol-form') return;
      var i = document.getElementById('ol-in'); if (!i) return;
      var v = i.value, r = loc(v); if (r !== v) i.value = r;
    } catch (x) {}
  }, true);

  /* biệt danh: gắn vào TTGACC (86-dang-nhap.js nạp sau file này nên đợi nó xuất hiện, tối đa ~20 giây) */
  function gan() {
    var A = window.TTGACC; if (!A) return false;
    if (A.__loc) return true; A.__loc = 1;
    var l0 = A.loiNick, d0 = A.doiNick;
    A.loiNick = function (n) { var e = l0 ? l0(n) : ''; return e || loiNick(n); };
    A.doiNick = function (n) { var e = loiNick(n); if (e) return Promise.reject(new Error(e)); return d0.apply(this, arguments); };
    return true;
  }
  var tries = 0;
  (function cho() { if (gan()) return; if (++tries < 200) setTimeout(cho, 100); })();
})();
