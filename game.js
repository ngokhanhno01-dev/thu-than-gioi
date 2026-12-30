/* Đấu máy: bản thử. Số liệu tạm */
const RN=['Nhân','Thú','Linh','Vong'],COL=['#4f8fe0','#d9772f','#45b36b','#9a6ad6'];
const NAME=[['Dân binh','Cung thủ','Lính khiên','Kỵ sĩ','Đại tướng'],['Sói con','Lợn chiến','Người Sói','Gấu chiến','Voi trưởng'],['Đom đóm','Cung lá','Tư tế','Vệ binh cây','Nữ hoàng'],['Xương khô','Xác sống','Cung xương','Pháp sư','Rồng xương']];
const RANGED=['0.1','2.0','2.1','2.2','2.4','3.2','3.3'];
const RATE=[[80,20,0,0,0],[60,30,10,0,0],[45,33,20,2,0],[30,35,27,7,1],[20,28,32,16,4],[15,20,30,27,8]],COST=[10,20,36,56,80],FIELD=9,PREP=30,LOCK=5; // chuẩn bị 30s, 5s cuối (sau giây 25) khoá máy
const RARE=[['Thường','#c9c9c9'],['Hiếm','#4aa8ff'],['Sử thi','#c77dff'],['Huyền thoại','#ffa03a'],['Truyền thuyết','#ff5555']];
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

const LINES=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
const WILD=-1,COIN=4,COIN_GOLD=10; // 0-3: tộc, 4: xu
function roll(p,old){ // 9 ô: tộc, xu (hoặc Wild)
  const c=count(field(p)),me=p===G.me;
  return [...Array(9)].map((_,i)=>me&&old&&G.lock===i%3&&c[0]>=3?old[i]:c[2]>=5&&R(100)<8?WILD:R(5));
}
function lines(g){ // đường 3 ô giống nhau: {i:ô, r:tộc, key}
  return LINES.map((l,n)=>{const v=l.map(i=>g[i]).filter(x=>x!==WILD);
    if(v.some(x=>x!==v[0]))return null;const r=v.length?v[0]:R(4);return{i:l,r,key:n+'.'+(v.length?r:'w')}}).filter(Boolean);
}
function award(p,wins){ // đường tộc: 1 lính (bậc theo cấp máy) +1 vàng; đường xu: +COIN_GOLD
  return wins.map(w=>{if(w.r===COIN){p.gold+=COIN_GOLD;return{r:COIN}}const c={r:w.r,t:cell(p.lv).t,s:0};add(p,c);p.gold++;return c});
}
const shift=(g,col)=>{const n=g.slice();for(let y=0;y<3;y++)n[y*3+col]=g[((y+2)%3)*3+col];return n}; // đẩy cột xuống 1 ô
function botSpin(p){p.grid=roll(p);award(p,lines(p.grid))}

function start(){
  anim=null;fx=[];G={round:0,me:{name:'Bạn',hp:100,gold:0,lv:0,units:[],grid:[]},bots:[...Array(7)].map((_,i)=>({name:'Máy '+(i+1),hp:100,gold:0,lv:0,units:[],grid:[]})),lock:-1};
  show('game');fit();cancelAnimationFrame(loop);last=performance.now();next();loop=requestAnimationFrame(tick);
}
function next(){
  const p=G.me;G.round++;G.phase='prep';G.time=PREP;G.locked=false;G.sim=null;
  p.gold+=10+Math.min(5,p.gold/10|0);G.pushed=false;
  G.bots.filter(b=>b.hp>0).forEach(b=>{b.lv=Math.min(5,G.round/2|0);for(let i=0;i<4+(G.round>3);i++)botSpin(b)});
  G.free=true;const a=G.bots.filter(b=>b.hp>0);G.foe=a[R(a.length)];ui();
}
function mk(u,side,i,c){
  const m=[1,1.8,3.2][u.s],hp=[40,60,95,140,220][u.t]*m;
  const o={...u,side,hp,max:hp,atk:[6,10,13,20,32][u.t]*m,range:RANGED.includes(u.r+'.'+u.t)?120:22,cd:0,as:.9,arm:0,...spot(side,i),c};
  if(c[0]>=2)o.arm=2;if(c[0]>=5){o.atk*=1.25;o.arm=6}
  if(u.r===1&&c[1]>=2)o.as=.7;
  if(c[2]>=3&&o.range>50)o.range+=50;
  return o;
}
const spot=(side,i)=>({x:side?515+(i/4|0)*40+(i%4)*5:452-(i/4|0)*40-(i%4)*5,y:244+(i%4)*29});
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
    else if(u.cd<=0){u.cd=u.as;if(u.range>50)fx.push({k:'shot',t:performance.now(),d:180,x:u.x,y:u.y-14,X:e.x,Y:e.y-14,c:COL[u.r]});const dmg=Math.max(1,u.atk-e.arm);e.hp-=dmg;u.hit=.12;
      if(u.r===1&&u.c[1]>=3)u.hp=Math.min(u.max,u.hp+dmg*.3);
      if(e.hp<=0)die(e)}
  }
}
function die(u){
  fx.push({k:'puff',t:performance.now(),d:450,x:u.x,y:u.y-10,c:COL[u.r]});
  if(u.r===3&&!u.again&&u.c[3]>=2&&R(100)<20){u.again=1;u.hp=u.max*.5;return}
  if(u.r===3&&u.t>0&&u.c[3]>=3)G.sim.push(mk({r:3,t:0,s:0},u.side,0,u.c)),G.sim.at(-1).x=u.x;
  if(u.c[1]>=5)G.sim.forEach(v=>{if(v.side===u.side&&v.r===1)v.atk*=1.12});
}
function end(){
  const alive=s=>G.sim.filter(u=>u.side===s&&u.hp>0),sum=s=>alive(s).reduce((a,u)=>a+u.hp,0);
  const win=sum(0)>=sum(1),loser=win?G.foe:G.me;
  const draw0=!G.sim.length;if(!draw0){loser.hp=Math.max(0,loser.hp-2-G.round-alive(win?0:1).length);if(win)G.me.gold+=2}
  // các cặp máy còn lại: so sức mạnh đội hình
  const rest=G.bots.filter(b=>b!==G.foe&&b.hp>0).sort(()=>Math.random()-.5);
  for(let i=0;i+1<rest.length;i+=2){const[a,b]=[rest[i],rest[i+1]],s=p=>field(p).reduce((n,u)=>n+power(u),0)*(.8+Math.random()*.4);const l=s(a)>s(b)?b:a;l.hp=Math.max(0,l.hp-4-G.round-R(4))}
  G.phase='result';G.time=2.5;G.text=draw0?'HOÀ':win?'THẮNG':'THUA';ui();
}
function tick(now){
  const dt=Math.min(.05,(now-last)/1000);last=now;
  if(!G)return;G.time-=dt;
  if(G.phase==='prep'){if(G.time<=0&&!anim)fight()}
  else if(G.phase==='fight'){step(dt);if(G.time<=0||[0,1].some(s=>!G.sim.some(u=>u.side===s&&u.hp>0)))end()}
  else if(G.phase==='result'&&G.time<=0){
    const left=G.bots.filter(b=>b.hp>0).length;
    if(G.me.hp<=0||!left){G.phase='over';G.text=G.me.hp>0?'BẠN VÔ ĐỊCH!':'Bạn hạng '+(left+1)+'/8';ui()}else next()}
  draw(now);drawMachine(now);loop=requestAnimationFrame(tick);
}
/* ---- Sân đấu ---- */
let fx=[],anim=null;
const img=f=>{const i=new Image();i.src='assets/ui/'+f;return i};
const ART={may:img('khung_may.png'),can:img('can_gat.png'),de:img('de_gat.png'),day:img('ic_day.png'),vang:img('ic_vang.png'),toc:[0,1,2,3].map(r=>img('toc_'+r+'.png'))};
const ok=i=>i.complete&&i.naturalWidth;
function draw(now){
  const g=$('cv').getContext('2d');g.setTransform(2,0,0,2,0,0);g.clearRect(0,0,800,360);
  g.textAlign='center';
  const list=(G.sim||field(G.me).map((u,i)=>({...u,side:0,...spot(0,i),hp:1,max:1}))).filter(u=>u.hp>0).sort((a,b)=>a.y-b.y);
  for(const u of list){
    const h=22+u.t*4+u.s*4,w=h*.7;
    // lính mới rơi xuống sân
    const born=!G.sim&&G.born&&G.born[u.r+'.'+u.t+'.'+u.s],q=born?Math.min(1,(now-born)/350):1,lift=(1-q)*(1-q)*60;
    g.fillStyle='#0005';g.beginPath();g.ellipse(u.x,u.y+2,w*.7,3,0,0,7);g.fill();
    g.fillStyle=u.hit>0?'#fff':COL[u.r];if(u.hit>0)u.hit-=.016;
    const im=SPR[u.r+'.'+u.t],spr=im&&ok(im);
    const lunge=G.phase==='fight'&&!u.walk&&u.cd>u.as-.15?(u.side?-5:5):0;
    const bob=u.walk?Math.abs(Math.sin(now/90+u.y))*3:Math.sin(now/300+u.x)*.8;
    if(spr){
      const k=.75+u.s*.12,W=80*k,H=76*k,since=u.as-u.cd;
      const fr=G.phase!=='fight'?0:!u.walk&&u.cd>0&&since<.4?4+Math.min(3,since*10|0):u.walk?(now/130|0)%4:0;
      g.save();g.imageSmoothingEnabled=false;g.translate(u.x,u.y+4-lift);if(u.side)g.scale(-1,1);
      if(u.hit>0)g.filter='brightness(2)';
      g.drawImage(im,fr*80,0,80,76,-W/2,-H,W,H);g.restore();
    }else{g.fillRect(u.x-w/2+lunge,u.y-h-bob-lift,w,h);g.strokeStyle='#1a1020';g.lineWidth=1.5;g.strokeRect(u.x-w/2+lunge,u.y-h-bob-lift,w,h)}
    const top=u.y-(spr?44:h+8)-lift;
    if(G.phase==='fight'){g.fillStyle='#000';g.fillRect(u.x-11,top,22,4);g.fillStyle=u.side?'#f55':'#6e6';g.fillRect(u.x-10,top+1,20*Math.max(0,u.hp)/u.max,2)}
    if(u.s){g.font='9px sans-serif';g.fillStyle='#ffd35c';g.fillText('★'.repeat(u.s),u.x,top-2)}
  }
  fx=fx.filter(f=>now-f.t<f.d);
  for(const f of fx){const q=(now-f.t)/f.d;if(q<0)continue;
    if(f.k==='shot'){g.fillStyle='#fff';g.fillRect(f.x+(f.X-f.x)*q-3,f.y+(f.Y-f.y)*q-2,6,3);g.fillStyle=f.c;g.fillRect(f.x+(f.X-f.x)*q-6,f.y+(f.Y-f.y)*q-1,4,2)}
    if(f.k==='puff'){g.globalAlpha=1-q;g.fillStyle=f.c;for(let i=0;i<8;i++){const a=i*.8;g.fillRect(f.x+Math.cos(a)*q*24-2,f.y+Math.sin(a)*q*18-2,5*(1-q)+1,5*(1-q)+1)}g.globalAlpha=1}
    if(f.k==='coin'&&ok(ART.vang)){const e=q*q;g.drawImage(ART.vang,f.x+(268-f.x)*e-8,f.y+(16-f.y)*e-8-Math.sin(q*Math.PI)*30,16,16)}
    if(f.k==='text'){g.globalAlpha=Math.min(1,3-3*q);g.font='bold 13px sans-serif';g.lineWidth=3;g.strokeStyle='#000';g.strokeText(f.s,f.x,f.y-q*22);g.fillStyle=f.c;g.fillText(f.s,f.x,f.y-q*22);g.globalAlpha=1}
  }
  if(G.phase==='result'||G.phase==='over'){g.font='bold 32px serif';g.lineWidth=5;g.strokeStyle='#000';g.strokeText(G.text,484,130);g.fillStyle='#ffd35c';g.fillText(G.text,484,130)}
  $('info').textContent='Vòng '+G.round+' · '+(G.phase==='prep'?'Chuẩn bị':G.phase==='fight'?'Giao tranh':'Kết quả')+' · đấu '+G.foe.name;
  const prep=G.phase==='prep',left=Math.max(0,G.time);
  $('tfill').style.width=(prep?left/PREP*100:0)+'%';
  $('time').classList.toggle('lock',prep&&left<=LOCK);
  $('ttext').textContent=!prep?'':left<=LOCK?'Khoá máy · vào trận sau '+Math.ceil(left)+'s':Math.ceil(left)+'s';
  if(prep&&left<=LOCK&&!G.locked){G.locked=true;G.lock=-1}
}

/* ---- Máy quay: toạ độ theo ảnh gốc khung_may (1254x1254) ---- */
const CX=[265,523,775],CY=[397,652,904],CW=232,CH=228,ARROW_Y=1080,MS=.215,STOP=[800,1100,1400],WIN_MS=900,PUSH_MS=260;
const free=()=>G.phase==='prep'&&!anim;
const canRoll=()=>free()&&G.time>LOCK;
const canSpin=()=>canRoll()&&(G.free||G.me.gold>=3);
function pull(){
  if(!G||!canSpin())return;
  if(G.free)G.free=false;else G.me.gold-=3;
  const old=G.me.grid,grid=roll(G.me,old.length?old:null);
  const held=[0,1,2].map(c=>old.length&&G.lock===c&&count(field(G.me))[0]>=3);
  anim={k:'spin',t:performance.now(),old,grid,held,wins:lines(grid),paid:false};
  G.me.grid=grid;navigator.vibrate?.(30);ui();
}
function push(col){
  if(!canRoll()||G.pushed||!G.me.grid.length)return;
  const old=G.me.grid,grid=shift(old,col),had=new Set(lines(old).map(w=>w.key));
  G.pushed=true;anim={k:'push',t:performance.now(),col,old,grid,wins:lines(grid).filter(w=>!had.has(w.key)),paid:false};
  G.me.grid=grid;ui();
}
function payout(now){
  anim.paid=true;anim.pt=now;
  if(!anim.wins.length)return;
  const got=award(G.me,anim.wins);G.born=G.born||{};
  got.forEach((c,i)=>{
    if(c.r===COIN){
      fx.push({k:'text',t:now+i*200,d:1100,x:484,y:100+(i%4)*19,c:'#ffd35c',s:'+ '+COIN_GOLD+' vàng'});
      for(let j=0;j<8;j++)fx.push({k:'coin',t:now+i*200+j*70,d:600,x:300+R(60),y:130+R(60)});return}
    for(const u of G.me.units)if(u.r===c.r&&u.t===c.t)G.born[u.r+'.'+u.t+'.'+u.s]=now+i*90;
    fx.push({k:'text',t:now+i*200,d:1100,x:484,y:100+(i%4)*19,c:RARE[c.t][1],s:'+ '+NAME[c.r][c.t]+' · '+RARE[c.t][0]+'  (+1 vàng)'})});
  navigator.vibrate?.([40,40,60]);ui();
}
const sym=(g,v,x,y)=>{
  if(v===WILD){g.font='bold 150px sans-serif';g.fillStyle='#ffd35c';g.fillText('✦',x,y+52)}
  else if(v===COIN){if(ok(ART.vang))g.drawImage(ART.vang,x-85,y-85,170,170)}
  else if(v!==undefined&&ok(ART.toc[v]))g.drawImage(ART.toc[v],x-95,y-95,190,190);
};
function drawMachine(now){
  const g=$('mc').getContext('2d'),k=MS*3;
  g.setTransform(k,0,0,k,-40*k,-25*k);g.clearRect(40,25,1220,1140);g.textAlign='center';
  if(ok(ART.may))g.drawImage(ART.may,40,25);
  const a=anim,el=a?now-a.t:0,dur=a?(a.k==='spin'?STOP[2]+120:PUSH_MS):0;
  for(let col=0;col<3;col++){
    g.save();g.beginPath();g.rect(CX[col]-CW/2,CY[0]-CH/2,CW,CY[2]-CY[0]+CH);g.clip();
    const grid=G.me.grid;
    if(a&&a.k==='spin'&&!a.held[col]&&el<STOP[col]+120){
      const q=Math.min(1,el/STOP[col]),total=14+col*4;
      let pos=(1-q*(2-q))*total; // số ô còn phải chạy
      if(el>STOP[col])pos=-Math.sin((el-STOP[col])/120*Math.PI)*.12; // nảy khi dừng
      const base=Math.floor(pos);
      for(let y=-2;y<4;y++){const j=y+base; // j = hàng trên dải cuộn
        const v=j>=0&&j<3?grid[j*3+col]:j>=total&&j<total+3&&a.old.length?a.old[(j-total)*3+col]:((j*7+col*3)%5+5)%5;
        sym(g,v,CX[col],CY[0]+(j-pos)*254)}
    }else if(a&&a.k==='push'&&a.col===col){
      const q=Math.min(1,el/PUSH_MS);
      for(let y=-1;y<3;y++)sym(g,a.old[((y+3)%3)*3+col],CX[col],CY[0]+(y+q)*254);
    }else for(let y=0;y<3;y++){
      const i=y*3+col,win=a&&a.paid&&a.wins.some(w=>w.i.includes(i));
      if(win){g.fillStyle='rgba(255,211,92,'+(.3+.3*Math.sin(now/80))+')';g.fillRect(CX[col]-CW/2,CY[y]-CH/2,CW,CH)}
      sym(g,grid[i],CX[col],CY[y]-(win?Math.abs(Math.sin(now/110))*14:0));
    }
    if(G.lock===col){g.strokeStyle='#ffd35c';g.lineWidth=14;g.strokeRect(CX[col]-CW/2+7,CY[0]-CH/2+7,CW-14,CY[2]-CY[0]+CH-14)}
    g.restore();
  }
  if(a&&!a.paid&&el>=dur)payout(now);
  if(a&&a.paid){
    if(a.wins.length){g.lineCap='round';for(const w of a.wins){const p=i=>[CX[i%3],CY[i/3|0]];
      for(const[c,lw]of[['#000',26],['#ffd35c',14]]){g.strokeStyle=c;g.lineWidth=lw;g.beginPath();g.moveTo(...p(w.i[0]));g.lineTo(...p(w.i[2]));g.stroke()}}}
    if(now-a.pt>(a.wins.length?WIN_MS:80)){anim=null;ui()}
  }
  // mũi tên đẩy cột
  if(ok(ART.day))for(let c=0;c<3;c++){
    const on=canRoll()&&!G.pushed&&G.me.grid.length;g.globalAlpha=on?1:.35;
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
  const shut=G.phase==='prep'&&G.time<=LOCK,label=G.phase==='over'?'':shut?'KHOÁ':G.free?'FREE':'3';
  g.font='bold 62px sans-serif';g.lineWidth=12;g.strokeStyle='#000';g.fillStyle=canSpin()?'#ffd35c':'#999';
  const lx=G.free||shut?1125:1100;g.strokeText(label,lx,1010);g.fillText(label,lx,1010);
  if(label==='3'&&ok(ART.vang))g.drawImage(ART.vang,1130,955,70,70);
}
function ui(){
  const p=G.me,f=field(p),c=count(f),prep=G.phase==='prep',over=G.phase==='over';
  $('up').textContent=p.lv<5?'Nâng máy '+(p.lv+2)+' ('+COST[p.lv]+')':'Máy tối đa';
  $('up').disabled=!prep||!!anim||p.lv>=5||p.gold<COST[p.lv];
  $('ready').textContent='Chơi lại';$('ready').hidden=!over;$('up').hidden=over;
  $('gold').textContent=p.gold;$('hp').textContent=p.hp;
  $('cnt').textContent='Quân '+f.length+'/'+FIELD;
  $('buff').innerHTML=c.map((n,r)=>`<div class="${n>=2?'on':''}" title="${RN[r]}"><img src="assets/ui/toc_${r}.png" alt="${RN[r]}">${n}${n>=5?'★★★':n>=3?'★★':n>=2?'★':''}</div>`).join('');
  // tỉ lệ bậc ở cấp máy hiện tại; số xanh = sau khi nâng
  $('rate').innerHTML=RARE.map(([n,col],t)=>`<div style="border-color:${col};color:${col}"><span>${n}</span><b>${RATE[p.lv][t]}%</b><small>${p.lv<5?'▸'+RATE[p.lv+1][t]+'%':'tối đa'}</small></div>`).join('');
  $('hps').innerHTML=[p,...G.bots].sort((a,b)=>b.hp-a.hp).map(x=>`<div style="color:${x===p?'#ffd35c':x===G.foe?'#ff8a75':'#fff'}">${x.name}<b>${x.hp}</b></div>`).join('');
}
$('mc').onpointerdown=e=>{
  if(!G)return;const b=$('mc').getBoundingClientRect();
  const x=40+(e.clientX-b.left)/b.width*1205,y=25+(e.clientY-b.top)/b.height*1125;
  if(x>1010)return pull();
  const col=CX.findIndex(cx=>Math.abs(x-cx)<129);if(col<0)return;
  if(y>1010)return push(col);
  if(y>270&&free()&&count(field(G.me))[0]>=3){G.lock=G.lock===col?-1:col}
};
$('up').onclick=()=>{const p=G.me;if(free()&&p.gold>=COST[p.lv]){p.gold-=COST[p.lv++];ui()}};
$('ready').onclick=()=>{if(G.phase==='over')start()};
$('quit').onclick=()=>{G=null;anim=null;cancelAnimationFrame(loop);show('lobby')};
$('bot').onclick=start;
