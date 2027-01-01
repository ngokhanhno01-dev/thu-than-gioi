/* Ụ pháo Công binh: 4 sao mua bằng bánh răng (lính Công binh hạ địch), mỗi lần lên sao chọn 1 trong 3 kỹ năng */
const UNO_MOC=[0,8,20,40];                 // bánh răng cần cho 1..4 sao
const UNO_CHI=[[900,70,.7],[1600,120,.85],[2600,200,1],[5000,450,1.4]]; // máu, công, đòn/giây
const UNO_MAU=['#ffffff','#4aa8ff','#c77dff','#ffa03a'];
const UNO_KN=[ // kỹ năng khi lên 2, 3, 4 sao: [mã, tên, mô tả]
 [['xuyen','Đạn xuyên','Đạn xuyên tiếp 1 địch phía sau cùng hàng'],['doc','Đạn độc','Đốt 4% máu tối đa mỗi giây trong 3 giây'],['giap','Giáp sắt','+40% máu, +30 giáp và kháng phép']],
 [['no','Đạn nổ','Nổ lan 40% sát thương'],['nhanh','Lên dây nhanh','+35% tốc đánh'],['xuyengiap','Xuyên giáp','Bỏ qua 40% giáp mục tiêu']],
 [['mua','Mưa pháo','Mỗi 8 giây nã mọi địch, 100% công'],['daiphao','Đại pháo','Đại pháo nổ mỗi 3 phát (thay vì 5), choáng 1,5 giây'],['kho','Kho thuốc súng','Bị phá thì nổ lớn 400% công; dựng lại 1 lần với 50% máu']]];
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
  if(unoCo(u,'nhanh'))u.as/=1.35;
  if(unoCo(u,'xuyengiap'))u.xg=.4;
  if(unoCo(u,'kho'))u.revive=.5;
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
  if(u.cap===3&&u.n%(unoCo(u,'daiphao')?3:5)===0){ // đại pháo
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
    for(const w of foesOf(u)){unoBan(3,w.x-30,w.y-150,w.x,w.y-12,350);unoBum(3,w.x,w.y-14,350);damage(u,w,u.atk)}}
}
// ụ bị phá (kể cả lần sẽ được dựng lại)
function unoVo(u){
  if(!unoCo(u,'kho'))return;
  unoBum(4,u.x,u.y-34);for(const w of unoVung(u,u,200,90))damage(u,w,u.atk*4);
}

/* ---- Giao diện ---- */
function unoVe(){ // bảng chọn kỹ năng, chỉ hiện lúc chuẩn bị khi không có bảng khác
  const p=G.me,c=(p.unoKN||[]).length,hien=G.phase==='prep'&&!G.loiPick&&!G.pick&&!G.cho&&c<unoSao(p),e=$('uno');
  G.unoPick=hien;e.hidden=!hien;if(!hien)return;
  if(G.unoGio!==c){G.unoGio=c;G.time+=15;G.prepMax+=15}
  const mau=UNO_MAU[c+1];
  e.innerHTML=`<h3 style="color:${mau}">Ụ pháo lên ${c+2} sao: chọn 1 kỹ năng</h3><div>${UNO_KN[c].map(([,ten,mota],n)=>`<button data-kn="${n}" style="border-color:${mau}"><b style="color:${mau}">${ten}</b><span>${mota}</span></button>`).join('')}</div>`;
}
function unoChon(n){
  const p=G.me,ds=p.unoKN||(p.unoKN=[]),c=ds.length;
  if(G.phase!=='prep'||c>=unoSao(p))return;
  ds.push(n);sfx('up');note('Ụ pháo: '+unoTen(c,n));ui();
}
function unoHetGio(){const p=G.me,ds=p.unoKN||(p.unoKN=[]);while(ds.length<unoSao(p))ds.push(0);G.unoPick=false;$('uno').hidden=true}
function unoInfo(p){ // thêm vào thẻ tộc Công binh
  const cap=unoSao(p),ke=UNO_MOC[cap+1],kn=(p.unoKN||[]).slice(0,cap).map((n,c)=>unoTen(c,n));
  return`<p style="color:${UNO_MAU[cap]}">Ụ pháo ${cap+1} sao · Bánh răng ${p.rang||0}${ke?'/'+ke:''}${kn.length?' · '+kn.join(', '):''}</p>`;
}
document.head.insertAdjacentHTML('beforeend',`<style>
#uno{position:absolute;left:256px;top:70px;width:455px;z-index:9;text-align:center;background:#140d1cf2;border:2px solid #d9a85c;padding:6px;font:15px/15px VT323,monospace;color:#fff}
#uno[hidden]{display:none}#uno h3{font:19px/20px VT323,monospace;margin:0 0 5px}#uno div{display:flex;gap:6px}
#uno button{flex:1;display:flex;flex-direction:column;align-items:center;gap:6px;padding:8px 5px;min-height:96px;color:#fff;font:inherit;background:#2a1d33;border:2px solid;cursor:pointer}
#uno b{font-size:18px}#uno button:active{transform:scale(.94);filter:brightness(1.3)}
</style>`);
$('pick').insertAdjacentHTML('afterend','<div id="uno" hidden></div>');
$('uno').onclick=e=>{const b=e.target.closest('[data-kn]');if(G&&b)unoChon(+b.dataset.kn)};
$('uno').onpointerdown=e=>e.stopPropagation();
