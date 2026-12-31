/* Đấu máy: bản thử. Số liệu tạm */
/* Bản test: 1 tộc (Nhân), 18 lính */
const RN=['Cận chiến','Tầm xa','Sát thủ','Đỡ đòn','Hỗ trợ'],RS=['Cận','Xa','Sát','Đỡ','Hỗ'];
// [file, tên, bậc 0-4, vai 0-4, tầm đánh, mô tả]
const U=[['danbinh','Dân binh',0,0,24],['linhgiao','Lính giáo',1,0,40],['kiemsi','Kiếm sĩ',2,0,28],['daituong','Đại tướng',4,0,28],
['linhnemda','Lính ném đá',0,1,110],['cungthu','Cung thủ',1,1,135],['linhno','Lính nỏ',2,1,125],['phaothu','Pháo thủ',3,1,150],
['trinhsat','Trinh sát',0,2,22],['daotac','Đạo tặc',1,2,22],['thichkhach','Thích khách',2,2,24],
['gaccong','Gác cổng',0,3,22],['linhkhien','Lính khiên',1,3,22],['vebinhbua','Vệ binh búa',2,3,24],['kysi','Kỵ sĩ',3,3,32],
['linhco','Lính cờ',0,4,45],['thaythuoc','Thầy thuốc',1,4,90],['mucsu','Mục sư',2,4,100]].map(([f,n,t,v,rg],k)=>({f,n,t,v,rg,k}));
// quái: [file, tên, tầm, máu, công, giây/đòn, giáp, tốc chạy, cỡ, số đồ rơi mỗi trận]
const MOB={};
for(const[f,n,rg,hp,atk,as,arm,spd,sc,loot]of[
['slime','Slime',22,300,22,1.5,0,35,.6,1],['golem','Người đá',28,2300,85,2,45,28,.9,2],['soi','Đàn sói',24,1200,115,1.1,10,90,.65,2],
['chim','Chim săn mồi',24,2200,160,1.3,20,80,.65,2],['gau','Gấu',32,11000,380,1.9,60,40,.95,3],['heo','Lợn rừng',26,4800,220,1.5,45,75,.75,0],
['rong','Rồng',105,26000,800,2,70,35,1.25,3]]){MOB[f]={k:U.length,f,n,rg,hp,atk,as,arm,spd,sc,loot};U.push({f,n,t:0,v:5,rg,k:U.length})}
function pve(r){ // vòng quái: trả về đội quái, không phải thì null
  const g=(name,list,loot,m=1)=>({name,list,loot,m});
  if(r<=3)return g('Slime',Array(r+1).fill('slime'),1,1+(r-1)*.2);
  if(r===8)return g('Người đá',['golem','golem'],2);
  if(r===13)return g('Đàn sói',Array(5).fill('soi'),2);
  if(r===18)return g('Chim săn mồi',Array(5).fill('chim'),2);
  if(r===23)return g('Gấu và lợn rừng',['heo','gau','heo'],3);
  if(r>=28&&(r-28)%5===0)return g('Rồng',['rong'],3,1+(r-28)*.08);
  return null;
}
const ITEM=[['kiem','Kiếm','+25% sát thương'],['cung','Cung','+20% tốc đánh'],['giap','Giáp','+40 giáp, kháng phép'],['ngoc','Ngọc','+30% máu']];
const ITIMG=ITEM.map(([f])=>{if(typeof Image==='undefined')return null;const i=new Image();i.src='assets/items/'+f+'.png';return i});
U.push({f:'unno',n:'Ụ nỏ',t:0,v:5,rg:320,k:U.length});
const KEY=Object.fromEntries(U.map(u=>[u.f,u.k]));
const GROUP=[0,1,2,3,4].map(v=>U.filter(u=>u.v===v)); // máy: mỗi vai 1 biểu tượng
const RATE=[[80,20,0,0,0],[60,30,10,0,0],[45,33,20,2,0],[30,35,27,7,1],[20,28,32,16,4],[15,20,30,27,8]],COST=[10,20,36,56,80],BENCH=8,PREP=30; // chuẩn bị 30s; quay được cả lúc giao tranh, ghép sau trận
const RARE=[['Thường','#ffffff'],['Hiếm','#4aa8ff'],['Sử thi','#c77dff'],['Huyền thoại','#ffa03a'],['Truyền thuyết','#ff5555']];
const buzz=p=>navigator.vibrate?.(p);
let G=null,loop=0,last=0;
const SWORDS='<svg viewBox="0 0 16 16" aria-label="Có thể gặp" shape-rendering="crispEdges"><path d="M2 2l9 9M14 2l-9 9" stroke="#e8e8f0" stroke-width="2.4"/><path d="M8 12l4-4M4 8l4 4M11 11l3 3M5 11l-3 3" stroke="#ffb83a" stroke-width="2"/></svg>';
/* Sprite: dải 8 khung 224x176 (vẽ 2x): 0-3 đi, 4-7 đánh, chân ở (112,168) */
const SPR=U.map(u=>{if(typeof Image==='undefined')return null;const i=new Image();i.src='assets/units/'+(u.v===5?'quai/':'nhan/')+u.f+'.png';return i});
const R=n=>Math.random()*n|0;
const power=u=>(u.t+1)*[1,2.2,5,11][u.s]*(1+.2*(u.it?.length||0));
const itemsOf=list=>list.flatMap(u=>u.it||[]);
function cell(lv,group=R(5)){let x=R(100),t=0;while(x>=RATE[lv][t])x-=RATE[lv][t++];
  let m;while(!(m=GROUP[group].filter(u=>u.t===t)).length)t--;return{k:m[R(m.length)].k,t,s:0}}
function add(p,c){p.units.push({k:c.k,t:c.t,s:0});
  for(let s=0;s<3;s++){const m=p.units.filter(u=>u.k===c.k&&u.s===s);
    if(m.length>=3){p.units=p.units.filter(u=>!m.slice(0,3).includes(u));p.units.push({k:c.k,t:c.t,s:s+1,it:itemsOf(m.slice(0,3)).slice(0,3)})}}}
const cap=p=>Math.min(9,5+p.lv); // số lính ra sân theo cấp máy
const field=p=>p.slots?p.slots.filter(Boolean):p.units.slice().sort((a,b)=>power(b)-power(a)).slice(0,cap(p));
const ranged=u=>U[u.k].rg>50;
const sellPrice=u=>(u.t+1)*[1,3,9,27][u.s];
let uid=0;
const owned=()=>[...G.me.slots,...G.me.bench].filter(Boolean);
const same=(a,b)=>a.k===b.k&&a.s===b.s;
// đủ 3 con giống hệt thì tự lên sao; con mới đứng ở chỗ con trên sân (nếu có)
const where=u=>G.me.slots.includes(u)?G.me.slots:G.me.bench;
function fuse(three){
  const t=three.find(u=>G.me.slots.includes(u))||three[0],a=where(t),k=a.indexOf(t);
  for(const u of three){const w=where(u),j=w.indexOf(u);if(j>=0)w[j]=null}
  const all=itemsOf(three),n={k:t.k,t:t.t,s:t.s+1,id:++uid,it:all.slice(0,3)};G.me.items.push(...all.slice(3).map(i=>({i})));a[k]=n;G.born[n.id]=G.up[n.id]=performance.now();sfx('up');buzz(n.s>2?[60,40,120]:40);if(n.s>2)G.shake=performance.now();
  fx.push({k:'text',t:performance.now(),d:1200,x:484,y:82,c:'#ffd35c',s:'★ '+U[n.k].n+' lên '+n.s+' sao'});
}
function autoMerge(){
  if(G.phase==='fight')return; // hết trận mới ghép
  for(;;){
    const all=owned(),u=all.find(u=>u.s<3&&all.filter(v=>same(u,v)).length>=3);
    if(!u)return;
    fuse(all.filter(v=>same(u,v)).slice(0,3));
  }
}
function give(c){ // lính mới vào hàng chờ; hết chỗ thì ghép nếu được, không thì tự bán
  const p=G.me,i=p.bench.indexOf(null),u={k:c.k,t:c.t,s:0,id:++uid};
  if(i>=0){p.bench[i]=u;autoMerge();return{...c,id:u.id}}
  const two=owned().filter(v=>same(u,v)).slice(0,2);
  if(two.length===2&&G.phase==='fight'){G.hold.push(u);return{...c,held:true}}
  if(two.length===2){fuse([...two,u]);autoMerge();return{...c,id:u.id}}
  p.gold+=sellPrice(u);return{...c,sold:sellPrice(u)};
}
function autoFill(){ // hết giờ: sân còn chỗ thì tự đưa con mạnh nhất lên (cận chiến đứng trước)
  const p=G.me;
  while(field(p).length<cap(p)){
    const u=p.bench.filter(Boolean).sort((a,b)=>power(b)-power(a))[0];if(!u)return;
    const order=[0,1,2,3,4,5,6,7,8];if(ranged(u))order.reverse();
    p.bench[p.bench.indexOf(u)]=null;p.slots[order.find(i=>!p.slots[i])]=u;
  }
}
// kéo thả: from/to = {a:'slots'|'bench',i} hoặc {a:'sell'}
function move(from,to){
  const p=G.me,u=p[from.a][from.i],prep=G.phase==='prep';
  if(from.a==='items'){ // thả đồ vào tướng, tối đa 3 món
    const c=to&&to.a!=='sell'&&to.a!=='items'&&p[to.a][to.i];
    if(u&&c&&(c.it?.length||0)<3){c.it=[...(c.it||[]),u.i];p.items.splice(from.i,1);sfx('up')}
    return}
  if(to?.a==='items')return;
  if(!u||!to||(!prep&&(from.a==='slots'||to.a==='slots')))return;
  if(to.a==='sell'){p.items.push(...(u.it||[]).map(i=>({i})));p.gold+=sellPrice(u);p[from.a][from.i]=null;return}
  if(from.a===to.a&&from.i===to.i)return;
  const v=p[to.a][to.i];
  if(!v&&to.a==='slots'&&from.a==='bench'&&field(p).length>=cap(p))return;
  p[from.a][from.i]=v;p[to.a][to.i]=u;
}
const count=f=>TRAITS.map(t=>new Set(f.filter(u=>t.u.includes(U[u.k].f)).map(u=>u.k)).size); // số con khác nhau mỗi tộc nhỏ
const tiers=f=>Object.fromEntries(count(f).map((n,i)=>[TRAITS[i].k,TRAITS[i].need.filter(x=>n>=x).length]));
const traitsOf=k=>TRAITS.filter(t=>t.u.includes(U[k].f));
const LINES=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
const canLock=()=>tiers(field(G.me)).trieudinh>=2; // khoá cột: Triều đình mốc 4
const COIN=5,LUCK=6,COIN_GOLD=10; // 0-4: vai, 5: xu, 6: may mắn lượt sau
// [số đường lính, số đường xu, số đường may mắn, %]
const ODDS=[[0,0,0,30],[1,0,0,45],[2,0,0,8],[0,1,0,9],[0,0,1,8]];
function roll(p,old){
  let x=R(100),k=0;while(x>=ODDS[k][3])x-=ODDS[k++][3];
  if(k===0&&(p.luck||p.miss>=2))k=1; // may mắn hoặc trượt 2 lượt: chắc trúng
  p.boost=p.luck;p.luck=false; // lượt được may mắn: lính ra theo bậc của máy cấp kế tiếp
  p.miss=k?0:(p.miss||0)+1;
  const[units,coins,lucks]=ODDS[k];let g;
  for(let n=0;n<5000;n++){
    g=[...Array(9)].map((_,i)=>old&&G.lock===i%3?old[i]:R(7));
    const w=lines(g),m=w.filter(l=>l.r===COIN).length,q=w.filter(l=>l.r===LUCK).length;
    if(m===coins&&q===lucks&&w.length-m-q===units)break;
  }
  return g;
}
function lines(g){ // đường 3 ô giống nhau: {i:ô, r:biểu tượng, key}
  return LINES.map((l,n)=>g[l[0]]===g[l[1]]&&g[l[1]]===g[l[2]]?{i:l,r:g[l[0]],key:n+'.'+g[l[0]]}:null).filter(Boolean);
}
function award(p,wins){ // đường lính: 1 lính (bậc theo cấp máy) +1 vàng; đường xu: +COIN_GOLD
  const take=c=>p.slots?give(c):(add(p,c),c);
  const lv=p.boost?Math.min(RATE.length-1,p.lv+1):p.lv;
  return wins.map(w=>{if(w.r===COIN){p.gold+=COIN_GOLD;return{coin:true}}if(w.r===LUCK){p.luck=true;if(!p.slots)return{luck:true};G.luckAt=performance.now();return{luck:true}}p.gold++;return take(cell(lv,w.r))});
}
const shift=(g,col)=>{const n=g.slice();for(let y=0;y<3;y++)n[y*3+col]=g[((y+2)%3)*3+col];return n}; // đẩy cột xuống 1 ô
function botSpin(p){p.grid=roll(p);award(p,lines(p.grid))}

function start(){
  anim=null;fx=[];drag=null;sideHtml=meterHtml=invHtml='';$('meter').innerHTML='';$('card').hidden=true;G={meter:[],hist:{},round:0,me:{name:'Bạn',hp:100,gold:0,lv:0,units:[],grid:[],slots:Array(9).fill(null),bench:Array(8).fill(null),miss:0,items:[]},born:{},up:{},dmg:{},shake:0,seen:0,gshow:0,intro:0,pend:0,hold:[],lock:-1,bots:[...Array(7)].map((_,i)=>({name:'Máy '+(i+1),hp:100,gold:0,lv:0,units:[],grid:[]})),};
  $('sum').hidden=true;show('game');fit();cancelAnimationFrame(loop);last=performance.now();next();loop=requestAnimationFrame(tick);
}
function next(){
  const p=G.me;G.round++;G.phase='prep';G.time=PREP;G.sim=null;$('card').hidden=true;
  p.gold+=10+Math.min(5,p.gold/10|0);G.pushed=false;
  G.bots.filter(b=>b.hp>0).forEach(b=>{b.lv=Math.min(5,G.round/2|0);for(let i=0;i<4+(G.round>3);i++)botSpin(b)});
  G.free=true;autoMerge();const h=G.hold||[];G.hold=[];h.forEach(give);// như TFT: không gặp lại 3 đối thủ gần nhất, những ai còn có thể gặp thì gắn icon kiếm
  const m=pve(G.round);if(m){G.pool=[];G.foe={name:m.name,pve:m,hp:1,units:[]};ui();return}
  const alive=G.bots.filter(b=>b.hp>0);let pool=alive;
  for(let n=3;n>0;n--){pool=alive.filter(b=>!(G.recent||[]).slice(-n).includes(b));if(pool.length)break}
  if(!pool.length)pool=alive;
  G.pool=pool;G.foe=pool[R(pool.length)];G.recent=[...(G.recent||[]),G.foe].slice(-3);ui();
}
function mk(u,side,i,T,size){
  const d=U[u.k],[hp,atk,as,arm,mr,range,mana,maxMana]=STATS[d.f],tr=traitsOf(u.k).map(t=>t.k);
  const o={k:u.k,t:u.t,s:u.s,side,slot:i,id:u.id,hp:hp*STAR_HP[u.s],atk:atk*STAR_ATK[u.s],range,cd:0,as:1/as,arm,mr,mana,maxMana,spd:45,n:0,shield:0,stun:0,hide:0,hit:0,age:0,haste:0,hasteT:0,shred:0,tauntT:0,lock:0,mark:0,tr,T,items:[...(u.it||[])],stat:{p:0,m:0,taken:0,heal:0},...spot(side,i)};
  if(d.v===2){o.spd=90;if(d.f==='thichkhach')o.hide=2}
  if(d.f==='kysi'){o.spd=130;o.charge=true}
  if(tr.includes('danlang')&&T.danlang){o.hp*=1+[0,.04,.06][T.danlang]*size;if(T.danlang>1)o.atk*=1+.03*size}
  if(T.thongsoai){o.atk*=1.1;o.as/=1.1}
  if(T.trieudinh&&i<3){o.arm+=25;o.mr+=25} // ô 0-2 là hàng đầu
  for(const i of o.items){if(i===0)o.atk*=1.25;if(i===1)o.as/=1.2;if(i===2){o.arm+=40;o.mr+=40}if(i===3)o.hp*=1.3}
  o.max=o.hp;return o;
}
function turret(side,T){const k=KEY.unno;return{k,t:0,s:0,side,summon:true,hp:500,max:500,atk:42,range:320,cd:0,as:1.1,arm:30,mr:30,mana:0,maxMana:0,spd:0,n:0,shield:0,stun:0,hide:0,hit:0,age:0,haste:0,hasteT:0,shred:0,tauntT:0,lock:0,mark:0,tr:[],T,items:[],stat:{p:0,m:0,taken:0,heal:0},x:side?690:290,y:256}}
// 3 lính Triều đình thẳng hàng trên lưới 3x3 (chỉ số ô)
const formations=slots=>LINES.filter(l=>l.every(i=>slots[i]&&TRAITS[1].u.includes(U[slots[i].k].f)));
const spot=(side,i)=>({x:side?535+(i/3|0)*55:440-(i/3|0)*55,y:222+(i%3)*34});
function mobs({list,loot,m}){
  const out=list.map((f,i)=>{const d=MOB[f],j=list.length===1?1:i;
    return{k:d.k,t:0,s:0,side:1,hp:d.hp*m,max:d.hp*m,atk:d.atk*m,range:d.rg,cd:0,as:d.as,arm:d.arm,mr:d.arm,mana:0,maxMana:0,spd:d.spd,sc:d.sc,h:65*d.sc,n:0,shield:0,stun:0,hide:0,hit:0,age:0,haste:0,hasteT:0,shred:0,tauntT:0,lock:0,mark:0,tr:[],T:{},items:[],stat:{p:0,m:0,taken:0,heal:0},loot:0,dive:f==='chim',x:545+(j/3|0)*65,y:222+(j%3)*34}});
  for(let i=0;i<loot;i++)out[out.length-1-i%out.length].loot++;
  return out;
}
function fight(){
  autoFill();$('card').hidden=true;G.bounty=0;G.intro=1.1;G.phase='fight';G.time=40;G.sim=[];G.el=0;G.ot=0;
  (G.foe.pve?[G.me]:[G.me,G.foe]).forEach((p,side)=>{const f=field(p),T=tiers(f);
    const list=p.slots?p.slots.map((u,i)=>u&&[u,i]).filter(Boolean):f.sort((a,b)=>ranged(a)-ranged(b)).map((u,i)=>[u,i]);
    const team=list.map(([u,i])=>mk(u,side,i,T,list.length));
    if(T.trieudinh>2){const slots=Array(9).fill(null);for(const u of team)slots[u.slot]=u;
      for(const u of new Set(formations(slots).flat().map(i=>slots[i])))u.mana=Math.min(u.maxMana,u.mana+30)}
    if(T.congbinh>1)team.push(turret(side,T));
    G.sim.push(...team)});
  if(G.foe.pve)G.sim.push(...mobs(G.foe.pve));
  G.meter=G.sim.slice();
  ui();
}
const add_fx=(k,d,o)=>fx.push({k,d,t:performance.now(),...o});
const cut=()=>1-Math.min(.7,.1*G.ot); // tử chiến làm yếu hồi máu, khiên
function heal(src,v,n){const got=Math.min(n*cut(),v.max-v.hp);if(got<=0||v.hp<=0)return;v.hp+=got;src.stat.heal+=got}
function addShield(src,v,n){n*=cut();v.shield+=n;(v.shieldBy||(v.shieldBy=[])).push({src,n})}
function damage(a,v,raw,type='p'){ // loại: p vật lý (trừ giáp), m phép (trừ kháng phép)
  if(v.hp<=0)return 0;
  let def=type==='m'?v.mr:v.arm*(v.shred>0?.6:1);
  let dmg=raw*100/(100+Math.max(0,def))*(1+.1*G.ot); // tử chiến: cộng dồn mỗi giây
  if(a.range>50&&U[v.k].f==='gaccong')dmg*=.7;
  if(v.mark>0&&v.markBy===a.side)dmg*=1.2;
  const block=Math.min(v.shield,dmg);v.shield-=block;
  let b=block;while(b>0&&v.shieldBy?.length){const sh=v.shieldBy[0],t=Math.min(b,sh.n);sh.n-=t;b-=t;sh.src.stat.heal+=t;if(sh.n<=0)v.shieldBy.shift()} // khiên đỡ được tính cho người tạo
  const done=block+Math.min(dmg-block,v.hp);v.hp-=dmg-block;v.hit=.12;
  a.stat[type]+=done;v.stat.taken+=done;
  if(v.tr.includes('thanhdien')&&v.T.thanhdien){
    if(!v.vowed&&v.hp>0&&v.hp<v.max/2){v.vowed=true;addShield(v,v,v.max*(v.T.thanhdien>1?.35:.25));v.blast=v.T.thanhdien>1;add_fx('shield',600,{u:v})}
    else if(v.blast&&v.shield<=0){v.blast=false;add_fx('boom',450,{x:v.x,y:v.y-14,r:46,c:'#ffe27a'});
      for(const w of foesOf(v))if(Math.abs(w.x-v.x)<70&&Math.abs(w.y-v.y)<40)damage(v,w,150*STAR_SK[v.s],'m')}
  }
  if(v.maxMana&&v.lock<=0)v.mana=Math.min(v.maxMana,v.mana+Math.min(12,dmg/v.max*70)); // bị đánh cũng hồi mana
  if(v.hp<=0&&!v.dead){v.dead=true;
    if(v.mark>0&&v.markBy===0&&(G.bounty||0)<2&&R(100)<35){G.bounty=(G.bounty||0)+1;G.me.gold++;add_fx('text',900,{x:v.x,y:v.y-34,c:'#ffd35c',s:'Thưởng +1 vàng'})}sfx('die');add_fx('puff',450,{x:v.x,y:v.y-12,c:RARE[v.t][1]});
    for(let n=0;n<(v.loot||0);n++){const i=R(4);G.me.items.push({i});add_fx('text',1400,{x:v.x,y:v.y-28-n*14,c:'#7dfcff',s:'+ '+ITEM[i][1]})}}
  return done;
}
const foesOf=u=>G.sim.filter(w=>w.side!==u.side&&w.hp>0);
function cast(u,e){
  const k=SKILL[U[u.k].f],dir=Math.sign(e.x-u.x)||(u.side?-1:1);
  u.mana=0;u.lock=1;u.cd=u.as;u.hide=0;u.lunge=.2;u.aim=dir;u.casting=.5;
  const c={allies:G.sim.filter(w=>w.side===u.side&&w.hp>0),foes:foesOf(u),
    hit:(w,n,type)=>damage(u,w,n,type),
    heal:(a,n)=>{heal(u,a,n);add_fx('heal',600,{x:a.x,y:a.y-16})},
    shield:(a,n)=>{addShield(u,a,n);add_fx('shield',600,{u:a})},
    stun:(w,t)=>w.stun=Math.max(w.stun,t),
    gold:w=>{if(u.side===0){G.me.gold++;add_fx('text',800,{x:w.x,y:w.y-30,c:'#ffd35c',s:'+1 vàng'})}},
    fx:(kind,w,o={})=>{if(kind==='buff')add_fx('buff',500,{x:w.x,y:w.y-16});else add_fx(kind,kind==='boom'?350:260,{x:w.x,y:w.y-16,dir,r:18,...o})},
    shot:(kind,w,col)=>add_fx(kind,260,{x:u.x,y:u.y-16,X:w.x,Y:w.y-16,dir,c:col})};
  sfx('up');
  add_fx('text',900,{x:u.x,y:u.y-(48+u.s*4),c:'#8fd0ff',s:k.n});
  k.cast(u,e,c);
}
function attack(u,e){
  const f=U[u.k].f,v=U[u.k].v,dir=Math.sign(e.x-u.x)||(u.side?-1:1);
  const at={x:u.x,y:u.y-16,X:e.x,Y:e.y-16,dir},on={x:e.x,y:e.y-16,dir};
  let dmg=u.atk;u.n++;u.cd=u.as/(1+(u.hasteT>0?u.haste:0)+.1*G.ot);u.hide=0;
  u.lunge=.2;u.aim=dir;
  sfx(u.range>50?'shot':'hit');
  if(u.charge){u.charge=false;u.spd=45;dmg*=2;e.stun=1;add_fx('boom',300,{...on,r:20,c:'#cfe6ff'})}
  // hiệu ứng đánh
  if(f==='cungthu'||f==='linhno'||f==='unno')add_fx('arrow',200,{...at,c:f==='linhno'?'#9fe8ff':'#e8c58a'});
  else if(f==='linhnemda')add_fx('stone',260,at);
  else if(f==='phaothu')add_fx('ball',260,at);
  else if(f==='mucsu'||f==='thaythuoc')add_fx('bolt',220,{...at,c:f==='mucsu'?'#ffe27a':'#8dff9a'});
  else if(f==='linhgiao'||f==='danbinh'||f==='kysi')add_fx('thrust',180,on);
  else if(v===2)add_fx('stab',180,on);
  else if(f==='linhkhien'||f==='gaccong'||f==='vebinhbua'||f==='linhco')add_fx('bash',220,on);
  else if(f==='rong')add_fx('ball',260,{...at,y:u.y-30,c:'#ff9a3a'});
  else add_fx('slash',220,{...on,r:f==='daituong'||f==='gau'?24:17,c:f==='daituong'?'#ffe27a':'#e8f4ff'});
  if(u.tr.includes('danhthue')&&u.T.danhthue){e.mark=4;e.markBy=u.side}
  damage(u,e,dmg,f==='mucsu'||f==='thaythuoc'?'m':'p');
  if(u.tr.includes('congbinh')&&u.T.congbinh){add_fx('boom',250,{x:e.x,y:e.y-12,r:18,c:'#ff9a3a'});
    for(const w of foesOf(u))if(w!==e&&Math.abs(w.x-e.x)<45&&Math.abs(w.y-e.y)<40)damage(u,w,dmg*.3)}
  if(u.maxMana&&u.lock<=0)u.mana=Math.min(u.maxMana,u.mana+10);
  if(f==='rong'||f==='gau'){if(f==='rong')add_fx('boom',350,{x:e.x,y:e.y-12,r:28,c:'#ff9a3a',t:performance.now()+240});
    for(const w of foesOf(u))if(w!==e&&Math.abs(w.x-e.x)<45&&Math.abs(w.y-e.y)<40)damage(u,w,dmg*.6,f==='rong'?'m':'p')}
}
function step(dt){
  const S=G.sim;G.el+=dt;
  const ot=G.el>25?1+(G.el-25|0):0; // TỬ CHIẾN từ giây 25: mỗi giây +10% sát thương, tốc đánh; -10% hồi máu, khiên (tối đa -70%)
  if(ot&&!G.ot)add_fx('text',1500,{x:484,y:110,c:'#ff5a4a',s:'TỬ CHIẾN!'});
  G.ot=ot;
  for(const u of S){
    if(u.hp<=0)continue;
    u.age+=dt;u.lunge-=dt;u.hit-=dt;u.hide-=dt;u.lock-=dt;u.hasteT-=dt;u.shred-=dt;u.tauntT-=dt;u.casting-=dt;u.mark-=dt;u.walk=false;
    if(u.stun>0){u.stun-=dt;continue}
    const foes=S.filter(v=>v.side!==u.side&&v.hp>0&&v.hide<=0);
    if((U[u.k].v===2||u.dive)&&!u.jumped&&u.age>.5&&foes.length){ // sát thủ: nhảy một phát ra sau lưng con đứng sâu nhất
      const far=foes.slice().sort((a,b)=>(u.side?a.x-b.x:b.x-a.x))[0];
      u.jumped=true;u.jump={t:0,x:u.x,y:u.y,X:far.x+(u.side?-20:20),Y:far.y};add_fx('puff',350,{x:u.x,y:u.y-12,c:'#c9a0ff'});
    }
    if(u.jump){const j=u.jump,q=Math.min(1,(j.t+=dt)/.4);u.x=j.x+(j.X-j.x)*q;u.y=j.y+(j.Y-j.y)*q;u.z=Math.sin(q*Math.PI)*60;
      if(q>=1){u.jump=null;u.z=0;u.cd=0;add_fx('boom',220,{x:u.x,y:u.y-10,r:14,c:'#c9a0ff'})}continue}
    const e=u.tauntT>0&&u.taunt.hp>0?u.taunt:foes.sort((a,b)=>Math.abs(a.x-u.x)-Math.abs(b.x-u.x))[0];
    if(!e)continue;u.cd-=dt;const d=Math.abs(e.x-u.x);
    if(e.x!==u.x)u.left=e.x<u.x; // quay mặt về phía mục tiêu
    if(d>u.range){u.walk=true;u.x+=Math.sign(e.x-u.x)*Math.min(u.spd*dt,d-u.range+1)}
    else if(u.maxMana&&u.mana>=u.maxMana)cast(u,e); // đầy mana: tung chiêu
    else if(u.cd<=0)attack(u,e);
  }
}
// máu mất kiểu TFT: sát thương giai đoạn + 1 mỗi quân thắng còn sống. Vòng 1-3 là giai đoạn 1, sau đó 5 vòng/giai đoạn, kết thúc bằng vòng quái
const STAGE_DMG=[0,2,6,7,10,12,17,150];
const stage=r=>r<=3?1:Math.min(STAGE_DMG.length,2+((r-4)/5|0));
const dmgOf=(r,left)=>STAGE_DMG[stage(r)-1]+left;
// thanh trên kiểu TFT: giai đoạn-vòng + chấm từng vòng (xanh thắng, đỏ thua, thoi = vòng quái)
function stageBar(){
  const r=G.round,first=r<=3,s=first?1:2+((r-4)/5|0),len=first?3:5,start=first?1:4+(s-2)*5;
  const dots=[...Array(len)].map((_,i)=>{const n=start+i,w=G.hist[n];return `<i class="${pve(n)?'pve ':''}${w===true?'win':w===false?'lose':''}${n===r?' now':''}"></i>`}).join('');
  const note=G.foe.pve?G.foe.name:G.phase==='prep'?'Chuẩn bị':G.foe.name;
  $('info').innerHTML=`<b>${s}-${r-start+1}</b><span class="dots">${dots}</span><small>${note}</small>`;
}
function showLoss(n){const e=$('loss');e.textContent='-'+n;e.classList.remove('on');void e.offsetWidth;e.classList.add('on')}
function end(){
  const alive=s=>G.sim.filter(u=>u.side===s&&u.hp>0),sum=s=>alive(s).reduce((a,u)=>a+u.hp,0);
  const m=G.foe.pve,win=m?!alive(1).length:sum(0)>=sum(1),loser=win?G.foe:G.me;
  const draw0=!G.sim.length;if(!draw0){const up=alive(win?0:1).filter(u=>!u.summon);if(m&&win){G.me.gold+=2;sfx('win')}else{G.lost=dmgOf(G.round,up.length);G.lostMe=!win;G.hist[G.round]=!!win;G.pend=performance.now()+800;sfx(win?'win':'lose');
    up.forEach((u,i)=>fx.push({k:'orb',t:performance.now()+i*60,d:600,x:u.x,y:u.y-20,c:win?'#b6ff9a':'#ff8a75'}));loser.hp=Math.max(0,loser.hp-G.lost);if(win)G.me.gold+=2}}
  // các cặp máy còn lại: so sức mạnh đội hình
  if(m)for(const b of G.bots){const u=b.hp>0&&field(b)[0];if(u&&(u.it?.length||0)<3)u.it=[...(u.it||[]),R(4)]} // máy cũng được đồ
  const rest=m?[]:G.bots.filter(b=>b!==G.foe&&b.hp>0).sort(()=>Math.random()-.5);
  for(let i=0;i+1<rest.length;i+=2){const[a,b]=[rest[i],rest[i+1]],s=p=>field(p).reduce((n,u)=>n+power(u),0)*(.8+Math.random()*.4);const l=s(a)>s(b)?b:a,w=l===a?b:a;l.hp=Math.max(0,l.hp-dmgOf(G.round,1+R(Math.max(1,field(w).length))))}
  for(const u of (G.meter||[]).filter(u=>!u.side)){const t=u.stat.p+u.stat.m;if(t)G.dmg[u.k]=(G.dmg[u.k]||0)+t}
  G.phase='result';G.time=2.8;G.text=draw0?'HOÀ':win?'THẮNG':'THUA';if(!G.pend)ui();
}
function tick(now){
  const dt=Math.min(.05,(now-last)/1000);last=now;
  if(!G)return;G.time-=dt;
  if(G.phase==='prep'){if(G.time<=0&&!anim)fight()}
  else if(G.phase==='fight'){if(G.intro>0){G.intro-=dt;G.time+=dt}else step(dt);if(G.time<=0||[0,1].some(s=>!G.sim.some(u=>u.side===s&&u.hp>0)))end()}
  else if(G.phase==='result'&&G.pend&&now>=G.pend){G.pend=0;sfx('die');buzz(80);add_fx('boom',400,{x:760,y:60,r:30,c:'#ff5a4a'});if(G.lostMe)showLoss(G.lost);else fx.push({k:'text',t:now,d:1200,x:735,y:90,c:'#ff8a75',s:'-'+G.lost+' máu'});ui()}
  else if(G.phase==='result'&&G.time<=0){
    const left=G.bots.filter(b=>b.hp>0).length;
    if(G.me.hp<=0||!left){G.phase='over';G.text=G.me.hp>0?'BẠN VÔ ĐỊCH!':'Bạn hạng '+(left+1)+'/8';ui();summary()}else next()}
  draw(now);drawMachine(now);loop=requestAnimationFrame(tick);
}
/* ---- Sân đấu ---- */
let fx=[],anim=null;
const img=f=>{const i=new Image();i.src='assets/ui/'+f;return i};
const ART={may:img('khung_may.png'),can:img('can_gat.png'),de:img('de_gat.png'),day:img('ic_day.png'),vang:img('ic_vang.png')};
const ok=i=>i.complete&&i.naturalWidth;
const BX=i=>253+i*58,BY=316,BW=55,BH=42;
function ring(g,x,y,t,w){ // vòng dưới chân theo độ hiếm
  g.save();g.beginPath();g.ellipse(x,y,w,w*.32,0,0,7);g.fillStyle=RARE[t][1]+'40';g.fill();
  g.lineWidth=3.4;g.strokeStyle='#0009';g.stroke();g.lineWidth=1.8;g.strokeStyle=RARE[t][1];g.stroke();g.restore();
}
function sprite(g,k,fr,x,y,z,flip,flash){
  const im=SPR[k];if(!im||!ok(im))return;
  g.save();g.imageSmoothingEnabled=false;g.translate(x,y);if(flip)g.scale(-1,1);if(flash)g.filter='brightness(2)';
  g.drawImage(im,fr*224,0,224,176,-56*z,-84*z,112*z,88*z);g.restore();
}
function drawUnit(g,u,x,y,now,label,fit){ // x,y = chân lính; fit: cỡ cố định cho ô hàng chờ
  const z=fit?.8:.92+u.s*.1;
  ring(g,x,y,u.t,fit?14:17+u.s*2);sprite(g,u.k,0,x,y,z);
  if(u.s){g.font='9px sans-serif';g.fillStyle='#ffd35c';g.fillText('★'.repeat(u.s),x,y-38*z-2)}
  (u.it||[]).forEach((i,j)=>itemIcon(g,i,x+12,y-32*z+j*10,12));
  if(label){const n=U[u.k].n;g.font='8px sans-serif';g.lineWidth=2.5;g.strokeStyle='#000';g.strokeText(n,x,y+9);g.fillStyle='#fff';g.fillText(n,x,y+9)}
}
const itemIcon=(g,i,x,y,s)=>{const im=ITIMG[i];if(im&&ok(im))g.drawImage(im,x,y,s,s)};
function drawFx(g,f,q){
  const x=f.x+((f.X??f.x)-f.x)*q,y=f.y+((f.Y??f.y)-f.y)*q,d=f.dir||1;
  const line=(a,b,c,e,col,w)=>{g.strokeStyle=col;g.lineWidth=w;g.beginPath();g.moveTo(a,b);g.lineTo(c,e);g.stroke()};
  g.save();g.lineCap='round';
  if(f.k==='arrow'){line(x-11*d,y,x,y,f.c,2);line(x-3*d,y-3,x+d,y,'#fff',1.5);line(x-3*d,y+3,x+d,y,'#fff',1.5)}
  else if(f.k==='stone'||f.k==='ball'){const h=y-Math.sin(q*Math.PI)*(f.k==='ball'?10:28),r=f.k==='ball'?4:3;
    g.fillStyle=f.k==='ball'?'#222':'#aaa';g.beginPath();g.arc(x,h,r,0,7);g.fill()}
  else if(f.k==='bolt'){g.globalAlpha=.4;g.fillStyle=f.c;g.beginPath();g.arc(x,y,6,0,7);g.fill();g.globalAlpha=1;g.fillRect(x-2,y-2,4,4)}
  else{g.globalAlpha=1-q*q;
    if(f.k==='slash'){const a=-1.3+q*1.4;g.translate(f.x-6*d,f.y);g.scale(d,1);
      for(const[c,w]of[[f.c,5],['#fff',2]]){g.strokeStyle=c;g.lineWidth=w*(1-q)+1;g.beginPath();g.arc(0,0,f.r,a-.7,a+.9);g.stroke()}}
    else if(f.k==='thrust')for(const o of[-4,0,4])line(f.x-(22-18*q)*d,f.y+o,f.x-(4-8*q)*d,f.y+o,'#fff',o?1:2.5);
    else if(f.k==='stab'){line(f.x-8,f.y-8+q*6,f.x+8,f.y+8-q*6,'#fff',2);line(f.x+8,f.y-8+q*6,f.x-8,f.y+8-q*6,'#ff8a75',2)}
    else if(f.k==='bash')for(let i=0;i<6;i++){const a=i*1.05,r=4+q*11;line(f.x+Math.cos(a)*r,f.y+Math.sin(a)*r,f.x+Math.cos(a)*(r+5),f.y+Math.sin(a)*(r+5),'#ffe27a',2)}
    else if(f.k==='boom'){g.fillStyle=f.c;g.beginPath();g.arc(f.x,f.y,f.r*(.3+q*.7),0,7);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(f.x,f.y,f.r*.5*(1-q),0,7);g.fill()}
    else if(f.k==='heal'){g.fillStyle='#7dff8a';for(const[a,b]of[[-9,4],[2,-6],[10,5]]){const h=f.y+b-q*18;g.fillRect(f.x+a-1,h-4,3,9);g.fillRect(f.x+a-4,h-1,9,3)}}
    else if(f.k==='buff'){g.fillStyle='#8fd0ff';for(const a of[-9,0,9]){const h=f.y+8-q*22;g.beginPath();g.moveTo(f.x+a,h-6);g.lineTo(f.x+a-4,h);g.lineTo(f.x+a+4,h);g.fill()}}
    else if(f.k==='shield'){g.strokeStyle='#ffe27a';g.fillStyle='#ffe27a30';g.lineWidth=2;g.beginPath();g.ellipse(f.u.x,f.u.y-18,18,23,0,0,7);g.fill();g.stroke()}
    else if(f.k==='puff'){g.fillStyle=f.c;for(let i=0;i<8;i++){const a=i*.8;g.fillRect(f.x+Math.cos(a)*q*24-2,f.y+Math.sin(a)*q*18-2,5*(1-q)+1,5*(1-q)+1)}}
  }
  g.restore();
}
function draw(now){
  const g=$('cv').getContext('2d');g.setTransform(2,0,0,2,0,0);g.clearRect(0,0,800,360);
  g.textAlign='center';
  const sk=now-G.shake;if(G.shake&&sk<450)g.translate(Math.sin(sk/18)*6*(1-sk/450),Math.cos(sk/23)*4*(1-sk/450));
  const p=G.me,held=drag&&p[drag.from.a][drag.from.i];
  // hàng chờ
  p.bench.forEach((u,i)=>{const x=BX(i);g.fillStyle='#2a1d33';g.fillRect(x,BY,BW,BH);g.strokeStyle='#6b4a30';g.lineWidth=2;g.strokeRect(x+1,BY+1,BW-2,BH-2);
    if(u){g.fillStyle=RARE[u.t][1];g.fillRect(x+2,BY+BH-4,BW-4,2)} // vạch màu = độ hiếm
    if(!u||u===held)return;
    const q=G.born[u.id]?Math.max(0,Math.min(1,(now-G.born[u.id])/350)):1;
    pop(g,u,x+BW/2,BY+BH-15,now,()=>drawUnit(g,u,x+BW/2,BY+BH-15-(1-q)*(1-q)*50,now,true,true))});
  if(!G.sim){ // chuẩn bị: các ô đứng trên sân
    for(let i=0;i<9;i++){const{x,y}=spot(0,i),u=p.slots[i];
      g.strokeStyle=drag?'#ffd35c':'#0004';g.lineWidth=1;g.strokeRect(x-26,y-24,52,33);
      if(!u||u===held)continue;pop(g,u,x,y,now,()=>drawUnit(g,u,x,y,now))}
    for(const l of tiers(field(p)).trieudinh>2?formations(p.slots):[]){const a=spot(0,l[0]),b=spot(0,l[2]);g.strokeStyle='#8fd0ff';g.lineWidth=2.5;g.setLineDash([6,4]);g.lineDashOffset=-now/60;g.beginPath();g.moveTo(a.x,a.y);g.lineTo(b.x,b.y);g.stroke();g.setLineDash([])}
  }else for(const u of G.sim.filter(u=>u.hp>0).sort((a,b)=>a.y-b.y)){
    const z=u.sc||.92+u.s*.1,since=u.as-u.cd,fr=!u.walk&&u.cd>0&&u.n&&since<.4?4+Math.min(3,since*10|0):u.walk?(now/130|0)%4:0;
    ring(g,u.x,u.y,u.t,u.sc?8+18*u.sc:17+u.s*2);
    const dx=u.lunge>0?Math.sin(u.lunge/.2*Math.PI)*11*u.aim:0; // chồm về phía mục tiêu
    g.globalAlpha=u.hide>0?.35:1;sprite(g,u.k,fr,u.x+dx,u.y-(u.z||0),z,u.left??u.side,u.hit>0);g.globalAlpha=1;
    const top=u.y-(u.h||40*z)-4;
    g.fillStyle='#000';g.fillRect(u.x-11,top,22,4);g.fillStyle=u.side?'#f55':'#6e6';g.fillRect(u.x-10,top+1,20*Math.max(0,u.hp)/u.max,2);
    if(u.maxMana){g.fillStyle='#000';g.fillRect(u.x-11,top+4,22,3);g.fillStyle='#4aa8ff';g.fillRect(u.x-10,top+4,20*Math.min(1,u.mana/u.maxMana),2)}
    if(u.casting>0){g.strokeStyle='#8fd0ff';g.lineWidth=2;g.beginPath();g.ellipse(u.x,u.y,26*(1-u.casting),9*(1-u.casting),0,0,7);g.stroke()}
    if(u.shield>0){g.fillStyle='#ffe27a';g.fillRect(u.x-10,top-2,20*Math.min(1,u.shield/u.max),2)}
    if(u.mark>0){g.fillStyle='#ff5a4a';g.beginPath();g.moveTo(u.x-4,top-9);g.lineTo(u.x+4,top-9);g.lineTo(u.x,top-3);g.fill()}
    if(u.stun>0){g.font='10px sans-serif';g.fillStyle='#ffe27a';for(let i=0;i<3;i++){const a=now/150+i*2.1;g.fillText('✦',u.x+Math.cos(a)*9,top-3+Math.sin(a)*3)}}
    if(u.s){g.font='9px sans-serif';g.fillStyle='#ffd35c';g.fillText('★'.repeat(u.s),u.x,top-4)}
  }
  renderInv();
  fx=fx.filter(f=>now-f.t<f.d);
  for(const f of fx){const q=(now-f.t)/f.d;if(q<0)continue;
    if(f.k!=='coin'&&f.k!=='text'&&f.k!=='orb')drawFx(g,f,q);
    if(f.k==='orb'){const e=q*q;g.fillStyle=f.c;g.beginPath();g.arc(f.x+(760-f.x)*e,f.y+(60-f.y)*e-Math.sin(q*Math.PI)*40,5,0,7);g.fill()}
    if(f.k==='coin'&&ok(ART.vang)){const e=q*q;g.drawImage(ART.vang,f.x+(268-f.x)*e-8,f.y+(16-f.y)*e-8-Math.sin(q*Math.PI)*30,16,16)}
    if(f.k==='text'){g.globalAlpha=Math.min(1,3-3*q);g.font='bold 13px sans-serif';g.lineWidth=3;g.strokeStyle='#000';g.strokeText(f.s,f.x,f.y-q*22);g.fillStyle=f.c;g.fillText(f.s,f.x,f.y-q*22);g.globalAlpha=1}
  }
  if(G.phase==='fight'&&G.intro>0){g.fillStyle='#000c';g.fillRect(330,95,310,54);g.font='bold 24px serif';g.fillStyle='#ffd35c';g.fillText('Bạn  VS  '+G.foe.name,485,130)}
  // vàng chạy dần, xu bay về ví
  if(p.gold>G.seen)for(let j=0;j<Math.min(6,p.gold-G.seen);j++)fx.push({k:'coin',t:now+j*60,d:550,x:420+R(100),y:150+R(50)});
  G.seen=p.gold;G.gshow+=(p.gold-G.gshow)*.15;if(Math.abs(p.gold-G.gshow)<.5)G.gshow=p.gold;$('gold').textContent=Math.round(G.gshow);
  if(G.phase==='result'||G.phase==='over'){g.font='bold 32px serif';g.lineWidth=5;g.strokeStyle='#000';g.strokeText(G.text,484,130);g.fillStyle='#ffd35c';g.fillText(G.text,484,130)}
  // lớp trên cùng: vùng bán + con đang kéo
  const t=$('top').getContext('2d');t.setTransform(2,0,0,2,0,0);t.clearRect(0,0,800,360);t.textAlign='center';
  if(held&&drag.from.a==='items'){
    itemIcon(t,held.i,drag.x-16,drag.y-16,32);
    t.font='bold 12px sans-serif';t.lineWidth=3;t.strokeStyle='#000';const s=ITEM[held.i][1]+' '+ITEM[held.i][2];t.strokeText(s,drag.x,drag.y-22);t.fillStyle='#fff';t.fillText(s,drag.x,drag.y-22);
  }else if(held){
    t.fillStyle=drag.x<250?'rgba(190,30,30,.92)':'rgba(120,20,20,.8)';t.fillRect(8,8,234,344);
    t.strokeStyle='#ffd35c';t.lineWidth=2;t.strokeRect(8,8,234,344);
    t.fillStyle='#fff';t.font='bold 18px sans-serif';t.fillText('Thả vào đây để bán',125,170);
    t.fillStyle='#ffd35c';t.fillText('+'+sellPrice(held)+' vàng',125,198);
    drawUnit(t,held,drag.x,drag.y+6,now,true);
  }
  stageBar();
  if(now-meterAt>300){meterAt=now;renderMeter()}
  const prep=G.phase==='prep',left=Math.max(0,G.time);
  $('tfill').style.width=(prep?left/PREP*100:0)+'%';
  $('time').classList.toggle('lock',prep&&left<=5);
  if(G.phase==='result')G.lock=-1;
  const ot=G.phase==='fight'&&G.ot;
  $('time').classList.toggle('ot',!!ot);
  $('ttext').textContent=ot?'TỬ CHIẾN · sát thương, tốc đánh +'+G.ot*10+'%':!prep?'':benchFull()?'Hàng chờ đầy, bán bớt lính! · '+Math.ceil(left)+'s':Math.ceil(left)+'s';
  
}

// loé sáng khi lên sao, viền nhấp nháy khi đã có 2 con giống nhau
function pop(g,u,x,y,now,paint){
  if(u.s<3&&owned().filter(v=>same(u,v)).length===2){g.strokeStyle='#7dfcff';g.globalAlpha=.5+.5*Math.sin(now/130);g.lineWidth=2.5;g.beginPath();g.ellipse(x,y,24,8,0,0,7);g.stroke();g.globalAlpha=1}
  const q=(now-(G.up[u.id]||-1e9))/700;if(q>=1)return paint();
  g.save();g.fillStyle='#ffe27a';g.globalAlpha=.7*(1-q);g.beginPath();g.arc(x,y-20,15+q*30,0,7);g.fill();g.globalAlpha=1;
  const z=1+.5*Math.sin(Math.max(0,q)*Math.PI);g.translate(x,y);g.scale(z,z);g.translate(-x,-y);paint();g.restore();
}
function summary(){
  const p=G.me,best=Object.entries(G.dmg).sort((a,b)=>b[1]-a[1])[0];
  const team=field(p).map(u=>U[u.k].n+' '+'★'.repeat(u.s)).join(', ')||'Không có';
  $('sum').innerHTML=`<h2>${G.text}</h2><p>Trụ được ${G.round} vòng</p><p>Đội hình: ${team}</p><p>Gây sát thương nhất: ${best?U[best[0]].n+' ('+Math.round(best[1])+')':'Không có'}</p><button id="again">Chơi lại</button>`;
  $('sum').hidden=false;$('again').onclick=start;
}


/* ---- Kéo thả ---- */
let drag=null;
const stagePos=e=>{const b=$('game').getBoundingClientRect();return{x:(e.clientX-b.left)*800/b.width,y:(e.clientY-b.top)*360/b.height}};
function hit({x,y}){
  if(y>=BY-4){const i=Math.floor((x-253+1.5)/58);if(i>=0&&i<BENCH)return{a:'bench',i}}
  for(let i=0;i<9;i++){const s=spot(0,i);if(Math.abs(x-s.x)<=27&&y>=s.y-27&&y<s.y+7)return{a:'slots',i}}
  return null;
}
$('game').addEventListener('pointerdown',e=>{
  if(!G||drag||e.target.closest('button,#mc,#card,#hps,#buff,#meter,#inv'))return;
  const at=stagePos(e),from=hit(at);$('card').hidden=true;
  if(G.sel){ // đang chọn đồ: chạm lính để đeo
    const i=G.me.items.indexOf(G.sel);G.sel=null;
    if(i>=0&&(from?.a==='slots'||from?.a==='bench')&&G.me[from.a][from.i]){move({a:'items',i},from);ui();return}
  }
  if(G.sim&&from?.a!=='bench'&&from?.a!=='items'){ // đang đánh: chạm lính trên sân để xem
    const u=G.sim.filter(u=>u.hp>0&&Math.abs(at.x-u.x)<18&&at.y>u.y-40&&at.y<u.y+8).sort((a,b)=>b.y-a.y)[0];
    if(u)unitCard(u,u);return}
  if(!from||!G.me[from.a][from.i]||(from.a==='slots'&&G.phase!=='prep'))return;
  drag={from,id:e.pointerId,unit:G.me[from.a][from.i],start:at,...at};$('game').setPointerCapture(e.pointerId);
});
$('game').addEventListener('pointermove',e=>{if(drag&&e.pointerId===drag.id)Object.assign(drag,stagePos(e))});
$('game').addEventListener('pointerup',e=>{
  if(!G||!drag||e.pointerId!==drag.id)return;
  const at=stagePos(e),d=drag;drag=null;
  if(G.me[d.from.a][d.from.i]!==d.unit)return;
  if(Math.hypot(at.x-d.start.x,at.y-d.start.y)<6){
    if(d.from.a!=='items')return unitCard(d.unit);
    const it=ITEM[d.unit.i];G.sel=G.sel===d.unit?null:d.unit;
    if(G.sel)fx.push({k:'text',t:performance.now(),d:1800,x:484,y:120,c:'#7dfcff',s:it[1]+' '+it[2]+' · chạm lính để đeo'});
    return}
  G.sel=null;
  move(d.from,at.x<250?{a:'sell'}:hit(at));ui();
});
$('game').addEventListener('pointercancel',()=>drag=null);

/* ---- Máy quay: toạ độ theo ảnh gốc khung_may (1254x1254) ---- */
const CX=[265,523,775],CY=[397,652,904],CW=232,CH=228,ARROW_Y=1080,MS=.215,STOP=[800,1100,1400],WIN_MS=900,PUSH_MS=260;
const free=()=>(G.phase==='prep'||G.phase==='fight')&&!anim;
const canRoll=free;
const benchFull=()=>!G.me.bench.includes(null);
const canSpin=()=>canRoll()&&!benchFull()&&(G.free||G.me.gold>=3);
// ô cột 3 đang chờ: hai cột đầu đã giống nhau trên một đường
const PATHS=[[0,1,2],[3,4,5],[6,7,8],[0,4,8],[6,4,2]]; // đường chạy từ cột trái sang phải
const waiting=g=>PATHS.filter(l=>g[l[0]]===g[l[1]]);
let AC=null;
let lastSfx={};
function sfx(n){ // âm trong trận, chặn lặp quá dày
  const t=performance.now();if(t-(lastSfx[n]||0)<110)return;lastSfx[n]=t;
  if(n==='hit')beep(170,.05,.035,0,'sawtooth');
  if(n==='shot')beep(720,.04,.02,0,'triangle');
  if(n==='die')beep(90,.18,.05,0,'sine');
  if(n==='up'){beep(1319,.12,.07,0,'sine');beep(1760,.25,.07,.09,'sine')}
  if(n==='win')[523,659,784,1047,1319].forEach((f,i)=>beep(f,.18,.06,i*.1));
  if(n==='lose')[392,330,262,196].forEach((f,i)=>beep(f,.24,.06,i*.14,'triangle'));
}
function beep(f,d=.06,v=.05,delay=0,type='square'){
  try{AC=AC||new AudioContext();AC.resume();const o=AC.createOscillator(),a=AC.createGain(),t=AC.currentTime+delay;
    o.type=type;o.frequency.value=f;a.gain.setValueAtTime(v,t);a.gain.exponentialRampToValueAtTime(.001,t+d);
    o.connect(a);a.connect(AC.destination);o.start(t);o.stop(t+d)}catch(e){}
}
function pull(){
  if(!G||!canSpin())return;
  if(G.free)G.free=false;else G.me.gold-=3;
  const old=G.me.grid,held=[0,1,2].map(c=>old.length>0&&G.lock===c&&canLock()),grid=roll(G.me,held.includes(true)?old:null);
  anim={k:'spin',lucky:G.me.boost,t:performance.now(),old,grid,held,wins:lines(grid),paid:false};
  const wait=R(100)<40?waiting(grid):[];anim.wait=wait;anim.stop=[STOP[0],STOP[1],STOP[2]+(wait.length?900:0)];anim.done=[...held];anim.tick=0; // hồi hộp chỉ thỉnh thoảng, đỡ tốn giờ chuẩn bị
  G.me.grid=grid;buzz(30);beep(180,.12,.08);ui();
}
function push(col){
  if(!canRoll()||benchFull()||G.pushed||!G.me.grid.length)return;
  const old=G.me.grid,grid=shift(old,col),wins=lines(grid).filter(w=>w.i[1]-w.i[0]!==3); // đường dọc chỉ xoay vòng nên không tính
  G.me.boost=false;G.pushed=true;anim={k:'push',t:performance.now(),col,old,grid,wins,paid:false};
  G.me.grid=grid;ui();
}
function payout(now){
  anim.paid=true;anim.pt=now;
  if(!anim.wins.length){if(anim.wait?.length)beep(140,.3,.08,0,'sawtooth');return}
  [523,659,784,1047].forEach((f,i)=>beep(f,.16,.07,i*.09));
  const got=award(G.me,anim.wins);
  got.forEach((c,i)=>{
    if(c.coin){
      fx.push({k:'text',t:now+i*200,d:1100,x:484,y:100+(i%4)*19,c:'#ffd35c',s:'+ '+COIN_GOLD+' vàng'});
      for(let j=0;j<8;j++)fx.push({k:'coin',t:now+i*200+j*70,d:600,x:300+R(60),y:130+R(60)});return}
    if(c.luck){fx.push({k:'text',t:now+i*200,d:1100,x:484,y:100+(i%4)*19,c:'#7dff6a',s:'May mắn cho lượt quay sau!'});return}
    if(c.id)G.born[c.id]=now+i*90;
    fx.push({k:'text',t:now+i*200,d:1100,x:484,y:100+(i%4)*19,c:RARE[c.t][1],s:'+ '+U[c.k].n+' · '+RARE[c.t][0]+(c.sold?'  · hết chỗ, bán +'+c.sold:c.held?'  · chờ ghép sau trận':'  (+1 vàng)')})});
  buzz([40,40,60]);ui();
}
const ICON=['can','xa','sat','do','ho'].map(n=>img('icon_'+n+'.png'));ICON[COIN]=ART.vang;ICON[LUCK]=img('icon_mayman.png');
const sym=(g,v,x,y)=>{const im=ICON[v];if(im&&ok(im))g.drawImage(im,x-90,y-90,180,180)};
function luckFx(g,now,burst){
  g.save();g.beginPath();g.rect(40,25,1220,1140);g.clip();
  g.strokeStyle='rgba(125,255,106,'+(.45+.3*Math.sin(now/160))+')';g.lineWidth=24;g.strokeRect(62,47,1176,1096);
  if(burst){g.fillStyle='rgba(235,255,200,'+(.6*burst*Math.abs(Math.sin((1-burst)*Math.PI*3)))+')';g.fillRect(40,25,1220,1140)}
  const im=ICON[LUCK];
  if(ok(im))for(let n=0;n<14;n++){
    const size=70+n%3*18,y=(now*(.28+n%4*.05)+n*397)%1300-100,x=90+(n*367)%1080+Math.sin(now/300+n)*25;
    g.globalAlpha=.85;g.drawImage(im,x,y,size,size);
  }
  g.restore();
}
function drawMachine(now){
  const g=$('mc').getContext('2d'),k=MS*3;
  // may mắn: chớp + rung lúc trúng, icon rơi đến khi quay xong lượt may mắn
  const lucky=G.me.luck||(anim&&anim.lucky&&!anim.paid),lt=now-(G.luckAt||0),burst=lucky&&lt<900?1-lt/900:0;
  g.setTransform(k,0,0,k,-40*k,-25*k);g.clearRect(40,25,1220,1140);g.textAlign='center';
  g.save();if(burst)g.translate(Math.sin(now/18)*22*burst,Math.cos(now/23)*16*burst);
  if(ok(ART.may))g.drawImage(ART.may,40,25);
  const a=anim,el=a?now-a.t:0,dur=a?(a.k==='spin'?a.stop[2]+120:PUSH_MS):0;
  const tense=a&&a.k==='spin'&&a.wait.length&&el>a.stop[1]&&el<a.stop[2];
  if(a&&a.k==='spin'){
    for(let c=0;c<3;c++)if(!a.done[c]&&el>=a.stop[c]){a.done[c]=true;a.thud=now;beep(110+c*30,.1,.12,0,'triangle');buzz(25)}
    if(el<a.stop[2]&&now>a.tick){const p=Math.max(0,(el-a.stop[1])/(a.stop[2]-a.stop[1]));a.tick=now+(tense?90+p*170:80);beep(tense?500+p*700:320,.035,tense?.06:.025)}
  }
  const thud=a&&a.thud?Math.max(0,1-(now-a.thud)/140):0;if(thud)g.translate(0,Math.sin(thud*Math.PI*2)*12);
  for(let col=0;col<3;col++){
    g.save();g.beginPath();g.rect(CX[col]-CW/2,CY[0]-CH/2,CW,CY[2]-CY[0]+CH);g.clip();
    const grid=G.me.grid;
    if(a&&a.k==='spin'&&!a.held[col]&&el<a.stop[col]+120){
      const q=Math.min(1,el/a.stop[col]),total=14+col*4+(col===2&&a.wait.length?8:0);
      let pos=(1-q*(2-q))*total; // số ô còn phải chạy
      if(el>a.stop[col])pos=-Math.sin((el-a.stop[col])/120*Math.PI)*.12; // nảy khi dừng
      const base=Math.floor(pos);
      for(let y=-2;y<4;y++){const j=y+base; // j = hàng trên dải cuộn
        const v=j>=0&&j<3?grid[j*3+col]:j>=total&&j<total+3&&a.old.length?a.old[(j-total)*3+col]:((j*3+col*2)%7+7)%7;
        const sy=CY[0]+(j-pos)*254;
        if(q<.6){g.globalAlpha=.3;sym(g,v,CX[col],sy-70);g.globalAlpha=1} // vệt mờ khi quay nhanh
        sym(g,v,CX[col],sy)}
    }else if(a&&a.k==='push'&&a.col===col){
      const q=Math.min(1,el/PUSH_MS);
      for(let y=-1;y<3;y++)sym(g,a.old[((y+3)%3)*3+col],CX[col],CY[0]+(y+q)*254);
    }else for(let y=0;y<3;y++){
      const i=y*3+col,win=a&&a.paid&&a.wins.some(w=>w.i.includes(i));
      if(win){g.fillStyle='rgba(255,211,92,'+(.3+.3*Math.sin(now/80))+')';g.fillRect(CX[col]-CW/2,CY[y]-CH/2,CW,CH)}
      sym(g,grid[i],CX[col],CY[y]-(win?Math.abs(Math.sin(now/110))*14:0));
    }
    if(G.lock===col&&canLock()){g.strokeStyle='#ffd35c';g.lineWidth=14;g.strokeRect(CX[col]-CW/2+7,CY[0]-CH/2+7,CW-14,CY[2]-CY[0]+CH-14)}
    g.restore();
  }
  if(tense){const p=.5+.5*Math.sin(now/70);g.strokeStyle='rgba(255,90,60,'+(.5+.5*p)+')';g.lineWidth=16;
    g.strokeRect(CX[2]-CW/2+4,CY[0]-CH/2+4,CW-8,CY[2]-CY[0]+CH-8);
    g.strokeStyle='#ffd35c';g.lineWidth=10+p*14;
    for(const l of a.wait)for(const j of l)g.strokeRect(CX[j%3]-CW/2+14,CY[j/3|0]-CH/2+14,CW-28,CH-28)}
  if(a&&!a.paid&&el>=dur)payout(now);
  if(a&&a.paid&&a.wins.length){const q=(now-a.pt)/WIN_MS;if(q<1){
    for(const w of a.wins)for(const i of w.i)for(let n=0;n<10;n++){const r=40+q*(150+n%3*60),t=n*.63+i;
      g.fillStyle=n%2?'#ffd35c':'#fff';const z=22*(1-q);g.fillRect(CX[i%3]+Math.cos(t)*r-z/2,CY[i/3|0]+Math.sin(t)*r-z/2,z,z)}
    g.fillStyle='rgba(255,240,180,'+.45*Math.max(0,1-q*3)+')';g.fillRect(40,25,1220,1140)}}
  if(a&&a.paid){
    if(a.wins.length){g.lineCap='round';for(const w of a.wins){const p=i=>[CX[i%3],CY[i/3|0]];
      for(const[c,lw]of[['#000',26],['#ffd35c',14]]){g.strokeStyle=c;g.lineWidth=lw;g.beginPath();g.moveTo(...p(w.i[0]));g.lineTo(...p(w.i[2]));g.stroke()}}}
    if(now-a.pt>(a.wins.length?WIN_MS:80)){anim=null;ui()}
  }
  // mũi tên đẩy cột
  if(ok(ART.day))for(let c=0;c<3;c++){
    const on=canRoll()&&!benchFull()&&!G.pushed&&G.me.grid.length;g.globalAlpha=on?1:.35;
    g.drawImage(ART.day,CX[c]-60,ARROW_Y-60+(on?Math.sin(now/200)*8:0),120,120);g.globalAlpha=1}
  // cần gạc: kéo xuống rồi bật lại
  const t=a&&a.k==='spin'?el:9999,
    q=t<180?t/180:t<420?1:t<760?1-(t-420)/340:0,
    over=t>760&&t<960?Math.sin((t-760)/200*Math.PI)*.08:0,
    sy=1-1.65*q*q+over,PY=765;
  const arm=()=>{if(!ok(ART.can))return;g.save();g.translate(1160,PY);g.scale(1+q*.18,sy);g.drawImage(ART.can,1085-1160,395-PY);g.restore()};
  if(sy>0)arm();
  if(ok(ART.de))g.drawImage(ART.de,1025,640);
  if(sy<=0)arm();
  // giá quay
  const full=G.phase!=='over'&&benchFull(),shut=full,label=G.phase==='over'?'':full?'ĐẦY':G.free?'FREE':'3';
  g.font='bold 62px sans-serif';g.lineWidth=12;g.strokeStyle='#000';g.fillStyle=canSpin()?'#ffd35c':'#999';
  const lx=G.free||shut?1125:1100;g.strokeText(label,lx,1010);g.fillText(label,lx,1010);
  if(label==='3'&&ok(ART.vang))g.drawImage(ART.vang,1130,955,70,70);
  g.restore();
  if(lucky)luckFx(g,now,burst);
}
function ui(){
  const p=G.me,f=field(p),c=count(f),prep=G.phase==='prep',over=G.phase==='over';
  $('up').innerHTML=p.lv<5?`<b>▲${p.lv+2}</b><span><img src="assets/ui/ic_vang.png" alt="vàng">${COST[p.lv]}</span>`:'<b>MAX</b>';
  $('up').disabled=!prep||!!anim||p.lv>=5||p.gold<COST[p.lv];
  $('up').hidden=over;
  $('hp').textContent=p.hp;
  $('cnt').textContent='Quân '+f.length+'/'+cap(p);
  $('buff').innerHTML=c.map((n,i)=>({n,i,t:TRAITS[i].need.filter(x=>n>=x).length})).filter(x=>x.n).sort((a,b)=>b.t-a.t||b.n-a.n)
    .map(({n,i,t})=>{const tr=TRAITS[i],next=tr.need[t]??tr.need[tr.need.length-1];return `<div class="${t?'on':''}" data-v="${i}" title="${tr.n}">${badge(tr,t)}<b>${n}/${next}</b></div>`}).join('');
  // tỉ lệ bậc ở cấp máy hiện tại, màu = độ hiếm
  $('rate').innerHTML=RARE.map(([n,col],t)=>`<b style="color:${col};border-color:${col}" title="${n}">${RATE[p.lv][t]}%</b>`).join('');
  side();
}
// huy hiệu tộc nhỏ: viền đồng/bạc/vàng theo mốc đạt được, chưa đủ thì xám
const badge=(tr,t)=>{const k=!t?'xam':t===tr.need.length?'vang':tr.need.length===3&&t===2?'bac':'dong';
  return `<span class="huy"><img src="assets/ui/toc/huy_${k}.png" alt=""><img src="assets/ui/toc/${tr.k}${t?'':'_mo'}.png" alt=""></span>`};
/* ---- Cột phải: bảng máu ---- */
let sideHtml='';
function side(){
  const p=G.me,h=[p,...G.bots].sort((a,b)=>b.hp-a.hp).map(x=>`<div class="hp" style="color:${x===p?'#ffd35c':x===G.foe&&G.phase!=='prep'?'#ff8a75':'#fff'}">${G.phase==='prep'&&G.pool.includes(x)?SWORDS:''}${x.name}<b>${x.hp}</b></div>`).join('');
  if(h!==sideHtml)$('hps').innerHTML=sideHtml=h;
}
/* ---- Xếp hạng sát thương của trận: quân mình (xanh) và đối thủ (đỏ) ---- */
const METRIC=[['Gây ra',u=>u.stat.p+u.stat.m],['Chịu đòn',u=>u.stat.taken],['Hồi+khiên',u=>u.stat.heal]];
let metric=0,folded=false,meterAt=0,meterHtml='';
function renderMeter(){
  let h='';
  if(G.meter.length){
    const[name,val]=METRIC[metric],list=G.meter.slice().sort((a,b)=>val(b)-val(a)).slice(0,6),top=Math.max(1,val(list[0]));
    h=folded?'<button data-a="fold">Dame ▾</button>':`<nav><button data-a="metric">${name} ▸</button><button data-a="fold" aria-label="Thu gọn">▴</button></nav>`+
      list.map(u=>`<div class="${u.side?'foe':''}"><i style="background-image:url(assets/units/${U[u.k].v===5?'quai':'nhan'}/${U[u.k].f}.png)"></i><span><em style="width:${val(u)/top*100}%"></em></span><b>${Math.round(val(u))}</b></div>`).join('');
  }
  if(h!==meterHtml)$('meter').innerHTML=meterHtml=h;
}
$('meter').onpointerdown=e=>{const a=e.target.closest('[data-a]')?.dataset.a;if(!G||!a)return;if(a==='fold')folded=!folded;else metric=(metric+1)%3;renderMeter()};
/* ---- Kho đồ: 18 ô dưới máy quay; kéo vào lính, hoặc chạm món rồi chạm lính ---- */
let invHtml='';
function renderInv(){
  const items=G.me.items,more=items.length-18; // dư quá 18 (ván rất dài): ô cuối ghi +N, dùng bớt thì hiện ra
  const h=[...Array(18)].map((_,i)=>{const it=items[i];return it?`<div data-i="${i}" class="${it===G.sel?'sel':''}" title="${ITEM[it.i][1]} ${ITEM[it.i][2]}"><img src="assets/items/${ITEM[it.i][0]}.png" alt="${ITEM[it.i][1]}" draggable="false">${i===17&&more>0?`<b>+${more}</b>`:''}</div>`:'<div></div>'}).join('');
  if(h!==invHtml)$('inv').innerHTML=invHtml=h;
}
$('inv').onpointerdown=e=>{
  const c=e.target.closest('[data-i]');if(!G||drag||!c)return;
  const i=+c.dataset.i,at=stagePos(e);$('card').hidden=true;
  drag={from:{a:'items',i},id:e.pointerId,unit:G.me.items[i],start:at,...at};$('game').setPointerCapture(e.pointerId);
};
/* ---- Thẻ xem chỉ số / buff (chạm vào lính hoặc ô buff) ---- */
function openCard(h){$('card').innerHTML=h;$('card').hidden=false}
function unitCard(u,live){
  const d=U[u.k];
  if(d.v===5){const m=live;return openCard(`<h3>${d.n}</h3><div class="st"><span>Máu <b>${Math.max(0,Math.ceil(m.hp))}/${Math.round(m.max)}</b></span><span>Công <b>${Math.round(m.atk)}</b></span><span>Giáp <b>${m.arm}</b></span></div>`)}
  const f=field(G.me),s=live||mk(u,0,G.me.slots.indexOf(u)<0?8:G.me.slots.indexOf(u),tiers(f),f.length),items=(u.it||u.items||[]).map(i=>ITEM[i][1]).join(', ');
  openCard(`<h3 style="color:${RARE[u.t][1]}">${d.n} ${'★'.repeat(u.s)}</h3><small>${RARE[u.t][0]} · ${RN[d.v]}</small>
    <div class="tags">${traitsOf(u.k).map(t=>`<span>${badge(t,(live?live.T:tiers(f))[t.k]||0)}${t.n}</span>`).join('')}</div>
    <div class="st"><span>Máu <b>${live?Math.max(0,Math.ceil(s.hp))+'/':''}${Math.round(s.max)}</b></span><span>Công <b>${Math.round(s.atk)}</b></span><span>Tốc đánh <b>${(1/s.as).toFixed(2)}</b></span><span>Giáp <b>${Math.round(s.arm)}</b></span><span>Kháng phép <b>${Math.round(s.mr)}</b></span><span>Tầm <b>${s.range>50?'Xa':'Gần'}</b></span></div>
    <div class="mana"><i style="width:${s.mana/s.maxMana*100}%"></i><b>Mana ${Math.floor(s.mana)}/${s.maxMana}</b></div>
    <p><b>${SKILL[d.f].n}:</b> ${SKILL[d.f].d(s)}</p>${items?`<small>Đồ: ${items}</small>`:''}`);
}
function buffCard(i){
  const tr=TRAITS[i],n=count(field(G.me))[i],t=tr.need.filter(x=>n>=x).length;
  openCard(`<div class="tags"><span>${badge(tr,t)}</span><h3>${tr.n}: ${tr.buff}</h3></div><small>Đang có ${n} loại trên sân</small>
    ${tr.d.map((d,j)=>`<p class="${t===j+1||(tr.k==='trieudinh'&&t>j)?'on':''}">(${tr.need[j]}) ${d}</p>`).join('')}
    <p><small>Lính: ${tr.u.map(f=>U[KEY[f]]).map(u=>`<span style="color:${RARE[u.t][1]}">${u.n}</span>`).join(', ')}</small></p>`);
}
$('card').onclick=()=>$('card').hidden=true;
$('buff').onpointerdown=e=>{const c=e.target.closest('[data-v]');if(G&&c)buffCard(+c.dataset.v)};
$('mc').onpointerdown=e=>{
  if(!G)return;const b=$('mc').getBoundingClientRect();
  const x=40+(e.clientX-b.left)/b.width*1205,y=25+(e.clientY-b.top)/b.height*1125;
  if(x>1010)return pull();
  const col=CX.findIndex(cx=>Math.abs(x-cx)<129);if(col<0)return;
  if(y>1010)return push(col);
  if(y>270&&free()&&G.me.grid.length&&canLock()){G.lock=G.lock===col?-1:col}
};
$('up').onclick=()=>{const p=G.me;if(free()&&p.gold>=COST[p.lv]){p.gold-=COST[p.lv++];ui()}};
$('quit').onclick=()=>{G=null;anim=null;cancelAnimationFrame(loop);show('lobby')};
$('bot').onclick=start;
