/* 81-nut-moi.js - 8 NÚT MỚI ở thanh nút (khung dưới). CHỨC NĂNG CHƯA LÀM: bấm chỉ hiện "Sắp ra mắt".
   Icon: game-moi/icon/<id>.webp (khai ở TTGNV.cfg.art), VỊ TRÍ: bảng TTGNV.cfg.bo ở 52-nut-vuong.js.
   Gắn chức năng thật: thay hàm trong bảng FN bên dưới (hoặc gọi TTGNV.add lại ở file riêng của hệ thống đó rồi xóa dòng ở đây).
   Đặt: Vạn Thú Tranh Phong = Đấu trường, Đồ Giám = Sưu tầm, Kỳ Trân Các = Cửa hàng, Bí Cảnh = Phó bản. */
(function(){
'use strict';
if(!window.TTGNV)return;
function soon(ten){return function(){var T=window.TTGTBAO&&TTGTBAO.toast;if(T)T(ten+': sắp ra mắt',2200);};}
var FN=[
  ['dau-truong','Vạn Thú Tranh Phong'],['boss-the-gioi','Boss Thế Giới'],['pho-ban','Bí Cảnh'],['thap-thi-luyen','Tháp Thí Luyện'],
  ['cua-hang','Kỳ Trân Các'],['diem-danh','Điểm danh'],['nhiem-vu','Nhiệm vụ'],['do-giam','Đồ Giám'],['tai-sinh','Tái Sinh']
];
FN.forEach(function(f){var o={id:f[0],ten:f[1],onTap:soon(f[1])};if(f[0]==='cua-hang')o.onTap=function(){if(window.TTGSHOP)TTGSHOP.open();else soon(f[1])();};/* Kỳ Trân Các: mở bảng cửa hàng (85-cua-hang.js) */if(f[0]==='pho-ban'){o.beside='r';o.w=62;o.h=62;o.onTap=function(){if(window.TTGBICANH)TTGBICANH.open();else soon(f[1])();};/* Bí Cảnh: mở bảng vào cửa (125-bi-canh.js) */}else if(f[0]==='dau-truong'){o.beside='l';o.w=74;o.h=74;}/* Vạn Thú Tranh Phong (trái) và Bí Cảnh (phải) kẹp hai bên nút Thám hiểm, to hơn nút thường */if(f[0]==='do-giam')o.onTap=function(){if(window.TTGDOGIAM)TTGDOGIAM.open();else soon(f[1])();};/* Đồ Giám: mở sách (108-do-giam.js) */if(f[0]==='tai-sinh')o.onTap=function(){if(window.TTGTAISINH)TTGTAISINH.open();else soon(f[1])();};/* Tái Sinh: mở khung (112-tai-sinh.js) */if(f[0]==='thap-thi-luyen')o.onTap=function(){if(window.TTGTHAP)TTGTHAP.open();else soon(f[1])();};/* [Tháp] Tháp Thí Luyện: mở màn Tháp (118-thap-thi-luyen.js) */if(f[0]==='nhiem-vu')o.onTap=function(){if(window.TTGNHIEMVU)TTGNHIEMVU.open();else soon(f[1])();};/* Nhiệm vụ: mở bảng (109-nhiem-vu.js) */if(f[0]==='diem-danh')o.onTap=function(){if(window.TTGDIEMDANH)TTGDIEMDANH.open();else soon(f[1])();};/* Điểm danh: mở khung 7 ngày (124-diem-danh.js) */TTGNV.add(o);});
})();

/* 86-hop-ruong.js (25/11/2026): Hộp Ngự Thú Ngẫu Nhiên + Rương Ngự Thú Tự Chọn. Nạp động cạnh file này nên không cần sửa index.html. */
(function(){try{var cs=document.currentScript,s=document.createElement('script');s.src=(cs&&cs.src?cs.src.replace(/[^\/?#]*([?#].*)?$/,''):'game-moi/')+'86-hop-ruong.js?v=2';s.async=false;document.head.appendChild(s);}catch(e){}})();

/* 87-npc.js (25/11/2026): NPC 6 loại mỗi vùng (dữ liệu + ảnh + khung thoại, Bước 3). Nạp động cạnh file này nên không cần sửa index.html. */
(function(){try{var cs=document.currentScript,s=document.createElement('script');s.src=(cs&&cs.src?cs.src.replace(/[^\/?#]*([?#].*)?$/,''):'game-moi/')+'87-npc.js?v=4';s.async=false;document.head.appendChild(s);}catch(e){}})();

/* 88-npc-boss.js (25/11/2026): bộ máy NPC loại Boss (Khiêu chiến, địch NPC trong trận, phần thưởng). Nạp SAU 87-npc.js (async=false giữ đúng thứ tự). */
(function(){try{var cs=document.currentScript,s=document.createElement('script');s.src=(cs&&cs.src?cs.src.replace(/[^\/?#]*([?#].*)?$/,''):'game-moi/')+'88-npc-boss.js?v=3';s.async=false;document.head.appendChild(s);}catch(e){}})();

/* 90-nhan-vat-bang.js (26/11/2026): bảng Nhân Vật + icon Nhân Vật ở thanh nút (ngoài cùng bên phải). Nạp SAU 88 (async=false giữ thứ tự). */
(function(){try{var cs=document.currentScript,s=document.createElement('script');s.src=(cs&&cs.src?cs.src.replace(/[^\/?#]*([?#].*)?$/,''):'game-moi/')+'90-nhan-vat-bang.js?v=5';s.async=false;document.head.appendChild(s);}catch(e){}})();

/* 118-thap-thi-luyen.js (29/11/2026): Tháp Thí Luyện (Bước 1: hạ tầng + luật leo). Nạp SAU 90 (async=false giữ đúng thứ tự). */
(function(){try{var cs=document.currentScript,s=document.createElement('script');s.src=(cs&&cs.src?cs.src.replace(/[^\/?#]*([?#].*)?$/,''):'game-moi/')+'118-thap-thi-luyen.js?v=54';s.async=false;document.head.appendChild(s);}catch(e){}})();

/* 119-chat-vui.js (01/12/2026): emoji hài cho chat chung + chat bóng bóng trong phòng Lập đội Tháp. Nạp SAU 118 (async=false giữ đúng thứ tự). */
(function(){try{var cs=document.currentScript,s=document.createElement('script');s.src=(cs&&cs.src?cs.src.replace(/[^\/?#]*([?#].*)?$/,''):'game-moi/')+'119-chat-vui.js?v=1';s.async=false;document.head.appendChild(s);}catch(e){}})();

/* 120-chat-tham-hiem.js (01/12/2026): chat bóng bóng trên đầu nhân vật khi đang Thám hiểm. Nạp SAU 119 (async=false giữ đúng thứ tự). */
(function(){try{var cs=document.currentScript,s=document.createElement('script');s.src=(cs&&cs.src?cs.src.replace(/[^\/?#]*([?#].*)?$/,''):'game-moi/')+'120-chat-tham-hiem.js?v=1';s.async=false;document.head.appendChild(s);}catch(e){}})();

/* 121-chat-doi-vung.js (01/12/2026): chat kiểu sảnh (icon + khung) cho Đội và Vùng, đếm người trong đội/vùng, người chơi thấy nhau khi thám hiểm. Nạp SAU 120 (async=false giữ đúng thứ tự). */
(function(){try{var cs=document.currentScript,s=document.createElement('script');s.src=(cs&&cs.src?cs.src.replace(/[^\/?#]*([?#].*)?$/,''):'game-moi/')+'121-chat-doi-vung.js?v=7';s.async=false;document.head.appendChild(s);}catch(e){}})();


/* 91-cai-dat.js (02/12/2026): icon + bảng Cài đặt (nhạc nền, âm thanh, ngôn ngữ, đồ họa). Nạp SAU 121 (async=false giữ đúng thứ tự). */
(function(){try{var cs=document.currentScript,s=document.createElement('script');s.src=(cs&&cs.src?cs.src.replace(/[^\/?#]*([?#].*)?$/,''):'game-moi/')+'91-cai-dat.js?v=3';s.async=false;document.head.appendChild(s);}catch(e){}})();

/* 122-am-thanh.js + 123-am-thanh-gan.js (02/12/2026): ÂM THANH SFX (lõi + thư viện tiếng tạo bằng code, rồi gắn vào game). Nạp SAU 91 (async=false giữ đúng thứ tự). */
(function(){try{var cs=document.currentScript,s=document.createElement('script');s.src=(cs&&cs.src?cs.src.replace(/[^\/?#]*([?#].*)?$/,''):'game-moi/')+'122-am-thanh.js?v=3';s.async=false;document.head.appendChild(s);}catch(e){}})();
(function(){try{var cs=document.currentScript,s=document.createElement('script');s.src=(cs&&cs.src?cs.src.replace(/[^\/?#]*([?#].*)?$/,''):'game-moi/')+'123-am-thanh-gan.js?v=2';s.async=false;document.head.appendChild(s);}catch(e){}})();

/* 124-diem-danh.js (02/12/2026): ĐIỂM DANH 7 NGÀY (khung + nhận thưởng + tự hiện khi vào sảnh). Nạp SAU 123 (async=false giữ đúng thứ tự). */
(function(){try{var cs=document.currentScript,s=document.createElement('script');s.src=(cs&&cs.src?cs.src.replace(/[^\/?#]*([?#].*)?$/,''):'game-moi/')+'124-diem-danh.js?v=3';s.async=false;document.head.appendChild(s);}catch(e){}})();

/* 125-bi-canh.js (02/12/2026): BÍ CẢNH (phó bản tổ đội) - bước 1: khung dữ liệu + vé + bảng vào cửa. Nạp SAU 124 (async=false giữ đúng thứ tự). */
(function(){try{var cs=document.currentScript,s=document.createElement('script');s.src=(cs&&cs.src?cs.src.replace(/[^\/?#]*([?#].*)?$/,''):'game-moi/')+'125-bi-canh.js?v=15';s.async=false;document.head.appendChild(s);}catch(e){}})();
/* 126-bi-canh-doi.js (02/12/2026): BÍ CẢNH - bước 5: lập đội online 1-5 người + phòng chờ + bắt đầu cùng nhau. Nạp SAU 125. */
(function(){try{var cs=document.currentScript,s=document.createElement('script');s.src=(cs&&cs.src?cs.src.replace(/[^\/?#]*([?#].*)?$/,''):'game-moi/')+'126-bi-canh-doi.js?v=5';s.async=false;document.head.appendChild(s);}catch(e){}})();
/* 127-bi-canh-mang.js (02/12/2026): BÍ CẢNH - bước 6: đồng bộ quái/rương/cổng/mộ/người cả đội qua Firebase. Nạp SAU 126. */
(function(){try{var cs=document.currentScript,s=document.createElement('script');s.src=(cs&&cs.src?cs.src.replace(/[^\/?#]*([?#].*)?$/,''):'game-moi/')+'127-bi-canh-mang.js?v=5';s.async=false;document.head.appendChild(s);}catch(e){}})();

/* 128-to-doi.js (02/12/2026): TỔ ĐỘI lâu dài (icon Đội cạnh icon chat, bảng đội, 5 thanh tên trên map, tự mời cả đội khi Lập đội ở Bí Cảnh / Tháp). Nạp SAU 127 (async=false giữ đúng thứ tự). */
(function(){try{var cs=document.currentScript,s=document.createElement('script');s.src=(cs&&cs.src?cs.src.replace(/[^\/?#]*([?#].*)?$/,''):'game-moi/')+'128-to-doi.js?v=5';s.async=false;document.head.appendChild(s);}catch(e){}})();

/* 129-ban-be.js (03/12/2026): BẠN BÈ (icon cạnh icon Đội, bảng 3 tab: Danh sách / Kết bạn / Lời mời; mời bạn vào Tổ đội). Nạp SAU 128. */
(function(){try{var cs=document.currentScript,s=document.createElement('script');s.src=(cs&&cs.src?cs.src.replace(/[^\/?#]*([?#].*)?$/,''):'game-moi/')+'129-ban-be.js?v=3';s.async=false;document.head.appendChild(s);}catch(e){}})();
