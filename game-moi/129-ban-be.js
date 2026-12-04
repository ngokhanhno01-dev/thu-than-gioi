/* 129-ban-be.js - BẠN BÈ (03/12/2026). Module TTGBANBE.
   GIAO DIỆN: icon "Bạn bè" trong #ttg-luu-bar (cạnh icon Đội, cạnh vòng EXP, chấm đỏ = số lời mời chờ) -> bảng 3 tab: Danh sách | Kết bạn | Lời mời.
     Ảnh: game-moi/ban-be/ (khung, tab-sang, tab-toi, hang, btn-chat, btn-moi, btn-xoa, nut-dong, icon). Chữ "BẠN BÈ" + mọi chữ viết bằng code. Toạ độ tính theo ảnh khung 1075x870 (SLOT/hằng số bên dưới).
   LUẬT: tối đa CFGB.toiDa bạn (50). Kết bạn = gửi lời mời, bên kia bấm Nhận mới thành bạn (2 chiều). Xóa bạn xóa cả 2 phía. Chấm xanh = đang online (presence/{uid} có sẵn của 86c-online-chat.js), xám = Offline.
   TÌM NGƯỜI: gõ ID (6-9 chữ số) hoặc biệt danh chính xác. ID số ngắn do game tự cấp lần đầu vào game (friendId/{id} -> {u,n,av}; friendIdOf/{uid} -> id). Tìm biệt danh dùng Firestore nicks/{nickKey} có sẵn.
   NÚT TRÊN HÀNG BẠN: chat (chat riêng, xem CHAT bên dưới) | Mời (chỉ khi bạn đang online: mời vào Tổ đội qua TTGTODOI.moiBan) | thùng rác (xóa bạn).
   FIREBASE (luật trong RTDB_RULES_V9.json: friends, friendReq, friendId, friendIdOf): friends/{uid}/{fuid}={n,av,t} | friendReq/{đến}/{từ}={n,av,t} | friendId/{id}={u,n,av,t} | friendIdOf/{uid}=id.
     Nhận lời mời = 1 lệnh update nguyên tử: friends/{mình}/{từ}, friends/{từ}/{mình}, xóa friendReq/{mình}/{từ}. Chưa dán luật mới thì chỉ mất tính năng bạn bè (console.warn + thông báo rõ).
   CHAT RIÊNG (bước 2): hộp thư friendMsg/{người nhận}/{mid} = {from,n,x(chữ <=120),ts}; chỉ gửi được cho người đang là bạn (luật kiểm friends/{nhận}/{mình}). Người nhận nghe hộp thư của mình, lưu vào máy
     (localStorage ttg_bbchat_v1_{uid}, tối đa 30 tin/bạn, KHÔNG đồng bộ đám mây) rồi XÓA khỏi hộp thư => bạn offline vẫn nhận được khi online lại. Tin chưa đọc: số đỏ trên nút chat + trên icon Bạn bè + thông báo nổi.
   Ảnh đại diện = đầu nhân vật cắt từ ảnh chọn nhân vật (av = "giới|skin"). API: TTGBANBE.open() | .close() | .soLoiMoi() | .danhSach() | .CFG */
(function(root){
'use strict';
if(root.TTGBANBE)return;
var CFGB={dir:'game-moi/ban-be/',toiDa:50,nutTl:1,thuMuc:'game-moi/nhan-vat/'};
var FW=1075,FH=870;                 /* kích thước ảnh khung */
var PT={},PTI=0,ME=null,DB=null,OFF=0,FR={},REQ={},PRES={},PL={},FRL=false,REQL=false,MYID='',TAB=0,RES=null,RESMSG='',CSSOK=false,ov=null,fr=null,E={},open_=false,LISTEN=null,CLAIMING=false,CH={},UN={},CHW=null,MSGR=null,MSGC=null,LASTT={},CHLOAD=false;
/* chấm xanh online: mục presence phải CÒN SỐNG (t mới trong 150s; 86c-online-chat.js ghi lại t mỗi 30s). Mục "ma" (máy tắt đột ngột) không tính online. */
function capOn(k){var t=PT[k],now=Date.now()+(function(){try{return root.TTGNET&&TTGNET.offset?(+TTGNET.offset()||0):0;}catch(e){return 0;}})(),on=!!t&&(t===1||now-t<150000);if(PRES[k]!==on){PRES[k]=on;ve();}}

function $(i){return document.getElementById(i);}
function noop(){}
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function toast(t,ms){if(root.TTGTBAO&&TTGTBAO.toast)TTGTBAO.toast(t,ms||2200);else console.log('[Bạn bè]',t);}
function myName(){try{return String((root.TTGACC&&TTGACC.nick)||(root.TTGNHANVAT&&TTGNHANVAT.ten&&TTGNHANVAT.ten())||'Người chơi').slice(0,20);}catch(e){return 'Người chơi';}}
function myAv(){try{return TTGNHANVAT.gioi()+'|'+TTGNHANVAT.skin();}catch(e){return 'nu|mac-dinh';}}
function SV(){return firebase.database.ServerValue.TIMESTAMP;}
function permErr(e){return !!(e&&/permission/i.test(String(e.code||e.message)));}
function loi(viec,e){
  var m=String(e&&(e.code||e.message)||'');console.warn('[Bạn bè] lỗi '+viec+':',m);
  if(permErr(e))toast('Chưa dán luật Firebase mới (RTDB_RULES_V9.json) nên chưa dùng được bạn bè',3600);
  else toast('Lỗi '+viec+(m?': '+m.slice(0,60):''),2600);}
function nickKey(n){return String(n||'').trim().replace(/\s+/g,' ').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').replace(/[^a-z0-9]/g,'');}

/* ---------- ảnh đại diện (đầu nhân vật) ---------- */
function avUrl(av){
  var p=String(av||'').split('|'),g=p[0]==='nam'?'nam':'nu',s=/^[a-z0-9-]{1,30}$/.test(p[1]||'')?p[1]:'mac-dinh',f=g;
  try{f=TTGNHANVAT.thuMuc(g,s);}catch(e){}
  return CFGB.thuMuc+f+'/'+s+'-chon.png?v=1';}

/* ---------- Firebase ---------- */
function fb(){
  try{
    if(!(root.firebase&&firebase.apps&&firebase.apps.length&&firebase.auth&&firebase.database))return false;
    var u=firebase.auth().currentUser;if(!u||u.isAnonymous)return false;
    if(ME===u.uid&&DB)return true;
    if(ME&&ME!==u.uid)don();
    ME=u.uid;DB=firebase.database();
    try{DB.ref('.info/serverTimeOffset').on('value',function(s){OFF=+s.val()||0;});}catch(e){}
    nghe();ensureId();
    return true;
  }catch(e){console.warn('[Bạn bè]',e);return false;}
}
setInterval(function(){fb();},4000);
function don(){
  try{if(LISTEN){LISTEN.f.off('value',LISTEN.fc);LISTEN.r.off('value',LISTEN.rc);}}catch(e){}
  try{if(MSGR&&MSGC)MSGR.off('child_added',MSGC);}catch(e){}MSGR=null;MSGC=null;
  LISTEN=null;Object.keys(PL).forEach(function(u){try{PL[u].off();}catch(e){}});PL={};
  FR={};REQ={};PRES={};PT={};FRL=false;REQL=false;MYID='';CH={};UN={};CHW=null;CHLOAD=false;ME=null;DB=null;ve();huy_();}
function nghe(){
  var f=DB.ref('friends/'+ME),r=DB.ref('friendReq/'+ME);
  var fc=function(sn){onFr(sn.val()||{});},rc=function(sn){onReq(sn.val()||{});},er=function(e){console.warn('[Bạn bè] không nghe được (luật RTDB chưa dán?):',e&&e.message);};
  f.on('value',fc,er);r.on('value',rc,er);LISTEN={f:f,r:r,fc:fc,rc:rc};
  chLoad();MSGR=DB.ref('friendMsg/'+ME);MSGC=onMsg;MSGR.on('child_added',onMsg,er);}
function onFr(v){
  var u,moi=[];
  if(FRL)for(u in v)if(!FR[u])moi.push(v[u]&&v[u].n||'Người chơi');
  FR=v;FRL=true;
  Object.keys(PL).forEach(function(k){if(!FR[k]){try{PL[k].off();}catch(e){}delete PL[k];delete PRES[k];delete PT[k];}});
  Object.keys(FR).forEach(function(k){if(PL[k])return;var rf=DB.ref('presence/'+k);PL[k]=rf;rf.on('value',function(s){var v=s.val();PT[k]=s.exists()?(+(v&&v.t)||1):0;capOn(k);},noop);});
  if(!PTI)PTI=setInterval(function(){Object.keys(PT).forEach(capOn);},30000);
  if(moi.length)toast(moi[0]+' đã trở thành bạn của bạn',2400);
  ve();}
function onReq(v){
  var u,n=0;
  if(REQL)for(u in v)if(!REQ[u]){n++;toast((v[u]&&v[u].n||'Một người chơi')+' muốn kết bạn với bạn',3000);break;}
  REQ=v;REQL=true;ve();}
function ensureId(){
  if(CLAIMING)return;CLAIMING=true;
  DB.ref('friendIdOf/'+ME).once('value').then(function(sn){
    var id=sn.val();
    if(id){MYID=String(id);ve();DB.ref('friendId/'+MYID).update({n:myName(),av:myAv()}).catch(noop);CLAIMING=false;return;}
    return claim(0);
  }).catch(function(e){CLAIMING=false;console.warn('[Bạn bè] không lấy được ID (luật RTDB chưa dán?):',e&&e.message);});}
function claim(k){
  var id=String(1000000+Math.floor(Math.random()*9000000)),u={};
  u['friendId/'+id]={u:ME,n:myName(),av:myAv(),t:SV()};u['friendIdOf/'+ME]=id;
  return DB.ref().update(u).then(function(){MYID=id;CLAIMING=false;ve();}).catch(function(e){
    if(permErr(e)&&k<6)return claim(k+1);   /* trùng ID thì thử số khác */
    CLAIMING=false;console.warn('[Bạn bè] không cấp được ID:',e&&e.message);});}
try{window.addEventListener('ttg-acc-nick',function(){if(DB&&MYID)DB.ref('friendId/'+MYID).update({n:myName(),av:myAv()}).catch(noop);});}catch(e){}

/* ---------- hành động ---------- */
function soBan(){return Object.keys(FR).length;}
function guiMoi(p){   /* p = {uid,n,av} */
  if(!fb()){toast('Cần đăng nhập tài khoản (online) để kết bạn',2800);return;}
  if(p.uid===ME){toast('Đó là bạn mà 😄',1800);return;}
  if(FR[p.uid]){toast('Hai bạn đã là bạn bè rồi',2000);return;}
  if(soBan()>=CFGB.toiDa){toast('Danh sách bạn đã đầy ('+CFGB.toiDa+')',2400);return;}
  if(REQ[p.uid]){nhan(p.uid);return;}   /* người đó đã mời mình: coi như nhận luôn */
  DB.ref('friendReq/'+p.uid+'/'+ME).set({n:myName(),av:myAv(),t:SV()}).then(function(){toast('Đã gửi lời mời kết bạn',2000);if(RES&&RES.uid===p.uid){RES.sent=1;ve();}}).catch(function(e){loi('gửi lời mời',e);});}
function nhan(from){
  var q=REQ[from];if(!q||!fb())return;
  if(soBan()>=CFGB.toiDa){toast('Danh sách bạn đã đầy ('+CFGB.toiDa+')',2400);return;}
  var u={};
  u['friends/'+ME+'/'+from]={n:String(q.n||'Người chơi').slice(0,20),av:String(q.av||'').slice(0,40),t:SV()};
  u['friends/'+from+'/'+ME]={n:myName(),av:myAv(),t:SV()};
  u['friendReq/'+ME+'/'+from]=null;
  DB.ref().update(u).catch(function(e){loi('nhận lời mời',e);});
  try{DB.ref('friendReq/'+from+'/'+ME).remove().catch(noop);}catch(e){}}
function tuChoi(from){if(!fb())return;DB.ref('friendReq/'+ME+'/'+from).remove().catch(function(e){loi('từ chối',e);});}
function xoaBan(f){
  if(!fb())return;
  var n=esc(FR[f]&&FR[f].n||'người này');
  var go=function(){var u={};u['friends/'+ME+'/'+f]=null;u['friends/'+f+'/'+ME]=null;DB.ref().update(u).then(function(){toast('Đã xóa bạn',1600);}).catch(function(e){loi('xóa bạn',e);});};
  if(root.TTGTBAO&&TTGTBAO.confirm)TTGTBAO.confirm('Xóa <b>'+n+'</b> khỏi danh sách bạn bè?',[{t:'Xóa',cls:'d',cb:go},{t:'Hủy'}]);else go();}
function moiDoi(f){
  if(!PRES[f]){toast('Bạn này đang offline',1800);return;}
  if(root.TTGTODOI&&TTGTODOI.moiBan)TTGTODOI.moiBan(f);else toast('Tổ đội chưa sẵn sàng',1800);}
function sao(){
  if(!MYID)return;
  try{if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(MYID).then(function(){toast('Đã sao chép ID '+MYID,1600);}).catch(function(){toast('ID của bạn: '+MYID,2600);});return;}}catch(e){}
  toast('ID của bạn: '+MYID,2600);}

/* ---------- chat riêng ---------- */
var CHKEY='ttg_bbchat_v1',CHMAX=30,CHDAY=7*864e5;
function chLoad(){if(CHLOAD)return;CHLOAD=true;try{var o=JSON.parse(localStorage.getItem(CHKEY+'_'+ME)||'null');if(o&&typeof o==='object'){CH=o.h&&typeof o.h==='object'?o.h:{};UN=o.u&&typeof o.u==='object'?o.u:{};}}catch(e){CH={};UN={};}}
function chSave(){try{localStorage.setItem(CHKEY+'_'+ME,JSON.stringify({h:CH,u:UN}));}catch(e){}}
function chAdd(f,m,x,ts){var a=CH[f]||(CH[f]=[]);a.push({m:m,x:x,ts:ts});while(a.length>CHMAX)a.shift();}
function onMsg(sn){
  var v=sn.val(),f;try{sn.ref.remove().catch(noop);}catch(e){}
  if(!v||typeof v.from!=='string'||typeof v.x!=='string')return;
  f=v.from;
  if(!FRL){setTimeout(function(){xuLyMsg(v);},700);return;}   /* chưa biết danh sách bạn: đợi chút (tin đã bị xóa khỏi hộp thư nên giữ lại trong bộ nhớ) */
  xuLyMsg(v);}
function xuLyMsg(v){
  var f=v.from;
  if(!FR[f])return;                                           /* không còn là bạn: bỏ */
  var ts=+v.ts||Date.now();if(Date.now()-ts>CHDAY)return;
  chAdd(f,0,String(v.x).slice(0,120),ts);
  if(open_&&CHW===f){UN[f]=0;}
  else{UN[f]=(UN[f]||0)+1;var nw=Date.now();if(!LASTT[f]||nw-LASTT[f]>8000){LASTT[f]=nw;toast((FR[f].n||'Bạn')+': '+String(v.x).slice(0,40),2600);}}
  chSave();ve();}
function guiChat(f,text){
  text=String(text||'').replace(/\s+/g,' ').trim().slice(0,120);
  if(!text)return false;
  if(!fb()||!FR[f])return false;
  var nw=Date.now();if(LASTT._s&&nw-LASTT._s<700){toast('Gửi chậm lại một chút nhé',1200);return false;}LASTT._s=nw;
  DB.ref('friendMsg/'+f).push({from:ME,n:myName(),x:text,ts:SV()}).catch(function(e){loi('gửi tin nhắn',e);});
  chAdd(f,1,text,Date.now()+OFF);chSave();ve();return true;}
function soChuaDoc(){var n=0,k;for(k in UN)if(FR[k])n+=(+UN[k]||0);return n;}
function chat(f){
  if(!FR[f])return;CHW=f;UN[f]=0;chSave();
  E.ls.scrollTop=0;ve();setTimeout(function(){try{E.chin.focus();}catch(e){}},50);}
function thoatChat(){CHW=null;try{E.chin.value='';}catch(e){}setTab(0);}
function chatHtml(f){
  var a=CH[f]||[],h='',i,m,t,d;
  if(!a.length)return '<div class="bb-empty" style="padding-top:calc(var(--u)*70)">Chưa có tin nhắn.<br>Hãy gửi lời chào đầu tiên! 👋</div>';
  for(i=0;i<a.length;i++){m=a[i];d=new Date(m.ts);t=('0'+d.getHours()).slice(-2)+':'+('0'+d.getMinutes()).slice(-2);
    h+='<div class="bb-bb '+(m.m?'me':'ot')+'"><div><span>'+esc(m.x)+'</span><small>'+t+'</small></div></div>';}
  return h;}

/* ---------- tìm người ---------- */
function tim(){
  var q=String(E.inp.value||'').trim().replace(/\s+/g,' ');
  if(TAB===0){ve();return;}   /* tab Danh sách: lọc tại chỗ */
  RES=null;RESMSG='';
  if(!q){RESMSG='Nhập ID hoặc biệt danh để tìm';ve();return;}
  if(!fb()){RESMSG='Cần đăng nhập tài khoản (online) để tìm bạn';ve();return;}
  RESMSG='Đang tìm…';ve();
  var done=function(p,msg){RES=p;RESMSG=msg||'';ve();};
  if(/^\d{6,9}$/.test(q)){
    DB.ref('friendId/'+q).once('value').then(function(sn){var v=sn.val();
      if(!v||!v.u)return done(null,'Không có người chơi nào có ID này');
      done({uid:v.u,n:v.n||'Người chơi',av:v.av,id:q});
    }).catch(function(e){done(null,'Lỗi tìm kiếm');loi('tìm ID',e);});
    return;}
  var k=nickKey(q);
  if(!k||!(root.firebase&&firebase.firestore)){done(null,'Biệt danh không hợp lệ');return;}
  firebase.firestore().collection('nicks').doc(k).get().then(function(d){
    if(!d.exists)return done(null,'Không tìm thấy biệt danh "'+q+'" (gõ đúng tên, hoặc dùng ID)');
    var x=d.data()||{},uid=x.uid;
    if(!uid)return done(null,'Không tìm thấy người chơi này');
    var p={uid:uid,n:x.nick||q};
    return DB.ref('friendIdOf/'+uid).once('value').then(function(s2){
      var id=s2.val();if(!id)return done(p);
      return DB.ref('friendId/'+id).once('value').then(function(s3){var v=s3.val()||{};p.id=String(id);p.av=v.av;if(v.n)p.n=v.n;done(p);});
    });
  }).catch(function(e){done(null,'Lỗi tìm kiếm');loi('tìm biệt danh',e);});}

/* ---------- giao diện ---------- */
function css(){
  if(CSSOK)return;CSSOK=true;
  var s=document.createElement('style'),D=CFGB.dir,u='var(--u)';
  function px(n){return 'calc('+u+'*'+n+')';}
  s.textContent=
  '#ttg-luu-bar #bb-fab{position:relative;width:calc(var(--sz,36px)*'+CFGB.nutTl+');height:calc(var(--sz,36px)*'+CFGB.nutTl+');background:url('+D+'icon.webp?v=1) center/contain no-repeat;filter:drop-shadow(0 1px 2px rgba(0,0,0,.6))}'+
  '#bb-fab i{display:none;position:absolute;right:-3px;top:-3px;min-width:16px;padding:0 3px;font:normal 15px/16px "VT323",monospace;font-style:normal;text-align:center;color:#fff;background:#d6262b;border:1px solid #fff;border-radius:8px;pointer-events:none}#bb-fab.co i{display:block}'+
  '.bbo{position:fixed;left:0;top:0;right:0;bottom:0;z-index:62;display:none;align-items:center;justify-content:center;background:rgba(3,4,18,.72);font-family:"Noto Sans","Segoe UI",system-ui,sans-serif;-webkit-tap-highlight-color:transparent;touch-action:manipulation}'+
  '.bbo.on{display:flex}'+
  '.bbf{position:relative;width:min(98vw,calc(96vh*'+FW+'/'+FH+'));aspect-ratio:'+FW+'/'+FH+';background:url('+D+'khung.webp?v=1) 0 0/100% 100% no-repeat;--u:1px;animation:bb-in .18s ease-out;image-rendering:pixelated}'+
  '@keyframes bb-in{from{opacity:0;transform:scale(.95)}to{opacity:1;transform:none}}'+
  '.bbf>*{position:absolute;box-sizing:border-box}'+
  '.bb-t{display:flex;align-items:center;justify-content:center;font-family:"Noto Serif","Palatino Linotype",Georgia,serif;font-weight:900;letter-spacing:'+px(2)+';font-size:'+px(46)+';color:#4a2306;text-shadow:0 '+px(2)+' 0 rgba(255,236,160,.8);pointer-events:none}'+
  '.bb-x{padding:0;border:0;background:url('+D+'nut-dong.webp?v=1) 0 0/100% 100% no-repeat;cursor:pointer;image-rendering:pixelated}.bb-x:active{filter:brightness(1.25)}'+
  '.bb-tab{display:flex;align-items:center;justify-content:center;background:url('+D+'tab-toi.webp?v=1) 0 0/100% 100% no-repeat;font-weight:800;font-size:'+px(27)+';color:#d7e4ff;text-shadow:'+px(2)+' '+px(2)+' 0 #07123a,'+px(-2)+' '+px(2)+' 0 #07123a,0 '+px(-2)+' 0 #07123a;cursor:pointer;image-rendering:pixelated}'+
  '.bb-tab.on{background-image:url('+D+'tab-sang.webp?v=1);color:#fff}'+
  '.bb-tab b{position:absolute;right:'+px(18)+';top:'+px(-6)+';min-width:'+px(26)+';height:'+px(26)+';padding:0 '+px(6)+';border-radius:'+px(13)+';background:#e0282e;border:'+px(3)+' solid #fff;color:#fff;font-size:'+px(17)+';line-height:'+px(20)+';text-align:center;display:none}.bb-tab b.on{display:block}'+
  '.bb-in{display:flex;align-items:center;gap:'+px(10)+';padding:0 '+px(16)+';background:#050c33;border:'+px(4)+' solid #f2c230;border-radius:'+px(12)+';color:#9fb0e6}'+
  '.bb-in input{flex:1;min-width:0;width:100%;background:transparent;border:0;outline:0;color:#fff;font-size:'+px(28)+';font-family:inherit;font-weight:600}.bb-in input::placeholder{color:#6f7fb8}'+
  '.bb-in span{font-size:'+px(26)+'}'+
  '.bb-btn{display:flex;align-items:center;justify-content:center;border:'+px(4)+' solid #b36d12;border-radius:'+px(12)+';background:linear-gradient(#ffe98a,#f0b52a 55%,#d98f12);color:#4a2306;font-weight:900;font-size:'+px(30)+';font-family:inherit;cursor:pointer;text-shadow:0 '+px(1.5)+' 0 rgba(255,244,190,.8);box-shadow:0 '+px(3)+' 0 #8a520b;padding:0 '+px(14)+'}.bb-btn:active{filter:brightness(1.12);transform:translateY('+px(2)+')}'+
  '.bb-btn.sm{font-size:'+px(24)+';height:'+px(52)+';min-width:'+px(112)+'}.bb-btn[disabled]{filter:grayscale(.85) brightness(.7);cursor:default;box-shadow:none}'+
  '.bb-ls{overflow-y:auto;overflow-x:hidden;-webkit-overflow-scrolling:touch;scrollbar-width:none}.bb-ls::-webkit-scrollbar{display:none}'+
  '.bb-row{position:relative;height:'+px(100)+';margin:0 0 '+px(3)+';border-style:solid;border-width:0 '+px(41)+' 0 '+px(128)+';border-image:url('+D+'hang.webp?v=1) 0 60 0 190 fill stretch;image-rendering:pixelated;box-sizing:border-box}'+
  '.bb-row>*{position:absolute}'+
  '.bb-av{left:'+px(-86)+';top:'+px(20)+';width:'+px(62)+';height:'+px(63)+';background-size:215% auto;background-position:50% 6%;background-repeat:no-repeat;image-rendering:pixelated;border-radius:'+px(4)+'}'+
  '.bb-av.q{background:#0b1650;display:flex;align-items:center;justify-content:center;color:#6f7fb8;font-size:'+px(34)+';font-weight:800}'+
  '.bb-dot{left:'+px(8)+';top:'+px(39)+';width:'+px(24)+';height:'+px(24)+';border-radius:50%;background:radial-gradient(circle at 35% 30%,#d8ff7a,#5fd116 60%,#2f8a08);box-shadow:0 0 0 '+px(2)+' #0a2a05}'+
  '.bb-dot.off{background:radial-gradient(circle at 35% 30%,#d8d8d8,#8a8a8a 60%,#555);box-shadow:0 0 0 '+px(2)+' #222}'+
  '.bb-nm{left:'+px(42)+';top:0;bottom:0;right:'+px(278)+';display:flex;flex-direction:column;justify-content:center;min-width:0;color:#fff;font-weight:800;font-size:'+px(33)+';line-height:1.1;text-shadow:0 '+px(2)+' 0 #02061c}'+
  '.bb-nm span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.bb-nm small{font-weight:600;font-size:'+px(21)+';color:#8fa0d8;text-shadow:none}'+
  '.bb-row.off .bb-nm span:first-child{color:#aab4d8}'+
  '.bb-acts{right:'+px(4)+';top:0;bottom:0;display:flex;align-items:center;gap:'+px(8)+'}'+
  '.bb-ic{position:relative;width:'+px(86)+';height:'+px(74)+';padding:0;border:0;background-color:transparent;background-size:100% 100%;background-repeat:no-repeat;cursor:pointer;image-rendering:pixelated}.bb-ic:active{filter:brightness(1.25);transform:scale('+'.94)}'+
  '.bb-ic.chat{background-image:url('+D+'btn-chat.webp?v=1)}.bb-ic.moi{background-image:url('+D+'btn-moi.webp?v=1)}.bb-ic.xoa{background-image:url('+D+'btn-xoa.webp?v=1)}'+
  '.bb-ic.moi span{position:absolute;left:0;right:0;bottom:'+px(2)+';text-align:center;font-weight:900;font-size:'+px(20)+';color:#fff;text-shadow:0 0 '+px(3)+' #5a2d00,0 '+px(2)+' 0 #5a2d00}'+
  '.bb-bb{display:flex;margin:0 0 '+px(8)+';padding:0 '+px(8)+'}.bb-bb.me{justify-content:flex-end}.bb-bb>div{max-width:78%;padding:'+px(8)+' '+px(14)+';border-radius:'+px(14)+';font-size:'+px(26)+';font-weight:600;line-height:1.25;word-break:break-word;color:#fff}'+
  '.bb-bb.ot>div{background:#0f2160;border:'+px(3)+' solid #2f56b8}.bb-bb.me>div{background:#8a5a0e;border:'+px(3)+' solid #f2c230;color:#fff7dc}'+
  '.bb-bb small{display:block;font-size:'+px(16)+';font-weight:600;opacity:.65;text-align:right;margin-top:'+px(2)+'}'+
  '.bb-hd{display:flex;align-items:center;gap:'+px(12)+';padding:0 '+px(10)+';background:#050c33;border:'+px(4)+' solid #f2c230;border-radius:'+px(12)+';color:#fff;font-weight:800;font-size:'+px(30)+'}.bb-hd .nm{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.bb-hd .bb-dot{position:static;flex:none}'+
  '.bb-ic .un{position:absolute;right:'+px(-4)+';top:'+px(-6)+';min-width:'+px(26)+';height:'+px(26)+';padding:0 '+px(6)+';border-radius:'+px(13)+';background:#e0282e;border:'+px(3)+' solid #fff;color:#fff;font-size:'+px(17)+';line-height:'+px(20)+';text-align:center;box-sizing:border-box;font-weight:800}'+
  '.bb-empty{padding:'+px(26)+' '+px(20)+';text-align:center;color:#8fa0d8;font-size:'+px(26)+';font-weight:600;line-height:1.35}'+
  '.bb-ft{display:flex;align-items:center;justify-content:space-between;gap:'+px(10)+';color:#9fb0e6;font-size:'+px(21)+';font-weight:700;padding:0 '+px(4)+';white-space:nowrap}'+
  '.bb-ft span{display:flex;align-items:center;white-space:nowrap;gap:'+px(5)+'}.bb-ft b{color:#ffd75a;letter-spacing:'+px(1)+'}.bb-ft button{height:'+px(36)+';font-size:'+px(19)+';min-width:'+px(92)+';padding:0 '+px(8)+';margin-left:'+px(6)+'}';
  document.head.appendChild(s);
  try{['khung','tab-sang','tab-toi','hang','btn-chat','btn-moi','btn-xoa','nut-dong','icon'].forEach(function(n){new Image().src=D+n+'.webp?v=1';});}catch(e){}}

function pos(c,x,y,w,h){var s=c.style;s.left='calc(var(--u)*'+x+')';s.top='calc(var(--u)*'+y+')';s.width='calc(var(--u)*'+w+')';s.height='calc(var(--u)*'+h+')';return c;}
function mk(tag,cls,x,y,w,h){var c=document.createElement(tag);c.className=cls||'';if(w!=null)pos(c,x,y,w,h);fr.appendChild(c);return c;}
function unit(){if(fr)fr.style.setProperty('--u',(fr.clientWidth/FW)+'px');}

function build(){
  if(ov)return;css();
  ov=document.createElement('div');ov.className='bbo';ov.setAttribute('role','dialog');ov.setAttribute('aria-label','Bạn bè');
  fr=document.createElement('div');fr.className='bbf';ov.appendChild(fr);
  E.title=mk('div','bb-t',336,150,410,72);E.title.textContent='BẠN BÈ';
  E.x=mk('button','bb-x',958,58,100,96);E.x.type='button';E.x.setAttribute('aria-label','Đóng');
  E.tab=[];[['Danh sách',130],['Kết bạn',400],['Lời mời',670]].forEach(function(t,i){
    var d=mk('div','bb-tab',t[1],262,262,66);d.textContent=t[0];d.setAttribute('data-tab',i);
    var b=document.createElement('b');d.appendChild(b);E.tab[i]=d;E.tab[i].b=b;});
  E.in=mk('div','bb-in',135,340,606,54);E.in.innerHTML='<span>🔍</span><input type="text" maxlength="24" placeholder="Nhập tên hoặc ID..." autocomplete="off" autocapitalize="off" spellcheck="false">';
  E.inp=E.in.querySelector('input');
  E.go=mk('button','bb-btn',752,340,194,54);E.go.type='button';E.go.textContent='Tìm';
  E.ls=mk('div','bb-ls',135,404,812,298);
  E.ft=mk('div','bb-ft',262,708,560,40);
  E.chhd=mk('div','bb-hd',135,266,812,62);E.chhd.style.display='none';
  E.chls=mk('div','bb-ls',135,336,812,302);E.chls.style.display='none';
  E.chinw=mk('div','bb-in',135,646,606,54);E.chinw.style.display='none';E.chinw.innerHTML='<input type="text" maxlength="120" placeholder="Nhập tin nhắn…" autocomplete="off" spellcheck="false">';E.chin=E.chinw.querySelector('input');
  E.chgo=mk('button','bb-btn',752,646,194,54);E.chgo.type='button';E.chgo.textContent='Gửi';E.chgo.style.display='none';
  document.body.appendChild(ov);
  ov.addEventListener('click',function(ev){if(ev.target===ov)close();});
  E.chhd.addEventListener('click',function(ev){if(ev.target.closest&&ev.target.closest('[data-a="back"]'))thoatChat();});
  var send=function(){if(CHW&&guiChat(CHW,E.chin.value)){E.chin.value='';}};
  E.chgo.addEventListener('click',function(){send();});
  E.chin.addEventListener('keydown',function(ev){if(ev.key==='Enter'){ev.preventDefault();send();}});
  E.x.addEventListener('click',function(ev){ev.stopPropagation();close();});
  E.tab.forEach(function(d){d.addEventListener('click',function(){setTab(+d.getAttribute('data-tab'));});});
  E.go.addEventListener('click',tim);
  E.inp.addEventListener('keydown',function(ev){if(ev.key==='Enter'){ev.preventDefault();tim();E.inp.blur();}});
  E.inp.addEventListener('input',function(){if(TAB===0)ve();});
  E.ls.addEventListener('click',function(ev){
    var b=ev.target.closest?ev.target.closest('[data-a]'):null;if(!b||b.disabled)return;
    var a=b.getAttribute('data-a'),u=b.getAttribute('data-u');
    if(a==='chat')chat(u);else if(a==='moi')moiDoi(u);else if(a==='xoa')xoaBan(u);
    else if(a==='nhan')nhan(u);else if(a==='bo')tuChoi(u);
    else if(a==='kb'&&RES)guiMoi(RES);});
  E.ft.addEventListener('click',function(ev){if(ev.target.closest&&ev.target.closest('[data-a="sao"]'))sao();});
  document.addEventListener('keydown',function(ev){if(open_&&(ev.key==='Escape'||ev.key==='Esc'))close();});
  window.addEventListener('resize',function(){if(open_)unit();});
  window.addEventListener('orientationchange',function(){setTimeout(function(){if(open_)unit();},250);});
}
function setTab(i){
  TAB=i;RES=null;RESMSG='';
  E.inp.value='';
  E.in.style.display=E.go.style.display=(i===2)?'none':'flex';
  E.inp.placeholder=i===0?'Tìm trong danh sách bạn…':'Nhập tên hoặc ID...';
  E.ls.scrollTop=0;ve();}

function avHtml(av){return av!==undefined?'<div class="bb-av" style="background-image:url('+esc(avUrl(av))+')"></div>':'<div class="bb-av q">?</div>';}
function rowHtml(inner,cls){return '<div class="bb-row'+(cls?' '+cls:'')+'">'+inner+'</div>';}
function ve(){   /* vẽ lại (an toàn khi bảng chưa mở: chỉ cập nhật chấm đỏ ở icon) */
  var n=soLoiMoi()+soChuaDoc(),f=$('bb-fab');
  if(f){f.classList.toggle('co',n>0);var c=f.querySelector('i');if(c)c.textContent=String(n>9?'9+':n);}
  if(!ov||!open_)return;
  n=soLoiMoi();
  if(CHW&&!FR[CHW])CHW=null;   /* bạn đã bị xóa khi đang chat */
  var inChat=!!CHW;
  E.tab.forEach(function(d){d.style.display=inChat?'none':'';});
  E.in.style.display=E.go.style.display=inChat?'none':(TAB===2?'none':'flex');
  E.ls.style.display=inChat?'none':'';
  E.chhd.style.display=inChat?'flex':'none';E.chls.style.display=inChat?'block':'none';E.chinw.style.display=inChat?'flex':'none';E.chgo.style.display=inChat?'flex':'none';
  if(inChat){
    var p=FR[CHW],on=!!PRES[CHW];
    var hh='<button type="button" class="bb-btn sm" data-a="back">‹ Quay lại</button><div class="bb-dot'+(on?'':' off')+'"></div><div class="nm">'+esc(String(p.n||'Bạn').slice(0,20))+(on?'':' <small style="font-weight:600;font-size:calc(var(--u)*21);color:#8fa0d8">Offline</small>')+'</div>';
    if(E.chhd._h!==hh){E.chhd.innerHTML=hh;E.chhd._h=hh;}
    var bh=chatHtml(CHW);if(E.chls._h!==bh){var near=E.chls._h===undefined||E.chls.scrollHeight-E.chls.scrollTop-E.chls.clientHeight<80;E.chls.innerHTML=bh;E.chls._h=bh;if(near)E.chls.scrollTop=E.chls.scrollHeight;}
    if(UN[CHW]){UN[CHW]=0;chSave();}
    var on2=Object.keys(FR).filter(function(u){return PRES[u];}).length,ft2='<span>Bạn bè <b>'+soBan()+'/'+CFGB.toiDa+'</b> · online <b>'+on2+'</b></span>';
    if(E.ft._h!==ft2){E.ft.innerHTML=ft2;E.ft._h=ft2;}
    return;}
  E.tab.forEach(function(d,i){d.classList.toggle('on',i===TAB);});
  E.tab[2].b.textContent=n>9?'9+':String(n);E.tab[2].b.classList.toggle('on',n>0);
  var h='',us,q;
  if(TAB===0){
    q=nickKey(E.inp.value);
    us=Object.keys(FR).filter(function(u){return !q||nickKey(FR[u].n).indexOf(q)>=0;}).sort(function(a,b){var oa=PRES[a]?1:0,ob=PRES[b]?1:0;if(oa!==ob)return ob-oa;return String(FR[a].n||'').localeCompare(String(FR[b].n||''));});
    if(!us.length)h='<div class="bb-empty">'+(soBan()?'Không có bạn nào khớp':'Bạn chưa có bạn bè.<br>Qua tab <b>Kết bạn</b> để tìm người chơi bằng ID hoặc biệt danh.')+'</div>';
    us.forEach(function(u){
      var p=FR[u],on=!!PRES[u],a='';
      var un=+UN[u]||0;
      a=(on||un)?'<button type="button" class="bb-ic chat" data-a="chat" data-u="'+esc(u)+'" aria-label="Chat">'+(un?'<b class="un">'+(un>9?'9+':un)+'</b>':'')+'</button>':'';
      a+=on?'<button type="button" class="bb-ic moi" data-a="moi" data-u="'+esc(u)+'" aria-label="Mời vào tổ đội"><span>Mời</span></button>':'';
      a+='<button type="button" class="bb-ic xoa" data-a="xoa" data-u="'+esc(u)+'" aria-label="Xóa bạn"></button>';
      h+=rowHtml(avHtml(p.av||'')+'<div class="bb-dot'+(on?'':' off')+'"></div><div class="bb-nm"><span>'+esc(String(p.n||'Người chơi').slice(0,20))+'</span>'+(on?'':'<small>Offline</small>')+'</div><div class="bb-acts">'+a+'</div>',on?'':'off');});
  }else if(TAB===1){
    if(RES){
      var r=RES,la=!!FR[r.uid],tu=r.uid===ME,bt;
      bt=tu?'<small style="color:#8fa0d8;font-weight:700;font-size:calc(var(--u)*22)">Là bạn</small>':la?'<small style="color:#8fa0d8;font-weight:700;font-size:calc(var(--u)*22)">Đã là bạn</small>':(r.sent?'<button type="button" class="bb-btn sm" disabled>Đã gửi</button>':'<button type="button" class="bb-btn sm" data-a="kb">Kết bạn</button>');
      h=rowHtml(avHtml(r.av===undefined?'':r.av)+'<div class="bb-dot off" style="visibility:hidden"></div><div class="bb-nm"><span>'+esc(String(r.n||'Người chơi').slice(0,20))+'</span>'+(r.id?'<small>ID: '+esc(r.id)+'</small>':'')+'</div><div class="bb-acts">'+bt+'</div>');
    }else h='<div class="bb-empty">'+esc(RESMSG||'Nhập ID (6-9 chữ số) hoặc biệt danh chính xác của người chơi rồi bấm Tìm.')+(MYID?'<br><br>ID của bạn: <b style="color:#ffd75a;font-size:calc(var(--u)*34)">'+esc(MYID)+'</b>':'')+'</div>';
  }else{
    us=Object.keys(REQ).sort(function(a,b){return (REQ[b].t||0)-(REQ[a].t||0);});
    if(!us.length)h='<div class="bb-empty">Chưa có lời mời kết bạn nào.</div>';
    us.forEach(function(u){var p=REQ[u];
      h+=rowHtml(avHtml(p.av||'')+'<div class="bb-dot off" style="visibility:hidden"></div><div class="bb-nm"><span>'+esc(String(p.n||'Người chơi').slice(0,20))+'</span><small>muốn kết bạn</small></div><div class="bb-acts"><button type="button" class="bb-btn sm" data-a="nhan" data-u="'+esc(u)+'">Nhận</button><button type="button" class="bb-ic xoa" data-a="bo" data-u="'+esc(u)+'" aria-label="Từ chối"></button></div>');});
  }
  if(E.ls._h!==h){var st=E.ls.scrollTop;E.ls.innerHTML=h;E.ls._h=h;E.ls.scrollTop=st;}
  var on=Object.keys(FR).filter(function(u){return PRES[u];}).length;
  var ft='<span>Bạn bè <b>'+soBan()+'/'+CFGB.toiDa+'</b> · online <b>'+on+'</b></span>'+(MYID?'<span>ID: <b>'+esc(MYID)+'</b><button type="button" class="bb-btn" data-a="sao">Sao chép</button></span>':'');
  if(E.ft._h!==ft){E.ft.innerHTML=ft;E.ft._h=ft;}
}
function huy_(){if(ov&&open_)ve();}
function soLoiMoi(){return Object.keys(REQ).length;}

function mo(){
  build();fb();
  open_=true;ov.classList.add('on');unit();requestAnimationFrame(unit);
  setTab(TAB===2&&!soLoiMoi()?0:TAB);}
function close(){if(!ov)return;ov.classList.remove('on');open_=false;CHW=null;try{E.inp.blur();}catch(e){}}

/* ---------- icon trong thanh nút (cạnh icon Đội) ---------- */
function mkFab(){
  css();
  var n=0,iv=setInterval(function(){
    var bar=$('ttg-luu-bar');n++;
    if($('bb-fab')){clearInterval(iv);return;}
    if(bar&&($('td-fab')||n>30)){
      var f=document.createElement('button');f.type='button';f.id='bb-fab';f.className='ib';f.title='Bạn bè';f.setAttribute('aria-label','Bạn bè');f.innerHTML='<i>0</i>';
      f.addEventListener('click',function(ev){ev.preventDefault();ev.stopPropagation();if(open_)close();else mo();});
      bar.appendChild(f);clearInterval(iv);ve();}
    else if(n>600)clearInterval(iv);},500);}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mkFab);else mkFab();

root.TTGBANBE={open:mo,close:close,soLoiMoi:soLoiMoi,danhSach:function(){return Object.keys(FR).map(function(u){return {uid:u,ten:FR[u].n,online:!!PRES[u]};});},CFG:CFGB,
  _t:{fb:fb,FR:function(){return FR;},REQ:function(){return REQ;},guiMoi:guiMoi,nhan:nhan,tim:tim,setTab:setTab,build:build,tuQuaDoc:function(){return {ME:ME,MYID:MYID};}}};
})(typeof window!=='undefined'?window:globalThis);
