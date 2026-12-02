/* 113-hieu-ung-tai-sinh.js - HIỆU ỨNG TÁI SINH (toàn màn hình, DOM + canvas, không cần file ảnh/âm thanh). Cùng kiểu 110-hieu-ung-tien-hoa.js nhưng nhiều màu hơn.
   Trình tự (khoảng 5,5 giây): màn tối, thú hiện giữa màn hình, vòng pháp trận + tia sáng + cầu sáng ĐỦ MÀU xoay hút vào thú -> thú THU NHỎ DẦN rồi biến thành QUẢ TRỨNG (trứng đổi màu cầu vồng, lắc càng lúc càng mạnh, nứt dần) -> LÓE trắng ->
     THÀNH CÔNG: trứng nứt đôi bay ra 2 bên, cột sáng + tia cầu vồng, thú (V1) nở ra từ trứng, chữ "TÁI SINH THÀNH CÔNG".
     THẤT BẠI: trứng đỏ lên, rung dữ dội rồi NỔ, mảnh vỏ văng tung tóe, khói tím đỏ, màn rung, thú quay lại nguyên vẹn, chữ "TÁI SINH THẤT BẠI".
   Chạm khi đang chạy = nhảy tới lúc lóe. Chạm sau khi có kết quả = đóng (tự đóng sau 9 giây). KẾT QUẢ ĐÃ ĐƯỢC TÍNH TRƯỚC (112-tai-sinh.js), hiệu ứng chỉ trình chiếu.
   TRÌNH TỰ MỚI: thú TRẮNG dần -> thu nhỏ -> trứng TRẮNG nhỏ -> lớn dần -> lên màu -> nứt -> lóe. Sen: nở chậm búp->rộ (xoay chậm) rồi MỚI xoay nhanh dần. TRỨNG (29/11/2026): quả trứng dùng ảnh game-moi/egg-ts/<vùng>.png (12 ảnh: 9 vùng + de-giang, chuc-long, vo-cuc), truyền qua o.egg; thiếu ảnh thì vẽ trứng cầu vồng cũ. Thất bại: trứng ngả đỏ.
   SEN CẦU VỒNG (116-sen-moi.js): 8 bông sen trong hiệu ứng LUÔN là sen cầu vồng (mỗi cánh một màu), nở dần búp -> nở rộ; màu theo lần chỉ còn áp cho quầng sáng, vòng, tia sáng. (cũ) MÀU SEN (29/11/2026): o.mau = lần tái sinh đang làm (1..5): 1 xanh lá, 2 lam, 3 tím, 4 đỏ, 5 cầu vồng; cả quầng sáng, vòng, tia sáng đi cùng màu đó. Chỉnh màu ở MAU (độ màu 0..360).
   API: TTGTSFX.play({mau:1..5, egg:'ảnh trứng', before:'ảnh thú trước', after:'ảnh thú sau (V1)', ok:true|false, ten, from, lan, toiDa}, callback khi đóng) | .busy() | .stop() | .test(ok) (thử với thú đang ra trận, KHÔNG đổi dữ liệu)
   Chỉnh thời gian ở CF (ms). */
(function(root){
'use strict';
var CF={fade:1700,shrink:2600,flashIn:4300,flash:4500,flashEnd:5200,textAt:5000,ready:5600,auto:9000,sound:true};
var ST=null,AC=null,WT=null;
/* SEN (29/11/2026): 6 khung nở dần game-moi/sen-ts/sen-1..6.png (sen trắng, nhuộm màu bằng code). Màu theo lần tái sinh: 1 xanh lá, 2 lam, 3 tím, 4 đỏ, 5 cầu vồng đổi màu */
var SEN_DIR='game-moi/sen-ts/',SEN=null,SEN_CACHE={},MAU={1:130,2:215,3:275,4:2};
function senLoad(){if(SEN)return SEN;SEN=[];for(var i=1;i<=6;i++){var im=new Image();im.src=SEN_DIR+'sen-'+i+'.png';SEN.push(im);}return SEN;}
function senTint(f,h){var im=senLoad()[f];if(!im||!im.complete||!im.naturalWidth)return null;
 var hb=Math.round((((h%360)+360)%360)/10)*10,k=f+'_'+hb,c=SEN_CACHE[k];if(c)return c;
 c=document.createElement('canvas');c.width=c.height=160;var x=c.getContext('2d');x.imageSmoothingEnabled=true;
 x.drawImage(im,0,0,160,160);x.globalCompositeOperation='multiply';x.fillStyle='hsl('+hb+',100%,56%)';x.fillRect(0,0,160,160);
 x.globalCompositeOperation='destination-in';x.drawImage(im,0,0,160,160);
 x.globalCompositeOperation='source-atop';x.fillStyle='hsla('+hb+',100%,60%,0.22)';x.fillRect(0,0,160,160);
 SEN_CACHE[k]=c;return c;}
function clamp(x,a,b){return x<a?a:x>b?b:x;}
function rnd(a,b){return a+Math.random()*(b-a);}
function pick(a){return a[(Math.random()*a.length)|0];}
function hsl(h,l,a){return 'hsla('+(((h%360)+360)%360).toFixed(0)+',100%,'+(l==null?65:l)+'%,'+(a==null?1:a)+')';}
function fit(im){try{var c=document.createElement('canvas'),x,d,i,j,x0=96,y0=96,x1=-1,y1=-1;c.width=c.height=96;x=c.getContext('2d');x.drawImage(im,0,0,96,96);d=x.getImageData(0,0,96,96).data;
 for(j=0;j<96;j++)for(i=0;i<96;i++)if(d[(j*96+i)*4+3]>24){if(i<x0)x0=i;if(i>x1)x1=i;if(j<y0)y0=j;if(j>y1)y1=j;}
 if(x1<0)return;var w=x1-x0+1,h=y1-y0+1,sc=Math.min(3,0.88*96/Math.max(w,h)),st=im.style;
 st.width=st.height=(sc*100)+'%';st.left=((0.5-((x0+w/2)/96)*sc)*100)+'%';st.top=((0.5-((y0+h/2)/96)*sc)*100)+'%';}catch(e){}}
function css(){
 if(document.querySelector('style[data-thsfx]'))return;var s=document.createElement('style');s.setAttribute('data-thsfx','1');
 s.textContent='.thsfx{position:fixed;left:0;top:0;right:0;bottom:0;z-index:2147483000;background:rgba(2,4,18,0);transition:background .4s;touch-action:manipulation;-webkit-tap-highlight-color:transparent;user-select:none;overflow:hidden;font-family:"Noto Serif","Palatino Linotype",Georgia,serif}'+
 '.thsfx.on{background:radial-gradient(ellipse at 50% 46%,rgba(30,18,84,.93),rgba(3,2,20,.97) 75%)}'+
 '.thsfx.bad{background:radial-gradient(ellipse at 50% 46%,rgba(70,14,30,.94),rgba(12,2,10,.98) 75%)}'+
 '.thsfx-cv{position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none}'+
 '.thsfx-pet{position:absolute;left:50%;top:46%;width:min(54vw,54vh,400px);aspect-ratio:1/1;transform:translate(-50%,-50%);pointer-events:none;opacity:0}'+
 '.thsfx-pet img{position:absolute;left:0;top:0;width:100%;height:100%;object-fit:contain;-webkit-user-drag:none;image-rendering:auto}'+
 '.thsfx-fl{position:absolute;left:0;top:0;right:0;bottom:0;background:#fff;opacity:0;pointer-events:none}'+
 '.thsfx-tx{position:absolute;left:0;right:0;top:calc(46% + min(30vw,30vh,230px));text-align:center;pointer-events:none;opacity:0;transform:translateY(12px) scale(.9);transition:opacity .5s,transform .5s cubic-bezier(.2,1.4,.4,1)}'+
 '.thsfx-tx.show{opacity:1;transform:none}'+
 '.thsfx-tx h2{margin:0;display:inline-block;font-size:clamp(22px,5.4vw,40px);font-weight:900;letter-spacing:.04em;background:linear-gradient(90deg,#ff6b6b,#ffd23a,#7dffa8,#7be0ff,#c9a8ff,#ff7bd6);-webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-fill-color:transparent;filter:drop-shadow(0 0 10px rgba(255,255,255,.55)) drop-shadow(0 2px 0 rgba(0,0,0,.5))}'+
 '.thsfx-tx.bad h2{background:none;-webkit-text-fill-color:#ffc9c9;color:#ffc9c9;filter:drop-shadow(0 0 12px #e0304a) drop-shadow(0 2px 0 #3a0010)}'+
 '.thsfx-tx p{margin:8px 0 0;font-size:clamp(15px,3.4vw,24px);font-weight:700;color:#eaf1ff;text-shadow:0 1px 2px #000,0 0 6px #000}'+
 '.thsfx-tx small{display:block;margin-top:14px;font-size:clamp(12px,2.6vw,16px);color:#b6a8f0;opacity:0;transition:opacity .6s}'+
 '.thsfx.rdy .thsfx-tx small{opacity:.85}'+
 '@keyframes thsfxShake{0%{transform:translate(0,0)}20%{transform:translate(-12px,5px)}40%{transform:translate(10px,-6px)}60%{transform:translate(-8px,-4px)}80%{transform:translate(6px,4px)}100%{transform:translate(0,0)}}'+
 '.thsfx.shake{animation:thsfxShake .6s linear}';
 document.head.appendChild(s);}
/* ---------- âm thanh WebAudio ---------- */
function ac(){if(!CF.sound)return null;try{if(!AC){var C=root.AudioContext||root.webkitAudioContext;if(C)AC=new C();}if(AC&&AC.state==='suspended')AC.resume();}catch(e){AC=null;}return AC;}
function blip(f1,f2,dur,type,vol,delay){var a=ac();if(!a)return;try{var o=a.createOscillator(),g=a.createGain(),t=a.currentTime+(delay||0);
 o.type=type||'sine';o.frequency.setValueAtTime(f1,t);o.frequency.exponentialRampToValueAtTime(Math.max(30,f2),t+dur);
 g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(vol||0.05,t+dur*0.15);g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
 o.connect(g);g.connect(a.destination);o.start(t);o.stop(t+dur+0.05);}catch(e){}}
function noise(dur,vol,hp){var a=ac();if(!a)return;try{var n=Math.floor(a.sampleRate*dur),b=a.createBuffer(1,n,a.sampleRate),d=b.getChannelData(0),i;
 for(i=0;i<n;i++)d[i]=(Math.random()*2-1)*(1-i/n);
 var s=a.createBufferSource(),f=a.createBiquadFilter(),g=a.createGain();s.buffer=b;f.type='highpass';f.frequency.value=hp||800;g.gain.value=vol||0.12;s.connect(f);f.connect(g);g.connect(a.destination);s.start();}catch(e){}}
function sndOk(){if(root.TTGSFX&&TTGSFX.play('evo-ok',{rate:1.12}))return;noise(0.5,0.14,1200);[523,659,784,1047,1319,1568].forEach(function(f,i){blip(f,f*1.01,0.8,'triangle',0.06,i*0.08);});}
function sndBad(){if(root.TTGSFX&&TTGSFX.play('evo-bad',{rate:.85}))return;noise(0.7,0.2,200);blip(200,40,0.9,'sawtooth',0.09);blip(120,35,1.0,'square',0.05,0.05);}
/* ---------- vẽ quả trứng (toạ độ cục bộ, w/h = nửa rộng/nửa cao) ---------- */
function eggPath(g,w,h){var i,a,x,y;g.beginPath();for(i=0;i<=48;i++){a=i/48*Math.PI*2;x=Math.sin(a)*w*(1-0.2*Math.cos(a));y=-Math.cos(a)*h;if(i)g.lineTo(x,y);else g.moveTo(x,y);}g.closePath();}
/* o: {x,y,sc,rot,hue,crack(0..1),w,h,part(0 cả quả|1 nửa trên|2 nửa dưới),dx,dy,r2,al,speck,cracks} */
function drawEgg(g,o){
 var w=o.w,h=o.h,i,j,c,n,gr;
 g.save();g.globalAlpha=o.al==null?1:o.al;g.translate(o.x,o.y);g.rotate(o.rot||0);g.scale(o.sc,o.sc);
 if(o.part){g.translate(o.dx||0,o.dy||0);g.rotate(o.r2||0);
  var zz=[[-1.3*w,.02*h],[-.6*w,-.1*h],[-.2*w,.1*h],[.2*w,-.08*h],[.6*w,.1*h],[1.3*w,0]],f=o.part===1?-2*h:2*h;
  g.beginPath();g.moveTo(-1.3*w,f);for(i=0;i<zz.length;i++)g.lineTo(zz[i][0],zz[i][1]);g.lineTo(1.3*w,f);g.closePath();g.clip();}
 var IM=o.img&&o.img.complete&&o.img.naturalWidth?o.img:null;
 if(IM){var sz=h*2.3;if(o.wh>0.001){var tc=WT||(WT=document.createElement('canvas'));tc.width=tc.height=256;var tg=tc.getContext('2d');tg.clearRect(0,0,256,256);tg.drawImage(IM,0,0,256,256);tg.globalCompositeOperation='source-atop';tg.fillStyle='rgba(255,255,255,'+o.wh.toFixed(3)+')';tg.fillRect(0,0,256,256);g.drawImage(tc,-sz/2,-sz/2,sz,sz);}else g.drawImage(IM,-sz/2,-sz/2,sz,sz);
  if(o.red>0){g.save();eggPath(g,w,h);g.clip();g.globalCompositeOperation='source-atop';g.fillStyle='rgba(255,40,40,'+(0.55*o.red).toFixed(2)+')';g.fillRect(-2*h,-2*h,4*h,4*h);g.restore();}}
 else{
 eggPath(g,w,h);
 gr=g.createRadialGradient(-w*.3,-h*.35,w*.1,0,0,h*1.15);
 gr.addColorStop(0,hsl(o.hue,92,.9?90:90));gr.addColorStop(0.55,hsl(o.hue+30,85,68));gr.addColorStop(1,hsl(o.hue+80,75,40));
 g.fillStyle=gr;g.fill();if(o.wh>0){g.fillStyle='rgba(255,255,255,'+o.wh.toFixed(3)+')';g.fill();}}
 g.save();eggPath(g,w,h);g.clip();
 if(!IM)for(i=0;i<o.speck.length;i++){c=o.speck[i];g.fillStyle=hsl(o.hue+c.h,95,88,0.6);g.beginPath();g.arc(c.x*w,c.y*h,c.r*w,0,Math.PI*2);g.fill();}
 if(o.crack>0){
  for(i=0;i<o.cracks.length;i++){c=o.cracks[i];n=Math.min(c.length,Math.ceil(c.length*o.crack));
   g.lineJoin='round';g.lineCap='round';
   g.strokeStyle='rgba(30,10,40,.85)';g.lineWidth=2.4;g.beginPath();g.moveTo(0,0);for(j=0;j<n;j++)g.lineTo(c[j][0]*w,c[j][1]*h);g.stroke();
   g.globalCompositeOperation='lighter';g.strokeStyle=hsl(o.hue+40,85,70,0.35+0.6*o.crack);g.lineWidth=4.5;g.beginPath();g.moveTo(0,0);for(j=0;j<n;j++)g.lineTo(c[j][0]*w,c[j][1]*h);g.stroke();
   g.globalCompositeOperation='source-over';}
 }
 g.restore();
 if(!IM){eggPath(g,w,h);g.strokeStyle=hsl(o.hue,80,32,0.85);g.lineWidth=2;g.stroke();}
 g.restore();
}
function makeSpeck(){var a=[],i,r,t;for(i=0;i<13;i++){r=Math.sqrt(Math.random())*0.78;t=rnd(0,Math.PI*2);a.push({x:Math.cos(t)*r*0.8,y:Math.sin(t)*r,r:rnd(0.05,0.12),h:rnd(-60,60)});}return a;}
function makeCracks(){var a=[],k,j,a0,ang,r,p;for(k=0;k<3;k++){a0=k*2.1+rnd(-0.5,0.5);p=[];for(j=0;j<7;j++){r=0.14+j*0.15;ang=a0+rnd(-0.35,0.35);p.push([Math.cos(ang)*r,Math.sin(ang)*r]);}a.push(p);}return a;}
/* ---------- chạy hiệu ứng ---------- */
function play(o,done){try{if(root.TTGSFX)TTGSFX.play('evo-charge',{rate:.75});}catch(e){}
 if(!document||!document.body){if(done)done();return;}
 if(ST)stop();css();o=o||{};
 var ok=!!o.ok,mau=Math.max(1,Math.min(5,o.mau|0||1)),mono=mau<5,base=MAU[mau]==null?0:MAU[mau],sp=mono?0.1:1;senLoad();
 var el=document.createElement('div');el.className='thsfx';
 el.innerHTML='<canvas class="thsfx-cv"></canvas><div class="thsfx-pet"><img class="a" alt="" draggable="false"></div><div class="thsfx-fl"></div><div class="thsfx-tx"><h2></h2><p></p><small>Chạm để đóng</small></div>';
 document.body.appendChild(el);
 var cv=el.querySelector('canvas'),g=cv.getContext('2d'),pet=el.querySelector('.thsfx-pet'),ia=el.querySelector('img.a'),fl=el.querySelector('.thsfx-fl'),tx=el.querySelector('.thsfx-tx'),
  h2=tx.querySelector('h2'),pp=tx.querySelector('p'),W=1,H=1,dpr=Math.min(2,root.devicePixelRatio||1),cx=0,cy=0,R=100;
 function size(){W=root.innerWidth||800;H=root.innerHeight||600;cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);g.setTransform(dpr,0,0,dpr,0,0);cx=W/2;cy=H*0.46;R=Math.min(W*0.54,H*0.54,400)/2;}
 size();
 ia.onload=function(){fit(this);};
 ia.src=o.before||'';
 if(root.TTGBT&&o.thu)TTGBT.phu(ia,o.thu);   /* Prismatic/Both: lấp lánh theo thú trong hiệu ứng */
 var EGG=null;if(o.egg){EGG=new Image();EGG.src=o.egg;}
 var S={el:el,ok:ok,done:done,t0:0,last:0,raf:0,acc:0,nextChirp:300,nextTick:2600,swapped:false,skipped:false,ready:false,text:false,end:false,resize:size,
  streaks:[],sparks:[],rings:[],shards:[],speck:makeSpeck(),cracks:makeCracks(),crackSnd:0,eggSc:1,eggHue:0};
 ST=S;
 var after=o.after||o.before||'';
 if(ok&&after&&after!==o.before){var pre=new Image();pre.src=after;}
 requestAnimationFrame(function(){el.classList.add('on');});
 function spawnStreak(p){S.streaks.push({a:rnd(0,Math.PI*2),r:Math.max(W,H)*rnd(0.55,0.8),v:rnd(0.25,0.5),ac:rnd(0.0016,0.0034)*(0.6+p),h:mono?base+rnd(-18,18):rnd(0,360),w:rnd(1.2,3)});}
 function burst(n,hf,sp,life,grav,r0,light){for(var i=0;i<n;i++){var a=rnd(0,Math.PI*2),v=rnd(sp*0.25,sp);S.sparks.push({x:cx+Math.cos(a)*(r0||0),y:cy+Math.sin(a)*(r0||0),vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:rnd(life*0.6,life),m:0,h:hf(),li:light||65,s:rnd(1.5,5),g:grav||0});}}
 function ring(h,w,sp){S.rings.push({r:R*0.3,v:sp,h:h,w:w,l:0,m:1000});}
 function chirp(p){var f=450+p*1400+rnd(-60,60);blip(f,f*rnd(1.5,2.1),0.09,'sine',0.035+p*0.03);}
 function rainHue(){return mono?base+rnd(-25,25):rnd(0,360);}
 function frame(now){
  if(S.end)return;if(!S.t0){S.t0=now;S.last=now;}
  var t=now-S.t0,dt=Math.min(48,now-S.last);S.last=now;
  g.clearRect(0,0,W,H);
  var hue=mono?base:(t/5)%360,i,s,q,k;
  var pp0=clamp((t-1000)/(CF.shrink-1000),0,1),e=pp0*pp0*(3-2*pp0);
  var qq=t>=CF.shrink?clamp((t-CF.shrink)/(CF.flash-CF.shrink),0,1):0;
  var chargeP=clamp((t-300)/(CF.flash-300),0,1);
  /* ---- trước lóe: thu nhỏ -> trứng ---- */
  if(t<CF.flash){
   var op=clamp(t/400,0,1)*(1-clamp((t-CF.fade)/(CF.shrink-CF.fade),0,1));
   var sc=1-0.72*e,sh=(1-e)*3,pw=clamp(t/1500,0,1);pw=pw*pw*(3-2*pw);
   pet.style.opacity=op.toFixed(3);
   pet.style.transform='translate(calc(-50% + '+rnd(-sh,sh).toFixed(1)+'px),calc(-50% + '+rnd(-sh,sh).toFixed(1)+'px)) scale('+sc.toFixed(3)+')';
   pet.style.filter='brightness('+(1+pw*9).toFixed(2)+') drop-shadow(0 0 '+(8+e*34).toFixed(0)+'px '+hsl(hue,65,0.9)+') drop-shadow(0 0 '+(4+e*18).toFixed(0)+'px '+hsl(hue+120*sp,65,0.7)+')';
   var gl=g.createRadialGradient(cx,cy,R*0.15,cx,cy,R*(1.1+chargeP*1.7));gl.addColorStop(0,hsl(hue,75,0.12+chargeP*0.4));gl.addColorStop(0.5,hsl(hue+90*sp,70,0.05+chargeP*0.18));gl.addColorStop(1,hsl(hue+180*sp,70,0));
   g.fillStyle=gl;g.fillRect(0,0,W,H);
   /* vòng pháp trận nhiều màu */
   g.save();g.translate(cx,cy);g.setLineDash([10,8]);g.lineWidth=2;g.strokeStyle=hsl(hue,70,0.2+chargeP*0.55);g.rotate(t/1400);g.beginPath();g.arc(0,0,R*(1.2-0.3*e),0,Math.PI*2);g.stroke();
   g.setLineDash([3,12]);g.strokeStyle=hsl(hue+150*sp,70,0.15+chargeP*0.45);g.rotate(-t/700);g.beginPath();g.arc(0,0,R*(1.5-0.4*e),0,Math.PI*2);g.stroke();g.restore();
   /* 8 bông sen xoay xoắn vào tâm, nở dần theo tiến độ (búp -> nở rộ); màu theo lần tái sinh */
   var bloomP=clamp((t-300)/2300,0,1),fastS=clamp((t-2600)/(CF.flash-2600),0,1),lotAng=t*0.0006+26*fastS*fastS,fr=Math.min(5,Math.floor(chargeP*6)),sz=R*(0.30+0.12*chargeP)*1.6;
   for(i=0;i<8;i++){var ang=lotAng+i*Math.PI/4,rad=R*(1.8-0.65*fastS)+Math.sin(t/200+i)*R*0.05,ox=cx+Math.cos(ang)*rad,oy=cy+Math.sin(ang)*rad*0.8,
     lh=t/5+i*45,sw=null;
    g.save();g.globalCompositeOperation='lighter';
    var og=g.createRadialGradient(ox,oy,0,ox,oy,sz*0.7);og.addColorStop(0,hsl(lh,70,0.55*(0.4+chargeP*0.6)));og.addColorStop(1,hsl(lh,70,0));g.fillStyle=og;g.beginPath();g.arc(ox,oy,sz*0.7,0,Math.PI*2);g.fill();g.restore();
    if(!(root.TTGSEN&&TTGSEN.blit&&TTGSEN.blit(g,5,bloomP*5,ox,oy,sz*1.7,clamp(t/500,0,1)))){sw=senTint(fr,lh);if(sw){g.save();g.globalAlpha=clamp(t/500,0,1);g.drawImage(sw,ox-sz/2,oy-sz/2,sz,sz);g.restore();}}}
   if(t>300){S.acc+=dt*(0.02+0.12*chargeP*chargeP);while(S.acc>=1){S.acc-=1;spawnStreak(chargeP);}
    if(t>=S.nextChirp&&t<CF.shrink){chirp(pp0);S.nextChirp=t+300-235*pp0;}}
   /* QUẢ TRỨNG */
   var ea=clamp((t-1700)/500,0,1),gw=clamp((t-1800)/1700,0,1),ew=1-clamp((t-3400)/900,0,1);gw=gw*gw*(3-2*gw);ew=ew*ew*(3-2*ew);
   if(ea>0){
    var failRed=!ok&&qq>0.55,hE=failRed?(Math.random()<0.85?355:hue):hue,
     rot=Math.sin(t/(130-85*qq))*0.15*qq,jit=qq*qq*(ok?3:7),
     esc=(0.16+0.84*gw)*(1+0.12*qq*qq)*(1+0.03*Math.sin(t/190));
    S.eggSc=esc;S.eggHue=hE;
    var eg=g.createRadialGradient(cx,cy,R*0.1,cx,cy,R*(0.8+1.5*qq));eg.addColorStop(0,hsl(hE,75,(0.18+0.5*qq)*ea));eg.addColorStop(1,hsl(hE+60,75,0));
    g.save();g.globalCompositeOperation='lighter';g.fillStyle=eg;g.fillRect(0,0,W,H);g.restore();
    drawEgg(g,{x:cx+rnd(-jit,jit),y:cy+rnd(-jit,jit),sc:esc,rot:rot,hue:hE,crack:clamp((qq-0.6)/0.4,0,1)*(ea>=1?1:0),wh:ew,w:R*0.37,h:R*0.5,part:0,al:ea,speck:S.speck,cracks:S.cracks,img:EGG,red:failRed?clamp((qq-0.55)/0.45,0,1):0});
    if(qq>0&&t>=S.nextTick){blip(160+qq*260,120+qq*200,0.07,'square',0.04+qq*0.04);S.nextTick=t+300-190*qq;}
    var cs=qq>0.9?3:qq>0.6?2:qq>0.3?1:0;if(cs>S.crackSnd){S.crackSnd=cs;noise(0.12,0.1,2500);}
   }
  }
  /* ---- lóe sáng ---- */
  if(t>=CF.flashIn&&t<CF.flash)fl.style.opacity=String(clamp((t-CF.flashIn)/(CF.flash-CF.flashIn),0,1));
  if(t>=CF.flash&&!S.swapped){
   S.swapped=true;fl.style.opacity='1';
   if(ok){if(after)ia.src=after;burst(190,rainHue,1.2,1600,0.0004,R*0.1);ring(mono?base:0,5,1.0);ring(mono?base+15:120,3,1.5);ring(mono?base-15:220,3,0.75);ring(mono?base+30:300,2,1.2);sndOk();}
   else{el.classList.add('bad');el.classList.add('shake');
    burst(110,function(){return pick([350,0,15,280,300]);},0.95,1700,0.0012,R*0.1,55);ring(355,4,0.8);ring(20,2,1.1);sndBad();
    for(i=0;i<16;i++){var sa=rnd(0,Math.PI*2),sr=rnd(0.1,0.85),cxl=Math.sin(sa)*sr*R*0.37*S.eggSc,cyl=-Math.cos(sa)*sr*R*0.5*S.eggSc,verts=[],j,bs=rnd(0.12,0.3)*R*0.6,ba=rnd(0,Math.PI*2),dd=Math.atan2(cyl,cxl);
     for(j=0;j<3;j++)verts.push([Math.cos(ba+j*2.1+rnd(-.4,.4))*bs,Math.sin(ba+j*2.1+rnd(-.4,.4))*bs]);
     S.shards.push({x:cx+cxl,y:cy+cyl,vx:Math.cos(dd)*R*rnd(0.0008,0.0024)+rnd(-0.05,0.05),vy:Math.sin(dd)*R*rnd(0.0008,0.0024)-R*0.0008,rot:rnd(0,6),vr:rnd(-0.01,0.01),h:pick([350,0,15,280]),v:verts,m:0,l:1700});}
   }
  }
  if(t>=CF.flash){
   var k1=clamp((t-CF.flash)/(CF.flashEnd-CF.flash),0,1);
   fl.style.opacity=String(1-k1);
   if(ok){
    var kk=clamp((t-CF.flash)/1000,0,1);
    if(kk<1){
     var egp={x:cx,y:cy,sc:S.eggSc,rot:0,hue:S.eggHue,crack:1,w:R*0.37,h:R*0.5,al:1-kk,speck:S.speck,cracks:S.cracks,img:EGG};
     egp.part=1;egp.dx=-kk*R*0.8;egp.dy=-kk*R*0.9+kk*kk*R*1.2;egp.r2=-kk*1.4;drawEgg(g,egp);
     egp.part=2;egp.dx=kk*R*0.7;egp.dy=kk*R*0.2+kk*kk*R*1.6;egp.r2=kk*1.2;drawEgg(g,egp);
     g.save();g.globalCompositeOperation='lighter';var bw=R*0.9*(1-kk*0.7),bg=g.createLinearGradient(cx-bw,0,cx+bw,0);
     bg.addColorStop(0,hsl(hue,80,0));bg.addColorStop(0.5,'rgba(255,255,255,'+(0.75*(1-kk)).toFixed(2)+')');bg.addColorStop(1,hsl(hue+180*sp,80,0));g.fillStyle=bg;g.fillRect(cx-bw,0,bw*2,H);g.restore();}
    var k2=clamp((t-CF.flash-120)/800,0,1),c1=1.70158,sb=1+(c1+1)*Math.pow(k2-1,3)+c1*Math.pow(k2-1,2);
    pet.style.opacity=clamp(k2*2,0,1).toFixed(3);
    pet.style.transform='translate(-50%,-50%) scale('+(0.25+0.75*sb).toFixed(3)+')';
    pet.style.filter='drop-shadow(0 0 '+(14+20*Math.sin(t/240)).toFixed(0)+'px '+hsl(hue,65,0.85)+') drop-shadow(0 0 '+(8+10*Math.sin(t/310)).toFixed(0)+'px '+hsl(hue+140*sp,65,0.6)+')';
    /* tia sáng cầu vồng xoay */
    if(t-CF.flash<2600){var ra=1-(t-CF.flash)/2600,n=16,a0=t/1800,L=Math.max(W,H);g.save();g.translate(cx,cy);g.globalCompositeOperation='lighter';
     for(i=0;i<n;i++){var a=a0+i*Math.PI*2/n;g.fillStyle=hsl((mono?base+(i%2?12:-12):i*360/n+t/12),65,0.24*ra);g.beginPath();g.moveTo(0,0);g.lineTo(Math.cos(a-0.07)*L,Math.sin(a-0.07)*L);g.lineTo(Math.cos(a+0.07)*L,Math.sin(a+0.07)*L);g.closePath();g.fill();}
     g.restore();}
   } else {
    var k3=clamp((t-CF.flash-700)/600,0,1);
    pet.style.opacity=k3.toFixed(3);
    pet.style.transform='translate(-50%,-50%) scale('+(0.92+0.08*k3).toFixed(3)+')';
    pet.style.filter='drop-shadow(0 0 14px rgba(255,70,90,'+(0.7*(1-k3)).toFixed(2)+'))';
   }
  }
  /* ---- chữ kết quả ---- */
  if(t>=CF.textAt&&!S.text){S.text=true;h2.textContent=ok?'TÁI SINH THÀNH CÔNG':'TÁI SINH THẤT BẠI';
   pp.textContent=ok?((o.ten?o.ten+'  ':'')+'V'+(o.from||3)+' → V1'+(o.lan?'  ·  lần '+o.lan+'/'+(o.toiDa||5):'')):((o.ten?o.ten+'  ':'')+'thú vẫn giữ nguyên');
   if(root.TTGBT&&o.thu&&o.thu.bt){pp.textContent=TTGBT.boNhan(pp.textContent);pp.insertAdjacentHTML('beforeend',' '+TTGBT.huyHieu(o.thu.bt,'1.1em'));}tx.classList.toggle('bad',!ok);tx.classList.add('show');}
  if(t>=CF.ready&&!S.ready){S.ready=true;el.classList.add('rdy');}
  if(t>=CF.ready+CF.auto){end();return;}
  /* ---- vẽ hạt ---- */
  g.save();g.globalCompositeOperation='lighter';g.lineCap='round';
  for(i=S.streaks.length-1;i>=0;i--){s=S.streaks[i];s.v+=s.ac*dt;s.r-=s.v*dt;
   if(s.r<R*0.3||t>=CF.flash){if(s.r<R*0.3&&t<CF.flash&&Math.random()<0.5)S.sparks.push({x:cx+Math.cos(s.a)*R*0.3,y:cy+Math.sin(s.a)*R*0.3,vx:rnd(-0.1,0.1),vy:rnd(-0.1,0.1),l:300,m:0,h:s.h,li:70,s:rnd(1.5,3),g:0});S.streaks.splice(i,1);continue;}
   var len=22+s.v*90,x1=cx+Math.cos(s.a)*s.r,y1=cy+Math.sin(s.a)*s.r,x2=cx+Math.cos(s.a)*(s.r+len),y2=cy+Math.sin(s.a)*(s.r+len),
    lg=g.createLinearGradient(x1,y1,x2,y2);lg.addColorStop(0,hsl(s.h,70,1));lg.addColorStop(1,hsl(s.h,70,0));
   g.strokeStyle=lg;g.lineWidth=s.w;g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.stroke();}
  for(i=S.sparks.length-1;i>=0;i--){q=S.sparks[i];q.m+=dt;if(q.m>=q.l){S.sparks.splice(i,1);continue;}
   q.vy+=q.g*dt;q.x+=q.vx*dt;q.y+=q.vy*dt;var al=1-q.m/q.l;g.globalAlpha=al;g.fillStyle=hsl(q.h,q.li,1);g.beginPath();g.arc(q.x,q.y,q.s*(0.5+al*0.5),0,Math.PI*2);g.fill();}
  g.globalAlpha=1;
  for(i=S.rings.length-1;i>=0;i--){q=S.rings[i];q.l+=dt;if(q.l>=q.m){S.rings.splice(i,1);continue;}
   q.r+=q.v*dt*0.55*(1-q.l/q.m*0.6);g.globalAlpha=(1-q.l/q.m);g.strokeStyle=hsl(q.h,70,1);g.lineWidth=q.w*(1-q.l/q.m*0.5);g.beginPath();g.arc(cx,cy,q.r,0,Math.PI*2);g.stroke();}
  g.restore();
  /* mảnh vỏ trứng văng (thất bại) */
  for(i=S.shards.length-1;i>=0;i--){q=S.shards[i];q.m+=dt;if(q.m>=q.l){S.shards.splice(i,1);continue;}
   q.vy+=R*0.0000035*dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.rot+=q.vr*dt;var sa2=1-q.m/q.l;
   g.save();g.globalAlpha=sa2;g.translate(q.x,q.y);g.rotate(q.rot);g.fillStyle=hsl(q.h,45,0.95);g.strokeStyle=hsl(q.h,75,0.95);g.lineWidth=2;
   g.beginPath();g.moveTo(q.v[0][0],q.v[0][1]);g.lineTo(q.v[1][0],q.v[1][1]);g.lineTo(q.v[2][0],q.v[2][1]);g.closePath();g.fill();g.stroke();g.restore();}
  S.raf=requestAnimationFrame(frame);
 }
 function onTap(e){
  if(e&&e.preventDefault)e.preventDefault();
  if(S.ready){end();return;}
  if(!S.swapped&&!S.skipped){S.skipped=true;var t=performance.now()-S.t0;if(t<CF.flashIn)S.t0-=(CF.flashIn-t);}
 }
 el.addEventListener('pointerup',onTap);
 root.addEventListener('resize',size);
 S.raf=requestAnimationFrame(frame);
 return S;
}
function end(){
 var S=ST;if(!S||S.end)return;S.end=true;ST=null;cancelAnimationFrame(S.raf);root.removeEventListener('resize',S.resize);
 var el=S.el;el.style.transition='opacity .3s';el.style.opacity='0';
 setTimeout(function(){if(el.parentNode)el.parentNode.removeChild(el);},320);
 if(S.done){try{S.done();}catch(e){}}}
function stop(){end();}
/* thử với thú đang ra trận (không đổi dữ liệu): TTGTSFX.test(true|false) */
function eggUrl(t){try{var b=root.THU_MOI&&root.THU_MOI.byId&&root.THU_MOI.byId[t.id];if(!b)return '';var n=b.zone==='than'?b.slug:b.zone;return 'game-moi/egg-ts/'+n+'.png';}catch(e){return '';}}
function test(ok,mau){var t=root.TTGTHU&&TTGTHU.getRaTran?TTGTHU.getRaTran():null;if(!t){console.log('[TTGTSFX] chưa có thú ra trận');return false;}
 var ten=TTGTHU.ten?TTGTHU.ten(t):'';if(typeof ten!=='string')ten=t.ten||t.id||'';
 play({thu:t,mau:mau||Math.min(5,(t.taiSinh|0)+1),egg:eggUrl(t),before:TTGTHU.anh(t),after:TTGTHU.anh(Object.assign({},t,{tien:1})),ok:ok!==false,ten:ten,from:Math.min(3,Math.max(1,(t.tien|0)||1)),lan:(t.taiSinh|0)+1,toiDa:5});return true;}
root.TTGTSFX={eggUrl:eggUrl,play:play,stop:stop,busy:function(){return !!ST;},test:test,CF:CF};
})(typeof window!=='undefined'?window:globalThis);
