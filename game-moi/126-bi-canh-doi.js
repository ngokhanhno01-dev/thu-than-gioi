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
var ME=null,DB=null,OFF=0,MR=null,ROOM=null,HOST=false,META=null,MEM={},RREF=null,RCB=null,STARTED=false,PEERS=null,PEERLOAD=false,BI=null,BOARD=null,CDOWN=0,CDEL=null;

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
function mem(){return {n:myName(),ve:veOK(),t:SV()};}
function mo(biId){
  if(!root.TTGBICANH){toast('Chưa nạp Bí Cảnh');return;}
  if(TTGBICANH.dangChay()){toast('Đang trong Bí Cảnh');return;}
  if(ROOM){hien();return;}
  if(!fb()){toast('Cần đăng nhập tài khoản (online) để lập đội',2600);return;}
  if(!veOK()){toast('Hết vé Bí Cảnh',2200);return;}
  BI=biId||'tuyet-nguyen';STARTED=false;
  var rid=ME,o={meta:{host:ME,bi:BI,state:'lobby',t:SV()},mem:{}};o.mem[ME]=mem();
  RREF=DB.ref('bicanh/'+rid);
  try{RREF.onDisconnect().remove();}catch(e){}
  RREF.set(o).then(function(){ROOM=rid;HOST=true;nghe();hien();}).catch(function(e){RREF=null;loi('mở phòng đội',e);});
}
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
function taiPeers(){
  if(PEERLOAD||!DB)return;PEERLOAD=true;
  DB.ref('thapPres').once('value').then(function(sn){
    var o=sn.val()||{},a=[],k;
    for(k in o){if(k===ME||MEM[k])continue;var p=o[k];if(!p||!p.name||gio()-(+p.t||0)>CFGD.thuCuMs)continue;a.push({uid:k,name:String(p.name)});}
    a.sort(function(x,y){return x.name<y.name?-1:1;});
    PEERS=a.slice(0,CFGD.peerToiDa);PEERLOAD=false;render();
  }).catch(function(e){PEERLOAD=false;PEERS=[];loi('đọc danh sách người online',e);render();});
}
function moi(uid){
  if(!HOST||!META)return;
  try{DB.ref('bicanhMsg/'+uid).push({from:ME,to:uid,k:'moi',ts:SV(),ten:myName(),rid:ROOM,bid:META.bi,bten:biTen(META.bi)}).then(function(){toast('Đã gửi lời mời',1500);}).catch(function(e){loi('gửi lời mời',e);});}catch(e){loi('gửi lời mời',e);}
}
function kick(uid){if(HOST&&RREF&&uid!==ME)RREF.child('mem/'+uid).remove().catch(function(e){loi('mời ra',e);});}

/* ---------- giao diện ---------- */
function css(){
  if($('bcd-css'))return;
  var st=document.createElement('style');st.id='bcd-css';
  st.textContent=[
'.bcd{position:fixed;left:0;top:0;right:0;bottom:0;z-index:66;display:none;align-items:center;justify-content:center;background:rgba(2,6,22,.72);font-family:"Noto Serif",Georgia,serif;color:#fff;user-select:none;-webkit-user-select:none}',
'.bcd.on{display:flex}',
'.bcd .bx{position:relative;width:min(94vw,94vh);max-height:92vh;display:flex;flex-direction:column;padding:2vh 3vh;box-sizing:border-box;border:.5vh solid #ffd45c;border-radius:2vh;background:linear-gradient(#142260,#0a1236);box-shadow:0 0 3vh rgba(60,140,255,.6)}',
'.bcd h3{margin:0 0 .6vh;text-align:center;font-size:3.4vh;color:#ffd45c;text-shadow:0 2px 0 #000}',
'.bcd .sb{text-align:center;font-size:2vh;color:#cdeeff;margin-bottom:1vh}',
'.bcd .x{position:absolute;right:1vh;top:1vh;width:4.6vh;height:4.6vh;border-radius:50%;border:2px solid #ffd45c;background:#b3201c;color:#fff;font:bold 2.6vh/4vh sans-serif;text-align:center;cursor:pointer}',
'.bcd .sl{display:flex;align-items:center;gap:1vh;min-height:5.4vh;margin:.5vh 0;padding:.4vh 1.4vh;border:1px solid rgba(255,212,92,.4);border-radius:1.2vh;background:rgba(8,16,50,.7);font-size:2.4vh}',
'.bcd .sl.e{opacity:.45;justify-content:center;font-size:2vh}',
'.bcd .sl .n{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
'.bcd .sl .ok{color:#72e4b0;font-size:2vh}.bcd .sl .no{color:#ff8a7a;font-size:2vh}',
'.bcd .sl button{font:bold 1.9vh "Noto Serif",Georgia,serif;color:#fff;padding:.5vh 1.4vh;border-radius:1vh;border:1px solid #ffd45c;background:#b3201c;cursor:pointer}',
'.bcd .pe{max-height:20vh;overflow:auto;margin:.6vh 0;padding:.4vh 1vh;border:1px dashed rgba(205,238,255,.5);border-radius:1.2vh}',
'.bcd .pe .sl button{background:linear-gradient(#2f7bff,#1546b8)}',
'.bcd .bt{display:flex;flex-wrap:wrap;justify-content:center;gap:2vh;margin-top:1vh}',
'.bcd .bt button{font:bold 2.4vh "Noto Serif",Georgia,serif;color:#fff;padding:1vh 3.4vh;border-radius:2.4vh;border:2px solid #ffd45c;background:linear-gradient(#ff9a1f,#d8590a);text-shadow:0 1px 2px #000;cursor:pointer}',
'.bcd .bt button.b2{background:linear-gradient(#2f7bff,#1546b8)}',
'.bcd .bt button.b3{background:linear-gradient(#7a2b2b,#4a1414)}',
'.bcd .bt button[disabled]{opacity:.45}'
  ].join('\n');
  document.head.appendChild(st);
}
function dung(){
  if(BOARD)return;css();
  BOARD=document.createElement('div');BOARD.className='bcd';BOARD.id='bcd-root';
  BOARD.innerHTML='<div class="bx"><div class="x" id="bcd-x">✕</div><h3 id="bcd-h"></h3><div class="sb" id="bcd-sb"></div><div id="bcd-sl"></div><div id="bcd-pe"></div><div class="bt" id="bcd-bt"></div></div>';
  (document.getElementById('ttg-root')||document.body).appendChild(BOARD);
  BOARD.addEventListener('click',function(e){
    var t=e.target;if(!t||!t.getAttribute)return;
    if(t.id==='bcd-x'){an();return;}
    var a=t.getAttribute('data-a'),u=t.getAttribute('data-u');
    if(a==='moi')moi(u);else if(a==='kick')kick(u);
    else if(a==='pe'){PEERS=null;PEERLOAD=false;taiPeers();render();}
    else if(a==='bd')batDauDoi();
    else if(a==='roi')roi(ROOM);
    else if(a==='dong')an();
  });
}
function hien(){dung();BOARD.classList.add('on');if(ROOM&&RREF){try{RREF.child('mem/'+ME).update({ve:veOK()}).catch(function(){});}catch(e){}}render();}
function an(){if(BOARD)BOARD.classList.remove('on');}
function render(){
  if(!BOARD||!BOARD.classList.contains('on')||!ROOM)return;
  var us=Object.keys(MEM).sort(function(a,b){if(a===ROOM)return -1;if(b===ROOM)return 1;return (MEM[a].t||0)-(MEM[b].t||0);}),h='',i,u,m,
      tt=META&&META.bi?META.bi:BI;
  $('bcd-h').textContent='Đội Bí Cảnh · '+biTen(tt);
  $('bcd-sb').textContent=(HOST?'Bạn là chủ đội — mời bạn bè rồi bấm Bắt đầu':'Chờ chủ đội bắt đầu')+' · '+us.length+'/'+CFGD.toiDa+' người · mỗi người tốn 1 vé';
  for(i=0;i<CFGD.toiDa;i++){
    u=us[i];
    if(!u){h+='<div class="sl e">Trống</div>';continue;}
    m=MEM[u]||{};
    h+='<div class="sl"><span>'+(u===ROOM?'👑':'🧑')+'</span><span class="n">'+esc(m.n||'?')+(u===ME?' (bạn)':'')+'</span>'+
      (m.ve?'<span class="ok">✓ đủ vé</span>':'<span class="no">✗ hết vé</span>')+
      (HOST&&u!==ME?'<button data-a="kick" data-u="'+esc(u)+'">Mời ra</button>':'')+'</div>';}
  $('bcd-sl').innerHTML=h;
  var pe='';
  if(HOST&&us.length<CFGD.toiDa){
    if(PEERS){
      pe='<div class="pe">'+(PEERS.length?PEERS.map(function(p){return '<div class="sl"><span class="n">'+esc(p.name)+'</span><button data-a="moi" data-u="'+esc(p.uid)+'" style="background:linear-gradient(#2f7bff,#1546b8)">Mời</button></div>';}).join(''):'<div class="sl e">Chưa thấy ai đang online</div>')+'</div>';}
    else if(PEERLOAD)pe='<div class="sl e">Đang tìm người online…</div>';
  }
  $('bcd-pe').innerHTML=pe;
  var bt='';
  if(HOST){
    bt+='<button class="b2" data-a="pe"'+(us.length>=CFGD.toiDa?' disabled':'')+'>Mời người</button>';
    bt+='<button data-a="bd">Bắt đầu</button><button class="b3" data-a="roi">Giải tán</button>';
  }else bt+='<button class="b3" data-a="roi">Rời đội</button>';
  $('bcd-bt').innerHTML=bt;
}

root.TTGBCDOI={open:mo,roi:roi,trongDoi:function(){return !!ROOM;},laChu:function(){return HOST;},
  _t:{vao:vao,batDauDoi:batDauDoi,mem:function(){return MEM;},meta:function(){return META;}}};
})(typeof window!=='undefined'?window:globalThis);
