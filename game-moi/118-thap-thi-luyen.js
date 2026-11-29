/* 118-thap-thi-luyen.js (29/11/2026) - THÁP THÍ LUYỆN, BƯỚC 1 (hạ tầng + luật leo) + BƯỚC 2 (thưởng + bảng cộng dồn) + BƯỚC 3 (tầng 19 Đặc Biệt), giao diện tạm bằng DOM.
   VÉ RƠI (Bước 4): thắng trận Thám hiểm rơi Vé Tháp theo CFG.veRoi (mọi con 2%, boss Thần ngoài bản đồ 15%); index.html xong(kq) gọi TTGTHAP.roiVe(enemy). Trận trong Tháp và NPC Boss không rơi vé.
   TẦNG 19 ĐẶC BIỆT: không cần mở khóa, tự chọn 1 trong 3 boss Thần (THU_MOI.than.thu), 1 trận 1 vs 1, tốn 1 vé dù thắng hay thua. Địch dựng bằng createEncounter({than,thap}) (lv 270, V3, máu đầy riêng). Thưởng: EXP + Tinh Thạch + Mảnh của chính con đó (CFG.roiManh.than) + TTGTH.roiThan (Lõi/Châu/Thần Ấn của con đó). KHÔNG rơi trứng, KHÔNG khóa 60 giây, thua không trừ gì.
   THƯỞNG (Bước 2): mỗi trận THẮNG tung thưởng NGAY và cộng thẳng vào Balo/Tinh Thạch/EXP (nên thua giữa chừng hay tắt app vẫn giữ đúng phần đã thắng); bảng cộng dồn chỉ HIỂN THỊ tổng đang có, cuối tầng hiện bảng tổng kết. KHÔNG thưởng Thú Thần Thạch, KHÔNG cộng Danh Vọng / nhiệm vụ tuần.
   Luật (đã chốt): 18 tầng = 18 vùng (tầng k = vùng z = k-1). Mỗi tầng 10 trận: 9 thú (yếu -> mạnh) + boss vùng ở trận 10.
   Địch theo VÙNG CỦA TẦNG (ép qua TTGTHAMHIEM.createEncounter opts.thap = {z,id,boss}). 1 vé = 1 lần leo, thắng hay thua đều mất vé.
   Thắng đủ 10 trận: mở tầng kế. Thua / Hòa / tắt app = dừng leo, mất vé. Nút Chạy và bắt thú bị tắt trong tháp (index.html).
   Lưu: localStorage khóa ttg_moi_thap_save (vé + tầng đã mở). Game hiện chưa có tài khoản nên thoát vào lại là mất (tạm), cấu trúc lưu để sẵn nối kho sau.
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
  roiManh:{thuong:20,hiem:10,suthi:5,huyenthoai:2,boss:1,than:40},   /* than = boss Thần tầng 19: ĐIỂM MỞ 1, tạm 40% mỗi lần thắng (chờ chốt) */   /* % rơi Mảnh CỦA CHÍNH LOÀI vừa hạ, mỗi trận thắng (đã gật 29/11) */
  roiKhac:{thuong:{da_ngu_sac:3,ve_bao_ho:3},boss:{da_ngu_sac:15,ve_bao_ho:15}},   /* % rơi Đá Ngũ Sắc / Vé Bảo Hộ (mỗi món 1 cái, nhân may mắn như rơi đồ khác). TẠM, chưa có nguồn nào khác nên để nhỏ, chỉnh sau */
  slotHiem:{thuong:1,hiem:3,suthi:4,huyenthoai:5},   /* thứ tự trong vùng (thuTuTrongVung) để TTGLT.roiDo chọn đúng nguyên liệu rèn theo độ hiếm */
  icTT:'game-moi/icon-tien/tt.webp',
  veRoi:{thuong:2,than:15},     /* % rơi 1 Vé Tháp khi THẮNG trận Thám hiểm: mọi con 2% (kể cả boss thường); boss Thần ngoài bản đồ 15%. Chỉnh ở đây */
  zThan:17,                     /* z của nhóm boss Thần (THU_MOI.than.z) */
  veTest:5,                     /* nút test ẩn: +5 vé */
  veDau:0,                      /* vé ban đầu */
  nghiGiua:900,                 /* ms nghỉ giữa 2 trận (toast "Trận n/10" hiện trong lúc này) */
  dai:{thuong:[1,4],hiem:[4,8],suthi:[8,12],huyenthoai:[12,16],boss:[17,17]},   /* dải cấp theo độ hiếm, CHỈ để hiện "cấp quái" ở bảng xác nhận (cấp thật do createEncounter tung, cùng công thức) */
  capMoiVung:15,                /* cấp = z * 15 + dải (giống createEncounter) */
  /* Ảnh giao diện (Bước 5 sẽ gắn; thiếu ảnh thì dùng hình dự phòng DOM) */
  img:{nen:'game-moi/thap/thap-nen.png',bang:'game-moi/thap/thap-ban-thuong.png',tang19:'game-moi/thap/thap-tang-19.png',nutLeo:'game-moi/thap/thap-nut-leo.png',ve:'game-moi/thap/thap-ve.png'}
};
var S={ve:CFG.veDau,mo:1},R=null,root_,E={},isOpen=false;

/* ---------- lưu / nạp ---------- */
function luu(){try{localStorage.setItem(CFG.key,JSON.stringify({ve:S.ve,mo:S.mo}));}catch(e){}}
function nap(){try{var o=JSON.parse(localStorage.getItem(CFG.key)||'null');if(o){S.ve=Math.max(0,o.ve|0);S.mo=Math.max(1,o.mo|0);}}catch(e){}}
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
function addVe(n){S.ve=Math.max(0,S.ve+(Math.floor(+n)||0));luu();capNhat();return S.ve;}
/* Gọi từ index.html xong(kq) khi THẮNG trận Thám hiểm (mọi địch, boss Thần có tỉ lệ riêng). Trả true nếu rơi vé. Trận Tháp và NPC Boss không rơi. */
function roiVe(enemy){
  if(!enemy||enemy.thap||enemy.source==='npc')return false;
  if(Math.random()*100>=(enemy.than?CFG.veRoi.than:CFG.veRoi.thuong))return false;
  addVe(1);
  try{if(root.TTGDROP&&TTGDROP.show)TTGDROP.show({tieude:'Nhận được',ten:'Vé Tháp',so:1,muc:'A',nguon:'Rơi từ '+(enemy.ten||'trận Thám hiểm')+' · có '+S.ve+' vé',icon:CFG.img.ve,fb:'🎟️',ms:3200});else toast('Nhận 1 Vé Tháp (có '+S.ve+')',2200);}catch(e){}
  return true;}

/* ---------- thưởng (Bước 2) ---------- */
function cong(tong,id,q){if(!id||!(q>0))return;tong.it[id]=(tong.it[id]||0)+q;}
/* Tung + phát thưởng 1 trận thắng. d = ô địch trong tầng ({id,boss,h}), enemy = địch thật, eb = BATTLE vừa xong. Trả về void, cộng dồn vào R.tong. */
function thuong(d,enemy,eb){
  var T=R.tong,mm=(eb&&eb.playerStats&&eb.playerStats.mm)||0,bonus=Math.min(3,1+Math.max(0,mm)/100),lo=enemy.boss?'boss':'thu',z=enemy.vung,B=root.TTGBALO,i,it;
  try{if(root.TTGTHU&&TTGTHU.addExp&&root.TTGCS){var xp=TTGTHU.addExp(Math.round(TTGCS.expThuong({capQuai:enemy.lv,capThu:eb&&eb.player?eb.player.lv:1,loai:lo,vung:z,bac:enemy.bac})));if(xp){T.exp+=xp.gain||0;T.lv=xp.lv1;}}}catch(e){}
  try{if(root.TTGTIEN){var tt=TTGTIEN.tinhThach({loai:lo,vung:z,bac:enemy.bac});if(tt>0){TTGTIEN.add('tt',tt);T.tt+=tt;}}}catch(e){}
  /* nguyên liệu rèn + đá cường hóa: dùng nguyên TTGLT.roiDo (73). Hàm đó chỉ nhận địch nguồn 'main' nên đưa địch "giả main" cùng vùng/độ hiếm/bậc để ra ĐÚNG tỉ lệ như thám hiểm */
  if(d.than){thuongThan(d,enemy,eb,mm);hienBang();return;}   /* boss Thần: EXP/Tinh Thạch ở trên, phần còn lại riêng */
  try{if(root.TTGLT&&TTGLT.roiDo){var fake={source:'main',boss:!!enemy.boss,vung:z,lv:enemy.lv,bac:enemy.bac,record:{thuTuTrongVung:CFG.slotHiem[d.h]||1}};(TTGLT.roiDo(fake,mm)||[]).forEach(function(x){cong(T,x.id,x.q);});}}catch(e){}
  /* Lõi/Châu/Thần Ấn vùng: TTGTH.roiDo (75) với địch thật (nguồn demo) */
  try{if(root.TTGTH&&TTGTH.roiDo){(TTGTH.roiDo(enemy,mm)||[]).forEach(function(x){cong(T,x.id,x.q);});}}catch(e){}
  /* Đá Ngũ Sắc / Vé Bảo Hộ */
  try{it=CFG.roiKhac[enemy.boss?'boss':'thuong'];for(i in it)if(B&&Math.random()*100<Math.min(100,it[i]*bonus)){B.add(i,1);cong(T,i,1);}}catch(e){}
  /* Mảnh của chính loài bị hạ (chỉ khi loài đã có item Mảnh) */
  try{var im=root.TTGTH&&TTGTH.idManh?TTGTH.idManh(enemy.id):null,pc=enemy.boss?CFG.roiManh.boss:CFG.roiManh[d.h];if(im&&B&&B.CAT&&B.CAT[im]&&Math.random()*100<pc){B.add(im,1);cong(T,im,1);}}catch(e){}
  hienBang();}

function thuongThan(d,enemy,eb,mm){   /* tầng 19: Mảnh của chính con Thần + Lõi/Châu/Thần Ấn của con đó. KHÔNG trứng. */
  var T=R.tong,B=root.TTGBALO;
  try{if(root.TTGTH&&TTGTH.roiThan)(TTGTH.roiThan(enemy.id,mm)||[]).forEach(function(x){cong(T,x.id,x.q);});}catch(e){}
  try{var im=root.TTGTH&&TTGTH.idManh?TTGTH.idManh(enemy.id):null;if(im&&B&&B.CAT&&B.CAT[im]&&Math.random()*100<CFG.roiManh.than){B.add(im,1);cong(T,im,1);}}catch(e){}
  /* Sách kỹ năng của chính boss Thần: GIỐNG ngoài bản đồ (index.html xong): TTGCS.TY_LE_ROI_SACH_THAN (mặc định 5%) x min(3,1+may mắn/100). Chỉ tầng 19; boss tầng thường KHÔNG rơi sách (đã chốt 29/11) */
  try{var kn=enemy.kn&&enemy.kn[0];if(kn&&B&&B.CAT&&B.CAT[kn]&&root.TTGCS){var pc=(TTGCS.TY_LE_ROI_SACH_THAN||5)*Math.min(3,1+mm/100);
    if(Math.random()*100<pc){B.add(kn,1);cong(T,kn,1);if(root.TTGDROP&&TTGDROP.sach)TTGDROP.sach(kn,'Rơi từ boss '+(enemy.ten||''));}}}catch(e){}}

/* ---------- vòng leo ---------- */
function dangLeo(){return !!R;}
function vaoTran(){   /* dựng địch trận R.i rồi vào trận. Trả true nếu đã vào được. */
  var d=R.ds[R.i],H=root.TTGTHAMHIEM;if(!H||!H.prep||!H.battle)return false;
  var pre=H.prep(null,d.than?{than:d.id,thap:{z:CFG.zThan,id:d.id,boss:true}}:{thap:{z:R.k-1,id:d.id,boss:d.boss}});if(!pre)return false;
  if(!pre.enemy||!pre.enemy.thap){toast('Tháp: không dựng được địch tầng này');return false;}
  return H.battle(pre)===true;}
function bat(k){
  if(R)return;
  var ds=danhSach(k),tt=tang(k);if(!ds||tt==='sapra'||tt==='khoa'){toast('Tầng này chưa mở');return;}
  if(S.ve<1){toast('Hết Vé Tháp');return;}
  if(root.TTGTX&&TTGTX.active&&TTGTX.active()){toast('Dừng Thám hiểm trước khi leo Tháp');return;}
  R={k:k,ds:ds,i:0,thang:0,tong:{exp:0,tt:0,lv:0,it:{}}};
  if(!vaoTran()){R=null;toast('Chưa vào được trận (cho thú ra trận ở sảnh trước)');return;}   /* chưa trừ vé nếu chưa vào được trận */
  S.ve--;luu();dong();hienBang();toast('Tầng '+k+' · Trận 1/'+CFG.soTran,1500);}
function thanList(){var t=root.THU_MOI&&THU_MOI.than;return t&&t.thu?t.thu:[];}
function bat19(id){
  if(R)return;var b=thanList().filter(function(x){return String(x.id)===String(id);})[0];if(!b){toast('Không tìm thấy boss');return;}
  if(S.ve<1){toast('Hết Vé Tháp');return;}
  if(root.TTGTX&&TTGTX.active&&TTGTX.active()){toast('Dừng Thám hiểm trước khi thách đấu');return;}
  R={k:19,dac:true,ds:[{id:b.id,ten:b.ten,boss:true,than:true,h:'than'}],i:0,thang:0,tong:{exp:0,tt:0,lv:0,it:{}}};
  if(!vaoTran()){R=null;toast('Chưa vào được trận (cho thú ra trận ở sảnh trước)');return;}
  S.ve--;luu();dong();hienBang();toast('Thách đấu '+b.ten,1500);}
function xacNhan19(id){
  var b=thanList().filter(function(x){return String(x.id)===String(id);})[0];if(!b)return;
  var h='Thách đấu '+b.ten+'?<br><small>Tốn 1 vé dù thắng hay thua · quái cấp 270</small>';
  if(root.TTGTBAO&&TTGTBAO.confirm)TTGTBAO.confirm(h,[{t:'Thách đấu',cls:'d',cb:function(){bat19(b.id);}},{t:'Thôi'}]);else bat19(b.id);}
function xacNhan(k){
  var c=capTang(k),h='Leo tầng '+k+'?<br><small>Tốn 1 vé dù thắng hay thua · quái cấp '+c[0]+'-'+c[1]+'</small>';
  if(root.TTGTBAO&&TTGTBAO.confirm)TTGTBAO.confirm(h,[{t:'Leo',cls:'d',cb:function(){bat(k);}},{t:'Thôi'}]);else bat(k);}
function ketThuc(lyDo){   /* lyDo: 'xong' | 'thua' */
  var r=R;R=null;if(!r)return;
  if(!r.dac&&lyDo==='xong'&&r.k+1<=CFG.soTang&&danhSach(r.k+1)&&S.mo<r.k+1)S.mo=r.k+1;
  luu();anBang();tongKet(r,lyDo);}
/* Gọi từ index.html xong(kq) khi trận có enemy.thap. thang: thắng thật (kq==='giet'); hòa/chạy/khác = thua. */
function ketTran(thang,hoa,enemy,eb){
  if(!R)return;
  if(!thang){ketThuc('thua');return;}
  var d=R.ds[R.i];thuong(d,enemy,eb);
  R.thang++;R.i++;
  if(R.i>=R.ds.length){ketThuc('xong');return;}
  toast('Thắng! Trận '+(R.i+1)+'/'+R.ds.length,CFG.nghiGiua);
  var r0=R;setTimeout(function(){if(R!==r0)return;if(!vaoTran()){ketThuc('thua');}},CFG.nghiGiua);}   /* không dựng được trận kế: dừng như thua (đã giữ phần thắng) */

/* ---------- giao diện tạm (DOM) ---------- */
function esc(x){return String(x==null?'':x).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');}
function icon(src,q,nm){return '<span class="i" title="'+esc(nm)+'">'+(src?'<img src="'+esc(src)+'" alt="" draggable="false">':esc(nm)+' ')+'×'+q+'</span>';}
function dsThuong(T){   /* HTML liệt kê phần thưởng: Tinh Thạch + từng vật phẩm kèm số lượng */
  var h=[],B=root.TTGBALO,id,c;
  if(T.tt)h.push(icon(CFG.icTT,root.TTGTIEN&&TTGTIEN.fmt?TTGTIEN.fmt(T.tt):T.tt,'Tinh Thạch'));
  for(id in T.it){c=B&&B.CAT&&B.CAT[id];h.push(icon(c&&c.img,T.it[id],c?c.ten:id));}
  return h.join('');}
var bg=null;
function hienBang(){   /* BẢNG THƯỞNG CỘNG DỒN (nhỏ, giữa dưới màn hình, không chặn thao tác) */
  if(!R)return;css();
  if(!bg){bg=document.createElement('div');bg.className='tp-bg';document.body.appendChild(bg);}
  var T=R.tong;bg.innerHTML='<div>'+(R.dac?'Đặc Biệt · '+R.ds[0].ten:'Tầng '+R.k+' · Trận '+Math.min(R.i+1,R.ds.length)+'/'+R.ds.length)+(T.exp?' · +'+T.exp+' EXP':'')+'</div>'+(T.tt||Object.keys(T.it).length?'<div class="r">'+dsThuong(T)+'</div>':'');
  bg.classList.add('on');}
function anBang(){if(bg)bg.classList.remove('on');}
function tongKet(r,lyDo){   /* bảng tổng kết sau khi xong tầng / thua */
  css();var T=r.tong,el=document.createElement('div');el.className='tp on tp-tk';
  var tit=r.dac?(lyDo==='xong'?'Đã hạ '+r.ds[0].ten+'!':'Thua '+r.ds[0].ten):(lyDo==='xong'?'Hoàn thành tầng '+r.k+'!':'Dừng ở trận '+(r.i+1)+'/'+r.ds.length);
  el.innerHTML='<div class="tp-b" style="max-width:420px"><h3>'+tit+'</h3><div>'+(r.dac?'Thắng '+r.thang+'/1':'Thắng '+r.thang+'/'+r.ds.length+' trận')+(lyDo==='xong'&&S.mo>r.k?' · mở tầng '+S.mo:'')+'</div>'+
   ((T.exp||T.tt||Object.keys(T.it).length)?'<div style="margin-top:6px">Phần thưởng đã nhận'+(T.exp?' · +'+T.exp+' EXP'+(T.lv?' (Lv '+T.lv+')':''):'')+'</div><div class="r">'+dsThuong(T)+'</div>':'<div style="margin-top:6px">Chưa nhận được gì</div>')+
   '<button class="tp-ok" type="button">OK</button></div>';
  document.body.appendChild(el);
  el.querySelector('.tp-ok').addEventListener('click',function(){el.remove();open();});}
function css(){
  if(document.getElementById('thap-css'))return;var s=document.createElement('style');s.id='thap-css';
  s.textContent='.tp{position:fixed;inset:0;z-index:60;display:none;align-items:center;justify-content:center;background:rgba(3,4,18,.8);font-family:"Noto Serif",Georgia,serif;color:#ffe9a8}.tp.on{display:flex}'+
  '.tp-b{width:min(96vw,720px);max-height:92vh;display:flex;flex-direction:column;background:#1a1208;border:2px solid #d4a63a;border-radius:12px;padding:10px 12px;box-shadow:0 0 24px #000}'+
  '.tp-h{display:flex;align-items:center;justify-content:space-between;font-size:1.05em;margin-bottom:6px}.tp-h b{color:#ffd24a}'+
  '.tp-x{cursor:pointer;border:1px solid #d4a63a;border-radius:6px;background:#2a1c0a;color:#ffe9a8;padding:2px 10px}'+
  '.tp-l{overflow:auto;display:grid;grid-template-columns:repeat(auto-fill,minmax(120px,1fr));gap:6px}'+
  '.tp-t{border:1px solid #6b5220;border-radius:8px;padding:6px;background:#241a0c;text-align:center;font-size:.85em}'+
  '.tp-t.mo{border-color:#ffd24a;cursor:pointer;background:#3a2a0e}.tp-t.qua{border-color:#7bd88f;cursor:pointer}.tp-t.khoa,.tp-t.sapra{opacity:.5}'+
  '.tp-t small{display:block;opacity:.8}'+
  '.tp-bg{position:fixed;left:50%;bottom:8px;transform:translateX(-50%);z-index:50;max-width:min(94vw,560px);display:none;pointer-events:none;background:rgba(20,12,4,.78);border:1px solid #d4a63a;border-radius:10px;padding:4px 10px;font:600 13px "Noto Serif",Georgia,serif;color:#ffe9a8;text-align:center;line-height:1.35}'+
  '.tp-bg.on{display:block}.tp-bg .r{display:flex;flex-wrap:wrap;justify-content:center;gap:2px 8px}.tp-bg .i{display:inline-flex;align-items:center;gap:2px;white-space:nowrap}.tp-bg img{width:1.5em;height:1.5em;object-fit:contain}'+
  '.tp-tk{z-index:62}.tp-tk .tp-b{text-align:center}.tp-tk h3{margin:0 0 6px;color:#ffd24a;font-size:1.1em}.tp-tk .r{display:flex;flex-wrap:wrap;justify-content:center;gap:4px 12px;margin:8px 0;overflow:auto}.tp-tk .i{display:inline-flex;align-items:center;gap:3px}.tp-tk img{width:1.8em;height:1.8em;object-fit:contain}'+
  '.tp-ok{cursor:pointer;margin-top:6px;border:1px solid #d4a63a;border-radius:8px;background:#3a2a0e;color:#ffe9a8;padding:6px 26px;font:inherit}';
  document.head.appendChild(s);}
function build(){
  if(root_)return;css();
  root_=document.createElement('div');root_.className='tp';
  root_.innerHTML='<div class="tp-b"><div class="tp-h"><span>🏯 <b>Tháp Thí Luyện</b></span><span id="tp-ve">Vé: 0</span><button class="tp-x" id="tp-x" type="button">✕</button></div><div class="tp-l" id="tp-l"></div><div class="tp-h" style="margin:8px 0 4px"><span>🌟 <b>Tầng 19 · Đặc Biệt</b></span><span style="font-size:.8em">1 vé / lần · không cần mở khóa</span></div><div class="tp-l" id="tp-d"></div></div>';
  root_.addEventListener('click',function(ev){if(ev.target===root_)dong();});
  document.body.appendChild(root_);E.ve=root_.querySelector('#tp-ve');E.l=root_.querySelector('#tp-l');E.d=root_.querySelector('#tp-d');
  E.d.addEventListener('click',function(ev){var t=ev.target.closest&&ev.target.closest('.tp-t');if(t)xacNhan19(t.getAttribute('data-b'));});
  root_.querySelector('#tp-x').addEventListener('click',dong);
  E.l.addEventListener('click',function(ev){var t=ev.target.closest&&ev.target.closest('.tp-t');if(!t)return;var k=+t.getAttribute('data-k');var st=tang(k);if(st==='mo'||st==='qua')xacNhan(k);else if(st==='khoa')toast('Hãy thắng tầng '+(k-1)+' trước');else toast('Tầng '+k+': Sắp ra mắt');});}
function capNhat(){
  if(!root_)return;E.ve.textContent='Vé: '+S.ve;var h='',k,st,z,txt={mo:'Đang mở',qua:'Đã qua',khoa:'Khóa',sapra:'Sắp ra mắt'};
  for(k=1;k<=CFG.soTang;k++){st=tang(k);z=vung(k-1);h+='<div class="tp-t '+st+'" data-k="'+k+'"><b>Tầng '+k+'</b><small>'+(z?z.ten:'???')+'</small><small>'+txt[st]+'</small></div>';}
  E.l.innerHTML=h;
  h='';thanList().forEach(function(b){h+='<div class="tp-t mo" data-b="'+esc(b.id)+'"><b>'+esc(b.ten)+'</b><small>Boss Thần</small></div>';});
  E.d.innerHTML=h;}
function open(){if(R){toast('Đang leo Tháp');return;}build();isOpen=true;capNhat();root_.classList.add('on');}
function dong(){isOpen=false;if(root_)root_.classList.remove('on');}

root.TTGTHAP={roiVe:roiVe,leo:bat,leoThan:bat19,open:open,close:dong,ketTran:ketTran,dangLeo:dangLeo,ve:function(){return S.ve;},addVe:addVe,tang:tang,danhSach:danhSach,CFG:CFG,
  run:function(){return R?{k:R.k,i:R.i,thang:R.thang}:null;},mo:function(){return S.mo;}};

/* nút test ẩn (hàng test, kiểu 'Lấy đồ TH' ở 75-tien-hoa-thu.js) */
if(root.TTGNV&&TTGNV.add){TTGNV.add({id:'thap-ve-test',ten:'Tháp: +'+CFG.veTest+' vé',r:1,rc:0,onTap:function(){addVe(CFG.veTest);toast('TEST: +'+CFG.veTest+' Vé Tháp (có '+S.ve+')',1800);},
  icon:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect x="8" y="16" width="48" height="32" rx="6" fill="#ffd24a" stroke="#7a4a0b" stroke-width="3"/><path d="M32 20v24" stroke="#7a4a0b" stroke-width="3" stroke-dasharray="4 3"/></svg>'});}
})(typeof window!=='undefined'?window:globalThis);
