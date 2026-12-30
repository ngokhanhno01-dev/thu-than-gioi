/* Đấu máy: bản thử. Số liệu tạm */
const RN=['Nhân','Thú','Linh','Vong'],COL=['#4f8fe0','#d9772f','#45b36b','#9a6ad6'];
const NAME=[['Dân binh','Cung thủ','Lính khiên','Kỵ sĩ','Đại tướng'],['Sói con','Lợn chiến','Người Sói','Gấu chiến','Voi trưởng'],['Đom đóm','Cung lá','Tư tế','Vệ binh cây','Nữ hoàng'],['Xương khô','Xác sống','Cung xương','Pháp sư','Rồng xương']];
const RANGED=['0.1','2.0','2.1','2.2','2.4','3.2','3.3'];
const RATE=[[80,20,0,0,0],[60,30,10,0,0],[45,33,20,2,0],[30,35,27,7,1],[20,28,32,16,4],[15,20,30,27,8]],COST=[10,20,36,56,80],FIELD=9;
let G=null,loop=0,last=0;
/* Sprite: khoá 'tộc.bậc' (đếm từ 0). Dải 8 khung 80x76: 0-3 đi, 4-7 đánh */
const SPR={};
if(typeof Image!=='undefined')for(const[k,f]of[['0.2','nhan_3']]){SPR[k]=new Image();SPR[k].src='assets/units/'+f+'.png'}
const R=n=>Math.random()*n|0;
const power=u=>(u.t+1)*[1,2.2,5][u.s];
function cell(lv){let x=R(100),t=0;while(x>=RATE[lv][t])x-=RATE[lv][t++];return{r:R(4),t,s:0}}
function add(p,c){p.units.push({r:c.r,t:c.t,s:0});
  for(let s=0;s<2;s++){const m=p.units.filter(u=>u.r===c.r&&u.t===c.t&&u.s===s);
    if(m.length>=3){p.units=p.units.filter(u=>!m.slice(0,3).includes(u));p.units.push({r:c.r,t:c.t,s:s+1})}}}
const field=p=>p.units.filter(u=>!u.off).sort((a,b)=>power(b)-power(a)).slice(0,FIELD);
const count=f=>[0,1,2,3].map(r=>new Set(f.filter(u=>u.r===r).map(u=>u.t)).size);

function spin(p){
  const me=p===G.me,c=count(field(p));
  p.grid=[...Array(9)].map((_,i)=>{
    if(me&&G.lock===i%3&&c[0]>=3&&p.grid[i])return p.grid[i];
    if(c[2]>=5&&R(100)<8){const b=field(p).find(u=>u.s<2);if(b)return{r:b.r,t:b.t,s:0,w:1}}
    return cell(p.lv)});
  p.grid.forEach(x=>add(p,x));
  for(let i=0;i<9;i+=3){const[a,b,d]=p.grid.slice(i,i+3);if(a.r===b.r&&b.r===d.r)p.gold+=2}
}
function start(){
  G={round:0,me:{name:'Bạn',hp:100,gold:0,lv:0,units:[],grid:[]},bots:[...Array(7)].map((_,i)=>({name:'Máy '+(i+1),hp:100,gold:0,lv:0,units:[],grid:[]})),lock:-1};
  show('game');fit();cancelAnimationFrame(loop);last=performance.now();next();loop=requestAnimationFrame(tick);
}
function next(){
  const p=G.me;G.round++;G.phase='prep';G.time=30;G.sim=null;
  p.gold+=10+Math.min(5,p.gold/10|0);
  G.bots.filter(b=>b.hp>0).forEach(b=>{b.lv=Math.min(5,G.round/2|0);spin(b);if(G.round>2&&R(2))spin(b)});
  G.free=true;const a=G.bots.filter(b=>b.hp>0);G.foe=a[R(a.length)];ui();
}
function mk(u,side,i,c){
  const m=[1,1.8,3.2][u.s],hp=[40,60,95,140,220][u.t]*m;
  const o={...u,side,hp,max:hp,atk:[6,10,13,20,32][u.t]*m,range:RANGED.includes(u.r+'.'+u.t)?120:22,cd:0,as:.9,arm:0,x:side?430-i*18:20+i*18,y:60+(i%4)*38,c};
  if(c[0]>=2)o.arm=2;if(c[0]>=5){o.atk*=1.25;o.arm=6}
  if(u.r===1&&c[1]>=2)o.as=.7;
  if(c[2]>=3&&o.range>50)o.range+=50;
  return o;
}
function fight(){
  G.phase='fight';G.time=40;G.sim=[];
  [G.me,G.foe].forEach((p,side)=>{const f=field(p),c=count(f);
    if(c[3]>=5)f.push({r:3,t:4,s:0});
    f.sort((a,b)=>RANGED.includes(a.r+'.'+a.t)-RANGED.includes(b.r+'.'+b.t)).reverse().forEach((u,i)=>G.sim.push(mk(u,side,i,c)))});
  ui();
}
function step(dt){
  const S=G.sim;
  for(const u of S){
    if(u.hp<=0)continue;
    if(u.c[2]>=2)u.hp=Math.min(u.max,u.hp+u.max*.015*dt);
    let e=null,d=1e9;for(const v of S)if(v.side!==u.side&&v.hp>0){const k=Math.abs(v.x-u.x);if(k<d){d=k;e=v}}
    if(!e)continue;u.cd-=dt;
    u.walk=d>u.range;
    if(d>u.range)u.x+=Math.sign(e.x-u.x)*45*dt;
    else if(u.cd<=0){u.cd=u.as;const dmg=Math.max(1,u.atk-e.arm);e.hp-=dmg;u.hit=.12;
      if(u.r===1&&u.c[1]>=3)u.hp=Math.min(u.max,u.hp+dmg*.3);
      if(e.hp<=0)die(e)}
  }
}
function die(u){
  if(u.r===3&&!u.again&&u.c[3]>=2&&R(100)<20){u.again=1;u.hp=u.max*.5;return}
  if(u.r===3&&u.t>0&&u.c[3]>=3)G.sim.push(mk({r:3,t:0,s:0},u.side,0,u.c)),G.sim.at(-1).x=u.x;
  if(u.c[1]>=5)G.sim.forEach(v=>{if(v.side===u.side&&v.r===1)v.atk*=1.12});
}
function end(){
  const alive=s=>G.sim.filter(u=>u.side===s&&u.hp>0),sum=s=>alive(s).reduce((a,u)=>a+u.hp,0);
  const win=sum(0)>=sum(1),loser=win?G.foe:G.me;
  loser.hp=Math.max(0,loser.hp-2-G.round-alive(win?0:1).length);if(win)G.me.gold+=2;
  // các cặp máy còn lại: so sức mạnh đội hình
  const rest=G.bots.filter(b=>b!==G.foe&&b.hp>0).sort(()=>Math.random()-.5);
  for(let i=0;i+1<rest.length;i+=2){const[a,b]=[rest[i],rest[i+1]],s=p=>field(p).reduce((n,u)=>n+power(u),0)*(.8+Math.random()*.4);const l=s(a)>s(b)?b:a;l.hp=Math.max(0,l.hp-4-G.round-R(4))}
  G.phase='result';G.time=2.5;G.text=win?'THẮNG':'THUA';ui();
}
function tick(now){
  const dt=Math.min(.05,(now-last)/1000);last=now;
  if(!G)return;G.time-=dt;
  if(G.phase==='prep'){if(G.time<=0)fight()}
  else if(G.phase==='fight'){step(dt);if(G.time<=0||[0,1].some(s=>!G.sim.some(u=>u.side===s&&u.hp>0)))end()}
  else if(G.phase==='result'&&G.time<=0){
    const left=G.bots.filter(b=>b.hp>0).length;
    if(G.me.hp<=0||!left){G.phase='over';G.text=G.me.hp>0?'BẠN VÔ ĐỊCH!':'Bạn hạng '+(left+1)+'/8';ui()}else next()}
  draw();loop=requestAnimationFrame(tick);
}
function draw(){
  const g=$('cv').getContext('2d');g.clearRect(0,0,450,220);
  g.textAlign='center';g.font='9px sans-serif';
  const list=G.sim||field(G.me).map((u,i)=>({...u,side:0,x:30+(i%3)*55,y:60+(i/3|0)*55,hp:1,max:1}));
  for(const u of list){if(u.hp<=0)continue;const r=8+u.t*2+u.s*2;
    g.fillStyle=u.hit>0?'#fff':COL[u.r];if(u.hit>0)u.hit-=.016;
    const im=SPR[u.r+'.'+u.t];
    if(im&&im.complete&&im.naturalWidth){
      const k=.65+u.s*.1,w=80*k,h=76*k,since=u.as-u.cd;
      const fr=G.phase!=='fight'?0:!u.walk&&u.cd>0&&since<.4?4+Math.min(3,since*10|0):u.walk?(performance.now()/130|0)%4:0;
      g.save();g.imageSmoothingEnabled=false;g.translate(u.x,u.y+r/2);if(u.side)g.scale(-1,1);
      if(u.hit>0)g.filter='brightness(2)';
      g.drawImage(im,fr*80,0,80,76,-w/2,-h,w,h);g.restore();
    }else g.fillRect(u.x-r/2,u.y-r,r,r*1.5);
    g.fillStyle='#000';g.fillRect(u.x-10,u.y-r-(SPR[u.r+'.'+u.t]?30:6),20,3);g.fillStyle=u.side?'#f55':'#6e6';g.fillRect(u.x-10,u.y-r-(SPR[u.r+'.'+u.t]?30:6),20*u.hp/u.max,3);
    g.fillStyle='#fff';g.fillText(NAME[u.r][u.t]+'★'.repeat(u.s),u.x,u.y+r/2+10)}
  if(G.phase==='result'||G.phase==='over'){g.font='bold 30px serif';g.fillStyle='#ffd35c';g.fillText(G.text,225,35)}
  $('info').textContent='Vòng '+G.round+' · '+(G.phase==='prep'?'Chuẩn bị '+Math.ceil(G.time)+'s':'Giao tranh')+' · đấu '+G.foe.name;
}
function ui(){
  const p=G.me,f=field(p),c=count(f),prep=G.phase==='prep';
  $('grid').innerHTML=[...Array(9)].map((_,i)=>{const x=p.grid[i];return `<div data-col="${i%3}" style="background:${x?COL[x.r]:'#333'};border-color:${G.lock===i%3?'#ffd35c':'transparent'}">${x?(x.w?'✦ ':'')+NAME[x.r][x.t]:'?'}</div>`}).join('');
  $('spin').textContent=G.phase==='over'?'Chơi lại':'Quay '+(G.free?'(miễn phí)':'3 vàng');
  $('spin').disabled=G.phase!=='over'&&(!prep||(!G.free&&p.gold<3));
  $('up').textContent=p.lv<5?'Nâng máy '+(p.lv+1)+' ('+COST[p.lv]+')':'Máy tối đa';
  $('up').disabled=!prep||p.lv>=5||p.gold<COST[p.lv];$('ready').disabled=!prep;
  $('gold').textContent='Vàng '+p.gold+' · Máu '+p.hp;
  $('buff').textContent=RN.map((n,r)=>n+' '+c[r]+(c[r]>=5?' ★★★':c[r]>=3?' ★★':c[r]>=2?' ★':'')).join(' · ')+' · '+f.length+'/'+FIELD;
  $('roster').innerHTML=p.units.map((u,i)=>`<button data-i="${i}" style="background:${COL[u.r]};opacity:${f.includes(u)?1:.4}">${NAME[u.r][u.t]}${'★'.repeat(u.s)}</button>`).join('');
  $('hps').innerHTML=[p,...G.bots].sort((a,b)=>b.hp-a.hp).map(x=>`<div style="color:${x===p?'#ffd35c':x===G.foe?'#ff8a75':'#fff'}">${x.name}<b>${x.hp}</b></div>`).join('');
}
$('spin').onclick=()=>{if(G.phase==='over')return start();if(G.phase!=='prep')return;if(G.free)G.free=false;else if(G.me.gold>=3)G.me.gold-=3;else return;spin(G.me);ui()};
$('up').onclick=()=>{const p=G.me;if(p.gold>=COST[p.lv]){p.gold-=COST[p.lv++];ui()}};
$('ready').onclick=()=>{if(G.phase==='prep')fight()};
$('grid').onclick=e=>{const k=e.target.dataset.col;if(k===undefined||count(field(G.me))[0]<3)return;G.lock=G.lock===+k?-1:+k;ui()};
$('roster').onclick=e=>{const u=G.me.units[e.target.dataset.i];if(u&&G.phase==='prep'){u.off=!u.off;ui()}};
$('quit').onclick=()=>{G=null;cancelAnimationFrame(loop);show('lobby')};
$('bot').onclick=start;
