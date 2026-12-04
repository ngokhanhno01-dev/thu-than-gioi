/* 125-bi-canh.js - BÍ CẢNH (phó bản tổ đội) - BƯỚC 1 (khung dữ liệu + vé + sinh bản đồ từ seed + bảng vào cửa) + BƯỚC 2 (chơi 1 người offline: batDau/ketTran/ketThuc) + BƯỚC 6 (vào theo đội: đồng bộ qua 127-bi-canh-mang.js) (02/12/2026).
   Kế hoạch đầy đủ: PROMPT_BI_CANH.md ở gốc repo. Bước 2: nút 'Đơn đấu' trong bảng -> batDau(): trừ 1 vé, dựng bản đồ từ seed, mở TTGMAP chế độ Bí Cảnh (89-tham-hiem-map.js, tham số host.bicanh). Trận 1 vs 1 qua TTGTHAMHIEM.prep/battle với opts.bicanh (61) -> index.html xong(kq) gọi TTGBICANH.ketTran -> TTGMAP.resume({bicanh}). Hết giờ / qua cổng -> ketThuc(kq) (hiện CHỈ báo số rương; chia thưởng + gacha là bước 4).
   ẢNH: game-moi/bi-canh/ve-bi-canh.webp (icon vé, nền trong suốt). Mộ / hồn ma / rương: để đường dẫn trong CFG.anh, thiếu ảnh thì bước sau dùng hình tạm.
   GIAO DIỆN: khung rồng full màn hình (khung-bi-canh.webp, 1672x941) phủ lên ảnh bản đồ vùng; boss to hàng trên + 5 quái hàng dưới (bóng dấu "?" kiểu Đồ Giám, mỗi con một ô riêng, không chồng nhau).
   VÉ: khóa riêng ttg_moi_bicanh_v1 = {ve: vé rơi, free: vé miễn phí còn lại hôm nay, ngay: 'Y-M-D' lần làm mới cuối}. Giống Tháp: tốn vé miễn phí trước; 0h (giờ máy) làm mới về CFG.veNgay.
   SEED: dungBanDo(seed, biId, opts) là HÀM THUẦN: cùng seed => cùng kết quả (mọi máy trong đội dựng cùng một bản đồ từ một seed).
   API: window.TTGBICANH = { open, close, isOpen, ve, veMienPhi, addVe, truVe, dungBanDo, batDau, ketTran, ketThuc, dangChay, CFG }.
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
  banKinhCanh:46,
  snapToiDa:80,                     /* dịch điểm rung nằm ô chặn về ô đi được gần nhất, tối đa chừng này (đơn vị map) */                   /* quái canh đứng cách rương chừng này (đơn vị map 1536x1024) */
  anh:{
    ve:D+'bi-canh/ve-bi-canh.webp'+V,
    khung:D+'bi-canh/khung-bi-canh.webp'+V,   /* khung full màn hình (1672x941, nền trong suốt) */
    /* bước 3: sprite sheet nền trong suốt (cắt từ ảnh người dùng vẽ). cot/hang = số khung. hon: 3 khung x 4 hàng (hàng 0 nhìn thẳng, 1 trái, 2 phải, 3 quay lưng). mo1: mộ trồi lên (4 khung), mo2: mộ + hồn ma lặp (4 khung). Thiếu ảnh thì map vẽ hình tạm. */
    hon:{src:D+'bi-canh/hon-ma.webp'+V,cot:3,hang:4},
    mo1:{src:D+'bi-canh/mo-1.webp'+V,cot:4,hang:1},
    mo2:{src:D+'bi-canh/mo-2.webp'+V,cot:4,hang:1},
    ruong:{1:D+'bi-canh/ruong-1.webp'+V,2:D+'bi-canh/ruong-2.webp'+V,3:D+'bi-canh/ruong-3.webp'+V,4:D+'bi-canh/ruong-4.webp'+V,5:D+'bi-canh/ruong-5.webp'+V}/* cắt từ khung-nhiem-vu.webp (bậc 1-3: nâu/xanh/tím); bậc 4-5 là rương tím ĐỔI MÀU (đỏ / lục ngọc) vì chỉ có 3 kiểu rương sạch nền - muốn khác thì thay file */
  },
  /* 9 BÍ CẢNH = 9 vùng Thám hiểm, theo thứ tự cấp vùng (Tuyết Nguyên -> Thanh Lâm). Bản đồ/khu/điểm/boss lấy từ VUNG[slug] (89-tham-hiem-map.js), quái + boss từ 102-quai-vung.js.
     cong = cổng sau boss (ô đi được, nối với điểm xuất phát; Lôi Vực boss sát mép trên nên cổng nằm sau lưng boss).
     hien = vị trí bóng 5 quái + boss ở bảng vào cửa (x,y chân bóng theo đơn vị map 1536x1024, w = % bề rộng bản đồ); 5 quái xếp từ dưới lên trên theo thứ tự quái 1..5 trong vùng. Chỉnh tay được. */
  bi:[
    {id:'tuyet-nguyen',slug:'tuyet-nguyen',ten:'Tuyết Nguyên',
     anh:D+'map-tham-hiem-tuyet-nguyen.webp?v=2',rong:1536,cao:1024,
     cong:{x:780,y:140,r:30},
     hien:{quai:[{x:578,y:1001,w:9},{x:1228,y:978,w:9},{x:210,y:816,w:9},{x:868,y:652,w:9},{x:1096,y:384,w:9}],boss:{x:780,y:308,w:14}}},
    {id:'suong-coc',slug:'suong-coc',ten:'Sương Cốc',
     anh:D+'map-tham-hiem-suong-coc.webp?v=3',rong:1536,cao:1024,
     cong:{x:836,y:122,r:30},
     hien:{quai:[{x:948,y:920,w:9},{x:500,y:820,w:9},{x:1048,y:595,w:9},{x:635,y:590,w:9},{x:725,y:362,w:9}],boss:{x:835,y:300,w:14}}},
    {id:'van-dao',slug:'van-dao',ten:'Vân Đảo',
     anh:D+'map-tham-hiem-van-dao.webp?v=3',rong:1536,cao:1024,
     cong:{x:796,y:142,r:30},
     hien:{quai:[{x:1150,y:925,w:9},{x:600,y:905,w:9},{x:138,y:852,w:9},{x:950,y:545,w:9},{x:330,y:428,w:9}],boss:{x:800,y:310,w:14}}},
    {id:'phong-nguyen',slug:'phong-nguyen',ten:'Phong Nguyên',
     anh:D+'map-tham-hiem-phong-nguyen.webp?v=3',rong:1536,cao:1024,
     cong:{x:772,y:122,r:30},
     hien:{quai:[{x:500,y:965,w:9},{x:1240,y:800,w:9},{x:700,y:515,w:9},{x:230,y:395,w:9},{x:1105,y:335,w:9}],boss:{x:770,y:290,w:14}}},
    {id:'loi-vuc',slug:'loi-vuc',ten:'Lôi Vực',
     anh:D+'map-tham-hiem-loi-vuc.webp?v=3',rong:1536,cao:1024,
     cong:{x:780,y:132,r:30},
     hien:{quai:[{x:620,y:916,w:9},{x:1156,y:724,w:9},{x:676,y:620,w:9},{x:1100,y:436,w:9},{x:356,y:380,w:9}],boss:{x:777,y:290,w:14}}},
    {id:'nguyet-cung',slug:'nguyet-cung',ten:'Nguyệt Cung',
     anh:D+'map-tham-hiem-nguyet-cung.webp?v=3',rong:1536,cao:1024,
     cong:{x:868,y:186,r:30},
     hien:{quai:[{x:476,y:972,w:9},{x:980,y:956,w:9},{x:699,y:675,w:9},{x:1196,y:651,w:9},{x:476,y:435,w:9}],boss:{x:868,y:340,w:14}}},
    {id:'thuy-nguyet-canh',slug:'thuy-nguyet-canh',ten:'Thủy Nguyệt Cảnh',
     anh:D+'map-tham-hiem-thuy-nguyet-canh.webp?v=3',rong:1536,cao:1024,
     cong:{x:796,y:130,r:30},
     hien:{quai:[{x:684,y:996,w:9},{x:868,y:740,w:9},{x:636,y:716,w:9},{x:668,y:548,w:9},{x:540,y:340,w:9}],boss:{x:800,y:298,w:14}}},
    {id:'xich-hoa-dia',slug:'xich-hoa-dia',ten:'Xích Hỏa Địa',
     anh:D+'map-tham-hiem-xich-hoa-dia.webp?v=3',rong:1536,cao:1024,
     cong:{x:788,y:122,r:30},
     hien:{quai:[{x:236,y:908,w:9},{x:1076,y:900,w:9},{x:1388,y:764,w:9},{x:404,y:484,w:9},{x:1300,y:372,w:9}],boss:{x:790,y:292,w:14}}},
    {id:'thanh-lam',slug:'thanh-lam',ten:'Thanh Lâm',
     anh:D+'map-tham-hiem-thanh-lam.webp?v=3',rong:1536,cao:1024,
     cong:{x:772,y:112,r:30},
     hien:{quai:[{x:396,y:940,w:9},{x:1116,y:932,w:9},{x:1068,y:692,w:9},{x:436,y:532,w:9},{x:1132,y:380,w:9}],boss:{x:789,y:280,w:14}}}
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
  /* có walk: dịch điểm nằm ô chặn về ô đi được gần nhất (quái phải với tới được), bỏ điểm không dịch được / trùng chỗ. Muốn chắc chắn tới được từ điểm xuất phát thì truyền walk = "đi được VÀ nối với xuất phát". */
  function snap(p){
    var rad,j2,a2,x2,y2;
    if(walk(Math.round(p.x),Math.round(p.y)))return {id:p.id,x:p.x,y:p.y};
    for(rad=8;rad<=CFG.snapToiDa;rad+=8)for(j2=0;j2<16;j2++){a2=j2*Math.PI/8;x2=Math.round(p.x+Math.cos(a2)*rad);y2=Math.round(p.y+Math.sin(a2)*rad);if(walk(x2,y2))return {id:p.id,x:x2,y:y2};}
    return null;}
  var pool={},daCo={};
  v.khu.forEach(function(kh){
    var L=diemKhu(kh.id);
    if(opts.walk)L=L.map(snap).filter(function(p){if(!p)return false;var k=p.x+','+p.y;if(daCo[k])return false;daCo[k]=1;return true;});
    pool[kh.id]=L;});
  function layDiem(khu){return pool[khu].shift()||null;}
  /* 1) rương theo bậc, mỗi rương chiếm 1 điểm của khu và có 1 quái canh bên cạnh */
  var tong=rInt(r,CFG.soQuai[0],CFG.soQuai[1]),bac,n,p,ang0,ok,x,y,a,q;
  for(bac=1;bac<=5;bac++){
    n=CFG.ruong[bac]||0;k=CFG.ruongKhu[bac];
    for(i=0;i<n;i++){
      p=layDiem(k);if(!p)continue;
      rn++;qn++;
      ang0=r()*Math.PI*2;x=p.x;y=p.y;ok=false;
      for(j=0;j<8;j++){a=ang0+j*Math.PI/4;x=Math.round(p.x+Math.cos(a)*CFG.banKinhCanh);y=Math.round(p.y+Math.sin(a)*CFG.banKinhCanh*0.8);if(walk(x,y)){ok=true;break;}}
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
var root_=null,E={},isO=false,cur=null,retryT=0,idx=0;
/* KHUNG: game-moi/bi-canh/khung-bi-canh.webp (1672x941, nền trong suốt, đã xóa sẵn chữ tên vùng + số vé). Phủ FULL MÀN HÌNH (kéo 100% x 100% như khung Chọn Thú).
   Mọi tọa độ dưới đây là % của ảnh khung: LỖ trong khung = x 13.6-86.3%, y 25.5-78.1%; bóng quái xếp trong vùng an toàn x 17.9-82%, y 26.6-74.4% */
function css(){
  if(document.getElementById('bcn-css'))return;
  var st=document.createElement('style');st.id='bcn-css';
  st.textContent=[
'.bcn{position:fixed;left:0;top:0;right:0;bottom:0;z-index:60;display:none;background:transparent;font-family:\"Noto Serif\",\"Palatino Linotype\",Georgia,\"Times New Roman\",serif;-webkit-tap-highlight-color:transparent;touch-action:manipulation;user-select:none;-webkit-user-select:none}',
'.bcn.on{display:block}',
'.bcn-st{position:absolute;left:50%;top:50%;width:min(90vw,calc(90vh*1.7769));aspect-ratio:1672/941;transform:translate(-50%,-50%);animation:bcn-in .18s ease-out}',
'@keyframes bcn-in{from{opacity:0}to{opacity:1}}',
'.bcn-bk{position:absolute;left:13.5%;top:21.5%;width:73%;height:56.8%;overflow:hidden;background:#0a1236 50% 0%/cover no-repeat}',
'.bcn-bk:after{content:\"\";position:absolute;left:0;top:0;right:0;bottom:0;pointer-events:none;background:radial-gradient(ellipse at 50% 45%,rgba(10,20,70,0) 45%,rgba(4,8,36,.6) 100%),rgba(8,16,60,.2)}',
'.bcn-sil{position:absolute;left:17.9%;top:26.6%;width:64.2%;height:44.6%;z-index:3;display:flex;flex-direction:column;pointer-events:none}',
'.bcn-r1{flex:none;height:51%;min-height:0;padding-top:3.2vh;box-sizing:border-box;display:flex;justify-content:center;align-items:flex-end}',
'.bcn-r2{flex:none;height:43%;min-height:0;display:flex;align-items:flex-end;margin-top:4%}',
'.bcn-sh{position:relative;flex:1 1 0;min-width:0;height:100%;padding:0 1.4%;box-sizing:border-box;filter:drop-shadow(0 0 5px rgba(120,190,255,.85)) drop-shadow(0 3px 3px rgba(0,0,0,.6));animation:bcn-fl 2.6s ease-in-out infinite alternate}',
'.bcn-sh canvas{display:block;width:100%;height:100%;object-fit:contain;object-position:50% 100%}',
'.bcn-sh.bs{flex:0 0 30%;padding:0;filter:drop-shadow(0 0 9px rgba(255,215,106,.95)) drop-shadow(0 3px 3px rgba(0,0,0,.6))}',
'.bcn-sh em{position:absolute;left:50%;top:-2%;transform:translate(-50%,-100%);font:900 2.4vh/1 \"Noto Serif\",serif;color:#ffd76a;text-shadow:0 0 4px #1a0b2e,1px 1px 0 #1a0b2e,-1px 1px 0 #1a0b2e;font-style:normal;letter-spacing:.08em;white-space:nowrap}',
'@keyframes bcn-fl{from{transform:translateY(0)}to{transform:translateY(-3%)}}',
'.bcn-cp{position:absolute;top:26.4%;z-index:4;font:700 2.5vh/1.2 \"Noto Serif\",serif;color:#e8f4ff;text-shadow:0 1px 3px #000,0 0 6px rgba(0,0,0,.8);pointer-events:none;white-space:nowrap}',
'.bcn-cp.l{left:14.6%}.bcn-cp.r{right:14.6%;text-align:right}',
'.bcn-fm{position:absolute;left:0;top:0;right:0;bottom:0;z-index:5;pointer-events:none;background:center/100% 100% no-repeat}',
'.bcn-tx{position:absolute;z-index:6;display:flex;align-items:center;justify-content:center;pointer-events:none;color:#fff;font-weight:900;white-space:nowrap;text-shadow:0 2px 0 #0a1646,0 0 8px rgba(120,200,255,.75)}',
'.bcn-sub{left:40.2%;width:19.6%;top:14.4%;height:6.2%;font-size:3.7vh;color:#cdeeff;letter-spacing:.02em}',
'.bcn-ven{left:21.4%;width:10.4%;top:82.2%;height:6.8%;font-size:5.4vh;text-shadow:0 2px 0 #000,0 0 6px rgba(0,0,0,.6)}',
'.bcn-hs{position:absolute;z-index:7;cursor:pointer;border-radius:14px;-webkit-tap-highlight-color:transparent}',
'.bcn-hs:active{background:rgba(255,255,255,.22)}',
'#bcn-x{left:85.2%;top:6.6%;width:9%;height:15%;border-radius:50%}',
'#bcn-al{left:6.4%;top:39.5%;width:7.8%;height:14.5%}',
'#bcn-arr{left:85.8%;top:39.5%;width:7.8%;height:14.5%}',
'#bcn-solo{left:38.6%;top:77.6%;width:23%;height:16.8%}',
'#bcn-doi{left:66.8%;top:78.6%;width:21.8%;height:15%}'
  ].join('\n');
  document.head.appendChild(st);
}
function dung(){
  if(root_)return;css();
  root_=document.createElement('div');root_.className='bcn';root_.id='bcn-root';
  root_.innerHTML='<div class=\"bcn-st\">'+
    '<div class=\"bcn-bk\" id=\"bcn-bk\"></div>'+
    '<div class=\"bcn-cp l\" id=\"bcn-cl\"></div><div class=\"bcn-cp r\" id=\"bcn-cr\"></div>'+
    '<div class=\"bcn-sil\" id=\"bcn-sil\"><div class=\"bcn-r1\" id=\"bcn-r1\"></div><div class=\"bcn-r2\" id=\"bcn-r2\"></div></div>'+
    '<div class=\"bcn-fm\" id=\"bcn-fm\"></div>'+
    '<div class=\"bcn-tx bcn-sub\" id=\"bcn-ten\"></div><div class=\"bcn-tx bcn-ven\" id=\"bcn-ven\">× 0</div>'+
    '<div class=\"bcn-hs\" id=\"bcn-x\"></div><div class=\"bcn-hs\" id=\"bcn-al\"></div><div class=\"bcn-hs\" id=\"bcn-arr\"></div>'+
    '<div class=\"bcn-hs\" id=\"bcn-solo\"></div><div class=\"bcn-hs\" id=\"bcn-doi\"></div></div>';
  (document.getElementById('ttg-root')||document.body).appendChild(root_);
  E.bk=root_.querySelector('#bcn-bk');E.r1=root_.querySelector('#bcn-r1');E.r2=root_.querySelector('#bcn-r2');E.sil=root_.querySelector('#bcn-sil');
  E.ten=root_.querySelector('#bcn-ten');E.ven=root_.querySelector('#bcn-ven');E.cl=root_.querySelector('#bcn-cl');E.cr=root_.querySelector('#bcn-cr');
  root_.querySelector('#bcn-fm').style.backgroundImage='url(\"'+CFG.anh.khung+'\")';
  function hs(id,fn){root_.querySelector(id).addEventListener('click',function(e){e.stopPropagation();fn();});}
  hs('#bcn-al',function(){chuyen(-1);});
  hs('#bcn-arr',function(){chuyen(1);});
  hs('#bcn-x',dong);
  hs('#bcn-solo',function(){batDau(cur&&cur.id);});   /* bước 2: chơi 1 người, offline */
  hs('#bcn-doi',function(){if(root.TTGBCDOI)TTGBCDOI.open((cur&&cur.id)||'tuyet-nguyen');else toast('Lập đội Bí Cảnh: chưa nạp',2200);});    /* bước 5 */
  document.addEventListener('keydown',function(e){if(!isO)return;if(e.key==='Escape')dong();else if(e.key==='ArrowLeft')chuyen(-1);else if(e.key==='ArrowRight')chuyen(1);});
}
function ve_cap(){
  if(!root_||!E.ven)return;
  var f=veMienPhi();E.ven.textContent='× '+(f+S.ve);E.ven.title='Miễn phí hôm nay: '+f+' · Vé rơi: '+S.ve;
}
function veBong(){
  if(!cur||!E.sil)return;
  var h=cur.hien,qv=quaiVung(cur.slug),dangCho=0,
      all=h.quai.map(function(q,j){return {m:qv.thuong[j]||null};}).concat([{m:qv.boss}]);
  all.forEach(function(o,idx){
    var el=E.sil.querySelector('[data-b=\"'+idx+'\"]');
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
  dung();
  if(biId){for(var z=0;z<CFG.bi.length;z++)if(CFG.bi[z].id===biId)idx=z;}
  cur=CFG.bi[idx];if(!cur)return;
  E.ten.textContent=cur.ten;
  E.bk.style.backgroundImage='url(\"'+cur.anh+'\")';
  /* bóng KHÔNG đặt theo tọa độ bản đồ nữa: boss to ở giữa hàng trên, 5 quái xếp 1 hàng đều nhau hàng dưới (mỗi con một ô riêng => không thể chồng lên nhau) */
  var h=cur.hien,n=0,q='';
  h.quai.forEach(function(){q+='<div class=\"bcn-sh\" data-b=\"'+(n++)+'\"><canvas width=\"1\" height=\"1\"></canvas></div>';});
  E.r2.innerHTML=q;
  E.r1.innerHTML='<div class=\"bcn-sh bs\" data-b=\"'+(n++)+'\"><em>BOSS</em><canvas width=\"1\" height=\"1\"></canvas></div>';
  E.cl.textContent='Vùng '+(idx+1)+'/'+CFG.bi.length;
  E.cr.textContent='Đội '+CFG.doiToiThieu+'–'+CFG.doiToiDa+' người · '+Math.round(CFG.thoiGianMs/60000)+' phút';
  isO=true;ve_cap();veBong();   /* isO phải bật TRƯỚC veBong để vòng thử lại (chờ ảnh thú nạp xong) chạy */
  root_.classList.add('on');
}
function chuyen(d){if(!isO)return;var n=CFG.bi.length;idx=(idx+d+n)%n;mo();}
function dong(){isO=false;clearTimeout(retryT);if(root_)root_.classList.remove('on');}

/* ===== BƯỚC 2: CHƠI 1 NGƯỜI (OFFLINE) =====
   run = phiên đang chơi {bi,seed,z,map,cur:{id,boss}|null}. Một lúc chỉ 1 phiên. Bản đồ + quái + rương dựng từ seed (dungBanDo) nên bước 5-6 mọi máy trong đội dựng giống nhau. */
var run=null;
function gioMay(){var o=0;try{if(root.TTGNET&&TTGNET.offset){o=+TTGNET.offset()||0;}}catch(e){}return Date.now()+o;}   /* giờ máy chủ nếu có TTGNET, không thì giờ máy */
function zCuaVung(slug){var Z=root.THU_MOI&&root.THU_MOI.zones,i;if(Z)for(i=0;i<Z.length;i++)if(Z[i].slug===slug)return Z[i].z;return null;}
function lyDoChu(l){return l==='het-gio'?'Hết giờ':l==='cong'?'Đã vào cổng':l==='chet-het'?'Cả đội gục':l==='roi'?'Đã rời':String(l||'');}
function batDau(biId,po){   /* po (tùy chọn, bước 5 - vào theo đội): {seed, t0 (giờ máy chủ bắt đầu chung), now (hàm giờ máy chủ), room (id phòng)} */
  po=po||{};
  var b=bi(biId||(cur&&cur.id)||'tuyet-nguyen'),seed,walk=null,map,ok;
  if(!b){toast('Chưa có bí cảnh này');return false;}
  if(run){toast('Đang trong Bí Cảnh');return false;}
  if(!root.TTGMAP||!TTGMAP.open||!TTGMAP.walkFn){toast('Chưa nạp bản đồ Thám hiểm');return false;}
  if(root.TTGTX&&TTGTX.active&&TTGTX.active()){toast('Dừng Thám hiểm trước khi vào Bí Cảnh');return false;}
  if(root.TTGTHAP&&TTGTHAP.dangLeo&&TTGTHAP.dangLeo()){toast('Đang leo Tháp');return false;}
  if(veTong()<=0){toast('Hết vé Bí Cảnh',2200);return false;}
  if(!(root.TTGTHU&&TTGTHU.getRaTran&&TTGTHU.getRaTran())){toast('Cho thú ra trận ở sảnh trước',2400);return false;}
  seed=po.seed||(gioMay().toString(36)+'-'+Math.floor(Math.random()*1e9).toString(36));
  try{walk=TTGMAP.walkFn(b.slug);}catch(e){walk=null;}
  map=dungBanDo(seed,b.id,walk?{walk:walk}:null);
  if(!map||!map.quai.length){toast('Không dựng được bản đồ Bí Cảnh');return false;}
  var net=null;   /* BƯỚC 6: vào theo đội => bộ đồng bộ mạng (127-bi-canh-mang.js); thiếu / chưa đăng nhập => chơi không đồng bộ */
  if(po.room&&root.TTGBCNET){try{net=TTGBCNET.bat(po.room,{seed:seed,mem:po.mem||[]});}catch(e){net=null;try{console.warn('[Bí Cảnh] không bật được đồng bộ mạng',e);}catch(_){}}}
  run={bi:b.id,slug:b.slug,seed:seed,z:zCuaVung(b.slug),map:map,cur:null,room:po.room||null,net:net};
  var bo={map:map,dur:CFG.thoiGianMs,now:po.now||gioMay,t0:po.t0,anh:{ruong:CFG.anh.ruong,hon:CFG.anh.hon,mo1:CFG.anh.mo1,mo2:CFG.anh.mo2},onEnd:ketThuc,
      onNhat:function(c){toast('Nhặt rương bậc '+c.bac,1400);},
      onChet:function(o){toast(o.song>0?'Bạn đã gục! Thành hồn ma, đi theo xem đồng đội':'Bạn đã gục!',2400);}};
  if(net){
    bo.kenh=net.kenh;bo.me=net.me;bo.thanhVien=net.thanhVien;bo.chiem=net.chiem;bo.nhat=net.nhat;bo.onMob=net.onMob;bo.cong=net.cong;
    var chet0=bo.onChet;bo.onChet=function(o){chet0(o);net.onChet(o);};
    bo.onEnd=function(kq){net.ketThuc(kq,ketThuc);};}
  if(net)net.rot=function(){if(!run||!run.net||run.net!==net)return;ketThuc({lyDo:'roi',rot:true,ruong:0,tong:map.ruong.length,bac:[],quaiHa:0,quaiTong:map.quai.length,boss:false,conLai:0});};   /* BƯỚC 7: rớt mạng quá 30 giây = như rời: mất vé, không thưởng */   /* chờ mạng chốt số rương cả đội rồi mới chia thưởng */
  ok=false;
  try{ok=!!TTGMAP.open({vung:b.slug,onTouch:onTouch,onStop:onStop,bicanh:bo});}catch(e){ok=false;try{console.error('[Bí Cảnh] mở bản đồ lỗi',e);}catch(_){}}
  if(!ok){if(net){try{net.dung();}catch(_){}}run=null;toast('Không mở được bản đồ Bí Cảnh');return false;}
  if(net){try{net.gan();}catch(e){try{console.warn('[Bí Cảnh] gan mạng lỗi',e);}catch(_){}}}
  truVe();dong();   /* trừ vé lúc vào (thắng thua đều mất vé) */
  toast('Vào Bí Cảnh '+b.ten+' · còn '+veTong()+' vé',2200);
  return true;}
/* chạm quái / boss trên bản đồ -> dựng địch (ép vùng bí cảnh, cờ bicanh) rồi vào trận 1 vs 1 */
function onTouch(ev){
  var boss,evx,pre=null,ok=false,H=root.TTGTHAMHIEM;
  if(!run||!ev)return;
  boss=(ev.loai==='bicanh-boss');
  try{TTGMAP.pause();}catch(e){}
  evx=boss?{loai:'boss',bossId:ev.bossId,khu:4}:{loai:'diem',chon:{source:'main',id:ev.mob,boss:false},hiem:ev.hiem,khu:ev.khu};
  try{pre=TTGMAP.tungDich(evx,{bicanh:{id:ev.id,z:run.z}});}catch(e){pre=null;}
  if(pre&&pre.enemy&&pre.enemy.bicanh&&H&&H.battle){
    run.cur={id:ev.id,boss:boss,ten:pre.enemy.ten};
    try{ok=(H.battle(pre)===true);}catch(e){ok=false;}}
  if(!ok){run.cur=null;try{TTGMAP.resume({bicanh:{id:ev.id,kq:'huy',boss:boss}});}catch(e){}}}   /* không vào được trận (thiếu thú ra trận, lỗi dựng địch): quái về tự do, không phạt */
/* index.html xong(kq) gọi khi trận Bí Cảnh kết thúc. thoat() = trả cảnh về sảnh. Thắng => quái chết; thua / hòa => quái về tự do (bước 3: người thua thành mộ + hồn ma). */
function ketTran(thang,hoa,enemy,eb,thoat){
  var c=run&&run.cur;
  try{if(typeof thoat==='function')thoat();}catch(e){}
  if(!run||!c){return;}
  run.cur=null;
  if(thang)toast('Hạ '+(c.ten||'quái')+'!',1600);   /* thua: bản đồ tự báo "Bạn đã gục" (onChet) */
  try{TTGMAP.resume({bicanh:{id:c.id,kq:thang?'thang':'thua',boss:c.boss}});}catch(e){try{console.error('[Bí Cảnh] resume lỗi',e);}catch(_){}}}
/* nút Quay lại trên bản đồ: rời giữa chừng = mất vé, không thưởng (giống rớt mạng, bước 7) */
function onStop(){
  var r0=run;if(!r0)return;
  function di(){if(run!==r0)return;ketThuc({lyDo:'roi',ruong:0,tong:r0.map.ruong.length,bac:[],quaiHa:0,quaiTong:r0.map.quai.length,boss:false,conLai:0});}
  if(root.TTGTBAO&&TTGTBAO.confirm)TTGTBAO.confirm('Rời Bí Cảnh?<br><small>Mất vé và không nhận thưởng</small>',[{t:'Rời',cls:'d',cb:di},{t:'Ở lại',cb:function(){}}]);
  else di();}
/* ===== GACHA + CHỐT THƯỞNG (BƯỚC 4) =====
   Rương bậc k ra 1 món NGUYÊN LIỆU CỦA VÙNG (th-z<vùng>-loi|chau|an, 75-tien-hoa-thu.js). TẠM: người dùng sẽ chỉnh CFG.gacha.
   kind[bậc] = % ra Lõi / Châu / Thần Ấn (bậc cao nghiêng về món hiếm); sl[bậc] = [ít nhất, nhiều nhất] số lượng món đó. */
CFG.gacha={
  kind:{1:{loi:70,chau:30,an:0},2:{loi:50,chau:45,an:5},3:{loi:30,chau:55,an:15},4:{loi:15,chau:50,an:35},5:{loi:0,chau:40,an:60}},
  sl:{1:[1,2],2:[1,2],3:[1,3],4:[2,3],5:[2,4]},
  /* MỖI RƯƠNG ra: nguyên liệu Tiến Hóa (trên) + Tinh Thạch + EXP (thú ra trận) + Đá Cường Hóa của vùng (theo % daCH.p) + Item chế trang bị (luôn có) + Đá Ngũ Sắc / Vé Bảo Hộ (theo %). TẠM, chỉnh sau. */
  tt:{nhan:{1:1,2:1.5,3:2.5,4:4,5:6},base:100},   /* Tinh Thạch = TTGTIEN.tinhThach(boss vùng) x nhan[bậc] (base nếu thiếu 66) */
  exp:{nhan:{1:1,2:1.5,3:2.5,4:4,5:6}},            /* EXP = TTGCS.expThuong(boss vùng, cấp thú ra trận) x nhan[bậc] */
  daCH:{p:{1:35,2:50,3:65,4:80,5:95},sl:{1:[1,1],2:[1,2],3:[1,2],4:[2,3],5:[2,4]}},   /* p = % rương ra đá cường hóa (TẠM) */
  nguSac:{p:{1:10,2:20,3:35,4:55,5:80},sl:[1,2]},
  veBH:{p:{1:5,2:12,3:22,4:35,5:50},sl:[1,1]},
  che:{sl:{1:[1,1],2:[1,2],3:[1,2],4:[1,2],5:[1,3]},tinhHoa:{1:0,2:0,3:10,4:30,5:100}}   /* tinhHoa = % món chế là Tinh Hoa boss (còn lại nguyên liệu thường của vùng) */
};
var KIND_TEN={loi:'Lõi',chau:'Châu',an:'Thần Ấn'};
function gachaMot(bac,z,r){
  var g=CFG.gacha,kd=g.kind[bac]||g.kind[1],sl=g.sl[bac]||g.sl[1],x=r()*100,s=0,k,pick='loi';
  for(k in kd){s+=kd[k];if(x<s){pick=k;break;}}
  return {bac:bac,kind:pick,id:'th-z'+z+'-'+pick,n:rInt(r,sl[0],sl[1])};}
/* id đá cường hóa + nguyên liệu chế trang bị của vùng (vung = vị trí vùng) lấy từ 73-luat-trang-bi.js (TTGLT.rates); thiếu 73 => bỏ qua */
function idTrangBi(vung,r){
  var out={da:null,mat:[],boss:null},L=root.TTGLT;
  if(!L||!L.rates)return out;
  function ids(boss,slot){try{return L.rates({source:'main',vung:vung,boss:boss,bac:'C',lv:L.zbStart?L.zbStart(vung):1,record:{thuTuTrongVung:slot+1}},1).map(function(d){return d.id;});}catch(e){return [];}}
  var b=ids(true,0),k,m;
  b.forEach(function(id){if(/^da_ch/.test(id))out.da=id;else out.boss=id;});
  for(k=0;k<5;k++){m=ids(false,k).filter(function(id){return !/^da_ch/.test(id);});if(m[0])out.mat.push(m[0]);}
  return out;}
function nhomTrangBi(bac,vung,r){
  var g=CFG.gacha,it=[],tb=idTrangBi(vung,r),n,ch;
  if(tb.da&&r()*100<(g.daCH.p[bac]||0)){n=rInt(r,g.daCH.sl[bac][0],g.daCH.sl[bac][1]);it.push({k:'da',id:tb.da,n:n});}
  if(r()*100<(g.nguSac.p[bac]||0))it.push({k:'ns',id:'da_ngu_sac',n:rInt(r,g.nguSac.sl[0],g.nguSac.sl[1])});
  if(r()*100<(g.veBH.p[bac]||0))it.push({k:'ve',id:'ve_bao_ho',n:rInt(r,g.veBH.sl[0],g.veBH.sl[1])});
  n=rInt(r,g.che.sl[bac][0],g.che.sl[bac][1]);
  ch=(tb.boss&&r()*100<(g.che.tinhHoa[bac]||0))?tb.boss:(tb.mat.length?tb.mat[Math.floor(r()*tb.mat.length)]:tb.boss);
  if(ch)it.push({k:'che',id:ch,n:n});
  return it;}
/* MỘT CỬA DUY NHẤT tính + cấp thưởng. Sau này chuyển sang máy chủ chỉ cần thay hàm này.
   kq = kết quả ketThuc ({lyDo, ruong, bac:[bậc từng rương nhặt], ...}); opts: {z:vùng của item Tiến Hóa, vung:vị trí vùng (đá/chế trang bị, EXP, Tinh Thạch), lv:cấp thú ra trận, rng, khongCap:true (chỉ tung, không cộng; dùng test)}.
   Mỗi người nhận ĐỦ N rương (N = số rương cả đội nhặt). Rời giữa chừng / rớt mạng (lyDo 'roi') = KHÔNG thưởng.
   Trả {list:[{bac,items:[{k,id,n}]}], tong:{khóa:n}}; khóa tổng: 'tt' (Tinh Thạch), 'exp' (EXP thú), còn lại = id vật phẩm Balo. */
function chotThuong(kq,opts){
  kq=kq||{};opts=opts||{};
  var out={list:[],tong:{}};
  if(kq.lyDo==='roi')return out;
  var r=opts.rng||Math.random,z=opts.z!=null?opts.z:0,vung=opts.vung!=null?opts.vung:z,lv=Math.max(1,opts.lv|0||1),g=CFG.gacha,
      L=(kq.bac||[]).slice(0,kq.ruong!=null?Math.max(kq.ruong,0):99999),ttB=g.tt.base,xpB=0;
  try{if(root.TTGTIEN&&TTGTIEN.tinhThach)ttB=TTGTIEN.tinhThach({loai:'boss',vung:vung,bac:'C'})||ttB;}catch(e){}
  try{if(root.TTGCS&&TTGCS.expThuong)xpB=TTGCS.expThuong({capQuai:lv,capThu:lv,loai:'boss',vung:vung,bac:'C'})||0;}catch(e){}
  function cong(k,n){out.tong[k]=(out.tong[k]||0)+n;}
  L.forEach(function(b){
    b=Math.max(1,Math.min(5,+b||1));
    var th=gachaMot(b,z,r),it=[{k:'th',id:th.id,kind:th.kind,n:th.n}],t=Math.round(ttB*(g.tt.nhan[b]||1)),x=Math.round(xpB*(g.exp.nhan[b]||1));
    if(t>0)it.push({k:'tt',id:'tt',n:t});
    if(x>0)it.push({k:'exp',id:'exp',n:x});
    nhomTrangBi(b,vung,r).forEach(function(o){it.push(o);});
    it.forEach(function(o){cong(o.id,o.n);});
    out.list.push({bac:b,items:it});});
  if(!opts.khongCap){
    for(var id in out.tong){
      try{
        if(id==='tt'){if(root.TTGTIEN)TTGTIEN.add('tt',out.tong[id]);}
        else if(id==='exp'){if(root.TTGTHU&&TTGTHU.addExp)TTGTHU.addExp(out.tong[id]);}
        else if(root.TTGBALO&&TTGBALO.add)TTGBALO.add(id,out.tong[id]);
      }catch(e){}}}
  return out;}
function catIt(id){try{return TTGBALO.CAT[id]||null;}catch(e){return null;}}
function icItem(id){
  if(id==='tt')return '<img src="'+D+'icon-tien/tt.webp?v=1" alt="">';
  if(id==='exp')return '✨';
  var c=catIt(id);if(c&&c.img)return '<img src="'+esc(c.img)+'" alt="">';return esc((c&&c.ic)||'💎');}
function tenItem(id){
  if(id==='tt')return 'Tinh Thạch';
  if(id==='exp')return 'EXP thú ra trận';
  var c=catIt(id);if(c&&c.ten)return c.ten;
  var m=/^th-z\d+-(loi|chau|an)$/.exec(id);return m?KIND_TEN[m[1]]:id;}
function fmtN(n){try{return TTGTIEN.fmt(n);}catch(e){return String(n);}}

/* ===== MÀN MỞ RƯƠNG ===== */
function cssMo(){
  if(document.getElementById('bcm-css'))return;
  var st=document.createElement('style');st.id='bcm-css';
  st.textContent=[
'.bcm{position:fixed;left:0;top:0;right:0;bottom:0;z-index:70;display:flex;flex-direction:column;align-items:center;background:radial-gradient(ellipse at 50% 30%,#1b2a66 0%,#0a1236 60%,#050a1e 100%);color:#fff;font-family:"Noto Serif",Georgia,serif;user-select:none;-webkit-user-select:none;overflow:hidden}',
'.bcm h2{margin:max(10px,env(safe-area-inset-top)) 0 2px;font-size:3.6vh;color:#ffd45c;text-shadow:0 2px 0 #000,0 0 10px rgba(255,200,60,.6)}',
'.bcm .sb{font-size:2.3vh;color:#cdeeff;margin-bottom:1vh;text-align:center;padding:0 3vw}',
'.bcm .gr{flex:1 1 auto;min-height:0;width:100%;display:flex;flex-wrap:wrap;align-content:center;justify-content:center;gap:1.4vh 2vw;padding:0 3vw;overflow:auto}',
'.bcm .cl{position:relative;width:19vh;display:flex;flex-direction:column;align-items:center;cursor:pointer}',
'.bcm .cl .ch{position:relative;width:12vh;height:12vh;display:flex;align-items:center;justify-content:center;font-size:7vh;transition:filter .3s}',
'.bcm .cl .ch img{max-width:100%;max-height:100%;display:block;filter:drop-shadow(0 0 8px rgba(255,210,90,.55))}',
'.bcm .cl .bb{font-size:1.9vh;color:#ffd45c;margin-top:.2vh}',
'.bcm .cl.sh .ch{animation:bcm-sh .12s linear infinite}',
'.bcm .cl.op .ch{animation:bcm-pop .5s ease-out forwards}',
'.bcm .cl.done .ch{opacity:.45;filter:grayscale(.5)}',
'@keyframes bcm-sh{0%{transform:translate(-4px,0) rotate(-6deg)}25%{transform:translate(4px,-3px) rotate(6deg)}50%{transform:translate(-3px,2px) rotate(-5deg)}75%{transform:translate(4px,0) rotate(5deg)}100%{transform:translate(-4px,0) rotate(-6deg)}}',
'@keyframes bcm-pop{0%{transform:scale(1)}30%{transform:scale(1.35);filter:brightness(2.2)}100%{transform:scale(1)}}',
'.bcm .sl{min-height:8vh;margin-top:.4vh;display:flex;flex-wrap:wrap;justify-content:center;align-content:flex-start;gap:.3vh .5vh;font-size:1.7vh;text-align:center;line-height:1.1}',
'.bcm .sl .ic{position:relative;width:4.4vh;height:4.4vh;display:flex;align-items:center;justify-content:center;font-size:3vh}',
'.bcm .sl .ic i{position:absolute;right:-.2vh;bottom:-.5vh;font-style:normal;font-size:1.5vh;font-weight:bold;color:#fff;text-shadow:0 0 3px #000,0 0 3px #000}',
'.bcm .sl .ic img{max-width:100%;max-height:100%}',
'.bcm .sl b{color:#ffd45c}',
'.bcm .fl{position:absolute;left:50%;top:50%;width:5vh;height:5vh;margin:-2.5vh 0 0 -2.5vh;z-index:5;pointer-events:none;display:flex;align-items:center;justify-content:center;font-size:3.6vh;animation:bcm-fly .85s cubic-bezier(.2,.7,.3,1) forwards}',
'.bcm .fl img{max-width:100%;max-height:100%;filter:drop-shadow(0 0 8px #fff)}',
'@keyframes bcm-fly{0%{transform:translate(0,0) scale(.2);opacity:0}15%{opacity:1}45%{transform:translate(calc(var(--dx)*.6),-9vh) scale(1.5)}100%{transform:translate(var(--dx),9.5vh) scale(1);opacity:1}}',
'.bcm .sp{position:absolute;left:50%;top:50%;width:1vh;height:1vh;margin:-.5vh;border-radius:50%;background:radial-gradient(#fff,#ffd45c 60%,rgba(255,200,60,0));z-index:4;pointer-events:none;animation:bcm-sp .7s ease-out forwards}',
'@keyframes bcm-sp{0%{transform:translate(0,0) scale(1);opacity:1}100%{transform:translate(var(--sx),var(--sy)) scale(.2);opacity:0}}',
'.bcm .tg{width:min(92vw,95vh);max-height:24vh;overflow:auto;margin:.6vh 0;padding:1vh 2vw;border:1px solid rgba(255,212,92,.5);border-radius:12px;background:rgba(8,16,40,.75);display:none;flex-wrap:wrap;justify-content:center;gap:1vh 2.4vw}',
'.bcm .tg.on{display:flex}',
'.bcm .tg .it{display:flex;align-items:center;gap:.6vw;font-size:2vh;min-width:22vh}',
'.bcm .tg .it .ic{width:4.6vh;height:4.6vh;display:flex;align-items:center;justify-content:center;font-size:3.2vh}',
'.bcm .tg .it .ic img{max-width:100%;max-height:100%}',
'.bcm .bt{display:flex;gap:3vw;margin:.6vh 0 max(1.4vh,env(safe-area-inset-bottom))}',
'.bcm .bt button{font:bold 2.6vh "Noto Serif",Georgia,serif;color:#fff;padding:1.1vh 5vw;border-radius:2.4vh;border:2px solid #ffd45c;background:linear-gradient(#ff9a1f,#d8590a);text-shadow:0 1px 2px #000;cursor:pointer}',
'.bcm .bt button.b2{background:linear-gradient(#2f7bff,#1546b8)}',
'.bcm .bt button[disabled]{opacity:.45}'
  ].join('\n');
  document.head.appendChild(st);
}
var mo_=null;
function manMoRuong(rs,kq,ten,xong){
  cssMo();
  var el=document.createElement('div'),n=rs.list.length,gridH='',i,daMo=0,dang=false,hetCb=false;
  el.className='bcm';
  for(i=0;i<n;i++){var o=rs.list[i],im=CFG.anh.ruong[o.bac];
    gridH+='<div class="cl" data-i="'+i+'"><div class="ch">'+(im?'<img src="'+esc(im)+'" alt="">':'📦')+'</div><div class="bb">Bậc '+o.bac+'</div><div class="sl"></div></div>';}
  el.innerHTML='<h2>'+esc(ten)+' · '+esc(lyDoChu(kq.lyDo))+'</h2>'+
    '<div class="sb">'+(n?'Cả đội nhặt '+n+' rương — mỗi người nhận đủ '+n+' rương. Chạm rương để mở!':'Chưa nhặt được rương nào.')+' · Quái '+(kq.quaiHa||0)+'/'+(kq.quaiTong||0)+(kq.boss?' · Đã hạ Boss':'')+'</div>'+
    '<div class="gr">'+gridH+'</div><div class="tg" id="bcm-tg"></div>'+
    '<div class="bt"><button class="b2" id="bcm-all"'+(n?'':' disabled')+'>Mở hết</button><button id="bcm-ok" style="display:none">Xong</button></div>';
  (document.getElementById('ttg-root')||document.body).appendChild(el);
  mo_=el;
  function tongKet(){   /* mở hết rồi mới hiện bảng tổng + nút Xong */
    if(hetCb)return;hetCb=true;
    var tg=el.querySelector('#bcm-tg'),h='<div style="width:100%;text-align:center;color:#ffd45c;font-size:2.1vh">Tổng nhận được</div>',id;
    for(id in rs.tong)h+='<div class="it"><div class="ic">'+icItem(id)+'</div><span>'+esc(tenItem(id))+' <b>x'+fmtN(rs.tong[id])+'</b></span></div>';
    tg.innerHTML=h;tg.className='tg on';
    el.querySelector('#bcm-all').style.display='none';
    el.querySelector('#bcm-ok').style.display='';}
  function moMot(idx,cb){
    var cl=el.querySelector('.cl[data-i="'+idx+'"]');
    if(!cl||cl.getAttribute('data-m')){if(cb)cb();return;}
    cl.setAttribute('data-m','1');cl.className='cl sh';
    var o=rs.list[idx],sp=setInterval(function(){chaTia(cl,2);},140);   /* vừa rung vừa bắn tia */
    setTimeout(function(){
      clearInterval(sp);cl.className='cl op';chaTia(cl,10);
      var k,m=o.items.length,fl=[];
      for(k=0;k<m;k++){(function(k){setTimeout(function(){
        var f=document.createElement('div');f.className='fl';f.style.setProperty('--dx',((k-(m-1)/2)*2.6+(Math.random()-.5))+'vh');f.innerHTML=icItem(o.items[k].id);cl.appendChild(f);fl.push(f);},k*90);})(k);}
      setTimeout(function(){
        fl.forEach(function(f){try{f.parentNode.removeChild(f);}catch(e){}});
        cl.className='cl done';
        var h='';o.items.forEach(function(x){h+='<div class="ic" title="'+esc(tenItem(x.id))+'">'+icItem(x.id)+'<i>x'+fmtN(x.n)+'</i></div>';});
        cl.querySelector('.sl').innerHTML=h;
        daMo++;if(daMo>=n)tongKet();
        if(cb)cb();},800+m*90);},900);}
  function chaTia(cl,k){
    var j,d,a,r_;for(j=0;j<k;j++){d=document.createElement('div');d.className='sp';a=Math.random()*6.283;r_=5+Math.random()*7;
      d.style.setProperty('--sx',(Math.cos(a)*r_)+'vh');d.style.setProperty('--sy',(Math.sin(a)*r_-2)+'vh');cl.appendChild(d);
      (function(x){setTimeout(function(){try{x.parentNode.removeChild(x);}catch(e){}},750);})(d);}}
  el.querySelectorAll('.cl').forEach(function(cl){cl.addEventListener('click',function(){moMot(+cl.getAttribute('data-i'));});});
  el.querySelector('#bcm-all').addEventListener('click',function(){
    if(dang)return;dang=true;var k=0;
    (function lan(){if(k>=n)return;var idx=k++;moMot(idx);setTimeout(lan,420);})();});
  el.querySelector('#bcm-ok').addEventListener('click',function(){
    try{el.parentNode.removeChild(el);}catch(e){}mo_=null;if(xong)xong();});
  if(!n)tongKet();
}

/* KẾT THÚC (hết giờ / qua cổng / chết hết / rời): chốt thưởng (chotThuong) -> màn mở rương. 'roi' = mất vé, không thưởng. */
function ketThuc(kq){
  kq=kq||{};
  if(!run)return;
  var r0=run;run=null;
  if(r0.net){try{r0.net.dung();}catch(e){}}
  try{TTGMAP.close();}catch(e){}
  if(r0.room&&root.TTGBCDOI){try{TTGBCDOI.roi(r0.room);}catch(e){}}   /* rời / giải tán phòng đội (bước 5) */
  var rs=null;
  try{var zz=r0.z;if(zz==null){for(var q=0;q<CFG.bi.length;q++)if(CFG.bi[q].id===r0.bi)zz=q;}
  var vg=0;for(var q2=0;q2<CFG.bi.length;q2++)if(CFG.bi[q2].id===r0.bi)vg=q2;
  var lvT=1;try{lvT=TTGTHU.getRaTran().lv||1;}catch(e){}
  rs=chotThuong(kq,{z:zz,vung:vg,lv:lvT});}catch(e){rs=null;try{console.error('[Bí Cảnh] chotThuong lỗi',e);}catch(_){}}
  root.TTGBICANH._cuoi={kq:kq,bi:r0.bi,seed:r0.seed,thuong:rs};
  if(kq.lyDo==='roi'||!rs){toast('Bí Cảnh · '+lyDoChu(kq.lyDo)+' · mất vé, không nhận thưởng',3000);return;}
  var b=bi(r0.bi);
  try{manMoRuong(rs,kq,b?b.ten:'Bí Cảnh');}catch(e){try{console.error('[Bí Cảnh] màn mở rương lỗi',e);}catch(_){}toast('Bí Cảnh · rương '+(kq.ruong||0)+' · thưởng đã cộng vào Balo',3600);}}

root.TTGBICANH={open:mo,close:dong,isOpen:function(){return isO;},ve:veTong,veMienPhi:veMienPhi,addVe:addVe,truVe:truVe,dungBanDo:dungBanDo,CFG:CFG,
  batDau:batDau,ketTran:ketTran,ketThuc:ketThuc,chotThuong:chotThuong,manMoRuong:manMoRuong,dangChay:function(){return !!run;},
  _t:{rngSeed:rngSeed,hashSeed:hashSeed}};

/* nút test ẩn (menu ẩn "Danh Vọng", như Tháp) */
if(root.TTGNV&&TTGNV.add){TTGNV.add({id:'bicanh-ve-test',dev:true,ten:'Bí Cảnh: +'+CFG.veTest+' vé',onTap:function(){addVe(CFG.veTest);toast('TEST: +'+CFG.veTest+' Vé Bí Cảnh (có '+veTong()+')',1800);}});}
})(typeof window!=='undefined'?window:globalThis);
