/* Nạp thêm màn chọn thú đồng hành (65-chon-thu-dau.js). Tạm đặt ở đây để khỏi sửa index.html (78KB); khi sửa index.html lần sau thì chuyển thành 1 dòng <script src="game-moi/65-chon-thu-dau.js"> rồi xóa đoạn này. */
/* 26/11/2026: nạp màn CHỌN NHÂN VẬT (64b-chon-nhan-vat.js) TRƯỚC, xong (hoặc lỗi) mới nạp màn chọn thú để 65 thấy TTGNHANVAT. */
(function(){function nap(u,f){var s=document.createElement('script');s.src=u;s.onload=s.onerror=f||function(){};document.head.appendChild(s);}
 nap('game-moi/64b-chon-nhan-vat.js?v=15',function(){nap('game-moi/65-chon-thu-dau.js?v=4');nap('game-moi/84b-nhan-vat-sanh.js?v=6');});})();   /* 84b: nhân vật đứng cạnh thú ở sảnh */
/* Nạp nút Admin + kho danh hiệu (76-admin-danh-hieu.js), cũng tạm đặt ở đây; sau này chuyển thành <script src> trong index.html. */
(function(){var s=document.createElement('script');s.src='game-moi/76-admin-danh-hieu.js?v=1';document.head.appendChild(s);})();
(function(){
'use strict';
if(!window.TTGNV)return;
/* NÚT THÁM HIỂM = icon lớn đặt GIỮA thanh nút, cách đều viền trên và viền dưới (kích thước/vị trí: TTGNV.cfg.heroH, heroCy trong 52-nut-vuong.js). Khung dài cuối icon là chỗ hiện tên vùng đang chọn (80-danh-vong.js gắn chữ).
   Bấm icon = mở bảng chọn vùng (80-danh-vong.js, khung-chon-vung.webp); chọn vùng xong tự đi thám hiểm. Thanh tên vùng ở dưới icon chỉ HIỂN THỊ vùng đang ở. */
TTGNV.add({id:'tham-hiem',ten:'Thám hiểm',image:'game-moi/icon/tham-hiem.webp?v=1',hero:true,center:true,ratio:960/879,
  onTap:function(){if(window.TTGDV&&TTGDV.mo)TTGDV.mo();else if(window.TTGTHAMHIEM&&TTGTHAMHIEM.start)TTGTHAMHIEM.start();}});
})();
/* Nạp danh hiệu nổi trên đầu thú ở sảnh (78-danh-hieu-tren-dau.js). */
(function(){var s=document.createElement('script');s.src='game-moi/78-danh-hieu-tren-dau.js?v=3';document.head.appendChild(s);})();
/* Nạp item Khung UI (79-khung-ui.js). */
(function(){var s=document.createElement('script');s.src='game-moi/79-khung-ui.js?v=1';document.head.appendChild(s);})();
/* Nạp Danh Vọng + nút chọn vùng (80-danh-vong.js). */
(function(){try{if(!/[?&]dev=1(&|$)/.test(location.search)&&/[?&]dv=/.test(location.search))history.replaceState(null,'',location.pathname+location.search.replace(/([?&])dv=[^&]*&?/g,'$1').replace(/[?&]$/,'')+location.hash);}catch(e){}   /* bản test: xóa ?dv=... khỏi link TRƯỚC khi 80-danh-vong.js đọc => khóa mẹo cộng Danh Vọng; có ?dev=1 thì giữ */
var s=document.createElement('script');s.src='game-moi/80-danh-vong.js?v=10';document.head.appendChild(s);})();
/* BẢN TEST CHO NGƯỜI CHƠI (04/12/2026): ẨN vùng chạm ẩn ở chữ "Danh Vọng" (menu thử, 80-danh-vong.js) và nút "Mời bot" ở bảng Mời của Tháp Thí Luyện (118-thap-thi-luyen.js). Muốn dùng lại để test: thêm ?dev=1 vào link (cũng mở lại ?dv=30). Khi ra bản thật có thể xóa đoạn này. */
(function(){try{if(/[?&]dev=1(&|$)/.test(location.search))return;var s=document.createElement('style');s.textContent='#dv-hot{display:none!important;pointer-events:none!important}#dv-dev{display:none!important}.inv-bt[data-a="bot"]{display:none!important}';document.head.appendChild(s);}catch(e){}})();
