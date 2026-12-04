/* 118-thap-thi-luyen.js (29/11/2026) - THÁP THÍ LUYỆN, BƯỚC 1 (hạ tầng + luật leo) + BƯỚC 2 (thưởng + bảng cộng dồn) + BƯỚC 3 (tầng 19 Đặc Biệt), giao diện tạm bằng DOM.
   VÉ RƠI (Bước 4): thắng trận Thám hiểm rơi Vé Tháp theo CFG.veRoi (mọi con 2%, boss Thần ngoài bản đồ 15%); index.html xong(kq) gọi TTGTHAP.roiVe(enemy). Trận trong Tháp và NPC Boss không rơi vé.
   TẦNG 19 ĐẶC BIỆT: không cần mở khóa, tự chọn 1 trong 3 boss Thần (THU_MOI.than.thu), 1 trận 1 vs 1, tốn 1 vé dù thắng hay thua. Địch dựng bằng createEncounter({than,thap}) (lv 270, V3, máu đầy riêng). Thưởng: EXP + Tinh Thạch + Mảnh của chính con đó (CFG.roiManh.than) + TTGTH.roiThan (Lõi/Châu/Thần Ấn của con đó). KHÔNG rơi trứng, KHÔNG khóa 60 giây, thua không trừ gì.
   THƯỞNG (Bước 2): mỗi trận THẮNG tung thưởng NGAY và cộng thẳng vào Balo/Tinh Thạch/EXP (nên thua giữa chừng hay tắt app vẫn giữ đúng phần đã thắng); bảng cộng dồn chỉ HIỂN THỊ tổng đang có, cuối tầng hiện bảng tổng kết. KHÔNG thưởng Thú Thần Thạch, KHÔNG cộng Danh Vọng / nhiệm vụ tuần.
   Luật (đã chốt): 18 tầng = 18 vùng (tầng k = vùng z = k-1). Mỗi tầng 10 trận: 9 thú (yếu -> mạnh) + boss vùng ở trận 10.
   Địch theo VÙNG CỦA TẦNG (ép qua TTGTHAMHIEM.createEncounter opts.thap = {z,id,boss}). 1 vé = 1 lần leo, thắng hay thua đều mất vé.
   Thắng đủ 10 trận: mở tầng kế. Thua / Hòa / tắt app = dừng leo, mất vé. Nút Chạy và bắt thú bị tắt trong tháp (index.html).
   Lưu: localStorage khóa ttg_moi_thap_save (vé + tầng đã mở). Game hiện chưa có tài khoản nên thoát vào lại là mất (tạm), cấu trúc lưu để sẵn nối kho sau.
   ĐỘI 5 NGƯỜI (30/11): [Bước 2 làm lại] bảng Lập đội = khung to, 5 ô lớn, mỗi ô nhân vật + thú đứng trên bệ, phía trên chừa chỗ danh hiệu / biệt danh / icon shiny-prismatic, trưởng nhóm có icon nhà vàng (xem hoSo/theSlot/lapDoi, CSS .dc-*). Bước 1 = KHUNG (CFG.doi + biến D: 5 slot, slot 1 = người chơi, slot 2-5 = bot). Bước 2 = ở popup xác nhận boss Thần (tầng 19) nút "Thách đấu" ĐỔI THÀNH "Lập đội": bấm mở bảng 5 slot, nút "Vào trận" tạm vẫn đánh 1 vs 1 (nối đội vào trận ở Bước 3). 2 nút test ('Tháp: +5 vé', 'Tháp: Đội 5 người') KHÔNG còn nằm ngoài thanh nút, đã vào menu ẩn (chạm chữ "Danh Vọng", 80-danh-vong.js) nhờ dev:true. Đội chỉ lưu trong bộ nhớ, KHÔNG lưu localStorage. API: TTGTHAP.doi = { bat, tat, dangBat, slot, test }.
   BỐ CỤC (29/11): 5 người hạ xuống sát đáy (CFG.doiTran.pl.dy), boss to hơn (boss.sc) và đứng thấp hơn để lộ đầu dưới khung máu, chữ VS nằm ngay trên hàng khung của 5 người; khung UI đồng đội luôn là khung mặc định (dBotHud).
   BIỆT DANH TRONG TRẬN ĐỘI (29/11): vẽ bằng TTGDHDAU.ten (78-danh-hieu-tren-dau.js), cùng kiểu với trận thường và sảnh, nổi sát trên đỉnh đầu từng nhân vật (không còn bảng vàng riêng); trong trận không hiện danh hiệu.
   API: window.TTGTHAP = { open, close, ketTran, dangLeo, ve, addVe, tang, CFG }.
   Cổng [Tháp] ở index.html hàm xong(kq): trận có enemy.thap thì gọi TTGTHAP.ketTran(thang, hoa, enemy, eb) và bỏ qua thưởng/phạt thường. */
(function(root){
'use strict';
var CFG={
  key:'ttg_moi_thap_save',     /* tiền tố khóa localStorage: ttg_moi_thap_ */
  soTang:18,                    /* số tầng thường (tầng 19 Đặc Biệt làm ở Bước 3) */
  soTran:10,                    /* số trận mỗi tầng: 9 thú + 1 boss */
  soThu:9,                      /* số thú thường trước boss */
  thuTuHiem:['thuong','hiem','suthi','huyenthoai'],   /* thứ tự yếu -> mạnh */
  roiManh:{thuong:20,hiem:10,suthi:5,huyenthoai:2,boss:1.5,than:1.5},   /* than = boss Thần tầng 19: chốt 29/11 = 1,5% (như boss tầng) */   /* % rơi Mảnh CỦA CHÍNH LOÀI vừa hạ, mỗi trận thắng (đã gật 29/11) */
  roiKhac:{thuong:{da_ngu_sac:3,ve_bao_ho:3},boss:{da_ngu_sac:15,ve_bao_ho:15}},   /* % rơi Đá Ngũ Sắc / Vé Bảo Hộ (mỗi món 1 cái, nhân may mắn như rơi đồ khác). TẠM, chưa có nguồn nào khác nên để nhỏ, chỉnh sau */
  slotHiem:{thuong:1,hiem:3,suthi:4,huyenthoai:5},   /* thứ tự trong vùng (thuTuTrongVung) để TTGLT.roiDo chọn đúng nguyên liệu rèn theo độ hiếm */
  icTT:'game-moi/icon-tien/tt.webp',
  veRoi:{thuong:2,than:15},     /* % rơi 1 Vé Tháp khi THẮNG trận Thám hiểm: mọi con 2% (kể cả boss thường); boss Thần ngoài bản đồ 15%. Chỉnh ở đây */
  zThan:17,                     /* z của nhóm boss Thần (THU_MOI.than.z) */
  veTest:5,                     /* nút test ẩn: +5 vé */
  veDau:0,                      /* vé ban đầu */
  veNgay:5,                     /* vé MIỄN PHÍ mỗi ngày: làm mới về đúng số này lúc 0h (giờ máy), dùng trước vé rơi; không cộng dồn qua ngày */
  nghiGiua:900,                 /* ms nghỉ giữa 2 trận (toast "Trận n/10" hiện trong lúc này) */
  dai:{thuong:[1,4],hiem:[4,8],suthi:[8,12],huyenthoai:[12,16],boss:[17,17]},   /* dải cấp theo độ hiếm, CHỈ để hiện "cấp quái" ở bảng xác nhận (cấp thật do createEncounter tung, cùng công thức) */
  capMoiVung:15,                /* cấp = z * 15 + dải (giống createEncounter) */
  /* ĐỘI (Bước 1, mới): chỉ là khung dữ liệu, chưa ảnh hưởng trận đấu. Mặc định TẮT. */
  doi:{soSlot:5,                /* tổng số slot trong đội (người chơi + bot) */
       slotNguoi:0,             /* vị trí slot của người chơi (0 = slot 1) */
       tenBot:['Bot 1','Bot 2','Bot 3','Bot 4']},   /* tên 4 slot bot, tạm; sau này thay bằng thú thật */
  /* ẢNH GIAO DIỆN (Bước 5). Thiếu ảnh nào thì ảnh đó dùng hình dự phòng CSS. Đổi ảnh thì tăng verAnh. */
  verAnh:'?v=1',
  img:{nen:'game-moi/thap/thap-nen.png',bang:'game-moi/thap/thap-ban-thuong.png',tang19:'game-moi/thap/thap-tang-19.png',nutLeo:'game-moi/thap/thap-nut-leo.png',ve:'game-moi/thap/thap-ve.png'},
  imgThan:'thu-game/than/{slug}-b3-192.png',   /* ảnh boss Thần (bậc 3) trong 3 ô vuông tầng 19 */
  hud:{rong:0.42,max:400,tuTat:2000},   /* bảng thưởng sau mỗi trận thắng: hiện GIỮA màn hình, bề ngang = rong x bề ngang màn hình (tối đa max px); chạm là tắt, không chạm thì tự tắt sau tuTat ms */
  /* CHỈ SỐ boss Thần trong Tháp (người dùng chốt 29/11): Lv 270, Rank SR, V3, tính như một thú thường (KHÔNG nhân hệ số boss, KHÔNG dùng máu 2 triệu của boss ngoài bản đồ) */
  than:{lv:270,tien:3,bac:'SR',hs:{hp:20,tc:1,pt:1,td:1},hpCo:1000000},   /* hs = hệ số nhân thêm lên chỉ số Lv270/SR/V3 (30/11: thú V3 SR tái sinh 5 + shiny/prismatic đánh 1 phát chết nên nhân máu x20 để đánh được vài chục lượt). Boss yếu/mạnh thì chỉnh số này */
  roiSach:2,                    /* % rơi Sách kỹ năng của chính boss (mọi boss trong Tháp: boss tầng 1-18 và 3 boss Thần tầng 19), nhân may mắn x(1+mm/100) tối đa x3 như các rơi khác. Chốt 29/11: 2% */
  thanZ:{th1:17,th2:18,th3:19},   /* boss Thần -> khóa bộ item (giống THAN_Z trong 75-tien-hoa-thu.js), chỉ để liệt kê tỉ lệ ở bảng xác nhận */
  capThan:270,                  /* cấp boss Thần, chỉ để hiện ở bảng xác nhận */
  /* TỌA ĐỘ: pixel ẢNH GỐC, ô = [x0,y0,x1,y1]. W,H = cỡ ảnh gốc; box = vùng nhìn thấy (bỏ viền trong suốt). Màn hình đặt tỉ lệ theo --u như 85-cua-hang.js (khung co giãn giữ tỉ lệ ảnh nền). */
  ui:{
    nen:{W:1672,H:941,                                 /* thap-nen.png (nền đã vẽ sẵn bảng tiêu đề, ô vé, 2 khung lớn) */
      dong:[22,18,86,82],                              /* nút ✕ (nền không vẽ sẵn nên làm bằng CSS) */
      tieuDe:[655,52,1020,122],                        /* ô tối của bảng tiêu đề rồng phượng */
      ve:[1382,36,1568,86],                            /* ô tối góc phải trên: icon vé + số vé */
      trai:[88,366,1051,796],                          /* khung lớn trái: lưới 18 tầng + banner tầng 19 */
      phai:[1099,365,1575,796],                        /* khung nhỏ phải: chi tiết tầng + nút leo */
      chiTiet:[1099,372,1575,650]},                    /* phần chữ chi tiết (phía trên nút leo) */
    luoi:{box:[104,378,1035,552],cot:9,gap:8},         /* 18 ô tầng = 9 cột x 2 hàng */
    t19:{W:2172,H:724,box:[40,51,2125,610],            /* thap-tang-19.png */
      ten:[560,255,1240,486],                          /* vùng tối bên trái để ghi chữ */
      o:[[1259,285,1448,463],[1510,285,1698,463],[1760,285,1948,463]],   /* 3 ô vuông boss Thần */
      dat:{x:169,y:566,w:800}},                        /* chỗ đặt trên nền: góc trái-trên và bề ngang (chiều cao suy ra) */
    nut:{W:2172,H:724,box:[33,1,2139,652],dat:{w:400,y:658}},   /* thap-nut-leo.png, đặt giữa khung phải, sát đáy */
    ve:{W:1024,H:1536,box:[176,3,1016,1506]},          /* thap-ve.png (hiện tại dùng nguyên ảnh trong ô vé) */
    bang:{W:1448,H:1086,box:[62,139,1385,879],         /* thap-ban-thuong.png: popup xác nhận + tổng kết */
      tieuDe:[520,222,935,292],                        /* cuộn tiêu đề */
      noiDung:[150,360,1300,690],                      /* vùng chữ + phần thưởng */
      nutHang:[150,700,1300,785]}                      /* hàng nút */
  }
};
var S={ve:CFG.veDau,mo:1,free:0,ngay:''},R=null,root_,E={},isOpen=false;

/* ---------- ĐỘI 5 NGƯỜI (Bước 1: chỉ khung dữ liệu, chưa nối vào trận) ---------- */
var D={bat:false,slot:[]};   /* bat = chế độ đội đang bật; slot = mảng CFG.doi.soSlot phần tử {loai:'nguoi'|'bot', ten} */
function dungDoi(){   /* dựng lại 5 slot: slot người chơi + các slot bot còn lại */
  var n=CFG.doi.soSlot,sn=CFG.doi.slotNguoi,b=0,i;D.slot=[];
  for(i=0;i<n;i++){
    if(i===sn)D.slot.push({loai:'nguoi',ten:'Bạn',truong:true});   /* truong = trưởng nhóm (người tạo đội): hiện icon nhà vàng */
    else D.slot.push({loai:'trong'});}
  return D.slot;}
dungDoi();
function doiBat(){D.bat=true;dungDoi();toast('Đội 5 người: BẬT ('+D.slot.length+' slot)',1600);return D.bat;}
function doiTat(){D.bat=false;toast('Đội 5 người: TẮT',1600);return D.bat;}
function doiTest(){return D.bat?doiTat():doiBat();}   /* nút test: bấm bật, bấm nữa tắt */

/* ---------- lưu / nạp ---------- */
function luu(){try{localStorage.setItem(CFG.key,JSON.stringify({ve:S.ve,mo:S.mo,free:S.free,ngay:S.ngay}));}catch(e){}}
function homNay(){var d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate();}
function lamMoi(){var h=homNay();if(S.ngay!==h){S.ngay=h;S.free=CFG.veNgay;luu();}}   /* sang ngày mới (0h): vé miễn phí về lại CFG.veNgay */
function veTong(){lamMoi();return S.free+S.ve;}
function truVe(){lamMoi();if(S.free>0)S.free--;else S.ve=Math.max(0,S.ve-1);luu();}   /* tốn vé miễn phí trước, hết mới tới vé rơi. (30/11: sửa lỗi cũ else truVe() tự gọi lại chính nó, lặp vô hạn khi hết vé free) */
function nap(){try{var o=JSON.parse(localStorage.getItem(CFG.key)||'null');if(o){S.ve=Math.max(0,o.ve|0);S.mo=Math.max(1,o.mo|0);S.free=Math.max(0,o.free|0);S.ngay=o.ngay||'';}}catch(e){}}
nap();

/* ---------- dữ liệu tầng ---------- */
function toast(t,ms){if(root.TTGTBAO&&TTGTBAO.toast)TTGTBAO.toast(t,ms||2200);else console.log('[Tháp]',t);}
function vung(z){var Z=(root.THU_MOI&&THU_MOI.zones)||[],i;for(i=0;i<Z.length;i++)if(Z[i].z===z)return Z[i];return null;}
function hiemKey(sp,idx){   /* độ hiếm loài: TTGCS.hiemInfo(id).key; thiếu thì chia theo thứ tự trong vùng */
  var h=root.TTGCS&&TTGCS.hiemInfo&&TTGCS.hiemInfo(sp.id);if(h&&h.key&&CFG.thuTuHiem.indexOf(h.key)>=0)return h.key;
  return idx<=2?'thuong':idx<=5?'hiem':idx<=7?'suthi':'huyenthoai';}
/* Danh sách 10 địch của tầng k (1..18): 9 thú xếp yếu -> mạnh rồi boss. Trả null nếu vùng chưa đủ dữ liệu (khóa "Sắp ra mắt"). */
function danhSach(k){
  var zn=vung(k-1);if(!zn||!zn.thu)return null;
  var boss=zn.thu.filter(function(x){return x.boss;})[0],thu=zn.thu.filter(function(x){return !x.boss&&x.nen!=='khoi-dau';});   /* loại 3 thú khởi đầu (nen:'khoi-dau', không thuộc bộ loài của vùng) */
  if(!boss||thu.length<CFG.soThu)return null;
  var arr=thu.map(function(x,i){return {sp:x,h:hiemKey(x,i),i:i};});
  arr.sort(function(a,b){var d=CFG.thuTuHiem.indexOf(a.h)-CFG.thuTuHiem.indexOf(b.h);return d||a.i-b.i;});   /* ổn định: cùng độ hiếm giữ thứ tự gốc */
  var out=arr.slice(0,CFG.soThu).map(function(a){return {id:a.sp.id,ten:a.sp.ten,boss:false,h:a.h};});
  out.push({id:boss.id,ten:boss.ten,boss:true,h:'boss'});
  return out;}
function tang(k){   /* trạng thái tầng k: 'sapra' | 'khoa' | 'mo' | 'qua' (đã qua = tầng kế đã mở) */
  if(k<1||k>CFG.soTang)return null;
  if(!danhSach(k))return 'sapra';
  if(k>S.mo)return 'khoa';
  return (k<S.mo&&danhSach(k+1))?'qua':'mo';}
function capTang(k){var b=(k-1)*CFG.capMoiVung;return [b+CFG.dai.thuong[0],b+CFG.dai.boss[1]];}

/* ---------- vé ---------- */
function addVe(n){S.ve=Math.max(0,S.ve+(Math.floor(+n)||0));luu();capNhat();return veTong();}
/* Gọi từ index.html xong(kq) khi THẮNG trận Thám hiểm (mọi địch, boss Thần có tỉ lệ riêng). Trả true nếu rơi vé. Trận Tháp và NPC Boss không rơi. */
function roiVe(enemy){
  if(!enemy||enemy.thap||enemy.source==='npc')return false;
  if(Math.random()*100>=(enemy.than?CFG.veRoi.than:CFG.veRoi.thuong))return false;
  addVe(1);
  try{if(root.TTGDROP&&TTGDROP.show)TTGDROP.show({tieude:'Nhận được',ten:'Vé Tháp',so:1,muc:'A',nguon:'Rơi từ '+(enemy.ten||'trận Thám hiểm')+' · có '+veTong()+' vé',icon:CFG.img.ve,fb:'🎟️',ms:3200});else toast('Nhận 1 Vé Tháp (có '+veTong()+')',2200);}catch(e){}
  return true;}

/* ---------- thưởng (Bước 2) ---------- */
function cong(tong,id,q){if(!id||!(q>0))return;tong.it[id]=(tong.it[id]||0)+q;}
/* Tung + phát thưởng 1 trận thắng. d = ô địch trong tầng ({id,boss,h}), enemy = địch thật, eb = BATTLE vừa xong. Trả về void, cộng dồn vào R.tong. */
function thuong(d,enemy,eb,TG){   /* TG (tuỳ chọn) = bảng cộng dồn riêng của KHÁCH: không đụng R, không hiện bảng thưởng của chủ */
  var T=TG||R.tong,mm=(eb&&eb.playerStats&&eb.playerStats.mm)||0,bonus=Math.min(3,1+Math.max(0,mm)/100),lo=enemy.boss?'boss':'thu',z=enemy.vung,B=root.TTGBALO,i,it;
  try{if(root.TTGTHU&&TTGTHU.addExp&&root.TTGCS){var xp=TTGTHU.addExp(Math.round(TTGCS.expThuong({capQuai:enemy.lv,capThu:eb&&eb.player?eb.player.lv:1,loai:lo,vung:z,bac:enemy.bac})));if(xp){T.exp+=xp.gain||0;T.lv=xp.lv1;}}}catch(e){}
  try{if(root.TTGTIEN){var tt=TTGTIEN.tinhThach({loai:lo,vung:z,bac:enemy.bac});if(tt>0){TTGTIEN.add('tt',tt);T.tt+=tt;}}}catch(e){}
  /* nguyên liệu rèn + đá cường hóa: dùng nguyên TTGLT.roiDo (73). Hàm đó chỉ nhận địch nguồn 'main' nên đưa địch "giả main" cùng vùng/độ hiếm/bậc để ra ĐÚNG tỉ lệ như thám hiểm */
  if(d.than){thuongThan(d,enemy,eb,mm,TG);if(!TG)hienBang();return;}   /* boss Thần: EXP/Tinh Thạch ở trên, phần còn lại riêng */
  try{if(root.TTGLT&&TTGLT.roiDo){var fake={source:'main',boss:!!enemy.boss,vung:z,lv:enemy.lv,bac:enemy.bac,record:{thuTuTrongVung:CFG.slotHiem[d.h]||1}};(TTGLT.roiDo(fake,mm)||[]).forEach(function(x){cong(T,x.id,x.q);});}}catch(e){}
  /* Lõi/Châu/Thần Ấn vùng: TTGTH.roiDo (75) với địch thật (nguồn demo) */
  try{if(root.TTGTH&&TTGTH.roiDo){(TTGTH.roiDo(enemy,mm)||[]).forEach(function(x){cong(T,x.id,x.q);});}}catch(e){}
  /* Đá Ngũ Sắc / Vé Bảo Hộ */
  try{it=CFG.roiKhac[enemy.boss?'boss':'thuong'];for(i in it)if(B&&Math.random()*100<Math.min(100,it[i]*bonus)){B.add(i,1);cong(T,i,1);}}catch(e){}
  /* Mảnh của chính loài bị hạ (chỉ khi loài đã có item Mảnh) */
  try{var im=root.TTGTH&&TTGTH.idManh?TTGTH.idManh(enemy.id):null,pc=enemy.boss?CFG.roiManh.boss:CFG.roiManh[d.h];if(im&&B&&B.CAT&&B.CAT[im]&&Math.random()*100<pc){B.add(im,1);cong(T,im,1);}}catch(e){}
  if(enemy.boss)roiSach(enemy,mm,T);   /* boss tầng: rơi sách kỹ năng của nó */
  if(!TG)hienBang();}

/* Sách kỹ năng của chính boss vừa hạ (enemy.kn[0]): CFG.roiSach % x may mắn. Boss nào chưa có sách thì bỏ qua. */
function roiSach(enemy,mm,T){var B=root.TTGBALO;
  try{var kn=enemy.kn&&enemy.kn[0];if(!kn||!B||!B.CAT||!B.CAT[kn])return;
    if(Math.random()*100<CFG.roiSach*Math.min(3,1+Math.max(0,+mm||0)/100)){B.add(kn,1);cong(T,kn,1);if(root.TTGDROP&&TTGDROP.sach)TTGDROP.sach(kn,'Rơi từ boss '+(enemy.ten||''));}}catch(e){}}
function thuongThan(d,enemy,eb,mm,TG){   /* tầng 19: Mảnh của chính con Thần + Lõi/Châu/Thần Ấn của con đó. KHÔNG trứng. */
  var T=TG||R.tong,B=root.TTGBALO;
  try{if(root.TTGTH&&TTGTH.roiThan)(TTGTH.roiThan(enemy.id,mm)||[]).forEach(function(x){cong(T,x.id,x.q);});}catch(e){}
  try{var im=root.TTGTH&&TTGTH.idManh?TTGTH.idManh(enemy.id):null;if(im&&B&&B.CAT&&B.CAT[im]&&Math.random()*100<CFG.roiManh.than){B.add(im,1);cong(T,im,1);}}catch(e){}
  roiSach(enemy,mm,T);}   /* sách kỹ năng của chính con Thần: CFG.roiSach */


/* ---------- vòng leo ---------- */
function dangLeo(){return !!R;}
function vaoTran(){   /* dựng địch trận R.i rồi vào trận. Trả true nếu đã vào được. */
  var d=R.ds[R.i],H=root.TTGTHAMHIEM;if(!H||!H.prep||!H.battle)return false;
  var pre=H.prep(null,d.than?{than:d.id,thap:{z:CFG.zThan,id:d.id,boss:true}}:{thap:{z:R.k-1,id:d.id,boss:d.boss}});if(!pre)return false;
  if(!pre.enemy||!pre.enemy.thap){toast('Tháp: không dựng được địch tầng này');return false;}
  if(d.than&&root.TTGCS){var tc=CFG.than,e=pre.enemy;e.lv=tc.lv;e.tien=tc.tien;e.variant='V'+tc.tien;e.bac=tc.bac;e.hienBac=true;if((!e.kn||!e.kn[0])&&TTGCS.sachBoss){var sk=TTGCS.sachBoss(e.id);if(sk)e.kn=[sk];}   /* đảm bảo mỗi boss Thần mang ĐÚNG kỹ năng của nó (Tinh Hà Vẫn Lạc / Thời Gian Tỉnh Lặng / Thái Cực Đồ), giống ngoài bản đồ */
    e.stats=TTGCS.tinh({id:e.id,lv:tc.lv,tien:tc.tien,bac:tc.bac,boss:false,vung:e.vung},{mod:TTGCS.sachMod?TTGCS.sachMod(e):[]});['hp','tc','pt','td'].forEach(function(k){e.stats[k]=Math.max(1,Math.round(e.stats[k]*((tc.hs&&tc.hs[k])||1)));});if(tc.hpCo)e.stats.hp=tc.hpCo;}   /* tầng 19: chỉ số boss Thần = Lv270 / SR / V3 như thú thường */
  return H.battle(pre)===true;}
function bat(k){
  if(R)return;
  var ds=danhSach(k),tt=tang(k);if(!ds||tt==='sapra'||tt==='khoa'){toast('Tầng này chưa mở');return;}
  if(veTong()<1){toast('Hết Vé Tháp');return;}
  if(root.TTGTX&&TTGTX.active&&TTGTX.active()){toast('Dừng Thám hiểm trước khi leo Tháp');return;}
  R={k:k,ds:ds,i:0,thang:0,tong:{exp:0,tt:0,lv:0,it:{}}};
  if(!vaoTran()){R=null;toast('Chưa vào được trận (cho thú ra trận ở sảnh trước)');return;}   /* chưa trừ vé nếu chưa vào được trận */
  truVe();dong();toast('Tầng '+k+' · Trận 1/'+CFG.soTran,1500);}
function thanList(){var t=root.THU_MOI&&THU_MOI.than;return t&&t.thu?t.thu:[];}
var KV=null;   /* đang chờ khách trả lời kiểm tra vé trước khi bắt đầu: {need:{tid:undefined|true|false}, tm, cb, lb} */
function tenKhach(t){var i,s;for(i=0;i<D.slot.length;i++){s=D.slot[i];if(s&&s.tid===t)return s.ten||'Người chơi';}return 'Người chơi';}
function kiemVeDoi(ts,ok,lb){   /* hỏi từng khách còn vé không; đủ vé mới gọi ok(); thiếu/không trả lời thì báo tên người đó và KHÔNG bắt đầu */
  if(KV){toast('Đang kiểm tra vé của đội...',1500);return;}
  var k={need:{},tm:0,lb:lb};KV=k;ts.forEach(function(t){k.need[t]=undefined;});
  function xong(){if(KV!==k)return;KV=null;clearTimeout(k.tm);}
  function loi(msg){xong();toast(msg,4500);try{if(LOBBY||lb)lapDoi(LOBBY||lb,true);}catch(e){}}   /* popup Lập đội đã đóng khi bấm Vào trận: mở lại */
  k.kiem=function(){if(KV!==k)return;var t,bad=null,wait=false;
    for(t in k.need){if(k.need[t]===false){bad=t;break;}if(k.need[t]===undefined)wait=true;}
    if(bad){loi('Người chơi '+tenKhach(bad)+' đã hết vé nên không thể bắt đầu trận đấu.');return;}
    if(!wait){xong();ok();}};
  k.tm=setTimeout(function(){if(KV!==k)return;var t,bad=null;for(t in k.need)if(k.need[t]===undefined){bad=t;break;}
    loi('Người chơi '+tenKhach(bad)+' không phản hồi nên không thể bắt đầu trận đấu.');},3000);
  toast('Đang kiểm tra vé của đội...',1200);
  ts.forEach(function(t){gui({k:'vq',to:t});});}
function theoDoiKhach(r){   /* chủ: mỗi 30s đọc presence từng khách; mất/quá cũ 3 lần liên tiếp = AFK (thú vẫn đánh như bot, không có thưởng, bị đá khỏi đội khi hết trận) */
  if(!r||!FBR||!r.doi)return;var ts=thanhVien();if(!ts.length)return;r.afk={};r.pv={};
  r.ivAfk=setInterval(function(){if(R!==r){clearInterval(r.ivAfk);r.ivAfk=0;return;}
    ts.forEach(function(t){if(r.afk[t])return;
      FBR.ref('thapPres/'+t).once('value').then(function(sn){if(R!==r||r.afk[t])return;var v=sn.val(),on=!!(v&&(gioMayChu()-(+v.t||0))<75000);
        if(on){r.pv[t]=0;return;}r.pv[t]=(r.pv[t]||0)+1;
        if(r.pv[t]>=3){r.afk[t]=1;toast(tenKhach(t)+' mất kết nối quá lâu · tính AFK, không nhận thưởng',4000);}
        else toast(tenKhach(t)+' mất kết nối · kiểm tra '+r.pv[t]+'/3',2500);}).catch(function(){});});},30000);}
function bat19(id,daKiem){
  if(R)return;var b=thanList().filter(function(x){return String(x.id)===String(id);})[0];if(!b){toast('Không tìm thấy boss');return;}
  if(veTong()<1){toast('Hết Vé Tháp');return;}
  if(root.TTGTX&&TTGTX.active&&TTGTX.active()){toast('Dừng Thám hiểm trước khi thách đấu');return;}
  if(!daKiem){var ts0=thanhVien();if(ts0.length){kiemVeDoi(ts0,function(){bat19(id,true);},b);return;}}   /* có người thật: ai hết vé thì chủ không bắt đầu được */
  R={k:19,dac:true,lb:b,ds:[{id:b.id,ten:b.ten,boss:true,than:true,h:'than'}],i:0,thang:0,tong:{exp:0,tt:0,lv:0,it:{}},doi:D.bat?{slots:D.slot.map(function(sl,ix){return hoSo(sl,ix);})}:null};   /* doi = trận đội (3a: bố cục) */
  if(!vaoTran()){R=null;toast('Chưa vào được trận (cho thú ra trận ở sảnh trước)');return;}
  var rid=(R.doi&&thanhVien().length)?moPhongDoi():null;   /* có người thật trong đội: mở phòng thapRoom để họ xem trận (Bước 2: snap; xem ở Bước 4) */
  thanhVien().forEach(function(t){gui({k:'start',to:t,rid:rid||''});});LOBBY=null;theoDoiKhach(R);
  truVe();dong();toast('Thách đấu '+b.ten,1500);}
function ketThuc(lyDo){   /* lyDo: 'xong' | 'thua' */
  var r=R;R=null;bgCb=null;if(r&&r.ivAfk){clearInterval(r.ivAfk);r.ivAfk=0;}if(r&&r.rid&&PH&&PH.rid===r.rid&&!PH.ket)phongDong();if(!r)return;   /* trận bỏ dở: dọn phòng ngay */
  if(r.afk){Object.keys(r.afk).forEach(function(t){gui({k:'kick',to:t,afk:1});D.slot.forEach(function(sx,i){if(sx&&sx.tid===t)D.slot[i]={loai:'trong'};});});}   /* hết trận: đá người AFK khỏi đội ngay */
  if(!r.dac&&lyDo==='xong'&&r.k+1<=CFG.soTang&&danhSach(r.k+1)&&S.mo<r.k+1)S.mo=r.k+1;
  if(!r.dac&&lyDo==='xong'){var tk=tang(r.k+1);SEL={k:(tk==='mo'||tk==='qua')?r.k+1:r.k,b:null};}   /* mở lại màn Tháp thì đã chọn sẵn tầng kế */
  luu();anBang();tongKet(r,lyDo);}
/* Gọi từ index.html xong(kq) khi trận có enemy.thap. thang: thắng thật (kq==='giet'); hòa/chạy/khác = thua. */
function ketTran(thang,hoa,enemy,eb,thoat){   /* thoat(): index.html trả cảnh về sảnh. Giữ nguyên cảnh trận (chữ Thắng/Thua) cho tới khi bảng thưởng đóng rồi mới thoat + vào trận kế, KHÔNG qua sảnh */
  thoat=thoat||function(){};
  if(!R){thoat();return;}
  if(R.doi)R.tong.bxh=bxhHtml();
  if(R.rid&&PH&&PH.rid===R.rid)phongKet({thang:!!thang,hoa:!!hoa,afk:Object.keys(R.afk||{}),dmg:(DMG||[]).map(function(x){return Math.round(x||0);})});   /* phòng trận đội: ghi end, tự đóng sau RC.giuSauEnd */   /* bảng sát thương chốt lúc hết trận (chỉ để xem; thưởng không phụ thuộc) */
  if(!thang){thanhVien().forEach(function(t){gui({k:'end',to:t,thang:false});});thoat();ketThuc('thua');return;}
  var d=R.ds[R.i];thanhVien().forEach(function(t){gui({k:'end',to:t,thang:true});});thuong(d,enemy,eb);
  R.thang++;R.i++;
  if(R.i>=R.ds.length){thoat();ketThuc('xong');return;}
  /* chữ Thắng/Thua của trận đã hiện xong rồi mới tới đây: hiện bảng thưởng ngay trên cảnh trận, bảng đóng (chạm hoặc 2s) mới vào trận kế */
  var r0=R;bgCb=function(){thoat();if(R!==r0)return;if(!vaoTran()){ketThuc('thua');}};if(!bg||!bg.classList.contains('on'))anBang();}

/* ---------- giao diện (Bước 5): ảnh khung game-moi/thap/*.png + tọa độ theo pixel ảnh gốc (CFG.ui). Thiếu ảnh nào thì ảnh đó tự dùng hình dự phòng CSS (class no-nen/no-tang19/no-nut/no-bang/no-ve). ---------- */
function esc(x){return String(x==null?'':x).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');}
function url(k){return CFG.img[k]+CFG.verAnh;}
function P(b,r){var w=r[2]-r[0],h=r[3]-r[1];return 'left:'+((b[0]-r[0])/w*100).toFixed(3)+'%;top:'+((b[1]-r[1])/h*100).toFixed(3)+'%;width:'+((b[2]-b[0])/w*100).toFixed(3)+'%;height:'+((b[3]-b[1])/h*100).toFixed(3)+'%;';}   /* ô b (pixel ảnh gốc) -> % trong vùng r */
function cropBg(k,I){   /* nền = ảnh gốc cắt đúng vùng I.box (bỏ viền trong suốt), phủ kín phần tử */
  var b=I.box,bw=b[2]-b[0],bh=b[3]-b[1];
  return 'background-image:url('+url(k)+');background-size:'+(I.W/bw*100).toFixed(3)+'% '+(I.H/bh*100).toFixed(3)+'%;background-position:'+(I.W>bw?b[0]/(I.W-bw)*100:0).toFixed(3)+'% '+(I.H>bh?b[1]/(I.H-bh)*100:0).toFixed(3)+'%;';}
function tiLe(I){var b=I.box;return (b[2]-b[0])+'/'+(b[3]-b[1]);}
/* kiểm ảnh: ảnh nào thiếu thì thêm class no-<khóa> lên mọi lớp Tháp đang có (và các lớp dựng sau) */
var NO={},probed=false;
function noCls(){var s='',k;for(k in NO)if(NO[k])s+=' no-'+k;return s;}
function apNo(){var l=document.querySelectorAll('.tp'),i;for(i=0;i<l.length;i++){var c=l[i].className.replace(/\s*no-[a-z0-9]+/g,'')+noCls();if(c!==l[i].className)l[i].className=c;}}
function probe(){if(probed)return;probed=true;Object.keys(CFG.img).forEach(function(k){var im=new Image();im.onerror=function(){NO[k.toLowerCase()]=true;apNo();};im.src=url(k);});}
function icon(src,q,nm){return '<span class="i" title="'+esc(nm)+'">'+(src?'<img src="'+esc(src)+'" alt="" draggable="false">':esc(nm)+' ')+'×'+q+'</span>';}
function dsThuong(T){   /* HTML liệt kê phần thưởng: Tinh Thạch + từng vật phẩm kèm số lượng */
  var h=[],B=root.TTGBALO,id,c;
  if(T.tt)h.push(icon(CFG.icTT,root.TTGTIEN&&TTGTIEN.fmt?TTGTIEN.fmt(T.tt):T.tt,'Tinh Thạch'));
  for(id in T.it){c=B&&B.CAT&&B.CAT[id];h.push(icon(c&&c.img,T.it[id],c?c.ten:id));}
  return h.join('');}
var bg=null;
var bgT=0,bgCb=null;   /* bgCb: việc làm tiếp khi bảng thưởng đóng (vào trận kế) */
function hienBang(){   /* BẢNG THƯỞNG sau mỗi trận thắng (cộng dồn): khung thap-ban-thuong.png thu nhỏ, hiện GIỮA màn hình; chạm vào là tắt, không chạm thì tự tắt sau CFG.hud.tuTat ms */
  if(!R)return;css();probe();
  if(!bg){bg=document.createElement('div');document.body.appendChild(bg);bg.addEventListener('click',anBang);}
  clearTimeout(bgT);bgT=setTimeout(anBang,CFG.hud.tuTat);
  var I=CFG.ui.bang,B=I.box,T=R.tong,w=Math.round(Math.min(window.innerWidth*CFG.hud.rong,CFG.hud.max)),
  tit=R.dac?'Đặc Biệt · '+R.ds[0].ten:'Tầng '+R.k+' · Trận '+Math.min(R.i+1,R.ds.length)+'/'+R.ds.length;
  bg.className='tp-bg on'+noCls();
  bg.innerHTML='<div class="tp-hf" style="width:'+w+'px;aspect-ratio:'+tiLe(I)+';--u:'+(w/(B[2]-B[0])).toFixed(4)+'px"><i class="bgi" style="'+cropBg('bang',I)+'"></i>'+
    '<div class="tp-pt" style="'+P(I.tieuDe,B)+'"><span>'+esc(tit)+'</span></div>'+
    '<div class="tp-pc" style="'+P(I.noiDung,B)+'">'+(T.exp?'<p>+'+T.exp+' EXP</p>':'')+(T.tt||Object.keys(T.it).length?'<div class="r">'+dsThuong(T)+'</div>':(T.exp?'':'<p class="sm">Chưa có thưởng</p>'))+'</div></div>';}
function anBang(){clearTimeout(bgT);var c=bgCb;bgCb=null;if(bg)bg.classList.remove('on');if(c)c();}

/* ---------- BẢNG CHI TIẾT THƯỞNG (hiện ở popup xác nhận): liệt kê từng món + % rơi, lấy số THẬT từ CFG / bảng rơi của game ---------- */
function fp(x){return (Math.round(x*10)/10).toString().replace('.',',')+'%';}
function ten(id){var c=root.TTGBALO&&TTGBALO.CAT&&TTGBALO.CAT[id];return c?c.ten:id;}
function hRow(id,pc,qty,nhan){var c=root.TTGBALO&&TTGBALO.CAT&&TTGBALO.CAT[id],im=c&&c.img?'<img src="'+esc(c.img)+'" alt="" draggable="false">':'';
  return '<div class="rw"><span class="rn">'+im+esc(nhan||ten(id))+(qty&&qty!=='1'&&qty!==1?' ×'+qty:'')+'</span><em>'+pc+'</em></div>';}
function hRowTT(nhan,pc,ic){return '<div class="rw"><span class="rn">'+(ic?'<img src="'+esc(ic)+'" alt="" draggable="false">':'')+esc(nhan)+'</span><em>'+pc+'</em></div>';}
function coManh(id){var B=root.TTGBALO,im=root.TTGTH&&TTGTH.idManh?TTGTH.idManh(id):null;return !!(im&&B&&B.CAT&&B.CAT[im]&&B.CAT[im].ten);}   /* loài đã có item Mảnh thì mới liệt kê (khớp điều kiện rơi) */
function qtyTxt(q){return q&&q[0]!==q[1]?q[0]+'–'+q[1]:String(q?q[0]:1);}
function chiTietThuong(k,b19){   /* k = 1..18 (tầng thường) hoặc 19 (b19 = boss Thần đã chọn) */
  var h='',T=root.TTGTH&&TTGTH.CFG,L=root.TTGLT,sach,z,boss,ds,id;
  h+='<div class="hd">Mỗi trận thắng</div>'+hRowTT('EXP',  '100%')+hRowTT('Tinh Thạch','100%',CFG.icTT);
  if(k===19){
    id=b19.id;z=CFG.thanZ[id];
    h+='<div class="hd">Boss '+esc(b19.ten)+'</div>';
    if(coManh(id))h+=hRow(TTGTH.idManh(id),fp(CFG.roiManh.than),1,'Mảnh '+b19.ten);
    ((T&&T.roiThan)||[]).forEach(function(d){h+=hRow(TTGTH.id(z,d[0]),fp(d[1]),qtyTxt([d[2],d[3]]));});
    sach=root.TTGCS&&TTGCS.sachBoss?TTGCS.sachBoss(id):null;
    if(sach)h+=hRow(sach,fp(CFG.roiSach),1);
    h+='<div class="sm">Không rơi trứng · thua không trừ gì</div>';
  }else{
    ds=danhSach(k);boss=ds&&ds[ds.length-1];z=k-1;
    h+='<div class="hd">9 thú thường (trận 1–9)</div>';
    if(ds&&ds[0]&&coManh(ds[0].id))h+=hRowTT('Mảnh của chính loài hạ (Thường / Hiếm / Sử Thi / Huyền Thoại)',fp(CFG.roiManh.thuong)+' / '+fp(CFG.roiManh.hiem)+' / '+fp(CFG.roiManh.suthi)+' / '+fp(CFG.roiManh.huyenthoai));
    ((T&&T.roi&&T.roi.thuong)||[]).forEach(function(d){h+=hRow(TTGTH.id(z,d[0]),fp(d[1]),qtyTxt([d[2],d[3]]));});
    try{if(L&&L.rates)L.rates({source:'main',boss:false,vung:z,lv:(L.zbStart?L.zbStart(z):0)+2,bac:'C',record:{thuTuTrongVung:1}},1).forEach(function(d){h+=hRow(d.id,'~'+fp(d.p),qtyTxt(d.q));});}catch(e){}
    h+=hRow('da_ngu_sac',fp(CFG.roiKhac.thuong.da_ngu_sac),1)+hRow('ve_bao_ho',fp(CFG.roiKhac.thuong.ve_bao_ho),1);
    h+='<div class="hd">Boss tầng'+(boss?': '+esc(boss.ten):'')+' (trận 10)</div>';
    if(boss&&coManh(boss.id))h+=hRow(TTGTH.idManh(boss.id),fp(CFG.roiManh.boss),1,'Mảnh '+boss.ten);
    ((T&&T.roi&&T.roi.boss)||[]).forEach(function(d){h+=hRow(TTGTH.id(z,d[0]),fp(d[1]),qtyTxt([d[2],d[3]]));});
    try{if(L&&L.rates)L.rates({source:'main',boss:true,vung:z,lv:(L.zbStart?L.zbStart(z):0)+5,bac:'C',record:{}},1).forEach(function(d){h+=hRow(d.id,'~'+fp(d.p),qtyTxt(d.q));});}catch(e){}
    h+=hRow('da_ngu_sac',fp(CFG.roiKhac.boss.da_ngu_sac),1)+hRow('ve_bao_ho',fp(CFG.roiKhac.boss.ve_bao_ho),1);
    sach=boss&&root.TTGCS&&TTGCS.sachBoss?TTGCS.sachBoss(boss.id):null;
    if(sach)h+=hRow(sach,fp(CFG.roiSach),1);
    h+='<div class="sm">Tỉ lệ nhân may mắn của thú (tối đa ×3). “~” = tính theo Rank trung bình, thực tế dao động theo Rank địch.</div>';
  }
  return h;}

/* ---------- popup khung thap-ban-thuong.png (xác nhận mất vé + tổng kết) ---------- */
var PP=null;
function dongPopup(){if(PP){PP.remove();PP=null;}}
function popup(o){   /* o = {tit, html, nut:[{t, pri, cb}]} */
  css();probe();dongPopup();
  var I=CFG.ui.bang,B=I.box,N=CFG.ui.nut,el=document.createElement('div'),nut='',ND=o.nd||I.noiDung,NH=o.nh||I.nutHang;   /* o.nd / o.nh: đổi vùng nội dung / hàng nút (bảng Lập đội dùng vùng rộng hơn) */
  (o.nut||[]).forEach(function(n,i){nut+='<button type="button" class="tp-nb'+(n.pri?'':' sec')+'" data-i="'+i+'" style="aspect-ratio:'+tiLe(N)+'"><i class="bgi" style="'+cropBg('nutLeo',N)+'"></i><span>'+esc(n.t)+'</span></button>';});
  el.className='tp tp-pp on'+(o.doi?' doi':'')+noCls();
  el.innerHTML='<div class="tp-pf" style="aspect-ratio:'+tiLe(I)+'"><i class="bgi" style="'+cropBg('bang',I)+'"></i>'+
    '<div class="tp-pt" style="'+P(I.tieuDe,B)+'"><span>'+esc(o.tit)+'</span></div>'+
    '<div class="tp-pc'+(o.cls?' '+o.cls:'')+'" style="'+P(ND,B)+'">'+o.html+'</div>'+
    '<div class="tp-ph" style="'+P(NH,B)+'">'+nut+'</div></div>';
  document.body.appendChild(el);PP=el;
  var fr=el.querySelector('.tp-pf');function unit(){fr.style.setProperty('--u',(fr.clientWidth/(B[2]-B[0]))+'px');}unit();el._unit=unit;
  el.addEventListener('click',function(ev){
    var b=ev.target.closest&&ev.target.closest('.tp-nb');
    if(b){var n=o.nut[+b.getAttribute('data-i')];if(!(n&&n.keep))dongPopup();if(n&&n.cb)n.cb();return;}
    if(ev.target===el){if(o.khongDongNgoai)return;   /* bảng Lập đội: bấm ra ngoài KHÔNG đóng (trước đây gọi nút "Thôi" = giải tán đội) */
      var l=o.nut[o.nut.length-1];dongPopup();if(l&&!l.pri&&l.cb)l.cb();}});
  return el;}
function veTxt(){return 'Vé: <b>'+veTong()+'</b>'+(S.free>0?' (free hôm nay '+S.free+')':'');}
/* ---------- BẢNG LẬP ĐỘI (30/11, Bước 2 làm lại): khung to, 5 ô lớn; mỗi ô = nhân vật + thú đứng cạnh nhau trên 1 bệ (như trong trận),
   phía trên chừa chỗ: DANH HIỆU, BIỆT DANH, icon biến thể thú (✦ shiny / ✧ prismatic / ✦✧ both). Trưởng nhóm (người tạo đội) có icon NHÀ VÀNG ở góc ô. ---------- */
CFG.doi.nd=[128,350,1322,744];   /* vùng nội dung của khung thap-ban-thuong.png khi lập đội (to hơn vùng mặc định) */
CFG.doi.nh=[150,748,1300,815];   /* hàng nút */
CFG.doi.dirNv='game-moi/nhan-vat/';
CFG.doi.rongGame=232;CFG.doi.dayGame=54;CFG.doi.petLech=40;CFG.doi.nvLech=60;CFG.doi.nvCo=124;   /* sân khấu mỗi ô theo điểm game (như trong trận): rộng, chừa đáy cho bệ, thú lệch phải / nhân vật lệch trái so với tâm bệ, cỡ ô vẽ nhân vật */
CFG.doi.botNv=['nam','nu','nam','nu'];   /* bot: dùng dáng mặc định, xen kẽ nam/nữ (thiếu ảnh thì ô tự ẩn nhân vật) */
var NHA='<svg class="dc-nha" viewBox="0 0 24 24" aria-label="Trưởng nhóm"><path d="M12 2.2 1.6 11.5h3v9.9h5.6v-6.3h3.6v6.3h5.6v-9.9h3L12 2.2z" fill="#ffc41f" stroke="#8a5200" stroke-width="1.1" stroke-linejoin="round"/><path d="M12 4.6 4.2 11.6v1.4L12 6.2l7.8 6.8v-1.4L12 4.6z" fill="#fff0a0" opacity=".75"/></svg>';
function bgThuSrc(id){   /* nền của ô = nền sảnh/trận của vùng con thú đó (cùng luật bgZoneOf trong index.html: t.nen hoặc t.zone; thú Thần không có nền riêng -> nền vùng người chơi đang ở) */
  try{var t=root.THU_MOI&&THU_MOI.byId&&THU_MOI.byId[id],z=t&&(t.nen||t.zone);if(!z)return '';
    if(z==='than'){z='tuyet-nguyen';try{var v=root.TTGDV&&TTGDV.vung?TTGDV.vung():0,zs=THU_MOI.zones,i;for(i=0;i<zs.length;i++)if(zs[i].z===v){z=zs[i].slug;break;}}catch(e){}}
    return 'game-moi/bg-'+z+'.webp';}catch(e){return '';}}
function hoSo(s,i){   /* dữ liệu hiển thị của 1 slot: {ten, dh, nv, model, truong}. model = thú dùng để vẽ ĐÚNG như trong trận (THU_MOI.draw + rune + sen + huy hiệu biến thể) */
  var r={ten:s.ten,dh:'',nv:'',bg:'',lv:0,model:null,truong:!!s.truong},N=root.TTGNHANVAT,g,sk,t,Z,z,th;
  if(s.loai==='trong'){r.vacant=true;r.ten='';return r;}
  if(s.loai==='ban'&&s.snap){var q=s.snap;r.ten=s.ten;r.dh=q.dh||'';r.nv=q.nv||'';r.nvDef=q.nvDef;r.model=q.model;r.st=q.st;r.tid=s.tid;r.ban=true;if(q.lv)r.lv=q.lv;}
  else if(s.loai==='nguoi'){
    try{var tn=N&&N.ten&&N.ten();if(tn)r.ten=tn;}catch(e){}
    try{if(root.TTGDHDAU&&TTGDHDAU.worn)r.dh=TTGDHDAU.worn()||'';}catch(e){}
    try{g=N.gioi();sk=N.skin();if(!N.daMo(g,sk))sk='mac-dinh';r.nv=CFG.doi.dirNv+N.thuMuc(g,sk)+'/'+sk+'-tran-tu-the.png?v=2';r.nvDef=CFG.doi.dirNv+g+'/mac-dinh-tran-tu-the.png?v=2';}catch(e){}
    try{t=root.TTGTHU&&TTGTHU.getRaTran&&TTGTHU.getRaTran();if(t)r.model=t;}catch(e){}
  }else{
    g=s.gioi||'nam';r.nv=CFG.doi.dirNv+g+'/mac-dinh-tran-tu-the.png?v=2';if(s.model)r.model=s.model;}
  if(r.model){r.bg=bgThuSrc(r.model.id);
    try{r.lv=(+r.model.lv)||((root.TTGTHU&&TTGTHU.expInfo&&(TTGTHU.expInfo(r.model)||{}).lv)|0)||1;}catch(e){r.lv=1;}}
  if(s.loai==='bot'&&s.lv)r.lv=s.lv;   /* bot: cấp ngẫu nhiên lúc mời */
  return r;}
function theSlot(s,i,pre,kh){   /* pre = hồ sơ ô dựng sẵn (khách nhận từ chủ nhóm); kh = giao diện khách: không có nút … / dấu + */
  var r=pre||hoSo(s,i);if(pre)s={loai:r.loai};DV[i]=r;
  if(r.vacant)return kh?'<div class="dc dc-e"></div>':'<div class="dc dc-e" data-add="'+i+'"><div class="dc-add">+</div></div>';
  return '<div class="dc'+(r.truong?' tr':'')+((s.loai==='bot'||s.loai==='ban')?' bot':'')+'"'+(r.bg?' style="background-image:linear-gradient(180deg,rgba(0,0,0,.45),rgba(0,0,0,0) 38%,rgba(0,0,0,.2)),url('+esc(r.bg)+')"':'')+'>'+
    (r.truong?NHA:'')+((!kh&&(s.loai==='bot'||s.loai==='ban'))?'<button type="button" class="dc-mo" data-mo="'+i+'">…</button>':'')+
    '<div class="dc-top">'+
      '<div class="dc-dh">'+(r.dh?'<img src="'+esc(r.dh)+'" alt="" draggable="false">':'')+'</div>'+
      '<div class="dc-tn"><span>'+esc(r.ten)+'</span></div>'+
    '</div>'+
    '<div class="dc-sn"><canvas class="dc-cv" data-i="'+i+'"></canvas>'+(r.lv?'<div class="dc-lv">Lv.'+r.lv+'</div>':'')+'</div></div>';}
/* VẼ SÂN KHẤU 1 Ô bằng chính các hàm của trận: bệ TTGBE, nhân vật (ảnh tran-tu-the như 84b), thú THU_MOI.draw (màu Shiny + lấp lánh Prismatic),
   vòng rune Rank (TTGRUNE), sen Tái Sinh (TTGSEN), huy hiệu biến thể trên đầu (TTGBT.veHuyHieuDau). Toạ độ theo "điểm game" như index.html (thú cỡ 128). */
var DV=[],IMGC={};
function anhNv(r){var im=anhC(r.nv),e=IMGC[r.nv];if(im)return im;if(e&&e.bad&&r.nvDef)return anhC(r.nvDef);return null;}   /* ảnh skin lỗi/không nạp được -> dùng bộ mặc định cùng giới để nhân vật không bị tàn hình */
function anhC(src){if(!src)return null;var e=IMGC[src];if(!e){e=IMGC[src]={im:new Image(),ok:false};e.im.onload=function(){e.ok=true;};e.im.onerror=function(){e.bad=true;};e.im.src=src;}return e.ok?e.im:null;}
function veSan(cv,r,ts){
  var dpr=window.devicePixelRatio||1,w=cv.clientWidth,h=cv.clientHeight;if(!w||!h)return;
  var pw=Math.round(w*dpr),ph=Math.round(h*dpr);if(cv.width!==pw||cv.height!==ph){cv.width=pw;cv.height=ph;}
  var c=cv.getContext('2d'),k=pw/CFG.doi.rongGame,gy=ph/k-CFG.doi.dayGame,bx=CFG.doi.rongGame/2,petX=bx+CFG.doi.petLech,nvX=bx-CFG.doi.nvLech,m=r.model;
  c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,pw,ph);c.setTransform(k,0,0,k,0,0);
  try{if(root.TTGBE)TTGBE.draw(c,ts,{be:[{x:bx,loai:'lon'}],y:gy+3,m:k,bg:anhC(r.bg)});}catch(e){}   /* bệ đứng giống trong trận */
  try{var im=anhNv(r);if(im){var kk=CFG.doi.nvCo,iw=im.naturalWidth||512,fy=gy+7;c.save();c.fillStyle='rgba(0,0,0,.28)';c.beginPath();c.ellipse(nvX,fy-1,kk*.22,kk*.05,0,0,Math.PI*2);c.fill();c.imageSmoothingEnabled=true;c.drawImage(im,0,0,iw,512,nvX-kk/2,fy+kk*.03-kk,kk*iw/512,kk);c.restore();}}catch(e){}
  if(!m||!root.THU_MOI)return;
  try{
    var b=m.tien||1,bob=Math.round(Math.sin(ts/380)*2),rk=m.bac||'C',ln=m.taiSinh|0;if(!(root.TTGBAO&&TTGBAO.RKC&&TTGBAO.RKC[rk]))rk='C';
    if(root.TTGRUNE)TTGRUNE.ring(c,rk,petX,gy,ts,'sau',1);
    if(root.TTGSEN)TTGSEN.draw(c,ln,petX,gy,ts,128,'sau',1);
    c.save();c.translate(petX,0);c.scale(-1,1);THU_MOI.setFrame(192);THU_MOI.draw(c,m.id,b,0,gy+bob,128,false,m);c.restore();
    if(m.bt&&root.TTGBT&&TTGBT.veHuyHieuDau){c.save();TTGBT.veHuyHieuDau(c,m,petX,gy+bob,128,m.id,b);c.restore();}
    if(root.TTGRUNE)TTGRUNE.ring(c,rk,petX,gy,ts,'truoc',1);
    if(root.TTGSEN)TTGSEN.draw(c,ln,petX,gy,ts,128,'truoc',1);
  }catch(e){try{c.restore();}catch(e2){}}}
function chayDoi(el,ds){   /* vòng vẽ liên tục tới khi popup đóng */
  function f(ts){if(!el.isConnected)return;var cv=el.querySelectorAll('.dc-cv'),i;for(i=0;i<cv.length;i++){var d=ds[+cv[i].getAttribute('data-i')];if(d)veSan(cv[i],d,ts);}requestAnimationFrame(f);}
  requestAnimationFrame(f);}
var BOTN=0;
function taoBot(){   /* bot mới: loài, tiến hoá, bậc, cấp ngẫu nhiên (mạnh có, yếu có) */
  var Z=(root.THU_MOI&&THU_MOI.zones)||[],P=[],R0=root.TTGBAO&&TTGBAO.RKC?Object.keys(TTGBAO.RKC):['C'],pl=(DV[0]&&DV[0].lv)||20,m=null;
  Z.forEach(function(z){(z.thu||[]).forEach(function(x){if(!x.boss&&x.nen!=='khoi-dau')P.push(x);});});
  if(P.length){var th=P[Math.floor(Math.random()*P.length)];m={id:th.id,tien:1+Math.floor(Math.random()*3),bac:R0[Math.floor(Math.random()*R0.length)]||'C',taiSinh:0};}
  BOTN++;return {loai:'bot',ten:'Bot '+BOTN,gioi:Math.random()<.5?'nam':'nu',model:m,lv:Math.max(1,Math.round(pl*(.4+Math.random()*1.2)))};}
function moiBot(b){var i,ok=false;for(i=0;i<D.slot.length;i++)if(D.slot[i].loai==='trong'){D.slot[i]=taoBot();ok=true;break;}
  if(!ok){toast('Đội đã đầy');return false;}return true;}
/* ---------- ONLINE GIẢ LẬP GIỮA CÁC TAB (BroadcastChannel, cùng trình duyệt): mời / đồng ý / rời / đuổi. Người được mời đóng góp thú + chỉ số THẬT của họ, trận chạy ở máy chủ nhóm. ---------- */
var TID=Math.random().toString(36).slice(2,8),BC=null,PEERS={},GUEST=null,LOBBY=null,INVO=null,GBAR=null,MIR=null;
try{BC=new BroadcastChannel('ttg-thap-doi');BC.onmessage=function(e){if(FBR)return;try{nhan(e.data||{});}catch(x){}};}catch(e){}
var FBR=null;   /* FBR = Firebase Realtime Database (dùng chung dự án với bản chính); null = chưa/không nối được -> dự phòng BroadcastChannel (chỉ giữa các tab) */
function gui(m){m.from=TID;
  if(FBR){if(m.to){try{FBR.ref('thapMsg/'+m.to).push(JSON.parse(JSON.stringify(Object.assign({},m,{ts:firebase.database.ServerValue.TIMESTAMP})))).catch(function(e){toast('Gửi lời mời lỗi: '+(e&&e.message||''));});}catch(e){console.warn('[thap-doi]',e);}}return;}
  try{if(BC)BC.postMessage(m);}catch(e){}}
var HB=0,PCON=null,GHI=null;
try{document.addEventListener('visibilitychange',function(){if(!document.hidden&&GHI)GHI();});}catch(e){}
function nhanFB(uid,db){if(PH){clearInterval(PH.nhip);PH=null;}   /* đổi tài khoản: bỏ phòng của uid cũ */
  if(HB){clearInterval(HB);HB=0;}if(PCON){try{PCON();}catch(e){}PCON=null;}
  TID=uid;FBR=db;PEERS={};
  var pr=db.ref('thapPres/'+uid);
  function ghi(){try{pr.onDisconnect().remove();pr.set({name:tenMinh().slice(0,20),t:firebase.database.ServerValue.TIMESTAMP}).catch(function(e){console.warn('[thap-doi] ghi presence lỗi:',e&&e.message);});}catch(e){}}
  GHI=ghi;
  /* presence tự ghi lại mỗi lần nối lại mạng (mất kết nối -> máy chủ chạy onDisconnect xóa tên; không ghi lại thì mất tên vĩnh viễn) + nhịp sống 30s (t mới = còn online) */
  var cr=db.ref('.info/connected'),cf=function(sn){if(sn.val()===true){ghi();try{phongNoiLai();}catch(e){}}else if(PH&&!PH.ket)PH.rot=true;};cr.on('value',cf);PCON=function(){cr.off('value',cf);};
  HB=setInterval(function(){if(!document.hidden)ghi();},30000);
  var mr=db.ref('thapMsg/'+uid);
  var off=0;db.ref('.info/serverTimeOffset').on('value',function(o){off=o.val()||0;FBOFF=off;});
  mr.on('child_added',function(sn){var v=sn.val();sn.ref.remove().catch(function(){});   /* chỉ xoá từng thư (luật không cho xoá cả hộp); thư cũ quá 90 giây thì bỏ qua */
    if(!v||!v.k)return;if(v.ts&&Date.now()+off-v.ts>90000)return;try{nhan(v);}catch(e){console.warn('[thap-doi]',e);}},function(e){console.warn('[thap-doi] không nghe được hộp thư (luật RTDB?):',e&&e.message);});}
try{window.addEventListener('ttg-acc-nick',function(){try{if(FBR&&TID)FBR.ref('thapPres/'+TID).update({name:tenMinh().slice(0,20)}).catch(function(){});}catch(e){}});}catch(e){}
(function khoiFB(){   /* nạp Firebase (app+auth+database) nếu trang chưa có, đăng nhập sẵn (cùng tài khoản bản chính nếu cùng địa chỉ) hoặc ẩn danh */
  var CFG_FB={apiKey:'AIzaSyB_LfMna798-9lpK8m205F3sKtUQwTlyQo',authDomain:'thu-than-gioi.firebaseapp.com',projectId:'thu-than-gioi',databaseURL:'https://thu-than-gioi-default-rtdb.asia-southeast1.firebasedatabase.app',appId:'1:422450444342:web:95516a9cdf2f50c0f28097'};
  function nap(u,cb){var x=document.createElement('script');x.src=u;x.onload=cb;x.onerror=function(){console.warn('[thap-doi] không nạp được '+u);};document.head.appendChild(x);}
  function chay(){try{var app=firebase.apps&&firebase.apps.length?firebase.app():firebase.initializeApp(CFG_FB),au=firebase.auth(),first=true;
    au.onAuthStateChanged(function(u){if(u&&!u.isAnonymous){if(!FBR||TID!==u.uid)nhanFB(u.uid,firebase.database());}
      else if(first){first=false;/* không đăng nhập ẩn danh nữa: đăng nhập thật do 86-dang-nhap.js, onAuthStateChanged sẽ báo khi có người dùng */}});}catch(e){console.warn('[thap-doi]',e);}}
  function chuanBi(){var V='https://www.gstatic.com/firebasejs/10.12.5/';
    if(window.firebase&&firebase.auth&&firebase.database)return chay();
    if(!(window.firebase&&firebase.database)&&document.querySelector('script[src="'+V+'firebase-database-compat.js"]')){var w=0,iv=setInterval(function(){if((window.firebase&&firebase.database)||++w>60){clearInterval(iv);chuanBi();}},300);return;}
    var L=[];if(!window.firebase)L.push('firebase-app-compat.js');if(!(window.firebase&&firebase.auth))L.push('firebase-auth-compat.js');if(!(window.firebase&&firebase.database))L.push('firebase-database-compat.js');
    (function n(i){if(i>=L.length)return chay();nap(V+L[i],function(){n(i+1);});})(0);}
  if(document.readyState==='complete')setTimeout(chuanBi,500);else window.addEventListener('load',function(){setTimeout(chuanBi,500);});})();
var INVD={};   /* uid đã được chủ mời (giờ gửi): chỉ nhận 'acc' từ họ trong 3 phút, chặn người lạ tự nhét vào đội */
/* BƯỚC 8 · CHỐNG GIAN LẬN MỨC VỪA (chủ kiểm tra dữ liệu thú của khách lúc vào đội). Chủ là nguồn sự thật: dữ liệu sai cấu trúc bị từ chối, chỉ số quá tay bị kẹp trần,
   chỉ số vô lý (gấp KS.kRaDo lần) bị từ chối. Chỉ số 'f' (hp,tc,pt,td) tính lại từ model bằng TTGCS.tinh; trang bị cộng thêm nên chỉ kiểm CẬN TRÊN rộng. Chỉnh số ở KS. */
var KS={maxLen:12000,tenMax:24,strMax:60,knMax:6,kHeSo:4,kCong:200,kRaDo:20,kRaCong:1000,pctMax:500,mmMax:5000,nKey:40};
function ksStr(v,n){return typeof v==='string'?v.replace(/[<>"'`\u0000-\u001f]/g,'').slice(0,n):'';}
function ksNum(v){return typeof v==='number'&&isFinite(v);}
function kiemSnap(sn){   /* → {ok:true,snap} | {ok:false,why} */
  var T=root.TTGCS,m,st,k,i,n=0;
  try{if(!sn||typeof sn!=='object'||JSON.stringify(sn).length>KS.maxLen)return{ok:false,why:'sai định dạng'};}catch(e){return{ok:false,why:'sai định dạng'};}
  m=sn.model;st=sn.st;if(!m||typeof m!=='object'||Array.isArray(m)||!st||typeof st!=='object'||Array.isArray(st))return{ok:false,why:'thiếu dữ liệu thú'};
  var cap=(T&&T.CFG&&T.CFG.capMax)||270;
  if(typeof m.id!=='string'||!m.id||m.id.length>40)return{ok:false,why:'thú không hợp lệ'};
  var bk=!!(root.THU_MOI&&THU_MOI.byId&&THU_MOI.byId[m.id])||!!(T&&T.loai&&T.loai(m.id));
  if(!bk&&((root.THU_MOI&&THU_MOI.byId)||(T&&T.loai)))return{ok:false,why:'thú không có trong game'};
  var lv=Math.floor(+m.lv||0),tien=Math.floor(+m.tien||1);
  if(!(lv>=1&&lv<=cap))return{ok:false,why:'cấp thú ngoài khoảng'};
  if(!(tien>=1&&tien<=3))return{ok:false,why:'tiến hóa ngoài khoảng'};
  if(T&&T.BAC&&m.bac!=null&&T.BAC.indexOf(m.bac)<0)return{ok:false,why:'bậc thú không hợp lệ'};
  var mc;try{mc=JSON.parse(JSON.stringify(m));}catch(e){return{ok:false,why:'sai định dạng'};}
  mc.lv=lv;mc.tien=tien;
  if(mc.kn!=null){if(!Array.isArray(mc.kn)||mc.kn.length>KS.knMax)return{ok:false,why:'sách kỹ năng không hợp lệ'};
    mc.kn=mc.kn.map(function(b){if(!b)return b;if(T&&T.sachKyNang&&!T.sachKyNang(b)){console.warn('[thap-kiem] bỏ sách lạ:',b);return null;}return b;});}   /* sách không có trong game (hoặc không phải sách) bị bỏ, không nhận kỹ năng lạ */
  var base=null;try{var m2=JSON.parse(JSON.stringify(mc));delete m2.chiso;if(T&&T.tinh)base=T.tinh(m2,{mod:T.sachMod?T.sachMod(m2):[]});}catch(e){base=null;}   /* tính lại, bỏ chiso do khách tự khai */
  var o={},kk=Object.keys(st);if(kk.length>KS.nKey)return{ok:false,why:'quá nhiều chỉ số'};
  for(i=0;i<kk.length;i++){k=kk[i];var v=st[k];if(!/^\w{1,16}$/.test(k)||!ksNum(v))continue;if(v<0)v=0;
    if(k==='hp'||k==='tc'||k==='pt'||k==='td'){var b0=base&&ksNum(base[k])?base[k]:0;
      if(b0>0){if(v>b0*KS.kRaDo+KS.kRaCong)return{ok:false,why:'chỉ số '+k+' bất thường'};var lim=b0*KS.kHeSo+KS.kCong;if(v>lim){console.warn('[thap-kiem] kẹp '+k+': '+v+' -> '+Math.round(lim));v=lim;}}
      else if(v>1e9)return{ok:false,why:'chỉ số '+k+' bất thường'};}
    else if(k==='mm'){if(v>KS.mmMax)v=KS.mmMax;}
    else if(v>KS.pctMax){console.warn('[thap-kiem] kẹp '+k+': '+v);v=KS.pctMax;}
    o[k]=v;n++;}
  if(!ksNum(o.hp)||o.hp<1)return{ok:false,why:'thiếu máu'};
  return{ok:true,snap:{ten:ksStr(sn.ten,KS.tenMax)||'Người chơi',dh:ksStr(sn.dh,KS.strMax),nv:ksStr(sn.nv,KS.strMax),nvDef:ksStr(sn.nvDef,KS.strMax),model:mc,st:o,lv:lv}};}
function tenMinh(){var t='';try{t=(root.TTGACC&&TTGACC.nick)||'';}catch(e){}if(t)return t;try{t=root.TTGNHANVAT&&TTGNHANVAT.ten&&TTGNHANVAT.ten();}catch(e){}return t||'Người chơi';}
function snapMinh(){   /* gói thú ra trận + chỉ số THẬT của máy này (cùng công thức prepExplore) để gửi cho chủ nhóm */
  var p=root.TTGTHU&&TTGTHU.getRaTran&&TTGTHU.getRaTran(),T=root.TTGCS,ps,h;if(!p||!T||!T.tinh)return null;
  try{ps=T.tinh(p,{mod:T.sachMod?T.sachMod(p):[]});if(root.TTGLT&&TTGLT.apDung)ps=TTGLT.apDung(ps);}catch(e){return null;}
  h=hoSo({loai:'nguoi',ten:'Bạn'},0);
  try{return JSON.parse(JSON.stringify({ten:tenMinh(),dh:h.dh,nv:h.nv,nvDef:h.nvDef,model:p,st:ps,lv:h.lv}));}catch(e){return null;}}
function dangBan(){return !!(GUEST||LOBBY||R||INVO);}
function lamMoiDoi(){if(LOBBY&&PP&&PP.classList.contains('doi'))lapDoi(LOBBY,true);}
function giaiTan(){D.slot.forEach(function(s){if(s&&s.tid)gui({k:'disband',to:s.tid});});}
function thanhVien(){var a=[];((R&&R.doi&&R.doi.slots)||D.slot).forEach(function(s){if(s&&s.tid)a.push(s.tid);});return a;}
function thanhGuest(){if(GBAR){GBAR.remove();GBAR=null;}if(!GUEST)return;css();
  GBAR=document.createElement('div');GBAR.className='tp-gbar';GBAR.innerHTML='Bạn đã vào đội của <b>'+esc(GUEST.ten)+'</b> <button type="button">Rời nhóm</button>';
  GBAR.querySelector('button').onclick=function(){gui({k:'leave',to:GUEST.host});GUEST=null;dongDoiKhach();thanhGuest();miroDong();toast('Đã rời nhóm');};
  document.body.appendChild(GBAR);}
function hoiMoi(hid,hten){css();hten=String(hten||'').replace(/\s#\w{1,6}$/,'');if(INVO)INVO.remove();
  INVO=document.createElement('div');INVO.className='tp on tp-inv';
  INVO.innerHTML='<div class="inv-b"><div class="inv-t">Lời mời</div><div class="inv-l"><b>'+esc(hten)+'</b>&nbsp;mời bạn vào đội thách đấu Tháp</div><div class="inv-n"><button type="button" class="inv-bt" data-a="y">Đồng ý</button><button type="button" class="inv-bt sec" data-a="n">Từ chối</button></div></div>';
  document.body.appendChild(INVO);
  INVO.addEventListener('click',function(ev){var a=ev.target.getAttribute&&ev.target.getAttribute('data-a');if(!a)return;var o=INVO;INVO=null;o.remove();
    if(a==='y'){if(veTong()<1){toast('Bạn đã hết Vé Tháp');gui({k:'no',to:hid,why:tenMinh()+' hết vé'});return;}var sn=snapMinh();if(!sn){toast('Cho thú ra trận trước khi vào đội');gui({k:'no',to:hid,why:'chưa cho thú ra trận'});return;}
      GUEST={host:hid,ten:hten};thanhGuest();gui({k:'acc',to:hid,snapS:JSON.stringify(sn)});}
    else gui({k:'no',to:hid,why:'từ chối'});});}
function nhan(m){
  if(m.to&&m.to!==TID)return;
  if(m.k==='who'){gui({k:'here',to:m.from,ten:tenMinh()+' #'+TID.slice(0,3),busy:dangBan()});}
  else if(m.k==='here'){if(FBR)return;PEERS[m.from]={ten:m.ten,t:Date.now(),busy:!!m.busy};}
  else if(m.k==='inv'){if(dangBan()){gui({k:'no',to:m.from,why:'đang bận'});return;}hoiMoi(m.from,m.ten);}
  else if(m.k==='acc'){var i,j=-1;if(!LOBBY||R){gui({k:'no',to:m.from,why:'đội đã đóng'});return;}
    if(!(INVD[m.from]&&Date.now()-INVD[m.from]<180000)){gui({k:'no',to:m.from,why:'chưa được mời'});return;}
    for(i=0;i<D.slot.length;i++){if(D.slot[i].tid===m.from){return;}if(j<0&&D.slot[i].loai==='trong')j=i;}
    if(j<0){gui({k:'no',to:m.from,why:'đội đã đầy'});return;}
    var raw=null;try{raw=typeof m.snapS==='string'?JSON.parse(m.snapS):m.snap;}catch(e){raw=null;}
    var kq=kiemSnap(raw);if(!kq.ok){console.warn('[thap-kiem] từ chối',m.from,kq.why);gui({k:'no',to:m.from,why:'dữ liệu thú không hợp lệ ('+kq.why+')'});toast('Đã từ chối '+(ksStr(raw&&raw.ten,20)||'người chơi')+': dữ liệu thú không hợp lệ ('+kq.why+')',4500);return;}
    D.slot[j]={loai:'ban',tid:m.from,ten:kq.snap.ten,snap:kq.snap};toast(kq.snap.ten+' đã vào đội');lamMoiDoi();}
  else if(m.k==='vq'){if(GUEST&&GUEST.host===m.from)gui({k:'vr',to:m.from,ok:veTong()>=1?1:0});}
  else if(m.k==='vr'){if(KV&&Object.prototype.hasOwnProperty.call(KV.need,m.from)){KV.need[m.from]=!!m.ok;KV.kiem();}}
  else if(m.k==='no'){toast('Lời mời không thành: '+(m.why||''));if(GUEST&&GUEST.host===m.from&&!GUEST.doi&&!MIR){GUEST=null;thanhGuest();}}   /* chủ từ chối (đầy / dữ liệu không hợp lệ / chưa được mời): bỏ trạng thái 'đã vào đội' */
  else if(m.k==='leave'){var i2;for(i2=0;i2<D.slot.length;i2++)if(D.slot[i2].tid===m.from){D.slot[i2]={loai:'trong'};toast('Một thành viên đã rời đội');lamMoiDoi();}}
  else if(m.k==='team'){if(GUEST&&GUEST.host===m.from){GUEST.doi=m;if(!MIR&&!R&&!LOBBY)doiKhach();}}
  else if(m.k==='kick'||m.k==='disband'){if(GUEST&&GUEST.host===m.from){GUEST=null;dongDoiKhach();miroDong();thanhGuest();toast(m.k==='kick'?(m.afk?'Bạn bị tính AFK nên đã bị mời ra khỏi nhóm':'Bạn đã bị mời ra khỏi nhóm'):'Nhóm đã giải tán',m.afk?4000:undefined);}}
  else if(m.k==='start'){if(GUEST&&GUEST.host===m.from){if(m.rid){if(!miroVao(m.from,m.rid))toast('Đội bắt đầu trận · thú bạn đang chiến đấu trong đội',3000);}else toast('Đội bắt đầu trận · thú bạn đang chiến đấu trong đội',3000);}}
  else if(m.k==='end'){if(GUEST&&GUEST.host===m.from){var mm=MIR;if(!mm)toast(m.thang?'Đội đã hạ boss!':'Đội đã thua trận',3500);if(mm)setTimeout(function(){if(MIR===mm)miroDong();},6000);}}}   /* dự phòng: nếu tin end của phòng không tới thì vẫn thoát cảnh gương */
function moiBot(b){var i,ok=false;for(i=0;i<D.slot.length;i++)if(D.slot[i].loai==='trong'){D.slot[i]=taoBot();ok=true;break;}
  if(!ok){toast('Đội đã đầy');return false;}return true;}
function lamMoiPeers(cb){   /* danh sách người online = thapPres còn nhịp sống (t trong 90s theo giờ máy chủ). Đọc 1 lần mỗi lần gọi (chỉ khi khung Mời đang mở) để đỡ tốn băng thông */
  if(!FBR){cb();return;}
  FBR.ref('thapPres').once('value').then(function(sn){var o={},now=Date.now()+FBOFF;
    sn.forEach(function(c){if(c.key===TID)return;var v=c.val()||{};if(!(now-(+v.t||0)<90000))return;o[c.key]={ten:String(v.name||c.key.slice(0,6)),t:Date.now(),busy:false,fb:true};});
    PEERS=o;cb();}).catch(function(e){console.warn('[thap-doi] đọc danh sách online lỗi:',e&&e.message);cb();});}
function bangMoi(b){   /* khung Mời: người chơi đang online (các tab khác cùng trình duyệt) + nút Mời bot */
  css();var ov=document.createElement('div');ov.className='tp on tp-inv';
  ov.innerHTML='<div class="inv-b"><div class="inv-t">Mời</div><div class="inv-l"></div><div class="inv-n"><button type="button" class="inv-bt" data-a="bot">Mời bot</button><button type="button" class="inv-bt sec" data-a="x">Đóng</button></div></div>';
  document.body.appendChild(ov);var L=ov.querySelector('.inv-l');
  function ve(){var h='',k,n=0,t=Date.now();for(k in PEERS){var p=PEERS[k];if(!p.fb&&t-p.t>4500)continue;n++;
      h+='<div class="inv-p"><span>'+esc(p.ten)+(p.busy?' · bận':'')+'</span>'+(p.busy?'':'<button type="button" class="inv-bt sm" data-inv="'+k+'">Mời</button>')+'</div>';}
    L.className='inv-l'+(n?' has':'');L.innerHTML=n?h:'Chưa có người chơi nào online';}
  function hoi(){if(!ov.isConnected)return;if(FBR)lamMoiPeers(function(){if(ov.isConnected)ve();});else{gui({k:'who'});ve();}setTimeout(hoi,FBR?3000:1500);}hoi();
  ov.addEventListener('click',function(ev){var t=ev.target,a=t.getAttribute&&t.getAttribute('data-a'),iv=t.getAttribute&&t.getAttribute('data-inv');
    if(iv){INVD[iv]=Date.now();gui({k:'inv',to:iv,ten:tenMinh()});toast('Đã gửi lời mời');return;}
    if(a==='bot'){if(moiBot(b)){ov.remove();lapDoi(b,true);}else ov.remove();return;}
    if(a==='x'||t===ov)ov.remove();});}
function moiToDoi(){   /* TỔ ĐỘI (128-to-doi.js): chủ đội bấm Lập đội => tự gửi lời mời cho cả đội hiện tại, thành viên chỉ bấm Đồng ý */
  var a=[];try{a=(root.TTGTODOI&&TTGTODOI.coDoi()&&TTGTODOI.laChu()&&TTGTODOI.thanhVienKhac())||[];}catch(e){}
  a.forEach(function(u){INVD[u]=Date.now();gui({k:'inv',to:u,ten:tenMinh()});});
  if(a.length)toast('Đã mời '+a.length+' đồng đội trong tổ đội');}
function lapDoi(b,giu){   /* slot 1 = bạn (trưởng nhóm); các ô còn lại trống, "Mời" -> Mời bot; nút … trên bot -> Rời Nhóm */
  if(!giu){D.bat=true;dungDoi();BOTN=0;try{moiToDoi();}catch(e){console.warn('[thap-doi] mời tổ đội:',e);}}DV=[];
  var h='<div class="dt-g">',n=0;
  D.slot.forEach(function(s,i){h+=theSlot(s,i);if(s.loai!=='trong')n++;});
  h+='</div><div class="dt-ft">Đội thách đấu <b>'+esc(b.ten)+'</b> · '+n+' người · tốn <b>1 vé</b> · '+veTxt()+'</div>';
  var el=popup({tit:'Lập đội',cls:'dt',doi:true,khongDongNgoai:1,nd:CFG.doi.nd,nh:CFG.doi.nh,html:h,
    nut:[{t:'Vào trận',pri:1,cb:function(){bat19(b.id);}},{t:'Mời',pri:1,keep:1,cb:function(){bangMoi(b);}},{t:'Thôi',cb:function(){giaiTan();D.bat=false;LOBBY=null;}}]});
  LOBBY=b;
  el.addEventListener('click',function(ev){var t=ev.target,m=t.closest&&t.closest('[data-mo]'),a=t.closest&&t.closest('[data-add]'),rl=t.closest&&t.closest('[data-rl]'),i;
    if(rl){i=+rl.getAttribute('data-rl');if(D.slot[i]&&D.slot[i].tid)gui({k:'kick',to:D.slot[i].tid});D.slot[i]={loai:'trong'};lapDoi(b,true);return;}
    if(m){i=+m.getAttribute('data-mo');var c=m.parentNode,old=c.querySelector('.dc-menu');if(old){old.remove();return;}
      var mn=document.createElement('div');mn.className='dc-menu';mn.innerHTML='<button type="button" data-rl="'+i+'">Rời Nhóm</button>';c.appendChild(mn);return;}
    if(a)bangMoi(b);});
  try{if(root.TTGBT&&TTGBT.chuanBi)DV.forEach(function(r){if(r&&r.model&&r.model.bt)TTGBT.chuanBi(r.model);});}catch(e){}
  try{phatDoi(b);}catch(e){console.warn('[thap-doi] phát đội:',e);}
  chayDoi(el,DV.slice());}
/* CHỦ -> KHÁCH: gửi danh sách 5 ô (đã dựng sẵn hồ sơ) mỗi khi bảng Lập đội vẽ lại, để khách thấy ĐÚNG bảng đội như chủ (chỉ xem, có nút Rời nhóm). */
function phatDoi(b){
  if(!FBR||!b)return;var ts=thanhVien();if(!ts.length)return;
  var sl=DV.map(function(r,i){var sx=D.slot[i]||{};return{loai:sx.loai||'trong',ten:(r&&r.ten)||'',dh:(r&&r.dh)||'',nv:(r&&r.nv)||'',nvDef:(r&&r.nvDef)||'',lv:(r&&r.lv)|0,truong:(r&&r.truong)?1:0,vacant:(r&&r.vacant)?1:0,tid:(r&&r.tid)||'',model:(r&&gonThu(r.model))||null};});
  ts.forEach(function(t){gui({k:'team',to:t,bid:b.id,bten:b.ten,sl:sl});});}
var GP=null;   /* bảng đội của khách đang mở (PP) */
function dongDoiKhach(){if(GP&&GP===PP)dongPopup();GP=null;}
function doiKhach(){   /* KHÁCH: bảng Lập đội chỉ xem, đồng bộ từ chủ */
  var m=GUEST&&GUEST.doi;if(!m||MIR||R||LOBBY||!m.sl)return;
  var sl=Array.isArray(m.sl)?m.sl:Object.keys(m.sl).sort(function(a,b){return a-b;}).map(function(k){return m.sl[k];}),h='<div class="dt-g">',n=0;DV=[];
  sl.forEach(function(x,i){x=x||{};var r={loai:x.loai||'trong',ten:x.ten||'',dh:x.dh||'',nv:x.nv||'',nvDef:x.nvDef||'',lv:x.lv|0,truong:!!x.truong,vacant:!!x.vacant,tid:x.tid||'',model:x.model||null,bg:''};
    if(r.model){try{r.bg=bgThuSrc(r.model.id);}catch(e){}}if(!r.vacant)n++;h+=theSlot(null,i,r,true);});
  h+='</div><div class="dt-ft">Đội thách đấu <b>'+esc(m.bten||'')+'</b> · '+n+' người · chờ chủ nhóm bắt đầu · '+veTxt()+'</div>';
  var el=popup({tit:'Lập đội',cls:'dt',doi:true,khongDongNgoai:1,nd:CFG.doi.nd,nh:CFG.doi.nh,html:h,
    nut:[{t:'Rời nhóm',cb:function(){if(GUEST)gui({k:'leave',to:GUEST.host});GUEST=null;GP=null;thanhGuest();toast('Đã rời nhóm');}}]});
  GP=el;try{if(root.TTGBT&&TTGBT.chuanBi)DV.forEach(function(r){if(r&&r.model&&r.model.bt)TTGBT.chuanBi(r.model);});}catch(e){}
  chayDoi(el,DV.slice());}


/* ---------- PHÒNG TRẬN ĐỘI ONLINE (Bước 1: khung truyền, CHƯA gắn vào trận). thapRoom/{uid chủ} = { rid, t, setup, snap, end, ev/{pushId}:{t,d} }.
   setup/snap/end/d là CHUỖI JSON (RTDB tự xoá null và mảng rỗng của object thô; chuỗi thì luật giới hạn được cỡ gói). Giới hạn phải khớp luật RTDB_RULES_V5.json.
   Chỉ dùng setInterval riêng, KHÔNG dùng setTimeout (index.html vá setTimeout để chạy lại trong ngữ cảnh bot).
   CHƯA xử lý chủ phòng rớt mạng rồi nối lại (onDisconnect đã xoá phòng, các lần ghi sau bị luật từ chối): để Bước 6. ---------- */
var RC={nhip:50,snapMs:100,keyMs:2000,evMs:200,evSong:5000,evCu:6000,evVaoMuon:3000,giuSauEnd:8000,hang:400,max:{setup:40000,snap:4000,end:4000,d:8000}};
var PH=null,FBOFF=0;   /* PH = phòng máy này đang làm chủ; FBOFF = giờ máy chủ - Date.now() */
function gioMayChu(){return Date.now()+FBOFF;}
function phongH0(){return gioMayChu()-performance.now();}   /* chủ gửi H0 trong setup; khách tính G0 cùng cách: tKhach = tChu + H0 - G0 */
function phongLoi(p,viec,e){var m=(e&&e.message)||String(e||'');console.warn('[thap-phong] '+viec+':',m);if(p&&!p.daBao){p.daBao=true;toast('Phòng trận lỗi ('+viec+'): '+m,3500);}}
function phongMo(setup){   /* chủ mở phòng. Trả rid, hoặc null nếu không mở được */
  if(!FBR||!TID)return null;
  if(PH&&PH.nhip)clearInterval(PH.nhip);PH=null;   /* phòng cũ (kể cả đang chờ đóng) bị set() bên dưới ghi đè */
  var p={fb:FBR,rid:Date.now().toString(36)+Math.random().toString(36).slice(2,6),snap:null,daGui:null,tSnap:0,hang:[],tEv:0,song:[],ket:false,dongLuc:0,daBao:false,nhip:0,snapO:null,base:null,seq:0,tKey:0,nb:{s:0,e:0,n:0,t0:Date.now()}};
  try{var chuoi=JSON.stringify(Object.assign({},setup,{rid:p.rid,H0:phongH0()}));
    if(chuoi.length>RC.max.setup){phongLoi(p,'setup quá lớn',chuoi.length+' ký tự');return null;}
    p.ref=FBR.ref('thapRoom/'+TID);p.setupChuoi=chuoi;
    p.ref.onDisconnect().remove().catch(function(e){phongLoi(p,'đăng ký dọn phòng',e);});
    PH=p;
    p.ref.set({rid:p.rid,t:firebase.database.ServerValue.TIMESTAMP,setup:chuoi}).catch(function(e){phongLoi(p,'mở phòng',e);if(PH===p){clearInterval(p.nhip);PH=null;}});
    if(PH===p)p.nhip=setInterval(phongNhip,RC.nhip);
  }catch(e){phongLoi(p,'mở phòng',e);if(PH===p)PH=null;return null;}
  return PH===p?p.rid:null;}
function dfS(a,b,d){   /* so sánh snap (d=3 object gốc, 2 và 1 = mảng): trả undefined nếu y hệt, {'~':{khóa:con}} nếu lệch từng phần, còn lại = giá trị thay thế (khóa bị bỏ = null) */
  if(JSON.stringify(a)===JSON.stringify(b))return undefined;
  var r={},k,x;
  if(d>0&&Array.isArray(a)&&Array.isArray(b)&&a.length===b.length){for(k=0;k<b.length;k++){x=dfS(a[k],b[k],d-1);if(x!==undefined)r[k]=x;}return{'~':r};}
  if(d===3&&a&&b&&typeof a==='object'&&typeof b==='object'&&!Array.isArray(a)&&!Array.isArray(b)){for(k in b){x=dfS(a[k],b[k],d-1);if(x!==undefined)r[k]=x;}for(k in a)if(!(k in b))r[k]=null;return{'~':r};}
  return b;}
function apS(b,dl,d){   /* khách: áp delta lên bản gốc b (sửa tại chỗ) */
  var c=dl&&dl['~'],k,v;if(!c)return dl;
  for(k in c){v=c[k];if(d===3&&v===null){delete b[k];continue;}
    b[k]=(v&&typeof v==='object'&&!Array.isArray(v)&&v['~']&&b[k]&&typeof b[k]==='object')?apS(b[k],v,d-1):v;}
  return b;}
function snapGiai(m,d){   /* khách: gói snap {q,f}|{q,b,'~'} → object snap đầy đủ (bản sao); lệch số thứ tự thì bỏ, chờ bản đầy đủ kế (<=2s) */
  if(!d||typeof d!=='object')return null;
  if(d.q==null)return d;   /* định dạng cũ / gói test */
  if(d.f){m.sq=d.q;m.base=d.f;return JSON.parse(JSON.stringify(d.f));}
  if(d['~']&&m.base&&d.b===m.sq){apS(m.base,d,3);m.sq=d.q;return JSON.parse(JSON.stringify(m.base));}
  return null;}
function phongGhiSnap(obj){   /* chỉ giữ bản mới nhất; nhịp phòng ghi tối đa 1 lần / RC.snapMs, bỏ qua nếu không đổi */
  if(!PH||PH.ket)return false;
  try{var c=JSON.stringify(obj);if(c.length>RC.max.snap){phongLoi(PH,'snap quá lớn',c.length+' ký tự');return false;}PH.snap=c;PH.snapO=obj;return true;}catch(e){phongLoi(PH,'snap',e);return false;}}
function phongPushEv(obj){   /* nhận 1 sự kiện hoặc mảng; xếp hàng rồi gửi theo lô */
  if(!PH||PH.ket)return false;
  try{var a=Array.isArray(obj)?obj:[obj],i;for(i=0;i<a.length;i++){var c=JSON.stringify(a[i]);if(c===undefined)continue;
      if(c.length+2>RC.max.d){phongLoi(PH,'sự kiện quá lớn',c.length+' ký tự');continue;}PH.hang.push(c);}
    if(PH.hang.length>RC.hang)PH.hang.splice(0,PH.hang.length-RC.hang);return true;}catch(e){phongLoi(PH,'sự kiện',e);return false;}}
function phongXa(p,het,endChuoi){   /* gom snap + lô sự kiện + xoá sự kiện cũ vào MỘT lần update. het = xả sạch ngay (lúc kết thúc) */
  var nay=Date.now(),u={},co=false;
  if(p.snap!==null&&(p.snap!==p.daGui||nay-p.tKey>=RC.keyMs)&&(het||nay-p.tSnap>=RC.snapMs)){   /* Bước 7: gửi delta so với bản đã gửi trước; bản đầy đủ mỗi RC.keyMs (khách vào muộn / lỡ gói có gốc mới) */
    var seq=(p.seq||0)+1,full=!p.base||het||nay-p.tKey>=RC.keyMs,w=JSON.stringify({q:seq,f:p.snapO}),dl;
    if(!full){dl=dfS(p.base,p.snapO,3);dl=JSON.stringify({q:seq,b:seq-1,'~':(dl&&dl['~'])||{}});if(dl.length<w.length*0.9)w=dl;else full=true;}
    if(w.length<=RC.max.snap){u.snap=w;p.seq=seq;p.base=p.snapO;if(full)p.tKey=nay;p.daGui=p.snap;p.tSnap=nay;co=true;if(p.nb){p.nb.s+=w.length;p.nb.n++;}}}
  if(p.hang.length&&(het||nay-p.tEv>=RC.evMs)){
    do{var lo=[],dai=2;while(p.hang.length&&dai+p.hang[0].length+1<=RC.max.d){dai+=p.hang[0].length+1;lo.push(p.hang.shift());}
      var k=p.ref.child('ev').push().key;u['ev/'+k]={t:firebase.database.ServerValue.TIMESTAMP,d:'['+lo.join(',')+']'};if(p.nb)p.nb.e+=dai+30;p.song.push({k:k,t:nay});co=true;}while(het&&p.hang.length);
    p.tEv=nay;}
  if(p.song.length&&(co||nay-p.song[0].t>=RC.evSong+1000)){while(p.song.length&&nay-p.song[0].t>=RC.evSong){u['ev/'+p.song.shift().k]=null;co=true;}}
  if(endChuoi){u.end=endChuoi;co=true;}
  if(!co)return;
  try{p.ref.update(u).catch(function(e){phongLoi(p,'ghi phòng',e);});}catch(e){phongLoi(p,'ghi phòng',e);}}
function phongMoLai(p){try{p.ref.onDisconnect().remove().catch(function(){});p.ref.set({rid:p.rid,t:firebase.database.ServerValue.TIMESTAMP,setup:p.setupChuoi}).catch(function(e){phongLoi(p,'mở lại phòng',e);});p.daGui=null;p.base=null;p.kiemLai=Date.now()+4000;}catch(e){phongLoi(p,'mở lại phòng',e);}}
function phongNoiLai(){var p=PH;if(!p||p.ket||!p.rot||!p.setupChuoi)return;p.rot=false;phongMoLai(p);}   /* chủ rớt mạng rồi nối lại (tab còn sống, trận vẫn chạy): máy chủ đã xoá phòng → dựng lại đúng phòng cũ, snap/ev ghi tiếp */
function phongStat(){var p=PH;if(!p||!p.nb)return null;var sec=Math.max(1,(Date.now()-p.nb.t0)/1000);return{giay:Math.round(sec),snapB_s:Math.round(p.nb.s/sec),evB_s:Math.round(p.nb.e/sec),tongB_s:Math.round((p.nb.s+p.nb.e)/sec),snap_s:Math.round(p.nb.n/sec*10)/10};}   /* số liệu băng thông phòng (mỗi khách tải ≈ tongB_s). Gõ TTGDOI.room.stat() trong console, hoặc đặt window.TTG_PHONG_DEBUG=1 để tự in mỗi 10s */
function phongNhip(){var p=PH;if(!p)return;
  if(root.TTG_PHONG_DEBUG&&p.nb&&Date.now()-(p.tLog||0)>=10000){p.tLog=Date.now();console.log('[thap-phong] băng thông',phongStat());}if(p.dongLuc&&Date.now()>=p.dongLuc){phongDong();return;}
  if(p.kiemLai&&Date.now()>=p.kiemLai){p.kiemLai=0;try{p.ref.child('rid').once('value').then(function(sn){if(PH===p&&!p.ket&&sn.val()!==p.rid)phongMoLai(p);}).catch(function(){});}catch(e){}}   /* onDisconnect cũ có thể chạy muộn sau khi ghi lại: kiểm tra lần nữa */
  phongXa(p,false);}
function phongKet(obj,giu){   /* kết thúc trận: xả hết hàng + ghi end, rồi tự đóng phòng sau 'giu' ms để khách kịp nhận */
  var p=PH;if(!p||p.ket)return false;
  try{var c=JSON.stringify(obj||{});if(c.length>RC.max.end){phongLoi(p,'end quá lớn',c.length+' ký tự');c='{}';}
    p.ket=true;p.dongLuc=Date.now()+(giu==null?RC.giuSauEnd:giu);phongXa(p,true,c);return true;}catch(e){phongLoi(p,'kết thúc',e);return false;}}
function phongDong(){   /* xoá phòng ngay (hủy trận / hết hạn chờ sau end) */
  var p=PH;if(!p)return;PH=null;if(p.nhip)clearInterval(p.nhip);
  try{p.ref.remove().then(function(){if(!PH)p.ref.onDisconnect().cancel().catch(function(){});}).catch(function(e){phongLoi(p,'đóng phòng',e);});}catch(e){phongLoi(p,'đóng phòng',e);}}
/* khách nghe phòng của chủ. cb(loai,duLieu): 'setup' obj | 'ev' mảng sự kiện | 'snap' obj | 'end' obj | 'mat' {daKet} (phòng biến mất) | 'loi' Error.
   rid (tuỳ chọn) = chỉ nhận đúng phòng này, tránh vớ phải phòng trận trước còn chờ đóng. Trả hàm huỷ nghe, hoặc null. */
function phongNghe(hostUid,cb,rid){
  if(!FBR||!hostUid)return null;
  var ref=FBR.ref('thapRoom/'+hostUid),cur=null,daSnap=null,daEnd=false,thay={},huy=false,nghe={};
  function goi(l,d){if(huy)return;try{cb(l,d);}catch(e){console.warn('[thap-phong] xử lý '+l+':',e);}}
  function giai(c,l){try{return JSON.parse(c);}catch(e){phongLoi(nghe,'đọc '+l,e);return null;}}
  function mat(){if(cur!==null){var k=daEnd;cur=null;goi('mat',{daKet:k});}}
  function f(sn){
    var v=sn.val();
    if(!v||!v.rid||!v.setup||(rid&&v.rid!==rid)){mat();return;}
    var moi=v.rid!==cur;
    if(moi){var st0=giai(v.setup,'setup');if(!st0)return;cur=v.rid;daSnap=null;daEnd=false;thay={};goi('setup',st0);}
    var ev=v.ev||{},nay=gioMayChu(),han=moi?RC.evVaoMuon:RC.evCu,ds=[],giu={};
    Object.keys(ev).sort().forEach(function(k){giu[k]=1;if(thay[k])return;var x=ev[k];if(!x||!x.d||(x.t&&nay-x.t>han))return;var a=giai(x.d,'sự kiện');if(a)ds=ds.concat(a);});
    thay=giu;if(ds.length)goi('ev',ds);
    if(v.snap&&v.snap!==daSnap){daSnap=v.snap;var sp=giai(v.snap,'snap');if(sp)goi('snap',sp);}
    if(v.end&&!daEnd){var en=giai(v.end,'end');if(en){daEnd=true;goi('end',en);}}}
  try{ref.on('value',f,function(e){phongLoi(nghe,'nghe phòng',e);goi('loi',e);});}catch(e){phongLoi(nghe,'nghe phòng',e);return null;}
  return function(){huy=true;try{ref.off('value',f);}catch(e){}};}
/* mở phòng cho trận đội đang vào (gọi ngay sau vaoTran() ở bat19). setup = slots đã dựng + dữ liệu trận index.html (TTGTMSETUP). Quá cỡ thì gửi bản gọn. */
/* ===== [Trận đội online · Bước 4] KHÁCH: xem trận của chủ nhóm (chế độ gương). 118 lo phần mạng + 5 ô (MIR.slots cho dSlots/on); index.html (TTGMIR) lo st/BATTLE + hình. =====
   Luồng: tin `start` (có rid) -> miroVao -> nghe thapRoom/{chủ} -> setup: TTGMIR.vao (dựng cảnh trận giả, st.mirror) -> snap/ev đẩy vào TTGMIR -> end: hiện Thắng/Thua rồi thoát về sảnh (miroDong). */
function dongTrenGuong(){   /* vào cảnh gương: dọn mọi giao diện Tháp/bảng/lời mời đang che màn chiến đấu */
  try{dong();}catch(e){}try{dongPopup();}catch(e){}
  if(INVO){try{INVO.remove();}catch(e){}INVO=null;}
  try{if(bg)bg.classList.remove('on');}catch(e){}
  if(GBAR)GBAR.style.display='none';}
function tongKetKhach(m,bx){   /* bảng thưởng riêng của khách (đã tung ở máy khách) */
  var T=m.T,has=T.exp||T.tt||Object.keys(T.it).length;
  popup({tit:'Đã hạ '+((m.d&&m.d.ten)||'boss')+'!',html:(bx||'')+(has?'<p>Phần thưởng đã nhận'+(T.exp?' · +'+T.exp+' EXP'+(T.lv?' (Lv '+T.lv+')':''):'')+'</p><div class="r">'+dsThuong(T)+'</div>':'<p>Chưa nhận được gì</p>'),
    nut:[{t:'OK',pri:1,cb:function(){if(GUEST&&GUEST.doi)doiKhach();}}]});}
function guestThuong(m){   /* khách tự tung thưởng ở máy mình khi boss chết (bảng rớt như chủ, may mắn riêng, KHÔNG dựa sát thương) */
  try{var su=m.d||{},en=su.b&&su.b.enemy,sn=snapMinh(),T={exp:0,tt:0,lv:0,it:{}};if(!en)return;
    thuong({id:su.boss,ten:su.ten,boss:true,than:!!su.than,h:'than'},en,{player:(sn&&sn.model)||su.b.player,playerStats:(sn&&sn.st)||{}},T);m.T=T;}
  catch(e){console.warn('[thap-phong] thưởng khách:',e);}}
function miroDong(lyDo){var m=MIR;if(!m)return;var bx='';try{bx=bxhHtml();}catch(e){}   /* bảng sát thương cần MIR.slots nên lấy trước khi xóa MIR */
  MIR=null;m.dong=true;clearTimeout(m.tt);clearTimeout(m.tv);if(m.matI){clearInterval(m.matI);m.matI=0;}try{if(m.huy)m.huy();}catch(e){}
  try{if(root.TTGMIR&&TTGMIR.dong)TTGMIR.dong();}catch(e){console.warn('[thap-phong] đóng gương:',e);}
  if(lyDo)toast(lyDo,3000);
  setTimeout(function(){if(MIR||R||LOBBY)return;
    thanhGuest();
    if(m.T&&m.thang)tongKetKhach(m,bx);else if(GUEST&&GUEST.doi)doiKhach();},400);}   /* trận xong: khách ở lại đội, về bảng Lập đội */
function miroVao(hid,rid){
  if(MIR||R||!rid||!root.TTGMIR||!TTGMIR.vao)return false;
  if(!FBR){toast('Chưa kết nối máy chủ phòng trận');return false;}
  var m={host:hid,rid:rid,slots:[],huy:null,vao:false,dong:false,tt:0,tv:0};MIR=m;
  m.tv=setTimeout(function(){if(MIR===m&&!m.vao)miroDong('Không kết nối được phòng trận của chủ nhóm');},9000);   /* chờ setup tối đa 9s */
  m.huy=phongNghe(hid,function(l,d){
    if(MIR!==m)return;
    if(m.matI&&l!=='mat'&&l!=='loi'){clearInterval(m.matI);m.matI=0;toast('Chủ nhóm đã kết nối lại',2000);}   /* phòng trở lại trong thời gian chờ */
    if(l==='setup'){if(m.vao)return;m.slots=(d&&d.slots)||[];
      if(veTong()<1){var gh=GUEST&&GUEST.host;if(gh)gui({k:'leave',to:gh});GUEST=null;dongDoiKhach();miroDong('Bạn đã hết vé nên không thể vào trận · đã rời đội');return;}   /* hiếm: hết vé giữa lúc chủ kiểm tra và lúc bắt đầu → không xem, rời đội */
      var off=(+d.H0||0)-phongH0(),ok=false;dongTrenGuong();try{ok=TTGMIR.vao(d,off);}catch(e){phongLoi(null,'vào gương',e);}
      if(!ok){miroDong('Không vào được trận của chủ nhóm (đang có trận khác?)');return;}
      m.vao=true;m.d=d;clearTimeout(m.tv);
      truVe();m.ve=1;try{capNhat();}catch(e){}toast('Đã trừ 1 Vé Tháp',2000);}   /* khách tự trừ vé của mình khi vào trận (chủ trừ ở bat19) */
    else if(!m.vao)return;
    else if(l==='snap'){var so=snapGiai(m,d);if(so)TTGMIR.snap(so);}
    else if(l==='ev')TTGMIR.ev(d);
    else if(l==='end'){TTGMIR.end(d);m.thang=!!(d&&d.thang)&&!(d&&d.hoa);if(d&&d.afk&&d.afk.indexOf(TID)>=0){m.afk=1;toast('Bạn bị tính AFK (mất kết nối quá lâu) nên không nhận thưởng',4000);}if(m.thang&&m.ve&&!m.tg&&!m.afk){m.tg=1;guestThuong(m);}clearTimeout(m.tt);m.tt=setTimeout(function(){if(MIR===m)miroDong();},CFG.miroThoat||2800);}   /* chữ Thắng/Thua ~1,2s (như chủ) rồi thoát */
    else if(l==='mat'){if(!(d&&d.daKet)&&!m.matI){var nn=0;toast('Chủ nhóm mất kết nối · chờ kết nối lại (tối đa 90 giây)',3500);
        m.matI=setInterval(function(){if(MIR!==m){clearInterval(m.matI);m.matI=0;return;}nn++;if(nn<3){toast('Vẫn chờ chủ nhóm kết nối lại ('+nn+'/3)',2500);return;}
          clearInterval(m.matI);m.matI=0;if(m.ve&&!m.tg){m.ve=0;try{addVe(1);}catch(e){}}miroDong('Chủ nhóm mất kết nối quá lâu'+(m.ve===0?' · đã hoàn 1 vé':''));},30000);}}   /* chủ rớt mạng: chờ 3 lần x 30s, trận vẫn chạy ở máy chủ nhóm; quá hạn thì khách thoát cảnh xem (hoàn vé) */   /* phòng biến mất giữa trận (Bước 6 sẽ chốt hoàn vé) */
  },rid);
  if(m.dong&&m.huy){try{m.huy();}catch(e){}}
  if(!m.huy&&!m.dong){miroDong('Không nghe được phòng trận');return false;}
  return true;}
function gonThu(m){if(!m)return m;var r={},k,K=['id','tien','bac','taiSinh','bt','kn','lv','ten','variant','hienBac','anBac','boss','than','thap','source','vung','hiem','btg','stats'];for(k=0;k<K.length;k++)if(m[K[k]]!==undefined)r[K[k]]=m[K[k]];return r;}
function moPhongDoi(){
  try{var S=root.TTGTMSETUP?TTGTMSETUP():null,d=R.ds[R.i],c=null,o={v:1,k:R.k,boss:d.id,ten:d.ten,than:!!d.than,slots:R.doi.slots.map(function(x){var y=Object.assign({},x);delete y.bg;return y;}),b:S};
    try{c=JSON.stringify(o);}catch(e){}
    if(!c||c.length>RC.max.setup-500){if(S)o.b={player:gonThu(S.player),ps:S.ps,enemy:gonThu(S.enemy),es:S.es,mx:S.mx,mtCfg:S.mtCfg};o.slots=o.slots.map(function(x){var y=Object.assign({},x);y.model=gonThu(x.model);return y;});o.gon=1;}
    var rid=phongMo(o);if(rid)R.rid=rid;return rid;}catch(e){phongLoi(null,'mở phòng trận',e);return null;}}
var ROOM={mo:phongMo,snap:phongGhiSnap,ev:phongPushEv,ket:phongKet,dong:phongDong,stat:phongStat,nghe:phongNghe,h0:phongH0,dangMo:function(){return !!(PH&&!PH.ket);}};
/* ---------- TRẬN ĐỘI (Bước 3a: BỐ CỤC). index.html gọi TM()/TTGDOI khi trận Tháp có R.doi. Engine vẫn là 1 đánh 1: slot 1 (thú đang ra trận) đánh boss thật,
   4 bot chỉ đứng (luật đánh nhiều người ở 3b). Boss đứng giữa phía trên, 5 người một hàng dưới; thu nhỏ hết, HUD nhỏ trên đầu từng người.
   Thanh máu: boss đỏ, bạn xanh lá (mặc định), đồng đội cam-vàng. Chữ VS nhỏ ở giữa boss và hàng người. Chỉnh bố cục ở CFG.doiTran. ---------- */
CFG.doiTran={
  boss:{sc:.85,gyR:.484,w:170,hudY:4},            /* sc = tỉ lệ vẽ boss; gyR = chân boss ở H*gyR; w = bề ngang HUD boss; hudY = cách mép trên */
  pl:{sc:.5,tren:30,nick:0,xs:[.1,.3,.5,.7,.9],hudW:140,hudGap:21,petLech:35,nvLech:46,dy:28},   /* sc = tỉ lệ vẽ người+thú; xs = tâm 5 bệ theo bề ngang; petLech/nvLech: thú lệch phải / nhân vật lệch trái so với tâm bệ; tren = chiều cao huy hiệu biến thể trên đầu thú (điểm game, nhân với sc), nick = chỗ chừa cho biệt danh; khung HUD nằm TRÊN cả 2 · dy = hạ cả hàng 5 người xuống bấy nhiêu điểm (tự giới hạn để bệ không tràn đáy màn) */
  vs:{rong:52,cao:34},                         /* rong = bề rộng khe cho chữ VS (tự co chữ); cao = chiều cao chữ VS, để đặt VS ngay trên hàng khung của 5 người */
  bot:{c1:'#ffb347',c2:'#c2641a'}                /* màu thanh máu đồng đội */
};
var GC={k:'',v:null};
function dGeo(E){
  var C=CFG.doiTran,dy=Math.max(0,Math.min(C.pl.dy||0,E.H-E.gy-30)),key=[E.W,E.H,E.I.l,E.I.r,E.gy,dy].join(',');if(GC.k===key)return GC.v;
  var fw=E.W-E.I.l-E.I.r,bx=[],i,sp=C.pl.sc,bX=E.I.l+fw/2;
  for(i=0;i<5;i++)bx.push(E.I.l+fw*C.pl.xs[i]);
  var v={sc:{me:sp,en:C.boss.sc},bx:bx,bossX:bX,x:{me:Math.round(bx[0]+C.pl.petLech*sp),en:Math.round(bX)},gy:{me:E.gy+dy,en:Math.round(E.H*C.boss.gyR)}};
  GC={k:key,v:v};return v;}
function dRatio(){return(root.TTGHUD&&TTGHUD.ratio)||.298;}
function dSlots(){return(R&&R.doi&&R.doi.slots)||(MIR&&MIR.slots)||[];}   /* khách xem gương (Bước 4): 5 ô lấy từ setup của chủ */
function dPed(c,ts,E,x,y,sc,loai){c.save();c.translate(x,y);c.scale(sc,sc);try{if(root.TTGBE)TTGBE.draw(c,ts,{be:[{x:0,loai:loai}],y:3,m:(E.HD?E.K:1)*sc,bg:E.bg});}catch(e){}c.restore();}
function dBe(c,ts,E){var G=dGeo(E),i;for(i=0;i<5;i++)if(!(dSlots()[i]&&dSlots()[i].vacant))dPed(c,ts,E,G.bx[i],G.gy.me-E.lift,G.sc.me,'lon');dPed(c,ts,E,G.bossX,G.gy.en-E.lift,G.sc.en,'nho');}
function dChars(c,ts,E){   /* 5 nhân vật (dáng đứng chờ như trong trận) + biệt danh nổi sát đỉnh đầu, vẽ bằng TTGDHDAU.ten y như trận thường (84b-nhan-vat-sanh.js: đỉnh đầu ~.075 ảnh, gap 2); trong trận không hiện danh hiệu */
  var G=dGeo(E),C=CFG.doiTran,sc=G.sc.me,D5=dSlots(),i,r,im,kk=CFG.doi.nvCo,iw,nx,fy,fs=Math.max(8,kk*.1*sc);
  for(i=0;i<5;i++){r=D5[i];if(!r||r.vacant)continue;nx=G.bx[i]-C.pl.nvLech*sc;fy=G.gy.me-E.lift+7*sc;
    try{im=anhNv(r);if(im){iw=im.naturalWidth||512;c.save();c.translate(nx,fy);c.scale(sc,sc);c.fillStyle='rgba(0,0,0,.28)';c.beginPath();c.ellipse(0,-1,kk*.22,kk*.05,0,0,Math.PI*2);c.fill();c.imageSmoothingEnabled=true;c.drawImage(im,0,0,iw,512,-kk/2,kk*.03-kk,kk*iw/512,kk);c.restore();}}catch(e){}
    try{if(root.TTGDHDAU&&TTGDHDAU.ten)TTGDHDAU.ten(c,nx,fy+sc*(kk*.03-kk*(1-.075)),fs,2*sc,r.ten||'');}catch(e){}}}
function dBotStat(i,ps){   /* chỉ số THẬT của thú bot i (cùng công thức TTGCS.tinh như thú người chơi); lỗi thì mượn chỉ số người chơi để trận vẫn chạy */
  var r=dSlots()[i],m=r&&r.model,T=root.TTGCS;if(!m)return null;if(r.st)return r.st;
  try{if(T&&T.tinh){var x=T.tinh({id:m.id,lv:r.lv||1,tien:m.tien||1,bac:m.bac||'C',boss:false},{mod:[]});if(x&&x.hp>0&&x.tc>0)return(r.st=x);}}catch(e){}
  return ps?(r.st=Object.assign({},ps)):null;}
var BOT_SACH=['sach-bang-son-ap-dinh','sach-suong-nuot','sach-con-bang-trien-si','sach-vu-xa-trien','sach-thien-loi-giang','sach-nguyet-thuc-nuot','sach-thuy-long-pha-nguyet','sach-viem-long-pha-nhat','sach-van-moc-hoi-xuan'];
function dBotThat(i){var r=dSlots()[i];return !!(r&&(r.ban||r.loai==='ban'||r.tid));}   /* ô của NGƯỜI CHƠI THẬT (khách trong đội): không gán sách của bot, họ chỉ dùng sách của chính họ */
function dBotSach(i,he){var T=root.TTGCS,k,j,hs=Array.isArray(he)?he:(he?[he]:[]);if(dBotThat(i))return null;   /* he = mảng hệ (heOf trả mảng): trước đây so k.he===he (chuỗi với mảng) luôn sai nên ô 1 luôn rơi về Băng Sơn Áp Đỉnh */   /* bot chưa có kho sách: gán 1 sách kỹ năng cùng hệ với thú của nó (không có thì xoay vòng) để dùng kỹ năng như người chơi */
  try{for(j=0;j<BOT_SACH.length;j++){k=T.sachKyNang(BOT_SACH[j]);if(k&&k.he&&hs.indexOf(k.he)>=0)return BOT_SACH[j];}}catch(e){}
  return BOT_SACH[(i-1)%BOT_SACH.length];}
function dBotPos(i,E){var G=dGeo(E),C=CFG.doiTran;return{x:Math.round(G.bx[i]+C.pl.petLech*G.sc.me),y:G.gy.me-E.lift,sc:G.sc.me};}
/* ---------- BẢNG SÁT THƯƠNG (góc trên phải trận đội): tổng sát thương mỗi người đã gây lên boss; thưởng KHÔNG dựa vào bảng này (ai cũng như ai, theo vận may) ---------- */
var DMG=null;
function dSetDmg(a){DMG=a;}
function dBxh(){var D5=dSlots(),r=[],i,x;if(!DMG)return r;for(i=0;i<5;i++){x=D5[i];if(x&&x.vacant)continue;r.push({i:i,ten:(x&&x.ten)||('Bot '+i),d:DMG[i]||0});}r.sort(function(a,b){return b.d-a.d;});return r;}
function sNum(n){n=Math.round(n||0);return n>=1e6?(n/1e6).toFixed(2)+'M':n>=1e4?(n/1e3).toFixed(1)+'K':String(n);}
function dDmg(c,ts,E){var L=dBxh();if(!L.length)return;var pw=128,rh=12,ph=16+L.length*rh,x=E.W-E.I.r-pw-4,y=4,mx=Math.max(1,L[0].d),i,r,yy,bw;
  c.save();c.fillStyle='rgba(6,10,30,.72)';c.strokeStyle='rgba(140,170,255,.55)';c.lineWidth=1;c.beginPath();c.rect(x,y,pw,ph);c.fill();c.stroke();
  c.font='700 8px "Noto Serif",Georgia,serif';c.textBaseline='middle';c.textAlign='left';c.fillStyle='#ffe9a0';c.fillText('Sát thương',x+5,y+8);
  for(i=0;i<L.length;i++){r=L[i];yy=y+16+i*rh;bw=Math.round((pw-8)*r.d/mx);c.fillStyle=r.i===0?'rgba(255,200,80,.30)':'rgba(120,160,255,.22)';c.fillRect(x+4,yy+1,bw,rh-2);
   c.font='600 7.5px "Noto Serif",Georgia,serif';c.fillStyle=r.i===0?'#ffe08a':'#dbe8ff';c.textAlign='left';c.fillText((i+1)+'. '+(r.ten.length>9?r.ten.slice(0,9)+'…':r.ten),x+6,yy+rh/2);c.textAlign='right';c.fillText(sNum(r.d),x+pw-5,yy+rh/2);}
  c.restore();}
function bxhHtml(){var L=dBxh();if(!L.length)return '';return '<p class="sm">Bảng sát thương</p>'+L.map(function(r,i){return '<p class="sm">'+(i+1)+'. '+esc(r.ten)+' — '+sNum(r.d)+'</p>';}).join('');}
function dBots(c,ts,E){   /* 4 thú bot đứng yên (cùng cách vẽ như ô Lập đội / trận) */
  var G=dGeo(E),C=CFG.doiTran,sc=G.sc.me,D5=dSlots(),i,r,m,x,y,b,bob,rk,ln;
  for(i=1;i<5;i++){r=D5[i];m=r&&r.model;if(!m||!root.THU_MOI)continue;x=G.bx[i]+C.pl.petLech*sc;y=G.gy.me-E.lift;b=m.tien||1;bob=Math.round(Math.sin(ts/380+i)*2);rk=m.bac||'C';ln=m.taiSinh|0;var BB=E.B&&E.B[i],dead=BB&&BB.hp<=0,bfx=E.bf?E.bf(i,ts):null;if(dead)bob=0;if(bfx){x+=bfx.dx;y+=bfx.dy;}
    if(!(root.TTGBAO&&TTGBAO.RKC&&TTGBAO.RKC[rk]))rk='C';
    try{c.save();if(dead)c.globalAlpha=.35;c.translate(x,y);c.scale(sc,sc);c.fillStyle='rgba(0,0,10,.3)';c.beginPath();c.ellipse(0,0,34,5,0,0,6.2832);c.fill();
      if(root.TTGRUNE)TTGRUNE.ring(c,rk,0,0,ts,'sau',1);if(root.TTGSEN)TTGSEN.draw(c,ln,0,0,ts,128,'sau',1);
      c.save();c.scale(-1,1);THU_MOI.setFrame(192);THU_MOI.draw(c,m.id,b,0,bob,128,false,m);c.restore();
      if(m.bt&&root.TTGBT&&TTGBT.veHuyHieuDau)TTGBT.veHuyHieuDau(c,m,0,bob,128,m.id,b);
      if(root.TTGRUNE)TTGRUNE.ring(c,rk,0,0,ts,'truoc',1);if(root.TTGSEN)TTGSEN.draw(c,ln,0,0,ts,128,'truoc',1);c.restore();}catch(e){try{c.restore();}catch(e2){}}}}
function dHudPos(w,E){
  var G=dGeo(E),C=CFG.doiTran,hw,hh,i=0;
  if(w==='en'){hw=C.boss.w;return{x:Math.round(G.bossX-hw/2),y:E.I.t+C.boss.hudY,w:hw};}
  if(typeof w==='number')i=w;hw=C.pl.hudW;hh=hw*dRatio();
  var o={x:Math.round(G.bx[i]-hw/2),y:Math.round(G.gy.me-E.lift-128*G.sc.me-C.pl.tren*G.sc.me-C.pl.nick-C.pl.hudGap-hh),w:hw};
  if(i>0){o.c1=C.bot.c1;o.c2=C.bot.c2;}return o;}
function dBotHud(c,ts,E,TD){   /* HUD 4 đồng đội (tạm: máu đầy, bot chưa đánh). Khung UI: ai nấy dùng khung của mình, đồng đội luôn dùng khung mặc định (KHÔNG mượn khung UI đang mặc của người chơi) */
  var D5=dSlots(),i,r,m,pos,hp=(E.PS&&E.PS.hp)||100,sp=E.P&&E.P.td,T=root.TTGCS,K=root.TTGKHUNG,ke=K&&K.equipped;
  if(!root.TTGHUD||!TTGHUD.ready())return;
  if(K)K.equipped=function(){return null;};
  try{for(i=1;i<5;i++){r=D5[i];m=r&&r.model;if(!m)continue;pos=dHudPos(i,E);
    try{var sp0=root.THU_MOI&&THU_MOI.byId[m.id];
      var BB=E.B&&E.B[i],bs=BB&&BB.s;TTGHUD.draw(c,{x:pos.x,y:pos.y,w:pos.w,c1:pos.c1,c2:pos.c2,rank:(root.TTGBAO&&TTGBAO.RKC&&TTGBAO.RKC[m.bac])?m.bac:'C',name:(r.ten||'Bot')+' · '+((sp0&&sp0.ten)||''),hiem:(T&&T.doHiem?T.doHiem(m.id):null),bac:m.tien||1,lv:r.lv||1,he:E.heOf(m),hp:BB?BB.hp:hp,hpMax:BB?BB.max:hp,sh:BB?BB.shMe:0,shMax:BB?BB.shMax:0,td:bs?bs.td:((TD&&TD.me)||0),tdMax:(TD&&TD.max)||0,gauge:BB?Math.min(1,BB.g):0});}catch(e){}}}finally{if(K)K.equipped=ke;}}
function dVs(E){var G=dGeo(E),C=CFG.doiTran,top=dHudPos(0,E).y;return{x0:G.bossX-C.vs.rong/2,x1:G.bossX+C.vs.rong/2,y:Math.round(Math.min(G.gy.en+C.vs.cao/2+4,top-C.vs.cao/2-2))};}   /* VS nằm ngay TRÊN hàng khung thông tin của 5 người (không đè khung người số 3), đè lên phần chân boss */
root.TTGDOI={room:ROOM,on:function(){return !!((R&&R.doi)||MIR);},geo:dGeo,drawBe:dBe,drawChars:dChars,drawBots:dBots,hudPos:dHudPos,drawBotHud:dBotHud,setDmg:dSetDmg,drawDmg:dDmg,botStat:dBotStat,botPos:dBotPos,botSach:dBotSach,botThat:dBotThat,botModel:function(i){var r=dSlots()[i];return r&&r.model;},vsPos:dVs,CFG:CFG.doiTran};

function xacNhan19(id){
  var b=thanList().filter(function(x){return String(x.id)===String(id);})[0];if(!b)return;
  popup({tit:'Thách đấu '+b.ten,cls:'ct',html:'<p class="big">Thách đấu <b>'+esc(b.ten)+'</b>?</p><p>Quái cấp <b>'+CFG.capThan+'</b> · 1 trận 1 vs 1 · tốn <b>1 vé</b> dù thắng hay thua · '+veTxt()+'</p>'+chiTietThuong(19,b),
    nut:[{t:'Lập đội',pri:1,cb:function(){lapDoi(b);}},{t:'Thôi'}]});}
function xacNhan(k){
  var c=capTang(k),ds=danhSach(k),bs=ds&&ds[ds.length-1];
  popup({tit:'Leo tầng '+k,cls:'ct',html:'<p class="big">Leo tầng <b>'+k+'</b>?</p><p>Quái cấp <b>'+c[0]+'–'+c[1]+'</b> · 10 trận (9 thú + boss'+(bs?' '+esc(bs.ten):'')+') · tốn <b>1 vé</b> dù thắng hay thua · '+veTxt()+'</p>'+chiTietThuong(k),
    nut:[{t:'Leo',pri:1,cb:function(){bat(k);}},{t:'Thôi'}]});}
function tongKet(r,lyDo){   /* bảng tổng kết sau khi xong tầng / thua: thắng là thắng, thua là thua, không ghi tỉ số */
  var T=r.tong,tit=r.dac?(lyDo==='xong'?'Đã hạ '+r.ds[0].ten+'!':'Thua '+r.ds[0].ten):(lyDo==='xong'?'Hoàn thành tầng '+r.k+'!':'Dừng ở trận '+(r.i+1)+'/'+r.ds.length);
  var has=T.exp||T.tt||Object.keys(T.it).length;
  popup({tit:tit,html:(lyDo==='xong'&&!r.dac&&S.mo>r.k?'<p class="big">Mở tầng '+S.mo+'</p>':'')+
    (T.bxh||'')+(has?'<p>Phần thưởng đã nhận'+(T.exp?' · +'+T.exp+' EXP'+(T.lv?' (Lv '+T.lv+')':''):'')+'</p><div class="r">'+dsThuong(T)+'</div>':'<p>Chưa nhận được gì</p>'),
    nut:[{t:'OK',pri:1,cb:function(){open();if(r.doi&&r.lb&&D.bat)lapDoi(r.lb,true);}}]});}   /* trận đội xong: ở lại phòng (cùng đội), bấm Mời/Vào trận tiếp */

/* ---------- màn Tháp ---------- */
var SEL={k:0,b:null},TXT={mo:'Đang mở',qua:'Đã qua',khoa:'Khóa',sapra:'Sắp ra mắt'},GLY={mo:'',qua:'✓',khoa:'🔒',sapra:'…'};
function css(){
  if(document.getElementById('thap-css'))return;var s=document.createElement('style');s.id='thap-css';var u='calc(var(--u)*';
  s.textContent=[
  '.tp{position:fixed;inset:0;z-index:60;display:none;align-items:center;justify-content:center;background:rgba(3,4,18,.82);font-family:"Noto Serif","Palatino Linotype",Georgia,serif;color:#ffe9a8;-webkit-tap-highlight-color:transparent}.tp.on{display:flex}',
  '.tp-pp{z-index:70}',
  '.bgi{position:absolute;left:0;top:0;width:100%;height:100%;background-repeat:no-repeat;pointer-events:none}',
  /* khung chính */
  '.tp-fr{position:relative;width:min(98vw,calc(96vh*'+CFG.ui.nen.W+'/'+CFG.ui.nen.H+'));aspect-ratio:'+CFG.ui.nen.W+'/'+CFG.ui.nen.H+';background:url('+url('nen')+') 0 0/100% 100% no-repeat;--u:1px;animation:tp-in .18s ease-out;overflow:hidden}',
  '@keyframes tp-in{from{opacity:0;transform:scale(.96)}to{opacity:1;transform:none}}',
  '.tp-fr>*{position:absolute;box-sizing:border-box}',
  '.tp-x{padding:0;border:'+u+'3) solid #d4a63a;border-radius:50%;background:rgba(20,12,4,.8);color:#ffe9a8;font:700 '+u+'36) serif;cursor:pointer;touch-action:manipulation}.tp-x:active{box-shadow:0 0 '+u+'20) rgba(255,224,102,.8)}',
  '.tp-ti{display:flex;align-items:center;justify-content:center;font-weight:800;font-size:'+u+'40);letter-spacing:'+u+'2);color:#ffe27a;white-space:nowrap;pointer-events:none;text-shadow:0 0 '+u+'8) #000,'+u+'2) '+u+'2) 0 #2a1500}',
  '.tp-vq{display:flex;align-items:center;justify-content:center;gap:'+u+'10);font-weight:800;font-size:'+u+'32);color:#ffe9a8;pointer-events:none;text-shadow:'+u+'2) '+u+'2) 0 #1a0d00}',
  '.tp-vi{position:relative;flex:none;height:'+u+'62);margin:'+u+'-6) 0}.tp-vi img{height:100%;width:auto;display:block}.tp-vi i{display:none;font-style:normal;font-size:'+u+'40)}',
  '.no-ve .tp-vi img{display:none}.no-ve .tp-vi i{display:block}',
  /* lưới tầng */
  '.tp-lu{display:grid;grid-template-columns:repeat('+CFG.ui.luoi.cot+',1fr);grid-template-rows:repeat(2,1fr);gap:'+u+CFG.ui.luoi.gap+')}',
  '.tp-o{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:0;border:'+u+'3) solid #6b5220;border-radius:'+u+'12);background:rgba(36,26,12,.72);color:#ffe9a8;font-family:inherit;cursor:pointer;touch-action:manipulation}',
  '.tp-o b{font-size:'+u+'44);line-height:1}.tp-o s{text-decoration:none;font-size:'+u+'24);line-height:1;margin-top:'+u+'4);min-height:'+u+'24)}',
  '.tp-o.mo{border-color:#ffd24a;background:rgba(80,56,14,.82);box-shadow:inset 0 0 '+u+'16) rgba(255,210,74,.35)}',
  '.tp-o.qua{border-color:#7bd88f}.tp-o.qua s{color:#7bd88f}',
  '.tp-o.khoa,.tp-o.sapra{opacity:.55}',
  '.tp-o.sel{border-color:#fff2b0;box-shadow:0 0 '+u+'20) #ffd24a,inset 0 0 '+u+'20) rgba(255,224,102,.5);opacity:1;z-index:2}',
  '.tp-o:active{filter:brightness(1.3)}',
  /* banner tầng 19 */
  '.tp-t19{aspect-ratio:var(--ar);cursor:pointer}.tp-t19>*{position:absolute;box-sizing:border-box}',
  '.tp-t19.sel .bgi{filter:drop-shadow(0 0 '+u+'10) #ffd24a)}',
  '.tp-t19n{display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;line-height:1.2;pointer-events:none;text-shadow:'+u+'2) '+u+'2) 0 #1a0600,0 0 '+u+'6) #000}',
  '.tp-t19n b{font-size:'+u+'30);color:#ffd24a}.tp-t19n small{font-size:'+u+'22);color:#ffe9a8;opacity:.9}',
  '.tp-bo{padding:0;border:'+u+'3) solid transparent;border-radius:'+u+'8);background:rgba(0,0,0,.25);overflow:hidden;cursor:pointer;touch-action:manipulation;display:flex;align-items:center;justify-content:center;color:#ffe9a8;font:700 '+u+'20) serif}',
  '.tp-bo img{width:100%;height:100%;object-fit:contain;display:block;pointer-events:none}',
  '.tp-bo.sel{border-color:#fff2b0;box-shadow:0 0 '+u+'14) #ffd24a,inset 0 0 '+u+'12) rgba(255,224,102,.55)}',
  '.tp-bo:active{filter:brightness(1.3)}',
  /* khung phải: chi tiết */
  '.tp-ct{padding:'+u+'10) '+u+'16);display:flex;flex-direction:column;gap:'+u+'7);overflow:hidden;font-size:'+u+'28);line-height:1.3;pointer-events:none}',
  '.tp-ct h3{margin:0;font-size:'+u+'38);line-height:1.15;color:#ffd24a;text-shadow:'+u+'2) '+u+'2) 0 #1a0d00}',
  '.tp-ct .st{font-size:'+u+'26);font-weight:700}.tp-ct .st.mo{color:#ffd24a}.tp-ct .st.qua{color:#7bd88f}.tp-ct .st.khoa,.tp-ct .st.sapra{color:#c9a979}',
  '.tp-ct b{color:#ffe27a}.tp-ct .sm{font-size:'+u+'24);opacity:.85}',
  /* nút leo */
  '.tp-nl,.tp-nb{position:absolute;padding:0;border:0;background:transparent;cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent}',
  '.tp-nl span,.tp-nb span{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-weight:800;color:#fff3c4;white-space:nowrap;pointer-events:none;text-shadow:0 0 '+u+'6) #4a0000,'+u+'2) '+u+'2) 0 #4a0000}',
  '.tp-nl span{font-size:'+u+'42);letter-spacing:'+u+'1)}',
  '.tp-nl:active,.tp-nb:active{filter:brightness(1.25)}',
  '.tp-nl.off .bgi,.tp-nl.off span{filter:grayscale(.85) brightness(.75)}',
  '.tp-nl.off{cursor:not-allowed}',
  /* popup */
  '.tp-pf{position:relative;width:min(94vw,calc(90vh*'+tiLe(CFG.ui.bang)+'),1000px);--u:1px;animation:tp-in .16s ease-out}',
  '.tp-pf>*{position:absolute;box-sizing:border-box}',
  /* BẢNG LẬP ĐỘI: khung to + 5 ô lớn (nhân vật + thú trên bệ) */
  '.tp-pp.doi .tp-pf{width:min(98vw,calc(96vh*'+tiLe(CFG.ui.bang)+'),1900px)}',
  '.tp-pc.dt{justify-content:flex-start;align-items:stretch;text-align:center;gap:'+u+'4);padding:0 '+u+'2);overflow:hidden}',
  '.dt-g{flex:1;min-height:0;display:grid;grid-template-columns:repeat(5,1fr);gap:'+u+'8)}',
  '.dt-ft{flex:none;font-size:'+u+'20);line-height:1.1;opacity:.85;white-space:nowrap}',
  '.dc{position:relative;display:flex;flex-direction:column;min-width:0;min-height:0;border:'+u+'3) solid #6b5220;border-radius:'+u+'12);background-color:#140e08;background-size:cover;background-position:50% 65%;background-repeat:no-repeat;box-shadow:inset 0 0 '+u+'18) rgba(0,0,0,.6);overflow:hidden}',
  '.dc.tr{border-color:#ffd24a;box-shadow:0 0 '+u+'14) rgba(255,210,74,.65),inset 0 0 '+u+'20) rgba(255,210,74,.28)}',
  '.dc-nha{position:absolute;left:'+u+'5);top:'+u+'5);width:'+u+'42);height:'+u+'42);z-index:3;filter:drop-shadow(0 0 '+u+'6) rgba(255,196,31,.9)) drop-shadow('+u+'1) '+u+'2) 0 #3a2000)}',
  '.dc-top{flex:none;height:'+u+'92);display:flex;flex-direction:column;align-items:center;justify-content:flex-end;gap:'+u+'4);padding:'+u+'4) '+u+'6) '+u+'4)}',
  '.dc-dh{flex:1;min-height:0;width:100%;display:flex;align-items:flex-end;justify-content:center}.dc-dh img{max-width:92%;max-height:100%;object-fit:contain;display:block}',
  '.dc-tn{flex:none;max-width:100%;display:flex;align-items:center;justify-content:center;gap:'+u+'5);padding:'+u+'2) '+u+'10);border:'+u+'1.5) solid rgba(255,210,74,.55);border-radius:'+u+'14);background:rgba(8,6,14,.82);font-size:'+u+'22);font-weight:700;color:#fff2c0;white-space:nowrap}',
  '.dc-tn span{overflow:hidden;text-overflow:ellipsis;min-width:0}',
  '.dc.bot .dc-tn{color:#cfd6e6;border-color:rgba(160,175,205,.45)}',
  '.dc-lv{position:absolute;right:'+u+'6);bottom:'+u+'5);padding:0 '+u+'7);border:'+u+'1.5) solid rgba(255,210,74,.6);border-radius:'+u+'9);background:rgba(8,6,14,.78);color:#ffe27a;font-size:'+u+'16);font-weight:800;line-height:'+u+'21);pointer-events:none}',
  '.dc-e{align-items:center;justify-content:center;background:rgba(20,14,8,.85);border-style:dashed;cursor:pointer}.dc-add{font-size:'+u+'120);font-weight:300;line-height:1;color:rgba(255,226,122,.7)}',
  '.dc-mo{position:absolute;right:'+u+'6);top:'+u+'6);z-index:3;min-width:'+u+'44);height:'+u+'34);padding:0;border:'+u+'2) solid #8a6a28;border-radius:'+u+'9);background:rgba(8,6,14,.8);color:#ffe27a;font-size:'+u+'26);font-weight:800;line-height:1;cursor:pointer}',
  '.dc-menu{position:absolute;right:'+u+'6);top:'+u+'44);z-index:4}.dc-menu button{padding:'+u+'6) '+u+'14);border:'+u+'2) solid #b33;border-radius:'+u+'9);background:#2a0c0c;color:#ffb3a8;font-size:'+u+'22);font-weight:700;cursor:pointer;white-space:nowrap}',
  '.inv-p{display:flex;align-items:center;justify-content:space-between;gap:10px;width:100%;padding:6px 4px;font-size:15px}.inv-l.has{flex-direction:column;align-items:stretch;justify-content:flex-start;opacity:1;max-height:200px;overflow:auto}.inv-bt.sm{flex:none;padding:5px 14px;font-size:14px}.tp-gbar{position:fixed;left:50%;top:8px;transform:translateX(-50%);z-index:65;padding:6px 14px;border:2px solid #8a6a28;border-radius:10px;background:rgba(20,14,8,.92);color:#ffe9a8;font-size:14px;white-space:nowrap}.tp-gbar button{margin-left:8px;padding:3px 10px;border:2px solid #b33;border-radius:8px;background:#2a0c0c;color:#ffb3a8;font-weight:700;cursor:pointer}',
  '.tp-inv{z-index:80}.inv-b{width:min(86vw,420px);padding:18px;border:3px solid #8a6a28;border-radius:14px;background:#140e08;text-align:center}.inv-t{font-size:22px;font-weight:800;margin-bottom:12px}.inv-l{min-height:90px;display:flex;align-items:center;justify-content:center;opacity:.65;font-size:15px;border:1px dashed #6b5220;border-radius:10px;margin-bottom:14px}.inv-n{display:flex;gap:10px;justify-content:center}.inv-bt{flex:1;padding:10px 0;border:2px solid #ffd24a;border-radius:10px;background:#3a2a0a;color:#ffe27a;font-size:17px;font-weight:800;cursor:pointer}.inv-bt.sec{border-color:#6b5220;background:#1a140a;color:#c9b27a}',
  '.dc-sn{position:relative;flex:1;min-height:0}.dc-cv{position:absolute;left:0;top:0;width:100%;height:100%;display:block;pointer-events:none}',
  '.tp-pt{display:flex;align-items:center;justify-content:center;overflow:hidden}.tp-pt span{font-weight:800;font-size:'+u+'32);color:#ffe27a;white-space:nowrap;text-shadow:'+u+'2) '+u+'2) 0 #1a0600}',
  '.tp-pc{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:'+u+'8);text-align:center;overflow:auto;overscroll-behavior:contain;font-size:'+u+'32);line-height:1.3;padding:'+u+'6) '+u+'20)}',
  '.tp-pc p{margin:0}.tp-pc .big{font-size:'+u+'40);color:#ffd24a;font-weight:800}.tp-pc b{color:#ffe27a}.tp-pc .sm{font-size:'+u+'26);opacity:.8}',
  '.tp-pc .r{display:flex;flex-wrap:wrap;justify-content:center;gap:'+u+'6) '+u+'22)}.tp-pc .i{display:inline-flex;align-items:center;gap:'+u+'6);white-space:nowrap;font-size:'+u+'30)}.tp-pc .i img{width:'+u+'50);height:'+u+'50);object-fit:contain}',
  '.tp-pc.ct{justify-content:flex-start;align-items:stretch;text-align:left;gap:'+u+'3);font-size:'+u+'25);line-height:1.25}.tp-pc.ct .big{font-size:'+u+'34);text-align:center}.tp-pc .hd{color:#ffd24a;font-weight:800;border-bottom:1px solid rgba(255,210,74,.35);margin-top:'+u+'6);font-size:'+u+'27)}.tp-pc .rw{display:flex;justify-content:space-between;align-items:center;gap:'+u+'10)}.tp-pc .rw .rn{display:inline-flex;align-items:center;gap:'+u+'8)}.tp-pc .rw img{width:'+u+'34);height:'+u+'34);object-fit:contain}.tp-pc .rw em{font-style:normal;color:#ffe27a;font-weight:700;white-space:nowrap}',
  '.tp-ph{display:flex;align-items:center;justify-content:center;gap:'+u+'28)}',
  '.tp-nb{position:relative;height:100%}.tp-nb span{font-size:'+u+'34)}.tp-nb.sec .bgi,.tp-nb.sec span{filter:saturate(.3) brightness(.8)}',
  /* bảng cộng dồn nhỏ khi đang leo */
  '.tp-bg{position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:65;display:none;cursor:pointer;-webkit-tap-highlight-color:transparent}.tp-bg.on{display:block}',
  '.tp-bg,.tp-bg .tp-pc,.tp-bg .tp-pc b,.tp-bg .tp-pc .big,.tp-bg .tp-pt span{color:#fff!important;text-shadow:1px 1px 3px #000,0 0 2px #000}',   /* chữ trắng cho khỏi lẫn với nền khung */
  '.tp-hf{position:relative}.tp-hf>*{position:absolute;box-sizing:border-box}.tp-hf .tp-pt span{font-size:'+u+'36)}.tp-hf .tp-pc{font-size:'+u+'44);gap:'+u+'6)}.tp-hf .tp-pc .i{font-size:'+u+'42)}.tp-hf .tp-pc .i img{width:'+u+'56);height:'+u+'56)}.tp-hf .tp-pc .r{gap:'+u+'4) '+u+'16)}',
  /* /* HÌNH DỰ PHÒNG khi thiếu ảnh */
  '.no-nen .tp-fr{background:radial-gradient(ellipse at 50% 20%,#3a2a12,#0d0a16 70%)}',
  '.no-nen .tp-ti,.no-nen .tp-vq,.no-nen .tp-pl,.no-nen .tp-pr{border:'+u+'3) solid #d4a63a;border-radius:'+u+'10);background:rgba(20,12,4,.7)}',
  '.no-tang19 .tp-t19>.bgi{background:linear-gradient(90deg,#3a1200,#1a0c06);border:'+u+'4) solid #d4731a;border-radius:'+u+'14)}',
  '.no-tang19 .tp-bo{border-color:#d4a63a;background:rgba(20,12,4,.8)}',
  '.no-nutleo .tp-nl .bgi,.no-nutleo .tp-nb .bgi{background-image:linear-gradient(180deg,#e0301a,#8a0a05)!important;background-size:100% 100%!important;background-position:0 0!important;border:'+u+'4) solid #ffd24a;border-radius:999px}',
  '.no-bang .tp-pf>.bgi,.no-bang .tp-hf>.bgi{background-image:linear-gradient(180deg,#2a1c0a,#120b05)!important;background-size:100% 100%!important;background-position:0 0!important;border:'+u+'6) solid #d4a63a;border-radius:'+u+'24)}',
  '.no-bang .tp-pt{border:'+u+'3) solid #d4a63a;border-radius:'+u+'10);background:#3a2a0e}'
  ].join('');
  document.head.appendChild(s);}
var root_=null,E={};
function chonMacDinh(){   /* tầng cao nhất đang mở được; chưa có thì tầng 1 */
  var k=Math.min(S.mo,CFG.soTang),st;for(;k>=1;k--){st=tang(k);if(st==='mo'||st==='qua')break;}return Math.max(1,k);}
function build(){
  if(root_)return;css();probe();var U=CFG.ui,N=U.nen,F=[0,0,N.W,N.H],L=U.luoi,T=U.t19,tb=T.box,tw=tb[2]-tb[0],th=tb[3]-tb[1],bn=U.nut,nb=bn.box,ve=U.ve,vb=ve.box;
  var td=T.dat,tbox=[td.x,td.y,td.x+td.w,td.y+td.w*th/tw];   /* banner tầng 19: đặt theo bề ngang, cao suy ra từ tỉ lệ ảnh */
  var nd=bn.dat,ph=N.phai,nx=ph[0]+(ph[2]-ph[0]-nd.w)/2,nbox=[nx,nd.y,nx+nd.w,nd.y+nd.w*(nb[3]-nb[1])/(nb[2]-nb[0])];
  var bo='';T.o.forEach(function(o,i){bo+='<button type="button" class="tp-bo" data-b="" data-i="'+i+'" style="'+P(o,tb)+'"></button>';});
  root_=document.createElement('div');root_.className='tp'+noCls();
  root_.innerHTML='<div class="tp-fr">'+
    '<div class="tp-pl" style="'+P(N.trai,F)+'"></div><div class="tp-pr" style="'+P(N.phai,F)+'"></div>'+
    '<div class="tp-ti" style="'+P(N.tieuDe,F)+'">THÁP THÍ LUYỆN</div>'+
    '<div class="tp-vq" style="'+P(N.ve,F)+'"><span class="tp-vi"><img src="'+esc(url('ve'))+'" alt="" draggable="false"><i>🎟️</i></span><span id="tp-ve">0</span></div>'+
    '<button type="button" class="tp-x" id="tp-x" style="'+P(N.dong,F)+'">✕</button>'+
    '<div class="tp-lu" id="tp-l" style="'+P(L.box,F)+'"></div>'+
    '<div class="tp-t19" id="tp-t19" style="'+P(tbox,F)+';--ar:'+tw+'/'+th+'"><i class="bgi" style="'+cropBg('tang19',T)+'"></i>'+
      '<div class="tp-t19n" style="'+P(T.ten,tb)+'"><b>Tầng 19 · Đặc Biệt</b><small>1 vé / lần</small></div>'+bo+'</div>'+
    '<div class="tp-ct" id="tp-ct" style="'+P(N.chiTiet,F)+'"></div>'+
    '<button type="button" class="tp-nl" id="tp-nl" style="'+P(nbox,F)+';aspect-ratio:'+tiLe(bn)+'"><i class="bgi" style="'+cropBg('nutLeo',bn)+'"></i><span id="tp-nlt">Leo Tháp</span></button>'+
  '</div>';
  document.body.appendChild(root_);
  E.fr=root_.querySelector('.tp-fr');E.ve=root_.querySelector('#tp-ve');E.l=root_.querySelector('#tp-l');E.t19=root_.querySelector('#tp-t19');E.ct=root_.querySelector('#tp-ct');E.nl=root_.querySelector('#tp-nl');E.nlt=root_.querySelector('#tp-nlt');
  /* ảnh boss Thần trong 3 ô vuông (thiếu ảnh thì hiện tên) */
  var th3=thanList();[].forEach.call(root_.querySelectorAll('.tp-bo'),function(el,i){var b=th3[i];if(!b){el.style.display='none';return;}
    el.setAttribute('data-b',b.id);el.title=b.ten;el.innerHTML='<span>'+esc(b.ten.split(' ').pop())+'</span>';
    var im=new Image();im.draggable=false;im.alt='';im.onload=function(){el.innerHTML='';el.appendChild(im);};im.src=CFG.imgThan.replace('{slug}',b.slug);});
  E.l.addEventListener('click',function(ev){var t=ev.target.closest&&ev.target.closest('.tp-o');if(!t)return;SEL={k:+t.getAttribute('data-k'),b:null};capNhat();});
  E.t19.addEventListener('click',function(ev){var t=ev.target.closest&&ev.target.closest('.tp-bo'),th3=thanList();
    var id=t?t.getAttribute('data-b'):(SEL.k===19&&SEL.b)||(th3[0]&&th3[0].id);if(id)SEL={k:19,b:id};capNhat();});
  E.nl.addEventListener('click',nhanLeo);
  root_.querySelector('#tp-x').addEventListener('click',dong);
  root_.addEventListener('click',function(ev){if(ev.target===root_)dong();});
  function unit(){if(E.fr)E.fr.style.setProperty('--u',(E.fr.clientWidth/N.W)+'px');if(PP&&PP._unit)PP._unit();}
  unit();E.unit=unit;window.addEventListener('resize',unit);
  document.addEventListener('keydown',function(e){if(e.key!=='Escape')return;if(PP)dongPopup();else if(isOpen)dong();});}
function nhanLeo(){   /* nút Leo / Thách đấu */
  var k=SEL.k,st;
  if(k===19){if(!SEL.b){toast('Chọn 1 boss Thần');return;}if(veTong()<1){toast('Hết Vé Tháp');return;}xacNhan19(SEL.b);return;}
  st=tang(k);
  if(st==='sapra'){toast('Tầng '+k+': Sắp ra mắt');return;}
  if(st==='khoa'){toast('Hãy thắng tầng '+(k-1)+' trước');return;}
  if(veTong()<1){toast('Hết Vé Tháp');return;}
  xacNhan(k);}
function capNhat(){
  if(!root_)return;E.ve.textContent='× '+veTong();
  if(!SEL.k)SEL.k=chonMacDinh();
  var h='',k,st,c,z,b;
  for(k=1;k<=CFG.soTang;k++){st=tang(k);z=vung(k-1);h+='<button type="button" class="tp-o '+st+(SEL.k===k?' sel':'')+'" data-k="'+k+'" title="'+esc((z?z.ten:'???')+' · '+TXT[st])+'"><b>'+k+'</b><s>'+GLY[st]+'</s></button>';}
  E.l.innerHTML=h;E.t19.classList.toggle('sel',SEL.k===19);
  [].forEach.call(root_.querySelectorAll('.tp-bo'),function(el){el.classList.toggle('sel',SEL.k===19&&String(el.getAttribute('data-b'))===String(SEL.b));});
  var ct,off=false,nlt='Leo Tháp';
  if(SEL.k===19){
    b=SEL.b?thanList().filter(function(x){return String(x.id)===String(SEL.b);})[0]:null;nlt='Thách Đấu';
    ct='<h3>Tầng 19 · Đặc Biệt</h3><div class="st mo">'+(b?esc(b.ten):'Chọn 1 trong 3 boss Thần')+'</div>'+(b?'<div>Quái cấp <b>'+CFG.capThan+'</b> · 1 trận 1 vs 1</div><div>Tốn <b>1 vé</b> dù thắng hay thua</div><div class="sm">Thưởng & % rơi: xem khi bấm Thách đấu</div>':'<div class="sm">Chạm ô vuông trên thanh Đặc Biệt để chọn boss</div>');
    off=!b||veTong()<1;
  }else{
    k=SEL.k;st=tang(k);z=vung(k-1);c=capTang(k);var ds=danhSach(k),boss=ds&&ds[ds.length-1];
    ct='<h3>Tầng '+k+' · '+esc(z?z.ten:'???')+'</h3><div class="st '+st+'">'+TXT[st]+'</div>';
    if(st==='sapra')ct+='<div class="sm">Vùng này chưa đủ dữ liệu, sắp ra mắt.</div>';
    else{ct+='<div>Quái cấp <b>'+c[0]+'–'+c[1]+'</b> · 10 trận</div><div>Boss: <b>'+esc(boss?boss.ten:'?')+'</b></div>'+(st==='khoa'?'<div class="sm">Hãy thắng tầng '+(k-1)+' trước.</div>':'<div>Tốn <b>1 vé</b> dù thắng hay thua</div><div class="sm">Thưởng & % rơi: xem khi bấm Leo Tháp</div>');}
    off=(st==='sapra'||st==='khoa'||veTong()<1);nlt=(st==='sapra'?'Sắp Ra Mắt':st==='khoa'?'Chưa Mở':'Leo Tháp');
  }
  E.ct.innerHTML=ct;E.nlt.textContent=nlt;E.nl.classList.toggle('off',off);}
function open(){if(R){toast('Đang leo Tháp');return;}dongPopup();build();isOpen=true;if(!SEL.k)SEL.k=chonMacDinh();capNhat();root_.classList.add('on');if(E.unit)E.unit();}
function dong(){isOpen=false;if(root_)root_.classList.remove('on');}

/* ---------- GIAO DIỆN LẬP ĐỘI DÙNG CHUNG (02/12/2026, cho Bí Cảnh 126-bi-canh-doi.js): vẽ ĐÚNG bảng 5 ô lớn của Tháp (khung, bệ, nhân vật + thú, danh hiệu, biệt danh, rune/sen/biến thể) từ danh sách ô cho sẵn.
   Không đụng logic đội Tháp. slots[i] = {loai:'nguoi'(mình)|'ban'(người khác)|'trong', ten, dh, nv, nvDef, lv, truong, tid, model}. ---------- */
function snapHienThi(x){   /* làm sạch hồ sơ hiển thị nhận từ người khác (chuỗi ngắn, mô hình thú chỉ giữ các khoá an toàn) */
  var o={};try{x=x&&typeof x==='object'?x:{};}catch(e){x={};}
  o.ten=ksStr(x.ten,KS.tenMax)||'Người chơi';o.dh=ksStr(x.dh,KS.strMax);o.nv=ksStr(x.nv,KS.strMax);o.nvDef=ksStr(x.nvDef,KS.strMax);o.lv=Math.max(0,Math.min(999,x.lv|0));
  o.model=null;
  if(x.model&&typeof x.model==='object'&&typeof x.model.id==='string'&&x.model.id.length<=40){
    var m=gonThu(x.model);try{if(JSON.stringify(m).length<=3000)o.model=JSON.parse(JSON.stringify(m));}catch(e){o.model=null;}}
  return o;}
function hoSoMinhGon(){   /* hồ sơ hiển thị của máy này (gọn, gửi lên phòng): tên, danh hiệu, ảnh nhân vật, cấp, thú ra trận */
  var h=hoSo({loai:'nguoi',ten:'Bạn'},0);
  try{return JSON.parse(JSON.stringify({ten:tenMinh(),dh:h.dh||'',nv:h.nv||'',nvDef:h.nvDef||'',lv:h.lv|0,model:h.model?gonThu(h.model):null}));}catch(e){return {ten:tenMinh()};}}
function doiUI(o){
  css();DV=[];var sl=o.slots||[],h='<div class="dt-g">',n=0,i,r,x;
  for(i=0;i<CFG.doi.soSlot;i++){x=sl[i];
    if(!x||x.loai==='trong'){r={loai:'trong',vacant:true,ten:''};}
    else{r={loai:x.loai==='nguoi'?'nguoi':'ban',ten:x.ten||'',dh:x.dh||'',nv:x.nv||'',nvDef:x.nvDef||'',lv:x.lv|0,truong:!!x.truong,vacant:false,tid:x.tid||'',model:x.model||null,bg:''};
      if(r.model){try{r.bg=bgThuSrc(r.model.id);}catch(e){}}n++;}
    h+=theSlot(null,i,r,r.vacant?!o.onAdd:(r.loai!=='ban'||!o.onKick));}   /* dấu + chỉ khi có onAdd; nút … (mời ra) chỉ trên ô người khác khi có onKick */
  h+='</div><div class="dt-ft">'+(o.ft||'')+'</div>';
  var el=popup({tit:o.tit||'Lập đội',cls:'dt',doi:true,khongDongNgoai:1,nd:CFG.doi.nd,nh:CFG.doi.nh,html:h,nut:o.nut||[]});
  el.addEventListener('click',function(ev){var t=ev.target,m=t.closest&&t.closest('[data-mo]'),a=t.closest&&t.closest('[data-add]'),rl=t.closest&&t.closest('[data-rl]'),j;
    if(rl){j=+rl.getAttribute('data-rl');if(o.onKick&&DV[j]&&DV[j].tid)o.onKick(DV[j].tid);return;}
    if(m){j=+m.getAttribute('data-mo');var c=m.parentNode,old=c.querySelector('.dc-menu');if(old){old.remove();return;}
      var mn=document.createElement('div');mn.className='dc-menu';mn.innerHTML='<button type="button" data-rl="'+j+'">Mời ra</button>';c.appendChild(mn);return;}
    if(a&&o.onAdd)o.onAdd();});
  try{if(root.TTGBT&&TTGBT.chuanBi)DV.forEach(function(q){if(q&&q.model&&q.model.bt)TTGBT.chuanBi(q.model);});}catch(e){}
  chayDoi(el,DV.slice());return el;}
root.TTGTHAP={doiUI:{ve:doiUI,hoSoMinh:hoSoMinhGon,sach:snapHienThi,dong:dongPopup,css:css},roiVe:roiVe,leo:bat,leoThan:bat19,open:open,close:dong,ketTran:ketTran,dangLeo:dangLeo,ve:function(){return veTong();},addVe:addVe,tang:tang,danhSach:danhSach,chiTiet:chiTietThuong,CFG:CFG,
  doi:{bat:doiBat,tat:doiTat,test:doiTest,dangBat:function(){return D.bat;},slot:function(){return D.slot.slice();}},
  run:function(){return R?{k:R.k,i:R.i,thang:R.thang}:null;},mo:function(){return S.mo;}};

/* 2 nút test: dev:true = KHÔNG lên thanh nút, vào menu ẩn (chạm chữ "Danh Vọng", xem 52-nut-vuong.js + 80-danh-vong.js) */
if(root.TTGNV&&TTGNV.add){TTGNV.add({id:'thap-ve-test',dev:true,ten:'Tháp: +'+CFG.veTest+' vé',onTap:function(){addVe(CFG.veTest);toast('TEST: +'+CFG.veTest+' Vé Tháp (có '+veTong()+')',1800);}});
  TTGNV.add({id:'thap-doi-test',dev:true,ten:'Tháp: Đội 5 người',onTap:function(){var b=doiTest();toast(b?'TEST đội: BẬT · '+D.slot.map(function(s){return s.ten;}).join(', '):'TEST đội: TẮT',2600);}});}
})(typeof window!=='undefined'?window:globalThis);
