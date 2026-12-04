/* 130-nap-san.js - NẠP SẴN ẢNH KHUNG các bảng hay mở: vào sảnh xong thì lặng lẽ nạp + giải mã từng ảnh, để bấm nút là khung hiện ngay (không đợi đọc ảnh lúc bấm).
   LƯU Ý: đường dẫn (kể cả ?v=) phải GIỐNG HỆT chỗ bảng đang dùng. Đổi ảnh / đổi ?v= của một khung thì sửa cả danh sách DS ở đây (quên thì chỉ mất tác dụng nạp sẵn, không lỗi game).
   Không nạp Tháp Thí Luyện (ảnh quá nặng). Máy RAM từ 2GB trở xuống: bỏ qua để đỡ tốn bộ nhớ. */
(function () {
  'use strict';
  if (window.TTGNAPSAN) return;
  var D = 'game-moi/';
  var DS = [
    'bi-canh/khung-bi-canh.webp?v=1', 'khung-balo.webp?v=5', 'khung-thu.webp?v=8', 'khung-trang-bi.webp?v=4', 'khung-cuong-hoa.webp?v=1', 'khung-ren.webp?v=1',
    'icon/khung-chon-vung.webp?v=1', 'khung-nhiem-vu.webp?v=3', 'khung-nhan-vat.webp?v=4',
    'do-giam/lat-0.webp?v=2', 'do-giam/lat-1.webp?v=2', 'do-giam/lat-2.webp?v=2', 'do-giam/lat-3.webp?v=2',
    'do-giam/lat-4.webp?v=2', 'do-giam/lat-5.webp?v=2', 'do-giam/lat-6.webp?v=2', 'do-giam/lat-7.webp?v=2'
  ];
  var API = window.TTGNAPSAN = { ds: DS, giu: [], xong: 0, loi: 0 };   /* giu: giữ tham chiếu để trình duyệt không bỏ ảnh đã nạp */
  if (navigator.deviceMemory && navigator.deviceMemory <= 2) return;
  var i = 0;
  function tiep() {
    if (i >= DS.length) return;
    var im = new Image(), xongRoi = false;
    function sau(ok) { if (xongRoi) return; xongRoi = true; if (ok) API.xong++; else API.loi++; setTimeout(tiep, 120); }   /* nạp lần lượt, nghỉ giữa 2 ảnh để không làm khựng sảnh */
    im.onload = function () { if (im.decode) im.decode().then(function () { sau(true); }, function () { sau(true); }); else sau(true); };
    im.onerror = function () { sau(false); };
    API.giu.push(im);
    im.src = D + DS[i++];
  }
  /* chờ qua màn tải dữ liệu / màn chờ (đang tải thì không chen ngang), rồi đợi thêm 1,5 giây cho sảnh ổn định */
  function cho() {
    if (document.getElementById('ttg-boot') || document.getElementById('ttg-data')) { setTimeout(cho, 500); return; }
    setTimeout(tiep, 1500);
  }
  cho();
})();
