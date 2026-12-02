/* 127-bi-canh-mang.js - BÍ CẢNH: ĐỒNG BỘ TRẠNG THÁI CHUNG CẢ ĐỘI (BƯỚC 6, 02/12/2026). Module TTGBCNET.
   Kế hoạch: PROMPT_BI_CANH.md (mục D, bước 6). Mọi máy dựng CÙNG bản đồ từ seed; file này CHỈ gửi/nhận TRẠNG THÁI:
     bicanh/{phòng}/mob/{q1..|boss} = {s:'fight'|'free'|'dead', by:uid, t}   chiếm quái = TRANSACTION (người thắng được đánh, người thua thấy 2 kiếm). Quá 90 giây không nhịp tim => người khác chiếm lại được.
     bicanh/{phòng}/chest/{r1..}    = {by:uid, q:quái canh, t}               nhặt rương = TRANSACTION (mỗi rương một người); luật chỉ cho nhặt khi quái canh 'dead'.
     bicanh/{phòng}/gate            = {by:uid, t}                            ai đi vào cổng (sau khi boss chết) => cả đội kết thúc 'cong'.
     bicanh/{phòng}/mem/{uid}       += {al:false, gh:true, gx, gy}           người gục (mộ hiện cho cả đội, hồn ma đi theo).
   Vị trí / biệt danh / bóng chat / chat đội: dùng lại 121-chat-doi-vung.js (mapPres + mapChat) với KÊNH RIÊNG 'bc-<seed>' (hb.kenh) nên không lẫn người đang Thám hiểm.
   Kết thúc (hết giờ / qua cổng / chết hết) mỗi máy TỰ suy ra từ cùng dữ liệu (giờ máy chủ t0+dur, gate, mem) rồi chờ ~1,5 giây cho mạng chốt rồi chia thưởng: mỗi người nhận đủ N rương (N = rương cả đội).
   LUẬT FIREBASE (RTDB_RULES_V9.json, nhánh bicanh): CHƯA dán luật mới => phép ghi đầu tiên (chiếm quái) bị từ chối => tự chuyển sang chơi KHÔNG đồng bộ (console.warn rõ ràng), không lỗi.
   GIỚI HẠN còn lại (bước 7): rớt mạng 3x10 giây + đá ra; chủ đội mất mạng thì phòng bị xóa (máy khác báo "phòng mất" rồi chơi tiếp không đồng bộ). */
(function(root){
'use strict';
if(root.TTGBCNET)return;
var CFGN={thuCuMs:90000,nhipMs:25000,chotMs:1500};
function toast(t,ms){if(root.TTGTBAO&&TTGTBAO.toast)TTGTBAO.toast(t,ms||2200);else console.log('[Bí Cảnh mạng]',t);}
function warn(m,e){try{console.warn('[Bí Cảnh mạng] '+m,e&&(e.code||e.message)||e||'');}catch(_){}}
function laQuyen(e){return !!(e&&/permission/i.test(String(e.code||e.message)));}
function sach(s){return String(s||'').toLowerCase().replace(/[^a-z0-9-]/g,'').slice(0,36);}

/* bat(room, opt): tạo bộ móc (hooks) cho TTGMAP.open({bicanh}). opt = {seed, mem:[uid...]}. Trả null nếu chưa đăng nhập / chưa có Firebase.
   Gọi gan() SAU khi mở bản đồ thành công để bắt đầu nghe mạng; dung() để dọn. */
function bat(room,opt){
  opt=opt||{};
  try{
    if(!(root.firebase&&firebase.apps&&firebase.apps.length&&firebase.auth&&firebase.database))return null;
    var u=firebase.auth().currentUser;if(!u||u.isAnonymous||!room)return null;
  }catch(e){return null;}
  var ME=u.uid,DB=firebase.database(),base=DB.ref('bicanh/'+room),mobR=base.child('mob'),chestR=base.child('chest'),gateR=base.child('gate'),memR=base.child('mem'),metaR=base.child('meta'),
      OFF=0,on=true,gan_=false,dungRoi=false,ended=false,NICK={},NHIP={},offL=null,H;
  try{DB.ref('.info/serverTimeOffset').on('value',function(s){OFF=+s.val()||0;});}catch(e){}
  function gio(){return Date.now()+OFF;}
  function SV(){return firebase.database.ServerValue.TIMESTAMP;}
  function by(x){return x===ME?'me':x;}
  function map(){return root.TTGMAP;}
  function huy(e){   /* mất đồng bộ (luật Firebase chưa dán / phòng mất): chơi tiếp, chỉ mình mình */
    if(!on)return;on=false;
    warn('TẮT đồng bộ đội'+(laQuyen(e)?' (chưa dán luật mới RTDB_RULES_V9.json nên chưa đồng bộ được)':''),e);
    toast(laQuyen(e)?'Chưa dán luật Firebase mới: Bí Cảnh chạy không đồng bộ đội':'Mất đồng bộ đội, chơi tiếp một mình',3600);}

  /* ----- phép ghi của MÌNH ----- */
  function nhip(id){   /* đang đánh: cứ 25 giây báo còn sống để người khác không chiếm lại */
    clearInterval(NHIP[id]);
    NHIP[id]=setInterval(function(){if(on)mobR.child(id).update({t:SV()}).catch(function(e){warn('nhịp tim '+id,e);});},CFGN.nhipMs);}
  function chiem(id,cb){
    if(!on){cb(true);return;}
    var fin=false;function xong(ok,loi){if(fin)return;fin=true;cb(ok,loi);}
    try{
      mobR.child(id).transaction(function(cur){
        if(cur===null||cur.s==='free')return {s:'fight',by:ME,t:SV()};
        if(cur.s==='fight'&&cur.by!==ME&&gio()-(+cur.t||0)>CFGN.thuCuMs)return {s:'fight',by:ME,t:SV()};   /* người đánh im quá 90 giây (rớt mạng / treo máy) */
        return;   /* bỏ: đang có người đánh hoặc đã chết */
      },function(err,committed){
        if(err){if(laQuyen(err)){huy(err);xong(true);}else{warn('chiếm quái '+id,err);xong(false,'mang');}return;}
        if(committed)nhip(id);
        xong(!!committed);
      },false);
    }catch(e){huy(e);xong(true);}}
  function onMob(id,st){   /* kết quả trận: thắng => dead; thua / hủy => free */
    clearInterval(NHIP[id]);delete NHIP[id];
    if(!on)return;
    var d=(st==='dead')?{s:'dead',by:ME,t:SV()}:{s:'free',t:SV()};
    mobR.child(id).set(d).catch(function(e){warn('ghi kết quả '+id,e);});}
  function nhat(id,canh,cb){
    if(!on){cb(true);return;}
    try{
      chestR.child(id).transaction(function(cur){if(cur!==null)return;return {by:ME,q:canh,t:SV()};},function(err,committed){
        if(err){warn('nhặt rương '+id,err);cb(false,'mang');return;}   /* lỗi (kể cả luật từ chối vì quái canh chưa chết trên máy chủ): nghỉ 2 giây rồi thử lại */
        cb(!!committed);
      },false);
    }catch(e){warn('nhặt rương',e);cb(false,'mang');}}
  function cong(){if(on)gateR.set({by:ME,t:SV()}).catch(function(e){warn('ghi cổng',e);});}
  function onChet(o){
    if(!on)return;o=o||{};
    memR.child(ME).update({al:false,gh:true,gx:Math.round(+o.x||0),gy:Math.round(+o.y||0)}).catch(function(e){warn('ghi gục',e);});}

  /* ----- nghe mạng -> TTGMAP ----- */
  function onMobEv(sn){var v=sn.val(),o={};if(!v||!map()||!map().bicanhSet)return;o[sn.key]={s:v.s,by:by(v.by)};map().bicanhSet({mob:o});}
  function onChestEv(sn){var v=sn.val(),o={};if(!v||!map()||!map().bicanhSet)return;o[sn.key]={by:by(v.by)};map().bicanhSet({chest:o});}
  function onGate(sn){if(sn.val()&&map()&&map().bicanhSet)map().bicanhSet({gate:1});}
  function onMem(sn){
    var uid=sn.key,v=sn.val();if(!v)return;
    NICK[uid]=String(v.n||'Đồng đội');
    if(uid===ME||!map())return;
    if(v.al===false){
      try{map().bicanhThanhVien(uid,{alive:false,ghost:!!v.gh});}catch(e){}
      if(v.gh&&isFinite(+v.gx)&&isFinite(+v.gy)){try{map().bicanhMo(uid,+v.gx,+v.gy,NICK[uid]);}catch(e){}}}}
  function onMemGone(sn){
    var uid=sn.key;if(uid===ME||dungRoi||!map())return;
    if(!ended)toast((NICK[uid]||'Đồng đội')+' đã rời đội',2000);
    try{map().bicanhThanhVien(uid,{alive:false,ghost:false});}catch(e){}}
  function onMeta(sn){if(!sn.exists()&&on&&!dungRoi){huy(null);toast('Phòng đội đã mất (chủ đội mất kết nối). Chơi tiếp một mình',3600);}}
  function err(w){return function(e){if(laQuyen(e)){huy(e);}else warn('nghe '+w,e);};}
  function gan(){
    if(gan_)return;gan_=true;
    mobR.on('child_added',onMobEv,err('mob'));mobR.on('child_changed',onMobEv,err('mob'));
    chestR.on('child_added',onChestEv,err('chest'));chestR.on('child_changed',onChestEv,err('chest'));
    gateR.on('value',onGate,err('gate'));
    memR.on('child_added',onMem,err('mem'));memR.on('child_changed',onMem,err('mem'));memR.on('child_removed',onMemGone,err('mem'));
    metaR.on('value',onMeta,err('meta'));}
  function dung(){
    if(dungRoi)return;dungRoi=true;
    var id;for(id in NHIP)clearInterval(NHIP[id]);NHIP={};
    try{mobR.off();chestR.off();gateR.off();memR.off();metaR.off();}catch(e){}
    on=false;}
  /* map báo đã kết thúc => chờ mạng chốt rồi lấy số liệu cả đội mới nhất, chủ đội đánh dấu phòng 'end', rồi gọi cb(kq) */
  function ketThuc(kq,cb){
    var wait=on?CFGN.chotMs:0;ended=true;
    setTimeout(function(){
      var k2=null;try{k2=map()&&map().bicanhKq&&map().bicanhKq();}catch(e){}
      if(k2){kq.ruong=k2.ruong;kq.tong=k2.tong;kq.bac=k2.bac;kq.quaiHa=k2.quaiHa;kq.boss=k2.boss;}
      if(on&&ME===room){try{metaR.update({state:'end'}).catch(function(){});}catch(e){}}
      dung();cb(kq);},wait);}

  H={kenh:'bc-'+sach(opt.seed||room),me:ME,thanhVien:(opt.mem||[]).slice(),chiem:chiem,nhat:nhat,onMob:onMob,cong:cong,onChet:onChet,
     gan:gan,dung:dung,ketThuc:ketThuc,dongBo:function(){return on;}};
  return H;
}
root.TTGBCNET={bat:bat,CFG:CFGN};
})(typeof window!=='undefined'?window:globalThis);
