/* 7 tộc nhỏ Thú nhân + thịt tiến hoá (THU_TOC.md). Số chỉnh theo giả lập. */
const THU_K={hp:1.2,atk:1.2}; // nút cân bằng chung của Thú
const MOC_THIT=[10,25,45];
[['anthit','Ăn thịt','Cả bầy to lên',[3,5],'linhcau soikiem ho sutu casau bao soitute',['Hạ địch được 1 miếng thịt (tối đa 50), mỗi miếng +0,5% máu và công cho Ăn thịt. Mốc 10/25/45 cả bầy tiến hoá','Như trên, mỗi miếng +0,8%']],
['giamdap','Giẫm đạp','Lao trận',[2,3],'ho trau lon voi',['Đầu trận húc địch cùng hàng, đẩy lùi, choáng 0,6 giây','Húc mạnh gấp đôi, choáng 1 giây']],
['cong','Cõng nhau','Thú cưỡi',[2,3],'trau khidot voi',['Con to cõng con đứng ngay sau (không bị nhắm). Con dưới gục thì con trên ngã, choáng 1 giây','Như trên, con được cõng +25% công']],
['batchuoc','Bắt chước','Học lỏm',[2,3],'khino qua cao khidot',['Đầu trận chép 1 món đồ của địch; địch không đồ thì chép 15% sức đánh','Chép 2 món, hoặc 25% sức đánh']],
['kysinh','Ký sinh','Ổ trứng',[2,3],'casau xanu thanlan',['Địch chết khi dính độc thì nở rắn con (tối đa 2)','Tối đa 4 rắn con']],
['quap','Quắp mồi','Thả bom',[2,3],'daibang qua hac',['Quắp địch đứng xa nhất thả vào đám trước, cả hai choáng','Quắp 2 lần']],
['chuadan','Chúa đàn','Đàn thú chạy',[1],'sutu',['1 lần mỗi trận, sau 5 giây: đàn thú chạy qua hàng đông địch nhất, có báo trước']]
].forEach(([k,n,buff,need,u,d])=>TRAITS.push({k,n,buff,need,thu:1,u:u.split(' '),d}));

const soMoc=p=>MOC_THIT.filter(x=>(p.thit||0)>=x).length;
// dòng "đang được buff gì" trên thẻ Ăn thịt; số phải khớp thuRaTran
function thitInfo(p,t){
  const thit=p.thit||0,ev=(p.evo||[]).slice(0,soMoc(p)),g=ev.filter(h=>h).length,nanh=ev.length-g,ke=MOC_THIT.find(x=>thit<x),
    pt=x=>String(Math.round(x*10)/10).replace('.',',');
  if(!t)return `<p>Đang có <b>${thit} thịt</b>. Chưa kích hoạt nên chưa được buff.</p>`;
  let h=`<p class="on">Đang có ${thit} thịt: quân Ăn thịt +${pt(thit*(t>1?.8:.5))}% máu, công</p>`;
  const c=[];
  if(nanh)c.push(`Nanh x${nanh}: +${pt((1.1**nanh-1)*100)}% công, +${nanh*6}% hút máu`);
  if(g)c.push(`Gai x${g}: +${pt((1.1**g-1)*100)}% máu, +${g*8}% phản đòn`);
  if(c.length)h+=`<p class="on">Cả bầy: ${c.join(' · ')}</p>`;
  return h+`<p><small>${ke?`Mốc tiến hoá kế: ${ke} thịt`:'Đã đủ 3 mốc tiến hoá'}</small></p>`;
}
function thuRaTran(team,p,T){
  for(const o of team){o.owner=p;if(U[o.k].toc!==1)continue;
    o.hp*=THU_K.hp;o.atk*=THU_K.atk;
    if(T.anthit){
      if(o.tr.includes('anthit')){const m=1+(p.thit||0)*(T.anthit>1?.008:.005);o.hp*=m;o.atk*=m}
      const ev=p.evo||(p.evo=[]),n=soMoc(p);
      while(ev.length<n)ev.push(p===G.me?0:R(2));
      for(const h of ev.slice(0,n)){if(h){o.hp*=1.1;o.thorns+=.08}else{o.atk*=1.1;o.ls+=.06}o.to=(o.to||0)+.05}
    }
    o.max=o.hp;
  }
  if(T.cong){let n=T.cong>1?2:1;
    for(const c of team){if(!n)break;if(!c.tr.includes('cong')||c.cuoi)continue;
      const r=team.find(o=>o.slot===c.slot+3&&!o.cuoi&&!o.tr.includes('cong'));
      if(r){r.cuoi=c;r.range=Math.max(r.range,c.range+20);if(T.cong>1)r.atk*=1.25;n--}}}
}
function thuBuoc(u,foes){
  if(u.cuoi){if(u.cuoi.hp>0){u.x=u.cuoi.x;u.y=u.cuoi.y+.5;u.z=22;u.hide=.1}else{u.cuoi=null;u.z=0;u.hide=0;u.stun=1}}
  if(!foes.length||u.age<.3)return;
  const T=u.T,co=k=>T[k]&&u.tr.includes(k),gan=(a,b)=>Math.abs(a.x-u.x)-Math.abs(b.x-u.x);
  if(co('batchuoc')&&!u.chep){u.chep=true;const nhieu=foes.slice().sort((a,b)=>(b.items?.length||0)-(a.items?.length||0))[0],it=(nhieu.items||[]).slice(0,T.batchuoc);
    if(it.length)for(const i of it)macDo(u,i);else u.atk+=Math.max(...foes.map(w=>w.atk))*(T.batchuoc>1?.25:.15);
    add_fx('text',900,{x:u.x,y:u.y-44,c:'#c9a0ff',s:'Bắt chước!'})}
  if(co('giamdap')&&!u.giam){u.giam=true;const w=foes.filter(w=>Math.abs(w.y-u.y)<20).sort(gan)[0];
    if(w){damage(u,w,u.atk*T.giamdap);w.stun=Math.max(w.stun,T.giamdap>1?1:.6);w.x=giu(w.x+(u.side?-30:30));add_fx('boom',300,{x:w.x,y:w.y-10,r:20,c:'#d9a85c'})}}
  const doi=G.sim.filter(w=>w.side===u.side);
  if(co('quap')&&u.age>1&&!u.daQuap&&doi.filter(w=>w.daQuap).length<T.quap&&foes.length>1){u.daQuap=true;
    const ds=foes.slice().sort(gan),a=ds.at(-1),b=ds[0];
    add_fx('text',900,{x:a.x,y:a.y-44,c:'#ffe27a',s:'Quắp!'});a.x=b.x+(u.side?-12:12);a.y=b.y;a.cuoi=null;a.z=0;
    for(const w of[a,b]){damage(u,w,u.atk);w.stun=Math.max(w.stun,.6)}}
  if(co('chuadan')&&!u.dan&&u.age>5){
    if(!u.hang){u.hang=foes.map(w=>({y:w.y,n:foes.filter(v=>Math.abs(v.y-w.y)<20).length})).sort((a,b)=>b.n-a.n)[0];u.bao=u.age;add_fx('text',1500,{x:484,y:u.hang.y-30,c:'#ff9a3a',s:'ĐÀN THÚ ĐANG TỚI!'})}
    else if(u.age-u.bao>1.5){u.dan=true;G.shake=performance.now();
      for(let x=300;x<=680;x+=95)add_fx('boom',450,{x,y:u.hang.y-8,r:30,c:'#ff9a3a'});
      for(const w of foes)if(Math.abs(w.y-u.hang.y)<20){damage(u,w,200*STAR_SK[u.s],'m');w.stun=Math.max(w.stun,.5)}}}
}
function thuHa(a,v){ // a vừa hạ v
  if(a.side===v.side)return;
  const p=a.owner;
  if(p&&a.tr.includes('anthit')&&a.T.anthit&&!v.summon)p.thit=Math.min(50,(p.thit||0)+1);
  const d=v.doc,s=d?.t>0&&d.src;
  if(s&&s.T.kysinh&&!v.summon&&G.sim.filter(w=>w.summon&&w.side===s.side).length<s.T.kysinh*2){
    G.sim.push({...s,k:KEY.xanu,id:++uid,x:v.x,y:v.y,hp:220,max:220,atk:28,range:30,as:1,cd:.5,sc:.42,h:30,summon:true,tr:[],T:{},items:[],owner:null,maxMana:0,mana:0,doc:null,cuoi:null,stun:.4,shield:0,ls:0,crit:0,thorns:0,regen:0,stat:{p:0,m:0,taken:0,heal:0},dead:false,age:.4});
    add_fx('text',900,{x:v.x,y:v.y-30,c:'#9dff6a',s:'Nở rắn!'})}
}
function thuHoi(){ // người chơi chọn hướng tiến hoá
  const p=G.me;$('tienhoa')?.remove();
  if(p.toc!==1||(p.evo||(p.evo=[])).length>=soMoc(p))return;
  const d=document.createElement('div');d.id='tienhoa';d.style.cssText='position:absolute;left:300px;top:90px;width:370px;padding:10px;z-index:9;background:#140d1cf2;border:2px solid #d9a85c;text-align:center';
  d.innerHTML=`<p style="margin-bottom:8px">Đủ ${MOC_THIT[p.evo.length]} thịt: cả bầy tiến hoá!</p>`;
  ['Nanh: +10% công, +6% hút máu','Gai: +10% máu, +8% phản đòn'].forEach((t,h)=>{const b=document.createElement('button');b.className='btn';b.textContent=t;b.onclick=()=>{p.evo.push(h);thuHoi()};d.append(b)});
  $('game').append(d);
}
