/* 127-bi-canh-mang.js - BÍ CẢNH: ĐỒNG BỘ TRẠNG THÁI CHUNG CẢ ĐỘI (BƯỚC 6, 02/12/2026). Module TTGBCNET.
   Kế hoạch: PROMPT_BI_CANH.md (mục D, bước 6). Mọi máy dựng CÙNG bản đồ từ seed; file này CHỈ gửi/nhận TRẠNG THÁI:
     bicanh/{phòng}/mob/{q1..|boss} = {s:'fight'|'free'|'dead', by:uid, t}   chiếm quái = TRANSACTION (người thắng được đánh, người thua thấy 2 kiếm). Quá 90 giây không nhịp tim => người khác chiếm lại được.
     bicanh/{phòng}/chest/{r1..}    = {by:uid, q:quái canh, t}               nhặt rương = TRANSACTION (mỗi rương một người); luật chỉ cho nhặt khi quái canh 'dead'.
     bicanh/{phòng}/gate            = {by:uid, t}                            ai đi vào cổng (sau khi boss chết) => cả đội kết thúc 'cong'.
     bicanh/{phòng}/mem/{uid}       += {al:false, gh:true, gx, gy}           người gục (mộ hiện cho cả đội, hồn ma đi theo).
   Vị trí / biệt danh / bóng chat / chat đội: dùng lại 121-chat-doi-vung.js (mapPres + mapChat) với KÊNH RIÊNG 'bc-<seed>' (hb.kenh) nên không lẫn người đang Thám hiểm.
   Kết thúc (hết giờ / qua cổng / chết hết) mỗi máy TỰ suy ra từ cùng dữ liệu (giờ máy chủ t0+dur, gate, mem) rồi chờ ~1,5 giây cho mạng chốt rồi chia thưởng: mỗi người nhận đủ N rương (N = rương cả đội).
   LUẬT FIREBASE (RTDB_RULES_V9.json, nhánh bicanh): CHƯA dán luật mới => phép ghi đầu tiên (chiếm quái) bị từ chối => tự chuyển sang chơi KHÔNG đồng bộ (console.warn rõ ràng), không lỗi.
   BƯỚC 7 (rớt mạng): mem.dc = giờ máy chủ lúc mạng đứt (onDisconnect, thay lệnh xóa của phòng chờ; chủ đội cũng không còn xóa cả phòng). Máy mình: báo 3 lần cách 10 giây, đủ 30 giây chưa có mạng => hb.rot() (125: lyDo 'roi', mất vé, không thưởng, không hồn ma). Đồng đội: thấy 'X mất kết nối', đủ 30 giây thì loại X (không hồn ma), thả quái X đang đánh, chủ đội xóa mem/X.
   Chống gian lận nhẹ: chiếm quái cách nhau >= 1,5 giây (client) + luật Firebase: chỉ ghi trong khoảng t0..t0+dur+20s theo giờ máy chủ, chiếm quái cách >= 0,8 giây, chỉ thả quái của người đã mất mạng >= 28 giây. */
(function(root){
'use strict';
if(root.TTGBCNET)return;
var CUR=null;   /* hàm trạng thái của phòng đang chạy (128-to-doi.js đọc để vẽ trên thanh tên Tổ đội) */
var CFGN={thuCuMs:90000,nhipMs:25000,chotMs:1500,chiemGapMs:1500,rotLanMs:10000,rotLan:3,rotLoaiMs:30000};   /* rớt mạng: báo lần 1 ngay, nhắc mỗi 10 giây, đủ 3 lần (30 giây) mà chưa có mạng => bị loại */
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
      OFF=0,on=true,gan_=false,dungRoi=false,ended=false,NICK={},NHIP={},offL=null,H,
      DCT={},DCS={},DCA={},OUT={},LEFT={},MOBBY={},MEMS={},DEAD=null,DEADN=0,DEADT=0,ONL=false,LASTCH=0,OFFL=null,CONN=null,CONNF=null,CHK=0,VIS=null,REASON='';
  try{DB.ref('.info/serverTimeOffset').on('value',function(s){OFF=+s.val()||0;});}catch(e){}
  function gio(){return Date.now()+OFF;}
  function SV(){return firebase.database.ServerValue.TIMESTAMP;}
  function by(x){return x===ME?'me':x;}
  function map(){return root.TTGMAP;}
  function huy(e){   /* mất đồng bộ (luật Firebase chưa dán / phòng mất): chơi tiếp, chỉ mình mình */
    if(!on)return;on=false;REASON=laQuyen(e)?'luật Firebase từ chối (PERMISSION_DENIED)':(e&&(e.code||e.message))||'phòng đội mất';
    warn('TẮT đồng bộ đội'+(laQuyen(e)?' (chưa dán luật mới RTDB_RULES_V9.json nên chưa đồng bộ được)':''),e);
    toast(laQuyen(e)?'Chưa dán luật Firebase mới: Bí Cảnh chạy không đồng bộ đội':'Mất đồng bộ đội, chơi tiếp một mình',3600);}

  /* ----- phép ghi của MÌNH ----- */
  function nhip(id){   /* đang đánh: cứ 25 giây báo còn sống để người khác không chiếm lại */
    clearInterval(NHIP[id]);
    NHIP[id]=setInterval(function(){if(on)mobR.child(id).update({t:SV()}).catch(function(e){warn('nhịp tim '+id,e);});},CFGN.nhipMs);}
  function chiem(id,cb){
    if(!on){cb(true);return;}
    if(gio()-LASTCH<CFGN.chiemGapMs){cb(false,'nhanh');return;}   /* chống bấm dồn / máy chủ spam: 1 lần chiếm mỗi 1,5 giây */
    LASTCH=gio();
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
  function guiChet(){   /* gửi trạng thái gục; lỗi thì thử lại (tối đa 8 lần, mỗi 1,5 giây) để đồng đội chắc chắn thấy mộ + hồn ma */
    if(!on||!DEAD)return;
    var d=DEAD;DEADT=Date.now();
    memR.child(ME).update({al:false,gh:true,gx:d.x,gy:d.y}).then(function(){if(DEAD===d)DEAD.ok=true;}).catch(function(e){
      warn('ghi gục',e);if(laQuyen(e)&&!d.toast){d.toast=1;toast('Chưa gửi được trạng thái gục cho đồng đội (kiểm tra luật Firebase V9 đã dán chưa)',4200);}
      if(DEAD===d&&++DEADN<8)setTimeout(guiChet,1500);});}
  function onChet(o){
    if(!on)return;o=o||{};
    DEAD={x:Math.round(+o.x||0),y:Math.round(+o.y||0)};DEADN=0;guiChet();}

  /* ----- nghe mạng -> TTGMAP ----- */
  function onMobEv(sn){var v=sn.val(),o={};if(v)MOBBY[sn.key]=(v.s==='fight')?v.by:null;if(!v||!map()||!map().bicanhSet)return;o[sn.key]={s:v.s,by:by(v.by)};map().bicanhSet({mob:o});}
  function onChestEv(sn){var v=sn.val(),o={};if(!v||!map()||!map().bicanhSet)return;o[sn.key]={by:by(v.by)};map().bicanhSet({chest:o});}
  function onGate(sn){if(sn.val()&&map()&&map().bicanhSet)map().bicanhSet({gate:1});}
  function onMem(sn){
    var uid=sn.key,v=sn.val();if(!v)return;
    NICK[uid]=String(v.n||'Đồng đội');
    if(uid===ME&&v.dc&&ONL&&!OFFL&&!dungRoi&&!ended){   /* 02/12: máy mình ĐANG có mạng mà vẫn còn cờ mất kết nối (máy chủ phát hiện socket cũ chết MUỘN, sau khi mình đã nối lại) => tự xóa + đăng ký lại, đồng đội không thấy 'mất kết nối' giả */
      try{memR.child(ME).child('dc').remove().catch(function(){});}catch(e){}dangKyDc();}
    if(uid!==ME&&!OUT[uid]){   /* BƯỚC 7: đồng đội mất / có lại kết nối (mem.dc = giờ máy chủ lúc mạng đứt) */
      if(v.dc&&isFinite(+v.dc)){if(!DCT[uid]){DCT[uid]=+v.dc;DCS[uid]=Date.now();DCA[uid]=0;}}   /* chỉ báo sau 5 giây vẫn còn cờ (kiemDc), tránh nháy báo giả */
      else if(DCT[uid]){var daBao=DCA[uid];delete DCT[uid];delete DCS[uid];delete DCA[uid];if(daBao)toast(NICK[uid]+' đã kết nối lại',1800);}}
    if(uid!==ME){MEMS[uid]=v;delete LEFT[uid];}
    if(uid===ME||!map())return;
    if(v.al===false){
      try{map().bicanhThanhVien(uid,{alive:false,ghost:!!v.gh});}catch(e){}
      if(v.gh&&isFinite(+v.gx)&&isFinite(+v.gy)){try{map().bicanhMo(uid,+v.gx,+v.gy,NICK[uid]);}catch(e){}}}}
  function onMemGone(sn){
    var uid=sn.key;
    if(uid===ME&&!dungRoi&&!ended&&on){   /* 02/12: mình bị xóa khỏi phòng (vd. mạng đứt lúc máy đang tải bản đồ nặng, hoặc bị loại): ghi vào phòng sẽ bị luật Firebase từ chối => báo rõ + HUD đỏ thay vì chơi một mình mà không biết */
      on=false;REASON='bạn không còn trong phòng đội';warn('mem của mình bị xóa khỏi phòng',null);
      toast('Bạn không còn trong phòng đội (có thể do mất kết nối): trạng thái không được đồng bộ cho đồng đội',5200);return;}
    if(uid===ME||dungRoi||!map())return;
    delete DCT[uid];LEFT[uid]=1;
    if(!ended&&!OUT[uid])toast((NICK[uid]||'Đồng đội')+' đã rời đội',2000);
    try{map().bicanhThanhVien(uid,{alive:false,ghost:false});}catch(e){}}
  function onMeta(sn){if(!sn.exists()&&on&&!dungRoi){huy(null);toast('Phòng đội đã mất (chủ đội mất kết nối). Chơi tiếp một mình',3600);}}
  function err(w){return function(e){if(laQuyen(e)){huy(e);}else warn('nghe '+w,e);};}
  /* ----- BƯỚC 7: RỚT MẠNG ----- */
  function thaQuai(uid){   /* thả các quái người đó đang đánh về 'free' (luật cho phép khi họ đã mất kết nối >= 28 giây hoặc đã rời) */
    var id;for(id in MOBBY)if(MOBBY[id]===uid){(function(i){
      mobR.child(i).transaction(function(cur){if(cur&&cur.s==='fight'&&cur.by===uid)return {s:'free',t:SV()};return;},function(e){if(e)warn('thả quái '+i,e);},false);})(id);}}
  function loaiNguoi(uid){   /* hết 30 giây vẫn chưa có mạng: tính chết, KHÔNG thành hồn ma, đá ra */
    if(OUT[uid])return;OUT[uid]=1;delete DCT[uid];
    toast((NICK[uid]||'Đồng đội')+' rớt mạng quá 30 giây, bị loại khỏi đội',3000);
    try{if(map())map().bicanhThanhVien(uid,{alive:false,ghost:false});}catch(e){}
    thaQuai(uid);
    if(ME===room){try{memR.child(uid).remove().catch(function(){});}catch(e){}}}   /* chủ đội dọn dòng thành viên */
  function kiemDc(){   /* mỗi 2 giây: đồng đội nào mất mạng đủ 30 giây (giờ máy chủ) */
    var u,m,v;
    for(u in DCT){
      if(!DCA[u]&&Date.now()-(DCS[u]||0)>=5000){DCA[u]=1;toast((NICK[u]||'Đồng đội')+' mất kết nối… chờ tối đa '+Math.round(CFGN.rotLoaiMs/1000)+' giây',2600);}
      if(gio()-DCT[u]>=CFGN.rotLoaiMs)loaiNguoi(u);}
    m=map();   /* áp lại trạng thái gục của đồng đội nếu máy này chưa kịp / lỡ sự kiện (vào trận, mới mở bản đồ…) */
    if(m&&m.bicanhLaHon)for(u in MEMS){v=MEMS[u];if(!v||v.al!==false||OUT[u])continue;
      try{if(!m.bicanhLaHon(u)){m.bicanhThanhVien(u,{alive:false,ghost:!!v.gh});if(v.gh&&isFinite(+v.gx)&&isFinite(+v.gy))m.bicanhMo(u,+v.gx,+v.gy,NICK[u]);}}catch(e){}}
    if(DEAD&&!DEAD.ok&&ONL&&Date.now()-DEADT>4000&&DEADN<8)guiChet();}
  function tuLoai(){   /* máy này mất mạng đủ 30 giây: bị đá, không thưởng, mất vé (vé đã trừ lúc vào) */
    if(dungRoi||ended)return;
    clearInterval(OFFL&&OFFL.iv);OFFL=null;
    toast('Mất kết nối quá 30 giây: bạn bị loại khỏi Bí Cảnh (mất vé, không thưởng)',4200);
    try{if(typeof H.rot==='function')H.rot();}catch(e){warn('tự loại',e);}}
  function ketNoi(on_){
    var t;ONL=!!on_;
    if(on_){
      /* mạng có lại: nếu đã quá 30 giây thì bị loại, chưa thì báo + xóa dấu "mất kết nối" + đăng ký lại onDisconnect (server dùng hết mỗi lần đứt) */
      if(OFFL){t=Date.now()-OFFL.t;clearInterval(OFFL.iv);OFFL=null;if(t>=CFGN.rotLoaiMs){tuLoai();return;}toast('Đã kết nối lại',1800);}
      dangKyDc();try{memR.child(ME).child('dc').remove().catch(function(){});}catch(e){}
      if(DEAD&&!DEAD.ok){DEADN=0;guiChet();}
    }else if(!OFFL&&!dungRoi&&!ended){
      var n=1;toast('Mất kết nối… đang thử lại ('+n+'/'+CFGN.rotLan+')',2400);
      OFFL={t:Date.now(),iv:setInterval(function(){
        if(!OFFL||dungRoi||ended){return;}
        var el=Date.now()-OFFL.t;
        if(el>=CFGN.rotLanMs*CFGN.rotLan){tuLoai();return;}
        var k=Math.min(CFGN.rotLan,Math.floor(el/CFGN.rotLanMs)+1);if(k>n){n=k;toast('Mất kết nối… đang thử lại ('+n+'/'+CFGN.rotLan+')',2400);}
      },1000)};}}
  function dangKyDc(){   /* onDisconnect: đứt mạng thì máy chủ ghi mem.dc (KHÔNG xóa thành viên): đồng đội thấy "mất kết nối" rồi chờ 30 giây */
    try{if(ME===room)base.onDisconnect().cancel();}catch(e){}   /* chủ đội: bỏ lệnh "xóa cả phòng" của phòng chờ */
    try{memR.child(ME).onDisconnect().cancel();memR.child(ME).onDisconnect().update({dc:SV()}).catch(function(e){if(laQuyen(e))warn('chưa dán luật mem.dc (RTDB_RULES_V9.json)',e);});}catch(e){}}
  function gan(){
    if(gan_)return;gan_=true;
    mobR.on('child_added',onMobEv,err('mob'));mobR.on('child_changed',onMobEv,err('mob'));
    chestR.on('child_added',onChestEv,err('chest'));chestR.on('child_changed',onChestEv,err('chest'));
    gateR.on('value',onGate,err('gate'));
    memR.on('child_added',onMem,err('mem'));memR.on('child_changed',onMem,err('mem'));memR.on('child_removed',onMemGone,err('mem'));
    metaR.on('value',onMeta,err('meta'));
    try{CONN=DB.ref('.info/connected');CONNF=function(sn){ketNoi(sn.val()===true);};CONN.on('value',CONNF);}catch(e){warn('không theo dõi được kết nối',e);}
    CHK=setInterval(kiemDc,2000);
    try{VIS=function(){if(!document.hidden&&ONL&&!dungRoi&&!ended){dangKyDc();try{memR.child(ME).child('dc').remove().catch(function(){});}catch(e){}}};document.addEventListener('visibilitychange',VIS);}catch(e){}}
  function dung(){
    if(dungRoi)return;dungRoi=true;
    var id;for(id in NHIP)clearInterval(NHIP[id]);NHIP={};
    clearInterval(CHK);CHK=0;try{if(VIS)document.removeEventListener('visibilitychange',VIS);}catch(e){}if(OFFL){clearInterval(OFFL.iv);OFFL=null;}try{if(CONN&&CONNF)CONN.off('value',CONNF);}catch(e){}
    try{mobR.off();chestR.off();gateR.off();memR.off();metaR.off();}catch(e){}
    on=false;if(CUR===tt)CUR=null;}
  /* map báo đã kết thúc => chờ mạng chốt rồi lấy số liệu cả đội mới nhất, chủ đội đánh dấu phòng 'end', rồi gọi cb(kq) */
  function ketThuc(kq,cb){
    var wait=on?CFGN.chotMs:0;ended=true;
    setTimeout(function(){
      var k2=null;try{k2=map()&&map().bicanhKq&&map().bicanhKq();}catch(e){}
      if(k2){kq.ruong=k2.ruong;kq.tong=k2.tong;kq.bac=k2.bac;kq.quaiHa=k2.quaiHa;kq.boss=k2.boss;}
      if(on&&ME===room){try{metaR.update({state:'end'}).catch(function(){});}catch(e){}}
      dung();cb(kq);},wait);}

  function tt(uid){   /* trạng thái thành viên: {s:'ok'|'dc'|'guc'|'loai'|'mat', g:giây còn lại (dc)}  — 'mat' chỉ dùng cho CHÍNH MÌNH khi không đồng bộ được */
    var el,m;
    if(uid===ME){
      if(OFFL){el=Date.now()-OFFL.t;return {s:'dc',g:Math.max(0,Math.ceil((CFGN.rotLoaiMs-el)/1000))};}
      if(DEAD)return {s:'guc'};
      if(!on)return {s:'mat'};
      return {s:'ok'};}
    if(OUT[uid]||LEFT[uid])return {s:'loai'};
    if(DCT[uid]&&DCA[uid]){return {s:'dc',g:Math.max(0,Math.ceil((CFGN.rotLoaiMs-(gio()-DCT[uid]))/1000))};}
    m=MEMS[uid];if(m&&m.al===false)return {s:'guc'};
    return {s:'ok'};}
  CUR=tt;
  H={kenh:'bc-'+sach(opt.seed||room),me:ME,thanhVien:(opt.mem||[]).slice(),chiem:chiem,nhat:nhat,onMob:onMob,cong:cong,onChet:onChet,
     gan:gan,dung:dung,rot:null,ketThuc:ketThuc,dongBo:function(){return on;},lyDo:function(){return REASON;}};
  dangKyDc();   /* 02/12: đăng ký 'mất mạng = ghi dc' (và hủy lệnh XÓA thành viên của phòng chờ) NGAY khi vào map, không đợi map tải xong: máy yếu tải bản đồ nặng có thể đứt mạng vài giây, trước đây lúc đó máy chủ XÓA luôn thành viên khỏi phòng */
  return H;
}
root.TTGBCNET={bat:bat,CFG:CFGN,tt:function(uid){try{return CUR?CUR(uid):null;}catch(e){return null;}}};
})(typeof window!=='undefined'?window:globalThis);
