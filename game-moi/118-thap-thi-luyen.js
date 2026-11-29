/* 118-thap-thi-luyen.js (29/11/2026) - THÁP THÍ LUYỆN, BƯỚC 1: hạ tầng + luật leo (CHƯA có thưởng thật, giao diện tạm bằng DOM).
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

/* ---------- vòng leo ---------- */
function dangLeo(){return !!R;}
function vaoTran(){   /* dựng địch trận R.i rồi vào trận. Trả true nếu đã vào được. */
  var d=R.ds[R.i],H=root.TTGTHAMHIEM;if(!H||!H.prep||!H.battle)return false;
  var pre=H.prep(null,{thap:{z:R.k-1,id:d.id,boss:d.boss}});if(!pre)return false;
  if(!pre.enemy||!pre.enemy.thap){toast('Tháp: không dựng được địch tầng này');return false;}
  return H.battle(pre)===true;}
function bat(k){
  if(R)return;
  var ds=danhSach(k),tt=tang(k);if(!ds||tt==='sapra'||tt==='khoa'){toast('Tầng này chưa mở');return;}
  if(S.ve<1){toast('Hết Vé Tháp');return;}
  if(root.TTGTX&&TTGTX.active&&TTGTX.active()){toast('Dừng Thám hiểm trước khi leo Tháp');return;}
  R={k:k,ds:ds,i:0,thang:0};
  if(!vaoTran()){R=null;toast('Chưa vào được trận (cho thú ra trận ở sảnh trước)');return;}   /* chưa trừ vé nếu chưa vào được trận */
  S.ve--;luu();dong();toast('Tầng '+k+' · Trận 1/'+CFG.soTran,1500);}
function xacNhan(k){
  var c=capTang(k),h='Leo tầng '+k+' ('+((vung(k-1)||{}).ten||'')+')?<br><small>Tốn <b>1 vé</b> dù thắng hay thua · quái cấp '+c[0]+'-'+c[1]+'</small>';
  if(root.TTGTBAO&&TTGTBAO.confirm)TTGTBAO.confirm(h,[{t:'Leo',cls:'d',cb:function(){bat(k);}},{t:'Thôi'}]);else bat(k);}
function ketThuc(lyDo){   /* lyDo: 'xong' | 'thua' */
  var r=R;R=null;if(!r)return;
  if(lyDo==='xong'){if(r.k+1<=CFG.soTang&&danhSach(r.k+1)&&S.mo<r.k+1)S.mo=r.k+1;luu();toast('Tháp tầng '+r.k+': XONG 10/10'+(S.mo>r.k?' · mở tầng '+S.mo:'')+' (thưởng: Bước 2)',3200);}
  else{luu();toast('Tháp tầng '+r.k+': dừng ở trận '+(r.i+1)+'/'+CFG.soTran+' · đã thắng '+r.thang+' trận (thưởng: Bước 2)',3200);}
  setTimeout(open,1600);}
/* Gọi từ index.html xong(kq) khi trận có enemy.thap. thang: thắng thật (kq==='giet'); hòa/chạy/khác = thua. */
function ketTran(thang,hoa,enemy){
  if(!R)return;
  if(!thang){ketThuc('thua');return;}
  R.thang++;R.i++;
  if(R.i>=CFG.soTran){ketThuc('xong');return;}
  toast('Thắng! Trận '+(R.i+1)+'/'+CFG.soTran,CFG.nghiGiua);
  var r0=R;setTimeout(function(){if(R!==r0)return;if(!vaoTran()){ketThuc('thua');}},CFG.nghiGiua);}   /* không dựng được trận kế: dừng như thua (đã giữ phần thắng) */

/* ---------- giao diện tạm (DOM) ---------- */
function css(){
  if(document.getElementById('thap-css'))return;var s=document.createElement('style');s.id='thap-css';
  s.textContent='.tp{position:fixed;inset:0;z-index:60;display:none;align-items:center;justify-content:center;background:rgba(3,4,18,.8);font-family:"Noto Serif",Georgia,serif;color:#ffe9a8}.tp.on{display:flex}'+
  '.tp-b{width:min(96vw,720px);max-height:92vh;display:flex;flex-direction:column;background:#1a1208;border:2px solid #d4a63a;border-radius:12px;padding:10px 12px;box-shadow:0 0 24px #000}'+
  '.tp-h{display:flex;align-items:center;justify-content:space-between;font-size:1.05em;margin-bottom:6px}.tp-h b{color:#ffd24a}'+
  '.tp-x{cursor:pointer;border:1px solid #d4a63a;border-radius:6px;background:#2a1c0a;color:#ffe9a8;padding:2px 10px}'+
  '.tp-l{overflow:auto;display:grid;grid-template-columns:repeat(auto-fill,minmax(120px,1fr));gap:6px}'+
  '.tp-t{border:1px solid #6b5220;border-radius:8px;padding:6px;background:#241a0c;text-align:center;font-size:.85em}'+
  '.tp-t.mo{border-color:#ffd24a;cursor:pointer;background:#3a2a0e}.tp-t.qua{border-color:#7bd88f;cursor:pointer}.tp-t.khoa,.tp-t.sapra{opacity:.5}'+
  '.tp-t small{display:block;opacity:.8}';
  document.head.appendChild(s);}
function build(){
  if(root_)return;css();
  root_=document.createElement('div');root_.className='tp';
  root_.innerHTML='<div class="tp-b"><div class="tp-h"><span>🏯 <b>Tháp Thí Luyện</b></span><span id="tp-ve">Vé: 0</span><button class="tp-x" id="tp-x" type="button">✕</button></div><div class="tp-l" id="tp-l"></div></div>';
  root_.addEventListener('click',function(ev){if(ev.target===root_)dong();});
  document.body.appendChild(root_);E.ve=root_.querySelector('#tp-ve');E.l=root_.querySelector('#tp-l');
  root_.querySelector('#tp-x').addEventListener('click',dong);
  E.l.addEventListener('click',function(ev){var t=ev.target.closest&&ev.target.closest('.tp-t');if(!t)return;var k=+t.getAttribute('data-k');var st=tang(k);if(st==='mo'||st==='qua')xacNhan(k);else if(st==='khoa')toast('Hãy thắng tầng '+(k-1)+' trước');else toast('Tầng '+k+': Sắp ra mắt');});}
function capNhat(){
  if(!root_)return;E.ve.textContent='Vé: '+S.ve;var h='',k,st,z,txt={mo:'Đang mở',qua:'Đã qua',khoa:'Khóa',sapra:'Sắp ra mắt'};
  for(k=1;k<=CFG.soTang;k++){st=tang(k);z=vung(k-1);h+='<div class="tp-t '+st+'" data-k="'+k+'"><b>Tầng '+k+'</b><small>'+(z?z.ten:'???')+'</small><small>'+txt[st]+'</small></div>';}
  E.l.innerHTML=h;}
function open(){if(R){toast('Đang leo Tháp');return;}build();isOpen=true;capNhat();root_.classList.add('on');}
function dong(){isOpen=false;if(root_)root_.classList.remove('on');}

root.TTGTHAP={open:open,close:dong,ketTran:ketTran,dangLeo:dangLeo,ve:function(){return S.ve;},addVe:addVe,tang:tang,danhSach:danhSach,CFG:CFG,
  run:function(){return R?{k:R.k,i:R.i,thang:R.thang}:null;},mo:function(){return S.mo;}};

/* nút test ẩn (hàng test, kiểu 'Lấy đồ TH' ở 75-tien-hoa-thu.js) */
if(root.TTGNV&&TTGNV.add){TTGNV.add({id:'thap-ve-test',ten:'Tháp: +'+CFG.veTest+' vé',r:1,rc:0,onTap:function(){addVe(CFG.veTest);toast('TEST: +'+CFG.veTest+' Vé Tháp (có '+S.ve+')',1800);},
  icon:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect x="8" y="16" width="48" height="32" rx="6" fill="#ffd24a" stroke="#7a4a0b" stroke-width="3"/><path d="M32 20v24" stroke="#7a4a0b" stroke-width="3" stroke-dasharray="4 3"/></svg>'});}
})(typeof window!=='undefined'?window:globalThis);
