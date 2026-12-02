/* 117-bien-the.js (TTGBT) - THÚ SHINY + PRISMATIC (bản 29/11/2026, theo PROMPT_SHINY_PRISMATIC_v3, Bước 2).
   BỐN TRẠNG THÁI, lưu ở trường `bt` của thú: '' (thường) | 'shiny' | 'prismatic' | 'both'. Thú cũ không có trường = thường. `bt` GIỮ NGUYÊN khi tiến hóa.
     shiny     : ĐỔI MÀU theo hạt giống `bm` riêng của con thú + tăng chỉ số. KHÔNG lấp lánh.
     prismatic : GIỮ màu gốc + LẤP LÁNH (chép hiệu ứng bậc 10 của main, chỉ đổi màu hạt sang trắng sáng). KHÔNG tăng chỉ số.
     both      : đổi màu theo `bm` + lấp lánh; chỉ nhận mức tăng chỉ số của Shiny.
   Nhãn cạnh tên: ✦ shiny, ✧ prismatic, ✦✧ both.
   CÁC VIỆC MODULE NÀY LÀM:
     1) ĐỔI MÀU LÚC CHẠY: port tools/shiny_lib.py sang JS (RNG mulberry32, thứ tự bốc số, mặt nạ mềm, bỏ phiếu 3x3, hue shift theo độ lệch). Cấu hình nhóm màu đọc lười từ shiny-cfg/<slug-vùng>.json;
        thiếu file cấu hình của vùng = vẽ ảnh thường (KHÔNG báo lỗi). Kết quả cache theo (vùng, loài, bậc, bm), giới hạn CFG.cache ảnh, bỏ ảnh dùng lâu nhất.
     2) TUNG BIẾN THỂ khi nở trứng boss Thần (tungTrung, CFG.trung) và khi tạo thú hoang (bọc TTGTHAMHIEM.createEncounter): tỉ lệ gốc + Pity riêng từng loài. Bắt bằng Châu Đặc Biệt 5/6: tung theo bảng CFG.chau (khiBat).
     3) PITY: đếm theo từng loài, chỉ tăng khi BẮT THÀNH CÔNG (châu thường). Ra loại nào thì bộ đếm loại đó về 0. Lưu localStorage ttg_moi_bt_pity_v1. Hiện bộ đếm góc dưới trái khi chuẩn bị ném bắt (hudHien/hudAn, 62-bat-thu.js gọi).
     4) CHỈ SỐ: bọc TTGCS.tinh, cộng ở bước tính CUỐI (không ghi đè chỉ số đã lưu): Shiny/Both +5% mỗi chỉ số, tốc độ +10%, tối thiểu +1 (làm tròn xuống rồi áp mức tối thiểu). Tất cả ở CFG.chiSo.
     5) LẤP LÁNH: lapLanh(ctx,cx,by,size,id,bac) gọi từ THU_MOI.draw (51-thu-moi.js); lapKhung (khung thân đã biết); phu(el,thu) = lớp phủ cho <img>/<canvas> giao diện.
     6) NẠP TRƯỚC ảnh thú ra trận + địch (chuanBi) để vào trận là hiện ngay.
   API: TTGBT.CFG / tungBt(idLoai) / khiBat(thuHoang,capChau) / apChiSo(o,bt) / nhan(t,sep) / la(t,'shiny'|'prismatic') / doiMau(info,bac,anh,bm) (canvas hoặc null) / url(t,urlGoc) / lapLanh / bm(t) / onSan / pity(idLoai) / hudHien(e) / hudAn() / datEp(bt).
   TEST: thêm ?bt=shiny|prismatic|both vào link (ép MỌI thú hoang gặp ra biến thể đó), hoặc bấm nút ẩn "Thú: ra Shiny / Prismatic / Both" (bấm lần nữa để tắt). Hai cách chỉ ép lúc tung thú hoang, không đụng thú đã có. */
(function(root){
'use strict';
var D=root.document;

/* ===== CẤU HÌNH (chỗ chỉnh số) ===== */
var CFG={
  tiLe:{shiny:0.002,prismatic:0.0045},          /* tỉ lệ gốc khi sinh thú hoang: Shiny 1/500, Prismatic 0,45%. Hai lần tung ĐỘC LẬP */
  trung:{shiny:0.05,prismatic:0.08},            /* NỞ TRỨNG BOSS THẦN (104-trung-than.js): Shiny 5%, Prismatic 8%, hai lần tung ĐỘC LẬP (cả hai ~0,4%). Trứng đã rất hiếm (rơi 1,5%), KHÔNG tính Pity */
  pity:{shiny:600,prismatic:150},               /* chắc chắn ra sau từng này lần BẮT THÀNH CÔNG cùng loài */
  /* % cộng cho Shiny/Both, TỪNG chỉ số (pct %), min = mức cộng tối thiểu. Làm tròn xuống rồi áp min */
  chiSo:{hp:{pct:5,min:1},tc:{pct:5,min:1},pt:{pct:5,min:1},mm:{pct:5,min:1},td:{pct:10,min:1}},
  /* Châu Đặc Biệt (số châu: % shiny / prismatic / both, tổng 100 = ném luôn ra biến thể, cố ý) */
  chau:{5:{shiny:65,prismatic:30,both:5},6:{shiny:40,prismatic:40,both:20}},
  chauTinhPity:false,                           /* false: bắt bằng Châu 5/6 KHÔNG cộng vào Pity (đề xuất). true: tính như châu thường */
  nhan:{shiny:'✦',prismatic:'✧',both:'✦✧'},
  cache:60,                                     /* số ảnh đã đổi màu giữ lại; vượt thì bỏ ảnh dùng lâu nhất */
  cfgDir:'shiny-cfg/',cfgV:2,                   /* thư mục cấu hình nhóm màu; đổi cfgV khi sửa file json để trình duyệt tải lại */
  khoaPity:'ttg_moi_bt_pity_v1',
  /* hằng số đổi màu: GIỮ NGUYÊN như tools/shiny_lib.py (file shiny-cfg/<vùng>.json có khối "hang" thì khối đó ghi đè) */
  doiMau:{NGUONG_NHAN:0.30,V_VIEN:0.20,ALPHA_MIN:0.5,VOTE_W:0.70,CACH_NHOM:0.15,CACH_GOC:0.12,CUNG_CHU_DAO:[0.78,0.45],SAT_NHUOM:0.30,SAT_NHAN:0.15,THU_LAI:400},
  /* lấp lánh Prismatic: số hạt (21), nhịp (10 lần/giây), vòng đời... chép NGUYÊN từ twinkle() của 14-aura.js (main). Chỉ màu đổi sang trắng sáng */
  lapLanh:{mau:'#ffffff',sang:1.05,w:0.8,h:0.9,  /* sang = độ sáng (main: .72 .. 1,2 theo phẩm); w,h = cỡ vùng hạt theo cỡ vẽ thú (chuẩn = V3) */
    hatMin:0.5,                          /* V1/V2: vùng hạt co theo thân thú so với V3 CÙNG LOÀI; cỡ hạt không nhỏ hơn hatMin lần cỡ ở V3 */
    thanCao:120,thanRong:120,            /* thân V3 chuẩn (điểm game, cỡ vẽ 128): dùng cho ô giao diện, nơi thú đã được phóng vừa ô */
    leTren:0.3,leBen:0.2},               /* lớp phủ giao diện chừa lề quanh thân thú để hạt không bị cắt */
  huyHieu:{dir:'game-moi/icon-bt/',v:3,to:{celestial:1.4}},   /* to: phóng riêng icon (CELESTIAL nhiều tia sét quanh chữ nên vẽ to hơn để chữ ngang cỡ 2 icon kia) */     /* icon SHINY / PRISMATIC / CELESTIAL (= Both) (ảnh người dùng gửi 29/11/2026, đã tách nền) */
  huyHieuDau:{cao:22,hoTren:2,cach:4},   /* huy hiệu trên đầu thú trong trận: chiều cao (px game, Celestial nhân thêm 'to'), hở với đỉnh đầu, cách giữa 2 huy hiệu */
  hud:{trai:8,duoi:8}                    /* bộ đếm bảo hiểm trong trận: cách mép trái / mép dưới (px màn hình) */
};
function isS(bt){return bt==='shiny'||bt==='both';}
function isP(bt){return bt==='prismatic'||bt==='both';}
function la(t,k){var b=t&&t.bt;return k==='shiny'?isS(b):k==='prismatic'?isP(b):!!b;}
function nhan(t,sep){var b=t&&t.bt;return b&&CFG.nhan[b]?(sep||'')+CFG.nhan[b]:'';}

/* ===== ÉP BIẾN THỂ ĐỂ TEST (?bt=... hoặc nút ẩn) ===== */
var ep=(function(){var m=/[?&]bt=(shiny|prismatic|both)\b/.exec(root.location&&location.search||'');return m?m[1]:'';})();
function datEp(v){ep=v||'';return ep;}

/* ===== PITY (riêng từng loài) ===== */
var pt=null;
function docPity(){if(pt)return pt;pt={};try{var s=root.localStorage.getItem(CFG.khoaPity);if(s)pt=JSON.parse(s)||{};}catch(e){pt={};}return pt;}
function luuPity(){try{root.localStorage.setItem(CFG.khoaPity,JSON.stringify(docPity()));}catch(e){}}
function pity(id){var P=docPity();if(!P[id])P[id]={s:0,p:0};return P[id];}

/* ===== TUNG BIẾN THỂ ===== */
function bocBm(){return (Math.random()*4294967296)>>>0;}   /* hạt giống màu: số nguyên 32 bit */
function ghep(sh,pr){return sh&&pr?'both':sh?'shiny':pr?'prismatic':'';}
function tungBt(id,rng){   /* khi tạo thú hoang: {bt,bm}. Ép test > Pity > tỉ lệ gốc */
  rng=rng||Math.random;var p=pity(id),sh,pr;
  if(ep){sh=isS(ep);pr=isP(ep);}
  else{sh=p.s>=CFG.pity.shiny||rng()<CFG.tiLe.shiny;pr=p.p>=CFG.pity.prismatic||rng()<CFG.tiLe.prismatic;}
  var bt=ghep(sh,pr);return {bt:bt,bm:isS(bt)?bocBm():0};
}
function tungTrung(){   /* khi NỞ TRỨNG boss Thần: {bt,bm}. Ép test (?bt=) vẫn có tác dụng */
  var sh,pr;
  if(ep){sh=isS(ep);pr=isP(ep);}
  else{sh=Math.random()<CFG.trung.shiny;pr=Math.random()<CFG.trung.prismatic;}
  var bt=ghep(sh,pr);return {bt:bt,bm:isS(bt)?bocBm():0};
}
function tungChau(cap){   /* bảng của Châu 5/6, tổng 100 */
  var T=CFG.chau[cap];if(!T)return '';var r=Math.random()*100;
  if(r<T.shiny)return 'shiny';r-=T.shiny;if(r<T.prismatic)return 'prismatic';return 'both';
}
/* khi BẮT THÀNH CÔNG: trả {bt,bm} cho thú của người chơi, đồng thời cập nhật Pity.
   Thú hoang vốn đã có bt (tỉ lệ gốc/Pity) thì GIỮ NGUYÊN bt và bm. Châu 5/6 chỉ tung khi thú hoang chưa có bt. */
function khiBat(e,cap){
  var bt=(e&&e.bt)||'',bm=(e&&e.bm)||0,dacBiet=!!CFG.chau[cap];
  if(!bt&&dacBiet)bt=tungChau(cap);
  if(isS(bt)&&!bm)bm=bocBm();
  if(e&&e.id!=null){
    var p=pity(e.id);
    if(!dacBiet||CFG.chauTinhPity){p.s=isS(bt)?0:p.s+1;p.p=isP(bt)?0:p.p+1;}
    else{if(isS(e.bt))p.s=0;if(isP(e.bt))p.p=0;}   /* Châu 5/6 không đếm, nhưng thú hoang đã ra từ Pity thì vẫn trả bộ đếm về 0 */
    luuPity();
  }
  return {bt:bt,bm:bm};
}

/* ===== CHỈ SỐ ===== */
function apChiSo(o,bt){
  if(!o||!isS(bt))return o;
  Object.keys(CFG.chiSo).forEach(function(k){
    var c=CFG.chiSo[k];if(!(o[k]>0))return;
    o[k]=o[k]+Math.max(c.min,Math.floor(o[k]*c.pct/100+1e-9));
  });
  return o;
}
function caiChiSo(){   /* bọc TTGCS.tinh (cộng ở bước cuối). Gọi lặp lại vô hại */
  var C=root.TTGCS;if(!C||typeof C.tinh!=='function'||C.tinh.__bt)return;
  var g=C.tinh,w=function(thu,ctx){var o=g.call(C,thu,ctx);try{if(thu&&isS(thu.bt))apChiSo(o,thu.bt);}catch(e){}return o;};
  w.__bt=1;C.tinh=w;
}
function caiTungThu(){   /* bọc TTGTHAMHIEM.createEncounter: tung bt cho thú hoang (chỉ thú bắt được: source 'demo', không phải boss Thần) */
  var H=root.TTGTHAMHIEM;if(!H||typeof H.createEncounter!=='function'||H.createEncounter.__bt)return;
  var g=H.createEncounter,w=function(player,rng,opts){
    var e=g.call(H,player,rng,opts);
    try{
      if(e&&e.source==='demo'&&!e.than&&!e.bt&&!e.thap&&!e.bicanh){/* [Tháp] địch Tháp không tung biến thể (tránh đốt Pity) */
        var r=tungBt(e.id,typeof rng==='function'?rng:Math.random);
        if(r.bt){e.bt=r.bt;e.bm=r.bm;if(isS(r.bt)&&e.stats)apChiSo(e.stats,r.bt);}
      }
      if(e&&e.source==='demo')chuanBi(e);   /* tải ảnh địch ngay lúc tung, trước khi vào trận */
    }catch(x){}
    return e;};
  w.__bt=1;H.createEncounter=w;
}

/* ===== HẠT GIỐNG MÀU CỦA TỪNG CON ===== */
var bmTam={};
function bm(t){
  if(!t)return 0;if(t.bm)return t.bm;
  var k=t.uid||'';if(k&&bmTam[k])return (t.bm=bmTam[k]);
  var b=bocBm();if(k){bmTam[k]=b;try{if(root.TTGTHU&&TTGTHU.datBm)TTGTHU.datBm(k,b);}catch(e){}}   /* thú cũ chưa có bm: bốc 1 lần rồi lưu lại */
  t.bm=b;return b;
}

/* ===== ĐỔI MÀU: port tools/shiny_lib.py ===== */
function RNG(seed){var a=seed|0;return function(){a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296;};}   /* mulberry32, đúng bản python */
function kcHue(a,b){var d=Math.abs(a-b)%1;return Math.min(d,1-d);}
function mod1(x){return ((x%1)+1)%1;}
function rgb2hsv(r,g,b){var mx=Math.max(r,g,b),mn=Math.min(r,g,b),d=mx-mn,s=mx>0?d/mx:0,h=0;
  if(d>1e-9){if(mx===r)h=(((g-b)/d)%6+6)%6;else if(mx===g)h=(b-r)/d+2;else h=(r-g)/d+4;}
  return [h/6,s,mx];}
function hsv2rgb(h,s,v){h=mod1(h)*6;var i=Math.floor(h)%6,f=h-Math.floor(h),p=v*(1-s),q=v*(1-s*f),t=v*(1-s*(1-f));
  return i===0?[v,t,p]:i===1?[q,v,p]:i===2?[p,v,t]:i===3?[p,q,v]:i===4?[t,p,v]:[v,p,q];}
function ramp(x,lo,hi,soft){if(soft<=0)return (x>=lo&&x<=hi)?1:0;var a=(x-(lo-soft))/soft,b=((hi+soft)-x)/soft,m=Math.min(a,b);return m<0?0:m>1?1:m;}
function rampHue(h,lo,hi,soft){var c,half;if(lo<=hi){c=(lo+hi)/2;half=(hi-lo)/2;}else{c=((lo+hi+1)/2)%1;half=(hi+1-lo)/2;}
  var d=Math.abs(h-c)%1;d=Math.min(d,1-d);return ramp(d,-1,half,soft);}
function doThuoc(n,h,s,v,x,y){var m=1,a;
  if(n.h){a=n.h;m*=rampHue(h,a[0],a[1],a.length>2?a[2]:0.03);}
  if(n.s){a=n.s;m*=ramp(s,a[0],a[1],a.length>2?a[2]:0.07);}
  if(n.v){a=n.v;m*=ramp(v,a[0],a[1],a.length>2?a[2]:0.07);}
  if(n.vung){var ok=0,i,r;for(i=0;i<n.vung.length;i++){r=n.vung[i];if(x>=r[0]&&x<r[2]&&y>=r[1]&&y<r[3]){ok=1;break;}}m*=ok;}
  return m;}
function layNhom(cfg,slug,bac){   /* nhóm màu của loài: nhóm riêng hoặc mặc định, rồi ghi đè theo loài, rồi theo bậc (b1/b2/b3) */
  var loai=(cfg.loai&&cfg.loai[slug])||{},nhom=JSON.parse(JSON.stringify(loai.nhom||cfg.mac_dinh)),i;
  [loai.ghiDe||{},(loai.theoBac&&loai.theoBac[bac])||{}].forEach(function(gd){
    Object.keys(gd).forEach(function(ten){for(i=0;i<nhom.length;i++)if(nhom[i].ten===ten)Object.assign(nhom[i],gd[ten]);});});
  return nhom;}
function bocMau(seed,nhom,K){   /* {tên nhóm: hue đích}. Cùng seed + cùng cấu hình luôn ra cùng màu */
  var chinh=nhom.filter(function(n){return (n.vai||'chinh')==='chinh';}),gom=nhom.filter(function(n){return n.vai==='gom';}),chu=null,i;
  for(i=0;i<chinh.length;i++)if(chinh[i].chuDao){chu=chinh[i];break;}if(!chu)chu=chinh[0];
  var thu=[chu].concat(chinh.filter(function(x){return x!==chu;})),rng=RNG(seed),a0=K.CUNG_CHU_DAO[0],a1=K.CUNG_CHU_DAO[1],dai=(1-a0)+a1,dich={},lan,ok=false;
  for(lan=0;lan<=K.THU_LAI;lan++){
    dich={};ok=true;
    thu.forEach(function(n){
      var t=n===chu?mod1(a0+dai*rng()):rng(),k;
      if(n.goc!=null&&kcHue(t,n.goc)<K.CACH_GOC)ok=false;
      for(k in dich)if(kcHue(t,dich[k])<K.CACH_NHOM)ok=false;
      dich[n.ten]=t;});
    if(ok)break;}
  if(!ok){thu.forEach(function(n,j){dich[n.ten]=mod1(dich[chu.ten]+j/Math.max(1,chinh.length));});}   /* dự phòng: rải đều quanh vòng từ màu chủ đạo */
  gom.forEach(function(n){dich[n.ten]=dich[chu.ten];});   /* nhóm gom nốt đi theo nhóm chủ đạo */
  return dich;}
function mauCoDinh(cfg,slug){   /* màu Shiny CỐ ĐỊNH theo loài: cfg.loai[slug].mau = {tên nhóm: hue đích}; nhóm không ghi thì giữ nguyên màu gốc */
  var l=cfg.loai&&cfg.loai[slug];return (l&&l.mau)?l.mau:null;}
function doiMauPixel(id,nhom,dich,W,H,K){   /* id: ImageData, sửa tại chỗ */
  var d=id.data,N=W*H,G=nhom.length,h=new Float32Array(N),s=new Float32Array(N),v=new Float32Array(N),ok=new Uint8Array(N),M=[],g,i,x,y,p,q,c;
  for(g=0;g<G;g++)M.push(new Float32Array(N));
  var nhan0=new Int8Array(N),moi=new Int8Array(N);
  for(i=0;i<N;i++){
    var a=d[i*4+3]/255,hs=rgb2hsv(d[i*4]/255,d[i*4+1]/255,d[i*4+2]/255);h[i]=hs[0];s[i]=hs[1];v[i]=hs[2];
    ok[i]=(a>K.ALPHA_MIN&&hs[2]>=K.V_VIEN)?1:0;nhan0[i]=-1;
    if(!ok[i])continue;
    x=i%W;y=(i-x)/W;var best=-1,bv=-1;
    for(g=0;g<G;g++){var m=doThuoc(nhom[g],h[i],s[i],v[i],x,y);M[g][i]=m;if(m>bv){bv=m;best=g;}}   /* argmax: nhóm đầu tiên khi bằng nhau, như numpy */
    nhan0[i]=bv>=K.NGUONG_NHAN?best:-1;}
  var dem=new Int8Array(G);   /* bỏ phiếu đa số 3x3: chỉ chuyển khi >= 5/9 phiếu */
  for(i=0;i<N;i++){
    if(!ok[i]){moi[i]=-1;continue;}
    x=i%W;y=(i-x)/W;for(g=0;g<G;g++)dem[g]=0;
    for(p=-1;p<=1;p++)for(q=-1;q<=1;q++){var xx=x+q,yy=y+p;if(xx<0||yy<0||xx>=W||yy>=H)continue;c=nhan0[yy*W+xx];if(c>=0)dem[c]++;}
    var win=0,mx=-1;for(g=0;g<G;g++)if(dem[g]>mx){mx=dem[g];win=g;}
    moi[i]=mx>=5?win:nhan0[i];}
  for(i=0;i<N;i++){
    var gi=moi[i];if(gi<0)continue;
    var w=Math.min(1,Math.max(0,M[gi][i]/0.9));w=w*w*(3-2*w);   /* trọng số mềm (smoothstep) */
    if(gi!==nhan0[i])w=Math.max(w,K.VOTE_W);
    var n=nhom[gi],t=dich[n.ten],h2,s2;
    if(t==null)continue;
    if(n.nhuom){h2=w>0?t:h[i];s2=Math.min(1,Math.max(0,s[i]+K.SAT_NHUOM*w));}   /* lông trắng: nhuộm nhẹ, hue đặt thẳng */
    else{var dl=mod1(t-n.goc+0.5)-0.5;h2=mod1(h[i]+dl*w);s2=Math.min(1,Math.max(0,s[i]*(1+K.SAT_NHAN*w)));}   /* hue shift theo độ lệch */
    var rgb=hsv2rgb(h2,s2,v[i]);   /* giữ NGUYÊN độ sáng v và alpha */
    d[i*4]=Math.floor(Math.min(1,Math.max(0,rgb[0]))*255+0.5);d[i*4+1]=Math.floor(Math.min(1,Math.max(0,rgb[1]))*255+0.5);d[i*4+2]=Math.floor(Math.min(1,Math.max(0,rgb[2]))*255+0.5);}
}

/* ----- cấu hình nhóm màu theo vùng (tải lười): undefined = đang tải, null = không có (vẽ ảnh thường) ----- */
var cfgs={},cfgDang={},nghe=[];
function onSan(f){if(typeof f==='function')nghe.push(f);}
function bao(){nghe.forEach(function(f){try{f();}catch(e){}});try{root.dispatchEvent(new root.Event('ttgbt-san'));}catch(e){}}   /* báo UI vẽ lại khi cấu hình/ảnh đổi màu đã sẵn sàng */
function cfgVung(zone){
  if(cfgs[zone]!==undefined)return cfgs[zone];
  if(!cfgDang[zone]&&root.fetch){cfgDang[zone]=1;
    root.fetch(CFG.cfgDir+zone+'.json?v='+CFG.cfgV).then(function(r){return r.ok?r.json():null;}).then(function(j){cfgs[zone]=j&&j.mac_dinh?j:null;bao();}).catch(function(){cfgs[zone]=null;});}
  else if(!root.fetch)cfgs[zone]=null;
  return cfgs[zone];}
/* ----- cache ảnh đã đổi màu (LRU) ----- */
var cache=new Map();
function lay(key){var e=cache.get(key);if(e){cache.delete(key);cache.set(key,e);}return e;}
function cat(key,e){cache.set(key,e);while(cache.size>CFG.cache){cache.delete(cache.keys().next().value);}}
function khoa(info,bac,b){return info.zone+'/'+info.slug+'-b'+bac+'#'+b;}
/* doiMau(info bản ghi THU_MOI.byId[id], bac 1..3, anh đã nạp, bm) -> canvas đã đổi màu, hoặc null (chưa có cấu hình / lỗi: vẽ ảnh thường) */
function doiMau(info,bac,im,b){
  if(!info||!im||!b)return null;
  var key=khoa(info,bac,b),e=lay(key);if(e)return e.cv||null;
  var cfg=cfgVung(info.zone);if(!cfg)return null;
  try{
    var W=im.naturalWidth||192,H=im.naturalHeight||192,cv=D.createElement('canvas');cv.width=W;cv.height=H;
    var g=cv.getContext('2d');g.drawImage(im,0,0,W,H);var id=g.getImageData(0,0,W,H);
    var K=Object.assign({},CFG.doiMau,cfg.hang||{}),sl=info.slug.replace(/^\d+-/,''),nhom=layNhom(cfg,sl,'b'+bac);
    doiMauPixel(id,nhom,mauCoDinh(cfg,sl)||bocMau(b,nhom,K),W,H,K);   /* loài có `mau` (kiểu Evomon): luôn 1 màu cố định theo loài; không có thì bốc theo bm */g.putImageData(id,0,0);
    cat(key,{cv:cv});return cv;
  }catch(x){cat(key,{cv:null});return null;}   /* lỗi (vd canvas bị khóa): nhớ là hỏng, vẽ ảnh thường */
}
/* url(t, urlGoc): dành cho chỗ nạp ảnh bằng đường dẫn (Thú Thần, Tiến hóa...). Trả data-URL ảnh đã đổi màu nếu đã sẵn, chưa thì trả urlGoc và tự chuẩn bị rồi báo (onSan / sự kiện 'ttgbt-san') */
var cho={};
function url(t,goc){
  if(!t||!isS(t.bt)||!goc||!root.THU_MOI)return goc;
  var info=THU_MOI.byId[t.id];if(!info)return goc;
  var cfg=cfgVung(info.zone);if(cfg===null)return goc;
  var bac=Math.min(3,Math.max(1,Math.floor(t.tien||1))),b=bm(t),key=khoa(info,bac,b),e=lay(key);
  if(e&&e.cv)return e.url||(e.url=e.cv.toDataURL());
  if(e||cfg===undefined||cho[key])return goc;
  var san=root.THU_MOI.nap&&(root.THU_MOI.setFrame(192),root.THU_MOI.nap(t.id,bac)),cv=san&&doiMau(info,bac,san,b);
  if(cv){e=lay(key);return e.url||(e.url=cv.toDataURL());}   /* đã nạp sẵn: trả ảnh đổi màu NGAY (Tiến Hóa / Tái Sinh chụp ảnh đúng màu) */
  cho[key]=1;var im=new Image();
  im.onload=function(){delete cho[key];if(doiMau(info,bac,im,b))bao();};
  im.onerror=function(){delete cho[key];};im.src=goc;
  return goc;
}

/* ===== LẤP LÁNH PRISMATIC: chép twinkle() của 14-aura.js (nhánh main, bậc 10), chỉ đổi màu sang trắng sáng ===== */
var clamp=function(v,a,b){return v<a?a:v>b?b:v;},frac=function(v){return v-Math.floor(v);};
var SEED=new Float32Array(32);{var s0=20260611;for(var i0=0;i0<32;i0++){s0=(s0*1664525+1013904223)>>>0;SEED[i0]=s0/4294967296;}}
function hash(q,i,k){return frac(Math.sin(q*12.9898+i*78.233+k*37.719)*43758.5453);}
var TW_RATE=10;   /* số lần nhảy chỗ mỗi giây */
function twinkle(g,cx,by,W2,H,T,bright,al){
  var n=21,col=CFG.lapLanh.mau;g.globalCompositeOperation='source-over';
  for(var i=0;i<n;i++){
    var ph=T*TW_RATE+i*1.37,q=Math.floor(ph),p=ph-q;
    var fl=(p<.6?1:.2)*(SEED[i]>.35?1:.5);
    var a=clamp(fl*bright*al,0,1);if(a<.04)continue;
    var L=Math.max(2,Math.round(3+SEED[(i+11)&31]*3))+((i&1)?0:3),
        px=Math.round((cx+(hash(q,i,1)*2-1)*.95*W2)/2)*2,py=Math.round((by-(.08+hash(q,i,2)*1.05)*H)/2)*2;
    g.fillStyle=col;
    g.globalAlpha=a*.3;g.fillRect(px-3,py-L-2,6,L*2+4);g.fillRect(px-L-2,py-3,L*2+4,6);
    g.globalAlpha=a*.5;g.fillRect(px-2,py-L,4,L*2);g.fillRect(px-L,py-2,L*2,4);
    g.globalAlpha=a;g.fillRect(px-1,py-L,2,L*2);g.fillRect(px-L,py-1,L*2,2);
    if(L>=4){g.fillRect(px-L-2,py-1,2,2);g.fillRect(px+L,py-1,2,2);g.fillRect(px-1,py-L-2,2,2);g.fillRect(px-1,py+L,2,2);}
    if(a>.4){var hh=Math.max(1,L>>1);g.fillStyle='#ffffff';g.globalAlpha=a*.9;g.fillRect(px-1,py-hh,2,hh*2);g.fillRect(px-hh,py-1,hh*2,2);}
  }
}
function veHat(g,cx,by,W2,H,k){   /* k = cỡ hạt (1 = như ở V3). Thu/phóng quanh chân thú, số hạt + nhịp + vòng đời giữ nguyên */
  var T=(root.performance?performance.now():Date.now())/1000;
  g.save();g.imageSmoothingEnabled=false;g.translate(cx,by);g.scale(k,k);twinkle(g,0,0,W2/k,H/k,T,CFG.lapLanh.sang,1);g.restore();
}
/* khung thân thú (bỏ phần trong suốt) của 1 ảnh / canvas, theo điểm ảnh của nó; null nếu trống. nguong: độ đục tối thiểu */
function doKhung(nguon,w,h,nguong){
  var c=D.createElement('canvas');c.width=w;c.height=h;var g=c.getContext('2d');g.drawImage(nguon,0,0,w,h);
  var d=g.getImageData(0,0,w,h).data,x0=w,y0=h,x1=-1,y1=-1,x,y;
  for(y=0;y<h;y++)for(x=0;x<w;x++)if(d[(y*w+x)*4+3]>nguong){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;}
  return x1<0?null:{x:x0,y:y0,w:x1-x0+1,h:y1-y0+1};
}
var than={};
function thanThu(id,bac){   /* khung thân của ảnh gốc (đơn vị khung 192) */
  var k=id+'-'+bac;if(than[k])return than[k];
  var M=root.THU_MOI;if(!M||!M.nap)return null;
  M.setFrame(192);var im=M.nap(id,bac);if(!im)return null;
  try{var r=doKhung(im,192,192,24);if(r)than[k]=r;return r;}catch(e){return null;}
}
function lapLanh(g,cx,by,size,id,bac){   /* cx, by = giữa chân khung thú; size = cỡ vẽ (px game). V3 giữ NGUYÊN; V1/V2 co vùng hạt theo thân thú. Tắt khi tab ẩn */
  if(D.hidden||!g)return;
  var L=CFG.lapLanh,h=size*L.h,w=size*L.w,W2=Math.max(w*.55,h*.42),k=size/128,x=cx,y=by;
  var a=id!=null?thanThu(id,bac):null,m=id!=null?thanThu(id,3):null;
  if(a&&m){
    var sx=Math.min(1,a.w/m.w),sy=Math.min(1,a.h/m.h);
    if(bac<3){
      k*=Math.max(L.hatMin,Math.sqrt(sx*sy));
      x+=((a.x+a.w/2)-(m.x+m.w/2))*size/192;                        /* canh theo giữa thân */
      var chan=((a.y+a.h)-(m.y+m.h))*size/192;y+=chan;               /* canh theo chân */
      W2*=sx;h*=sy;
    }
  }
  veHat(g,x,y,W2,h,k);
}
/* lapKhung: dùng cho khung thân thú đã biết (giữa x, chân by, rộng bw, cao bh) */
function lapKhung(g,x,by,bw,bh){
  if(D.hidden||!g||!(bh>0))return;
  var L=CFG.lapLanh,k=Math.max(.3,Math.min(bh/L.thanCao,bw/L.thanRong*1.25));
  veHat(g,x,by,Math.max(bw*.47,bh*.36),bh*.95,k);
}
function chiMau(t){return t&&isS(t.bt)?{id:t.id,uid:t.uid,bt:'shiny',bm:bm(t)}:null;}   /* tham số vẽ CHỈ đổi màu (không lấp lánh), cho chỗ chụp ảnh tĩnh */

/* ----- LỚP PHỦ LẤP LÁNH cho giao diện DOM (<img> hoặc <canvas> chứa 1 con thú) -----
   phu(el, thu): thu có prismatic/both thì đặt 1 canvas trong suốt đè lên el (cùng thẻ cha nên đi theo mọi hiệu ứng mờ/rung); không thì gỡ. Tự đo thân thú trong el. */
var ds=[],raf=0;
function goBo(o){if(o.cv.parentNode)o.cv.parentNode.removeChild(o.cv);if(o.el.__btPhu===o)o.el.__btPhu=null;}
function phu(el,t){
  if(!el||!D)return;
  var cu=el.__btPhu,can=!!(t&&isP(t.bt));
  if(!can){if(cu){goBo(cu);cu.chet=1;}return;}
  if(cu){cu.do_=0;return;}
  var cv=D.createElement('canvas');cv.setAttribute('aria-hidden','true');cv.setAttribute('data-bt-phu','1');
  cv.style.cssText='position:absolute!important;pointer-events:none;margin:0;padding:0;max-width:none;max-height:none;z-index:2;image-rendering:pixelated;filter:none;box-shadow:none;background:none;border:0;animation:none';
  var o={el:el,cv:cv,r:null,do_:0,khoa:'',css:''};el.__btPhu=o;ds.push(o);
  if(!raf)raf=root.requestAnimationFrame(vong);
}
function doTrong(o){   /* thân thú trong el, quy ra px bố cục của el */
  var el=o.el,W=el.offsetWidth,H=el.offsetHeight,nw,nh,r;if(!W||!H)return null;
  if(el.tagName==='IMG'){if(!el.complete||!el.naturalWidth)return null;nw=el.naturalWidth;nh=el.naturalHeight;}else{nw=el.width;nh=el.height;}
  var f=Math.min(1,256/Math.max(nw,nh)),sw=Math.max(1,Math.round(nw*f)),sh=Math.max(1,Math.round(nh*f));
  try{r=doKhung(el,sw,sh,170);}catch(e){r=null;}if(!r)return null;
  var fit=root.getComputedStyle(el).objectFit,kx=W/sw,ky=H/sh,ox=0,oy=0;
  if(fit==='contain'){kx=ky=Math.min(W/sw,H/sh);ox=(W-sw*kx)/2;oy=(H-sh*ky)/2;}
  return {x:ox+r.x*kx,y:oy+r.y*ky,w:r.w*kx,h:r.h*ky};
}
function vong(ts){
  raf=0;
  for(var i=ds.length-1;i>=0;i--){
    var o=ds[i],el=o.el;
    if(o.chet){ds.splice(i,1);continue;}
    if(!el.isConnected){if(o.daVao){goBo(o);ds.splice(i,1);}continue;}
    o.daVao=1;
    if(D.hidden||!el.offsetWidth){o.cv.style.display='none';continue;}
    var khoa=(el.currentSrc||el.src||el.getAttribute('data-u')||'')+'|'+el.offsetWidth+'x'+el.offsetHeight;
    if(khoa!==o.khoa||ts-o.do_>700){o.khoa=khoa;o.do_=ts;o.r=doTrong(o)||o.r;}
    var r=o.r;if(!r){o.cv.style.display='none';continue;}
    var cha=el.parentNode;
    if(o.cv.parentNode!==cha){if(root.getComputedStyle(cha).position==='static')cha.style.position='relative';cha.appendChild(o.cv);}
    var L=CFG.lapLanh,ex=r.w*L.leBen,et=r.h*L.leTren,w=r.w+ex*2,h=r.h+et,
        css=[el.offsetLeft+r.x-ex,el.offsetTop+r.y-et,w,h].map(function(v){return v.toFixed(1);}).join(',');
    if(css!==o.css){o.css=css;var p=css.split(',');o.cv.style.left=p[0]+'px';o.cv.style.top=p[1]+'px';o.cv.style.width=p[2]+'px';o.cv.style.height=p[3]+'px';}
    o.cv.style.display='block';
    var m=Math.min(2,root.devicePixelRatio||1),pw=Math.max(1,Math.round(w*m)),ph=Math.max(1,Math.round(h*m));
    if(o.cv.width!==pw||o.cv.height!==ph){o.cv.width=pw;o.cv.height=ph;}
    var g=o.cv.getContext('2d');g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,pw,ph);g.setTransform(m,0,0,m,0,0);
    lapKhung(g,w/2,h,r.w,r.h);
  }
  if(ds.length)raf=root.requestAnimationFrame(vong);
}

/* ===== NẠP TRƯỚC (tránh vào trận ~2 giây mới hiện thú / đúng màu) ===== */
function napCauHinh(){var M=root.THU_MOI;if(!M)return;M.zones.forEach(function(z){cfgVung(z.slug);});if(M.than)cfgVung(M.than.slug);}
function chuanBi(t){   /* thú (của mình hoặc địch): tải sẵn ảnh 3 bậc; thú Shiny thì đổi màu sẵn luôn. Gọi lặp lại vô hại */
  var M=root.THU_MOI;if(!t||!M||!M.nap||!M.byId[t.id])return false;
  var info=M.byId[t.id],du=true,b;M.setFrame(192);
  for(b=1;b<=3;b++){
    var im=M.nap(t.id,b);if(!im){du=false;continue;}
    thanThu(t.id,b);
    if(isS(t.bt)&&!lay(khoa(info,b,bm(t)))){if(!doiMau(info,b,im,bm(t))&&cfgVung(info.zone)!==null)du=false;}
  }
  return du;
}
var cuaToi='';
function nhipNen(){   /* mỗi CFG nhịp: thú đang ra trận luôn sẵn ảnh; cập nhật bộ đếm trong trận */
  try{
    var t=root.TTGTHU&&TTGTHU.getRaTran&&TTGTHU.getRaTran();
    if(t){var k=t.uid+'|'+(t.bt||'')+'|'+(t.bm||0)+'|'+t.id;if(k!==cuaToi&&chuanBi(t))cuaToi=k;}
    var e=root.TTGTRAN&&root.TTGTRAN();
    if(e&&e.source==='demo'&&!e.than){chuanBi(e);if(e.thap||e.bicanh)hudAn();/* [Tháp] trong Tháp không hiện đếm Shiny/Prismatic */else hudHien(e);}else hudAn();
  }catch(x){}
}

/* ===== BỘ ĐẾM BẢO HIỂM GÓC DƯỚI TRÁI (hiện SUỐT trận với thú hoang bắt được) ===== */
var hud=null,hudNd='';
function hudHien(e){
  try{
    if(!e||e.id==null||!D||!D.body)return;
    if(!hud){
      var st=D.createElement('style');
      st.textContent='#bt-pity{position:fixed;left:calc('+CFG.hud.trai+'px + env(safe-area-inset-left,0px));bottom:calc('+CFG.hud.duoi+'px + env(safe-area-inset-bottom,0px));z-index:58;pointer-events:none;display:none;font:700 11px/1.3 system-ui,sans-serif;color:#fff;text-shadow:0 1px 2px #000}'+
        '#bt-pity div{display:flex;align-items:center;gap:5px;margin-top:3px;padding:3px 9px 3px 6px;border-radius:999px;background:rgba(6,12,40,.78);border:1px solid #ffd76a;white-space:nowrap}'+
        '#bt-pity div+div{border-color:#bfe9ff}#bt-pity .bt-ghi{border:0;background:none;padding:0 0 0 4px;font-size:10px;font-weight:600;color:#cfd8ff;opacity:.9}#bt-pity i{font-style:normal;font-size:14px;width:14px;text-align:center}#bt-pity b{font-size:13px;color:#ffe9a8}#bt-pity div+div b{color:#d8f4ff}';
      D.head.appendChild(st);hud=D.createElement('div');hud.id='bt-pity';D.body.appendChild(hud);
    }
    var p=pity(e.id),cs=Math.max(0,CFG.pity.shiny-p.s),cp=Math.max(0,CFG.pity.prismatic-p.p);
    var dong=function(ic,ten,c){return '<div><i>'+ic+'</i><span>'+ten+': '+(c?'bắt thêm <b>'+c+'</b> con nữa':'<b>lần bắt tới chắc chắn ra!</b>')+'</span></div>';};
    var nd=dong(CFG.nhan.shiny,'Shiny',cs)+dong(CFG.nhan.prismatic,'Prismatic',cp)+'<div class="bt-ghi">Chỉ tính khi bắt thành công (đánh bại không tính)</div>';
    if(nd!==hudNd){hudNd=nd;hud.innerHTML=nd;}
    hud.style.display='block';
  }catch(x){}
}
function hudAn(){if(hud)hud.style.display='none';}

/* ===== HUY HIỆU SHINY / PRISMATIC (ảnh) ===== */
var HH={};
function dsHH(bt){if(bt==='both')return ['celestial'];var a=[];if(isS(bt))a.push('shiny');if(isP(bt))a.push('prismatic');return a;}   /* Both dùng 1 icon gộp CELESTIAL */
function srcHH(k){return CFG.huyHieu.dir+k+'.webp?v='+CFG.huyHieu.v;}
function anhHH(k){var o=HH[k];if(!o){o=HH[k]=new Image();o.src=srcHH(k);}return o.complete&&o.naturalWidth?o:null;}   /* cho canvas (khung máu trong trận) */
function toHH(k){return (CFG.huyHieu.to&&CFG.huyHieu.to[k])||1;}
function huyHieu(bt,cao){   /* HTML các huy hiệu, cao = chiều cao CSS (vd '34px', '1.6em'); '' nếu thú thường */
  return dsHH(bt).map(function(k){return '<img src="'+srcHH(k)+'" alt="'+({shiny:'Shiny',prismatic:'Prismatic',celestial:'Celestial'}[k]||k)+'" draggable="false" data-bt-hh="'+k+'" style="height:'+(cao==='auto'||toHH(k)===1?cao:'calc('+cao+' * '+toHH(k)+')')+';width:auto;max-width:none;position:static;display:inline-block;vertical-align:middle;margin:0 2px;filter:none">';}).join('');
}
function boNhan(s){return String(s==null?'':s).replace(/\s*[✦✧]+/g,'');}   /* bỏ ký hiệu ✦✧ khỏi tên ở chỗ đã có huy hiệu ảnh */
function baoGap(e){   /* thông báo khi vào trận gặp thú hoang biến thể */
  try{
    if(!e||!e.bt||!root.TTGDROP)return;
    var th={id:e.id,tien:e.tien||1,bt:e.bt,bm:e.bm};
    root.TTGDROP.show({tieude:e.bt==='both'?'Đã phát hiện biến thể siêu hiếm':'Đã phát hiện biến thể hiếm',hhHd:1,ten:boNhan(e.ten),muc:'SR',nguon:'Bắt được sẽ giữ nguyên biến thể',to:1,thu:th,icon:(root.TTGTHU&&TTGTHU.anh&&TTGTHU.anh(th))||'',fb:'✨',ms:4200});
  }catch(x){}
}

/* ===== MÔ TẢ CHÂU 5/6 trong Túi: ghép thêm tỉ lệ biến thể từ CFG.chau (một nguồn số duy nhất) ===== */
function moChau(){
  var C=root.TTGBALO&&TTGBALO.CAT,B=root.TTGBONG;if(!C||!B||!B.idBong)return;
  Object.keys(CFG.chau).forEach(function(cap){
    var it=C[B.idBong(+cap)],T=CFG.chau[cap];if(!it)return;
    var goc=it.__moGoc||(it.__moGoc=it.mo||'');
    it.mo=goc+' Luôn ra biến thể: Shiny '+T.shiny+'%, Prismatic '+T.prismatic+'%, Both '+T.both+'% (thú hoang đã là biến thể thì giữ nguyên).';
  });
}

/* ===== NÚT TEST ẨN: ép thú hoang gặp sau ra biến thể (bấm lại để tắt) ===== */
function doiThuRaTran(k){   /* NÚT TEST: bật/tắt Shiny hoặc Prismatic cho thú ĐANG RA TRẬN (bấm Shiny rồi Prismatic = Both). Chỉ số Shiny tính lại khi vào trận kế */
  var T=root.TTGTHU,t=T&&T.getRaTran&&T.getRaTran(),B=root.TTGTBAO&&TTGTBAO.toast;
  if(!t||!T.datBt){if(B)B('Chưa có thú ra trận',2200);return;}
  var sh=isS(t.bt),pr=isP(t.bt);if(k==='shiny')sh=!sh;else pr=!pr;
  var bt=ghep(sh,pr),r=T.datBt(t.uid,bt,isS(bt)?bocBm():0);
  if(B)B('TEST: '+(t.ten||'Thú')+' giờ là '+(r?r+' '+CFG.nhan[r]:'thường')+' (vào trận mới để thấy chỉ số)',2600);
}
function nutTest(){
  if(!root.TTGNV||!root.TTGNV.add)return;
  [['shiny','Thú ra trận: bật/tắt Shiny'],['prismatic','Thú ra trận: bật/tắt Prismatic']].forEach(function(a){
    root.TTGNV.add({id:'bt-thu-'+a[0],dev:true,ten:a[1],onTap:function(){doiThuRaTran(a[0]);}});});
  [['shiny','Thú: ra Shiny'],['prismatic','Thú: ra Prismatic'],['both','Thú: ra Both']].forEach(function(a){
    root.TTGNV.add({id:'bt-ep-'+a[0],dev:true,ten:a[1],onTap:function(){
      datEp(ep===a[0]?'':a[0]);
      var T=root.TTGTBAO&&TTGTBAO.toast;if(T)T(ep?'TEST: thú hoang gặp sau LUÔN ra '+a[0]:'TEST: đã tắt ép biến thể',2200);}});
  });
}

caiChiSo();caiTungThu();nutTest();moChau();
napCauHinh();anhHH('shiny');anhHH('prismatic');anhHH('celestial');root.setInterval(nhipNen,250);
if(D)D.addEventListener('DOMContentLoaded',function(){caiChiSo();caiTungThu();moChau();});   /* phòng khi TTGCS/TTGTHAMHIEM nạp sau file này */
root.addEventListener('load',function(){caiChiSo();caiTungThu();moChau();});

/* HUY HIỆU TRÊN ĐẦU THÚ (29/11/2026): trong trận, huy hiệu Shiny / Prismatic / Celestial nổi ngay trên đỉnh đầu thú (giống bảng tên nhân vật), bỏ chỗ cũ ở khung máu.
   Đỉnh đầu lấy theo điểm ảnh đặc cao nhất của ảnh thú (quét 1 lần, nhớ theo loài+bậc). cx,by = giữa chân thú; size = cỡ vẽ thú (px game; huy hiệu co giãn theo size/128: trận, sảnh, thám hiểm dùng chung). */
var DAU={};
function dinhDau(id,bac){var k=id+'-'+bac,v=DAU[k];if(v!==undefined)return v;
  var im=root.THU_MOI&&root.THU_MOI.nap?root.THU_MOI.nap(id,bac):null;if(!im)return 0.1;
  try{var w=im.naturalWidth,h=im.naturalHeight,c=document.createElement('canvas');c.width=w;c.height=h;var x=c.getContext('2d');x.drawImage(im,0,0);var d=x.getImageData(0,0,w,h).data,r,i,t=0,hit=false;
    for(r=0;r<h&&!hit;r++){for(i=0;i<w;i++){if(d[(r*w+i)*4+3]>60){t=r/h;hit=true;break;}}}
    return (DAU[k]=hit?t:0.1);}catch(e){return (DAU[k]=0.1);}}
function veHuyHieuDau(g,bien,cx,by,size,id,bac){
  try{if(!bien||!bien.bt)return;var ds=dsHH(bien.bt),im,i,tot=0,L=[],tl=size/128,cao=CFG.huyHieuDau.cao*tl,gap=CFG.huyHieuDau.hoTren*tl;
    for(i=0;i<ds.length;i++){im=anhHH(ds[i]);if(!im)continue;var h2=cao*toHH(ds[i]);L.push({im:im,h:h2,w:h2*im.naturalWidth/im.naturalHeight});tot+=L[L.length-1].w;}
    if(!L.length)return;tot+=CFG.huyHieuDau.cach*tl*(L.length-1);
    var top=by-size+dinhDau(id,bac)*size,x=cx-tot/2;
    g.save();g.imageSmoothingEnabled=true;try{g.imageSmoothingQuality='high';}catch(e1){}
    L.forEach(function(d){g.drawImage(d.im,x,top-gap-d.h,d.w,d.h);x+=d.w+CFG.huyHieuDau.cach*tl;});g.restore();}
  catch(e){try{g.restore();}catch(e2){}}}
root.TTGBT={CFG:CFG,veHuyHieuDau:veHuyHieuDau,tungBt:tungBt,tungTrung:tungTrung,khiBat:khiBat,apChiSo:apChiSo,nhan:nhan,la:la,doiMau:doiMau,url:url,lapLanh:lapLanh,lapKhung:lapKhung,phu:phu,chiMau:chiMau,chuanBi:chuanBi,huyHieu:huyHieu,anhHH:anhHH,dsHH:dsHH,toHH:toHH,boNhan:boNhan,baoGap:baoGap,bm:bm,onSan:onSan,pity:pity,hudHien:hudHien,hudAn:hudAn,datEp:datEp,
  tinh:{bocMau:bocMau,layNhom:layNhom,RNG:RNG,doiMauPixel:doiMauPixel}};
})(typeof window!=='undefined'?window:globalThis);
