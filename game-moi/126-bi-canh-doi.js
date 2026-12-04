/* 126-bi-canh-doi.js - BÍ CẢNH: LẬP ĐỘI + PHÒNG CHỜ + BẮT ĐẦU CÙNG NHAU (BƯỚC 5, 02/12/2026). Module TTGBCDOI.
   Kế hoạch: PROMPT_BI_CANH.md (mục D, bước 5). Đội 1-5 NGƯỜI THẬT, KHÔNG bot.
   LUỒNG: nút "Lập đội" ở bảng Bí Cảnh (125) -> TTGBCDOI.open(biId) -> chủ đội mở phòng bicanh/{uid chủ} (meta + mem) -> mời người đang online (đọc thapPres, gửi thư bicanhMsg/{uid khách})
     -> khách bấm Nhận -> ghi mem/{uid mình} -> chủ bấm "Bắt đầu" (ai cũng phải còn vé) -> ghi meta {state:'run', seed, t0 = giờ máy chủ + 4 giây, dur}
     -> MỌI máy đếm ngược tới t0 rồi gọi TTGBICANH.batDau(bi,{seed,t0,now,room}) => cùng bản đồ (dựng từ seed), cùng đồng hồ (hết giờ = t0+dur theo giờ máy chủ). Mỗi người tự trừ 1 vé của mình.
   FIREBASE (luật trong RTDB_RULES_V9.json, nhánh bicanh + bicanhMsg): CHƯA dán luật mới thì chỉ mất tính năng đội online (console.warn rõ ràng), "Đơn đấu" 1 người vẫn chạy bình thường.
   Bước 6 (127-bi-canh-mang.js, xong) đồng bộ quái/rương/cổng/mộ/người; bước 7 sẽ thêm rớt mạng 3x10s. */
(function(root){
'use strict';
if(root.TTGBCDOI)return;
var CFGD={toiDa:5,demNguoc:4000,thuCuMs:90000,peerToiDa:30};
var ME=null,DB=null,OFF=0,MR=null,ROOM=null,HOST=false,META=null,MEM={},RREF=null,RCB=null,STARTED=false,PEERS=null,PEERLOAD=false,BI=null,CDOWN=0,CDEL=null;

function $(i){return document.getElementById(i);}
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function toast(t,ms){if(root.TTGTBAO&&TTGTBAO.toast)TTGTBAO.toast(t,ms||2200);else console.log('[Đội Bí Cảnh]',t);}
function myName(){try{return String((root.TTGACC&&TTGACC.nick)||(root.TTGNHANVAT&&TTGNHANVAT.ten&&TTGNHANVAT.ten())||'Người chơi').slice(0,20);}catch(e){return 'Người chơi';}}
function SV(){return firebase.database.ServerValue.TIMESTAMP;}
function gio(){return Date.now()+OFF;}
function veOK(){try{return TTGBICANH.ve()>0;}catch(e){return false;}}
function biTen(id){try{var L=TTGBICANH.CFG.bi,i;for(i=0;i<L.length;i++)if(L[i].id===id)return L[i].ten;}catch(e){}return 'Bí Cảnh';}
function loi(viec,e){
  var m=String(e&&(e.code||e.message)||'');
  console.warn('[Đội Bí Cảnh] lỗi '+viec+':',m);
  if(/permission/i.test(m))toast('Chưa dán luật Firebase mới (RTDB_RULES_V9.json) nên chưa lập đội online được',3600);
  else toast('Lỗi '+viec+(m?': '+m.slice(0,60):''),2600);}

/* ---------- Firebase (dùng app đã nạp sẵn như 121-chat-doi-vung.js; cần tài khoản thật) ---------- */
function fb(){
  try{
    if(!(root.firebase&&firebase.apps&&firebase.apps.length&&firebase.auth&&firebase.database))return false;
    var u=firebase.auth().currentUser;if(!u||u.isAnonymous)return false;
    if(ME===u.uid&&DB)return true;
    if(MR){try{MR.off('child_added',onMsg);}catch(e){}MR=null;}
    ME=u.uid;DB=firebase.database();
    try{DB.ref('.info/serverTimeOffset').on('value',function(s){OFF=+s.val()||0;});}catch(e){}
    MR=DB.ref('bicanhMsg/'+ME);
    MR.on('child_added',onMsg,function(e){console.warn('[Đội Bí Cảnh] không nghe được hộp thư (luật RTDB chưa dán?):',e&&e.message);});
    return true;
  }catch(e){console.warn('[Đội Bí Cảnh]',e);return false;}
}
/* nghe thư mời ngay khi có tài khoản (không cần mở bảng) */
setInterval(function(){fb();},4000);

/* ---------- thư mời ---------- */
function onMsg(sn){
  var v=sn.val();try{sn.ref.remove().catch(function(){});}catch(e){}
  if(!v||!v.k)return;
  if(v.ts&&gio()-v.ts>CFGD.thuCuMs)return;   /* thư cũ quá 90 giây thì bỏ */
  if(v.k==='moi'){
    if(ROOM||(root.TTGBICANH&&TTGBICANH.dangChay()))return;   /* đang bận */
    if(typeof v.rid!=='string'||!v.rid)return;
    var ten=esc(v.ten||'Một người chơi'),bt=esc(v.bten||biTen(v.bid));
    if(root.TTGTBAO&&TTGTBAO.confirm)TTGTBAO.confirm('<b>'+ten+'</b> mời bạn vào đội Bí Cảnh <b>'+bt+'</b>',[
      {t:'Nhận',cb:function(){vao(v.rid);}},
      {t:'Từ chối',cb:function(){try{DB.ref('bicanhMsg/'+v.from).push({from:ME,to:v.from,k:'tu',ts:SV(),ten:myName()}).catch(function(){});}catch(e){}}}]);
  }else if(v.k==='tu'&&HOST){toast((v.ten||'Người chơi')+' từ chối lời mời',2200);}
}

/* ---------- phòng ---------- */
function UI(){return root.TTGTHAP&&TTGTHAP.doiUI?TTGTHAP.doiUI:null;}
function pfStr(){   /* hồ sơ hiển thị của mình (danh hiệu, nhân vật, thú ra trận) để cả đội vẽ đúng bảng như Tháp; quá dài thì bỏ thú */
  var u=UI(),o,j;if(!u)return '';
  try{o=u.hoSoMinh();j=JSON.stringify(o);if(j.length>3800){o.model=null;j=JSON.stringify(o);}return j.length<=3800?j:'';}catch(e){return '';}}
function mem(){var o={n:myName(),ve:veOK(),t:SV()},p=pfStr();if(p)o.pf=p;return o;}
function mo(biId){
  if(!root.TTGBICANH){toast('Chưa nạp Bí Cảnh');return;}
  if(TTGBICANH.dangChay()){toast('Đang trong Bí Cảnh');return;}
  if(ROOM){hien();return;}
  try{if(root.TTGTODOI&&TTGTODOI.coDoi()&&!TTGTODOI.laChu()){toast('Bạn đang trong tổ đội: chờ chủ đội bấm Lập đội, bạn sẽ nhận lời mời',3400);return;}}catch(e){}   /* tổ đội (128): chỉ chủ đội mở phòng */
  if(!fb()){toast('Cần đăng nhập tài khoản (online) để lập đội',2600);return;}
  if(!veOK()){toast('Hết vé Bí Cảnh',2200);return;}
  BI=biId||'tuyet-nguyen';STARTED=false;
  var rid=ME,o={meta:{host:ME,bi:BI,state:'lobby',t:SV()},mem:{}};o.mem[ME]=mem();
  RREF=DB.ref('bicanh/'+rid);
  try{RREF.onDisconnect().remove();}catch(e){}
  RREF.set(o).then(function(){ROOM=rid;HOST=true;nghe();hien();moiToDoi();}).catch(function(e){RREF=null;loi('mở phòng đội',e);});
}
function moiToDoi(){   /* tổ đội (128): chủ đội mở phòng => tự mời cả đội hiện tại (thành viên chỉ bấm Nhận) */
  var a=[];try{a=(root.TTGTODOI&&TTGTODOI.coDoi()&&TTGTODOI.laChu()&&TTGTODOI.thanhVienKhac())||[];}catch(e){}
  a.forEach(function(u){try{DB.ref('bicanhMsg/'+u).push({from:ME,to:u,k:'moi',ts:SV(),ten:myName(),rid:ROOM,bid:BI,bten:biTen(BI)}).catch(function(){});}catch(e){}});
  if(a.length)toast('Đã mời '+a.length+' đồng đội trong tổ đội',2200);}
function vao(rid){
  if(ROOM){toast('Bạn đang trong một đội');return;}
  if(!root.TTGBICANH||TTGBICANH.dangChay()){return;}
  if(!fb()){toast('Cần đăng nhập tài khoản để vào đội');return;}
  if(!veOK()){toast('Hết vé Bí Cảnh',2200);return;}
  var r=DB.ref('bicanh/'+rid);
  r.once('value').then(function(sn){
    var v=sn.val(),n;
    if(!v||!v.meta||v.meta.state!=='lobby'||v.meta.host!==rid){toast('Đội không còn nữa',2200);return;}
    n=Object.keys(v.mem||{}).length;
    if(n>=CFGD.toiDa){toast('Đội đã đầy',2200);return;}
    r.child('mem/'+ME).onDisconnect().remove();
    return r.child('mem/'+ME).set(mem()).then(function(){RREF=r;ROOM=rid;HOST=false;BI=v.meta.bi;STARTED=false;nghe();hien();});
  }).catch(function(e){loi('vào đội',e);});
}
function nghe(){
  RCB=function(sn){
    var v=sn.val();
    if(!v){if(STARTED||!ROOM)return;if(!HOST){toast('Đội đã giải tán',2200);don();}return;}
    META=v.meta||null;MEM=v.mem||{};
    if(!HOST&&!STARTED&&!MEM[ME]){toast('Bạn không còn trong đội',2200);don();return;}
    if(META&&META.state==='run'&&!STARTED){batDauChung();return;}
    render();};
  RREF.on('value',RCB,function(e){loi('theo dõi phòng đội',e);});
}
/* dọn trạng thái cục bộ (không đụng Firebase) */
function don(){
  try{if(RREF&&RCB)RREF.off('value',RCB);}catch(e){}
  clearInterval(CDOWN);CDOWN=0;if(CDEL){try{CDEL.parentNode.removeChild(CDEL);}catch(e){}CDEL=null;}
  ROOM=null;HOST=false;META=null;MEM={};RREF=null;RCB=null;STARTED=false;PEERS=null;an();}
/* rời đội / giải tán (chủ xóa cả phòng, khách xóa phần mình) */
function roi(room){
  if(room&&room!==ROOM)return;
  var r=RREF,h=HOST,st=STARTED;
  try{
    if(r){
      if(h){   /* đang chơi: chờ 8 giây mới xóa phòng để máy chậm còn nhận kết thúc / chốt rương (bước 6) */
        setTimeout(function(){r.remove().then(function(){try{r.onDisconnect().cancel();}catch(e){}}).catch(function(){});},st?8000:0);}
      else{r.child('mem/'+ME).remove().then(function(){try{r.child('mem/'+ME).onDisconnect().cancel();}catch(e){}}).catch(function(){});}}
  }catch(e){}
  don();}

/* ---------- bắt đầu cùng nhau ---------- */
function batDauDoi(){
  if(!HOST||!META||META.state!=='lobby')return;
  var u,bad=[];
  for(u in MEM)if(!MEM[u].ve)bad.push(MEM[u].n||'?');
  if(bad.length){toast(bad.join(', ')+' hết vé, chưa bắt đầu được',3000);return;}
  if(!veOK()){toast('Bạn hết vé Bí Cảnh');return;}
  var seed=gio().toString(36)+'-'+Math.floor(Math.random()*1e9).toString(36);
  RREF.child('meta').update({state:'run',seed:seed,t0:gio()+CFGD.demNguoc,dur:TTGBICANH.CFG.thoiGianMs}).catch(function(e){loi('bắt đầu',e);});
}
function batDauChung(){   /* chạy trên MỌI máy khi meta.state === 'run' */
  if(STARTED)return;STARTED=true;
  var t0=+META.t0||gio();
  an();
  var d=document.createElement('div');
  d.style.cssText='position:fixed;left:0;top:0;right:0;bottom:0;z-index:80;display:flex;align-items:center;justify-content:center;background:rgba(5,10,30,.78);color:#ffd45c;font:bold 16vh "Noto Serif",Georgia,serif;text-shadow:0 3px 0 #000,0 0 18px rgba(255,200,60,.7);pointer-events:auto';
  (document.getElementById('ttg-root')||document.body).appendChild(d);CDEL=d;
  function tick(){
    var left=t0-gio();
    if(left>0){d.textContent=String(Math.ceil(left/1000));return;}
    clearInterval(CDOWN);CDOWN=0;try{d.parentNode.removeChild(d);}catch(e){}CDEL=null;
    var ok=false,m=META;
    try{TTGBICANH.close();}catch(e){}
    try{ok=!!TTGBICANH.batDau(m.bi,{seed:m.seed,t0:m.t0,now:gio,room:ROOM,mem:Object.keys(MEM)});}catch(e){console.warn('[Đội Bí Cảnh] vào map lỗi',e);}
    if(!ok){toast('Không vào được Bí Cảnh cùng đội');roi(ROOM);}
    else{try{if(RREF&&RCB)RREF.off('value',RCB);}catch(e){}}   /* bước 6: đã vào map thì 127 tự nghe mob/chest/gate/mem, bỏ nghe cả phòng cho nhẹ */
  }
  tick();if(STARTED&&!CDEL)return;CDOWN=setInterval(tick,150);
}

/* ---------- mời người online ---------- */
function moi(uid){
  if(!HOST||!META)return;
  try{DB.ref('bicanhMsg/'+uid).push({from:ME,to:uid,k:'moi',ts:SV(),ten:myName(),rid:ROOM,bid:META.bi,bten:biTen(META.bi)}).then(function(){toast('Đã gửi lời mời',1500);}).catch(function(e){loi('gửi lời mời',e);});}catch(e){loi('gửi lời mời',e);}
}
function kick(uid){if(HOST&&RREF&&uid!==ME)RREF.child('mem/'+uid).remove().catch(function(e){loi('mời ra',e);});}

/* ---------- giao diện: dùng CHUNG bảng Lập đội của Tháp (118: TTGTHAP.doiUI) - khung to, 5 ô, nhân vật + thú trên bệ, danh hiệu, biệt danh ---------- */
var INV=null;
function xacNhan(msg,ok){   /* giải tán / rời đội luôn hỏi lại, tránh bấm nhầm */
  if(root.TTGTBAO&&TTGTBAO.confirm)TTGTBAO.confirm(msg,[{t:'Đồng ý',cb:ok},{t:'Hủy'}]);else ok();}
/* bảng đội đang là bảng chính: nếu bị đóng bởi bất cứ thứ gì khác (chạm ngoài, phím Esc...) mà vẫn còn trong đội thì tự mở lại, KHÔNG tự giải tán */
setInterval(function(){
  if(!ROOM||STARTED||!UI())return;
  if(!document.querySelector('.tp-pp .dt-g'))render();},700);
function hien(){
  if(ROOM&&RREF){var o={ve:veOK()},p=pfStr();if(p)o.pf=p;try{RREF.child('mem/'+ME).update(o).catch(function(){});}catch(e){}}
  render();}
function an(){try{if(UI())UI().dong();}catch(e){}dongMoi();}
function dongMoi(){if(INV){try{INV.remove();}catch(e){}INV=null;}}
function slots(){
  var us=Object.keys(MEM).sort(function(a,b){if(a===ROOM)return -1;if(b===ROOM)return 1;return (MEM[a].t||0)-(MEM[b].t||0);}),a=[],i,u,m,p;
  for(i=0;i<us.length&&i<CFGD.toiDa;i++){
    u=us[i];m=MEM[u]||{};p=null;
    try{if(typeof m.pf==='string'&&m.pf.length<=4000)p=UI().sach(JSON.parse(m.pf));}catch(e){p=null;}
    if(!p)p={ten:String(m.n||'Người chơi').slice(0,20),dh:'',nv:'',nvDef:'',lv:0,model:null};
    p.ten=String(m.n||p.ten).slice(0,20);p.loai=u===ME?'nguoi':'ban';p.truong=(u===ROOM);p.tid=u;
    if(u===ME){try{var mine=UI().hoSoMinh();p.dh=mine.dh;p.nv=mine.nv;p.nvDef=mine.nvDef;p.lv=mine.lv;p.model=mine.model;}catch(e){}}   /* ô của mình luôn vẽ theo dữ liệu mới nhất */
    a.push(p);}
  return a;}
function render(){
  var u=UI(),sl,bad=[],k,i,nut=[],ft,tt;
  if(!ROOM||!u)return;
  if(INV&&!INV.isConnected)INV=null;
  sl=slots();for(k in MEM)if(!MEM[k].ve)bad.push(String(MEM[k].n||'?'));
  tt=META&&META.bi?META.bi:BI;
  ft='Đội <b>'+esc(biTen(tt))+'</b> · '+sl.length+'/'+CFGD.toiDa+' người · tốn <b>1 vé</b> · '+(HOST?'bạn là chủ đội: mời bạn bè rồi bấm Bắt đầu':'chờ chủ đội bắt đầu')+(bad.length?' · <b style="color:#ff8a7a">hết vé: '+esc(bad.join(', '))+'</b>':'');
  if(HOST){
    nut.push({t:'Bắt đầu',pri:1,keep:1,cb:batDauDoi});
    nut.push({t:'Mời',pri:1,keep:1,cb:function(){bangMoi();}});
    nut.push({t:'Giải tán',keep:1,cb:function(){xacNhan('Giải tán đội?',function(){roi(ROOM);});}});
  }else nut.push({t:'Rời đội',keep:1,cb:function(){xacNhan('Rời khỏi đội?',function(){roi(ROOM);});}});
  u.ve({tit:'Lập đội',slots:sl,ft:ft,nut:nut,onAdd:HOST&&sl.length<CFGD.toiDa?bangMoi:null,onKick:HOST?kick:null});}
/* khung Mời: người đang online (thapPres), giao diện cùng kiểu khung Mời của Tháp; làm mới mỗi 3 giây khi đang mở */
function bangMoi(){
  var u=UI();if(!HOST||!u||INV)return;
  try{u.css();}catch(e){}
  var ov=document.createElement('div');ov.className='tp on tp-inv';
  ov.innerHTML='<div class="inv-b"><div class="inv-t">Mời</div><div class="inv-l"></div><div class="inv-n"><button type="button" class="inv-bt sec" data-a="x">Đóng</button></div></div>';
  (document.getElementById('ttg-root')||document.body).appendChild(ov);INV=ov;
  var L=ov.querySelector('.inv-l'),da={};
  function ve(){
    var h='',n=0,i,p;
    if(PEERS)for(i=0;i<PEERS.length;i++){p=PEERS[i];if(MEM[p.uid])continue;n++;
      h+='<div class="inv-p"><span>'+esc(p.name)+'</span><button type="button" class="inv-bt sm" data-inv="'+esc(p.uid)+'">'+(da[p.uid]?'Đã mời':'Mời')+'</button></div>';}
    L.className='inv-l'+(n?' has':'');L.innerHTML=n?h:(PEERLOAD||!PEERS?'Đang tìm người online…':'Chưa có người chơi nào online');}
  function hoi(){if(!ov.isConnected){return;}PEERS=null;PEERLOAD=false;taiPeers2(function(){if(ov.isConnected)ve();});}
  ov._ve=ve;ve();hoi();
  var iv=setInterval(function(){if(!ov.isConnected){clearInterval(iv);return;}hoi();},3000);
  ov.addEventListener('click',function(ev){
    var t=ev.target,a=t.getAttribute&&t.getAttribute('data-a'),id=t.getAttribute&&t.getAttribute('data-inv');
    if(id){da[id]=1;moi(id);ve();return;}
    if(a==='x'){clearInterval(iv);dongMoi();}});}
function taiPeers2(cb){
  if(!DB){cb();return;}PEERLOAD=true;
  DB.ref('thapPres').once('value').then(function(sn){
    var o=sn.val()||{},a=[],k;
    for(k in o){if(k===ME||MEM[k])continue;var p=o[k];if(!p||!p.name||gio()-(+p.t||0)>CFGD.thuCuMs)continue;a.push({uid:k,name:String(p.name).slice(0,20)});}
    a.sort(function(x,y){return x.name<y.name?-1:1;});
    PEERS=a.slice(0,CFGD.peerToiDa);PEERLOAD=false;cb();
  }).catch(function(e){PEERLOAD=false;PEERS=[];loi('đọc danh sách người online',e);cb();});}

root.TTGBCDOI={open:mo,roi:roi,trongDoi:function(){return !!ROOM;},laChu:function(){return HOST;},
  _t:{vao:vao,batDauDoi:batDauDoi,mem:function(){return MEM;},meta:function(){return META;}}};
})(typeof window!=='undefined'?window:globalThis);
