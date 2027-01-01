/* Ụ pháo Công binh: 4 sao mua bằng bánh răng (lính Công binh hạ địch), mỗi lần lên sao chọn 1 trong 3 kỹ năng */
const UNO_MOC=[0,8,20,80];                 // bánh răng cần cho 1..4 sao
const UNO_CHI=[[900,70,.7],[1600,120,.85],[2600,200,1],[3300,290,1.1]]; // máu, công, đòn/giây
const UNO_MAU=['#ffffff','#4aa8ff','#c77dff','#ffa03a'];
const UNO_KN=[ // kỹ năng khi lên 2, 3, 4 sao: [mã, tên, mô tả]
 [['xuyen','Đạn xuyên','Đạn xuyên tiếp 1 địch phía sau cùng hàng'],['doc','Đạn độc','Đốt 4% máu tối đa mỗi giây trong 3 giây'],['giap','Giáp sắt','+40% máu, +30 giáp và kháng phép']],
 [['no','Đạn nổ','Nổ lan 40% sát thương'],['nhanh','Lên dây nhanh','+30% tốc đánh'],['xuyengiap','Xuyên giáp','Bỏ qua 40% giáp mục tiêu']],
 [['mua','Mưa pháo','Mỗi 8 giây nã mọi địch, 100% công'],['daiphao','Đại pháo','Đại pháo nổ mỗi 4 phát (thay vì 5), choáng 1,5 giây'],['kho','Kho thuốc súng','Bị phá thì nổ lớn 300% công; dựng lại 1 lần với 20% máu']]];
// đạn bay và nổ (tools/cat_unno.py): dải 8 khung 160x160; cỡ vẽ theo 1..4 sao, ô cuối là đại pháo
const UNO_DAN=['dan1','dan2','dan3','dan4','dan4x'].map(n=>{if(typeof Image==='undefined')return null;const i=new Image();i.src='assets/fx/'+n+'.png';return i});
const DAN_CO=[.28,.32,.38,.44,.62],NO_CO=[.3,.4,.46,.48,1],DAN_BAY=220;
const UNO_CAO=[78,94,110,126]; // chiều cao ụ trong khung 224x176
const unoCo_=c=>.95+c*.08; // cỡ ụ trên sân
function unoBan(c,x,y,X,Y,d=DAN_BAY){add_fx('dan',d,{c,x,y,X,Y})}
function unoBum(c,X,Y,tre=0){fx.push({k:'danno',c,x:X,y:Y,d:420,t:performance.now()+tre})}
function veDan(g,f,q){
  const im=UNO_DAN[f.c];if(!im||!ok(im))return;g.imageSmoothingEnabled=false;
  if(f.k==='dan'){const dx=f.X-f.x,dy=f.Y-f.y,z=DAN_CO[f.c];g.translate(f.x+dx*q,f.y+dy*q);g.rotate(Math.atan2(dy,dx));if(dx<0)g.scale(1,-1);
    g.drawImage(im,(performance.now()/70&3)*160,0,160,160,-130*z,-80*z,160*z,160*z)}
  else{const z=NO_CO[f.c];g.drawImage(im,(4+Math.min(3,q*4|0))*160,0,160,160,f.x-80*z,f.y-80*z,160*z,160*z)}
}
// hiệu ứng kỹ năng: hàng 0 độc, 1 giáp sắt, 2 mưa pháo, 3 kho thuốc súng nổ
const UNO_FX=(()=>{if(typeof Image==='undefined')return null;const i=new Image();i.src='assets/fx/unofx.png';return i})();
function veO(g,hang,khung,x,y,z,ax=80,ay=80){if(!UNO_FX||!ok(UNO_FX))return;g.imageSmoothingEnabled=false;g.drawImage(UNO_FX,khung*160,hang*160,160,160,x-ax*z,y-ay*z,160*z,160*z)}
function veMua(g,f,q){ // 2 khung rơi thẳng, 2 khung chạm đất
  if(q<.55){const k=(performance.now()/90|0)%2,p=q/.55,[ax,ay]=k?[80,96]:[81,68];veO(g,2,k,f.x,f.y-150*(1-p)-12,.4,ax,ay)}
  else veO(g,2,q<.78?2:3,f.x,f.y+4,.45,80,139);
}
// trên đầu quân: đám độc khi đang trúng; vòm giáp dựng lên lúc đầu trận
function veUnoTren(g,u,x,y,now){
  if(u.chay?.t>0){g.globalAlpha=.85;veO(g,0,(now/140|0)%4,x,y-22,.26);g.globalAlpha=1}
  if(unoCo(u,'giap')&&u.age<1.2)veO(g,1,Math.min(3,u.age/.3|0),x,y-26,.55*unoCo_(u.cap),80,80);
}
// ảnh ụ pháo thu nhỏ theo cấp cho bảng sát thương: [rộng, cao, x, y] của dải 8 khung
const unoIcon=c=>{const[w,h,x,y]=[[372,36,-15,-18],[317,31,-11,-13],[265,26,-8,-8],[242,24,-7,-6]][c];
  return`background-image:url(assets/units/quai/unno${c?c+1:''}.png);background-size:${w}px ${h}px;background-position:${x}px ${y}px`};
const unoAnh=ma=>`assets/ui/unokn/${ma}.png`;
// miệng nòng
const unoNong=(u,dir)=>[u.x+dir*30,u.y-UNO_CAO[u.cap]*.5*unoCo_(u.cap)*.5];
const unoSao=p=>UNO_MOC.filter(x=>(p?.rang||0)>=x).length-1; // 0..3
const unoCo=(u,k)=>!!u.kn?.includes(k);
const unoTen=(c,n)=>UNO_KN[c][n][1];

function turret(side,p){
  const cap=unoSao(p),[hp,atk,tocDo]=UNO_CHI[cap],ds=p.unoKN||(p.unoKN=[]);
  if(p!==G.me)while(ds.length<cap)ds.push(R(3)); // máy chọn ngẫu nhiên
  const kn=ds.slice(0,cap).map((n,c)=>UNO_KN[c][n][0]);
  const u={k:KEY.unno,h:UNO_CAO[cap]*.5*unoCo_(cap),t:0,s:0,side,summon:true,unno:true,cap,kn,hp,max:hp,atk,range:320,cd:0,as:1/tocDo,arm:30,mr:30,mana:0,maxMana:0,spd:0,n:0,shield:0,stun:0,hide:0,hit:0,age:0,haste:0,hasteT:0,shred:0,tauntT:0,lock:0,mark:0,tr:[],T:{},items:[],stat:{p:0,m:0,taken:0,heal:0},x:side?690-cap*8:290+cap*8,y:256};
  u.x0=u.x;u.y0=u.y;
  if(unoCo(u,'giap')){u.max=u.hp*=1.4;u.arm+=30;u.mr+=30}
  if(unoCo(u,'nhanh'))u.as/=1.3;
  if(unoCo(u,'xuyengiap'))u.xg=.4;
  if(unoCo(u,'kho'))u.revive=.2;
  return u;
}
// ụ đứng yên một chỗ: chiêu hất, kéo không dời được (vẫn choáng, mất máu)
function unoGhim(S){for(const u of S)if(u.unno){u.x=u.gx=u.x0;u.y=u.gy=u.y0}}
// gọi khi a vừa hạ v
function unoRang(a,v){
  const p=a.owner;
  if(p&&!v.summon&&a.tr.includes('congbinh')&&a.T.congbinh>1)p.rang=Math.min(UNO_MOC[3],(p.rang||0)+1);
}
const unoVung=(u,e,rx,ry)=>foesOf(u).filter(w=>Math.abs(w.x-e.x)<rx&&Math.abs(w.y-e.y)<ry);
const unoDot=(u,w)=>{if(unoCo(u,'doc'))w.chay={src:u,t:3,tick:.5}};
// phát bắn của ụ pháo, thay cho sát thương đòn thường
function unoDanh(u,e,dmg){
  const dir=e.x>=u.x?1:-1,[mx0,my0]=unoNong(u,dir);
  if(u.cap===3&&u.n%(unoCo(u,'daiphao')?4:5)===0){ // đại pháo
    const choang=unoCo(u,'daiphao')?1.5:1;unoBan(4,mx0,my0,e.x,e.y-14);unoBum(4,e.x,e.y-34,DAN_BAY);G.shake=G.q?G.shake:performance.now();
    for(const w of unoVung(u,e,90,50)){damage(u,w,dmg*3);w.stun=Math.max(w.stun,choang);unoDot(u,w)}
    return;
  }
  const dich=[e];
  if(u.cap===3){ // cam: mỗi hàng khác thêm 1 mục tiêu gần nhất
    for(const w of foesOf(u).sort((a,b)=>Math.abs(a.x-u.x)-Math.abs(b.x-u.x)))
      if(dich.length<3&&dich.every(d=>Math.abs(d.y-w.y)>=20))dich.push(w);
  }
  if(unoCo(u,'xuyen')){const w=foesOf(u).filter(w=>!dich.includes(w)&&(w.x-e.x)*dir>0&&Math.abs(w.y-e.y)<20).sort((a,b)=>(a.x-b.x)*dir)[0];if(w)dich.push(w)}
  const lan=u.cap===3?.6:unoCo(u,'no')?.4:0;
  for(const d of dich){
    unoBan(u.cap,mx0,my0,d.x,d.y-14);unoBum(u.cap,d.x,d.y-16,DAN_BAY);
    damage(u,d,dmg);unoDot(u,d);
    if(lan){for(const w of unoVung(u,d,60,40))if(!dich.includes(w))damage(u,w,dmg*lan)}
  }
}
// mỗi khung hình, cho mọi quân: cháy do đạn độc, mưa pháo
function unoBuoc(u,dt){
  const c=u.chay;
  if(c&&c.t>0){c.t-=dt;if((c.tick-=dt)<=0){c.tick+=.5;damage(c.src,u,u.max*.02,'m')}}
  if(u.hp>0&&unoCo(u,'mua')&&(u.muaT=(u.muaT||0)+dt)>=8){u.muaT=0;
    for(const w of foesOf(u)){fx.push({k:'mua',x:w.x,y:w.y,d:700,t:performance.now()+Math.random()*250});damage(u,w,u.atk)}}
}
// ụ bị phá (kể cả lần sẽ được dựng lại)
function unoVo(u){
  if(!unoCo(u,'kho'))return;
  fx.push({k:'kho',x:u.x,y:u.y,d:650,t:performance.now()});for(const w of unoVung(u,u,200,90))damage(u,w,u.atk*3);
}

/* ---- Giao diện ---- */
function unoVe(){ // bảng chọn kỹ năng, chỉ hiện lúc chuẩn bị khi không có bảng khác
  const p=G.me,c=(p.unoKN||[]).length,hien=G.phase==='prep'&&!G.loiPick&&!G.pick&&!G.cho&&c<unoSao(p),e=$('uno');
  G.unoPick=hien;e.hidden=!hien;if(!hien)return;
  if(G.unoGio!==c){G.unoGio=c;G.time+=15;G.prepMax+=15}
  const mau=UNO_MAU[c+1];
  e.innerHTML=`<h3 style="color:${mau}">Ụ pháo lên ${c+2} sao: chọn 1 kỹ năng</h3><div>${UNO_KN[c].map(([ma,ten,mota],n)=>`<button data-kn="${n}" style="border-color:${mau}"><img src="${unoAnh(ma)}" alt=""><b style="color:${mau}">${ten}</b><span>${mota}</span></button>`).join('')}</div>`;
}
function unoChon(n){
  const p=G.me,ds=p.unoKN||(p.unoKN=[]),c=ds.length;
  if(G.phase!=='prep'||c>=unoSao(p))return;
  ds.push(n);sfx('up');note('Ụ pháo: '+unoTen(c,n));ui();
}
function unoHetGio(){const p=G.me,ds=p.unoKN||(p.unoKN=[]);while(ds.length<unoSao(p))ds.push(0);G.unoPick=false;$('uno').hidden=true}
function unoInfo(p){ // thẻ tộc Công binh và bảng khi chạm icon bánh răng
  const cap=unoSao(p),ke=UNO_MOC[cap+1],[hp,atk,td]=UNO_CHI[cap],ds=(p.unoKN||[]).slice(0,cap);
  return`<p style="color:${UNO_MAU[cap]}">Ụ pháo ${cap+1} sao · Bánh răng ${p.rang||0}${ke?'/'+ke:' (tối đa)'}</p><p>${hp} máu · ${atk} công · ${String(td).replace('.',',')} phát/giây</p>`+
    ds.map((n,c)=>{const[ma,ten,mota]=UNO_KN[c][n];return`<div class="kn"><img src="${unoAnh(ma)}" alt=""><span><b style="color:${UNO_MAU[c+1]}">${ten}</b><br>${mota}</span></div>`}).join('');
}
// icon + số thay cho chữ "Bánh răng", "Thịt": mình bên trái, đối thủ bên phải; chạm để xem
const DEM_ANH=['congbinh',  'anthit'];
const demCo=q=>q&&!q.pve&&(q.toc===1||(q.toc===0&&(q.rang>0||tiers(field(q)).congbinh>1)));
// icon của địch chỉ hiện khi trận đã bắt đầu, địch đã sang tới nơi
const demDich=()=>G.phase==='fight'&&G.intro<=0&&(!G.view||G.view===G.foe);
const demNguoi=i=>i?G.foe:G.me;
function demVe(){
  for(const i of[0,1]){const q=demNguoi(i),e=$('dem'+i),co=!!demCo(q)&&(!i||demDich());e.hidden=!co;if(!co){e.dataset.k='';continue}
    const t=q.toc,so=t?q.thit||0:q.rang||0,mau=t?'#ff9d8a':UNO_MAU[unoSao(q)],k=t+':'+so+':'+mau;
    if(e.dataset.k!==k){e.dataset.k=k;e.innerHTML=`<img src="assets/ui/toc/${DEM_ANH[t]}.png" alt="${t?'Thịt':'Bánh răng'}"><span style="color:${mau}">${so}</span>`}}
}
function demMo(i){
  const q=demNguoi(i);if(!demCo(q))return;
  const t=tiers(field(q)),ai=i?q.name:'Bạn';
  openCard(q.toc===1?`<h3>Thịt: ${ai}</h3>${thitInfo(q,t.anthit)}<p><small>Quân Ăn thịt hạ địch được 1 miếng, tối đa 50.</small></p>`
    :`<h3>Bánh răng: ${ai}</h3>${unoInfo(q)}<p><small>Đủ 3 Công binh, lính Công binh hạ 1 địch được 1 bánh răng. Mốc 8, 20, 80 lên 2, 3, 4 sao.</small></p>`,i?430:300,250);
}
document.head.insertAdjacentHTML('beforeend',`<style>
#uno{position:absolute;left:256px;top:70px;width:455px;z-index:9;text-align:center;background:#140d1cf2;border:2px solid #d9a85c;padding:6px;font:15px/15px VT323,monospace;color:#fff}
#uno[hidden]{display:none}#uno h3{font:19px/20px VT323,monospace;margin:0 0 5px}#uno div{display:flex;gap:6px}
#uno button{flex:1;display:flex;flex-direction:column;align-items:center;gap:6px;padding:8px 5px;min-height:96px;color:#fff;font:inherit;background:#2a1d33;border:2px solid;cursor:pointer}
#uno img{width:52px;height:52px;image-rendering:pixelated}#uno b{font-size:18px}
#game .dem{top:58px;z-index:5;display:flex;align-items:center;gap:3px;height:22px;padding:0 7px 0 5px;background:#140d1cd9;border:1px solid #d9a85c;border-radius:4px;color:#fff;font:bold 12px/20px sans-serif;cursor:pointer}
#game .dem[hidden]{display:none}.dem img{width:17px;height:17px;image-rendering:pixelated}
#card .kn{display:flex;align-items:center;gap:6px;margin-top:4px}#card .kn img{width:30px;height:30px;flex:none;image-rendering:pixelated}#uno button:active{transform:scale(.94);filter:brightness(1.3)}
</style>`);
$('pick').insertAdjacentHTML('afterend','<div id="uno" hidden></div>');
$('uno').onclick=e=>{const b=e.target.closest('[data-kn]');if(G&&b)unoChon(+b.dataset.kn)};
$('uno').onpointerdown=e=>e.stopPropagation();
$('uno').insertAdjacentHTML('afterend','<button class="dem" id="dem0" style="left:304px" hidden></button><button class="dem" id="dem1" style="left:560px" hidden></button>');
for(const i of[0,1]){$('dem'+i).onclick=()=>{if(G)demMo(i)};$('dem'+i).onpointerdown=e=>e.stopPropagation()}
