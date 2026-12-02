/* 125-bi-canh.js - BÍ CẢNH (phó bản tổ đội) - BƯỚC 1: khung dữ liệu + vé + hàm sinh bản đồ từ seed + bảng vào cửa (02/12/2026).
   Kế hoạch đầy đủ: PROMPT_BI_CANH.md ở gốc repo. File này CHƯA có chơi thật (bước 2 trở đi).
   ẢNH: game-moi/bi-canh/ve-bi-canh.webp (icon vé, nền trong suốt). Mộ / hồn ma / rương: để đường dẫn trong CFG.anh, thiếu ảnh thì bước sau dùng hình tạm.
   GIAO DIỆN: ảnh bản đồ vùng + khung vàng (CSS) + chữ "Bí Cảnh · <tên vùng>" + bóng 5 quái và 1 boss dấu "?" (kiểu Đồ Giám) đặt trên bản đồ.
   VÉ: khóa riêng ttg_moi_bicanh_v1 = {ve: vé rơi, free: vé miễn phí còn lại hôm nay, ngay: 'Y-M-D' lần làm mới cuối}. Giống Tháp: tốn vé miễn phí trước; 0h (giờ máy) làm mới về CFG.veNgay.
   SEED: dungBanDo(seed, biId, opts) là HÀM THUẦN: cùng seed => cùng kết quả (mọi máy trong đội dựng cùng một bản đồ từ một seed).
   API: window.TTGBICANH = { open, close, isOpen, ve, veMienPhi, addVe, truVe, dungBanDo, CFG }.
   Mọi thông số TẠM nằm trong CFG, người dùng sẽ chỉnh sau. */
(function(root){
'use strict';
var D='game-moi/',V='?v=1';
var CFG={
  key:'ttg_moi_bicanh_v1',
  veNgay:3,                         /* TẠM: vé miễn phí mỗi ngày */
  veTest:3,                         /* nút test ẩn: cộng bấy nhiêu vé */
  thoiGianMs:10*60*1000,            /* TẠM: 10 phút */
  doiToiThieu:1,doiToiDa:5,         /* đội 1-5 người thật, KHÔNG bot */
  soQuai:[18,24],                   /* TẠM: tổng quái (kể cả quái canh rương), chia 4 khu */
  tiLeKhuQuai:[0.30,0.30,0.25,0.15],/* tỉ lệ quái tự do theo khu 1..4 */
  ruong:{1:3,2:3,3:2,4:1,5:1},      /* TẠM: số rương theo bậc (tổng 10) */
  ruongKhu:{1:1,2:2,3:3,4:4,5:4},   /* bậc rương -> khu đặt (bậc thấp ở khu đầu, bậc cao gần boss) */
  banKinhCanh:46,                   /* quái canh đứng cách rương chừng này (đơn vị map 1536x1024) */
  anh:{
    ve:D+'bi-canh/ve-bi-canh.webp'+V,
    mo:'',                          /* ảnh ngôi mộ (người dùng tự vẽ) - bước 3 */
    hon:'',                         /* ảnh hồn ma (người dùng tự vẽ) - bước 3 */
    ruong:{1:'',2:'',3:'',4:'',5:''}/* bước 2 sẽ cắt từ khung-nhiem-vu.webp -> game-moi/bi-canh/ruong-N.webp */
  },
  bi:[
    {id:'tuyet-nguyen',slug:'tuyet-nguyen',ten:'Tuyết Nguyên',
     anh:D+'map-tham-hiem-tuyet-nguyen.webp?v=2',rong:1536,cao:1024,
     cong:{x:780,y:132,r:30},       /* cổng Hang Băng sau boss (phía trên cùng, ô đi được theo mask) */
     /* BÓNG trên bản đồ ở bảng vào cửa: 5 quái thường + 1 boss của vùng, lấy từ 102-quai-vung.js (TTG_QUAI_MAIN, ảnh game-moi/quai/<imageFile>) theo đúng thứ tự trong vùng.
        x,y theo đơn vị map 1536x1024 (chân bóng), w = bề rộng theo % bản đồ */
     hien:{
       quai:[{x:560,y:890,w:9},{x:1010,y:810,w:9},{x:450,y:650,w:9},{x:990,y:500,w:9},{x:560,y:400,w:9}],
       boss:{x:780,y:320,w:14}
     }}
  ]
};
/* quái của vùng từ 102-quai-vung.js: {thuong:[5 quái], boss} (opts.quai thay thế để test Node) */
function quaiVung(slug,tay){
  var Q=tay||root.TTG_QUAI_MAIN,z=null,i,r={thuong:[],boss:null};
  if(!Q||!Q.zones)return r;
  for(i=0;i<Q.zones.length;i++)if(Q.zones[i].slug===slug){z=Q.zones[i];break;}
  if(!z)return r;
  z.quai.forEach(function(m){if(m.boss){if(!r.boss)r.boss=m;}else r.thuong.push(m);});
  return r;
}
function bi(id){for(var i=0;i<CFG.bi.length;i++)if(CFG.bi[i].id===id)return CFG.bi[i];return null;}

/* ===== RNG CÓ SEED ===== */
function hashSeed(s){var h=2166136261,i;s=String(s);for(i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return h>>>0;}
function rngSeed(seed){var a=hashSeed(seed)||1;return function(){a=(a+0x6D2B79F5)|0;var t=Math.imul(a^(a>>>15),1|a);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296;};}
function rInt(r,a,b){return a+Math.floor(r()*(b-a+1));}
function xaoTron(arr,r){var a=arr.slice(),i,j,t;for(i=a.length-1;i>0;i--){j=Math.floor(r()*(i+1));t=a[i];a[i]=a[j];a[j]=t;}return a;}
var HIEM=['thuong','hiem','suthi','huyenthoai'];
function lanHiem(ti,r){var x=r()*100,i,s=0;for(i=0;i<HIEM.length;i++){s+=+ti[HIEM[i]]||0;if(x<s)return HIEM[i];}return HIEM[0];}

/* ===== SINH BẢN ĐỒ TỪ SEED (hàm thuần, không vẽ) =====
   opts.vung: dữ liệu vùng thay cho TTGMAP.VUNG[slug] (để test Node) | opts.walk(x,y): true nếu đi được (chọn chỗ quái canh) | opts.quai: dữ liệu {zones:[...]} thay TTG_QUAI_MAIN (test Node). Quái + boss lấy từ 102-quai-vung.js.
   Trả: {seed,bi,quai:[{id,khu,x,y,mob,hiem,canh}]  (mob = id quái trong 102),ruong:[{id,bac,khu,x,y,canh}],boss:{id,x,y,thu},cong:{x,y,r}}
   quai.canh = id rương mà quái đó canh (null nếu quái tự do). ruong.canh = id quái canh nó. */
function dungBanDo(seed,biId,opts){
  opts=opts||{};
  var b=bi(biId||'tuyet-nguyen');if(!b)return null;
  var v=opts.vung||(root.TTGMAP&&TTGMAP.VUNG&&TTGMAP.VUNG[b.slug]);if(!v)return null;
  var r=rngSeed(seed+'|'+b.id),walk=opts.walk||function(){return true;},qv=quaiVung(b.slug,opts.quai);
  var khuInfo={},k,i,j,quai=[],ruong=[],qn=0,rn=0,dung={};
  v.khu.forEach(function(kh){khuInfo[kh.id]=kh;});
  /* quái nào đứng ở khu nào: khu k lấy ngẫu nhiên trong quái thứ k và k+1 của vùng (quái yếu ở khu đầu, mạnh dần) */
  function chonMob(khu){var L=qv.thuong;if(!L.length)return null;var a=Math.min(khu-1,L.length-1),b2=Math.min(khu,L.length-1);return L[r()<0.5?a:b2].id;}
  function diemKhu(id){return xaoTron(v.diem[id]||[],r);}
  var pool={};v.khu.forEach(function(kh){pool[kh.id]=diemKhu(kh.id);});
  function layDiem(khu){return pool[khu].shift()||null;}
  /* 1) rương theo bậc, mỗi rương chiếm 1 điểm của khu và có 1 quái canh bên cạnh */
  var tong=rInt(r,CFG.soQuai[0],CFG.soQuai[1]),bac,n,p,ang0,ok,x,y,a,q;
  for(bac=1;bac<=5;bac++){
    n=CFG.ruong[bac]||0;k=CFG.ruongKhu[bac];
    for(i=0;i<n;i++){
      p=layDiem(k);if(!p)continue;
      rn++;qn++;
      ang0=r()*Math.PI*2;x=p.x;y=p.y;ok=false;
      for(j=0;j<8;j++){a=ang0+j*Math.PI/4;x=p.x+Math.cos(a)*CFG.banKinhCanh;y=p.y+Math.sin(a)*CFG.banKinhCanh*0.8;if(walk(x,y)){ok=true;break;}}
      if(!ok){x=p.x;y=p.y;}
      x=Math.round(Math.max(10,Math.min(v.rong-10,x)));y=Math.round(Math.max(10,Math.min(v.cao-10,y)));
      ruong.push({id:'r'+rn,bac:bac,khu:k,x:p.x,y:p.y,canh:'q'+qn});
      quai.push({id:'q'+qn,khu:k,x:x,y:y,mob:chonMob(k),hiem:lanHiem(khuInfo[k].ti,r),canh:'r'+rn});
    }}
  /* 2) quái tự do: chia 4 khu theo tỉ lệ, đặt ở các điểm còn lại */
  var tu=Math.max(0,tong-quai.length),dem=[],tl=CFG.tiLeKhuQuai,s=0,kid;
  v.khu.forEach(function(kh,idx){var c=Math.floor(tu*(tl[idx]||0));dem.push(c);s+=c;});
  for(i=0;s<tu&&i<1000;i++){var t=i%dem.length;dem[t]++;s++;}
  v.khu.forEach(function(kh,idx){
    var c=dem[idx],m;
    for(m=0;m<c;m++){p=layDiem(kh.id);if(!p)break;qn++;quai.push({id:'q'+qn,khu:kh.id,x:p.x,y:p.y,mob:chonMob(kh.id),hiem:lanHiem(kh.ti,r),canh:null});}
  });
  /* 3) boss + cổng */
  var bo=qv.boss;
  return {seed:String(seed),bi:b.id,quai:quai,ruong:ruong,
    boss:{id:bo?bo.id:null,ten:bo?bo.ten:v.boss.ten,x:v.boss.x,y:v.boss.y,khu:v.khu[v.khu.length-1].id},
    cong:{x:b.cong.x,y:b.cong.y,r:b.cong.r}};
}

/* ===== VÉ (khóa riêng, giống Tháp) ===== */
var S={ve:0,free:0,ngay:''},loaded=false;
function homNay(){var d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate();}
function luu(){try{localStorage.setItem(CFG.key,JSON.stringify({ve:S.ve,free:S.free,ngay:S.ngay}));}catch(e){}}
function nap(){
  if(loaded)return;loaded=true;
  try{var o=JSON.parse(localStorage.getItem(CFG.key)||'null');if(o&&typeof o==='object'){S.ve=Math.max(0,o.ve|0);S.free=Math.max(0,o.free|0);S.ngay=o.ngay||'';}}catch(e){}
  lamMoi();
}
function lamMoi(){var h=homNay();if(S.ngay!==h){S.ngay=h;S.free=CFG.veNgay;luu();}}   /* sang ngày mới (0h): vé miễn phí về lại CFG.veNgay, không cộng dồn */
function veTong(){nap();lamMoi();return S.free+S.ve;}
function veMienPhi(){nap();lamMoi();return S.free;}
function addVe(n){nap();lamMoi();S.ve=Math.max(0,S.ve+(Math.floor(+n)||0));luu();ve_cap();return veTong();}
function truVe(){nap();lamMoi();if(veTong()<=0)return false;if(S.free>0)S.free--;else S.ve=Math.max(0,S.ve-1);luu();ve_cap();return true;}   /* tốn vé miễn phí trước, hết mới tới vé rơi. false = hết vé */

/* ===== TIỆN ÍCH GIAO DIỆN ===== */
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function toast(t,ms){if(root.TTGTBAO&&TTGTBAO.toast)TTGTBAO.toast(t,ms||2200);else console.log('[Bí Cảnh]',t);}
var CROP={},IMG={};
/* bóng quái: nạp ảnh game-moi/quai/<imageFile>, cắt sát viền, tô màu tối + dấu ? (như Đồ Giám). Trả canvas hoặc null nếu ảnh chưa nạp xong (nạp xong sẽ vẽ lại) */
function bongThu(m){
  if(!m||!m.imageFile)return null;
  var k=m.imageFile;if(CROP[k])return CROP[k];
  var im=IMG[k];
  if(!im){im=IMG[k]=new Image();im.onload=function(){if(isO)veBong();};im.onerror=function(){im._loi=1;};im.src=D+'quai/'+k;}
  if(!(im.complete&&im.naturalWidth))return null;
  var W=im.naturalWidth,H=im.naturalHeight,t=document.createElement('canvas');t.width=W;t.height=H;var g=t.getContext('2d');
  g.drawImage(im,0,0);
  var d=g.getImageData(0,0,W,H).data,x0=W,y0=H,x1=-1,y1=-1,x,y;
  for(y=0;y<H;y++)for(x=0;x<W;x++)if(d[(y*W+x)*4+3]>24){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;}
  if(x1<0)return null;
  var w=x1-x0+1,h=y1-y0+1,c=document.createElement('canvas');c.width=w;c.height=h;var g2=c.getContext('2d');
  g2.drawImage(t,x0,y0,w,h,0,0,w,h);g2.globalCompositeOperation='source-in';g2.fillStyle='#050b2c';g2.fillRect(0,0,w,h);
  g2.globalCompositeOperation='source-over';
  var px=Math.max(16,Math.round(Math.min(w,h)*.55));
  g2.font='bold '+px+'px "Noto Serif",Georgia,serif';g2.textAlign='center';g2.textBaseline='middle';g2.lineJoin='round';g2.lineWidth=Math.max(3,px*.14);
  g2.strokeStyle='rgba(4,10,50,.9)';g2.strokeText('?',w/2,h*.55);g2.fillStyle='rgba(170,200,255,.95)';g2.fillText('?',w/2,h*.55);
  return CROP[k]=c;
}
/* bóng tạm (chưa nạp được ảnh thú): hình bầu dục tối + ? */
function bongTam(){
  if(CROP._tam)return CROP._tam;
  var c=document.createElement('canvas');c.width=c.height=120;var g=c.getContext('2d');
  g.fillStyle='#050b2c';g.beginPath();g.ellipse(60,66,44,40,0,0,7);g.fill();g.beginPath();g.ellipse(34,30,12,18,-.3,0,7);g.ellipse(86,30,12,18,.3,0,7);g.fill();
  g.font='bold 56px "Noto Serif",Georgia,serif';g.textAlign='center';g.textBaseline='middle';g.lineWidth=7;g.lineJoin='round';g.strokeStyle='rgba(4,10,50,.9)';g.strokeText('?',60,68);g.fillStyle='rgba(170,200,255,.95)';g.fillText('?',60,68);
  return CROP._tam=c;
}

/* ===== GIAO DIỆN BẢNG VÀO CỬA ===== */
var root_=null,E={},isO=false,cur=null,retryT=0;
function css(){
  if(document.getElementById('bcn-css'))return;
  var st=document.createElement('style');st.id='bcn-css';
  st.textContent=[
'.bcn{position:fixed;left:0;top:0;right:0;bottom:0;z-index:60;display:none;align-items:center;justify-content:center;background:rgba(3,4,18,.82);font-family:"Noto Serif","Palatino Linotype",Georgia,"Times New Roman",serif;-webkit-tap-highlight-color:transparent;touch-action:manipulation}',
'.bcn.on{display:flex;padding-top:14px;box-sizing:border-box}',
'.bcn-fr{--mw:min(92vw,calc((96vh - 135px)*1.5));position:relative;width:calc(var(--mw) + 30px);padding:14px 15px 12px;border-radius:20px;box-sizing:border-box;background:linear-gradient(145deg,#ffe28a,#e3a82b 38%,#b9791a 62%,#f6cf63);box-shadow:0 0 0 3px #2a1604,0 0 0 5px #f7d66a,0 10px 40px rgba(0,0,0,.7),inset 0 0 14px rgba(255,248,200,.6);animation:bcn-in .2s ease-out}',
'@keyframes bcn-in{from{opacity:0;transform:scale(.94)}to{opacity:1;transform:none}}',
'.bcn-fr:before,.bcn-fr:after{content:"";position:absolute;top:50%;width:14px;height:44px;margin-top:-22px;background:linear-gradient(#fff3b0,#d99a1d);border:2px solid #2a1604;border-radius:7px}',
'.bcn-fr:before{left:-10px}.bcn-fr:after{right:-10px}',
'.bcn-tit{position:relative;margin:-30px auto 8px;width:max-content;max-width:90%;padding:6px 34px 7px;border-radius:12px;background:linear-gradient(#2c5fc8,#14327a);border:3px solid #2a1604;box-shadow:0 0 0 2px #f7d66a,0 4px 10px rgba(0,0,0,.55);text-align:center;color:#fff;line-height:1.05;text-shadow:0 2px 0 #0a1646,0 0 8px rgba(120,200,255,.7)}',
'.bcn-tit b{display:block;font-size:clamp(18px,3.4vh,30px);letter-spacing:.04em}',
'.bcn-tit i{display:block;font-style:normal;font-size:clamp(12px,2.1vh,18px);color:#bfeaff;margin-top:2px}',
'.bcn-x{position:absolute;right:-12px;top:-14px;width:38px;height:38px;border-radius:50%;border:3px solid #2a1604;background:linear-gradient(#ff7a6a,#c42a1e);color:#fff;font:900 22px/32px sans-serif;text-align:center;cursor:pointer;box-shadow:0 0 0 2px #f7d66a,0 3px 8px rgba(0,0,0,.6)}',
'.bcn-map{position:relative;width:var(--mw);aspect-ratio:3/2;margin:0 auto;border-radius:10px;overflow:hidden;border:3px solid #2a1604;box-shadow:inset 0 0 0 2px #f7d66a;background:#0a1236 center/100% 100% no-repeat}',
'.bcn-map:after{content:"";position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse at 50% 45%,rgba(10,20,70,0) 45%,rgba(4,8,36,.55) 100%),rgba(8,16,60,.18)}',
'.bcn-sh{position:absolute;transform:translate(-50%,-100%);z-index:2;pointer-events:none;filter:drop-shadow(0 0 6px rgba(120,190,255,.85)) drop-shadow(0 3px 3px rgba(0,0,0,.6));animation:bcn-fl 2.6s ease-in-out infinite alternate}',
'.bcn-sh canvas{display:block;width:100%;height:auto}',
'.bcn-sh.bs{filter:drop-shadow(0 0 10px rgba(255,215,106,.95)) drop-shadow(0 3px 3px rgba(0,0,0,.6))}',
'.bcn-sh em{position:absolute;left:50%;top:-4px;transform:translate(-50%,-100%);font:900 clamp(9px,1.5vh,13px)/1 "Noto Serif",serif;color:#ffd76a;text-shadow:0 0 4px #1a0b2e,1px 1px 0 #1a0b2e,-1px 1px 0 #1a0b2e;font-style:normal;letter-spacing:.08em}',
'@keyframes bcn-fl{from{transform:translate(-50%,-100%)}to{transform:translate(-50%,calc(-100% - 5px))}}',
'.bcn-bar{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:10px auto 0;width:var(--mw);color:#2a1604}',
'.bcn-ve{display:flex;align-items:center;gap:8px;padding:3px 14px 3px 6px;border-radius:30px;background:rgba(20,10,2,.78);border:2px solid #2a1604;box-shadow:0 0 0 2px #f7d66a}',
'.bcn-ve img{height:clamp(34px,6vh,50px);width:auto;display:block;filter:drop-shadow(0 0 5px rgba(120,200,255,.8))}',
'.bcn-ve b{font:900 clamp(16px,3vh,24px)/1 "Noto Serif",serif;color:#fff;text-shadow:0 2px 0 #000}',
'.bcn-ve s{display:block;text-decoration:none;font:700 clamp(9px,1.5vh,12px)/1.15 "Noto Serif",serif;color:#ffe9a8}',
'.bcn-if{flex:1;text-align:center;font:700 clamp(11px,1.9vh,15px)/1.3 "Noto Serif",serif;color:#3a2106;text-shadow:0 1px 0 rgba(255,240,170,.6)}',
'.bcn-bt{border:3px solid #2a1604;border-radius:12px;padding:8px 22px;font:900 clamp(14px,2.6vh,20px)/1 "Noto Serif",serif;color:#fff;cursor:pointer;background:linear-gradient(#4aa6ff,#1f58c9);text-shadow:0 2px 0 #0a1646;box-shadow:0 0 0 2px #f7d66a,0 4px 8px rgba(0,0,0,.5)}',
'.bcn-bt:active{transform:translateY(2px)}',
'.bcn-if{min-width:0}',
'@media (max-height:480px),(max-width:620px){.bcn-fr{--mw:min(92vw,calc((96vh - 128px)*1.5));padding:10px 12px 8px}.bcn-if,.bcn-ve s{display:none}.bcn-tit{margin-top:-24px;padding:3px 26px 4px}.bcn-bar{justify-content:space-between;margin-top:6px}.bcn-bt{padding:6px 18px}}'
  ].join('\n');
  document.head.appendChild(st);
}
function dung(){
  if(root_)return;css();
  root_=document.createElement('div');root_.className='bcn';root_.id='bcn-root';
  root_.innerHTML='<div class="bcn-fr"><div class="bcn-x" id="bcn-x">×</div>'+
    '<div class="bcn-tit"><b>Bí Cảnh</b><i id="bcn-ten"></i></div>'+
    '<div class="bcn-map" id="bcn-map"></div>'+
    '<div class="bcn-bar"><div class="bcn-ve"><img id="bcn-vei" alt="" draggable="false"><div><b id="bcn-ven">× 0</b><s id="bcn-ves"></s></div></div>'+
    '<div class="bcn-if" id="bcn-if"></div><button class="bcn-bt" id="bcn-doi" type="button">Lập đội</button></div></div>';
  (document.getElementById('ttg-root')||document.body).appendChild(root_);
  E.fr=root_.querySelector('.bcn-fr');E.map=root_.querySelector('#bcn-map');E.ten=root_.querySelector('#bcn-ten');E.vei=root_.querySelector('#bcn-vei');E.ven=root_.querySelector('#bcn-ven');E.ves=root_.querySelector('#bcn-ves');E.if_=root_.querySelector('#bcn-if');
  root_.addEventListener('click',function(e){if(e.target===root_)dong();});
  root_.querySelector('#bcn-x').addEventListener('click',function(e){e.stopPropagation();dong();});
  root_.querySelector('#bcn-doi').addEventListener('click',function(e){e.stopPropagation();toast('Lập đội Bí Cảnh: sắp có',2200);});   /* bước 5 */
  document.addEventListener('keydown',function(e){if(isO&&e.key==='Escape')dong();});
  E.vei.src=CFG.anh.ve;
}
function ve_cap(){
  if(!root_||!E.ven)return;
  var f=veMienPhi();E.ven.textContent='× '+(f+S.ve);E.ves.textContent='Miễn phí hôm nay: '+f+' · Vé rơi: '+S.ve;
}
function veBong(){
  if(!cur||!E.map)return;
  var h=cur.hien,qv=quaiVung(cur.slug),dangCho=0,i,
      all=h.quai.map(function(q,j){return {m:qv.thuong[j]||null};}).concat([{m:qv.boss}]);
  all.forEach(function(o,idx){
    var el=E.map.querySelector('[data-b="'+idx+'"]');
    if(!el)return;
    var cv=el.querySelector('canvas'),b=bongThu(o.m),src=b||bongTam(),g=cv.getContext('2d');
    if(!b&&!(o.m&&IMG[o.m.imageFile]&&IMG[o.m.imageFile]._loi))dangCho++;
    cv.width=src.width;cv.height=src.height;g.clearRect(0,0,src.width,src.height);g.drawImage(src,0,0);
    if(b)el.setAttribute('data-ok','1');
  });
  clearTimeout(retryT);
  if(dangCho&&isO)retryT=setTimeout(function(){if(isO)veBong();},800);   /* ảnh chưa nạp xong: giữ bóng tạm rồi vẽ lại */
}
function mo(biId){
  dung();cur=bi(biId||CFG.bi[0].id);if(!cur)return;
  E.ten.textContent=cur.ten;
  E.map.style.backgroundImage='url("'+cur.anh+'")';
  var html='',h=cur.hien,idx=0;
  h.quai.forEach(function(q){html+='<div class="bcn-sh" data-b="'+(idx++)+'" style="left:'+(q.x/cur.rong*100).toFixed(2)+'%;top:'+(q.y/cur.cao*100).toFixed(2)+'%;width:'+q.w+'%"><canvas width="1" height="1"></canvas></div>';});
  html+='<div class="bcn-sh bs" data-b="'+(idx++)+'" style="left:'+(h.boss.x/cur.rong*100).toFixed(2)+'%;top:'+(h.boss.y/cur.cao*100).toFixed(2)+'%;width:'+h.boss.w+'%"><em>BOSS</em><canvas width="1" height="1"></canvas></div>';
  E.map.innerHTML=html;
  E.if_.innerHTML='Đội '+CFG.doiToiThieu+'–'+CFG.doiToiDa+' người · '+Math.round(CFG.thoiGianMs/60000)+' phút<br>Hạ boss, vào cổng để hoàn thành';
  isO=true;ve_cap();veBong();   /* isO phải bật TRƯỚC veBong để vòng thử lại (chờ ảnh thú nạp xong) chạy */
  root_.classList.add('on');
}
function dong(){isO=false;clearTimeout(retryT);if(root_)root_.classList.remove('on');}

root.TTGBICANH={open:mo,close:dong,isOpen:function(){return isO;},ve:veTong,veMienPhi:veMienPhi,addVe:addVe,truVe:truVe,dungBanDo:dungBanDo,CFG:CFG,
  _t:{rngSeed:rngSeed,hashSeed:hashSeed}};

/* nút test ẩn (menu ẩn "Danh Vọng", như Tháp) */
if(root.TTGNV&&TTGNV.add){TTGNV.add({id:'bicanh-ve-test',dev:true,ten:'Bí Cảnh: +'+CFG.veTest+' vé',onTap:function(){addVe(CFG.veTest);toast('TEST: +'+CFG.veTest+' Vé Bí Cảnh (có '+veTong()+')',1800);}});}
})(typeof window!=='undefined'?window:globalThis);
