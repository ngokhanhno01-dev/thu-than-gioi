/* 128-to-doi.js - TỔ ĐỘI (02/12/2026). Module TTGTODOI. Đội LÂU DÀI, lập một lần dùng cho cả Bí Cảnh lẫn Tháp.
   LUỒNG: icon "Đội" (cùng hàng với Cài đặt: trong #ttg-luu-bar cạnh vòng EXP, ngay bên trái nút Cài đặt) -> chưa có đội: hỏi "Bạn có muốn lập đội?" [Lập đội | Đóng] -> mở bảng Lập đội (dùng chung khung 5 ô của Tháp: TTGTHAP.doiUI)
          -> chủ đội bấm Mời (người đang online) -> khách bấm Nhận. Đã có đội: bấm icon mở thẳng bảng đội (Mời / Giải tán hoặc Rời đội / Đóng).
   DÙNG LẠI Ở BÍ CẢNH + THÁP: chủ đội bấm "Lập đội" trong Bí Cảnh (126-bi-canh-doi.js) hoặc Tháp (118-thap-thi-luyen.js, thách đấu Thần) => TỰ MỜI cả đội hiện tại (TTGTODOI.thanhVienKhac()),
          thành viên chỉ bấm Nhận / Đồng ý. Thành viên (không phải chủ) bấm Lập đội trong Bí Cảnh => báo chờ chủ đội mời.
   BẢN ĐỒ: trên map Thám hiểm và map Bí Cảnh (TTGMAP.active()) hiện 5 thanh "số + tên" ngay DƯỚI icon chat (góc trên trái); chủ đội có vương miện; ô trống ghi "Trống".
   FIREBASE (luật trong RTDB_RULES_V9.json: todoi, todoiU, todoiMsg): todoi/{uid chủ} = {meta:{host,t}, mem/{uid}:{n,t,pf,off}, inv/{uid}:t}; todoiU/{uid} = id đội của mình (tự vào lại đội sau khi tải lại game);
          todoiMsg/{uid khách} = thư mời. mem/{uid}.off = giờ máy chủ lúc mạng đứt (onDisconnect, KHÔNG xóa thành viên: đội vẫn còn khi rớt mạng, ô hiện mờ). Chưa dán luật mới thì chỉ mất tính năng đội (console.warn rõ ràng).
   Ảnh: game-moi/to-doi/ (icon-doi, thanh-1..5 = nền thanh đã xóa chữ, vuong-mien). Chỉnh cỡ icon / thanh tên ở CFGT. */
(function(root){
'use strict';
if(root.TTGTODOI)return;
var CFGT={toiDa:5,thuCuMs:90000,peerToiDa:30,
  dir:'game-moi/to-doi/',
  nutTl:1,                    /* cỡ icon Đội so với nút Tài khoản (var(--sz)); Cài đặt là 0.78 */
  barW:118,barTop:54,barGap:0  /* thanh tên trên map: rộng tối đa (px), cách đỉnh (px, = dưới icon chat 50px), khoảng cách giữa các thanh */
};
var ME=null,DB=null,OFF=0,MR=null,RID=null,HOST=false,META=null,MEM={},RREF=null,RCB=null,CONN=null,PEERS=null,PEERLOAD=false,INV=null,MYEL=null,CSSOK=false;

function $(i){return document.getElementById(i);}
function noop(){}
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function toast(t,ms){if(root.TTGTBAO&&TTGTBAO.toast)TTGTBAO.toast(t,ms||2200);else console.log('[Tổ đội]',t);}
function myName(){try{return String((root.TTGACC&&TTGACC.nick)||(root.TTGNHANVAT&&TTGNHANVAT.ten&&TTGNHANVAT.ten())||'Người chơi').slice(0,20);}catch(e){return 'Người chơi';}}
function SV(){return firebase.database.ServerValue.TIMESTAMP;}
function gio(){return Date.now()+OFF;}
function loi(viec,e){
  var m=String(e&&(e.code||e.message)||'');
  console.warn('[Tổ đội] lỗi '+viec+':',m);
  if(/permission/i.test(m))toast('Chưa dán luật Firebase mới (RTDB_RULES_V9.json) nên chưa dùng được tổ đội online',3600);
  else toast('Lỗi '+viec+(m?': '+m.slice(0,60):''),2600);}
function UI(){return root.TTGTHAP&&TTGTHAP.doiUI?TTGTHAP.doiUI:null;}

/* ---------- Firebase (dùng app đã nạp sẵn như 126; cần tài khoản thật) ---------- */
function fb(){
  try{
    if(!(root.firebase&&firebase.apps&&firebase.apps.length&&firebase.auth&&firebase.database))return false;
    var u=firebase.auth().currentUser;if(!u||u.isAnonymous)return false;
    if(ME===u.uid&&DB)return true;
    if(ME&&ME!==u.uid)don();   /* đổi tài khoản: bỏ đội của người cũ */
    if(MR){try{MR.off('child_added',onMsg);}catch(e){}MR=null;}
    ME=u.uid;DB=firebase.database();
    try{DB.ref('.info/serverTimeOffset').on('value',function(s){OFF=+s.val()||0;});}catch(e){}
    MR=DB.ref('todoiMsg/'+ME);
    MR.on('child_added',onMsg,function(e){console.warn('[Tổ đội] không nghe được hộp thư (luật RTDB chưa dán?):',e&&e.message);});
    khoiPhuc();
    return true;
  }catch(e){console.warn('[Tổ đội]',e);return false;}
}
setInterval(function(){fb();},4000);

/* vào lại đội cũ sau khi tải lại game (con trỏ todoiU/{uid} trên máy chủ; đội không còn / mình bị đuổi thì xóa con trỏ) */
function khoiPhuc(){
  if(RID)return;
  var me=ME;
  DB.ref('todoiU/'+me).once('value').then(function(sn){
    var rid=sn.val();if(me!==ME||RID||typeof rid!=='string'||!rid)return;
    return DB.ref('todoi/'+rid).once('value').then(function(s2){
      var v=s2.val();if(me!==ME||RID)return;
      if(v&&v.meta&&v.meta.host===rid&&v.mem&&v.mem[me]){gan(rid);}
      else DB.ref('todoiU/'+me).remove().catch(noop);});
  }).catch(function(e){console.warn('[Tổ đội] không đọc được đội cũ (luật RTDB chưa dán?):',e&&e.message);});
}

/* ---------- thư mời ---------- */
function onMsg(sn){
  var v=sn.val();try{sn.ref.remove().catch(noop);}catch(e){}
  if(!v||!v.k)return;
  if(v.ts&&gio()-v.ts>CFGT.thuCuMs)return;   /* thư cũ quá 90 giây thì bỏ */
  if(v.k==='moi'){
    if(RID||typeof v.rid!=='string'||!v.rid)return;   /* đã có đội thì bỏ qua */
    var ten=esc(v.ten||'Một người chơi');
    if(root.TTGTBAO&&TTGTBAO.confirm)TTGTBAO.confirm('<b>'+ten+'</b> mời bạn vào tổ đội',[
      {t:'Nhận',cb:function(){vao(v.rid);}},
      {t:'Từ chối',cb:function(){try{DB.ref('todoiMsg/'+v.from).push({from:ME,to:v.from,k:'tu',ts:SV(),ten:myName()}).catch(noop);}catch(e){}}}]);
  }else if(v.k==='tu'&&HOST){toast((v.ten||'Người chơi')+' từ chối lời mời',2200);}
}

/* ---------- đội ---------- */
function pfStr(){   /* hồ sơ hiển thị của mình (danh hiệu, nhân vật, thú ra trận) để cả đội vẽ đúng bảng như Tháp; quá dài thì bỏ thú */
  var u=UI(),o,j;if(!u)return '';
  try{o=u.hoSoMinh();j=JSON.stringify(o);if(j.length>3800){o.model=null;j=JSON.stringify(o);}return j.length<=3800?j:'';}catch(e){return '';}}
function memMinh(){var o={n:myName(),t:SV()},p=pfStr();if(p)o.pf=p;return o;}
function tao(silent){
  if(RID){if(!silent)hien();return;}
  if(!fb()){toast('Cần đăng nhập tài khoản (online) để lập đội',2800);return;}
  var rid=ME,o={meta:{host:ME,t:SV()},mem:{}},r=DB.ref('todoi/'+rid);
  o.mem[ME]=memMinh();
  r.set(o).then(function(){return DB.ref('todoiU/'+ME).set(rid);})
   .then(function(){gan(rid);if(!silent)hien();})
   .catch(function(e){try{r.remove().catch(noop);}catch(x){}loi('lập đội',e);});
}
function vao(rid){
  if(RID){toast('Bạn đang trong một tổ đội');return;}
  if(!fb()){toast('Cần đăng nhập tài khoản để vào đội');return;}
  var r=DB.ref('todoi/'+rid);
  r.once('value').then(function(sn){
    var v=sn.val();
    if(!v||!v.meta||v.meta.host!==rid){toast('Tổ đội không còn nữa',2200);return;}
    if(Object.keys(v.mem||{}).length>=CFGT.toiDa){toast('Tổ đội đã đầy',2200);return;}
    return r.child('mem/'+ME).set(memMinh()).then(function(){return DB.ref('todoiU/'+ME).set(rid);}).then(function(){gan(rid);hien();toast('Đã vào tổ đội',1800);});
  }).catch(function(e){loi('vào đội',e);});
}
function gan(rid){   /* bắt đầu theo dõi đội rid (mình đã nằm trong mem) */
  RID=rid;HOST=(rid===ME);RREF=DB.ref('todoi/'+rid);META=null;MEM={};
  RCB=function(sn){
    var v=sn.val();
    if(!v){if(!RID)return;toast(HOST?'Tổ đội đã giải tán':'Chủ đội đã giải tán tổ đội',2400);xoaConTro();don();return;}
    META=v.meta||null;MEM=v.mem||{};
    if(!MEM[ME]){toast('Bạn không còn trong tổ đội',2400);xoaConTro();don();return;}
    capNhat();};
  RREF.on('value',RCB,function(e){loi('theo dõi tổ đội',e);});
  /* rớt mạng: ghi mem/{mình}/off (giờ máy chủ) qua onDisconnect, KHÔNG xóa thành viên; có mạng lại thì xóa dấu */
  try{if(CONN){DB.ref('.info/connected').off('value',CONN);}}catch(e){}
  CONN=function(sn){
    if(sn.val()!==true||!RREF)return;
    var o=RREF.child('mem/'+ME+'/off');
    try{o.onDisconnect().set(SV()).catch(noop);}catch(e){}
    o.remove().catch(noop);};
  try{DB.ref('.info/connected').on('value',CONN);}catch(e){}
  capNhat();}
function xoaConTro(){try{if(DB&&ME)DB.ref('todoiU/'+ME).remove().catch(noop);}catch(e){}}
/* dọn trạng thái cục bộ (không đụng dữ liệu Firebase) */
function don(){
  try{if(RREF&&RCB)RREF.off('value',RCB);}catch(e){}
  try{if(CONN&&DB)DB.ref('.info/connected').off('value',CONN);}catch(e){}
  CONN=null;RID=null;HOST=false;META=null;MEM={};RREF=null;RCB=null;PEERS=null;
  if(MYEL&&MYEL.isConnected){try{UI()&&UI().dong();}catch(e){}}   /* chỉ đóng khi đang là bảng tổ đội (không đóng nhầm bảng Tháp) */
  MYEL=null;dongMoi();capNhat();}
function roi(){   /* chủ = giải tán cả đội; khách = rời */
  var r=RREF,h=HOST;if(!r)return;
  try{r.child('mem/'+ME+'/off').onDisconnect().cancel();}catch(e){}
  (h?r.remove():r.child('mem/'+ME).remove()).catch(function(e){loi('rời đội',e);});
  xoaConTro();don();}
function kick(uid){if(HOST&&RREF&&uid!==ME){RREF.child('mem/'+uid).remove().catch(function(e){loi('mời ra',e);});RREF.child('inv/'+uid).remove().catch(noop);}}
function moi(uid){
  if(!HOST||!RREF)return;
  if(Object.keys(MEM).length>=CFGT.toiDa){toast('Tổ đội đã đầy',2000);return;}
  RREF.child('inv/'+uid).set(SV())
    .then(function(){return DB.ref('todoiMsg/'+uid).push({from:ME,to:uid,k:'moi',ts:SV(),ten:myName(),rid:RID});})
    .then(function(){toast('Đã gửi lời mời',1500);})
    .catch(function(e){loi('gửi lời mời',e);});}
/* uid các thành viên khác đang online (Bí Cảnh / Tháp dùng để tự mời cả đội) */
function thanhVienKhac(){var a=[],u;for(u in MEM)if(u!==ME&&!MEM[u].off)a.push(u);return a;}
function xacNhan(msg,ok){if(root.TTGTBAO&&TTGTBAO.confirm)TTGTBAO.confirm(msg,[{t:'Đồng ý',cb:ok},{t:'Hủy'}]);else ok();}

/* ---------- bảng Lập đội (dùng chung khung 5 ô của Tháp) ---------- */
function slots(){
  var us=Object.keys(MEM).sort(function(a,b){if(a===RID)return -1;if(b===RID)return 1;return (MEM[a].t||0)-(MEM[b].t||0);}),a=[],i,u,m,p;
  for(i=0;i<us.length&&i<CFGT.toiDa;i++){
    u=us[i];m=MEM[u]||{};p=null;
    try{if(typeof m.pf==='string'&&m.pf.length<=4000)p=UI().sach(JSON.parse(m.pf));}catch(e){p=null;}
    if(!p)p={ten:String(m.n||'Người chơi').slice(0,20),dh:'',nv:'',nvDef:'',lv:0,model:null};
    p.ten=String(m.n||p.ten).slice(0,20);p.loai=u===ME?'nguoi':'ban';p.truong=(u===RID);p.tid=u;
    if(u===ME){try{var mine=UI().hoSoMinh();p.dh=mine.dh;p.nv=mine.nv;p.nvDef=mine.nvDef;p.lv=mine.lv;p.model=mine.model;}catch(e){}}
    a.push(p);}
  return a;}
function render(){
  var u=UI(),sl,nut=[],ft;
  if(!RID||!u)return;
  sl=slots();
  ft='Tổ đội · <b>'+sl.length+'/'+CFGT.toiDa+'</b> người · '+(HOST?'bạn là chủ đội: mời bạn bè, vào <b>Bí Cảnh / Tháp</b> bấm Lập đội là mời cả đội':'chờ chủ đội mời vào Bí Cảnh / Tháp');
  if(HOST){
    nut.push({t:'Mời',pri:1,keep:1,cb:function(){bangMoi();}});
    nut.push({t:'Giải tán',keep:1,cb:function(){xacNhan('Giải tán tổ đội?',roi);}});
  }else nut.push({t:'Rời đội',keep:1,cb:function(){xacNhan('Rời khỏi tổ đội?',roi);}});
  nut.push({t:'Đóng'});
  MYEL=u.ve({tit:'Tổ đội',slots:sl,ft:ft,nut:nut,onAdd:HOST&&sl.length<CFGT.toiDa?bangMoi:null,onKick:HOST?kick:null});}
function hien(){
  if(!RID){bam();return;}
  if(RREF){var o={},p=pfStr();o.n=myName();if(p)o.pf=p;try{RREF.child('mem/'+ME).update(o).catch(noop);}catch(e){}}
  render();}
/* khung Mời: người đang online (thapPres), cùng kiểu khung Mời của Tháp; làm mới mỗi 3 giây khi đang mở */
function dongMoi(){if(INV){try{INV.remove();}catch(e){}INV=null;}}
function bangMoi(){
  var u=UI();if(!HOST||!u||INV)return;
  try{u.css();}catch(e){}
  var ov=document.createElement('div');ov.className='tp on tp-inv';
  ov.innerHTML='<div class="inv-b"><div class="inv-t">Mời vào tổ đội</div><div class="inv-l"></div><div class="inv-n"><button type="button" class="inv-bt sec" data-a="x">Đóng</button></div></div>';
  (document.getElementById('ttg-root')||document.body).appendChild(ov);INV=ov;
  var L=ov.querySelector('.inv-l'),da={};
  function ve(){
    var h='',n=0,i,p;
    if(PEERS)for(i=0;i<PEERS.length;i++){p=PEERS[i];if(MEM[p.uid])continue;n++;
      h+='<div class="inv-p"><span>'+esc(p.name)+'</span><button type="button" class="inv-bt sm" data-inv="'+esc(p.uid)+'">'+(da[p.uid]?'Đã mời':'Mời')+'</button></div>';}
    L.className='inv-l'+(n?' has':'');L.innerHTML=n?h:(PEERLOAD||!PEERS?'Đang tìm người online…':'Chưa có người chơi nào online');}
  function hoi(){if(!ov.isConnected)return;taiPeers(function(){if(ov.isConnected)ve();});}
  ve();hoi();
  var iv=setInterval(function(){if(!ov.isConnected){clearInterval(iv);return;}hoi();},3000);
  ov.addEventListener('click',function(ev){
    var t=ev.target,a=t.getAttribute&&t.getAttribute('data-a'),id=t.getAttribute&&t.getAttribute('data-inv');
    if(id){da[id]=1;moi(id);ve();return;}
    if(a==='x'){clearInterval(iv);dongMoi();}});}
function taiPeers(cb){
  if(!DB){cb();return;}PEERLOAD=true;
  DB.ref('thapPres').once('value').then(function(sn){
    var o=sn.val()||{},a=[],k;
    for(k in o){if(k===ME||MEM[k])continue;var p=o[k];if(!p||!p.name||gio()-(+p.t||0)>CFGT.thuCuMs)continue;a.push({uid:k,name:String(p.name).slice(0,20)});}
    a.sort(function(x,y){return x.name<y.name?-1:1;});
    PEERS=a.slice(0,CFGT.peerToiDa);PEERLOAD=false;cb();
  }).catch(function(e){PEERLOAD=false;PEERS=[];loi('đọc danh sách người online',e);cb();});}

/* ---------- icon Đội ở sảnh + hộp hỏi lập đội ---------- */
function moiBan(uid){   /* Bạn bè (129) bấm Mời: chưa có đội thì lập đội (không bật bảng đội) rồi mời; có đội thì chỉ chủ đội mời được */
  if(RID){if(!HOST){toast('Chỉ chủ đội mới mời được',2200);return;}moi(uid);return;}
  tao(true);var n=0,iv=setInterval(function(){n++;if(RID){clearInterval(iv);if(HOST)moi(uid);}else if(n>20)clearInterval(iv);},250);}
function bam(){
  if(RID){hien();return;}
  if(root.TTGTBAO&&TTGTBAO.confirm)TTGTBAO.confirm('Bạn có muốn lập đội?',[{t:'Lập đội',cb:function(){tao();}},{t:'Đóng'}]);
  else tao();}
function css(){
  if(CSSOK)return;CSSOK=true;
  var s=document.createElement('style'),D=CFGT.dir;
  s.textContent=
    '#ttg-luu-bar #td-fab{position:relative;width:calc(var(--sz,36px)*'+CFGT.nutTl+');height:calc(var(--sz,36px)*'+CFGT.nutTl+');background:url('+D+'icon-doi.webp?v=1) center/contain no-repeat;filter:drop-shadow(0 1px 2px rgba(0,0,0,.6))}'+
    '#td-fab i{display:none;position:absolute;right:-3px;bottom:-3px;min-width:16px;padding:0 3px;font:normal 15px/16px "VT323",monospace;font-style:normal;text-align:center;color:#72e4b0;background:#071116;border:1px solid #397858;border-radius:8px;pointer-events:none}#td-fab.co i{display:block}'+
    '#td-bars{position:fixed;z-index:94;left:max(10px,env(safe-area-inset-left));top:calc(max(8px,env(safe-area-inset-top)) + '+CFGT.barTop+'px);display:none;width:min(40vw,'+CFGT.barW+'px);pointer-events:none}'+
    '#td-bars.on{display:block}'+
    '.td-th{position:relative;width:100%;aspect-ratio:461/72;margin:0 0 '+CFGT.barGap+'px;background-repeat:no-repeat;background-size:100% 100%;image-rendering:pixelated;container-type:inline-size}'+
    '.td-th .tn{position:absolute;left:23%;right:7%;top:0;bottom:0;display:flex;align-items:center;gap:1.5cqw;font:normal 8.6cqw/1 "VT323",monospace;color:#fff;text-shadow:0 1px 0 #000;white-space:nowrap}'+
    '.td-th .tn span{overflow:hidden;text-overflow:ellipsis;min-width:0}'+
    '.td-th .tn img{height:58%;width:auto;image-rendering:pixelated;flex:none}'+
    '.td-th.tr .tn{color:#8e93a3;text-shadow:none}.td-th.tr .tn:after{content:"+";margin-left:auto;font-size:10cqw;color:#cfd3df}'+
    '.td-th.of .tn{opacity:.5}'+
    '.td-th .st{margin-left:auto;flex:none;font:normal 8cqw/1 "VT323",monospace;color:#ffb36b;text-shadow:0 1px 0 #000}'+
    '.td-th.dc .tn span{opacity:.6}.td-th.dc .st{color:#ffb36b}'+
    '.td-th.guc .tn span{color:#b9c9ff;opacity:.85}.td-th.guc .st{color:#b9c9ff}'+
    '.td-th.loai .tn span{text-decoration:line-through;opacity:.45}.td-th.loai .st{color:#ff7a7a}'+
    '.td-th.mat .st{color:#ff7a7a}';
  document.head.appendChild(s);
  try{['icon-doi','vuong-mien','thanh-1','thanh-2','thanh-3','thanh-4','thanh-5'].forEach(function(n){new Image().src=D+n+'.webp?v=1';});}catch(e){}}
function mkFab(){
  css();
  if(!$('td-bars')){var b=document.createElement('div');b.id='td-bars';document.body.appendChild(b);}
  /* icon Đội: nút .ib trong #ttg-luu-bar (86b-luu-dam-may.js, row-reverse). Đợi nút Cài đặt (91) gắn xong rồi mới thêm => nằm NGAY BÊN TRÁI Cài đặt, cùng hàng. Thanh này tự ẩn khi vào trận / map. */
  var n=0,iv=setInterval(function(){
    var bar=$('ttg-luu-bar');n++;
    if($('td-fab')){clearInterval(iv);return;}
    if(bar&&($('ttg-cd-btn')||n>20)){
      var f=document.createElement('button');f.type='button';f.id='td-fab';f.className='ib';f.title='Tổ đội';f.setAttribute('aria-label','Tổ đội');f.innerHTML='<i>0</i>';
      f.addEventListener('click',function(ev){ev.preventDefault();ev.stopPropagation();bam();});
      bar.appendChild(f);clearInterval(iv);veThanh();}
    else if(n>600)clearInterval(iv);},500);}
/* 5 thanh số + tên dưới icon chat trên map Thám hiểm / Bí Cảnh */
function mapOn(){try{return !!(root.TTGMAP&&TTGMAP.active&&TTGMAP.active());}catch(e){return false;}}
var BKEY='';
function ttBC(u){try{return root.TTGBCNET&&TTGBCNET.tt?TTGBCNET.tt(u):null;}catch(e){return null;}}
function stBC(t){   /* chữ nhỏ cuối thanh: số giây còn lại (màu cam, tên mờ) khi mất kết nối | 👻 gục | ✖ bị loại / rời | ⚠ máy mình không đồng bộ */
  if(!t||t.s==='ok')return '';
  var x=t.s==='dc'?(t.g!=null?t.g+'s':'…'):(t.s==='guc'?'👻':(t.s==='loai'?'✖':'⚠'));
  return '<b class="st">'+x+'</b>';}
function veThanh(){
  var b=$('td-bars'),f=$('td-fab'),us,i,h='',m,k,n=0,show,key;
  if(f){f.classList.toggle('co',!!RID);var c=f.querySelector('i');if(c)c.textContent=String(Object.keys(MEM).length);}
  if(!b)return;
  show=!!RID&&mapOn();
  b.classList.toggle('on',show);
  if(!show){BKEY='';return;}
  us=Object.keys(MEM).sort(function(a,c){if(a===RID)return -1;if(c===RID)return 1;return (MEM[a].t||0)-(MEM[c].t||0);}).slice(0,CFGT.toiDa);
  var TT={};us.forEach(function(u){TT[u]=ttBC(u);});   /* trạng thái Bí Cảnh (127): còn / mất kết nối (đếm ngược) / gục / bị loại */
  key=us.map(function(u){var t=TT[u];return u+':'+(MEM[u].n||'')+':'+(MEM[u].off?1:0)+':'+(t?t.s+(t.g!=null?t.g:''):'');}).join('|')+'|'+RID;
  if(key===BKEY)return;BKEY=key;
  for(i=0;i<CFGT.toiDa;i++){
    k=us[i];m=k?MEM[k]:null;
    if(m){var t=TT[k],cls=(t&&t.s!=='ok'?' '+t.s:''),st=stBC(t);
      h+='<div class="td-th'+(m.off?' of':'')+cls+'" style="background-image:url('+CFGT.dir+'thanh-'+(i+1)+'.webp?v=1)"><div class="tn"><span>'+esc(String(m.n||'Người chơi').slice(0,16))+'</span>'+(k===RID?'<img src="'+CFGT.dir+'vuong-mien.webp?v=1" alt="">':'')+st+'</div></div>';}
    else h+='<div class="td-th tr" style="background-image:url('+CFGT.dir+'thanh-'+(i+1)+'.webp?v=1)"><div class="tn"><span>Trống</span></div></div>';}
  b.innerHTML=h;}
function capNhat(){
  veThanh();
  if(MYEL&&MYEL.isConnected&&RID)render();else if(MYEL&&!MYEL.isConnected)MYEL=null;}
setInterval(function(){try{veThanh();}catch(e){}},400);
try{window.addEventListener('ttg-acc-nick',function(){try{if(RREF&&ME)RREF.child('mem/'+ME).update({n:myName()}).catch(noop);}catch(e){}});}catch(e){}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mkFab);else mkFab();

root.TTGTODOI={open:bam,tao:tao,moiBan:moiBan,hien:hien,roi:roi,coDoi:function(){return !!RID;},laChu:function(){return HOST;},thanhVienKhac:thanhVienKhac,
  danhSach:function(){return Object.keys(MEM).map(function(u){return {uid:u,ten:MEM[u].n,chu:u===RID,off:!!MEM[u].off};});},
  CFG:CFGT,_t:{vao:vao,moi:moi,mem:function(){return MEM;},fb:fb}};
})(typeof window!=='undefined'?window:globalThis);
