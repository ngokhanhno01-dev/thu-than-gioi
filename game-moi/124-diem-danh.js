/* 124-diem-danh.js - ĐIỂM DANH 7 NGÀY (02/12/2026). Nút "Điểm danh" ở thanh nút (81-nut-moi.js gọi TTGDIEMDANH.open).
   ẢNH: game-moi/khung-diem-danh.webp (1416x989, nền trong suốt). Tiêu đề "Điểm danh" + nút "Nhận" đã vẽ sẵn; chữ "Ngày N" KHÔNG vẽ sẵn (đã xóa) mà viết bằng code đè lên băng rôn từng ô.
   LUẬT: mỗi ngày (giờ máy người chơi, đổi ngày lúc 0h) nhận được 1 ô, theo thứ tự Ngày 1 -> Ngày 7. Xong Ngày 7 thì sang ngày mới quay lại Ngày 1.
         Bỏ lỡ 1 ngày KHÔNG mất chuỗi (CFG.resetKhiBoNgay=false). Muốn "đứt chuỗi thì về Ngày 1" thì đặt CFG.resetKhiBoNgay=true.
   VIỀN Ô (theo mẫu 2 ô người dùng vẽ): VIỀN XANH LÁ = đã nhận | VIỀN XANH LAM SÁNG nhấp nháy = hôm nay, bấm Nhận được | ô còn lại giữ viền vàng.
   TỰ HIỆN: khi người chơi vào tới sảnh (hết màn chờ, đăng nhập, chọn thú đầu, chọn nhân vật) mà hôm nay CHƯA nhận thì khung tự hiện 1 lần mỗi lần mở game (CFG.tuHien).
   PHẦN THƯỞNG: XOAY 4 TUẦN. CFG.tuan = 4 bộ, mỗi bộ 7 phần tử (ngày 1..7). "Tuần" = 1 vòng 7 ngày của từng người chơi (nhận xong Ngày 7, sang ngày mới là sang bộ kế; hết bộ 4 quay lại bộ 1). Loại: {t:'tt',n} Tinh Thạch | {t:'chau',cap,n} Ngự Thú Châu bậc cap | {t:'hop',n} Hộp Ngự Thú Ngẫu Nhiên | {t:'ruong',n} Rương Ngự Thú Tự Chọn | {t:'it',id,n} vật phẩm Balo theo id.
   LƯU: localStorage khóa ttg_moi_diemdanh_v1 = {n: số ngày đã nhận trong vòng, d: số thứ tự ngày (giờ máy) của lần nhận cuối, w: số vòng đã hoàn thành (bộ quà = w % 4)}. Khóa ttg_moi_* tự đồng bộ đám mây (86b-luu-dam-may.js).
   Chống chỉnh giờ lùi: nếu ngày máy < ngày nhận cuối thì coi như hôm nay đã nhận.
   API: TTGDIEMDANH.open() | .close() | .isOpen() | .can() (hôm nay còn nhận được không) | .state() | .reset() (thử) | .CFG
   Đóng: nút X, chạm ngoài khung, Esc. */
(function(root){
'use strict';
var SW=1416,SH=989,V='?v=1',D='game-moi/',IMG=D+'khung-diem-danh.webp'+V;
var CFG={
  key:'ttg_moi_diemdanh_v1',
  tuHien:true,              /* tự hiện khung khi vừa vào sảnh (chỉ khi hôm nay chưa nhận) */
  resetKhiBoNgay:false,     /* true = bỏ lỡ 1 ngày thì quay về Ngày 1 */
  tuan:[
    [{t:'tt',n:500},{t:'chau',cap:1,n:5},{t:'tt',n:800},{t:'chau',cap:2,n:3},{t:'tt',n:1200},{t:'chau',cap:3,n:2},{t:'hop',n:1}],     /* Tuần 1: Ngày 7 = 1 Hộp Ngự Thú Ngẫu Nhiên */
    [{t:'tt',n:600},{t:'chau',cap:1,n:8},{t:'tt',n:1000},{t:'chau',cap:2,n:4},{t:'tt',n:1500},{t:'chau',cap:3,n:3},{t:'ruong',n:1}],   /* Tuần 2: Ngày 7 = 1 Rương Ngự Thú Tự Chọn */
    [{t:'tt',n:700},{t:'chau',cap:2,n:3},{t:'tt',n:1200},{t:'chau',cap:3,n:2},{t:'tt',n:1800},{t:'chau',cap:4,n:1},{t:'hop',n:2}],     /* Tuần 3: Ngày 7 = 2 Hộp Ngự Thú Ngẫu Nhiên */
    [{t:'tt',n:800},{t:'chau',cap:2,n:4},{t:'tt',n:1500},{t:'chau',cap:3,n:3},{t:'tt',n:2200},{t:'chau',cap:4,n:2},{t:'ruong',n:2}]    /* Tuần 4: Ngày 7 = 2 Rương Ngự Thú Tự Chọn */
  ]
};
/* ===== TOẠ ĐỘ (px của ảnh khung 1416x989) =====
   o = ô ngoài (viền), l = băng rôn chứa chữ "Ngày N", c = ruột ô (chỗ hiện phần thưởng) */
var SLOT=[
  {o:{x:227,y:311,w:212,h:218},l:{x:257,y:326,w:152,h:44},c:{x:241,y:380,w:184,h:141}},
  {o:{x:482,y:311,w:212,h:218},l:{x:512,y:326,w:152,h:44},c:{x:496,y:380,w:184,h:141}},
  {o:{x:729,y:311,w:213,h:218},l:{x:759,y:326,w:152,h:44},c:{x:743,y:380,w:185,h:141}},
  {o:{x:982,y:311,w:212,h:218},l:{x:1012,y:326,w:152,h:44},c:{x:996,y:380,w:184,h:141}},
  {o:{x:225,y:544,w:227,h:228},l:{x:258,y:556,w:161,h:44},c:{x:239,y:609,w:199,h:152}},
  {o:{x:502,y:544,w:225,h:228},l:{x:534,y:556,w:161,h:44},c:{x:516,y:609,w:197,h:152}},
  {o:{x:772,y:544,w:438,h:228},l:{x:880,y:553,w:222,h:44},c:{x:787,y:609,w:408,h:152}}
];
var BTN={x:508,y:796,w:398,h:104};        /* vùng bấm nút "Nhận" vẽ sẵn ở đáy */
var CLOSE={x:1252,y:190,w:76,h:76};       /* nút X (vẽ bằng code, góc phải trên) */

var STATE=null,loaded=false,isOpen=false,rootEl,fr,E={},autoDone=false;

/* ===== NGÀY + LƯU ===== */
function dayNum(){var d=new Date();return Math.floor((d.getTime()-d.getTimezoneOffset()*60000)/864e5);}
function ld(){
  if(loaded)return;loaded=true;STATE={n:0,d:-1e9,w:0};
  try{var j=JSON.parse(localStorage.getItem(CFG.key)||'null');
    if(j&&typeof j==='object'){STATE.n=Math.max(0,Math.min(7,Math.floor(+j.n)||0));STATE.d=isFinite(+j.d)?Math.floor(+j.d):-1e9;STATE.w=Math.max(0,Math.floor(+j.w)||0);}
  }catch(e){}
}
function save(){try{localStorage.setItem(CFG.key,JSON.stringify(STATE));}catch(e){}}
/* Trả {n: số ô đã nhận trong vòng hiện tại (0..7), can: hôm nay nhận được không, next: ô sẽ nhận (0..6)} */
function view(){
  ld();var t=dayNum(),can=t>STATE.d,n=STATE.n,w=STATE.w;
  if(can){
    if(n>=7){n=0;w++;}                                   /* đủ 7 ngày: sang ngày mới bắt đầu vòng mới, đổi sang bộ quà kế */
    else if(CFG.resetKhiBoNgay&&STATE.d>-1e8&&t-STATE.d>1)n=0;   /* bỏ lỡ ngày: đứt chuỗi (giữ nguyên bộ quà) */
  }
  return {n:n,can:can,next:n,w:w,bang:CFG.tuan[w%CFG.tuan.length]};
}

/* ===== PHẦN THƯỞNG ===== */
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function chauItem(cap){try{return TTGBALO.CAT[TTGBONG.idBong(cap)]||null;}catch(e){return null;}}
function catItem(id){try{return TTGBALO.CAT[id]||null;}catch(e){return null;}}
function fmt(n){return root.TTGTIEN&&TTGTIEN.fmt?TTGTIEN.fmt(n):String(n);}
function tenTh(r){
  var c;
  if(r.t==='tt')return 'Tinh Thạch';
  if(r.t==='ttt')return 'Thú Thần Thạch';
  if(r.t==='hop')return 'Hộp Ngự Thú Ngẫu Nhiên';
  if(r.t==='ruong')return 'Rương Ngự Thú Tự Chọn';
  if(r.t==='chau'){c=chauItem(r.cap);return (c&&c.ten)||('Ngự Thú Châu bậc '+r.cap);}
  c=catItem(r.id);return (c&&c.ten)||String(r.id);
}
function tenNgan(r){   /* chữ gọn dưới icon trong ô */
  if(r.t==='tt')return fmt(r.n)+' Tinh Thạch';
  if(r.t==='ttt')return fmt(r.n)+' Thú Thần Thạch';
  if(r.t==='hop')return r.n+' Hộp Ngự Thú';
  if(r.t==='ruong')return r.n+' Rương Ngự Thú';
  if(r.t==='chau')return r.n+' Châu bậc '+r.cap;
  return r.n+' '+tenTh(r);
}
var ICON={tt:D+'icon-tien/tt.webp',ttt:D+'icon-tien/ttt.webp',hop:D+'img/vat-pham/hop-ngu-thu-ngau-nhien.webp',ruong:D+'img/vat-pham/ruong-ngu-thu-tu-chon.webp'};
function icHtml(r){
  var it=null;
  if(r.t==='chau')it=chauItem(r.cap);else if(r.t==='it')it=catItem(r.id);
  if(it){if(it.img)return '<img src="'+esc(it.img)+'" alt="">';return '<b>'+esc(it.ic||'🎁')+'</b>';}
  return ICON[r.t]?'<img src="'+esc(ICON[r.t])+'" alt="">':'<b>🎁</b>';
}
function give(r){
  try{
    if(r.t==='tt'||r.t==='ttt'){if(root.TTGTIEN)TTGTIEN.add(r.t,r.n);}
    else if(r.t==='chau'){if(root.TTGBALO&&root.TTGBONG)TTGBALO.add(TTGBONG.idBong(r.cap),r.n);}
    else if(r.t==='hop'){if(root.TTGBALO)TTGBALO.add('hop-ngu-thu-ngau-nhien',r.n);}
    else if(r.t==='ruong'){if(root.TTGBALO)TTGBALO.add('ruong-ngu-thu-tu-chon',r.n);}
    else if(r.t==='it'){if(root.TTGBALO&&r.id)TTGBALO.add(r.id,r.n);}
  }catch(e){}
}
function toast(t,ms){var T=root.TTGTBAO&&TTGTBAO.toast;if(T)T(t,ms||2400);}

/* ===== GIAO DIỆN ===== */
var css=[
'.ddn{position:fixed;left:0;top:0;right:0;bottom:0;z-index:60;display:none;align-items:center;justify-content:center;background:rgba(3,4,18,.78);font-family:"Noto Serif","Palatino Linotype",Georgia,"Times New Roman",serif;-webkit-tap-highlight-color:transparent;touch-action:manipulation}',
'.ddn.on{display:flex}',
'.ddn-fr{position:relative;width:min(98vw,calc(96vh*'+SW+'/'+SH+'));aspect-ratio:'+SW+'/'+SH+';background:url('+IMG+') 0 0/100% 100% no-repeat;--u:1px;animation:ddn-in .2s ease-out}',
'@keyframes ddn-in{from{opacity:0;transform:scale(.94)}to{opacity:1;transform:none}}',
'.ddn-fr>*{position:absolute;box-sizing:border-box}',
/* chữ Ngày N */
'.ddn-l{display:flex;align-items:center;justify-content:center;pointer-events:none;font-weight:900;font-size:calc(var(--u)*33);line-height:1;white-space:nowrap;color:#fff;text-shadow:0 0 calc(var(--u)*4) #1a0b2e,calc(var(--u)*2) calc(var(--u)*2) 0 #1a0b2e,calc(var(--u)*-2) calc(var(--u)*2) 0 #1a0b2e,calc(var(--u)*2) calc(var(--u)*-2) 0 #1a0b2e,calc(var(--u)*-2) calc(var(--u)*-2) 0 #1a0b2e}',
'.ddn-l.cl{color:#b9f7c0}',
'.ddn-l.hn{color:#bff4ff}',
/* viền trạng thái ô */
'.ddn-o{pointer-events:none;border-radius:calc(var(--u)*20);border:0 solid transparent}',
'.ddn-o.da{border:calc(var(--u)*5) solid #3cff3c;box-shadow:0 0 calc(var(--u)*14) rgba(60,255,60,.55),inset 0 0 calc(var(--u)*12) rgba(60,255,60,.3)}',
'.ddn-o.hn{border:calc(var(--u)*5) solid #7ff2ff;animation:ddn-pl 1.1s ease-in-out infinite alternate}',
'@keyframes ddn-pl{from{box-shadow:0 0 calc(var(--u)*8) rgba(90,230,255,.6),inset 0 0 calc(var(--u)*8) rgba(90,230,255,.25)}to{box-shadow:0 0 calc(var(--u)*26) rgba(120,245,255,1),inset 0 0 calc(var(--u)*20) rgba(120,245,255,.5)}}',
/* ruột ô: icon + chữ */
'.ddn-c{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:calc(var(--u)*4);cursor:pointer;touch-action:manipulation}',
'.ddn-c.w{flex-direction:row;gap:calc(var(--u)*28)}',
'.ddn-i{flex:1 1 0;min-height:0;width:100%;display:flex;align-items:center;justify-content:center;font-size:calc(var(--u)*70);line-height:1;filter:drop-shadow(0 calc(var(--u)*3) calc(var(--u)*4) rgba(0,0,0,.7))}',
'.ddn-c.w .ddn-i{flex:none;width:calc(var(--u)*130);height:calc(var(--u)*130);font-size:calc(var(--u)*100)}',
'.ddn-i img{max-width:78%;max-height:100%;object-fit:contain}',
'.ddn-c.w .ddn-i img{max-width:100%}',
'.ddn-t{flex:none;max-width:94%;text-align:center;font-weight:800;font-size:calc(var(--u)*21);line-height:1.1;color:#ffe9a0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-shadow:0 calc(var(--u)*2) calc(var(--u)*3) #050a1c,0 0 calc(var(--u)*4) #050a1c}',
'.ddn-tw{display:flex;flex-direction:column;gap:calc(var(--u)*6);text-align:left;min-width:0}',
'.ddn-tw .ddn-t{text-align:left;font-size:calc(var(--u)*34);white-space:normal;color:#ffd75a}',
'.ddn-tw small{font-weight:700;font-size:calc(var(--u)*24);color:#9fe8de;text-shadow:0 calc(var(--u)*2) calc(var(--u)*3) #050a1c}',
'.ddn-c.xong .ddn-i,.ddn-c.xong .ddn-t,.ddn-c.xong .ddn-tw{opacity:.42}',
/* dấu tích đã nhận */
'.ddn-ok{display:none;pointer-events:none;align-items:center;justify-content:center;border-radius:50%;background:radial-gradient(circle at 35% 30%,#7dff86,#1fbf3a 60%,#0b7a22);border:calc(var(--u)*4) solid #fff;color:#fff;font-weight:900;font-size:calc(var(--u)*46);line-height:1;box-shadow:0 0 calc(var(--u)*12) rgba(0,0,0,.6);text-shadow:0 calc(var(--u)*2) calc(var(--u)*2) rgba(0,70,10,.8)}',
'.ddn-ok.on{display:flex;animation:ddn-st .25s cubic-bezier(.2,1.6,.4,1)}',
'@keyframes ddn-st{from{opacity:0;transform:scale(2)}to{opacity:1;transform:none}}',
/* nút Nhận */
'.ddn-b{padding:0;border:0;background:transparent;cursor:pointer;border-radius:calc(var(--u)*30);touch-action:manipulation;-webkit-tap-highlight-color:transparent}',
'.ddn-b.on{animation:ddn-bt 1.2s ease-in-out infinite alternate}',
'@keyframes ddn-bt{from{box-shadow:0 0 calc(var(--u)*6) rgba(255,230,120,.2)}to{box-shadow:0 0 calc(var(--u)*30) calc(var(--u)*4) rgba(255,230,120,.75)}}',
'.ddn-b:active{background:rgba(255,255,200,.22)}',
'.ddn-b.off{cursor:default;background:rgba(14,22,48,.94);color:#c9d2ec;display:flex;align-items:center;justify-content:center;font-family:inherit;font-weight:900;font-size:calc(var(--u)*34);text-shadow:0 calc(var(--u)*2) calc(var(--u)*3) #000}',
'.ddn-b.off:active{background:rgba(14,22,48,.94)}',
/* nút đóng X */
'.ddn-x{padding:0;border:calc(var(--u)*5) solid #3a1c04;border-radius:50%;cursor:pointer;touch-action:manipulation;background:radial-gradient(circle at 35% 30%,#fff3a8,#ffc83a 45%,#c9780c);box-shadow:0 0 calc(var(--u)*14) rgba(255,200,70,.65),0 calc(var(--u)*4) calc(var(--u)*6) rgba(0,0,0,.6)}',
'.ddn-x::before,.ddn-x::after{content:"";position:absolute;left:18%;right:18%;top:calc(50% - var(--u)*4.5);height:calc(var(--u)*9);border-radius:calc(var(--u)*5);background:#4a1a02}',
'.ddn-x::before{transform:rotate(45deg)}',
'.ddn-x::after{transform:rotate(-45deg)}',
'.ddn-x:active{filter:brightness(1.2);transform:scale(.94)}'
].join('\n');

function pct(v,t){return (v/t*100)+'%';}
function box(c,b){var s=c.style;s.left=pct(b.x,SW);s.top=pct(b.y,SH);s.width=pct(b.w,SW);s.height=pct(b.h,SH);return c;}
function mk(tag,cls,b){var c=document.createElement(tag);c.className=cls;if(b)box(c,b);fr.appendChild(c);return c;}
function unit(){if(fr)fr.style.setProperty('--u',(fr.clientWidth/SW)+'px');}

function build(){
  if(rootEl)return;
  var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
  rootEl=document.createElement('div');rootEl.className='ddn';rootEl.setAttribute('role','dialog');rootEl.setAttribute('aria-label','Điểm danh');
  fr=document.createElement('div');fr.className='ddn-fr';rootEl.appendChild(fr);
  E.o=[];E.l=[];E.c=[];E.ok=[];
  SLOT.forEach(function(s,i){
    E.o[i]=mk('div','ddn-o',s.o);
    E.l[i]=mk('div','ddn-l',s.l);E.l[i].textContent='Ngày '+(i+1);
    var c=mk('div','ddn-c'+(i===6?' w':''),s.c);c.setAttribute('data-i',i);E.c[i]=c;
    var ok=mk('div','ddn-ok',{x:s.c.x+s.c.w/2-31+(i===6?150:0),y:s.c.y+s.c.h/2-31,w:62,h:62});ok.textContent='✓';E.ok[i]=ok;
  });
  E.btn=mk('button','ddn-b',BTN);E.btn.type='button';E.btn.setAttribute('aria-label','Nhận thưởng điểm danh');
  E.x=mk('button','ddn-x',CLOSE);E.x.type='button';E.x.setAttribute('aria-label','Đóng');
  document.body.appendChild(rootEl);
  /* sự kiện */
  rootEl.addEventListener('click',function(ev){if(ev.target===rootEl)close();});
  E.x.addEventListener('click',function(ev){ev.stopPropagation();close();});
  E.btn.addEventListener('click',function(ev){ev.stopPropagation();nhan();});
  fr.addEventListener('click',function(ev){
    var c=ev.target.closest?ev.target.closest('.ddn-c'):null;if(!c)return;
    var v=view(),i=+c.getAttribute('data-i'),r=v.bang[i];if(!r)return;
    var tt=i<v.n?' (đã nhận)':(i===v.n&&v.can?' (hôm nay nhận được)':'');
    toast('Ngày '+(i+1)+': '+r.n+' '+tenTh(r)+tt,2200);
  });
  document.addEventListener('keydown',function(ev){if(isOpen&&(ev.key==='Escape'||ev.key==='Esc'))close();});
  window.addEventListener('resize',function(){if(isOpen)unit();});
  window.addEventListener('orientationchange',function(){setTimeout(function(){if(isOpen)unit();},250);});
}

function render(){
  if(!rootEl)return;
  var v=view();
  v.bang.forEach(function(r,i){
    var da=i<v.n,hn=v.can&&i===v.n;
    E.o[i].className='ddn-o'+(da?' da':(hn?' hn':''));
    E.l[i].className='ddn-l'+(da?' cl':(hn?' hn':''));
    E.ok[i].className='ddn-ok'+(da?' on':'');
    var c=E.c[i];c.className='ddn-c'+(i===6?' w':'')+(da?' xong':'');
    if(i===6)c.innerHTML='<div class="ddn-i">'+icHtml(r)+'</div><div class="ddn-tw"><div class="ddn-t">'+esc(r.n+' '+tenTh(r))+'</div><small>Phần thưởng đặc biệt</small></div>';
    else c.innerHTML='<div class="ddn-i">'+icHtml(r)+'</div><div class="ddn-t">'+esc(tenNgan(r))+'</div>';
  });
  if(v.can){E.btn.className='ddn-b on';E.btn.textContent='';}
  else{E.btn.className='ddn-b off';E.btn.textContent='Đã nhận hôm nay';}
  box(E.btn,BTN);
}

function nhan(){
  var v=view();
  if(!v.can){toast('Hôm nay bạn đã điểm danh rồi, mai quay lại nhé!',2400);return;}
  var i=v.next,r=v.bang[i];if(!r)return;
  STATE.n=i+1;STATE.d=dayNum();STATE.w=v.w;save();
  give(r);
  render();
  var txt='Ngày <b>'+(i+1)+'</b>: nhận <b>'+esc(r.n+' '+tenTh(r))+'</b>'+(i===6?'<br><small>Đủ 7 ngày! Mai bắt đầu vòng mới.</small>':'<br><small>Mai quay lại nhận Ngày '+(i+2)+' nhé.</small>');
  if(root.TTGBAO&&TTGBAO.info)TTGBAO.info({icon:icHtml(r),title:'Điểm danh!',tc:'y',sub:'Tuần '+(v.w%CFG.tuan.length+1)+' · Ngày '+(i+1)+'/7',text:txt,modal:true},[{t:'Đóng'}]);
  else toast('Nhận '+r.n+' '+tenTh(r),2600);
}

function open(){
  build();ld();render();
  rootEl.classList.add('on');isOpen=true;unit();
  requestAnimationFrame(unit);
}
function close(){if(!rootEl)return;rootEl.classList.remove('on');isOpen=false;}

/* ===== TỰ HIỆN KHI VÀO SẢNH ===== */
function hienThi(id){var e=document.getElementById(id);if(!e)return false;try{var s=getComputedStyle(e);return s.display!=='none'&&s.visibility!=='hidden'&&parseFloat(s.opacity||'1')>0.02;}catch(x){return true;}}
function sanhSan(){
  if(document.getElementById('ttg-boot')||document.getElementById('ttg-intro'))return false;   /* màn chờ / video giới thiệu */
  if(hienThi('ttg-acc')||hienThi('cht')||hienThi('cnv'))return false;                          /* đăng nhập / chọn thú đầu / chọn nhân vật */
  try{if(root.TTGSTARTER&&!TTGSTARTER.get())return false;}catch(e){}
  try{if(root.TTGNHANVAT&&TTGNHANVAT.get&&!TTGNHANVAT.get())return false;}catch(e){}
  return true;
}
(function tuHien(){
  if(!CFG.tuHien)return;
  var ok=0,tries=0;
  var iv=setInterval(function(){
    if(autoDone||++tries>1800){clearInterval(iv);return;}   /* tối đa ~15 phút chờ */
    if(!sanhSan()){ok=0;return;}
    if(++ok<3)return;                                       /* sảnh ổn định ~1,5 giây mới hiện (tránh nháy lúc chuyển cảnh) */
    autoDone=true;clearInterval(iv);
    try{if(view().can)open();}catch(e){}
  },500);
})();

root.TTGDIEMDANH={CFG:CFG,open:open,close:close,isOpen:function(){return isOpen;},can:function(){return view().can;},state:function(){var v=view();return {daNhan:v.n,homNayNhanDuoc:v.can,ngayTiep:v.n+1,bo:v.w%CFG.tuan.length+1};},reset:function(){STATE={n:0,d:-1e9,w:0};loaded=true;save();if(isOpen)render();}};
})(typeof window!=='undefined'?window:globalThis);
